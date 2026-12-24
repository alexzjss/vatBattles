import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Clint, a heavy (battle 20, the Coliseum): the biggest man on the sand. Shaved head, a brown walrus moustache and short beard, a cut-off denim jacket open over the chest, black jeans, a rodeo buckle, square boots, leather bands on the wrists.
export default () => {
  const A = avatar({ ...ADULT, build: 1.42, headK: .90, neckK: 1.55, wide: .084, hand: 1.24, footK: 1.14, jaw: [-.004, 1.08], slant: .08, browS: .34, browH: 3.0, browY: -.005, eye: [.96, .86], arm: prof([0, 1.66], [.24, 1.70], [.45, 1.40], [.57, 1.58], [.72, 1.46], [.88, 1.14], [1, 1.1]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d89a70', shaved = '#a8765a', beard = '#5a3620', denim = '#5a7aa0', deep = '#34496a', black = '#26242c', leather = '#4a2c1c', silver = '#c8ccd8', boot = '#2c1c14';
  skull(b, A, shaved, skin); b.mesh(skinPart(A, armF(sx + .01)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .97, ny + .002 - y, sx - .01 - abs(x))).push(() => .001), { color: skin, mat: 1 });
  const open = prof([.88, .055], [1.10, .062], [1.30, .082], [1.46, .100]);
  b.mesh(body.clip((x, y, z) => min(y - 1.05, sx + .034 - abs(x), abs(x) < .19 ? ny + .004 - y : 1, z > 0 && abs(x) < .24 ? abs(x) - open(y) : 1))._relax(6).push(() => .018), { color: denim, inner: deep, th: .009, colorFn: (x, y, z, c) => (z > 0 && abs(x) - open(y) < .018) || y < 1.085 || abs(x) > sx + .018 ? c.set(deep) : z > 0 && abs(abs(x) - .14) < .045 && abs(y - 1.30) < .006 ? c.set(deep) : c, sim: { grow: () => .012, pin: (x, y) => max(smooth(1.36, 1.43, y), .30), soft: () => .1, drop: .15 } });
  b.mesh(trousers(A, { top: .99, bot: .105, k: prof([.10, .024], [.2, .028], [.5, .018], [.8, .016], [1.0, .012]) }), { color: black, inner: '#141319', th: .005, sim: { grow: (x, y) => .007 + .028 * near(y, .17, .08), pin: (x, y) => max(smooth(.90, .95, y), .14), drop: .18 } });
  b.mesh(waist(A, .945, .998, .032), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.SphereGeometry(1, 18, 12).scale(.060, .046, .018), 'hips', silver, 4, T(0, .972, .172));
  boots(b, A, { color: boot, sole: '#140c08', top: .24, off: .020 });
  b.mesh(A.body.clip((x, y) => min(abs(x) - (wx - .085), wx - .010 - abs(x), y - 1.0)).push(() => .008), { color: leather, th: .006, mat: 5 });
  hairFit(b, A.fm.k, () => {
    // the moustache, two thick wings, and the chin
    both(s => strandlock(b, beard, '#7a4a2a', [V(s * .004, 1.562, .116), V(s * .024, 1.566, .120), V(s * .044, 1.556, .112), V(s * .056, 1.536, .100), V(s * .060, 1.510, .092)], .024, { th: .8, seg: 16 }));
    b.geo(new THREE.SphereGeometry(1, 20, 14).scale(.040, .030, .026), 'head', beard, 5, T(0, 1.496, .086)); });
  // the biggest man on the sand: a chain across the chest, a studded armband, stitched boot straps
  { const D = dress(b, A); D.armband('#4a2c1c', { side: 'L', at: .55, h: .06, trim: '#c8ccd8' }); D.pendant('#5a5a62', '#c8ccd8', { shape: 'tooth', y: 1.30, off: .020 }); D.shin(null, '#4a2c1c', { y0: .12, y1: .22, off: .022, at: [.5] }); D.pouch('#4a2c1c', '#2c1c14', { x: .15, w: .085 }); }
  return { id: 'colclint', A, b, scale: 1.09, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#c06a48', lash: '#2a160c', brow: beard, eye: { col: '#5a6a7a', dark: '#222a34', light: '#a8b8c8' }, iris: .70 }, cloth: [] };
};
