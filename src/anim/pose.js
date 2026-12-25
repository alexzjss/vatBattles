// Pose format + keyframe sampling. Hands travel on arcs around the shoulder, not straight lines.
import { EASE, clamp, lerp, TAU } from '../core/math.js'; import { TUNE } from '../combat/tuning.js';
export const NEUTRAL = {
  h: [0, .9, 0], hr: [0, 0, 0], s: [6, 0, 0], hd: [0, 0, 0], y: 0, sp: 0, flip: 0, point: 0, tilt: [0, 0],
  R: [-.25, 1.05, .25], L: [.25, 1.05, .25], Rp: [-.7, -.7, -.35], Lp: [.7, -.7, -.35], Rg: [.25, 1, .1], Lg: [-.25, 1, .1],
  RF: [-.17, 0, -.12, -25, 0], LF: [.17, 0, .14, 8, 0], w: [0, 1, .2], e: [0, -.2, 1], two: 0, arm: 0, grip: -.13, fR: 1, fL: 1, sheath: 0, hang: 0, pole: 0,
  kn: 0, am: 0, sw: [0, 8, 0, 8], // kn: knees straight ahead. am: arms placed by angle (sw: left swing and elbow bend, right swing and bend, in degrees)
};
const KEYS = Object.keys(NEUTRAL), SH = { R: [-.19, 1.4, 0], L: [.19, 1.4, 0] }, DIR = new Set(['w', 'e', 'Rg', 'Lg', 'Rp', 'Lp']);
export const clone = p => { const o = {}; for (const k of KEYS) o[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; return o; };
function arc(a, b, t, c) { // polar interpolation about c
  const p = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], q = [b[0] - c[0], b[1] - c[1], b[2] - c[2]], lp = Math.hypot(...p) || 1e-6, lq = Math.hypot(...q) || 1e-6; let d = [0, 1, 2].map(i => lerp(p[i] / lp, q[i] / lq, t)); const l = Math.hypot(...d); if (l < .15) return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; const L = lerp(lp, lq, t) / l; return d.map((x, i) => c[i] + x * L); }
export function mix(a, b, t, out = {}) {
  if (t <= 0) { for (const k of KEYS) out[k] = a[k]; return out; } if (t >= 1) { for (const k of KEYS) out[k] = b[k]; return out; }
  for (const k of KEYS) { const x = a[k], y = b[k]; if (x === y) { out[k] = x; continue; } if (typeof x === 'number') out[k] = lerp(x, y, t); else if (SH[k]) out[k] = arc(x, y, t, SH[k]); else if (DIR.has(k)) out[k] = arc(x, y, t, [0, 0, 0]); else { const n = Math.max(x.length, y.length), r = new Array(n); for (let i = 0; i < n; i++) r[i] = lerp(x[i] || 0, y[i] || 0, t); out[k] = r; } }
  return out;
}
const PASS = KEYS.filter(k => !DIR.has(k) && Array.isArray(NEUTRAL[k])), slope = (a, b, c, ta, tb) => { const p = (b - a) / ta, q = (c - b) / tb; return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
/** Keys joined by soft eases are passed through at speed (monotone cubic), so a wind-up never stops dead between drawings. */
function flow(K, i, u, out) {
  const a = K[i - 1], b = K[i], z = K[i - 2], y = K[i + 1], T = b.t - a.t, io = EASE.io, s0 = z && a.f === io && z.t < a.t, s1 = y && y.f === io && y.t > b.t; if (!s0 && !s1) return out; const u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2;
  for (const k of PASS) { const A = a.p[k], B = b.p[k]; if (A === B && (!s0 || z.p[k] === A) && (!s1 || y.p[k] === B)) continue; const n = Math.max(A.length, B.length), r = new Array(n); for (let q = 0; q < n; q++) { const x = A[q] || 0, w = B[q] || 0, m0 = s0 ? slope(z.p[k][q] || 0, x, w, a.t - z.t, T) : 0, m1 = s1 ? slope(x, w, y.p[k][q] || 0, T, y.t - b.t) : 0; r[q] = h0 * x + h1 * T * m0 + h2 * w + h3 * T * m1; }
    const c = SH[k]; if (c) { const e = v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]), l = e(r) || 1, L = lerp(e(A), e(B), h2) / l; if (l > .15) for (let q = 0; q < 3; q++) r[q] = c[q] + (r[q] - c[q]) * L; } out[k] = r; }
  return out;
}
/** The edge leads the blade (hasuji): every drawing of a swing turns the edge to where the tip goes next. A key that writes its own `e`, or a tip that barely moves sideways, keeps the edge it has. */
function edges(K) {
  const tip = p => [0, 1, 2].map(i => p.R[i] + p.w[i] / Math.hypot(...p.w) * .8), T = K.map(k => tip(k.p)), seg = i => { const a = T[i], b = T[i + 1]; return b ? b.map((v, j) => v - a[j]) : null; }; let last = K[0].p.e;
  for (let i = 0; i < K.length - 1; i++) { if (K[i].e) { last = K[i].p.e; continue; } const w = K[i].p.w, n = Math.hypot(...w), u = w.map(v => v / n), out = seg(i), into = i ? seg(i - 1) : null, big = d => d && Math.hypot(...d) > .45; let d = big(out) && big(into) ? out.map((v, j) => v / Math.hypot(...out) + into[j] / Math.hypot(...into)) : big(out) ? out : big(into) ? into : null; if (d) { const c = d[0] * u[0] + d[1] * u[1] + d[2] * u[2]; d = d.map((v, j) => v - c * u[j]); const l = Math.hypot(...d); if (l > .2) last = d.map(v => v / l); } K[i].p = { ...K[i].p, e: last }; }
}
/** A clip is [{t, e:ease, ...partial pose}], partial keys inherit from the previous key, first key from `base`. */
export function clip(base, keys, o = {}) { let prev = base; const K = keys.map(({ t, ease = 'io', ...p }) => { prev = { ...prev, ...p }; return { t, f: EASE[ease], p: prev, e: !!p.e }; }); if (base.arm && !o.thrust) edges(K); return { K, dur: o.dur ?? K[K.length - 1].t, blend: o.blend ?? .07, loop: !!o.loop, ...o }; }
export function sample(c, t, out = {}) {
  const K = c.K; if (c.loop) t %= c.dur; if (t <= K[0].t) return mix(K[0].p, K[0].p, 0, out); for (let i = 1; i < K.length; i++) if (t < K[i].t) { const a = K[i - 1], b = K[i], u = clamp((t - a.t) / (b.t - a.t || 1e-6)); mix(a.p, b.p, b.f(u), out); return b.f === EASE.io && u > 0 && u < 1 ? flow(K, i, u, out) : out; } return mix(K[K.length - 1].p, K[K.length - 1].p, 0, out);
}
/** Anime timing: linger on the wind-up, snap through the swing, linger on the contact pose. Time is bent only around each hit
 *  and is unchanged AT the hit, so parry timing and damage frames do not move. */
