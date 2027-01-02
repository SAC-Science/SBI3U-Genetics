import test from "node:test";
import assert from "node:assert/strict";
import {createLaboratory} from "./laboratory.mjs";

const make = (seed = 42) => createLaboratory({seed});
const vial = (s,id) => s.snapshot().vials.find(v => v.id === id);
const result = (s,id) => vial(s,id).cross;
const child = (s,id,sex) => result(s,id).offspring.find(f => f.sex === sex);
const internal = (lab,id) => lab.validation().individuals.find(f => f.id === id);

function pair(s, mother, father, label = "Cross") {
  const id = s.createVial(label);
  for (const [parent, sex] of [[mother,"female"],[father,"male"]]) {
    s.transfer(typeof parent === "string" ? s.selectStock(parent,sex) : parent, id);
  }
  return id;
}

function cross(s, mother, father, count = 96) {
  const id = pair(s,mother,father);
  s.establish(id,count);
  s.removeParents(id);
  return id;
}

test("catalogue, stock genotypes, both sexes and no lethal founders", () => {
  const {student:s} = make();
  const loci = {w:"X",y:"X",sn:"X",f:"X",vg:"2",Cy:"2",se:"3",e:"3"};
  assert.deepEqual(s.stocks.map(x => x.key).sort(), ["wild","se-e",...Object.keys(loci)].sort());
  const ids = new Set();
  for (const stock of s.stocks) {
    assert.equal(stock.pureBreeding,stock.key !== "Cy");
    assert.ok(stock.description.length);
    for (const sex of ["female","male"]) {
      const id = s.selectStock(stock.key,sex);
      const adult = s.inspect(id);
      ids.add(id);
      assert.equal(adult.matingStatus,"virgin");
      assert.equal(adult.sex,sex);
      assert.equal(adult.generation,0);
      assert.deepEqual(adult.phenotype,stock[sex].phenotype);
      assert.deepEqual(adult.knownGenotype,stock[sex].genotype);
      for (const [symbol,c] of Object.entries(loci)) {
        const dose = adult.knownGenotype[c].flat().filter(x => x === symbol).length;
        const expected = stock.key.split("-").includes(symbol) ?
          (symbol === "Cy" || (sex === "male" && c === "X") ? 1 : 2) : 0;
        assert.equal(dose,expected);
      }
      if (stock.key === "Cy") assert.equal(adult.phenotype.wings,"curly");
    }
  }
  assert.equal(ids.size,20);
  assert.throws(() => s.selectStock("CyO","male"));
  assert.throws(() => s.selectStock("wild","unknown"));
});

test("exclusive placement, isolation, rename, closure and transfer audit", () => {
  const {student:s} = make();
  const a = s.createVial("A"), b = s.createVial("B");
  s.renameVial(b,"Isolated");
  const id = s.selectStock("w","female");
  s.transfer(id,a);
  assert.throws(() => s.transfer(id,a));
  assert.throws(() => s.transfer(id,"missing"));
  assert.equal(s.inspect(id).location,a);
  s.transfer(id,b);
  assert.equal(s.inspect(id).location,b);
  assert.equal(vial(s,b).label,"Isolated");
  assert.deepEqual(vial(s,a).transfers.at(-1),{hour:0,flyId:id,from:a,to:b});
  s.advance(300);
  assert.equal(s.inspect(id).matingStatus,"virgin");
  s.deleteVial(b);
  assert.equal(s.inspect(id).location,null);
  assert.equal(vial(s,b),undefined);
  assert.equal(s.history()[1].deletedAt,300);
  assert.throws(() => s.transfer(id,b));
  assert.notEqual(s.createVial("B"),b);
});

test("only explicit eligible pairs mate, stored sire persists, males may be reused", () => {
  const {student:s} = make();
  const id = pair(s,"wild","w");
  const [mother,father] = s.snapshot().adults;
  const extra = s.selectStock("e","male");
  assert.throws(() => s.transfer(extra,id));
  s.advance(300);
  assert.equal(vial(s,id).cross,null);
  assert.equal(s.inspect(mother.id).matingStatus,"virgin");
  for (const bad of [0,NaN,2.5,100001]) assert.throws(() => s.establish(id,bad));
  assert.equal(s.inspect(mother.id).matings.length,0);
  s.establish(id,32);
  assert.throws(() => s.establish(id,10));
  assert.throws(() => s.transfer(mother.id,null));
  assert.throws(() => s.deleteVial(id));
  s.removeParents(id);
  assert.throws(() => s.removeParents(id));
  assert.throws(() => s.transfer(extra,id));
  const second = pair(s,mother.id,extra);
  assert.throws(() => s.establish(second,32));
  s.advance(500);
  assert.throws(() => s.establish(second,32));
  assert.equal(s.inspect(mother.id).matingStatus,"mated");
  assert.deepEqual(s.inspect(mother.id).matings,[{vialId:id,hour:300,maternalId:mother.id,paternalId:father.id}]);
  cross(s,"vg",father.id);
  assert.equal(s.inspect(father.id).matings.length,2);
  assert.equal(s.inspect(extra).matings.length,0);
});

