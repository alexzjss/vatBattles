// The House in Kansas, second part: Azazel at the long table. The Reaper of the Ritual listened in an empty hall; here he is the host, and the room fights with him.
//   the table   divides the room, breaks, and is gone (world/parlor.js). A dodge goes over it
//   salt        a poured ring keeps the blood out: spikes and the hand at the throat break on it, three times each ring (ward)
//   the lantern goes out from time to time. Nobody sees anybody; his steps ring on the boards, and he strikes where the last sound came from (Dark)
//   the arm     his last reach is held by Thomas, and wind, thunder and fire take the arm (Severing)
// REAPER_ATTACKS: the format of azazel.js. LongTable is a task like Ritual (see ritual.js).
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { AZAZEL_ATTACKS as Z, choke } from './azazel.js'; import { Scene, Actor, Beat, FIRE, WIND, BOLT, ACID } from './cataclysm.js'; import { grains } from './kansas.js';
import { playerClips, stanceOf, styleOf } from '../anim/playerClips.js'; import { fightingAs } from './gear.js'; import { Ember } from '../characters/kaiser.js'; import { kaiserClips, KS } from '../anim/kaiserClips.js'; import { celChar } from '../render/cel.js'; import { BONES, BI } from '../characters/rig.js'; import { ROOM, HEAD } from '../world/parlor.js'; import { Room } from './room.js';
const T = () => TUNE.reaper, BLOOD = PAL.azazel, RED = '#ff2a3c', SALT = '#eef2ff', EYES = '#ffd21a', loud = g => (g.task?.loud ?? 1) > .3;

/** blood through the floor at p. Salt under the hero takes the blow for him */
export function thorn(g, p, { r = T().thorn.r, delay = T().thorn.delay, dmg = T().thorn.dmg, n = 3, h = 2.4, quiet } = {}) {
  p = p.clone().setY(0); if (!g.arena.inside(p, .1) || g.task?.room?.stops(p)) return; const f = g.fx; f.ring(RED, p, r, r, delay, { w: .12, pow: 1.6 }); f.ring(RED, p, 0, r, delay, { w: .5, pow: .9 }); if (!quiet) g.audio.tell(1);
  const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < r, step: dt => { const a = H.t, P = g.player; H.t += dt; if (a < delay && H.t >= delay) { if (H.inside(P) && g.task?.ward?.(P)) { H.done = 1; return false; } for (let i = 0; i < n; i++) { const b = i / n * TAU + rand(1), k = i ? .55 * r : 0; f.tentacle(p.clone().add(V(Math.sin(b) * k, 0, Math.cos(b) * k)), i ? h * rand(.55, .75) : h, (i ? .17 : .26) * Math.min(1.4, r), .9, b); } f.splash(p.clone().setY(.5), 14, 8); lights.flash(p.clone().setY(1), BLOOD.a, 8, .3, 1); g.audio.splash(.7); g.audio.boom(.25); g.shake(.10); } if (H.t >= delay && !H.done && H.inside(P) && P.receive({ kind: 'r', dmg, src: p.clone() }) !== 'none') H.done = 1; return H.t < delay + .10; } });
}
/** a row of them, from his feet through the whole room. By ear: whoever is quiet sees it go somewhere else */
function row(B, g, off = 0) { const a = B.toPlayer() + (loud(g) ? off : off + (Math.random() < .5 ? -1 : 1) * rand(.42, .7)), d = yawDir(a), S = T().row; for (let i = 0; i < 13; i++) thorn(g, B.pos.clone().addScaledVector(d, 1.7 + i * S.gap), { r: S.r, delay: S.delay + i * S.step, dmg: S.dmg, n: 2, h: 2.1, quiet: i > 0 }); g.audio.noise(.5, .25, 260, 700, { Q: 2, a: .2 }); }
/** tentacles stand up all round the last sound, then the whole circle closes */
function cage(B, g) { const C = T().cage, P = g.player, p = P.pos.clone(); if (!loud(g)) { const a = rand(TAU); p.add(V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(C.r + 1.4)); } g.arena.clampIn(p, 1.2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.fx.tentacle(p.clone().add(V(Math.sin(a) * C.r, 0, Math.cos(a) * C.r)), rand(1.5, 2.1), .13, C.delay + .3, a + Math.PI); } g.audio.splash(.8); thorn(g, p, { r: C.r, delay: C.delay, dmg: C.dmg, n: 7, h: 3 }); }
/** a chair from the table, thrown. Parry it and it flies back; with no chairs left he goes on with the blood */
function serve(B, g) {
  const c = g.arena.take(B.pos), S = T().chair; if (!c) return row(B, g, rand(-.2, .2)); const p = c.position.clone(), spin = rand(5, 9) * (Math.random() < .5 ? -1 : 1), end = () => { c.visible = false; g.fx.chunks(c.position.clone(), 16, 8, '#6e4638'); g.fx.puff(c.position.clone(), '#a8968c', 4, 1, 2.4, .4); g.audio.noise(.16, .45, 900, 260, { Q: .8 }); g.audio.punch(); g.arena.shadowDirty = true; }; let t = 0; g.fx.glint(p.clone().setY(1.4), BLOOD.a, 1); g.audio.tell(0); g.fx.splash(p.clone().setY(.4), 8, 4);
  g.addHaz({ step: dt => { t += dt; const u = clamp(t / S.lift); c.position.y = lerp(p.y, 1.9, smooth(0, 1, u)); c.rotation.x += spin * .3 * dt; if (u < 1) return !g.over; const P = g.player; g.audio.swing(1); g.wave(c.position, Math.atan2(P.pos.x - c.position.x, P.pos.z - c.position.z), S.v, false, { dmg: S.dmg, turn: .9, turnFor: .35, y: c.position.y, pal: BLOOD, make: () => ({ set(q, yaw) { c.position.copy(q); c.position.y -= .5; c.rotation.y = yaw; c.rotation.x += spin / 60; }, end }) }); return false; } });
}
export const REAPER_ATTACKS = {
  claw: { ...Z.claw, range: [0, 4.4], w: [2, 2.6, 2.4] }, whip: { ...Z.whip, range: [2.4, 6.4], w: [1.6, 2.2, 2] }, mist: { ...Z.mist, range: [3, 30], w: [1.6, 1.6, 2.2] }, bloom: { ...Z.bloom, rings: [], range: [0, 3.6], w: [1, 1.4, 1.6] },
  rows: { hits: [], listen: 1, cues: [.55, 1.15, 1.75].map((t, i) => [t, (B, g) => { row(B, g); if (B.phase > 1 || B.phase && i === 2) for (const s of [-.5, .5]) row(B, g, s); }]), range: [3, 30], w: [2.6, 2.4, 2.2] },
  cage: { hits: [], listen: 1, cues: [[.42, cage]], range: [2.5, 30], w: [1.8, 2.2, 2.4] },
  chairs: { hits: [], cues: [.18, .55, 1.0].map(t => [t, serve]), range: [3.5, 30], w: [3, 2.2, .8] },
  choke: { ...Z.choke, w: [1.4, 1.8, 2] },
  feast: { hits: [], center: 1, cues: Array.from({ length: 9 }, (_, i) => [.95 + i * .52, (B, g) => { for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + i * .30 * (B.turn ||= Math.random() < .5 ? 1 : -1), d = yawDir(a); for (let q = 0; q < 8; q++) thorn(g, B.pos.clone().addScaledVector(d, 1.5 + q * 1.3), { r: .72, delay: .62 + q * .02, dmg: T().row.dmg, n: 1, h: 2, quiet: k + q > 0 }); } }]), range: [0, 30], w: [0, 0, 0] },
};

