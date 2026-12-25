// The raven of Prologue B: blue-black feathers, it talks and keeps saying "kru". Perched or walking by default; set `fly` 0..1 to take off.
// caw() opens the beak twice ("kru, kru"): the battle or the scene shows the words. size scales it (1: about 45 cm long).
import { Creature, S } from '../hunts/creature.js'; import { speed, state } from '../prologue/limbs.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
import * as THREE from 'three'; import { prep } from '../../render/cel.js';
const C = '#141620', D = '#0b0c12', BLUE = '#24345e', BLUE2 = '#3a5490', BEAK = '#2a2a30', LEG = '#24222a';
/** a feather: a narrow pointed leaf from a to b, flat towards `n`, both sides */
function feather(c, a, b, w, n = [0, 1, 0]) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), s = d.clone().cross(V(...n)).normalize().multiplyScalar(w / 2), P = [];
  const p = [A, A.clone().addScaledVector(d, .35).add(s), A.clone().addScaledVector(d, .75).addScaledVector(s, .7), B, A.clone().addScaledVector(d, .75).addScaledVector(s, -.7), A.clone().addScaledVector(d, .35).sub(s)];
  for (let i = 1; i < p.length - 1; i++) P.push(...p[0].toArray(), ...p[i].toArray(), ...p[i + 1].toArray(), ...p[0].toArray(), ...p[i + 1].toArray(), ...p[i].toArray());
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, 5);
}
export class Raven extends Creature {
  constructor(size = 1) {
    super({ out: .004 }); this.body.scale.setScalar(size);
    const T = this.tor = this.joint(this.body);
    this.part([S.ball(C, .085, 0, 0, 0, .95, .95, 1.45), S.ball(C, .068, 0, .035, .075, .95, 1.05, 1.0),
      ...Array.from({ length: 26 }, (_, i) => { const a = (i % 7 - 3) * .42, r = Math.floor(i / 7), z = .08 - r * .055, x = Math.sin(a) * .085, y = Math.cos(a) * .078; return feather(i % 5 === 2 ? BLUE : r % 2 ? C : D, [x * .85, y * .85, z + .02], [x * 1.15, y * 1.02 - .006, z - .085], .034, [x, y, 0]); })], T);
    const N = this.neck = this.joint(T, 0, .05, .10);
    this.part([S.rod(C, [0, -.02, -.02], [0, .05, .035], .050, .040), ...[-2, -1, 0, 1, 2].map(i => feather(i % 2 ? BLUE : D, [i * .016, .0, .055], [i * .026, -.075, .06], .022, [0, 0, 1]))], N);
    const H = this.head = this.joint(N, 0, .062, .042);
    this.part([S.ball(C, .048, 0, 0, 0, .96, .95, 1.1), S.rod(BEAK, [0, .002, .035], [0, -.004, .098], .022, .011), S.cone(BEAK, [0, -.004, .096], [0, -.022, .122], .011), ...[-1, 1].flatMap(s => [S.ball('#5a6484', .0078, s * .037, .012, .028, .8, 1, 1, 0, 8), S.ball('#05050a', .0060, s * .042, .012, .031, .8, 1, 1, 0, 6), S.ball('#ffffff', .002, s * .046, .016, .034, 1, 1, 1, 7, 5)]),
      ...[-1, 0, 1].map(i => feather(BLUE, [i * .014, .034, -.008], [i * .022, .024, -.078], .018))], H);
    const J = this.jaw = this.joint(H, 0, -.014, .03); this.part([S.rod(BEAK, [0, 0, 0], [0, -.004, .068], .014, .005)], J);
    this.wings = [1, -1].map(s => {
      const w = this.joint(T, s * .068, .035, .055), tip = this.joint(w, s * .16, 0, -.02);
      this.part([S.rod(C, [0, 0, 0], [s * .16, 0, -.02], .020, .014), ...Array.from({ length: 7 }, (_, i) => feather(i % 2 ? BLUE : C, [s * (.01 + i * .022), .006, -.01], [s * (.012 + i * .028), -.004, -.165 - (i % 2) * .012], .040))], w);
      this.part([S.rod(D, [0, 0, 0], [s * .11, 0, -.02], .014, .006), ...Array.from({ length: 6 }, (_, i) => feather(i % 2 ? D : BLUE2, [s * i * .018, 0, -.01], [s * (.06 + i * .050), -.004, -.19 + i * .024], .032))], tip);
      return { s, w, tip };
    });
    const Tl = this.tail = this.joint(T, 0, .01, -.11); this.part(Array.from({ length: 7 }, (_, i) => feather(i % 2 ? BLUE : D, [(i - 3) * .008, 0, 0], [(i - 3) * .034, -.012, -.17 + Math.abs(i - 3) * .012], .038)), Tl);
    this.legs = [1, -1].map(s => { const L = this.joint(this.body); this.part([S.rod(C, [0, .02, 0], [0, -.035, -.008], .022, .010), S.rod(LEG, [0, -.03, -.008], [0, -.095, .006], .0065, .0055), ...[[-.022, .042], [0, .052], [.022, .042], [0, -.036]].map(([x, z]) => S.rod(LEG, [0, -.093, .006], [x, -.103, z], .0055, .002))], L); return { s, L }; });
    this.points.ftL = this.legs[0].L; this.points.ftR = this.legs[1].L; this.points.haL = this.wings[0].tip; this.points.haR = this.wings[1].tip;
    this.point('head', H); this.point('mouth', H, 0, -.01, .12); this.point('chest', T, 0, .02, .06); this.point('hips', T, 0, 0, -.08);
    this.cap('chest', [0, .17 * size, -.05 * size], [0, .19 * size, .08 * size], .09 * size); this.cap('head', [0, .30 * size, .14 * size], [0, .31 * size, .16 * size], .06 * size);
    this.fly = 0; this.cawT = 0; this.air = 0; this.ph = 0;
  }
  caw() { this.cawT = .9; }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / .4); this.air += (this.fly - this.air) * (1 - Math.exp(-5 * dt)); this.cawT = Math.max(0, this.cawT - dt);
    const a = this.air, c = this.ph += dt * v * 18, open = this.cawT > 0 ? Math.max(0, Math.sin((.9 - this.cawT) / .9 * TAU * 2)) : 0, flap = Math.sin(t * 15);
    const hop = Math.abs(Math.sin(c * .5)) * .035 * k * (1 - a), dead = s.dead ? smooth(0, .5, s.t) : 0;
    const T = this.tor; T.position.set(0, .175 + hop + a * (.9 - flap * .03) - dead * .09, 0); T.rotation.set(lerp(-.38, -.05, a) - open * .12, 0, dead * 1.4);
    this.neck.rotation.x = .12 - open * .3 + Math.max(0, Math.sin(t * .6) - .9) * 6 * (1 - a) * (this.cawT ? 0 : 1); this.head.rotation.set(.22 - open * .35, Math.sin(Math.floor(t * 1.4) * 2.4) * .6 * (1 - a), Math.sin(Math.floor(t * .8) * 4.1) * .25 * (1 - a)); this.jaw.rotation.x = open * .7;
    for (const { s: e, w, tip } of this.wings) { w.rotation.set(0, e * lerp(1.38, 0, a), e * lerp(-.16, flap * .8, a)); tip.rotation.set(0, e * lerp(.14, 0, a), e * a * Math.sin(t * 15 - 1) * .5); w.scale.x = lerp(.55, 1, a); }
    this.tail.rotation.x = lerp(-.06, .05, a) + Math.sin(t * 2.3) * .03 + open * .2;
    for (const { s: e, L } of this.legs) { L.position.set(e * .036, T.position.y - .065 - a * .0, lerp(.0, -.08, a) + Math.sin(c + (e > 0 ? 0 : Math.PI)) * .02 * k); L.rotation.x = a * 1.2; }
  }
}
