// The secrets of the open world: things that answer to a tool, to a hero, to the hour, all over the land.
// Where each one stands is data (world/wild/sites.js); what each kind is and does is here (KINDS).
// Nothing says what a thing wants. A look at it is all there is; when it gives way there is a short chime and the camera shows what opened.
//   touch(tool, a, b)   a tool has passed from a to b (measure of the arena): 'rifle' 'hook' 'teia' 'picareta' 'sal' 'vento' 'raio'
//   add(add)            what can be worked by hand, for Land.spots()
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, damp, lerp, TAU, rng } from '../../core/math.js'; import { ground, region, NAMES } from '../../world/wild/land.js'; import { box, cyl, ball, cone, bar, turn, gear, crag, M4, IRON, STONE, PALE, WOOD, DK } from '../../world/wild/parts.js'; import { PAL, lights } from '../../vfx/vfx.js';
import { SITES } from '../../world/wild/sites.js'; import { fires, SPOTS } from '../../world/wild/regions.js'; import { DUNGEONS, ENTRIES, POOL } from '../../world/wild/dungeons.js'; import { PLACE } from '../../world/wild/land.js'; import { save } from './save.js'; import { carries } from './progress.js'; import { ITEMS } from '../gear.js'; import { NOTES } from './data.js';

/* Salazar's spare key: one more of what the chest holds, or a piece of old steel when it holds no material */
const richer = (o = {}) => { const m = Object.keys(o.mats || {})[0] || 'steel'; return { ...o, mats: { ...o.mats, [m]: (o.mats?.[m] || 0) + 1 } }; };
export const PIECES = 4, CROWS = SITES.filter(s => s[0] === 'crow').length;
const TONES = [392, 440, 523, 587, 659], ICE = '#a8d4ee', RED = '#9a2f2a';
/* what a chest of no particular story holds, in turn. A piece of seed comes once in twenty: more would fill the flask too far */
const LOOT = [{ souls: 120 }, { mats: { steel: 3 } }, { mats: { bone: 2 } }, { souls: 200 }, { mats: { amber: 1 } }, { piece: 1 }, { mats: { frost: 2 } }, { souls: 160 }, { mats: { horn: 2 } }, { souls: 100, mats: { steel: 1 } },
  { pts: 1, souls: 80 }, { mats: { steel: 3 } }, { mats: { bone: 2 } }, { souls: 220 }, { mats: { amber: 1 } }, { souls: 140 }, { mats: { frost: 2 } }, { souls: 180 }, { mats: { horn: 2 } }, { mats: { steel: 2, bone: 1 } }];
/* what the crows are worth, every tenth */
const TITHE = { 10: { pts: 1 }, 20: { mats: { steel: 4 } }, 30: { piece: 1 }, 40: { pts: 1 }, 50: { seed: 1 }, 60: { mats: { amber: 2 } }, 70: { piece: 1 }, 80: { pts: 2 }, 90: { mats: { horn: 4, frost: 4 } }, 100: { seed: 1, pts: 3, souls: 1000 }, 110: { mats: { horn: 4 } }, 120: { pts: 1 }, 130: { mats: { amber: 3 } }, 140: { pts: 2 }, 150: { seed: 1, pts: 2, souls: 1500 } };
NOTES.cache = { name: 'Riscado no verso de um mapa', text: '"Não levei para casa. Onde a estrada da neve passa perto de uma pedra em pé, sozinha, cave do lado que o sol bate."' };
/* the other buried caches: the note that shows the way names the region the red stone stands in */
for (const [, id, x, z, o] of SITES.filter(s => s[0] === 'cache')) NOTES[o?.note || id] = o?.note ? { name: 'Riscado no verso de um mapa', text: `"Não levei para casa. Em ${NAMES[region(x, z)]} há uma pedra em pé, sozinha, com uma faixa vermelha. Cave ao pé dela."` } : NOTES[id];

const chestBody = () => [box(1.1, .6, .7, 0, .3, 0, '#5a3c2c', 2), box(1.16, .1, .76, 0, .08, 0, IRON, 4), box(.12, .62, .74, -.4, .31, 0, IRON, 4), box(.12, .62, .74, .4, .31, 0, IRON, 4)];
const chestLid = () => [box(1.12, .22, .72, 0, .11, .36, '#6a4632', 2), box(.14, .24, .74, -.4, .11, .36, IRON, 4), box(.14, .24, .74, .4, .11, .36, IRON, 4), box(.2, .2, .06, 0, .06, .74, '#b89040', 4)];
const post = h => [cyl(.11, .08, h, 0, 0, 0, WOOD, 2, 6), box(.6, .08, .12, 0, h, 0, WOOD, 2)];
const crow = () => [ball(.22, 0, .24, 0, '#23222a', 4, 8), ball(.13, 0, .46, .16, '#2b2a34', 4, 8), cone(.05, .2, 0, .42, .34, '#6a5a40', 4, 5), box(.16, .05, .4, 0, .2, -.3, '#1b1a22', 4, 0, 0), box(.08, .2, .34, -.2, .28, -.02, '#1b1a22', 4), box(.08, .2, .34, .2, .28, -.02, '#1b1a22', 4), ball(.028, -.07, .5, .26, '#ff5a2a', 7, 5), ball(.028, .07, .5, .26, '#ff5a2a', 7, 5)];
const brazier = () => [cyl(.2, .16, 1.0, 0, 0, 0, STONE, 0, 8), cyl(.3, .55, .35, 0, 1.0, 0, IRON, 4, 10)];
const standing = (h, i, c = '#6e6a76') => [crag(i + 21, c).applyMatrix4(M4(0, -.2, 0, i, 0, 0, .7, h, .55))];
const mound = () => [ball(.9, 0, -.55, 0, '#5a4a40', 9, 10)];
const cross = () => [box(.12, 1.5, .1, .5, .6, -.5, '#6a5040', 2, 0, -.12), box(.7, .11, .1, .58, 1.05, -.5, '#6a5040', 2, 0, -.12)];
/* a figure that looks to +z: the arm it holds out says where */
const figure = (c, m = 0) => [box(.8, .35, .8, 0, .17, 0, '#57525c', 0), box(.5, 1.0, .34, 0, .85, 0, c, m), ball(.24, 0, 1.62, 0, c, m, 8), cone(.09, .34, 0, 1.55, .24, c, m, 5), box(.14, .14, .9, .3, 1.2, .45, c, m), ball(.11, .3, 1.2, .92, c, m, 6)];
const scarecrow = () => [box(.12, 1.9, .12, 0, .95, 0, WOOD, 2), box(.55, .8, .3, 0, 1.2, 0, '#5a4a3e', 2), ball(.22, 0, 1.95, 0, '#a08a60', 2, 8), cone(.4, .4, 0, 2.05, 0, '#3a302c', 2, 8), box(.12, .1, 1.1, .2, 1.45, .55, WOOD, 2), box(.3, .3, .1, .2, 1.45, 1.12, RED, 2)];

/** one place: its meshes (drawn only from near), what is solid there, its chest */
class Spot {
  constructor(S, [kind, id, x, z, o], n, Z) { this.Z = Z; this.S = S; this.kind = kind; this.id = id; this.o = o || {}; this.n = n; this.p = V(x, 0, z); this.R = rng(Math.abs(Math.round(x * 31 + z * 17)) + 1); this.group = new THREE.Group(); Z.group.add(this.group); this.lists = []; this.walls = []; this.flames = []; }
  get T() { return this.S.T; } get g() { return this.S.g; } get A() { return this.S.A; }
  has(k = '') { return this.S.has(this.id + k); }
  set(k = '') { this.S.set(this.id + k); }
  y(p = this.p) { return this.A.y(p.x, p.z); }
  floor(x, z) { return this.Z.floor(x, z); }
  off(x, z, p = this.p) { return V(p.x + x, 0, p.z + z); }
  /** a piece that moves or goes away: a mesh of its own */
  mesh(list, p = this.p, ry = 0, y = 0) { const m = new THREE.Mesh(mergeGeometries(list), this.A.mat); m.position.set(p.x, this.floor(p.x, p.z) + y, p.z); m.rotation.y = ry; m.layers.enable(1); this.group.add(m); return m; }
  /** a piece that stays put: joined with the rest of the place */
  still(list, p = this.p, ry = 0, y = 0) { this.lists.push(...turn(list, p.x, p.z, ry, this.floor(p.x, p.z) + y)); }
  solid(p, o) { const s = this.A.tr.solid(this.Z.id, { x: p.x, z: p.z, ...o, top: this.floor(p.x, p.z) + o.top }); this.walls.push(s); return s; }
  flame(q) { const f = { x: q.x, z: q.z, y: this.floor(q.x, q.z) + 1.3, s: .55, c: 'fire' }; this.Z.fires.push(f); this.flames.push(f); }
  drop(m, bar) { m.visible = false; if (bar) bar.off = true; }
  /** the chest of the place: opened once, when nothing keeps it shut */
  chest(p, ry = 0, give) { this.still(chestBody(), p, ry); const lid = this.mesh(chestLid(), p, ry, .6); lid.position.x -= Math.sin(ry) * .36; lid.position.z -= Math.cos(ry) * .36; lid.rotation.order = 'YXZ'; lid.rotation.x = this.has('c') ? -1.9 : 0; const bar = this.solid(p, { r: .72, top: .9 }); return this.box = { p, ry, lid, bar, give }; }
  done() { this.group.updateMatrixWorld(); if (this.lists.length) { const m = new THREE.Mesh(mergeGeometries(this.lists), this.A.mat); m.layers.enable(1); this.group.add(m); this.lists = []; } }
  open() {
    const C = this.box, g = this.g; this.set('c'); C.opening = 1; g.audio.noise(.5, .5, 300, 1500, { Q: 2 }); g.audio.boom(.25); const y = () => this.y(C.p), f = V(Math.sin(C.ry), 0, Math.cos(C.ry));
    this.T.again(); this.T.shot(1.9, t => ({ pos: this.S.keep(V(C.p.x, y() + 2.1 - t * .2, C.p.z).addScaledVector(f, 3.4 - t * .35)), look: V(C.p.x, y() + .7, C.p.z), fov: 46, kp: t < .1 ? 300 : 8 }), () => { this.S.gain(carries('chave') ? richer(C.give) : C.give); this.T.again(); });
  }
  /** it gives way */
  solve(at = this.box?.p || this.p) { this.set(); this.S.solve(at); }
  /** did what went from a to b pass within r of p, h over the ground there? */
  hit(a, b, p, h, r) { const c = V(p.x, this.y(p) + h, p.z), e = b.clone().sub(a), k = e.lengthSq() ? clamp(c.clone().sub(a).dot(e) / e.lengthSq()) : 0; return c.distanceTo(a.clone().addScaledVector(e, k)) < r; }
  look(text) { return () => this.T.say('', text, 3.6); }
  /** a thing only one of the three answers: the others can only look at it */
  by(add, hero, p, verb, text, go, r = 3) { const mine = () => this.g.player.id === hero; add(p, () => mine() ? verb : 'Examinar', () => mine() ? go() : this.look(text)(), { r }); }
  ring(p, c, r = 2, h = .1) { this.g.fx.ring(c, V(p.x, this.y(p) + h, p.z), .3, r, .6); }
  clink(f, d = .6) { this.g.audio.tone(f, f, d, .18, 'sine', { wet: .8 }); this.g.audio.tone(f * 2, f * 2, d * .6, .05, 'triangle', { wet: .8 }); }
  dig(p, give, flag = '', heap) { const g = this.g, y = this.y(p); this.set(flag); if (heap) heap.visible = false; g.audio.noise(.5, .5, 500, 120, { Q: .8 }); g.fx.puff(V(p.x, y + .3, p.z), '#5a4a40', 14, 1.2, 3, 1); g.fx.chunks(V(p.x, y + .2, p.z), 16, 6, '#4b423e'); g.shake(.15); this.S.gain(give); this.T.again(); }
  digSpot(add, p, text, go) { add(p, this.S.F.x_pa ? 'Cavar' : 'Examinar', () => this.S.F.x_pa ? go() : this.look(text)(), { r: 2 }); }
}

