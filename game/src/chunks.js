import { biome, field, LAND, randomCell } from './terrain.js';

const SIDE = 256;

function paintTile(tx, ty, seed) {
  const tile = new OffscreenCanvas(SIDE, SIDE);
  const pen = tile.getContext('2d');
  const image = pen.createImageData(SIDE, SIDE);
  for (let j = 0; j < SIDE; j++) {
    for (let i = 0; i < SIDE; i++) {
      const x = tx * SIDE + i;
      const y = ty * SIDE + j;
      const type = biome(x, y, seed);
      const broad = field(x, y, 95, seed + 5);
      const detail = field(x, y, 17, seed + 17);
      const grain = randomCell(x, y, seed);
      const ripple = Math.sin(y * 0.128 + x * 0.043 + broad * 11) * 0.5 + 0.5;
      const strata = Math.abs(Math.sin((x * 0.37 + y) / 46 + broad * 5));
      let shade = 0.66 + broad * 0.42 + detail * 0.32 + grain * 0.12;
      if (type === 2) shade += 0.4 * ripple ** 7 - 0.19 * ripple;
      if (type === 1 && strata < 0.06) shade += 0.46;
      if (type === 3) shade += 0.28 * Math.sin(Math.hypot((x - 6570) * 0.83, y - 4320) / 13 + broad * 4);
      const rgb = type === 4 && strata < 0.095 ? [249, 108, 64] : LAND[type].rgb;
      const at = (j * SIDE + i) * 4;
      for (let c = 0; c < 3; c++) image.data[at + c] = rgb[c] * shade;
      image.data[at + 3] = 255;
    }
  }
  pen.putImageData(image, 0, 0);

  for (let mark = 0; mark < 170; mark++) {
    const x = randomCell(tx, ty * 173 + mark, seed + 70) * SIDE;
    const y = randomCell(ty, tx * 179 + mark, seed + 80) * SIDE;
    const r = randomCell(tx * 131 + mark, ty, seed + 90) ** 4 * 18 + 0.5;
    const type = biome(tx * SIDE + x, ty * SIDE + y, seed);
    pen.fillStyle = type === 1 ? '#d4f6ef44' : '#10101c80';
    pen.beginPath();
    pen.ellipse(x + 2, y + 3, r * 1.24, r * 0.55, -0.38, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = type === 2 ? '#ffd09947' : '#c1d6da4a';
    pen.beginPath();
    pen.ellipse(x, y, r, r * 0.39, -0.38, Math.PI, 2 * Math.PI);
    pen.fill();
  }
  return tile;
}

export function tileRenderer(seed) {
  const cache = new Map();
  return (pen, left, top, width, height) => {
    for (let ty = Math.floor(top / SIDE); ty <= Math.floor((top + height) / SIDE); ty++) {
      for (let tx = Math.floor(left / SIDE); tx <= Math.floor((left + width) / SIDE); tx++) {
        const key = tx + '/' + ty;
        const tile = cache.get(key) ?? paintTile(tx, ty, seed);
        cache.delete(key);
        cache.set(key, tile);
        pen.drawImage(tile, tx * SIDE, ty * SIDE);
      }
    }
    while (cache.size > 92) cache.delete(cache.keys().next().value);
  };
}
