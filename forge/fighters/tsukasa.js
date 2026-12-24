import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, sword, scabbard, longHair, skirt, panel, cord, bangs } from '../kit/ato1.js';
// Tsukasa (1.5): Yae's daughter with the sword. Pink hair tied high on one side, black and red: a high-collared tunic, a red sash knotted behind, one long black sleeve laced in red, a split skirt over dark leggings.
// Original design: the reference gives the pink hair, the black and red and the sword.
WEAPONS.tsukasaken = sword({ len: .93, curve: .072, steel: '#f0e8ee', line: '#d0304a', grip: '#16101a', wrap: '#c22844', guard: '#c9a450', round: .042, sides: 10 });
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, browH: 1.3, browS: .10, slant: .08, eye: [1.20, 1.24] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f7dccd', hair = '#e98ba4', tip = '#f8c2cd', black = '#1a1720', black2 = '#0f0d14', red = '#b3203a', red2 = '#77122a', gold = '#c9a450';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .02)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .97, ny + .004 - y, sx + .022 - abs(x)))._relax(9).push(() => .014), { color: black, inner: black2, th: .006, colorFn: (x, y, z, c) => z > 0 && abs(x + (y - 1.25) * .42 - .02) < .010 && y > 1.10 ? c.set(red) : c });
  collar(b, 'neck', black, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .064, ny - .014, C * .062 + .004], [S * (.066 + .020 * f), ny + .062 - .008 * f, C * .068 + .006]]; }, 34, .006, 0);
  collar(b, 'neck', red, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * (.065 + .019 * f), ny + .056 - .008 * f, C * .067 + .006], [S * (.067 + .022 * f), ny + .070 - .008 * f, C * .069 + .006]]; }, 34, .008, 5);
  // short red caps on the shoulders
  both((s, n) => rolled(b, 'up' + n, sx - .012, sx + .048, J['up' + n], s, [[0, .058], [.4, .063], [1, .050]], red2, 22));
  // her right arm in a long black sleeve laced in red; on the left only a red ribbon
  // the left arm in a close, dusk-red sleeve
  b.mesh(body.clip((x, y) => min(x - (sx + .005), wx - .010 - x, y - 1.0)).push(() => .004), { color: '#3a2230', th: .002 });
  b.mesh(body.clip((x, y) => min(-x - (sx + .005), x + sx + .14, y - 1.0)).push(() => .004), { color: '#3a2230', th: .002 });
  b.mesh(body.clip((x, y) => min(-x - (sx + .125), x + wx + .012, y - 1.0)).push(() => .007), { color: black, th: .004 });
  for (const x of [wx - .02, wx - .06, wx - .10, wx - .14]) rolled(b, 'fwR', x, x + .016, J.haR, -1, [[0, .033], [.5, .040], [1, .032]], red, 20);
  for (const x of [sx + .125, sx + .155]) rolled(b, 'upR', x, x + .014, J.upR, -1, [[0, .042], [.5, .048], [1, .042]], red, 20);
  for (const x of [wx - .10, wx - .074, wx - .048]) rolled(b, 'fwL', x, x + .018, J.haL, 1, [[0, .028], [.5, .035], [1, .028]], red, 20);
  b.mesh(body.clip((x, y) => min(.99 - y, y - .10, .3 - abs(x))).push(() => .007), { color: '#24202c', th: .004 });
  skirt(b, { y0: 1.0, y1: .60, r0: .155, r1: .228, color: black, inner: red2, gap: .50, trim: red, hem: .03, off: .004 });
  boots(b, A, { color: black, sole: '#08060a', top: .44, off: .011, cuff: red2, strap: red });
  b.mesh(waist(A, .97, 1.085, .028), { color: red, th: .010 }); b.mesh(waist(A, 1.018, 1.034, .042), { color: gold, th: .006, mat: 4 });
  // the knot at her back and its two loops
  for (const s of [1, -1]) b.geo(new THREE.TorusGeometry(.048, .016, 8, 20), 'spine', red, 0, T(s * .052, 1.035, -.160, .2, 0, s * .5, [1.1, .65, .6])); b.geo(new THREE.SphereGeometry(.026, 12, 8), 'spine', red2, 0, T(0, 1.030, -.166));
  cord(b, 'hips', '#e8e4ea', [[-.11, 1.02, .165], [-.05, .965, .195], [.0, 1.015, .182]], .0052);
  scabbard(b, 'hips', [.195, 1.035, .075], [.250, .52, -.30], { color: black, metal: gold, r: .021 });
  { const D = dress(b, A); D.badge(gold, red2, { x: 0, y: 1.335, r: .019, off: .022 }); D.shin(null, red, { side: 'L', y0: .46, y1: .60, off: .013, at: [.5] }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.06, nape: -.66 });
    lay(b, hair, tip, [[30, 10, 64, .046, .10, .004], [58, 14, 64, .046, .14, .004], [88, 16, 52, .040, .18, .010]], { seed: 71, k: 1.095, brow: .56, side: -.48, nape: -.84, swirl: 14 });
    bangs(b, hair, tip, [[-.020, 1.794, -.096, 1.625, .032, .034, -.012], [-.006, 1.796, -.048, 1.648, .026, .040, -.010], [.008, 1.796, .004, 1.660, .022, .044, .012], [.018, 1.794, .052, 1.642, .026, .040, .010], [.030, 1.790, .098, 1.620, .030, .032, .014]], .148);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .100, 1.728, .048), V(s * .142, 1.630, .064), V(s * .120, 1.520, .094), V(s * .140, 1.420, .120)], .024, { th: .3, seg: 20 });
    longHair(b, hair, tip, { from: 100, to: 260, n: 10, y1: 1.24, w: .042, out: .165, wave: .014, flare: 1.15, seed: 9 });
    // the tail, high on her left, with a red ribbon
    b.geo(new THREE.TorusGeometry(.028, .012, 8, 18), 'head', red, 0, T(.112, 1.762, -.050, 1.2, .9, 0));
    for (let i = 0; i < 7; i++) { const q = (i - 3) / 3; strandlock(b, hair, tip, [V(.112, 1.762, -.050), V(.215 + q * .02, 1.790 - abs(q) * .03, -.090 + q * .04), V(.245 + q * .03, 1.640, -.100 + q * .07), V(.215 + q * .06, 1.470 + abs(q) * .06 - (i % 2) * .04, -.105 + q * .09)], .034 - abs(q) * .008, { th: .4, seg: 24 }); }
    for (const [x, y, z] of [[.17, 1.70, -.02], [.20, 1.66, -.07]]) b.lock({ path: [V(.112, 1.765, -.048), V(.16, 1.800, -.02), V(x, y + .04, z), V(x + .02, y - .09, z)], w: .016, color: red, tip: red2, mat: 0, th: .25, seg: 14, c: [0, 1.68, 0] });
  });
  return { id: 'tsukasa', A, b, scale: .93, lift: .025, sho: sx + .01, weapon: 'tsukasaken', face: { skin, blush: '#ec9ca0', lash: '#54203a', brow: '#b8586e', eye: { col: '#8a68d8', dark: '#2c1a6a', light: '#dccaff' }, iris: 1.05, sheet: 1, mouthW: 36 }, cloth: [panel('obiL', { a: 172, w: .075, y: 1.015, len: .50, r: .185, color: red, inner: red2 }), panel('obiR', { a: -172, w: .075, y: 1.015, len: .42, r: .185, color: red, inner: red2 })] };
};
