import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, rolled, pieceGeo, bladeGeo } from '../kit/tailor.js';
import { noFace } from '../kit/prologo.js';
import { hood, wrapArm, skirt, panel, scabbard, cord } from '../kit/ato1.js';
// Murata (1.5): the masked smith. A deep madder-red hood, a smooth soot-and-bone mask with one red stroke, dark petrol clothes, a leather apron scorched at the hem, one steel shoulder, heavy gauntlets, a short blade of his own forging.
// Original design: the reference gives the hood, the mask idea, the reds and the armour pieces.
WEAPONS.murataken = () => ({ y0: .12, y1: .66, geo: pieceGeo([[bladeGeo(.06, .66, .030, .045, .12, .7), '#b9bfc6', 4], [bladeGeo(.07, .56, .015, .045, .1, 1), '#4a4650', 4, T(0, 0, -.012, 0, 0, 0, [1.5, 1, 1])], [bladeGeo(.09, .62, .004, .046, .12, 1), '#e0782a', 4, T(0, 0, .022, 0, 0, 0, [1.4, 1, 1])], [new THREE.CylinderGeometry(.0175, .0160, .20, 8), '#2a1812', 0, T(0, -.05, 0, 0, 0, 0, [1, 1, 1.25])], ...[-.12, -.085, -.05, -.015, .02].map(y => [new THREE.TorusGeometry(.0180, .004, 5, 8), '#8a2a22', 0, T(0, y, 0, Math.PI / 2 + .3)]), [new THREE.BoxGeometry(.034, .030, .095), '#4a4650', 4, T(0, .056, .004)], [new THREE.TorusGeometry(.022, .006, 6, 14), '#4a4650', 4, T(0, -.176, 0, 0, Math.PI / 2)]]) });
export default () => {
  const A = avatar({ ...ADULT, build: .45, headK: .93, neckK: 1.25, wide: .055 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const red = '#8e2a26', red2 = '#561816', petrol = '#223640', petrol2 = '#142229', leather = '#6e4a30', leather2 = '#4a2f1e', steel = '#8d929c', steel2 = '#565b66', bone = '#d9d1bf', soot = '#3a3234', skin = '#b98a6c';
  b.mesh(body.clip((x, y) => min(y - 1.40, ny + .060 - y, .12 - abs(x))).push(() => .006), { color: soot, th: .003 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .10 - abs(x)))._relax(8).push((x, y) => .018 + .008 * smooth(sx, sx + .2, abs(x))), { color: petrol, inner: petrol2, th: .007 });
  for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1; rolled(b, 'up' + n, sx + .17, sx + .215, J['up' + n], s, [[0, .090], [.5, .100], [1, .082]], red, 24); wrapArm(b, A, n, wx - .20, wx - .04, '#4a3c38', .010);
    const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .130, wx - .028, h, s, [[0, .058], [.3, .056], [.9, .044], [1, .036]], leather2, 24, 5); rolled(b, 'fw' + n, wx - .130, wx - .108, h, s, [[0, .060], [.5, .068], [1, .058]], steel2, 24, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .040), y - 1.0)).push(() => .008), { color: leather2, th: .004, mat: 5 }); }
  b.mesh(trousers(A, { top: 1.0, bot: .34, k: y => .018 + .040 * smooth(.95, .55, y) * smooth(.34, .50, y) }), { color: petrol2, th: .006, sim: { grow: (x, y) => .010 + .030 * near(y, .48, .14), pin: (x, y) => max(smooth(.90, .96, y), smooth(.385, .36, y), .15), drop: .22 } });
  boots(b, A, { color: '#3a2a26', sole: '#140c0a', top: .40, off: .022, cuff: red2 });
  both((s, n) => { b.mesh(body.clip((x, y, z) => min(.36 - y, y - .14, x * s - .005, .3 - x * s, z + .01)).push(() => .034), { color: steel2, th: .009, mat: 4 }); for (const y of [.17, .33]) b.mesh(body.clip((x, Y) => min(.011 - abs(Y - y), x * s - .005, .3 - x * s)).push(() => .042), { color: leather, th: .006, mat: 5 }); });
  skirt(b, { y0: .98, y1: .56, r0: .192, r1: .262, color: petrol, inner: petrol2, gap: .45, trim: red, hem: .035, off: .006 });
  // the smith's apron: bib, straps and a long stiff front, scorched low down
  b.mesh(body.clip((x, y, z) => min(y - .99, 1.34 - y, .115 - abs(x), z))._relax(12).push(() => .040), { color: leather, inner: leather2, th: .010, mat: 5 });
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(.016 - abs(x * s - .095), y - 1.31, ny + .03 - y)).push(() => .042), { color: leather2, th: .007, mat: 5 });
  { const w = x => ({ hips: .65, [x > 0 ? 'thL' : 'thR']: .35 }), g = new THREE.PlaneGeometry(.25, .46, 14, 16), P = g.attributes.position, col = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = .5 - P.getY(i) / .46; P.setXYZ(i, x * (1 + .12 * v), 1.0 - v * .46, .222 + .045 * v - x * x * 1.6); } g.computeVertexNormals(); const before = b.a.mat.length; b.geo(g.toNonIndexed(), x => w(x), leather, 5); const c = new THREE.Color(), dk = new THREE.Color('#24160e'); for (let q = before; q < b.a.mat.length; q++) { const x = b.a.pos[q * 3], y = b.a.pos[q * 3 + 1], k = smooth(.66, .55, y + .030 * Math.sin(x * 70)); c.setRGB(b.a.col[q * 3], b.a.col[q * 3 + 1], b.a.col[q * 3 + 2]).lerp(dk, k); b.a.col[q * 3] = c.r; b.a.col[q * 3 + 1] = c.g; b.a.col[q * 3 + 2] = c.b; } const back = g.clone(); back.translate(0, 0, -.006); back.index.array.reverse(); back.computeVertexNormals(); b.geo(back.toNonIndexed(), x => w(x), leather2, 5);
    for (const x of [-.10, .10]) b.geo(new THREE.SphereGeometry(.010, 8, 6), 'hips', steel, 4, T(x, .975, .222 - x * x * 1.6 + .006)); }
  b.mesh(waist(A, .965, 1.045, .050), { color: red, th: .012 }); b.mesh(waist(A, .99, 1.015, .064), { color: leather2, th: .008, mat: 5 });
  // tongs and a small hammer head at the belt
  for (const s of [1, -1]) cord(b, 'hips', steel2, [[-.215, .99, .06 + s * .006], [-.235, .86, .06 - s * .018], [-.232, .74, .06 + s * .014]], .007, 4);
  b.geo(new THREE.TorusGeometry(.012, .004, 5, 10), 'hips', steel, 4, T(-.234, .865, .06, 0, Math.PI / 2));
  scabbard(b, 'hips', [.230, 1.0, .05], [.300, .66, -.14], { color: '#24140e', metal: steel2, r: .026 });
  { const D = dress(b, A); D.pauldron(steel, red, { side: 'L', r: .100, plates: 3, lift: .014 }); D.strap(leather2, { dir: -1, y: 1.23, w: .018, off: .046, buckle: steel }); D.pouch(leather2, red2, { x: .16, w: .085, h: .10, off: .075 }); D.hang('sash', -.14, { z: .205, len: .44, w: .085, color: red, inner: red2, y: .98 }); }
  // the red collar, in two folds
  for (let i = 0; i < 2; i++) { const g = new THREE.TorusGeometry(.090 + i * .016, .030 - i * .004, 10, 44).rotateX(Math.PI / 2); g.scale(1.14, 1, 1.02); b.geo(g, i ? 'chest' : 'neck', i ? red2 : red, 0, T(0, ny + .006 - i * .040, -.002 + i * .014, .12 + i * .08)); }
  hairFit(b, A.fm.k, () => {
    // the head under the hood, and the mask over its front
    b.geo(new THREE.SphereGeometry(1, 28, 20), 'head', soot, 0, T(0, 1.645, -.002, 0, 0, 0, [.100, .128, .100]));
    { const g = new THREE.SphereGeometry(1, 40, 28, 0, Math.PI), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), jaw = y < 0 ? 1 - .42 * y * y : 1; P.setXYZ(i, x * .098 * jaw, 1.632 + y * .122, .050 + z * (.084 + .012 * Math.max(0, 1 - Math.abs(x) * 4) * Math.max(0, 1 - Math.abs(y) * 1.4))); } g.computeVertexNormals(); b.geo(g.toNonIndexed(), 'head', bone, 5); }
    const face = (x, y) => { const q = Math.max(0, 1 - (x / .098) ** 2 - ((y - 1.632) / .122) ** 2); return .050 + .090 * Math.sqrt(q) + .004; };
    const stroke = (pts, r, col, mat = 0) => cord(b, 'head', col, pts.map(([x, y]) => [x, y, face(x, y)]), r, mat);
    for (const s of [1, -1]) { stroke([[s * .016, 1.646], [s * .038, 1.642], [s * .062, 1.654]], .0068, '#0c0a0c'); stroke([[s * .012, 1.668], [s * .042, 1.668], [s * .074, 1.684]], .0036, soot); }
    stroke([[.040, 1.722], [.038, 1.690], [.037, 1.668]], .0046, red); stroke([[.038, 1.628], [.040, 1.596], [.047, 1.560]], .0046, red);
    stroke([[-.028, 1.564], [0, 1.570], [.028, 1.564]], .0030, soot);
    b.geo(new THREE.OctahedronGeometry(.013), 'head', steel, 4, T(0, 1.714, .136, 0, 0, 0, [1, 1.3, .5]));
    hood(b, red, red2, { rx: .140, ry: .166, rz: .176, front: .100, peak: .055, edge: '#c9a06a' });
  });
  return { id: 'murata', A, b, scale: 1.02, lift: .06, sho: sx + .01, legScale: 1.4, weapon: 'murataken', face: { skin, sheet: 1, eye: { col: '#8a5a2a', dark: '#2a1808', light: '#e8b878' } }, cloth: [panel('coatb', { a: 180, w: .24, y: .99, len: .48, r: .205, color: petrol, inner: petrol2, trim: red })] };
};
