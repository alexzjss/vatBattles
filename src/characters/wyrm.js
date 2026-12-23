// The Black Dragon. For now it borrows the body of Charlie (dragon.js) in black, larger, without a saddle: enough to be seen in the sky and to answer a call. Its own shape and its fight come with the second part of the battle.
import * as THREE from 'three'; import { Dragon, REST } from './dragon.js'; import { V, damp, dampAngle, lerp } from '../core/math.js';
const PAINT = { '#efedf2': '#1d1a26', '#d5d1dc': '#14121b', '#262329': '#4a0f1a', '#3a353d': '#2c0a12', '#d19a3a': '#6f7488', '#a8752a': '#4d5164', '#8f8894': '#5a1220', '#c4bfcb': '#3a0c17', '#ff4a2a': '#d8101e' };
const D2R = Math.PI / 180;
export class Wyrm extends Dragon {
  constructor(parent, size = 1.9, paint = PAINT) {
    super(parent); this.root.scale.multiplyScalar(size); this.seat.visible = false; this.u.uOut.value = .02; const map = Object.entries(paint).map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)]), done = new Set();
    this.group.traverse(o => { const g = o.geometry; if (!g || done.has(g)) return; done.add(g); const c = g.attributes.aColor; if (!c) return; for (let i = 0; i < c.count; i++) { const x = c.getX(i), y = c.getY(i), z = c.getZ(i); let b = null, d = .02; for (const [f, t] of map) { const e = Math.abs(f.r - x) + Math.abs(f.g - y) + Math.abs(f.b - z); if (e < d) { d = e; b = t; } } if (b) c.setXYZ(i, b.r, b.g, b.b); } c.needsUpdate = true; }); this.group.visible = false;
  }
  /** where a rider belongs: up = how far above the saddle his feet are */
  perch(up) { this.seat.updateWorldMatrix(true, false); const e = this.seat.matrixWorld.elements, u = V(0, 1, 0).applyEuler(this.root.rotation); return this.seat.localToWorld(V(0, .40, -.08)).addScaledVector(u, up); }
  /** pose: any of REST. barrel: degrees of a roll, laid over everything at once. k: how fast it takes the pose, beat: wing beats per second (radians) */
  fly(dt, pos, yaw, pose = {}, k = 5, beat = 4.6) {
    this.t += dt; this.ph += dt * beat; this.u.uFlash.value *= Math.exp(-9 * dt); const e = this.snap ? 1 : 1 - Math.exp(-k * dt); this.pos.copy(pos); this.yaw = this.snap ? yaw : dampAngle(this.yaw, yaw, k * 1.6, dt); for (const n in REST) this.p[n] = lerp(this.p[n], pose[n] ?? REST[n], e); this.snap = false;
    this.group.position.copy(this.pos); this.group.position.y += this.p.y; this.lean = [this.p.pitch, this.p.roll + (pose.barrel || 0)]; this.root.rotation.set(this.lean[0] * D2R, this.yaw + this.p.spin * D2R, this.lean[1] * D2R, 'YXZ'); this.solve(dt); this.glow = damp(this.glow || 0, 0, 3, dt); { const q = this.glow + (this.ember || 0); this.u.uAura.value.setRGB(1.1 * q, .06 * q, .10 * q); } this.group.updateMatrixWorld(true);
  }
}
