// C15, o Domínio de Arquimedes: a tundra sob a rocha, com o portão de crânio, a estátua, o monumento, as bocas das
// cavernas e os cristais vermelhos. É a arena do Brok (cerca de 70 t): fase 0, a luta no chão; fase 1, o paredão do
// norte desaba em degraus por onde se sobe até a altura do capacete.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes } from '../prologo/stage.js';
import { sky } from '../ato1b/comum.js';
import { box, bit, cyl, cone, ball, bar, tube, turn } from '../kit.js';
import { prep, lights } from '../../render/cel.js'; import { V, rng, clamp, smooth, lerp, TAU } from '../../core/math.js';
import { boulder, ground, band, column } from './comum.js';

const ROCK = '#55514f', ROCK2 = '#454140', ROCK3 = '#66605c', CARVED = '#7c746c', BONE = '#a49c88', BONE2 = '#888070', DARKHOLE = '#08070b';
const R0 = 22;

/** cacho de cristais vermelhos: hastes sextavadas que saem de (x, y, z) */
function crystals(R, x, y, z, s, n = 6, tip = 0) {
  const g = [];
  for (let i = 0; i < n; i++) { const h = s * (i ? .5 + R() * .7 : 1.8), r = h * .13, t = new THREE.CylinderGeometry(r * .7, r, h, 6).translate(0, h / 2, 0), top = new THREE.ConeGeometry(r * .7, r * 2.2, 6).translate(0, h + r * 1.1, 0), rx = (R() - .5) * 1.3 + tip, rz = (R() - .5) * 1.3, c = i % 3 ? '#4c0c16' : '#70121e';
    for (const q of [t, top]) g.push(bit(q, c, i % 3 ? 4 : 7, x + (R() - .5) * s * .8, y, z + (R() - .5) * s * .8, R() * 6, rx, rz)); }
  return g;
}

/** o portão: o crânio de um colosso com chifres, o focinho sobre a boca aberta por onde se entra. Olha para -z (para dentro da arena) */
function skullGate() {
  const g = [], R = rng(153);
  const bone = (i, x, y, z, sx, sy, sz, c = BONE) => boulder(1200 + i, x, y, z, sx, sy, sz, c, 2, 1);
  // calota baixa e larga, e o focinho que desce por cima da entrada
  g.push(bone(0, 0, 11.6, 2.0, 5.6, 3.4, 4.0), bone(1, 0, 10.6, -.6, 3.4, 2.0, 3.0), bone(2, 0, 9.3, -2.8, 2.6, 1.7, 2.6), bone(3, 0, 8.0, -4.6, 2.1, 1.35, 2.0), bone(4, 0, 7.2, -5.9, 1.6, 1.0, 1.3, BONE2));
  for (let i = 0; i < 6; i++) g.push(bit(new THREE.ConeGeometry(.45, 1.3 + (i < 3 ? .5 : 0), 4), BONE2, 2, 0, 14.6 - i * 1.15, 1.2 - i * 1.15, 0, -.5));
  for (const e of [-1, 1]) {
    // a arcada pesada, a órbita funda e a fenda pálida
    g.push(box(3.9, 1.0, 1.9, e * 2.9, 10.7, -2.0, BONE, 2, e * .25, e * .36), bone(10 + e, e * 4.3, 11.0, -.9, 1.6, 1.2, 1.5), bit(new THREE.IcosahedronGeometry(1, 1), DARKHOLE, 2, e * 2.9, 9.5, -2.0, e * .25, 0, e * .36, 1.5, .8, .7), box(1.3, .16, .12, e * 2.85, 9.45, -2.76, '#5c7478', 7, e * .25, e * .36));
    g.push(bit(new THREE.IcosahedronGeometry(1, 0), DARKHOLE, 2, e * .75, 7.9, -6.6, 0, 0, e * .7, .42, .24, .3));
    // maçãs do rosto, mandíbula e os batentes
    g.push(bone(20 + e, e * 4.9, 8.4, -1.4, 1.6, 1.0, 2.2, BONE2), bone(24 + e, e * 5.2, 5.6, -.6, 1.25, 3.0, 1.5, BONE2), bone(28 + e, e * 5.0, 2.2, -1.4, 1.3, 3.0, 1.6, BONE2), bone(32 + e, e * 5.0, .5, -2.4, 2.0, 1.1, 2.4));
    g.push(tube([V(e * 4.4, 13.0, 1.4), V(e * 8.0, 15.6, 1.6), V(e * 11.0, 15.0, .2), V(e * 12.2, 12.4, -2.0), V(e * 11.0, 10.4, -4.4)], t => 1.4 * (1 - t) + .1, BONE2, 2, 26, 7));
    g.push(tube([V(e * 4.8, 10.4, 1.0), V(e * 7.6, 9.6, 1.4), V(e * 9.2, 10.4, .4)], t => .7 * (1 - t) + .08, BONE2, 2, 12, 6));
    // presas compridas nos cantos da boca
    g.push(tube([V(e * 3.4, 7.4, -3.4), V(e * 3.7, 5.2, -4.2), V(e * 3.2, 3.2, -4.4)], t => .55 * (1 - t) + .05, '#b4ac98', 2, 10, 6));
  }
  for (let i = -3; i <= 3; i++) { if (!i) continue; const l = .8 + R() * .7; g.push(bit(new THREE.ConeGeometry(.3, l, 4), '#b4ac98', 2, i * .55, 6.5 - l / 2 + Math.abs(i) * .1, -5.6 + Math.abs(i) * .55, 0, Math.PI, 0)); }
  g.push(box(8.8, 6.6, .5, 0, 3.3, 2.2, DARKHOLE, 2), box(8.0, .8, 3.0, 0, 6.6, -1.2, BONE2, 2));
  for (let i = -4; i <= 4; i++) g.push(bit(new THREE.ConeGeometry(.3, .8 + R() * .6, 4), '#9c9482', 2, i * .9, .4, -3.2 - (4 - Math.abs(i)) * .2, R(), (R() - .5) * .3, (R() - .5) * .3));
  return g;
}

