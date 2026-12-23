import { THREE, Builder, prof, V, lerp, smooth, T, both, avatar, YOUNG, min, max, abs, waist, boots, hairFit, bangs, near, skull, armF, skinPart } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// The Trickster: a clumsy would-be hero out of an old comedy. Red hooded suit, two antennae, yellow shorts and sneakers, a question mark on the chest. An original character, drawn for this game.
export default () => {
  const A = avatar({ ...YOUNG, build: .42, headK: 1.08, wide: .024, hand: 1.2, footK: 1.14, slant: -.02, browH: 2.6, browS: -.10, browY: .006, eye: [1.12, 1.42], nose: [.006, .002] }), { J, body, sx, wx, ny } = A;
  const b = Object.assign(new Builder(), { on: A.body }), skin = '#e3ab84', hair = '#1d1512', red = '#d4141c', deep = '#96101a', gold = '#f6c51e', white = '#fbf6ea';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .030)), { color: skin, mat: 1 });
  const suit = body.clip((x, y) => min(y - .975, ny + .030 - y, wx - .022 - abs(x))).push((x, y) => .008 + .004 * smooth(1.08, .97, y)); b.mesh(suit, { color: red, th: .004, mat: 0 });
  b.mesh(body.clip((x, y) => min(.72 - y, y - .085, .30 - abs(x))).push(() => .006), { color: red, th: .003, mat: 0 });
  b.mesh(body.clip((x, y) => min(1.005 - y, y - .66, .30 - abs(x)))._relax(10).push((x, y) => .018 + .020 * smooth(.86, .66, y)), { color: gold, inner: deep, th: .006, mat: 0 });
  b.mesh(waist(A, .962, 1.002, .030), { color: deep, th: .010, mat: 5 });
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(wx - .012 - s * x, s * x - wx + .060, y - 1.2)).push(() => .016), { color: gold, th: .008, mat: 5 });
  boots(b, A, { color: gold, sole: white, top: .15, off: .015, low: 1, cuff: white });
  // the badge: a golden disc with a red question mark
  const P = printer(b, suit, J), q = P.at('trunk', 1, 1.265, 0, .010), z = q.z + .002, y = 1.265;
  b.geo(new THREE.CylinderGeometry(.066, .066, .008, 34), 'chest', gold, 5, T(0, y, z, Math.PI / 2)); b.geo(new THREE.TorusGeometry(.066, .0065, 6, 34), 'chest', white, 5, T(0, y, z + .002));
  b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.024, .016], [-.017, .033], [.002, .039], [.022, .029], [.023, .012], [.008, .001], [.001, -.008], [.001, -.017]].map(([x, h]) => V(x, y + h, z + .008))), 24, .0078, 6), 'chest', red, 5);
  b.geo(new THREE.SphereGeometry(.0092, 10, 8), 'chest', red, 5, T(.001, y - .037, z + .008));
  hairFit(b, A.fm.k, () => {
    // hood: a shell around the whole head with an oval window for the face
    const C = V(0, 1.668, -.006), R = V(.130, .150, .142), axis = V(0, -.36, .93).normalize(), e1 = V(1, 0, 0), e2 = V().crossVectors(axis, e1).normalize(), N = 44, M = 26, open = f => .80 - .03 * Math.cos(2 * f) - .05 * Math.max(0, Math.sin(f)) ** 6;
    const at = (f, t, k = 1) => { const d = axis.clone().multiplyScalar(Math.cos(t)).addScaledVector(e1, Math.sin(t) * Math.cos(f)).addScaledVector(e2, Math.sin(t) * Math.sin(f)); return V(C.x + d.x * R.x * k, C.y + d.y * R.y * k, C.z + d.z * R.z * k); };
    const shell = (k, color, flip) => { const pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const f = i / N * 6.28318, t = lerp(open(f), 3.14159, j / M); pos.push(...at(f, t, k).toArray()); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; flip ? idx.push(a, a + 1, c, a + 1, c + 1, c) : idx.push(a, c, a + 1, a + 1, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position, probe = V().fromBufferAttribute(p, (M >> 1) * (N + 1)).sub(C); if ((V().fromBufferAttribute(n, (M >> 1) * (N + 1)).dot(probe) < 0) !== flip) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); g.computeVertexNormals(); } b.geo(g, 'head', color, 0); };
    shell(1.0, red, false); shell(.95, deep, true);
    b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 36 }, (_, i) => { const f = i / 36 * 6.28318; return at(f, open(f), .985); }), true), 72, .0095, 7, true), 'head', gold, 5);
    // a short neck of the hood down to the shoulders
    const nk = new THREE.CylinderGeometry(.070, .092, .085, 28, 1, true); b.geo(nk, 'neck', red, 0, T(0, 1.515, -.010));
    // the two antennae
    both(s => { const c = new THREE.CatmullRomCurve3([V(s * .052, 1.800, -.004), V(s * .072, 1.870, .004), V(s * .108, 1.915, .016), V(s * .150, 1.935, .030)]); b.geo(new THREE.TubeGeometry(c, 20, .0075, 7), 'head', red, 5); b.geo(new THREE.CylinderGeometry(.016, .020, .022, 12), 'head', gold, 5, T(s * .053, 1.806, -.004, 0, 0, -s * .3)); b.geo(new THREE.SphereGeometry(.029, 16, 12), 'head', gold, 5, T(s * .157, 1.938, .032)); b.geo(new THREE.TorusGeometry(.029, .0042, 5, 18), 'head', red, 5, T(s * .157, 1.938, .032, Math.PI / 2, 0, 0)); });
    bangs(b, null, hair, '#3a2a22', [[-30, 52, -.052, 1.668, .024, .012], [-10, 56, -.022, 1.660, .026, .014], [12, 56, .010, 1.672, .024, .014], [30, 52, .046, 1.664, .022, .012]], .131);
  });
  return { id: 'trickster', A, b, scale: .95, lift: .03, sho: sx + .01, weapon: 'mallet', face: { skin, blush: '#e0765c', lash: '#1c1210', brow: hair, eye: { col: '#7a4a24', dark: '#2a160c', light: '#e2a452' }, iris: 1.02, grin: 1 }, cloth: [] };
};
