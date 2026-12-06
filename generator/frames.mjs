// Einzelbilder in voller Größe zu bestimmten Zeitpunkten (Bewegung/Animation prüfen):
//   python3 generator/make_video.py <skript> --state /tmp/state.json --snap /tmp/check.jpg --keep
//   node generator/frames.mjs .work/<id>/timeline-en.json /tmp/f 1.5 3 4.5   → /tmp/f-1.5.jpg …
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(here + '/')('playwright');
const [tlPath, out, ...ts] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(tlPath, 'utf8'));
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await page.addInitScript(t => { window.TIMELINE = t; }, tl);
await page.goto(pathToFileURL(path.join(here, 'player', 'index.html')).href);
await page.evaluate(() => window.PLAYER_READY);
for (const t of ts) { await page.evaluate(x => window.renderAt(x), Number(t)); await page.screenshot({ path: `${out}-${t}.jpg`, type: 'jpeg', quality: 80, clip: { x: 0, y: 300, width: 1080, height: 1200 } }); }
await b.close();
