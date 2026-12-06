import { BIOMES, HOME } from './terrain.js';
import { CORE_GOAL, DOCK_RADIUS, rangeToBase } from './base.js';
import { SCAN_COST } from './scanner.js';

export const byId = id => document.getElementById(id);

export function makeHud(buttons) {
  const ui = Object.fromEntries([
    'battery', 'charge', 'cargo', 'distance', 'cores', 'terrain', 'trace', 'range', 'discovery',
    'finding', 'site-name', 'site-description', 'site-reward', 'site-trace', 'station', 'credits',
    'radar', 'route', 'actions', 'end', 'end-label', 'end-title', 'end-description', 'resume',
  ].map(key => [key, byId(key)]));
  const { map, pulse, dock, lens, wheels } = buttons;

  function update(state) {
    const { rover, terrain, station, target, chart, scanner, outcome } = state;
    const battery = Math.ceil(rover.battery), distance = Math.round(rangeToBase(rover));
    const zone = terrain.sample(rover.x, rover.y);
    ui.battery.textContent = battery + '%';
    ui.battery.parentElement.classList.toggle('low', battery <= 24);
    ui.charge.value = battery;
    ui.cargo.firstChild.data = String(rover.cargo).padStart(2, '0') + ' ';
    ui.distance.firstChild.data = distance.toLocaleString('en-US') + ' ';
    ui.cores.textContent = station.cores + ' / ' + CORE_GOAL + (rover.cores ? ' +' + rover.cores : '');
    ui.terrain.textContent = BIOMES[zone].title.toUpperCase();
    ui.trace.textContent = target?.name ?? HOME.name;
    const range = target ? Math.round(Math.hypot(target.x - rover.x, target.y - rover.y)) : distance;
    ui.range.textContent = range + ' m  ·  ' + (target === HOME ? 'RETURN TO BASE' : 'ACTIVE TRACE');
    map.setAttribute('aria-pressed', String(chart));
    ui.radar.hidden = ui.route.hidden = ui.actions.hidden = chart;
    const nearby = distance <= DOCK_RADIUS;
    dock.hidden = !nearby;
    pulse.disabled = !scanner.ready || rover.battery <= SCAN_COST || !!outcome;
    station.open &&= nearby;
    ui.station.hidden = chart || !station.open;
    ui.credits.textContent = station.credits + ' samples banked';
    lens.disabled = !!rover.lens || station.credits < 3;
    wheels.disabled = !!rover.treads || station.credits < 4;
    lens.lastElementChild.textContent = rover.lens ? 'FITTED' : '3 SMP';
    wheels.lastElementChild.textContent = rover.treads ? 'FITTED' : '4 SMP';
    ui.discovery.hidden = chart || !state.card || !!outcome;
    ui.end.hidden = !outcome || chart;
  }

  function discovery(site, next) {
    ui.finding.textContent = 'SIGNAL RECOVERED  /  ' + String(site.id + 1).padStart(2, '0');
    ui['site-name'].textContent = site.name;
    ui['site-description'].textContent = site.note;
    ui['site-reward'].textContent = '+' + site.samples + ' SAMPLES' + (site.core ? '  ·  RELAY CORE' : '');
    ui['site-trace'].textContent = 'TRACE → ' + next.name;
  }

  function finish(outcome) {
    const success = outcome === 'complete';
    ui['end-label'].textContent = success ? 'SURVEY COMPLETE' : 'EMERGENCY TOW';
    ui['end-title'].textContent = success ? 'Ordel is listening.' : 'Battery depleted.';
    ui['end-description'].textContent = success
      ? 'Four relay cores are online. The survey chart is archived at Wick Station.'
      : 'Wick Station can tow the rover home. Unbanked cargo and cores will be lost.';
    ui.resume.textContent = success ? 'CONTINUE SURVEY' : 'TOW TO WICK STATION';
  }

  return { update, discovery, finish };
}
