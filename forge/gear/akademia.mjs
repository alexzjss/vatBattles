// Uniforme da Akademia, the school of the castle on the hill: a long black robe with a hood and a coloured lining, white shirt, grey
// sweater, striped tie and the school's owl on the breast. Mikhail wears it in purple, Shinkai in gold, Thomas in one of each, side by side.
import { clear, write, THREE } from './lib.mjs';
import { kit } from './xmas.mjs';
import { face, patch, sleeve, mouth, hang, shoes, stud, lerp, smooth } from './tailoring.mjs';

const { PI, sin, cos, min, max, abs } = Math;
const PURPLE = ['#5b2f94', '#3a1d66'], GOLD = ['#c99a2e', '#8a6718'];
/** [his left side, his right side], each [bright, shade] */
const HOUSE = { mikhail: [PURPLE, PURPLE], shinkai: [GOLD, GOLD], thomas: [PURPLE, GOLD] };
const ROBE = '#17161b', SWEATER = '#3d3c44', WHITE = '#e9e7e4', SHADE = '#b9b5bf', TROUSER = '#232228', PALE = '#e8e2d0', SILVER = '#c3bfb4', DARK = '#141318';

export async function akademia(H) {
  const K = await kit(H), { A, J, B, fine, find, neck, pc, shell, tube, flesh, wAt, ring, sheet } = K, wx = A.wx, sx = A.sx, ny = A.ny;
  const side = s => HOUSE[H.id][s > 0 ? 0 : 1];
  const chestZ = (x, y) => { let z = .05; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3] - x) < .03 && abs(B.P[i * 3 + 1] - y) < .025) z = max(z, B.P[i * 3 + 2]); return z; };
  flesh(true);
  /* ---- shirt, trousers, shoes ---- */
  shell('shirt', (x, y, z) => min(y - .98, wx - .022 - abs(x), -neck(x, y, z) + .006), WHITE, { off: .0075, relax: 8, inner: SHADE });
  shell('trousers', (x, y) => min(y - .12, 1.02 - y, .30 - abs(x)), TROUSER, { off: .011, relax: 14 });
  shoes(K, DARK, '#0b0a0d', .17);
  pc('belt').mesh(sheet(48, 2, (u, v) => ring(lerp(-1, 1, u), lerp(1.000, 1.040, v), .012), () => ({ hips: 1 }), q => [0, q[1], 0]), { color: DARK, mat: 5, th: .004, inner: DARK });
  /* ---- the sweater, its V edged in his colour ---- */
  const vee = y => .004 + .060 * smooth(1.18, 1.43, y);
  shell('sweater', (x, y, z) => min(y - 1.015, sx - .025 - abs(x), -neck(x, y, z) + .004, z > 0 ? abs(x) - vee(y) : 1), SWEATER, { off: .0125, relax: 10, from: fine, th: .003 });
  for (const s of [1, -1]) {
    tube('sweater', Array.from({ length: 12 }, (_, i) => { const y = lerp(1.425, 1.19, i / 11), x = s * (vee(y) + .005); return [x, y, chestZ(x, y) + .016]; }), .0055, side(s)[0], wAt, { n: 40 });
    // the points of the collar
    const c = [[.020, ny - .012, .074], [.066, ny - .018, .068], [.060, ny - .066, chestZ(.060, ny - .066) + .022], [.020, ny - .046, chestZ(.020, ny - .046) + .022]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z));
    pc('collar').mesh(sheet(4, 4, (u, v) => c[0].clone().lerp(c[1], u).lerp(c[3].clone().lerp(c[2], u), v).toArray(), () => ({ chest: 1 }), q => [q[0] * .5, q[1] - .05, 0]), { color: WHITE, mat: 0, th: .004, inner: SHADE });
  }
  pc('collar').mesh(sheet(48, 4, (u, v) => { const a = lerp(20, 340, u) * PI / 180, r = lerp(.076, .064, v); return [sin(a) * r, lerp(ny - .022, ny + .026, v), J.neck.z + cos(a) * r]; }, (x, y) => y > ny ? { chest: .4, neck: .6 } : { chest: .8, neck: .2 }, q => [0, q[1], J.neck.z]), { color: WHITE, mat: 0, th: .004, inner: SHADE });
  /* ---- the tie, striped: a band for each stripe ---- */
  const tieW = y => y > 1.40 ? .012 : lerp(.026, .012, smooth(1.16, 1.40, y)), tieZ = y => chestZ(0, y) + .0215;
  const band = (y0, y1, color, point = false) => pc('tie').mesh(sheet(4, 3, (u, v) => { const y = lerp(y0, y1, v), k = point ? 1 - v : 1, x = (u - .5) * 2 * tieW(y) * k, yy = y - (u - .5) * .018 * (point ? 1 - v : 1); return [x, yy, tieZ(y) - abs(u - .5) * .004]; }, wAt, q => [q[0], q[1], 0]), { color, mat: 5, th: .003, inner: color });
  for (let i = 0; i < 14; i++) { const y = 1.425 - i * .022; band(y, y - .022, i % 2 ? ROBE : side(i % 4 < 2 ? 1 : -1)[0]); }
  band(1.117, 1.085, side(-1)[0], true);
  { const y = 1.432; pc('tie').geo(new THREE.OctahedronGeometry(.022).scale(.9, .75, .5).translate(0, y, tieZ(y) + .002), { chest: 1 }, side(1)[1], 5); }
  /* ---- the robe ---- */
  const open = y => .048 + .034 * smooth(1.32, 1.05, y) + .030 * smooth(1.38, 1.45, y);
  const body = (x, y, z) => min(y - 1.015, sx + .028 - abs(x), -neck(x, y, z) + .008, z > -.02 ? abs(x) - open(y) : 1);
  const cloth = clear(fine.clip(body)._relax(20).push(() => .029), find, .025);
  pc('robe').mesh(cloth, { color: ROBE, mat: 0, th: .004, inner: '#0e0d11' });
  const hemY = a => .185 + .012 * sin(a * .23) * sin(a * .61);
  const at = (a, y, lift = 0) => { const q = ring(a * PI / 180, max(y, .90), .010 + .040 * smooth(1.02, .80, y) + .050 * smooth(.80, .20, y) + lift); return [q[0], y, q[2]]; };
  const front = v => 25 + 14 * v;
  for (const s of [1, -1]) {
    const [bright, shade] = side(s);
    pc('robe').mesh(sheet(30, 26, (u, v) => { const a = s * lerp(front(v), 180, u); return at(a, lerp(1.045, hemY(a), v)); }, hang(s), q => [0, q[1], 0]), { color: ROBE, mat: 0, th: .004, inner: shade });
    // the lining turned out down the front, wider towards the floor
    pc('robe').mesh(sheet(4, 26, (u, v) => { const a = s * lerp(front(v), front(v) + 4 + 9 * v, u); return at(a, lerp(1.045, hemY(a), v), .0045); }, hang(s), q => [0, q[1], 0]), { color: bright, mat: 5, th: .002, inner: shade });
    // and down the breast, broad at the shoulders
    shell('lining', (x, y, z) => min(body(x, y, z), s * x, z - .0, open(y) + .006 + .040 * smooth(1.18, 1.44, y) - abs(x)), bright, { off: .0325, relax: 16, mat: 5, from: fine, th: 0 });
    sleeve(K, 'robe', s, sx - .020, wx - .050, .068, .120, .055, ROBE, shade);
    tube('robe', mouth(K, s, wx - .050, .121, .055), .0062, bright, wAt(...K.arm(s, wx - .050)), { closed: true, n: 64 });
  }
  /* ---- the hood, lying on his back, with its lining showing round the edge ---- */
  const back = face(cloth, -1);
  const hood = (u, v) => { const x = u * .142 * (1 - .72 * v ** 2), low = 1.175 + .165 * u * u, y = lerp(ny - .012, low, v), q = back(x, min(y, ny - .050)) || back(x * .7, ny - .09); return [x, y, q.z - .008 - .058 * sin(PI * min(v, 1) * .80) ** .8 * (1 - .65 * u * u)]; };
  pc('hood').mesh(sheet(24, 14, (u, v) => hood(u * 2 - 1, v), wAt, q => [q[0] * .5, q[1], 0]), { color: '#232228', mat: 0, th: .006, inner: ROBE });
  for (const s of [1, -1]) tube('hood', Array.from({ length: 22 }, (_, i) => { const t = i / 21, p = t < .5 ? hood(s, t * 2) : hood(s * (1 - (t - .5) * 2), 1); return [p[0], p[1], p[2] - .004]; }), .0065, side(s)[0], wAt, { n: 60 });
  // the cord that closes it
  for (const s of [1, -1]) stud(K, 'clasp', [s * (open(1.33) + .020), 1.33, chestZ(s * .07, 1.33) + .040], .010, DARK, { chest: 1 });
  tube('clasp', [-1, -.5, 0, .5, 1].map(t => { const x = t * (open(1.33) + .020); return [x, 1.33 - .008 * (1 - t * t), chestZ(x, 1.33) + .040]; }), .0038, DARK, { chest: 1 }, { n: 30 });
  /* ---- the crest, on his left breast: a shield and the school's owl ---- */
  const on = face(cloth, 1), cx = .112, top = 1.335, W = .074, T = .092;
  const half = v => v < .5 ? 1 : max(.02, cos((v - .5) / .5 * PI / 2) ** .8);
  const shield = (color, grow, lift, x0 = -1, x1 = 1) => pc('crest').mesh(patch(on, 1, 8, 16, (u, v) => [cx + lerp(x0, x1, u) * (W / 2 + grow) * half(v), top + grow - v * (T + 2 * grow)], lift), { color, mat: 5 });
  shield(SILVER, .005, .0052);
  shield(side(1)[0], 0, .0066, 0, 1); shield(side(-1)[0], 0, .0066, -1, 0);
  const oval = (x, y, rx, ry, color, lift) => pc('crest').mesh(patch(on, 1, 16, 4, (u, v) => [x + cos(u * 2 * PI) * rx * max(v, .02), y + sin(u * 2 * PI) * ry * max(v, .02)], lift), { color, mat: 5 });
  const tri = (a, b, c, color, lift) => pc('crest').mesh(patch(on, 1, 4, 4, (u, v) => [0, 1].map(k => lerp(lerp(a[k], b[k], u), c[k], v * .98)), lift), { color, mat: 5 });
  const oy = top - .042;
  oval(cx, oy - .008, .019, .026, PALE, .0080);
  for (const s of [1, -1]) { tri([cx + s * .004, oy + .014], [cx + s * .019, oy + .006], [cx + s * .020, oy + .030], PALE, .0082); oval(cx + s * .0085, oy + .004, .0080, .0080, SILVER, .0092); oval(cx + s * .0085, oy + .004, .0038, .0042, DARK, .0102); }
  tri([cx - .0045, oy - .002], [cx + .0045, oy - .002], [cx, oy - .014], '#c99a2e', .0104);
  await write(H, 'akademia', K.p);
}
