import * as THREE from 'three';
import {buildWorld, labelSprite, BOUNDS, WH, makeTex} from './world.js';
import {loadModels, makeChar} from './chars.js';
import {audioInit, toggleMusic, musicOn, sfx} from './audio.js';
import {rooms, world} from './data.js';
import {LOGO} from './assets.js';
import {SPEC} from './spec.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const norm = s => String(s).trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, '');
function parseValue(s){let x=String(s).trim().replace(/\s/g,'').replace(/%$/,'');if(/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(x))x=x.replace(/\./g,'');x=x.replace(',','.');return /^[-+]?\d+(?:\.\d+)?$/.test(x)?Number(x):NaN}
function right(value,c){if(c.kind==='number')return Number.isFinite(parseValue(value))&&Math.abs(parseValue(value)-Number(c.answer))<.011;if(c.kind==='codes'){const ids=s=>norm(s).split(/[,;\s+/]+/).filter(Boolean).sort().join(',');return ids(value)===ids(c.answer)}return norm(value)===norm(c.answer)}

/* ================= estado ================= */
const S = {state: 'boot', index: 0, completed: false, money: 0, shownMoney: 0, startedAt: null, elapsedMs: 0, attemptedCopy: new Set(), submissions: [], player: '', gender: 'chica', t: 0};
const K = {}; let pressed = {};
const hudMsg = {};

/* ================= render ================= */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = (() => { const t = makeTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b95c0'); gr.addColorStop(.5, '#a9c4dc'); gr.addColorStop(1, '#dfe9f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); return t; })();
scene.fog = new THREE.Fog(0xcfdde9, 2500, 9000);
const camera = new THREE.PerspectiveCamera(55, 1, 5, 14000);
scene.add(new THREE.HemisphereLight(0xe8f1ff, 0x8d8a86, 1.05));
const sun = new THREE.DirectionalLight(0xfff1dc, 1.55); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -430, right: 430, top: 430, bottom: -430, near: 50, far: 1600}); sun.shadow.bias = -.0007; sun.shadow.normalBias = .6;
scene.add(sun, sun.target);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ================= mundo y personajes ================= */
let W, player = null, npcs = [], logoTex;
const P = {x: 1190, z: 470, y: 0, vy: 0, yaw: Math.PI, ground: true, speed: 0, r: 12, coyote: 0, visible: true};
const CAM = {yaw: 0, pitch: .78, dist: 250, x: 0, y: 0, z: 0, drag: false, lx: 0, ly: 0};
const NPC_DEF = [
  {model: 'woman-dress', pos: [1108, 196], look: [1165, 160], colors: {Skin: 0xf0c4a2}},
  {model: 'man-hoodie', pos: [1296, 184], look: [1330, 130], colors: {Purple: 0x2f5aa0, Skin: 0xe6b894, White: 0xe9e9ea}},
  {model: 'woman-suit', pos: [1468, 284], look: [1480, 200], colors: {Skin: 0xe9bb98, Black: 0x232b36}},
  {model: 'woman-casual', pos: [700, 392], look: [600, 380], colors: {White: 0xb43a3a, Skin: 0xf1c9a5, Grey: 0x2b3340}},
  {model: 'man-suit', pos: [186, 624], look: [120, 650], colors: {Skin: 0xe2b28c}},
  {model: 'woman-suit', pos: [1004, 664], look: [900, 690], colors: {Skin: 0xd9a77f, Black: 0x1f5b4a, Hair_Blond: 0x3a2412}},
];
const MARK = {};
function markerTex(kind) {
  return makeTex(128, 128, (g) => {
    g.translate(64, 64);
    if (kind === 'ok') { g.fillStyle = '#34e08a'; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill(); g.strokeStyle = '#06331c'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-6, 20); g.lineTo(26, -18); g.stroke(); }
    else if (kind === 'lock') { g.fillStyle = '#7b8794'; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill(); g.fillStyle = '#fff'; for (const x of [-20, 0, 20]) { g.beginPath(); g.arc(x, 0, 7, 0, 7); g.fill(); } }
    else { g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill(); g.strokeStyle = '#7a4d00'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#5a2b00'; g.font = '900 86px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 6); }
  });
}
function setMarker(n, kind) { if (n.kind === kind) return; n.kind = kind; n.marker.material.map = MARK[kind]; n.marker.material.needsUpdate = true; n.beacon.visible = kind === 'act'; n.ring.visible = kind === 'act'; }

