"use strict";
const X = XLink;
const preLab=document.body.hasAttribute("data-pigeon");
const activities=preLab?[X.pigeonCase]:X.cases;
const $ = id => document.getElementById(id);
const pct = p => p===null ? "N/A" : Number((100*p).toFixed(2))+"%";
const sex = g => X.sex(example,g);
const bird = () => X.bird(example);
const spaces = new Map(), choices = new Map();
let mode=preLab?"cases":"explore", example=0, caseNo=0, current, model, context;
const ordered = list => list.map((_,i)=>i);
const symbol = a => X.label(example,a);
const gene = g => X.genotype(example,g);
const trait = g => X.phenotype(example,g);
const fly = () => X.example(example).fly;
const target = i => X.bird(i)?"dilute": X.example(i).fly ? "white-eyed" : "affected";
const bases = {all:"all offspring",male:"male offspring",female:"female offspring"};
function outcomes(i,values) {
  const t=target(i);
  const terms={trait:t,males:t+" males",females:t+" females",
    carriers:X.bird(i)?"non-dilute carrier males":X.example(i).fly?"red-eyed carriers":"unaffected carriers"};
  return X.summary(i,values).map((row,j)=>{
    const term=terms[row.key], denominator=bases[row.base];
    return {...row,j,term,denominator,question:"What percentage of "+denominator+" are expected to be "+term+"?"};
  });
}
function grouped(rows,field) {
  return Object.entries(bases).map(([base,title])=>
    '<section class="categoryGroup"><h4>Relative to '+title+'</h4><div class="grid rates">'+
    rows.filter(row=>row.base===base).map(field).join("")+"</div></section>").join("");
}
function optionList(id,items,selected) {
  $(id).replaceChildren(...items.map(([value,text])=>new Option(text,value)));
  $(id).value=selected;
}
function keyText(i) {
  const e=X.example(i);
  if (X.bird(i)) return `<h3>Sex chromosomes in two systems</h3>
    ${table("Chromosomes contributed by each parent",'<thead><tr><th>Species</th><th>Female → egg</th><th>Male → sperm</th></tr></thead><tbody><tr><th>Human</th><td>XX → X</td><td>XY → X or Y</td></tr><tr><th>Pigeon</th><td>ZW → Z or W</td><td>ZZ → Z</td></tr></tbody>')}
    <p><strong>Z-linked recessive</strong> · Zᴰ non-dilute · Zᵈ dilute. W carries no corresponding allele. Each egg has equal probability of carrying Z or W.</p>`;
  const meanings = e.fly ? ["red-eyed (wild type)","white-eyed"] :
    e.dominant ? ["dominant trait-associated allele","recessive allele"] : ["typical allele","trait-associated allele"];
  return `<p><strong>${e.dominant?"X-linked dominant · conceptual example":"X-linked recessive"} · ${e.name}</strong></p>
    <p class="gene">${symbol(0)} — ${meanings[0]} &nbsp; · &nbsp; ${symbol(1)} — ${meanings[1]}</p>
    <small>${e.dominant?"One copy of the dominant allele is enough to express the trait in this model. ":""}Y has no corresponding allele at this locus. Diagrams are schematic.</small>`;
}

