import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, rolled, DEG } from '../kit/tailor.js';
import { sheet } from '../kit/l1.js';
import { skirt, panel, scabbard } from '../kit/ato1.js';
import { noFace, surf, bolt, boneAt } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { grime, tear, stud } from '../kit/l2a.js';
// The knight of the flames (206), the one base of the temple's soldiers: the temple's armour blackened by fire, a closed great helm with fire
// behind the slit, a burnt surcoat, mail underneath. The fire in the joints is lit by characters/l2a/fire.js.
export default () => {
  const A = avatar({ ...ADULT, build: 1.0, headK: .95, neckK: 1.15, wide: .056 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const steel = '#2a272e', steel2 = '#18161c', edge = '#6a5434', mail = '#201e25', surcoat = '#4a1d19', surcoat2 = '#220e0d', leather = '#2a1c14', ember = '#ff6a14', soot = '#141218';
  const burnt = (x, y, z, c) => { const n = grime(x * 1.1, y * 1.1, z * 1.1); return n > .46 ? c.set(soot) : n < -.60 ? c.set('#5a4038') : c; };
  // mail over the whole body, ribbed so that it reads as rings
  b.mesh(body.clip((x, y) => min(y - .10, ny + .045 - y, wx - .01 - abs(x))).push((x, y, z) => .006 + .0022 * Math.sin(y * 210) * Math.sin((x + z) * 190)), { color: mail, mat: 4 });
  // breast and back plate, with a keel, and lames below them
  b.mesh(body.clip((x, y) => min(y - 1.085, ny - .050 - y, sx - .030 - abs(x)))._relax(16).push((x, y, z) => .030 + (z > 0 ? .016 * Math.max(0, 1 - abs(x) / .09) * smooth(1.10, 1.28, y) : .004)), { color: steel, inner: steel2, th: .010, mat: 4, colorFn: burnt });
  for (const [y0, d] of [[1.045, .034], [1.005, .040], [.965, .046]]) b.mesh(waist(A, y0, y0 + .036, d), { color: steel, th: .008, mat: 4, colorFn: burnt });
  b.mesh(waist(A, .995, 1.012, .052), { color: leather, th: .008, mat: 5 });
  // gorget
  collar(b, 'neck', steel, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .120, ny - .048, C * .108 + .006], [S * .086, ny + .034, C * .084 + .004]]; }, 36, .012, 4);
  // shoulders, elbows, forearms, hands
  both((s, n) => {
    const u = J['up' + n], h = J['ha' + n], e = abs(J['fo' + n].x);
    for (let i = 0; i < 3; i++) { const r = .100 - i * .010, x = u.x + s * (i * .044 - .006), y = u.y + .020 - i * .012, a = -s * (.36 + i * .22); b.geo(new THREE.SphereGeometry(r, 20, 9, 0, Math.PI * 2, 0, Math.PI * .48), 'up' + n, steel, 4, T(x, y, u.z, 0, 0, a, [1, .84, 1.10])); b.geo(new THREE.TorusGeometry(r * .99, .0062, 5, 26), 'up' + n, edge, 4, T(x + s * .003, y + .005, u.z, Math.PI / 2, a, 0, [1, 1.09, 1])); }
    rolled(b, 'up' + n, abs(u.x) + .085, e - .045, u, s, [[0, .052], [.3, .066], [.8, .058], [1, .046]], steel2, 24, 4);
    b.geo(new THREE.SphereGeometry(.052, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5), 'fo' + n, steel, 4, T(s * e, h.y, J['fo' + n].z - .030, -Math.PI / 2, 0, 0, [1, .9, 1]));
    b.geo(new THREE.ConeGeometry(.020, .060, 4), 'fo' + n, edge, 4, T(s * e, h.y, J['fo' + n].z - .098, -Math.PI / 2));
    rolled(b, 'fw' + n, e + .050, wx - .018, h, s, [[0, .058], [.12, .066], [.7, .048], [.86, .058], [1, .050]], steel, 24, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .026), y - 1.0)).push(() => .009), { color: steel2, th: .004, mat: 4 });
    // thighs, knees, greaves
    b.mesh(body.clip((x, y, z) => min(x * s - .008, .3 - x * s, .90 - y, y - .56, z + .03)).push(() => .030), { color: steel, inner: steel2, th: .008, mat: 4, colorFn: burnt });
    b.mesh(body.clip((x, y) => min(x * s - .006, .3 - x * s, .455 - y, y - .085))._relax(6).push((x, y, z) => .024 + (z > 0 ? .006 : 0)), { color: steel, inner: steel2, th: .008, mat: 4, colorFn: burnt });
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.066, 18, 9, 0, Math.PI * 2, 0, Math.PI * .5), 'sh' + n, steel, 4, T(k.x, k.y, k.z + .034, Math.PI / 2, 0, 0, [1, .8, 1.15])); b.geo(new THREE.TorusGeometry(.064, .0060, 5, 24), 'sh' + n, edge, 4, T(k.x, k.y, k.z + .034, 0, 0, 0, [1, 1.15, 1]));
  });
  // the surcoat over the plates: front and back panels, torn and burnt at the hem, a flame marked on the breast
  for (const [a0, a1] of [[-40, 40], [140, 220]]) sheet(b, (u, v) => { const a = lerp(a0, a1, u) * DEG, r = lerp(.175, .225, v); return [Math.sin(a) * r * 1.06, lerp(.985, .47 + .07 * Math.sin(u * 21 + a0) + .04 * Math.sin(u * 53), v), Math.cos(a) * r * .94 + .004 * Math.sign(Math.cos(a))]; }, 16, 12, { color: surcoat, inner: surcoat2, bone: (x, y) => { const k = smooth(.98, .55, y) * .62, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; } });
  b.mesh(body.clip((x, y, z) => min(y - 1.02, ny - .10 - y, .085 - abs(x))).push((x, y, z) => .052 + (z > 0 ? .014 * Math.max(0, 1 - abs(x) / .09) * smooth(1.10, 1.28, y) : -.012)), { color: surcoat, inner: surcoat2, th: .004, mat: 0, colorFn: (x, y, z, c) => (grime(x, y, z) > .5 ? c.set(surcoat2) : c) });
  { const z = y => surf(A, 0, y) + .075; for (const [pts, w] of [[[[0, 1.19], [-.030, 1.235], [-.012, 1.270], [-.020, 1.310], [.008, 1.355]], .011], [[[0, 1.19], [.028, 1.225], [.020, 1.270], [.040, 1.300]], .009], [[[0, 1.20], [.002, 1.245], [.014, 1.275]], .008]]) bolt(b, 'chest', '#c9803a', pts.map(([x, y]) => [x, y, z(y)]), w, 4); }
  // sabatons
  b.mesh(A.shoes.clip((x, y) => y - .012).push(() => .012), { color: steel2, mat: 4 });
  for (const n of ['L', 'R']) { const f = J['to' + n]; for (let i = 0; i < 3; i++) b.geo(new THREE.BoxGeometry(.104 - i * .012, .016, .040), 'to' + n, steel, 4, T(f.x, .082 - i * .014, f.z - .030 + i * .034, .34)); }
  scabbard(b, 'hips', [.190, .98, .030], [.300, .38, -.30], { color: '#1a1216', metal: edge, r: .030 });
  hairFit(b, A.fm.k, () => {
    // the great helm: a flat crowned barrel, a slit for the eyes with fire behind it, breaths punched in the lower face
    const pts = [[.001, 1.838], [.066, 1.830], [.108, 1.805], [.118, 1.740], [.121, 1.660], [.124, 1.580], [.118, 1.525], [.105, 1.505]].map(([r, y]) => new THREE.Vector2(r, y));
    b.geo(new THREE.LatheGeometry(pts, 40), 'head', steel, 4, T(0, 0, .004, 0, 0, 0, [1, 1, 1.08]));
    b.geo(new THREE.CylinderGeometry(.103, .103, .05, 32, 1, true), 'head', soot, 0, T(0, 1.52, .004, 0, 0, 0, [1, 1, 1.08]));
    const arc = (r, y, h, a0, a1, col, mat) => b.geo(new THREE.CylinderGeometry(r, r, h, 24, 1, true, a0, a1 - a0), 'head', col, mat, T(0, y, .004, 0, 0, 0, [1, 1, 1.08]));
    arc(.1228, 1.668, .026, -1.05, 1.05, '#08060a', 0); arc(.1238, 1.668, .0075, -.82, -.14, ember, 7); arc(.1238, 1.668, .0075, .14, .82, ember, 7);
    arc(.1262, 1.690, .012, -1.2, 1.2, edge, 4); arc(.1262, 1.646, .012, -1.2, 1.2, edge, 4);
    b.geo(new THREE.BoxGeometry(.020, .26, .016), 'head', edge, 4, T(0, 1.665, .1365));
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = s * (.20 + j * .16), y = 1.605 - i * .026; b.geo(new THREE.CylinderGeometry(.0058, .0058, .006, 8), 'head', '#08060a', 0, T(Math.sin(a) * .1232, y, .004 + Math.cos(a) * .1232 * 1.08, Math.PI / 2, 0, -a)); }
    b.geo(new THREE.TorusGeometry(.107, .0085, 6, 40).rotateX(Math.PI / 2), 'head', edge, 4, T(0, 1.806, .004, 0, 0, 0, [1, 1, 1.08]));
    b.geo(new THREE.BoxGeometry(.018, .030, .230), 'head', edge, 4, T(0, 1.836, .004));
  });
  // blackened by the fire: the plates take the hard shine of lacquer, not the white of polished steel
  { const a = b.a; for (let i = 0; i < a.mat.length; i++) if (a.mat[i] === 4 && a.col[i * 3] < .09) a.mat[i] = 20; }
  const half = (name, a, len) => panel(name, { a, w: .11, y: .99, len, r: .215, color: surcoat2, inner: surcoat2, taper: -.5 });
  return { id: 'chamas', A, b, scale: 1.04, lift: .06, sho: sx + .02, capScale: 1.15, legScale: 1.3, weapon: 'templaria', face: { skin: soot, lash: soot, brow: soot, eye: { col: soot, dark: soot, light: soot }, iris: .4 }, cloth: [half('tailL', 112, .40), half('tailR', -112, .46)] };
};
