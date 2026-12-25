import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, skirt, longHair, cord, bangs } from '../kit/ato1.js';
import { sleeves, sheet, horns } from '../kit/l1.js';
import { bodice, armCloth, hands, legsClose, pointedEars } from '../kit/l3c.js';
// 316, Hayasaka, the demon princess: silver hair to the hips, long pointed ears, two dark horns swept back, red eyes. A black sleeveless bodice with a
// wine sash, a long pale ash coat lined in black slipping off both shoulders, black legs in tall boots, loose red ribbons.
// Original design: the reference gives the silver, the black, the pale coat and the red.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .10, headK: .99, neckK: .92, armL: 1.10, slant: .10, browS: .10, eye: [1.18, 1.14], lid: .72 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f0d6cc', hair = '#b9bcc9', tip = '#eef0f6', black = '#17151c', black2 = '#0d0c12', wine = '#7c1426', red = '#c01c30', ash = '#a29ea0', iron = '#8d8a96', horn = '#2a2028';
  skull(b, A, hair, skin); hands(b, A, skin, sx - .02);
  // bare shoulders: the bodice is cut straight under the collarbones and held by a band at the throat
  bodice(b, A, black, { y1: 1.405, wide: -.012, inner: black2 });
  collar(b, 'neck', black, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny + .006, C * .054 + .006], [S * .055, ny + .046, C * .053 + .006]]; }, 30, .006, 0);
  for (const s of [-1, 1]) cord(b, 'chest', black, [[s * .030, ny + .012, .060], [s * .062, 1.425, .105], [s * .078, 1.395, .122]], .0075);
  b.geo(new THREE.OctahedronGeometry(.017), 'neck', red, 7, T(0, ny + .024, .066, 0, 0, 0, [.8, 1.2, .6]));
  // long black gloves to above the elbow
  armCloth(b, A, black, { from: sx + .085, to: wx - .012, off: .006 });
  for (const s of [-1, 1]) armCloth(b, A, wine, { from: sx + .085, to: sx + .112, off: .012, side: s > 0 ? 'L' : 'R' });
  legsClose(b, A, '#201c28');
  b.mesh(waist(A, .975, 1.085, .024), { color: wine, th: .010 }); b.mesh(waist(A, 1.022, 1.038, .038), { color: black, th: .006, mat: 5 });
  b.geo(new THREE.TorusGeometry(.026, .007, 6, 6), 'spine', iron, 4, T(0, 1.030, .175));
  // the coat: off the shoulders, so that it starts under the armpits, open all the way down
  b.mesh(body.clip((x, y, z) => min(y - .99, 1.300 - y - .5 * max(0, abs(x) - .10), sx + .03 - abs(x), z > 0 ? abs(x) - .092 : 1))._relax(4).push(() => .030), { color: ash, inner: black, th: .007 });
  collar(b, 'chest', ash, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .150, 1.270, C * .128 - .006], [S * .190, 1.335 - .02 * abs(t), C * .165 - .012]]; }, 30, .009, 0);
  sleeves(b, A, { color: ash, inner: black, r0: .064, r1: .104, hang: .12, from: sx + .10, to: wx - .085, trim: black });
  skirt(b, { y0: 1.01, y1: .22, r0: .180, r1: .330, color: ash, inner: black, gap: .92, trim: black, hem: .10, off: .012, rows: 26, follow: .78, wave: .010 });
  boots(b, A, { color: black, sole: '#08070a', top: .47, off: .012, cuff: black2 });
  for (const s of [1, -1]) { b.mesh(body.clip((x, y) => min(x * s - .004, .3 - x * s, .012 - abs(y - .415))).push(() => .030), { color: red, th: .005 }); cord(b, s > 0 ? 'shL' : 'shR', red, [[s * .125, .415, .060], [s * .170, .34, .075], [s * .165, .24, .085]], .0055); }
  for (const s of [1, -1]) sheet(b, (u, v) => [s * (.150 + .030 * v) + (u - .5) * .036 * (1 - .5 * v), 1.01 - .44 * v, .060 - .01 * v], 2, 8, { color: red, bone: (x, y) => { const k = smooth(1.0, .6, y) * .6; return { hips: 1 - k, [x > 0 ? 'thL' : 'thR']: k }; }, th: .004, mat: 5 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .52, side: -.04, nape: -.70 });
    lay(b, hair, tip, [[30, 10, 64, .044, .10, -.004], [58, 14, 64, .044, .12, -.006], [88, 16, 50, .040, .14, .006]], { seed: 16, k: 1.095, brow: .58, side: -.46, nape: -.86, swirl: 8 });
    bangs(b, hair, tip, [[-.012, 1.795, -.094, 1.632, .034, .038, -.014], [-.004, 1.796, -.048, 1.655, .024, .042, -.006], [.012, 1.795, .022, 1.624, .022, .048, .016], [.020, 1.794, .066, 1.660, .026, .040, .012], [.028, 1.790, .098, 1.610, .032, .032, .014]], .148);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .096, 1.730, .058), V(s * .128, 1.610, .088), V(s * .112, 1.430, .120), V(s * .132, 1.210, .150)], .024, { th: .28, seg: 26 });
    longHair(b, hair, tip, { from: 98, to: 262, n: 16, y1: .86, w: .048, out: .180, wave: .020, flare: 1.30, seed: 11 });
    longHair(b, hair, tip, { from: 122, to: 238, n: 9, y1: 1.05, w: .044, out: .200, wave: .014, seed: 37 });
    pointedEars(b, skin, '#d8908c', { len: .120, lift: .44 });
  });
  horns(b, A, horn, '#5a2430', { x: .068, y: 1.765, z: .045, len: .17, w: .034, bend: [.085, .050, -.150] });
  return { id: 'hayasaka', A, b, scale: .975, lift: .04, sho: sx + .01, weapon: null, face: { skin, blush: '#d98c92', lash: '#2a1c24', brow: '#77767f', eye: { col: '#e02434', dark: '#5a060e', light: '#ff9a8a' }, iris: .92, sheet: 1, mouthW: 38 }, cloth: [] };
};
