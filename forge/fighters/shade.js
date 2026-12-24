import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, span } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// The Shadow of Evil: a suit of dark armour with nobody in it, only shadow. A blind helmet split from brow to chin, a crown of stakes with one of them snapped, scarlet light in every crack.
// Shared: battle 8 (with the sabre) and battle 9 (bare hands). fig.steel(false) hides the sabre.
export default () => {
  const A = avatar({ ...ADULT, headK: .90, neckK: 1.0, wide: .064, build: .8, armL: 1.17, hand: 1.18, footK: 1.05, arm: prof([0, 1.36], [.24, 1.34], [.45, 1.10], [.57, 1.26], [.72, 1.16], [.88, 1.02], [1, 1.04]), leg: prof([0, 1.14], [.3, 1.10], [.5, .96], [.68, 1.10], [1, .98]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(8);
  const void_ = '#0b0910', plate = '#1d1a24', edge = '#38323f', deep = '#121016', glow = '#d0101c';
  // what fills the armour
  b.mesh(body.clip((x, y) => min(ny + .03 - y, wx - .02 - abs(x))).push(() => .002), { color: void_, mat: 16 }); b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - wx + .05)).push(() => .006), { color: deep, mat: 5 });
  boots(b, A, { color: deep, sole: '#060508', top: .46, off: .020, cuff: edge });
  // breastplate: a keel down the middle and a waist drawn in tight
  const shell = body.clip((x, y, z) => min(y - 1.05 + .05 * smooth(.02, .12, abs(x)), ny - .004 - y, sx + .004 - abs(x), max(abs(x) - .080, 1.43 - y)))._relax(8), V1 = span(shell).push((x, y, z) => .024 + (z > 0 ? .026 * Math.exp(-((x / .030) ** 2)) * smooth(1.44, 1.34, y) : .010 * Math.exp(-((x / .02) ** 2))) + .010 * smooth(1.22, 1.36, y)); b.mesh(V1, { color: plate, th: .012, mat: 5 });
  for (const [y0, y1, d, c] of [[1.015, 1.085, .024, plate], [.965, 1.035, .032, edge], [.905, .985, .044, plate]]) b.mesh(waist(A, y0, y1, d), { color: c, th: .010, mat: 5 });
  const P = printer(b, V1, J), Q = printer(b, body, J), crack = (part, s, L, w, o = .006) => { for (let i = 0; i < L.length - 1; i++) (part === 'trunk' ? P : Q).claw(part, s, L[i], L[i + 1], w * (1 - i / L.length * .6), glow, { off: o, mat: 7 }); };
  crack('trunk', 1, [[1.375, 16], [1.335, 30], [1.315, 24], [1.265, 44], [1.235, 38], [1.18, 58]], .0075); crack('trunk', 1, [[1.315, 24], [1.30, 8]], .005); crack('trunk', -1, [[1.20, 20], [1.165, 36], [1.13, 30], [1.09, 48]], .0065); crack('trunk', -1, [[1.36, 150], [1.31, 164], [1.27, 152], [1.21, 168]], .0075);
  // gorget, high at the back
  collar(b, 'neck', plate, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a), k = smooth(.75, .1, abs(t)); return [[S * .092, ny - .034, C * .086 + .004], [S * (.112 + .016 * k), ny + .036 + .050 * k, C * (.104 + .020 * k) - .004]]; }, 34, .008, 5);
  const horn = (bone, path, w, c = edge, th = .55) => b.lock({ path, w, th, color: c, tip: c, mat: 5, seg: 10, belly: .22, root: .85, sharp: 1, bone, c: [0, 1.2, 0] });
  both((s, n) => {
    const big = s > 0, u = J['up' + n], cup = (r, dx, dy, tilt, c, sc = [1.1, .80, 1.12]) => { const g = new THREE.SphereGeometry(r, 26, 12, 0, 6.2832, 0, 1.42); b.geo(g, 'up' + n, c, 5, T(u.x + s * dx, u.y + dy, u.z, 0, 0, -s * tilt, sc)); const t = new THREE.TorusGeometry(r * .99, .0060, 6, 30).rotateX(Math.PI / 2); b.geo(t, 'up' + n, edge, 4, T(u.x + s * (dx + r * .13 * Math.sin(tilt)), u.y + dy + r * .12, u.z, 0, 0, -s * tilt, sc)); };
    // the left shoulder carries three plates and two stakes, the right one a single plate, split
    if (big) { cup(.102, .078, -.022, .95, deep); cup(.112, .046, -.004, .72, plate); cup(.116, .012, .014, .42, plate); for (const [dx, z, l, k] of [[.050, -.020, .165, .55], [.012, -.055, .120, .25]]) horn('up' + n, [[u.x + dx, u.y + .070, u.z + z], [u.x + dx + l * k * .5, u.y + .070 + l * .55, u.z + z - .02], [u.x + dx + l * k, u.y + .070 + l, u.z + z - .05]], .021); }
    else { cup(.100, .054, -.010, .74, deep); cup(.108, .020, .006, .44, plate); crack('arm', -1, [[sx + .05, 60], [sx + .10, 90], [sx + .13, 76]], .006, .03); }
    // arms: a sleeve of plates, then a long bracer with a fin
    for (const [a, c] of [[.150, plate], [.196, edge]]) rolled(b, 'ut' + n, sx + a, sx + a + .055, u, s, [[0, .050], [0, .066], [1, .062], [1, .046]], c);
    rolled(b, 'fw' + n, ex + .055, wx - .030, J['ha' + n], s, [[0, .044], [0, .064], [.5, .056], [1, .052], [1, .036]], plate); rolled(b, 'fw' + n, ex + .050, ex + .068, J['ha' + n], s, [[0, .050], [0, .070], [1, .069], [1, .050]], edge);
    { const y = J['ha' + n].y, z = J['ha' + n].z; horn('fw' + n, [[s * (wx - .060), y + .008, z - .052], [s * (ex + .13), y + .012, z - .088], [s * (ex + .015), y + .020, z - .135]], .026); crack('arm', s, [[ex + .10, 70], [ex + .14, 100], [ex + .17, 84], [ex + .21, 110]], .0055, .022); }
    // legs: a plate on the thigh, a stake at the knee
    const th = body.clip((x, y, z) => min(.86 - y - .10 * max(0, .13 - s * x), y - .60 - .5 * max(0, .10 - s * x), s * x - .012, z + .035 + (s * x - .1) * .8))._relax(6); b.mesh(th.push(() => .022), { color: plate, th: .010, mat: 5 }); crack('leg', s, [[.80, 40], [.75, 58], [.72, 46], [.66, 64]], .0065, .030);
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.064, 18, 10, 0, 6.2832, 0, 1.5), 'sh' + n, plate, 5, T(k.x, k.y - .004, k.z + .030, Math.PI / 2, 0, 0, [.95, .80, 1.35])); horn('sh' + n, [[k.x, k.y + .010, k.z + .072], [k.x, k.y + .075, k.z + .100], [k.x + s * .006, k.y + .135, k.z + .088]], .022);
    const sh = body.clip((x, y, z) => min(.43 - y, y - .13, s * x - .01, z - .005))._relax(5); b.mesh(sh.push((x, y, z) => .030 + .014 * Math.exp(-(((s * x - .105) / .018) ** 2))), { color: plate, th: .010, mat: 5 });
  });
  // the helmet: no eyes, no mouth. One split from brow to chin
  hairFit(b, A.fm.k, () => {
    const cy = 1.690, cz = .004, half = y => (y < cy ? lerp(.128, .070, smooth(0, .175, cy - y)) : .128), dep = y => (y < cy ? lerp(.150, .118, smooth(.02, .18, cy - y)) : .150), keel = (x, y) => .034 * Math.exp(-((abs(x) / .040) ** 1.4)) * smooth(cy + .10, cy + .02, y);
    const front = (x, y, o = 0) => { const h = y < cy ? .205 : .165, q = 1 - (x / half(y)) ** 2 - ((y - cy) / h) ** 2; return cz + dep(y) * Math.sqrt(max(.01, q)) + keel(x, y) + o; };
    const S = new THREE.SphereGeometry(1, 56, 40), q = S.attributes.position; for (let i = 0; i < q.count; i++) { const uy = q.getY(i), y = cy + uy * (uy < 0 ? .205 : .165), x = q.getX(i) * half(y), z = q.getZ(i) * (q.getZ(i) < 0 ? .146 : dep(y)); q.setXYZ(i, x, y, cz + z + (z > 0 ? keel(x, y) * smooth(0, .05, z) : 0)); } S.computeVertexNormals(); b.geo(S, 'head', plate, 5);
    const line = (pts, r, c, m, seg = 40) => b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 7), 'head', c, m), col = (x, y0, y1, o, w = 0) => Array.from({ length: 14 }, (_, i) => { const t = i / 13, y = lerp(y0, y1, t), X = x + Math.sign(x) * w * Math.sin(Math.PI * t); return V(X, y, front(X, y, o)); });
    line(col(0, cy + .066, cy - .150, -.003), .0092, glow, 7); for (const s of [1, -1]) { line(col(s * .013, cy + .078, cy - .158, .001, .006), .0085, edge, 4); /* the lips of the split */
      line(col(s * .060, cy + .030, cy - .110, .001, .010), .0060, edge, 4); for (let i = 0; i < 4; i++) { const y = cy - .040 - i * .024; line([V(s * .034, y, front(s * .034, y, .000)), V(s * .046, y + .006, front(s * .046, y + .006, .001)), V(s * .058, y + .014, front(s * .058, y + .014, .000))], .0034, glow, 7, 8); } }
    // a band, and the crown of stakes. The third one is broken
    const bd = new THREE.TorusGeometry(1, .062, 8, 48).rotateX(Math.PI / 2); bd.scale(.128, .20, .150); b.geo(bd, 'head', edge, 4, T(0, cy + .066, cz + .002, -.10)); const N = 8, H = [.115, .150, .175, .235, .200, .060, .165, .125], LN = [.20, -.10, .24, .04, -.12, .1, .30, .02]; for (let i = 0; i < N; i++) { const a = (i - 3.4) * .74 + (R() - .5) * .14, sn = Math.sin(a), cs = Math.cos(a), broke = i === 5, l = H[i], r0 = .124, y = cy + .070 - .012 * cs; const p = [sn * r0, y, cs * .146 + cz], d = [sn * .16 + LN[i] * .5, 1, cs * .14 - .10]; b.lock({ path: [p, [p[0] + d[0] * l * .5, p[1] + l * .5, p[2] + d[2] * l * .3], [p[0] + d[0] * l, p[1] + l, p[2] + d[2] * l]], w: .024, th: .85, color: broke ? edge : '#2a2530', tip: broke ? glow : edge, mat: 5, seg: 8, belly: .15, root: .95, sharp: broke ? .25 : 1, bone: 'head', c: [0, cy, 0] }); }
  });
  { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] *= .60; F[i * 3 + 1] = 1.66 + (F[i * 3 + 1] - 1.66) * .62; F[i * 3 + 2] *= .58; } } // the face of the base body stays inside the helmet
  // torn cloth: strips from the belt and three long tails from the shoulders
  const strip = (name, bone, a, r, y, l, w, o = {}) => { const S = Math.sin(a * DEG), C = Math.cos(a * DEG); return { name, bone, cols: 4, rows: 10, flat: 1, colorOut: '#100d15', colorIn: '#2a0910', grav: 6.5, wind: 1.5, body: 1.1, th: .005, legScale: 1, rest: (u, v) => { const k = (u - .5) * w * (1 - .88 * v ** 1.6) + .035 * Math.sin(v * 6 + a) * v; return V(S * (r + .05 * v) + C * k, y - l * v * (1 - .10 * abs(u - .5)), C * (r + .05 * v) - S * k); }, ...o }; };
  // broken chains of whoever wore it before
  { const D = dress(b, A); D.strap('#2a2830', { dir: 1, y: 1.18, w: .012, off: .075 }); D.hang('rag', -.10, { z: -.19, len: .50, w: .10, color: '#0e0d12', inner: '#3a0a12' }); }
  return { id: 'shade', A, b, scale: 1.13, lift: .09, sho: sx + .01, inkBody: .4, capScale: 1.15, weapon: 'sabre', face: { skin: '#0a080e', lash: '#000', brow: '#000', eye: { col: '#111', dark: '#000', light: '#222' }, iris: .8 },
    cloth: [strip('f1', 'hips', 24, .185, .93, .50, .115), strip('f2', 'hips', -24, .185, .93, .44, .115), strip('s1', 'hips', 82, .205, .93, .58, .14), strip('s2', 'hips', -82, .205, .93, .52, .14), strip('b1', 'hips', 152, .185, .93, .62, .15), strip('b2', 'hips', -150, .185, .93, .66, .15), ...[[0, 0], [1, .115], [2, -.115]].map(([i, x]) => strip('t' + i, 'chest', 180, .150, 1.40 - abs(x) * .4, 1.02 - i * .11, .125, { rest: (u, v) => V(x + (u - .5) * .13 * (1 - .85 * v ** 1.8) + x * .55 * v + .03 * Math.sin(v * 5 + x * 30) * v, 1.42 - abs(x) * .35 - (1.05 - i * .1) * v, -.150 - .09 * v) }))] };
};
