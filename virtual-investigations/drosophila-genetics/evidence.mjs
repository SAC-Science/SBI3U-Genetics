import {escapeText as esc,fields,missing} from "./records.mjs";
import {lineage,frequencies,compare} from "./analysis.mjs";

export const pct=n=>n==null?"—":n.toFixed(1)+"%";
export const generation=label=>label?.includes("→")?label.split(" → ")[1]+" generation":label||"";
export const vialName=(v,labels)=>[v.id,generation(labels.get(v.id)),v.label].filter(Boolean).join(" · ");

export function status(v,adults) {
  const c=v.cross;
  if(c) return ["Cross established",!c.counts&&"Parental removal recommended",
    c.development.some(x=>x!=="adult")&&"Offspring developing",
    c.counts?.adult&&"Adult offspring available",c.status==="complete"&&!c.counts.adult&&"No survivors"].filter(Boolean).join(" · ");
  const pair=adults.filter(f=>f.location===v.id);
  if(pair.length<2) return "Awaiting parents";
  if(pair[0].sex===pair[1].sex||pair.some(f=>f.sex==="female"&&f.matingStatus==="mated")) return "Parents ineligible for breeding";
  return pair.every(f=>f.eligible)?"Ready to mate":"Awaiting sexual maturity";
}
export const pendingPairs=state=>state.vials.filter(v=>status(v,state.adults)==="Ready to mate").map(v=>v.id);
export function ratios(counts) {
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const d=counts.reduce(gcd,0);
  return !d?"—":counts.join(" : ")+(counts.filter(Boolean).length>1?" · Simplified "+counts.map(n=>n/d).join(" : "):"");
}
export function graph(title,rows,legends) {
  return `<figure class="plot"><figcaption>${esc(title)} · Frequency (%)</figcaption>
    <p>${legends.map((l,i)=>`<span class="legend"><b class="fill${i}"></b>${esc(l)}</span>`).join("")}</p>
    <div class="scale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>
    ${rows.map(([name,...values])=>`<div class="group"><strong>${esc(name)}</strong>
      ${values.map((x,i)=>`<div class="track"><b style="width:${x||0}%" class="fill${i}"></b><small>${esc(legends[i])} ${pct(x)}</small></div>`).join("")}</div>`).join("")}</figure>`;
}
export function diagram(id,history,adults,labels,stockFor) {
  return `<div class="tree">${lineage(id,history).map(({key,parents})=>`<div class="branch">
    ${parents.map(p=>{
      const f=adults.get(p.id);
      return `<span>${p.origin||"Stock"} #${String(p.id).padStart(3,"0")}<br>${esc(f.stock?"Reference · "+stockFor(f.stock).description:"Observation · "+(f.classification?.text||"Unrecorded"))}</span>`;
    }).join("")}<strong>↓ ${key} · ${labels.get(key)}</strong></div>`).join("")}</div>`;
}
export function csv(rows) {
  const quote=x=>{
    let s=String(x??"");
    if(typeof x==="string"&&/^[\s\u0000-\u001f]*[=+@\-]/u.test(s)) s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  return "\ufeff"+rows.map(row=>row.map(quote).join(",")).join("\r\n");
}
export function observations(v) {
  return v.cross.offspring.map(f=>{
    const traits=f.classification?.text.split(" · ");
    return [f.id,...(traits||Array(5).fill("")),!traits?"Missing":traits.includes(missing)?"Partially scored":"Scored"];
  });
}
export const specimenHead=["Specimen ID",...Object.keys(fields),"Observation status"];
export function exportsFor(selected,labels,analyses) {
  const prefix=["Vial","Description","Generation"];
  const specimens=[[...prefix,...specimenHead]],summary=[[...prefix,"Characteristics","Phenotype","Observed count","Analysed n","Observed %","Predicted %","Expected count","Observed minus expected","Unclassified","Excluded unscorable","Fertilizations","Developing","Losses","Adults","Moved","Recorded","Unscorable observations"]];
  for(const v of selected) {
    const base=[v.id,v.label,generation(labels.get(v.id))];
    specimens.push(...observations(v).map(r=>[...base,...r]));
    for(const [key,set] of analyses(v)) {
      const d=frequencies(v,key.split(" / "));
      if(!d) continue;
      for(const r of set.saved?compare(d,set.saved.weights):d.rows)
        summary.push([...base,key,r.name,r.count,d.n,r.percent,r.predicted,r.expected,r.difference,d.unclassified,d.excluded,v.cross.fertilizations,d.developing,d.lost,d.adult,d.transferred,d.recorded,d.unscorable]);
    }
  }
  return {specimens:csv(specimens),summary:csv(summary)};
}
