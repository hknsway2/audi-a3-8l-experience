// ============================================================
// Three.js Szenen-Setup: Renderer, Kamera, Steuerung, Licht,
// Umgebung, Boden, FPS-Wächter. Eigenständig, ohne externe Assets.
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createScene(container, { shadows = true, maxPixelRatio = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0c12);
  scene.fog = new THREE.Fog(0x0a0c12, 14, 30);

  // Umgebung (PBR-Reflexionen) — RoomEnvironment ist Teil von Three.js (MIT)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(38, (container.clientWidth || 1) / (container.clientHeight || 1), 0.1, 100);
  camera.position.set(6.2, 2.4, 6.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.2;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.target.set(0, 0.72, 0);
  controls.enablePan = false;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.6;

  // ---------- Licht ----------
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(6, 9, 5);
  if (shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -5; key.shadow.camera.right = 5;
    key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
    key.shadow.camera.near = 1; key.shadow.camera.far = 25;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 4;
  }
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9fc4ff, 1.1);
  rim.position.set(-7, 5, -6);
  scene.add(rim);

  const fill = new THREE.HemisphereLight(0x33405c, 0x0a0c12, 0.55);
  scene.add(fill);

  const accent = new THREE.PointLight(0xbb0a30, 6, 9, 2);
  accent.position.set(-3.4, 0.5, -2.6);
  scene.add(accent);

  // ---------- Boden ----------
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0b0d14, metalness: 0.55, roughness: 0.42, envMapIntensity: 0.5 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(26, 48), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.005;
  ground.receiveShadow = shadows;
  scene.add(ground);

  // Kontaktschatten (weicher, bacher Untergrund direkt unter dem Auto)
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const contactTex = new THREE.CanvasTexture(c);
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.4),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  scene.add(contact);

  // Subtile Lichtreflexions-Fläche unter dem Auto (wie Studio-Boden)
  const sheen = new THREE.Mesh(
    new THREE.CircleGeometry(7, 48),
    new THREE.MeshStandardMaterial({ color: 0x11141d, metalness: 0.9, roughness: 0.18, envMapIntensity: 0.9, transparent: true, opacity: 0.85 })
  );
  sheen.rotation.x = -Math.PI / 2;
  sheen.position.y = 0.001;
  scene.add(sheen);

  // ---------- Resize ----------
  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(container);
  }

  // ---------- FPS-Wächter (adaptive Qualität) ----------
  let frames = 0, acc = 0, fps = 0, degraded = 0;
  const fpsEl = document.getElementById('stat-fps');
  function tick(dt) {
    frames++; acc += dt;
    if (acc >= 0.5) {
      fps = Math.round(frames / acc);
      frames = 0; acc = 0;
      if (fpsEl) fpsEl.textContent = `${fps} FPS`;
      // Degradation bei anhaltender Unterlast
      if (fps < 34 && degraded < 2) {
        degraded++;
        if (degraded === 1) { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); }
        else { renderer.shadowMap.enabled = false; key.castShadow = false; contact.visible = false; scene.traverse(o => { if (o.isMesh && o.castShadow) o.castShadow = false; }); }
      }
    }
  }

  return { renderer, scene, camera, controls, key, rim, fill, accent, ground, contact, sheen, resize, tick, getFps: () => fps };
}