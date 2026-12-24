// Traje Original, one for each hero. Mikhail: old Japanese clothes, a white haori over a dark jacket open down the middle, wide
// trousers bound into white leg wraps, and the kanji for wind on his back. Shinkai: a white shirt hanging open over a long black
// turtleneck, black trousers, yellow straps. Thomas: royal clothes in black, a tunic edged in old gold under a pointed overcoat.
import { clear, write, THREE } from './lib.mjs';
import { kit } from './xmas.mjs';
import { face, patch, stroke, sleeve, mouth, hang, shoes, stud, lerp, clamp, smooth } from './tailoring.mjs';

const { PI, sin, cos, min, max, abs, hypot } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** a ring of cloth round the trunk, `e` over the body */
const belt = (K, piece, y0, y1, e, color, mat = 5, half = PI) => K.pc(piece).mesh(K.sheet(96, 3, (u, v) => K.ring(lerp(-half, half, u), lerp(y0, y1, v), e), () => ({ hips: 1 }), q => [0, q[1], 0], half === PI), { color, mat, th: .004, inner: color });
/** the furthest front of the body near (x, y) */
const chestZ = (B, x, y) => { let z = .05; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3] - x) < .03 && abs(B.P[i * 3 + 1] - y) < .025) z = max(z, B.P[i * 3 + 2]); return z; };
/** a skirt panel between the angles a0(v) and a1(v), degrees from the front, on side s */
function panel(K, piece, s, { top = 1.04, hem, a0, a1, grow, color, inner, lift = 0, v0 = 0, v1 = 1, nu = 30, nv = 18 }) {
  const at = (a, y) => { const q = K.ring(a * PI / 180, max(y, .90), .020 + grow(y) + lift); return [q[0], y, q[2]]; };
  K.pc(piece).mesh(K.sheet(nu, nv, (u, v) => { const t = lerp(v0, v1, v), a = lerp(a0(t), a1(t), u); return at(s * a, lerp(top, hem(a), t)); }, hang(s), q => [0, q[1], 0]), { color, mat: 0, th: .004, inner });
  return at;
}

