// Castle Machiavelli, first part: the dungeons. Two small groups of halberdiers, and then what they were guarding: the Turnkey, whose claws close round a blade.
// PIKE_ATTACKS, TURNKEY_ATTACKS: same format as attacks.js. Ward and Turnkey are tasks like Square (see ritual.js for the names Game calls). PIKE is laid over every member of the squad, TURNKEY over Boss.
// The blade: when the claws take it the hero fights with the style of his bare hands (Player.empty, gear.js). Every blow loosens the grip; at zero it flies back to him and the creature is left open.
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Squad } from './squad.js'; import { dress } from '../characters/roster.js'; import { ITEMS } from './gear.js'; import { celEnv } from '../render/cel.js'; import { CELL, HALL, STAIR } from '../world/dungeon.js'; import { rattle } from './haunt.js';
const RED = '#ff2a3c', GOLD = '#ffd27a', DUST = '#7d7a88', fin = { fin: 1, heavy: 1 }, C_ = () => TUNE.castle, K_ = () => TUNE.claw;
const arc = (r, a) => ({ type: 'arc', r, a }), h = (t, dmg, s, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s, ...o });
export const PIKE_ATTACKS = {
  thrust: { hits: [h(.74, 11, arc(4.3, 17), { ...fin, line: 1 })], moves: [[.36, .72, 2.9, 7]], range: [0, 9], w: [1] },
  sweep: { hits: [h(.78, 9, arc(3.8, 78)), h(1.36, 12, arc(3.8, 78), { ...fin, back: 1 })], moves: [[.36, .76, 2.6, 7], [.98, 1.34, 2.5, 7]], range: [0, 9], w: [1] },
  chop: { hits: [{ t: 1.0, kind: 'r', dmg: 16, s: { type: 'circle', r: 3.1 }, heavy: 1 }], moves: [[.30, .80, 2.0, 6]], range: [0, 9], w: [1], tellAt: .28 },
  ram: { hits: [h(.98, 14, arc(4.2, 20), { ...fin, line: 1 })], moves: [[.40, .97, 2.6, 17]], range: [0, 14], w: [1] },
};
/** id, how far away it starts from, how often */
const MOVES = [{ id: 'thrust', from: 4.0, w: 3 }, { id: 'sweep', from: 3.5, w: 3 }, { id: 'chop', from: 2.9, w: 2 }, { id: 'ram', from: 6.4, w: 2 }];
export const PIKE = {
  handPos(H, o = V()) { return o.set(0, this.fig.w.y1 * .92, 0).applyMatrix4(this.rig.weapon.m); },
  keep() { if (!this.passing) this.g.arena.clampIn?.(this.pos, .75); },
  swingFx(H) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), p = this.handPos(H).clone(), c = this.pos.clone().setY(1.15); if (H.s.type === 'circle') { const q = this.pos.clone().addScaledVector(d, 1.5); f.crack(q, 2.4, 4, this.pal.a); f.ring(this.pal.a, q, .4, 2.8, .3, { w: .22 }); f.dustRing(q, 2.4); f.chunks(q, 10, 7, '#8a8794'); f.sparks(q.setY(.2), '#ffe0b0', 20, 10, { dir: V(0, 1, 0) }); g.audio.boom(.6); g.audio.guard(); g.shake(.28); return; }
    g.audio.swing(1); if (H.line) { f.speedLines(p, d.clone().negate(), this.pal.a, 12); for (const k of [0, .6]) f.ring(this.pal.a, p.clone().addScaledVector(d, -k), .08, .55 - k * .3, .2, { up: true, face: d, w: .22 }); f.sparks(p, this.pal.hot, 6, 8, { dir: d }); } else f.arc(this.pal, c, this.yaw, H.back ? .06 : -.05, 3.5, .24, H.back ? -1 : 1); lights.flash(p, this.pal.a, 5, .2, .8);
  },
};
export const armed = B => { if (!B.pike) { B.pike = 1; Object.defineProperties(B, Object.getOwnPropertyDescriptors(PIKE)); } return B; };

