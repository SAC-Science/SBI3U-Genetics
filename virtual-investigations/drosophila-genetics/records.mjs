// Classifications are student labels only. Never use these fields to draw a fly.
export const fields = {
  Sex: ["Female","Male"],
  "Eye colour": ["Red","White","Sepia"],
  Wings: ["Normal","Vestigial","Curly"],
  "Body colour": ["Tan","Yellow","Ebony","Brown (combined)"],
  Bristles: ["Normal","Singed","Forked"]
};

export const missing = "Cannot score";
export const choices = name => ["Wings","Bristles"].includes(name)
  ? [...fields[name], missing] : fields[name];

export function encode(answers) {
  if (answers.length !== 5 || !Object.keys(fields).every((name,i) => choices(name).includes(answers[i]))) {
    throw Error("Choose a value for each of the five characteristics.");
  }
  return answers.join(" · ");
}

export function tally(offspring) {
  const unique = new Map();
  for (const fly of offspring) if (fly.classification) unique.set(fly.id,fly.classification.text);
  const groups = new Map();
  let incomplete = 0;
  for (const label of unique.values()) {
    if (label.split(" · ").includes(missing)) incomplete++;
    else groups.set(label,(groups.get(label) || 0)+1);
  }
  return {count:unique.size, groups, incomplete};
}

// The stock name precedes the reference notes. Only explicit opt-in exposes them.
export function stockDisplay(stock, reveal=false, sex) {
  const name=stock.description.split(" · ")[0];
  if (!reveal) return {description:name,badge:"Stock · "+stock.key};
  return {description:stock.description,badge:stock.pureBreeding?"Pure breeding":"Heterozygous",
    code:sex?stockCode(stock,sex):undefined};
}

export function stockCode(stock, sex) {
  const g = stock[sex].genotype;
  const symbols = copy => copy.length ? copy.join(" ") : "+";
  const code = ["X","2","3"].filter(c => g[c].flat().some(Boolean)).map(c =>
    c + " · " + g[c].map(copy => copy === null ? "Y" : symbols(copy)).join(" / "));
  return code.length ? code.join("   ") : "Wild type (+) at all markers";
}

export const escapeText = input => String(input).replaceAll("&","&amp;")
  .replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

// Do not disclose sex through the maturity of an unidentified offspring.
export function availability(f) {
  const mature = f.eligible ? "Sexually mature" : "Awaiting maturity";
  if (f.sex === "male") return mature;
  if (f.matingStatus === "mated") return "Previously mated — ineligible";
  if (!f.stock) return mature;
  return "Virgin — " + mature.toLowerCase();
}

const filial = n => "F"+String(n).replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);

// Depth orders the pedigree. Only origin and parent records establish a series.
export function series(history, adults) {
  const index = new Map(adults.map(f=>[f.id,f]));
  const numbers = new Map(), labels = new Map();
  const crosses = history.filter(v=>v.cross).sort((a,b)=>a.cross.generation-b.cross.generation);
  for (const {id,cross:c} of crosses) {
    const mother = index.get(c.maternalId), father = index.get(c.paternalId);
    let label = "Offspring · pedigree depth "+c.generation;
    if (mother?.stock && father?.stock) {
      numbers.set(id,1);
      label = "P₁ → F₁";
    } else if (mother?.origin && mother.origin === father?.origin && numbers.has(mother.origin)) {
      const n = numbers.get(mother.origin);
      numbers.set(id,n+1);
      label = filial(n)+" × "+filial(n)+" → "+filial(n+1);
    }
    labels.set(id,label);
  }
  return labels;
}

// Warn on crossing day 8, including a single large clock advance.
export function due(vials, hour, step) {
  return vials.filter(({cross:c})=>c && c.removedAt === null &&
    hour < c.hour+192 && hour+step >= c.hour+192).map(v=>v.id);
}

export function overlap(c) {
  return c.removedAt === null ? c.development.includes("adult") :
    c.offspring.some(f=>f.emergedAt <= c.removedAt);
}
