// The two wolves of Prologue A. NightWolf: the Nightslasher's third shape, a starved thing with limbs too long and a black mane, that crawls and limps.
// VoidWolf: a black wolf with green energy in it, very fast, that sniffs out a trail and spits spheres from its jaws.
import { Creature, S, wind, snap } from '../hunts/creature.js'; import { leg, from, tufts, speed, state } from './limbs.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
const approach = (P, W, k) => { for (const n in W) P[n] += (W[n] - P[n]) * k; return P; };

export class NightWolf extends Creature {
  constructor() {
    super({ out: .010 }); const c = '#1d1a24', d = '#121018', m = '#08070c', claw = '#8d8798', rib = '#35303f';
    const T = this.tor = this.joint(this.body), H = this.chestJ = this.joint(this.body);
    // hips: small and sharp
    this.part([S.ball(c, .15, 0, 0, 0, 1.05, .85, 1.1), S.rod(c, [0, 0, 0], [0, .02, .34], .11, .085), ...[0, 1, 2].map(i => S.ball(rib, .03, 0, .09 + i * .01, .08 + i * .11, 1, 1, 1.4, 5, 7))], T);
    // chest: deep, ribs standing out, the mane falling over it
    const ribs = [0, 1, 2, 3, 4].flatMap(i => [-1, 1].map(s => S.rod(rib, [s * .03, .17 - i * .012, -.20 + i * .085], [s * (.19 - Math.abs(i - 2) * .012), -.05, -.17 + i * .085], .018, .008)));
    const mane = []; for (let i = 0; i < 56; i++) { const a = (i * 2.39996) % TAU, u = (i % 14) / 14, x = Math.cos(a) * .17 * (1 - u * .4), z = -.15 + u * .42, y = .13 + Math.abs(Math.sin(a)) * .05; mane.push([[x, y, z], [x * 1.7, y + .10 + (i % 5) * .025 - Math.abs(x) * .6, z - .24 - (i % 3) * .05], .035]); }
    this.part([S.ball(c, .21, 0, 0, 0, .92, 1.05, 1.25), S.rod(c, [0, 0, -.30], [0, .02, -.05], .09, .17), ...ribs, ...tufts(m, mane)], H);
    const N = this.neck = this.joint(H, 0, .08, .24); this.part([S.rod(c, [0, 0, -.04], [0, .02, .22], .09, .065), ...tufts(m, Array.from({ length: 14 }, (_, i) => { const x = ((i % 5) - 2) * .04, z = (i % 3) * .07; return [[x, .05, z], [x * 2.4, .16 + (i % 4) * .03, z - .24], .032]; }))], N);
    const Hd = this.head = this.joint(N, 0, .03, .24);
    this.part([S.ball(c, .11, 0, .01, 0, .95, .9, 1.05), S.rod(c, [0, -.005, .05], [0, -.035, .27], .062, .030), S.ball(d, .032, 0, -.028, .27), S.ball('#ff2a20', .018, .052, .028, .082, 1.3, .6, .8, 7, 8), S.ball('#ff2a20', .018, -.052, .028, .082, 1.3, .6, .8, 7, 8),
      ...[-1, 1].flatMap(s => [S.cone(d, [s * .07, .06, -.02], [s * .15, .28, -.14], .036, 5, 5), S.rod(d, [s * .045, .065, .03], [s * .075, .06, .11], .022, .008), ...[0, 1, 2, 3].map(i => S.cone('#d8d0c0', [s * (.040 - i * .004), -.055 - i * .005, .10 + i * .045], [s * (.043 - i * .004), -.105 - i * .002, .105 + i * .045], .008, 5, 4))]),
      ...tufts(m, [-3, -2, -1, 0, 1, 2, 3].map(i => [[i * .025, .085, -.02], [i * .075, .16 - Math.abs(i) * .03, -.34], .040]))], Hd);
    const J = this.jaw = this.joint(Hd, 0, -.06, .03); this.part([S.rod(d, [0, 0, 0], [0, -.015, .21], .038, .018), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => S.cone('#d8d0c0', [s * (.026 - i * .003), 0, .08 + i * .05], [s * (.028 - i * .003), .045, .085 + i * .05], .007, 5, 4)))], J);
    // the long limbs: thin, knotted at the joints, ending in hooked claws
    const limb = (l1, l2, r, hand) => leg(this, l1, l2, (a, b) => {
      this.part([S.ball(c, r * 1.5, 0, 0, 0), S.rod(c, [0, 0, 0], [0, -l1, 0], r * 1.2, r * .65), S.ball(d, r * .95, 0, -l1, 0), ...tufts(m, [[[0, -l1 * .85, 0], [0, -l1 * 1.02, -.16], r * .6], [[0, -l1 * .45, -r * .5], [0, -l1 * .7, -.14], r * .5]])], a);
      this.part([S.rod(c, [0, 0, 0], [0, -l2, 0], r * .8, r * .45), S.ball(d, r * .85, 0, -l2, 0, 1.2, .7, 1.3)], b);
      const f = this.joint(b, 0, -l2, 0); b.userData.hand = f;
      this.part([-1.5, -.5, .5, 1.5].flatMap(i => { const x = i * r * .75, reach = hand ? .15 : .12; return [S.rod(d, [x * .4, 0, .01], [x * 1.6, -.02, reach * .55], r * .42, r * .3), S.rod(d, [x * 1.6, -.02, reach * .55], [x * 2.1, -.035, reach], r * .3, r * .22), S.cone(claw, [x * 2.1, -.035, reach], [x * 2.4, -.085, reach + .075], r * .30, 4, 5)]; }), f);
    });
    this.arms = [1, -1].map(s => ({ s, ...limb(.56, .62, .045, true) })); this.legs = [1, -1].map(s => ({ s, ...limb(.52, .60, .055, false) }));
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].b.userData.hand; this.points.ftR = this.legs[1].b.userData.hand;
    this.point('head', Hd); this.point('chest', H); this.point('hips', T);
    this.cap('chest', [0, .80, -.10], [0, .88, .35], .28); this.cap('head', [0, .95, .60], [0, .90, .85], .15);
    this.P = { high: 0, pitch: 0, rear: 0, jaw: .1, lift: 0, lunge: 0, roll: 0, swipeL: 0, swipeR: 0, raise: 0, flat: 0, head: 0 }; this.ph = 0;
  }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / 2.5), W = { high: Math.sin(t * 2.3) * .015, pitch: 0, rear: 0, jaw: .10 + .06 * Math.sin(t * 3.1), lift: 0, lunge: 0, roll: 0, swipeL: 0, swipeR: 0, raise: 0, flat: 0, head: Math.sin(t * .9) * .18 };
    if (s.id === 'claws') { for (const [h, key] of [[.62, 'swipeL'], [1.15, 'swipeR']]) { const w = wind(s.t, h, .45), x = snap(s.t, h, .3); W[key] = x * 1 - w * .7; W.raise = Math.max(W.raise, w); W.rear += w * .5; W.jaw += x; W.lunge += x * .25; } }
    else if (s.id === 'pounce') { const w = wind(s.t, .95, .75), air = smooth(.62, .86, s.t) * (1 - smooth(.95, 1.25, s.t)), x = snap(s.t, .95, .4); W.high = -.22 * w + air * .65; W.pitch = w * .15 - air * .2; W.lunge = air * .5 + x * .2; W.jaw = w * .5 + x; W.raise = air; W.swipeL = W.swipeR = x * .6; }
    else if (s.dead) { const d = smooth(0, 1.1, s.t); Object.assign(W, { high: -.52 * d, pitch: .1, roll: .55 * d, jaw: .7, flat: d, head: -.5 * d }); }
    else if (s.low) Object.assign(W, { high: -.40, flat: .7, jaw: .4, head: -.2 }); else if (s.hit) Object.assign(W, { rear: .9, jaw: .9, high: -.05 });
    const P = approach(this.P, W, 1 - Math.exp(-(s.id ? 18 : 7) * dt));
    // the limp: the left hind leg is dragged, and the body drops onto the other side
    this.ph += dt * (1.6 + v * 1.9); const c = this.ph * 2.2, limp = Math.max(0, Math.sin(c + 3.4)) * k;
    const T = this.tor, H = this.chestJ; T.position.set(0, .74 + P.high - limp * .09 - P.rear * .10, -.36 + P.lunge); T.rotation.set(-.08 + P.pitch - P.rear * .35, Math.sin(c) * .10 * k, P.roll + limp * .14);
    H.position.set(0, .86 + P.high + P.rear * .42 - limp * .03, .12 + P.lunge * 1.2 - P.rear * .08); H.rotation.set(.16 + P.pitch - P.rear * .75, -Math.sin(c) * .12 * k, P.roll + limp * .05);
    this.neck.rotation.x = -.20 - P.pitch + P.rear * .3 + P.flat * .6; this.head.rotation.set(.18 + P.rear * .3, P.head, Math.sin(t * 1.3) * .08); this.jaw.rotation.x = P.jaw * .55;
    for (const L of this.arms) {
      const ph = c + (L.s > 0 ? 0 : Math.PI), step = Math.cos(ph), up = Math.max(0, Math.sin(ph)) * .22 * k, sw = L.s > 0 ? P.swipeL : P.swipeR, hip = from(H, L.s * .20, -.02, .08);
      const foot = V(L.s * (.34 + P.flat * .2), .05 + up, .52 + P.lunge - step * .30 * k + P.flat * .25);
      if (P.raise > .01 || sw) { const r = clamp(Math.max(P.raise, Math.abs(sw))), front = sw > 0 ? sw : 0, side = sw < 0 ? -sw : 0; foot.lerp(V(L.s * (.62 - front * .70 + side * .25), 1.25 - front * .55, .35 + front * 1.0 - side * .5 + P.lunge), r * (sw || P.raise > .3 ? 1 : 0)); }
      L.reach(hip, foot, V(L.s * .9, .5, -.7)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    }
    for (const L of this.legs) {
      const drag = L.s > 0 ? 1 : 0, ph = c + (L.s > 0 ? Math.PI : 0), step = Math.cos(ph), up = Math.max(0, Math.sin(ph)) * (drag ? .05 : .24) * k, hip = from(T, L.s * .11, -.04, 0);
      L.reach(hip, V(L.s * (.28 + drag * .04 + P.flat * .2), .06 + up, -.34 - step * (drag ? .14 : .32) * k - drag * .12 + P.lunge * .4), V(L.s * .5, .5, 1)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    }
  }
}

