import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {GLB} from './assets.js';

const TARGET_H = 100;   // altura del avatar en unidades del mundo
const store = {};
export function loadModels() {
  const ld = new GLTFLoader();
  return Promise.all(Object.keys(GLB).map(k => new Promise((res, rej) => {
    const bin = atob(GLB[k]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    ld.parse(u8.buffer, '', g => { store[k] = g; res(); }, rej);
  })));
}

function santaHat(head, topY, cx, cz, S) {
  const g = new THREE.Group();
  const red = new THREE.MeshLambertMaterial({color: 0xd62a2a}), wh = new THREE.MeshLambertMaterial({color: 0xffffff});
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.115, .26, 14), red); cone.position.set(0, .14, -.015); cone.rotation.x = -.35; g.add(cone);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(.115, .03, 8, 18), wh); brim.rotation.x = Math.PI / 2; brim.position.set(0, .015, 0); g.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), wh); pom.position.set(0, .26, -.09); g.add(pom);
  g.position.copy(head.worldToLocal(new THREE.Vector3(cx, topY, cz)));
  const q = new THREE.Quaternion(); head.getWorldQuaternion(q); g.quaternion.copy(q.invert());
  g.scale.setScalar(S / head.getWorldScale(new THREE.Vector3()).x * 1.0); head.add(g);
}

/* Personaje animado: Idle/Walk del GLB + postura de salto procedural */
export function makeChar(key, o = {}) {
  const src = store[key]; const root = new THREE.Group(); const model = SkeletonUtils.clone(src.scene);
  const box0 = new THREE.Box3().setFromObject(model); const s = TARGET_H / 1.83; model.scale.setScalar(s); root.add(model); root.updateMatrixWorld(true);
  const meshes = [];
  model.traverse(c => {
    if (c.isMesh) { c.castShadow = true; c.receiveShadow = false; c.frustumCulled = false; c.material = c.material.clone(); c.material.roughness = .85; c.material.metalness = 0; meshes.push(c);
      const col = o.colors && o.colors[c.material.name]; if (col !== undefined) c.material.color.set(col); }
  });
  const bone = n => model.getObjectByName(n);
  const chest = bone('Chest'), head = bone('Head');
  // camiseta con el logo CREARA (decal pegado al hueso del pecho, sigue la animación)
  if (o.logo && chest) {
    const bodies = meshes.filter(m => /Body/.test(m.name)); const ray = new THREE.Raycaster(); const cw = new THREE.Vector3(); chest.getWorldPosition(cw);
    ray.set(new THREE.Vector3(cw.x, cw.y - .03 * s, cw.z + 3 * s), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObjects(bodies, false)[0];
    const front = hit ? hit.point : new THREE.Vector3(cw.x, cw.y - .03 * s, cw.z + .16 * s);
    const csc = chest.getWorldScale(new THREE.Vector3()).x; const w = 23 / csc, h = w * 607 / 2056;
    const tex = o.logo; const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, h + .0), new THREE.MeshLambertMaterial({map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false}));
    dec.position.copy(chest.worldToLocal(front.clone().add(new THREE.Vector3(0, 0, .004 * s)))); const q = new THREE.Quaternion(); chest.getWorldQuaternion(q); dec.quaternion.copy(q.invert()); dec.renderOrder = 5; chest.add(dec);
    // logo en la espalda (pequeño)
    const back = dec.clone(); back.position.z = dec.position.z; chest.add(back); back.visible = false;
  }
  if (o.santa && head) { const hb = new THREE.Box3().setFromObject(head.children.find(c => c.isMesh) || model); const hp = new THREE.Vector3(); head.getWorldPosition(hp); santaHat(head, hp.y + .13 * s, hp.x, hp.z - .01 * s, s); }
  const mixer = new THREE.AnimationMixer(model); const act = {};
  for (const clip of src.animations) { act[clip.name] = mixer.clipAction(clip); act[clip.name].play(); }
  act.Idle.setEffectiveWeight(1); act.Walk.setEffectiveWeight(0);
  const ch = {root, model, mixer, act, s, w: 0, air: 0, bones: {
    aL: bone('UpperArm.L'), aR: bone('UpperArm.R'), lL: bone('UpperLeg.L'), lR: bone('UpperLeg.R'), kL: bone('LowerLeg.L'), kR: bone('LowerLeg.R'), sp: bone('Abdomen'), hd: head, eL: bone('LowerArm.L'), eR: bone('LowerArm.R')}};
  ch.update = (dt, speed, airborne, vy = 0) => {
    const target = speed > 8 ? 1 : 0; ch.w += (target - ch.w) * Math.min(1, dt * 10);
    act.Walk.setEffectiveWeight(ch.w); act.Idle.setEffectiveWeight(1 - ch.w); act.Walk.timeScale = Math.max(.6, Math.min(1.9, speed / 140)); act.Idle.timeScale = 1;
    mixer.update(dt);
    ch.air += ((airborne ? 1 : 0) - ch.air) * Math.min(1, dt * 14);
    if (ch.air > .02) {      // postura de salto: brazos arriba, rodillas encogidas
      const a = ch.air, b = ch.bones, up = vy > 0 ? 1 : .55;
      b.aL && b.aL.rotateZ(-1.15 * a * up); b.aR && b.aR.rotateZ(1.15 * a * up);
      b.eL && b.eL.rotateY(-.5 * a); b.eR && b.eR.rotateY(.5 * a);
      b.lL && b.lL.rotateX(-.75 * a); b.lR && b.lR.rotateX(.2 * a); b.kL && b.kL.rotateX(1.1 * a); b.kR && b.kR.rotateX(.5 * a);
    }
  };
  return ch;
}