async function init() {
  logoTex = new THREE.TextureLoader().load(LOGO); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
  MARK.act = markerTex('act'); MARK.ok = markerTex('ok'); MARK.lock = markerTex('lock');
  W = buildWorld(scene, logoTex);
  await loadModels();
  NPC_DEF.forEach((d, i) => {
    const z = world.mapZones[i], ch = makeChar(d.model, {colors: d.colors, santa: true});
    ch.root.position.set(d.pos[0], 0, d.pos[1]); ch.model.rotation.y = Math.atan2(d.look[0] - d.pos[0], d.look[1] - d.pos[1]); scene.add(ch.root);
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({map: MARK.lock, transparent: true, depthWrite: false, depthTest: false})); marker.scale.set(24, 24, 1); marker.position.set(d.pos[0], 138, d.pos[1]); marker.renderOrder = 20; scene.add(marker);
    const tag = labelSprite(z.npc, '#fff', 'rgba(10,22,38,.78)', 512, 96, 'bold 44px system-ui'); tag.scale.set(52, 9.8, 1); tag.position.set(d.pos[0], 122, d.pos[1]); tag.material.depthTest = false; tag.renderOrder = 19; scene.add(tag);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 420, 20, 1, true), new THREE.MeshBasicMaterial({color: 0xffd24a, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})); beacon.position.set(d.pos[0], 210, d.pos[1]); scene.add(beacon);
    const ring = new THREE.Mesh(new THREE.RingGeometry(24, 30, 36), new THREE.MeshBasicMaterial({color: 0xffd24a, transparent: true, opacity: .8, side: THREE.DoubleSide})); ring.rotation.x = -Math.PI / 2; ring.position.set(d.pos[0], .6, d.pos[1]); scene.add(ring);
    const n = {i, def: d, ch, x: d.pos[0], z: d.pos[1], marker, tag, beacon, ring, kind: ''}; setMarker(n, i === 0 ? 'act' : 'lock'); npcs.push(n);
  });
  buildPlayer();
  buildMiniBase();
}
function buildPlayer() {
  if (player) scene.remove(player.root);
  const f = S.gender === 'chica';
  player = makeChar(f ? 'woman-casual' : 'man-hoodie', {logo: logoTex, colors: f ? {White: 0xf7f7f5, Skin: 0xf0c4a2, Grey: 0x2f3a4f, Orange: 0x3a2a1c} : {Purple: 0xf4f4f2, Skin: 0xf0c4a2, LightBlue: 0x35507a}});
  scene.add(player.root);
}

/* ================= colisiones ================= */
function blockedAt(x, z, y, r) {
  for (const b of W.boxes) { if (!b.on || b.h <= y + 12) continue; const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1); if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true; }
  for (const c of W.circles) { if (c.h <= y + 12) continue; if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + r) ** 2) return true; }
  for (const n of npcs) { if (!n.visible && n.visible !== undefined) continue; if ((x - n.x) ** 2 + (z - n.z) ** 2 < (14 + r) ** 2) return true; }
  return x < BOUNDS.x0 + r + 4 || x > BOUNDS.x1 - r - 4 || z < BOUNDS.z0 + r + 4 || z > BOUNDS.z1 - r - 4;
}
function groundAt(x, z, y) {
  let g = 0; const r = P.r * .6;
  for (const b of W.boxes) { if (!b.on || b.h > y + 12 || b.h <= g || b.h >= WH) continue; const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1); if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) g = b.h; }
  for (const c of W.circles) { if (c.h > y + 12 || c.h <= g || c.h >= WH) continue; if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + r) ** 2) g = c.h; }
  return g;
}

/* ================= entrada ================= */
const typing = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '');
addEventListener('keydown', e => {
  if (typing()) { if (e.code === 'Escape') { document.activeElement.blur(); } return; }
  if (e.repeat && !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) { if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!K[e.code]) pressed[e.code] = true; K[e.code] = true;
});
addEventListener('keyup', e => { K[e.code] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; });
canvas.addEventListener('mousedown', e => { if (S.state !== 'play') return; CAM.drag = true; CAM.lx = e.clientX; CAM.ly = e.clientY; });
addEventListener('mouseup', () => { CAM.drag = false; });
addEventListener('mousemove', e => { if (!CAM.drag) return; CAM.yaw -= (e.clientX - CAM.lx) * .006; CAM.pitch = clamp(CAM.pitch + (e.clientY - CAM.ly) * .004, .2, 1.2); CAM.lx = e.clientX; CAM.ly = e.clientY; });
canvas.addEventListener('wheel', e => { if (S.state === 'play') { CAM.dist = clamp(CAM.dist + e.deltaY * .25, 120, 420); e.preventDefault(); } }, {passive: false});

/* ================= HUD ================= */
function toast(msg, ms = 3200, cls = '') { const t = $('toast'); t.textContent = msg; t.className = 'show ' + cls; clearTimeout(hudMsg.toast); hudMsg.toast = setTimeout(() => { t.className = ''; }, ms); }
function banner(big, small) { const b = $('banner'); b.innerHTML = `<span class="b1">${big}</span><span class="b2">${small || ''}</span>`; b.className = 'show'; clearTimeout(hudMsg.banner); hudMsg.banner = setTimeout(() => { b.className = ''; }, 4200); }
const fmtMoney = n => '€ ' + Math.round(n).toLocaleString('es-ES');
function seconds() { return Math.floor((S.elapsedMs + (S.startedAt === null ? 0 : performance.now() - S.startedAt)) / 1000); }
const fmtTime = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
function exact() { return S.submissions.reduce((s, r) => s + r.score, 0); }
function startTimer() { if (S.startedAt !== null || S.completed) return; S.startedAt = performance.now(); }
function stopTimer() { S.elapsedMs = seconds() * 1000; S.startedAt = null; }

