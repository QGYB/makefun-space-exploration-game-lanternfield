import { STATION } from './sites.js';

export const rangeToWick = rover => Math.hypot(rover.x - STATION.x, rover.y - STATION.y);

export function dock(state, report) {
  if (rangeToWick(state.rover) > 76) {
    report('Wick Station', 'Move within the docking ring to recharge.');
    return;
  }
  const delivery = state.samples;
  state.bank += delivery;
  state.samples = 0;
  state.rover.power = 100;
  report('Wick Station', delivery ? 'Battery full · ' + delivery + ' samples banked.' : 'Battery full · docking complete.');
  if (state.cores === 4 && !state.linked) {
    state.linked = true;
    state.card = {
      name: 'Transmission from Iona',
      kind: 'relay',
      story: '“Everyone made it off the surface. We left the lamps on so somebody would come looking. If you can hear this, Wick is yours now.”',
    };
    report('Iona relay linked', 'All four cores online. The surface crew made it home.');
  }
}

export function outfit(state, item, report) {
  const price = item === 'scanner' ? 3 : 5;
  if (state[item]) return;
  if (rangeToWick(state.rover) > 76 || state.bank < price) {
    report('Wick workshop', 'Dock with ' + price + ' banked samples to install this upgrade.');
    return;
  }
  state.bank -= price;
  state[item] = true;
  report('Wick workshop', item === 'scanner' ? 'Long-range scanner installed.' : 'All-terrain treads installed.');
}

export function recovery(state, report) {
  if (state.rover.power > 0) return;
  Object.assign(state.rover, { x: STATION.x, y: STATION.y, vx: 0, vy: 0, power: 55, trail: [] });
  state.samples = 0;
  report('Wick recovery', 'Rover towed home with 55% charge. Cargo lost in transit.');
}