/* ---------- Mikhail: haori and hakama ---------- */
async function swordsman(K) {
  const { H, A, J, B, fine, find, neck, pc, shell, tube, legRing, flesh } = K, wx = A.wx, sx = A.sx, ex = A.ex, ny = A.ny;
  const HAORI = '#e6e2d8', LINE = '#bdb8ac', NIGHT = '#17241f', NIGHT2 = '#0f1815', WRAP = '#dcd8cc', ZORI = '#1f4a38', INK = '#121114', BRASS = '#a8864a';
  flesh(false);
  pc('skin').mesh(B.clip((x, y) => min(abs(x) - (ex - .03), y - 1.2)), { color: H.look.skin, mat: 1 });
  // the chest the jacket leaves bare
  const vee = y => .010 + .066 * smooth(1.07, 1.42, y);
  pc('skin').mesh(B.clip((x, y, z) => min(vee(y) + .03 - abs(x), y - 1.04, ny - y, z)), { color: H.look.skin, mat: 1 });
  shell('jacket', (x, y, z) => min(y - .985, sx + .03 - abs(x), -neck(x, y, z) + .004, z > 0 ? abs(x) - vee(y) : 1), NIGHT, { off: .011, relax: 8, inner: NIGHT2, from: fine });
  pc('jacket').mesh(K.sheet(48, 4, (u, v) => { const a = lerp(42, 318, u) * PI / 180, r = lerp(.084, .072, v); return [sin(a) * r, lerp(ny - .030, ny + .030 + .012 * max(0, -cos(a)), v), J.neck.z + cos(a) * r]; }, (x, y) => y > ny ? { chest: .5, neck: .5 } : { chest: 1 }, q => [0, q[1], J.neck.z]), { color: NIGHT, mat: 0, th: .005, inner: NIGHT2 });
  // hakama: wide, gathered into the wraps below the knee
  const legs = B.clip((x, y) => min(y - .365, 1.02 - y, .30 - abs(x)))._relax(16);
  pc('hakama').mesh(clear(legs.push((x, y, z, i, nx) => .012 + .056 * smooth(.95, .68, y) * smooth(.36, .47, y) * (nx * Math.sign(x) < -.3 ? .25 : 1) + .004 * sin(Math.atan2(z, abs(x) - .09) * 9) * smooth(.95, .75, y)), find, .01), { color: NIGHT, mat: 0, th: .004, inner: NIGHT2 });
  // leg wraps, the tabi and the sandals
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = { ['sh' + n]: 1 };
    pc('wraps').mesh(clear(B.clip((x, y) => min(.385 - y, y - .085, s * x, .25 - s * x))._relax(10).push(() => .015), find, .013), { color: WRAP, mat: 0, th: .004, inner: WRAP });
    for (const [y, t] of [[.355, .014], [.300, -.016], [.245, .016], [.190, -.014], [.130, .012]]) tube('wraps', legRing(s, y, .017).map(([x, y_, z]) => [x, y_ + t * s * (x - s * .09) / .06, z]), .0035, LINE, w, { closed: true, n: 40 });
    tube('wraps', legRing(s, .385, .022), .008, WRAP, w, { closed: true });
    pc('tabi').mesh(H.shoes.clip((x, y) => min(s * x, .15 - y)).push(() => .006), { color: WRAP, mat: 0 });
    pc('zori').mesh(H.shoes.clip((x, y) => min(s * x, .046 - y)).push(() => .017), { color: ZORI, mat: 5 });
    const foot = H.shoes.clip((x, y) => min(s * x, .2 - y)), Z = Array.from({ length: foot.n }, (_, i) => foot.P[i * 3 + 2]), toe = max(...Z), fx = s * (abs(J['ft' + n].x) + .010), top = z => { let y = .06; for (let i = 0; i < foot.n; i++) if (abs(foot.P[i * 3] - fx) < .03 && abs(foot.P[i * 3 + 2] - z) < .02) y = max(y, foot.P[i * 3 + 1]); return y + .012; };
    for (const side of [1, -1]) tube('zori', [[fx, top(toe - .045), toe - .045], [fx + side * .028, top(toe - .09) - .004, toe - .09], [fx + side * .056, .050, toe - .13]], .008, ZORI, { ['ft' + n]: .5, ['to' + n]: .5 }, { n: 16, mat: 5 });
  }
  // the white belt, with its row of rings
  belt(K, 'belt', 1.000, 1.052, .021, '#ece9e2', 5, PI * .56);
  for (let a = -90; a <= 90; a += 30) { const q = K.ring(a * PI / 180, 1.026, .026); pc('belt').geo(new THREE.TorusGeometry(.0075, .0028, 6, 12).rotateY(a * PI / 180).translate(...q), 'hips', '#8d8a86', 4); }
  { const z = K.ring(0, 1.026, .028)[2]; pc('belt').geo(new THREE.BoxGeometry(.052, .046, .012).translate(0, 1.026, z), 'hips', '#d8d5cc', 4); pc('belt').geo(new THREE.BoxGeometry(.028, .024, .015).translate(0, 1.026, z + .001), 'hips', BRASS, 4); }
  /* ---- the haori, open in front ---- */
  const open = y => .083 + .012 * smooth(1.35, 1.05, y);
  const body = (x, y, z) => min(y - 1.015, sx + .025 - abs(x), -neck(x, y, z) + .006, z > -.02 ? abs(x) - open(y) : 1);
  const cloth = clear(fine.clip(body)._relax(22).push(() => .030), find, .026);
  pc('haori').mesh(cloth, { color: HAORI, mat: 0, th: .004, inner: LINE });
  const hem = () => .735;
  for (const s of [1, -1]) {
    const at = panel(K, 'haori', s, { top: 1.045, hem, a0: v => 36 + 8 * v, a1: () => 180, grow: y => -.004 + .048 * smooth(1.04, .74, y), color: HAORI, inner: LINE });
    // the band down each front edge
    tube('haori', Array.from({ length: 12 }, (_, i) => { const y = lerp(1.40, 1.04, i / 11), x = s * (open(y) + .008); return [x, y, chestZ(B, x, y) + .033]; }), .011, '#d4d0c5', (x, y, z) => K.wAt(x, y, z), { n: 40 });
    tube('haori', Array.from({ length: 9 }, (_, i) => { const v = i / 8; return at(s * (36 + 8 * v), lerp(1.045, .737, v)); }), .011, '#d4d0c5', hang(s), { n: 32 });
    sleeve(K, 'haori', s, sx - .020, ex + .045, .068, .098, .045, HAORI, LINE);
  }
  /* ---- the kanji for wind, brushed on his back. u to the reader's right, v up, in a square of side S ---- */
  const on = face(cloth, -1), S = .255, cy = 1.215, P = l => l.map(([u, v]) => [-u * S, cy + v * S]);
  const ink = (pts, a, b = a) => pc('haori').mesh(stroke(on, -1, P(pts), t => S * lerp(a, b, t)), { color: INK, mat: 0 });
  ink([[-.25, .40], [-.25, .12], [-.30, -.14], [-.45, -.40]], .046, .014);
  ink([[-.25, .37], [0, .39], [.24, .42]], .032, .040);
  ink([[.22, .41], [.22, .12], [.24, -.14], [.31, -.33], [.42, -.40], [.47, -.36]], .042, .046); ink([[.45, -.39], [.475, -.24]], .030, .006);
  ink([[.13, .28], [.01, .23], [-.13, .20]], .040, .012);
  ink([[-.15, .11], [-.13, -.09]], .030); ink([[-.14, .09], [.02, .10], [.14, .11]], .025); ink([[.135, .11], [.115, -.09]], .030); ink([[-.13, -.065], [.12, -.055]], .024);
  ink([[0, .19], [0, -.28]], .033);
  ink([[-.18, -.32], [-.03, -.29], [.13, -.22]], .038, .012); ink([[.08, -.17], [.13, -.25], [.17, -.34]], .012, .042);
  return {};
}

