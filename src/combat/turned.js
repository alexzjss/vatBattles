// The Beast in the Cell, second part: the hero who was waiting comes down the trapdoor sick, and turns. A green eye, an axe, a fist full of green.
// One entry of BOSSES per hero (sick_shinkai, sick_thomas, sick_mikhail), with a figure of its own so the real one stays free. TURNED_ATTACKS: same format as attacks.js. SICK is laid over Boss (own).
// Arrival: the scene that ends the first part (run by Cell, cell.js). Turned: the task of the second part and the end of the battle.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { Animator, clip } from '../anim/pose.js'; import { K, string } from '../anim/forms.js'; import { bossClips } from '../anim/bossClips.js'; import { HATCHET } from '../anim/weaponClips.js'; import { loadFighter, Fighter } from '../characters/fighter.js'; import { lights } from '../vfx/vfx.js';
const T = () => TUNE.turned, GREEN = '#7dff3a', PALE = '#eaffc8', SICK_ = '#3f7a1e';
export const ALLIES = ['thomas', 'shinkai', 'mikhail'];
/** who turns: the next one in line behind the hero; alone, Thomas, or Shinkai if the hero is Thomas */
export const allyOf = g => g.reserve[0] || ALLIES.find(id => id !== g.player.id && id !== g.setup.team[0]) || ALLIES.find(id => id !== g.player.id);

