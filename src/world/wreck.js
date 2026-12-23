// How the harbour town comes down, in three steps: 1 the gate bursts, 2 the watchtower topples towards the quay, 3 the hill gives way under the castle.
// Wreck holds the whole meshes, what is left of them, and one pool of loose blocks. fall(n) starts a step, set(n) shows the town as it is after n of them. Blocks never come to rest where the fight is.
import * as THREE from 'three'; import { box, rock } from './arena.js'; import { V, rng, smooth, TAU } from '../core/math.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), NIL = new THREE.Matrix4().makeScale(0, 0, 0), SEA = -2.3, CLEAR = 18.2;
/** dry land under a point of the harbour */
const land = p => !(p.z > 23 || p.x < -21.5 && p.z > -24);
export class Wreck {
  /** o: { add, mat, gate, tower, mound, castle: [mesh], stumps: [gate, tower], fire } */
  constructor(o) {
    Object.assign(this, o); this.n = 0; this.on = {}; this.live = []; this.heap = {}; this.busy = null; const mk = (geo, n) => { const m = o.add(new THREE.InstancedMesh(geo, o.mat, n)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return { m, n, i: 0 }; };
    this.set_ = { stone: mk(box(1, 1, 1, 0, 0, 0, '#77727c'), 250), wood: mk(box(1, 1, 1, 0, 0, 0, '#5a3438', 2), 60), rock: mk(rock(91), 90) }; { const k = this.set_.rock.m.geometry.attributes.aColor, c = new THREE.Color('#4b4a55'); for (let i = 0; i < k.count; i++) k.setXYZ(i, c.r, c.g, c.b); }
    this.home = o.tower.position.clone(); this.turn = o.tower.quaternion.clone(); this.flat = o.mound.geometry.attributes.position.array.slice(); for (const c of o.castle) { c.userData.p = c.position.clone(); } this.set(0);
  }
  /** after n of the three steps, at once */
  set(n) {
    this.R = rng(77); this.n = 0; this.live = []; this.heap = {}; this.busy = null; for (const s of Object.values(this.set_)) { s.i = 0; for (let i = 0; i < s.n; i++) s.m.setMatrixAt(i, NIL); s.m.instanceMatrix.needsUpdate = true; }
    this.gate.visible = this.tower.visible = true; this.stumps.forEach(m => { m.visible = false; }); this.fire.visible = false; this.tower.position.copy(this.home); this.tower.quaternion.copy(this.turn); this.slump(0); for (const c of this.castle) { c.position.copy(c.userData.p); c.rotation.set(0, 0, 0); }
    const on = this.on; this.on = {}; for (let k = 1; k <= n; k++) { this.fall(k); for (let i = 0; i < 300 && (this.busy || this.live.length); i++) this.update(1 / 30); } this.on = on;
  }
  block(set, p, s, v, delay = 0) { const W = this.set_[set], R = this.R; if (W.i >= W.n) return; const b = { W, i: W.i++, p: p.clone(), s, v: v.clone(), w: V(R() - .5, R() - .5, R() - .5).multiplyScalar(9), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * .4, R() * 3, R() * .4)), delay }; this.draw(b); this.live.push(b); }
  draw(b) { b.W.m.setMatrixAt(b.i, M.compose(b.p, b.q, S.set(b.s, b.s * .8, b.s * 1.1))); b.W.m.instanceMatrix.needsUpdate = true; }
  /** start step n. dir: which way the blow that brings it down travels */
  fall(n, dir) {
    const R = this.R, r = (a, b) => a + R() * (b - a); this.n = n;
    if (n === 1) { const g = this.gate, d = dir || V(.55, 0, .75); g.visible = false; this.stumps[0].visible = true; for (let i = 0; i < 104; i++) { const s = i % 2 ? 1 : -1, tw = i < 74, a = r(0, TAU), y = tw ? r(2.4, 11.5) : r(7, 10.6), p = tw ? V(s * 5 + Math.sin(a) * 2, y, Math.cos(a) * 2) : V(r(-3, 3), y, r(-1.6, 1.6)); g.localToWorld(p); this.block('stone', p, r(.7, 1.7), d.clone().multiplyScalar(r(3, 15) * (y / 9)).add(V(r(-4, 4), r(1, 10), r(-4, 4)))); } for (let i = 0; i < 30; i++) { const p = i < 14 ? V(r(-2, 2), r(.6, 6), 0) : V((i % 2 ? 5 : -5) + r(-1.6, 1.6), r(11.5, 15), r(-1.6, 1.6)); g.localToWorld(p); this.block('wood', p, r(.6, 1.4), d.clone().multiplyScalar(r(6, 17)).add(V(r(-5, 5), r(2, 11), r(-5, 5)))); } this.dirty = 1; this.on.burst?.(g.position.clone().setY(5), 5); }
    if (n === 2) { const c = this.home, d = V(-c.x, 0, -c.z).normalize(); this.busy = { n, d, axis: V(d.z, 0, -d.x), a: .02, w: .10 }; this.on.lean?.(c.clone()); }
    if (n === 3) { this.busy = { n, t: 0, c: this.castle.map((m, i) => ({ m, at: .1 + i * .28, x: r(.25, .6), z: r(-.55, .55), dy: r(9, 15), dz: r(3, 9), hit: 0 })) }; this.fire.visible = true; for (let i = 0; i < 80; i++) { const a = r(-1.2, 1.2), h = r(12, 28); this.block('rock', V(16 + Math.sin(a) * r(16, 34), h, -128 + Math.cos(a) * r(9, 18)), r(1.6, 4.6), V(Math.sin(a) * r(2, 8), r(0, 7), r(4, 13)), .2 + i * .024); } this.on.slide?.(V(16, 24, -122)); }
  }
  /** the front of the hill slides down. k 0..1 */
  slump(k) { const a = this.mound.geometry.attributes.position, F = this.flat; for (let i = 0; i < F.length; i += 3) { const x = F[i], y = F[i + 1], z = F[i + 2], h = y / 26, u = k * h * (.50 + .30 * Math.sin(x * .19 + 1) + .14 * Math.sin(x * .47)) * (z > -14 ? 1 : .35); a.array[i] = x * (1 + .10 * u); a.array[i + 1] = y * (1 - u * .85); a.array[i + 2] = z + u * 19; } a.needsUpdate = true; this.mound.geometry.computeVertexNormals(); }
  update(dt) {
    const B = this.busy; if (B?.n === 2) {
      B.w += (.28 + 1.5 * Math.sin(B.a)) * dt; B.a += B.w * dt; Q.setFromAxisAngle(B.axis, B.a); const T = this.tower, piv = this.home.clone().addScaledVector(B.d, 2.6); T.quaternion.copy(Q).multiply(this.turn); T.position.copy(this.home).sub(piv).applyQuaternion(Q).add(piv); this.dirty = (this.k_ = (this.k_ || 0) + 1) % 5 === 0 || this.dirty;
      if (B.a > 1.45) { this.busy = null; T.visible = false; this.stumps[1].visible = true; this.dirty = 1; const R = this.R, side = B.axis; for (let i = 0; i < 138; i++) { const u = 2.5 + R() * 18, a = R() * TAU, p = this.home.clone().addScaledVector(B.d, u).addScaledVector(side, Math.cos(a) * 2.3).setY(2.4 + Math.sin(a) * 2.2); this.block(i % 7 === 6 && u > 13 ? 'wood' : 'stone', p, .7 + R() * 1.2, side.clone().multiplyScalar((R() - .5) * 13).addScaledVector(B.d, R() * 6).setY(R() * 9 * (u / 20))); } for (const u of [5, 11, 17]) this.on.burst?.(this.home.clone().addScaledVector(B.d, u).setY(.5), 4); this.on.land?.(this.home.clone().addScaledVector(B.d, 17).setY(0)); }
    } else if (B?.n === 3) {
      B.t += dt; this.slump(smooth(.2, 2.8, B.t)); for (const c of B.c) { const u = smooth(c.at, c.at + 1.9, B.t) ** 1.6, p = c.m.userData.p; c.m.position.set(p.x, p.y - c.dy * u, p.z + c.dz * u); c.m.rotation.set(c.x * u, 0, c.z * u); if (!c.hit && u > .8) { c.hit = 1; this.on.thud?.(c.m.position.clone().setY(c.m.position.y + 4)); } } if (B.t > 3) { this.busy = null; this.dirty = 1; }
    }
    if (!this.live.length) return; this.live = this.live.filter(b => {
      if ((b.delay -= dt) > 0) return true; b.v.y -= 22 * dt; b.p.addScaledVector(b.v, dt); const far = b.p.z < -80; if (!far) { const r = Math.hypot(b.p.x, b.p.z); if (r < CLEAR) { b.p.x *= CLEAR / r; b.p.z *= CLEAR / r; } }
      const k = Math.round(b.p.x / 1.5) + ',' + Math.round(b.p.z / 1.5), dry = land(b.p), y = dry ? b.s * .36 + (far ? 0 : Math.min(2.6, this.heap[k] || 0)) : -9; Q.set(b.w.x * dt * .5, b.w.y * dt * .5, b.w.z * dt * .5, 0).multiply(b.q); b.q.set(b.q.x + Q.x, b.q.y + Q.y, b.q.z + Q.z, b.q.w + Q.w).normalize(); if (!dry && !b.wet && b.p.y < SEA) { b.wet = 1; b.v.multiplyScalar(.3); this.on.splash?.(b.p, b.s); }
      if (b.p.y <= y) { b.p.y = y; if (!dry) { b.W.m.setMatrixAt(b.i, NIL); b.W.m.instanceMatrix.needsUpdate = true; return false; } b.v.set(b.v.x * .55, -b.v.y * .24, b.v.z * .55); b.w.multiplyScalar(.5); if (b.v.lengthSq() < 1.4) { if (!far) this.heap[k] = (this.heap[k] || 0) + b.s * .5; this.draw(b); this.settled = 1; return false; } } this.draw(b); return true;
    }); if (!this.live.length && this.settled) { this.settled = 0; this.dirty = 1; }
  }
}
