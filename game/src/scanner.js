import { reveal } from './fog.js';
import { SITES } from './sites.js';

export function pulse(state) {
  if (state.wave || state.rover.power < 6) return false;
  state.rover.power -= 6;
  state.wave = { x: state.rover.x, y: state.rover.y, age: 0, max: state.scanner ? 420 : 245 };
  return true;
}

export function advanceScan(state, dt, onFind) {
  const wave = state.wave;
  if (!wave) return;
  wave.age += dt;
  const radius = wave.max * Math.min(1, wave.age / 0.83);
  reveal(state.fog, wave.x, wave.y, radius);
  for (const site of SITES) {
    if (!state.found.has(site.id) && Math.hypot(site.x - wave.x, site.y - wave.y) <= radius) onFind(site);
  }
  if (wave.age >= 1.05) state.wave = null;
}

export function drawScan(pen, wave) {
  if (!wave) return;
  const radius = Math.max(2, wave.max * Math.min(1, wave.age / 0.83));
  pen.save();
  pen.globalAlpha = Math.min(1, (1.05 - wave.age) * 3);
  pen.strokeStyle = '#9bf3e3';
  pen.lineWidth = 2;
  pen.shadowColor = '#a3fff0';
  pen.shadowBlur = 14;
  pen.beginPath();
  pen.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
  pen.stroke();
  pen.shadowBlur = 0;
  pen.strokeStyle = '#a3fff068';
  pen.setLineDash([3, 8]);
  pen.beginPath();
  pen.arc(wave.x, wave.y, Math.max(1, radius - 11), 0, Math.PI * 2);
  pen.stroke();
  pen.restore();
}