/** The lantern is out. He walks to the last sound, one board at a time, and strikes there. */
class Dark {
  constructor(task) {
    const g = this.g = task.g, B = this.B = g.boss, P = g.player; this.task = task; this.t = 0; this.tread = .9; this.ear = P.pos.clone(); this.walked = 0; this.lock = g.lock; g.lock = false; B.seize('scene'); B.vel.set(0, 0, 0); g.clearHazards(); const a = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); this.yaw = g.camYaw; let q = null; for (let i = 0; i < 14; i++) { const b = a + rand(-1.1, 1.1) * (1 + i * .15), p = P.pos.clone().add(V(Math.sin(b), 0, Math.cos(b)).multiplyScalar(6.4 - i * .1)); if (g.arena.inside(p, .8)) { q = p; break; } } B.pos.copy(q || g.arena.clampIn(P.pos.clone().multiplyScalar(-.6))); B.gone = true; B.inv = true; g.arena.on = 0; g.audio.noise(.06, .3, 2600, 700, { Q: 3, wet: .6 }); g.audio.tone(46, 41, 5, .22, 'sine', { a: .5, wet: .4 }); g.audio.music(-1); g.hud.call('A luz se apaga. Escute', '#b8c8f0'); this.spot = P.pos.clone();
  }
  /** a sound of the hero: he turns to it */
  heard(big) { const g = this.g, P = g.player; this.ear.copy(P.pos); g.fx.ring('#cfe0ff', P.pos, .2, big ? 3 : 1.7, .6, { w: .10, pow: big ? 2.4 : 1.8 }); g.audio.noise(.14, big ? .22 : .12, 520, 300, { Q: 6, wet: .4 }); }
  step(dt) {
    const g = this.g, B = this.B, P = g.player, D = T().dark, t = this.t += dt; B.vel.set(0, 0, 0); B.alt = 0;
    if (this.hit === undefined) { // on his way
      this.walked += Math.hypot(P.vel.x, P.vel.z) * dt; if (P.st !== 'move' && P.st !== 'parry') { if (!this.noisy) { this.noisy = 1; this.heard(1); } } else { this.noisy = 0; if (this.walked > D.creak) { this.walked = 0; this.heard(0); } }
      if (t > 1 && (this.tread -= dt) < 0) { this.tread = D.tread; const d = V(this.ear.x - B.pos.x, 0, this.ear.z - B.pos.z), L = d.length(); if (L < 1.75 || t > D.max) return this.rise(); B.pos.addScaledVector(d.normalize(), Math.min(D.stride, L - 1.5)); g.arena.clampIn(B.pos); const near = clamp(1.2 - L / 9, .35, 1); g.fx.ring(EYES, B.pos, .12, 1.25, .75, { w: .16, pow: 2.6 }); g.audio.tone(92, 66, .22, .34 * near, 'sine'); g.audio.noise(.24, .13 * near, 430, 210, { Q: 8, a: .04, wet: .4 }); }
      return;
    }
    this.hit += dt; const u = this.hit; if (u < D.tell) { if (Math.random() < dt * 60) { const h = B.rig.world('head').add(V(0, .06, 0)), s = V(Math.cos(B.yaw), 0, -Math.sin(B.yaw)).multiplyScalar(Math.random() < .5 ? .035 : -.035); g.fx.star(h.add(s).addScaledVector(yawDir(B.yaw), .16), EYES, .55, .08, 4); } return; }
    if (!this.done) { this.done = 1; const d = Math.hypot(P.pos.x - this.at.x, P.pos.z - this.at.z), pw = B.pos.clone().setY(1.3).addScaledVector(yawDir(B.yaw), 1.4); g.audio.swing(1); g.fx.arc(BLOOD, B.pos.clone().setY(1.25), B.yaw, .1, 3, .3); g.fx.splash(pw, 14, 8); let q = 'none'; if (d < D.r) q = P.receive({ kind: 'p', dmg: D.dmg, heavy: 1, fin: 1, boss: true, by: B, src: B.pos.clone() }); this.end(q === 'perfect' || q === 'guard' ? 'parry' : q === 'hit' ? 'hit' : 'miss'); }
  }
  /** two eyes open in front of the place he heard */
  rise() { const g = this.g, B = this.B, D = T().dark; this.hit = 0; this.at = this.ear.clone(); if (Math.hypot(this.at.x - B.pos.x, this.at.z - B.pos.z) < .3) B.pos.z += 1; B.yaw = Math.atan2(this.at.x - B.pos.x, this.at.z - B.pos.z); B.gone = false; B.set('scene', 'mist'); B.an.t = 1.02 - D.tell; g.audio.tell(0); g.fx.tell(B.pos.clone().setY(1.5).addScaledVector(yawDir(B.yaw), .5), '#ffd27a', D.tell, 1.2); g.fx.ring('#ffd27a', this.at, D.r, D.r, D.tell, { w: .06, pow: 1.4 }); }
  end(how) {
    const g = this.g, B = this.B; g.arena.on = 1; g.lock = this.lock; B.inv = false; B.gone = false; this.over = how; g.audio.noise(.18, .2, 700, 2600, { Q: 2, a: .1 }); g.audio.music(B.stage + 1); g.camYaw = Math.atan2(B.pos.x - g.player.pos.x, B.pos.z - g.player.pos.z); if (how === 'parry') { if (B.st === 'scene') { B.set('recoil', 'recoil'); } g.hud.call('Você o ouviu primeiro', '#ffd27a'); B.posture = Math.min(99, B.posture + 12); } else if (how === 'miss') { B.set('recoil', 'recoil'); B.vel.copy(yawDir(B.yaw)).multiplyScalar(3); B.posture = Math.min(99, B.posture + 18); g.hud.call('Ele golpeou o vazio', '#ffd27a'); } else B.recover(.5); this.task.nextDark();
  }
  cam() { const P = this.g.player, f = yawDir(this.yaw); return { pos: P.pos.clone().addScaledVector(f, -4.6).setY(4.4), look: P.pos.clone().addScaledVector(f, 1.9).setY(.4), fov: 62, kp: 5 }; }
}

