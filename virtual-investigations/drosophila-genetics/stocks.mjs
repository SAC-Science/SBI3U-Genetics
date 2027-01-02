import {createLab} from "./engine.mjs";
import {markers} from "./markers.mjs";

const descriptions = {
  wild: "Wild type · red eyes, tan body, normal wings and bristles",
  w: "White eyes",
  y: "Yellow body",
  sn: "Singed bristles · fertile sn³",
  f: "Forked bristles",
  vg: "Vestigial wings",
  Cy: "Curly wings · heterozygous adults, no balancer",
  se: "Sepia eyes",
  e: "Ebony body",
  "se-e": "Sepia eyes and ebony body · linked tester"
};

// Validate both sexes through the same founder rules used for experimental flies.
// Catalogue templates never enter the session's identity or random stream.
function catalogue() {
  const templates = createLab({seed: 0});
  return Object.freeze(Object.entries(descriptions).map(([key, description]) => {
    const mutations = key === "wild" ? [] : key.split("-");
    const sexes = {};
    for (const sex of ["female", "male"]) {
      const input = {};
      for (const symbol of mutations) {
        const {chromosome: c} = markers.find(m => m.symbol === symbol);
        const pair = input[c] ??= [[], c === "X" && sex === "male" ? null : []];
        pair[0].push(symbol);
        if (symbol !== "Cy") pair[1]?.push(symbol);
      }
      const {genotype, phenotype} = templates.founder(sex, input);
      sexes[sex] = Object.freeze({genotype, phenotype});
    }
    return Object.freeze({key, description, pureBreeding: key !== "Cy", ...sexes});
  }));
}

export const stocks = catalogue();
