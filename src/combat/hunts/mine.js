// The second case: the Hemlock mine. Nothing has to die here.
//   the gallery  the Squonk sits on the egg and weeps. Standing in its tears fills the hero with sorrow, and sorrow puts him to sleep. Three times chased, it leaves for good
//   the nest     carry the egg up to the shelf while the Thunderbird comes down on him. A blow knocks the egg out of his arms. It cannot be shot; beaten down, it only gets up again
import * as THREE from 'three'; import { V, clamp, rand, yawDir, turnTo, smooth, damp } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close } from './save.js';
import { NEST, DEN, ADIT } from '../../world/hunts/mine.js'; import { Squonk } from '../../characters/hunts/beasts.js'; import { celEnv, prep } from '../../render/cel.js'; import { lights } from '../../vfx/vfx.js'; import { arc, h, fin, red } from './kit.js';
const T = () => TUNE.hunts.mine, GOLD = '#ffd27a', TEAR = '#8fd0ff';

// ---- the Thunderbird ----
const bolts = n => (B, g) => { for (let i = 0; i < n; i++) { const P = g.player, p = P.pos.clone().addScaledVector(P.vel, i ? .5 : .15); if (i > 1) p.add(V(rand(-4, 4), 0, rand(-4, 4))); g.rift(p, 1.7, .85 + i * .24, 15); } g.arena.thunder?.(1); };
const flap = (B, g) => { g.audio.noise(.7, .5, 200, 900, { Q: .7 }); g.fx.dustRing(B.pos, 4); };
export const BIRD_ATTACKS = {
  swoop: { hits: [h(1.05, 16, { ...fin, s: arc(3.8, 45) })], moves: [[.62, 1.05, 1.6, 26]], range: [3, 30], w: [3] },
  talons: { hits: [h(.85, 9, { s: arc(3.3, 80) }), h(1.35, 9, { hand: 'L', s: arc(3.3, 80) }), h(2.0, 16, { ...fin, s: arc(3.5, 80) })], moves: [[.45, .85, 1.9, 10], [1.05, 1.35, 1.9, 9], [1.65, 2.0, 1.9, 10]], range: [0, 8], w: [3] },
  gust: { hits: [red(1.1, 14, 4.0)], rings: [{ t: 1.12, v: 10, max: 18 }], cues: [[1.05, flap]], range: [0, 7], w: [2], tellAt: .25 },
  storm: { hits: [], cues: [[.55, bolts(4)]], range: [0, 30], w: [2] },
  dive: { hits: [red(1.55, 20, 3.0)], leap: [.45, 1.55], range: [4, 30], w: [2.2], tellAt: .6 },
};

// ---- the case ----
const FINDS = [
  { at: V(-6.6, 0, -3.4), name: 'A sleeping miner', text: 'He sits against the timber with tears still on his face, snoring. His pick is beside him. He did not get as far as the door.', hint: 'The tears of the crying thing put people to sleep. Do not stand in them.' },
  { at: V(2.6, 0, -8.2), name: 'The empty nest', text: 'Sticks as thick as an arm, golden feathers as long as one, and the hollow in the middle is cold. Something was taken from here.', hint: 'Bring back what was taken and the storm has no reason to stay.' }];
