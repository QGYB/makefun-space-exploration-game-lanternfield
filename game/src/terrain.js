export const WIDTH = 9600;
export const HEIGHT = 6400;
export const LAND = [
  { name: 'Basalt plain', rgb: [47, 60, 76], speed: 1, drain: 0.021, grip: 8 },
  { name: 'Glass ice', rgb: [81, 147, 164], speed: 1.17, drain: 0.013, grip: 2.3 },
  { name: 'Copper dunes', rgb: [153, 85, 56], speed: 0.62, drain: 0.037, grip: 7 },
  { name: 'Crater rim', rgb: [104, 89, 112], speed: 0.49, drain: 0.045, grip: 9 },
  { name: 'Ember fissures', rgb: [91, 53, 75], speed: 0.82, drain: 0.029, grip: 7 },
];

export function randomCell(x, y, seed) {
  let bits = Math.imul(x + seed, 0x27d4eb2d) ^ Math.imul(y - seed, 0x165667b1);
  bits = Math.imul(bits ^ (bits >>> 15), 0x85ebca6b);
  return ((bits ^ (bits >>> 13)) >>> 0) / 4294967296;
}

export function field(x, y, scale, seed) {
  const a = Math.floor(x / scale);
  const b = Math.floor(y / scale);
  const u = x / scale - a;
  const v = y / scale - b;
  const s = u * u * (3 - 2 * u);
  const t = v * v * (3 - 2 * v);
  const north = randomCell(a, b, seed) * (1 - s) + randomCell(a + 1, b, seed) * s;
  const south = randomCell(a, b + 1, seed) * (1 - s) + randomCell(a + 1, b + 1, seed) * s;
  return north * (1 - t) + south * t;
}

export function biome(x, y, seed) {
  const warp = (field(x, y, 270, seed) - 0.5) * 240;
  const crater = Math.hypot((x - 6570) * 0.83, y - 4320);
  if (Math.abs(crater - 1040 + warp * 0.45) < 190) return 3;
  if (y + warp < 2960 + 275 * Math.sin(x / 760) && x < 7800) return 1;
  if (x + warp > 5740 + 480 * Math.cos(y / 660) && y < 4030) return 2;
  if (y + warp > 4080 + 270 * Math.sin(x / 740) && x < 4950) return 4;
  return 0;
}
