"use strict";
const assert=require("node:assert/strict");
const X=require("./model");
const refs=[
  [[.5,0,0,.5,0],[0,.5,0,.5,0]],
  [[.25,.25,0,.25,.25],[0,.25,.25,.25,.25]],
  [[0,.5,0,0,.5],[0,0,.5,0,.5]]
];
let crosses=0, samples=0;
// Seeded random source makes the checks repeatable without changing live sampling.
let seed=42;
function random(){
  seed=(1664525*seed+1013904223)>>>0;
  return seed/4294967296;
}
for (const [i,e] of X.examples.entries()) {
  const plain=a=>a===2?"Y":"X"+e.symbols[a];
  const expression=e.dominant?[true,true,false,true,false]:[false,false,true,false,true];
  for(const [g,pair] of X.pairs.entries()) {
    assert.deepEqual(X.parse(i,X.genotype(i,g)),pair);
    assert.deepEqual(X.parse(i,pair.slice().reverse().map(plain).join(" ")),pair);
    assert.equal(X.affected(i,g),expression[g]);
    assert.equal(X.phenotype(i,g).includes("carrier"),!e.dominant&&g===1);
    const expected=e.fly?["Red-eyed","Red-eyed carrier","White-eyed","Red-eyed","White-eyed"]:
      e.dominant?["Affected","Affected","Unaffected","Affected","Unaffected"]:
      ["Unaffected","Unaffected carrier","Affected","Unaffected","Affected"];
    assert.equal(X.phenotype(i,g),expected[g]);
  }
  for (let f=0;f<3;f++) for(let m=3;m<=4;m++){
    const model=X.cross(f,m);
    crosses++;
    assert.deepEqual(model.expected,refs[f][m-3]);
    assert.equal(model.expected.reduce((a,b)=>a+b),1);
    assert.deepEqual(model.rows,[[[0,1]],[[0,.5],[1,.5]],[[1,1]]][f]);
    assert.deepEqual(model.cols,[[m-3,.5],[2,.5]]);
    const answers={};
    model.rows.forEach(([a,p],r)=>{
      const x=model.rows.length-1-r;
      answers["r"+x]=plain(a);
      model.cols.forEach(([b,q],c)=>{
        const y=1-c;
        answers["c"+y]=plain(b);
        answers["g"+x+y]=plain(b)+X.label(i,a);
        const cell=model.cells[r][c];
        assert.equal(cell.p,p*q);
        assert.deepEqual(X.pairs[cell.g],[a,b].sort());
        if(cell.g>=3) {
          assert.equal(b,2);
          assert.equal(cell.g,3+a);
        }
      });
    });
    assert(X.grade(i,model,answers).ok);
    assert(!X.grade(i,model,{...answers,g00:"YY"}).ok);
    assert(!X.grade(i,model,{...answers,c1:answers.c0}).ok);
    assert(!X.grade(i,model,{}).ok);
    const other=X.cross(f,m===3?4:3);
    assert.deepEqual(model.expected.slice(3),other.expected.slice(3));
    const male=e.dominant?1-f/2:f/2;
    const female=e.dominant?(m===3?1:1-f/2):(m===4?f/2:0);
    const total=(male+female)/2;
    const carrier=m===3 ? f/2 : 1-f/2;
    const expected=[total,male/2,female/2,...(e.dominant?[]:[carrier/2]),male,female,...(e.dominant?[]:[carrier])];
    assert.deepEqual(X.summary(i,model.expected).map(v=>v.p),expected);
    const parts=f===1?4:2;
    assert.equal(X.ratio(model.expected.filter(Boolean)),Array(parts).fill("1").join(":"));
    assert.equal(X.ratio([total,1-total]),["0:1","1:3","1:1","3:1","1:0"][total*4]);
    for (const n of [10,100,1000,10000]){
      const counts=X.sample(model,n,random);
      assert.equal(counts.reduce((a,b)=>a+b),n);
      counts.forEach((v,g)=>{
        if(!model.expected[g]) assert.equal(v,0);
        if(n===10000) assert(Math.abs(v/n-model.expected[g])<.03);
      });
      const summary=X.summary(i,counts);
      const males=counts[3]+counts[4], females=n-males;
      for(const row of summary) {
        assert.equal(row.d,{all:n,male:males,female:females}[row.base]);
        const expectedCount=counts.reduce((t,v,g)=>{
          if(row.key==="carriers") return t+(g===1?v:0);
          if(row.base==="male"||row.key==="males") return t+(g>=3&&expression[g]?v:0);
          if(row.base==="female"||row.key==="females") return t+(g<3&&expression[g]?v:0);
          return t+(expression[g]?v:0);
        },0);
        assert.equal(row.n,expectedCount);
        assert.equal(row.p,row.d?expectedCount/row.d:null);
      }
      samples++;
    }
  }
  assert.deepEqual(X.cross(0,4).expected,[0,.5,0,.5,0]);
  assert.deepEqual(X.cross(2,3).expected,[0,.5,0,0,.5]);
}
assert.deepEqual(X.parse(0,"XN Xn"),[0,1]);
assert.deepEqual(X.parse(0,"XnXN"),[0,1]);
assert.deepEqual(X.parse(2,"X^w+Xw"),[0,1]);
assert.deepEqual(X.parse(2,"XW"),[]);
assert.deepEqual(X.parse(1,"xh"),[]);
for (const [raw,formatted] of Object.entries({XN:"Xᴺ",Xn:"Xⁿ",XNXn:"XᴺXⁿ",XHXh:"XᴴXʰ",XhY:"XʰY",XDXd:"XᴰXᵈ",
  "Xw+":"Xʷ⁺","Xw+Xw":"Xʷ⁺Xʷ","Xʷ+":"Xʷ⁺","X^nXN":"XⁿXᴺ","YXd":"YXᵈ",XX:"XX",XW:"XW",YY:"YY",xh:"xh"})){
  assert.equal(X.format(raw),formatted);
  assert.equal(X.format(formatted),formatted);
  let typed="";
  for(const char of raw) typed=X.format(typed+char);
  assert.equal(typed,formatted);
}
for (const invalid of ["-1","101","%","25%%","","1e2"]) assert.equal(X.percentage(invalid),null);
for (const valid of ["25","25.0","25%","25 %"]) assert.equal(X.percentage(valid),25);
for (let i=0;i<4;i++){
  for(const [draw,absent] of [[0,"male"],[.9,"female"]]){
    const rows=X.summary(i,X.sample(X.cross(1,3),10,()=>draw));
    for (const row of rows) assert.equal(row.p===null,row.base===absent);
  }
}
assert.deepEqual(X.summary(0,[3,3,0,3,1]).map(x=>x.p),[.1,.1,0,.3,.25,0,.5]);
assert.equal(X.ratio([.25,.75]),"1:3");
assert.throws(()=>X.cross(3,0),RangeError);
assert.throws(()=>X.sample(X.cross(0,3),50,random),RangeError);
const carrierCross=[.25,.25,0,.25,.5,0,.5];
const results=[
  [carrierCross],[[0,0,0,.5,0,0,1]],[[.5,.25,.25,.25,.5,.5,.5]],
  [[0,0,0,0,0,0,0],carrierCross,carrierCross],
  [[.5,.5,0,.5,1,0,1],[0,0,0,.5,0,0,1]],
  [[.25,0,.25,.25,0,.5,.5]]
];
assert.equal(X.cases.length,5);
[...X.cases,X.pigeonCase].forEach((item,i)=>{
  assert.deepEqual(item.parts.map(t=>[t.f,t.m]),[[[1,3]],[[0,4]],[[1,4]],[[0,3],[1,3],[1,3]],[[2,3],[0,4]],[[3,1]]][i]);
  item.parts.forEach(({f,m},j)=>assert.deepEqual(X.summary(item.i,X.cross(f,m,item.i).expected).map(r=>r.p),results[i][j]));
});
console.log("Passed",crosses,"ordered crosses,",samples,"samples, segregation, probabilities, notation, reciprocal comparisons and five cases plus the standalone pre-lab.");
const bird=X.pigeonCase.i, pigeon=X.cross(3,1,bird);
assert.deepEqual(pigeon.rows,[[0,.5],[2,.5]]);
assert.deepEqual(pigeon.cols,[[0,.5],[1,.5]]);
assert.deepEqual(pigeon.cells.flat().map(c=>c.g),[0,1,3,4]);
assert.deepEqual(pigeon.expected,[.25,.25,0,.25,.25]);
assert.deepEqual(X.pairs.map((_,g)=>X.sex(bird,g)),["Male","Male","Male","Female","Female"]);
assert.deepEqual(X.pairs.map((_,g)=>X.phenotype(bird,g)),["Non-dilute","Non-dilute carrier","Dilute","Non-dilute","Dilute"]);
assert.deepEqual(X.summary(bird,[1,2,1,3,3]).map(r=>r.p),[.4,.1,.3,.2,.25,.5,.5]);
assert.equal(X.format("ZD Zd ZDZd ZdW"),"Zᴰ Zᵈ ZᴰZᵈ ZᵈW");
assert.deepEqual(X.parse(bird,"WZd"),[1,2]);
assert.deepEqual(X.parse(bird,"ZdZD"),[0,1]);
for (const bad of ["ZDY","XdW","zdW"]) assert.deepEqual(X.parse(bird,bad),[]);
const answers={r0:"W",r1:"ZD",c0:"Zd",c1:"ZD",g00:"WZd",g01:"ZDW",g10:"ZdZD",g11:"ZDZD"};
assert.ok(X.grade(bird,pigeon,answers).ok);
assert.ok(!X.grade(bird,pigeon,{...answers,g00:"ZDW"}).ok);
for (const f of [3,4]) for (const m of [0,1,2]) {
  const model=X.cross(f,m,bird);
  assert.equal(model.expected[3]+model.expected[4],.5);
  const counts=X.sample(model,1000,random);
  assert.equal(counts.reduce((a,b)=>a+b),1000);
  counts.forEach((n,g)=>assert.ok(!n||model.expected[g]));
}
console.log("Passed ZZ/ZW segregation, sex, carriers, probabilities and notation.");
