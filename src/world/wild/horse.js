// A horse built in code, its nose to +z and its hooves on y = 0: a body that bobs, a neck that lowers to graze, a tail and four legs of two bones. combat/wild/horses.js says what it is doing; pose() draws it.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, bar, box, cone } from '../kit.js'; import { celEnv } from '../../render/cel.js'; import { V, lerp, damp, TAU } from '../../core/math.js';

/** coat, mane, hoof */
export const COATS = [['#8a5636', '#2a1a14', '#2c2420'], ['#3c3438', '#17141a', '#201c20'], ['#c9bba4', '#efe8da', '#5a4c42'], ['#a86a34', '#e2c48c', '#3a2c22'], ['#7d7a80', '#32303a', '#28242a']];
/** where each leg hangs, and when it comes down in a stride: walk, trot, gallop */
const LEGS = [[-.22, .48, 1], [.22, .48, 1], [-.24, -.52, 0], [.24, -.52, 0]], BEAT = [[.25, .75, 0, .5], [0, .5, .5, 0], [.52, .66, 0, .12]];
let MAT = null;

export class Horse3D {
  /** tack: false leaves off the blanket, the saddle and its straps (a carriage horse) */
  constructor(coat = 0, { tack = true } = {}) {
    const [c, m, h] = COATS[coat % COATS.length], mat = MAT ||= celEnv(), mesh = (list, at) => { const q = new THREE.Mesh(mergeGeometries(list), mat); q.layers.enable(2); q.frustumCulled = false; at.add(q); return q; }, group = (at, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); at.add(g); return g; };
    const root = this.root = new THREE.Group(); root.rotation.order = 'YXZ'; const body = this.body = group(root, 0, 0, 0);
    // barrel, chest and quarters; a blanket, a saddle and its two straps
    mesh([ball(.40, 0, 1.12, 0, c, 2, 12, .92, .92, 1.62), ball(.37, 0, 1.15, .46, c, 2, 12, .9, 1.02, 1), ball(.39, 0, 1.17, -.48, c, 2, 12, .95, .98, 1),
      ...(tack ? [box(.70, .06, .66, 0, 1.47, .02, '#7a2f2c', 2), box(.04, .36, .56, -.37, 1.30, .02, '#7a2f2c', 2), box(.04, .36, .56, .37, 1.30, .02, '#7a2f2c', 2), box(.42, .11, .50, 0, 1.52, 0, '#4a2e22', 2), box(.38, .13, .09, 0, 1.60, -.24, '#4a2e22', 2), box(.14, .16, .08, 0, 1.60, .25, '#4a2e22', 2), box(.05, .60, .07, -.385, 1.06, .1, '#2c2018', 2), box(.05, .60, .07, .385, 1.06, .1, '#2c2018', 2), box(.13, .05, .11, -.43, .74, .14, '#b9a06a', 4), box(.13, .05, .11, .43, .74, .14, '#b9a06a', 4)] : [])], body);
    const neck = this.neck = group(body, 0, 1.28, .66);
    mesh([bar(V(0, -.05, -.06), V(0, .56, .36), .23, .13, c, 2, 8), ball(.16, 0, .58, .38, c, 2, 8), ...[0, 1, 2, 3, 4, 5].map(i => box(.07, .17, .15, 0, .12 + i * .1, -.13 + i * .09 + .02, m, 2, 0, .62))], neck);
    const head = this.head = group(neck, 0, .60, .40);
    mesh([bar(V(0, .03, -.02), V(0, -.18, .38), .15, .085, c, 2, 8), ball(.095, 0, -.19, .39, c, 2, 8), ball(.03, -.055, -.19, .46, h, 2, 6), ball(.03, .055, -.19, .46, h, 2, 6), ball(.033, -.125, .01, .09, '#14100f', 2, 6), ball(.033, .125, .01, .09, '#14100f', 2, 6), cone(.05, .17, -.085, .11, -.03, c, 2, 5), cone(.05, .17, .085, .11, -.03, c, 2, 5), box(.08, .09, .2, 0, .13, .06, m, 2, 0, .45),
      bar(V(-.12, -.10, .24), V(.12, -.10, .24), .018, .018, '#2c2018', 2, 5), bar(V(-.135, -.10, .24), V(-.135, .06, -.02), .014, .014, '#2c2018', 2, 5), bar(V(.135, -.10, .24), V(.135, .06, -.02), .014, .014, '#2c2018', 2, 5)], head);
    const tail = this.tail = group(body, 0, 1.32, -.84);
    mesh([bar(V(0, 0, 0), V(0, -.20, -.22), .07, .12, m, 2, 6), bar(V(0, -.20, -.22), V(0, -.78, -.30), .12, .025, m, 2, 6)], tail);
    this.legs = LEGS.map(([x, z, fore]) => {
      const hip = group(root, x, 1.02, z), knee = group(hip, 0, -.50, fore ? .01 : -.06);
      mesh([ball(fore ? .13 : .17, 0, -.03, 0, c, 2, 8, .8, 1.3, 1), bar(V(0, 0, 0), V(0, -.50, fore ? .01 : -.06), fore ? .10 : .12, .062, c, 2, 7)], hip);
      mesh([ball(.066, 0, 0, 0, c, 2, 6), bar(V(0, 0, 0), V(0, -.42, fore ? 0 : .05), .058, .046, c, 2, 7), bar(V(0, -.42, fore ? 0 : .05), V(0, -.52, fore ? .03 : .08), .055, .085, h, 2, 8)], knee);
      return { hip, knee, fore };
    });
    this.phase = 0; this.t = Math.random() * 9; this.down = 0; this.gait = 0;
  }
  /** speed: metres a second. graze: head to the grass. air: 0 to 1, legs gathered under a leap. Returns the bob of the back */
  pose(dt, speed, graze = 0, air = 0) {
    this.t += dt; const g = speed > 11.5 ? 2 : speed > 4 ? 1 : 0, stride = [1.7, 2.8, 4.6][g], move = Math.min(1, speed / 1.2), was = this.phase; this.phase = (this.phase + dt * speed / stride) % 1; this.gait = g;
    this.down = damp(this.down, graze, 3, dt); const amp = [.34, .46, .70][g] * move;
    this.legs.forEach((L, i) => { const p = (this.phase + 1 - BEAT[g][i]) * TAU, swing = Math.sin(p), lift = Math.max(0, Math.cos(p)); // forward while lifted, back while it carries him
      L.hip.rotation.x = lerp(-swing * amp, L.fore ? -.75 : .7, air); const bend = lerp(lift * move * (g === 2 ? 1.35 : .95), 1.5, air); L.knee.rotation.x = L.fore ? bend : -bend * .75; });
    const ph = this.phase * TAU, bob = g === 2 ? Math.abs(Math.sin(ph * .5 + .6)) * .13 * move : g === 1 ? Math.abs(Math.sin(ph)) * .07 * move : Math.sin(ph * 2) * .022 * move;
    this.body.position.y = bob + (move < .1 ? Math.sin(this.t * 1.6) * .008 : 0); this.body.rotation.x = (g === 2 ? Math.sin(ph + .8) * .07 * move : 0) - air * .12;
    this.neck.rotation.x = lerp(Math.sin(ph * (g === 2 ? 1 : 2)) * .09 * move + g * .14 + Math.sin(this.t * .7) * .03, 1.55, this.down); this.head.rotation.x = this.down * .35 - g * .08 + Math.sin(this.t * 2.3) * .02;
    this.tail.rotation.x = g * .42 + Math.sin(this.t * 2 + 1) * .05 + Math.sin(ph) * .1 * move; this.tail.rotation.z = Math.sin(this.t * 1.3) * (.16 - g * .05);
    return { bob: this.body.position.y, step: move > .5 && (this.phase < was || g < 2 && this.phase >= .5 && was < .5) };
  }
}
