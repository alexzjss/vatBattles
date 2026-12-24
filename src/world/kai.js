// Appel-Kai: an embankment avenue in Velmara, a city nobody has heard of, on the day of its parade. River and parapet on one side, houses with a walkable eave on the other, the town hall at the end.
// The car stays at the origin and the street runs under it: advance(dist) moves everything that belongs to the ground, so the fight keeps the rules of any other arena. fit() keeps people on the road and out of the car.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { celEnv, prep, G, NOISE } from '../render/cel.js'; import { V, rng, clamp } from '../core/math.js'; import { bit, cyl, person, lamp, arch, turn } from './kit.js';
/** metres of the route; where the town hall stands when the car has arrived; the eaves the marksman runs along */
export const ROUTE = 96, HALL_Z = -27, ROOF = { x: 11.75, y: 7.45 }, CAR = { x: 1.2, z: 2.5 };
const SEG = 20, N = 7, BACK = -100, ROAD = 6.9;
const STONE = '#c9bda6', PALE = '#e6dcc4', DARK = '#8d8070', IRON = '#2c3038', TEAL = '#1f7a80', IVORY = '#efe6cf', GOLD = '#d3a84c', GLASS = '#33465e', WOOD = '#6b4434';
/** the arms of Velmara: three arches of a bridge under a star. It belongs to no real place */
const arms = (s, x, y, z, ry = 0) => turn([...[-1, 0, 1].map(k => bit(new THREE.TorusGeometry(.2 * s, .05 * s, 5, 12, Math.PI), GOLD, 4, k * .42 * s, -.12 * s, 0)), box(1.3 * s, .09 * s, .05, 0, -.14 * s, 0, GOLD, 4), bit(new THREE.OctahedronGeometry(.17 * s), GOLD, 4, 0, .32 * s, 0, 0, 0, 0, 1, 1, .3)], x, z, ry, y);
/** a banner hanging from y */
export const banner = (w, h, x, y, z, ry = 0) => [...turn([box(w + .2, .1, .1, 0, .04, 0, GOLD, 4), box(w, h, .05, 0, -h / 2, 0, TEAL, 5), box(w, h * .08, .06, 0, -h * .80, 0, IVORY, 5), bit(new THREE.ConeGeometry(w * .71, w * .5, 4).rotateX(Math.PI).rotateY(Math.PI / 4).scale(1, 1, .05), TEAL, 5, 0, -h - w * .25, 0)], x, z, ry, y), ...arms(w * .62, x + Math.sin(ry) * .05, y - h * .42, z + Math.cos(ry) * .05, ry)];
/** a house w wide whose front is the plane x = 11.2, facing the street. z: its middle */
function house(z, w, c, R, shop) {
  const g = [], x = 11.2, h = 7.2, bx = (d, hh, ww, dx, y, dz, col, m = 0) => g.push(box(d, hh, ww, x + dx, y, z + dz, col, m));
  bx(5.4, h, w - .08, 2.7, h / 2, 0, c); bx(.5, .26, w, -.1, h - .05, 0, PALE); bx(.9, .14, w, -.05, h + .14, 0, DARK); bx(.3, .22, w, -.08, 3.45, 0, PALE); bx(.24, .5, w, -.04, .25, 0, DARK);
  const n = 3, step = (w - .9) / n; for (let i = 0; i < n; i++) { const dz = -w / 2 + .45 + step * (i + .5);
    for (const [y, hh] of [[5.55, 1.5], [1.9, 1.9]]) { if (y < 3 && shop) continue; const lit = R() < .12; bx(.12, hh + .24, 1.25, -.02, y, dz, PALE); bx(.14, hh, 1.0, -.04, y, dz, lit ? '#8fb0c4' : GLASS, 2); bx(.17, hh, .07, -.04, y, dz, IVORY, 2); bx(.17, .07, 1.0, -.04, y + hh * .18, dz, IVORY, 2); bx(.4, .12, 1.5, -.14, y - hh / 2 - .12, dz, PALE); if (y > 3 && R() < .45) { bx(.75, .12, 1.6, -.36, y - hh / 2 - .2, dz, DARK); for (let k = 0; k < 6; k++) bx(.05, .75, .05, -.7, y - hh / 2 + .2, dz - .7 + k * .28, IRON, 4); bx(.08, .08, 1.6, -.7, y - hh / 2 + .6, dz, IRON, 4); } } }
  if (shop) { bx(.18, 2.5, w - 1.2, -.06, 1.5, 0, WOOD); for (const s of [-1, 1]) bx(.2, 1.7, w / 2 - 1.5, -.1, 1.7, s * (w / 4 - .2), '#d9b27a', 2); bx(.22, 2.4, 1.1, -.12, 1.25, 0, '#3f2a20'); const a = R() < .5 ? '#a8444c' : TEAL; for (let i = 0; i < Math.floor((w - 1) / .7); i++) g.push(box(1.3, .08, .7, x - .66, 2.95, z - (w - 1) / 2 + .35 + i * .7, i % 2 ? IVORY : a, 5, 0, .30), box(.05, .3, .7, x - 1.28, 2.62, z - (w - 1) / 2 + .35 + i * .7, i % 2 ? IVORY : a, 5)); }
  // set back from the eave: a mansard, dormers, chimneys. The strip in front of them is where a man can run
  const roof = R() < .5 ? '#56687a' : '#8a5246'; g.push(box(4.0, 1.7, w - .2, x + 3.4, h + .85, z, roof), box(3.2, .5, w - .2, x + 3.6, h + 1.9, z, roof)); for (const s of [-1, 1]) g.push(box(.5, .9, .9, x + 1.55, h + .75, z + s * w * .22, PALE), box(.54, .5, .55, x + 1.5, h + .7, z + s * w * .22, GLASS, 2), bit(new THREE.ConeGeometry(.72, .45, 4).rotateY(Math.PI / 4), roof, 0, x + 1.55, h + 1.42, z + s * w * .22));
  for (let i = 0; i < 2; i++) { const cz = z + (R() - .5) * (w - 1.5); g.push(box(.5, 1.4, .5, x + 3.2 + R(), h + 2.3, cz, '#9a6a58'), box(.62, .14, .62, x + 3.6, h + 3.0, cz, DARK)); }
  return g;
}
/** a stretch of street SEG metres long, around z = 0 */
function stretch(k) {
  const R = rng(40 + k * 7), g = [], COB = ['#8f877c', '#989084', '#857d74', '#a0978a', '#7f7870'], COAT = ['#7a5a4a', '#6c6a5a', '#8a4a44', '#4e6272', '#8d7d62', '#5a4664', '#a08a72', '#3f4c5c', '#b9a98c'];
  g.push(box(2 * ROAD, .2, SEG, 0, -.105, 0, '#6e675f'));
  for (let j = 0; j < 20; j++) for (let i = 0; i < 12; i++) { const x = -ROAD + (i + .5) * ROAD / 6 + (j % 2 ? .22 : -.22), z = -SEG / 2 + (j + .5) * SEG / 20; if (Math.abs(x) > ROAD - .4) continue; g.push(box(1.06, .02, .92, x, .006 + R() * .006, z, COB[R() * 5 | 0])); }
  for (const x of [-2.3, -.85, .85, 2.3]) g.push(box(.09, .025, SEG, x, .022, 0, '#4a4e58', 4));
  for (const s of [-1, 1]) g.push(box(.3, .14, SEG, s * (ROAD + .1), .04, 0, PALE));
  for (let j = 0; j < 8; j++) { const z = -SEG / 2 + (j + .5) * 2.5; g.push(box(4.0, .12, 2.44, ROAD + 2.25, -.02, z, j % 2 ? STONE : '#bfb29a'), box(2.4, .12, 2.44, -ROAD - 1.45, -.02, z, j % 2 ? '#bfb29a' : STONE)); }
  // the parapet over the river
  g.push(box(.55, .8, SEG, -9.85, .4, 0, DARK), box(.72, .16, SEG, -9.85, .88, 0, PALE), box(.6, 2.2, SEG, -9.9, -1.15, 0, '#776c5e')); for (let j = 0; j < 4; j++) { const z = -SEG / 2 + 2.5 + j * 5; g.push(box(.8, 1.15, .8, -9.85, .57, z, STONE), bit(new THREE.SphereGeometry(.26, 10, 8), PALE, 0, -9.85, 1.36, z)); }
  // lamps, the rope along the kerb, and bunting across the road
  for (const x of [-7.6, 7.7]) g.push(cyl(.05, .05, 3, x, 4.4, 5, IRON, 4, 6)); // poles for the bunting
  for (const z of [-5, 5]) { for (const x of [-7.6, 7.7]) g.push(...lamp(x, z, 4.3, IRON, '#3a3a44')); for (const x of [-7.6, 7.7]) g.push(...banner(.7, 1.5, x, 3.9, z + .14)); }
  for (let j = 0; j < 10; j++) { const z = -SEG / 2 + j * 2 + 1; for (const x of [-ROAD - .45, ROAD + .45]) g.push(cyl(.05, .04, .85, x, 0, z, GOLD, 4, 6), bit(new THREE.SphereGeometry(.07, 8, 6), GOLD, 4, x, .9, z), box(.04, .05, 2, x, .78, z + 1, '#a8323a', 5)); }
  { const z = 5, n = 22; for (let i = 0; i <= n; i++) { const t = i / n, x = -7.6 + t * 15.3, y = 7.4 - Math.sin(t * Math.PI) * .8; /* above the camera that follows the car */ g.push(bit(new THREE.ConeGeometry(.20, .42, 3).rotateX(Math.PI).scale(1, 1, .08), i % 3 === 0 ? GOLD : i % 2 ? TEAL : IVORY, 5, x, y - .2, z)); if (i < n) { const t2 = (i + 1) / n, y2 = 7.4 - Math.sin(t2 * Math.PI) * .8; g.push(box(15.3 / n + .05, .03, .03, x + 15.3 / n / 2, (y + y2) / 2, z, IRON, 4, 0, Math.atan2(y2 - y, 15.3 / n))); } } }
  // the people: two rows on the house side, one by the river. Some wave, some lift a little flag
  const folk = (x, z, ry) => { const up = R() < .2 ? 1 : 0, c = COAT[R() * COAT.length | 0], s = .9 + R() * .18; g.push(...person(x, .04, z, ry + (R() - .5) * .5, { c: '#3c3844', coat: c, skin: ['#e2b594', '#c99674', '#ecc4a6'][R() * 3 | 0], up, s })); if (R() < .55) g.push(bit(new THREE.CylinderGeometry(.13, .15, .11, 8), R() < .5 ? '#2c2a30' : '#b09a70', 5, x, .04 + 1.90 * s, z)); if (R() < .16) g.push(box(.03, .7, .03, x - Math.sign(x) * .3, 1.75, z, WOOD), box(.03, .26, .4, x - Math.sign(x) * .3, 2.0, z + .2, R() < .5 ? TEAL : IVORY, 5)); };
  for (let z = -SEG / 2 + .5; z < SEG / 2; z += .9) { if (R() < .82) folk(8.0 + R() * .35, z, -Math.PI / 2); if (R() < .55) folk(9.3 + R() * .5, z + .4, -Math.PI / 2); if (R() < .6) folk(-8.2 - R() * .8, z, Math.PI / 2); }
  // the houses, two to a stretch
  const C = ['#d9a86a', '#c98d74', '#e2cfa2', '#a9bda8', '#c7b4c0', '#b9c4cf', '#d8bf98']; g.push(...house(-5, 10, C[k * 2 % 7], R, k !== 1), ...house(5, 10, C[(k * 2 + 1) % 7], R, k === 1));
  if (k !== 2) g.push(...banner(1.3, 3.2, 10.7, 6.7, k ? 0 : -5, -Math.PI / 2));
  return mergeGeometries(g);
}
/** the town hall: steps, an arcade, a balcony and a clock. Its front is the plane z = 0, facing the car */
export function hall() {
  const g = [], bx = (...a) => g.push(box(...a)); bx(21, .2, 24, .7, -.13, 12, '#8d857a'); for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) g.push(box(1.22, .02, 1.14, -9 + i * 1.29 + (j % 2) * .3, -.025, .6 + j * 1.2, ['#8f877c', '#989084', '#857d74', '#a0978a'][(i * 7 + j * 3) % 4])); bx(30, 10, 8, 1, 5, -5, '#e0cfa8'); bx(31, .6, 9, 1, 10.2, -5, PALE); bx(30, 1.1, 8.4, 1, .55, -5, DARK); for (let i = 0; i < 4; i++) bx(13 - i * .2, .22, .5, 0, .11 + i * .2, -i * .34, PALE);
  for (let i = -4; i <= 4; i++) { const x = i * 3; if (Math.abs(i) < 4) { g.push(arch(2.0, 2.6, .5, x, .9, -.9, 0, STONE, 0, .45)); bx(2, 3.4, .2, x, 2.6, -1.05, '#40313c', 2); } bx(.5, 3.2, .4, x + 1.5, 6.9, -.95, PALE); bx(1.3, 2.1, .12, x, 6.9, -1.0, GLASS, 2); bx(.08, 2.1, .14, x, 6.9, -.98, IVORY, 2); bx(1.7, .2, .4, x, 8.1, -.9, PALE); }
  bx(8, .3, 1.6, 0, 5.2, -.3, PALE); for (let i = 0; i < 17; i++) bx(.12, .8, .12, -3.8 + i * .475, 5.75, .42, STONE); bx(8, .14, .24, 0, 6.2, .42, PALE); for (const x of [-10.5, -4.5, 4.5, 10.5]) g.push(...banner(1.7, 4.6, x, 9.6, -.55));
  // the tower
  bx(6, 8, 6, 0, 14, -5, '#e0cfa8'); bx(6.8, .6, 6.8, 0, 18.2, -5, PALE); g.push(bit(new THREE.CylinderGeometry(1.8, 1.8, .2, 28).rotateX(Math.PI / 2), GOLD, 4, 0, 15.2, -1.9), bit(new THREE.CircleGeometry(1.55, 28), IVORY, 5, 0, 15.2, -1.77)); for (let i = 0; i < 12; i++) g.push(bit(new THREE.BoxGeometry(.09, i % 3 ? .2 : .4, .05).translate(0, 1.25, 0).rotateZ(i / 12 * 6.2832), IRON, 2, 0, 15.2, -1.73)); g.push(bit(new THREE.BoxGeometry(.13, 1.15, .05).translate(0, .48, 0).rotateZ(-.3), IRON, 2, 0, 15.2, -1.70), bit(new THREE.BoxGeometry(.17, .8, .05).translate(0, .3, 0).rotateZ(1.25), IRON, 2, 0, 15.2, -1.68));
  g.push(bit(new THREE.SphereGeometry(3.1, 20, 10, 0, 6.2832, 0, Math.PI / 2), '#4f8a86', 0, 0, 18.4, -5), cyl(.1, .06, 3.4, 0, 21.3, -5, GOLD, 4, 6), ...banner(1.4, 1.1, .8, 24.6, -5)); g.push(...arms(2.2, 0, 11.2, -.9));
  return mergeGeometries(g);
}
/** the regent's open car, nose to -z; the floor she stands on is at .72 */
function motor() {
  const g = [], B = '#16494f', K = '#1a1c22', L = '#c9a24c', SEAT = '#5a2a2c', bx = (w, h, d, x, y, z, c = B, m = 4, rx = 0) => g.push(box(w, h, d, x, y, z, c, m, 0, 0, rx));
  bx(1.8, .14, 4.4, 0, .58, .1, K); bx(1.5, .66, 1.35, 0, .98, -1.55); bx(1.56, .08, 1.4, 0, 1.34, -1.55, '#1d5c63'); bx(1.3, .78, .12, 0, .98, -2.28, L); bx(1.1, .6, .14, 0, .98, -2.3, K, 2); for (let i = -4; i <= 4; i++) bx(.04, .58, .03, i * .12, .98, -2.38, L);
  for (const s of [-1, 1]) { g.push(bit(new THREE.SphereGeometry(.17, 12, 8), L, 4, s * .62, 1.0, -2.42), bit(new THREE.CircleGeometry(.12, 14).rotateY(Math.PI), '#fff4cc', 7, s * .62, 1.0, -2.595)); bx(.14, .62, 2.5, s * .84, .96, .75); bx(.16, .07, 2.55, s * .84, 1.3, .75, L); bx(.34, .06, 2.0, s * 1.06, .42, .05, K); for (const z of [-1.55, 1.45]) g.push(bit(new THREE.TorusGeometry(.56, .09, 6, 18, Math.PI).rotateY(Math.PI / 2), B, 4, s * 1.02, .46, z), bit(new THREE.CylinderGeometry(.2, .2, .03, 14).rotateZ(Math.PI / 2), B, 4, s * 1.0, .46, z)); bx(.05, .9, .05, s * .84, 1.62, -2.0, L); g.push(box(.42, .26, .03, s * .84 + .22, 1.98, -2.0, TEAL, 5), box(.42, .07, .04, s * .84 + .22, 1.98, -2.0, IVORY, 5)); }
  bx(1.7, .66, .2, 0, .96, 2.05); bx(1.74, .07, .24, 0, 1.31, 2.05, L); bx(1.56, .5, .34, 0, 1.12, 1.78, SEAT, 5); bx(1.56, .2, .7, 0, .82, 1.45, SEAT, 5); bx(1.6, .9, .1, 0, 1.12, -.55); bx(1.62, .08, .12, 0, 1.6, -.55, L); for (const s of [-1, 1]) bx(.05, .5, .05, s * .74, 1.84, -.86, L); bx(1.54, .05, .05, 0, 2.1, -.86, L);
  bx(.66, .2, .5, -.38, .86, .02, SEAT, 5); bx(.66, .6, .14, -.38, 1.14, .24, SEAT, 5); g.push(bit(new THREE.TorusGeometry(.23, .028, 6, 20), K, 2, -.38, 1.42, -.42, 0, -.95)); g.push(...arms(.55, 0, 1.05, 2.17));
  return mergeGeometries(g);
}
function wheel() { const g = [bit(new THREE.TorusGeometry(.40, .085, 8, 22).rotateY(Math.PI / 2), '#17181c', 2), bit(new THREE.TorusGeometry(.31, .03, 6, 22).rotateY(Math.PI / 2), '#c9a24c', 4), bit(new THREE.CylinderGeometry(.09, .09, .16, 10).rotateZ(Math.PI / 2), '#c9a24c', 4)]; for (let i = 0; i < 5; i++) g.push(bit(new THREE.BoxGeometry(.035, .62, .04).rotateX(i * Math.PI / 5), '#c9a24c', 4)); return mergeGeometries(g); }
export class Kai extends Arena {
  build(scene) {
    this.R = 12; this.bare = 1; this.camR = 15.5; this.t = 0; this.dist = 0; this.shade = V(0, 0, -4); const mat = this.mat = celEnv(), add = (m, sh = true) => { if (sh) m.layers.enable(1); scene.add(m); return m; };
    const geos = [0, 1, 2].map(stretch); this.segs = Array.from({ length: N }, (_, i) => add(new THREE.Mesh(geos[i % 3], mat))); for (const m of this.segs) m.frustumCulled = false;
    this.hall = add(new THREE.Mesh(hall(), mat)); this.hall.frustumCulled = false;
    this.car = new THREE.Group(); scene.add(this.car); const body = new THREE.Mesh(motor(), mat); body.layers.enable(1); body.layers.enable(2); this.car.add(body); const w = wheel(); this.wheels = [[-1, -1.55], [1, -1.55], [-1, 1.45], [1, 1.45]].map(([s, z]) => { const m = new THREE.Mesh(w, mat); m.position.set(s * 1.02, .47, z); m.layers.enable(1); this.car.add(m); return m; });
    // what is too far to move: the bank under the houses, the river, the other shore and an old bridge
    { const g = [box(40, 1, 320, 30, -.66, 0, '#8d857a')]; const R = rng(12); for (let i = 0; i < 46; i++) { const z = -150 + i * 6.6 + R() * 2, h = 4 + R() * 8, x = -52 - R() * 14; g.push(box(7, h, 5.6, x, h / 2 - 1.4, z, ['#b9a0a0', '#c7b894', '#9fb0bd', '#b7a98a'][R() * 4 | 0], 2), bit(new THREE.ConeGeometry(4.4, 3, 4).rotateY(Math.PI / 4), '#7d6672', 2, x, h + .1, z)); if (i % 9 === 4) g.push(box(3, h + 9, 3, x - 3, (h + 9) / 2 - 1.4, z + 3, '#c7b894', 2), bit(new THREE.ConeGeometry(2.3, 6, 8), '#4f8a86', 2, x - 3, h + 10.6, z + 3)); }
      g.push(box(4, 1, 320, -46, -1.2, 0, DARK)); for (let i = 0; i < 6; i++) { const x = -16 - i * 6.4; g.push(arch(5.2, .3, 3.4, x, -1.8, -82, 0, STONE, 2, .9), box(6.4, .7, 3.8, x, 2.0, -82, PALE, 2), box(6.4, .5, .3, x, 2.6, -80.3, DARK, 2)); }
      for (let i = 0; i < 9; i++) g.push(bit(new THREE.SphereGeometry(30, 12, 6, 0, 6.2832, 0, Math.PI / 2).scale(1.4, .5, 1), i % 2 ? '#7f9a86' : '#8ba892', 2, -150 + i * 4, -1.5, -180 + i * 45)); const far = new THREE.Mesh(mergeGeometries(g), mat); far.frustumCulled = false; add(far, false); }
    const water = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, run: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float uTime,run;uniform vec3 uFogCol;${NOISE}void main(){vec2 q=vec2(w.x,w.z-run)*vec2(.55,.22);float n=vn(q*2.+vec2(uTime*.25,uTime*.5))*.6+vn(q*5.-vec2(uTime*.3,0.))*.4;vec3 c=mix(vec3(.05,.22,.27),vec3(.10,.36,.40),step(.48,n));c=mix(c,vec3(.55,.80,.82),step(.74,n));float d=length(w-cameraPosition);gl_FragColor=vec4(mix(c,uFogCol,smoothstep(30.,150.,d)*.75),1.);}` });
    this.water = water; const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 340).rotateX(-Math.PI / 2).translate(-30, -1.9, 0), water); sea.frustumCulled = false; scene.add(sea);
    this.sky(); this.drive(0); this.phase = 0;
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uPhase: G.uPhase }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,uPhase;${NOISE}void main(){vec3 n=normalize(d);float y=n.y,p=clamp(uPhase,0.,1.);float b=floor((y+.04*fbm(n.xz*3.))*14.)/14.;vec3 col=mix(mix(vec3(.80,.82,.84),vec3(.62,.40,.34),p),mix(vec3(.10,.30,.68),vec3(.07,.07,.16),p),smoothstep(-.02,.55,b));vec2 q=n.xz/(max(y,0.)+.26);float c=fbm(q*1.2+vec2(uTime*.008,0.)),m=c*.65+fbm(q*3.+c*2.)*.35;col=mix(col,mix(vec3(1.04,1.0,.96),vec3(.36,.22,.28),p),smoothstep(.50,.515,m)*smoothstep(0.,.10,y));col=mix(col,mix(vec3(.80,.82,.92),vec3(.2,.1,.18),p),smoothstep(.60,.615,m)*smoothstep(0.,.10,y));gl_FragColor=vec4(col,1.);}` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** the car has come this far along the route: the street is put where that leaves it */
  drive(dist) {
    const d = this.dist = clamp(dist, 0, ROUTE), hz = HALL_Z - (ROUTE - d), L = N * SEG; this.hall.position.z = hz;
    this.segs.forEach((m, i) => { const z = ((i * SEG + d - BACK) % L + L) % L + BACK; m.position.z = z; m.visible = z - SEG / 2 > hz - 4; }); for (const w of this.wheels) w.rotation.x = -d / .47; this.water.uniforms.run.value = d; this.shadowDirty = true;
  }
  /** people stay on the road, short of the town hall, and nobody walks through the car */
  fit(P) {
    const p = P.pos; p.x = clamp(p.x, -ROAD + .25, ROAD + .7); p.z = clamp(p.z, -11.5, 10); const ax = Math.abs(p.x) - (CAR.x + .3), az = Math.abs(p.z - .1) - (CAR.z + .25); if (ax < 0 && az < 0) { if (ax > az) p.x = Math.sign(p.x || 1) * (CAR.x + .3); else p.z = .1 + Math.sign(p.z - .1 || 1) * (CAR.z + .25); }
  }
  clampIn(p) { this.fit({ pos: p }); }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = 0; this.shadowDirty = true; } }
  resetTower() { this.drive(0); }
  update(dt) {
    this.t += dt; const k = G.uPhase.value += ((this.target ?? 0) - G.uPhase.value) * Math.min(1, dt * 1.2), p = clamp(k), mix = (u, a, b) => u.value.setRGB(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p);
    G.uCrack.value = 0; mix(G.uSunCol, [1.10, 1.0, .84], [1.0, .62, .48]); mix(G.uShade, [.54, .52, .70], [.34, .22, .36]); mix(G.uDeep, [.32, .30, .48], [.18, .10, .22]); mix(G.uRimCol, [1.35, 1.15, .85], [1.7, .6, .5]); mix(G.uFogCol, [.66, .72, .82], [.30, .16, .20]); G.uFog.value.set(34, 150, .8);
  }
}
