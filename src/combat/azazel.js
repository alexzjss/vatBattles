// Azazel, second part of the Ritual of Ouroboros. He finds you by ear: the blood he calls out of the floor goes where the last sound came from, so whoever stands still is not there.
// Same format as attacks.js, plus cues: [[time, (boss, game) => ...]], and listen: 1 while he is hunting by sound.
import { V, clamp, damp, lerp, rand, yawDir, wrap, smooth, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js';
const arc = (r = 3.1, a = 78) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.4, 70) }, X = () => TUNE.azazel, BLOOD = PAL.azazel, RED = '#ff2a3c';
const loud = g => (g.task?.loud ?? 1) > .3;

/** a spike of blood bursts from the floor. The spot is chosen by ear when the ring appears */
export function root(g, { r = X().root.r, delay = X().root.delay, dmg = X().root.dmg, near = 0 } = {}) {
  const P = g.player, heard = loud(g), p = P.pos.clone(), f = g.fx, L = g.arenaR - .6; if (heard) p.addScaledVector(P.vel, near ? 0 : delay * .85).add(V(rand(-near, near), 0, rand(-near, near))); else { const a = rand(TAU), d = rand(r + 1.3, r + 3.4); p.add(V(Math.sin(a) * d, 0, Math.cos(a) * d)); } p.y = 0;
  const q = Math.hypot(p.x, p.z); if (q > L) { p.multiplyScalar(L / q); if (!heard && p.distanceTo(P.pos) < r + .8) return; } f.ring(RED, p, r, r, delay, { w: .12, pow: 1.6 }); f.ring(RED, p, 0, r, delay, { w: .5, pow: .9 }); g.audio.tell(1);
  const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < r, step: dt => { const a = H.t; H.t += dt; if (a < delay && H.t >= delay) { for (let i = 0; i < 4; i++) { const b = i / 4 * TAU + rand(1), k = i ? .55 * r : 0; f.tentacle(p.clone().add(V(Math.sin(b) * k, 0, Math.cos(b) * k)), i ? rand(1.5, 2.3) : 3.1, i ? .20 : .30, .95, b); } f.splash(p.clone().setY(.5), 20, 8); f.crack(p, r, 2, BLOOD.a); lights.flash(p.clone().setY(1), BLOOD.a, 10, .3, 1.2); g.audio.splash(.9); g.audio.boom(.35); g.shake(.16); } if (H.t >= delay && !H.done && H.inside(P)) { if (P.receive({ kind: 'r', dmg, src: p.clone() }) !== 'none') H.done = 1; } return H.t < delay + .10; } });
}
/** a vein that swims across the floor after your footsteps; it loses you when you stop. It can be parried */
export function vein(g, yaw) {
  const B = g.boss, T = X().vein, m = g.fx.serpent(BLOOD), p = B.pos.clone().setY(.30).addScaledVector(yawDir(yaw), 1); let t = 0, y = yaw, drip = 0;
  const H = g.addHaz({ vein: 1, step: dt => { t += dt; const P = g.player, w = Math.atan2(P.pos.x - p.x, P.pos.z - p.z); y += loud(g) ? clamp(wrap(w - y), -T.turn * dt, T.turn * dt) : Math.sin(t * 5 + yaw * 9) * 1.1 * dt; p.addScaledVector(yawDir(y), T.v * dt); p.y = .30 + .14 * Math.sin(t * 11); m.set(p, y, Math.min(1, t * 4) * clamp((T.life - t) * 3)); if ((drip += dt) > .05) { drip = 0; g.fx.splash(p, 1, 2); }
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < .95) { const q = P.receive({ kind: 'p', dmg: T.dmg, src: p.clone(), onParry: () => { H.cut = 1; B.posture += 8; g.fx.splash(p.clone().setY(1), 26, 9); } }); if (q !== 'none' && q !== 'dodge' || H.cut) return false; } return t < T.life && Math.hypot(p.x, p.z) < g.arenaR + 1.5; }, end: () => { m.end(); g.fx.splash(p.clone().setY(.4), 12, 6); g.audio.splash(.4); } });
}
/** the glove closes on the air and the hero's throat closes with it. Dodge as the ring shuts; if caught, mash, or call a partner */
export function choke(B, g) {
  const T = X().choke, f = g.fx, P = g.player, delay = T.delay / B.rate, hand = V(), at = () => B.rig.world('haR', hand); let done = 0, m = null; g.audio.tell(1); g.audio.tone(74, 58, delay, .22, 'sawtooth', { a: .2, wet: .5 }); g.hud.call('He reaches for your throat', '#ff8a90', 1); f.glint(at().clone(), BLOOD.a, 1.3);
  for (const [r0, r1, w, pw] of [[1.5, 1.5, .12, 1.6], [2.9, .5, .16, 1.5]]) { const o = f.ring(RED, P.pos, r0, r1, delay, { w, pow: pw }), fn = o.fn; o.fn = (...a) => { fn(...a); a[1].position.set(P.pos.x, .06, P.pos.z); }; }
  const H = g.addHaz({ t: 0, delay, inside: P => P.pos.distanceTo(B.pos) < T.reach, step: dt => { if (B.atk?.choke !== 1 || B.st !== 'attack') return false; H.t += dt; at(); const n = P.chest(); n.y += .22; if (H.t < delay) { if (Math.random() < dt * 70) { const k = Math.random(); f.add.emit({ p: hand.clone().lerp(n, k), v: n.clone().sub(hand).multiplyScalar(1.2), life: .22, s: .07, c: BLOOD.a, pow: 1.8 }); } return true; }
    if (!done) { if (!H.inside(P)) { B.recover(.5); return false; } const q = P.receive({ kind: 'r', dmg: 0, src: B.pos.clone(), grab: () => { done = 2; } }); if (q === 'dodge' || q === 'none' && H.t > delay + .06) { B.recover(.7); return false; } if (q === 'hit') done = 1; } if (done === 2) { seize(g, B); return false; } return H.t < delay + .25; } });
}
function seize(g, B) {
  const T = X().choke, P = g.player, f = g.fx, ray = f.ray({ ...BLOOD, a: '#a00a1c', b: '#30000c', hot: '#c02030' }), hand = V(); let t = 0, k = 0, drop = 0; P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.fig.u.uFace.value = 2; P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); g.audio.hurt(); g.audio.splash(1); g.shake(.4); g.input.rumble(.8, .6, 300); P.stats.hits++;
  const end = () => { ray.end(); }, let_ = ok => { drop = 1; end(); P.hold = 0; if (ok) { P.toMove(); P.inv = .8; f.splash(P.chest(), 30, 9); f.ring(P.pal.a, P.chest(), .3, 3.4, .35, { up: true, face: P.toBoss(), w: .16 }); g.audio.break_(); g.shake(.4); g.hud.call('Broke free', P.pal.a); if (B.st === 'attack') { B.set('recoil', 'recoil'); B.posture = Math.min(99, B.posture + T.posture); } } };
  g.addHaz({ friendly: 1, step: dt => { if (drop) { P.alt = Math.max(0, P.alt - 6 * dt); return P.alt > 0; } t += dt; if (P !== g.player || P.st !== 'choked') { end(); P.alt = 0; return false; } if (B.st !== 'attack' || g.over) { let_(1); return true; }
    P.alt = damp(P.alt, 1.05, 6, dt); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); B.yaw = P.yaw + Math.PI; P.hp = Math.max(1, P.hp - T.drain * g.diff.dmg * dt); B.rig.world('haR', hand); const n = P.chest(); n.y += .2; ray.set(hand, n, .035 + .012 * Math.sin(t * 40), .8); if (Math.random() < dt * 30) f.splash(n, 1, 2); for (const a of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(a, .12)) { g.input.consume(a); k += T.tap; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); }
    if (g.input.buffered('assist0', .12) && g.duel.partners.length && g.duel.cool.a0 <= 0) { g.input.consume('assist0'); let_(1); g.duel.assist(0); return true; } k = Math.max(0, k - .22 * dt); P.hold = k; if (k >= 1) { let_(1); return true; } if (t > T.hold) { let_(0); P.inv = 0; P.takeHit({ dmg: T.slam, heavy: 1, src: B.pos.clone() }); B.recover(.35); } return true; }, end });
}
export const AZAZEL_ATTACKS = {
  claw: { hits: [h(.56, 11), h(1.0, 12), h(1.82, 20, fin)], moves: [[.24, .56, 1.9, 11], [.76, 1.0, 1.9, 10], [1.4, 1.82, 1.9, 12]], range: [0, 6.5], w: [3, 2.2, 2] },
  whip: { hits: [h(.66, 13, { whip: 1, s: arc(5.4, 85) }), h(1.36, 17, { whip: 1, fin: 1, heavy: 1, s: arc(5.6, 85) })], range: [2.6, 7.5], w: [2.4, 2.4, 2] },
  mist: { hits: [h(1.02, 19, fin)], blink: .46, moves: [[.80, 1.02, 1.8, 15]], range: [0, 30], w: [1.2, 1.8, 2.4] },
  bloom: { hits: [{ t: .96, kind: 'r', dmg: 20, s: { type: 'circle', r: 3.2 }, heavy: 1, thorns: 1 }], rings: [{ t: .98, v: 11, max: 15, p3: 1 }], range: [0, 5], w: [1.6, 1.8, 1.6], tellAt: .24 },
  roots: { hits: [], listen: 1, cues: [.62, 1.0, 1.38, 1.76, 2.14, 2.52].map(t => [t, (B, g) => root(g)]), range: [3.5, 30], w: [2.8, 2.6, 2.4] },
  hunt: { hits: [], listen: 1, cues: [[.70, (B, g) => { for (const a of B.phase > 1 ? [-.9, -.3, .3, .9] : [-.6, 0, .6]) vein(g, B.yaw + a); g.shake(.2); g.audio.splash(1); }]], range: [4, 30], w: [0, 2.6, 2.4] },
  choke: { hits: [], choke: 1, cues: [[.12, choke]], range: [2.5, 13], w: [1.8, 2.2, 2.4] },
  choir: { hits: [], center: 1, listen: 1, cues: Array.from({ length: 13 }, (_, i) => [1.1 + i * .42, (B, g) => { root(g); if (i % 2) root(g, { near: 2.6 }); }]), range: [0, 30], w: [0, 0, 0] },
};