// ---- his way of fighting: the hatchet, as the sick swing it, and one bare hand ----
const lead = (z = .44) => ({ RF: [-.13, 0, z, -8, 0], LF: [.16, 0, z - .6, 40, 34] }), both = { two: 1, grip: -.10, Lp: [.8, -.6, -.1] }, away = { L: [.36, 1.06, -.04] };
const chop = { load: { two: 0, R: [-.30, 1.50, .06], w: [-.10, .72, -.68], hr: [2, -38, 0], s: [4, -20, 0], hd: [-10, 24, 0] }, hit: { two: 0, R: [-.10, 1.20, .64], w: [.08, .18, .97], hr: [10, 16, 0], s: [20, 14, 0], h: [0, .72, .20], ...lead(), ...away }, follow: { two: 0, R: [.16, .98, .48], w: [.52, -.30, .80], hr: [12, 32, 0], s: [24, 22, -3], ...away } };
const back = { load: { two: 0, R: [.18, 1.08, .28], w: [.84, .10, .34], hr: [8, 36, 0], s: [18, 26, 0], h: [0, .72, .08], ...away }, hit: { two: 0, R: [-.12, 1.26, .62], w: [.06, .16, .98], hr: [6, 0, 0], s: [10, -4, 0], h: [0, .76, .20], ...lead(.48) }, follow: { two: 0, R: [-.46, 1.32, .32], w: [-.76, .34, .42], hr: [4, -30, 0], s: [4, -24, 2] } };
const split = { load: { ...both, R: [-.06, 1.74, .02], w: [0, .34, -.94], hr: [-4, -6, 0], s: [-14, 0, 0], h: [0, .92, .02] }, hit: { ...both, R: [-.04, 1.20, .66], w: [0, .12, .99], hr: [16, 4, 0], s: [26, 2, 0], h: [0, .66, .26], ...lead(.54) }, follow: { ...both, R: [-.03, .82, .58], w: [0, -.34, .94], s: [34, 2, 0], hd: [-18, 0, 0], h: [0, .56, .28] } };
const hook = { load: { two: 0, R: [-.38, 1.44, .18], w: [-.52, .56, -.40], hr: [2, -34, 0], s: [6, -22, 0] }, hit: { two: 0, R: [-.02, 1.38, .66], w: [.44, .18, .86], hr: [8, 22, 0], s: [12, 20, 0], h: [0, .76, .24], L: [.16, 1.36, .50], fL: .1, ...lead(.52) }, follow: { two: 0, R: [-.26, 1.08, .20], w: [.26, .62, .74], hr: [12, -22, 0], s: [22, -16, 0], h: [0, .70, .02] } };
const punch = { load: { two: 0, L: [.40, 1.24, -.26], Lg: [0, .2, 1], Lp: [.8, -.3, -.6], fL: 1, R: [-.20, 1.10, .40], w: [.1, .5, .86], hr: [6, 40, 0], s: [14, 34, 0], hd: [-8, -30, 0], h: [0, .66, -.10] }, hit: { two: 0, L: [.02, 1.30, .86], Lg: [0, 0, 1], Lp: [.7, -.5, -.2], fL: 1, R: [-.42, 1.02, -.12], w: [-.3, -.2, -.9], hr: [4, -44, 0], s: [18, -34, 0], hd: [-6, 30, 0], h: [0, .68, .42], LF: [.13, 0, .70, 6, 0], RF: [-.18, 0, -.34, -46, 30] }, ease: 'snap' };
const slam = { load: { two: 0, L: [.16, 1.86, -.02], Lg: [0, 1, 0], fL: 1, R: [-.44, 1.00, .10], w: [-.3, -.2, -.9], s: [-16, -10, 0], h: [0, .92, 0] }, hit: { two: 0, L: [.06, .16, .52], Lg: [0, -1, .2], fL: 1, R: [-.52, .60, -.10], w: [-.5, -.1, -.85], s: [44, 0, 0], hd: [-22, 0, 0], h: [0, .40, .16], RF: [-.20, 0, -.28, -40, 40], LF: [.17, 0, .26, 10, 0] } };
const bent = { two: 0, h: [0, .62, -.02], s: [38, 0, 0], hd: [20, 0, 0], L: [.02, 1.00, .38], Lg: [-.3, .9, .1], fL: .7, R: [-.36, .70, .24], w: [-.2, -.6, .75] };
const down = { two: 0, h: [0, .34, 0], hr: [20, 0, 0], s: [30, 0, 0], hd: [34, 0, 0], R: [-.34, .42, .24], w: [-.2, -.97, .1], L: [.28, .46, .34], fL: .2, RF: [-.18, 0, .28, -10, 0], LF: [.18, 0, -.30, 20, 40] };
const c = (keys, o = {}) => clip(HATCHET, keys, { blend: .12, ...o });
const cough = c([K(0, {}), K(.35, bent), K(.55, { ...bent, s: [52, 0, 0], h: [0, .55, 0] }), K(.75, bent), K(1.05, { ...bent, s: [54, 4, 0], h: [0, .53, 0] }), K(1.3, bent), K(1.65, { ...bent, s: [50, -4, 0] }), K(2.0, bent), K(2.6, HATCHET)]);
export const turnedClips = {
  ...bossClips,
  chops: string(HATCHET, [[chop, .66, .50], [back, 1.10, .36], [split, 1.80, .58]], .8),
  hook: string(HATCHET, [[hook, .82, .62], [split, 1.55, .56]], .75),
  fist: string(HATCHET, [[punch, 1.28, 1.0]], .9),
  quake: string(HATCHET, [[slam, 1.22, .90]], 1),
  cough, intro: c([K(0, bent), K(.6, bent), K(1.1, { h: [0, .84, 0], s: [-6, 0, 0], hd: [-10, 0, 0], R: [-.34, 1.55, .16], w: [0, .9, .4] }), K(1.6, HATCHET)]),
  yield: c([K(0, {}), K(.7, down), K(9, down)]), die: c([K(0, {}), K(.7, down), K(9, down)]),
  rise: c([K(0, down), K(1.2, down), K(2.6, bent), K(9, bent)], { blend: .2 }),
};
export const TURNED_ATTACKS = {
  chops: { hits: [{ t: .66, kind: 'p', dmg: 10, hand: 'R', n: 'l1', s: { type: 'arc', r: 2.8, a: 70 } }, { t: 1.10, kind: 'p', dmg: 11, hand: 'R', n: 'l2', s: { type: 'arc', r: 2.8, a: 70 } }, { t: 1.80, kind: 'p', dmg: 17, hand: 'R', n: 'l4', fin: 1, heavy: 1, s: { type: 'arc', r: 3.0, a: 60 } }], moves: [[.30, .66, 1.6, 10], [.80, 1.10, 1.6, 8], [1.40, 1.80, 1.6, 10]], range: [0, 6], w: [3, 2.6] },
  hook: { hits: [{ t: .82, kind: 'p', dmg: 10, hand: 'R', n: 'l3', s: { type: 'arc', r: 2.9, a: 65 } }, { t: 1.55, kind: 'p', dmg: 17, hand: 'R', n: 'l4', fin: 1, heavy: 1, s: { type: 'arc', r: 3.0, a: 55 } }], moves: [[.45, .82, 1.5, 11], [1.20, 1.55, 1.5, 9]], range: [0, 7], w: [2.4, 2] },
  /* the green fist: it cannot be met, only left */
  fist: { hits: [{ t: 1.28, kind: 'r', dmg: 20, hand: 'L', n: 'fist', s: { type: 'arc', r: 3.0, a: 40 }, heavy: 1 }], moves: [[1.02, 1.28, 1.2, 22]], tellAt: .40, range: [2.5, 16], w: [2.6, 2.6], dash: 1 },
  quake: { hits: [{ t: 1.22, kind: 'r', dmg: 16, s: { type: 'circle', r: 2.7 }, heavy: 1 }], rings: [{ t: 1.24, v: 9, max: 9 }], tellAt: .35, range: [0, 5], w: [1, 2] },
  /* the sickness takes him: he is wide open */
  cough: { hits: [], range: [0, 30], w: [.9, 1.3] },
};

