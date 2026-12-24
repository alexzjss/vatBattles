import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { sword, scabbard, wrapShin, wrapArm, skirt, bangs } from '../kit/ato1.js';
// Akira Museigen (1.4): quiet night scout. Straight black hair to the jaw, moss-dark clothes, a slate leather guard laced on one side, one forearm guard, one wrapped shin, a straight blade carried across the back.
// Original design: the reference only gives the silhouette and the cold moonlight colours.
WEAPONS.akiraken = sword({ len: .86, curve: .018, width: .0165, steel: '#c9d4d2', line: '#2b3a38', grip: '#14181a', wrap: '#5d7a70', guard: '#3d464a', sides: 4 });
export default () => {
  const A = avatar({ ...YOUNG, build: .30, arm: prof([0, 1.14], [.22, 1.12], [.45, .96], [.57, 1.04], [.72, .98], [.88, .92], [1, .94]), headK: 1.0, wide: .024, slant: .10, browS: .10, browY: -.004, eye: [1.12, 1.00], lid: .72 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e9c6ae', hair = '#15161c', sheen = '#3a4250', shirt = '#1d2a28', dark = '#14191a', guard = '#59636a', guard2 = '#414a51', lace = '#7fa595', wrap = '#bfc4b4', moss = '#2f463e';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx + .08)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .004 - y, sx + .125 - abs(x)))._relax(6).push((x, y) => .012 + .006 * smooth(1.1, .95, y)), { color: shirt, inner: dark, th: .006 });
  collar(b, 'neck', moss, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .082, ny - .030, C * .078 + .006], [S * (.078 + .010 * abs(t)), ny + .040, C * .080 + .010]]; }, 36, .012, 0);
  b.mesh(trousers(A, { top: .99, bot: .30, k: y => .010 + .030 * smooth(.95, .66, y) * smooth(.32, .50, y) }), { color: dark, th: .005, sim: { grow: (x, y) => .008 + .028 * near(y, .44, .12), pin: (x, y) => max(smooth(.90, .96, y), smooth(.34, .31, y), .15), drop: .22 } });
  // the guard: a leather vest plate in two bands, laced down his left side, with one strap over each shoulder
  b.mesh(body.clip((x, y) => min(y - 1.19, 1.375 - y - .5 * max(0, x - .02) * .4, .135 - abs(x)))._relax(10).push(() => .030), { color: guard, inner: dark, th: .010, mat: 5 });
  b.mesh(body.clip((x, y) => min(y - 1.055, 1.180 - y, .2 - abs(x)))._relax(10).push(() => .027), { color: guard2, inner: dark, th: .009, mat: 5 });
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(.022 - abs(x * s - .085), y - 1.35, ny + .02 - y)).push(() => .030), { color: guard2, th: .006, mat: 5 });
  for (let i = 0; i < 5; i++) b.geo(new THREE.CylinderGeometry(.0035, .0035, .034, 6), i > 2 ? 'chest' : 'mid', lace, 5, T(.118, 1.09 + i * .052, .128 - abs(i - 2) * .004, 0, .6, i % 2 ? 1.1 : -1.1));
  // one forearm guard on his sword arm; the other wrapped in cloth
  { const h = J.haR; rolled(b, 'fwR', wx - .170, wx - .030, h, -1, [[0, .040], [.1, .050], [.6, .046], [.95, .036], [1, .030]], guard, 22, 5); for (const x of [wx - .14, wx - .07]) rolled(b, 'fwR', x, x + .012, h, -1, [[0, .050], [.5, .055], [1, .048]], guard2, 22, 5); }
  wrapArm(b, A, 'L', wx - .12, wx - .025, wrap, .007);
  wrapShin(b, A, 'L', .14, .37, wrap, .015);
  boots(b, A, { color: '#181c1e', sole: '#0b0d0e', top: .17, off: .013, low: 1 });
  b.mesh(body.clip((x, y) => min(.33 - y, y - .12, .3 - abs(x), -x - .004)).push(() => .016), { color: '#222a2a', th: .005, mat: 5 });
  b.mesh(waist(A, .965, 1.015, .030), { color: moss, th: .010 });
  skirt(b, { y0: .975, y1: .80, r0: .165, r1: .200, color: shirt, inner: dark, gap: .55, off: .004 });
  scabbard(b, 'chest', [-.175, 1.50, -.165], [.20, .93, -.185], { color: '#101316', metal: '#59636a', r: .022 });
  { const D = dress(b, A); D.strap('#2c3538', { dir: -1, y: 1.22, w: .014, off: .040 }); D.pouch('#2a3234', '#414a51', { x: -.14, w: .07, h: .07, off: .052 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.12, nape: -.70 });
    lay(b, hair, sheen, [[20, 9, 62, .046, .05, -.004], [46, 14, 66, .046, .08, -.006], [76, 16, 54, .040, .12, 0]], { seed: 21, k: 1.09, brow: .56, side: -.5, nape: -.85, swirl: 6 });
    // parted to his left; two straight panels frame the face down to the jaw
    bangs(b, hair, sheen, [[.028, 1.792, -.060, 1.650, .034, .034, -.022], [.032, 1.790, -.096, 1.612, .032, .030, -.020], [.034, 1.792, .064, 1.660, .030, .030, .012], [.030, 1.790, .100, 1.610, .030, .028, .014], [.022, 1.794, -.020, 1.668, .030, .040, -.012]], .146);
    for (const s of [1, -1]) for (const [z, y, w] of [[.075, 1.530, .032], [.030, 1.522, .040], [-.025, 1.528, .042]]) strandlock(b, hair, sheen, [V(s * .088, 1.752, z * .7), V(s * .134, 1.690, z), V(s * .132, 1.610, z), V(s * .108, y, z + .006)], w, { th: .3, seg: 20, sharp: .65 });
    for (let i = 0; i < 9; i++) { const a = (108 + i * 18) * DEG, S = Math.sin(a), C = Math.cos(a); strandlock(b, hair, sheen, [V(S * .070, 1.768, C * .080), V(S * .140, 1.680, C * .144), V(S * .132, 1.600, C * .136), V(S * .100, 1.540 - (i % 2) * .016, C * .112)], .040, { th: .3, seg: 20, sharp: .65 }); }
  });
  return { id: 'akira', A, b, scale: .97, lift: .035, sho: sx + .01, weapon: 'akiraken', face: { skin, blush: '#d49a8a', lash: '#101015', brow: '#1b1d24', eye: { col: '#4c6a62', dark: '#101c19', light: '#a8c8b8' }, iris: .92, sheet: 1, mouthW: 44 }, cloth: [] };
};
