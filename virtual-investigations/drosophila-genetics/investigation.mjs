import {escapeText as esc} from "./records.mjs";
import {traits,categories,frequencies,distribution,compare,chiSquare,recombination,saveVersion,lineage} from "./analysis.mjs";

const fmt=x=>x==null?"—":Number(x.toFixed(4)).toString();
import {pct as percent,ratios,graph,diagram,exportsFor,observations,specimenHead,vialName} from "./evidence.mjs";
const hints=["","What genetic relationship are you investigating?","Predict the outcome of your investigation.","Use genetic principles to justify your prediction.","What factor will you deliberately change?","What outcome will you measure?","What factors will you keep consistent between experimental crosses?"];
const conclusion="Does your experimental evidence support your original hypothesis? Justify your conclusion using quantitative evidence from the relevant experimental crosses.";
const options=list=>list.map(x=>[x,x]);
const questions=["Investigation title","Research question","Hypothesis","Scientific rationale",
  "Independent variable","Dependent variable","Controlled variables"];
const proposals=["Proposed parental cross","Predicted parental genotypes","Predicted offspring phenotypes","Expected ratios or percentages"];
const calculations=["My recombinant count","My frequency calculation (%)","Estimated map distance (cM), or why unsuitable"];
const interpretation=["Describe the observed inheritance patterns.","Compare observations with predictions.",
  "Which quantitative evidence supports your conclusion?","Explain differences between observed and expected results.",
  "Experimental limitations","Potential sources of error","Proposed improvements","What further crosses would strengthen your conclusion?"];

