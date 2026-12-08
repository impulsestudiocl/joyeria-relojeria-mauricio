// Estudio de renders ilustrativos — Impulse Studio
// Genera fotografías ilustrativas de producto con Three.js (sin fotos del negocio).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const P = new URLSearchParams(location.search);
const W = +(P.get('w') || 1200), H = +(P.get('h') || 1500);
const SCENE = P.get('scene') || 'ring-solitaire';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = +(P.get('exp') || 1.0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, W / H, 0.01, 100);

// ---------- Entorno: estudio con softboxes (reflejos metálicos) ----------
function studioEnv(dark = false) {
  const env = new THREE.Scene();
  // cúpula con degradado vertical (estudio fotográfico)
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (dark) { gr.addColorStop(0, '#3a3f3b'); gr.addColorStop(0.5, '#141815'); gr.addColorStop(1, '#0b1f18'); }
  else { gr.addColorStop(0, '#f4f4f0'); gr.addColorStop(0.45, '#9a9c98'); gr.addColorStop(0.55, '#4a4d4a'); gr.addColorStop(1, '#2b302c'); }
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 32), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })));
  const box = (w, h, x, y, z, i, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(6, 2.2, 0, 6, 2, 4);
  box(1.4, 8, -6, 1.5, 1, 3);
  box(1.4, 8, 6, 1.5, -1, 2.4, 0xffe6c4);
  box(8, 1, 0, 0.5, 7, 1.6);
  box(3, 3, 0, 4, -6, 2);
  box(0.6, 8, 3, 1, 6, 2.5);
  // negros de contraste (líneas oscuras en el metal pulido)
  const flag = (w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  flag(1.2, 9, -4, 1, 5); flag(1.2, 9, 5, 1, 3.5);
  const pm = new THREE.PMREMGenerator(renderer);
  return pm.fromScene(env, 0.015).texture;
}
scene.environment = studioEnv(P.get('env') ? P.get('env') === 'dark' : ['enamel', 'ink'].includes(P.get('bg')));

// ---------- Fondo ----------
const BG = {
  porcelain: ['#f1f2ee', '#dfe2dc'],
  enamel: ['#164a3a', '#0a271f'],
  ink: ['#20261f', '#0d100e'],
  brass: ['#e9dcc0', '#cdb98f'],
};
function backdrop(name) {
  const [a, b] = BG[name] || BG.porcelain;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(512, 420, 40, 512, 560, 760);
  grd.addColorStop(0, a); grd.addColorStop(1, b);
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
  // grano fino para evitar banding
  const id = g.getImageData(0, 0, 1024, 1024);
  for (let i = 0; i < id.data.length; i += 4) { const n = (Math.random() - 0.5) * 5; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
  return name;
}
const bgName = backdrop(P.get('bg') || 'porcelain');

function shadowFloor(y = 0, opacity = 0.22) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity }));
  f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; scene.add(f);
  return f;
}
function keyLight(x = 2, y = 6, z = 3, i = 2.2, radius = 6) {
  const l = new THREE.DirectionalLight(0xffffff, i);
  l.position.set(x, y, z); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); l.shadow.radius = radius; l.shadow.blurSamples = 20;
  const s = 3; Object.assign(l.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: 30 });
  l.shadow.bias = -0.0004;
  scene.add(l); return l;
}

// ---------- Materiales ----------
const M = {
  gold: () => new THREE.MeshPhysicalMaterial({ color: 0xf2c36b, metalness: 1, roughness: 0.16, envMapIntensity: 1.25 }),
  roseGold: () => new THREE.MeshPhysicalMaterial({ color: 0xf0b49a, metalness: 1, roughness: 0.17 }),
  silver: () => new THREE.MeshPhysicalMaterial({ color: 0xeeeff2, metalness: 1, roughness: 0.1, envMapIntensity: 1.2 }),
  steel: () => new THREE.MeshPhysicalMaterial({ color: 0xd7d9dc, metalness: 1, roughness: 0.24 }),
  brass: () => new THREE.MeshPhysicalMaterial({ color: 0xd9b46a, metalness: 1, roughness: 0.28 }),
  brushedBrass: () => new THREE.MeshPhysicalMaterial({ color: 0xcfa960, metalness: 1, roughness: 0.38 }),
  gem: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, ior: 2.15, thickness: 0.6, dispersion: 4, specularIntensity: 1, envMapIntensity: 2.2, attenuationColor: new THREE.Color(0xf4f6ff), attenuationDistance: 3 }),
  ruby: () => new THREE.MeshPhysicalMaterial({ color: 0xc0142c, metalness: 0, roughness: 0.05, transmission: 0.6, ior: 1.76, thickness: 0.3, envMapIntensity: 1.6 }),
  leather: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.62, sheen: 0.4, sheenRoughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
  rubber: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.85 }),
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, ior: 1.5, thickness: 0.05, transparent: true, opacity: 1, envMapIntensity: 1.4, specularIntensity: 1 }),
  screwBlue: () => new THREE.MeshPhysicalMaterial({ color: 0x2b4fa8, metalness: 1, roughness: 0.25 }),
};

