// The body of Rhadamanthus at the Frontier: a colossus with wings, sunk to the waist in the mountain at the end of the bridge. No clips and no skin: stone-like pieces that are told where to be.
// Like the Beast (characters/beast.js) it answers to the names the game uses for a fighter (fig.u, fig.group, rig.world...), so a Boss can wear it. The fight writes `want` and the hands, the body follows.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celEnv, prep } from '../render/cel.js'; import { V, clamp, damp, dampAngle, smooth } from '../core/math.js';
const UP = V(0, 1, 0), M = () => new THREE.Matrix4(), SIDE = s => s === 'L' ? 1 : -1;
const SKIN = '#18226e', DARK = '#080a2a', RIDGE = '#2939a4', EMBER = '#ff6a10', HORN = '#06050e', BONE = '#d9c9a8', IRON = '#2b2733', BRONZE = '#8a6224', EYE = '#ffd21e', MAW = '#ff5a0a', PURPLE = '#a45cff', MEMB = '#141a55', EDGE = '#3445c0';
const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(M().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
const put = (list, g, c, m, ...t) => list.push(prep(at((g.index ? g.toNonIndexed() : g), ...t), c, m));
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
/** a tube along points that thins from r0 to r1: horns, the fingers of a wing, chains */
function taper(pts, r0, r1, n = 24, k = 8) {
  const c = new THREE.CatmullRomCurve3(pts), F = c.computeFrenetFrames(n, false), P = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), r = r0 + (r1 - r0) * t; for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2; P.push(...p.clone().addScaledVector(F.normals[i], Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r).toArray()); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** vertices low on the body are painted with the light of the fire under the mountain */
function glowUp(g, y0, y1) { const p = g.attributes.position, C = g.attributes.aColor, e = new THREE.Color(EMBER), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const k = 1 - smooth(y0, y1, p.getY(i)); if (k <= 0) continue; c.fromBufferAttribute(C, i).lerp(e, Math.min(1, k * k * 1.25)); C.setXYZ(i, c.r, c.g, c.b); } return g; }
function torso() {
  const g = [], prof = [[3.0, -5], [3.2, -1], [2.35, 2.0], [2.7, 3.8], [4.1, 6.0], [5.4, 8.2], [5.7, 9.6], [4.9, 11.0], [3.0, 12.0], [1.9, 12.6], [0, 12.9]];
  put(g, new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 30), SKIN, 5, 0, 0, 0, 0, 0, 0, 1, 1, .62);
  for (const s of [-1, 1]) {
    // chest, shoulders like boulders, the hunch of the back that the head sits under
    put(g, ball(2.9), RIDGE, 5, s * 2.25, 8.7, 1.6, -.12, 0, s * .30, 1.08, .74, .58); put(g, ball(2.9), SKIN, 5, s * 5.6, 10.7, -.2, 0, 0, s * .42, 1.12, .98, .98); put(g, ball(2.6), SKIN, 5, s * 2.3, 12.0, -1.5, 0, 0, s * .55, 1.45, .95, 1.0); put(g, ball(1.5), DARK, 5, s * 3.9, 6.5, .2, 0, 0, s * .5, .8, 1.5, .9);
    for (let i = 0; i < 4; i++) put(g, ball(.95 - i * .08), i % 2 ? SKIN : RIDGE, 5, s * (.9 - i * .06), 6.0 - i * 1.15, 2.15 - i * .2, 0, 0, s * .1, 1.08, .66, .5);
    for (let i = 0; i < 5; i++) put(g, ball(.5), RIDGE, 5, s * (3.9 - i * .42), 6.6 - i * .95, 1.5 - i * .06, 0, 0, s * .9, 1.7, .5, .7);
    for (let i = 0; i < 4; i++) put(g, cone(.55 - i * .07, 2.8 - i * .4, 6), HORN, 5, s * (5.6 - i * .95), 13.0 - i * .25, -1.1 - i * .5, -.45, 0, -s * (.85 - i * .2)); }
  // what is left of the court: iron chains across the chest, and a broken pair of scales hanging from them
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(s * 4.6, 11.0, 2.0), V(s * 2.6, 8.4, 3.5), V(0, 7.2, 3.4)]); for (let i = 0; i < 17; i++) { const p = c.getPoint(i / 16), t = c.getTangent(i / 16); put(g, new THREE.TorusGeometry(.24, .075, 5, 10), IRON, 4, p.x, p.y, p.z, i % 2 ? 0 : 1.25, 0, Math.atan2(t.y, t.x), 1.35, 1, 1); } }
  put(g, box(3.0, .2, .2), BRONZE, 4, .1, 6.6, 3.5, 0, 0, .14); put(g, new THREE.CylinderGeometry(.12, .12, 1.7, 6), BRONZE, 4, 0, 6.3, 3.45); for (const [s, drop] of [[-1, 1.0], [1, 2.0]]) { const x = s * 1.45, y = 6.6 + s * .2; put(g, new THREE.CylinderGeometry(.035, .035, drop, 5), IRON, 4, x, y - drop / 2, 3.5); put(g, new THREE.SphereGeometry(.55, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BRONZE, 4, x, y - drop, 3.5, 0, 0, s * .2, 1, .55, 1); }
  // the rock he is sunk in has burnt him: a skirt of jagged hide and cinders
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; put(g, cone(.95, 4.4 + (i % 3) * 1.4, 4), i % 2 ? DARK : SKIN, 5, Math.sin(a) * 3.1, -.3 - (i % 3) * .35, Math.cos(a) * 2.1, Math.PI + Math.cos(a) * .2, a, -Math.sin(a) * .2, 1, 1, .34); }
  return glowUp(mergeGeometries(g), -1, 9.0);
}
function head() {
  const g = [];
  put(g, ball(1.65, 24, 18), SKIN, 5, 0, .35, -.1, 0, 0, 0, 1.08, .98, 1); put(g, box(2.3, .9, 1.35), DARK, 5, 0, -1.0, .45, .14); put(g, cone(1.25, 1.7, 4), SKIN, 5, 0, -2.0, .7, Math.PI, Math.PI / 4, 0, 1.2, 1, .7);
  // the maw: fire behind two rows of fangs
  put(g, box(2.0, .5, .3), MAW, 7, 0, -.78, 1.2, .1); put(g, box(1.5, .2, .3), '#ffb020', 7, 0, -.80, 1.25, .1);
  for (let i = -4; i <= 4; i++) { const x = i * .24, big = Math.abs(i) === 3; put(g, cone(big ? .15 : .09, big ? .78 : .34, 4), BONE, 5, x, big ? -.83 : -.66, 1.42 - Math.abs(i) * .05, Math.PI, 0, x * .1); if (i % 2) put(g, cone(.08, .34, 4), BONE, 5, x + .1, -.94, 1.42 - Math.abs(i) * .05, 0, 0, -x * .1); }
  // a brow like a cliff, drawn down to the nose: the eyes burn under it
  for (const s of [-1, 1]) { put(g, box(1.5, .5, .9), DARK, 5, s * .76, .62, 1.3, .36, 0, s * .46); put(g, ball(.36, 12, 8), EYE, 7, s * .66, .14, 1.46, 0, 0, s * .46, 1.6, .5, .5); put(g, ball(.12, 8, 6), '#fff6c0', 7, s * .60, .12, 1.64);
    put(g, cone(.42, 2.2, 5), SKIN, 5, s * 2.15, .6, -.1, -.1, 0, -s * 1.08, 1, 1, .5); put(g, ball(.62), RIDGE, 5, s * 1.05, -.35, .9, 0, 0, s * .4, 1.2, .72, .8); put(g, cone(.14, 1.0, 5), HORN, 5, s * 1.0, -1.75, .6, Math.PI, 0, s * .5); }
  put(g, cone(.36, 1.0, 4), RIDGE, 5, 0, -.1, 1.62, -.5, Math.PI / 4);
  // horns: thick at the root, out and then straight up
  for (const s of [-1, 1]) { put(g, taper([V(s * .9, 1.15, .1), V(s * 2.3, 1.75, -.1), V(s * 3.0, 3.0, .05), V(s * 2.85, 4.5, .35), V(s * 2.2, 5.7, .8)], .78, .03, 36, 9), HORN, 5); put(g, taper([V(s * .45, 1.55, .5), V(s * .8, 2.35, .6), V(s * .65, 3.0, .8)], .3, .02, 14, 7), HORN, 5); }
  put(g, new THREE.OctahedronGeometry(.26), PURPLE, 7, 0, 1.35, 1.45, 0, 0, 0, .7, 1.4, .6);
  return mergeGeometries(g);
}
/** one wing, built for the left side: the root is its origin. A great scythe of hide that climbs over him, with hooked points along its lower edge */
function wing() {
  const g = [], P = (x, y, z = 0) => V(x, y, z); // the edge that leads is the brightest, so that the shape reads against the night
  put(g, taper([P(0, 0), P(3.6, 6.8, -.6), P(8.4, 11.2, -.4)], 1.45, .8, 18, 9), SKIN, 5); put(g, taper([P(8.4, 11.2, -.4), P(12.2, 15.6, -.1), P(10.8, 19.2, .5), P(7.6, 20.6, 1.1)], .8, .03, 30, 8), EDGE, 5);
  for (const [a, b, c] of [[[13.6, 9.0], [18.6, 5.6], [20.4, -2.2]], [[11.6, 5.4], [14.6, -1], [14.2, -9.6]], [[7.2, 6.0], [8.6, .5], [7.6, -8.2]]]) put(g, taper([P(8.4, 11.2, -.4), P(a[0], a[1], -.3), P(b[0], b[1], -.1), P(c[0], c[1])], .55, .03, 26, 6), DARK, 5);
  put(g, cone(.55, 3.4, 6), BONE, 5, 8.7, 12.9, -.4, 0, 0, .25);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(2.6, 8.6, 8.4, 11.2); s.quadraticCurveTo(14, 16.6, 7.6, 20.6); s.quadraticCurveTo(21, 19.2, 21.6, 9.5); s.quadraticCurveTo(22.8, 3, 20.4, -2.2); s.quadraticCurveTo(17.2, 1.6, 14.2, -9.6); s.quadraticCurveTo(12.4, -2.4, 7.6, -8.2); s.quadraticCurveTo(5.4, -2, 1.4, -5.4); s.quadraticCurveTo(.6, -2.6, 0, -2.6); s.closePath();
  for (const [z, c, flip] of [[-.3, MEMB, 1], [-.36, DARK, 0]]) { const m = new THREE.ShapeGeometry(s, 18).toNonIndexed(); if (!flip) { const p = m.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i + 1), p.getY(i + 1)]; p.setXY(i + 1, p.getX(i + 2), p.getY(i + 2)); p.setXY(i + 2, ...a); } } m.computeVertexNormals(); put(g, m, c, 5, 0, 0, z); }
  return mergeGeometries(g);
}
function hand(mir) {
  const g = [];
  put(g, ball(1.15, 16, 12), SKIN, 5, 0, .15, .25, 0, 0, 0, 1.05, .55, 1.15); put(g, new THREE.TorusGeometry(.82, .2, 6, 22), IRON, 4, 0, .12, -.72);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .62, l = i === 0 || i === 3 ? .85 : 1; put(g, taper([V(x * .8, .2, .9), V(x, .62, 1.75 * l + .25), V(x * 1.12, .22, 2.6 * l + .2), V(x * 1.15, -.18, 2.85 * l + .3)], .34, .17, 14, 7), i % 2 ? SKIN : RIDGE, 5); put(g, cone(.2, 1.35, 5), BONE, 5, x * 1.17, -.48, 3.1 * l + .5, 2.2); put(g, cone(.16, .6, 5), HORN, 5, x, .9, 1.9 * l, -.5); }
  put(g, taper([V(mir * .8, .15, -.1), V(mir * 1.65, .4, .55), V(mir * 1.75, .05, 1.35)], .38, .18, 12, 7), SKIN, 5); put(g, cone(.18, .7, 5), BONE, 5, mir * 1.76, -.08, 1.68, 1.95);
  return mergeGeometries(g);
}
/** one bone of an arm: from y 0 to y 1, stretched between two joints */
const limb = (r0, r1, cuff) => { const g = [], pr = [[0, 0], [r0 * .9, 0], [r0 * 1.34, .2], [r0 * .9, .48], [r1 * 1.3, .66], [r1, .86], [r1 * 1.1, 1], [0, 1]]; put(g, new THREE.LatheGeometry(pr.map(q => new THREE.Vector2(...q)), 14), SKIN, 5); if (cuff) { put(g, new THREE.CylinderGeometry(r1 * 1.3, r1 * 1.42, .14, 16, 1, true), IRON, 4, 0, .86, 0); for (const y of [.79, .93]) put(g, new THREE.TorusGeometry(r1 * 1.4, .09, 6, 20), BRONZE, 4, 0, y, 0, Math.PI / 2); put(g, cone(r0 * .42, .36, 5), HORN, 5, 0, .06, -r0 * .9, -2.2); } put(g, ball(r0 * 1.05, 10, 8), SKIN, 5); return mergeGeometries(g); };

