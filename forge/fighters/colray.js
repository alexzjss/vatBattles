import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Ray Dux, champion of the Wind (battle 20, the Coliseum): sandy hair swept back, sleeveless teal vest with a white edge over bare arms, loose white trousers tied at the ankle, a long jade sash, wrapped forearms, flat fighting shoes. Bare hands.
export default () => {
  const A = avatar({ ...YOUNG, build: .78, headK: .98, neckK: 1.14, wide: .030, jaw: [.010, .93], slant: .10, browS: .30, browH: 2.0, eye: [1.06, 1.14], arm: prof([0, 1.24], [.22, 1.24], [.45, 1.02], [.57, 1.16], [.72, 1.08], [.88, .94], [1, .94]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d9a478', hair = '#c9a05e', tip = '#e7cd92', vest = '#176e6a', dark = '#0f3f42', white = '#ece8df', fold = '#b9b4ad', jade = '#48d6a4', wrap = '#e2d8c4', shoe = '#201c22';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx + .01)), { color: skin, mat: 1 });
  // the chest shows in the open neck of the vest
  b.mesh(body.clip((x, y, z) => min(y - 1.10, ny + .012 - y, z, .09 - abs(x))).push(() => .002), { color: skin, mat: 1 });
  const open = prof([.88, -.01], [1.10, -.004], [1.20, .016], [1.32, .046], [1.46, .082]);
  b.mesh(body.clip((x, y, z) => min(y - .985, sx + .026 - abs(x), abs(x) < .17 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push(() => .013), { color: vest, inner: dark, th: .006, colorFn: (x, y, z, c) => (z > 0 && abs(x) - open(y) < .011 && y > 1.02) || abs(x) > sx + .002 ? c.set(white) : c,
    sim: { grow: () => .012, pin: (x, y) => max(smooth(1.36, 1.43, y), smooth(1.04, 1.0, y), .30), soft: () => .15, drop: .15 } });
  // trousers: very loose, gathered hard at the ankle, so the kicks read
  b.mesh(trousers(A, { top: 1.0, bot: .120, k: prof([.12, .010], [.17, .052], [.30, .048], [.50, .040], [.70, .040], [.86, .032], [.95, .016], [1.0, .010]) }), { color: white, inner: fold, th: .005, sim: { grow: (x, y) => .012 + .055 * near(y, .20, .09) + .024 * near(y, .52, .14), pin: (x, y) => max(smooth(.90, .96, y), smooth(.155, .135, y), .12), drop: .25 } });
  // the sash: wide, knotted on his left, two long ends
  b.mesh(waist(A, .955, 1.035, .030), { color: jade, th: .010, mat: 5 });
  b.geo(new THREE.SphereGeometry(1, 14, 10).scale(.036, .032, .026), 'hips', jade, 5, T(.110, .992, .122));
  for (const [dx, len, rz] of [[.0, .30, .10], [.035, .24, .30]]) b.strip([[[.092 + dx, .985, .142], [.126 + dx, .985, .138]], [[.096 + dx + rz * .1, .985 - len * .5, .150], [.134 + dx + rz * .1, .985 - len * .5, .146]], [[.094 + dx + rz * .2, .985 - len, .146], [.140 + dx + rz * .2, .985 - len - .012, .142]]], 'thL', jade, 5, .004);
  // wraps from the middle of the forearm to the wrist
  b.mesh(A.body.clip((x, y) => min(abs(x) - (wx - .135), wx - .004 - abs(x), y - 1.0)).push(() => .005), { color: wrap, th: .004, mat: 0, colorFn: (x, y, z, c) => ((abs(x) * 55 + Math.atan2(y - J.haL.y, z) * .9) % 1 + 1) % 1 < .12 ? c.set(fold) : c });
  b.mesh(A.form.clip((x, y) => min(.150 - y, y - .085, .3 - abs(x)))._relax(8).push(() => .012), { color: dark, th: .006, mat: 5 });
  boots(b, A, { color: shoe, sole: '#d8d2c6', top: .095, off: .008, low: 1 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.738); lay(b, hair, tip, [[64, 17, 74, .048, .34, .018], [88, 18, 74, .048, .30, .012], [112, 16, 64, .046, .28, .006], [136, 13, 54, .042, .26, .000], [42, 13, 62, .044, .40, .024], [24, 9, 46, .042, .46, .030]], { seed: 21, k: 1.09, brow: .47, side: -.40, tilt: 40, swirl: 10 });
    // the fringe: swept up off the hairline and falling across to his right, over the brow
    for (const [x0, x1, y1, w] of [[.060, .020, 1.742, .040], [.040, -.020, 1.722, .044], [.015, -.052, 1.712, .046], [-.012, -.074, 1.706, .040], [-.040, -.098, 1.690, .034], [.070, .092, 1.712, .030]]) strandlock(b, hair, tip, [V(x0, 1.766, .074), V(x0 - .004, 1.812, .110), V((x0 + x1) / 2, 1.802, .142), V(x1, y1 + .030, .140), V(x1 - .012, y1, .122)], w, { th: .45, seg: 22, sharp: .9, puff: .55 }); });
  // champion of the Wind: a jade talisman, a jade armband, a wind cord across the vest
  { const D = dress(b, A); D.pendant('#201c22', '#48d6a4', { shape: 'ring', y: 1.29, off: .016, r: .028, mat: 7 }); D.armband('#48d6a4', { side: 'L', at: .48, trim: '#e7cd92' }); D.strap('#e2d8c4', { dir: 1, y: 1.17, w: .010, off: .026 }); }
  return { id: 'colray', A, b, scale: 1.0, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#c07a5c', lash: '#2a1a10', brow: '#7a5a30', eye: { col: '#2aa88a', dark: '#0c4a40', light: '#a8f2d8' }, iris: .80, mouth: 'smirk' }, cloth: [] };
};
