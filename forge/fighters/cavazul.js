import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, rolled, skull, pieceGeo, bladeGeo, WEAPONS } from '../kit/tailor.js';
import { sheet } from '../kit/l1.js';
import { lames, hoop, skirtPlates, reach, shaft } from '../kit/l2b.js';
// 221, the knight in blue armour, a Yaksha who guards the golden hall of Tyr: full plate the colour of deep water edged in gold, a closed crested helm
// with a narrow slit, a blue amulet on the breast, a long winged lance. His shield is a piece of its own (src/characters/l2b/parts.js).
const BLUE = '#1f4478', BLUE2 = '#142c52', AZURE = '#3a74b8', GOLD = '#b59a52', UNDER = '#12141e', STEEL = '#cfdaea';
WEAPONS.azurelance = () => { const plate = (pts, d = .014) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: .004, bevelSize: .007, bevelOffset: -.007, bevelSegments: 1 }).translate(0, 0, -d / 2); g.deleteAttribute('uv'); return g.rotateY(-Math.PI / 2); };
  return { y0: .80, y1: 1.56, geo: pieceGeo([...shaft('#1a2a48', GOLD, [-.70, 1.00]), [new THREE.CylinderGeometry(.030, .020, .10, 8), GOLD, 4, T(0, 1.02, 0)],
    [plate([[-.026, 1.06], [-.050, 1.16], [-.024, 1.46], [0, 1.60], [.024, 1.46], [.050, 1.16], [.026, 1.06]]), STEEL, 4], [plate([[-.006, 1.08], [-.006, 1.44], [0, 1.52], [.006, 1.44], [.006, 1.08]], .022), '#6fd4ff', 7],
    ...[1, -1].map(s => [plate([[s * .022, 1.05], [s * .090, 1.04], [s * .150, 1.13], [s * .092, 1.10], [s * .050, 1.12], [s * .024, 1.09]]), GOLD, 4]), [new THREE.OctahedronGeometry(.022), '#6fd4ff', 7, T(0, 1.02, .030)],
    [new THREE.ConeGeometry(.020, .13, 6), STEEL, 4, T(0, -.76, 0, Math.PI)]]) }; };
