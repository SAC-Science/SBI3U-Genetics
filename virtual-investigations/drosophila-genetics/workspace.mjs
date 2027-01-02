import {investigation} from "./investigation.mjs";
import {session,pack,unpack,writeLocal} from "./session.mjs";
import {status,pendingPairs,vialName,generation} from "./evidence.mjs";
import {flySVG, cues, views, referenceFly} from "./anatomy.mjs";
import {availability, series, due, overlap, choices, fields, stockDisplay, tally, encode, escapeText as esc} from "./records.mjs";
import {vialSVG} from "./vial.mjs";

let running=session(), lab=running.student;
const $ = id => document.getElementById(id);
const stations = ["Stock Centre","Breeding vials","Stereomicroscope","Notebook","Planning","Data Analysis","Laboratory Report"];
const icons = [
  "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  "M4 4h7M5 4v14a2.5 2.5 0 0 0 5 0V4M5 13h5M14 4h7M15 4v14a2.5 2.5 0 0 0 5 0V4M15 9h5",
  "M9 4l5 2-4 10-5-2zM12 5l1-3M6 15l-1 2M13 9a6 6 0 0 1 1 12H4m5 0v-3H3m11 3h7",
  "M6 3h14v18H6zM3 7h5M3 12h5M3 17h5M11 8h6m-6 4h5",
  "M5 4h14v16H5zM8 9h8M8 14h6","M3 3v18h18M8 18v-6M13 18V6M18 18V9","M5 3h10l4 4v14H5zM8 11h8M8 15h8"
];
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const stocks = lab.stocks, title = stock => stockDisplay(stock).description;
// Only pass display descriptions to lineage and report views.
let reveal=false;
const stockFor = key => {
  const stock=stocks.find(s=>s.key===key);
  return stockDisplay(stock,reveal);
};
function displayMode(referenceMode) {
  reveal=referenceMode;
  $("mode").value=reveal?"reference":"inquiry";
  $("modeInfo").textContent=reveal
    ?"View available genetic reference information for teacher-directed investigations."
    :"Investigate inheritance using observable characteristics and experimental evidence without revealing underlying stock genotypes.";
}
displayMode(false);
$("mode").onchange=async ()=>{
  const requested=$("mode").value==="reference";
  $("mode").value=reveal?"reference":"inquiry";
  if(requested && await decide("Switch to Reference mode?",
    "Reference mode reveals genetic information that may disclose the inheritance patterns you are investigating. If you are completing a guided or independent inquiry, consult your teacher before continuing.",
    "Continue")!=="accept") return;
  displayMode(requested);
  if(station===0 || station>=4) render();
  $("mode").focus();
};
const sample = id => "#"+String(id).padStart(3,"0");
const clock = h => "Day "+Math.floor(h/24)+" · "+String(h%24).padStart(2,"0")+":00";
const btn = (id,label,disabled=false,style="secondary") =>
  `<button type="button" id="${id}" class="${style}" ${disabled?"disabled":""}>${label}</button>`;
