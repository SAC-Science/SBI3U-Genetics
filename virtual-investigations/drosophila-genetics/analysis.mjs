import {fields, missing} from "./records.mjs";

export const traits=Object.keys(fields);
export function categories(keys) {
  return keys.reduce((labels,key)=>labels.flatMap(prefix=>
    fields[key].map(value=>prefix ? prefix+" / "+value : value)),[""]);
}

// Project only submitted observations. Never infer missing values from a fly.
export function frequencies(vial,keys) {
  const {offspring,counts,fertilizations}=vial.cross;
  if (!counts) return null;
  const rows=new Map(categories(keys).map(name=>[name,0]));
  const adults=new Map(offspring.map(f=>[f.id,f]));
  let recorded=0, incomplete=0, unscorable=0, transferred=0, n=0;
  for (const {classification,location} of adults.values()) {
    if (location!==vial.id) transferred++;
    if (!classification) continue;
    recorded++;
    const answers=classification.text.split(" · ");
    const gaps=answers.filter(x=>x===missing).length;
    unscorable+=gaps;
    if (gaps) incomplete++;
    const name=keys.map(key=>answers[traits.indexOf(key)]).join(" / ");
    if (!rows.has(name)) continue;
    rows.set(name,rows.get(name)+1);
    n++;
  }
  return {n,recorded,incomplete,unscorable,transferred,excluded:recorded-n,
    unclassified:counts.adult-recorded,adult:counts.adult,lost:counts.lost,
    developing:fertilizations-counts.adult-counts.lost,
    completion:counts.adult ? 100*recorded/counts.adult : null,
    rows:Array.from(rows,([name,count])=>({name,count,percent:n?100*count/n:null}))};
}

export function distribution(inputs,unit) {
  const weights=inputs.map(x=>Number(x));
  const sum=weights.reduce((a,b)=>a+b,0);
  if (inputs.some(x=>!/^\d*\.?\d+$/.test(String(x).trim())) ||
      !Number.isFinite(sum) || sum<=0 || weights.some(x=>x<0))
    throw Error("Enter a non-negative number in every category. Use zero for absent classes and at least one positive value.");
  if (unit==="Percent" && Math.abs(sum-100)>1e-8) throw Error("Predicted percentages must total 100.");
  return weights.map(x=>x/sum);
}

export function compare(data,weights) {
  if (weights.length!==data.rows.length) throw Error("Check the category selection.");
  return data.rows.map((row,i)=>{
    const expected=weights[i]*data.n;
    return {...row,predicted:100*weights[i],expected,difference:row.count-expected};
  });
}

export function chiSquare(rows) {
  if (rows.some(r=>r.expected===0 && r.count>0))
    throw Error("An observed class has zero expected count. This observation is incompatible with the specified prediction. The statistic is undefined.");
  const active=rows.filter(r=>r.expected>0);
  if (active.length<2) throw Error("At least two positive expected counts are needed.");
  const terms=active.map(r=>({...r,term:(r.count-r.expected)**2/r.expected}));
  return {terms,df:terms.length-1,total:terms.reduce((a,b)=>a+b.term,0),small:terms.some(r=>r.expected<5)};
}

export function recombination(rows,roles) {
  let parental=0, recombinant=0, excluded=0;
  rows.forEach(({count},i)=>{
    if (roles[i]==="Parental") parental+=count;
    else if (roles[i]==="Recombinant") recombinant+=count;
    else if (roles[i]==="Uninformative") excluded+=count;
    else if (count) throw Error("Assign every observed combination before calculating.");
  });
  if (!parental && !recombinant) throw Error("No informative offspring. A frequency cannot be calculated.");
  if (!roles.includes("Parental") || !roles.includes("Recombinant"))
    throw Error("Identify parental and recombinant classes, including predicted classes with zero observations.");
  return {parental,recombinant,excluded,n:parental+recombinant,frequency:100*recombinant/(parental+recombinant)};
}

// Immutable versions use event order because several actions can share one lab hour.
export function saveVersion(vial,values,hour) {
  const entry=Object.freeze({...values,hour,after:vial.examined,version:vial.versions.length+1});
  vial.versions.push(entry);
  return entry;
}

export function lineage(id,history) {
  const origins=new Map(), records=new Map(), result=[];
  for (const vial of history) if (vial.cross) {
    records.set(vial.id,vial.cross);
    for (const f of vial.cross.offspring) origins.set(f.id,vial.id);
  }
  const seen=new Set();
  function visit(key) {
    if (seen.has(key) || !records.has(key)) return;
    seen.add(key);
    const c=records.get(key);
    const parents=[c.maternalId,c.paternalId].map(id=>({id,origin:origins.get(id)}));
    for (const p of parents) visit(p.origin);
    result.push({key,parents});
  }
  visit(id);
  return result;
}
