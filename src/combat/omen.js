// Castle Machiavelli, fourth part: Prince Agouro and Alice. He cannot be brought under a third of his life while the thread runs from her to him. Beat her guard down (she has no life bar), then hold him off while the rings close: Kaiser gets through to her, and the thread ends with her life.
// AGOURO_ATTACKS in the format of attacks.js, AGOURO laid over Boss (the lock on his life), Omen the task (her body, her vines, the strangling of everybody at once), Cut and Last its two scenes.
import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Actor, Beat, Scene } from './cataclysm.js'; import { fightingAs } from './gear.js'; import { playerClips, stanceOf, styleOf } from '../anim/playerClips.js'; import { aliceClips, agouroClips, AIS } from '../anim/agouroClips.js'; import { alkorClips, ALS } from '../anim/alkorClips.js'; import { kaiserClips, KS } from '../anim/kaiserClips.js'; import { Ember } from '../characters/kaiser.js'; import { HEX, SKULL } from '../world/crypt.js'; import { Flight } from './flight.js';
const O_ = () => TUNE.agouro, RED = '#ff2a3c', INK = '#0b0a12', PALE = '#ece6ff', GOLD = '#ffd27a', THREAD = { a: '#7a4bff', b: '#12061e', hot: '#e6d8ff', style: 3 }, fin = { fin: 1, heavy: 1 }, NAME = id => id[0].toUpperCase() + id.slice(1);
export const plumes = (g, p, n = 10, s = 1) => { for (let i = 0; i < n; i++) g.fx.puff(p.clone().add(V(rand(-.5, .5) * s, rand(-.5, .9) * s, rand(-.5, .5) * s)), i % 3 ? INK : '#262640', 1, .45 * s, 3, .7, .9); };

// ---- Prince Agouro ----
const quill = (B, g, off, v) => { const p = B.rig.world('chest').setY(1.35); g.wave(p, B.toPlayer() + off, v, false, { y: 1.35, turn: .25, turnFor: .4, dmg: O_().quill, pal: PAL.agouro }); };
const fan = n => (B, g) => { for (let i = 0; i < n; i++) quill(B, g, (i / (n - 1) - .5) * .9, 14); plumes(g, B.rig.world('chest'), 8); g.audio.swing(1); g.audio.noise(.3, .3, 1800, 500, { Q: 1.5 }); };
const call = (B, g) => { const p = B.rig.world('head'); g.fx.glint(p, GOLD, 1.2); g.audio.tell(0); g.audio.tone(620, 380, .35, .16, 'sawtooth', { wet: .6 }); };
/** he comes apart into ravens; a red circle says where the ravens are going to be a man again */
const scatter = (B, g) => { plumes(g, B.rig.world('chest'), 26, 1.4); g.audio.vanish(); g.audio.noise(.9, .35, 900, 300, { Q: 1, a: .1, wet: .4 }); B.gone = B.inv = B.away = true; B.trail?.clear(); };
const gather = (B, g) => { const P = g.player, p = P.pos.clone().addScaledVector(P.vel, .22); g.arena.clampIn(p); B.pos.set(p.x, 0, p.z).addScaledVector(yawDir(P.yaw + Math.PI), .4); g.arena.clampIn(B.pos); B.vel.set(0, 0, 0); };
const appear = (B, g) => { B.gone = B.inv = B.away = false; for (const c of B.fig.cloths) c.ready = false; B.yaw = B.toPlayer(); plumes(g, B.pos.clone().setY(1), 18, 1.2); };
/** the mantle opens and the room fills: feathers fall in straight lines across it */
const rain = i => (B, g) => { const P = g.player, T = O_().lane; g.lane(P.pos.clone().addScaledVector(P.vel, .2), i * 1.1 + rand(-.3, .3), T.w, T.delay, T.dmg); if (i % 2) g.lane(P.pos.clone(), i * 1.1 + Math.PI / 2, T.w, T.delay, T.dmg); plumes(g, B.rig.world('chest'), 5, 1.6); };
const arc = (r, a) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(3.6, 82), ...o });
export const AGOURO_ATTACKS = {
  wings: { hits: [h('dou', .72, 13), h('nuki', 1.24, 15, fin)], moves: [[.36, .72, 2.0, 13], [.90, 1.24, 2.0, 12]], range: [0, 7], w: [3, 2.4] },
  rend: { hits: [h('nuki', .56, 11), h('dou', .98, 12), h('kiri', 1.70, 20, { ...fin, s: arc(3.9, 60) })], moves: [[.24, .56, 2.0, 13], [.70, .98, 2.0, 11], [1.30, 1.70, 2.0, 12]], range: [0, 6.5], w: [2, 3] },
  pierce: { hits: [h('a5', .96, 19, { ...fin, s: arc(4.4, 34) })], moves: [[.66, .96, 2.0, 42]], range: [4, 22], w: [2.2, 2.4] },
  feathers: { hits: [], cues: [[.40, call], [.80, fan(3)], [1.30, fan(4)]], range: [3, 22], w: [2.4, 1.8] },
  swoop: { hits: [{ t: 1.14, n: 'kiri', kind: 'r', dmg: 18, s: { type: 'circle', r: 3.0 }, heavy: 1 }], leap: [.52, 1.14], range: [3, 14], w: [2, 1.6] },
  flock: { hits: [{ t: 1.72, n: 'kiri', kind: 'r', dmg: 19, s: { type: 'circle', r: 3.0 }, heavy: 1 }], cues: [[.60, scatter], [1.02, gather], [1.52, appear]], tellAt: 1.04, range: [0, 24], w: [1.2, 2.2] },
  storm: { hits: [], cues: [[.80, (B, g) => { g.audio.roar(); g.hud.hint('Penas. Saia das linhas vermelhas', '#ffc0c8', 1); }], [.95, rain(0)], [1.45, rain(1)], [1.95, rain(2)], [2.45, rain(3)]], range: [0, 40], w: [0, .6] },
};
const up = B => Object.getPrototypeOf(B);
export const AGOURO = {
  /** while the thread holds, what is taken from him under the mark comes straight back out of her */
  damage(d, post, o) { const T = this.g.task; if (T?.bound && this.hittable) { const low = this.maxHp * this.T.steps[0] + 1, room = Math.max(0, this.hp - low) / 1.8; if (d > room) { d = room; post = 0; T.holds(); } } up(this).damage.call(this, d, post, o); },
  set(st, clip, o) { if (this.away && st !== 'attack') this.gone = this.inv = this.away = false; up(this).set.call(this, st, clip, o); },
  reset(n) { this.away = false; up(this).reset.call(this, n); }, leave() { },
};

