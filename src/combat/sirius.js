// The Frontier, last part: Sirius, the golden son of the Castle of the Wind, in his throne room. Fists like The One's (the same hit times, anim/oneClips.js), lasers from his eyes,
// and a hand that throws whoever it closes on out of the window: the hero climbs back up the outer wall. SIRIUS: laid over Boss. Audience: the task (names in ritual.js).
// The end: he is beaten, not killed. The gold leaves his hair, one black tear runs down his face.
import * as THREE from 'three';
import { V, clamp, damp, lerp, rand, smooth, wrap, yawDir, turnTo, TAU } from '../core/math.js'; import { clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js';
import { ONE_ATTACKS, glare } from './one.js'; import { oneClips, OS1 } from '../anim/oneClips.js'; import { Actor, Beat } from './cataclysm.js'; import { WINDOW, LEDGES, OUT } from '../world/throne.js';
const X = () => TUNE.sirius, RED = '#ff2a3c', GOLD = '#ffd27a', EYE = { a: '#ff2a2a', b: '#7a0008', hot: '#ffe0c8', style: 3 }, RW = 15.4;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), arc = (r = 3.1, a = 75) => ({ type: 'arc', r, a });

/** two thin rays from his eyes to q */
const rays = (B, g, q, life, w = .06) => { const e = B.eyes(), R = [g.fx.ray(EYE), g.fx.ray(EYE)]; let t = 0; g.addHaz({ step: dt => { t += dt; const E = B.eyes(); R.forEach((r, i) => r.set(E[i], typeof q === 'function' ? q() : q, w, 1)); return t < life; }, end: () => R.forEach(r => r.end()) }); return e; };
/** a red line that he drags across the floor, from one side of the hero to the other: dodge through it */
const sweep = (B, g) => {
  const P = g.player, T = X().sweep, dir = Math.random() < .5 ? 1 : -1, aim = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z), a0 = aim - dir * T.arc, a1 = aim + dir * T.arc, wind = T.wind / B.rate, run = T.run / B.rate, L = 17, f = g.fx;
  const guide = f.beam({ a: RED, b: '#7a0010', hot: '#ffd0d0', style: 3 }), beam = f.beam(EYE), R = [f.ray(EYE), f.ray(EYE)], at = V(); let t = 0, done = 0, shown = 1; g.audio.tell(1); g.hud.call('Os olhos dele: esquive através da linha vermelha', '#ff8a90', 1);
  for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8), d = yawDir(a); f.ring(RED, B.pos.clone().addScaledVector(d, Math.min(8, Math.max(3, flat(P.pos, B.pos)))), .15, .45, wind + run * i / 8, { w: .18 }); }
  const H = g.addHaz({ t: 0, delay: wind, inside: q => { const a = Math.atan2(q.pos.x - B.pos.x, q.pos.z - B.pos.z), r = flat(q.pos, B.pos); return Math.abs(wrap(a - at.y)) < Math.atan2(.55, Math.max(1, r)) && r < L; }, step: dt => {
    if (B.atk?.id !== 'sweep' || B.st !== 'attack' || g.over) return false; t += dt; H.t = t; const u = clamp((t - wind) / run), a = lerp(a0, a1, u * u * (3 - 2 * u)), d = yawDir(a), end = B.pos.clone().addScaledVector(d, Math.min(L, 11)).setY(.05); at.y = a; B.yaw = a;
    if (t < wind) guide.set(B.pos.clone().setY(.05), a0, L, .18, .35 + .3 * Math.sin(t * 30)); else if (shown) { shown = 0; guide.end(); g.audio.zap(1.4); g.audio.noise(run, .35, 900, 300, { Q: 2 }); }
    const E = B.eyes(); R.forEach((r, i) => r.set(E[i], end, t < wind ? .012 : .07, 1)); if (t >= wind) { beam.set(B.pos.clone().setY(.08), a, L, .8, .9); if (Math.random() < dt * 90) { const p = B.pos.clone().addScaledVector(d, rand(2, L - 2)).setY(.1); f.sparks(p, EYE.a, 3, 5, { dir: V(0, 1, 0) }); f.puff(p, '#4a2030', 1, .7, 1); }
      if (!done && P.alt < .5 && H.inside(P)) { const q = P.receive({ kind: 'r', dmg: T.dmg, src: B.pos.clone() }); if (q !== 'none') done = 1; } }
    return t < wind + run;
  }, end: () => { if (shown) guide.end(); beam.end(); R.forEach(r => r.end()); } });
};
/** lines of his sight burnt across the whole room, one after another */
const cross = (B, g) => { const P = g.player, T = X().cross, base = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); for (let i = 0; i < T.n; i++) g.addHaz({ t: 0, step(dt) { this.t += dt; if (this.t < i * T.gap) return true; const q = g.player.pos.clone().addScaledVector(g.player.vel, .2); g.lane(q, base + i * 1.25 + (i % 2) * .4, T.w, T.delay, T.dmg); rays(B, g, q.clone().setY(.1), T.delay, .02); return false; } }); g.hud.call('Fique entre as linhas', '#ff8a90', 1); };
/** the hand that closes on him: the ring shuts, and whoever is still there leaves by the window */
const reach = (B, g) => { const f = g.fx, d = (.95 - .16) / B.rate, P = g.player; g.audio.tell(1); g.hud.call('Ele tenta pegar você: esquive quando o anel fechar', '#ff8a90', 1); for (const [r0, r1, w, pw] of [[1.5, 1.5, .12, 1.6], [2.8, .5, .16, 1.5]]) { const o = f.ring(RED, P.pos, r0, r1, d, { w, pow: pw }), fn = o.fn; o.fn = (...a) => { fn(...a); a[1].position.set(P.pos.x, .06, P.pos.z); }; } };
const clutch = (B, g) => { const P = g.player; if (flat(P.pos, B.pos) > 2.8) return; P.receive({ kind: 'r', dmg: 0, src: B.pos.clone(), grab: () => g.task.throwOut?.() }); };
const shot = (B, g) => glare(B, g, g.player, { v: X().beam.v, dmg: X().beam.dmg });

