// The mount of John, the Ghost Rider (1.5): a black horse burning at mane, tail and hooves. The fire is vfx/ato1Fx.js (HorseFire), which reads fig.fires.
// The rider sits on the point 'seat' (as combat/hunts/horse.js seats the Horseman). state: 'rear' to rear up, 'die' / 'dying' to fall and burn away.
import * as THREE from 'three';
import { Quad } from './quad.js'; import { Sculpt, cone, ell, dice } from './sculpt.js'; import { smooth, TAU } from '../../core/math.js';

const HIDE = '#1b161c', SOFT = '#2a2026', HOOF = '#0b090a', CHAR = '#3a2420', LEATHER = '#3a2014', IRON = '#4a4650', EMBER = '#ff6a12', CORE = '#ffd45a';
const J = {
  root: [null, [0, 1.22, -.05]], hips: ['root', [0, 1.32, -.52]], chest: ['root', [0, 1.34, .38]], neck: ['chest', [0, 1.46, .66]], neck2: ['neck', [0, 1.76, .88]], head: ['neck2', [0, 2.02, 1.04]], jaw: ['head', [0, 1.93, 1.10]],
  t0: ['hips', [0, 1.46, -.84]], t1: ['t0', [0, 1.38, -1.08]], t2: ['t1', [0, 1.12, -1.24]], t3: ['t2', [0, .82, -1.30]],
};
for (const [l, s] of [['fl', 1], ['fr', -1]]) Object.assign(J, { [l + 'U']: ['chest', [s * .18, 1.24, .54]], [l + 'L']: [l + 'U', [s * .20, .94, .42]], [l + 'M']: [l + 'L', [s * .19, .52, .50]], [l + 'P']: [l + 'M', [s * .19, .09, .51]] });
for (const [l, s] of [['bl', 1], ['br', -1]]) Object.assign(J, { [l + 'U']: ['hips', [s * .18, 1.28, -.58]], [l + 'L']: [l + 'U', [s * .22, .94, -.38]], [l + 'M']: [l + 'L', [s * .20, .58, -.72]], [l + 'P']: [l + 'M', [s * .20, .09, -.64]] });