// ---- Kaiser ----
/** the man with the fire, whoever needs him here: the thread's end (Omen) and the last road out (flight.js) */
export function kaiser(g) { const c = new Actor(g, g.figs.kaiser, kaiserClips, KS, { freq: 1.6, stride: .36, lean: 8 }, PAL.kaiser); (g.kaiEmber ||= new Ember(g)).on(c.fig); c.shown = 1; c.y = 0; return c; }
const flare = (g, p, n = 1) => { g.fx.ring(PAL.kaiser.a, p, .3, 2.6 * n, .35, { w: .2 }); g.fx.sparks(p.clone().setY(1), PAL.kaiser.a, 30 * n, 9); g.fx.puff(p.clone().setY(.8), '#ff8a5a', 5, .8, 2, .5); g.audio.vanish(); };

// ---- Alice ----
const goal = t => { const e = globalThis.document?.querySelector('#goal'); if (e) e.textContent = t; };
const POSTS = [V(0, 0, -9.6), V(9.2, 0, 1.2), V(-9.2, 0, 1.2)];
export class Omen {
  constructor(g, leg) {
    this.g = g; this.B = g.boss; this.leg = leg; this.st = leg ? 'in' : 'fight'; this.it = this.et = this.t = 0; this.done = {}; this.k = 1; this.label = 'Alice'; this.bound = true; this.strands = 3; this.post = 0; this.vine = 6; this.grip = O_().grip.first; this.tries = 0; this.guardT = 0; this.cast = {}; this.fade = 0; this.thread = [];
    const A = g.arena; if (!A.lamps) return; /* only passing through, on the way to the gallery */ goal(this.B.C.goal); A.resetTower(); A.gateTo = .35; A.fill = A.fillTo = .55; A.flow = .3; for (const l of A.lamps) l.to = .55; const al = this.al = new Actor(g, g.figs.alice, aliceClips, AIS, { freq: 1, stride: .1, lean: 0 }, PAL.agouro); al.pos.copy(POSTS[0]); al.y = .35; al.fig.u.uDissolve.value = 0; al.shown = !leg; g.figs.alicef.group.visible = false; this.thing = { p: V(), r: .6, y: 1.5, first: 1, hit: (P, dmg, heavy) => this.struck(heavy) }; g.things.add(this.thing); if (!leg) this.tie();
  }
  get entering() { return this.st === 'in'; } get hush() { return this.g.over === 'exit' || this.st === 'in'; } get idle() { return !this.bound; } get staged() { return this.st === 'in' || !!this.sc || this.g.over === 'exit' && this.et > .1; }
  get state() { return this.held ? 'heard' : this.k < .35 ? 'chant' : 'quiet'; } get text() { return this.held ? 'Sufocando' : ['Sem o fio', 'Kaiser está quase lá', 'Kaiser avança', 'A guarda dela'][this.strands]; }
  get goal() { return this.bound && !this.sc && !this.held && this.B.hp < this.B.maxHp * .5 ? this.thing : null; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  tie() { if (this.thread.length) return; for (let i = 0; i < 3; i++) this.thread.push(this.g.fx.ray({ ...THREAD, a: ['#7a4bff', '#b06aff', '#4a2ad0'][i] }, 2)); }
  untie(n = 3) { while (n-- > 0 && this.thread.length) this.thread.pop().end(); }
  /** he took nothing: the light runs down the thread and she jerks */
  holds() { const g = this.g; if (this.t - (this.held_ ?? -9) < 1.4) return; this.held_ = this.t; const a = this.al.rig.world('chest'), b = this.B.rig.world('chest'); for (let i = 0; i < 12; i++) { const u = i / 12; g.fx.sparks(a.clone().lerp(b, u), THREAD.a, 2, 4); } g.audio.tone(240, 480, .4, .14, 'triangle', { wet: .6 }); this.al.an.play(aliceClips.flinch); g.hud.hint(this.told ? 'O fio o sustenta' : 'Ele não cai enquanto o fio existir. Chegue até Alice', '#c9a8ff', 1); this.told = 1; }
  struck(heavy) {
    const g = this.g, al = this.al, p = al.rig.world('chest'), T = O_().alice; if (!this.bound || this.sc || this.held || this.st !== 'fight' || g.over) return; this.k = Math.max(0, this.k - (heavy ? T.heavy : T.light)); this.guardT = 3.4; plumes(g, p, 5, .7); g.fx.ring(THREAD.a, p, .2, 1.4, .2, { up: true, face: yawDir(al.yaw), w: .22 }); g.audio.guard(); if (!al.busy) al.an.play(aliceClips.flinch);
    if (this.B.st === 'idle' && this.B.dist() > 3.6 && (this.rush ?? -9) < this.t - T.rush) { this.rush = this.t; this.B.queue = ['pierce']; this.B.wait = Math.min(this.B.wait, this.B.t + .5); } if (this.k <= 0) this.sc = new Cut(this);
  }
  resume(n) { this.st = 'fight'; this.g.cine = false; this.al.shown = 1; this.tie(); if (n > 0) this.free(1); } hit() { }
  /** the thread goes with her: the marks leave her and she lies on the stone, Kaiser on one knee beside her. quiet: a retry, it has already happened */
  free(quiet) { const g = this.g, a = this.al, A = g.arena; this.bound = false; this.strands = 0; this.untie(); this.k = 0; goal('Agora ele pode cair. Acabe com isso'); g.things.drop(this.thing); a.hide(); const f = this.alf = new Actor(g, g.figs.alicef, aliceClips, AIS, { freq: 1, stride: .1, lean: 0 }, PAL.agouro); f.pos.copy(quiet ? POSTS[0] : a.pos).setY(0); f.y = 0; f.yaw = quiet ? 0 : a.yaw; f.an.play(aliceClips.fall, { t: quiet ? 4 : 0, blend: .01 }); f.shown = 1; for (const l of A.lamps) l.to = 1; A.fillTo = 0; if (quiet) this.beside(); }
  /** where he stays for the rest of the fight */
  beside(from) { const g = this.g, f = this.alf, k = this.kai ||= kaiser(g), d = yawDir(f.yaw), o = V(d.z, 0, -d.x); if (from && o.dot(from) > 0) o.negate(); /* never between her and the camera */ k.pos.copy(f.pos).addScaledVector(o, .9); g.arena.clampIn(k.pos); k.yaw = Math.atan2(f.pos.x - k.pos.x, f.pos.z - k.pos.z); k.an.play(kaiserClips.vigil); }
  step(dt) {
    const g = this.g, A = g.arena, B = this.B, P = g.player, T = O_(), al = this.al; A.face.copy(P.pos).setY(1.4); if (g.over) A.face.set(0, 1.4, 11); if (this.st === 'in') return this.enter(dt); if (this.sc) { this.sc.step(dt); return; } if (g.over || g.cine) { this.drift(dt); return; } this.t += dt; this.drift(dt); if (this.fade > 0) this.leaveCast(dt); if (!this.bound) return;
    this.once('tip', 2.2, () => g.hud.call('Um fio vai das costas dela até as dele', PALE, 1)); if ((this.guardT -= dt) < 0) this.k = Math.min(1, this.k + T.alice.mend * dt); if (this.held) return this.hold(dt); if (['phase', 'exec', 'execDown'].includes(B.st) || P.st === 'exec') return;
    if ((this.grip -= dt) < 0 && B.st !== 'broken' && P.st !== 'dead') { this.grip = rand(...T.grip.every); return this.reach(); } if ((this.vine -= dt) < 0) { this.vine = rand(...T.vine.every); this.grow(); }
  }
  /** where she hangs: always across the room from the hero, and never quickly */
  drift(dt) { const g = this.g, al = this.al, P = g.player.pos; if (!this.bound) return; if (this.t > (this.swap ?? 20)) { this.swap = this.t + rand(17, 24); this.post = (this.post + 1) % 3; } const q = POSTS[this.post]; if (!this.sc) { const d = q.clone().sub(al.pos).setY(0), l = d.length(); if (l > .05) al.pos.addScaledVector(d.normalize(), Math.min(l, O_().alice.drift * dt)); al.yaw = turnTo(al.yaw, Math.atan2(P.x - al.pos.x, P.z - al.pos.z), 3 * dt); } al.y = damp(al.y, .35 + .08 * Math.sin(this.t * 1.7), 4, dt); this.thing.p.set(al.pos.x, 0, al.pos.z); this.thing.y = al.y + 1.15; }
  /** black vines out of the joints of the floor */
  grow() { const g = this.g, P = g.player, T = O_().vine; this.al.an.play(aliceClips.cast); for (let i = 0; i < 3; i++) this.thorn(P.pos.clone().addScaledVector(P.vel, i * .28).add(V(rand(-1, 1) * i, 0, rand(-1, 1) * i)), T.delay + i * T.gap); }
  thorn(p, delay) { const g = this.g, T = O_().vine, f = g.fx; g.arena.clampIn(p); p.y = 0; f.ring(RED, p, T.r, T.r, delay, { w: .12, pow: 1.6 }); f.ring(RED, p, 0, T.r, delay, { w: .5, pow: .9 }); g.audio.tell(1); const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < T.r, step: dt => { H.t += dt; if (H.t < delay) return true; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; f.tentacle(p.clone().add(V(Math.sin(a) * T.r * .55, 0, Math.cos(a) * T.r * .55)), rand(1.8, 2.8), .15, .8, a, 1); } plumes(g, p.clone().setY(.6), 5); g.audio.noise(.25, .4, 300, 900, { Q: 2 }); g.shake(.12); if (H.inside(g.player)) g.player.receive({ kind: 'r', dmg: T.dmg, src: p.clone() }); return false; } }); }

  // ---- everybody at once ----
  /** a ring shuts round the hero. The first time nobody gets out of it */
  reach() {
    const g = this.g, P = g.player, T = O_().grip, f = g.fx, first = !this.tries++; this.al.an.play(aliceClips.lift); this.al.busy = 1; g.audio.tell(1); g.audio.tone(70, 150, T.delay, .24, 'sawtooth', { a: .3, wet: .6 }); g.hud.call('Alice ergue as mãos', '#ff8a90', 1); if (!this.seen) { this.seen = 1; this.bring(); }
    for (const [r0, r1, w, pw] of [[1.5, 1.5, .12, 1.6], [3.4, .5, .16, 1.5]]) { const o = f.ring(RED, P.pos, r0, r1, T.delay, { w, pow: pw }), fn = o.fn; o.fn = (...a) => { fn(...a); a[1].position.set(g.player.pos.x, .06, g.player.pos.z); }; }
    const H = g.addHaz({ t: 0, delay: T.delay, inside: () => true, step: dt => { H.t += dt; if (this.sc || !this.bound) return false; if (H.t < T.delay) return true; const P = g.player; let got = 0; const q = first && P.st !== 'dead' && P.hp > 0 ? 'force' : P.receive({ kind: 'r', dmg: 0, src: this.al.pos.clone(), grab: () => { got = 1; } }); if (q === 'force' || got) this.seize(); else if (q === 'none' && H.t < T.delay + .1) return true; else { this.al.busy = 0; this.al.an.stop(.4); if (this.fade === 0) this.fade = .01; if (q === 'dodge') g.hud.call('Fora do alcance dela', P.pal.a, 1); } return false; } });
  }
  /** the other two of the team come down the stairs just in time for it */
  bring() { const g = this.g, P = g.player; let i = 0; for (const id of g.setup.team) { if (id === P.id || !g.figs[id] || g.down.includes(id) || i > 1 || g.duel.c) continue; const mv = fightingAs(id).moves, c = new Actor(g, g.figs[id], playerClips(mv, id), stanceOf(id, mv), styleOf(id, mv), PAL[id]), s = i++ ? -1 : 1, d = yawDir(P.yaw); c.pos.copy(P.pos).addScaledVector(V(d.z, 0, -d.x), s * 2.6).addScaledVector(d, -.6); g.arena.clampIn(c.pos); c.yaw = P.yaw; c.y = 0; c.shown = 1; this.cast[id] = c; g.fx.ring(c.pal.a, c.pos, .3, 3, .4, { w: .2 }); g.audio.vanish(); } if (i) g.hud.call('Os outros chegaram', PALE, 1); }
  seize() { const g = this.g, P = g.player, f = g.fx; if (!Object.keys(this.cast).length && this.tries > 1) this.bring(); P.pending = null; P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.fig.u.uFace.value = 2; P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); g.audio.hurt(); g.shake(.5); g.input.rumble(.8, .6, 300); P.stats.hits++; this.fade = 0; for (const id in this.cast) { const c = this.cast[id]; c.an.play(c.clips.choked); } this.held = { t: 0, k: 0, rays: [P, ...Object.values(this.cast)].map(w => ({ w, r: f.ray({ a: '#5a2ac8', b: '#0c0416', hot: '#b79aff', style: 3 }, 2) })) }; const B = this.B; if (B.st === 'attack') { B.clearHaz(); B.recover(1); } }
  hold(dt) {
    const g = this.g, H = this.held, P = g.player, T = O_().grip, B = this.B; H.t += dt; B.wait = Math.max(B.wait, B.t + .6); if (P.st !== 'choked') return this.drop(1); P.alt = damp(P.alt, 1.25, 5, dt); P.yaw = Math.atan2(this.al.pos.x - P.pos.x, this.al.pos.z - P.pos.z); P.hp = Math.max(1, P.hp - T.drain * g.diff.dmg * dt); for (const id in this.cast) { const c = this.cast[id]; c.y = damp(c.y, 1.15, 4, dt); c.yaw = Math.atan2(this.al.pos.x - c.pos.x, this.al.pos.z - c.pos.z); }
    H.rays.forEach(({ w, r }, i) => { const n = w.rig.world('neck'), h = this.al.rig.world(i % 2 ? 'haL' : 'haR'); r.set(h, n, .04 + .012 * Math.sin(H.t * 40 + i), .85); if (Math.random() < dt * 14) plumes(g, n, 1, .5); }); for (const a of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(a, .12)) { g.input.consume(a); H.k += T.tap; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); } H.k = Math.max(0, H.k - .20 * dt); P.hold = H.k; g.shake(dt * .5); if (H.k >= 1) return this.drop(1); if (H.t > T.hold) this.drop(0);
  }
  /** loose, and so are the others. ok 0: she let go of him the hard way */
  drop(ok) { const g = this.g, P = g.player, H = this.held; if (!H) return; for (const { r } of H.rays) r.end(); this.held = null; this.al.busy = 0; this.al.an.stop(.3); P.hold = 0; g.addHaz({ friendly: 1, step: dt => { P.alt = Math.max(0, P.alt - 6 * dt); return P.alt > 0; } }); for (const id in this.cast) { const c = this.cast[id]; c.an.play(c.clips.hurt); } this.fade = .01; if (P.st === 'choked') { P.toMove(); if (ok) { P.inv = .9; g.fx.ring(P.pal.a, P.chest(), .3, 3.6, .35, { up: true, face: P.toBoss(), w: .16 }); g.audio.break_(); g.shake(.4); g.hud.call('Você se soltou', P.pal.a); this.k = Math.min(this.k, O_().grip.after); } else { P.inv = 0; P.takeHit({ dmg: O_().grip.slam, heavy: 1, src: this.al.pos.clone() }); } } }
  /** they drop to a knee, then go back to hold the stairs */
  leaveCast(dt) { const g = this.g; this.fade += dt; for (const id in this.cast) { const c = this.cast[id]; c.y = Math.max(0, c.y - 6 * dt); if (this.fade > 1.6) { g.fx.ring(c.pal.a, c.pos, .3, 2.4, .35, { w: .16 }); g.fx.puff(c.pos, '#efe9df', 5, .9, 2, .6); c.hide(); delete this.cast[id]; } } if (this.fade > 1.7) { this.fade = 0; this.cast = {}; } }

  // ---- the way in and out ----
  enter(dt) {
    const g = this.g, P = g.player, B = this.B, A = g.arena, al = this.al, t = this.it += dt, on = (k, at, fn) => this.once('i' + k, at, fn, t); g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); on('set', 0, () => { g.hud.dark(false); P.pos.set(0, 0, 5.2); P.yaw = g.camYaw = Math.PI; P.toMove(); B.pos.set(0, 0, -1.8); B.yaw = 0; B.seize('scene', 'intro'); g.audio.music(-1); g.camPos.set(1.7, .7, 1.6); g.camLook.set(0, .9, -1.8); plumes(g, V(0, 1, -1.8), 30, 1.4); A.jawTo = .6; al.pos.set(0, 0, -11.2); al.y = .9; });
    if (t < 2.2 && Math.random() < dt * 20) plumes(g, B.rig.world('chest'), 1, 1.8); on('spread', 1.9, () => { g.audio.roar(); g.audio.noise(.6, .4, 600, 1600, { Q: 1, a: .1 }); plumes(g, B.rig.world('chest'), 26, 1.8); g.shake(.4); g.hud.phaseCard(...B.C.phases[0]); });
    on('she', 3.5, () => { al.shown = 1; for (const c of al.fig.cloths) c.ready = false; A.gateTo = 1; al.an.play(aliceClips.free, { t: .2 }); al.an.play(aliceClips.cast); g.fx.ring(THREAD.a, V(0, 2.4, -11.4), .4, 4, .7, { up: true, face: V(0, 0, 1), w: .14 }); g.audio.bell(); }); if (t > 3.5) { al.pos.z = lerp(-11.2, -8.6, smooth(3.5, 5.6, t)); al.yaw = 0; } on('say', 4.0, () => g.hud.talk('Alice', 'Vão embora. Por favor. Não consigo fazer parar.')); on('tie', 5.4, () => { this.tie(); g.audio.tone(110, 440, .7, .2, 'sawtooth', { a: .1, wet: .7 }); g.shake(.3); lights.flash(B.rig.world('chest'), THREAD.a, 14, .6, 1.6); }); on('say2', 6.0, () => g.hud.talk('Agouro', 'Ela guarda a minha vida. Matem-me através dela, se puderem.'));
    on('go', 8.0, () => { this.st = 'fight'; g.hud.talk(); A.jawTo = 0; A.gateTo = .35; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); B.queue = ['wings', 'feathers']; B.recover(.3); g.audio.music(1); });
  }
  won() { const g = this.g; if (g.over || this.sc?.last) return; if (this.held) this.drop(1); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.duel.shut(); this.sc = new Last(this); }
  frame(dt) { this.et += dt; return this.sc ? this.sc.after(dt) : this.et > 1; }
  cam() {
    const g = this.g, B = this.B; if (this.sc) return this.sc.cam(); const t = this.it, u = smooth(1.6, 2.6, t), v = smooth(3.4, 4.6, t), w = smooth(6.8, 8, t); return { pos: V(lerp(lerp(1.7, 2.2, u), -2.6, v) * (1 - w) + 1 * w, lerp(lerp(.7, .5, u), 1.5, v) + w * .8, lerp(lerp(1.6, 3.4, u), 3.6, v) + w * 5), look: V(0, lerp(lerp(.9, 1.7, u), 2.0, v), lerp(-1.8, -6, v)), fov: lerp(46, 56, u), kp: 5 };
  }
  render(dt) { const g = this.g, put = c => { if (!c?.shown) return c?.hide(); const y = c.y || 0; c.pos.y = y; c.render(dt); c.pos.y = 0; }; if (this.bound || !this.alf) put(this.al); put(this.alf); put(this.kai); if (this.kai?.shown) g.kaiEmber.step(dt); if (this.alk) put(this.alk); for (const id in this.cast) put(this.cast[id]); if (this.thread.length && this.al.shown) { const a = this.al.rig.world('chest'), b = this.B.rig.world('chest'), n = this.thread.length, s = V(b.z - a.z, 0, a.x - b.x).normalize(), k = this.B.away ? .3 : 1; this.thread.forEach((r, i) => { const o = (i - (n - 1) / 2) * .16, q = g.time * 2.4 + i * 2; r.set(a.clone().addScaledVector(s, o * Math.sin(q)).add(V(0, o * Math.cos(q), 0)), b.clone().addScaledVector(s, -o), .022 * (1 + .2 * Math.sin(g.time * 9 + i)) * k, .8 * k); }); } }
  next() { const g = this.g; return this.leg || g.setup.mode === 'castle' ? { boss: 'agouro', arena: 'gallery', task: Flight, retry: 'Tentar de novo: o desabamento' } : null; }
  card() { return { title: 'O fio foi cortado', line: 'Kaiser matou Alice. Sem ela, o presságio caiu.', rows: [], rank: 1 }; }
  dispose() { this.untie(); if (this.held) for (const { r } of this.held.rays) r.end(); this.held = null; this.g.things.drop(this.thing); for (const c of [this.al, this.alf, this.kai, this.alk, ...Object.values(this.cast)]) c?.hide(); this.g.kaiEmber?.off(); this.sc?.end?.(); for (const l of this.g.arena.lamps || []) l.to = 1; }
}
/** her guard is gone and Kaiser comes down the stairs. Three rings: each one holds Agouro back while he gets closer */
class Cut extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player, al = task.al; g.clearHazards(); g.duel.shut(); P.pending = null; P.alt = P.valt = 0; P.toMove(); P.vel.set(0, 0, 0); al.busy = 1; al.an.play(aliceClips.bow); al.y = 0; if (B.pos.distanceTo(al.pos) < 5) { B.pos.addScaledVector(B.pos.clone().sub(al.pos).setY(0).normalize(), 5); g.arena.clampIn(B.pos); } B.seize('scene', 'phase'); B.an.rate = .5; B.vel.set(0, 0, 0); B.gone = B.inv = B.away = false; B.inv = true; this.a = al.pos.clone(); this.d = B.pos.clone().sub(this.a).setY(0); this.L = this.d.length(); this.d.normalize(); this.s = V(this.d.z, 0, -this.d.x); if (P.pos.clone().sub(this.a).dot(this.s) < 0) this.s.negate(); this.m = this.a.clone().addScaledVector(this.d, Math.min(2.4, this.L / 2)); this.i = 0; this.at = .9;
    g.slow(.3, .6); g.impact(.7, THREAD.hot, al.rig.world('chest')); g.shake(.5); g.audio.break_(); g.audio.music(-1); g.hud.phaseCard('A guarda dela caiu', 'Segure o Agouro'); P.set('ult'); this.K1 = this.a.clone().addScaledVector(this.d, -.95); this.K0 = g.arena.clampIn(this.a.clone().addScaledVector(this.d, -4.2)); const k = task.kai ||= kaiser(g); k.pos.copy(this.K0); k.yaw = Math.atan2(this.d.x, this.d.z); k.an.stop(.01); flare(g, this.K0, 1.6);
  }
  step(dt) {
    const { g, task, B } = this, P = g.player, t = this.t += dt, k = task.kai; const n = 3 - task.strands; /* rings already held */
    if (!this.gone) { k.pos.lerp(this.K0.clone().lerp(this.K1, n / 3.6), 1 - Math.exp(-7 * dt)); P.pos.lerp(this.m, 1 - Math.exp(-9 * dt)); P.yaw = Math.atan2(this.d.x, this.d.z); B.pos.lerp(this.m.clone().addScaledVector(this.d, 2.1), 1 - Math.exp(-7 * dt)); B.yaw = Math.atan2(-this.d.x, -this.d.z); g.arena.clampIn(B.pos); }
    P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); if (this.gone) return this.freed(dt);
    this.once('who', .25, () => g.hud.talk('Kaiser', 'Segurem ele. Dela cuido eu.'));
    if (!task.beat && t > this.at && !this.wait) { this.wait = 1; g.hud.talk(); const key = ['light', 'parry', 'heavy'][n]; task.prompt = key + '|Segure o Agouro'; g.input.flush(); task.beat = new Beat(key, O_().beat, 'cut' + task.strands + t.toFixed(1)); P.an.play(P.clips.charge || P.clips.heavy); B.an.rate = .8; B.an.play(agouroClips[['wings', 'rend', 'pierce'][n]], { hits: [] }); g.audio.tone(400 + n * 120, 900, O_().beat, .1, 'sine', { a: .4 }); } this.play(dt);
  }
  beatDone(good) {
    const { g, task, B } = this, P = g.player, f = g.fx, c = P.pos.clone().addScaledVector(this.d, 1).setY(1.25); this.wait = 0; task.prompt = null;
    if (!good) { this.at = this.t + 1; P.an.play(P.clips.hurt); f.ring(THREAD.a, c, .3, 4, .4, { up: true, face: this.d, w: .2 }); g.audio.hurt(); g.shake(.5); g.hud.call('Ele passou. De novo', '#ff8a90', 1); P.hp = Math.max(1, P.hp - O_().recoil); return; }
    task.strands--; P.an.play(P.clips[task.strands ? 'l1' : 'heavy'] || P.clips.heavy, { hits: [] }); B.an.play(agouroClips.recoil); f.arc(P.pal, P.pos.clone().setY(1.2), P.yaw, task.strands % 2 ? .7 : -.5, 2.6, .26, 1); f.star(c, P.pal.a, 3, .2); f.sparks(c, P.pal.a, 40, 14); g.audio.parry?.(1); g.audio.swing(1); g.hitstop(.10); g.shake(.45); g.impact(.6, P.pal.hot, c); this.at = this.t + .75; flare(g, task.kai.pos); if (!task.strands) { this.gone = .001; task.strands = 1; }
  }
  /** he is through. One blow, no rescue: her life was what held the thread */
  freed(dt) {
    const { g, task, B } = this, P = g.player, k = task.kai, u = this.gone += dt, on = (id, at, fn) => { if (u >= at && !this.did[id]) { this.did[id] = 1; fn(); } };
    if (u < 2.6) { k.pos.lerp(this.K1, 1 - Math.exp(-10 * dt)); k.yaw = Math.atan2(this.a.x - k.pos.x, this.a.z - k.pos.z); }
    on('rest', 0, () => { if (P.st === 'ult') P.toMove(); P.an.stop(.3); }); on('charge', .3, () => { k.an.play(kaiserClips.charge); g.audio.tone(120, 700, .9, .16, 'sawtooth', { a: .6, wet: .5 }); });
    on('blow', 1.25, () => k.an.play(kaiserClips.heavy));
    on('cut', 1.6, () => { const c = task.al.rig.world('chest'); g.slow(.2, .8); g.hitstop(.16); g.impact(1, '#ffffff', c); g.shake(.8); g.fx.glass(c, THREAD, 40, 11); g.fx.sparks(c, PAL.kaiser.a, 50, 14); g.audio.glass(1.2); g.audio.boom(1); g.audio.bell(); task.strands = 0; task.free(); });
    on('say', 2.7, () => g.hud.talk('Alice', 'Está quieto. Finalmente está quieto.'));
    on('kneel', 3.8, () => task.beside(this.s));
    on('sorry', 4.6, () => g.hud.talk('Kaiser', 'Me perdoa.'));
    on('roar', 6.0, () => { g.hud.talk('Agouro', 'Alice!'); B.an.play(agouroClips.phase); g.audio.roar(); g.shake(.5); });
    if (u > 7.2) this.close();
  }
  close() { const { g, task, B } = this, P = g.player; task.beat = task.prompt = null; task.sc = null; g.hud.talk(); P.toMove(); P.inv = 1; B.an.rate = 1; B.inv = false; g.hud.cine(false); g.input.flush(); task.al.busy = 0; B.hp = Math.min(B.hp, B.maxHp * B.T.steps[0]); B.hpGhost = B.hp; B.toPhase(); task.grip = 1e9; }
  cam() { const a = this.a; if (this.gone > .1) { const u = smooth(2.6, 5, this.gone); return { pos: a.clone().addScaledVector(this.s, 3.9 - u * .5).addScaledVector(this.d, -.4).setY(1.75 - u * .3), look: a.clone().addScaledVector(this.d, -.4).setY(1.05 - u * .45), fov: 48, kp: 7 }; } return { pos: a.clone().addScaledVector(this.s, 7).addScaledVector(this.d, .4).setY(2.3), look: a.clone().addScaledVector(this.d, .4).setY(1.0), fov: 56, kp: 8 }; }
  end() { this.task.beat = this.task.prompt = null; }
}
/** the last blow: one ring, as many tries as it takes. Then the helm comes apart, and the castle with it */
class Last extends Scene {
  constructor(task) { super(task); this.last = 1; const { g, B } = this, P = g.player; P.pending = null; P.alt = P.valt = 0; P.toMove(); P.set('ult'); this.C = B.pos.clone().setLength(Math.min(B.pos.length(), 7)); this.d = P.pos.clone().sub(B.pos).setY(0); if (this.d.length() < .1) this.d.set(0, 0, 1); this.d.normalize(); this.s = V(this.d.z, 0, -this.d.x); }
  step(dt) {
    const { g, B, task } = this, P = g.player, t = this.t += dt; B.pos.lerp(this.C, 1 - Math.exp(-6 * dt)); B.yaw = Math.atan2(this.d.x, this.d.z); B.vel.set(0, 0, 0); if (!this.hit && P.st !== 'ult') P.set('ult'); /* a blow or a cry that was still running must not take the press of the ring */ if (!this.hit) { P.pos.lerp(this.C.clone().addScaledVector(this.d, 3.4), 1 - Math.exp(-6 * dt)); P.yaw = B.yaw + Math.PI; } else P.pos.lerp(this.C.clone().addScaledVector(this.d, -2.6), 1 - Math.exp(-16 * dt)); P.vel.set(0, 0, 0); if (Math.random() < dt * 12) plumes(g, B.rig.world('chest'), 1, 1);
    this.once('say', .5, () => g.hud.talk('Agouro', 'Alice. Alice, volte aqui.')); if (!this.hit && !task.beat && t > (this.at ?? 2.0)) { g.hud.talk(); task.prompt = 'heavy|O último golpe'; g.input.flush(); task.beat = new Beat('heavy', O_().beat * 1.15, 'last' + t.toFixed(1)); P.an.play(P.clips.charge || P.clips.heavy); g.audio.tone(180, 760, 1.2, .16, 'sawtooth', { a: .7, wet: .5 }); } this.play(dt); if (!this.hit) return; const u = t - this.hit;
    this.once('mask', this.hit + .55, () => { const a = task.alk = new Actor(g, g.figs.alkor, alkorClips, ALS, { freq: 1, stride: .1, lean: 0 }, PAL.alkor); a.fig.steel(false); a.pos.copy(B.pos); a.yaw = B.yaw; a.y = 0; a.shown = 1; a.an.play(alkorClips.yield, { t: .6 }); B.gone = true; plumes(g, B.pos.clone().setY(1), 60, 1.8); g.fx.glass(B.pos.clone().setY(1.3), PAL.agouro, 50, 12); g.audio.glass(1.4); g.audio.vanish(); }); if (u > .8 && P.st === 'ult') P.toMove();
    if (u > 2 && !g.over) { g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; task.et = 0; g.hud.cine(true); }
  }
  beatDone(good) { const { g, B, task } = this, P = g.player, f = g.fx, c = B.rig.world('chest'); task.prompt = null; if (!good) { this.at = this.t + .8; g.audio.guard(); g.hud.call('De novo', '#ff8a90', 1); return; } this.hit = this.t; P.an.play(P.clips.heavy, { hits: [] }); g.slow(.15, .9); g.hitstop(.16); g.impact(1, '#ffffff', c); g.shake(1); f.arc(P.pal, c, P.yaw, .1, 4.4, .4, 1); f.star(c, P.pal.a, 5, .3); f.sparks(c, P.pal.a, 70, 18); g.audio.parry?.(1); g.audio.break_(); g.crackScreen(1); }
  /** the skull goes first */
  after(dt) {
    const { g, task } = this, A = g.arena, P = g.player, t = this.t2 = (this.t2 || 0) + dt, on = (k, at, fn) => { if (t >= at && !this.did['a' + k]) { this.did['a' + k] = 1; fn(); } }; P.vel.multiplyScalar(Math.exp(-6 * dt)); if (P.st === 'move') P.yaw = turnTo(P.yaw, Math.atan2(-P.pos.x, -P.pos.z), 4 * dt); on('say', .2, () => g.hud.talk('Alkor', 'Vocês não sabem o que aquilo sustentava.')); on('quake', 2.3, () => { g.hud.talk(); g.audio.boom(1.6); g.audio.noise(3, .5, 90, 60, { Q: 1, a: .3 }); A.jawTo = 1; }); if (t > 2.3) { g.shake(dt * 2.4); if (Math.random() < dt * 16) { const a = rand(TAU), r = rand(2, 11), p = V(Math.sin(a) * r, 0, Math.cos(a) * r); g.fx.chunks(p.clone().setY(5), 3, 4, '#6a6480'); g.fx.puff(p.clone().setY(4), '#8a849c', 1, 1.4, 1, .2, .9); } const u = clamp((t - 3.1) / .7); this.fallK = u; A.drop = u; if (u >= 1) on('crash', 0, () => { A.drop = 1; g.audio.boom(2); g.audio.break_(); g.shake(1); g.impact(1, '#ffffff', V(0, 1, 0)); g.fx.chunks(V(), 40, 14, '#d2c8b8'); g.fx.puff(V(0, .5, 0), '#b8b0c4', 26, 2.6, 8, .5, 1.2); g.fx.crack(V(), 9, 12, '#2a1840'); g.hud.phaseCard('Corram para o portão', 'O castelo está caindo'); if (task.alk) task.alk.shown = 0; }); }
    on('dark', 5.4, () => g.hud.dark(true)); return t > 6.2;
  }
  cam() { const g = this.g, B = this.B; if (!this.t2) return { pos: this.C.clone().addScaledVector(this.s, 3.9).addScaledVector(this.d, 1.2).setY(1.1), look: this.C.clone().addScaledVector(this.d, this.hit ? 0 : 1.2).setY(1.25), fov: 48, kp: 6 }; const u = smooth(2.1, 2.9, this.t2), k = this.task.alk?.pos || this.C; return { pos: k.clone().addScaledVector(this.d, 2.4).addScaledVector(this.s, 1.2).setY(1.1).lerp(V(0, 1.5, 10.6), u), look: k.clone().setY(1.0).lerp(V(0, lerp(4.4, 1.6, this.fallK || 0), 0), u), fov: 44 + u * 18, kp: 5 }; }
}
