// The Frontier, first part: Rhadamanthus, who judges at the gates. Far too large for the bridge: he stands in the mountain and reaches onto it, as the Beast does (beast.js).
// JUDGE_ATTACKS: dur, hits (parryable blows), run(B, g, t, on, S). JUDGE: laid over Boss (bosses.js: own). B.pos is the ground under the part the hero faces. Judgement: the task (names in ritual.js).
import * as THREE from 'three';
import { V, clamp, damp, lerp, rand, pick, smooth, wrap, yawDir } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { spot } from './guardian.js'; import { Actor } from './cataclysm.js'; import { ghostChar } from '../render/cel.js';
import { thunderbird } from '../characters/judge.js'; import { bossClips, BS } from '../anim/bossClips.js'; import { omegaClips, OS } from '../anim/omegaClips.js'; import { trovaoClips, TS } from '../anim/trovaoClips.js'; import { playerClips, stanceOf, styleOf } from '../anim/playerClips.js'; import { fightingAs } from './gear.js'; import { cleared } from '../campaign.js'; import { BOSSES } from './bosses.js';
const X = () => TUNE.judge, RED = '#ff2a3c', GOLD = '#ffd27a', VIOLET = '#a45cff', BOLTS = { a: '#b77bff', b: '#30106a', hot: '#efe0ff', style: 3 }, EYES = { a: '#c58cff', b: '#3a1a7a', hot: '#f4ecff', style: 3 };
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sgn = s => s === 'L' ? 1 : -1, up = B => Object.getPrototypeOf(B);
/** keeps a point on what is left of the bridge */
const onDeck = (g, p, m = .7) => { const [hx, z0, z1] = g.arena.bounds || [6, -12, 14]; p.x = clamp(p.x, -hx + m, hx - m); p.z = clamp(p.z, z0 + m, z1 - m); return p; };
const quake = (g, p, r, k = 1) => { const f = g.fx; f.crack(p, r * 1.6, 5, VIOLET); f.ring('#cbb0ff', p, .5, r * 1.8, .4, { w: .26 }); f.dustRing(p, r * 1.4); f.chunks(p, 22 * k, 11, '#8a86a8'); f.puff(p, g.arena.dust, 10 * k, 2.2, 6, .6, 1); lights.flash(p.clone().setY(1.4), VIOLET, 16, .45, 1.6); g.audio.boom(1.2 * k); g.shake(.5 * k); g.input.rumble(.8 * k, .5, 260); };

// ---- shared pieces of an attack ----
/** hand s goes up over him, follows until just before, and falls at `hit`. It stays on the stone unless free */
const slam = (B, g, t, on, s, a, hit, o = {}) => {
  const h = B.hand(s), P = g.player, k = 'sl' + s + a, S = B.S, lock = hit - .22, r = X().slam.r; if (t < a) return;
  on(k + 'w', a, () => { S[k] = onDeck(g, P.pos.clone().setY(0), 1); spot(g, S[k], { r, delay: (hit - a) / B.rate, dmg: X().slam.dmg, pal: B.pal, from: () => P.pos.clone().add(V(0, 0, -2)), track: (p) => { if (B.S !== S) return false; p.copy(S[k]); } }); g.audio.noise((hit - a) * .9, .3, 90, 380, { Q: 1, a: .4 }); });
  const at = S[k]; if (t < lock) at.lerp(onDeck(g, P.pos.clone().setY(0).addScaledVector(P.vel, .1), 1), 1 - Math.exp(-6 / 120));
  const rise = smooth(a, a + .5, t), fall = clamp((t - (hit - .15)) / .15); if (t < hit) { h.k = t < hit - .15 ? 6 : 50; h.q.copy(at).setY(lerp(0, 9 + .5 * Math.sin(t * 8), rise) * (1 - fall * fall)); h.pitch = lerp(-.5, 0, fall); h.yaw = Math.atan2(at.x - B.fig.pos.x, at.z - B.fig.pos.z) * .4; }
  else if (!o.free) { h.k = 20; h.q.copy(at).setY(0); h.pitch = 0; h.yaw = 0; }
  on(k + 'h', hit, () => { h.p.copy(at).setY(0); h.q.copy(h.p); h.pitch = 0; quake(g, at.clone(), r * .9); if (!o.free) B.expose('hand' + s, X().open.hand); });
};
/** a claw that comes across the bridge from the side and passes where he stands */
const claw = (B, g, t, i) => { const H = B.atk.hits[i], s = H.hand, h = B.hand(s), k = sgn(s), S = B.S, P = g.player, a = i ? B.atk.hits[i - 1].t + .12 : .2; if (t < a || t > H.t + .45) return; const key = 'c' + i; if (t < H.t - .18 || !S[key]) S[key] = P.pos.clone().setY(0); const c = S[key], u = (t - H.t) / .16, wind = smooth(a, H.t - .25, t); let x = u < -1 ? lerp(8, 11, wind) : -u * 8.5 + 2.5; x = Math.max(x, -7); h.k = u < -1 ? 8 : 30; h.q.copy(c).add(V(k * x, u < -1 ? lerp(4.5, 1.1, wind) : .4, -1.4 - Math.abs(x) * .18)); h.yaw = -k * lerp(1.1, .7, clamp(u + 1)); h.pitch = u < -1 ? -.3 : 0; };
const swept = (B, H) => { const g = B.g, f = g.fx, k = sgn(H.hand), c = B.S['c' + B.atk.hits.indexOf(H)] || g.player.pos, q = c.clone(); for (const [y, r] of [[.6, 6], [1.3, 6.6], [2.0, 6]]) f.arc(B.pal, q.clone().setY(y).add(V(0, 0, -3.6)), 0, k * .08, r, .28, -k); f.puff(q, g.arena.dust, 7, 1.4, 6, .4, .6); g.audio.swing(1); g.audio.noise(.4, .5, 200, 1300, { Q: .8 }); g.shake(H.fin ? .4 : .24); };
const hitP = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', ...o });
const gaze = (B, a = .5) => { B.gazeT = a; };