/* ---------- Shinkai: the white shirt over black ---------- */
async function student(K) {
  const { H, A, J, B, fine, find, neck, pc, shell, tube, cuffRing, legRing, flesh, wAt } = K, wx = A.wx, sx = A.sx, ex = A.ex, ny = A.ny;
  const BLACK = '#141318', DEEP = '#0c0b0f', TROUSER = '#1b1a1f', WHITE = '#e9e7e4', SHADE = '#b9b5bf', YELLOW = '#d9a521';
  flesh(true);
  shell('turtleneck', (x, y, z) => min(y - .985, wx - .018 - abs(x), -neck(x, y, z) + .006), BLACK, { off: .0075, relax: 8, inner: DEEP });
  pc('turtleneck').mesh(K.sheet(48, 6, (u, v) => { const a = u * 2 * PI - PI, r = lerp(.074, .060, smooth(0, .7, v)) + .002 * sin(v * PI * 3); return [sin(a) * r, lerp(ny - .034, ny + .048 + .008 * max(0, -cos(a)) - .012 * max(0, cos(a)), v), J.neck.z + cos(a) * r]; }, (x, y) => y > ny + .012 ? { chest: .25, neck: .75 } : { chest: .7, neck: .3 }, q => [0, q[1], J.neck.z], true), { color: BLACK, mat: 0, th: .004, inner: DEEP });
  shell('trousers', (x, y) => min(y - .12, 1.02 - y, .30 - abs(x)), TROUSER, { off: .012, relax: 14 });
  shoes(K, '#19181c', '#0e0d10', .17);
  belt(K, 'belt', 1.000, 1.040, .018, '#2a2830');
  /* ---- the shirt, hanging open ---- */
  const open = y => .056 + .022 * smooth(1.34, 1.45, y) + .006 * smooth(1.15, 1.0, y);
  const body = (x, y, z) => min(y - 1.02, sx + .025 - abs(x), -neck(x, y, z) + .006, z > -.02 ? abs(x) - open(y) : 1);
  pc('shirt').mesh(clear(fine.clip(body)._relax(16).push(() => .019), find, .016), { color: WHITE, mat: 0, th: .004, inner: SHADE });
  for (const s of [1, -1]) {
    const at = panel(K, 'shirt', s, { top: 1.045, hem: () => .865, a0: () => 24, a1: () => 180, grow: y => -.008 + .022 * smooth(1.02, .86, y), color: WHITE, inner: SHADE, nv: 10 });
    tube('shirt', Array.from({ length: 24 }, (_, i) => at(s * lerp(24, 180, i / 23), .867)), .0035, SHADE, hang(s), { n: 48 });
    // the front placket, with its buttons
    tube('shirt', Array.from({ length: 12 }, (_, i) => { const y = lerp(1.41, 1.04, i / 11), x = s * (open(y) + .006); return [x, y, chestZ(B, x, y) + .020]; }), .0055, '#d9d6d6', wAt, { n: 40 });
    // sleeves to the elbow, rolled into a thick cuff
    sleeve(K, 'shirt', s, sx - .020, ex - .035, .062, .058, .006, WHITE, SHADE, .002);
    for (const [x, r, c] of [[ex - .050, .063, WHITE], [ex - .026, .062, '#dbd8d8']]) tube('shirt', mouth(K, s, x, r, .004), .0105, c, wAt(...K.arm(s, x)), { closed: true });
    // the points of the collar, folded out
    const c = [[.052, ny - .004, .070], [.096, ny - .030, .062], [.078, ny - .082, chestZ(B, .078, ny - .082) + .030], [.050, ny - .040, chestZ(B, .050, ny - .040) + .026]].map(([x, y, z]) => [s * x, y, z]);
    pc('collar').mesh(K.sheet(4, 4, (u, v) => { const p = q => V(...c[q]); return p(0).lerp(p(1), u).lerp(p(3).lerp(p(2), u), v).toArray(); }, () => ({ chest: 1 }), q => [q[0] * .5, q[1] - .05, 0]), { color: WHITE, mat: 0, th: .005, inner: SHADE });
  }
  tube('collar', Array.from({ length: 15 }, (_, i) => { const a = lerp(48, 312, i / 14) * PI / 180; return [sin(a) * .078, ny + .002 + .012 * max(0, -cos(a)), J.neck.z + cos(a) * .074]; }), .012, WHITE, { chest: .7, neck: .3 }, { n: 56 });
  /* ---- yellow: the straps loose at his hips and the band on his right hand ---- */
  for (const s of [1, -1]) {
    const a = s * .95, q = (y, e) => K.ring(a, max(y, .92), e);
    const fall = [[1.022, .030], [.96, .046], [.89, .066], [.83, .070]].map(([y, e]) => { const p = q(y, e); return [p[0], y, p[2]]; });
    const C = new THREE.CatmullRomCurve3(fall.map(p => V(...p)));
    pc('straps').mesh(K.sheet(3, 16, (u, v) => { const p = C.getPointAt(v), k = (u - .5) * .030; return [p.x + cos(a) * k, p.y, p.z - sin(a) * k]; }, hang(s), p => [0, p[1], 0]), { color: YELLOW, mat: 5, th: .004, inner: '#8a6a16' });
    pc('straps').geo(new THREE.TorusGeometry(.017, .0045, 6, 4).rotateZ(PI / 4).rotateY(a).translate(...fall[3].map((v, i) => i === 1 ? v - .012 : v)), hang(s)(fall[3][0], .83), '#8d8a86', 4);
    { const p = q(1.02, .033); pc('straps').geo(new THREE.BoxGeometry(.044, .030, .012).rotateY(a).translate(...p), 'hips', YELLOW, 5); }
  }
  const w = { fwR: .35, haR: .65 };
  pc('bands').mesh(clear(B.clip((x, y) => min(-x - (wx - .045), wx + .040 + x, y - 1.2)).push(() => .0095), find, .0085), { color: YELLOW, mat: 0, th: .002, inner: YELLOW });
  for (const [x, r] of [[wx - .040, .036], [wx - .020, .035], [wx + .002, .036]]) tube('bands', cuffRing(-1, x, .011), .0038, '#a87c14', w, { closed: true });
  return {};
}

