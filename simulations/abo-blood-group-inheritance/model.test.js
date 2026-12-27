"use strict";
const assert = require("node:assert/strict");
const m = require("./model");
const [AA,Ai,BB,Bi,AB,ii] = m.genes;
const codes = ["AA","Ai","BB","Bi","AB","ii"];
const types = ["A","A","B","B","AB","O"];
const sum = obj => Object.values(obj).reduce((x,y)=>x+y,0);
const plain = x => x.replaceAll("A","IA").replaceAll("B","IB");
assert.deepEqual(m.groups,["A","B","AB","O"]);
assert.deepEqual(m.genes.map(m.trait),types);
for (const text of ["IBIA","AB","BA","Iᴬ Iᴮ","I^BI^A"]) assert.equal(m.normalize(text),AB);
for (const text of ["","I","Ii","O","IAIAi","AAB","Ix","iI","IA!"]) assert.equal(m.normalize(text),"");
assert.throws(()=>m.cross("x",Ai),RangeError);
for (const n of [0,20,-10,NaN,"10"]) assert.throws(()=>m.sample(m.cross(Ai,Bi),n),RangeError);

// Independent reference enumerates four copy pairings, including duplicate gametes.
let runs=0;
for (const [i,a] of m.genes.entries()) {
  assert.equal(m.normalize(plain(codes[i])),a);
  assert.equal(m.normalize(plain([...codes[i]].reverse().join(""))),a);
  const expectedGametes = {};
  for (const c of codes[i]) expectedGametes[c]=(expectedGametes[c]||0)+.5;
  assert.deepEqual(Object.fromEntries(m.gametes(a).map(([x,p])=>[x.replace("Iᴬ","A").replace("Iᴮ","B"),p])),expectedGametes);
  assert.equal(sum(expectedGametes),1);
  for (const [j,b] of m.genes.entries()) {
    const model = m.cross(a,b);
    const ref = Array(6).fill(0), visible = {A:0,B:0,AB:0,O:0};
    for (const x of codes[i]) for (const y of codes[j]) {
      const index = codes.indexOf([x,y].sort().join(""));
      ref[index]+=.25;
      visible[types[index]]+=.25;
    }
    assert.deepEqual(Object.values(model.expected),ref);
    assert.deepEqual(m.phenotypes(model.expected),visible);
    assert.equal(sum(model.expected),1);
    assert.equal(sum(visible),1);
    assert.deepEqual(model.expected,m.cross(b,a).expected);
    const answers = {};
    model.rows.forEach(([x,p],r)=>{
      const row = model.rows.length-1-r;
      answers["a"+row] = x;
      model.cols.forEach(([y,q],c)=>{
        const col = model.cols.length-1-c;
        answers["b"+col] = y;
        answers["g"+row+col] = y+x;
        assert.equal(model.cells[r][c].weight,p*q);
        assert.equal(model.cells[r][c].g,m.normalize(y+x));
      });
    });
    assert(m.grade(model,answers).correct);
    assert(!m.grade(model,{...answers,g00:"IA"}).correct);
    assert(!m.grade(model,{}).correct);
    if (model.rows.length===2) assert.equal(m.grade(model,{...answers,a1:answers.a0}).feedback.a1,"Duplicate");
    for (const n of m.sizes) {
      const drawn=[];
      const counts=m.sample(model,n,(g,k)=>drawn[k]=g);
      assert.equal(sum(counts),n);
      assert.equal(sum(m.phenotypes(counts)),n);
      assert.equal(drawn.length,n);
      for (const g of m.genes) {
        if (!model.expected[g]) assert.equal(counts[g],0);
        assert.equal(drawn.filter(x=>x===g).length,counts[g]);
      }
      runs++;
    }
  }
}
for (const [x,y,expected] of [
  [Ai,Bi,[.25,.25,.25,.25]],[AB,ii,[.5,.5,0,0]],[AB,AB,[.25,.25,.5,0]],
  [AA,BB,[0,0,1,0]],[Ai,ii,[.5,0,0,.5]],[ii,ii,[0,0,0,1]]
]) assert.deepEqual(Object.values(m.phenotypes(m.cross(x,y).expected)),expected);
const allowed = [
  [["A","O"],m.groups,["A","B","AB"],["A","O"]],
  [m.groups,["B","O"],["A","B","AB"],["B","O"]],
  [["A","B","AB"],["A","B","AB"],["A","B","AB"],["A","B"]],
  [["A","O"],["B","O"],["A","B"],["O"]]
];
for (const [i,x] of m.groups.entries()) {
  assert.deepEqual(["A","B"].map(r=>m.reacts(x,r)),[[true,false],[false,true],[true,true],[false,false]][i]);
  for (const [j,y] of m.groups.entries()) for (const z of m.groups)
    assert.equal(m.compatible(x,y,z),allowed[i][j].includes(z));
}
assert.throws(()=>m.reacts("O","X"),RangeError);
assert.deepEqual(m.possibleParents("A",ii,"O"),[Ai]);
assert.deepEqual(m.possibleParents("A",ii,"A"),[AA,Ai]);
const ids = new Set(), matches = new Set();
for (const [i,group] of m.groups.entries()) {
  const s=m.freshSample(group);
  s.wells={A:[],B:[]};
  s.guess=group;
  assert.equal(m.submitSample(s),false);
  const pair=["A","B"].map(r=>m.reacts(group,r)?"Positive":"Negative");
  assert.deepEqual(pair,[["Positive","Negative"],["Negative","Positive"],
    ["Positive","Positive"],["Negative","Negative"]][i]);
  [s.observations.A,s.observations.B]=pair;
  assert(m.submitSample(s));
  assert(!m.submitSample(s));
  assert.deepEqual(m.freshSample(group),{group,wells:{},observations:{A:"",B:""},guess:"",submitted:false});
}
for (let i=0;i<100;i++) {
  const {id,samples}=m.makeCase();
  assert(id && !ids.has(id));
  ids.add(id);
  assert.equal(samples.length,6);
  assert(samples.every(s=>!s.submitted && !s.guess && !Object.keys(s.wells).length));
  const data=samples.map(s=>s.group);
  assert.equal(new Set(data).size,4);
  const answers=data.slice(1,5).map(g=>g===data[0]?"yes":"no");
  const count=answers.filter(v=>v==="yes").length;
  assert(count===1 || count===2);
  matches.add(count);
  assert(answers.filter(x=>x==="no").length>=2);
  for (const s of samples.slice(0,5)) {
    assert.equal(m.evaluate(samples,answers),null);
    s.wells={A:[],B:[]};
    s.observations={A:"Negative",B:"Positive"};
    s.guess="B";
    assert(m.submitSample(s));
  }
  assert.equal(m.evaluate(samples,["yes"]),null);
  assert(m.evaluate(samples,answers).every(x=>x.correct));
  assert(m.evaluate(samples,answers.map(v=>v==="yes"?"no":"yes")).every(x=>!x.correct));
  samples[1]=m.freshSample(data[1]);
  assert.equal(m.evaluate(samples,answers),null);
}
assert.equal(matches.size,2);
const trials=Array.from({length:100},()=>m.phenotypes(m.sample(m.cross(Ai,Bi),1000)));
assert(new Set(trials.map(t=>t.A)).size>1);
for (const group of m.groups) assert(Math.abs(trials.reduce((n,t)=>n+t[group],0)/100000-.25)<.01);
console.log("Passed 36 crosses,",runs,"samples, six benchmarks, grading, normalization, 64 parentage scenarios, eight reactions, 100 cases and 100 repeated trials.");
const typingCases=[
  ["O-","",["Anti-A","Anti-B"],[ii],["O-"]],
  ["O+","D",["Anti-A","Anti-B"],[ii],["O-","O+"]],
  ["A-","A",["Anti-B"],[AA,Ai],["A-","O-"]],
  ["A+","AD",["Anti-B"],[AA,Ai],["A-","A+","O-","O+"]],
  ["B-","B",["Anti-A"],[BB,Bi],["B-","O-"]],
  ["B+","BD",["Anti-A"],[BB,Bi],["B-","B+","O-","O+"]],
  ["AB-","AB",[],[AB],["O-","A-","B-","AB-"]],
  ["AB+","ABD",[],[AB],["O-","A-","B-","AB-","O+","A+","B+","AB+"]]
];
for (const [type,pattern,antibodies,genotypes,donors] of typingCases) {
  const result=m.profile(type);
  assert.equal(result.antigens.join(""),pattern);
  assert.deepEqual(result.antibodies,antibodies);
  assert.deepEqual(result.genotypes,genotypes);
  assert.deepEqual(result.donors.sort(),donors.sort());
}
for(let i=0;i<8;i++){
  const set=m.typingSet(()=>i/8);
  assert.equal(set[0],m.bloodTypes[i]);
  assert.equal(new Set(set).size,4);
}
console.log("Passed eight ABO/Rh patterns, antibodies, genotypes, 64 red cell pairings and sample selection.");
