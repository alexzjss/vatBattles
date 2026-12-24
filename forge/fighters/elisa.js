import { dress } from '../kit/dress.js';
import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, rolled, trousers, near } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, longHair, skirt, cord, bangs } from '../kit/ato1.js';
// Elisa (1.5): Yae's daughter who rules heat and cold. Tall and composed, long straight silver-blue hair with a fall of fringe over one eye, a pale long vest split at the sides over dark clothes, thin gold edges, red tassels.
// Original design: the reference gives the silver hair and the white, dark, gold and red.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, headK: .99, neckK: .92, wide: .010, armL: 1.10, browH: 1.2, browS: .02, slant: .09, eye: [1.14, 1.00], lid: .74 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f5ddd2', hair = '#ccd4e6', tip = '#eef3fc', root = '#a8b0c8', pale = '#dcdee8', pale2 = '#a8acc0', dark = '#23222e', dark2 = '#151520', gold = '#c8a45c', red = '#b02038';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .09)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .008 - y, sx + .02 - abs(x)))._relax(9).push(() => .009), { color: dark, inner: dark2, th: .005 });
  b.mesh(body.clip((x, y) => min(abs(x) - (sx + .075), wx - .012 - abs(x), y - 1.0)).push(() => .007), { color: '#2e2c3e', th: .004 });
  collar(b, 'neck', dark, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .061, ny - .012, C * .059 + .004], [S * .055, ny + .054, C * .054 + .006]]; }, 30, .005, 0);
  collar(b, 'neck', gold, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny + .050, C * .055 + .006], [S * .056, ny + .059, C * .055 + .006]]; }, 30, .006, 4);
  b.mesh(body.clip((x, y) => min(.985 - y, y - .10, .3 - abs(x))).push(() => .007), { color: '#2a2838', th: .004 });
  // the long vest: high at the neck, closed to the waist, falling in a front and a back panel
  b.mesh(body.clip((x, y, z) => min(y - .97, ny - .020 - y - (z > 0 ? .5 * max(0, .07 - abs(x)) : 0), .155 - abs(x) + max(0, 1.1 - y) * .3))._relax(10).push(() => .022), { color: pale, inner: pale2, th: .007, colorFn: (x, y, z, c) => z > 0 && abs(abs(x) - .030 - .040 * Math.sin((y - 1.0) * 11)) < .006 ? c.set(gold) : c });
  for (const gap of [0]) { skirt(b, { y0: .99, y1: .34, r0: .162, r1: .230, color: pale, inner: pale2, gap: 0, trim: gold, hem: .03, rows: 26, colorFn: (x, y, z, c) => (abs(x) > .135 ? c.set(dark) : c), off: .004, n: 72 }); }
  // half sleeves of pale cloth, set apart from the shoulder
  both((s, n) => { rolled(b, 'up' + n, sx + .068, sx + .175, J['up' + n], s, [[0, .040], [.15, .056], [.85, .062], [1, .046]], pale, 24); rolled(b, 'up' + n, sx + .072, sx + .086, J['up' + n], s, [[0, .050], [.5, .060], [1, .050]], gold, 22, 4); rolled(b, 'up' + n, sx + .160, sx + .174, J['up' + n], s, [[0, .058], [.5, .068], [1, .056]], red, 22); rolled(b, 'fw' + n, wx - .075, wx - .050, J['ha' + n], s, [[0, .028], [.5, .036], [1, .028]], gold, 20, 4); });
  boots(b, A, { color: dark, sole: '#08080e', top: .46, off: .011, cuff: pale, strap: gold });
  b.mesh(waist(A, .975, 1.040, .032), { color: dark2, th: .010 }); b.mesh(waist(A, 1.000, 1.014, .046), { color: gold, th: .005, mat: 4 });
  // a knot at the throat and the red tassels
  b.geo(new THREE.TorusGeometry(.024, .006, 6, 4), 'chest', gold, 4, T(0, ny - .095, .150, -.1, 0, .785)); b.geo(new THREE.OctahedronGeometry(.012), 'chest', '#9ad8f0', 7, T(0, ny - .095, .154));
  const tassel = (bone, x, y, z) => { b.geo(new THREE.SphereGeometry(.014, 10, 8), bone, red, 0, T(x, y, z)); b.geo(new THREE.ConeGeometry(.020, .085, 9), bone, red, 0, T(x, y - .052, z)); b.geo(new THREE.TorusGeometry(.010, .003, 5, 10), bone, gold, 4, T(x, y - .012, z, 1.5708)); };
  for (const s of [1, -1]) { cord(b, 'chest', red, [[s * .062, ny + .006, .058], [s * .105, ny - .065, .140], [s * .060, ny - .100, .150], [s * .010, ny - .095, .152]], .0058); cord(b, 'hips', red, [[s * .130, 1.01, .140], [s * .165, .96, .165], [s * .168, .91, .175]], .0055); tassel('hips', s * .168, .895, .178); }
  { const D = dress(b, A); D.hang('elisaL', .13, { z: -.20, len: .55, w: .07, color: dark, y: 1.0, trim: gold }); D.hang('elisaR', -.13, { z: -.20, len: .55, w: .07, color: dark, y: 1.0, trim: gold }); }
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, brow: .50, side: -.06, nape: -.66 });
    lay(b, hair, tip, [[30, 10, 66, .048, .04, 0], [58, 14, 64, .048, .05, 0], [88, 16, 52, .042, .08, 0]], { seed: 91, k: 1.09, brow: .56, side: -.48, nape: -.86, swirl: 5 });
    // parted on her left; the long side of the fringe falls over her right eye
    bangs(b, hair, tip, [[.038, 1.790, -.062, 1.560, .036, .046, -.030], [.040, 1.788, -.096, 1.545, .034, .040, -.028], [.042, 1.790, -.028, 1.612, .028, .050, -.018], [.042, 1.790, .070, 1.690, .022, .032, .022], [.044, 1.788, .100, 1.640, .024, .028, .024]], .150);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .104, 1.728, .050), V(s * .140, 1.610, .070), V(s * .126, 1.450, .110), V(s * .132, 1.290, .168)], .030, { th: .28, seg: 26 });
    longHair(b, hair, tip, { from: 76, to: 284, n: 16, y1: .86, w: .046, out: .180, seed: 23, len: .06 });
    longHair(b, hair, tip, { from: 108, to: 252, n: 9, y1: 1.10, w: .044, out: .190, seed: 67 });
    // one ornament on the left and the red drops at the ears
    b.geo(new THREE.TorusGeometry(.030, .005, 6, 24, 4.4), 'head', gold, 4, T(.125, 1.752, -.010, 0, 1.45, 2.2)); b.geo(new THREE.OctahedronGeometry(.012), 'head', '#9ad8f0', 7, T(.132, 1.752, -.010));
    for (let i = 0; i < 3; i++) b.geo(new THREE.ConeGeometry(.008, .060 - i * .010, 4), 'head', gold, 4, T(.130, 1.792 - i * .012, -.035 - i * .022, -.9 - i * .3));
    for (const s of [1, -1]) { b.geo(new THREE.SphereGeometry(.009, 8, 6), 'head', red, 0, T(s * .114, 1.580, .022)); b.geo(new THREE.ConeGeometry(.012, .048, 8), 'head', red, 0, T(s * .114, 1.548, .022)); }
  });
  return { id: 'elisa', A, b, scale: .975, lift: .055, sho: sx + .01, weapon: null, face: { skin, blush: '#dfa4a6', lash: '#3a4060', brow: '#8c94b4', eye: { col: '#7aa4c8', dark: '#2a4668', light: '#e0f4ff' }, iris: .92, sheet: 1, mouthW: 40 }, cloth: [] };
};
