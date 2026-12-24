// Claws of Hades, last part: Mamon, who was watching from the crack in the sky. He does not fight to win; he wants to see whether the hero is worth coming back for, and he leaves when he has seen enough.
// One arm is a blade. Near, it cuts faster than anyone else in this battle; far, two fingers cut without it. When he opens his arms he is waiting for a blow: whoever strikes then is answered.
// MAMON_ATTACKS: format of attacks.js with cues (combat/crono.js). MAMON: methods laid over Boss. Contempt: the task of this part (names in ritual.js).
import { V, clamp, lerp, rand, yawDir, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, Trail, lights } from '../vfx/vfx.js'; import { spot } from './guardian.js'; import { unblind } from '../ui/blind.js';
const X = () => TUNE.mamon, RED = '#ff2a3c', FIRE = { a: '#ff7a1c', b: '#c01804', hot: '#fff2b8', style: 1 }, UP = V(0, 1, 0), REACH = .92, A_ = V(), B_ = V();
const lim = (g, p, m = 1) => { const r = Math.hypot(p.x, p.z), l = g.arenaR - m; if (r > l) { p.x *= l / r; p.z *= l / r; } return p; };
/** a straight cut in the air: one white line, a red one behind it, and the picture slips along it */
const slit = (g, a, b, k = 1) => { const f = g.fx; f.bolt(a, b, PAL.mamon.a, .10 * k, .26, 0); f.bolt(a, b, '#ffffff', .028 * k, .16, 0); };
/** the same as slit, across a point, at any angle seen from the camera's side */
const slash = (g, p, yaw, tilt, l, k) => { const s = V(Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), -Math.sin(yaw) * Math.cos(tilt)); slit(g, p.clone().addScaledVector(s, -l), p.clone().addScaledVector(s, l), k); };
/** flames of his own: orange at the root, red above, no smoke */
const burn = (g, p, r = .5, n = 6, up = 1) => { for (let i = 0; i < n; i++) { const a = rand(6.28), q = Math.sqrt(Math.random()) * r; g.fx.add.emit({ p: p.clone().add(V(Math.sin(a) * q, rand(0, .25), Math.cos(a) * q)), v: V(rand(-.4, .4), rand(1.2, 3.6) * up, rand(-.4, .4)), life: rand(.25, .6), s: rand(.10, .26), s1: .02, c: i % 3 ? '#ff5a14' : '#ffb03a', pow: 1.5, g: -1 }); } };
/** a cut that runs across the whole floor: a dashed line first, then one thin stroke and a scar */
const line = (g, at, yaw, delay) => {
  const T = X().net, f = g.fx, d = yawDir(yaw), L = 34, c = at.clone().setY(0), p0 = c.clone().addScaledVector(d, -L / 2 - .8), warn = f.beam({ a: RED, b: '#7a0010', hot: '#ffd0d0', style: 3 }), inside = P => Math.abs((P.pos.x - c.x) * d.z - (P.pos.z - c.z) * d.x) < T.w * .5 + .12; warn.set(p0, yaw, L, T.w, .2); g.audio.tell(1); let cut = null;
  const h = g.addHaz({ t: 0, delay, inside, step: dt => { h.t += dt; if (h.t < delay) { warn.set(p0, yaw, L, T.w, .14 + .10 * h.t / delay); return true; } if (!cut) { warn.end(); cut = f.beam(PAL.mamon); const R = g.arenaR, a = c.clone().addScaledVector(d, -R).setY(.9), b = c.clone().addScaledVector(d, R).setY(.9); slit(g, a, b, .8); g.audio.swing(1); g.audio.noise(.14, .34, 6000, 1200, { Q: 1.2 }); g.shake(.12); for (let i = -3; i < 4; i++) f.sparks(c.clone().addScaledVector(d, i * 2.4).setY(.1), PAL.mamon.a, 3, 7, { dir: UP }); }
    const u = (h.t - delay) / .24; cut.set(p0, yaw, L, .42 * (1 - u) + .06, .31 + .3 * (1 - u)); if (!h.done && h.t < delay + .08 && inside(g.player) && g.player.receive({ kind: 'r', dmg: T.dmg, src: c.clone() }) !== 'none') h.done = 1; return u < 1; }, end: () => { warn.end(); cut?.end(); } });
};
const later = (g, t, fn) => { let u = 0; g.addHaz({ friendly: 1, step: dt => (u += dt) < t || (fn(), false) }); };