const ZONES = [
  ['reunion', 'SALA DE REUNIONES', 1078, 25, 1254, 254], ['despacho', 'DESPACHO', 1254, 25, 1404, 219], ['sala', 'SALA GRANDE DE REUNIONES', 1404, 25, 1560, 334],
  ['pasillo', 'PASILLO', 1254, 219, 1404, 334], ['entrada', 'ENTRADA · VESTÍBULO', 1074, 254, 1304, 594], ['nucleo', 'ACCESO AL EDIFICIO', 1304, 334, 1560, 760],
  ['pecera', 'DESPACHO ACRISTALADO', 30, 594, 209, 704], ['comedor', 'COMEDOR', 209, 594, 806, 760], ['cocina', 'COCINA · MIRADOR', 806, 594, 1074, 760], ['open', 'ZONA DIÁFANA · OPEN SPACE', 30, 25, 1074, 594]];
function zoneAt(x, z) { for (const q of ZONES) if (x >= q[2] && x < q[4] && z >= q[3] && z < q[5]) return q; return null; }
let lastZone = '';

function objective() {
  if (S.completed) return {text: 'COMPLETADO', pos: null};
  if (S.index >= rooms.length) return {text: 'Sal de la oficina: ve al ascensor del ACCESO AL EDIFICIO', pos: W.exitPos};
  const n = npcs[S.index], zn = world.mapZones[S.index];
  return {text: `MISIÓN ${String(S.index + 1).padStart(2, '0')} · ${zn.title.toUpperCase()} — habla con ${zn.npc}`, pos: {x: n.x, z: n.z}};
}
function updateHud(dt) {
  S.shownMoney += (S.money - S.shownMoney) * Math.min(1, dt * 5); if (Math.abs(S.money - S.shownMoney) < 1) S.shownMoney = S.money;
  $('money').textContent = fmtMoney(S.shownMoney);
  $('hscore').textContent = `${exact()}/60`; $('hmis').textContent = `${S.submissions.length}/6`; $('hclock').textContent = fmtTime(seconds());
  const o = objective(); $('objtxt').textContent = o.text;
  if (o.pos) {
    const dx = o.pos.x - P.x, dz = o.pos.z - P.z, d = Math.hypot(dx, dz); $('objdist').textContent = Math.round(d * .0175) + ' m';
    const a = Math.atan2(dx, dz) - (Math.atan2(-Math.sin(CAM.yaw), -Math.cos(CAM.yaw)) * 0 + 0); const fwd = Math.atan2(-Math.sin(CAM.yaw), -Math.cos(CAM.yaw)); // dirección de la cámara en el plano
    const ang = Math.atan2(dx, dz) - Math.atan2(-Math.sin(CAM.yaw), -Math.cos(CAM.yaw));
    $('objarrow').style.transform = `rotate(${(-Math.atan2(Math.sin(ang), Math.cos(ang)) * 180 / Math.PI + 180).toFixed(1)}deg)`;
  }
  const z = zoneAt(P.x, P.z); const zn = z ? z[1] : ''; if (zn !== lastZone && zn) { lastZone = zn; const el = $('zone'); el.textContent = zn; el.className = 'show'; clearTimeout(hudMsg.zone); hudMsg.zone = setTimeout(() => { el.className = ''; }, 2600); }
}

/* ================= minimapa ================= */
const MW = 1560, MH = 760; let miniBase = null;
function buildMiniBase() {
  const c = document.createElement('canvas'); c.width = 780; c.height = 380; const g = c.getContext('2d'); g.scale(.5, .5); g.fillStyle = '#0b1b2c'; g.fillRect(0, 0, MW, MH);
  const fill = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(x0, z0, x1 - x0, z1 - z0); };
  fill(30, 25, 1074, 594, '#21425a'); fill(1078, 25, 1254, 254, '#4a2a38'); fill(1254, 25, 1404, 219, '#254256'); fill(1404, 25, 1560, 334, '#313b44'); fill(1074, 254, 1304, 594, '#3a4a5c'); fill(1254, 219, 1404, 338, '#3a4a5c');
  fill(30, 594, 209, 704, '#6b5a3c'); fill(209, 594, 806, 760, '#5d4c33'); fill(806, 594, 1074, 760, '#4b5c66'); fill(1304, 334, 1560, 760, '#3c5446'); fill(1074, 594, 1304, 760, '#273441'); fill(30, 704, 209, 760, '#273441');
  g.fillStyle = 'rgba(255,255,255,.2)'; for (const b of W.boxes) if (!b.door && b.h < 60 && b.h > 20) g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
  g.fillStyle = '#d7e4ee'; for (const w of W.walls) g.fillRect(w.x0, w.z0, w.x1 - w.x0, w.z1 - w.z0);
  g.fillStyle = '#7fd0e8'; for (const m of W.decor.children) { }
  g.font = 'bold 34px system-ui'; g.fillStyle = 'rgba(255,255,255,.75)'; g.textAlign = 'center';
  [['REUNIONES', 1166, 150], ['DESPACHO', 1329, 120], ['SALA GRANDE', 1482, 180], ['ENTRADA', 1190, 430], ['ACCESO', 1432, 560], ['OPEN SPACE', 560, 400], ['PECERA', 120, 650], ['COMEDOR', 500, 700], ['COCINA', 940, 700]].forEach(([t, x, z]) => g.fillText(t, x, z));
  miniBase = c;
}
function drawMini(cv, big) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.drawImage(miniBase, 0, 0, w, h); const s = w / MW; g.save(); g.scale(s, s);
  for (const d of W.doors) { g.fillStyle = d.open ? '#34e08a' : '#ff3a4a'; if (d.axis === 'h') g.fillRect(d.g0, d.fixed - 6, d.g1 - d.g0, 12); else g.fillRect(d.fixed - 6, d.g0, 12, d.g1 - d.g0); }
  const o = objective(); const pulse = 22 + Math.sin(performance.now() / 250) * 8;
  if (o.pos) { g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(o.pos.x, o.pos.z, pulse, 0, 7); g.globalAlpha = .35; g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(o.pos.x, o.pos.z, 14, 0, 7); g.fill(); g.strokeStyle = '#4a2c00'; g.lineWidth = 4; g.stroke(); }
  for (const n of npcs) { g.fillStyle = n.kind === 'ok' ? '#34e08a' : '#9aa7b3'; g.beginPath(); g.arc(n.x, n.z, 9, 0, 7); g.fill(); }
  g.translate(P.x, P.z); g.rotate(-P.yaw + Math.PI); g.fillStyle = '#ff3b4f'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -24); g.lineTo(16, 18); g.lineTo(0, 9); g.lineTo(-16, 18); g.closePath(); g.fill(); g.stroke();
  g.restore();
}

