import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell, strandlock } from '../kit/hair.js';
import { sheet, sleeves } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
// 216, Dean Cryogon: deep blue hair caught high in a loose tail, a pale ice-blue kimono jacket crossed left over right, a white scarf,
// a navy hakama, dark wraps on the arms, and a katana with an open ring for a guard.
WEAPONS.hyoto = () => ({ y0: .16, y1: 1.10, geo: pieceGeo([[bladeGeo(.06, 1.10, .0180, .085, .08, .8), '#eef4fc', 4], [bladeGeo(.09, 1.00, .0045, .085, .05, 1), '#8ac8ee', 7, T(0, 0, .0140, 0, 0, 0, [1.15, 1, 1])],
  [new THREE.TorusGeometry(.050, .0075, 8, 30), '#20242e', 4, T(0, .052, 0, Math.PI / 2)], [new THREE.TorusGeometry(.028, .0050, 6, 20), '#20242e', 4, T(0, .052, 0, Math.PI / 2)], ...[0, 1, 2, 3].map(i => [new THREE.BoxGeometry(.024, .008, .008), '#20242e', 4, T(Math.cos(i * 1.5708) * .039, .052, Math.sin(i * 1.5708) * .039, 0, -i * 1.5708)]),
  [new THREE.CylinderGeometry(.0165, .0155, .28, 8), '#10141f', 0, T(0, -.09, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0166, .0035, 5, 8), '#dfe8f4', 0, T(0, -.20 + i * .050, 0, Math.PI / 2 + .35)]), [new THREE.CylinderGeometry(.020, .020, .022, 8), '#b8c4d8', 4, T(0, -.232, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .6, headK: 1.0, neckK: 1.04, wide: .022, slant: .10, browS: .12, eye: [1.14, 1.06], lid: .76, jaw: [.006, .93] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#efcbb0', hair = '#172c56', sheen = '#3c6aa8', root = '#0c1630', pale = '#7fbccc', pale2 = '#3f7a90', white = '#e8eef2', navy = '#1b2442', navy2 = '#0f1528', dark = '#181a26';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .008 - y, sx + .02 - abs(x))).push(() => .006), { color: white, mat: 0 });
  // the jacket: crossed, the left side over the right
  const vee = y => .012 + .085 * smooth(1.18, 1.44, y);
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .008 - y, sx + .04 - abs(x), z > 0 ? abs(x - (y - 1.20) * .10) - vee(y) : 1))._relax(10).push(() => .018), { color: pale, inner: pale2, th: .006 });
  for (const s of [1, -1]) b.strip(Array.from({ length: 15 }, (_, i) => { const t = i / 14, y = lerp(ny - .02, 1.02, t), x = s * (.100 - .135 * smooth(0, 1, t)) + .0, z = reach(A, x, y) + (s > 0 ? .030 : .024); return [[x - s * .002, y, z], [x + s * .024, y, z - .002]]; }), y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : y > 1 ? 'spine' : 'hips', navy, 0, .003);
  sleeves(b, A, { color: pale, inner: pale2, r0: .072, r1: .115, hang: .095, to: wx - .12, trim: white });
  const D = dress(b, A); D.bracer(dark, pale2, { from: .50, to: .97, off: .006, at: [.12, .9] });
  b.mesh(waist(A, .945, 1.035, .040), { color: navy2, th: .012, mat: 0 });
  b.geo(new THREE.TorusGeometry(.030, .010, 8, 18), 'hips', navy2, 0, T(.070, .99, reach(A, .07, .99) + .062)); for (const s of [-1, 1]) b.geo(new THREE.BoxGeometry(.028, .17, .008), 'hips', navy2, 0, T(.070 + s * .020, .89, reach(A, .07, .93) + .088, 0, 0, s * .16));
  // hakama: wide and pleated
  b.mesh(trousers(A, { top: .975, bot: .15, k: prof([.15, .050], [.30, .085], [.55, .060], [.80, .034], [1.0, .012]) }), { color: navy, inner: navy2, th: .006, sim: { grow: (x, y) => .014 + .050 * smooth(.8, .2, y) + .010 * Math.sin(Math.atan2(abs(x) - .09, 1) * 40), pin: (x, y) => max(smooth(.88, .93, y), smooth(.19, .17, y), .14), drop: .2 } });
  b.mesh(body.clip((x, y) => min(.20 - y, y - .08)).push(() => .008), { color: dark, th: .003, mat: 0 });
  boots(b, A, { color: '#e2e4e8', sole: '#1c1a20', top: .11, off: .008, low: 1 });
  // the scarf: loose round the neck, its tail down his back
  for (let i = 0; i < 2; i++) b.geo(new THREE.TorusGeometry(.080 + i * .012, .022, 8, 28), 'neck', white, 0, T(0, ny + .012 - i * .032, -.002, Math.PI / 2 + .12 * i, -.08, 0, [1, 1.10, .8]));
  sheet(b, (u, v) => { const y = ny - .02 - .50 * v; return [-.06 + (u - .5) * .085 * (1 - .2 * v) - .05 * v, y, min(reach(A, -.06, y, true), -.10) - .050 - .05 * v + .010 * Math.sin(v * 6)]; }, 5, 12, { color: white, inner: '#aab8c8', bone: (x, y) => y > 1.24 ? 'chest' : y > 1.08 ? 'mid' : 'spine' });
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, side: -.1 });
    flames(b, hair, sheen, [
      { el: -20, az: [105, 255], n: 7, L: .12, w: .040, rise: .2, dir: [0, -1, -.2], curl: [0, .1, -.3] },
      { el: 14, az: [84, 276], n: 10, L: .13, w: .046, rise: .35, dir: [0, -.6, -.6], curl: [0, .2, -.2] },
      { el: 48, az: [56, 304], n: 10, L: .13, w: .048, rise: .40, dir: [0, .1, -1], curl: [0, .2, -.2] },
    ], { seed: 41 });
    drape(b, hair, sheen, [[-66, 48, -.120, 1.560, .026, .040, -.01, .016], [-34, 62, -.082, 1.640, .032, .048, -.02, .012], [-6, 66, -.030, 1.652, .034, .056, -.03, .012], [24, 64, .030, 1.664, .032, .050, .02, -.012], [56, 52, .112, 1.580, .028, .040, .01, -.018], [-48, 58, -.104, 1.668, .034, .040, -.01, .010], [-20, 68, -.058, 1.648, .036, .050, -.03, .010], [10, 70, .000, 1.650, .036, .048, .02, -.008], [42, 60, .078, 1.646, .034, .046, .01, -.014]]);
    // the tail: tied high at the back, falling to the shoulders
    for (let i = -3; i <= 3; i++) strandlock(b, hair, sheen, [V(i * .010, 1.790, -.085), V(i * .030, 1.820 - abs(i) * .006, -.190), V(i * .048, 1.680, -.235), V(i * .058 - .02, 1.500 + abs(i) * .025, -.200)], .028, { th: .35, seg: 18 });
    b.geo(new THREE.TorusGeometry(.028, .010, 8, 18), 'head', white, 0, T(0, 1.788, -.108, 1.05));
  });
  return { id: 'dean', A, b, scale: .975, lift: .045, sho: sx + .01, weapon: 'hyoto', face: { skin, blush: '#d89684', lash: '#0c1430', brow: '#14264a', eye: { col: '#3aa8b0', dark: '#0e3a58', light: '#c0f4ee' }, iris: .86, mouthW: 40, sheet: 1 }, cloth: [] };
};
