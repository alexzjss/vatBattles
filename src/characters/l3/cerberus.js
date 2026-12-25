// 334, Cérbero: um mastim gigante de três cabeças, fogo na boca e nos olhos, cauda em tridente e uma corrente partida em cada pescoço.
// state: 'idle' 'walk' 'run' 'dying'; golpes em `act = { id, t }`: bite (as três, uma atrás da outra: .6, .85 e 1.1 s), flames (sopro, 1 a 2.4 s), stomp (.9 s), tail (.8 s).
// O fogo não faz parte da malha: chame fx(dt, camera) a cada quadro. rig.world('mouthC' | 'mouthL' | 'mouthR') são as bocas.
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted, HIDE as H } from './sculpt.js'; import { Fire } from './fire.js'; import { V, clamp, lerp, smooth, rng, TAU } from '../../core/math.js';

const C = { coat: '#211418', top: '#100b0e', belly: '#3e2220', muzzle: '#160e11', nose: '#0c0708', lid: '#070404', claw: '#8d8370', tooth: '#e8dcc0', gum: '#5a1518', iron: '#2c2a32', iron2: '#1c1a20', horn: '#8a7a66', eye: '#ffb02a', ember: '#ff5a14' };
const sides = [['L', 1], ['R', -1]], HEADS = [['C', 0, 0], ['L', 1, .42], ['R', -1, -.42]];
export class Cerberus extends Sculpted {
  constructor(size = 3) {
    super({ out: .0055, gloss: .12, rim: .3 }); this.size = size; this.state = 'idle'; this.act = null;
    const bones = [['root', null, [0, 0, 0]], ['hips', 'root', [0, .80, -.50]], ['spine', 'hips', [0, .84, -.14]], ['chest', 'spine', [0, .88, .26]],
      ['tail1', 'hips', [0, .86, -.72]], ['tail2', 'tail1', [0, .92, -.98]], ['tail3', 'tail2', [0, .98, -1.22]], ['tail4', 'tail3', [0, 1.05, -1.44]]];
    for (const [s, k] of sides) bones.push(['sh' + s, 'chest', [k * .26, .80, .32]], ['el' + s, 'sh' + s, [k * .31, .48, .24]], ['wr' + s, 'el' + s, [k * .31, .17, .33]],
      ['th' + s, 'hips', [k * .20, .76, -.54]], ['kn' + s, 'th' + s, [k * .27, .50, -.34]], ['hk' + s, 'kn' + s, [k * .25, .26, -.66]]);
    // each head: its neck leaves the chest its own way; everything on it is measured from the neck's root and turned by yaw
    const head = HEADS.map(([n, k, yaw]) => {
      const base = V(k * .16, k ? .96 : 1.04, .40), c = Math.cos(yaw), s = Math.sin(yaw), at = (x, y, z) => [base.x + x * c + z * s, base.y + y - (k ? .03 : 0), base.z - x * s + z * c];
      bones.push(['neck' + n, 'chest', at(0, 0, 0)], ['head' + n, 'neck' + n, at(0, .28, .32)], ['jaw' + n, 'head' + n, at(0, .22, .40)]);
      return { n, k, yaw, at, rest: at(0, .28, .32) };
    });
    const p = (b, a, to, r, r1, color = C.coat, o = {}) => ({ b, a, c: to, r, r1, color, ...o });
    const body = [
      p('chest', [0, .80, .16], [0, .86, .34], .36, .34, C.coat, { s: [1, 1.02, 1] }), p('spine', [0, .82, -.18], [0, .82, .12], .22, .31, C.coat, { s: [.95, 1, 1] }), p('hips', [0, .80, -.56], [0, .80, -.28], .25, .21),
      p('chest', [0, .66, .36], [0, .84, .48], .22, .24, C.belly),
      ...[-1, 1].map(k => p('chest', [k * .15, 1.02, .14], [k * .2, .92, .36], .17, .17)), // the hump of the shoulders
      ...head.flatMap(({ n, at }) => [p('neck' + n, at(0, -.06, -.06), at(0, .26, .28), .205, .145), p('neck' + n, at(0, -.10, .06), at(0, .18, .32), .12, .085, C.belly),
        p('head' + n, at(0, .30, .32), at(0, .32, .42), .175, .165), p('head' + n, at(0, .295, .46), at(0, .265, .66), .105, .082, C.muzzle, { s: [1, .9, 1], k: .05 }),
        ...[-1, 1].flatMap(k => [p('head' + n, at(k * .11, .25, .36), at(k * .07, .25, .50), .085, .05), p('head' + n, at(k * .045, .395, .50), at(k * .13, .375, .38), .032, .052, C.coat, { k: .045 }), p('head' + n, at(k * .055, .25, .60), at(k * .06, .24, .68), .055, .042, C.muzzle, { k: .03 })])]),
      ...sides.flatMap(([s, k]) => [
        p('sh' + s, [k * .22, .90, .28], [k * .31, .50, .25], .20, .10), p('el' + s, [k * .31, .48, .24], [k * .31, .20, .33], .112, .072, C.coat, { k: .06 }), p('wr' + s, [k * .31, .18, .33], [k * .31, .09, .38], .078, .085, C.coat, { k: .05 }), p('wr' + s, [k * .31, .075, .38], [k * .31, .07, .48], .095, .078, C.coat, { k: .04, s: [1.15, .8, 1] }),
        p('th' + s, [k * .18, .80, -.52], [k * .28, .54, -.38], .22, .13, C.coat, { s: [.8, 1, 1] }), p('kn' + s, [k * .27, .50, -.34], [k * .25, .28, -.63], .115, .068, C.coat, { k: .07 }), p('hk' + s, [k * .25, .26, -.66], [k * .25, .10, -.56], .072, .068, C.coat, { k: .05 }), p('hk' + s, [k * .25, .07, -.56], [k * .25, .065, -.46], .09, .072, C.coat, { k: .04, s: [1.15, .8, 1] })]),
      p('tail1', [0, .86, -.68], [0, .92, -.98], .11, .075), p('tail2', [0, .92, -.98], [0, .98, -1.22], .075, .058, C.coat, { k: .04 }), p('tail3', [0, .98, -1.22], [0, 1.05, -1.44], .058, .046, C.coat, { k: .03 }), p('tail4', [0, 1.05, -1.44], [0, 1.12, -1.62], .046, .034, C.top, { k: .03 }),
    ];
    const jaws = head.map(({ n, at }) => ({ parts: [p('jaw' + n, at(0, .19, .38), at(0, .15, .63), .085, .052, C.muzzle, { s: [1, .75, 1] }), p('jaw' + n, at(-.06, .20, .38), at(.06, .20, .38), .07, .07)], cell: .014 }));
    const ember = new THREE.Color(C.ember), dark = new THREE.Color(C.top);
    const paint = (q, n, col) => { col.lerp(dark, smooth(.3, .95, n.y) * .7); if (q.y < .12) col.lerp(dark, .4); };
    const crest = (q, n, R) => {
      if (n.y < .2 && q.z < .5) return null; const ridge = Math.abs(q.x) < .13 && n.y > .5 && q.z < .45 && q.z > -.6, nape = q.y > 1.05 && n.y > .1 && q.z < .7 && q.y < 1.42, chest = q.z > .35 && q.y < .95 && q.y > .5;
      if (!ridge && !nape && !chest) return null; if (nape && q.z > .62) return null;
      return { dir: chest ? V(n.x * .2, -1, -.2) : V(0, .1, -1), len: (ridge ? .17 : chest ? .11 : .10) * (.6 + R() * .7), w: .022, lift: ridge ? .7 : .25, color: ridge && R() < .5 ? C.top : undefined };
    };
    this.skin(bones, [{ parts: body, cell: .022, k: .11, paint }, ...jaws], { fur: [[0, crest, { every: 3 }]] });

    const tongues = [], R = rng(31), ring = (radius, n, phase) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU + phase) * radius, Math.sin(i / n * TAU + phase) * radius]);
    this.chains = [];
    for (const { n, k, yaw, at, rest } of head) {
      const dir = V(Math.sin(yaw), 0, Math.cos(yaw)), right = V(Math.cos(yaw), 0, -Math.sin(yaw));
      const bits = [];
      for (const s of [-1, 1]) bits.push(S.ball(C.lid, .045, ...at(s * .085, .345, .515), 1, .6, 1, H, 10), S.ball(C.eye, .030, ...at(s * .092, .345, .535), .9, .6, .9, 7, 10),
        S.cone(C.coat, at(s * .11, .42, .30), at(s * .19, .55, .24), .062, H, 7), S.cone(C.gum, at(s * .11, .43, .325), at(s * .165, .52, .265), .030, H, 6),
        S.cone(C.tooth, at(s * .048, .215, .665), at(s * .052, .125, .675), .019, H, 6), ...[0, 1, 2, 3].map(i => S.cone(C.tooth, at(s * (.066 + i * .006), .215, .62 - i * .048), at(s * (.07 + i * .006), .175 - (i % 2) * .012, .625 - i * .048), .012, H, 5)));
      bits.push(S.ball(C.nose, .048, ...at(0, .295, .735), 1.25, .8, .8, H, 12), S.rod(C.gum, at(0, .205, .42), at(0, .215, .65), .055, .032, H, 8));
      this.on('head' + n, bits);
      this.on('jaw' + n, [S.rod(C.gum, at(0, .19, .40), at(0, .18, .61), .052, .028, H, 8), S.ball(C.ember, .055, ...at(0, .205, .44), 1.2, .5, 1.2, 7, 8),
        ...[-1, 1].flatMap(s => [S.cone(C.tooth, at(s * .040, .175, .645), at(s * .045, .265, .645), .017, H, 6), ...[0, 1, 2].map(i => S.cone(C.tooth, at(s * (.055 + i * .007), .18, .595 - i * .048), at(s * (.058 + i * .007), .222, .59 - i * .048), .011, H, 5))])]);
      // collar, and what is left of the chain: a few links that swing from it
      const mid = V(...at(0, .10, .14)), axis = V(...at(0, .28, .32)).sub(V(...at(0, 0, 0))).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis);
      const torus = (r, t, pos, quat, color) => { const g = new THREE.TorusGeometry(r, t, 6, 20).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(pos, quat, V(1, 1, 1))); const c = new THREE.Color(color), m = g.attributes.position.count, a = new Float32Array(m * 3), mm = new Float32Array(m).fill(4); for (let i = 0; i < m; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('aSN', g.attributes.normal.clone()); g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mm, 1)); return g; };
      const rad = .185, up = V(0, 1, 0).applyQuaternion(q), x = V(1, 0, 0).applyQuaternion(q);
      this.on('neck' + n, [torus(rad, .030, mid.clone(), q, C.iron2), torus(rad, .012, mid.clone().addScaledVector(axis, .03), q, C.iron),
        ...ring(rad + .012, 9, .3).map(([a, b]) => S.ball(C.iron, .022, ...mid.clone().addScaledVector(x, a).addScaledVector(up, b).toArray(), 1, 1, 1, 4, 8))]);
      const hang = mid.clone().addScaledVector(up, -rad).addScaledVector(dir, .03), r0 = this.rest['neck' + n];
      let parent = this.bones['neck' + n], pos = hang.clone().sub(V(...r0));
      const links = [], nLinks = n === 'C' ? 6 : n === 'L' ? 5 : 4;
      for (let i = 0; i < nLinks; i++) {
        const j = this.joint(parent, pos.x, pos.y, pos.z), turn = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw + (i % 2 ? Math.PI / 2 : 0));
        this.part([torus(.042, .014, V(0, -.04, 0), turn, i === nLinks - 1 ? C.iron2 : C.iron)], j); links.push(j); parent = j; pos = V(0, -.078, 0);
      }
      this.chains.push(links);
      this.pin('mouth' + n, 'head' + n, ...at(0, .20, .70));
      const h = this.bones['head' + n], rh = this.rest['head' + n], local = (x2, y2, z2) => { const a = at(x2, y2, z2); return [a[0] - rh[0], a[1] - rh[1], a[2] - rh[2]]; };
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tongues.push([h, local(s * (.10 + i * .022), .35 + i * .004, .52 - i * .035), .048 - i * .008, .22 + i * .05]);
      for (let i = 0; i < 7; i++) tongues.push([h, local((R() - .5) * .13, .19 + R() * .02, .50 + R() * .18), .038 + R() * .030, .11 + R() * .12]);
    }
    this.point('mouth', this.bones.headC, 0, -.08, .38);
    this.fire = new Fire(tongues, { seed: 5, k: .8 }); this.group.add(this.fire.mesh);
    // the breath: long tongues that leave each mouth along the way it faces
    this.breath = new Fire(head.flatMap(({ n }) => Array.from({ length: 16 }, (_, i) => [this.points['mouth' + n], [(R() - .5) * .10 * (1 + i * .12), (R() - .5) * .08 - i * .012, i * .085], .04 + i * .011, .14 + i * .018])), { seed: 8, k: 0 }); this.breath.mesh.visible = false; this.group.add(this.breath.mesh);
    // trident: three blades of black iron-like horn at the end of the tail
    const t0 = [0, 1.12, -1.62], blade = (a, b, r) => S.cone(C.horn, a, b, r, H, 4);
    this.on('tail4', [S.ball(C.top, .058, ...t0, 1, 1, 1, H, 8), blade(t0, [0, 1.25, -2.02], .050), ...[-1, 1].flatMap(s => [S.rod(C.horn, t0, [s * .13, 1.16, -1.70], .034, .028, H, 6), blade([s * .13, 1.16, -1.70], [s * .15, 1.24, -1.96], .036), blade([s * .13, 1.16, -1.70], [s * .22, 1.14, -1.66], .020)])]);
    for (const [s, k] of sides) for (const [bone, x, z] of [['wr', .31, .53], ['hk', .25, -.42]]) this.on(bone + s, [-1.5, -.5, .5, 1.5].map(i => S.cone(C.claw, [k * x + i * .05, .085, z - Math.abs(i) * .015], [k * x + i * .065, .0, z + .085 - Math.abs(i) * .015], .022, H, 5)));
    this.pin('head', 'headC', ...head[0].at(0, .30, .42)); this.pin('chest', 'chest', 0, .86, .34); this.pin('hips', 'hips', 0, .80, -.50); this.pin('tailTip', 'tail4', 0, 1.22, -1.95);
    for (const [s, k] of sides) { this.pin('ha' + s, 'wr' + s, k * .31, .08, .46); this.pin('ft' + s, 'hk' + s, k * .25, .07, -.48); }
    this.body.scale.setScalar(size); this.cap('chest', [0, .84 * size, -.55 * size], [0, .90 * size, .40 * size], .36 * size); this.cap('head', [0, 1.34 * size, .72 * size], [0, 1.33 * size, 1.05 * size], .17 * size);
    this.P = {}; this.ph = 0; this.heat = 0; this.animate(1);
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { crouch: 0, stride: 0, rate: 0, die: 0, tail: 0, breath: 0, rear: 0, pitch: 0, z: 0, whip: 0, n: { C: 0, L: 0, R: 0 }, j: { C: 0, L: 0, R: 0 } };
    if (st === 'walk') Object.assign(W, { stride: .4, rate: 4.2 }); else if (st === 'run') Object.assign(W, { stride: .7, rate: 7.5, tail: .2 }); else if (st === 'dying') Object.assign(W, { die: 1 });
    HEADS.forEach(([n], i) => W.j[n] = st === 'dying' ? .35 : .12 + Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * .12);
    if (act?.id === 'bite') HEADS.forEach(([n], i) => { const hit = [.6, .85, 1.1][i], w = wind(act.t, hit, .45), k = snap(act.t, hit, .35); W.n[n] = -w * .35 + k * .55; W.j[n] = act.t < hit ? .15 + w * .7 : .85 * (1 - smooth(hit - .03, hit + .06, act.t)); W.z += k * .06; });
    else if (act?.id === 'flames') { const w = wind(act.t, 1, .7), k = smooth(.95, 1.15, act.t) * (1 - smooth(2.3, 2.6, act.t)); W.breath = k; W.crouch = k * .07 + w * .04; W.pitch = k * .05; for (const [n] of HEADS) { W.n[n] = -w * .45 + k * .28; W.j[n] = .2 + w * .2 + k * .75; } }
    else if (act?.id === 'stomp') { const up = smooth(.1, .7, act.t) * (1 - smooth(.78, .9, act.t)); W.rear = up; W.crouch = snap(act.t, .9, .5) * .1; for (const [n] of HEADS) { W.n[n] = -up * .25 + snap(act.t, .9, .4) * .35; W.j[n] = .15 + up * .5; } }
    else if (act?.id === 'tail') { W.whip = smooth(.2, .55, act.t) * (1 - smooth(1.1, 1.5, act.t)); }
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 14 : st === 'dying' ? 2.5 : 5) * dt);
    for (const k in W) { if (k === 'n' || k === 'j') { P[k] ||= { ...W[k] }; for (const n in W[k]) P[k][n] += (W[k][n] - P[k][n]) * q; } else P[k] = k === 'rate' ? W[k] : (P[k] ?? W[k]) + (W[k] - (P[k] ?? W[k])) * q; }
    this.ph += dt * P.rate; const die = P.die, br = Math.sin(t * 1.7) * .008 * (1 - die), rear = P.rear, down = die * .48;
    b.root.position.set(0, -down, P.z); b.root.rotation.z = die * .16;
    b.hips.position.y = .80 - P.crouch + br; b.hips.rotation.x = P.pitch - rear * .42; b.spine.rotation.x = Math.sin(t * 1.7) * .01; b.chest.rotation.x = -P.pitch * .4;
    HEADS.forEach(([n, k], i) => {
      const w = Math.sin(t * .8 + i * 2.3), sag = die * (k ? .5 : .75);
      b['neck' + n].rotation.set(P.n[n] * .7 + sag + rear * .2 + Math.sin(t * 1.3 + i * 1.9) * .05 * (1 - die), w * .12 * (1 - die) * (1 - P.breath) + k * die * .25, 0);
      b['head' + n].rotation.set(P.n[n] * .2 + die * .15 + Math.sin(t * 1.1 + i) * .04 * (1 - die), Math.sin(t * .8 + i * 2.3 - .8) * .13 * (1 - die) * (1 - P.breath), k * die * .5);
      b['jaw' + n].rotation.x = P.j[n] * .55;
    });
    const sw = P.whip * Math.sin(clamp(((act?.t ?? 0) - .55) / .5) * Math.PI * 1.5);
    ['tail1', 'tail2', 'tail3', 'tail4'].forEach((n, i) => b[n].rotation.set(P.whip * .22 - die * (.45 - i * .06) + P.tail * .1, Math.sin(t * 1.6 - i * .9) * .16 * (1 - die) * (1 - P.whip) - P.whip * (i ? .5 : .8) + sw * (i ? .75 : 1.2), 0));
    this.chains.forEach((links, c) => { let px = -(b.hips.rotation.x + b['neck' + HEADS[c][0]].rotation.x); links.forEach((j, i) => { j.rotation.x = (i ? 0 : px) + Math.sin(t * 2.3 + c * 2 + i * .7) * .07 * (1 - die) + P.stride * Math.sin(this.ph * 2 - i * .6) * .25; j.rotation.z = Math.sin(t * 1.9 + c + i * .9) * .05 * (1 - die); }); });
    for (const [s, k] of sides) for (const front of [1, 0]) {
      const ph = this.ph + (k > 0 ? 0 : Math.PI) + (front ? Math.PI * .5 : 0), w = Math.sin(ph) * P.stride * .7, up = Math.max(0, Math.cos(ph)) * P.stride;
      if (front) { b['sh' + s].rotation.x = -w - P.pitch + rear * .42 - rear * (1 + k * .18) + die * -.8; b['el' + s].rotation.x = up * .8 + rear * 1.1 - die * .7; b['wr' + s].rotation.x = up * .7 + rear * .5 + die * 1.5; }
      else { b['th' + s].rotation.x = -w - P.pitch + rear * .42 - P.crouch * 2.2 - die * .9; b['kn' + s].rotation.x = up * .5 + P.crouch * 3.8 + die * 1.5; b['hk' + s].rotation.x = -up * .3 - P.crouch * 1.8 - die * 1.7; }
    }
  }
  /** fire in the eyes and the mouths; call every frame it is drawn */
  fx(dt, camera) {
    this.group.updateMatrixWorld(true); const alive = 1 - (this.P.die || 0), br = this.P.breath || 0, k = this.size;
    // the fire sits in the world, the group that holds the meshes does not move it
    for (const f of [this.fire, this.breath]) f.mesh.position.set(0, 0, 0), f.mesh.matrixAutoUpdate = false, f.mesh.matrixWorldAutoUpdate = false, f.mesh.matrixWorld.identity();
    this.fire.step(camera, k, .75 * alive); this.breath.mesh.visible = br > .02; if (br > .02) this.breath.step(camera, k, br * .8);
  }
  dispose() { this.fire.dispose(); this.breath.dispose(); super.dispose(); }
}
