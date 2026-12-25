// Ato I, 1.2 (chapter `norte`), "Cidade do Norte". Entries of BOSSES (bosses.js takes NORTE) and the tasks that tie the legs:
//   Voo      the squad comes in on the two dragons over the city
//   Ruas     the four street gangs (a Squad): knocked out, never killed
//   Porta    the black iron door: seven knocks, then two
//   Cena     the short scenes between the fights (bar, raid, what is left of the Ômega, the Temple of the Air)
//   Treino   sparring with Barone in the hidden gym; whoever spends all his breath gets the Exaustão Física
//   Correntes  Dankiban: four chain tentacles that lash and seize; the lightning of the storm cuts them
//   Lua      the Lua Ômega: while the blue flames burn his wounds close and he does not fall; a broken guard puts them out
// Every leg is a plain Game.shift(): a lost fight is taken up again from itself.
import { V, clamp, rand, pick, turnTo, yawDir, smooth, lerp, TAU } from '../../core/math.js'; import { TUNE, HEROES } from '../tuning.js';
import { Squad } from '../squad.js'; import { struggle } from '../struggle.js'; import { Actor } from '../angel.js'; import { RULES } from '../arts.js';
import { ATTACKS } from '../attacks.js'; import { OMEGA_ATTACKS } from '../omega.js'; import { GUARD_ATTACKS } from '../square.js';
import { bossClips, BS } from '../../anim/bossClips.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { guardClips, GS } from '../../anim/guardClips.js';
import { playerClips, stanceOf, STYLE as WALKS } from '../../anim/playerClips.js'; import { NEUTRAL } from '../../anim/pose.js'; import { RIDE } from '../../anim/trovaoClips.js';
import { Tentacles } from '../../characters/tentacles.js'; import { WYVERNS } from '../../characters/l1/wyverns.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { DOOR } from '../../world/norte-sol/cidade.js';

const BOLT = '#8fd0ff', BLUE = '#3a8cff', COLOURS = ['gangred', 'gangblue', 'ganggreen', 'gangyellow'];
/** numbers of the chapter. storm: the lightning over Dankiban (every: seconds between, delay: from the mark to the bolt, cut: seconds his arms stay off). moon: the Ômega's flames (regen: share of the bar a second, out: seconds a broken guard puts them out, rise: bar he gets back if he would fall with them lit) */
export const NORTE_TUNE = { storm: { every: 9, delay: 1.5, r: 2.4, dmg: 16, cut: 13, hurt: 260 }, lash: { dmg: 12, reach: 1.25 }, grab: { reach: 1.5, hold: 3.2, drain: 4, dmg: 18 }, moon: { regen: .005, out: 20, rise: .2 }, tired: { low: 12 } };

Object.assign(PAL, {
  norte: { a: '#c8b8a0', b: '#4a3a2a', hot: '#fff2e0', style: 2 },
  gangred: { a: '#e04048', b: '#4a0c10', hot: '#ffd8d8', style: 2 }, gangblue: { a: '#4a7ae0', b: '#0c1c4a', hot: '#d8e8ff', style: 2 }, ganggreen: { a: '#48b060', b: '#0c3a18', hot: '#d8ffe0', style: 2 }, gangyellow: { a: '#e8b830', b: '#4a3006', hot: '#fff2c8', style: 2 },
  norte_barone: { a: '#e8d0a0', b: '#4a3418', hot: '#fff6e0', style: 2 }, dankiban: { a: '#ff6a2a', b: '#3a0a06', hot: '#ffd8b0', style: 2 }, norte_omega: { a: '#4aa0ff', b: '#0a1c5a', hot: '#e0f4ff', style: 3 },
});

// ---- breath ----
/** Exaustão Física: a third of the breath, but never less than one dodge. It stays until Dankiban is down */
const exaust = g => { if (!g.walked.has('norte_exausto')) return; const P = g.player, cap = Math.max(RULES.stamina.max / 3, P.dodgeCost + 1); P.stamina = Math.min(P.stamina, cap); };

// ---- people in a scene ----
/** standing still: straight, both arms hanging long */
const ease = S => ({ ...S, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [S.s[0] * .15, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] });
const HERO = id => !!HEROES[id];
const stand = id => ease(HERO(id) ? stanceOf(id, HEROES[id].moves) : NEUTRAL);
const at = (x, z, y = 0) => V(x, y, z), facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

/** a short scene: beats one after another. A beat: { t: seconds, who, line, cam: [pos, look, fov], on(c), run(c, dt, u) }. Attack or confirm goes on, the charge button held skips it all */
export class Cena {
  constructor(g, leg) { this.g = g; this.leg = leg || {}; this.solo = this.hush = this.unarmed = this.staged = true; this.i = -1; this.t = 0; this.held = 0; this.cast = null; this.prompt = null; this.actors = new Map(); this.q = null; this.idle = true; }
  get entering() { return true; }
  get beats() { return this._b ||= this.leg.beats(this); }
  /** an actor of the scene; a hero who is being played is posed by the game itself */
  actor(id, pos, yaw) {
    const g = this.g; if (id === g.player.id) { const P = g.player; P.pos.copy(pos); P.yaw = yaw; return P; }
    let a = this.actors.get(id); if (!a) { a = new Actor(g, id, stand(id), { freq: 1.5, stride: .38, lean: 8 }); this.actors.set(id, a); } a.put(pos, yaw); return a;
  }
  /** the three heroes in a row, facing the point */
  heroes(spots, look) { this.g.setup.team.forEach((id, i) => { const p = spots[i] || spots[0].clone().add(V(i, 0, 0)); this.actor(id, p, facing(p, look)); }); }
  next_() { if (++this.i >= this.beats.length) return this.end(); this.t = 0; const b = this.beats[this.i]; this.g.hud.talk(b.who === undefined ? '' : b.who, b.line); if (b.cam) this.q = b.cam; b.on?.(this); }
  end() { const g = this.g; if (this.done) return; this.done = 1; g.hud.talk(); this.prompt = null; g.over = 'exit'; g.endT = 0; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over || this.done) return; if (!this.began) { this.began = 1; B.gone = B.inv = true; B.seize('scene'); g.cine = true; g.hud.cine(true); g.lock = false; g.audio.music(-1); g.input.flush(); this.next_(); if (this.done) return; }
    B.gone = true; P.vel.set(0, 0, 0); this.t += dt; const b = this.beats[this.i]; b.run?.(this, dt, clamp(this.t / b.t));
    this.held = g.input.held('charge') ? this.held + dt : 0; g.hud.skip(clamp(this.held / TUNE.walk.skip)); if (this.held >= TUNE.walk.skip) { g.hud.skip(0); while (this.i < this.beats.length - 1) { this.i++; this.beats[this.i].on?.(this); } return this.end(); }
    let go = false; for (const a of ['light', 'heavy']) if (g.input.buffered(a, .12)) { g.input.consume(a); go = true; }
    this.prompt = this.t > .8 ? 'light|Continuar' : null; if (this.t >= b.t || go && this.t > .5) this.next_();
  }
  cam() { const q = this.q; return q ? { pos: q[0], look: q[1], fov: q[2] || 50, kp: q[3] || 3 } : null; }
  hit() { } won() { } frame() { return true; } next() { return this.leg.to ? { ...this.leg.to } : null; }
  card() { return this.leg.card || { title: 'O Templo do Ar', line: 'O esquadrão está diante da Rainha Yamanaka e de Seraphine.', rank: 1 }; }
  render(dt) { for (const a of this.actors.values()) a.render(dt); }
  dispose() { for (const a of this.actors.values()) a.hide(); this.actors.clear(); this._b = null; const g = this.g; g.hud.skip(0); g.hud.talk(); g.hud.cine(false); g.cine = false; g.boss.gone = false; this.leg.undo?.(g); }
}