export const MAMON = {
  /** base and point of the blade, from the forearm */
  edgeAt(k, o = V()) { this.rig.world('foR', A_); this.rig.world('haR', B_); const d = B_.clone().sub(A_).normalize(); return o.copy(B_).addScaledVector(d, REACH * this.rig.scale * k); },
  handPos(h, o = V()) { return h.hand === 'L' ? this.rig.world('haL', o) : this.edgeAt(.72, o); },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), c = this.pos.clone().setY(1.32), k = h.fin ? 1.25 : 1, [tilt, flip] = { kesa: [-.65, 1], rise: [-.65, -1], level: [.05, 1], over: [1.5, 1] }[h.n] || [0, 1]; g.audio.swing(1); g.audio.noise(.12, .3, 5200, 1400, { Q: 1.2 });
    if (h.n === 'pierce') { const q = c.clone().addScaledVector(d, 1.4); slit(g, this.pos.clone().addScaledVector(d, -4).setY(1.3), q.clone().addScaledVector(d, 1.6), 1.4); for (const i of [0, 1, 2]) f.ring(this.pal.a, q.clone().addScaledVector(d, i * .7), .1, .9 - i * .2, .22, { up: true, face: d, w: .2 }); f.speedLines(q, d.clone().negate(), this.pal.a, 14); }
    else { f.arc(this.pal, c, this.yaw, tilt, 3.2 * k, .22, flip); f.arc({ ...this.pal, style: 3 }, c, this.yaw, tilt, 2.7 * k, .16, flip); const n = h.fin ? 3 : 1; for (let i = 0; i < n; i++) later(g, .05 + i * .05, () => slash(g, c.clone().addScaledVector(d, 1.9 + rand(.4)), this.yaw, tilt * -flip * .8 + rand(-.25, .25), 1.5 * k)); }
    lights.flash(c.clone().addScaledVector(d, 1.6), this.pal.a, 8 * k, .2, 1); this.fig.ghost(this.pal.a, .2); if (h.fin) { g.shake(.24); f.crack(this.pos.clone().addScaledVector(d, 2), 2, 3, this.pal.a); f.dustRing(this.pos, 2); }
  },
  /** he is not there, and then he is: only the line he crossed stays */
  blink(to) { const g = this.g, f = g.fx, a = this.pos.clone().setY(1.1); this.fig.ghost(this.pal.a, .35); this.fig.ghost('#ffffff', .15); f.sparks(a, this.pal.a, 12, 8); lim(g, this.pos.copy(to)); const b = this.pos.clone().setY(1.1); slit(g, a, b, .8); f.lens.add(a, 1.8, .28, .25); f.lens.add(b.clone(), 1.8, -.24, .25); g.audio.vanish(); g.audio.swing(0); this.yaw = this.toPlayer(); this.vel.set(0, 0, 0); this.edge?.clear(); f.dustRing(this.pos, 1.4); },
  /** arms open, he asks for it. The blow lands on nothing and he is already behind */
  damage(d, post, o) {
    if (this.st === 'attack' && this.aid === 'taunt' && this.at > X().taunt[0] && this.at < X().taunt[1]) { const g = this.g, P = g.player, a = P.yaw + Math.PI + rand(-.3, .3); g.hud.call('Lento demais', this.pal.a); this.blink(P.pos.clone().addScaledVector(yawDir(a), 2.3)); this.start('answer'); return; }
    return Object.getPrototypeOf(this).damage.call(this, d, post, o);
  },
  /** he never falls: when he has seen enough he is gone */
  yield() { const g = this.g; this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.airY = this.alt = 0; this.inv = this.dead = true; this.st = 'scene'; this.t = 0; this.vel.set(0, 0, 0); g.onVictory(); },
  render(dt) {
    Object.getPrototypeOf(this).render.call(this, dt); const T = this.edge ||= new Trail(this.g.scene, this.pal, 14, 6), A = this.atk, on = this.st === 'attack' && !this.gone && !!A && A.hits.some(h => this.at > h.t - .085 && this.at < h.t + .06); T.update(dt, on, this.edgeAt(.02), this.edgeAt(1.02));
    if (dt > 0 && !this.gone && this.fig.group.visible && Math.random() < .16 + .1 * this.phase) this.g.fx.add.emit({ p: this.edgeAt(rand(.1, 1)), v: V(0, rand(.3, 1), 0), life: rand(.3, .7), s: .045, c: this.pal.a, pow: 2 });
  },
};

