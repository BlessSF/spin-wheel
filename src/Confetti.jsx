import { useEffect, useRef } from 'react';

const COLORS = ['#ffd45a', '#e53935', '#4fc3f7', '#81c784', '#ba68c8', '#ff8a65', '#ffffff'];

// Shoots confetti every time `burst` changes to a new number above 0
export default function Confetti({ burst, count }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!burst) return undefined;
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth;
    const H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.scale(dpr, dpr);

    const parts = Array.from({ length: count }, () => ({
      x: W / 2,
      y: H * 0.4,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 15 - 4,
      s: 6 + Math.random() * 7,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    const t0 = performance.now();
    let raf;
    const frame = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.vy += 0.35;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = Math.max(0, 1 - t / 3);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      if (t < 3) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [burst, count]);

  return <canvas ref={ref} className="confetti" />;
}