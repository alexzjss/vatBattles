// The winged beasts of Act I 1.1, built in code: the dragon out of Azrael's cube (fire), the one out of Newt's (ice) and the thing that
// flies past in the storm. One skeleton, three coats. A Wyvern is a Creature (hunts/creature.js): move rig.pos and rig.yaw, set `state`
// ('idle', 'walk', 'fly', 'breath', 'die') and call update(dt). In a fight it reads the boss instead (attacking / dying).
import * as THREE from 'three';
import { Creature, S } from '../hunts/creature.js'; import { prep, celChar, outlineChar } from '../../render/cel.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';

/** a smooth tube through the points, its radius given at each one (or [side, up]) */
function tube(color, pts, rad, m = 5, sides = 12, steps = 4) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), n = (pts.length - 1) * steps, P = [], I = []; let N = V(0, 1, 0);
  for (let i = 0; i <= n; i++) {
    const t = i / n, f = t * (pts.length - 1), e = Math.min(Math.floor(f), pts.length - 2), u = f - e, c = cu.getPoint(t), T = cu.getTangent(t), r = k => lerp([].concat(rad[e])[k] ?? [].concat(rad[e])[0], [].concat(rad[e + 1])[k] ?? [].concat(rad[e + 1])[0], u);
    N = N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-4) N = V(0, 0, 1).addScaledVector(T, -T.z); N.normalize(); const B = N.clone().cross(T), a = r(0), b = r(1);
    for (let q = 0; q < sides; q++) { const w = q / sides * TAU, p = c.clone().addScaledVector(B, Math.cos(w) * a).addScaledVector(N, Math.sin(w) * b); P.push(p.x, p.y, p.z); }
  }
  for (let i = 0; i < n; i++) for (let q = 0; q < sides; q++) { const a = i * sides + q, b = i * sides + (q + 1) % sides; I.push(a, b, a + sides, b, b + sides, a + sides); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const out = g.toNonIndexed(); out.computeVertexNormals(); return prep(out, color, m);
}
/** a flat two-sided sheet (membrane, fin): a fan of triangles from the first point, thickened a hair along `up` */
function sheet(color, pts, m = 5, under = color, th = .008) {
  const make = (col, o, flip) => { const P = []; for (let i = 1; i < pts.length - 1; i++) for (const k of flip ? [0, i + 1, i] : [0, i, i + 1]) P.push(pts[k][0], pts[k][1] + o, pts[k][2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); if ((g.attributes.normal.getY(0) < 0) === o > 0) return make(col, o, !flip); return prep(g, col, m); };
  return [make(color, th, false), make(under, -th, true)];
}

export const COATS = {
  fire: { hide: '#741a12', dark: '#3a0c0a', belly: '#d8782a', wing: '#c8481e', wing2: '#7a1a10', bone: '#4a100c', horn: '#1c1014', edge: '#ff7a1e', eye: '#ffd23a', claw: '#140a0a', glow: '#ff8a1e' },
  ice: { hide: '#b9cde2', dark: '#6f8cb4', belly: '#e8f2fa', wing: '#9ab8da', wing2: '#dcecfa', bone: '#7d9cc4', horn: '#eaf8ff', edge: '#8fe8ff', eye: '#6fe0ff', claw: '#3a4a6a', glow: '#bff4ff' },
  storm: { hide: '#566680', dark: '#283248', belly: '#a4b0c0', wing: '#33507e', wing2: '#1a2a4c', bone: '#2a3654', horn: '#cfe6f6', edge: '#a8ecff', eye: '#e8fbff', claw: '#141a28', glow: '#a8ecff' },
};

export class Wyvern extends Creature {
  /** kind: 'fire' blades and leather wings, 'ice' crystals and layered feathers, 'storm' lean, ragged, rimed */
  constructor(kind = 'fire', size = 1) {
    super({ out: .011 });
    // less burning rim than the common look, so that the colour of the hide reads
    Object.assign(this.u, { uGloss: { value: .18 }, uRimK: { value: .25 }, uRim2K: { value: .10 } }); this.mat = celChar(this.u); this.ink = outlineChar({ ...this.u, uOut: { value: .011 } }); const c = this.c = COATS[kind]; this.kind = kind; this.size = size; this.state = 'idle'; this.walk = 0; this.body.scale.setScalar(size);
    const lean = kind === 'storm' ? .74 : 1, feather = kind === 'ice', B = this.tor = this.joint(this.body, 0, 1.45, 0);
    const scute = (j, list) => this.part(list.map(([y, z, h, x = 0]) => S.cone(kind === 'fire' ? c.horn : c.edge, [x, y, z], [x, y + h, z - h * .7], h * .28, kind === 'fire' ? 4 : 5, 5)), j);
    // the trunk: chest high, hips low, belly plates under it
    this.part([tube(c.hide, [[0, -.18, -.85], [0, -.06, -.45], [0, .06, .05], [0, .22, .48], [0, .36, .72]], [.23 * lean, .42 * lean, .45 * lean, [.48 * lean, .50 * lean], .28 * lean], 5, 16),
      ...[0, 1, 2, 3, 4].map(i => S.ball(i % 2 ? c.belly : c.hide, (.33 - Math.abs(i - 2.5) * .025) * lean, 0, -.14 + i * .085, -.42 + i * .25, .80, .62, .72, 5))], B);
    this.part(sheet(c.dark, [[0, .40, -.05], [.20 * lean, .34, .25], [.12 * lean, .40, .62], [-.12 * lean, .40, .62], [-.20 * lean, .34, .25]]), B); scute(B, [[.40, .42, .26], [.40, .14, .30], [.33, -.14, .24], [.22, -.42, .20], [.10, -.66, .16]]);
    // neck in three pieces, so that it can strike
    const seg = (parent, at, to, r0, r1, spikes) => { const j = this.joint(parent, ...at); this.part([tube(c.hide, [[0, -.03, -.03], to.map(v => v * .5), to], [r0, (r0 + r1) / 2, r1], 5, 12), tube(c.belly, [[0, -.03 - r0 * .55, r0 * .35], [to[0] * .5, to[1] * .5 - r0 * .45, to[2] * .5 + r0 * .4], [0, to[1] - r1 * .5, to[2] + r1 * .35]], [r0 * .55, r0 * .5, r1 * .5], 5, 8)], j); if (spikes) scute(j, [[r0 * .8 + to[1] * .35, to[2] * .35, spikes], [r1 * .8 + to[1] * .8, to[2] * .8, spikes * .85]]); return j; };
    const n1 = this.n1 = seg(B, [0, .32, .66], [0, .34, .20], .24 * lean, .17 * lean, .16), n2 = this.n2 = seg(n1, [0, .34, .20], [0, .34, .12], .17 * lean, .13 * lean, .14), n3 = this.n3 = seg(n2, [0, .34, .12], [0, .24, .20], .13 * lean, .11 * lean, .10);
    // head
    const H = this.head = this.joint(n3, 0, .25, .21);
    this.part([tube(c.hide, [[0, .02, -.14], [0, .04, .04], [0, .02, .22], [0, -.01, .42], [0, -.04, .56]], [.09, [.16, .13], [.11, .09], [.075, .055], .03], 5, 14),
      tube(c.dark, [[0, .12, -.06], [0, .13, .10], [0, .085, .26], [0, .045, .48]], [.06, [.11, .04], [.055, .028], .012], 5, 8),
      ...[-1, 1].flatMap(s => [S.ball(c.eye, .030, s * .118, .060, .14, .55, .8, 1.3, 7), S.ball('#0a0406', .012, s * .134, .060, .155, .4, 1.6, .7, 0), S.rod(c.dark, [s * .10, .115, .20], [s * .15, .14, .02], .022, .034), S.ball('#1a0a0c', .016, s * .035, .012, .545, 1, .7, 1, 0),
        ...[0, 1, 2, 3, 4].map(i => S.cone('#f4efe2', [s * (.095 - i * .012), -.045, .17 + i * .085], [s * (.098 - i * .012), -.115 + (i % 2) * .025, .175 + i * .085], .013, 5, 5))])], H);
    const jaw = this.jaw = this.joint(H, 0, -.05, .02); this.part([tube(c.hide, [[0, -.03, -.06], [0, -.075, .14], [0, -.065, .34], [0, -.05, .50]], [[.11, .06], [.085, .042], [.055, .030], .016], 5, 10), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => S.cone('#f4efe2', [s * (.072 - i * .012), -.050, .18 + i * .09], [s * (.074 - i * .012), .004, .18 + i * .09], .010, 5, 5)))], jaw);
    this.point('mouth', H, 0, -.05, .55); this.point('head', H, 0, .02, .12);
    // crests
    if (kind === 'fire') this.part([-1, 1].flatMap(s => [tube(c.horn, [[s * .09, .12, .0], [s * .15, .32, -.14], [s * .19, .52, -.36], [s * .20, .66, -.62]], [[.022, .060], [.018, .070], [.012, .046], .002], 4, 6), tube(c.edge, [[s * .095, .16, -.02], [s * .155, .36, -.17], [s * .195, .54, -.40], [s * .20, .66, -.62]], [.006, .012, .009, .001], 7, 5), tube(c.horn, [[s * .11, .02, -.05], [s * .24, .06, -.22], [s * .30, .16, -.44]], [[.018, .042], [.012, .032], .002], 4, 6), S.cone(c.horn, [s * .04, .10, .34], [s * .05, .24, .26], .028, 4, 5)]), H);
    else if (kind === 'ice') this.part([...[-1, 1].flatMap(s => [0, 1, 2].map(i => tube(i === 1 ? c.edge : c.horn, [[s * (.07 + i * .025), .11 - i * .05, -.02 - i * .03], [s * (.14 + i * .06), .24 - i * .08, -.22 - i * .04], [s * (.17 + i * .08), .34 - i * .10, -.50 + i * .05]], [.036 - i * .006, .024, .002], 4, 5))), S.cone(c.horn, [0, -.02, .52], [0, -.14, .60], .030, 4, 5), S.cone(c.edge, [0, -.09, .30], [0, -.30, .24], .028, 4, 5)], H);
    else this.part([-1, 1].flatMap(s => [tube(c.horn, [[s * .08, .11, -.02], [s * .14, .24, -.22], [s * .12, .30, -.48]], [.028, .018, .002], 4, 5), S.cone(c.edge, [s * .11, .0, -.04], [s * .30, -.02, -.28], .024, 4, 5)]), H);
    // tail, five pieces
    this.tail = []; { let p = B, at = [0, -.18, -.80]; const R = [.20, .15, .11, .08, .055, .03].map(r => r * lean), D = [[0, -.14, -.42], [0, -.08, -.44], [0, -.01, -.44], [0, .03, -.42], [0, .04, -.38]];
      for (let i = 0; i < 5; i++) { const j = this.joint(p, ...at); this.part([tube(c.hide, [[0, .01, .04], D[i].map(v => v * .5), D[i]], [R[i], (R[i] + R[i + 1]) / 2, R[i + 1]], 5, 10)], j); scute(j, [[R[i] * .8 + D[i][1] * .5, D[i][2] * .5, .13 - i * .015]]); this.tail.push(j); p = j; at = D[i]; }
      const tip = D[4]; this.part(kind === 'ice' ? [-1, 0, 1].map(k => tube(k ? c.horn : c.edge, [tip, [k * .16, tip[1] + .03, tip[2] - .26], [k * .26, tip[1] + .10, tip[2] - .50]], [.030, .024, .002], 4, 5)) : sheet(kind === 'fire' ? c.wing2 : c.wing, [tip, [.16, tip[1], tip[2] - .14], [0, tip[1], tip[2] - .46], [-.16, tip[1], tip[2] - .14]]), p); }
    // hind legs, planted
    this.legs = [-1, 1].map(s => { const L = this.joint(B, s * .25 * lean, -.12, -.45); this.part([tube(c.hide, [[0, .06, 0], [s * .10, -.22, .16], [s * .12, -.48, .26]], [.19 * lean, [.21 * lean, .24 * lean], .12 * lean], 5, 10)], L);
      const K = this.joint(L, s * .12, -.48, .26); this.part([tube(c.dark, [[0, .02, 0], [0, -.24, -.18], [0, -.46, -.26]], [.125 * lean, .085 * lean, .072 * lean], 5, 8)], K);
      const F = this.joint(K, 0, -.46, -.26); this.part([tube(c.dark, [[0, .0, 0], [0, -.30, .14], [0, -.33, .20]], [.075, .075, .065], 5, 8), ...[-.55, 0, .55, Math.PI].flatMap(a => { const l = a > 3 ? .13 : .22, x = Math.sin(a) * l, z = .17 + Math.cos(a) * l; return [S.rod(c.dark, [0, -.32, .17], [x, -.36, z], .034, .022, 5), S.cone(c.claw, [x, -.355, z], [x * 1.35, -.40, .17 + (z - .17) * 1.4], .024, 4, 5)]; })], F);
      this.points[s > 0 ? 'ftL' : 'ftR'] = F; return { L, K, F, s }; });
    // small fore arms
    this.arms = [-1, 1].map(s => { const A = this.joint(B, s * .26 * lean, .08, .50); this.part([tube(c.hide, [[0, 0, 0], [s * .12, -.20, .04], [s * .13, -.30, .20]], [.11 * lean, .075 * lean, .055 * lean], 5, 8), ...[-1, 0, 1].map(k => S.cone(c.claw, [s * .13 + k * .035, -.31, .22], [s * .13 + k * .06, -.40, .30], .017, 4, 5))], A); this.points[s > 0 ? 'haL' : 'haR'] = this.joint(A, s * .13, -.30, .22); return { A, s }; });
    // wings: shoulder -> elbow -> wrist, four fingers, membrane between them (the ice one wears long overlapping feathers)
    this.wings = [-1, 1].map(s => {
      const inner = this.joint(B, s * .30 * lean, .38, .30); inner.scale.setScalar(kind === 'storm' ? 1.2 : 1.32); const E = [s * .72, .06, -.10], outer = this.joint(inner, ...E), W = [s * .66, .02, .22], hand = this.joint(outer, ...W);
      const arm = (to, r0, r1) => tube(c.bone, [[0, 0, 0], to.map((v, i) => v * .5 + (i === 1 ? .04 : 0)), to], [r0, (r0 + r1) / 2 * .85, r1], 5, 8);
      const fingers = [[s * 1.55, 0, -.05], [s * 1.30, -.02, -.72], [s * .80, -.04, -1.10], [s * .22, -.05, -1.16]];
      this.part([arm(E, .11 * lean, .07), ...(feather ? Array.from({ length: 6 }, (_, i) => { const x = s * (.04 + i * .12), l = .72 + i * .06; return sheet(i % 2 ? c.wing : c.wing2, [[x, -.01 - i * .002, .02], [x + s * .17, -.02 - i * .002, -.02], [x + s * .12, -.04, -l], [x + s * .02, -.04, -l * .9]], 5, c.wing); }).flat() : sheet(c.wing, [[0, 0, 0], E, [E[0] * .80, -.03, -.86], [E[0] * .30, -.04, -.62], [s * .02, -.04, -.66]], 5, c.wing2))], inner);
      this.part([arm(W, .075 * lean, .05), S.cone(c.claw, [W[0], W[1], W[2]], [W[0] + s * .06, W[1] + .10, W[2] + .16], .035, 4, 5), ...(feather ? Array.from({ length: 6 }, (_, i) => { const x = s * (i * .11), z = i * .036, l = 1.0 + i * .08; return sheet(i % 2 ? c.wing2 : c.wing, [[x, -.012 - i * .002, z + .02], [x + s * .17, -.018 - i * .002, z + .05], [x + s * .20, -.04, z - l], [x + s * .07, -.04, z - l * .92]], 5, c.wing); }).flat() : sheet(c.wing, [[0, 0, 0], W, [W[0] * .85, -.04, -.62], [W[0] * .35, -.05, -.62], [-E[0] * .20, -.04, -.76 - E[2]]], 5, c.wing2))], outer);
      this.part([...fingers.flatMap((f, i) => { const bone = tube(c.bone, [[0, 0, 0], [f[0] * .5, f[1] + .05, f[2] * .5 + .05], f], [.042 - i * .005, .026, .004], 5, 7); return [bone, ...(kind === 'ice' ? [S.cone(c.horn, f, [f[0] * 1.14, f[1], f[2] * 1.14 - .04], .022, 4, 5)] : [])]; }),
        ...(feather ? Array.from({ length: 9 }, (_, i) => { const a = -.06 - i * .215, l = 1.62 - i * .065, d = [s * Math.cos(a), Math.sin(a)], n = [s * -d[1] * s, d[0] * s]; return sheet(i % 3 === 0 ? c.edge : i % 2 ? c.wing : c.wing2, [[0, -.02 - i * .003, 0], [d[0] * l * .7 + n[0] * .10, -.04 - i * .003, d[1] * l * .7 + n[1] * .10], [d[0] * l, -.05, d[1] * l], [d[0] * l * .66 - n[0] * .12, -.045, d[1] * l * .66 - n[1] * .12]], 5, c.wing); }).flat()
          : fingers.slice(0, -1).flatMap((f, i) => { const g = fingers[i + 1], dip = kind === 'storm' ? .50 : .70, mid = [(f[0] + g[0]) / 2 * dip, -.05, (f[2] + g[2]) / 2 * dip]; return sheet(i % 2 ? c.wing : c.wing2, [[0, -.004, 0], f, [(f[0] + mid[0]) / 2 * 1.02, -.04, (f[2] + mid[2]) / 2 * 1.02], mid, g], 5, c.wing2); }).concat(sheet(c.wing, [[0, -.004, 0], fingers[3], [-s * .30, -.05, -.90], [-W[0] * .55, -.04, -.30]], 5, c.wing2)))], hand);
      return { s, inner, outer, hand };
    });
    this.point('chest', B, 0, .1, .35); this.point('hips', B, 0, -.1, -.5); this.point('seat', B, 0, .48, .10);
    this.cap('chest', [0, 1.45 * size, -.45 * size], [0, 1.75 * size, .50 * size], .40 * size * lean); this.cap('head', [0, 2.6 * size, 1.15 * size], [0, 2.6 * size, 1.45 * size], .17 * size);
    this.P = { alt: 0, pitch: -.20, spread: .15, amp: .02, rate: 1.6, neck: 0, jaw: 0, legs: 0, lift: .0, down: 0 }; this.ph = 0; this.animate(1);
  }
  animate(dt, B) {
    const P = this.P, t = this.t, st = B ? (B.st === 'attack' ? 'breath' : ['dying', 'exec', 'execDown', 'down', 'yield'].includes(B.st) ? 'die' : this.state) : this.state;
    const W = { alt: 0, pitch: -.20, spread: .42, amp: .03, rate: 1.6, neck: 0, jaw: .05 + Math.max(0, Math.sin(t * .7)) * .06, legs: 0, lift: .06, down: 0 };
    if (st === 'fly') Object.assign(W, { alt: 1.1 + Math.sin(t * 2.2) * .12, pitch: .06, spread: 1, amp: .62, rate: this.kind === 'storm' ? 5.6 : 3.6, legs: 1, neck: .25, lift: .10 });
    else if (st === 'breath') Object.assign(W, { pitch: -.02, spread: .75, amp: .16, rate: 2.6, neck: .75, jaw: 1, lift: .35 });
    else if (st === 'die') Object.assign(W, { alt: -.62, pitch: .12, spread: .6, amp: 0, neck: 1.25, jaw: .35, legs: -.6, lift: -.45, down: 1 });
    else if (st === 'walk') Object.assign(W, { pitch: -.08, neck: .15 });
    const k = 1 - Math.exp(-7 * dt); for (const n in W) P[n] += (W[n] - P[n]) * k; this.ph += dt * P.rate;
    const f = Math.sin(this.ph), f2 = Math.sin(this.ph - .9), breathe = Math.sin(t * 1.8) * .015;
    this.tor.position.y = 1.45 + P.alt / this.size + breathe; this.tor.rotation.x = P.pitch;
    this.n1.rotation.x = -.12 + P.neck * .62 + breathe; this.n2.rotation.x = P.neck * .28 - .02; this.n3.rotation.x = .10 - P.neck * .10; this.n2.rotation.y = Math.sin(t * .9) * .08 * (1 - P.down); this.head.rotation.x = .28 - P.pitch * .7 - P.neck * .55 + P.down * .2; this.head.rotation.y = Math.sin(t * .9 - .6) * .14 * (1 - P.down); this.jaw.rotation.x = P.jaw * .55;
    this.tail.forEach((j, i) => { j.rotation.y = Math.sin(t * 1.4 - i * .8) * (.09 + i * .025) * (1 - P.down); j.rotation.x = i === 0 ? -P.pitch * .5 + P.down * .1 : st === 'fly' ? Math.sin(this.ph - i * .7) * .08 : .02; });
    // open: the arm of the wing lies out to the side; folded: elbow back and up, the hand brought down against the flank
    const o = P.spread, fold = 1 - o;
    for (const { s, inner, outer, hand } of this.wings) { inner.rotation.set(0, s * fold * 1.05, s * (P.lift + fold * .70 + f * P.amp * .8)); outer.rotation.set(0, -s * fold * 2.00, s * (f2 * P.amp * .55 - fold * .15)); hand.rotation.set(0, s * fold * 2.15, s * (Math.sin(this.ph - 1.5) * P.amp * .4 - fold * .30)); }
    const step = this.walk || st === 'walk' ? Math.sin(t * (this.walk || 1) * 3.2) : 0;
    for (const { L, K, F, s } of this.legs) { const w = step * s * .45; L.rotation.x = -P.pitch + P.legs * .75 + w; K.rotation.x = P.legs * .55 + Math.max(0, -w) * .7; F.rotation.x = -P.legs * .2 - w * .4 - Math.max(0, -w) * .5; }
    for (const { A, s } of this.arms) A.rotation.x = P.legs * .7 - .1 + Math.sin(t * 2 + s) * .05;
  }
}
/** id -> a new body */
export const WYVERNS = { voador: () => new Wyvern('storm', 1.0), dragaofogo: () => new Wyvern('fire', 1.55), dragaogelo: () => new Wyvern('ice', 1.55) };
export const l1Creature = id => WYVERNS[id]();
