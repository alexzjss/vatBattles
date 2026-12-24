// Akademia, second part: Azazel in the headmaster's room.
//   the salt     while the line holds he cannot cross it, and the blood breaks on it, SALT times
//   the gifts    at the first mark he takes them: no skills, no ultimate, no form, no partners (seal). Five candles on the star give them back (grab), and he pays for it
//   the storm    at the second mark the roof is long gone: blood rain, two serpents of fire at once
// HEADMASTER_ATTACKS: the format of azazel.js. Tyranny is a task like Ritual (see ritual.js).
import { V, clamp, lerp, rand, smooth, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { AZAZEL_ATTACKS as Z } from './azazel.js'; import { thorn } from './reaper.js'; import { grains } from './kansas.js'; import { CANDLES, SALT_R } from '../world/study.js';
const T = () => TUNE.headmaster, BLOOD = PAL.azazel, RED = '#ff2a3c', SALT = '#eef2ff', FIRE = { a: '#ff7a1e', b: '#7a1404', hot: '#ffe8b0', style: 1 }, COLD = '#d9cfc4';

/** where the hero will be a moment from now, inside the room */
const lead = (g, t, near = 0) => { const P = g.player, p = P.pos.clone().addScaledVector(P.vel, t).add(V(rand(-near, near), 0, rand(-near, near))), l = g.arenaR - .7, r = Math.hypot(p.x, p.z); if (r > l) p.multiplyScalar(l / r); return p; };
const spike = (g, near = 0) => { const S = T().spike; thorn(g, lead(g, near ? 0 : S.delay * .8, near), { r: S.r, delay: S.delay, dmg: S.dmg }); };
/** orange fire (fx.flames is the blue of Omega) */
const blaze = (g, p, r, n) => { for (let i = 0; i < n; i++) { const a = rand(TAU), d = Math.sqrt(Math.random()) * r; g.fx.add.emit({ p: p.clone().add(V(Math.sin(a) * d, rand(.05, .4), Math.cos(a) * d)), v: V(rand(-.4, .4), rand(1.4, 3.6), rand(-.4, .4)), life: rand(.3, .7), s: rand(.2, .48), s1: .04, c: i % 3 ? '#ff6a14' : '#ffc860', pow: 1.5, t: 1, g: -1 }); } };
/** a serpent of fire that hunts for a while; a parry turns it back on him */
function serpent(B, g, off = 0) {
  const S = T().pyre, yaw = B.toPlayer() + off, p = B.pos.clone().addScaledVector(yawDir(yaw), 1.3).setY(1.2); g.audio.noise(.9, .3, 300, 2400, { Q: 1.5, a: .2 }); g.audio.tone(90, 160, .7, .18, 'sawtooth', { a: .1, wet: .4 }); blaze(g, p.clone().setY(.2), 1.1, 24); lights.flash(p, FIRE.a, 10, .5, 1.4);
  let k = 0; g.wave(p, yaw, S.v, true, { dmg: S.dmg, turn: S.turn, turnFor: S.turnFor, y: 1.2, pal: FIRE, make: () => { const s = g.fx.serpent(FIRE); return { set(q, y, a, over) { s.set(q, y, a, over); if ((k++ & 3) === 0) blaze(g, q.clone().setY(.15), .35, 3); }, end() { s.end(); blaze(g, p.clone().setY(.2), .8, 14); } }; } });
}
/** a tentacle comes out under him, takes him by the leg and throws him across the room. Leave the circle */
function hurl(B, g) {
  const S = T().hurl, P = g.player, p = lead(g, S.delay * .45), f = g.fx; p.y = 0; f.ring(RED, p, S.r, S.r, S.delay, { w: .14, pow: 1.8 }); f.ring(RED, p, S.r * 2.2, .2, S.delay, { w: .16, pow: 1.4 }); g.audio.tell(1); g.hud.call('Something moves under the floor', '#ff8a90', 1);
  const H = g.addHaz({ t: 0, delay: S.delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < S.r, step: dt => {
    const a = H.t, P = g.player; H.t += dt; if (Math.random() < dt * 30) f.splash(p.clone().add(V(rand(-.6, .6), .1, rand(-.6, .6))), 1, 3); if (a < S.delay && H.t >= S.delay) { if (H.inside(P) && g.task?.ward?.(P)) return false; f.tentacle(p, 3.6, .42, .8, rand(TAU)); f.splash(p.clone().setY(.5), 24, 10); f.crack(p, 2, 2, BLOOD.a); g.audio.splash(1); g.audio.boom(.6); g.shake(.35); }
    if (H.t >= S.delay && !H.done && H.inside(P)) { const q = P.receive({ kind: 'r', dmg: S.dmg, src: p.clone(), grab: () => { H.done = 1; fling(g, B, S); } }); if (q === 'dodge') H.done = 1; } return H.t < S.delay + .12; } });
}
function fling(g, B, S) {
  const P = g.player, f = g.fx, to = V(-P.pos.x, 0, -P.pos.z); if (to.lengthSq() < 4) to.set(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z); to.normalize(); P.stats.hits++; P.damage(S.dmg * g.diff.dmg); g.combo.reset(); g.duel.shut(); g.audio.hurt(); g.hitstop(.1); g.shake(.6); g.input.rumble(1, .8, 320); f.hitMark(BLOOD, P.chest(), 1, to);
  if (P.hp <= 0) { P.set('dead', 'die'); g.onDeath(); return; } P.plunge(1); P.alt = .5; P.valt = S.up; P.vel.copy(to).multiplyScalar(S.speed); P.inv = Math.max(P.inv, 1.6); g.hud.call('Thrown', '#ff8a90');
}
/** blood from the open sky: a circle for every drop */
function drop(g, near) { const S = T().deluge, p = lead(g, near ? S.delay : 0, near || 6); thorn(g, p, { r: S.r, delay: S.delay, dmg: S.dmg, n: 1, h: 1.2, quiet: 1 }); g.fx.bolt(p.clone().add(V(rand(-1, 1), 11, rand(-1, 1))), p.clone().setY(.1), BLOOD.a, .06, S.delay, .12); }
export const HEADMASTER_ATTACKS = {
  claw: { ...Z.claw, range: [0, 4.6], w: [3, 2.6, 2.2] }, whip: { ...Z.whip, range: [2.4, 7], w: [2, 2.2, 2] }, mist: { ...Z.mist, range: [3, 30], w: [1.4, 1.8, 2.2] }, bloom: { ...Z.bloom, rings: [], range: [0, 3.8], w: [1.2, 1.4, 1.4] },
  spikes: { hits: [], cues: [.62, 1.02, 1.42, 1.82].map((t, i) => [t, (B, g) => { spike(g); if (B.phase > 1 && i % 2) spike(g, 2.6); }]), range: [3.5, 30], w: [2.6, 2.0, 1.8] },
  pyre: { hits: [], cues: [[.72, (B, g) => { if (B.phase > 1) { serpent(B, g, -.7); serpent(B, g, .7); } else serpent(B, g); }]], range: [4, 30], w: [1.8, 2.2, 2.4] },
  hurl: { hits: [], cues: [[.20, hurl]], range: [0, 12], w: [1.0, 1.4, 1.8] },
  deluge: { hits: [], cues: Array.from({ length: 10 }, (_, i) => [.9 + i * .22, (B, g) => { drop(g, i % 3 ? 0 : 1); drop(g); }]), range: [0, 30], w: [0, 1.4, 2.2] },
  choke: { ...Z.choke, w: [1.2, 1.4, 1.6] },
};

/** The fight itself: the salt, the gifts and the candles, his entrance and the end. */
export class Tyranny {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.leg = leg || {}; this.t = this.et = 0; this.done = {}; this.staged = true; this.salt = T().salt; this.sealed = false; this.taken = false; this.idle = true; this.k = 1; this.label = 'Candles'; this.state = 'held'; this.text = ''; this.prompt = null; const A = this.A = g.arena; A.eye = g.camPos; }
  get hush() { return this.g.over === 'exit'; }
  get lit() { return this.A.candles.filter(c => c.on).length; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** he is waiting by the desk, and does not get up in a hurry */
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.t += dt; this.once('set', 0, () => { P.pos.set(.4, 0, 9.6); P.yaw = Math.PI; B.pos.set(0, 0, -7.6); B.yaw = 0; B.seize('scene', 'intro'); B.an.stop(.01); B.gone = false; g.audio.music(-1); g.hud.dark(false); g.cine = true; g.hud.cine(true); });
    this.once('say', 1.0, () => g.hud.talk('Azazel', 'The headmaster will not be needing this room.')); this.once('bow', 3.4, () => { B.set('scene', 'intro'); g.audio.bell(); }); this.once('say2', 4.3, () => g.hud.talk('Azazel', 'Salt on the floor. He really thought that would be enough.'));
    this.once('go', 7.2, () => { this.staged = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.set('idle'); B.an.stop(.3); B.wait = .8; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); });
  }
  /** salt between her and the blood: it holds, and some of it is gone */
  ward(P) { const g = this.g; if (this.salt <= 0 || Math.hypot(P.pos.x, P.pos.z) > SALT_R) return false; this.salt--; const p = P.pos.clone(); g.fx.ring(SALT, p.clone().setY(.9), .3, 1.7, .35, { up: true, face: P.toBoss(), w: .12 }); g.fx.ring(SALT, V(), SALT_R, SALT_R, .45, { w: .06, pow: 2.4 }); for (let i = 0; i < 3; i++) grains(g, p.clone().add(V(rand(-.8, .8), 0, rand(-.8, .8))), 10, 4); g.audio.noise(.3, .3, 6800, 3400, { Q: 1.2, wet: .4 }); g.audio.tone(1240, 1180, .5, .12, 'triangle', { wet: .6 }); g.hud.call(this.salt ? 'The salt holds' : 'The line is broken', SALT, 1); if (!this.salt) this.breakSalt(); return true; }
  breakSalt() { const g = this.g; this.salt = 0; this.A.salt(false); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; grains(g, V(Math.sin(a) * SALT_R, 0, Math.cos(a) * SALT_R), 8, 5); } g.audio.noise(.5, .4, 5000, 900, { Q: .8 }); }
  /** what is refused while the gifts are his */
  seal() { return this.sealed && !this.g.over ? 'He has it now. Light the candles' : ''; }
  fizzle() { const g = this.g, P = g.player; if (this.pulse > 0) return; this.pulse = .6; g.fx.ring(BLOOD.a, P.chest(), 1.5, .1, .35, { up: true, face: P.toBoss(), w: .18 }); g.audio.guard(); g.audio.tone(180, 60, .5, .22, 'sawtooth', { wet: .4 }); g.audio.ui(2); g.hud.call('Your gifts are his. Light the five candles', '#ff9a9a', 1); }
  call() { if (!this.sealed) return false; this.fizzle(); return true; }
  /** the gifts leave the hero: threads of them run into his glove */
  take(quiet) {
    const g = this.g, P = g.player, B = this.B; this.taken = this.sealed = true; this.idle = false; this.breakSalt(); this.A.torn(true); this.A.candles.forEach((_, i) => this.A.candle(i, false)); this.tell();
    P.awake = P.awake > 0 ? .01 : P.awake; P.wind = P.wind > 0 ? .01 : 0; if (P.buff) for (const k in P.buff) if (P.buff[k] > 0) P.buff[k] = .01; P.stored = 0; P.energy = 0;
    if (quiet) return; this.thief = { t: 0, ray: g.fx.ray({ ...P.pal }) }; g.hud.talk('Azazel', 'My children are immune to your seals. Yours? Yours I will simply take.'); g.audio.bell(); g.audio.splash(1.2); g.shake(.8); g.impact(.8, BLOOD.hot, P.chest()); g.fx.chunks(V(0, 6.5, 0), 60, 14, '#4e342e'); g.fx.chunks(V(2, 6.5, -2), 30, 10, '#6d687c'); g.audio.boom(1.4);
    g.addHaz({ friendly: 1, step: dt => { const L = this.thief; if (!L) return false; L.t += dt; if (L.t > 2.6 || g.over || g.player !== P) { L.ray.end(); this.thief = null; g.hud.talk(); g.hud.call('Light the five candles', SALT); return false; } L.ray.set(P.chest(), B.rig.world('haR'), .05 + .02 * Math.sin(L.t * 30), .9 * (1 - L.t / 2.8)); if (Math.random() < dt * 40) g.fx.add.emit({ p: P.chest(), v: B.rig.world('haR').sub(P.chest()).multiplyScalar(1.6), life: .55, s: .08, c: P.pal.a, pow: 2.4 }); return true; }, end: () => { this.thief?.ray.end(); this.thief = null; g.hud.talk(); } });
  }
  tell() { const n = this.lit; this.k = n / 5; this.text = `${n} of 5`; this.state = n ? 'held' : 'close'; }
  near(P) { if (!this.sealed) return -1; let k = -1, d = 1.9; CANDLES.forEach((p, i) => { if (this.A.candles[i].on) return; const q = Math.hypot(p.x - P.pos.x, p.z - P.pos.z); if (q < d) { d = q; k = i; } }); return k; }
  /** the grab button at a candle that is out */
  grab(P) {
    const i = this.near(P); if (i < 0 || this.staged) return false; const g = this.g, p = CANDLES[i].clone(); this.A.candle(i, true); this.tell(); g.fx.ring('#ffd890', p.clone().setY(.1), .2, 2.6, .5, { w: .14 }); g.fx.sparks(p.clone().setY(1.5), '#ffd890', 24, 6, { dir: V(0, 1, 0), life: .7 }); lights.flash(p.clone().setY(1.5), '#ffb04a', 12, .7, 1.6); const n = this.lit; g.audio.tone(440 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12), 440 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12), 1.0, .14, 'sine', { a: .01, wet: .8 }); g.audio.noise(.3, .2, 800, 2600, { Q: 1, a: .1 });
    if (n === 5) this.restore(); else g.hud.call(`${n} of 5`, '#ffd890', 1); return true;
  }
  /** the star closes: everything comes back, and it takes his legs from under him */
  restore(quiet) {
    const g = this.g, B = this.B, P = g.player; this.sealed = false; this.idle = true; this.prompt = null; this.A.candles.forEach((_, i) => this.A.candle(i, true)); if (quiet) return; P.energy = 100; g.fx.ring('#ffd890', V(0, .1, 0), .5, 11, .8, { w: .25 }); for (const p of CANDLES) g.fx.bolt(p.clone().setY(9), p.clone().setY(1.2), '#ffd890', .12, .4, .5); lights.flash(V(0, 3, 0), '#ffd890', 30, 1, 2); g.audio.bell(); g.audio.break_(); g.shake(.7); g.impact(1, '#fff0c0', B.rig.world('chest'));
    g.hud.phaseCard('The star is closed', 'Your gifts return'); if (B.hittable && !['phase', 'broken', 'exec', 'execDown', 'scene', 'yield'].includes(B.st)) { g.clearHazards(); g.duel.shut(); B.breakGuard(); }
  }
  step(dt) {
    const g = this.g, B = this.B, P = g.player; this.pulse = Math.max(0, (this.pulse || 0) - dt); if (g.over) return; if (this.staged) return this.enter(dt);
    if (B.phase >= 1 && !this.taken) this.take(); this.prompt = !g.cine && this.near(P) >= 0 ? 'grab|Light the candle' : null;
    // while the line holds he stays outside it
    if (this.salt > 0 && B.st !== 'scene' && B.alt < .5) { const r = Math.hypot(B.pos.x, B.pos.z), l = SALT_R + .55; if (r < l) { if (r < .1) B.pos.set(0, 0, -l); else { B.pos.x *= l / r; B.pos.z *= l / r; } if (!this.done.line) { this.done.line = 1; g.hud.call('He cannot cross the salt. The blood can only try', SALT, 1); } } }
  }
  hit() { }
  /** skipTo: the fight is taken up again in phase n */
  resume(n) { if (n >= 1) { this.take(true); if (n >= 2) this.restore(true); } }
  /** beaten back: he lifts his arms, and three things happen at once */
  won() { const g = this.g; this.out = true; this.et = 0; this.staged = true; this.prompt = null; this.idle = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.hud.cine(true); }
  frame(dt) {
    const g = this.g, B = this.B, t = this.et += dt, once = (k, at, fn) => this.once('x' + k, at, fn, t); B.gone = false;
    once('up', 1.4, () => { B.dead = false; B.alt = 0; B.vel.set(0, 0, 0); B.seize('scene', 'ruin'); B.fig.u.uFace.value = 1; this.sealed = false; g.hud.talk('Azazel', 'Three at once, little lambs.'); g.audio.bell(); });
    once('walls', 3.4, () => { this.A.torn(true); g.audio.boom(1.6); g.audio.roar(); g.shake(1); g.impact(.9, BLOOD.hot, B.rig.world('chest')); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = V(Math.sin(a) * 13, 2, Math.cos(a) * 13); g.fx.chunks(q, 14, 10, '#6d687c'); g.fx.puff(q, '#9a8aa0', 4, 2.2, 3, .6); } });
    if (t > 3.4) { this.A.perils(clamp((t - 3.4) / 3.6)); if (t < 7) g.shake(dt * 1.6); }
    once('t1', 4.6, () => g.hud.talk('Azazel', 'Your pupils, up in the towers.')); once('t2', 6.6, () => { g.hud.talk('Azazel', 'The Hands of the Last Judgement, open over the city.'); g.audio.thunder(1); this.A.thunder(1); }); once('t3', 9.0, () => { g.hud.talk('Azazel', 'And an old friend who never runs out of time.'); g.audio.bell(); g.shake(.5); }); once('bye', 11.0, () => { B.leave(); g.fx.splash(B.pos.clone().setY(1), 50, 9); g.hud.talk(); }); once('dark', 12.4, () => g.hud.dark(true));
    return t > 13.4;
  }
  /** on to the stadium, where the machine is (judgement.js) */
  next() { return { boss: 'engine', arena: 'stadium', retry: 'Try again from the stadium' }; }
  card() { return { title: 'Three at once', line: 'Azazel is gone from the room. The towers, the gate and Cronos are still out there.', rank: 1 }; }
  cam() {
    const g = this.g, B = this.B, P = g.player; if (!this.out) { const t = this.t, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(-d.z, 0, d.x); if (t < 3.4) return { pos: V(5.2 - t * .5, 2.4, 7.4 - t * 1.1), look: V(0, 1.3, -7.6), fov: 50, kp: t < .1 ? 60 : 5 }; return { pos: B.pos.clone().addScaledVector(d, 3.1 - .08 * (t - 3.4)).addScaledVector(s, .8).setY(1.5), look: B.pos.clone().setY(1.62), fov: 42, kp: 6 }; }
    const t = this.et; if (t < 3.4) return { pos: B.pos.clone().add(V(1.6, 1.2, 4.2)), look: B.pos.clone().setY(1.6), fov: 46, kp: 3 }; if (t < 6.4) return { pos: V(6, 3.2, 8), look: V(-20, 9, -15), fov: 56, kp: 2 }; if (t < 8.8) return { pos: V(2, 2.4, 10), look: V(0, 14, -40), fov: 54, kp: 2 }; if (t < 10.8) return { pos: V(-1, 1.8, 11), look: V(0, 28, -68), fov: 58, kp: 1.6 }; return { pos: B.pos.clone().add(V(-2.4, 1.4, 3.6)), look: B.pos.clone().setY(1.8), fov: 48, kp: 4 };
  }
  dispose() { this.thief?.ray.end(); this.thief = null; this.sealed = false; this.prompt = null; }
}