const select = (id,label,items,value) =>
  `<label>${label}<select id="${id}">${items.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(value)?"selected":""}>${esc(l)}</option>`).join("")}</select></label>`;
const vialOptions = list => list.map(v=>[v.id,vialName(v,labels)]);
const occupants = id => state.adults.filter(f=>f.location===id);
const openVials = () => state.vials.filter(v=>!v.cross && occupants(v.id).length<2);
const byId = id => state.adults.find(f=>f.id===id);
const who = f => sample(f.id)+" · "+(f.stock ? title(stockFor(f.stock))+" · "+f.sex : "from "+f.origin+" "+generation(labels.get(f.origin)));
const locationOf = f => f.location || "Individual holding";
const description = v => status(v,state.adults);
const residents = v => occupants(v.id).length;
const makeStudy=()=>investigation({select,table,btn,sample,clock,vialOptions,stockFor,download});
let study=makeStudy();
const panels = [catalogue,bench,microscope,notebook,
  ()=>study.render({history,state,labels},true),()=>study.render({history,state,labels},false),()=>study.reportPage({history,state,labels,log})];
const drafts = new Map(), notes = new Map(), log = [];
let station=0, reference=0, sex="female", referenceView="dorsal", view="dorsal", zoom=1;
let current=lab.createVial("First cross"), dest=current, source, specimen, recordId, held;
let labels, state, history, vial, cohort, fly, record, batch=50;
let nextLabel=2, autoNames=new Set([current]), advanceStep=0;

function showSelection(el) {
  const text=el.selectedOptions[0]?.textContent||"";
  const full=el.parentElement.querySelector(".selection");
  if(full) full.remove();
  el.title=text;
  if(text.length<=28) return;
  const caption=document.createElement("small");
  caption.className="selection";
  caption.setAttribute("aria-hidden","true");
  caption.textContent=text;
  el.after(caption);
}

function render(message="", focus="") {
  state=lab.snapshot();
  history=lab.history();
  labels=series(history,state.adults);
  vial=state.vials.find(v=>v.id===current);
  const available=history.filter(v=>v.cross?.offspring.length);
  cohort=available.find(v=>v.id===source) || available[0];
  source=cohort?.id;
  fly=cohort?.cross.offspring.find(f=>f.id===specimen) || cohort?.cross.offspring[0];
  specimen=fly?.id;
  record=history.find(v=>v.id===recordId) || history.at(-1);
  recordId=record?.id;
  $("clock").textContent="25 °C   /   "+clock(state.hour);
  $("session").textContent=state.vials.length+" active vials  ·  "+state.adults.filter(f=>!f.location).length+" held individually  ·  "+history.filter(v=>v.cross).length+" crosses";
  $("stations").innerHTML=stations.map((name,i)=>`<button id="tab${i}" ${station===i?'aria-current="page"':""}>${icon(icons[i])}${name}</button>`).join("");
  $("workspace").innerHTML=panels[station]();
  document.querySelectorAll("#report details").forEach(el=>el.open=true);
  for(const el of $("workspace").querySelectorAll("select")) showSelection(el);
  $("notice").textContent=message;
  if (focus) $(focus)?.focus({preventScroll:true});
  if (["next","prev","specimen","view","refView","sex","recordId","source"].includes(focus)||focus?.startsWith("tab")) schedule();
  else save();
}

function catalogue() {
  const stock=stocks[reference], template=referenceFly(stock,sex);
  const display=stockDisplay(stock,reveal,sex);
  const brown={sex,phenotype:{...referenceFly(stocks[0],sex).phenotype,body:"brown double mutant"}};
  if (dest!=="hold" && !openVials().some(v=>v.id===dest)) dest=openVials()[0]?.id || "hold";
  return `<div class="two">
    <section class="panel">
      <div class="line"><h2>Stock Centre</h2><span class="pill">10 stocks</span></div>
      <p>Select a reference stock to inspect its traits and choose a parent.</p>
      <div class="tiles">${stocks.map((s,i)=>`<button class="tile secondary" id="stock${i}" aria-pressed="${reference===i}">
        <span class="mini">${flySVG(referenceFly(s,sex))}</span><span>${title(s)}<small>${!reveal?s.key:s.key==="wild"?"Reference":s.key==="se-e"?"Synthetic tester":s.key==="Cy"?"Cy / +":s.key}</small></span>
      </button>`).join("")}</div>
      <details><summary>Body colour reference · Brown</summary>
        <p>Wild-type flies have a tan body. ${reveal?"Yellow and ebony together can give a brown body with subdued bands. This is a combined appearance, not an additional mutation or selectable stock.":"Compare the chestnut body and subdued bands below."}</p>
        <div class="plate refArt">${flySVG(brown,"abdomen")}</div>
      </details>
    </section>
    <section class="panel" id="reference">
      <div class="line"><h2>${title(stock)}</h2><span class="pill">${display.badge}</span></div>
      <div class="plate refArt">${flySVG(template,referenceView)}<span class="tag">REF · ${stock.key}</span></div>
      <div class="flex">${select("refView","View",Object.entries(views).map(([key,v])=>[key,v[0]]),referenceView)}
      ${select("sex","Mature adult",[["female","Virgin female"],["male","Male"]],sex)}</div>
      <details><summary>Reference features in words</summary><p>${cues(template)}</p></details>
      ${reveal?`<p><strong>Known genotype</strong> &nbsp; ${display.code}</p>
      <p class="fine">${stock.key==="se-e"?"Synthetic combination of approved markers. No physical accession is implied.":stock.description}. Unlisted loci are wild type. + means wild type.</p>`:""}
      <div class="flex">${select("dest","Transfer to",[...vialOptions(openVials()),["hold","Individual holding"]],dest)}
      ${btn("issue","Add specimen",false,"primary")}</div>
      <div class="line"><span>${dest==="hold"?"Each adult stays isolated.":dest+" · "+occupants(dest).length+" of 2 places filled"}</span>
      ${btn("toBench","Breeding vials →")}</div>
    </section>
  </div>`;
}

function incubator() {
  return `<section class="panel incubator">
    <div><div class="eyebrow">Incubator · 25 °C</div><h2>${clock(state.hour)}</h2></div>
    <div><strong>Advance all vials</strong><div class="row">
      ${[1,6,24,96,216].map((h,i)=>btn("time"+h,["+1 h","+6 h","+1 day","+4 days","+9 days"][i])).join("")}
    </div></div>
    <p>Adults emerge around day 9.<br>Allow 24 h more for breeding.</p>
  </section>`;
}

function rack() {
  return `<section class="panel"><h2>Breeding vials</h2>
    <form class="flex" id="create"><label>Vial name<input id="label" maxlength="80" required placeholder="New cross"></label><button>Create vial</button></form>
    <div class="rack">${state.vials.map(v=>`<button id="rack${v.id}" class="secondary" aria-pressed="${current===v.id}">
      ${vialSVG(v,residents(v))}
      <span>${esc(vialName(v,labels))}<small>${description(v)}</small></span></button>`).join("")}</div>
    <p class="fine">Illustrations show representative stages above the food medium. Use the counts for population size.</p></section>`;
}

function crossBadge(c) {
  return `<p>Mother ${who(byId(c.maternalId))}<br>Father ${who(byId(c.paternalId))}</p>
    <p class="fine">Established ${clock(c.hour)} · ${labels.get(c.vialId)} · ${c.fertilizations} fertilizations</p>
    ${overlap(c)?`<p class="info">Adults emerged with parents present. In a real vial the generations could mix and mate. This model tracks identities separately and simulates only deliberate matings, so counts omit those errors.</p>`:""}`;
}
function counts(c) {
  const labels=["Eggs","Larvae","Pupae","Adults","Losses"];
  return `<div class="counts">${Object.values(c.counts).map((n,i)=>`<div><b>${n}</b>${labels[i]}</div>`).join("")}</div>`;
}

function breeding(v) {
  const c=v.cross, present=occupants(v.id);
  if (!c) {
    const isolated=occupants(null);
    if (!isolated.some(f=>f.id===held)) held=isolated[0]?.id;
    return `<p>Select one mature virgin female and one mature male. Sharing a vial alone does not start a cross.</p>
      ${present.map(f=>`<div class="entry"><div><strong>${who(f)}</strong><small>${availability(f)}</small></div>${btn("isolate"+f.id,"Isolate")}</div>`).join("")}
      ${present.length<2?`<div class="row">${btn("choose","Choose stock")}${btn("pick","Select offspring")}</div>
      ${isolated.length?`<div class="flex">${select("held","Individual holding",isolated.map(f=>[f.id,who(f)+" · "+availability(f)]),held)}${btn("inspectHeld","Examine parent",!byId(held)?.stock)}${btn("moveHeld","Transfer")}</div>`:""}`:""}
      <div class="flex"><label>Fertilizations<input id="batch" type="number" min="1" max="1000" value="${esc(batch)}"></label>
      ${btn("establish","Establish cross",present.length!==2,description(vial)==="Ready to mate"?"primary ready":"secondary")}</div>
      <p class="fine">Choose 1–1,000 fertilizations. Mated females cannot be reused.</p>`;
  }
  return crossBadge(c)+`<p><strong>Stages present</strong> · ${c.development.join(", ") || "None"} · ${state.hour-c.hour} h elapsed</p>`+
    (c.counts ? `<p>Parents removed · ${clock(c.removedAt)}</p>${counts(c)}
      <p>${c.counts.adult?residents(v)+" adults currently in this vial. The cohort count includes transferred flies.":c.status==="complete"?"No surviving offspring.":"Advance the clock to follow development."}</p>
      <div class="row">${btn("examine","Examine offspring",!c.counts.adult,"primary")}${btn("toBook","View notebook")}</div>` :
    `<p class="info">Remove both parents to individual holding before adults emerge around day 9. Overlapping generations can lead to unintended mating and incorrect counts, contaminating your results. Development continues after removal.</p>${btn("remove","Remove parents",false,"primary")}`);
}



// The circular eyepiece needs a wider field than the square reference plate.
function optics() {
  const whole = view==="dorsal" || view==="ventral";
  return flySVG(fly,view,zoom*(whole ? 0.8 : 1));
}
function bench() {
  return incubator()+`<div class="two">${rack()}
    <section class="panel">${vial?`<div class="line"><h2>${esc(vialName(vial,labels))}</h2><span class="pill">${description(vial)}</span></div>
    ${breeding(vial)}
    <details><summary>Manage vial</summary><div class="flex"><label>Label<input id="rename" maxlength="80" value="${esc(vial.label)}"></label>
    ${btn("saveName","Rename")}${btn("closeVial","Delete vial")}</div><p>Deletion archives the record and isolates remaining adults.</p></details>`:
    "<h2>Create a vial to begin</h2>"}</section></div>`;
}

function microscope() {
  if (!fly) return `<section class="panel"><h2>Stereomicroscope</h2>
    <p>Remove the parents and advance the incubator until adults emerge. Then examine the offspring here.</p>${btn("toBench","Breeding vials →")}</section>`;
  study.examine(cohort.id);
  const offspring=cohort.cross.offspring, index=offspring.findIndex(f=>f.id===specimen);
  const saved=fly.classification?.text.split(" · ") || [];
  const answers=drafts.get(specimen) || saved;
  const targets=openVials().filter(v=>v.id!==fly.location);
  const completed=tally(offspring).count;
  const free=!fly.location || state.vials.find(v=>v.id===fly.location)?.cross?.removedAt!==null;
  return `<div class="two scope">
    <section class="panel">
      <div class="line"><h2>Stereomicroscope</h2><span class="pill">${completed} / ${offspring.length} recorded</span></div>
      <div class="flex">${select("source","Origin vial",vialOptions(history.filter(v=>v.cross?.offspring.length)),source)}
      ${select("specimen","Specimen",offspring.map(f=>[f.id,sample(f.id)+(f.classification?" · recorded":"")]),specimen)}</div>
      <div class="plate lens" id="optics">${optics()}<span class="tag">${sample(specimen)}</span></div>
      <div class="flex">${select("view","View",Object.entries(views).map(([k,v])=>[k,v[0]]),view)}
      <label for="zoom">Zoom<span aria-hidden="true"> · <span id="power">${zoom.toFixed(1)}×</span></span><input id="zoom" type="range" min="1" max="2" step="0.1" value="${zoom}" aria-valuetext="${zoom.toFixed(1)} times"></label></div>
      <div class="line">${btn("prev","← Previous",index===0)}${index+1} of ${offspring.length}${btn("next","Next →",index===offspring.length-1)}</div>
      <details><summary>Physical cues in words</summary><p>${cues(fly)}</p></details>
    </section>
    <section class="panel">
      <div class="line"><h2>My classification</h2><span class="pill">${fly.classification?"Recorded":"Unrecorded"}</span></div>
      <p>Inspect the tip of the abdomen, the front feet and the thorax. Compare multiple features before deciding.</p>
      <small>A crossed mark means the structure cannot be interpreted. Choose “Cannot score” for that observation.</small>
      <div class="answers">${Object.keys(fields).map((name,i)=>select("trait"+i,name,[["","Choose…"],...choices(name).map(x=>[x,x])],answers[i])).join("")}</div>
      <div id="classificationFeedback" role="status"></div>
      ${btn("save",fly.classification?"Update record":"Record specimen",false,"primary")} ${btn("toBook","Notebook")}
      <hr><h3>Transfer specimen ${sample(specimen)}</h3>
      <p>${locationOf(fly)} · ${availability(fly)}<br>Emergence · ${clock(fly.emergedAt)}</p>
      ${free?`<div class="flex">${select("target","Destination",[...vialOptions(targets),["new","New breeding vial"],...(fly.location?[["hold","Individual holding"]]:[])],dest)}
      ${btn("transfer","Transfer")}</div><small>You can isolate immature adults. Only eligible adults can breed.</small>`:"<p>Remove parents at the vial before transferring.</p>"}
    </section></div>`;
}

function table(label,head,rows) {
  return `<div class="scroll" tabindex="0" role="region" aria-label="${label}"><table><caption>${label}</caption>
  <thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function notebook() {
  const v=record, c=v.cross;
  const rows=c?.offspring.filter(f=>f.classification) || [], summary=tally(rows);
  const advances=log.filter(entry=>entry.start>=v.createdAt && (v.deletedAt===null || entry.start<v.deletedAt));
  return `<div class="two notebook">
    <section class="panel">
      <div class="line"><h2>Laboratory notebook</h2><span class="pill">${v.deletedAt===null?"Active":"Archived"}</span></div>
      ${select("recordId","Vial record",vialOptions(history),v.id)}
      ${c?crossBadge(c)+(c.counts?counts(c)+`<p>Parents removed · ${clock(c.removedAt)}</p>`:"<p>Remove the parents to begin counting.</p>"):"<p>No cross established.</p>"}
      <h3>Observations</h3>
      ${v.observations.map(o=>`<div class="note"><small>${clock(o.hour)}</small>${esc(o.text)}</div>`).join("")}
      ${v.deletedAt===null?`<label>New entry<textarea rows="3" maxlength="2000" id="note" placeholder="Record evidence or questions. Omit personal information.">${esc(notes.get(v.id)||"")}</textarea></label>${btn("addNote","Save observation",false,"primary")}`:""}
      <details><summary>Incubation and transfers</summary>
        <p>Created ${clock(v.createdAt)}${v.deletedAt===null?"":" · Archived "+clock(v.deletedAt)}</p>
        ${advances.map(a=>`<p>${clock(a.start)} · +${a.hours} h at 25 °C</p>`).join("")}
        ${v.transfers.map(t=>`<p>${clock(t.hour)} · ${sample(t.flyId)} · ${t.from||"Holding"} → ${t.to||"Holding"}</p>`).join("")}
      </details>
    </section>
    <section class="panel">
      <div class="line"><h2>Offspring records</h2><span class="pill">${summary.count} / ${c?.counts?.adult ?? "–"} recorded</span></div>
      <p>These are your observations. Revising a specimen updates its row and totals.</p>
      ${summary.incomplete?`<p>${summary.incomplete} records with unscorable structures are listed individually and excluded from phenotype totals.</p>`:""}
      ${rows.length ? table("My phenotype totals",["Sex · Eyes · Wings · Body · Bristles","Count"],[...summary.groups])+
      table("Individual classifications",["ID",...Object.keys(fields),"Recorded"],rows.map(f=>[sample(f.id),...f.classification.text.split(" · "),clock(f.classification.hour)])) :
      "<p class='info'>Classifications saved at the microscope will appear here.</p>"}
      ${btn("review","Examine this cohort",!c?.counts?.adult)}
    </section></div>`;
}

