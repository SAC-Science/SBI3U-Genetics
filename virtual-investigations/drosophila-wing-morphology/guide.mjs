import {flySVG} from "../drosophila-genetics/anatomy.mjs";

// Two fixed reference appearances. No experimental individuals or session state.
for (const wings of ["normal","vestigial"]) {
  const reference={sex:"female",phenotype:{wings,eyes:"red",body:"tan",bristles:"normal"}};
  document.getElementById(wings).innerHTML=flySVG(reference,"dorsal");
}

const links=[...document.querySelectorAll("#path a")];
const sections=links.map(a=>document.querySelector(a.hash));
const controls=document.getElementById("steps");

function showSection(moveFocus) {
  const index=Math.max(0,links.findIndex(a=>a.hash===location.hash));
  sections.forEach((section,i)=>{
    section.classList.toggle("current",i===index);
    if (i===index) links[i].setAttribute("aria-current","step");
    else links[i].removeAttribute("aria-current");
  });
  controls.replaceChildren();
  for (const offset of [-1,1]) {
    const target=links[index+offset];
    if (!target) continue;
    const link=document.createElement("a");
    link.href=target.hash;
    link.className=offset<0?"button secondary":"button";
    const name=target.textContent.replace(/^\d/,"");
    link.textContent=offset<0?"← Previous · "+name:"Next · "+name+" →";
    controls.append(link);
  }
  if (moveFocus) {
    const heading=sections[index].querySelector("h2");
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    sections[index].scrollIntoView({block:"start"});
  }
}
document.body.classList.add("guided");
window.addEventListener("hashchange",()=>{
  if (location.hash!=="#reading") showSection(true);
});
document.getElementById("print").onclick=()=>window.print();
showSection(links.some(a=>a.hash===location.hash));
