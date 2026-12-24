// Prologue A: the pieces of the cast that are not in their models. Nothing here is registered in the game yet; the battle and the chapter will call it.
import * as THREE from 'three';
import { loadFighter, Fighter } from './fighter.js';
import { Wyrm } from './wyrm.js';
import { V } from '../core/math.js';

/** Shinkai at 14: today's model, smaller. A separate Fighter, so the grown one is not touched; the cloth is measured at this size. */
export async function youngShinkai(k = .86) { const D = await loadFighter('shinkai'); return new Fighter({ ...D, x: { ...D.x, scale: D.x.scale * k } }); }

/**
 * The creature of pure energy over the Yaksha of Flames: the dragon's body (dragon.js) drawn as red light, with no ink and no saddle.
 * new FlameSpirit(scene) · show(on) · step(dt, fig) every frame while it is shown (it rears behind him) · dispose()
 */
export class FlameSpirit {
  constructor(parent, size = 1.15, color = '#e01c04') {
    this.w = new Wyrm(parent, size); this.t = 0;
    const lit = (c, opacity) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.mat = lit(color, .22); this.w.group.traverse(o => { if (!o.isMesh) return; if (o.material === this.w.ink) o.visible = false; else { o.material = this.mat; o.layers.disable(2); } });
  }
  show(on = true) { this.w.group.visible = on; this.w.snap = on; }
  step(dt, fig) {
    if (!this.w.group.visible) return; this.t += dt; const y = fig.rig.yaw, p = V().copy(fig.rig.pos).addScaledVector(V(Math.sin(y), 0, Math.cos(y)), -2.2); p.y += 2.7 + Math.sin(this.t * 1.4) * .12;
    this.mat.opacity = .20 + .05 * Math.sin(this.t * 9) * Math.sin(this.t * 5.3);
    this.w.fly(dt, p, y, { pitch: -38, flap: .45, lift: .35, legs: .6, jaw: .55, np: 8, hp: -16, tail: .2 }, 6, 3.2);
  }
  dispose() { this.w.group.removeFromParent(); this.mat.dispose(); }
}

/**
 * The being in the red mantle: there for less than two seconds, a blue outline and a blue trail, never a face.
 * const v = new Vanishing(fig); v.go(from, to) · v.step(dt) every frame, before fig.update(dt, POSES.redcloak); returns false once gone.
 */
export class Vanishing {
  constructor(fig, life = 1.7, color = '#38a8ff') { Object.assign(this, { fig, life, color, t: life, a: V(), b: V(), next: 0 }); fig.group.visible = false; }
  go(from, to = from) { this.a.copy(from); this.b.copy(to); this.t = 0; this.next = 0; this.fig.group.visible = true; this.fig.rig.pos.copy(from); }
  step(dt) {
    if (this.t >= this.life) return false; this.t += dt; const u = Math.min(1, this.t / (this.life * .45)), f = this.fig;
    f.rig.pos.lerpVectors(this.a, this.b, 1 - (1 - u) ** 3); f.power(this.color, 1);
    if ((this.next -= dt) <= 0) { this.next = u < 1 ? .05 : .18; f.ghost(this.color, u < 1 ? .35 : .25); }
    if (this.t >= this.life) { f.power(this.color, 0); f.group.visible = false; return false; }
    return true;
  }
}
