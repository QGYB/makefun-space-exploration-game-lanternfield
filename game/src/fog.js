import { WORLD_WIDTH, WORLD_HEIGHT } from './terrain.js';

export const CELL = 40;

export function makeFog() {
  const mask = document.createElement('canvas');
  const ctx = mask.getContext('2d');
  const columns = WORLD_WIDTH / CELL, rows = WORLD_HEIGHT / CELL;
  const cells = new Uint8Array(columns * rows);
  const atlas = document.createElement('canvas');
  atlas.width = columns;
  atlas.height = rows;
  const ink = atlas.getContext('2d');
  ink.fillStyle = '#090e17';
  ink.fillRect(0, 0, columns, rows);
  let revealed = 0;

  function reveal(x, y, radius) {
    const left = Math.max(0, Math.floor((x - radius) / CELL));
    const top = Math.max(0, Math.floor((y - radius) / CELL));
    const right = Math.min(columns - 1, Math.floor((x + radius) / CELL));
    const bottom = Math.min(rows - 1, Math.floor((y + radius) / CELL));
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const index = row * columns + col;
        if (cells[index] || Math.hypot((col + 0.5) * CELL - x, (row + 0.5) * CELL - y) > radius) continue;
        cells[index] = 1;
        revealed++;
        ink.clearRect(col, row, 1, 1);
      }
    }
  }

  function draw(scene, view, width, height, light) {
    if (mask.width !== width || mask.height !== height) {
      mask.width = width;
      mask.height = height;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(atlas, -view.x, -view.y, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.globalCompositeOperation = 'destination-out';
    light(ctx);
    ctx.globalCompositeOperation = 'source-over';
    scene.drawImage(mask, view.x, view.y);
  }

  return { atlas, reveal, draw, get percent() { return Math.round(revealed * 100 / cells.length); } };
}
