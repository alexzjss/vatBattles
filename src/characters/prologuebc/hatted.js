// The bipeds of the dark forest of Battoran (Prologue C): "it seemed to wear a hat". Very tall and bent, a wide brim that hides the face, arms down past the knees.
// The brim is part of its own head, black on black; nothing under it but two weak points. Attack ids: 'reach' (one long arm sweeps), 'grab' (both close from the sides).
import { Creature, S, wind, snap } from '../hunts/creature.js'; import { leg, from, tufts, speed, state } from '../prologue/limbs.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
import * as THREE from 'three'; import { prep } from '../../render/cel.js';
const C = '#1d1c20', D = '#121115', B = '#2a2624', H_ = '#161417', H2 = '#24201e', EYE = '#b9c4a8';
/** a flat ragged sheet: fan from the first point, both sides */
const sheet = (c, pts) => { const P = []; for (let i = 1; i < pts.length - 1; i++) P.push(...pts[0], ...pts[i], ...pts[i + 1], ...pts[0], ...pts[i + 1], ...pts[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, 5); };
const rags = (c, n, r, y, len, a0 = 0, a1 = TAU, seed = 1) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, (i + .5) / n), w = (a1 - a0) / n * r * 1.25, l = len * (.65 + .5 * Math.abs(Math.sin(i * 7.3 + seed))), S_ = Math.sin(a), K = Math.cos(a), at = (u, v, out) => [S_ * (r + out) + K * u, y - v, K * (r + out) - S_ * u]; return sheet(c, [at(-w / 2, 0, 0), at(w / 2, 0, 0), at(w * .45, l * .6, .03), at(w * .15, l * .72, .045), at(0, l, .05), at(-w * .18, l * .66, .04), at(-w * .45, l * .55, .025)]); });

