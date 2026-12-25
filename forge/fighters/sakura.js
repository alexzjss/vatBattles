import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, skirt, panel, longHair, wideSleeves, cord, bangs } from '../kit/ato1.js';
import { bodice, armCloth, hands, legsClose, foxEars, blossom } from '../kit/l3c.js';
// 318, Sakura: very long rose hair, the ears of a fox, violet eyes. A white wrapped top edged in rose red, a wine skirt split at the side, separate
// white sleeves that leave the shoulders bare, one dark stocking and one bound shin, a charm with a violet stone at her temple.
// Original design: the reference gives the rose, the white, the fox ears and the violet.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, headK: 1.0, neckK: .92, armL: 1.09, browH: 1.35, browS: .03, slant: .07, eye: [1.20, 1.24], lid: .80 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f7dbce', hair = '#d27f92', tip = '#f6c3c6', white = '#ddd8d6', shade = '#b8aebc', wine = '#6e1f3c', wine2 = '#3e0f22', rose = '#99304a', violet = '#8c5ae0', gold = '#b8934e', dark = '#2a1c28';
  skull(b, A, hair, skin); hands(b, A, skin, sx - .03);
  // the wrapped top: one side over the other
  bodice(b, A, white, { y0: .99, y1: 1.43, wide: .005, inner: shade, cut: (x, y, z) => z > 0 ? 1.325 + 1.15 * abs(x - .012) - y : 1 });
  b.mesh(skinPart(A, (x, y) => min(y - 1.25, ny + .02 - y, .12 - abs(x))).push(() => -.002), { color: skin, mat: 1 });
  cord(b, 'chest', rose, [[-.105, 1.455, .070], [-.060, 1.400, .128], [.012, 1.325, .150], [.085, 1.225, .140], [.130, 1.135, .100]], .011);
  cord(b, 'chest', rose, [[.105, 1.450, .070], [.072, 1.395, .122], [.034, 1.345, .146]], .011);
  collar(b, 'neck', dark, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .051, ny + .022, C * .050 + .004], [S * .050, ny + .040, C * .049 + .004]]; }, 30, .005, 0);
  blossom(b, 'neck', [0, ny + .028, .060], '#f2a8b8', gold, { r: .016 });
  // the separate sleeves, tied above the elbow with red cord
  wideSleeves(b, A, { from: .155, to: -.03, r0: .042, r1: .100, drop: .19, color: white, inner: rose, trim: rose, band: .86 });
  for (const s of [-1, 1]) armCloth(b, A, rose, { from: sx + .148, to: sx + .172, off: .013, side: s > 0 ? 'L' : 'R' });
  // the wide sash, the short split skirt and the long cloth behind it
  b.mesh(waist(A, .965, 1.095, .030), { color: wine, th: .012 }); for (const y of [1.030, 1.048]) b.mesh(waist(A, y - .004, y + .004, .045), { color: gold, th: .005, mat: 4 });
  for (const s of [1, -1]) b.geo(new THREE.TorusGeometry(.055, .018, 8, 22), 'spine', rose, 0, T(s * .062, 1.045, -.165, .25, 0, s * .55, [1.15, .68, .6])); b.geo(new THREE.SphereGeometry(.030, 12, 8), 'spine', wine, 0, T(0, 1.035, -.172));
  legsClose(b, A, wine2, { y0: .80 });
  b.mesh(skinPart(A, (x, y) => min(.81 - y, y - .09, .3 - abs(x))), { color: skin, mat: 1 });
  skirt(b, { y0: 1.02, y1: .60, r0: .158, r1: .255, color: wine, inner: wine2, gap: .34, trim: white, hem: .045, off: .006, rows: 16, wave: .014 });
  // one dark stocking over the knee, the other shin bound in white
  b.mesh(body.clip((x, y) => min(.66 - y, y - .09, x - .004, .3 - x)).push(() => .004), { color: dark, th: .003 });
  b.mesh(body.clip((x, y) => min(.68 - y, y - .645, x - .004, .3 - x)).push(() => .008), { color: rose, th: .005 });
  b.mesh(body.clip((x, y) => min(.42 - y, y - .09, -x - .004, .3 + x)).push((x, y, z) => .009 + .0035 * abs(Math.sin(y * 105 + Math.atan2(z, abs(x) - .09) * 1.5))), { color: white, th: .003 });
  b.mesh(body.clip((x, y) => min(.43 - y, y - .40, -x - .004, .3 + x)).push(() => .016), { color: rose, th: .005 });
  boots(b, A, { color: '#3a1a28', sole: '#140a10', top: .14, off: .012, low: 1, strap: rose });
  cord(b, 'hips', rose, [[.10, 1.00, .175], [.16, .90, .215], [.155, .78, .235]], .0065); blossom(b, 'hips', [.155, .765, .242], '#f2a8b8', gold, { r: .022 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.04, nape: -.68 });
    lay(b, hair, tip, [[30, 10, 64, .048, .12, -.004], [58, 14, 64, .048, .18, -.004], [88, 16, 54, .044, .26, .012]], { seed: 18, k: 1.095, brow: .56, side: -.48, nape: -.86, swirl: 16 });
    bangs(b, hair, tip, [[-.012, 1.795, -.096, 1.636, .032, .042, -.018], [-.002, 1.796, -.050, 1.650, .028, .050, -.008], [.012, 1.795, .006, 1.612, .020, .055, .020], [.020, 1.794, .056, 1.655, .028, .048, .016], [.030, 1.790, .100, 1.620, .032, .038, .016]], .150);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .102, 1.730, .050), V(s * .168, 1.620, .074), V(s * .128, 1.450, .110), V(s * .165, 1.280, .150)], .032, { th: .3, seg: 26 });
    longHair(b, hair, tip, { from: 84, to: 276, n: 18, y1: .90, w: .052, out: .185, wave: .030, flare: 1.34, seed: 23 });
    longHair(b, hair, tip, { from: 108, to: 252, n: 11, y1: 1.14, w: .048, out: .205, wave: .022, flare: 1.2, seed: 61 });
    foxEars(b, hair, '#f4b8bc', '#5a2238', { x: .080, y: 1.775, h: .150, r: .056 });
    // the charm at her left temple and its long tassel
    b.geo(new THREE.BoxGeometry(.040, .046, .012), 'head', gold, 4, T(.128, 1.700, .045, 0, .9, .18)); b.geo(new THREE.OctahedronGeometry(.015), 'head', violet, 7, T(.136, 1.700, .050, 0, .9, 0, [1, 1.2, .6]));
    b.geo(new THREE.CylinderGeometry(.0022, .0022, .070, 5), 'head', rose, 5, T(.136, 1.645, .050)); b.geo(new THREE.ConeGeometry(.012, .048, 8), 'head', rose, 5, T(.136, 1.590, .050));
  });
  const cloth = [panel('tailL', { a: 158, w: .12, y: 1.02, len: .66, r: .200, color: white, inner: rose, trim: rose }), panel('tailR', { a: -158, w: .12, y: 1.02, len: .66, r: .200, color: white, inner: rose, trim: rose })];
  return { id: 'sakura', A, b, scale: .965, lift: .025, sho: sx + .01, weapon: null, face: { skin, blush: '#ea98a2', lash: '#4a1c34', brow: '#a85a70', eye: { col: '#8e68d8', dark: '#2e1a68', light: '#dccaff' }, iris: 1.05, sheet: 1, mouthW: 36 }, cloth };
};
