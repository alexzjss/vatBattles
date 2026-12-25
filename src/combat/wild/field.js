// Three heroes on the field at once: what every part of the open world shares (the land in task.js, the two great fights in bosses.js). A task like Ritual (ritual.js lists the names Game calls).
//   mates       the two who are not played (allies.js), by id. standing: those on their feet, here
//   swap(id)    the player becomes him, there and then: assist buttons, or by itself when the one played falls (fallen)
//   shot()      a camera of its own for a moment, with the fight held
import { V, clamp, damp, wrap, yawDir } from '../../core/math.js'; import { HEROES, TUNE } from '../tuning.js'; import { dress } from '../../characters/roster.js'; import { ITEMS } from '../gear.js'; import { Ally } from './allies.js'; import { KINDS } from './foes.js'; import { load, save, TEAM } from './save.js'; import { knows, lend, take, MATS, carries } from './progress.js'; import { Panel } from '../../ui/wild.js';
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), GOLD = '#ffd27a', PALE = '#eef2ff', DEEP = new Set(['exec', 'ult', 'chase', 'toss', 'suplex', 'wakaze', 'clash', 'rush', 'awaken', 'zip', 'riposte', 'air']);
export class Field {
  constructor(g, leg) {
    this.g = g; this.leg = leg || {}; this.A = g.arena; this.S = load(); this.k = 1; this.state = 'run'; this.label = ''; this.text = ''; this.idle = true; this.t = 0; this.done = {}; this.later_ = []; this.lines_ = []; this.mates = {}; this.coolS = 0; this.camYaw = Math.PI; this.orb = [0, .1]; this.weak = 0; this.dim = 0; lend(); g.down = []; g.setup.team = [g.player.id, ...TEAM.filter(id => id !== g.player.id)]; g.mark = null; this.suit(); this.panel = new Panel(this); this.seenP = 0; this.pace = 1;
  }
  // ---- small things ----
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  later(s, fn) { this.later_.push([this.t + s, fn]); }
  say(who, line, s = 3.2) { this.g.hud.talk(who ? HEROES[who]?.name || who : HEROES[this.g.player.id].name, line); this.mute = s; }
  /** words one after the other: [who, line, seconds]. who: a hero's id, any name, or '' for the one played */
  lines(L) { this.lines_ = L.slice(); this.mute = 0; }
  shot(s, at, end) { this.shotT = s; this.shotF = at; this.shotE = end; this.shot0 = this.t; this.g.cine = true; this.g.hud.cine(true); }
  tell(t, col = GOLD) { this.g.hud.hint(t); }
  card(a, b) { this.g.hud.phaseCard(a, b); }
  // ---- the three ----
  get party() { return Object.values(this.mates); }
  get standing() { return this.party.filter(a => a.up && !a.exile && !a.gone); }
  get targets() { return []; }
  get lockable() { return false; }
  /** the health of a partner, for his portrait */
  mate(id) { const a = this.mates[id]; return a ? { k: clamp(a.hp / a.maxHp), off: !a.up || !!a.held ? 1 : 0 } : null; }
  /** the numbers of everybody are asked for again: after the forge, the tree, a relic */
  suit() { const P = this.g.player, k = P.hp / P.maxHp; dress(P.fig, P.id); P.resetKit(); P.hp = P.hpGhost = Math.max(1, Math.min(P.maxHp, Math.round(k * P.maxHp) || P.maxHp)); for (const a of this.party) { dress(a.fig, a.id); a.fig.wield?.(0); a.wear(); } }
  /** the other two at his shoulder */
  gather(at, yaw, o = {}) { let i = 0; for (const id of TEAM) if (id !== this.g.player.id) { const f = yawDir(yaw), s = i ? -1 : 1, q = V(at.x - f.x * .6 + f.z * 2.2 * s, 0, at.z - f.z * .6 - f.x * 2.2 * s); this.mates[id]?.dispose(); this.mates[id] = new Ally(this, id, { pos: q, yaw, slot: i++, ...(o[id] || {}) }); } }
  /** the assist buttons (duel.js asks): the player becomes that partner */
  call(i) { const id = this.g.duel.partners[i]; if (id) this.want = [id, .5]; return true; }
  swap(id, forced) {
    const g = this.g, P = g.player, a = this.mates[id]; if (!a) return false; if (a.afoot) { a.gone = a.afoot = false; a.beside(); } const no = t => { this.tell(t, '#d9cfc4'); g.audio.ui(2); return false; };
    if (!a.up) return no(`${HEROES[id].name} caiu`); if (a.held) return no(`${HEROES[id].name} não consegue sair`); if (!forced && this.coolS > 0) return false; if (!forced && (DEEP.has(P.st) || P.alt > 1.2 || g.duel.u || g.duel.c || g.duel.r || g.last.on)) return null; if (g.boss.st === 'held') return null;
    P.dismount?.(); g.duel.shut(); g.duel.p?.end(); g.duel.p = null; const oid = P.id, T = this.A.tr, h0 = T.h, away = a.exile, fell = P.hp <= 0 || P.st === 'dead', o = { pos: P.pos.clone(), yaw: P.yaw, alt: P.alt, hp: fell ? 0 : P.hp, energy: P.energy, cools: P.cools, slot: a.slot, exile: away ? 1 : null }, stats = P.stats, st = P.stamina; a.leave(); delete this.mates[id]; const to = { p: a.pos.clone(), yaw: a.yaw, hp: a.hp, en: a.energy, cools: a.cools, alt: a.alt };
    g.mkPlayer(id, g.figs[id]); const N = g.player; N.stats = stats; N.pos.copy(to.p); N.yaw = to.yaw; N.alt = to.alt; N.hp = N.hpGhost = Math.min(N.maxHp, to.hp); N.energy = to.en; N.cools = to.cools; N.stamina = Math.max(st, 60); N.inv = .5; if (g.cine) N.vel.set(0, 0, 0); this.mates[oid] = new Ally(this, oid, o); this.S.lead = id;
    if (this.A.track) { T.reset(); T.was = N.pos.clone(); T.h = T.height(N.pos.x, N.pos.z); T.peak = T.h; T.safe = N.pos.clone(); const d = h0 - T.h; if (away) this.cut(); else { g.camPos.y += d; g.camLook.y += d; } } this.coolS = .35; g.input.flush(); g.hud.hero(id); g.hud.cutin(id, HEROES[id].name, 1); g.fx.ring(N.pal.a, N.pos, .3, 3, .4); g.fx.sparks(N.at(1), N.pal.a, 14, 7); g.audio.tone(420, 840, .14, .18, 'triangle'); g.audio.tone(840, 1260, .2, .10, 'sine', { at: .06, wet: .5 });
    if (this.fighting && knows(id, 'entrance') && this.t > (this.entT || 0)) { this.entT = this.t + 9; g.fx.ring(N.pal.a, N.pos, .5, 6, .35, { w: .25 }); g.fx.dustRing(N.pos, 3); g.audio.boom(.7); g.shake(.4); for (const B of this.targets) if (B.sq && near(B.pos, N.pos) < 5) { B.damage(45 * N.H.attr.power, 14, { heavy: 1 }); if (!B.doomed) B.react('blast', B.pos.clone().sub(N.pos).setY(0).normalize(), { force: 1, speed: 14 }); } }
    this.swapped?.(oid, id, fell); return true;
  }
  /** the camera is put behind him at once */
  cut() { const g = this.g, P = g.player, f = yawDir(P.yaw); this.camYaw = g.camYaw = P.yaw; g.camPos.copy(P.pos).addScaledVector(f, -4.4).setY(2.4); this.A.camIn(g.camPos); g.camLook.copy(P.pos).addScaledVector(f, 4).setY(1.5); for (const c of P.fig.cloths) c.ready = false; }
  /** Game asks when the one played falls: true, and it goes on with another */
  fallen() {
    const g = this.g, P = g.player; if (knows(P.id, 'stand') && !this.S.flags['stand_' + P.id]) { this.S.flags['stand_' + P.id] = 1; P.hp = P.hpGhost = Math.round(P.maxHp * .3); P.set('fall', 'fall'); P.inv = 2.2; this.tell('Último Fôlego', P.pal.a); g.fx.ring(P.pal.a, P.pos, .4, 5, .5); g.impact(.6, P.pal.hot); g.audio.aura(); return true; }
    g.slow(.35, .7); g.audio.bell(); this.fallT = 1.1; g.hud.talk(); return true;
  }
  down(a) { this.tell(`${HEROES[a.id].name} caiu`, '#ff9a9a'); this.g.audio.bell(); }
  /** everybody is on the ground */
  wipe() { }
  help(a) { a.rise(.4); this.g.audio.ui(1); this.tell(`${HEROES[a.id].name} está de pé`, a.pal.a); this.g.player.set('art', 'parry'); this.g.player.toMove(); }
  // ---- keys ----
  key(a) { if (this.g.cine) { if (['light', 'confirm', 'dodge', 'jump'].includes(a) && this.skippable && this.t - this.shot0 > .4) this.shotT = Math.min(this.shotT, .01); return; } if (a === 'flask') this.drink(); }
  drink() {
    const g = this.g, P = g.player, S = this.S; if (P.st === 'dead' || g.over || this.drinkT > 0) return; if (!S.flask) { this.tell('O frasco está vazio. Descanse num acampamento', '#d9cfc4'); return g.audio.ui(2); } if (P.hp >= P.maxHp && this.standing.every(a => a.hp >= a.maxHp)) return this.tell('Ninguém está ferido', '#d9cfc4');
    S.flask--; this.drinkT = carries('agua') ? .4 : 1; const sip = carries('farpa') ? 1.3 : 1; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * .5 * sip); for (const a of this.standing) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .3 * sip); g.fx.ring(GOLD, P.pos, .3, 2.2, .6); for (let i = 0; i < 22; i++) { const q = i * .7; g.fx.add.emit({ p: P.pos.clone().add(V(Math.sin(q) * .6, i * .06, Math.cos(q) * .6)), v: V(0, 1.6, 0), life: .8, s: .08, c: GOLD, pow: 2 }); } g.audio.tone(520, 780, .3, .16, 'sine', { wet: .5 }); g.audio.tone(780, 1040, .4, .12, 'sine', { at: .14, wet: .6 });
  }
  extras() { return [...carries('corda') && !this.battle ? [{ label: 'Viajar', icon: 'map', go: () => this.panel.open('travel') }] : [], { label: 'Mapa', icon: 'map', go: () => this.panel.open('map') }, { label: 'Mochila e anotações', icon: 'pack', go: () => this.panel.open('pack') }, { label: 'Recomeçar', icon: 'restart', go: () => this.panel.open('again') }]; }
  // ---- the loop ----
  get staged() { return this.shotT > 0 || !!this.holdCam || !this.g.lock && !this.g.over && this.g.player.st !== 'aim' && this.g.player.st !== 'beam' && !this.g.duel.u; }
  tick(dt) {
    const g = this.g, P = g.player; this.t += dt; this.S.played += dt; this.coolS -= dt; this.drinkT = Math.max(0, (this.drinkT || 0) - dt); for (const e of this.later_.slice()) if (this.t >= e[0]) { this.later_.splice(this.later_.indexOf(e), 1); e[1](); if (g.task !== this) return false; }
    if (this.mute > 0 && (this.mute -= dt) <= 0) g.hud.talk(); if (!(this.mute > 0) && this.lines_.length) { const [who, line, s = 3] = this.lines_.shift(); this.say(who, line, s); }
    if (this.shotT > 0 && (this.shotT -= dt) <= 0) { this.shotT = 0; g.cine = false; g.hud.cine(false); g.input.flush(); const e = this.shotE; this.shotE = null; e?.(); if (g.task !== this) return false; }
    if (this.want) { const r = g.cine ? null : this.swap(this.want[0]); if (r !== null || (this.want[1] -= dt) <= 0) this.want = null; }
    if (this.fallT > 0 && (this.fallT -= dt) <= 0) { const a = this.party.filter(a => a.up && !a.held && !a.exile).sort((x, y) => y.hp - x.hp)[0] || this.party.find(a => a.up && !a.held); if (a) this.swap(a.id, 1); else this.wipe(); if (g.task !== this) return false; }
    // in the saddle or on the wind the others are left to their own roads; they are at his side again when he lands
    const away = this.g.player.st === 'ride' || this.g.player.st === 'glide'; for (const a of this.party) if (away && !a.gone && a.up && !a.held && !a.exile) a.gone = a.afoot = true; else if (!away && a.afoot) { a.gone = a.afoot = false; a.beside(); }
    for (const a of this.party) if (!a.gone) a.step(dt);
    if (g.lock && !this.lockable) g.lock = false; this.horses?.step(dt);
    if (carries('alianca')) for (const a of this.standing) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * .01 * dt);
    for (const [B, e] of this.embers || []) { e.t -= dt; if (B.dead || B.out || e.t <= 0) { this.embers.delete(B); continue; } B.damage(e.dmg * dt, 0, { quiet: 1 }); if (Math.random() < dt * 14) g.fx.sparks(B.pos.clone().setY((B.lift || 0) + .6 + Math.random()), '#b060ff', 2, 2, { life: .35 }); }
    // what the tree gives in a fight
    const N = g.player; if (N.stats.perfect > this.seenP) { this.seenP = N.stats.perfect; if (knows(N.id, 'thunder')) for (const B of this.targets) if (near(B.pos, N.pos) < 7) { g.fx.bolt(B.pos.clone().setY(9), B.pos.clone().setY(B.lift || 0), '#8fd0ff', .1, .24, 1); B.damage(34 * N.H.attr.power, 6, { quiet: 1 }); g.audio.zap(.6); } } else this.seenP = N.stats.perfect;
    return true;
  }
  /** the violet ember: a heavy blow leaves him burning for a few seconds */
  ember(B, who) { (this.embers ||= new Map()).set(B, { t: 3, dmg: 9 * who.H.attr.power }); }
  /** souls, materials, and what his nodes give when an enemy goes down */
  reap(B) {
    const g = this.g, S = this.S, K = B.K, P = g.player, n = Math.round(K.souls * (.9 + Math.random() * .2) * (carries('moeda') ? 1.15 : 1)); S.souls += n; S.kills++; this.gain = (this.gain || 0) + n; this.gainT = 2.4; for (let i = 0; i < 7; i++) g.fx.add.emit({ p: B.pos.clone().setY((B.lift || 0) + .5 + Math.random()), v: P.pos.clone().sub(B.pos).multiplyScalar(1.1).setY(.8), life: .8, s: .09, c: GOLD, pow: 2 });
    for (const [m, p, q] of K.drop || []) if (Math.random() < p * (carries('talisma') ? 1.4 : 1)) { S.mats[m] += q; this.news(`${MATS[m]}${q > 1 ? ' ×' + q : ''}`); }
    if (carries('dente')) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * .04); if (knows(P.id, 'rot')) g.addPool(B.pos.clone().setY(0), 2.2, 5); if (knows(P.id, 'tail')) { P.energy = Math.min(100, P.energy + 16); P.hp = Math.min(P.maxHp, P.hp + P.maxHp * .05); }
  }
  /** a line at the edge of the screen: something went into the pack */
  news(t) { this.panel.news(t); }
  cam() {
    const g = this.g, P = g.player, I = g.input, dt = g.rdt; if (this.shotT > 0) return { kp: 5, fov: 50, ...this.shotF(this.t - this.shot0) }; if (this.holdCam) return this.holdCam;
    const free = Math.hypot(I.look.x, I.look.y) > .05, v = Math.hypot(P.vel.x, P.vel.z), O = this.orb; if (free) { this.camYaw -= I.look.x * 2.8 * dt; O[1] = clamp(O[1] + I.look.y * 1.8 * dt, -.55, .9); this.freeT = 1.6; } else if ((this.freeT = (this.freeT || 0) - dt) < 0 && v > 1.5 && Math.abs(wrap(P.yaw - this.camYaw)) < 2.3) this.camYaw += wrap(P.yaw - this.camYaw) * Math.min(1, dt * .9);
    g.camYaw = this.camYaw; const f = yawDir(this.camYaw), far = P.st === 'ride' ? 1.6 : P.st === 'glide' ? 2 : P.st === 'swim' ? 1.4 : 0; this.far_ = damp(this.far_ || 0, far, 3, dt); this.A.heroAlt = P.alt; const D = 5.2 + this.far_, T = this.A.tr, sl = this.A.track ? clamp((T.height(P.pos.x + f.x * 5, P.pos.z + f.z * 5) - T.h) / 5, -.55, .55) : 0; this.sl = damp(this.sl || 0, sl, 2.5, dt); const pos = P.pos.clone().addScaledVector(f, -D * Math.cos(O[1] * .8)); pos.y = 2.35 + P.alt + O[1] * 4 - this.sl * 2.2 + this.far_ * .45; const look = P.pos.clone().addScaledVector(f, 5).setY(1.55 + P.alt - O[1] * 4.4 + this.sl * 3.2); return { pos, look, fov: 58 + this.far_ * 4, kp: P.st === 'glide' || P.st === 'ride' ? 14 : 9 };
  }
  sweep(P, dmg, post, heavy, range) { }
  render(dt) { for (const a of this.party) a.render(dt); this.panel.hud(dt); }
  frame() { return false; }
  dispose() { const g = this.g; save(); this.panel.dispose(); for (const a of this.party) a.dispose(); this.mates = {}; g.hud.talk(); g.hud.clue(); g.hud.cine(false); g.hud.kk = null; take(); const P = g.player; dress(P.fig, P.id); P.resetKit(); P.hp = P.hpGhost = Math.min(P.hp, P.maxHp); }
}
export { near, GOLD, PALE, KINDS, ITEMS, TUNE };
