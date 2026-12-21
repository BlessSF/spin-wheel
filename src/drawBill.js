// Draws a play-money bill centered on (0, 0), long side along the x axis.
// If img is a loaded image it is used as the bill picture, otherwise a
// stylised bill is drawn in the prize color.
export function drawBill(ctx, w, h, color, amount, img) {
  const r = Math.min(6, h * 0.16);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, r);

  if (img && img.complete && img.naturalWidth) {
    ctx.save();
    ctx.clip();
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cover
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, r);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.stroke();

  // inner frame
  const m = Math.max(3, h * 0.1);
  ctx.beginPath();
  ctx.roundRect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, Math.max(2, r - 2));
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.stroke();

  // center medallion
  ctx.beginPath();
  ctx.arc(0, 0, h * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();

  // amount
  ctx.fillStyle = '#1f1f1f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = '₱' + amount;
  const size = Math.max(10, Math.min(h * 0.42, (w * 0.8) / (label.length * 0.62)));
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.fillText(label, 0, 1);

  // small corner marks
  ctx.font = `bold ${Math.max(8, h * 0.2)}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('₱', -w / 2 + m + 2, -h / 2 + m + h * 0.14);
  ctx.textAlign = 'right';
  ctx.fillText('₱', w / 2 - m - 2, h / 2 - m - h * 0.12);
  ctx.restore();
}