/* ================= puertas ================= */
function unlockDoor(n) {
  const d = W.doors[n]; if (!d || d.open) return; d.open = true; d.col.on = false; d.lamp.color.set(0x34e08a); d.lab.visible = false; sfx('unlock');
}
function updateDoors(dt) { for (const d of W.doors) { const target = d.open ? 1 : 0; d.t += (target - d.t) * Math.min(1, dt * 4); d.panel.material.opacity = .38 * (1 - d.t); d.panel.visible = d.t < .96; const k = 1 - d.t; if (d.axis === 'h') d.panel.scale.x = Math.max(.02, k); else d.panel.scale.z = Math.max(.02, k); } }

/* ================= misiones / terminal ================= */
const payload = r => `${r.prompt}\n\n===== DOCUMENTACIÓN DEL CASO (FICTICIA) =====\n${r.evidence}\n===== FIN DE LOS DATOS =====\nEntrega el informe completo con evidencias y razonamiento verificable.`;
async function copyText(text) { try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) {} const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.focus(); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); return ok; }

function openDialog(i) {
  const z = world.mapZones[i], n = npcs[i]; S.state = 'dialog'; for (const k in K) K[k] = false;
  $('dlgname').textContent = z.npc; $('dlgrole').textContent = z.role; $('dlgav').textContent = z.avatar; $('dlgq').textContent = '«' + z.line + '»'; $('dlgobj').textContent = 'Misión ' + String(i + 1).padStart(2, '0') + ' · ' + z.objective;
  $('dlg').classList.remove('hidden'); sfx('talk'); n.talking = true;
}
function closeDialog() { $('dlg').classList.add('hidden'); if (S.state === 'dialog') S.state = 'play'; npcs.forEach(n => n.talking = false); }
function openTerminal(i) {
  const r = rooms[i], z = world.mapZones[i]; S.state = 'term'; closeDialog(); S.state = 'term'; for (const k in K) K[k] = false;
  $('t_badge').textContent = r.badge; $('t_skill').textContent = r.skill; $('t_loc').textContent = `CREARA CITY / ${z.title.toUpperCase()} · MISIÓN ${String(i + 1).padStart(2, '0')}`;
  $('t_npc').textContent = z.avatar; $('t_npcname').textContent = z.npc; $('t_npctitle').textContent = z.role; $('t_npcq').textContent = '«' + z.line + '»';
  $('t_title').textContent = r.title; $('t_story').textContent = r.story; $('t_evidence').textContent = r.evidence; $('t_mission').textContent = r.mission;
  $('t_hint').textContent = r.hint; $('t_hint').classList.remove('show'); $('t_fb').textContent = ''; $('t_report').value = ''; $('t_counter').textContent = '0 / 150 caracteres mínimos'; $('t_checks').replaceChildren();
  r.checks.forEach((c, j) => { const div = document.createElement('div'); div.className = 'checkfield'; const lab = document.createElement('label'); lab.className = 'label'; lab.htmlFor = 'check' + j; lab.textContent = `${c.label} (${c.points} pt)`; const f = document.createElement('input'); f.id = 'check' + j; f.className = 'field'; f.type = 'text'; f.maxLength = 120; f.autocomplete = 'off'; f.spellcheck = false; f.required = true; div.append(lab, f); $('t_checks').appendChild(div); });
  $('term').classList.remove('hidden'); $('term').scrollTop = 0;
}
function closeTerminal() { $('term').classList.add('hidden'); if (S.state === 'term') S.state = 'play'; if (document.activeElement) document.activeElement.blur(); }
function submitMission(e) {
  e.preventDefault(); const i = S.index, r = rooms[i];
  if (!S.attemptedCopy.has(i)) { $('t_fb').textContent = 'Primero pulsa «Copiar prompt y datos» para comenzar la misión y su cronómetro.'; return; }
  const report = $('t_report').value.trim(); if (report.length < 150) { $('t_fb').textContent = 'Pega el informe completo de Copilot (al menos 150 caracteres).'; $('t_report').focus(); return; }
  const answers = r.checks.map((c, j) => $('check' + j).value.trim()); const score = r.checks.reduce((sum, c, j) => sum + (right(answers[j], c) ? c.points : 0), 0);
  S.submissions.push({room: i + 1, missionId: r.missionId, zoneId: r.zoneId, title: r.title, checks: r.checks.map((c, j) => ({label: c.label, response: answers[j], points: c.points, earned: right(answers[j], c) ? c.points : 0})), report, score});
  const prize = 2500 + score * 250; S.money += prize; S.index++;
  setMarker(npcs[i], 'ok'); if (S.index < rooms.length) setMarker(npcs[S.index], 'act');
  closeTerminal(); sfx('fanfare');
  if (S.index < rooms.length) { unlockDoor(S.index); banner('MISIÓN SUPERADA', `+${fmtMoney(prize)} · exactitud ${score}/10 · se abre ${W.doors[S.index].label}`); toast(`Misión ${i + 1} completada: ${score}/10 puntos de exactitud. La calidad y utilidad las evalúa el jurado.`, 6000); }
  else { S.completed = true; stopTimer(); unlockDoor(6); W.exitGlow.intensity = 2; banner('¡SALIDA DESBLOQUEADA!', `+${fmtMoney(prize)} · ve al ascensor del ACCESO AL EDIFICIO`); toast('Has resuelto las seis misiones. La salida de la oficina está abierta.', 7000); S.exitReady = true; }
}

