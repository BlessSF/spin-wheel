// Spread each prize's slices evenly around the wheel so equal prizes are not
// side by side when that is possible. Returns an array of prize objects, one
// per slice. The result is the same every time for the same prizes.
function arrange(prizes, phases) {
  const items = [];
  prizes.forEach((p, pi) => {
    for (let k = 0; k < p.slices; k++) {
      items.push({ p, pos: (k + phases[pi]) / p.slices + pi * 1e-4 });
    }
  });
  items.sort((a, b) => a.pos - b.pos);
  return items.map((i) => i.p);
}

function touching(slices) {
  let bad = 0;
  slices.forEach((p, i) => {
    if (slices.length > 1 && p.id === slices[(i + 1) % slices.length].id) bad++;
  });
  return bad;
}

export function buildSlices(prizes) {
  let best = arrange(prizes, prizes.map(() => 0.5));
  let bestScore = touching(best);
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let t = 0; t < 300 && bestScore > 0; t++) {
    const cand = arrange(prizes, prizes.map(() => rnd()));
    const score = touching(cand);
    if (score < bestScore) {
      best = cand;
      bestScore = score;
    }
  }
  return best;
}