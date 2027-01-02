import {createLab} from "./engine.mjs";
import {stocks} from "./stocks.mjs";
import {adultWait, timeline, develop} from "./incubation.mjs";

function text(value, limit) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > limit) {
    throw RangeError("Expected 1 to " + limit + " characters");
  }
  return value.trim();
}

// Supply only the student facade to a future interface. Keep the engine private.
export function createLaboratory(options = {}, engine = createLab(options)) {
  const flies = new Map(), vials = new Map();
  let now = 0, nextVial = 1;

  function active(id) {
    const vial = vials.get(id);
    if (!vial || vial.deletedAt !== null) throw RangeError("Unknown or closed vial");
    return vial;
  }

  function createVial(label) {
    const name = text(label, 80);
    const id = "V" + nextVial++;
    vials.set(id, {id, label: name, createdAt: now, deletedAt: null, cross: null,
      observations: [], transfers: []});
    return id;
  }

  function renameVial(id, label) {
    active(id).label = text(label, 80);
  }

  function observe(id, note) {
    active(id).observations.push({hour: now, text: text(note, 2000)});
  }

  // Location is stored once. A null location means a separate holding space
  // for this particular adult. A cross's offspring list records origin only.
  function register(fly, stock, location, times) {
    flies.set(fly.id, {fly, stock, location, origin: stock ? null : location,
      times, lost: false, matings: [], classification: null});
    return fly.id;
  }

  function selectStock(key, sex) {
    const stock = stocks.find(s => s.key === key);
    if (!stock || !["female","male"].includes(sex)) throw RangeError("Unknown stock or sex");
    return register(engine.founder(sex, stock[sex].genotype), key, null, null);
  }

  function occupants(vial) {
    return [...flies.values()].filter(f => f.location === vial.id && !f.lost);
  }

  function visible(item) {
    return item?.fly.stage === "adult" &&
      (!item.origin || vials.get(item.origin).cross.removedAt !== null);
  }

  function adult(id) {
    const item = flies.get(id);
    if (!visible(item)) throw RangeError("Select an accessible adult");
    return item;
  }

  function eligible(item) {
    const {fly, times} = item;
    return fly.stage === "adult" && (!times || now - times.emerge >= adultWait) &&
      (fly.sex === "male" || fly.matingStatus === "virgin");
  }

  function relocate(item, destination) {
    const event = {hour: now, flyId: item.fly.id, from: item.location, to: destination};
    if (item.location) vials.get(item.location).transfers.push(event);
    if (destination) vials.get(destination).transfers.push(event);
    item.location = destination;
  }

  function transfer(id, destination) {
    const item = adult(id);
    if (item.location === destination) throw RangeError("Already in this location");
    if (item.location) {
      const source = active(item.location);
      if (source.cross && source.cross.removedAt === null) throw Error("Remove both parents first");
    }
    if (destination !== null) {
      const target = active(destination);
      if (target.cross || occupants(target).length >= 2) throw Error("Choose an open vial with space");
    }
    relocate(item, destination);
  }

  function establish(id, count) {
    const vial = active(id);
    if (vial.cross) throw Error("Use a fresh vial for a new cross");
    const pair = occupants(vial);
    const mother = pair.find(f => f.fly.sex === "female");
    const father = pair.find(f => f.fly.sex === "male");
    if (pair.length !== 2 || !mother || !father || !pair.every(eligible)) {
      throw Error("Select one mature virgin female and one mature male");
    }
    // The engine validates count before changing either parent's state.
    const eggs = engine.breed(mother.fly, father.fly, count);
    const event = {vialId: id, hour: now, maternalId: mother.fly.id, paternalId: father.fly.id};
    mother.matings.push(event);
    father.matings.push(event);
    const ids = eggs.map(fly => register(fly, null, id, timeline(engine.seed, fly, now)));
    vial.cross = {...event, generation: eggs[0].generation, ids, removedAt: null};
  }

  function removeParents(id) {
    const cross = active(id).cross;
    if (!cross || cross.removedAt !== null) throw Error("No parent pair to remove");
    for (const parent of [cross.maternalId, cross.paternalId]) relocate(flies.get(parent), null);
    cross.removedAt = now;
  }

  function advance(hours) {
    if (!Number.isSafeInteger(hours) || hours <= 0 || now + hours > Number.MAX_SAFE_INTEGER - 300) {
      throw RangeError("Advance by a positive whole number of hours within clock range");
    }
    now += hours;
    for (const item of flies.values()) {
      if (item.fly.stage !== "adult" && !item.lost) develop(engine, item, now);
    }
  }

  function deleteVial(id) {
    const vial = active(id);
    const present = occupants(vial);
    if (vial.cross && (vial.cross.removedAt === null || present.some(f => f.fly.stage !== "adult"))) {
      throw Error("Remove parents and finish incubation before closing a vial");
    }
    for (const item of present) relocate(item, null);
    vial.deletedAt = now;
  }

  function classify(id, description) {
    const item = adult(id);
    if (!item.origin) throw Error("Choose an emerged offspring");
    item.classification = {hour: now, text: text(description, 300)};
  }

  // Explicit projection prevents hidden flags, future emergence times, seed,
  // reproductive haplotypes and masked traits from entering student snapshots.
  function describe(item) {
    const {fly, stock, location, origin, times, matings, classification} = item;
    return {
      id: fly.id, stock, location, origin, generation: fly.generation,
      maternalId: fly.maternalId, paternalId: fly.paternalId,
      sex: fly.sex, stage: fly.stage, matingStatus: fly.matingStatus,
      eligible: eligible(item), emergedAt: times?.emerge ?? null,
      matings: matings.map(event => ({...event})),
      phenotype: fly.phenotype,
      assessable: !Object.values(fly.phenotype).includes("unresolved"),
      classification: classification && {...classification},
      ...(stock ? {knownGenotype: fly.genotype} : {})
    };
  }

  function record(vial) {
    const {id, label, createdAt, deletedAt, observations, transfers, cross} = vial;
    const result = {id, label, createdAt, deletedAt,
      observations: observations.map(o => ({...o})), transfers: transfers.map(t => ({...t}))};
    if (!cross) return {...result, cross: null};
    const {ids, ...event} = cross;
    const stages = {egg: 0, larva: 0, pupa: 0, adult: 0, lost: 0};
    const offspring = [];
    for (const childId of ids) {
      const item = flies.get(childId);
      stages[item.lost ? "lost" : item.fly.stage]++;
      if (visible(item)) offspring.push(describe(item));
    }
    const ready = cross.removedAt !== null;
    // Students can follow progression before separation without individual
    // offspring, exact stage counts or predictions of future losses.
    const development = ["egg", "larva", "pupa", "adult"].filter(stage => stages[stage] > 0);
    return {...result, cross: {...event, fertilizations: ids.length, development,
      counts: ready ? stages : null, offspring,
      status: !ready ? "remove parents" :
        stages.adult + stages.lost === ids.length ? "complete" : "incubating"}};
  }

  function snapshot() {
    return {hour: now, vials: [...vials.values()].filter(v => v.deletedAt === null).map(record),
      adults: [...flies.values()].filter(visible).map(describe)};
  }

  function validation() {
    return {seed: engine.seed, hour: now, individuals: [...flies.values()].map(item => ({
      ...item.fly, location: item.location, origin: item.origin, stock: item.stock,
      times: item.times && {...item.times}, lost: item.lost,
      matings: item.matings.map(m => ({...m}))
    }))};
  }

  const student = Object.freeze({stocks, selectStock, createVial, renameVial, deleteVial,
    transfer, establish, removeParents, advance, observe, classify, snapshot,
    inspect: id => describe(adult(id)),
    history: () => [...vials.values()].map(record)});
  return Object.freeze({student, validation});
}
