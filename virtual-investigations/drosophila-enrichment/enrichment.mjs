import {flySVG} from "../drosophila-genetics/anatomy.mjs";

// Fixed reference appearances only. Never read live specimens or session data.
const female = {sex:"female", phenotype:{eyes:"red",body:"tan",wings:"normal",bristles:"normal"}};
const male = {...female, sex:"male"};
const whiteMale = {...male, phenotype:{...male.phenotype,eyes:"white"}};
const curly = {...female, phenotype:{...female.phenotype,wings:"curly"}};
const contrasting = {...female, phenotype:{...female.phenotype,eyes:"sepia",body:"ebony"}};
const artwork = {
  parents: [female,whiteMale,"dorsal","Red-eyed female with a tapered abdomen and white-eyed male with a rounded abdominal tip"],
  pair: [female,male,"dorsal","Female with a tapered abdomen and male with a rounded abdominal tip"],
  wings: [female,curly,"dorsal","Adult flies with flat and upward-curving wings"],
  twins: [male,male,"head","Two flies with the same visible red eye colour"],
  contrast: [female,contrasting,"dorsal","Red eyes and tan body compared with sepia eyes and ebony body"],
  features: [female,null,"head","Fruit fly head beside a conceptual genetic map. The interval from A to B is shorter than B to C. No physical scale is shown."]
};
for (const box of document.querySelectorAll("[data-view]")) {
  const [left,right,view,description]=artwork[box.dataset.view];
  box.setAttribute("role","img");
  box.setAttribute("aria-label",description);
  box.insertAdjacentHTML("afterbegin",flySVG(left,view)+(right?flySVG(right,view):""));
}

// Guide pages use their own markup as the source for order and step names.
const links=[...document.querySelectorAll("#path a")];
if (links.length) {
  const sections=links.map(link=>document.querySelector(link.hash));
  const steps=document.getElementById("steps");
  function show(focus) {
    const current=Math.max(0,links.findIndex(link=>link.hash===location.hash));
    links.forEach((link,i)=>{
      sections[i].classList.toggle("current",i===current);
      if(i===current) link.setAttribute("aria-current","step");
      else link.removeAttribute("aria-current");
    });
    steps.replaceChildren();
    for (const offset of [-1,1]) {
      const target=links[current+offset];
      if(!target) continue;
      const button=document.createElement("a");
      button.href=target.hash;
      button.className=offset<0?"button secondary":"button";
      button.textContent=offset<0?"← Previous":"Next →";
      button.setAttribute("aria-label",button.textContent+" "+sections[current+offset].querySelector("h2").textContent);
      steps.append(button);
    }
    if(focus) {
      const heading=sections[current].querySelector("h2");
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      sections[current].scrollIntoView();
    }
  }
  document.body.classList.add("guided");
  addEventListener("hashchange",()=>{if(location.hash!=="#reading") show(true);});
  show(links.some(link=>link.hash===location.hash));
}
