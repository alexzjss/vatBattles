// The mushroom golem, some 2.5 m of him: a swollen green body under a broad purple cap, glowing mushrooms growing on him and small caps about his feet.
// He is peaceful. Frightened, he shrinks into little purple mushrooms; before Ekklai's katana, he bows. He has no attack.
import * as THREE from 'three'; import { Creature, S } from '../hunts/creature.js'; import { speed, state } from './limbs.js'; import { prep } from '../../render/cel.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
const PURPLE = '#4a3f8e', DEEP = '#2e2660', GILL = '#c9a8b8', DOT = '#e4dcf4', GREEN = '#5d7a4a', DARK = '#3a5234', PALE = '#8aa06a', STEM = '#a58a98', ROT = '#4a2a22', GLOW = '#8ff0ff', GLOW2 = '#d89aff';
const lathe = (c, pts, m = 5, n = 26) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed(); g.deleteAttribute('uv'); g.computeVertexNormals(); return prep(g, c, m); };
/** a cap of radius r, its rim at height 0, with pale dots scattered over the dome */
function cap(r, h, dots) {
  const dome = [[r * .99, 0], [r, h * .14], [r * .90, h * .42], [r * .70, h * .72], [r * .40, h * .93], [.001, h]];
  const at = u => { const i = Math.min(dome.length - 2, Math.floor(u)), f = u - i; return [lerp(dome[i][0], dome[i + 1][0], f), lerp(dome[i][1], dome[i + 1][1], f)]; };
  return [lathe(PURPLE, dome), lathe(DEEP, [[r * .93, -h * .10], [r * .99, 0]]), lathe(GILL, [[r * .34, h * .02], [r * .93, -h * .10]]),
    ...Array.from({ length: dots }, (_, i) => { const u = .5 + (i / dots) * 4.1, a = i * 2.39996, [x, y] = at(u), s = r * (.030 + (i % 4) * .012); return S.ball(DOT, s, Math.cos(a) * x, y + s * .1, Math.sin(a) * x, 1, .55, 1, 5, 7); })];
}
const moved = (list, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), V(1, 1, 1)); for (const g of list) g.applyMatrix4(m); return list; };
export class MushroomGolem extends Creature {
  constructor() {
    super({ out: .013 });
    const B = this.big = this.joint(this.body), T = this.tor = this.joint(B, 0, .22, 0);
    const belly = [[.001, 0], [.40, .02], [.62, .20], [.70, .46], [.66, .80], [.54, 1.10], [.38, 1.34], [.24, 1.46], [.001, 1.50]];
    this.part([lathe(GREEN, belly, 5, 30), ...[[.30, .45, .60, PALE], [-.36, .80, .52, PALE], [.55, .95, -.10, DARK], [-.60, .50, -.20, DARK], [.10, .70, -.64, DARK], [-.20, 1.15, -.48, DARK], [.38, .30, -.55, DARK]].map(([x, y, z, c]) => S.ball(c, .13, x * .93, y, z * .93, 1, 1.3, 1, 5, 9)),
      ...[[.22, 1.05, .52], [.18, .96, .56], [.27, .84, .59], [-.42, .34, .50], [-.50, .28, .42]].map(([x, y, z]) => S.ball(ROT, .045, x, y, z, 1, 1.5, .5, 5, 7))], T);
    // small glowing mushrooms growing out of him
    const sprout = (x, y, z, s, c) => { const out = V(x, 0, z).normalize(), tip = V(x, y, z).addScaledVector(out, .10 * s).add(V(0, .09 * s, 0)); return [S.rod(STEM, [x * .93, y - .02, z * .93], tip.toArray(), .022 * s, .016 * s), S.ball(c, .065 * s, tip.x, tip.y, tip.z, 1, .55, 1, 7, 9)]; };
    this.part([[.60, .62, .26, 1.2, GLOW], [.64, .44, .12, .8, GLOW2], [-.66, .80, .05, 1.1, GLOW2], [-.60, .95, .16, .7, GLOW], [-.34, 1.24, .26, .8, GLOW], [.20, .66, -.65, 1.3, GLOW2], [-.30, .52, -.60, 1, GLOW], [.48, 1.00, -.30, .9, GLOW], [-.52, .24, .42, .7, GLOW2]].flatMap(a => sprout(...a)), T);
    const N = this.neck = this.joint(T, 0, 1.42, 0); this.part([lathe(STEM, [[.27, -.06], [.21, .10], [.19, .26], [.24, .40], [.001, .44]]), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = i / 9 * TAU; return S.rod(DEEP, [Math.cos(a) * .245, -.02, Math.sin(a) * .245], [Math.cos(a) * .21, .26, Math.sin(a) * .21], .012, .006); })], N);
    const H = this.head = this.joint(N, 0, .36, 0); this.part(cap(.74, .48, 62), H);
    // two dim slits in the shade under the cap
    this.eyes = this.joint(N, 0, .26, 0); this.part([S.ball('#e8d8ff', .030, .075, 0, .185, 1.6, .45, .6, 7, 8), S.ball('#e8d8ff', .030, -.075, 0, .185, 1.6, .45, .6, 7, 8)], this.eyes);
    const tw = this.joint(T, -.52, 1.02, .30); this.part([S.rod('#4a3222', [0, 0, 0], [-.42, .02, .16], .016, .006), S.rod('#4a3222', [-.24, .015, .09], [-.30, .12, .10], .008, .003)], tw);
    this.arms = [1, -1].map(s => { const a = this.joint(T, s * .58, .92, .08); this.part([S.ball(DARK, .13, 0, 0, 0), S.rod(DARK, [0, 0, 0], [s * .14, -.34, .06], .12, .10), S.rod(GREEN, [s * .14, -.34, .06], [s * .16, -.62, .14], .10, .13), S.ball(ROT, .14, s * .16, -.64, .14, .9, 1.15, .9), ...[-1, 0, 1].map(i => S.cone(ROT, [s * .16 + i * .06, -.74, .18], [s * .16 + i * .09, -.90, .22], .045))], a); return { s, a }; });
    // the little caps about him: under them, the stubs he walks on
    this.feet = [[.50, .44, .30, .16], [-.50, .42, .29, -.14], [.08, .66, .32, 0], [-.60, -.28, .24, -.1], [.60, -.30, .25, .1]].map(([x, z, r, lean]) => { const o = this.joint(B, x, 0, z); this.part([S.rod(STEM, [0, 0, 0], [0, r * .62, 0], r * .42, r * .30), ...moved(cap(r, r * .62, 14), 0, r * .56, 0, .08, -lean)], o); return { o, x, z }; });
    // what is left when he is afraid
    this.little = [[0, .10, .22], [.44, -.12, .17], [-.40, -.06, .19], [.18, .46, .13], [-.22, .40, .15], [.30, -.44, .14], [-.34, -.40, .12]].map(([x, z, r], i) => { const o = this.joint(this.body, x, 0, z); this.part([S.rod(STEM, [0, 0, 0], [0, r * 1.5, 0], r * .36, r * .28), ...moved(cap(r, r * .7, 10), 0, r * 1.42, 0, (i % 3 - 1) * .14, (i % 2 ? .16 : -.1))], o); return { o, i }; });
    this.point('head', H, 0, .2, 0); this.point('chest', T, 0, .8, 0); this.point('hips', T, 0, .3, 0); this.points.haL = this.point('armL', this.arms[0].a, .16, -.66, .14); this.points.haR = this.point('armR', this.arms[1].a, -.16, -.66, .14);
    this.cap('chest', [0, .65, 0], [0, 1.3, 0], .62); this.cap('head', [0, 2.3, 0], [0, 2.45, 0], .55);
    this.shy = 0; this.bowK = 0; this.ph = 0; this.fear = false; this.bowing = false; this.dead = 0;
  }
  /** 0 whole .. 1 gone to little mushrooms. The battle or the scene sets `fear` and `bowing`; 'cower' and 'bow' as attack ids do the same */
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v / .8);
    const afraid = this.fear || s.id === 'cower' || s.dead, bowing = this.bowing || s.id === 'bow';
    this.shy = clamp(this.shy + (afraid ? dt / .9 : -dt / 1.4)); this.bowK += ((bowing ? 1 : 0) - this.bowK) * (1 - Math.exp(-3 * dt)); this.ph += dt * (2.2 + v * 2);
    const c = this.ph, q = this.shy, shake = afraid ? Math.sin(t * 38) * .03 * (1 - q) : 0, gone = smooth(.25, .75, q), hurt = s.hit ? .1 : 0, low = s.low ? 1 : 0;
    this.big.scale.setScalar(Math.max(.001, 1 - gone)); this.big.visible = gone < .999; this.big.position.set(shake, -smooth(0, .4, q) * .15, 0);
    const B2 = this.tor; B2.position.y = .22 + Math.sin(t * 1.4) * .012 + Math.abs(Math.sin(c)) * .07 * k - q * .1 - low * .1; B2.scale.set(1 + Math.sin(t * 1.4) * .012, 1 - Math.sin(t * 1.4) * .015 - q * .18, 1 + Math.sin(t * 1.4) * .012);
    B2.rotation.set(this.bowK * .62 + k * .08 - hurt + low * .3, 0, Math.sin(c) * .10 * k + Math.sin(t * .6) * .015);
    this.neck.rotation.set(this.bowK * .42 + low * .2, 0, -Math.sin(c) * .06 * k); this.head.rotation.set(Math.sin(t * .9) * .025, 0, Math.sin(t * .7) * .03 - Math.sin(c - .5) * .08 * k); this.eyes.scale.y = Math.sin(t * .7) > .985 || this.bowK > .7 ? .1 : 1;
    for (const { s: e, a } of this.arms) a.rotation.set(-Math.sin(c + (e > 0 ? 0 : Math.PI)) * .35 * k - this.bowK * .75 - q * 1.6, 0, e * (.04 + Math.sin(t * 1.4) * .03 - this.bowK * .1 - q * .3));
    this.feet.forEach(({ o, x, z }, i) => { const p = c + i * 2.1; o.position.set(x, Math.max(0, Math.sin(p)) * .12 * k, z + Math.cos(p) * .10 * k); o.scale.setScalar(Math.max(.001, 1 - gone)); });
    for (const { o, i } of this.little) { const u = clamp((q - .35 - i * .04) / .35), pop = u < 1 ? u * u * (3 - 2 * u) * (1 + Math.sin(u * Math.PI) * .25) : 1; o.visible = u > .001; o.scale.setScalar(Math.max(.001, pop * (s.dead ? 1 - smooth(3, 5, s.t) * .25 : 1))); o.rotation.z = q > .99 ? Math.sin(t * 9 + i) * .03 * (afraid ? 1 : 0) : 0; }
  }
}
