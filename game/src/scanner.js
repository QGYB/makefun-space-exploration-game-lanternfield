export const SCAN_COST = 2.8;
const SWEEP_SECONDS = 0.9;
const COOLDOWN = 1.45;

export function makeScanner() {
  let pulse;
  let cooldown = 0;
  return {
    get ready() { return cooldown === 0; },
    fire(rover) {
      if (cooldown > 0 || rover.battery <= SCAN_COST) return false;
      rover.battery -= SCAN_COST;
      pulse = { x: rover.x, y: rover.y, size: rover.lens ? 540 : 350, radius: 0, age: 0, found: false };
      cooldown = COOLDOWN;
      return true;
    },
    step(dt, fog, sites, onDiscovery) {
      cooldown = Math.max(0, cooldown - dt);
      if (!pulse) return;
      pulse.age += dt;
      pulse.radius = pulse.size * Math.min(1, pulse.age / SWEEP_SECONDS);
      if (pulse.age <= SWEEP_SECONDS + dt) {
        fog.reveal(pulse.x, pulse.y, pulse.radius);
        const hit = sites.filter(site => !site.found && Math.hypot(site.x - pulse.x, site.y - pulse.y) <= pulse.radius)
          .sort((a, b) => Math.hypot(a.x - pulse.x, a.y - pulse.y) - Math.hypot(b.x - pulse.x, b.y - pulse.y))[0];
        if (hit && !pulse.found) {
          pulse.found = true;
          onDiscovery(hit);
        }
      }
      if (pulse.age > SWEEP_SECONDS + 0.55) pulse = null;
    },
    draw(ctx) {
      if (!pulse) return;
      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, pulse.age - SWEEP_SECONDS) / 0.55;
      ctx.strokeStyle = '#a8f6e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#a8f6e159';
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, Math.max(1, pulse.radius - 9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
  };
}