// ---------- Geometrías base ----------
function brilliant(r = 0.1, seg = 16) {
  // perfil de talla brillante (radio, altura)
  const pts = [
    [0.0001, -0.86 * r], [r * 0.98, -0.02 * r], [r, 0], [r, 0.03 * r], [r * 0.58, 0.32 * r], [0.0001, 0.33 * r],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g.toNonIndexed(), M.gem());
  m.geometry.computeVertexNormals();
  m.material.flatShading = true;
  return m;
}
function ringBand(R = 0.9, w = 0.22, t = 0.09, mat = M.gold(), seg = 160) {
  // perfil "comfort fit" (sección redondeada)
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(new THREE.Vector2(R + t * 0.5 + Math.cos(a) * t * 0.5 * (Math.cos(a) > 0 ? 1.15 : 0.85), Math.sin(a) * w * 0.5));
  }
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true;
  return m; // eje Y
}
function torusLink(r, tube, mat) {
  const g = new THREE.TorusGeometry(r, tube, 14, 28);
  return { g, mat };
}
function chainAlong(curve, n, linkR, tube, mat, flatten = 0.62) {
  const { g } = torusLink(linkR, tube, mat);
  g.scale(1, flatten, 1);
  const inst = new THREE.InstancedMesh(g, mat, n);
  inst.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const p = curve.getPointAt(t), tan = curve.getTangentAt(t);
    // eslabón: eje largo (x del toro escalado) alineado con la tangente
    const q1 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan);
    const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), i % 2 ? Math.PI / 2 : 0.15);
    q.copy(q1).multiply(q2);
    m.compose(p, q, new THREE.Vector3(1.55, 1, 1));
    inst.setMatrixAt(i, m);
  }
  return inst;
}
function sweepRect(curve, wdt, thk, steps = 200, mat, refUp = new THREE.Vector3(1, 0, 0)) {
  // banda rectangular barrida a lo largo de una curva (correas)
  const pos = [], idx = [];
  const frames = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = curve.getPointAt(t), T = curve.getTangentAt(t);
    const B = refUp.clone().sub(T.clone().multiplyScalar(refUp.dot(T))).normalize(); // ancho
    const N = new THREE.Vector3().crossVectors(T, B).normalize(); // grosor
    frames.push([p, B, N]);
  }
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  frames.forEach(([p, B, N]) => {
    corners.forEach(([a, b]) => {
      const v = p.clone().addScaledVector(B, a * wdt / 2).addScaledVector(N, b * thk / 2);
      pos.push(v.x, v.y, v.z);
    });
  });
  for (let i = 0; i < steps; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = (i + 1) * 4 + k, d = (i + 1) * 4 + (k + 1) % 4;
    idx.push(a, c, b, b, c, d);
  }
  // tapas
  const last = steps * 4; idx.push(0, 1, 2, 0, 2, 3, last, last + 2, last + 1, last, last + 3, last + 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------- Esferas (texturas de canvas) ----------
function dialTexture({ base = '#0f3b2e', base2 = '#072018', marks = '#d9b46a', style = 'sunburst', numerals = false, size = 1024, minute = true }) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = size / 2;
  g.translate(r, r);
  const grd = g.createRadialGradient(-r * 0.2, -r * 0.3, 10, 0, 0, r);
  grd.addColorStop(0, base); grd.addColorStop(1, base2);
  g.fillStyle = grd; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  if (style === 'sunburst') {
    for (let i = 0; i < 720; i++) { g.rotate(Math.PI * 2 / 720); g.strokeStyle = `rgba(255,255,255,${0.018 + 0.03 * Math.abs(Math.sin(i / 720 * Math.PI * 2))})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(r, 0); g.stroke(); }
  } else if (style === 'guilloche') {
    g.lineWidth = 1.1;
    for (let k = 0; k < 36; k++) { g.strokeStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.01) { const rr = r * 0.62 + Math.sin(a * 12 + k * 0.17) * r * 0.06 + k * 0.6; g.lineTo(Math.cos(a) * rr * 0.98 * (0.5 + k / 72), Math.sin(a) * rr * 0.98 * (0.5 + k / 72)); } g.stroke(); }
  }
  // pista de minutos
  if (minute) for (let i = 0; i < 60; i++) {
    g.save(); g.rotate(i * Math.PI / 30);
    g.fillStyle = marks; g.globalAlpha = 0.85;
    if (i % 5) g.fillRect(-1.5, -r * 0.93, 3, r * 0.04);
    g.restore();
  }
  // índices
  for (let i = 0; i < 12; i++) {
    g.save(); g.rotate(i * Math.PI / 6);
    if (numerals && i % 3 === 0) {
      g.rotate(-i * Math.PI / 6);
      const a = i * Math.PI / 6 - Math.PI / 2, rr = r * 0.72;
      g.fillStyle = marks; g.font = `500 ${r * 0.2}px "Times New Roman", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(['XII', 'III', 'VI', 'IX'][i / 3], Math.cos(a) * rr, Math.sin(a) * rr);
    } else {
      const grd2 = g.createLinearGradient(-8, 0, 8, 0); grd2.addColorStop(0, '#fff4d6'); grd2.addColorStop(0.5, marks); grd2.addColorStop(1, '#7a5c26');
      g.fillStyle = grd2; const w = i === 0 ? 22 : 14; g.fillRect(-w / 2, -r * 0.9, w, r * (i === 0 ? 0.17 : 0.13));
    }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- Reloj de pulsera ----------
function watch({ caseMat = M.gold(), dial = {}, strap = 'leather', strapColor = 0x3a2416, size = 1, hands = [10, 9, 36], lugs = true, bracelet = false }) {
  const grp = new THREE.Group();
  const R = 1.0;
  // caja (torneada)
  const prof = [[0, -0.18], [0.86, -0.18], [0.98, -0.12], [1.04, 0.0], [1.06, 0.12], [1.0, 0.2], [0.94, 0.24], [0.9, 0.2], [0.9, 0.15]].map(([x, y]) => new THREE.Vector2(x * R, y));
  const caseG = new THREE.LatheGeometry(prof, 160); caseG.computeVertexNormals();
  const caseM = new THREE.Mesh(caseG, caseMat); caseM.castShadow = true; grp.add(caseM);
  // bisel
  const bez = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.045, 24, 160), caseMat); bez.rotation.x = Math.PI / 2; bez.position.y = 0.21; grp.add(bez);
  // esfera
  const dm = new THREE.Mesh(new THREE.CircleGeometry(0.9, 128), new THREE.MeshPhysicalMaterial({ map: dialTexture(dial), roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }));
  dm.rotation.x = -Math.PI / 2; dm.position.y = 0.14; dm.receiveShadow = true; grp.add(dm);
  // agujas
  const handMat = dial.handMat ? dial.handMat() : M.gold();
  const mkHand = (len, w, y, ang, tail = 0.15) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -tail); s.lineTo(w / 2, -tail); s.lineTo(w * 0.35, len * 0.92); s.lineTo(0, len); s.lineTo(-w * 0.35, len * 0.92); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
    const m = new THREE.Mesh(g, handMat); m.castShadow = true;
    m.rotation.x = -Math.PI / 2; m.rotation.z = -ang; m.position.y = y; grp.add(m); return m;
  };
  const [hh, mm, ss] = hands;
  mkHand(0.5, 0.07, 0.155, ((hh % 12) + mm / 60) / 12 * Math.PI * 2);
  mkHand(0.74, 0.05, 0.172, mm / 60 * Math.PI * 2);
  const sec = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.95), dial.secMat ? dial.secMat() : M.gold());
  sec.geometry.translate(0, 0, -0.33); sec.rotation.y = -ss / 60 * Math.PI * 2; sec.position.y = 0.186; grp.add(sec);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 32), handMat); cap.position.y = 0.19; grp.add(cap);
  // cristal abombado
  const gl = new THREE.Mesh(new THREE.SphereGeometry(2.2, 96, 16, 0, Math.PI * 2, 0, 0.42), M.glass());
  gl.scale.set(1, 0.18, 1); gl.position.y = 0.205 - 2.2 * Math.cos(0.42) * 0.18; grp.add(gl);
  // corona
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 36, 1), caseMat); cr.rotation.z = Math.PI / 2; cr.position.set(1.12, 0.03, 0); grp.add(cr);
  for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.02), caseMat); const a = i / 18 * Math.PI * 2; r.position.set(1.12, 0.03 + Math.cos(a) * 0.1, Math.sin(a) * 0.1); r.rotation.x = a; grp.add(r); }
  // asas
  if (lugs) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.5, 2, 2, 2), caseMat);
    l.position.set(sx * 0.6, -0.02, sz * 0.95); l.rotation.x = sz * 0.18; l.castShadow = true; grp.add(l);
  }
  // correa curvada hacia abajo (vista frontal de catálogo)
  if (strap) {
    const mat = strap === 'leather' ? M.leather(strapColor) : strap === 'rubber' ? M.rubber(strapColor) : new THREE.MeshPhysicalMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.3 });
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40; const z = sz * (1.0 + Math.sin(t * 1.35) * 1.45); const y = -0.05 - Math.pow(t, 1.8) * 2.3; pts.push(new THREE.Vector3(0, y, z)); }
      const curve = new THREE.CatmullRomCurve3(pts);
      if (strap === 'bracelet-links') {
        const n = 30; for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n, p = curve.getPointAt(t), T = curve.getTangentAt(t);
          for (const k of [-1, 0, 1]) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(k === 0 ? 0.4 : 0.36, 0.1, 0.16, 2, 2, 2), k === 0 ? M.silver() : caseMat);
            const bg = b.geometry; bg.translate(0, 0, 0);
            b.position.copy(p); b.position.x = k * 0.39; b.lookAt(p.clone().add(T)); b.castShadow = true; grp.add(b);
          }
        }
      } else {
        const s = sweepRect(curve, 1.08, strap === 'bracelet' ? 0.1 : 0.12, 120, mat);
        grp.add(s);
        // costura
        if (strap === 'leather') for (const sx of [-1, 1]) {
          const st = [];
          for (let i = 0; i <= 40; i++) { const p = curve.getPointAt(i / 40); st.push(new THREE.Vector3(sx * 0.46, p.y + 0.062, p.z)); }
          const sc = new THREE.CatmullRomCurve3(st);
          const seam = new THREE.Mesh(new THREE.TubeGeometry(sc, 120, 0.008, 6), new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.8 }));
          grp.add(seam);
        }
      }
    }
  }
  grp.scale.setScalar(size);
  return grp;
}

