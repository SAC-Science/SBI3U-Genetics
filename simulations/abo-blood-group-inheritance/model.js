"use strict";
const ABO = (() => {
  const A = "Iᴬ", B = "Iᴮ", O = "i";
  const alleles = [A,B,O];
  const pairs = [[A,A],[A,O],[B,B],[B,O],[A,B],[O,O]];
  const genes = pairs.map(pair => pair.join(""));
  const groups = ["A","B","AB","O"];
  const sizes = [10,50,100,1000];
  const lookup = new Map(pairs.map((pair,i) => [genes[i],pair]));
  function copies(g) {
    if (!lookup.has(g)) throw RangeError("Invalid ABO genotype");
    return lookup.get(g);
  }
  function trait(g) {
    return [...new Set(copies(g).filter(x => x !== O))].join("").replaceAll(A,"A").replaceAll(B,"B") || "O";
  }
  function combine(x,y) {
    return alleles.indexOf(x) <= alleles.indexOf(y) ? x+y : y+x;
  }
  // Consume whole allele tokens. Bare capital I is not the recessive i.
  function normalize(text) {
    const compact = (text || "").replace(/\s/g,"").replace(/I\^?[Aᴬ]/g,"A").replace(/I\^?[Bᴮ]/g,"B");
    if (!/^[ABi]{1,2}$/.test(compact)) return "";
    const [x,y] = [...compact].map(t => ({A,B,i:O})[t]);
    return y ? combine(x,y) : x;
  }
  function gametes(g) {
    const [x,y] = copies(g);
    return x===y ? [[x,1]] : [[x,.5],[y,.5]];
  }
  const zeroes = keys => Object.fromEntries(keys.map(k => [k,0]));
  function cross(a,b) {
    const rows = gametes(a), cols = gametes(b), expected = zeroes(genes);
    const cells = rows.map(([x,p]) => cols.map(([y,q]) => {
      const g = combine(x,y);
      expected[g] += p*q;
      return {g,weight:p*q};
    }));
    return {a,b,rows,cols,expected,cells};
  }
  function phenotypes(values) {
    const totals = zeroes(groups);
    for (const g of genes) totals[trait(g)] += values[g];
    return totals;
  }
  function sample({a,b},n,onOffspring) {
    if (!sizes.includes(n)) throw RangeError("Invalid sample size");
    const left = copies(a), right = copies(b), counts = zeroes(genes);
    for (let i=0; i<n; i++) {
      const g = combine(left[Math.floor(Math.random()*2)],right[Math.floor(Math.random()*2)]);
      counts[g]++;
      onOffspring?.(g,i);
    }
    return counts;
  }
  function possibleParents(group,partner,child) {
    return genes.filter(g => trait(g)===group && phenotypes(cross(g,partner).expected)[child]>0);
  }
  // Phenotype-only evidence must consider every compatible parental genotype.
  function compatible(first,second,child) {
    return genes.some(g => trait(g)===second && possibleParents(first,g,child).length>0);
  }
  function reacts(group,reagent) {
    if (!groups.includes(group) || !["A","B"].includes(reagent)) throw RangeError("Invalid typing input");
    return group.includes(reagent);
  }
  function freshSample(group) {
    if (!groups.includes(group)) throw RangeError("Invalid group");
    return {group, wells:{}, observations:{A:"",B:""}, guess:"", submitted:false};
  }
  function makeCase() {
    const draw = list => list.splice(Math.floor(Math.random()*list.length),1)[0];
    const pool = groups.slice(), scene = draw(pool);
    const references = [scene,draw(pool),draw(pool)];
    references.push(Math.random()<.5 ? scene : draw(pool));
    const practice = pool[0] || draw(groups.slice());
    const id = "ABO-"+Array.from(crypto.getRandomValues(new Uint32Array(3)),
      n => n.toString(16).padStart(8,"0")).join("-").toUpperCase();
    const specimens = [scene,...Array.from({length:4},()=>draw(references)),practice];
    return {id,samples:specimens.map(freshSample)};
  }
  function submitSample(s) {
    if (s.submitted || !groups.includes(s.guess)) return false;
    s.submitted = ["A","B"].every(r => s.wells[r] && ["Positive","Negative"].includes(s.observations[r]));
    return s.submitted;
  }
  function evaluate(samples,decisions) {
    if (samples.length<5 || !samples.slice(0,5).every(s=>s.submitted) ||
        decisions.length!==4 || !decisions.every(d=>d==="yes" || d==="no")) return null;
    return samples.slice(1,5).map((s,i)=>{
      const match = s.group===samples[0].group;
      return {match,correct:match===(decisions[i]==="yes")};
    });
  }
  // Match each student header to its original row or column before grading.
  function grade(model, answers) {
    const key = normalize;
    const feedback = {};
    function headers(list,prefix) {
      const used = new Set();
      return list.map((_,i) => {
        const id = prefix+i;
        const value = key(answers[id]);
        const index = list.findIndex(([x]) => key(x) === value);
        feedback[id] = !answers[id]?.trim() ? "Missing" : index < 0 ? "Incorrect" :
          used.has(index) ? "Duplicate" : "Correct";
        used.add(index);
        return feedback[id] === "Correct" ? index : -1;
      });
    }
    const rows = headers(model.rows,"a"), cols = headers(model.cols,"b");
    rows.forEach((r,i) => cols.forEach((c,j) => {
      const id = "g"+i+j;
      const value = key(answers[id]);
      feedback[id] = !answers[id]?.trim() ? "Missing" : r < 0 || c < 0 ? "Check headers" :
        value === key(model.cells[r][c].g) ? "Correct" : "Incorrect";
    }));
    return {feedback,rows,cols,correct:Object.values(feedback).every(x => x === "Correct")};
  }


  const bloodTypes=groups.flatMap(group=>[group+"+",group+"-"]);
  function markers(type) {
    if (!bloodTypes.includes(type)) throw RangeError("Invalid ABO/Rh type");
    const abo=type.slice(0,-1);
    const antigens=["A","B"].filter(a=>reacts(abo,a));
    if (type.endsWith("+")) antigens.push("D");
    return antigens;
  }
  // Simplified donor red cell rule. Anti-D is not a naturally occurring ABO antibody.
  function profile(type) {
    const antigens=markers(type);
    const antibodies=["A","B"].filter(a=>!antigens.includes(a)).map(a=>"Anti-"+a);
    const donors=bloodTypes.filter(d=>markers(d).every(a=>antigens.includes(a)));
    const genotypes=genes.filter(g=>trait(g)===type.slice(0,-1));
    return {type,antigens,antibodies,donors,genotypes};
  }
  function typingSet(random=Math.random) {
    const pool=bloodTypes.slice();
    return Array.from({length:4},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);
  }
  return {bloodTypes,profile,typingSet,genes,groups,sizes,trait,normalize,gametes,cross,phenotypes,sample,grade,possibleParents,compatible,reacts,makeCase,freshSample,submitSample,evaluate};
})();
if (typeof module !== "undefined") module.exports = ABO;