export class VoidWolf extends Creature {
  constructor() {
    super({ out: .012 }); const c = '#17151c', d = '#0e0d12', m = '#242030', g = '#38ff6a', g2 = '#b8ffc0', claw = '#c9c6d2';
    const T = this.tor = this.joint(this.body), H = this.chestJ = this.joint(this.body);
    // the green that runs under the black: jagged veins and nothing solid
    const vein = (pts, r = .011) => pts.slice(1).map((p, i) => S.rod(g, pts[i], p, r * (1 - i * .18), r * (1 - (i + 1) * .18), 7, 5));
    this.part([S.ball(c, .24, 0, 0, -.02, .95, .98, 1.15), S.rod(c, [0, .01, 0], [0, .05, .48], .20, .17, 5, 12), ...[-1, 1].flatMap(s => vein([[s * .225, .08, .02], [s * .24, -.02, .11], [s * .20, .05, .24], [s * .19, -.04, .33]])), ...tufts(m, Array.from({ length: 16 }, (_, i) => { const x = ((i % 4) - 1.5) * .09, z = -.08 + Math.floor(i / 4) * .12; return [[x, .19, z], [x * 1.3, .30, z - .18], .045]; }))], T);
    const ruff = []; for (let i = 0; i < 54; i++) { const a = i * 2.39996, u = (i % 18) / 18, x = Math.cos(a) * .29, y = Math.sin(a) * .29 + .02, z = .12 - u * .36; ruff.push([[x * .8, y * .8, z + .08], [x * 1.25, y * 1.2 + .03, z - .20], .055]); }
    this.part([S.ball(c, .32, 0, 0, 0, .95, 1.08, 1.0), ...tufts(c, ruff.filter((_, i) => i % 3)), ...tufts(m, ruff.filter((_, i) => !(i % 3))), ...[-1, 1].flatMap(s => [...vein([[s * .31, .10, .02], [s * .33, -.02, -.08], [s * .28, .06, -.20]], .013), ...vein([[s * .10, -.20, .27], [s * .04, -.10, .31], [s * .09, -.01, .29]], .012)]), ...tufts(g, [-2, -1, 0, 1, 2].map(i => [[i * .05, .29 - Math.abs(i) * .03, -.05], [i * .09, .48 - Math.abs(i) * .05, -.32], .018]))], H);
    const N = this.neck = this.joint(H, 0, .12, .22); this.part([S.rod(c, [0, -.02, -.06], [0, .12, .20], .19, .13), ...tufts(c, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, x = Math.cos(a) * .15, y = Math.sin(a) * .13; return [[x, y + .03, .04], [x * 1.6, y * 1.5 + .06, -.20], .05]; }))], N);
    const Hd = this.head = this.joint(N, 0, .15, .24);
    this.part([S.ball(c, .165, 0, 0, 0, 1.0, .88, 1.05), S.rod(c, [0, -.01, .08], [0, -.035, .36], .095, .052), S.ball(d, .050, 0, -.02, .37, 1.1, .85, 1),
      ...[-1, 1].flatMap(s => [S.ball(g2, .026, s * .078, .042, .125, 1.35, .55, .8, 7, 8), S.rod(d, [s * .05, .085, .07], [s * .14, .10, .10], .030, .012), S.cone(c, [s * .09, .10, -.03], [s * .17, .34, -.12], .065, 5, 4), S.cone(g, [s * .10, .14, -.035], [s * .15, .28, -.085], .022, 7, 4), ...vein([[s * .10, .02, .11], [s * .15, -.03, .02], [s * .12, -.02, -.10]], .008), ...[0, 1, 2, 3, 4].map(i => S.cone('#e8e4ee', [s * (.064 - i * .006), -.065, .13 + i * .048], [s * (.068 - i * .006), i ? -.115 : -.155, .135 + i * .048], i ? .010 : .015, 5, 4)), ...tufts(m, [[[s * .13, -.04, -.02], [s * .29, -.11, -.14], .05], [[s * .13, .02, -.05], [s * .30, .03, -.20], .05]])])], Hd);
    const J = this.jaw = this.joint(Hd, 0, -.085, .05); this.part([S.rod(c, [0, 0, 0], [0, -.015, .28], .065, .034), S.rod('#0b3a1c', [0, .025, .03], [0, .012, .24], .030, .018, 7), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => S.cone('#e8e4ee', [s * (.046 - i * .005), .02, .10 + i * .05], [s * (.049 - i * .005), .075 - (i ? .012 : 0), .105 + i * .05], .009, 5, 4)))], J);
    // the sphere gathered in the open jaws
    const O = this.orbJ = this.joint(Hd, 0, -.10, .36); this.part([S.ball('#06140a', .10, 0, 0, 0, 1, 1, 1, 0, 14), ...Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.39996, p = [Math.cos(a) * r, y, Math.sin(a) * r]; return S.cone(g, p.map(q => q * .08), p.map(q => q * (.17 + (i % 3) * .03)), .022, 7, 4); })], O);
    this.mouth = this.point('mouth', Hd, 0, -.10, .40);
    const tail = []; let par = this.joint(T, 0, .05, -.20); this.tail = [par];
    for (let i = 0; i < 4; i++) { const r = .085 + Math.sin((i + 1) / 5 * Math.PI) * .045; this.part([S.rod(c, [0, 0, 0], [0, 0, -.20], r * .8, r * .7), ...tufts(i % 2 ? m : c, Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU; return [[Math.cos(a) * r * .5, Math.sin(a) * r * .5, -.03], [Math.cos(a) * r * 1.8, Math.sin(a) * r * 1.8, -.27], r * .5]; })), ...(i === 3 ? tufts(g, [[[0, 0, -.17], [0, .02, -.40], .035]]) : [])], par); if (i < 3) { par = this.joint(par, 0, 0, -.18); this.tail.push(par); } }
    const limb = (l1, l2, r, hind) => leg(this, l1, l2, (a, b) => {
      this.part([S.ball(c, r * (hind ? 2.0 : 1.6), 0, -.03, 0, .8, 1.3, 1.1), S.rod(c, [0, 0, 0], [0, -l1, 0], r * 1.45, r), ...tufts(m, [[[0, -l1 * .7, -r * .5], [0, -l1 * 1.05, -r * 2.6], r * .8]])], a);
      this.part([S.ball(c, r * 1.05, 0, 0, 0), S.rod(c, [0, 0, 0], [0, -l2, 0], r, r * .7), ...vein([[0, -l2 * .15, r * .95], [r * .25, -l2 * .45, r * .82], [-r * .15, -l2 * .75, r * .7]], .009)], b);
      const f = this.joint(b, 0, -l2, 0); b.userData.hand = f;
      this.part([S.ball(c, r * 1.15, 0, 0, .025, 1.15, .7, 1.35), ...[-1.5, -.5, .5, 1.5].flatMap(i => [S.ball(d, r * .42, i * r * .55, -.02, .10, 1, .8, 1.3, 5, 7), S.cone(claw, [i * r * .55, -.025, .12], [i * r * .7, -.055, .20], r * .2, 4, 4)])], f);
    });
    this.arms = [1, -1].map(s => ({ s, ...limb(.40, .42, .072, false) })); this.legs = [1, -1].map(s => ({ s, ...limb(.42, .46, .080, true) }));
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].b.userData.hand; this.points.ftR = this.legs[1].b.userData.hand;
    this.point('head', Hd); this.point('chest', H); this.point('hips', T);
    this.cap('chest', [0, .90, -.45], [0, .98, .30], .34); this.cap('head', [0, 1.28, .62], [0, 1.22, .92], .20);
    this.P = { high: 0, pitch: 0, jaw: .1, head: 0, down: 0, orb: 0, recoil: 0, roll: 0, flat: 0, sniff: 0 }; this.ph = 0;
  }
  /** where its spheres leave from, in the world (for the battle and for VoidOrbs) */
  muzzle(o = V()) { return this.at('mouth', o); }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / 2), run = clamp((v - 3) / 3), W = { high: Math.sin(t * 2.6) * .012, pitch: 0, jaw: .12 + .05 * Math.sin(t * 5), head: Math.sin(t * .7) * .25, down: 0, orb: 0, recoil: 0, roll: 0, flat: 0, sniff: 0 };
    if (s.id === 'orb') { const charge = smooth(.15, 1.05, s.t), shot = snap(s.t, 1.15, .45), gone = s.t >= 1.15; Object.assign(W, { head: 0, high: -.10 * charge, pitch: .08 * charge - .15 * shot, jaw: Math.max(charge, shot) * (s.t > 1.8 ? .1 : 1), orb: gone ? 0 : charge, recoil: shot }); }
    else if (s.id === 'sniff' || this.sniffing) { W.down = 1; W.sniff = 1; W.head = Math.sin(t * 1.7) * .5; W.jaw = 0; }
    else if (s.dead) { const x = smooth(0, 1.0, s.t); Object.assign(W, { high: -.62 * x, roll: 1.25 * x, flat: x, jaw: .5, head: .2, down: x * .5 }); }
    else if (s.low) Object.assign(W, { high: -.45, flat: .8, down: .7, jaw: .35 }); else if (s.hit) Object.assign(W, { pitch: -.3, jaw: .8, high: -.05 });
    const P = approach(this.P, W, 1 - Math.exp(-(s.id ? 18 : 7) * dt)); if (s.id === 'orb' && s.t >= 1.15) P.orb = 0;
    this.ph += dt * v * lerp(2.6, 1.55, run); const c = this.ph, bob = Math.abs(Math.sin(c)) * (.05 + run * .08) * k, gal = Math.sin(c) * run;
    const T = this.tor, H = this.chestJ; T.position.set(0, .86 + P.high + bob - gal * .04, -.40); T.rotation.set(-.06 + P.pitch * .5 + gal * .12, Math.sin(c) * .06 * k * (1 - run), P.roll);
    H.position.set(0, .98 + P.high * 1.2 + bob + gal * .04 - P.down * .14, .24 - P.recoil * .16); H.rotation.set(P.pitch + P.down * .35 - gal * .12, -Math.sin(c) * .07 * k * (1 - run), P.roll);
    this.neck.rotation.x = -.06 - P.pitch * .5 + P.down * .75 + run * .2; this.head.rotation.set(P.down * .1 + run * .05 + (P.sniff * Math.sin(t * 17) * .05) - P.recoil * .25, P.head, 0); this.jaw.rotation.x = P.jaw * .7;
    this.orbJ.scale.setScalar(Math.max(.001, P.orb * (1 + Math.sin(t * 31) * .06))); this.orbJ.rotation.set(t * 3, t * 5, 0); this.orbJ.visible = P.orb > .02;
    this.tail.forEach((o, i) => o.rotation.set((i ? .06 : .10 - P.down * .2) - run * .08 + Math.sin(t * 2.2 - i * .7) * .05 + P.sniff * .08, Math.sin(t * 1.9 - i * .9) * .16 * (1 - P.flat), 0));
    // walking: the legs go one by one; running: a gallop, fore legs together and hind legs together
    const gait = (i, hind) => { const walk = c + [0, Math.PI, Math.PI * 1.5, Math.PI * .5][i + (hind ? 2 : 0)], run_ = c + (hind ? Math.PI * .9 : 0) + i * .35; return lerp(walk, run_, run); };
    for (const [set, hind] of [[this.arms, false], [this.legs, true]]) set.forEach((L, i) => {
      const ph = gait(i, hind), step = Math.cos(ph), up = Math.max(0, Math.sin(ph)) * (.14 + run * .18) * k, J = hind ? T : H, hip = hind ? from(J, L.s * .17, -.06, -.04) : from(J, L.s * .24, -.10, .04);
      const foot = V(L.s * (hind ? .24 : .27) + L.s * P.flat * .1 + P.flat * Math.sin(P.roll) * .5, .05 + up + P.flat * Math.max(0, L.s) * .02, (hind ? -.50 : .34) - step * (.22 + run * .28) * k + P.flat * (hind ? -.15 : .25));
      L.reach(hip, foot, hind ? V(L.s * .2, .2, 1) : V(L.s * .25, .1, -1)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    });
  }
}
