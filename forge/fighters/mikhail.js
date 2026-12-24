import { THREE, T, lerp, min, abs, both, waist, rolled, buckle, Builder, prof, avatar, YOUNG, skull, hairFit, cap } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { shell, strandlock } from '../kit/hair.js';
import { spike, bang, cover, swirl, arc, blade, sheetHair } from '../kit/sheet.js'; import { scarBand } from '../kit/paint.js'; import { V } from '../../src/core/math.js';
// Mikhail: the wild one. Lean fighter's body, one old scar across the nose, a shock of charcoal spikes with a heavy forelock between wide violet eyes, short jacket with a pale lining over a green sash.
// The hair and the face are the character sheet's, read off its front, side, back and top drawings (forge/kit/sheet.js explains the coordinates).
const WHORL = [0, .97, -.22];
function hair_(b, hair, shade) {
  shell(b, shade, { k: 1.07, brow: .80, side: .04, nape: -.66 }); shell(b, hair, { k: 1.09, brow: .82, side: .20, nape: -.24 });
  const S = (x, y, z, w, o = {}, c = hair) => spike(b, c, V(x, y, z), w, o);
  // the outline from the front, from his right jaw over the crown to his left: [x, y, z, half-width]
  [[-.124, 1.586, .020, .028], [-.145, 1.608, .000, .032], [-.170, 1.642, .016, .036], [-.178, 1.706, -.014, .040], [-.154, 1.740, .030, .040], [-.163, 1.790, -.020, .044], [-.122, 1.810, .044, .042], [-.100, 1.842, -.012, .046],
    [-.048, 1.850, .040, .046], [.012, 1.856, -.030, .046], [.083, 1.850, .034, .046], [.120, 1.810, -.030, .044], [.166, 1.794, .012, .044], [.161, 1.744, .040, .040], [.180, 1.714, -.020, .040], [.170, 1.648, .004, .036], [.147, 1.606, .016, .030]]
    .forEach(([x, y, z, w], i) => S(x * 1.05, y > 1.685 ? 1.685 + (y - 1.685) * 1.06 : y, z, w * 1.3, { i, back: .55, lift: 1.16, bend: [0, -.012, 0] }));
  // the crest from the side and the tufts seen from behind, forehead to nape
  [[.034, 1.772, .150, .034], [-.040, 1.818, .114, .040], [.036, 1.846, .086, .042], [-.040, 1.846, -.018, .046], [.050, 1.860, -.070, .044], [-.052, 1.830, -.105, .046], [.040, 1.800, -.158, .046], [-.040, 1.730, -.172, .046], [.052, 1.680, -.162, .044], [-.055, 1.642, -.166, .040],
    [.110, 1.750, -.130, .040], [-.112, 1.735, -.128, .040], [.100, 1.652, -.130, .036], [-.104, 1.646, -.126, .036]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 20, back: .55 }));
  swirl(b, hair, WHORL, [[100, 16, .044, .08, 26], [72, 12, .048, .03, 30, 12], [42, 8, .044, .01, 34, 24]], { seed: 11, skip: (far, az) => far > 60 && Math.abs(az) < 52 }); // the forehead stays clear for the forelock
  cover(b, hair, [[4, [128, 152, 180, 208, 232], .078, .044, .44, .006]]); // nothing wide next to the ears
  // the short nape, nearly black
  cover(b, shade, [[-18, [134, 158, 180, -158, -134], .060, .042, .32, .012]]);
  [[-.064, 1.542, -.070, .028], [-.030, 1.548, -.086, .028], [.004, 1.544, -.090, .030], [.036, 1.548, -.086, .028], [.067, 1.545, -.068, .028], [-.094, 1.576, -.076, .028], [.096, 1.578, -.076, .028], [-.030, 1.584, -.112, .038], [.032, 1.586, -.112, .038]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 40, back: .5, lift: 1.06 }, shade));
  // the forelock: a heavy wave that rises at the parting and falls to a point between the eyes
  bang(b, hair, .002, 1.614, .036, { az: -18, z: .168, i: 1, el: 74, sway: -.030, arch: 1.46 });
  bang(b, hair, -.020, 1.648, .032, { az: -26, z: .162, i: 2, el: 72, sway: -.024, arch: 1.42 });
  // the two curtains that frame the forehead, leaving it bare on both sides of the forelock
  bang(b, hair, .072, 1.662, .024, { az: 16, z: .146, i: 4, sway: .030, arch: 1.40 }); bang(b, hair, .112, 1.646, .032, { az: 48, z: .116, i: 5, sway: .014, arch: 1.32 });
  bang(b, hair, -.108, 1.656, .030, { az: -50, z: .120, i: 6, sway: -.014, arch: 1.32 }); bang(b, hair, -.070, 1.712, .026, { az: -38, z: .140, i: 3, sway: -.018, arch: 1.32 });
  bang(b, hair, .130, 1.622, .028, { az: 62, z: .082, i: 7, el: 58 }); bang(b, hair, -.130, 1.626, .028, { az: -64, z: .082, i: 8, el: 58 });
  // the locks in front of the ears
  [-1, 1].forEach((s_, i) => strandlock(b, hair, hair, [V(s_ * .096, 1.728, .050), V(s_ * .124, 1.674, .048), V(s_ * .114, 1.596, .028)], .024, { th: .28, seg: 14, clean: 1, st: 50 + i }));
}
/** the strokes the drawing lays on the hair: dark partings round the whorl, a few pale ones towards the front */
function paint_(b, dark, light) {
  [[-150, 8, 12, 62], [-104, 10, 10, 54], [-58, 12, 12, 66], [-14, 10, 10, 50], [34, 12, 12, 64], [86, 10, 10, 56], [138, 12, 12, 66], [180, 8, 14, 58]].forEach(([az, turn, from, to]) => blade(b, dark, arc(WHORL, az, turn, to, { r: 1, from }), .0034, { lift: .006 }));
  [[-38, 14, 40, 66], [6, 16, 46, 70], [54, 12, 36, 60], [-78, 10, 44, 68], [28, 14, 30, 50]].forEach(([az, turn, from, to]) => blade(b, light, arc(WHORL, az, turn, to, { r: 1, from }), .0022, { lift: .004 }));
}
/** his one scar, in face-tile pixels: a broad band over the bridge of the nose and both cheeks */
function scar(g) { scarBand(g, [[232, 630], [330, 650], [440, 640], [512, 652], [600, 668], [700, 672]], 27, { seed: 17, fill: '#a9735f', core: '#7a4a3c' }); g.globalAlpha = 1; }
/** what he wears over the jacket: the rifle's strap, a buckled belt with a pouch, laced bracers, straps round the boots */
function gear_(b, A) {
  const J = A.J, hide = '#5a3a26', dark = '#382316', steel = '#8d8a86', brass = '#a8803c';
  // the strap across the chest, from the right shoulder to the left hip, front and back
  b.mesh(A.body.clip((x, y) => min(.021 - abs(y - 1.205 - x * -1.15) * .66, .19 - abs(x), y - 1.0, 1.45 - y)).push(() => .05), { color: hide, th: .007, mat: 5 });
  b.geo(new THREE.TorusGeometry(.026, .0065, 6, 4), 'chest', brass, 4, T(-.026, 1.235, .172, 0, 0, .78));
  b.mesh(waist(A, .958, .992, .056), { color: dark, th: .011, mat: 5 }); buckle(b, .975, .19, brass, dark);
  for (const [x, z, w] of [[-.155, .085, .07], [-.12, .13, .05]]) { b.geo(new THREE.BoxGeometry(w, .085, .045), 'hips', hide, 5, T(x, .915, z, 0, x * 4.6, 0)); b.geo(new THREE.BoxGeometry(w + .006, .030, .052), 'hips', dark, 5, T(x, .950, z, 0, x * 4.6, 0)); }
  both((s, n) => {
    const e = abs(J['fo' + n].x), h = abs(J['ha' + n].x), x0 = lerp(e, h, .36), x1 = lerp(e, h, .93);
    rolled(b, 'fo' + n, x0, x1, J['fo' + n], s, [[0, .040], [.02, .050], [.5, .043], [.98, .035], [1, .029]], hide, 20, 5);
    for (const t of [.12, .5, .86]) rolled(b, 'fo' + n, lerp(x0, x1, t - .06), lerp(x0, x1, t + .06), J['fo' + n], s, [[0, .040], [.1, .0535 - t * .016], [.9, .0525 - t * .016], [1, .039]], dark, 20, 5);
    const a = J['sh' + n], c = J['ft' + n];
    for (const y of [.30, .21]) { const k = (a.y - y) / (a.y - c.y); b.geo(new THREE.TorusGeometry(.066 - (.30 - y) * .09, .010, 6, 24), 'sh' + n, dark, 5, T(lerp(a.x, c.x, k), y, lerp(a.z, c.z, k), Math.PI / 2, 0, 0, [1, 1.12, 1])); b.geo(new THREE.BoxGeometry(.026, .022, .010), 'sh' + n, steel, 4, T(lerp(a.x, c.x, k) + s * .068, y, lerp(a.z, c.z, k) + .01, 0, s * 1.4, 0)); }
  });
}
export default () => {
  const A = avatar({ ...YOUNG, build: 1.24, hand: 1.27, footK: 1.13, wide: .034, neckK: 1.16, headK: 1.06, X: prof([1.0, .97], [1.14, 1.04], [1.32, 1.28], [1.5, 1.14]), jaw: [.008, 1], chin: [[1.505, .0240], [1.515, .0375], [1.53, .0535], [1.545, .0665], [1.56, .0770], [1.578, .0870]], brows: [1.658, 1.678, 1.8], slant: .12, eye: [1.22, 1.46], lid: .90 }), { J, body, sx, ex } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f5cfb4', hair = '#2f2f33', deep = '#17171a';
  skull(b, A, hair, skin, .084);
  // short jacket, sleeves rolled over bare forearms, open over a low vest; collar, cuffs and lining are pale
  const vee = prof([1.15, 0], [1.24, .030], [1.36, .060], [1.47, .076]), C = { ...blacks('#dfe6ff', .08, .050), lining: '#aaa294', collar: '#b5ad9e', cuff: '#b5ad9e', cuff2: '#a39b8d', sash: '#1f7a55', sash2: '#17593f', legs: '#34343c' };
  const coat = hunter(b, A, C, skin, { seed: 7, sleeve: 'rolled', hem: .985, vee, open: prof([.90, .118], [1.0, .100], [1.15, .086], [1.3, .084], [1.42, .078], [1.5, .072]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .058 }, buttons: 1, boot: .38, skirt: null, mould: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 }, pad: .012, limb: 1.04, loose: .024, sash: { y0: .920, y1: 1.005, tail: 1.65, wide: 1.6 } });
  gear_(b, A);
  hairFit(b, A.fm.k, () => sheetHair(b, () => { cap(b, deep, 1.772); hair_(b, hair, deep); paint_(b, '#141417', '#77777e'); }));
  return { id: 'mikhail', A, b, scale: 0.968, lift: .032, sho: sx + .01, inkBody: .75, legScale: 1.5, weapon: 'sword', look: { gloss: .3, ink: .45, hold: .07 }, face: { skin, blush: '#e3a286', lash: '#141117', brow: '#1f1d22', eye: { col: '#8a5fb8', dark: '#3f2462', light: '#c4a2ea' }, iris: .66, sheet: 1, lines: scar }, cloth: coat.cloth, folds: coat.folds };
};
