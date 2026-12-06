import { reveal, COLS, ROWS, CELL } from './fog.js';
import { field } from './terrain.js';
import { SITES } from './sites.js';
import { record } from './log.js';

export function stage(state, name) {
  if (!['cover', 'dunes', 'discovery', 'overview'].includes(name)) return false;
  const rover = state.rover;
  const dune = name === 'dunes';
  const discovery = name === 'discovery';
  const last = name === 'overview';
  Object.assign(rover, {
    x: dune ? 7320 : discovery ? 4880 : 4740,
    y: dune ? 3155 : discovery ? 3200 : 3220,
    angle: dune ? -0.45 : -0.24,
    power: last ? 100 : dune ? 49 : 73,
  });
  for (let i = 34; i > 1; i--) {
    const x = rover.x - i * 10;
    const y = rover.y + i * 2 + Math.sin(i / 9) * 32;
    rover.trail.push([x, y, -0.22 - Math.cos(i / 9) * 0.25]);
    reveal(state.fog, x, y, 145);
  }
  for (const site of SITES.slice(0, last ? 22 : dune ? 17 : 12)) {
    state.found.add(site.id);
    reveal(state.fog, site.x, site.y, 132);
  }
  reveal(state.fog, rover.x, rover.y, dune ? 355 : 278);
  state.samples = last ? 0 : dune ? 3 : 7;
  state.bank = last ? 14 : 4;
  state.cores = last ? 4 : dune ? 2 : 0;
  state.trace = last ? null : dune ? 19 : 1;
  state.wave = { x: rover.x, y: rover.y, age: 0.69, max: dune ? 260 : 330 };
  state.card = discovery ? SITES[0] : null;
  if (last) {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (field(col * CELL, row * CELL, 560, state.seed) > 0.25) state.fog[row * COLS + col] = 1;
      }
    }
    state.overview = true;
    state.linked = true;
    record(state, 'Wick Station', 'Field samples banked. Station has full power.');
    record(state, 'Iona relay linked', 'All four cores online. The surface crew made it home.');
  } else {
    record(state, 'Wick Station', 'Survey route recorded in the field log.');
    const site = SITES[dune ? 16 : 0];
    record(state, site.name, site.story, site.next);
  }
  return true;
}
