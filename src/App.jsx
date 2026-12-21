import { useRef, useState } from 'react';
import Wheel from './Wheel.jsx';
import { ORDER, PRIZES, WEIGHTS } from './config.js';
import { randInt, pickWeighted } from './random.js';

const DURATION = 5000;
const TWO_PI = 2 * Math.PI;

export default function App() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [tally, setTally] = useState({});
  const [spins, setSpins] = useState(0);
  const [total, setTotal] = useState(0);
  const rotRef = useRef(0);

  const n = ORDER.length;
  const arc = TWO_PI / n;

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

    // 1) choose the prize by its real chance, 2) land on one of its slices
    const prizeWon = pickWeighted(WEIGHTS);
    const sliceIdx = ORDER.map((v, i) => (v === prizeWon ? i : -1)).filter((i) => i >= 0);
    const pick = sliceIdx[randInt(sliceIdx.length)];
    const offset = (0.15 + Math.random() * 0.7) * arc; // land inside the slice
    const target = -(pick * arc + offset);
    const turns = 5 + randInt(3);
    const start = rotRef.current;
    const delta =
      ((((target - start) % TWO_PI) - TWO_PI) % TWO_PI) - turns * TWO_PI;
    const t0 = performance.now();

    const frame = (now) => {
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 4);
      rotRef.current = start + delta * eased;
      setRotation(rotRef.current);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        const prize = ORDER[pick];
        setResult(prize);
        setTally((t) => ({ ...t, [prize]: (t[prize] || 0) + 1 }));
        setSpins((s) => s + 1);
        setTotal((x) => x + prize);
        setSpinning(false);
      }
    };
    requestAnimationFrame(frame);
  }

  return (
    <main>
      <h1>Spin the Wheel</h1>
      <Wheel slices={ORDER} rotation={rotation} />
      <button onClick={spin} disabled={spinning}>
        {spinning ? 'Spinning…' : 'SPIN'}
      </button>
      <div className="result">{result !== null && `You won ₱${result}!`}</div>

      {spins > 0 && (
        <p className="history">
          Spins: {spins} | Total won: ₱{total} |{' '}
          {Object.keys(tally)
            .sort((a, b) => a - b)
            .map((k) => `₱${k} x${tally[k]}`)
            .join(', ')}
        </p>
      )}

      <table>
        <thead>
          <tr>
            <th>Prize</th>
            <th>Slices</th>
            <th>Chance</th>
          </tr>
        </thead>
        <tbody>
          {Object.keys(PRIZES)
            .sort((a, b) => a - b)
            .map((k) => (
              <tr key={k}>
                <td>₱{k}</td>
                <td>{PRIZES[k]}</td>
                <td>{WEIGHTS[k].toFixed(4)}%</td>
              </tr>
            ))}
        </tbody>
      </table>
    </main>
  );
}
