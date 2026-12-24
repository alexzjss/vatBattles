// The Red Giant (chapter `giant`): the fight in the coliseum, laid into BOSSES by bosses.js. The way there is roads/redway.js with redroad.js. The chapter gets this foe in campaign.js once the battle is whole.
// His armour has no weak place: the last piece of his life does not come off. There, breaking his stance puts him on one knee long enough to reach the lance that stands at the edge of the sand (Stand, the task of the battle).
// REDGIANT_ATTACKS: same format as attacks.js. Gold can be parried, red circles and the rings that run over the sand can only be dodged. GIANT: what he does differently from Boss.
import * as THREE from 'three'; import { V, clamp, lerp, damp, rand, smooth, yawDir, turnTo } from '../core/math.js'; import { redgiantClips, RG } from '../anim/redgiantClips.js'; import { PAL, lights } from '../vfx/vfx.js'; import { MINDS } from './mind.js'; import { burn } from '../world/lance.js'; import { TUNE } from './tuning.js';
PAL.redgiant = { a: '#ff5a2a', b: '#6a0a10', hot: '#ffe6b0', style: 3 };
MINDS.redgiant = { keep: [4.6, 8.5], pace: 2.7, riposte: ['stomp', 'sweep'], slips: 0, charge: ['charge', 'rend', 'leap'], whiff: ['sweep', 'cleave', 'stomp'], cast: ['charge', 'rend'], far: ['rend', 'leap', 'charge'], wind: ['stomp', 'quake'], corner: ['sweep'], wary: ['quake', 'stomp', 'leap'], kill: ['cleave', 'combo'], follow: { sweep: ['stomp', 'cleave'], cleave: ['sweep'], stomp: ['sweep', 'rend'], charge: ['sweep'], leap: ['sweep', 'cleave'], rend: ['charge', 'leap'] }, link: .3 };
const arc = (r, a) => ({ type: 'arc', r, a }), cut = (t, n, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(7.2, 100), ...o }), fin = { fin: 1, heavy: 1 };
const near = (a, stop = 5, v = 9) => a.map(([x, y]) => [x, y, stop, v]);
export const REDGIANT_ATTACKS = {
  sweep: { hits: [cut(1.15, 'dou', 16), cut(2.10, 'gyaku', 20, fin)], moves: near([[.45, 1.1], [1.55, 2.05]]), range: [0, 10], w: [3, 2] },
  combo: { hits: [cut(1.0, 'dou', 13), cut(1.75, 'gyaku', 13), cut(2.85, 'kiri', 26, { ...fin, s: arc(8, 45) })], moves: near([[.35, .95], [1.25, 1.7], [2.3, 2.8]]), range: [0, 10], w: [.6, 2.6] },
  cleave: { hits: [cut(1.40, 'kiri', 28, { ...fin, s: arc(8.2, 36) })], moves: near([[.6, 1.3]], 6), range: [3, 12], w: [2.4, 2], quakes: 1 },
  stomp: { hits: [{ t: .98, kind: 'r', dmg: 22, s: { type: 'circle', r: 5.4 }, heavy: 1, foot: 1 }], rings: [{ t: 1.0, v: 12, max: 20 }], range: [0, 6], w: [2.2, 2], tellAt: .25 },
  quake: { hits: [{ t: 1.05, kind: 'r', dmg: 18, s: { type: 'circle', r: 4.6 }, heavy: 1 }], rings: [{ t: 1.07, v: 11, max: 20 }, { t: 1.60, v: 11, max: 20 }, { t: 2.14, v: 11, max: 20 }], range: [0, 30], w: [.8, 1.8], tellAt: .3 },
  leap: { hits: [{ t: 1.72, kind: 'r', dmg: 26, s: { type: 'circle', r: 5.6 }, heavy: 1 }], leap: [.62, 1.72], rings: [{ t: 1.74, v: 12, max: 22 }, { t: 2.25, v: 12, max: 22, p3: 1 }], range: [6, 40], w: [2.6, 2.6], tellAt: .55 },
  rend: { hits: [], proj: [{ t: 1.14, n: 'kiri', big: 1, hand: 'R' }], range: [7, 40], w: [2.2, 1.8], v: 15 },
  charge: { hits: [cut(1.20, 'a5', 24, { ...fin, s: arc(8.4, 24) })], moves: [[.9, 1.2, 6, 30]], range: [8, 40], w: [2.4, 2.2], dash: 1 },
};
const up = o => Object.getPrototypeOf(o);
export const GIANT = {
  /** his leap goes three times as high as a man's, and every footfall is heard */
  step(dt) {
    up(this).step.call(this, dt); const g = this.g; if (this.st === 'attack' && this.atk?.leap) this.airY *= 2.6;
    if (this.st === 'idle' && Math.hypot(this.vel.x, this.vel.z) > .6 && g.state === 'fight') { const s = Math.sign(Math.sin(this.an.phase)); if (s !== this.step_) { this.step_ = s; g.shake(.12); g.audio.tone(56, 28, .26, .45); g.fx.puff(this.rig.world(s > 0 ? 'ftR' : 'ftL').setY(.1), '#c8705a', 4, 1.4, 2.4, .3, .6); } }
  },
  /** his cuts are as wide as his sword is long; a thrust leaves rings along its line. A vertical cut splits the sand */
  slashFx(h, d) {
    const g = this.g, f = g.fx, c = this.pos.clone().setY(2.0), [tilt, flip] = { dou: [.05, 1], gyaku: [-.12, -1], kiri: [1.5, 1] }[h.n] || [0, 1], R = h.s?.r || 6; g.audio.swing(1); g.audio.noise(.5, .35, 180, 60, { Q: .7 });
    if (h.n === 'a5') { for (let i = 0; i < 5; i++) f.ring(this.pal.a, c.clone().addScaledVector(d, 2 + i * 1.2), .2, 1.9 - i * .22, .22 + i * .04, { up: true, face: d, w: .2 }); f.speedLines(c.clone().addScaledVector(d, 4), d.clone().multiplyScalar(-1), this.pal.a, 24); g.shake(.35); return; }
    f.arc(this.pal, c, this.yaw, tilt, R, .34, flip); f.arc({ ...this.pal, style: 2 }, c, this.yaw, tilt, R * .82, .24, flip); const q = c.clone().addScaledVector(d, R * .7).setY(.3); f.puff(q, '#c8705a', 8, 2, 6, .4, .7); lights.flash(q, this.pal.a, 14, .3, 1.4); g.shake(.3);
    if (h.n === 'kiri') { f.crack(this.pos.clone().addScaledVector(d, 4.5), 3.4, 5, this.pal.a); f.chunks(this.pos.clone().addScaledVector(d, 4.5), 16, 10, '#8a3a30'); f.dustRing(this.pos.clone().addScaledVector(d, 4.5), 4); g.audio.boom(1); g.shake(.6); g.input.rumble(.8, .4, 200); }
  },
  /** the bar would end here: it does not */
  lastHold(end) { this.hp = end + 1; this.hpGhost = Math.max(this.hpGhost, this.hp); return true; },
};
const once = (o, k, at, t, fn) => { if (t >= at && !o[k]) { o[k] = 1; fn(); } };
export class Stand {
  constructor(g) { this.g = g; this.floored = false; this.got = false; this.fire = 0; this.et = 0; this.done = {}; const A = g.arena; if (A.lance) { A.lance.visible = true; A.mark.visible = false; } }
  get floor() { const B = this.g.boss; return B.T.winAt * B.maxHp; }
  /** no second bar under his health */
  get idle() { return !this.hush; }
  get hush() { return this.g.over === 'exit'; }
  /** the close shots made for a man would sit inside him: execution and ultimate are filmed from further out */
  get staged() { const g = this.g; return g.over === 'exit' || !!g.execCam || !!g.duel.u && g.duel.u.t >= 0; }
  get chance() { const B = this.g.boss; return this.floored && B.st === 'broken'; }
  reaches() { const A = this.g.arena, p = this.g.player.pos; return A.foot && Math.hypot(p.x - A.foot.x, p.z - A.foot.z) < 2.8; }
  get prompt() { if (this.g.over || !this.chance) return ''; return this.reaches() ? 'grab|Take the lance' : ''; }
  /** an execution is for before: at the end there is nothing left to cut */
  exec() { return this.floored; }
  hit() { } won() { }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena; if (g.over) return;
    if (!this.placed) { this.placed = 1; B.pos.set(0, 0, -9); P.pos.set(0, 0, 7); }
    this.burning(dt);
    if (!this.floored && B.hp <= this.floor + 2 && !['phase', 'exec', 'execDown'].includes(B.st)) { this.floored = true; B.T.brokenFor = 9; B.T.postureDecay = 1; B.clearHaz(); g.clearHazards(); B.breakGuard(); g.audio.bell(); g.hud.phaseCard('Nothing gets through the armour', 'The Lance'); }
    if (!this.floored) return; if (this.was && !this.chance) { B.posture = 0; this.was = false; g.hud.call('He is up again. Break his stance', '#ff9b8a', 1); } /* too slow: it has to be earned again */
    if (B.posture >= 99 && !['broken', 'exec', 'execDown', 'phase'].includes(B.st)) B.breakGuard();
    const on = this.chance; if (A.mark) A.mark.visible = on; if (on) { B.execReady = false; if (!this.was) g.hud.call('The lance! Run', '#ffb070', 1); } this.was = on;
  }
  /** the grab button, asked before the hero makes a grab of his own */
  grab() { if (this.g.over || !this.chance || !this.reaches()) return false; this.take(); return true; }
  burning(dt) { const g = this.g, A = g.arena; if (!A.lanceAt || this.got) return; if ((this.fire -= dt) <= 0) { this.fire = .04; burn(g.fx, A.lanceAt, this.chance ? 5 : 2, this.chance ? 2.4 : 1.6); if (Math.random() < .12) lights.flash(A.lanceAt(.86), '#ff7a1e', 8, .35, 1.2); } }
  /** the end of this stage: it comes out of the stone burning, into his hands */
  take() { const g = this.g, B = g.boss, P = g.player; this.got = true; g.over = 'exit'; g.endT = 0; this.et = 0; g.cine = true; g.hud.cine(true); g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); P.toMove(); P.inv = 99; P.vel.set(0, 0, 0); B.inv = true; B.seize('scene', 'broken'); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); g.arena.lance.visible = false; g.arena.mark.visible = false; const h = this.held = g.arena.carry(); g.scene.add(h); g.audio.boom(1.2); g.impact(1, '#ffd060', P.chest()); g.shake(.7); g.fx.burst(P.chest(), { a: '#ff7a1e', b: '#8a1a04', hot: '#fff0c0', style: 1 }, 2); }
  render() { const g = this.g, h = this.held; if (!h) return; const P = g.player, p = P.rig.world('haR'), d = yawDir(P.yaw), up_ = V(d.x * .34, 1, d.z * .34).normalize(); h.quaternion.setFromUnitVectors(V(0, 1, 0), up_); h.position.copy(p).addScaledVector(up_, -1.5); }
  frame(dt) {
    const g = this.g, t = this.et += dt, on = (k, at, fn) => once(this.done, k, at, t, fn); if (this.held && (this.fire -= dt) <= 0) { this.fire = .035; burn(g.fx, k => this.held.localToWorld(V(0, 7 * k, 0)), 4, 1.1); }
    on('card', .5, () => g.hud.phaseCard('Of the Abyss Impaler', 'The Lance')); on('dark', 3.4, () => g.hud.dark(true)); return t > 4.2;
  }
  /** pos, moved out until it is r metres from his middle, on the ground plan */
  out(pos, r) { const B = this.g.boss.pos, dx = pos.x - B.x, dz = pos.z - B.z, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { pos.x = B.x + dx / d * r; pos.z = B.z + dz / d * r; } return pos; }
  cam() {
    const g = this.g, B = g.boss; if (g.over !== 'exit') {
      if (g.duel.u) { const q = g.duel.cam(); if (!q) return null; this.out(q.pos, 9.5); q.pos.y = Math.max(q.pos.y, 1.4); q.look.y = Math.max(q.look.y, 2.4); return q; }
      const P = g.player, d = B.pos.clone().sub(P.pos).setY(0).normalize(), r = V(-d.z, 0, d.x).multiplyScalar(g.execSide), m = P.pos.clone().lerp(B.pos, .5), sw = -.75 + Math.min(P.t, 1.3) * .5; return { pos: m.clone().addScaledVector(r, 10 * Math.cos(sw)).addScaledVector(d, 10 * Math.sin(sw)).setY(1.8), look: m.clone().setY(2.4), fov: 50, kp: 13 };
    }
    const P = this.g.player, d = yawDir(P.yaw), r = V(-d.z, 0, d.x), u = smooth(0, 3, this.et); return { pos: P.pos.clone().addScaledVector(d, 3.6 - u * .5).addScaledVector(r, 2.0 - u * 1.2).setY(.8), look: P.pos.clone().setY(2.2), fov: 50, kp: this.et < .05 ? 60 : 6 }; }
  next() { return null; }
  card() { return { title: 'End of stage 2', line: 'The lance is in your hands. Aiming it comes next.' }; }
  dispose() { const g = this.g, h = this.held; if (h) g.scene.remove(h); this.held = null; if (g.arena.lance) { g.arena.lance.visible = true; g.arena.mark.visible = false; } }
}
export const REDGIANT = {
  redgiant: {
    battle: 1, part: 1, name: 'The Red Giant', focus: [.5, .2], own: GIANT, big: 2.2, girth: 1.7, blade: 1, task: Stand, goal: 'No way through the armour', attacks: REDGIANT_ATTACKS, clips: redgiantClips, stance: RG, style: { freq: .62, stride: .5, lean: 5 }, tune: TUNE.redgiant, opener: [[], ['quake', 'leap']], special: 'quake', fallback: 'sweep', aura: [1.0, .3, .06], glow: .08, warm: '#ffb070', eye: 4.0, wide: 3.8, arena: 'redcoliseum',
    title: 'The Red Giant', vs: '#6a120c', phases: [['Armour without a weak place', 'The Red Giant'], ['The sand remembers him', 'Red Fury']], win: ['', ''], lose: ['The sand takes you', ['Gold can be parried, the sword wave too: it goes back to him. Red circles cannot.', 'The rings that run over the sand are dodged as they reach you, not before.', 'At the end the armour holds. Break his stance and run for the lance.']],
  },
};
