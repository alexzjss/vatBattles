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
  { at: V(-6.6, 0, -3.4), name: 'Um mineiro dormindo', text: 'Está encostado no madeirame, roncando, com lágrimas no rosto. A picareta ao lado. Não chegou até a porta.', hint: 'As lágrimas da coisa que chora fazem dormir. Não pise nelas.' },
  { at: V(2.6, 0, -8.2), name: 'O ninho vazio', text: 'Galhos da grossura de um braço, penas douradas do comprimento de um, e o oco no meio está frio. Levaram algo daqui.', hint: 'Devolva o que foi levado e a tempestade não terá motivo para ficar.' }];
const PATH = [DEN, V(3.0, 0, 9.4), V(10.6, 0, -1.6), ADIT];
export class MineHunt extends Hunt {
  constructor(g, leg) {
    super(g, leg); this.label = 'Tristeza'; this.k = 0; this.text = 'Ache quem está chorando'; this.mode = 'look'; this.sorrow = 0; this.sleep = 0; this.pushed = 0; this.carry = false; g.arena.calm(false); this.pools = [];
    this.sq = g.squonk ||= new Squonk(); this.add(this.sq.group); this.sqPos = DEN.clone(); this.sqTo = DEN.clone(); this.sqYaw = -2;
    const egg = this.egg = new THREE.Mesh(prep(new THREE.SphereGeometry(.34, 18, 14).toNonIndexed().scale(1, 1.35, 1), '#f4d27a', 4), celEnv()); egg.frustumCulled = false; egg.layers.enable(2); this.add(egg); this.eggPos = DEN.clone().add(V(-.3, .4, -.4)); egg.position.copy(this.eggPos);
  }
  begin() {
    const g = this.g, P = g.player; this.away(); if ((g.huntSeen ||= {}).mine) { this.pushed = 3; this.sqPos.copy(ADIT); this.sq.group.visible = false; this.eggPos.copy(DEN).setY(.45); P.pos.set(5, 0, 6); P.yaw = 2; return this.wake(true); }
    this.roam(); P.pos.set(-1, 0, 11.5); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.hud.phaseCard('A Mina de Hemlock', 'Uma tempestade que gira sobre si'); this.lines([['', 'Essa nuvem não sai do lugar há uma semana. Só gira e gira.', 2.8], ['', 'Tem alguém chorando aqui embaixo.', 2.4]]);
    for (const c of FINDS) this.spot({ at: c.at, h: 1.6, label: 'Examinar', go: () => clue(this, c.at, c) });
    this.shoo = this.spot({ at: this.sqPos, r: 2.4, h: 1.7, label: 'Enxotar', when: () => this.pushed < 3 && !(this.wait_ > 0), go: () => this.push() });
  }
  push() {
    const g = this.g, P = g.player; this.pushed++; this.wait_ = 1.4; this.sqTo.copy(PATH[this.pushed]); this.puddle(this.sqPos.clone()); this.puddle(this.sqPos.clone().add(V(rand(-1.4, 1.4), 0, rand(-1.4, 1.4)))); g.audio.tone(720, 260, .9, .3, 'triangle', { a: .05, wet: .6 }); g.fx.splash(this.sqPos.clone().setY(.7), 14, 4); g.shake(.15);
    if (this.pushed === 1) { this.say('', 'Anda. Fora. Não vou te machucar.', 2.6); this.later(1.6, () => this.say('', 'Deixou uma coisa para trás: um ovo. De ouro.', 2.6)); } if (this.pushed === 3) this.later(1.2, () => { this.say('', 'Foi embora. Agora esse ovo volta para casa.', 2.4); this.wake(); });
  }
  puddle(p) { this.pools.push({ p: p.setY(0), r: 1.5, t: 16 }); }
  /** the bird comes down for what it believes the hero has stolen */
  wake(again) {
    const g = this.g, P = g.player, B = this.B; g.huntSeen.mine = 1; this.mode = 'egg'; this.spots = []; this.label = 'Ovo'; this.k = 0; this.text = 'Leve-o ao ninho'; this.egg.visible = true;
    this.fight('O Pássaro-Trovão', 'Balas não fazem nada nele'); this.loose(V(0, 0, -7), 0, 3.2); g.arena.thunder(1.4); g.audio.thunder?.(1.4); g.audio.roar(); g.shake(.7); this.say('', again ? 'Mesmo ovo, mesmo pássaro. Para o ninho.' : 'Calma. Estou devolvendo.', 2.4);
    this.spot({ at: DEN.clone().setY(0), r: 1.9, h: 1.8, label: 'Pegar o ovo', when: () => !this.carry, go: () => this.take() }); this.eggSpot = this.spots[this.spots.length - 1];
    this.spot({ at: NEST.clone().add(V(0, 0, 2.6)), r: 2.6, h: 2.6, label: 'Pôr o ovo no ninho', when: () => this.carry, go: () => this.home() });
    if (again) this.eggSpot.at.copy(this.eggPos);
  }
  take() { const g = this.g; this.carry = true; this.hpWas = g.player.hp; this.text = 'Carregue-o até o ninho'; g.audio.tone(520, 700, .3, .2, 'sine', { wet: .5 }); g.hud.call('Apare e esquive. Não leve golpe', GOLD, 1); }
  drop() { const g = this.g, P = g.player; this.carry = false; this.text = 'Pegue-o de novo'; this.eggPos.copy(P.pos).addScaledVector(yawDir(P.yaw), .8).setY(.42); this.eggSpot.at.set(this.eggPos.x, 0, this.eggPos.z); g.hud.call('O ovo cai', '#ff8a90', 1); g.audio.tone(300, 120, .4, .3, 'triangle'); g.fx.sparks(this.eggPos, GOLD, 14, 4); }
  home() {
    const g = this.g, B = this.B; this.carry = false; this.mode = 'home'; this.k = 1; this.text = 'Em casa'; this.eggPos.copy(NEST).setY(.95); this.spots = []; this.boss_ = 0; B.clearHaz(); g.clearHazards(); B.atk = null; B.inv = true; B.dead = true; B.set('yield', 'yield'); this.bow = 1; g.arena.calm(true); g.audio.music(-1); g.audio.bell(); g.impact(.7, '#fff0c0', this.eggPos); g.fx.burst(this.eggPos.clone().setY(1.6), { a: '#fff0a0', b: '#c98a18', hot: '#ffffff', style: 2 }, 1.6); g.hud.phaseCard('A tempestade se desfaz', 'O ovo voltou para casa'); close('mine', true);
    this.later(2.6, () => this.end({ line: 'Hoje não foi preciso matar nada.', hold: 4 })); this.shot(2.6, () => ({ pos: V(2.6, 2.6, -5.4), look: V(0, 1.3, -10.6), fov: 48 }));
  }
  /** beaten to the ground, it only gets up again */
  won() { const g = this.g, B = this.B; if (this.mode !== 'egg') return; B.dead = false; B.inv = false; B.execReady = false; B.hp = B.hpGhost = B.maxHp * .5; B.posture = 0; B.set('broken', 'broken'); g.audio.music(1); this.stunned = 1; if (!this.told) { this.told = 1; this.say('', 'Ele não morre nem para. Só quer o ovo de volta.', 3.2); } }
  seal(id) { return id === 'rifle' ? 'Balas não fazem nada nele' : ''; }
  fizzle() { const g = this.g; g.hud.call('Balas não fazem nada nele', '#d9cfc4', 1); g.audio.ui(2); }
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
    if (this.sleep > 0) { this.sleep = P.st === 'asleep' ? this.sleep - dt : 0; P.vel.set(0, 0, 0); if (Math.random() < dt * 5) f.add.emit({ p: P.rig.world('head').add(V(rand(-.2, .2), .25, 0)), v: V(.2, .7, 0), life: .9, s: .09, c: TEAR, pow: 1.4 }); if (this.sleep <= 0) { this.sorrow = .35; g.hud.call('Acordado', PALE, 1); if (P.st === 'asleep') P.toMove(); } }
    else { this.sorrow = clamp(this.sorrow + (wet ? T().sorrow * dt : -T().calm * dt)); if (this.sorrow >= 1) { this.sleep = T().sleep; g.hud.call('O sono o leva', TEAR); g.audio.tone(220, 90, 1.8, .3, 'sine', { a: .3, wet: .7 }); if (this.carry) this.drop(); P.set('asleep', 'hurt', { rate: .2 }); } }
    g.post.fx.dark = damp(g.post.fx.dark, this.sleep > 0 ? .55 : this.sorrow * .25, 4, dt);
    if (this.mode === 'egg' || this.mode === 'home') { this.k = this.mode === 'home' ? 1 : clamp(1 - Math.hypot(P.pos.x - NEST.x, P.pos.z - NEST.z) / 20); this.label = this.sorrow > .25 ? 'Tristeza' : 'Ovo'; if (this.sorrow > .25) this.k = this.sorrow; } else { this.k = this.sorrow; this.label = 'Tristeza'; this.text = this.pushed ? `Enxotado ${this.pushed} de 3` : 'Ache quem está chorando'; }
    if (this.carry) { this.pace = .82; if (P.hp < this.hpWas - .5 || P.st === 'hurt') this.drop(); this.hpWas = P.hp; if (this.carry) this.eggPos.copy(P.rig.world('chest')).addScaledVector(yawDir(P.yaw), .38).add(V(0, -.12, 0)); } else this.pace = this.roaming ? .8 : 0;
  }
  render(dt) { const s = this.sq; if (s.group.visible) { s.rig.pos.copy(this.sqPos); s.rig.yaw = this.sqYaw; s.update(dt); } this.egg.position.copy(this.eggPos); this.egg.rotation.z = this.carry ? Math.sin(this.g.time * 6) * .06 : 0; }
}
