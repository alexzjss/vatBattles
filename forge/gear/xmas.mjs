// Christmas clothes, one suit each: Mikhail is Santa, Thomas an elf, Shinkai wears a reindeer sweater and antlers.
// Clothes are shells cut from the hero's own body; hats, fur, bells and antlers are built here. Coordinates as in plate.mjs
// (before the legs are stretched, arms out in a T). A hat also says where to cut the hair under it: extras.hat (outfit.js).
import { builder, weights, nearest, clear, fighterBody, write, THREE, M } from './lib.mjs';
import { skin, feet } from './base.mjs';
import { mould } from '../kit/hunter.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor } = Math, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z), tri = u => abs((u - floor(u)) * 2 - 1);
const FIT = { shinkai: { chest: 1.02, waist: .94, hip: .95 }, thomas: { chest: 1.13, waist: 1.03, hip: 1.0, deep: 1.10 }, mikhail: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 } };
const WHITE = '#f3efe8', RED = '#b51f2e', DEEP = '#6e0f1c', GREEN = '#1f7a43', PINE = '#12502e', GOLD = '#e8b23c', BLACK = '#1c1a20', BROWN = '#6a432a', TAN = '#a8764a', CREAM = '#e6d3ae', JEANS = '#2c3a5a';

/** what every suit is built from */
export async function kit(H) {
  const { A } = H, J = A.J, B = H.body, find = nearest(B), half_ = [1, -1].map(s => { const m = B.filter(a => s * B.P[a * 3] > 0); return { m, near: nearest(m) }; }), p = {}, pc = k => p[k] ||= builder();
  /** the weights of the flesh right under, on the same side of the body */
  const wAt = (x, y, z) => { const h = half_[x > 0 ? 0 : 1]; return h.m.W[h.near(x, y, z).i]; };
  const neck = (x, y) => min(y - (A.ny - .025), (y < A.ny + .035 ? .072 : .13) - abs(x));
  const fine = B.loop();
  /** a piece of clothing: the body inside `region` (>0), relaxed and held `off` above the skin */
  const shell = (k, region, color, { off = .009, relax = 6, th = .003, inner, mat = 0, from = B } = {}) => pc(k).mesh(clear(from.clip(region)._relax(relax).push(() => off), find, off - .0015), { color, mat, th, inner: inner || color });
  /** a grid: f(u, v) -> point, w(x, y, z) -> weights, core(point) -> a point it faces away from */
  const sheet = (nu, nv, f, w, core, closed = false) => {
    const m = new M(), cu = closed ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < cu; i++) { const q = f(i / nu, j / nv); m.P.push(...q); const r = w(...q); m.W.push(r instanceof Float32Array ? r : weights(r)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * cu + i, b = j * cu + (i + 1) % cu, c = a + cu, d = b + cu; m.I.push(a, b, d, a, d, c); }
    const N = m.normals(); let s = 0; for (let i = 0; i < m.n; i++) { const q = m.v(i), c = core(q); s += (q[0] - c[0]) * N[i * 3] + (q[1] - c[1]) * N[i * 3 + 1] + (q[2] - c[2]) * N[i * 3 + 2]; }
    if (s < 0) for (let t = 0; t < m.I.length; t += 3) [m.I[t + 1], m.I[t + 2]] = [m.I[t + 2], m.I[t + 1]];
    return m;
  };
  /** a round strip along a path; lumpy: how much it is tufted like fur */
  const tube = (k, pts, r, color, w, { closed = false, lumpy = 0, n = 64, mat = 0, taper = () => 1 } = {}) => {
    const C = new THREE.CatmullRomCurve3(pts.map(q => V(...q)), closed), F = C.computeFrenetFrames(n, closed), at = i => C.getPointAt(closed ? (i % n) / n : i / n);
    const m = sheet(10, n, (u, v) => { const i = Math.round(v * n), a = u * 2 * PI, j = closed ? i % n : i, rr = r * taper(v) * (1 + lumpy * (sin(j * 2.6 + a * 3) * .6 + sin(j * 4.1 - a * 5) * .4)); return at(i).addScaledVector(F.normals[j], cos(a) * rr).addScaledVector(F.binormals[j], sin(a) * rr).toArray(); }, typeof w === 'function' ? w : () => w, q => { let best = 0, d = 9e9; for (let i = 0; i <= n; i += 2) { const e = at(i).distanceToSquared(V(...q)); if (e < d) { d = e; best = i; } } return at(best).toArray(); }, true);
    pc(k).mesh(m, { color, mat });
  };
  const ball = (k, q, r, color, w, mat = 0, lumpy = 0) => { const g = new THREE.IcosahedronGeometry(r, lumpy ? 3 : 2), P = g.attributes.position; if (lumpy) { for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = 1 + lumpy * sin(x * 410 + y * 290) * sin(z * 370 - y * 210); P.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); } pc(k).geo(g.translate(...q), typeof w === 'string' ? w : weights(w), color, mat); };
  /** a little bell: gold, with its dark mouth */
  const bell = (k, q, r, w) => { ball(k, q, r, GOLD, w, 4); ball(k, [q[0], q[1] - r * .75, q[2]], r * .38, '#4a3410', w, 4); };
  /** points round a limb or the trunk, `gap` over the body. axis: 0 along x (arms), 1 along y */
  const round = (axis, at, c, gap, keep = () => true, n = 28) => {
    const [i1, i2] = axis === 0 ? [1, 2] : [0, 2], rad = new Array(n).fill(0);
    for (let i = 0; i < B.n; i++) { const q = B.v(i); if (abs(q[axis] - at) > .022 || !keep(q)) continue; const d1 = q[i1] - c[i1], d2 = q[i2] - c[i2], s = ((Math.round(atan2(d1, d2) / (2 * PI) * n) % n) + n) % n; rad[s] = max(rad[s], hypot(d1, d2)); }
    const known = rad.filter(Boolean), mean = known.reduce((a, b) => a + b, 0) / known.length;
    return Array.from({ length: n }, (_, s) => { const r = max(...[-2, -1, 0, 1, 2].map(d => rad[(s + d + n) % n])) || mean, a = s / n * 2 * PI, q = [0, 0, 0]; q[axis] = at; q[i1] = c[i1] + sin(a) * (r + gap); q[i2] = c[i2] + cos(a) * (r + gap); return q; });
  };
  const arm = (s, x) => { const [a, b] = x < A.ex ? [J[s > 0 ? 'upL' : 'upR'], J[s > 0 ? 'foL' : 'foR']] : [J[s > 0 ? 'foL' : 'foR'], J[s > 0 ? 'haL' : 'haR']], t = clamp((x - abs(a.x)) / (abs(b.x) - abs(a.x))); return [s * x, lerp(a.y, b.y, t), lerp(a.z, b.z, t)]; };
  const leg = (s, y) => { const n = s > 0 ? 'L' : 'R', th = J['th' + n], sh = J['sh' + n], ft = J['ft' + n], [a, b] = y > sh.y ? [th, sh] : [sh, ft], t = clamp((a.y - y) / (a.y - b.y)); return [lerp(a.x, b.x, t), y, lerp(a.z, b.z, t)]; };
  const cuffRing = (s, x, gap) => round(0, s * x, arm(s, x), gap, q => q[1] > 1.2);
  const legRing = (s, y, gap) => round(1, y, leg(s, y), gap, q => s * q[0] > 0 && abs(q[0]) < .3);
  /** the flare of a coat or tunic below the belt. hem(a in degrees) -> its height */
  const ring = mould(FIT[H.id]);
  const skirtW = (x, y) => { const t = .8 * smooth(.99, .80, y), l = smooth(-.07, .07, x); return t ? { hips: 1 - t, thL: t * l + 1e-4, thR: t * (1 - l) + 1e-4 } : { hips: 1 }; };
  const skirtAt = (a, y, flare) => ring(a * PI / 180, y, .016 + flare * smooth(1.02, .78, y));
  const skirt = (k, color, hem, flare, inner, { top = 1.04, lift = 0, v0 = 0 } = {}) => pc(k).mesh(sheet(96, 10, (u, v) => { const a = u * 360 - 180; return skirtAt(a, lerp(top, hem(a), lerp(v0, 1, v)), flare + lift); }, skirtW, q => [0, q[1], 0], true), { color, mat: 0, th: .004, inner });
  /** the head and hands of the body, and feet for the shoes to close over */
  const flesh = hands => { skin(pc('head'), H, neck); if (hands) pc('hands').mesh(B.clip((x, y) => min(abs(x) - (A.wx - .02), y - 1.2)), { color: H.look.skin, mat: 1 }); };
  /** where the hair stops and how wide it stands there, so that a hat's band can close round it */
  const D = await fighterBody(H.id);
  const brim = (y0, k) => { const n = 36, rad = new Array(n).fill(0); for (let i = 0; i < D.n; i++) { if (abs(D.M[i] - 3) > .5) continue; const x = D.P[i * 3], y = D.P[i * 3 + 1] - H.lift, z = D.P[i * 3 + 2]; if (abs(y - y0 - k * z) > .014) continue; const s = ((Math.round(atan2(x, z) / (2 * PI) * n) % n) + n) % n; rad[s] = max(rad[s], hypot(x, z)); }
    const r = rad.map(v => clamp(v || .11, .108, .150)), sm = r.map((_, s) => max(r[s], (r[(s + n - 1) % n] + r[(s + 1) % n]) / 2));
    return a => { const f = ((a / (2 * PI) * n) % n + n) % n, i = floor(f); return lerp(sm[i], sm[(i + 1) % n], f - i); }; };
  /** a soft pointed cap from the brim to a tip that may flop over. spine: [[x, y, z], ...] from over the head to the tip */
  const cap = (k, color, y0, tilt, spine, inner) => {
    const R = brim(y0, tilt), C = new THREE.CatmullRomCurve3([V(0, y0, 0), ...spine.map(q => V(...q))]);
    const edge = a => { const r = R(a) + .004, z = cos(a) * r; return V(sin(a) * r, y0 + tilt * z, z); };
    pc(k).mesh(sheet(48, 30, (u, v) => { const a = u * 2 * PI, e = edge(a), c = C.getPointAt(v), f = (1 - v) ** .72, dome = sin(min(1, v / .45) * PI) * .016; return [c.x + e.x * (f + dome * 8 * f), c.y + (e.y - y0) * f, c.z + e.z * (f + dome * 8 * f)]; }, () => ({ head: 1 }), q => { let best, d = 9e9; for (let i = 0; i <= 20; i++) { const c = C.getPointAt(i / 20), e = c.distanceToSquared(V(...q)); if (e < d) { d = e; best = c; } } return best.toArray(); }, true), { color, mat: 0, th: .003, inner: inner || color });
    return { edge, tip: C.getPointAt(1).toArray(), band: (dy, out = 0) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 2 * PI, e = edge(a); return [e.x * (1 + out), e.y + dy, e.z * (1 + out)]; }) };
  };
  return { H, A, J, B, fine, find, wAt, neck, pc, p, shell, sheet, tube, ball, bell, arm, leg, cuffRing, legRing, ring, skirt, skirtAt, skirtW, flesh, cap };
}

