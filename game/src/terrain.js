export const WORLD_WIDTH = 10240;
export const WORLD_HEIGHT = 6400;
export const HOME = { x: 4790, y: 3330, name: 'Wick Station' };

export const BIOMES = {
  basalt: { title: 'Basalt plain', color: [56, 56, 65], speed: 157, grip: 8, drain: 0.96 },
  ice: { title: 'Paleglass sheet', color: [91, 145, 157], speed: 193, grip: 1.35, drain: 0.51 },
  dune: { title: 'Copperwake dunes', color: [152, 97, 68], speed: 109, grip: 6, drain: 1.55 },
  rim: { title: 'Keel crater rim', color: [119, 98, 115], speed: 95, grip: 9, drain: 1.73 },
  fissure: { title: 'Emberlace faults', color: [88, 58, 74], speed: 137, grip: 5, drain: 1.12 },
};

export function grain(x, y, seed) {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801) ^ Math.imul(seed, 1103515245);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

export function noise(x, y, seed) {
  const i = Math.floor(x), j = Math.floor(y);
  let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const a = grain(i, j, seed), b = grain(i + 1, j, seed);
  const c = grain(i, j + 1, seed), d = grain(i + 1, j + 1, seed);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}

export function makeTerrain(seed) {
  function sample(x, y) {
    const bend = (noise(x / 450, y / 450, seed) - 0.5) * 240;
    const iceEdge = y - (2980 + (x - 4940) * 0.24 + bend);
    const duneEdge = x - (5580 + (y - 3300) * 0.28 + bend);
    const crater = Math.hypot(x - 2950, (y - 3850) * 1.14);
    if (iceEdge < 0) return 'ice';
    if (duneEdge > 0 && y < 5160 + bend) return 'dune';
    if (Math.abs(crater - 655) < 108 + bend * 0.44) return 'rim';
    if (y > 3600 + (x - 4900) * 0.35 + bend && x > 3610) return 'fissure';
    return 'basalt';
  }

  return { seed, sample };
}

export function surfaceColor(terrain, x, y) {
  const zone = terrain.sample(x, y);
  const { seed } = terrain;
  const large = noise(x / 112, y / 112, seed + 1);
  const detail = noise(x / 22, y / 22, seed + 3);
  const grit = grain(x, y, seed + 7);
  const contour = Math.sin(x / 98 + y / 157 + large * 5);
  const rgb = BIOMES[zone].color;
  let light = (large - 0.5) * 48 + (detail - 0.5) * 22 + (grit - 0.5) * 14;
  let heat = 0;

  if (zone === 'dune') {
    const phase = x * 0.018 - y * 0.049 + Math.sin(x / 107) * 1.2 + large * 3.8;
    light += Math.sin(phase) * 28 + Math.pow((1 + Math.cos(phase)) / 2, 16) * 24;
    light += Math.sin(phase * 6) * 3;
  } else if (zone === 'ice') {
    const shear = Math.abs(Math.sin(x / 105 - y / 29 + large * 4 + detail * 0.25));
    light += contour * 15 + 32 * Math.exp(-shear * 50) - 20 * Math.exp(-shear * 13);
  } else if (zone === 'fissure') {
    const split = Math.abs(Math.sin(x / 63 + y / 104 + large * 4 + detail * 0.56));
    heat = Math.exp(-split * 43) * 135;
    light -= Math.exp(-split * 9) * 26;
  } else {
    light += contour * 13;
    light += Math.pow((1 + Math.sin(large * 64)) / 2, 20) * 8;
  }
  return [rgb[0] + light + heat, rgb[1] + light + heat * 0.48, rgb[2] + light + heat * 0.21];
}
