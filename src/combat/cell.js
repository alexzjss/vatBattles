// The Beast in the Cell, battle 18: the Beast of Kansas, contained (characters/caged.js), in a small room under a trapdoor (world/oubliette.js). It weeps and it rushes; the weeping stuns.
// CELL_ATTACKS: same format as attacks.js (times are seconds of attack at rate 1; clips are only their length). CAGED is laid over Boss (bosses.js: own): it poses the body from the state of the boss.
// Cell: the stun of the cry, cutting a cry short, and the end of the first part, when the sick one comes down (turned.js). The camera of its entrance is cellFrame.
import { show, wrench, might } from './struggle.js';
import { V, clamp, lerp, rand, smooth, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { STAND } from '../characters/beast.js'; import { K } from '../characters/caged.js'; import { stills } from './hunts/kit.js'; import { LOFT } from '../world/oubliette.js'; import { Arrival, Turned } from './turned.js';
const X = () => TUNE.cell, GOLD = '#ffd27a', TEAR = '#fff1a8', AMBER = '#ffc21a';
const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a }), ring = r => ({ type: 'circle', r });
export const cellClips = stills({ swipe: 2.1, bite: 2.0, lunge: 2.1, pounce: 2.4, lash: 2.3, cry: 3.4 });
export const CELL_ATTACKS = {
  swipe: { hits: [{ t: .95, kind: 'p', dmg: 12, hand: 'L', s: arc(3.5, 80) }, { t: 1.45, kind: 'p', dmg: 17, hand: 'R', s: arc(3.5, 95), fin: 1, heavy: 1 }], moves: [[.5, .9, 2.2, 7], [1.1, 1.4, 2.2, 7]], range: [0, 6], w: [3, 2.6] },
  bite: { hits: [{ t: 1.2, kind: 'p', dmg: 19, hand: 'R', head: 1, s: arc(3.7, 45), fin: 1, heavy: 1 }], moves: [[.85, 1.2, 2.2, 9]], range: [0, 6.5], w: [2.2, 2] },
  /* a short rush: the ring runs with it */
  lunge: { hits: [{ t: 1.2, kind: 'r', dmg: 18, s: ring(2.4), heavy: 1 }], moves: [[.86, 1.2, .6, 17]], tellAt: .2, range: [2.5, 20], w: [3, 3], dash: 1 },
  pounce: { hits: [{ t: 1.45, kind: 'r', dmg: 22, s: ring(2.9), heavy: 1 }], leap: [.55, 1.45], tellAt: .45, range: [3, 20], w: [0, 2.4] },
  /* the tails go all the way round */
  lash: { hits: [{ t: 1.3, kind: 'r', dmg: 15, s: ring(3.6), heavy: 1 }], tellAt: .3, range: [0, 3.6], w: [1.6, 1.8] },
  cry: { hits: [], range: [0, 30], w: [1.1, 1.5], cues: [[1.35, (B, g) => g.task?.wail?.()], [2.35, (B, g) => B.phase && g.task?.wail?.()]] },
};

export const CAGED = {
  leave() { }, blink() { }, slip() { }, /* it has nowhere to go: at the end it curls up where it is */
  get huge() { return true; },
  drift(d) { return d > 4.6 ? 2.8 : d < 2.6 ? -1.2 : .3; },
  handPos(h, o = V()) { return h.head ? this.fig.at('head', o, _a.set(0, -.8, 6.5)) : this.fig.at(h.hand === 'L' ? 'haL' : 'haR', o); },
  bulk() { const v = this.fig.vol; return ['head', 'chest', 'belly'].map(k => v[k]).filter(Boolean); },
  render(dt) {
    const F = this.fig; F.boss = this; F.posing ||= d => pose(F.boss, d); F.lift = (this.airY || 0) * .6;
    Object.getPrototypeOf(this).render.call(this, dt); tears(this, dt);
    const A = this.g.arena; if (A.chain) A.collar = this.phase || this.gone || !F.group.visible ? null : F.hook(this._hook ||= V());
  },
};
const _a = V();

