// Ato II, capítulo 2.1, "Vila Fantasma e Serraria". As entradas de BOSSES (bosses.js pega SERRARIA) e as duas tarefas:
//   Vila      a vila fantasma: mortos-vivos em três levas pelas quatro ruas, com Akashi e Kamui segurando a linha
//   Serragem  a serraria: o Renegado das Sombras. Ele some e volta às costas; na sombra o golpe atravessa a fumaça, na luz das frestas
//             a fumaça queima e a nuca fica exposta. Na segunda fase as três serras voltam a girar
// Cada uma é um Game.shift(): perder na serraria retoma na serraria.
import { V, clamp, rand, pick, wrap, turnTo, yawDir } from '../../core/math.js'; import { clip, NEUTRAL } from '../../anim/pose.js'; import { K } from '../../anim/forms.js';
import { L2A_POSES } from '../../anim/l2aPoses.js'; import { bossClips } from '../../anim/bossClips.js'; import { clawClips, CS_ } from '../../anim/clawClips.js';
import { dressL2a } from '../../characters/l2a/index.js'; import { Squad } from '../squad.js'; import { Actor } from '../ato1/vale.js'; import { PAL, lights } from '../../vfx/vfx.js';

Object.assign(PAL, {
  serraria: { a: '#a9b4a0', b: '#1c221a', hot: '#eef2e4', style: 2 }, mortoa: { a: '#a9b4a0', b: '#1c221a', hot: '#eef2e4', style: 2 }, mortob: { a: '#a9b4a0', b: '#1c221a', hot: '#eef2e4', style: 2 },
  renegado: { a: '#8c7ab8', b: '#0d0816', hot: '#dfe8ff', style: 2 },
});
const arc = (r = 2.6, a = 70) => ({ type: 'arc', r, a }), hit = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 };

