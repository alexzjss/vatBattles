// The way to Trent: a trail up the mountain at night, in the snow. The city sinks below, the old bridge waits at the top, and behind it the citadel. Something black goes over, twice.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Bridge, road, mountain, clockTower, city, stronghold } from '../bridge.js'; import { walk, along, deck, dragon, calm, overhead, START, END } from '../walk.js'; import { box, bit, cyl, ball, cone, bar, arch, turn, stones, pools, M4 } from '../kit.js'; import { prep } from '../../render/cel.js'; import { V, smooth, TAU } from '../../core/math.js';
const SNOW = '#8595b8', SN = 21, ROCK = ['#39415a', '#444d68', '#303750'], S = '#7a8298', D = '#525a72', L = '#98a2b8', DK = '#1c2030', LAMP = '#d8862e', WOOD = '#4a3a34';
/** the height of the bridge above the foot of the trail */
const TOP = 16;
const climb = z => 4 * smooth(46, 32, z) + 5 * smooth(18, 0, z) + 4 * smooth(-8, -20, z) + 3 * smooth(-30, -42, z);
export class Climb extends walk(Bridge) {
  get seed() { return 57; }
  /** the snow of the bridge, where other roads have embers */
  embers() { this.snow(); }
  trail() { return { mid: z => 3 * Math.sin((z + 6) * .062), half: () => 2.8, rise: climb, nooks: [[30, -1, 4.6, 11], [9, 1, 2.6, 8], [-17, -1, 3.6, 9], [-34, 1, 3.0, 8]], solids: [] }; }
  things(T) { this.accent = '#ffd27a'; return [
    { at: [T.edge(30, -1) + 2.3, 30], h: 1.5, name: 'Um acampamento frio', text: 'Quatro sacos de dormir duros de geada, e uma panela ainda nas pedras. Quem dormiu aqui levantou no meio da noite e não voltou para buscar nada.', hint: 'Quando as flechas cercarem você, mantenha a calma: elas partem uma de cada vez, e cada uma pode ser aparada.' },
    { at: [T.edge(9, 1) - 1.0, 9], h: 2.2, name: 'Flechas num pinheiro', text: 'Hastes de luz pálida, ainda mornas, cravadas até as penas. A casca em volta está polvilhada de ouro.', hint: 'As flechas brilham dourado antes de partir. Uma aparada as devolve para ele.' },
    { at: [T.edge(-17, -1) + 1.6, -17], h: 1.6, name: 'Pedra escorrida como cera', text: 'A neve sumiu numa longa faixa preta, e a rocha embaixo derreteu e endureceu de novo. Veio direto de cima.', hint: 'Antes do fogo ele puxa o ar. Deixe um sopro carregado pronto e mande na garganta dele.' },
    { at: [T.edge(-34, 1) - 1.3, -34], h: 1.6, name: 'Onde alguém se ajoelhou', text: 'Um joelho e um punho afundados na neve, e diante deles longos leques de geada: alguém respirando, devagar, uma vez atrás da outra.', hint: 'Escute o elmo. Uma respiração longa quer dizer que o corte pesado vem a seguir: bata com força enquanto ele puxa o ar, ou apare o corte.' }]; }
  lay(add, R, T) {
    this.dust = '#aebbd8'; const Y = T.rise, g = [...deck(T, { c: z => Math.round(z * 2) % 9 ? SNOW : '#7f8db0', m: SN, h: 1.2, over: .8 })];
    const lump = (x, y, z, r, c, sy = 1) => g.push(bit(new THREE.IcosahedronGeometry(r, 0), c, 2, x, y, z, R() * 6, R() * .6, R() * .6, 1, sy, 1));
    const drift = (x, y, z, w, d, h, ry = 0) => g.push(prep(new THREE.SphereGeometry(.5, 9, 5, 0, TAU, 0, Math.PI / 2).toNonIndexed().applyMatrix4(M4(x, y - .02, z, ry, 0, 0, w, h * 2, d)), SNOW, SN));
    /** a pine under its snow */
    const pine = (x, y, z, s) => { g.push(cyl(.14 * s, .09 * s, 1.1 * s, x, y - .1, z, WOOD, 2, 6)); for (let i = 0; i < 4; i++) { const r = (1.15 - i * .24) * s, h = y + (.7 + i * .68) * s; g.push(cone(r, 1.15 * s, x, h, z, i % 2 ? '#1f3644' : '#25404c', 2, 8), cone(r * .62, .55 * s, x, h + .62 * s, z, SNOW, SN, 8)); } };
    // the mountain on the right: crags one over another, pines on the ledges
    along(T, 1, 1.1, 2.6, (x, z, r, l, i, y) => { lump(x + 1.0, y + .4, z, 1.3 + R() * .5, ROCK[i % 3], 1.3); lump(x + 2.8, y + 2.4 + R(), z + R(), 1.9 + R(), ROCK[(i + 1) % 3], 1.4); lump(x + 5.6, y + 4.6 + R() * 2, z, 2.8 + R() * 1.4, ROCK[(i + 2) % 3], 1.3); drift(x + 1.1, y + 1.9, z, 1.9, 2.2, .3, R() * 3); if (i % 3 === 1) pine(x + 3.4, y + 3.6, z, .9 + R() * .5); drift(x + 5.4, y + 7.4 + R(), z, 4, 3.6, .6, R() * 3); });
    // and the drop on the left: the rock under the trail, a rope on posts along the edge
    along(T, -1, .8, 2.4, (x, z, r, l, i, y) => { lump(x - .2, y - 1.6, z, 1.5, ROCK[i % 3], 1.6); lump(x - 1.2 - R(), y - 5 - R() * 2, z + R(), 2.4 + R(), ROCK[(i + 1) % 3], 2); lump(x - 1, y - 12 - R() * 4, z, 3.6, ROCK[(i + 2) % 3], 2.4); if (R() < .3) drift(x - .2, y - .1, z, 1.2, 1.6, .25, R() * 3); });
    along(T, -1, .25, 3.2, (x, z, r, l, i, y) => { if (Math.abs(z - 30) < 6.5 || Math.abs(z + 17) < 5.5) return; g.push(cyl(.09, .07, 1.0, x, y - .1, z, WOOD, 2, 6), ball(.11, x, y + .93, z, SNOW, SN, 6)); if (R() < .8) g.push(bar(V(x, y + .78, z), V(T.edge(z - 3.2, -1, .25), Y(z - 3.2) + .78, z - 3.2), .028, .028, '#6b5a48', 2, 5)); }, START - 1, END + 2);
    for (let i = 0; i < 26; i++) { const z = 52 - R() * 100; pine(T.edge(z, -1, 2.5 + R() * 9), Y(z) - 3 - R() * 6, z, 1.1 + R() * 1.1); }
    // lanterns left burning by the way
    const lamps = [], lit = []; for (const [z, s] of [[48, 1], [21, -1], [-3, 1], [-25, -1], [-45, 1], [-45, -1]]) { const x = T.edge(z, s, .15), y = Y(z); g.push(box(.55, .5, .55, x, y + .2, z, D), box(.3, 1.3, .3, x, y + 1.0, z, S), box(.34, .42, .34, x, y + 1.85, z, LAMP, 7), cone(.34, .3, x, y + 2.06, z, DK, 2, 4), ball(.14, x, y + 2.34, z, SNOW, SN, 6)); lamps.push(x, y + 1.85, z); lit.push([x - s * .4, z, 1.7, [.20, .10, .03], y]); }
    for (const [x, z, r, c, y] of lit) add(pools([[x, z, r, c]], y + .04), false);
    // the camp
    { const x = T.edge(30, -1) + 2.3, z = 30, y = Y(z); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .5, p = x + Math.sin(a) * 1.35, q = z + Math.cos(a) * 1.35; g.push(box(.55, .16, 1.15, p, y + .08, q, ['#5a3a34', '#34506a', '#5a5238', '#46384e'][i], 2, a), cyl(.14, .14, .5, p + Math.sin(a) * .45, y + .1, q + Math.cos(a) * .45, '#9aa4bc', 2, 6)); drift(p, y + .15, q, .5, .8, .09, a); } for (let i = 0; i < 8; i++) lump(x + Math.sin(i * .79) * .42, y + .06, z + Math.cos(i * .79) * .42, .13, S); g.push(cyl(.2, .26, .24, x, y + .16, z, DK, 4, 10), ...[0, 1, 2].map(i => box(.09, .09, .8, x, y + .08, z, '#141018', 2, i * 1.05))); const tx = x - 2.0; g.push(bit(new THREE.ConeGeometry(1.2, 1.6, 4).rotateY(Math.PI / 4), '#3c4a68', 2, tx, y + .8, z + 1.5), bit(new THREE.ConeGeometry(.6, .7, 4).rotateY(Math.PI / 4), SNOW, SN, tx, y + 1.35, z + 1.5), box(.05, .9, .5, tx + .62, y + .4, z + 1.2, DK, 2, .7)); }
    // the pine with the arrows
    { const x = T.edge(9, 1) + .2, z = 9, y = Y(z); g.push(cyl(.55, .36, 4.2, x, y - .2, z, WOOD, 2, 9)); for (let i = 0; i < 3; i++) g.push(cone(1.9 - i * .45, 1.7, x, y + 3.2 + i * 1.0, z, '#25404c', 2, 9), cone(1.2 - i * .28, .8, x, y + 4.15 + i * 1.0, z, SNOW, SN, 9)); for (const [h, a, t] of [[1.5, -.5, .25], [2.0, .15, -.1], [2.45, -.1, .1], [1.75, .6, -.2], [2.2, -.8, 0]]) { const d = V(-1, t, Math.sin(a)).normalize(), p = V(x - .38, y + h, z + Math.sin(a) * .4), q = p.clone().addScaledVector(d, .85); g.push(bar(p, q, .022, .022, '#ffd27a', 7, 5), ball(.06, q.x, q.y, q.z, '#fff0c0', 7, 6)); } }
    // the burnt stripe
    { const x = T.edge(-17, -1) + 1.6, z = -17, y = Y(z); for (let i = -6; i <= 6; i++) { const p = x + i * .42, q = z + i * .34 + (R() - .5) * .2; g.push(box(.62, .03, .8 - Math.abs(i) * .07, p, y + .02, q, i % 3 ? '#12101a' : '#221820', 2, .9)); if (R() < .4) g.push(box(.14, .035, .18, p + (R() - .5) * .3, y + .04, q, '#c2401a', 7, R() * 3)); } for (let i = 0; i < 5; i++) lump(x - 2.2 + R() * .8, y + .25, z - 1.4 + i * .5, .3 + R() * .25, '#1d1a26', .7); }
    // where someone knelt
    { const x = T.edge(-34, 1) - 1.3, z = -34, y = Y(z); for (const [a, b, w, d] of [[0, 0, .42, .55], [-.5, .35, .22, .24], [.1, .9, .24, .5]]) { g.push(box(w, .025, d, x + a, y + .02, z + b, '#4f5c80', 2, .3)); } for (let i = 0; i < 9; i++) { const a = -2.1 + (i % 3) * .34, l = .6 + (i / 3 | 0) * .45; g.push(box(.07, .02, l * .7, x + Math.sin(a) * l, y + .03, z + Math.cos(a) * l, '#c6d4f4', 7, a)); } }
    // loose tracks all the way up: two feet, one going
    for (let z = 52; z > -44; z -= .9) g.push(box(.17, .012, .32, T.mid(z) + (Math.round(z / .9) % 2 ? .2 : -.2), Y(z) + .012, z, '#5d6a90', 2, T.yaw(z)));
    // the gate at the top
    { const z = END - 3, m = T.mid(z), y = TOP; g.push(arch(4.6, 3.4, 2, m, y, z, 0, L, 0, 1.1)); for (const s of [-1, 1]) { g.push(box(2.6, 9, 2.6, m + s * 5.4, y + 2.5, z + 1, S), box(3.1, .5, 3.1, m + s * 5.4, y + 7, z + 1, L), box(.3, 1.0, .1, m + s * 5.4, y + 4.8, z + 2.34, '#a80d18', 7)); drift(m + s * 5.4, y + 7.2, z + 1, 3, 3, .5); g.push(box(1.4, 3.0, .06, m + s * 3.4, y + 3.2, z + 2.1, '#5c0f1a')); } }
    add(g);
    // beyond the gate: the old bridge, the ruins it leads to, the mountain and the citadel
    const up = (list, x = 0, y = TOP, z = 0) => list.map(q => q.translate(x, y, z));
    add(up(road(END - 4, -74, 3), T.mid(END - 3)), false); add(up(mountain(), 0, TOP - 2, -26), false); add(stronghold(2, TOP - 4, -140), false); add(clockTower(), false);
    { const [q, P] = city(R); add(q, false); this.lights(P); this.lamps = lamps; this.halos(); for (const m of [this.glowM, this.haloM]) m.vertexShader = m.vertexShader.replace('viewMatrix*vec4(position,1.)', 'modelViewMatrix*vec4(position,1.)'); }
    this.dial(); this.mist();
    for (const m of stones(R, 130, S, this.mat, i => { const s = i % 2 ? 1 : -1, z = START - R() * 100; return [T.edge(z, s, .1 + R() * .4), Y(z) + .05, z, .07 + R() * R() * .35]; })) add(m);
    dragon(this, add, '#14121c', '#24141c', '#0e0c14', 2.3);
  }
  fresh() { this.red = 0; this.bolt = 0; calm(this); }
  pass(P, g, dt) { overhead(this, P, g, dt, [20, -23], '#aebbd8'); }
}