// The band marks the locus on X or Z. Y and W have no allele here.
function chromosomes(g) {
  const art=X.pairs[g].map((a,j)=>{
    const colour=a===2?"#246c65":"#365989";
    const path=bird() ? (a===2?"M31 38V69":"M20 12V69") : a===2?"M14 15L31 43L48 15M31 43V69":"M14 12L48 73M48 12L14 73";
    return `<g transform="translate(${j*68} 0)">
      <path d="${path}" stroke="${colour}" fill="none" stroke-width="13" stroke-linecap="round"/>
      ${a===2?"":'<path d="M14 25L27 18" stroke="white" stroke-width="6"/><circle cx="20" cy="22" r="3" fill="#a51c30"/>'}
      <text x="31" y="99" text-anchor="middle" fill="#203555" font-size="20" font-weight="600">${symbol(a)}</text></g>`;
  }).join("");
  return `<svg viewBox="0 0 134 106" role="img" aria-label="${sex(g)} ${gene(g)}. White bands mark the locus on each ${bird()?"Z":"X"} chromosome.">${art}</svg>`;
}
function parent(g,list) {
  return `<div class="chrom">${chromosomes(g)}<div><strong>${trait(g)}</strong><p>Gametes</p>
    ${list.map(([a,p])=>symbol(a)+" · "+pct(p)).join("<br>")}</div></div>`;
}
function table(caption,html,cls="") {
  return `<div class="scroll" role="region" aria-label="${caption}" tabindex="0"><table class="${cls}"><caption>${caption}</caption>${html}</table></div>`;
}
function square(m,order) {
  const rows=order?.rows || ordered(m.rows), cols=order?.cols || ordered(m.cols);
  const head=([a,p],scope)=>`<th scope="${scope}">${symbol(a)}<small>${pct(p)}</small></th>`;
  return table("Eggs down the side · Sperm across the top",
    '<thead><tr><th scope="col">Egg ↓<br>Sperm →</th>'+cols.map(c=>head(m.cols[c],"col")).join("")+"</tr></thead><tbody>"+
    rows.map(r=>"<tr>"+head(m.rows[r],"row")+cols.map(c=>{
      const {g,p}=m.cells[r][c];
      return `<td><strong>${gene(g)}</strong><span>${sex(g)} · ${trait(g)}</span><small>${pct(p)} of all offspring</small></td>`;
    }).join("")+"</tr>").join("")+"</tbody>","square");
}
function rates(values,observed=false) {
  return grouped(outcomes(example,values),row=>
    `<div class="rate"><strong>${pct(row.p)}</strong>${row.term}${observed?"<small>"+(row.d?row.n+" of "+row.d:"No "+row.denominator+" in this trial")+"</small>":""}</div>`);
}
function breakdown(m) {
  const types=m.expected.map((p,g)=>({p,g})).filter(v=>v.p);
  const hits=types.filter(v=>X.affected(example,v.g)).reduce((n,v)=>n+v.p,0);
  const outcomes=bird()?"non-dilute : dilute":fly()?"white-eyed : red-eyed":"affected : unaffected";
  return `<p><strong>Expected genotype ratio</strong><br>${types.map(v=>gene(v.g)).join(" : ")} = ${X.ratio(types.map(v=>v.p))}</p>
    <p><strong>Expected phenotype ratio</strong><br>${outcomes} = ${X.ratio(bird()?[1-hits,hits]:[hits,1-hits])}</p>
    <small>${X.example(example).dominant?"Everyone with the dominant allele expresses the trait in this model.":"Carriers count with the "+(bird()?"non-dilute":fly()?"red-eyed":"unaffected")+" offspring in this ratio."}</small>`;
}
function explanation() {
  const t=target(example);
  return `<p class="info">Count ${t} males twice using different denominators. First divide by <strong>all offspring</strong>. Then divide by <strong>male offspring only</strong>. In this model, half the expected offspring are male. The observed fraction can vary.</p>`;
}
// Only compare hypotheses after the student has revealed both solutions.
function caseReview() {
  if (mode!=="cases") return "";
  if (preLab) return "";
  if (caseNo===1) return '<p class="info">Check the offspring phenotypes. All sons are unaffected. All daughters are unaffected carriers. How do their genotypes differ?</p>';
  if (caseNo===2) return '<p class="info">A daughter can express this recessive trait when both her X chromosomes carry the recessive allele. Trace one copy back to each parent.</p>';
  if (caseNo<3) return "";
  const parts=activities[caseNo].parts.slice(0,2);
  const work=parts.map((task,j)=>spaces.get(workKey(caseKey(caseNo,j),task.f,task.m)));
  if (!work.every(s=>s?.solved)) return "";
  const columns=work.map(s=>outcomes(example,X.cross(s.f,s.m).expected));
  const note=caseNo===3 ?
    "Both hypotheses allow an unaffected son and an unaffected daughter. A homozygous mother cannot pass on the recessive allele here. A heterozygous mother passes it to half of daughters on average. The observations alone cannot determine the daughter’s carrier probability. Part B assumes she is a carrier." :
    "Compare the sons in these two first-generation crosses. Which parent provides their X chromosome?";
  return "<h3>Compare the two crosses</h3>"+table("Expected percentages",
    '<thead><tr><th scope="col">Outcome</th>'+parts.map(t=>'<th scope="col">'+t.title+'</th>').join("")+'</tr></thead><tbody>'+
    columns[0].map((r,j)=>'<tr><th scope="row">'+r.term+' / '+r.denominator+'</th><td>'+pct(r.p)+'</td><td>'+pct(columns[1][j].p)+'</td></tr>').join("")+'</tbody>')+
    '<p class="info">'+note+'</p>';
}
function trials() {
  const list=current.trials, last=list.at(-1);
  $("reset").disabled=!last;
  $("run").textContent=last?"Repeat trial":"Run trial";
  $("status").textContent=last?"Trial "+list.length+" · "+last.n.toLocaleString("en-CA")+" offspring":"Choose a sample size and run a trial.";
  const bar=p=>'<div class="track"><i style="width:'+pct(p)+'"></i></div>';
  const columns=outcomes(example,model.expected);
  const rows=X.pairs.map((_,g)=>[gene(g)+" · "+sex(g)+" · "+trait(g),model.expected[g],last?.counts[g]]);
  const hits=X.summary(example,model.expected)[0].p;
  const observed=last && X.summary(example,last.counts)[0].n;
  rows.push([bird()?"Dilute":fly()?"White-eyed":"Affected",hits,observed],[bird()?"Non-dilute":fly()?"Red-eyed":"Unaffected",1-hits,last && last.n-observed]);
  $("observed").innerHTML=(last?"<h3>Observed percentages</h3>"+rates(last.counts,true):"")+
    table("Frequencies among all offspring · The final two rows pool phenotypes",
      '<thead><tr>'+["Outcome","Expected","Observed","Count","0–100% · Expected above, observed below"].map(x=>'<th scope="col">'+x+'</th>').join("")+"</tr></thead><tbody>"+
      rows.map(([name,p,n])=>`<tr><th scope="row">${name}</th><td>${pct(p)}</td><td>${last?pct(n/last.n):"—"}</td><td>${n??"—"}</td>
        <td aria-hidden="true">${bar(p)}${bar(last?n/last.n:0)}</td></tr>`).join("")+"</tbody>","result")+
    (last?table("Trials for this cross · Observed percentages",
      '<thead><tr>'+["Trial","Sample size",...columns.map(r=>r.term+"<br>of "+r.denominator)].map(x=>'<th scope="col">'+x+'</th>').join("")+"</tr></thead><tbody>"+
      list.map(({n,counts},i)=>"<tr><th scope=\"row\">"+(i+1)+"</th><td>"+n+"</td>"+X.summary(example,counts).map(r=>"<td>"+pct(r.p)+"</td>").join("")+"</tr>").join("")+"</tbody>","result"):"");
}