export const JUDGE_ATTACKS = {
  /** one hand comes down on him, and stays there */
  slam: { dur: 4.2, hits: [], w: [3, 2, 1.5], run(B, g, t, on, S) { on('s', 0, () => { S.s = B.nearHand(); }); B.lean(.35); slam(B, g, t, on, S.s, .15, 1.35); B.until(t, 1.35 + X().open.hand); } },
  /** one, then the other */
  hammer: { dur: 6.0, hits: [], w: [1, 2, 2], run(B, g, t, on, S) { on('s', 0, () => { S.s = B.nearHand(); S.o = S.s === 'L' ? 'R' : 'L'; }); B.lean(.45); if (t < 2.2) slam(B, g, t, on, S.s, .15, 1.2, { free: 1 }); slam(B, g, t, on, S.o, 1.0, 2.25); B.until(t, 2.25 + X().open.hand); } },
  swipe: { dur: 3.4, hits: [hitP(1.25, 14), hitP(2.2, 20, { hand: 'L', fin: 1, heavy: 1 })], w: [3, 2, 2], run(B, g, t) { B.lean(.3); claw(B, g, t, 0); claw(B, g, t, 1); } },
  swipes: { dur: 4.4, hits: [hitP(1.15, 12), hitP(1.85, 12, { hand: 'L' }), hitP(3.0, 22, { fin: 1, heavy: 1 })], w: [0, 2, 2], run(B, g, t) { B.lean(.3); for (let i = 0; i < 3; i++) claw(B, g, t, i); } },
  /** the sentence: pillars of violet fire that walk after him */
  sentence: { dur: 3.6, hits: [], w: [2, 2, 2], run(B, g, t, on) { B.lean(0); B.roar(t < 2 ? .4 : 0); const n = 3 + B.phase; for (let i = 0; i < n; i++) on('p' + i, .3 + i * .45, () => { const P = g.player, q = onDeck(g, P.pos.clone().setY(0).addScaledVector(P.vel, .25), .6); if (i === 0) g.hud.call('Culpado', '#cbb0ff', 1); spot(g, q, { r: X().sentence.r, delay: X().sentence.delay / B.rate, dmg: X().sentence.dmg, pal: B.pal, kind: 'bolt' }); g.audio.tone(220, 80, .5, .2, 'sawtooth', { wet: .5 }); }); } },
  /** his fist on the stone: a row of slabs gives way */
  quake: { dur: 3.2, hits: [], w: [0, 1.6, 2], run(B, g, t, on, S) { B.lean(.4); on('a', .2, () => { S.s = B.nearHand(); const A = g.arena, P = g.player, [hx, z0, z1] = A.bounds, t0 = A.tile(P.pos.x, P.pos.z); let row = t0 ? t0.k : 6, across = Math.random() < .5; const list = A.tiles.filter(q => !q.gone && (across ? q.k === row : q.i === (t0 ? t0.i : 2)) && Math.abs(q.x) < hx && q.z > z0 && q.z < z1); list.forEach(q => A.hole(q, 1.15 / B.rate, X().quake.back)); g.hud.hint('A pedra cede: saia das lajes que tremem', '#cbb0ff', 1); g.audio.tell(1); g.audio.noise(1.2, .35, 70, 240, { Q: 1, a: .8 }); });
    const h = B.hand(S.s || 'R'); if (t > .2 && t < 1.35) { h.k = 7; h.q.set(sgn(h.s) * 4.5, lerp(0, 7, smooth(.2, .9, t)), -10); } else if (t >= 1.35 && t < 2.4) { h.k = 30; h.q.set(sgn(h.s) * 4, 0, -10); h.pitch = 0; } on('b', 1.35, () => { const h_ = B.hand(S.s); h_.k = 40; h_.q.set(sgn(S.s) * 4, 0, -10); quake(g, V(sgn(S.s) * 4, 0, -10), 2.4); }); } },
  /** spirits of those the hero has beaten, one after another */
  echoes: { dur: 4.6, hits: [], w: [1.6, 2, 2], run(B, g, t, on) { B.lean(0); B.roar(t < 1.2 ? 1 : 0); on('a', .2, () => { g.audio.noise(1.4, .35, 200, 1500, { Q: 6, a: .9, wet: .7 }); }); const T_ = g.task; on('e0', .7, () => T_.echo()); if (B.phase > 0) on('e1', 2.3, () => T_.echo()); } },
  /** the hero's own blow, given back to him */
  verdict: { dur: 3.4, hits: [], w: [1.2, 1.4, 1.6], run(B, g, t, on) { B.lean(0); gaze(B); on('a', .2, () => g.task.mirror()); } },
  /** the black Thunderbird crosses the bridge */
  bird: { dur: 4.2, hits: [], w: [0, 1.6, 2], run(B, g, t, on) { B.lean(0); B.roar(t < 1 ? .8 : 0); on('a', .2, () => g.task.bird(B.phase)); } },
};
for (const k in JUDGE_ATTACKS) JUDGE_ATTACKS[k].range = [0, 99];

