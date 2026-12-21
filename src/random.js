// Weighted pick. items is an array of { weight } in percent (or any positive scale).
// Returns the index of the chosen item.
export function pickWeighted(items) {
  const total = items.reduce((a, it) => a + it.weight, 0);
  const buf = new Uint32Array(2);
  crypto.getRandomValues(buf);
  // 53 random bits -> float in [0, 1)
  const r = ((buf[0] * 2 ** 21 + (buf[1] >>> 11)) / 2 ** 53) * total;
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += items[i].weight;
    if (r < acc && items[i].weight > 0) return i;
  }
  // Rounding edge case: fall back to the last prize that can win
  for (let i = items.length - 1; i >= 0; i--) if (items[i].weight > 0) return i;
  return 0;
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