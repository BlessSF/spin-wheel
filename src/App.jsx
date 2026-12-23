import { useEffect, useMemo, useRef, useState } from 'react';
import Wheel from './Wheel.jsx';
import Settings from './Settings.jsx';
import Confetti from './Confetti.jsx';
import { loadSettings, saveSettings } from './defaults.js';
import { buildSlices } from './layout.js';
import { effectiveChances } from './odds.js';
import { imageFor } from './moneyImages.js';
import { randInt, pickWeighted } from './random.js';
import { unlockSound, tickSound, winSound } from './sound.js';

const TWO_PI = 2 * Math.PI;
// Higher number = the wheel stays fast longer, then crawls at the end
const SLOWDOWN = { gentle: 2, normal: 4, dramatic: 7 };

export default function App() {
  const [initial] = useState(loadSettings);
  const [page, setPage] = useState('wheel');
  const [prizes, setPrizes] = useState(initial.prizes);
  const [options, setOptions] = useState(initial.options);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winIndex, setWinIndex] = useState(null);
  const [resultPrize, setResultPrize] = useState(null);
  const [tally, setTally] = useState({});
  const [spins, setSpins] = useState(0);
  const [total, setTotal] = useState(0);
  const [sound, setSound] = useState(true);
  const [full, setFull] = useState(false);
  const [burst, setBurst] = useState(0);
  const [burstCount, setBurstCount] = useState(100);
  const rotRef = useRef(0);
  const soundRef = useRef(true);
  soundRef.current = sound;

  const slices = useMemo(() => buildSlices(prizes), [prizes]);
  const chances = useMemo(() => effectiveChances(prizes, options.mode), [prizes, options.mode]);
  const n = slices.length;
  const arc = TWO_PI / n;

  // leaving browser full screen (Esc key) also leaves full screen mode here
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Full screen: uses the browser's full screen when it can (PC, Android, iPad).
  // Where it can't (iPhone), the page still hides everything except the wheel.
  function toggleFull() {
    if (!full) {
      setFull(true);
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else {
      setFull(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  }

  function spin() {
    if (spinning) return;
    unlockSound();
    setSpinning(true);
    setResultPrize(null);
    setWinIndex(null);

    // 1) choose the prize by its real chance, 2) land on one of its slices
    const won = prizes[pickWeighted(chances.map((weight) => ({ weight })))];
    const idx = slices.map((p, i) => (p.id === won.id ? i : -1)).filter((i) => i >= 0);
    const pick = idx[randInt(idx.length)];

    const offset = (0.15 + Math.random() * 0.7) * arc; // land inside the slice
    const target = -(pick * arc + offset);
    const turns = Math.max(3, Math.round(options.duration * 1.2)) + randInt(3);
    const start = rotRef.current;
    const delta = ((((target - start) % TWO_PI) - TWO_PI) % TWO_PI) - turns * TWO_PI;
    const duration = options.duration * 1000;
    const exp = SLOWDOWN[options.slowdown] || 4;
    const t0 = performance.now();
    let lastIdx = Math.floor(-start / arc);
    let lastTick = 0;

    const frame = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, exp);
      rotRef.current = start + delta * eased;
      setRotation(rotRef.current);

      const idxNow = Math.floor(-rotRef.current / arc);
      if (idxNow !== lastIdx) {
        lastIdx = idxNow;
        if (soundRef.current && now - lastTick > 35) {
          tickSound();
          lastTick = now;
        }
      }

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        setSpinning(false);
        setWinIndex(pick);
        setResultPrize(won);
        setTally((t) => ({ ...t, [won.id]: (t[won.id] || 0) + 1 }));
        setSpins((s) => s + 1);
        setTotal((x) => x + won.amount);
        setBurstCount(won.amount >= 1000 ? 420 : won.amount >= 100 ? 240 : 90);
        setBurst((b) => b + 1);
        if (soundRef.current) winSound(won.amount >= 100);
      }
    };
    requestAnimationFrame(frame);
  }

  function save(nextPrizes, nextOptions) {
    if (!saveSettings(nextPrizes, nextOptions)) return false;
    setPrizes(nextPrizes);
    setOptions(nextOptions);
    rotRef.current = 0;
    setRotation(0);
    setResultPrize(null);
    setWinIndex(null);
    setTally({});
    setSpins(0);
    setTotal(0);
    setPage('wheel');
    return true;
  }

  const order = prizes.map((p, i) => i).sort((a, b) => prizes[a].amount - prizes[b].amount);
  const resultImg = resultPrize ? imageFor(resultPrize) : null;

  return (
    <main className={full && page === 'wheel' ? 'immersive' : ''}>
      <Confetti burst={burst} count={burstCount} />
      <nav>
        <button className={page === 'wheel' ? '' : 'ghost'} onClick={() => setPage('wheel')}>
          Wheel
        </button>
        <button
          className={page === 'settings' ? '' : 'ghost'}
          onClick={() => setPage('settings')}
          disabled={spinning}
        >
          Settings
        </button>
      </nav>

      {page === 'settings' ? (
        <Settings prizes={prizes} options={options} onSave={save} onBack={() => setPage('wheel')} />
      ) : (
        <div className="wheel-page">
          <h1 className="title">Spin the Wheel</h1>
          <Wheel slices={slices} rotation={rotation} spinning={spinning} winIndex={winIndex} />

          <div className="panel">
            <div className="controls">
              <button className="spin" onClick={spin} disabled={spinning}>
                {spinning ? 'Spinning…' : 'SPIN'}
              </button>
              <button className="ghost small" onClick={() => setSound((s) => !s)}>
                Sound: {sound ? 'on' : 'off'}
              </button>
              {!full && (
                <button className="ghost small" onClick={toggleFull}>
                  Full screen
                </button>
              )}
            </div>

            <div className="result-slot">
              {resultPrize && (
                <div className="result-card">
                  {resultImg && <img src={resultImg} alt="" />}
                  <div className="won">You won ₱{resultPrize.amount}!</div>
                </div>
              )}
            </div>

            {spins > 0 && (
              <p className="history">
                Spins: {spins} | Total won: ₱{total} |{' '}
                {order
                  .filter((i) => tally[prizes[i].id])
                  .map((i) => `₱${prizes[i].amount} x${tally[prizes[i].id]}`)
                  .join(', ')}
              </p>
            )}
          </div>
        </div>
      )}

      {full && page === 'wheel' && (
        <button className="ghost small fs-exit" onClick={toggleFull}>
          Exit full screen
        </button>
      )}
    </main>
  );
}