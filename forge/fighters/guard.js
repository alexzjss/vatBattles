import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, trousers, near, span } from '../kit/tailor.js';
import { printer } from '../kit/suit.js'; import { emblem } from '../../src/characters/emblem.js';
// City guard: black armoured vest with the red hammer and sickle, dark uniform, closed helmet, truncheon. The blue shield is a prop of its own (src/characters/props.js).
export default () => {
  const A = avatar({ ...ADULT, headK: .93, wide: .046, neckK: 1.1, build: .7 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), cloth = '#2b3040', vest = '#121218', edge = '#24242e', red = '#d81f2e', steel = '#5a6072';
  b.mesh(body.clip((x, y) => min(ny + .012 - y, y - .93, wx - .03 - abs(x))).push((x, y) => .010 + .008 * smooth(sx + .02, sx + .12, abs(x))), { color: cloth, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - wx + .055)).push(() => .006), { color: '#17171d', mat: 5 });
  b.mesh(trousers(A, { top: 1.0, bot: .30, k: prof([.30, .014], [.40, .034], [.55, .034], [.75, .030], [.92, .018], [1.0, .012]) }), { color: cloth, th: .005, sim: { grow: (x, y) => .012 + .05 * near(y, .42, .12), pin: (x, y) => max(smooth(.90, .96, y), smooth(.335, .315, y), .12), drop: .3 } });
  boots(b, A, { color: '#15151a', sole: '#08080a', top: .42, off: .018, cuff: '#22222a' });
  // vest: a shell closed at the front, open under the arms, with a raised plate and shoulder straps
  const shell = body.clip((x, y, z) => min(y - 1.0, ny + .006 - y, sx - .030 + .05 * smooth(1.36, 1.44, y) - abs(x), max(abs(x) - .085, 1.41 - y)))._relax(10), V1 = span(shell).push(() => .030); b.mesh(V1, { color: vest, th: .014, mat: 5 });
  const plate = (f, o, c) => b.mesh(shell.clip(f)._relax(4).push(() => o), { color: c, th: .012, mat: 5 }); plate((x, y, z) => min(1.385 - y, y - 1.13, .128 - abs(x), abs(z) - .02), .043, '#1b1b23'); for (const y of [1.035, 1.075]) plate((x, Y) => .010 - abs(Y - y), .036, edge);
  const P = printer(b, V1, J), mark = (y, r, s) => { const q = P.at('trunk', 1, y, s > 0 ? 0 : 180, .012), m = emblem(r, .008).applyMatrix4(T(0, y, q.z, s > 0 ? -.10 : .06, s > 0 ? 0 : Math.PI)); b.geo(m, 'chest', red, 5); }; mark(1.265, .088, 1); mark(1.27, .110, -1);
  // pouches and belt
  for (const x of [-.10, .10]) { const q = P.at('trunk', Math.sign(x), 1.06, 38, .018); b.geo(new THREE.BoxGeometry(.062, .075, .034), 'spine', edge, 5, T(q.x, q.y, q.z, 0, Math.sign(x) * .62)); }
  b.mesh(waist(A, .955, 1.0, .034), { color: '#0d0d12', th: .012, mat: 5 }); { const z = .170; b.geo(new THREE.BoxGeometry(.07, .048, .016), 'hips', steel, 4, T(0, .978, z)); }
  both((s, n) => { // shoulder caps, elbow and knee guards, a red band on the left arm
    const u = J['up' + n]; const cap = new THREE.SphereGeometry(.092, 18, 10, 0, 6.2832, 0, 1.45); b.geo(cap, 'up' + n, vest, 5, T(u.x + s * .022, u.y + .004, u.z, 0, 0, -s * .55, [1.05, .92, 1])); b.geo(new THREE.TorusGeometry(.090, .007, 6, 22).rotateX(Math.PI / 2), 'up' + n, edge, 5, T(u.x + s * .028, u.y + .016, u.z, 0, 0, -s * .55, [1.05, 1, 1]));
    if (s > 0) rolled(b, 'ut' + n, sx + .125, sx + .185, J['up' + n], s, [[0, .058], [0, .070], [1, .070], [1, .058]], red); const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.066, 16, 10, 0, 6.2832, 0, 1.5), 'sh' + n, vest, 5, T(k.x, k.y - .004, k.z + .030, Math.PI / 2, 0, 0, [.95, .75, 1.25])); });
  collar(b, 'neck', cloth, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .084, ny - .022, C * .078 + .004], [S * .088, ny + .088, C * .082 + .016]]; }, 30, .007, 5);
  // helmet: a smooth shell over a blind visor
  hairFit(b, A.fm.k, () => {
    const cy = 1.695, cz = .004, dome = (r, y0, y1, c, m, k = 1) => { const g = new THREE.SphereGeometry(1, 40, 26, 0, 6.2832, y0, y1 - y0); g.scale(.140 * r * k, .150 * r, .160 * r); b.geo(g, 'head', c, m, T(0, cy, cz)); };
    dome(1.0, 0, 3.14, '#0c0c11', 5, .93); dome(1.07, 0, 1.50, '#1a1a22', 5); const rim = new THREE.TorusGeometry(1, .055, 8, 44).rotateX(Math.PI / 2); rim.scale(.150, .13, .172); b.geo(rim, 'head', edge, 5, T(0, cy + .008, cz));
    const vis = new THREE.CylinderGeometry(1.0, .88, 1, 30, 1, true, -1.25, 2.5); vis.scale(.152, .125, .172); b.geo(vis, 'head', '#20273c', 5, T(0, cy - .062, cz)); const v2 = new THREE.CylinderGeometry(1.0, 1.0, 1, 30, 1, true, -1.0, 2.0); v2.scale(.1545, .014, .1745); b.geo(v2, 'head', red, 7, T(0, cy - .016, cz));
    const jaw = new THREE.CylinderGeometry(1, .72, 1, 24, 1, false, 0, 6.2832); jaw.scale(.120, .060, .135); b.geo(jaw, 'head', '#1a1a22', 5, T(0, cy - .128, cz + .004)); const ns = new THREE.CylinderGeometry(1, 1.12, 1, 22, 1, true, 1.75, 2.78); ns.scale(.142, .10, .156); b.geo(ns, 'head', '#1a1a22', 5, T(0, cy - .05, cz));
    const m = emblem(.034, .006); b.geo(m, 'head', red, 5, T(0, cy + .078, cz + .147, -.52)); b.geo(new THREE.BoxGeometry(.018, .035, .20), 'head', edge, 5, T(0, cy + .150, cz - .02));
  });
  { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] *= .78; F[i * 3 + 1] = 1.66 + (F[i * 3 + 1] - 1.66) * .78; F[i * 3 + 2] *= .74; } } // the face stays inside the helmet
  // city guard: radio and cuffs on the belt, shin guards
  { const D = dress(b, A); D.shin('#20222a', '#4a1418', { y0: .16, y1: .42, off: .026, at: [.9] }); D.roll('#2a2c34', '#8a1a24', { y: .97, len: .14, r: .032, off: .09 }); }
  return { id: 'guard', A, b, scale: 1.03, lift: .05, sho: sx + .01, weapon: 'baton', lod: 34000, face: { skin: '#c99a7a', lash: '#101014', brow: '#101014', eye: { col: '#333', dark: '#111', light: '#555' }, iris: .8 }, cloth: [] };
};
