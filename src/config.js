// How many slices each prize gets
export const PRIZES = { 10: 4, 20: 6, 100: 2, 1000: 1 };

// Slice order around the wheel (spread so equal prizes don't touch)
export const ORDER = [20, 10, 20, 100, 20, 10, 20, 1000, 20, 10, 100, 20, 10];

// Real chance of each prize, in percent. Must add up to 100.
// Slices on the wheel are only the visual layout; this decides the result.
export const WEIGHTS = {
  10: 39.99992,
  20: 59.99988,
  100: 0.0001,
  1000: 0.0001,
};

export const COLORS = {
  10: '#8fb8de',
  20: '#7fc8a9',
  100: '#f2b05e',
  1000: '#e0605e',
};

// Fail loudly if ORDER and PRIZES disagree
const counts = {};
ORDER.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
Object.keys(PRIZES).forEach((k) => {
  if (counts[k] !== PRIZES[k]) throw new Error(`Slice count mismatch for ${k}`);
});
const sum = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
if (Math.abs(sum - 100) > 1e-9) throw new Error(`WEIGHTS add up to ${sum}, not 100`);
