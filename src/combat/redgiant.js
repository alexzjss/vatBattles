// The Red Giant (chapter `giant`): the fight in the coliseum, laid into BOSSES by bosses.js. The way there is roads/redway.js with redroad.js. The chapter gets this foe in campaign.js once the battle is whole.
// His armour has no weak place: the last piece of his life does not come off. There, breaking his stance puts him on one knee long enough to reach the lance that stands at the edge of the sand. Thrown at his face it ends him,
// and takes the element of whoever threw it (Stand, the task of the battle).
// REDGIANT_ATTACKS: same format as attacks.js. Gold can be parried, red circles and the rings that run over the sand can only be dodged. GIANT: what he does differently from Boss.
import * as THREE from 'three'; import { V, clamp, lerp, damp, rand, smooth, yawDir, turnTo } from '../core/math.js'; import { redgiantClips, RG, AIM_END, heave } from '../anim/redgiantClips.js'; import { STANCES } from '../anim/playerClips.js'; import { HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { MINDS } from './mind.js'; import { burn } from '../world/lance.js'; import { TUNE } from './tuning.js';
PAL.redgiant = { a: '#ff5a2a', b: '#6a0a10', hot: '#ffe6b0', style: 3 };
MINDS.redgiant = { keep: [5.8, 10.5], pace: 3.1, riposte: ['stomp', 'sweep'], slips: 0, charge: ['charge', 'rend', 'leap'], whiff: ['sweep', 'cleave', 'stomp'], cast: ['charge', 'rend'], far: ['rend', 'leap', 'charge'], wind: ['stomp', 'quake'], corner: ['sweep'], wary: ['quake', 'stomp', 'leap'], kill: ['cleave', 'combo'], follow: { sweep: ['stomp', 'cleave'], cleave: ['sweep'], stomp: ['sweep', 'rend'], charge: ['sweep'], leap: ['sweep', 'cleave'], rend: ['charge', 'leap'] }, link: .3 };
const arc = (r, a) => ({ type: 'arc', r, a }), cut = (t, n, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(9, 100), ...o }), fin = { fin: 1, heavy: 1 };
const near = (a, stop = 6.2, v = 10) => a.map(([x, y]) => [x, y, stop, v]);
export const REDGIANT_ATTACKS = {
  sweep: { hits: [cut(1.15, 'dou', 16), cut(2.10, 'gyaku', 20, fin)], moves: near([[.45, 1.1], [1.55, 2.05]]), range: [0, 12.5], w: [3, 2] },
  combo: { hits: [cut(1.0, 'dou', 13), cut(1.75, 'gyaku', 13), cut(2.85, 'kiri', 26, { ...fin, s: arc(10, 45) })], moves: near([[.35, .95], [1.25, 1.7], [2.3, 2.8]]), range: [0, 12.5], w: [.6, 2.6] },
  cleave: { hits: [cut(1.40, 'kiri', 28, { ...fin, s: arc(10.2, 36) })], moves: near([[.6, 1.3]], 7.5), range: [4, 15], w: [2.4, 2], quakes: 1 },
  stomp: { hits: [{ t: .98, kind: 'r', dmg: 22, s: { type: 'circle', r: 6.6 }, heavy: 1, foot: 1 }], rings: [{ t: 1.0, v: 13, max: 23 }], range: [0, 7.5], w: [2.2, 2], tellAt: .25 },
  quake: { hits: [{ t: 1.05, kind: 'r', dmg: 18, s: { type: 'circle', r: 5.8 }, heavy: 1 }], rings: [{ t: 1.07, v: 12, max: 23 }, { t: 1.60, v: 12, max: 23 }, { t: 2.14, v: 12, max: 23 }], range: [0, 30], w: [.8, 1.8], tellAt: .3 },
  leap: { hits: [{ t: 1.72, kind: 'r', dmg: 26, s: { type: 'circle', r: 7 }, heavy: 1 }], leap: [.62, 1.72], rings: [{ t: 1.74, v: 13, max: 25 }, { t: 2.25, v: 13, max: 25, p3: 1 }], range: [7.5, 40], w: [2.6, 2.6], tellAt: .55 },
  rend: { hits: [], proj: [{ t: 1.14, n: 'kiri', big: 1, hand: 'R' }], range: [8.5, 40], w: [2.2, 1.8], v: 15 },
  charge: { hits: [cut(1.20, 'a5', 24, { ...fin, s: arc(10.5, 24) })], moves: [[.9, 1.2, 7.5, 34]], range: [10, 40], w: [2.4, 2.2], dash: 1 },
};
const up = o => Object.getPrototypeOf(o);
export const GIANT = {
  /** the two coals in the helm trail fire, his feet leave embers, and he roars as he gets up */
  render(dt) {
    up(this).render.call(this, dt); const g = this.g, f = g.fx; if (dt <= 0 || this.gone || this.dead) return;
    const h = this.rig.world('head'), d = yawDir(this.yaw), side = V(d.z, 0, -d.x), hard = this.st === 'attack' || this.stage > 0;
    if (Math.random() < dt * (hard ? 60 : 28)) for (const s of [-1, 1]) f.add.emit({ p: h.clone().addScaledVector(d, .70).addScaledVector(side, s * .22).add(V(0, .53, 0)), v: V(-d.x * .5, rand(.3, .9), -d.z * .5), life: rand(.2, .42), s: rand(.09, .15), s1: .01, c: Math.random() < .4 ? '#ffd060' : '#ff4a12', pow: 2.6 });
    if (Math.random() < dt * (this.stage ? 26 : 9)) { const a = rand(6.28); f.add.emit({ p: this.pos.clone().add(V(Math.sin(a) * rand(.8, 2.6), rand(.1, .6), Math.cos(a) * rand(.8, 2.6))), v: V(0, rand(1.2, 3.2), 0), life: rand(.6, 1.3), s: rand(.05, .1), s1: .01, c: '#ff5a1a', pow: 2 }); }
    if (this.st !== 'intro') this.roared = 0; else if (!this.roared && this.t > 2.7) { this.roared = 1; g.audio.roar(); g.audio.boom(1.6); g.shake(.8); f.ring('#ff5a2a', this.pos, 1, 14, .7, { w: .18 }); f.dustRing(this.pos, 8); f.chunks(this.pos, 30, 12, '#8a3a30'); lights.flash(h, '#ff5a1a', 26, .9, 2.4); }
  },
  /** his leap goes three times as high as a man's, and every footfall is heard */
  step(dt) {
    up(this).step.call(this, dt); const g = this.g; if (this.st === 'attack' && this.atk?.leap) this.airY *= 2.6;
    if (this.st === 'idle' && Math.hypot(this.vel.x, this.vel.z) > .6 && g.state === 'fight') { const s = Math.sign(Math.sin(this.an.phase)); if (s !== this.step_) { this.step_ = s; g.shake(.24); g.audio.tone(46, 22, .36, .6); g.audio.noise(.2, .2, 260, 70, { Q: .7 }); g.input.rumble(.3, .15, 70); const q = this.rig.world(s > 0 ? 'ftR' : 'ftL').setY(.1); g.fx.puff(q, '#c8705a', 7, 2, 3.4, .35, .8); g.fx.dustRing(q, 1.8); } }
  },
  /** his cuts are as wide as his sword is long; a thrust leaves rings along its line. A vertical cut splits the sand */
  slashFx(h, d) {
    const g = this.g, f = g.fx, c = this.pos.clone().setY(2.5), [tilt, flip] = { dou: [.05, 1], gyaku: [-.12, -1], kiri: [1.5, 1] }[h.n] || [0, 1], R = h.s?.r || 7.5; g.audio.swing(1); g.audio.noise(.5, .35, 180, 60, { Q: .7 });
    if (h.n === 'a5') { for (let i = 0; i < 5; i++) f.ring(this.pal.a, c.clone().addScaledVector(d, 2 + i * 1.2), .2, 1.9 - i * .22, .22 + i * .04, { up: true, face: d, w: .2 }); f.speedLines(c.clone().addScaledVector(d, 4), d.clone().multiplyScalar(-1), this.pal.a, 24); g.shake(.35); return; }
    f.arc(this.pal, c, this.yaw, tilt, R, .34, flip); f.arc({ ...this.pal, style: 2 }, c, this.yaw, tilt, R * .82, .24, flip); const q = c.clone().addScaledVector(d, R * .7).setY(.3); f.puff(q, '#c8705a', 8, 2, 6, .4, .7); lights.flash(q, this.pal.a, 14, .3, 1.4); g.shake(.3);
    if (h.n === 'kiri') { f.crack(this.pos.clone().addScaledVector(d, 4.5), 3.4, 5, this.pal.a); f.chunks(this.pos.clone().addScaledVector(d, 4.5), 16, 10, '#8a3a30'); f.dustRing(this.pos.clone().addScaledVector(d, 4.5), 4); g.audio.boom(1); g.shake(.6); g.input.rumble(.8, .4, 200); }
  },
  /** the bar would end here: it does not */
  lastHold(end) { this.hp = end + 1; this.hpGhost = Math.max(this.hpGhost, this.hp); return true; },
};
const once = (o, k, at, t, fn) => { if (t >= at && !o[k]) { o[k] = 1; fn(); } };
/** the lance in his hand: its size, and how far from the butt he grips it */
const SIZE = .55, GRIP = 2.9 * SIZE, UP = V(0, 1, 0), GONE = { Lightning: 'lightning', Corrosion: 'acid', Wind: 'wind' };
export class Stand {
  constructor(g) { this.g = g; this.floored = false; this.aim = null; this.fly = null; this.held = null; this.fire = 0; this.et = 0; this.done = {}; const A = g.arena; if (A.lance) { A.lance.visible = true; A.mark.visible = false; } }
  get floor() { const B = this.g.boss; return B.T.winAt * B.maxHp; }
  /** no second bar under his health */
  get idle() { return !this.hush; }
  get hush() { return this.g.over === 'exit'; }
  /** the close shots made for a man would sit inside him: execution and ultimate are filmed from further out */
  get staged() { const g = this.g; return g.over === 'exit' || !!this.aim || !!this.fly || !!g.execCam || !!g.duel.u && g.duel.u.t >= 0; }
  get chance() { const B = this.g.boss; return this.floored && !this.aim && !this.fly && B.st === 'broken'; }
  reaches() { const A = this.g.arena, p = this.g.player.pos; return A.foot && Math.hypot(p.x - A.foot.x, p.z - A.foot.z) < 2.8; }
  get prompt() { if (this.g.over) return ''; if (this.aim) return this.aim.t > this.aim.pull ? 'light|Throw it at his face' : ''; return this.chance && this.reaches() ? 'grab|Take the lance' : ''; }
  /** an execution is for before: at the end there is nothing left to cut */
  exec() { return this.floored; }
  hit() { } won() { }
  step(dt) {
    const g = this.g, B = g.boss, A = g.arena;
    if (g.over) { if (g.over !== 'exit') this.release(); return; }
    if (!this.placed) { this.placed = 1; B.pos.set(0, 0, -10); g.player.pos.set(0, 0, 8); }
    if (this.aim) return this.aiming(dt); if (this.fly) return this.flying(dt); this.burning(dt);
    if (!this.floored && B.hp <= this.floor + 2 && !['phase', 'exec', 'execDown'].includes(B.st)) { this.floored = true; B.T.brokenFor = 9; B.T.postureDecay = 1; B.clearHaz(); g.clearHazards(); B.breakGuard(); g.audio.bell(); g.hud.phaseCard('Nothing gets through the armour', 'The Lance'); }
    if (!this.floored) return; if (this.was && !this.chance) { B.posture = 0; this.was = false; g.hud.call('He is up again. Break his stance', '#ff9b8a', 1); } /* too slow: it has to be earned again */
    if (B.posture >= 99 && !['broken', 'exec', 'execDown', 'phase'].includes(B.st)) B.breakGuard();
    const on = this.chance; if (A.mark) A.mark.visible = on; if (on) { B.execReady = false; if (!this.was) g.hud.call('The lance! Run', '#ffb070', 1); } this.was = on;
  }
  /** the grab button, asked before the hero makes a grab of his own */
  grab() { if (this.g.over || !this.chance || !this.reaches()) return false; this.take(); return true; }
  burning(dt) { const g = this.g, A = g.arena; if (!A.lanceAt || !A.lance.visible) return; if ((this.fire -= dt) <= 0) { this.fire = .04; burn(g.fx, A.lanceAt, this.chance ? 5 : 2, this.chance ? 2.4 : 1.6); if (Math.random() < .12) lights.flash(A.lanceAt(.86), '#ff7a1e', 8, .35, 1.2); } }
  /** where his face is now */
  face() { const B = this.g.boss, p = B.rig.world('head'), f = yawDir(B.yaw); return p.add(V(f.x * .66, .54, f.z * .66)); }
  /** a point on the lance in the hand, 0 butt to 1 point */
  tip(k) { return this.held.position.clone().addScaledVector(UP.clone().applyQuaternion(this.held.quaternion), 7 * SIZE * k); }
  point(from, dir, grip = GRIP) { const h = this.held; h.quaternion.setFromUnitVectors(UP, dir); h.position.copy(from).addScaledVector(dir, -grip); }