export function snapTime(t, hits, w) {
  for (let i = 0; i < hits.length; i++) { const h = hits[i], a = Math.min(w, (h - (i ? hits[i - 1] : 0)) * .45), b = i + 1 < hits.length ? Math.min(w, (hits[i + 1] - h) * .45) : w; if (t > h - a && t <= h) return h - a * ((h - t) / a) ** .62; if (t > h && t < h + b) return h + b * ((t - h) / b) ** 1.9; }
  return t;
}
/** Weight in a blow, laid over the drawn keys: the hips turn before the shoulders, the body loads back and low, then drives through, and the rear heel leaves the floor.
 *  The blow keeps its drawing (the arms ride with the hips) and the times of its hits. */
function weigh(P, c, t, hits, m) {
  if (P.y > .02 || P.LF[1] > .08 || P.RF[1] > .08) return P; // in the air there is nothing to push from
  const W = TUNE.anim.weight, bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin((x - a) / (b - a) * Math.PI) ** 2;
  let load = 0, drive = 0, reach = 0, lift = 0; const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }; for (const h of hits) { const u = t - h; load = Math.max(load, bump(u, -.24, -.02)); drive = Math.max(drive, bump(u, -.07, .2)); reach = Math.max(reach, ease((u + .14) / .14) * (1 - ease((u - .14) / .22))); lift = Math.max(lift, bump(u, -.14, 0)); }
  const A = sample(c, snapTime(t + W.lead, hits, TUNE.anim.snap)), d = clamp((A.hr[1] + A.s[1] - P.hr[1] - P.s[1]) * W.twist, -W.most, W.most);
  if (!load && !drive && !reach && Math.abs(d) < .5) return P;
  const o = { ...P, hr: [P.hr[0] + drive * W.bend * m, P.hr[1] + d, P.hr[2]], s: [P.s[0], P.s[1] - d, P.s[2]] }; // the chest ends where it was drawn
  o.h = [P.h[0], Math.max(Math.min(P.h[1], .58), P.h[1] - (load * W.sink + drive * W.drop) * m), P.h[2] + (drive * W.fwd - load * W.back) * m];
  for (const k of ['R', 'L']) o[k] = P[k].map((v, i) => v + o.h[i] - P.h[i]); // the arms ride with the body, so the blow keeps its shape
  const rear = P.LF[2] < P.RF[2] ? 'LF' : 'RF', F = P[rear].slice(); F[4] = (F[4] || 0) + drive * W.heel; F[3] = (F[3] || 0) + d * .4; o[rear] = F;
  const front = rear === 'LF' ? 'RF' : 'LF', S = TUNE.anim.step, G = P[front].slice(); G[1] += lift * S.lift * m; G[2] += reach * S.reach * m; o[front] = G; return o; // the leading foot goes out with the blow and stamps
}
/** A weapon has mass: past the contact it runs on the way it was going and is hauled back. Nothing is added at the hit itself or before it. */
function carryOn(P, c, t, hits, heft) {
  const F = TUNE.anim.follow; let h = -1; for (const x of hits) if (t > x && t < x + F.time) h = x; if (h < 0) return P;
  const u = (t - h) / F.time, e = Math.sin(Math.PI * u ** .6) * (1 - u * .5) * heft, A = sample(c, h - .05), B = sample(c, h), most = F.most * heft;
  const d = [0, 1, 2].map(i => B.R[i] - A.R[i]), l = Math.hypot(...d), k = l > 0 ? Math.min(F.arm * e, most / l) : 0, o = { ...P };
  o.R = P.R.map((v, i) => v + d[i] * k); if (P.two > .5) o.L = P.L.map((v, i) => v + d[i] * k);
  o.w = P.w.map((v, i) => v + clamp((B.w[i] - A.w[i]) * F.blade * e, -.45, .45));
  o.s = [P.s[0], P.s[1] + clamp((B.s[1] - A.s[1]) * .35 * e, -14, 14), P.s[2]]; o.h = [P.h[0] + d[0] * k * .3, P.h[1] - Math.abs(e) * .025, P.h[2] + d[2] * k * .3];
  return o;
}
/** What keeps a fighter from looking like a statue or a wind-up toy. At rest the weight passes from leg to leg, the chest and
 *  shoulders breathe, the eyes wander and the point of the weapon is never quite still. On the move the hips ride over the leg
 *  that holds him and the body leans out of a start, back into a stop and into a turn. Planted feet are never moved. */