// ---------- Engranaje ----------
function gear(teeth = 24, r = 1, thick = 0.08, mat = M.brass(), spokes = 4, hole = 0.08) {
  const s = new THREE.Shape();
  const tooth = Math.PI * 2 / teeth, rr = r * 0.9, ro = r;
  for (let i = 0; i < teeth; i++) {
    const a = i * tooth;
    const p = (ang, rad) => [Math.cos(ang) * rad, Math.sin(ang) * rad];
    const pts = [p(a, rr), p(a + tooth * 0.2, ro), p(a + tooth * 0.45, ro), p(a + tooth * 0.62, rr)];
    if (i === 0) s.moveTo(...pts[0]); else s.lineTo(...pts[0]);
    s.lineTo(...pts[1]); s.lineTo(...pts[2]); s.lineTo(...pts[3]);
  }
  s.closePath();
  if (spokes) {
    const inner = rr * 0.78, hub = r * 0.22;
    for (let k = 0; k < spokes; k++) {
      const a0 = k / spokes * Math.PI * 2 + 0.22, a1 = (k + 1) / spokes * Math.PI * 2 - 0.22;
      const h = new THREE.Path();
      h.absarc(0, 0, inner, a0, a1, false);
      h.lineTo(Math.cos(a1 - 0.05) * hub * 1.4, Math.sin(a1 - 0.05) * hub * 1.4);
      h.absarc(0, 0, hub * 1.4, a1 - 0.05, a0 + 0.05, true);
      h.closePath(); s.holes.push(h);
    }
  }
  const hp = new THREE.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(hp);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: 48 });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