/* ---------- Thomas: royal black ---------- */
async function royal(K) {
  const { H, A, J, B, fine, find, neck, pc, shell, tube, cuffRing, legRing, flesh, wAt } = K, wx = A.wx, sx = A.sx, ex = A.ex, ny = A.ny;
  const BLACK = '#17161c', DEEP = '#0d0c11', COAT = '#232229', LINING = '#111014', GOLD = '#b8934a', DULL = '#7d6638', TROUSER = '#1a191e', STEEL = '#57545f';
  flesh(true);
  shell('trousers', (x, y) => min(y - .25, 1.02 - y, .30 - abs(x)), TROUSER, { off: .009, relax: 12 });
  /* ---- the tunic ---- */
  shell('tunic', (x, y, z) => min(y - .985, wx - .030 - abs(x), -neck(x, y, z) + .006), BLACK, { off: .010, relax: 10, inner: DEEP });
  const trim = (pts, r, w, o) => tube('trim', pts, r, GOLD, w, { mat: 4, ...o });
  for (const s of [1, -1]) {
    const at = panel(K, 'tunic', s, { top: 1.04, hem: () => .775, a0: () => 1, a1: () => 180, grow: y => .006 + .028 * smooth(1.02, .78, y), color: BLACK, inner: DEEP, nv: 14 });
    trim(Array.from({ length: 30 }, (_, i) => at(s * lerp(2, 180, i / 29), .790)), .0050, hang(s), { n: 90 });
    trim(Array.from({ length: 30 }, (_, i) => at(s * lerp(2, 180, i / 29), .826)), .0030, hang(s), { n: 90 });
    trim(Array.from({ length: 10 }, (_, i) => at(s * 3.5, lerp(1.04, .79, i / 9))), .0046, hang(s), { n: 30 });
    // embroidery: small diamonds between the two lines of the hem
    for (let a = 10; a < 178; a += 12) pc('trim').geo(new THREE.OctahedronGeometry(.0085).scale(1, 1.3, .5).rotateY(s * a * PI / 180).translate(...at(s * a, .808)), hang(s)(s * .1, .808), DULL, 4);
    // and down the breast
    trim(Array.from({ length: 12 }, (_, i) => { const y = lerp(1.42, 1.04, i / 11); return [s * .022, y, chestZ(B, s * .022, y) + .014]; }), .0046, wAt, { n: 40 });
  }
  for (let y = 1.08; y < 1.41; y += .052) pc('trim').geo(new THREE.OctahedronGeometry(.010).scale(1, 1.4, .5).translate(0, y, chestZ(B, 0, y) + .014), { [y > 1.2 ? 'chest' : 'mid']: 1 }, GOLD, 4);
  // the standing collar
  const collarAt = (a, v) => { const r = lerp(.080, .066, v); return [sin(a) * r, lerp(ny - .030, ny + .040 + .012 * max(0, -cos(a)), v), J.neck.z + cos(a) * r]; };
  const collarW = (x, y) => y > ny + .01 ? { chest: .35, neck: .65 } : { chest: .8, neck: .2 };
  pc('collar').mesh(K.sheet(48, 5, (u, v) => collarAt(lerp(14, 346, u) * PI / 180, v), collarW, q => [0, q[1], J.neck.z]), { color: BLACK, mat: 0, th: .005, inner: DEEP });
  for (const v of [.08, 1]) trim(Array.from({ length: 24 }, (_, i) => collarAt(lerp(14, 346, i / 23) * PI / 180, v).map((q, k) => k === 0 ? q * 1.03 : q)), .0040, collarW(0, ny + (v > .5 ? .04 : -.02)), { n: 72 });
  // deep cuffs
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = { ['fo' + n]: .2, ['fw' + n]: .8 };
    shell('cuffs', (x, y) => min(s * x - (wx - .115), wx - .028 - s * x, y - 1.2), DEEP, { off: .017, relax: 6, th: .005, inner: DEEP });
    for (const [x, r] of [[wx - .110, .0048], [wx - .090, .0028], [wx - .034, .0048]]) tube('trim', cuffRing(s, x, .018), r, GOLD, w, { closed: true, mat: 4 });
    for (const p of cuffRing(s, wx - .062, .021).filter((_, i) => i % 4 === 0)) stud(K, 'trim', p, .0058, DULL, w);
  }
  /* ---- belt and the great oval buckle ---- */
  belt(K, 'belt', 1.000, 1.055, .024, '#231a16');
  { const z = K.ring(0, 1.028, .030)[2]; pc('belt').geo(new THREE.CylinderGeometry(.040, .040, .010, 28).rotateX(PI / 2).scale(1.25, .92, 1).translate(0, 1.028, z), 'hips', GOLD, 4); pc('belt').geo(new THREE.CylinderGeometry(.028, .028, .014, 28).rotateX(PI / 2).scale(1.25, .92, 1).translate(0, 1.028, z + .001), 'hips', DULL, 4); pc('belt').geo(new THREE.OctahedronGeometry(.016).scale(1, 1, .5).translate(0, 1.028, z + .011), 'hips', GOLD, 4); }
  /* ---- the overcoat, open, its hem cut in points ---- */
  const open = y => .112 + .010 * smooth(1.30, 1.05, y);
  const body = (x, y, z) => min(y - 1.015, sx + .028 - abs(x), -neck(x, y, z) + .006, z > -.02 ? abs(x) - open(y) : 1);
  pc('coat').mesh(clear(fine.clip(body)._relax(20).push(() => .030), find, .026), { color: COAT, mat: 0, th: .004, inner: LINING });
  const hem = a => .775 + .085 * abs(((a / 45) % 1) - .5) * 2;
  const edge = (pts, w, o) => tube('coat', pts, .0048, STEEL, w, { mat: 4, ...o });
  for (const s of [1, -1]) {
    const at = panel(K, 'coat', s, { top: 1.045, hem, a0: v => 50 + 8 * v, a1: () => 180, grow: y => .016 + .048 * smooth(1.02, .78, y), color: COAT, inner: LINING, nu: 48 });
    edge(Array.from({ length: 49 }, (_, i) => { const a = lerp(58, 180, i / 48); return at(s * a, hem(a) + .004); }), hang(s), { n: 120 });
    edge(Array.from({ length: 9 }, (_, i) => { const v = i / 8, a = 50 + 8 * v; return at(s * a, lerp(1.045, hem(a), v)); }), hang(s), { n: 30 });
    edge(Array.from({ length: 12 }, (_, i) => { const y = lerp(1.40, 1.04, i / 11), x = s * (open(y) + .004); return [x, y, chestZ(B, x, y) + .033]; }), wAt, { n: 40 });
    sleeve(K, 'coat', s, sx - .025, wx - .130, .076, .064, .012, COAT, LINING, .002);
    for (const x of [wx - .134, wx - .165]) tube('coat', mouth(K, s, x, .066, .010), .0055, STEEL, wAt(...K.arm(s, x)), { closed: true, mat: 4 });
  }
  // the chain that holds the coat across the chest
  for (const s of [1, -1]) stud(K, 'clasps', [s * .108, 1.37, chestZ(B, s * .108, 1.37) + .042], .014, GOLD, { chest: 1 });
  tube('clasps', [-.108, -.055, 0, .055, .108].map(x => [x, 1.37 - .045 * (1 - (x / .108) ** 2), chestZ(B, x, 1.345) + .030]), .0038, GOLD, { chest: 1 }, { mat: 4, n: 40 });
  /* ---- tall boots with a turned cuff ---- */
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', w = { ['sh' + n]: 1 };
    pc('boots').mesh(clear(B.clip((x, y) => min(.45 - y, y - .09, s * x, .25 - s * x))._relax(10).push(() => .017), find, .015), { color: DEEP, mat: 5, th: .004, inner: DEEP });
    pc('boots').mesh(clear(B.clip((x, y) => min(.475 - y, y - .405, s * x, .25 - s * x))._relax(8).push(() => .027), find, .025), { color: BLACK, mat: 5, th: .006, inner: DEEP });
    tube('boots', legRing(s, .408, .030), .0040, DULL, w, { closed: true, mat: 4 });
  }
  shoes(K, DEEP, '#08070a', .16);
  return {};
}

const SUIT = { mikhail: swordsman, shinkai: student, thomas: royal };
export async function original(H) { const K = await kit(H), extras = await SUIT[H.id](K); await write(H, 'original', K.p, [], extras); }