function alive(P, t, ph, k, pull, side) {
  const LN = TUNE.anim.lean;
  const rest = clamp(1 - k * 4), go = clamp(k * 2), a = Math.sin(t * .37), b = Math.sin(t * .23 + 1.7), br = Math.sin(t), late = Math.sin(t - .7), sn = Math.sin(ph);
  const h = [P.h[0] + rest * a * .026 - go * sn * .028 * (1 - (P.kn || 0)), P.h[1] - rest * (a * a * .012 + br * .004) - Math.abs(pull) * .045, P.h[2] + rest * b * .012 - pull * .03];
  const hr = [P.hr[0] + pull * LN.pull, P.hr[1] + rest * b * 2.2, P.hr[2] + rest * a * 2.4 + go * sn * 3.5 * (1 - (P.kn || 0)) - side * LN.side];
  const s = [P.s[0] + rest * br * 1.6 + pull * 5, P.s[1] - rest * b * 1.6, P.s[2] - rest * a * 2.2 - go * sn * 2.5 - side * 3];
  const hd = [P.hd[0] - rest * late * 1.2 - pull * 7, P.hd[1] + rest * Math.sin(t * .19) * 5, P.hd[2] + side * 4];
  const move = (v, x, y, z) => [v[0] + x, v[1] + y, v[2] + z], dx = h[0] - P.h[0];
  const R = move(P.R, dx * .5 + rest * b * .006, rest * late * .012, rest * a * .008), L = P.two > .5 ? move(P.L, dx * .5 + rest * b * .006, rest * late * .012, rest * a * .008) : move(P.L, dx * .5 - rest * a * .008, rest * Math.sin(t - 1.2) * .016, rest * b * .012);
  const w = P.w && rest ? [P.w[0] + rest * Math.sin(t * .53) * .035, P.w[1] + rest * late * .03, P.w[2]] : P.w;
  return { ...P, h, hr, s, hd, R, L, w };
}
/** Spent: the chest heaves, the back bends, the head hangs and the arms and point of the weapon come down. Only between actions. */
function weary(P, t, k) {
  const br = Math.sin(t), up = (br + 1) / 2;
  const o = { ...P, h: [P.h[0], P.h[1] - (.06 - up * .02) * k, P.h[2]], hr: [P.hr[0] + 6 * k, P.hr[1], P.hr[2]], s: [P.s[0] + (14 - up * 9) * k, P.s[1], P.s[2]], hd: [P.hd[0] + (8 + br * 5) * k, P.hd[1], P.hd[2]] };
  o.R = [P.R[0], P.R[1] - (.11 - up * .03) * k, P.R[2]]; o.L = [P.L[0], P.L[1] - (.11 - up * .03) * k, P.L[2]]; if (P.w) o.w = [P.w[0], P.w[1] - .3 * k, P.w[2]];
  return o;
}
/** A foot on the floor stays on that spot of the floor while the body moves over it, until it lifts or is left too far behind.
 *  `who` keeps the two spots. pos, yaw, scale: where the body stands. on: false lets both go, smoothly. */
