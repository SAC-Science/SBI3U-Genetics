"use strict";
const assert = require("node:assert/strict");
const {genes,sizes,trait,cross,grade,normalize,phenotypes,sample,ratio} = require("./model.js");
const [RR,RW,WW] = genes;
const expected = [
  [[4,0,0],[2,2,0],[0,4,0]],
  [[2,2,0],[1,2,1],[0,2,2]],
  [[0,4,0],[0,2,2],[0,0,4]]
];
const sum = data => Object.values(data).reduce((a,b) => a+b,0);
assert.deepEqual(genes,["CᴿCᴿ","CᴿCᵂ","CᵂCᵂ"]);
assert.deepEqual(genes.map(g => trait(g,"flower")),["Red flowers","Pink flowers","White flowers"]);
assert.deepEqual(genes.map(g => trait(g,"coat")),["Red coat","Roan coat","White coat"]);
for (const text of ["CRCW","CWCR","CᵂCᴿ","CR Cᵂ","cw cr"]) assert.equal(normalize(text),RW);
for (const text of ["","R","C","CRR","CWCWCR","CWCP","CWW","RW"]) assert.equal(normalize(text),"");
assert.throws(() => cross("bad",WW),RangeError);
for (const n of [0,20,-1,1.2,NaN]) assert.throws(() => sample(cross(RR,WW),n),RangeError);

let runs = 0;
for (const kind of ["flower","coat"]) {
  for (const [i,a] of genes.entries()) for (const [j,b] of genes.entries()) {
    const m = cross(a,b);
    const ref = expected[i][j].map(n => n/4);
    assert.deepEqual(Object.values(m.expected),ref);
    assert.deepEqual(m.expected,cross(b,a).expected);
    assert.equal(sum(m.expected),1);
    for (const axis of [m.rows,m.cols]) assert.equal(sum(Object.fromEntries(axis)),1);
    const visible = phenotypes(m.expected,kind);
    assert.equal(sum(visible),1);
    assert.deepEqual(Object.values(visible),ref);
    assert.deepEqual(Object.values(phenotypes(m.expected,"complete")),[ref[0]+ref[1],ref[2]]);
    const answers = {};
    const plain = x => x.replaceAll("ᴿ","R").replaceAll("ᵂ","W");
    m.rows.forEach(([x,p],r) => {
      const row = m.rows.length-1-r;
      answers["a"+row] = plain(x);
      m.cols.forEach(([y,q],c) => {
        const col = m.cols.length-1-c;
        answers["b"+col] = plain(y);
        answers["g"+row+col] = plain(y+x);
        assert.equal(m.cells[r][c].weight,p*q);
        assert.equal(m.cells[r][c].g,normalize(y+x));
      });
    });
    assert(grade(m,answers).correct);
    for (const bad of ["","CRC","CR",answers.g00 === "CRCR" ? "CWCW" : "CRCR"]) {
      assert(!grade(m,{...answers,g00:bad}).correct);
    }
    if (i===1) assert(!grade(m,{...answers,a1:answers.a0}).correct);
    if (j===1) assert(!grade(m,{...answers,b1:answers.b0}).correct);
    for (const n of sizes) {
      const draws = [];
      const counts = sample(m,n,(g,k) => draws[k]=g);
      assert.equal(draws.length,n);
      assert.equal(sum(counts),n);
      assert.equal(sum(phenotypes(counts,kind)),n);
      for (const g of genes) {
        assert.equal(draws.filter(x => x===g).length,counts[g]);
        if (!m.expected[g]) assert.equal(counts[g],0);
      }
      runs++;
    }
  }
}
const m = cross(RW,RW);
assert.equal(ratio(m.expected),"1:2:1");
for (const k of ["complete","flower","coat"]) {
  assert.equal(ratio(phenotypes(m.expected,k)),k==="complete"?"3:1":"1:2:1");
}
const trials = Array.from({length:100},() => sample(m,1000));
assert(new Set(trials.map(x => x[RW])).size>1);
for (const g of genes) {
  const p = trials.reduce((n,t) => n+t[g],0)/100000;
  assert(Math.abs(p-m.expected[g])<.01);
}
console.log("Passed 18 ordered crosses,",runs,"samples, notation, grading, comparison and 100 repeated trials.");
