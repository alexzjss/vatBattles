// Kaiser's power: red fire. Lines of light climb from his wrist to his elbow and embers come off the fist. The model is an ordinary one (fighters/kaiser), so this is only lit when he uses it.
//   const e = new Ember(game); e.on(fig); e.step(dt) every frame it is drawn; e.off()
import * as THREE from 'three';
import { V, rand } from '../core/math.js'; import { celEnv, prep } from '../render/cel.js';
/** three crooked strands round a forearm one unit long, wrist at 0 */
function strands() {
  const out = [];
  for (let k = 0; k < 3; k++) { const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = k * 2.09 + t * 2.4 + (i % 2 ? .35 : -.2), r = .034 + .014 * t; return V(Math.cos(a) * r, t * .92, Math.sin(a) * r); }); out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .2), 30, .0042, 5)); }
  return out.map(g => prep(g.toNonIndexed(), '#ff2410', 7));
}
export class Ember {
  constructor(g) { this.g = g; const mat = celEnv(); this.lines = ['R', 'L'].map(side => { const group = new THREE.Group(); for (const geo of strands()) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; group.add(m); } group.visible = false; g.scene.add(group); return { side, group }; }); this.fig = null; }
  on(fig) { this.fig = fig; }
  off() { this.fig = null; for (const l of this.lines) l.group.visible = false; }
  step(dt) {
    const fig = this.fig; if (!fig) return; const rig = fig.rig, f = this.g.fx;
    for (const { side, group } of this.lines) {
      const wrist = rig.world('ha' + side), elbow = rig.world('fo' + side), d = elbow.sub(wrist); group.visible = fig.group.visible; group.position.copy(wrist); group.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); group.scale.set(1, d.length(), 1);
      if (group.visible && Math.random() < dt * (side === 'R' ? 55 : 20)) f.sparks(wrist, Math.random() < .3 ? '#ffb080' : '#ff2a1a', 2, 1.6, { dir: V(0, 1, 0), life: rand(.3, .55), s: .06, g: -3 });
    }
  }
}