export const SIRIUS_ATTACKS = {
  jab3: ONE_ATTACKS.jab3, hammer: ONE_ATTACKS.hammer, lunge: ONE_ATTACKS.lunge, nova: ONE_ATTACKS.nova,
  grab: { hits: [], cues: [[.16, reach], [.95, clutch]], moves: [[.70, .95, 1.1, 42]], range: [2, 12], w: [1.4, 1.8, 2.2] },
  /** aimed: each shot can be sent back */
  gaze: { hits: [], cues: [[.12, B => { B.burn_ = 2.2; }], [.85, shot], [1.35, shot], [1.85, shot]], range: [4, 30], w: [2.2, 2, 1.6] },
  sweep: { hits: [], cues: [[.10, sweep]], range: [0, 30], w: [1.2, 2.2, 2] },
  cross: { hits: [], cues: [[.20, cross]], range: [0, 30], w: [0, 0, 2.2] },
};
for (const [k, a] of Object.entries(SIRIUS_ATTACKS)) SIRIUS_ATTACKS[k] = { ...a, id: k };
/** he stands with his chin down and looks from under the brow */
export const SS = { ...OS1, hd: [13, 20, 0], s: [1, -4, 0] };
/** beaten: down on one knee, both hands fallen, the head bowed */
const low = { fR: .2, fL: .2, h: [0, .46, -.04], hr: [8, 0, 0], s: [26, 0, 0], hd: [26, 0, 0], R: [-.30, .44, .30], L: [.30, .52, .26], Rg: [.6, .2, .6], Lg: [-.6, .2, .6], RF: [-.20, 0, -.36, -12, 58], LF: [.20, 0, .22, 10, 0] };
const defeat = clip(OS1, [K(0, { h: [0, .80, -.10], s: [-12, 0, 0], hd: [-14, 0, 0], R: [-.48, 1.0, .1], L: [.48, 1.0, .1] }), K(.6, low), K(30, low)], { blend: .1 });
export const siriusClips = { ...oneClips, sweep: oneClips.gaze, cross: oneClips.gaze, defeat };

