// Deterministic seeded random stream so staged shots and replays match.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  return {
    next: nextFloat,
    range(low, high) { return low + nextFloat() * (high - low); },
    int(low, high) { return low + Math.floor(nextFloat() * (high - low + 1)); },
    pick(list) { return list[Math.floor(nextFloat() * list.length)]; },
    chance(probability) { return nextFloat() < probability; },
  };
}

export function seedFromUrl(search) {
  const raw = new URLSearchParams(search).get('seed');
  const parsed = raw === null ? NaN : Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 20261202;
}