  // ---- the throw ----
  /** out of the stone and into his hand; then he takes his ground and aims, while the giant gets up */
  take() {
    const g = this.g, B = g.boss, P = g.player, A = g.arena; g.cine = true; g.clearHazards(); g.duel.shut(); g.input.flush(); A.lance.visible = false; A.mark.visible = false; this.was = false;
    const d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z); if (d.lengthSq() < 1) d.set(0, 0, 1); d.normalize(); const at = B.pos.clone().addScaledVector(d, 13.5); if (Math.hypot(at.x, at.z) > g.arenaR - 1.5) at.setLength(g.arenaR - 1.5);
    this.aim = { t: 0, pull: 1.5, from: P.pos.clone(), at, x: 3.2 * (Math.random() < .5 ? -1 : 1), y: -2.1, sway: g.diff.dmg > 1 ? 1.3 : g.diff.dmg < 1 ? .6 : 1, near: g.diff.dmg > 1 ? .8 : g.diff.dmg < 1 ? 1.3 : 1.05, on: false, warned: false };
    P.st = 'haul'; P.t = 0; P.pending = null; P.vel.set(0, 0, 0); P.alt = 0; P.inv = 99; P.combo = 0; P.trail?.clear(); this.clips = heave(STANCES[P.mv]); P.an.play(this.clips.hold); P.fig.steel(false); this.held = A.carry(); this.held.scale.setScalar(SIZE); g.scene.add(this.held); B.seize('scene', 'rise'); B.an.rate = 1; B.inv = true; B.vel.set(0, 0, 0);
    g.audio.boom(1.2); g.audio.bell(); g.impact(1, '#ffd060', P.chest()); g.shake(.7); g.fx.burst(P.chest(), { a: '#ff7a1e', b: '#8a1a04', hot: '#fff0c0', style: 1 }, 2); g.hud.phaseCard('Of the Abyss Impaler', 'The Lance');
    const R = this.sight = new THREE.Group(), mat = this.sm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false }); R.add(new THREE.Mesh(new THREE.RingGeometry(.52, .62, 40), mat), new THREE.Mesh(new THREE.CircleGeometry(.09, 16), mat)); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.09, .42), mat); t.position.set(Math.sin(i * Math.PI / 2) * .84, Math.cos(i * Math.PI / 2) * .84, 0); t.rotation.z = -i * Math.PI / 2; R.add(t); } R.traverse(o => { o.renderOrder = 30; }); R.visible = false; g.scene.add(R);
  }
  aiming(dt) {
    const g = this.g, B = g.boss, P = g.player, I = g.input, q = this.aim, t = q.t += dt, f = g.fx; P.st = 'haul'; P.vel.set(0, 0, 0); P.inv = 9; B.vel.set(0, 0, 0); B.inv = true; B.posture = 0; if (B.st !== 'scene') B.seize('scene', 'rise');
    P.pos.lerpVectors(q.from, q.at, smooth(.6, q.pull, t)); B.yaw = turnTo(B.yaw, B.toPlayer(), 3 * dt); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z);
    // his element runs into the iron
    if ((this.fire -= dt) <= 0) { this.fire = .035; burn(f, k => this.tip(k), 3, 1.0); if (Math.random() < .5) { const a = P.chest(), b = this.tip(.3 + Math.random() * .6); f.bolt(a, b, P.pal.a, .025, .1, .25); } }
    if (t < q.pull) return;
    // the sights: the mouse, the right stick and a dragged finger move them; so does the left stick, more finely
    const pad = I.device === 'xbox' || I.device === 'ps', K = pad ? 6 : 26; q.x = clamp(q.x + (I.look.x * K + I.move.x * 3.6) * dt, -4.5, 4.5); q.y = clamp(q.y + (-I.look.y * K + I.move.y * 3.6) * dt, -3.4, 3.4);
    const ox = q.x + Math.sin(t * 2.1) * .34 * q.sway + Math.sin(t * 5.3) * .08 * q.sway, oy = q.y + Math.sin(t * 2.9 + 1) * .26 * q.sway, on = Math.hypot(ox, oy) < q.near; if (on && !q.on) g.audio.tone(880, 1320, .12, .14, 'triangle'); q.on = on; q.ox = ox; q.oy = oy;
    const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(), side = V(-d.z, 0, d.x); q.target = this.face().addScaledVector(side, ox).add(V(0, oy, 0));
    // he does not wait for ever
    if (!q.warned && t > AIM_END - 2.2) { q.warned = true; g.audio.tell(true); g.audio.roar(); g.hud.call('Throw it, or dodge and let it go', '#ff9b8a', 1); f.ring('#ff2a3c', P.pos, 3.2, 3.2, 2.2, { w: .12, pow: 1.6 }); f.ring('#ff2a3c', P.pos, 0, 3.2, 2.2, { w: .5, pow: .9 }); }
    if (I.buffered('dodge', .12)) { I.consume('dodge'); this.release('You let it go'); P.startDodge?.(); return; }
    if (t >= AIM_END) { this.release(); P.inv = 0; g.shake(.8); g.audio.boom(1.4); f.crack(P.pos, 3.4, 5, '#ff5a2a'); f.chunks(P.pos, 18, 10, '#8a3a30'); P.receive({ kind: 'r', dmg: 45, heavy: 1, boss: true, by: B, src: B.pos.clone() }); return; }
    if (t > q.pull + .35 && (I.buffered('light', .15) || I.buffered('heavy', .15))) { I.consume('light'); I.consume('heavy'); this.toss(); }
  }
  /** the lance goes back to the stone and the hero to his feet; the chance has to be won again */
  release(word) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena; if (!this.aim && !this.fly) return; this.aim = this.fly = null; this.clear(); if (A.lance) A.lance.visible = true; P.fig.steel(true); g.cine = false; g.input.flush(); B.inv = false; B.posture = 0; if (B.st === 'scene') B.recover(.4); if (!g.over) { P.inv = .6; P.toMove(); } g.hud.call(word || 'The lance returns to the stone', '#ff9b8a', 1);
  }
  clear() { const g = this.g; if (this.held) g.scene.remove(this.held); if (this.sight) { g.scene.remove(this.sight); this.sm.dispose(); } this.held = this.sight = null; }
  /** it leaves his hand, and takes all of him it can carry */
  toss() {
    const g = this.g, P = g.player, q = this.aim, f = g.fx; this.aim = null; this.sight.visible = false; P.an.play(this.clips.toss); this.fly = { t: -.18, hit: q.on, target: q.on ? this.face() : q.target, from: null, spent: P.energy }; g.audio.noise(.5, .5, 300, 5200, { Q: 2, a: .12 }); g.audio.tone(180, 1200, .4, .25, 'sawtooth', { a: .2 }); g.slow(.45, .5);
    for (let i = 0; i < 14; i++) f.bolt(P.chest(), this.tip(Math.random()), i % 3 ? P.pal.a : P.pal.hot, .06, .3, .5); f.ring(P.pal.a, P.pos, 5, .3, .5, { w: .2 }); lights.flash(P.chest(), P.pal.a, 20, .5, 2); P.energy = 0;
  }
  flying(dt) {
    const g = this.g, P = g.player, B = g.boss, q = this.fly, f = g.fx; q.t += dt; P.st = 'haul'; P.inv = 9; P.vel.set(0, 0, 0); if (q.t < 0) return; /* the arm is still coming through */
    if (!q.from) { q.from = P.rig.world('haR'); q.dir = q.target.clone().sub(q.from).normalize(); g.audio.swing(1); g.shake(.5); g.fov(9); f.ring('#ffd060', q.from, .2, 3, .3, { up: true, face: q.dir, w: .2 }); }
    const len = q.from.distanceTo(q.target), at = Math.min(1, q.t * 26 / len), p = q.from.clone().lerp(q.target, at); if (!q.hit && q.t * 26 > len) p.copy(q.target).addScaledVector(q.dir, q.t * 26 - len);
    this.point(p, q.dir, 7 * SIZE); burn(f, k => this.tip(k), 8, 1.6); f.sparks(p, P.pal.a, 4, 6, { life: .3 });
    if (q.hit && at >= 1) return this.pierce(q);
    if (!q.hit && q.t * 26 > len + 16) { f.burst(p, { a: '#ff7a1e', b: '#8a1a04', hot: '#fff0c0', style: 1 }, 1.6); this.release('Missed. The lance returns to the stone'); }
  }
  // ---- the end ----
  pierce(q) {
    const g = this.g, B = g.boss, P = g.player, f = g.fx; this.fly = null; this.thrower = P; this.el = P.el; P.el = ''; P.energy = 0; g.hud.call(`The ${GONE[this.el] || 'power'} is spent`, P.pal.a, 1); this.floored = true; g.over = 'exit'; g.endT = 0; this.et = 0; this.done = {}; this.near_ = this.face_ = this.far_ = 0; g.cine = true; g.hud.cine(true); g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1);
    this.k_ = V(q.dir.x, 0, q.dir.z).normalize(); this.start = B.pos.clone(); /* out to the tiers of the coliseum, along the line of the throw */ const b = this.start.dot(this.k_), R = 25.5, run = -b + Math.sqrt(Math.max(0, b * b - this.start.lengthSq() + R * R)); this.end_ = this.start.clone().addScaledVector(this.k_, run);
    B.hp = B.hpGhost = 0; B.dead = true; B.inv = true; B.seize('scene', 'blown'); B.an.rate = 1; B.yaw = Math.atan2(-this.k_.x, -this.k_.z); B.fig.u.uFace.value = 2; B.trail?.clear();
    const h = this.face(); g.hitstop(.3); g.slow(.25, .9); g.impact(1, '#fff4d0', h); g.crackScreen(.6); g.shake(1); g.input.rumble(1, 1, 600); g.audio.break_(); g.audio.boom(1.8); f.burst(h, { a: '#ff7a1e', b: '#8a1a04', hot: '#fff0c0', style: 1 }, 3); f.sparks(h, '#ffd060', 60, 18, { life: 1 }); f.splash(h, 30, 10); lights.flash(h, '#ffb040', 30, .8, 2.4);
  }
  /** the lance stays in him, point out at the back of his head */
  pinned() { const p = this.face(), d = V(this.k_.x, this.rest ? -.12 : 0, this.k_.z).normalize(); this.held.scale.setScalar(1.1); this.point(p, d, 7 * 1.1 * .7); }
  render() {
    const g = this.g, h = this.held; if (!h) return; const P = g.player, q = this.aim;
    if (q) { const hand = P.rig.world('haR'), to = q.target || this.face(), d = to.clone().sub(hand).normalize(); if (q.t < q.pull * .6) d.lerp(UP, 1 - q.t / (q.pull * .6)).normalize(); this.point(hand, d); const R = this.sight; R.visible = q.t > q.pull && !!q.target; if (R.visible) { R.position.copy(q.target); R.quaternion.copy(g.cam.quaternion); R.scale.setScalar(q.on ? .85 + .06 * Math.sin(g.time * 18) : 1.15); this.sm.color.set(q.on ? '#ffd040' : '#ffffff'); } }
    else if (g.over === 'exit') this.pinned(); else if (this.fly && this.fly.t < 0) this.point(P.rig.world('haR'), this.fly.target.clone().sub(P.pos).setY(1).normalize());
  }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, f = g.fx, t = this.et += dt, on = (k, at, fn) => once(this.done, k, at, t, fn), k = this.k_; P.vel.set(0, 0, 0); P.inv = 9;
    { const u = clamp((t - .15) / 1.1); B.pos.lerpVectors(this.start, this.end_, 1 - (1 - u) ** 1.6); /* every frame: the rim of the sand would pull him back */ B.alt = Math.sin(u * Math.PI) * 3.2 + u * .8; /* and there he stays, a little off the ground */ if (u > 0 && u < 1 && Math.random() < dt * 30) f.puff(B.pos.clone().setY(.2), '#c8705a', 2, 2.2, 4, .4, .7); }
    on('crash', 1.25, () => { const at = this.end_.clone().addScaledVector(k, 2); this.rest = 1; B.seize('scene', 'pinned'); g.shake(1); g.hitstop(.12); g.audio.boom(2); g.audio.break_(); g.input.rumble(1, 1, 700); g.impact(1, '#ffd0a0', at.clone().setY(2)); this.rubble = g.arena.wreckage(at, k); f.chunks(at.clone().setY(1.5), 60, 16, '#8a605a'); f.puff(at.clone().setY(1), '#b08078', 30, 3.6, 9, .7, 1.6); f.dustRing(B.pos, 8); f.crack(B.pos, 8, 10, '#ff5a2a'); lights.flash(at.clone().setY(2), '#ff7a1e', 24, .8, 2); });
    this.rubble?.step(dt); if (this.held && (this.fire -= dt) <= 0) { this.fire = .035; burn(f, k_ => this.held.localToWorld(V(0, 7 * k_, 0)), 5, 1.5); }
    on('say', 4.6, () => g.hud.talk(HEROES[P.id].name, `...It took all of it. The ${GONE[this.el] || 'power'} is gone.`)); on('down', 4.6, () => { P.an.play(this.clips.spent); }); on('hush', 7.6, () => { g.hud.talk(); g.hud.dark(true); }); return t > 8.5;
  }
  cam() {
    const g = this.g, B = g.boss, P = g.player, q = this.aim;
    if (q) { const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(), side = V(-d.z, 0, d.x); if (q.t < q.pull) { const u = smooth(0, q.pull, q.t); return { pos: q.from.clone().addScaledVector(d, 3.2 - u).addScaledVector(side, 2.4).setY(1.0), look: P.pos.clone().setY(2.2), fov: 50, kp: q.t < .05 ? 60 : 7 }; }
      return { pos: P.pos.clone().addScaledVector(d, -3.6).addScaledVector(side, 1.5).setY(2.5), look: this.face().lerp(P.pos.clone().setY(2), .12), fov: 46, kp: 8 }; }
    if (this.fly) { const h = this.held, d = this.fly.dir || V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(), side = V(-d.z, 0, d.x); return this.fly.t < 0 ? { pos: P.pos.clone().addScaledVector(d, .6).addScaledVector(side, 3.4).setY(1.5), look: P.pos.clone().setY(1.6), fov: 46, kp: 30 } : { pos: h.position.clone().addScaledVector(d, -2.4).addScaledVector(side, 2.6).add(V(0, .6, 0)), look: this.tip(1).addScaledVector(d, 2), fov: 52, kp: 16 }; }
    if (g.over === 'exit') { const k = this.k_, side = V(-k.z, 0, k.x), t = this.et; if (t < 1.25) return { pos: this.start.clone().lerp(this.end_, .45).addScaledVector(side, 17 - t * 2).setY(3.4), look: B.pos.clone().setY(3.4 + B.alt * .6), fov: 56, kp: t < .05 ? 60 : 12 };
      if (t < 3.1) return { pos: this.end_.clone().addScaledVector(k, -11).addScaledVector(side, 4 - t).setY(5.2), look: this.end_.clone().setY(3.6), fov: 52, kp: this.near_ ? 4 : (this.near_ = 1, 900) };
      if (t < 4.6) { const h = this.face(); return { pos: h.clone().addScaledVector(k, -5.4 + (t - 3.1) * .6).addScaledVector(side, 2.1).add(V(0, -.3, 0)), look: h, fov: 40, kp: this.face_ ? 5 : (this.face_ = 1, 900) }; } /* his face, and what is in it */
      const u = smooth(4.6, 8.5, t); return { pos: P.pos.clone().addScaledVector(k, -3.4 - u * 1.4).addScaledVector(side, 1.7).setY(1.5 + u * .9), look: P.pos.clone().addScaledVector(k, 5).setY(1.6), fov: 46, kp: this.far_ ? 3 : (this.far_ = 1, 900) }; } /* him on his knees, and the other one nailed to the ruins beyond */
    if (g.duel.u) { const c = g.duel.cam(); if (!c) return null; this.out(c.pos, 12); c.pos.y = Math.max(c.pos.y, 1.6); c.look.y = Math.max(c.look.y, 3); return c; }
    const d = B.pos.clone().sub(P.pos).setY(0).normalize(), r = V(-d.z, 0, d.x).multiplyScalar(g.execSide || 1), m = P.pos.clone().lerp(B.pos, .5), sw = -.75 + Math.min(P.t, 1.3) * .5; return { pos: m.clone().addScaledVector(r, 12.5 * Math.cos(sw)).addScaledVector(d, 12.5 * Math.sin(sw)).setY(2.2), look: m.clone().setY(3), fov: 50, kp: 13 };
  }
  /** pos, moved out until it is r metres from his middle, on the ground plan */
  out(pos, r) { const B = this.g.boss.pos, dx = pos.x - B.x, dz = pos.z - B.z, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { pos.x = B.x + dx / d * r; pos.z = B.z + dz / d * r; } return pos; }
  next() { return null; }
  card() { return { title: 'The giant falls', line: 'Nothing in the armour gave way. The face did.', rank: 1 }; }
  dispose() { const g = this.g; this.clear(); this.rubble?.end(); this.rubble = null; if (this.thrower) this.thrower.el = this.el; g.player.fig.steel(true); if (g.arena.lance) { g.arena.lance.visible = true; g.arena.mark.visible = false; } }
}
export const REDGIANT = {
  redgiant: {
    battle: 1, name: 'The Red Giant', focus: [.5, .2], own: GIANT, big: 2.7, back: 5.6, high: 2.5, girth: 2.2, blade: 1, task: Stand, goal: 'No way through the armour', attacks: REDGIANT_ATTACKS, clips: redgiantClips, stance: RG, style: { freq: .62, stride: .5, lean: 5 }, tune: TUNE.redgiant, opener: [[], ['quake', 'leap']], special: 'quake', fallback: 'sweep', aura: [1.0, .3, .06], glow: .2, warm: '#ffb070', eye: 5.0, wide: 4.6, arena: 'redcoliseum',
    title: 'The Red Giant', vs: '#6a120c', phases: [['Armour without a weak place', 'The Red Giant'], ['The sand remembers him', 'Red Fury']], win: ['', ''], lose: ['The sand takes you', ['Gold can be parried, the sword wave too: it goes back to him. Red circles cannot.', 'The rings that run over the sand are dodged as they reach you, not before.', 'At the end the armour holds. Break his stance, run for the lance, and aim at his face before his sword comes down.']],
  },
};
