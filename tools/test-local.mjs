// ============================================================
// Automatisierte Local-Tests: Laedt die Seite, prueft Konsole,
// viewer-Bereitschaft, Interaktionen, macht Screenshots.
// Nutzung: node tools/test-local.mjs [baseUrl]
// ============================================================
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'tests', 'screenshots');
mkdirSync(OUT, { recursive: true });

const BASE = process.argv[2] || 'http://localhost:4173/';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const results = [];
const log = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--window-size=1440,900', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion'],
});

async function newPage(width, height, mobile = false) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('reqfail: ' + r.url() + ' ' + (r.failure()?.errorText || '')));
  return { page, errors };
}

try {
  // ---- Desktop ----
  {
    const { page, errors } = await newPage(1440, 900);
    const t0 = Date.now();
    await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 });
    const loadMs = Date.now() - t0;
    // Auf Viewer warten
    let viewerOk = false;
    try {
      await page.waitForFunction('window.__viewer && window.__viewer.car && window.__viewer.car.partCount > 0', { timeout: 30000 });
      viewerOk = true;
    } catch (e) { /* timeout */ }
    const partCount = await page.evaluate(() => window.__viewer?.car?.partCount || 0);
    log('Viewer lädt (partCount>0)', viewerOk && partCount > 0, `${partCount} Bauteile`);
    // Auf Loader-Fade warten, damit Screenshots nicht mid-fade sind
    await page.waitForFunction('document.getElementById("loader").classList.contains("done")', { timeout: 5000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 900));
    log('Ladezeit bis networkidle2', loadMs < 15000, `${loadMs} ms`);
    // Console-Fehler (ohne known benign)
    const realErrors = errors.filter(e => !/favicon|DevTools|downloadable font/i.test(e));
    log('Keine Konsolen-/Ladefehler', realErrors.length === 0, realErrors.slice(0, 5).join(' | '));
    await page.screenshot({ path: join(OUT, 'desktop-hero.png') });
    // Interaktion: Explode (zeitbasiert) — auf Abschluss warten
    await page.evaluate(() => window.__viewer.animateExplode(1));
    let exDone = true;
    try { await page.waitForFunction('window.__viewer.state.explodeT > 0.95', { timeout: 6000 }); } catch (e) { exDone = false; }
    const exT = await page.evaluate(() => window.__viewer.state.explodeT);
    log('Explosions-Animation abgeschlossen', exDone && exT > 0.95, `T=${exT.toFixed(2)}`);
    await page.screenshot({ path: join(OUT, 'desktop-exploded.png') });
    await page.evaluate(() => window.__viewer.animateExplode(0));
    try { await page.waitForFunction('window.__viewer.state.explodeT < 0.05', { timeout: 6000 }); } catch (e) {}
    // FPS messen (Software-Rendering unter Headless; echte GPU deutlich schneller)
    const fps = await page.evaluate(() => new Promise(res => {
      let n = 0; const t = performance.now();
      function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else res(Math.round(n / 2)); }
      requestAnimationFrame(f);
    }));
    log('Rendering läuft (FPS unter SwiftShader)', fps >= 2, `${fps} FPS — Headless-Software-GL; auf echter GPU (RTX 4080) Erwartungswert >>60`);

    // ---- Interaktions-Tests (Zustandsänderungen über die UI-API) ----
    const inter = await page.evaluate(async () => {
      const v = window.__viewer;
      const out = {};
      //_farbe
      v.setColor('#1f3a5f');
      out.color = v.car.M.paint.color.getHexString();
      //licht
      v.setLights(true);
      out.lights = v.state.lightsOn;
      //türen/haube/heck — auf Convergenz warten (Frame-Basis-Tween ist bei
      //niedriger FPS wie SwiftShader zeitschlamp-abhaengig, fester Sleep zu kurz)
      v.setDoors(true); v.setHood(true); v.setTailgate(true);
      const converged = await new Promise(res => {
        const t0 = performance.now();
        (function poll() {
          if (v.state.doorsOpen > 0.9 && v.state.hoodOpen > 0.9 && v.state.tailOpen > 0.9) return res(true);
          if (performance.now() - t0 > 8000) return res(false);
          setTimeout(poll, 150);
        })();
      });
      out.doors = v.state.doorsOpen > 0.3;
      out.hood = v.state.hoodOpen > 0.3;
      out.tail = v.state.tailOpen > 0.3;
      out.converged = converged;
      //ansichtsmodi durchschalten
      const modes = ['transparent', 'xray', 'wireframe', 'engine', 'suspension', 'interior', 'underbody', 'labels', 'normal'];
      let modeOk = true;
      for (const m of modes) { try { v.setView(m); } catch (e) { modeOk = false; } }
      out.modes = modeOk;
      //bauteilauswahl
      const p = v.selectPart(v.car.parts[0].id);
      out.selected = !!p && v.state.selected === p;
      v.clearSelection();
      out.cleared = v.state.selected === null;
      return out;
    });
    log('Farbwechsel wirksam', inter.color === '1f3a5f', inter.color);
    log('Licht an/aus', inter.lights === true);
    log('Türen/Haube/Heck öffnen', inter.doors && inter.hood && inter.tail);
    log('Alle Ansichtsmodi schaltbar', inter.modes === true);
    log('Bauteilauswahl + Clear', inter.selected && inter.cleared);
    await page.close();
  }

  // ---- Mobile ----
  {
    const { page, errors } = await newPage(390, 844, true);
    await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 });
    let ok = false;
    try { await page.waitForFunction('window.__viewer && window.__viewer.car.partCount > 0', { timeout: 30000 }); ok = true; } catch (e) {}
    log('Mobile: Viewer lädt', ok);
    const realErrors = errors.filter(e => !/favicon|DevTools|downloadable font/i.test(e));
    log('Mobile: Keine Konsolenfehler', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
    await page.screenshot({ path: join(OUT, 'mobile-hero.png') });
    await page.close();
  }

  // ---- Tablet ----
  {
    const { page } = await newPage(820, 1180, true);
    await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 });
    try { await page.waitForFunction('window.__viewer', { timeout: 30000 }); } catch (e) {}
    await page.screenshot({ path: join(OUT, 'tablet-hero.png') });
    await page.close();
  }
} finally {
  await browser.close();
}

const passed = results.filter(r => r.ok).length;
writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2));
console.log(`\n${passed}/${results.length} Tests bestanden. Screenshots in tests/screenshots/`);
process.exit(passed === results.length ? 0 : 1);