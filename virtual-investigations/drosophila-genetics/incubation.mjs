// Approximate 25 °C classroom timeline in whole virtual hours.
// A separate deterministic mix keeps inspection and clock steps from changing meiosis.
export const adultWait = 24;

function offset(seed, id, phase, span) {
  let x = seed ^ Math.imul(id, 0x9e3779b1) ^ Math.imul(phase, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) % (2 * span + 1) - span;
}

export function timeline(seed, fly, start) {
  const hatch = start + 24 + offset(seed, fly.id, 1, 2);
  if (!fly.viable) return {loss: hatch};
  const pupate = hatch + 96 + offset(seed, fly.id, 2, 8);
  return {hatch, pupate, emerge: pupate + 96 + offset(seed, fly.id, 3, 8)};
}

export function develop(engine, individual, now) {
  const {fly, times} = individual;
  if (!fly.viable) {
    individual.lost = now >= times.loss;
    return;
  }
  const stage = now >= times.emerge ? "adult" : now >= times.pupate ? "pupa" :
    now >= times.hatch ? "larva" : "egg";
  if (fly.stage !== stage) engine.advance(fly, stage);
}