// ---- what he does differently from Boss ----
export const JUDGE = {
  reset(p) { up(this).reset.call(this, p); const F = this.fig; this.S = {}; this.open_ = {}; this.part = 'none'; this.gazeT = 0; this.fall_ = null; F.pos.set(0, -3.6, -24); F.yaw = 0; Object.assign(F.want, { fwd: 0, low: 0, sway: 0, wings: .3, roar: 0, sink: 0 }); F.headTo = null; for (const h of F.hands) { h.q.copy(this.rest(h.s)); h.p.copy(h.q); h.pitch = h.yaw = 0; h.k = 6; } F.snap(); this.pos.set(0, 0, -10); this.hold = 1.6; },
  get girth() { return this.part === 'head' ? 2.0 : this.part === 'none' ? .6 : 1.5; }, get solid() { return false; }, get movable() { return false; }, get harm() { return 1; },
  get opened() { return this.part !== 'none'; },
  get hittable() { return !this.dead && !this.inv && this.fig.group.visible; },
  hand(s) { return this.fig.hands[s === 'L' ? 0 : 1]; }, nearHand() { const x = this.g.player.pos.x; return Math.abs(x) < .5 ? pick(['L', 'R']) : x > 0 ? 'L' : 'R'; },
  /** where a hand waits: on the north end of the bridge and beside it */
  rest(s) { return V(sgn(s) * 8.6, 2.6, -14.5); },
  dist() { return 10; }, fwd() { return V(0, 0, 1); },
  /** how far he leans over the bridge */
  lean(k) { this.fig.want.low = k; this.fig.want.fwd = k * 4.5; }, roar(k) { this.fig.want.roar = k; },
  expose(k, s) { this.open_[k] = Math.max(this.open_[k] || 0, s); },
  until(t, end) { if (t >= end) this.over_ = 1; },
  set(st) { this.st = st; this.t = 0; }, blink() { }, slip() { }, react() { return false; }, chill(s) { this.chillT = Math.max(this.chillT, s); this.g.hud.call('Congelado', '#8fe6ff', 1); },
  start(id) { const A = this.C.attacks[id]; this.cold = this.chillT > 0; this.atk = A; this.aid = id; this.last = [id, ...this.last].slice(0, 3); this.fired = new Set(); this.told = new Set(); this.at = 0; this.S = {}; this.over_ = 0; this.set('attack'); },
  handPos(h, o = V()) { return o.copy(this.fig.joints['ha' + (h.hand === 'L' ? 'L' : 'R')]).add(V(0, -.2, 2.2)); },
  spot(k) { if (k === 'head') return V(this.fig.headP.x, 0, this.fig.headP.z + 2.6); return this.hand(k.slice(-1)).q.clone().setY(0).add(V(0, 0, 1.2)); },
  hitPoint(from) { const c = this.pos, d = V(from.x - c.x, 0, from.z - c.z), l = d.length() || 1; d.divideScalar(l); return c.clone().addScaledVector(d, Math.min(l * .6, this.girth)).setY(rand(.9, 1.7)); },
  aimPart(dt) { const O = this.open_; for (const k in O) if ((O[k] -= dt) <= 0) delete O[k]; if (['scene', 'exec', 'execDown'].includes(this.st)) return; const P = this.g.player.pos; let best = null, bd = 1e9; for (const k in O) { const d = flat(this.spot(k), P) - (k === this.part ? 1.5 : 0); if (d < bd) { bd = d; best = k; } } this.part = best || 'none'; const [hx, z0] = this.g.arena.bounds || [6, -12]; if (best) this.pos.copy(onDeck(this.g, this.spot(best), .4)); else this.pos.set(clamp(P.x, -hx + 1.5, hx - 1.5), 0, z0 + .5); },
  step(dt) {
    const g = this.g, P = g.player, F = this.fig; this.t += dt; this.habit.fade(dt); this.chillT = Math.max(0, this.chillT - dt); this.gazeT = Math.max(0, this.gazeT - dt); this.vel.set(0, 0, 0); this.alt = this.valt = this.airY = 0; if (this.st !== 'broken') this.posture = Math.max(0, this.posture - this.T.postureDecay * dt); if (g.over && this.st === 'attack') this.drop();
    if (!['attack', 'broken', 'exec', 'phase', 'scene'].includes(this.st)) { Object.assign(F.want, { low: .04, fwd: 0, sway: Math.sin(F.t * .4) * .5, wings: .3 + .08 * Math.sin(F.t * .5), roar: 0 }); F.headTo = null; }
    switch (this.st) {
      case 'idle': case 'intro': for (const h of F.hands) { h.k = 3; h.q.copy(this.rest(h.s)).add(V(0, Math.sin(F.t * .7 + sgn(h.s)) * .5, 0)); h.pitch = .25; h.yaw = -sgn(h.s) * .3; } if (this.st === 'idle' && !g.cine && !g.over && this.t > this.wait) this.start(this.pick()); break;
      case 'attack': this.attackStep(dt); break;
      case 'limp': for (const k in this.open_) if (k.startsWith('hand')) { const h = this.hand(k.slice(-1)); h.pitch = 0; } if (this.t > this.limpFor) this.recover(.2); break;
      case 'broken': case 'exec': this.sprawl(dt); if (this.st === 'broken' && this.t > this.T.brokenFor) { this.execReady = false; this.posture = 0; this.recover(.3); } break;
      case 'execDown': F.headTo = null; F.want.low = 0; F.want.roar = 1; F.want.wings = 1; if (this.t > 1.6) this.recover(.3); break;
      case 'phase': this.phaseStep(dt); break;
      case 'yield': F.want.low = .7; F.want.wings = 0; F.want.fwd = 1; F.want.sink = this.t > 1.2 ? Math.min(26, (this.t - 1.2) * 6) : 0; for (const h of F.hands) { h.k = 1.4; h.q.set(sgn(h.s) * 7, -this.t * 2.5, -16); } break;
    }
    this.aimPart(dt);
  },
  attackStep(dt) {
    const g = this.g, A = this.atk, t = this.at += dt * this.rate, S = this.S; for (const h of this.fig.hands) { h.k = 3; h.q.copy(this.rest(h.s)); h.pitch = .25; h.yaw = -sgn(h.s) * .3; } A.run(this, g, t, (k, at, fn) => { if (t >= at && !this.told.has(k)) { this.told.add(k); fn(); } }, S); if (this.st !== 'attack' || this.atk !== A) return; const lead = this.T.tell * this.rate, f = g.fx, P = g.player;
    A.hits.forEach((h, i) => {
      if (t >= h.t - lead && !this.told.has('g' + i)) { this.told.add('g' + i); const p = this.handPos(h), col = h.fin ? '#ffb24a' : GOLD, gl = f.glint(p, col, h.fin ? 3.2 : 2.4), tl = f.tell(p, col, (h.t - t) / this.rate, 2.2), gf = gl.fn, tf = tl.fn; gl.fn = (...a) => { this.handPos(h, p); gf(...a); }; tl.fn = (...a) => { this.handPos(h, p); if (this.st !== 'attack') tl.dead = 1; tf(...a); }; const mine = f.tell(P.pos.clone().setY(1.1), col, (h.t - t) / this.rate, 1.3), mf = mine.fn, mp = mine.m?.position; mine.fn = (...a) => { mf(...a); mp?.copy(P.pos).setY(1.2); if (this.st !== 'attack') mine.dead = 1; }; g.audio.tell(0); lights.flash(p, '#ffb65a', 10, .4, 1); }
      const k = 'h' + i; if (this.fired.has(k)) return; if (t >= h.t && !this.told.has(k)) { this.told.add(k); swept(this, h); } if (t >= h.t && t < h.t + .07 * this.rate) { const c = S['c' + i]; if (c && flat(c, P.pos) < X().claw.r) { this.fired.add(k); P.receive({ kind: 'p', dmg: h.dmg, heavy: h.heavy, fin: h.fin, hand: h.hand, boss: true, by: this, src: P.pos.clone().add(V(sgn(h.hand) * 2.4, 0, -1.6)) }); if (this.st !== 'attack') return; } } else if (t >= h.t + .07 * this.rate) this.fired.add(k); });
    if (this.st === 'attack' && (t >= A.dur || this.over_)) this.recover();
  },
  drop() { this.S = {}; this.open_ = {}; this.atk = null; this.over_ = 0; this.fig.headTo = null; this.set('idle'); },
  recover(x = 0) { this.drop(); const [a, b] = this.T.gap[this.phase]; this.wait = rand(a, b) * (this.chillT > 0 ? 1.4 : 1) + x + this.late; this.late = 0; },
  cut() { this.drop(); }, clearHaz() { }, stand(x) { this.recover(x); if (this.posture >= 100) this.breakGuard(); }, seize(st) { this.drop(); this.set(st); },
  /** a claw thrown back: the hand falls where it was met and stays open */
  parried(h) { const g = this.g; this.posture += h.fin ? 32 : 14; if (g.player.el === 'Lightning') { const p = this.handPos(h); g.fx.bolt(p.clone().setY(18), p, '#8fd0ff', .2, .24, 1); this.damage(14, 0, { quiet: 1 }); if (this.st === 'phase') return; } this.fig.flash('#ffffff', .8, 7); g.shake(.4); if (this.posture >= 100) return this.breakGuard(); if (!h.fin) return; const P = g.player, s = h.hand, H = this.hand(s); this.drop(); const at = onDeck(g, P.pos.clone().setY(0).add(V(sgn(s) * 1.6, 0, -3.2)), 1); H.k = 16; H.q.copy(at); H.pitch = 0; H.yaw = 0; this.limpFor = X().open.parry; this.set('limp'); this.expose('hand' + s, X().open.parry); quake(g, at, 1.6, .6); g.audio.roar(); },
  breakGuard() { const g = this.g; g.clearHazards(); this.drop(); this.posture = 100; this.set('broken'); this.execReady = true; this.fall_ = null; const p = this.fig.at('head'); g.audio.break_(); g.audio.roar(); g.hitstop(.2); g.slow(.35, .5); g.impact(1, '#efe4ff', p); g.shake(.8); g.hud.call('A cabeça dele cai ao alcance', GOLD); },
  /** head and hands on the stone in front of him */
  sprawl() { const F = this.fig, g = this.g; if (!this.fall_) { this.fall_ = onDeck(g, V(g.player.pos.x * .5, 0, Math.min(g.player.pos.z - 4.5, -5)), 2); quake(g, this.fall_.clone(), 2.6); } const e = this.fall_; F.want.low = 1; F.want.fwd = 5; F.want.wings = .1; F.want.roar = 0; F.headK = 7; F.headTo = V(e.x, 2.0, e.z - 2.4); for (const h of F.hands) { h.k = 7; h.q.set(e.x + sgn(h.s) * 5, 0, e.z - 2); h.pitch = 0; h.yaw = 0; } this.open_ = { head: .3 }; },
  beginExec() { this.execReady = false; this.kill = false; this.set('exec'); this.posture = 0; this.part = 'head'; }, endExec() { if (this.st !== 'exec') return; this.set('execDown'); this.fall_ = null; this.open_ = {}; this.g.audio.roar(); },
  damage(d, post, o = {}) { const far = !this.opened && !['broken', 'exec', 'scene'].includes(this.st); up(this).damage.call(this, d * (far ? X().far : this.part === 'head' ? X().headDmg : 1), far ? post * .4 : post, o); this.fig.flash('#ffffff', o.heavy ? .8 : .45, o.heavy ? 8 : 13); },
  toPhase() { const g = this.g; g.clearHazards(); this.drop(); this.set('phase'); this.ph = 0; this.execReady = false; g.slow(.3, .6); g.impact(1, '#dcc8ff'); g.shake(.6); g.onPhase(this.phase + 1); },
  phaseStep() { const g = this.g, F = this.fig, t = this.t; F.want.wings = 1; F.want.roar = t > .8 && t < 2.6 ? 1 : 0; F.want.low = t < .8 ? .6 : -.1; for (const h of F.hands) { h.k = 4; h.q.set(sgn(h.s) * 12, t < .8 ? 2 : 13, -17); h.pitch = -.6; } if (!this.ph && t > .9) { this.ph = 1; this.phase++; this.posture = 0; g.arena.setPhase(this.stage); g.task?.collapse?.(this.phase); g.audio.roar(); g.audio.music(this.stage + 1); g.shake(1); const c = F.at('chest'); g.impact(1, '#dcc8ff', c); g.fx.burst(c, this.pal, 6); for (let i = 0; i < 3; i++) g.fx.ring(this.pal.a, V(0, 0, -20), 2, 20 + i * 9, .7 + i * .2, { w: .2 }); g.input.rumble(1, 1, 700); } if (t > 3.2) { this.count = 0; this.queue = [...this.C.opener[this.phase]]; this.recover(.1); } },
  yield() { const g = this.g; this.drop(); this.execReady = false; this.inv = this.dead = true; this.set('yield'); g.clearHazards(); g.slow(.25, 1); g.impact(1, '#ffffff'); g.shake(.8); g.audio.roar(); g.audio.break_(); g.onVictory(); },
  bulk() { return []; },
  /** the camera of this fight: behind him, looking up the bridge at the judge. t >= 0: seconds of the entrance */
  frame(pos, look, dt, t) {
    const g = this.g, P = g.player, I = g.input, F = this.fig, C = TUNE.camera; if (t >= 0) { const k = smooth(.4, 4.2, t); g.camYaw = Math.PI; pos.set(3.5 - k * 3.5, 1.0 + k * 2.6, P.pos.z + 4 + k * 3.5); look.set(0, lerp(13, 5, k), -22); return { fov: lerp(56, X().cam.fov, k), kp: t < .1 ? 90 : 6 }; }
    const K = X().cam, free = Math.hypot(I.look.x, I.look.y) > .05, want = wrap(Math.atan2(this.pos.x * .6 - P.pos.x, -24 - P.pos.z) - Math.PI); if (g.lock) { g.camYaw = Math.PI + clamp(wrap(g.camYaw - Math.PI) + wrap(want - wrap(g.camYaw - Math.PI)) * Math.min(1, dt * 3), -.5, .5); g.orb[0] = free ? clamp(g.orb[0] - I.look.x * 2.4 * dt, -1, 1) : damp(g.orb[0], 0, C.orbitReturn, dt); g.orb[1] = free ? clamp(g.orb[1] + I.look.y * 1.8 * dt, -.25, .55) : damp(g.orb[1], 0, C.orbitReturn, dt); } else { g.camYaw -= I.look.x * 3 * dt; g.orb[0] = 0; g.orb[1] = clamp(g.orb[1] + I.look.y * 1.8 * dt, -.25, .7); }
    const f = yawDir(g.camYaw + g.orb[0]); this.zoom = damp(this.zoom ?? 0, this.opened && flat(this.pos, P.pos) < 6 ? 1 : 0, 2.5, dt); const z = this.zoom, D = lerp(K.dist, K.near, z); pos.copy(P.pos).addScaledVector(f, -D * Math.cos(g.orb[1] * .8)).setY(lerp(K.height, 2.7, z) + g.orb[1] * 5 + P.alt * .6); look.copy(P.pos).addScaledVector(f, 8).setY(lerp(K.look, 1.9, z) + P.alt * .6 + (this.st === 'phase' ? 3.5 : 0)); return { fov: K.fov, kp: 8 };
  },
  render(dt) {
    const g = this.g, F = this.fig, s = g.state, P = g.player; if (s === 'select') { F.pos.set(2.5, -6, -16); F.yaw = -.15; Object.assign(F.want, { low: .15, fwd: 0, wings: .5, roar: 0, sink: 0 }); for (const h of F.hands) { h.q.set(sgn(h.s) * 8, 3, -8); h.pitch = .3; } this.pos.set(2.5, 0, -6); } else if (s === 'title') return; if (s === 'intro') this.step(Math.min(dt, .04));
    F.look.copy(P.pos).setY(1.2); F.aim = null; F.update(dt); F.aim = this.opened ? this.pos.clone().setY(1.3) : F.at('head'); F.rig.pos.copy(F.pos);
    if (dt > 0 && s !== 'title') { const h = F.headP, e = F.headM; for (const k of [-1, 1]) if (Math.random() < .25 + this.gazeT) g.fx.add.emit({ p: e.localToWorld(V(k * .55, .22, 1.55)), v: V(0, rand(.2, .7), 0), life: .4, s: .28, c: this.gazeT > 0 ? '#ffffff' : '#ffd27a', pow: 1.6 }); if (Math.random() < .4) g.fx.add.emit({ p: V(rand(-6, 6), rand(-2, 1), -23 + rand(-2, 4)), v: V(rand(-.3, .3), rand(1, 3), 0), life: rand(1.2, 2.2), s: rand(.08, .18), c: pick(['#ff8a3a', '#ffb05a', '#a45cff']), pow: 1.5, g: -1 }); }
    if (this.opened && s === 'fight' && !g.over && !['exec', 'scene'].includes(this.st) && (this.mt = (this.mt || 0) - dt) < 0) { this.mt = .5; const r = this.girth + 1.2; g.fx.ring(GOLD, this.pos, r * 1.35, r, .55, { w: .09, pow: 1.5 }); }
    this.hpGhost = this.hpGhost > this.hp ? Math.max(this.hp, this.hpGhost - dt * 260) : this.hp;
  },
};