// ---- the way in: the two dragons ----
/** where each rider sits: which dragon, and how far behind the saddle */
const SEATS = [[0, 0], [1, 0], [0, -.75]];
export class Voo {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = this.staged = true; this.t = 0; this.drakes = null; this.riders = []; this.prompt = null; this.done = 0; }
  get entering() { return true; }
  build() {
    // here and not in the constructor: a retry builds this task too, only to replace it at once
    const g = this.g; g.walked.delete('norte_exausto'); this.drakes = [WYVERNS.dragaofogo(), WYVERNS.dragaogelo()]; for (const d of this.drakes) { g.scene.add(d.group); d.state = 'fly'; }
    this.riders = g.setup.team.map((id, i) => { const a = new Actor(g, id, RIDE, { ...WALKS.katana }); a.put(V(), 0); return { a, seat: SEATS[i] || SEATS[0] }; });
  }
  /** the path of the pair: high out of the south-west, round the mountain's foot and down to the crossroads */
  path(i, u, out = V()) { const k = smooth(0, 1, u), side = i ? 4.6 : -4.6; return out.set(lerp(-26, 0, k) + side, lerp(15, 0, smooth(.45, 1, u)), lerp(34, -1, k) + (i ? 2.4 : 0)); }
  step(dt) {
    const g = this.g, B = g.boss; if (g.over || this.done) return; if (!this.drakes) { this.build(); B.gone = B.inv = true; B.seize('scene'); g.cine = true; g.hud.cine(true); g.lock = false; g.audio.music(-1); g.input.flush(); g.hud.phaseCard('1.2', 'Cidade do Norte'); g.audio.roar(); }
    B.gone = true; this.t += dt; const u = clamp(this.t / 8);
    this.drakes.forEach((d, i) => { const p = this.path(i, u), q = this.path(i, Math.min(1, u + .02)); d.rig.pos.copy(p); d.rig.yaw = u < .97 ? Math.atan2(q.x - p.x, q.z - p.z) : d.rig.yaw; if (u > .92) d.state = 'idle'; d.update(dt); });
    const P = g.player; for (const r of this.riders) { const d = this.drakes[r.seat[0]], s = d.rig.world('seat'), f = yawDir(d.rig.yaw); r.a.pos.set(s.x + f.x * r.seat[1], 0, s.z + f.z * r.seat[1]); r.a.alt = s.y - .80 * r.a.rig.scale; r.a.yaw = d.rig.yaw; if (r.a.fig === P.fig) { P.pos.set(r.a.pos.x, 0, r.a.pos.z); P.yaw = r.a.yaw; P.vel.set(0, 0, 0); } }
    this.held = g.input.held('charge') ? (this.held || 0) + dt : 0; g.hud.skip(clamp(this.held / TUNE.walk.skip)); let go = false; for (const a of ['light', 'heavy']) if (g.input.buffered(a, .12)) { g.input.consume(a); go = true; }
    this.prompt = this.t > 1 ? 'light|Continuar' : null;
    if (this.t > 2.2 && !this.said) { this.said = 1; g.hud.talk('', 'Lá embaixo, a cidade ao pé do monte, dividida entre quatro gangues de cores.'); }
    if (this.t > 9 || go && this.t > 1 || this.held >= TUNE.walk.skip) { this.done = 1; g.hud.talk(); g.hud.skip(0); this.prompt = null; g.over = 'exit'; g.endT = 0; }
  }
  cam() { if (!this.drakes) return null; const m = this.drakes[0].rig.pos.clone().add(this.drakes[1].rig.pos).multiplyScalar(.5), u = clamp(this.t / 8); return { pos: m.clone().add(V(lerp(7, 3, u), lerp(4.6, 6.4, u), lerp(10, 11, u))), look: m.clone().add(V(0, 2.2, lerp(-4, -1, u))), fov: 52, kp: this.t < .1 ? 400 : 6 }; }
  hit() { } won() { } frame() { return true; } next() { return RUAS(); }
  render() { for (const r of this.riders) { if (r.a.fig === this.g.player.fig) r.a.on = true; r.a.render(this.g.rdt); } }
  dispose() { for (const d of this.drakes || []) d.group.removeFromParent(); for (const d of this.drakes || []) d.dispose?.(); for (const r of this.riders) r.a.hide(); this.drakes = null; this.riders = []; const g = this.g; g.hud.talk(); g.hud.skip(0); g.hud.cine(false); g.cine = false; g.boss.gone = false; }
}