export function plant(who, P, pos, yaw, scale, dt, on) {
  const M = who.feet ||= { LF: { off: [0, 0] }, RF: { off: [0, 0] } }, c = Math.cos(yaw), s = Math.sin(yaw), ease = Math.exp(-16 * dt); let out = P;
  for (const k of ['LF', 'RF']) {
    const F = P[k], S = M[k]; let held = false;
    if (on && F[1] < .02) {
      if (S.at) { const dx = (S.at[0] - pos.x) / scale, dz = (S.at[1] - pos.z) / scale, x = dx * c - dz * s - F[0], z = dx * s + dz * c - F[2]; if (Math.hypot(x, z) <= TUNE.plant.most) { S.off[0] = x; S.off[1] = z; held = true; } else S.at = null; }
      else { const x = (F[0] + S.off[0]) * scale, z = (F[2] + S.off[1]) * scale; S.at = [pos.x + x * c + z * s, pos.z - x * s + z * c]; held = true; }
    } else S.at = null;
    if (!held) { S.off[0] *= ease; S.off[1] *= ease; }
    if (Math.abs(S.off[0]) + Math.abs(S.off[1]) > .002) { if (out === P) out = { ...P }; const f = F.slice(); f[0] += S.off[0]; f[2] += S.off[1]; out[k] = f; }
  }
  return out;
}
/* The run of a person, drawn by phases. A foot on the floor goes back exactly as fast as the body goes on, so it does not slide: that lasts
 * TOUCH metres of each cycle, and the rest is its way through the air: the heel kicks up behind, the knee comes through, the foot reaches and lands. */
const TOUCH = .92;
/** [part of the way through the air, place from the back (0) to the front (1), height: share of the kick, pitch of the foot] */
const SWING = [[0, 0, 0, 40], [.24, .04, 1, 72], [.5, .48, .72, 34], [.78, 1.06, .36, -4], [1, 1, 0, -10]];
function spline(u, k) { let i = 1; while (i < SWING.length - 1 && u > SWING[i][0]) i++; const a = SWING[i - 1], b = SWING[i], p = SWING[i - 2] || a, n = SWING[i + 1] || b, T = b[0] - a[0], t = (u - a[0]) / T, t2 = t * t, t3 = t2 * t, m0 = (b[k] - p[k]) / (b[0] - p[0]) * T, m1 = (n[k] - a[k]) / (n[0] - a[0]) * T; return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * m1; }
/* what each keeps of himself. lean: degrees more of body thrown forward. knee: height of the kick. free, other: swing of the left arm and of the right. wide: how far out the hands go.
 * dart (Shinkai, the plain run): the blade arm quiet. sprint (Thomas): upright, knees high, both fists pumping. shinobi (Mikhail): thrown forward, low, the arms held back and quiet */
const RUNS = { dart: {}, sprint: { lean: -3, knee: 1.12, free: 1.15, other: 1.15, wide: .02 }, shinobi: { lean: 9, knee: .95, free: .6, other: .5, back: -.14, wide: .05 } };
function natural(P, S, phase, sp, L, dx, dz, w, { lean = 0, knee = 1, free = 1, other = .7, back: trail = 0, wide = 0 } = {}) {
  const fast = clamp((sp - 5.5) / 3.5), duty = Math.min(.6, TOUCH / L), front = .34, back = front - TOUCH, kick = lerp(.30, .46, fast) * knee, cyc = (((phase / TAU) % 1) + 1) % 1;
  const foot = (side, off) => { const u = (cyc + off) % 1; let z, y = 0, pitch;
    if (u < duty) { const k = u / duty; z = front - TOUCH * k; pitch = k < .18 ? -10 * (1 - k / .18) : k > .6 ? 40 * (k - .6) / .4 : 0; }
    else { const k = (u - duty) / (1 - duty); z = back + TOUCH * spline(k, 1); y = Math.max(0, spline(k, 2)) * kick; pitch = spline(k, 3); }
    return [side * .105 + dx * z, y, dz * z, side * 5, pitch]; };
  const swing = Math.cos(cyc * TAU - .25), turn = Math.sin(cyc * TAU), bounce = -Math.cos((cyc - duty / 2) * TAU * 2); /* lowest as the weight is over the planted foot */
  const to = (key, v) => { P[key] = v.map((q, i) => lerp(P[key][i] || 0, q, w)); };
  to('LF', foot(1, 0)); to('RF', foot(-1, .5));
  to('h', [0, S.h[1] * .25 + .66 + bounce * lerp(.022, .034, fast), .02]); to('hr', [lerp(5, 10, fast) + lean, -turn * 6, 0]); to('s', [lerp(3, 6, fast), turn * 11, 0]); to('hd', [lerp(-4, -9, fast) - lean, -turn * 3, 0]);
  // the arms against the legs, elbows bent: the free one swings through, the one with the blade less and keeps it low and behind
  const fwd = a => Math.max(0, a), arm = (side, a, amp) => [side * (.27 + wide - .05 * fwd(a)), 1.03 + .17 * fwd(a) * amp + .02 * fast, -.03 + trail + a * lerp(.24, .34, fast) * amp];
  to('L', arm(1, -swing, free)); to('R', arm(-1, swing, other)); to('Lp', [.35, -.25, -1]); to('Rp', [-.35, -.25, -1]); to('w', [-.18, -.42, -.89]);
  if (w > .5) { P.two = 0; P.fL = .6; }
}
/* The loose gait (TUNE.gait), after how people really walk and run: the feet travel close to the middle line with the knees ahead; walking, the arms
 * hang long and swing from the shoulder, the elbow barely giving; running, the elbow folds beside the ribs. */
