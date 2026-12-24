// A floresta de cogumelos luminosos: um recife de coral que virou fungo quando a cúpula subiu. Azul e violeta; troncos altos e escuros.
// MushroomTrail é o caminho; MushroomGlade, a clareira de luta. lie(): os cogumelos reagem a uma mentira (um clarão que passa por todos).
import * as THREE from 'three';
import { walk, along, deck, START, END } from '../walk.js'; import { box, bit, cyl, ball, bar, tube, pools } from '../kit.js'; import { prep } from '../../render/cel.js'; import { V, rng, damp, clamp, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, motes, fish, floor } from './stage.js';

const STEM = ['#b9aecb', '#9c93bd', '#c9b8b4'], CAPS = [['#8d3b52', '#f0dcd0'], ['#6b3f8e', '#d9c2f4'], ['#35528f', '#bfe4ff'], ['#a5483f', '#f4e2cc']], TRUNK = ['#2a2142', '#1f1a38', '#372a4e'], CORAL = ['#8a5590', '#5c6fb0', '#b56a86'], GLOW = ['#5fd8ff', '#b88cff', '#7fffd0', '#ff9ad0'], GOLD = '#ffd34a';
const LOOKS = [LOOK([.55, .60, .98], [.24, .20, .46], [.10, .08, .24], [.8, 1.0, 1.9], [.085, .075, .22])];

/** um cogumelo com pé torto, chapéu pintado e lâminas acesas por baixo. h: altura, r: raio do chapéu */
export function shroom(x, z, h, r, R, { y = 0, k = R() * CAPS.length | 0, gills = GLOW[R() * GLOW.length | 0] } = {}) {
  const lx = (R() - .5) * h * .3, lz = (R() - .5) * h * .3, [cap, dot] = CAPS[k], g = [], top = V(x + lx, y + h, z + lz);
  g.push(tube([V(x, y - .1, z), V(x + lx * .2, y + h * .5, z + lz * .2), top], t => r * (.26 - .1 * t + .08 * (t < .12 ? 1 : 0)), STEM[R() * 3 | 0], 2, 10, 7));
  g.push(bit(new THREE.SphereGeometry(r, 14, 7, 0, TAU, 0, Math.PI / 2), cap, 2, top.x, top.y - r * .12, top.z, 0, lz * .12, -lx * .12, 1, .68, 1), bit(new THREE.CircleGeometry(r * .94, 14).rotateX(Math.PI / 2), gills, 7, top.x, top.y - r * .14, top.z), bit(new THREE.TorusGeometry(r * .97, r * .07, 5, 16).rotateX(Math.PI / 2), cap, 2, top.x, top.y - r * .1, top.z));
  for (let i = 0; i < 7; i++) { const a = R() * TAU, q = .25 + R() * .62, d = r * (.07 + R() * .08); g.push(ball(d, top.x + Math.sin(a) * r * q, top.y - r * .12 + Math.sqrt(1 - q * q) * r * .68, top.z + Math.cos(a) * r * q, dot, 7, 6, 1, .45, 1)); }
  return g;
}
/** o cogumelo dourado */
export function golden(x, y, z, s, R) { const g = shroom(x, z, 1.5 * s, .85 * s, R, { y, gills: '#fff2b0' }); const c = new THREE.Color(GOLD); for (const q of g) { const a = q.attributes.aColor, m = q.attributes.aMat; for (let i = 0; i < a.count; i++) { a.setXYZ(i, c.r, c.g, c.b); if (m.getX(i) !== 7) m.setX(i, 2); } } g.push(ball(.3 * s, x, y + 1.62 * s, z, '#ffe680', 7, 10, 1.6, .5, 1.6)); return g; }

