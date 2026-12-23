// The Black Dragon. For now it borrows the body of Slash (dragon.js) in black, larger, without a saddle: enough to be seen in the sky and to answer a call. Its own shape and its fight come with the second part of the battle.
import * as THREE from 'three'; import { Dragon, REST } from './dragon.js'; import { damp, dampAngle, lerp } from '../core/math.js';
const PAINT = { '#efedf2': '#1d1a26', '#d5d1dc': '#14121b', '#262329': '#4a0f1a', '#3a353d': '#2c0a12', '#d19a3a': '#6f7488', '#a8752a': '#4d5164', '#8f8894': '#5a1220', '#c4bfcb': '#3a0c17', '#ff4a2a': '#d8101e' };
const D2R = Math.PI / 180;
export class Wyrm extends Dragon {
  constructor(parent, size = 1.9) {
    super(parent); this.root.scale.multiplyScalar(size); this.seat.visible = false; this.u.uOut.value = .02; const map = Object.entries(PAINT).map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)]), done = new Set();
    this.group.traverse(o => { const g = o.geometry; if (!g || done.has(g)) return; done.add(g); const c = g.attributes.aColor; if (!c) return; for (let i = 0; i < c.count; i++) { const x = c.getX(i), y = c.getY(i), z = c.getZ(i); let b = null, d = .02; for (const [f, t] of map) { const e = Math.abs(f.r - x) + Math.abs(f.g - y) + Math.abs(f.b - z); if (e < d) { d = e; b = t; } } if (b) c.setXYZ(i, b.r, b.g, b.b); } c.needsUpdate = true; }); this.group.visible = false;
  }
  /** pose: any of REST. k: how fast it takes the pose, beat: wing beats per second (radians) */
  fly(dt, pos, yaw, pose = {}, k = 5, beat = 4.6) {
    this.t += dt; this.ph += dt * beat; const e = this.snap ? 1 : 1 - Math.exp(-k * dt); this.pos.copy(pos); this.yaw = this.snap ? yaw : dampAngle(this.yaw, yaw, k * 1.6, dt); for (const n in REST) this.p[n] = lerp(this.p[n], pose[n] ?? REST[n], e); this.snap = false;
    this.group.position.copy(this.pos); this.group.position.y += this.p.y; this.root.rotation.set(this.p.pitch * D2R, this.yaw + this.p.spin * D2R, this.p.roll * D2R, 'YXZ'); this.solve(dt); this.glow = damp(this.glow || 0, 0, 3, dt); this.u.uAura.value.setRGB(1.1 * this.glow, .06 * this.glow, .10 * this.glow); this.group.updateMatrixWorld(true);
  }
}
