import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, trousers, near, skinPart, armF } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// The Executioner of the Castle: enormous, bare arms, a black hood with two eye holes, a leather apron stained dark, an iron collar, a great crescent axe.
export default () => {
  const A = avatar({ ...ADULT, build: 1.9, headK: .84, wide: .100, neckK: 1.55, jaw: [.02, 1.1], armL: 1.14, hand: 1.34, footK: 1.14, arm: prof([0, 2.0], [.24, 2.05], [.45, 1.6], [.57, 1.9], [.72, 1.65], [.88, 1.35], [1, 1.35]), leg: prof([0, 1.5], [.3, 1.45], [.5, 1.2], [.68, 1.4], [1, 1.2]), X: prof([1.0, 1.30], [1.15, 1.34], [1.32, 1.56], [1.5, 1.34]), Z: prof([1.0, 1.38], [1.15, 1.32], [1.32, 1.46], [1.5, 1.3]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#a9806a', hood = '#16121a', leather = '#4a2b24', dark = '#221a20', iron = '#5a5662', blood = '#5a0d14', trou = '#2b2430';
  b.mesh(skinPart(A, (x, y) => min(y - .94, ny + .02 - y)), { color: skin, mat: 1 });
  b.mesh(trousers(A, { top: 1.02, bot: .30, k: prof([.30, .016], [.42, .040], [.55, .040], [.75, .034], [.92, .022], [1.0, .016]) }), { color: trou, th: .006, sim: { grow: (x, y) => .014 + .05 * near(y, .45, .14), pin: (x, y) => max(smooth(.92, .98, y), smooth(.335, .315, y), .14), drop: .3 } });
  boots(b, A, { color: '#1d161a', sole: '#08070a', top: .44, off: .024, cuff: leather });
  b.mesh(body.clip((x, y, z) => min(y - .93, 1.33 - abs(x) * .4 - y, .15 - abs(x) + .05 * smooth(1.2, .9, y), z - .01)).push(() => .024), { color: leather, th: .016, mat: 5 });
  for (const [y, c] of [[1.06, blood], [1.20, blood]]) b.mesh(body.clip((x, Y, z) => min(.03 - abs(Y - y - x * .25), .10 - abs(x + (y > 1.1 ? .05 : -.04)), z - .02)).push(() => .030), { color: c, th: .006, mat: 5 });
  b.mesh(waist(A, .945, 1.03, .040), { color: dark, th: .016, mat: 5 }); { const z = .215; b.geo(new THREE.CylinderGeometry(.050, .050, .02, 8), 'hips', iron, 4, T(0, .988, z, Math.PI / 2)); }
  for (let i = -2; i <= 2; i++) b.geo(new THREE.BoxGeometry(.078, .30 - abs(i) * .03, .016), 'hips', i % 2 ? '#3a211c' : leather, 5, T(i * .072, .80, .15 - abs(i) * .018, -.12, i * .22));
  // two straps across the chest and one great iron shoulder
  both(s => b.mesh(body.clip((x, y) => min(.030 - abs(y - (1.24 + s * x * .95)), sx - abs(x), y - 1.02)).push(() => .018), { color: dark, th: .007, mat: 5 }));
  { const u = J.upL; for (let i = 0; i < 3; i++) b.geo(new THREE.SphereGeometry(.150 - i * .02, 20, 10, 0, 6.2832, 0, 1.35), 'upL', i % 2 ? dark : iron, 4, T(u.x + .02 + i * .055, u.y + .034 - i * .028, u.z, 0, 0, -(.45 + i * .2), [1.1, .76, 1.05])); for (let i = 0; i < 3; i++) b.geo(new THREE.ConeGeometry(.024, .10, 5), 'upL', iron, 4, T(u.x + .03 + i * .05, u.y + .150 - i * .02, u.z + (i - 1) * .05, 0, 0, -.5 - i * .1)); }
  both((s, n) => { rolled(b, 'fw' + n, wx - .19, wx - .03, J['ha' + n], s, [[0, .052], [0, .090], [.2, .096], [1, .074], [1, .048]], leather); for (const x of [.17, .05]) rolled(b, 'fw' + n, wx - x, wx - x + .022, J['ha' + n], s, [[0, .06], [0, .102 - (x < .1 ? .02 : 0)], [1, .100 - (x < .1 ? .02 : 0)], [1, .06]], iron); });
  collar(b, 'neck', iron, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .112, ny - .020, C * .106 + .004], [S * .118, ny + .030, C * .112 + .006]]; }, 30, .016, 4);
  hairFit(b, A.fm.k, () => {
    const cy = 1.688, g = new THREE.SphereGeometry(1, 36, 28); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = y < 0 ? 1 + y * -.12 : 1; p.setXYZ(i, x * .152 * k, y * (y < 0 ? .20 : .185) + (y > .6 ? (y - .6) * .12 : 0), z * .166 * k - (y > .6 ? (y - .6) * .10 : 0)); } g.computeVertexNormals(); b.geo(g, 'head', hood, 0, T(0, cy, .004));
    for (const s of [-1, 1]) { b.geo(new THREE.SphereGeometry(.026, 10, 8), 'head', '#050308', 5, T(s * .050, cy - .008, .158, 0, s * .28, s * .3, [1.15, .55, .45])); b.geo(new THREE.SphereGeometry(.008, 8, 6), 'head', '#ff3a2a', 7, T(s * .048, cy - .010, .172)); }
  });
  { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] *= .6; F[i * 3 + 1] = 1.66 + (F[i * 3 + 1] - 1.66) * .6; F[i * 3 + 2] *= .6; } }
  // the hood falls over the shoulders
  b.mesh(body.clip((x, y, z) => min(y - 1.37 - .05 * Math.abs(Math.sin(x * 40)), ny + .03 - y, .21 - abs(x))).push(() => .032), { color: hood, th: .012, mat: 0 });
  // the Executioner: iron-studded bracers and a key ring for the cells
  { const D = dress(b, A); D.bracer('#2a1c16', '#5a5a62', { from: .40, to: .95, off: .014, at: [.1, .5, .9] }); { const x = .17, y = .93, z = D.surf(x, y) + .09; b.geo(new THREE.TorusGeometry(.040, .006, 6, 20), 'hips', '#6a6a72', 4, T(x, y, z)); for (let i = 0; i < 4; i++) b.geo(new THREE.BoxGeometry(.008, .085, .006), 'hips', '#8d8a86', 4, T(x + (i - 1.5) * .014, y - .075, z + .004, 0, 0, (i - 1.5) * .18)); } }
  return { id: 'headsman', A, b, scale: 1.19, lift: .07, sho: sx + .012, weapon: 'greataxe', face: { skin, lash: '#101014', brow: '#101014', eye: { col: '#333', dark: '#111', light: '#555' }, iris: .8 }, cloth: [] };
};
