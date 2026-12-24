// The fifth case: the Wendigo Primordial, in the snow.
//   the cold    its hide shrugs off blades. A blue stone, thrown with the grab button, takes it with 冷: the chest is open while the frost holds (the heroes' own cold does the same)
//   the troop   the Shogun's eighteen riders cross in three waves of six. Their lanes show red first: stand between them
//   the herd    buffalo in a wall from one side. Only the lee of a boulder is safe, and whatever else stands in the way is trampled, the Wendigo too
//   the cabin   the old man in it is not saved in time: once the creature is down the hero goes back to the door and finds him dead in the cellar
import * as THREE from 'three'; import { fighter } from '../../characters/roster.js'; import { NEUTRAL } from '../../anim/pose.js';
import { V, clamp, rand, pick, yawDir, smooth } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close } from './save.js';
import { ORES, BOULDERS, CABIN, TOTEM } from '../../world/hunts/snow.js'; import { Rider, Bison } from '../../characters/hunts/beasts.js'; import { ATTACKS } from '../attacks.js'; import { lights } from '../../vfx/vfx.js'; import { arc, h, fin, red } from './kit.js';
const T = () => TUNE.hunts.snow, ICE = '#8fe6ff', GOLD = '#ffd27a', ICEPAL = { a: '#8fe6ff', b: '#2a6cff', hot: '#f4fdff', style: 4 };

const troop = (B, g) => g.task?.troop(), herd = (B, g) => g.task?.herd();
const breath = (B, g) => { const f = g.fx, d = yawDir(B.yaw); for (let i = 0; i < 26; i++) f.nrm.emit({ p: B.pos.clone().addScaledVector(d, .8).setY(2.4), v: yawDir(B.yaw + rand(-.4, .4)).multiplyScalar(rand(6, 14)).add(V(0, rand(-3, 0), 0)), life: rand(.5, .9), s: rand(.2, .6), s1: 1.2, c: '#d8f4ff', t: 1 }); g.audio.noise(.8, .5, 3000, 600, { Q: 1 }); };
export const PRIMORDIAL_ATTACKS = {
  rake: ATTACKS.jab3, flurry: ATTACKS.flurry, kick2: ATTACKS.kick2, leap: { ...ATTACKS.leap, rings: [ATTACKS.leap.rings[0]] },
  pierce: { hits: [{ t: .88, kind: 'r', dmg: 26, s: arc(3.8, 34), heavy: 1 }], moves: [[.60, .88, .2, 40]], range: [3.5, 30], w: [2.4], dash: 1 },
  breath: { hits: [{ t: .95, kind: 'r', dmg: 18, s: arc(7.0, 32), heavy: 1 }], cues: [[.92, breath]], range: [2, 9], w: [2.2], tellAt: .2 },
  troop: { hits: [], cues: [[.5, troop]], range: [0, 30], w: [1.1] },
  herd: { hits: [], cues: [[.5, herd]], range: [0, 30], w: [.8] },
};
const FINDS = [
  { at: V(TOTEM.x + .6, 0, TOTEM.z + 1.4), name: 'O totem de ossos', text: 'Crânios enfiados um sobre o outro, com uma galhada de cervo no topo. Quem o fez queria prender algo, ou avisar onde ele mora.', hint: 'O antigo é duro como o inverno. O peito só se abre ao frio 冷.' },
  { at: V(-7.6, 0, 3.2), name: 'Uma pedra azul', text: 'Queima os dedos de tão fria, mesmo com luva. A grama em volta cria geada.', hint: 'Pegue uma pedra com o botão Pesado e arremesse com Agarrar.' },
  { at: V(6.4, 0, -5), name: 'Rastros', text: 'Cavalos ferrados, em coluna, dezoito pela contagem. E por baixo, cascos fendidos às centenas, todos na mesma direção.', hint: 'Os cavaleiros vêm em faixas: fique entre elas. Da manada, só atrás de um rochedo.' }];