/** the two groups of guards. The first is on watch between the cells; the second comes down the stair behind him */
export class Ward {
  constructor(g) { this.g = g; this.label = 'Guardas'; this.k = 1; this.state = 'run'; this.text = ''; this.et = 0; this.t = 0; this.done = {}; this.wave = 0; this.gap = 0; this.tips = 0; g.arena.resetTower(); g.arena.dimTo = 0; }
  get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live || [this.g.boss]; }
  build() { const g = this.g; this.built = true; this.sq = new Squad(g, 4, { down: () => this.down(), hit: () => { } }); this.sq.all.forEach(armed); this.all = C_().groups[0] + C_().groups[1]; this.left = this.all; this.queue = C_().groups[1]; [[0, -5.5, 0], [-3.4, -4.0, .5], [3.5, -6.6, -.4]].slice(0, C_().groups[0]).forEach(([x, z, a], i) => { const B = this.sq.all[i]; B.enlist(this.sq, V(x, 0, z), a); B.set('intro', 'intro'); B.an.t = i * .18; }); this.tell(); }
  tell() { this.k = this.left / this.all; this.text = this.left > 1 ? `Faltam ${this.left}` : 'O último'; const e = document.querySelector('#bn'); if (e) e.textContent = 'Guarda do Castelo'; }
  down() { this.left--; this.gap = Math.max(this.gap, .5); this.tell(); }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq, P = g.player; for (const B of S.all) { if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } B.passing = B.st === 'enter' && B.pos.z > HALL.z - 1; } S.step(dt); for (const B of S.all) if (!B.out && B !== g.boss) g.arena.fit(B); if (g.over || g.cine) return; this.t += dt;
    this.once('tip', 1.4, () => g.hud.hint('Uma alabarda alcança longe. Desvie o golpe e avance', '#d8d4e6', 1)); S.drill(dt, MOVES);
    if (this.wave === 0 && S.live.length <= 1) { this.wave = 1; this.gap = 1.5; g.audio.noise(.5, .3, 700, 1500, { Q: 5, wet: .7 }); g.audio.tone(392, 392, .7, .16, 'sawtooth', { a: .05, wet: .8 }); g.audio.tone(523, 523, .9, .14, 'sawtooth', { a: .05, at: .35, wet: .8 }); g.hud.call('Mais deles, na escada', '#ff9aa4', 1); }
    if (this.wave === 1 && this.queue > 0 && S.live.length < 3 && (this.gap -= dt) < 0) { const to = V(rand(-2.6, 2.6), 0, HALL.z - 2.4), B = S.send(STAIR.clone().add(V(rand(-.6, .6), 0, 0)), to); if (B) { this.queue--; this.gap = C_().gapIn; g.audio.footfall(1); } }
    if (this.left <= 0 && S.all.every(B => B.dead || B.out)) this.clear();
  }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); }
  /** something at the far end has been listening */
  frame(dt) { const g = this.g, A = g.arena, P = g.player, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); P.vel.multiplyScalar(Math.exp(-6 * dt)); if (P.st === 'move') P.yaw = turnTo(P.yaw, Math.atan2(CELL.x - P.pos.x, CELL.z - P.pos.z), 4 * dt); for (const [i, s] of [.9, 1.7, 2.3].entries()) on('k' + i, s, () => { g.audio.boom(.5 + i * .3); rattle(g.audio, 1 + i * .3, 10); g.shake(.25 + i * .14); g.fx.puff(V(rand(-1.5, 1.5), 3.6, -HALL.z + .4), DUST, 6, .9, 1.6, .6); A.fire.forEach((f, q) => { f.gutter = q % 3 <= i ? 1 : 0; }); }); on('dim', 1.2, () => { A.dimTo = 1; }); on('card', 2.5, () => g.audio.roar()); on('dark', 3.3, () => g.hud.dark(true)); return t > 4.2; }
  get staged() { return this.g.over === 'exit' && this.et > .35; }
  cam() { const u = clamp(this.et / 3.6); return { pos: V(2.2 - u * .8, 1.5, lerp(-2.2, -5.4, smooth(0, 1, u))), look: V(0, 1.9, -HALL.z), fov: 48, kp: 5 }; }
  next() { return { boss: 'claw', arena: 'dungeon', retry: 'Tentar de novo a partir da última cela' }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); }
  dispose() { this.g.arena.dimTo = 0; this.g.arena.fire?.forEach(f => { f.gutter = 0; }); if (!this.built) return; this.sq.dispose(); this.built = false; }
}

