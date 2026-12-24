// The two wolves of Act I: Fubuki, the white cub of the snow field (1.3), and the wolf of the Valley of Dawn (1.4), white, black and red.
// Its shield of hexagonal plates is an effect (vfx/ato1Fx.js, HexShield).
import * as THREE from 'three';
import { Quad } from './quad.js'; import { Sculpt, cone, ell } from './sculpt.js'; import { snap, wind } from '../hunts/creature.js'; import { smooth, TAU } from '../../core/math.js';

const BALL = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 12) => new THREE.SphereGeometry(r, n, Math.ceil(n * .7)).scale(sx, sy, sz).translate(x, y, z);
const near = (p, c, rx, ry, rz) => Math.hypot((p[0] - c[0]) / rx, (p[1] - c[1]) / ry, (p[2] - c[2]) / rz);
/** a ragged edge for the markings, so a patch never looks drawn with a compass */
const rag = (p, k = 1) => (Math.sin(p[0] * 47 + p[2] * 23) * Math.sin(p[1] * 41 - p[2] * 37) + .5 * Math.sin(p[2] * 83 + p[1] * 61)) * .12 * k;

/** joints and shapes of a canine. o: h body height, head scale, muzzle length, leg thickness, paw, fluff */
function canine(o) {
  const h = o.h, S = o.head, m = o.muzzle, th = o.thick, len = o.len ?? 1;
  const J = { root: [null, [0, h * .78, -.08 * len]], hips: ['root', [0, h * .80, -.40 * len]], chest: ['root', [0, h * .82, .12 * len]] };
  const hd = [0, h * .82 + o.neck * .74, .34 * len + o.neck * .72];
  Object.assign(J, { neck: ['chest', [0, h * .86, .34 * len]], head: ['neck', hd], jaw: ['head', [0, hd[1] - .045 * S, hd[2] + .05 * S]] });
  const tl = o.tailLen; let prev = 'hips', z = -.54 * len, y = h * .82; const TAIL = [];
  [[0, 0], [-.01, -.21], [-.04, -.20], [-.07, -.18]].forEach(([dy, dz], i) => { y += dy * tl; z += dz * tl; J['t' + i] = [prev, [0, y, z]]; prev = 't' + i; TAIL.push('t' + i); });
  const tip = [0, y - .08 * tl, z - .15 * tl];
  for (const [l, sx] of [['fl', 1], ['fr', -1]]) { const x = o.wide * sx; Object.assign(J, { [l + 'U']: ['chest', [x * .9, h * .70, .26 * len]], [l + 'L']: [l + 'U', [x, h * .46, .17 * len]], [l + 'M']: [l + 'L', [x, h * .18, .24 * len]], [l + 'P']: [l + 'M', [x, o.paw * .55, .28 * len]] }); }
  for (const [l, sx] of [['bl', 1], ['br', -1]]) { const x = o.wide * sx; Object.assign(J, { [l + 'U']: ['hips', [x * .85, h * .76, -.40 * len]], [l + 'L']: [l + 'U', [x * 1.05, h * .50, -.27 * len]], [l + 'M']: [l + 'L', [x, h * .26, -.52 * len]], [l + 'P']: [l + 'M', [x, o.paw * .55, -.43 * len]] }); }
  const P = n => J[n][1];
  const trunk = [
    ell('chest', [0, h * .77, .19 * len], [.19 * th, .24 * th, .28 * len]), cone('root', [0, h * .80, .10 * len], [0, h * .81, -.24 * len], .175 * th, .135 * th), ell('hips', [0, h * .78, -.40 * len], [.165 * th, .19 * th, .20 * len]),
    cone('neck', [0, h * .84, .30 * len], [0, hd[1] - .07, hd[2] - .06], .16 * th, .105 * S),
    ell('head', [0, hd[1] + .015 * S, hd[2] + .035 * S], [.125 * S, .115 * S, .13 * S]), ell('head', [0, hd[1] - .025 * S, hd[2] + .02 * S], [.15 * S, .075 * S, .09 * S]),
    cone('head', [0, hd[1] - .012 * S, hd[2] + .09 * S], [0, hd[1] - .035 * S, hd[2] + (.09 + .22 * m) * S], .074 * S, .040 * S),
    ...TAIL.map((n, i) => cone(n, P(n), i < 3 ? P('t' + (i + 1)) : tip, [.065, .095, .098, .085][i] * o.fluff, [.095, .098, .085, .02][i] * o.fluff)),
  ];
  for (const l of ['fl', 'fr', 'bl', 'br']) {
    const [U, L, M, Pw] = ['U', 'L', 'M', 'P'].map(s => P(l + s)), back = l[0] === 'b', b = l + 'U';
    trunk.push(cone(b, U, L, (back ? .115 : .095) * th, .062 * th), cone(l + 'L', L, M, (back ? .064 : .058) * th, .038 * th), cone(l + 'M', M, Pw, .040 * th, .038 * th), ell(l + 'P', [Pw[0], Pw[1] - o.paw * .05, Pw[2] + o.paw * .35], [o.paw, o.paw * .66, o.paw * 1.35]));
  }
  const jaw = [cone('jaw', [0, hd[1] - .062 * S, hd[2] + .06 * S], [0, hd[1] - .072 * S, hd[2] + (.08 + .20 * m) * S], .052 * S, .024 * S)];
  return { J, TAIL, trunk, jaw, hd, tip, P };
}

