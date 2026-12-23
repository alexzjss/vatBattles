// The people of the city. They cower where they are held, run for a door when they are let go, and one blow is enough to lose them.
import * as THREE from 'three'; import { V, clamp, rand, turnTo } from '../core/math.js'; import { Animator } from '../anim/pose.js'; import { CS, folkClips } from '../anim/guardClips.js';
/** flat colours of each model, by piece, and what the others wear instead */
const DYE = { citizen: { coat: '#5d6b62', legs: '#4a4652', shirt: '#d9d2c4', hat: '#6a5a4a', hair: '#3b2a22' }, citizena: { coat: '#8a5a52', dress: '#4a4652', scarf: '#d9d2c4', hair: '#5a3524' } };
export const LOOKS = [['citizen', {}], ['citizena', {}], ['citizen', { coat: '#7a5a3c', legs: '#3c4452', hat: '#3c3a40', hair: '#8a8580' }], ['citizena', { coat: '#4f6680', dress: '#6a4a40', scarf: '#b8485a', hair: '#2a2024' }], ['citizen', { coat: '#46546e', legs: '#5a4c40', shirt: '#b9c2c8', hat: '#7a6a50', hair: '#6a3a22' }], ['citizena', { coat: '#7d7a4e', dress: '#3e4650', scarf: '#8fa6b8', hair: '#8a5a30' }]];
function dyed(D, id, look) {
  const from = Object.entries(DYE[id]).filter(([k]) => look[k]).map(([k, c]) => [new THREE.Color(c), new THREE.Color(look[k])]); if (!from.length) return D; const g = D.parts.body.geo, a = g.attributes.aColor, n = a.count, o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const r = a.getX(i), q = a.getY(i), b = a.getZ(i); o.set([r, q, b], i * 3); for (const [c, to] of from) if (Math.abs(c.r - r) + Math.abs(c.g - q) + Math.abs(c.b - b) < .012) { o.set([to.r, to.g, to.b], i * 3); break; } }
  const geo = new THREE.BufferGeometry(); for (const k in g.attributes) geo.setAttribute(k, g.attributes[k]); geo.setAttribute('aColor', new THREE.BufferAttribute(o, 3)); geo.setIndex(g.index); return { ...D, parts: { ...D.parts, body: { ...D.parts.body, geo } } };
}
export class Citizen {
  constructor(g, [id, look]) { const f = g.figs[id]; this.g = g; this.fig = new f.constructor(dyed(f.D, id, look)); g.scene.add(this.fig.group); this.rig = this.fig.rig; this.an = new Animator(CS, { freq: 2.1, stride: .38, lean: 16 }); this.pos = V(); this.vel = V(); this.k = rand(.92, 1.08); this.lag = Math.random() * .03; }
  place(p, yaw) { this.pos.copy(p); this.yaw = yaw; this.vel.set(0, 0, 0); this.path = null; this.away = false; this.lost = false; this.fig.u.uDissolve.value = 0; this.do(Math.random() < .5 ? 'cower' : 'huddle'); this.an.t = rand(1); this.fig.group.visible = true; }
  do(st) { this.st = st; this.t = 0; /* stand: just there, at ease */ folkClips[st] ? this.an.play(folkClips[st], { rate: this.k }) : this.an.stop(.18); this.fig.u.uFace.value = st === 'run' ? 1 : st === 'huddle' ? 0 : 2; }
  /** held where they are: these are the ones a guard may go after */
  get held() { return this.st === 'cower' || this.st === 'huddle' || this.st === 'plead'; }
  flee(path) { if (this.lost || this.st === 'run') return; this.path = path.map(p => p.clone()); this.do('run'); }
  fall(from) { this.lost = true; this.path = null; this.do('fall'); const d = this.pos.clone().sub(from).setY(0).normalize(); this.yaw = Math.atan2(-d.x, -d.z); this.vel.copy(d).multiplyScalar(5); }
  step(dt) {
    this.t += dt; if (this.st === 'run' && this.t > .25) { const q = this.path[0], dx = q.x - this.pos.x, dz = q.z - this.pos.z, d = Math.hypot(dx, dz); this.vel.lerp(V(dx / d, 0, dz / d).multiplyScalar(5.0 * this.k), 1 - Math.exp(-6 * dt)); this.yaw = turnTo(this.yaw, Math.atan2(this.vel.x, this.vel.z), 9 * dt); if (d < .5) { this.path.shift(); if (!this.path.length) { this.away = true; this.st = 'safe'; this.fig.group.visible = false; this.vel.set(0, 0, 0); } } } else this.vel.multiplyScalar(Math.exp(-6 * dt)); this.pos.addScaledVector(this.vel, dt);
  }
  /** drawn at half the rate: nobody looks at them that closely, and there are many */
  render(dt) { if (this.away) { this.fig.group.visible = false; return; } this.fig.group.visible = true; this.lag += dt; if (this.lag < .03) return; const h = Math.min(this.lag, .06); this.lag = 0; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), v = this.vel; this.rig.pos.copy(this.pos); this.rig.yaw = this.yaw; this.fig.act = false; this.fig.rdt = h; this.fig.update(h, this.an.update(h, v.x * c - v.z * s, v.x * s + v.z * c, 5)); if (this.lost) this.fig.u.uDissolve.value = clamp((this.t - 3.5) / 2); }
}
