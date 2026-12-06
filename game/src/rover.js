import { BIOMES, HOME, WORLD_WIDTH, WORLD_HEIGHT } from './terrain.js';

export function makeRover() {
  return { ...HOME, vx: 0, vy: 0, angle: -0.72, battery: 100, cargo: 0, treads: false, trail: [], mark: null };
}

export function driveRover(rover, terrain, dx, dy, dt) {
  const zone = terrain.sample(rover.x, rover.y);
  const spec = BIOMES[zone];
  const length = Math.hypot(dx, dy);
  const speed = spec.speed * (rover.treads && (zone === 'dune' || zone === 'rim') ? 1.37 : 1);
  const weight = 1 - Math.exp(-spec.grip * dt);
  rover.vx += ((length ? dx / length * speed : 0) - rover.vx) * weight;
  rover.vy += ((length ? dy / length * speed : 0) - rover.vy) * weight;
  const motion = Math.hypot(rover.vx, rover.vy);
  if (motion > 10) {
    const heading = Math.atan2(rover.vy, rover.vx);
    const difference = Math.atan2(Math.sin(heading - rover.angle), Math.cos(heading - rover.angle));
    rover.angle += difference * Math.min(1, dt * 11);
  }
  rover.x = Math.max(26, Math.min(WORLD_WIDTH - 26, rover.x + rover.vx * dt));
  rover.y = Math.max(26, Math.min(WORLD_HEIGHT - 26, rover.y + rover.vy * dt));
  if (motion > 5) {
    rover.battery = Math.max(0, rover.battery - dt * spec.drain * Math.min(motion / speed, 1.35) * (rover.treads ? 0.82 : 1));
  }

  for (const mark of rover.trail) mark.life -= dt / 6;
  rover.trail = rover.trail.filter(mark => mark.life > 0);
  if (motion > 26 && (!rover.mark || Math.hypot(rover.x - rover.mark.x, rover.y - rover.mark.y) > 8)) {
    rover.mark = { x: rover.x, y: rover.y, angle: rover.angle, life: 1, dune: zone === 'dune' };
    rover.trail.push(rover.mark);
  }
}

export function drawTrail(ctx, rover) {
  ctx.save();
  for (const mark of rover.trail) {
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(mark.angle);
    ctx.globalAlpha = 0.75 * mark.life;
    ctx.fillStyle = mark.dune ? '#633521' : '#13171b';
    for (const y of [-14, 11]) ctx.fillRect(-6, y, 9, 3.4);
    ctx.restore();
  }
  ctx.restore();
}

export function drawRover(ctx, rover) {
  ctx.save();
  ctx.translate(rover.x, rover.y);
  ctx.rotate(rover.angle);
  ctx.fillStyle = '#090b10ab';
  ctx.beginPath();
  ctx.ellipse(-4, 5, 31, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const x of [-16, 13]) {
    for (const y of [-15, 15]) {
      ctx.fillStyle = '#13181d';
      ctx.fillRect(x - 7, y - 5, 14, 10);
      ctx.fillStyle = '#777674';
      for (let i = -5; i < 7; i += 4) ctx.fillRect(x + i, y - 4, 1, 8);
    }
  }

  ctx.beginPath();
  for (const [x, y] of [[-23, -9], [-17, -14], [13, -14], [23, -8], [24, 8], [13, 14], [-17, 14], [-23, 9]]) {
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#dac8a0';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#27272b';
  ctx.stroke();
  ctx.fillStyle = '#ea9a48';
  ctx.fillRect(-19, -11, 12, 22);
  ctx.fillStyle = '#304248';
  ctx.fillRect(-3, -9, 18, 18);
  ctx.fillStyle = '#87d7d7';
  ctx.fillRect(9, -8, 5, 16);
  ctx.fillStyle = '#fff0bb';
  ctx.fillRect(21, -9, 4, 5);
  ctx.fillRect(21, 4, 4, 5);
  ctx.fillStyle = '#ef704c';
  ctx.fillRect(-24, -8, 3, 4);
  ctx.fillRect(-24, 4, 3, 4);
  ctx.strokeStyle = '#dad6bc';
  ctx.beginPath();
  ctx.moveTo(-11, -1);
  ctx.lineTo(-20, -22);
  ctx.stroke();
  ctx.fillStyle = '#fff1a8';
  ctx.fillRect(-22, -24, 4, 4);
  ctx.restore();
}