// ---- the streets: the four gangs ----
const GANG_MOVES = [{ id: 'swing', from: 2.9, w: 3 }, { id: 'jab', from: 3.1, w: 2 }, { id: 'slam', from: 2.6, w: 1 }, { id: 'ram', from: 5.6, w: 1 }];
/** who comes, and from which of the four streets */
const WAVES = [['gangred', 'gangblue', 'ganggreen', 'gangyellow'], ['gangyellow', 'ganggreen', 'gangred', 'gangblue']];
const STREET = { gangred: [1, -1], gangblue: [1, 1], ganggreen: [-1, 1], gangyellow: [-1, -1] };
/** out cold: he drops and stays on the ground, breathing. Nobody dies in these streets */
function sleeper(B) {
  B.dead = B.doomed = false; /* the pool is kept from one try to the next */ if (B.slept) return; B.slept = 1;
  B.perish = function () { if (this.dead) return; this.dead = true; this.atk = null; this.alt = this.valt = 0; this.execReady = false; this.set('dying', 'lie'); this.sq.yieldToken(this); this.sq.on.down?.(this); };
  const step = B.step; B.step = function (dt) { if (!this.dead) return step.call(this, dt); if (this.stepped) return; this.stepped = true; this.t += dt; this.vel.multiplyScalar(Math.exp(-6 * dt)); this.pos.addScaledVector(this.vel, dt); this.keep(); this.fig.u.uDissolve.value = 0; };
}
export class Ruas {
  constructor(g) { this.g = g; this.label = 'Capangas'; this.built = false; this.et = 0; this.done = {}; this.wave = 0; this.k = 1; this.text = ''; this.rest = 0; }
  get foes() { return this.sq?.live || [this.g.boss]; } get hush() { return this.g.over === 'exit'; } get staged() { return this.g.over === 'exit'; }
  build() {
    const g = this.g; this.built = true; g.cine = false; g.hud.cine(false); const lead = g.boss;
    if (!lead.pool) { lead.pool = [lead]; for (const id of COLOURS) for (let i = id === lead.id ? 1 : 0; i < 2; i++) { const f = g.figs[id]; lead.pool.push(new lead.constructor(g, new f.constructor(f.D), id)); } }
    this.sq = new Squad(g, lead.pool.length, { down: B => this.down(B) }); this.sq.all.forEach(sleeper); this.queue = WAVES.flat(); this.left = this.queue.length; this.gap = .4; this.tell();
    WAVES[0].slice(0, 3).forEach((_, i) => this.spawn([V(-3.6, 0, -5), V(0, 0, -6), V(3.6, 0, -5)][i])); g.hud.phaseCard('As quatro gangues', 'Cidade do Norte'); g.audio.music(1);
  }
  tell() { this.k = this.left / WAVES.flat().length; this.text = `${this.left === 1 ? 'Falta' : 'Faltam'} ${this.left}`; }
  /** the next one in the queue, out of the street of his colour, or already standing at `spot` */
  spawn(spot) {
    const id = this.queue[0], B = this.sq.all.find(q => q.id === id && q.out && !q.loose && !q.dead); if (!B) return; this.queue.shift(); const [sx, sz] = STREET[id], from = spot || V(sx * 12, 0, sz * 3.4);
    B.enlist(this.sq, from.clone(), Math.atan2(-from.x, -from.z)); B.fig.u.uDissolve.value = 0; if (spot) { B.goal = null; B.st = 'idle'; } else { B.goal = from.clone().multiplyScalar(.5); B.st = 'enter'; B.t = 0; this.g.audio.tone(260, 200, .35, .09, 'triangle', { wet: .6 }); }
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; S.step(dt); exaust(g); this.name(); if (g.over || g.cine) return; this.et += dt;
    S.drill(dt, GANG_MOVES); if (this.queue.length && S.live.length < 3 && (this.gap -= dt) < 0) { this.gap = 1.6; this.spawn(); }
    if (!this.queue.length && !S.live.length) { if ((this.rest += dt) > 1.2) this.clear(); }
  }
  name() { const B = this.g.boss, e = document.querySelector('#bn'); if (e && e.textContent !== B.C.name) e.textContent = B.C.name; }
  down() { this.left--; this.gap = Math.max(this.gap, .8); this.tell(); this.g.audio.boom(.25); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); }
  frame() { const g = this.g, P = g.player; this.t_ = (this.t_ || 0) + 1 / 60; if (g.endT > 1.4 && !this.said) { this.said = 1; g.hud.talk('', 'Ninguém morreu. Os capangas ficam no chão, desacordados.'); } return g.endT > 3.8; }
  cam() { const P = this.g.player.pos; return { pos: V(P.x + 3.4, 3.2, P.z + 5.2), look: V(P.x, .8, P.z - 2), fov: 52, kp: 2.4 }; }
  next() { this.g.hud.talk(); return PORTA(); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end' || !this.built) return; this.sq.render(dt); }
  dispose() { if (!this.built) return; this.sq.dispose(); this.built = false; }
}

