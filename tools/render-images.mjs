// ============================================================
// Bildproduktion: rendert die Galerie-Bilder direkt aus der
// eigenen 3D-Szene (Puppeteer + Chrome). Keine Fremdbilder.
// Nutzung: node tools/render-images.mjs [baseUrl]
// Erzeugt PNG (Lightbox/Original) und WEBP (schnelle Galerie).
// ============================================================
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'public', 'assets', 'img');
mkdirSync(OUT, { recursive: true });

const BASE = process.argv[2] || 'http://localhost:4173/';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// Konfigurationen: [name, setup-Funktion (im Browser)]
const CONFIGS = [
  ['hero-front', `v.setCameraPreset('front'); v.state.explodeAnim=null; v.setExplode(0,true); v.setColor('#c7ccd4'); v.setLights(false); v.setView('normal');`],
  ['view-rear', `v.setCameraPreset('rear'); v.setExplode(0,true);`],
  ['view-side', `v.setCameraPreset('side'); v.setExplode(0,true);`],
  ['exploded-full', `v.setCameraPreset('reset'); v.setExplode(1,true); v.setView('normal');`],
  ['exploded-engine', `v.setExplode(0.6,true); v.setView('engine');`],
  ['exploded-suspension', `v.setExplode(0.6,true); v.setView('suspension');`],
  ['interior-view', `v.setExplode(0,true); v.setView('interior');`],
  ['xray-view', `v.setExplode(0,true); v.setView('xray');`],
  ['turbo-detail', `v.setExplode(0,true); v.setView('normal'); v.selectPart('turbo-compressor',{focus:true});`],
  ['engine-bay', `v.setExplode(0,true); v.setView('normal'); v.selectPart('engine-block',{focus:true});`],
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--window-size=1920,1080', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForFunction('window.__viewer && window.__viewer.car', { timeout: 45000 });
// Loader ausblenden + UI-Chrome aus, damit nur das Fahrzeug zu sehen ist
await page.evaluate(() => {
  document.getElementById('loader')?.classList.add('done');
  document.getElementById('three-loading')?.classList.add('done');
  for (const id of ['dock', 'hero-overlay', 'part-panel', 'nav']) { const el = document.getElementById(id); if (el) el.style.visibility = 'hidden'; }
  document.querySelector('.scroll-cue')?.style.setProperty('display', 'none');
});
await new Promise(r => setTimeout(r, 1200));

for (const [name, setup] of CONFIGS) {
  await page.evaluate(new Function('v', 'v = window.__viewer;' + setup));
  await new Promise(r => setTimeout(r, 1600)); // Tween/Rendering abwarten
  const canvas = await page.$('#canvas-container canvas');
  if (!canvas) { console.log('kein canvas für', name); continue; }
  const pngPath = join(OUT, `${name}.png`);
  await canvas.screenshot({ path: pngPath, type: 'png' });
  // WEBP für schnelle Galerie
  try {
    execFileSync('ffmpeg', ['-y', '-i', pngPath, '-vf', 'scale=1280:720', '-quality', '82', join(OUT, `${name}.webp`)], { stdio: 'ignore' });
    console.log('OK', name);
  } catch (e) { console.log('WEBP-Fehler', name, e.message); }
}

// Video-Poster (ein repräsentativer Frame)
await page.evaluate(new Function('v', 'v = window.__viewer;' + `v.setCameraPreset('reset'); v.setExplode(0,true); v.setView('normal'); v.setColor('#c7ccd4');`));
await new Promise(r => setTimeout(r, 1500));
const canvas = await page.$('#canvas-container canvas');
if (canvas) {
  const posterPng = join(OUT, 'video-poster.png');
  await canvas.screenshot({ path: posterPng, type: 'png' });
  try { execFileSync('ffmpeg', ['-y', '-i', posterPng, '-vf', 'scale=1280:720', '-quality', '80', join(OUT, 'video-poster.webp')], { stdio: 'ignore' }); } catch (e) {}
}

await browser.close();
console.log('Fertig. Bilder in', OUT);