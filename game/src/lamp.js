function sector(ctx, x, y, angle, radius, halfAngle) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, radius, angle - halfAngle, angle + halfAngle);
  ctx.closePath();
}
export function cutHeadlamp(ctx, rover, view) {
  const x = rover.x - view.x, y = rover.y - view.y;
  const ambient = ctx.createRadialGradient(x, y, 28, x, y, 132);
  ambient.addColorStop(0, '#000');
  ambient.addColorStop(1, '#0000');
  ctx.fillStyle = ambient;
  ctx.fillRect(x - 132, y - 132, 264, 264);

  const cone = ctx.createRadialGradient(x, y, 25, x, y, 290);
  cone.addColorStop(0, '#000');
  cone.addColorStop(0.65, '#000e');
  cone.addColorStop(1, '#0000');
  ctx.fillStyle = cone;
  sector(ctx, x, y, rover.angle, 290, 0.39);
  ctx.fill();
}

export function drawHeadlamp(ctx, rover) {
  const x = rover.x + Math.cos(rover.angle) * 18;
  const y = rover.y + Math.sin(rover.angle) * 18;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const cone = ctx.createRadialGradient(x, y, 1, x, y, 290);
  cone.addColorStop(0, '#ffe4a7df');
  cone.addColorStop(0.25, '#ffd89c74');
  cone.addColorStop(0.7, '#edc08732');
  cone.addColorStop(1, '#f6d1a300');
  ctx.fillStyle = cone;
  sector(ctx, x, y, rover.angle, 290, 0.39);
  ctx.fill();
  ctx.restore();
}
