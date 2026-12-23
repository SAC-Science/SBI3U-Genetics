"use strict";
// Run with node model.test.js. No browser or packages required.
const assert = require("node:assert/strict");
const {mono,di,sizes,cross,sample,phenotypes} = require("./model.js");
const {grade} = require("./model.js");

// Independent reference: multiply marginal probabilities at each locus.
function expectedAt(a,b,g) {
  const dominant = pair => [...pair].filter(x => x === x.toUpperCase()).length/2;
  const p = dominant(a), q = dominant(b);
  return [ (1-p)*(1-q), p*(1-q)+(1-p)*q, p*q ][2*dominant(g)];
}
function checkDistribution(obj) {
  assert.equal(Object.values(obj).reduce((a,b) => a+b,0),1);
}
let trials = 0;
for (const genes of [mono,di]) {
  for (const a of genes) for (const b of genes) {
    const model = cross(a,b);
    // Reverse both axes and allele notation, including the locus order.
    const answers = {};
    const reverse = x => [...x].reverse().join(" ");
    const rows = model.rows.slice().reverse(), cols = model.cols.slice().reverse();
    cols.forEach(([y],j) => { answers["b"+j] = reverse(y); });
    rows.forEach(([x],i) => {
      answers["a"+i] = reverse(x);
      cols.forEach(([y],j) => { answers["g"+i+j] = reverse(x+y); });
    });
    assert(grade(model,answers).correct);
    assert(!grade(model,{}).correct);
    assert(!grade(model,{...answers,g00:"invalid"}).correct);
    if (rows.length > 1) assert.equal(grade(model,{...answers,a1:answers.a0}).feedback.a1,"Duplicate");
    if (cols.length > 1) assert.equal(grade(model,{...answers,b1:answers.b0}).feedback.b1,"Duplicate");
    checkDistribution(model.expected);
    checkDistribution(phenotypes(model.expected));
    assert.deepEqual(model.expected,cross(b,a).expected);
    for (const [g,p] of Object.entries(model.expected)) {
      let ref = 1;
      for (let i=0; i<g.length; i+=2) {
        ref *= expectedAt(...[a,b,g].map(s => s.slice(i,i+2)));
      }
      assert.equal(p,ref);
    }
    for (const [parent,list] of [[a,model.rows],[b,model.cols]]) {
      checkDistribution(Object.fromEntries(list));
      const loci = parent.match(/../g);
      assert.equal(list.length,loci.reduce((n,pair) => n*new Set(pair).size,1));
      for (const [x,p] of list) {
        assert.equal(p,1/list.length);
        loci.forEach((pair,i) => assert(pair.includes(x[i])));
      }
    }
    model.cells.forEach((row,i) => row.forEach(({g,weight},j) => {
      const [x,p] = model.rows[i], [y,q] = model.cols[j];
      assert.equal(weight,p*q);
      for (let k=0;k<x.length;k++) {
        assert([x[k]+y[k],y[k]+x[k]].includes(g.slice(2*k,2*k+2)));
      }
    }));
    for (const n of sizes) {
      const drawn = [];
      const counts = sample(model,n,(g,i) => drawn[i] = g);
      assert.equal(drawn.length,n);
      for (const g of genes) assert.equal(drawn.filter(x => x === g).length,counts[g]);
      assert.equal(Object.values(counts).reduce((s,c) => s+c,0),n);
      for (const g of Object.keys(counts)) if (counts[g]) assert(model.expected[g]>0);
      trials++;
    }
  }
}
for (const [a,b,ratio] of [
  ["Pp","Pp",[3,1]], ["RrYy","RrYy",[9,3,3,1]], ["RrYy","rryy",[1,1,1,1]],
  ["RRYY","rryy",[1,0,0,0]], ["rryy","rryy",[0,0,0,1]],
  ["RrYY","RrYY",[3,0,1,0]], ["RRYy","RRYy",[3,1,0,0]]
]) {
  const total = ratio.reduce((s,c) => s+c,0);
  assert.deepEqual(Object.values(phenotypes(cross(a,b).expected)),ratio.map(n => n/total));
}
assert.throws(() => cross("PP","RrYy"),RangeError);
assert.throws(() => cross("",""),RangeError);
assert.throws(() => sample(cross("PP","PP"),0),RangeError);
for (const g of ["Pp","RrYy"]) {
  const m = cross(g,g);
  const results = Array.from({length:100},() => sample(m,1000));
  assert(new Set(results.map(x => JSON.stringify(x))).size > 1);
  for (const [name,p] of Object.entries(m.expected)) {
    const observed = results.reduce((sum,x) => sum+x[name],0)/100000;
    assert(Math.abs(observed-p)<0.01);
  }
}
console.log("Passed 90 ordered crosses,",trials,"samples, benchmarks, invalid inputs and variation checks.");
