import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Bowie Wick, a dancer who fights (battle 20, the Coliseum): long locs tied high and falling down the back, warm brown skin, an open violet vest over a bare chest, very wide saffron trousers, a woven band on the arm, light shoes.
export default () => {
  const A = avatar({ ...YOUNG, build: .5, headK: 1.0, neckK: 1.06, wide: .018, jaw: [.010, .93], slant: -.02, browS: .06, browH: 1.6, eye: [1.10, 1.14] }), { J, body, sx, wx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b9774e', hair = '#2c1a14', tip = '#8a5a2c', violet = '#6a3a9a', deep = '#3a1c5a', saffron = '#e8a224', brown = '#9a641a', band = '#2fa8a0', shoe = '#ece4d2';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx + .01)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .002 - y, sx - .01 - abs(x))).push(() => .001), { color: skin, mat: 1 });
  const open = prof([.88, .050], [1.10, .058], [1.30, .072], [1.46, .092]);
  b.mesh(body.clip((x, y, z) => min(y - 1.06, sx + .022 - abs(x), abs(x) < .17 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push(() => .014), { color: violet, inner: deep, th: .006, colorFn: (x, y, z, c) => (z > 0 && abs(x) - open(y) < .014) || y < 1.085 ? c.set(saffron) : c, sim: { grow: () => .014, pin: (x, y) => max(smooth(1.36, 1.43, y), .22), soft: () => .25, drop: .2 } });
  b.mesh(trousers(A, { top: .985, bot: .165, k: prof([.16, .014], [.22, .064], [.32, .062], [.50, .058], [.70, .056], [.86, .040], [.95, .018], [1.0, .010]) }), { color: saffron, inner: brown, th: .005, colorFn: (x, y, z, c) => y < .19 ? c.set(violet) : c, sim: { grow: (x, y) => .014 + .070 * near(y, .25, .11) + .036 * near(y, .55, .17), pin: (x, y) => max(smooth(.90, .96, y), smooth(.20, .18, y), .10), drop: .3 } });
  b.mesh(waist(A, .945, 1.005, .030), { color: band, th: .010, mat: 5 });
  // bare ankles between the trousers and the shoes
  b.mesh(A.body.clip((x, y) => min(.215 - y, y - .050, .3 - abs(x))), { color: skin, mat: 1 });
  boots(b, A, { color: shoe, sole: '#8a6a44', top: .085, off: .007, low: 1 });
  b.mesh(A.body.clip((x, y) => min(x - (ex - .11), ex - .055 - x, y - 1.0)).push(() => .007), { color: band, th: .004, mat: 5 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.736);
    // the locs: gathered high at the back, then falling loose
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, r = .096, x = Math.sin(a) * r, z = Math.cos(a) * r, fall = z > .02 ? .0 : 1; const root = V(x, 1.745 + .018 * Math.cos(a * 3), z * .9 - .004), top = V(x * .5, 1.842 + (i % 3) * .008, -.050 + z * .25), end = V(x * 1.35 + (i % 2 ? .02 : -.02), 1.50 - (i % 5) * .035, -.150 - (i % 3) * .022);
      strandlock(b, hair, tip, [root, V((root.x + top.x) / 2 * 1.1, (root.y + top.y) / 2 + .022, (root.z + top.z) / 2), top, V((top.x + end.x) / 2 * 1.2, 1.79 - (i % 4) * .02, -.150), end], .022 + (i % 3) * .003, { th: .9, seg: 20, sharp: .5, puff: .5 }); }
    b.geo(new THREE.TorusGeometry(.052, .014, 8, 20), 'head', band, 5, T(0, 1.830, -.060, 1.2)); });
  // a dancer: beads at wrists and neck, coins on a low second sash
  { const D = dress(b, A); D.beads('#e8a224', '#2fa8a0', { side: 'R' }); D.beads('#e8a224', '#2fa8a0', { side: 'L', dx: -.05 }); D.pendant('#3a2418', '#2fa8a0', { shape: 'ring', y: 1.30, off: .012 }); D.belt('#6a3a9a', { y: .945, h: .018, off: .052 }); for (let i = -4; i <= 4; i++) b.geo(new THREE.CylinderGeometry(.014, .014, .004, 12), 'hips', '#e8c04a', 4, T(i * .028, .926 - (i % 2 ? .012 : 0), D.surf(i * .028, .93) + .062, Math.PI / 2)); D.hang('sashB', .11, { z: .12, len: .30, w: .08, color: '#6a3a9a', inner: '#3a1c5a', y: .95 }); }
  return { id: 'colbowie', A, b, scale: .99, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#8a4a30', lash: '#1a0e08', brow: hair, eye: { col: '#8a5a1c', dark: '#3a2006', light: '#f0c070' }, iris: .84, mouth: 'smirk' }, cloth: [] };
};
