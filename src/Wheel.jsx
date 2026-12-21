import { useEffect, useRef, useState } from 'react';
import { drawBill } from './drawBill.js';

const SIZE = 680;
const C = SIZE / 2;
const R = C - 10;

// slices: array of prize objects, one per slice, in wheel order
export default function Wheel({ slices, rotation }) {
  const ref = useRef(null);
  const images = useRef({});
  const [tick, setTick] = useState(0);

  // load uploaded bill pictures
  useEffect(() => {
    slices.forEach((p) => {
      const cur = images.current[p.id];
      if (!p.image) {
        delete images.current[p.id];
      } else if (!cur || cur.dataSrc !== p.image) {
        const im = new Image();
        im.dataSrc = p.image;
        im.onload = () => setTick((t) => t + 1);
        im.src = p.image;
        images.current[p.id] = im;
      }
    });
  }, [slices]);

  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const n = slices.length;
    const arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, SIZE, SIZE);

    slices.forEach((p, i) => {
      const start = rotation + i * arc - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(C, C);
      ctx.arc(C, C, R, start, start + arc);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.stroke();

      // bill laid along the slice
      const len = R * 0.46;
      const mid = R * 0.6;
      const innerR = mid - len / 2;
      const maxW = 2 * innerR * Math.sin(arc / 2) * 0.85;
      const w = Math.max(14, Math.min(maxW, len * 0.55));
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(start + arc / 2);
      ctx.translate(mid, 0);
      drawBill(ctx, len, w, p.color, p.amount, images.current[p.id]);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(C, C, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }, [slices, rotation, tick]);

  return (
    <div className="wheel-wrap">
      <canvas ref={ref} width={SIZE} height={SIZE} />
      <div className="pointer" />
    </div>
  );
}