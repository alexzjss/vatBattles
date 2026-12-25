// IK-driven skeleton. Poses are authored as hand/foot targets + torso rotations in character space.
import * as THREE from 'three';
import { DEG, V, clamp, lerp } from '../core/math.js'; import { near } from './body.js'; import { Sheath } from './sheath.js';
const Q = () => new THREE.Quaternion(), M = () => new THREE.Matrix4();
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const side = s => ['clav', 'up', 'ut', 'fo', 'fw', 'ha', 'th', 'sh', 'ft', 'to'].map(b => b + s).concat([0, 1, 2, 3, 4].flatMap(f => [0, 1, 2].map(j => `f${f}${j}${s}`)));
/** 56 joints: spine chain, clavicles, limbs with twist bones, toes and all fifteen finger joints per hand. */
export const BONES = ['hips', 'spine', 'mid', 'chest', 'neck', 'head', ...side('L'), ...side('R')];
/** joint hierarchy; twist bones and fingers hang off the limb they follow */
export const PARENT = { hips: null, spine: 'hips', mid: 'spine', chest: 'mid', neck: 'chest', head: 'neck' };
for (const s of ['L', 'R']) { Object.assign(PARENT, { ['clav' + s]: 'chest', ['up' + s]: 'clav' + s, ['ut' + s]: 'up' + s, ['fo' + s]: 'up' + s, ['fw' + s]: 'fo' + s, ['ha' + s]: 'fo' + s, ['th' + s]: 'hips', ['sh' + s]: 'th' + s, ['ft' + s]: 'sh' + s, ['to' + s]: 'ft' + s }); for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) PARENT[`f${f}${j}${s}`] = j ? `f${f}${j - 1}${s}` : 'ha' + s; }
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const _fm = M(), _gm = M(), _m = M(), _a = V(), _b = V(), _c = V(), _e = new THREE.Euler();
/** quaternion whose local axes (x,y,z) map to an orthonormal frame built from a primary dir (y) and a hint (z) */
function frame(dir, hint, out) { _b.copy(dir).normalize(); _a.crossVectors(_b, hint); if (_a.lengthSq() < 1e-6) _a.crossVectors(_b, Math.abs(_b.y) < .9 ? Y : X); _a.normalize(); _c.crossVectors(_a, _b); _m.makeBasis(_a, _b, _c); return out.setFromRotationMatrix(_m); }
export { frame };
const _d = V(0, -1, 0), _u = V(), _f = V(), _r = V(), _l = V(), _k = V(), _s = Q(), _ic = Q();
const over = (x, m) => Math.max(0, x - m), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = x => x * x * (3 - 2 * x);
/** Human joint limits, in degrees. Every pose goes through them, whatever the clip asks for. */
export const JOINT = { elbow: 146, knee: 148, pronation: 82, wristUp: 22, wristDown: 42, gripOpen: 40, gripClose: 12, gripTurn: 72, gripBack: 8, neckYaw: 74, neckPitch: 48, neckRoll: 34, footTwist: 38, footBend: 54, speed: 2400, roll: 24, hipFlex: 130, hipExt: 50, hipOut: 95, hipIn: 45 };
/** keep the turn of q about axis and its tilt away from it inside limits */
function cone(q, axis, turn, tilt) {
  const d = q.x * axis.x + q.y * axis.y + q.z * axis.z, a = wrap(2 * Math.atan2(d, q.w)), t = Q().setFromAxisAngle(axis, a), s = q.clone().multiply(t.clone().invert()); if (s.w < 0) s.set(-s.x, -s.y, -s.z, -s.w); const w = 2 * Math.acos(Math.min(1, s.w)); if (Math.abs(a) <= turn && w <= tilt) return q;
  if (w > tilt) s.slerp(Q(), 1 - tilt / w); return q.copy(s).multiply(t.setFromAxisAngle(axis, clamp(a, -turn, turn)));
}
/** How far a bent arm leaves the human range, in radians. u: upper arm, f: forearm, both in the chest's frame; sg: 1 left, -1 right.
 *  With the arm hanging, the forearm folds forward; it may turn about 60 degrees outwards (90 with the elbow lifted) and 95 inwards, never backwards. */
