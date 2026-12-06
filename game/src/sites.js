export const STATION = { name: 'Wick Station', x: 4630, y: 3290, kind: 'station' };

const entries = [
  [4818, 3290, 'Peregrine Wreck', 'wreck', 'Its flight recorder holds a launch time thirteen minutes after impact.', 1],
  [5055, 3150, 'Choir Stones', 'stones', 'When the array warms, every standing stone hums the same note.', 13],
  [4490, 3050, 'Mirror Well', 'well', 'The reflections lag several seconds behind the rover lamps.', 2],
  [4770, 2980, 'Blue Spires', 'ice', 'A copper cable vanishes into the bases of the spires.', 14],
  [5120, 3410, 'Buried Hatch', 'well', 'Someone soldered a constellation into the access plate.', 5],
  [5090, 2960, 'Survey Mast', 'mast', 'Its antenna still tracks a transmitter below the horizon.', 6],
  [4440, 3425, 'Morrow Tanks', 'wreck', 'The tanks are full of finely ground glass.', 7],
  [4860, 3455, 'Static Garden', 'stones', 'Metallic threads grow toward the radio noise.', 8],
  [4320, 3180, 'Lantern Cairn', 'mast', 'A pale beacon marks the original route into the ice.', 9],
  [5300, 3460, 'Signal Hollow', 'well', 'A coil records the tides of the moon’s magnetosphere.', 10],
  [4920, 3090, 'Frost Engine', 'ice', 'The cylinders turn when no one is listening.', 11],
  [4610, 3450, 'Thread Vault', 'stones', 'The vault preserves the maps of six uncrewed expeditions.', 12],
  [3930, 2690, 'Aurora Anchor', 'relay', 'Core recovered. It buffered a call sign from a ship named Iona.', 15],
  [5920, 3270, 'Saffron Comet', 'wreck', 'A shuttle rests on its side, filled with windblown copper sand.', 14],
  [6250, 3060, 'Copper Repeater', 'relay', 'Core recovered. Iona was outbound when the station went dark.', 16],
  [3520, 2110, 'Vesper Shelf', 'ice', 'Air bubbles lie in neat rows under the shelf.', 17],
  [7200, 3260, 'Wax Dunes', 'stones', 'The dunes preserve bootprints beneath the wind crust.', 19],
  [4100, 4480, 'Ember Harp', 'relay', 'Core recovered. Iona left with every member of the surface crew.', 18],
  [3030, 3640, 'Westward Array', 'mast', 'An acoustic recording follows the footsteps of the last watch.', 0],
  [7440, 4670, 'Ash Observatory', 'well', 'The lenses are set to watch the shadow of the crater rim.', 21],
  [6170, 4260, 'Night Meridian', 'relay', 'Core recovered. The message waiting at Wick was addressed to whoever came next.', 12],
  [7190, 5200, 'Far Lantern', 'mast', 'The light was left on for Iona’s return.', 20],
];

export const SITES = entries.map(([x, y, name, kind, story, next], id) => ({ id, x, y, name, kind, story, next }));
export const accent = { station: '#f4cf86', wreck: '#e7ad81', stones: '#d9bdff', well: '#9ddadf', ice: '#aefff2', mast: '#ffc97f', relay: '#ffd276' };

function polygon(pen, points, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(...points[0]);
  for (const point of points.slice(1)) pen.lineTo(...point);
  pen.closePath();
  pen.fill();
}

export function drawSite(pen, site, known, traced) {
  const color = accent[site.kind];
  pen.save();
  pen.translate(site.x, site.y);
  pen.fillStyle = '#090f1a91';
  pen.beginPath();
  pen.ellipse(8, 10, 38, 15, -0.15, 0, 2 * Math.PI);
  pen.fill();
  if (site.kind === 'wreck') {
    polygon(pen, [[-34,-10],[-10,-17],[28,-9],[36,1],[17,10],[-28,10]], color);
    polygon(pen, [[-22,0],[10,-18],[20,-13],[8,12],[-13,20]], '#676276');
    polygon(pen, [[10,-6],[25,-5],[31,0],[14,4]], '#1d313c');
  } else if (site.kind === 'ice' || site.kind === 'stones') {
    for (const [x, y, tall] of [[-22,3,26],[2,-6,42],[22,6,28],[-6,11,19]]) {
      polygon(pen, [[x-9,y],[x-8,y-tall+8],[x+1,y-tall],[x+8,y-4],[x+4,y+5]], color);
      polygon(pen, [[x+1,y-tall],[x+8,y-4],[x+4,y+5],[x,y+1]], '#445671');
    }
  } else if (site.kind === 'well') {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(0, -2, 26, 15, 0.14, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = '#182737';
    pen.beginPath();
    pen.ellipse(0, -3, 19, 9, 0.14, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = '#c7f1e5';
    pen.fillRect(-8, -5, 18, 2);
  } else {
    pen.fillStyle = '#25333f';
    pen.fillRect(-24, -13, 48, 27);
    pen.strokeStyle = color;
    pen.strokeRect(-24, -13, 48, 27);
    polygon(pen, [[-17,7],[-7,-33],[6,-33],[17,7]], '#64798a');
    polygon(pen, [[-7,-33],[6,-33],[13,-24],[-16,-24]], color);
    pen.fillStyle = color;
    pen.shadowColor = color;
    pen.shadowBlur = 18;
    pen.fillRect(-4, -41, 8, 10);
    pen.shadowBlur = 0;
  }
  if (known || traced) {
    pen.font = '600 13px system-ui';
    pen.textAlign = 'center';
    const label = known ? site.name : 'TRACE  /  ' + site.name;
    const width = pen.measureText(label).width + 16;
    pen.fillStyle = '#101824ed';
    pen.fillRect(-width / 2, 23, width, 22);
    pen.fillStyle = color;
    pen.fillText(label, 0, 38);
  }
  pen.restore();
}