/* ---------- Mikhail: Santa, the long red coat ---------- */
async function santa(K) {
  const { H, A, J, B, fine, find, wAt, neck, pc, p, shell, sheet, tube, ball, bell, cuffRing, legRing, ring, skirt, skirtAt, skirtW, flesh, cap } = K, wx = A.wx, sx = A.sx;
  flesh(false);
  shell('trousers', (x, y) => min(y - .30, 1.03 - y, .30 - abs(x)), DEEP, { off: .011, relax: 14 });
  shell('coat', (x, y, z) => min(y - .985, wx - .020 - abs(x), -neck(x, y, z) + .004), RED, { off: .012, relax: 8 });
  const hem = a => .775 + .012 * cos(a * PI / 30);
  skirt('skirt', RED, hem, .040, DEEP);
  // white fur: hem, front, collar and cuffs
  tube('fur', Array.from({ length: 36 }, (_, i) => { const a = i * 10 - 180; return skirtAt(a, hem(a) + .008, .042); }), .022, WHITE, skirtW, { closed: true, lumpy: .16, n: 140 });
  const front = []; for (let y = 1.42; y > 1.05; y -= .04) { const q = find(0, y, .3); let z = .06; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3]) < .03 && abs(B.P[i * 3 + 1] - y) < .025) z = max(z, B.P[i * 3 + 2]); front.push([0, y, z + .018]); }
  tube('fur', [...front, ...[1.03, .95, .87, .79].map(y => { const q = skirtAt(0, y, .040); return [0, y, q[2] + .004]; })], .019, WHITE, (x, y, z) => y > 1.05 ? wAt(x, y, z) : skirtW(x, y), { lumpy: .16 });
  const ny = A.ny; tube('fur', Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI, F = max(0, cos(a)); return [sin(a) * .078, ny + .012 - .032 * F * F, J.neck.z + .004 + cos(a) * .074]; }), .025, WHITE, { chest: .6, neck: .4 }, { closed: true, lumpy: .14 });
  for (const s of [1, -1]) {
    tube('fur', cuffRing(s, wx - .035, .016), .022, WHITE, { ['fw' + (s > 0 ? 'L' : 'R')]: .7, ['ha' + (s > 0 ? 'L' : 'R')]: .3 }, { closed: true, lumpy: .16 });
    // black mittens
    const hand = B.clip((x, y) => min(s * x - (wx - .02), y - 1.2));
    pc('gloves').mesh(clear(hand.push(() => .0035), find, .003), { color: BLACK, mat: 5 });
    // boots with a fur top
    pc('boots').mesh(clear(B.clip((x, y) => min(.33 - y, y - .09, s * x, .25 - s * x))._relax(10).push(() => .017), find, .015), { color: BLACK, mat: 5, th: .004, inner: BLACK });
    pc('boots').mesh(H.shoes.clip((x, y) => min(s * x, .16 - y)).push(() => .012), { color: BLACK, mat: 5 });
    tube('fur', legRing(s, .325, .022), .023, WHITE, { ['sh' + (s > 0 ? 'L' : 'R')]: 1 }, { closed: true, lumpy: .16 });
  }
  // the broad belt and its gold buckle
  pc('belt').mesh(sheet(96, 3, (u, v) => ring(u * 2 * PI - PI, lerp(1.005, 1.062, v), .024), () => ({ hips: 1 }), q => [0, q[1], 0], true), { color: BLACK, mat: 5, th: .006, inner: BLACK });
  const bz = ring(0, 1.033, .03)[2];
  for (const [w, h, d, x, y] of [[.082, .012, .012, 0, .030], [.082, .012, .012, 0, -.030], [.012, .06, .012, .035, 0], [.012, .06, .012, -.035, 0], [.05, .008, .012, .012, 0]]) pc('belt').geo(new THREE.BoxGeometry(w, h, d).translate(x, 1.033 + y, bz), 'hips', GOLD, 4);
  // the hat, flopped over to his left
  const y0 = 1.722, tilt = .30, hat = cap('hat', RED, y0, tilt, [[0, 1.83, -.01], [.03, 1.905, -.04], [.11, 1.925, -.075], [.19, 1.87, -.095], [.225, 1.775, -.09]], DEEP);
  tube('hat', hat.band(.004, .03), .024, WHITE, { head: 1 }, { closed: true, lumpy: .15, n: 100 });
  ball('hat', [hat.tip[0], hat.tip[1] - .018, hat.tip[2]], .040, WHITE, 'head', 0, .22);
  return { hat: [y0 + H.lift, tilt] };
}

