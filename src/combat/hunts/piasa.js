// The fourth case: the Piasa, on the cliffs of Illinois. Its scales turn a blade: until it is brought down, every blow does little.
//   the painting  two bolts, and one long shot through both
//   the rods      working a rod calls the lightning down on it for a while. With both standing, the long gun (or the rifle) fires through them into whatever crosses behind: the Piasa falls, and for a while it is flesh
//   the tower     it tears the watchtower down
import { V, clamp, rand, yawDir, smooth } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close } from './save.js';
import { RODS, GUN, TOWER, ART } from '../../world/hunts/cliffs.js'; import { lights } from '../../vfx/vfx.js'; import { arc, h, fin, red } from './kit.js';
const T = () => TUNE.hunts.piasa, VOLT = '#9fd4ff', GOLD = '#ffd27a';

const gust = (B, g) => { g.audio.noise(.9, .55, 160, 900, { Q: .7 }); g.fx.dustRing(B.pos, 5); g.fx.puff(B.pos.clone().setY(.4), '#e8dcc0', 16, 1.6, 9, .3, .7); };
const roar = (B, g) => g.audio.roar();
/** what is under it when it goes through the watchtower comes down */
const wreck = (B, g) => g.task?.wreck();
export const PIASA_ATTACKS = {
  bite: { hits: [h(1.0, 16, { ...fin, s: arc(4.4, 38) })], moves: [[.55, 1.0, 3.0, 16]], range: [0, 10], w: [3] },
  claws: { hits: [h(.9, 10, { s: arc(3.6, 80) }), h(1.6, 17, { ...fin, hand: 'L', s: arc(3.8, 80) })], moves: [[.5, .9, 2.6, 11], [1.25, 1.6, 2.6, 11]], range: [0, 9], w: [3] },
  whip: { hits: [red(1.15, 18, 4.4)], cues: [[.5, roar]], range: [0, 6], w: [2], tellAt: .3 },
  gore: { hits: [{ t: 1.05, kind: 'r', dmg: 22, s: arc(4.0, 30), heavy: 1 }], moves: [[.78, 1.05, .5, 34]], range: [5, 30], w: [2.4], dash: 1 },
  gust: { hits: [], rings: [{ t: 1.2, v: 10, max: 20 }, { t: 1.7, v: 10, max: 20 }], cues: [[1.15, gust]], range: [0, 30], w: [1.6] },
  dive: { hits: [red(1.55, 21, 3.4)], leap: [.45, 1.55], rings: [{ t: 1.57, v: 10, max: 16 }], range: [4, 30], w: [2], tellAt: .6 },
  /** up, and slowly across the open side over the river: the time to have the lightning standing */
  soar: { hits: [], cues: [[.1, roar]], range: [0, 30], w: [1.5] },
};
const FINDS = [
  { at: V(11.6, 0, 1.0), name: 'The painting on the rock', text: 'Scales, the antlers of a deer, a face that is nearly a person, a tail that goes twice round it. In the corner somebody drew two bolts of lightning and one line going through both.', hint: 'Raise the lightning on both rods, then shoot through them while it crosses behind.' },
  { at: V(-11, 0, -1.6), name: 'Claw marks on the tower', text: 'Four furrows as long as an arm, at the height of the lookout. Whoever was up there left their hat.', hint: 'It will go for the tower. Stay out from under it.' }];