const WALK = { duty: .6, track: .08, lift: .1 }, RUN_AT = [3, 4.6] /* m/s where the walk becomes a run */;
const runShare = sp => clamp((sp - RUN_AT[0]) / (RUN_AT[1] - RUN_AT[0])), walkL = sp => clamp(.85 + .32 * sp, 1, 1.75);
function loose(P, S, phase, sp, L, dx, dz, w, { lean = 0, knee = 1, free = 1, other = .7 } = {}) {
  const r = runShare(sp), fast = clamp((sp - 5.5) / 3.5), cyc = (((phase / TAU) % 1) + 1) % 1;
  const walk = (side, off) => { const u = (cyc + off) % 1, D = WALK.duty, span = Math.min(.9, D * L); let z, y = 0, pitch;
    if (u < D) { const k = u / D; z = span * (.5 - k); pitch = k < .18 ? -14 * (1 - k / .18) : k > .65 ? 36 * (k - .65) / .35 : 0; }
    else { const k = (u - D) / (1 - D), e = k * k * (3 - 2 * k); z = span * (e - .5); y = Math.sin(Math.PI * k ** .8) * WALK.lift; pitch = lerp(36, -14, e); }
    return [side * WALK.track + dx * z, y, dz * z, side * 3, pitch]; };
  const run = (side, off) => { const u = (cyc + off) % 1, duty = Math.min(.6, TOUCH / L), front = .34, back = front - TOUCH; let z, y = 0, pitch;
    if (u < duty) { const k = u / duty; z = front - TOUCH * k; pitch = k < .18 ? -10 * (1 - k / .18) : k > .6 ? 40 * (k - .6) / .4 : 0; }
    else { const k = (u - duty) / (1 - duty); z = back + TOUCH * spline(k, 1); y = Math.max(0, spline(k, 2)) * lerp(.28, .44, fast) * knee; pitch = spline(k, 3); }
    return [side * .07 + dx * z, y, dz * z, side * 2, pitch]; };
  const both = (a, b) => a.map((v, i) => lerp(v, b[i], r)), foot = (side, off) => r <= 0 ? walk(side, off) : r >= 1 ? run(side, off) : both(walk(side, off), run(side, off));
  const swing = Math.cos(cyc * TAU - .25), turn = Math.sin(cyc * TAU), fwd = a => Math.max(0, a);
  const bounce = -Math.cos((cyc - Math.min(.6, TOUCH / L) / 2) * TAU * 2), over = Math.cos((cyc - WALK.duty / 2) * TAU * 2); // running he is lowest over the planted foot, walking he is highest
  const to = (key, v) => { P[key] = v.map((q, i) => lerp(P[key][i] || 0, q, w)); };
  to('LF', foot(1, 0)); to('RF', foot(-1, .5));
  to('h', [0, lerp(.9 + over * .016, .875 + bounce * lerp(.022, .032, fast), r), .02]);
  to('hr', [lerp(2, lerp(5, 9, fast) + lean, r), -turn * lerp(4, 6, r), 0]); to('s', [lerp(2, lerp(3, 6, fast), r), turn * lerp(6, 10, r), 0]); to('hd', [lerp(0, lerp(-4, -8, fast) - lean, r), -turn * 2, 0]);
  // each arm goes against the leg of its side; the one with the blade swings less
  const arm = (a, amp, blade) => { const wa = [a * 24 * amp, 12 + 14 * fwd(a)]; const ru = blade ? [-10 + a * 20 * amp, 48 + 8 * fwd(a)] /* the hand with the blade stays low by the hip, or the steel would cross his own body */ : [-6 + a * lerp(32, 42, fast) * amp, 68 + 18 * fwd(a)]; return [lerp(wa[0], ru[0], r), lerp(wa[1], ru[1], r)]; };
  to('sw', [...arm(-swing, free), ...arm(swing, other, true)]);
  to('w', [lerp(-.16, -.42, r), lerp(-.75, -.55, r), lerp(-.66, -.72, r)]); // running, the point goes out past the hip and the coat
  P.am = w; P.kn = w; if (w > .5) { P.two = 0; P.fL = .45; }
}
/** Layered animator: locomotion base + one full-body action with cross-fade from whatever was on screen. */
/** Standing still, out of any action, a fighter straightens up and lets both arms hang long (hang: rig.js). Whoever is sat, knelt or bent low by his stance keeps it. */
function atEase(P, k) {
  const R = { ...P, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [P.s[0] * .15, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
  return mix(P, R, EASE.io(k));
}
/** seconds of standing before the guard is let down, and how long that takes */
const EASE_AFTER = .9, EASE_IN = .6;
export class Animator {
  constructor(stance, style) { this.stance = stance; this.style = style; this.cur = clone(stance); this.from = null; this.k = 1; this.kd = .1; this.clip = null; this.t = 0; this.rate = 1; this.phase = 0; this.mv = [0, 0]; this.breath = Math.random() * 6; this.kick = [0, 0, 0]; this.kv = [0, 0, 0]; this.mass = 1; this.steps = 0; this.beat = 0; }
  /** what is on screen keeps moving while the next action takes over */
  carry() { this.from = clone(this.cur); this.from.sp -= 360 * Math.round(this.from.sp / 360); this.from.flip -= 360 * Math.round(this.from.flip / 360); /* a turn already made is not unwound */ this.fv = {}; if (this.prev && this.pdt > 0) for (const k of PASS) { const a = this.prev[k], b = this.cur[k]; if (a !== b) this.fv[k] = b.map((x, i) => clamp((x - (a[i] ?? x)) / this.pdt, -600, 600)); } }
  play(c, { rate = 1, blend, t = 0, hits = null } = {}) { if (this.weight && this.clip && this.hits && hits && blend === undefined) blend = Math.max(c.blend ?? .07, Math.min(.11, hits[0] / rate * .8)); /* from blow to blow without passing through the guard, and done before the hit */ this.carry(); this.grab = null; this.hits = hits; this.k = 0; this.kd = Math.max(blend ?? c.blend ?? .08, .02); this.clip = c; this.t = t; this.rate = rate; }
  stop(blend = .16) { if (!this.clip) return; if (this.weight && this.hits && blend > .1) blend = this.heft > 1 ? .36 : .28; this.carry(); this.k = 0; this.kd = blend; this.clip = null; }
  /** feet have just met the floor: the knees take it, more for a longer fall */
  land(k) { this.dip = clamp(k, .25, 1); this.dipT = 0; this.dipFor = .36 + this.dip * .26; }
  /** the weapon meets something: the drawing holds back by up to `back` seconds of the clip and catches up within `dur` */
  bite([back, dur]) { this.grab = { back, dur, t: 0 }; }
  impulse(p, y = 0, r = 0) { this.kv[0] += p; this.kv[1] += y; this.kv[2] += r; }
  loco(dt, vx, vz, maxV) { // velocity in local space
    let pull = 0, side = 0; // a body has mass: it takes a moment to get going and to stop, and leans into both
    if (this.weight && dt > 0) { const m = this.sv ||= [vx, vz], q = 1 - Math.exp(-13 * dt), ox = m[0], oz = m[1]; m[0] += (vx - m[0]) * q; m[1] += (vz - m[1]) * q; const a = this.acc ||= [0, 0], r = 1 - Math.exp(-9 * dt); a[0] += ((m[0] - ox) / dt - a[0]) * r; a[1] += ((m[1] - oz) / dt - a[1]) * r; vx = m[0]; vz = m[1]; pull = clamp(a[1] / maxV / 6, -1, 1); side = clamp(a[0] / maxV / 6, -1, 1); }
    const S = this.stance, sp = Math.hypot(vx, vz), k = clamp(sp / maxV), st = this.style; this.breath += dt * 2.1; const br = Math.sin(this.breath), P = { ...S };
    P.h = [S.h[0], S.h[1] + br * .006 - k * .03, S.h[2]]; P.s = [S.s[0] + br * 1.2, S.s[1], S.s[2]]; P.R = [S.R[0], S.R[1] + br * .010, S.R[2]]; P.L = [S.L[0], S.L[1] + br * .012, S.L[2]];
    if (k > .02) {
      const gait = TUNE.anim.gait, nat = !this.natural ? 0 : this.loose ? clamp((sp - .2) / .7) : clamp((sp - 1.2) / 1.6), runL = lerp(1.6, 3.6, clamp((sp - 1.5) / 4)) + 1.4 * clamp((sp - 5.5) / 3.5) /* metres of one cycle of a real runner */, stride_ = this.loose ? lerp(walkL(sp), runL, runShare(sp)) : runL, cycles = nat ? sp / stride_ : clamp(sp / lerp(gait.walk, gait.run, k), .9, 2.5) * (st.freq || 1.75) / 1.75; /* the legs go by the ground covered, so the feet slide less and the stride is long and heavy */ this.phase += dt * cycles * TAU; const beat = Math.floor(this.phase / Math.PI); if (beat !== this.beat) { this.beat = beat; if (k > .15) this.steps++; } const dx = vx / sp, dz = vz / sp, stride = (st.stride || .36) * Math.min(1, .35 + k * 1.1); const foot = (ph, side) => { const c = Math.cos(ph), s = Math.sin(ph); const lift = Math.max(0, s) * .2 * k; const f = -c * stride * (s > 0 ? 1 : 1); return [side * (.115 - .03 * k) + dx * f, lift, dz * f, lerp(side > 0 ? S.LF[3] : S.RF[3], clamp(Math.atan2(dx, Math.abs(dz) + .4) * 57 * Math.sign(dz || 1), -50, 50), k), Math.max(0, s) * 32 * k * Math.sign(dz + .2) + (s < 0 && c < 0 ? 14 * k : 0)]; };
      const a = foot(this.phase, 1), b = foot(this.phase + Math.PI, -1), m = Math.min(1, k * 3), L = (x, y) => x.map((q, i) => lerp(q, y[i] || 0, m)); P.LF = L([...S.LF, 0].slice(0, 5), a); P.RF = L([...S.RF, 0].slice(0, 5), b);
      const bob = Math.abs(Math.sin(this.phase)); P.h = [P.h[0] + dx * .04, P.h[1] - .02 + bob * .05 * k, dz * .07 * k]; P.hr = [S.hr[0] + dz * (st.lean || 14) * k, lerp(S.hr[1], Math.sin(this.phase) * 8, k * .8), -dx * 9 * k]; P.s = [P.s[0] + dz * 6 * k, lerp(S.s[1], -Math.sin(this.phase) * 12, k * .7), S.s[2]]; const sw = Math.sin(this.phase) * .06 * k; P.R = [P.R[0], P.R[1] + bob * .02, P.R[2] + sw]; P.L = [P.L[0], P.L[1] + bob * .02, P.L[2] - sw];
      // st.run: at full speed he runs instead of hurrying: long legs, heels up, the body thrown forward, arms swinging free and the blade trailing
      const r = st.run && nat < 1 ? clamp((k - .55) / .3) : 0;
      if (r) {
        const c = Math.cos(this.phase), s = Math.sin(this.phase), leg = (ph, side) => [side * .1, Math.max(0, Math.sin(ph)) * .42, -Math.cos(ph) * .64 * dz - .06, 0, Math.max(0, Math.sin(ph)) * 55 + (Math.sin(ph) < 0 && Math.cos(ph) < 0 ? 22 : 0)];
        const to = (key, v) => { P[key] = v.map((q, i) => lerp(P[key][i] || 0, q, r)); };
        to('LF', leg(this.phase, 1)); to('RF', leg(this.phase + Math.PI, -1));
        to('h', [0, S.h[1] - .09 + Math.abs(s) * .09, .05]); to('hr', [24, -s * 9, 0]); to('s', [12, s * 14, 0]); to('hd', [-18, 0, 0]);
        to('R', [-.34, 1.0 + c * .07, .02 - c * .3]); to('L', [.3, 1.06 - c * .1, .08 + c * .38]); to('w', [-.25, -.25, -1]);
        // each hero his own run. sprint: upright, knees high, arms pumping. shinobi: folded forward, both arms streaming behind. dart: low and level, one hand forward
        if (st.gait === 'sprint') { to('h', [0, S.h[1] - .04 + Math.abs(s) * .1, .02]); to('hr', [10, -s * 14, 0]); to('s', [6, s * 20, 0]); to('hd', [-6, 0, 0]); to('R', [-.26, 1.14 + c * .22, .08 - c * .38]); to('L', [.26, 1.14 - c * .22, .08 + c * .38]); }
        else if (st.gait === 'shinobi') { to('h', [0, S.h[1] - .02 + Math.abs(s) * .06, .14]); to('hr', [42, -s * 7, 0]); to('s', [22, s * 8, 0]); to('hd', [-46, 0, 0]); to('R', [-.42, 1.02 + s * .02, -.46]); to('L', [.42, 1.02 - s * .02, -.46]); to('w', [-.12, -.10, -1]); }
        else if (st.gait === 'dart') { to('h', [0, S.h[1] - .12 + Math.abs(s) * .05, .12]); to('hr', [32, -16, 0]); to('s', [16, -10 + s * 6, 0]); to('hd', [-32, 16, 0]); to('R', [-.40, .94, -.34]); to('L', [.14, 1.12, .40]); to('w', [-.20, -.14, -1]); }
        if (r > .5) P.two = 0;
      }
      if (nat && this.loose) loose(P, S, this.phase, sp, stride_, dx, dz, nat, RUNS[st.gait]); else if (nat) natural(P, S, this.phase, sp, stride_, dx, dz, nat, RUNS[st.gait]);
      { const u = (this.phase / Math.PI) % 1, take = u < .45 ? Math.sin(u / .45 * Math.PI) : 0; P.h = [P.h[0], P.h[1] - gait.sink * k * take * this.mass, P.h[2]]; } // the hips give as the foot takes the weight
    }
    return this.weight ? alive(P, this.breath, this.phase, k, pull, side) : P;
  }
  update(dt, vx = 0, vz = 0, maxV = 5) {
    let P; if (this.clip) { this.t += dt * this.rate; let now = this.t; const G = this.grab; if (G) { G.t += dt; if (G.t >= G.dur) this.grab = null; else now = Math.max(0, now - G.back * Math.sin(Math.PI * (G.t / G.dur) ** .6)); } const at = this.hits ? snapTime(now, this.hits, TUNE.anim.snap) : now; P = sample(this.clip, at); if (this.weight && this.hits) P = carryOn(weigh(P, this.clip, at, this.hits, this.mass), this.clip, now, this.hits, (this.heft || 1) * this.mass); if (this.clip.additiveBreath !== false) this.breath += dt; } else P = this.loco(dt, vx, vz, maxV);
    { const c = this.clip, idle = (!c || (c.rest && this.t >= c.dur)) && Math.hypot(vx, vz) < maxV * .04 && this.stance.h[1] >= .62; this.still = idle ? (this.still || 0) + dt : 0; const to = clamp((this.still - (c ? 0 : EASE_AFTER)) / EASE_IN); if (to > 0) P = atEase(P, to); }
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / this.kd); const e = Math.exp(-9 * dt); for (const k in this.fv) { const v = this.fv[k], q = this.from[k] = this.from[k].slice(); for (let i = 0; i < q.length; i++) { q[i] += (v[i] || 0) * dt; v[i] *= e; } } P = mix(this.from, P, lerp(EASE.io(this.k), EASE.out(this.k), .5)); }
    this.prev = this.cur; this.pdt = dt; this.cur = P; let out = P;
    this.worn = (this.worn || 0) + ((this.tired || 0) - (this.worn || 0)) * (1 - Math.exp(-3 * dt));
    if (this.worn > .02 && !this.clip) out = P = weary(P, this.pant = (this.pant || 0) + dt * (3 + this.worn * 4), this.worn);
    if (this.dip) { this.dipT += dt; const u = this.dipT / this.dipFor; if (u >= 1) this.dip = 0; else { const e = Math.sin(Math.PI * Math.min(1, u ** .6)) * this.dip; out = P = { ...P, h: [P.h[0], Math.max(.46, P.h[1] - .34 * e), P.h[2]], hr: [P.hr[0] + 14 * e, P.hr[1], P.hr[2]], s: [P.s[0] + 18 * e, P.s[1], P.s[2]], R: [P.R[0], P.R[1] - .16 * e, P.R[2]], L: [P.L[0], P.L[1] - .16 * e, P.L[2]] }; } }
    { // overlap: chest, then head, then the free hand arrive a beat after the hips
      const a = P.hr[1], b = P.hr[0], l = this.lag ||= [a, b, a]; l[0] = lerp(l[0], a, 1 - Math.exp(-20 * dt)); l[1] = lerp(l[1], b, 1 - Math.exp(-16 * dt)); l[2] = lerp(l[2], a, 1 - Math.exp(-11 * dt)); const c = (x, m) => clamp(x, -m, m), d0 = c(a - l[0], 40), d1 = c(b - l[1], 30), d2 = c(a - l[2], 50);
      if (Math.abs(d0) + Math.abs(d1) + Math.abs(d2) > .1) out = P = { ...P, s: [P.s[0] - d1 * .4, P.s[1] - d0 * .38, P.s[2] + d0 * .06], hd: [P.hd[0] - d1 * .3, P.hd[1] - d2 * .16, P.hd[2]], L: P.two > .5 ? P.L : [P.L[0] - d2 * .0022, P.L[1] - Math.abs(d1) * .001, P.L[2]] }; } // springy hit reaction layered on top
    for (let i = 0; i < 3; i++) { this.kv[i] += (-this.kick[i] * 420 - this.kv[i] * 22) * dt; this.kick[i] += this.kv[i] * dt; } if (Math.abs(this.kick[0]) + Math.abs(this.kick[1]) + Math.abs(this.kick[2]) > .05) out = { ...P, s: [P.s[0] + this.kick[0], P.s[1] + this.kick[1], P.s[2] + this.kick[2]], hd: [P.hd[0] + this.kick[0] * .8, P.hd[1] + this.kick[1] * .6, P.hd[2]] };
    return out;
  }
  get done() { return !this.clip || (!this.clip.loop && this.t >= this.clip.dur); }
}