function navigate(i) {
  if (i===3 && station===1 && current) recordId=current;
  if (i===3 && station===2 && source) recordId=source;
  if (i===2 && station===1 && vial?.cross?.offspring.length) source=current;
  station=i;
  render("","tab"+i);
  window.scrollTo(0,0);
}

function onClick(id) {
  if (id==="returnBench"||id==="anyway") {
    $("advanceDialog").close();
    if(id==="returnBench"){current=pendingPairs(state)[0];advanceStep=0;return navigate(1);}
    const step=advanceStep;
    advanceStep=-1;
    return onClick("time"+step);
  }
  if(id==="continueLab"){ restore(previous); $("resume").close(); return; }
  if(id==="backup") return download("investigation.json",snapshot(),"application/json");
  if(id==="fresh"||id==="resetLab") return reset(id==="resetLab");
  if (id==="printReport") return window.print();
  if (id==="help") return $("guide").showModal();
  if (id.startsWith("tab")) return navigate(Number(id.slice(3)));
  if (station>=4) {
    const message=study.action(id);
    if (message!==null) return render(message,id);
  }
  if (id==="toBench") return navigate(1);
  if (id==="toBook") { recordId=station===1?current:source; return navigate(3); }
  if (id==="pick") { dest=current; return navigate(2); }
  if (id==="choose") { dest=current; return navigate(0); }
  if (id==="examine" || id==="review") {
    source=id==="review"?recordId:current;
    return navigate(2);
  }
  if (id.startsWith("stock")) {
    reference=Number(id.slice(5)); referenceView="dorsal";
    render("",id);
    if (matchMedia("(max-width: 850px)").matches) $("reference").scrollIntoView();
    return;
  }
  if (id.startsWith("rack")) current=id.slice(4);
  if (id==="issue") {
    const number=lab.selectStock(stocks[reference].key,sex);
    const target=dest;
    if (target!=="hold") {
      lab.transfer(number,target);
      current=target;
    }
    return render(sample(number)+" · "+title(stocks[reference])+" · "+sex+" added to "+(target==="hold"?"individual holding":target)+".","issue");
  }
  if (id.startsWith("time")) {
    const hours=Number(id.slice(4));
    const pairs=pendingPairs(state);
    if (pairs.length && advanceStep!==-1) {
      advanceStep=hours;
      $("warning").textContent="Ready to mate in "+pairs.join(", ")+". No offspring will be produced in these vials until you establish the cross. Other vials can still develop.";
      return $("advanceDialog").showModal();
    }
    advanceStep=0;
    const pending=due(state.vials,state.hour,hours);
    if (pending.length && !confirm("Parents still present in "+pending.join(", ")+
      ". This step reaches day 8 or later. Adults may soon emerge. Cancel to remove parents yourself, or press OK to advance with parents present.")) return;
    lab.advance(hours);
    log.push({start:state.hour,hours});
    return render("All active vials advanced by "+hours+" h.",id);
  }
  if (id.startsWith("isolate")) lab.transfer(Number(id.slice(7)),null);
  if (id==="inspectHeld") {
    // Founders only. Offspring must go through study.examine.
    const parent=byId(held);
    if (!parent?.stock || parent.location) return;
    const adult=lab.inspect(parent.id);
    $("parentViews").innerHTML=`<p>${who(parent)} · ${availability(parent)}</p>
      ${select("parentView","View",Object.entries(views).map(([key,v])=>[key,v[0]]),"dorsal")}
      <div class="plate refArt" id="parentLens"></div>
      <details><summary>Physical cues in words</summary><p>${cues(adult)}</p></details>
      <p>Use Notebook → Vial record → New entry to record your observations.</p>`;
    const draw=()=>{ $("parentLens").innerHTML=flySVG(adult,$("parentView").value); };
    $("parentView").onchange=draw;
    draw();
    return $("parentScope").showModal();
  }
  if (id==="moveHeld") lab.transfer(held,current);
  if (id==="establish") {
    const missing=occupants(current).some(f=>f.origin&&!f.classification);
    lab.establish(current,Number(batch));
    const label=generation(series(lab.history(),lab.snapshot().adults).get(current));
    if(autoNames.has(current)&&label.endsWith("generation")) lab.renameVial(current,"Cohort from "+occupants(current).map(f=>sample(f.id)).join(" × "));
    return render(missing?"Cross established. Some parents lack observations. Examine them in their original cohort when possible.":"Cross established.");
  }
  if (id==="remove") lab.removeParents(current);
  if (id==="saveName") { lab.renameVial(current,$("rename").value); autoNames.delete(current); }
  if (id==="closeVial") {
    if (!confirm("Archive "+current+" and isolate its remaining adults?")) return;
    lab.deleteVial(current);
    current=lab.snapshot().vials[0]?.id;
  }
  if (id==="next" || id==="prev") {
    const list=cohort.cross.offspring;
    specimen=list[list.findIndex(f=>f.id===specimen)+(id==="next"?1:-1)].id;
  }
  if (id==="save") {
    const firstMissing=classificationFeedback();
    if (firstMissing) return firstMissing.focus();
    lab.classify(specimen,encode(readAnswers()));
    drafts.delete(specimen);
    return render(sample(specimen)+" saved to the notebook.",id);
  }
  if (id==="transfer") {
    const target=$("target").value;
    dest=target==="new"?lab.createVial("Cross "+nextLabel++):target;
    if(target==="new") autoNames.add(dest);
    lab.transfer(specimen,dest==="hold"?null:dest);
    if (dest!=="hold") current=dest;
    return render(sample(specimen)+" transferred to "+(dest==="hold"?"individual holding":dest)+".",id);
  }
  if (id==="addNote") {
    lab.observe(recordId,$("note").value);
    notes.delete(recordId);
    return render("Observation saved.",id);
  }
  render("",id);
}