// ---- the spirits he calls ----
/** figure, clips and stance of each echo, the moment in the clip where its blow lands, and what it does */
const ECHO = {
  cronos: { fig: 'cronos', clips: bossClips, st: BS, clip: 'lunge', at: .88, col: '#ff8a5a', name: 'O eco de Cronos: apare' },
  omega: { fig: 'omega', clips: omegaClips, st: OS, clip: 'dash', at: .8, col: '#6ad0ff', name: 'O eco de Omega: apare' },
  trovao: { fig: 'trovao', clips: trovaoClips, st: TS, clip: 'storm', at: .62, col: '#ffd27a', sky: 1, name: 'O eco do Trovão Branco: saia dos círculos' },
};
/** which of the campaign's chapters each one is */
const BEATEN = { cronos: 'hour', omega: 'door', trovao: 'babel' };

export class Judgement {
  constructor(g) { this.g = g; this.label = 'Veredito'; this.k = 0; this.state = 'quiet'; this.text = 'A corte está reunida'; this.figs = {}; this.ghosts = []; this.seq = 0; this.et = 0; this.done = {}; this.lesson = null; if (g.arena.way) { g.arena.mend(); g.arena.onFall = t => this.slabFell(t); } /* the game also makes a task while it leaves the road that leads here */ this.tb = null; this.built = false; }
  get B() { return this.g.boss; }
  get hush() { return this.g.over === 'exit'; } get staged() { return this.g.over === 'exit'; } get prompt() { return ''; }
  build() { this.built = true; const g = this.g; this.order = Object.keys(ECHO); const won = cleared(), known = this.order.filter(k => won.includes(BEATEN[k])); if (known.length) this.order = known; this.order.sort(() => Math.random() - .5); }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, B = this.B, A = g.arena; if (g.over) return; this.k = clamp(1 - B.hp / B.maxHp); this.state = B.phase > 1 ? 'close' : B.phase ? 'run' : 'quiet'; this.text = ['A corte está reunida', 'A ponte está condenada', 'Sentença final'][B.phase];
    // whoever stands over nothing falls, and is put back on the stone
    if (A.holeAt(P.pos) && P.alt < .3 && P.st !== 'dead' && !g.cine) this.fell();
    this.ghostStep(dt);
  }
  fell() { const g = this.g, P = g.player, A = g.arena; const at = P.pos.clone(); g.fx.puff(at, A.dust, 8, 1.4, 3, .6); g.audio.noise(.5, .5, 900, 200, { Q: 1 }); g.hud.call('Pela beirada!', '#ff8a90'); g.shake(.6); P.damage(X().fall * g.diff.dmg, true); P.stats.hits++; const [hx, z0, z1] = A.bounds; const safe = A.tiles.filter(t => !t.gone && Math.abs(t.x) < hx && t.z > z0 && t.z < z1).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0]; if (safe) P.pos.set(safe.x, 0, safe.z); else P.pos.set(0, 0, 0); P.vel.set(0, 0, 0); P.inv = 1.4; P.fig.ghost(P.pal.a, .5); g.fx.ring(P.pal.a, P.pos, .3, 2.6, .5); if (P.hp <= 0 && P.st !== 'dead') { P.set('dead', 'die'); g.onDeath(); } }
  slabFell(t) { const g = this.g; if (g.state !== 'fight') return; const p = V(t.x, 0, t.z); g.fx.chunks(p, 4, 5, '#8a86a8'); g.fx.puff(p, g.arena.dust, 3, 1, 2); if (Math.random() < .3) g.audio.boom(.35); g.shake(.06); }
  /** the bridge loses a stretch with every phase */
  collapse(n) { const g = this.g, A = g.arena; A.drop(n); g.hud.call(n === 1 ? 'A outra ponta da ponte está caindo' : 'As laterais da ponte estão caindo', '#cbb0ff'); g.audio.noise(2, .5, 120, 50, { type: 'lowpass', wet: .4 }); const [hx, z0, z1] = A.bounds, P = g.player.pos; P.x = clamp(P.x, -hx + .5, hx - .5); P.z = clamp(P.z, z0 + .5, z1 - .5); }
  resume(n) { this.g.arena.drop(n, true); this.g.arena.setPhase(n, true); }
  // ---- spirits ----
  /** a copy of a fighter drawn as a spirit of one colour, kept for the next time */
  spirit(key, figId, clips, stance, style, col) {
    let s = this.figs[key]; if (s) return s; const g = this.g, src = g.figs[figId]; if (!src) return null; const f = new src.constructor(src.D); f.u.uFlashCol.value.set(col); f.u.uGhost.value = 0; const m = ghostChar(f.u); f.group.traverse(o => { if (o.isMesh) o.material = m; });
    s = this.figs[key] = { a: new Actor(g, f, clips, stance, style, PAL[figId] || PAL.judge), f, m }; s.a.hide(); return s;
  }
  /** brings spirit s beside the hero and lets it give its blow `lead` seconds from now */
  haunt(s, clip, clipAt, lead, side, o = {}) {
    const g = this.g, P = g.player, at = onDeck(g, P.pos.clone().add(V(side * 2.4, 0, o.back ?? -1.6)), .5), a = s.a; a.pos.copy(at); a.yaw = Math.atan2(P.pos.x - at.x, P.pos.z - at.z); for (const c of s.f.cloths) c.ready = false; const wait = Math.max(0, lead - clipAt);
    this.ghosts.push({ s, t: 0, clip, wait, lead, follow: o.follow ?? true, played: false, life: lead + .9 }); g.fx.puff(at, o.col || '#8a6ad0', 7, .9, 2, .7); g.audio.vanish();
  }
  ghostStep(dt) {
    const g = this.g, P = g.player; this.ghosts = this.ghosts.filter(q => { const a = q.s.a; q.t += dt; if (!q.played && q.t >= q.wait) { q.played = true; a.an.play(a.clips[q.clip] || a.clips.combo, { hits: [] }); } if (q.follow && q.t < q.lead - .2) { a.yaw = Math.atan2(P.pos.x - a.pos.x, P.pos.z - a.pos.z); const d = flat(a.pos, P.pos); if (d > 2.2 && q.t > q.lead - .55) a.pos.lerp(onDeck(g, P.pos.clone(), .5), Math.min(1, dt * 7)); }
      q.s.f.u.uGhost.value = q.gone ? Math.max(0, q.s.f.u.uGhost.value - dt * 3) : Math.min(.9, q.t * 2.2) * clamp((q.life - q.t) * 2.5); if (q.t >= q.life || g.over) { a.hide(); return false; } return true; });
  }
  /** the gold blow of a spirit: parry it and it breaks, and the judge pays for it */
  blow(s, lead, dmg, col) {
    const g = this.g, P = g.player, a = s.a; let told = 0; const H = g.addHaz({ t: 0, delay: lead, gold: 1, inside: () => true, step: dt => { H.t += dt; const q = this.ghosts.find(x => x.s === s); if (!q) return false; const at = a.pos.clone().setY(1.25); if (!told && H.t > lead - g.boss.T.tell) { told = 1; g.fx.glint(at, GOLD, 1.3); g.fx.tell(P.pos.clone().setY(1.1), GOLD, lead - H.t, 1.2); g.audio.tell(0); }
      if (H.t >= lead && !H.done) { H.done = 1; g.fx.arc(PAL.judge, at, a.yaw, -.4, 2.4, .25, 1); g.audio.swing(1); if (flat(a.pos, P.pos) < X().echo.reach) P.receive({ kind: 'p', dmg, heavy: 1, fin: 1, src: a.pos.clone(), onParry: () => this.spent(q, col) }); } return H.t < lead + .12; } });
  }
  spent(q, col) { const g = this.g, B = this.B, a = q.s.a, p = a.pos.clone().setY(1.2); q.life = q.t + .3; g.fx.burst(p, { ...BOLTS, a: col }, .9); g.fx.sparks(p, col, 24, 11); lights.flash(p, col, 10, .3, 1.4); g.audio.glass(.7); const c = B.fig.at('chest'); g.fx.bolt(p, c, col, .18, .3, .6); B.posture += X().echo.posture; if (B.hittable) B.damage(X().echo.dmg, 0, { quiet: 1 }); if (B.posture >= 100 && B.st !== 'broken' && B.hittable) B.breakGuard(); }
  /** the spirit of somebody the hero has beaten */
  echo() {
    const g = this.g, P = g.player, id = this.order[this.seq++ % this.order.length], E = ECHO[id], s = this.spirit('echo' + id, E.fig, E.clips, E.st, { freq: 1.2, stride: .36, lean: 6 }, E.col); if (!s) return; const side = Math.random() < .5 ? 1 : -1, lead = X().echo.lead; g.hud.call(E.name, E.col, 1);
    if (E.sky) { this.haunt(s, E.clip, E.at, lead, side, { col: E.col, back: -3, follow: false }); for (let i = 0; i < 3; i++) spot(g, onDeck(g, i ? P.pos.clone().add(V(rand(-3.5, 3.5), 0, rand(-3.5, 3.5))) : P.pos.clone().addScaledVector(P.vel, .3), .5), { r: 1.7, delay: lead + i * .12, dmg: X().echo.bolt, kind: 'bolt', pal: PAL.trovao }); return; }
    this.haunt(s, E.clip, E.at, lead, side, { col: E.col }); this.blow(s, lead, X().echo.hit, E.col);
  }
  /** the hero's own blow */
  mirror() {
    const g = this.g, P = g.player, mv = fightingAs(P.id).moves, s = this.spirit('self' + P.id, P.id, playerClips(mv, P.id), stanceOf(P.id, mv), styleOf(P.id, mv), '#b77bff'); if (!s) return; g.hud.call(`Seu próprio golpe, ${HEROES[P.id].name}`, '#cbb0ff', 1); const lead = X().echo.lead + .1; this.haunt(s, 'heavy', .4, lead, Math.random() < .5 ? 1 : -1, { back: .6 }); this.blow(s, lead, X().echo.self, '#b77bff');
  }
  // ---- the Thunderbird ----
  bird(phase) {
    const g = this.g, P = g.player, f = g.fx, tb = this.tb ||= (() => { const t = thunderbird(); g.scene.add(t.group); return t; })(), dive = phase > 1 && Math.random() < .6 || Math.random() < .35, lane = P.pos.x, z0 = -30, z1 = 24; g.hud.hint(dive ? 'O Pássaro-Trovão negro mergulha em você: apare' : 'O Pássaro-Trovão negro: saia da linha', '#cbb0ff', 1); g.audio.noise(1, .5, 1800, 500, { Q: 3, a: .3, wet: .6 }); g.audio.tell(1);
    const lead = X().bird.lead, warn = dive ? null : f.beam({ a: RED, b: '#5a0aa0', hot: '#ffd0f0', style: 3 }), p0 = V(lane, .05, -12), w = X().bird.w; warn?.set(p0, 0, 26, w, .2);
    let t = 0, hit = 0, back = 0, sent = 0; const from = V(lane + (dive ? 7 : 0), 12, z0), aim = V(), pos = V(); const H = g.addHaz({ t: 0, delay: lead, ...(dive ? { gold: 1, inside: () => true } : { inside: q => Math.abs(q.pos.x - lane) < w / 2 + .15 }), step: dt => {
      t += dt; H.t = t; tb.flap(dt, 1); if (back) { pos.lerp(this.B.fig.at('chest'), Math.min(1, dt * 5)); tb.place(pos, Math.PI, -.3); if (pos.distanceTo(this.B.fig.at('chest')) < 2.5 || t > lead + 2.4) { if (this.B.hittable) { this.B.damage(X().bird.dmgBack, 0, { quiet: 1 }); this.B.posture += 24; if (this.B.posture >= 100) this.B.breakGuard(); } f.burst(pos, BOLTS, 3); g.audio.thunder(1); return false; } return true; }
      if (dive) { aim.copy(P.pos).setY(1.3); const u = smooth(.2, lead, t); if (t < lead) pos.lerpVectors(from, aim, u * u); else { pos.z += dt * 24; pos.y += dt * 5; } tb.place(pos, 0, t < lead ? .5 * (1 - u) + .15 : -.3); if (!sent && t > lead - g.boss.T.tell) { sent = 1; f.glint(pos.clone(), GOLD, 2); f.tell(P.pos.clone().setY(1.2), GOLD, lead - t, 1.4); g.audio.tell(0); } if (!hit && t >= lead) { hit = 1; P.receive({ kind: 'p', dmg: X().bird.dmg, heavy: 1, fin: 1, src: pos.clone().add(V(0, 0, -2)), onParry: () => { back = 1; g.hud.call('Devolvido a ele', P.pal.a, 1); } }); } }
      else { const u = (t - lead) / .7; pos.set(lane, lerp(9, 1.5, smooth(.3, lead, t)) + Math.max(0, u - .4) * 8, t < lead ? lerp(z0, -14, t / lead) : lerp(-14, z1, u)); tb.place(pos, 0, t < lead ? .25 : 0); if (t >= lead) { warn?.end(); if (Math.random() < .7) f.bolt(pos.clone(), V(lane + rand(-w, w) / 2, 0, pos.z), BOLTS.a, .1, .18, .8); if (!hit && Math.abs(pos.z - P.pos.z) < 2.2) { if (H.inside(P)) { hit = 1; P.receive({ kind: 'r', dmg: X().bird.dmg, src: pos.clone() }); } } if (phase && !H.pooled && u > .4) { H.pooled = 1; for (let i = 0; i < 3; i++) spot(g, onDeck(g, V(lane, 0, -6 + i * 6), .5), { r: 1.3, delay: .9, dmg: 10, kind: 'bolt', pal: BOLTS }); } } }
      return t < lead + .9; }, end: () => { warn?.end(); tb.hide(); } });
  }
  // ---- the end of the court ----
  hit() { }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.clearHazards(); g.duel.shut(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.hud.cine(true); this.et = 0; this.done = {}; const P = g.player; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); P.alt = 0; const A = g.arena; A.tiles.forEach(t => { if (t.gone === 2) { t.gone = 0; t.y = 0; t.warn = 0; } }); A.place(); for (const q of this.ghosts) q.s.a.hide(); this.ghosts = []; this.tb?.hide(); if (!A.tile(P.pos.x, P.pos.z) || A.holeAt(P.pos)) P.pos.set(0, 0, 0); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  frame(dt) {
    const g = this.g, A = g.arena, P = g.player, t = this.et += dt; g.cine = true; P.vel.set(0, 0, 0); P.yaw = Math.PI; P.pos.x = damp(P.pos.x, 0, 1.5, dt);
    this.once('line', 1.0, () => g.hud.talk('Rhadamanthus', 'Os vivos podem passar. Desta vez.')); this.once('crack', 2.6, () => { A.pass(); g.audio.noise(3, .6, 80, 40, { type: 'lowpass', wet: .5 }); g.audio.boom(1.2); g.shake(.8); }); if (t > 2.6 && t < 5.5) g.shake(dt * 1.2);
    this.once('hush', 5.2, () => g.hud.talk()); this.once('wind', 5.8, () => { g.audio.bell(); g.audio.noise(2.5, .4, 600, 2600, { Q: 1.5, a: 1, wet: .6 }); g.hud.phaseCard('O caminho está aberto', 'O Castelo do Vento'); }); this.once('dark', 9.2, () => g.hud.dark(true)); return t > 10;
  }
  cam() { const t = this.et, P = this.g.player; if (t < 5.4) { const k = smooth(0, 5.4, t); return { pos: V(8 - k * 4, 4 + k * 1.5, P.pos.z + 9), look: V(0, 8 - k * 2.5, -23), fov: 58, kp: t < .05 ? 300 : 3 }; } const k = smooth(5.4, 9.6, t); return { pos: V(3.5 - k * 2.5, 3.2 + k, P.pos.z + 6 - k * 3), look: V(k * 14, 6 + k * 20, -40 - k * 40), fov: 58, kp: 2 }; }
  next() { return BOSSES.royal ? { boss: 'royal', arena: 'gate', retry: 'Tentar de novo a partir do portão' } : null; }
  card() { return { title: 'A sessão está encerrada', line: 'A montanha se abre, e o vento constrói uma estrada até o castelo.' }; }
  render(dt) { for (const q of this.ghosts) q.s.a.render(dt); }
  dispose() { const g = this.g; if (g.arena.onFall) g.arena.onFall = null; for (const k in this.figs) { const s = this.figs[k]; s.a.hide(); g.scene.remove(s.f.group); s.m.dispose(); } this.figs = {}; this.ghosts = []; if (this.tb) { g.scene.remove(this.tb.group); this.tb = null; } }
}