export const SIRIUS = {
  reset(p) { Object.getPrototypeOf(this).reset.call(this, p); this.burn_ = 0; },
  /** where his eyes are */
  eyes() { const E = this.eyeAt ||= (() => { const g = this.fig.D.parts.face.geo, m = g.attributes.aMat, p = g.attributes.position, s = [V(), V()], n = [0, 0]; for (let i = 0; i < m.count; i++) if (m.getX(i) === 9) { const k = p.getX(i) > 0 ? 1 : 0; s[k].add(V(p.getX(i), p.getY(i), p.getZ(i))); n[k]++; } return s.map((v, k) => v.divideScalar(n[k] || 1).add(V(0, 0, .004))); })(); return E.map(e => this.rig.carry('head', e, V())); },
  /** one of his own beams back in the chest */
  struckDown() { if (this.dead || this.g.over) return; this.damage(X().beam.back, 26, { heavy: 1 }); if (this.st === 'attack') { this.clearHaz(); this.set('recoil', 'recoil'); this.fig.u.uFace.value = 2; } },
  step(dt) {
    this.burn_ = Math.max(0, (this.burn_ || 0) - dt); if (this.st === 'scene') { this.t += dt; return; } const g = this.g; Object.getPrototypeOf(this).step.call(this, dt);
    const hot = this.phase > 0 || this.burn_ > 0; if (hot && !this.dead && !g.over && g.state === 'fight' && Math.random() < (this.burn_ > 0 ? .9 : .35)) for (const e of this.eyes()) g.fx.add.emit({ p: e, v: V(rand(-.1, .1), rand(.1, .5), rand(-.1, .1)), life: .22, s: this.burn_ > 0 ? .085 : .05, c: '#ff3a3a', pow: 2.4 });
  },
  /** he does not shatter: he goes down on his knees */
  yield() { const g = this.g; this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.airY = 0; this.inv = this.dead = true; this.set('yield', 'defeat'); this.vel.set(0, 0, 0); this.fig.u.uFace.value = 2; g.slow(.25, 1); g.impact(1, '#ffffff'); g.shake(.6); g.audio.break_(); g.onVictory(); },
  leave() { },
};

