// The black hatchling Mikhail finds (Prologue B): the same young dragon as the one of Prologue A (they are born of the same star), with gold where that one has red:
// gold eyes, gold along the spine, the wing bones and the tail. Same controls: nap, bark, fly, sit (see prologue/hatchling.js).
import * as THREE from 'three'; import { Hatchling } from '../prologue/hatchling.js'; import { S } from '../hunts/creature.js';
const GOLD = '#f0bc2e', PALE = '#ffe58a', DEEP = '#a8741a';
export class GoldHatchling extends Hatchling {
  constructor() {
    super();
    // the eyes: every red of the other one becomes gold
    const to = [['#ff1a10', PALE], ['#1a0202', '#2a1604'], ['#ffd0c0', '#fffbe0']].map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)]), c = new THREE.Color(), seen = new Set();
    this.body.traverse(o => { const a = o.isMesh && o.geometry.attributes.aColor; if (!a || seen.has(a)) return; seen.add(a); for (let i = 0; i < a.count; i++) { c.fromBufferAttribute(a, i); for (const [x, y] of to) if (Math.abs(c.r - x.r) + Math.abs(c.g - x.g) + Math.abs(c.b - x.b) < .02) a.setXYZ(i, y.r, y.g, y.b); } a.needsUpdate = true; });
    this.part([...[0, 1, 2, 3].map(i => S.ball(i % 2 ? DEEP : GOLD, .020, 0, .158 - Math.abs(i - 1) * .006, .05 - i * .085, .7, .8, 1.6, 4, 8)), ...[-1, 1].flatMap(s => [S.rod(GOLD, [s * .10, .10, .10], [s * .155, .02, -.06], .012, .004, 4), S.rod(DEEP, [s * .12, .05, .12], [s * .150, -.04, .0], .009, .003, 4)])], this.tor);
    this.part([S.rod(GOLD, [0, .10, .055], [0, .125, -.04], .012, .006, 4), ...[-1, 1].map(s => S.rod(GOLD, [s * .03, .09, .08], [s * .08, .09, .02], .008, .004, 4))], this.head);
    this.tail.forEach((o, i) => this.part([S.ball(GOLD, .018 - i * .002, 0, .072 - i * .015, -.065, .6, .6, 2.0, 4, 8), ...(i > 1 ? [S.rod(DEEP, [0, -.03 + i * .004, -.02], [0, -.028 + i * .004, -.10], .014, .010, 4)] : [])], o));
  }
}
