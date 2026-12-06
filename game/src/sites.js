import { grain } from './terrain.js';

const SURVEY = [
  ['Harrow Lander', 'lander', 4945, 3174, 2, 0, 1, 'Its descent tanks are cold. The flight recorder logged a second landing signal due north.'],
  ['Oriel Crown', 'monolith', 4910, 2920, 2, 0, 2, 'Eight basalt pillars surround a ninth seat. Someone wired the empty seat into the old relay network.'],
  ['Paleglass Mouth', 'cave', 4600, 2930, 3, 0, 13, 'Blue ice has preserved a spool of cable. Survey marks continue into the far reaches of the ice sheet.'],
  ['Siltlock Hatch', 'hatch', 4595, 3190, 2, 0, 4, 'The hatch hinges still turn. A repair ledger names a buried weather station at the fault line.'],
  ['Emberwell Vents', 'geyser', 5140, 3475, 2, 0, 14, 'The vents beat in pairs. Pressure pulses show up on the same frequency as a southern relay.'],
  ['Needle of Venn', 'spire', 5325, 3140, 2, 0, 15, 'Its amber tip flashes the coordinates of a failed relay beyond the dunes.'],
  ['Kettle Impact', 'crater', 4405, 3350, 3, 0, 16, 'The meteorite punched through an insulated vault. Its remaining label points west.'],
  ['Dross Drill', 'drill', 5290, 2933, 2, 0, 5, 'The core barrel is full of clear glass. A line in the dust runs toward the Needle.'],
  ['Serein Array', 'array', 5145, 3288, 2, 0, 5, 'The dishes are fixed on the Needle. There was no satellite at this angle.'],
  ['Mothglass Grove', 'crystal', 4380, 3015, 3, 0, 6, 'When the scan sweeps the grove, every branch answers at a slightly different frequency.'],
  ['Pilgrim Wreck', 'wreck', 4690, 3478, 2, 0, 11, 'The broken axle surrendered before the battery did. Its last trace leads west along the low ground.'],
  ['Aster Dome', 'dome', 4470, 3475, 2, 0, 16, 'A chart under the glass shows a gap in Keel Crater’s southern rim.'],
  ['Copperwake Mast', 'spire', 6200, 3500, 3, 0, 15, 'Wind has polished the mast bare. The hand-cut route marks point across a dune saddle.'],
  ['Rime Relay', 'array', 3670, 1840, 4, 1, 17, 'The capacitor still holds a charge. The alignment data points to an outpost beyond the ice.'],
  ['Cinder Relay', 'drill', 5810, 4910, 4, 1, 18, 'A ceramic sleeve kept the relay intact. Its last transmission requested a field crew from the east.'],
  ['Mirage Relay', 'dome', 6810, 3740, 4, 1, 12, 'A sand berm sheltered the relay cabinet. You recover the core without uncovering the rest of the dome.'],
  ['Keel Relay', 'crater', 2940, 3900, 4, 1, 19, 'A rover route is scratched into the cabinet door. Its safest leg follows the crater floor.'],
  ['Fallow Camp', 'lander', 1520, 1050, 3, 0, 20, 'The earliest field crew marked fuel-efficient routes across the ice on its shelter wall.'],
  ['Hesper Shelf', 'crystal', 7940, 5350, 3, 0, 21, 'Under its crust, a band of copper-bright minerals marks the path of an ancient fault.'],
  ['Low Lantern', 'hatch', 1010, 4740, 3, 0, 16, 'An emergency lantern still cycles in the vault. A pencilled note directs survivors back through Keel.'],
  ['Nacre Watch', 'cave', 7660, 1290, 3, 0, 21, 'The roof is lined with reflective strips that send a small echo back across the sector.'],
  ['Far Suture', 'geyser', 9280, 4160, 3, 0, 18, 'Survey stakes track the place where the warm crust meets a frozen dust basin.'],
];

export function makeSites() {
  return SURVEY.map(([name, kind, x, y, samples, core, trace, note], id) =>
    ({ id, name, kind, x, y, samples, core, trace, note, found: false }));
}

function polygon(ctx, points, fill, stroke = '#29272c') {
  ctx.beginPath();
  for (const point of points) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, color, angle = 0, outline = null) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.stroke();
  }
}

function strut(ctx, ax, ay, bx, by, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.lineWidth = 1.3;
}