const _e = V();
export const SICK = {
  /** he goes to his knees and stays there */
  leave() { }, blink() { },
  swingFx(H) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), p = this.pos.clone().setY(1.25); if (H.s.type === 'circle') { f.crack(this.pos, 3.4, 7, this.pal.a); f.ring(this.pal.a, this.pos, .4, 3.6, .35, { w: .26 }); f.dustRing(this.pos, 2.8); f.chunks(this.pos, 18, 9, '#857a68'); g.audio.boom(1); g.shake(.4); return; }
    if (H.n === 'fist') { const q = p.clone().addScaledVector(d, 1.3); f.burst(q, this.pal, .9); f.ring(this.pal.a, q, .2, 2.0, .3, { up: true, face: d, w: .28 }); f.speedLines(q, d.clone().negate(), this.pal.a, 16); lights.flash(q, this.pal.a, 10, .3, 1.2); g.audio.boom(.6); g.audio.punch(); g.shake(.35); return; }
    const [tilt, flip] = { l1: [-.65, 1], l2: [.12, -1], l3: [1.05, -1], l4: [1.45, 1] }[H.n] || [0, 1]; f.arc(this.pal, p, this.yaw, tilt, H.heavy ? 2.5 : 2.1, .2, flip); g.audio.swing(H.heavy ? 1 : 0); g.audio.punch(); if (H.heavy) g.shake(.2);
  },
  /** coughing, every blow goes deeper */
  damage(d, post, o) { const w = this.st === 'attack' && this.aid === 'cough'; Object.getPrototypeOf(this).damage.call(this, w ? d * T().frail : d, w ? post * T().frail : post, o); },
  render(dt) {
    Object.getPrototypeOf(this).render.call(this, dt); const F = this.fig, g = this.g;
    if (!this.eyeM) { this.eyeM = new THREE.Mesh(new THREE.SphereGeometry(.013, 10, 8), new THREE.MeshBasicMaterial({ color: '#000' })); g.scene.add(this.eyeM); }
    const k = g.task?.eye ?? 1, on = F.group.visible && !this.gone && k > .01 && g.state !== 'select'; this.eyeM.visible = on; if (on) eyeGlow(g, F, this.eyeM, k, dt);
  },
};
/** the green left eye: a bead of light fixed to the head, and what it sheds */
export function eyeGlow(g, F, m, k, dt) {
  const J = F.rig.J.head; F.rig.carry('head', _e.set(J.x + .034, J.y + .066, J.z + .118), m.position); m.material.color.setRGB(.8 * k, 3.2 * k, .25 * k); m.scale.set(1.25, .8, .8);
  if (Math.random() < dt * 26 * k) g.fx.add.emit({ p: m.position.clone(), v: V(rand(-.15, .15), rand(.1, .5), rand(-.15, .15)), life: rand(.2, .45), s: .022, c: GREEN, pow: 2.4, g: -.6 });
}

