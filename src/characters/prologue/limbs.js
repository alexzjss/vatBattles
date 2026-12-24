// What the four-legged bodies of Prologue A share: legs that reach for a spot on the floor, and reading what the boss is doing.
import * as THREE from 'three'; import { S } from '../hunts/creature.js'; import { V, clamp } from '../../core/math.js';
const DOWN = V(0, -1, 0);
/** a leg of two bones hung in `f.body`: `make(upper, lower)` fills them along -y. reach(hip, foot, pole) bends it, all in the body's space; the knee goes towards `pole` */
export function leg(f, l1, l2, make) {
  const a = f.joint(f.body), b = f.joint(f.body); make(a, b);
  const d = V(), k = V(), e = V(), P = V();
  return {
    a, b, foot: V(),
    reach(hip, foot, pole) {
      d.subVectors(foot, hip); const L = clamp(d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); d.normalize();
      const c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = Math.sqrt(1 - c * c); P.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
      k.copy(hip).addScaledVector(d, c * l1).addScaledVector(P, s * l1); e.copy(hip).addScaledVector(d, L); this.foot.copy(e);
      a.position.copy(hip); a.quaternion.setFromUnitVectors(DOWN, d.subVectors(k, hip).normalize()); b.position.copy(k); b.quaternion.setFromUnitVectors(DOWN, d.subVectors(e, k).normalize());
    },
  };
}
/** where a point of a joint hung straight in the body lies, in the body's space */
export const from = (joint, x, y, z, o = V()) => { joint.updateMatrix(); return o.set(x, y, z).applyMatrix4(joint.matrix); };
/** tufts of fur: cones from a base towards a tip. list: [[base, tip, radius]] */
export const tufts = (color, list, n = 4) => list.map(([a, b, r]) => S.cone(color, a, b, r, 5, n));
/** metres per second the body is being moved at, smoothed: the gait follows it without being told */
export function speed(f, dt) { const p = f.rig.pos, q = f.was ||= p.clone(); const v = dt > 0 ? Math.min(12, Math.hypot(p.x - q.x, p.z - q.z) / dt) : 0; q.copy(p); f.v = (f.v || 0) + ((f.walk ?? v) - (f.v || 0)) * (1 - Math.exp(-10 * Math.max(dt, 0))); return f.v; }
const DEAD = new Set(['dying', 'exec', 'execDown']), FLOORED = new Set(['broken', 'kneel', 'down', 'yield']), HIT = new Set(['recoil', 'stagger', 'crumple']);
/** what the boss is doing, in few words: the attack and its clock, or dead, floored or hit */
export const state = B => !B ? {} : B.st === 'attack' ? { id: B.aid, t: B.at } : DEAD.has(B.st) || B.st === 'die' ? { dead: true, t: B.t } : FLOORED.has(B.st) ? { low: true, t: B.t } : HIT.has(B.st) ? { hit: true, t: B.t } : {};