export const STAND = { fwd: 0, low: 0, sway: 0, wings: .25, roar: 0, sink: 0 };
export const L1 = 9.5, L2 = 10;
export class JudgeFig {
  constructor() {
    this.id = 'rhadamanthus'; const mat = this.mat = celEnv(); this.u = mat.uniforms; this.group = new THREE.Group(); this.cloths = []; this.w = { y0: 0, y1: 1 };
    const mesh = (geo, parent = this.group) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.layers.enable(2); parent.add(m); return m; };
    this.body = new THREE.Group(); this.group.add(this.body); mesh(torso(), this.body); this.headM = new THREE.Group(); this.group.add(this.headM); mesh(head(), this.headM);
    const W = wing(); this.wings = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * 2.8, 9.6, -2.4); const m = mesh(W, g); if (s < 0) { m.scale.x = -1; const c = mat.clone(); c.uniforms = mat.uniforms; c.side = THREE.DoubleSide; m.material = c; } this.body.add(g); return g; });
    const U = limb(1.35, .78), F = limb(.95, .62, 1); this.arms = ['L', 'R'].map(s => ({ s, up: mesh(U), fo: mesh(F), hand: mesh(hand(-SIDE(s)).scale(.76, .76, .76)) }));
    this.pos = V(0, 0, -24); this.yaw = 0; this.p = { ...STAND }; this.want = { ...STAND }; this.speed = 3; this.t = 0; this.flashK = 8;
    this.headP = V(0, 14, -22); this.headQ = V(0, 14, -22); this.look = V(0, 1, 0); this.headK = 4;
    this.hands = ['L', 'R'].map(s => ({ s, p: V(SIDE(s) * 9, 5, -15), q: V(SIDE(s) * 9, 5, -15), pitch: 0, a: 0, yaw: 0, y: 0, k: 6 })); this.joints = {}; for (const k of ['head', 'chest', 'haL', 'haR', 'foL', 'foR', 'upL', 'upR']) this.joints[k] = V();
    this.vol = {}; this.ready = false; this.rig = this.shim();
  }
  /** what the rest of the game calls a rig */
  shim() { const f = this, I = M(); return { pos: V(), yaw: 0, scale: 1, root: I, weapon: { m: I, p: V() }, vol: this.vol, look: null, world: (n, o = V()) => f.aim && n === 'chest' ? o.copy(f.aim) : o.copy(f.joints[n] || f.joints.chest) }; }
  at(n, o = V()) { return o.copy(this.joints[n] || this.joints.chest); }
  power() { } ghost() { } geki(d, a = 1) { this.flash('#ffffff', a * .6, 9); } steel() { } flash(c, a = 1, k = 9) { this.u.uFlashCol.value.set(c); this.u.uFlash.value = Math.max(this.u.uFlash.value, a); this.flashK = k; }
  snap() { this.ready = false; }
  /** body space to world: x to its own left, z towards the bridge */
  out(x, y, z, o = V()) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return o.set(this.pos.x + x * c + z * s, this.pos.y + y, this.pos.z - x * s + z * c); }
  update(dt) {
    this.t += dt; const t = this.t, p = this.p, w = this.want, hard = !this.ready, br = Math.sin(t * .9); for (const k in STAND) p[k] = hard ? w[k] : damp(p[k], w[k], this.speed, dt); this.u.uFlash.value *= Math.exp(-this.flashK * dt); if (this.u.uFlash.value < .01) this.u.uFlash.value = 0;
    const B = this.body; B.position.copy(this.out(p.sway, br * .18 - p.low * 3.2 - p.sink, p.fwd)); B.rotation.set(p.low * .42 + br * .012 - p.roar * .16, this.yaw, -p.sway * .02, 'YXZ'); B.updateMatrixWorld(true);
    this.wings.forEach((g, i) => { const s = i ? -1 : 1, k = p.wings; g.rotation.set(0, s * (.50 - k * .72) + s * Math.sin(t * .8) * .04 * (.4 + k), s * (-.20 + k * .26 + Math.sin(t * .8 + .6) * .035)); g.scale.setScalar(.88 + k * .2); });
    const BM = B.matrixWorld, inB = (x, y, z) => V(x, y, z).applyMatrix4(BM);
    this.joints.chest.copy(inB(0, 8.6, 2.4));
    // the head looks at him from wherever it was told to be
    const rest = inB(0, 13.5 + br * .12 + p.roar * .7, 2.3 + p.roar * .2); this.headP.lerp(this.headTo || rest, hard ? 1 : 1 - Math.exp(-this.headK * dt)); const H = this.headM; H.position.copy(this.headP); const d = this.look.clone().sub(this.headP); H.rotation.set(clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.3, .8) - p.roar * .5, Math.atan2(d.x, d.z), Math.sin(t * .5) * .03, 'YXZ'); H.updateMatrixWorld(true); this.joints.head.copy(this.headP);
    this.hands.forEach((h, i) => {
      const s = SIDE(h.s), A = this.arms[i]; if (hard) { h.p.copy(h.q); h.a = h.pitch; h.y = h.yaw; } else { h.p.lerp(h.q, 1 - Math.exp(-h.k * dt)); h.a = damp(h.a, h.pitch, h.k, dt); h.y = dampAngle(h.y, h.yaw, h.k, dt); }
      const sh = inB(s * 5.1, 10.2, .1), wr = V(h.p.x, h.p.y + .9, h.p.z), wrist = wr.clone().addScaledVector(V(Math.sin(h.y), 0, Math.cos(h.y)), -1.0);
      // two bones that share the reach, the elbow out to the side and up
      const d = wrist.clone().sub(sh); let D = d.length(); d.divideScalar(D || 1); const k = Math.max(1, D / ((L1 + L2) * .985)), l1 = L1 * k, l2 = L2 * k, x = clamp((l1 * l1 - l2 * l2 + D * D) / (2 * D || 1), -l1, l1), r = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pole = V(Math.cos(this.yaw) * s, 1.5, -Math.sin(this.yaw) * s); pole.addScaledVector(d, -pole.dot(d)).normalize(); const el = sh.clone().addScaledVector(d, x).addScaledVector(pole, r);
      const bone = (m, a, b) => { const v = b.clone().sub(a), l = v.length() || 1; m.position.copy(a); m.quaternion.setFromUnitVectors(UP, v.divideScalar(l)); m.scale.set(1, l, 1); };
      bone(A.up, sh, el); bone(A.fo, el, wrist); A.hand.position.copy(wr); A.hand.rotation.set(h.a, h.y, 0, 'YXZ'); this.joints['up' + h.s].copy(sh); this.joints['fo' + h.s].copy(el); this.joints['ha' + h.s].copy(wr);
    });
    this.measure(); this.ready = true;
  }
  /** its volume, for bodies that walk into it and for the rifle */
  measure() { const v = this.vol, J = this.joints, cap = (n, a, b, r) => { const o = v[n] ||= { a: V(), b: V(), r }; o.a.copy(a); o.b.copy(b); o.r = r; }; cap('head', J.head, V(J.head.x, J.head.y + 1, J.head.z), 1.6); cap('chest', J.chest, V(J.chest.x, J.chest.y - 4, J.chest.z - 2), 3.2); for (const s of ['L', 'R']) { cap('hand' + s, J['ha' + s], V(J['ha' + s].x, J['ha' + s].y, J['ha' + s].z + 1.6), 1.35); cap('fore' + s, J['fo' + s], J['ha' + s], .9); } }
}
let one = null; export const judgeFigure = async () => one ||= new JudgeFig();

