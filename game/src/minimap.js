import { BIOMES, HOME, noise, WORLD_WIDTH, WORLD_HEIGHT } from './terrain.js';

export function makeSectorMap(terrain, fog, canvas) {
  const preview = canvas.getContext('2d');
  const chart = document.createElement('canvas');
  chart.width = WORLD_WIDTH / 16;
  chart.height = WORLD_HEIGHT / 16;
  const paint = chart.getContext('2d');

  for (let y = 0; y < chart.height; y += 2) for (let x = 0; x < chart.width; x += 2) {
    const zone = terrain.sample(x * 16, y * 16);
    const relief = noise(x / 28, y / 28, terrain.seed + 7);
    const shade = (relief - 0.5) * 29 + (Math.sin(relief * 62) > 0.97 ? 6 : 0);
    paint.fillStyle = 'rgb(' + BIOMES[zone].color.map(channel => Math.round(channel + shade)).join(',') + ')';
    paint.fillRect(x, y, 2, 2);
  }

  function ground(ctx, x, y, width, height) {
    ctx.drawImage(chart, x, y, width, height);
    ctx.drawImage(fog.atlas, x, y, width, height);
  }

  function markers(ctx, rover, sites, target, area, labels) {
    const project = point => [area.x + point.x / WORLD_WIDTH * area.width, area.y + point.y / WORLD_HEIGHT * area.height];
    for (const point of [HOME, ...sites.filter(site => site.found || site === target), rover]) {
      const [x, y] = project(point);
      const color = point === rover ? '#ffffca' : point === HOME || point === target ? '#ffc47e' : '#a2ebd8';
      const radius = labels ? 4.7 : point === rover ? 3 : 1.65;
      ctx.fillStyle = color;
      ctx.strokeStyle = '#0c131d';
      ctx.lineWidth = labels ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      if (labels && point !== rover && (Math.hypot(point.x - HOME.x, point.y - HOME.y) > 610 || point === HOME)) {
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = x > area.x + area.width - 160 ? 'right' : 'left';
        const textX = x + (ctx.textAlign === 'right' ? -9 : 9);
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.strokeText(point.name.toUpperCase(), textX, y - 8);
        ctx.fillText(point.name.toUpperCase(), textX, y - 8);
      }
    }
  }

  function drawMini(rover, sites, target) {
    const scale = canvas.width / 3200;
    const left = Math.max(0, Math.min(WORLD_WIDTH - canvas.width / scale, rover.x - canvas.width / scale / 2));
    const top = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height / scale, rover.y - canvas.height / scale / 2));
    const area = { x: -left * scale, y: -top * scale, width: WORLD_WIDTH * scale, height: WORLD_HEIGHT * scale };
    ground(preview, area.x, area.y, area.width, area.height);
    markers(preview, rover, sites, target, area, false);
    preview.strokeStyle = '#7b969245';
    preview.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
  }

  function drawChart(ctx, width, height, rover, sites, target) {
    ctx.fillStyle = '#101720';
    ctx.fillRect(0, 0, width, height);
    const mapHeight = Math.max(80, Math.min(height - 245, (width - 100) * WORLD_HEIGHT / WORLD_WIDTH));
    const mapWidth = mapHeight * WORLD_WIDTH / WORLD_HEIGHT;
    const area = { x: (width - mapWidth) / 2, y: 140, width: mapWidth, height: mapHeight };
    ground(ctx, area.x, area.y, mapWidth, mapHeight);
    ctx.strokeStyle = '#a5c4b24c';
    ctx.lineWidth = 1;
    ctx.strokeRect(area.x, area.y, mapWidth, mapHeight);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#c9dbca';
    for (let col = 0; col < 8; col++) {
      const x = area.x + mapWidth * col / 8;
      ctx.fillText(String.fromCharCode(65 + col), x + 7, area.y + 15);
      ctx.strokeStyle = '#cce5de29';
      ctx.beginPath();
      ctx.moveTo(x, area.y);
      ctx.lineTo(x, area.y + mapHeight);
      ctx.stroke();
    }
    for (let row = 0; row < 8; row++) {
      const y = area.y + mapHeight * row / 8;
      ctx.fillText(String(row + 1), area.x - 17, y + 16);
      ctx.beginPath();
      ctx.moveTo(area.x, y);
      ctx.lineTo(area.x + mapWidth, y);
      ctx.stroke();
    }
    markers(ctx, rover, sites, target, area, true);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2ecdb';
    ctx.font = 'bold 30px Georgia';
    ctx.fillText('Ordel sector chart', area.x, area.y - 22);
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a9efd9';
    ctx.fillText(fog.percent + '% MAPPED  /  ' + sites.filter(site => site.found).length + ' OF ' + sites.length + ' SITES', area.x + mapWidth, area.y - 25);
    ctx.textAlign = 'left';
    let legendX = area.x;
    const legendY = area.y + mapHeight + 21;
    for (const [key, name] of [['basalt','Basalt'],['ice','Ice sheet'],['dune','Dune sea'],['rim','Crater rim'],['fissure','Fissures']]) {
      ctx.fillStyle = 'rgb(' + BIOMES[key].color.join(',') + ')';
      ctx.fillRect(legendX, legendY - 9, 12, 9);
      ctx.fillStyle = '#cedbd1';
      ctx.fillText(name, legendX + 18, legendY);
      legendX += 31 + ctx.measureText(name).width;
    }
    return area;
  }

  return { drawMini, drawChart };
}

export function pickChartTarget(area, x, y, target, sites) {
  if (!area || x < area.x || y < area.y || x > area.x + area.width || y > area.y + area.height) return null;
  const points = [HOME, ...sites.filter(site => site.found || site === target)];
  const distance = point => Math.hypot(area.x + point.x / WORLD_WIDTH * area.width - x, area.y + point.y / WORLD_HEIGHT * area.height - y);
  return points.filter(point => distance(point) < 16).sort((a, b) => distance(a) - distance(b))[0] ?? null;
}
