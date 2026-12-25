// The secrets of the open world: things that answer to a tool, to a hero, to the hour. One place is done so far, the Grey Heath (the trial region).
// Nothing says what a thing wants. A look at it is all there is; when it gives way there is a short chime and the camera shows what opened (solve).
//   touch(tool, a, b)   a tool has passed from a to b (measure of the arena): 'rifle' 'hook' 'teia' 'picareta' 'sal' 'vento' 'raio'
//   add(add)            what can be worked by hand, for Land.spots()
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, damp, lerp, smooth, TAU } from '../../core/math.js'; import { ground } from '../../world/wild/land.js'; import { box, cyl, ball, cone, bar, turn, gear, crag, banner, M4, IRON, STONE, WOOD, DK } from '../../world/wild/parts.js'; import { PAL, lights } from '../../vfx/vfx.js'; import { SITES, PERCHES } from '../../world/wild/clear.js'; import { fires } from '../../world/wild/regions.js'; import { save } from './save.js'; import { NOTES } from './data.js';

export const CROWS = 10, PIECES = 4;
const TONES = [392, 440, 523, 587, 659], SONG = [0, 3, 1, 4, 2];
NOTES.cache = { name: 'Riscado no verso de um mapa', text: '"Não levei para casa. Onde a estrada da neve passa perto de uma pedra em pé, sozinha, cave do lado que o sol bate."' };

const chestBody = () => [box(1.1, .6, .7, 0, .3, 0, '#5a3c2c', 2), box(1.16, .1, .76, 0, .08, 0, IRON, 4), box(.12, .62, .74, -.4, .31, 0, IRON, 4), box(.12, .62, .74, .4, .31, 0, IRON, 4)];
const chestLid = () => [box(1.12, .22, .72, 0, .11, .36, '#6a4632', 2), box(.14, .24, .74, -.4, .11, .36, IRON, 4), box(.14, .24, .74, .4, .11, .36, IRON, 4), box(.2, .2, .06, 0, .06, .74, '#b89040', 4)];
const post = h => [cyl(.11, .08, h, 0, 0, 0, WOOD, 2, 6), box(.6, .08, .12, 0, h, 0, WOOD, 2)];
const crow = () => [ball(.22, 0, .24, 0, '#23222a', 4, 8), ball(.13, 0, .46, .16, '#2b2a34', 4, 8), cone(.05, .2, 0, .42, .34, '#6a5a40', 4, 5), box(.16, .05, .4, 0, .2, -.3, '#1b1a22', 4, 0, 0), box(.08, .2, .34, -.2, .28, -.02, '#1b1a22', 4), box(.08, .2, .34, .2, .28, -.02, '#1b1a22', 4), ball(.028, -.07, .5, .26, '#ff5a2a', 7, 5), ball(.028, .07, .5, .26, '#ff5a2a', 7, 5)];
const brazier = () => [cyl(.2, .16, 1.0, 0, 0, 0, STONE, 0, 8), cyl(.3, .55, .35, 0, 1.0, 0, IRON, 4, 10)];
const standing = (h, i) => [crag(i + 21, '#6e6a76').applyMatrix4(M4(0, -.2, 0, i, 0, 0, .7, h, .55))];
const mound = () => [ball(.9, 0, -.55, 0, '#5a4a40', 9, 10)];

