// Renders a timeline (JSON) to an MP4 by stepping the deterministic player frame by frame.
// usage: node capture.mjs <timeline.json> <audio.wav> <out.mp4> [coverTime] [cover.jpg]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

// Playwright: preinstalled globally in Claude sessions, otherwise `npm i playwright`
const { chromium } = createRequire(import.meta.url)('playwright');

const [tlPath, audio, out, coverTime, coverOut] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(tlPath, 'utf8'));
const here = path.dirname(fileURLToPath(import.meta.url));
const fps = tl.fps || 30;
const frames = Math.ceil(tl.duration * fps);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.addInitScript(t => { window.TIMELINE = t; }, tl);
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await page.goto(pathToFileURL(path.join(here, 'player', 'index.html')).href);
await page.evaluate(() => window.PLAYER_READY);
if (errors.length) { console.error('Player errors:', errors); process.exit(2); }

if (coverOut) {
  await page.evaluate(t => window.renderAt(t), Number(coverTime || 1.5));
  await page.screenshot({ path: coverOut, type: 'jpeg', quality: 88 });
}

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-i', audio,
  '-map', '0:v', '-map', '1:a',
  '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', String(tl.crf || 24), '-pix_fmt', 'yuv420p', '-r', String(fps),
  '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
  '-movflags', '+faststart', '-t', String(tl.duration), out], { stdio: ['pipe', 'inherit', 'inherit'] });

const t0 = Date.now();
for (let i = 0; i < frames; i++) {
  await page.evaluate(t => window.renderAt(t), i / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % (fps * 5) === 0) process.stdout.write(`  frame ${i}/${frames} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
}
ff.stdin.end();
const code = await new Promise(r => ff.on('close', r));
await browser.close();
if (errors.length) { console.error('Player errors:', errors); process.exit(2); }
process.exit(code);
