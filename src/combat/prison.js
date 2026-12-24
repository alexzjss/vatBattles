// The Buried Prison, first part: down seven turns of stair with something in the dark for company. No boss yet: gates, levers, a torture chamber and torches to keep lit.
// Descend is a task like Ritual (ritual.js lists the names Game calls). use(): the heavy button near something he can work. 
import { V, clamp, damp, dampAngle, lerp, rand, smooth, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js';
import { Haunt, rattle } from './haunt.js'; import { Unbound } from './x09.js'; import { MID, WALL, R0, R1, FLAT, HOLD, HOLD1, END, DARK, GATES, ROOMS, ESCAPED, WATCHED, bay, stairY, turnOf } from '../world/prison.js';
const T = () => TUNE.prison, COLD = '#cfe0ff', SHADE = '#0d0a12', DUST = '#4a443e', [HALL, LAIR] = ROOMS, NAME = { sun: 'o sol', moon: 'a lua', eye: 'o olho' }, COUNT = ['', 'Um traço', 'Dois traços', 'Três traços'];
export class Descend extends Haunt {
  constructor(g, leg) {
    super(g); this.leg = leg; this.solo = true; this.alone = true; this.staged = true; this.state = 'run'; this.label = 'Volta 1 de 7'; this.text = ''; this.k = 0; this.t = 0; this.off = 0; this.still = 9; this.fear = 0; this.beat_ = 4; this.drip = 1; this.lesson = null;
    const N = ['sun', 'moon', 'eye'].sort(() => Math.random() - .5); this.order = N; g.arena.tally(Object.fromEntries(N.map((s, i) => [s, i + 1]))); this.pulled = []; this.bolts = [1, 0, 0]; this.maiden = 0; this.crank = 0; this.rushIn = 7; this.tr = g.arena.track; this.place(leg?.at || 0);
  }
  /** where he starts: 0 the top, or the angle of a checkpoint with everything above it already done */
  place(at) { const A = this.g.arena; this.tr.reset(at); this.from = at; if (!at) return; for (const q of A.gates) if (q.a < at) q.k = q.want = 1; A.levers.slice(0, 4).forEach(l => { l.k = l.want = 1; }); if (at > HOLD1) { this.maiden = 3; A.openTo = A.open_ = 1; A.handle.visible = false; A.levers[6].arm.visible = true; this.bolts = [1, 1, 1]; A.lamps.forEach(l => { l.on = 1; }); } }
  /** the battle opens on the stair itself */
  stand() { const g = this.g, P = g.player; g.cine = true; g.hud.cine(true); if (!this.from) { g.audio.music(-1); g.camPos.set(6.5, 1.3, 5.5); document.querySelector('#phase').className = ''; } g.lock = false; P.toMove(); P.alt = P.valt = 0; this.tr.at(this.tr.a, MID, P.pos); const d = this.tr.dir(); P.yaw = g.camYaw = Math.atan2(d.x, d.z); for (const c of P.fig.cloths) c.ready = false; this.ready = 1; }

  get edge() { return this.tr.room ? R0 - .7 : 0; }

  // ---- the loop ----
  step(dt) {
    const g = this.g, P = g.player, B = g.boss, A = g.arena, tr = this.tr; if (!this.ready) this.stand(); this.t += dt; B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); g.lock = false; B.alt = 0; B.pos.copy(P.pos).addScaledVector(yawDir(P.yaw), 9); // so that rushes and blows go where he looks
    this.tick(dt); this.prompt = null; if (g.over) return; const a = tr.a;
    if (this.t > (this.from ? .8 : 3.2)) this.once('go', () => { g.cine = false; g.hud.cine(false); g.input.flush(); g.hud.phaseCard(this.from ? this.leg.card : 'Sete voltas abaixo', 'A Prisão Soterrada'); }); if (!this.from && this.t > .5) this.once('door', () => { g.audio.boom(1.2); rattle(g.audio, 1); g.shake(.5); });
    this.near = this.t > 1 && P.st !== 'dead' ? this.find() : null; if (this.near) this.prompt = 'heavy|' + this.near.text; this.read(dt); this.sights(a); if (a > DARK[0] && a < DARK[1]) this.gloom(dt); if (tr.room === HALL || this.maiden && a > HOLD && a < HOLD1) this.chamber(dt); if (this.lunge) this.lungeStep(dt); this.bottom(); this.sound(dt); this.tell(a);
  }
  tell(a) { const n = turnOf(a), dark = a > DARK[0] && a < DARK[1]; this.label = dark ? 'Escuridão' : `Volta ${n} de 7`; if (dark) { this.k = this.fear; this.state = this.fear > .6 ? 'close' : 'run'; this.text = this.fear > .6 ? 'Está perto' : `Volta ${n} de 7`; return; } this.k = clamp(-stairY(a) / 44.8); this.state = 'run'; const f = this.g.arena.notes.filter(q => q.seen).length; this.text = a < GATES[0] ? 'Ache um jeito de descer' : a < GATES[1] ? `Símbolos encontrados: ${f} de 3` : a < HOLD - .3 ? 'Continue descendo' : a < GATES[2] ? 'Câmara de tortura' : a < DARK[0] ? 'As grades tortas' : 'O fundo'; }
  /** what the heavy button would work from where he stands */
  find() {
    const g = this.g, A = g.arena, P = g.player.pos, tr = this.tr, by = (o, r) => Math.hypot(P.x - o.x, P.z - o.z) < r, L = A.levers, on = (l, r = 1.75) => Math.abs(l.a - tr.a) < .5 && by(l.pos, r); if (g.cine || this.lunge?.st === 'run') return null;
    if (on(L[0]) && !L[0].want) return { text: 'Puxar a alavanca', go: () => this.first() }; if (A.gates[1].want < 1) for (const l of L.slice(1, 4)) if (on(l, 1.05) && !l.want) return { text: `Puxar a alavanca ${NAME[l.sym].replace(/^o /, 'do ').replace(/^a /, 'da ')}`, go: () => this.symbol(l) };
    if (tr.room === HALL) { for (const l of L.slice(4, 7)) if (by(l.pos, 1.7)) { const i = L.indexOf(l) - 4; if (A.gates[2].want) return null; if (i === 2 && this.maiden < 2) return this.maiden ? { text: 'Falta o cabo', go: () => this.say('', 'O cabo foi arrancado. Deve estar por aqui.') } : { text: 'Falta o cabo', go: () => { this.g.audio.ui(2); this.say('', 'O cabo foi arrancado. Tente as outras.'); } }; return { text: i === 2 && this.maiden === 2 ? 'Encaixar o cabo' : 'Puxar a alavanca', go: () => this.bolt(i) }; } if (by(A.maidenAt, 2.1) && this.maiden === 1) return { text: 'Pegar o cabo', go: () => { this.maiden = 2; A.handle.visible = false; rattle(g.audio, .5, 3); g.audio.ui(1); this.say('', 'Um cabo de alavanca. Uma das alavancas está sem o dela.'); } }; }
    if (tr.a > DARK[0] - .5 && tr.a < DARK[1]) { const f = A.fire.find(q => !q.on && !q.room && Math.abs(q.a - tr.a) < .4 && Math.hypot(q.p.x - P.x, q.p.z - P.z) < 2.6); const w = L[7]; if (on(w, 1.9) && A.gates[3].want < 1 && (!f || f.a > w.a - .3 && this.fear < .5)) return { text: 'Girar a roda', go: () => this.turn() }; if (f) return { text: 'Acender a tocha', go: () => this.kindle(f) }; } return null;
  }
  use(I) { if (!this.near || !I.buffered('heavy') || !['move', 'dodge'].includes(this.g.player.st)) return false; I.consume('heavy'); this.near.go(); this.near = null; return true; }
  open(i, dt = .35) { this.later(dt, () => { const g = this.g, q = g.arena.gates[i]; q.want = 1; rattle(g.audio, 1, 16); g.audio.noise(1.7, .35, 180, 320, { Q: 1.5, a: .1, wet: .6 }); g.shake(.25); this.later(1.6, () => { g.audio.boom(.4); g.shake(.2); }); }); }
  clunk() { const g = this.g; g.audio.guard(); g.audio.noise(.25, .3, 300, 120, { Q: 1, wet: .5 }); g.shake(.12); g.input.rumble(.4, .3, 90); }

  // ---- first turns: a lever, and three symbols in the right order ----
  first() { const g = this.g; g.arena.levers[0].want = 1; this.clunk(); this.open(0); this.later(1.9, () => { rattle(g.audio, .8, 12); this.say('', 'Lá no fundo, algo responde. Correntes.', 3.6); }); }
  symbol(l) {
    const g = this.g, A = g.arena; l.want = 1; this.clunk(); this.pulled.push(l.sym); const i = this.pulled.length - 1; if (this.pulled[i] === this.order[i]) { lights.flash(l.pos.clone().setY(1.9), COLD, 5, .5, .8); g.audio.tone(330 + i * 110, 330 + i * 110, .7, .14, 'triangle', { wet: .7 }); if (i === 2) { this.open(1); this.g.hud.call('O portão se abre', COLD, 1); } return; }
    this.later(.35, () => { this.pulled = []; for (const q of A.levers.slice(1, 4)) q.want = 0; g.audio.boom(.6); rattle(g.audio, 1, 9); g.shake(.4); g.hud.call('Ordem errada', '#ff8a90', 1); this.gutter(l.a, 5); this.say('', 'Os traços sob cada símbolo dizem quando ele vem. Olhe dentro das celas.', 5); this.strike(1.0); });
  }
  /** torches near an angle choke for a while */
  gutter(a, t) { for (const f of this.g.arena.fire) if (Math.abs(f.a - a) < 1.8) { f.gutter = 1; f.on = .16; this.later(t, () => { f.gutter = 0; if (!f.out) f.on = 1; }); } }
  /** symbols light up when he stands in front of their cell */
  read(dt) { const A = this.g.arena; for (const n of A.notes) { const on = Math.abs(n.a - this.tr.a) < .30 && this.tr.r > MID - 1.4; n.glow = damp(n.glow, on ? 1 : n.seen ? .35 : 0, 4, dt); if (on && n.glow > .4 && !n.seen) { n.seen = 1; this.g.audio.tone(494, 494, .9, .10, 'triangle', { wet: .8 }); } if (on && n.glow > .5 && this.shown !== n) { this.shown = n; this.say('Riscado na parede', `${NAME[n.sym][0].toUpperCase() + NAME[n.sym].slice(1)}. ${COUNT[n.n]}.`, 3.4); } if (!on && this.shown === n) this.shown = null; } }

  // ---- what follows him ----
  /** glimpses, each of them once */
  sights(a) {
    const g = this.g, A = g.arena, tr = this.tr, w = this.prowler, busy = this.lunge || w.show; if (busy && !this.glimpse) return;
    if (this.glimpse) { const q = this.glimpse; q.t += this.g.rdt ? 1 / 120 : 0; if (q.t > q.dur || q.end?.()) { q.off?.(); w.drop(); this.glimpse = null; } else q.fn?.(q.t); return; }
    if (a > bay(4) && a < bay(8)) this.once('across', () => { const at = a + Math.PI + .35; this.see(3.4, () => { w.put(tr.at(at, R0 + .9), at - Math.PI / 2 - .7, at); w.look = 1; rattle(g.audio, .5, 8); }, t => { w.look = t < 1.3 ? 1 : .25; if (t > 1.3) { const d = tr.dir(w.a); w.yaw = Math.atan2(d.x, d.z); w.a += 4.6 / 120 / MID; tr.at(w.a, lerp(R0 + .9, MID, clamp(t - 1.3)), w.pos); w.anV = d.multiplyScalar(4.6); } }); });
    if (a > bay(WATCHED - 2.6) && a < bay(WATCHED + .5)) this.once('cell', () => { const at = bay(WATCHED); this.see(14, () => { w.put(tr.at(at, WALL + 1.3), at + Math.PI, at); w.look = 0; }, t => { const d = Math.abs(tr.a - at); w.look = d < .42 ? 1 : 0; }, () => { if (tr.a > at - .16) { this.once('gasp', () => { rattle(g.audio, 1.2, 14); g.audio.noise(.8, .35, 260, 90, { Q: 1.5, a: .05, wet: .7 }); g.shake(.35); w.smoke(12); this.gutter(at, 3); this.later(.8, () => this.say('', 'A cela está vazia. A tranca nunca foi fechada.', 3.6)); }); return true; } }); });
    if (a > bay(34) && a < bay(37)) this.once('under', () => { const at = a + 1.2; this.see(1.5, () => { w.put(tr.at(at, R1 - .5), at + 1.9, at); w.look = .9; rattle(g.audio, 1, 9); }, () => { w.a += 7.5 / 120 / MID; tr.at(w.a, R1 - .6, w.pos); const d = tr.dir(w.a); w.yaw = Math.atan2(d.x, d.z); w.anV = d.multiplyScalar(7.5); }, () => w.a > HOLD - .1); });
    if (a > bay(ESCAPED) - .3) this.once('bent', () => { this.say('Cela X09', 'As grades estão tortas para fora. O que estava aqui saiu por conta própria.', 5); g.audio.tone(62, 58, 2.4, .3, 'sawtooth', { a: .5, wet: .7 }); });
    if (a > DARK[0] - .5) this.once('dark', () => { g.audio.noise(1.4, .4, 700, 120, { Q: .8, a: .1, wet: .7 }); rattle(g.audio, .8, 10); this.say('', 'Daqui para baixo não há luz. Ele não chega perto do fogo: acenda as tochas.', 5.5); });
  }
  see(dur, on, fn, end, off) { this.glimpse = { t: 0, dur, fn, end, off }; const w = this.prowler; w.eyesOnly = false; on(); w.anV = null; }
  // ---- the torture chamber ----
  chamber(dt) {
    const g = this.g, A = g.arena; this.once('hall', () => { this.check(HOLD + .5, 'Câmara de tortura', 'da câmara de tortura'); this.say('', 'Três lâmpadas sobre o portão, três alavancas pela sala.', 5); g.audio.tone(55, 52, 3, .3, 'sawtooth', { a: .8, wet: .8 }); this.rushIn = 9; });
    if (A.gates[2].want) return; if (!this.lunge && (this.rushIn -= dt) < 0) this.strike(0);
  }
  /** each lever turns its own lamp and the ones beside it */
  bolt(i) {
    const g = this.g, A = g.arena, l = A.levers[4 + i]; if (i === 2 && this.maiden === 2) { this.maiden = 3; l.arm.visible = true; this.clunk(); this.say('', 'Encaixou.', 2); return; } l.want = l.want ? 0 : 1; this.clunk(); rattle(g.audio, .6, 5); const N = [[0, 1], [0, 1, 2], [1, 2]][i]; for (const k of N) this.bolts[k] ^= 1; this.lamp(); this.once('maiden', () => this.later(.7, () => { this.maiden = 1; A.openTo = 1; g.audio.boom(.7); g.audio.noise(1.1, .4, 900, 240, { Q: 7, a: .05, wet: .7 }); g.shake(.45); const p = A.maidenAt.clone().setY(1.2); g.fx.puff(p, DUST, 9, 1.2, 2.2, .7); this.say('', 'A donzela de ferro está aberta. Não há ninguém dentro.', 4); }));
    if (this.bolts.every(Boolean)) { g.hud.call('O portão se abre', COLD, 1); this.open(2, .5); g.audio.bell(); }
  }
  lamp() { const A = this.g.arena; A.lamps.forEach((l, i) => { l.on = this.bolts[i]; }); }

  // ---- the dark turns ----
  gloom(dt) {
    const g = this.g, A = g.arena, a = this.tr.a, D = T().dark; this.once('gloom', () => { this.check(DARK[0] - .12, 'Sem luz lá embaixo', 'da descida no escuro'); g.audio.music(-1); }); const f = A.fire.reduce((m, q) => q.on > .5 && !q.room ? Math.min(m, Math.abs(q.a - a) * MID) : m, 99), safe = f < D.reach; if (this.lunge) return; this.fear = clamp(this.fear + dt * (safe ? -1 / D.calm : 1 / (D.fill * (g.diff.dmg > 1 ? .85 : g.diff.dmg < 1 ? 1.3 : 1)))); 
    if (this.fear > .35 && (this.beat_ -= dt * (1 + this.fear * 2)) < 0) { this.beat_ = 1.6; g.audio.tone(58, 40, .16, .5 * this.fear); g.audio.tone(52, 38, .18, .4 * this.fear, 'sine', { at: .2 }); if (this.fear > .5) rattle(g.audio, this.fear * .7, 5); }
    if (a > bay(66)) this.once('breath', () => { for (const q of A.fire) if (q.a > DARK[0] && q.a < DARK[1]) q.on = 0; this.fear = Math.max(this.fear, .5); g.audio.noise(1.6, .5, 500, 90, { Q: .8, a: .15, wet: .8 }); rattle(g.audio, 1.1, 12); g.shake(.3); this.say('', 'Algo soltou o ar, e todas as tochas se apagaram.', 3.6); });
    const w = this.prowler; if (!this.glimpse && this.fear > .45) { if (!w.show || !w.eyesOnly) { w.eyesOnly = true; const at = Math.min(a + 10 / MID, END); w.put(this.tr.at(at, MID + rand(-1.4, 1.4)), 0, at); } w.look = clamp((this.fear - .45) * 2.4); const at = a + lerp(10, 6, this.fear) / MID; w.a = at; this.tr.at(at, Math.hypot(w.pos.x, w.pos.z) || MID, w.pos); const d = g.player.pos.clone().sub(w.pos); w.yaw = Math.atan2(d.x, d.z); } else if (w.eyesOnly && w.show && !this.glimpse) { w.look = 0; if (w.glow < .05) w.drop(); }
    if (this.fear >= 1) { w.drop(); w.eyesOnly = false; this.strike(0); }
  }
  kindle(f) { const g = this.g; f.on = 1; g.audio.noise(.6, .35, 500, 1800, { Q: .8, a: .05 }); const p = f.p.clone(); p.y += g.arena.scene.position.y; g.fx.sparks(p, '#ffb060', 14, 4, { life: .6 }); lights.flash(p, '#ff9a4a', 9, .5, 1.4); this.fear = Math.min(this.fear, .35); this.later(T().dark.burn, () => { f.on = 0; }); }
  turn() { const g = this.g, l = g.arena.levers[7]; this.crank++; this.crankT = 0; l.want = this.crank / 4; this.clunk(); rattle(g.audio, .8, 6); g.arena.gates[3].want = this.crank >= 4 ? 1 : this.crank * .12; if (this.crank >= 4) { g.hud.call('O portão se abre', COLD, 1); this.open(3, 0); this.later(2.2, () => this.say('', 'Há luz no fundo, e não é fogo.', 4)); } else { g.hud.call(`${this.crank} de 4`, '#f3e9da', 1); g.player.vel.set(0, 0, 0); this.fear = Math.min(.95, this.fear + .10); } }

  // ---- the bottom ----
  bottom() { if (this.tr.a < END + .1) return; const g = this.g, A = g.arena, w = this.prowler; this.once('lair', () => { w.drop(); this.lunge = this.glimpse = null; w.eyesOnly = false; const d = A.den, o = Math.atan2(d.x, d.z); w.put(V(d.x, 0, d.z), o + Math.PI, END); w.kneel(true); w.look = 0; w.bound = 1; g.audio.tone(110, 110, 3, .14, 'triangle', { a: .8, wet: .9 }); g.audio.tone(165, 165, 3, .10, 'triangle', { a: 1, wet: .9 }); }); if (this.tr.room === LAIR && g.player.pos.distanceTo(V(A.stoneAt.x, 0, A.stoneAt.z)) < 3.4) this.finish(); }
  finish() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.hud.cine(true); g.hud.talk(); this.hush = true; }
  frame(dt) { const g = this.g, w = this.prowler, t = this.et += dt, on = (k, at, fn) => { if (t > at) this.once(k, fn); }; g.player.vel.multiplyScalar(.9); on('e1', .9, () => rattle(g.audio, .7, 8)); on('e2', 2.0, () => { w.look = 1; g.audio.noise(1.6, .3, 150, 60, { Q: 1, a: .3, wet: .8 }); this.say('', 'As correntes dele chegam até o topo. Ele esteve ao seu lado a descida inteira.', 3.4); }); on('e3', 5.0, () => { rattle(g.audio, 1.5, 20); g.audio.boom(1.2); g.shake(.6); w.kneel(false); }); on('e4', 5.9, () => g.hud.dark(true)); return t > 7.4; }
  next() { return { boss: 'x09', arena: 'den', task: Unbound, retry: 'Tentar de novo a partir do Módulo T' }; } won() { } hit() { } fell() { }
  check(at, card, name) { this.g.mark = { boss: 'prison', arena: 'prison', at, card, retry: `Tentar de novo a partir ${name}` }; this.reached = card; this.lesson = ['A escuridão fica com você', card === 'Câmara de tortura' ? 'Observe como ele se move antes de vir. Apare, ou golpeie quando ele chegar até você.' : 'Ele foge do fogo. Acenda uma tocha, corra até a próxima e aprenda o momento em que ele dá o bote.']; }

  sound(dt) { const g = this.g; if ((this.drip -= dt) < 0) { this.drip = rand(1.4, 5); const f = rand(900, 1700); g.audio.tone(f, f * 1.5, .06, .05, 'sine', { wet: 1 }); if (Math.random() < .22) rattle(g.audio, rand(.12, .3), 5); if (Math.random() < .18) g.audio.noise(2.6, .07, 160, 110, { Q: 3, a: .9, wet: .8 }); } }
  render(dt) {
    const s = this.g.state, w = this.g.prowler; if (s !== 'fight' && s !== 'end') { w?.drop(); return; } if (this.done.lair && w) { const A = this.g.arena, up = A.scene.position.y; w.pos.setY(0); w.vel.set(0, 0, 0); w.render(dt); for (const c of w.chains) c.visible = false; A.bonds.forEach((b, i) => { const p = w.rig.world(i ? 'haR' : 'haL'); p.y -= up; b.at = p; }); }
    else if (w) { const v = w.anV; if (v && w.vel.lengthSq() < .01) { w.vel.copy(v); const p = w.pos.clone(); w.render(dt); w.pos.copy(p); w.vel.set(0, 0, 0); } else w.render(dt); }
    // fire lights him a little when he passes under it
    const P = this.g.player.pos, A = this.g.arena; let b = null, m = 5.5; for (const f of A.fire) { const y = f.p.y + A.scene.position.y; if (f.lit < .2 || Math.abs(y - 2.4) > 2) continue; const d = Math.hypot(f.p.x - P.x, f.p.z - P.z); if (d < m) { m = d; b = f; } } if (b) { const L = this.lamp_ && this.lamp_.mine === this ? this.lamp_ : this.lamp_ = lights.flash(P, '#ff9a4a', 6, .3, .5); L.mine = this; L.life = L.max = .3; L.r = 7; L.col.set('#ff9a4a').multiplyScalar(.2 * b.lit); L.pos.set(b.p.x, b.p.y + A.scene.position.y, b.p.z); }
  }
  dispose() { document.querySelector('#talk')?.classList.remove('up'); this.g.prowler?.drop(); if (this.g.prowler) this.g.prowler.kneel(false); for (const b of this.g.arena.bonds || []) b.at = null; }
  /** behind him on the stair, free to look around; on the round floors it turns with the stick alone */
  cam() {
    const g = this.g, tr = this.tr, P = g.player, I = g.input, dt = g.rdt, A = g.arena; if (g.over === 'exit') { const t = this.et, d = A.den.clone().setY(0).normalize(), s = V(-d.z, 0, d.x), u = smooth(0, 5, t); return { pos: d.clone().multiplyScalar(lerp(-2.6, 3.7, u)).addScaledVector(s, lerp(2.6, 1.0, u)).setY(lerp(1.9, 1.15, u)), look: d.clone().multiplyScalar(7.4).setY(lerp(1.5, .95, u)), fov: 46, kp: 3 }; }
    if (!this.from && this.t < 2.6 && !this.done.go) { const q = tr.at(.62, R0 + .9), o = this.t / 2.6; q.y = 1.5 + o * .7; return { pos: q, look: tr.at(-.42 + o * .3, MID).setY(1.5 - o * .3), fov: 54, kp: this.t < .1 ? 60 : 3 }; }
    const yaw = g.camYaw, run = Math.hypot(P.vel.x, P.vel.z); this.roam(dt); let up = .0;
    if (tr.room) this.off = null;
    else { g.camYaw = yaw; const d = tr.dir(tr.a + .30), want = Math.atan2(d.x, d.z); if (this.off === null) this.off = wrap(g.camYaw - want); this.off = wrap(this.off - I.look.x * 3 * dt); if (this.still > .8 && run > 2 && P.vel.dot(tr.dir()) > 0) this.off = damp(this.off, 0, 2.2, dt); g.camYaw = want + this.off; up = Math.cos(this.off) * PITCHK; }
    const f = yawDir(g.camYaw), r = V(-f.z, 0, f.x), D = 4.7, pos = P.pos.clone().addScaledVector(f, -D).addScaledVector(r, tr.room ? -.45 : -.9), y = 2.35 + g.orb[1] * 2.6; pos.y = y + up * D * .9; let l = Math.hypot(pos.x, pos.z), m = WALL - 1.2; if (tr.room) { const q = tr.room, o = wrap(Math.atan2(pos.x, pos.z) - q.mid); m = o < -q.half && o > -q.half - 2.6 ? R0 - .4 : WALL - .8; if (q === LAIR && tr.r < R0) m = R0 - .8; } if (l > m) { const lost = l - m; pos.x *= m / l; pos.z *= m / l; pos.y += Math.min(1.1, lost * .35); }
    const look_ = P.pos.clone().addScaledVector(f, 3.2); look_.y = 1.15 - up * 3.2 - g.orb[1] * 1.2; return { pos, look: look_, fov: 58, kp: 10 };
  }
}
const PITCHK = 6.4 / TAU / MID;
