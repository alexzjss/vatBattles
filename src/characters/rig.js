// IK-driven skeleton. Poses are authored as hand/foot targets + torso rotations in character space.
import * as THREE from 'three';
import { DEG, V, clamp } from '../core/math.js';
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
      this['arm0' + s] = frame(ad, V(0, 0, -1), Q()).invert(); this['leg0' + s] = frame(ld, Z, Q()).invert(); this['hand0' + s] = frame(ad, Z, Q()).invert(); this['ad' + s] = ad;
    }
    { const k = J.f20R.clone().sub(J.haR), m = J.f20R.clone().lerp(J.f30R, .5).sub(J.haR); this.palmR = m.multiplyScalar(1.02).add(V(-.012, -.034, 0)); }
    this.weapon = { p: V(), q: Q(), m: M(), dir: V(0, 1, 0) }; this.mats = BONES.map(M); this.hit = V(); this.look = null;
  }
  eul(r, q) { return q.setFromEuler(_e.set(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ')); }
  limb(rootP, target, pole, a, b, c, inv0, l1, l2) {
    const d = V().subVectors(target, rootP); let L = d.length(); const all = l1 + l2, sf = all * (a >= BI.upL && /^up/.test(BONES[a]) ? .035 : .012), da = all - sf; if (L > da) { const q = da + sf * (1 - Math.exp(-(L - da) / sf)); d.multiplyScalar(q / L); L = q; } // the joint eases into full reach instead of snapping straight
    const mx = all * .9995, mn = Math.abs(l1 - l2) + .02; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < mn) { d.setLength(mn); L = mn; }
    const n = d.clone().normalize(), pl = pole.clone().addScaledVector(n, -pole.dot(n)); const was = (this.pl ||= {})[a]; if (pl.lengthSq() < 1e-5) pl.copy(was || V(0, -1, .01)); pl.normalize(); if (was && this.dt > 0) { pl.lerp(was, Math.exp(-(pl.dot(was) < .2 ? 14 : 30) * this.dt)); pl.addScaledVector(n, -pl.dot(n)); if (pl.lengthSq() < 1e-4) pl.crossVectors(n, Y); pl.normalize(); } this.pl[a] = pl.clone();
    const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const mid = rootP.clone().addScaledVector(n, l1 * ca).addScaledVector(pl, l1 * sa), end = rootP.clone().add(d);
    this.p[a].copy(rootP); this.p[b].copy(mid); this.p[c].copy(end); const u = mid.clone().sub(rootP), f = end.clone().sub(mid);
    frame(u, pl, this.q[a]).multiply(inv0); frame(f, pl, this.q[b]).multiply(inv0); return f.normalize();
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
    const hq = this.eul(P.hd, Q()); if (this.look) hq.premultiply(this.look); q[B.head].copy(q[B.chest]).slerp(hq, .85); q[B.neck].copy(q[B.chest]).slerp(q[B.head], .5); at('head', 'neck');
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1; q[B['clav' + s]].copy(q[B.chest]); at('clav' + s, 'chest'); at('up' + s, 'chest');
      const T = t.set(...P[s]); T.y += lf * clamp(P.h[1] / .8); const sh = p[B['up' + s]]; const reach = T.clone().sub(sh); const over = Math.max(0, reach.length() - (this.L['up' + s] + this.L['fo' + s]) * .9); sh.addScaledVector(reach.normalize(), Math.min(over, .07)); if (T.y > sh.y + .1) sh.y += Math.min(.05, (T.y - sh.y) * .1);
      if (s === 'L' && P.two > .01) { t.lerp(V(...P.R).setY(P.R[1] + lf * clamp(P.h[1] / .8)).addScaledVector(this._wdir(P), P.grip), P.two); }
      const f = this.limb(sh.clone(), t.clone(), V(...P[s + 'p']), B['up' + s], B['fo' + s], B['ha' + s], this['arm0' + s], this.L['up' + s], this.L['fo' + s]);
      const w = this._wdir(P), g = V(...P[s + 'g']); const useW = s === 'R' ? P.arm : P.two; if (useW > .01) g.lerp(w, useW);
      // hand: y along forearm (bent toward perpendicular of the grip), z along grip axis
      let hy = f.clone(); if (useW > .5) { const d = hy.dot(w); if (Math.abs(d) > .35) { hy.addScaledVector(w, -(d - Math.sign(d) * .35)); hy.normalize(); } }
      frame(hy, g, q[B['ha' + s]]).multiply(this['hand0' + s]); if (s === 'R') this.weapon.fwd = hy; this.details(s, f, P['f' + s] ?? 1);
      const hp = q[B.hips]; const hip = J['th' + s].clone().sub(J.hips).applyQuaternion(hp).add(p[B.hips]);
      const F = P[s + 'F'], fq = this.eul([F[4] || 0, F[3] || 0, 0], q[B['ft' + s]]); const ank = V(0, this.J['ft' + s].y, -.055).applyQuaternion(fq).add(V(F[0], F[1], F[2])); ank.y = Math.max(ank.y, .06);
      const kp = V(Math.sin((F[3] || 0) * DEG) + sg * .12, .12, Math.cos((F[3] || 0) * DEG)); if (P[s + 'k']) kp.set(...P[s + 'k']);
      this.limb(hip, ank, kp, B['th' + s], B['sh' + s], B['ft' + s], this['leg0' + s], this.L['th' + s], this.L['sh' + s]);
      { const k = B['to' + s], fb = B['ft' + s]; p[k].copy(J['to' + s]).sub(J['ft' + s]).applyQuaternion(q[fb]).add(p[fb]); q[k].copy(q[fb]); const lift = clamp((F[4] || 0) / 60); if (lift > 0) q[k].multiply(this.eul([-46 * lift, 0, 0], qa)); }
    }
    // weapon frame
    const W = this.weapon, wd = this._wdir(P); W.dir.copy(wd); W.p.copy(this.palmR).applyQuaternion(q[B.haR]).add(p[B.haR]); frame(wd, V(...P.e), W.q);
    _e.set((P.tilt?.[0] || 0) * DEG, this.yaw + (P.sp || 0) * DEG, (P.tilt?.[1] || 0) * DEG, 'YXZ');
    this.root.compose(t.copy(this.pos).setY(this.pos.y + (P.y || 0)), qa.setFromEuler(_e), V(this.scale, this.scale, this.scale));
    const one = V(1, 1, 1); for (let i = 0; i < BONES.length; i++) { this.mats[i].compose(p[i], q[i], one); this.bones[i].matrixWorld.multiplyMatrices(this.root, this.mats[i]); }
    W.m.compose(W.p, W.q, one).premultiply(this.root);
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
