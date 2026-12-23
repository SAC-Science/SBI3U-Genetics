"use strict";
// Each locus contributes one allele to each gamete. Keeping duplicates
// until aggregation preserves the weights of homozygous allele choices.
const Peas = (() => {
  const mono = ["PP", "Pp", "pp"];
  const di = ["RR", "Rr", "rr"].flatMap(r => ["YY", "Yy", "yy"].map(y => r + y));
  const sizes = [10, 50, 100, 1000];

  function trait(g) {
    if (g.length === 2) return g.includes("P") ? "Purple flowers" : "White flowers";
    return (g.includes("R") ? "Round" : "Wrinkled") + (g.includes("Y") ? " yellow" : " green");
  }

  function gametes(g) {
    let choices = [""];
    for (let i = 0; i < g.length; i += 2) {
      choices = choices.flatMap(prefix => [prefix + g[i], prefix + g[i+1]]);
    }
    const weights = {};
    for (const x of choices) weights[x] = (weights[x] || 0) + 1 / choices.length;
    return Object.entries(weights);
  }

  function combine(a, b) {
    return [...a].map((x,i) => [x,b[i]].sort().join("")).join("");
  }

  function cross(a, b) {
    const genes = a.length === 2 ? mono : di;
    if (!genes.includes(a) || !genes.includes(b)) throw RangeError("Invalid cross");
    const rows = gametes(a), cols = gametes(b);
    const expected = Object.fromEntries(genes.map(g => [g,0]));
    const cells = rows.map(([x,p]) => cols.map(([y,q]) => {
      const g = combine(x,y);
      expected[g] += p*q;
      return {g, weight:p*q};
    }));
    return {a,b,rows,cols,cells,expected};
  }

  function draw(g) {
    let result = "";
    for (let i = 0; i < g.length; i += 2) result += g[i + (Math.random() < 0.5 ? 0 : 1)];
    return result;
  }

  function sample({a,b,expected}, n, onOffspring) {
    if (!sizes.includes(n)) throw RangeError("Invalid sample size");
    const counts = Object.fromEntries(Object.keys(expected).map(g => [g,0]));
    for (let i = 0; i < n; i++) {
      const g = combine(draw(a),draw(b));
      counts[g]++;
      onOffspring?.(g,i);
    }
    return counts;
  }

  function phenotypes(values) {
    const totals = {};
    for (const [g,v] of Object.entries(values)) totals[trait(g)] = (totals[trait(g)] || 0) + v;
    return totals;
  }
  // Match allele multisets without losing case. Index the canonical square
  // by the student's chosen header order, rejecting repeated gametes.
  function grade(model, answers) {
    const key = text => [...(text || "").replace(/\s/g,"")].sort().join("");
    const feedback = {};
    function headers(list,prefix) {
      const used = new Set();
      return list.map((_,i) => {
        const id = prefix+i;
        const value = key(answers[id]);
        const index = list.findIndex(([x]) => key(x) === value);
        feedback[id] = !value ? "Missing" : index < 0 ? "Incorrect" :
          used.has(index) ? "Duplicate" : "Correct";
        used.add(index);
        return feedback[id] === "Correct" ? index : -1;
      });
    }
    const rows = headers(model.rows,"a"), cols = headers(model.cols,"b");
    rows.forEach((r,i) => cols.forEach((c,j) => {
      const id = "g"+i+j;
      const value = key(answers[id]);
      feedback[id] = !value ? "Missing" : r < 0 || c < 0 ? "Check headers" :
        value === key(model.cells[r][c].g) ? "Correct" : "Incorrect";
    }));
    return {feedback,rows,cols,correct:Object.values(feedback).every(x => x === "Correct")};
  }
  return {mono,di,sizes,trait,cross,sample,phenotypes,grade};
})();
if (typeof module !== "undefined") module.exports = Peas;
