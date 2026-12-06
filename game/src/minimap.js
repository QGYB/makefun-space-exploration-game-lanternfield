import { COLS, ROWS, CELL } from './fog.js';
import { biome, LAND, WIDTH, HEIGHT } from './terrain.js';
import { SITES, STATION, accent } from './sites.js';

export function mapRenderer(seed) {
  const substrate = new OffscreenCanvas(COLS, ROWS);
  const ink = substrate.getContext('2d');
  const colors = LAND.map(({ rgb }) => 'rgb(' + rgb.join(',') + ')');
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ink.fillStyle = colors[biome(x * CELL, y * CELL, seed)];
      ink.fillRect(x, y, 1, 1);
    }
  }
  const chart = new OffscreenCanvas(COLS, ROWS);
  const pen = chart.getContext('2d');
  const image = ink.getImageData(0, 0, COLS, ROWS);
  return (ctx, state, left, top, width, height, large = false) => {
    ctx.save();
    ctx.translate(left, top);
    ctx.fillStyle = '#0a1426';
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 0.28;
    ctx.drawImage(substrate, 0, 0, width, height);
    ctx.globalAlpha = 1;
    for (let index = 0; index < state.fog.length; index++) {
      image.data[index * 4 + 3] = state.fog[index] ? 255 : 0;
    }
    pen.putImageData(image, 0, 0);
    ctx.drawImage(chart, 0, 0, width, height);
    ctx.strokeStyle = '#c0e4ed26';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(width * i / 8, 0);
      ctx.lineTo(width * i / 8, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, height * i / 8);
      ctx.lineTo(width, height * i / 8);
      ctx.stroke();
    }
    for (const site of [STATION, ...SITES]) {
      if (site !== STATION && !state.found.has(site.id) && state.trace !== site.id) continue;
      const x = site.x / WIDTH * width;
      const y = site.y / HEIGHT * height;
      const size = large ? 7 : 3;
      ctx.fillStyle = accent[site.kind];
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
      if (large && (site.kind === 'relay' || site === STATION || site.id === 16 || site.id === 15)) {
        ctx.font = '600 14px system-ui';
        const text = ctx.measureText(site.name).width + 12;
        ctx.fillStyle = '#0d1728ee';
        ctx.fillRect(x + 8, y - 11, text, 22);
        ctx.fillStyle = accent[site.kind];
        ctx.fillText(site.name, x + 14, y + 5);
      }
    }
    const x = state.rover.x / WIDTH * width;
    const y = state.rover.y / HEIGHT * height;
    ctx.strokeStyle = '#fff0b4';
    ctx.beginPath();
    ctx.arc(x, y, large ? 10 : 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#78a5b2';
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1);
    ctx.restore();
  };
}
