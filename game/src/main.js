import { WIDTH, HEIGHT } from './terrain.js';
import { tileRenderer } from './chunks.js';
import { drive, drawRover, drawTracks } from './rover.js';
import { CELL, COLS, createSurvey, drawFog, reveal } from './fog.js';
import { drawLamp } from './lamp.js';
import { pulse, advanceScan, drawScan } from './scanner.js';
import { SITES, STATION, drawSite } from './sites.js';
import { dock, outfit, recovery } from './base.js';
import { mapRenderer } from './minimap.js';
import { refreshHUD, waypoint } from './hud.js';
import { record, refreshLog } from './log.js';
import { tone } from './audio.js';
import { stage } from './shots.js';

const screen = document.querySelector('#surface');
const pen = screen.getContext('2d', { alpha: false });
const mini = document.querySelector('#mini canvas').getContext('2d');
const params = new URLSearchParams(location.search);
const state = {
  seed: Number(params.get('seed')) || 219,
  rover: { x: STATION.x, y: STATION.y, angle: 0, vx: 0, vy: 0, power: 100, trail: [], trackGap: 0 },
  fog: createSurvey(), found: new Set(), messages: [], samples: 0, bank: 0,
  cores: 0, linked: false, trace: 0, scanner: false, treads: false, overview: false,
};
const keys = new Set();
const tiles = tileRenderer(state.seed);
const map = mapRenderer(state.seed);
const report = (name, line, target) => record(state, name, line, target);
const choose = id => { state.trace = id; };
const fixed = stage(state, params.get('shot'));
if (!fixed) {
  reveal(state.fog, STATION.x, STATION.y, 180);
  report('Wick Station', 'Find four relay cores and bring them home. Drive east toward the wreck, then pulse the scanner.', 0);
}

function discover(site) {
  state.found.add(site.id);
  state.samples++;
  if (site.kind === 'relay') state.cores++;
  state.card = site;
  if (state.trace === site.id) choose(site.next);
  report(site.name, site.story, site.next);
}

function toggleMap() {
  state.overview = !state.overview;
  document.querySelector('#chart').textContent = state.overview ? 'M  Surface' : 'M  Sector map';
}

window.addEventListener('keydown', event => {
  if (['BUTTON', 'INPUT'].includes(event.target.tagName) && event.code === 'Space') return;
  if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
  keys.add(event.code);
  if (event.repeat || fixed) return;
  switch (event.code) {
    case 'Space':
      if (!state.overview && pulse(state)) tone('scan');
      break;
    case 'KeyE': dock(state, report); break;
    case 'KeyM': toggleMap(); break;
    case 'KeyR': recovery(state, report); break;
    case 'Escape': state.card = null; break;
  }
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear());
document.querySelector('#dock').onclick = () => { dock(state, report); tone('dock'); };
document.querySelector('#home').onclick = () => choose(null);
document.querySelector('#chart').onclick = toggleMap;
document.querySelector('#tow').onclick = () => recovery(state, report);
document.querySelector('#upgradeScan').onclick = () => outfit(state, 'scanner', report);
document.querySelector('#upgradeTreads').onclick = () => outfit(state, 'treads', report);
document.querySelector('#history').onclick = event => {
  state.history = !state.history;
  state.logDirty = true;
  event.target.textContent = state.history ? 'Close archive' : 'View archive';
  document.querySelector('footer').classList.toggle('expanded', state.history);
};

function surface(width, height) {
  const rover = state.rover;
  const left = Math.min(Math.max(rover.x - width * 0.46, 0), Math.max(0, WIDTH - width));
  const top = Math.min(Math.max(rover.y - height * 0.49, 0), Math.max(0, HEIGHT - height));
  pen.save();
  pen.translate(-left, -top);
  tiles(pen, left, top, width, height);
  drawTracks(pen, rover.trail);
  drawFog(pen, state.fog, left, top, width, height);
  drawLamp(pen, rover);
  pen.strokeStyle = '#ffd58b85';
  pen.setLineDash([7, 8]);
  pen.beginPath();
  pen.arc(STATION.x, STATION.y, 76, 0, Math.PI * 2);
  pen.stroke();
  pen.setLineDash([]);
  drawScan(pen, state.wave);
  for (const site of [STATION, ...SITES]) {
    if (site.x < left - 80 || site.x > left + width + 80 ||
        site.y < top - 80 || site.y > top + height + 80) continue;
    const known = site === STATION || state.found.has(site.id);
    const traced = site === waypoint(state);
    const grid = Math.floor(site.y / CELL) * COLS + Math.floor(site.x / CELL);
    if (known || traced || state.fog[grid]) drawSite(pen, site, known, traced);
  }
  drawRover(pen, rover);
  pen.restore();
}

function overview(width, height) {
  pen.fillStyle = '#111b2c';
  pen.fillRect(0, 0, width, height);
  const left = Math.min(280, width * 0.24);
  const top = 156;
  const chartWidth = width - left - 48;
  const chartHeight = Math.max(110, height - top - 170);
  pen.fillStyle = '#adc2cf';
  pen.font = '12px monospace';
  pen.fillText('IONA BASIN  /  SURFACE CARTOGRAPHY', left, 108);
  pen.font = '600 30px system-ui';
  pen.fillStyle = '#f8dfae';
  pen.fillText('Sector survey', left, 140);
  map(pen, state, left, top, chartWidth, chartHeight, true);
  const coverage = Math.round(state.fog.reduce((sum, cell) => sum + cell, 0) / state.fog.length * 100);
  pen.font = '14px monospace';
  pen.fillStyle = '#c4d9de';
  pen.fillText(coverage + '% charted   /   ' + state.found.size + ' of ' + SITES.length + ' sites   /   ' + (state.linked ? 'IONA LINK ONLINE' : state.cores + ' relay cores recovered'), left, top + chartHeight + 27);
}

let previous = performance.now();
function frame(time) {
  const dt = Math.min(0.055, (time - previous) / 1000);
  previous = time;
  if (!fixed && !state.overview) {
    drive(state, keys, dt);
    reveal(state.fog, state.rover.x, state.rover.y, 109);
    advanceScan(state, dt, discover);
  }
  const width = innerWidth;
  const height = innerHeight;
  if (screen.width !== width || screen.height !== height) {
    screen.width = width;
    screen.height = height;
  }
  if (state.overview) overview(width, height);
  else surface(width, height);
  document.querySelector('#mini').hidden = state.overview;
  if (!state.overview) map(mini, state, 0, 0, 199, 130);
  refreshHUD(state);
  refreshLog(state, choose);
  document.documentElement.dataset.ready = 'true';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
