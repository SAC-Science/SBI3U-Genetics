import {flySVG,cues} from "../../virtual-investigations/drosophila-genetics/anatomy.mjs";
import {vialSVG} from "../../virtual-investigations/drosophila-genetics/vial.mjs";
import {appearance,cycle,practice,specimen,traits} from "./practice.mjs";

const get=id=>document.getElementById(id);
const wild=specimen("female");
get("intro").innerHTML=flySVG(wild);

function slides(id,labels,show){
  const box=get(id);
  function choose(i){
    Array.from(box.children).forEach((el,j)=>el.setAttribute("aria-pressed",i===j));
    show(i);
  }
  labels.forEach((label,i)=>{
    const button=document.createElement("button");
    button.className="secondary";
    button.innerHTML=label;
    button.onclick=()=>choose(i);
    box.append(button);
  });
  choose(0);
}
slides("timeline",cycle.map(([stage,days],i)=>`${vialSVG({cross:{development:[stage.toLowerCase()]}},i===3?3:0)}
  <strong>${i+1}. ${stage}</strong><small>${days}</small>`),
  i=>get("stage").textContent=cycle[i][0]+" · "+cycle[i][2]);

function inspect(fly,views){
  return `<div class="pair">${views.map(view=>`<figure><div class="plate">${flySVG(fly,view)}</div>
    <figcaption>${({dorsal:"Dorsal view",foreleg:"Front leg",thorax:"Thorax",head:"Head",wing:"Wing",abdomen:"Abdomen"})[view]}</figcaption></figure>`).join("")}</div>`;
}
get("sexGuide").innerHTML=["female","male"].map(sex=>`<article><h3>${sex==="male"?"Male":"Female"}</h3>
  ${inspect(specimen(sex),["dorsal","foreleg"])}<p>${sex==="male"?"Rounded tip, broad dark patch and a comb of teeth.":"Longer, pointed tip, separate dark bands and no comb."}</p></article>`).join("");

slides("features",Object.values(traits).map(t=>t[0]),i=>{
  const key=Object.keys(traits)[i];
  const [,view,names,descriptions]=traits[key];
  get("atlas").innerHTML=names.map((name,j)=>`<figure>
    <div class="plate">${flySVG(specimen("female",{[key]:appearance(name)}),view)}</div>
    <figcaption><strong>${name}${j?"":" · wild type"}</strong><br>${descriptions[j]}</figcaption></figure>`).join("");
  if(key==="body") get("atlas").insertAdjacentHTML("beforeend",`<p class="combined">Brown (combined) is darker than tan or yellow and warmer than charcoal ebony. It reflects the combined effects of two mutations. There is no extra single-gene body mutation here. The simulation uses one shade for pigmentation that can vary across the body.</p>`);
});

// Each practice set owns its position and feedback only for this page visit.
function exercise(id,items){
  const box=get(id);
  let index=0, steps=[];
  box.className="exercise";
  function draw(focus=false){
    const q=items[index];
    steps=[];
    const options=q.order?q.order.map((_,i)=>(i+2)%q.order.length):q.options.map((_,i)=>i);
    box.innerHTML=`<h3 tabindex="-1">${id==="readiness"?"Question":"Practice"} ${index+1} of ${items.length}</h3>
      ${q.fly?`<div class="sample">${inspect(q.fly,q.views)}<details><summary>Physical features in words</summary>${cues(q.fly)}</details></div>`:""}
      <form><fieldset><legend>${q.prompt}</legend>
      ${q.order?`<p>Choose each step in order. Use Undo to remove the last step.</p>
        <div class="buttons">${options.map(i=>`<button type="button" class="secondary" data-step="${i}">${q.order[i]}</button>`).join("")}</div>
        <ol aria-label="Your sequence"></ol><button type="button" class="secondary" data-undo>Undo</button>`:
        options.map(i=>`<label><input type="radio" name="choice" value="${i}">${q.options[i]}</label>`).join("")}
      </fieldset><div class="buttons"><button type="submit">Check answer</button><button type="button" class="secondary" data-retry>Retry</button></div></form>
      <p role="status"></p><button data-next hidden>${index+1===items.length?"Practise again":"Next question →"}</button>`;
    const form=box.querySelector("form"), feedback=box.querySelector('[role="status"]'), next=box.querySelector("[data-next]");
    const summary=id==="readiness"?get("completion"):null;
    if(summary) summary.hidden=true;
    const reset=()=>{
      feedback.textContent="";
      next.hidden=true;
      if(summary) summary.hidden=true;
    };
    if(q.order){
      const buttons=[...form.querySelectorAll("[data-step]")];
      const undo=form.querySelector("[data-undo]");
      function update(){
        reset();
        buttons.forEach(b=>b.disabled=steps.includes(Number(b.dataset.step)));
        undo.disabled=!steps.length;
        form.querySelector("ol").innerHTML=steps.map(i=>`<li>${q.order[i]}</li>`).join("");
        feedback.textContent=steps.length?`Step ${steps.length} · ${q.order[steps.at(-1)]}`:"";
      }
      for(const b of buttons) b.onclick=()=>{
        steps.push(Number(b.dataset.step));update();
        (buttons.find(x=>!x.disabled)||form.querySelector('[type="submit"]')).focus({preventScroll:true});
      };
      undo.onclick=()=>{
        const last=steps.pop();update();
        buttons.find(b=>Number(b.dataset.step)===last).focus({preventScroll:true});
      };
      update();
    }
    form.onchange=reset;
    form.onsubmit=e=>{
      e.preventDefault();
      const selected=new FormData(form).get("choice");
      if(q.order?steps.length!==q.order.length:selected===null){
        feedback.textContent=q.order?"Place all the steps first.":"Choose an answer first.";
        return;
      }
      const correct=q.order?steps.every((step,i)=>step===i):Number(selected)===q.answer;
      const done=correct&&index===items.length-1;
      feedback.textContent=(correct?"Correct. ":"Review your choice. ")+q.why+
        (done?(id==="readiness"?" All 14 questions completed. Revisit any technique you want to practise.":" Practice complete."):"");
      next.hidden=!correct;
      if(summary) {
        summary.hidden=!done;
        if(done) summary.querySelector("h3").focus();
      }
    };
    box.querySelector("[data-retry]").onclick=()=>draw(true);
    next.onclick=()=>{index=(index+1)%items.length;draw(true);};
    if(focus) box.querySelector("h3").focus();
  }
  draw();
}
for(const [id,items] of Object.entries(practice)) exercise(id,items);
