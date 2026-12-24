import { dress } from '../kit/dress.js';
import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, smooth } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { shell, strandlock } from '../kit/hair.js';
import { views, spike, bang, cover, stroke, sheetHair } from '../kit/sheet.js'; import { V } from '../../src/core/math.js';
// Shinkai: the cold one. Slim and long, a big mop of sharp blue-black spikes, a white shirt hanging open in a torn black coat lined with wine.
// The hair is the character sheet's, point by point: every tip below was read off the front and side drawings (forge/kit/sheet.js explains the coordinates).
function hair_(b, hair, deep, streak) {
  shell(b, deep, { k: 1.07, brow: .66, side: .06, nape: -.62 }); shell(b, hair, { k: 1.09, brow: .72, side: .24, nape: -.36 });
  const S = (x, y, z, w, o = {}, c = hair) => spike(b, c, V(x, y, z), w, o);
  // the outline seen from the front, from his right jaw over the crown to his left: [x, y, z, half-width]
  [[-.138, 1.615, .030, .030], [-.166, 1.649, .012, .036], [-.164, 1.681, -.010, .034], [-.180, 1.731, .000, .046], [-.144, 1.774, .040, .040], [-.143, 1.814, -.012, .046],
    [-.086, 1.834, .050, .046], [-.062, 1.872, .014, .048], [.032, 1.868, .026, .050], [.076, 1.848, -.022, .048], [.136, 1.796, .010, .048], [.168, 1.740, -.004, .046], [.171, 1.681, -.014, .040], [.152, 1.650, .014, .034], [.142, 1.620, .030, .028]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i, back: .55 }));
  // the crest seen from the side, from the points that jut over his forehead to the nape
  [[.045, 1.732, .200, .040], [-.050, 1.800, .172, .040], [.050, 1.822, .122, .046], [-.040, 1.860, .096, .048], [.030, 1.862, .004, .048], [-.028, 1.845, -.054, .050], [.034, 1.790, -.122, .056], [-.052, 1.742, -.158, .056]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 20, back: i < 3 ? .75 : .5, lift: i < 3 ? 1.22 : 1.12 }));
  [[.082, 1.688, -.156, .046], [-.090, 1.660, -.140, .044], [.050, 1.622, -.142, .040]].forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 30, back: .6 }));
  // the nape, in the shade: short points down the back of the neck
  [[-.070, 1.592, -.108, .034], [.076, 1.596, -.104, .034], [-.040, 1.566, -.098, .034], [.034, 1.545, -.078, .032], [-.006, 1.570, -.100, .036], [-.092, 1.622, -.092, .030], [.098, 1.630, -.086, .030]]
    .forEach(([x, y, z, w], i) => S(x, y, z, w, { i: i + 36, back: .5, lift: 1.08 }, deep));
  cover(b, hair, [[70, [30, 100, 165, -130, -55], .066, .066, .28], [46, [60, 104, 140, 176, -148, -112, -68], .082, .064, .26, .006], [22, [68, 96, 128, 160, -168, -136, -104, -74], .088, .056, .28, .012], [2, [112, 142, 172, -158, -126], .076, .050, .30, .014]],
    { sweep: -.20, skip: (el, az) => el < 30 && az > 0 && az < 100 });
  cover(b, deep, [[-22, [130, 160, -170, -142], .060, .040, .30, .014]]);
  // the fringe: broad points over the brows, one long blade between the eyes. [x, y of the point, half-width]
  [[-.095, 1.630, .026], [-.064, 1.668, .030], [-.040, 1.684, .030], [.014, 1.640, .022], [.058, 1.650, .030], [.082, 1.634, .026], [.112, 1.626, .024], [-.118, 1.646, .024], [.036, 1.688, .026]]
    .forEach(([x, y, w], i) => bang(b, hair, x, y, w, { i }));
  [-1, 1].forEach((s_, i) => bang(b, hair, s_ * .114, 1.660, .032, { az: s_ * 58, z: .072, el: 58, arch: 1.2, i: 12 + i }));
  bang(b, hair, -.012, 1.602, .030, { az: 14, z: .170, i: 9, arch: 1.26 });
  // the locks in front of the ears
  [-1, 1].forEach((s_, i) => { strandlock(b, hair, hair, [V(s_ * .094, 1.730, .052), V(s_ * .122, 1.680, .050), V(s_ * .118, 1.598, .030)], .026, { th: .3, seg: 14, clean: 1, st: 40 + i }); });
}
/** the short strokes of light the drawing puts on the hair */
function shine(b, c) {
  const S = views({ front: [114, 645], side: [223.3, 644], back: 585, k: .0026 });
  const F = (pts, w = .0026) => stroke(b, S, 'f', pts, c, w), L = (pts, w = .0026) => stroke(b, S, 's', pts, c, w), B = (pts, w = .0026) => stroke(b, S, 'b', pts, c, w);
  F([[86, 597], [82, 604], [77, 609]]); F([[90, 600], [86, 606]], .002); F([[81, 596], [79, 600]], .0018); F([[128, 598], [123, 606], [121, 611]]); F([[131, 603], [128, 609]], .0018); F([[150, 597], [154, 604], [157, 612]]); F([[146, 601], [150, 607]], .0018); F([[105, 600], [101, 608]], .002);
  for (const x of [1, -1]) { const P = pts => stroke(b, x > 0 ? S : { s: (u, v) => S.s(u, v, -.3) }, 's', pts, c, .0024); if (x > 0) { L([[236, 595], [232, 604]]); L([[240, 598], [237, 606]], .002); L([[272, 600], [277, 608]]); L([[278, 602], [282, 607]], .0018); L([[303, 598], [309, 606]]); L([[310, 601], [315, 607]], .002); } }
  B([[546, 598], [543, 606]]); B([[552, 596], [549, 604]], .002); B([[558, 600], [557, 607]], .0018); B([[602, 596], [608, 604]]); B([[608, 594], [614, 601]], .002); B([[615, 598], [619, 603]], .0018);
}
export default () => {
  const A = avatar({ ...YOUNG, build: 1.12, wide: .034, neckK: 1.12, headK: 1.04, X: prof([1.0, .96], [1.14, 1.02], [1.32, 1.24], [1.5, 1.12]), jaw: [.008, 1], chin: [[1.505, .0240], [1.515, .0375], [1.53, .0535], [1.545, .0665], [1.56, .0770], [1.578, .0870]], brows: [1.650, 1.668, 2.0], slant: .10, eye: [1.18, 1.16], lid: .66 }), { sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f4d1b6', hair = '#1c2029', deep = '#12151d';
  skull(b, A, hair, skin, .084);
  const C = { ...blacks('#3f6fe0', .058), shirt: '#cfcad6', shirtIn: '#b9b3c4', vest: '#26242e', lining: '#4a1322', collarIn: '#3c0f1c' };
  const coat = hunter(b, A, C, skin, { seed: 3, sleeve: 'long', vee: prof([1.392, 0], [1.402, .034], [1.43, .054], [1.47, .070]), open: prof([.94, .098], [1.08, .090], [1.2, .098], [1.32, .104], [1.42, .098], [1.5, .088]), collar: 'storm', gap: 46, boot: .37, lapel: { y0: 1.10, y1: 1.360, w: .062 }, buttons: 1, mould: { chest: 1.02, waist: .94, hip: .95 }, pad: .010,
    shirt: { open: prof([.88, .050], [1.0, .034], [1.15, .032], [1.28, .042], [1.40, .062], [1.48, .072]), hem: .885 }, skirt: { front: 25, back: 183, len: .61, flare: .17, tail: q => .14 * smooth(.35, 1, q), rag: .05 } });
  hairFit(b, A.fm.k, () => sheetHair(b, () => { cap(b, hair, 1.75); hair_(b, hair, deep); shine(b, '#4d586c'); }));
  // the cold one: a sword harness under the open coat and one gloveless bracer
  { const D = dress(b, A); D.strap('#2a1c22', { dir: -1, y: 1.17, w: .016, off: .050, buckle: '#8d8a96' }); D.bracer('#17151c', '#8a1a2a', { side: 'R', from: .55, to: .94, off: .026, at: [.12, .88] }); }
  return { id: 'shinkai', A, b, scale: 0.985, lift: .034, sho: sx + .01, legScale: 1.6, weapon: 'katana', face: { skin, lash: '#15131b', brow: '#15171e', eye: { col: '#e3ad4c', dark: '#85541a', light: '#ffe6a0' }, iris: 1.0, sheet: 1 }, cloth: coat.cloth, folds: coat.folds };
};