const structures = {
  lander(ctx) {
    ctx.rotate(-0.32);
    for (const x of [-25, 25]) for (const y of [-16, 16]) {
      strut(ctx, x * 0.48, y * 0.52, x, y, '#dcd4b2', 4);
      oval(ctx, x, y, 5, 3, '#cc9a55');
    }
    polygon(ctx, [[-15,-12], [15,-13], [22,-4], [13,12], [-14,14], [-20,4]], '#cca879');
    polygon(ctx, [[-13,-10], [10,-11], [17,-4], [5,4], [-14,1]], '#f2e6bf');
    polygon(ctx, [[-4,-4], [8,-5], [12,-1], [7,4], [-4,3]], '#426770');
    ctx.fillStyle = '#d96846';
    ctx.fillRect(-19, -5, 7, 10);
    strut(ctx, 16, 9, 33, 17, '#e2995c');
    strut(ctx, -8, -13, -23, -28, '#ccc2a1');
  },
  monolith(ctx) {
    for (let i = 0; i < 9; i++) {
      const angle = i / 9 * Math.PI * 2;
      const x = Math.cos(angle) * 28, y = Math.sin(angle) * 21;
      polygon(ctx, [[x-3,y+5], [x-4,y-9], [x+1,y-15], [x+5,y-10], [x+4,y+5]], '#c2a89c');
      strut(ctx, x + 2, y - 9, x + 2, y + 3, '#695662');
    }
    oval(ctx, 0, 0, 9, 6, '#25363c', 0, '#dac3a9');
    oval(ctx, 0, 0, 3, 2, '#ffcf7c');
  },
  cave(ctx) {
    polygon(ctx, [[-36,9], [-25,-9], [-12,-20], [8,-25], [30,-10], [39,7], [21,15], [-15,18]], '#9fced1');
    polygon(ctx, [[-25,10], [-16,-4], [-1,-10], [15,-13], [28,-3], [32,7], [13,11], [-6,17]], '#192b37', '#cbf4ec');
    for (const x of [-20,-10,5,18,29]) strut(ctx, x, -5 - (x % 7), x - 5, 8, '#78bec3');
  },
  hatch(ctx) {
    ctx.rotate(0.38);
    polygon(ctx, [[-24,-20],[23,-20],[32,-11],[32,15],[20,23],[-24,22],[-32,11],[-32,-11]], '#756667', '#cbaa8c');
    ctx.fillStyle = '#323c40';
    ctx.fillRect(-19, -13, 38, 25);
    ctx.strokeStyle = '#e8bd77';
    ctx.strokeRect(-19, -13, 38, 25);
    for (const x of [-15,-8,-1,6,13]) strut(ctx, x, -11, x, 9, '#7e8d85');
    oval(ctx, 16, -11, 4, 3, '#9ef2d1');
  },
  geyser(ctx, time) {
    for (const [i, x, y, size] of [[0,-20,2,10],[1,3,-9,14],[2,23,13,9]]) {
      oval(ctx, x, y, size, size * 0.66, '#6d4c54', -0.25, '#d99672');
      oval(ctx, x, y, size * 0.5, size * 0.26, '#ffe0a0');
      for (let j = 1; j <= 6; j++) {
        const s = j * 0.19 + 0.075 * Math.sin(time * 2 + i + j);
        oval(ctx, x + s * 16, y - s * 35, 2 + s * 11, 3 + s * 6, 'rgba(232,204,189,0.18)', -0.3);
      }
    }
  },
  spire(ctx) {
    polygon(ctx, [[-17,11],[0,-15],[19,10],[12,17],[-12,17]], '#88746d', '#c9a288');
    polygon(ctx, [[-7,10],[1,-39],[6,10]], '#dbc6a3');
    strut(ctx, 1, -26, 14, -20, '#dfb879');
    strut(ctx, 0, -15, -12, -8, '#dfb879');
    oval(ctx, 1, -39, 5, 4, '#ffd681');
    oval(ctx, 1, -39, 9, 8, '#ffc17648');
  },
  crater(ctx) {
    oval(ctx, 0, 0, 36, 27, '#6e5662', -0.2, '#b69996');
    oval(ctx, 0, 0, 28, 20, '#2e2a35', -0.2);
    oval(ctx, 4, 5, 16, 9, '#423a40', -0.2);
    ctx.fillStyle = '#ddb36d';
    ctx.fillRect(-9, -9, 16, 14);
    ctx.fillStyle = '#4a5250';
    ctx.fillRect(-4, -8, 6, 12);
    for (const x of [-25, -18, 14, 24]) oval(ctx, x, x * 0.34 + 4, 3, 2, '#ae8a7d');
  },
  drill(ctx) {
    ctx.rotate(-0.23);
    ctx.fillStyle = '#34333c';
    ctx.fillRect(-29, -16, 58, 32);
    for (const x of [-23, 23]) {
      strut(ctx, x, -14, x, 16, '#a98463', 7);
      strut(ctx, x, -12, 0, -34, '#e5b978', 3);
      strut(ctx, x, 12, 0, -23, '#a4a69a', 3);
    }
    strut(ctx, 0, -34, 0, 13, '#d9ceae', 5);
    for (const y of [-14, -6, 2, 10]) strut(ctx, -4, y, 5, y - 3, '#8b694f');
  },
  array(ctx) {
    for (const [x, y] of [[-18,-8],[16,-13],[4,15]]) {
      oval(ctx, x + 3, y + 5, 13, 9, '#263a3f', -0.45, '#9dafa5');
      oval(ctx, x, y, 14, 10, '#b6c9bb', -0.45, '#e2d8b1');
      oval(ctx, x + 2, y - 1, 10, 6, '#56777c', -0.45);
      strut(ctx, x - 3, y + 3, x + 8, y - 7, '#e9d9a6');
    }
  },
  crystal(ctx) {
    for (let i = 0; i < 10; i++) {
      const x = grain(i, 3, 39) * 62 - 31;
      const y = grain(i, 7, 83) * 35 - 10;
      const h = 8 + grain(i, 1, 99) * 25;
      polygon(ctx, [[x-4,y],[x-7,y-h*0.65],[x+1,y-h],[x+7,y-h*0.63],[x+6,y]], '#65b8b0', '#263f4d');
      polygon(ctx, [[x-4,y],[x-7,y-h*0.65],[x+1,y-h],[x+1,y]], '#b0ebcf', '#82cfbd');
    }
  },
  wreck(ctx) {
    ctx.rotate(-0.55);
    for (const x of [-22, 14]) for (const y of [-11, 11]) oval(ctx, x, y, 8, 5, '#26262b', 0, '#a48271');
    polygon(ctx, [[-25,-6], [-10,-13], [1,-10], [8,8], [-16,10], [-23,6]], '#b78c6f');
    polygon(ctx, [[10,-9],[22,-5],[29,8],[17,9],[13,1]], '#d6b28c');
    for (const y of [-4, 2, 6]) strut(ctx, 0, y, 13, y + 4, '#dd985b');
  },
  dome(ctx) {
    oval(ctx, 0, 0, 33, 26, '#26333f', -0.1, '#c1c4aa');
    oval(ctx, -3, -4, 27, 20, '#9db7b7', -0.1, '#e0e5cb');
    oval(ctx, -1, -5, 20, 14, '#587880', -0.1);
    polygon(ctx, [[-15,9], [-7,-22], [2,-23], [-3,14]], '#293c48', '#c6d8ca');
    oval(ctx, 16, -5, 6, 3, '#f7cb84');
  },
};