export class PiasaHunt extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'Lightning'; this.k = 0; this.text = 'Read the rock'; this.mode = 'look'; this.live = [0, 0]; this.downT = 0; this.wrecked = false; g.arena.ruin(false); this.beams = [null, null]; }
  begin() {
    const g = this.g, P = g.player; this.away(); if ((g.huntSeen ||= {}).piasa) { P.pos.set(0, 0, 3); P.yaw = Math.PI; return this.wake(true); }
    this.roam(); P.pos.set(2, 0, 11); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.hud.phaseCard('The Piasa Bird', 'The cliffs of Illinois'); this.lines([['', 'A watchtower with nobody in it. And that wall: somebody painted it.', 2.8]]);
    for (const c of FINDS) this.spot({ at: c.at, h: 2, label: 'Examine', go: () => clue(this, c.at, c) });
    this.spot({ at: V(TOWER.x + 2.6, 0, TOWER.z - .6), r: 2, h: 2.4, label: 'Ring the watch bell', go: () => this.wake() });
  }
  wake(again) {
    const g = this.g, P = g.player, B = this.B; g.huntSeen.piasa = 1; this.mode = 'fight'; this.spots = []; this.text = 'Both rods'; this.fight('The Piasa', 'Its scales turn a blade'); this.loose(V(0, 0, -6), 0, 2.2); B.queue = ['soar']; g.audio.roar(); g.shake(.6); this.say('', again ? 'Two bolts, one shot.' : 'There it is. Every bit as ugly as the painting.', 2.4);
    RODS.forEach((p, i) => this.spot({ at: V(p.x, 0, p.z + .8), r: 1.7, h: 5.4, label: 'Raise the lightning', when: () => this.live[i] <= 0, go: () => this.raise(i) }));
    this.spot({ at: GUN.clone().add(V(0, 0, .9)), r: 1.9, h: 2.1, label: () => this.lined ? 'Fire through the lightning' : 'Fire', when: () => this.both, go: () => this.shoot() });
  }
  get both() { return this.live[0] > 0 && this.live[1] > 0; }
  /** it is behind the two bolts, seen from the gun */
  get lined() { const B = this.B; return B.pos.z < -2 && Math.abs(B.pos.x) < 6.5 && !B.gone && this.downT <= 0; }
  raise(i) { const g = this.g, p = RODS[i]; this.live[i] = T().stand; g.audio.zap(1.2); g.audio.thunder?.(.8); g.arena.thunder(1.2); g.shake(.35); g.fx.bolt(p.clone().setY(22), p.clone().setY(4.7), VOLT, .3, .4, 1.6); g.fx.ring(VOLT, p, .4, 3, .4, { w: .2 }); lights.flash(p.clone().setY(3), VOLT, 22, .5, 2); g.hud.call(this.both ? 'Both standing. Shoot through them' : 'One. Now the other', VOLT, 1); }
  shoot() {
    const g = this.g, f = g.fx, B = this.B, P = g.player; if (this.shotT2 > 0) return; this.shotT2 = 1.2; const m = GUN.clone().add(V(0, 1.15, -1.5)), lined = this.lined, to = lined ? B.rig.world('chest') : m.clone().add(V(0, 1.5, -26)); P.yaw = Math.atan2(to.x - P.pos.x, to.z - P.pos.z);
    const r = f.ray({ a: '#9fd4ff', b: '#2a5cff', hot: '#ffffff', style: 0 }); r.life(.3, k => r.set(m, to, (lined ? .22 : .05) * (1 - k), 1 - k)); f.star(m, '#ffd9a0', 2.4, .1, 3); f.puff(m, '#e9e0d8', 8, .5, 2, .6, .6); g.audio.noise(.09, 1, 5200, 1400, { Q: .4 }); g.audio.tone(170, 36, .35, .9); g.shake(.4);
    if (!lined) { g.hud.call('Wait until it crosses behind them', '#d9cfc4', 1); return; } this.strikeDown();
  }
  strikeDown() {
    const g = this.g, f = g.fx, B = this.B, p = B.rig.world('chest'); for (const q of RODS) f.bolt(q.clone().setY(4.6), p, VOLT, .16, .5, .8); g.impact(1, '#ffffff', p); g.hitstop(.22); g.slow(.3, .9); g.shake(.9); g.audio.zap(1.5); g.audio.boom(1.2); f.sparks(p, VOLT, 60, 16, { life: 1 }); lights.flash(p, VOLT, 34, .7, 3);
    B.clearHaz(); g.clearHazards(); B.inv = false; B.hp = Math.max(1, B.hp - T().shot); B.hpGhost = Math.max(B.hpGhost, B.hp); B.breakGuard(); this.downT = T().down; this.live = [0, 0]; g.hud.call('It falls. Now!', GOLD); this.shots = (this.shots || 0) + 1; if (this.shots === 1) this.say('', 'Grounded. Its hide is nothing now.', 2.4);
  }
  /** Mikhail's own rifle does as well as the long gun */
  hit(d, heavy) { if (this.mode === 'fight' && this.g.player.st === 'gunshot' && this.both && this.lined) this.later(0, () => this.strikeDown()); }
  wreck() {
    if (this.wrecked) return; const g = this.g, f = g.fx, p = TOWER.clone(); this.wrecked = true; g.arena.ruin(true); f.chunks(p.clone().setY(4), 50, 13, '#7a5636'); f.chunks(p.clone().setY(6), 30, 11, '#4a3426'); f.puff(p.clone().setY(2), '#c0ac8c', 30, 2.4, 7, 1, 1.4); g.audio.boom(1.5); g.audio.break_(); g.shake(1); g.hud.call('The watchtower is gone', '#ff9a8a', 1);
    for (let i = 0; i < 4; i++) this.later(.15 + i * .25, () => g.rift(p.clone().add(V(1.5 + i * 1.7 + rand(-.6, .6), 0, rand(-1.5, 3))), 1.6, .95, 15));
  }
  run(dt) {
    this.once('in', 0, () => this.begin()); tickClue(this, dt); const g = this.g, P = g.player, B = this.B, f = g.fx; this.shotT2 -= dt; if (this.mode === 'look') return this.away();
    this.downT = Math.max(0, this.downT - dt);
    // the soar: it leaves the ground and drifts across the open side, out of reach of a blade
    if (B.st === 'attack' && B.aid === 'soar') { const u = clamp((B.at - .4) / 4.4); if (!this.soar) this.soar = { from: B.pos.clone(), s: Math.random() < .5 ? -1 : 1 }; const S = this.soar, at = V(S.s * (7.5 - 15 * smooth(0, 1, u)), 0, -7.6 - Math.sin(u * 3.14) * 1.4); B.pos.lerp(at, clamp(B.at / 1.2)); B.yaw = Math.atan2(-S.s, .4); B.inv = B.at > .7 && B.at < B.C.clips.soar.dur - .7; } else if (this.soar) { this.soar = null; B.inv = false; }
    for (let i = 0; i < 2; i++) if (this.live[i] > 0) { this.live[i] -= dt; const p = RODS[i]; if (Math.random() < dt * 26) f.bolt(p.clone().setY(16), p.clone().setY(4.7), VOLT, rand(.05, .14), .12, 1.1); if (Math.random() < dt * 8) f.bolt(p.clone().setY(4.6), p.clone().add(V(rand(-.8, .8), 0, rand(-.8, .8))), VOLT, .03, .1, .6); if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < .75 && P.alt < 1) P.receive({ kind: 'r', dmg: 9, src: p.clone() }); }
    if (this.both && this.lined && Math.random() < dt * 10) f.ring(GOLD, V(B.pos.x, 0, B.pos.z), 1.2, 2.4, .35, { w: .1 });
    this.k = (+(this.live[0] > 0) + +(this.live[1] > 0)) / 2; this.label = this.downT > 0 ? 'Grounded' : 'Lightning'; if (this.downT > 0) this.k = this.downT / T().down; this.text = this.downT > 0 ? 'Strike now' : this.both ? (this.lined ? 'Fire now' : 'Wait for it to cross') : this.live[0] > 0 || this.live[1] > 0 ? 'One rod' : 'Both rods';
    if (!this.done.tower && B.hp < B.maxHp * .66) { this.done.tower = 1; B.queue.unshift('soar'); this.later(1.6, () => this.wreck()); }
  }
  won() { if (this.done.won) return; this.done.won = 1; this.boss_ = 0; this.live = [0, 0]; close('piasa'); this.g.audio.music(-1); this.end({ line: 'Somebody will have to paint it again, lying down.', hold: 4.6 }); }
}
/** until it is brought down its scales take most of every blow */
export const SCALES = { damage(d, post, o) { const t = this.g.task, down = t?.downT > 0 || this.st === 'broken' || this.st === 'exec'; Object.getPrototypeOf(this).damage.call(this, down ? d * TUNE.hunts.piasa.soft : d * TUNE.hunts.piasa.scales, post, o); } };
