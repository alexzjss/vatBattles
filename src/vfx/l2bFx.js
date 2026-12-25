// Effects of the cast of Leva 2: the threads Harry throws from his wrists, and the blue knight who is gone in a stroke of lightning.
// Nothing bends the picture. Harry's threads are a mesh of their own; the knight's bolts use the game's lightning (vfx/real.js, on g.fx).
import * as THREE from 'three'; import { LIT_ADD } from '../render/cel.js'; import { FAISCA } from './real.js'; import { V, rand } from '../core/math.js';

/** up to n taut threads. set(i, from, to, k): k 0..1 how far it has flown, 0 hides it. A dark core of blood with a pale sheen; call update(dt) */
export class Threads {
  constructor(scene, n = 4) {
    const geo = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, .5, 0);
    this.lines = Array.from({ length: n }, () => [['#7a1018', .0065], ['#d8c8cc', .0022]].map(([c, r]) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, ...LIT_ADD, transparent: true, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.userData.r = r; scene.add(m); return m; }));
    this.geo = geo; this.t = 0;
  }
  set(i, from, to, k = 1) {
    const d = V().subVectors(to, from), L = d.length() * k;
    for (const m of this.lines[i] || []) { m.visible = k > .01 && L > .01; if (!m.visible) continue; m.position.copy(from); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.set(m.userData.r, L, m.userData.r); }
  }
  update(dt) { this.t += dt; const a = .75 + .25 * Math.sin(this.t * 40); for (const l of this.lines) l[1].material.opacity = a; }
  dispose() { for (const l of this.lines) for (const m of l) { m.removeFromParent(); m.material.dispose(); } this.geo.dispose(); }
}

/** the knight goes (or, with appear: true, comes) in lightning: bolts from above, a pool of blue light, and at .12 s he is no longer there.
 *  fx: the game's VFX (g.fx). update(dt) until done */
export class BoltStep {
  constructor(fx, fig, { appear = false, height = 9 } = {}) {
    this.fx = fx; this.fig = fig; this.appear = appear; this.t = 0; this.done = false; this.turned = false;
    const at = fig.rig.pos.clone(), top = at.clone().add(V(rand(-1.5, 1.5), height, rand(-1.5, 1.5))), pal = FAISCA.raio;
    fx.relampago(top, at.clone().add(V(0, .1, 0)), .20, .30, { ...pal, branch: 3 });
    for (let i = 0; i < 3; i++) { const a = rand(6.28), y = rand(.3, 1.7); fx.relampago(at.clone().add(V(Math.sin(a) * .5, y, Math.cos(a) * .5)), at.clone().add(V(-Math.sin(a) * .4, rand(.2, 1.9), -Math.cos(a) * .4)), .06, .22, { ...pal, branch: 1, wait: i * .03 }); }
    fx.chao(at.clone().add(V(0, .03, 0)), pal.halo, 2.4, .45, .7); fx.clareia(at.clone().add(V(0, 1.2, 0)), pal.halo, 5, .35, 7);
  }
  update(dt) {
    this.t += dt;
    if (!this.turned && this.t >= .12) { this.turned = true; this.fig.group.visible = this.appear; }
    if (this.t > .6) this.done = true;
  }
}
