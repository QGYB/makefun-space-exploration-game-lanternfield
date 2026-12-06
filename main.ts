import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function refusalReport(error: unknown) {
  const reasons = [error instanceof Error ? error.message : String(error)];
  try {
    const images = readdirSync(join(source, 'screenshots')).filter(name => !name.startsWith('.'));
    if (images.length > limits.screenshots.max) reasons.push('Expected four screenshots or fewer.');
    for (const name of images) {
      const bytes = statSync(join(source, 'screenshots', name)).size;
      if (bytes > limits.screenshots.max_bytes) reasons.push(name + ' exceeds 262144 bytes (' + bytes + ').');
    }
  } catch {
    reasons.push('Unable to inspect the screenshot directory.');
  }
  return ['Dossier refused', ...new Set(reasons)].join('\n');
}

try {
  const dossier = buildDossier(source, limits);
  mkdirSync(destination, { recursive: true });
  for (const tree of ['game', 'screenshots']) {
    cpSync(join(source, tree), join(destination, tree), { recursive: true });
  }
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log('Dossier built successfully (' + dossier.byteLength + ' bytes).');
} catch (error) {
  if (destination !== resolve(source)) rmSync(join(destination, 'dossier.json'), { force: true });
  console.error(refusalReport(error));
  process.exitCode = 1;
}
