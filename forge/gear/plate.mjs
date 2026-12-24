// Gothic plate, German manner, late 15th century, without the helmet: the first suit of armour.
// Every plate is a grid laid over the hero's own body (measured limb by limb) or over the tailor's form his coat was cut on,
// so one recipe fits all three. Coordinates are those of the body before the legs are stretched, arms out in a T.
import { builder, weights, nearest, clear, write, THREE, M } from './lib.mjs';
import { skin, feet } from './base.mjs';
import { mould } from '../kit/hunter.js';
import { BONES } from '../../src/characters/rig.js';

const { PI, sin, cos, min, max, abs, exp } = Math, DEG = PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, near = (x, at, w) => exp(-(((x - at) / w) ** 2));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** the tailor's mould of each hero, as in his recipe (forge/fighters), and how thick his limbs are */
const FIT = { shinkai: { chest: 1.02, waist: .94, hip: .95 }, thomas: { chest: 1.13, waist: 1.03, hip: 1.0, deep: 1.10 }, mikhail: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 } };
const STEEL = '#76808f', LIT = '#8d97a7', DARK = '#444b5b', UNDER = '#343a47', MAIL = '#4b5262', LEATHER = '#4a3326';

/* ---------- a plate from a grid ---------- */
/** f(u, v) -> [x, y, z]; w(x, y, z) -> weights; out(point) -> a point inside, from which the plate faces away */
function sheet(nu, nv, f, w, out, closed = false) {
  const m = new M(), cu = closed ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < cu; i++) { const p = f(i / nu, j / nv); m.P.push(...p); const q = w(...p); m.W.push(q instanceof Float32Array ? q : weights(q)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * cu + i, b = j * cu + (i + 1) % cu, c = a + cu, d = b + cu; m.I.push(a, b, d, a, d, c); }
  const N = m.normals(); let s = 0; for (let i = 0; i < m.n; i++) { const p = m.v(i), c = out(p); s += (p[0] - c[0]) * N[i * 3] + (p[1] - c[1]) * N[i * 3 + 1] + (p[2] - c[2]) * N[i * 3 + 2]; }
  if (s < 0) for (let t = 0; t < m.I.length; t += 3) [m.I[t + 1], m.I[t + 2]] = [m.I[t + 2], m.I[t + 1]];
  return m;
}

