import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, span, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { printer } from '../kit/suit.js'; import { lay, mane, forelock, strandlock, lower } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, jaw: [.006, .94], browS: .4, browY: -.004, browH: 2.4, slant: .12, eye: [1.24, 1.50] }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(8), green = '#20463a', wh = '#e6dfdc', skin = '#efb68e', hair = '#36353c', tip = '#45444d';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(ex - .12)), { color: skin, mat: 1 });
  // uniform worn open to the breastbone, scars everywhere
  const vee = prof([1.185, 0], [1.24, .024], [1.36, .058], [1.47, .078]), bare = (x, y, z) => z > 0 && y > 1.185 ? vee(y) - abs(x) : -1; b.mesh(skinPart(A, (x, y, z) => min(bare(x, y, z) + .035, min(y - 1.15, ny + .02 - y))), { color: skin, mat: 1 });
  { const K = printer(b, body, J).claw, sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.405, -22], [1.315, 26], .0055, .006); S('trunk', 1, [1.30, -20], [1.345, 10], .0042); S('trunk', 1, [1.262, -9], [1.232, 11], .0038);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  b.mesh(body.clip((x, y, z) => min(y - .95, sx + .03 - abs(x), ny + .012 - y, -bare(x, y, z))).push(() => .013), { color: green, th: .005, inner: '#122a22', sim: { grow: (x, y) => .06 * smooth(1.4, 1.2, y), pin: (x, y, z) => max(smooth(1.38, 1.46, y), near(y, .96, .03), z > 0 && abs(x - .01) < .02 ? .9 : 0, smooth(-.03, -.012, bare(x, y, z))) } });
  b.mesh(body.clip((x, y, z) => min(.0035 - abs(x - .022), z, y - .98, 1.18 - y)).push(() => .0195), { color: '#0e2019', mat: 5, th: .003 }); for (let i = 3; i < 5; i++) { const y = 1.41 - i * .078, z = [.117, .139, .141, .133, .128][i]; b.geo(new THREE.SphereGeometry(.0125, 14, 10), 'chest', '#d9d4dc', 4, T(-.002, y, z, 0, 0, 0, [1, 1, .55])); b.geo(new THREE.TorusGeometry(.0125, .0026, 5, 14), 'chest', '#8b8894', 4, T(-.002, y, z)); }
  const cg = (y0, y1, r0, c, th) => collar(b, 'neck', c, t => { const a = (180 - 138 * t) * DEG, f = abs(t) ** 3, S = Math.sin(a), C = Math.cos(a); return [[S * (.08 + r0), ny - .016 + y0, C * (.074 + r0) + .004 + f * .006], [S * (.083 + r0) + Math.sign(t) * f * .008, ny - .016 + y1 + f * .006, C * (.077 + r0) + .008 + f * .012]]; }, 30, th, 5); cg(0, .056, 0, green, .006); cg(.05, .064, .001, '#d2cdd6', .009);
  // baggy trousers gathered into shin wraps
  b.mesh(trousers(A, { top: 1.0, bot: .3, k: prof([.3, .012], [.36, .06], [.46, .085], [.7, .06], [.88, .024], [1.0, .008]) }), { color: green, th: .005, sim: { grow: (x, y) => .06 + .2 * smooth(.9, .6, y), pin: (x, y) => max(smooth(.965, .985, y), smooth(.325, .31, y)), drop: .5 } });
  b.mesh(waist(A, .982, 1.03, .032), { color: '#f0ebee', th: .012, mat: 5 }); buckle(b, 1.006, .152, '#b9b8c4', '#f0ebee'); for (const x of [-.09, .09, -.14, .14]) loop(b, A, x, 1.006, '#cfc9d0');
  b.mesh(body.clip((x, y) => min(.35 - y, y - .1)).push((x, y) => .008 + .004 * Math.sin(y * 150 + x * 12)), { color: '#e9e2e0', mat: 6 }); boots(b, A, { color: '#265343', sole: '#e8e3e2', top: .118, off: .006, low: 1 });
  // haori: wide sleeves to the elbow, open front, hem over the hips
  const open = prof([.88, .15], [.95, .135], [1.1, .112], [1.2, .106], [1.38, .098], [1.5, .078]), slv = prof([sx - .02, .022], [sx + .06, .036], [ex - .03, .07], [ex + .05, .088]);
  b.mesh(span(body.clip((x, y, z) => min(y - .945, ex + .035 - abs(x), ny + .014 - y, z > 0 && abs(x) < .22 ? abs(x) - open(y) : 1)))._relax(20).push((x, y, z, i, nx, ny_) => { const ax = abs(x); return ax > sx + .02 ? [slv(ax), 0, [0, ny_ < 0 ? -.05 * smooth(sx + .03, ex, ax) : 0, 0]] : ax > sx - .02 ? slv(ax) : [.024 + .05 * smooth(1.35, .95, y) + (z < 0 ? .045 * smooth(1.12, .98, y) : 0), 0, [x * .25 * smooth(1.1, .95, y), -.075 * smooth(1.12, .95, y), 0]]; }), { color: wh, th: .008, inner: '#a8a0aa', sim: { grow: (x, y) => abs(x) > sx + .05 ? .06 : .01, pin: (x, y) => abs(x) > sx + .03 ? .35 : .9, frames: 26, len: .013 } });
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75);
    lay(b, hair, tip, [[96, 13, 50, .038, .60, .010], [74, 13, 58, .042, .78, .020], [50, 12, 60, .044, .80, .030]], { seed: 7, k: 1.15, swirl: 14, tilt: 18 }); // sides and nape fall, only the crown stands
    mane(b, hair, tip, [[34, [104, 134, 166], .10, .050, .5, .1, .6], [52, [84, 118, 152, 180], .10, .050, .55, .45, .5], [68, [[-16], [8], [30], 58, 104, 150], .085, .046, .65, .65, .35]], { seed: 7 });
    forelock(b, hair, tip, [[-78, -.128, 1.612, .034, .02], [-52, -.112, 1.665, .044, .05], [-24, -.052, 1.648, .050, .07, -.012], [2, .014, 1.606, .050, .085, .014], [30, .072, 1.662, .048, .07, .012], [54, .118, 1.65, .044, .05], [78, .130, 1.606, .034, .02]]);
    lower(b, 0.74);
  });
  return { id: 'mikhail', A, b, scale: 0.962, lift: .055, sho: sx + .01, inkBody: .5, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .92, scars: 1 }, cloth: [] };
};