export function drawSites(ctx, sites, view, width, height, time, labels, selected) {
  for (const site of sites) {
    const { x, y } = site;
    if (x < view.x - 65 || y < view.y - 65 || x > view.x + width + 65 || y > view.y + height + 65) continue;
    if (labels && (x < view.x + 84 || x > view.x + width - 84 || y + 53 > view.y + height - 66)) continue;
    ctx.save();
    ctx.translate(x, y);
    if (!labels) {
      oval(ctx, 6, 9, 38, 23, '#0b10177a', -0.17);
      ctx.lineWidth = 1.3;
      structures[site.kind](ctx, time);
    }
    if (labels && (site.found || selected === site)) {
      const name = site.name.toUpperCase();
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      const labelWidth = ctx.measureText(name).width + 16;
      ctx.fillStyle = '#11191edb';
      ctx.fillRect(-labelWidth / 2, 33, labelWidth, 20);
      ctx.fillStyle = selected === site ? '#ffd395' : '#e1eee0';
      ctx.fillText(name, 0, 47);
    }
    ctx.restore();
  }
}

export function drawTrace(ctx, rover, target, view, width, height) {
  if (!target) return;
  const angle = Math.atan2(target.y - rover.y, target.x - rover.x);
  const x = Math.max(view.x + 46, Math.min(view.x + width - 46, rover.x + Math.cos(angle) * 80));
  const y = Math.max(view.y + 98, Math.min(view.y + height - 110, rover.y + Math.sin(angle) * 80));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  polygon(ctx, [[7,0],[-6,-5],[-3,0],[-6,5]], '#ffd095', '#45362b');
  ctx.restore();
}
