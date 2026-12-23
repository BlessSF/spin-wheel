// Draws a play-money bill centered on (0, 0), long side along the x axis.
function drawBill(ctx, w, h, color, amount) {
  const r = Math.min(6, h * 0.16);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.stroke();

  const m = Math.max(3, h * 0.1);
  ctx.beginPath();
  ctx.roundRect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, Math.max(2, r - 2));
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, h * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();

  ctx.fillStyle = '#1f1f1f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = '₱' + amount;
  const size = Math.max(10, Math.min(h * 0.42, (w * 0.8) / (label.length * 0.62)));
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

// Draws the prize picture (or a drawn bill when there is none) in a box that is
// L long (along x, which points out from the wheel center) and W wide.
// The picture keeps its shape and is centered in the box.
export function drawMoney(ctx, L, W, color, amount, img) {
  if (img && img.complete && img.naturalWidth) {
    const ar = img.naturalWidth / img.naturalHeight;
    let w = L;
    let h = L / ar;
    if (h > W) {
      h = W;
      w = W * ar;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
    return;
  }
  drawBill(ctx, L, W, color, amount);
}