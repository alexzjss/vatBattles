// The four-legged body of Act I: a Creature (hunts/creature.js) with a skeleton. Its feet are planted by two-bone IK and step with the ground it covers;
// states of the boss (attack, broken, dying...) become a handful of numbers that each creature bends to its own attacks. Authored in model units, scaled by `size`.
import * as THREE from 'three';
import { Creature, attacking } from '../hunts/creature.js'; import { celChar, outlineChar, realLook, FIGURES, NOSELF } from '../../render/cel.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';

export const LEGS = ['fl', 'fr', 'bl', 'br'];
const DOWN = new Set(['broken', 'kneel', 'exec', 'execDown']), HURT = new Set(['recoil', 'stagger', 'crumple']);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qx = new THREE.Quaternion(), X = V(1, 0, 0), m1 = new THREE.Matrix4(), inv = new THREE.Matrix4();

export class Quad extends Creature {
  /** spec: { joints: {name: [parent, [x,y,z]]}, tail: [names], size, out, real }, build(sculpt) fills the body */
  constructor(spec) {
    super({ out: spec.out ?? .007 }); this.spec = spec; this.size = spec.size ?? 1; realLook(this.u, this);
    // a colossus is far larger than the window a fighter's own shadow is drawn in: same paint, without it
    if (spec.selfShadow === false) { FIGURES.delete(this); Object.assign(this.u, { uSelf: { get value() { return NOSELF.map; } }, uSelfM: { get value() { return NOSELF.m; } } }); }
    { this.mat.dispose(); this.ink.dispose(); this.mat = celChar(this.u); this.ink = outlineChar({ ...this.u, uOut: { value: spec.out ?? .007 } }); }
    this.bones = {}; this.rest = {}; this.list = [];
    for (const [name, [parent, p]] of Object.entries(spec.joints)) { const b = new THREE.Bone(); b.name = name; this.rest[name] = V(...p); b.position.copy(this.rest[name]).sub(parent ? this.rest[parent] : V()); (parent ? this.bones[parent] : this.body).add(b); this.bones[name] = b; this.list.push(b); }
    this.P = {}; this.phase = 0; this.speed = 0; this.gait = 0; this.since = 0; this.was = ''; this.last = null;
  }
  boneIndex(name) { const i = this.list.indexOf(this.bones[name]); if (i < 0) throw new Error('no bone ' + name); return i; }
  /** the finished geometry: one skinned mesh in cel, its ink hull behind */
  skin(geo) {
    this.group.updateMatrixWorld(true); const skel = new THREE.Skeleton(this.list), a = new THREE.SkinnedMesh(geo, this.mat), hull = new THREE.BufferGeometry(); for (const k in geo.attributes) hull.setAttribute(k, geo.attributes[k]); hull.setDrawRange(0, geo.userData.inked); const b = new THREE.SkinnedMesh(hull, this.ink);
    for (const m of [a, b]) { m.frustumCulled = false; this.body.add(m); m.bind(skel, new THREE.Matrix4()); } a.layers.enable(2); this.meshes = [a, b]; this.body.scale.setScalar(this.size); return a;
  }
  /** a named place, given in figure space at rest, that rides with a bone */
  mark(name, bone, p) { const r = this.rest[bone]; return this.point(name, this.bones[bone], p[0] - r.x, p[1] - r.y, p[2] - r.z); }
  /** capsule in model units */
  capsule(name, a, b, r) { this.cap(name, a.map(v => v * this.size), b.map(v => v * this.size), r * this.size); }
  dispose() { FIGURES.delete(this); this.group.removeFromParent(); this.meshes?.forEach(m => m.geometry.dispose()); this.mat.dispose(); this.ink.dispose(); }

