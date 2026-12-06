import { WIDTH, HEIGHT } from './terrain.js';

export const CELL = 48;
export const COLS = Math.ceil(WIDTH / CELL);
export const ROWS = Math.ceil(HEIGHT / CELL);

export function createSurvey() {
  return new Uint8Array(COLS * ROWS);
}

export function reveal(mask, x, y, radius) {
  const left = Math.max(0, Math.floor((x - radius) / CELL));
  const right = Math.min(COLS - 1, Math.floor((x + radius) / CELL));
  const top = Math.max(0, Math.floor((y - radius) / CELL));
  const bottom = Math.min(ROWS - 1, Math.floor((y + radius) / CELL));
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      if (Math.hypot((col + 0.5) * CELL - x, (row + 0.5) * CELL - y) < radius) {
        mask[row * COLS + col] = 1;
      }
    }
  }
}

export function drawFog(pen, mask, left, top, width, height) {
  pen.fillStyle = '#080e1abc';
  for (let row = Math.floor(top / CELL); row <= Math.floor((top + height) / CELL); row++) {
    for (let col = Math.floor(left / CELL); col <= Math.floor((left + width) / CELL); col++) {
      if (!mask[row * COLS + col]) pen.fillRect(col * CELL, row * CELL, CELL, CELL);
    }
  }
}
