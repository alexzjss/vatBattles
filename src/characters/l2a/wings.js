// The six wings of the green angel (210): three pairs of layered feathers of old bronze on his back, that open, fold and beat slowly.
//   const w = new SixWings(scene).on(fig); w.step(dt); w.spread = 0 folded .. 1 open; w.beat = strength of the stroke; w.dispose()
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { prep, celChar, outlineChar, charUniforms } from '../../render/cel.js'; import { BI } from '../rig.js'; import { V, lerp, damp, rng } from '../../core/math.js';

/** one feather flat in the xy plane, from its root towards +x, a little cupped, with its quill raised */
function feather(len, w, color, quill) {
  const out = [], N = 7, at = (t, s, z) => [t * len, s * w * Math.sin(Math.min(1, t * .9 + .1) * Math.PI) ** .6 - .10 * len * t * t, z + .06 * len * t * t];
  for (const [z, col, flip] of [[.004, color, 0], [-.004, color, 1]]) { const P = []; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const s of [-1, 1]) { const A = at(a, 0, z * 2.4), B = at(b, 0, z * 2.4), C = at(a, s, z), D = at(b, s, z), tri = (p, q, r) => (s > 0) !== !!flip ? P.push(...p, ...q, ...r) : P.push(...p, ...r, ...q); tri(A, B, D); tri(A, D, C); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); out.push(prep(g, col, 5)); }
  const q = new THREE.CylinderGeometry(w * .03, w * .10, len * .86, 4).toNonIndexed().rotateZ(-Math.PI / 2).translate(len * .43, 0, .016); q.deleteAttribute('uv'); out.push(prep(q, quill, 4)); return out;
}
const place = (list, x, y, z, a) => list.map(g => g.rotateZ(a).translate(x, y, z));
/** a wing to the right of its root (+x): the arm bone, then small, middle and long feathers. Returns the inner and the outer half. */
function halves(size, seed) {
  const R = rng(seed), C = ['#173c34', '#215044', '#2f6654'], Q = '#5f9a82', inner = [], outer = [];
  const bone = (a, b, r0, r1) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r1, r0, d.length(), 8).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(A.lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); return prep(g, C[0], 4); };
  const E = [.50 * size, .24 * size], W = [.62 * size, .16 * size]; // elbow of the wing, and its tip from there
  inner.push(bone([0, 0, 0], [E[0], E[1], 0], .040 * size, .030 * size)); outer.push(bone([0, 0, 0], [W[0], W[1], 0], .030 * size, .008 * size));
  const row = (list, to, n, len, w, col, z, a0, a1, drop) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; list.push(...place(feather(len(t) * size * (.94 + R() * .12), w * size, col, Q), to[0] * t, to[1] * t - drop * size, z + i * .0016, lerp(a0, a1, t))); } };
  row(inner, E, 9, t => .46 + .12 * t, .062, C[0], 0, -1.55, -1.30, .01); row(inner, E, 9, t => .28 + .06 * t, .052, C[1], .022, -1.48, -1.20, 0); row(inner, E, 10, () => .15, .040, C[2], .042, -1.35, -1.05, -.012);
  row(outer, W, 11, t => .58 + .30 * Math.sin(t * 2.2), .060, C[0], 0, -1.28, -.12, .01); row(outer, W, 10, t => .34 + .12 * t, .048, C[1], .022, -1.20, -.20, 0); row(outer, W, 10, () => .16, .036, C[2], .042, -1.05, -.10, -.012);
  return { inner: mergeGeometries(inner), outer: mergeGeometries(outer), E };
}
/** [root on the back (from the chest joint), size, raise of the arm, raise of the hand, phase] */
const PAIRS = [[[.075, .12, -.15], 1.50, .72, .10, 0], [[.085, .00, -.17], 1.75, .10, -.20, .9], [[.070, -.13, -.15], 1.30, -.55, -.35, 1.8]];

export class SixWings {
  constructor(scene) {
    const u = this.u = charUniforms(); u.uRimK = { value: .12 }; u.uRim2K = { value: .10 }; u.uGloss = { value: .10 }; this.mat = celChar(u, THREE.DoubleSide); this.ink = outlineChar({ ...u, uOut: { value: .006 } });
    this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; scene.add(this.group); this.spread = 1; this.beat = 1; this.t = 0; this.cur = 1; this.wings = [];
    const mesh = (g, parent) => { g.computeVertexNormals(); g.setAttribute('aSN', g.attributes.normal); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); const a = new THREE.Mesh(g, this.mat), b = new THREE.Mesh(g, this.ink); a.layers.enable(2); for (const m of [a, b]) { m.frustumCulled = false; parent.add(m); } };
    PAIRS.forEach(([p, size, raise, hand, ph], k) => { const H = halves(size, 11 + k); for (const s of [1, -1]) { const side = new THREE.Group(); side.position.set(s * p[0], p[1], p[2]); side.scale.x = s; const arm = new THREE.Group(), fore = new THREE.Group(); side.add(arm); arm.add(fore); fore.position.set(H.E[0], H.E[1], .004); mesh(H.inner.clone(), arm); mesh(H.outer.clone(), fore); this.group.add(side); this.wings.push({ arm, fore, raise, hand, ph }); } H.inner.dispose(); H.outer.dispose(); });
  }
  on(fig) { this.fig = fig; this.group.visible = true; return this; }
  off() { this.fig = null; this.group.visible = false; }
  step(dt) {
    const fig = this.fig; if (!fig) return; this.group.visible = fig.group.visible; this.t += dt; this.cur = damp(this.cur, this.spread, 5, dt);
    this.group.matrix.copy(fig.rig.bones[BI.chest].matrixWorld); this.group.matrixWorldNeedsUpdate = true;
    for (const w of this.wings) { const k = this.cur, s = Math.sin(this.t * 1.5 - w.ph) * this.beat;
      w.arm.rotation.set(0, lerp(1.30, .30 + s * .10, k), lerp(-.9, w.raise + s * .07, k), 'YXZ'); w.fore.rotation.set(0, lerp(.25, .08 + s * .07, k), lerp(-1.0, w.hand + s * .09, k)); }
  }
  dispose() { this.group.removeFromParent(); this.group.traverse(o => o.geometry?.dispose()); this.mat.dispose(); this.ink.dispose(); }
}
