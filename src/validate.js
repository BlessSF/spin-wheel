// Turns the settings form (all strings) into real numbers and lists any problems.
export function validate(draft, opts) {
  const errors = [];
  const prizes = draft.map((d) => ({
    ...d,
    amount: Number(d.amount),
    weight: Number(d.weight),
    slices: Number(d.slices),
  }));

  prizes.forEach((p, i) => {
    const n = i + 1;
    if (!(p.amount > 0)) errors.push(`Prize ${n}: amount must be more than 0`);
    if (String(draft[i].weight).trim() === '' || !(p.weight >= 0))
      errors.push(`Prize ${n}: chance must be 0 or more`);
    if (!Number.isInteger(p.slices) || p.slices < 1)
      errors.push(`Prize ${n}: slices must be a whole number, at least 1`);
  });

  const totalSlices = prizes.reduce((a, p) => a + (Number.isInteger(p.slices) ? p.slices : 0), 0);
  const total = prizes.reduce((a, p) => a + (p.weight >= 0 ? p.weight : 0), 0);

  if (prizes.length < 2) errors.push('Add at least two prizes');
  if (totalSlices > 40) errors.push('Use 40 slices or fewer in total');
  if (opts.mode === 'custom' && !(total > 0)) errors.push('At least one prize needs a chance above 0');

  const duration = Number(opts.duration);
  if (String(opts.duration).trim() === '' || !(duration >= 2 && duration <= 20))
    errors.push('Spin time must be between 2 and 20 seconds');

  return { errors, prizes, total, totalSlices, duration };
}