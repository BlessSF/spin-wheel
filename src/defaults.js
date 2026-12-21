// Default prizes. Edit them here or on the Settings page.
//  amount  = pesos won
//  weight  = chance number. Any numbers work: a prize's real chance is its
//            weight divided by the total of all weights.
//  slices  = how many slices that prize gets on the wheel (look only)
export const DEFAULT_PRIZES = [
  { id: 'p10', amount: 10, weight: 40, slices: 4, color: '#8fb8de', image: null },
  { id: 'p20', amount: 20, weight: 60, slices: 6, color: '#7fc8a9', image: null },
  { id: 'p100', amount: 100, weight: 0.0001, slices: 2, color: '#f2b05e', image: null },
  { id: 'p1000', amount: 1000, weight: 0.0001, slices: 1, color: '#e0605e', image: null },
];

// mode: 'custom' = use the chances above, 'equal' = every slice equally likely
// duration: seconds the spin lasts
// slowdown: how the wheel slows at the end ('gentle' | 'normal' | 'dramatic')
export const DEFAULT_OPTIONS = { mode: 'custom', duration: 5, slowdown: 'normal' };

const KEY = 'spin-wheel-settings-v2';
const OLD_KEY = 'spin-wheel-settings-v1';

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.prizes) && s.prizes.length >= 2) {
        return { prizes: s.prizes, options: { ...DEFAULT_OPTIONS, ...s.options } };
      }
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const p = JSON.parse(old);
      if (Array.isArray(p) && p.length >= 2) return { prizes: p, options: DEFAULT_OPTIONS };
    }
  } catch {
    /* ignore broken or blocked storage */
  }
  return { prizes: DEFAULT_PRIZES, options: DEFAULT_OPTIONS };
}

// Returns false if the browser refused to store it (for example, too many big images)
export function saveSettings(prizes, options) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ prizes, options }));
    return true;
  } catch {
    return false;
  }
}