import { biome, LAND, WIDTH, HEIGHT } from './terrain.js';

export function drive(state, keys, dt) {
  const rover = state.rover;
  const terrain = LAND[biome(rover.x, rover.y, state.seed)];
  const horizontal = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
  const vertical = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
  const magnitude = Math.hypot(horizontal, vertical);
  const tread = state.treads ? 1.32 : 1;
  const pace = rover.power > 0 ? 245 * Math.min(1.25, terrain.speed * tread) : 0;
  const blend = 1 - Math.exp(-terrain.grip * tread * dt);
  rover.vx += ((magnitude ? pace * horizontal / magnitude : 0) - rover.vx) * blend;
  rover.vy += ((magnitude ? pace * vertical / magnitude : 0) - rover.vy) * blend;
  if (magnitude && rover.power > 0) rover.angle = Math.atan2(vertical, horizontal);
  const step = Math.hypot(rover.vx, rover.vy) * dt;
  rover.x = Math.max(24, Math.min(WIDTH - 24, rover.x + rover.vx * dt));
  rover.y = Math.max(24, Math.min(HEIGHT - 24, rover.y + rover.vy * dt));
  rover.power = Math.max(0, rover.power - step * terrain.drain / tread);
  rover.trackGap += step;
  if (rover.trackGap > 9) {
    rover.trail.push([rover.x, rover.y, rover.angle]);
    if (rover.trail.length > 240) rover.trail.shift();
    rover.trackGap = 0;
  }
}

export function drawTracks(pen, trail) {
  pen.fillStyle = '#0a101773';
  for (const [x, y, heading] of trail) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(heading);
    pen.fillRect(-4, -18, 9, 5);
    pen.fillRect(-4, 13, 9, 5);
    pen.restore();
  }
}

export function drawRover(pen, rover) {
  pen.save();
  pen.translate(rover.x, rover.y);
  pen.rotate(rover.angle);
  pen.fillStyle = '#080e17a8';
  pen.fillRect(-24, -19, 52, 44);
  for (const y of [-20, 12]) {
    pen.fillStyle = '#141721';
    pen.fillRect(-22, y, 44, 9);
    pen.fillStyle = '#586877';
    for (let x = -19; x < 22; x += 6) pen.fillRect(x, y + 1, 2, 7);
  }
  pen.fillStyle = '#d88b46';
  pen.beginPath();
  pen.moveTo(-23, -12);
  pen.lineTo(15, -12);
  pen.lineTo(24, -7);
  pen.lineTo(24, 7);
  pen.lineTo(15, 12);
  pen.lineTo(-23, 12);
  pen.closePath();
  pen.fill();
  pen.strokeStyle = '#ffc978';
  pen.stroke();
  pen.fillStyle = '#233947';
  pen.fillRect(-9, -9, 19, 18);
  pen.fillStyle = '#8bd4d0';
  pen.fillRect(3, -7, 5, 14);
  pen.fillStyle = '#fff2bc';
  pen.fillRect(20, -9, 5, 5);
  pen.fillRect(20, 4, 5, 5);
  pen.fillStyle = '#fff1cc';
  pen.fillRect(-19, -7, 5, 14);
  pen.restore();
}
