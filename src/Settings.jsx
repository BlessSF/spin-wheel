import { useState } from 'react';
import { DEFAULT_PRIZES } from './defaults.js';
import { validate } from './validate.js';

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

export default function Settings({ prizes, onSave, onBack }) {
  const [draft, setDraft] = useState(() => toDraft(prizes));
  const [saveError, setSaveError] = useState('');
  const { errors, total, totalSlices } = validate(draft);

  const update = (i, patch) => {
    setSaveError('');
    setDraft((d) => d.map((p, j) => (j === i ? { ...p, ...patch } : p)));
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

  // Put whatever is missing from 100% onto the biggest chance
  const balance = () => {
    setDraft((d) => {
      const nums = d.map((p) => Number(p.weight) || 0);
      const diff = 100 - nums.reduce((a, b) => a + b, 0);
      const big = nums.indexOf(Math.max(...nums));
      const fixed = Number((nums[big] + diff).toFixed(6));
      if (fixed < 0) return d;
      return d.map((p, j) => (j === big ? { ...p, weight: String(fixed) } : p));
    });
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
    const v = validate(draft);
    if (v.errors.length) return;
    const ok = onSave(v.prizes);
    if (!ok) setSaveError('Could not save. Try smaller images or fewer of them.');
  };

  return (
    <div className="settings">
      <h2>Settings</h2>
      <p className="hint">
        Chance is the real chance of winning each prize and must add up to 100%. Slices only change how the
        wheel looks. Players see these chances on the wheel page.
      </p>

      <div className="rows">
        <div className="row head">
          <span>Picture</span>
          <span>Amount (₱)</span>
          <span>Chance (%)</span>
          <span>Slices</span>
          <span>Color</span>
          <span />
        </div>
        {draft.map((p, i) => (
          <div className="row" key={p.id}>
            <span className="pic">
              {p.image ? (
                <>
                  <img src={p.image} alt="" />
                  <button className="link" onClick={() => update(i, { image: null })}>
                    Remove
                  </button>
                </>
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
            <input
              type="number"
              min="0"
              step="any"
              value={p.amount}
              onChange={(e) => update(i, { amount: e.target.value })}
              aria-label={`Prize ${i + 1} amount`}
            />
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={p.weight}
              onChange={(e) => update(i, { weight: e.target.value })}
              aria-label={`Prize ${i + 1} chance`}
            />
            <input
              type="number"
              min="1"
              step="1"
              value={p.slices}
              onChange={(e) => update(i, { slices: e.target.value })}
              aria-label={`Prize ${i + 1} slices`}
            />
            <input
              type="color"
              value={p.color}
              onChange={(e) => update(i, { color: e.target.value })}
              aria-label={`Prize ${i + 1} color`}
            />
            <button className="ghost" onClick={() => remove(i)} aria-label={`Delete prize ${i + 1}`}>
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="totals">
        <span className={Math.abs(total - 100) > 1e-6 ? 'bad' : 'good'}>
          Total chance: {Number(total.toFixed(6))}%
        </span>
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
        <button className="ghost" onClick={balance}>
          Fix total to 100%
        </button>
        <button className="ghost" onClick={() => setDraft(toDraft(DEFAULT_PRIZES))}>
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