const readAnswers=()=>Object.keys(fields).map((_,i)=>$("trait"+i).value);
// Keep completion hints in the current microscope only. Never compare with the fly.
function classificationFeedback() {
  const feedback=$("classificationFeedback");
  const missing=[];
  let first;
  Object.keys(fields).forEach((name,i)=>{
    const control=$("trait"+i);
    if (!control.value) {
      first ??= control;
      missing.push(name);
      control.setAttribute("aria-invalid","true");
      control.setAttribute("aria-describedby",feedback.id);
    } else {
      control.removeAttribute("aria-invalid");
      control.removeAttribute("aria-describedby");
    }
  });
  feedback.textContent=missing.length ? "Choose an observation for "+missing.join(", ")+"." : "";
  return first;
}
function guard(fn) {
  try { fn(); } catch(error) {
    $("notice").textContent=error.message;
    $("notice").scrollIntoView({block:"nearest"});
  }
}
document.addEventListener("click",e=>{
  const button=e.target.closest("button");
  if (button?.id) guard(()=>onClick(button.id));
});
$("workspace").onsubmit=e=>{
  e.preventDefault();
  guard(()=>{
    current=lab.createVial($("label").value);
    dest=current;
    render("Created "+current+".","rack"+current);
  });
};
$("workspace").oninput=({target:{id,value}})=>{
  if (station>=4) study.input(id,value);
  schedule();
  if (id==="note") notes.set(recordId,value);
  if (id==="batch") batch=value;
  if (id==="zoom") {
    zoom=Number(value);
    $("power").textContent=zoom.toFixed(1)+"×";
    $("zoom").setAttribute("aria-valuetext",zoom.toFixed(1)+" times");
    $("optics").querySelector("svg").outerHTML=optics();
  }
};
$("workspace").onchange=({target:{id,value}})=>{
  schedule();
  if ($(id)?.tagName==="SELECT") showSelection($(id));
  if (station>=4 && study.change(id,value)) return render("",id);
  if (id.startsWith("trait")) {
    drafts.set(specimen,readAnswers());
    if ($("classificationFeedback").textContent) classificationFeedback();
    return;
  }
  if (id==="sex") sex=value;
  else if (id==="refView") referenceView=value;
  else if (id==="dest") dest=value;
  else if (id==="source") source=value;
  else if (id==="specimen") specimen=Number(value);
  else if (id==="view") { view=value; zoom=1; }
  else if (id==="recordId") recordId=value;
  else if (id==="held") { held=Number(value); $("inspectHeld").disabled=!byId(held)?.stock; return; }
  else return;
  render("",id);
};