// ---- the black door: seven knocks, then two ----
const KNOCKS = [7, 2];
export class Porta {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = this.staged = true; this.count = 0; this.quiet = 0; this.groups = []; this.t = 0; this.prompt = null; this.open = 0; this.wrong = 0; }
  get entering() { return true; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena; if (g.over) return; const d = DOOR.dist - 2.1, spot = V(Math.sin(DOOR.angle) * d, 0, -Math.cos(DOOR.angle) * d), yaw = Math.PI - DOOR.angle;
    if (!this.began) { this.began = 1; B.gone = B.inv = true; B.seize('scene'); g.cine = true; g.hud.cine(true); g.lock = false; g.audio.music(-1); g.input.flush(); g.hud.talk('', 'A porta preta de ferro, com um visor. A senha: sete batidas, depois duas.'); }
    B.gone = true; P.pos.copy(spot); P.yaw = yaw; P.vel.set(0, 0, 0); this.t += dt;
    if (this.open) { this.open += dt; if (this.open > .6 && !this.s1) { this.s1 = 1; A.abrir(true); g.audio.boom(.6); g.audio.noise(1.2, .3, 220, 90, { Q: 2 }); g.hud.talk('', 'O visor corre. A porta se abre.'); } if (this.open > 3) { g.over = 'exit'; g.endT = 0; } return; }
    if (this.wrong > 0) { if ((this.wrong -= dt) <= 0) { A.visor(false); g.hud.talk('', 'A porta continua fechada. Sete batidas, depois duas.'); } return; }
    this.held = g.input.held('charge') ? (this.held || 0) + dt : 0; g.hud.skip(clamp(this.held / TUNE.walk.skip)); if (this.held >= TUNE.walk.skip) { g.hud.skip(0); return this.pass(); }
    this.prompt = this.t > .8 ? 'light|Bater' : null; this.quiet += dt;
    for (const a of ['light', 'heavy']) if (g.input.buffered(a, .12)) { g.input.consume(a); this.knock(); }
    // a silence closes a group of knocks; a second, longer one ends the call
    if (this.count && this.quiet > .85) { this.groups.push(this.count); this.count = 0; }
    if (!this.count && this.groups.length && (this.quiet > 2.6 || this.groups.length >= KNOCKS.length)) this.answer();
  }
  knock() { const g = this.g; this.count++; this.quiet = 0; g.audio.noise(.07, .34, 190, 70, { Q: 1.5 }); g.audio.tone(150, 90, .12, .2, 'sine', { wet: .35 }); g.player.an.impulse(-60); g.shake(.05); g.hud.talk('Porta preta', [...this.groups, this.count].map(n => '●'.repeat(Math.min(n, 12))).join('   ')); }
  answer() { const ok = this.groups.length === KNOCKS.length && this.groups.every((n, i) => n === KNOCKS[i]); this.groups = []; if (ok) return this.pass(); const g = this.g; g.arena.visor(true); g.audio.noise(.3, .25, 700, 300, { Q: 4 }); g.hud.talk('Voz atrás da porta', 'Senha errada.'); this.wrong = 1.8; }
  pass() { if (this.open) return; this.open = .01; this.prompt = null; this.g.arena.visor(true); this.g.audio.noise(.25, .25, 900, 400, { Q: 4 }); }
  cam() { const a = DOOR.angle, f = V(Math.sin(a), 0, -Math.cos(a)), s = V(-f.z, 0, f.x), d = DOOR.dist; return { pos: f.clone().multiplyScalar(d - 5.8).addScaledVector(s, 1.8).setY(2.1), look: f.clone().multiplyScalar(d).setY(1.6), fov: 46, kp: 3 }; }
  hit() { } won() { } frame() { return true; } next() { return BAR(); }
  render() { } dispose() { const g = this.g; g.hud.talk(); g.hud.skip(0); g.hud.cine(false); g.cine = false; g.boss.gone = false; }
}

// ---- the bar ----
const barBeats = c => {
  const g = c.g, door = at(0, 6.4), look = at(0, -6);
  return [
    { t: 3.6, line: 'Do outro lado da porta, um bar de pedra à luz de velas.', cam: [V(3.6, 2.3, 7.6), V(-.4, 1.1, -5), 52, 400], on: () => { c.heroes([at(0, 5), at(-1.2, 5.7), at(1.2, 5.7)], look); c.actor('oren', at(-1.0, -6.6), 0); c.actor('barone', at(1.2, -6.4), -.2); } },
    { t: 4.2, who: 'Oren Winchester', line: 'Sete e duas. Entrem, antes que alguém veja.', cam: [V(.6, 1.6, -3.4), V(-.9, 1.5, -6.6), 40] },
    { t: 4.2, who: 'Barone', line: 'Se querem continuar vivos, vão ter que aguentar o meu treino.', cam: [V(-.8, 1.6, -3.2), V(1.1, 1.45, -6.4), 40] },
    { t: 3.8, line: 'Atrás de uma estante, a passagem para uma academia escondida.', cam: [V(-4.4, 2.1, 2.2), V(-10.8, 1.5, -.4), 52], on: () => { g.arena.passagem(true); g.audio.noise(1.4, .3, 160, 80, { Q: 2 }); } },
  ];
};
export const BAR = () => ({ boss: 'norte', arena: 'barVelas', task: Cena, beats: barBeats, to: TREINO(), last: 1 });

// ---- training with Barone ----
export class Treino {
  constructor(g) { this.g = g; this.t = 0; this.built = 0; this.idle = true; }
  hit() { const g = this.g; if ((this.bag -= 1) <= 0) { this.bag = 3; const p = g.boss.pos; g.arena.bater?.(p.x + rand(-4, 4), p.z + rand(-4, 4), .5); } }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (!this.built) { this.built = 1; this.bag = 3; g.cine = false; g.hud.cine(false); B.pos.set(0, 0, -5); B.yaw = 0; B.wait = 1.8; g.hud.phaseCard(...B.C.phases[0]); g.hud.talk('Barone', 'Vem. E não gaste tudo de uma vez.'); this.say = 4; g.audio.music(1); g.input.flush(); }
    if (this.say > 0 && (this.say -= dt) <= 0) g.hud.talk(); if (g.over) return; this.t += dt;
    // spend it all and the curse of his training takes hold
    if (!g.walked.has('norte_exausto') && P.stamina < NORTE_TUNE.tired.low && this.t > 1) { g.walked.add('norte_exausto'); g.hud.talk('Barone', 'Exagerou. Isso é Exaustão Física: agora aguente com um terço do fôlego.'); this.say = 5; g.hud.hint('Exaustão Física', '#ff9a8a', 1); g.audio.tone(200, 70, 1.4, .25, 'sawtooth', { a: .05, wet: .7 }); g.fx.puff(P.pos.clone().setY(1), '#4a2a2a', 8, 1, 1.6, .8); g.shake(.2); }
    exaust(g);
  }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.audio.sting('win'); }
  get hush() { return this.g.over === 'exit'; } get staged() { return this.g.over === 'exit'; }
  frame() { const g = this.g; if (g.endT > 1.2 && !this.said) { this.said = 1; g.hud.talk('Barone', 'Chega por hoje. Vocês servem.'); } return g.endT > 4; }
  cam() { const B = this.g.boss, P = this.g.player.pos; return { pos: V(P.x + 2.6, 1.9, P.z + 3.6), look: B.pos.clone().setY(1.2), fov: 48, kp: 2.4 }; }
  next() { this.g.hud.talk(); return ALARME(); }
  render() { } dispose() { this.g.hud.talk(); }
}
export const TREINO = () => ({ boss: 'norte_barone', arena: 'academia', task: Treino, retry: 'Tentar de novo a partir da academia' });

