import { THREE, Builder, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, near, rolled, skull, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { lames, hoop, skirtPlates, sode, reach } from '../kit/l2b.js';
// 212, the clawed samurai: night-blue lacquered lamellar laced in dull red, a closed helm with a low horned crest, an iron half mask,
// a gauntlet with three blades on each hand and a dark-backed katana.
const LAC = '#1c2030', LAC2 = '#262b3e', EDGE = '#57503f', CORD = '#4e1517', CLOTH = '#16141a', IRON = '#35353f', STEEL = '#c9d2de';
WEAPONS.kurotachi = () => ({ y0: .16, y1: 1.06, geo: pieceGeo([[bladeGeo(.05, 1.06, .0200, .085, .09, .8), '#c4ccd8', 4], [bladeGeo(.06, .98, .0090, .085, .06, 2.0), '#2a2c38', 4, T(0, 0, -.006, 0, 0, 0, [1.25, 1, 1])],
  [new THREE.CylinderGeometry(.0170, .0155, .28, 8), '#141218', 0, T(0, -.09, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0170, .0036, 5, 8), CORD, 0, T(0, -.20 + i * .050, 0, Math.PI / 2 + .35)]), [new THREE.CylinderGeometry(.050, .050, .011, 4), IRON, 4, T(0, .050, 0, 0, Math.PI / 4)], [new THREE.CylinderGeometry(.020, .020, .022, 8), IRON, 4, T(0, -.232, 0)]]) });