/** hands walk: one waits for the other, and each stays put until the body has left it behind */
function walk(B, h, o, dt) {
  const F = B.fig, k = h.s === 'L' ? 1 : -1, to = F.out(k * 5.2, 0, 8.2 + (h.s === 'L' ? .9 : -.6), _a);
  if (h.atk) { h.atk = 0; h.st = 0; h.from = h.q.clone(); h.to = to.clone(); }
  if (!F.ready) { h.q.copy(to); h.st = 1; } else if (h.q.distanceTo(to) > 22) { h.q.copy(to); h.p.copy(to); h.st = 1; }
  else if ((h.st ?? 1) >= 1 && (o.st ?? 1) >= 1 && h.q.distanceTo(to) > 2.2) { h.st = 0; h.from = h.q.clone(); h.to = to.clone().add(to.clone().sub(h.q).setY(0).clampLength(0, 1.4)); }
  h.k = 16; h.yaw = F.yaw; h.pitch = 0; h.curl = .15; if ((h.st ?? 1) < 1) { h.st = Math.min(1, h.st + dt * F.gait / .42); const u = smooth(0, 1, h.st); h.q.lerpVectors(h.from, h.to, u); h.q.y = Math.sin(u * Math.PI) * 2.0; if (h.st >= 1) { h.q.y = 0; B.step_(); } }
}