/* ================= final cinemático ================= */
const CI = {t: 0, on: false, snow: null, conf: null, done: false};
function startCinematic() {
  S.state = 'cine'; CI.on = true; CI.t = 0; CI.done = false; for (const k in K) K[k] = false; $('hud').classList.add('hidden'); $('cineText').className = ''; closeDialog();
  const mk = (n, col, size, spread, y0, vy) => { const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = 780 + (Math.random() - .5) * spread; pos[i * 3 + 1] = Math.random() * y0; pos[i * 3 + 2] = 380 + (Math.random() - .5) * spread * .6; const c = new THREE.Color(col(i)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({size, vertexColors: true, transparent: true, opacity: .95, depthWrite: false})); p.userData.vy = vy; p.frustumCulled = false; scene.add(p); return p; };
  CI.snow = mk(900, () => 0xffffff, 5, 2600, 900, 60); CI.conf = mk(500, i => [0xe8392f, 0xffd24a, 0x34e08a, 0x4aa3ff, 0xff7ac8][i % 5], 6, 1400, 700, 110); CI.conf.visible = false;
  CI.from = {x: CAM.x, y: CAM.y, z: CAM.z}; sfx('ding');
}
function updateCinematic(dt) {
  CI.t += dt; const t = CI.t;
  // avatar: camina hasta el ascensor, celebra y entra
  const ex = 1534, ez = 560;
  if (t < 3) { const dx = ex - P.x, dz = ez - P.z, d = Math.hypot(dx, dz); if (d > 30) { const sp = 190; P.x += dx / d * sp * dt; P.z += dz / d * sp * dt; P.yaw = Math.atan2(dx, dz); P.speed = sp; } else P.speed = 0; if (P.speed === 0) P.yaw = Math.atan2(1, 0); }
  else if (t < 5.2) { P.speed = 0; if (t < 3.1) sfx('finale'); const k = (t - 3) % 1.05; P.vy = 0; const jy = Math.max(0, Math.sin(Math.min(1, k / .8) * Math.PI)) * 46; P.y = jy; P.ground = jy <= .1; P.yaw = Math.PI / 2 + Math.sin(t * 4) * .2; CI.conf.visible = true; }
  else if (t < 7) { P.y = 0; P.ground = true; P.yaw = Math.PI / 2; P.speed = 140; P.x += 120 * dt; if (P.x > 1548) player.root.visible = false; }
  const target = new THREE.Vector3(P.x, 60, P.z);
  let cp;
  if (t < 3) cp = new THREE.Vector3(lerp(CI.from.x, 1400, Math.min(1, t / 3)), lerp(CI.from.y, 140, Math.min(1, t / 3)), lerp(CI.from.z, 650, Math.min(1, t / 3)));
  else if (t < 7) { const u = (t - 3) / 4; cp = new THREE.Vector3(lerp(1400, 1360, u), lerp(140, 190, u), lerp(650, 470, u)); }
  else { const u = clamp((t - 7) / 7, 0, 1), e = u * u * (3 - 2 * u), a = lerp(.4, 1.9, e), r = lerp(500, 2000, e); target.set(lerp(1500, 790, e), lerp(60, 20, e), lerp(560, 390, e)); cp = new THREE.Vector3(target.x + Math.sin(a) * r * .55, lerp(200, 1250, e), target.z + Math.cos(a) * r); }
  camera.position.lerp(cp, Math.min(1, dt * 4)); if (t < .02) camera.position.copy(cp); camera.lookAt(target); camera.fov = lerp(camera.fov, t > 7 ? 50 : 58, Math.min(1, dt * 2)); camera.updateProjectionMatrix();
  for (const p of [CI.snow, CI.conf]) { if (!p) continue; const a = p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.array[i * 3 + 1] - p.userData.vy * dt; a.array[i * 3] += Math.sin(t * 1.3 + i) * .4; if (y < 0) y += 900; a.array[i * 3 + 1] = y; } a.needsUpdate = true; }
  if (t > 6.2 && !CI.shown) { CI.shown = true; $('cineText').className = 'show'; }
  if (t > 8.5 && !CI.done) { CI.done = true; $('endcard').classList.add('show'); S.state = 'end'; fillEnd(); }
  W.exitGlow.intensity = 3 + Math.sin(t * 6);
}

