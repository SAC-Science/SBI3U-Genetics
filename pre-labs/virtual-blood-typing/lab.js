"use strict";
const $ = id => document.getElementById(id);
const printSheet=document.createElement("article");
printSheet.id="casePrint";
document.body.append(printSheet);
function updateProgress() {
  let count=0;
  Array.from($("typingForms").children).forEach((form,i)=>{
    const done=form.dataset.correct==="true" && form.elements.explanation.value.trim();
    if (done) count++;
    $("unknown").options[i].textContent=form.querySelector("h3").textContent+(done?" · Complete":"");
  });
  const message=count+" of 4 samples complete. Check your selections and write an explanation for each sample.";
  if ($("progress").textContent!==message) $("progress").textContent=message;
}
// Each sample keeps its own wells and response fields, including unfinished work.
const sera={A:"Anti-A",B:"Anti-B",D:"Anti-Rh (anti-D)"};
const tasksByKey={
  antigens:["Red blood cell antigens",["A","B","D","None"],"Match each positive well to its antigen."],
  antibodies:["Expected ABO antibodies in plasma",["Anti-A","Anti-B","None"],"Consider which ABO antigens are absent."],
  donors:["Compatible donor red blood cell types · simplified ABO/Rh model",ABO.bloodTypes,"Compare donor A, B and D antigens with the recipient’s."],
  genotypes:["Possible ABO genotypes",ABO.genes,"Check both homozygous and heterozygous possibilities. Rh is separate."]
};
let setNumber=0, typingDirty=false;
function typingForm(type,id) {
  const expected=ABO.profile(type);
  const form=document.createElement("form");
  form.autocomplete="off";
  form.innerHTML=`<h3>${id}</h3><div class="tray"></div>
    <label>Blood type (ABO and Rh)<select required name="type"><option value="">Choose a type</option></select></label>
    <p>Select all that apply in each section. “None” refers only to the listed choices.</p>
    <button>Check answers</button><output aria-live="polite"></output>
    <label>Explain how antibody binding accounts for your observations and why one donor type is compatible.
      <textarea rows="4" name="explanation"></textarea></label>`;
  const tray=form.querySelector(".tray"), check=form.querySelector("button"), feedback=form.querySelector("output");
  for (const [key,label] of Object.entries(sera)) {
    const well=document.createElement("div");
    well.innerHTML=`<button type="button" class="secondary">${bottle(key)}Apply ${label}</button>
      ${reactionWell(null)}
      <label>${label} observation<select required disabled name="${key}">
      <option value="">Choose</option><option>Separate cells</option><option>Clumped cells</option></select></label>`;
    tray.append(well);
    const button=well.querySelector("button");
    button.onclick=()=>{
      typingDirty=true;
      well.querySelector(".well").outerHTML=reactionWell(cellPositions(expected.antigens.includes(key)));
      button.disabled=true;
      button.textContent=label+" applied";
      const field=form.elements[key];
      field.disabled=false;
      field.setAttribute("aria-description",well.querySelector(".well").getAttribute("aria-label"));
      field.focus();
    };
  }
  for (const t of ABO.bloodTypes) form.elements.type.add(new Option("Type "+t,t));
  for (const [key,[title,choices]] of Object.entries(tasksByKey)) {
    const group=document.createElement("fieldset");
    group.innerHTML="<legend>"+title+"</legend>"+choices.map(v=>
      `<label><input type="checkbox" name="${key}" value="${v}">${v}</label>`).join("");
    group.onchange=({target})=>{
      if (target.checked) for (const box of group.querySelectorAll("input")) {
        if ((box.value==="None")!==(target.value==="None")) box.checked=false;
      }
    };
    check.before(group);
  }
  form.oninput=e=>{
    typingDirty=true;
    if (e.target.name!=="explanation") {
      feedback.textContent="";
      form.dataset.correct="false";
    }
    updateProgress();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form);
    if (tray.querySelector("select:disabled") || Object.keys(tasksByKey).some(k=>!data.has(k))) {
      feedback.textContent="Test all three wells and make a selection in every section.";
      return;
    }
    const notes=[];
    for (const [key,label] of Object.entries(sera)) {
      const positive=expected.antigens.includes(key);
      if (positive!==(data.get(key)==="Clumped cells")) notes.push(label+" — look for "+(positive?"clusters of touching cells.":"gaps between individual cells."));
    }
    if (data.get("type")!==type) notes.push("Blood type — use anti-A and anti-B for ABO and anti-D for the sign.");
    for (const [key,[title,,hint]] of Object.entries(tasksByKey)) {
      const answer=expected[key].length?expected[key]:["None"];
      if (answer.join()!==data.getAll(key).join()) notes.push(title+" — "+hint);
    }
    form.dataset.correct=String(notes.length===0);
    updateProgress();
    feedback.textContent=notes.length?"Review these responses and try again.\n"+notes.join("\n"):"All selections are correct. Explain the evidence in your own words.";
  };
  return form;
}
function selectUnknown() {
  Array.from($("typingForms").children).forEach((form,i)=>form.hidden=i!==$("unknown").selectedIndex);
}
function newSet() {
  if (typingDirty && !confirm("Clear all virtual typing observations and explanations and generate a new set?")) return;
  const types=ABO.typingSet();
  printSheet.replaceChildren();
  setNumber++;
  const ids=types.map((_,i)=>"Unknown "+setNumber+"–"+(i+1));
  $("unknown").replaceChildren(...ids.map(id=>new Option(id,id)));
  $("typingForms").replaceChildren(...types.map((t,i)=>typingForm(t,ids[i])));
  updateProgress();
  typingDirty=false;
  selectUnknown();
}
$("unknown").onchange=selectUnknown;
$("newSet").onclick=newSet;
$("printTyping").onclick=()=>{ prepareReport(); window.print(); };
function typingReport(add) {
  printSheet.append(document.querySelector(".brand").cloneNode(true));
  add("strong","SBI3U Genetics · Lab — All About Blood");
  add("h1","Virtual Blood Typing · Student responses");
  add("p","Student name ______________________________   Date ______________");
  add("p",$("progress").textContent);
  for (const form of $("typingForms").children) {
    const data=new FormData(form);
    add("h2",form.querySelector("h3").textContent+(form.dataset.correct==="true" && data.get("explanation").trim()?" · Complete":" · Incomplete"));
    const line=(label,key)=>add("p",label+" — "+(data.getAll(key).join(", ")||"No response recorded"));
    for (const [key,label] of Object.entries(sera)) line(label,key);
    line("Blood type","type");
    for (const [key,[title]] of Object.entries(tasksByKey)) line(title,key);
    line("Scientific explanation","explanation");
  }
  document.body.classList.add("printingCase");
}


function prepareReport() {
  printSheet.replaceChildren();
  typingReport((tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    printSheet.append(node);
  });
}
window.addEventListener("beforeprint",prepareReport);
window.addEventListener("afterprint",()=>document.body.classList.remove("printingCase"));
newSet();
