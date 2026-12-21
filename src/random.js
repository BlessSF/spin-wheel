// Weighted pick: weights is { prize: percent }. Returns the prize key as a number.
export function pickWeighted(weights) {
  const keys = Object.keys(weights);
  const total = keys.reduce((a, k) => a + weights[k], 0);
  const buf = new Uint32Array(2);
  crypto.getRandomValues(buf);
  // 53 random bits -> float in [0, 1)
  const r = ((buf[0] * 2 ** 21 + (buf[1] >>> 11)) / 2 ** 53) * total;
  let acc = 0;
  for (const k of keys) {
    acc += weights[k];
    if (r < acc) return Number(k);
  }
  return Number(keys[keys.length - 1]);
}

// Unbiased random integer in [0, n) using the browser's secure RNG
export function randInt(n) {
  const max = Math.floor(0xffffffff / n) * n;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= max);
  return buf[0] % n;
}
