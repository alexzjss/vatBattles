// The black dragon hatchling: red eyes, gold on the horns, the belly and the tail, wings still too small. Clumsy; it barks at what cannot be seen and falls asleep all at once.
// It has no attack and no death. Set `nap`, `bark` (seconds left) or `fly` (0..1 towards flight), or give a boss state with those as attack ids.
import * as THREE from 'three'; import { Creature, S } from '../hunts/creature.js'; import { leg, from, speed, state } from './limbs.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
import { prep } from '../../render/cel.js';
const C = '#1b1920', D = '#100f14', B = '#2a2730', G = '#c8972e', G2 = '#8a6420', EYE = '#ff1a10';
/** a flat sheet through the points (fan from the first), seen from both sides */
const sheet = (c, pts) => { const P = []; for (let i = 1; i < pts.length - 1; i++) P.push(...pts[0], ...pts[i], ...pts[i + 1], ...pts[0], ...pts[i + 1], ...pts[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, 5); };
export class Hatchling extends Creature {
  constructor() {
    super({ out: .006 });
    const T = this.tor = this.joint(this.body);
    this.part([S.ball(C, .17, 0, 0, .02, .95, .95, 1.2), S.ball(C, .15, 0, -.01, -.14, 1.0, .95, 1.05), ...[0, 1, 2, 3, 4].map(i => S.ball(i % 2 ? G2 : G, .075 - Math.abs(i - 2) * .006, 0, -.11 + Math.abs(i - 2) * .012, .14 - i * .075, 1.2, .55, .7, 5, 10)), ...[0, 1, 2, 3].map(i => S.cone(D, [0, .14 + (i ? .005 : 0), .08 - i * .085], [0, .215 - i * .008, .03 - i * .085], .028, 5, 4))], T);
    const N = this.neck = this.joint(T, 0, .07, .15); this.part([S.rod(C, [0, -.04, -.03], [0, .12, .08], .10, .068), S.rod(G2, [0, -.075, .03], [0, .075, .125], .045, .030), ...[0, 1].map(i => S.cone(D, [0, .02 + i * .065, -.06 + i * .045], [0, .07 + i * .065, -.13 + i * .045], .022, 5, 4))], N);
    const H = this.head = this.joint(N, 0, .15, .10);
    this.part([S.ball(C, .112, 0, .01, 0, 1.05, .95, 1.0), S.rod(C, [0, -.01, .05], [0, -.028, .17], .072, .048), S.ball(C, .048, 0, -.028, .17, 1.05, .9, .9), ...[-1, 1].flatMap(s => [
      S.ball(EYE, .027, s * .084, .025, .062, .7, 1.05, 1, 7, 12), S.ball('#1a0202', .011, s * .103, .024, .072, .5, 1.7, .8, 0, 8), S.ball('#ffd0c0', .006, s * .101, .037, .082, 1, 1, 1, 7, 6), S.rod(D, [s * .045, .082, .085], [s * .115, .072, .02], .022, .010),
      S.rod(G2, [s * .062, .085, -.035], [s * .105, .175, -.12], .030, .016), S.cone(G, [s * .105, .175, -.12], [s * .12, .215, -.21], .017, 4, 6), S.cone(D, [s * .095, .0, -.04], [s * .21, .025, -.13], .032, 5, 4), S.cone(G2, [s * .09, -.045, -.03], [s * .17, -.07, -.11], .022, 5, 4),
      S.ball(D, .010, s * .025, -.005, .208, 1, 1, 1, 0, 6), S.cone('#e8e0d0', [s * .030, -.055, .165], [s * .032, -.085, .168], .007, 5, 4)])], H);
    const J = this.jaw = this.joint(H, 0, -.062, .03); this.part([S.rod(B, [0, 0, 0], [0, -.006, .13], .044, .030), S.ball('#7a1a22', .030, 0, .014, .07, .9, .35, 2.0, 0, 8)], J);
    this.lids = [-1, 1].map(s => { const o = this.joint(H, s * .088, .027, .062); this.part([S.ball(C, .037, 0, 0, 0, .78, 1.08, 1.04, 5, 10)], o); return o; });
    this.wings = [1, -1].map(s => {
      const w = this.joint(T, s * .10, .11, .04), tip = this.joint(w, s * .17, .10, -.02);
      this.part([S.rod(C, [0, 0, 0], [s * .17, .10, -.02], .026, .018), sheet(D, [[s * .17, .10, -.02], [s * .02, 0, 0], [s * .01, -.04, -.17], [s * .13, -.02, -.20]]), S.ball(G, .018, s * .17, .10, -.02, 1, 1, 1, 4, 6)], w);
      const f = [[s * .20, .09, -.08], [s * .17, -.01, -.19], [s * .09, -.07, -.24]];
      this.part([sheet(D, [[0, 0, 0], f[0], [s * .14, .01, -.11], f[1], [s * .06, -.04, -.14], f[2], [-s * .04, -.12, -.18]]), ...f.map(p => S.rod(C, [0, 0, 0], p, .012, .004)), ...f.map(p => S.ball(G2, .008, ...p, 1, 1, 1, 4, 5)), S.cone(G, [0, 0, 0], [s * .02, .065, .02], .014, 4, 5)], tip);
      return { s, w, tip };
    });
    this.tail = []; let par = this.joint(T, 0, -.02, -.25); this.tail.push(par);
    for (let i = 0; i < 4; i++) { const r = .075 - i * .016; this.part([S.rod(C, [0, 0, 0], [0, 0, -.13], r, r - .016), S.rod(G2, [0, -r * .8, -.01], [0, -(r - .016) * .8, -.12], r * .35, r * .25), S.cone(D, [0, r * .8, -.05], [0, r + .04, -.10], .016, 5, 4), ...(i === 3 ? [S.cone(G, [0, 0, -.12], [0, .045, -.22], .032, 4, 4), S.cone(G2, [0, 0, -.11], [.055, -.01, -.18], .018, 4, 4), S.cone(G2, [0, 0, -.11], [-.055, -.01, -.18], .018, 4, 4)] : [])], par); if (i < 3) { par = this.joint(par, 0, 0, -.125); this.tail.push(par); } }
    const limb = (l1, l2, r) => leg(this, l1, l2, (a, b) => {
      this.part([S.ball(C, r * 1.6, 0, -.02, 0, .8, 1.25, 1.1), S.rod(C, [0, 0, 0], [0, -l1, 0], r * 1.3, r * .95)], a); this.part([S.rod(C, [0, 0, 0], [0, -l2, 0], r, r * .85), S.ball(G2, r * .5, 0, -.004, r * .6, 1, 1, .8, 4, 6)], b);
      const f = this.joint(b, 0, -l2, 0); b.userData.hand = f; this.part([S.ball(C, r * 1.25, 0, 0, .012, 1.1, .7, 1.35, 5, 10), ...[-1, 0, 1].map(i => S.cone(G, [i * r * .7, -.008, r * 1.4], [i * r * .85, -.024, r * 2.4], r * .28, 4, 5))], f);
    });
    this.arms = [1, -1].map(s => ({ s, ...limb(.12, .12, .034) })); this.legs = [1, -1].map(s => ({ s, ...limb(.13, .13, .044) }));
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].b.userData.hand; this.points.ftR = this.legs[1].b.userData.hand;
    this.point('head', H); this.point('chest', T); this.point('hips', T, 0, 0, -.2);
    this.cap('chest', [0, .26, -.15], [0, .30, .12], .18); this.cap('head', [0, .55, .25], [0, .55, .38], .11);
    this.nap = false; this.bark = 0; this.fly = 0; this.sit = true; this.ph = 0; this.P = { sleep: 0, sit: 1, air: 0, yap: 0 };
  }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / .5); this.bark = Math.max(0, this.bark - dt);
    const yap = this.bark > 0 || s.id === 'bark', asleep = this.nap || s.id === 'sleep' || s.low || s.dead, air = s.id === 'fly' ? 1 : this.fly, P = this.P;
    P.sleep += ((asleep ? 1 : 0) - P.sleep) * (1 - Math.exp(-(asleep ? 6 : 3) * dt)); P.air += (air - P.air) * (1 - Math.exp(-4 * dt)); P.sit += ((this.sit && k < .15 && !yap && P.air < .1 ? 1 : 0) - P.sit) * (1 - Math.exp(-6 * dt)); P.yap += ((yap ? 1 : 0) - P.yap) * (1 - Math.exp(-14 * dt));
    this.ph += dt * (v * 11 + .001); const c = this.ph, q = P.sleep, a = P.air, sit = P.sit * (1 - q), y = P.yap, pulse = y * Math.pow(Math.max(0, Math.sin(t * 11)), 4), flap = Math.sin(t * 13) * a;
    const T = this.tor; T.position.set(0, .26 - sit * .02 - q * .11 + a * (.85 - flap * .05) + Math.abs(Math.sin(c)) * .035 * k + pulse * .05 + Math.sin(t * 2.4) * .004, 0); T.rotation.set(-sit * .62 - y * .2 + pulse * .12 - a * .25 + k * Math.sin(c * 2) * .05, Math.sin(c) * .14 * k, Math.sin(c) * .16 * k * (1 - a) + q * .12);
    this.neck.rotation.set(sit * .35 - y * .25 + q * .95 - pulse * .2, q * .7, 0); this.head.rotation.set(sit * .08 - pulse * .3 + q * .1 + a * .2 + Math.sin(t * 1.1) * .04, Math.sin(t * .8) * .2 * (1 - q) * (1 - y), Math.sin(t * .5) * .14 * (1 - q) + q * .45);
    this.jaw.rotation.x = pulse * .75 + q * .03 * (1 + Math.sin(t * 2)); const blink = Math.sin(t * .9 + 1) > .992 ? 1 : 0, shut = clamp(q * 1.3 + blink); this.lids.forEach(o => { o.scale.setScalar(Math.max(.001, shut)); o.visible = shut > .05; });
    for (const { s: e, w, tip } of this.wings) { const open = Math.max(a, pulse * .5); w.rotation.set(0, e * (.55 * (1 - open)), e * (-.15 + flap * .75 + pulse * .3 + Math.sin(t * 1.7) * .04 - q * .25)); tip.rotation.set(0, e * (.7 * (1 - open)), e * (Math.sin(t * 13 - .9) * a * .55)); }
    this.tail.forEach((o, i) => o.rotation.set((i ? 0 : sit * .52 - a * .2) + (i > 1 ? .12 : 0) - (i ? 0 : q * .1), Math.sin(t * 2.3 - i * .8) * .2 * (1 - q * .9) + q * (i ? .55 : .3) + y * Math.sin(t * 15 - i) * .15, 0));
    for (const [set, hind] of [[this.arms, false], [this.legs, true]]) set.forEach((L, i) => {
      const p = c + (i + (hind ? 1 : 0)) * Math.PI, hip = from(T, L.s * (hind ? .12 : .095), hind ? -.04 : -.06, hind ? -.15 : .12);
      const foot = V(L.s * (hind ? .15 + sit * .03 + q * .06 : .11 + q * .04), .02 + Math.max(0, Math.sin(p)) * .07 * k, (hind ? -.16 + sit * .10 : .15 - sit * .02 + q * .10) - Math.cos(p) * .08 * k);
      if (a > .01) foot.lerp(V(L.s * .13, hip.y - .15, hip.z + (hind ? -.14 : .06) + Math.sin(t * 4 + i) * .02), a);
      L.reach(hip, foot, hind ? V(L.s * .5, .1, 1) : V(L.s * .3, .1, -1)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    });
  }
}
