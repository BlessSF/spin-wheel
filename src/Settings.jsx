import { useState } from 'react';
import { DEFAULT_PRIZES, DEFAULT_OPTIONS } from './defaults.js';
import { validate } from './validate.js';
import { effectiveChances, fmtPct } from './odds.js';
import { MONEY_IMAGES } from './moneyImages.js';

const PALETTE = ['#8fb8de', '#7fc8a9', '#f2b05e', '#e0605e', '#c3a6e8', '#f0a0c0', '#9ad0d6', '#d6c77a'];

const toDraft = (prizes) =>
  prizes.map((p) => ({
    ...p,
    amount: String(p.amount),
    weight: String(p.weight),
    slices: String(p.slices),
  }));

// Shrink an uploaded picture so it fits in browser storage
function fileToSmallDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 240;
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Settings({ prizes, options, onSave, onBack }) {
  const [draft, setDraft] = useState(() => toDraft(prizes));
  const [opts, setOpts] = useState(() => ({ ...options, duration: String(options.duration) }));
  const [saveError, setSaveError] = useState('');
  const { errors, total, totalSlices } = validate(draft, opts);
  const equal = opts.mode === 'equal';

  const real = effectiveChances(
    draft.map((p) => ({ slices: Number(p.slices) || 0, weight: Number(p.weight) || 0 })),
    opts.mode
  );

  const update = (i, patch) => {
    setSaveError('');
    setDraft((d) => d.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  };
  const setOpt = (patch) => {
    setSaveError('');
    setOpts((o) => ({ ...o, ...patch }));
  };

  const add = () =>
    setDraft((d) => [
      ...d,
      {
        id: 'p' + Date.now(),
        amount: '50',
        weight: '0',
        slices: '1',
        color: PALETTE[d.length % PALETTE.length],
        image: null,
      },
    ]);

  const remove = (i) => setDraft((d) => d.filter((_, j) => j !== i));

  // Optional tidy-up: rescale the numbers so they add up to 100
  const scale = () => {
    const nums = draft.map((p) => Number(p.weight) || 0);
    const sum = nums.reduce((a, b) => a + b, 0);
    if (!(sum > 0)) return;
    setDraft((d) => d.map((p, j) => ({ ...p, weight: String(Number(((nums[j] / sum) * 100).toFixed(6))) })));
  };

  const upload = async (i, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSaveError('Choose an image file');
      return;
    }
    try {
      update(i, { image: await fileToSmallDataUrl(file) });
    } catch {
      setSaveError('Could not read that image');
    }
  };

  const save = () => {
    const v = validate(draft, opts);
    if (v.errors.length) return;
    const ok = onSave(v.prizes, { mode: opts.mode, duration: v.duration, slowdown: opts.slowdown });
    if (!ok) setSaveError('Could not save. Try smaller images or fewer of them.');
  };

  return (
    <div className="settings">
      <h2>Settings</h2>

      <div className="box">
        <label className="opt">
          <input type="radio" name="mode" checked={!equal} onChange={() => setOpt({ mode: 'custom' })} />
          <span>
            <b>Use my chances</b>
            <small>
              Type any numbers, they don't have to add up to 100. A prize's real chance is its number
              divided by the total.
            </small>
          </span>
        </label>
        <label className="opt">
          <input type="radio" name="mode" checked={equal} onChange={() => setOpt({ mode: 'equal' })} />
          <span>
            <b>Random: every slice equally likely</b>
            <small>Ignores the chance numbers. Prizes with more slices win more often.</small>
          </span>
        </label>

        <div className="inline">
          <label>
            Spin time (seconds)
            <input
              type="number"
              min="2"
              max="20"
              step="any"
              value={opts.duration}
              onChange={(e) => setOpt({ duration: e.target.value })}
            />
          </label>
          <label>
            How it slows down
            <select value={opts.slowdown} onChange={(e) => setOpt({ slowdown: e.target.value })}>
              <option value="gentle">Gentle</option>
              <option value="normal">Normal</option>
              <option value="dramatic">Dramatic (long slow crawl)</option>
            </select>
          </label>
        </div>
      </div>

      <div className="rows">
        <div className="row head">
          <span>Picture</span>
          <span>Amount (₱)</span>
          <span>Chance number</span>
          <span>Real chance</span>
          <span>Slices</span>
          <span>Color</span>
          <span />
        </div>
        {draft.map((p, i) => (
          <div className="row" key={p.id}>
            <span className="pic">
              {(p.image || MONEY_IMAGES[Number(p.amount)]) && (
                <img src={p.image || MONEY_IMAGES[Number(p.amount)]} alt="" />
              )}
              {p.image ? (
                <button className="link" onClick={() => update(i, { image: null })}>
                  Use default
                </button>
              ) : (
                <label className="link">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      upload(i, e.target.files[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
            </span>
            <label className="f">
              <small>Amount (₱)</small>
              <input
                type="number"
                min="0"
                step="any"
                value={p.amount}
                onChange={(e) => update(i, { amount: e.target.value })}
                aria-label={`Prize ${i + 1} amount`}
              />
            </label>
            <label className="f">
              <small>Chance number</small>
              <input
                type="number"
                min="0"
                step="any"
                value={p.weight}
                disabled={equal}
                onChange={(e) => update(i, { weight: e.target.value })}
                aria-label={`Prize ${i + 1} chance number`}
              />
            </label>
            <span className="f">
              <small>Real chance</small>
              <span className="realpct">{fmtPct(real[i])}</span>
            </span>
            <label className="f">
              <small>Slices</small>
              <input
                type="number"
                min="1"
                step="1"
                value={p.slices}
                onChange={(e) => update(i, { slices: e.target.value })}
                aria-label={`Prize ${i + 1} slices`}
              />
            </label>
            <label className="f">
              <small>Color</small>
              <input
                type="color"
                value={p.color}
                onChange={(e) => update(i, { color: e.target.value })}
                aria-label={`Prize ${i + 1} color`}
              />
            </label>
            <button className="ghost" onClick={() => remove(i)} aria-label={`Delete prize ${i + 1}`}>
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="totals">
        {!equal && <span>Total of chance numbers: {Number(total.toFixed(6))}</span>}
        <span className={totalSlices > 40 ? 'bad' : ''}>Total slices: {totalSlices}</span>
      </div>

      {(errors.length > 0 || saveError) && (
        <ul className="errors">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
          {saveError && <li>{saveError}</li>}
        </ul>
      )}

      <div className="actions">
        <button className="ghost" onClick={add}>
          Add prize
        </button>
        <button className="ghost" onClick={scale} disabled={equal}>
          Scale numbers to 100
        </button>
        <button
          className="ghost"
          onClick={() => {
            setDraft(toDraft(DEFAULT_PRIZES));
            setOpts({ ...DEFAULT_OPTIONS, duration: String(DEFAULT_OPTIONS.duration) });
          }}
        >
          Reset to defaults
        </button>
      </div>
      <div className="actions">
        <button className="ghost" onClick={onBack}>
          Cancel
        </button>
        <button onClick={save}>Save settings</button>
      </div>
    </div>
  );
}