/** a estátua: um guerreiro de elmo de crista, capa e lança, sobre um pilar de rocha. Olha para +z; pés em y */
function statue(y) {
  const g = [], S = CARVED, D = '#56525e';
  for (const e of [-1, 1]) g.push(bar(V(e * .9, y, e * .3), V(e * .8, y + 3.4, 0), .5, .72, S, 2, 8), box(1.0, .5, 1.6, e * .9, y + .25, e * .3 + .35, D, 2), ball(.6, e * .82, y + 3.3, .05, D, 2, 8), bar(V(e * .8, y + 3.4, 0), V(e * .55, y + 6.0, 0), .62, .75, S, 2, 8));
  for (let i = -3; i <= 3; i++) g.push(box(.52, 2.2, .18, i * .5, y + 4.9, 1.0 - Math.abs(i) * .12, i % 2 ? S : D, 2, i * .12, i * .03, -.14));
  g.push(cyl(1.25, 1.1, .5, 0, y + 5.8, 0, D, 2, 10), bar(V(0, y + 6.0, 0), V(0, y + 8.6, -.05), 1.05, 1.5, S, 2, 10), ball(1.45, 0, y + 8.4, .12, S, 2, 10, 1.05, .75, .7));
  for (const e of [-1, 1]) g.push(ball(.85, e * 1.75, y + 8.7, 0, D, 2, 9, 1.15, .85, 1), ball(.95, e * 1.85, y + 8.45, 0, S, 2, 9, 1.1, .6, 1.1));
  g.push(bar(V(-1.85, y + 8.4, 0), V(-2.5, y + 6.5, .7), .5, .42, S, 2, 7), bar(V(-2.5, y + 6.5, .7), V(-2.1, y + 7.0, 2.1), .42, .34, S, 2, 7), ball(.45, -2.1, y + 7.0, 2.15, D, 2, 7));
  g.push(bar(V(1.85, y + 8.4, 0), V(2.3, y + 6.4, .2), .5, .42, S, 2, 7), bar(V(2.3, y + 6.4, .2), V(.3, y + 5.7, 1.5), .42, .34, S, 2, 7));
  // a lança, atravessada em diagonal pelo peito
  g.push(bar(V(1.6, y + 3.6, 2.0), V(-4.0, y + 9.4, 2.3), .17, .17, D, 2, 8), bit(new THREE.ConeGeometry(.55, 2.6, 4), '#8a8678', 4, -4.85, y + 10.3, 2.35, 0, 0, .77, 1, 1, .35), ball(.3, 1.75, y + 3.45, 2.0, D, 2, 6));
  g.push(cyl(.5, .42, .5, 0, y + 9.1, 0, D, 2, 8), ball(.85, 0, y + 10.2, .08, S, 2, 12, .95, 1.1, 1), box(1.2, .16, .1, 0, y + 10.25, .9, DARKHOLE, 2), box(.16, .8, .1, 0, y + 9.95, .92, D, 2));
  for (const e of [-1, 1]) g.push(box(.3, .8, .7, e * .7, y + 9.8, .4, D, 2, e * .3));
  for (let i = 0; i < 11; i++) { const a = -1.1 + i * .26; g.push(box(.3, 1.2 - Math.abs(i - 4) * .05, .6, 0, y + 10.9 + Math.cos(a) * .7, -Math.sin(a) * 1.25, i % 2 ? D : '#4a3a44', 2, 0, 0, -a)); }
  for (let i = -4; i <= 4; i++) g.push(box(.72, 8.6 - Math.abs(i) * .3, .22, i * .62, y + 4.6, -1.25 - (16 - i * i) * .05 - (i & 1) * .14, i % 2 ? D : '#4e4a56', 2, i * -.07, 0, .14));
  return g;
}