/** the cellar is only the dark, high over the place (the camera never goes under the floor), with the old woodcutter lying in it */
const CELLAR = V(0, 60, 0), LAID = { ...NEUTRAL, h: [0, .2, -.4], hr: [-82, 0, 0], s: [-4, 0, 0], hd: [-6, 16, 0], R: [-.55, .14, -.55], L: [.34, .26, -.5], RF: [-.2, .02, .42, -14, -20], LF: [.24, .1, .44, 12, -10] };
export class SnowHunt extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'Geada 冷'; this.k = 0; this.text = 'Olhe em volta'; this.mode = 'look'; this.stone = false; this.frost = 0; this.riders = []; this.cows = []; this.shots = []; this.waves = 0; this.run_ = null; }
  begin() {
    const g = this.g, P = g.player; this.away(); this.build(); this.oldman = fighter('lenhador'); if ((g.huntSeen ||= {}).snow) { P.pos.set(0, 0, 3); P.yaw = Math.PI; return this.wake(true); }
    this.roam(); P.pos.set(0, 0, 11); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.audio.noise(4, .25, 500, 200, { Q: .7, a: 1.5 }); g.hud.phaseCard('O Primordial', 'Minnesota, fora de época'); this.lines([['', 'Neve, em agosto. E nem um pássaro, nem uma raposa.', 2.8], ['', 'A cabana está com o fogão apagado. Tomara que o velho esteja bem.', 2.8]]);
    for (const c of FINDS) this.spot({ at: c.at, h: 2, label: 'Examinar', go: () => clue(this, c.at, c) });
    this.spot({ at: V(-10, 0, -8), r: 2, h: 2.4, label: 'Abrir a cabana', go: () => this.wake() });
  }
  build() { if (this.riders.length) return; const g = this.g; this.riders = (g.riders ||= Array.from({ length: 6 }, () => new Rider())); this.cows = (g.bison ||= Array.from({ length: 10 }, () => new Bison())); for (const x of [...this.riders, ...this.cows]) { this.add(x.group); x.group.visible = false; x.on = false; } }
  wake(again) {
    const g = this.g, P = g.player, B = this.B; g.huntSeen.snow = 1; this.mode = 'fight'; this.spots = []; this.text = 'O couro desvia lâminas'; this.fight('O Wendigo Primordial', 'O primeiro inverno'); this.loose(V(-4, 0, -7), undefined, 2.4); g.audio.roar(); g.audio.tone(70, 36, 1.6, .5, 'sawtooth', { a: .2, wet: .8 }); g.shake(.8); g.arena.setPhase(1); g.fx.puff(B.pos.clone().setY(1), '#e4ecf6', 30, 2.2, 8, 1, 1.4); this.say('', again ? 'Primeiro o frio. Depois o peito.' : 'Esse não é filhote. Preciso de algo mais frio que ele.', 2.6); this.troopT = T().first; this.herdT = 99;
    ORES.forEach((p, i) => this.spot({ at: V(p.x, 0, p.z + .3), r: 1.8, h: 1.4, label: 'Pegar uma pedra fria 冷', when: () => !this.stone && !(this.spent?.[i] > 0), go: () => this.take(i) }));
  }
  take(i) { const g = this.g; this.stone = true; (this.spent ||= [0, 0, 0])[i] = T().regrow; g.arena.ores[i].visible = false; g.audio.tone(1400, 2200, .25, .2, 'triangle', { wet: .6 }); g.fx.glass(g.player.chest(), ICEPAL, 10, 4); g.hud.hint('Uma pedra de frio. Agarrar arremessa', ICE, 1); }
  use(I) {
    if (this.stone && I?.buffered('grab') && !this.g.cine && ['move', 'dodge', 'attack', 'parry'].includes(this.g.player.st)) { I.consume('grab'); this.throw_(); return true; }
    return super.use(I);
  }
  hint() { return this.stone && this.B.pos.distanceTo(this.g.player.pos) < 14 ? 'grab|Arremessar a pedra fria' : null; }
  throw_() {
    const g = this.g, P = g.player, B = this.B; this.stone = false; const from = P.chest(), to = B.gone ? from.clone().addScaledVector(yawDir(P.yaw), 14) : null; P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); P.toMove(); P.an.play(P.clips.heavy || P.clips.l1, { rate: 1.7 }); g.audio.swing(1);
    const w = g.fx.orb(ICEPAL), p = from.clone(); let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; const aim = to || B.rig.world('chest'), d = aim.clone().sub(p), L = d.length(); p.addScaledVector(d.normalize(), Math.min(L, 24 * dt)); w.set(p, .34, 1); if (Math.random() < dt * 40) g.fx.glass(p, ICEPAL, 1, 2); if (!B.gone && L < .9) { this.freeze_(); return false; } return t < 1.4; }, end: () => w.end() });
  }
  freeze_() { const g = this.g, B = this.B; B.chill(T().frost); B.posture = Math.min(99, B.posture + 30); B.react('break', g.player.toBoss(), { force: 1 }); g.audio.glass(1.4); g.shake(.5); g.hitstop(.12); g.impact(.6, ICE, B.rig.world('chest')); g.hud.call('冷 O peito está aberto', ICE); this.froze = (this.froze || 0) + 1; if (this.froze === 1) this.say('', 'Pegou nele. Agora, no peito!', 2.2); }
  /** three waves of six, lanes drawn before they pass */
  troop() { if (this.waves > 0) return; const g = this.g; this.waves = 3; this.waveT = 0; this.side = pick([-1, 1]); g.audio.tone(146, 146, 1.4, .3, 'sawtooth', { a: .2, wet: .8 }); g.audio.tone(220, 196, 1.4, .2, 'square', { a: .3, wet: .8 }); g.hud.call("A tropa do Xogum", '#ff8a90', 1); if (!this.told) { this.told = 1; this.say('', 'Dezoito cavaleiros. Entre as linhas vermelhas!', 2.2); } }
  wave() {
    const g = this.g, P = g.player, dir = this.side *= -1, off = clamp(P.pos.z + rand(-.6, .6), -9, 9), gap = 3.4, D = T().rider; this.waves--;
    this.riders.forEach((r, i) => { const z = off + (i - 2.5) * gap + gap / 2 - (i === 2 ? gap / 2 : 0); r.on = true; r.hit = false; r.group.visible = true; r.z = z; r.vx = dir * D.v; r.x = -dir * (D.v * D.warn + 3 + rand(0, 1.5)); r.gallop = 1; const ln = g.fx.beam({ a: '#ff2a3c', b: '#7a0010', hot: '#ffd0d0', style: 3 }); ln.set(V(-17, 0, z), Math.PI / 2, 34, D.w, .2); this.later(D.warn + .7, () => ln.end()); });
    g.audio.noise(D.warn + 1.4, .4, 90, 420, { Q: 1.2, a: D.warn });
  }
  herd() {
    if (this.stampede > 0) return; const g = this.g, H = T().herd, f = g.fx; const dir = this.hdir = pick([-1, 1]); this.stampede = H.warn + 3.2; this.hHit = false; this.hBoss = false; g.audio.noise(H.warn + 2.5, .7, 60, 260, { Q: 1, a: H.warn, wet: .4 }); g.hud.hint('A manada! Atrás de um rochedo', '#ff8a90'); this.say('', 'Búfalos! Atrás de uma pedra!', 2.2);
    for (let z = -13; z <= 13; z += 2.2) { const ln = f.beam({ a: '#ff2a3c', b: '#7a0010', hot: '#ffd0d0', style: 3 }); ln.set(V(-17, 0, z), Math.PI / 2, 34, .5, .2); this.later(H.warn, () => ln.end()); } for (const [x, z, r] of BOULDERS) { const c = V(x + dir * (r + 1.1), 0, z); f.ring(GOLD, c, 1.2, 1.2, H.warn + 1.6, { w: .14, pow: 1.4 }); f.ring(GOLD, c, .1, 1.2, H.warn + 1.6, { w: .5, pow: .7 }); }
    this.cows.forEach((c, i) => { c.on = true; c.group.visible = true; let z = -12.6 + i * 2.8 + rand(-.3, .3); for (const [bx, bz, r] of BOULDERS) if (Math.abs(z - bz) < r + .5) c.around = [bx, bz, r, z < bz ? -1 : 1]; c.z0 = z; c.x = -dir * (18 + H.v * H.warn + rand(0, 4)); c.vx = dir * H.v * rand(.94, 1.08); });
  }
  /** is p in the lee of a boulder, seen from where the herd comes */
  lee(p) { return BOULDERS.some(([x, z, r]) => Math.abs(p.z - z) < r + .25 && (p.x - x) * this.hdir > 0 && (p.x - x) * this.hdir < r + 3.2); }
  run(dt) {
    this.once('in', 0, () => this.begin()); tickClue(this, dt); const g = this.g, P = g.player, B = this.B, f = g.fx; if (this.mode === 'look') return this.away(); if (this.mode === 'after') return;
    this.spent?.forEach((t, i) => { if (t > 0 && (this.spent[i] = t - dt) <= 0) g.arena.ores[i].visible = true; });
    this.frost = B.chillT; this.k = this.frost > 0 ? this.frost / T().frost : 0; this.label = 'Geada 冷'; this.text = this.frost > 0 ? 'Ataque o peito' : this.stone ? 'Agarrar: arremesse' : 'Pegue uma pedra azul';
    if (this.frost > 0 && Math.random() < dt * 24) f.nrm.emit({ p: B.rig.world(pick(['chest', 'hips', 'haL', 'haR', 'head'])), v: V(rand(-.3, .3), rand(-.2, .4), rand(-.3, .3)), life: rand(.5, .9), s: rand(.08, .2), c: '#cfeeff', t: 1 });
    // the troop comes by itself as well, and so does the herd
    if ((this.troopT -= dt) < 0) { this.troopT = T().troopEvery; this.troop(); if (this.herdT > 50) this.herdT = T().herdEvery * .5; } if (this.herdT < 50 && (this.herdT -= dt) < 0 && !(this.waves > 0)) { this.herdT = T().herdEvery; this.herd(); }
    if (this.waves > 0 && (this.waveT -= dt) < 0) { this.waveT = T().rider.gap; this.wave(); }
    for (const r of this.riders) if (r.on) { r.x += r.vx * dt; if (Math.random() < dt * 14 && Math.abs(r.x) < 16) f.puff(V(r.x, .2, r.z), '#e4ecf6', 2, 1.1, 2.4, .5, .6); if (!r.hit && Math.abs(P.pos.x - r.x) < 1.3 && Math.abs(P.pos.z - r.z) < T().rider.w / 2 + .15 && P.alt < 1.2) { if (P.receive({ kind: 'r', dmg: T().rider.dmg, heavy: 1, src: V(r.x - r.vx * .2, 0, r.z) }) !== 'none') r.hit = true; } if (r.x * Math.sign(r.vx) > 24) { r.on = false; r.group.visible = false; } }
    this.stampede -= dt; for (const c of this.cows) if (c.on) { c.x += c.vx * dt; let z = c.z0; if (c.around) { const [bx, , r, s] = c.around, near = clamp(1 - Math.abs(c.x - bx - this.hdir * 1.4) / (r + 4.5)); z += s * near * (r + 1.0); } c.z = z; if (Math.random() < dt * 10 && Math.abs(c.x) < 16) { f.puff(V(c.x, .2, z), '#e4ecf6', 3, 1.5, 3, .7, .8); g.shake(.02); }
      if (!this.hHit && Math.abs(P.pos.x - c.x) < 1.4 && Math.abs(P.pos.z - z) < 1.7 && !this.lee(P.pos) && P.alt < 1.4) { if (P.receive({ kind: 'r', dmg: T().herd.dmg, heavy: 1, src: V(c.x - c.vx * .2, 0, z) }) !== 'none') this.hHit = true; }
      if (!this.hBoss && !B.gone && B.hittable && Math.abs(B.pos.x - c.x) < 1.6 && Math.abs(B.pos.z - z) < 1.8 && !this.lee(B.pos)) { this.hBoss = true; B.damage(T().herd.boss, 0, { heavy: 1 }); B.react('blast', V(this.hdir, 0, 0), { force: 1, speed: 12 }); g.hud.call('Pisoteado', GOLD, 1); }
      if (c.x * Math.sign(c.vx) > 24) { c.on = false; c.group.visible = false; c.around = null; } }
  }
  won() {
    if (this.done.won) return; this.done.won = 1; const g = this.g; this.boss_ = 0; this.waves = 0; this.stampede = 0; this.stone = false; this.lines_ = []; this.fought = g.fightT; for (const x of [...this.riders, ...this.cows]) { x.on = false; x.group.visible = false; } close('snow'); g.clearHazards(); g.audio.music(-1); g.arena.setPhase(0); g.hud.talk();
    this.later(2.6, () => {
      this.mode = 'after'; this.spots = []; this.label = 'A cabana'; this.text = 'Desça ao porão'; this.k = 0; this.roam(); this.solo = true; if (g.player.st !== 'move') g.player.toMove(); this.say('', 'A cabana. O velho não apareceu.', 3);
      this.spot({ at: V(-10, 0, -8), r: 2.4, h: 2.4, label: 'Descer ao porão', go: () => this.cellar() });
    });
  }
  /** the screen goes dark, shows him for as long as two lines take, and comes back to the snow */
  async cellar() {
    const g = this.g; this.spots = []; this.hush = true; g.cine = true; g.hud.dark(true); const old = await this.oldman; if (g.task !== this) return;
    this.later(.9, () => {
      this.roam(false); g.lock = false; this.old = old; const room = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: '#07060b', side: THREE.BackSide, fog: false })); room.position.copy(CELLAR); this.room = this.add(room);
      this.add(old.group); old.group.visible = true; old.rig.pos.copy(CELLAR); old.rig.yaw = 0; old.steel(false); old.u.uFace.value = 6; old.flash('#05060e', .42, 0); for (const c of old.cloths) c.ready = false;
      g.hud.dark(false); this.shot(99, t => ({ pos: V(1.9 - Math.min(t % 100, 9) * .02, 62.1, 1.1), look: V(0, 59.85, -.35), fov: 44, kp: 3 })); g.camPos.set(1.9, 62.1, 1.1); g.camLook.set(0, 59.85, -.35); g.audio.tone(196, 185, 3.5, .12, 'sine', { a: .8, wet: .9 });
      this.lines([['', 'É o velho lenhador.', 2.6], ['', 'Chegamos tarde.', 2.6]]);
    });
    this.later(7.2, () => g.hud.dark(true));
    this.later(8.4, () => {
      this.shotT = 0; this.drop(); g.fightT = this.fought; const P = g.player; P.pos.set(-9.4, 0, -7.4); P.yaw = Math.atan2(-1, -.8); this.outCam = { pos: V(-4.6, 2.6, -3.6), look: V(-12, 1.4, -9.6), fov: 52, kp: 3 }; g.camPos.copy(this.outCam.pos); g.camLook.copy(this.outCam.look); g.hud.dark(false); this.end({ line: 'A neve está virando chuva.', hold: 4.6, card: ['O inverno se quebra', 'Ele não se levanta'] });
    });
  }
  drop() { if (!this.old) return; this.old.group.visible = false; this.old.u.uFlash.value = 0; this.g.scene.remove(this.old.group); this.room.visible = false; this.old = null; }
  dispose() { this.drop(); super.dispose(); }
  render(dt) { this.old?.update(dt, LAID); for (const r of this.riders) if (r.on) { r.rig.pos.set(r.x, 0, r.z); r.rig.yaw = Math.sign(r.vx) * Math.PI / 2; r.update(dt); } for (const c of this.cows) if (c.on) { c.rig.pos.set(c.x, 0, c.z); c.rig.yaw = Math.sign(c.vx) * Math.PI / 2; c.update(dt); } }
}
/** the old one: blades barely mark it, until the cold has it; then every blow finds the chest */
export const HIDE = { damage(d, post, o) { const T_ = TUNE.hunts.snow; Object.getPrototypeOf(this).damage.call(this, this.chillT > 0 ? d * T_.chest : d * T_.hide, post, o); if (!(this.chillT > 0) && this.st === 'idle' && Math.random() < .08) this.g.hud.hint('O couro está duro de gelo. Precisa do 冷', '#d9cfc4', 1); } };