export class HattedThing extends Creature {
  constructor() {
    super({ out: .010 });
    const T = this.tor = this.joint(this.body);
    this.part([S.ball(C, .13, 0, 0, 0, 1.1, .9, .85), S.rod(C, [0, 0, 0], [0, .34, .03], .10, .12), S.ball(C, .19, 0, .50, .02, 1.1, 1.0, .80), S.ball(C, .14, 0, .56, -.06, 1.3, .9, .9),
      ...[-1, 1].map(s => S.ball(C, .085, s * .20, .58, 0, 1.2, .9, .95))], T);
    this.part([...rags(H2, 13, .175, .60, .62, .7, TAU - .7, 2), ...rags(D, 9, .16, .50, .80, 1.5, TAU - 1.5, 5), ...rags(B, 7, .125, .08, .42, .5, TAU - .5, 9), ...rags(D, 7, .165, .58, .70, -1.0, 1.0, 4), ...rags(H2, 5, .150, .30, .55, -.8, .8, 8), ...rags(H_, 12, .150, .64, .34, 0, TAU, 6)], T);
    const N = this.neck = this.joint(T, 0, .66, .07); this.part([S.rod(C, [0, -.05, -.02], [0, .10, .10], .060, .046)], N);
    const Hd = this.head = this.joint(N, 0, .12, .13);
    this.part([S.ball(D, .095, 0, -.01, 0, .9, 1.15, .95), S.rod(D, [0, -.06, .04], [0, -.16, .06], .050, .012), ...[-1, 1].map(s => S.ball(EYE, .0065, s * .030, .002, .090, 1, 1, 1, 7, 6))], Hd);
    // the hat: a wide, sagging, torn brim low over the face, and a tall crushed crown
    const hat = this.hat = this.joint(Hd, 0, .060, .015); hat.rotation.x = .34; const rim = 22, brim = Array.from({ length: rim }, (_, i) => { const p = a => { const k = a / rim * TAU, r = .30 + .045 * Math.sin(a * 2.7) + .02 * Math.sin(a * 5.3) - (a % rim === 7 ? .09 : 0); return [Math.sin(k) * r, -.035 - .045 * Math.max(0, Math.cos(k)) + .022 * Math.sin(k * 3 + 1), Math.cos(k) * r * 1.05]; }; return sheet(i % 7 ? H_ : H2, [[0, .025, 0], p(i), p(i + 1)]); });
    this.part([...brim, S.rod(H_, [0, 0, 0], [0, .11, -.01], .125, .105, 5, 14), S.rod(H2, [0, .10, -.01], [.02, .22, -.05], .105, .055, 5, 12), S.ball(H2, .055, .02, .22, -.05, 1, .6, 1), S.rod('#3a2c22', [0, .012, 0], [0, .038, 0], .131, .128, 5, 14)], hat);
    const limb = (l1, l2, r, hind) => leg(this, l1, l2, (a, b) => {
      this.part([S.ball(C, r * 1.5, 0, -.01, 0), S.rod(C, [0, 0, 0], [0, -l1, 0], r * 1.2, r * .8), ...(hind ? [] : rags(H2, 5, r * 1.1, -l1 * .55, l1 * .5, 0, TAU, 3))], a);
      this.part([S.ball(C, r * .95, 0, 0, 0), S.rod(C, [0, 0, 0], [0, -l2, 0], r * .8, r * .5), S.ball(D, r * .65, 0, -l2, 0)], b);
      const f = this.joint(b, 0, -l2, 0); b.userData.hand = f;
      this.part(hind ? [S.ball(D, r * 1.1, 0, 0, .06, .9, .6, 2.2), ...[-1, 1].map(i => S.cone(D, [i * r * .5, -.01, .14], [i * r * .8, -.03, .23], r * .4, 5, 4))]
        : [S.ball(D, r, 0, -.03, 0, 1, 1.4, .6), ...[-1.5, -.5, .5, 1.5].flatMap(i => [S.rod(D, [i * r * .5, -.06, 0], [i * r * 1.1, -.20, .02], r * .3, r * .2, 5, 5), S.rod(D, [i * r * 1.1, -.20, .02], [i * r * 1.2, -.31, .07], r * .2, r * .08, 5, 5)])], f);
    });
    this.arms = [1, -1].map(s => ({ s, ...limb(.62, .66, .045, false) })); this.legs = [1, -1].map(s => ({ s, ...limb(.58, .60, .058, true) }));
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].b.userData.hand; this.points.ftR = this.legs[1].b.userData.hand;
    this.point('head', Hd); this.point('neck', N); this.point('chest', T, 0, .50, .05); this.point('hips', T);
    this.cap('chest', [0, 1.25, 0], [0, 1.65, .15], .22); this.cap('head', [0, 2.02, .36], [0, 2.08, .36], .16);
    this.ph = 0; this.P = { crouch: 0, lean: 0, sweep: 0, wide: 0, close: 0, raise: 0, flat: 0, head: 0 };
  }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / 1.4), W = { crouch: Math.sin(t * 1.3) * .012, lean: 0, sweep: 0, wide: 0, close: 0, raise: 0, flat: 0, head: Math.sin(t * .45) * .22 };
    if (s.id === 'reach') { const w = wind(s.t, 1.0, .8), x = snap(s.t, 1.0, .45); W.raise = Math.max(w, x); W.sweep = x - w; W.lean = x * .3 - w * .15; }
    else if (s.id === 'grab') { const w = wind(s.t, 1.2, 1.0), x = snap(s.t, 1.2, .5); W.wide = w; W.close = x; W.raise = Math.max(w, x); W.lean = x * .45; }
    else if (s.dead) { const d = smooth(0, 1.3, s.t); Object.assign(W, { crouch: -.85 * d, lean: .95 * d, flat: d }); }
    else if (s.low) Object.assign(W, { crouch: -.5, lean: .6, flat: .6 }); else if (s.hit) Object.assign(W, { lean: -.3 });
    const P = this.P, q = 1 - Math.exp(-(s.id ? 16 : 5) * dt); for (const n in W) P[n] += (W[n] - P[n]) * q;
    this.ph += dt * (.7 + v * 2.2); const c = this.ph * 1.5;
    const T = this.tor; T.position.set(0, 1.10 + P.crouch + Math.abs(Math.sin(c)) * .045 * k, -.08); T.rotation.set(.34 + P.lean, Math.sin(c) * .09 * k + P.sweep * .5, Math.sin(t * .6) * .025);
    this.neck.rotation.x = .10 - P.lean * .5; this.head.rotation.set(-.14 - P.lean * .4 + (P.close) * -.2, P.head, Math.sin(t * .31) * .08);
    for (const L of this.arms) {
      const sh = from(T, L.s * .22, .58, .0), step = Math.cos(c + (L.s > 0 ? Math.PI : 0));
      const hand = V(L.s * (.34 + P.flat * .2), Math.max(.34, sh.y - 1.14 + Math.sin(t * .9 + L.s * 2) * .025), .10 + step * .18 * k + P.flat * .4);
      if (P.raise > .02) { const one = P.wide < .05 && P.close < .05; if (!one || L.s > 0) hand.lerp(one ? V(.30 - P.sweep * 1.05, sh.y - .25, .55 + Math.max(0, P.sweep) * .7) : V(L.s * (.95 * P.wide + .12 * P.close + .25), sh.y - .20, .25 + P.close * .95), clamp(P.raise)); }
      L.reach(sh, hand, V(L.s * 1, .1, -.8));
    }
    for (const L of this.legs) {
      const ph = c + (L.s > 0 ? 0 : Math.PI), hip = from(T, L.s * .11, -.03, 0), foot = V(L.s * (.19 + P.flat * .2), .05 + Math.max(0, Math.sin(ph)) * .20 * k, -.04 - Math.cos(ph) * .30 * k);
      L.reach(hip, foot, V(L.s * .25, .1, 1)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    }
  }
}
