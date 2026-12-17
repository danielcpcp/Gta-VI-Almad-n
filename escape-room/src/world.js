/* Mundo 3D de la oficina CREARA (unidades abstractas del plano original; 1 unidad ≈ 1,75 cm para que un avatar mida ~100) */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SPEC} from './spec.js';

export const WH = 120, WT = 8;
export const BOUNDS = {x0: 30, z0: 25, x1: 1560, z1: 760};

/* ---------- utilidades de geometría por lotes (un único mesh por tipo de material) ---------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
export class Batch {
  constructor() { this.g = []; }
  add(geo, col, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s); geo.applyMatrix4(_m);
    _c.set(col);
    const n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.g.push(geo);
  }
  box(col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { this.add(new THREE.BoxGeometry(w, h, d), col, x, y, z, 1, 1, 1, ry, rx, rz); }
  cyl(col, x, y, z, rt, rb, h, seg = 14) { this.add(new THREE.CylinderGeometry(rt, rb, h, seg), col, x, y, z); }
  sph(col, x, y, z, r, sx = 1, sy = 1, sz = 1, seg = 10) { this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 3)), col, x, y, z, sx, sy, sz); }
  cone(col, x, y, z, r, h, seg = 14) { this.add(new THREE.ConeGeometry(r, h, seg), col, x, y, z); }
  mesh(mat, shadow = true) {
    if (!this.g.length) return null;
    const geo = mergeGeometries(this.g, false); this.g.forEach(g => g.dispose());
    const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m;
  }
}

/* ---------- texturas procedurales ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export const makeTex = canvasTex;
const rnd = (() => { let s = 1234567; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();

function tileTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9cbcd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${120 + rnd() * 70},${120 + rnd() * 70},${125 + rnd() * 70},.08)`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } g.strokeStyle = '#9fa3a7'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [1, 1]); }
function carpetTex(col) { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); g.fillStyle = `rgba(0,0,0,${rnd() * .09})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [1, 1]); }
function woodTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b98a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c29463' : '#ad7f50'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(60,30,10,.35)'; g.fillRect(0, i * 32, w, 2); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(70,35,12,.12)'; g.fillRect(rnd() * w, i * 32 + rnd() * 30, 20 + rnd() * 60, 1); } } }, [1, 1]); }
function kitchenTex() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e6e3dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c4bfb4'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); }, [1, 1]); }
function marbleTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#dedcd8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(120,120,130,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(rnd() * w, 0); g.bezierCurveTo(rnd() * w, h * .3, rnd() * w, h * .6, rnd() * w, h); g.stroke(); } g.strokeStyle = '#b9b7b2'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [1, 1]); }

export function chartTex(kind) {
  return canvasTex(512, 288, (g, w, h) => {
    g.fillStyle = '#071827'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2d5877'; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(30, i * 44); g.lineTo(w - 20, i * 44); g.stroke(); }
    if (kind === 'bars') {
      const v = [.55, .62, .7, .52, .8, .66, .9, .74, .58, .84]; v.forEach((a, i) => { g.fillStyle = i % 3 === 0 ? '#ff638a' : '#67ead2'; g.fillRect(44 + i * 46, h - 28 - a * 200, 30, a * 200); });
      g.fillStyle = '#ffe49d'; g.font = 'bold 22px system-ui'; g.fillText('KPI · kWh verificados', 40, 30);
    } else if (kind === 'radar') {
      g.translate(w / 2, h / 2 + 8); g.strokeStyle = '#67ead2'; for (let r = 30; r < 130; r += 30) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(-140, 0); g.lineTo(140, 0); g.moveTo(0, -120); g.lineTo(0, 120); g.stroke();
      g.fillStyle = '#ff638a'; [[40, -30], [-60, 20], [80, 50], [-20, -70]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fill(); });
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffe49d'; g.font = 'bold 22px system-ui'; g.fillText('TORRE DE CONTROL', 16, 30);
    } else if (kind === 'lines') {
      g.strokeStyle = '#67ead2'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 20; i++) { const y = 150 + Math.sin(i * .7) * 50 - i * 3; i ? g.lineTo(30 + i * 24, y) : g.moveTo(30, y); } g.stroke();
      g.strokeStyle = '#ff638a'; g.beginPath(); for (let i = 0; i < 20; i++) { const y = 190 + Math.cos(i * .5) * 40; i ? g.lineTo(30 + i * 24, y) : g.moveTo(30, y); } g.stroke();
      g.fillStyle = '#ffe49d'; g.font = 'bold 22px system-ui'; g.fillText('ESTRATEGIA · escenarios', 16, 30);
    } else {
      g.fillStyle = '#e9f4ff'; g.font = 'bold 24px system-ui'; g.fillText('PLAN NIVAL · V4', 24, 40); g.fillStyle = '#67ead2'; g.fillRect(24, 60, 220, 6); g.fillStyle = '#ffe49d'; for (let i = 0; i < 6; i++) g.fillRect(24, 90 + i * 28, 140 + rnd() * 280, 10);
    }
  });
}

export function labelSprite(text, color = '#ffffff', bg = 'rgba(10,22,38,.82)', w = 512, h = 128, font = 'bold 54px system-ui') {
  const t = canvasTex(w, h, (g) => {
    g.fillStyle = bg; const r = 26; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
    g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthWrite: false}));
  sp.userData.tex = t; return sp;
}

/* ---------- construcción ---------- */
export function buildWorld(scene, logoTex) {
  const W = {boxes: [], circles: [], walls: [], doors: [], decor: new THREE.Group(), dyn: []};
  scene.add(W.decor);

  const lit = new THREE.MeshLambertMaterial({vertexColors: true});
  const unlit = new THREE.MeshBasicMaterial({vertexColors: true});
  const B = new Batch(), U = new Batch();   // B: iluminado, U: emisivo / sin iluminar

  const addCollider = (x0, z0, x1, z1, h, extra) => { const b = Object.assign({x0, z0, x1, z1, h, on: true}, extra); W.boxes.push(b); return b; };
  const addCircle = (x, z, r, h) => { W.circles.push({x, z, r, h}); };

  /* --- suelos --- */
  const floorMat = (tex, rep) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return new THREE.MeshLambertMaterial({map: t}); };
  const floor = (x0, z0, x1, z1, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m; };
  const tile = tileTex(), wood = woodTex();
  const fl = (x0, z0, x1, z1, tex, size) => floor(x0, z0, x1, z1, floorMat(tex, [(x1 - x0) / size, (z1 - z0) / size]));
  fl(30, 25, 1074, 594, tile, 150);                                        // zona diáfana
  fl(1074, 254, 1304, 594, marbleTex(), 120);                              // entrada
  fl(1254, 219, 1404, 338, marbleTex(), 120);                              // pasillo
  fl(1078, 25, 1254, 254, carpetTex('#5a2f3c'), 120);                      // reuniones (moqueta granate)
  fl(1254, 25, 1404, 219, carpetTex('#2c4a5e'), 120);                      // despacho
  fl(1404, 25, 1560, 334, carpetTex('#37424a'), 120);                      // sala grande
  fl(30, 594, 209, 704, wood, 130);                                        // pecera
  fl(209, 594, 806, 760, wood, 150);                                       // comedor
  fl(806, 594, 1074, 760, kitchenTex(), 60);                               // cocina
  fl(1304, 334, 1560, 760, marbleTex(), 120);                              // acceso
  fl(1074, 594, 1304, 760, kitchenTex(), 60);                              // baños
  fl(30, 704, 209, 760, kitchenTex(), 60);                                 // contador

  /* --- paredes (con huecos para puertas) --- */
  const WALLC = 0xeceef0;
  const wallMats = [];
  const wallMesh = (x0, z0, x1, z1, opts = {}) => {
    const w = x1 - x0, d = z1 - z0, h = opts.h || WH;
    const mat = new THREE.MeshLambertMaterial({color: opts.col || WALLC, transparent: !!opts.glass, opacity: opts.glass ? .28 : 1});
    if (opts.glass) mat.color.set(0x9fd6e8);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.castShadow = !opts.glass; m.receiveShadow = true; scene.add(m);
    const rec = {mesh: m, mat, x0, z0, x1, z1, h, glass: !!opts.glass, fade: 1, target: 1};
    if (!opts.glass) { W.walls.push(rec); mat.transparent = true; }
    wallMats.push(mat);
    addCollider(x0, z0, x1, z1, h);
    return rec;
  };
  // pared horizontal en z fija (de xa a xb) con huecos [[g0,g1],...]
  const wallH = (z, xa, xb, gaps = [], o) => { let cur = xa; for (const [g0, g1] of gaps.slice().sort((a, b) => a[0] - b[0])) { if (g0 > cur) wallMesh(cur, z - WT / 2, g0, z + WT / 2, o); cur = g1; } if (xb > cur) wallMesh(cur, z - WT / 2, xb, z + WT / 2, o); };
  const wallV = (x, za, zb, gaps = [], o) => { let cur = za; for (const [g0, g1] of gaps.slice().sort((a, b) => a[0] - b[0])) { if (g0 > cur) wallMesh(x - WT / 2, cur, x + WT / 2, g0, o); cur = g1; } if (zb > cur) wallMesh(x - WT / 2, cur, x + WT / 2, zb, o); };

  const G = {  // huecos de puerta (en coordenadas del plano)
    d1: [1130, 1200], d2: [1330, 1390], d3: [255, 320], d4: [440, 530], d5: [90, 170], d6: [900, 1000], d7: [470, 550],
  };
  // perímetro
  wallH(25, 30, 1560); wallH(760, 30, 1560); wallV(30, 25, 760); wallV(1560, 25, 760);
  // zona diáfana
  wallV(1074, 25, 594, [G.d4]);
  wallH(594, 30, 1074, [G.d5, [480, 580], G.d6]);
  // pecera / contador / comedor / cocina
  wallV(209, 594, 704, [], {glass: true}); wallV(209, 704, 760);
  wallH(704, 30, 209);
  wallV(806, 594, 760, [[650, 740]]);
  // entrada, baños, núcleo
  wallH(594, 1074, 1304); wallV(1304, 594, 760);
  wallV(1304, 334, 594, [G.d7]); wallH(334, 1304, 1560);
  // bloque norte
  wallH(254, 1074, 1254, [G.d1]); wallV(1254, 25, 254);
  wallH(219, 1254, 1404, [G.d2]); wallV(1404, 25, 334, [G.d3]);

  /* --- puertas correderas de cristal --- */
  const door = (id, axis, fixed, g0, g1, n, label) => {
    const lamp = new THREE.MeshBasicMaterial({color: 0xff3a4a});
    const grp = new THREE.Group(); scene.add(grp);
    const glassMat = new THREE.MeshLambertMaterial({color: 0x8fd3e6, transparent: true, opacity: .38});
    const len = g1 - g0, cx = axis === 'h' ? (g0 + g1) / 2 : fixed, cz = axis === 'h' ? fixed : (g0 + g1) / 2;
    const panel = new THREE.Mesh(axis === 'h' ? new THREE.BoxGeometry(len, WH - 10, 3) : new THREE.BoxGeometry(3, WH - 10, len), glassMat);
    panel.position.set(cx, (WH - 10) / 2, cz); grp.add(panel);
    // marco
    const fr = new THREE.MeshLambertMaterial({color: 0x2c2f36});
    const post = (px, pz, sx, sz) => { const p = new THREE.Mesh(new THREE.BoxGeometry(sx, WH, sz), fr); p.position.set(px, WH / 2, pz); p.castShadow = true; scene.add(p); };
    const lint = new THREE.Mesh(axis === 'h' ? new THREE.BoxGeometry(len + 6, 12, WT + 2) : new THREE.BoxGeometry(WT + 2, 12, len + 6), fr);
    lint.position.set(cx, WH - 6, cz); scene.add(lint);
    if (axis === 'h') { post(g0 - 1.5, fixed, 3, WT + 2); post(g1 + 1.5, fixed, 3, WT + 2); } else { post(fixed, g0 - 1.5, WT + 2, 3); post(fixed, g1 + 1.5, WT + 2, 3); }
    const bulb = new THREE.Mesh(axis === 'h' ? new THREE.BoxGeometry(18, 5, 3) : new THREE.BoxGeometry(3, 5, 18), lamp);
    bulb.position.set(cx + (axis === 'v' ? 0 : 0), WH - 14, cz); scene.add(bulb);
    const col = axis === 'h' ? addCollider(g0, fixed - 3, g1, fixed + 3, WH, {door: id}) : addCollider(fixed - 3, g0, fixed + 3, g1, WH, {door: id});
    const lab = labelSprite(label, '#fff', 'rgba(150,20,35,.9)', 512, 96, 'bold 40px system-ui');
    lab.scale.set(70, 13, 1); lab.position.set(cx, WH + 12, cz); scene.add(lab);
    const D = {id, n, axis, fixed, g0, g1, cx, cz, len, panel, lamp, grp, col, lab, label, open: false, t: 0, lockedMsg: 'Puerta bloqueada · completa antes la misión ' + (n - 1)};
    W.doors.push(D); return D;
  };
  door('d1', 'h', 254, G.d1[0], G.d1[1], 1, 'SALA DE REUNIONES');
  door('d2', 'h', 219, G.d2[0], G.d2[1], 2, 'DESPACHO');
  door('d3', 'v', 1404, G.d3[0], G.d3[1], 3, 'SALA GRANDE');
  door('d4', 'v', 1074, G.d4[0], G.d4[1], 4, 'ZONA DIÁFANA');
  door('d5', 'h', 594, G.d5[0], G.d5[1], 5, 'DESPACHO ACRISTALADO');
  door('d6', 'h', 594, G.d6[0], G.d6[1], 6, 'COCINA');
  door('d7', 'v', 1304, G.d7[0], G.d7[1], 7, 'ACCESO AL EDIFICIO');
  W.doors[0].open = true; W.doors[0].t = 1; W.doors[0].col.on = false; W.doors[0].panel.visible = false; W.doors[0].lamp.color.set(0x34e08a); W.doors[0].lab.visible = false;
  W.doors[6].lockedMsg = 'La salida sigue cerrada · resuelve las seis misiones';

  /* --- ventanas norte, logo y skyline --- */
  for (const w of SPEC.windows) {
    U.box(0x8fc8e8, (w.x0 + w.x1) / 2, 62, 29.3, w.x1 - w.x0, 48, .4);
    B.box(0x20252b, w.x0 - 1.5, 62, 29, 3, 52, 2); B.box(0x20252b, w.x1 + 1.5, 62, 29, 3, 52, 2); B.box(0x20252b, (w.x0 + w.x1) / 2, 62, 29, 2, 48, 2);
    B.box(0x20252b, (w.x0 + w.x1) / 2, 37, 29, w.x1 - w.x0 + 6, 3, 4);
  }
  // pared del logo (listones de madera + cartel)
  const lw = SPEC.plan.logoWall, lwm = (lw.x0 + lw.x1) / 2;
  for (let x = lw.x0 + 4; x < lw.x1 - 2; x += 9) B.box(0xb07a44, x, 50, 29, 6, 100, 3);
  B.box(0xffffff, lwm, 85, 30.4, lw.x1 - lw.x0, 54, 2.2); B.box(0xdddddd, lwm, 85, 31, lw.x1 - lw.x0 + 4, 58, 1);
  const logoPl = new THREE.Mesh(new THREE.PlaneGeometry(lw.x1 - lw.x0 - 10, (lw.x1 - lw.x0 - 10) * 607 / 2056 + 14), new THREE.MeshBasicMaterial({map: logoTex, transparent: true}));
  logoPl.scale.set(1, 1, 1); logoPl.position.set(lwm, 85, 31.7); scene.add(logoPl);

  /* --- mobiliario del plano original (mesas, sillas, monitores, planta) --- */
  const OAK = 0xd9b57a, DARK = 0x1c1d21;
  const tableBox = (x, z, w, d, h = 44) => { B.box(OAK, x + w / 2, h - 2, z + d / 2, w, 4, d); for (const [lx, lz] of [[x + 6, z + 6], [x + w - 6, z + 6], [x + 6, z + d - 6], [x + w - 6, z + d - 6]]) B.box(DARK, lx, (h - 4) / 2, lz, 3.5, h - 4, 3.5); addCollider(x, z, x + w, z + d, h); };
  for (const t of SPEC.tables) tableBox(t.x, t.y, t.width, t.height);
  const chair = (x, z, dx, dz, col = 0x1a1b1e, h = 24) => {
    const yaw = Math.atan2(dx, dz);
    const bx = -dx * 12, bz = -dz * 12;
    B.box(col, x, h, z, 24, 4, 24, yaw);            // asiento
    B.box(col, x + bx, h + 18, z + bz, 24, 30, 3.5, yaw);   // respaldo
    B.cyl(0x55585e, x, h / 2, z, 1.6, 1.6, h); B.box(0x55585e, x, 3, z, 26, 2.4, 3, yaw); B.box(0x55585e, x, 3, z, 3, 2.4, 26, yaw);
    addCircle(x, z, 10, 28);
  };
  const monitor = (x, z, nx, nz) => { const yaw = Math.atan2(nx, nz); B.box(DARK, x, 52, z, 32, 20, 2.4, yaw); U.box(0x1b4a6b, x + nx * 1.4, 52, z + nz * 1.4, 28, 16, .5, yaw); B.box(DARK, x - nx * 2, 46, z - nz * 2, 12, 2, 8, yaw); B.box(DARK, x - nx, 49, z - nz, 3, 8, 2, yaw); };
  for (const s of SPEC.seats.concat(SPEC.partnerSeats)) {
    chair(s.x, s.y, s.dir.x, s.dir.y);
    monitor(s.monitor.x, s.monitor.y, s.screenNormal.x, s.screenNormal.y);
    B.box(0x2a2c31, s.keyboard.x, 45, s.keyboard.y, 8.5, 1.4, 24, Math.atan2(s.dir.x, s.dir.y) + Math.PI / 2 * 0);
  }
  // escritorios de socios
  for (const d of SPEC.plan.partnerDesks) tableBox(d.x, d.y, d.width, d.height);
  // planta
  const P = SPEC.plant; B.cyl(0xeeeeee, P.x, 14, P.y, 15, 12, 28); B.cyl(0x4a3322, P.x, 28.5, P.y, 14, 14, 2);
  B.cyl(0x5a3d22, P.x, 50, P.y, 3, 3, 44); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 8 + (i % 4) * 4; B.sph(0x2f8f3d + (i % 3) * 0x0a1a05, P.x + Math.cos(a) * r, 62 + (i % 5) * 7, P.y + Math.sin(a) * r, 11, 1, .7, 1, 8); }
  addCircle(P.x, P.y, 20, 100);

  /* --- Sala de reuniones · ARCHIVO CENTRAL --- */
  for (let lv = 0; lv < 4; lv++) B.box(0x8a6a44, 1165, 14 + lv * 26, 41, 150, 3, 20);
  B.box(0x6c4f30, 1090, 50, 41, 3, 104, 20); B.box(0x6c4f30, 1240, 50, 41, 3, 104, 20);
  for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 17; i++) B.box([0xe8e0c8, 0xb43a3a, 0x3b6ea5, 0x4a8f5d, 0xd9a441][(i + lv * 2) % 5], 1096 + i * 8.5, 22 + lv * 26, 41, 6, 18 + (i % 3) * 3, 14);
  addCollider(1088, 30, 1244, 52, 105);
  tableBox(1125, 95, 80, 105); for (const [cx, cz, dx, dz] of [[1115, 115, 1, 0], [1115, 150, 1, 0], [1115, 185, 1, 0], [1215, 115, -1, 0], [1215, 150, -1, 0], [1215, 185, -1, 0]]) chair(cx, cz, dx, dz, 0x6b2d3a);
  B.box(0xf6f6f6, 1082.6, 74, 120, 1.5, 36, 60); B.box(0x888888, 1083.4, 56, 120, 1, 3, 62);
  for (let i = 0; i < 5; i++) { B.box(0xc9a46a, 1230 + (i % 2) * 8, 6 + Math.floor(i / 2) * 12, 238, 22, 12, 16, i * .2); }       // cajas de archivo
  addCollider(1220, 228, 1248, 248, 24);

  /* --- Despacho · KPI --- */
  for (let lv = 0; lv < 4; lv++) B.box(0x6e5a44, 1396, 14 + lv * 26, 80, 16, 3, 90); B.box(0x5a4936, 1396, 50, 36, 16, 104, 3); B.box(0x5a4936, 1396, 50, 124, 16, 104, 3);
  for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 9; i++) B.box([0x2f5aa0, 0xb43a3a, 0xe8e0c8][(i + lv) % 3], 1396, 22 + lv * 26, 42 + i * 9, 12, 18, 6);
  addCollider(1388, 34, 1404, 126, 105);
  const dsk = SPEC.plan.partnerDesks[0]; B.box(0xc9ae7e, dsk.x + 8, 40, dsk.y + dsk.height + 20, 50, 4, 28); addCollider(dsk.x, dsk.y + dsk.height, dsk.x + 58, dsk.y + dsk.height + 34, 44);
  B.cyl(0xeeeeee, 1275, 12, 205, 11, 9, 24); for (let i = 0; i < 6; i++) B.sph(0x2f8f3d, 1275 + Math.cos(i) * 6, 36 + i * 4, 205 + Math.sin(i) * 6, 10, 1, .8, 1, 8); addCircle(1275, 205, 12, 70);

  /* --- Sala grande · TORRE DE CONTROL --- */
  tableBox(1458, 90, 56, 190, 46); for (let i = 0; i < 5; i++) { chair(1445, 112 + i * 36, 1, 0, 0x2c3138); chair(1527, 112 + i * 36, -1, 0, 0x2c3138); }
  B.box(0x14161a, 1557, 70, 160, 3, 56, 120); addCollider(1553, 98, 1558, 222, 100);

  /* --- Pecera · ESTUDIO --- */
  for (let lv = 0; lv < 4; lv++) B.box(0xb89a6c, 36, 20 + lv * 22, 650, 10, 2.5, 100);
  for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 8; i++) B.box([0xeeeeee, 0xd9a441, 0x3b6ea5][(i + lv) % 3], 36, 26 + lv * 22, 610 + i * 12.5, 8, 14, 10);
  addCollider(31, 598, 44, 702, 95);

  /* --- Cocina · MIRADOR --- */
  B.box(0xf2f2f2, 940, 20, 748, 210, 40, 22); B.box(0xc9ae7e, 940, 41, 748, 212, 3, 24); addCollider(836, 737, 1046, 759, 42);
  B.box(0xdfe3e6, 1058, 45, 748, 22, 90, 24); addCollider(1046, 736, 1072, 760, 92);
  B.box(0x39424a, 868, 62, 760, 40, 18, 4); U.box(0x1b4a6b, 868, 62, 757.5, 34, 12, .5);
  B.cyl(0x22252a, 880, 43, 690, 22, 22, 3, 24); B.cyl(0x22252a, 880, 20, 690, 2.2, 2.2, 40); addCircle(880, 690, 24, 46);
  for (const [sx, sz] of [[850, 690], [910, 690], [880, 660], [880, 720]]) { B.cyl(0xe8392f, sx, 28, sz, 9, 9, 3); B.cyl(0x22252a, sx, 14, sz, 1.5, 1.5, 28); addCircle(sx, sz, 10, 30); }

  /* --- Comedor (libre) --- */
  for (const [tx, tz] of [[290, 640], [460, 640], [630, 640]]) { tableBox(tx, tz, 110, 46, 42); for (const dx of [20, 55, 90]) { chair(tx + dx, tz - 16, 0, 1, 0xb8782f, 22); chair(tx + dx, tz + 62, 0, -1, 0xb8782f, 22); } }

  /* --- Entrada (vestíbulo) --- */
  B.box(0xf5f5f5, 1140, 24, 573, 100, 48, 26); B.box(0xc9ae7e, 1140, 49, 573, 102, 3, 28); addCollider(1090, 560, 1190, 586, 50);
  B.box(0x4a6275, 1255, 12, 576, 82, 24, 26); B.box(0x4a6275, 1255, 34, 586, 82, 20, 6); B.box(0xb07a44, 1255, 3, 576, 84, 6, 28); addCollider(1214, 563, 1297, 589, 36);
  B.cyl(0x22252a, 1215, 43, 400, 21, 21, 3, 22); B.cyl(0x22252a, 1215, 20, 400, 2.2, 2.2, 40); addCircle(1215, 400, 22, 46);
  for (const [sx, sz] of [[1190, 400], [1240, 400], [1215, 428]]) { B.cyl(0xe8392f, sx, 28, sz, 9, 9, 3); B.cyl(0x22252a, sx, 14, sz, 1.5, 1.5, 28); addCircle(sx, sz, 10, 30); }

  /* --- Árbol de Navidad --- */
  const tx = 1112, tz = 312;
  B.cyl(0x5a3d22, tx, 8, tz, 5, 6, 16);
  B.cone(0x1f7a3a, tx, 38, tz, 30, 44); B.cone(0x278f45, tx, 68, tz, 24, 40); B.cone(0x2fa353, tx, 96, tz, 17, 36);
  B.cyl(0xe8392f, tx, 8, tz, 22, 24, 2.6, 14);
  const orn = [0xe8392f, 0xffd24a, 0x4aa3ff, 0xffffff]; for (let i = 0; i < 26; i++) { const a = i * 2.4, lvl = i % 3, r = [26, 20, 13][lvl] * (.55 + (i % 5) * .08), y = [34, 62, 90][lvl] - 5 + (i % 4) * 4; B.sph(orn[i % 4], tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, 2.6, 1, 1, 1, 7); }
  for (let i = 0; i < 24; i++) { const a = i * 1.7, lvl = i % 3, r = [27, 21, 14][lvl] * .85, y = [30, 58, 88][lvl] + (i % 5) * 3; U.sph([0xfff2a0, 0xff6677, 0x7fe8ff][i % 3], tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, 1.8, 1, 1, 1, 6); }
  U.cone(0xffd24a, tx, 121, tz, 6, 12, 5);
  for (const [gx, gz, c] of [[tx - 22, tz + 26, 0xe8392f], [tx + 2, tz + 32, 0x2f5aa0], [tx + 26, tz + 20, 0x34a853]]) { B.box(c, gx, 7, gz, 14, 14, 14, gx * .1); B.box(0xffe27a, gx, 7, gz, 14.4, 15, 2.5, gx * .1); }
  addCircle(tx, tz, 26, 120);

  /* --- Guirnaldas de luces (norte, comedor, cocina) --- */
  const bulbCols = [0xff4a5a, 0xffd24a, 0x4affb0, 0x6ab6ff];
  const garland = (x0, x1, z, yy, n) => { for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = yy - Math.sin(u * Math.PI * 6) * 0 - Math.abs(Math.sin(u * Math.PI * 7)) * 8; U.sph(bulbCols[i % 4], x, y, z, 2, 1, 1.2, 1, 6); } B.box(0x203a28, (x0 + x1) / 2, yy - 2, z, x1 - x0, 1, 1); };
  garland(36, 1068, 31, 108, 96); garland(1082, 1250, 31, 108, 20); garland(216, 800, 757, 108, 56); garland(812, 1068, 757, 108, 24);

  /* --- Mirador de la cocina (cartel) y señales de sala --- */
  U.box(0x7fb4d8, 940, 78, 758.6, 150, 26, .5); B.box(0x20252b, 940, 78, 758.2, 154, 30, .6);

  /* --- Núcleo de acceso: ascensores y salida --- */
  B.box(0x8d939a, 1553, 52, 560, 4, 104, 118); for (let i = 0; i < 2; i++) B.box(0xb9bec4, 1550.5, 48, 530 + i * 58 + 29 - 29, 2.2, 90, 54);
  U.box(0xffe8a0, 1550, 112, 560, 1, 7, 100); addCollider(1546, 500, 1560, 620, 104);
  tableBox(1338, 345, 80, 22, 40); B.cyl(0x5a3d22, 1330, 8, 700, 5, 6, 16); B.cone(0x1f7a3a, 1330, 42, 700, 30, 56); B.cone(0x278f45, 1330, 82, 700, 21, 48); U.cone(0xffd24a, 1330, 114, 700, 5, 10, 5); addCircle(1330, 700, 26, 110);
  B.box(0xe8392f, 1480, 52, 345, 120, 1.2, 4);

  const bm = B.mesh(lit), um = U.mesh(unlit, false);
  if (bm) { bm.receiveShadow = true; scene.add(bm); } if (um) scene.add(um);

  /* --- carteles: televisión/cuadros con texturas dibujadas --- */
  const screenPlane = (tex, w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex})); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  screenPlane(chartTex('radar'), 112, 50, 1554.8, 70, 160, -Math.PI / 2);       // sala grande
  screenPlane(chartTex('bars'), 70, 40, 1387.5, 78, 80, -Math.PI / 2);                    // despacho (encima de estantería)
  screenPlane(chartTex('doc'), 50, 28, 1081, 80, 175, Math.PI / 2);                // sala de reuniones
  screenPlane(chartTex('lines'), 120, 46, 1060, 70, 540, Math.PI / 2);              // zona diáfana (pared este)
  screenPlane(chartTex('lines'), 70, 40, 1000, 0, 0, 0).visible = false;
  // salida
  const exitSign = labelSprite('SALIDA', '#2cff9a', 'rgba(4,30,18,.92)', 512, 128, 'bold 74px system-ui'); exitSign.scale.set(70, 17.5, 1); exitSign.position.set(1540, 128, 560); scene.add(exitSign); W.exitSign = exitSign;
  const exitGlow = new THREE.PointLight(0x2cff9a, 0, 260); exitGlow.position.set(1520, 60, 560); scene.add(exitGlow); W.exitGlow = exitGlow;
  W.exitPos = {x: 1530, z: 560};
  W.lwm = lwm;

  /* --- exterior: fachada, cielo y skyline (visible desde la cámara cinemática) --- */
  const fac = new THREE.Mesh(new THREE.BoxGeometry(1590, 520, 780), new THREE.MeshLambertMaterial({color: 0x32506f}));
  fac.position.set(795, -262, 392); scene.add(fac);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1604, 10, 794), new THREE.MeshLambertMaterial({color: 0x20252b})); rim.position.set(795, 1, 392); rim.scale.set(1, .001, 1); // (sólo borde visual)
  const sk = new Batch(); const rs = (() => { let s = 99; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 90; i++) { const a = rs() * Math.PI * 2, r = 1300 + rs() * 2200, w = 120 + rs() * 220, h = 400 + rs() * 1500, x = 795 + Math.cos(a) * r * 1.3, z = 392 + Math.sin(a) * r; sk.box([0x6e8aa6, 0x7f9bb7, 0x5f7c99, 0x8aa5be][i % 4], x, h / 2 - 700, z, w, h, w * (.7 + rs() * .5)); }
  const skm = sk.mesh(new THREE.MeshLambertMaterial({vertexColors: true}), false); if (skm) scene.add(skm);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshBasicMaterial({color: 0x9db4c8})); ground.rotation.x = -Math.PI / 2; ground.position.y = -702; scene.add(ground);

  W.lit = lit; W.wallMats = wallMats;
  return W;
}