/** face, ears, teeth and claws, the same hand for both wolves */
function features(S, C, o) {
  const [, hy, hz] = C.hd, k = o.head, m = o.muzzle, nose = hz + (.09 + .22 * m) * k;
  S.add(BALL(.030 * k, 0, hy - .022 * k, nose + .030 * k, 1.15, .85, .8), '#121014', 4, 'head', false);
  for (const s of [-1, 1]) {
    // the eyes sit under a brow, dark lid first and the iris proud of it
    const e = [s * .064 * k, hy + .028 * k, hz + .140 * k];
    S.add(BALL(.027 * k * o.eye, e[0], e[1], e[2], 1.25, .72, .5), '#141014', 5, 'head', false);
    S.add(BALL(.015 * k * o.eye, e[0] + s * .002, e[1] - .001, e[2] + .012 * k * o.eye, 1.05, .8, .5), o.iris, o.glow ? 7 : 4, 'head', false);
    S.add(BALL(.006 * k * o.eye, e[0] + s * .004, e[1], e[2] + .019 * k * o.eye, 1, 1, .5), '#0a080a', 5, 'head', false);
    // ears: a leaf with a hollow of another colour inside
    const base = [s * .075 * k, hy + .085 * k, hz - .005 * k], top = [s * (.075 + .055 * o.ear) * k, hy + (.085 + .19 * o.ear) * k, hz - .045 * k];
    S.spike(o.earOut, base, top, .060 * k, 'head', { sides: 7, squash: 1, belly: .7 });
    S.spike(o.earIn, [base[0] - s * .004, base[1] + .01 * k, base[2] + .032 * k], [top[0] - s * .012 * k, top[1] - .03 * k, top[2] + .022 * k], .034 * k, 'head', { sides: 7, belly: .7 });
    for (let i = 0; i < 2; i++) { const z = nose - (.035 + i * .05) * k * m; S.spike('#efe9da', [s * (.022 + i * .012) * k, hy - .050 * k, z], [s * (.023 + i * .012) * k, hy - (.090 - i * .02) * k, z + .006], .009 * k, 'head', { sides: 4 }); S.spike('#efe9da', [s * (.017 + i * .01) * k, hy - .072 * k, z - .02], [s * (.018 + i * .01) * k, hy - .042 * k, z - .014], .007 * k, 'jaw', { sides: 4 }); }
  }
  for (const l of ['fl', 'fr', 'bl', 'br']) { const p = C.P(l + 'P'); for (const i of [-1.5, -.5, .5, 1.5]) { const x = p[0] + i * o.paw * .42, z = p[2] + o.paw * (1.6 - Math.abs(i) * .12); S.spike(o.claw, [x, p[1] - o.paw * .25, z], [x, 0.004, z + o.paw * .38], o.paw * .13, l + 'P', { sides: 4 }); } }
}

/** the coat: a ruff round the neck and chest, cheek tufts, a brush of a tail */
function coat(S, C, o) {
  const [, hy, hz] = C.hd, k = o.fur;
  S.fur({ where: (p, n, b) => b === 'neck' || b === 'chest' && p[2] > .16 && n[1] < .75, flow: p => [p[0] * .7, p[1] < o.h * .8 ? -.9 : -.25, -.8], len: p => .115 * k, width: .030 * o.head, every: .16 * o.density, seed: 11, tone: .08 });
  S.fur({ where: (p, n, b) => b === 'head' && p[2] < hz + .08 * o.head && p[1] < hy + .03, flow: p => [Math.sign(p[0]) * 1.3, -.4, -.7], len: () => .085 * k * o.head, width: .022 * o.head, every: .30 * o.density, seed: 23, tone: .06 });
  S.fur({ where: (p, n, b) => b[0] === 't', flow: p => [p[0] * 2, -.15 + (p[1] - o.h * .7), -1], len: p => .17 * k, width: .032 * o.fluff, every: .15 * o.density, seed: 31, tone: .10 });
  S.fur({ where: (p, n, b) => (b === 'root' || b === 'hips' || b === 'chest') && n[1] > .55, flow: () => [0, .2, -1], len: () => .085 * k, width: .024, every: .12 * o.density, seed: 41, tone: .08 });
  S.fur({ where: (p, n, b) => (b.endsWith('U') || b.endsWith('L')) && n[2] < -.45, flow: () => [0, -.8, -.6], len: () => .07 * k, width: .018, every: .14 * o.density, seed: 53 });
  S.fur({ where: (p, n, b) => (b === 'root' || b === 'hips') && n[1] < .1, flow: () => [0, -1, -.5], len: () => .07 * k, width: .022, every: .10 * o.density, seed: 61, tone: .08 });
}

