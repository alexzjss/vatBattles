import { THREE, Builder, WEAPONS, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, sword, scabbard, skirt, longHair, wideSleeves, cord, bangs } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { bodice, hands, legsClose, turned } from '../kit/l3c.js';
// 319, Mikella Yamaji: silver hair, amber eyes, a tall pointed hat with a broad brim and a bent tip, and a sword. A short midnight cape over a white
// blouse with full sleeves, a black laced bodice, a long midnight skirt open in front over black legs, high boots, small stars of dull gold.
// Original design: the reference gives the silver hair, the witch's hat, the midnight blue and the sword.
WEAPONS.mikellaken = sword({ len: .90, width: .016, curve: .022, steel: '#e4e8f4', line: '#8a9ad8', grip: '#14142a', wrap: '#b8934e', guard: '#b8934e', round: .040, sides: 4 });
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .05, headK: 1.0, neckK: .92, armL: 1.09, slant: .06, eye: [1.20, 1.26], lid: .80 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f6ddd0', hair = '#c6c8d6', tip = '#f2f3f8', night = '#1c2148', night2 = '#10132c', black = '#16141c', white = '#dedad6', shade = '#a8a8c0', gold = '#b8934e', red = '#8a2434';
  skull(b, A, hair, skin); hands(b, A, skin, wx - .08);
  bodice(b, A, white, { inner: shade });
  wideSleeves(b, A, { from: -.01, to: -.075, r0: .060, r1: .080, drop: .085, color: white, inner: shade, trim: night, band: .90 });
  for (const s of [-1, 1]) b.mesh(body.clip((x, y) => min(x * s - (wx - .085), wx - .008 - x * s, y - 1.0)).push(() => .008), { color: black, th: .005, mat: 5 });
  // the laced bodice
  b.mesh(body.clip((x, y, z) => min(y - .97, 1.265 - y + (z > 0 ? .55 * abs(x) : .03), .17 - abs(x)))._relax(9).push(() => .022), { color: black, inner: night2, th: .008, mat: 5 });
  for (let i = 0; i < 4; i++) { const y = 1.070 + i * .042; for (const s of [-1, 1]) cord(b, i < 2 ? 'spine' : 'chest', gold, [[s * .026, y, .165], [-s * .022, y + .034, .167]], .0032); }
  collar(b, 'neck', white, t => { const a = (180 - 172 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .056, ny - .012, C * .054 + .004], [S * (.062 + .014 * f), ny + .036 - .010 * f, C * .062 + .006]]; }, 30, .006, 0);
  b.geo(new THREE.ConeGeometry(.018, .072, 4), 'chest', red, 0, T(-.016, 1.398, .118, .25, 0, -.28)); b.geo(new THREE.ConeGeometry(.018, .072, 4), 'chest', red, 0, T(.016, 1.398, .118, .25, 0, .28)); b.geo(new THREE.SphereGeometry(.015, 10, 8), 'chest', gold, 4, T(0, 1.432, .112));
  // the short cape over the shoulders, open at the throat
  sheet(b, (u, v) => { const a = lerp(.55, 5.733, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.085, sx + .105, Math.pow(v, .75)), rz = lerp(.090, .200, Math.pow(v, .7)); return [S * rx, ny + .012 - .075 * v - .165 * v * v * (1 - .30 * abs(S)), C * rz - .014]; }, 44, 8, { color: night, inner: red, bone: x => { const k = smooth(sx - .04, sx + .07, abs(x)) * .65; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; }, th: .008 });
  for (let i = 0; i < 9; i++) { const a = lerp(.75, 5.53, i / 8), S = Math.sin(a), C = Math.cos(a), x = S * (sx + .112); b.geo(new THREE.OctahedronGeometry(i % 2 ? .011 : .017), abs(x) > sx ? (x > 0 ? 'upL' : 'upR') : 'chest', gold, 4, T(x, ny - .230 + .050 * abs(S), C * .208 - .014, 0, a, 0, [1, 1.3, .5])); }
  b.mesh(waist(A, .955, 1.015, .034), { color: night2, th: .010, mat: 5 }); b.geo(new THREE.OctahedronGeometry(.024), 'hips', gold, 4, T(0, .985, .178, 0, 0, 0, [1, 1.2, .5]));
  legsClose(b, A, black);
  skirt(b, { y0: 1.0, y1: .30, r0: .165, r1: .300, color: night, inner: night2, gap: .62, trim: gold, hem: .022, off: .008, rows: 24, follow: .76, wave: .014 });
  for (const s of [-1, 1]) sheet(b, (u, v) => { const a = s * (.62 + u * .34), r = lerp(.172, .262, v); return [Math.sin(a) * r * 1.06, 1.0 - .34 * v - .05 * v * u, Math.cos(a) * r * .94]; }, 4, 7, { color: white, inner: shade, bone: (x, y) => { const k = smooth(1.0, .6, y) * .6; return { hips: 1 - k, [x > 0 ? 'thL' : 'thR']: k }; }, th: .005 });
  boots(b, A, { color: black, sole: '#08070c', top: .46, off: .012, cuff: night, strap: gold });
  scabbard(b, 'hips', [.215, 1.000, .045], [.330, .340, -.270], { color: night, metal: gold, r: .020 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06, brow: .50, side: -.04, nape: -.68 });
    lay(b, hair, tip, [[50, 10, 60, .040, .06, -.008], [80, 14, 52, .040, .10, .002]], { seed: 19, k: 1.07, brow: .54, side: -.48, nape: -.86, swirl: 10 });
    bangs(b, hair, tip, [[-.010, 1.770, -.094, 1.632, .032, .030, -.012], [-.002, 1.772, -.048, 1.652, .026, .034, -.006], [.012, 1.772, .012, 1.622, .020, .036, .014], [.020, 1.770, .060, 1.656, .026, .034, .010], [.028, 1.766, .096, 1.618, .030, .028, .012]], .146);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .102, 1.720, .048), V(s * .138, 1.600, .080), V(s * .110, 1.440, .118), V(s * .128, 1.270, .148)], .024, { th: .28, seg: 26 });
    longHair(b, hair, tip, { from: 100, to: 260, n: 15, y0: 1.73, y1: .98, w: .048, out: .178, wave: .026, flare: 1.28, seed: 29 });
    // the hat: a broad brim dipping at the side, a tall cone that bends back
    turned(b, [[.100, .010], [.165, .004], [.232, -.014], [.240, -.006], [.170, .016], [.112, .030]], night, { y: 1.758, tilt: -.16, roll: -.06 });
    b.lock({ path: [V(0, 1.775, -.006), V(.004, 1.965, -.030), V(.030, 2.035, -.125), V(.072, 1.975, -.215)], w: .110, color: night, tip: night2, c: [0, 1.7, 0], mat: 0, th: .96, thTip: 1, seg: 26, belly: .06, root: 1, sharp: 1.15, puff: 0, ridge: 0 });
    { const g = new THREE.CylinderGeometry(.096, .112, .034, 36, 1, true); g.rotateX(-.16); b.geo(g, 'head', gold, 4, T(0, 1.800, -.012)); }
    b.geo(new THREE.OctahedronGeometry(.024), 'head', tip, 7, T(.060, 1.808, .082, -.2, .6, 0, [1, 1.4, .5]));
    b.geo(new THREE.CylinderGeometry(.0018, .0018, .080, 5), 'head', gold, 4, T(.072, 1.928, -.232)); b.geo(new THREE.OctahedronGeometry(.018), 'head', gold, 4, T(.072, 1.882, -.232, 0, 0, 0, [1, 1.3, .5]));
  });
  return { id: 'mikella', A, b, scale: .955, lift: .035, sho: sx + .01, weapon: 'mikellaken', face: { skin, blush: '#e79a94', lash: '#3a2c3c', brow: '#8a8896', eye: { col: '#d8952c', dark: '#6a3408', light: '#ffe090' }, iris: 1.05, sheet: 1, mouthW: 38 }, cloth: [] };
};
