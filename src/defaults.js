// Default prizes. Edit them here or on the Settings page.
//  amount  = pesos won
//  weight  = real chance of winning, in percent (all prizes must add up to 100)
//  slices  = how many slices that prize gets on the wheel (look only)
export const DEFAULT_PRIZES = [
  { id: 'p10', amount: 10, weight: 39.99992, slices: 4, color: '#8fb8de', image: null },
  { id: 'p20', amount: 20, weight: 59.99988, slices: 6, color: '#7fc8a9', image: null },
  { id: 'p100', amount: 100, weight: 0.0001, slices: 2, color: '#f2b05e', image: null },
  { id: 'p1000', amount: 1000, weight: 0.0001, slices: 1, color: '#e0605e', image: null },
];

const KEY = 'spin-wheel-settings-v1';

export function loadPrizes() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p) && p.length >= 2) return p;
    }
  } catch {
    /* ignore broken or blocked storage */
  }
  return DEFAULT_PRIZES;
}

// Returns false if the browser refused to store it (for example, too many big images)
export function savePrizes(prizes) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prizes));
    return true;
  } catch {
    return false;
  }
}