const PATH = [DEN, V(3.0, 0, 9.4), V(10.6, 0, -1.6), ADIT];
export class MineHunt extends Hunt {
  constructor(g, leg) {
    super(g, leg); this.label = 'Sorrow'; this.k = 0; this.text = 'Find who is crying'; this.mode = 'look'; this.sorrow = 0; this.sleep = 0; this.pushed = 0; this.carry = false; g.arena.calm(false); this.pools = [];
    this.sq = g.squonk ||= new Squonk(); this.add(this.sq.group); this.sqPos = DEN.clone(); this.sqTo = DEN.clone(); this.sqYaw = -2;
    const egg = this.egg = new THREE.Mesh(prep(new THREE.SphereGeometry(.34, 18, 14).toNonIndexed().scale(1, 1.35, 1), '#f4d27a', 4), celEnv()); egg.frustumCulled = false; egg.layers.enable(2); this.add(egg); this.eggPos = DEN.clone().add(V(-.3, .4, -.4)); egg.position.copy(this.eggPos);
  }
  begin() {
    const g = this.g, P = g.player; this.away(); if ((g.huntSeen ||= {}).mine) { this.pushed = 3; this.sqPos.copy(ADIT); this.sq.group.visible = false; this.eggPos.copy(DEN).setY(.45); P.pos.set(5, 0, 6); P.yaw = 2; return this.wake(true); }
    this.roam(); P.pos.set(-1, 0, 11.5); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.hud.phaseCard('The Hemlock Mine', 'A storm that turns on itself'); this.lines([['', 'That cloud has not moved in a week. It goes round and round.', 2.8], ['', 'Somebody is crying down here.', 2.4]]);
    for (const c of FINDS) this.spot({ at: c.at, h: 1.6, label: 'Examine', go: () => clue(this, c.at, c) });
    this.shoo = this.spot({ at: this.sqPos, r: 2.4, h: 1.7, label: 'Chase it off', when: () => this.pushed < 3 && !(this.wait_ > 0), go: () => this.push() });
  }
  push() {
    const g = this.g, P = g.player; this.pushed++; this.wait_ = 1.4; this.sqTo.copy(PATH[this.pushed]); this.puddle(this.sqPos.clone()); this.puddle(this.sqPos.clone().add(V(rand(-1.4, 1.4), 0, rand(-1.4, 1.4)))); g.audio.tone(720, 260, .9, .3, 'triangle', { a: .05, wet: .6 }); g.fx.splash(this.sqPos.clone().setY(.7), 14, 4); g.shake(.15);
    if (this.pushed === 1) { this.say('', 'Go on. Out. I am not going to hurt you.', 2.6); this.later(1.6, () => this.say('', 'It left something behind: an egg. Gold.', 2.6)); } if (this.pushed === 3) this.later(1.2, () => { this.say('', 'Gone. Now that egg goes home.', 2.4); this.wake(); });
  }
  puddle(p) { this.pools.push({ p: p.setY(0), r: 1.5, t: 16 }); }
  /** the bird comes down for what it believes the hero has stolen */
  wake(again) {
    const g = this.g, P = g.player, B = this.B; g.huntSeen.mine = 1; this.mode = 'egg'; this.spots = []; this.label = 'Egg'; this.k = 0; this.text = 'Take it to the nest'; this.egg.visible = true;
    this.fight('The Thunderbird', 'Bullets do nothing to it'); this.loose(V(0, 0, -7), 0, 3.2); g.arena.thunder(1.4); g.audio.thunder?.(1.4); g.audio.roar(); g.shake(.7); this.say('', again ? 'Same egg, same bird. To the nest.' : 'Easy. I am taking it back.', 2.4);
    this.spot({ at: DEN.clone().setY(0), r: 1.9, h: 1.8, label: 'Take up the egg', when: () => !this.carry, go: () => this.take() }); this.eggSpot = this.spots[this.spots.length - 1];
    this.spot({ at: NEST.clone().add(V(0, 0, 2.6)), r: 2.6, h: 2.6, label: 'Lay the egg in the nest', when: () => this.carry, go: () => this.home() });
    if (again) this.eggSpot.at.copy(this.eggPos);
  }
  take() { const g = this.g; this.carry = true; this.hpWas = g.player.hp; this.text = 'Carry it to the nest'; g.audio.tone(520, 700, .3, .2, 'sine', { wet: .5 }); g.hud.call('Parry and dodge. Do not get hit', GOLD, 1); }
  drop() { const g = this.g, P = g.player; this.carry = false; this.text = 'Pick it up again'; this.eggPos.copy(P.pos).addScaledVector(yawDir(P.yaw), .8).setY(.42); this.eggSpot.at.set(this.eggPos.x, 0, this.eggPos.z); g.hud.call('The egg falls', '#ff8a90', 1); g.audio.tone(300, 120, .4, .3, 'triangle'); g.fx.sparks(this.eggPos, GOLD, 14, 4); }
  home() {
    const g = this.g, B = this.B; this.carry = false; this.mode = 'home'; this.k = 1; this.text = 'Home'; this.eggPos.copy(NEST).setY(.95); this.spots = []; this.boss_ = 0; B.clearHaz(); g.clearHazards(); B.atk = null; B.inv = true; B.dead = true; B.set('yield', 'yield'); this.bow = 1; g.arena.calm(true); g.audio.music(-1); g.audio.bell(); g.impact(.7, '#fff0c0', this.eggPos); g.fx.burst(this.eggPos.clone().setY(1.6), { a: '#fff0a0', b: '#c98a18', hot: '#ffffff', style: 2 }, 1.6); g.hud.phaseCard('The storm lets go', 'The egg is home'); close('mine', true);
    this.later(2.6, () => this.end({ line: 'No need to kill anything today.', hold: 4 })); this.shot(2.6, () => ({ pos: V(2.6, 2.6, -5.4), look: V(0, 1.3, -10.6), fov: 48 }));
  }
  /** beaten to the ground, it only gets up again */
  won() { const g = this.g, B = this.B; if (this.mode !== 'egg') return; B.dead = false; B.inv = false; B.execReady = false; B.hp = B.hpGhost = B.maxHp * .5; B.posture = 0; B.set('broken', 'broken'); g.audio.music(1); this.stunned = 1; if (!this.told) { this.told = 1; this.say('', 'It will not die, and it will not stop. It only wants the egg back.', 3.2); } }
  seal(id) { return id === 'rifle' ? 'Bullets do nothing to it' : ''; }
  fizzle() { const g = this.g; g.hud.call('Bullets do nothing to it', '#d9cfc4', 1); g.audio.ui(2); }
  use(I) {
    if (this.sleep > 0) { if (I) I.press = {}; return !!I; }
    if (super.use(I)) return true; if (this.carry && I) { for (const a of ['light', 'heavy', 'skill', 'slot0', 'slot1', 'slot2', 'ult', 'grab', 'aim', 'assist0', 'assist1']) if (I.buffered(a)) I.consume(a); } return false;
  }
  run(dt) {
    this.once('in', 0, () => this.begin()); tickClue(this, dt); const g = this.g, P = g.player, B = this.B, f = g.fx; this.wait_ = (this.wait_ || 0) - dt;
    if (this.mode === 'look') this.away(); if (this.mode === 'egg' && B.gone) this.loose(null, null, 1);
    // the Squonk walks where it was chased to, weeping all the way
    { const d = V().subVectors(this.sqTo, this.sqPos), L = d.length(); if (L > .15) { this.sqPos.addScaledVector(d.normalize(), Math.min(L, 4.2 * dt)); this.sqYaw = turnTo(this.sqYaw, Math.atan2(d.x, d.z), 9 * dt); this.sq.walk = 1; if (Math.random() < dt * 2.4) this.puddle(this.sqPos.clone()); } else { this.sq.walk = 0; this.sqYaw = turnTo(this.sqYaw, Math.atan2(P.pos.x - this.sqPos.x, P.pos.z - this.sqPos.z), 2 * dt); if (this.pushed >= 3 && this.sq.group.visible) { this.sq.group.visible = false; f.puff(ADIT.clone().setY(.6), '#8a8474', 8, 1, 2, .6); } } this.shoo?.at.copy(this.sqPos); }
    if (this.sq.group.visible && Math.random() < dt * 22) { const e = this.sq.at('head'), s = Math.random() < .5 ? .14 : -.14; e.x += Math.cos(this.sqYaw) * s; e.z -= Math.sin(this.sqYaw) * s; f.nrm.emit({ p: e, v: V(rand(-.6, .6), rand(0, .8), rand(-.6, .6)), life: .6, s: .05, s1: .02, g: 9, c: TEAR, t: 2, floor: true }); }
    // sorrow: the puddles and the crier itself
    let wet = this.sq.group.visible && Math.hypot(P.pos.x - this.sqPos.x, P.pos.z - this.sqPos.z) < 1.9; for (const q of this.pools.slice()) { q.t -= dt; if (q.t < 0) { this.pools.splice(this.pools.indexOf(q), 1); continue; } if (Math.random() < dt * 9) f.ring(TEAR, q.p.clone().add(V(rand(-.3, .3), 0, rand(-.3, .3))), .05, q.r * rand(.5, 1), .9, { w: .07, pow: .9 }); if (Math.hypot(P.pos.x - q.p.x, P.pos.z - q.p.z) < q.r * .85 && P.alt < .3) wet = true; }
    if (this.sleep > 0) { this.sleep = P.st === 'asleep' ? this.sleep - dt : 0; P.vel.set(0, 0, 0); if (Math.random() < dt * 5) f.add.emit({ p: P.rig.world('head').add(V(rand(-.2, .2), .25, 0)), v: V(.2, .7, 0), life: .9, s: .09, c: TEAR, pow: 1.4 }); if (this.sleep <= 0) { this.sorrow = .35; g.hud.call('Awake', PALE, 1); if (P.st === 'asleep') P.toMove(); } }
    else { this.sorrow = clamp(this.sorrow + (wet ? T().sorrow * dt : -T().calm * dt)); if (this.sorrow >= 1) { this.sleep = T().sleep; g.hud.call('Sleep takes him', TEAR); g.audio.tone(220, 90, 1.8, .3, 'sine', { a: .3, wet: .7 }); if (this.carry) this.drop(); P.set('asleep', 'hurt', { rate: .2 }); } }
    g.post.fx.dark = damp(g.post.fx.dark, this.sleep > 0 ? .55 : this.sorrow * .25, 4, dt);
    if (this.mode === 'egg' || this.mode === 'home') { this.k = this.mode === 'home' ? 1 : clamp(1 - Math.hypot(P.pos.x - NEST.x, P.pos.z - NEST.z) / 20); this.label = this.sorrow > .25 ? 'Sorrow' : 'Egg'; if (this.sorrow > .25) this.k = this.sorrow; } else { this.k = this.sorrow; this.label = 'Sorrow'; this.text = this.pushed ? `Chased ${this.pushed} of 3` : 'Find who is crying'; }
    if (this.carry) { this.pace = .82; if (P.hp < this.hpWas - .5 || P.st === 'hurt') this.drop(); this.hpWas = P.hp; if (this.carry) this.eggPos.copy(P.rig.world('chest')).addScaledVector(yawDir(P.yaw), .38).add(V(0, -.12, 0)); } else this.pace = this.roaming ? .8 : 0;
  }
  render(dt) { const s = this.sq; if (s.group.visible) { s.rig.pos.copy(this.sqPos); s.rig.yaw = this.sqYaw; s.update(dt); } this.egg.position.copy(this.eggPos); this.egg.rotation.z = this.carry ? Math.sin(this.g.time * 6) * .06 : 0; }
}
