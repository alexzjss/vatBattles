// The Snow Elemental (1.3): a white beast as high as a tower, still a cub, with blue crystal on head, jaw and back. Its core is in the eyes.
// The hero climbs it: flat crystal shelves run up each side from the forepaw to the brow (hold(i, side)); eye(i) is where to strike.
// Authored 2.5 units tall (tip of the tail) and scaled to `height` metres. Its snow is in vfx/ato1Fx.js (SnowBurst).
import * as THREE from 'three';
import { Quad } from './quad.js'; import { Sculpt, cone, ell, dice } from './sculpt.js'; import { snap } from '../hunts/creature.js'; import { V, smooth, TAU } from '../../core/math.js';

export const SNOW_HITS = { stompL: 1.55, stompR: 1.55, avalanche: 2.3, shake: 1.1 };
export const SNOW_CLIPS = { stompL: 2.8, stompR: 2.8, avalanche: 4.0, shake: 3.2 };
/** the way up, from the ground to the eyes: name, bone, where it is wanted (left side, rest pose) */
const WAY = [['paw', 'flP', [.60, .28, .66]], ['shin', 'flM', [.78, .55, .50]], ['elbow', 'flL', [.86, .92, .34]], ['shoulder', 'flU', [.82, 1.42, .42]], ['hump', 'chest', [.34, 1.98, .14]], ['nape', 'neck', [.16, 1.78, .68]], ['brow', 'head', [.14, 1.56, 1.14]]];

const HIDE = '#a9adbb', WARM = '#b2a9ad', COLD = '#7d92b4', CRAG = '#b9bcc8', ICE = '#3a74b0', PALE = '#72aed4', DEEP = '#234c7c', EYE = '#38d8ff', MASK = '#86a6c8';
const J = {
  root: [null, [0, 1.15, -.15]], hips: ['root', [0, 1.05, -.72]], chest: ['root', [0, 1.28, .22]], neck: ['chest', [0, 1.44, .60]], head: ['neck', [0, 1.24, 1.04]], jaw: ['head', [0, 1.04, 1.08]],
  t0: ['hips', [0, 1.16, -1.02]], t1: ['t0', [0, 1.45, -1.30]], t2: ['t1', [0, 1.85, -1.36]], t3: ['t2', [0, 2.20, -1.18]],
};
for (const [l, s] of [['fl', 1], ['fr', -1]]) Object.assign(J, { [l + 'U']: ['chest', [s * .46, 1.30, .38]], [l + 'L']: [l + 'U', [s * .60, .76, .24]], [l + 'M']: [l + 'L', [s * .57, .26, .46]], [l + 'P']: [l + 'M', [s * .57, .11, .55]] });
for (const [l, s] of [['bl', 1], ['br', -1]]) Object.assign(J, { [l + 'U']: ['hips', [s * .34, 1.02, -.72]], [l + 'L']: [l + 'U', [s * .46, .66, -.48]], [l + 'M']: [l + 'L', [s * .44, .32, -.94]], [l + 'P']: [l + 'M', [s * .44, .09, -.80]] });

