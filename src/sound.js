// Small sound effects made with the browser's audio engine (no files needed).
let ctx = null;

function audio() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function beep(freq, start, dur, type = 'square', vol = 0.06) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.02);
}

// Call from a click so the browser allows sound
export const unlockSound = () => audio();

export const tickSound = () => beep(950, 0, 0.04, 'square', 0.04);

export function winSound(big) {
  const notes = big ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
  notes.forEach((f, i) => beep(f, i * 0.11, 0.22, 'triangle', 0.09));
}