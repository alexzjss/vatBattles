import { dress } from '../kit/dress.js';
import { Builder, prof, avatar, YOUNG, skull, hairFit, cap } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { shell, strandlock } from '../kit/hair.js';
import { spike, curl, bang, cover, swirl, arc, blade, sheetHair } from '../kit/sheet.js'; import { V } from '../../src/core/math.js';
// Thomas: the strong one. Lean and athletic, a fluffy head of silver-white hair streaked with black, a dress uniform with pale piping, a crest, a belt and a green lining.
// The hair is the character sheet's: every tip was read off its front, side, back and top drawings (forge/kit/sheet.js explains the coordinates).
function hair_(b, hair, shade) {
  shell(b, shade, { k: 1.07, brow: .66, side: .04, nape: -.66 }); shell(b, hair, { k: 1.09, brow: .70, side: .20, nape: -.20 });
  const C = (x, y, z, w, flick, o = {}, c = hair) => curl(b, c, V(x * 1.07, 1.685 + (y - 1.685) * (y > 1.685 ? 1.09 : 1), z * 1.04), w, { flick, ...o }); // the drawing's mass is a touch wider and taller than the tips read one by one
  // the outline from the front, from his right jaw over the crown to his left: [x, y, z, half-width, flick]
  [[-.120, 1.604, .010, .030, [-.022, .008, 0]], [-.150, 1.626, -.004, .034, [-.020, .012, 0]], [-.158, 1.660, .020, .040, [-.018, .016, 0]], [-.168, 1.700, -.020, .044, [-.022, .012, 0]], [-.176, 1.734, .016, .044, [-.024, .006, 0]],
    [-.148, 1.778, -.012, .050, [-.020, .014, 0]], [-.118, 1.822, .030, .050, [-.012, .018, 0]], [-.080, 1.830, -.040, .050, [-.018, .010, 0]], [.080, 1.832, -.030, .050, [.018, .012, 0]], [.112, 1.812, .030, .050, [.012, .018, 0]],
    [.146, 1.760, -.008, .050, [.020, .014, 0]], [.172, 1.716, .010, .044, [.022, .006, 0]], [.172, 1.678, -.024, .042, [.020, -.008, 0]], [.150, 1.646, .014, .036, [.020, -.010, 0]], [.130, 1.606, .006, .030, [.018, .004, 0]]]
    .forEach(([x, y, z, w, f], i) => C(x, y, z, w, f, { i }));
  // the crest from the side, from the tufts over his forehead to the nape
  [[.040, 1.722, .192, .032, [0, -.022, 0]], [-.044, 1.760, .172, .036, [0, -.020, .006]], [.050, 1.832, .112, .040, [0, .016, .012]], [-.010, 1.846, -.010, .046, [.008, .016, -.010]], [.028, 1.832, -.090, .046, [0, .010, -.022]],
    [-.042, 1.770, -.132, .050, [0, .016, -.018]], [.046, 1.736, -.150, .046, [0, .012, -.020]], [-.050, 1.678, -.146, .046, [0, -.004, -.022]], [.046, 1.622, -.140, .042, [0, .010, -.020]]]
    .forEach(([x, y, z, w, f], i) => C(x, y, z, w, f, { i: i + 20 }));
  // the ahoge: a thick tuft standing from the whorl, its locks curling over to either side
  [[[-.006, 1.795, .030], [-.022, 1.858, .044], [-.060, 1.868, .056], [-.074, 1.836, .066], .032], [[.010, 1.800, .014], [-.010, 1.870, .014], [.028, 1.896, .020], [.066, 1.862, .030], .034], [[.022, 1.795, -.012], [.030, 1.850, -.022], [.058, 1.866, -.022], [.094, 1.846, -.030], .028]]
    .forEach(([p0, p1, p2, p3, w], i) => strandlock(b, hair, hair, [p0, p1, p2, p3].map(p => V(...p)), w, { th: .24, thTip: .3, seg: 20, belly: .3, root: .9, sharp: .9, clean: 1, st: 30 + i }));
  swirl(b, hair, WHORL, [[104, 14, .036, .05, 46], [72, 11, .040, .02, 56, 14], [42, 7, .034, .02, 70, 30]]);
  cover(b, hair, [[2, [112, 142, 172, -158, -126], .078, .046, .48, .002]], { sweep: .34 });
  // the lower back, in the shade of the upper layers, down to a ragged nape
  cover(b, shade, [[-18, [118, 148, 180, -148, -118], .064, .044, .34, .014]], { sweep: .1 });
  [[-.074, 1.542, -.064, .030], [-.040, 1.530, -.084, .030], [.000, 1.528, -.090, .032], [.040, 1.530, -.084, .030], [.076, 1.540, -.066, .030], [-.098, 1.580, -.070, .028], [.100, 1.580, -.070, .028], [-.028, 1.566, -.108, .040], [.030, 1.568, -.108, .040]]
    .forEach(([x, y, z, w], i) => spike(b, shade, V(x, y, z), w, { i: i + 40, back: .5, lift: 1.06 }));
  // the fringe: many points, two of them down between the eyes
  [[-.104, 1.636, .026], [-.082, 1.650, .028], [-.058, 1.656, .030], [-.036, 1.690, .030], [.038, 1.656, .030], [.064, 1.642, .028], [.090, 1.628, .026], [-.122, 1.668, .024], [.116, 1.662, .024], [.020, 1.670, .032], [-.016, 1.652, .032], [.004, 1.660, .030]]
    .forEach(([x, y, w], i) => bang(b, hair, x, y, w, { i, sway: (x < 0 ? -1 : 1) * .012, arch: 1.26 }));
  bang(b, hair, -.012, 1.618, .024, { az: -18, z: .162, i: 11, sway: -.014, arch: 1.28 }); bang(b, hair, .013, 1.622, .020, { az: 30, z: .160, i: 12, sway: .012, arch: 1.28 });
  [-1, 1].forEach(s_ => bang(b, hair, s_ * .116, 1.652, .028, { az: s_ * 60, z: .070, el: 56, arch: 1.2, i: 13 }));
  // the locks in front of the ears
  [-1, 1].forEach((s_, i) => strandlock(b, hair, hair, [V(s_ * .096, 1.732, .050), V(s_ * .124, 1.676, .050), V(s_ * .112, 1.596, .030)], .024, { th: .28, seg: 14, clean: 1, st: 50 + i }));
}
/** the black crescents and the grey partings between the white locks, as the top drawing shows them: [azimuth about the whorl, turn, how far, half-width] */
const WHORL = [0, .97, -.24];
function paint_(b, black, line) {
  const B = (c, az, turn, from, to, w, o) => blade(b, c, arc(WHORL, az, turn, to, { r: 1, from }), w, o);
  [[20, 60, 8, 62], [96, 52, 14, 70], [150, 40, 14, 74], [-160, -34, 14, 66], [-96, 46, 22, 80], [-40, -30, 8, 58], [64, -28, 18, 52]].forEach(([az, turn, from, to]) => B(line, az, turn, from, to, .0030, { lift: .015 }));
  // the grey partings inside the white mass, traced on the front drawing
  [[[-.070, 1.800], [-.100, 1.770], [-.128, 1.722]], [[-.066, 1.760], [-.084, 1.712], [-.078, 1.668]], [[.012, 1.800], [.050, 1.780], [.072, 1.734]], [[.030, 1.826], [.084, 1.812], [.122, 1.776]], [[.052, 1.746], [.050, 1.706], [.030, 1.674]], [[.102, 1.742], [.130, 1.710], [.142, 1.664]], [[-.030, 1.694], [-.038, 1.664], [-.052, 1.650]], [[-.010, 1.836], [-.048, 1.842], [-.096, 1.820]]]
    .forEach(p => blade(b, line, p.map(([x, y]) => V(x, y, .12)), .0028, { lift: .02 }));
  // the big crescent seen from the front, the small one by his left brow, and the two seen from behind: [x, y, z] as the views show them
  [[[[-.008, 1.800, .085], [-.040, 1.780, .110], [-.044, 1.747, .135], [-.020, 1.722, .150], [.036, 1.712, .150]], .0125],
    [[[.066, 1.768, .095], [.088, 1.742, .100], [.090, 1.712, .110]], .0082],
    [[[-.040, 1.792, -.095], [-.058, 1.756, -.125], [-.050, 1.712, -.135], [-.024, 1.684, -.140]], .0115],
    [[[.048, 1.764, -.110], [.068, 1.736, -.115], [.070, 1.702, -.118]], .0078]]
    .forEach(([path, w]) => blade(b, black, path.map(p => V(...p)), w, { lift: .04 }));
}
export default () => {
  const A = avatar({ ...YOUNG, build: 1.18, wide: .036, armL: 1.15, hand: 1.14, footK: 1.02, neckK: 1.14, headK: .96, arm: prof([0, 1.32], [.22, 1.36], [.45, 1.13], [.57, 1.25], [.72, 1.15], [.88, 1.02], [1, 1.04]), leg: prof([0, 1.18], [.3, 1.15], [.5, 1.0], [.66, 1.14], [1, .97]), X: prof([1.0, .98], [1.14, 1.04], [1.32, 1.25], [1.5, 1.13]), Z: prof([1.0, 1.03], [1.15, .98], [1.32, 1.14], [1.5, 1.07]), jaw: [.008, 1], chin: [[1.505, .0240], [1.515, .0375], [1.53, .0535], [1.545, .0665], [1.56, .0770], [1.578, .0870]], brows: [1.648, 1.668, 1.3], slant: .12, eye: [1.18, 1.14], lid: .68 }), { sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f9dcc8', hair = '#cbced8', deep = '#868ba0';
  skull(b, A, deep, skin, .094);
  const C = { ...blacks('#2fa860', .032), lining: '#1f6e40', trim: '#a3a9b6', belt: '#4a3428', crest: '#2a8a50' };
  const coat = hunter(b, A, C, skin, { seed: 9, sleeve: 'long', open: null, collar: 'high', gap: 26, mantle: .185, mould: { chest: 1.13, waist: 1.03, hip: 1.0, deep: 1.10 }, pad: .012, limb: 1.13, piping: 1, belt: 1.0, crest: 1, skirt: { front: 3, lap: 12, back: 178, len: .57, flare: .21, tail: () => .02, trim: '#a3a9b6' } });
  hairFit(b, A.fm.k, () => sheetHair(b, () => { cap(b, deep, 1.75); hair_(b, hair, deep); paint_(b, '#262833', '#8f94a8'); }));
  // the strong one: a dress spaulder on his left, a medal and heavy gauntlet cuffs
  { const D = dress(b, A); D.pauldron('#2a3a2e', '#d8dcd4', { side: 'L', r: .086, plates: 2, lift: .022 }); D.badge('#c8ccd8', '#1f7a55', { x: .085, y: 1.30, r: .019, off: .058, ribbon: '#1f7a55' }); D.bracer('#14201a', '#c8ccd8', { from: .66, to: .95, off: .024, at: [.1, .9] }); }
  return { id: 'thomas', A, b, scale: 0.992, lift: .066, sho: sx + .01, legScale: 1.6, weapon: 'spear', face: { skin, blush: '#eab4a0', lash: '#2e2a33', brow: '#72718a', eye: { col: '#bc9f4a', dark: '#5a4a22', light: '#f2e3a0' }, iris: .94, sheet: 1 }, cloth: coat.cloth, folds: coat.folds };
};