// ---- the raid: a wolf of the Ômega stirs up the gangs, and a bolt takes Thomas ----
const bolt = (g, p, s = 1) => { g.fx.bolt(p.clone().add(V(rand(-2, 2), 14, rand(-2, 2))), p.clone().setY(.05), BOLT, .16 * s, .28, 1.2); lights.flash(p.clone().setY(1.5), BOLT, 16 * s, .35, 1.6); g.audio.thunder?.(.8 * s); g.audio.zap(.8 * s); g.shake(.25 * s); };
const raidBeats = c => {
  const g = c.g, spots = [at(0, 4.5), at(-2.4, 4), at(2.4, 4)];
  const thomas = () => (g.player.id === 'thomas' ? g.player : c.actors.get('thomas'));
  return [
    { t: 3.8, line: 'De volta às ruas. Ao longe, o uivo de um lobo: é o lobo do Ômega, e ele atiça as gangues.', cam: [V(6, 4.2, 10), V(-1, 1.4, -3), 56, 400], on: () => { c.heroes(spots, at(0, -8)); g.audio.roar(); g.audio.tone(330, 660, 1.6, .2, 'sine', { a: .5, wet: .9 }); } },
    { t: 3.8, line: 'Um raio cai sobre Thomas. Por um instante, ele perde o controle.', cam: [V(3.4, 1.8, 1.6), V(1.4, 1.2, 4.2), 46], on: () => { const T = thomas(); if (!T) return; bolt(g, T.pos, 1); if (T === g.player) T.set('hurt', 'hurt'); else T.an.play(playerClips(HEROES.thomas.moves, 'thomas').hurt); const q = V(T.pos.x, 0, T.pos.z); c.q = [V(q.x + 2.6, 1.8, q.z - 2.6), V(q.x, 1.2, q.z), 46]; } },
    { t: 4.2, line: 'Entre as gangues, um lutador que virou Oni. Correntes de ferro saem das costas dele.', cam: [V(1.6, 1.5, -1.6), V(0, 1.4, -6), 42], on: () => { c.actor('dankiban', at(0, -6), 0); bolt(g, at(3, -9), .7); } },
    { t: 3, who: 'Barone', line: 'Dankiban.', cam: [V(.9, 1.7, -3.2), V(0, 1.6, -6), 36] },
  ];
};
export const ALARME = () => ({ boss: 'norte', arena: 'cidadeNorte', task: Cena, beats: raidBeats, to: DANKIBAN(), last: 1 });

