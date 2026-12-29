// ============================================================
// Einstiegspunkt: UI-Verdrahtung, Loader, Gallery, Sections,
// 3D-Viewer lazy laden.
// ============================================================
import './styles.css';
import { SPECS, ENGINE_TABLE, TECH_CARDS, WEAK_POINTS, TIMELINE, GALLERY_IMAGES, DISCLAIMER } from './data/car-data.js';

// ---------- Loader ----------
const loader = document.getElementById('loader');
const prog = document.getElementById('loader-progress');
let loadP = 8;
const bump = () => { loadP = Math.min(loadP + 12, 92); if (prog) prog.style.width = loadP + '%'; };
const loadTimer = setInterval(bump, 350);

// ---------- Navigation ----------
const nav = document.getElementById('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });

// ---------- Sections-Daten ----------
function fillSpecs() {
  const grid = document.getElementById('spec-grid');
  if (!grid) return;
  grid.innerHTML = SPECS.map(s => `
    <div class="spec-card">
      <p class="k">${s.k}</p>
      <p class="v">${s.v}${s.small ? `<small>${s.small}</small>` : ''}</p>
    </div>`).join('');
}
function fillEngineTable() {
  const t = document.getElementById('engine-table');
  if (!t) return;
  t.innerHTML = `<thead><tr>${ENGINE_TABLE.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${ENGINE_TABLE.rows.map(r => `<tr>${r.map((c, i) => `<td class="${i > 0 && i < 3 ? 'num' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
function fillTech() {
  const g = document.getElementById('tech-grid');
  if (!g) return;
  g.innerHTML = TECH_CARDS.map(c => `
    <div class="tech-card"><h4><span class="tag">${c.tag}</span>${c.h}</h4><p>${c.p}</p></div>`).join('');
}
function fillWeak() {
  const g = document.getElementById('weak-grid');
  if (!g) return;
  g.innerHTML = WEAK_POINTS.map(w => `
    <div class="weak-card"><h5>${w.h}</h5><p>${w.p}</p></div>`).join('');
}
function fillTimeline() {
  const ol = document.getElementById('timeline');
  if (!ol) return;
  ol.innerHTML = TIMELINE.map(t => `
    <li><span class="t-year">${t.y}</span><p class="t-text">${t.t}</p></li>`).join('');
}
function fillGallery() {
  const g = document.getElementById('gallery');
  if (!g) return;
  g.innerHTML = GALLERY_IMAGES.map(img => `
    <figure data-src="${img.src}">
      <img src="./assets/img/${img.src}.webp" alt="${img.cap}" loading="lazy" decoding="async" />
      <figcaption>${img.cap}</figcaption>
    </figure>`).join('');
  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  g.addEventListener('click', e => {
    const fig = e.target.closest('figure');
    if (!fig) return;
    const src = fig.dataset.src;
    lbImg.src = `./assets/img/${src}.png`;
    lbImg.classList.remove('zoomed');
    lbImg.style.transform = '';
    lbCap.textContent = GALLERY_IMAGES.find(i => i.src === src)?.cap || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  });
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; };
  document.getElementById('lightbox-close').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  lbImg.addEventListener('click', () => {
    const z = lbImg.classList.toggle('zoomed');
    lbImg.style.transform = z ? 'scale(1.8)' : '';
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
}
function fillGroups() {
  // Baugruppen-Karten werden nach Viewer-Load gefüllt (siehe main unten)
}

// ---------- Reveal on Scroll ----------
function initReveal() {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

// ---------- Build-Datum ----------
const bd = document.getElementById('build-date');
if (bd) bd.textContent = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

// ---------- Viewer lazy laden ----------
async function bootViewer() {
  try {
    const { initViewer } = await import('./three/viewer.js');
    const api = initViewer();
    wireViewerUI(api);
    fillGroupsFromViewer(api);
  } catch (err) {
    console.error('Viewer-Fehler:', err);
    const tl = document.getElementById('three-loading');
    if (tl) tl.innerHTML = '<p>3D-Ansicht konnte nicht geladen werden.<br>Bitte WebGL aktivieren oder ein anderes Gerät nutzen.</p>';
  }
}

function wireViewerUI(api) {
  // Ansichts-Buttons
  document.querySelectorAll('.dock-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.view;
      if (mode === 'exploded') { api.toggleExplode(); return; }
      api.setView(mode);
    });
  });
  // Explosions-Slider
  const slider = document.getElementById('explode-slider');
  slider.addEventListener('input', () => {
    api.state.explodeAnim = null;
    api.setExplode(parseFloat(slider.value) / 100, true);
  });
  // Zerlegen-Button (Nav + Dock)
  const toggle = () => api.toggleExplode();
  document.getElementById('btn-explode').addEventListener('click', toggle);
  document.getElementById('btn-explode-nav').addEventListener('click', () => {
    document.getElementById('viewer').scrollIntoView({ behavior: 'smooth' });
    setTimeout(toggle, 450);
  });
  // Türen / Haube / Heck / Licht
  const bindToggle = (id, fn) => {
    const b = document.getElementById(id);
    b.addEventListener('click', () => { b.classList.toggle('active'); fn(b.classList.contains('active')); });
  };
  bindToggle('btn-doors', on => api.setDoors(on));
  bindToggle('btn-hood', on => api.setHood(on));
  bindToggle('btn-tailgate', on => api.setTailgate(on));
  const lightsBtn = document.getElementById('btn-lights');
  lightsBtn.addEventListener('click', () => {
    const on = !lightsBtn.classList.contains('active');
    lightsBtn.classList.toggle('active', on);
    lightsBtn.setAttribute('aria-pressed', String(on));
    api.setLights(on);
  });
  // Farb-Swatches
  document.querySelectorAll('.swatch').forEach(s => s.addEventListener('click', () => api.setColor(s.dataset.color)));
  // Kamera-Presets
  document.querySelectorAll('.dock-btn[data-cam]').forEach(b => b.addEventListener('click', () => api.setCameraPreset(b.dataset.cam)));
  // Part-Panel
  document.getElementById('part-close').addEventListener('click', () => api.clearSelection());
  document.getElementById('part-focus').addEventListener('click', () => { if (api.state.selected) api.focusPart(api.state.selected); });
  // Hero-Overlay beim Interagieren ausblenden
  const overlay = document.getElementById('hero-overlay');
  let interacted = false;
  const onFirst = () => { if (!interacted) { interacted = true; overlay.classList.add('faded'); } };
  document.getElementById('canvas-container').addEventListener('pointerdown', onFirst, { once: true });
  document.getElementById('canvas-container').addEventListener('wheel', onFirst, { once: true, passive: true });
}

function fillGroupsFromViewer(api) {
  const grid = document.getElementById('groups-grid');
  if (!grid) return;
  const counts = {};
  for (const p of api.car.parts) counts[p.group] = (counts[p.group] || 0) + 1;
  grid.innerHTML = Object.entries(counts).map(([name, n]) => `
    <button class="group-card" data-group="${name}" type="button">
      <p class="g-name">${name}</p>
      <p class="g-count">${n} Bauteile — klicken zum Isolieren</p>
    </button>`).join('');
  grid.addEventListener('click', e => {
    const card = e.target.closest('.group-card');
    if (!card) return;
    const name = card.dataset.group;
    const isActive = card.classList.contains('active');
    api.isolateGroup(isActive ? null : name);
    if (!isActive) {
      document.getElementById('viewer').scrollIntoView({ behavior: 'smooth' });
      // Erste Bauteil-Liste dieser Gruppe anzeigen
      showGroupParts(name, api);
    } else {
      document.getElementById('parts-list-wrap')?.remove();
    }
  });
}

function showGroupParts(name, api) {
  document.getElementById('parts-list-wrap')?.remove();
  const wrap = document.createElement('div');
  wrap.id = 'parts-list-wrap';
  wrap.className = 'parts-list';
  const list = api.car.parts.filter(p => p.group === name);
  wrap.innerHTML = list.map(p => `<button class="part-chip" data-id="${p.id}" type="button">${p.label}</button>`).join('');
  document.getElementById('bauteile').appendChild(wrap);
  wrap.addEventListener('click', e => {
    const chip = e.target.closest('.part-chip');
    if (!chip) return;
    api.selectPart(chip.dataset.id, { focus: true });
    document.getElementById('viewer').scrollIntoView({ behavior: 'smooth' });
  });
}

// ---------- Start ----------
fillSpecs();
fillEngineTable();
fillTech();
fillWeak();
fillTimeline();
fillGallery();
initReveal();

// Viewer nach dem ersten Paint laden (Performance)
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => bootViewer(), { timeout: 1200 });
} else {
  setTimeout(bootViewer, 200);
}

// Video: erst bei Sichtbarkeit laden (Lazy)
const video = document.getElementById('promo-video');
if (video && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { video.preload = 'metadata'; io.disconnect(); }
  }, { rootMargin: '200px' });
  io.observe(video);
}

// Disclaimer im Footer ergänzen
const footerP = document.querySelector('.footer p');
if (footerP && DISCLAIMER) footerP.textContent = DISCLAIMER + ' ' + footerP.textContent;