/** o monumento: um pórtico de pedra com frontão e lápides entalhadas em volta, tortas. Olha para +z */
function monument(R) {
  const g = [];
  for (let i = 0; i < 4; i++) g.push(box(11 - i * 1.0, .42, 6 - i * .7, 0, .21 + i * .42, -i * .2, i % 2 ? CARVED : ROCK3, 0));
  for (const e of [-1, 1]) g.push(box(1.7, 6.6, 2.0, e * 2.6, 5.0, -.8, CARVED, 0), box(2.0, .4, 2.3, e * 2.6, 8.4, -.8, ROCK3, 2), ...Array.from({ length: 6 }, (_, k) => box(.8, .46, .12, e * 2.6, 2.6 + k * .95, .24, k % 2 ? '#4a4652' : '#807a84', 2, 0, k % 3 ? .35 : -.5)));
  g.push(box(7.6, 1.1, 2.6, 0, 9.1, -.8, CARVED, 0), box(3.6, 6.6, .4, 0, 5.0, -1.8, DARKHOLE, 2));
  { const s = new THREE.Shape(); s.moveTo(-4.3, 0); s.lineTo(0, 2.6); s.lineTo(4.3, 0); s.closePath(); const t = new THREE.ExtrudeGeometry(s, { depth: 2.8, bevelEnabled: false }).translate(0, 0, -1.4); t.computeVertexNormals(); g.push(bit(t, ROCK3, 0, 0, 9.65, -.8)); }
  g.push(bit(new THREE.TorusGeometry(.6, .13, 6, 16), '#4a4652', 2, 0, 10.6, .66), box(.14, 1.2, .1, 0, 10.6, .66, '#4a4652', 2));
  for (const [x, z, h, rz] of [[-7.5, 1.5, 3.6, .18], [-9.8, -.5, 2.6, -.25], [7.2, 1.0, 3.2, -.14], [9.6, 2.4, 2.2, .3], [-5.6, 3.6, 1.7, -.4], [6.0, 4.2, 1.5, .5], [-12, 2.5, 3.0, .1], [12, .2, 3.4, -.2]]) { g.push(box(1.7, h, .5, x, h / 2 - .2, z, ROCK3, 0, (R() - .5) * .5, rz)); for (let k = 0; k < 4; k++) g.push(box(.3 + R() * .7, .12, .1, x - Math.sin(rz) * (k - 1.5) * h * .17, h / 2 - .2 + Math.cos(rz) * (k - 1.5) * h * .17, z + .28, '#38343f', 2, 0, rz)); }
  return g;
}

