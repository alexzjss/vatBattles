// Loads a finished fighter (fighters/<id>/model.glb, built by the forge) and drives it: skeleton, cel material, ink hull, face, cloth, weapon, after-images.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Rig, BONES, BI } from './rig.js'; import { measure } from './body.js'; import { Cloth } from './cloth.js'; import { Face } from './face.js'; import { Soft } from './soft.js';
import { loadSkins } from '../render/tex.js'; import { loadOutfit } from './outfit.js'; import { shapeTrunk, shapeNet } from './trunk.js'; import { slicer } from '../core/pace.js'; import { G, charUniforms, celChar, outlineChar, glowChar, ghostChar, realLook } from '../render/cel.js'; import { V } from '../core/math.js'; import { TUNE } from '../combat/tuning.js'; import { prop } from './props.js';
import { Sway, weigh } from './sway.js'; import { light } from './lod.js';
const tex = new THREE.TextureLoader(), loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const NAMES = { _hull: 'aSN', color: 'aColor', _mat: 'aMat', _fold: 'aFold', _softi: 'aSoftI', _softw: 'aSoftW', normal: 'normal', uv: 'uv' };
/** glTF primitive -> plain geometry in rest space with the attributes the cel shader reads */
function unpack(o) {
  const g = o.geometry, out = new THREE.BufferGeometry(), m = new THREE.Matrix4(), p = g.attributes.position, n = p.count, P = new Float32Array(n * 3), v = V(); o.updateWorldMatrix(true, true); let k = 1;
  if (o.isSkinnedMesh) m.multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]); else m.copy(o.matrixWorld); k = m.getMaxScaleOnAxis(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); for (const [a, b] of Object.entries(NAMES)) if (g.attributes[a]) out.setAttribute(b, g.attributes[a]); out.setIndex(g.index); const fill = (name, w, x) => { if (!out.attributes[name]) out.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * w).fill(x), w)); }; if (!out.attributes.normal) out.computeVertexNormals(); if (!out.attributes.aSN) out.setAttribute('aSN', out.attributes.normal); fill('aColor', 3, 1); fill('aMat', 1, 5); fill('aFold', 4, 0);
  const arm = new Float32Array(n * 2); if (g.attributes.skinIndex) { const s = g.attributes.skinIndex, w = g.attributes.skinWeight, map = o.skeleton.bones.map(b => BI[b.name] ?? 0), S = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const b = map[s.getComponent(i, q)], x = w.getComponent(i, q); S[i * 4 + q] = b; arm[i * 2] += SMEAR[b][0] * x; arm[i * 2 + 1] += SMEAR[b][1] * x; } out.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(S, 4)); out.setAttribute('skinWeight', w); } out.setAttribute('aArm', new THREE.BufferAttribute(arm, 2));
  const mo = {}; g.morphAttributes.position?.forEach((a, q) => { const i = [], d = []; for (let e = 0; e < n; e++) { const x = a.getX(e) * k, y = a.getY(e) * k, z = a.getZ(e) * k; if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 2e-5) { i.push(e); d.push(x, y, z); } } mo[o.userData.targetNames[q]] = { i: Uint32Array.from(i), d: Float32Array.from(d) }; });
  return { geo: out, map: o.material.map, morphs: mo, x: o.userData };
}
const cache = new Map();
/** Fetch and unpack once per fighter; the returned data can back any number of instances. */
export function loadFighter(id, url = `fighters/${id}/model.glb`) {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url).then(async gltf => { const root = gltf.scene, x = root.userData, parts = {}, J = {}, cloth = []; root.updateMatrixWorld(true); const M = [], turn = slicer(); root.traverse(o => { if (o.isBone && o.name in BI) J[o.name] = V().setFromMatrixPosition(o.matrixWorld); if (o.isMesh) M.push(o); }); for (const o of M) { await turn(); const p = unpack(o); if (o.name !== 'weapon' && o.name !== 'sheath' && o.name !== 'face') shapeTrunk(id, p.geo, x.lift || 0); if (/^cloth_/.test(o.name)) cloth.push(p); else parts[o.name] = p; } await turn(); const folds = x.folds ? await tex.loadAsync(url.replace(/[^/]*$/, 'folds.webp')) : null; if (folds) { folds.flipY = false; folds.wrapS = THREE.RepeatWrapping; folds.generateMipmaps = true; folds.minFilter = THREE.LinearMipmapLinearFilter; folds.anisotropy = 4; folds.colorSpace = THREE.NoColorSpace; } if (x.soft) x.soft = shapeNet(id, x.soft, x.lift || 0); const D = { id, x, J, parts, cloth, folds }; await turn(); D.body = solid(D); await turn(); return D; }).catch(e => { cache.delete(id); throw e; }));
  return cache.get(url);
}
/** arms and hands stretch along their motion: how much each bone takes part */
const SMEAR = BONES.map(b => { const k = /^(ha|f\d)/.test(b) ? 1 : /^f[ow]/.test(b) ? .55 : 0; return b.endsWith('L') ? [k, 0] : b.endsWith('R') ? [0, k] : [0, 0]; });
/** the fighter's volume, measured once on its own mesh */
const solid = D => { const g = D.parts.body.geo, I = g.attributes.skinIndex, W = g.attributes.skinWeight; return measure(D.J, g.attributes.position.array, i => { let m = 0; for (let q = 1; q < 4; q++) if (W.getComponent(i, q) > W.getComponent(i, m)) m = q; return BONES[I.getComponent(i, m)]; }, D.parts.weapon?.geo.attributes.position.array); };
const copyPose = (o, p) => { for (const k in o) if (!(k in p)) delete o[k]; for (const k in p) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; return o; };
const TRIO = { shinkai: 1, thomas: 1, mikhail: 1 };
export class Fighter {
  hold = TUNE.anim.hold;
/** how far each elbow is bent, 0 straight .. 1 closed: drives the elbow bone and the biceps */
  bend() { const p = this.rig.p, a = V(), b = V(), e = this.u.uElb.value; ['L', 'R'].forEach((s, i) => { a.subVectors(p[BI['fo' + s]], p[BI['up' + s]]); b.subVectors(p[BI['ha' + s]], p[BI['fo' + s]]); e.setComponent(2 + i, Math.min(1, a.angleTo(b) / 1.9)); }); }
  constructor(D) {
    this.D = D; const { x, parts } = D, u = this.u = charUniforms(); this.id = D.id; this.rig = new Rig(D.J, x.scale, x.lift || 0, D.body ||= solid(D), x.sheath); u.uSho.value = x.sho || .2; u.uLift.value = x.lift || 0; u.uInkBody.value = x.inkBody || 0; if (x.hairY) u.uHairY.value = x.hairY; u.uElb.value.set(D.J.foL.x, D.J.foL.y, 0, 0); u.uElbZ.value = D.J.foL.z; const { geo, map } = parts.body; 
    // a fighter's own look (recipe `look`): gloss and leather ink over the common ones, hold = seconds each pose of a blow is kept, like a drawing
    const L = x.look || {}; if (L.gloss !== undefined) u.uGloss = { value: L.gloss }; if (L.ink !== undefined) u.uInkK = { value: L.ink }; if (L.hold !== undefined) this.hold = L.hold;
    realLook(u, this);
    if (TRIO[this.id] && TUNE.look.photo > 0) { u.uPhoto = { value: TUNE.look.photo }; u.uPSoft = { value: TUNE.look.photoSoft }; loadSkins(); }
   this.geo = geo; this.group = new THREE.Group(); if (map) u.uMap.value = map; if (D.folds) u.uFolds.value = D.folds;
    if (TUNE.hair.who.includes(this.id) && TUNE.hair.amount > 0) { weigh(geo); this.sway = new Sway(this.rig, u); }
    const mk = m => { const s = new THREE.SkinnedMesh(geo, m); s.bind(this.rig.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.matrixAutoUpdate = false; return s; };
    if (x.soft && geo.attributes.aSoftI) { this.soft = new Soft(this.rig, x.soft); u.uSoft.value = this.soft.tex; } const live = !!this.soft;
    this.mesh = mk(celChar(u, x.twoSided ? THREE.DoubleSide : THREE.FrontSide, !!map, live)); this.mesh.layers.enable(2); this.hull = mk(outlineChar(u, !!map, live)); this.group.add(this.mesh, this.hull); if (parts.face) { this.face = new Face(this.rig, u, parts.face); this.group.add(this.face.mesh, this.face.hull); }
    if (parts.weapon) { this.w = x.weapon; const g = parts.weapon.geo; this.wm = new THREE.Mesh(g, celChar(u.uPhoto ? { ...u, uPWeap: { value: 1 } } : u)); this.wh = new THREE.Mesh(g, outlineChar({ ...u, uOut: { value: .0055 } })); for (const m of [this.wm, this.wh]) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.group.add(m); } this.wm.layers.enable(2); }
    if (parts.sheath && this.rig.sheath) { const g = parts.sheath.geo; this.sm = [new THREE.Mesh(g, celChar(u)), new THREE.Mesh(g, outlineChar({ ...u, uOut: { value: .0055 } }))]; for (const m of this.sm) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.matrix = this.rig.sheath.m; this.group.add(m); } this.sm[0].layers.enable(2); }
    this.cloths = D.cloth.map(c => new Cloth(this.rig, u, { ...c.x, drawn: D.folds && c.x.bone === 'chest', fine: c.geo.attributes.position.array, skin: geo })); for (const c of this.cloths) this.group.add(c.mesh, c.hull);
    // the burning outline: one more hull behind each ink hull, drawn only while he is powered
    const twin = (h, soft) => { const m = h.isSkinnedMesh ? new THREE.SkinnedMesh(h.geometry, glowChar(u, !!map && h === this.hull, soft)) : new THREE.Mesh(h.geometry, glowChar(u)); if (h.isSkinnedMesh) m.bind(h.skeleton, h.bindMatrix); m.frustumCulled = false; m.matrixAutoUpdate = h.matrixAutoUpdate; m.matrix = h.matrix; m.visible = false; this.group.add(m); return { m, h }; };
    this.glows = [twin(this.hull, live), ...(this.face?.hull ? [twin(this.face.hull, false)] : []), ...this.cloths.map(c => twin(c.hull, false))];
    // the original cloth panels and their burning outlines, in one place so that another outfit can put them away
    this.rags = new THREE.Group(); this.group.add(this.rags); for (const c of this.cloths) this.rags.add(c.mesh, c.hull); for (const { m, h } of this.glows) if (this.cloths.some(c => c.hull === h)) this.rags.add(m);
    this.ghosts = [0, 1, 2, 3].map(() => { const gu = charUniforms(); const sk = this.rig.skeleton.clone(); sk.update = () => { }; sk.computeBoneTexture(); const s = new THREE.SkinnedMesh(geo, ghostChar(gu)); s.bind(sk, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; this.group.add(s); return { s, sk, gu, life: 0 }; }); this.gi = 0;
    this.caps = [['hips', 'chest', .19], ['thL', 'shL', .118], ['thR', 'shR', .118], ['shL', 'ftL', .088], ['shR', 'ftR', .088], ['upL', 'foL', .068], ['upR', 'foR', .068]].map(([a, b, r]) => ({ an: a, bn: b, a: V(), b: V(), r: r * (x.capScale || 1) * (a[0] === 't' ? 1 : a[1] === 'h' && a[0] === 's' ? x.legScale || 1 : 1), g: a[0] === 't' ? (x.legScale || 1) - 1 : 0, l2: 1 })); for (const s of ['L', 'R']) this.caps.push({ an: 'fo' + s, bn: 'ha' + s, a: V(), b: V(), r: .052, g: 0, l2: 1 }); if (this.rig.sheath) this.caps.push({ sh: this.rig.sheath, a: V(), b: V(), r: .032, g: 0, l2: 1 }); this.flashK = 8;
  }
  /** another body from fighters/<id>/gear (outfit.js), or '' for the clothes the model came with */
  outfit(name = '') {
    this.wants = name; if (!name) return Promise.resolve(this.don(null));
    return loadOutfit(this.D, name, loader, unpack).then(o => { if (this.wants === name) this.don(o); }).catch(e => console.error(e));
  }
  don(o) {
    const own = this.first ||= { geo: this.geo, soft: this.soft, cloths: this.cloths, mats: [this.mesh.material, this.hull.material, this.glows[0].m.material] }, geo = o ? o.geo : own.geo; if (geo === this.geo) return;
    const side = this.D.x.twoSided ? THREE.DoubleSide : THREE.FrontSide, mats = o ? this.plain ||= [celChar(this.u, side), outlineChar(this.u), glowChar(this.u)] : own.mats;
    if (this.sway) weigh(geo);
    this.geo = geo; [this.mesh, this.hull, this.glows[0].m].forEach((m, i) => { m.geometry = geo; m.material = mats[i]; }); for (const g of this.ghosts) g.s.geometry = geo;
    this.rags.visible = !o; this.cloths = o ? [] : own.cloths; this.soft = o ? null : own.soft; this.soft?.reset(); for (const c of this.cloths) { c.ready = false; c.last = undefined; }
  }
  /** draws the body with fewer triangles (lod.js): 0 the whole of it, 1 half, 2 a quarter */
  detail(level) { const g = light(this.geo, level); if (g !== this.mesh.geometry) this.mesh.geometry = this.hull.geometry = this.glows[0].m.geometry = g; }
  /** by how far the camera is: half for whoever is small in the picture, with a margin so that it does not flicker between the two */
  byDistance(cam) { const d = cam.position.distanceTo(this.rig.pos) * Math.tan(cam.fov * Math.PI / 360) / Math.tan(25 * Math.PI / 180), L = TUNE.lod; this.far = d > (this.far ? L.near : L.far); this.detail(this.far ? 1 : 0); }
  /** k 0..1: how much energy runs over him. It draws the outline and paints his body with its colour */
  power(col, k) { const u = this.u, e = G.uFine.value ? Math.max(0, (k - .56) / .44) * TUNE.look.edge : 0; u.uEdge.value.set(col); u.uEn.value.set(col); u.uEnK.value = Math.min(1, k) * TUNE.look.light; u.uEdgeK.value = e; for (const { m, h } of this.glows) m.visible = e > .02 && h.visible; }
  ghost(col, life = .3) { if (TRIO[this.id]) { if (this.ghosts.some(g => g.life > 0 && g.max - g.life < .09)) return; life *= .6; } /* one after-image at a time */ const g = this.ghosts[this.gi++ % 4]; g.sk.boneMatrices.set(this.rig.skeleton.boneMatrices); g.sk.boneTexture.needsUpdate = true; g.gu.uFlashCol.value.set(col); g.life = g.max = life; g.s.visible = true; }
  /** draws what he holds, or hides it. Empty hands stay empty. */
  steel(on = true) { const w = this.kit?.[this.wielding], v = on && !w?.bare; if (this.wm) this.wm.visible = this.wh.visible = v; if (this.dm) for (const m of this.dm) m.visible = v && !!w?.spin; }
  get bare() { return !!this.kit?.[this.wielding]?.bare; }
  /** worn on the forearm instead of held */
  get worn() { return !!this.kit?.[this.wielding]?.hold?.arm; }
  /** Equipment built in code (props.js) in place of the weapon that came with the model, or that one when `main` is empty. The first is in the hand, the second hangs across the back; wield(1) swaps them. */
  arm(main, off) {
    this.own ||= { geo: this.wm.geometry, w: this.w, hold: this.rig.body.weapon }; this.kit = [main ? prop(main) : this.own, off ? prop(off) : null]; this.uW ||= { ...this.u, uPWeap: { value: 1 }, uAura: { value: new THREE.Color(0, 0, 0) } }; this.wm.material.dispose(); this.wh.material.dispose(); this.wm.material = celChar(this.uW); this.wh.material = outlineChar({ ...this.uW, uOut: { value: .0045 } }); if (!this.dm) { this.dm = [0, 1].map(() => new THREE.Mesh()); this.dq = new THREE.Matrix4(); this.turn = 0; for (const m of this.dm) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; this.group.add(m); } this.dm[0].layers.enable(2); } this.dm[0].material = this.wm.material; this.dm[1].material = this.wh.material;
    if (!this.bm) { this.bm = [new THREE.Mesh(this.kit[0].geo, celChar(this.u)), new THREE.Mesh(this.kit[0].geo, outlineChar({ ...this.u, uOut: { value: .0045 } }))]; for (const m of this.bm) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.group.add(m); } this.bm[0].layers.enable(2); } this.wielding = -1; this.wield(0);
  }
  /** another tool takes the place of the one in the second set (the one drawn to aim) */
  tool(id) { if (!this.kit) return; const next = prop(id); if (this.kit[1] === next) return; const w = this.wielding; this.kit[1] = next; this.wielding = -1; this.wield(w); }
  /** a shield strapped to the left forearm, or none */
  strap(id) {
    if (id && !this.sd) { this.sd = [new THREE.Mesh(prop(id).geo, celChar(this.u)), new THREE.Mesh(prop(id).geo, outlineChar({ ...this.u, uOut: { value: .0045 } }))]; for (const m of this.sd) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.group.add(m); } this.sd[0].layers.enable(2); }
    this.strapped = !!id; if (this.sd) for (const m of this.sd) m.visible = !!id;
  }
  /** iron boots over whatever he wears, or none: a shaft that follows each shin and a foot that follows each foot */
  boots(on) {
    if (on && !this.bt) this.bt = ['L', 'R'].map(s => ['ironshaft', 'ironfoot'].map(id => { const m = [new THREE.Mesh(prop(id).geo, celChar(this.u)), new THREE.Mesh(prop(id).geo, outlineChar({ ...this.u, uOut: { value: .0045 } }))]; for (const q of m) { q.matrixAutoUpdate = false; q.frustumCulled = false; this.group.add(q); } m[0].layers.enable(2); return m; }));
    this.booted = !!on; if (this.bt) for (const m of this.bt.flat(2)) m.visible = !!on;
  }
  shoe() {
    const fwd = V(Math.sin(this.rig.yaw), 0, Math.cos(this.rig.yaw)), X = V(), Z = V(), M = new THREE.Matrix4();
    for (const [i, s] of ['L', 'R'].entries()) {
      const knee = this.rig.world('sh' + s, V()), ankle = this.rig.world('ft' + s, V()), toe = this.rig.world('to' + s, V()), [shaft, foot] = this.bt[i];
      const up = knee.sub(ankle).normalize(); Z.copy(toe).sub(ankle); Z.addScaledVector(up, -Z.dot(up)); if (Z.lengthSq() < 1e-6) Z.copy(fwd); Z.normalize(); X.crossVectors(up, Z); M.makeBasis(X, up, Z).setPosition(ankle); for (const q of shaft) { q.matrix.copy(M); q.matrixWorldNeedsUpdate = true; }
      /* the sole stays flat while the foot is down, and tips with it when it is lifted */ const d = toe.sub(ankle), ahead = d.clone().setY(0); if (ahead.lengthSq() < 1e-6) ahead.copy(fwd); const tip = Math.atan2(d.y, ahead.length()) + .5; ahead.normalize(); const f = ahead.clone().multiplyScalar(Math.cos(tip)).setY(Math.sin(tip)), u = V(0, 1, 0).addScaledVector(f, -f.y).normalize(); X.crossVectors(u, f); M.makeBasis(X, u, f).setPosition(ankle); for (const q of foot) { q.matrix.copy(M); q.matrixWorldNeedsUpdate = true; }
    }
  }
  /** the copper spool on the left hip, with its stakes in a strap, or none */
  spool(on) {
    if (on && !this.sp) { this.sp = [new THREE.Mesh(prop('spool').geo, celChar(this.u)), new THREE.Mesh(prop('spool').geo, outlineChar({ ...this.u, uOut: { value: .0045 } }))]; for (const m of this.sp) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.group.add(m); } this.sp[0].layers.enable(2); }
    this.spooled = !!on; if (this.sp) for (const m of this.sp) m.visible = !!on;
  }
  hang() {
    const hip = this.rig.world('hips', V()), side = this.rig.world('thL', V()).sub(hip).setY(0).normalize(), fwd = V(Math.sin(this.rig.yaw), 0, Math.cos(this.rig.yaw)), up = V(0, 1, 0);
    /* on the front of the left hip, clear of the hanging arm and in the open of a coat */ const X = side.multiplyScalar(.75).add(fwd).normalize(), Z = V().crossVectors(X, up), m = this.sp[0].matrix.makeBasis(X, up, Z).setPosition(hip.addScaledVector(X, .175).addScaledVector(up, -.01)); for (const q of this.sp) { q.matrix.copy(m); q.matrixWorldNeedsUpdate = true; }
  }
  /** it lies on the outside of the forearm, turned away from the body and towards the front. Put away while the second set is drawn */
  carry() {
    const show = this.wielding !== 1; for (const m of this.sd) m.visible = show; if (!show) return;
    const a = this.rig.world('foL', V()), b = this.rig.world('haL', V()), axis = b.clone().sub(a).normalize(), mid = a.lerp(b, .55), n = mid.clone().sub(this.rig.world('chest', V())).setY(0).normalize().addScaledVector(V(Math.sin(this.rig.yaw), 0, Math.cos(this.rig.yaw)), .9);
    n.addScaledVector(axis, -n.dot(axis)).normalize(); const m = this.sd[0].matrix; m.compose(mid.addScaledVector(n, .085), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n), V(1, 1, 1)); for (const s of this.sd) { s.matrix.copy(m); s.matrixWorldNeedsUpdate = true; }
  }
  wield(i) {
    if (!this.kit || i === this.wielding || !this.kit[i]) return; this.wielding = i; const a = this.kit[i], b = this.kit[1 - i]; this.w = a.w; this.wm.geometry = this.wh.geometry = a.geo; this.rig.body = { ...this.rig.body, weapon: a.hold }; this.steel(); if (a.spin) for (const m of this.dm) m.geometry = a.spin; const hung = b && !b.bare && (i === 1 || b.gun); /* of the tools, only the guns are carried in sight */ for (const m of this.bm) { m.visible = !!hung; if (hung) m.geometry = b.geo; } if (this.sm) { this.scab ||= this.rig.sheath; const on = a === this.own; this.rig.sheath = on ? this.scab : null; for (const m of this.sm) m.visible = on; for (const c of this.caps) if (c.sh) c.r = on ? .032 : 0; } this.backBone = BI.chest; if (!hung) return;
    // a sidearm rides on the right thigh, muzzle down
    if (b.hip) { this.backBone = BI.thR; this.back = new THREE.Matrix4().compose(V(-.115, -.13, .01), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)), V(1, 1, 1)); return; }
    // across the back, butt over the right hip and muzzle over the left shoulder; a sword hangs hilt up
    const c = this.rig.body.caps.find(q => q.name === 'chest'), J = this.rig.J.chest, rifle = i === 0, mid = (b.hold.lo + b.hold.hi) / 2, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rifle ? -.62 : Math.PI - .62)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rifle ? Math.PI : Math.PI / 2)); const at = V(0, c.a.y - .06, c.a.z - c.r - (rifle ? .088 : .062)).sub(J).addScaledVector(V(0, 1, 0).applyQuaternion(q), -mid);
    this.back = new THREE.Matrix4().compose(at, q, V(1, 1, 1));
  }
  /** a gun turns in the palm until its sights are on top; where it points is left alone */
  upright(m) { const X = V(), Y = V(), Z = V(); m.extractBasis(X, Y, Z); const k = Z.length(); Y.normalize(); Z.set(0, -1, 0).addScaledVector(Y, Y.y).normalize(); X.crossVectors(Y, Z); const e = m.elements, l = V().setFromMatrixColumn(m, 1).length(); X.multiplyScalar(k); Y.multiplyScalar(l); Z.multiplyScalar(k); for (const [i, v] of [X, Y, Z].entries()) { e[i * 4] = v.x; e[i * 4 + 1] = v.y; e[i * 4 + 2] = v.z; } }
  /** a pistol is held by its grip: the fist closes on it as on a sword held upright (thumb side up), and the barrel leaves it square, towards the front */
  sidearm(m) { const X = V(), Y = V(), Z = V(); m.extractBasis(X, Y, Z); const k = Z.length(), l = Y.length(); Y.normalize(); const fwd = V(Math.sin(this.rig.yaw), 0, Math.cos(this.rig.yaw)).addScaledVector(Y, -(Math.sin(this.rig.yaw) * Y.x + Math.cos(this.rig.yaw) * Y.z)).normalize(); Z.copy(Y).negate(); X.crossVectors(fwd, Z); const e = m.elements; X.multiplyScalar(k); fwd.multiplyScalar(l); Z.multiplyScalar(k); for (const [i, v] of [X, fwd, Z].entries()) { e[i * 4] = v.x; e[i * 4 + 1] = v.y; e[i * 4 + 2] = v.z; } }
  /** pen strokes over the body for a moment, along the blow */
  geki(dir, a = 1) { this.u.uGekiDir.value.copy(dir); this.u.uGeki.value = Math.max(this.u.uGeki.value, a); }
  /** painted blur: how far each hand travelled since the last drawing */
  streak(dt) { const S = this.sw ||= { L: [V(), V()], R: [V(), V()], n: 0 }, u = this.u; for (const k of ['L', 'R']) { const [p, q] = S[k], v = u['uSmear' + k].value; this.rig.world('ha' + k, q).sub(this.rig.pos); const r = 1 / (30 * Math.max(dt, .004)), d = q.distanceTo(p) * r; /* travel per thirtieth of a second, at any frame rate */ if (S.n && this.act && dt > 0 && d > .16 && d < 2.2) { v.copy(q).sub(p).multiplyScalar(TUNE.anim.smear * r * (TRIO[this.id] ? .5 : 1)); v.clampLength(0, .15); } else v.set(0, 0, 0); p.copy(q); } S.n = 1; }
  flash(col, a = 1, k = 9) { this.u.uFlashCol.value.set(col); this.u.uFlash.value = a; this.flashK = k; }
  update(dt, pose) {
    this.rig.dt = dt; const arm = this.kit?.[this.wielding]; if (arm?.gun && !arm.hip && this.rig.tw?.R > 0) this.rig.tw.R = -1.2; /* the trigger hand turns inwards, whatever sword grip it comes from */ if (pose) { const h = this.act ? this.hold : 0; let drew = true; if (h > 0 && this.held) { this.hT += dt; if (this.hT >= h) { this.hT %= h; copyPose(this.held, pose); } else drew = false; } else { this.held = copyPose({}, pose); this.hT = 0; } this.rig.solve(this.held); this.bend(); if (drew && dt > .004) this.streak(dt); } if (this.wm) { const held = this.kit?.[this.wielding]; if (held?.gun) held.hip ? this.sidearm(this.rig.weapon.m) : this.upright(this.rig.weapon.m); this.wm.matrix.copy(this.rig.weapon.m); this.wh.matrix.copy(this.rig.weapon.m); this.wm.matrixWorldNeedsUpdate = this.wh.matrixWorldNeedsUpdate = true; if (this.dm?.[0].visible) { this.turn = (this.turn + dt * (this.rev || 0)) % (Math.PI * 2); this.dq.makeRotationY(this.turn); for (const m of this.dm) { m.matrix.multiplyMatrices(this.wm.matrix, this.dq); m.matrixWorldNeedsUpdate = true; } } }
    if (this.sm) for (const m of this.sm) m.matrixWorldNeedsUpdate = true; if (this.bm && this.bm[0].visible) for (const m of this.bm) { m.matrix.multiplyMatrices(this.rig.bones[this.backBone].matrixWorld, this.back); m.matrixWorldNeedsUpdate = true; }
    if (this.strapped) this.carry(); if (this.booted) this.shoe(); if (this.spooled) this.hang();
    this.face?.update(dt); this.u.uGeki.value = Math.max(0, this.u.uGeki.value - (this.rdt ?? dt) * 3.2); if (this.still) { this.u.uSmearL.value.set(0, 0, 0); this.u.uSmearR.value.set(0, 0, 0); }
    this.u.uFlash.value *= Math.exp(-this.flashK * dt); if (this.u.uFlash.value < .01) this.u.uFlash.value = 0;
    for (const g of this.ghosts) if (g.life > 0) { g.life -= dt; g.gu.uGhost.value = Math.max(0, g.life / g.max); if (g.life <= 0) g.s.visible = false; }
    if (this.soft && pose) this.soft.update(dt);
    this.sway?.update(dt);
    if (this.cloths.length) { for (const c of this.caps) { if (c.sh) { c.a.copy(c.sh.a).applyMatrix4(this.rig.root); c.b.copy(c.sh.b).applyMatrix4(this.rig.root); } else { this.rig.world(c.an, c.a); this.rig.world(c.bn, c.b); } c.l2 = c.a.distanceToSquared(c.b) || 1e-6; } for (const c of this.cloths) c.update(dt, this.caps); }
  }
}
