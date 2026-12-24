import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { lay } from '../kit/hair.js';
// A man of the city: work jacket, flat cap. The game recolours him (src/combat/crowd.js), so every piece of clothing keeps one flat colour of its own.
export default () => {
  const A = avatar({ ...YOUNG, build: .5, headK: 1.0, wide: .026, slant: .02, browS: .06, eye: [1.06, 1.26] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e2b594', hair = '#3b2a22', coat = '#5d6b62', legs = '#4a4652', shirt = '#d9d2c4', boot = '#3a2c26', hat = '#6a5a4a';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - 1.18, ny + .012 - y, z, .075 - abs(x))).push(() => .007), { color: shirt, mat: 0 });
  const open = prof([.88, -.02], [1.13, -.02], [1.17, .004], [1.30, .044], [1.46, .084]);
  b.mesh(body.clip((x, y, z) => min(y - .950, wx - .030 - abs(x), abs(x) < .16 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push((x, y) => .020 + .004 * smooth(1.08, .97, y) + .008 * smooth(sx + .05, sx + .2, abs(x))), { color: coat, inner: '#2f2b30', th: .007, sim: { grow: (x, y) => .02 + .03 * smooth(1.1, .9, y), pin: (x, y) => max(smooth(1.38, 1.44, y) * (abs(x) < sx + .03), .30, smooth(wx - .06, wx - .035, abs(x))), soft: (x, y) => .5 * smooth(1.1, .92, y), drop: .3 } });
  collar(b, 'chest', coat, t => { const a = (180 - 158 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .086, ny - .012 - .03 * f ** 3, C * .080 + .004], [S * .118, ny + .018 - .06 * f ** 3, C * .108 + .008]]; }, 30, .008, 5);
  b.mesh(trousers(A, { top: .985, bot: .085, k: prof([.08, .034], [.2, .030], [.5, .028], [.8, .022], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .010 + .03 * near(y, .14, .08), pin: (x, y) => max(smooth(.90, .95, y), .14), soft: (x, y) => .25 * smooth(.45, .15, y), drop: .2 } });
  b.mesh(waist(A, .945, .988, .036), { color: boot, th: .012, mat: 5 }); boots(b, A, { color: boot, sole: '#17120f', top: .15, off: .012, low: 1 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.738); lay(b, hair, '#4d382d', [[92, 12, 40, .032, .30, .004], [112, 12, 36, .032, .30, .002], [70, 11, 46, .036, .34, .008]], { seed: 9, k: 1.07, brow: .5, side: -.3 });
    const g = new THREE.SphereGeometry(1, 30, 14, 0, 6.2832, 0, 1.62); g.scale(.150, .092, .168); b.geo(g, 'head', hat, 5, T(0, 1.738, -.006, .06)); const v = new THREE.CylinderGeometry(1, 1, .10, 26, 1, false, -1.05, 2.1); v.scale(.128, .10, .098); b.geo(v, 'head', hat, 5, T(0, 1.728, .086, .22)); });
  // a working man: satchel on a strap, coat buttons
  { const D = dress(b, A); D.strap(boot, { dir: 1, off: .040 }); D.pouch(boot, hat, { x: .16, w: .10, h: .10, y: .91, off: .07 }); }
  return { id: 'citizen', A, b, scale: .99, lift: .03, sho: sx + .01, weapon: null, lod: 26000, face: { skin, blush: '#d99a80', lash: '#2a1c18', brow: hair, eye: { col: '#6a4a30', dark: '#2a1a12', light: '#b08a5a' }, iris: .92 }, cloth: [] };
};
