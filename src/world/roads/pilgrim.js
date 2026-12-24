// The way to Rhadamanthus: the pilgrims' path along the flank of the mountains at dusk. The gorge on the left, crags on the right; at the end the old bridge, and past it, sitting on his mountain, the judge.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Pass, castle, crag } from '../pass.js'; import { walk, along, deck, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, arch, turn, stones, pools, M4 } from '../kit.js'; import { celEnv, prep } from '../../render/cel.js'; import { V, rng, smooth, TAU } from '../../core/math.js'; import { peaks } from '../vista.js'; import { JudgeFig } from '../../characters/judge.js';
const S = '#4f4c6a', D = '#2e2b44', L = '#6b6784', DK = '#14121f', ROCK = ['#181628', '#201d36', '#100e1d'], GOLD = '#a8802c', VIOLET = '#ff7a22', CLOTH = ['#8a2f4a', '#3f5f9a', '#c9a24a'];
const climb = z => 3 * smooth(40, 24, z) + 3.5 * smooth(8, -8, z) + 3 * smooth(-20, -38, z);
export class Pilgrim extends walk(Pass) {
  get seed() { return 63; }
  embers() { this.wind(); }
  fit() { }
  trail() { return { mid: z => 2.6 * Math.sin((z - 4) * .058), half: () => 2.8, rise: climb, nooks: [[32, -1, 3.8, 10], [10, 1, 2.8, 8], [-13, -1, 3.2, 9], [-33, 1, 3.0, 8]] }; }
  things(T) { this.accent = '#cbb0ff'; return [
    { at: [T.edge(32, -1) + 2.0, 32], h: 1.6, name: 'Moedas que ninguém levou', text: 'Uma tigela de pedra cheia de moedas antigas, duas para cada nome riscado em volta. A passagem foi paga. Outra pessoa decidiu que eles não atravessariam.', hint: 'Golpeie o que ele deixa sobre a pedra: uma mão, e a cabeça quando a guarda quebrar.' },
    { at: [T.edge(10, 1) - 1.1, 10], h: 2.3, name: 'Uma balança talhada na rocha', text: 'Dois pratos, um muito mais baixo que o outro. Embaixo, muitas mãos escreveram a mesma palavra e depois tentaram raspá-la.', hint: 'O dourado pode ser aparado, inclusive os espíritos. Círculos e linhas vermelhas não.' },
    { at: [T.edge(-13, -1) + 1.7, -13], h: 1.6, name: 'Uma laje quebrada', text: 'Uma laje rachada de ponta a ponta e solta. Quem estava em cima deixou uma única pegada perto da beirada, apontando para o lado errado.', hint: 'Lajes tremendo estão prestes a cair. Saia delas.' },
    { at: [T.edge(-33, 1) - 1.3, -33], h: 1.8, name: 'Uma pena negra', text: 'Do tamanho de um braço, cravada no chão, e ainda estala. A grama em volta está deitada numa única linha reta.', hint: 'O pássaro cruza em linha: saia dela, ou apare quando ele mergulhar em você.' }]; }
  lay(add, R, T) {
    const Y = T.rise, g = [...deck(T, { c: z => Math.round(z * 2) % 7 ? '#4a4764' : '#3c3954', m: 2, h: 1.2, over: .8 })];
    this.tiles = []; this.cliffs = []; this.open_ = 0; this.bolt = 0; this.gust = 0;
    const lump = (x, y, z, r, c, sy = 1) => g.push(bit(new THREE.IcosahedronGeometry(r, 0), c, 2, x, y, z, R() * 6, R() * .6, R() * .6, 1, sy, 1));
    along(T, 1, 1.1, 2.6, (x, z, r, l, i, y) => { lump(x + 1.0, y + .4, z, 1.3 + R() * .5, ROCK[i % 3], 1.3); lump(x + 2.8, y + 2.4 + R(), z + R(), 1.9 + R(), ROCK[(i + 1) % 3], 1.4); lump(x + 5.6, y + 4.6 + R() * 2, z, 2.8 + R() * 1.4, ROCK[(i + 2) % 3], 1.3); });
    along(T, -1, .8, 2.4, (x, z, r, l, i, y) => { lump(x - .2, y - 1.6, z, 1.5, ROCK[i % 3], 1.6); lump(x - 1.2 - R(), y - 5 - R() * 2, z + R(), 2.4 + R(), ROCK[(i + 1) % 3], 2); lump(x - 1, y - 12 - R() * 4, z, 3.6, ROCK[(i + 2) % 3], 2.4); });
    // prayer flags strung between posts along the drop
    along(T, -1, .25, 4.0, (x, z, r, l, i, y) => { if (Math.abs(z - 32) < 6 || Math.abs(z + 13) < 5.5) return; const z1 = z - 4, x1 = T.edge(z1, -1, .25); g.push(cyl(.09, .07, 1.7, x, y - .1, z, '#4a3a44', 2, 6), bar(V(x, y + 1.5, z), V(x1, Y(z1) + 1.5, z1), .016, .016, DK, 2, 4)); for (let k = 1; k < 7; k++) { const u = k / 7; g.push(box(.05, .34, .3, x + (x1 - x) * u, y + 1.5 + (Y(z1) - y) * u - .2 - Math.sin(u * Math.PI) * .08, z + (z1 - z) * u, CLOTH[(k + i) % 3], 2, R() * .5)); } }, START - 2, END + 3);
    // lamps of violet fire
    for (const [z, s] of [[48, 1], [20, -1], [-3, 1], [-24, -1], [-44, 1], [-44, -1]]) { const x = T.edge(z, s, .15), y = Y(z); g.push(box(.55, .5, .55, x, y + .2, z, D), box(.3, 1.2, .3, x, y + .95, z, S), box(.6, .16, .6, x, y + 1.62, z, L), cone(.22, .55, x, y + 1.7, z, VIOLET, 7, 6)); add(pools([[x - s * .4, z, 1.7, [.26, .09, .01]]], y + .04), false); }
    { const x = T.edge(32, -1) + 2.0, z = 32, y = Y(z); g.push(cyl(.55, .72, .6, x, y, z, D, 2, 12), cyl(.62, .62, .12, x, y + .6, z, L, 2, 14)); for (let i = 0; i < 40; i++) g.push(cyl(.07, .07, .03, x + (R() - .5) * .9, y + .72 + R() * .12, z + (R() - .5) * .9, GOLD, 4, 7)); for (let i = 0; i < 16; i++) g.push(cyl(.06, .06, .03, x + (R() - .5) * 2.4, y + .02, z + (R() - .5) * 2.4, GOLD, 4, 7)); }
    { const x = T.edge(10, 1) + .25, z = 10, y = Y(z); g.push(box(.7, 4.2, 4.2, x + .3, y + 2.0, z, '#5a5680'), box(.1, .12, 2.6, x - .08, y + 2.9, z, GOLD, 4), box(.1, 2.4, .12, x - .08, y + 1.9, z, GOLD, 4)); for (const [s, drop] of [[-1, .55], [1, 1.5]]) { g.push(box(.08, drop, .05, x - .09, y + 2.9 - drop / 2, z + s * 1.25, GOLD, 4), box(.1, .18, .85, x - .1, y + 2.9 - drop - .06, z + s * 1.25, GOLD, 4)); } for (let i = 0; i < 9; i++) g.push(box(.05, .08, .2 + R() * .3, x - .07, y + .5 + (i % 3) * .24, z - 1.4 + (i / 3 | 0) * 1.3, '#d8d0ee', 2)); }
    { const x = T.edge(-13, -1) + 1.7, z = -13, y = Y(z); for (const [a, b, w, d, t] of [[-.6, 0, 1.1, 1.8, .08], [.55, .05, 1.0, 1.7, -.11]]) g.push(box(w, .16, d, x + a, y + .06, z + b, L, 2, t)); g.push(box(.2, .03, .34, x + .8, y + .18, z + .5, DK, 2, .6)); for (let i = 0; i < 7; i++) lump(x + (R() - .5) * 2, y + .1, z + (R() - .5) * 2.4, .1 + R() * .14, ROCK[1]); }
    { const x = T.edge(-33, 1) - 1.3, z = -33, y = Y(z); g.push(bar(V(x, y - .1, z), V(x - .35, y + 1.5, z + .2), .04, .02, '#0f0c1a', 2, 6)); for (let i = 0; i < 9; i++) { const u = .2 + i * .09; for (const s of [-1, 1]) g.push(box(.34 - u * .2, .02, .09, x - .35 * u + s * .15, y - .1 + 1.6 * u, z + .2 * u, i % 3 ? '#1a1430' : VIOLET, i % 3 ? 2 : 7, s * .2)); } for (let i = 0; i < 12; i++) g.push(box(.2, .02, .5, x, y + .02, z - 3 + i * .55, '#2a2440', 2, R() * .2)); }
    for (let z = 52; z > -44; z -= 1.3) g.push(box(.22, .012, .34, T.mid(z) + (Math.round(z / 1.3) % 2 ? .22 : -.22), Y(z) + .012, z, '#5a5680', 2, T.yaw(z)));
    // the arch of the court at the top, and the first stretch of the bridge beyond it
    const top = Y(END), m = T.mid(END - 3);
    g.push(arch(4.6, 3.4, 2, m, top, END - 3, 0, L, 0, 1.1)); for (const s of [-1, 1]) g.push(box(2.4, 8, 2.4, m + s * 5.2, top + 2.2, END - 2, S), box(2.9, .5, 2.9, m + s * 5.2, top + 6.4, END - 2, L), cone(.5, 1.4, m + s * 5.2, top + 6.6, END - 2, GOLD, 4, 4));
    for (let z = END - 4; z > -92; z -= 2) g.push(box(11.8, .7, 1.96, m, top - .36, z, z % 4 ? S : D)); for (const z of [-58, -72, -86]) g.push(box(8, 50, 2.6, m, top - 26, z, D));
    add(g);
    add([crag(R, -6, top - 50, -112, 14, 58, ROCK[0], 1), crag(R, 8, top - 52, -114, 15, 66, ROCK[0], 1), crag(R, 0, top - 56, -108, 12, 56, ROCK[1])], false);
    add(peaks(7, { n: 24, d: 130, h: 62, c: '#0e0c22', snow: '#3a4270', y: -46 }), false); add(peaks(23, { n: 12, d: 84, h: 30, c: '#17142e', snow: '#4a5284', a0: -Math.PI, a1: -.6, y: -44 }), false);
    this.castle = new THREE.Group(); const c = new THREE.Mesh(mergeGeometries(castle(rng(5))), this.mat); c.frustumCulled = false; this.castle.add(c); this.castle.position.set(26, 30, -140); this.scene.add(this.castle);
    // the judge, sitting on his mountain with his wings folded, watching the road
    this.judge = new JudgeFig(); this.judge.pos.set(m, top - 1, -104); Object.assign(this.judge.want, { wings: 0, low: .12 }); this.judge.hands.forEach((h, i) => { h.q.set((i ? -1 : 1) * 4.2 + m, top + 1.4, -97); h.p.copy(h.q); h.pitch = .2; }); this.scene.add(this.judge.group);
    for (const q of stones(R, 120, S, this.mat, i => { const s = i % 2 ? 1 : -1, z = START - R() * 100; return [T.edge(z, s, .1 + R() * .4), Y(z) + .05, z, .07 + R() * R() * .3]; })) add(q);
  }
  fresh() { this.near = 0; }
  /** he notices: the wings open as the walker comes up */
  live(dt) { const F = this.judge, k = smooth(.55, .92, this.track.a || 0); F.want.wings = k * .8; F.want.low = .12 - k * .12; F.look.set(0, this.track.rise(END), END + 20); F.update(dt); }
}