export class LongTable {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.k = this.loud = 0; this.state = 'quiet'; this.label = 'Ruído'; this.t = this.et = 0; this.rip = 0; this.stage_ = true; this.done = {}; this.sc = this.beat = this.prompt = null; this.tries = 0; this.room = new Room(this); this.next_ = T().dark.first; const A = this.A = g.arena; A.eye = g.camPos; A.on = 0; A.k = 0; A.onCrash = p => { g.fx.puff(p.clone(), '#b09c90', 7, 1.3, 3.4, .5, .9); g.fx.chunks(p.clone(), 10, 7, '#6e4638'); g.audio.noise(.2, .4, 700, 180, { Q: .7 }); g.audio.boom(.25); g.shake(.08); }; }
  get staged() { return this.stage_ || !!this.sc || !!this.dk; } set staged(v) { this.stage_ = v; }
  get pace() { return this.dk ? T().dark.pace : 1; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  nextDark() { this.next_ = rand(...T().dark.every[this.B.phase]); }
  /** salt between him and the blood: it holds, and some of it is gone */
  ward(P) { const g = this.g, s = this.A.saltAt(P.pos); if (!s) return false; s.hp--; g.fx.ring(SALT, s.p, .3, 1.6, .4, { w: .3 }); g.fx.ring(SALT, P.pos.clone().setY(.9), .3, 1.6, .3, { up: true, face: P.toBoss(), w: .12 }); for (let i = 0; i < 4; i++) grains(g, s.p.clone().add(V(rand(-.7, .7), 0, rand(-.7, .7))), 10, 4); lights.flash(P.pos.clone().setY(.8), SALT, 7, .4, 1); g.audio.noise(.3, .3, 6800, 3400, { Q: 1.2, wet: .4 }); g.audio.tone(1240, 1180, .5, .12, 'triangle', { wet: .6 }); g.hud.hint(s.hp ? 'O sal aguenta' : 'Era o último deste sal', SALT, 1); return true; }
  /** the lantern wakes, and he is already sitting there */
  enter(dt) {
    const g = this.g, B = this.B, A = this.A, P = g.player, t = this.t += dt; this.once('set', 0, () => { P.pos.set(.2, 0, ROOM.z - 1.6); P.yaw = Math.PI; B.pos.copy(HEAD); B.yaw = 0; B.seize('scene', 'sit'); B.gone = false; g.audio.music(-1); g.hud.dark(false); g.cine = true; g.hud.cine(true); });
    this.once('l1', 1.1, () => { A.on = 1; g.audio.noise(.12, .2, 900, 2600, { Q: 2 }); }); this.once('l2', 1.3, () => { A.on = 0; }); this.once('l3', 1.6, () => { A.on = 1; g.audio.noise(.3, .2, 700, 2400, { Q: 2, a: .1 }); g.audio.bell(); });
    this.once('say', 2.6, () => g.hud.talk('Azazel', 'Dezoito cadeiras, e vocês me fizeram esperar.')); this.once('rise', 5.0, () => { B.set('scene', 'rise'); g.audio.noise(.5, .16, 300, 520, { Q: 6, wet: .4 }); }); this.once('push', 5.4, () => { const c = A.chairs[0]; A.toss(c, V(0, 0, HEAD.z - 1.5), c.rotation.clone(), .5, 0); }); this.once('say2', 5.5, () => g.hud.talk('Azazel', 'Eu já disse uma vez. Não temam o ceifador, cordeirinhos.')); if (t > 6.2 && t < 7.4) B.pos.x = lerp(0, -2.3, smooth(6.2, 7.4, t)); if (t > 6.2) B.yaw = turnTo(B.yaw, B.toPlayer(), 3 * dt);
    this.once('go', 8.4, () => { this.stage_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.set('idle'); B.an.stop(.3); B.wait = .8; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); });
    this.t9 = 0;
  }
  step(dt) {
    const g = this.g, B = this.B, P = g.player; if (this.sc) { this.sc.step(dt); return; } if (g.over) return; if (this.stage_) return this.enter(dt); this.room.step(dt); this.prompt = g.cine || this.dk ? null : this.room.prompt(P); if (!g.cine) this.hint(dt);
    const v = Math.hypot(P.vel.x, P.vel.z), noisy = P.st === 'choked' ? 0 : !['move', 'parry', 'hurt', 'fall'].includes(P.st) || v > (this.dk ? 9 : 1.1) && P.st === 'move'; this.loud = damp(this.loud, noisy ? 1 : 0, noisy ? 26 : 5.5, dt); this.k = this.loud; this.state = this.loud > .3 ? 'heard' : 'quiet';
    if (this.dk) { this.dk.step(dt); if (this.dk.over) this.dk = null; return; }
    const ear = B.st === 'attack' && B.atk?.listen; if (ear && !this.was) g.hud.hint('Ele está ouvindo. Fique parado', '#ffb0a8', 1); this.was = ear; if (ear && this.loud > .3 && (this.rip -= dt) < 0) { this.rip = .24; g.fx.ring('#ffb0a8', P.pos, .3, 2.6, .5, { w: .07, pow: 1.1 }); }
    const D = g.duel; if (!g.cine && (this.next_ -= dt) <= 0 && B.st === 'idle' && B.hittable && P.st === 'move' && !D.u && !D.c && !D.r && !D.p && !D.window) this.dk = new Dark(this);
  }
  /** the grab button next to something that can be used */
  grab(P) { return !this.sc && !this.dk && !this.stage_ && this.room.use(P); }
  /** what the room can do, once, when it matters */
  hint(dt) { this.t9 += dt; const g = this.g; this.once('h1', 4, () => g.hud.hint('A mesa está no caminho. Uma esquiva passa por cima', '#e8d8c0', 1), this.t9); this.once('h2', 11, () => g.hud.call('O sangue não atravessa o sal', SALT, 1), this.t9); this.once('h3', 18, () => g.hud.hint('Cadeiras e lâmpadas podem ser arremessadas. A mesa pode ser virada', '#e8d8c0', 1), this.t9); }
  hit() { }
  /** the last of his bar: he reaches for a throat */
  won() { const g = this.g, B = this.B; g.over = null; if (this.sc) return; g.duel.p?.end(); g.duel.p = null; g.cine = true; this.prompt = null; this.sc = new Severing(this); }
  get hush() { return !!this.sc; }
  over_scene() { this.sc = this.beat = this.prompt = null; this.g.cine = false; this.g.hud.cine(false); }
  frame() { return !!this.sc?.finished; }
  next() { return { boss: 'shade', arena: 'blaze', retry: 'Tentar de novo a partir da casa em chamas' }; }
  cam() {
    if (this.sc) return this.sc.cam(); if (this.dk) return this.dk.cam(); const t = this.t, B = this.B; if (t < 1.6) return { pos: V(.3, 1.7, 7.6), look: V(0, 1.15, -4), fov: 48, kp: 60 }; if (t < 5) return { pos: V(lerp(1.5, .7, smooth(1.6, 5, t)), 1.62, lerp(3.2, -.6, smooth(1.6, 5, t))), look: V(0, 1.25, HEAD.z), fov: 42, kp: 8 }; return { pos: V(.1, 1.85, -.9), look: B.pos.clone().setY(1.45), fov: 46, kp: 4 };
  }
  render(dt) { const f = this.g.post.fx, on = this.g.state === 'fight' || this.g.state === 'end'; f.dark = damp(f.dark, on && (this.dk && !this.dk.over || this.stage_ && this.A.on < .5) ? 1 : 0, 9, this.g.rdt); this.sc?.render?.(dt); }
  dispose() { this.sc?.end?.(); this.sc = null; this.dk = null; this.g.post && (this.g.post.fx.dark = 0); this.A.onCrash = null; this.B.gone = false; }
}

