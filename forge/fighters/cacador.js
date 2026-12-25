import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, near, rolled } from '../kit/tailor.js';
import { dress } from '../kit/dress.js';
import { hoop, lames, skirtPlates, reach, boneAt } from '../kit/l2b.js';
import { noFace, flat } from '../kit/prologo.js';
import { bandolier } from '../kit/l3e.js';
// 335, the armoured hunter: full plate of blued, scuffed steel over a tarred suit, a closed helm with a T-shaped slit (a flat-browed
// crested helm of this game, not the one of the reference), syringes across the breast and on the thigh, the injector in hand.
const STEEL = '#586072', STEEL2 = '#3a404e', EDGE = '#848c9c', SUIT = '#1d1c22', LEATHER = '#3a2a22', GLASS = '#8dff5a';
export default () => {
  const A = avatar({ ...ADULT, build: 1.3, headK: .93, neckK: 1.3 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .02 - y, wx + .070 - abs(x))).push(() => .008), { color: SUIT, mat: 5 });
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .016], [.50, .030], [.75, .024], [1.0, .014]) }), { color: SUIT, th: .006, mat: 0 });
  boots(b, A, { color: STEEL2, sole: '#0c0b0e', top: .16, off: .020 });
  b.geo(new THREE.CylinderGeometry(.070, .100, .14, 20, 1, true), 'neck', SUIT, 5, T(0, ny + .040, -.008));
  // the helm, built round the canonical head
  hairFit(b, A.fm.k, () => {
    const H = (g, c, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => b.geo(g, 'head', c, m, T(x, y, z, rx, ry, rz, s));
    const shell = new THREE.CylinderGeometry(.128, .118, .215, 10, 1, true); H(shell, STEEL, 5, 0, 1.645, .004, 0, Math.PI / 10, 0, [1, 1, 1.08]);
    H(new THREE.CylinderGeometry(.092, .128, .060, 10), STEEL, 5, 0, 1.782, .004, 0, Math.PI / 10, 0, [1, 1, 1.08]);
    H(new THREE.TorusGeometry(.122, .010, 6, 30), EDGE, 4, 0, 1.752, .004, Math.PI / 2, 0, 0, [1, 1.08, 1]);
    H(new THREE.TorusGeometry(.118, .009, 6, 30), EDGE, 4, 0, 1.540, .004, Math.PI / 2, 0, 0, [1, 1.08, 1]);
    // the brow plate, flat and jutting, and the two cheek plates that leave a T between them
    H(new THREE.BoxGeometry(.190, .034, .036), STEEL2, 5, 0, 1.690, .128);
    H(new THREE.BoxGeometry(.150, .009, .040), EDGE, 4, 0, 1.712, .128);
    for (const s of [-1, 1]) { H(flat([[s * .014, .040], [s * .100, .040], [s * .092, -.050], [s * .045, -.085], [s * .014, -.090]], .014), STEEL, 5, 0, 1.612, .120); H(new THREE.BoxGeometry(.010, .120, .012), EDGE, 4, s * .017, 1.590, .137);
      H(new THREE.CylinderGeometry(.026, .026, .018, 12), STEEL2, 5, s * .128, 1.645, .010, 0, 0, Math.PI / 2); H(new THREE.SphereGeometry(.010, 8, 6), EDGE, 4, s * .140, 1.645, .010);
      for (let i = 0; i < 3; i++) H(new THREE.BoxGeometry(.040, .006, .006), '#101014', 5, s * .052, 1.572 - i * .016, .137, 0, s * .32); }
    H(new THREE.BoxGeometry(.170, .175, .020), '#08070a', 5, 0, 1.628, .104);
    H(new THREE.BoxGeometry(.070, .006, .006), '#8dff5a', 7, 0, 1.664, .117);
    // the crest: a low blade from brow to nape
    for (let i = 0; i < 9; i++) { const t = i / 8, a = lerp(-.95, 1.9, t); H(new THREE.BoxGeometry(.012, .030 + .018 * Math.sin(Math.PI * t), .044), STEEL2, 5, 0, 1.728 + Math.cos(a) * .088, .004 + Math.sin(-a) * -.125, a); }
  });
  // cuirass, belly lames, gorget
  lames(b, A, { y0: 1.02, y1: 1.19, n: 3, color: STEEL2, edge: EDGE, off: .018, mat: 5 });
  hoop(b, A, 1.185, 1.40, { off: .038, color: STEEL, th: .014, wide: .19, mat: 5 }); hoop(b, A, 1.392, 1.408, { off: .046, color: EDGE, wide: .19, m: 1, mat: 4 }); hoop(b, A, 1.182, 1.198, { off: .046, color: EDGE, wide: .19, m: 1, mat: 4, dip: .03 });
  { const z = reach(A, 0, 1.30) + .054; b.geo(new THREE.BoxGeometry(.012, .19, .010), 'chest', EDGE, 4, T(0, 1.29, z)); }
  hoop(b, A, 1.40, 1.462, { off: .022, color: STEEL2, th: .008, wide: .11, mat: 5 });
  b.mesh(waist(A, .955, 1.022, .052), { color: LEATHER, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.070, .056, .014), 'hips', EDGE, 4, T(0, .99, reach(A, 0, .99) + .072));
  skirtPlates(b, { n: 8, rows: 2, top: .955, len: .17, r0: .188, r1: .222, color: STEEL2, edge: EDGE, a0: 6.2832 / 16, skip: a => Math.cos(a) < -.3 || Math.cos(a) > .85, mat: 5 });
  const D = dress(b, A);
  // the left shoulder carries the heavier plate, with a notched bar for catching a blade
  both((s, n) => { const u = J['up' + n], big = n === 'L', r = big ? .112 : .086; for (let i = 0; i < (big ? 3 : 2); i++) { const q = r - i * .010, x = u.x + s * i * .038, y = u.y + (big ? .034 : .028) - i * .012, a = -s * (.40 + i * .20); b.geo(new THREE.SphereGeometry(q, 18, 8, 0, Math.PI * 2, 0, Math.PI * .46), 'up' + n, big ? STEEL : STEEL2, 5, T(x, y, u.z, 0, 0, a, [1, .78, 1.08])); b.geo(new THREE.TorusGeometry(q * .985, .0055, 5, 24), 'up' + n, EDGE, 4, T(x + s * .004, y + .008, u.z, Math.PI / 2, a, 0, [1, 1.06, 1])); } });
  { const u = J.upL; for (let i = 0; i < 4; i++) b.geo(new THREE.BoxGeometry(.018, .060, .030), 'upL', STEEL2, 5, T(u.x - .02 + i * .034, u.y + .140 - i * .014, u.z, 0, 0, -.42)); }
  both((s, n) => { const h = J['ha' + n], k = J['sh' + n];
    rolled(b, 'fw' + n, wx - .235, wx - .012, h, s, [[0, .036], [0, .058], [.3, .060], [1, .040], [1, .030]], STEEL, 22, 4); for (const x of [.236, .128, .024]) rolled(b, 'fw' + n, wx - x, wx - x + .012, h, s, [[0, .040], [0, .064 - (.236 - x) * .09], [1, .064 - (.236 - x) * .09], [1, .040]], EDGE, 22, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .014), y - 1.2)).push(() => .008), { color: STEEL2, th: .004, mat: 5 });
    b.geo(new THREE.SphereGeometry(.066, 16, 8, 0, 6.2832, 0, 1.5), 'sh' + n, STEEL, 5, T(k.x, k.y, k.z + .036, Math.PI / 2, 0, 0, [1, .75, 1.2])); b.geo(new THREE.CylinderGeometry(.086, .070, .31, 14, 1, true), 'sh' + n, STEEL, 5, T(k.x, k.y - .215, k.z - .002)); b.geo(new THREE.BoxGeometry(.014, .30, .016), 'sh' + n, EDGE, 4, T(k.x, k.y - .215, k.z + .080, -.05));
    b.geo(new THREE.CylinderGeometry(.103, .090, .24, 14, 1, true, -1.5, 3.0), 'th' + n, STEEL2, 5, T(J['th' + n].x, lerp(J['th' + n].y, k.y, .56), J['th' + n].z + .002));
  });
  // the syringes: glass vials with brass caps and needles, across the breast
  const vial = (bone, x, y, z, a, len) => { b.geo(new THREE.CylinderGeometry(.0115, .0115, len, 10), bone, GLASS, 7, T(x, y, z, 0, 0, a)); for (const e of [-1, 1]) b.geo(new THREE.CylinderGeometry(.014, .014, .014, 10), bone, '#b4924e', 4, T(x - Math.sin(a) * e * len / 2, y + Math.cos(a) * e * len / 2, z, 0, 0, a)); b.geo(new THREE.ConeGeometry(.0042, .040, 6), bone, '#e8eef6', 4, T(x + Math.sin(a) * (len / 2 + .025), y - Math.cos(a) * (len / 2 + .025), z, 0, 0, a + Math.PI)); };
  D.strap(LEATHER, { dir: -1, y: 1.21, off: .056 });
  bandolier(A, { n: 5, dir: -1, y: 1.21, from: -.095, to: .090, off: .074 }, (x, y, z, a, bone) => vial(bone, x, y, z, a * .35, .068));
  { const k = J.thR, x = k.x - .105, y = .76; b.geo(new THREE.BoxGeometry(.030, .09, .11), 'thR', LEATHER, 5, T(x, y - .03, .01)); for (let i = -1; i <= 1; i++) vial('thR', x - .020, y + .012, .01 + i * .034, 0, .062); }
  return { id: 'cacador', A, b, scale: 1.05, lift: .06, sho: sx + .02, weapon: 'injector', legScale: 1.3, face: { skin: '#222', lash: '#000', brow: '#000', eye: { col: '#222', dark: '#111', light: '#444' }, iris: .5 }, cloth: [] };
};
