import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
import { surf, flat, boneAt } from '../kit/prologo.js';
// Ivan Darkan: young, dressed in dark grey and ash, and on his chest the only bright thing he wears: a silver eye with seven points, the sign of his house.
// The fire sword Hirehai is his: a black spine, an edge of embers.
WEAPONS.hirehai = () => ({ y0: .16, y1: 1.08, geo: pieceGeo([
  [bladeGeo(.05, 1.08, .021, .09, .11, .85), '#231718', 5], [bladeGeo(.07, 1.06, .010, .09, .12, .3), '#ff7a1e', 7, T(0, 0, .0125, 0, 0, 0, [1.3, 1, 1])], [bladeGeo(.09, .80, .0035, .07, .2, 1), '#ffd070', 7, T(0, 0, .002, 0, 0, 0, [2.2, 1, 1])],
  [new THREE.CylinderGeometry(.046, .046, .013, 8), '#4a2a20', 4, T(0, .050, 0)], ...[0, 1, 2, 3].map(i => [new THREE.ConeGeometry(.011, .070, 4), '#c8641e', 4, T(Math.cos(i * 1.5708) * .052, .078, Math.sin(i * 1.5708) * .052, Math.sin(i * 1.5708) * .55, 0, -Math.cos(i * 1.5708) * .55)]),
  [new THREE.CylinderGeometry(.0165, .0150, .27, 8), '#3a1612', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.25])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0170, .0032, 5, 8), '#1a1216', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]), [new THREE.SphereGeometry(.020, 10, 8), '#c8641e', 4, T(0, -.232, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .65, headK: 1.0, wide: .026, slant: .10, browS: .18, eye: [1.10, 1.10], jaw: [.006, .94] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e8bfa0', hair = '#4a3f3a', sheen = '#8a7a70', coat = '#33353e', inner = '#1a1b21', shirt = '#17181d', legs = '#26262d', boot = '#1c191c', silver = '#d8dde8', ash = '#6a6e7c';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .06)), { color: skin, mat: 1 });
  // a high closed shirt, and a short jacket over it, open in a narrow V with the sign between
  b.mesh(body.clip((x, y) => min(y - .95, ny + .006 - y, sx + .03 - abs(x))).push(() => .008), { color: shirt, mat: 0 });
  collar(b, 'neck', shirt, t => { const a = (180 - 178 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .073, ny - .020, C * .069 + .005], [S * .072, ny + .055, C * .068 + .008]]; }, 30, .007, 0);
  const open = y => .020 + .085 * smooth(1.12, 1.40, y);
  b.mesh(body.clip((x, y, z) => min(y - 1.05, wx - .050 - abs(x), abs(x) < .15 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push(() => .022), { color: coat, inner, th: .007, sim: { grow: (x, y) => .010 + .016 * smooth(1.2, 1.05, y), pin: (x, y) => max(smooth(1.36, 1.43, y) * (abs(x) < sx + .03), .35, smooth(wx - .08, wx - .05, abs(x))), drop: .2 } });
  collar(b, 'neck', coat, t => { const a = (180 - 140 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .086, ny - .030, C * .082 + .010], [S * (.100 + .02 * f), ny + .052 - .03 * f * f, C * .096 + .016]]; }, 34, .008, 0);
  b.mesh(trousers(A, { top: .975, bot: .22, k: prof([.22, .012], [.34, .034], [.55, .030], [.8, .022], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .008 + .03 * near(y, .40, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.26, .24, y), .14), drop: .22 } });
  b.mesh(waist(A, .94, .99, .038), { color: '#4a4440', th: .012, mat: 5 }); boots(b, A, { color: boot, sole: '#0b090b', top: .34, off: .015, cuff: '#4a4440' });
  // the sign: an eye in a ring, seven points around it
  { const y = 1.245, z = surf(A, 0, y) + .030, g = (q, c, m, t) => b.geo(q, boneAt(y), c, m, t);
    g(new THREE.CylinderGeometry(.052, .052, .008, 28), '#20242e', 4, T(0, y, z, Math.PI / 2)); g(new THREE.TorusGeometry(.052, .0055, 8, 30), silver, 4, T(0, y, z + .004));
    g(flat([[-.040, 0], [-.020, .017], [0, .022], [.020, .017], [.040, 0], [.020, -.017], [0, -.022], [-.020, -.017]]), silver, 4, T(0, y, z + .002)); g(new THREE.CylinderGeometry(.0135, .0135, .008, 20), '#20242e', 4, T(0, y, z + .008, Math.PI / 2)); g(new THREE.SphereGeometry(.0065, 10, 8), '#8ad0ff', 7, T(0, y, z + .012));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, l = i === 0 ? .034 : .024; g(new THREE.ConeGeometry(.0070, l, 4), silver, 4, T(Math.sin(a) * (.056 + l / 2), y + Math.cos(a) * (.056 + l / 2), z, 0, 0, -a)); } }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07 });
    flames(b, hair, sheen, [
      { el: -18, az: [105, 255], n: 7, L: .09, w: .040, rise: .3, dir: [0, -.9, -.2], curl: [0, .2, -.2] },
      { el: 14, az: [82, 278], n: 10, L: .11, w: .046, rise: .5, dir: [0, -.5, -.5], curl: [0, .2, .2] },
      { el: 44, az: [56, 304], n: 10, L: .12, w: .048, rise: .55, dir: [-.2, -.1, -.4], curl: [0, .1, .4] },
      { el: 72, az: [-150, 150], n: 10, L: .12, w: .046, rise: .65, dir: [-.3, .2, .3], curl: [0, -.3, .3], fan: 1.2 },
    ], { seed: 83 });
    drape(b, hair, sheen, [[-70, 46, -.112, 1.625, .028, .022, 0, .016], [-36, 60, -.076, 1.660, .034, .046, -.01, .012], [-8, 64, -.036, 1.668, .036, .052, -.02, .010], [22, 64, .010, 1.672, .036, .052, -.03, .010], [50, 54, .080, 1.660, .032, .040, -.01, -.010]]);
  });
  { const D = dress(b, A); D.strap('#4a4440', { dir: -1, y: 1.13, off: .040, buckle: silver }); D.pouch('#3a3438', '#22202a', { x: .15 }); D.bracer('#20222a', ash, { side: 'L', from: .4, to: .94, at: [.15, .85] }); D.bracer('#20222a', ash, { side: 'R', from: .7, to: .94, at: [.5] }); }
  return { id: 'ivan', A, b, scale: .975, lift: .035, sho: sx + .01, weapon: 'hirehai', face: { skin, blush: '#d0907c', lash: '#1c1614', brow: '#3a302c', eye: { col: '#8a9ab4', dark: '#2c3648', light: '#dce8f8' }, iris: .80, mouthW: 44, sheet: 1 }, cloth: [] };
};