/* ---------- Thomas: the elf ---------- */
async function elf(K) {
  const { H, A, J, B, fine, find, neck, pc, shell, sheet, tube, ball, bell, leg, arm, cuffRing, legRing, ring, skirt, skirtAt, skirtW, flesh, cap } = K, wx = A.wx;
  flesh(true);
  // red and white striped stockings
  shell('legs', (x, y) => min(y - .09, 1.0 - y, .30 - abs(x)), WHITE, { off: .007 });
  shell('stripes', (x, y) => min(y - .09, .86 - y, .30 - abs(x), (tri(y / .085) - .5) * .04), RED, { off: .0085, th: 0 });
  shell('tunic', (x, y, z) => min(y - .975, wx - .045 - abs(x), -neck(x, y, z) + .004), GREEN, { off: .011, relax: 8 });
  const hem = a => .745 + .085 * tri(a / 45);
  skirt('skirt', GREEN, hem, .048, PINE);
  tube('trim', Array.from({ length: 96 }, (_, i) => { const a = i * 3.75 - 180; return skirtAt(a, hem(a) + .006, .050); }), .007, GOLD, skirtW, { closed: true, n: 192 });
  for (let a = -180; a < 180; a += 45) { const q = skirtAt(a + 22.5, hem(a + 22.5) - .012, .052); bell('trim', q, .015, skirtW(...q)); }
  // a red collar of points, each with a bell, lying on the shoulders
  const ny = A.ny, drop = a => .075 + .060 * tri(a / 60);
  const lie = (a, v) => { const t = a * PI / 180, y = ny + .004 - drop(a) * v; let r = 0; for (let i = 0; i < B.n; i++) { const q = B.v(i); if (abs(q[1] - y) > .02 || abs(q[0]) > .2) continue; const d = atan2(q[0], q[2]) - t; if (abs(atan2(sin(d), cos(d))) < .2) r = max(r, hypot(q[0], q[2])); } return [sin(t) * (max(r, .07) + .026), y, cos(t) * (max(r, .07) + .026)]; };
  pc('collar').mesh(sheet(72, 6, (u, v) => lie(u * 360 - 180, v), (x, y, z) => ({ chest: 1 }), q => [0, q[1] - .1, 0], true), { color: RED, mat: 0, th: .004, inner: DEEP });
  for (let a = -180; a < 180; a += 60) { const q = lie(a, 1.04); bell('collar', q, .014, { chest: 1 }); }
  // buttons, belt
  for (const y of [1.25, 1.17, 1.10]) { let z = .06; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3]) < .03 && abs(B.P[i * 3 + 1] - y) < .025) z = max(z, B.P[i * 3 + 2]); ball('trim', [0, y, z + .014], .013, GOLD, { [y > 1.2 ? 'chest' : 'mid']: 1 }, 4); }
  pc('belt').mesh(sheet(96, 3, (u, v) => ring(u * 2 * PI - PI, lerp(1.005, 1.055, v), .024), () => ({ hips: 1 }), q => [0, q[1], 0], true), { color: BROWN, mat: 5, th: .006, inner: BROWN });
  const bz = ring(0, 1.03, .032)[2];
  pc('belt').geo(new THREE.BoxGeometry(.066, .056, .012).translate(0, 1.03, bz), 'hips', GOLD, 4); pc('belt').geo(new THREE.BoxGeometry(.040, .032, .016).translate(0, 1.03, bz + .001), 'hips', BROWN, 5);
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R';
    tube('cuffs', cuffRing(s, wx - .055, .014), .016, RED, { ['fo' + n]: .2, ['fw' + n]: .8 }, { closed: true });
    // slippers with a curled point and a bell
    const foot = H.shoes.clip((x, y) => min(s * x, .15 - y)), Z = Array.from({ length: foot.n }, (_, i) => foot.P[i * 3 + 2]), toeZ = max(...Z), fx = s * (abs(J['ft' + n].x) + .012);
    pc('shoes').mesh(foot.push((x, y, z) => { const t = smooth(toeZ - .08, toeZ, z); return [.009, 0, [(fx - x) * t * .6, .012 * t * t, .035 * t * t]]; }), { color: PINE, mat: 5 });
    const w = { ['to' + n]: 1 }, ty = .030, tip = [[fx, ty, toeZ - .01], [fx, ty + .008, toeZ + .06], [fx, ty + .050, toeZ + .085], [fx, ty + .085, toeZ + .060]];
    tube('shoes', tip, .030, PINE, w, { n: 28, mat: 5, taper: v => 1 - .82 * v });
    bell('shoes', tip[3], .018, w);
    tube('shoes', legRing(s, .15, .016), .020, RED, { ['sh' + n]: 1 }, { closed: true });
  }
  // a tall pointed hat, leaning back and to his right
  const y0 = 1.722, tilt = .28, hat = cap('hat', GREEN, y0, tilt, [[0, 1.85, -.02], [-.02, 1.94, -.07], [-.07, 1.99, -.14], [-.14, 1.975, -.19]], PINE);
  tube('hat', hat.band(.006, .02), .020, RED, { head: 1 }, { closed: true });
  tube('hat', hat.band(.034, -.015), .007, GOLD, { head: 1 }, { closed: true });
  bell('hat', hat.tip, .026, { head: 1 });
  return { hat: [y0 + H.lift, tilt] };
}

