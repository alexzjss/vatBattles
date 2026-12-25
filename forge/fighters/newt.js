import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, lay, fall, strandlock } from '../kit/hair.js';
import { panel, surf, strip } from '../kit/prologobc.js';
// Newt (Prologue B): wavy brown hair falling over the brow, a navy coat to the knee, grey-green waistcoat, white shirt with a dark bow tie, and the leather case he never puts down.
export default () => {
  const A = avatar({ ...YOUNG, build: .62, headK: .99, wide: .022, neckK: 1.02, armL: 1.15, jaw: [.006, .95], browS: -.02, browH: 1.5, eye: [1.10, 1.08] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#efc6a8', hair = '#70482c', tip = '#a8774c', deep = '#3e2616', navy = '#1f2b4c', navy2 = '#141c34', vest = '#5c6458', white = '#e8e4da', tie = '#3a2430', legs = '#35302e', leather = '#7a4a26', leather2 = '#54321a', brass = '#c0a060';
  skull(b, A, deep, skin, .074); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .010 - y, wx - .048 - abs(x))).push(() => .006), { color: white, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .975, ny - .020 - y, sx - .005 - abs(x), z > 0 && y > 1.22 ? abs(x) - (y - 1.22) * .28 : 1))._relax(6).push(() => .014), { color: vest, th: .006, mat: 0 });
  for (const y of [1.19, 1.13, 1.07, 1.01]) b.geo(new THREE.SphereGeometry(.0075, 8, 6), y > 1.14 ? 'mid' : 'spine', brass, 4, T(.004, y, surf(A, .004, y) + .022));
  // shirt collar and bow tie
  for (const s of [1, -1]) strip(b, [[[s * .004, ny + .012, .082], [s * .060, ny + .022, .060]], [[s * .020, ny - .034, surf(A, .02, ny - .034) + .024], [s * .068, ny - .016, surf(A, .06, ny - .02) + .022]]], () => ({ chest: 1 }), white);
  { const z = surf(A, 0, ny - .022) + .034; b.geo(new THREE.SphereGeometry(.010, 10, 8), 'chest', tie, 5, T(0, ny - .022, z)); for (const s of [1, -1]) b.geo(new THREE.ConeGeometry(.020, .046, 4), 'chest', tie, 5, T(s * .025, ny - .022, z - .002, 0, 0, s * Math.PI / 2, [1, 1, .45])); }
  // the coat: open, notched lapels, long skirts
  const open = prof([.95, .085], [1.08, .048], [1.20, .060], [1.36, .082], [1.46, .080]);
  b.mesh(body.clip((x, y, z) => min(y - .955, wx - .060 - abs(x), abs(x) < .15 ? ny - .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).loop().push((x, y) => .021 + .003 * smooth(sx - .03, sx + .08, abs(x)) + .006 * smooth(ex, ex + .15, abs(x))), { color: navy, inner: navy2, th: .008 });
  for (const s of [1, -1]) strip(b, [1.44, 1.40, 1.385, 1.36, 1.30, 1.24, 1.18].map((y, i) => { const w = [.040, .056, .030, .052, .042, .026, .004][i], x = open(y); return [[s * x, y, surf(A, x, y) + .037], [s * (x + w * .55), y - .002, surf(A, x + w * .5, y) + .042], [s * (x + w), y - .008, surf(A, x + w, y) + .034]]; }), () => ({ chest: 1 }), '#2a3860', { inner: navy2 });
  collar(b, 'chest', navy, t => { const a = (180 - 132 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .096, ny - .010 - .020 * f ** 2, C * .090 + .008], [S * .108, ny + .022 - .050 * f ** 2, C * .100 + .012]]; }, 30, .007, 0);
  for (const y of [1.11, 1.045]) for (const s of [1, -1]) b.geo(new THREE.CylinderGeometry(.011, .011, .008, 14), y > 1.08 ? 'mid' : 'spine', brass, 4, T(s * (open(y) + .020), y, surf(A, open(y) + .02, y) + .036, Math.PI / 2));
  both((s, n) => rolled(b, 'fw' + n, wx - .110, wx - .052, J['ha' + n], s, [[0, .036], [0, .048], [1, .045], [1, .032]], '#2a3860'));
  b.mesh(trousers(A, { top: 1.0, bot: .10, k: prof([.10, .012], [.3, .018], [.55, .016], [.9, .014], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .008 + .018 * near(y, .16, .08), pin: (x, y) => max(smooth(.90, .95, y), .25), drop: .12 } });
  boots(b, A, { color: '#3a2416', sole: '#160e08', top: .18, off: .014, cuff: '#4a3020' });
  // the case, carried in his left hand: the arm is modelled straight out, so "down" is along +x
  { const h = J.haL, x = h.x + .235, z = h.z; const box = (sx_, sy, sz, dx, dy, dz, c, m = 5) => b.geo(new THREE.BoxGeometry(sx_, sy, sz), 'haL', c, m, T(x + dx, h.y + dy, z + dz));
    box(.25, .11, .40, 0, 0, 0, leather); for (const d of [-.128, .128]) box(.012, .118, .408, d * .99, 0, 0, leather2); for (const d of [-.12, .12]) box(.262, .122, .030, 0, 0, d, leather2);
    for (const dx of [-.125, .125]) for (const dz of [-.198, .198]) box(.030, .122, .030, dx - Math.sign(dx) * .012, 0, dz - Math.sign(dz) * .012, brass, 4); for (const d of [-.07, .07]) box(.030, .128, .022, -.105, 0, d, brass, 4);
    b.geo(new THREE.TorusGeometry(.052, .011, 8, 20, Math.PI), 'haL', leather2, 5, T(h.x + .108, h.y, z, Math.PI / 2, 0, Math.PI / 2)); }
  const skirt = (name, a, w, r) => panel(name, a, { w, r, len: .50, y: .985, color: navy, inner: navy2, spread: .055, legScale: 1.5 });
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.07, brow: .64, side: 0, nape: -.64 });
    lay(b, hair, tip, [[8, 9, 66, .048, .40, .030], [30, 12, 70, .046, .36, .024], [56, 14, 70, .044, .34, .016], [82, 15, 62, .040, .36, .018], [104, 14, 50, .036, .36, .022]], { seed: 33, tilt: 24, swirl: 48, k: 1.15, brow: .66, side: -.16 });
    // the fringe: waves that cross the brow to one side and turn up
    for (const [p, w] of [[[[.050, 1.800, .040], [.010, 1.820, .120], [-.060, 1.745, .150], [-.055, 1.686, .128], [-.098, 1.660, .112]], .036], [[[.060, 1.800, .020], [.050, 1.812, .110], [.000, 1.740, .150], [.012, 1.694, .134], [-.022, 1.668, .134]], .030], [[[.040, 1.805, .010], [.090, 1.800, .090], [.090, 1.730, .130], [.070, 1.690, .122], [.108, 1.664, .100]], .028], [[[.000, 1.810, .000], [-.070, 1.800, .070], [-.118, 1.730, .090], [-.096, 1.665, .086], [-.138, 1.630, .060]], .030], [[[.020, 1.800, .030], [-.020, 1.790, .130], [-.078, 1.745, .136], [-.102, 1.718, .120], [-.136, 1.716, .092]], .022]]) strandlock(b, hair, tip, p.map(q => V(...q)), w, { th: .34, seg: 24 });
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .098, 1.722, .048), V(s * .124, 1.665, .040), V(s * .110, 1.605, .032), V(s * .134, 1.570, .022)], .022, { th: .3, seg: 14 });
  });
  return { id: 'newt', A, b, scale: 1.0, lift: .05, sho: sx + .01, weapon: null, legScale: 1.45, face: { skin, blush: '#d98f76', lash: '#2a180e', brow: '#5a381e', eye: { col: '#4e7a6a', dark: '#1c322a', light: '#a0d0bc' }, iris: .76, marks: freckles },
    cloth: [skirt('k1', 180, .19, .150), skirt('k2', 134, .15, .160), skirt('k3', -134, .15, .160), skirt('k4', 90, .14, .178), skirt('k5', -90, .14, .178), skirt('k6', 50, .09, .165), skirt('k7', -50, .09, .165)] };
};
function freckles(g) { g.save(); g.fillStyle = '#a8603a'; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, x = 512 + side * (40 + r() * 170), y = 640 + r() * 66; g.globalAlpha = .28 + r() * .2; g.beginPath(); g.arc(x, y, 2.5 + r() * 2.5, 0, 7); g.fill(); } g.restore(); }
