// Seeded randomness for Sunpetal Garden.
// Every roll the game makes (weather, orders, drifting petals) comes from one
// mulberry32 stream, so a screenshot staged with ?seed=1 looks the same every
// time it is taken, while a fresh play still feels different day to day.

export function makeRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  return {
    next() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
    chance(p) {
      return this.next() < p;
    },
  };
}

// A tiny weighted pick: entries are [value, weight].
export function weightedPick(rng, entries) {
  let total = 0;
  for (const [, w] of entries) total += w;
  let roll = rng.next() * total;
  for (const [value, w] of entries) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}
