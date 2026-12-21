import { useEffect, useRef } from 'react';
import { COLORS } from './config.js';

const SIZE = 680;
const C = SIZE / 2;
const R = C - 10;

export default function Wheel({ slices, rotation }) {
  const ref = useRef(null);

  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    const n = slices.length;
    const arc = (2 * Math.PI) / n;
    ctx.clearRect(0, 0, SIZE, SIZE);

    slices.forEach((value, i) => {
      const start = rotation + i * arc - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(C, C);
      ctx.arc(C, C, R, start, start + arc);
      ctx.closePath();
      ctx.fillStyle = COLORS[value];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.stroke();

      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(start + arc / 2);
      ctx.fillStyle = '#222';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('₱' + value, R - 24, 0);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(C, C, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }, [slices, rotation]);

  return (
    <div className="wheel-wrap">
      <canvas ref={ref} width={SIZE} height={SIZE} />
      <div className="pointer" />
    </div>
  );
}
