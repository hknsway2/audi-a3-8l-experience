// ============================================================
// Prozedurales 3D-Modell: Audi A3 8L Facelift, Dreituerer
// Eigenstaendige Loesung: alle Geometrien werden im Code erzeugt
// (keine externen Modelle, keine Lizenzfragen). Stilisiert-technisch,
// nicht CAD-genau — proportionsgetreu nach verifizierten Massdaten.
// Alle Bauteile sind einzeln anwaehlbar und explosive faehig.
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- Fahrzeug-Maße (Meter, verifiziert) ----------
export const DIM = {
  length: 4.152, width: 1.735, height: 1.427,
  wheelbase: 2.513, trackF: 1.513, trackR: 1.495,
  wheelRadius: 0.311, wheelWidth: 0.195,
  frontAxleX: 1.2565, rearAxleX: -1.2565,
  groundClearance: 0.14,
};

// ---------- Materialien ----------
export function createMaterials() {
  const M = {};
  M.paint = new THREE.MeshPhysicalMaterial({
    color: 0xc7ccd4, metalness: 0.72, roughness: 0.3,
    clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.15,
  });
  M.paintBlack = new THREE.MeshPhysicalMaterial({ color: 0x0c0d11, metalness: 0.4, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  M.glass = new THREE.MeshPhysicalMaterial({
    color: 0x11161d, metalness: 0.1, roughness: 0.06, transparent: true, opacity: 0.42,
    envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false,
  });
  M.glassDark = M.glass.clone(); M.glassDark.opacity = 0.55;
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xdde2e8, metalness: 1.0, roughness: 0.16, envMapIntensity: 1.3 });
  M.blackTrim = new THREE.MeshStandardMaterial({ color: 0x0b0c10, metalness: 0.25, roughness: 0.62 });
  M.plastic = new THREE.MeshStandardMaterial({ color: 0x131418, metalness: 0.05, roughness: 0.72 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x17181c, metalness: 0.0, roughness: 0.96 });
  M.tire = new THREE.MeshStandardMaterial({ color: 0x121316, metalness: 0.0, roughness: 0.92 });
  M.rim = new THREE.MeshStandardMaterial({ color: 0xb9bec7, metalness: 0.95, roughness: 0.3 });
  M.rimDark = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: 0.8, roughness: 0.45 });
  M.brakeDisc = new THREE.MeshStandardMaterial({ color: 0x6f747c, metalness: 0.9, roughness: 0.42 });
  M.brakeCaliper = new THREE.MeshStandardMaterial({ color: 0x8f1020, metalness: 0.5, roughness: 0.4 });
  M.headlight = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: 0.3, roughness: 0.12, emissive: 0xbfd4ff, emissiveIntensity: 0.0, transparent: true, opacity: 0.92 });
  M.headlightOff = M.headlight.clone();
  M.taillight = new THREE.MeshStandardMaterial({ color: 0x3a0207, metalness: 0.2, roughness: 0.25, emissive: 0xff1524, emissiveIntensity: 0.35, transparent: true, opacity: 0.9 });
  M.taillightWhite = new THREE.MeshStandardMaterial({ color: 0xcfd6dd, metalness: 0.2, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.08, transparent: true, opacity: 0.85 });
  M.amber = new THREE.MeshStandardMaterial({ color: 0x7a4a05, emissive: 0xff9a1e, emissiveIntensity: 0.25, transparent: true, opacity: 0.9 });
  M.interior = new THREE.MeshStandardMaterial({ color: 0x191b21, metalness: 0.1, roughness: 0.88 });
  M.interiorAccent = new THREE.MeshStandardMaterial({ color: 0x23262e, metalness: 0.3, roughness: 0.6 });
  M.seat = new THREE.MeshStandardMaterial({ color: 0x262a33, metalness: 0.0, roughness: 0.98 });
  M.seatInsert = new THREE.MeshStandardMaterial({ color: 0x3a2020, metalness: 0.0, roughness: 0.95 });
  M.engineBlock = new THREE.MeshStandardMaterial({ color: 0x565b64, metalness: 0.85, roughness: 0.5 });
  M.engineHead = new THREE.MeshStandardMaterial({ color: 0x767c86, metalness: 0.9, roughness: 0.4 });
  M.engineDark = new THREE.MeshStandardMaterial({ color: 0x2e3138, metalness: 0.6, roughness: 0.62 });
  M.engineCover = new THREE.MeshStandardMaterial({ color: 0x101216, metalness: 0.35, roughness: 0.55 });
  M.alu = new THREE.MeshStandardMaterial({ color: 0x9aa0a9, metalness: 0.95, roughness: 0.32 });
  M.exhaust = new THREE.MeshStandardMaterial({ color: 0x8d9299, metalness: 0.95, roughness: 0.38 });
  M.exhaustHot = new THREE.MeshStandardMaterial({ color: 0x6d6a66, metalness: 0.9, roughness: 0.5 });
  M.tank = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.3, roughness: 0.6 });
  M.battery = new THREE.MeshStandardMaterial({ color: 0x14161b, metalness: 0.2, roughness: 0.55 });
  M.batteryTop = new THREE.MeshStandardMaterial({ color: 0x2e6b3e, metalness: 0.3, roughness: 0.5 });
  M.coolant = new THREE.MeshStandardMaterial({ color: 0x1d4d6b, metalness: 0.2, roughness: 0.4 });
  M.hose = new THREE.MeshStandardMaterial({ color: 0x101114, metalness: 0.0, roughness: 0.85 });
  M.wire = new THREE.MeshStandardMaterial({ color: 0x22252c, metalness: 0.1, roughness: 0.8 });
  M.plate = new THREE.MeshStandardMaterial({ color: 0xd8dce0, metalness: 0.4, roughness: 0.4 });
  M.redAccent = new THREE.MeshStandardMaterial({ color: 0xbb0a30, metalness: 0.4, roughness: 0.4, emissive: 0x55001a, emissiveIntensity: 0.2 });
  return M;
}

// ---------- Hilfsgeometrien ----------
function rbox(w, h, d, r = 0.03, s = 3) { return new RoundedBoxGeometry(w, h, d, s, Math.min(r, Math.min(w, h, d) / 2 - 0.001)); }

class HelixCurve extends THREE.Curve {
  constructor(radius, height, turns) { super(); this.radius = radius; this.height = height; this.turns = turns; }
  getPoint(t, target = new THREE.Vector3()) {
    const a = 2 * Math.PI * this.turns * t;
    return target.set(Math.cos(a) * this.radius, t * this.height, Math.sin(a) * this.radius);
  }
}

function tubeFromPoints(points, radius, segs = 48, rad = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, segs, radius, rad, false);
}

// Seitliche Karosserie-Profilflaeche mit Radhaus-Ausschnitten
function bodySideShape(withArches = true) {
  const s = new THREE.Shape();
  const fx = DIM.length / 2 - 0.10;   // vorne
  const rx = -(DIM.length / 2 - 0.10); // hinten
  const y0 = 0.34, y1 = 0.99;         // Schweller / Guertellinie
  const archR = 0.44;
  s.moveTo(fx, y0);
  if (withArches) {
    // Vorderes Radhaus
    s.lineTo(DIM.frontAxleX + archR, y0);
    s.absarc(DIM.frontAxleX, y0, archR, Math.PI, 0, true);
    s.lineTo(DIM.rearAxleX - archR, y0);
    s.absarc(DIM.rearAxleX, y0, archR, Math.PI, 0, true);
  }
  s.lineTo(rx, y0);
  s.lineTo(rx, y1 - 0.06);
  s.quadraticCurveTo(rx + 0.1, y1, rx + 0.35, y1);
  s.lineTo(fx - 0.25, y1);
  s.quadraticCurveTo(fx, y1, fx, y1 - 0.12);
  s.lineTo(fx, y0);
  return s;
}