/** o que sobrou do recife: galhos de coral */
function coral(x, z, s, R) { const g = [], c = CORAL[R() * 3 | 0]; const grow = (a, d, l, r, n) => { const b = a.clone().addScaledVector(d, l); g.push(bar(a, b, r, r * .7, c, 2, 5)); if (n) for (let i = 0; i < 2; i++) grow(b, d.clone().add(V(R() - .5, R() * .3, R() - .5).multiplyScalar(1.3)).normalize(), l * .75, r * .7, n - 1); else g.push(ball(r * 1.1, b.x, b.y, b.z, GLOW[R() * 4 | 0], 7, 5)); }; grow(V(x, -.1, z), V((R() - .5) * .4, 1, (R() - .5) * .4).normalize(), s * .7, s * .09, 2); return g; }
/** tufos de relva azul que brilha, com uma ou outra flor */
function grass(list, x, z, R, y = 0) { for (let i = 0; i < 6; i++) list.push(bit(new THREE.ConeGeometry(.025, .2 + R() * .3, 3), i % 3 ? '#2f7fb8' : '#49c6e8', i % 3 ? 2 : 7, x + (R() - .5) * .5, y + .1, z + (R() - .5) * .5, R() * 6, (R() - .5) * .7, (R() - .5) * .7)); if (R() < .3) list.push(ball(.05, x, y + .34, z, GLOW[R() * 4 | 0], 7, 5)); }
export function tree(x, z, R) { const r = .35 + R() * .7, top = V(x + (R() - .5) * 2, 15 + R() * 7, z + (R() - .5) * 2), g = [tube([V(x, -.3, z), V(x + (R() - .5), 6, z + (R() - .5)), top], t => r * (1 - t * .55 + (t < .1 ? .5 : 0)), TRUNK[R() * 3 | 0], 2, 8, 7)]; for (let i = 0; i < 3; i++) { const y = 5 + R() * 9, a = R() * TAU, l = 1.5 + R() * 2.5; g.push(bar(V(x, y, z), V(x + Math.sin(a) * l, y + .8 + R() * 1.6, z + Math.cos(a) * l), r * .28, .04, TRUNK[1], 2, 5)); } if (R() < .5) { const y = 1.5 + R() * 5, a = R() * TAU; g.push(bit(new THREE.SphereGeometry(.55 + R() * .4, 10, 5, 0, TAU, 0, Math.PI / 2), CAPS[R() * 4 | 0][0], 2, x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0, 0, 0, 1, .42, 1)); } return g; }

const Forest = Base => class extends Base {
  get looks() { return LOOKS; }
  get dust() { return '#6a62a8'; }
  air(scene, glows) {
    this.skyU = seaSky(scene, { top: [.14, .24, .52], deep: [.04, .028, .11], frame: .45 }); this.swim = fish(this, scene, { n: 30, y: [24, 42], color: '#101a3c' });
    motes(scene, { n: 340, box: [30, 7, 30], color: '#8fd8ff', size: .05, vel: [.05, .12, 0], sway: 1.1 }); motes(scene, { n: 90, box: [34, 9, 34], color: '#d6ff9a', size: .07, vel: [0, .05, .1], sway: 2.2, seed: 9 });
    this.flash = 0; this.movers ||= []; this.movers.push(dt => { this.swim(); this.flash = damp(this.flash, 0, 1.6, dt); for (const u of glows) u.value = .8 + .2 * Math.sin(this.t * 1.3) + this.flash * 2.6; });
  }
  /** alguém mentiu: os cogumelos se acendem de uma vez */
  lie() { this.flash = 1; }
};