function jewel(r = 0.07) {
  const g = new THREE.Group();
  const setting = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.9, r * 2.1, 0.05, 40), M.gold()); g.add(setting);
  const j = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), M.ruby()); j.scale.y = 0.5; j.position.y = 0.03; g.add(j);
  return g;
}
function screw(r = 0.07, mat = M.screwBlue()) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 40), mat); g.add(h);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, 0.03, r * 0.28), new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.6 })); slot.position.y = 0.012; slot.rotation.y = Math.random() * 3; g.add(slot);
  return g;
}
function perlage(w = 6, h = 6) {
  // platina con "perlage" (patrón circular) — textura de canvas
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#b5b9bd'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024 + 40; y += 30) for (let x = 0; x < 1024 + 40; x += 30) {
    const gr = g.createRadialGradient(x, y, 1, x, y, 26); gr.addColorStop(0, '#dfe2e6'); gr.addColorStop(0.6, '#9ea3a8'); gr.addColorStop(1, '#c9cdd1');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  const rough = t.clone();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: t, metalness: 1, roughness: 0.35, color: 0xffffff }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

// ---------- Escenas ----------
const S = {};
function cam(x, y, z, tx = 0, ty = 0, tz = 0, fov = 28) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); }

S['ring-solitaire'] = () => {
  shadowFloor(-1.02); keyLight(1.5, 6, 2.5);
  const g = new THREE.Group();
  const band = ringBand(0.82, 0.2, 0.12, M.silver()); band.rotation.x = Math.PI / 2; g.add(band);
  // cabeza de 4 garras
  const head = new THREE.Group(); head.position.set(0, 0.97, 0);
  const st = brilliant(0.26, 16); st.position.y = 0.16; head.add(st);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.42, 16), M.silver()); pr.position.set(Math.cos(a) * 0.22, 0.12, Math.sin(a) * 0.22); pr.rotation.z = Math.cos(a) * -0.22; pr.rotation.x = Math.sin(a) * 0.22; head.add(pr); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 8), M.silver()); tip.position.set(Math.cos(a) * 0.255, 0.33, Math.sin(a) * 0.255); head.add(tip); }
  const basket = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 12, 48), M.silver()); basket.rotation.x = Math.PI / 2; basket.position.y = 0.0; head.add(basket);
  g.add(head);
  g.rotation.set(0, 0.62, 0.0); scene.add(g);
  cam(0, 0.9, 6.4, 0, 0.2, 0);
};
S['ring-pave'] = () => {
  shadowFloor(-0.99); keyLight(-1.5, 6, 2.5);
  const g = new THREE.Group();
  const band = ringBand(0.88, 0.3, 0.1, M.gold()); band.rotation.x = Math.PI / 2; g.add(band);
  for (let i = 0; i < 13; i++) { const a = Math.PI / 2 + (i - 6) * 0.16; const st = brilliant(0.06, 12); st.position.set(Math.cos(a) * 0.99, Math.sin(a) * 0.99, 0); st.rotation.z = a - Math.PI / 2; g.add(st); }
  g.rotation.set(-0.55, -0.5, 0.0); scene.add(g);
  const g2 = new THREE.Group(); const b2 = ringBand(0.88, 0.16, 0.08, M.gold()); b2.rotation.x = Math.PI / 2; g2.add(b2); g2.position.set(1.15, -0.1, -1.4); g2.rotation.set(-0.25, 0.9, -0.2); scene.add(g2);
  cam(0.2, 2.2, 6.0, 0.4, 0.0, -0.3);
};
S['chain'] = () => {
  shadowFloor(0, 0.2); keyLight(1, 7, 1.5, 2.2, 3);
  const pts = [];
  for (let i = 0; i <= 80; i++) { const t = i / 80, a = -1.25 + t * 2.5; pts.push(new THREE.Vector3(Math.sin(a) * 1.45, 0.05, Math.cos(a) * 1.35 - 0.3)); }
  const L = [pts[0].clone().add(new THREE.Vector3(-0.15, 0, -1.4)), pts[0].clone().add(new THREE.Vector3(-0.05, 0, -0.7))];
  const R = [pts[80].clone().add(new THREE.Vector3(0.05, 0, -0.7)), pts[80].clone().add(new THREE.Vector3(0.12, 0, -1.4))];
  const curve = new THREE.CatmullRomCurve3([...L, ...pts, ...R]);
  scene.add(chainAlong(curve, 260, 0.055, 0.016, M.gold()));
  cam(0, 8.2, 2.6, 0, 0, -0.25);
};
S['earrings'] = () => {
  shadowFloor(0, 0.22); keyLight(1.5, 7, 2.5, 2.2, 3);
  const drop = new THREE.Shape(); drop.moveTo(0, 0.42); drop.bezierCurveTo(0.12, 0.2, 0.3, 0.02, 0.3, -0.18); drop.absarc(0, -0.18, 0.3, 0, Math.PI, true); drop.bezierCurveTo(-0.3, 0.02, -0.12, 0.2, 0, 0.42);
  for (const [x, z, r] of [[-0.62, 0.0, 0.18], [0.6, 0.15, -0.12]]) {
    const g = new THREE.Group();
    const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 48, 1, true), M.gold()); bez.position.y = 0.06; g.add(bez);
    const st = brilliant(0.15, 16); st.position.y = 0.06; g.add(st);
    for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 12, 24), M.gold()); l.position.set(0, 0.03, 0.24 + k * 0.09); l.rotation.y = k ? 0 : Math.PI / 2; if (!k) l.rotation.x = Math.PI / 2; g.add(l); }
    const dg = new THREE.ExtrudeGeometry(drop, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 8, curveSegments: 48 });
    const d = new THREE.Mesh(dg, M.gold()); d.rotation.x = -Math.PI / 2; d.rotation.z = Math.PI; d.position.set(0, 0.05, 0.78); g.add(d);
    const ins = brilliant(0.11, 16); ins.position.set(0, 0.16, 0.95); g.add(ins);
    g.traverse(o => o.castShadow = true);
    g.position.set(x, 0, z - 0.4); g.rotation.y = r; scene.add(g);
  }
  cam(0, 4.6, 1.9, 0, 0, 0.05);
};
function pawCharm(mat) {
  const s = new THREE.Shape(); s.absellipse(0, -0.05, 0.16, 0.13, 0, Math.PI * 2);
  const g = new THREE.Group();
  const opt = { depth: 0.04, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 4, curveSegments: 32 };
  g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, opt), mat));
  [[-0.17, 0.12], [-0.06, 0.2], [0.06, 0.2], [0.17, 0.12]].forEach(([x, y]) => { const t = new THREE.Shape(); t.absellipse(x, y, 0.055, 0.065, 0, Math.PI * 2); g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(t, opt), mat)); });
  const gem = brilliant(0.05, 12); gem.rotation.x = Math.PI / 2; gem.position.set(0, -0.05, 0.09); g.add(gem);
  g.traverse(o => o.castShadow = true);
  return g;
}
S['bracelet'] = () => {
  shadowFloor(0, 0.2); keyLight(-1, 7, 2, 2.2, 3);
  const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 1.25, 0.05, Math.sin(a) * 0.95)); }
  scene.add(chainAlong(new THREE.CatmullRomCurve3(pts, true), 120, 0.055, 0.016, M.silver()));
  [[0.2, 1.1, 0.9], [2.4, 0.3, -0.5], [4.1, -0.6, 0.4]].forEach(([a, sx, rz]) => { const c = pawCharm(M.silver()); c.position.set(Math.cos(a) * 1.25 * 1.0, 0.07, Math.sin(a) * 0.95 + 0.25); c.rotation.set(-Math.PI / 2 + 0.25, 0, rz); scene.add(c); });
  cam(0, 7.2, 3.6, 0, 0, 0.1);
};
function heartShape(s = 1) { const h = new THREE.Shape(); h.moveTo(0, -0.5 * s); h.bezierCurveTo(-0.15 * s, -0.32 * s, -0.55 * s, -0.08 * s, -0.5 * s, 0.2 * s); h.bezierCurveTo(-0.46 * s, 0.45 * s, -0.12 * s, 0.5 * s, 0, 0.28 * s); h.bezierCurveTo(0.12 * s, 0.5 * s, 0.46 * s, 0.45 * s, 0.5 * s, 0.2 * s); h.bezierCurveTo(0.55 * s, -0.08 * s, 0.15 * s, -0.32 * s, 0, -0.5 * s); return h; }
S['pendant'] = () => {
  shadowFloor(0, 0.22); keyLight(1.5, 7, 2.5, 2.2, 3);
  const hg = new THREE.ExtrudeGeometry(heartShape(1.2), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 10, curveSegments: 64 });
  hg.center();
  const h = new THREE.Mesh(hg, M.silver()); h.rotation.x = -Math.PI / 2; h.position.set(0, 0.2, 0.35); h.castShadow = true; scene.add(h);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 16, 40), M.silver()); bail.position.set(0, 0.12, -0.42); bail.rotation.y = Math.PI / 2; bail.castShadow = true; scene.add(bail);
  const L = [], R = []; for (let i = 0; i <= 30; i++) { const t = i / 30; L.push(new THREE.Vector3(-t * 1.7 - Math.sin(t * 2) * 0.1, 0.03, -0.5 - t * 2.3)); R.push(new THREE.Vector3(t * 1.7 + Math.sin(t * 2.2) * 0.1, 0.03, -0.5 - t * 2.3)); }
  scene.add(chainAlong(new THREE.CatmullRomCurve3(L), 70, 0.045, 0.012, M.silver())); scene.add(chainAlong(new THREE.CatmullRomCurve3(R), 70, 0.045, 0.012, M.silver()));
  cam(0, 5.2, 2.8, 0, 0, -0.45);
};
S['watch-classic'] = () => {
  shadowFloor(-2.2); keyLight(2, 7, 4);
  const w = watch({ caseMat: M.gold(), dial: { style: 'sunburst', numerals: true }, strap: 'leather', strapColor: 0x3b2314, hands: [10, 9, 35] });
  w.rotation.set(1.05, -0.32, 0.12); w.position.y = 0.1; scene.add(w);
  cam(0, 0.7, 11.5, 0, -0.3, 0);
};
S['watch-steel'] = () => {
  shadowFloor(-2.2); keyLight(-2, 7, 4);
  const w = watch({ caseMat: M.steel(), dial: { base: '#f3f1ea', base2: '#d9d6cc', marks: '#20261f', style: 'guilloche', handMat: () => new THREE.MeshPhysicalMaterial({ color: 0x1c2333, metalness: 1, roughness: 0.25 }), secMat: () => new THREE.MeshStandardMaterial({ color: 0x8c1d18, roughness: 0.4 }) }, strap: 'bracelet', hands: [1, 50, 12] });
  w.rotation.set(1.05, 0.3, -0.1); scene.add(w);
  cam(0, 0.7, 11.5, 0, -0.3, 0);
};
S['watch-sport'] = () => {
  shadowFloor(-2.2); keyLight(2, 7, 4);
  const w = watch({ caseMat: M.steel(), dial: { base: '#1b211d', base2: '#0b0e0c', marks: '#eae6da', style: 'sunburst', handMat: M.silver, secMat: () => new THREE.MeshStandardMaterial({ color: 0xb8934a, roughness: 0.3, metalness: 1 }) }, strap: 'rubber', strapColor: 0x15201b, hands: [3, 42, 50] });
  w.rotation.set(1.05, -0.3, 0.1); scene.add(w);
  cam(0, 0.7, 11.5, 0, -0.3, 0);
};
S['watch-lady'] = () => {
  shadowFloor(-2.2); keyLight(2, 7, 4);
  const w = watch({ caseMat: M.roseGold(), dial: { base: '#f5efe9', base2: '#e2d6cc', marks: '#b07a62', style: 'sunburst', numerals: false, handMat: M.roseGold, secMat: M.roseGold }, strap: 'leather', strapColor: 0xe7ddd2, hands: [10, 10, 30], size: 0.82 });
  w.rotation.set(1.05, -0.3, 0.1); scene.add(w);
  cam(0, 0.6, 10.2, 0, -0.3, 0);
};
S['straps'] = () => {
  shadowFloor(0, 0.25); keyLight(-1.5, 7, 2, 2.3, 3);
  const cols = [0x3b2314, 0x0f3b2e, 0x1a1a1a, 0x8a5a33];
  cols.forEach((c, i) => {
    const x = (i - 1.5) * 0.95;
    const pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30; pts.push(new THREE.Vector3(x + Math.sin(t * 2 + i) * 0.08, 0.06 + Math.sin(t * Math.PI) * 0.05, 1.9 - t * 3.8)); }
    const s = sweepRect(new THREE.CatmullRomCurve3(pts), 0.62, 0.1, 120, M.leather(c), new THREE.Vector3(1, 0, 0));
    scene.add(s);
    // perforaciones
    for (let h = 0; h < 5; h++) { const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), new THREE.MeshBasicMaterial({ color: 0x0a0a0a })); const p = new THREE.CatmullRomCurve3(pts).getPointAt(0.62 + h * 0.06); hole.position.set(p.x, p.y + 0.055, p.z); scene.add(hole); }
    // hebilla
    const bg0 = new THREE.TorusGeometry(0.3, 0.035, 16, 4, Math.PI * 2); bg0.rotateZ(Math.PI / 4); bg0.scale(1.05, 0.8, 1); const bk = new THREE.Mesh(bg0, i % 2 ? M.gold() : M.steel()); bk.rotation.set(Math.PI / 2, 0, 0); const p0 = new THREE.CatmullRomCurve3(pts).getPointAt(0.03); bk.position.set(p0.x, 0.1, p0.z + 0.05); bk.castShadow = true; scene.add(bk);
  });
  cam(0.3, 9.5, 4.2, 0, 0, 0.0);
};
S['wallclock'] = () => {
  shadowFloor(-6); keyLight(-2, 4, 6, 2.0, 8);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0xe9ebe6, roughness: 0.95 })); wall.position.z = -0.3; wall.receiveShadow = true; scene.add(wall);
  const w = watch({ caseMat: M.brass(), dial: { base: '#f4f3ee', base2: '#e4e2da', marks: '#151916', style: 'none', numerals: true, handMat: () => new THREE.MeshStandardMaterial({ color: 0x151916, roughness: 0.5 }), secMat: () => new THREE.MeshStandardMaterial({ color: 0xb8934a, metalness: 1, roughness: 0.3 }) }, strap: null, lugs: false, hands: [4, 8, 20] });
  w.rotation.x = Math.PI / 2; w.scale.setScalar(1.6); scene.add(w);
  w.traverse(o => { o.castShadow = true; });
  cam(0, 0, 12.5, 0, 0, 0);
};
S['movement'] = () => {
  // macro de mecanismo con desenfoque (editorial)
  keyLight(2, 6, 3, 2.4, 4);
  const plate = perlage(10, 10); plate.position.y = -0.1; scene.add(plate);
  const parts = [[0, 0, 1.3, 40, 0.0], [1.9, -0.35, 0.6, 18, 0.1], [-2.05, 0.8, 0.9, 30, 0.05], [0.9, 1.5, 0.45, 14, 0.15], [-0.4, -1.9, 0.75, 24, 0.08]];
  parts.forEach(([x, z, r, t, y], i) => { const g = gear(t, r, 0.07, i % 2 ? M.brushedBrass() : M.brass(), r > 0.5 ? (i % 2 ? 5 : 4) : 0, 0.06); g.position.set(x, y, z); g.rotation.y = i; scene.add(g); const j = jewel(0.06); j.position.set(x, y + 0.1, z); scene.add(j); });
  // rueda de volante
  const bal = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 20, 96), M.gold()); bal.rotation.x = Math.PI / 2; bal.position.set(2.2, 0.32, 1.6); scene.add(bal);
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 0.06), M.gold()); s.position.copy(bal.position); s.rotation.y = k * Math.PI / 3; scene.add(s); }
  // espiral
  const sp = []; for (let i = 0; i < 600; i++) { const a = i / 600 * Math.PI * 2 * 9, r = 0.08 + i / 600 * 0.5; sp.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const spm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 1200, 0.006, 5), M.steel()); spm.position.set(2.2, 0.36, 1.6); scene.add(spm);
  // puentes con tornillos azulados
  [[-2.6, 2.2], [0.9, -1.6], [-3.2, -0.9]].forEach(([x, z]) => { const s = screw(0.12); s.position.set(x, 0.0, z); scene.add(s); });
  [[-0.3, 0.1, -0.9], [1.3, 0.12, 0.6]].forEach(([x, y, z]) => { const s = screw(0.08); s.position.set(x, y + 0.08, z); scene.add(s); });
  cam(1.6, 3.0, 4.2, 0.7, 0, 0.6, 32);
  return { dof: { focus: 4.4, aperture: 0.006, maxblur: 0.01 } };
};
S['dial-macro'] = () => {
  keyLight(3, 6, 4, 2.2, 4);
  const w = watch({ caseMat: M.gold(), dial: { style: 'sunburst', numerals: true }, strap: null, hands: [10, 9, 35] });
  scene.add(w); shadowFloor(-0.2, 0.3);
  cam(0.9, 1.25, 1.75, 0.15, 0.12, -0.05, 30);
  return { dof: { focus: 1.9, aperture: 0.006, maxblur: 0.01 } };
};
S['tools'] = () => {
  shadowFloor(0, 0.28); keyLight(-2, 7, 2, 2.4, 3);
  // destornilladores
  const cols = [0xc23b22, 0x2a5fb8, 0x2f8f52, 0xd6b22c, 0x222222];
  cols.forEach((c, i) => {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.7, 40), M.steel()); handle.rotation.z = Math.PI / 2; g.add(handle);
    for (let k = 0; k < 14; k++) { const rr = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 40), M.steel()); rr.rotation.y = Math.PI / 2; rr.position.x = -0.6 + k * 0.06; g.add(rr); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 40), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1 })); cap.rotation.z = Math.PI / 2; cap.position.x = -0.92; g.add(cap);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022 - i * 0.002, 0.03, 0.9, 20), M.steel()); shaft.rotation.z = Math.PI / 2; shaft.position.x = 1.3; g.add(shaft);
    g.traverse(o => o.castShadow = true);
    g.position.set(-0.2 + i * 0.05, 0.11, -1.3 + i * 0.42); g.rotation.y = 0.35 - i * 0.04; scene.add(g);
  });
  // pinzas
  const tw = new THREE.Group();
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.03, 0.12, 8, 1, 1), M.steel()); const pos = arm.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, pos.getZ(i) * (0.4 + (x + 1.5) / 3) + s * (x + 1.5) * 0.045); } arm.geometry.computeVertexNormals(); arm.castShadow = true; tw.add(arm); }
  tw.position.set(0.5, 0.05, 1.35); tw.rotation.y = -0.18; scene.add(tw);
  cam(0.3, 5.8, 2.4, 0.3, 0, 0);
};

const extra = (S[SCENE] || S['ring-solitaire'])() || {};

let render = () => renderer.render(scene, camera);
if (extra.dof) {
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new BokehPass(scene, camera, extra.dof));
  composer.addPass(new OutputPass());
  render = () => composer.render();
}
render(); render();
window.__done = true;
