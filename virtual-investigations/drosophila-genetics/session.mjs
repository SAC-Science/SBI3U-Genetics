import {createLab} from "./engine.mjs";
import {assess} from "./markers.mjs";
import {createLaboratory} from "./laboratory.mjs";
import {encode,choices} from "./records.mjs";
import {traits,categories} from "./analysis.mjs";

export function check(ok) {
  if (!ok) throw Error("Incomplete or inconsistent investigation. Keep the current work and choose another backup.");
}
const json=JSON.stringify;
const actions={createVial:1,renameVial:2,selectStock:2,transfer:2,advance:1,
  establish:2,removeParents:1,deleteVial:1,observe:2,classify:2};

// Reapply validated logistics to stored chromosomes. No historical fertilizations
// are drawn. Engine v1 consumes two Mulberry32 steps per fertilization.
function restoredEngine({seed,individuals}) {
  let cursor=0, loading=true;
  const count=individuals.filter(f=>f.origin).length;
  const original=createLab({seed});
  const future=createLab({seed:(seed+Math.imul(2*count,0x6d2b79f5))>>>0});
  const parent=f=>original.founder(f.sex,f.genotype);
  const possible=f=>new Set(original.gametes(parent(f)).map(g=>json(g.gamete)));
  function register({sex,genotype},m,p) {
    return {sex,genotype,...assess(genotype),id:++cursor,
      generation:m?Math.max(m.generation,p.generation)+1:0,
      maternalId:m?.id??null,paternalId:p?.id??null,
      stage:m?"egg":"adult",matingStatus:m?null:"virgin"};
  }
  return {seed,finish(){check(cursor===individuals.length);loading=false;},
    founder:(sex,g)=>register(original.founder(sex,g)),
    advance(f,stage){f.stage=stage;if(stage==="adult") f.matingStatus="virgin";},
    breed(m,p,n){
      check(Number.isInteger(n)&&n>0&&n<=1000);
      let children;
      if (loading) {
        const allowed=[possible(m),possible(p)];
        children=individuals.slice(cursor,cursor+n);
        check(children.length===n);
        for (const {sex,genotype:g} of children) {
          check(sex===(g.X[1]===null?"male":"female"));
          check(Object.keys(g).length===4 && Object.values(g).every(pair=>Array.isArray(pair)&&pair.length===2));
          allowed.forEach((pool,i)=>check(pool.has(json({X:g.X[i],2:g[2][i],3:g[3][i],4:g[4][i]}))));
        }
      } else {
        children=future.breed(future.founder(m.sex,m.genotype),future.founder(p.sex,p.genotype),n);
      }
      m.matingStatus=p.matingStatus="mated";
      return children.map(child=>register(child,m,p));
    }};
}

export function session(saved) {
  const engine=saved?restoredEngine(saved.population):undefined;
  const lab=createLaboratory({},engine), journal=[];
  const student={...lab.student};
  for (const name of Object.keys(actions)) student[name]=(...args)=>{
    const result=lab.student[name](...args);
    journal.push([name,...args]);
    return result;
  };
  if (saved) {
    for (const [name,...args] of saved.journal) {
      check(typeof name==="string"&&Object.hasOwn(actions,name)&&actions[name]===args.length);
      if (name==="classify") encode(args[1].split(" · "));
      student[name](...args);
    }
    engine.finish();
    check(json(lab.validation())===json(saved.population));
    check(json(student.history().map(v=>[v.id,v.cross?.counts??null]))===json(saved.totals));
  }
  return {student,save:()=>({journal:[...journal],population:lab.validation(),
    totals:student.history().map(v=>[v.id,v.cross?.counts??null])})};
}