// ---- cuts thrown with two fingers ----
const blade = tilt => g => { const o = g.fx.crescent(PAL.mamon); return { set: (p, yaw, k, pl) => o.set(p, yaw, tilt, 1.25, k, pl), end: o.end }; };
const toss = (tilt, big = 0) => (B, g) => { const T = X().toss, d = yawDir(B.yaw), p = B.rig.world('haL').addScaledVector(d, .4); g.audio.swing(0); g.audio.noise(.10, .34, 6000, 1800, { Q: 1.4 }); lights.flash(p, B.pal.a, 6, .16, .8); slash(g, p, B.yaw, tilt, .7, .7); g.wave(p, B.yaw, T.v, big, { pal: B.pal, make: () => blade(tilt)(g), dmg: big ? T.big : T.dmg, y: 1.25, turn: .5, turnFor: .5 }); };
const told = (B, g) => { const q = V(), o = g.fx.glint(q, '#ffb0a8', 1), fn = o.fn; o.fn = (...a) => { B.rig.world('haL', q); fn(...a); }; g.audio.tell(0); };
/** four cuts that box the hero in, or two that cross where he stands */
const net = shut => (B, g) => { const T = X().net, P = g.player, c = P.pos.clone().addScaledVector(P.vel, .18), a = B.yaw + Math.PI / 4; g.audio.swing(0); for (const q of [0, 1]) for (const s of shut ? [0] : [-1, 1]) { const y = a + q * Math.PI / 2, n = V(Math.cos(y), 0, -Math.sin(y)); line(g, c.clone().addScaledVector(n, s * T.gap), y, T.delay); } };
// ---- the flame ----
/** he draws it like a bow: the line follows the hero, stops, and then it burns */
const arrow = (B, g) => {
  const T = X().flame, A = B.atk, f = g.fx, delay = (1.70 - .30) / B.rate, lock = delay - T.lock, orb = f.orb(FIRE), warn = f.beam({ a: '#ff5a1c', b: '#7a1400', hot: '#ffe0b0', style: 3 }), p = V(), d = V(), from = V(); let yaw = B.toPlayer(), said = 0, ray = null; g.audio.noise(delay, .3, 240, 1500, { Q: .8, a: delay * .8 }); g.hud.call('Queime', FIRE.a, 1);
  const L = g.arenaR * 2.6, inside = P => { const x = P.pos.x - from.x, z = P.pos.z - from.z, al = x * d.x + z * d.z; return al > -.4 && Math.abs(x * d.z - z * d.x) < T.w * .5 + .25; };
  const h = g.addHaz({ t: 0, delay, inside, step: dt => {
    h.t += dt; if (h.t < delay && B.atk !== A) { burn(g, p, .3, 10); return false; } B.rig.world('haL', p); const u = clamp(h.t / delay);
    if (h.t < delay) { if (h.t < lock) yaw = B.toPlayer(); else if (!said) { said = 1; g.audio.tell(1); g.hud.warn(); } B.yaw = yaw; yawDir(yaw, d); from.copy(B.pos); warn.set(B.pos, yaw, L, T.w, said ? .28 : .14); orb.set(p, .16 + .30 * u + .03 * Math.sin(h.t * 40), 1); if (Math.random() < .7) burn(g, p.clone().addScaledVector(UP, -.1), .12 + .18 * u, 2, .7); lights.flash(p, FIRE.a, 4 + 6 * u, .1, 1); return true; }
    if (!ray) { ray = f.ray(FIRE); warn.end(); orb.end(); g.audio.boom(1); g.audio.noise(.7, .6, 900, 120, { Q: .6 }); g.shake(.5); g.impact(.7, FIRE.hot, p); f.lens.add(p.clone(), 3, .32, .4); for (let i = 1; i < 9; i++) { const q = from.clone().addScaledVector(d, i * 2.2); if (Math.hypot(q.x, q.z) > g.arenaR) break; burn(g, q, 1.1, 14); f.crack(q, 1.5, 3, FIRE.a); if (B.phase && i % 2) spot(g, q.add(V(rand(-1, 1), 0, rand(-1, 1))), { r: 1.5, delay: .55 + i * .08, dmg: T.after, kind: 'fire', pal: FIRE, quiet: 1 }); } }
    const e = (h.t - delay) / .34; ray.set(p.clone().addScaledVector(d, .2), from.clone().addScaledVector(d, L).setY(1.0), .75 * (1 - e * e), 1 - e); if (!h.done && h.t < delay + .12 && inside(g.player) && g.player.receive({ kind: 'r', dmg: T.dmg, heavy: 1, src: B.pos.clone() }) !== 'none') h.done = 1; return e < 1; }, end: () => { warn.end(); orb.end(); ray?.end(); } });
};
// ---- the altar ----
/** the blade goes into the stone and the whole landing is cut, one line after another, always through the hero */
const altar = n => (B, g) => { const T = X().net, P = g.player, a = n * 2.4 + rand(-.3, .3), p = P.pos.clone().addScaledVector(P.vel, .2); line(g, p, a, T.altar); if (n % 3 === 2) line(g, p, a + Math.PI / 2, T.altar); g.audio.swing(0); };