// ---- Dankiban ----
const lash = (B, g) => g.task.lash?.(B, 1);
const lash2 = (B, g) => g.task.lash?.(B, 2);
const seize = (B, g) => g.task.seize?.(B);
export const DANKIBAN_ATTACKS = {
  jab3: ATTACKS.jab3, lunge: ATTACKS.lunge, slam: { ...ATTACKS.slam, rings: undefined }, kick2: ATTACKS.kick2,
  // the arms. `roof` with task.below: Boss.pick leaves these out while the chains are cut
  lash: { roof: 1, hits: [], cues: [[.34, lash]], range: [2.2, 8], w: [3] },
  lashes: { roof: 1, hits: [], cues: [[.34, lash], [.92, lash2]], range: [2.2, 8], w: [1.8] },
  seize: { roof: 1, hits: [], cues: [[.34, seize]], range: [1.5, 6.5], w: [1.6] },
};
const dankibanClips = { ...bossClips, lash: bossClips.fan, lashes: bossClips.volley, seize: bossClips.fan };
export class Correntes {
  constructor(g) { this.g = g; this.built = false; this.pending = []; this.cutT = 0; this.below = false; this.next_ = 6; this.strikes = []; this.t = 0; this.idle = true; this.cuts = 0; }
  get hush() { return this.g.over === 'exit'; }
  build() { const g = this.g, B = g.boss; this.built = true; g.cine = false; g.hud.cine(false); this.T = new Tentacles(g.scene, B.fig); B.pos.set(0, 0, -5); B.yaw = 0; B.wait = 1.6; g.hud.phaseCard(...B.C.phases[0]); g.arena.tempestade?.(false, true); g.audio.music(1); g.input.flush(); }
  /** which arm is on the side of the hero, the upper ones first */
  arm(B, n = 1) { const P = this.g.player.pos, left = (P.x - B.pos.x) * Math.cos(B.yaw) - (P.z - B.pos.z) * Math.sin(B.yaw) > 0; return (left ? [0, 2, 1, 3] : [1, 3, 0, 2])[n - 1]; }
  lash(B, n) { if (this.below) return; const g = this.g, P = g.player, i = this.arm(B, n), aim = P.chest().addScaledVector(P.vel, .18); this.T.lash(i, aim, 1.0); this.pending.push({ t: .5, i, aim, B }); g.audio.swing(1); g.audio.noise(.4, .25, 500, 1500, { Q: 2, a: .15 }); }
  seize(B) { if (this.below) return; const g = this.g, P = g.player, aim = P.chest(); this.T.lash(2, aim, 1.1); this.T.lash(3, aim, 1.1); this.pending.push({ t: .55, i: 2, aim, B, grab: 1 }); g.audio.noise(.6, .3, 300, 1200, { Q: 3, a: .2 }); }
  /** the chains are cut by lightning: they come back after a while */
  cut(seconds) { if (this.below) { this.cutT = Math.max(this.cutT, seconds); return; } const g = this.g; this.below = true; this.cutT = seconds; this.pending = []; this.cuts++; for (let i = 0; i < 4; i++) { const q = this.T.arms[i].chain; g.fx.sparks(q.p[2] || this.T.arms[i].root, BOLT, 14, 9); g.fx.chunks(this.T.tip(i), 6, 6); this.T.set(i, false); } g.audio.glass(.9); g.audio.break_(); g.hud.hint('O raio cortou as correntes', BOLT, 1); }
  grow() { const g = this.g; this.below = false; for (let i = 0; i < 4; i++) this.T.set(i, true); g.audio.roar(); g.fx.puff(g.boss.rig.world('chest'), '#2a1410', 14, 1.4, 2.6, .6); }
  /** a bolt is gathering on the floor: the mark is the danger itself */
  strike(p) {
    const g = this.g, S = NORTE_TUNE.storm, q = p.clone().setY(0), l = g.arenaR - 1; if (q.length() > l) q.setLength(l); g.fx.ring(BOLT, q, S.r, S.r, S.delay, { w: .1, pow: 1.4 }); g.fx.ring(BOLT, q, .2, S.r, S.delay, { w: .3, pow: .8 }); g.audio.noise(S.delay, .12, 2600, 5200, { Q: 6, a: S.delay * .8 });
    const me = this, H = g.addHaz({ t: 0, delay: S.delay, inside: P => Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < S.r, step: dt => { H.t += dt; if (Math.random() < .5) g.fx.sparks(q.clone().add(V(rand(-S.r, S.r) * .6, .05, rand(-S.r, S.r) * .6)), BOLT, 2, 3, { dir: V(0, 1, 0), life: .25 }); if (H.t < S.delay) return true; const B = g.boss; bolt(g, q, 1.2); g.fx.crack(q, S.r, 3, BOLT); if (H.inside(g.player)) g.player.receive({ kind: 'r', dmg: S.dmg, heavy: 1, src: q.clone() }); if (Math.hypot(B.pos.x - q.x, B.pos.z - q.z) < S.r + .4 && B.st !== 'kneel' && !B.dead) { me.cut(S.cut); B.damage(S.hurt, 40, { heavy: 1 }); B.react?.('break', B.pos.clone().sub(g.player.pos).setY(0).normalize(), { force: 1 }); } return false; } });
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = g.boss, P = g.player; exaust(g); if (g.over) return; this.t += dt; if (g.cine) return;
    if (this.below && B.st !== 'kneel' && (this.cutT -= dt) <= 0) this.grow();
    if ((this.next_ -= dt) <= 0 && B.st !== 'kneel' && B.st !== 'phase') { this.next_ = NORTE_TUNE.storm.every; const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).clampLength(0, 1.6); this.strike(P.pos.clone().add(d.multiplyScalar(rand(.4, 1)))); }
    for (const h of [...this.pending]) {
      if ((h.t -= dt) > 0) continue; this.pending.splice(this.pending.indexOf(h), 1); if (h.B.st !== 'attack' || this.below) continue;
      const d = Math.hypot(P.pos.x - h.aim.x, P.pos.z - h.aim.z);
      if (h.grab) { if (d < NORTE_TUNE.grab.reach) { const q = P.receive({ kind: 'r', dmg: 0, src: B.pos.clone(), grab: () => this.hold(B) }); if (q === 'hit' && !P.pending) this.hold(B); } continue; }
      if (d < NORTE_TUNE.lash.reach) { const res = P.receive({ kind: 'p', dmg: NORTE_TUNE.lash.dmg, src: this.T.tip(h.i), by: B, boss: true }); g.fx.sparks(P.chest(), '#ffb070', 12, 8);
        // the lightning of his own element runs up the chain that was met blade to blade
        if (res === 'perfect' && P.el === 'Lightning') { bolt(g, this.T.tip(h.i), .5); this.T.set(h.i, false); this.lost = (this.lost || 0) + 1; if (this.T.arms.every(a => !a.on)) { this.below = false; this.cut(NORTE_TUNE.storm.cut); } } }
    }
  }
  /** seized: held by the chains until he wrenches free */
  hold(B) {
    const g = this.g, P = g.player, T = NORTE_TUNE.grab; if (P.st === 'choked' || P.st === 'dead' || g.over) return; let t = 0, k = 0;
    P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); g.audio.hurt(); g.shake(.4); g.input.rumble(.8, .6, 300); P.stats.hits++; B.wait = B.t + T.hold + .5; B.queue = [];
    const free = ok => { if (P.st === 'choked') { P.toMove(); P.inv = .9; } P.hold = 0; if (ok) { g.fx.sparks(P.chest(), P.pal.a, 14, 8); g.audio.break_(); g.shake(.4); g.hud.call('Você se soltou', P.pal.a); } };
    g.addHaz({ friendly: 1, step: dt => {
      if (P !== g.player || P.st !== 'choked') return false; if (g.over || this.below || B.st === 'broken' || B.st === 'kneel' || B.dead) { free(1); return false; } t += dt; P.hp = Math.max(1, P.hp - T.drain * g.diff.dmg * dt); const c = P.chest(); this.T.lash(2, c, .4); this.T.lash(3, c, .4); this.T.arms[2].lashT = this.T.arms[3].lashT = .2;
      k = struggle(g, k, dt, { t, T: T.hold, slip: .2 }); if (k >= 1) { free(1); return false; } if (t > T.hold) { free(0); P.inv = 0; P.takeHit({ dmg: T.dmg, heavy: 1, src: B.pos.clone() }); return false; } return true; },
      end: () => { if (P.st === 'choked') P.toMove(); P.hold = 0; } });
  }
  hit() { } won() { const g = this.g; if (g.over) return; g.walked.delete('norte_exausto'); g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.audio.sting('win'); this.T.arms.forEach((_, i) => this.T.set(i, false)); }
  get staged() { return this.g.over === 'exit'; }
  frame() { const g = this.g; if (g.endT > 1.4 && !this.said) { this.said = 1; g.hud.talk('', 'Dankiban cai. As correntes não se mexem mais.'); } return g.endT > 4; }
  cam() { const B = this.g.boss; return { pos: B.pos.clone().add(V(3.2, 1.8, 4.2)), look: B.pos.clone().setY(1), fov: 46, kp: 2.4 }; }
  next() { this.g.hud.talk(); return OMEGA(); }
  render(dt) { if (this.built && dt > 0) this.T.step(dt); }
  dispose() { this.T?.dispose(); this.T = null; this.built = false; this.g.hud.talk(); }
}
export const DANKIBAN = () => ({ boss: 'dankiban', arena: 'cidadeNorte', task: Correntes, retry: 'Tentar de novo a partir de Dankiban' });

