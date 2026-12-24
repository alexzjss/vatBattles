import { dress } from '../kit/dress.js';
import { THREE, Builder, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, rolled, pieceGeo, bladeGeo, WEAPONS } from '../kit/tailor.js';
import { noFace, bolt } from '../kit/prologo.js';
import { skirt, panel, cord, wideSleeves } from '../kit/ato1.js';
// John, the Ghost Rider (1.5): a bare burning skull under a broad low hat, a long black duster split for the saddle, chains across the chest and coiled at the hip, high boots with spurs.
// The fire itself is not part of the model: src/characters/john.js lights it. The horse is another piece of work; the coat is split so that he can sit one.
// Original design: the reference gives the skull in flames, the hat, the long coat and the chain.
/** a chain of alternating links along the points */
function chain(b, bone, pts, color, r = .016) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), L = c.getLength(), n = Math.max(2, Math.round(L / (r * 1.7)));
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = c.getPointAt(t), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.getTangentAt(t)), g = new THREE.TorusGeometry(r, r * .26, 5, 12); g.scale(.72, 1.25, 1); g.rotateY(i % 2 ? Math.PI / 2 : 0); g.applyQuaternion(q); g.translate(p.x, p.y, p.z); b.geo(g, typeof bone === 'function' ? bone(p.y) : bone, color, 4); }
}
// his sword: a straight trooper's blade blackened by its own fire, the edge and the cracks still glowing, a chain wound round the grip
WEAPONS.johnken = () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.06, 1.02, .027, .030, .13, .85), '#2a2226', 4], [bladeGeo(.09, .99, .0050, .030, .10, 1), '#ff7a1e', 7, T(0, 0, .0235, 0, 0, 0, [1.3, 1, 1])],
  ...[[.20, -.006, .5], [.34, .008, -.6], [.49, -.004, .4], [.63, .006, -.5], [.77, -.006, .6]].map(([y, z, r]) => [new THREE.BoxGeometry(.0165, .085, .0045), '#e84a10', 7, T(0, y, z - .030 * (y / 1.02) ** 2, r)]),
  [new THREE.CylinderGeometry(.0165, .0150, .24, 8), '#241612', 0, T(0, -.070, 0, 0, 0, 0, [1, 1, 1.25])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0185, .0052, 5, 9), '#6e6a70', 4, T(0, -.160 + i * .046, 0, Math.PI / 2 + (i % 2 ? .4 : -.4))]),
  [new THREE.BoxGeometry(.030, .026, .17), '#45414a', 4, T(0, .056, 0)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.013, .060, 5), '#45414a', 4, T(0, .086, s * .086, s * .35)]), [new THREE.SphereGeometry(.024, 10, 8), '#45414a', 4, T(0, -.205, 0)], [new THREE.SphereGeometry(.010, 8, 6), '#ffb040', 7, T(.022, -.205, 0)]]) });