// Accidental-corruption check only. Files are not authenticated.
function checksum(s) {
  let h=2166136261;
  for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619);
  return h>>>0;
}
export function pack(payload) {
  return json({format:"SAC-Drosophila",version:1,saved:new Date().toISOString(),
    checksum:checksum(json(payload)),payload});
}
export function unpack(raw) {
  const file=JSON.parse(raw,(key,v)=>{
    check(!["__proto__","constructor","prototype"].includes(key));
    return v;
  });
  if(file.format!=="SAC-Drosophila"||file.version!==1) throw Error("Unsupported investigation format or version.");
  check(typeof file.saved==="string"&&Number.isFinite(Date.parse(file.saved)));
  const p=file.payload;
  check(p?.lab&&Array.isArray(p.lab.journal)&&Array.isArray(p.lab.population?.individuals));
  check(checksum(json(p))===file.checksum);
  const next=session(p.lab);
  const history=next.student.history();
  const ids=new Set(history.map(v=>v.id));
  const offspring=new Set(history.flatMap(v=>v.cross?.offspring.map(f=>f.id)||[]));
  check(ids.size>0&&Array.isArray(p.autoNames)&&p.autoNames.every(id=>ids.has(id)));
  check(Number.isSafeInteger(p.nextLabel)&&p.nextLabel>=2);
  check([p.source,p.recordId].every(id=>id===undefined||ids.has(id)));
  check(p.specimen===undefined||offspring.has(p.specimen));
  const strings=x=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.values(x).every(v=>typeof v==="string");
  const {plan,ui,files,report}=p.study;
  const valid=k=>Array.isArray(k)&&k.length>=1&&k.length<=2&&new Set(k).size===k.length&&k.every(t=>traits.includes(t));
  check(strings(plan)&&strings(report)&&valid([ui.first,ui.second].filter(Boolean))&&traits.includes(ui.first));
  for(const id of [ui.primary,ui.other]) check(id===""||ids.has(id));
  check(Array.isArray(files)&&new Map(files).size===files.length);
  for(const [id,f] of files) {
    check(ids.has(id)&&strings(f.proposal)&&strings(f.responses)&&Array.isArray(f.versions)&&Array.isArray(f.sets)&&typeof f.examined==="boolean");
    f.versions.forEach((v,i)=>{
      check(v.version===i+1&&Number.isSafeInteger(v.hour)&&typeof v.text==="string"&&typeof v.after==="boolean");
      if(v.kind==="Cross plan") check(strings(v.plan)&&strings(v.proposal));
      else check(["Percent","Ratio"].includes(v.kind)&&valid(v.keys)&&Array.isArray(v.weights)&&
        v.weights.length===categories(v.keys).length&&v.weights.every(n=>Number.isFinite(n)&&n>=0)&&Math.abs(v.weights.reduce((a,b)=>a+b,0)-1)<1e-8);
    });
    check(new Map(f.sets).size===f.sets.length);
    for(const [key,s] of f.sets) {
      const keys=key.split(" / ");
      check(valid(keys)&&strings(s.notes)&&Array.isArray(s.roles)&&Array.isArray(s.inputs)&&s.inputs.every(x=>typeof x==="string")&&
        s.inputs.length===categories(keys).length&&["Ratio","Percent"].includes(s.unit));
      check(s.roles.length<=s.inputs.length&&s.roles.every(x=>x==null||["","Parental","Recombinant","Uninformative"].includes(x)));
      check(s.suitability===undefined||["","Yes","No","Uncertain — further evidence is required"].includes(s.suitability));
      check([s.show,s.open].every(v=>v===undefined||typeof v==="boolean"));
      const latest=f.versions.findLast(v=>v.keys?.join(" / ")===key);
      check(json(s.saved)===json(latest));
      if(s.saved) check(s.saved.kind!=="Cross plan"&&json(s.saved)===json(f.versions[s.saved.version-1])&&s.saved.keys.join(" / ")===key);
    }
  }
  check(Array.isArray(p.notes)&&Array.isArray(p.drafts)&&Array.isArray(p.log));
  for(const [id,n] of p.notes) check(ids.has(id)&&typeof n==="string");
  for(const [id,a] of p.drafts) check(offspring.has(id)&&Array.isArray(a)&&a.length===5&&a.every((x,i)=>x===""||choices(traits[i]).includes(x)));
  for(const step of p.log) check(Number.isSafeInteger(step.hours)&&Number.isSafeInteger(step.start));
  check(p.current===undefined||ids.has(p.current));
  check(ui.second===""||traits.includes(ui.second));
  check(ui.hide===undefined||typeof ui.hide==="boolean");
  let hour=0;
  const advances=p.lab.journal.filter(a=>a[0]==="advance").map(([,hours])=>{
    const start=hour;hour+=hours;return {start,hours};
  });
  check(json(advances)===json(p.log));
  return {p,next};
}

export function writeLocal(storage,key,previous,raw) {
  if(storage.getItem(key)!==previous) throw Error("Another tab changed the investigation. Download your work before reloading.");
  storage.setItem(key,raw);
  if(storage.getItem(key)!==raw) throw Error("Storage unavailable.");
}
