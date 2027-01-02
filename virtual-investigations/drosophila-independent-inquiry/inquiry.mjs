import {flySVG, cues} from "../drosophila-genetics/anatomy.mjs";

document.getElementById("print").onclick=()=>window.print();

const gallery=document.getElementById("gallery");
if (gallery) {
  // Fixed examples of appearances only. Each row compares the same region.
  const groups=[
    ["Eye colour","eyes","head",1,["red","white","sepia"]],
    ["Wing morphology","wings","dorsal",3,["normal","vestigial","curly"]],
    ["Body colour","body","abdomen",2,["tan","yellow","ebony"]],
    ["Bristle morphology","bristles","thorax",4,["normal","singed","forked"]]
  ];
  for(const [label,key,view,index,values] of groups){
    const group=document.createElement("div");
    group.className="comparison";
    group.innerHTML="<h3>"+label+"</h3>";
    for(const value of values){
      const fly={sex:"female",phenotype:{eyes:"red",body:"tan",wings:"normal",bristles:"normal",[key]:value}};
      const description=cues(fly).split(". ")[index];
      const figure=document.createElement("figure");
      figure.innerHTML='<div class="plate">'+flySVG(fly,view)+'</div><figcaption>'+value[0].toUpperCase()+value.slice(1)+'</figcaption>';
      figure.querySelector("svg").setAttribute("aria-label",label+" · "+description);
      group.append(figure);
    }
    gallery.append(group);
  }
  const links=[...document.querySelectorAll("#path a")];
  const sections=links.map(a=>document.querySelector(a.hash));
  function show(focus){
    const index=Math.max(0,links.findIndex(a=>a.hash===location.hash));
    links.forEach((link,i)=>{
      sections[i].classList.toggle("current",i===index);
      if(i===index) link.setAttribute("aria-current","step");
      else link.removeAttribute("aria-current");
    });
    const steps=document.getElementById("steps");
    steps.replaceChildren();
    for(const offset of [-1,1]){
      const target=links[index+offset];
      if(!target) continue;
      const a=document.createElement("a");
      a.href=target.hash;
      a.className=offset<0?"button secondary":"button";
      a.textContent=offset<0?"← Previous":"Next →";
      a.setAttribute("aria-label",a.textContent+" "+target.lastChild.textContent);
      steps.append(a);
    }
    if(focus){
      const heading=sections[index].querySelector("h2");
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      sections[index].scrollIntoView();
    }
  }
  document.body.classList.add("guided");
  addEventListener("hashchange",()=>{if(location.hash!=="#reading") show(true);});
  show(links.some(a=>a.hash===location.hash));
}
