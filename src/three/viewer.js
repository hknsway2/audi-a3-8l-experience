// ============================================================
// Viewer-Controller: Explosionslogik, Auswahl, Ansichtsmodi,
// Farbwechsel, Licht, Kamerapresets, Labels, Tween-Animationen.
// ============================================================
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { createScene } from './scene.js';
import { buildCar } from './car-model.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function initViewer() {
  const container = document.getElementById('canvas-container');
  const isMobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const lowPower = isMobile || (navigator.hardwareConcurrency || 8) <= 4;
  const shadows = !lowPower;

  const S = createScene(container, { shadows, maxPixelRatio: lowPower ? 1.5 : 2 });
  const { renderer, scene, camera, controls } = S;

  // CSS2D-Labels
  const labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
  const labelDiv = document.getElementById('labels');
  labelRenderer.domElement.style.position = 'absolute';
  labelRenderer.domElement.style.top = '0';
  labelRenderer.domElement.style.pointerEvents = 'none';
  labelDiv.appendChild(labelRenderer.domElement);

  // Auto-Qualität
  const car = buildCar({ shadows });
  scene.add(car.root);
  document.getElementById('stat-parts').textContent = `${car.partCount} Bauteile`;

  // ------------------------------------------------------------
  // Blender-Außenhaut (GLB) als visuelle Hülle. Die prozedurale
  // Außenhaut wird ausgeblendet; Inneneinrichtung/Motor/Fahrwerk/
  // Bremsen bleiben als(interaktive) Teile erhalten. Fallback:
  // wenn das GLB fehlt, bleibt das procedurale Modell vollständig.
  // ------------------------------------------------------------
  const PROCEDURAL_EXTERIOR_HIDE = new Set([
    'side-l','side-r','floor','rear-panel','cabin','roof','hood','hood-catch',
    'tailgate','tailgate-glass','bumper-front','bumper-rear',
    'grille','rings','plate-front','plate-rear','antenna',
    'door-glass-links','door-glass-rechts',
  ]);
  function loadExteriorShell() {
    const url = `${import.meta.env.BASE_URL}assets/models/a3-exterior.glb`;
    new GLTFLoader().load(url, (gltf) => {
      const shell = gltf.scene;
      shell.name = 'exterior-shell';
      scene.add(shell);
      const center = new THREE.Vector3(0, 0.7, 0);
      let added = 0;
      shell.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = shadows; o.receiveShadow = shadows;
        // Karosserie: shared Paint-/Glas-Material, damit Farbwechsel + Ansichtsmodi wirken.
        // Der glTF-Exporter benennt die Primitives als "Karosserie_1" (Lack-Flächen) und
        // "Karosserie_2" (Glas-Flächen) — an beide Namen anpassen, sonst bleibt der
        // Farbwechsel auf der Blender-Hülle wirkungslos.
        if (/^Karosserie_1/.test(o.name) || o.name === 'Karosserie' || o.name === 'Body') {
          o.material = car.M.paint;
        } else if (/^Karosserie_2/.test(o.name)) {
          o.material = car.M.glass;
        }
        // Als interaktives Teil registrieren (Explosion + Auswahl)
        const wp = new THREE.Vector3(); o.getWorldPosition(wp);
        const dir = wp.clone().sub(center);
        if (dir.length() < 0.05) dir.set(0, 1, 0);
        dir.normalize().multiplyScalar(1.0);
        o.userData.partId = o.name;
        car.parts.push({
          id: `glb:${o.name}`, label: o.name, group: 'Blender-Außenhaut',
          func: 'Aus Blender 5.3 modellierte Außenhaut (Subdivision/Loft) — stilisierte Darstellung.',
          pos: 'Außenhaut', obj: o, basePos: o.position.clone(),
          explodeVec: dir, delay: 0.2,
        });
        added++;
      });
      // Prozedurale Außenhaut ausblenden
      for (const p of car.parts) {
        if (PROCEDURAL_EXTERIOR_HIDE.has(p.id)) { p.obj.visible = false; p._hiddenByShell = true; }
      }
      car.partCount = car.parts.filter(p => p.obj.visible).length;
      const sp = document.getElementById('stat-parts');
      if (sp) sp.textContent = `${car.partCount} Bauteile`;
      window.__exteriorShell = shell;
    }, undefined, (err) => {
      console.warn('Exterior-GLB nicht geladen, procedurales Modell bleibt aktiv:', err && err.message);
    });
  }
  loadExteriorShell();

  // ------------------------------------------------------------
  // Zustand
  // ------------------------------------------------------------
  const state = {
    explodeT: 0,
    explodeTarget: 0,
    doorsOpen: 0, doorsTarget: 0,
    hoodOpen: 0, hoodTarget: 0,
    tailOpen: 0, tailTarget: 0,
    lightsOn: false,
    selected: null,
    hovered: null,
    isolatedGroup: null,
    viewMode: 'normal',
    idleTimer: 0,
  };

  // ------------------------------------------------------------
  // Explosionslogik
  // ------------------------------------------------------------
  function applyExplode() {
    const T = state.explodeT;
    for (const p of car.parts) {
      const lt = THREE.MathUtils.clamp((T - p.delay * 0.3) / 0.7, 0, 1);
      const e = easeInOut(lt);
      p.obj.position.copy(p.basePos).addScaledVector(p.explodeVec, e);
    }
  }
  function setExplode(T, immediate = false) {
    state.explodeT = THREE.MathUtils.clamp(T, 0, 1);
    if (immediate) applyExplode();
    const slider = document.getElementById('explode-slider');
    const out = document.getElementById('explode-value');
    if (slider) slider.value = String(Math.round(state.explodeT * 1000) / 10);
    if (out) out.textContent = `${Math.round(state.explodeT * 100)}\u00A0%`;
  }

  // ------------------------------------------------------------
  // Öffentliche-API (auch für Tests/Videoaufzeichnung genutzt)
  // ------------------------------------------------------------
  const api = {
    S, car, state,
    setExplode,
    toggleExplode() { api.animateExplode(state.explodeT > 0.5 ? 0 : 1); },
    animateExplode(target) {
      state.explodeTarget = THREE.MathUtils.clamp(target, 0, 1);
      state.explodeAnim = { from: state.explodeT, to: state.explodeTarget, start: performance.now(), dur: 1400 };
    },
    setDoors(open) { state.doorsTarget = open ? 1 : 0; },
    setHood(open) { state.hoodTarget = open ? 1 : 0; },
    setTailgate(open) { state.tailTarget = open ? 1 : 0; },
    setLights(on) {
      state.lightsOn = on;
      for (const m of car.lightMeshes) {
        m.traverse(o => {
          if (o.isMesh && o.material && o.material.emissive) {
            const isHead = o.userData.partId && o.userData.partId.startsWith('headlight');
            const isFog = o.userData.partId && o.userData.partId.startsWith('fog');
            if (isHead || isFog) o.material.emissiveIntensity = on ? 1.6 : 0.0;
            else if (o.material.emissiveIntensity !== undefined) o.material.emissiveIntensity = on ? Math.max(o.material.emissiveIntensity, 0.9) : 0.25;
          }
        });
      }
      // zus. Lichtkegel
      if (api._headSpots) for (const sp of api._headSpots) sp.intensity = on ? 14 : 0;
    },
    setColor(hex) {
      const c = new THREE.Color(hex);
      for (const obj of car.paintMeshes) {
        obj.traverse(o => { if (o.isMesh && o.material === car.M.paint) o.material.color.copy(c); });
      }
      car.M.paint.color.copy(c);
      document.querySelectorAll('.swatch').forEach(s => s.classList.toggle('active', s.dataset.color === hex));
    },
    selectPart(id, { focus = false } = {}) {
      const p = car.parts.find(x => x.id === id);
      if (!p) return null;
      api.clearSelection();
      state.selected = p;
      // Highlight über Material-Klon (共享-Materialen schützen)
      p._origMats = [];
      p.obj.traverse(o => {
        if (o.isMesh && o.material) {
          p._origMats.push({ o, m: o.material });
          const hm = o.material.clone();
          if (hm.emissive) { hm.emissive.set(0xbb0a30); hm.emissiveIntensity = Math.max(hm.emissiveIntensity || 0, 0.5); }
          o.material = hm;
        }
      });
      showPartPanel(p);
      if (focus) api.focusPart(p);
      return p;
    },
    clearSelection() {
      const p = state.selected;
      if (!p) return;
      if (p._origMats) for (const { o, m } of p._origMats) o.material = m;
      state.selected = null;
      const panel = document.getElementById('part-panel');
      if (panel) panel.hidden = true;
    },
    focusPart(p) {
      const box = new THREE.Box3().setFromObject(p.obj);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()).length();
      const dist = THREE.MathUtils.clamp(size * 1.9, 1.6, 7);
      const dir = new THREE.Vector3(1, 0.55, 1).normalize();
      tweenCamera(center.clone().addScaledVector(dir, dist), center, 0.9);
    },
    isolateGroup(name) {
      state.isolatedGroup = name;
      for (const p of car.parts) {
        p.obj.visible = (name === null) || (p.group === name);
      }
      // Innenraumgruppe immer sichtbar wenn isoliert
      document.querySelectorAll('.group-card').forEach(c => c.classList.toggle('active', c.dataset.group === name));
    },
    setView(mode) {
      state.viewMode = mode;
      const M = car.M;
      const shell = car.bodyShellMeshes;
      const setOpacity = (mat, op, wire = false) => {
        mat.transparent = op < 1; mat.opacity = op; mat.wireframe = wire; mat.depthWrite = op >= 0.95 && !wire; mat.needsUpdate = true;
      };
      // Reset
      for (const m of [M.paint, M.paintBlack, M.glass, M.glassDark, M.chrome, M.blackTrim, M.plastic, M.headlight, M.taillight, M.taillightWhite, M.amber]) {
        if (m) setOpacity(m, 1, false);
      }
      for (const p of car.parts) p.obj.visible = true;
      state.isolatedGroup = null;
      document.querySelectorAll('.group-card').forEach(c => c.classList.remove('active'));

      switch (mode) {
        case 'transparent':
          for (const m of [M.paint, M.paintBlack]) setOpacity(m, 0.22);
          for (const m of [M.chrome, M.blackTrim]) setOpacity(m, 0.5);
          break;
        case 'xray':
          for (const m of [M.paint, M.paintBlack, M.chrome, M.blackTrim, M.plastic]) setOpacity(m, 0.5, true);
          setOpacity(M.glass, 0.12);
          break;
        case 'wireframe':
          scene.traverse(o => { if (o.isMesh && o.material && !o.material.__nofx) { o.material.wireframe = true; } });
          break;
        case 'engine':
          for (const p of car.parts) {
            if (['Karosserie', 'Türen & Verschlüsse', 'Stoßfänger', 'Verglasung', 'Beleuchtung'].includes(p.group)) p.obj.visible = false;
          }
          tweenCamera(new THREE.Vector3(3.4, 2.2, 2.6), new THREE.Vector3(1.0, 0.7, 0), 1.0);
          break;
        case 'suspension':
          for (const p of car.parts) {
            if (['Karosserie', 'Türen & Verschlüsse', 'Verglasung', 'Beleuchtung', 'Innenraum', 'Sitze'].includes(p.group)) p.obj.visible = false;
          }
          for (const m of [M.paint]) setOpacity(m, 0.12);
          tweenCamera(new THREE.Vector3(2.8, 1.4, 4.6), new THREE.Vector3(0, 0.4, 0), 1.0);
          break;
        case 'interior':
          for (const m of [M.paint, M.paintBlack]) setOpacity(m, 0.1);
          setOpacity(M.glass, 0.08);
          roofHide(true);
          tweenCamera(new THREE.Vector3(-0.2, 1.15, 0.0), new THREE.Vector3(0.6, 0.9, 0), 1.0);
          break;
        case 'underbody':
          for (const m of [M.paint, M.paintBlack]) setOpacity(m, 0.15);
          tweenCamera(new THREE.Vector3(0.4, -2.6, 3.4), new THREE.Vector3(0, 0.3, 0), 1.0);
          break;
        case 'labels':
          showLabels(true);
          break;
        case 'exploded':
          api.animateExplode(1);
          break;
        default: // normal
          roofHide(false);
          showLabels(false);
          tweenCamera(new THREE.Vector3(6.2, 2.4, 6.8), new THREE.Vector3(0, 0.72, 0), 0.9);
      }
      // Wireframe-Modus zurücksetzen wenn nicht mehr active
      if (mode !== 'wireframe') scene.traverse(o => { if (o.isMesh && o.material && !o.material.__nofx) o.material.wireframe = false; });
      document.querySelectorAll('.dock-btn[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === mode));
    },
    setCameraPreset(name) {
      const presets = {
        front: [new THREE.Vector3(7.4, 1.4, 0), new THREE.Vector3(0, 0.7, 0)],
        side: [new THREE.Vector3(0, 1.6, 7.6), new THREE.Vector3(0, 0.7, 0)],
        rear: [new THREE.Vector3(-7.4, 1.6, 0), new THREE.Vector3(0, 0.7, 0)],
        top: [new THREE.Vector3(0.01, 8.6, 0.01), new THREE.Vector3(0, 0.4, 0)],
        reset: [new THREE.Vector3(6.2, 2.4, 6.8), new THREE.Vector3(0, 0.72, 0)],
      };
      const p = presets[name];
      if (p) tweenCamera(p[0], p[1], 0.9);
    },
    // Für Videoaufzeichnung: deterministischen Zeitpunkt setzen
    setRenderTime(t) { state.renderTime = t; },
  };

  function roofHide(hide) {
    const roof = car.parts.find(p => p.id === 'roof');
    if (roof) roof.obj.visible = !hide;
  }

  // Labels
  const labelObjects = [];
  function showLabels(on) {
    for (const l of labelObjects) l.visible = on;
    if (on && labelObjects.length === 0) {
      const groups = {};
      for (const p of car.parts) {
        const g = p.group;
        if (!groups[g]) groups[g] = [];
        groups[g].push(p);
      }
      for (const [name, list] of Object.entries(groups)) {
        const box = new THREE.Box3();
        for (const p of list) box.expandByObject(p.obj);
        const center = box.getCenter(new THREE.Vector3());
        const div = document.createElement('div');
        div.className = 'part-label';
        div.textContent = name;
        div.style.cssText = 'background:rgba(10,12,18,0.8);border:1px solid rgba(255,255,255,0.2);color:#e8eaf0;font-size:11px;padding:3px 8px;border-radius:6px;white-space:nowrap;';
        const obj = new CSS2DObject(div);
        obj.position.copy(center);
        scene.add(obj);
        labelObjects.push(obj);
      }
    }
  }

  // Kamera-Tween
  let camTween = null;
  function tweenCamera(toPos, toTarget, dur = 0.9) {
    camTween = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget, start: performance.now(), dur: dur * 1000 };
  }

  // Part-Panel
  function showPartPanel(p) {
    const panel = document.getElementById('part-panel');
    document.getElementById('part-group').textContent = p.group;
    document.getElementById('part-name').textContent = p.label;
    document.getElementById('part-func').textContent = p.func || '';
    document.getElementById('part-pos').textContent = p.pos || '';
    const bd = document.getElementById('part-ba-group');
    if (bd) bd.textContent = p.group;
    document.getElementById('part-detail').textContent = p.detail || '';
    panel.hidden = false;
  }

  // ------------------------------------------------------------
  // Interaktion: Raycasting (Klick + Hover-Tooltip)
  // ------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = null;

  function setPointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }
  function pickPart(e) {
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    const meshes = [];
    car.root.traverse(o => { if (o.isMesh && o.visible && o.userData.partId) meshes.push(o); });
    const hits = raycaster.intersectObjects(meshes, false);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.partId) o = o.parent;
      if (o && o.userData.partId) return car.parts.find(p => p.id === o.userData.partId);
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerdown', e => { downPos = { x: e.clientX, y: e.clientY }; state.idleTimer = 0; controls.autoRotate = false; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downPos) return;
    const dx = e.clientX - downPos.x, dy = e.clientY - downPos.y;
    downPos = null;
    if (Math.hypot(dx, dy) > 6) return; // Drag war kein Klick
    const p = pickPart(e);
    if (p) api.selectPart(p.id);
    else api.clearSelection();
  });
  renderer.domElement.addEventListener('pointermove', e => {
    state.idleTimer = 0;
    if (e.pointerType === 'touch') return;
    const p = pickPart(e);
    renderer.domElement.style.cursor = p ? 'pointer' : 'grab';
  });
  renderer.domElement.addEventListener('wheel', () => { state.idleTimer = 0; controls.autoRotate = false; }, { passive: true });

  // ------------------------------------------------------------
  // Render-Loop
  // ------------------------------------------------------------
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);

    // Explode-Tween (zeitbasiert, unabhängig von FPS)
    if (state.explodeAnim) {
      const k = easeInOut(Math.min((performance.now() - state.explodeAnim.start) / state.explodeAnim.dur, 1));
      setExplode(state.explodeAnim.from + (state.explodeAnim.to - state.explodeAnim.from) * k);
      if (k >= 1) state.explodeAnim = null;
    } else if (Math.abs(state.explodeT - state.explodeTarget) > 0.001) {
      setExplode(state.explodeT + (state.explodeTarget - state.explodeT) * Math.min(dt * 6, 1));
    }
    applyExplode();

    // Öffnungs-Tweens (zeitbasiert)
    const openK = Math.min(dt * 5, 1);
    state.doorsOpen += (state.doorsTarget - state.doorsOpen) * openK;
    state.hoodOpen += (state.hoodTarget - state.hoodOpen) * openK;
    state.tailOpen += (state.tailTarget - state.tailOpen) * openK;
    for (const d of car.doors) d.pivot.rotation.y = (d.side === 'links' ? -1 : 1) * state.doorsOpen * 0.95;
    car.hoodPivot.rotation.z = state.hoodOpen * 0.62;
    car.tailPivot.rotation.z = -state.tailOpen * 0.85;

    // Kamera-Tween (zeitbasiert)
    if (camTween) {
      const k = easeInOut(Math.min((performance.now() - camTween.start) / camTween.dur, 1));
      camera.position.lerpVectors(camTween.fromPos, camTween.toPos, k);
      controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, k);
      if (k >= 1) camTween = null;
    }

    // Idle-Autorotation
    state.idleTimer += dt;
    if (state.idleTimer > 8 && !state.selected) controls.autoRotate = true;

    controls.update();
    S.tick(dt);
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  }
  animate();

  // Lichtkegel für Scheinwerfer (bei "Licht an")
  api._headSpots = [];
  for (const zz of [1, -1]) {
    const sp = new THREE.SpotLight(0xcfe0ff, 0, 12, 0.5, 0.5, 1.2);
    sp.position.set(2.0, 0.8, zz * 0.55);
    sp.target.position.set(8, 0.2, zz * 0.8);
    scene.add(sp, sp.target);
    api._headSpots.push(sp);
  }

  // Loader ausblenden + UI ready
  const tl = document.getElementById('three-loading');
  if (tl) tl.classList.add('done');
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('done');
  const prog = document.getElementById('loader-progress');
  if (prog) prog.style.width = '100%';

  // Öffentlich für Tests/Aufzeichnung
  window.__viewer = api;
  window.dispatchEvent(new CustomEvent('viewer-ready'));
  return api;
}