const key="sac.drosophila.v1";
let previous=null, timer, paused=true;
function snapshot() {
  return pack({lab:running.save(),study:study.serialize(),drafts:[...drafts],notes:[...notes],
    log,current,autoNames:[...autoNames],nextLabel,source,specimen,recordId});
}
function download(name,text,type="text/csv;charset=utf-8") {
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([text],{type}));
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function save() {
  clearTimeout(timer);
  if(paused) return;
  try {
    const raw=snapshot();
    writeLocal(localStorage,key,previous,raw);
    previous=raw;
    $("saved").textContent="Saved locally · "+new Date().toLocaleString();
  } catch(e) {
    $("saved").textContent="Not saved. Download a backup. "+e.message;
  }
}
function schedule() {
  if(paused) return;
  $("saved").textContent="Saving…";
  clearTimeout(timer);
  timer=setTimeout(save,350);
}
// Keep the current session untouched until the final affirmative action.
function decide(title,message,accept,canSkip=false) {
  const dialog=$("manage");
  $("manageTitle").textContent=title;
  $("manageText").textContent=message;
  dialog.querySelector('[value="accept"]').textContent=accept;
  dialog.querySelector('[value="skip"]').hidden=!canSkip;
  dialog.returnValue="cancel";
  return new Promise(resolve=>{
    dialog.oncancel=()=>{ dialog.returnValue="cancel"; };
    dialog.addEventListener("close",()=>resolve(dialog.returnValue),{once:true});
    dialog.showModal();
  });
}

