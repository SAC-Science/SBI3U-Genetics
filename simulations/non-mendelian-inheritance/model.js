"use strict";
// The three interpretations share the same locus and sampling procedure.
const Colour = (() => {
  const red = "Cᴿ", white = "Cᵂ";
  const genes = [red+red,red+white,white+white];
  const sizes = [10,50,100,1000];
  const names = {
    complete:["Red","Red","White"],
    flower:["Red flowers","Pink flowers","White flowers"],
    coat:["Red coat","Roan coat","White coat"]
  };
  function trait(g,kind) {
    return names[kind][genes.indexOf(g)];
  }
  function phenotypes(values,kind) {
    const totals = {};
    for (const g of genes) {
      const name = trait(g,kind);
      totals[name] = (totals[name] || 0) + values[g];
    }
    return totals;
  }

  function normalize(text) {
    const raw = (text || "").replace(/\s/g,"").replaceAll("ᴿ","R").replaceAll("ᵂ","W").toUpperCase();
    if (!/^(C[RW]){1,2}$/.test(raw)) return "";
    return raw.match(/C[RW]/g).sort().map(x => x === "CR" ? red : white).join("");
  }
  function gametes(g) {
    if (!genes.includes(g)) throw RangeError("Unknown genotype");
    return g === genes[1] ? [[red,.5],[white,.5]] : [[g.slice(0,2),1]];
  }
  const combine = (x,y) => x === y ? x+y : genes[1];
  const empty = () => Object.fromEntries(genes.map(g => [g,0]));
  function cross(a,b) {
    const rows = gametes(a), cols = gametes(b);
    const expected = empty();
    const cells = rows.map(([x,p]) => cols.map(([y,q]) => {
      const g = combine(x,y);
      expected[g] += p*q;
      return {g,weight:p*q};
    }));
    return {a,b,rows,cols,expected,cells};
  }
  // Each allele label occupies two characters. Pick one copy per parent.
  const draw = g => Math.random() < .5 ? g.slice(0,2) : g.slice(2);
  function sample({a,b},n,onOffspring) {
    if (!sizes.includes(n)) throw RangeError("Invalid sample size");
    const counts = empty();
    for (let i=0; i<n; i++) {
      const g = combine(draw(a),draw(b));
      counts[g]++;
      onOffspring?.(g,i);
    }
    return counts;
  }
  function ratio(values) {
    const counts = Object.values(values).map(p => p*4);
    const unit = Math.min(...counts.filter(Boolean));
    return counts.map(n => n/unit).join(":");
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

  return {genes,sizes,trait,phenotypes,normalize,cross,sample,ratio,grade};
})();
if (typeof module !== "undefined") module.exports = Colour;