const arc = (r = 3.3, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.5, 95) }, near = (a, stop = 1.95, v = 13) => a.map(([x, y]) => [x, y, stop, v]);
export const MAMON_ATTACKS = {
  rend: { hits: [h('kesa', .48, 10), h('rise', .78, 10), h('over', 1.36, 18, fin)], moves: near([[.2, .48], [.56, .78], [.98, 1.36]]), range: [0, 6], w: [3, 2, 1.6] },
  flurry: { hits: [h('kesa', .46, 7), h('rise', .64, 7), h('level', .84, 7), h('rise', 1.04, 7), h('kesa', 1.22, 7), h('over', 1.86, 20, fin)], moves: near([[.2, .46], [.52, .64], [.70, .84], [.9, 1.04], [1.1, 1.22], [1.46, 1.86]]), range: [0, 6], w: [1, 2.6, 2.8] },
  dash: { hits: [h('pierce', .78, 17, { ...fin, s: arc(3.4, 55) })], moves: [[.60, .78, 1.9, 70]], range: [4, 30], w: [2.2, 2, 1.8] },
  behind: { hits: [h('level', .92, 12), h('over', 1.72, 18, fin)], blinks: [.40, 1.22], moves: near([[.66, .92], [1.42, 1.72]]), range: [0, 30], w: [1.6, 1.8, 2.4] },
  flick: { hits: [], cues: [[.22, told], [.52, toss(.5)], [.56, told], [.82, toss(-.5)], [1.04, told], [1.34, toss(1.25, 1)]], range: [3, 30], w: [0, 2, 1.6] },
  net: { hits: [], cues: [[.46, net(0)], [1.14, net(1)]], range: [2.4, 30], w: [0, 2, 2] },
  flame: { hits: [], cues: [[.30, arrow]], range: [4, 30], w: [0, 1.8, 2] },
  taunt: { hits: [], cues: [[.10, (B, g) => { g.hud.call('Ele está esperando por isso', '#ffd0c8', 1); g.audio.tone(300, 220, .5, .10, 'triangle', { wet: .6 }); }]], range: [0, 4.5], w: [.7, 1, 1] }, answer: { hits: [h('level', .50, 14, fin)], range: [0, 0], w: [0, 0, 0] },
  altar: { hits: [h('over', 5.36, 22, { ...fin, s: arc(3.6, 100) })], center: 1, inv: [0, 4.6], cues: [[.62, (B, g) => { const p = B.pos; g.hud.call('Não há onde pisar', B.pal.a); g.fx.crack(p, 9, 6, B.pal.a); g.fx.dustRing(p, 4); g.shake(.5); g.audio.boom(1); g.fx.lens.add(p.clone().setY(.6), 5, .24, .5); }], ...Array.from({ length: 9 }, (_, i) => [.9 + i * .38, altar(i)])], moves: [[4.98, 5.36, 1.95, 60]], range: [0, 30], w: [0, 0, 0] },
};