// Every kind: build(s) puts it there and gives back what it answers to: add, touch, step. The chest is offered by itself once s.has().
const KINDS = {
  // the stopped mill
  mill(s) {
    s.still([cyl(2.6, 1.7, 8.5, 0, 0, 0, '#8a8078', 0, 10), cone(2.4, 2.6, 0, 8.5, 0, '#43323a', 2, 10), box(1.2, 2.2, .3, 0, 1.1, 2.45, '#2a2026', 2), box(.4, .4, 1.4, 0, 7.4, 2.3, WOOD, 2)]); s.solid(s.p, { r: 2.6, top: 11 });
    const arm = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; arm.push(box(.18, 5.2, .14, -Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0, WOOD, 2, 0, a), box(1.1, 3.6, .05, -Math.sin(a) * 3.2 + Math.cos(a) * .6, Math.cos(a) * 3.2 + Math.sin(a) * .6, 0, '#b8ac98', 2, 0, a)); }
    const sails = s.mesh(arm, s.off(0, 3.05), 0, 7.4); sails.rotation.z = .6; s.chest(s.off(0, 4.6), 0, s.o.give);
    const go = () => { if (s.has()) return; s.g.audio.noise(2, .45, 300, 1600, { Q: 1.5, wet: .5 }); s.ring(s.off(0, 3), PAL.mikhail.a, 6, 1); s.solve(s.off(0, 3)); };
    return { add: add => { if (!s.has()) s.by(add, 'mikhail', s.off(0, 3.4), 'Soprar as pás', 'Um moinho parado. As pás rangem, mas não saem do lugar.', go, 3.4); }, touch: (tool, a, b) => { if (tool === 'vento' && s.hit(a, b, s.off(0, 3), 4, 4.5)) go(); }, step: dt => { if (s.has()) sails.rotation.z += dt * 1.1; } };
  },
  // a walled yard with no door and a tall ringed post in it: the rope takes him over
  yard(s) {
    const H = 2.4; for (const [x, z, w, d] of [[0, -6, 12.6, .7], [-6, 0, .7, 12.6], [6, 0, .7, 12.6]]) { s.still([box(w, H, d, 0, H / 2, 0, '#77706c', 0), box(w + .2, .25, d + .2, 0, H + .1, 0, '#5c5964', 0)], s.off(x, z)); s.solid(s.off(x, z), { hw: w / 2, hd: d / 2, c: 1, s: 0, top: H }); }
    const gate = s.off(0, 6), door = s.mesh([box(12.6, H, .7, 0, H / 2, 0, '#77706c', 0), box(3, H * .9, .8, 0, H * .45, 0, '#5a4438', 2), box(2.6, .14, .9, 0, 1.2, 0, IRON, 4)], gate), bar_ = s.solid(gate, { hw: 6.3, hd: .35, c: 1, s: 0, top: H }); if (s.has()) s.drop(door, bar_);
    s.still([cyl(.5, .35, 8, 0, 0, 0, WOOD, 2, 8), ...turn([...gear(.55, 8, '#8a7048', .14, 4)], 0, 0, 0, 8.3), ball(.14, 0, 8.3, 0, '#d8a63c', 4, 8)]); s.solid(s.p, { r: .75, top: 8.6 }); s.chest(s.off(2.6, -2.4), -.6, s.o.give);
    return { open: true, add: add => { if (s.has()) return; add(s.off(0, 7.2), 'Examinar', s.look('Muro alto e porta sem maçaneta. Lá dentro, um mastro com uma argola de ferro no topo.'), { r: 3 }); add(s.off(0, 5), 'Erguer a tranca', () => { s.drop(door, bar_); s.solve(gate); }, { r: 1.6 }); } };
  },
  // cold braziers round one that never goes out; the fire is carried to them
  fires(s) {
    s.still(brazier()); s.solid(s.p, { r: .72, top: 1.4 }); s.flame(s.p);
    const Q = [[-9, -4], [8, -7], [2, 10]].map(([x, z]) => { const q = s.off(x, z); s.still(brazier(), q); s.solid(q, { r: .72, top: 1.4 }); return q; }), lit = [];
    if (s.has()) Q.forEach(q => s.flame(q)); s.chest(s.off(-3, 3.2), 2.4, s.o.give);
    const douse = () => { lit.length = 0; for (const f of s.flames.splice(1)) s.Z.fires.splice(s.Z.fires.indexOf(f), 1); };
    const kindle = () => { douse(); s.S.torch = 16; s.S.torchOf = () => { douse(); s.T.tell('O fogo apagou', '#d9cfc4'); }; s.g.audio.noise(.6, .4, 300, 1400, { Q: .8 }); s.T.tell('O archote está aceso', '#ffb27a'); s.T.again(); };
    const light = i => { if (lit.includes(i)) return; lit.push(i); s.flame(Q[i]); s.g.audio.noise(.6, .4, 300, 1400, { Q: .8 }); lights.flash(V(Q[i].x, s.y(Q[i]) + 1.6, Q[i].z), '#ffa04a', 9, .6, 1.5); if (lit.length === Q.length) { s.S.torch = 0; s.solve(); } };
    return { add: add => { if (s.has()) return; const has = s.S.F.x_archote; add(s.p, has ? 'Acender o archote' : 'Examinar', () => has ? kindle() : s.look('Um braseiro que não apaga. Os três em volta estão frios.')(), { r: 2.2 }); Q.forEach((q, i) => add(q, s.S.torch > 0 ? 'Acender' : 'Examinar', () => s.S.torch > 0 ? light(i) : s.look('Cinza velha. Já teve fogo.')(), { r: 2.2 })); } };
  },
  // five stones that each have a voice, and one in the middle that remembers
  stones(s) {
    const song = s.o.song || [0, 3, 1, 4, 2]; let seq = [], wait = 0;
    const Q = [0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU + .4, q = s.off(Math.sin(a) * 6.5, Math.cos(a) * 6.5); s.still(standing(1.6 + i * .42, i), q); s.solid(q, { r: .75, top: 3 }); return q; });
    s.still([cyl(.9, .7, .55, 0, 0, 0, '#57505a', 0, 9), cyl(.4, .4, .08, 0, .55, 0, '#8fd4f4', 7, 9)]); s.solid(s.p, { r: .9, top: .8 }); s.chest(s.off(0, -9), 0, s.o.give);
    const voice = i => { s.clink(TONES[i], .8); s.ring(Q[i], '#8fd4f4'); seq = [...seq, i].slice(-song.length); if (!s.has() && song.every((v, k) => seq[k] === v)) { s.set(); s.T.later(.7, () => s.S.solve(s.box.p)); s.T.again(); } };
    const play = () => { if (s.S.t < wait) return; wait = s.S.t + 4; seq = []; song.forEach((v, k) => s.T.later(.2 + k * .65, () => { s.clink(TONES[v], .7); s.ring(Q[v], '#8fd4f4', 2.4); lights.flash(V(Q[v].x, s.y(Q[v]) + 2, Q[v].z), '#8fd4f4', 7, .5, 1.2); })); s.T.later(3.6, () => { seq = []; }); };
    return { add: add => { if (s.has()) return; Q.forEach((q, i) => add(q, 'Tocar a pedra', () => voice(i), { r: 2 })); add(s.p, 'Ouvir a pedra do meio', play, { r: 2 }); }, voice };
  },
  // a cracked heap with something under it
  rock(s) {
    const c = s.o.ice ? '#8fb4d0' : '#7a706c', heap = s.mesh([0, 1, 2, 3, 4].map(i => crag(i + 3, c).applyMatrix4(M4([0, 1.3, -1.2, .2, -.3][i], -.3, [0, .4, .2, -1.3, 1.2][i], i * 1.7, 0, 0, 1.2, 1.3 + (i % 3) * .7, 1.2))).concat(box(.08, 2.2, .08, .2, 1.2, 1.75, '#181014', 2, 0, .5), box(.06, 1.1, .06, -.25, 1.5, 1.72, '#181014', 2, 0, -.7))), bar_ = s.solid(s.p, { r: 2.4, top: 3.2 }); s.chest(s.p, 0, s.o.give); if (s.has()) s.drop(heap, bar_); else s.box.bar.off = true;
    return { add: add => { if (!s.has()) add(s.off(0, 2.6), 'Examinar', s.look('Um monte de pedra rachada. Algo de ferro brilha no fundo.'), { r: 2.4 }); }, touch: (tool, a, b) => { if (tool !== 'picareta' || s.has() || !s.hit(a, b, s.p, 1.4, 2.9)) return; const g = s.g, y = s.y(); s.drop(heap, bar_); s.box.bar.off = false; g.fx.chunks(V(s.p.x, y + 1.2, s.p.z), 40, 9, c); g.fx.dustRing(V(s.p.x, y, s.p.z), 3); g.audio.boom(1); g.shake(.5); s.solve(); return true; } };
  },
  // a chest wound in rusted chain, or grown over by thick roots
  chain(s) {
    s.chest(s.p, .7, s.o.give); const roots = s.o.roots, c = []; for (let i = 0; i < 14; i++) c.push(...roots ? turn([bar(V(Math.sin(i) * 1.1, 0, Math.cos(i * 2.3) * .9), V(Math.sin(i + 2) * .3, .75 + (i % 3) * .2, Math.cos(i) * .3), .09, .05, '#3e3228', 2)], 0, 0, i) : [...turn([box(.16, .09, .05, 0, 0, 0, '#8a4a2a', 4)], -.58 + i * .09, .36 + Math.sin(i) * .1, .7, .62), ...turn([box(.05, .09, .16, 0, 0, 0, '#6a3a24', 4)], 0, -.45 + i * .07, .7, .72)]); const wrap = s.mesh(c, s.p, roots ? 0 : .7); wrap.visible = !s.has();
    const go = () => { s.g.fx.puff(V(s.p.x, s.y() + .6, s.p.z), '#6aff5a', 18, .6, 1.6, 1); s.g.audio.noise(1, .4, 3000, 700, { Q: 2 }); wrap.visible = false; s.solve(); };
    return { add: add => { if (!s.has()) s.by(add, 'thomas', s.p, roots ? 'Corroer as raízes' : 'Corroer a corrente', roots ? 'Raízes grossas abraçam um baú.' : 'Um baú enrolado em corrente enferrujada. A ferrugem é funda.', go, 2.2); } };
  },
  // a dead mast with a coil, and the block it once held shut
  mast(s) {
    s.still([cyl(.3, .16, 6.5, 0, 0, 0, IRON, 4, 7), ...[2, 2.6, 3.2, 3.8].map(y => cyl(.7, .7, .18, 0, y, 0, '#8a5a34', 4, 12)), ball(.4, 0, 6.7, 0, '#5a6070', 4, 10), bar(V(.3, 0, 0), V(3.2, .15, 0), .08, .08, DK, 4)]); s.solid(s.p, { r: .8, top: 7 });
    const q = s.off(4, 0); s.chest(q, -1.57, s.o.give); const lid = s.mesh([box(2, 1.2, 2, 0, .6, 0, '#55505a', 0), box(2.1, .14, 2.1, 0, 1.25, 0, IRON, 4)], q), bar_ = s.solid(q, { r: 1.3, top: 1.4 }); if (s.has()) s.drop(lid, bar_);
    const go = () => { s.S.current(s.p); if (s.has()) return; const g = s.g, y = s.y(); g.audio.zap(1.4); g.shake(.4); for (let i = 0; i < 3; i++) g.fx.bolt(V(s.p.x, y + 14, s.p.z), V(s.p.x, y + 6.7, s.p.z), '#8fd0ff', .14, .5, 1.4); g.fx.bolt(V(s.p.x, y + 6.7, s.p.z), V(q.x, y + 1.3, q.z), '#ffffff', .08, .5, 1); lights.flash(V(s.p.x, y + 5, s.p.z), '#8fd0ff', 16, .7, 2); s.drop(lid, bar_); g.fx.chunks(V(q.x, y + .6, q.z), 20, 6, '#55505a'); s.solve(q); };
    return { add: add => { if (!s.has()) s.by(add, 'shinkai', s.p, 'Dar uma descarga', 'Um mastro com bobinas de cobre. Um cabo corre até um bloco de pedra. Está morto.', go, 2.4); }, touch: (tool, a) => { if (tool === 'raio' && Math.hypot(a.x - s.p.x, a.z - s.p.z) < 8) go(); } };
  },
  // a stone eye on a pillar, and the cage it watches over
  eye(s) {
    s.still([cyl(.8, .55, 4.2, 0, 0, 0, STONE, 0, 8), box(1.4, 1.2, 1, 0, 4.8, 0, '#66606c', 0)], s.p, -1.57); s.solid(s.p, { r: .9, top: 4.2 });
    const eye = s.mesh([ball(.34, 0, 0, 0, '#e8b84a', 7, 12), ball(.14, 0, 0, .28, '#20080a', 2, 8)], s.off(-.55, 0), -1.57, 4.8); eye.visible = !s.has();
    const q = s.off(-4.5, 0); s.chest(q, -1.57, s.o.give); const cage = s.mesh([-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.6, .08, x, .8, .7, IRON, 4), box(.08, 1.6, .08, x, .8, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.6, 0, IRON, 4)]), q), bar_ = s.solid(q, { r: 1.2, top: 1.7 }); if (s.has()) s.drop(cage, bar_);
    return { add: add => { if (!s.has()) add(s.off(-2.4, 0), 'Examinar', s.look('Um olho de pedra, no alto, aberto. A gaiola embaixo não tem fechadura.'), { r: 1.8 }); }, touch: (tool, a, b) => { if (tool !== 'rifle' || s.has() || !s.hit(a, b, s.off(-.55, 0), 4.8, .8)) return; eye.visible = false; s.g.audio.boom(.6); s.drop(cage, bar_); s.solve(q); } };
  },
  // a ring of dead grass, and the tracks that only salt shows
  salt(s) {
    const h = s.floor(s.p.x, s.p.z), at = (x, z) => s.floor(s.p.x + x, s.p.z + z) - h; s.still(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, x = Math.sin(a) * 3, z = Math.cos(a) * 3; return box(.5, .06, .24, x, at(x, z) + .05, z, '#2e2628', 2, a); }));
    const dead = s.off(9, 12), steps = []; for (let i = 1; i < 14; i++) { const k = i / 14, x = lerp(0, 9, k) + (i % 2 ? .3 : -.3), z = lerp(0, 12, k); steps.push(box(.22, .05, .42, x, at(x, z) + .07, z, '#dff6ff', 7, .64)); }
    const tracks = s.mesh(steps); tracks.visible = s.has(); const heap = s.mesh(mound(), dead); heap.visible = s.has() && !s.has('2');
    return { open: true, add: add => { if (!s.has()) add(s.p, 'Examinar', s.look('Um círculo onde nada cresce. O ar aqui dentro é mais frio, como se alguém tivesse acabado de passar.'), { r: 2.6 }); else if (!s.has('2')) s.digSpot(add, dead, 'Os passos acabam num monte de terra fofa.', () => s.dig(dead, s.o.give || { piece: 1 }, '2', heap)); }, touch: (tool, a) => { if (tool !== 'sal' || s.has() || Math.hypot(a.x - s.p.x, a.z - s.p.z) >= 4) return; tracks.visible = true; heap.visible = true; s.solve(s.off(4.5, 6)); } };
  },
  // three levers, each with one of the three colours, against the clock
  levers(s) {
    const L = ['shinkai', 'thomas', 'mikhail'].map((id, i) => { const q = s.off((i - 1) * 7, i === 1 ? -4 : 0); s.still([box(.7, .5, .7, 0, .25, 0, STONE, 0)], q); const rod = s.mesh([bar(V(0, 0, 0), V(0, 1, 0), .06, .06, IRON, 4), ball(.15, 0, 1.05, 0, PAL[id].a, 7, 8)], q, 0, .4); rod.rotation.x = s.has() ? .7 : -.7; s.solid(q, { r: .72, top: 1 }); return { id, p: q, rod, t: 0 }; });
    s.chest(s.off(0, 5), Math.PI, s.o.give);
    const pull = l => { l.t = 18; s.g.audio.noise(.3, .5, 200, 90, { Q: 2 }); s.g.audio.tone(330, 330, .3, .12, 'square'); if (L.every(q => q.t > 0)) s.solve(); else s.T.tell('Alguma coisa começa a contar', '#d9cfc4'); };
    return { add: add => { if (!s.has()) L.forEach(l => s.by(add, l.id, l.p, 'Puxar a alavanca', 'Uma alavanca pintada. Não cede para qualquer mão.', () => pull(l), 2)); }, step: dt => { for (const l of L) { if (l.t > 0 && !s.has() && (l.t -= dt) <= 0) s.g.audio.noise(.2, .4, 160, 70, { Q: 2 }); l.rod.rotation.x = damp(l.rod.rotation.x, l.t > 0 || s.has() ? .7 : -.7, 9, dt); } }, levers: L, pull };
  },
  // something buried by a stone, once the way to it has been read
  cache(s) {
    const red = !!s.o.note; s.still([...standing(3.4, 7), ...(red ? [box(1.05, .3, .85, .1, 1.5, 0, RED, 2)] : [])], s.off(-2, 0)); s.solid(s.off(-2, 0), { r: .8, top: 3.4 });
    const q = s.off(.6, 0), note = s.o.note || s.id;
    return { open: true, add: add => { if (s.T.S.notes.includes(note) && !s.has()) s.digSpot(add, q, 'A terra aqui já foi revirada.', () => s.dig(q, s.o.give || { mats: { amber: 2 }, souls: 250 })); } };
  },
  // figures that turn by hand, a quarter at a time, until all of them look at the middle
  statues(s) {
    const straw = s.o.style === 'scare', ice = s.o.style === 'ice', n = 3 + (s.n % 2);
    s.still([cyl(.7, .7, .3, 0, 0, 0, '#57505a', 0, 9), ball(.22, 0, .5, 0, ice ? ICE : '#d8a63c', 7, 8)]); s.solid(s.p, { r: .72, top: .7 });
    const Q = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = s.off(Math.sin(a) * 6, Math.cos(a) * 6), want = a + Math.PI; let k = 1 + Math.floor(s.R() * 3); const m = s.mesh(straw ? scarecrow() : figure(ice ? ICE : PALE, ice ? 4 : 0), q, want); s.solid(q, { r: .6, top: 2 }); if (s.has()) k = 0; m.rotation.y = want + k * TAU / 4; return { q, m, want, k }; });
    s.chest(s.off(0, -8.5), 0, s.o.give);
    const turnIt = f => { f.k = (f.k + 1) % 4; s.g.audio.noise(.3, .45, 160, 80, { Q: 2 }); if (Q.every(o => !o.k)) { s.g.audio.boom(.4); s.solve(); } };
    return { add: add => { if (!s.has()) Q.forEach(f => add(f.q, 'Girar', () => turnIt(f), { r: 2 })); }, step: dt => { for (const f of Q) { const want = f.want + f.k * TAU / 4; f.m.rotation.y += Math.atan2(Math.sin(want - f.m.rotation.y), Math.cos(want - f.m.rotation.y)) * Math.min(1, dt * 9); } }, figures: Q, turnIt };
  },
  // weathercocks: the wind turns each a quarter; all must point at the chest
  vanes(s) {
    const q = s.off(0, -7); s.chest(q, 0, s.o.give); const cage = s.mesh([-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.5, .08, x, .75, .7, IRON, 4), box(.08, 1.5, .08, x, .75, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.5, 0, IRON, 4)]), q), bar_ = s.solid(q, { r: 1.2, top: 1.6 }); if (s.has()) s.drop(cage, bar_);
    const V_ = [[-7, 2], [0, 5], [7, 2]].map(([x, z]) => { const p = s.off(x, z), want = Math.atan2(q.x - p.x, q.z - p.z); s.still([cyl(.14, .1, 3.2, 0, 0, 0, IRON, 4, 6)], p); s.solid(p, { r: .5, top: 3.4 }); let k = 1 + Math.floor(s.R() * 3); if (s.has()) k = 0; const m = s.mesh([box(.1, .1, 1.8, 0, 0, 0, '#8a7048', 4), cone(.2, .45, 0, -.22, 1.05, '#d8a63c', 4, 4), box(.05, .55, .6, 0, 0, -.95, RED, 2)], p, want + k * TAU / 4, 3.3); return { p, m, want, k, cd: 0 }; });
    const blow = v => { if (s.has() || s.S.t < v.cd) return; v.cd = s.S.t + .8; v.k = (v.k + 1) % 4; s.g.audio.noise(.6, .4, 500, 2200, { Q: 2 }); s.ring(v.p, PAL.mikhail.a, 2.4, 3.3); if (V_.every(o => !o.k)) { s.drop(cage, bar_); s.g.audio.boom(.4); s.solve(); } };
    return { add: add => { if (!s.has()) V_.forEach(v => s.by(add, 'mikhail', v.p, 'Soprar', 'Um cata-vento emperrado. Há outros por perto.', () => blow(v), 2.2)); }, touch: (tool, a, b) => { if (tool === 'vento') for (const v of V_) if (s.hit(a, b, v.p, 1.5, 3)) blow(v); }, step: dt => { for (const v of V_) { const want = v.want + v.k * TAU / 4; v.m.rotation.y += Math.atan2(Math.sin(want - v.m.rotation.y), Math.cos(want - v.m.rotation.y)) * Math.min(1, dt * 7); } }, vanes: V_, blow };
  },
  // a block that slides onto its plate: pushed away by hand, drawn near by the web
  blocks(s) {
    const q = s.off(0, -6); s.chest(q, 0, s.o.give); const gate = s.mesh([-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.5, .08, x, .75, .7, IRON, 4), box(.08, 1.5, .08, x, .75, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.5, 0, IRON, 4)]), q), gateBar = s.solid(q, { r: 1.2, top: 1.6 }); if (s.has()) s.drop(gate, gateBar);
    const plate = s.off(4, 2), home = s.off(-2, 4); s.still([box(2.1, .5, 2.1, 0, .12, 0, '#b89040', 4), box(1.6, .52, 1.6, 0, .13, 0, '#3a3236', 0), ...[-1, 1].flatMap(a => [-1, 1].map(b => box(.14, 1.1, .14, a * .98, .55, b * .98, '#b89040', 4)))], plate);
    const at = (s.has() ? plate : home).clone(), m = s.mesh([box(1.5, 1.3, 1.5, 0, .65, 0, '#6a6470', 0), box(1.56, .14, 1.56, 0, 1.05, 0, IRON, 4), box(1.56, .14, 1.56, 0, .25, 0, IRON, 4)], at), bar_ = s.solid(at, { hw: .8, hd: .8, c: 1, s: 0, top: 1.4 }); let to = at.clone();
    /* the solid moves with it: taken out of the ground's hash and put back */
    let solid = bar_; const settle = () => { solid.off = true; solid = s.solid(to, { hw: .8, hd: .8, c: 1, s: 0, top: 1.4 }); };
    const move = dir => { if (s.has()) return; const P = s.g.player.pos; let dx = (to.x - P.x) * dir, dz = (to.z - P.z) * dir; if (Math.abs(dx) > Math.abs(dz)) dz = 0; else dx = 0; to = V(to.x + Math.sign(dx) * 2, 0, to.z + Math.sign(dz) * 2); if (Math.abs(to.x - s.p.x) > 7 || Math.abs(to.z - s.p.z) > 7) to = home.clone(); settle(); s.g.audio.noise(.6, .5, 130, 70, { Q: 2 }); if (Math.hypot(to.x - plate.x, to.z - plate.z) < .5) { s.drop(gate, gateBar); s.g.audio.boom(.6); s.solve(); } else s.T.again(); };
    return { add: add => { if (!s.has()) add(to, 'Empurrar', () => move(1), { r: 2.2 }); }, touch: (tool, a, b) => { if (tool === 'teia' && s.hit(a, b, to, .7, 1.4)) move(-1); }, step: dt => { m.position.x = damp(m.position.x, to.x, 8, dt); m.position.z = damp(m.position.z, to.z, 8, dt); m.position.y = s.floor(m.position.x, m.position.z); }, move, block: () => to, plate, home };
  },
  // five graves, struck from the lowest to the tallest
  tombs(s) {
    const order = [2, 0, 4, 1, 3]; let seq = 0;
    const Q = order.map((h, i) => { const q = s.off((i - 2) * 2.6, 0); s.still([box(.9, .8 + h * .32, .24, 0, (.8 + h * .32) / 2, 0, '#8a8892', 2), box(1.1, .16, .5, 0, .08, 0, '#57525c', 0)], q); s.solid(q, { r: .55, top: 2.4 }); return { q, h }; });
    s.chest(s.off(0, -3.5), 0, s.o.give); if (!s.has()) s.box.bar.off = true; const lid = s.mesh([box(1.8, .5, 1.3, 0, .55, 0, '#55505a', 0), box(1.5, .7, 1.0, 0, .35, 0, '#4a4650', 0)], s.box.p), lidBar = s.solid(s.box.p, { r: 1.1, top: 1 }); if (s.has()) s.drop(lid, lidBar);
    const tap = f => { s.clink(TONES[f.h], .7); s.ring(f.q, '#b8b4c8', 1.6); if (f.h !== seq) { seq = f.h === 0 ? 1 : 0; if (!seq) s.g.audio.noise(.3, .4, 140, 60, { Q: 2 }); return; } if (++seq === 5) { s.drop(lid, lidBar); s.box.bar.off = false; s.solve(); } };
    return { add: add => { if (!s.has()) Q.forEach(f => add(f.q, 'Bater na lápide', () => tap(f), { r: 1.25 })); }, graves: Q, tap };
  },
  // a light that will not be caught, until it has nowhere left to go
  light(s) {
    const path = [[0, 0], [11, 7], [3, 17], [-10, 10], [-6, -6]].map(([x, z]) => s.off(x, z)); let k = 0, to = path[0].clone();
    const wisp = s.mesh([ball(.2, 0, 0, 0, '#9fe8ff', 7, 10)], to, 0, 1.3); wisp.visible = !s.has(); s.chest(path[4], 0, s.o.give); const lid = s.box.lid; const show = v => { lid.visible = v; s.box.bar.off = !v; };
    s.still([cyl(.5, .4, .3, 0, 0, 0, '#57505a', 0, 9)], path[0]);
    if (!s.has()) show(false);
    return { add: () => { }, step: dt => { if (s.has()) return; const P = s.g.player.pos; wisp.position.x = damp(wisp.position.x, to.x, 3, dt); wisp.position.z = damp(wisp.position.z, to.z, 3, dt); wisp.position.y = s.floor(wisp.position.x, wisp.position.z) + 1.3 + Math.sin(s.S.t * 3) * .2; if (Math.hypot(P.x - to.x, P.z - to.z) < 3 && Math.hypot(wisp.position.x - to.x, wisp.position.z - to.z) < 1) { s.clink(700 + k * 90, .5); if (++k >= path.length) { wisp.visible = false; show(true); s.solve(); } else to = path[k].clone(); } }, hidden: () => !s.has(), path };
  },
  // bells on posts: all rung before the first one falls silent
  bells(s) {
    const B = [[-9, 3, 4], [1, -9, 6], [10, 2, 5]].map(([x, z, h]) => { const p = s.off(x, z); s.still([cyl(.14, .1, h + .5, 0, 0, 0, WOOD, 2, 6), box(.9, .1, .12, .3, h + .45, 0, WOOD, 2)], p); s.solid(p, { r: .5, top: h }); return { p: s.off(x + .62, z), h, m: s.mesh([cyl(.16, .34, .55, 0, -.55, 0, '#b89040', 4, 10), ball(.08, 0, -.6, 0, IRON, 4, 6)], s.off(x + .62, z), 0, h + .4), t: 0 }; });
    s.chest(s.p, 0, s.o.give); const lid = s.mesh([box(2, 1.1, 1.6, 0, .55, 0, '#55505a', 0), box(2.1, .14, 1.7, 0, 1.15, 0, IRON, 4)]), bar_ = s.solid(s.p, { r: 1.25, top: 1.3 }); if (s.has()) s.drop(lid, bar_); else s.box.bar.off = true;
    const ringIt = (b, i) => { b.t = 8; s.g.audio.tone(TONES[i] * 1.5, TONES[i] * 1.5, 1.4, .2, 'triangle', { wet: .8 }); s.ring(b.p, '#ffd27a', 1.8, b.h); if (B.every(o => o.t > 0)) { s.drop(lid, bar_); s.box.bar.off = false; s.g.audio.boom(.5); s.solve(); } };
    return { add: add => { if (!s.has()) add(s.off(0, 1.6), 'Examinar', s.look('Três sinos no alto, sem corda.'), { r: 1.8 }); }, touch: (tool, a, b) => { if (!s.has() && (tool === 'rifle' || tool === 'picareta')) B.forEach((q, i) => { if (s.hit(a, b, q.p, q.h, .8)) ringIt(q, i); }); }, step: dt => { for (const b of B) { b.t = Math.max(0, b.t - dt); b.m.rotation.z = Math.sin(s.S.t * 9) * .35 * clamp(b.t / 8); } } };
  },
  // rods that have to stand before the charge can run down the line
  conductor(s) {
    const rods = [[-6, 3], [0, 5], [6, 3]].map(([x, z]) => { const p = s.off(x, z); s.still([box(.8, .3, .8, 0, .15, 0, STONE, 0)], p); const m = s.mesh([cyl(.12, .08, 3, 0, 0, 0, '#8a5a34', 4, 6), ball(.22, 0, 3.05, 0, IRON, 4, 8)], p, 0, .3); const up = s.has(); m.rotation.z = up ? 0 : 1.45; return { p, m, up }; });
    const q = s.off(0, -6); s.still([cyl(.4, .25, 2.4, 0, 0, 0, IRON, 4, 8), cyl(.6, .6, .18, 0, 1.4, 0, '#8a5a34', 4, 12), cyl(.6, .6, .18, 0, 1.9, 0, '#8a5a34', 4, 12)]); s.solid(s.p, { r: .7, top: 3 });
    s.chest(q, 0, s.o.give); const lid = s.mesh([box(2, 1.2, 2, 0, .6, 0, '#55505a', 0), box(2.1, .14, 2.1, 0, 1.25, 0, IRON, 4)], q), bar_ = s.solid(q, { r: 1.3, top: 1.4 }); if (s.has()) s.drop(lid, bar_); else s.box.bar.off = true;
    const go = () => { s.S.current(s.p); if (s.has()) return; const g = s.g, y = s.y(); g.audio.zap(1.2); const down = rods.find(r => !r.up); g.fx.bolt(V(s.p.x, y + 7, s.p.z), V(s.p.x, y + 2.5, s.p.z), '#8fd0ff', .12, .4, 1.2); if (down) { g.fx.sparks(V(s.p.x, y + 2.5, s.p.z), '#8fd0ff', 16, 6); return; } let a = V(s.p.x, y + 2.5, s.p.z); for (const r of rods) { const b = V(r.p.x, s.y(r.p) + 3.3, r.p.z); g.fx.bolt(a, b, '#8fd0ff', .08, .6, 1.2); a = b; } s.drop(lid, bar_); s.box.bar.off = false; g.shake(.3); s.solve(q); };
    return { add: add => { if (s.has()) return; rods.forEach(r => { if (!r.up) add(r.p, 'Erguer a haste', () => { r.up = 1; s.g.audio.noise(.4, .5, 200, 500, { Q: 2 }); s.T.again(); }, { r: 1.8 }); }); s.by(add, 'shinkai', s.p, 'Dar uma descarga', 'Uma bobina no meio de três hastes de cobre.', go, 2); }, touch: (tool, a) => { if (tool === 'raio' && Math.hypot(a.x - s.p.x, a.z - s.p.z) < 8) go(); }, step: dt => { for (const r of rods) r.m.rotation.z = damp(r.m.rotation.z, r.up ? 0 : 1.45, 7, dt); }, rods, go };
  },
  // a chest hung high by a rope: the rifle cuts it
  hang(s) {
    s.still([cyl(.22, .16, 6.4, -1.6, 0, 0, WOOD, 2, 7), box(2.4, .2, .2, -.5, 6.3, 0, WOOD, 2), bar(V(-1.6, 4.8, 0), V(-.4, 6.2, 0), .08, .08, WOOD, 2)]); s.solid(s.off(-1.6, 0), { r: .5, top: 6.4 });
    const rope = s.mesh([cyl(.03, .03, 2.2, 0, 0, 0, '#c0a070', 2, 5)], s.off(.5, 0), 0, 4.1), q = s.off(.5, 0), C = s.chest(q, 0, s.o.give);
    /* the chest hangs: its body is drawn with the lid, so both can come down */ const up = () => s.has() ? 0 : 3.4; const body = s.mesh(chestBody(), q, 0, up()); s.lists.length -= chestBody().length; C.lid.position.y = s.floor(q.x, q.z) + .6 + up(); C.bar.off = !s.has(); rope.visible = !s.has(); let fall = up(), v = 0;
    return { add: add => { if (!s.has()) add(s.off(.5, 1.6), 'Examinar', s.look('Um baú pendurado, alto demais.'), { r: 1.8 }); }, touch: (tool, a, b) => { if (tool === 'rifle' && !s.has() && (s.hit(a, b, q, 5.2, .7) || s.hit(a, b, q, 3.7, .8))) { rope.visible = false; C.bar.off = false; s.g.audio.parry?.(); s.solve(q); } }, step: dt => { if (!s.has() || fall <= 0) return; v += 24 * dt; fall = Math.max(0, fall - v * dt); body.position.y = s.floor(q.x, q.z) + fall; C.lid.position.y = body.position.y + .6; if (!fall) { s.g.audio.boom(.4); s.g.fx.dustRing(V(q.x, s.y(q), q.z), 1.6); } } };
  },
  // what is there only by night
  night(s) {
    s.still(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return box(.34, .14, .34, Math.sin(a) * 2.2, .06, Math.cos(a) * 2.2, '#c8ccd8', 0, a); }));
    s.chest(s.p, 0, s.o.give); const C = s.box; const body = s.mesh(chestBody()); s.lists.length -= chestBody().length; let on = null;
    return { night: true, add: add => { if (on) add(s.off(0, 1.4), 'Abrir o baú', () => s.open(), { r: 1.8 }); }, step: () => { const v = s.A.night > .5 || s.has('c'); if (v !== on) { on = v; body.visible = C.lid.visible = v; C.bar.off = !v; if (v && !s.has()) { s.set(); s.clink(880, 1); } s.T.again(); } } };
  },
  // a dry basin that only the rain fills
  rain(s) {
    s.still(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return box(1.0, .7, .4, Math.sin(a) * 2, .35, Math.cos(a) * 2, '#77706c', 0, a); })); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; s.solid(s.off(Math.sin(a) * 2, Math.cos(a) * 2), { r: .45, top: .7 }); }
    s.chest(s.p, 0, s.o.give); const C = s.box, body = s.mesh(chestBody()); s.lists.length -= chestBody().length; const water = s.mesh([cyl(1.9, 1.9, .06, 0, 0, 0, '#2a5a72', 7, 20)]); let h = s.has() ? .7 : -1;
    const set = () => { body.visible = C.lid.visible = h > 0; water.visible = h > .02; water.position.y = s.floor(s.p.x, s.p.z) + Math.max(0, h); body.position.y = s.floor(s.p.x, s.p.z) + Math.max(0, h) - .25; C.lid.position.y = body.position.y + .6; C.bar.off = true; }; set();
    return { keep: true, add: add => { if (!s.has()) add(s.off(0, 2.6), 'Examinar', s.look('Uma cisterna seca. No fundo, marcas de ferro.'), { r: 1.6 }); else if (!s.has('c')) add(s.off(0, 2.6), 'Abrir o baú', () => s.open(), { r: 1.8 }); }, step: dt => { if (s.has() || s.A.rainK < .35) return; h = Math.min(.7, Math.max(0, h) + dt * .2); set(); if (h >= .7) s.solve(); } };
  },
  // a slab that the evening sun finds
  dial(s) {
    s.still([cyl(1.6, 1.7, .25, 0, 0, 0, '#8a8490', 0, 14), box(.12, 1.5, .12, 0, .9, 0, '#b89040', 4, 0, 0), ball(.3, -1.15, .34, 0, '#e8782a', 7, 8), box(.05, .02, 1.2, -.6, .27, 0, '#2a201c', 2, 1.57)]); s.solid(s.p, { r: .7, top: 1.6 });
    const q = s.off(3.6, 0); s.chest(q, -1.57, s.o.give); const lid = s.mesh([box(1.8, 1.1, 1.8, 0, .55, 0, '#55505a', 0)], q), bar_ = s.solid(q, { r: 1.2, top: 1.3 }); if (s.has()) s.drop(lid, bar_); else s.box.bar.off = true;
    return { add: add => { if (!s.has()) add(s.off(0, 1.9), 'Examinar', s.look('Um relógio de sol. Gravado na borda, um sol baixo e laranja.'), { r: 1.6 }); }, step: () => { if (s.has()) return; const t = s.A.time, P = s.g.player.pos; if (t > .69 && t < .8 && Math.hypot(P.x - s.p.x, P.z - s.p.z) < 6) { s.drop(lid, bar_); s.box.bar.off = false; s.g.audio.boom(.6); s.solve(q); } } };
  },
  // the lever opens the cage over there, and it does not stay open
  race(s) {
    s.still([box(.8, 1.0, .8, 0, .5, 0, STONE, 0), box(1.0, .16, 1.0, 0, 1.05, 0, IRON, 4)]); s.solid(s.p, { r: .72, top: 1.4 }); const rod = s.mesh([bar(V(0, 0, 0), V(0, 1, 0), .06, .06, IRON, 4), ball(.18, 0, 1.05, 0, '#e8b84a', 7, 8)], s.p, 0, 1.1); rod.rotation.x = -.7;
    const q = s.off(0, -20); s.chest(q, 0, s.o.give); const cage = s.mesh([-1, -.6, -.2, .2, .6, 1].flatMap(x => [box(.08, 1.9, .08, x, .95, .9, IRON, 4), box(.08, 1.9, .08, x, .95, -.9, IRON, 4), box(.08, .08, 1.9, x, 1.9, 0, IRON, 4)]), q), bar_ = s.solid(q, { r: 1.35, top: 2 }); s.box.bar.off = true; let t = 0; if (s.has('c')) s.drop(cage, bar_);
    return { keep: true, add: add => { if (s.has('c')) return; add(s.p, 'Puxar a alavanca', () => { t = 4.2; s.g.audio.noise(.3, .5, 200, 90, { Q: 2 }); s.T.again(); }, { r: 2 }); if (t > 0) add(s.off(0, 1.9, q), 'Abrir o baú', () => { t = 0; s.set(); s.open(); }, { r: 2.4 }); }, step: dt => { rod.rotation.x = damp(rod.rotation.x, t > 0 ? .7 : -.7, 9, dt); const open = t > 0 || s.has('c'); cage.position.y = damp(cage.position.y, s.floor(q.x, q.z) + (open ? 2.6 : 0), 8, dt); bar_.off = open; if (t > 0) { if (Math.floor((t - dt) * 2) !== Math.floor(t * 2)) s.g.audio.tone(900, 900, .05, .08, 'square'); if ((t -= dt) <= 0) { s.g.audio.boom(.3); s.T.again(); } } }, start: () => { t = 4.2; } };
  },
  // fresh earth with a cross over it
  dig(s) {
    const heap = s.mesh([...mound(), ...cross()]); heap.visible = !s.has(); return { open: true, add: add => { if (!s.has()) s.digSpot(add, s.p, 'Terra revirada, com duas ripas cruzadas em cima.', () => s.dig(s.p, s.o.give || { souls: 60 }, '', heap)); } };
  },
  // a shed with no door: one wall is cracked, or is not there at all
  shed(s) {
    const H = 2.6, ghost = s.o.ghost; for (const [x, z, w, d] of [[0, -2.4, 5.4, .5], [-2.45, 0, .5, 5.3], [2.45, 0, .5, 5.3]]) { s.still([box(w, H, d, 0, H / 2, 0, '#77706c', 0)], s.off(x, z)); s.solid(s.off(x, z), { hw: w / 2, hd: d / 2, c: 1, s: 0, top: H }); }
    s.still([box(5.9, .22, 2.9, 0, H + .55, -1.3, '#3a2e34', 2, 0, 0), box(5.9, .22, 2.9, 0, H + .55, 1.3, '#3a2e34', 2, 0, 0)]);
    const front = s.off(0, 2.4), wall = s.mesh([box(5.4, H, .5, 0, H / 2, 0, ghost ? '#7c7672' : '#77706c', 0), ...(ghost ? [] : [box(.08, 2.1, .1, .3, 1.2, .27, '#181014', 2, 0, .45), box(.06, 1.2, .1, -.4, 1.5, .27, '#181014', 2, 0, -.6)])], front), bar_ = s.solid(front, { hw: 2.7, hd: .25, c: 1, s: 0, top: H }); if (s.has()) s.drop(wall, bar_);
    s.chest(s.off(0, -1.2), 0, s.o.give);
    const fall = () => { const g = s.g, y = s.y(front); s.drop(wall, bar_); g.fx.dustRing(V(front.x, y, front.z), 3); g.audio.boom(ghost ? .3 : 1); if (!ghost) g.fx.chunks(V(front.x, y + 1.2, front.z), 36, 9, '#77706c'); else g.fx.puff(V(front.x, y + 1.2, front.z), '#dff6ff', 26, 1.6, 2, 1); s.solve(front); };
    return { add: add => { if (!s.has()) add(s.off(0, 3.6), 'Examinar', s.look(ghost ? 'Uma casinha sem porta. Uma das paredes é fria demais.' : 'Uma casinha sem porta. A parede da frente está rachada.'), { r: 1.8 }); }, touch: (tool, a, b) => { if (s.has()) return; if (ghost ? tool === 'sal' && Math.hypot(a.x - front.x, a.z - front.z) < 4.5 : tool === 'picareta' && s.hit(a, b, front, 1.3, 2.4)) { fall(); return true; } } };
  },
  // two iron pylons facing each other over a crack: the line is thrown from one to the other
  web(s) {
    const [dx, dz] = s.o.to, far = s.off(dx, dz);
    for (const p of [s.p, far]) { const d = p === s.p ? 1 : -1, ry = Math.atan2(dx * d, dz * d); s.still([cyl(.45, .3, 6, 0, 0, 0, IRON, 4, 8), box(.3, .3, 1.4, 0, 5.8, .5, IRON, 4), ...turn([...gear(.6, 8, '#8a7048', .16, 4)], 0, 1.2, 0, 5.6)], p, ry); s.solid(p, { r: .65, top: 6.4 }); }
    s.chest(s.off(dx * 1.12, dz * 1.12), Math.atan2(-dx, -dz), s.o.give); return { open: true, add: () => { } };
  },
  // a stack of flat stones with something under it
  cairn(s) {
    const stack = s.mesh([0, 1, 2, 3].map(i => cyl(.62 - i * .12, .66 - i * .12, .24, (s.R() - .5) * .16, i * .24, (s.R() - .5) * .16, i % 2 ? '#8a8692' : '#736e7a', 0, 7))); stack.visible = !s.has(); const spill = s.mesh([0, 1, 2, 3].map(i => cyl(.4, .45, .2, Math.sin(i * 1.9) * (1 + i * .2), 0, Math.cos(i * 1.9) * (1 + i * .2), '#736e7a', 0, 7))); spill.visible = s.has();
    return { open: true, add: add => { if (!s.has()) add(s.p, 'Desmontar', () => { stack.visible = false; spill.visible = true; s.dig(s.p, s.o.give || { souls: 50 }); }, { r: 1.8 }); } };
  },
  // a clay jar up on a pole: out of the hand's reach
  jar(s) {
    s.still([cyl(.1, .08, 2.6, 0, 0, 0, WOOD, 2, 6), box(.5, .07, .5, 0, 2.6, 0, WOOD, 2)]); const jar = s.mesh([cyl(.2, .34, .36, 0, 0, 0, '#a85a38', 2, 10), cyl(.34, .2, .26, 0, .36, 0, '#a85a38', 2, 10), cyl(.2, .2, .1, 0, .62, 0, '#7a3a28', 2, 10)], s.p, 0, 2.66); jar.visible = !s.has();
    return { open: true, add: add => { if (!s.has()) add(s.p, 'Examinar', s.look('Um pote de barro no alto de um poste. Alguma coisa chacoalha dentro.'), { r: 1.6 }); }, touch: (tool, a, b) => { if ((tool !== 'rifle' && tool !== 'picareta') || s.has() || !s.hit(a, b, s.p, 3, .7)) return; jar.visible = false; const y = s.y(); s.g.fx.chunks(V(s.p.x, y + 3, s.p.z), 18, 6, '#a85a38'); s.g.audio.noise(.2, .6, 3000, 1200, { Q: 3 }); s.set(); s.S.gain(s.o.give || { souls: 70 }); s.T.again(); } };
  },
  // a small cracked boulder
  pebble(s) {
    const rock = s.mesh([crag(s.n + 5, '#7a706c').applyMatrix4(M4(0, -.1, 0, s.n, 0, 0, .9, 1.2, .8)), box(.06, 1, .06, .1, .6, .78, '#181014', 2, 0, .5)]), bar_ = s.solid(s.p, { r: .8, top: 1.1 }); if (s.has()) s.drop(rock, bar_);
    return { open: true, add: add => { if (!s.has()) add(s.off(0, 1.3), 'Examinar', s.look('Uma pedra rachada de fora a fora. Tilinta quando se bate o pé.'), { r: 1.4 }); }, touch: (tool, a, b) => { if (tool !== 'picareta' || s.has() || !s.hit(a, b, s.p, .6, 1.2)) return; const y = s.y(); s.drop(rock, bar_); s.g.fx.chunks(V(s.p.x, y + .6, s.p.z), 22, 7, '#7a706c'); s.g.audio.boom(.5); s.set(); s.S.gain(s.o.give || { mats: { steel: 1 } }); s.T.again(); return true; } };
  },
  // the deep water beyond the Well's chest: a grate to go under, a plate that wants weight, a cage round a chest, and a bench to change what is carried
  sluice(s) {
    const P = POOL, Z = () => s.A.zone, G = P.grate, plate = V(-5, 0, P.z0 - 2.6), q = V(4, 0, P.z0 - 3), bench = V(7.6, 0, P.z1 + 2), slab = V(-7.6, 0, P.z1 + 2);
    s.still([...Array.from({ length: 29 }, (_, i) => box(.1, 3.5, .1, (i - 14) * .72, .5, 0, IRON, 4)), ...[-1.15, .5, 2.2].map(y => box(P.x * 2, .16, .18, 0, y, 0, IRON, 4)), box(P.x * 2, .7, .7, 0, 2.6, 0, '#38423c', 0)], V(0, 0, G));
    const grate = s.solid(V(0, 0, G), { hw: P.x, hd: .25, c: 1, s: 0, top: 9 });
    s.still([box(2.2, .06, 2.2, 0, .01, 0, '#3a3236', 0)], plate); const pad = s.mesh([box(1.8, .2, 1.8, 0, 0, 0, '#565b66', 4), box(1.4, .22, .14, 0, 0, 0, IRON, 4), box(.14, .22, 1.4, 0, 0, 0, IRON, 4)], plate, 0, s.has() ? .03 : .14);
    s.chest(q, 0, s.o.give); const cage = s.mesh([-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.5, .08, x, .75, .7, IRON, 4), box(.08, 1.5, .08, x, .75, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.5, 0, IRON, 4)]), q), bar_ = s.solid(q, { r: 1.2, top: 1.6 }); if (s.has()) s.drop(cage, bar_);
    s.still([box(1.8, .14, .8, 0, .9, 0, WOOD, 2), ...[-.75, .75].map(x => box(.14, .9, .7, x, .45, 0, WOOD, 2)), box(.5, .16, .3, -.3, 1.05, 0, IRON, 4)], bench); s.solid(bench, { r: .9, top: 1.2 });
    s.still(standing(1.3, 4), slab); s.solid(slab, { r: .6, top: 2 });
    let was = 0;
    return { keep: true,
      add: add => {
        add(bench, 'Mudar o equipamento', () => s.T.panel.open('bench'), { r: 2 }); add(slab, 'Ler', () => s.T.give({ note: 'iron' }), { r: 1.8 });
        if (!s.has()) add(plate, 'Examinar', s.look('Uma placa de ferro no chão, com folga em volta. Com o seu peso, nem se mexe.'), { r: 1.6 }); else if (!s.has('c')) add(q, 'Abrir o baú', () => s.open(), { r: 2.2 });
      },
      step: dt => {
        const g = s.g, me = g.player, zone = Z(), z = me.pos.z, over = z < P.z1 && z > P.z0, heavy = !!me.iron;
        zone.sink = over ? damp(zone.sink, heavy ? P.deep : P.float, heavy ? 3.2 : 1.6, dt) : P.float; grate.off = over && zone.sink > P.deep - .5;
        if (over !== !!was) { was = over; if (over) { g.audio.splash(.7); g.fx.splash(me.pos.clone().setY(.1), 26, 5); } }
        /* the others wait on the near ledge */ for (const a of s.T.party) if (!a.exile && !a.gone && a.pos.z < P.z1 + .4 && a.pos.z > -200) a.pos.z = P.z1 + .4;
        if (!s.has() && heavy && Math.hypot(me.pos.x - plate.x, z - plate.z) < 1.1) { pad.position.y = s.floor(plate.x, plate.z) + .03; g.audio.boom(.6); g.shake(.25); s.drop(cage, bar_); s.solve(q); s.T.again(); }
      } };
  },
  // beyond the Engine House's chest: a coil that still takes a charge, a mechanism on the far side of a wall, and copper to bring the one to the other
  relay(s) {
    const coil = V(-6, 0, -144.5), end = V(-6, 0, -155.5), q = V(3, 0, -158), bench = V(7.6, 0, -140), slab = V(-7.6, 0, -140);
    s.still([box(14, 3.6, .8, 0, 1.8, 0, '#5a4e46', 0), box(14.2, .3, 1.0, 0, 3.7, 0, '#8a6a3a', 4)], V(-3, 0, -150)); s.solid(V(-3, 0, -150), { hw: 7, hd: .4, c: 1, s: 0, top: 9 });
    s.still([cyl(.5, .4, .4, 0, 0, 0, IRON, 4, 10), cyl(.12, .12, 2, 0, .3, 0, IRON, 4, 8), ...[.7, 1.05, 1.4, 1.75].map(y => cyl(.46, .46, .14, 0, y, 0, '#9a5a30', 4, 14)), ball(.26, 0, 2.45, 0, '#8a90a0', 4, 10)], coil); s.solid(coil, { r: .8, top: 3 });
    s.still([box(1.2, 1.3, .7, 0, .65, 0, '#57505a', 0), ...[-.3, .3].map(x => cyl(.08, .08, .5, x, 1.3, 0, '#9a5a30', 4, 8)), ...turn([...gear(.5, 9, '#8a6a3a', .14, 4)], 0, .4, 0, .75)], end); s.solid(end, { r: .8, top: 2 });
    const lamp = s.mesh([ball(.2, 0, 0, 0, '#8fd4f4', 7, 10)], end, 0, 1.9); lamp.visible = s.has();
    s.chest(q, 0, s.o.give); const cage = s.mesh([-.8, -.4, 0, .4, .8].flatMap(x => [box(.08, 1.5, .08, x, .75, .7, IRON, 4), box(.08, 1.5, .08, x, .75, -.7, IRON, 4), box(.08, .08, 1.5, x, 1.5, 0, IRON, 4)]), q), bar_ = s.solid(q, { r: 1.2, top: 1.6 }); if (s.has()) s.drop(cage, bar_);
    s.still([box(1.8, .14, .8, 0, .9, 0, WOOD, 2), ...[-.75, .75].map(x => box(.14, .9, .7, x, .45, 0, WOOD, 2)), box(.5, .16, .3, -.3, 1.05, 0, IRON, 4)], bench); s.solid(bench, { r: .9, top: 1.2 });
    s.still([box(1, 1.1, .16, 0, .55, 0, '#8a6a3a', 4)], slab); s.solid(slab, { r: .6, top: 2 });
    const go = () => { const g = s.g, y = s.y(coil); g.audio.zap(1.2); g.fx.bolt(V(coil.x, y + 6, coil.z), V(coil.x, y + 2.45, coil.z), '#8fd0ff', .12, .4, 1.2); const live = s.S.current(coil); if (!live) { g.fx.sparks(V(coil.x, y + 2.4, coil.z), '#8fd0ff', 16, 6); return; } if (s.has() || !live.some(p => Math.hypot(p.x - end.x, p.z - end.z) < 2.4)) return; lamp.visible = true; s.drop(cage, bar_); g.shake(.3); s.solve(q); };
    return { keep: true, go, coil, end,
      add: add => {
        add(bench, 'Mudar o equipamento', () => s.T.panel.open('bench'), { r: 2 }); add(slab, 'Ler', () => s.T.give({ note: 'wire' }), { r: 1.8 });
        s.by(add, 'shinkai', coil, 'Dar uma descarga', 'Uma bobina de cobre. Ainda tem um zumbido fraco.', go, 2.2);
        if (!s.has()) add(end, 'Examinar', s.look('Uma engrenagem parada, com dois pinos de cobre em cima. Nenhum fio chega aqui.'), { r: 2 }); else if (!s.has('c')) add(q, 'Abrir o baú', () => s.open(), { r: 2.2 });
      } };
  },
  // what was kept at the end of a place under the land
  prize(s) {
    s.chest(s.p, 0, s.o.give); s.still([box(2.6, .2, 2.0, 0, .02, 0, '#b89040', 4)]);
    return { keep: true, add: add => { if (!s.has('c')) add(s.p, 'Abrir o baú', () => { s.set(); s.open(); }, { r: 2.2 }); } };
  },
  // a wall of ice with the dark behind it: the way into the cave
  mouth(s) {
    for (const x of [-2.4, 2.4]) { s.still(standing(4.2, x > 0 ? 3 : 5, '#8fb4d0'), s.off(x, 0)); s.solid(s.off(x, 0), { r: .9, top: 4 }); }
    s.still([box(5.6, 1.0, 1.4, 0, 3.9, 0, '#a8cce6', 0), box(3.6, 3.4, .2, 0, 1.7, -.7, '#05070c', 2)]); s.solid(s.off(0, -.9), { hw: 2.2, hd: .3, c: 1, s: 0, top: 4 });
    const ice = s.mesh([box(3.6, 3.4, .5, 0, 1.7, 0, '#bfe0f6', 4), box(.07, 2.6, .1, .4, 1.6, .27, '#2a4a66', 2, 0, .5), box(.06, 1.4, .1, -.5, 2, .27, '#2a4a66', 2, 0, -.7)]), bar_ = s.solid(s.p, { hw: 1.8, hd: .3, c: 1, s: 0, top: 3.4 }); if (s.has()) s.drop(ice, bar_);
    return { add: add => { if (!s.has()) add(s.off(0, 2), 'Examinar', s.look('Uma parede de gelo rachada. Atrás dela está escuro, e sopra um vento.'), { r: 2 }); else add(s.off(0, .6), 'Entrar na gruta', () => s.T.enter('d_ice'), { r: 2.2 }); }, touch: (tool, a, b) => { if (tool !== 'picareta' || s.has() || !s.hit(a, b, s.p, 1.6, 2.4)) return; const y = s.y(); s.drop(ice, bar_); s.g.fx.chunks(V(s.p.x, y + 1.6, s.p.z), 40, 9, '#bfe0f6'); s.g.audio.boom(1); s.g.shake(.4); s.solve(); return true; } };
  },
  // a family tomb with a lid too heavy to lift by hand
  tomb(s) {
    s.still([box(4.2, .3, 4.6, 0, .15, 0, '#6e6458', 0), ...[-1.8, 1.8].flatMap(x => [-2, 2].map(z => cyl(.28, .32, 2.8, x, .3, z, PALE, 0, 8))), box(4.6, .4, 5, 0, 3.3, 0, '#57505a', 0), cone(3.2, 1.4, 0, 3.5, 0, '#3a333c', 2, 4)]); for (const x of [-1.8, 1.8]) for (const z of [-2, 2]) s.solid(s.off(x, z), { r: .45, top: 3 });
    s.still([box(1.7, .05, 2.3, 0, .34, 0, '#05060a', 2)]); const lid = s.mesh([box(2, .32, 2.6, 0, 0, 0, '#8a8290', 0), box(.16, .06, 1.6, 0, .2, 0, '#b89040', 4), box(.9, .06, .16, 0, .2, -.35, '#b89040', 4)], s.p, 0, .5); const aside = () => { lid.position.x = s.p.x + 1.7; lid.rotation.y = .35; }; if (s.has()) aside();
    const go = () => { if (s.has()) return; aside(); s.g.audio.noise(1.2, .6, 130, 60, { Q: 2 }); s.g.shake(.3); s.solve(); };
    return { add: add => { if (!s.has()) s.by(add, 'thomas', s.p, 'Arrancar a tampa', 'Um jazigo. A tampa no chão é pesada demais para as mãos.', go, 2.2); else add(s.p, 'Descer', () => s.T.enter('d_cata'), { r: 2.2 }); }, touch: (tool, a, b) => { if (tool === 'teia' && s.hit(a, b, s.p, .5, 1.8)) go(); } };
  },
  // the dead lift of the castle: a charge takes it down as far as the engine house
  liftpower(s) {
    return { touch: (tool, a, b) => { if (tool !== 'raio' || s.has() || !s.hit(a, b, s.p, 3.6, 6)) return; const y = s.y(); s.g.fx.bolt(V(s.p.x, y + 7, s.p.z), V(s.p.x, y + .4, s.p.z), PAL.shinkai.a); s.g.audio.boom(.8); s.g.shake(.35); s.solve(); return true; } };
  },
  // an iron crow on its post
  crow(s) {
    s.still(post(s.o.h)); const m = s.mesh(crow(), s.p, s.n * 2.3, s.o.h + .04); m.visible = !s.has() && !s.o.night; const take = () => { m.visible = false; s.set(); s.S.crow(s); };
    return { open: true, add: add => { if (m.visible && s.o.h < 2) add(s.p, 'Pegar o corvo de ferro', take, { r: 1.8 }); }, touch: (tool, a, b) => { if ((tool === 'rifle' || tool === 'picareta') && m.visible && s.hit(a, b, s.p, s.o.h + .35, tool === 'rifle' ? .7 : 1)) take(); }, step: () => { if (!s.o.night) return; const on = s.A.night > .5 && !s.has(); if (on !== m.visible) { m.visible = on; s.T.again(); } }, take };
  },
};