export function strain(u, f, sg) {
  const c = clamp(u.dot(f), -1, 1), bend = Math.min(1, Math.sqrt(1 - c * c) / .5); _s.setFromUnitVectors(_d, u); _r.set(0, 0, 1).applyQuaternion(_s); _l.crossVectors(u, _r).multiplyScalar(-sg);
  const a = Math.atan2(f.dot(_l), f.dot(_r)), up = clamp((u.y + .9) / .9), free = clamp((u.y - .15) / .45) * 1.6; // arms overhead have their own freedom
  return (over(a, 1.05 + .55 * up + free) + over(-a, 1.65 + free)) * bend + over(-u.z, .82) * 2.2 + over(-u.x * sg, .55) * 1.5;
}
/** what the arm finds comfortable: stay where it was, keep the forearm near neutral, let the elbow hang */
const EASE = [.2, .3, 2];
/** longer legs: stretch everything below the hip joint, raise everything above it */
/** half the thickness of a finger, and of the flesh between the knuckles and the palm's surface */
const GRIP = { finger: .0085, palm: .0125 };
const SOLID = ['pelvis', 'belly', 'chest', 'head', 'thighL', 'thighR', 'shinL', 'shinR'];
export const liftY = (y, l) => y < .92 ? y * (.92 + l) / .92 : y + l;
const _hang = new THREE.Vector3();
export class Rig {
  /** J: rest joints (T-pose). lift: how much longer the legs are than the reference the clips were authored on. */
  constructor(J, scale = 1, lift = 0, body = null, sheath = null) {
    this.lift = lift; this.body = body;
    this.J = J; this.scale = scale; this.pos = V(); this.yaw = 0; this.root = M();
    this.bones = BONES.map(n => { const b = new THREE.Bone(); b.name = n; b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; b.updateMatrixWorld = () => { }; return b; });
    this.p = BONES.map(n => J[n].clone()); this.q = BONES.map(Q);
    this.skeleton = new THREE.Skeleton(this.bones, BONES.map(n => M().makeTranslation(-J[n].x, -J[n].y, -J[n].z)));
    this.L = {};
    for (const s of ['L', 'R']) {
      this.L['up' + s] = J['up' + s].distanceTo(J['fo' + s]); this.L['fo' + s] = J['fo' + s].distanceTo(J['ha' + s]); this.L['th' + s] = J['th' + s].distanceTo(J['sh' + s]); this.L['sh' + s] = J['sh' + s].distanceTo(J['ft' + s]);
      const ad = J['fo' + s].clone().sub(J['up' + s]).normalize(), ld = J['sh' + s].clone().sub(J['th' + s]).normalize();
      this['arm0' + s] = frame(ad, V(0, 0, -1), Q()).invert(); this['leg0' + s] = frame(ld, Z, Q()).invert(); this['hand0' + s] = frame(ad, Z, Q()).invert(); this['ad' + s] = ad; this['ld' + s] = ld;
    }
    { // the tunnel of a closed hand: the handle lies against the palm, just behind the knuckles, and the fingers close round it
      const h = body?.weapon?.handle ?? .016, k = J.f20R.clone().lerp(J.f30R, .5).sub(J.haR), R = h + GRIP.finger; this.handle = h; this.palmR = k.add(V(Math.min(R * .8, J.f20R.distanceTo(J.f21R) * .62), -(h + GRIP.palm), 0)); this.palmL = this.palmR.clone().setX(-this.palmR.x); }
    this.weapon = { p: V(), q: Q(), m: M(), dir: V(0, 1, 0) }; this.nr = { n: V(), d: 0, s: 0, t: 0 }; this.t1 = V(); this.t2 = V(); this.wa = V(); this.wb = V(); if (body) { this.caps = Object.fromEntries(body.caps.map(c => [c.name, c])); this.vol = Object.fromEntries(body.caps.map(c => [c.name, { a: V(), b: V(), r: c.r }])); } this.mats = BONES.map(M); this.hand = { L: BI.haL, R: BI.haR }; this.sheath = sheath && body ? new Sheath(this, sheath) : null; this.hit = V(); this.look = null;
  }
  eul(r, q) { return q.setFromEuler(_e.set(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ')); }
  /** A hand asked to go where a bent arm cannot follow (behind the body, elbow in front) trails on a stretched arm instead. */
  trail(rootP, target, pole, l1, l2, sg) {
    const d = V().subVectors(target, rootP), L0 = d.length() || 1e-6, all = l1 + l2, L = clamp(L0, Math.abs(l1 - l2) + .02, all * .995), n = d.divideScalar(L0), p = pole.clone().addScaledVector(n, -pole.dot(n)); if (p.lengthSq() < 1e-5) return; p.normalize(); const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); _ic.copy(this.q[BI.chest]).invert();
    _u.copy(n).multiplyScalar(ca).addScaledVector(p, Math.sqrt(1 - ca * ca)); _f.copy(n).multiplyScalar(L).addScaledVector(_u, -l1).normalize().applyQuaternion(_ic); _u.applyQuaternion(_ic); let k = clamp(strain(_u, _f, sg) / .8); if (k <= 0) return; k = k * k * (3 - 2 * k);
    n.applyQuaternion(_ic); if (n.y > -.35) n.y += (-.35 - n.y) * k * .7; n.z = Math.max(n.z, n.z + (-.72 - n.z) * k * (n.z < -.72 ? 1 : 0)); if (n.x * sg < .3) n.x += (.3 * sg - n.x) * k; n.normalize().applyQuaternion(this.q[BI.chest]); target.copy(rootP).addScaledVector(n, Math.max(L, L + (all * .965 - L) * k));
  }
  /** Swing the elbow round the line shoulder-hand to the nearest place a real shoulder allows. A hand that has to point a weapon (kw) may also straighten or fold the arm: target moves along that line.
   *  The choice stays close to the one of the frame before. */
  human(rootP, target, pole, l1, l2, sg, w, kw = 0) {
    const all = l1 + l2, d = V().subVectors(target, rootP), L0 = clamp(d.length(), Math.abs(l1 - l2) + .02, all * .995), n = d.normalize(), p0 = pole.clone().addScaledVector(n, -pole.dot(n)); if (p0.lengthSq() < 1e-5) return pole; p0.normalize(); const p1 = V().crossVectors(n, p0); _ic.copy(this.q[BI.chest]).invert();
    const was = this.dt > 0 && this.pl?.[sg > 0 ? BI.upL : BI.upR]; const hE = V(), hH = V(); let L, ca, sa, far; const arm = x => { L = x; far = (x - L0) * (x > L0 ? 2.4 : 5); far *= far * (1 + 2.5 * (this.two || 0)); ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); sa = Math.sqrt(1 - ca * ca); };
    const cost = t => { _k.copy(p0).multiplyScalar(Math.cos(t)).addScaledVector(p1, Math.sin(t)); const stay = was ? (1 - _k.dot(was)) * EASE[0] : 0; let ease = 0; _u.copy(n).multiplyScalar(ca).addScaledVector(_k, sa); _f.copy(n).multiplyScalar(L).addScaledVector(_u, -l1).normalize(); let g = 0;
      if (kw > .01) { const c = w.dot(_f); _r.copy(w).addScaledVector(_f, -c); _l.copy(_k).negate().addScaledVector(_f, _k.dot(_f)); const s = _r.length(); if (s > .05 && _l.lengthSq() > 1e-6) { const a = Math.acos(clamp(_r.dot(_l) / (s * _l.length()), -1, 1)); g = over(a, 1.3) * s * kw * 2; ease = a * a * s * kw * EASE[1]; } g += over(-c, .5) * kw * 2; }
      if (this.vol) { hE.copy(rootP).addScaledVector(_u, l1); hH.copy(rootP).addScaledVector(n, L); g = Math.sqrt(g * g + this.touch(rootP, hE, hH, sg > 0 ? 'L' : 'R') * 4000); } const high = over(_u.y, Math.max(0, n.y) + .1) * EASE[2]; /* an elbow hangs unless the hand is overhead */ _f.applyQuaternion(_ic); _u.applyQuaternion(_ic); const e = strain(_u, _f, sg) * 5; return e * e + g * g + t * t * .3 + stay + far + ease + high; };
    arm(L0); let b = 0, m = cost(0), at = L0; if (m < .02) return pole; const st = .175, scan = () => { for (let i = 0; i <= 18; i++) for (const t of [i * st, -i * st]) { const c = cost(t); if (c < m) { m = c; b = t; at = L; } } }; scan();
    if (sg < 0 && kw > .5 && m > .15) for (let i = 1; i <= 8; i++) { const x = lerp(all * .55, all * .985, (i - 1) / 7); arm(x); if (far < m) scan(); }
    arm(at); for (let h = st / 2; h > .01; h /= 2) for (const t of [b + h, b - h]) { const c = cost(t); if (c < m) { m = c; b = t; } }
    if (at !== L0) target.copy(rootP).addScaledVector(n, at); return p0.multiplyScalar(Math.cos(b)).addScaledVector(p1, Math.sin(b));
  }
  /** where the solid parts named are right now */
  place(...names) { for (const n of names) { const c = this.caps[n], v = this.vol[n], b = BI[c.bone], j = this.J[c.bone]; for (const k of ['a', 'b']) v[k].copy(c[k]).sub(j).applyQuaternion(this.q[b]).add(this.p[b]); v.r = c.r; } }
  /** Moves a held weapon out of the body: a touch near the hand pushes the hand, a touch far from it turns the weapon. free: may the hand still move? */
  clear(palm, w, free, on, skin = .012) {
    const W = this.body?.weapon; if (!W || on < .5) return; const N = this.nr, a = V(), b = V(), x = V(), y = V();
    for (let it = 0; it < 6; it++) { let deep = .001, at = 0; const n = x; a.copy(palm).addScaledVector(w, W.lo); b.copy(palm).addScaledVector(w, W.hi); for (const k of SOLID) { const c = this.vol[k]; near(a, b, c.a, c.b, N); const d = W.r + skin + c.r - N.d; if (d > deep) { deep = d; at = lerp(W.lo, W.hi, N.s); n.copy(N.n); } } if (deep <= .001) return;
      const lever = Math.abs(at), m = free ? 1 : 0, i = 5, k = m + lever * lever * i; if (k < .02) return; if (free) palm.addScaledVector(n, deep * m / k); y.copy(n).addScaledVector(w, -n.dot(w)); w.addScaledVector(y, clamp(deep * lever * i / k, 0, .5) * Math.sign(at)).normalize(); }
  }
  /** what is still inside the body once the weapon has turned as far as it can */
  left(palm, w) { const N = this.nr, W = this.body.weapon, o = this.lf ||= { deep: 0, n: V() }; o.deep = 0; this.clear(palm, w, false, 1, .004); const a = V().copy(palm).addScaledVector(w, W.lo), b = V().copy(palm).addScaledVector(w, W.hi); for (const k of SOLID) { const c = this.vol[k]; near(a, b, c.a, c.b, N); let d = W.r + c.r - N.d; if (d > o.deep) { o.deep = d; o.n.copy(N.n); } near(palm, palm, c.a, c.b, N); d = .036 + c.r - N.d; if (d > o.deep) { o.deep = d; o.n.copy(N.n); } } return o; }
  /** how deep the forearm and hand of a free arm still are in the body */
  sunk(s) { const N = this.nr, o = this.lf ||= { deep: 0, n: V() }, E = this.p[BI['fo' + s]], H = V().copy(this['palm' + s]).applyQuaternion(this.q[BI['ha' + s]]).add(this.p[BI['ha' + s]]), F = this.caps['fore' + s].r; o.deep = 0; for (const k of SOLID) { const c = this.vol[k]; near(E, H, c.a, c.b, N); const d = (F + c.r - N.d) * Math.min(1, N.s * 1.6); if (d > o.deep) { o.deep = d; o.n.copy(N.n); } } return o; }
  /** Keeps a point (a hand) outside the body. */
  out(p, r) { const N = this.nr; for (let it = 0; it < 4; it++) { let any = 0; for (const k of SOLID) { const c = this.vol[k]; near(p, p, c.a, c.b, N); const d = r + c.r - N.d; if (d > .0005) { p.addScaledVector(N.n, d); any = 1; } } if (!any) return; } }
  /** When no turn of the elbow frees the arm, the hand gives way: moves target until the arm clears the body, eased over a few frames. */
  yield_(s, sh, target, solve) {
    const N = this.nr, U = this.caps['upper' + s].r * .8, F = this.caps['fore' + s].r, G = (this.gv ||= {}), was = this.dt > 0 && G[s], add = V(), E = V(), H = V(), l1 = this.L['up' + s], l2 = this.L['fo' + s], t0 = target.clone(); if (was) { add.copy(was).multiplyScalar(Math.exp(-14 * this.dt)); if (add.lengthSq() < 1e-7) add.set(0, 0, 0); add.applyQuaternion(this.q[BI.chest]); target.add(add); }
    let pole; for (let it = 0; it < 4; it++) { pole = solve(); if (it === 3) break; const d = V().subVectors(target, sh), L = clamp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .995), n = d.normalize(), p = V().copy(pole).addScaledVector(n, -pole.dot(n)).normalize(), ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); E.copy(sh).addScaledVector(n, l1 * ca).addScaledVector(p, l1 * Math.sqrt(1 - ca * ca)); H.copy(sh).addScaledVector(n, L);
      const m = this.t1.lerpVectors(sh, E, .55), mv = V(); let deep = .004; for (const k of SOLID) { const c = this.vol[k]; near(E, H, c.a, c.b, N); let x = F + .004 + c.r - N.d; if (x > deep) { deep = x; mv.copy(N.n).multiplyScalar(x * 1.1); } if (k[0] === 't' || k[0] === 's') continue; near(m, E, c.a, c.b, N); x = U + .002 + c.r - N.d; if (x > deep) { deep = x; mv.copy(N.n).multiplyScalar(x * 1.1); } }
      if (deep <= .004) break; target.add(mv); }
    add.subVectors(target, t0); if (add.length() > .16) { add.setLength(.16); target.copy(t0).add(add); pole = solve(); } G[s] = add.applyQuaternion(_ic.copy(this.q[BI.chest]).invert()).clone(); return pole;
  }
  /** how deep an arm bent like this sinks into the body, the other arm or the weapon */
  touch(A, E, H, s) {
    const N = this.nr, U = this.caps['upper' + s].r * .8, F = this.caps['fore' + s].r, m = this.t1.lerpVectors(A, E, .55); let g = 0; const add = d => { if (d > 0) g += d * d; };
    for (const k of SOLID) { const c = this.vol[k], arm = k[0] === 't' || k[0] === 's'; near(E, H, c.a, c.b, N); add(F + .006 + c.r - N.d); if (!arm) { near(m, E, c.a, c.b, N); add(U + .004 + c.r - N.d); } }
    if (s === 'L') for (const k of ['upperR', 'foreR']) { const c = this.vol[k]; near(E, H, c.a, c.b, N); add(F + c.r - N.d); near(m, E, c.a, c.b, N); add(U + c.r - N.d); }
    if (s === 'L' && this.armed) { const W = this.body.weapon; near(m, E, this.wa, this.wb, N); add(U + W.r - N.d); const q = this.t2.lerpVectors(E, H, .75); near(E, q, this.wa, this.wb, N); add(F + W.r - N.d); } return g;
  }
  /** Where the supporting hand holds the weapon: the grip the clip asks for, or the nearest place along the shaft this arm can hold. */
  slide(sh, hand, w, g) {
    const all = this.L.upL + this.L.foL; let b = g, m = 1e9; _ic.copy(this.q[BI.chest]).invert(); const lo = Math.min(g, Math.sign(g) * .12), hi = Math.max(g, Math.sign(g) * .12), long = Math.abs(g) > .3;
    for (let i = 0; i <= 12; i++) for (const side of long ? [1, -1] : [1]) { const x = (lo + (hi - lo) * i / 12) * side; _u.copy(hand).addScaledVector(w, x); let sunk = 0; if (this.vol) for (const k of SOLID) { const v = this.vol[k]; sunk = Math.max(sunk, .04 + v.r - near(_u, _u, v.a, v.b, this.nr).d); } _u.sub(sh); const L = _u.length(); _u.applyQuaternion(_ic); const c = over(L, all * .95) * 12 + over(all * .42, L) * 6 + over(-_u.z, .02) * 8 + over(-_u.x, .3) * 6 + sunk * 16 + Math.abs(x - g) * .6 + (this.dt > 0 && this.gr !== undefined ? Math.abs(x - this.gr) * .25 : 0); if (c < m) { m = c; b = x; } }
    return this.dt > 0 && this.gr !== undefined ? this.gr + clamp(b - this.gr, -14 * this.dt, 14 * this.dt) : b;
  }
  limb(rootP, target, pole, a, b, c, inv0, l1, l2) {
    const d = V().subVectors(target, rootP); let L = d.length(); const all = l1 + l2, sf = all * (a >= BI.upL && /^up/.test(BONES[a]) ? .035 * (1 - .94 * (this.hang || 0)) : .012), da = all - sf; if (L > da) { const q = da + sf * (1 - Math.exp(-(L - da) / sf)); d.multiplyScalar(q / L); L = q; } // the joint eases into full reach instead of snapping straight
    const mx = all * .9995, mn = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos((/^up/.test(BONES[a]) ? JOINT.elbow : JOINT.knee) * DEG)); if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < mn) { d.setLength(mn); L = mn; }
    const n = d.clone().normalize(), pl = pole.clone().addScaledVector(n, -pole.dot(n)); const was = (this.pl ||= {})[a]; if (pl.lengthSq() < 1e-5) pl.copy(was || V(0, -1, .01)); pl.normalize(); if (was && this.dt > 0) { pl.lerp(was, Math.exp(-(pl.dot(was) < .2 ? 14 : 30) * this.dt)); pl.addScaledVector(n, -pl.dot(n)); if (pl.lengthSq() < 1e-4) pl.crossVectors(n, Y); pl.normalize(); } this.pl[a] = pl.clone();
    const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const mid = rootP.clone().addScaledVector(n, l1 * ca).addScaledVector(pl, l1 * sa), end = rootP.clone().add(d);
    this.p[a].copy(rootP); this.p[b].copy(mid); this.p[c].copy(end); const u = mid.clone().sub(rootP), f = end.clone().sub(mid);
    frame(u, pl, this.q[a]).multiply(inv0); frame(f, pl, this.q[b]).multiply(inv0); return f.normalize();
  }
  /** The forearm lies along w and the hand comes as near to its place as the upper arm allows. */
  gauntlet(sh, t, w, P, sg) {
    const l1 = this.L.upR, l2 = this.L.foR, E = V().copy(t).addScaledVector(w, -l2).sub(sh); E.y -= .2; /* the elbow hangs unless the arm is raised */ if (E.lengthSq() < 1e-4) E.set(-.3, -1, 0); E.setLength(l1); const pole = E.clone(); t.copy(sh).add(E).addScaledVector(w, l2); if (this.vol) this.out(t, .06);
    let f = this.limb(sh.clone(), t.clone(), pole, BI.upR, BI.foR, BI.haR, this.arm0R, l1, l2); f = this.socket('R', f, sg); this.grip('R', f, V(...P.Rg), 0, w, V(...P.e)); return f;
  }
  /** Contact: an upper arm or forearm that ended up inside the body turns about its own joint until it only touches; the hand keeps aiming where it was. u, v: directions in the chest's frame. */
  contact(s, u, v, qc) {
    const N = this.nr, l1 = this.L['up' + s], l2 = this.L['fo' + s], A = this.p[BI['up' + s]], U = this.caps['upper' + s].r * .75, F = this.caps['fore' + s].r * .9, E = V(), H = V(), m = V(), H0 = V().copy(A).addScaledVector(_k.copy(u).applyQuaternion(qc), l1).addScaledVector(_k.copy(v).applyQuaternion(qc), l2), wu = u.clone().applyQuaternion(qc), wv = v.clone().applyQuaternion(qc); let any = false;
    for (let it = 0; it < 5; it++) { let hit = false; E.copy(A).addScaledVector(wu, l1); m.lerpVectors(A, E, .55);
      for (const k of ['chest', 'belly', 'pelvis', 'head']) { const c = this.vol[k]; near(m, E, c.a, c.b, N); const d = U + c.r - N.d; if (d > .002) { wu.addScaledVector(N.n, d / (l1 * (.55 + .45 * N.s))).normalize(); E.copy(A).addScaledVector(wu, l1); m.lerpVectors(A, E, .55); wv.subVectors(H0, E).normalize(); hit = true; } }
      H.copy(E).addScaledVector(wv, l2); for (const k of SOLID) { const c = this.vol[k]; near(E, H, c.a, c.b, N); const d = F + c.r - N.d; if (d > .002 && N.s > .12) { wv.addScaledVector(N.n, Math.min(.6, d / (l2 * Math.max(.3, N.s)))).normalize(); H.copy(E).addScaledVector(wv, l2); hit = true; } }
      if (!hit) break; any = true; }
    if (any) { _ic.copy(qc).invert(); u.copy(wu).applyQuaternion(_ic); v.copy(wv).applyQuaternion(_ic); }
  }
  /** The last word on the arm: whatever the clip, the blend or the smoothing asked for, the upper arm stays inside the shoulder's reach and the forearm on the side the elbow folds to. The hand gives way, never the joint. */
  socket(s, f, sg) {
    const { p, q } = this, A = BI['up' + s], E = BI['fo' + s], H = BI['ha' + s], qc = q[BI.chest], T = this.sk ||= {}; _ic.copy(qc).invert(); const u = p[E].clone().sub(p[A]).normalize().applyQuaternion(_ic), v = f.clone().applyQuaternion(_ic), u0 = u.clone(), v0 = v.clone(), live = this.dt > 0 && T['u' + s], most = JOINT.speed * DEG * this.dt;
    if (live) { const w = T['u' + s], g = u.angleTo(w); if (g > most) { _s.setFromUnitVectors(w, u); const o = Q().slerp(_s, most / g); _k.copy(w).applyQuaternion(o); v.applyQuaternion(_s.setFromUnitVectors(u, _k)); u.copy(_k); } }
    if (u.z < -.8 || u.x * sg < -.53) { u.z = Math.max(u.z, -.8); if (u.x * sg < -.53) u.x = -.53 * sg; const y = Math.sqrt(Math.max(0, 1 - u.z * u.z - u.x * u.x)); _k.copy(u); u.y = u.y < 0 ? -y : y; u.normalize(); v.addScaledVector(u, 0); }
    if (this.vol) this.contact(s, u, v, qc);
    (T['u' + s] ||= V()).copy(u);
    _s.setFromUnitVectors(_d, u); _r.set(0, 0, 1).applyQuaternion(_s); _l.crossVectors(u, _r).multiplyScalar(-sg); let e = Math.acos(clamp(v.dot(u), -1, 1)); const a = Math.atan2(v.dot(_l), v.dot(_r)); if (live) { const w = T['e' + s]; e = w + clamp(e - w, -most, most); } e = Math.min(e, JOINT.elbow * DEG); T['e' + s] = e; const c = Math.cos(e), sn = Math.sin(e), up = clamp((u.y + .9) / .9), free = clamp((u.y - .15) / .45) * 1.6, was = this.dt > 0 ? T[s] ?? a : a;
    let b = clamp(was + wrap(a - was), -1.62 - free, 1.02 + .55 * up + free); if (this.dt > 0) b = was + clamp(b - was, -most, most); T[s] = b = clamp(wrap(b), -1.62 - free, 1.02 + .55 * up + free);
    v.copy(u).multiplyScalar(c).addScaledVector(_r, sn * Math.cos(b)).addScaledVector(_l, sn * Math.sin(b)).normalize(); if (v.distanceToSquared(v0) + u.distanceToSquared(u0) < 1e-6) return f;
    u.applyQuaternion(qc); v.applyQuaternion(qc); p[E].copy(p[A]).addScaledVector(u, this.L['up' + s]); p[H].copy(p[E]).addScaledVector(v, this.L['fo' + s]); const n = p[H].clone().sub(p[A]).normalize(), pl = u.clone().addScaledVector(n, -u.dot(n)); if (pl.lengthSq() < 1e-5) pl.copy(this.pl[A]); pl.normalize();
    frame(u, pl, q[A]).multiply(this['arm0' + s]); frame(v, pl, q[E]).multiply(this['arm0' + s]); return v;
  }
  /** The hip: a thigh goes far forward, well out, little behind or across. One asked further takes the whole leg back with it. */
  hipLimit(s) {
    const { p, q } = this, H = BI['th' + s], K = BI['sh' + s], A = BI['ft' + s], sg = s === 'L' ? 1 : -1;
    const u = _u.copy(p[K]).sub(p[H]).normalize().applyQuaternion(_ic.copy(q[BI.hips]).invert()), flat = Math.hypot(u.x, u.z); if (flat < 1e-4) return;
    const from = Math.acos(clamp(-u.y, -1, 1)), c = u.z / flat, o = u.x * sg / flat, most = DEG / Math.hypot(c / (c > 0 ? JOINT.hipFlex : JOINT.hipExt), o / (o > 0 ? JOINT.hipOut : JOINT.hipIn)); if (from <= most) return;
    const k = Math.sin(most) / flat; _f.set(u.x * k, -Math.cos(most), u.z * k).applyQuaternion(q[BI.hips]); u.applyQuaternion(q[BI.hips]); _s.setFromUnitVectors(u, _f);
    for (const b of [K, A]) p[b].sub(p[H]).applyQuaternion(_s).add(p[H]);
    for (const b of [H, K, A]) q[b].premultiply(_s);
  }
  /** Solve pose -> bone matrices. */
  solve(P) {
    const { J, p, q } = this, B = BI, qa = Q(), t = V();
    const at = (child, parent) => p[B[child]].copy(J[child]).sub(J[parent]).applyQuaternion(q[B[parent]]).add(p[B[parent]]);
    const lf = this.lift; p[B.hips].set(P.h[0], P.h[1] + lf * clamp(P.h[1] / .8), P.h[2]); this.eul(P.hr, q[B.hips]);
    const part = P.s.map(v => v / 3);
    at('spine', 'hips'); q[B.spine].copy(q[B.hips]).multiply(this.eul(part, qa)); at('mid', 'spine'); q[B.mid].copy(q[B.spine]).multiply(this.eul(part, qa)); at('chest', 'mid'); q[B.chest].copy(q[B.mid]).multiply(this.eul(part, qa));
    at('neck', 'chest');
    // head keeps facing forward regardless of torso twist
    const hq = this.eul(P.hd, Q()); if (this.look) hq.premultiply(this.look); q[B.head].copy(q[B.chest]).slerp(hq, .85); { const r = _e.setFromQuaternion(qa.copy(q[B.chest]).invert().multiply(q[B.head]), 'YXZ'), J_ = JOINT, cl = (v, m) => clamp(v, -m * DEG, m * DEG); r.set(cl(r.x, J_.neckPitch), cl(r.y, J_.neckYaw), cl(r.z, J_.neckRoll), 'YXZ'); q[B.head].copy(q[B.chest]).multiply(qa.setFromEuler(r)); } q[B.neck].copy(q[B.chest]).slerp(q[B.head], .5); at('head', 'neck');
    const hg = P.hang > 0 ? Math.min(1, P.hang) : 0; this.hang = hg; // arms let down at ease: straight from the shoulder, a little out from the body, the weapon pointing down and ahead
    const W = this.weapon, wd = this._wdir(P); if (P.am > 0 && P.carry > 0) this.carried(P, wd, Math.min(1, P.am * P.carry)); if (hg) wd.lerp(P.pole > .5 ? _hang.set(-.07, .99, .10).normalize() /* a long pole stands in the hand, or it would go into the floor */ : _hang.set(-.16, -.8, .56).normalize(), hg).normalize(); this.two = P.two; // the weapon obeys the hand, the hand obeys the forearm, the forearm obeys the elbow
    const feet = this.stride(P);
    for (const s of ['R', 'L']) {
      const sg = s === 'L' ? 1 : -1;
      const hp = q[B.hips]; const hip = J['th' + s].clone().sub(J.hips).applyQuaternion(hp).add(p[B.hips]);
      const F = feet[s], fq = this.eul([F[4] || 0, F[3] || 0, 0], q[B['ft' + s]]).clone(); const ank = V(0, this.J['ft' + s].y, -.055).applyQuaternion(fq).add(V(F[0], F[1], F[2])); ank.y = Math.max(ank.y, .06);
      const kp = V(Math.sin((F[3] || 0) * DEG) + sg * .12 * (1 - (P.kn || 0)), .12, Math.cos((F[3] || 0) * DEG)); if (P[s + 'k']) kp.set(...P[s + 'k']); if (F[1] > .35) { const n = V().subVectors(ank, hip).normalize(), d = V().copy(kp).addScaledVector(n, -kp.dot(n)).normalize(); kp.y += clamp((F[1] - .35) / .25) * clamp(-d.y * 2) * 3; } /* the knee of a raised leg never bends towards the floor */ if (this.kn) kp.add(this.kn[s]);
      this.limb(hip, ank, kp, B['th' + s], B['sh' + s], B['ft' + s], this['leg0' + s], this.L['th' + s], this.L['sh' + s]); { const r = qa.copy(q[B['sh' + s]]).invert().multiply(q[B['ft' + s]]); q[B['ft' + s]].copy(q[B['sh' + s]]).multiply(cone(r, this['ld' + s], JOINT.footTwist * DEG, JOINT.footBend * DEG)); }
      if (F[1] >= .06 || P.y > .02) this.hipLimit(s); // a foot standing on the floor stays where it is
      { const k = B['to' + s], fb = B['ft' + s]; p[k].copy(J['to' + s]).sub(J['ft' + s]).applyQuaternion(q[fb]).add(p[fb]); q[k].copy(q[fb]); const lift = clamp((F[4] || 0) / 60); if (lift > 0) q[k].multiply(this.eul([-46 * lift, 0, 0], qa)); }
    }
    if (this.vol) { this.place(...SOLID); this.knees(); } this.armed = this.body?.weapon && P.arm > .5;
    for (const s of ['R', 'L']) {
      const sg = s === 'L' ? 1 : -1; q[B['clav' + s]].copy(q[B.chest]); at('clav' + s, 'chest'); at('up' + s, 'chest');
      const T = t.set(...P[s]); T.y += lf * clamp(P.h[1] / .8); const sh = p[B['up' + s]], am = P.am > 0 && P.two < .5 ? Math.min(1, P.am) : 0; let back = null; // am: the arm is set by the swing of the shoulder and the bend of the elbow
      if (am) { const o = s === 'L' ? 0 : 2, a = P.sw[o] * DEG, b = a + P.sw[o + 1] * DEG, u = V(sg * .13, -Math.cos(a), Math.sin(a)).normalize().multiplyScalar(this.L['up' + s]), h = V(sg * .08, -Math.cos(b), Math.sin(b)).normalize().multiplyScalar(this.L['fo' + s]).add(u); back = V(sg * .1, -.3, -1); /* the elbow goes behind, whatever pushes the hand */ T.lerp(h.add(sh), am); }
      if (hg) T.lerp(_hang.set(sg * .17, -1, .03).normalize().multiplyScalar((this.L['up' + s] + this.L['fo' + s]) * .999).add(sh), hg); const reach = T.clone().sub(sh); const over = Math.max(0, reach.length() - (this.L['up' + s] + this.L['fo' + s]) * .9); sh.addScaledVector(reach.normalize(), Math.min(over, .07) * (1 - Math.max(hg, am))); /* at ease the arm is simply long: the shoulder does not reach out after the hand, which would fold the elbow */ if (T.y > sh.y + .1) sh.y += Math.min(.05, (T.y - sh.y) * .1);
      if (s === 'L' && P.two > .01) { const palm = V().copy(this.palmR).applyQuaternion(q[B.haR]).add(p[B.haR]), off = this.dt > 0 && this.lo ? this.lo : V(); this.gr = this.slide(sh, palm, wd, P.grip); palm.addScaledVector(wd, this.gr).sub(V().copy(off).applyQuaternion(q[B.chest])); const far = palm.distanceTo(sh) / (this.L.upL + this.L.foL), hold = P.two * (1 - sm(clamp((far - 1.12) / .22))) * (this.dt > 0 ? 1 - clamp(((this.gap || 0) - (this.free || 0) - .07) / .07) : 1); this.hold = this.dt > 0 && this.hold !== undefined ? this.hold + clamp(hold - this.hold, -16 * this.dt, 16 * this.dt) : hold; this.free = (1 - this.hold) * t.distanceTo(palm); /* how far it is only because it is still on its way: without this a hand once let go would never come back */ t.lerp(palm, this.hold); /* a hand that cannot reach lets go for a moment */ /* the shaft lies in the palm, not in the wrist */ }
      if (s === 'L' && P.two <= .01) this.hold = 0;
      let kL = P.two > .01 ? this.hold : 0, wL = wd; if (s === 'L' && this.sheath && P.two < .5) { const H = this.sheath, M = H.handle(V()), off = this.dt > 0 && this.po?.L ? V().copy(this.po.L).applyQuaternion(q[B.chest]) : V(.02, -.08, 0), k = Math.max(P.sheath, hg > .5 ? 0 : sm(clamp((.30 - t.distanceTo(M)) / .12))); H.hold = this.dt > 0 ? H.hold + clamp(k - H.hold, -8 * this.dt, 8 * this.dt) : k; if (H.hold > .01) { t.lerp(M.sub(off), H.hold); kL = H.hold; wL = V().copy(H.dh).applyQuaternion(q[B.hips]).negate(); } } else if (s === 'L' && this.sheath) this.sheath.hold = 0; // a free hand near the scabbard holds it
      const worn = s === 'R' && this.armed && this.body.weapon.arm; // a gauntlet: the forearm itself is the weapon's axis
      if (this.vol && !worn) { const ro = (this.po ||= {})[s], live = this.dt > 0 && ro, off = live ? V().copy(ro).applyQuaternion(q[B.chest]) : V(); t.add(off); if (s === 'R') this.clear(t, wd, true, P.arm); if (s === 'R' || P.two < .5) this.out(t, .042); t.sub(off); if (s === 'R' || P.two < .5) this.out(t, this.caps['fore' + s].r); }
      const elbow = V(...P[s + 'p']); if (hg) elbow.lerp(_hang.set(sg * .35, -.1, -1), hg); if (am) elbow.lerp(back.normalize(), am); const go = () => { if (P.two < .5 && (s === 'R' || P.two < .01)) this.trail(sh, t, elbow, this.L['up' + s], this.L['fo' + s], sg); const bendTo = () => this.human(sh, t, elbow, this.L['up' + s], this.L['fo' + s], sg, wd, s === 'R' ? P.arm : P.two > .01 ? this.hold : 0), pole = this.vol && (s === 'R' || this.hold < .5 || P.two < .01) ? this.yield_(s, sh, t, bendTo) : bendTo(); let f = this.limb(sh.clone(), t.clone(), pole, B['up' + s], B['fo' + s], B['ha' + s], this['arm0' + s], this.L['up' + s], this.L['fo' + s]); f = this.socket(s, f, sg);
      this.grip(s, f, V(...P[s + 'g']), s === 'R' ? P.arm : kL, s === 'R' ? wd : wL, V(...P.e)); return f; }; let f = worn ? this.gauntlet(sh, t, wd, P, sg) : go(); if (worn) wd.copy(f); else if (s === 'R' && this.armed && this.vol) for (let i = 0; i < 6; i++) { const m = this.left(V().copy(this.palmR).applyQuaternion(q[B.haR]).add(p[B.haR]), V().copy(wd)); if (m.deep < .006) break; t.addScaledVector(m.n, Math.min(.08, m.deep * 1.15)); f = go(); } else if (this.vol && kL < .5) for (let i = 0; i < 3; i++) { const m = this.sunk(s); if (m.deep < .006) break; t.addScaledVector(m.n, Math.min(.08, m.deep * 1.15)); f = go(); } // so does a free arm
      if (this.vol) { const v = this.vol; const palm = V().copy(this['palm' + s]).applyQuaternion(q[B['ha' + s]]); (this.po ||= {})[s] = palm.clone().applyQuaternion(qa.copy(q[B.chest]).invert()); v['upper' + s].a.copy(p[B['up' + s]]); v['upper' + s].b.copy(p[B['fo' + s]]); v['fore' + s].a.copy(p[B['fo' + s]]); v['fore' + s].b.copy(p[B['ha' + s]]); if (s === 'R' && this.armed) { palm.add(p[B.haR]); if (worn) palm.copy(p[B.haR]); else this.clear(palm, wd, false, P.arm, .004); const w = this.body.weapon; this.wa.copy(palm).addScaledVector(wd, w.lo); this.wb.copy(palm).addScaledVector(wd, w.hi); } }
      this.details(s, f, P['f' + s] ?? 1, worn ? 0 : s === 'R' ? P.arm : kL, s === 'R' ? wd : wL, s === 'R' ? P.point || 0 : 0);
      if (s === 'L' && P.two > .01) { const g = V().copy(this.palmL).applyQuaternion(q[B.haL]).add(p[B.haL]); this.gap = near(g, g, this.wa, this.wb, this.nr).d; } else if (s === 'L') this.gap = 0;
      if (s === 'L') { const o = V().copy(this.palmL).applyQuaternion(q[B.haL]).applyQuaternion(qa.copy(q[B.chest]).invert()); this.lo = this.lo && this.dt > 0 ? this.lo.lerp(o, 1 - Math.exp(-40 * this.dt)) : o; }
    }
    // weapon frame
    W.dir.copy(wd); if (this.armed && this.body.weapon.arm) { W.p.copy(p[B.haR]); frame(wd, V(0, 0, 1).applyQuaternion(q[B.fwR]), W.q); } else W.p.copy(this.palmR).applyQuaternion(q[B.haR]).add(p[B.haR]), frame(wd, P.arm > .5 && W.edge ? W.edge : V(...P.e), W.q); // the edge sits in the palm: it faces where the knuckles face
    _e.set((P.tilt?.[0] || 0) * DEG, this.yaw + (P.sp || 0) * DEG, (P.tilt?.[1] || 0) * DEG, 'YXZ');
    this.root.compose(t.copy(this.pos).setY(this.pos.y + (P.y || 0)), qa.setFromEuler(_e), V(this.scale, this.scale * (this.tall || 1), this.scale));
    if (P.flip) this.root.multiply(_fm.makeTranslation(0, .9, 0)).multiply(_gm.makeRotationX(P.flip * DEG)).multiply(_fm.makeTranslation(0, -.9, 0)); // head over heels about the hips, not the soles
    const one = V(1, 1, 1); for (let i = 0; i < BONES.length; i++) { this.mats[i].compose(p[i], q[i], one); this.bones[i].matrixWorld.multiplyMatrices(this.root, this.mats[i]); }
    W.m.compose(W.p, W.q, one).premultiply(this.root); if (this.sheath) { this.sheath.wz = V(0, 0, 1).applyQuaternion(W.q); this.sheath.solve(this.dt, this.armed); }
  }
  /** Hand and weapon. f: forearm direction, g: where the thumb side of a free hand should look, k: 1 when this hand holds the weapon, w: weapon direction (the main hand may correct it).
   *  The forearm turns the hand only as far as a real one; the wrist bends a little; the rest of the angle is the weapon lying across the palm. */
  grip(s, f, g, k, w, edge) {
    const q = this.q, m = V(0, 0, 1).applyQuaternion(q[BI['fo' + s]]); m.addScaledVector(f, -m.dot(f)).normalize(); const x = V().crossVectors(f, m), lim = JOINT.pronation * DEG, T = this.tw ||= {}, C = this.cr ||= {}, fresh = !(this.dt > 0) || T[s] === undefined;
    const az = v => Math.atan2(v.dot(x), v.dot(m)); let free = az(g); { const a = Math.abs(free); free = clamp(free, -lim, lim) * (1 - sm(clamp((a - 1.9) / 1.1))); } // a free hand asked for the impossible relaxes to neutral
    let tau = free, psi = 0;
    if (k > .01) { let c = clamp(w.dot(f), -1, 1); const back = -Math.sin(JOINT.gripBack * DEG), turn = JOINT.gripTurn * DEG; // a fist cannot point the steel back along its own arm: it would take a wrist bent the wrong way
      if (c < back) { const side = w.clone().addScaledVector(f, -c); if (side.lengthSq() < 1e-4) side.copy(m); side.normalize().multiplyScalar(Math.sqrt(1 - back * back)).addScaledVector(f, back); w.lerp(side, k).normalize(); c = clamp(w.dot(f), -1, 1); }
      let a = az(w.clone().addScaledVector(edge.addScaledVector(w, -edge.dot(w)), -c * .25)); const pr = fresh ? 0 : T[s]; if (Math.abs(a) > turn) { if (Math.abs(a) > 2.6) a = pr + wrap(a - pr); a = clamp(a, -turn, turn); } // past a comfortable turn it is the handle that gives // blade in line with the arm: the edge says how the hand turns
      tau = lerp(free, a, k); psi = Math.asin(c) * k; }
    if (!fresh) tau = T[s] + (tau - T[s]) * (1 - Math.exp(-38 * this.dt)); T[s] = tau;
    const J_ = JOINT, op = clamp(psi * .5, -J_.gripClose * DEG, J_.gripOpen * DEG), de = clamp(psi - op, -J_.wristUp * DEG, J_.wristDown * DEG), p = V().copy(m).multiplyScalar(Math.cos(tau)).addScaledVector(x, Math.sin(tau)), hz = V().copy(p).multiplyScalar(Math.cos(de)).addScaledVector(f, Math.sin(de)), hy = V().copy(f).multiplyScalar(Math.cos(de)).addScaledVector(p, -Math.sin(de));
    frame(hy, hz, q[BI['ha' + s]]).multiply(this['hand0' + s]); if (s !== 'R') return; this.weapon.fwd = hy; if (k > .01) { const z = de + op, r = V().copy(p).multiplyScalar(Math.cos(z)).addScaledVector(f, Math.sin(z)); const off = r.angleTo(w), most = JOINT.roll * DEG; if (off > most) r.applyQuaternion(Q().slerp(_s.setFromUnitVectors(r, w), 1 - most / off)); w.lerp(r, k).normalize(); const ed = V().copy(f).multiplyScalar(Math.cos(z)).addScaledVector(p, -Math.sin(z)); this.weapon.edge = ed.lerp(edge, .25); } // past that the handle rolls in a loose palm
  }
  /** twist bones, toes and fingers. curl: 0 open hand .. 1 closed fist */
  details(s, f, curl, held = 0, wd = null, point = 0) {
    const { J, p, q } = this, B = BI, sg = s === 'L' ? 1 : -1, ad = this['ad' + s], arc = Q(), w = V();
    // upper arm: swing-only at the shoulder, full twist at the elbow (no candy-wrapper)
    const u = w.copy(ad).applyQuaternion(q[B['up' + s]]), c = ad.clone().applyQuaternion(q[B['clav' + s]]), qs = arc.setFromUnitVectors(c, u).multiply(q[B['clav' + s]]).clone(), full = q[B['up' + s]].clone(); q[B['up' + s]].copy(qs).slerp(full, .3); q[B['ut' + s]].copy(qs).slerp(full, .88); p[B['ut' + s]].copy(p[B['up' + s]]).lerp(p[B['fo' + s]], .5);
    const h = q[B['ha' + s]], hd = ad.clone().applyQuaternion(h), hs = arc.setFromUnitVectors(hd, f).multiply(h).clone(); q[B['fw' + s]].copy(q[B['fo' + s]]).slerp(hs, .62); p[B['fw' + s]].copy(p[B['fo' + s]]).lerp(p[B['ha' + s]], .55);
    const cr = [[.0, .0, .0], [82, 98, 62], [84, 98, 62], [86, 98, 62], [88, 98, 60]];
    let ax = null; if (held > .01 && this.body?.weapon) { ax = this.t2.copy(wd).applyQuaternion(arc.copy(h).invert()); if (Math.abs(ax.z) < .5) ax.z = .5 * (Math.sign(ax.z) || 1); }
    const wrap3 = n => { // bend of each joint so that every segment of this finger touches the handle
      const k = J[n + '0' + s], R = this.handle + GRIP.finger, P0 = this['palm' + s], dz = k.z - J['ha' + s].z - P0.z, cx = (P0.x + ax.x / ax.z * dz - (k.x - J['ha' + s].x)) * -sg, cy = Math.max(R * .9, -(P0.y + ax.y / ax.z * dz - (k.y - J['ha' + s].y))), D = Math.max(R * 1.02, Math.hypot(cx, cy)), a0 = Math.PI - Math.atan2(cy, cx) - Math.asin(R / D), l1 = k.distanceTo(J[n + '1' + s]), l2 = J[n + '1' + s].distanceTo(J[n + '2' + s]), t1 = clamp(l1 - Math.sqrt(D * D - R * R), .3 * R, 1.3 * R), t2 = clamp(l2 - t1, .3 * R, R); return [clamp(a0 / DEG, 5, 95), clamp(2 * Math.atan(t1 / R) / DEG, 20, 105), 2 * Math.atan(t2 / R) / DEG]; };
    for (let i = 0; i < 5; i++) { let par = 'ha' + s; const g3 = i && ax ? wrap3('f' + i) : null; for (let j = 0; j < 3; j++) { const n = `f${i}${j}${s}`, k = B[n], cu = i === 1 ? curl * (1 - point) : curl; p[k].copy(J[n]).sub(J[par]).applyQuaternion(q[B[par]]).add(p[B[par]]); if (i) _e.set(0, j ? 0 : sg * (i - 2.2) * 3 * (1 - curl), -sg * lerp(cr[i][j] * (cu * .92 + .08), g3 ? g3[j] : 0, g3 ? held : 0) * DEG, 'YXZ'), _e.y *= DEG; else if (!j) _e.set(58 * curl * DEG, sg * 12 * curl * DEG, -sg * 16 * curl * DEG, 'YXZ'); else _e.set(0, sg * [0, 38, 52][j] * curl * DEG, 0, 'YXZ'); q[k].copy(q[B[par]]).multiply(arc.setFromEuler(_e)); par = n; } }
  }
  /** feet never stand in each other */
  stride(P) {
    const f = { L: P.LF.slice(), R: P.RF.slice() }, a = this.t1, b = this.t2; if (!this.vol) return f; for (let it = 0; it < 3; it++) { const g = s => { const x = f[s], y = (x[3] || 0) * DEG; a.set(x[0] + Math.sin(y) * .15, x[1], x[2] + Math.cos(y) * .15); b.set(x[0] - Math.sin(y) * .06, x[1], x[2] - Math.cos(y) * .06); return [a.clone(), b.clone()]; }, l = g('L'), r = g('R'), n = near(l[0], l[1], r[0], r[1], this.nr); if (n.d >= .105) break; const v = n.n; v.y *= .3; if (v.lengthSq() < 1e-4 || n.d < .01) v.set(1, 0, 0); v.normalize(); const k = (.107 - n.d) / 2; for (const [s, o] of [['L', 1], ['R', -1]]) { f[s][0] += v.x * k * o; f[s][1] = Math.max(f[s][1], f[s][1] + v.y * k * o); f[s][2] += v.z * k * o; } } return f;
  }
  /** nor does a knee go through the other leg: it swings aside */
  knees() {
    const K = this.kn ||= { L: V(), R: V() }, N = this.nr, v = this.vol, d = this.dt > 0 ? Math.exp(-6 * this.dt) : 0; K.L.multiplyScalar(d); K.R.multiplyScalar(d); for (const a of ['thigh', 'shin']) for (const b of ['thigh', 'shin']) { const A = v[a + 'L'], C = v[b + 'R'], top = a === 'thigh' && b === a; near(top ? this.t1.lerpVectors(A.a, A.b, .55) : A.a, A.b, top ? this.t2.lerpVectors(C.a, C.b, .55) : C.a, C.b, N); const x = (A.r + C.r) * .85 - N.d; if (x > .002) for (const [s, o] of [['L', 1], ['R', -1]]) K[s].addScaledVector(N.n, x * 2.2 * o).clampLength(0, 1.2); }
  }
  _wdir(P) { return V(...P.w).normalize(); }
  /** A weapon on the move goes as the arm carries it, the fist closed on it with the wrist straight: out of the thumb side, ahead of the forearm and clear of the legs. A long pole stands up; a gauntlet lies along the forearm. */
  carried(P, wd, k) {
    const b = (P.sw[2] + P.sw[3]) * DEG, W = this.body?.weapon, f = V(0, -Math.cos(b), Math.sin(b)), t = V(0, Math.sin(b), Math.cos(b)), long = P.pole > .5 || W?.hi > 1.15, a = 40 * DEG;
    const to = W?.arm ? f : long ? V(-.12, .9, .42) : f.multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)).add(V(-.24, 0, 0)); wd.lerp(to.normalize(), k).normalize();
  }
  world(bone, out = V()) { return out.setFromMatrixPosition(this.bones[BI[bone]].matrixWorld); }
  /** rest-space point carried by a bone -> world */
  carry(bone, rest, out) { const j = this.J[bone]; return out.set(rest.x - j.x, rest.y - j.y, rest.z - j.z).applyMatrix4(this.bones[BI[bone]].matrixWorld); }
}