function restore(raw) {
  const {p,next}=unpack(raw);
  const candidate=makeStudy();
  candidate.load(p.study);
  const names=new Set(p.autoNames);
  displayMode(false);
  running=next;
  lab=next.student;
  study=candidate;
  drafts.clear(); notes.clear();
  for(const [id,a] of p.drafts) drafts.set(id,a);
  for(const [id,n] of p.notes) notes.set(id,n);
  log.length=0;
  for(const step of p.log) log.push(step);
  autoNames=names;
  ({current,nextLabel,source,specimen,recordId}=p);
  dest=current;
  reference=0;sex="female";view=referenceView="dorsal";batch=50;zoom=1;held=undefined;
  paused=false;
  station=0;
  render("Investigation restored. Continue at any laboratory station.");
}
async function reset(saved) {
  const choice=await decide("Keep a backup before starting over?",
    "The JSON file contains internal genetic state. Keep it for restoration only. You will confirm deletion separately.",
    "Download backup",true);
  if(choice!=="accept"&&choice!=="skip") return;
  if(choice==="accept") download("investigation.json",saved?previous:snapshot(),"application/json");
  if(await decide("Delete this investigation?",
    "Starting over will clear this browser’s saved investigation and current work. Downloaded files are unaffected.",
    "Delete and start new")!=="accept") return;
  if(saved) $("resume").close();
  const fresh=session(),id=fresh.student.createVial("First cross");
  restore(pack({lab:fresh.save(),study:makeStudy().serialize(),drafts:[],notes:[],log:[],current:id,autoNames:[id],nextLabel:2}));
  $("notice").textContent="New investigation started.";
}
$("importFile").onchange=async e=>{
  const f=e.target.files[0];
  e.target.value="";
  if(!f) return;
  try {
    const raw=await f.text();
    unpack(raw);
    const choice=await decide("Replace this investigation?",
      "Importing "+f.name+" will replace the current investigation. Cancel to download your current work first.",
      "Replace investigation");
    if(choice==="accept") restore(raw);
    else $("notice").textContent="Import cancelled. Current work retained.";
  }
  catch { $("notice").textContent="Import rejected. Check the file and version. Current work is unchanged."; }
};
// A collapsed preview must still print its selected evidence and timing.
let collapsed=[];
window.addEventListener("beforeprint",()=>{
  collapsed=[...document.querySelectorAll("#report details:not([open])")];
  for(const item of collapsed) item.open=true;
});
window.addEventListener("afterprint",()=>{
  for(const item of collapsed) item.open=false;
  collapsed=[];
});
window.addEventListener("pagehide",save);
document.addEventListener("visibilitychange",()=>{if(document.hidden) save();});
$("resume").oncancel=e=>e.preventDefault();
try { previous=localStorage.getItem(key); } catch { /* save() displays the storage error */ }
if(previous) {
  try {
    unpack(previous);
    $("resumeInfo").textContent="Continue from "+new Date(JSON.parse(previous).saved).toLocaleString()+" on this device.";
  } catch {
    $("continueLab").disabled=true;
    $("resumeInfo").textContent="This local save cannot be read. Download a copy before resetting, then import a valid backup.";
  }
  $("resume").showModal();
} else { paused=false; render(); }
