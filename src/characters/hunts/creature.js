// Bodies built in code for the creatures of The Hunts that are not shaped like a man. A Creature answers to the names the game uses for a fighter (fig.u, fig.group, rig.world, rig.vol...), as the Beast does, so a Boss can wear it.
// It does not take poses: animate(dt) reads this.boss (its state, attack and clock) and moves the parts itself. part(list, parent) merges shapes into one inked mesh.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { charUniforms, celChar, outlineChar, prep } from '../../render/cel.js'; import { V, clamp, lerp, damp, smooth, TAU } from '../../core/math.js';
const UP = V(0, 1, 0);
const fit = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
/** shapes: all take a colour and a material id (docs/SHADERS.md) */
export const S = {
  ball: (c, r, x, y, z, sx = 1, sy = 1, sz = 1, m = 5, n = 14) => prep(fit(new THREE.SphereGeometry(r, n, Math.ceil(n * .7))).scale(sx, sy, sz).translate(x, y, z), c, m),
  box: (c, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, m = 5) => prep(fit(new THREE.BoxGeometry(w, h, d)).applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))), c, m),
  /** a round bar from a to b, r0 thick at a and r1 at b */
  rod: (c, a, b, r0, r1 = r0, m = 5, n = 8) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); return prep(fit(new THREE.CylinderGeometry(r1, r0, L, n)).applyMatrix4(new THREE.Matrix4().compose(A.lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1))), c, m); },
  cone: (c, a, b, r, m = 5, n = 8) => S.rod(c, a, b, r, .002, m, n),
};
export class Creature {
  constructor({ out = .012 } = {}) {
    this.u = charUniforms(); this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); this.mat = celChar(this.u); this.ink = outlineChar({ ...this.u, uOut: { value: out } }); this.points = {}; this.w = { y0: 0, y1: 1 }; this.cloths = []; this.vol = {}; this.boss = null; this.t = 0; this.flashK = 8; this.scaleK = 1;
    const f = this; this.rig = { pos: V(), yaw: 0, scale: 1, root: this.group.matrixWorld, weapon: { m: new THREE.Matrix4(), p: V() }, vol: this.vol, look: null, dt: 0, world: (n, o = V()) => f.at(n, o) };
  }
  part(list, parent = this.body) { const g = mergeGeometries(list); g.computeVertexNormals(); g.setAttribute('aSN', g.attributes.normal); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); const a = new THREE.Mesh(g, this.mat), b = new THREE.Mesh(g, this.ink); for (const m of [a, b]) { m.frustumCulled = false; parent.add(m); } a.layers.enable(2); return a; }
  joint(parent, x = 0, y = 0, z = 0) { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; }
  point(name, parent, x = 0, y = 0, z = 0) { return this.points[name] = this.joint(parent, x, y, z); }
  /** a named place in the world: hands and feet fall back on the head and the chest */
  at(name, o = V()) { const p = this.points[name] || this.points[name.startsWith('ha') || name === 'head' ? 'head' : 'chest']; this.group.updateMatrixWorld(true); return p.getWorldPosition(o); }
  /** capsule for bodies and bullets, in the figure's own space */
  cap(name, a, b, r) { this.vol[name] = { a: V(...a), b: V(...b), r }; }
  flash(col, a = 1, k = 9) { this.u.uFlashCol.value.set(col); this.u.uFlash.value = a; this.flashK = k; }
  update(dt) { this.t += dt; this.rig.dt = dt; this.u.uFlash.value *= Math.exp(-this.flashK * dt); this.group.position.copy(this.rig.pos); this.group.rotation.y = this.rig.yaw; this.animate?.(dt, this.boss); this.group.updateMatrixWorld(true); }
  ghost() { } power() { } steel() { } geki() { } strap() { } arm() { } tool() { } wield() { }
}
/** how far into an attack the boss is: id and seconds of clip time, or nothing */
export const attacking = B => B && B.st === 'attack' ? { id: B.aid, t: B.at } : null;
/** 0 before the wind-up, 1 wound, then 0 again after the blow at `hit` */
export const wind = (t, hit, w = .5) => t < hit - .1 ? smooth(hit - w, hit - .1, t) : 1 - smooth(hit - .1, hit + .02, t);
/** 1 at the instant of a blow, falling away after it */
export const snap = (t, hit, tail = .35) => t < hit - .12 || t > hit + tail ? 0 : t < hit ? smooth(hit - .12, hit, t) : 1 - smooth(hit, hit + tail, t);