  /** override: change the numbers W for attack A = {id, t}. B may be null (scenes, lab) */
  moves() { }
  animate(dt, B) {
    const G = this.spec.gait, t = this.t;
    // ground covered since last frame, in model units, along where it faces
    const p = this.rig.pos, fwd = this.last ? ((p.x - this.last.x) * Math.sin(this.rig.yaw) + (p.z - this.last.z) * Math.cos(this.rig.yaw)) / this.size : 0, moved = this.last ? Math.hypot(p.x - this.last.x, p.z - this.last.z) / this.size : 0; (this.last ||= V()).copy(p);
    const st = this.state ?? B?.st ?? 'idle', A = this.act ?? attacking(B); const dead = st === 'dying' || st === 'die' || st === 'yield'; if (st !== this.was) { this.was = st; this.since = 0; } this.since += dt;
    const v = dt > 0 && moved < 3 ? moved / dt : 0; this.speed += (v - this.speed) * (1 - Math.exp(-8 * dt)); const run = smooth(G.run * .6, G.run, this.speed), go = A || dead ? 0 : smooth(.03, G.walk * .5, this.speed);
    const stride = lerp(G.stride, G.stride * 1.9, run); this.phase = (this.phase + (moved < 3 ? moved : 0) / stride * (fwd < -1e-4 ? -1 : 1) + 1) % 1;
    // y, z: the trunk; pitch: nose down is positive; neck/head nod (down positive); feet: offsets per leg
    const br = Math.sin(t * this.spec.breath * TAU);
    const W = { y: br * .006, z: 0, x: 0, pitch: 0, roll: 0, yaw: 0, arch: 0, neck: br * .02, head: -br * .015, turn: Math.sin(t * .37) * .16 * (1 - go), jaw: 0, tail: 0, wag: 1, loose: 0, feet: {} };
    for (const l of LEGS) W.feet[l] = [0, 0, 0];
    W.y += go * Math.abs(Math.sin(this.phase * TAU * (run > .5 ? 1 : 2))) * lerp(.018, .07, run); W.pitch += go * run * Math.sin(this.phase * TAU) * .09; W.neck += go * run * .25; W.tail += go * run * .5;
    if (HURT.has(st)) Object.assign(W, { z: -.12 * this.spec.reach, neck: -.35, head: -.25, jaw: .7 });
    if (DOWN.has(st)) { W.y = -this.spec.kneel; W.pitch = .16; W.neck = .55; W.head = .1; W.jaw = .35; W.wag = .15; }
    if (dead) { const k = smooth(0, this.spec.fall ?? 1.4, this.since); W.roll = k * 1.45; W.x = k * this.spec.lie[0]; W.y = -k * this.spec.lie[1]; W.loose = smooth(0, .5, this.since); W.neck = .4 * k; W.head = .25 * k; W.jaw = .3 * k; W.wag = 1 - k; W.turn = 0; }
    this.moves(W, A, B, st);
    // ease, so a change of state never pops; attacks follow quickly, the rest slower
    const P = this.P, e = 1 - Math.exp(-(A ? 22 : 9) * dt), snapTo = this.snap || P.y === undefined;
    for (const k in W) if (k !== 'feet') P[k] = snapTo ? W[k] : P[k] + (W[k] - P[k]) * e;
    P.feet ||= {}; for (const l of LEGS) { const f = P.feet[l] ||= [...W.feet[l]]; for (let i = 0; i < 3; i++) f[i] = snapTo ? W.feet[l][i] : f[i] + (W.feet[l][i] - f[i]) * e; }
    this.apply(P, go, run, stride);
  }
  apply(P, go, run, stride) {
    const B = this.bones, t = this.t, root = B.root, r0 = this.rest.root;
    root.position.set(r0.x + P.x, r0.y + P.y, r0.z + P.z); root.rotation.set(P.pitch, P.yaw, P.roll, 'YXZ');
    B.hips.rotation.set(-P.arch, 0, 0); B.chest.rotation.set(P.arch, 0, 0);
    for (const n of this.spec.neck) { B[n].rotation.set(P.neck / this.spec.neck.length, P.turn * .35, 0); }
    B.head.rotation.set(P.head, P.turn * .65, 0); if (B.jaw) B.jaw.rotation.x = P.jaw * this.spec.gape;
    const T = this.spec.tail; T.forEach((n, i) => { const o = B[n]; o.rotation.set(P.tail * (i ? .12 : .6) + (this.spec.curl?.[i] || 0) * P.wag, Math.sin(t * this.spec.wagRate - i * .8) * .12 * P.wag, 0); });
    this.group.updateMatrixWorld(true); inv.copy(this.body.matrixWorld).invert();
    const G = this.spec.gait;
    LEGS.forEach((l, li) => {
      const [U, L, M, F] = ['U', 'L', 'M', 'P'].map(s => B[l + s]), R = ['U', 'L', 'M', 'P'].map(s => this.rest[l + s]);
      if (P.loose > .999) { U.quaternion.identity().setFromAxisAngle(X, l[0] === 'f' ? -.35 : .25); L.quaternion.setFromAxisAngle(X, l[0] === 'f' ? .5 : -.3); M.quaternion.identity(); F.quaternion.identity(); return; }
      // where the foot wants to be: its resting place, the step it is taking, and what the attack asks
      const off = lerp(G.walkPhase[li], G.runPhase[li], run), u = (this.phase + off) % 1, duty = lerp(.66, .42, run), stance = u < duty, s = stance ? u / duty : (u - duty) / (1 - duty);
      const step = go * (stance ? lerp(.5, -.5, s) : lerp(-.5, .5, smooth(0, 1, s))) * stride * duty, lift = go * (stance ? 0 : Math.sin(s * Math.PI)) * G.lift * (1 + run * .9);
      const f = P.feet[l], foot = V(R[3].x + f[0], R[3].y + f[1] + lift, R[3].z + f[2] + step);
      // the foot folds back as it leaves the ground
      const bend = (stance ? 0 : Math.sin(s * Math.PI) * go * (l[0] === 'f' ? 1.1 : .6)) + clamp(f[1] * 2.2 / this.spec.reach, 0, .9);
      const meta = R[2].clone().sub(R[3]).applyAxisAngle(X, bend), ankle = foot.clone().add(meta);
      const hip = V().setFromMatrixPosition(m1.multiplyMatrices(inv, U.matrixWorld)), a = R[0].distanceTo(R[1]), b = R[1].distanceTo(R[2]), d = ankle.clone().sub(hip), D = clamp(d.length(), Math.abs(a - b) + .001, (a + b) * .999); d.normalize();
      const pole = R[1].clone().sub(R[0].clone().lerp(R[2], .5)).normalize(); pole.addScaledVector(d, -pole.dot(d)).normalize();
      const c = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), knee = hip.clone().addScaledVector(d, a * c).addScaledVector(pole, a * Math.sqrt(1 - c * c)), end = hip.clone().addScaledVector(d, D);
      const toe = end.clone().sub(meta);
      this.aim(U, R[1].clone().sub(R[0]), knee.clone().sub(hip), P.loose); this.aim(L, R[2].clone().sub(R[1]), end.clone().sub(knee), P.loose); this.aim(M, R[3].clone().sub(R[2]), toe.clone().sub(end), P.loose);
      // the paw stays flat on the ground unless it is in the air
      F.parent.updateWorldMatrix(true, false); q1.setFromRotationMatrix(m1.extractRotation(m1.multiplyMatrices(inv, F.parent.matrixWorld))).invert(); F.quaternion.copy(q1.multiply(qx.setFromAxisAngle(X, bend * .7)));
      if (P.loose > 0) F.quaternion.slerp(q2.identity(), P.loose);
    });
    this.group.updateMatrixWorld(true);
  }
  /** turn `bone` so its rest direction `from` points along `to` (both in figure space) */
  aim(bone, from, to, loose) {
    bone.parent.updateWorldMatrix(true, false); q1.setFromRotationMatrix(m1.extractRotation(m1.multiplyMatrices(inv, bone.parent.matrixWorld))).invert();
    q2.setFromUnitVectors(from.normalize(), to.normalize()); bone.quaternion.copy(q1.multiply(q2)); if (loose > 0) bone.quaternion.slerp(q2.identity(), loose); bone.updateWorldMatrix(false, false);
  }
}