export function investigation({select,table,btn,sample,clock,vialOptions,stockFor,download}) {
  const plan={}, report={}, files=new Map();
  const ui={primary:"",other:"",first:"Eye colour",second:""};
  function file(id) {
    if (!files.has(id)) files.set(id,{examined:false,versions:[],proposal:{},responses:{},sets:new Map()});
    return files.get(id);
  }
  let current, set, keys, hour, data, bindings;
  let reportContext;
  function serialize(){
    return {plan,ui,report,files:[...files].map(([id,f])=>[id,{...f,sets:[...f.sets]}])};
  }
  function load(saved){
    Object.assign(plan,saved.plan);
    Object.assign(ui,saved.ui);
    Object.assign(report,saved.report);
    for(const [id,f] of saved.files) files.set(id,{...f,sets:new Map(f.sets)});
  }
  function writing(obj,list,prefix) {
    return list.map((name,i)=>{
      const id=prefix+i;
      bindings.set(id,value=>{
        obj[name]=value;
        if(prefix==="calc"&&set.show) {
          set.show=false;
          const result=document.querySelector("#linkage [aria-live]");
          if(result) result.textContent="Calculation edited. Check again.";
        }
      });
      if(id==="plan0") return `<label>${name}<input id="plan0" value="${esc(obj[name]||"")}"></label>`;
      const hint=prefix==="plan"?hints[i]:name===proposals[1]?"Use available evidence. Include uncertain alternatives or free-form notation.":"";
      return `<label>${name}<small>${hint}</small><textarea id="${id}" rows="2">${esc(obj[name]||"")}</textarea></label>`;
    }).join("");
  }

  function parents(v,adults,labels,history) {
    const c=v.cross;
    const describe=(id,role)=>{
      const f=adults.get(id);
      const description=f.stock ? "Known reference · "+stockFor(f.stock).description :
        "From "+f.origin+" · Student observation · "+(f.classification?.text||"Unrecorded");
      return `<p><strong>${role} ${sample(id)}</strong><br>${esc(description)}</p>`;
    };
    const tree=lineage(v.id,history).map(({key,parents})=>`<li>
      ${parents.map(p=>`${p.origin||"Stock"} ${sample(p.id)}`).join(" × ")} → <strong>${key}</strong> · ${labels.get(key)}</li>`).join("");
    return `<h3>${esc(vialName(v,labels))}</h3><strong>${labels.get(v.id)}</strong>
      ${describe(c.maternalId,"Mother")}${describe(c.paternalId,"Father")}
      <details><summary>Trace lineage</summary><ol class="pedigree">${tree}</ol></details><details><summary>Lineage diagram</summary>${diagram(v.id,history,adults,labels,stockFor)}</details>`;
  }

  function cohort(v,d,showAnalysis=true,population=true) {
    const total=v.cross.fertilizations;
    if (!d) return `<p>${total} fertilizations. Remove parents to unlock cohort counts.</p>`;
    return `${population?`<div class="population">${[["Fertilizations",total],["Developing",d.developing],["Losses",d.lost],["Adults",d.adult]].map(([label,n])=>`<div>${label} <strong>${n}</strong><meter aria-label="${label}" value="${n}" max="${total}"></meter></div>`).join("")}</div>
      <label>Adult records · ${percent(d.completion)}<progress max="${d.adult||1}" value="${d.recorded}"></progress></label>
      <p>${total} fertilizations · ${d.developing} developing · ${d.lost} developmental losses · ${d.adult} living adults
      (${d.transferred} moved to holding or other vials, included once).</p>
      <p>Classification progress · ${d.recorded} recorded / ${d.adult} adults (${percent(d.completion)}) · ${d.unclassified} unclassified.
      ${d.unscorable} unscorable observations across ${d.incomplete} records. ${d.recorded-d.incomplete} fully scored.</p>`:""}
      ${showAnalysis?`<p class="info">Analysed n = ${d.n} adults. Excluded ${d.unclassified} without a record and ${d.excluded} unable to score for selected traits.
      ${d.developing||d.unclassified||d.excluded||!d.n?"Incomplete sample. Interpret cautiously.":""}</p>
      <p>Observed count ratio in full category order · ${d.n?ratios(d.rows.map(r=>r.count)):"—"}</p>`:""}`;
  }

  function preview(){
    try {
      const p=distribution(set.inputs,set.unit);
      return "Draft preview · "+set.inputs.join(" : ")+" → "+p.map(x=>percent(100*x)).join(" / ");
    } catch(e) {return "Unsaved preview · "+e.message;}
  }
  function prediction() {
    const names=categories(keys);
    const inputs=names.map((name,i)=>{
      bindings.set("weight"+i,x=>{set.inputs[i]=x; set.error=""; document.getElementById("preview").textContent=preview();});
      return `<label>${name}<input id="weight${i}" inputmode="decimal" value="${esc(set.inputs[i])}"></label>`;
    }).join("");
    return `<section class="panel"><h2>My expected distribution</h2>
      <p>Enter your predicted ratio in parts for each phenotype or percentages totalling 100%. Enter 0 for phenotypes you do not expect. Unsaved edits do not change the analysis.</p>
      ${select("unit","Prediction format",options(["Ratio","Percent"]),set.unit)}
      <div class="weights">${inputs}</div><p id="preview" aria-live="polite">${esc(preview())}</p>
      ${btn("saveWeights","Save distribution",false,"primary")}
      <p role="status">${esc(set.error||"")}${set.saved?" Using saved version "+Number(set.saved.version)+" · "+esc(set.saved.kind)+" · "+esc(set.saved.text):""}</p></section>`;
  }

  function versions(printing=false,latest=null) {
    return `<section class="panel"><h2>Prediction history · ${ui.primary}</h2>
      <p>Timing refers to the first microscope view of this vial.${printing?" Changes from the current plan are shown below each written prediction.":""}</p>
      ${current.versions.map(v=>`<details class="prediction"><summary>v${v.version} · ${esc(v.kind)} · ${v.keys?esc(v.keys.join(" / "))+" · ":""}${v.after?"After first view · exploratory":"Before first view"} · ${clock(v.hour)}</summary>
        <p class="snapshot">${printing&&v===latest?"Written prediction shown above.":v.proposal?proposals.map(name=>name+" · "+esc(v.proposal[name]||"Unrecorded")).join("\n"):esc(v.text)}</p>${v.plan?questions.map(q=>v.plan[q]&&(!printing||v.plan[q]!==plan[q])?`<p><strong>${q}</strong> · ${esc(v.plan[q])}</p>`:"").join(""):""}</details>`).join("")||"No saved predictions."}</section>`;
  }

  function enrichment(rows) {
    let content;
    try {
      const r=chiSquare(rows);
      content=table("Contributions · n = "+data.n,["Class","O","E","(O − E)² / E"],
        r.terms.map(x=>[x.name,x.count,fmt(x.expected),fmt(x.term)]))+
        `<p>χ² = ${fmt(r.total)} · df = ${r.df} (positive expected classes − 1).</p>
        ${r.small?"<p class='info'>Some expected counts are below 5. The approximation may be unreliable. Collect more observations.</p>":""}`;
    } catch(e) { content=`<p>${esc(e.message)}</p>`; }
    return `<details><summary>Optional enrichment · χ² goodness of fit</summary>
      <p>Use independent observations and a prediction fixed before sampling. Classes with zero observed and expected counts are omitted. Do not use these degrees of freedom for proportions fitted to these data.</p>
      χ² = Σ (O − E)² / E. O is the observed count and E is the expected count for each phenotype. Sum across included phenotypes.
      ${content}${table("Upper-tail critical values · α = 0.05 (NIST)",["Degrees of freedom","Critical χ²"],[3.841,5.991,7.815,9.488,11.070,12.592,14.067,15.507,16.919,18.307,19.675].map((x,i)=>[i+1,x.toFixed(3)]))}
      <p>Compare the statistic with a critical value at your chosen significance level and degrees of freedom. A larger statistic indicates greater disagreement. Failure to reject does not prove a hypothesis.</p></details>`;
  }

  function results(list,includeChi=true,hide=false,printing=false) {
    const active=list.filter(x=>x.d);
    if (!active.length) return "";
    const first=active[0].d;
    const rows=first.rows.map(({name},i)=>[name,...active.flatMap(({d})=>[d.rows[i].count,percent(d.rows[i].percent)])]);
    const visible=rows.filter(r=>!hide||r[1]||r[3]);
    const bars=!(printing&&set.saved)&&active.some(({d})=>d.n)?graph(keys.join(" / "),visible.map(([name])=>[name,...active.map(({d})=>d.rows.find(r=>r.name===name).percent)]),active.map(({v,d})=>v.id+" n="+d.n)):"";
    visible.push(["Total",...active.flatMap(({d})=>[d.n,d.n?"100%":"—"])]);
    let html=table("Recorded frequencies · "+keys.join(" / "),["Phenotype",...active.flatMap(({v,d})=>[v.id+" observed count",v.id+" observed frequency (%) · n="+d.n])],visible)+bars;
    if(printing&&(!data?.n||!set.saved)) return html+"<p>Incomplete comparison · "+(!data?.n?"no scorable observations.":"no saved distribution.")+"</p>";
    if (!data?.n || !set.saved) return html+"<p>Save a distribution and record scorable observations in the primary vial to compare predictions and explore χ².</p>";
    const compared=compare(data,set.saved.weights);

    return html+table(ui.primary+" · Observed versus expected · n = "+data.n,["Phenotype","Observed count","Observed frequency (%)","Predicted frequency (%)","Expected count","Observed minus expected"],
      [...compared.map(r=>[r.name,r.count,percent(r.percent),percent(r.predicted),fmt(r.expected),fmt(r.difference)]),
      ["Total",data.n,"100%","100%",data.n,0]])+
      `${graph(ui.primary+" · Observed versus expected · n="+data.n,compared.map(r=>[r.name,r.percent,r.predicted]),["Observed","Expected"])}
      <p>Values are rounded for display only. ${set.saved.after?"This prediction was saved after examination. Treat the comparison as exploratory.":""}</p>${includeChi?enrichment(compared):""}`;
  }

  function linkage() {
    if (keys.length!==2 || keys.includes("Sex") || !data?.n)
      return "<p>For optional linkage analysis select two non-sex traits and record observations.</p>";
    const heading=`<details id="linkage" ${set.open?"open":""}><summary>Optional · Linkage and recombination</summary>
      ${select("suitability","Can your experimental cross be used to estimate recombination frequency?",[["","Choose…"],...options(["Yes","No","Uncertain — further evidence is required"])],set.suitability)}
      ${writing(set.notes,["Justify your suitability decision."],"justify")}`;
    const roles=data.rows.map((r,i)=>select("role"+i,r.name+" ("+r.count+")",
      [["","Choose…"],...options(["Parental","Recombinant","Uninformative"])],set.roles[i])).join("");
    let result="";
    if (set.show) {
      try {
        const r=recombination(data.rows,set.roles);
        const [count,frequency]=calculations.map(k=>Number(set.notes[k]?.replace(/%$/,"")));
        const correct=count===r.recombinant && Math.abs(frequency-r.frequency)<=0.05000001;
        result=`<p>${correct?"Arithmetic agrees within 0.05 percentage points.":"Review your count and percentage."} This checks arithmetic only. Justify the biological assignments yourself.</p><p>Parental ${r.parental} · recombinant ${r.recombinant} · excluded as uninformative ${r.excluded}.
          ${r.recombinant} / ${r.n} informative adults × 100 = ${percent(r.frequency)}.
          ${r.frequency>=50?"Check sampling variation and class assignments. This result cannot give a direct map distance.":""}</p>`;
      } catch(e) { result=`<p>${esc(e.message)}</p>`; }
    }
    return heading+`
      <p>Can each offspring phenotype identify a gamete from the double heterozygote? Usually this requires an informative test cross. Dominance, differential survival and incomplete scoring may obscure classes. A dihybrid cross alone is insufficient.</p>
      <p>Female flies can undergo meiotic crossing over. Male Drosophila normally do not. Check which parent is heterozygous and explain any exclusions.</p>
      <p>Enter your recombinant count and final numeric percentage (at least one decimal place). The check uses your own assignments.</p>
      <p>Recombination frequency (%) = recombinant offspring / total informative offspring × 100</p>
      ${set.suitability==="Yes"?`<div class="weights">${roles}</div>
      ${writing(set.notes,calculations,"calc")}
      <p>For short intervals in informative female crosses, 1% recombination approximates 1 cM. Multiple crossovers can hide exchanges over longer intervals. Frequencies near 50% cannot reliably distinguish distant loci from independent assortment.</p>
      ${btn("computeRF","Check my calculation")}<div aria-live="polite">${result}</div>
      ${writing(set.notes,["Interpret your estimate and justify your class assignments."],"explain")}`:""}</details>`;
  }

  function render(context,planning) {
    const {history,state,labels}=context;
    hour=state.hour;
    bindings=new Map();
    const available=history.filter(v=>planning||v.cross);
    if (!available.length) return `<section class="panel"><h2>${planning?"Experimental planning":"Data Analysis"}</h2>
      <p>${planning?"Create a breeding vial to plan a cross.":"Establish a cross to begin."}</p>${btn("toBench","Breeding vials")}</section>`;
    if (!available.some(v=>v.id===ui.primary)) ui.primary=available[0].id;
    if (ui.other===ui.primary) ui.other="";
    current=file(ui.primary);
    keys=[ui.first,ui.second].filter(Boolean);
    const key=keys.join(" / ");
    if (!current.sets.has(key)) current.sets.set(key,{inputs:categories(keys).map(()=>""),unit:"Ratio",roles:[],notes:{}});
    set=current.sets.get(key);
    const chosen=available.find(v=>v.id===ui.primary);
    const second=available.find(v=>v.id===ui.other);
    const controls=`<section class="panel"><h2>${planning?"Cross plan":"Data Analysis"}</h2><div class="flex">
      ${select("primary","Primary vial",vialOptions(available),ui.primary)}
      ${planning?"":select("other","Compare with",[["","None"],...vialOptions(available.filter(v=>v!==chosen))],ui.other)}
      ${select("first","Characteristic",options(traits),ui.first)}
      ${select("second","Group also by",[["","None"],...options(traits.filter(t=>t!==ui.first))],ui.second)}</div>
      <p>Predictions follow the primary vial and selected characteristic order. Save written predictions separately from numerical distributions.</p>
      ${planning?writing(current.proposal,proposals,"proposal")+btn("savePlan","Save cross prediction",false,"primary"):""}</section>`;
    if (planning) return `<div class="study"><section class="panel"><h2>Experimental planning</h2>
      <p>One investigation can include several vials. Create additional vials in Breeding vials. Drafts update as you type. Save each prediction before examining offspring.</p>
      ${writing(plan,questions,"plan")}</section><div>${controls}${prediction()}${versions()}</div></div>`;

    const adults=new Map(state.adults.map(f=>[f.id,f]));
    const list=[chosen,second].filter(Boolean).map(v=>({v,d:frequencies(v,keys)}));
    data=list[0].d;
    return controls+`<div class="study">${list.map(({v,d})=>`<section class="panel">${parents(v,adults,labels,history)}${cohort(v,d)}</section>`).join("")}</div>
      <section class="panel"><h2>Recorded evidence</h2><label><input type="checkbox" id="hideZeros" ${ui.hide?"checked":""}> Hide zero-count phenotypes in descriptive summaries</label>${results(list,true,ui.hide)}${linkage()}</section>
      ${prediction()}${versions()}
      <section class="panel"><h2>Interpretation · ${ui.primary}</h2><p>Identify the vials and characteristics you discuss. Your teacher will review these responses.</p>
      <div class="study">${writing(current.responses,interpretation,"answer")}</div><h2>Overall conclusion</h2>${writing(plan,[conclusion],"synthesis")}</section>`;
  }


  function reportPage({history,state,labels,log}) {
    bindings=new Map();
    const prior=ui.primary;
    const adults=new Map(state.adults.map(f=>[f.id,f]));
    const crosses=history.filter(v=>v.cross);
    const enabled=(key,defaultOn=true)=>report[key]?report[key]==="yes":defaultOn;
    const toggle=(id,label,on=true)=>`<label><input type="checkbox" id="${id}" ${enabled(id,on)?"checked":""}> ${esc(label)}</label>`;
    const choices=v=>{
      const choices=new Map(file(v.id).sets);
      if(!choices.size) choices.set([ui.first,ui.second].filter(Boolean).join(" / "),{});
      return [...choices];
    };
    const selected=crosses.filter(v=>enabled("include"+v.id));
    const analyses=v=>choices(v).filter((_,i)=>enabled("include"+v.id+"-"+i));
    reportContext=[selected,labels,analyses];
    const metadata=["Student name","Class or section","Date","Investigation title"];
    const controls=metadata.map((name,i)=>{
      const obj=i===3?plan:report;
      bindings.set("meta"+i,x=>{obj[name]=x;document.getElementById("line"+i).textContent=x||"—";});
      return `<label>${name}<input type="${i===2?"date":"text"}" id="meta${i}" value="${esc(obj[name]||"")}"></label>`;
    }).join("");
    const selection=crosses.map(v=>`<fieldset><legend>${esc(vialName(v,labels))}</legend>
      ${toggle("include"+v.id,"Include vial")}
      ${choices(v).map(([key],i)=>toggle("include"+v.id+"-"+i,key)).join("")}</fieldset>`).join("");
    const responses=(obj,names)=>names.map(name=>`<p class="snapshot"><strong>${esc(name)}</strong> · ${esc(obj[name]?.trim()||"Incomplete")}</p>`).join("");
    const evidence=selected.map(v=>{
      ui.primary=v.id;
      current=file(v.id);
      const c=v.cross, written=current.versions.filter(x=>x.kind==="Cross plan");
      const sections=analyses(v).map(([key,settings],index)=>{
        keys=key.split(" / ");
        set=settings;
        data=frequencies(v,keys);
        let extra="";
        if(enabled("includeLink",false)&&set.suitability){
          extra=`<h4>Linkage · student assessment</h4><p>${esc(set.suitability)}</p>${responses(set.notes,Object.keys(set.notes).filter(k=>set.suitability==="Yes"||k.startsWith("Justify")))}`;
          if(set.suitability==="Yes"&&data){
            extra+=table("Student assignments",["Phenotype","Observed count","Assignment"],data.rows.map((r,i)=>[r.name,r.count,set.roles[i]||"Incomplete"]));
            if(set.show) {
              try {
                const r=recombination(data.rows,set.roles);
                extra+=`<p>Based on student assignments · ${r.recombinant} / ${r.n} informative adults = ${percent(r.frequency)}. ${r.excluded} uninformative. This calculation does not establish biological suitability.</p>`;
              } catch(e) { extra+=`<p>${esc(e.message)}</p>`; }
            }
          }
        }
        return `<h4>${key}</h4>${cohort(v,data,true,index===0)}${results([{v,d:data}],enabled("includeChi",false),false,true)}${extra}`;
      }).join("");
      return `<section><h2>Design and parental cross · ${v.id}</h2>${parents(v,adults,labels,history)}
        <h3>Student predictions</h3>${responses(written.at(-1)?.proposal||current.proposal,proposals)}
        ${written.length?"Latest saved written plan":"Draft only"}${versions(true,written.at(-1))}
        <h3>Methodology · recorded actions</h3><p>Cross established ${clock(c.hour)} · ${c.fertilizations} fertilizations · Parents removed ${c.removedAt===null?"— pending":clock(c.removedAt)}</p>
        ${(c.removedAt===null?c.development.includes("adult"):c.offspring.some(f=>f.emergedAt<=c.removedAt))?"<p>Parents present at emergence. Accidental matings are not modelled.</p>":""}
        ${v.transfers.map(t=>`<p>${clock(t.hour)} · ${sample(t.flyId)} · ${t.from||"Holding"} → ${t.to||"Holding"}</p>`).join("")}
        <h4>Student notebook</h4>${v.observations.map(o=>`<p>${clock(o.hour)} · ${esc(o.text)}</p>`).join("")||"No entries"}
        <h3>Results and data analysis</h3>${sections||cohort(v,frequencies(v,["Sex"]),false)}
        <h3>Student discussion and interpretation</h3>${responses(current.responses,interpretation.slice(0,4))}
        <h3>Limitations and sources of error</h3>${responses(current.responses,interpretation.slice(4,6))}
        <h3>Improvements and further crosses</h3>${responses(current.responses,interpretation.slice(6))}</section>`;
    }).join("");
    ui.primary=prior;
    const comparison=[];
    const axes=new Set(selected.flatMap(v=>analyses(v).map(([key])=>key)));
    for(const key of axes){
      const groups=selected.filter(v=>analyses(v).some(([k])=>k===key)&&frequencies(v,key.split(" / "))?.n);
      for(let i=1;i<groups.length;i++){
        const pair=[groups[0],groups[i]];
        const summaries=pair.map(v=>frequencies(v,key.split(" / ")));
        comparison.push(graph(key+" · Cross comparison",summaries[0].rows.map((r,j)=>[r.name,...summaries.map(d=>d.rows[j].percent)]),pair.map((v,j)=>v.id+" n="+summaries[j].n)));
      }
    }
    const appendix=enabled("includeAppendix",false)?selected.map(v=>table(v.id+" · Individual observations",specimenHead,observations(v))).join(""):"";
    return `<section class="panel noPrint"><h2>Laboratory Report</h2>
      <p>Optional details stay in local files and browser storage. Omit personal information on shared devices. For an assigned report, review the preview against your guide. Choose <strong>Print / Save as PDF</strong>, then <strong>Save as PDF</strong> in the browser. Check the saved pages and attach any required evidence missing from the preview.</p>
      <div class="weights">${controls}</div>
      <p>Select vials and analyses for your report and CSV files. Open a characteristic in Data Analysis to add it to the choices. Separate parents first to release cohort data.</p>
      <div class="weights">${selection}</div>
      ${toggle("includeAppendix","Individual records appendix",false)}${toggle("includeChi","Chi-square enrichment",false)}${toggle("includeLink","Linkage analysis",false)}
      <p><strong>Specimen CSV</strong> lists individual observations by vial and specimen ID. <strong>Summary CSV</strong> gives category counts, percentages, cohort totals and comparisons with saved predictions where available. Use these optional files for graphs or calculations. Submit them only if requested. Only a JSON backup can restore the investigation from a file.</p>
      <div class="flex">${btn("printReport","Print / Save as PDF",false,"primary")}
      ${btn("specimens","Specimen CSV",!selected.length)}${btn("summary","Summary CSV",!selected.length)}</div></section>
      <article id="report" class="panel"><h1>SAC Science · Drosophila Genetics Laboratory</h1>
      ${metadata.map((name,i)=>`<p>${name} · <span id="line${i}">${esc((i===3?plan:report)[name]||"—")}</span></p>`).join("")}
      <h2>Purpose and research question · student plan</h2>${responses(plan,[questions[1]])}
      <h3>Original hypothesis · first saved cross plan</h3><p>${esc(plan.original||"Incomplete")}</p>
      ${responses(plan,questions.slice(plan.original&&plan.original===plan.Hypothesis?3:2))}
      <h2>Shared incubation log · recorded actions</h2>
      ${log.map(l=>`${clock(l.start)} +${l.hours} h at 25 °C`).join(" · ")||"No clock advances"}
      ${evidence||"<p>Incomplete · no crosses selected.</p>"}
      ${comparison.join("")}<h2>Overall conclusion · student response</h2>${responses(plan,[conclusion])}
      ${appendix?"<h2>Appendix</h2>"+appendix:""}</article>`;
  }

  function change(id,value) {
    if(id.startsWith("include")) report[id]=document.getElementById(id).checked?"yes":"no";
    else if(id==="hideZeros") ui.hide=!ui.hide;
    else if (Object.hasOwn(ui,id)) {
      ui[id]=value;
      if (ui.first===ui.second) ui.second="";
    } else if (id==="unit") set.unit=value;
    else if(id==="suitability"){set.suitability=value;set.show=false;set.open=true;}
    else if (id.startsWith("role")) {
      set.roles[Number(id.slice(4))]=value;
      set.show=false;
      set.open=true;
    } else return false;
    return true;
  }

  function action(id) {
    if(id==="specimens"||id==="summary") { download(id+".csv",exportsFor(...reportContext)[id]); return "CSV prepared."; }
    if (id==="savePlan") {
      const values=proposals.map(name=>current.proposal[name]?.trim()||(name===proposals[1]?"Unrecorded":""));
      if (values.some(x=>!x)) return "Complete the proposed cross, phenotypes and expected ratios.";
      if(!Object.hasOwn(plan,"original")) plan.original=plan.Hypothesis||"";
      saveVersion(current,{kind:"Cross plan",text:values.join("\n"),plan:{...plan},proposal:{...current.proposal}},hour);
    } else if (id==="saveWeights") {
      try {
        const weights=distribution(set.inputs,set.unit);
        const text=categories(keys).map((name,i)=>name+" "+set.inputs[i]).join(" · ");
        set.saved=saveVersion(current,{kind:set.unit,text,keys:[...keys],weights},hour);
        set.error="";
      } catch(e) { set.error=e.message; return e.message; }
    } else if (id==="computeRF") {
      set.open=true;
      if (!calculations.every(k=>set.notes[k]?.trim()))
        { set.show=false; return "Enter your count, calculation and map estimate or limitation first."; }
      set.show=true;
      return "Review the linkage calculation below.";
    } else return null;
    return "Saved prediction version "+current.versions.length+".";
  }
  return {render,change,action,serialize,load,reportPage,input:(id,value)=>bindings?.get(id)?.(value),
    examine:id=>{file(id).examined=true;}};
}
