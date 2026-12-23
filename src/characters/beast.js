// The body of the Beast of Kansas. No clips: it is told where its hands, its head and its tails should be, and bends to get there. One skinned mesh, 154 bones, so nine tails cost one draw call.
// It answers to the names the game uses for a fighter (fig.u, fig.group, rig.world, rig.vol...), so a Boss can wear it. Its skeleton is in beastbones.js, its shape in forge/beast.mjs.
import * as THREE from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { V, clamp, lerp, damp, dampAngle, smooth, wrap, TAU } from '../core/math.js'; import { pelt, peltEdge, peltUniforms } from '../render/pelt.js'; import { NAMES, PARENT, J as J0, BI, TAILS, LINKS, LINK, ROOTS } from './beastbones.js';
const J = Object.fromEntries(Object.entries(J0).map(([k, a]) => [k, V(...a)])), UP = V(0, 1, 0), FWD = V(0, 0, 1), M = () => new THREE.Matrix4(), S2 = ['L', 'R'], side = s => s === 'L' ? 1 : -1;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let data = null, one = null;
/** the mesh in metres, bone numbers in the order of beastbones.js */
async function load() {
  const root = (await loader.loadAsync('fighters/beast/model.glb')).scene; root.updateMatrixWorld(true); let o; root.traverse(q => { if (q.isSkinnedMesh) o = q; }); const g = o.geometry, n = g.attributes.position.count, m = M().multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]), P = new Float32Array(n * 3), v = V(), out = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m).toArray(P, i * 3); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); for (const [a, b] of [['normal', 'normal'], ['_hull', 'aSN'], ['color', 'aColor'], ['_mat', 'aMat'], ['_fold', 'aFold'], ['skinWeight', 'skinWeight']]) out.setAttribute(b, g.attributes[a]);
  const map = o.skeleton.bones.map(b => BI[b.name]), S = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) S[i * 4 + k] = map[g.attributes.skinIndex.getComponent(i, k)]; out.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(S, 4)); out.setIndex(g.index); return out;
}
export const beastFigure = async () => one ||= new BeastFig(data ||= await load());
/** the head is drawn a little larger than its skeleton says */
const BIG = 1.2; const _x = V(), _y = V(), _z = V(), _a = V(), _b = V(), _c = V(), _m = M(), _n = M();
/** a frame that looks along d, with up as near to u as it can */
const look = (d, u, out) => { _z.copy(d).normalize(); _x.crossVectors(u, _z); if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x); return out.makeBasis(_x, _y, _z); };
/** the rest frame of each bone that has a direction: undone before the new one is applied */
const REST = {}, LIMB = V(0, .3, 1); const rest = (a, b) => REST[a] ||= look(V().subVectors(J[b], J[a]), /^(up|fo|th|sh|ft)/.test(a) ? LIMB : UP, M()).clone().transpose();
/** what the body is doing. Everything is in metres from its own ground point, before turning. The fight writes `want`, the body follows at `speed` */
export const STAND = { low: 0, fwd: 0, sway: 0, pitch: 0, roll: 0, arch: 0, jaw: .12, ears: 0, tails: 0, fan: 1, gaze: 0 };
export class BeastFig {
  constructor(geo) {
    this.id = 'beast'; this.geo = geo; this.u = peltUniforms(); this.group = new THREE.Group(); this.cloths = []; this.w = { y0: 0, y1: 1 }; this.bones = NAMES.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }); this.skel = new THREE.Skeleton(this.bones, NAMES.map(n => M().makeTranslation(-J[n].x, -J[n].y, -J[n].z)));
    const mk = m => { const s = new THREE.SkinnedMesh(geo, m); s.bindMode = 'detached'; s.bind(this.skel, M()); s.frustumCulled = false; this.group.add(s); return s; }; this.mesh = mk(pelt(this.u)); this.mesh.layers.enable(2); this.hull = mk(peltEdge(this.u)); this.hull.renderOrder = -1;
    this.pos = V(0, 0, -30); this.yaw = 0; this.p = { ...STAND }; this.v = {}; this.want = { ...STAND }; this.speed = 4; this.t = 0; this.flashK = 8;
    this.head = { p: V(0, 13, -16), q: V(0, 13, -16), d: V(0, -.1, 1), e: V(0, -.1, 1), k: 5 }; this.hands = S2.map(s => ({ s, p: V(side(s) * 5, 0, -21), q: V(side(s) * 5, 0, -21), yaw: 0, y: 0, pitch: 0, a: 0, curl: 0, c: 0, k: 9, plant: true, lift: 0 })); this.feet = S2.map(s => ({ s, p: V(), from: V(), to: V(), k: 1, lift: 0 }));
    /* tails: base angle in the fan, height, how much each curls, and a path it may be told to follow (go 0..1) */ this.tails = Array.from({ length: TAILS }, (_, i) => { const a = (i / (TAILS - 1) - .5) * 2; return { i, a, ph: i * 2.4, up: [.20, .62, .95, .70, 1.12, .78, .98, .58, .24][i], curl: [1.5, -1.15, 1.25, .8, -1.0, -.9, -1.3, 1.2, -1.45][i], go: 0, k: 0, path: null, P: Array.from({ length: LINKS + 1 }, () => V()), O: Array.from({ length: LINKS + 1 }, () => V()) }; });
    this.F = M(); this.vol = {}; this.ready = false; this.rig = this.shim();
  }
  /** what the rest of the game calls a rig */
  shim() { const f = this, I = M(), N = { ftL: 'toL', ftR: 'toR' }; return { pos: V(), yaw: 0, scale: 1, root: I, weapon: { m: I, p: V() }, vol: this.vol, look: null, world: (n, o = V()) => f.aim && n === 'chest' ? o.copy(f.aim) : f.at(N[n] || n, o) }; }
  /** the joint n in the world; add: metres from it, in its own rest frame */
  at(n, o = V(), add) { if (add) o.copy(add); else o.set(0, 0, 0); return o.applyMatrix4(this.bones[BI[J[n] ? n : 'chest']].matrixWorld); }
  muzzle(o = V()) { return this.at('head', o, _c.set(0, -1.1, 7.2)); }
  power() { } ghost() { } geki(d, a = 1) { this.flash('#ffffff', a * .6, 9); } steel() { } flash(c, a = 1, k = 9) { this.u.uFlashCol.value.set(c); this.u.uFlash.value = Math.max(this.u.uFlash.value, a); this.flashK = k; }
  /** jump to the pose at once, for cuts */
  snap() { this.ready = false; }
  /** body space to world */
  out(x, y, z, o = V()) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return o.set(this.pos.x + x * c + z * s, y, this.pos.z - x * s + z * c); }
  set(n, m) { this.bones[BI[n]].matrixWorld.copy(m); }
  /** a straight bone from a to b: rest direction of n towards child c, stretched to fit */
  span(n, c, a, b, u) { const R = rest(n, c), l = J[n].distanceTo(J[c]), d = _b.subVectors(b, a), s = Math.max(.2, d.length() / l); look(d, u, _m); _m.scale(_c.set(1 / Math.sqrt(Math.max(.6, s)), 1 / Math.sqrt(Math.max(.6, s)), s)); _m.multiply(R); _m.setPosition(a); this.set(n, _m); return this.bones[BI[n]].matrixWorld; }
  /** two bones that share the reach between a and b, bending towards pole. mid is written with the joint */
  bend(a, b, l1, l2, pole, mid) { const d = _a.subVectors(b, a); let D = d.length(); d.divideScalar(D || 1); const L = l1 + l2, k = D > L * .985 ? D / (L * .985) : 1; l1 *= k; l2 *= k; const x = clamp((l1 * l1 - l2 * l2 + D * D) / (2 * D || 1), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _b.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); return mid.copy(a).addScaledVector(d, x).addScaledVector(_b, h); }
  update(dt) {
    this.t += dt; const t = this.t, p = this.p, w = this.want, hard = !this.ready; for (const k in STAND) p[k] = hard ? w[k] : damp(p[k], w[k], this.speed, dt); const H = this.head, br = Math.sin(t * 1.15); this.u.uFlash.value *= Math.exp(-this.flashK * dt); if (this.u.uFlash.value < .01) this.u.uFlash.value = 0;
    // trunk: hips and chest ride on the ground point, the spine bends between them
    const hips = this.out(p.sway * .35, 10.6 - p.low * 4.2 + br * .10, -10 + p.fwd * .55), chest = this.out(p.sway, 13.6 - p.low * 7.4 + br * .22 + p.pitch * 5, .8 + p.fwd), c = Math.cos(this.yaw), s = Math.sin(this.yaw), R = V(c, 0, -s), up = V().copy(UP).addScaledVector(R, p.roll * .5).normalize(), ax = V().subVectors(chest, hips), aL = ax.length();
    const q1 = hips.clone().lerp(chest, .34).addScaledVector(UP, .25 + p.arch * 1.6), q2 = hips.clone().lerp(chest, .68).addScaledVector(UP, .4 + p.arch * 2); this.span('hips', 'sp1', hips, q1, up); this.span('sp1', 'sp2', q1, q2, up); this.span('sp2', 'chest', q2, chest, up);
    // head first, then the neck that has to reach it
    H.p.lerp(H.q, hard ? 1 : 1 - Math.exp(-H.k * dt)); H.d.lerp(H.e, hard ? 1 : 1 - Math.exp(-H.k * dt)).normalize(); const hp = H.p.clone().add(V(0, br * .25, 0)), hd = H.d, nk = chest.clone().addScaledVector(UP, .4).addScaledVector(FWD.clone().set(s, 0, c), 3.6), n0 = hp.clone().addScaledVector(hd, -2.2).addScaledVector(UP, -.2), nm = nk.clone().lerp(n0, .5).addScaledVector(UP, .5 + clamp((9 - hp.y) / 8) * .9);
    this.span('chest', 'neck1', chest, nk, up); this.span('neck1', 'neck2', nk, nm, up); this.span('neck2', 'head', nm, hp, up); look(hd, _y.copy(UP).addScaledVector(R, p.roll).normalize(), _m); _m.scale(_c.setScalar(BIG)).setPosition(hp); this.set('head', _m);
    const child = (n, pn, rx, ry = 0, rz = 0) => { _n.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(_c.subVectors(J[n], J[pn])); _m.multiplyMatrices(this.bones[BI[pn]].matrixWorld, _n); this.set(n, _m); }; child('jaw', 'head', p.jaw * .72); for (const z of S2) { const k = side(z), f = Math.sin(t * 2.1 + k) > .93 ? .18 : 0; child('ear' + z, 'head', -p.ears * .55 + f, k * .05, -k * p.ears * .25); child('tip' + z, 'ear' + z, -p.ears * .25 + Math.sin(t * 1.7 + k) * .05); }
    // arms
    const CM = this.bones[BI.chest].matrixWorld; this.hands.forEach((h, i) => { const k = side(h.s), l = h.s; if (hard) { h.p.copy(h.q); h.y = h.yaw; h.a = h.pitch; h.c = h.curl; } else { const e = 1 - Math.exp(-h.k * dt); h.p.lerp(h.q, e); h.y = dampAngle(h.y, h.yaw, h.k, dt); h.a = damp(h.a, h.pitch, h.k, dt); h.c = damp(h.c, h.curl, h.k, dt); }
      const HA = J['ha' + l], wr = _y.set(0, 1.9, 0); _n.makeRotationFromEuler(new THREE.Euler(h.a, h.y, 0, 'YXZ')); const hm = _m.copy(_n).setPosition(V(h.p.x, h.p.y + 1.9, h.p.z)).clone(), sh = _c.subVectors(J['up' + l], J.chest).applyMatrix4(CM).clone(), wrist = V().setFromMatrixPosition(hm); sh.addScaledVector(_z.subVectors(wrist, sh).setY(0).clampLength(0, 1), .6); const pole = V(R.x * k * .9 - s * .8, .15, R.z * k * .9 - c * .8), mid = this.bend(sh, wrist, 7.85, 6.52, pole, V()), u = V(s, .3, c); this.span('up' + l, 'fo' + l, sh, mid, u); this.span('fo' + l, 'ha' + l, mid, wrist, u); this.set('ha' + l, hm);
      for (let f = 0; f < 5; f++) { const cu = h.c * (f === 4 ? .5 : 1), sp = (f - 1.5) * -k * .10 * (1 - h.c); child(`f${f}` + l, 'ha' + l, cu * .55 - .05, f === 4 ? k * h.c * .5 : sp); child(`g${f}` + l, `f${f}` + l, cu * .95); } });
    this.legs(dt, hard, up, R, s, c); this.tail(dt, hard, hips, R, s, c); this.skel.update(); this.measure(); this.ready = true;
  }
  /** hind feet stay where they are until the body has moved too far from them */
  legs(dt, hard, up, R, s, c) { const HM = this.bones[BI.hips].matrixWorld, other = i => this.feet[1 - i]; this.feet.forEach((f, i) => { const l = f.s, k = side(l), home = this.out(k * 4.0, 0, -9.2 + this.p.fwd * .35, V()); if (hard) { f.p.copy(home); f.k = 1; } if (f.k >= 1 && other(i).k >= 1 && f.p.distanceTo(home) > 2.4) { f.k = 0; f.from.copy(f.p); f.to.copy(home).add(_a.subVectors(home, f.p).clampLength(0, 1.4)); } if (f.k < 1) { f.k = Math.min(1, f.k + dt / .42); f.p.lerpVectors(f.from, f.to, smooth(0, 1, f.k)); f.p.y = Math.sin(f.k * Math.PI) * 1.8; if (f.k >= 1) { f.p.y = 0; this.onStep?.(f.p, .5); } } const lift = this.air || 0, hip = _c.subVectors(J['th' + l], J.hips).applyMatrix4(HM).clone(), foot = f.p.clone().setY(f.p.y + lift), hock = foot.clone().add(V(-s * 2.4, 3.0 + lift * .02, -c * 2.4)), mid = this.bend(hip, hock, 5.4, 6.0, V(s + R.x * k * .3, .2, c + R.z * k * .3), V()), u = V(s, .3, c); this.span('th' + l, 'sh' + l, hip, mid, u); this.span('sh' + l, 'ft' + l, mid, hock, u); this.span('ft' + l, 'to' + l, hock, foot.clone().setY(foot.y + .9), u); _m.makeRotationY(this.yaw).setPosition(foot.x, foot.y + .9, foot.z); this.set('to' + l, _m); }); }
  /** nine tails: each grows out of the back along a curve that breathes; one that was given a path goes along it instead */
  tail(dt, hard, hips, R, s, c) {
    const HM = this.bones[BI.hips].matrixWorld, p = this.p, t = this.t, B = V(-s, 0, -c), o = V(), d = V(), n = V(), q = V();
    for (const T of this.tails) {
      T.k = hard ? T.go : damp(T.k, T.go, T.speed || 7, dt); o.set(...ROOTS[T.i]).applyMatrix4(HM); const wv = (f, a) => Math.sin(t * f + T.ph + a), fan = T.a * 1.34 * p.fan + wv(.7, 0) * .09, e = clamp(T.up + p.tails * .35 + wv(.55, 2) * .07, -.2, 1.45); d.copy(B).multiplyScalar(Math.cos(e) * Math.cos(fan)).addScaledVector(R, Math.sin(fan) * (.55 + .45 * Math.cos(e))).addScaledVector(UP, Math.sin(e) + .25).normalize(); n.copy(R).multiplyScalar(Math.cos(fan)).addScaledVector(B, -Math.sin(fan) * .3).normalize(); const L = LINK * 1.02;
      if (T.k > .001 && T.path) this.sam(T); q.copy(o); for (let j = 0; j <= LINKS; j++) { const u = j / LINKS, P = T.P[j]; if (j) { const cu = T.curl * (.06 + .42 * u * u) + wv(1.05, -u * 4.2) * .10 + p.tails * -.06, lift = (.16 - .34 * u) + wv(.8, -u * 3 + 1) * .06; const f = _a.crossVectors(UP, d).normalize(); if (f.lengthSq() < .1) f.copy(R); d.applyAxisAngle(B, cu * .62).applyAxisAngle(f, -lift * .8).normalize(); q.addScaledVector(d, L); }
        _x.copy(q); if (T.k > .001 && T.G) _x.lerp(T.G[j], smooth(0, 1, T.k) * (j ? 1 : 0)); if (j && _x.y < .7) _x.y = .7; const e2 = hard ? 1 : 1 - Math.exp(-(T.k > .5 ? 40 : 9 - 5 * u) * dt); j ? P.lerp(_x, e2) : P.copy(_x); }
      let U = V().copy(UP); for (let j = 0; j < LINKS; j++) { _z.subVectors(T.P[j + 1], T.P[j]); const l = _z.length() || .01, m = this.bones[BI[`t${T.i}_${j}`]].matrixWorld; _z.divideScalar(-l); U.addScaledVector(_z, -U.dot(_z)); if (U.lengthSq() < 1e-4) U.copy(R); U.normalize(); _x.crossVectors(U, _z); const g = clamp(T.fat ?? 1, .3, 1.6); m.makeBasis(_x.multiplyScalar(g), U.clone().multiplyScalar(g), _z.multiplyScalar(l / LINK)).setPosition(T.P[j]); }
    }
  }
  /** the path of a tail as evenly spread points: four corners of a Bezier */
  sam(T) { const [a, b, e, f] = T.path, G = T.G ||= Array.from({ length: LINKS + 1 }, () => V()); for (let j = 0; j <= LINKS; j++) { const u = j / LINKS, v = 1 - u; G[j].set(0, 0, 0).addScaledVector(a, v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(e, 3 * v * u * u).addScaledVector(f, u * u * u); } }
  /** its volume, for bodies that walk into it and for the rifle */
  measure() { const v = this.vol, cap = (n, a, b, r) => { const o = v[n] ||= { a: V(), b: V(), r }; o.a.copy(a); o.b.copy(b); o.r = r; }; cap('head', this.at('head', V(), _c.set(0, -.2, .8)), this.at('head', V(), _c.set(0, -.9, 6.6)), 1.7); cap('chest', this.at('chest'), this.at('sp2'), 3.4); cap('belly', this.at('sp2'), this.at('hips'), 2.6); for (const l of S2) { cap('hand' + l, this.at('ha' + l, V(), _c.set(0, -1.0, 0)), this.at('ha' + l, V(), _c.set(0, -1.1, 2.6)), 1.75); cap('fore' + l, this.at('fo' + l), this.at('ha' + l), 1.05); cap('upper' + l, this.at('up' + l), this.at('fo' + l), 1.4); } }
}