/** the whole body, from what the boss is doing */
function pose(B, dt) {
  const F = B.fig, W = F.want, H = F.head, g = B.g, P = g.player, st = B.st, t = st === 'attack' ? B.at : B.t, T = F.t, aid = st === 'attack' ? B.aid : null;
  F.gait = 1 + B.vel.length() * .35; F.speed = 5; const sob = Math.max(0, Math.sin(T * 7)) * Math.max(0, Math.sin(T * 1.9));
  Object.assign(W, STAND, { low: .34 + .05 * Math.sin(T * 2.1) + sob * .06, jaw: .14 + sob * .25, ears: .75, tails: -.15, fan: .75 });
  // where the head goes: hanging low and turned up to look at him
  const aim = F.inner(P.pos, _h).setY(1.2 / K); let hx = Math.sin(T * .9) * .8, hy = 10.4 + sob * .9, hz = 11.5, up = null; H.k = 6;
  const look = (x, y, z, k = 6) => { hx = x; hy = y; hz = z; H.k = k; };
  const [L, R] = F.hands; const hand = (h, x, y, z, k, curl = 0, pitch = 0) => { h.atk = 1; F.out(x, y, z, h.q); h.k = k; h.yaw = F.yaw; h.curl = curl; h.pitch = pitch; }; let free = [true, true];
  if (aid === 'swipe') { for (const [i, h, at] of [[0, L, .95], [1, R, 1.45]]) { const k = i ? -1 : 1; if (t > at - .55 && t < at + .3) { free[i] = false; if (t < at - .12) hand(h, k * 9, 6.5, 5, 9, -.1, -.4); else hand(h, -k * 2.5, 1.0, 13.5, 30, .5, -.1); W.roll = k * (t < at - .12 ? .35 : -.25); } } W.low = .25; look(0, 9.5, 11); }
  else if (aid === 'bite') { if (t < 1.05) { look(0, 13.5, 6.5, 6); W.jaw = smooth(.2, .8, t); W.arch = .4; W.low = .5; } else if (t < 1.5) { look(0, 6.0, 16.5, 22); W.jaw = t < 1.2 ? 1 : 0; W.fwd = 2.5; W.low = .3; } }
  else if (aid === 'lunge') { if (t < .86) { const u = smooth(0, .6, t); W.low = .34 + .6 * u; W.fwd = -2 * u; W.ears = 1; W.tails = .5 * u; look(Math.sin(T * 40) * .25 * u, 7.0, 12, 8); W.jaw = .5 * u; } else if (t < 1.5) { W.low = .15; W.fwd = 3.5; W.arch = -.3; W.jaw = 1; W.ears = 1; W.tails = -.6; W.fan = .5; look(0, 9.5, 15.5, 18); free = [false, false]; hand(L, 3.6, t < 1.15 ? 3.5 : .4, 13, 24, .3); hand(R, -3.6, t < 1.15 ? 3.5 : .4, 13, 24, .3); } }
  else if (aid === 'pounce') { if (t < .55) { W.low = .95; W.fwd = -2.5; W.ears = 1; W.tails = .6; look(0, 6.5, 12, 8); } else if (t < 1.45) { W.low = 0; W.pitch = .35 * (1 - smooth(.9, 1.4, t)) - .2 * smooth(1.0, 1.4, t); W.tails = 1; W.jaw = 1; look(0, 10, 14, 10); free = [false, false]; hand(L, 4.5, 5, 13, 18, -.15, .5); hand(R, -4.5, 5, 13, 18, -.15, .5); } else { W.low = .9; look(0, 7, 13, 12); } }
  else if (aid === 'lash') { const u = smooth(.95, 1.45, t); F.yaw += u * TAU; W.low = t < 1.5 ? .65 : .4; W.tails = -.9; W.fan = lerp(.6, 1.35, smooth(.3, .9, t)); look(0, 8.5, 10.5); W.ears = 1; if (t > .9 && t < 1.6) { free = [false, false]; hand(L, 5.2, 0, 8, 40); hand(R, -5.2, 0, 8, 40); } }
  else if (aid === 'cry' || st === 'phase') { const u = st === 'phase' ? smooth(0, .8, t) : smooth(.1, .9, t) * (1 - smooth(2.9, 3.4, t)); W.arch = .9 * u; W.low = lerp(.34, .1, u); W.jaw = lerp(.15, 1, u); W.ears = 1; W.tails = u * .8; W.fan = lerp(.75, 1.15, u); const q = Math.sin(T * 26) * .35 * u; look(lerp(hx, q, u), lerp(hy, 18.0, u), lerp(hz, 8.0, u), 7); up = u; }
  else if (st === 'recoil') { look(Math.sin(t * 5) * 2.5, 12.5, 7.5, 10); W.jaw = .8; W.roll = Math.sin(t * 6) * .25 * Math.exp(-t * 2); W.ears = 1; }
  else if (st === 'broken' || st === 'exec' || st === 'execDown') { W.low = 1; W.jaw = st === 'broken' ? .55 : .9; W.ears = 1; W.tails = -.9; W.roll = .18; look(2.6, 3.2, 13.5, st === 'broken' && t < .4 ? 12 : 5); free = [false, false]; hand(L, 7.5, 0, 11, 10, -.1); hand(R, -6.5, 0, 12.5, 10, -.1); }
  else if (st === 'calm') { const b = Math.sin(T * 1.2); Object.assign(W, { low: .8, jaw: .05, ears: .2, tails: -.5, fan: .8 }); look(.6, 8.6 + b * .2, 12, 2); free = [false, false]; hand(L, 3.4, 0, 12.5, 4, .2); hand(R, -3.8, 0, 11.5, 4, .2); }
  else if (st === 'intro' || st === 'yield' || st === 'kneel' || st === 'dying') { const u = st === 'intro' ? 1 - smooth(.55, 1, (g.iT - 1.2) / 3.1) : smooth(0, 1.2, t); W.low = lerp(.34, 1, u); W.jaw = .1 + sob * .35; W.ears = lerp(.75, -.1, u); W.tails = lerp(-.15, -1, u); W.fan = .65; look(lerp(hx, 2.2, u), lerp(hy, 3.6 + sob * 1.1, u), lerp(hz, 11.0, u), 3); if (u > .4) { free = [false, false]; hand(L, 3.2, 0, 12.5, 5, .2); hand(R, -4.6, 0, 10, 5, .2); } }
  F.out(hx, hy - (W.low - .34) * 1.5, hz + W.fwd, H.q); H.e.subVectors(aim, H.q).normalize(); H.e.y = clamp(H.e.y, -.55, .25); H.e.normalize();
  if (up) H.e.lerp(_h.copy(yawDir(F.yaw)).setY(2.2).normalize(), up).normalize();
  if (st === 'calm') H.e.copy(yawDir(F.yaw)).setY(.05).normalize();
  if (st === 'yield' || st === 'intro' && g.iT < 3.6) H.e.copy(yawDir(F.yaw)).setY(-.5).normalize();
  if (free[0]) walk(B, L, R, dt); if (free[1]) walk(B, R, L, dt);
}
const _h = V();
CAGED.step_ = function () { const g = this.g; if (g.state !== 'fight') return; g.audio.tone(70, 34, .2, .22); g.fx.puff(this.pos.clone().setY(.1), '#8b8174', 1, .8, 1.6, .3, .5); };

