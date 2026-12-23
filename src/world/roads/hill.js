// The way to Akademia: from the far bank, over the river and up the hill by the old road to the gate of the school. Nobody on it, and owls that follow.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Akademia, school, river, statue, owl, S, D, L, DK, WARM, WOOD, GRASS, ROCK, GOLD } from '../akademia.js'; import { walk, along, deck, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, arch, turn, stones, pools } from '../kit.js'; import { flock, peaks } from '../vista.js'; import { prep } from '../../render/cel.js'; import { V, smooth, TAU } from '../../core/math.js';
/** the height of the gate above the river bank */
const TOP = 13;
const climb = z => 5 * smooth(24, 6, z) + 4 * smooth(-2, -18, z) + 4 * smooth(-26, -42, z);
export class Hill extends walk(Akademia) {
  get seed() { return 63; }
  embers() { this.fireflies(); }
  trail() { return { mid: z => 3.2 * Math.sin((z - 8) * .058), half: z => z > 34 ? 2.3 : 2.8, rise: climb, nooks: [[18, 1, 3.4, 8], [-3, -1, 3.0, 8], [-24, 1, 3.6, 9], [-38, -1, 2.6, 7]], solids: [] }; }
  things(T) { this.accent = '#d9c2ff'; return [
    { at: [T.edge(18, 1) - 1.5, 18], h: 1.6, name: 'A satchel on the road', text: 'Books fanned out on the stones. The last page of notes stops in the middle of a word, and the pencil went on alone, round and round, until it tore the paper.', hint: 'A scythe reaches wide: parry it, or step back past its end.' },
    { at: [T.edge(-3, -1) + 1.4, -3], h: 2.0, name: 'The practice yard', text: 'A straw figure with a lance still through it. Every hole is in the same place, a hand apart from none of the others. Nobody taught them that.', hint: 'A lance only reaches straight ahead: step to the side. When it glows red as it charges, dodge across it.' },
    { at: [T.edge(-24, 1) - 1.7, -24], h: 2.1, name: 'An empty serpent', text: 'One of the stone serpents of the school, split from the jaw down. It was hollow, and something had been standing inside it for a very long time.', hint: 'The black sword comes three times, the last one heavy. When it is driven into the ground, leave the circle.' },
    { at: [T.edge(-38, -1) + 1.3, -38], h: 1.5, name: 'A line of salt', text: 'Poured across the road from side to side, by someone in a hurry. It has not been stepped on. Whatever came did not come by the road.', hint: 'Red circles cannot be parried. Be outside them when they close.' }]; }
  lay(add, R, T) {
    this.dust = '#b8b2c4'; const Y = T.rise, g = [...deck(T, { c: z => Math.round(z * 2) % 7 ? '#6f6b80' : '#635f74', m: 8, h: 1.4, over: .7 })];
    const lump = (x, y, z, r, c, sy = 1) => g.push(bit(new THREE.IcosahedronGeometry(r, 0), c, 2, x, y, z, R() * 6, R() * .6, R() * .6, 1, sy, 1));
    const pine = (x, y, z, s) => { g.push(cyl(.14 * s, .09 * s, 1.2 * s, x, y - .2, z, WOOD, 2, 6), cone(1.05 * s, 1.9 * s, x, y + .7 * s, z, '#20362e', 2, 8), cone(.76 * s, 1.6 * s, x, y + 1.7 * s, z, '#28423a', 2, 8), cone(.5 * s, 1.3 * s, x, y + 2.6 * s, z, '#2e4a40', 2, 8)); };
    // the hill on the right, the drop to the water on the left
    along(T, 1, 1.0, 2.6, (x, z, r, l, i, y) => { if (z > 34) return; lump(x + .8, y + .2, z, 1.1 + R() * .4, ROCK[i % 3], 1.1); lump(x + 2.8, y + 1.4 + R(), z + R(), 1.8 + R(), GRASS, 1.1); lump(x + 5.4, y + 3 + R() * 2, z, 2.8 + R(), ROCK[(i + 1) % 3], 1.2); if (i % 2) pine(x + 3.4, y + 2.6, z, .9 + R() * .6); if (R() < .5) pine(x + 6, y + 5 + R(), z + 1, 1.1 + R() * .6); });
    along(T, -1, .7, 2.4, (x, z, r, l, i, y) => { if (z > 34) return; lump(x - .2, y - 1.7, z, 1.5, ROCK[i % 3], 1.6); lump(x - 1.4 - R(), y - 4.6 - R(), z + R(), 2.4 + R(), ROCK[(i + 1) % 3], 1.8); if (R() < .4) pine(x - 3.5 - R() * 3, y - 6 - R() * 2, z, 1 + R()); });
    // the low wall on the open side, with lanterns
    const lamps = [], lit = []; along(T, -1, .25, 2.0, (x, z, r, l, i, y) => { if (Math.abs(z + 3) < 5 || Math.abs(z + 38) < 4.5 || z > 34) return; g.push(box(.34, .55, l + .05, x, y + .27, z, i % 3 ? S : D, 0, r + Math.PI / 2), box(.46, .1, l + .1, x, y + .6, z, L, 0, r + Math.PI / 2)); }, START - 1, END + 2);
    for (const [z, s] of [[50, 1], [38, -1], [26, 1], [8, -1], [-14, 1], [-31, -1], [-46, 1], [-46, -1]]) { const x = T.edge(z, s, .2), y = Y(z); g.push(cyl(.14, .09, .3, x, y, z, DK, 4, 8), cyl(.06, .05, 2.1, x, y + .3, z, DK, 4, 6), box(.3, .38, .3, x, y + 2.56, z, WARM, 7), cone(.32, .28, x, y + 2.78, z, DK, 2, 4)); lamps.push(x, y + 2.56, z); lit.push([x - s * .5, z, 1.9, [.22, .12, .04], y]); }
    for (const [x, z, r, c, y] of lit) add(pools([[x, z, r, c]], y + .04), false);
    // the bridge over the river, where the walk begins
    { for (let z = START + 4; z > 34; z -= 2) for (const s of [-1, 1]) { const x = T.edge(z, s, .35); g.push(box(.4, .9, 2.02, x, .45, z, Math.round(z) % 4 ? S : D, 0, 0), box(.54, .14, 2.05, x, .97, z, L, 0, 0)); } for (const z of [54, 46, 38]) { const m = T.mid(z); g.push(box(6.2, 5, 1.6, m, -3.3, z, D, 0)); } for (const z of [50, 42]) g.push(arch(6.2, .8, 5.4, T.mid(z), -5.4, z, Math.PI / 2, S, 0, 1.0)); }
    // satchel
    { const x = T.edge(18, 1) - 1.5, z = 18, y = Y(z); g.push(box(.6, .22, .42, x + .2, y + .12, z, '#5a3a30', 2, .6), box(.62, .08, .44, x + .2, y + .26, z, '#7a5240', 2, .6, .15)); for (let i = 0; i < 6; i++) g.push(box(.26, .03 + R() * .03, .34, x - .5 + (R() - .5) * 1.4, y + .03 + i * .004, z + (R() - .5) * 1.4, i % 2 ? '#d8d0c0' : '#7a2a34', 2, R() * 6)); g.push(box(.25, .02, .02, x - .7, y + .08, z + .4, GOLD, 4, 1.1)); }
    // the practice yard
    { const x = T.edge(-3, -1) + 1.0, z = -3, y = Y(z); g.push(cyl(.10, .09, 1.5, x, y, z, WOOD, 2, 7), ball(.32, x, y + 1.25, z, '#b39a5a', 2, 9, 1, 1.35, .8), ball(.20, x, y + 1.9, z, '#b39a5a', 2, 8), bar(V(x - .55, y + 1.5, z), V(x + .55, y + 1.5, z), .06, .06, WOOD, 2, 5), bar(V(x + 1.5, y + 1.55, z + .55), V(x - .8, y + 1.28, z - .28), .025, .025, '#5a4232', 0, 6), bit(new THREE.ConeGeometry(.08, .34, 4), '#cfd2e0', 4, x - .95, y + 1.26, z - .34, 0, 0, Math.PI / 2 + .1)); for (let i = 0; i < 3; i++) g.push(bar(V(x - .5, y, z + 1.3 + i * .3), V(x - .9, y + 2.1, z + 1.3 + i * .3), .025, .025, '#5a4232', 0, 5)); }
    // the split serpent
    { const x = T.edge(-24, 1) - 1.0, z = -24, y = Y(z); g.push(...statue(0, 0, -Math.PI / 2).map(q => q.translate(x, y, z))); g.push(box(.14, 2.0, .06, x - .52, y + 1.5, z, '#0a0810', 2, Math.PI / 2, .12), box(.05, 1.5, .03, x - .55, y + 1.6, z + .02, '#2dff88', 7, Math.PI / 2, .12)); for (let i = 0; i < 7; i++) lump(x - .8 - R() * .9, y + .1, z + (R() - .5) * 2, .1 + R() * .18, '#6b6778', .7); }
    // the salt
    { const z = -38, y = Y(z); for (let i = 0; i < 46; i++) { const u = i / 45, x = T.edge(z, -1, -.1) + (T.edge(z, 1, -.1) - T.edge(z, -1, -.1)) * u; g.push(box(.16, .02, .09 + R() * .06, x, y + .015, z + (R() - .5) * .08, '#eef0f8', 7, R() * .6)); } g.push(cyl(.2, .14, .34, T.edge(z, -1, -.5), y, z - .4, '#8a6a52', 2, 9)); }
    // owls along the wall, watching the road
    for (const [z, s] of [[30, -1], [12, -1], [-10, 1], [-20, -1], [-45, -1]]) g.push(...owl(T.edge(z, s, .28), Y(z) + (s < 0 ? .66 : .1), z, -s * Math.PI / 2, 1.1));
    // the gate of the school at the top
    { const z = END - 3, m = T.mid(z), y = TOP; g.push(arch(4.6, 3.4, 2, m, y, z, 0, L, 0, 1.1), box(12, .7, 2.6, m, y + 6.6, z, D, 0)); for (const s of [-1, 1]) g.push(box(2.6, 8, 2.6, m + s * 5.2, y + 3, z, S, 0), box(3.1, .5, 3.1, m + s * 5.2, y + 7.2, z, L, 0), cone(2.0, 3.2, m + s * 5.2, y + 7.4, z, '#3a4a6a', 2, 4), box(.9, 2.6, .08, m + s * 3.2, y + 3.4, z + 1.4, '#4a1826', 2)); }
    add(g);
    add(school(R).map(q => q.translate(T.mid(END), TOP - .5, END - 8)), false);
    { const w = river(3, 62, -6); w.position.set(0, 0, 10); add(w, false); }
    add(peaks(9, { n: 18, d: 130, h: 40, c: '#242c48', snow: '#6a7aa8', y: -9 }), false);
    { const P = []; for (let i = 0; i < 120; i++) { const a = -Math.PI * (.15 + R() * .7), d = 60 + R() * 40; P.push(Math.sin(a) * d, -4 + R() * 2, Math.cos(a) * d + 20, .35 + R() * .5); } this.lights(P); for (const m of [this.glowM]) m.vertexShader = m.vertexShader.replace('viewMatrix*vec4(position,1.)', 'modelViewMatrix*vec4(position,1.)'); }
    this.lamps = lamps; this.halos(); this.haloM.vertexShader = this.haloM.vertexShader.replace('viewMatrix*vec4(position,1.)', 'modelViewMatrix*vec4(position,1.)');
    this.wings = flock([[0, 8, 0, 6, .5, 3]], '#b7a488'); add(this.wings, false);
    for (const m of stones(R, 130, S, this.mat, i => { const s = i % 2 ? 1 : -1, z = START - R() * 100; return z > 34 ? null : [T.edge(z, s, .05 + R() * .35), Y(z) + .05, z, .06 + R() * R() * .3]; })) add(m);
  }
  fresh() { this.red = 0; this.bolt = 0; this.said = 0; }
  /** owls overhead, and the bell of the school that rings for nobody */
  pass(P, g) {
    const z = P.pos.z; if (this.wings) this.wings.position.set(this.track.mid(z), this.track.rise(z) - 2, z - 8);
    [[24, 'o'], [-8, 'b'], [-30, 'o']].forEach(([q, k], i) => { if (z < q && (this.said || 0) === i) { this.said = i + 1; if (k === 'o') for (const [f, at] of [[392, 0], [330, .42], [330, .62]]) g.audio.tone(f, f * .93, .3, .09, 'sine', { a: .05, wet: .8, at }); else g.audio.bell(); } });
  }
}
