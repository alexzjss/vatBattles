import { dress } from '../kit/dress.js';
import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, ADULT, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, skirt, longHair, wideSleeves, cord, bangs } from '../kit/ato1.js';
// Yae (1.5): the Grand Master of the violet lightning, mistress of the mansion in the snow. Very long rose hair with a high knot and a gold pin, violet eyes, a white high-necked robe with wide sleeves, a long plum skirt, a red cord sash.
// Original design: the reference gives the rose hair, the violet and the white and red.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, headK: .98, neckK: .92, wide: .008, armL: 1.10, browH: 1.3, browS: .02, slant: .07, eye: [1.18, 1.08], lid: .76 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f6dacb', hair = '#d96f82', tip = '#f4a8ae', white = '#eeeae8', shade = '#c4bccb', plum = '#46245e', plum2 = '#2c1640', violet = '#9a5cf0', red = '#a8283c', gold = '#d0a650';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .97, ny + .010 - y, sx + .06 - abs(x)))._relax(9).push(() => .012), { color: white, inner: shade, th: .006 });
  collar(b, 'neck', white, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .060, ny - .010, C * .058 + .004], [S * .055, ny + .058, C * .054 + .006]]; }, 30, .005, 0);
  collar(b, 'neck', gold, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny + .054, C * .055 + .006], [S * .056, ny + .064, C * .055 + .006]]; }, 30, .007, 4);
  // a short plum over-bodice, open at the throat, edged in gold
  b.mesh(body.clip((x, y, z) => min(y - 1.04, 1.30 - y - (z > 0 ? .9 * max(0, .06 - abs(x)) : 0) + .9 * max(0, abs(x) - .09) * .5, .2 - abs(x)))._relax(10).push(() => .024), { color: plum, inner: plum2, th: .007 });
  wideSleeves(b, A, { from: .07, to: -.04, r0: .056, r1: .105, drop: .20, color: white, inner: plum, trim: violet, band: .84 });
  both((s, n) => b.mesh(body.clip((x, y) => min(.011 - abs(x * s - (sx + .085)), y - 1.0)).push(() => .014), { color: red, th: .005 }));
  b.mesh(body.clip((x, y) => min(.99 - y, y - .10, .3 - abs(x))).push(() => .006), { color: '#2a2030', th: .004 });
  skirt(b, { y0: 1.02, y1: .11, r0: .150, r1: .270, color: plum, inner: plum2, gap: .06, trim: gold, hem: .022, rows: 30, follow: .8 });
  boots(b, A, { color: '#3a2038', sole: '#160a16', top: .20, off: .012, low: 1 });
  b.mesh(waist(A, .975, 1.075, .032), { color: '#d9d2d6', th: .010 }); for (const y of [1.020, 1.040]) b.mesh(waist(A, y - .005, y + .005, .046), { color: red, th: .006 });
  b.geo(new THREE.CylinderGeometry(.026, .026, .012, 6), 'spine', gold, 4, T(0, 1.030, .172, Math.PI / 2)); b.geo(new THREE.OctahedronGeometry(.016), 'spine', violet, 7, T(0, 1.030, .182, 0, 0, 0, [1, 1, .6]));
  for (const s of [1, -1]) cord(b, 'hips', red, [[s * .012, 1.015, .180], [s * .045, .92, .200], [s * .038, .80, .214]], .006);
  for (const s of [1, -1]) b.geo(new THREE.ConeGeometry(.013, .055, 7), 'hips', gold, 4, T(s * .038, .772, .216));
  { const D = dress(b, A); D.badge(violet, gold, { x: 0, y: 1.385, r: .017, off: .020 }); D.hang('obiL', .07, { z: -.19, len: .52, w: .085, color: red, y: 1.0 }); D.hang('obiR', -.07, { z: -.19, len: .46, w: .085, color: red, y: 1.0 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.06, nape: -.68 });
    lay(b, hair, tip, [[30, 10, 64, .046, .10, -.004], [58, 14, 64, .046, .14, -.006], [88, 16, 52, .042, .20, .010]], { seed: 61, k: 1.095, brow: .56, side: -.5, nape: -.86, swirl: 12 });
    bangs(b, hair, tip, [[-.006, 1.795, -.092, 1.640, .034, .040, -.026], [.004, 1.796, -.040, 1.666, .026, .044, -.012], [.010, 1.795, .040, 1.640, .024, .050, .012], [.018, 1.792, .096, 1.622, .032, .036, .022]], .148);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .104, 1.730, .050), V(s * .150, 1.630, .074), V(s * .118, 1.480, .100), V(s * .140, 1.330, .148)], .028, { th: .3, seg: 24 });
    longHair(b, hair, tip, { from: 76, to: 284, n: 16, y1: .98, w: .046, out: .175, wave: .018, flare: 1.18, seed: 5 });
    longHair(b, hair, tip, { from: 110, to: 250, n: 9, y1: 1.20, w: .044, out: .185, wave: .012, seed: 41 });
    // the high knot and its pin
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; strandlock(b, hair, tip, [V(Math.cos(a) * .020, 1.800, -.045), V(Math.cos(a) * .070, 1.855 + Math.sin(a) * .020, -.055 + Math.sin(a) * .05), V(Math.cos(a) * .052, 1.868, -.085 + Math.sin(a) * .04), V(Math.cos(a) * .010, 1.815, -.090)], .030, { th: .55, seg: 18 }); }
    b.geo(new THREE.CylinderGeometry(.0042, .0022, .24, 8), 'head', gold, 4, T(0, 1.842, -.062, 0, .2, 1.36));
    b.geo(new THREE.TorusGeometry(.022, .0048, 6, 22), 'head', gold, 4, T(-.122, 1.868, -.060, 0, 1.2, 0)); b.geo(new THREE.OctahedronGeometry(.016), 'head', violet, 7, T(-.122, 1.868, -.060));
    for (const [y, x] of [[1.818, -.128], [1.800, -.118]]) b.geo(new THREE.OctahedronGeometry(.007), 'head', violet, 7, T(x, y, -.050, 0, 0, 0, [.7, 1.6, .7]));
    for (const s of [1, -1]) { b.geo(new THREE.CylinderGeometry(.0018, .0018, .040, 5), 'head', gold, 4, T(s * .112, 1.585, .020)); b.geo(new THREE.OctahedronGeometry(.014), 'head', violet, 7, T(s * .112, 1.553, .020, 0, 0, 0, [.7, 1.5, .7])); }
  });
  return { id: 'yae', A, b, scale: .975, lift: .045, sho: sx + .01, weapon: null, face: { skin, blush: '#e89aa0', lash: '#4a1c34', brow: '#a84a62', eye: { col: '#9a62e8', dark: '#3a1878', light: '#e4ccff' }, iris: 1.0, sheet: 1, mouthW: 38 }, cloth: [] };
};