/* ---------- Shinkai: the reindeer sweater ---------- */
async function reindeer(K) {
  const { H, A, J, B, fine, find, neck, pc, shell, sheet, tube, ball, cuffRing, legRing, ring, flesh, wAt } = K, wx = A.wx, sx = A.sx, ny = A.ny;
  flesh(true);
  shell('trousers', (x, y) => min(y - .20, 1.01 - y, .30 - abs(x)), JEANS, { off: .010, relax: 12 });
  const body = (x, y, z) => min(y - .965, wx - .040 - abs(x), -neck(x, y, z) + .004);
  shell('sweater', body, RED, { off: .012, relax: 10 });
  // the knitted bands: on the trunk by height, on the sleeves by the distance from the shoulder
  const trunk = x => sx - .02 - abs(x), band = (y0, y1) => (x, y, z) => min(body(x, y, z), trunk(x), y - y0, y1 - y);
  const knit = (region, color, off = .0136) => shell('knit', region, color, { off, relax: 10, th: 0, from: fine });
  knit(band(1.305, 1.325), WHITE); knit(band(1.180, 1.200), WHITE); knit(band(.985, 1.015), GREEN);
  const round_ = (x, z) => atan2(x, z) * .15;   // metres round the trunk
  knit((x, y, z) => min(band(1.205, 1.300)(x, y, z), (.058 * (1 - tri(round_(x, z) / .085)) - abs(y - 1.252) * .9) - .012), WHITE);
  knit((x, y, z) => { const t = (y - 1.078) / .085; return min(body(x, y, z), trunk(x), t, 1 - t, tri(round_(x, z) / .075 + .5) - .18 - t * .8) * .05; }, GREEN);
  knit((x, y, z) => min(body(x, y, z), trunk(x), y - 1.043 - .022 * tri(round_(x, z) / .045), 1.055 + .022 * tri(round_(x, z) / .045) - y), WHITE);
  for (const [x0, x1, c] of [[.34, .365, WHITE], [.385, .43, GREEN], [.45, .475, WHITE]]) knit((x, y, z) => min(body(x, y, z), abs(x) - x0, x1 - abs(x), y - 1.2), c);
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R';
    tube('rib', cuffRing(s, wx - .050, .014), .015, WHITE, { ['fo' + n]: .2, ['fw' + n]: .8 }, { closed: true });
    pc('boots').mesh(clear(B.clip((x, y) => min(.25 - y, y - .09, s * x, .25 - s * x))._relax(10).push(() => .018), find, .016), { color: BROWN, mat: 5, th: .004, inner: BROWN });
    pc('boots').mesh(H.shoes.clip((x, y) => min(s * x, .16 - y)).push(() => .012), { color: BROWN, mat: 5 });
    tube('boots', legRing(s, .245, .022), .020, CREAM, { ['sh' + n]: 1 }, { closed: true, lumpy: .18 });
  }
  // the hem rib
  tube('rib', Array.from({ length: 24 }, (_, i) => ring(i / 24 * 2 * PI, .975, .018)), .018, GREEN, { hips: 1 }, { closed: true });
  // a long green scarf: two turns at the neck, one end down the chest
  const nz = J.neck.z + .004, turn = (y, r, dip) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI, F = max(0, cos(a)); return [sin(a) * r, y - dip * F * F, nz + cos(a) * r * .95]; });
  tube('scarf', turn(ny - .002, .078, .030), .026, GREEN, { chest: .7, neck: .3 }, { closed: true });
  tube('scarf', turn(ny + .030, .066, .024), .021, PINE, { chest: .3, neck: .7 }, { closed: true });
  const front = y => { let z = .06; for (let i = 0; i < B.n; i++) if (abs(B.P[i * 3] - .055) < .03 && abs(B.P[i * 3 + 1] - y) < .03) z = max(z, B.P[i * 3 + 2]); return z + .030; };
  const fall = [1.43, 1.37, 1.31, 1.25, 1.19, 1.13].map(y => [.055, y, front(y)]);
  pc('scarf').mesh(sheet(4, 20, (u, v) => { const c = new THREE.CatmullRomCurve3(fall.map(q => V(...q))).getPointAt(v); return [c.x + (u - .5) * .068, c.y, c.z + .004 * sin(u * PI)]; }, wAt, q => [q[0], q[1], 0]), { color: GREEN, mat: 0, th: .008, inner: PINE });
  for (const y of [1.155, 1.175]) tube('scarf', [-.036, 0, .036].map(dx => [.055 + dx, y, front(y) + .006]), .005, WHITE, (x, yy, z) => wAt(x, yy, z), { n: 12 });
  for (let i = 0; i < 6; i++) { const x = .055 + (i - 2.5) * .012; tube('scarf', [[x, 1.132, front(1.132)], [x, 1.100, front(1.10) + .002]], .0045, WHITE, wAt, { n: 4 }); }
  // antlers on a band, and two ears
  const w = { head: 1 };
  tube('antlers', [[-.118, 1.700, -.005], [-.105, 1.790, -.008], [-.062, 1.835, -.01], [0, 1.853, -.012], [.062, 1.835, -.01], [.105, 1.790, -.008], [.118, 1.700, -.005]], .011, RED, w, { n: 40 });
  for (const s of [1, -1]) {
    const q = l => l.map(([x, y, z]) => [s * x, y, z]), horn = (pts, r) => tube('antlers', q(pts), r, CREAM, w, { n: 24, taper: v => 1 - .6 * v });
    horn([[.062, 1.835, -.01], [.100, 1.915, -.02], [.150, 1.965, -.025], [.165, 2.035, -.015]], .019);
    horn([[.098, 1.912, -.02], [.078, 1.968, -.005], [.082, 2.010, .010]], .013);
    horn([[.147, 1.962, -.025], [.200, 1.985, -.02], [.232, 2.025, -.01]], .012);
    for (const p_ of [[.165, 2.035, -.015], [.082, 2.010, .010], [.232, 2.025, -.01]]) ball('antlers', q([p_])[0], .0085, CREAM, 'head');
    tube('antlers', q([[.108, 1.785, -.005], [.160, 1.815, -.005], [.205, 1.815, -.01]]), .030, BROWN, w, { n: 20, taper: v => .15 + sin(min(1, v + .12) * PI) * .95 });
    tube('antlers', q([[.130, 1.800, .016], [.160, 1.813, .019], [.185, 1.814, .012]]), .012, TAN, w, { n: 12, taper: v => .25 + sin(v * PI) * .8 });
  }
  return {};
}

const SUIT = { shinkai: reindeer, thomas: elf, mikhail: santa };
export async function xmas(H) { const K = await kit(H), extras = await SUIT[H.id](K); await write(H, 'xmas', K.p, [], extras); }