export class FlameHorse extends Quad {
  constructor({ size = 1.05 } = {}) {
    super({ size, out: .007, joints: J, tail: ['t0', 't1', 't2', 't3'], neck: ['neck', 'neck2'], breath: .32, reach: 1.4, kneel: .3, gape: .3, lie: [.4, .92], fall: 1.1, wagRate: 2.4, curl: [0, 0, 0, 0],
      gait: { walk: 1.6, run: 7.5, stride: 1.7, lift: .17, walkPhase: [0, .5, .75, .25], runPhase: [.12, 0, .62, .52] } });
    const P = n => J[n][1], tip = [0, .50, -1.30];
    const trunk = [
      ell('chest', [0, 1.28, .42], [.29, .36, .36]), ell('chest', [0, 1.42, .30], [.19, .24, .30]), cone('root', [0, 1.30, .25], [0, 1.30, -.35], .285, .275), ell('hips', [0, 1.33, -.55], [.30, .33, .37]),
      cone('neck', [0, 1.36, .58], P('neck2'), .23, .14), cone('neck2', P('neck2'), [0, 2.00, 1.02], .14, .11),
      ell('head', [0, 2.02, 1.09], [.125, .14, .14]), cone('head', [0, 2.00, 1.12], [0, 1.73, 1.40], .11, .062), ell('head', [0, 1.73, 1.40], [.075, .065, .085]),
      cone('t0', P('t0'), P('t1'), .075, .055), cone('t1', P('t1'), P('t2'), .055, .04),
    ];
    for (const l of ['fl', 'fr', 'bl', 'br']) {
      const [U, L, M, F] = ['U', 'L', 'M', 'P'].map(s => P(l + s)), back = l[0] === 'b';
      trunk.push(cone(l + 'U', U, L, back ? .20 : .16, back ? .095 : .085), cone(l + 'L', L, M, back ? .095 : .085, .052), cone(l + 'M', M, F, .048, .045), ell(l + 'M', M, [.062, .07, .068]), ell(l + 'P', [F[0], F[1] + .01, F[2]], [.062, .06, .07]));
    }
    const paint = (p, n, b) => b === 'head' && p[1] < 1.83 ? SOFT : n[1] < -.45 && p[1] > .9 ? SOFT : p[1] < .45 ? CHAR : HIDE;
    const S = new Sculpt(n => this.boneIndex(n)).body(trunk, { cell: .022, k: .08, blend: .045, paint });
    S.body([cone('jaw', [0, 1.91, 1.10], [0, 1.70, 1.35], .075, .042)], { cell: .012, k: .02, paint: () => SOFT });
    const R = dice(29), box = (c, x, y, z, w, h, d, bone, rx = 0) => S.add(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), c, 5, bone);
    const rod = (c, a, b, r, bone, m = 5) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); S.add(new THREE.CylinderGeometry(r, r, L, 5).applyMatrix4(new THREE.Matrix4().compose(A.addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))), c, m, bone); };
    for (const s of [-1, 1]) {
      S.spike(HIDE, [s * .075, 2.12, 1.05], [s * .105, 2.31, 1.00], .045, 'head', { sides: 5, belly: .7 });
      S.add(new THREE.SphereGeometry(.030, 8, 6).scale(.7, .8, 1.1).translate(s * .108, 2.035, 1.17), EMBER, 7, 'head', false);
      S.add(new THREE.SphereGeometry(.014, 6, 5).translate(s * .122, 2.04, 1.185), CORE, 7, 'head', false);
      S.add(new THREE.SphereGeometry(.018, 6, 5).translate(s * .052, 1.745, 1.465), '#a82a06', 7, 'head', false); // embers in the nostrils
      // bridle: cheek strap, noseband, rein to the saddle
      rod(LEATHER, [s * .118, 2.10, 1.09], [s * .095, 1.84, 1.31], .010, 'head'); rod(LEATHER, [s * .095, 1.84, 1.31], [0, 1.90, 1.36], .011, 'head'); S.add(new THREE.TorusGeometry(.028, .007, 5, 10).rotateY(Math.PI / 2).translate(s * .09, 1.80, 1.31), IRON, 4, 'head');
      rod(IRON, [s * .10, 1.79, 1.29], [s * .15, 1.76, .84], .009, 'neck2'); rod(IRON, [s * .15, 1.76, .84], [s * .17, 1.66, .24], .009, 'neck');
      // stirrup and the broad strap under the belly
      rod(LEATHER, [s * .30, 1.52, .02], [s * .37, 1.04, .06], .018, 'chest'); S.add(new THREE.TorusGeometry(.065, .013, 5, 12).rotateY(Math.PI / 2).translate(s * .37, .97, .06), IRON, 4, 'chest');
      box(LEATHER, s * .28, 1.30, .14, .035, .42, .09, 'chest'); box(LEATHER, s * .22, 1.55, .0, .12, .06, .50, 'chest');
      for (const l of [s > 0 ? 'fl' : 'fr', s > 0 ? 'bl' : 'br']) { const h = P(l + 'P'); S.add(new THREE.CylinderGeometry(.068, .092, .10, 9).translate(h[0], .05, h[2] + .015), HOOF, 4, l + 'P', false); S.add(new THREE.TorusGeometry(.083, .008, 5, 14).rotateX(Math.PI / 2).translate(h[0], .015, h[2] + .015), EMBER, 7, l + 'P', false); }
    }
    // the saddle: a deep seat, high at both ends, over a long dark blanket
    box('#2a0d0a', 0, 1.585, -.02, .44, .035, .66, 'chest'); S.add(new THREE.SphereGeometry(.2, 12, 8).scale(1, .34, 1.45).translate(0, 1.64, .0), LEATHER, 5, 'chest', false); box(LEATHER, 0, 1.71, .26, .16, .13, .07, 'chest', -.3); box(LEATHER, 0, 1.70, -.28, .26, .12, .07, 'chest', .35); S.add(new THREE.SphereGeometry(.035, 8, 6).translate(0, 1.79, .285), IRON, 4, 'chest', false);
    // a chain across the chest
    for (let i = 0; i < 15; i++) { const a = -1.2 + i / 14 * 2.4; S.add(new THREE.TorusGeometry(.036, .009, 5, 9).rotateX(i % 2 ? Math.PI / 2 : 0).rotateY(a).translate(Math.sin(a) * .29, 1.30 - Math.cos(a) * .12, .50 + Math.cos(a) * .30), IRON, 4, 'chest'); }
    // mane, forelock and tail: black hair, and the fire grows out of it
    this.fires = []; const fire = (bone, p, s) => this.fires.push({ point: this.mark('fire' + this.fires.length, bone, p), size: s * this.size });
    const lock = (bone, a, b, r) => S.spike('#120d10', a, b, r, bone, { sides: 4, squash: .45, belly: .7 });
    for (let i = 0; i < 16; i++) { const u = i / 15, a = [0, 2.14 - u * .58, 1.02 - u * .64 - Math.sin(u * 3.14) * .02], bone = u < .25 ? 'neck2' : u < .7 ? 'neck' : 'chest'; lock(bone, a, [(R() - .5) * .18, a[1] + .10 - u * .05, a[2] - .26], .05); if (i % 2 === 0) fire(bone, [0, a[1] + .02, a[2] - .06], .34 - u * .08); }
    lock('head', [0, 2.15, 1.08], [.02, 2.10, 1.27], .045); fire('head', [0, 2.16, 1.08], .2);
    ['t0', 't1', 't2', 't3'].forEach((b, i) => { const a = P(b), c = i < 3 ? P('t' + (i + 1)) : tip; for (let q = 0; q < 6; q++) lock(b, [(R() - .5) * .1, a[1], a[2]], [c[0] + (R() - .5) * (.16 + i * .05), c[1] - .08 + (R() - .5) * .2, c[2] - .10 - R() * .12], .045); fire(b, [0, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2 - .05], .40 + i * .04); });
    for (const l of ['fl', 'fr', 'bl', 'br']) { const h = P(l + 'P'); fire(l + 'P', [h[0], .10, h[2] - .03], .24); fire(l + 'M', [h[0], .26, (h[2] + P(l + 'M')[2]) / 2 - .05], .13); }
    for (const s of [-1, 1]) fire('head', [s * .05, 1.75, 1.47], .08);
    this.skin(S.build());
    this.mark('seat', 'chest', [0, 1.66, 0]); this.mark('head', 'head', [0, 1.95, 1.2]); this.mark('chest', 'chest', [0, 1.3, .45]); this.mark('mouth', 'head', [0, 1.72, 1.45]);
    this.capsule('chest', [0, 1.3, -.55], [0, 1.32, .45], .33); this.capsule('head', [0, 1.6, .75], [0, 1.95, 1.2], .16);
  }
  moves(W, A, B, st) {
    W.turn *= .6; W.tail *= .5;
    if (st === 'rear') { // up on the hind legs, forelegs beating, and down again
      const t = this.since, k = smooth(0, .55, t) * (1 - smooth(1.5, 2.0, t));
      W.pitch = -.80 * k; W.y = .22 * k; W.z = -.30 * k; W.neck = .30 * k; W.head = .35 * k; W.jaw = k; W.turn = 0;
      W.feet.fl = [0, .95 * k + Math.sin(t * 11) * .18 * k, .06 * k]; W.feet.fr = [0, .95 * k - Math.sin(t * 11) * .18 * k, .06 * k]; W.feet.bl = [.03, 0, -.04]; W.feet.br = [-.03, 0, -.04];
    }
    const dead = st === 'die' || st === 'dying'; this.u.uDissolve.value = dead ? smooth(1.3, 3.2, this.since) : 0; this.burn = dead ? 1 + smooth(0, 1.2, this.since) * .45 - smooth(2.2, 3.4, this.since) * 1.45 : 1;
  }
}