const GAIT = { walk: 1.4, run: 4.5, stride: .85, lift: .085, walkPhase: [0, .5, .75, .25], runPhase: [.05, .15, .55, .65] };

// ------------------------------------------------------------------------------------------------------------------ Fubuki
const CUB = { h: .50, head: 1.12, muzzle: .62, thick: .82, len: .56, wide: .085, paw: .046, fluff: .78, neck: .17, tailLen: .46, eye: 1.0, ear: .72, fur: .62, density: 1.3, iris: '#2a1a14', earOut: '#f1eee8', earIn: '#bfa6a2', claw: '#8a817a' };
/** a white cub: round, soft, big paws. state: 'sit' sits it down; fig.bark = seconds makes it yap */
export class Fubuki extends Quad {
  constructor({ size = 1 } = {}) {
    const C = canine(CUB);
    super({ size, out: .0045, joints: C.J, tail: C.TAIL, neck: ['neck'], breath: .55, reach: .45, kneel: .08, gape: .45, lie: [.1, .2], wagRate: 7, curl: [-.55, -.15, -.1, -.1], gait: { ...GAIT, walk: .9, run: 2.6, stride: .45, lift: .06 } });
    const white = (p, n, b) => (b.endsWith('P') || n[1] < -.4) ? '#e9e5de' : p[2] > C.hd[2] + .09 && p[1] > C.hd[1] - .08 ? '#f3efe8' : n[1] > .7 ? '#f4f2ee' : '#efece6';
    const S = new Sculpt(n => this.boneIndex(n)).body(C.trunk, { cell: .011, k: .045, paint: white });
    S.body(C.jaw, { cell: .007, k: .012, paint: () => '#e8e2da' });
    features(S, C, CUB); coat(S, C, CUB); this.skin(S.build());
    this.mark('head', 'head', [0, C.hd[1], C.hd[2] + .05]); this.mark('chest', 'chest', [0, .40, .12]); this.mark('mouth', 'head', [0, C.hd[1] - .05, C.hd[2] + .22]);
    this.capsule('chest', [0, .38, -.2], [0, .40, .18], .15); this.capsule('head', [0, C.hd[1], C.hd[2]], [0, C.hd[1], C.hd[2] + .15], .11);
    this.bark = 0;
  }
  moves(W, A, B, st) {
    W.turn *= 1.6; W.tail -= .2;
    if (st === 'sit') { // haunches on the snow, forelegs straight
      W.pitch = -.74; W.y = -.085; W.neck = .50; W.head = .28; W.tail = -.25; W.wag = .5;
      for (const l of ['bl', 'br']) W.feet[l] = [l === 'bl' ? .05 : -.05, 0, .27]; for (const l of ['fl', 'fr']) W.feet[l] = [0, 0, -.09];
    }
    if (this.bark > 0) { this.bark -= this.rig.dt; const k = Math.abs(Math.sin(this.t * 13)); W.jaw = k; W.head -= .25 * k; W.y += .02 * k; }
  }
}