// ============================================================
// Haupt-Baufunktion
// ============================================================
export function buildCar({ shadows = true } = {}) {
  const M = createMaterials();
  const root = new THREE.Group();
  root.name = 'car';
  const parts = [];          // Registry aller Bauteile
  const paintMeshes = [];    // Alle lackierten Flaechen ( fuer Farbwechsel )
  const glassMeshes = [];
  const lightMeshes = [];    // zum Ein/Ausschalten
  const bodyShellMeshes = []; // fuer Transparenz/X-Ray
  const interiorGroup = new THREE.Group(); interiorGroup.name = 'interior';
  root.add(interiorGroup);

  function reg(obj, meta) {
    obj.userData.partId = meta.id;
    obj.traverse(o => {
      if (o.isMesh) {
        o.userData.partId = meta.id;
        o.castShadow = shadows; o.receiveShadow = shadows;
      }
    });
    const entry = {
      ...meta, obj,
      basePos: obj.position.clone(),
      explodeVec: new THREE.Vector3(...(meta.explode || [0, 0, 0])),
      delay: meta.delay || 0,
    };
    parts.push(entry);
    if (meta.paint) paintMeshes.push(obj);
    if (meta.glass) glassMeshes.push(obj);
    if (meta.light) lightMeshes.push(obj);
    if (meta.shell) bodyShellMeshes.push(obj);
    return obj;
  }

  const paint = (geo, meta) => { const m = new THREE.Mesh(geo, M.paint); m.castShadow = shadows; m.receiveShadow = shadows; return reg(m, { ...meta, paint: true, shell: meta.shell !== false }); };

  // ------------------------------------------------------------
  // 1) KAROSERIE-GRUNDKOEPER
  // ------------------------------------------------------------
  // Seitenwände (links/rechts) mit Radhäusern
  const sideGeo = new THREE.ExtrudeGeometry(bodySideShape(true), { depth: 0.055, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 3, curveSegments: 24 });
  sideGeo.translate(0, 0, -0.0275);
  const sideL = new THREE.Mesh(sideGeo, M.paint); sideL.position.z = DIM.width / 2 - 0.028;
  const sideR = new THREE.Mesh(sideGeo.clone(), M.paint); sideR.position.z = -(DIM.width / 2 - 0.028); sideR.scale.z = -1;
  root.add(sideL, sideR);
  reg(sideL, { id: 'side-l', label: 'Karosserie-Seitenwand links', group: 'Karosserie', func: 'Trägt Türöffnung, Radhaus und seitliche Kräfte; Basis der Insassenzelle.', pos: 'Links außen, zwischen Vorder- und Hinterrad', detail: 'Aus einer einzigen extrudierten Flächenkontur erzeugt (mit Radhaus-Ausschnitten) — stilisiert, nicht CAD-genau.', explode: [0, 0, 1.15], delay: 0.15, shell: true });
  reg(sideR, { id: 'side-r', label: 'Karosserie-Seitenwand rechts', group: 'Karosserie', func: 'Spiegelbildliche Seitenwand mit Türöffnung und Radhäusern.', pos: 'Rechts außen', detail: 'Wie links; bewusst gespiegelt.', explode: [0, 0, -1.15], delay: 0.15, shell: true });

  // Bodenwanne
  const floor = paint(rbox(DIM.length - 0.5, 0.05, DIM.width - 0.24, 0.02), { id: 'floor', label: 'Bodenwanne / Fahrgestell', group: 'Karosserie', func: 'Geschlossener Längsboden; leitet Aufprallkräfte und trägt Antriebsstrang, Sitze und Tank.', pos: 'Unter dem Innenraum, zwischen den Radhäusern', detail: 'Beim Facelift unverändert zur Plattform seit 1996.', explode: [0, -1.0, 0], delay: 0.5, shell: true });
  floor.position.y = 0.36;
  root.add(floor);

  // Frontwand (Brandwand) + Frontträger
  const firewall = paint(rbox(0.06, 0.62, DIM.width - 0.3, 0.02), { id: 'firewall', label: 'Brandwand', group: 'Karosserie', func: 'Trennt Motorraum und Innenraum; trägt Motorlager und Leitungen.', pos: 'Hinter dem Motor, unter der Windschutzscheibe', explode: [0.9, 0.15, 0], delay: 0.3, shell: true });
  firewall.position.set(0.52, 0.68, 0);
  root.add(firewall);

  // Heckwand unterhalb der Heckklappe
  const rearPanel = paint(rbox(0.07, 0.5, DIM.width - 0.34, 0.02), { id: 'rear-panel', label: 'Heckwand / Schlossträger', group: 'Karosserie', func: 'Trägt Heckklappe, Licht, Schloss und Verkleidung.', pos: 'Hinten, unter der Heckleuchtenflanke', explode: [-1.0, 0, 0], delay: 0.35, shell: true });
  rearPanel.position.set(-DIM.length / 2 + 0.16, 0.62, 0);
  root.add(rearPanel);

  // Insassenzelle (Dach + Säulen) als massiver, stilisierter Korpus.
  // Seitenprofil (Windschutzscheiben-Neigung, Dach, Heckscheiben-Neigung)
  // über die Breite extrudiert -> geschlossener, kohärenter Aufbau.
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(0.58, 0.93);    // unten vorne
  cabinShape.lineTo(0.05, 1.405);   // Dach vorne
  cabinShape.lineTo(-1.42, 1.405);  // Dach hinten
  cabinShape.lineTo(-1.95, 0.93);   // unten hinten
  cabinShape.lineTo(0.58, 0.93);
  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, { depth: DIM.width - 0.34, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, curveSegments: 4 });
  cabinGeo.translate(0, 0, -(DIM.width - 0.34) / 2);
  // dunkel getönter Glas-Canopy (Fenster), Dach oben als Lackfläche (siehe roof)
  const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x0d1117, metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.5, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false });
  const cabin = new THREE.Mesh(cabinGeo, canopyMat);
  cabin.castShadow = false; cabin.receiveShadow = false;
  reg(cabin, { id: 'cabin', label: 'Verglasung der Insassenzelle (Fenster)', group: 'Verglasung', func: 'Seiten-, Heck- und Dachscheiben als eine transparente Fläche; schließt den Fahrgastraum nach außen ab.', pos: 'Oberhalb der Türen, von der Windschutzscheibe bis zur Heckklappe', detail: 'Beim Dreitürer mit breiten C-Säulen — Coupé-Silhouette. Stilisiert, nicht CAD-genau.', explode: [0, 1.15, 0], delay: 0.1, shell: true, glass: true });
  root.add(cabin);
  glassMeshes.push(cabin);
  // Dach als eigenes Teil (für Transparenz-/Innenraumansicht + Explosion)
  const roof = paint(rbox(1.5, 0.06, DIM.width - 0.40, 0.025), { id: 'roof', label: 'Dachhaut', group: 'Karosserie', func: 'Verschließt die Insassenzelle; trägt Dachhimmel und Regenwasser-Rinnen.', pos: 'Oberste Fläche der Insassenzelle', detail: 'Beim Dreitürer mit markanten, breiten C-Säulen — Coupé-Silhouette.', explode: [0, 1.3, 0], delay: 0.08, shell: true });
  roof.position.set(-0.68, DIM.height - 0.02, 0);
  root.add(roof);

  // Schweller
  for (const [zz, tag] of [[1, 'links'], [-1, 'rechts']]) {
    const sill = paint(rbox(DIM.length - 1.4, 0.09, 0.1, 0.03), { id: `sill-${tag}`, label: `Seitenschweller ${tag}`, group: 'Karosserie', func: 'Längsträger der Schwellerpartie; öffnet sich als Türöffnung, leitet Seiten crash.', pos: `${tag} unterhalb der Türöffnung`, detail: 'Rost klassischer Schwachpunkt (unter Schutzleisten verborgen).', explode: [0, -0.5, zz * 0.8], delay: 0.45, shell: true });
    sill.position.set(0, 0.36, zz * (DIM.width / 2 - 0.05));
    root.add(sill);
  }

  // Kotflügel-Verlängerungen (deutliche Radlauf-Kontur)
  for (const [xx, tag] of [[DIM.frontAxleX, 'vorn'], [DIM.rearAxleX, 'hinten']]) {
    for (const zz of [1, -1]) {
      const flare = paint(new THREE.TorusGeometry(0.46, 0.045, 10, 28, Math.PI), { id: `flare-${tag}-${zz > 0 ? 'l' : 'r'}`, label: `Radlaufblende ${tag} ${zz > 0 ? 'links' : 'rechts'}`, group: 'Karosserie', func: 'Abdeckung der Radhauskante; schützt Lack und leitet Luft um das Rad.', pos: `${tag} Radhaus, ${zz > 0 ? 'links' : 'rechts'}`, explode: [0, 0.25, zz * 0.7], delay: 0.4, shell: true });
      flare.position.set(xx, DIM.wheelRadius + 0.02, zz * (DIM.width / 2 - 0.02));
      flare.rotation.z = zz > 0 ? 0 : Math.PI; // half torus opening downward
      root.add(flare);
    }
  }

  // ------------------------------------------------------------
  // 2) MOTORHAUBE (öffnbar)
  // ------------------------------------------------------------
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0.62, 0.995, 0); // Scharnier hinten (bei der Windschutzscheibe)
  root.add(hoodPivot);
  const hood = paint(rbox(1.34, 0.045, DIM.width - 0.36, 0.02), { id: 'hood', label: 'Motorhaube', group: 'Türen & Verschlüsse', func: 'verschließt den Motorraum; Scharnier hinten, Öffnung nach vorne/oben.', pos: 'Front, zwischen Windschutzscheibe und Frontstoßfänger', detail: 'Beim 8L ohne Gasfedern — Feststellhaken; hier als Öffnungsanimation dargestellt.', explode: [0.75, 0.55, 0], delay: 0.05, shell: true });
  hood.position.set(-0.67, 0, 0); // relativ zum Pivot (nach vorne)
  hoodPivot.add(hood);
  // Haube-Verriegelung
  const hoodCatch = reg(new THREE.Mesh(rbox(0.1, 0.06, 0.12, 0.02), M.engineDark), { id: 'hood-catch', label: 'Haubenhalter / Schloss', group: 'Türen & Verschlüsse', func: 'Hält die geschlossene Motorhaube arretiert.', pos: 'Frontmitte, auf der Frontwand', explode: [0.9, 0.4, 0], delay: 0.2 });
  hoodCatch.position.set(1.9, 0.93, 0);
  root.add(hoodCatch);

  // ------------------------------------------------------------
  // 3) TÜREN (öffnbar, lange Dreitürer-Türen)
  // ------------------------------------------------------------
  const doors = [];
  for (const zz of [1, -1]) {
    const tag = zz > 0 ? 'vorn links' : 'vorn rechts';
    const side = zz > 0 ? 'links' : 'rechts';
    const pivot = new THREE.Group();
    pivot.position.set(1.02, 0, zz * (DIM.width / 2 - 0.03)); // Scharnier an der Türrückkante? -> Dreitürer: Tür scharniert vorn
    pivot.position.set(0.62, 0, zz * (DIM.width / 2 - 0.03)); // Scharnier VORNE (Türöffnung nach hinten)
    root.add(pivot);
    // Türblatt (unterhalb der Gürtellinie)
    const doorPanel = paint(rbox(1.62, 0.62, 0.06, 0.03), { id: `door-${side}`, label: `Tür ${side}`, group: 'Türen & Verschlüsse', func: 'Lange Dreitürer-Tür; trägt Fenster, Schloss, Seitenteile und Aufprallträger.', pos: `${side}, zwischen A- und C-Säule`, detail: 'Beim 8L nur eine Tür pro Seite — daher das lange Türblatt und der rahmenlose Fensterlook.', explode: [0.15, 0, zz * 1.05], delay: 0.05, shell: true });
    doorPanel.position.set(-0.81, 0.66, 0); // relativ zum Pivot (nach hinten)
    pivot.add(doorPanel);
    // Türfenster (Glas)
    const dg = new THREE.Mesh(rbox(1.5, 0.5, 0.02, 0.01), M.glass);
    dg.position.set(-0.81, 1.22, 0); dg.userData.partId = `door-glass-${side}`;
    pivot.add(dg); glassMeshes.push(dg);
    parts.push({ id: `door-glass-${side}`, label: `Seitenglas ${side}`, group: 'Verglasung', func: 'Fahrzeugfenster der Tür; aus Sicherheitsgründen ESG/VSG.', pos: `${side} in der Tür`, explode: [0.15, 0.3, zz * 1.0], delay: 0.1, obj: dg, basePos: dg.position.clone(), explodeVec: new THREE.Vector3(0.15, 0.3, zz * 1.0), glass: true });
    // Türgriff (außen, chrom)
    const handle = reg(new THREE.Mesh(rbox(0.22, 0.05, 0.05, 0.02), M.chrome), { id: `handle-${side}`, label: `Türgriff ${side}`, group: 'Türen & Verschlüsse', func: 'Bedient den Türverriegelungsmechanismus.', pos: `${side} außen, B-Säulen-Höhe`, explode: [0, 0.2, zz * 1.2], delay: 0.2 });
    handle.position.set(-0.35, 0.86, zz * 0.05);
    pivot.add(handle);
    // Außenspiegel
    const mirrorArm = reg(new THREE.Mesh(rbox(0.05, 0.05, 0.16, 0.02), M.blackTrim), { id: `mirror-${side}`, label: `Außenspiegel ${side}`, group: 'Karosserie', func: 'Rückwärtsicht; elektrisch anstellbar und beheizbar.', pos: `${side} an der Türvorderecke/A-Säule`, explode: [0.3, 0.35, zz * 0.9], delay: 0.15 });
    mirrorArm.position.set(0.05, 1.06, zz * 0.14);
    pivot.add(mirrorArm);
    const mirrorHead = new THREE.Mesh(rbox(0.2, 0.13, 0.05, 0.03), M.paintBlack);
    mirrorHead.position.set(0.05, 1.1, zz * 0.26); mirrorHead.userData.partId = `mirror-${side}`;
    pivot.add(mirrorHead);
    doors.push({ pivot, side, open: 0 });
  }

  // ------------------------------------------------------------
  // 4) HECKKLAPPE (öffnbar)
  // ------------------------------------------------------------
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-1.62, DIM.height - 0.06, 0); // Scharnier oben
  root.add(tailPivot);
  const tailPanel = paint(rbox(0.06, 0.42, DIM.width - 0.4, 0.02), { id: 'tailgate', label: 'Heckklappe', group: 'Türen & Verschlüsse', func: 'Schließt Kofferraum und Heckpartie; trägt Glas, Schloss und Leuchten.', pos: 'Heck, zwischen den Heckleuchten', detail: 'Beim Dreitürer großflächig; Gasfedern halten sie offen.', explode: [-0.85, 0.5, 0], delay: 0.1, shell: true });
  tailPanel.position.set(0, -0.3, 0);
  tailPivot.add(tailPanel);
  const tailGlass = new THREE.Mesh(rbox(0.02, 0.5, DIM.width - 0.55, 0.01), M.glassDark);
  tailGlass.position.set(0.01, -0.28, 0); tailGlass.userData.partId = 'tailgate-glass';
  tailPivot.add(tailGlass); glassMeshes.push(tailGlass);
  parts.push({ id: 'tailgate-glass', label: 'Heckscheibe (in Heckklappe)', group: 'Verglasung', func: 'Heckscheibe mit Heizdraht (Enteisung); in der Heckklappe verglast.', pos: 'Heck, in der Heckklappe', explode: [-0.9, 0.55, 0], delay: 0.15, obj: tailGlass, basePos: tailGlass.position.clone(), explodeVec: new THREE.Vector3(-0.9, 0.55, 0), glass: true });
  // Dritter Bremslicht
  const bsl = reg(new THREE.Mesh(rbox(0.05, 0.06, 0.4, 0.02), M.taillight), { id: 'brake-light-3rd', label: 'Third-Bremslicht-Hohe', group: 'Beleuchtung', func: 'Zusätzliche Bremsleuchte zur Sichtbarkeit.', pos: 'Heck, oben über der Hecklauter', detail: 'Rostprobleme in der Nähe der 3. Bremsleuchte sind bekannt.', explode: [-1.0, 0.7, 0], delay: 0.2, light: true });
  bsl.position.set(-0.05, 0.02, 0);
  tailPivot.add(bsl);

  // ------------------------------------------------------------
  // 5) VERGLASUNG (Front/Heck)
  // ------------------------------------------------------------
  // Windschutzscheibe wird vom Glas-Canopy (cabin) abgedeckt — separates Teil entfällt.

  // ------------------------------------------------------------
  // 6) STOSSFAENGER + GRILL + KENNZEICHEN
  // ------------------------------------------------------------
  const frontBumper = paint(rbox(0.3, 0.42, DIM.width + 0.02, 0.09), { id: 'bumper-front', label: 'Frontstoßfänger', group: 'Stoßfänger', func: 'Aufnahme für Fußgängerschutz, Kühlerluft und Aufprallabsorption.', pos: 'Front, unterhalb der Scheinwerfer', detail: 'Facelift: Nasenform mit breiterem Lufteinlass; NSW integriert.', explode: [1.1, -0.05, 0], delay: 0.05, shell: true });
  frontBumper.position.set(DIM.length / 2 - 0.12, 0.5, 0);
  root.add(frontBumper);
  const rearBumper = paint(rbox(0.26, 0.4, DIM.width + 0.02, 0.08), { id: 'bumper-rear', label: 'Heckstoßfänger', group: 'Stoßfänger', func: 'Heckaufprallabsorption; trägt Kennzeichen und Sensoren.', pos: 'Heck, unterhalb der Rückleuchten', explode: [-1.1, -0.05, 0], delay: 0.05, shell: true });
  rearBumper.position.set(-DIM.length / 2 + 0.1, 0.48, 0);
  root.add(rearBumper);

  // Kühlergrill (8L: schmale Lücke zwischen Scheinwerfern + Unterhalter)
  const grille = reg(new THREE.Mesh(rbox(0.05, 0.16, 0.9, 0.02), M.blackTrim), { id: 'grille', label: 'Kühlergrill', group: 'Karosserie', func: 'Luftansaugung für den Kühler; Rahmenuptung der Front.', pos: 'Frontmitte, zwischen den Scheinwerfern', explode: [1.0, 0.1, 0], delay: 0.15, shell: true });
  grille.position.set(DIM.length / 2 - 0.24, 0.82, 0);
  root.add(grille);
  // Grill-Lamellen
  for (let i = 0; i < 4; i++) {
    const slat = reg(new THREE.Mesh(rbox(0.03, 0.02, 0.86, 0.008), M.chrome), { id: `grille-slat-${i + 1}`, label: `Grill-Lamelle ${i + 1}`, group: 'Karosserie', func: 'Zierelement und Luftlenkung im Grillrahmen.', pos: `Front, Lamelle ${i + 1} von oben`, explode: [1.0, 0.1 + i * 0.03, 0], delay: 0.2 });
    slat.position.set(DIM.length / 2 - 0.235, 0.86 - i * 0.038, 0);
    root.add(slat);
  }
  // Audi-Ringe (4chrome Ringe)
  const rings = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 10, 32), M.chrome);
    ring.position.x = (i - 1.5) * 0.085;
    ring.userData.partId = 'rings';
    rings.add(ring);
  }
  reg(rings, { id: 'rings', label: 'Audi-Ringe (Kühlergrill-Emblem)', group: 'Karosserie', func: 'Markenzeichen: vier verbundene Ringe für die vier Gründungsmarken (Auto Union).', pos: 'Front, auf dem Grilleinsatz', detail: 'Deskriptive Verwendung des Namens zur Fahrzeugidentifikation.', explode: [1.15, 0.15, 0], delay: 0.1 });
  rings.position.set(DIM.length / 2 - 0.2, 0.82, 0);
  root.add(rings);

  // Kennzeichen
  const plateF = reg(new THREE.Mesh(rbox(0.02, 0.13, 0.34, 0.01), M.plate), { id: 'plate-front', label: 'Kennzeichenhalter (vorn)', group: 'Karosserie', func: 'Halterung und Beleuchtung des vorderen Kennzeichens.', pos: 'Frontstoßfänger, mittig', explode: [1.2, -0.1, 0], delay: 0.2 });
  plateF.position.set(DIM.length / 2 + 0.02, 0.42, 0);
  root.add(plateF);
  const plateR = reg(new THREE.Mesh(rbox(0.02, 0.13, 0.34, 0.01), M.plate), { id: 'plate-rear', label: 'Kennzeichen (hinten)', group: 'Karosserie', func: 'Kennzeichenhalterung in der Heckklappe/Stoßfängerpartie.', pos: 'Heck, über dem Stoßfänger', explode: [-1.2, -0.05, 0], delay: 0.2 });
  plateR.position.set(-DIM.length / 2 - 0.01, 0.62, 0);
  root.add(plateR);

  // ------------------------------------------------------------
  // 7) BELEUCHTUNG (Facelift: Klarglas-Doppelscheinwerfer, NSW in der Schürze)
  // ------------------------------------------------------------
  for (const zz of [1, -1]) {
    const side = zz > 0 ? 'links' : 'rechts';
    // Scheinwerfer-Gehäuse
    const hlHouse = reg(new THREE.Mesh(rbox(0.1, 0.2, 0.42, 0.04), M.blackTrim), { id: `headlight-housing-${side}`, label: `Scheinwerfer ${side} (Facelift-Klarglas)`, group: 'Beleuchtung', func: 'Abblend-/Fernlicht; Facelift mit Doppelscheinwerfer hinter Klarglas (optisch an A4 B6 angenähert), optional Xenon (D2S).', pos: `Front, ${side} Ecke`, detail: 'Halogen: H1 (Abblendung)/H7 (Fernlicht); Xenon: D2S.', explode: [0.9, 0.15, zz * 0.5], delay: 0.1, light: true });
    hlHouse.position.set(DIM.length / 2 - 0.18, 0.8, zz * 0.55);
    root.add(hlHouse);
    // Doppelte runde Leuchteinheiten (Facelift-Merkmal)
    for (let k = 0; k < 2; k++) {
      const lamp = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), M.headlight), { id: `headlight-lamp-${side}-${k + 1}`, label: `Leuchteinheit ${side} ${k + 1}`, group: 'Beleuchtung', func: 'Reflektor/Einsatzeinheit des Scheinwerfers.', pos: `Scheinwerfer ${side}, ${k + 1}. Einheit`, explode: [1.0, 0.2, zz * 0.55], delay: 0.15, light: true });
      lamp.position.set(DIM.length / 2 - 0.14, 0.8, zz * (0.45 + k * 0.19));
      lamp.rotation.z = Math.PI / 2;
      root.add(lamp);
    }
    // Nebelscheinwerfer (Facelift: in der Stoßfängernase)
    const fog = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), M.headlight), { id: `fog-${side}`, label: `Nebelscheinwerfer ${side}`, group: 'Beleuchtung', func: 'H7-Nebelscheinwerfer zur Leuchtweite bei Nebel; Facelift in der unteren Stoßfängernase (vorher teils im Haupt-Scheinwerfer).', pos: `Frontstoßfänger, ${side} unten`, explode: [1.0, -0.2, zz * 0.4], delay: 0.2, light: true });
    fog.position.set(DIM.length / 2 - 0.02, 0.36, zz * 0.6);
    fog.rotation.z = Math.PI / 2;
    root.add(fog);
    // Rückleuchte (Facelift: neuerlichtsignatur)
    const tl = reg(new THREE.Mesh(rbox(0.06, 0.24, 0.16, 0.03), M.taillight), { id: `taillight-${side}`, label: `Rückleuchte ${side}`, group: 'Beleuchtung', func: 'Schlusslicht/Bremslicht/Blitzer; Facelift mit überarbeiteter Lichtsignatur und weißem Rückfahrscheinwerfer.', pos: `Heck, ${side} Ecke`, explode: [-0.9, 0.2, zz * 0.5], delay: 0.1, light: true });
    tl.position.set(-DIM.length / 2 + 0.1, 0.78, zz * 0.72);
    root.add(tl);
    const tlWhite = reg(new THREE.Mesh(rbox(0.05, 0.1, 0.1, 0.02), M.taillightWhite), { id: `reverse-light-${side}`, label: `Rückfahrscheinwerfer ${side}`, group: 'Beleuchtung', func: 'Leuchtet beim Einlegen des Rückwärtsgangs.', pos: `Heck, ${side}`, explode: [-0.95, 0.1, zz * 0.55], delay: 0.15, light: true });
    tlWhite.position.set(-DIM.length / 2 + 0.08, 0.6, zz * 0.74);
    root.add(tlWhite);
  }

  // Wiper + Antenne + Tankdeckel + Endrohre
  for (const zz of [1, -1]) {
    const wiper = reg(new THREE.Mesh(rbox(0.5, 0.015, 0.03, 0.006), M.blackTrim), { id: `wiper-${zz > 0 ? 'l' : 'r'}`, label: `Scheibenwischer ${zz > 0 ? 'links' : 'rechts'}`, group: 'Karosserie', func: 'Reinigt die Windschutzscheibe.', pos: 'Front, unterhalb der Windschutzscheibe', explode: [0.5, 0.6, zz * 0.3], delay: 0.25 });
    wiper.position.set(0.52, 1.0, zz * 0.3); wiper.rotation.z = 0.25;
    root.add(wiper);
  }
  const antenna = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.3, 8), M.blackTrim), { id: 'antenna', label: 'Antenne', group: 'Elektrik', func: 'Radio-/EMV-Antenne.', pos: 'Hinten auf dem Dach', explode: [-0.6, 0.9, 0], delay: 0.3 });
  antenna.position.set(-1.45, DIM.height + 0.13, 0.5);
  root.add(antenna);
  const fuelCap = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), M.blackTrim), { id: 'fuel-cap', label: 'Kraftstoffdeckel', group: 'Kraftstoffsystem', func: 'Verschluss der Tanköffnung (Diesel, 55 l).', pos: 'Hinten rechts, in der Seitenwand', explode: [0, 0.2, -1.0], delay: 0.3 });
  fuelCap.position.set(-1.62, 0.82, -(DIM.width / 2 + 0.01));
  fuelCap.rotation.x = Math.PI / 2;
  root.add(fuelCap);
  for (const zz of [1, -1]) {
    const tip = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 16), M.chrome), { id: `exhaust-tip-${zz > 0 ? 'l' : 'r'}`, label: `Endrohr ${zz > 0 ? 'links' : 'rechts'}`, group: 'Abgasanlage', func: 'Endschall und Auslass der Abgase.', pos: `Heckunterseite, ${zz > 0 ? 'links' : 'rechts'}`, explode: [-1.0, -0.3, zz * 0.4], delay: 0.35 });
    tip.position.set(-DIM.length / 2 + 0.05, 0.3, zz * 0.5);
    tip.rotation.z = Math.PI / 2;
    root.add(tip);
  }

  // ------------------------------------------------------------
  // 8) RÄDER + BREMSen (4 Ecken)
  // ------------------------------------------------------------
  const wheelPositions = [
    { x: DIM.frontAxleX, z: DIM.width / 2 - 0.09, tag: 'vorn-links', side: 1 },
    { x: DIM.frontAxleX, z: -(DIM.width / 2 - 0.09), tag: 'vorn-rechts', side: -1 },
    { x: DIM.rearAxleX, z: DIM.width / 2 - 0.09, tag: 'hinten-links', side: 1 },
    { x: DIM.rearAxleX, z: -(DIM.width / 2 - 0.09), tag: 'hinten-rechts', side: -1 },
  ];
  for (const wp of wheelPositions) {
    const wg = new THREE.Group();
    wg.position.set(wp.x, DIM.wheelRadius, wp.z);
    root.add(wg);
    // Reifen (Lathe-Profil für abgerundete Flanken)
    const tirePts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const r = DIM.wheelRadius - 0.055 + Math.sin(t * Math.PI) * 0.055;
      tirePts.push(new THREE.Vector2(r, (t - 0.5) * DIM.wheelWidth));
    }
    const tire = reg(new THREE.Mesh(new THREE.LatheGeometry(tirePts, 30), M.tire), { id: `tire-${wp.tag}`, label: `Reifen ${wp.tag}`, group: 'Räder & Reifen', func: `Fahrzeugbereifung; OE-Größen 185/65 R15 bis 195/65 R15, Option bis 225/45 R17.`, pos: `${wp.tag}, ${wp.side > 0 ? 'links' : 'rechts'}`, detail: 'Reifen sind Verschleißteile; alterationsmäßig prüfen.', explode: [0, 0, wp.side * 0.95], delay: 0.1 });
    tire.rotation.x = Math.PI / 2;
    wg.add(tire);
    // Felge (Scheibe + Speichen + Nabe)
    const rimFace = reg(new THREE.Mesh(new THREE.CylinderGeometry(DIM.wheelRadius - 0.07, DIM.wheelRadius - 0.07, 0.06, 24), M.rim), { id: `rim-${wp.tag}`, label: `Leichtmetallfelge ${wp.tag}`, group: 'Räder & Reifen', func: 'Trägt Reifen übertragt Antriebs- und Bremskräfte; OE 6J×15 ET38, 5×100.', pos: `${wp.tag}`, detail: 'Stahllfelgen mit Radkappen bei Basisausstattung; Alus optional.', explode: [0, 0, wp.side * 1.1], delay: 0.15 });
    rimFace.rotation.x = Math.PI / 2; rimFace.position.z = wp.side * 0.02;
    wg.add(rimFace);
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(rbox(0.05, DIM.wheelRadius - 0.12, 0.03, 0.01), M.rimDark);
      const a = (s / 5) * Math.PI * 2;
      spoke.position.set(Math.cos(a) * (DIM.wheelRadius - 0.16) * 0.55, Math.sin(a) * (DIM.wheelRadius - 0.16) * 0.55, wp.side * 0.03);
      spoke.rotation.z = a + Math.PI / 2;
      spoke.userData.partId = `rim-${wp.tag}`;
      wg.add(spoke);
    }
    const hub = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), M.rimDark), { id: `hub-${wp.tag}`, label: `Radnabe ${wp.tag}`, group: 'Räder & Reifen', func: 'Trägt Radlager und Bremsscheibe; hier als Nabe dargestellt.', pos: `${wp.tag}`, explode: [0, 0, wp.side * 0.7], delay: 0.25 });
    hub.rotation.x = Math.PI / 2;
    wg.add(hub);
    // Bremsscheibe
    const disc = reg(new THREE.Mesh(new THREE.CylinderGeometry(DIM.wheelRadius - 0.09, DIM.wheelRadius - 0.09, 0.022, 28), M.brakeDisc), { id: `disc-${wp.tag}`, label: `Bremsscheibe ${wp.tag}`, group: 'Bremsanlage', func: wp.x > 0 ? 'Belüftete Scheibe 256×22 mm (Option 280×22 mm), innenbelüftet.' : 'Massive Scheibe 232×9 mm.', pos: `${wp.tag}, hinter der Felge`, detail: 'PR-Codes (Aufkleben im Serviceheft) identifizieren die konkrete Anlage.', explode: [0, 0, wp.side * 0.55], delay: 0.3 });
    disc.rotation.x = Math.PI / 2;
    wg.add(disc);
    // Bremssattel
    const cal = reg(new THREE.Mesh(rbox(0.16, 0.2, 0.09, 0.03), M.brakeCaliper), { id: `caliper-${wp.tag}`, label: `Bremssattel ${wp.tag}`, group: 'Bremsanlage', func: 'Hydraulischer Festscheiben-Sattel mit Schwimmzylinder; wirkt auf die Beläge.', pos: `${wp.tag}, an der Radnabe`, explode: [0, 0.25, wp.side * 0.5], delay: 0.35 });
    cal.position.set(0, 0.12, wp.side * 0.01);
    wg.add(cal);
  }

  // ------------------------------------------------------------
  // 9) MOTORRAUM (1.9 TDI PD, quer)
  // ------------------------------------------------------------
  const engineGroup = new THREE.Group(); engineGroup.position.set(1.05, 0.52, 0);
  root.add(engineGroup);
  const block = reg(new THREE.Mesh(rbox(0.62, 0.5, 0.5, 0.04), M.engineBlock), { id: 'engine-block', label: 'Motorblock (1.9 TDI)', group: 'Motor', func: 'Gussrahmen mit 4 Zylindern in Reihe; Bohrung 79.5 mm, Hub 95.5 mm, 1896 cm³.', pos: 'Motorraum, quer hinter der Frontachse', detail: 'Interferenzmotor — Zahnriemen riss = Ventilschaden.', explode: [0.35, 1.0, 0], delay: 0.05 });
  engineGroup.add(block);
  const head = reg(new THREE.Mesh(rbox(0.64, 0.14, 0.52, 0.03), M.engineHead), { id: 'cylinder-head', label: 'Zylinderkopf', group: 'Motor', func: 'Trägt Ventile, Einspritzdüsen (PD) und Kanäle; Verbrennungsraumoberkante.', pos: 'Auf dem Motorblock', explode: [0.35, 1.35, 0], delay: 0.1 });
  head.position.y = 0.32;
  engineGroup.add(head);
  const cover = reg(new THREE.Mesh(rbox(0.6, 0.06, 0.46, 0.02), M.engineCover), { id: 'valve-cover', label: 'Ventildeckel', group: 'Motor', func: ' verschließt den Zylinderkopfraum; trägt Ölfüllstutzen und Dichtungen.', pos: 'Oberseite des Zylinderkopfs', explode: [0.35, 1.55, 0], delay: 0.15 });
  cover.position.y = 0.42;
  engineGroup.add(cover);
  const oilPan = reg(new THREE.Mesh(rbox(0.56, 0.16, 0.44, 0.03), M.engineDark), { id: 'oil-pan', label: 'Ölwanne', group: 'Motor', func: 'Motoröl-Vorratssammelbehälter unterhalb des Blocks.', pos: 'Unterseite des Motors', explode: [0.3, -0.9, 0], delay: 0.2 });
  oilPan.position.y = -0.33;
  engineGroup.add(oilPan);
  // Glühstopfen + Einspritzdüsen (je 4)
  for (let i = 0; i < 4; i++) {
    const gp = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 10), M.alu), { id: `glow-plug-${i + 1}`, label: `Glühstopfen ${i + 1}`, group: 'Motor', func: 'Vorheizung der Verbrennungsräume für kalten Start.', pos: 'Zylinderkopf, Zylinder ' + (i + 1), explode: [0.2 + i * 0.05, 1.5, 0], delay: 0.25 });
    gp.position.set(-0.22 + i * 0.15, 0.30, 0.12);
    engineGroup.add(gp);
    const inj = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), M.alu), { id: `injector-${i + 1}`, label: `Einspritzdüse (Pumpe-Düse) ${i + 1}`, group: 'Motor', func: 'PD-Einspritzdüse im Zylinderkopf, von der Nockenwelle angestoßen.', pos: 'Zylinderkopf, Zylinder ' + (i + 1), detail: 'Verschleiß an Nockenwelle/Tassenstößel — Öl nach VW-Norm 505.01.', explode: [0.2 + i * 0.05, 1.45, 0.1], delay: 0.25 });
    inj.position.set(-0.22 + i * 0.15, 0.32, -0.1);
    engineGroup.add(inj);
  }
  // Ansaugtrakt + Turbolader
  const intake = reg(new THREE.Mesh(rbox(0.3, 0.16, 0.3, 0.04), M.engineDark), { id: 'intake-manifold', label: 'Ansaugkrümmer', group: 'Turbolader & Ladezug', func: 'Verteilt die komprimierte Luft auf die Zylinder.', pos: 'Motorentseite,_abgasseitig', explode: [-0.5, 0.9, 0.4], delay: 0.2 });
  intake.position.set(-0.42, 0.18, 0);
  engineGroup.add(intake);
  const turboComp = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 20), M.alu), { id: 'turbo-compressor', label: 'Turbolader — Verdichter', group: 'Turbolader & Ladezug', func: 'Komprimiert die Ansaugluft (beim 110-PS-AHF mit variabler Turbinengeometrie/VNT).', pos: 'Abgaskrümmer-Seite des Motors', detail: 'VNT-Steller/Ventil sind schwachstelle bei Veralterung.', explode: [-0.7, 0.7, 0.5], delay: 0.15 });
  turboComp.position.set(-0.5, 0.05, 0.22);
  turboComp.rotation.z = Math.PI / 2;
  engineGroup.add(turboComp);
  const turboTurb = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.12, 20), M.exhaustHot), { id: 'turbo-turbine', label: 'Turbolader — Turbine', group: 'Turbolader & Ladezug', func: 'Abgasturbine nutzt die Abgasenergie zum Laden.', pos: 'Am Abgaskrümmer', explode: [-0.8, 0.5, 0.5], delay: 0.2 });
  turboTurb.position.set(-0.62, -0.05, 0.22);
  turboTurb.rotation.z = Math.PI / 2;
  engineGroup.add(turboTurb);
  const actuator = reg(new THREE.Mesh(rbox(0.08, 0.08, 0.06, 0.02), M.alu), { id: 'turbo-actuator', label: 'Lader-Steller (VNT-Aktuator)', group: 'Turbolader & Ladezug', func: 'Stellt die Turbinengeometrie/Drucksteuerscheibe ein.', pos: 'Am Turbolader', explode: [-0.75, 0.85, 0.55], delay: 0.2 });
  actuator.position.set(-0.55, 0.2, 0.3);
  engineGroup.add(actuator);
  const exhaustManifold = reg(new THREE.Mesh(tubeFromPoints([[0.3, 0.05, 0.2], [0.42, 0.0, 0.24], [0.5, -0.08, 0.24]], 0.045, 16), M.exhaustHot), { id: 'exhaust-manifold', label: 'Abgaskrümmer', group: 'Abgasanlage', func: 'Sammelt Abgase der Zylinder und führt sie zur Turbine.', pos: 'Abgasseite des Motors', explode: [0.5, 0.4, 0.6], delay: 0.25 });
  engineGroup.add(exhaustManifold);
  // Ladeluftkühler + Schläuche
  const ic = reg(new THREE.Mesh(rbox(0.06, 0.3, 0.7, 0.02), M.alu), { id: 'intercooler', label: 'Ladeluftkühler (LKK)', group: 'Turbolader & Ladezug', func: 'Kühlt die komprimierte Frischluft (höhere Dichte, mehr Leistung).', pos: 'Hinter dem Kühlergrill, frontseitig', explode: [1.0, 0.3, 0], delay: 0.15 });
  ic.position.set(0.95, 0.1, 0);
  engineGroup.add(ic);
  const chargePipe = reg(new THREE.Mesh(tubeFromPoints([[0.9, 0.15, 0.2], [0.6, 0.3, 0.3], [0.2, 0.32, 0.25], [-0.35, 0.25, 0.1]], 0.04, 24), M.hose), { id: 'charge-pipe', label: 'Ladeluftleitung', group: 'Turbolader & Ladezug', func: 'Führt die Ladeluft vom Lader/LKK zum Ansaugkrümmer.', pos: 'Über dem Motor', explode: [0.2, 0.8, 0.4], delay: 0.2 });
  engineGroup.add(chargePipe);
  // Batterie, Lichtmaschine, Anlasser
  const battery = reg(new THREE.Mesh(rbox(0.24, 0.2, 0.17, 0.02), M.battery), { id: 'battery', label: 'Batterie (12-V)', group: 'Elektrik', func: 'Startbatterie; Spannungsversorger für Glühstopfen, Vorheizen und Elektronik.', pos: 'Motorraum, Seite', explode: [0.6, 0.6, -0.6], delay: 0.25 });
  battery.position.set(0.45, 0.25, -0.42);
  engineGroup.add(battery);
  const batTop = new THREE.Mesh(rbox(0.24, 0.03, 0.17, 0.01), M.batteryTop); batTop.position.set(0.45, 0.36, -0.42); batTop.userData.partId = 'battery'; engineGroup.add(batTop);
  const alternator = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 16), M.alu), { id: 'alternator', label: 'Lichtmaschine', group: 'Elektrik', func: 'Lädt die Batterie während des Betriebs.', pos: 'Motor, keilriemengetrieben', explode: [0.5, 0.5, -0.5], delay: 0.3 });
  alternator.position.set(0.1, -0.1, -0.35);
  alternator.rotation.z = Math.PI / 2;
  engineGroup.add(alternator);
  const starter = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), M.engineDark), { id: 'starter', label: 'Anlasser', group: 'Elektrik', func: 'Versetzt den Motor zum Startvorgang.', pos: 'Übergang Motor/Getriebe', explode: [0.2, -0.6, -0.5], delay: 0.35 });
  starter.position.set(-0.35, -0.25, -0.2);
  starter.rotation.z = Math.PI / 2;
  engineGroup.add(starter);
  // Kühler + Lüfter
  const radiator = reg(new THREE.Mesh(rbox(0.05, 0.42, 0.8, 0.02), M.alu), { id: 'radiator', label: 'Kühler (Wasserkühler)', group: 'Kühlsystem', func: 'Kühlt das Motorkühlmittel (Luft durch beim Fahrtwind/Lüfter).', pos: 'Ganz front, hinter dem Grill', explode: [1.1, 0.2, 0], delay: 0.1 });
  radiator.position.set(1.15, 0.12, 0);
  engineGroup.add(radiator);
  const fan = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 8), M.plastic), { id: 'fan', label: 'Lüfter', group: 'Kühlsystem', func: 'Zwangsduchluft durch den Kühler bei Standbetrieb.', pos: 'Hinter dem Kühler', explode: [0.9, 0.3, 0], delay: 0.15 });
  fan.position.set(1.0, 0.12, 0); fan.rotation.z = Math.PI / 2;
  engineGroup.add(fan);
  const expansion = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 14), M.coolant), { id: 'expansion-tank', label: 'Kühlmittelausgleichsbehälter', group: 'Kühlsystem', func: 'Ausgleichsbehälter für das Kühlmittel (Kühlwasserausdehnung).', pos: 'Motorraum, seite', explode: [0.6, 0.5, 0.5], delay: 0.3 });
  expansion.position.set(0.7, 0.24, 0.4);
  engineGroup.add(expansion);
  // Motorlager
  for (const zz of [1, -1]) {
    const mount = reg(new THREE.Mesh(rbox(0.12, 0.1, 0.1, 0.03), M.rubber), { id: `engine-mount-${zz > 0 ? 'l' : 'r'}`, label: `Motorlager ${zz > 0 ? 'links' : 'rechts'}`, group: 'Antriebsstrang', func: 'Entkoppelt Motor-Schwingungen von der Karosserie.', pos: 'Unterseite des Motors', detail: 'Lagerschaden引起 Vibrationen beim Leerlauf/Anfahren.', explode: [0.3, -0.8, zz * 0.4], delay: 0.4 });
    mount.position.set(0, -0.42, zz * 0.3);
    engineGroup.add(mount);
  }

  // Abgasanlage (unter dem Boden)
  const exhaustFront = reg(new THREE.Mesh(tubeFromPoints([[0.7, 0.3, 0.2], [0.2, 0.26, 0.3], [-0.4, 0.24, 0.3], [-1.0, 0.24, 0.35], [-1.6, 0.26, 0.4]], 0.04, 40), M.exhaust), { id: 'exhaust-front-pipe', label: 'Hauptdämpfer (Vorkat-/ZW-Kat-Bereich)', group: 'Abgasanlage', func: 'Kat- und Dämpferbereich; Dämpft Motorgeräusche und reinigt die Abgase (Oxy-Kat).', pos: 'Unter dem Fahrzeug, längs', explode: [0, -0.9, 0.3], delay: 0.3 });
  root.add(exhaustFront);
  const midMuffler = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 16), M.exhaust), { id: 'muffler-mid', label: 'Mitteldämpfer', group: 'Abgasanlage', func: 'Zweiter Dämpfer zwischen Vorder- und Hauptdämpfer.', pos: 'Unter dem Fahrzeug, mittig', explode: [0, -1.0, 0.2], delay: 0.35 });
  midMuffler.position.set(-0.9, 0.24, 0.35);
  midMuffler.rotation.z = Math.PI / 2;
  root.add(midMuffler);

  // ------------------------------------------------------------
  // 10) ANTRIEBSSTRANG (Getriebe, Kupplung, Antriebswellen)
  // ------------------------------------------------------------
  const gearbox = reg(new THREE.Mesh(rbox(0.42, 0.4, 0.42, 0.05), M.engineDark), { id: 'gearbox', label: 'Schaltgetriebe (5-Gang)', group: 'Antriebsstrang', func: 'Manuelles 5-Gang-Getriebe; überträgt Motorleistung auf die Vorderräder.', pos: 'Hinter dem Motor, quer', detail: '5. Gang kann bei hoher Laufleistung schwer einlegbar sein.', explode: [-0.3, 0.9, 0], delay: 0.15 });
  gearbox.position.set(0.45, 0.5, 0);
  root.add(gearbox);
  const clutch = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), M.alu), { id: 'clutch', label: 'Kupplung', group: 'Antriebsstrang', func: 'Trennt und schließt die Kraftübertragung zwischen Motor und Getriebe.', pos: 'Zwischen Motor und Getriebe (Klingelgehäuse)', explode: [0.1, 0.7, -0.3], delay: 0.25 });
  clutch.position.set(0.72, 0.52, 0); clutch.rotation.z = Math.PI / 2;
  root.add(clutch);
  const dmf = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), M.engineDark), { id: 'dmf', label: 'Zweimassenschwungrad', group: 'Antriebsstrang', func: 'Entkoppelt Drehmomentspitzen des Diesels; Dämpferfedern altern.', pos: 'Am Motor/Getriebe-Übergang', detail: 'Typischer Verschleiß 120.000–200.000 km; oft zusammen mit Kupplung.', explode: [0.15, 0.6, -0.35], delay: 0.3 });
  dmf.position.set(0.78, 0.52, 0); dmf.rotation.z = Math.PI / 2;
  root.add(dmf);
  for (const zz of [1, -1]) {
    const axle = reg(new THREE.Mesh(tubeFromPoints([[0.6, 0.36, zz * 0.2], [0.9, 0.34, zz * 0.5], [1.22, 0.32, zz * 0.72]], 0.03, 16), M.alu), { id: `drive-axle-${zz > 0 ? 'l' : 'r'}`, label: `Antriebswelle ${zz > 0 ? 'links' : 'rechts'}`, group: 'Antriebsstrang', func: 'Überträgt Drehmoment von Getriebe/Differential auf das Rad (mit Gombal).', pos: 'Vorderachse, links/rechts', explode: [0.3, -0.5, zz * 0.7], delay: 0.35 });
    root.add(axle);
  }

  // ------------------------------------------------------------
  // 11) FAHRWERK VORN (MacPherson) + HINTEN (Verbundlenker)
  // ------------------------------------------------------------
  for (const zz of [1, -1]) {
    const side = zz > 0 ? 'l' : 'r';
    // Federbein: Dämpfer + Schraubenfeder + Lager
    const damper = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.5, 14), M.engineDark), { id: `shock-${side}`, label: `Stoßdämpfer ${zz > 0 ? 'vorn links' : 'vorn rechts'}`, group: 'Fahrwerk vorne', func: 'Dämpft die Schwingungen der Federung.', pos: 'Vorderachse', explode: [0, 0.5, zz * 0.6], delay: 0.3 });
    damper.position.set(DIM.frontAxleX, 0.62, zz * 0.62);
    root.add(damper);
    const spring = reg(new THREE.Mesh(new THREE.TubeGeometry(new HelixCurve(0.09, 0.42, 6), 96, 0.018, 8), M.redAccent), { id: `spring-${side}`, label: `Schraubenfeder (vorn) ${zz > 0 ? 'links' : 'rechts'}`, group: 'Fahrwerk vorne', func: 'Trägt die Fahrzeuggestichte und federt Sträßchen.', pos: 'Um den Stoßdämpfer, Vorderachse', explode: [0, 0.8, zz * 0.6], delay: 0.25 });
    spring.position.set(DIM.frontAxleX, 0.5, zz * 0.62);
    root.add(spring);
    const arm = reg(new THREE.Mesh(rbox(0.3, 0.05, 0.08, 0.02), M.engineDark), { id: `control-arm-${side}`, label: `Querlenker (vorn) ${zz > 0 ? 'links' : 'rechts'}`, group: 'Fahrwerk vorne', func: 'Führt das Rad lateral und longitudinal; Gummilager verschleißen.', pos: 'Vorderachse, unterhalb', explode: [0, -0.6, zz * 0.6], delay: 0.4 });
    arm.position.set(DIM.frontAxleX - 0.1, 0.32, zz * 0.5);
    root.add(arm);
    const link = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), M.alu), { id: `stab-link-${side}`, label: `Koppelstange (vorn) ${zz > 0 ? 'links' : 'rechts'}`, group: 'Fahrwerk vorne', func: 'Gelenkstange zwischen Stabilisator und Querlenker; Klappern typischer Verschleiß.', pos: 'Vorderachse', explode: [0, -0.3, zz * 0.7], delay: 0.45 });
    link.position.set(DIM.frontAxleX + 0.12, 0.42, zz * 0.62);
    root.add(link);
  }
  const frontStabi = reg(new THREE.Mesh(tubeFromPoints([[DIM.frontAxleX, 0.4, -0.7], [DIM.frontAxleX, 0.34, -0.3], [DIM.frontAxleX, 0.32, 0], [DIM.frontAxleX, 0.34, 0.3], [DIM.frontAxleX, 0.4, 0.7]], 0.016, 24), M.engineDark), { id: 'stabilizer-front', label: 'Stabilisator (vorn)', group: 'Fahrwerk vorne', func: 'Widerstandswiderstand gegen Seitenneigung (Wankstabilisator).', pos: 'Vorderachse, quer', explode: [0, -0.7, 0], delay: 0.45 });
  root.add(frontStabi);
  const subframe = reg(new THREE.Mesh(rbox(0.7, 0.1, 0.9, 0.04), M.engineDark), { id: 'subframe', label: 'Subframe / Achsträger', group: 'Fahrwerk vorne', func: 'Trägt Lenkgetriebe, querlenker und Motorlager der Vorderachse.', pos: 'Unter der Vorderachse', explode: [0, -1.0, 0], delay: 0.5 });
  subframe.position.set(DIM.frontAxleX, 0.24, 0);
  root.add(subframe);
  const rack = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 12), M.alu), { id: 'steering-rack', label: 'Lenkgetriebe', group: 'Fahrwerk vorne', func: 'Zahnstangenlenkung mit hydraulischer Unterstüzung.', pos: 'Vorderachse, quer', detail: 'Hydraulische Unterstüzung (nicht elektrisch) beim 8L.', explode: [0.3, -0.7, 0], delay: 0.5 });
  rack.position.set(DIM.frontAxleX + 0.15, 0.3, 0);
  rack.rotation.x = Math.PI / 2;
  root.add(rack);
  // Hintere Aufhängung
  const rearBeam = reg(new THREE.Mesh(rbox(0.12, 0.1, 1.3, 0.04), M.engineDark), { id: 'rear-beam', label: 'Verbundlenkerachse (Hinten)', group: 'Fahrwerk hinten', func: 'Torsionsstab-/Verbundlenkerachse; semi-unabhängige Radführung.', pos: 'Hinterachse, quer', detail: 'PQ34-Plattform: Verbundlenker mit Längs- und Querlenkern.', explode: [0, -0.9, 0], delay: 0.5 });
  rearBeam.position.set(DIM.rearAxleX, 0.3, 0);
  root.add(rearBeam);
  for (const zz of [1, -1]) {
    const side = zz > 0 ? 'l' : 'r';
    const rd = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 12), M.engineDark), { id: `shock-rear-${side}`, label: `Stoßdämpfer (hinten) ${zz > 0 ? 'links' : 'rechts'}`, group: 'Fahrwerk hinten', func: 'Dämpft Auf und Ab der Hinterachse.', pos: 'Hinterachse', explode: [0, 0.5, zz * 0.6], delay: 0.35 });
    rd.position.set(DIM.rearAxleX, 0.55, zz * 0.55);
    root.add(rd);
    const rs = reg(new THREE.Mesh(new THREE.TubeGeometry(new HelixCurve(0.08, 0.34, 5.5), 80, 0.016, 8), M.redAccent), { id: `spring-rear-${side}`, label: `Schraubenfeder (hinten) ${zz > 0 ? 'links' : 'rechts'}`, group: 'Fahrwerk hinten', func: 'Federelement der Hinterachse.', pos: 'Hinterachse', explode: [0, 0.8, zz * 0.6], delay: 0.3 });
    rs.position.set(DIM.rearAxleX, 0.42, zz * 0.55);
    root.add(rs);
  }

  // ------------------------------------------------------------
  // 12) KRAFTSTOFFSYSTEM + KÜHLFLÜSSIGKEITS-Teile
  // ------------------------------------------------------------
  const tank = reg(new THREE.Mesh(rbox(0.7, 0.28, 0.9, 0.06), M.tank), { id: 'fuel-tank', label: 'Kraftstofftank (Diesel, 55 l)', group: 'Kraftstoffsystem', func: 'Behälter für Dieselkraftstoff; Trapezform unter der Hecklitensitze.', pos: 'Unter dem Heck, über der Hinterachse', explode: [-0.6, -0.8, 0], delay: 0.45 });
  tank.position.set(-1.35, 0.42, 0);
  root.add(tank);
  const fuelPump = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), M.alu), { id: 'fuel-pump', label: 'Vorförderpumpe / Tankmodul', group: 'Kraftstoffsystem', func: 'Fördert Diesel aus dem Tank zur Einspritzpumpe.', pos: 'Am Tank', explode: [-0.7, -0.6, 0.3], delay: 0.5 });
  fuelPump.position.set(-1.0, 0.42, 0.3);
  root.add(fuelPump);
  const fuelFilter = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), M.alu), { id: 'fuel-filter', label: 'Kraftstoffilter', group: 'Kraftstoffsystem', func: 'Filtert Partikel und Wasser aus dem Diesel.', pos: 'Unterwagen, bei der hinteren Achse', detail: 'Regularischer Wechsel empfohlen; Wasserabscheidung wichtig.', explode: [0, -0.8, -0.4], delay: 0.5 });
  fuelFilter.position.set(-0.4, 0.3, -0.5);
  root.add(fuelFilter);

  // ------------------------------------------------------------
  // 13) INNENRAUM
  // ------------------------------------------------------------
  // Dashboard
  const dash = reg(new THREE.Mesh(rbox(0.3, 0.22, DIM.width - 0.4, 0.06), M.interior), { id: 'dashboard', label: 'Armaturenbrett', group: 'Innenraum', func: 'Trägt Instrumente, vents, Radio; Facelift mit überarbeiteter Optik.', pos: 'Front, vor dem Fahrer', detail: 'Facelift: aufgeräumte Mittelkonsole, bessere Materialien.', explode: [0.6, 0.4, 0], delay: 0.2 });
  dash.position.set(0.42, 0.92, 0);
  interiorGroup.add(dash);
  const cluster = reg(new THREE.Mesh(rbox(0.05, 0.16, 0.5, 0.02), M.interiorAccent), { id: 'instrument-cluster', label: 'Kombiinstrument', group: 'Innenraum', func: 'Tacho, Drehzahlmaze, Kühlmitteltemperatur, Tankanzeige.', pos: 'Hinter dem Lenkrad', detail: 'Tankgeber "zeigt nicht bis Maximum" — bekannter 8L-Bug.', explode: [0.7, 0.5, 0.2], delay: 0.25 });
  cluster.position.set(0.3, 0.95, 0.3);
  interiorGroup.add(cluster);
  const wheel = reg(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 12, 32), M.interior), { id: 'steering-wheel', label: 'Lenkrad', group: 'Innenraum', func: 'Steuerung der Fahrtrichtung; Horn.', pos: 'Fahrerseite', explode: [0.5, 0.5, 0.4], delay: 0.3 });
  wheel.position.set(0.22, 0.95, 0.38);
  wheel.rotation.y = Math.PI / 2 - 0.35;
  interiorGroup.add(wheel);
  const wheelHub = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), M.interiorAccent), { id: 'airbag', label: 'Lenkrad-Airbag-Modul', group: 'Elektrik', func: 'Fahrerairbag.', pos: 'Lenkradmitte', explode: [0.55, 0.55, 0.42], delay: 0.35 });
  wheelHub.position.set(0.22, 0.95, 0.38);
  interiorGroup.add(wheelHub);
  const radio = reg(new THREE.Mesh(rbox(0.06, 0.1, 0.24, 0.02), M.interiorAccent), { id: 'radio', label: 'Radio / Head Unit', group: 'Elektrik', func: 'Audio; optional Navigations-Option (Facelift).', pos: 'Mittelkonsole', explode: [0.6, 0.45, 0], delay: 0.3 });
  radio.position.set(0.36, 0.85, 0);
  interiorGroup.add(radio);
  const consoleBox = reg(new THREE.Mesh(rbox(0.5, 0.16, 0.24, 0.04), M.interior), { id: 'center-console', label: 'Mittelkonsole', group: 'Innenraum', func: 'Trägt Schalthebel, Handbremse, Staufach.', pos: 'Front, zwischen den Vordersitzen', explode: [0.4, 0.3, 0], delay: 0.35 });
  consoleBox.position.set(-0.1, 0.62, 0);
  interiorGroup.add(consoleBox);
  const gearLever = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 10), M.interiorAccent), { id: 'gear-lever', label: 'Schalthebel', group: 'Innenraum', func: 'Wählt die Gänge des 5-Gang-Getriebes.', pos: 'Mittelkonsole', explode: [0.45, 0.45, 0], delay: 0.4 });
  gearLever.position.set(-0.05, 0.76, 0);
  interiorGroup.add(gearLever);
  // Sitze
  for (const [zz, tag] of [[0.42, 'vorn-links'], [-0.42, 'vorn-rechts']]) {
    const seatBase = reg(new THREE.Mesh(rbox(0.42, 0.14, 0.42, 0.05), M.seat), { id: `seat-${tag}`, label: `Sitz ${tag}`, group: 'Sitze', func: 'Vordersitz with höhenverstellbarer Sitzfläche; Rücklehne und Kopfstüße.', pos: tag.includes('vorn') ? 'Front, ' + (zz > 0 ? 'links (Fahrer)' : 'rechts (Beifahrer)') : 'Hinten', explode: [zz > 0 ? 0.2 : -0.2, 0.9, zz > 0 ? 0.7 : -0.7], delay: 0.3 });
    seatBase.position.set(zz > 0 ? -0.1 : -0.1, 0.62, zz);
    interiorGroup.add(seatBase);
    const seatBack = reg(new THREE.Mesh(rbox(0.14, 0.5, 0.42, 0.05), M.seat), { id: `seatback-${tag}`, label: `Sitzlehne ${tag}`, group: 'Sitze', func: 'Lehne mit Kopfstüße; bei Vordersitzen höhenverstellbar.', pos: tag, explode: [zz > 0 ? 0.1 : -0.3, 1.0, zz > 0 ? 0.7 : -0.7], delay: 0.35 });
    seatBack.position.set(zz > 0 ? -0.32 : -0.32, 0.95, zz);
    interiorGroup.add(seatBack);
  }
  const rearBench = reg(new THREE.Mesh(rbox(0.5, 0.3, DIM.width - 0.5, 0.06), M.seat), { id: 'rear-bench', label: 'Rücksitzbank', group: 'Sitze', func: 'Umlegbare Rücksitzbank (350→1100 L Kofferraum).', pos: 'Hinten, hinter den Vordersitzen', detail: 'Umlegen erhöht das Ladevolumen auf bis zu 1100 l.', explode: [-0.5, 0.8, 0], delay: 0.35 });
  rearBench.position.set(-0.85, 0.68, 0);
  interiorGroup.add(rearBench);
  // Pedale
  for (let i = 0; i < 3; i++) {
    const ped = reg(new THREE.Mesh(rbox(0.04, 0.12, 0.08, 0.01), M.alu), { id: `pedal-${i + 1}`, label: `Pedal ${i + 1} (${['Kupplung', 'Bremse', 'Gas'][i]})`, group: 'Innenraum', func: `Bedienelement: ${['Kupplung', 'Bremse', 'Beschleunigung'][i]}.`, pos: 'Fußraum Fahrer', explode: [0.5, -0.4, 0.4], delay: 0.45 });
    ped.position.set(0.55, 0.45, 0.25 + i * 0.14);
    interiorGroup.add(ped);
  }
  // Türverkleidungen
  for (const zz of [1, -1]) {
    const card = reg(new THREE.Mesh(rbox(1.4, 0.5, 0.04, 0.03), M.interior), { id: `door-card-${zz > 0 ? 'l' : 'r'}`, label: `Türverkleidung ${zz > 0 ? 'links' : 'rechts'}`, group: 'Innenraum', func: 'Verkleidet die Türinnenseite; trägt Armlehne und Schalter.', pos: zz > 0 ? 'Innentür links' : 'Innentür rechts', explode: [0, 0.3, zz * 0.8], delay: 0.4 });
    card.position.set(0.1, 0.85, zz * 0.7);
    interiorGroup.add(card);
  }
  // Innenrückspiegel + Sonnenblenden
  const irm = reg(new THREE.Mesh(rbox(0.24, 0.07, 0.03, 0.01), M.blackTrim), { id: 'rear-view-mirror', label: 'Innenrückspiegel', group: 'Innenraum', func: 'Rückblick in den Innenraum.', pos: 'An der Windschutzscheibe, Mitte', explode: [0.4, 0.7, 0], delay: 0.4 });
  irm.position.set(0.35, 1.28, 0);
  interiorGroup.add(irm);

  // Bremskraftverstärker + Hauptzylinder + Waschanlage + Sicherungskasten
  const brakeBooster = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16), M.alu), { id: 'brake-booster', label: 'Bremskraftverstärker', group: 'Bremsanlage', func: 'Unterstützt die Trittkraft über Unterdruck.', pos: 'Brandwand, Fahrerseite', explode: [0.5, 0.3, -0.5], delay: 0.45 });
  brakeBooster.position.set(0.5, 0.75, -0.45);
  brakeBooster.rotation.z = Math.PI / 2;
  root.add(brakeBooster);
  const masterCyl = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 12), M.alu), { id: 'master-cylinder', label: 'Brems主zylinder (Hauptbremszylinder)', group: 'Bremsanlage', func: 'Wandelt Trittkraft in Hydrauldruck für alle Räder.', pos: 'Am Bremskraftverstärker', explode: [0.55, 0.35, -0.5], delay: 0.5 });
  masterCyl.position.set(0.42, 0.75, -0.45);
  masterCyl.rotation.z = Math.PI / 2;
  root.add(masterCyl);
  const washtank = reg(new THREE.Mesh(rbox(0.2, 0.16, 0.14, 0.03), M.coolant), { id: 'washer-bottle', label: 'Scheibenwaschanlage', group: 'Elektrik', func: 'Waschwasserréservoir + Pumpe.', pos: 'Front, seite', explode: [0.7, 0.3, 0.5], delay: 0.5 });
  washtank.position.set(1.5, 0.5, 0.6);
  root.add(washtank);
  const fusebox = reg(new THREE.Mesh(rbox(0.2, 0.1, 0.16, 0.02), M.engineDark), { id: 'fusebox', label: 'Sicherungs- und Relaiskasten', group: 'Elektrik', func: 'Zentral verteilt und schürtzt Stromkreise.', pos: 'Motorraum, seite', explode: [0.6, 0.4, -0.5], delay: 0.5 });
  fusebox.position.set(1.6, 0.7, -0.55);
  root.add(fusebox);

  // ------------------------------------------------------------
  // Zusammenfassung
  // ------------------------------------------------------------
  // WICHTIG: basePos NACH allen position.set()-Aufrufen nachzeichnen.
  // reg() klont obj.position, viele Teile setzen ihre Position aber ERST
  // nach reg() (z.B. floor.position.y=0.36). Da applyExplode() jeden Frame
  // position=basePos+explodeVec*e setzt (bei e=0 also =basePos), wuerden
  // sonst diese Teile auf den Ursprung (0,0,0) zurueckgesetzt -> Innenraum
  // lag ausserhalb/unter der Karosserie. Jetzt korrekter Home-Position.
  for (const p of parts) p.basePos = p.obj.position.clone();
  const groupNames = [...new Set(parts.map(p => p.group))];
  return {
    root, parts, M,
    paintMeshes, glassMeshes, lightMeshes, bodyShellMeshes,
    interiorGroup,
    doors, hoodPivot, tailPivot,
    groupNames,
    partCount: parts.length,
    engineGroup,
  };
}