/* ================= pantalla final ================= */
function fillEnd() {
  $('e_player').textContent = `Participante: ${S.player}`; $('e_exact').textContent = `${exact()} / 60`; $('e_time').textContent = fmtTime(seconds()); $('e_formula').textContent = `pendiente / 100 (${exact()} puntos de exactitud + hasta 40 del jurado)`; $('e_money').textContent = fmtMoney(S.money);
  $('e_results').replaceChildren(); S.submissions.forEach(s => { const li = document.createElement('li'); li.textContent = `Misión ${s.room} · ${s.title}: ${s.score}/10 puntos de exactitud`; $('e_results').appendChild(li); });
}
function submissionText() {
  const lines = ['CAJA 23 · CREARA CITY · ESCAPE ROOM COPILOT', 'ENTREGA PARA EVALUACIÓN POR EL JURADO', 'Participante: ' + S.player, 'Exactitud objetiva: ' + exact() + '/60', 'Calidad (jurado): pendiente /20', 'Utilidad (jurado): pendiente /20', 'Puntuación final: pendiente /100', 'Tiempo informativo (NO puntuable): ' + fmtTime(seconds()), '', 'Regla: gana el mayor total de exactitud + calidad + utilidad. El tiempo NO cuenta.', ''];
  for (const s of S.submissions) { lines.push('='.repeat(70), `MISIÓN ${s.room} · ${s.title} [${s.missionId}; ${s.zoneId}]`, 'Exactitud automática de la sala: ' + s.score + '/10', 'COMPROBACIONES:'); for (const c of s.checks) lines.push(`- ${c.label}: ${c.response} (${c.earned}/${c.points} puntos)`); lines.push('', 'INFORME DE COPILOT:', '', s.report, ''); }
  lines.push('='.repeat(70), 'RÚBRICA JURADO · CALIDAD (0–20): coherencia; trazabilidad; cobertura/limitaciones; claridad.', 'RÚBRICA JURADO · UTILIDAD (0–20): aplicabilidad; reutilización; priorización; destinatario.', 'El tiempo no se utiliza para clasificar ni para desempatar.', 'Puntos por misión: 10 exactitud; calidad y utilidad se puntúan globalmente por el jurado.'); return lines.join('\n');
}

