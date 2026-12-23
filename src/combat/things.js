// Things that are not the boss and can still be struck: Omega's mirrors, the bells of the choir. Whoever puts one in the room also draws it and takes it away (usually a hazard of the attack that brought it).
// A thing: { p, r, y, hit(P, dmg, heavy) }. With the boss out of reach or untouchable, the hero turns to the nearest one by himself; pushing the stick towards another picks that one.
import { V, wrap, yawDir } from '../core/math.js'; import { lights } from '../vfx/vfx.js';
export class Things {
  constructor(g) { this.g = g; this.list = []; } reset() { this.list = []; }
  add(o) { this.list.push(o); return o; } drop(o) { const i = this.list.indexOf(o); if (i >= 0) this.list.splice(i, 1); }
  /** the one the hero is after, or null when it is the boss */
  goal(P) { if (!this.list.length) return null; const B = this.g.boss, F = this.list.find(o => o.first && (o.d_ = Math.hypot(o.p.x - P.pos.x, o.p.z - P.pos.z)) < 2.7 && (o.d_ < P.pos.distanceTo(B.pos) || (o.p.x - P.pos.x) * P.wish.x + (o.p.z - P.pos.z) * P.wish.z > .5 * o.d_)); if (F) return F; /* first: comes before the boss when it is the nearer one, or the one the stick points at */ if (B.hittable && P.pos.distanceTo(B.pos) - B.girth < 3.4) return null; let best = null, s = 9; const w = P.wish.lengthSq() > .1 ? P.wish.clone().normalize() : null; for (const o of this.list) { const d = Math.hypot(o.p.x - P.pos.x, o.p.z - P.pos.z); if (d > 4.6) continue; const k = d - (w ? 2.4 * ((o.p.x - P.pos.x) * w.x + (o.p.z - P.pos.z) * w.z) / (d || 1) : 0); if (k < s) { s = k; best = o; } } return best; }
  /** a blow of the hero reaches everything in front of him */
  sweep(P, dmg, heavy, range) {
    let any = 0; for (const o of [...this.list]) { const dx = o.p.x - P.pos.x, dz = o.p.z - P.pos.z, d = Math.hypot(dx, dz); if (d > range + o.r + .3 || d > .8 && Math.abs(wrap(Math.atan2(dx, dz) - P.yaw)) > 1.1) continue; any = 1; const g = this.g, f = g.fx, p = V(o.p.x, o.y ?? 1.2, o.p.z), n = yawDir(P.yaw); f.star(p, P.pal.a, heavy ? 2 : 1.3, .1); f.sparks(p, P.pal.a, heavy ? 20 : 9, 10, { dir: n, spread: .9 }); lights.flash(p, P.pal.a, 6, .2, .9); g.hitstop(heavy ? .08 : .04); g.shake(heavy ? .25 : .12, n); g.input.rumble(.5, .4, 90); o.hit(P, dmg, heavy); } return any;
  }
}
