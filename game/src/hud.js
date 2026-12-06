import { biome, LAND } from './terrain.js';
import { rangeToWick } from './base.js';
import { SITES, STATION } from './sites.js';

const hud = document.querySelector('#telemetry');
const nav = document.querySelector('#navigation');
const dockButton = document.querySelector('#dock');
const right = document.querySelector('#workshop');

export function waypoint(state) {
  if (state.trace === null || state.cores === 4 && !state.linked) return STATION;
  return SITES[state.trace];
}

export function refreshHUD(state) {
  const power = Math.ceil(state.rover.power);
  const distance = Math.round(rangeToWick(state.rover));
  hud.children[0].querySelector('b').textContent = power + '%';
  hud.children[0].style.setProperty('--charge', power + '%');
  hud.children[0].classList.toggle('low', power < 25);
  hud.children[1].querySelector('b').textContent = state.samples + ' / ' + state.bank;
  hud.children[2].querySelector('b').textContent = distance + ' m';
  hud.children[3].querySelector('b').textContent = state.cores + ' / 4';
  const target = waypoint(state);
  const dx = target.x - state.rover.x;
  const dy = target.y - state.rover.y;
  const bearing = Math.round((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360);
  nav.querySelector('small').textContent = LAND[biome(state.rover.x, state.rover.y, state.seed)].name;
  nav.querySelector('strong').textContent = target.name;
  nav.querySelector('span').textContent = Math.round(Math.hypot(dx, dy)) + ' m  /  ' + bearing + '°';
  nav.querySelector('i').style.transform = 'rotate(' + bearing + 'deg)';
  right.hidden = distance > 76 || state.overview;
  dockButton.textContent = 'E  Dock & recharge';
  document.querySelector('#upgradeScan').disabled = state.scanner;
  document.querySelector('#upgradeTreads').disabled = state.treads;
  document.querySelector('#tow').hidden = power > 0;
}
