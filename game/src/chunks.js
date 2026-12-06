import { grain, surfaceColor, WORLD_WIDTH, WORLD_HEIGHT } from './terrain.js';

const SIDE = 256;
const CACHE_LIMIT = 96;

export function makeChunks(terrain) {
  const cache = new Map();

  function paint(column, row) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIDE;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(SIDE, SIDE);
    const startX = column * SIDE, startY = row * SIDE;
    for (let y = 0; y < SIDE; y += 2) {
      for (let x = 0; x < SIDE; x += 2) {
        const [r, g, b] = surfaceColor(terrain, startX + x, startY + y);
        for (const offset of [0, 4, SIDE * 4, SIDE * 4 + 4]) {
          const index = (y * SIDE + x) * 4 + offset;
          image.data[index] = r;
          image.data[index + 1] = g;
          image.data[index + 2] = b;
          image.data[index + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);

    for (let i = 0; i < 115; i++) {
      const seed = terrain.seed + i;
      const x = grain(column, row, seed * 7) * SIDE;
      const y = grain(row, column, seed * 13) * SIDE;
      const zone = terrain.sample(startX + x, startY + y);
      const radius = 0.8 + grain(i, row, seed) ** 6 * 11;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(grain(i, column, seed) * Math.PI);
      if (zone !== 'dune' || radius < 2) {
        ctx.fillStyle = '#0b11169c';
        ctx.beginPath();
        ctx.ellipse(1, 2, radius * 1.6, radius * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = zone === 'ice' ? '#c4e2dc90' : '#9e969477';
        ctx.beginPath();
        ctx.moveTo(-radius, 0);
        ctx.lineTo(-radius * 0.4, -radius * 0.8);
        ctx.lineTo(radius * 0.65, -radius * 0.55);
        ctx.lineTo(radius, radius * 0.26);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    return canvas;
  }

  return function drawChunks(ctx, camera, width, height) {
    const right = Math.min(WORLD_WIDTH - 1, camera.x + width);
    const bottom = Math.min(WORLD_HEIGHT - 1, camera.y + height);
    for (let row = Math.max(0, Math.floor(camera.y / SIDE)); row <= Math.floor(bottom / SIDE); row++) {
      for (let column = Math.max(0, Math.floor(camera.x / SIDE)); column <= Math.floor(right / SIDE); column++) {
        const key = row * 100 + column;
        const chunk = cache.get(key) ?? paint(column, row);
        cache.delete(key);
        cache.set(key, chunk);
        if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
        ctx.drawImage(chunk, column * SIDE, row * SIDE);
      }
    }
  };
}
