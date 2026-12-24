import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, smooth, T, both, avatar, YOUNG, min, max, abs, waist, boots, hairFit, bangs, near, skull, armF, skinPart } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// The Trickster: a court jester gone loose. Harlequin suit split purple and teal, three drooping points with silver bells, a toothed collar, a question mark in a diamond. An original character, drawn for this game.
export default () => {
  const A = avatar({ ...YOUNG, build: .42, headK: 1.08, wide: .024, hand: 1.2, footK: 1.14, slant: -.02, browH: 2.6, browS: -.10, browY: .006, eye: [1.12, 1.42], nose: [.006, .002] }), { J, body, sx, wx, ny } = A;
  const b = Object.assign(new Builder(), { on: A.body }), skin = '#e3ab84', hair = '#1d1512', purple = '#6a2fb0', teal = '#139c93', deep = '#2a1647', silver = '#dfe6ee', white = '#fbf6ea';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .030)), { color: skin, mat: 1 });
  const suit = body.clip((x, y) => min(y - .975, ny + .030 - y, wx - .022 - abs(x))).push((x, y) => .008 + .004 * smooth(1.08, .97, y));
  // harlequin: each half its own colour, legs crossed over
  for (const s of [1, -1]) { const top = s > 0 ? purple : teal, low = s > 0 ? teal : purple; b.mesh(suit.clip(x => s * x), { color: top, th: .004, mat: 0 }); b.mesh(body.clip((x, y) => min(.985 - y, y - .085, .30 - abs(x), s * x)).push((x, y) => .007 + .022 * smooth(.62, .80, y) * smooth(.99, .90, y)), { color: low, th: .004, mat: 0 }); }
  b.mesh(waist(A, .962, 1.002, .034), { color: deep, th: .010, mat: 5 });
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(wx - .012 - s * x, s * x - wx + .060, y - 1.2)).push(() => .016), { color: silver, th: .008, mat: 5 });
  boots(b, A, { color: deep, sole: silver, top: .15, off: .015, low: 1, cuff: silver });
  // the badge: a golden disc with a red question mark
  const P = printer(b, suit, J), q = P.at('trunk', 1, 1.265, 0, .010), z = q.z + .002, y = 1.265;
  b.geo(new THREE.CylinderGeometry(.078, .078, .008, 4), 'chest', white, 5, T(0, y, z, Math.PI / 2));
  // the toothed collar
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28318, g = new THREE.ConeGeometry(.036, .12, 4).scale(1, 1, .3).rotateX(Math.PI).translate(0, -.055, 0).rotateX(-.85); g.rotateY(a); b.geo(g, 'chest', i % 2 ? silver : teal, 0, T(Math.sin(a) * .070, ny + .012, -.008 + Math.cos(a) * .062)); }
  b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.024, .016], [-.017, .033], [.002, .039], [.022, .029], [.023, .012], [.008, .001], [.001, -.008], [.001, -.017]].map(([x, h]) => V(x, y + h, z + .008))), 24, .0078, 6), 'chest', purple, 5);
  b.geo(new THREE.SphereGeometry(.0092, 10, 8), 'chest', purple, 5, T(.001, y - .037, z + .008));
  hairFit(b, A.fm.k, () => {
    // hood: a shell around the whole head with an oval window for the face
    const C = V(0, 1.668, -.006), R = V(.130, .150, .142), axis = V(0, -.36, .93).normalize(), e1 = V(1, 0, 0), e2 = V().crossVectors(axis, e1).normalize(), N = 44, M = 26, open = f => .80 - .03 * Math.cos(2 * f) - .05 * Math.max(0, Math.sin(f)) ** 6;
    const at = (f, t, k = 1) => { const d = axis.clone().multiplyScalar(Math.cos(t)).addScaledVector(e1, Math.sin(t) * Math.cos(f)).addScaledVector(e2, Math.sin(t) * Math.sin(f)); return V(C.x + d.x * R.x * k, C.y + d.y * R.y * k, C.z + d.z * R.z * k); };
    const shell = (k, color, flip) => { const pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const f = i / N * 6.28318, t = lerp(open(f), 3.14159, j / M); pos.push(...at(f, t, k).toArray()); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; flip ? idx.push(a, a + 1, c, a + 1, c + 1, c) : idx.push(a, c, a + 1, a + 1, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position, probe = V().fromBufferAttribute(p, (M >> 1) * (N + 1)).sub(C); if ((V().fromBufferAttribute(n, (M >> 1) * (N + 1)).dot(probe) < 0) !== flip) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); g.computeVertexNormals(); } b.geo(g, 'head', color, 0); };
    shell(1.0, purple, false); shell(.95, deep, true);
    b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 36 }, (_, i) => { const f = i / 36 * 6.28318; return at(f, open(f), .985); }), true), 72, .0095, 7, true), 'head', silver, 5);
    // a short neck of the hood down to the shoulders
    const nk = new THREE.CylinderGeometry(.070, .092, .085, 28, 1, true); b.geo(nk, 'neck', purple, 0, T(0, 1.515, -.010));
    // three soft points that flop over, a bell on each
    const point = (pts, color) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), S = 16, R = 9, g = new THREE.TubeGeometry(c, S, 1, R), p = g.attributes.position, mid = V(), v = V(); for (let i = 0; i <= S; i++) { c.getPointAt(i / S, mid); const r = lerp(.050, .009, i / S); for (let j = 0; j <= R; j++) { const n = i * (R + 1) + j; v.fromBufferAttribute(p, n).sub(mid).multiplyScalar(r).add(mid); p.setXYZ(n, v.x, v.y, v.z); } } g.computeVertexNormals(); b.geo(g, 'head', color, 0); const e = c.getPointAt(1); b.geo(new THREE.SphereGeometry(.030, 16, 12), 'head', silver, 5, T(e.x, e.y - .022, e.z)); b.geo(new THREE.TorusGeometry(.030, .0042, 5, 18), 'head', deep, 5, T(e.x, e.y - .022, e.z, Math.PI / 2)); };
    both(s => point([[s * .075, 1.770, -.010], [s * .160, 1.850, -.008], [s * .235, 1.835, .006], [s * .265, 1.750, .020]], s > 0 ? teal : purple));
    point([[0, 1.795, -.045], [0, 1.895, -.095], [0, 1.885, -.185], [0, 1.800, -.225]], teal);
    bangs(b, null, hair, '#3a2a22', [[-30, 52, -.052, 1.668, .024, .012], [-10, 56, -.022, 1.660, .026, .014], [12, 56, .010, 1.672, .024, .014], [30, 52, .046, 1.664, .022, .012]], .131);
  });
  // the jester: bells on wrists and ankles of the other colour, a mismatched belt
  { const D = dress(b, A); D.beads('#c8ccd8', '#e0ac3c', { side: null, size: .014, r: .042, n: 6 }); D.pouch('#2aa88a', '#7a3fd8', { x: .14, w: .065, off: .065 }); }
  return { id: 'trickster', A, b, scale: .95, lift: .03, sho: sx + .01, weapon: 'mallet', face: { skin, blush: '#e0765c', lash: '#1c1210', brow: hair, eye: { col: '#1f8a5a', dark: '#0d2a1c', light: '#7fe0a8' }, iris: 1.02, grin: 1 }, cloth: [] };
};