/** three curved blades running from the back of the hand past the fingers (rest pose: arm along x, the back of the hand up) */
export function claw(b, A, plate = LAC2, edge = EDGE, steel = STEEL) {
  both((s, n) => { const h = A.J['ha' + n], B = 'ha' + n, g = (q, c, m, t) => b.geo(q, B, c, m, t);
    g(new THREE.BoxGeometry(.088, .016, .086), plate, 5, T(h.x + s * .052, h.y + .028, h.z)); g(new THREE.BoxGeometry(.020, .024, .092), edge, 4, T(h.x + s * .098, h.y + .028, h.z));
    for (let i = -1; i <= 1; i++) { const z = h.z + i * .027, L = .25 - abs(i) * .025; const P = [], I = [], N = 8;
      for (let k = 0; k <= N; k++) { const t = k / N, x = h.x + s * (.095 + L * t), y = h.y + .030 - .052 * t * t, w = .0085 * (1 - t * t) + .0006; P.push(x, y + w, z, x, y - w, z, x, y, z + .0032 * (1 - t), x, y, z - .0032 * (1 - t)); }
      for (let k = 0; k < N; k++) { const q = k * 4, r = q + 4; for (const [a, c] of [[0, 2], [2, 1], [1, 3], [3, 0]]) s > 0 ? I.push(q + a, r + a, q + c, q + c, r + a, r + c) : I.push(q + a, q + c, r + a, q + c, r + c, r + a); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); const F = G.toNonIndexed(); F.computeVertexNormals(); b.geo(F, B, steel, 4); }
  });
}
export default () => {
  const A = avatar({ ...ADULT, build: 1.25, slant: .10, browS: .30, eye: [1.02, .86], lid: .62 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b08a76';
  skull(b, A, '#16121a', skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .02 - abs(x))).push(() => .006), { color: CLOTH, mat: 0 });
  b.mesh(trousers(A, { top: .99, bot: .40, k: y => .018 + .030 * near(y, .55, .2) }), { color: CLOTH, th: .006, mat: 0 });
  b.mesh(body.clip((x, y) => min(.45 - y, y - .08))._relax(8).push(() => .008), { color: '#201c26', th: .004, mat: 0 });
  boots(b, A, { color: '#17141a', sole: '#0b090b', top: .16, off: .014, low: 1 });
  both((s, n) => { const k = J['sh' + n]; // greaves in splints, knee cop
    for (const a of [-.75, -.25, .25, .75]) b.geo(new THREE.BoxGeometry(.028, .31, .012), 'sh' + n, LAC, 5, T(k.x + Math.sin(a) * .068, .295, k.z + Math.cos(a) * .068 - .004, -.04, a)); for (const y of [.17, .42]) b.geo(new THREE.TorusGeometry(.072 - (y < .3 ? .010 : 0), .008, 5, 18), 'sh' + n, CORD, 0, T(k.x, y, k.z - .008, Math.PI / 2));
    b.geo(new THREE.SphereGeometry(.060, 14, 8, 0, 6.2832, 0, 1.5), 'sh' + n, LAC2, 4, T(k.x, k.y, k.z + .034, Math.PI / 2, 0, 0, [1, .7, 1.2])); b.geo(new THREE.ConeGeometry(.014, .055, 5), 'sh' + n, EDGE, 4, T(k.x, k.y, k.z + .085, Math.PI / 2));
    // armour sleeves: splints along the forearm
    rolled(b, 'fw' + n, wx - .225, wx - .012, J['ha' + n], s, [[0, .034], [0, .050], [.4, .054], [1, .040], [1, .030]], LAC, 18, 4);
    for (const [x, r] of [[.205, .056], [.115, .056], [.030, .046]]) rolled(b, 'fw' + n, wx - x, wx - x + .016, J['ha' + n], s, [[0, r - .006], [0, r], [1, r], [1, r - .006]], EDGE, 18, 4);
    rolled(b, 'ut' + n, lerp(J.upL.x, J.foL.x, .45), lerp(J.upL.x, J.foL.x, .92), J['ha' + n], s, [[0, .045], [0, .062], [1, .056], [1, .040]], LAC, 18, 4);
  });
  claw(b, A);
  // cuirass in laced lames, breast plate above
  lames(b, A, { y0: 1.00, y1: 1.24, n: 4, color: LAC, edge: EDGE, cord: CORD, off: .016 });
  hoop(b, A, 1.236, 1.385, { off: .030, color: LAC2, th: .012, wide: .185 }); hoop(b, A, 1.375, 1.392, { off: .038, color: EDGE, th: .008, wide: .185, m: 1 });
  { const z = reach(A, 0, 1.31) + .040; b.geo(new THREE.TorusGeometry(.036, .007, 6, 24), 'chest', CORD, 5, T(0, 1.31, z)); for (const a of [0, 2.09, 4.19]) b.geo(new THREE.ConeGeometry(.010, .040, 4), 'chest', EDGE, 4, T(Math.sin(a) * .018, 1.31 + Math.cos(a) * .018, z, 0, 0, -a)); }
  for (const s of [-1, 1]) b.strip(Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = 1.37 + .10 * Math.sin(t * Math.PI), z = lerp(reach(A, s * .09, 1.37) + .036, reach(A, s * .09, 1.37, true) - .034, t); return [[s * .07, y, z], [s * .115, y - .006, z]]; }), 'chest', CORD, 5, .006);
  b.mesh(waist(A, .955, 1.015, .052), { color: CORD, th: .012, mat: 0 });
  b.geo(new THREE.TorusKnotGeometry(.022, .007, 40, 6, 2, 3), 'hips', CORD, 0, T(.02, .985, reach(A, 0, .985) + .066));
  skirtPlates(b, { n: 7, rows: 4, top: .965, len: .36, r0: .185, r1: .255, color: LAC, edge: EDGE, cord: CORD, a0: 6.2832 / 14 });
  sode(b, A, { color: LAC, edge: EDGE, cord: CORD, rows: 4, w: .15 });
  // the helm: a lacquered bowl with ridges, a turned-up rim, three rows of neck guard, a forked crest, and the iron half mask
  hairFit(b, A.fm.k, () => {
    const cy = 1.688, H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    H(new THREE.SphereGeometry(.146, 26, 14, 0, 6.2832, 0, 1.36), LAC2, 5, 0, cy, -.006, -.10, 0, 0, [1, 1.02, 1.08]);
    for (let i = 0; i < 9; i++) H(new THREE.TorusGeometry(.147, .0045, 4, 30, 2.7), EDGE, 4, 0, cy, -.006, 0, i / 9 * Math.PI, .22);
    H(new THREE.SphereGeometry(.020, 10, 8), EDGE, 4, 0, cy + .148, -.014);
    H(new THREE.TorusGeometry(.150, .010, 6, 34), EDGE, 4, 0, cy + .030, -.004, Math.PI / 2 - .10, 0, 0, [1, 1.08, 1]);
    for (let i = 0; i < 4; i++) H(new THREE.CylinderGeometry(.152 + i * .028, .170 + i * .030, .034, 30, 1, true, Math.PI * .46, Math.PI * 1.08), i % 2 ? LAC2 : LAC, 5, 0, cy - .012 - i * .036, -.010 - i * .004);
    for (let i = 0; i < 4; i++) H(new THREE.TorusGeometry(.170 + i * .030, .004, 4, 40, Math.PI * 1.08), CORD, 0, 0, cy - .030 - i * .036, -.010 - i * .004, Math.PI / 2, 0, Math.PI * .96);
    for (const s of [-1, 1]) {
      H(new THREE.BoxGeometry(.012, .070, .055), LAC, 5, s * .148, cy + .030, .072, 0, s * .55, -s * .30);
      b.lock({ path: [V(s * .020, cy + .085, .140), V(s * .085, cy + .140, .150), V(s * .135, cy + .215, .120), V(s * .140, cy + .300, .075)], w: .022, th: .5, color: '#8a8890', tip: '#dfe4ee', c: [0, cy, 0], mat: 4, seg: 14, belly: .12, root: 1, puff: 0, sharp: .8, ridge: .2 });
    }
    H(new THREE.CylinderGeometry(.026, .026, .014, 18), CORD, 4, 0, cy + .075, .150, Math.PI / 2 - .25);
    // the mask: over nose, mouth and chin, a fanged grille
    H(new THREE.CylinderGeometry(.140, .082, .100, 24, 2, true, -1.6, 3.2), IRON, 5, 0, 1.552, .012, 0, 0, 0, [1, 1, 1.04]); H(new THREE.TorusGeometry(.139, .006, 5, 30, 3.0), EDGE, 4, 0, 1.602, .012, Math.PI / 2, 0, Math.PI / 2 - 1.5, [1, 1.04, 1]);
    H(new THREE.ConeGeometry(.016, .056, 4), IRON, 4, 0, 1.584, .160, -.25);
    for (const s of [-1, 1]) { H(new THREE.BoxGeometry(.062, .008, .008), EDGE, 4, s * .040, 1.566, .148, 0, s * .30, s * .18); H(new THREE.ConeGeometry(.0065, .022, 4), '#d8d2c0', 5, s * .022, 1.538, .136, Math.PI); H(new THREE.ConeGeometry(.0055, .017, 4), '#d8d2c0', 5, s * .040, 1.532, .130); }
    H(new THREE.BoxGeometry(.070, .006, .010), '#120e12', 0, 0, 1.544, .136);
    H(new THREE.CylinderGeometry(.078, .104, .070, 20, 1, true, -1.7, 3.4), LAC2, 5, 0, 1.480, .030, .18);
  });
  return { id: 'garras', A, b, scale: 1.03, lift: .045, sho: sx + .02, weapon: 'kurotachi', face: { skin, blush: '#9a6a5a', lash: '#100a0a', brow: '#141014', eye: { col: '#c84a2a', dark: '#4a1208', light: '#ffc090' }, iris: .72, sheet: 1, mouthW: 30, bags: 1 }, cloth: [] };
};