/** the forearm as a thing of its own, cut from his mesh once */
const CUT = ['foR', 'fwR', 'haR', ...BONES.filter(b => /^f\d\dR$/.test(b))], IDS = new Set(CUT.map(b => BI[b]));
function armMesh(B) {
  return B.armMesh ||= (() => {
    const G0 = B.fig.geo, I = G0.attributes.skinIndex, W = G0.attributes.skinWeight, on = i => { let w = 0; for (let q = 0; q < 4; q++) if (IDS.has(I.getComponent(i, q))) w += W.getComponent(i, q); return w > .5; }, ix = G0.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (on(ix[i]) && on(ix[i + 1]) && on(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    const g = new THREE.BufferGeometry(); for (const k in G0.attributes) if (!/^skin|Soft/.test(k)) g.setAttribute(k, G0.attributes[k]); g.setIndex(keep); const m = new THREE.Mesh(g, celChar({ ...B.fig.u, uSmear: { value: V() }, uSmearL: { value: V() }, uSmearR: { value: V() }, uAura: { value: new THREE.Color(0, 0, 0) }, uFlash: { value: 0 } }, THREE.DoubleSide, !!B.fig.u.uMap?.value)); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.layers.enable(2); B.g.scene.add(m); return m;
  })();
}
const NAMES = { mikhail: ['Vento', WIND], shinkai: ['Trovão', BOLT], kaiser: ['Fogo', FIRE] };
/** The team attack that ends it: he holds a hero by the throat, Thomas catches the string of blood and pulls the arm straight, then wind, thunder and fire. Two good ones out of three. */
export class Severing extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player; g.clearHazards(); g.duel.shut(); g.arena.setPhase(2); g.arena.on = 1; this.C = V(0, 0, -2.6); this.good = 0; this.phase = 'wait'; this.cast = {}; B.dead = false; B.inv = true; B.gone = false; B.alt = B.valt = 0; B.seize('scene', 'reach'); B.pos.copy(this.C); B.yaw = 0; B.vel.set(0, 0, 0); B.fig.u.uFace.value = 1; B.hp = B.maxHp * B.T.winAt;
    P.pending = null; P.alt = P.valt = 0; P.pos.copy(this.C).add(V(0, 0, 3.5)); P.yaw = Math.PI; P.vel.set(0, 0, 0); P.set('choked', 'choked'); P.fig.u.uFace.value = 2; this.ray = g.fx.ray({ ...BLOOD, a: '#a00a1c', b: '#30000c', hot: '#c02030' }); g.fx.puff(B.pos, '#2c0410', 9, 1.3, 3, .8); g.audio.vanish(); g.audio.splash(1.2); g.audio.music(-1); g.audio.bell(); g.shake(.5); g.slow(.3, .5); g.impact(.7, BLOOD.hot, P.chest()); this.who = P;
  }
  at(x, z) { return V(this.C.x + x, 0, this.C.z + z); }
  spot(id) { return { thomas: this.at(0, 3.5), mikhail: this.at(-3.1, 1.9), shinkai: this.at(3.2, 1.7), kaiser: this.at(-2.5, -.4), free: this.at(2.2, 4.4) }[id]; }
  /** where the arm is: between the elbow and the glove */
  arm() { return this.B.rig.world('foR').lerp(this.B.rig.world('haR'), .5); }
  show(id) {
    const { g } = this, P = g.player; if (this.cast[id]) return; const p = this.spot(id), pal = id === 'kaiser' ? FIRE : PAL[id]; let c; if (id === P.id) { c = P; P.toMove(); P.fig.ghost(P.pal.a, .4); } else if (id === 'kaiser') { c = new Actor(g, g.figs.kaiser, kaiserClips, KS, { freq: 1.8, stride: .37, lean: 14 }, FIRE); c.ember = g.ember ||= new Ember(g); c.ember.on(c.fig); } else { const mv = fightingAs(id).moves; c = new Actor(g, g.figs[id], playerClips(mv, id), stanceOf(id, mv), styleOf(id, mv), PAL[id]); }
    c.pos.copy(p); if (c === P) { P.vel.set(0, 0, 0); P.alt = 0; P.set('ult'); P.fig.u.uFace.value = 1; } const a = id === 'thomas' ? this.C : this.at(0, 1); c.yaw = Math.atan2(a.x - p.x, a.z - p.z); this.cast[id] = c; g.fx.ring(pal.a, p, .3, 3, .4, { w: .2 }); g.fx.puff(p, id === 'kaiser' ? '#ff9a4a' : '#efe9df', 6, .9, 2, .6); g.audio.vanish(); this.look = { who: id, t: this.t };
  }
  act(id, k, o) { const c = this.cast[id]; c.an.play(c.clips[k] || c.clips.heavy, o || {}); }
  step(dt) {
    const { g, B, task } = this, P = g.player, f = g.fx; this.t += dt; const t = this.t; if (!this.fin) B.pos.copy(this.C); B.yaw = 0; B.vel.set(0, 0, 0);
    if (this.ray) { const h = B.rig.world('haR'), c = this.phase === 'wait' ? P : this.cast.thomas, e = !c ? P.chest() : this.phase === 'wait' ? P.chest().add(V(0, .2, 0)) : c.rig.world('haL'); this.ray.set(h, e, .04 + .012 * Math.sin(t * 40), .85); if (Math.random() < dt * 24) f.splash(h.lerp(e, Math.random()), 1, 2); }
    if (this.phase === 'wait') { P.alt = damp(P.alt, 1.05, 6, dt); P.yaw = Math.PI; if (P.st !== 'choked') P.set('choked', 'choked'); this.once('say', .5, () => g.hud.talk('Azazel', 'Shh. Quietos.')); if (t > 1.7) { g.hud.talk(); task.prompt = 'ult|Chamar os outros'; for (const k of ['ult', 'heavy', 'light']) if (g.input.buffered(k, .15)) { g.input.flush(); task.prompt = null; this.begin(); break; } } return; }
    this.play(dt); if (this.fin) return this.after(t - this.fin, dt);
    if (this.fall) { P.alt = Math.max(0, P.alt - 6 * dt); if (!P.alt) this.fall = 0; } g.shake(dt * .7);
    const seg = (who, at, key, fn) => { const [name, pal] = NAMES[who]; this.once(who, at, () => { this.show(who); this.act(who, 'charge'); g.hud.phaseCard(who[0].toUpperCase() + who.slice(1), name); g.audio.noise(.9, .3, 200, 1200, { Q: 1, a: .6 }); }); this.once(who + 'b', at + .55, () => { g.input.flush(); this.now = { fn, who, pal }; task.beat = new Beat(key, TUNE.one.beat.team, who + this.tries_()); }); };
    seg('mikhail', 1.7, 'light', this.wind); seg('shinkai', 4.0, 'parry', this.thunder); seg('kaiser', 6.3, 'heavy', this.fire); this.once('late', 8.9, () => this.fail());
  }
  tries_() { return this.task.tries; }
  begin() {
    const { g, B } = this, P = g.player, f = g.fx; this.phase = 'show'; this.t = 0; this.did = {}; g.hud.talk(); g.hud.cutin('thomas', 'Segure-o'); g.audio.bell(); if (P.id === 'thomas') P.alt = 0; else { P.toMove(); P.pos.copy(this.spot('free')); P.yaw = Math.atan2(this.C.x - P.pos.x, this.C.z - P.pos.z); P.fig.u.uFace.value = 0; P.alt = 0; } this.show('thomas'); this.act('thomas', 'plant'); this.cast.thomas.an.t = .3; if (this.cast.thomas.an.clip) this.cast.thomas.an.rate = .25;
    B.set('scene', 'hauled'); f.crack(this.spot('thomas'), 2.4, 8, ACID.a); f.puff(this.spot('thomas'), '#58c22e', 8, 1, 3); g.audio.boom(.8); g.audio.splash(1); g.shake(.5); g.impact(.5, ACID.hot); g.hud.call('Thomas está com a linha', ACID.a);
  }
  beatDone(good) { const n = this.now; this.now = null; if (good) this.good++; this.act(n.who, 'awaken'); this.cast[n.who].an.t = .62; this.g.hud.call(good ? 'Perfeito' : 'Fraco', good ? n.pal.a : '#9a94a4', 1); this.g.input.rumble(good ? 1 : .3, .6, 240); this.look = null; n.fn.call(this, good ? 1 : .45); }
  strike(pal, k, bare) { const { g, B } = this, p = this.arm(); if (!bare) g.fx.burst(p, pal, .9 + 1.3 * k); g.fx.star(p, pal.a, 3.4 * k, .2, 3); lights.flash(p, pal.a, 18 * k, .6, 1.8); g.shake(.7 * k); g.impact(k * .8, pal.hot, p); g.audio.boom(.5 + .6 * k); g.combo.hit(260 * k); B.an.impulse(-200 * k, rand(-60, 60)); B.fig.flash(pal.hot, .7 * k, 7); g.arena.push = 1.5; }
  wind(k) { const f = this.g.fx, p = this.arm(); this.strike(WIND, k); for (let i = 0; i < 8; i++) f.arc(WIND, p.clone().add(V(0, rand(-.2, .2), 0)), i * .9, rand(-1.4, 1.4), .8 + i * .12, .5, i % 2 ? 1 : -1); for (let i = 0; i < 3; i++) f.ring(WIND.a, p, .2, 1.6 + i * .6, .4 + i * .1, { up: true, face: V(0, 0, 1), w: .14 }); this.g.audio.noise(1.2, .5 * k, 400, 2600, { Q: .8, a: .1, wet: .4 }); this.bound = k; }
  thunder(k) { const { g } = this, p = this.arm(); this.strike(BOLT, k); for (let i = 0; i < 9 * k; i++) g.fx.bolt(V(p.x + rand(-2, 2), ROOM.h - .1, p.z + rand(-2, 2)), p.clone().add(V(rand(-.2, .2), rand(-.1, .1), rand(-.4, .4))), i % 3 ? BOLT.a : '#ffffff', .12, .45, 1.1); g.audio.thunder(1); g.audio.zap(1.2); }
  fire(k) { const { g, B } = this, f = g.fx, p = this.arm(), c = this.cast.kaiser; c.pos.set(p.x + 1.05, 0, p.z); c.yaw = -Math.PI / 2; g.fx.puff(c.pos, '#ff8a5a', 5, .8, 2, .5); for (let i = 0; i < 7; i++) f.ring(FIRE.a, p.clone().add(V(.5 - i * .45, 0, 0)), .12, .5 + i * .16 * k, .24 + i * .03, { up: true, face: V(-1, 0, 0), w: .2 }); f.sparks(p, FIRE.hot, 24 * k, 12, { dir: V(-1.4, 0, 0), life: .6 }); this.strike(FIRE, k, this.good >= 2); f.sparks(p, FIRE.a, 50 * k, 14, { life: .8 }); g.audio.noise(1, .5 * k, 300, 900, { Q: .7 }); if (this.good >= 2) this.finale(); }
  finale() {
    const { g, B } = this, f = g.fx, p = B.rig.world('foR'), m = armMesh(B); this.fin = this.t; g.over = 'exit'; g.endT = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.ray?.end(); this.ray = null; B.maimed = true; B.set('scene', 'severed'); B.fig.u.uFace.value = 2; m.visible = true; this.rest = new THREE.Matrix4().makeTranslation(-B.rig.J.foR.x, -B.rig.J.foR.y, -B.rig.J.foR.z); const M = B.rig.bones[BI.foR].matrixWorld, s = V(), q = new THREE.Quaternion(), o = V(); M.decompose(o, q, s); this.lost = { p: o, q, s, v: V(-1.3, 5.6, 2.2), w: V(6, 2.4, -7), t: 0 };
    f.star(p, '#ffffff', 3.6, .10, 3); f.splash(p, 46, 9); f.ring(FIRE.a, p, .2, 5, .5, { up: true, face: V(1, 0, .2), w: .12 }); g.audio.break_(); g.audio.splash(1.4); g.audio.roar(); g.hitstop(.22); g.slow(.22, 1.3); g.impact(1, '#ffffff', p); g.shake(1); g.fov(10); for (const id of ['mikhail', 'shinkai']) if (this.cast[id]) this.act(id, 'win'); g.input.rumble(1, 1, 500);
  }
  after(t, dt) {
    const { g, B } = this, f = g.fx, A = g.arena, L = this.lost, once = (k, at, fn) => this.once('f' + k, this.fin + at, fn); if (L) { L.t += dt; if (L.p.y > .16 || L.v.y > 0) { L.v.y -= 13 * dt; L.p.addScaledVector(L.v, dt); A.clampIn(L.p, .5); L.q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(L.w.x * dt, L.w.y * dt, L.w.z * dt))); if (Math.random() < dt * 40) f.splash(L.p, 1, 2); } else if (!L.down) { L.down = L.t; L.p.y = .15; f.splash(L.p, 20, 6); g.audio.splash(.8); } if (L.down && L.t > L.down + .8) { const u = clamp((L.t - L.down - .8) / 1.2); L.k = 1 - u; if (Math.random() < dt * 50) f.puff(L.p, '#2c0410', 1, .6, .8, 1); if (u >= 1) { armMesh(B).visible = false; this.lost = null; } } }
    once('ease', 1.5, () => { if (g.player.st === 'ult') g.player.toMove(); }); once('talk', 2.7, () => g.hud.talk('Azazel', 'Fique com ela. Vocês vão precisar de uma mão aonde isso vai dar.')); once('back', 4.5, () => { const k = this.cast.kaiser; if (k) { k.pos.copy(this.spot('kaiser')); k.yaw = 1.2; } }); once('chain', 4.6, () => { A.drop(); g.audio.tone(900, 300, .2, .2, 'triangle', { wet: .4 }); }); once('crash', 5.25, () => { const q = V(0, .1, 0); g.audio.glass(.5); g.audio.noise(1.4, .5, 200, 900, { Q: .7, a: .1 }); g.audio.boom(.7); g.shake(.4); f.burst(q.clone().setY(.4), FIRE, 1.6); f.sparks(q, FIRE.a, 40, 9, { life: .9 }); this.lit = 1; g.hud.talk(); });
    if (this.lit) { A.fire = Math.min(1, A.fire + dt * .42); this.blaze(dt, t - 5.25); } once('hat', 6.1, () => B.set('scene', 'parting')); once('bye', 7.6, () => { B.leave(); f.splash(B.pos.clone().setY(1), 50, 9); }); once('card', 8.3, () => { g.hud.phaseCard('A lanterna caiu', 'A casa está em chamas'); for (const id in this.cast) if (this.cast[id] !== g.player) { f.puff(this.cast[id].pos.clone().setY(.9), id === 'kaiser' ? '#ff9a4a' : '#efe9df', 7, .9, 2, .6); this.cast[id].ember?.off(); this.cast[id].hide(); delete this.cast[id]; } }); once('dark', 10.6, () => g.hud.dark(true)); if (t > 11.6) this.finished = 1;
  }
  /** flames that run along the boards and up the walls */
  blaze(dt, t) { const f = this.g.fx, R = Math.min(11, 1 + t * 2.6), n = dt * (40 + 60 * this.g.arena.fire); for (let i = 0; i < n || Math.random() < n - i; i++) { if (i > n) break; const a = rand(TAU), r = R * Math.sqrt(rand(.15, 1)), edge = Math.random() < .5, p = V(Math.sin(a) * r, 0, Math.cos(a) * r * 1.3); if (edge && t > 1.6) { if (Math.random() < .6) p.x = (Math.random() < .5 ? -1 : 1) * (ROOM.x - .25); else p.z = -ROOM.z + .3; p.y = rand(0, 1.6); } else if (p.distanceTo(this.g.player.pos) < 1.5 || p.distanceTo(this.B.pos) < 1.2) continue; if (!this.g.arena.inside(p, .1)) continue; f.add.emit({ p, v: V(rand(-.3, .3), rand(1.6, 3.4), rand(-.3, .3)), life: rand(.4, .9), s: rand(.22, .55), s1: .04, c: Math.random() < .3 ? '#ffd070' : FIRE.a, pow: 1.5, t: 1, g: -1 }); } if (Math.random() < dt * 5) this.g.audio.noise(.08, .12, 2400, 700, { Q: 1 }); this.g.shake(dt * .3); }
  fail() { const { g, B, task } = this, P = g.player; this.ray?.end(); this.ray = null; g.audio.roar(); g.shake(.7); g.fx.splash(B.rig.world('chest'), 40, 9); g.hud.call('Ele se arranca e se solta. De novo!', '#ff8a90'); g.hud.talk(); this.leave(); B.inv = B.dead = false; B.hp = B.hpGhost = B.maxHp * T().back; B.fig.u.uFace.value = 0; P.alt = 0; if (P.st === 'ult' || P.st === 'choked') P.toMove(); P.inv = 1.5; task.tries++; task.over_scene(); task.nextDark(); B.recover(.8); g.audio.music(3); g.input.flush(); }
  leave() { for (const id in this.cast) if (this.cast[id] !== this.g.player) { this.cast[id].ember?.off(); this.cast[id].hide(); } this.cast = {}; }
  end() { this.ray?.end(); this.ray = null; this.leave(); this.B.maimed = false; if (this.B.armMesh) this.B.armMesh.visible = false; }
  render(dt) {
    for (const id in this.cast) { const c = this.cast[id]; if (c === this.g.player) continue; c.render(dt); c.ember?.step(dt); }
    const B = this.B; if (B.maimed) { const b = B.rig.bones, e = V().setFromMatrixPosition(b[BI.foR].matrixWorld), z = new THREE.Matrix4().makeScale(1e-3, 1e-3, 1e-3).setPosition(e); for (const i of IDS) b[i].matrixWorld.copy(z); B.fig.u.uSmearR.value.set(0, 0, 0); if (this.fin && this.t - this.fin < 7 && !B.gone && Math.random() < dt * 26) this.g.fx.splash(e, 1, 1.6); }
    const L = this.lost; if (L) { const m = armMesh(B), k = L.k ?? 1; m.matrix.compose(L.p, L.q, L.s.clone().multiplyScalar(Math.max(.01, k))).multiply(this.rest); m.matrixWorldNeedsUpdate = true; }
  }
  cam() {
    const { t, C, B } = this; if (this.phase === 'wait') return { pos: C.clone().add(V(4.1, 1.35, 2.0)), look: C.clone().add(V(0, 1.5, 1.75)), fov: 52, kp: t < .1 ? 60 : 6 };
    if (this.fin) { const u = t - this.fin; if (u < 1.3) return { pos: C.clone().add(V(-2.6, 1.5, 2.5)), look: C.clone().add(V(0, 1.45, .6)), fov: 50, kp: 9 }; if (u < 4.5) return { pos: B.pos.clone().add(V(-.9, 1.5, 2.5 - u * .1)), look: B.pos.clone().setY(1.4), fov: 42, kp: 5 }; if (u < 6.0) return { pos: V(-2.4, 1.7, 4.4), look: V(0, 1.1 + 2.4 * smooth(5.2, 4.6, u), -.6), fov: 52, kp: 7 }; if (u < 8.2) return { pos: B.pos.clone().add(V(1.3, 1.35, 2.5)), look: B.pos.clone().setY(1.35), fov: 48, kp: 9 }; return { pos: V(.6, 2.0, 8.6), look: V(0, 1.8, -5), fov: 60, kp: this.wide ? 3 : (this.wide = 1, 400) }; }
    const L = this.look, c = L && this.cast[L.who]; if (c && t - L.t < 1.05) { const d = V(C.x - c.pos.x, 0, C.z + 1 - c.pos.z).normalize(), s = V(d.z, 0, -d.x); return { pos: c.pos.clone().addScaledVector(d, 2.5).addScaledVector(s, 1.0).setY(1.15), look: c.pos.clone().setY(1.25), fov: 44, kp: t - L.t < .06 ? 70 : 9 }; }
    return { pos: C.clone().add(V(4.4 - t * .1, 2.0, 3.4)), look: C.clone().add(V(-.2, 1.3, 1.1)), fov: 52, kp: 9 };
  }
}