// Map both ends of the selection. Formatting changes glyphs, never allele order.
function formatInput(field) {
  const raw=field.value, formatted=X.format(raw);
  if (formatted===raw) return;
  const pos=index=>X.format(raw.slice(0,index)).length;
  const start=pos(field.selectionStart), end=pos(field.selectionEnd), direction=field.selectionDirection;
  field.value=formatted;
  field.setSelectionRange(start,end,direction);
}
function fields() {
  const e=X.example(example);
  const input=(id,label)=>`<input data-id="${id}" aria-label="${label}" aria-describedby="mark-${id}" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="32"><small id="mark-${id}"></small>`;
  const top=model.cols.map((_,c)=>'<th scope="col">Sperm '+(c+1)+input("c"+c,"Sperm "+(c+1))+"</th>").join("");
  const rows=model.rows.map((_,r)=>'<tr><th scope="row">Egg '+(r+1)+input("r"+r,"Egg "+(r+1))+"</th>"+
    model.cols.map((_,c)=>"<td>"+input("g"+r+c,"Offspring from egg "+(r+1)+" and sperm "+(c+1))+"</td>").join("")+"</tr>").join("");
  $("practice").innerHTML=`<h2>Build Your Punnett Square</h2>
    <p>Enter each distinct gamete once, in any order. Type ${bird()?"ZD, Zd or W":`X${e.symbols[0]}, X${e.symbols[1]} or Y`}. Join two chromosome codes for each offspring. Case matters. Superscripts are accepted.</p>
    ${table("Your Punnett square",'<thead><tr><th scope="col">Gametes</th>'+top+"</tr></thead><tbody>"+rows+"</tbody>","square")}
    <h3>Calculate percentages</h3><p>Enter 0 to 100, with or without a % sign. For each question, count only the offspring named in the heading before calculating the percentage.</p>
    ${grouped(outcomes(example,model.expected),r=>"<label>"+r.question+input("p"+r.j,r.question)+"</label>")}
    <div class="actions"><button id="check">Check answers</button><button id="reveal" class="secondary">Reveal theoretical solution</button></div>
    <p id="score" role="status"></p>`;
  $("reveal").disabled=!current.checked || current.solved;
  $("check").disabled=current.solved;
  for (const field of $("practice").querySelectorAll("input")) {
    const id=field.dataset.id;
    field.value=current.answers[id] || "";
    field.readOnly=current.solved;
    field.oninput=event=>{
      if (id[0]!=="p" && !event.isComposing) formatInput(field);
      current.answers[id]=field.value;
      current.checked=false;
      $("reveal").disabled=true;
      $("score").textContent="";
      for (const other of $("practice").querySelectorAll("input")) {
        if (other!==field && !("rc".includes(id[0]) && other.dataset.id[0]!=="p")) continue;
        other.removeAttribute("aria-invalid");
        $("mark-"+other.dataset.id).textContent="";
      }
    };
  }
  $("check").onclick=check;
  $("reveal").onclick=()=>{
    current.solved=true;
    render();
    $("solution").focus();
  };
  if (current.checked) check();
}