export class Secrets {
  constructor(task) {
    this.T = task; this.g = task.g; this.A = task.A; this.meshes = []; this.walls = []; this.live = []; this.crows = []; this.chests = {}; this.t = 0;
    this.at = SITES; this.flames = []; this.build();
  }
  get F() { return this.T.S.flags; }
  has(k) { return !!this.F['x_' + k]; }
  set(k) { this.F['x_' + k] = 1; save(); }
  dispose() { for (const m of this.meshes) { this.A.landG.remove(m); m.geometry.dispose(); } for (const w of this.walls) w.off = true; for (const f of this.flames) fires.splice(fires.indexOf(f), 1); this.meshes = []; this.flames = []; }
  /** a flame of the arena's on top of a brazier */
  flame(q) { const f = { x: q.x, z: q.z, y: ground(q.x, q.z) + 1.3, s: .55, c: 'fire' }; fires.push(f); this.flames.push(f); }
  // ---- building ----
  mesh(list, p, ry = 0, y = 0) { const m = new THREE.Mesh(mergeGeometries(list), this.A.mat); m.position.set(p.x, ground(p.x, p.z) + y, p.z); m.rotation.y = ry; m.layers.enable(1); this.A.landG.add(m); this.meshes.push(m); return m; }
  solid(p, o) { const h = ground(p.x, p.z), s = this.A.tr.solid('land', { x: p.x, z: p.z, ...o, top: h + o.top }); this.walls.push(s); return s; }
  chest(id, p, ry = 0) { this.mesh(chestBody(), p, ry); const lid = this.mesh(chestLid(), p, ry, .6); lid.position.x -= Math.sin(ry) * .36; lid.position.z -= Math.cos(ry) * .36; lid.rotation.order = 'YXZ'; lid.rotation.x = this.has(id) ? -1.9 : 0; this.solid(p, { r: .72, top: .9 }); return this.chests[id] = { p, lid, ry }; }
  off(p, x, z) { return V(p.x + x, 0, p.z + z); }