// ================================================================================================================ os mortos-vivos
const DEAD = L2A_POSES.dead;
const hands = { hang: 0, two: 0, Rp: [-.9, -.3, -.3], Lp: [.9, -.3, -.3], Rg: [-.2, .2, 1], Lg: [.2, .2, 1], fR: .35, fL: .35 };
const dc = k => clip(DEAD, k, { blend: .14 });
const deadClips = {
  /** o braço vem de longe, devagar, e desaba */
  swipe: dc([K(0, {}), K(.55, { ...hands, R: [-.6, 1.62, -.1], L: [.3, 1.0, .3], s: [2, -30, -8], h: [0, .9, -.06] }), K(.92, { s: [0, -32, -8] }), K(1.04, { R: [.18, .9, .7], s: [28, 28, 6], h: [0, .80, .2] }, 'snap'), K(1.5, {}), K(2.1, DEAD)]),
  /** as duas mãos estendidas, e o corpo cai para a frente atrás delas */
  lurch: dc([K(0, {}), K(.60, { ...hands, R: [-.22, 1.32, .5], L: [.22, 1.28, .52], s: [-6, 0, 0], hd: [-18, 0, 0], h: [0, .9, -.1] }), K(1.05, {}), K(1.2, { R: [-.16, 1.02, .82], L: [.16, 1.0, .84], s: [34, 0, 0], hd: [-6, 0, 0], h: [0, .72, .3] }, 'snap'), K(1.75, {}), K(2.4, DEAD)]),
};
const DEAD_ATTACKS = {
  swipe: { hits: [hit(1.04, 8, { ...fin, s: arc(2.4, 70) })], moves: [[.55, 1.04, 1.5, 6]], range: [0, 9], w: [3] },
  lurch: { hits: [{ t: 1.2, kind: 'r', dmg: 11, hand: 'R', s: arc(2.3, 45), heavy: 1 }], moves: [[.85, 1.2, 1.2, 8]], range: [0, 9], w: [2] },
};
const DEAD_CLIPS = { ...bossClips, ...deadClips };
const DEAD_MOVES = [{ id: 'swipe', from: 2.2, w: 3 }, { id: 'lurch', from: 2.8, w: 2 }];
/** mãos nuas: nem lâmina nem raio */
const BARE = {
  handPos(h, o = V()) { return this.rig.world(h.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(h) { const g = this.g; g.fx.arc(this.pal, this.pos.clone().setY(1.15), this.yaw, rand(-.6, .6), 1.4, .14, pick([-1, 1])); g.audio.swing(0); },
};
/** quem vem em cada leva, e por quais das quatro ruas */
export const WAVES = [
  { list: ['serraria', 'mortoa', 'serraria', 'mortob'], doors: [2, 3] },
  { list: ['mortob', 'serraria', 'mortoa', 'serraria', 'mortoa'], doors: [0, 1, 3] },
  { list: ['mortoa', 'mortob', 'serraria', 'mortob', 'mortoa', 'serraria'], doors: [0, 1, 2, 3] },
];
const POOL = { serraria: 2, mortoa: 2, mortob: 2 }, LIMIT = 3;
class Dead extends Squad {
  of(kind) { return this.all.find(B => B.id === kind && B.out && !B.loose); }
  bring(kind, from, to) { const B = this.of(kind); if (!B) return null; B.enlist(this, from, Math.atan2(to.x - from.x, to.z - from.z)); B.fig.u.uDissolve.value = 0; B.goal = to.clone(); B.st = 'enter'; B.t = 0; return B; }
  drill(dt) {
    if (this.token || this.g.over || this.g.cine || (this.rest -= dt * (['charge', 'aim', 'cast', 'beam'].includes(this.g.player.st) ? 2.5 : 1)) > 0) return; const L = this.live.filter(B => B.st === 'idle' && B.t > .3); if (!L.length) return;
    const P = this.g.player.pos, B = L.reduce((a, b) => b.pos.distanceTo(P) + (b === this.last ? 2 : 0) < a.pos.distanceTo(P) + (a === this.last ? 2 : 0) ? b : a), m = pick(DEAD_MOVES.flatMap(q => Array(q.w).fill(q))); this.token = this.last = B; B.next = { id: m.id, from: m.from }; B.t = Math.min(B.t, .5);
  }
}
const SERRAGEM = () => ({ boss: 'renegado', arena: 'serraria', task: Serragem, retry: 'Tentar de novo a partir da serraria' });
/** um companheiro fica junto do ponto dele e corta quem chega perto. Ajuda, não decide a luta */
function ally(a, dt, foes) {
  const g = a.g; a.cool -= dt; let B = null, d = 7; for (const f of foes) { const q = f.pos.distanceTo(a.pos); if (q < d && f.pos.distanceTo(a.post) < 7.5) { d = q; B = f; } }
  if (a.st === 'cut') { a.vel.set(0, 0, 0); a.t += dt; if (!a.hit && a.t > .27) { a.hit = 1; const f = a.foe; if (f && !f.dead && !f.doomed && a.pos.distanceTo(f.pos) < 2.9) { f.damage(14, 2, {}); if (!f.doomed) f.react('light', f.pos.clone().sub(a.pos).setY(0).normalize(), { push: 1.4 }); } } if (a.t > .75) { a.st = 'move'; a.cool = rand(2.4, 4); a.an.stop(.2); } return; }
  if (B && !g.cine) { a.face(B.pos, dt, 9); if (d > 2) a.walk(B.pos.clone().addScaledVector(a.pos.clone().sub(B.pos).setY(0).normalize(), 1.7), dt, 4); else { a.vel.set(0, 0, 0); if (a.cool < 0 && B.hittable) { a.st = 'cut'; a.t = 0; a.hit = 0; a.foe = B; a.play('l' + (1 + (Math.random() * 3 | 0))); g.audio.swing(0); } } }
  else a.walk(a.post, dt, 3);
}
export class Vila {
  constructor(g, leg) { this.g = g; this.leg = leg?.wave !== undefined ? leg : null; this.wave = this.leg?.wave || 0; this.label = 'Mortos-vivos'; this.k = 0; this.state = 'held'; this.text = ''; this.built = false; this.allies = []; this.et = 0; this.done = {}; }
  get idle() { return true; } get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; } get staged() { return this.g.over === 'exit'; }
  get total() { return WAVES.reduce((a, w) => a + w.list.length, 0); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor;
    if (!lead.pool) { lead.pool = [lead]; for (const [id, n] of Object.entries(POOL)) for (let i = lead.pool.filter(B => B.id === id).length; i < n; i++) { const f = g.figs[id]; lead.pool.push(new Boss(g, new f.constructor(f.D), id)); } }
    this.sq = new Dead(g, lead.pool.length, { down: B => this.down(B) });
    for (const B of this.sq.all) Object.defineProperties(B, Object.fromEntries(Object.entries(BARE).map(([k, value]) => [k, { value, configurable: true }])));
    this.allies = [['akashi', -5.2, 1.2], ['kamui', 5.2, 1.2]].map(([id, x, z]) => { const a = new Actor(g, id, V(x, 0, z), Math.PI); a.guard(); a.post = V(x, 0, z); return a; });
    this.queue = [...WAVES[this.wave].list]; this.killed = WAVES.slice(0, this.wave).reduce((a, w) => a + w.list.length, 0); this.gap = .4; this.rest = 0; this.door = 0;
    g.cine = false; g.hud.cine(false); this.announce(); this.tell(); while (this.sq.live.length < 2 && this.queue.length) this.spawn(.55);
  }
  announce() { this.g.hud.phaseCard(this.wave ? `Leva ${this.wave + 1} de ${WAVES.length}` : 'A vila fantasma', this.wave === WAVES.length - 1 ? 'Os últimos mortos' : 'Os mortos estão de pé'); this.g.audio.bell(); }
  tell() { this.k = this.killed / this.total; this.text = `Leva ${this.wave + 1} de ${WAVES.length}`; }
  /** near: quanto do caminho entre a praça e o fim da rua ele já andou quando aparece */
  spawn(near = 1) {
    const g = this.g, A = g.arena, kind = this.queue[0]; if (!this.sq.of(kind)) return; const doors = WAVES[this.wave].doors, E = A.entradas[doors[this.door++ % doors.length]], from = E.entrada.clone().lerp(E.origem, near); from.x += rand(-.8, .8); from.z += rand(-.8, .8);
    this.sq.bring(kind, from, E.entrada.clone().multiplyScalar(.7)); g.fx.puff(from.clone().setY(.5), '#8a8c84', 6, 1.2, 1.4, .4); g.audio.tone(95, 60, .9, .1, 'sawtooth', { a: .2, wet: .7 }); this.queue.shift();
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); }
    S.step(dt); const e = document.querySelector('#bn'); if (e && e.textContent !== 'Mortos-vivos') e.textContent = 'Mortos-vivos'; if (g.over || g.cine) return; S.drill(dt);
    const foes = S.live.filter(B => B.st !== 'enter'); for (const a of this.allies) ally(a, dt, foes);
    if (this.queue.length && S.live.length < LIMIT && (this.gap -= dt) < 0) { this.gap = 1.3; this.spawn(); }
    if (!this.queue.length && !S.live.length && S.all.every(B => B.dead || B.out)) { if (this.wave === WAVES.length - 1) { if ((this.rest += dt) > .8) this.clear(); } else if ((this.rest += dt) > 1.8) this.next_(); }
  }
  next_() {
    const g = this.g, P = g.player; this.wave++; this.rest = 0; this.gap = 1.2; this.door = 0; this.queue = [...WAVES[this.wave].list]; P.hp = P.hpGhost = Math.min(P.maxHp, P.hp + P.maxHp * .2);
    g.mark = { boss: 'serraria', arena: 'vilaFantasma', task: Vila, wave: this.wave, bout: g.bout, retry: `Tentar de novo a partir da leva ${this.wave + 1}` }; this.announce(); this.tell(); g.audio.sting('phase');
  }
  down(B) { this.killed++; this.gap = Math.max(this.gap, .8); this.tell(); this.g.fx.puff(B.pos.clone().setY(1), '#6e685c', 14, 1.2, 1.6, .8); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  clear() { const g = this.g; if (g.over) return; this.k = 1; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); }
  frame(dt) {
    const g = this.g; this.et += dt; this.once('a', .6, () => g.hud.talk('', 'A rua fica quieta outra vez.')); this.once('b', 3.6, () => g.hud.talk('', 'No fim da vila, o grupo entra na serraria parada.')); this.once('dark', 6.2, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 7;
  }
  cam() { const P = this.g.player.pos; return { pos: V(P.x * .5 + 4, 2.4 + clamp(this.et / 6) * 1.4, P.z * .5 + 8), look: V(0, 1.6, -12), fov: 50, kp: 2 }; }
  next() { return { ...SERRAGEM(), walked: 1 }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); for (const a of this.allies) a.draw(dt); }
  dispose() { this.g.hud.talk(); if (!this.built) return; this.sq.dispose(); for (const a of this.allies) a.dispose(); this.allies = []; this.built = false; this.g.hud.cine(false); this.g.hud.dark(false); }
}

