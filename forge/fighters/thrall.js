import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { lay } from '../kit/hair.js';
// A man of the crowd at Appel-Kai who is no longer himself: dark work jacket, flat cap, a black armband, eyes black from lid to lid.
export default () => {
  const A = avatar({ ...YOUNG, build: .5, headK: 1.0, wide: .026, slant: .02, browS: .06, eye: [1.06, 1.26] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e2b594', hair = '#221a1c', coat = '#3c3a44', legs = '#2a2830', shirt = '#a9a2a0', boot = '#1c1618', hat = '#2a2630';
  skull(b, A, hair, skin); for (const x of [1, -1]) b.geo(new THREE.CylinderGeometry(.052, .050, .056, 20, 1, true).rotateZ(Math.PI / 2), x > 0 ? 'upL' : 'upR', '#0c0b10', 5, T(x * (sx + .11), A.J.upL.y, A.J.upL.z)); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - 1.18, ny + .012 - y, z, .075 - abs(x))).push(() => .007), { color: shirt, mat: 0 });
  const open = prof([.88, -.02], [1.13, -.02], [1.17, .004], [1.30, .044], [1.46, .084]);
  b.mesh(body.clip((x, y, z) => min(y - .950, wx - .030 - abs(x), abs(x) < .16 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push((x, y) => .020 + .004 * smooth(1.08, .97, y) + .008 * smooth(sx + .05, sx + .2, abs(x))), { color: coat, inner: '#2f2b30', th: .007, sim: { grow: (x, y) => .02 + .03 * smooth(1.1, .9, y), pin: (x, y) => max(smooth(1.38, 1.44, y) * (abs(x) < sx + .03), .30, smooth(wx - .06, wx - .035, abs(x))), soft: (x, y) => .5 * smooth(1.1, .92, y), drop: .3 } });
  collar(b, 'chest', coat, t => { const a = (180 - 158 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .086, ny - .012 - .03 * f ** 3, C * .080 + .004], [S * .118, ny + .018 - .06 * f ** 3, C * .108 + .008]]; }, 30, .008, 5);
  b.mesh(trousers(A, { top: .985, bot: .085, k: prof([.08, .034], [.2, .030], [.5, .028], [.8, .022], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .010 + .03 * near(y, .14, .08), pin: (x, y) => max(smooth(.90, .95, y), .14), soft: (x, y) => .25 * smooth(.45, .15, y), drop: .2 } });
  b.mesh(waist(A, .945, .988, .036), { color: boot, th: .012, mat: 5 }); boots(b, A, { color: boot, sole: '#17120f', top: .15, off: .012, low: 1 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.738); lay(b, hair, '#4d382d', [[92, 12, 40, .032, .30, .004], [112, 12, 36, .032, .30, .002], [70, 11, 46, .036, .34, .008]], { seed: 9, k: 1.07, brow: .5, side: -.3 });
    const g = new THREE.SphereGeometry(1, 30, 14, 0, 6.2832, 0, 1.62); g.scale(.150, .092, .168); b.geo(g, 'head', hat, 5, T(0, 1.738, -.006, .06)); const v = new THREE.CylinderGeometry(1, 1, .10, 26, 1, false, -1.05, 2.1); v.scale(.128, .10, .098); b.geo(v, 'head', hat, 5, T(0, 1.728, .086, .22)); });
  // taken from the crowd: braces and a work pouch
  { const D = dress(b, A); D.strap('#1c1a20', { dir: 1, off: .032 }); D.strap('#1c1a20', { dir: -1, off: .034 }); D.pouch('#3a2c26', '#241a16', { x: -.14, off: .06 }); }
  return { id: 'thrall', A, b, scale: .99, lift: .03, sho: sx + .01, weapon: 'baton', lod: 30000, face: { skin, blush: '#c09088', lash: '#0c0a10', brow: hair, sclera: '#0a090d', scleraShade: '#050406', eye: { col: '#141019', dark: '#050406', light: '#3a2430' }, iris: .95 }, cloth: [] };
};