export const turnedFigure = hero => async () => { const f = new Fighter(await loadFighter(hero)); f.group.visible = false; f.arm('hatchet'); return f; };

/** the Beast stays in its corner, watching: the first part's figure, posed without its boss */
export const CORNER = V(-4.6, 0, -4.4);
export class Watcher {
  constructor(g, st = 'yield') { this.g = g; this.F = g.figs.cell; this.stub = { fig: this.F, g, st, t: 9, at: 0, vel: V(), aid: null, step_() { } }; }
  render(dt) {
    const F = this.F; if (!F) return; F.boss = this.stub; F.group.visible = this.g.state !== 'select'; F.rig.pos.copy(CORNER); F.rig.yaw = .75; F.lift = 0; F.update(dt);
    if (dt > 0 && this.stub.st === 'yield' && Math.random() < dt * 5) this.g.fx.add.emit({ p: F.at('head').add(V(rand(-.2, .2), -.1, rand(-.2, .2))), v: V(0, -.2, 0), life: .6, s: .03, c: '#fff1a8', pow: 2, g: 7 });
  }
  hide() { if (this.F && this.g.bossId !== 'cell') this.F.group.visible = false; }
}

/** the end of the first part: the beast drags itself away, and someone comes down the ladder. frame() is Cell's from there on */
export class Arrival {
  constructor(g) { this.g = g; this.id = allyOf(g); this.boss = 'sick_' + this.id; this.t = 0; this.done = {}; this.fig = g.figs[this.boss]; this.an = new Animator(HATCHET, { freq: 1.6, stride: .36, lean: 10 }); this.pos = V(0, 6.6, .2); this.yaw = 0; this.eye = 0; g.scene.add(this.fig.group); this.fig.group.visible = false; this.fig.steel(false); }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.t += dt, f = g.fx, me = HEROES[P.id].name, him = HEROES[this.id].name, F = this.fig;
    this.once('calm', .1, () => { this.from = B.pos.clone(); this.p0 = P.pos.clone(); P.toMove(); P.alt = 0; P.vel.set(0, 0, 0); }); B.vel.set(0, 0, 0); if (this.from) { B.pos.lerpVectors(this.from, CORNER, smooth(.8, 2.8, t)); B.yaw = turnTo(B.yaw, .75, 3 * dt); }
    if (this.p0) { P.pos.lerpVectors(this.p0, V(1.5, 0, 2.6), smooth(.2, 2.2, t)); P.vel.set(0, 0, 0); P.yaw = turnTo(P.yaw, t < 3 ? Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z) : Math.atan2(this.pos.x - P.pos.x, this.pos.z - P.pos.z), 5 * dt); }
    this.once('quiet', 1.2, () => g.hud.talk(me, 'It stopped fighting. It is only crying now.')); this.once('hush', 3.2, () => { g.hud.talk(); g.audio.noise(.8, .3, 180, 600, { Q: 7, a: .1 }); });
    this.once('drop', 3.3, () => { F.group.visible = true; for (const c of F.cloths) c.ready = false; }); if (t > 3.3) { const u = clamp((t - 3.3) / .7); this.pos.y = 6.6 * (1 - u * u); }
    this.once('land', 4.0, () => { this.an.play(cough); f.dustRing(this.pos, 2); f.puff(this.pos, '#aaa08c', 8, 1, 3, .4); g.audio.boom(.7); g.shake(.35); });
    this.once('hail', 4.4, () => g.hud.talk(me, `${him}? You made it down.`)); this.once('sick', 6.0, () => { g.hud.talk(him, 'Stay... away from me.'); this.an.play(cough); for (let i = 0; i < 3; i++) g.audio.noise(.14, .3, 900, 300, { Q: 2, at: i * .3 }); });
    this.once('lit', 7.9, () => { g.hud.talk(); this.an.play(turnedClips.intro); this.lit = 1; g.audio.heartbeat(); g.audio.tone(70, 210, 1.2, .3, 'sawtooth', { a: .2, wet: .6 }); const p = F.rig.world('head'); f.star(p, GREEN, 2.2, .2, 3); lights.flash(p, GREEN, 12, .9, 1.4); f.ring(GREEN, this.pos, .4, 4.2, .6, { w: .2 }); g.shake(.4); });
    this.once('axe', 8.9, () => { F.steel(true); const p = F.rig.world('haR'); f.sparks(p, GREEN, 30, 8); g.audio.zap(.7); g.hud.talk(me, `${him}!`); }); this.once('out', 10.2, () => g.hud.talk());
    this.eye = this.lit ? Math.min(1, this.eye + dt * 3) : 0; this.yaw = turnTo(this.yaw, Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z), 4 * dt);
    return t > 10.4;
  }
  render(dt) {
    const F = this.fig; if (!F.group.visible) return; F.rig.pos.copy(this.pos); F.rig.yaw = this.yaw; const pose = this.an.update(dt, 0, 0, 4.2); F.rdt = this.g.rdt; F.update(dt, pose);
    this.m ||= new THREE.Mesh(new THREE.SphereGeometry(.013, 10, 8), new THREE.MeshBasicMaterial({ color: '#000' })); if (!this.m.parent) this.g.scene.add(this.m); this.m.visible = this.eye > .01; if (this.m.visible) eyeGlow(this.g, F, this.m, this.eye, dt);
  }
  dispose() { if (this.m) this.m.visible = false; if (this.g.bossId !== this.boss) this.fig.group.visible = false; }
  cam() {
    const t = this.t, B = this.g.boss; if (t < 3.1) return { pos: V(3.4, 1.9, 3.8), look: B.pos.clone().setY(1.0), fov: 50, kp: 3 };
    if (t < 4.3) return { pos: V(2.2, 1.1, 4.2), look: V(0, Math.max(1.0, this.pos.y * .7 + .6), 0), fov: 50, kp: 9 };
    if (t < 7.6) return { pos: V(-1.3, 1.5, 3.3), look: V(.2, 1.15, .1), fov: 44, kp: 4 };
    const d = yawDir(this.yaw), s = V(d.z, 0, -d.x); return { pos: this.pos.clone().addScaledVector(d, lerp(1.15, 1.7, smooth(8.8, 10, t))).addScaledVector(s, .35).setY(1.55), look: this.pos.clone().setY(1.48), fov: 40, kp: t < 7.75 ? 60 : 4 };
  }
}