// ---- the Turnkey ----
const ring = (g, p, r, delay) => { g.fx.ring(RED, p, r, r, delay, { w: .12, pow: 1.6 }); g.fx.ring(RED, p, 0, r, delay, { w: .5, pow: .9 }); };
/** both hands shut on whatever stands in front of it. The ring follows the creature until they do */
function clutch(B, g) {
  const T = K_().clutch, at = () => B.pos.clone().addScaledVector(yawDir(B.yaw), T.at), p = at(), A = B.atk, delay = (1.10 - B.at) / B.rate, f = g.fx; for (const [a, b] of [[T.r, T.r], [0, T.r]]) { const m = f.ring(RED, p, a, b, delay, { w: a ? .12 : .5, pow: a ? 1.6 : .9 }), fn = m.fn; m.fn = (k, me, u) => { fn?.(k, me, u); me.position.set(p.x, .07, p.z); if (B.atk !== A) m.dead = 1; }; } g.audio.tell(1); g.hud.warn(); for (const s of ['haL', 'haR']) f.glint(B.rig.world(s), RED, 1.2);
  const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < T.r, step: dt => { H.t += dt; if (B.atk !== A || B.st !== 'attack') return false; if (H.t < delay - .12) p.copy(at()); if (H.t < delay) return true; if (!H.shut) { H.shut = 1; g.audio.swing(1); g.audio.guard(); f.sparks(p.clone().setY(1.15), '#ffe6c0', 26, 11); f.ring('#ffe6c0', p.clone().setY(1.1), 1.6, .1, .16, { up: true, face: yawDir(B.yaw), w: .2 }); g.shake(.25); } if (H.inside(g.player)) { const q = g.player.receive({ kind: 'r', dmg: T.dmg, src: B.pos.clone(), onHit: () => g.task?.take?.() }); if (q !== 'none') return false; } return H.t < delay + .08; } });
}
const roar = (B, g) => { g.audio.roar(); g.shake(.5); g.impact(.5, B.pal.hot, B.rig.world('head')); g.fx.ring(B.pal.a, B.pos, .5, 8, .5, { w: .2 }); g.shockring(B.pos.clone(), 9.5, 12); };
const c = (t, dmg, o = {}) => h(t, dmg, arc(3.9, 74), o);
export const TURNKEY_ATTACKS = {
  rake: { hits: [c(.74, 11), c(1.28, 15, { hand: 'L', ...fin })], moves: [[.30, .74, 2.1, 9], [.90, 1.28, 2.1, 8]], range: [0, 7], w: [3, 2.4] },
  frenzy: { hits: [c(.66, 8), c(1.08, 8, { hand: 'L' }), c(1.50, 9), c(2.20, 17, fin)], moves: [[.28, .66, 2.1, 10], [.76, 1.08, 2.1, 8], [1.18, 1.50, 2.1, 8], [1.72, 2.20, 2.1, 9]], range: [0, 7], w: [.6, 2.4] },
  clutch: { hits: [], cues: [[.26, clutch]], moves: [[.26, .96, 1.5, 6]], range: [0, 6], w: [2.6, 2.4] },
  slam: { hits: [{ t: 1.0, kind: 'r', dmg: 16, s: { type: 'circle', r: 3.2 }, heavy: 1 }], range: [0, 4.2], w: [1.3, 1.2], tellAt: .30 },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 17, s: { type: 'circle', r: 3.1 }, heavy: 1 }], leap: [.60, 1.12], range: [4.2, 16], w: [2.4, 2.2] },
  roar: { hits: [], cues: [[.78, roar]], range: [0, 40], w: [0, 1.2] },
};
const up = B => Object.getPrototypeOf(B);
export const TURNKEY = {
  handPos(H, o = V()) { return this.rig.world(H.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(H) { if (H.s.type === 'circle') return up(this).swingFx.call(this, H); const g = this.g, f = g.fx, p = this.pos.clone(), s = H.hand === 'L' ? -1 : 1, d = yawDir(this.yaw); g.audio.swing(1); g.audio.noise(.16, .26, 3400, 1200, { Q: 3 }); for (const y of [1.6, 1.32, 1.04]) f.arc(this.pal, p.clone().setY(y), this.yaw, s * -.5, H.s.r * (.72 + y * .1), .22, s); f.speedLines(p.clone().addScaledVector(d, 2).setY(1.3), d.clone().negate(), this.pal.a, 6); lights.flash(p.addScaledVector(d, 1.8).setY(1.3), this.pal.a, 6, .2, 1); if (H.heavy) g.shake(.22); },
};
/** the blade that is not in his hand: held in the claws, or on its way back */
class Loot {
  constructor(g, geo) { this.g = g; this.m = new THREE.Mesh(geo, celEnv()); this.m.matrixAutoUpdate = false; this.m.frustumCulled = false; this.m.layers.enable(2); g.scene.add(this.m); this.fly = 0; }
  /** in the claws. For a moment it is still on its way there: it was pulled out of his hand */
  held(B, dt = 0) { this.pull = Math.min(1, (this.pull || 0) + dt * 4.5); const h = B.rig.world('haR'), e = B.rig.world('foR'), l = B.rig.world('haL'), a = h.clone().sub(e).normalize(), y = V(0, 1, 0).addScaledVector(a, .55).addScaledVector(l.sub(h).normalize(), .25).normalize(); h.addScaledVector(a, .12); if (this.pull < 1) { this.start ||= this.g.player.rig.world('haR'); h.lerpVectors(this.start, h.clone(), this.pull); y.applyAxisAngle(a, (1 - this.pull) * 7); } else if ((this.lit = (this.lit || 0) - dt) < 0) { this.lit = 1.1; this.g.fx.glint(h.clone().addScaledVector(y, .5), GOLD, .4); } return this.put(h, y, a); }
  put(p, y, x0) { const z = V().crossVectors(x0, y).normalize(), x = V().crossVectors(y, z).normalize(), k = this.g.player.rig.scale; this.p = p; this.y = y; this.m.matrix.makeBasis(x, y, z).scale(V(k, k, k)).setPosition(p); }
  /** turns over and over, and arrives in his hand */
  home(dt) { const T = K_().back; this.from ||= this.p.clone(); this.fly += dt; const u = clamp(this.fly / T), P = this.g.player, to = P.rig.world('haR'), p = this.from.clone().lerp(to, u); p.y += Math.sin(u * Math.PI) * 1.9; const a = this.fly * 19; this.put(p, V(Math.sin(a), Math.cos(a), .2).normalize(), V(0, 0, 1)); if (Math.random() < .6) this.g.fx.sparks(p, P.pal.a, 1, 2, { life: .3 }); return u >= 1; }
  end() { this.m.removeFromParent(); this.m.material.dispose(); }
}
export class Turnkey {
  /** leg: how he got here. Absent in a duel, where the bars are already down */
  constructor(g, leg) { this.g = g; this.leg = leg; this.state = 'run'; this.label = 'O aperto dela'; this.k = 1; this.text = ''; this.st = leg ? 'cell' : 'fight'; this.t = 0; this.et = 0; this.done = {}; this.loot = null; this.took = 0; const A = g.arena; A.resetTower(); A.dimTo = leg ? 1 : 0; if (!leg) { A.grate.visible = false; } }
  get hush() { return this.g.over === 'exit' || this.st === 'cell'; } get idle() { return !this.loot || this.loot.fly > 0; } get entering() { return this.st === 'cell'; } get staged() { return this.st === 'cell' || this.g.over === 'exit' && this.et > 1.6; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; this.t += dt; if (this.st === 'cell') return this.cell(dt); if (this.owner && this.owner !== P) this.forget(); if (this.loot?.fly > 0 && this.loot.home(dt)) this.regain(); if (g.over) return;
    if (B.phase === 1 && !this.snatched && B.st === 'phase' && B.t > 1.05) { this.snatched = 1; if (!this.loot) this.take(1); } if (this.loot && !this.loot.fly) this.text = 'Golpeie para recuperar a arma';
  }
  /** its fingers close on the weapon. forced: the pull at the change of phase, which nobody avoids */
  take(forced) {
    const g = this.g, P = g.player, B = g.boss, f = g.fx; if (this.loot || P.st === 'dead' || g.over) return; if (P.fig.bare) { if (forced) g.hud.call('Ela não acha nada nas suas mãos', '#d8d4e6', 1); return; }
    this.loot = new Loot(g, P.fig.kit[P.fig.wielding === 1 ? 0 : P.fig.wielding].geo); this.owner = P; this.k = 1; this.took++; P.empty = 1; P.fig.arm('bare', P.gun && ITEMS[P.gun].prop); P.trail.clear(); P.restyle(); if (P.st !== 'fall' && P.st !== 'hurt') P.toMove(); g.combo.reset(); g.duel.shut(); this.loot.held(B);
    const p = P.chest(); f.sparks(p, GOLD, 34, 12); f.ring('#ffe6c0', p, 1.8, .2, .22, { up: true, face: P.toBoss(), w: .2 }); g.audio.break_(); g.audio.guard(); g.shake(.5); g.slow(.3, .4); g.input.rumble(.8, .6, 280); g.hud.hint('Ela pegou a sua arma', '#ff8a90'); if (!this.done.tip) { this.done.tip = 1; g.addHaz({ friendly: 1, t: 0, step: d => (this.tipT = (this.tipT || 0) + d) < 1.5, end: () => { if (this.loot && !g.over) g.hud.hint('Mãos nuas. Bata até ela soltar', '#ffe0a0', 1); } }); }
  }
  hit(d) { const L = this.loot, g = this.g, B = g.boss; if (!L || L.fly) return; this.k = Math.max(0, this.k - d / K_().grip); g.fx.sparks(L.p, GOLD, 5, 6); g.audio.guard(); if (this.k > 0) return; L.fly = .0001; g.audio.parry(1); g.fx.star(L.p, GOLD, 3, .2, 3); lights.flash(L.p, GOLD, 12, .4, 1.4); g.slow(.35, .35); if (!['phase', 'kneel', 'broken', 'exec', 'dying'].includes(B.st) && !B.airborne) { B.clearHaz(); B.atk = null; B.set('recoil', 'recoil'); B.fig.u.uFace.value = 2; B.posture = Math.min(99, B.posture + K_().loosen); } }
  regain() { const g = this.g, P = this.owner; this.loot.end(); this.loot = null; this.owner = null; P.empty = 0; dress(P.fig, P.id); P.trail.clear(); P.restyle(); if (P.st === 'attack' || P.st === 'heavy' || P.st === 'art') P.toMove(); g.fx.ring(P.pal.a, P.chest(), .2, 2.6, .3, { up: true, face: P.toBoss(), w: .18 }); g.fx.sparks(P.rig.world('haR'), P.pal.a, 24, 9); g.audio.sting?.('phase'); g.hud.call('Arma recuperada', P.pal.a); }
  /** nothing of this outlives the fight, or the hero it belonged to */
  forget() { const P = this.owner; this.loot?.end(); this.loot = null; this.owner = null; if (P) { P.empty = 0; dress(P.fig, P.id); if (P === this.g.player) P.restyle(); } }
  /** two hands on the bars */
  cell(dt) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena, f = g.fx, t = this.t; g.cine = true; B.passing = 1; this.once('set', 0, () => { P.pos.set(0, 0, 2.6); P.yaw = g.camYaw = Math.PI; P.toMove(); B.pos.copy(CELL).setZ(-HALL.z - 1.0); B.yaw = 0; B.seize('scene', 'bars'); g.audio.music(-1); g.hud.talk(); g.camPos.set(1.9, 1.3, -6.6); g.camLook.set(0, 1.6, -HALL.z); });
    P.vel.set(0, 0, 0); if (B.st !== 'scene' && t < 3) B.seize('scene', 'bars'); if (t < 2.4) { B.vel.set(0, 0, 0); B.pos.set(0, 0, -HALL.z - 1.0); } for (const [i, s] of [.55, 1.1, 1.65].entries()) this.once('p' + i, s, () => { rattle(g.audio, 1.4, 12); g.audio.boom(.4); g.shake(.3); f.sparks(V(rand(-1, 1), 2, -HALL.z), '#ffc890', 14, 7); });
    this.once('out', 2.4, () => { A.burst(); g.audio.break_(); g.audio.boom(1.3); g.audio.roar(); g.shake(.9); g.impact(.8, B.pal.hot, V(0, 1.6, -HALL.z)); f.chunks(V(0, 1.4, -HALL.z), 30, 12, '#8a8794'); f.puff(V(0, 1, -HALL.z + .6), DUST, 16, 1.7, 5, .6); B.seize('scene', 'pounce'); B.an.t = .5; this.from = B.pos.clone(); });
    if (t > 2.4 && t < 3.05) { const u = smooth(2.4, 3.0, t); B.pos.lerpVectors(this.from, V(0, 0, -6.2), u); B.alt = Math.sin(u * Math.PI) * 1.5; B.vel.set(0, 0, 0); } this.once('land', 3.03, () => { B.alt = 0; f.dustRing(B.pos, 4); f.crack(B.pos, 3, 5, '#2b2833'); g.audio.boom(1); g.shake(.6); A.dimTo = .25; }); this.once('roar', 3.7, () => { B.seize('scene', 'roar'); g.hud.phaseCard(...B.C.phases[0]); }); this.once('cry', 4.45, () => { g.audio.roar(); g.shake(.5); f.ring(B.pal.a, B.pos, .5, 8, .5, { w: .2 }); });
    this.once('go', 5.4, () => { this.st = 'fight'; B.passing = 0; B.alt = 0; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); B.queue = ['rake', 'clutch']; B.recover(.2); g.audio.music(1); });
  }
  /** straight into phase n after a defeat: it takes the blade again */
  resume(n) { this.st = 'fight'; const g = this.g, A = g.arena, B = g.boss; A.grate.visible = false; A.dimTo = .25; B.passing = 0; g.cine = false; this.tipT = 0; if (n > 0) { this.snatched = 1; this.take(1); } }
  won() { const g = this.g; if (g.over) return; if (this.loot) { this.loot.fly = 9; this.regain(); } g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.duel.shut(); }
  /** behind its cell the wall is hollow, and there is a stair */
  frame(dt) {
    const g = this.g, P = g.player, A = g.arena, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); if (!this.leg && this.g.setup.mode === 'duel') return t > 3.6; on('set', 1.6, () => { P.toMove(); P.alt = 0; P.passing = 1; P.pos.set(0, 0, -5.4); P.yaw = Math.PI; A.dimTo = .4; }); if (t > 1.7) { P.yaw = Math.PI; P.vel.set(0, 0, -2.6); } if (t < 1.7) P.vel.multiplyScalar(Math.exp(-5 * dt)); on('say', 2.1, () => g.hud.phaseCard('Atrás da cela, uma escada', 'Suba até o salão')); on('dark', 4.0, () => g.hud.dark(true)); return t > 5;
  }
  cam() { const g = this.g, P = g.player; if (this.st === 'cell') { const t = this.t, u = smooth(0, 2.3, t); return t < 2.4 ? { pos: V(lerp(1.7, .8, u), 1.3, lerp(-7.0, -8.4, u)), look: V(0, 1.6, -HALL.z), fov: 46, kp: 5 } : { pos: V(-2.6, 1.0, -.9), look: g.boss.pos.clone().setY(1.6 + g.boss.alt * .6), fov: 52, kp: 9 }; } return { pos: V(1.5, 1.5, P.pos.z + 3.4), look: V(0, 1.5, -HALL.z - 2), fov: 50, kp: 3 }; }
  next() { return !this.leg && this.g.setup.mode === 'duel' ? null : { boss: 'muster', arena: 'dome', retry: 'Tentar de novo a partir do salão' }; }
  card() { return { title: 'As masmorras estão abertas', line: 'Atrás da última cela sobe uma escada, e há luar nela.', rows: [['Vezes que tomou a sua arma', this.took]], rank: 1 }; }
  render(dt) { const s = this.g.state; if (this.loot && !this.loot.fly && (s === 'fight' || s === 'end')) this.loot.held(this.g.boss, dt); }
  dispose() { this.forget(); this.g.arena.dimTo = 0; this.g.player.passing = 0; this.g.boss.passing = 0; }
}
