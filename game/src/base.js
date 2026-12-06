import { HOME } from './terrain.js';

export const CORE_GOAL = 4;
export const DOCK_RADIUS = 112;
export const rangeToBase = rover => Math.hypot(rover.x - HOME.x, rover.y - HOME.y);

export function makeStation() {
  return { credits: 0, cores: 0, open: false };
}

export function dockRover(station, rover) {
  if (rangeToBase(rover) > DOCK_RADIUS) return null;
  const transfer = { cargo: rover.cargo, cores: rover.cores };
  station.credits += rover.cargo;
  station.cores += rover.cores;
  station.open = true;
  rover.cargo = rover.cores = 0;
  rover.unbanked = [];
  rover.battery = 100;
  return transfer;
}

export function buyUpgrade(key, station, rover) {
  const cost = key === 'lens' ? 3 : 4;
  if (!station.open || rangeToBase(rover) > DOCK_RADIUS || rover[key] || station.credits < cost) return false;
  station.credits -= cost;
  rover[key] = true;
  return true;
}

export function drawBase(ctx, isNear, clock) {
  ctx.save();
  ctx.translate(HOME.x, HOME.y);
  ctx.fillStyle = '#151f26';
  ctx.strokeStyle = '#99a49a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const point of [[-41,-26], [41,-26], [52,-15], [52,15], [41,26], [-41,26], [-52,15], [-52,-15]]) {
    ctx.lineTo(...point);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#88938c';
  ctx.fillRect(-38, -17, 23, 34);
  ctx.fillRect(18, -17, 19, 34);
  ctx.fillStyle = '#354b4c';
  ctx.fillRect(-36, -14, 16, 26);
  ctx.fillRect(22, -14, 12, 26);
  ctx.fillStyle = '#e7aa5e';
  for (const x of [-45, -38, 32, 39]) for (const y of [-23, 20]) ctx.fillRect(x, y, 5, 3);
  ctx.strokeStyle = isNear ? '#b7f2d5aa' : '#dfba77aa';
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, isNear ? DOCK_RADIUS : 61 + 3 * Math.sin(clock * 2), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#10151a';
  ctx.strokeText('WICK STATION', 0, 47);
  ctx.fillStyle = '#f8c990';
  ctx.fillText('WICK STATION', 0, 47);
  ctx.restore();
}
