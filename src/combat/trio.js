// The open world's company and flask in every other battle. The two who are not played stand on the field (combat/wild/allies.js), fight on their own,
// are caught by the blows that reach where they are, and fall; nobody is helped up until the fight is over. The assist buttons make the player one of them. The open world keeps its own (wild/field.js).
// Their health lives in Game.bench and the fallen in Game.down, so both carry over from one opponent to the next. Nothing gives health back by itself: only the flask, and only to who drinks it.
// How hard it all is: TUNE.hard.
import { V, wrap, yawDir, pick } from '../core/math.js'; import { HEROES, TUNE } from './tuning.js'; import { Ally } from './wild/allies.js'; import { paintVial } from '../ui/wild.js';
export const TEAM = ['shinkai', 'thomas', 'mikhail'];
const FLASKS = TUNE.hard.flask.n, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), GOLD = '#ffd27a';
/** no changing places in the middle of these */
const DEEP = new Set(['drink', 'exec', 'ult', 'chase', 'toss', 'suplex', 'wakaze', 'clash', 'rush', 'downed', 'awaken', 'zip', 'riposte', 'air']);
/** a blow a partner can be the mark of: one with no scripted part (cues) and no hold, which are written for the one played */
const plain = A => !!A && !A.cues && A.hits.every(h => h.s && !h.grab); /* big bosses that swing by their own rules have no shape here */
/** whom a boss goes for with the trio before him. About to move he picks whoever he likes, and above all whoever is nearly done; between two blows of a string he may turn on another;
 *  a hero with the flask to his mouth has all of his attention. B.prey: the partner he is after, null = the one played */