test("emerged offspring stay inaccessible until parents are removed", () => {
  const lab = make(), s = lab.student;
  const id = pair(s,"wild","wild");
  s.establish(id,32);
  s.advance(48);
  assert.deepEqual(result(s,id).development,["larva"]);
  assert.equal(result(s,id).counts,null);
  s.advance(252);
  const offspringId = lab.validation().individuals[2].id;
  assert.equal(s.snapshot().adults.length,2);
  assert.deepEqual(result(s,id).offspring,[]);
  assert.equal(result(s,id).counts,null);
  assert.throws(() => s.inspect(offspringId));
  assert.throws(() => s.transfer(offspringId,null));
  s.removeParents(id);
  assert.equal(result(s,id).counts.adult,32);
  assert.ok(result(s,id).offspring.every(f => f.generation === 1));
  assert.equal(s.inspect(offspringId).matingStatus,"virgin");
});

test("incubation, staggered emergence and retained lethal losses", () => {
  const lab = make(), s = lab.student;
  const id = cross(s,"Cy","Cy",160);
  assert.equal(result(s,id).counts.egg,160);
  assert.throws(() => s.deleteVial(id));
  for (const [hours,stage] of [[24,"larva"],[96,"pupa"],[96,"adult"],[48,"adult"]]) {
    s.advance(hours);
    const {counts,offspring} = result(s,id);
    assert.equal(Object.values(counts).reduce((a,b) => a+b),160);
    assert.ok(counts[stage] > 0);
    if (hours !== 48) assert.ok(counts[stage] + counts.lost < 160);
    assert.equal(offspring.length,counts.adult);
  }
  const {counts,offspring,status} = result(s,id);
  assert.equal(status,"complete");
  assert.equal(counts.lost,39);
  assert.equal(counts.adult,121);
  assert.ok(new Set(offspring.map(x => x.emergedAt)).size > 1);
  const losses = lab.validation().individuals.filter(x => x.lost);
  assert.equal(losses.length,39);
  for (const x of losses) {
    assert.deepEqual(x.lethal,["Cy"]);
    assert.throws(() => s.inspect(x.id));
    assert.throws(() => s.transfer(x.id,null));
  }
  assert.ok(offspring.every(f => f.emergedAt >= 198 && f.emergedAt <= 234));
});

test("select newly emerged virgins, wait for maturity, preserve F1 counts and archive", () => {
  const lab = make(), s = lab.student;
  const id = cross(s,"vg","wild");
  const t = Math.min(...lab.validation().individuals.filter(f => f.sex === "female" && f.origin).map(f => f.times.emerge));
  s.advance(t);
  const daughter = child(s,id,"female");
  const back = pair(s,daughter.id,result(s,id).paternalId);
  assert.equal(s.inspect(daughter.id).eligible,false);
  s.advance(23);
  assert.throws(() => s.establish(back,20));
  s.advance(1);
  s.establish(back,20);
  s.removeParents(back);
  s.advance(300);
  assert.equal(result(s,back).generation,2);
  assert.ok(result(s,back).offspring.every(f => f.maternalId === daughter.id));
  assert.equal(result(s,id).counts.adult,96);
  s.deleteVial(id);
  assert.equal(s.history()[0].cross.offspring.length,96);
  assert.equal(s.inspect(daughter.id).origin,id);
});

test("independent reciprocal crosses with different start times", () => {
  const {student:s} = make();
  const a = cross(s,"w","wild",100);
  s.advance(150);
  const b = cross(s,"wild","w",50);
  assert.equal(result(s,a).counts.pupa,100);
  assert.equal(result(s,b).counts.egg,50);
  s.advance(100);
  assert.equal(result(s,a).counts.adult,100);
  assert.equal(result(s,b).counts.larva,50);
  s.advance(150);
  assert.ok(result(s,a).offspring.every(x => (x.sex === "male") === (x.phenotype.eyes === "white")));
  assert.ok(result(s,b).offspring.every(x => x.phenotype.eyes === "red"));
  assert.equal(s.snapshot().adults.length,154);
});

test("identical visible F1 males transmit their original phase in linked test crosses", () => {
  const lab = make(), s = lab.student;
  const coupling = cross(s,"se-e","wild");
  const repulsion = cross(s,"se","e");
  s.advance(300);
  const a = child(s,coupling,"male"), b = child(s,repulsion,"male");
  assert.deepEqual(a.phenotype,b.phenotype);
  assert.deepEqual(internal(lab,a.id).genotype[3],[["se","e"],[]]);
  assert.deepEqual(internal(lab,b.id).genotype[3],[["se"],["e"]]);
  const first = cross(s,"se-e",a.id), second = cross(s,"se-e",b.id);
  s.advance(300);
  for (const [id,sire] of [[first,a],[second,b]]) {
    const offspring = result(s,id).offspring;
    const classes = new Set();
    for (const f of offspring) {
      const copy = internal(lab,f.id).genotype[3][1];
      assert.equal(f.paternalId,sire.id);
      classes.add(copy.join());
      assert.equal(f.phenotype.eyes === "sepia",copy.includes("se"));
      assert.equal(f.phenotype.body === "ebony",copy.includes("e"));
    }
    assert.deepEqual(classes,new Set(internal(lab,sire.id).genotype[3].map(h => h.join())));
  }
});