export default () => {
  const A = avatar({ ...ADULT, build: .25, headK: .95, neckK: 1.0, wide: .048 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(13);
  noFace(A); A.fm.Mo = {};
  const bone_ = '#d6c3a0', bone2 = '#a8906c', hole = '#120806', ember = '#ff7a1e', coat = '#1c1719', coat2 = '#0f0c0e', leather = '#35231c', leather2 = '#221612', iron = '#6e6a70', iron2 = '#45414a', shirt = '#24171a';
  // neck vertebrae
  for (let i = 0; i < 5; i++) { const y = ny - .010 + i * .024; b.geo(new THREE.CylinderGeometry(.026 - i * .001, .028 - i * .001, .016, 10), 'neck', i % 2 ? bone2 : bone_, 0, T(0, y, -.004 + i * .003)); b.geo(new THREE.ConeGeometry(.008, .036, 5), 'neck', bone2, 0, T(0, y, -.036 + i * .003, -1.75)); }
  b.mesh(body.clip((x, y) => min(y - .93, ny + .002 - y, wx - .10 - abs(x)))._relax(8).push(() => .012), { color: shirt, inner: coat2, th: .005 });
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .012 - y, sx + .06 - abs(x), z > 0 ? abs(x) - .030 - max(0, y - 1.12) * .22 : 1))._relax(10).push((x, y) => .028 + .008 * smooth(1.15, .96, y)), { color: coat, inner: coat2, th: .009, mat: 5 });
  b.mesh(body.clip((x, y) => min(abs(x) - sx - .04, wx - .07 - abs(x), y - 1.0))._relax(6).push((x, y) => .022 + .006 * Math.abs(Math.sin(abs(x) * 70))), { color: coat, th: .006, mat: 5 });
  // wide turned cuffs and gauntlets
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .135, wx - .060, h, s, [[0, .052], [.2, .066], [.85, .072], [1, .052]], leather, 24, 5); rolled(b, 'fw' + n, wx - .078, wx - .022, h, s, [[0, .050], [.6, .042], [1, .034]], leather2, 22, 5); b.mesh(body.clip((x, y) => min(x * s - (wx - .035), y - 1.0)).push(() => .008), { color: leather2, th: .004, mat: 5 }); chain(b, 'fw' + n, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 6.283; return [s * (wx - .10 + .012 * Math.sin(a * 2)), h.y + Math.sin(a) * .072, h.z + Math.cos(a) * .072]; }), iron, .010); });
  // the duster: two long sides open at the front, split behind so that it falls either side of a saddle
  skirt(b, { y0: .99, y1: .62, r0: .188, r1: .262, color: coat, inner: '#3a1410', gap: .52, off: .006, mat: 5 });
  // the standing collar of the duster and its short shoulder cape
  collar(b, 'chest', coat, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), h = 1 - .4 * t * t; return [[S * .088, ny - .024, C * .084 - .002], [S * .132, ny + .085 * h, C * .124 - .014]]; }, 34, .008, 5);
  for (const [f, col] of [[0, coat], [1, coat2]]) { const n = 60, L = 8, Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = lerp(.55, 6.283 - .55, i / n), S = Math.sin(a), C = Math.cos(a), rx = lerp(.098, sx + .125, Math.pow(v, .72)), rz = lerp(.098, .200, Math.pow(v, .6)); Q.push(S * (rx - f * .008), ny + .010 - .05 * v - .17 * v * v * (1 - .4 * abs(S)) - (j === L ? .030 * abs(Math.sin(a * 11)) * max(0, -C + .5) : 0), C * (rz - f * .008) - .014); } } for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), x => { const k = smooth(sx - .05, sx + .09, abs(x)) * .65; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; }, col, 5); }
  b.mesh(trousers(A, { top: .99, bot: .40, k: () => .016 }), { color: '#17121a', th: .006, mat: 5 });
  boots(b, A, { color: leather2, sole: '#0a0605', top: .50, off: .020, cuff: leather, strap: iron2 });
  both((s, n) => { const x = s * .102; b.geo(new THREE.TorusGeometry(.052, .007, 6, 20), 'ft' + n, iron, 4, T(x, .105, -.030, 1.5708, 0, 0, [1, 1.15, 1])); b.geo(new THREE.CylinderGeometry(.005, .005, .060, 6), 'ft' + n, iron, 4, T(x, .100, -.108, 1.5708)); for (let i = 0; i < 7; i++) b.geo(new THREE.ConeGeometry(.0065, .026, 4), 'ft' + n, iron, 4, T(x, .100 + Math.sin(i * .898) * .018, -.142 + Math.cos(i * .898) * .018, Math.PI / 2 - i * .898)); });
  b.mesh(waist(A, .965, 1.040, .048), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.CylinderGeometry(.034, .034, .014, 6), 'hips', iron, 4, T(0, 1.003, .196, Math.PI / 2)); b.geo(new THREE.SphereGeometry(.014, 10, 8), 'hips', ember, 7, T(0, 1.003, .208));
  // the chain: across the chest and back, and coiled at his right hip with a hooked end
  const by = y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : y > 1.0 ? 'spine' : 'hips';
  chain(b, by, [[.150, 1.415, .100], [.075, 1.330, .205], [-.040, 1.220, .200], [-.165, 1.095, .165], [-.215, 1.030, .030], [-.150, 1.080, -.165], [-.020, 1.230, -.200], [.110, 1.380, -.160], [.170, 1.440, -.030], [.150, 1.415, .100]], iron, .017);
  for (let k = 0; k < 3; k++) chain(b, 'hips', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.283; return [-.245 - k * .010, .895 + Math.sin(a) * (.078 - k * .008), .045 + Math.cos(a) * (.062 - k * .006) + k * .012]; }), k % 2 ? iron2 : iron, .012);
  chain(b, 'hips', [[-.250, .83, .06], [-.265, .74, .07], [-.262, .66, .065]], iron, .012); b.geo(new THREE.ConeGeometry(.020, .085, 5), 'hips', iron2, 4, T(-.262, .608, .065, Math.PI));
  hairFit(b, A.fm.k, () => {
    const Sph = (r, p, col, mat = 0, s, rot) => b.geo(new THREE.SphereGeometry(r, 24, 18), 'head', col, mat, T(...p, ...(rot || [0, 0, 0]), s || [1, 1, 1]));
    // the skull
    Sph(1, [0, 1.678, -.004], bone_, 0, [.096, .100, .108]);
    Sph(1, [0, 1.622, .040], bone_, 0, [.084, .052, .072]);
    Sph(1, [0, 1.585, .058], bone_, 0, [.052, .036, .058]);
    for (const s of [1, -1]) {
      Sph(1, [s * .058, 1.612, .072], bone_, 0, [.028, .016, .030]);                              // cheekbone
      Sph(1, [s * .036, 1.644, .100], hole, 0, [.028, .022, .018], [0, s * .22, s * .12]);        // socket
      Sph(1, [s * .034, 1.641, .117], ember, 7, [.0068, .0068, .004]);                             // the light in it
      b.geo(new THREE.TorusGeometry(.030, .0075, 8, 20, 3.3), 'head', bone_, 0, T(s * .037, 1.648, .108, -.1, s * .24, s * .12 - .08 * s, [1, .85, 1]));
      cord(b, 'head', bone2, [[s * .080, 1.606, .048], [s * .074, 1.556, .046], [s * .052, 1.530, .082], [s * .018, 1.522, .104]], .010, 0);
    }
    { const g = new THREE.ConeGeometry(.012, .028, 3); b.geo(g, 'head', hole, 0, T(0, 1.606, .114, -.25)); }
    Sph(1, [0, 1.558, .070], hole, 0, [.040, .016, .034]);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .19, x = Math.sin(a) * .045, z = .078 + Math.cos(a) * .033; b.geo(new THREE.BoxGeometry(.0085, .017, .008), 'head', '#e8dcc0', 0, T(x, 1.571, z, 0, a, 0)); b.geo(new THREE.BoxGeometry(.0078, .014, .008), 'head', '#d8cbb0', 0, T(x * .93, 1.543, z - .004, 0, a, 0)); }
    Sph(1, [0, 1.520, .098], bone_, 0, [.028, .014, .018]);
    // cracks that burn through the bone
    bolt(b, 'head', ember, [[.020, 1.762, .074], [.034, 1.732, .096], [.022, 1.708, .106], [.040, 1.678, .112]], .0042);
    bolt(b, 'head', ember, [[-.064, 1.732, .060], [-.072, 1.700, .078], [-.060, 1.678, .096]], .0034);
    // the hat: a broad brim, bent down fore and aft, a low round crown, a band of chain
    const tilt = -.10, H = V(0, 1.742, -.012), put = (x, y, z) => V(H.x + x, H.y + y * Math.cos(tilt) - z * Math.sin(tilt), H.z + z * Math.cos(tilt) + y * Math.sin(tilt));
    for (const [f, col] of [[0, coat], [1, coat2]]) { const n = 56, L = 6, Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, S = Math.sin(a), C = Math.cos(a), rx = lerp(.108, .205, v), rz = lerp(.118, .215, v), p = put(S * rx, (.030 * S * S - .030 * C * C) * v * v - f * .006 + (j === L ? (i % 7 === 3 ? -.006 : 0) : 0), C * rz); Q.push(p.x, p.y, p.z); } } for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), 'head', col, 5); }
    { const g = new THREE.CylinderGeometry(.088, .110, .092, 40, 4, false), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y > .04) P.setY(i, y - .022 * Math.max(0, 1 - Math.abs(x) / .04) + .006 * Math.abs(z) / .09); } g.computeVertexNormals(); const p = put(0, .046, 0); b.geo(g.toNonIndexed(), 'head', coat, 5, T(p.x, p.y, p.z, tilt, 0, 0, [1, 1, 1.08])); }
    chain(b, 'head', Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.283, p = put(Math.sin(a) * .114, .014, Math.cos(a) * .123); return [p.x, p.y, p.z]; }), iron, .0085);
  });
  const half = (name, a, col) => panel(name, { a, w: .17, y: .99, len: .56, r: .205, color: col, inner: '#3a1410', taper: .45 });
  return { id: 'john', A, b, scale: 1.035, lift: .07, sho: sx + .01, legScale: 1.45, weapon: 'johnken', face: { skin: bone_, sheet: 1, eye: { col: '#ff8a2a', dark: '#5a1800', light: '#ffe0a0' } }, cloth: [half('tailL', 148, coat), half('tailR', -148, coat)] };
};
