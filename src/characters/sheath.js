// A scabbard is a body of its own: it hangs in the sash, swings with its weight, and legs, hips, arms, the drawn blade and the floor push it aside.
// Its own space is the sword's: +y runs from the mouth to the tip, so a sheathed blade and its scabbard share one matrix.
import * as THREE from 'three'; import { V, clamp } from '../core/math.js'; import { near } from './body.js';
const BY = ['pelvis', 'belly', 'thighL', 'thighR', 'shinL', 'shinR'], sm = x => x * x * (3 - 2 * x), Q = () => new THREE.Quaternion();
/** where it hangs in the sash (from the middle of the hips) and which way it points at rest: back, down, a little outwards */
const AT = V(.212, .075, .045), REST = V(.13, -.46, -.88).normalize(), UP = V(0, 1, 0);
export class Sheath {
  constructor(rig, { y0, y1, r, belt }) { Object.assign(this, { rig, y0, y1, r, belt }); this.o = V(); this.d = REST.clone(); this.dh = REST.clone(); this.e = V(0, 1, 0); this.A = V(); this.a = V(); this.b = V(); this.m = new THREE.Matrix4(); this.q = Q(); this.tip = V(); this.old = V(); this.push = V(); this.fit = 0; this.hold = 0; this.N = { n: V(), d: 0, s: 0, t: 0 }; this.i = new THREE.Matrix4(); }
  /** where a hand takes it, just under the mouth; valid as soon as the hips are placed */
  handle(out) { const { rig } = this, h = rig.q[0]; this.A.copy(AT).applyQuaternion(h).add(rig.p[0]); return out.copy(this.dh).applyQuaternion(h).multiplyScalar(this.y0 + .075 - this.belt).add(this.A).add(this.push); }
  solve(dt, armed) {
    const { rig, A, d, N, belt, y0, y1, r, tip, old } = this, h = rig.q[0], root = rig.root, S = rig.scale, live = dt > 0 && this.on, L = y1 - belt, D = REST.clone().applyQuaternion(h); D.y += (REST.y - D.y) * .55; D.normalize(); this.i.copy(root).invert(); A.copy(AT).applyQuaternion(h).add(rig.p[0]); this.push.multiplyScalar(live ? Math.exp(-12 * dt) : 0); A.add(this.push);
    const want = V().copy(A).addScaledVector(D, L).applyMatrix4(root);
    if (!live || tip.distanceTo(want) > 1.6 * S) { tip.copy(want); old.copy(want); } else { const v = V().subVectors(tip, old).multiplyScalar(Math.exp(-7 * dt)).clampLength(0, .14); old.copy(tip); tip.add(v).addScaledVector(want.sub(tip), Math.min(.6, 190 * dt * dt)); }
    d.copy(tip).applyMatrix4(this.i).sub(A).normalize(); const a = d.angleTo(D), most = .95; if (a > most) d.copy(D).applyQuaternion(Q().slerp(Q().setFromUnitVectors(D, d), most / a));
    // sheathed: the scabbard goes where the blade in it goes
    const W = rig.weapon, m0 = V().copy(A).addScaledVector(D, y0 - belt), mw = V().copy(W.p).addScaledVector(W.dir, y0), f = armed ? sm(clamp((.30 - mw.distanceTo(m0)) / .10)) * clamp((W.dir.dot(D) - .35) / .25) : 0; this.fit = live ? this.fit + clamp(f - this.fit, -24 * dt, 9 * dt) : f;
    const caps = BY.map(n => [rig.vol[n].a, rig.vol[n].b, rig.vol[n].r]), arm = s => { const v = rig.vol['fore' + s], P = V().copy(rig['palm' + s]).applyQuaternion(rig.q[rig.hand[s]]).add(v.b); caps.push([v.a, v.b, v.r]); caps.push([P, P, .036]); }; if (this.fit < .5) arm('R'); if (this.hold < .4 && this.fit < .5) arm('L'); if (armed && this.fit < .2 && rig.body.weapon) caps.push([rig.wa, rig.wb, rig.body.weapon.r]);
    if (this.fit > .001) { A.lerp(V().copy(W.p).addScaledVector(W.dir, belt), this.fit); d.lerp(W.dir, this.fit).normalize(); }
    const P = V(), T = V(), y = V(), shove = (n, deep, at) => { const lever = at - belt, k = 1 + lever * lever * 14; if (this.push.length() < .07) { this.push.addScaledVector(n, deep / k); A.addScaledVector(n, deep / k); } y.copy(n).addScaledVector(d, -n.dot(d)); if (Math.abs(lever) > .05) d.addScaledVector(y, clamp(deep * lever * 14 / k, -.5, .5)).normalize(); };
    for (let it = 0; it < 7; it++) { let any = false; if (this.fit < .85) for (const [a, b, R] of caps) { P.copy(A).addScaledVector(d, y0 - belt); T.copy(A).addScaledVector(d, y1 - belt); near(P, T, a, b, N); const deep = r + R + .004 - N.d; if (deep > .001) { shove(N.n, deep, y0 + (y1 - y0) * N.s); any = true; } } T.copy(A).addScaledVector(d, L); if (T.y < .05 && d.y < 0) { shove(UP, .05 - T.y, y1); any = true; } if (!any) break; }
    tip.copy(A).addScaledVector(d, L).applyMatrix4(root); if (!live) old.copy(tip); this.on = true; this.dh.copy(d).applyQuaternion(Q().copy(h).invert());
    const O = this.o.copy(A).addScaledVector(d, -belt); this.e.set(0, 1, 0).addScaledVector(d, -d.y).normalize(); if (this.fit > .001 && this.wz) this.e.lerp(this.wz, this.fit); this.e.addScaledVector(d, -this.e.dot(d)).normalize();
    this.a.copy(O).addScaledVector(d, y0); this.b.copy(O).addScaledVector(d, y1); const M = this.m; y.crossVectors(d, this.e); M.makeBasis(y, d, this.e).setPosition(O).premultiply(root);
  }
}
