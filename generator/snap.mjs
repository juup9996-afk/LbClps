// Quick visual check without rendering the whole video:
// node generator/snap.mjs <timeline.json> <out.jpg> [t1 t2 ...]  -> contact sheet of frames (360px wide each)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
const [tlPath, out, ...ts] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(tlPath, 'utf8'));
const times = ts.length ? ts.map(Number) : tl.scenes.map(s => Math.min(s.end - 0.3, s.start + (s.end - s.start) * 0.7));
const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.addInitScript(t => { window.TIMELINE = t; }, tl);
await page.goto(pathToFileURL(path.join(here, 'player', 'index.html')).href);
await page.evaluate(() => window.PLAYER_READY);
const files = [];
for (const [i, t] of times.entries()) {
  await page.evaluate(x => window.renderAt(x), t);
  const f = path.join(os.tmpdir(), `snap-${process.pid}-${i}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 85 }); files.push(f);
}
await browser.close();
const args = ['-y', '-loglevel', 'error'];
files.forEach(f => args.push('-i', f));
args.push('-filter_complex', files.map((_, i) => `[${i}]scale=360:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${files.length}`, out);
if (files.length === 1) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', files[0], '-vf', 'scale=360:-1', out]); else execFileSync('ffmpeg', args);
console.log('Kontaktbogen:', out, times.map(t => t.toFixed(1)).join(' '));
