import {markers, assess} from "./markers.mjs";

const chromosomes = ["X", "2", "3", "4"];
const loci = Object.fromEntries(chromosomes.map(c =>
  [c, markers.filter(m => m.chromosome === c).sort((a, b) => a.cm - b.cm)]));
const stages = ["egg", "larva", "pupa", "adult"];
const freeze = Object.freeze;

export function haldane(cm) {
  if (!Number.isFinite(cm) || cm < 0) throw RangeError("Expected a non-negative distance in cM");
  return -Math.expm1(-2 * cm / 100) / 2;
}

// Mulberry32, for repeatable classroom sampling only.
function generator(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw RangeError("Expected an unsigned 32-bit seed");
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let z = Math.imul(seed ^ (seed >>> 15), seed | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

// Founders use two ordered lists of mutant symbols per chromosome.
// An omitted chromosome is wild type. A null paternal X represents a Y.
function normalize(sex, input) {
  if (!["female", "male"].includes(sex)) throw RangeError("Expected female or male");
  if (!input || Object.getPrototypeOf(input) !== Object.prototype ||
      Object.keys(input).some(c => !chromosomes.includes(c))) throw TypeError("Invalid chromosome record");
  const result = {};
  for (const c of chromosomes) {
    const xy = sex === "male" && c === "X";
    const pair = Object.hasOwn(input, c) ? input[c] : [[], xy ? null : []];
    if (!Array.isArray(pair) || pair.length !== 2 || !(0 in pair && 1 in pair)) {
      throw TypeError("Expected two chromosome slots");
    }
    result[c] = freeze(pair.map((copy, i) => {
      if (xy && i === 1) {
        if (copy !== null) throw TypeError("Y must be null");
        return null;
      }
      if (!Array.isArray(copy)) throw TypeError("Expected a haplotype array");
      const ordered = loci[c].map(m => m.symbol).filter(s => copy.includes(s));
      if (ordered.length !== copy.length) throw RangeError("Duplicate, unknown or misplaced marker on " + c);
      return freeze(ordered);
    }));
  }
  return freeze(result);
}

// Follow one transmitted chromatid, switching parental origin with the
// probability of an odd number of exchanges. Merge indistinguishable paths.
function transmissions(pair, c, rates) {
  // Crossing over cannot distinguish two identical marker haplotypes.
  if (pair[1] !== null && pair[0].join() === pair[1].join()) {
    return [{copy: pair[0], p: 1}];
  }
  const paths = new Map();
  function emit(copy, p) {
    const key = JSON.stringify(copy);
    if (paths.has(key)) paths.get(key).p += p;
    else paths.set(key, {copy: freeze(copy), p});
  }
  function walk(i, origin, copy, p) {
    const symbol = loci[c][i].symbol;
    const next = pair[origin].includes(symbol) ? [...copy, symbol] : copy;
    if (i + 1 === loci[c].length) return emit(next, p);
    const r = rates[i];
    walk(i + 1, origin, next, p * (1 - r));
    if (r > 0) walk(i + 1, 1 - origin, next, p * r);
  }
  for (const origin of [0, 1]) {
    if (!rates || !loci[c].length) emit(pair[origin], 0.5);
    else walk(0, origin, [], 0.5);
  }
  return paths.values();
}

function combine(egg, sperm) {
  const genotype = freeze(Object.fromEntries(chromosomes.map(c =>
    [c, freeze([egg[c], sperm[c]])])));
  return freeze({sex: sperm.X === null ? "male" : "female", genotype, ...assess(genotype)});
}

function draw(distribution, random) {
  let u = random();
  for (const item of distribution) {
    u -= item.p;
    if (u < 0) return item.gamete;
  }
  return distribution.at(-1).gamete; // floating-point residue
}

export function createLab({seed = Math.floor(Math.random() * 2 ** 32),
  intervalRate = (left, right) => haldane(right.cm - left.cm)} = {}) {
  const random = generator(seed);
  const rates = {};
  for (const c of chromosomes) {
    rates[c] = loci[c].slice(1).map((right, i) => {
      const r = intervalRate(loci[c][i], right);
      if (!Number.isFinite(r) || r < 0 || r > 0.5) throw RangeError("Interval probability outside [0, 0.5]");
      return r;
    });
  }
  let serial = 0;
  const members = new WeakMap();
  function register(outcome, mother, father) {
    const state = {stage: mother ? "egg" : "adult", mated: false};
    const fly = freeze({...outcome, id: ++serial,
      generation: mother ? 1 + Math.max(mother.generation, father.generation) : 0,
      maternalId: mother?.id ?? null, paternalId: father?.id ?? null,
      get stage() { return state.stage; },
      get matingStatus() {
        if (state.stage !== "adult") return null;
        return state.mated ? "mated" : "virgin";
      }
    });
    members.set(fly, state);
    return fly;
  }
  function founder(sex, input = {}) {
    const genotype = normalize(sex, input);
    const outcome = {sex, genotype, ...assess(genotype)};
    if (!outcome.viable) throw RangeError("A lethal genotype cannot found an adult line");
    return register(outcome);
  }
  // Explicit metadata transition only. No incubation clock in Phase 1.
  function advance(fly, stage) {
    if (!members.has(fly) || !fly.viable || stages.indexOf(stage) <= stages.indexOf(fly.stage)) {
      throw RangeError("Expected a viable member and a later stage");
    }
    members.get(fly).stage = stage;
    return fly;
  }
  function gametes(fly) {
    if (!members.has(fly) || fly.stage !== "adult" || !fly.viable) throw TypeError("Expected a viable adult in this lab");
    let products = [{gamete: {}, p: 1}];
    for (const c of chromosomes) {
      const choices = [...transmissions(fly.genotype[c], c, fly.sex === "female" ? rates[c] : null)];
      products = products.flatMap(({gamete, p}) => choices.map(choice =>
        ({gamete: freeze({...gamete, [c]: choice.copy}), p: p * choice.p})));
    }
    return products;
  }
  function parents(mother, father) {
    if (mother?.sex !== "female" || father?.sex !== "male") throw TypeError("Expected mother then father");
    return [gametes(mother), gametes(father)];
  }
  function predict(mother, father) {
    const [eggs, sperm] = parents(mother, father);
    const rows = eggs.flatMap(a => sperm.map(b => ({
      ...combine(a.gamete, b.gamete), p: a.p * b.p
    })));
    // Use the same mass for both denominators when all outcomes survive.
    const total = rows.reduce((sum, row) => sum + row.p, 0);
    const survivors = rows.reduce((sum, row) => sum + (row.viable ? row.p : 0), 0);
    for (const row of rows) {
      row.pAmongViable = survivors ? (row.viable ? row.p / survivors : 0) : null;
      row.p /= total;
    }
    return {survival: survivors / total, rows};
  }
  function breed(mother, father, count) {
    if (!Number.isSafeInteger(count) || count < 1 || count > 100000) throw RangeError("Expected 1 to 100000 fertilizations");
    const [eggs, sperm] = parents(mother, father);
    const offspring = Array.from({length: count}, () =>
      register(combine(draw(eggs, random), draw(sperm, random)), mother, father));
    members.get(mother).mated = members.get(father).mated = true;
    return offspring;
  }
  return freeze({seed, founder, advance, gametes, predict, breed});
}
