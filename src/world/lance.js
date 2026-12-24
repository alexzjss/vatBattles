// The Lance of the Abyss Impaler: black iron, gilt rings, a long barbed head that never stops burning. Built along +y from the butt at 0 to the point at LANCE, so it can stand in a rock or be carried.
import { cyl, cone, bit, ball } from './kit.js'; import { box } from './arena.js'; import * as THREE from 'three';
export const LANCE = 7;
const IRON = '#1c1418', EDGE = '#3a2630', GILT = '#c89838', FIRE = '#ff7a1e', HOT = '#ffd060';
export function lance() {
  const g = [cyl(.09, .09, 5.2, 0, 0, 0, IRON, 4, 8), cone(.16, .3, 0, -.1, 0, EDGE, 4, 6)];
  for (const y of [.5, 1.4, 4.4, 4.9]) g.push(cyl(.14, .14, .12, 0, y, 0, GILT, 4, 10));
  // the head: a long leaf of iron, two barbs turned back, and the fire along its middle
  g.push(cone(.34, .5, 0, 5.2, 0, EDGE, 4, 4), bit(new THREE.ConeGeometry(.34, 1.6, 4), IRON, 4, 0, 6.2, 0, 0, 0, 0, 1, 1, .34), box(.05, 1.3, .2, 0, 6.05, 0, FIRE, 7));
  for (const s of [-1, 1]) g.push(bit(new THREE.ConeGeometry(.13, .9, 4), EDGE, 4, s * .34, 5.25, 0, 0, 0, s * 2.45, 1, 1, .4));
  g.push(ball(.11, 0, 5.2, 0, HOT, 7, 8));
  return g;
}
/** one breath of its fire: call it every frame or so. at(k): the point of the lance at k, 0 butt to 1 point */
export function burn(fx, at, n = 2, big = 1) {
  for (let i = 0; i < n; i++) { const k = .72 + Math.random() * .30, p = at(k); p.x += (Math.random() - .5) * .3; p.z += (Math.random() - .5) * .3;
    fx.add.emit({ p, v: { x: (Math.random() - .5) * .8, y: 1.6 + Math.random() * 2.2, z: (Math.random() - .5) * .8 }, life: .35 + Math.random() * .4, s: (.16 + Math.random() * .2) * big, s1: .02, c: Math.random() < .4 ? HOT : FIRE, pow: 2.4 }); }
}