export default () => {
  const A = avatar({ ...ADULT, build: 1.35, headK: .92, wide: .070 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  skull(b, A, '#0a0c14', '#1a1c28');
  b.mesh(body.clip((x, y) => min(y - .10, ny + .020 - y, wx + .07 - abs(x))).push(() => .006), { color: UNDER, mat: 0 });
  boots(b, A, { color: BLUE2, sole: '#0a0a12', top: .30, off: .024 });
  lames(b, A, { y0: 1.02, y1: 1.19, n: 3, color: BLUE2, edge: GOLD, off: .018 });
  hoop(b, A, 1.185, 1.405, { off: .036, color: BLUE, mat: 5, th: .014, wide: .20 }); hoop(b, A, 1.396, 1.414, { off: .044, color: GOLD, mat: 4, wide: .20, m: 1 }); hoop(b, A, 1.182, 1.198, { off: .044, color: GOLD, mat: 4, wide: .20, m: 1, dip: .04 });
  b.strip(Array.from({ length: 7 }, (_, i) => { const y = lerp(1.215, 1.40, i / 6), z = reach(A, 0, y) + .048; return [[-.008, y, z], [.008, y, z]]; }), 'chest', GOLD, 4, .006);
  hoop(b, A, 1.40, 1.462, { off: .014, color: BLUE2, mat: 5, wide: .10 });
  // the amulet: a blue stone in a gold ring, hung from two chains
  { const y = 1.325, z = reach(A, 0, y) + .062; b.geo(new THREE.CylinderGeometry(.038, .038, .012, 22), 'chest', GOLD, 4, T(0, y, z, Math.PI / 2)); b.geo(new THREE.OctahedronGeometry(.026), 'chest', '#7fe0ff', 7, T(0, y, z + .012, 0, 0, 0, [.85, 1.15, .5])); b.geo(new THREE.TorusGeometry(.040, .006, 6, 24), 'chest', GOLD, 4, T(0, y, z + .006));
    for (const s of [-1, 1]) for (let i = 1; i <= 7; i++) { const t = i / 7; b.geo(new THREE.TorusGeometry(.0085, .0024, 5, 9), 'chest', GOLD, 4, T(s * (.03 + .07 * t), y + .025 + .115 * t, z - .012 - .02 * t * t, 0, i % 2 ? 1.2 : 0, s * -.6)); } }
  both((s, n) => { const u = J['up' + n], h = J['ha' + n], k = J['sh' + n], t = J['th' + n], e = J['fo' + n];
    for (let i = 0; i < 3; i++) { const q = .108 - i * .012, x = u.x + s * (.016 + i * .046), y = u.y + .032 - i * .014, a = -s * (.36 + i * .18);
      b.geo(new THREE.SphereGeometry(q, 22, 9, 0, Math.PI * 2, 0, Math.PI * .47), 'up' + n, i ? BLUE : AZURE, 5, T(x, y, u.z, 0, 0, a, [1, .82, 1.12])); b.geo(new THREE.TorusGeometry(q * .985, .0065, 5, 28), 'up' + n, GOLD, 4, T(x + s * .004, y + .010, u.z, Math.PI / 2, a, 0, [1, 1.10, 1])); }
    rolled(b, 'ut' + n, lerp(u.x * s, e.x * s, .42), lerp(u.x * s, e.x * s, .90), h, s, [[0, .050], [0, .070], [1, .060], [1, .042]], BLUE, 22, 4);
    b.geo(new THREE.SphereGeometry(.054, 14, 9), 'fo' + n, AZURE, 5, T(e.x, e.y, e.z - .006)); b.geo(new THREE.ConeGeometry(.018, .07, 5), 'fo' + n, GOLD, 4, T(e.x, e.y, e.z - .075, -Math.PI / 2));
    rolled(b, 'fw' + n, wx - .225, wx - .010, h, s, [[0, .040], [0, .060], [.3, .064], [1, .044], [1, .032]], BLUE, 22, 4); for (const x of [.228, .022]) rolled(b, 'fw' + n, wx - x, wx - x + .013, h, s, [[0, .040], [0, .068 - (.23 - x) * .09], [1, .068 - (.23 - x) * .09], [1, .040]], GOLD, 22, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .012), y - 1.2)).push(() => .008), { color: BLUE2, th: .004, mat: 5 });
    // legs: cuisses, winged knee cops, greaves
    b.geo(new THREE.CylinderGeometry(.100, .076, .30, 18, 1, true, -2.3, 4.6), 'th' + n, BLUE, 5, T(t.x + s * .006, .725, t.z + .012, -.03));
    b.geo(new THREE.SphereGeometry(.070, 16, 9, 0, 6.2832, 0, 1.5), 'sh' + n, AZURE, 5, T(k.x, k.y, k.z + .030, Math.PI / 2, 0, 0, [1, .8, 1.25])); b.geo(new THREE.TorusGeometry(.068, .006, 5, 22), 'sh' + n, GOLD, 4, T(k.x, k.y, k.z + .030, 0, 0, 0, [1, 1.25, 1])); b.geo(new THREE.ConeGeometry(.026, .085, 4), 'sh' + n, GOLD, 4, T(k.x + s * .082, k.y + .02, k.z + .012, 0, 0, -s * 1.3, [1, 1, .35]));
    b.geo(new THREE.CylinderGeometry(.074, .056, .34, 18, 1, true), 'sh' + n, BLUE, 5, T(k.x, k.y - .22, k.z - .006)); b.geo(new THREE.BoxGeometry(.012, .32, .012), 'sh' + n, GOLD, 4, T(k.x, k.y - .22, k.z + .064, -.05)); b.geo(new THREE.TorusGeometry(.060, .008, 5, 20), 'sh' + n, GOLD, 4, T(k.x, k.y - .37, k.z - .006, Math.PI / 2));
  });
  b.mesh(waist(A, .965, 1.020, .050), { color: GOLD, th: .012, mat: 4 });
  skirtPlates(b, { n: 8, rows: 3, top: .968, len: .26, r0: .190, r1: .244, color: BLUE, edge: GOLD, a0: 6.2832 / 16, mat: 5 });
  // a narrow cloth of dark blue before and behind
  for (const [z, len, name] of [[1, .52, 0], [-1, .66, 1]]) { sheet(b, (u, v) => [(u - .5) * .13 * (1 + .35 * v), .97 - len * v - (v === 1 ? .05 * (1 - abs(u - .5) * 2) : 0), z * (.212 + .065 * v) * (z > 0 ? 1 : 1.04)], 4, 10, { color: '#17365e', inner: BLUE2, bone: (x, y) => { const k = smooth(.95, .55, y) * .5; return { hips: 1 - k, thL: k / 2, thR: k / 2 }; } }); }
  // the helm: closed, a gold brow, a slit with a cold light in it, a fan crest and two swept wings
  hairFit(b, A.fm.k, () => {
    const cy = 1.695, H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    H(new THREE.SphereGeometry(.150, 30, 16, 0, 6.2832, 0, 1.30), BLUE, 5, 0, cy, -.002, 0, 0, 0, [1, 1.08, 1.08]);
    H(new THREE.CylinderGeometry(.146, .098, .150, 28, 3, true), BLUE, 5, 0, cy - .112, .002, 0, 0, 0, [1, 1, 1.08]);
    H(new THREE.SphereGeometry(.120, 18, 12), '#05060c', 0, 0, cy - .030, .004);
    H(new THREE.TorusGeometry(.150, .010, 6, 40), GOLD, 4, 0, cy + .022, 0, Math.PI / 2, 0, 0, [1, 1.08, 1]);
    for (const s of [-1, 1]) { H(new THREE.BoxGeometry(.066, .011, .012), '#8fe8ff', 7, s * .040, cy - .006, .158, 0, s * .26, s * .14); H(new THREE.BoxGeometry(.100, .016, .020), GOLD, 4, s * .048, cy + .014, .160, 0, s * .30, s * .18);
      for (let i = 0; i < 4; i++) H(new THREE.ConeGeometry(.020, .20 - i * .030, 4), i % 2 ? GOLD : STEEL, 4, s * (.160 + i * .004), cy + .085 - i * .040, -.055 - i * .016, -1.05 - i * .16, 0, -s * .22, [.35, 1, 1.3]); }
    H(new THREE.BoxGeometry(.012, .150, .018), GOLD, 4, 0, cy - .095, .148, .18);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) H(new THREE.BoxGeometry(.007, .040, .008), '#05060c', 0, s * (.030 + i * .020), cy - .100, .140 - i * .010, .20, s * (.22 + i * .12), 0);
    for (let i = 0; i < 11; i++) { const a = lerp(-.55, 1.75, i / 10); H(new THREE.ConeGeometry(.020, .125, 4), i % 2 ? AZURE : '#5a9ad8', 5, 0, cy + Math.cos(a) * .215, -Math.sin(a) * .215, -a, 0, 0, [.35, 1, 1.4]); }
    H(new THREE.TorusGeometry(.162, .012, 6, 24, 2.3), GOLD, 4, 0, cy, -.002, -.55, -Math.PI / 2, Math.PI / 2 - 1.15);
  });
  return { id: 'cavazul', A, b, scale: 1.08, lift: .06, sho: sx + .02, weapon: 'azurelance', face: { skin: '#1a1c28', blush: '#14161f', lash: '#0a0c14', brow: '#0a0c14', eye: { col: '#2a5a8a', dark: '#0a1a30', light: '#8fd0ff' }, iris: .6 }, cloth: [] };
};