/* ================= bucle principal ================= */
function camTarget() { return new THREE.Vector3(P.x, P.y + 62, P.z); }
function updatePlayer(dt) {
  const mvx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), mvz = (K.ArrowUp || K.KeyW ? 1 : 0) - (K.ArrowDown || K.KeyS ? 1 : 0);
  if (K.KeyQ) CAM.yaw += 1.8 * dt; if (K.KeyR) CAM.yaw -= 1.8 * dt;
  if (pressed.KeyC) { CAM.yaw = P.yaw + Math.PI; }
  const fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), rx = Math.cos(CAM.yaw), rz = -Math.sin(CAM.yaw);
  let dx = fx * mvz + rx * mvx, dz = fz * mvz + rz * mvx; const len = Math.hypot(dx, dz);
  const run = K.ShiftLeft || K.ShiftRight; const sp = run ? 290 : 185;
  if (len > 0) { dx /= len; dz /= len; const nx = P.x + dx * sp * dt, nz = P.z + dz * sp * dt; if (!blockedAt(nx, P.z, P.y, P.r)) P.x = nx; if (!blockedAt(P.x, nz, P.y, P.r)) P.z = nz; const ty = Math.atan2(dx, dz); let d = ty - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * 14); P.speed = lerp(P.speed, sp, Math.min(1, dt * 12)); } else P.speed = lerp(P.speed, 0, Math.min(1, dt * 14));
  // salto y gravedad con alturas (mesas, sillas…)
  const g0 = groundAt(P.x, P.z, P.y);
  if (P.ground) { P.coyote = .1; } else P.coyote -= dt;
  if (pressed.Space && (P.ground || P.coyote > 0)) { P.vy = 430; P.ground = false; P.coyote = 0; sfx('jump'); }
  if (!P.ground || P.y > g0 + .5) { P.vy -= 1500 * dt; P.y += P.vy * dt; if (P.y <= g0) { P.y = g0; P.vy = 0; P.ground = true; } else P.ground = false; } else { P.y = g0; P.vy = 0; P.ground = true; }
  P.stepT = (P.stepT || 0) - dt * (P.speed / 100); if (P.ground && P.speed > 40 && P.stepT <= 0) { sfx('step'); P.stepT = 1.1; }
  // puertas bloqueadas
  for (const d of W.doors) if (!d.open) { const near = d.axis === 'h' ? (P.x > d.g0 - 20 && P.x < d.g1 + 20 && Math.abs(P.z - d.fixed) < 26) : (P.z > d.g0 - 20 && P.z < d.g1 + 20 && Math.abs(P.x - d.fixed) < 26); if (near && S.t > (d.msgT || 0)) { d.msgT = S.t + 3; sfx('locked'); toast(d.lockedMsg, 2600, 'warn'); } }
  // interacción
  let target = null; if (S.index < rooms.length) { const n = npcs[S.index]; if (Math.hypot(n.x - P.x, n.z - P.z) < 95) target = n; }
  const pr = $('prompt'); if (target) { pr.textContent = `[E] Hablar con ${world.mapZones[target.i].npc}`; pr.className = 'show'; if (pressed.KeyE) { openDialog(target.i); } } else { pr.className = ''; }
  if (S.exitReady && Math.hypot(W.exitPos.x - P.x, W.exitPos.z - P.z) < 75 && P.x > 1460) { S.exitReady = false; pr.className = ''; startCinematic(); }
  if (S.exitReady && S.completed) { const a = W.exitPos; if (Math.hypot(a.x - P.x, a.z - P.z) < 200 && !target) { pr.textContent = 'Acércate al ascensor para salir'; pr.className = 'show'; } }
}
function updateCamera(dt) {
  const t = camTarget(), cp = Math.cos(CAM.pitch), sp = Math.sin(CAM.pitch);
  let cx = t.x + Math.sin(CAM.yaw) * cp * CAM.dist, cz = t.z + Math.cos(CAM.yaw) * cp * CAM.dist, cy = t.y + sp * CAM.dist;
  cx = clamp(cx, BOUNDS.x0 + 8, BOUNDS.x1 - 8); cz = clamp(cz, BOUNDS.z0 + 8, BOUNDS.z1 - 8); cy = Math.max(cy, 45);
  const k = 1 - Math.pow(.0005, dt); CAM.x = lerp(CAM.x || cx, cx, k); CAM.y = lerp(CAM.y || cy, cy, k); CAM.z = lerp(CAM.z || cz, cz, k);
  camera.position.set(CAM.x, CAM.y, CAM.z); camera.lookAt(t); camera.fov = 55; camera.updateProjectionMatrix();
}
function updateWalls(dt) {
  const a = camera.position, b = camTarget();
  for (const w of W.walls) {
    // intersección segmento cámara→jugador con la caja del muro
    let t0 = 0, t1 = 1, hit = true; const ax = [a.x, a.y, a.z], bx = [b.x, b.y, b.z], mn = [w.x0, 0, w.z0], mx = [w.x1, w.h, w.z1];
    for (let i = 0; i < 3 && hit; i++) { const d = bx[i] - ax[i]; if (Math.abs(d) < 1e-6) { if (ax[i] < mn[i] || ax[i] > mx[i]) hit = false; } else { let u0 = (mn[i] - ax[i]) / d, u1 = (mx[i] - ax[i]) / d; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) hit = false; } }
    const near = a.x > w.x0 - 14 && a.x < w.x1 + 14 && a.z > w.z0 - 14 && a.z < w.z1 + 14;
    w.target = (hit || near) ? .1 : 1; w.fade += (w.target - w.fade) * Math.min(1, dt * 8); w.mat.opacity = w.fade; w.mesh.visible = w.fade > .02; w.mesh.castShadow = w.fade > .6;
  }
}
function updateNpcs(dt) {
  for (const n of npcs) {
    const d = Math.hypot(P.x - n.x, P.z - n.z);
    if (n.talking || d < 140) { const ty = Math.atan2(P.x - n.x, P.z - n.z); let df = ty - n.ch.model.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); n.ch.model.rotation.y += df * Math.min(1, dt * 5); }
    n.ch.update(dt, 0, false);
    const bob = Math.sin(S.t * 3 + n.i) * 3; n.marker.position.y = 140 + bob; n.marker.visible = true; const sc = n.kind === 'act' ? 26 + Math.sin(S.t * 5) * 2 : 18; n.marker.scale.set(sc, sc, 1);
    n.ring.material.opacity = .5 + .4 * Math.sin(S.t * 4);
    n.tag.visible = d < 420;
  }
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now; S.t += dt;
  if (S.state === 'boot') return;
  if (S.state === 'play') {
    updatePlayer(dt); updateCamera(dt);
    if (pressed.KeyM) { $('mapbig').classList.toggle('hidden'); }
    if (pressed.KeyN) { const m = toggleMusic(); toast(m ? '♪ Música activada' : '♪ Música silenciada', 1500); }
    if (pressed.KeyH) { $('help').classList.toggle('mini'); }
  } else if (S.state === 'dialog') {
    if (pressed.KeyE || pressed.Enter) openTerminal(S.index); else if (pressed.Escape) closeDialog(); updateCamera(dt);
  } else if (S.state === 'term') {
    if (pressed.Escape) closeTerminal();
  } else if (S.state === 'cine' || S.state === 'end') { updateCinematic(dt); }
  if (S.state === 'play' && !$('mapbig').classList.contains('hidden') && pressed.Escape) $('mapbig').classList.add('hidden');
  pressed = {};
  // posición del avatar
  if (player) { player.root.position.set(P.x, P.y, P.z); player.model.rotation.y = P.yaw; player.update(dt, P.speed, !P.ground, P.vy); }
  updateNpcs(dt); updateDoors(dt);
  if (S.state === 'play' || S.state === 'dialog' || S.state === 'term') updateWalls(dt);
  else for (const w of W.walls) { w.mat.opacity = lerp(w.mat.opacity, 1, .2); w.mesh.visible = true; }
  sun.position.set(P.x + 320, 700, P.z + 220); sun.target.position.set(P.x, 0, P.z);
  if (S.state === 'play' || S.state === 'dialog' || S.state === 'term') { updateHud(dt); if (miniBase) { drawMini($('minimap'), false); if (!$('mapbig').classList.contains('hidden')) drawMini($('mapcv'), true); } }
  renderer.render(scene, camera);
}