export async function plate(H) {
  const { A, look } = H, J = A.J, sx = A.sx, ex = A.ex, wx = A.wx, ny = A.ny, fit = FIT[H.id], ring = mould(fit);
  const BODY = H.body, find = nearest(BODY), half_ = [1, -1].map(s => nearest(BODY.filter(a => s * BODY.P[a * 3] > 0))), mine = x => half_[x > 0 ? 0 : 1], p = {}, pc = k => p[k] ||= builder();
  const put = (k, m, color, { mat = 4, th = .0035, inner = DARK } = {}) => pc(k).mesh(m, { color, mat, th, inner });
  const axisZ = p => [0, p[1], 0];

  /* ---- what is worn under the steel: an arming suit with mail where the plates part ---- */
  const neck = (x, y) => min(y - (ny - .025), (y < ny + .035 ? .072 : .13) - abs(x));
  skin(pc('head'), H, neck);
  const suit = BODY.clip((x, y, z) => -neck(x, y, z) + .004);
  const mail = (x, y) => (y > .80 && y < .99 && abs(x) < .3) || near(abs(x), ex, .06) > .5 && y > 1.2 || (abs(x) > .10 && abs(x) < sx + .06 && y > 1.24 && y < 1.36);
  pc('suit').mesh(suit.push((x, y) => abs(x) > wx - .03 && y > 1.2 ? 0 : .0015), { color: UNDER, mat: 0, colorFn: (x, y, z, c) => mail(x, y) ? c.set(MAIL) : c });
  feet(pc('suit'), H, UNDER, 0);

  /* ---- cuirass: breast and back in one globose shell, narrow at the waist ---- */
  const torsoW = (x, y) => y > 1.27 ? { chest: 1 } : y > 1.18 ? { mid: 1 - smooth(1.18, 1.27, y), chest: smooth(1.18, 1.27, y) + 1e-4 } : y > 1.09 ? { spine: 1 - smooth(1.09, 1.18, y), mid: smooth(1.09, 1.18, y) + 1e-4 } : y > .99 ? { hips: 1 - smooth(.99, 1.09, y), spine: smooth(.99, 1.09, y) + 1e-4 } : { hips: 1 };
  /** a: degrees round the body, 0 front; e: distance from the coat's form */
  const form = (a, y, e) => { const q = ring(a * DEG, y, e), F = max(0, cos(a * DEG)); q[2] += .010 * near(y, 1.275, .085) * F ** 1.5 + .007 * near(a, 0, 11) * smooth(1.06, 1.2, y) * smooth(1.42, 1.34, y); return q; };
  const top = a => { const d = abs(a); /* neckline, strap, armhole, and the same round the back */ const K = [[0, 1.405], [22, 1.415], [38, 1.455], [52, 1.45], [66, 1.33], [90, 1.285], [114, 1.33], [130, 1.45], [145, 1.455], [160, 1.44], [180, 1.43]]; for (let i = 1; i < K.length; i++) if (d <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (d - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 1.43; };
  /* above the chest the form turns in over the shoulders */
  const over = (a, y, e) => { const q = form(a, min(y, 1.40), e), t = smooth(1.36, 1.46, y); if (t) { q[0] *= 1 - .30 * t; q[2] *= 1 - .28 * t; q[1] = y; } return q; };
  const breast = sheet(96, 26, (u, v) => { const a = u * 360 - 180; return over(a, lerp(1.085, top(a), v), -.004); }, torsoW, axisZ, true);
  put('cuirass', clear(breast, find, .009), STEEL);
  // the flutes of the Gothic style, fanning up from the waist
  const flute = (a0, a1, y0, y1, e, w = 1.1) => clear(sheet(2, 20, (u, v) => { const a = lerp(a0, a1, v ** 1.3) + (u - .5) * w * 2.2 * (1 - .8 * v); return over(a, lerp(y0, y1, v), e - .004 + .0022 * (1 - abs(u - .5) * 2)); }, torsoW, axisZ), find, .011);
  for (const s of [-1, 1]) for (const [a0, a1, y1] of [[5, 14, 1.365], [11, 32, 1.375], [18, 50, 1.31]]) put('cuirass', flute(s * a0, s * a1, 1.19, y1, .001), LIT, { th: .001 });
  // the rolled edge at the neck
  put('cuirass', clear(sheet(96, 3, (u, v) => { const a = u * 360 - 180; return over(a, top(a) - .016 + .018 * v, .0005 + .002 * sin(v * PI)); }, torsoW, axisZ, true), find, .011), look.accent, { th: .0025 });
  /* ---- plackart: the lower breast, pointed upwards ---- */
  const pk = a => 1.115 + .125 * max(0, 1 - abs(a) / 62) ** 1.4 + .012 * smooth(100, 180, abs(a));
  put('cuirass', clear(sheet(96, 10, (u, v) => { const a = u * 360 - 180; return form(a, lerp(1.035, pk(a), v), .006); }, torsoW, axisZ, true), find, .012), STEEL);
  put('cuirass', clear(sheet(96, 2, (u, v) => { const a = u * 360 - 180; return form(a, pk(a) - .012 + .013 * v, .0085); }, torsoW, axisZ, true), find, .0145), LIT, { th: .002 });
  for (const s of [-1, 1]) for (const [a0, a1] of [[4, 8], [13, 27]]) put('cuirass', clear(sheet(2, 12, (u, v) => { const a = s * lerp(a0, a1, v) + (u - .5) * 2.2; return form(a, lerp(1.05, pk(a) - .018, v), .0072 + .0022 * (1 - abs(u - .5) * 2)); }, torsoW, axisZ), find, .0135), LIT, { th: .001 });
  // the sword belt
  put('cuirass', clear(sheet(96, 3, (u, v) => form(u * 360 - 180, lerp(1.022, 1.05, v), .013), torsoW, axisZ, true), find, .017), LEATHER, { mat: 5, th: .005, inner: LEATHER });

  /* ---- gorget: a collar of two plates, the head turns freely inside ---- */
  const nz = J.neck.z + .004;
  const collar = (y0, y1, r0, r1, col, w) => put('gorget', sheet(56, 5, (u, v) => { const a = u * 2 * PI, r = lerp(r0, r1, v), F = max(0, cos(a)); return [sin(a) * r, lerp(y0, y1, v) - .016 * F * F, nz + cos(a) * r * .95]; }, () => w, p => [0, p[1], nz], true), col);
  const nk = .060 * (H.id === 'thomas' ? 1.14 : H.id === 'mikhail' ? 1.02 : 1);
  collar(ny - .045, ny - .004, nk + .040, nk + .010, STEEL, { chest: 1 }); collar(ny - .012, ny + .030, nk + .012, nk + .004, LIT, { chest: .5, neck: .5 });

  /* ---- fauld: three lames round the hips ---- */
  [[.985, 1.035, .012], [.950, .998, .017], [.915, .963, .022]].forEach(([y0, y1, e], k) => {
    const w = (x, y, z) => { const t = k === 2 && z > 0 ? .28 * smooth(.02, .09, abs(x)) : 0, leg = x > 0 ? 'thL' : 'thR'; return t ? { hips: 1 - t, [leg]: t } : { hips: 1 }; };
    const low = a => y0 - (k === 2 ? .030 * max(0, 1 - abs(a) / 28) + .012 * smooth(150, 180, abs(a)) : 0);
    put('fauld', clear(sheet(96, 5, (u, v) => { const a = u * 360 - 180, q = ring(a * DEG, lerp(low(a), y1, v), e - .004 * v); return q; }, w, axisZ, true), find, .013 + k * .003), k % 2 ? LIT : STEEL);
    if (k === 2) put('fauld', clear(sheet(96, 1, (u, v) => { const a = u * 360 - 180; return ring(a * DEG, low(a) + .010 * v, e + .0028); }, w, axisZ, true), find, .022), look.accent, { th: .002 });
  });

  /* ---- limbs, measured on the body ---- */
  const DOM = i => { const w = BODY.W[i]; let m = 0; for (let k = 1; k < w.length; k++) if (w[k] > w[m]) m = k; return BONES[m]; };
  const PTS = {}; for (let i = 0; i < BODY.n; i++) (PTS[DOM(i)] ||= []).push(BODY.v(i));
  /** radius of the flesh round an axis, by station and angle. axis(t) -> centre; t: the coordinate along it (x for arms, y for legs) */
  function limb(bones, along, centre, frame) {
    const pts = bones.flatMap(b => PTS[b] || []).map(q => { const c = centre(q[along]), [a, r] = frame(q[0] - c[0], q[1] - c[1], q[2] - c[2]); return [q[along], a, r]; });
    const at = (t, a) => { let best = 0, wide = .014; while (!best && wide < .08) { for (const [s, b, r] of pts) if (abs(s - t) < wide) { const d = abs(Math.atan2(sin(a - b), cos(a - b))); if (d < .32 && r > best) best = r; } wide *= 1.6; } return best || .04; };
    const memo = new Map(); // smoothed, so that a plate does not copy every muscle
    return (t, a) => { const k = Math.round(t * 400) + ',' + Math.round(a * 60); let v = memo.get(k); if (v === undefined) { let s = 0, n = 0; for (const dt of [-.022, -.011, 0, .011, .022]) for (const da of [-.3, 0, .3]) { s += at(t + dt, a + da); n++; } memo.set(k, v = max(s / n, at(t, a) - .002)); } return v; };
  }
  /** the weights of the flesh right under, never those of the other leg */
  const own = side => { const near_ = half_[side > 0 ? 0 : 1], B = BODY.filter(a => side * BODY.P[a * 3] > 0); return (x, y, z) => B.W[near_(x, y, z).i]; };
  /** a tube or part of one round a limb. t0..t1 along it, a0..a1 in degrees, gap(u, v) over the flesh */
  function sleeve(L, t0, t1, a0, a1, gap, w, { nu = 40, nv = 12 } = {}) {
    const closed = a1 - a0 >= 360; const m = sheet(nu, nv, (u, v) => { const t = lerp(t0, t1, v), a = lerp(a0, a1, u) * DEG, r = L.r(t, a) + gap(u, v, a); return L.point(t, a, r); }, w || own(L.mine), p => L.centre(p[L.along]), closed); return m;
  }
  for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
    const up = J['up' + n], fo = J['fo' + n], ha = J['ha' + n];
    // arms: the axis runs along x; angle 0 is up, 90 front
    const centre = x => { const d = abs(x), t = d < ex ? clamp((d - sx) / (ex - sx)) : clamp((d - ex) / (wx - ex)), [p0, p1] = d < ex ? [up, fo] : [fo, ha]; return [x, lerp(p0.y, p1.y, t), lerp(p0.z, p1.z, t)]; };
    const arm = { mine: s, along: 0, centre, point: (x, a, r) => { const c = centre(s * x); return [s * x, c[1] + cos(a) * r, c[2] + sin(a) * r]; } };
    const rad = limb(['up' + n, 'ut' + n, 'fo' + n, 'fw' + n, 'ha' + n], 0, centre, (dx, dy, dz) => [Math.atan2(dz, dy), Math.hypot(dy, dz)]); arm.r = (x, a) => rad(s * x, a);
    const at = x => { const c = centre(s * x); return BODY.W[find(s * x, c[1] + .05, c[2]).i]; };
    const rim = (v, k = .0025) => k * (near(v, 0, .07) + near(v, 1, .07)); // a rolled edge at both ends
    put('arms', sleeve(arm, sx + .075, ex - .045, -180, 180, (u, v, a) => .0062 + rim(v) + .0025 * near(a, 0, .12)), STEEL);
    put('arms', sleeve(arm, ex + .048, wx - .050, -180, 180, (u, v, a) => .0055 + rim(v) + .004 * (1 - v) + .0025 * near(a, 0, .1)), STEEL);
    // couter: a pointed cop over the elbow, half turned with the forearm
    const elbow = at(ex);
    put('arms', sleeve(arm, ex - .050, ex + .052, -180, 180, (u, v, a) => .009 + .006 * sin(v * PI) + .030 * near(a, -PI / 2, .55) * sin(v * PI) ** 3 + rim(v, .002), () => elbow, { nv: 16 }), LIT);
    put('arms', sleeve(arm, ex - .007, ex + .009, -180, 180, (u, v, a) => .0165 + .030 * near(a, -PI / 2, .55), () => elbow, { nv: 2 }), look.accent, { th: .002 });
    // gauntlet: a flaring cuff, steel over the back of the hand, the fingers in their own steel skin
    put('gauntlets', sleeve(arm, wx - .078, wx + .002, -180, 180, (u, v, a) => .0075 + .020 * (1 - v) ** 2.2 + .012 * (1 - v) ** 6 * max(0, cos(a)) + rim(v, .002), () => ({ ['fw' + n]: .55, ['ha' + n]: .45 }), { nv: 10 }), STEEL);
    const hand = BODY.clip((x, y) => min(s * x - (wx - .006), y - 1.2));
    put('gauntlets', hand.push((x) => .0028 + .0016 * near(s * x, wx + .098, .006) + .0012 * near(s * x, wx + .128, .005)), '#5f6878', { th: 0 });
    put('gauntlets', clear(hand.clip((x, y, z) => min(y - ha.y - .002, wx + .085 - s * x))._relax(6).push(() => .0062), find, .0075), LIT, { th: .002 });
    // pauldron: three lames from the collarbone down the arm
    const hinge = (c, u) => ({ ['clav' + n]: c, ['up' + n]: u });
    const shoulder = (x, a, e) => { const c = centre(s * x), big = fit.chest, r = max(arm.r(max(x, sx + .012), a) + .012, lerp(.082, .056, smooth(sx - .02, sx + .12, x)) * big) + e, drop = .030 * smooth(sx - .005, sx - .070, x); return [s * x, c[1] - drop + cos(a) * r, c[2] + sin(a) * r * 1.04]; };
    [[sx - .062, sx + .020, .012, hinge(.55, .45)], [sx + .002, sx + .066, .006, hinge(.18, .82)], [sx + .050, sx + .112, .0015, hinge(0, 1)]].forEach(([x0, x1, e, w], k) => {
      const span = u => (u - .5) * (k ? 236 : 250) * DEG, edge = (u, v) => k === 2 && v === 1 ? 0 : 0;
      const lame = (xa, xb, extra, nv) => sheet(36, nv, (u, v) => { const a = span(u), x = lerp(xa, xb, v) + (k === 2 ? .018 * near(a, 0, .5) * v : 0) - (k === 0 ? .020 * near(abs(a), 1.9, .5) * (1 - v) : 0) + edge(u, v); return shoulder(x, a, e + extra + .007 * near(a, 0, .11) + .0025 * near(v, 1, .1)); }, () => w, q => [q[0], centre(q[0])[1] - .02, 0]);
      put('pauldrons', lame(x0, x1, 0, 8), k === 1 ? LIT : STEEL);
      put('pauldrons', lame(x1 - .009, x1 + .001, .0042, 1), look.accent, { th: .002 });
      for (const u of [.1, .9]) { const q = shoulder(lerp(x0, x1, .72), span(u), e + .007); pc('pauldrons').geo(new THREE.SphereGeometry(.0062, 8, 6).translate(...q), w, LIT, 4); }
    });
    // rondel over the armpit
    { const y = 1.325, q = form(s * 56, y, .024), dir = V(q[0], 0, q[2]).normalize(), at_ = V(q[0], y, q[2]), rot = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), mx = (d, k = 1) => new THREE.Matrix4().compose(at_.clone().addScaledVector(dir, d), rot, V(k, 1, k));
      pc('pauldrons').geo(new THREE.CylinderGeometry(.034, .040, .010, 20), { chest: 1 }, STEEL, 4, mx(0)); pc('pauldrons').geo(new THREE.TorusGeometry(.033, .0045, 8, 24).rotateX(PI / 2), { chest: 1 }, look.accent, 4, mx(.006)); pc('pauldrons').geo(new THREE.ConeGeometry(.012, .030, 12), { chest: 1 }, LIT, 4, mx(.018)); }

    /* legs: the axis runs along y; angle 0 is front, 90 outwards */
    const th = J['th' + n], sh = J['sh' + n], ft = J['ft' + n];
    const lc = y => { const [p0, p1] = y > sh.y ? [th, sh] : [sh, ft], t = clamp((p0.y - y) / (p0.y - p1.y)); return [lerp(p0.x, p1.x, t), y, lerp(p0.z, p1.z, t)]; };
    const leg = { mine: s, along: 1, centre: lc, point: (y, a, r) => { const c = lc(y); return [c[0] + s * sin(a) * r, y, c[2] + cos(a) * r]; } };
    const lrad = limb(['th' + n, 'sh' + n], 1, lc, (dx, dy, dz) => [Math.atan2(s * dx, dz), Math.hypot(dx, dz)]); leg.r = lrad;
    const knee = sh.y;
    // cuisse: front and sides of the thigh, strapped behind
    put('legs', sleeve(leg, knee + .262, knee + .055, -105, 130, (u, v, a) => .0062 + .0028 * near(a, .35, .12) + rim(v), null, { nv: 18 }), STEEL);
    for (const y of [knee + .22, knee + .12]) put('legs', sleeve(leg, y, y - .022, 128, 257, () => .0045, null, { nv: 3, nu: 20 }), LEATHER, { mat: 5, th: .003, inner: LEATHER });
    const half = { ['th' + n]: .5, ['sh' + n]: .5 };
    put('legs', sleeve(leg, knee + .062, knee - .062, -100, 115, (u, v, a) => .011 + .006 * sin(v * PI) + .022 * near(a, 0, .5) * sin(v * PI) ** 3 + rim(v, .002), () => half, { nv: 16 }), LIT);
    put('legs', sleeve(leg, knee + .008, knee - .008, -100, 115, (u, v, a) => .0185 + .022 * near(a, 0, .5), () => half, { nv: 2 }), look.accent, { th: .002 });
    // the fan-shaped wing on the outside of the knee
    { const c = lc(knee), r = leg.r(knee, PI / 2) + .020, fan = sheet(20, 6, (u, v) => { const a = u * 2 * PI, k = v * (.042 + .007 * cos(a * 8)); return [c[0] + s * (r - .012 * v * v), knee + sin(a) * k, c[2] - .012 + cos(a) * k]; }, () => half, q => [c[0], q[1], q[2]], true); put('legs', fan, STEEL, { th: .004 }); pc('legs').geo(new THREE.SphereGeometry(.009, 10, 8).translate(c[0] + s * (r + .002), knee, c[2] - .012), half, look.accent, 4); }
    // greave: closed round the calf, a ridge down the shin
    put('legs', sleeve(leg, knee - .055, ft.y + .030, -180, 180, (u, v, a) => .0058 + .005 * near(a, 0, .14) * sin(v * PI) + rim(v, .003), null, { nv: 24 }), STEEL);
    // tasset: a pointed plate hanging from the fauld over the thigh
    const tw = (x, y) => { const t = .15 + .75 * smooth(.93, .78, y); return { hips: 1 - t, ['th' + n]: t }; };
    const tasset = (inset, lift, nv, v0 = 0) => sheet(24, nv, (u, v) => { const a = lerp(-12, 82, u) * DEG, tip = .075 * max(0, 1 - abs(u - .42) / .5), y = lerp(.930, .800 - tip + inset, lerp(v0, 1, v)); const r = max(leg.r(min(y, .86), a) + .026, .086) + lift + .004 * near(u, .42, .05) - .006 * v; return leg.point(y, a, r); }, tw, q => lc(q[1]));
    put('fauld', tasset(0, 0, 12), STEEL);
    put('fauld', tasset(0, .0035, 1, .93), look.accent, { th: .002 });
    // sabaton: lames over the foot and a long point
    const foot = H.shoes.clip((x, y) => min(s * x, .14 - y)), toeZ = max(...Array.from({ length: foot.n }, (_, i) => foot.P[i * 3 + 2]));
    put('sabatons', foot.push((x, y, z, i, nx, n_, nz) => { const tip = smooth(toeZ - .075, toeZ, z), mid = lerp(x, s * (abs(ft.x) + .012), 1) - x; return [.0048 + .0018 * (near(z, .03, .006) + near(z, .065, .006)), 0, [mid * tip * .72, -.012 * tip * (y > .03 ? 1 : 0), .055 * tip ** 2]]; }), STEEL, { th: 0 });
    for (const z of [.015, .05, .085]) put('sabatons', clear(foot.clip((x, y, Z) => min(.007 - abs(Z - z), y - .022)).push(() => .0085), find, .006), LIT, { th: .002 });
  }
  await write(H, 'plate', p);
}