test("F1 intercross, F2 selection, F3 pedigree and classifier isolation", () => {
  const {student:s} = make();
  const f1 = cross(s,"vg","wild");
  s.advance(300);
  const f2 = cross(s,child(s,f1,"female").id,child(s,f1,"male").id,200);
  s.advance(300);
  const mutants = result(s,f2).offspring.filter(x => x.phenotype.wings === "vestigial");
  const dam = mutants.find(f => f.sex === "female"), sire = mutants.find(f => f.sex === "male");
  s.classify(dam.id,"normal wings");
  s.observe(f2,"Recheck my first classification");
  const f3 = cross(s,dam.id,sire.id);
  s.advance(300);
  assert.equal(result(s,f2).offspring.find(f => f.id === dam.id).classification.text,"normal wings");
  assert.equal(vial(s,f2).observations[0].hour,600);
  assert.ok(result(s,f3).offspring.every(f => f.generation === 3 &&
    f.maternalId === dam.id && f.paternalId === sire.id && f.phenotype.wings === "vestigial"));
});

test("student projections hide masked, immature and lethal genotypes, including history", () => {
  const lab = make(), s = lab.student;
  const id = cross(s,"Cy","Cy");
  const other = cross(s,"sn","f");
  function check() {
    const state = JSON.stringify([s.snapshot(),s.history()]);
    assert.doesNotMatch(state,/"(seed|times|genotype|expressed|viable|lethal|ids)":/);
    for (const f of s.snapshot().adults) {
      assert.equal("knownGenotype" in f,Boolean(f.stock));
      assert.deepEqual(s.inspect(f.id),f);
    }
  }
  check();
  assert.equal(s.snapshot().adults.length,4);
  s.advance(300);
  check();
  const dam = child(s,other,"female");
  const mixed = cross(s,dam.id,"wild",400);
  s.advance(300);
  const ambiguous = result(s,mixed).offspring.find(f => !f.assessable);
  assert.equal(ambiguous.phenotype.bristles,"unresolved");
  assert.ok(internal(lab,ambiguous.id).genotype);
  const snapshot = s.snapshot();
  snapshot.adults[0].matings.length = 0;
  snapshot.vials[0].transfers.length = 0;
  assert.throws(() => snapshot.adults[0].knownGenotype[2][0].push("Cy"));
  assert.equal(s.snapshot().adults[0].matings.length,1);
  assert.equal(vial(s,id).transfers.length,4);
  s.deleteVial(id);
  check();
});

test("masked sepia remains heritable without appearing in a white male's record", () => {
  const lab = make(), s = lab.student;
  const f1 = cross(s,"w","se");
  s.advance(300);
  const f2 = cross(s,child(s,f1,"female").id,"se",160);
  s.advance(300);
  const hidden = lab.validation().individuals.find(f => f.origin === f2 &&
    f.sex === "male" && f.expressed.includes("w") && f.expressed.includes("se"));
  const visible = s.inspect(hidden.id);
  assert.equal(visible.phenotype.eyes,"white");
  assert.doesNotMatch(JSON.stringify(visible),/sepia|expressed|genotype/i);
  const next = cross(s,"se",hidden.id);
  s.advance(300);
  assert.ok(result(s,next).offspring.every(x => x.phenotype.eyes === "sepia"));
});

test("replay independent of clock step size and reads, custom recombination retained", () => {
  function run(seed, steps) {
    const lab = createLaboratory({seed,intervalRate:() => 0});
    const s = lab.student;
    const source = cross(s,"se-e","wild");
    for (const h of steps) { s.advance(h); s.snapshot(); }
    const id = cross(s,child(s,source,"female").id,"se-e");
    s.advance(300);
    const flies = result(s,id).offspring;
    assert.ok(flies.every(f => (f.phenotype.eyes === "sepia") === (f.phenotype.body === "ebony")));
    return s.history();
  }
  assert.deepEqual(run(0,[300]),run(0,[24,96,100,80]));
  assert.notDeepEqual(run(0,[300]),run(1,[300]));
});

test("invalid state transitions fail without changing the experiment", () => {
  const {student:s} = make();
  const id = s.createVial("Trial");
  const before = s.snapshot();
  for (const h of [-1,0,NaN,0.5,Infinity,Number.MAX_SAFE_INTEGER]) assert.throws(() => s.advance(h));
  assert.throws(() => s.renameVial(id,"  "));
  assert.throws(() => s.establish(id,10));
  assert.throws(() => s.observe(id,{}));
  assert.throws(() => s.removeParents(id));
  assert.deepEqual(s.snapshot(),before);
  const one = s.selectStock("wild","male");
  s.transfer(one,id);
  assert.throws(() => s.establish(id,10));
  s.transfer(s.selectStock("y","male"),id);
  assert.throws(() => s.establish(id,10));
  assert.throws(() => s.classify(one,"wild"));
  assert.equal(s.inspect(one).matingStatus,"virgin");
});