export class Turned {
  constructor(g, leg) {
    this.g = g; this.id = g.boss.C.hero; this.t = this.et = 0; this.done = {}; this.entering_ = true; this.eye = 1; this.out = 0; this.watch = new Watcher(g);
    if (g.setup.team.includes(this.id) && this.id !== g.player.id && !g.down.includes(this.id)) g.down.push(this.id); /* he is on the other side now: no calling him, no tagging in */
    g.boss.fig.steel(true); g.arena.collar = null;
  }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  get idle() { return true; } get staged() { return this.entering_ || this.g.over === 'exit'; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over) return; this.t += dt;
    if (this.entering_) {
      this.once('set', 0, () => { P.pos.set(.6, 0, 3.6); P.yaw = Math.PI; B.seize('scene', 'intro'); B.pos.set(0, 0, -1.6); B.yaw = 0; g.cine = true; g.hud.cine(true); });
      this.once('go', 1.6, () => { this.entering_ = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .7; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }); return;
    }
    // the green that comes off him, and the fist filling with it
    const fist = B.st === 'attack' && B.aid === 'fist' && B.at < 1.28; if (Math.random() < dt * (fist ? 70 : 7)) g.fx.add.emit({ p: B.rig.world(fist ? 'haL' : ['chest', 'head', 'shL', 'shR', 'hips'][Math.floor(rand(5))]).add(V(rand(-.15, .15), rand(-.1, .2), rand(-.15, .15))), v: V(rand(-.3, .3), rand(.4, 1.5), rand(-.3, .3)), life: rand(.3, .8), s: fist ? rand(.06, .13) : rand(.03, .07), c: Math.random() < .2 ? PALE : GREEN, pow: 2, g: -1, d: .4 });
    if (fist && (this.hum = (this.hum || 0) - dt) < 0) { this.hum = .2; g.audio.tone(90 + B.at * 260, 130 + B.at * 300, .22, .14, 'sawtooth', { a: .05, wet: .4 }); g.fx.ring(GREEN, B.rig.world('haL'), .9, .05, .24, { up: true, face: yawDir(B.yaw), w: .14 }); }
    if (B.st === 'attack' && B.aid === 'cough') { if ((this.hk = (this.hk ?? .4) - dt) < 0) { this.hk = .48; g.audio.noise(.14, .3, 900, 300, { Q: 2 }); g.fx.puff(B.rig.world('head'), SICK_, 2, .25, .8, .2); } if (!this.told) { this.told = 1; g.hud.call('The sickness takes him', PALE, 1); } }
  }
  hit() { }
  /** he is beaten, not killed: the green goes out of him */
  won() { const g = this.g; if (g.over) return; this.et = 0; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.et += dt, f = g.fx, once = (k, at, fn) => this.once(k, at, fn, t), me = HEROES[P.id].name, him = HEROES[this.id].name; B.vel.set(0, 0, 0); P.vel.set(0, 0, 0);
    once('calm', .1, () => P.toMove()); P.yaw = turnTo(P.yaw, Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z), 4 * dt);
    this.eye = 1 - smooth(2.0, 3.6, t); if (t > 1.6 && t < 3.8 && Math.random() < dt * 40) f.add.emit({ p: B.rig.world('chest'), v: V(rand(-1, 1), rand(.8, 2.4), rand(-1, 1)), life: rand(.6, 1.4), s: rand(.04, .09), c: GREEN, pow: 1.8, g: -1, d: .5 });
    once('leaves', 1.8, () => { g.audio.vanish(); f.ring(GREEN, B.pos, 2.4, .3, .9, { w: .14 }); }); once('gone', 3.7, () => { B.fig.u.uFace.value = 0; g.audio.bell(); });
    once('wake', 4.0, () => { B.set('scene', 'rise'); g.hud.talk(him, 'My head... was that me?'); }); once('beast', 6.4, () => { this.watch.stub.st = 'calm'; g.hud.talk(); }); once('quiet', 7.6, () => g.hud.talk(me, 'Listen. It stopped crying.'));
    once('dark', 9.8, () => { g.hud.talk(); g.hud.dark(true); }); return t > 11;
  }
  next() { return null; }
  card() { return { title: 'It stops crying', line: `${HEROES[this.id].name} is himself again, and nothing is left to weep in the cell.`, rows: [['Health left', Math.ceil(this.g.player.hp)]], rank: 1 }; }
  render(dt) { this.watch.render(dt); }
  dispose() { this.watch.hide(); const B = this.g.bossObj['sick_' + this.id]; if (B?.eyeM) B.eyeM.visible = false; }
  cam() {
    const g = this.g, B = g.boss, P = g.player; if (g.over === 'exit') { const t = this.et, d = yawDir(B.yaw), s = V(d.z, 0, -d.x);
      if (t < 6.3) return { pos: B.pos.clone().addScaledVector(d, lerp(2.6, 1.7, smooth(0, 6, t))).addScaledVector(s, .9).setY(1.25), look: B.pos.clone().setY(.95), fov: 46, kp: 3 };
      return { pos: V(.4, 2.0, 2.2), look: CORNER.clone().setY(1.0), fov: 50, kp: 2.2 }; }
    const d = yawDir(B.yaw), s = V(d.z, 0, -d.x); return { pos: B.pos.clone().addScaledVector(d, lerp(1.6, 2.6, smooth(0, 1.6, this.t))).addScaledVector(s, .7).setY(1.45), look: B.pos.clone().setY(1.35), fov: 44, kp: this.t < .1 ? 200 : 5 };
  }
}