export class MushroomTrail extends Forest(walk(Stage)) {
  get seed() { return 57; }
  trail() { return { mid: z => 3.2 * Math.sin(z * .062) + 1.2 * Math.sin(z * .17), half: z => 2.4 + .5 * Math.sin(z * .11) }; }
  things() { this.accent = '#8fe8ff'; this.view = V(0, 4, -36); return []; }
  lay(add, R, T) {
    const g = [], far = [], spots = [], caps = [];
    this.ground(add, '#1b1a3a', 9); add(deck(T, { c: '#3a3560', m: 9, h: .06, over: .2 }).map(q => (q.translate(0, .045, 0), q)), false);
    for (const s of [-1, 1]) for (let z = START + 8; z > END - 8; z -= 1.15) {
      grass(g, T.edge(z, s, .2 + R() * .8), z, R);
      if (R() < .48) { const x = T.edge(z, s, .9 + R() * 2.4), h = .5 + R() * R() * 2.4, r = .3 + h * .32; caps.push(...shroom(x, z, h, r, R)); if (R() < .45) spots.push([x, z, r * 2.4]); if (R() < .6) caps.push(...shroom(x + s * .4, z + .5, h * .45, r * .45, R)); }
      if (R() < .09) caps.push(...shroom(T.edge(z, s, 4.5 + R() * 5), z, 3.5 + R() * 3.5, 1.4 + R() * 1.8, R));
      if (R() < .16) g.push(...coral(T.edge(z, s, 1.2 + R() * 4), z - R(), .8 + R() * 1.4, R));
      if (R() < .3) far.push(...tree(T.edge(z, s, 3.6 + R() * 6), z, R));
    }
    for (let i = 0; i < 130; i++) { const z = START + 20 - R() * 140; far.push(...tree(T.mid(z) + (R() < .5 ? -1 : 1) * (11 + R() * 24), z, R)); }
    // uma abóbada de dois chapéus gigantes sobre o fim do caminho
    for (const s of [-1, 1]) caps.push(...shroom(T.edge(END - 3, s, 1.6), END - 3, 5.5, 3.1, R, { k: 1 }));
    const gx = T.edge(-8, -1, 1.1); caps.push(...golden(gx, 0, -8, 1.25, R)); add(pools([[gx, -8, 2.8, [.36, .25, .05]]], .05), false);
    add(g); add(caps); add(far, false);
    const P = add(pools(spots.map(([x, z, r], i) => [x, z, r, i % 2 ? [.06, .20, .32] : [.18, .08, .30]])), false);
    this.air(this.scene, [P.material.uniforms.k]);
  }
}

export class MushroomGlade extends Forest(Stage) {
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(58), g = [], far = [], caps = [], spots = [], near = [];
    add(new THREE.Mesh(prep(floor(110, 0, 0, -.02), '#1b1a3a', 9), this.mat)); add([prep(floor(12.6, 0, 0, 0), '#343062', 9)], false);
    for (let i = 0; i < 420; i++) { const a = R() * TAU, d = 12 + R() * R() * 8; grass(g, Math.sin(a) * d, Math.cos(a) * d, R); }
    for (let i = 0; i < 30; i++) grass(g, (R() - .5) * 18, (R() - .5) * 18, R);
    for (let i = 0; i < 54; i++) { const a = i / 54 * TAU + R() * .1, d = 13.6 + R() * 4, h = .7 + R() * R() * 3.2, r = .35 + h * .32, x = Math.sin(a) * d, z = Math.cos(a) * d; near.push(...shroom(x, z, h, r, R)); spots.push([x, z, r * 2.6]); if (R() < .6) near.push(...shroom(x + (R() - .5) * 2, z + (R() - .5) * 2, h * .4, r * .45, R)); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, d = 20 + R() * 7; caps.push(...shroom(Math.sin(a) * d, Math.cos(a) * d, 5 + R() * 5, 2.2 + R() * 2, R)); }
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 13.5 + R() * 9; near.push(...coral(Math.sin(a) * d, Math.cos(a) * d, .9 + R() * 1.6, R)); }
    for (let i = 0; i < 150; i++) { const a = R() * TAU, d = 18 + R() * 30; far.push(...tree(Math.sin(a) * d, Math.cos(a) * d, R)); }
    near.push(...golden(-6.4, 0, -11.6, 1.3, R)); add(pools([[-6.4, -11.6, 3, [.36, .25, .05]]], .05), false);
    add(g); add(caps); add(far, false); this.ring(near);
    const P = add(pools([...spots.map(([x, z, r], i) => [x, z, r, i % 2 ? [.05, .16, .27] : [.15, .06, .25]]), [0, 0, 6, [.03, .06, .12]]]), false);
    this.air(scene, [P.material.uniforms.k]);
  }
}
