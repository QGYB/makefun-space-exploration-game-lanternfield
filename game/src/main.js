import { makeTerrain, HOME } from './terrain.js';
import { makeChunks } from './chunks.js';
import { makeRover, driveRover, drawTrail, drawRover } from './rover.js';
import { makeFog } from './fog.js';
import { cutHeadlamp, drawHeadlamp } from './lamp.js';
import { makeScanner } from './scanner.js';
import { drawSites, drawTrace, makeSites } from './sites.js';
import { buyUpgrade, CORE_GOAL, dockRover, DOCK_RADIUS, drawBase, makeStation, rangeToBase } from './base.js';
import { makeSectorMap, pickChartTarget } from './minimap.js';
import { byId, makeHud } from './hud.js';
import { makeLog } from './log.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = byId('surface');
const ctx = canvas.getContext('2d');
const keys = new Set();
const audio = makeAudio();
const buttons = Object.fromEntries(['map', 'pulse', 'dock', 'lens', 'wheels', 'dismiss', 'sound', 'resume'].map(key => [key, byId(key)]));
const hud = makeHud(buttons);
const params = new URLSearchParams(location.search);
const terrain = makeTerrain(Number(params.get('seed') ?? 73) | 0);
const drawChunks = makeChunks(terrain);
const sites = makeSites();
const rover = Object.assign(makeRover(), { cores: 0, lens: false });
const fog = makeFog();
const sectorMap = makeSectorMap(terrain, fog, byId('minimap'));
const scanner = makeScanner();
const station = makeStation();
const writeLog = makeLog(byId('entries'), byId('history'));
const journal = byId('journal');
const logToggle = byId('log-toggle');
const camera = { x: rover.x, y: rover.y };
const state = {
  rover, terrain, camera, sites, fog, scanner, station,
  chart: false, card: null, target: sites[0], clock: 0, outcome: null, completed: false, low: false,
  report(message) { writeLog(message, state.clock); },
  discover,
};
let area;
let staged = false;
let previous = 0;

function discover(site) {
  site.found = true;
  rover.cargo += site.samples;
  rover.cores += site.core;
  const next = [sites[site.trace], ...sites.filter(point => point.core)].find(point => !point.found) ?? HOME;
  state.target = rover.cores + station.cores >= CORE_GOAL && rover.cores > 0 ? HOME : next;
  state.card = { site, expires: state.clock + 8 };
  hud.discovery(site, state.target);
  state.report(site.name + ' logged. ' + (site.core ? 'Relay core secured. ' : '') + 'TRACE → ' + state.target.name + '.');
  audio.discovery();
}

function pulse() {
  if (state.chart || state.outcome) return;
  if (scanner.fire(rover)) {
    audio.pulse();
  } else if (scanner.ready) {
    state.report('Insufficient charge for a scan.');
  }
}

function service() {
  if (state.chart || state.outcome) return;
  const transfer = dockRover(station, rover);
  if (!transfer) {
    state.report('Drive within ' + DOCK_RADIUS + ' m of Wick Station to dock.');
    return;
  }
  state.card = null;
  state.low = false;
  audio.dock();
  state.report('Recharged at Wick Station. ' + transfer.cargo + ' samples banked' + (transfer.cores ? ' and ' + transfer.cores + ' relay cores installed.' : '.'));
  if (station.cores >= CORE_GOAL && !state.completed) {
    state.completed = true;
    endMission('complete');
  } else if (state.target === HOME) {
    state.target = sites.find(site => !site.found && site.core) ?? sites.find(site => !site.found) ?? HOME;
  }
}

function upgrade(key) {
  if (state.chart || state.outcome || !buyUpgrade(key, station, rover)) return;
  state.report(key === 'lens' ? 'Deep scanner fitted. Pulse range expanded to 540 m.' : 'Dune treads fitted. Improved speed on sand and crater rims.');
  audio.dock();
}

function endMission(outcome) {
  state.outcome = outcome;
  hud.finish(outcome);
}

function resume() {
  if (state.outcome === 'tow') {
    const lost = new Set(rover.unbanked ?? []);
    for (const site of lost) site.found = false;
    rover.unbanked = [];
    Object.assign(rover, { x: HOME.x, y: HOME.y, vx: 0, vy: 0, battery: 100, cores: 0, cargo: 0, trail: [], mark: null });
    Object.assign(camera, HOME);
    state.low = false;
    state.target = [...lost][0] ?? sites.find(site => !site.found) ?? HOME;
    state.report('Rover recovered. Lost samples can be scanned again.');
  }
  state.outcome = null;
}

