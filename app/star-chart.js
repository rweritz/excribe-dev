// Project circles onto the same 2:1 plane as the diamond grid.
function beacon(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.5);
  ctx.strokeStyle = ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  glow.addColorStop(0, color + "66");
  glow.addColorStop(1, color + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  for (const scale of [0.8, 1, 1.14]) {
    ctx.globalAlpha = scale === 1 ? 0.85 : 0.4;
    ctx.lineWidth = scale === 1 ? 2 : 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * scale, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(radius - 4, -4, 8, 8);
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();
}

export function drawChart(canvas, width, height, planets) {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const cx = width / 2;
  const cy = height / 2 + planets[0].radius * 0.45;
  for (const { x, y, radius, color } of planets) {
    const base = y + radius * 0.81;
    const bend = x < cx ? -0.32 : 0.2;
    const midX = (cx + x) / 2;
    const midY = (cy + base) / 2 + Math.abs(x - cx) * bend;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(midX, midY, x, base);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.translate(midX, (cy + base) / 4 + midY / 2);
    ctx.rotate(Math.PI / 4);
    ctx.shadowColor = ctx.fillStyle = color;
    ctx.shadowBlur = 9;
    ctx.fillRect(-4, -4, 8, 8);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
    beacon(ctx, x, base, radius * 1.22, color);
  }
  beacon(ctx, cx, cy, planets[0].radius * 0.68, "#5efaff");
}
