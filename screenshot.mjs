// node screenshot.mjs http://localhost:3000 [label] [width]
// Saves full-page shots to "./temporary screenshots/screenshot-N[-label].png"
import { createRequire } from 'node:module';
import { mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// puppeteer-core is resolved from PUPPETEER_DIR (a folder containing node_modules) or the project.
const require = createRequire(join(process.env.PUPPETEER_DIR || fileURLToPath(new URL('.', import.meta.url)), 'noop.js'));
const puppeteer = require('puppeteer-core');

const [url = 'http://localhost:3000', label, width = '1440'] = process.argv.slice(2);
const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const executablePath = browsers.find((p) => existsSync(p));

const dir = fileURLToPath(new URL('./temporary screenshots/', import.meta.url));
await mkdir(dir, { recursive: true });
const n = Math.max(0, ...(await readdir(dir)).map((f) => Number(f.match(/^screenshot-(\d+)/)?.[1] || 0))) + 1;
const out = join(dir, `screenshot-${n}${label ? `-${label}` : ''}.png`);

const browser = await puppeteer.launch({ executablePath, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: Number(width), height: 900, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0' });
// Reveal scroll-triggered elements so the full-page shot shows them.
await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')));
await new Promise((r) => setTimeout(r, Number(process.env.SHOT_WAIT) || 5500));
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out);