// ================================================================================================================ o Renegado
const SHADE = L2A_POSES.shade;
const crouch = { h: [0, .50, -.10], hr: [24, 0, 0], s: [36, 0, 0], hd: [-30, 0, 0], R: [-.44, .30, .50], L: [.44, .30, .50] };
const RC = { ...clawClips,
  intro: clip(CS_, [K(0, { h: [0, .80, -.04], s: [14, 0, 0], hd: [10, 0, 0] }), K(1.0, {}), K(1.6, CS_)], { blend: .1 }),
  /** abaixa, some, volta já com a garra armada e rasga */
  sombra: clip(CS_, [K(0, {}), K(.44, crouch), K(1.55, {}), K(1.9, { h: [0, .84, -.08], hr: [4, -44, 0], s: [8, -30, -6], hd: [-12, 40, 0], R: [-.90, 1.62, -.20], L: [.50, .84, .52] }), K(2.2, {}), K(2.32, { h: [0, .68, .22], hr: [20, 10, 0], s: [28, 18, 0], hd: [-30, -8, 0], R: [-.10, .92, 1.06], L: [.66, .94, .06] }, 'snap'), K(2.9, {}), K(3.4, CS_)], { blend: .1 }),
  /** a luz queima a fumaça: ele se dobra, a cabeça cai para a frente e a nuca aparece */
  scorch: clip(CS_, [K(0, { h: [0, .80, -.12], s: [-14, -12, 0], hd: [-24, 0, 0], R: [-.9, 1.3, .1], L: [.9, 1.3, .1] }), K(.35, { h: [0, .60, .02], hr: [34, 0, 0], s: [46, 6, 0], hd: [30, 0, 0], R: [-.30, 1.30, .46], L: [.30, 1.22, .48] }, 'snap'), K(1.3, { hd: [34, -8, 0], s: [50, -4, 0] }), K(2.0, { hd: [30, 6, 0] }), K(2.6, CS_)], { blend: .06 }),
};
const behind = (B, g) => {
  const P = g.player, p = P.pos.clone().addScaledVector(yawDir(P.yaw), -2.3).setY(0); g.arena.clampIn?.(p, .8);
  if (p.distanceTo(P.pos) < 1.5) p.copy(P.pos).addScaledVector(yawDir(P.yaw), 2.3); g.arena.clampIn?.(p, .8); /* encostado na parede: só há a frente */
  B.pos.copy(p); B.yaw = B.toPlayer(); B.vel.set(0, 0, 0); g.fx.puff(p.clone().setY(1), '#14101e', 10, 1.2, 1.6, .7); g.audio.noise(.35, .16, 500, 140, { Q: 1 });
};
const gone = (B, g) => { g.fx.puff(B.pos.clone().setY(1), '#14101e', 14, 1.3, 1.8, .8); g.audio.vanish(); };
const RENEGADE_ATTACKS = {
  rake: { hits: [hit(.74, 11, { s: arc(3.0, 70) }), hit(1.28, 14, { ...fin, hand: 'L', s: arc(3.0, 80) })], moves: [[.40, .74, 1.6, 9], [.95, 1.28, 1.6, 8]], range: [0, 9], w: [3, 2.4] },
  frenzy: { hits: [hit(.66, 8, { s: arc(2.9, 70) }), hit(1.08, 8, { hand: 'L', s: arc(2.9, 70) }), hit(1.50, 9, { s: arc(2.9, 70) }), hit(2.20, 17, { ...fin, s: arc(3.2, 70) })], moves: [[.36, .66, 1.6, 8], [.85, 1.08, 1.6, 7], [1.3, 1.5, 1.6, 7], [1.9, 2.2, 1.6, 10]], range: [0, 8], w: [1, 2.4] },
  clutch: { hits: [{ t: 1.10, kind: 'r', dmg: 18, hand: 'R', s: arc(2.8, 50), heavy: 1 }], moves: [[.80, 1.10, 1.3, 11]], range: [0, 10], w: [1.4, 1.6] },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 17, s: { type: 'circle', r: 2.4 }, heavy: 1 }], leap: [.60, 1.12], range: [3.5, 30], w: [2, 2] },
  sombra: { hits: [hit(2.32, 16, { ...fin, s: arc(3.0, 80) })], cues: [[.44, gone], [1.55, behind]], inv: [.44, 1.75], moves: [[2.1, 2.32, 1.5, 9]], range: [0, 30], w: [2.2, 3] },
};
const OUT = new Set(['broken', 'exec', 'execDown', 'kneel', 'phase', 'dying', 'yield', 'scorch', 'blown', 'air', 'down', 'wall', 'held']), BURN = 2.3, AGAIN = 8;
/** o que passa por cima de Boss: na sombra o golpe atravessa a fumaça */
const RENEGADE = { damage(d, post, o = {}) { const T = this.g.task; if (T?.nape && this.hittable) [d, post] = T.nape(this, d, post); Object.getPrototypeOf(this).damage.call(this, d, post, o); } };

