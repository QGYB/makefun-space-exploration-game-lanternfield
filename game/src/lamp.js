export function drawLamp(pen, rover) {
  pen.save();
  pen.translate(rover.x, rover.y);
  pen.rotate(rover.angle);
  pen.globalCompositeOperation = 'screen';
  const reach = rover.power > 0 ? 505 : 95;
  for (const [spread, brightness] of [[0.48, 0.18], [0.39, 0.25], [0.31, 0.39]]) {
    const beam = pen.createRadialGradient(23, 0, 6, 23, 0, reach);
    beam.addColorStop(0, 'rgba(255,224,152,' + brightness + ')');
    beam.addColorStop(0.5, 'rgba(255,204,126,' + brightness * 0.65 + ')');
    beam.addColorStop(1, '#ffc47700');
    pen.fillStyle = beam;
    pen.beginPath();
    pen.moveTo(12, -10);
    pen.arc(23, 0, reach, -spread, spread);
    pen.lineTo(12, 10);
    pen.closePath();
    pen.fill();
  }
  pen.restore();
}