// ---- the Lua Ômega ----
export class Lua {
  constructor(g) { this.g = g; this.built = false; this.out = 0; this.t = 0; this.idle = true; this.was = false; this.rose = 0; }
  get lit() { return this.out <= 0; }
  get hush() { return this.g.over === 'exit'; } get staged() { return this.g.over === 'exit'; }
  build() { const g = this.g, B = g.boss; this.built = true; g.cine = false; g.hud.cine(false); B.pos.set(0, 0, -5); B.yaw = 0; B.wait = 1.8; g.hud.phaseCard(...B.C.phases[B.phase]); g.hud.talk('', 'O Ômega procura uma esmeralda.'); this.say = 3.5; g.audio.music(1); g.input.flush(); }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = g.boss, M = NORTE_TUNE.moon; if (this.say > 0 && (this.say -= dt) <= 0) g.hud.talk(); if (g.over) return; this.t += dt; if (g.cine) return;
    // a broken guard, or the finisher on it, puts the flames out
    if ((B.st === 'broken' || B.st === 'exec') && !this.was) { if (this.lit) { g.hud.hint('As chamas azuis se apagam', '#d8e8f8', 1); g.audio.noise(.8, .3, 2400, 300, { Q: 1 }); g.fx.puff(B.pos.clone().setY(1.2), '#9aa4b4', 16, 1.4, 1.8, .8, 1.2); } this.out = M.out; }
    this.was = B.st === 'broken' || B.st === 'exec'; const lit = this.lit; if (!lit && !this.was && (this.out -= dt) <= 0) { g.audio.tone(120, 420, .9, .2, 'sawtooth', { a: .2, wet: .6 }); g.fx.ring(BLUE, B.pos, .3, 3.4, .5, { w: .18 }); }
    B.floor = this.lit && B.phase >= B.final;
    if (this.lit && B.st !== 'phase' && !this.was) {
      const cap = B.phase ? B.maxHp * B.T.steps[B.phase - 1] : B.maxHp; if (B.hp < cap) B.hp = Math.min(cap, B.hp + B.maxHp * M.regen * dt);
      const c = B.rig.world('chest'); if (Math.random() < dt * 22) g.fx.sparks(c.add(V(rand(-.4, .4), rand(-.7, .3), rand(-.4, .4))), BLUE, 2, 1.6, { dir: V(0, 1, 0), g: -3, life: .55 }); if (Math.random() < dt * 8) g.fx.puff(B.pos.clone().add(V(rand(-.4, .4), rand(.3, 1.4), rand(-.4, .4))), '#1c3a8a', 1, .55, 1.2, 1.2, .7); lights.flash(B.rig.world('chest'), BLUE, 3, .12, .4);
      // he does not fall while they burn
      if (B.floor && B.hp <= B.T.winAt * B.maxHp + 2) { B.hp = B.hpGhost = B.maxHp * M.rise; B.posture = 0; this.rose++; const p = B.rig.world('chest'); g.fx.ring(BLUE, B.pos, .3, 5, .6, { w: .24 }); g.fx.sparks(p, BLUE, 60, 12, { life: .9 }); lights.flash(p, BLUE, 22, .7, 1.6); g.audio.roar(); g.shake(.5); g.hud.hint('As chamas fecham as feridas', BLUE, 1); }
    }
  }
  hit() { }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.hud.talk(); g.audio.music(-1); g.audio.sting('win'); }
  frame() { return this.g.endT > 4.2; }
  cam() { const B = this.g.boss; return { pos: B.pos.clone().add(V(3.4, 1.7, 4.4)), look: B.pos.clone().setY(.9), fov: 46, kp: 2 }; }
  next() { return DEPOIS(); }
  /** the blue fire that closes his wounds: it is what tells whether he can fall */
  render(dt) { const g = this.g, B = g.boss; if (this.built && dt > 0) g.fx.aura('norte_lua', B.pal, B.rig.pos, this.lit && !g.over && !B.gone ? 1 : 0, 1.2, 2); }
  dispose() { this.g.boss.floor = false; this.g.fx.aura('norte_lua', this.g.boss.pal, this.g.boss.rig.pos, 0, 1.2, 2); this.g.hud.talk(); }
}
export const OMEGA = () => ({ boss: 'norte_omega', arena: 'cidadeNorte', task: Lua, retry: 'Tentar de novo a partir do Ômega' });

// ---- what is left of him, the truth and the sky ----
const afterBeats = c => {
  const g = c.g, spots = [at(0, 4), at(-1.8, 4.4), at(1.8, 4.4)];
  return [
    { t: 4.2, line: 'O Ômega está caído. Uma figura de olhos brancos aparece e recolhe o corpo.', cam: [V(4.4, 2.2, 6), V(0, .8, -4), 48, 400], on: () => { c.heroes(spots, at(0, -5)); g.fx.puff(at(0, -5, .6), '#e8eef8', 14, 1.6, 2.2, .4, 1.4); lights.flash(at(0, -5, 1.6), '#e8eef8', 14, .9, 1.2); g.audio.vanish(); } },
    { t: 4.2, who: 'Figura de olhos brancos', line: 'Um colega meu virá buscar um de vocês.', cam: [V(2.6, 1.7, -.4), V(0, 1.4, -5), 42], on: () => { g.audio.tone(90, 80, 2.4, .2, 'sine', { a: .4, wet: .9 }); } },
    { t: 4.8, who: 'Oren Winchester', line: 'Aquele Ômega já devia estar morto. O Yaksha do Sol o matou há três meses.', cam: [V(-.6, 1.7, .6), V(-2.8, 1.5, -2), 40], on: () => { c.actor('oren', at(-2.8, -2), facing(at(-2.8, -2), at(0, 4))); c.actor('barone', at(-4.2, -1.2), facing(at(-4.2, -1.2), at(0, 4))); } },
    { t: 5, line: 'O céu vira uma tempestade vermelha, com uma lua roxa: uma guerra entre duas nações em 76 horas.', cam: [V(1, 1.4, 9), V(-3, 8, -12), 62], on: () => { g.arena.tempestade(true); g.audio.thunder?.(1); g.audio.tone(70, 40, 3, .3, 'sine', { a: .3, wet: .8 }); g.shake(.2); } },
  ];
};
export const DEPOIS = () => ({ boss: 'norte', arena: 'cidadeNorte', task: Cena, beats: afterBeats, to: TEMPLO(), last: 1, undo: g => g.arena.tempestade?.(false, true) });