/* the place under the land that teaches the lantern: a floor long gone, and a lever that is only there in the light */
const PIT = { z0: -163, z1: -150, x: 12, path: [[-7, -149.4], [-7, -154], [5, -155.5], [5, -160], [-3, -160.5], [-3, -163.6]], back: [-7, -147.5] };
const nearPath = (x, z) => Math.min(...PIT.path.slice(1).map(([bx, bz], i) => { const [ax, az] = PIT.path[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); }));
KINDS.pit = s => {
  const L = s.S.T.lamp, mid = (PIT.z0 + PIT.z1) / 2, d = PIT.z1 - PIT.z0, cells = [], boards = [];
  const hole = s.mesh([box(PIT.x * 2, .02, d, 0, 0, 0, '#020203', 0)], V(0, 0, mid), 0, .06); hole.layers.disable(1);
  for (const z of [PIT.z0, PIT.z1]) for (let x = -PIT.x + .4; x < PIT.x; x += .9) { if (nearPath(x, z) < 1.5) continue; s.still([box(.7 + Math.sin(x * 7) * .2, .18 + Math.abs(Math.sin(x * 3)) * .14, .55, 0, .09, 0, '#4a423a', 0, Math.sin(x * 5) * .4)], V(x, 0, z)); }
  for (let x = -PIT.x + .5; x < PIT.x; x++) for (let z = PIT.z0 + .5; z < PIT.z1; z++) cells.push({ x, z, o: s.solid(V(x, 0, z), { hw: .5, hd: .5, c: 1, s: 0, top: 3 }), way: nearPath(x, z) < 1.5 });
  PIT.path.slice(1).forEach(([bx, bz], i) => { const [ax, az] = PIT.path[i], l = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), n = Math.ceil(l / .5); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; boards.push([new THREE.BoxGeometry(2.3, .1, .44).rotateY(ry).translate(x, .1 + (k % 3) * .006, z), k % 2 ? '#8a7a66' : '#76685a']); } for (const side of [-1.2, 1.2]) for (let k = 0; k <= l; k += 1.5) { const x = ax + (bx - ax) * k / l + Math.cos(ry) * side, z = az + (bz - az) * k / l - Math.sin(ry) * side; if (nearPath(x, z) < 1.05) continue; boards.push([new THREE.BoxGeometry(.14, 1.0, .14).translate(x, .5, z), '#6a5c4c']); } });
  const bridge = L.make(boards); s.group.add(bridge);
  return { cells, step: () => {
    for (const c of cells) c.o.off = c.way && L.lit(c.x, c.z);
    const p = s.g.player.pos; if (p.z > PIT.z0 + .2 && p.z < PIT.z1 - .2 && !(nearPath(p.x, p.z) < 1.6 && L.lit(p.x, p.z))) { p.set(PIT.back[0], 0, PIT.back[1]); s.g.audio.boom(.5); s.g.shake(.25); s.g.hud.dark(true); s.T.later(.25, () => s.g.hud.dark(false)); }
  } };
};
KINDS.ghostlever = s => {
  const L = s.S.T.lamp, stick = L.make([[new THREE.BoxGeometry(.1, 1.1, .1).translate(0, .55, 0), '#6a5a48'], [new THREE.SphereGeometry(.13, 8, 6).translate(0, 1.15, 0), '#b09a68']]), foot = L.make([[new THREE.BoxGeometry(.8, .5, .8).translate(0, .25, 0), '#7a7468']]);
  stick.position.set(s.p.x, .5, s.p.z); foot.position.set(s.p.x, 0, s.p.z); s.group.add(stick, foot); s.still([box(.9, .12, .9, 0, .06, 0, '#4a423a', 0, .3), box(.3, .2, .22, .5, .1, .3, '#3c342e', 0, 1.1)]);
  let pulled = false; const lit = () => L.lit(s.p.x, s.p.z);
  return { pull: () => { if (!lit()) return false; pulled = true; s.g.audio.noise(.5, .4, 200, 90, { Q: 2 }); return true; }, add: add => { if (s.has() || pulled) return; add(s.p, () => lit() ? 'Puxar' : 'Examinar', () => lit() ? s.k.pull() : s.look('Um toco de ferro no chão, partido rente.')(), { r: 2 }); },
    step: dt => {
      if (pulled && !lit()) { pulled = false; s.g.audio.noise(.4, .35, 160, 80, { Q: 2 }); }
      stick.rotation.z = damp(stick.rotation.z, pulled ? .9 : -.5, 8, dt); s.S.live[s.id] = pulled;
      if (pulled && s.g.player.pos.z < s.o.gate - 1.2) s.set(); /* once through, it stays open */
    } };
};
export class Secrets {
  constructor(task) {
    this.live = {}; this.T = task; this.g = task.g; this.A = task.A; this.wire = []; this.t = 0; this.torch = 0; this.n = 0; this.zones = {}; this.by = {};
    this.make('land', [...SITES, ...ENTRIES], { group: this.A.landG, floor: ground, fires });
  }
  make(id, sites, Z) {
    const zone = { id, ...Z, list: null }; zone.list = sites.map((d, i) => { const s = new Spot(this, d, i, zone); s.o = { give: ['cache', 'crow', 'salt', 'dig', 'cairn', 'jar', 'pebble', 'mouth', 'tomb', 'prize', 'pit', 'ghostlever'].includes(s.kind) ? undefined : LOOT[this.n++ % LOOT.length], ...s.o }; s.k = KINDS[s.kind](s); s.done(); s.group.visible = false; this.by[s.id] = s; return s; });
    return this.zones[id] = zone;
  }
  /** a place under the land is filled the first time it is gone into; its doors stand as they were left */
  enter(id) {
    const Z = this.A.need(id), D = DUNGEONS[id]; if (!this.zones[id]) this.make(id, D.sites, { group: Z.group, floor: () => 0, fires: Z.fires });
    this.live = {}; if (id === 'd_cata' && this.has('c_prize') && !this.T.S.items.includes('lampiao')) this.T.give({ item: 'lampiao' }); if (id === 'd_well' && this.has('p_prize') && !this.T.S.items.includes('botas')) this.T.give({ item: 'botas' }); /* chests opened before these were in them */
    for (const d of Z.doors) { d.k = d.needs.every(n => this.has(n)) ? 1 : 0; this.door(d, 0); }
  }
  door(d, dt) {
    const got = n => this.has(n) || !!this.live[n], open = d.needs.every(got); d.lamps.forEach((l, i) => { l.visible = got(d.needs[i]); }); d.bar.off = open; d.k = dt ? damp(d.k, open ? 1 : 0, open ? 2.2 : 9, dt) : open ? 1 : 0;
    if (d.vault) { d.m.position.x = 3.7 + d.k * 8.6; d.m.rotation.z = -d.k * 2.2; } else d.m.position.y = -d.k * (this.A.zone.roofH + .1);
  }
  get here() { return this.zones[this.A.zone.id]; }
  get list() { return this.zones.land.list; }
  get F() { return this.T.S.flags; }
  has(k) { return !!this.F['x_' + k]; }
  set(k) { this.F['x_' + k] = 1; save(); }
  dispose() { this.unwire(); for (const Z of Object.values(this.zones)) for (const s of Z.list) { Z.group.remove(s.group); s.group.traverse(o => o.geometry?.dispose()); for (const w of s.walls) w.off = true; for (const f of s.flames) Z.fires.splice(Z.fires.indexOf(f), 1); } this.zones = {}; }
  /** the camera of a scene is not let through the walls of a place under the land */
  keep(p) { this.A.zone.keep?.(p); return p; }

