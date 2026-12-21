import { useMemo, useRef, useState } from 'react';
import Wheel from './Wheel.jsx';
import Settings from './Settings.jsx';
import { loadSettings, saveSettings } from './defaults.js';
import { buildSlices } from './layout.js';
import { effectiveChances } from './odds.js';
import { randInt, pickWeighted } from './random.js';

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
  const [result, setResult] = useState(null);
  const [tally, setTally] = useState({});
  const [spins, setSpins] = useState(0);
  const [total, setTotal] = useState(0);
  const rotRef = useRef(0);

  const slices = useMemo(() => buildSlices(prizes), [prizes]);
  const chances = useMemo(() => effectiveChances(prizes, options.mode), [prizes, options.mode]);
  const n = slices.length;
  const arc = TWO_PI / n;

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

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

    const frame = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, exp);
      rotRef.current = start + delta * eased;
      setRotation(rotRef.current);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        setResult(won.amount);
        setTally((t) => ({ ...t, [won.id]: (t[won.id] || 0) + 1 }));
        setSpins((s) => s + 1);
        setTotal((x) => x + won.amount);
        setSpinning(false);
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
    setResult(null);
    setTally({});
    setSpins(0);
    setTotal(0);
    setPage('wheel');
    return true;
  }

  const order = prizes.map((p, i) => i).sort((a, b) => prizes[a].amount - prizes[b].amount);

  return (
    <main>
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
        <>
          <h1>Spin the Wheel</h1>
          <Wheel slices={slices} rotation={rotation} />
          <button onClick={spin} disabled={spinning}>
            {spinning ? 'Spinning…' : 'SPIN'}
          </button>
          <div className="result">{result !== null && `You won ₱${result}!`}</div>

          {spins > 0 && (
            <p className="history">
              Spins: {spins} | Total won: ₱{total} |{' '}
              {order
                .filter((i) => tally[prizes[i].id])
                .map((i) => `₱${prizes[i].amount} x${tally[prizes[i].id]}`)
                .join(', ')}
            </p>
          )}
        </>
      )}
    </main>
  );
}