function check() {
  const result=X.grade(example,model,current.answers);
  current.order=result.ok?result:null;
  let valid=true;
  outcomes(example,model.expected).forEach(({p,j,term,denominator,key})=>{
    const number=X.percentage(current.answers["p"+j]||"");
    if (number===null) valid=false;
    const numerator=key==="trait" ? term+" offspring" : term;
    result.marks["p"+j]=number===null?"Enter a percentage from 0 to 100." : number===p*100?"Correct":
      "Count "+numerator+" in this group. Divide by the total number of "+denominator+" and multiply by 100.";
  });
  for (const [id,mark] of Object.entries(result.marks)) {
    const field=$("practice").querySelector('[data-id="'+id+'"]');
    if (!field.value.trim()) valid=false;
    field.setAttribute("aria-invalid",String(mark!=="Correct"));
    $("mark-"+id).textContent=mark;
  }
  const errors=Object.values(result.marks).filter(mark=>mark!=="Correct").length;
  current.checked=valid;
  const summary=errors ? errors+" entries need attention. " : "All entries correct. ";
  $("score").textContent=summary+(current.solved ? "Compare your entries with the solution below." :
    !valid ? "Complete all fields before revealing the solution." :
    errors ? "Try again or reveal the solution." : "Reveal the solution to test your prediction.");
  $("reveal").disabled=!valid || current.solved;
}

function compare(reverse=false) {
  const pairs=reverse ? [[2,3],[0,4]] : [[0,4],[2,3]];
  $("reciprocal").innerHTML=`<h2>Reciprocal crosses</h2>
    <p>Both female parents are homozygous. Follow each father’s X to the daughters and his Y to the sons. What changes when you reverse the parental phenotypes?</p>
    <button class="secondary" id="swap">Swap cross order</button>
    <label>Trace the father’s contribution<select id="trace">
      <option value="">Show both pathways</option>
      <option value="X">Follow his X to daughters</option>
      <option value="Y">Follow his Y to sons</option>
    </select></label>
    <div class="grid twins">${pairs.map(([f,m],i)=>{
      const cross=X.cross(f,m);
      return `<div><h3>Cross ${i+1} · ${gene(f)} × ${gene(m)}</h3>
        <p>Female · ${trait(f)}<br>Male · ${trait(m)}</p>${square(cross)}<p class="path" aria-live="polite"></p>${breakdown(cross)}${rates(cross.expected)}</div>`;
    }).join("")}</div>
    ${explanation()}
    <p>${fly()?"In 1910, Thomas Hunt Morgan studied white-eyed Drosophila melanogaster. The different outcomes in sons and daughters helped connect the eye-colour gene to the X chromosome. Compare the sons in these reciprocal crosses.":"Select Drosophila eye colour to connect this comparison with Thomas Hunt Morgan’s fruit fly research."}</p>
    <label>Which offspring change phenotype? Trace the allele they inherit.<textarea id="compareNote" rows="3"></textarea></label>`;
  function trace() {
    const path=$("trace").value;
    current.path=path;
    $("reciprocal").querySelectorAll(".twins > div").forEach((panel,index)=>{
      const [f,m]=pairs[index];
      const col=path==="Y" ? 1 : 0;
      panel.querySelectorAll("td").forEach((cell,j)=>cell.classList.toggle("traced",!!path && col===j));
      const child=X.cross(f,m).cells[0][col].g;
      panel.querySelector(".path").textContent=!path ? "" :
        (col ? "Sons receive the father’s Y and their only X from the mother." :
          "Daughters receive "+symbol(m-3)+" from the father and "+symbol(f/2)+" from the mother.")+
          " Result — "+gene(child)+", "+trait(child).toLowerCase()+".";
    });
  }
  $("trace").value=current.path || "";
  $("trace").onchange=trace;
  trace();
  $("compareNote").value=current.note || "";
  $("compareNote").oninput=e=>current.note=e.target.value;
  $("swap").onclick=()=>{ current.reverse=!reverse; compare(!reverse); $("swap").focus(); };
}