function updateWorld(dt) {
  if (state.chart || state.outcome) return;
  state.clock += dt;
  const dx = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
  const dy = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
  driveRover(rover, terrain, dx, dy, dt);
  camera.x += (rover.x + rover.vx * 0.28 - camera.x) * dt * 5;
  camera.y += (rover.y + rover.vy * 0.28 - camera.y) * dt * 5;
  fog.reveal(rover.x, rover.y, 95);
  scanner.step(dt, fog, sites, site => {
    (rover.unbanked ??= []).push(site);
    discover(site);
  });
  if (state.card && state.card.expires <= state.clock) state.card = null;
  if (rover.battery < 25 && !state.low) {
    state.low = true;
    audio.warning();
    state.report('BATTERY BELOW 25%. Check the route back to Wick Station.');
  }
  if (rover.battery === 0) {
    if (rangeToBase(rover) <= DOCK_RADIUS) service();
    else endMission('tow');
  }
}

function drawGround(width, height) {
  const view = { x: camera.x - width / 2, y: camera.y - height / 2 };
  ctx.fillStyle = '#090e17';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(-view.x, -view.y);
  drawChunks(ctx, view, width, height);
  drawTrail(ctx, rover);
  drawSites(ctx, sites, view, width, height, state.clock, false, null);
  fog.draw(ctx, view, width, height, mask => cutHeadlamp(mask, rover, view));
  drawHeadlamp(ctx, rover);
  drawBase(ctx, rangeToBase(rover) <= DOCK_RADIUS && !staged, state.clock);
  drawSites(ctx, sites.filter(site => site.found || site === state.target), view, width, height, state.clock, true, state.target);
  scanner.draw(ctx);
  drawTrace(ctx, rover, state.target, view, width, height);
  drawRover(ctx, rover);
  ctx.restore();
  sectorMap.drawMini(rover, sites, state.target);
}

function render() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  if (state.chart) area = sectorMap.drawChart(ctx, width, height, rover, sites, state.target);
  else drawGround(width, height);
  hud.update(state);
  canvas.dataset.ready = 'true';
}

const actions = {
  map() { state.chart = !state.chart; },
  pulse,
  dock: service,
  lens() { upgrade('lens'); },
  wheels() { upgrade('treads'); },
  dismiss() { state.card = null; },
  sound() {
    const muted = audio.toggle();
    buttons.sound.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
    buttons.sound.setAttribute('aria-pressed', String(muted));
    if (!muted) audio.unlock();
  },
  resume,
};

for (const [name, button] of Object.entries(buttons)) {
  button.addEventListener('click', () => {
    if (!staged && name !== 'sound') audio.unlock();
    actions[name]();
    button.blur();
    if (staged) render();
  });
}

function toggleJournal() {
  journal.hidden = !journal.hidden;
  logToggle.setAttribute('aria-expanded', String(!journal.hidden));
}
logToggle.addEventListener('click', () => {
  toggleJournal();
  logToggle.blur();
});

const command = { Space: 'pulse', KeyE: 'dock', KeyM: 'map', Digit1: 'lens', Digit2: 'wheels' };
const driving = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
addEventListener('keydown', event => {
  if (!command[event.code] && !driving.has(event.code) && !['Escape', 'KeyL'].includes(event.code)) return;
  if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (staged) return;
  audio.unlock();
  if (driving.has(event.code)) keys.add(event.code);
  if (event.repeat) return;
  if (event.code === 'Escape') {
    if (state.chart) state.chart = false;
    else if (!journal.hidden) toggleJournal();
    else actions.dismiss();
  } else if (event.code === 'KeyL') toggleJournal();
  else if (command[event.code]) actions[command[event.code]]();
});
addEventListener('keyup', event => keys.delete(event.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('click', event => {
  if (!state.chart || staged) return;
  const target = pickChartTarget(area, event.offsetX, event.offsetY, state.target, sites);
  if (target) {
    state.target = target;
    state.chart = false;
    state.report('TRACE LOCKED  ·  ' + target.name + '.');
  }
});

fog.reveal(HOME.x, HOME.y, 245);
state.report('Mission: recover four relay cores and bring them to Wick Station.');
state.report('First trace: Harrow Lander. Drive toward it and pulse to recover the recorder.');
staged = stageShot(params.get('shot'), state);

if (staged) {
  render();
  addEventListener('resize', render);
} else {
  function frame(now) {
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    updateWorld(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