/* ================= botones y menús ================= */
function bindUi() {
  document.querySelectorAll('#gsel button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('#gsel button').forEach(x => x.classList.remove('on')); b.classList.add('on'); S.gender = b.dataset.g; if (W) buildPlayer(); }));
  $('play').addEventListener('click', () => {
    const name = $('player').value.trim(); if (!name) { $('tfb').textContent = 'Indica tu nombre o alias para identificar tu participación.'; $('player').focus(); return; }
    S.player = name; audioInit(); $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); S.state = 'play'; if (document.activeElement) document.activeElement.blur();
    CAM.yaw = 0; CAM.x = 0; setTimeout(() => { banner('OPERACIÓN SALVAR LA NAVIDAD', 'Habla con Lola la Archivista · Sala de reuniones'); }, 400);
  });
  $('player').addEventListener('keydown', e => { if (e.key === 'Enter') $('play').click(); });
  $('t_copy').addEventListener('click', async () => { startTimer(); S.attemptedCopy.add(S.index); const ok = await copyText(payload(rooms[S.index])); $('t_fb').textContent = ok ? 'Prompt y datos copiados. Pégalos en Copilot y vuelve con el informe.' : 'No se pudo copiar automáticamente. Selecciona y copia los datos visibles de la sala; puedes continuar con el cronómetro en marcha.'; });
  $('t_hintbtn').addEventListener('click', () => $('t_hint').classList.toggle('show'));
  $('t_report').addEventListener('input', () => { $('t_counter').textContent = `${$('t_report').value.trim().length} / 150 caracteres mínimos`; });
  $('t_form').addEventListener('submit', submitMission);
  $('t_close').addEventListener('click', closeTerminal);
  $('dlg_go').addEventListener('click', () => openTerminal(S.index)); $('dlg_no').addEventListener('click', closeDialog);
  $('mapclose').addEventListener('click', () => $('mapbig').classList.add('hidden')); $('minimap').addEventListener('click', () => $('mapbig').classList.toggle('hidden'));
  $('e_download').addEventListener('click', () => { const name = S.player.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]+/gi, '_').slice(0, 40) || 'participante'; const blob = new Blob(['\ufeff' + submissionText()], {type: 'text/plain;charset=utf-8'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `caja23_copilot_${name}.txt`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000); $('e_status').textContent = 'Archivo generado. Revísalo y envíalo al organizador junto con la captura.'; });
  $('e_mail').addEventListener('click', async () => { $('e_status').textContent = (await copyText(`Asunto: Caja 23 · Escape Room Copilot · ${S.player}\n\nHola:\nAdjunto mi entrega con las seis respuestas y una captura de mi resultado provisional. Exactitud: ${exact()}/60. Quedan por valorar calidad (0–20) y utilidad (0–20), para un máximo de 100 puntos. El tiempo es solo informativo y no determina el ganador.\n\nGracias.`)) ? 'Texto copiado. Añade la descarga y la captura antes de enviar; indica tú el destinatario.' : 'No se ha podido copiar automáticamente.'; });
  $('e_restart').addEventListener('click', () => { if (!confirm('¿Empezar una partida nueva? Se perderán las seis respuestas de esta sesión si no las has descargado.')) return; location.reload(); });
}

window.__G = {blockedAt, npcFn: () => npcs, S, P, W: () => W, npcs: () => npcs, K, CAM, rooms, world, openTerminal, submitMission, startCinematic, camera, scene, unlockDoor, CI, right};
bindUi();
init().then(() => { S.state = 'title'; $('loading').classList.add('hidden'); window.__READY = true; resize(); requestAnimationFrame(frame); }).catch(e => { console.error(e); window.__ERR = String(e && e.stack || e); $('loading').textContent = 'Error al cargar: ' + e; });
