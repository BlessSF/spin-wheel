import { useMemo, useRef, useState } from 'react';
import Wheel from './Wheel.jsx';
import Settings from './Settings.jsx';
import { loadPrizes, savePrizes } from './defaults.js';
import { buildSlices } from './layout.js';
import { randInt, pickWeighted } from './random.js';

const DURATION = 5000;
const TWO_PI = 2 * Math.PI;
const pct = (w) => w.toLocaleString('en', { maximumFractionDigits: 6 });

export default function App() {
  const [page, setPage] = useState('wheel');
  const [prizes, setPrizes] = useState(loadPrizes);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [tally, setTally] = useState({});
  const [spins, setSpins] = useState(0);
  const [total, setTotal] = useState(0);
  const rotRef = useRef(0);

  const slices = useMemo(() => buildSlices(prizes), [prizes]);
  const n = slices.length;
  const arc = TWO_PI / n;

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

    // 1) choose the prize by its real chance, 2) land on one of its slices
    const won = prizes[pickWeighted(prizes)];
    const idx = slices.map((p, i) => (p.id === won.id ? i : -1)).filter((i) => i >= 0);
    const pick = idx[randInt(idx.length)];

    const offset = (0.15 + Math.random() * 0.7) * arc; // land inside the slice
    const target = -(pick * arc + offset);
    const turns = 5 + randInt(3);
    const start = rotRef.current;
    const delta = ((((target - start) % TWO_PI) - TWO_PI) % TWO_PI) - turns * TWO_PI;
    const t0 = performance.now();

    const frame = (now) => {
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 4);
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

  function saveSettings(next) {
    if (!savePrizes(next)) return false;
    setPrizes(next);
    rotRef.current = 0;
    setRotation(0);
    setResult(null);
    setTally({});
    setSpins(0);
    setTotal(0);
    setPage('wheel');
    return true;
  }

  const sorted = [...prizes].sort((a, b) => a.amount - b.amount);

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
        <Settings prizes={prizes} onSave={saveSettings} onBack={() => setPage('wheel')} />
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
              {sorted
                .filter((p) => tally[p.id])
                .map((p) => `₱${p.amount} x${tally[p.id]}`)
                .join(', ')}
            </p>
          )}

          <details className="odds">
            <summary>View odds</summary>
          <table>
            <thead>
              <tr>
                <th>Prize</th>
                <th>Slices</th>
                <th>Chance</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id}>
                  <td>₱{p.amount}</td>
                  <td>{p.slices}</td>
                  <td>{pct(p.weight)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          </details>
        </>
      )}
    </main>
  );
}