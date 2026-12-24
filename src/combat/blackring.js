// The Dark Enemy, last part: on the roof of the Black Tower. He is quiet, he is patient, and whenever he can he is behind you.
//   DARK_ATTACKS  his moves (format of attacks.js, with cues). The sabre is the Shadow's (anim/shadeClips.js): the same school, another master
//   DARK          methods laid over Boss: smoke instead of glass when he moves, sparks once the plates open, and no execution (the finale takes over)
//   Summons       the task: how he is met, the dark, and the way into the finale (combat/finale.js)
import { V, clamp, damp, lerp, rand, smooth, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { LAST } from './last.js'; import { Finale } from './finale.js';
const X = () => TUNE.blackring, RED = '#ff1a2c', GOLD = '#ffd27a', SOOT = '#0b0910', SPARK = '#9fd8ff';
/** the machine breathing: in, and out */
export const breath = (g, v = 1) => { g.audio.noise(.55, .34 * v, 500, 300, { Q: 7, a: .3, wet: .3 }); g.audio.noise(.5, .26 * v, 280, 170, { Q: 7, a: .08, at: .66, wet: .3 }); };
const smoke = (f, p, n = 8) => { for (let i = 0; i < n; i++) f.puff(p.clone().add(V(rand(-.45, .45), rand(.2, 1.9), rand(-.45, .45))), SOOT, 1, .6, 1.3, .8); };
/** a place behind the hero, inside the roof */
const behind = (g, r = 2.3, off = 0) => { const P = g.player, q = P.pos.clone().addScaledVector(yawDir(P.yaw + Math.PI + off), r), l = g.arenaR - .9; if (q.length() > l) q.setLength(l); return q; };

// ---- out of sight ----
const vanish = (B, g) => { B.sunk = 1; B.gone = true; B.inv = true; smoke(g.fx, B.pos, 12); g.audio.vanish(); };
/** he is back, somewhere the hero is not looking: the breath and the red visor say where */
const appear = (B, g) => { if (!B.sunk) return; B.sunk = 0; B.gone = false; B.inv = false; B.pos.copy(behind(g)); B.yaw = B.toPlayer(); smoke(g.fx, B.pos, 10); for (const c of B.fig.cloths) c.ready = false; g.fx.glint(B.pos.clone().setY(1.95), RED, 1.1); g.audio.tell(0); breath(g); };
/** one backstab of the eclipse: a warning at the hero's back, then the sabre */
const stab = (g, B, delay, dmg) => {
  const P = g.player, at = behind(g, 2.0, rand(-.5, .5)), f = g.fx; f.glint(at.clone().setY(1.6), '#ffb24a', 1.3); f.ring(GOLD, at, 1.2, .2, delay, { w: .14 }); g.audio.tell(0); breath(g, .8); let t = 0;
  g.addHaz({ t: 0, delay, gold: 1, inside: P => P.pos.distanceTo(at) < 3.6, step: dt => { t += dt; if (t < delay) { if (Math.random() < dt * 30) f.puff(at.clone().setY(rand(.2, 1.8)), SOOT, 1, .5, .6, .5); return B.st === 'attack' || B.st === 'scene'; } const Q = g.player; if (B.st === 'attack' || B.st === 'scene') { B.sunk = 0; B.gone = false; B.pos.copy(at); B.yaw = B.toPlayer(); B.an.play(B.C.clips.lunge, { t: .92, blend: .02 }); } f.arc(B.pal, at.clone().setY(1.3), Math.atan2(Q.pos.x - at.x, Q.pos.z - at.z), rand(-.5, .5), 3.0, .26, 1); g.audio.swing(1); if (Q.pos.distanceTo(at) < 3.6) Q.receive({ kind: 'p', dmg, heavy: 1, src: at.clone() }); return false; } });
};
const eclipse = (B, g) => { g.task.dim = 1; g.audio.bell(); g.hud.hint('As luzes se apagam. Cuide das costas', '#ff8a90'); };
/** from the box on his chest: a straight red line */
const beam = (B, g) => { const T = X().beam, P = g.player, p = B.pos.clone(), a = B.toPlayer(), n = B.phase > 1 ? 1 : 0; g.audio.noise(T.delay, .3, 300, 1800, { Q: 1.4, a: T.delay * .8 }); g.fx.glint(B.rig.world('chest'), RED, 1.4); for (let i = -n; i <= n; i++) g.lane(p.clone().addScaledVector(yawDir(a + i * .42), 8), a + i * .42, T.w, T.delay / B.rate, T.dmg); };

const arc = (r = 3.4, a = 72) => ({ type: 'arc', r, a }), h = (t, dmg, n, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', n, s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.7, 72) };
export const DARK_ATTACKS = {
  combo: { hits: [h(.58, 11, 'gyaku'), h(1.02, 12, 'kesa'), h(1.66, 19, 'dou', fin)], moves: [[.24, .58, 2.1, 12], [.74, 1.02, 2.1, 10], [1.30, 1.66, 2.1, 12]], range: [0, 7], w: [3, 2.6, 2] },
  flurry: { hits: [h(.50, 9, 'kesa'), h(.80, 9, 'gyaku'), h(1.10, 10, 'dou'), h(1.42, 10, 'kesa'), h(2.10, 21, 'kiri', { ...fin, s: arc(3.9, 48) })], moves: [[.20, .50, 2.1, 12], [.60, .80, 2.1, 10], [.92, 1.10, 2.1, 10], [1.24, 1.42, 2.1, 10], [1.70, 2.10, 2.2, 11]], range: [0, 6], w: [.6, 2.2, 3] },
  lunge: { hits: [h(.92, 19, 'a5', { ...fin, s: arc(4.0, 34) })], moves: [[.62, .92, 2.3, 26]], range: [4, 14], w: [2.4, 2, 2] },
  cleave: { hits: [{ t: .98, kind: 'r', dmg: 21, s: { type: 'circle', r: 3.4 }, heavy: 1 }], range: [0, 4.4], w: [1.8, 1.8, 1.8], tellAt: .24 },
  crescents: { hits: [], proj: [{ t: .62, hand: 'R', n: 'gyaku' }, { t: 1.10, hand: 'R', n: 'dou' }, { t: 1.62, hand: 'R', n: 'kesa', big: 1 }], v: 14, range: [4.5, 30], w: [2.4, 2, 2] },
  shroud: { hits: [h(1.62, 20, 'gyaku', fin)], cues: [[.14, vanish], [1.08, appear]], range: [2, 30], w: [2.4, 3, 3] },
  beam: { hits: [], cues: [[.40, beam]], range: [3.5, 30], w: [1, 2, 2.2] },
  eclipse: { hits: [], inv: [0, 5.1], cues: [[.62, eclipse], [.70, vanish], ...[1.2, 2.0, 2.75, 3.45].map(t => [t, (B, g) => stab(g, B, .62, X().stab)]), [4.9, (B, g) => { g.task.dim = 0; B.sunk = 0; B.gone = false; }]], range: [0, 30], w: [0, 0, 0] },
};
export const DARK = {
  blink(to) { const g = this.g, f = g.fx, l = g.arenaR - 1; this.fig.ghost(this.pal.a, .3); smoke(f, this.pos); g.audio.vanish(); this.pos.copy(to).clampLength(0, l); this.yaw = this.toPlayer(); this.vel.set(0, 0, 0); this.trail?.clear(); smoke(f, this.pos, 6); },
  /** he does not wait to be executed. The hero has something else for him */
  yield() { this.clearHaz(); this.g.clearHazards(); this.execReady = false; this.atk = null; this.airY = this.alt = 0; this.inv = this.dead = true; this.sunk = 0; this.gone = false; this.vel.set(0, 0, 0); this.g.task.down = 1; },
  render(dt) {
    Object.getPrototypeOf(this).render.call(this, dt); if (dt <= 0 || this.gone || !this.fig.group.visible) return; const f = this.g.fx;
    if (this.phase && Math.random() < dt * (7 * this.phase)) { const p = this.rig.world(['chest', 'shL', 'shR', 'hips', 'head'][Math.floor(rand(5))]); f.sparks(p, SPARK, 6, 4, { life: .35, s: .04 }); f.bolt(p, p.clone().add(V(rand(-.4, .4), rand(-.4, .4), rand(-.4, .4))), SPARK, .02, .1, .3); if (Math.random() < .3) f.chunks(p, 1, 3, '#2a2834'); }
  },
};

/** his last breath: six places, all of them behind */
const BEHIND = { who: 'Inimigo Sombrio', name: 'Sempre Atrás de Você', sub: 'A respiração para', say: 'Vire-se.', clip: 'night', time: 7.6,
  run(L, B, g) {
    g.task.dim = 1; L.keep({ end: () => { B.gone = false; B.sunk = 0; g.task.dim = 0; } }); let t = .3; for (let i = 0; i < 5; i++, t += 1.0 - i * .06) L.at(t, () => { smoke(g.fx, B.pos); B.blink(behind(g, 2.5, rand(-.7, .7))); breath(g, .8); L.blow('combo', i % 3, .66 - i * .03, { dmg: 10, run: 0 }); });
    L.at(5.4, () => { g.task.dim = 0; B.blink(V(0, 0, 0)); g.hud.hint('Saia de perto dele', '#ff9a9a', 1); L.circle(V(), 5.2, 1.0, 18, q => { g.fx.burst(q.clone().setY(1), B.pal, 2); g.fx.crack(q, 6, 8, RED); g.audio.boom(1.2); g.shake(.6); }); });
  } };

export class Summons {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.t = 0; this.done = {}; this.dim = 0; this.down = 0; this.fin = null; LAST.blackring ||= BEHIND; this.staged = !leg?.at; const B = this.B; B.sunk = 0; if (this.staged) { B.pos.set(0, 0, -6); B.yaw = Math.PI; } else B.pos.set(0, 0, -4); }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  get hush() { return !!this.fin; } get idle() { return !this.hush; } hit() { } fell() { }
  step(dt) {
    const g = this.g, B = this.B; if (g.over) return; if (this.fin) return this.fin.step(dt); if (this.down) { this.fin = new Finale(g, this); this.staged = true; this.dim = 0; return; } if (this.staged) return this.enter(dt);
    this.t += dt; if (B.sunk && !(B.st === 'attack' && (B.aid === 'shroud' || B.aid === 'eclipse')) && !g.last.on) { B.sunk = 0; B.gone = false; B.inv = false; } if (this.dim && !(B.st === 'attack' && B.aid === 'eclipse') && !g.last.on) this.dim = 0;
  }
  /** the roof is empty, except for a man looking at the hexagon */
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.t += dt, me = HEROES[P.id].name; g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    this.once('set', 0, () => { g.hud.dark(false); g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = Math.PI; B.seize('scene'); B.an.stop(.01); B.inv = true; B.pos.set(0, 0, -6); B.yaw = Math.PI; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    if (t < 4.2) B.yaw = Math.PI; this.once('b1', 1.0, () => breath(g)); this.once('s1', 1.8, () => g.hud.talk('Inimigo Sombrio', 'Você subiu. Ele disse que subiria.')); this.once('turn', 4.2, () => { B.yaw = 0; breath(g); g.audio.vanish(); smoke(g.fx, B.pos, 6); });
    this.once('s2', 4.8, () => g.hud.talk(me, 'Quem é você?')); this.once('s3', 6.8, () => g.hud.talk('Inimigo Sombrio', 'Pergunte quando eu estiver em pedaços.')); this.once('lit', 7.4, () => { const p = B.rig.world('haR'); g.fx.star(p, RED, 3, .2, 3); g.fx.sparks(p, RED, 30, 8); lights.flash(p, RED, 14, .6, 1.8); g.audio.zap(.8); g.audio.tone(90, 260, .5, .3, 'sawtooth', { a: .05, wet: .4 }); });
    this.once('go', 9.0, () => { this.staged = false; this.t = 0; g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = .9; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); });
  }
  cam() {
    if (this.fin) return this.fin.cam(); const g = this.g, B = this.B, P = g.player, t = this.t;
    if (t < 4.2) return { pos: V(lerp(2.4, 1.4, t / 4.2), 1.7, lerp(3.5, -.5, smooth(0, 4.2, t))), look: V(0, lerp(2.4, 1.9, t / 4.2), -9), fov: 46, kp: t < .1 ? 400 : 4 }; if (t < 6.6) return { pos: V(2.3, 1.7, 2.3), look: P.pos.clone().setY(1.45), fov: 36, kp: t < 4.3 ? 60 : 4 }; return { pos: B.pos.clone().add(V(-1.1, 1.5, 3.0)), look: B.pos.clone().setY(1.55), fov: 38, kp: t < 6.7 ? 60 : 3 };
  }
  frame() { return true; } next() { return null; }
  card() { return { title: 'Fim?', line: 'Eles estão vindo. Um novo adversário espera no Duelo: o Trapaceiro.', rank: 1 }; }
  render(dt) { const f = this.g.post.fx, on = this.g.state === 'fight'; f.dark = damp(f.dark, on && this.dim ? .8 : 0, 7, this.g.rdt); this.fin?.render(dt); }
  dispose() { this.g.post && (this.g.post.fx.dark = 0); this.g.hud.cine(false); this.fin?.end(); this.fin = null; const B = this.B; B.sunk = 0; B.gone = false; }
}
