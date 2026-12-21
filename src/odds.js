// Real chance of each prize in percent, in the same order as prizes.
// custom: weight / total of weights. equal: every slice equally likely.
export function effectiveChances(prizes, mode) {
  const vals = prizes.map((p) => {
    const v = mode === 'equal' ? Number(p.slices) : Number(p.weight);
    return v > 0 ? v : 0;
  });
  const total = vals.reduce((a, b) => a + b, 0);
  return vals.map((v) => (total > 0 ? (v / total) * 100 : 0));
}

export const fmtPct = (x) => x.toLocaleString('en', { maximumFractionDigits: 6 }) + '%';