  add(add) {
    for (const s of this.here?.list || []) { s.k.add?.(add); if (s.box && !s.k.keep && !s.k.night && s.has() && !s.has('c')) add(s.box.p, 'Abrir o baú', () => s.open(), { r: 2 }); }
    if (this.A.zone.id !== 'land') return;
    /* the two ways down that need nothing built: the well of the farm, the lift of the castle is in task.js */
    const P = PLACE.farm, q = V(P.x + 9, 0, P.z - 1.4), rope = () => ['mikhail', 'thomas'].includes(this.g.player.id);
    add(q, () => rope() ? 'Descer pela corda' : 'Examinar', () => rope() ? this.T.enter('d_well') : this.T.say('', 'O poço está seco e é fundo. Sem corda não se desce.', 3.6), { r: 2.2 });
  }
  // ---- the copper wire: up to three stakes, joined in the order they were driven ----
  /** is there a clear run for the wire between two places? */
  clear(a, b) { const A = this.A, n = Math.ceil(a.distanceTo(b) / .35); for (let i = 1; i < n; i++) { const x = lerp(a.x, b.x, i / n), z = lerp(a.z, b.z, i / n); if (A.tr.inside(x, z, A.zone.height(x, z) + .5, .1) || A.zone.inside && !A.zone.inside(x, z)) return false; } return true; }
  stake(at) {
    const g = this.g, T = this.T, A = this.A, p = V(at.x, 0, at.z), W = this.wire;
    if (W.some(q => q.p.distanceTo(p) < 1.2)) { this.unwire(); g.audio.noise(.25, .35, 2400, 600, { Q: 3 }); return T.tell('Estacas recolhidas', '#e0a070'); }
    if (W.length >= 3) return T.tell('Sem estacas. Recolha as que estão no chão', '#d9cfc4');
    const last = W.at(-1); if (last && last.p.distanceTo(p) > 16) return T.tell('O fio não chega até aqui', '#d9cfc4'); if (last && !this.clear(last.p, p)) return T.tell('O fio não atravessa a parede', '#d9cfc4');
    const Z = this.here; this.wireZone = A.zone.id; const y = Z.floor(p.x, p.z), put = (list, m4) => { const m = new THREE.Mesh(mergeGeometries(list), A.mat); if (m4) m.applyMatrix4(m4); m.layers.enable(1); Z.group.add(m); return m; };
    const parts = [put([cyl(.06, .03, .6, 0, 0, 0, IRON, 4, 6), cyl(.11, .11, .05, 0, .6, 0, '#9a5a30', 4, 10), cyl(.035, .035, .12, 0, .65, 0, IRON, 4, 6)], new THREE.Matrix4().makeTranslation(p.x, y, p.z))];
    if (last) parts.push(put([bar(V(last.p.x, Z.floor(last.p.x, last.p.z) + .66, last.p.z), V(p.x, y + .66, p.z), .022, .022, '#8a4a28', 4)]));
    W.push({ p, parts }); A.shadowDirty = true; g.audio.tone(520, 180, .14, .2, 'square'); g.audio.boom(.2); g.fx.dustRing(V(p.x, A.y(p.x, p.z), p.z), .8);
  }
  unwire() { for (const q of this.wire) for (const m of q.parts) { m.parent?.remove(m); m.geometry.dispose(); } this.wire.length = 0; }
  /** a charge at src runs down the wire, if a stake stands near enough: gives back the places it reached, and whatever answers to a charge there does */
  current(src) {
    const W = this.wire, g = this.g, A = this.A; if (!W.some(q => Math.hypot(q.p.x - src.x, q.p.z - src.z) < 2.6)) return null;
    const top = p => V(p.x, A.y(p.x, p.z) + .7, p.z); for (let i = 1; i < W.length; i++) g.fx.bolt(top(W[i - 1].p), top(W[i].p), '#8fd0ff', .07, .7, 1.2); for (const q of W) { g.fx.sparks(top(q.p), '#8fd0ff', 12, 5); lights.flash(top(q.p), '#8fd0ff', 6, .5, 1); }
    if (!this.running) { this.running = 1; for (const q of W) if (Math.hypot(q.p.x - src.x, q.p.z - src.z) >= 2.6) this.touch('raio', q.p, q.p); this.running = 0; } return W.map(q => q.p);
  }
  chime() { const A = this.g.audio; [[523, 0], [659, .12], [784, .24], [1046, .42]].forEach(([f, at]) => A.tone(f, f, .5, .12, 'triangle', { at, wet: .7 })); }
  /** what opened: the chime, and the camera on it for a moment */
  solve(p) {
    const T = this.T, g = this.g; this.chime(); T.again(); const P = g.player.pos, d = V(P.x - p.x, 0, P.z - p.z); if (d.lengthSq() < 1) d.set(0, 0, 1); d.normalize(); const side = V(-d.z, 0, d.x);
    if (T.battle || g.cine) return; T.shot(2.2, t => { const y = this.A.y(p.x, p.z); return { pos: this.keep(V(p.x, y + 3.6, p.z).addScaledVector(d, 8.5 - t * .8).addScaledVector(side, 1.8)), look: V(p.x, y + 1.2, p.z), fov: 50, kp: t < .1 ? 300 : 7 }; });
  }
  gain(o = {}) {
    const T = this.T, F = this.F; this.chime();
    if (o.tool) { F['x_' + o.tool] = 1; T.card(o.name, 'Achado'); T.say('', o.text, 3.4); }
    if (o.piece) { F.x_pieces = (F.x_pieces || 0) + 1; const n = F.x_pieces % PIECES; T.news('Pedaço de semente'); if (n) T.tell(`Pedaço de semente: ${n} de ${PIECES}`); else T.give({ seed: 1 }); }
    if (o.item && !T.S.items.includes(o.item)) T.card(ITEMS[o.item].name, 'Achado');
    T.give({ mats: o.mats, souls: o.souls, pts: o.pts, seed: o.seed, note: o.note, item: o.item }); save();
  }
  crow(s) {
    const F = this.F, g = this.g; F.x_crows = (F.x_crows || 0) + 1; g.audio.tone(1200, 700, .25, .2, 'square', { wet: .6 }); g.fx.sparks(V(s.p.x, s.y() + s.o.h + .3, s.p.z), '#ffb27a', 22, 8); this.T.news('Corvo de ferro'); this.T.tell(`Corvos de ferro: ${F.x_crows} de ${CROWS}`); if (TITHE[F.x_crows]) this.gain(TITHE[F.x_crows]); save(); this.T.again();
  }
  /** a tool went by, from a to b */
  touch(tool, a, b) {
    let stop = false; for (const s of this.here?.list || []) if (s.group.visible && s.k.touch && Math.hypot(s.p.x - a.x, s.p.z - a.z) < 60) stop = s.k.touch(tool, a, b) || stop; return stop;
  }
  step(dt) {
    const g = this.g, A = this.A, Z = this.here; if (this.wire.length && this.wireZone !== A.zone.id) this.unwire(); if (!Z) return; this.t += dt; const p = g.player.pos, land = Z.id === 'land';
    /* the brass eyelid: a low chink while an iron crow is near and still there */
    if ((this.chink -= dt) <= 0 || !(this.chink > -1)) { this.chink = 2.4; if (carries('palpebra') && Z.list.some(s => s.kind === 'crow' && !s.has() && (!s.o.night || A.night > .5) && Math.hypot(s.p.x - p.x, s.p.z - p.z) < 30)) g.audio.tone(2100, 2000, .14, .035, 'sine', { wet: .8 }); }
    for (const s of Z.list) {
      const near = !land || Math.hypot(s.p.x - p.x, s.p.z - p.z) < 130; if (near !== s.group.visible) { s.group.visible = near; A.shadowDirty = true; } if (!near) continue;
      s.k.step?.(dt); const C = s.box; if (C?.opening) { C.lid.rotation.x = damp(C.lid.rotation.x, -1.9, 7, dt); if (C.lid.rotation.x < -1.88) C.opening = 0; }
    }
    if (!land) for (const d of A.zone.doors) {
      if (!d.bar.off && d.needs.every(n => this.has(n) || this.live[n])) { g.audio.noise(2, .6, 110, 60, { Q: 2, wet: .5 }); g.audio.boom(.5); g.shake(.35); const q = V(d.x, 0, d.z); if (!d.quiet) this.T.later(2.4, () => { if (this.A.zone.id === Z.id) this.solve(q); }); }
      this.door(d, dt);
    }
    if (this.torch > 0) { this.torch -= dt; if (land && A.rainK > .35) this.torch = 0; const h = g.player.rig.world('haL'); if (Math.random() < .5) g.fx.sparks(h, '#ff9a3a', 2, 1.5, { life: .3 }); if (this.torch <= 0) { this.torchOf?.(); this.T.again(); } }
  }
}
/** what the pack shows of all this */
export const found = F => [`Corvos de ferro ${F.x_crows || 0}/${CROWS}`, `Pedaços de semente ${(F.x_pieces || 0) % PIECES}/${PIECES}`, `Segredos abertos ${SITES.filter(s => s[0] !== 'crow' && F['x_' + s[1]]).length}/${SITES.filter(s => s[0] !== 'crow').length}`, `Masmorras vencidas ${Object.values(DUNGEONS).filter(D => F['x_' + D.sites.find(s => s[0] === 'prize')[1] + 'c']).length}/${Object.keys(DUNGEONS).length}`, ...(F.x_pa ? ['Pá de coveiro'] : []), ...(F.x_archote ? ['Archote'] : [])];