// ---- thrown out of the window ----
const wallPoint = (side, y, out) => { const d = WINDOW.dir, a = WINDOW.angle; return V(d.x * (RW + out) + Math.cos(a) * side, y, d.z * (RW + out) + Math.sin(a) * side); };
/** the same, on the wall outside, built high above the hall */
const outer = (side, y, out) => wallPoint(side, y + OUT, out);
/** what each grip asks: the button, and what it says. laser: he fires from the window, get out of the way */
const CLIMB = [{ key: 'heavy', say: 'Suba' }, { key: 'light', say: 'Alcance a próxima saliência' }, { key: 'dodge', say: 'Os olhos dele! Balance para o lado', laser: 1 }, { key: 'heavy', say: 'Mais uma' }, { key: 'parry', say: 'Salte pela janela' }];
class Outside {
  constructor(task) {
    const g = this.g = task.g, B = this.B = task.B, P = g.player; this.task = task; this.t = 0; this.ph = 'fly'; this.i = 0; this.grip = 0; this.u = 0; this.fails = 0; this.from = P.pos.clone(); this.did = {};
    g.clearHazards(); g.duel.shut(); g.duel.p?.end(); g.combo.reset(); g.input.flush(); P.pending = null; P.alt = P.valt = 0; P.set('choked'); P.vel.set(0, 0, 0); P.an.play(P.clips.fall || P.clips.cling); g.cine = true; g.hud.cine(true); B.clearHaz(); B.seize('scene', 'hammer'); B.inv = true; g.hud.talk('Sirius', 'Suma da minha frente.'); g.audio.punch(); g.shake(.6); this.far = g.arena.far;
  }
  once(k, at, fn) { if (this.t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  step(dt) {
    const g = this.g, P = g.player, B = this.B, f = g.fx; this.t += dt; P.st = 'choked'; P.inv = 1; P.vel.set(0, 0, 0); const [y0] = LEDGES[0];
    if (this.ph === 'fly') { const u = clamp((this.t - .25) / 1.0), win = wallPoint(0, 0, -.3), out = wallPoint(0, 0, 1.4);
      if (u < .7) { P.pos.lerpVectors(this.from, win, u / .7).setY(0); P.alt = Math.sin(u / .7 * 1.57) * 2.2; } else { const v = (u - .7) / .3; P.pos.lerpVectors(win, out, v).setY(0); P.alt = lerp(2.2, -1, v); }
      P.yaw = Math.atan2(-WINDOW.dir.x, -WINDOW.dir.z); P.fig.ghost(P.pal.a, .15); this.once('glass', .95, () => { g.arena.smash(); const p = wallPoint(0, 2.6, -.2); f.glass(p, { a: '#bfe0ff', b: '#3a5cc4', hot: '#ffffff', style: 4 }, 90, 14); g.audio.glass(1.6); g.shake(.8); g.impact(.7, '#ffffff', p); }); if (this.t > 1.35) { this.ph = 'hang'; this.t = 0; g.arena.far = 60; g.arena.outside = 1; P.damage(X().throw.dmg * g.diff.dmg, true); P.stats.hits++; g.hud.talk(); g.hud.phaseCard('Acima das nuvens', 'Escale de volta'); if (P.hp <= 1) P.hp = 1; P.an.play(P.clips.cling); g.shake(.5); g.audio.noise(.5, .5, 300, 80, { type: 'lowpass' }); } return; }
    if (this.ph === 'hang' || this.ph === 'up') {
      const A = LEDGES[this.grip], Bp = LEDGES[Math.min(this.grip + 1, LEDGES.length - 1)], k = smooth(0, 1, this.u); P.pos.copy(wallPoint(lerp(A[1], Bp[1], k) + (this.swing || 0), 0, 1.0)); P.alt = OUT + lerp(A[0], Bp[0], k) - .25 + Math.sin(k * Math.PI) * .3; P.yaw = Math.atan2(-WINDOW.dir.x, -WINDOW.dir.z); this.swing = damp(this.swing || 0, this.swingTo || 0, 9, dt); if (Math.random() < dt * 20) f.add.emit({ p: outer(rand(-6, 6), rand(y0 - 3, 1), 1.5), v: V(Math.cos(WINDOW.angle) * 6, rand(-1, 0), Math.sin(WINDOW.angle) * 6), life: .5, s: .06, c: '#e8f2ff', pow: 1.4 });
      if (this.u > 0 && this.u < 1) { this.u = Math.min(1, this.u + dt * 2.4); if (this.u >= 1) { this.grip++; this.u = 0; this.swingTo = 0; if (this.grip >= LEDGES.length - 1) return this.back(); } return; }
      const c = CLIMB[Math.min(this.i, CLIMB.length - 1)];
      if (!this.task.beat) { if ((this.wait = (this.wait ?? .7) - dt) <= 0) { this.task.beat = new Beat(c.key, c.laser ? 1.25 : 1.4, 'climb' + this.i + '-' + this.fails); g.input.flush(); g.hud.call(c.say, c.laser ? '#ff8a90' : '#cfe8ff', 1); if (c.laser) this.aim(); } return; }
      const b = this.task.beat; b.t += dt; let res = null; for (const key of ['light', 'heavy', 'parry', 'dodge']) if (g.input.buffered(key, .1)) { g.input.consume(key); if (b.t > .12) res = key === b.key && b.good; } if (res === null && b.late) res = false; if (res === null) return; this.task.beat = null; g.hud.ink.hit(res); this.wait = .35; if (c.laser) this.fire(res); else if (res) { this.u = .01; this.i++; P.an.play(P.clips.cling); g.audio.dodge(1); f.puff(outer(A[1], A[0] + 1.6, .7), '#dcd8ea', 5, .7, 1.4); } else { this.fails++; P.damage(X().throw.slip * g.diff.dmg, true); if (P.hp <= 1) P.hp = 1; g.hud.call('A pedra escorrega', '#ff8a90', 1); g.audio.noise(.3, .4, 800, 200, { Q: 1 }); g.shake(.3); if (this.fails >= 3) { this.u = .01; this.i++; } }
    }
  }
  aim() { const g = this.g, f = g.fx, P = g.player; this.at = P.rig.world('chest').clone(); const eye = outer(0, 2.4, .5); this.line = [f.ray(EYE), f.ray(EYE)]; this.line.forEach((r, i) => r.set(eye.clone().add(V((i ? .1 : -.1), 0, 0)), this.at, .015, 1)); g.audio.tell(1); }
  fire(good) { const g = this.g, f = g.fx, P = g.player, eye = outer(0, 2.4, .5); if (good) this.swingTo = this.i % 2 ? -1.6 : 1.6; this.line?.forEach((r, i) => r.set(eye.clone().add(V((i ? .1 : -.1), 0, 0)), this.at, .09, 1)); setTimeout(() => this.unline(), g.headless ? 0 : 280); f.sparks(this.at, EYE.a, 24, 9); f.puff(this.at, '#8a7a90', 6, .8, 2); g.audio.zap(1.3); g.audio.boom(.6); g.shake(.4); if (!good) { P.damage(X().throw.laser * g.diff.dmg, true); if (P.hp <= 1) P.hp = 1; P.stats.hits++; this.fails++; } this.i++; }
  unline() { this.line?.forEach(r => r.end()); this.line = null; }
  /** through the window again, and on his feet */
  back() { const g = this.g, P = g.player, B = this.B; this.unline(); this.task.beat = null; g.arena.far = this.far; g.arena.outside = 0; const d = WINDOW.dir; P.pos.set(d.x * 10.5, 0, d.z * 10.5); P.alt = 0; P.toMove(); P.inv = 1.6; g.fx.ring(P.pal.a, P.pos, .3, 3.4, .5, { w: .2 }); g.fx.puff(P.pos, g.arena.dust, 10, 1.4, 3, .7); g.audio.dodge(1); g.audio.boom(.5); g.cine = false; g.hud.cine(false); g.input.flush(); B.inv = false; B.recover(1.1); B.pos.set(d.x * 4, 0, d.z * 4); B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); g.hud.talk('Sirius', 'Você voltou?'); this.task.talk = 2.2; g.camYaw = WINDOW.angle; this.task.out_ = null; }
  cam() {
    const P = this.g.player, d = WINDOW.dir; if (this.ph === 'fly') return { pos: V(d.x * 5 + d.z * 6, 2.4, d.z * 5 - d.x * 6), look: P.pos.clone().setY(P.alt + 1), fov: 58, kp: this.t < .05 ? 300 : 8 };
    const s = Math.cos(WINDOW.angle), t = Math.sin(WINDOW.angle); return { pos: wallPoint(2.2, P.alt + 1.7, 5.6), look: wallPoint((this.swing || 0) * .4, P.alt + 1.3, .8), fov: 52, kp: this.t < .05 ? 300 : 5 };
  }
  dispose() { this.unline(); this.g.arena.far = this.far; this.g.arena.outside = 0; }
}

export class Audience {
  constructor(g) { this.g = g; this.label = 'Orgulho'; this.k = 1; this.state = 'quiet'; this.text = 'Intocado'; this.out_ = null; this.beat = null; this.on = false; this.it = 0; this.et = 0; this.done = {}; this.lesson = null; this.talk = 0; this.thrown = 0; this.free = null; }
  get B() { return this.g.boss; }
  get sc() { return this.out_; } get hush() { return this.g.over === 'exit'; }
  get staged() { return this.g.over === 'exit' || !!this.out_ || !this.on && this.g.cine; }
  get prompt() { return ''; }
  step(dt) {
    const g = this.g, B = this.B; if (!this.on) { this.it += dt; this.once_('hello', .5, () => g.hud.talk('Sirius', 'Vocês quebraram o meu portão para me ver. Então olhem.')); if (this.it > 3 || !g.cine) { this.on = true; g.hud.talk(); if (g.cine) { g.cine = false; g.hud.cine(false); g.hud.phaseCard('O filho dourado', 'Sirius'); g.audio.music(1); B.wait = B.t + 1; } } return; }
    if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk(); if (g.over) return;
    this.k = clamp(B.hp / B.maxHp); this.state = B.phase > 1 ? 'close' : B.phase ? 'run' : 'quiet'; this.text = ['Intocado', 'Os olhos dele ardem', 'Ninguém pode deixá-lo'][B.phase];
    this.out_?.step(dt);
    if (B.phase > 0 && !this.done['p' + B.phase] && B.st !== 'phase') { this.done['p' + B.phase] = 1; g.hud.talk('Sirius', B.phase === 1 ? 'Vocês sabem quem eu sou?' : 'Fiquem. Todos ficam. Olhem para mim!'); this.talk = 2.6; }
  }
  once_(k, at, fn) { if (this.it >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  throwOut() { if (this.out_ || this.g.over) return; this.thrown++; this.out_ = new Outside(this); }
  resume(n) { this.on = true; this.g.arena.setPhase(n, true); this.done['p' + n] = 1; if (n > 1) this.done.p1 = 1; }
  hit() { }
  // ---- what is left of the golden son ----
  won() { const g = this.g; if (g.over) return; this.out_?.dispose(); this.out_ = null; this.beat = null; g.over = 'exit'; g.endT = 0; g.cine = true; g.clearHazards(); g.duel.shut(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.hud.cine(true); this.et = 0; this.done = {}; const P = g.player, B = this.B; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); P.alt = 0; if (B.pos.length() > 8) B.pos.setLength(8); P.pos.copy(B.pos).add(V(0, 0, 3.2)); g.arena.clampIn?.(P.pos); if (P.pos.length() > 11.5) P.pos.setLength(11.5); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); B.yaw = P.yaw + Math.PI; }
  frame(dt) {
    const g = this.g, B = this.B, P = g.player, f = g.fx, t = this.et += dt; g.cine = true; P.vel.set(0, 0, 0); B.vel.multiplyScalar(Math.exp(-6 * dt)); B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z);
    this.once('kneel', .1, () => { B.seize('yield', 'defeat'); B.fig.u.uFace.value = 2; });
    this.once('word', 1.6, () => g.hud.talk('Sirius', 'Eles me amavam porque eu nunca perdia.'));
    this.once('turn', 4.0, () => { g.hud.talk(); const free = g.figs.siriusfree; free.u.uDissolve.value = 1; free.u.uFace.value = 2; this.free = new Actor(g, free, siriusClips, OS1, B.C.style, PAL.sirius); this.free.pos.copy(B.pos); this.free.yaw = B.yaw; this.free.an.play(siriusClips.defeat); this.free.an.t = 1; g.audio.noise(2.2, .3, 1800, 300, { Q: 1.5, a: .8, wet: .6 }); });
    if (this.free) { const u = smooth(4.0, 6.4, t); this.free.pos.copy(B.pos); this.free.yaw = B.yaw; B.fig.u.uDissolve.value = u; this.free.fig.u.uDissolve.value = 1 - u; if (u >= 1) B.fig.group.visible = false; if (t < 6.6 && Math.random() < dt * 34) f.add.emit({ p: B.pos.clone().add(V(rand(-.25, .25), rand(.9, 1.5), rand(-.25, .25))), v: V(rand(-.4, .4), rand(.4, 1.3), rand(-.4, .4)), life: rand(.8, 1.6), s: rand(.03, .07), c: '#ffd66a', pow: 2.2, g: -.6 }); }
    // the tear: one black drop that falls from the chin to the floor
    if (t > 7.4 && this.free) { const h = this.free.rig.world('head'), fwd = yawDir(this.free.yaw), y = h.y - .02 - Math.max(0, t - 8.0) ** 2 * 2.2; if (y > .02 && Math.random() < .8) f.nrm.emit({ p: V(h.x + fwd.x * .13 + fwd.z * .035, y, h.z + fwd.z * .13 - fwd.x * .035), v: V(0, -.15, 0), life: .12, s: .016, s1: .012, c: '#050308', t: 1, d: 0 }); else if (y <= .02) this.once('drop', 0, () => { const p = V(h.x + fwd.x * .13, .03, h.z + fwd.z * .13); f.ring('#160a24', p, .02, .55, 1.6, { w: .3 }); g.audio.tone(880, 220, .9, .12, 'sine', { wet: .9 }); }); }
    this.once('tear', 7.6, () => g.audio.bell()); this.once('word2', 9.6, () => g.hud.talk('Sirius', 'Então isso... é perder?'));
    this.once('word3', 12.4, () => g.hud.talk(HEROES[P.id].name, 'Levante. O vento ainda é seu.')); this.once('up', 13.4, () => { g.hud.talk(); this.free?.an.play(oneClips.crossed); if (this.free) this.free.fig.u.uFace.value = 0; }); this.once('card', 14.6, () => { g.hud.phaseCard('O filho dourado se redimiu', 'Sirius'); g.audio.bell(); g.audio.music(4); }); this.once('dark', 18, () => g.hud.dark(true)); return t > 19;
  }
  cam() {
    if (!this.on) { const u = smooth(0, 3, this.it); return { pos: V(2.6 - u * 2.6, .9 + u * 1.4, -.5 + u * 8), look: V(0, 1.7 + (1 - u) * 1.6, -9), fov: 48, kp: this.it < .05 ? 300 : 4 }; }
    if (this.out_) return this.out_.cam(); if (this.g.over !== 'exit') return null; const t = this.et, B = this.B, f = yawDir(B.yaw), r = V(f.z, 0, -f.x), head = this.free ? this.free.rig.world('head') : B.pos.clone().setY(1.2);
    if (t < 6.8) { const k = smooth(0, 6.8, t); return { pos: B.pos.clone().addScaledVector(f, 3.6 - k * 1.2).addScaledVector(r, -1.2 + k * .6).setY(1.3), look: head.clone(), fov: 40, kp: t < .05 ? 300 : 3 }; }
    if (t < 11.8) return { pos: head.clone().addScaledVector(f, 1.15).addScaledVector(r, .2).add(V(0, .05, 0)), look: head.clone().add(V(0, -.03, 0)), fov: 34, kp: t < 6.85 ? 300 : 3 };
    const k = smooth(11.8, 18, t); return { pos: B.pos.clone().addScaledVector(f, 3 + k * 3).addScaledVector(r, 2.4 + k).setY(1.6 + k * 2), look: B.pos.clone().lerp(this.g.player.pos, .4).setY(1.2), fov: 46, kp: 2 };
  }
  next() { return null; }
  card() { return { title: 'Uma lágrima negra', line: 'O filho dourado perdeu, e viveu. A Fronteira está aberta.' }; }
  render(dt) { this.free?.render(dt); }
  dispose() { this.out_?.dispose(); this.out_ = null; this.beat = null; if (this.free) { this.free.hide(); this.free.fig.u.uDissolve.value = 0; this.free = null; } this.g.boss.fig.u.uDissolve.value = 0; }
}
