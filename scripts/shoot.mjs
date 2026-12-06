import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveGameRequest } from '../serve.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright-core');
const cache = join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell');
const executablePath = process.env.CHROMIUM_PATH ?? (existsSync(cache) ? cache : undefined);
const intercept = process.argv.includes('--intercept');
const verify = process.argv.includes('--verify');
const viewport = { width: 1280, height: 800 };
const manifest = JSON.parse(await readFile(join(root, 'shots.json'), 'utf8'));

function startServer(child) {
  return new Promise((resolve, reject) => {
    let stderr = '';
    child.stderr.on('data', data => { stderr += data; });
    child.on('error', reject);
    child.on('exit', code => reject(new Error('serve.ts exited (' + code + ') ' + stderr.trim())));
    child.stdout.setEncoding('utf8').on('data', data => {
      const url = data.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url) resolve(url);
    });
  });
}

function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'JPEG start marker');
  let offset = 2;
  while (offset + 8 < bytes.length && bytes[offset] === 0xff) {
    const type = bytes[offset + 1];
    if ([0xc0, 0xc1, 0xc2].includes(type)) {
      return { width: bytes.readUInt16BE(offset + 7), height: bytes.readUInt16BE(offset + 5) };
    }
    offset += 2 + bytes.readUInt16BE(offset + 2);
  }
  throw new Error('JPEG has no frame header');
}

const server = intercept ? null : spawn(process.execPath, ['serve.ts', '--port', '0'], { cwd: root });
let browser;
try {
  const origin = server ? await startServer(server) : 'http://lanternfield.test';
  console.log(server ? 'serve.ts listening at ' + origin : 'serve.ts file handler via Chromium request interception');
  browser = await chromium.launch({
    executablePath,
    args: intercept ? ['--disable-gpu', '--no-zygote', '--single-process'] : ['--disable-gpu'],
  });
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const failures = [];
  const requests = new Set();
  const captureDir = join(root, 'screenshots');
  page.on('pageerror', error => failures.push(String(error)));
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') failures.push(message.text());
  });
  page.on('request', request => requests.add(request.url()));
  page.on('requestfailed', request => failures.push(request.url() + ' ' + request.failure()?.errorText));
  page.on('response', response => {
    if (response.status() >= 400) failures.push(response.status() + ' ' + response.url());
  });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      failures.push('External request: ' + url.href);
      await route.abort();
    } else if (intercept) {
      const result = await resolveGameRequest(url.href);
      if (result.status === 200) await route.fulfill({ path: result.file, contentType: result.contentType });
      else await route.fulfill({ status: result.status });
    } else {
      await route.continue();
    }
  });
  async function load(query = '') {
    const response = await page.goto(origin + '/' + query);
    assert.equal(response?.status(), 200);
    await page.waitForSelector('#surface[data-ready="true"]');
    const raster = await page.locator('#surface').evaluate(surface => {
      const ctx = surface.getContext('2d');
      const strip = ctx.getImageData(340, 400, 561, 1).data;
      const colors = new Set();
      for (let x = 0; x < strip.length; x += 68) colors.add(strip.slice(x, x + 4).join(','));
      return { width: surface.width, height: surface.height, colors: colors.size };
    });
    assert.equal(raster.width, viewport.width);
    assert.equal(raster.height, viewport.height);
    assert.ok(raster.colors > 2, 'The canvas shows a rendered scene');
  }
  if (verify) {
    await load();
    await page.locator('#sound').click();
    await page.keyboard.down('KeyD');
    await page.keyboard.down('KeyW');
    await page.waitForFunction(() => Number.parseInt(document.querySelector('#distance').textContent) >= 65);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyW');
    await page.keyboard.press('Space');
    await page.locator('#discovery').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#site-name').textContent(), 'Harrow Lander');
    assert.equal(await page.locator('#cargo').textContent(), '02 SMP');
    assert.match(await page.locator('#entries li').first().textContent(), /Harrow Lander logged/);
    assert.ok(Number.parseInt(await page.locator('#battery').textContent()) < 100);
    await page.keyboard.press('KeyM');
    assert.equal(await page.locator('#map').getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('Escape');
    await page.keyboard.press('KeyE');
    await page.locator('#station').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#battery').textContent(), '100%');
    assert.equal(await page.locator('#credits').textContent(), '2 samples banked');
    await page.keyboard.press('KeyL');
    await page.locator('#journal').waitFor({ state: 'visible' });
    assert.match(await page.locator('#history').textContent(), /Harrow Lander logged/);
    await page.keyboard.press('Escape');
    console.log('Live canvas 1280 × 800; WASD drove ≥65 m; Space recovered Harrow Lander and 2 samples; map and field log opened and closed; E banked cargo and recharged to 100%.');
  }
  await mkdir(captureDir, { recursive: true });
  for (const { name, query } of manifest) {
    await load(query);
    if (name.includes('discovery')) assert.equal(await page.locator('#site-name').textContent(), 'Oriel Crown');
    if (name.includes('overview')) assert.equal(await page.locator('#map').getAttribute('aria-pressed'), 'true');
    let bytes;
    for (let quality = 91; quality >= 50; quality -= 5) {
      bytes = await page.screenshot({ type: 'jpeg', quality });
      if (bytes.length <= 256 * 1024) break;
    }
    assert.ok(bytes.length <= 256 * 1024, name + ' exceeds JPEG cap');
    assert.deepEqual(jpegSize(bytes), viewport);
    await writeFile(join(captureDir, name), bytes);
    console.log(name + '  ' + viewport.width + ' × ' + viewport.height + '  ' + bytes.length + ' bytes');
  }
  assert.deepEqual(failures, []);
  assert.ok(requests.size >= 15, 'Browser loaded the HTML and source modules');
  console.log('Browser request log: ' + requests.size + ' unique local URLs, 0 external; 0 console warnings/errors or failed responses.');
} finally {
  try {
    await browser?.close();
  } finally {
    if (server && server.exitCode === null && server.signalCode === null) {
      const end = once(server, 'exit');
      server.kill();
      await end;
    }
  }
}