export class Serragem {
  constructor(g) { this.g = g; this.t = 0; this.done = {}; this.entering_ = true; this.built = false; this.cool = 1.5; this.saw = 0; this.hum = 0; this.faded = false; }
  get idle() { return true; } get entering() { return this.entering_; } get staged() { return this.entering_; }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() { const g = this.g; this.built = true; this.B = g.boss; this.extra = dressL2a('renegado', this.B.fig, g.scene); this.smoke = this.extra.list[0]; }
  resume() { this.entering_ = false; this.g.cine = false; }
  lit(B = this.g.boss) { return !!this.g.arena.naLuz?.(B.pos); }
  /** quanto do golpe chega: na luz a fumaça queima e a nuca fica à mostra */
  nape(B, d, post) {
    const g = this.g; if (B.st === 'exec') return [d, post]; const from = g.player.pos, back = Math.abs(wrap(Math.atan2(from.x - B.pos.x, from.z - B.pos.z) - B.yaw)) > 2.1, lit = this.lit(B);
    if (B.st === 'scorch' || lit && back) { const p = B.rig.world('neck'); g.fx.sparks(p, '#eef2ff', 10, 7); g.fx.star(p, '#dfe8ff', 1.3, .1); return [d * 1.9, post * 1.5]; }
    if (lit || B.st === 'broken') return [d, post];
    g.fx.puff(B.rig.world('chest'), '#14101e', 2, .6, 1.2, .5); return [d * .4, post * .5];
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B, P = g.player; this.t += dt; const u = B.fig.u.uDissolve;
    if (this.entering_) {
      this.once('set', 0, () => { P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.seize('scene', 'intro'); B.pos.set(.4, 0, -6.4); B.yaw = 0; u.value = 1; this.smoke.k = 0; g.cine = true; g.hud.cine(true); g.audio.music(-1); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
      this.once('a', .4, () => g.hud.talk('', 'Serras paradas, pilhas de madeira e frestas de luz no telhado.'));
      this.once('come', 3.2, () => { g.hud.talk(); g.audio.roar(); g.shake(.2); g.fx.puff(B.pos.clone().setY(1), '#14101e', 18, 1.6, 2.2, .6); });
      this.once('b', 4.6, () => g.hud.talk('', 'Uma sombra se junta no fundo do galpão: o Renegado das Sombras.'));
      this.once('go', 7.4, () => this.go());
      if (this.t > 3.2) { u.value = clamp(1 - (this.t - 3.2) / 1.2); this.smoke.k = 1 - u.value; } return;
    }
    // some e volta: a figura e a fumaça
    const hid = B.st === 'attack' && B.aid === 'sombra' && B.at > .2 ? clamp(Math.min((B.at - .2) / .3, (1.9 - B.at) / .25)) : 0;
    if (hid > 0) { u.value = hid; this.faded = true; } else if (this.faded) { u.value = 0; this.faded = false; }
    if (B.dead || g.over) { this.smoke.k = Math.max(0, this.smoke.k - dt * .6); return; }
    const lit = this.lit() && hid < .5; this.smoke.k += ((hid > 0 ? 1 - hid : lit ? .18 : 1) - this.smoke.k) * Math.min(1, dt * 6);
    this.cool -= dt;
    if (lit && this.cool <= 0 && !OUT.has(B.st) && B.hittable) {
      this.cool = AGAIN; B.clearHaz(); B.atk = null; B.vel.set(0, 0, 0); B.airY = 0; B.set('scorch', 'scorch'); const p = B.rig.world('neck'); g.fx.puff(B.rig.world('chest'), '#2a2436', 16, 1.4, 2.6, 1.2); g.fx.sparks(p, '#fff0d0', 24, 8); lights.flash(p, '#fff0d0', 7, .5, 1.2); g.audio.noise(1.1, .3, 2400, 500, { Q: 2 }); g.hitstop(.07); g.hud.call('Nuca exposta', '#e8eeff', 1);
    }
    if (B.st === 'scorch' && B.t > BURN) { B.recover(.1); B.queue.unshift('sombra'); }
    this.serras(dt);
  }
  /** as serras girando cortam quem encosta nas bancadas, e também quem é arremessado nelas */
  serras(dt) {
    const g = this.g, A = g.arena, B = this.B, P = g.player; this.saw -= dt; if (!A.serrasLigadas) return;
    if ((this.hum -= dt) <= 0) { this.hum = .85; g.audio.noise(1.0, .06, 1700, 2300, { Q: 7, a: .2 }); }
    if (this.saw > 0) return; const near = F => A.lamina.find(s => Math.abs(F.pos.x - s.x) < 1.42 && Math.abs(F.pos.z - s.z) < 1.6 && !(F.alt > .6));
    const bite = s => { const q = V(s.x, 1.05, s.z); g.fx.sparks(q, '#ffd9a0', 34, 12); g.audio.noise(.5, .4, 4200, 1400, { Q: 4 }); g.shake(.25); this.saw = 1.1; };
    const s = near(P); if (s) { const r = P.receive({ kind: 'r', dmg: 13, heavy: 1, src: V(s.x, 0, s.z) }); if (r === 'hit') return bite(s); }
    const e = (B.st === 'blown' || B.st === 'down') && near(B); if (e) { bite(e); B.damage(90, 4, { quiet: 1 }); }
  }
  go() {
    const g = this.g, B = this.B, P = g.player; this.entering_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.fig.u.uDissolve.value = 0; this.smoke.k = 1; P.hp = P.hpGhost = P.maxHp; B.inv = false; B.gone = false; B.set('idle'); B.an.stop(.3); B.wait = .9; B.queue = [...B.C.opener[0]]; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]);
  }
  hit() { }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.extra.step(dt, this.g.cam); }
  cam() { const B = this.B, P = this.g.player; if (!B) return null; const k = clamp((this.t - 3) / 3.5); return { pos: V(2.6 - k * 1.4, 2.1 - k * .4, 6.8 - k * 6.4), look: V(B.pos.x, 1.5, B.pos.z), fov: 50 - k * 6, kp: this.t < .1 ? 300 : 3 }; }
  dispose() { this.g.hud.talk(); if (!this.built) return; this.extra.dispose(); this.B.fig.u.uDissolve.value = 0; this.built = false; this.g.hud.cine(false); }
}

