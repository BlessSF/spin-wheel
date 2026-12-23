import { useEffect, useRef, useState } from 'react';
import { drawMoney } from './drawBill.js';
import { imageFor } from './moneyImages.js';

const SIZE = 920;
const C = SIZE / 2;
const R_OUT = C - 6; // outer edge of the rim
const RIM = 42; // rim thickness
const R = R_OUT - RIM - 4; // slice radius
const TWO_PI = Math.PI * 2;

const mix = (hex, t, to = 255) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v + (to - v) * t);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

function wedge(ctx, start, arc) {
  ctx.beginPath();
  ctx.moveTo(C, C);
  ctx.arc(C, C, R, start, start + arc);
  ctx.closePath();
}

// slices: array of prize objects, one per slice, in wheel order
export default function Wheel({ slices, rotation, spinning, winIndex }) {
  const ref = useRef(null);
  const images = useRef({});
  const [tick, setTick] = useState(0);
  const n = slices.length;
  const arc = TWO_PI / n;

  // load prize pictures (built-in or uploaded)
  useEffect(() => {
    slices.forEach((p) => {
      const src = imageFor(p);
      const cur = images.current[p.id];
      if (!src) {
        delete images.current[p.id];
      } else if (!cur || cur.dataSrc !== src) {
        const im = new Image();
        im.dataSrc = src;
        im.onload = () => setTick((t) => t + 1);
        im.src = src;
        images.current[p.id] = im;
      }
    });
  }, [slices]);

  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.clearRect(0, 0, SIZE, SIZE);

    // rim
    const rg = ctx.createRadialGradient(C, C, R_OUT - RIM, C, C, R_OUT);
    rg.addColorStop(0, '#2d3460');
    rg.addColorStop(1, '#12162e');
    ctx.beginPath();
    ctx.arc(C, C, R_OUT, 0, TWO_PI);
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#e8b84a';
    ctx.beginPath();
    ctx.arc(C, C, R_OUT - 3.5, 0, TWO_PI);
    ctx.stroke();

    // bulbs: they chase around the rim while spinning
    const bulbs = 28;
    const blink = Math.floor(rotation * 2.2);
    for (let i = 0; i < bulbs; i++) {
      const a = (i / bulbs) * TWO_PI;
      const x = C + Math.cos(a) * (R_OUT - RIM / 2);
      const y = C + Math.sin(a) * (R_OUT - RIM / 2);
      const lit = spinning ? (((i + blink) % 2) + 2) % 2 === 0 : true;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, TWO_PI);
      if (lit) {
        ctx.shadowColor = '#ffd45a';
        ctx.shadowBlur = 16;
        ctx.fillStyle = i % 2 ? '#fff4c2' : '#ffd45a';
      } else {
        ctx.fillStyle = '#5c4d22';
      }
      ctx.fill();
      ctx.restore();
    }

    // slices
    slices.forEach((p, i) => {
      const start = rotation + i * arc - Math.PI / 2;
      wedge(ctx, start, arc);
      const g = ctx.createRadialGradient(C, C, 40, C, C, R);
      g.addColorStop(0, mix(p.color, 0.45));
      g.addColorStop(0.6, p.color);
      g.addColorStop(1, mix(p.color, 0.18, 0));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();
    });

    // prize pictures, as big as will fit inside each slice
    slices.forEach((p, i) => {
      const start = rotation + i * arc - Math.PI / 2;
      const img = images.current[p.id];
      const ar = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 2.4;
      const mid = R * 0.665;
      let L = R * 0.54;
      for (let s = 0; s < 40; s++) {
        const W = L / ar;
        const inner = mid - L / 2;
        if (W / 2 <= inner * Math.tan(arc / 2) * 0.88 && mid + L / 2 <= R * 0.95) break;
        L *= 0.96;
      }
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(start + arc / 2);
      ctx.translate(mid, 0);
      drawMoney(ctx, L, L / ar, p.color, p.amount, img);
      ctx.restore();
    });

    // spotlight the winning slice
    if (winIndex !== null && winIndex !== undefined && !spinning && slices[winIndex]) {
      slices.forEach((_, i) => {
        if (i === winIndex) return;
        wedge(ctx, rotation + i * arc - Math.PI / 2, arc);
        ctx.fillStyle = 'rgba(10,12,30,0.55)';
        ctx.fill();
      });
      ctx.save();
      wedge(ctx, rotation + winIndex * arc - Math.PI / 2, arc);
      ctx.shadowColor = '#ffd45a';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#ffd45a';
      ctx.stroke();
      ctx.restore();
    }

    // ring around the slices
    ctx.beginPath();
    ctx.arc(C, C, R, 0, TWO_PI);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fff';
    ctx.stroke();

    // hub
    const hg = ctx.createRadialGradient(C - 10, C - 10, 4, C, C, 52);
    hg.addColorStop(0, '#fff3c4');
    hg.addColorStop(1, '#d9a21b');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(C, C, 50, 0, TWO_PI);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(C, C, 50, 0, TWO_PI);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(C, C, 16, 0, TWO_PI);
    ctx.fillStyle = '#12162e';
    ctx.fill();
  }, [slices, rotation, spinning, winIndex, tick, arc]);

  // the pointer gets flicked by each slice edge as it passes
  const frac = (((-rotation / arc) % 1) + 1) % 1;
  const tilt = spinning && frac < 0.3 ? (1 - frac / 0.3) * 24 : 0;

  return (
    <div className="wheel-wrap">
      <canvas ref={ref} width={SIZE} height={SIZE} />
      <svg
        className="pointer"
        viewBox="0 0 44 56"
        style={{ transform: `translateX(-50%) rotate(${tilt}deg)` }}
        aria-hidden="true"
      >
        <path d="M22 55 L4 24 A19 19 0 1 1 40 24 Z" fill="#e53935" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="22" cy="19" r="6.5" fill="#fff" />
      </svg>
    </div>
  );
}