export class SnowElemental extends Quad {
  constructor({ height = 25 } = {}) {
    super({ size: height / 2.5, out: .026, selfShadow: false, joints: J, tail: ['t0', 't1', 't2', 't3'], neck: ['neck'], breath: .13, reach: 1.6, kneel: .42, gape: .55, lie: [0, .66], fall: 3.2, wagRate: .9, curl: [0, 0, 0, 0],
      gait: { walk: .22, run: .6, stride: .85, lift: .13, walkPhase: [0, .5, .75, .25], runPhase: [0, .5, .75, .25] } });
    const P = n => J[n][1], tip = [0, 2.42, -1.30];
    const trunk = [
      ell('chest', [0, 1.30, .24], [.54, .56, .52]), ell('chest', [0, 1.62, .12], [.40, .36, .46]), cone('root', [0, 1.24, .05], [0, 1.08, -.56], .42, .28), ell('hips', [0, 1.06, -.72], [.34, .38, .40]),
      cone('neck', [0, 1.46, .48], [0, 1.28, .94], .37, .26), ell('head', [0, 1.25, 1.12], [.38, .31, .34]), cone('head', [0, 1.20, 1.24], [0, 1.05, 1.66], .27, .16),
      ell('head', [.20, 1.41, 1.30], [.16, .09, .20]), ell('head', [-.20, 1.41, 1.30], [.16, .09, .20]),
      cone('t0', P('t0'), P('t1'), .19, .14), cone('t1', P('t1'), P('t2'), .14, .115), cone('t2', P('t2'), P('t3'), .115, .105), cone('t3', P('t3'), tip, .105, .075),
    ];
    for (const l of ['fl', 'fr', 'bl', 'br']) {
      const [U, L, M, F] = ['U', 'L', 'M', 'P'].map(s => P(l + s)), b = l[0] === 'b';
      trunk.push(cone(l + 'U', U, L, b ? .24 : .30, b ? .13 : .21), cone(l + 'L', L, M, b ? .13 : .21, b ? .095 : .16), cone(l + 'M', M, F, b ? .095 : .16, b ? .09 : .15), ell(l + 'P', [F[0], F[1], F[2] + (b ? .07 : .10)], b ? [.14, .09, .19] : [.22, .12, .27]));
    }
    const paint = (p, n, b) => b === 'head' && p[2] + (1.3 - p[1]) * .5 + Math.sin(p[0] * 31 + p[1] * 23) * .03 > 1.26 ? MASK : n[1] < -.35 || p[1] < .2 ? COLD : n[1] > .6 && p[1] > 1.3 ? WARM : HIDE; // the face is frozen over
    const S = new Sculpt(n => this.boneIndex(n)).body(trunk, { cell: .031, k: .13, blend: .07, paint });
    S.body([cone('jaw', [0, 1.00, 1.10], [0, .84, 1.60], .19, .11), ell('jaw', [0, 1.00, 1.12], [.28, .13, .20])], { cell: .022, k: .05, paint: () => MASK });
    const R = dice(17), j = (a, k) => a.map(v => v + (R() - .5) * k);
    const shard = (col, a, b, r, bone, o) => S.spike(col, a, b, r, bone, { mat: 5, sides: 5, belly: .55, ...o });
    for (const s of [-1, 1]) {
      // eyes: deep sockets of dark ice with the core burning inside
      S.add(new THREE.OctahedronGeometry(.11, 0).scale(1.1, .62, .7).translate(s * .235, 1.300, 1.420), '#06142c', 4, 'head');
      S.add(new THREE.OctahedronGeometry(.078, 0).scale(1.2, .55, .7).translate(s * .252, 1.298, 1.475), EYE, 7, 'head');
      shard(ICE, [s * .12, 1.46, 1.40], [s * .46, 1.60, 1.04], .095, 'head'); // brow horns sweeping back
      shard(PALE, [s * .24, 1.45, 1.20], [s * .62, 1.90, .74], .125, 'head'); shard(ICE, [s * .34, 1.26, 1.14], [s * .86, 1.42, .62], .12, 'head'); shard(DEEP, [s * .34, 1.12, 1.14], [s * .74, .98, .72], .105, 'head'); shard(ICE, [s * .28, 1.36, 1.02], [s * .66, 1.66, .52], .10, 'head'); shard(PALE, [s * .10, 1.50, 1.28], [s * .16, 1.74, 1.10], .06, 'head'); shard(ICE, [s * .24, 1.12, 1.50], [s * .42, 1.08, 1.34], .06, 'head');
      // the face is not skin but plates of ice: ridges down the muzzle, over the nose and along the cheeks
      for (const [a0, b0, r, c] of [[[.07, 1.36, 1.64], [.14, 1.55, 1.30], .085, ICE], [[.03, 1.27, 1.76], [.05, 1.44, 1.56], .06, PALE], [[.16, 1.18, 1.62], [.34, 1.24, 1.30], .085, PALE], [[.15, 1.08, 1.66], [.36, 1.04, 1.34], .075, ICE], [[.26, 1.27, 1.50], [.50, 1.28, 1.14], .09, DEEP], [[.10, 1.44, 1.46], [.30, 1.62, 1.18], .08, PALE], [[.06, 1.10, 1.80], [.08, 1.02, 1.62], .05, DEEP]]) shard(c, [s * a0[0], a0[1], a0[2]], [s * b0[0], b0[1], b0[2]], r, 'head', { squash: .7 });
      // the fringe of the jaw and the teeth: long crystal
      for (let i = 0; i < 5; i++) { const z = 1.62 - i * .12, x = s * (.06 + i * .055); shard(i % 2 ? PALE : ICE, [x, .88 + i * .02, z], j([x * 1.5, .50 + i * .07 + (i % 2) * .08, z + .01], .06), .070, 'jaw'); S.spike('#8fc4ee', [x * .9, .95 + i * .018, z - .03], [x, 1.09 + i * .02, z - .01], .036, 'jaw', { mat: 5, sides: 4 }); S.spike('#a9d2f2', [x * 1.15, 1.08 + i * .028, z], [x * 1.2, .93 + i * .03, z + .02], .040, 'head', { mat: 5, sides: 4 }); }
      // white crags on shoulders, elbows and haunches, crystal between them
      for (let i = 0; i < 5; i++) shard(i % 2 ? PALE : CRAG, j([s * (.48 - i * .02), 1.60 - i * .11, .34 - i * .10], .04), j([s * (.82 - i * .03), 1.92 - i * .15, .12 - i * .15], .08), .11 - i * .008, i < 3 ? 'chest' : 'flU'.replace('l', s > 0 ? 'l' : 'r'));
      const f = s > 0 ? 'fl' : 'fr', h = s > 0 ? 'bl' : 'br';
      for (let i = 0; i < 3; i++) shard(i === 1 ? PALE : ICE, j([s * .70, .86 - i * .09, .20 + i * .03], .03), j([s * .90, .94 - i * .12, -.10 + i * .02], .06), .065 - i * .008, f + 'L');
      for (let i = 0; i < 3; i++) shard(i === 1 ? PALE : CRAG, j([s * .52, 1.0 - i * .13, -.72 - i * .02], .04), j([s * .70, 1.12 - i * .16, -1.0 - i * .02], .06), .07, h + 'U');
      // claws
      for (const i of [-1.5, -.5, .5, 1.5]) { const x = s * .57 + i * .10, z = .65 + .25 - Math.abs(i) * .03; S.spike(PALE, [x, .09, z], [x + i * .012, .005, z + .14], .045, f + 'P', { mat: 5, sides: 4 }); const x2 = s * .44 + i * .065, z2 = -.73 + .17; S.spike(PALE, [x2, .065, z2], [x2 + i * .008, .005, z2 + .09], .029, h + 'P', { mat: 5, sides: 4 }); }
    }
    // the ridge: from the brow over the hump down to the root of the tail, and tufts of crag along the tail
    [['head', [0, 1.45, 1.14], [0, 1.74, .84], .09], ['head', [0, 1.46, 1.00], [0, 1.80, .66], .10], ['neck', [0, 1.72, .80], [0, 2.06, .52], .12], ['neck', [0, 1.80, .56], [0, 2.18, .26], .13], ['chest', [0, 1.92, .30], [0, 2.34, -.02], .15], ['chest', [0, 1.94, .04], [0, 2.30, -.34], .15], ['chest', [0, 1.80, -.22], [0, 2.08, -.56], .13], ['root', [0, 1.56, -.36], [0, 1.82, -.68], .11], ['hips', [0, 1.38, -.66], [0, 1.60, -.98], .10]]
      .forEach(([b, a, c, r], i) => { shard(i < 2 || i % 2 ? ICE : CRAG, a, c, r, b); for (const s of [-1, 1]) shard(i % 3 === 1 ? ICE : PALE, [s * .14, a[1] - .10, a[2] - .05], j([s * .34, c[1] - .20, c[2] - .02], .07), r * .55, b); });
    [['t0', 'z'], ['t1'], ['t2'], ['t3']].forEach(([b], i) => { const a = P(b), c = i < 3 ? P('t' + (i + 1)) : tip; for (let q = 0; q < 3; q++) { const u = q / 3 + .12, m = a.map((v, x) => v + (c[x] - v) * u); shard(i % 2 ? ICE : CRAG, [m[0], m[1], m[2] - .06], j([m[0], m[1] + .10 - i * .02, m[2] - .34 + i * .05], .10), .065, b); } });
    for (let i = 0; i < 4; i++) shard(i % 2 ? PALE : ICE, tip, j([(i - 1.5) * .12, 2.60 - Math.abs(i - 1.5) * .06, -1.20 - (i % 2) * .2], .08), .065, 't3');
    // shaggy snow-fur on the neck, the chest and the fetlocks
    S.fur({ where: (p, n, b) => b === 'neck' || b === 'chest' && p[2] > .32 && n[1] < .5, flow: p => [p[0] * .5, -1, -.45], len: () => .24, width: .055, every: .10, seed: 3, tone: .05 });
    S.fur({ where: (p, n, b) => b.endsWith('M') && n[2] < .2, flow: () => [0, -1, -.4], len: () => .15, width: .038, every: .12, seed: 9 });
    // the way up: a shelf on the hide nearest each wanted place, on both sides
    this.holds = [];
    for (const [name, bone, want] of WAY) for (const s of [1, -1]) {
      const b = bone.replace(/^fl/, s > 0 ? 'fl' : 'fr'), w = [want[0] * s, want[1], want[2]]; let best = null, d = 1e9; for (const q of S.skin) { const e = Math.hypot(q.p[0] - w[0], q.p[1] - w[1], q.p[2] - w[2]); if (e < d) { d = e; best = q; } }
      const at = best.p.map((v, i) => v + best.n[i] * .055);
      const yaw = Math.atan2(best.n[0], best.n[2]), slab = new THREE.CylinderGeometry(.13, .10, .055, 6).scale(1.25, 1, .85).rotateY(yaw).translate(at[0], at[1], at[2]); S.add(slab, ICE, 5, b); for (const q of [-1, 0, 1]) shard(q ? DEEP : ICE, [at[0] + q * Math.cos(yaw) * .08, at[1] - .02, at[2] - q * Math.sin(yaw) * .08], [best.p[0] - best.n[0] * .06 + q * Math.cos(yaw) * .10, at[1] - .17 - (q ? 0 : .06), best.p[2] - best.n[2] * .06 - q * Math.sin(yaw) * .10], .045, b);
      this.holds.push({ name, side: s > 0 ? 'l' : 'r', bone: b, at: [at[0], at[1] + .03, at[2]] });
    }
    this.skin(S.build());
    for (const h of this.holds) h.point = this.mark(`hold_${h.name}_${h.side}`, h.bone, h.at);
    this.mark('eyeL', 'head', [.255, 1.30, 1.52]); this.mark('eyeR', 'head', [-.255, 1.30, 1.52]);
    this.mark('head', 'head', [0, 1.27, 1.3]); this.mark('chest', 'chest', [0, 1.25, .6]); this.mark('hips', 'hips', [0, 1.05, -.72]); this.mark('mouth', 'head', [0, 1.0, 1.65]);
    this.mark('haL', 'flP', [.57, .02, .75]); this.mark('haR', 'frP', [-.57, .02, .75]); this.mark('ftL', 'blP', [.44, .02, -.7]); this.mark('ftR', 'brP', [-.44, .02, -.7]);
    this.capsule('chest', [0, 1.1, -.7], [0, 1.3, .35], .42); this.capsule('head', [0, 1.2, 1.1], [0, 1.05, 1.55], .24);
    for (const [n, x, z] of [['pawL', .57, .62], ['pawR', -.57, .62], ['heelL', .44, -.78], ['heelR', -.44, -.78]]) this.capsule(n, [x, .05, z], [x, .75, z - .1], .2);
  }
  /** the i-th shelf of a side ('l' | 'r'), 0 at the paw; world position */
  hold(i, side = 'l', o = V()) { return this.at(`hold_${WAY[i][0]}_${side}`, o); }
  get rungs() { return WAY.length; }
  /** how hard he is shaking now, 0..1: whoever hangs on a shelf is thrown when it passes what his grip can take */
  shaking = 0;
  /** an eye (0 left, 1 right), where the core is struck */
  eye(i, o = V()) { return this.at(i ? 'eyeR' : 'eyeL', o); }

