// The creature that attacks Kenny in the streets (Prologue B): a starved biped, grey skin, legs far too long with the knee turned back, and a long bare neck.
// Its legs and its neck can be cut off (sever), as the story says. Boss states drive it; attack ids it answers: 'claw' (a double swipe), 'lunge' (it folds and springs).
import { Creature, S, wind, snap } from '../hunts/creature.js'; import { leg, from, speed, state } from '../prologue/limbs.js'; import { V, clamp, lerp, smooth } from '../../core/math.js';
const C = '#54565c', D = '#3c3e44', E = '#26272c', W = '#a8a294', BLOOD = '#3a0d12', EYE = '#e8e2a0';

export class StreetBeast extends Creature {
  constructor() {
    super({ out: .009 });
    const T = this.tor = this.joint(this.body);
    // the narrow hips and the bent back, each rib and each knot of the spine showing
    this.part([S.ball(D, .12, 0, 0, 0, 1.05, .8, .85), S.rod(C, [0, 0, 0], [0, .22, -.01], .070, .050), S.ball(C, .135, 0, .38, .02, 1.05, 1.15, .70), S.rod(C, [0, .18, -.02], [0, .42, -.04], .052, .090), S.rod(C, [-.17, .46, .02], [.17, .46, .02], .048, .048),
      ...[0, 1, 2, 3, 4].flatMap(i => [-1, 1].flatMap(s => { const y = .47 - i * .055, x = .160 - i * .012; return [S.rod(E, [s * .02, y, -.085], [s * x, y - .045, .015], .013, .011), S.rod(D, [s * x, y - .045, .015], [s * .025, y - .085, .125 - i * .006], .011, .006)]; })),
      ...[0, 1, 2, 3, 4, 5, 6].map(i => S.ball(E, .022, 0, .02 + i * .075, -.085 - Math.sin(i / 6 * Math.PI) * .03, 1, .8, 1.1, 5, 7)),
      ...[-1, 1].map(s => S.ball(C, .058, s * .17, .46, .02, 1.1, .9, .9))], T);
    const N = this.neck = this.joint(T, 0, .48, .06);
    this.neckMesh = this.joint(N);
    this.part([S.rod(C, [0, -.02, 0], [0, .15, .06], .052, .040), S.rod(C, [0, .15, .06], [0, .28, .17], .040, .038), ...[-1, 1].map(s => S.rod(D, [s * .045, -.02, .02], [s * .02, .25, .18], .012, .008)), ...[0, 1, 2].map(i => S.ball(E, .014, 0, .05 + i * .08, -.015 + i * .06, 1, 1, 1, 5, 6))], this.neckMesh);
    const H = this.head = this.joint(this.neckMesh, 0, .30, .20);
    this.part([S.ball(C, .085, 0, .01, 0, .92, .95, 1.12), S.ball(D, .05, 0, -.035, .06, 1.1, .7, 1.1),
      ...[-1, 1].flatMap(s => [S.ball(E, .028, s * .040, .018, .075, 1, .8, .6, 5, 8), S.ball(EYE, .010, s * .040, .018, .094, 1, 1, 1, 7, 8), S.cone(D, [s * .07, .02, -.02], [s * .13, .07, -.09], .022, 5, 4), ...[0, 1, 2].map(i => S.cone(W, [s * (.034 - i * .009), -.048, .092 + i * .009], [s * (.034 - i * .009), -.078, .094 + i * .009], .0055, 5, 4))])], H);
    const J = this.jaw = this.joint(H, 0, -.055, .02); this.part([S.rod(D, [0, 0, 0], [0, -.012, .10], .040, .022), ...[-1, 1].flatMap(s => [0, 1].map(i => S.cone(W, [s * (.020 - i * .008), -.004, .082 + i * .016], [s * (.020 - i * .008), .024, .084 + i * .016], .005, 5, 4)))], J);
    this.stumpN = this.joint(N); this.part([S.ball(BLOOD, .052, 0, .02, .008, 1, .6, 1)], this.stumpN); this.stumpN.visible = false;
    const limb = (l1, l2, r, hind) => leg(this, l1, l2, (a, b) => {
      this.part([S.ball(C, r * 1.5, 0, -.01, 0), S.rod(C, [0, 0, 0], [0, -l1, 0], r * 1.25, r * .7), S.ball(D, r * .95, 0, -l1, 0)], a);
      this.part([S.rod(C, [0, 0, 0], [0, -l2, 0], r * .75, r * .45), S.ball(D, r * .7, 0, -l2, 0)], b);
      const f = this.joint(b, 0, -l2, 0); b.userData.hand = f;
      this.part(hind ? [S.rod(D, [0, 0, 0], [0, -.015, .10], r * .7, r * .5), ...[-1, 0, 1].flatMap(i => [S.rod(D, [0, -.015, .08], [i * .045, -.03, .17], r * .4, r * .25), S.cone(E, [i * .045, -.03, .17], [i * .055, -.05, .215], r * .28, 5, 4)])]
        : [S.ball(D, r * .9, 0, -.02, 0, 1, 1.2, .6), ...[-1.5, -.5, .5, 1.5].flatMap(i => [S.rod(C, [i * r * .5, -.04, 0], [i * r * .9, -.14, .015], r * .26, r * .18, 5, 5), S.cone(E, [i * r * .9, -.14, .015], [i * r * 1.0, -.21, .045], r * .2, 5, 4)])], f);
    });
    this.arms = [1, -1].map(s => ({ s, ...limb(.40, .42, .034, false) }));
    // three bones to each leg: thigh forward, long shin back, and a long foot down to the toes
    this.legs = [1, -1].map(s => { const up = limb(.52, .56, .048, true), tar = this.joint(this.body); this.part([S.rod(C, [0, 0, 0], [0, -.30, .10], .030, .026), S.ball(D, .036, 0, 0, 0)], tar); const foot = this.joint(this.body); this.part([S.rod(D, [0, 0, 0], [0, -.015, .09], .028, .020), ...[-1, 0, 1].flatMap(i => [S.rod(D, [0, -.012, .07], [i * .05, -.03, .17], .015, .010), S.cone(E, [i * .05, -.03, .17], [i * .062, -.045, .22], .012, 5, 4)])], foot); up.b.userData.hand.visible = false; return { s, ...up, tar, footJ: foot, stump: null }; });
    for (const L of this.legs) { L.stump = this.joint(this.body); this.part([S.rod(C, [0, 0, 0], [0, -.14, .04], .062, .045), S.ball(BLOOD, .048, 0, -.145, .042, 1, .5, 1)], L.stump); L.stump.visible = false; }
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].footJ; this.points.ftR = this.legs[1].footJ;
    this.point('head', H); this.point('neck', N, 0, .14, .06); this.point('chest', T, 0, .34, .05); this.point('hips', T);
    this.cap('chest', [0, 1.20, .02], [0, 1.45, .14], .20); this.cap('head', [0, 1.90, .38], [0, 1.90, .46], .11);
    this.cut = {}; this.ph = 0; this.P = { crouch: 0, lean: 0, jaw: .1, swipeL: 0, swipeR: 0, raise: 0, fwd: 0, flat: 0, head: 0 };
  }
  /** what: 'legL' | 'legR' | 'neck'. The piece is hidden and a stump shows; returns where the cut is, in the world (for blood and for a falling copy) */
  sever(what) {
    this.cut[what] = true; const at = this.at(what === 'neck' ? 'neck' : what === 'legL' ? 'ftL' : 'ftR');
    if (what === 'neck') { this.neckMesh.visible = false; this.stumpN.visible = true; } else { const L = this.legs[what === 'legL' ? 0 : 1]; for (const o of [L.a, L.b, L.tar, L.footJ]) o.visible = false; L.stump.visible = true; }
    return at;
  }
  heal() { this.cut = {}; this.neckMesh.visible = true; this.stumpN.visible = false; for (const L of this.legs) { for (const o of [L.a, L.b, L.tar, L.footJ]) o.visible = true; L.stump.visible = false; } }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / 1.6), W_ = { crouch: Math.sin(t * 2.1) * .012, lean: 0, jaw: .08 + .08 * Math.max(0, Math.sin(t * 1.3)), swipeL: 0, swipeR: 0, raise: 0, fwd: 0, flat: 0, head: Math.sin(t * .8) * .3 };
    if (s.id === 'claw') { for (const [h, key] of [[.6, 'swipeL'], [1.1, 'swipeR']]) { const w = wind(s.t, h, .45), x = snap(s.t, h, .3); W_[key] = x - w * .6; W_.raise = Math.max(W_.raise, w, x); W_.jaw += x * .8; W_.fwd += x * .2; } }
    else if (s.id === 'lunge') { const w = wind(s.t, .9, .7), x = snap(s.t, .9, .4); W_.crouch = -.34 * w; W_.lean = .45 * w + .2 * x; W_.fwd = x * .55; W_.raise = x; W_.swipeL = W_.swipeR = x * .8; W_.jaw = w * .3 + x; }
    else if (s.dead) { const d = smooth(0, 1, s.t); Object.assign(W_, { crouch: -.90 * d, lean: 1.0 * d, flat: d, jaw: .6, head: .4 }); }
    else if (s.low) Object.assign(W_, { crouch: -.55, lean: .7, flat: .5, jaw: .4 }); else if (s.hit) Object.assign(W_, { lean: -.35, jaw: .9 });
    const lame = (this.cut.legL ? 1 : 0) + (this.cut.legR ? 1 : 0); if (lame) { W_.crouch = lame > 1 ? -.92 : -.55; W_.lean += lame > 1 ? .9 : .55; W_.flat = Math.max(W_.flat, .5); }
    const P = this.P, q = 1 - Math.exp(-(s.id ? 18 : 7) * dt); for (const n in W_) P[n] += (W_[n] - P[n]) * q;
    this.ph += dt * (1 + v * 3.2); const c = this.ph * 1.6;
    const T = this.tor; T.position.set(0, 1.12 + P.crouch + Math.abs(Math.sin(c)) * .05 * k, -.08 + P.fwd); T.rotation.set(.46 + P.lean + k * .1, Math.sin(c) * .10 * k, (this.cut.legL ? -.22 : 0) + (this.cut.legR ? .22 : 0));
    this.neck.rotation.set(-.10 - P.lean * .6, P.head * .4, 0); this.head.rotation.set(-.28 - P.lean * .35, P.head, Math.sin(t * 2.9) * .1 + (Math.sin(t * .7) > .97 ? .5 : 0)); this.jaw.rotation.x = P.jaw * .6;
    for (const L of this.arms) {
      const step = Math.cos(c + (L.s > 0 ? Math.PI : 0)), sw = L.s > 0 ? P.swipeL : P.swipeR, sh = from(T, L.s * .19, .45, .02);
      const hand = V(L.s * (.33 + P.flat * .15), Math.max(.24, sh.y - .72 + Math.sin(t * 1.9 + L.s) * .02), .16 + P.fwd + step * .24 * k + P.flat * .35);
      if (P.raise > .02) hand.lerp(V(L.s * (.55 - Math.max(0, sw) * .7 + Math.max(0, -sw) * .2), sh.y + .12 - Math.max(0, sw) * .45, .2 + P.fwd + Math.max(0, sw) * .75), clamp(P.raise));
      L.reach(sh, hand, V(L.s * .8, .1, -1));
    }
    for (const L of this.legs) {
      const n = L.s > 0 ? 'legL' : 'legR', step = Math.cos(c + (L.s > 0 ? 0 : Math.PI)), up = Math.max(0, Math.sin(c + (L.s > 0 ? 0 : Math.PI))) * .24 * k, hip = from(T, L.s * .095, -.02, 0);
      const toe = V(L.s * (.20 + P.flat * .15), .06 + up, -.02 - step * .34 * k + P.fwd * .5), hock = V(toe.x, Math.min(toe.y + .30 - P.flat * .18, hip.y - .1), toe.z - .10 - P.flat * .1);
      L.reach(hip, hock, V(L.s * .25, .1, 1)); L.tar.position.copy(L.foot); L.tar.quaternion.setFromUnitVectors(V(0, -.30, .10).normalize(), toe.clone().sub(L.foot).normalize()); L.tar.scale.y = clamp(toe.distanceTo(L.foot) / .316, .7, 1.25); L.footJ.position.copy(toe);
      if (this.cut[n]) { L.stump.position.copy(hip); }
    }
  }
}
