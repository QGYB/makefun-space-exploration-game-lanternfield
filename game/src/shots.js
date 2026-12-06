import { driveRover } from './rover.js';
import { HOME, WORLD_HEIGHT, WORLD_WIDTH } from './terrain.js';

function driveInto(state, x, y, angle, seconds) {
  const { rover, terrain } = state;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  rover.x = x - dx * 360;
  rover.y = y - dy * 360;
  rover.angle = angle;
  const start = { x: rover.x, y: rover.y };
  for (let i = 0; i < seconds * 60; i++) driveRover(rover, terrain, dx, dy, 1 / 60);
  const correctionX = x - rover.x, correctionY = y - rover.y;
  for (const point of [start, ...rover.trail]) {
    point.x += correctionX;
    point.y += correctionY;
    state.fog.reveal(point.x, point.y, 135);
  }
  rover.x = x;
  rover.y = y;
  state.camera.x = x;
  state.camera.y = y;
}

function sweep(state, seconds) {
  state.scanner.fire(state.rover);
  for (let left = seconds; left > 0; left -= 1 / 60) {
    state.scanner.step(Math.min(1 / 60, left), state.fog, state.sites, state.discover);
  }
}

function chartSurvey(state) {
  for (let y = 250; y < WORLD_HEIGHT; y += 240) for (let x = 250; x < WORLD_WIDTH; x += 240) {
    const drift = Math.sin(x / 720 + y / 530) * 100;
    if (Math.sin(x / 855) + Math.cos(y / 545) + Math.cos((x - y) / 729) < -0.88) continue;
    state.fog.reveal(x + drift, y, 195);
  }
  state.sites.forEach(site => {
    site.found = true;
    state.fog.reveal(site.x, site.y, 245);
  });
  state.station.cores = 4;
  state.chart = true;
  state.target = HOME;
  state.report('All four relay cores installed at Wick Station.');
  state.report('Sector survey archived. Select any chart marker to plot a trace.');
}

export function stageShot(name, state) {
  const { rover, fog, sites } = state;
  if (!['cover', 'dunes', 'discovery', 'overview'].includes(name)) return false;
  state.clock = 156;
  if (name === 'cover') {
    driveInto(state, 4910, 3260, -0.29, 2.6);
    state.camera.y = 3210;
    for (let y = 2910; y < 3640; y += 170) for (let x = 4350; x < 5500; x += 145) fog.reveal(x, y, 167);
    for (const site of sites.slice(0, 12)) site.found = true;
    rover.battery = 66;
    rover.cargo = 8;
    state.station.cores = 1;
    state.target = sites[5];
    state.report('Serein Array logged. The three dishes are aligned on the Needle.');
    state.report('TRACE LOCKED  ·  Needle of Venn ahead of the scan front.');
    sweep(state, 0.65);
  } else if (name === 'dunes') {
    driveInto(state, 6175, 3665, -0.42, 3.5);
    fog.reveal(6210, 3640, 470);
    fog.reveal(5950, 3660, 305);
    fog.reveal(6620, 3470, 275);
    sites[12].found = true;
    state.target = sites[15];
    rover.battery = 48;
    rover.cargo = 5;
    state.station.cores = 1;
    state.report('Copperwake Mast logged. Survey stakes lead across the saddle.');
    state.report('Mirage Relay traced east. Soft sand is drawing extra power.');
    sweep(state, 0.52);
  } else if (name === 'discovery') {
    driveInto(state, 4785, 3050, -0.8, 2.2);
    fog.reveal(4790, 3020, 480);
    fog.reveal(5030, 3300, 265);
    for (const site of [sites[0], sites[2], sites[3], sites[7], sites[9]]) site.found = true;
    rover.battery = 83;
    rover.cargo = 4;
    state.report('Recorder recovered from Harrow Lander. Northern trace acquired.');
    sweep(state, 0.62);
  } else {
    chartSurvey(state);
  }
  return true;
}