  moves(W, A, B, st) {
    W.turn *= .5; W.neck += .05; this.shaking = 0;
    if (st === 'broken' || st === 'kneel' || st === 'exec' || st === 'execDown') { W.y = -.40; W.neck = .50; W.head = -.22; W.jaw = .5; W.pitch = .10; }
    if (st === 'dying' || st === 'die') { const k = smooth(0, this.spec.fall, this.since), k2 = smooth(.8, this.spec.fall + .4, this.since); // the knees go first, then the head
      W.roll = .46 * k2; W.loose = 0; W.x = .30 * k2; W.y = -.68 * k; W.pitch = .20 * k - .10 * k2; W.neck = .45 * k2; W.head = -.16 * k2; W.jaw = .35 * k; W.tail = -1.1 * k2;
      for (const l of ['fl', 'fr']) W.feet[l] = [l === 'fl' ? .14 * k : -.14 * k, 0, .30 * k]; for (const l of ['bl', 'br']) W.feet[l] = [l === 'bl' ? .24 * k : -.24 * k, 0, .10 * k]; }
    if (!A) return; const x = A.t, h = SNOW_HITS[A.id];
    if (A.id === 'stompL' || A.id === 'stompR') { // the paw goes up slowly, hangs, and falls with the weight behind it
      const l = A.id === 'stompL' ? 'fl' : 'fr', s = l === 'fl' ? 1 : -1, up = smooth(.15, 1.1, x) * (1 - smooth(h - .14, h, x)), land = snap(x, h, .6);
      W.feet[l] = [s * .10 * up, .80 * up, .38 * up + .16 * (x >= h ? 1 - smooth(2.1, 2.7, x) : 0)]; W.roll = -s * .09 * up; W.x = -s * .14 * up; W.pitch = -.10 * up + .08 * land; W.y += -.10 * land; W.neck += -.20 * up + .18 * land; W.jaw = up * .5 + land; W.turn = 0;
    } else if (A.id === 'shake') { // like a soaked dog the size of a tower: the hips lead, the shoulders follow, the head last
      const k = smooth(.2, SNOW_HITS.shake, x) * (1 - smooth(2.4, 3.0, x)), a = x * 13; this.shaking = k;
      W.roll = Math.sin(a) * .20 * k; W.yaw = Math.sin(a - 1.1) * .10 * k; W.x = Math.sin(a + .6) * .09 * k; W.y += -.14 * smooth(0, .8, x) * (1 - smooth(2.6, 3.1, x)); W.neck += .12 * k; W.turn = Math.sin(a - 2.0) * 1.1 * k; W.head += Math.sin(a * .5) * .20 * k; W.jaw = .5 * k; W.tail = Math.sin(a - 2.6) * .6 * k;
    } else if (A.id === 'avalanche') { // up on its haunches and down with both forelegs: the snow runs
      const up = smooth(.2, 1.6, x) * (1 - smooth(h - .18, h, x)), land = x < h ? 0 : 1 - smooth(h + .4, h + 1.6, x);
      W.pitch = -.50 * up + .12 * land; W.y += .18 * up - .24 * land; W.z = -.18 * up + .12 * land; W.neck += -.35 * up + .30 * land; W.head += -.15 * up; W.jaw = Math.max(up, snap(x, h, .8)); W.turn = 0; W.tail = .5 * up;
      for (const l of ['fl', 'fr']) W.feet[l] = [0, 1.0 * up, .30 * up + .16 * land];
    }
  }
}