// ---- the Temple of the Air ----
const skyBeats = c => [{ t: 4.6, line: 'Azrael e Newt teleportam o grupo para o Templo do Ar, a sudoeste.', cam: [V(3, 3.4, 11), V(0, 3.2, -8), 58, 400], on: () => { const g = c.g; c.heroes([at(0, 3), at(-1.3, 3.6), at(1.3, 3.6)], at(0, -10)); c.actor('azrael', at(-2.8, 3.4), Math.PI); c.actor('newt', at(2.8, 3.4), Math.PI); g.fx.ring('#e8f4ff', at(0, 3.4), .4, 5, .9, { w: .24 }); lights.flash(at(0, 3.4, 2), '#e8f4ff', 20, .9, 1.6); g.audio.vanish(); g.audio.tone(300, 900, .8, .14, 'sine', { a: .2, wet: .9 }); } }];
export const TEMPLO = () => ({ boss: 'norte', arena: 'temploAr', task: Cena, beats: skyBeats, to: TRONO(), last: 1 });
const throneBeats = c => [
  { t: 4.6, line: 'No salão do trono, a Rainha Yamanaka espera. Ao lado dela, Seraphine, a Yaksha do Gelo.', cam: [V(2.8, 2.2, 6.4), V(-.2, 1.6, -5), 50, 400], on: () => { c.heroes([at(0, 2.5), at(-1.3, 3), at(1.3, 3)], at(0, -6)); c.actor('azrael', at(-2.8, 3), facing(at(-2.8, 3), at(0, -6))); c.actor('newt', at(2.8, 3), facing(at(2.8, 3), at(0, -6))); c.actor('yamanaka', at(0, -5.4), 0); c.actor('seraphine', at(1.7, -4.8), -.25); } },
  { t: 3, cam: [V(.8, 1.7, -2.4), V(.6, 1.45, -5.2), 40] },
];
export const TRONO = () => ({ boss: 'norte', arena: 'temploTrono', task: Cena, beats: throneBeats, card: { title: 'O Templo do Ar', line: 'O esquadrão está diante da Rainha Yamanaka e de Seraphine.', rank: 1 } });

export const RUAS = () => ({ boss: 'gangred', arena: 'cidadeNorte', task: Ruas, retry: 'Tentar de novo a partir das ruas' });
export const PORTA = () => ({ boss: 'norte', arena: 'cidadeNorte', task: Porta, last: 1 });

// ---- the entries ----
const base = o => ({ battle: 1, part: 1, cold: 1, opener: [[]], aura: [0, 0, 0], warm: '#ffd0a8', eye: 1.7, vs: '#3a2414', win: ['', ''], lose: ['A cidade fica com as gangues', ['Apare os golpes e esquive quando o chão marcar um círculo.']], clips: bossClips, stance: BS, style: { freq: 1.3, stride: .38, lean: 9 }, ...o, title: o.title || 'Cidade do Norte', phases: o.phases || [['Cidade do Norte', o.name]] });
const tune = (hp, o = {}) => ({ phaseHp: [hp], postureDecay: 7, rate: [1], gap: [[.45, .85]], tell: .46, strikePosture: .42, brokenFor: 2.4, ...o });
const gang = (name, extra) => base({ name, attacks: { ...GUARD_ATTACKS, ram: { ...GUARD_ATTACKS.ram, hits: [{ ...GUARD_ATTACKS.ram.hits[0], hand: 'R' }] } }, clips: guardClips, stance: GS, style: { freq: 1.6, stride: .38, lean: 10 }, special: 'slam', fallback: 'swing', tune: tune(240, { block: .12, beside: .7, parried: 30, postureDecay: 9, gap: [[.3, .7]], brokenFor: 1 }), arena: 'cidadeNorte', ...extra });
export const NORTE = {
  norte: base({ name: 'Cidade do Norte', fig: 'gangred', art: 'dankiban', attacks: {}, clips: guardClips, stance: GS, tune: tune(100), arena: 'cidadeNorte', task: Voo, special: 'swing', fallback: 'swing',
    then: [...COLOURS, 'norte_barone', 'dankiban', 'norte_omega', 'oren', 'barone', 'yamanaka', 'seraphine', 'azrael', 'newt'], legs: ['cidadeNorte', 'barVelas', 'academia', 'temploAr', 'temploTrono'], phases: [['1.2', 'Cidade do Norte']] }),
  gangred: gang('Capanga Vermelho'), gangblue: gang('Capanga Azul'), ganggreen: gang('Capanga Verde'), gangyellow: gang('Capanga Amarelo'),
  norte_barone: base({ name: 'Barone', fig: 'barone', spared: 1, own: { leave() { } }, attacks: { jab3: ATTACKS.jab3, kick2: ATTACKS.kick2, lunge: ATTACKS.lunge, flurry: { ...ATTACKS.flurry, w: [1.6] } }, clips: { ...bossClips, yield: bossClips.intro }, special: 'flurry', fallback: 'jab3', tune: tune(2300, { gap: [[.8, 1.3]], brokenFor: 2.8 }), arena: 'academia',
    phases: [['O treino', 'Barone']], lose: ['Barone não pega leve', ['Apare os socos e o chute. Não gaste todo o fôlego: esquivar sem parar cobra caro.']] }),
  dankiban: base({ name: 'Dankiban', attacks: DANKIBAN_ATTACKS, clips: dankibanClips, special: 'seize', fallback: 'jab3', tune: tune(4600, { gap: [[.6, 1.0]], brokenFor: 3.4, postureDecay: 4 }), arena: 'cidadeNorte', aura: [.6, .2, .05], warm: '#ffb080', eye: 1.75, vs: '#4a1408',
    phases: [['Um lutador que virou Oni', 'Dankiban']], lose: ['As correntes venceram', ['Os círculos de raio no chão cortam as correntes quando pegam nele. Fique perto, e saia antes de o raio cair.', 'Apare a ponta da corrente. Se ela pegar você, aperte sem parar.']] }),
  norte_omega: base({ name: 'Ômega', fig: 'omega', title: 'A Lua Ômega', own: { leave() { } }, attacks: OMEGA_ATTACKS, clips: { ...omegaClips, yield: omegaClips.die }, stance: OS, style: { freq: 1.25, stride: .36, lean: 7 }, blade: 1, special: 'mirror', fallback: 'dash', counter: ['step', 'rifts', 'pyre'], opener: [[], ['pyre', 'step'], ['mirror', 'flurry']], tune: { ...TUNE.omega, hp: 5600, winAt: .02, steps: [.68, .36] }, arena: 'cidadeNorte', aura: [.12, .55, 1.6], warm: '#bfe8ff', eye: 1.6, vs: '#10235e',
    phases: [['A Lua Ômega', 'Ômega'], ['Fogo azul', 'A Chama Azul'], ['A lua não se apaga', 'Vidro Quebrado']], lose: ['A lua segue no céu', ['Enquanto as chamas azuis ardem, as feridas dele se fecham. Quebre a guarda para apagá-las.', 'O vidro no chão se parte logo depois de surgir. Esquive quando estourar.']] }),
};
