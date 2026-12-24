// Dankiban's four tentacles: iron chains that leave the plates on his back (forge/fighters/dankiban.js) and move on their own.
// Not wired into any battle yet. Use: const T = new Tentacles(scene, figure); every frame, after figure.update(), T.step(dt).
import { Chain } from '../world/chain.js';
import { V, clamp } from '../core/math.js';

/** root on the rest pose of the chest; where the idle arch goes, in metres from the root: [out to his side, up, forward] half way and at the tip */
const ARMS = [
  { at: [.115, 1.375, -.165], mid: [.62, .66, -.34], end: [1.06, .34, .30] }, { at: [-.115, 1.375, -.165], mid: [-.62, .66, -.34], end: [-1.06, .34, .30] },
  { at: [.095, 1.205, -.160], mid: [.62, -.32, -.52], end: [1.02, -1.06, -.06] }, { at: [-.095, 1.205, -.160], mid: [-.62, -.32, -.52], end: [-1.02, -1.06, -.06] },
];
const R = V(), S = V(), F = V(), H = V(), E = V();

export class Tentacles {
  /** parent: the scene; fig: the Fighter that wears them */
  constructor(parent, fig, { links = 15, size = .30, spread = 1 } = {}) {
    this.fig = fig; this.t = 0; this.spread = spread;
    this.arms = ARMS.map((a, i) => ({ ...a, i, rest: V(...a.at), root: V(), chain: new Chain(parent, links, '#ff5a2a', size), lashT: 0, dur: 0, aim: V(), on: true }));
    this.length = links * this.arms[0].chain.pitch;
  }
  /** arm i strikes at a world point: the tip flies there and comes back in `dur` seconds (the middle of it is the hit) */
  lash(i, point, dur = .7) { const a = this.arms[i]; if (!a.on) return; a.aim.copy(point); a.dur = a.lashT = dur; }
  /** the tip of arm i, for the hit test */
  tip(i, out = V()) { const c = this.arms[i].chain; return out.copy(c.p[c.n]); }
  /** lightning cuts an arm off (false) or it grows back (true) */
  set(i, on) { const a = this.arms[i]; a.on = on; a.chain.visible = on; a.chain.ready = false; a.lashT = 0; }
  step(dt) {
    this.t += dt; const rig = this.fig.rig, s = rig.scale * this.spread;
    rig.carry('chest', E.set(0, 1.3, 0), H); F.copy(rig.carry('chest', E.set(0, 1.3, .3), S)).sub(H).setY(0).normalize(); R.set(F.z, 0, -F.x); // F: where his chest faces, R: his left
    for (const a of this.arms) {
      if (!a.on) continue;
      rig.carry('chest', a.rest, a.root); const lash = a.lashT > 0 ? Math.sin(Math.PI * clamp(1 - a.lashT / a.dur)) : 0; a.lashT = Math.max(0, a.lashT - dt);
      const w = this.t * 1.3 + a.i * 1.7;
      // the idle arch is a curve from the plate through `mid` to `end`; the links hang near it and never fold on themselves
      a.chain.step(dt, a.root, null, {
        length: this.length * (1 + .25 * lash), floor: .06, g: 4, sway: lash > 0 ? .12 + .35 * lash : .16,
        pose: (k, out) => {
          const u = 2 * k * (1 - k) * 2, v = k * k, sway = Math.sin(w + k * 3) * .07 * k;
          out.copy(a.root).addScaledVector(R, (a.mid[0] * u + a.end[0] * v) * s + sway).addScaledVector(F, (a.mid[2] * u + a.end[2] * v) * s);
          out.y += (a.mid[1] * u + a.end[1] * v) * s + Math.sin(w * .8 + k * 4) * .06 * k;
          if (lash > 0) out.lerp(E.lerpVectors(a.root, a.aim, k), lash * clamp(k * 1.4));
        },
      });
    }
  }
  dispose() { for (const a of this.arms) { a.chain.m.removeFromParent(); a.chain.g.removeFromParent(); a.chain.g.material.dispose(); } }
}