/** the black Thunderbird: a bird of the storm, built in one piece but for its wings */
export function thunderbird() {
  const g = new THREE.Group(), mat = celEnv(), l = [], K = '#141020', K2 = '#2a2244', E = '#b77bff';
  put(l, ball(.75, 16, 12), K, 5, 0, 0, 0, 0, 0, 0, .9, .85, 1.7); put(l, ball(.45, 14, 10), K, 5, 0, .35, 1.25); put(l, cone(.2, .85, 5), '#e0b040', 4, 0, .28, 1.95, 1.75); for (const s of [-1, 1]) { put(l, ball(.09, 8, 6), E, 7, s * .25, .48, 1.55); put(l, cone(.09, .9, 4), E, 7, s * .2, .75, .9, -1.15, 0, -s * .3); put(l, cone(.14, .7, 5), K2, 5, s * .3, -.72, .1, Math.PI); put(l, cone(.05, .35, 4), '#e0b040', 4, s * .3, -1.12, .2, 2.2); }
  for (let i = -3; i <= 3; i++) put(l, cone(.22, 2.3 - Math.abs(i) * .2, 4), i % 2 ? K2 : K, 5, i * .2, .0, -2.1, -Math.PI / 2 - .05, i * .15, 0, 1, 1, .25);
  const body = new THREE.Mesh(mergeGeometries(l), mat); body.frustumCulled = false; body.layers.enable(2); g.add(body);
  const wings = [1, -1].map(s => { const w = [], sh = new THREE.Shape(); sh.moveTo(0, .5); sh.quadraticCurveTo(2.2 * s, 1.5, 4.6 * s, .6); for (let i = 0; i < 7; i++) { const t = i / 6, x = (4.6 - t * 4.4) * s; sh.lineTo(x, .15 - t * .5 - 1.0 - (i % 2 ? .0 : .55)); sh.lineTo(x - .35 * s, -.05 - t * .5 - .6); } sh.lineTo(0, -.8); sh.closePath();
    const m = new THREE.ShapeGeometry(sh, 8).toNonIndexed().rotateX(Math.PI / 2); m.computeVertexNormals(); put(w, m, K2, 5); put(w, taper([V(0, .05, .5), V(2.3 * s, .12, 1.2), V(4.6 * s, .05, .6)], .2, .04, 16, 6), K, 5); put(w, taper([V(.4 * s, .06, .2), V(2.0 * s, .1, .3), V(3.6 * s, .04, -.2)], .03, .01, 12, 4), E, 7);
    const W = new THREE.Group(), mm = new THREE.Mesh(mergeGeometries(w), mat.clone()); mm.material.uniforms = mat.uniforms; mm.material.side = THREE.DoubleSide; mm.frustumCulled = false; W.add(mm); W.position.x = s * .45; g.add(W); return W; });
  g.visible = false; let t = 0; return { group: g, u: mat.uniforms, flap(dt, k = 1) { t += dt * 9 * k; wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t) * .55 * Math.min(1, k); }); }, place(p, yaw, pitch = 0, s = 1.25) { g.position.copy(p); g.rotation.set(pitch, yaw, 0, 'YXZ'); g.scale.setScalar(s); g.visible = true; }, hide() { g.visible = false; } };
}
