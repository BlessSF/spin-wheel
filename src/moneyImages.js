import m5 from './assets/money/5.png';
import m20 from './assets/money/20.png';
import m50 from './assets/money/50.png';
import m100 from './assets/money/100.png';
import m1000 from './assets/money/1000.png';

// Built-in pictures, matched by prize amount. A picture uploaded in Settings
// replaces the built-in one. Amounts with no picture get a drawn bill.
export const MONEY_IMAGES = { 5: m5, 20: m20, 50: m50, 100: m100, 1000: m1000 };

export const imageFor = (p) => p.image || MONEY_IMAGES[Number(p.amount)] || null;