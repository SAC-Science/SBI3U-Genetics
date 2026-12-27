"use strict";
const PigeonLab=(()=>{
  const get=id=>document.getElementById(id);
  const traits=[
    ["Crest","Autosomal recessive","Complete dominance",
      "A crest forms when feathers on the back of the head and neck grow in the reverse direction, pointing up. In the worksheet model, CC and Cc produce smooth heads. Only cc produces a crest.",
      ["Uncrested · smooth nape","Crested · raised feathers"],
      "Two smooth-headed carriers have a crested chick. Which genotype did it inherit?",["CC","cc","Cc"],1,
      "Each carrier can pass c. A chick needs two recessive copies to show a crest."],
    ["Foot feathering","Multigene inheritance","Gene interactions",
      "Look at the feet and toes. Variants at the slipper and grouse loci can combine to produce extensive feathering called muffs. Utah’s simplified worksheet uses ff for bare, Ff for partial and FF for feathered feet. That shortcut cannot describe all the gene combinations in real pigeons.",
      ["Bare · exposed toes","Light · short feathers","Extensive · long muffs"],
      "Why might a single F/f model miss differences in foot feathers?",["Several genes interact","All feet are identical","Only W carries this trait"],0,
      "Different combinations of slipper and grouse variants can change feather coverage."],
    ["Wing pattern","Autosomal multiple alleles","Dominance hierarchy",
      "Wing pattern describes how pigment is distributed across wing feathers. In Utah’s key, T-check (Wᵗ) > checker (Wᶜ) > bar (Wᵇ) > barless (Wˡ). The higher allele in a pair determines the visible pattern unless another gene such as Spread masks it. Here W with a superscript names an autosomal allele, separate from the W chromosome.",
      ["T-check · nearly solid","Checker · dark patches","Bar · two bands","Barless · no bands"],
      "With no masking, what pattern would WᶜWᵇ produce?",["Barless","Bar","Checker"],2,
      "Checker outranks bar. Only T-check ranks above checker."],
    ["Major colour","Z-linked multiple alleles","Sex linkage",
      "Major colour sets the underlying feather pigmentation. We use allele names in dominance order: ash-red > blue/black > brown. Males have two Z chromosomes and express the higher-ranking allele. Females have one Z, and W lacks a second copy of this locus. Spread and dilute can change the appearance of the base colour.",
      ["Ash-red · reddish bars","Blue/black · dark bars","Brown · brown bars"],
      "How many major colour alleles does a ZW female have?",["One","Two","Three"],0,
      "Only her Z carries this gene. Three allele types exist in the population."],
    ["Spread","Autosomal dominant","Epistasis",
      "SS or Ss distributes pigmentation more evenly across the plumage and can hide wing bars or checks. With ss, Spread does not mask the pattern. A blue/black bird can look black with Spread, while a brown bird can look uniformly brown.",
      ["ss · bars visible","Spread · blue/black base","Spread · brown base"],
      "A bird with Spread has no visible bars. What could it pass on?",["Only barless","A hidden bar allele","No pattern alleles"],1,
      "Spread changes pigment distribution. The underlying wing pattern alleles remain."],
    ["Recessive red","Autosomal recessive","Epistasis",
      "With rr, mostly red plumage can mask major colour, Spread and wing pattern. RR and Rr do not produce this masking effect. Ash-red is a different Z-linked major colour that can show wing markings.",
      ["Ash-red · bars visible","Recessive red · masked pattern"],
      "Why can an rr pigeon hide its major colour?",["It loses its Z","The colour gene disappears","One gene masks another"],2,
      "This is epistasis. Recessive red changes the appearance of other loci without removing them."],
    ["Dilute","Z-linked recessive","Sex linkage",
      "Dilute lightens the pigment produced by other genes. Zᴰ gives full intensity and Zᵈ gives dilution when no Zᴰ is present. A ZZ male generally needs two Zᵈ copies. A ZW female needs just one because W has no corresponding allele.",
      ["Non-dilute · strong pigment","Dilute · lighter pigment"],
      "Which pair expresses dilution in this model?",["ZᴰZᵈ and ZᴰW","ZᵈZᵈ and ZᵈW","ZᴰZᴰ and ZᵈW"],1,
      "A single Zᴰ prevents dilution. A ZᵈW female has no second allele to mask Zᵈ."]
  ];

  function figure(label,art) {
    return `<figure><svg viewBox="0 0 180 120" aria-hidden="true" stroke="#28394c" stroke-width="1.6" stroke-linejoin="round">${art}</svg><figcaption>${label}</figcaption></figure>`;
  }
  function foot(level) {
    const feathers=Array.from({length:level*4},(_,i)=>
      `<path transform="rotate(${i*17-52} 90 50)" d="M87 48Q72 63 90 ${level===1?78:108}Q103 65 93 48" fill="#c1cfdf"/>`).join("");
    return '<path d="M84 15L84 79L38 92L42 97L86 90L70 108L79 108L95 89L134 95L137 90L96 80V15" fill="#d58a79"/>'+feathers+
      '<path d="M57 8Q61 39 80 47L84 40L91 51L96 41L102 46L122 8" fill="#91a9bd"/>';
  }
  // Side view. Keep wing geometry fixed so markings can be compared directly.
  function pigeon(t,k) {
    const [base,ink]=({
      3:[["#e1c7ba","#974d37"],["#9baec3","#273341"],["#c2a492","#704332"]],
      4:[["#9baec3","#273341"],["#434958","#434958"],["#79503b","#79503b"]],
      5:[["#e1c7ba","#974d37"],["#ae5233","#ae5233"]],
      6:[["#879db6","#263444"],["#d6d9d9","#93989f"]]
    })[t]?.[k]||["#abbfd2","#34465c"];
    const pattern=t===2?k:t===4&&k||t===5&&k?3:2;
    const checks=Array.from({length:9},(_,j)=>{
      const x=63+j%3*10+Math.floor(j/3)*2,y=53+Math.floor(j/3)*9;
      return `<path d="M${x} ${y}l9 1 -4 7 -6 -2Z"/>`;
    }).join("");
    return `<path d="M66 87l-4 20H49m13 0 9 4m14-23-3 19H72m10 0 9 4" stroke="#974b41" stroke-width="3" fill="none"/>
      <path fill="${base}" d="M25 30Q23 10 42 11Q57 11 60 30Q62 39 87 42Q113 44 139 73L174 89L168 99L120 88Q45 112 29 77Q21 63 28 43Z"/>
      ${t===0&&k?'<path d="M53 17L64 6L63 18L72 12L66 27L74 24L66 38L58 34" fill="#657d98"/>':""}
      <path fill="#f0c193" d="M26 26L7 34L28 34Z"/><circle cx="37" cy="23" r="5" fill="#ffc36d"/><circle cx="37" cy="23" r="2"/>
      <path fill="${pattern===0?ink:base}" d="M53 64Q56 37 99 49Q122 54 149 83Q57 91 53 64Z"/>
      <g fill="${pattern===0?base:ink}" stroke="none">${pattern<2?checks:""}
      ${pattern===0?'<path fill="'+ink+'" d="M55 62Q66 38 103 52L130 71L62 68Z"/>':""}
      ${pattern<3?'<path fill="'+ink+'" d="M97 49L105 52L96 84H87ZM111 55L118 60L110 83H102Z"/>':""}</g>`;
  }

  get("gametes").innerHTML=[["Human female","XX","X"],["Human male","XY","XY"],
    ["Pigeon female","ZW","ZW"],["Pigeon male","ZZ","Z"]].map(([name,pair,choices],i)=>{
    const xs=choices.length===1?[90]:[48,132];
    const label=(x,y,s)=>`<text stroke="none" fill="#203555" text-anchor="middle" font-size="18" font-weight="bold" x="${x}" y="${y}">${s}</text>`;
    return figure(name+" · "+pair+" → "+(i%2?"sperm ":"eggs ")+choices.split("").join(" or "),
      label(90,22,pair)+xs.map((x,j)=>`<path d="M90 30L${x} 61"/><circle cx="${x}" cy="84" r="22" fill="white"/>`+label(x,90,choices[j])).join(""));
  }).join("");

  const fields=traits.map(([name,pattern,concept,description,labels,question,options,correct,reason],i)=>{
    get("cards").insertAdjacentHTML("beforeend",`<details><summary>${name}</summary>
      <div class="diagrams">${labels.map((label,k)=>figure(label,i===1?foot(k):pigeon(i,k))).join("")}</div>
      <p><strong>${pattern}.</strong> ${description}</p></details>`);
    get("reference").insertAdjacentHTML("beforeend",`<tr><th scope="row">${name}</th><td>${pattern}</td><td>${concept}</td></tr>`);
    const field=document.createElement("select"), prompt=document.createElement("label"), feedback=document.createElement("output");
    field.id="answer"+i;
    field.add(new Option("Choose an answer",""));
    options.forEach((answer,k)=>field.add(new Option(answer,k)));
    prompt.append((i+1)+". "+question,field);
    feedback.htmlFor.add(field.id);
    feedback.setAttribute("aria-live","polite");
    get("quiz").append(prompt,feedback);
    field.onchange=()=>{
      feedback.textContent=field.value===""?"":(field.selectedIndex===correct+1?"Correct. ":"Try again. ")+reason;
      update();
    };
    return field;
  });
  function update() {
    const count=fields.filter((f,i)=>f.selectedIndex===traits[i][7]+1).length;
    get("quizStatus").textContent=count+" of 7 correct · "+(count===7?"Complete":"In progress");
  }
  get("clearQuiz").onclick=()=>{
    fields.forEach(f=>f.selectedIndex=0);
    get("quiz").querySelectorAll("output").forEach(o=>o.textContent="");
    update();
    fields[0].focus();
  };
  update();
  function report(paper,add) {
    add(paper,"h2","D. Check Your Understanding · "+get("quizStatus").textContent);
    fields.forEach((field,i)=>add(paper,"p",(i+1)+". "+traits[i][5]+" — "+
      (field.value===""?"Incomplete":field.selectedOptions[0].textContent)));
  }
  return {report};
})();