// ------------------------------------------------------------------------------------------------------------------ the wolf of the valley
const WOLF = { h: 1.0, head: 1.26, muzzle: 1.02, thick: 1.12, len: 1.0, wide: .15, paw: .070, fluff: 1.12, neck: .36, tailLen: 1.0, eye: .95, ear: 1.05, fur: 1.25, density: 1, iris: '#ff9a14', glow: 1, earOut: '#17141a', earIn: '#d8d2cc', claw: '#1a1418' };
const W_ = '#e8e5df', G_ = '#8d8a92', K_ = '#17141a', R_ = '#c40f2c';
/** attack ids and the instant (seconds of clip time) each one lands. For stills(): WOLF_CLIPS */
export const WOLF_HITS = { bite: .75, pounce: 1.05, ward: .45 };
export const WOLF_CLIPS = { bite: 1.5, pounce: 2.0, ward: 2.6 };
export class ValleyWolf extends Quad {
  constructor({ size = 1.28 } = {}) {
    const C = canine(WOLF), [, hy, hz] = C.hd, h = WOLF.h;
    super({ size, out: .006, joints: C.J, tail: C.TAIL, neck: ['neck'], breath: .38, reach: 1, kneel: .24, gape: .62, lie: [.22, .53], wagRate: 2.2, curl: [.12, .28, .25, .2], gait: GAIT });
    const paint = (p, n, b) => {
      const r = rag(p);
      if (b[0] === 't') { const u = (-.54 - p[2]) / .70 + r; return u > .86 ? K_ : u > .62 ? R_ : u > .45 ? K_ : n[1] > .3 && u > .15 ? G_ : W_; }
      if (b === 'head') {
        if (near(p, [0, hy + .10, hz + .12], .062, .070, .095) + r * .6 < 1) return R_; // the red disc on the brow
        for (const s of [-1, 1]) if (near(p, [s * .085, hy + .030, hz + .12], .075, .038, .09) + r < 1) return K_; // the mask round the eyes
        if (near(p, [0, hy + .09, hz - .05], .13, .08, .13) + r < 1) return K_;
        if (p[2] > hz + .16 && p[1] > hy - .02 && Math.abs(p[0]) < .022) return G_;
        return W_;
      }
      if (near(p, [0, h * 1.02, .14], .17, .17, .20) + r < 1) return R_; // the red patch over the withers
      if (near(p, [0, h * 1.00, -.36], .13, .12, .13) + r < 1 && p[0] > -.02) return R_;
      const back = p[1] - h * .80 - n[1] * -.05 + r * .16;
      if ((b === 'chest' || b === 'root' || b === 'hips' || b === 'neck') && back > .065 && n[1] > .15 && p[2] < .44) return K_;
      if ((b === 'chest' || b === 'root' || b === 'hips') && back > .0 && n[1] > 0 && p[2] < .3) return G_;
      if ((b.endsWith('U')) && p[2] < .12 && p[1] > h * .55 + r * .2 && Math.abs(n[0]) > .5 && b[0] === 'b') return K_;
      if (b.endsWith('P') && n[1] > .2 && p[2] > (b[0] === 'f' ? .34 : -.37)) return '#cfcbc6';
      return W_;
    };
    const S = new Sculpt(n => this.boneIndex(n)).body(C.trunk, { cell: .015, k: .055, paint });
    S.body(C.jaw, { cell: .009, k: .015, paint: () => '#d9d4ce' });
    features(S, C, WOLF); coat(S, C, WOLF); this.skin(S.build());
    this.mark('head', 'head', [0, hy, hz + .05]); this.mark('chest', 'chest', [0, h * .82, .2]); this.mark('mouth', 'head', [0, hy - .06, hz + .3]); this.mark('haL', 'flP', [.15, .05, .33]); this.mark('haR', 'frP', [-.15, .05, .33]); this.mark('ftL', 'blP', [.15, .05, -.4]); this.mark('ftR', 'brP', [-.15, .05, -.4]); this.mark('hips', 'hips', [0, .8, -.4]);
    this.capsule('chest', [0, .75, -.45], [0, .80, .28], .24); this.capsule('head', [0, hy, hz], [0, hy - .04, hz + .3], .14);
  }
  moves(W, A, B, st) {
    W.neck += .12; W.head += .05; // head carried low, watching from under the brow
    if (!A) return; const k = A.id, x = A.t;
    if (k === 'bite') { const w = wind(x, WOLF_HITS.bite, .55), s = snap(x, WOLF_HITS.bite, .4); W.z += -.14 * w + .48 * s; W.y += -.09 * w; W.neck += .25 * w - .1 * s; W.head += -.1 * w + .15 * s; W.jaw = Math.max(w, x > .6 && x < .73 ? 1 : 0); for (const l of ['fl', 'fr']) W.feet[l] = [0, 0, .22 * s]; }
    else if (k === 'pounce') { const h = WOLF_HITS.pounce, w = smooth(.1, .55, x) * (1 - smooth(.6, .72, x)), air = x > .65 && x < h ? Math.sin((x - .65) / (h - .65) * Math.PI) : 0, land = snap(x, h, .4);
      W.y += -.24 * w + .46 * air - .15 * land; W.pitch += .14 * w - .22 * air + .2 * land * (x > h ? 1 : 0); W.jaw = Math.max(air, land); W.tail += .4 * w - .2 * air; W.head -= .15 * air;
      for (const l of ['fl', 'fr']) W.feet[l] = [0, .42 * air, .34 * air]; for (const l of ['bl', 'br']) W.feet[l] = [0, .24 * air, -.28 * air]; }
    else if (k === 'ward') { const w = smooth(.05, WOLF_HITS.ward, x) * (1 - smooth(2.1, 2.5, x)); W.y += -.11 * w; W.neck += .28 * w; W.head += -.12 * w; W.jaw = .28 * w; W.tail += .45 * w; for (const l of ['fl', 'fr']) W.feet[l] = [l === 'fl' ? .09 * w : -.09 * w, 0, .07 * w]; }
  }
}
