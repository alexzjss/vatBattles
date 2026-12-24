import { Builder, prof, avatar, YOUNG, skull, hairFit, cap } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { shell, strandlock } from '../kit/hair.js';
import { spike, bang, cover, swirl, arc, blade, sheetHair } from '../kit/sheet.js'; import { scarBand } from '../kit/paint.js'; import { V } from '../../src/core/math.js';
// Mikhail: the wild one. Lean fighter's body, one old scar across the nose, a shock of charcoal spikes with a heavy forelock between wide violet eyes, short jacket with a pale lining over a green sash.
// The hair and the face are the character sheet's, read off its front, side, back and top drawings (forge/kit/sheet.js explains the coordinates).
const WHORL = [0, .97, -.22];
function hair_(b, hair, shade) {
  shell(b, shade, { k: 1.07, brow: .80, side: .04, nape: -.66 }); shell(b, hair, { k: 1.09, brow: .82, side: .20, nape: -.24 });
  const S = (x, y, z, w, o = {}, c = hair) => spike(b, c, V(x, y, z), w, o);
  // few, large masses: a mane swept to his left, long at the back, so that the head alone says who he is. [x, y, z, half-width]
  [[-.140, 1.592, -.010, .040], [-.196, 1.660, -.020, .052], [-.182, 1.772, -.030, .058], [-.092, 1.858, -.030, .062], [.040, 1.884, -.060, .066], [.168, 1.872, -.080, .070], [.262, 1.800, -.095, .070], [.262, 1.686, -.085, .058], [.196, 1.604, -.060, .044]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i, back: .6, lift: 1.14, bend: [.018, -.018, 0] }));
  [[.020, 1.866, .100, .054], [-.060, 1.830, -.160, .066], [.090, 1.760, -.225, .068], [-.080, 1.668, -.215, .058], [.060, 1.580, -.200, .052]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 20, back: .6, bend: [.014, -.016, 0] }));
  swirl(b, hair, WHORL, [[96, 9, .060, .08, 26], [58, 6, .062, .04, 32, 16]], { seed: 11, skip: (far, az) => far > 60 && Math.abs(az) < 52 }); // the forehead stays clear for the forelock
  // the short nape, nearly black
  [[-.050, 1.548, -.082, .044], [.014, 1.536, -.094, .048], [.066, 1.556, -.072, .042]].forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 40, back: .5, lift: 1.06 }, shade));
  // the forelock: one heavy wave that rises high at the parting and falls to a point between the eyes, leaving both clear
  bang(b, hair, .004, 1.606, .033, { az: -20, z: .186, i: 1, el: 78, sway: -.046, arch: 1.62 });
  bang(b, hair, -.030, 1.668, .032, { az: -28, z: .172, i: 2, el: 76, sway: -.040, arch: 1.54 });
  bang(b, hair, .094, 1.668, .032, { az: 34, z: .134, i: 4, sway: .036, arch: 1.42 });
  bang(b, hair, -.112, 1.642, .036, { az: -54, z: .116, i: 6, sway: -.022, arch: 1.38 });
  // the locks in front of the ears
  [-1, 1].forEach((s_, i) => strandlock(b, hair, hair, [V(s_ * .096, 1.728, .050), V(s_ * .132, 1.668, .048), V(s_ * .122, 1.564, .030)], .036, { th: .28, seg: 14, clean: 1, st: 50 + i }));
}
/** the mane grows above the brow and leans to his left as it rises; the fringe and the sides below stay where the drawing has them */
function mane_(b, from = 1.69) {
  const { pos, mat } = b.a;
  for (let i = 0; i < mat.length; i++) { const y = pos[i * 3 + 1]; if (mat[i] !== 3 || y <= from) continue; const t = Math.min(1, (y - from) / .09), h = y - from; pos[i * 3] = pos[i * 3] * (1 + .26 * t) + .38 * h * t; pos[i * 3 + 1] = from + h * (1 + .30 * t); pos[i * 3 + 2] *= 1 + .12 * t; }
}
/** the strokes the drawing lays on the hair: dark partings round the whorl, a few pale ones towards the front */
function paint_(b, dark, light) {
  [[-150, 8, 12, 62], [-104, 10, 10, 54], [-58, 12, 12, 66], [-14, 10, 10, 50], [34, 12, 12, 64], [86, 10, 10, 56], [138, 12, 12, 66], [180, 8, 14, 58]].forEach(([az, turn, from, to]) => blade(b, dark, arc(WHORL, az, turn, to, { r: 1, from }), .0034, { lift: .006 }));
  [[-38, 14, 40, 66], [6, 16, 46, 70], [54, 12, 36, 60], [-78, 10, 44, 68], [28, 14, 30, 50]].forEach(([az, turn, from, to]) => blade(b, light, arc(WHORL, az, turn, to, { r: 1, from }), .0022, { lift: .004 }));
}
/** his one scar, in face-tile pixels: a broad band over the bridge of the nose and both cheeks */
function scar(g) { scarBand(g, [[232, 630], [330, 650], [440, 640], [512, 652], [600, 668], [700, 672]], 27, { seed: 17, fill: '#a9735f', core: '#7a4a3c' }); g.globalAlpha = 1; }
export default () => {
  const A = avatar({ ...YOUNG, build: 1.24, hand: 1.27, footK: 1.13, wide: .034, neckK: 1.16, headK: 1.06, X: prof([1.0, .97], [1.14, 1.04], [1.32, 1.28], [1.5, 1.14]), jaw: [.008, 1], chin: [[1.505, .0240], [1.515, .0375], [1.53, .0535], [1.545, .0665], [1.56, .0770], [1.578, .0870]], brows: [1.658, 1.678, 1.8], slant: .12, eye: [1.22, 1.46], lid: .90 }), { J, body, sx, ex } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f5cfb4', hair = '#2f2f33', deep = '#17171a';
  skull(b, A, hair, skin, .084);
  // short jacket, sleeves rolled over bare forearms, open over a low vest; collar, cuffs and lining are pale
  const vee = prof([1.15, 0], [1.24, .030], [1.36, .060], [1.47, .076]), C = { ...blacks('#dfe6ff', .08, .050), lining: '#aaa294', collar: '#b5ad9e', cuff: '#b5ad9e', cuff2: '#a39b8d', sash: '#1f7a55', sash2: '#17593f', legs: '#34343c' };
  const coat = hunter(b, A, C, skin, { seed: 7, sleeve: 'rolled', hem: .985, vee, open: prof([.90, .118], [1.0, .100], [1.15, .086], [1.3, .084], [1.42, .078], [1.5, .072]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .058 }, buttons: 1, boot: .38, skirt: null, mould: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 }, pad: .012, limb: 1.04, loose: .024, sash: { y0: .920, y1: 1.005, tail: 1.65, wide: 1.6 } });
  hairFit(b, A.fm.k, () => sheetHair(b, () => { cap(b, deep, 1.772); hair_(b, hair, deep); paint_(b, '#141417', '#77777e'); mane_(b); }));
  return { id: 'mikhail', A, b, scale: 0.968, lift: .032, sho: sx + .01, inkBody: .75, legScale: 1.5, weapon: 'sword', look: { gloss: .3, ink: .45, hold: .07 }, face: { skin, blush: '#e3a286', lash: '#141117', brow: '#1f1d22', eye: { col: '#8a5fb8', dark: '#3f2462', light: '#c4a2ea' }, iris: .66, sheet: 1, lines: scar }, cloth: coat.cloth, folds: coat.folds };
};