// Key work by investigation AND part: a daughter can repeat her mother's cross.
const parts=activities.map(()=>0);
const caseKey=(index,part)=>"cases-"+index+"-"+part;
const activePart=()=>activities[caseNo].parts[parts[caseNo]];
const workKey=(ctx,f,m)=>ctx+"-"+f+"-"+m;
const complete=s=>!!(s?.solved && s.trials.length && s.conclusion.trim() && s.responses.every(v=>v.trim()));
function progress() {
  if (mode!=="cases") return;
  const tasks=activities[caseNo].parts;
  const statuses=tasks.map((task,j)=>{
    const s=spaces.get(workKey(caseKey(caseNo,j),task.f,task.m));
    return complete(s);
  });
  tasks.forEach((task,j)=>{
    $("part").options[j].textContent=task.title+(statuses[j]?" · Complete":" · Incomplete");
  });
  const count=statuses.filter(Boolean).length;
  const text=count+" of "+tasks.length+" required crosses complete. "+
    (count===tasks.length?"All required responses entered.":"For each cross, check your entries, reveal the solution, run a trial and write a conclusion.");
  if ($("progress").textContent!==text) $("progress").textContent=text;
  $("nextPart").hidden=tasks.length===1 || count===tasks.length;
  $("nextPart").disabled=!complete(current);
}
$("nextPart").onclick=()=>{
  const j=activities[caseNo].parts.findIndex((part,k)=>!complete(spaces.get(workKey(caseKey(caseNo,k),part.f,part.m))));
  if (j<0) return;
  parts[caseNo]=j;
  openSpace();
  $("part").focus();
};
function render() {
  const s=current, ready=s.solved;
  $("predictionStage").hidden=mode==="explore";
  $("prediction").value=s.prediction;
  $("prediction").readOnly=s.started;
  $("prediction").setCustomValidity("");
  $("begin").hidden=s.started;
  $("caseHint").textContent=s.hint || "";
  $("mother").innerHTML=ready?parent(s.f,model.rows):"";
  $("father").innerHTML=ready?parent(s.m,model.cols):"";
  $("practice").hidden=!s.started;
  $("practice").innerHTML="";
  if (s.started) fields();
  $("solution").hidden=$("experiment").hidden=!ready;
  $("solution").innerHTML="";
  $("observed").innerHTML="";
  $("conclude").hidden=!ready || mode==="explore" || !s.trials.length;
  $("conclusion").value=s.conclusion;
  const task=mode==="cases" ? activePart() : null;
  $("followUps").replaceChildren(...(task?.followUps || []).map((prompt,k)=>{
    const label=document.createElement("label"), field=document.createElement("textarea");
    field.rows=3;
    field.value=s.responses[k];
    field.oninput=()=>{ s.responses[k]=field.value; progress(); };
    label.append(prompt,field);
    return label;
  }));
  $("question").textContent=task?.question || "Compare expected and observed results. Cite counts, identify your denominators and explain the inheritance pattern.";
  $("focusQuestion").textContent=task ? (task.detail || "Use the expected percentages and your observations to support your answer.") : "";
  $("nextPart").hidden=true;
  progress();
  $("size").value=s.size;
  if (ready) {
    $("solution").innerHTML="<h2>Theoretical outcomes</h2>"+square(model,s.order)+breakdown(model)+
      "<h3>Expected probabilities</h3>"+rates(model.expected)+explanation()+caseReview();
    trials();
  }
}
function openSpace() {
  const cases=mode==="cases", reciprocal=mode==="reciprocal";
  example=cases ? activities[caseNo].i : Number($("example").value);
  context=cases ? caseKey(caseNo,parts[caseNo]) : mode+"-"+example;
  $("selector").hidden=cases;
  $("scenario").hidden=$("export").hidden=!cases;
  if (cases) {
    const item=activities[caseNo];
    $("story").textContent=item.story;
    optionList("part",item.parts.map((task,j)=>[j,task.title]),parts[caseNo]);
    $("partLabel").hidden=item.parts.length===1;
    $("partStory").textContent=activePart().scenario || (item.i===2 ? "Species: Drosophila melanogaster." : "");
  }
  $("key").innerHTML=keyText(example);
  $("setup").hidden=reciprocal;
  $("reciprocal").hidden=!reciprocal;
  for (const id of ["solution","practice","experiment","conclude"]) $(id).hidden=true;
  if (reciprocal) {
    if (!spaces.has(context)) spaces.set(context,{});
    current=spaces.get(context);
    compare(current.reverse);
    return;
  }
  const [f,m]=choices.get(context) || (cases ? ["",""] : [1,3]);
  $("eggPair").textContent=bird()?"(ZW)":"(XX)";
  $("spermPair").textContent=bird()?"(ZZ)":"(XY)";
  for (const [id,indexes,value] of [["female",bird()?[3,4]:[0,1,2],f],["male",bird()?[0,1,2]:[3,4],m]]) {
    const items=indexes.map(g=>[g,gene(g)]);
    if (cases) items.unshift(["","Choose a genotype"]);
    optionList(id,items,value);
  }
  const key=workKey(context,f,m);
  if (!spaces.has(key)) spaces.set(key,{context,f,m,i:example,responses:cases?(activePart().followUps||[]).map(()=>""):[],answers:{},prediction:"",conclusion:"",
    size:100,trials:[],solved:mode==="explore",started:false});
  current=spaces.get(key);
  model=f===""||m==="" ? null : X.cross(f,m,example);
  $("prediction").disabled=!model;
  $("begin").disabled=!model;
  render();
}
optionList("example",X.examples.map((e,i)=>[i,e.name]),0);
optionList("case",activities.map((c,i)=>[i,(i+1)+". "+c.name]),0);
optionList("size",X.sizes.map(n=>[n,n.toLocaleString("en-CA")]),100);
document.querySelectorAll("input[name=mode]").forEach(radio=>radio.onchange=()=>{
  mode=radio.value;
  openSpace();
});
$("example").onchange=openSpace;
$("part").onchange=()=>{ parts[caseNo]=Number($("part").value); openSpace(); };
$("case").onchange=()=>{ caseNo=Number($("case").value); openSpace(); };
for (const id of ["female","male"]) $(id).onchange=()=>{
  choices.set(context,["female","male"].map(k=>$(k).value===""?"":Number($(k).value)));
  openSpace();
};
$("prediction").oninput=e=>{
  e.target.setCustomValidity("");
  current.prediction=e.target.value;
};
$("conclusion").oninput=e=>{ current.conclusion=e.target.value; progress(); };
$("solution").tabIndex=-1;
$("begin").onclick=()=>{
  if (!current.prediction.trim()) {
    $("prediction").setCustomValidity("Explain your prediction before building the square.");
    return $("prediction").reportValidity();
  }
  if (mode==="cases" && (activePart().f!==current.f || activePart().m!==current.m)) {
    current.hint=activePart().hint;
    $("caseHint").textContent=current.hint;
    return;
  }
  current.started=true;
  render();
  $("practice").querySelector("input").focus();
};
$("size").onchange=e=>current.size=Number(e.target.value);
$("run").onclick=()=>{
  const n=current.size;
  current.trials.push({n,counts:X.sample(model,n,Math.random)});
  trials();
  $("conclude").hidden=mode==="explore";
  progress();
};
$("reset").onclick=()=>{
  current.trials=[];
  trials();
  $("conclude").hidden=true;
  progress();
  $("run").focus();
};