export class ArchimedesDomain extends Stage {
  get looks() { return [LOOK([1.05, .98, .92], [.44, .41, .50], [.25, .22, .31], [1.35, .9, .95], [.15, .12, .15]), LOOK([1.06, .84, .82], [.46, .33, .43], [.27, .16, .26], [1.7, .7, .7], [.20, .09, .11])]; }
  get dust() { return '#8d8a9c'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = R0 + 4.5; this.far = R0 + 16; const add = this.add, R = rng(151);
    this.skyM = sky(scene, { top: [.025, .02, .06], low: [.14, .10, .18], cloud: [.22, .17, .28], shade: [.07, .05, .11], cover: .7, speed: .6 });
    // o chão: pedra gretada com geada nas beiras
    add(new THREE.Mesh(ground(95, '#625d5a', 2, -.008), mat), false);
    { const g = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 13 + Math.sqrt(R()) * 18, r = .6 + R() * 2.2; g.push(bit(new THREE.CircleGeometry(r, 9).rotateX(-Math.PI / 2), R() < .5 ? '#8e8c8e' : '#7c7a7e', 21, Math.sin(a) * d, .004 + i * 3e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .35 + R() * .35)); }
      for (let i = 0; i < 70; i++) { let x = (R() - .5) * 34, z = (R() - .5) * 34, a = R() * TAU; for (let k = 0; k < 4; k++) { a += (R() - .5) * 1.3; const l = .5 + R() * 1.1; g.push(box(.022 + (3 - k) * .008, .006, l, x + Math.sin(a) * l / 2, .012, z + Math.cos(a) * l / 2, '#4e4a48', 2, a)); x += Math.sin(a) * l; z += Math.cos(a) * l; } }
      add(g, false); }
    // entulho e cristais na beira do ringue
    { const g = []; for (let i = 0; i < 230; i++) { const a = R() * TAU, d = R0 + .9 + R() * R() * 7, x = Math.sin(a) * d, z = Math.cos(a) * d, s = .25 + R() * R() * 1.5; g.push(boulder(1100 + i, x, s * .15, z, s, s * .65, s * .85, [ROCK, ROCK2, ROCK3][i % 3])); }
      this.crystalAt = [[-2.5, R0 + 1.6], [-1.98, R0 + 2.4], [-1.1, R0 + 1.8], [-.66, R0 + 3], [.7, R0 + 2.6], [1.1, R0 + 1.7], [2.05, R0 + 2.2], [2.55, R0 + 1.5]].map(([a, d]) => [Math.sin(a) * d, Math.cos(a) * d]);
      this.crystalAt.forEach(([x, z], i) => g.push(...crystals(R, x, -.1, z, 1.0 + R() * .8, 7), boulder(1400 + i, x, 0, z, 1.6, .6, 1.4, ROCK2))); add(g); }
    // a muralha da caverna: agulhas de rocha em duas fileiras, com vãos para os marcos
    { const gaps = [[0, .50], [Math.PI, .46], [Math.PI / 2, .46], [-Math.PI / 2, .40]], near = [], far = [];
      const free = a => !gaps.some(([c, w]) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < w);
      for (let i = 0; i < 74; i++) { const a = i / 74 * TAU + R() * .05; if (!free(a)) continue; const d = R0 + 10 + R() * 4, h = 8 + R() * 11; near.push(boulder(1500 + i, Math.sin(a) * d, h * .25, Math.cos(a) * d, 2.6 + R() * 1.5, h * .75, 2.8, i % 2 ? ROCK : ROCK2)); if (i % 3 === 0) near.push(bit(new THREE.ConeGeometry(1.6, 7, 5), ROCK3, 2, Math.sin(a) * (d - 1.5), h * .75, Math.cos(a) * (d - 1.5), R() * 6, (R() - .5) * .35, (R() - .5) * .35)); if (i % 7 === 0) near.push(...crystals(R, Math.sin(a) * (d - 3.4), 1 + R() * 3, Math.cos(a) * (d - 3.4), 1.1, 5)); }
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + R() * .08, d = R0 + 24 + R() * 10, h = 20 + R() * 20; far.push(boulder(1700 + i, Math.sin(a) * d, h * .2, Math.cos(a) * d, 6 + R() * 3, h * .8, 6, '#322e34', 24)); }
      add(near); add(far, false); }
    // sul: o portão de crânio
    add(turn(skullGate(), 0, R0 + 10.5, 0));
    // leste: a estátua
    { const g = [boulder(1801, 0, 1.5, 0, 4.6, 3.4, 4.0, ROCK), boulder(1802, -2.6, .8, 1.4, 2.6, 2.0, 2.4, ROCK2), boulder(1803, 2.8, 1.0, .6, 2.4, 2.4, 2.2, ROCK3), box(5.6, 1.2, 4.6, 0, 4.4, 0, CARVED, 0), box(6.2, .4, 5.2, 0, 5.1, 0, ROCK3, 2), ...statue(5.3)]; add(turn(g, R0 + 9, 0, -Math.PI / 2, 0, 1.6)); }
    // oeste: o monumento
    add(turn(monument(R), -(R0 + 8.5), 0, Math.PI / 2, 0, 1.55));
    // três passagens para as cavernas, entre a estátua, o monumento e o portão
    { const g = []; for (const a of [-2.3, 2.28, .92]) { const d = R0 + 9, p = [box(4.2, 5.4, .4, 0, 2.7, -.8, DARKHOLE, 2)]; for (const e of [-1, 1]) p.push(boulder(1900 + e, e * 3.0, 2.2, 0, 1.5, 3.6, 1.6, ROCK), boulder(1910 + e, e * 2.0, 5.4, 0, 1.7, 1.3, 1.5, ROCK2)); p.push(boulder(1920, 0, 6.3, 0, 2.8, 1.4, 1.8, ROCK3), ...crystals(R, 2.6, 0, 1.2, .7, 4)); g.push(...turn(p, Math.sin(a) * d, Math.cos(a) * d, a + Math.PI)); } add(g); }
    this.ledges(mat);
    // o brilho vermelho dos cristais nas pedras em volta, três pulsos lentos
    this.movers.push(() => { const L = lights.pool[3], [x, z] = this.crystalAt[2]; L.life = L.max = 1; L.r = 13; L.pos.set(x * .93, 2, z * .93); L.col.setRGB(.55, .05, .09).multiplyScalar(.8 + .2 * Math.sin(this.t * 1.1)); });
    motes(scene, { n: 700, box: [46, 18, 46], color: '#cdd3e8', size: .05, vel: [.6, -.5, .15], sway: .7, add: false, alpha: .55 });
    motes(scene, { n: 90, box: [44, 10, 44], color: '#d0202c', size: .04, vel: [.05, .45, 0], sway: .8, alpha: .55, seed: 31 });
    this.climbK = 0; this.live_(0, true); this.movers.push(dt => this.live_(dt));
  }
  /** o paredão do norte e os degraus: na fase 0 é um paredão liso ao fundo; na fase 1 quatro patamares saltam dele */
  ledges(mat) {
    const R = rng(157), back = [], Z = -(R0 + 6.5);
    for (let i = 0; i < 17; i++) { const x = -12 + i * 1.5, h = 15.5 - Math.abs(x) * .45 + R() * 3; back.push(boulder(2000 + i, x, h * .3, Z - 1.5 - R(), 1.7, h * .72, 2.2, i % 2 ? ROCK : ROCK2)); }
    back.push(...crystals(R, -7.5, 8, Z + 1.0, .9, 5, .6), ...crystals(R, 8, 5, Z + 1.0, 1.0, 5, .6));
    this.add(back);
    /** por onde se sobe na fase 1: o alto de cada patamar, de baixo para cima */
    this.escalada = [V(-7.5, 3.2, -(R0 - .5)), V(-4.6, 6.4, -(R0 + 1.2)), V(-1.2, 9.6, -(R0 + 2.4)), V(2.6, 12.8, -(R0 + 2.6))];
    /** onde o gigante encosta na fase 1 e a que altura fica o capacete */
    this.encosto = V(2.6, 0, -(R0 - 5.5)); this.capacete = V(2.6, 14.5, -(R0 - 4));
    this.steps = this.escalada.map((p, i) => {
      const g = [box(3.6, .6, 3.0, 0, -.3, 0, ROCK3, 2), boulder(2100 + i, 0, -1.6, -.4, 2.1, 1.4, 1.5, ROCK), boulder(2110 + i, -.8, -p.y * .55, -1.4, 1.3, p.y * .5, 1.2, ROCK2), box(3.7, .1, .24, 0, .02, 1.45, '#8e8c8e', 21), ...crystals(R, 1.5, -.1, -.9, .45, 3), ...crystals(R, -1.2, -1.5, .9, .35, 3, 1.1)];
      const m = new THREE.Mesh(mergeGeometries(g), mat); m.frustumCulled = false; m.layers.enable(1); this.scene.add(m); return { m, p };
    });
  }
  live_(dt, snap) {
    const to = this.target, k = this.climbK = snap ? to : clamp(this.climbK + (to > this.climbK ? 1 : -1) * dt / 2.6, 0, 1);
    this.steps.forEach(({ m, p }, i) => { const q = smooth(0, 1, clamp(k * 1.6 - i * .2, 0, 1)); m.position.set(p.x, p.y, lerp(p.z - 6, p.z, q)); m.visible = q > .01; });
  }
  entered(n, instant) { if (instant) this.live_(0, true); this.shadowDirty = true; }
}