/** the fight: he comes down from the crack, plays, and leaves in the middle of it */
export class Contempt {
  constructor(g, leg) { this.g = g; this.leg = leg || {}; this.t = 0; this.et = 0; this.out = null; this.staged = true; this.done = {}; unblind(); }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  get hush() { return this.g.over === 'exit'; } get idle() { return !this.hush; } hit() { }
  /** the sky stays open while he is here */
  sky(k) { const A = this.g.arena; A.tear = A.tearTo = k; }
  enter(dt) {
    const g = this.g, B = g.boss, f = g.fx, t = this.t += dt, at = V(0, 0, -5); this.once('set', 0, () => { this.sky(1); g.arena.eyes = 1; g.arena.skyM.uniforms.uEyes.value = 1; B.pos.copy(at); B.yaw = 0; B.gone = true; B.seize('scene', 'land'); g.audio.tone(52, 44, 2.4, .4, 'sawtooth', { a: .6, wet: .7 }); }); if (t < 9) { B.yaw = 0; g.player.vel.set(0, 0, 0); }
    this.once('name', .5, () => g.hud.phaseCard('Alguém estava assistindo', 'O céu aberto')); this.once('shut', 2.1, () => { g.arena.eyes = 0; g.audio.noise(.5, .5, 200, 3200, { Q: 1, a: .45 }); });
    this.once('fall', 2.55, () => { const r = f.ray(PAL.mamon); let u = 0; g.addHaz({ friendly: 1, step: q => { u += q; const k = 1 - u / .5; r.set(V(0, 26, -13).lerp(at, .02), at.clone().setY(.1), .55 * Math.max(0, k), Math.max(0, k)); return u < .5; }, end: () => r.end() }); });
    this.once('hit', 2.62, () => { B.gone = false; B.seize('scene', 'land'); B.an.stop(.01); B.an.play(B.C.clips.land, { blend: .01 }); g.audio.boom(1.3); g.audio.break_(); g.shake(1); g.impact(1, '#ffd0c8', at.clone().setY(1)); f.crack(at, 6, 14, B.pal.a); f.chunks(at, 34, 13); f.puff(at, '#a05a5a', 16, 2, 7, .5, 1.1); f.dustRing(at, 5); f.lens.add(at.clone().setY(.8), 5, .36, .5); lights.flash(at.clone().setY(1.4), B.pal.a, 30, .9, 2); });
    this.once('say', 4.8, () => g.hud.talk('Mamon', 'Aquele foge de tudo. E vocês o deixaram ir.')); this.once('show', 7.4, () => { g.hud.talk(); B.an.play(B.C.clips.show); }); this.once('cut', 8.1, () => { const P = g.player.pos, q = V(P.x + 1.5, 1.2, P.z - .5); slit(g, V(q.x - .4, 5, q.z + 3), V(q.x + .3, .05, q.z - 4), 1.6); f.crack(V(q.x, 0, q.z), 2.6, 9, B.pal.a); f.chunks(V(q.x, 0, q.z), 10, 6); g.audio.swing(1); g.audio.glass(.9); g.shake(.4); f.lens.add(q, 2.6, .32, .35); });
    this.once('say2', 8.7, () => g.hud.talk('Mamon', 'Me mostre alguma coisa. Um braço é mais do que você precisa.'));
    this.once('go', 11.4, () => { this.staged = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .7; g.hud.talk(); g.audio.music(1); const C = B.C.phases[0]; g.hud.phaseCard(C[0], C[1]); g.input.flush(); });
  }
  step(dt) { const g = this.g; if (g.over) return; if (this.staged) this.enter(dt); }
  won() { const g = this.g, B = g.boss, P = g.player; this.out = 'left'; this.et = 0; this.staged = true; g.clearHazards(); g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.hud.cine(true); g.slow(.25, .5); B.fig.ghost(B.pal.a, .6); B.fig.ghost('#ffffff', .3); slit(g, B.pos.clone().setY(1.2), P.pos.clone().setY(1.2), 1.4); g.audio.vanish(); g.audio.swing(1); B.gone = true; this.d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(); }
  /** the hero's blow meets nothing; he is standing behind, his back turned, already bored */
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, f = g.fx, t = this.et += dt, on = (k, at, fn) => this.once('x' + k, at, fn, t), d = this.d; if (t > .9 && t < 7.3) B.gone = false; else B.gone = true; B.vel.set(0, 0, 0); if (t > .9) { P.vel.set(0, 0, 0); P.yaw = Math.atan2(-d.x, -d.z) + Math.PI * smooth(7.7, 8.2, t); }
    on('back', .9, () => { if (P.st !== 'move') P.toMove(); P.alt = 0; P.yaw = Math.atan2(-d.x, -d.z); lim(g, P.pos, 3); B.pos.copy(P.pos).addScaledVector(d, 1.35); B.yaw = Math.atan2(d.x, d.z); B.alt = 0; B.st = 'scene'; B.an.play(B.C.clips.bored, { blend: .01 }); g.audio.tone(70, 60, 1.4, .3, 'sine', { wet: .7 }); f.dustRing(B.pos, 1.6); });
    on('say', 1.7, () => g.hud.talk('Mamon', 'Chega. Você ainda não está maduro.')); on('say2', 4.4, () => g.hud.talk('Mamon', 'Viva um pouco mais. Seria um desperdício colher você agora.')); on('bye', 5.6, () => B.an.play(B.C.clips.bye));
    on('gone', 7.3, () => { g.hud.talk(); const c = B.pos.clone().setY(1.1); for (let i = 0; i < 6; i++) slash(g, c.clone().add(V(rand(-.2, .2), rand(-.6, .6), rand(-.2, .2))), Math.atan2(d.z, -d.x), rand(-1.2, 1.2), rand(.8, 1.5), .8); f.sparks(c, B.pal.a, 40, 9, { life: .9 }); f.lens.add(c, 3.4, .48, .5); lights.flash(c, B.pal.a, 14, .4, 1.4); g.audio.vanish(); g.audio.glass(.7); });
    on('turn', 7.75, () => { g.arena.tearTo = 0; g.arena.eyes = 0; g.audio.boom(.5); }); on('bell', 9.0, () => g.audio.bell()); on('dark', 10.6, () => g.hud.dark(true)); return t > 11.5;
  }
  next() { return null; }
  card() { return { title: 'Ele foi embora', line: 'As correntes se quebraram, Cronos escapou e Mamon sumiu com a luta pela metade. Ninguém venceu esta noite. O céu sobre a cidade se fechou.', rank: 1 }; }
  cam() {
    const g = this.g, B = g.boss, P = g.player; if (!this.out) { const t = this.t; if (t < 2.5) return { pos: V(P.pos.x + .9, 1.0, P.pos.z + 3.4), look: V(P.pos.x * .4, 5.9, P.pos.z - 9), fov: lerp(44, 38, smooth(0, 2.4, t)), kp: t < .1 ? 60 : 5 }; if (t < 4.5) return { pos: V(2.6, 1.0, .8), look: V(0, lerp(.9, 1.5, smooth(3.2, 4.4, t)), -5), fov: 50, kp: t < 2.6 ? 60 : 4 }; if (t < 7.3) return { pos: V(.75, 1.62, -3.0), look: V(-.05, 1.74, -5), fov: 34, kp: t < 4.6 ? 60 : 3 }; if (t < 8.6) return { pos: V(P.pos.x - 1.9, 1.5, P.pos.z + 3.2), look: V(P.pos.x + .8, 1.3, P.pos.z - 3), fov: 54, kp: t < 7.4 ? 60 : 6 }; return { pos: V(-1.0, 1.25, -2.6), look: V(.05, 1.55, -5), fov: 42, kp: t < 8.7 ? 60 : 3 }; }
    const t = this.et, d = this.d, s = V(-d.z, 0, d.x); if (t < .85) return null; const m = P.pos.clone().addScaledVector(d, .6); if (t < 4.3) return { pos: m.clone().addScaledVector(s, 3.6).addScaledVector(d, .5).setY(1.35), look: m.clone().setY(1.38), fov: 40, kp: t < .95 ? 60 : 3 }; if (t < 7.2) return { pos: P.pos.clone().addScaledVector(d, 3.5).addScaledVector(s, 1.0).setY(1.45), look: B.pos.clone().setY(1.62), fov: 38, kp: t < 4.4 ? 60 : 2 }; const k = smooth(7.4, 10.8, t); return { pos: P.pos.clone().addScaledVector(d, lerp(3.4, 6, k)).addScaledVector(s, 1.2).setY(lerp(1.4, 3.2, k)), look: P.pos.clone().setY(1.3), fov: 48, kp: 3 };
  }
}