/** it never stops weeping */
function tears(B, dt) {
  if (dt <= 0 || B.gone || !B.fig.group.visible) return; const F = B.fig, f = B.g.fx, hard = B.st === 'attack' && B.aid === 'cry' || B.st === 'yield';
  for (const k of [-1, 1]) if (Math.random() < dt * (hard ? 40 : 6)) f.add.emit({ p: F.at('head', V(), _a.set(k * 1.5, .1, 3.3)), v: V(rand(-.3, .3), rand(-.4, hard ? 2.4 : .2), rand(-.3, .3)), life: rand(.45, .8), s: .035, c: TEAR, pow: 2, g: 7 });
  if (Math.random() < dt * 5) f.add.emit({ p: F.at(Math.random() < .5 ? 'chest' : 'hips').add(V(rand(-.6, .6), rand(0, .6), rand(-.6, .6))), v: V(rand(-.3, .3), rand(.6, 1.6), rand(-.3, .3)), life: rand(.8, 1.5), s: rand(.04, .09), c: AMBER, pow: 1.6, g: -1, d: .4 });
  // the sobbing, heard between its moves
  if (B.g.state === 'fight' && !B.g.over && B.st === 'idle' && (B.sobT = (B.sobT ?? 1.5) - dt) < 0) { B.sobT = rand(2.2, 3.8); const a = B.g.audio; for (let i = 0; i < 3; i++) a.tone(420 - i * 40, 300 - i * 30, .22, .05, 'triangle', { at: i * .26, a: .05, wet: .8 }); }
}

export class Cell {
  constructor(g) { this.g = g; this.dazed = 0; this.label = null; this.stuns = 0; this.cuts = 0; }
  get idle() { return true; }
  get prompt() { return this.dazed > 0 && !this.g.over ? 'light|Aperte sem parar para se recompor' : ''; }
  /** it cries: a ring of sound over the whole floor. Dodge through it, or lose your feet */
  wail() {
    const g = this.g, B = g.boss, f = g.fx, at = B.pos.clone(), C = X().cry; const w = f.wall(B.pal, at); let r = 1, hit = false;
    g.audio.roar(); for (let i = 0; i < 4; i++) g.audio.tone(760 - i * 90, 330 - i * 40, 1.1, .09, 'sawtooth', { at: i * .05, a: .06, wet: .7 }); g.shake(.35); g.fx.ring(TEAR, at, .5, 6, .5, { w: .12 });
    g.addHaz({ step: dt => { r += C.v * dt; w.set(r, clamp((17 - r) / 5) * .8); const P = g.player, d = Math.hypot(P.pos.x - at.x, P.pos.z - at.z); if (!hit && r >= d) { hit = true; P.receive({ kind: 'r', dmg: 0, src: at.clone(), boss: true, by: B, grab: () => this.stun() }); } return r < 17; }, end: () => w.end() });
  }
  stun() {
    const g = this.g, P = g.player, C = X().cry; if (P.st === 'dead' || g.over) return;
    P.damage(C.dmg * g.diff.dmg, true); this.dazed = C.stun; this.stuns++; g.combo.reset(); g.duel.shut(); P.set('hurt', 'hurt'); P.vel.set(0, 0, 0); P.combo = 0; P.fig.u.uFace.value = 2; g.hud.call('Atordoado', TEAR); g.post.fx.chroma = .7; g.audio.tone(1900, 1850, 1.2, .07, 'sine', { wet: .5 }); g.input.flush();
    g.boss.want = 'lunge'; /* it comes for him while he reels: the rush winds up long enough to be met */
  }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss;
    if (this.dazed > 0) {
      if (P.st !== 'hurt') { this.dazed = 0; return; }
      const sh = show(g, 1 - this.dazed / X().cry.stun); for (const b of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(b, .12)) { g.input.consume(b); this.dazed -= X().cry.mash / might(g); wrench(g, sh); }
      this.dazed -= dt; P.t = Math.min(P.t, .2); if (this.dazed <= 0) { P.t = 1; P.inv = Math.max(P.inv, .5); }
      if ((this.st_ = (this.st_ || 0) - dt) < 0) { this.st_ = .09; const a = g.time * 7; g.fx.add.emit({ p: P.pos.clone().add(V(Math.sin(a) * .35, 1.95, Math.cos(a) * .35)), v: V(), life: .25, s: .07, c: TEAR, pow: 2.4 }); }
    }
    // the warning of a cry: rings drawn in towards it
    if (B.st === 'attack' && B.aid === 'cry' && B.at < 1.35 && (this.rg = (this.rg || 0) - dt) < 0) { this.rg = .28; g.fx.ring(TEAR, B.pos, 3.4, .4, .4, { w: .1, pow: 1.6 }); }
  }
  /** a heavy blow while it draws breath closes its mouth */
  hit(d, heavy) {
    const g = this.g, B = g.boss; if (!heavy || B.st !== 'attack' || B.aid !== 'cry' || B.at >= 1.35) return; this.cuts++; B.atk = null; B.set('recoil', 'recoil'); B.vel.copy(yawDir(B.yaw)).multiplyScalar(-4); B.posture = Math.min(99, B.posture + X().cry.cut); g.hud.call('Grito cortado', GOLD); g.audio.glass(.8); g.shake(.3);
  }
  /** it is spent, and curls up. It is not over */
  won() { const g = this.g; if (g.over) return; this.dazed = 0; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); this.scene = new Arrival(g); }
  get staged() { return !!this.scene; } get hush() { return !!this.scene; } cam() { return this.scene?.cam(); }
  frame(dt) { return this.scene.frame(dt); }
  next() { return { boss: this.scene.boss, arena: 'oubliette', task: Turned, retry: `Tentar de novo: o doente` }; }
  render(dt) { this.scene?.render(dt); }
  dispose() { const P = this.g.player; this.dazed = 0; this.scene?.dispose(); if (P) P.fig.u.uFace.value = 0; }
}