export function choose(B, P, standing) {
  const H = TUNE.hard, close = standing.filter(a => near(a.pos, B.pos) < 14), all = [P, ...close];
  if (P.st === 'drink' && B.st === 'idle') { B.prey = null; return; }
  if (B.st === 'idle' && B.was_ !== 'idle') { const low = all.filter(a => a.hp < a.maxHp * H.low).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; B.prey = low && Math.random() < H.finish ? low === P ? null : low : close.length && Math.random() < .42 ? pick(close) : null; return; }
  if (B.st !== 'attack' || !plain(B.atk)) { B.hitsAt = 0; return; }
  const done = B.atk.hits.filter((h, i) => B.fired.has('h' + i)).length; if (done > B.hitsAt && done < B.atk.hits.length && Math.random() < H.swap) { const L = all.filter(a => a !== (B.prey || P) && near(a.pos, B.pos) < 7); if (L.length) { const n = pick(L); B.prey = n === P ? null : n; } } B.hitsAt = done;
}
export class Trio {
  constructor(g) { this.g = g; this.plain = true; /* nothing learned in the open world reaches here */ this.mates = {}; this.flask = FLASKS; this.cool = 0; this.fallT = 0; this.fell = new Set(); /* who fell here: anybody else in Game.down was taken away by the story, and is not on the field */ }
  get wild() { return this.g.setup.mode === 'wild' || this.g.task?.mates !== undefined; }
  /** whether the others can stand here: not on a walk, a chase or a flight (task.alone), not where the hero has no weapon or flies (task.keys), not in a fight that is one against one */
  get on() { const g = this.g, T = g.task; return !this.wild && !!g.arena && !g.boss.C.solo && !T?.unarmed && !T?.alone && !T?.keys && g.setup.team.length > 1; }
  get party() { return Object.values(this.mates); }
  get standing() { return this.party.filter(a => a.up); }
  get targets() { return (this.g.task?.foes || [this.g.boss]).filter(B => !B.gone && !B.dead && B.fig.group.visible); }
  get ids() { return this.g.setup.team.filter(id => id !== this.g.player.id); }
  get pace() { return this.g.task?.pace || 1; }
  dismiss() { for (const a of this.party) a.id === this.g.player.id ? a.leave() : a.dispose(); this.mates = {}; }
  dispose() { this.dismiss(); document.body.classList.remove('trio'); }
  /** who should be on the field, and is: the company is asked again at every step, since the battles change hands by themselves */
  muster() {
    const g = this.g, P = g.player, cast = g.task?.cast, want = this.on ? this.ids.filter(id => g.figs[id] && !cast?.[id] && (!g.down.includes(id) || this.fell.has(id))) : [];
    for (const id in this.mates) if (!want.includes(id)) { const a = this.mates[id]; if (id === P.id || cast?.[id]) a.leave(); else a.dispose(); delete this.mates[id]; }
    for (const id of want) if (!this.mates[id]) { const b = g.bench[id], f = yawDir(P.yaw), s = g.setup.team.indexOf(id) % 2 ? 1 : -1, pos = V(P.pos.x - f.x * .6 + f.z * 2.2 * s, 0, P.pos.z - f.z * .6 - f.x * 2.2 * s); this.mates[id] = new Ally(this, id, { pos, yaw: P.yaw, slot: s > 0 ? 0 : 1, hp: g.down.includes(id) ? 0 : b?.hp, energy: b?.energy }); }
  }
  /** what each one has is written where the game keeps it */
  keep() { const g = this.g; for (const a of this.party) { g.bench[a.id] = { ...g.bench[a.id], hp: a.hp, max: a.maxHp, energy: a.energy }; const i = g.down.indexOf(a.id); if (!a.up && i < 0) g.down.push(a.id); else if (a.up && i >= 0) g.down.splice(i, 1); } }
  step(dt) {
    const g = this.g; this.cool -= dt; this.muster();
    if (this.fallT > 0 && (this.fallT -= dt) <= 0) { const a = this.standing.sort((x, y) => y.hp - x.hp)[0]; if (a) this.swap(a.id, 1); }
    for (const a of this.party) a.step(dt); this.blows(); this.keep();
  }
  /** nobody is helped up in the middle of a fight. When the next opponent of the row comes in, whoever fell is back on his feet, barely */
  next() { const g = this.g; for (const id of this.fell) { const i = g.down.indexOf(id); if (i >= 0) g.down.splice(i, 1); const b = g.bench[id]; if (b) b.hp = Math.max(1, Math.round((b.max || TUNE.player.hp) * TUNE.rise.hp)); } this.fell.clear(); }
  /** the boss's step. As in the open world's great fights, when about to move he picks whoever he likes; while his mark is a partner, the partner is
   *  Game.player to him. Squads (soldiers, students) and winged bosses keep to the one played */
  boss(dt) {
    const g = this.g, B = g.boss, P = g.player; B.aimed = null; if (!this.on) return B.step(dt);
    const T = g.task, mine = X => X && X !== P && X.up && this.mates[X.id] === X, free = !(g.cine || g.over || B.beams || B.sq0 || B.wings || T?.sq || T?.foes);
    if (free) choose(B, P, this.standing);
    B.was_ = B.st; const X = B.prey; if (!free || !mine(X) || !(B.st === 'idle' || B.st === 'attack' && plain(B.atk))) return B.step(dt);
    B.aimed = X; g.player = X; this.real = P; try { B.step(dt); } finally { g.player = P; this.real = null; }
  }
  /** a foe's blow, or what it left on the floor, reaches whoever else is standing there: the one played too, when the swing was meant for a partner */
  blows() {
    const g = this.g, S = this.standing; if (!S.length) return;
    for (const B of this.targets) {
      const A = B.st === 'attack' && B.atk; if (!A) continue; const L = B.aimed ? [g.player, ...S.filter(a => a !== B.aimed)] : S; if (B.swept?.atk !== A || B.at < B.swept.at) B.swept = { atk: A, done: new Set() }; B.swept.at = B.at;
      A.hits.forEach((h, i) => { if (!h.s || B.at < h.t || B.at >= h.t + .07 * B.rate) return; for (const a of L) { const k = a.id + i; if (B.swept.done.has(k)) continue; const dx = a.pos.x - B.pos.x, dz = a.pos.z - B.pos.z, d = Math.hypot(dx, dz); if (d >= h.s.r || h.s.type !== 'circle' && Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)) >= h.s.a * Math.PI / 180) continue; B.swept.done.add(k); a.receive({ kind: h.kind, dmg: h.dmg, heavy: h.heavy, fin: h.fin, boss: true, by: B, src: B.pos.clone() }); } });
    }
    for (const z of g.haz) if (z.inside && !z.friendly && z.delay !== undefined && !z.swept && z.t >= z.delay) { z.swept = 1; for (const a of S) if (z.inside(a)) a.receive({ kind: 'r', dmg: 14, heavy: 1, src: a.pos.clone().add(V(0, 0, 1)) }); }
  }
  // ---- keys ----
  /** an assist button: the player becomes that partner. False: this one is not of the company (a guest, or nobody on the field) */
  call(i) { const id = this.ids[i]; if (!id || !this.mates[id] || i === 1 && this.g.task?.guest) return false; this.swap(id); return true; }
  swap(id, forced) {
    const g = this.g, P = g.player, a = this.mates[id], no = t => { g.hud.call(t, '#d9cfc4', 1); g.audio.ui(2); return false; }; if (!a) return false;
    if (!a.up) return no(`${HEROES[id].name} caiu`); if (!forced && (this.cool > 0 || g.cine || DEEP.has(P.st) || P.alt > 1.2 || g.duel.u || g.duel.c || g.duel.r || g.last.on || g.boss.st === 'held')) return false;
    P.dismount?.(); g.duel.shut(); g.duel.p?.end(); g.duel.p = null; const oid = P.id, fell = P.hp <= 0 || P.st === 'dead', o = { pos: P.pos.clone(), yaw: P.yaw, alt: P.alt, hp: fell ? 0 : P.hp, energy: P.energy, slot: a.slot }, stats = P.stats, to = { p: a.pos.clone(), yaw: a.yaw, hp: a.hp, en: a.energy, alt: a.alt };
    a.leave(); delete this.mates[id]; g.stow(P); g.mkPlayer(id, g.figs[id]); const N = g.player; g.unstow(N); N.stats = stats; N.pos.copy(to.p); N.yaw = to.yaw; N.alt = to.alt; N.hp = N.hpGhost = Math.min(N.maxHp, to.hp); N.energy = to.en; N.inv = .5; this.mates[oid] = new Ally(this, oid, o); this.keep();
    const back = g.down.indexOf(id); if (back >= 0) g.down.splice(back, 1); this.cool = .35; g.input.flush(); g.hud.hero(id); g.hud.cutin(id, HEROES[id].name, 1); g.fx.ring(N.pal.a, N.pos, .3, 3, .4); g.fx.sparks(N.at(1), N.pal.a, 14, 7); g.audio.tone(420, 840, .14, .18, 'triangle'); return true;
  }
  /** Game asks when the one played falls: true, and it goes on with another */
  fallen() {
    const g = this.g; this.muster(); if (!this.standing.length) return false;
    if (!g.down.includes(g.player.id)) g.down.push(g.player.id); this.fell.add(g.player.id); g.slow(.35, .7); g.audio.bell(); this.fallT = 1.1; return true;
  }
  down(a) { this.fell.add(a.id); this.g.hud.call(`${HEROES[a.id].name} caiu`, '#ff9a9a', 1); this.g.audio.bell(); }
  key(a) { if (a === 'flask' && !this.wild && !this.g.cine) this.drink(); }
  drink() {
    const g = this.g, P = g.player; if (P.st === 'dead' || P.st === 'downed' || P.st === 'drink' || g.over) return;
    if (!this.flask) { g.hud.call('O frasco está vazio', '#d9cfc4', 1); return g.audio.ui(2); } if (P.hp >= P.maxHp) return g.hud.call('Ninguém está ferido', '#d9cfc4', 1);
    if (!P.startDrink(TUNE.hard.flask.heal)) return g.audio.ui(2); this.flask--;
  }
  /** training: nobody falls */
  drill() { for (const a of this.party) if (a.hp < 45) { a.hp = a.maxHp; if (a.st === 'down') a.idle(); } }
  render(dt) {
    const wild = this.wild; document.body.classList.toggle('trio', !wild); if (!wild) paintVial(this.flask, FLASKS, this.g.hud.dev);
    for (const a of this.party) a.render(dt);
  }
}
