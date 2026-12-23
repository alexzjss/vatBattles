// IK-driven skeleton. Poses are authored as hand/foot targets + torso rotations in character space.
import * as THREE from 'three';
import { DEG, V, clamp, lerp } from '../core/math.js';
const Q = () => new THREE.Quaternion(), M = () => new THREE.Matrix4();
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const side = s => ['clav', 'up', 'ut', 'fo', 'fw', 'ha', 'th', 'sh', 'ft', 'to'].map(b => b + s).concat([0, 1, 2, 3, 4].flatMap(f => [0, 1, 2].map(j => `f${f}${j}${s}`)));
/** 56 joints: spine chain, clavicles, limbs with twist bones, toes and all fifteen finger joints per hand. */
export const BONES = ['hips', 'spine', 'mid', 'chest', 'neck', 'head', ...side('L'), ...side('R')];
/** joint hierarchy; twist bones and fingers hang off the limb they follow */
export const PARENT = { hips: null, spine: 'hips', mid: 'spine', chest: 'mid', neck: 'chest', head: 'neck' };
for (const s of ['L', 'R']) { Object.assign(PARENT, { ['clav' + s]: 'chest', ['up' + s]: 'clav' + s, ['ut' + s]: 'up' + s, ['fo' + s]: 'up' + s, ['fw' + s]: 'fo' + s, ['ha' + s]: 'fo' + s, ['th' + s]: 'hips', ['sh' + s]: 'th' + s, ['ft' + s]: 'sh' + s, ['to' + s]: 'ft' + s }); for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) PARENT[`f${f}${j}${s}`] = j ? `f${f}${j - 1}${s}` : 'ha' + s; }
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const _m = M(), _a = V(), _b = V(), _c = V(), _e = new THREE.Euler();
/** quaternion whose local axes (x,y,z) map to an orthonormal frame built from a primary dir (y) and a hint (z) */
function frame(dir, hint, out) { _b.copy(dir).normalize(); _a.crossVectors(_b, hint); if (_a.lengthSq() < 1e-6) _a.crossVectors(_b, Math.abs(_b.y) < .9 ? Y : X); _a.normalize(); _c.crossVectors(_a, _b); _m.makeBasis(_a, _b, _c); return out.setFromRotationMatrix(_m); }
export { frame };
const _d = V(0, -1, 0), _u = V(), _f = V(), _r = V(), _l = V(), _k = V(), _s = Q(), _ic = Q();
const over = (x, m) => Math.max(0, x - m), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sm = x => x * x * (3 - 2 * x);
/** Human joint limits, in degrees. Every pose goes through them, whatever the clip asks for. */
export const JOINT = { elbow: 146, knee: 148, pronation: 82, wristUp: 22, wristDown: 42, gripOpen: 40, gripClose: 12, neckYaw: 74, neckPitch: 48, neckRoll: 34, footTwist: 38, footBend: 54, speed: 2400, roll: 38 };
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
export const liftY = (y, l) => y < .92 ? y * (.92 + l) / .92 : y + l;
export class Rig {
  /** J: rest joints (T-pose). lift: how much longer the legs are than the reference the clips were authored on. */
  constructor(J, scale = 1, lift = 0) {
    this.lift = lift;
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
    { const k = J.f20R.clone().sub(J.haR), m = J.f20R.clone().lerp(J.f30R, .5).sub(J.haR); this.palmR = m.multiplyScalar(1.02).add(V(-.012, -.034, 0)); }
    this.weapon = { p: V(), q: Q(), m: M(), dir: V(0, 1, 0) }; this.mats = BONES.map(M); this.hit = V(); this.look = null;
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
    const was = this.dt > 0 && this.pl?.[sg > 0 ? BI.upL : BI.upR]; let L, ca, sa, far; const arm = x => { L = x; far = (x - L0) * (x > L0 ? 2.4 : 5); far *= far * (1 + 2.5 * (this.two || 0)); ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); sa = Math.sqrt(1 - ca * ca); };
    const cost = t => { _k.copy(p0).multiplyScalar(Math.cos(t)).addScaledVector(p1, Math.sin(t)); const stay = was ? (1 - _k.dot(was)) * EASE[0] : 0; let ease = 0; _u.copy(n).multiplyScalar(ca).addScaledVector(_k, sa); _f.copy(n).multiplyScalar(L).addScaledVector(_u, -l1).normalize(); let g = 0;
      if (kw > .01) { const c = w.dot(_f); _r.copy(w).addScaledVector(_f, -c); _l.copy(_k).negate().addScaledVector(_f, _k.dot(_f)); const s = _r.length(); if (s > .05 && _l.lengthSq() > 1e-6) { const a = Math.acos(clamp(_r.dot(_l) / (s * _l.length()), -1, 1)); g = over(a, 1.3) * s * kw * 2; ease = a * a * s * kw * EASE[1]; } g += over(-c, .5) * kw * 2; }
      const high = over(_u.y, Math.max(0, n.y) + .1) * EASE[2]; /* an elbow hangs unless the hand is overhead */ _f.applyQuaternion(_ic); _u.applyQuaternion(_ic); const e = strain(_u, _f, sg) * 5; return e * e + g * g + t * t * .3 + stay + far + ease + high; };
    arm(L0); let b = 0, m = cost(0), at = L0; if (m < .02) return pole; const st = .175, scan = () => { for (let i = 0; i <= 18; i++) for (const t of [i * st, -i * st]) { const c = cost(t); if (c < m) { m = c; b = t; at = L; } } }; scan();
    if (kw > .5 && m > .15) for (let i = 1; i <= 8; i++) { const x = lerp(all * .55, all * .985, (i - 1) / 7); arm(x); if (far < m) scan(); }
    arm(at); for (let h = st / 2; h > .01; h /= 2) for (const t of [b + h, b - h]) { const c = cost(t); if (c < m) { m = c; b = t; } }
    if (at !== L0) target.copy(rootP).addScaledVector(n, at); return p0.multiplyScalar(Math.cos(b)).addScaledVector(p1, Math.sin(b));
  }
  /** Where the supporting hand holds the weapon: the grip the clip asks for, or the nearest place along the shaft this arm can hold. */
  slide(sh, hand, w, g) {
    const all = this.L.upL + this.L.foL; let b = g, m = 1e9; _ic.copy(this.q[BI.chest]).invert(); const lo = Math.min(g, Math.sign(g) * .12), hi = Math.max(g, Math.sign(g) * .12), long = Math.abs(g) > .3;
    for (let i = 0; i <= 12; i++) for (const side of long ? [1, -1] : [1]) { const x = (lo + (hi - lo) * i / 12) * side; _u.copy(hand).addScaledVector(w, x).sub(sh); const L = _u.length(); _u.applyQuaternion(_ic); const c = over(L, all * .95) * 12 + over(all * .42, L) * 6 + over(-_u.z, .02) * 8 + over(-_u.x, .3) * 6 + Math.abs(x - g) * .6 + (this.dt > 0 && this.gr !== undefined ? Math.abs(x - this.gr) * .25 : 0); if (c < m) { m = c; b = x; } }
    return this.dt > 0 && this.gr !== undefined ? this.gr + clamp(b - this.gr, -5 * this.dt, 5 * this.dt) : b;
  }
  limb(rootP, target, pole, a, b, c, inv0, l1, l2) {
    const d = V().subVectors(target, rootP); let L = d.length(); const all = l1 + l2, sf = all * (a >= BI.upL && /^up/.test(BONES[a]) ? .035 : .012), da = all - sf; if (L > da) { const q = da + sf * (1 - Math.exp(-(L - da) / sf)); d.multiplyScalar(q / L); L = q; } // the joint eases into full reach instead of snapping straight
    const mx = all * .9995, mn = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos((/^up/.test(BONES[a]) ? JOINT.elbow : JOINT.knee) * DEG)); if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < mn) { d.setLength(mn); L = mn; }
    const n = d.clone().normalize(), pl = pole.clone().addScaledVector(n, -pole.dot(n)); const was = (this.pl ||= {})[a]; if (pl.lengthSq() < 1e-5) pl.copy(was || V(0, -1, .01)); pl.normalize(); if (was && this.dt > 0) { pl.lerp(was, Math.exp(-(pl.dot(was) < .2 ? 14 : 30) * this.dt)); pl.addScaledVector(n, -pl.dot(n)); if (pl.lengthSq() < 1e-4) pl.crossVectors(n, Y); pl.normalize(); } this.pl[a] = pl.clone();
    const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const mid = rootP.clone().addScaledVector(n, l1 * ca).addScaledVector(pl, l1 * sa), end = rootP.clone().add(d);
    this.p[a].copy(rootP); this.p[b].copy(mid); this.p[c].copy(end); const u = mid.clone().sub(rootP), f = end.clone().sub(mid);
    frame(u, pl, this.q[a]).multiply(inv0); frame(f, pl, this.q[b]).multiply(inv0); return f.normalize();
  }
  /** The last word on the arm: whatever the clip, the blend or the smoothing asked for, the upper arm stays inside the shoulder's reach and the forearm on the side the elbow folds to. The hand gives way, never the joint. */
  socket(s, f, sg) {
    const { p, q } = this, A = BI['up' + s], E = BI['fo' + s], H = BI['ha' + s], qc = q[BI.chest], T = this.sk ||= {}; _ic.copy(qc).invert(); const u = p[E].clone().sub(p[A]).normalize().applyQuaternion(_ic), v = f.clone().applyQuaternion(_ic), u0 = u.clone(), v0 = v.clone(), live = this.dt > 0 && T['u' + s], most = JOINT.speed * DEG * this.dt;
    if (live) { const w = T['u' + s], g = u.angleTo(w); if (g > most) { _s.setFromUnitVectors(w, u); const o = Q().slerp(_s, most / g); _k.copy(w).applyQuaternion(o); v.applyQuaternion(_s.setFromUnitVectors(u, _k)); u.copy(_k); } }
    if (u.z < -.8 || u.x * sg < -.53) { u.z = Math.max(u.z, -.8); if (u.x * sg < -.53) u.x = -.53 * sg; const y = Math.sqrt(Math.max(0, 1 - u.z * u.z - u.x * u.x)); _k.copy(u); u.y = u.y < 0 ? -y : y; u.normalize(); v.addScaledVector(u, 0); }
    (T['u' + s] ||= V()).copy(u);
    _s.setFromUnitVectors(_d, u); _r.set(0, 0, 1).applyQuaternion(_s); _l.crossVectors(u, _r).multiplyScalar(-sg); let e = Math.acos(clamp(v.dot(u), -1, 1)); const a = Math.atan2(v.dot(_l), v.dot(_r)); if (live) { const w = T['e' + s]; e = w + clamp(e - w, -most, most); } e = Math.min(e, JOINT.elbow * DEG); T['e' + s] = e; const c = Math.cos(e), sn = Math.sin(e), up = clamp((u.y + .9) / .9), free = clamp((u.y - .15) / .45) * 1.6, was = this.dt > 0 ? T[s] ?? a : a;
    let b = clamp(was + wrap(a - was), -1.62 - free, 1.02 + .55 * up + free); if (this.dt > 0) b = was + clamp(b - was, -most, most); T[s] = b = clamp(wrap(b), -1.62 - free, 1.02 + .55 * up + free);
    v.copy(u).multiplyScalar(c).addScaledVector(_r, sn * Math.cos(b)).addScaledVector(_l, sn * Math.sin(b)).normalize(); if (v.distanceToSquared(v0) + u.distanceToSquared(u0) < 1e-6) return f;
    u.applyQuaternion(qc); v.applyQuaternion(qc); p[E].copy(p[A]).addScaledVector(u, this.L['up' + s]); p[H].copy(p[E]).addScaledVector(v, this.L['fo' + s]); const n = p[H].clone().sub(p[A]).normalize(), pl = u.clone().addScaledVector(n, -u.dot(n)); if (pl.lengthSq() < 1e-5) pl.copy(this.pl[A]); pl.normalize();
    frame(u, pl, q[A]).multiply(this['arm0' + s]); frame(v, pl, q[E]).multiply(this['arm0' + s]); return v;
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
    const W = this.weapon, wd = this._wdir(P); this.two = P.two; // the weapon obeys the hand, the hand obeys the forearm, the forearm obeys the elbow
    for (const s of ['R', 'L']) {
      const sg = s === 'L' ? 1 : -1; q[B['clav' + s]].copy(q[B.chest]); at('clav' + s, 'chest'); at('up' + s, 'chest');
      const T = t.set(...P[s]); T.y += lf * clamp(P.h[1] / .8); const sh = p[B['up' + s]]; const reach = T.clone().sub(sh); const over = Math.max(0, reach.length() - (this.L['up' + s] + this.L['fo' + s]) * .9); sh.addScaledVector(reach.normalize(), Math.min(over, .07)); if (T.y > sh.y + .1) sh.y += Math.min(.05, (T.y - sh.y) * .1);
      if (s === 'L' && P.two > .01) { t.lerp(V().copy(p[B.haR]).addScaledVector(wd, this.gr = this.slide(sh, p[B.haR], wd, P.grip)), P.two); }
      if (P.two < .5) this.trail(sh, t, V(...P[s + 'p']), this.L['up' + s], this.L['fo' + s], sg); const pole = this.human(sh, t, V(...P[s + 'p']), this.L['up' + s], this.L['fo' + s], sg, wd, s === 'R' ? P.arm : P.two); let f = this.limb(sh.clone(), t.clone(), pole, B['up' + s], B['fo' + s], B['ha' + s], this['arm0' + s], this.L['up' + s], this.L['fo' + s]); f = this.socket(s, f, sg);
      this.grip(s, f, V(...P[s + 'g']), s === 'R' ? P.arm : P.two, wd); this.details(s, f, P['f' + s] ?? 1);
      const hp = q[B.hips]; const hip = J['th' + s].clone().sub(J.hips).applyQuaternion(hp).add(p[B.hips]);
      const F = P[s + 'F'], fq = this.eul([F[4] || 0, F[3] || 0, 0], q[B['ft' + s]]).clone(); const ank = V(0, this.J['ft' + s].y, -.055).applyQuaternion(fq).add(V(F[0], F[1], F[2])); ank.y = Math.max(ank.y, .06);
      const kp = V(Math.sin((F[3] || 0) * DEG) + sg * .12, .12, Math.cos((F[3] || 0) * DEG)); if (P[s + 'k']) kp.set(...P[s + 'k']);
      this.limb(hip, ank, kp, B['th' + s], B['sh' + s], B['ft' + s], this['leg0' + s], this.L['th' + s], this.L['sh' + s]); { const r = qa.copy(q[B['sh' + s]]).invert().multiply(q[B['ft' + s]]); q[B['ft' + s]].copy(q[B['sh' + s]]).multiply(cone(r, this['ld' + s], JOINT.footTwist * DEG, JOINT.footBend * DEG)); }
      { const k = B['to' + s], fb = B['ft' + s]; p[k].copy(J['to' + s]).sub(J['ft' + s]).applyQuaternion(q[fb]).add(p[fb]); q[k].copy(q[fb]); const lift = clamp((F[4] || 0) / 60); if (lift > 0) q[k].multiply(this.eul([-46 * lift, 0, 0], qa)); }
    }
    // weapon frame
    W.dir.copy(wd); W.p.copy(this.palmR).applyQuaternion(q[B.haR]).add(p[B.haR]); frame(wd, V(...P.e), W.q);
    _e.set((P.tilt?.[0] || 0) * DEG, this.yaw + (P.sp || 0) * DEG, (P.tilt?.[1] || 0) * DEG, 'YXZ');
    this.root.compose(t.copy(this.pos).setY(this.pos.y + (P.y || 0)), qa.setFromEuler(_e), V(this.scale, this.scale, this.scale));
    const one = V(1, 1, 1); for (let i = 0; i < BONES.length; i++) { this.mats[i].compose(p[i], q[i], one); this.bones[i].matrixWorld.multiplyMatrices(this.root, this.mats[i]); }
    W.m.compose(W.p, W.q, one).premultiply(this.root);
  }
  /** Hand and weapon. f: forearm direction, g: where the thumb side of a free hand should look, k: 1 when this hand holds the weapon, w: weapon direction (the main hand may correct it).
   *  The forearm turns the hand only as far as a real one; the wrist bends a little; the rest of the angle is the weapon lying across the palm. */
  grip(s, f, g, k, w) {
    const q = this.q, m = V(0, 0, 1).applyQuaternion(q[BI['fo' + s]]); m.addScaledVector(f, -m.dot(f)).normalize(); const x = V().crossVectors(f, m), lim = JOINT.pronation * DEG, T = this.tw ||= {}, C = this.cr ||= {}, fresh = !(this.dt > 0) || T[s] === undefined;
    const az = v => Math.atan2(v.dot(x), v.dot(m)); let free = az(g); { const a = Math.abs(free); free = clamp(free, -lim, lim) * (1 - sm(clamp((a - 1.9) / 1.1))); } // a free hand asked for the impossible relaxes to neutral
    let tau = free, psi = 0;
    if (k > .01) { const c = clamp(w.dot(f), -1, 1), sn = Math.sqrt(1 - c * c); let a = az(w); const pr = fresh ? 0 : T[s]; if (Math.abs(a) > lim) { a = pr + wrap(a - pr); a = clamp(a, -lim, lim); } const loose = sm(clamp((sn - .12) / .3)); a = pr * (1 - loose) + a * loose; // blade in line with the arm: its turn is undefined, so the hand keeps the one it had
      tau = lerp(free, a, k); psi = Math.asin(c) * k; }
    if (!fresh) tau = T[s] + (tau - T[s]) * (1 - Math.exp(-38 * this.dt)); T[s] = tau;
    const J_ = JOINT, op = clamp(psi * .5, -J_.gripClose * DEG, J_.gripOpen * DEG), de = clamp(psi - op, -J_.wristUp * DEG, J_.wristDown * DEG), p = V().copy(m).multiplyScalar(Math.cos(tau)).addScaledVector(x, Math.sin(tau)), hz = V().copy(p).multiplyScalar(Math.cos(de)).addScaledVector(f, Math.sin(de)), hy = V().copy(f).multiplyScalar(Math.cos(de)).addScaledVector(p, -Math.sin(de));
    frame(hy, hz, q[BI['ha' + s]]).multiply(this['hand0' + s]); if (s !== 'R') return; this.weapon.fwd = hy; if (k > .01) { const z = de + op, r = V().copy(p).multiplyScalar(Math.cos(z)).addScaledVector(f, Math.sin(z)); const off = r.angleTo(w), most = JOINT.roll * DEG; if (off > most) r.applyQuaternion(Q().slerp(_s.setFromUnitVectors(r, w), 1 - most / off)); w.lerp(r, k).normalize(); } // past that the handle rolls in a loose palm
  }
  /** twist bones, toes and fingers. curl: 0 open hand .. 1 closed fist */
  details(s, f, curl) {
    const { J, p, q } = this, B = BI, sg = s === 'L' ? 1 : -1, ad = this['ad' + s], arc = Q(), w = V();
    // upper arm: swing-only at the shoulder, full twist at the elbow (no candy-wrapper)
    const u = w.copy(ad).applyQuaternion(q[B['up' + s]]), c = ad.clone().applyQuaternion(q[B['clav' + s]]), qs = arc.setFromUnitVectors(c, u).multiply(q[B['clav' + s]]).clone(), full = q[B['up' + s]].clone(); q[B['up' + s]].copy(qs).slerp(full, .3); q[B['ut' + s]].copy(qs).slerp(full, .88); p[B['ut' + s]].copy(p[B['up' + s]]).lerp(p[B['fo' + s]], .5);
    const h = q[B['ha' + s]], hd = ad.clone().applyQuaternion(h), hs = arc.setFromUnitVectors(hd, f).multiply(h).clone(); q[B['fw' + s]].copy(q[B['fo' + s]]).slerp(hs, .62); p[B['fw' + s]].copy(p[B['fo' + s]]).lerp(p[B['ha' + s]], .55);
    const cr = [[.0, .0, .0], [82, 98, 62], [84, 98, 62], [86, 98, 62], [88, 98, 60]];
    for (let i = 0; i < 5; i++) { let par = 'ha' + s; for (let j = 0; j < 3; j++) { const n = `f${i}${j}${s}`, k = B[n]; p[k].copy(J[n]).sub(J[par]).applyQuaternion(q[B[par]]).add(p[B[par]]); if (i) _e.set(0, j ? 0 : sg * (i - 2.2) * 3 * (1 - curl), -sg * cr[i][j] * (curl * .92 + .08) * DEG, 'YXZ'), _e.y *= DEG; else if (!j) _e.set(58 * curl * DEG, sg * 12 * curl * DEG, -sg * 16 * curl * DEG, 'YXZ'); else _e.set(0, sg * [0, 38, 52][j] * curl * DEG, 0, 'YXZ'); q[k].copy(q[B[par]]).multiply(arc.setFromEuler(_e)); par = n; } }
  }
  _wdir(P) { return V(...P.w).normalize(); }
  world(bone, out = V()) { return out.setFromMatrixPosition(this.bones[BI[bone]].matrixWorld); }
  /** rest-space point carried by a bone -> world */
  carry(bone, rest, out) { const j = this.J[bone]; return out.set(rest.x - j.x, rest.y - j.y, rest.z - j.z).applyMatrix4(this.bones[BI[bone]].matrixWorld); }
}