// Build a separate portrait document. Text nodes preserve literal student input.
let printAll=false;
function reportValue(raw,percent=false) {
  if (!raw?.trim()) return "Incomplete";
  if (!percent) return X.format(raw);
  return X.percentage(raw)!==null && !raw.includes("%") ? raw+"%" : raw;
}
function prepareReport() {
  if (mode!=="cases") return;
  const paper=$("paper");
  paper.replaceChildren();
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  };
  const crest=document.querySelector(".brand").cloneNode(true);
  paper.append(crest);
  if (preLab) {
    add(paper,"h1","SBI3U Genetics · Lab — Build-a-Bird · The Pigeon Breeder");
    add(paper,"p","Student name ______________________________   Date ______________");
    PigeonLab.report(paper,add);
  } else add(paper,"h1","SBI3U Genetics · The Genetic Counsellor");
  add(paper,"p","Fictional scenarios · Completion records participation. Calculations are the student’s own entries.");
  activities.forEach((item,index)=>{
    if (!printAll && index!==caseNo) return;
    const section=add(paper,"section","");
    add(section,"h2",preLab?"E. The Pigeon Breeder Investigation":(index+1)+". "+item.name+" · "+X.example(item.i).name);
    add(section,"p",item.story);
    item.parts.forEach((part,j)=>{
      const ctx=caseKey(index,j);
      const work=spaces.get(workKey(ctx,part.f,part.m));
      add(section,"h3",part.title+" · "+(complete(work)?"Complete":"Incomplete"));
      if (part.scenario) add(section,"p",part.scenario);
      const attempts=[...spaces.values()].filter(s=>s.context===ctx && (s.prediction || s.started || choices.get(ctx)?.join() === [s.f,s.m].join()));
      if (!attempts.length) attempts.push({answers:{},trials:[]});
      for (const s of attempts) {
        const parentName=g=>Number.isInteger(g)?X.genotype(item.i,g):"Incomplete";
        add(section,"h4","Female "+parentName(s.f)+" × male "+parentName(s.m));
        add(section,"p","Prediction and reasoning — "+(s.prediction?.trim()?s.prediction:"Incomplete"));
        if (s.hint) add(section,"p","Hypothesis to review · "+s.hint);
        if (!s.started && work?.started && s!==work) continue;
        const grid=add(section,"table","");
        grid.className="studentSquare";
        const row=(table,values,headers=false)=>{
          const tr=table.insertRow();
          values.forEach((value,k)=>add(tr,headers||!k?"th":"td",value));
        };
        const value=id=>reportValue(s.answers[id]);
        row(grid,["Egg / sperm",value("c0"),value("c1")],true);
        const rowCount=Number.isInteger(s.f)?(X.pairs[s.f][0]===X.pairs[s.f][1]?1:2):2;
        for (let r=0;r<rowCount;r++) row(grid,[value("r"+r),value("g"+r+"0"),value("g"+r+"1")]);
        const calculations=add(section,"table","");
        row(calculations,["Relative to","Outcome","Student calculation"],true);
        const metrics=outcomes(item.i,X.cross(part.f,part.m,item.i).expected);
        for (const r of metrics) row(calculations,[r.denominator,r.term,reportValue(s.answers["p"+r.j],true)]);
        if (!s.trials.length) add(section,"p","Experimental trial — Incomplete");
        for (const [k,trial] of s.trials.entries()) {
          add(section,"h4","Trial "+(k+1)+" · "+trial.n+" offspring");
          add(section,"p",trial.counts.map((v,g)=>X.genotype(item.i,g)+" "+v).join(" · "));
          const rows=outcomes(item.i,trial.counts);
          for (const [base,title] of Object.entries(bases)) {
            add(section,"p","Observed relative to "+title+" — "+rows.filter(r=>r.base===base).map(r=>r.term+" "+pct(r.p)).join(", "));
          }
        }
        add(section,"h4",part.question);
        if (part.detail) add(section,"p",part.detail);
        add(section,"p",s.conclusion?.trim()?s.conclusion:"Incomplete");
        part.followUps?.forEach((prompt,k)=>{
          add(section,"h4",prompt);
          add(section,"p",s.responses?.[k]?.trim()?s.responses[k]:"Incomplete");
        });
      }
    });
  });
  document.body.classList.add("printing");
}
window.addEventListener("beforeprint",prepareReport);
window.addEventListener("afterprint",()=>{
  document.body.classList.remove("printing");
  printAll=false;
});
function printReport(all) {
  printAll=all;
  prepareReport();
  window.print();
}
$("printCurrent").onclick=()=>printReport(false);
if (!preLab) $("printAll").onclick=()=>printReport(true);
openSpace();
