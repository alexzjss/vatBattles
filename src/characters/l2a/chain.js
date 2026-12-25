// The loose chain of the knight of Mephisto: links hung from a hand, falling and swinging with it, dragging on the floor. Red hot at the end.
//   const c = new HandChain(scene).on(fig); c.step(dt); c.lash(point) throws the end towards a point for .4 s (the hit is the battle's); c.dispose()
import * as THREE from 'three';
import { prep, celChar, outlineChar, charUniforms } from '../../render/cel.js'; import { V } from '../../core/math.js';
const UP = V(0, 1, 0);

export class HandChain {
  constructor(scene, { hand = 'haR', n = 30, r = .030 } = {}) {
    this.hand = hand; this.r = r; this.gap = r * 1.7; const u = this.u = charUniforms(), mat = this.mat = celChar(u), ink = this.ink = outlineChar({ ...u, uOut: { value: .004 } });
    const link = col => { const g = new THREE.TorusGeometry(r, r * .28, 6, 12).toNonIndexed(); g.scale(.72, 1.25, 1); return prep(g, col, 4); };
    this.cold = link('#4a464e'); this.hot = link('#ff6a18'); this.hot.getAttribute('aMat').array.fill(7);
    this.group = new THREE.Group(); scene.add(this.group); this.links = Array.from({ length: n }, (_, i) => { const g = i > n - 5 ? this.hot : this.cold, a = new THREE.Mesh(g, mat), b = new THREE.Mesh(g, ink), o = new THREE.Group(); a.layers.enable(2); o.add(a, b); this.group.add(o); return o; });
    this.hook = new THREE.Mesh(prep(new THREE.ConeGeometry(r * 1.2, r * 5, 6).toNonIndexed(), '#ff7a1e', 7), mat); this.links[n - 1].add(this.hook); this.hook.position.y = r * 3;
    this.p = Array.from({ length: n }, () => V()); this.q = Array.from({ length: n }, () => V()); this.fresh = 1; this.aim = null; this.t = 0; this.a = V(); this.d = V(); this.tw = new THREE.Quaternion();
  }
  on(fig) { this.fig = fig; this.fresh = 1; this.group.visible = true; return this; }
  off() { this.fig = null; this.group.visible = false; }
  lash(point) { this.aim = point.clone(); this.t = .4; }
  step(dt) {
    const fig = this.fig; if (!fig) return; this.group.visible = fig.group.visible; const n = this.p.length, a = fig.rig.world(this.hand, this.a);
    if (this.fresh) { this.p.forEach((p, i) => { p.set(a.x + i * this.gap * .25, Math.max(.02, a.y - i * this.gap), a.z + i * .004); this.q[i].copy(p); }); this.fresh = 0; }
    const step = Math.min(dt, 1 / 30); this.t = Math.max(0, this.t - step);
    for (let i = 1; i < n; i++) { const p = this.p[i], v = this.d.copy(p).sub(this.q[i]).multiplyScalar(.94); this.q[i].copy(p); p.add(v); p.y -= 9.8 * step * step; if (this.t > 0 && i === n - 1) p.lerp(this.aim, .45); }
    for (let k = 0; k < 14; k++) { this.p[0].copy(a); for (let i = 1; i < n; i++) { const p = this.p[i], o = this.p[i - 1], d = this.d.copy(p).sub(o), l = d.length() || 1e-6, e = (l - this.gap) / l; if (i === 1) p.addScaledVector(d, -e); else { p.addScaledVector(d, -e * .5); o.addScaledVector(d, e * .5); } if (p.y < .02) p.y = .02; } }
    this.links.forEach((o, i) => { const p = this.p[i], next = this.p[Math.min(i + 1, n - 1)], prev = this.p[Math.max(0, i - 1)]; o.position.copy(p); this.d.copy(next).sub(prev).normalize(); o.quaternion.setFromUnitVectors(UP, this.d); if (i % 2) o.quaternion.multiply(this.tw.setFromAxisAngle(UP, Math.PI / 2)); });
  }
  dispose() { this.group.removeFromParent(); this.cold.dispose(); this.hot.dispose(); this.hook.geometry.dispose(); this.mat.dispose(); this.ink.dispose(); }
}