/** its camera. t >= 0: seconds of the entrance, through the trapdoor and down */
export function cellFrame(pos, look, dt, t) {
  const g = this.g, A = g.arena, P = g.player; A.far = 0;
  if (t >= 0) {
    this.pos.set(0, 0, -2.2); this.yaw = 0; P.pos.set(0, 0, 4.4); P.yaw = Math.PI;
    if (t < 3.25) {
      const u = smooth(1.2, 3.2, t), open = smooth(1.65, 2.35, t), eye = smooth(2.25, 2.65, t), blink = t > 2.9 && t < 3.04 ? 1 : 0; A.far = 90; A.peek(open, eye, blink);
      if (t > 1.5 && !this.said) { this.said = 1; g.audio.noise(.9, .3, 180, 700, { Q: 7, a: .15 }); g.hud.talk('', 'Alguma coisa chora embaixo do alçapão.'); for (let i = 0; i < 3; i++) g.audio.tone(380 - i * 40, 260 - i * 30, .3, .09, 'triangle', { at: .5 + i * .34, a: .06, wet: .9 }); }
      if (eye > .5 && this.said === 1) { this.said = 2; g.audio.heartbeat(); }
      pos.set(LOFT.x + .25 - u * .2, lerp(3.9, 2.3, u), lerp(3.6, 2.0, u)); look.set(LOFT.x, lerp(.3, -.6, u), lerp(-.3, .1, u)); return { fov: 46, kp: t < 1.3 ? 90 : 8 };
    }
    const u = smooth(3.25, 4.3, t); if (this.said) { this.said = 0; g.hud.talk(); g.audio.boom(.4); g.shake(.2); } A.peek(0, 0);
    pos.set(lerp(1.9, .9, u), lerp(.8, 2.0, u), lerp(1.6, 7.0, u)); look.set(0, lerp(.7, 1.2, u), -2.0); return { fov: 50, kp: t < 3.32 ? 90 : 5 };
  }
  if (this.said) { this.said = 0; g.hud.talk(); A.peek(0, 0); }
  g.fightCam(pos, look, dt); return { fov: TUNE.camera.fov, kp: TUNE.camera.posStiff };
}
CAGED.frame = cellFrame;