  build() {
    const P = this.at, has = k => this.has(k);
    // the mill: stopped until somebody gives it wind
    { const p = P.mill; this.mesh([cyl(2.6, 1.7, 8.5, 0, 0, 0, '#8a8078', 0, 10), cone(2.4, 2.6, 0, 8.5, 0, '#43323a', 2, 10), box(1.2, 2.2, .3, 0, 1.1, 2.45, '#2a2026', 2), box(.4, .4, 1.4, 0, 7.4, 2.3, WOOD, 2)], p); this.solid(p, { r: 2.6, top: 11 });
      const arm = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; arm.push(box(.18, 5.2, .14, -Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0, WOOD, 2, 0, a), box(1.1, 3.6, .05, -Math.sin(a) * 3.2 + Math.cos(a) * .6, Math.cos(a) * 3.2 + Math.sin(a) * .6, 0, '#b8ac98', 2, 0, a)); }
      this.sails = this.mesh(arm, this.off(p, 0, 3.05), 0, 7.4); this.sails.rotation.z = .6; this.millChest = this.chest('mill', this.off(p, 0, 4.6)); }
    // a walled yard with no door and a tall ringed post in it
    { const p = P.yard, H = 2.4; for (const [x, z, w, d] of [[0, -6, 12.6, .7], [-6, 0, .7, 12.6], [6, 0, .7, 12.6]]) { this.mesh([box(w, H, d, 0, H / 2, 0, '#77706c', 0), box(w + .2, .25, d + .2, 0, H + .1, 0, '#5c5964', 0)], this.off(p, x, z)); this.solid(this.off(p, x, z), { hw: w / 2, hd: d / 2, c: 1, s: 0, top: H }); }
      const gate = this.off(p, 0, 6); this.yardDoor = this.mesh([box(12.6, H, .7, 0, H / 2, 0, '#77706c', 0), box(3, H * .9, .8, 0, H * .45, 0, '#5a4438', 2), box(2.6, .14, .9, 0, 1.2, 0, IRON, 4)], gate); this.yardBar = this.solid(gate, { hw: 6.3, hd: .35, c: 1, s: 0, top: H }); if (has('yard')) this.drop(this.yardDoor, this.yardBar);
      this.mesh([cyl(.5, .35, 8, 0, 0, 0, WOOD, 2, 8), ...turn([...gear(.55, 8, '#8a7048', .14, 4)], 0, 0, 0, 8.3), ball(.14, 0, 8.3, 0, '#d8a63c', 4, 8)], p); this.solid(p, { r: .75, top: 8.6 }); this.chest('yard', this.off(p, 2.6, -2.4), -.6); }
    // three cold braziers round one that never goes out
    { const p = P.fires; this.fire0 = p; this.mesh(brazier(), p); this.solid(p, { r: .72, top: 1.4 }); this.fire3 = [[-9, -4], [8, -7], [2, 10]].map(([x, z]) => { const q = this.off(p, x, z); this.mesh(brazier(), q); this.solid(q, { r: .72, top: 1.4 }); return q; }); this.lit = []; this.flame(p); if (has('fires')) this.fire3.forEach(q => this.flame(q)); this.chest('fires', this.off(p, -3, 3.2), 2.4); }
    // five stones that each have a voice, and one in the middle that remembers
    { const p = P.stones; this.stones = SONG.map((_, i) => { const a = i / 5 * TAU + .4, q = this.off(p, Math.sin(a) * 6.5, Math.cos(a) * 6.5); this.mesh(standing(1.6 + i * .42, i), q); this.solid(q, { r: .75, top: 3 }); return q; }); this.mesh([cyl(.9, .7, .55, 0, 0, 0, '#57505a', 0, 9), cyl(.4, .4, .08, 0, .55, 0, '#8fd4f4', 7, 9)], p); this.solid(p, { r: .9, top: .8 }); this.seq = []; this.chest('stones', this.off(p, 0, -9)); }
    // a cracked heap with something under it
    { const p = P.rock; this.heap = this.mesh([0, 1, 2, 3, 4].map(i => crag(i + 3, '#7a706c').applyMatrix4(M4([0, 1.3, -1.2, .2, -.3][i], -.3, [0, .4, .2, -1.3, 1.2][i], i * 1.7, 0, 0, 1.2, 1.3 + (i % 3) * .7, 1.2))).concat(box(.08, 2.2, .08, .2, 1.2, 1.75, '#181014', 2, 0, .5), box(.06, 1.1, .06, -.25, 1.5, 1.72, '#181014', 2, 0, -.7)), p); this.heapBar = this.solid(p, { r: 2.4, top: 3.2 }); this.chest('rock', p); if (has('rock')) this.drop(this.heap, this.heapBar); }
    // a chest wound in rusted chain
    { const p = P.chain; this.chest('chain', p, .7); const c = []; for (let i = 0; i < 14; i++) c.push(...turn([box(.16, .09, .05, 0, 0, 0, '#8a4a2a', 4)], -.58 + i * .09, .36 + Math.sin(i) * .1, .7, .62), ...turn([box(.05, .09, .16, 0, 0, 0, '#6a3a24', 4)], 0, -.45 + i * .07, .7, .72)); this.chain = this.mesh(c, p, .7); this.chain.visible = !has('chain'); }
    // a dead mast with a coil, and the hatch it once held up
    { const p = P.mast; this.mesh([cyl(.3, .16, 6.5, 0, 0, 0, IRON, 4, 7), ...[2, 2.6, 3.2, 3.8].map(y => cyl(.7, .7, .18, 0, y, 0, '#8a5a34', 4, 12)), ball(.4, 0, 6.7, 0, '#5a6070', 4, 10), bar(V(.3, 0, 0), V(3.2, .15, 0), .08, .08, DK, 4)], p); this.solid(p, { r: .8, top: 7 }); const q = this.off(p, 4, 0); this.chest('mast', q, -1.57); this.lidStone = this.mesh([box(2, 1.2, 2, 0, .6, 0, '#55505a', 0), box(2.1, .14, 2.1, 0, 1.25, 0, IRON, 4)], q); this.lidBar = this.solid(q, { r: 1.3, top: 1.4 }); if (has('mast')) this.drop(this.lidStone, this.lidBar); }
    // a stone eye on a pillar, and the box it watches over
    { const p = P.eye; this.mesh([cyl(.8, .55, 4.2, 0, 0, 0, STONE, 0, 8), box(1.4, 1.2, 1, 0, 4.8, 0, '#66606c', 0)], p, -1.57); this.solid(p, { r: .9, top: 4.2 }); this.lidEye = this.mesh([ball(.34, 0, 0, 0, '#e8b84a', 7, 12), ball(.14, 0, 0, .28, '#20080a', 2, 8)], this.off(p, -.55, 0), -1.57, 4.8); this.lidEye.visible = !has('eye'); const q = this.off(p, -4.5, 0); this.chest('eye', q, -1.57); this.cage = this.mesh([...[-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.6, .08, x, .8, .7, IRON, 4), box(.08, 1.6, .08, x, .8, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.6, 0, IRON, 4)])], q); this.cageBar = this.solid(q, { r: 1.2, top: 1.7 }); if (has('eye')) this.drop(this.cage, this.cageBar); }
    // a ring of dead grass, and the tracks that only salt shows
    { const p = P.salt; const ring = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; ring.push(box(.5, .06, .24, Math.sin(a) * 3, ground(p.x + Math.sin(a) * 3, p.z + Math.cos(a) * 3) - ground(p.x, p.z) + .05, Math.cos(a) * 3, '#2e2628', 2, a)); } this.mesh(ring, p); this.dead = this.off(p, 9, 12); const h = ground(p.x, p.z), steps = []; for (let i = 1; i < 14; i++) { const k = i / 14, x = lerp(0, 9, k) + (i % 2 ? .3 : -.3), z = lerp(0, 12, k); steps.push(box(.22, .05, .42, x, ground(p.x + x, p.z + z) - h + .07, z, '#dff6ff', 7, .64)); } this.tracks = this.mesh(steps, p); this.tracks.visible = has('salt'); this.saltMound = this.mesh(mound(), this.dead); this.saltMound.visible = has('salt') && !has('salt2'); }
    // three levers, each with one of the three colours
    { const p = P.levers; this.levers = ['shinkai', 'thomas', 'mikhail'].map((id, i) => { const q = this.off(p, (i - 1) * 7, i === 1 ? -4 : 0); this.mesh([box(.7, .5, .7, 0, .25, 0, STONE, 0)], q); const rod = this.mesh([bar(V(0, 0, 0), V(0, 1, 0), .06, .06, IRON, 4), ball(.15, 0, 1.05, 0, PAL[id].a, 7, 8)], q, 0, .4); rod.rotation.x = has('levers') ? .7 : -.7; this.solid(q, { r: .72, top: 1 }); return { id, p: q, rod, t: 0 }; }); this.chest('levers', this.off(p, 0, 5), Math.PI); }
    // the buried cache of the drawing
    { const p = P.cache; this.mesh(standing(3.4, 7), this.off(p, -2, 0)); this.solid(this.off(p, -2, 0), { r: .8, top: 3.4 }); }
    // iron crows
    this.crows = PERCHES.map(({ p, h, night }, i) => { this.mesh(post(h), p); const m = this.mesh(crow(), p, i * 2.3, h + .04); m.visible = !this.has('crow' + i) && !night; return { i, p, h, night, m }; });
  }
  drop(m, bar) { m.visible = false; bar.off = true; }

  // ---- what a hand can do ----
  add(add) {
    const P = this.at, T = this.T, g = this.g, hero = () => g.player.id, look = text => () => T.say('', text, 3.6);
    /* a thing that only one of the three answers: the others can only look at it */
    const by = (id, at, verb, text, go, r = 3) => add(at, () => hero() === id ? verb : 'Examinar', () => hero() === id ? go() : look(text)(), { r });
    if (!this.has('mill')) by('mikhail', this.off(P.mill, 0, 3.4), 'Soprar as pás', 'Um moinho parado. As pás rangem, mas não saem do lugar. Falta vento.', () => this.wind(), 3.4);
    else if (!this.has('millc')) add(this.millChest.p, 'Abrir o baú', () => this.open('mill', { tool: 'pa', name: 'Pá de coveiro', text: 'Cava terra remexida.' }, 'millc'), { r: 2 });
    if (!this.has('yard')) add(this.off(P.yard, 0, 7.2), 'Examinar', look('Muro alto e porta sem maçaneta. Lá dentro, um mastro com uma argola de ferro no topo.'), { r: 3 });
    if (!this.has('yardc')) add(this.chests.yard.p, 'Abrir o baú', () => this.open('yard', { tool: 'archote', name: 'Archote', text: 'Leva fogo de um lugar a outro. A chuva apaga.' }, 'yardc'), { r: 2 });
    if (!this.has('yard')) add(this.off(P.yard, 0, 5), 'Erguer a tranca', () => { this.set('yard'); this.drop(this.yardDoor, this.yardBar); this.solve(this.off(P.yard, 0, 6)); }, { r: 1.6 });
    if (!this.has('fires')) { add(this.fire0, this.F.x_archote ? 'Acender o archote' : 'Examinar', () => this.F.x_archote ? this.kindle() : look('Um braseiro que não apaga. Os três em volta estão frios, e só a mão não leva fogo até eles.')(), { r: 2.2 }); this.fire3.forEach((q, i) => add(q, this.torch > 0 ? 'Acender' : 'Examinar', () => this.torch > 0 ? this.light(i) : look('Cinza velha. Já teve fogo.')(), { r: 2.2 })); } else if (!this.has('firesc')) add(this.chests.fires.p, 'Abrir o baú', () => this.open('fires', { piece: 1 }, 'firesc'), { r: 2 });
    if (!this.has('stones')) { this.stones.forEach((q, i) => add(q, 'Tocar a pedra', () => this.voice(i), { r: 2 })); add(P.stones, 'Ouvir a pedra do meio', () => this.play(), { r: 2 }); } else if (!this.has('stonesc')) add(this.chests.stones.p, 'Abrir o baú', () => this.open('stones', { piece: 1 }, 'stonesc'), { r: 2 });
    if (!this.has('rock')) add(this.off(P.rock, 0, 2.6), 'Examinar', look('Um monte de pedra rachada. Algo de ferro brilha no fundo. Com a mão não sai.'), { r: 2.4 }); else if (!this.has('rockc')) add(P.rock, 'Abrir o baú', () => this.open('rock', { mats: { steel: 3, amber: 1 }, souls: 120 }, 'rockc'), { r: 2 });
    if (!this.has('chain')) by('thomas', P.chain, 'Corroer a corrente', 'Um baú enrolado em corrente enferrujada. A ferrugem é funda.', () => { g.fx.puff(P.chain.clone().setY(this.A.y(P.chain.x, P.chain.z) + .6), '#6aff5a', 18, .6, 1.6, 1); g.audio.noise(1, .4, 3000, 700, { Q: 2 }); this.chain.visible = false; this.set('chain'); this.solve(P.chain); }, 2.2); else if (!this.has('chainc')) add(P.chain, 'Abrir o baú', () => this.open('chain', { note: 'cache', souls: 80 }, 'chainc'), { r: 2 });
    if (!this.has('mast')) by('shinkai', P.mast, 'Dar uma descarga', 'Um mastro com bobinas de cobre. Um cabo corre até um bloco de pedra. Está morto.', () => this.charge(), 2.4); else if (!this.has('mastc')) add(this.chests.mast.p, 'Abrir o baú', () => this.open('mast', { pts: 1, souls: 100 }, 'mastc'), { r: 2 });
    if (!this.has('eye')) add(this.off(P.eye, -2.4, 0), 'Examinar', look('Um olho de pedra, no alto, aberto. A gaiola embaixo não tem fechadura.'), { r: 1.8 }); else if (!this.has('eyec')) add(this.chests.eye.p, 'Abrir o baú', () => this.open('eye', { piece: 1 }, 'eyec'), { r: 2 });
    if (!this.has('salt')) add(P.salt, 'Examinar', look('Um círculo onde nada cresce. O ar aqui dentro é mais frio, como se alguém tivesse acabado de passar.'), { r: 2.6 }); else if (!this.has('salt2')) add(this.dead, this.F.x_pa ? 'Cavar' : 'Examinar', () => this.F.x_pa ? this.dig('salt2', this.dead, { piece: 1 }, this.saltMound) : look('Os passos acabam num monte de terra fofa.')(), { r: 2 });
    if (!this.has('levers')) this.levers.forEach(L => by(L.id, L.p, 'Puxar a alavanca', 'Uma alavanca pintada. Não cede para qualquer mão.', () => this.pull(L), 2)); else if (!this.has('leversc')) add(this.chests.levers.p, 'Abrir o baú', () => this.open('levers', { pts: 1, mats: { bone: 2 } }, 'leversc'), { r: 2 });
    if (this.T.S.notes.includes('cache') && !this.has('cache')) add(this.off(P.cache, .6, 0), this.F.x_pa ? 'Cavar' : 'Examinar', () => this.F.x_pa ? this.dig('cache', this.off(P.cache, .6, 0), { seed: 1, souls: 200 }) : look('A terra aqui já foi revirada. Com a mão não se vai fundo.')(), { r: 2 });
    for (const c of this.crows) if (c.m.visible && c.h < 2) add(c.p, 'Pegar o corvo de ferro', () => this.take(c), { r: 1.8 });
  }

  // ---- answers ----
  chime() { const A = this.g.audio; [[523, 0], [659, .12], [784, .24], [1046, .42]].forEach(([f, at]) => A.tone(f, f, .5, .12, 'triangle', { at, wet: .7 })); }
  /** what opened: the chime, and the camera on it for a moment */
  solve(p, then) {
    const T = this.T, g = this.g; this.chime(); T.again(); const P = g.player.pos, d = V(P.x - p.x, 0, P.z - p.z); if (d.lengthSq() < 1) d.set(0, 0, 1); d.normalize(); const side = V(-d.z, 0, d.x);
    if (T.battle || g.cine) return then?.(); T.shot(2.2, t => { const y = this.A.y(p.x, p.z); return { pos: V(p.x, y + 3.6, p.z).addScaledVector(d, 8.5 - t * .8).addScaledVector(side, 1.8), look: V(p.x, y + 1.2, p.z), fov: 50, kp: t < .1 ? 300 : 7 }; }, then);
  }
  open(id, give, flag) {
    const C = this.chests[id], g = this.g; this.set(flag); C.opening = 1; g.audio.noise(.5, .5, 300, 1500, { Q: 2 }); g.audio.boom(.25); const y = () => this.A.y(C.p.x, C.p.z), f = V(Math.sin(C.ry), 0, Math.cos(C.ry));
    this.T.again(); this.T.shot(1.9, t => ({ pos: V(C.p.x, y() + 2.1 - t * .2, C.p.z).addScaledVector(f, 3.4 - t * .35), look: V(C.p.x, y() + .7, C.p.z), fov: 46, kp: t < .1 ? 300 : 8 }), () => { this.gain(give); this.T.again(); });
  }
  gain(o) {
    const T = this.T, g = this.g, F = this.F; this.chime();
    if (o.tool) { F['x_' + o.tool] = 1; T.card(o.name, 'Achado'); T.say('', o.text, 3.4); }
    if (o.piece) { F.x_pieces = (F.x_pieces || 0) + 1; const n = F.x_pieces % PIECES; T.news('Pedaço de semente'); if (n) T.tell(`Pedaço de semente: ${n} de ${PIECES}`); else T.give({ seed: 1 }); }
    T.give({ mats: o.mats, souls: o.souls, pts: o.pts, seed: o.seed, note: o.note }); save();
  }
  wind() { if (this.has('mill')) return; const g = this.g, p = this.at.mill; this.set('mill'); g.audio.noise(2, .45, 300, 1600, { Q: 1.5, wet: .5 }); g.fx.ring(PAL.mikhail.a, V(p.x, this.A.y(p.x, p.z) + 1, p.z + 3), .5, 6, .7); g.hud.talk('', ''); this.solve(this.off(p, 0, 3)); }
  charge() { if (this.has('mast')) return; const g = this.g, p = this.at.mast, y = this.A.y(p.x, p.z), q = this.chests.mast.p; this.set('mast'); g.audio.thunder?.(1); g.audio.zap(1.4); g.shake(.4); for (let i = 0; i < 3; i++) g.fx.bolt(V(p.x, y + 14, p.z), V(p.x, y + 6.7, p.z), '#8fd0ff', .14, .5, 1.4); g.fx.bolt(V(p.x, y + 6.7, p.z), V(q.x, y + 1.3, q.z), '#ffffff', .08, .5, 1); lights.flash(V(p.x, y + 5, p.z), '#8fd0ff', 16, .7, 2); this.drop(this.lidStone, this.lidBar); g.fx.chunks(V(q.x, y + .6, q.z), 20, 6, '#55505a'); this.solve(q); }
  kindle() { this.torch = 16; this.douse(); this.g.audio.noise(.6, .4, 300, 1400, { Q: .8 }); this.T.tell('O archote está aceso', '#ffb27a'); this.T.again(); }
  light(i) { const g = this.g, q = this.fire3[i]; if (this.lit.includes(q)) return; this.lit.push(q); this.flame(q); g.audio.noise(.6, .4, 300, 1400, { Q: .8 }); lights.flash(V(q.x, this.A.y(q.x, q.z) + 1.6, q.z), '#ffa04a', 9, .6, 1.5); if (this.lit.length === 3) { this.torch = 0; this.set('fires'); this.solve(this.at.fires); } }
  /** the braziers go cold again: only the first one never does */
  douse() { this.lit = []; for (const f of this.flames.splice(1)) fires.splice(fires.indexOf(f), 1); }
  voice(i) { const g = this.g, q = this.stones[i]; g.audio.tone(TONES[i], TONES[i], .8, .2, 'sine', { wet: .8 }); g.audio.tone(TONES[i] * 2, TONES[i] * 2, .5, .05, 'triangle', { wet: .8 }); g.fx.ring('#8fd4f4', V(q.x, this.A.y(q.x, q.z) + .1, q.z), .3, 2, .6); this.seq = [...this.seq, i].slice(-SONG.length); if (SONG.every((s, k) => this.seq[k] === s)) { this.set('stones'); this.T.later(.7, () => this.solve(this.chests.stones.p)); this.T.again(); } }
  play() { if (this.T.t < (this.playT || 0)) return; this.playT = this.T.t + 4; this.seq = []; SONG.forEach((s, k) => this.T.later(.2 + k * .65, () => { const q = this.stones[s], g = this.g; g.audio.tone(TONES[s], TONES[s], .7, .18, 'sine', { wet: .8 }); g.fx.ring('#8fd4f4', V(q.x, this.A.y(q.x, q.z) + .1, q.z), .3, 2.4, .6); lights.flash(V(q.x, this.A.y(q.x, q.z) + 2, q.z), '#8fd4f4', 7, .5, 1.2); })); this.T.later(3.6, () => { this.seq = []; }); }
  pull(L) { const g = this.g; L.t = 18; g.audio.noise(.3, .5, 200, 90, { Q: 2 }); g.audio.tone(330, 330, .3, .12, 'square'); if (this.levers.every(l => l.t > 0)) { this.set('levers'); this.solve(this.chests.levers.p); } else this.T.tell('Alguma coisa começa a contar', '#d9cfc4'); }
  dig(id, p, give, heap) { const g = this.g, y = this.A.y(p.x, p.z); this.set(id); if (heap) heap.visible = false; g.audio.noise(.5, .5, 500, 120, { Q: .8 }); g.fx.puff(V(p.x, y + .3, p.z), '#5a4a40', 14, 1.2, 3, 1); g.fx.chunks(V(p.x, y + .2, p.z), 16, 6, '#4b423e'); g.shake(.15); this.gain(give); this.T.again(); }
  take(c) { const F = this.F, g = this.g; this.set('crow' + c.i); c.m.visible = false; F.x_crows = (F.x_crows || 0) + 1; g.audio.tone(1200, 700, .25, .2, 'square', { wet: .6 }); g.fx.sparks(V(c.p.x, this.A.y(c.p.x, c.p.z) + c.h + .3, c.p.z), '#ffb27a', 22, 8); this.T.news('Corvo de ferro'); this.T.tell(`Corvos de ferro: ${F.x_crows} de ${CROWS}`); if (F.x_crows === 5) this.T.give({ pts: 2 }); if (F.x_crows === CROWS) { this.T.give({ seed: 1, souls: 500 }); this.chime(); } save(); this.T.again(); }

  /** a tool went by, from a to b */
  touch(tool, a, b) {
    if (this.A.zone.id !== 'land') return; const A = this.A, hit = (p, h, r) => { const c = V(p.x, A.y(p.x, p.z) + h, p.z), e = b.clone().sub(a), k = e.lengthSq() ? clamp(c.clone().sub(a).dot(e) / e.lengthSq()) : 0; return c.distanceTo(a.clone().addScaledVector(e, k)) < r; };
    const g = this.g, P = this.at;
    if (tool === 'rifle' || tool === 'picareta') for (const c of this.crows) if (c.m.visible && hit(c.p, c.h + .35, tool === 'rifle' ? .7 : 1)) this.take(c);
    if (tool === 'rifle' && !this.has('eye') && hit(this.off(P.eye, -.55, 0), 4.8, .8)) { this.set('eye'); this.lidEye.visible = false; g.audio.boom(.6); this.drop(this.cage, this.cageBar); this.solve(this.chests.eye.p); }
    if (tool === 'picareta' && !this.has('rock') && hit(P.rock, 1.4, 2.9)) { this.set('rock'); const y = A.y(P.rock.x, P.rock.z); this.drop(this.heap, this.heapBar); g.fx.chunks(V(P.rock.x, y + 1.2, P.rock.z), 40, 9, '#7a706c'); g.fx.dustRing(V(P.rock.x, y, P.rock.z), 3); g.audio.boom(1); g.shake(.5); this.solve(P.rock); return true; }
    if (tool === 'sal' && !this.has('salt') && Math.hypot(a.x - P.salt.x, a.z - P.salt.z) < 4) { this.set('salt'); this.tracks.visible = true; this.saltMound.visible = true; this.solve(this.off(P.salt, 4.5, 6)); }
    if (tool === 'vento' && !this.has('mill') && hit(this.off(P.mill, 0, 3), 4, 4.5)) this.wind();
    if (tool === 'raio' && !this.has('mast') && Math.hypot(a.x - P.mast.x, a.z - P.mast.z) < 8) this.charge();
  }

  step(dt) {
    const g = this.g, A = this.A; if (A.zone.id !== 'land') return; this.t += dt; const p = g.player.pos, night = A.night > .5;
    for (const c of this.crows) if (c.night) { const on = night && !this.has('crow' + c.i); if (on !== c.m.visible) { c.m.visible = on; this.T.again(); } }
    if (this.has('mill')) this.sails.rotation.z += dt * 1.1;
    for (const k in this.chests) { const C = this.chests[k]; if (C.opening) { C.lid.rotation.x = damp(C.lid.rotation.x, -1.9, 7, dt); if (C.lid.rotation.x < -1.88) C.opening = 0; } }
    for (const L of this.levers) { if (L.t > 0 && !this.has('levers') && (L.t -= dt) <= 0) g.audio.noise(.2, .4, 160, 70, { Q: 2 }); L.rod.rotation.x = damp(L.rod.rotation.x, L.t > 0 || this.has('levers') ? .7 : -.7, 9, dt); }
    if (this.torch > 0) { this.torch -= dt; if (A.rainK > .35) this.torch = 0; const h = g.player.rig.world('haL'); if (Math.random() < .5) g.fx.sparks(h, '#ff9a3a', 2, 1.5, { life: .3 }); if (this.torch <= 0 && !this.has('fires')) { this.douse(); this.T.tell('O fogo apagou', '#d9cfc4'); this.T.again(); } }
  }
}
/** what the pack shows of all this */
export const found = F => [`Corvos de ferro ${F.x_crows || 0}/${CROWS}`, `Pedaços de semente ${(F.x_pieces || 0) % PIECES}/${PIECES}`, ...(F.x_pa ? ['Pá de coveiro'] : []), ...(F.x_archote ? ['Archote'] : [])];
