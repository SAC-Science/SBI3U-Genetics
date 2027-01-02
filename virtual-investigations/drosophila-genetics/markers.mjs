// One selected mutant allele per locus. Positions are classical teaching coordinates.
// See SCIENCE.md before interpreting a marker as a particular laboratory stock.
const definitions = [
  // symbol, selected allele, chromosome, cM, dominant visible trait, lethal dose
  ["y",  "y¹",     "X",  0.0],
  ["w",  "w¹",     "X",  1.5],
  ["sn", "sn³",    "X", 21.0],
  ["f",  "f¹",     "X", 56.7],
  ["Cy", "Duox[Cy]", "2", 6.1, true, 2],
  ["vg", "vg¹",    "2", 67.0],
  ["se", "se¹",    "3", 26.0],
  ["e",  "e¹",     "3", 70.7]
];

export const markers = Object.freeze(definitions.map(
  ([symbol, allele, chromosome, cm, dominant = false, lethalDose = null]) =>
    Object.freeze({symbol, allele, chromosome, cm, dominant, lethalDose})
));

// Score all loci before resolving the appearance of a shared structure.
export function assess(genotype) {
  const expressed = [];
  const lethal = [];
  for (const {symbol, chromosome, dominant, lethalDose} of markers) {
    const [a, b] = genotype[chromosome];
    const dose = Number(a.includes(symbol)) + Number(b !== null && b.includes(symbol));
    if (dose === lethalDose) lethal.push(symbol);
    if (dose >= (dominant || b === null ? 1 : 2)) expressed.push(symbol);
  }
  const has = symbol => expressed.includes(symbol);
  const unresolved = [];
  if (has("vg") && has("Cy")) unresolved.push("wings");
  if (has("sn") && has("f")) unresolved.push("bristles");
  const phenotype = lethal.length ? null : Object.freeze({
    eyes: has("w") ? "white" : has("se") ? "sepia" : "red",
    body: has("y") && has("e") ? "brown double mutant" :
      has("y") ? "yellow" : has("e") ? "ebony" : "tan",
    wings: unresolved.includes("wings") ? "unresolved" :
      has("vg") ? "vestigial" : has("Cy") ? "curly" : "normal",
    bristles: unresolved.includes("bristles") ? "unresolved" :
      has("sn") ? "singed" : has("f") ? "forked" : "normal"
  });
  return {viable: !lethal.length, lethal: Object.freeze(lethal),
    expressed: Object.freeze(expressed), phenotype};
}
