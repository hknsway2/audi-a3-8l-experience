// ============================================================
// Video-Produktion: rendert eine deterministische 360°-Orbit-
// Animation der eigenen 3D-Szene (Puppeteer + Chrome),Frame für
// Frame, und montiert sie mit ffmpeg zu WebM (VP9) + MP4 (H.264).
// Keine KI, keine Fremdaufnahmen — rein aus der 3D-Szene.
// Nutzung: node tools/render-video.mjs [baseUrl]
// ============================================================
import puppeteer from 'puppeteer-core';
import { mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FRAMES = join(__dirname, '..', '.video-frames');
const OUT = join(__dirname, '..', 'public', 'assets', 'video');
mkdirSync(OUT, { recursive: true });
try { rmSync(FRAMES, { recursive: true, force: true }); } catch {}
mkdirSync(FRAMES, { recursive: true });

const BASE = process.argv[2] || 'http://localhost:4173/';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FPS = 10;            // Aufnahmerate
const SECONDS = 48;        //.video-Länge
const N = FPS * SECONDS;   // Gesamtframes
const W = 1280, H = 720;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--window-size=1280,720', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 90000 });
await page.waitForFunction('window.__viewer && window.__viewer.car && window.__exteriorShell !== undefined', { timeout: 60000 });
// UI-Chrome aus, nur Fahrzeug; Auto-Rotation + Dämpfung aus (deterministische Kamera)
await page.evaluate(() => {
  document.getElementById('loader')?.classList.add('done');
  document.getElementById('three-loading')?.classList.add('done');
  for (const id of ['dock', 'hero-overlay', 'part-panel', 'nav']) { const el = document.getElementById(id); if (el) el.style.visibility = 'hidden'; }
  document.querySelector('.scroll-cue')?.style.setProperty('display', 'none');
  const v = window.__viewer;
  v.S.controls.autoRotate = false;
  v.S.controls.enableDamping = false;
  v.S.controls.target.set(0, 0.7, 0);
  v.setColor('#c7ccd4');
  v.setExplode(0, true);
  v.setView('normal');
});
await new Promise(r => setTimeout(r, 1500));

const canvas = await page.$('#canvas-container canvas');
if (!canvas) { console.error('KEin Canvas gefunden'); process.exit(1); }

const R = 6.2, HEIGHT = 1.9;
console.log(`Renderiere ${N} Frames (${SECONDS}s @ ${FPS}fps, ${W}x${H}) ...`);
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  // Kamerawinkel: langsame 360°-Orbit, mit leichter Höhen-/Zoom modulation
  const prog = i / N;
  const angle = prog * Math.PI * 2;
  const radius = R + Math.sin(prog * Math.PI) * 0.6;          // sanftes Raus-/Reinkommen
  const camY = HEIGHT + Math.sin(prog * Math.PI * 2) * 0.25;   // leve Höhenwelle
  await page.evaluate((angle, radius, camY) => {
    const v = window.__viewer;
    v.S.camera.position.set(radius * Math.cos(angle), camY, radius * Math.sin(angle));
    v.S.camera.lookAt(0, 0.7, 0);
    v.S.renderer.render(v.S.scene, v.S.camera);
  }, angle, radius, camY);
  await new Promise(r => setTimeout(r, 60)); // GPU-Frame abwarten
  await canvas.screenshot({ path: join(FRAMES, `f_${String(i).padStart(4, '0')}.png`), type: 'png' });
  if (i % 50 === 0) console.log(`  Frame ${i}/${N} (${((Date.now()-t0)/1000).toFixed(0)}s vergangen)`);
}
console.log(`Frames fertig in ${((Date.now()-t0)/1000).toFixed(0)}s. Montiere mit ffmpeg ...`);

// WebM (VP9, für Web) + MP4 (H.264, für Kompatibilität/Downloads)
execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', join(FRAMES, 'f_%04d.png'),
  '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-pix_fmt', 'yuv420p',
  '-vf', 'scale=1280:720', join(OUT, 'presentation.webm')], { stdio: 'ignore' });
console.log('  WebM ok');
execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', join(FRAMES, 'f_%04d.png'),
  '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  '-vf', 'scale=1280:720', join(OUT, 'presentation.mp4')], { stdio: 'ignore' });
console.log('  MP4 ok');

try { rmSync(FRAMES, { recursive: true, force: true }); } catch {}
await browser.close();
console.log('Fertig. Video in', OUT);