// ================================================================================================================ as entradas
const morto = (name, fig) => ({
  battle: 1, part: 1, cold: 1, name, fig, vs: '#1c221c', spared: 1, attacks: DEAD_ATTACKS, clips: DEAD_CLIPS, stance: DEAD, style: { freq: .95, stride: .3, lean: 12 }, rush: 'lurch', tune: { phaseHp: [210], block: .12, beside: .7, parried: 36, postureDecay: 9, rate: [1], gap: [[.6, 1.2]], brokenFor: 1 }, opener: [[]], special: 'lurch', fallback: 'swipe', aura: [0, 0, 0], warm: '#d8e0d0', eye: 1.6, arena: 'vilaFantasma',
  title: 'A vila fantasma', phases: [['Os mortos estão de pé', 'A vila fantasma']], win: ['', ''], lose: ['A vila fica com vocês', ['Os mortos são lentos: apare a braçada para abrir a guarda. O bote para a frente não se apara, saia para o lado.', 'Não deixe que cerquem você: golpes pesados acertam quem está ao lado.']],
});
export const SERRARIA = {
  serraria: { ...morto('Mortos-Vivos', 'morto'), task: Vila, then: ['mortoa', 'mortob', 'renegado', 'akashi', 'kamui'], legs: ['serraria'] },
  mortoa: morto('Morta-viva', 'mortoa'),
  mortob: morto('Morto-vivo', 'mortob'),
  renegado: {
    battle: 1, part: 1, name: 'Renegado das Sombras', own: RENEGADE, task: Serragem, attacks: RENEGADE_ATTACKS, clips: RC, stance: SHADE, style: { freq: 1.15, stride: .42, lean: 9 }, tune: { phaseHp: [3000, 3200], postureDecay: 5, strikePosture: .5, rate: [1, 1.1], gap: [[.6, 1.05], [.4, .8]], brokenFor: 3 },
    opener: [['rake', 'sombra'], ['sombra', 'frenzy']], special: 'frenzy', fallback: 'rake', counter: ['sombra', 'clutch', 'sombra'], aura: [.22, .10, .45], glow: .08, warm: '#c8d4ff', eye: 1.95, arena: 'serraria',
    title: 'O Renegado das Sombras', vs: '#1a1030', phases: [['Ele anda na sombra', 'O Renegado das Sombras'], ['As serras voltam a girar', 'Serras girando']], win: ['O Renegado se desfaz', 'A serraria volta ao silêncio.'], lose: ['A sombra fica com vocês', ['Na sombra o golpe atravessa a fumaça. Leve a luta para onde a luz entra pelas frestas: lá a nuca aparece.', 'Quando ele some, volta às suas costas. Ficar de costas para uma fresta faz com que ele apareça dentro da luz.', 'Com as serras girando, não encoste nas bancadas. Um arremesso joga o Renegado contra elas.']],
  },
};