/** The fight itself: how loud the hero is (the bar under his health), Azazel's entrance and the way out. Same handles as Ritual. */
export class Reaping {
  constructor(g, leg) { this.g = g; this.leg = leg || {}; this.k = 0; this.loud = 0; this.state = 'quiet'; this.label = 'Noise'; this.t = 0; this.rip = 0; this.staged = true; this.done = {}; const B = g.boss; if (this.leg.weak) { B.hp = B.hpGhost = B.maxHp * X().weak; } g.arena.rite.eye = g.camPos; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** he comes down the light with a hand on his hat */
  enter(dt) {
    const g = this.g, B = g.boss, t = this.t += dt, from = 11.5; this.once('set', 0, () => { B.pos.set(0, 0, -3.6); B.seize('scene', 'intro'); B.an.stop(.01); B.alt = from; g.arena.rite.show(1, 1, 1); g.audio.bell(); }); const k = smooth(.9, 3.5, t); if (t < 3.6) { B.alt = from * (1 - k); if (Math.random() < dt * 30) g.fx.splash(B.pos.clone().setY(B.alt + .1), 1, 2); } B.yaw = B.toPlayer();
    this.once('land', 3.5, () => { B.alt = 0; g.arena.rite.show(.35, 0, .12); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.fx.tentacle(B.pos.clone().add(V(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5)), 1.9, .2, 1.5, a); } g.fx.ring(BLOOD.a, B.pos, .4, 6, .6, { w: .2 }); g.fx.splash(B.pos.clone().setY(.4), 40, 9); g.audio.splash(1.2); g.audio.boom(.9); g.shake(.5); g.hud.talk('Azazel', this.leg.weak ? 'So little was left to open the door... no matter. Do not fear the reaper, little lambs.' : 'Do not fear the reaper, little lambs.'); });
    this.once('bow', 3.9, () => B.set('scene', 'intro')); this.once('go', 7, () => { this.staged = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .9; g.hud.talk(); g.audio.music(1); const C = B.C.phases[0]; g.hud.phaseCard(C[0], C[1]); g.input.flush(); });
  }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over) return; if (this.staged) return this.enter(dt);
    const v = Math.hypot(P.vel.x, P.vel.z), noisy = P.st === 'choked' ? 0 : !['move', 'parry', 'hurt', 'fall'].includes(P.st) || v > 1.1 && P.st === 'move'; this.loud = damp(this.loud, noisy ? 1 : 0, noisy ? 26 : 5.5, dt); this.k = this.loud; this.state = this.loud > .3 ? 'heard' : 'quiet';
    const ear = B.st === 'attack' && B.atk?.listen || g.haz.some(h => h.vein); if (ear && !this.was) g.hud.call('He is listening. Stand still', '#ffb0a8', 1); this.was = ear; if (ear && this.loud > .3 && (this.rip -= dt) < 0) { this.rip = .24; g.fx.ring('#ffb0a8', P.pos, .3, 2.6, .5, { w: .07, pow: 1.1 }); }
  }
  hit() { }
  won() { const g = this.g, B = g.boss; this.out = 'ruin'; this.et = 0; this.staged = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.hud.cine(true); }
  /** beaten back, not beaten: he lifts his arms and the tower starts to come down */
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.et += dt, once = (k, at, fn) => this.once('x' + k, at, fn, t); B.gone = false; once('up', 1.7, () => { B.alt = 0; B.vel.set(0, 0, 0); B.seize('scene', 'ruin'); B.fig.u.uFace.value = 1; g.hud.talk('Azazel', 'Then no one leaves this tower.'); g.audio.bell(); });
    once('call', 3.6, () => { g.arena.collapse(); g.audio.roar(); g.shake(1); g.impact(.9, BLOOD.hot, B.rig.world('chest')); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = V(Math.sin(a) * 11.5, 0, Math.cos(a) * 11.5); g.fx.tentacle(q, 9, .5, 4, a + Math.PI); g.fx.splash(q.setY(.5), 10, 8); } for (let i = 0; i < 5; i++) g.fx.tentacle(B.pos.clone().add(V(rand(-2, 2), 0, rand(-2, 2))), rand(3, 5), .3, 4, rand(TAU)); });
    if (t > 3.6) { g.shake(dt * 2.4); if (Math.random() < dt * 9) { const a = rand(TAU), d = rand(2, 13), q = V(Math.sin(a) * d, .2, Math.cos(a) * d); g.fx.chunks(q, 12, 8, '#6c738c'); g.fx.puff(q, '#9aa1b8', 6, 1.6, 4, .8, .9); g.audio.boom(rand(.3, .8)); if (Math.random() < .5) g.fx.crack(q, rand(1.5, 3.5), 3, BLOOD.a); } if (Math.random() < dt * 60) g.fx.nrm.emit({ p: V(rand(-12, 12), 13, rand(-12, 12)), v: V(0, -4, 0), life: 1.1, s: rand(.15, .6), s1: .3, g: 18, c: '#7c849c', t: 2, w: rand(-9, 9), floor: true }); }
    once('dark', 6.6, () => { g.hud.talk(); g.hud.dark(true); }); return t > 7.4;
  }
  next() { return null; }
  cam() {
    const g = this.g, B = g.boss, P = g.player, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(-d.z, 0, d.x); if (!this.out) { const t = this.t; if (t < 3.5) return { pos: P.pos.clone().addScaledVector(d, 2.6).addScaledVector(s, 1.7).setY(1.5), look: V(B.pos.x, lerp(B.alt + 1.4, 1.5, .25), B.pos.z), fov: 50, kp: 4 }; return { pos: B.pos.clone().addScaledVector(d, 3.0 - .1 * (t - 3.5)).addScaledVector(s, .7).setY(1.55), look: B.pos.clone().setY(1.72), fov: 40, kp: 6 }; }
    const t = this.et; return t < 3.6 ? { pos: B.pos.clone().addScaledVector(d, 3.3).addScaledVector(s, -.9).setY(1.2), look: B.pos.clone().setY(1.65), fov: 44, kp: 4 } : { pos: B.pos.clone().addScaledVector(d, 9).addScaledVector(s, 2).setY(2.2), look: B.pos.clone().setY(3.4), fov: 60, kp: 2.4 };
  }
  card() { return { title: 'The tower is falling', line: 'Azazel is not dead, and he means to bury you with him. The way down is the last part of this battle and is not in the game yet.', rows: [['Health left', Math.ceil(this.g.player.hp)]] }; }
}
