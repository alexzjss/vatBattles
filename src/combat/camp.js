// Breach of the Eclipse, second part: the camp. Three waves of the Archduke's soldiers, and the Moon on its way to the Sun. When it gets there the battle is over, whoever is still standing.
// TROOP_ATTACKS: same format as attacks.js. TROOP is laid over every member of the squad. Camp is a task like Square (see ritual.js for the names Game calls).
// Two jobs take a soldier away from the hero: cutting at the tower (tower: 1..0, at zero the battle is lost) and kicking out a fire. Any blow stops him.
// Frost: the cold fills a bar, faster inside the circles the soldiers plant, faster still once the light goes. Full, it slows the hero and bites. A burning fire empties it; a dead one burns again if he stands beside it.
import { V, clamp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { Squad } from './squad.js'; import { Citizen } from './folk.js'; import { lights } from '../vfx/vfx.js'; import { trooperClips } from '../anim/trooperClips.js'; import { gauges } from '../ui/gauges.js'; import { FIRES, FOOT, TOWER, GATES, BREACH, TENTS } from '../world/camp.js';
const RED = '#ff2a3c', ICE = '#8fe6ff', FIRE = '#ffb05a', FROST = { a: '#7fe0ff', b: '#1c5a9a', hot: '#f0fcff', style: 4 }, fin = { fin: 1, heavy: 1 }, C_ = () => TUNE.camp, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const arc = (r, a) => ({ type: 'arc', r, a }), h = (t, dmg, s, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s, ...o });
export const TROOP_ATTACKS = {
  thrust: { hits: [h(.74, 10, arc(4.0, 18), { ...fin, line: 1 })], moves: [[.36, .72, 2.7, 7]], range: [0, 9], w: [1] },
  sweep: { hits: [h(.78, 8, arc(3.6, 78)), h(1.36, 11, arc(3.6, 78), { ...fin, back: 1 })], moves: [[.36, .76, 2.4, 7], [.98, 1.34, 2.4, 7]], range: [0, 9], w: [1] },
  chop: { hits: [{ t: 1.0, kind: 'r', dmg: 14, s: { type: 'circle', r: 2.9 }, heavy: 1 }], moves: [[.30, .80, 1.9, 6]], range: [0, 9], w: [1], tellAt: .28 },
  ram: { hits: [h(.98, 13, arc(4.0, 20), { ...fin, line: 1 })], moves: [[.40, .97, 2.5, 17]], range: [0, 14], w: [1] },
  plant: { hits: [], cues: [[.10, (B, g) => { B.cold0 = g.player.pos.clone(); g.fx.ring(ICE, B.cold0, C_().zone.r, C_().zone.r, .65, { w: .10, pow: 1.4 }); g.audio.tell(1); }], [.74, (B, g) => g.task.freeze?.(B.cold0, B)]], range: [0, 14], w: [1] },
};
const MOVES = [{ id: 'thrust', from: 3.8, w: 3 }, { id: 'sweep', from: 3.3, w: 3 }, { id: 'chop', from: 2.7, w: 2 }, { id: 'ram', from: 6.4, w: 2 }, { id: 'plant', from: 5.0, w: 3 }];
export const TROOP = {
  handPos(H, o = V()) { return o.set(0, this.fig.w.y1 * .9, 0).applyMatrix4(this.rig.weapon.m); },
  keep() { const r = Math.hypot(this.pos.x, this.pos.z), l = this.g.arenaR - .7; if (r > l) { this.pos.x *= l / r; this.pos.z *= l / r; } this.g.arena.fit?.(this); },
  swingFx(H) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), p = this.handPos(H).clone(), c = this.pos.clone().setY(1.15); if (H.s.type === 'circle') { const q = this.pos.clone().addScaledVector(d, 1.5); f.crack(q, 2.4, 4, ICE); f.ring(ICE, q, .4, 2.7, .3, { w: .22 }); f.dustRing(q, 2.4); f.chunks(q, 10, 7, '#dfe8f6'); f.puff(q, '#dfe8f6', 6, 1.2, 3, .5); g.audio.boom(.6); g.shake(.28); return; }
    g.audio.swing(1); if (H.line) { f.speedLines(p, d.clone().negate(), this.pal.a, 12); for (const k of [0, .6]) f.ring(this.pal.a, p.clone().addScaledVector(d, -k), .08, .55 - k * .3, .2, { up: true, face: d, w: .22 }); } else f.arc(this.pal, c, this.yaw, H.back ? .06 : -.05, 3.3, .24, H.back ? -1 : 1); lights.flash(p, this.pal.a, 5, .2, .8);
  },
};
export const armed = B => { if (!B.troop) { B.troop = 1; Object.defineProperties(B, Object.getOwnPropertyDescriptors(TROOP)); } return B; };
/** who is left in the camp: where they wait, which way they look, what they do */
const FOLK = [['citizen', { coat: '#7a5a3c', legs: '#3c4452', hat: '#d9762e', hair: '#8a8580' }, 0, 1.0], ['citizena', { coat: '#4f6680', dress: '#3e4650', scarf: '#d9762e', hair: '#2a2024' }, 1, -1.0], ['citizena', { coat: '#7d7a4e', dress: '#4a4652', scarf: '#d9762e', hair: '#8a5a30' }, 2, .9], ['citizen', { coat: '#46546e', legs: '#5a4c40', shirt: '#b9c2c8', hat: '#d9762e', hair: '#6a3a22' }, 3, 0]];
export const folkOf = g => g.camped ||= FOLK.map(([id, l]) => new Citizen(g, [id, l]));
export const homeOf = i => i < 3 ? TENTS[i].clone().multiplyScalar(.80).add(V(TENTS[i].z, 0, -TENTS[i].x).setLength(1.2 * Math.sign(FOLK[i][3]))) : FOOT.clone().multiplyScalar(1.02).add(V(-1.9, 0, .2));
/** a patch of cold in the snow */
const patch = (g, p, r, life) => { let t = 0, e = 0; return { p, r, get on() { return t > .15 && t < life; }, step(dt) { t += dt; if ((e -= dt) < 0) { e = .55; g.fx.ring(ICE, p, r * .97, r, .75, { w: .07, pow: 1.2 }); g.fx.puff(p.clone().add(V(rand(-r, r) * .6, .2, rand(-r, r) * .6)), '#cfeaff', 2, 1.2, .4, .8, 1.1); for (let i = 0; i < 4; i++) { const a = rand(TAU), q = r * Math.sqrt(Math.random()); g.fx.sparks(V(p.x + Math.sin(a) * q, .1, p.z + Math.cos(a) * q), ICE, 1, 2.4, { dir: V(0, 1, 0), g: -1, life: 1 }); } } return t < life; } }; };
export class Frost {
  constructor(g) { this.g = g; this.k = 0; this.bit = false; this.L = []; this.tick = 0; this.relit = 0; this.told = 0; }
  get pace() { return this.bit ? C_().bite.pace : 1; }
  add(p, r = C_().zone.r, life = C_().zone.life) { const z = patch(this.g, p.clone().setY(0), r, life); this.L.push(z); return z; }
  /** air: how much the cold of the air alone fills in a second. Returns the dead fire he is standing beside, if any */
  step(dt, air) {
    const g = this.g, P = g.player, A = g.arena, N = C_(); this.L = this.L.filter(z => z.step(dt)); if (g.over || g.cine) return null; const inside = this.L.some(z => z.on && near(P.pos, z.p) < z.r); let i = -1; FIRES.forEach((p, j) => { if (near(P.pos, p) < N.fire.warm && (i < 0 || near(P.pos, p) < near(P.pos, FIRES[i]))) i = j; }); const lit = i >= 0 && A.fire[i].burn; this.warm = lit;
    this.k = clamp(this.k + dt * (lit ? -N.fire.melt : inside ? N.zone.fill : air)); if (!this.bit && this.k >= 1) { this.bit = true; g.hud.call('Congelamento', ICE); g.audio.glass(1.1); g.audio.hurt(); g.shake(.3); g.fx.glass(P.rig.world('chest'), FROST, 24, 7); if (!this.told++) g.hud.hint('Congelamento: vá até uma fogueira', ICE); } if (this.bit && this.k <= N.bite.until) { this.bit = false; g.hud.call('Aquecido de novo', FIRE, 1); g.audio.tone(420, 700, .3, .12, 'triangle', { wet: .4 }); }
    if (this.bit) { if (P.hp > N.bite.least) P.hp = Math.max(N.bite.least, P.hp - N.bite.drain * dt); if ((this.tick -= dt) < 0) { this.tick = .5; g.fx.puff(P.rig.world('chest'), '#cfeaff', 1, .5, .5, .7); } }
    // a dead fire: a moment beside it, with nothing else in hand, and it burns again
    const dead = i >= 0 && !lit && near(P.pos, FIRES[i]) < N.fire.near ? i : -1; if (dead >= 0 && (P.st === 'move')) { this.relit += dt; if (Math.random() < dt * 14) g.fx.sparks(FIRES[dead].clone().setY(.5), FIRE, 2, 4); if (this.relit > N.fire.light) { this.relit = 0; this.light(dead); } } else this.relit = Math.max(0, this.relit - dt * 2); return dead >= 0 ? dead : null;
  }
  light(i) { const g = this.g, f = g.arena.fire[i], p = FIRES[i].clone().setY(.6); f.burn = 1; g.fx.sparks(p, FIRE, 26, 7, { dir: V(0, 1, 0) }); lights.flash(p, FIRE, 14, .5, 1.3); g.audio.noise(.5, .35, 400, 1800, { Q: 1, a: .05 }); g.hud.call('A fogueira arde de novo', FIRE, 1); }
  out(i) { const g = this.g, f = g.arena.fire[i], p = FIRES[i].clone().setY(.5); f.burn = 0; g.fx.puff(p, '#8a90a4', 12, 1.2, 2, 1.4, 1.2); g.fx.chunks(p, 10, 5, '#4a3a34'); g.audio.noise(.7, .4, 3000, 500, { Q: .8, a: .02 }); g.hud.call('Uma fogueira apagou', ICE, 1); }
  show() { const k = this.k; gauges.set('me', 'frost', k > .02 || this.bit ? { label: 'Frio', k, state: this.bit ? 'bitten' : this.warm ? 'warm' : '', text: this.bit ? 'Congelamento' : 'Frio' } : null); }
  end() { gauges.set('me', 'frost'); this.L = []; }
}
export class Camp {
  constructor(g) { this.g = g; this.label = 'Eclipse'; this.k = 0; this.state = 'run'; this.text = ''; this.st = 'in'; this.t = this.et = 0; this.time = 0; this.wave = -1; this.left = 0; this.done = {}; this.tower = 1; this.frost = new Frost(g); this.jobs = []; this.calm = 5; this.downs = 0; this.saved = 0; this.reached = ''; this.lesson = null; const A = g.arena; A.resetTower(); A.e = A.eTo = 0; this.real = !!A.tower; }
  get entering() { return this.st === 'in'; } get staged() { return this.st === 'in' || this.g.over === 'exit' || !!this.fell; } get hush() { return this.st === 'in' || this.g.over === 'exit'; } get foes() { return this.sq?.live || [this.g.boss]; } get pace() { return this.frost.pace; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() { const g = this.g; this.built = true; this.sq = new Squad(g, 5, { down: B => this.down(B), hit: B => this.struck(B), hunt: (B, dt, go) => this.work(B, dt, go) }); this.sq.all.forEach(armed); this.folk = folkOf(g); this.folk.forEach((c, i) => { const p = homeOf(i); c.place(p, Math.atan2(-p.x, -p.z)); c.do(i === 1 ? 'huddle' : i === 0 ? 'cower' : 'stand'); }); this.next_(); }
  /** the next wave. The first three stand in the gates at once */
  next_() { const g = this.g, N = C_(); this.wave++; this.left = N.waves[this.wave]; this.gap = 0; this.calm = this.wave ? 3 : 6; this.w0 = this.time; if (this.wave) { g.hud.phaseCard([, 'A luz está indo embora', 'É quase noite'][this.wave], `Onda ${this.wave + 1} de 3`); g.audio.bell(); g.shake(.2); } this.tell(); }
  come() { const q = GATES[Math.floor(rand(3))], a = Math.atan2(q.x, q.z) + rand(-.06, .06), B = this.sq.send(V(Math.sin(a) * 19.5, 0, Math.cos(a) * 19.5), V(Math.sin(a) * 11.6, 0, Math.cos(a) * 11.6)); if (B) { this.left--; B.job = null; B.sent = 0; } return B; }
  tell() { const e = document.querySelector('#bn'), n = this.left + (this.sq?.live.length || 0); if (e) e.textContent = n > 1 ? `Soldados, ${n === 1 ? 'falta' : 'faltam'} ${n}` : n ? 'O último soldado' : 'O campo está em silêncio'; this.text = `Onda ${this.wave + 1} de 3`; }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq, A = g.arena, N = C_(); this.t += dt; S.step(dt); for (const c of this.folk) c.step(dt); if (this.st === 'in') return this.enter(dt); if (g.over) return;
    // the sky: a wave has its share of it, and runs faster through what is left once nobody stands in the field
    const quiet = !S.live.length && !this.left, end = (this.wave + 1) / 3; if (!g.player.on('tsukuyomi')) this.time = Math.min(end, this.time + dt / N.span[this.wave] / 3 * (quiet ? N.fast : 1)); this.k = this.time; A.eTo = .97 * this.time; this.state = this.jobs.length ? 'close' : 'run'; if (this.time >= end) { if (this.wave === 2) return this.clear(); this.next_(); }
    if (this.left > 0 && S.live.length < N.at[this.wave] && (this.gap -= dt) < 0) { if (this.come()) { this.gap = N.gapIn; g.audio.tone(220, 330, .5, .10, 'sawtooth', { a: .04, wet: .6 }); this.tell(); } }
    S.drill(dt, MOVES); this.assign(dt); const dead = this.frost.step(dt, N.air[this.wave]); this.prompt = null; if (dead !== null && this.frost.relit > .05) this.text = 'Acendendo a fogueira'; else this.text = `Onda ${this.wave + 1} de 3`;
    if (this.tower < .999) this.once('tip', 0, () => { }); this.once('tip1', 9, () => g.hud.hint('Um golpe detém quem vai atrás da torre ou das fogueiras', '#ffd9a8', 1)); this.errand(dt); this.bars();
  }
  bars() { gauges.set('boss', 'tower', { label: 'Torre', k: this.tower, state: this.jobs.some(B => B.job?.k === 'tower' && B.job.on) ? 'hurt' : '', text: this.tower < .35 ? 'Prestes a cair' : '' }); this.frost.show(); }
  /** one of them leaves the ring round the hero */
  assign(dt) {
    const g = this.g, S = this.sq, N = C_(), P = g.player.pos; this.jobs = S.live.filter(B => B.st === 'hunt'); if ((this.calm -= dt) > 0 || this.jobs.length >= N.gang[this.wave]) return; const L = S.live.filter(B => B.st === 'idle' && B !== S.token && (B !== g.boss || S.live.length === 1) && B.t > .4).sort((a, b) => near(b.pos, P) - near(a.pos, P)); const B = L[0]; if (!B || S.live.length < 2) return;
    const lit = FIRES.map((p, i) => i).filter(i => g.arena.fire[i].burn && !this.jobs.some(o => o.job.i === i)); const fire = lit.length > 1 && Math.random() < .42; if (!fire && this.jobs.some(o => o.job.k === 'tower')) { this.calm = 1; return; } B.job = fire ? { k: 'fire', i: lit.sort((a, b) => near(FIRES[a], B.pos) - near(FIRES[b], B.pos))[0], t: 0 } : { k: 'tower', t: 0 }; B.st = 'hunt'; B.t = 0; this.calm = N.calm; g.hud.hint(fire ? 'Um vai atrás de uma fogueira' : 'Um vai atrás da torre', '#ff8a90', 1); g.audio.tell(1);
  }
  work(B, dt, go) {
    const g = this.g, J = B.job, N = C_(), A = g.arena; if (!J || g.over) { B.st = 'idle'; B.t = 0; B.an.stop(.2); return; } const T = J.k === 'tower' ? FOOT : FIRES[J.i], R = J.k === 'tower' ? .7 : 1.45, d = near(B.pos, T); if (J.k === 'fire' && !A.fire[J.i].burn) { B.st = 'idle'; B.t = 0; B.job = null; B.an.stop(.2); return; }
    if (!J.on) { if (d > R) { go(T.x, T.z, 3.9); B.yaw = turnTo(B.yaw, Math.atan2(B.vel.x, B.vel.z), 9 * dt); return; } J.on = 1; J.t = 0; B.an.play(trooperClips[J.k === 'tower' ? 'hack' : 'douse']); }
    B.vel.multiplyScalar(Math.exp(-9 * dt)); const to = J.k === 'tower' ? TOWER : T; B.yaw = turnTo(B.yaw, Math.atan2(to.x - B.pos.x, to.z - B.pos.z), 9 * dt); const a = J.t; J.t += dt; if ((J.r = (J.r || 0) - dt) < 0) { J.r = .6; g.fx.ring(RED, B.pos, 1.1, 1.2, .55, { w: .10, pow: 1.4 }); }
    if (J.k === 'fire') { const s = Math.floor((a + .24) / .8) < Math.floor((J.t + .24) / .8); if (s) { g.fx.chunks(T.clone().setY(.4), 6, 5, '#dfe8f6'); g.fx.sparks(T.clone().setY(.5), FIRE, 10, 6); g.audio.punch(); A.fire[J.i].gutter = 1; } if (J.t > N.fire.stamp) { A.fire[J.i].gutter = 0; this.frost.out(J.i); B.st = 'idle'; B.t = 0; B.job = null; B.an.stop(.2); } return; }
    if (Math.floor((a + .53) / 1.15) < Math.floor((J.t + .53) / 1.15)) { const p = B.pos.clone().lerp(TOWER, .45).setY(1.2); this.tower = Math.max(0, this.tower - N.tower.blow); A.tower.k = this.tower; A.tower.hurt = 1; g.fx.chunks(p, 9, 6, '#7a5640'); g.fx.star(p, '#ffd9a8', 1.6, .12); g.fx.puff(p.setY(4.5), '#dfe8f6', 5, 1, 1, -.5); g.audio.punch(); g.audio.boom(.35); g.shake(.16); if (this.tower <= 0) this.fail(); else if (this.tower < .5) this.once('half', 0, () => g.hud.hint('A torre não aguenta muito mais', '#ff8a90')); }
  }
  struck(B) { if (B.st !== 'hunt') return; const J = B.job; B.job = null; if (J?.k === 'fire') this.g.arena.fire[J.i].gutter = 0; if (J?.on) { this.saved++; this.g.hud.call(J.k === 'tower' ? 'Longe da torre' : 'A fogueira está salva', '#ffd890', 1); } B.set('stagger', 'stagA'); }
  down(B) { this.downs++; this.struckJob(B); this.gap = Math.max(this.gap, .8); this.tell(); this.g.fx.puff(B.pos.clone().setY(.4), '#dfe8f6', 6, 1, 1, .6); } struckJob(B) { if (B.job?.k === 'fire') this.g.arena.fire[B.job.i].gutter = 0; B.job = null; }
  /** a planted glaive: the cold spreads from where the hero stood */
  freeze(p) { const g = this.g; if (!this.built) return; g.fx.glass(p.clone().setY(.4), FROST, 26, 8); g.fx.crack(p, C_().zone.r * .8, 5, ICE); g.audio.glass(.9); g.shake(.2); this.frost.add(p); this.once('cold', 0, () => g.hud.hint('Fora do círculo: o frio morde', ICE, 1)); }
  /** the folk of the camp look after the fires too, slowly */
  errand(dt) { const g = this.g; if (this.run_) { const c = this.run_; if (!c.away) return; c.away = false; c.st = 'stand'; c.t = 0; c.fig.group.visible = true; if (c.back) { this.run_ = null; c.back = 0; c.do('stand'); c.yaw = Math.atan2(-c.pos.x, -c.pos.z); return; } if (!g.arena.fire[c.i].burn) this.frost.light(c.i); c.back = 1; c.flee([c.home]); return; } if ((this.idleT = (this.idleT || 8) - dt) > 0) return; this.idleT = 5; const i = FIRES.findIndex((p, j) => !g.arena.fire[j].burn && !this.jobs.some(o => o.job.i === j) && near(p, g.player.pos) > 3); if (i < 0) return; const c = this.folk[2]; c.i = i; c.back = 0; c.home = c.pos.clone(); this.run_ = c; c.flee([FIRES[i].clone().add(c.pos.clone().sub(FIRES[i]).setLength(1.3))]); this.idleT = 9; }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); } hit() { } won() { }
  /** out of the mine and into the noise */
  enter(dt) {
    const g = this.g, P = g.player, t = this.t; g.cine = true; this.once('set', 0, () => { P.pos.set(-1.2, 0, 3.2); P.yaw = .3; P.toMove(); g.camYaw = 0; g.hud.cine(true); g.hud.talk(); g.audio.music(-1); g.audio.bell(); }); P.vel.set(0, 0, 0);
    this.once('say', .5, () => g.hud.talk(HEROES[P.id].name, 'A Lua está se movendo. Eles querem a torre no chão antes que ela chegue.')); this.once('bell', 1.7, () => { g.audio.bell(); g.shake(.2); }); for (const [i, s] of [2.0, 2.5, 3.0].entries()) this.once('c' + i, s, () => { const q = GATES[[0, 1, 2][i]], B = this.sq.send(q.clone().multiplyScalar(19), q.clone().multiplyScalar(9.5)); if (B) { this.left--; B.job = null; } g.audio.tone(220, 330, .5, .10, 'sawtooth', { a: .04, wet: .6 }); });
    this.once('card', 3.0, () => { g.hud.talk(); g.hud.phaseCard(...g.boss.C.phases[0]); this.tell(); }); this.once('go', 4.6, () => this.begin());
  }
  begin() { const g = this.g; if (!this.built) this.build(); this.st = 'fight'; this.t = 0; this.done = {}; g.cine = false; g.hud.cine(false); g.hud.talk(); g.lock = true; g.input.flush(); this.sq.rest = .8; g.audio.music(1); this.tell(); } resume() { this.begin(); }
  fail() { const g = this.g, A = g.arena; if (g.over) return; this.fell = .001; A.tower.fall = .02; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.lesson = ['A torre caiu', 'Sem o telescópio ninguém sabe quando a fenda vai abrir. Quando um soldado vira as costas para você, está indo atrás da torre: qualquer golpe o traz de volta.']; this.reached = `Onda ${this.wave + 1} de 3`; g.over = 'lose'; g.endT = 0; g.cine = true; g.hud.cine(true); g.clearHazards(); g.audio.music(-1); g.audio.boom(1.4); g.audio.break_(); g.slow(.5, .6); this.folk.forEach(c => c.do('cower')); }
  clear() { const g = this.g; if (g.over) return; this.k = 1; this.et = 0; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); gauges.clear(); g.player.toMove(); for (const B of this.sq.live) { B.job = null; B.atk = null; B.an.stop(.3); B.st = 'gone_'; } }
  /** the last edge of the Sun goes. What opens under it takes the soldiers first */
  frame(dt) {
    const g = this.g, A = g.arena, f = g.fx, t = this.et += dt, on = (k, at, fn) => this.once('x' + k, at, fn, t); g.player.vel.multiplyScalar(Math.exp(-5 * dt)); on('dim', .2, () => { A.eTo = 1; g.audio.noise(3, .25, 900, 80, { Q: 1, a: 1.2, wet: .7 }); }); on('bell', 1.5, () => { g.audio.bell(); g.shake(.3); g.hud.phaseCard('Totalidade', 'O Sol sumiu'); }); on('tick', 2.5, () => { g.audio.tone(1700, 1650, .04, .16, 'square', { wet: .6 }); });
    on('tear', 3.2, () => { A.tearTo = 1; A.pull = 1; const c = BREACH.clone().setY(3); f.burst(c, { a: '#8ff0ff', b: '#3a1a7a', hot: '#ffffff', style: 3 }, 3); f.ring(ICE, c, .4, 9, .6, { up: true, face: BREACH.clone().normalize().negate(), w: .16 }); lights.flash(c, ICE, 26, .9, 1.6); g.audio.thunder?.(1); g.audio.glass(1.5); g.audio.boom(1.4); g.shake(1); g.impact(.7, '#ffffff', c); });
    if (t > 3.4) for (const B of this.sq.all) { if (B.out || B.dead) continue; const d = BREACH.clone().sub(B.pos).setY(0), l = d.length(), u = t - 3.4; B.yaw = Math.atan2(d.x, d.z) + Math.PI; B.pos.addScaledVector(d.normalize(), Math.min(l, dt * u * 14)); B.alt = Math.min(2.6, u * u * 1.2); if (l < 1 && !B.taken) { B.taken = 1; B.out = true; B.alt = 0; B.taken = 0; f.glass(BREACH.clone().setY(2.6), FROST, 18, 6); g.audio.vanish(); } }
    on('dark', 5.6, () => g.hud.dark(true)); return t > 6.5;
  }
  cam() {
    const g = this.g; if (this.fell) return { pos: V(-1, 2.0, -1.5), look: TOWER.clone().setY(3.2), fov: 60, kp: 4 }; if (this.st === 'in') { const t = this.t, u = smooth(0, 2.2, t), v = smooth(2.0, 3.4, t); return { pos: V(lerp(lerp(4.6, 3.0, u), 2.4, v), lerp(lerp(1.5, 1.9, u), 2.2, v), lerp(lerp(9.5, 8.4, u), -3.6, v)), look: V(lerp(-.6, -.6, u), lerp(3.4, 1.3, v), lerp(-6, 8, v)), fov: 56, kp: 4 }; }
    const t = this.et, u = smooth(2.6, 3.6, t); return { pos: V(lerp(1.4, 2.4, u), lerp(1.0, 1.7, u), lerp(5.5, 2.2, u)), look: V(lerp(-.7, BREACH.x * .8, u), lerp(4.0, 2.9, u), lerp(-6, BREACH.z, u)), fov: lerp(52, 60, u), kp: 4 };
  }
  next() { return this.g.setup.mode === 'duel' ? null : { boss: 'hooded', arena: 'warcamp', retry: 'Tentar de novo a partir do Encapuzado', tower: this.tower }; }
  card() { return { title: 'O Sol sumiu', line: 'A torre continua de pé.', rows: [['Soldados vencidos', this.downs], ['Torre restante', Math.round(this.tower * 100) + '%']], rank: 1 }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); for (const c of this.folk) c.render(dt); }
  dispose() { this.frost.end(); gauges.clear(); if (!this.built) return; this.sq.dispose(); for (const B of this.sq.all) { B.alt = 0; B.job = null; } for (const c of this.folk) c.fig.group.visible = false; this.built = false; }
}
