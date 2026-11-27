// Seeded RNG (mulberry32) so ?shot= renders and ?seed=N replays are deterministic.
// The live game uses a time-based seed; screenshots pin seed=7.
export function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function randomPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = params.get('seed');
  const parsed = raw === null ? (Date.now() % 100000) : Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 7;
}
