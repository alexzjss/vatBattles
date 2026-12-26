// The frame the armours of Ato III are built on: surfaces wrapped round the hero (trunk, shoulders, arms, legs), and what is
// laid on them (plates, faceted stone, rims, veins, spikes). Coordinates as in plate.mjs: before the legs are stretched, arms out in a T.
import { weights, clear, write, THREE, M } from '../lib.mjs';
import { kit } from '../xmas.mjs';
import { feet } from '../base.mjs';
import { mould } from '../../kit/hunter.js';
import { BONES } from '../../../src/characters/rig.js';

export const { PI, sin, cos, min, max, abs, exp, floor, hypot, atan2, sign } = Math;
export const DEG = PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, near = (x, at, w) => exp(-(((x - at) / w) ** 2));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** 0..1, the same every run */
export const rnd = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
/** [[x, y], ...] read by x */
export const curve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P.at(-1)[1]; };

export async function frame(H) {
  const K = await kit(H);
  if (H.id === 'andromeda') K.ring = mould({ chest: .84, waist: .76, hip: .86, deep: .88 }); // slight: her own form, not the coat mould of a hero
  const { A, J, B, find, neck, pc, sheet, ring } = K, sx = A.sx, ex = A.ex, wx = A.wx, ny = A.ny;
  const F = { K, H, A, J, B, find, pc, sx, ex, wx, ny, mc: null };
  const half_ = [1, -1].map(s => B.filter(a => s * B.P[a * 3] > 0));

  /* ---- weights ---- */
  F.torsoW = (x, y) => y > 1.27 ? { chest: 1 } : y > 1.18 ? { mid: 1 - smooth(1.18, 1.27, y), chest: smooth(1.18, 1.27, y) + 1e-4 } : y > 1.09 ? { spine: 1 - smooth(1.09, 1.18, y), mid: smooth(1.09, 1.18, y) + 1e-4 } : y > .99 ? { hips: 1 - smooth(.99, 1.09, y), spine: smooth(.99, 1.09, y) + 1e-4 } : { hips: 1 };

  /* ---- limbs, measured on the body ---- */
  const DOM = i => { const w = B.W[i]; let m = 0; for (let k = 1; k < w.length; k++) if (w[k] > w[m]) m = k; return BONES[m]; };
  const PTS = {}; for (let i = 0; i < B.n; i++) (PTS[DOM(i)] ||= []).push(B.v(i));
  function measure(bones, along, centre, frame_) {
    const pts = bones.flatMap(b => PTS[b] || []).map(q => { const c = centre(q[along]), [a, r] = frame_(q[0] - c[0], q[1] - c[1], q[2] - c[2]); return [q[along], a, r]; });
    const at = (t, a) => { let best = 0, wide = .014; while (!best && wide < .08) { for (const [s, b, r] of pts) if (abs(s - t) < wide) { const d = abs(atan2(sin(a - b), cos(a - b))); if (d < .32 && r > best) best = r; } wide *= 1.6; } return best || .04; };
    const memo = new Map();
    return (t, a) => { const k = Math.round(t * 400) + ',' + Math.round(a * 60); let v = memo.get(k); if (v === undefined) { let s = 0, n = 0; for (const dt of [-.022, -.011, 0, .011, .022]) for (const da of [-.3, 0, .3]) { s += at(t + dt, a + da); n++; } memo.set(k, v = max(s / n, at(t, a) - .002)); } return v; };
  }
  const nearOwn = [1, -1].map((s, i) => { const P = half_[i]; const cell = new Map(); for (let k = 0; k < P.n; k++) { const q = P.v(k), key = q.map(v => floor(v / .04)).join(); (cell.get(key) || cell.set(key, []).get(key)).push(k); }
    return (x, y, z) => { let best = 0, bd = 9e9; for (let r = 1; r < 6 && bd === 9e9; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const k of cell.get([floor(x / .04) + a, floor(y / .04) + b, floor(z / .04) + c].join()) || []) { const q = P.v(k), d = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (d < bd) { bd = d; best = k; } } return P.W[best]; }; });
  const side_ = s => nearOwn[s > 0 ? 0 : 1];
  const SIDES = {};
  for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
    const up = J['up' + n], fo = J['fo' + n], ha = J['ha' + n], th = J['th' + n], sh = J['sh' + n], ft = J['ft' + n];
    const ac = x => { const d = abs(x), t = d < ex ? clamp((d - sx) / (ex - sx)) : clamp((d - ex) / (wx - ex)), [p0, p1] = d < ex ? [up, fo] : [fo, ha]; return [x, lerp(p0.y, p1.y, t), lerp(p0.z, p1.z, t)]; };
    const ar = measure(['up' + n, 'ut' + n, 'fo' + n, 'fw' + n, 'ha' + n], 0, ac, (dx, dy, dz) => [atan2(dz, dy), hypot(dy, dz)]);
    const lc = y => { const [p0, p1] = y > sh.y ? [th, sh] : [sh, ft], t = clamp((p0.y - y) / (p0.y - p1.y)); return [lerp(p0.x, p1.x, t), y, lerp(p0.z, p1.z, t)]; };
    const lr = measure(['th' + n, 'sh' + n], 1, lc, (dx, dy, dz) => [atan2(s * dx, dz), hypot(dx, dz)]);
    SIDES[n] = { s, n, J: { up, fo, ha, th, sh, ft }, armC: x => ac(s * x), armR: (x, a) => ar(s * x, a), legC: lc, legR: lr, W: side_(s) };
  }
  F.sides = [SIDES.L, SIDES.R];

  /* ---- surfaces: (u, v, lift) -> point; .w(point) weights; .in(point) a point inside ---- */
  const make = (f, w, inside, closed = false) => Object.assign(f, { w, in: inside, closed });
  /** round the trunk: a0..a1 in degrees (0 front, positive to his left), y0(a)..y1(a), e over the coat form. Turns in over the shoulders */
  F.trunk = (a0, a1, y0, y1, e) => {
    const Y0 = typeof y0 === 'function' ? y0 : () => y0, Y1 = typeof y1 === 'function' ? y1 : () => y1, E = typeof e === 'function' ? e : () => e;
    return make((u, v, lift = 0) => { const a = lerp(a0, a1, u), y = lerp(Y0(a), Y1(a), v), q = ring(a * DEG, min(y, 1.40), E(a, y) + lift), t = smooth(1.36, 1.46, y), Fr = max(0, cos(a * DEG)); q[2] += .010 * near(y, 1.275, .085) * Fr ** 1.5; if (t) { q[0] *= 1 - .30 * t; q[2] *= 1 - .28 * t; q[1] = y; } return q; }, F.torsoW, p => [0, p[1], 0], a1 - a0 >= 360);
  };
  /** round an arm: x0..x1 out from the middle, a0..a1 degrees (0 up, 90 front) */
  F.arm = (S, x0, x1, a0, a1, gap, w) => {
    const G = typeof gap === 'function' ? gap : () => gap;
    return make((u, v, lift = 0) => { const x = lerp(x0, x1, v), a = lerp(a0, a1, u) * DEG, r = S.armR(x, a) + G(u, v, a) + lift, c = S.armC(x); return [S.s * x, c[1] + cos(a) * r, c[2] + sin(a) * r]; }, w || ((x, y, z) => S.W(x, y, z)), p => S.armC(abs(p[0])), a1 - a0 >= 360);
  };
  /** round a leg: from y0 to y1, a0..a1 degrees (0 front, 90 outwards) */
  F.leg = (S, y0, y1, a0, a1, gap, w) => {
    const G = typeof gap === 'function' ? gap : () => gap;
    return make((u, v, lift = 0) => { const y = lerp(y0, y1, v), a = lerp(a0, a1, u) * DEG, r = S.legR(y, a) + G(u, v, a) + lift, c = S.legC(y); return [c[0] + S.s * sin(a) * r, y, c[2] + cos(a) * r]; }, w || ((x, y, z) => S.W(x, y, z)), p => S.legC(p[1]), a1 - a0 >= 360);
  };
  /** a dome over the shoulder: x from the collarbone outwards, `span` degrees about the top, `size` its height over the arm */
  F.shoulder = (S, x0, x1, { size = .075, span = 240, e = 0, peak = 0, sweep = 0, w } = {}) => make((u, v, lift = 0) => {
    const a = (u - .5) * span * DEG, x = lerp(x0, x1, v), c = S.armC(x), r = max(S.armR(max(x, sx + .012), a) + .014, lerp(size, size * .72, smooth(sx - .02, sx + .12, x))) + e + lift, drop = .030 * smooth(sx - .005, sx - .070, x), up = peak * near(a, 0, .55) * v ** 2;
    return [S.s * (x + up * sweep), c[1] - drop + cos(a) * (r + up), c[2] + sin(a) * r * 1.04];
  }, () => w || { ['clav' + S.n]: .2, ['up' + S.n]: .8 }, p => [p[0], S.armC(abs(p[0]))[1] - .02, 0]);
  F.make = make;

  /* ---- what is laid on a surface ---- */
  const point = (S, u, v, lift) => S(u, v, lift);
  const wOf = (S, q) => { const r = S.w(...q); return r instanceof Float32Array ? r : weights(r); };
  const faceOut = (m, S) => { const N = m.normals(); let s = 0; for (let i = 0; i < m.n; i++) { const q = m.v(i), c = S.in(q); s += (q[0] - c[0]) * N[i * 3] + (q[1] - c[1]) * N[i * 3 + 1] + (q[2] - c[2]) * N[i * 3 + 2]; } if (s < 0) for (let t = 0; t < m.I.length; t += 3) [m.I[t + 1], m.I[t + 2]] = [m.I[t + 2], m.I[t + 1]]; return m; };
  /** a plate. facet: how rough the cut stone is (0: smooth, shared vertices). gap: never closer to the skin than this */
  F.plate = (piece, S, color, { nu = 24, nv = 10, mat = 4, th = .0035, inner = '#15131a', facet = 0, seed = 1, lift = 0, gap = .008, keep } = {}) => {
    let m = new M(); const cu = S.closed ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cu; i++) { const u = i / nu, v = j / nv, inside = i && j && j < nv && i < nu;
      const uu = facet && inside ? u + (rnd(seed + i * 7 + j * 13) - .5) * .7 / nu : u, vv = facet && inside ? v + (rnd(seed + i * 11 + j * 5) - .5) * .7 / nv : v;
      const q = point(S, uu, vv, lift + (facet ? facet * (rnd(seed + i * 3 + j * 17) - .35) : 0)); m.P.push(...q); m.W.push(wOf(S, q)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (keep && !keep((i + .5) / nu, (j + .5) / nv)) continue; const a = j * cu + i, b = j * cu + (i + 1) % cu, c = a + cu, d = b + cu; if ((i + j) % 2 && facet) m.I.push(a, b, c, b, d, c); else m.I.push(a, b, d, a, d, c); }
    faceOut(m, S); if (gap) m = clear(m, find, gap);
    if (facet) { const fs = [new M(), new M(), new M()], base = new THREE.Color(color), tones = [base.clone(), base.clone().offsetHSL(0, 0, .022), base.clone().offsetHSL(0, 0, -.016)];
      for (let t = 0; t < m.I.length; t += 3) { const f = fs[floor(rnd(seed + floor(t / 6) * 9.7) * 3)], at = f.P.length / 3; for (let e = 0; e < 3; e++) { const i = m.I[t + e]; f.P.push(...m.v(i)); f.W.push(m.W[i]); f.I.push(at + e); } }
      fs.forEach((f, k) => { if (f.I.length) pc(piece).mesh(f, { color: '#' + tones[k].getHexString(), mat, th: 0 }); }); return m; }
    pc(piece).mesh(m, { color, mat, th, inner }); return m;
  };
  /** a round strip along points; w: weights or a surface */
  F.strip = (piece, pts, r, color, w, { mat = 4, n = 40, taper, closed = false } = {}) => K.tube(piece, pts, r, color, typeof w === 'function' && w.w ? (x, y, z) => wOf(w, [x, y, z]) : w, { mat, n, taper, closed });
  /** a fine strip of five sides: the fillets are many, and a round one costs twice as much */
  const thread = (piece, pts, r, color, w, { mat, n, taper = () => 1, closed }) => {
    const C = new THREE.CatmullRomCurve3(pts.map(q => V(...q)), closed), Fr = C.computeFrenetFrames(n, closed), at = i => C.getPointAt(closed ? (i % n) / n : i / n);
    const m = sheet(5, n, (u, v) => { const i = Math.round(v * n), j = closed ? i % n : i, a = u * 2 * PI, k = r * taper(v); return at(i).addScaledVector(Fr.normals[j], cos(a) * k).addScaledVector(Fr.binormals[j], sin(a) * k).toArray(); }, w, q => { let best = 0, d = 9e9; for (let i = 0; i <= n; i += 2) { const e = at(i).distanceToSquared(V(...q)); if (e < d) { d = e; best = i; } } return at(best).toArray(); }, true);
    pc(piece).mesh(m, { color, mat });
  };
  /** a line drawn on a surface through [[u, v], ...]: rims and veins */
  F.line = (piece, S, uv, r, color, { mat = 4, lift = .003, n = 40, taper, jag = 0, seed = 3 } = {}) => {
    const pts = []; for (let k = 0; k < uv.length - 1; k++) { const steps = 6; for (let i = 0; i < steps; i++) { const t = i / steps, j = i && jag ? (rnd(seed + k * 31 + i * 7) - .5) * jag : 0; pts.push([clamp(lerp(uv[k][0], uv[k + 1][0], t) + j), clamp(lerp(uv[k][1], uv[k + 1][1], t) - j)]); } } pts.push(uv.at(-1));
    const q = pts.map(([u, v]) => point(S, u, v, lift)); if (S.closed && uv[0][0] === 0 && uv.at(-1)[0] === 1) q.pop();
    thread(piece, q, r, color, (x, y, z) => wOf(S, [x, y, z]), { mat, n: Math.round(max(n * .6, q.length * 1.25)), taper, closed: S.closed && uv[0][0] === 0 && uv.at(-1)[0] === 1 });
  };
  /** the rolled edge along v = at */
  F.rim = (piece, S, at, r, color, o = {}) => F.line(piece, S, S.closed ? [[0, at], [.25, at], [.5, at], [.75, at], [1, at]] : [[0, at], [.5, at], [1, at]], r, color, { n: 90, ...o });
  /** a blade, thorn or feather: from `base` to `tip`, `wide` across, `flat` its thickness against its width. bend pushes the middle */
  F.blade = (piece, base, tip, wide, color, w, { flat = .22, across, bend = [0, 0, 0], mat = 4, n = 10, profile } = {}) => {
    const a = V(...base), b = V(...tip), mid = a.clone().add(b).multiplyScalar(.5).add(V(...bend)), C = new THREE.QuadraticBezierCurve3(a, mid, b), dir = b.clone().sub(a).normalize();
    const side = across ? V(...across) : V(0, 0, 1).cross(dir); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.addScaledVector(dir, -side.dot(dir)).normalize(); const th = dir.clone().cross(side).normalize(), P = profile || (v => min(1, v * 4 + .5) * (1 - v ** 2.2));
    const m = sheet(8, n, (u, v) => { const p = C.getPoint(v), t = u * 2 * PI, k = wide * P(v) + 1e-4; return p.addScaledVector(side, cos(t) * k).addScaledVector(th, sin(t) * k * flat).toArray(); }, () => w, q => { const t = clamp(V(...q).sub(a).dot(dir) / a.distanceTo(b)); return C.getPoint(t).toArray(); }, true);
    pc(piece).mesh(m, { color, mat });
  };
  const named = w => w instanceof Float32Array ? Object.fromEntries(BONES.map((b, i) => [b, w[i]]).filter(e => e[1] > 0)) : w;
  F.ball = (piece, q, r, color, w, mat = 4, lumpy = 0) => K.ball(piece, q, r, color, named(w), mat, lumpy);
  F.stud = (piece, S, u, v, r, color, lift = .004, mat = 4) => { const q = point(S, u, v, lift); F.ball(piece, q, r, color, wOf(S, q), mat); };
  F.wOf = wOf;

  /* ---- what is worn under the plates ---- */
  F.under = (color, { inner = '#0e0d11', hands = true, feetColor = color } = {}) => {
    K.flesh(hands);
    pc('suit').mesh(clear(B.clip((x, y, z) => min(-neck(x, y, z) + .004, hands ? wx - .018 - abs(x) + (y < 1.2 ? 1 : 0) : 1)).push(() => .0025), find, .002), { color, mat: 0, th: .003, inner });
    feet(pc('suit'), H, feetColor, 0);
  };
  /** boots to under the knee */
  F.boots = (color, sole, top = .40) => { for (const S of F.sides) { F.plate('boots', F.leg(S, top, .075, -180, 180, (u, v) => .007 + .004 * near(v, 0, .08)), color, { nu: 28, nv: 14, mat: 5, gap: .006, inner: sole }); pc('boots').mesh(K.H.shoes.clip((x, y) => min(S.s * x, .16 - y)).push(() => .008), { color, mat: 5 }); pc('boots').mesh(K.H.shoes.clip((x, y) => min(S.s * x, .048 - y)).push(() => .014), { color: sole, mat: 5 }); } };
  F.write = name => write(H, name, K.p);
  return F;
}
