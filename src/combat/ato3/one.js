// Ato III, capítulo 3.8, "The One": o que a bíblia pede por cima da luta que já existe (combat/square.js e combat/one.js).
//   Olho        ele ergue o herói para queimá-lo; o herói abre a guarda dele no instante certo e o Templário Miguel fura o olho esquerdo
//   Despertar   com um olho só, ele sobe de fúria, e o grupo responde: correntes de água na Adella, o leão de fogo no Kaiser, o campo de
//               vento no Mikhail, os raios dourados no Thomas
//   Aliados     Miguel, Gabriel, o Caçador, Alice, Harry, Dean, Azrael e Sakura: o segundo botão de parceiro chama um de cada vez
//   Cataclismo  a terra do Gadreel, a água da Adella, o fogo do Kaiser, o vento do Mikhail e o raio do Thomas, um anel cada um; três bons
//               bastam. As chamas do Musashi e do Satan fecham
import * as THREE from 'three'; import { celChar, outlineChar } from '../../render/cel.js'; import { prop } from '../../characters/props.js';
import { V, clamp, damp, lerp, rand, smooth, yawDir, TAU } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { PAL, lights } from '../../vfx/vfx.js';
import { Scene, Beat, Actor, FIRE, WIND, GALE, BLAZE, EYE } from '../cataclysm.js'; import { Hunter } from '../hunter.js';
import { playerClips, stanceOf, styleOf } from '../../anim/playerClips.js'; import { kaiserClips, KS } from '../../anim/kaiserClips.js'; import { oneClips } from '../../anim/oneClips.js';
import { fightingAs } from '../gear.js'; import { Ember } from '../../characters/kaiser.js'; import { waterChains, fireLion, earth } from '../../characters/ato3/despertar.js';

export const GOLD = { a: '#ffd23e', b: '#8a5a08', hot: '#fff6cc', style: 0 }, WATER = { a: '#3aa8ff', b: '#0a3a78', hot: '#d8f4ff', style: 2 }, EARTH = { a: '#b08a58', b: '#4a3420', hot: '#ffe8c0', style: 0 },
  HOLY = { a: '#fff0c0', b: '#a87a20', hot: '#ffffff', style: 0 }, DARKFIRE = { a: '#7a0c18', b: '#140004', hot: '#ff5a40', style: 1 }, AMBER = { a: '#ff7a14', b: '#7a2a00', hot: '#ffe0a0', style: 1 };
export const NAMES = { miguel: 'Templário Miguel', gabriel: 'Gabriel', hunter: 'Caçador', alice: 'Alice', harry: 'Harry', dean: 'Dean', azrael: 'Azrael', sakura: 'Sakura', andromeda: 'Adella', kaiser: 'Kaiser', gadreelaliado: 'Gadreel', musashi: 'Musashi', satan: 'Satan', mikhail: 'Mikhail', thomas: 'Thomas' };
const PALS = { miguel: HOLY, gabriel: { a: '#c8ccd8', b: '#3a3c48', hot: '#ffffff', style: 2 }, alice: { a: '#f0e4ff', b: '#6a4a90', hot: '#ffffff', style: 2 }, harry: { a: '#d88a5a', b: '#5a2a10', hot: '#ffe0c0', style: 0 }, dean: { a: '#8ae0ff', b: '#14547a', hot: '#eefcff', style: 2 }, sakura: { a: '#c06aff', b: '#4a1490', hot: '#f6e6ff', style: 0 }, andromeda: WATER, gadreelaliado: EARTH, musashi: AMBER, satan: DARKFIRE };
for (const id in PALS) PAL[id] ||= PALS[id];
/** o que cada figura do capítulo precisa: os modelos que as batalhas carregam */
export const ELENCO = ['miguel', 'gabriel', 'hunter', 'alice', 'harry', 'dean', 'azrael', 'sakura', 'andromeda', 'kaiser', 'gadreelaliado', 'musashi', 'satan', 'shinkai', 'thomas', 'mikhail'];
/** com que golpes cada convidado se mexe, e a lâmina que leva quando o modelo não traz uma */
const MOVES = { miguel: 'katana', gabriel: 'katana', harry: 'katana', dean: 'katana', azrael: 'katana', musashi: 'katana', gadreelaliado: 'sword', andromeda: 'brawl', sakura: 'brawl', satan: 'brawl', alice: 'brawl' };
const BLADE = { miguel: 'rapier', gabriel: 'adaga' };

/** a lâmina na mão de quem não traz uma no modelo: segue o punho, como a arma de um lutador */
function hold(fig, id) {
  if (fig.blade_) return; const B = fig.blade_ = [new THREE.Mesh(prop(id).geo, celChar(fig.u)), new THREE.Mesh(prop(id).geo, outlineChar({ ...fig.u, uOut: { value: .0045 } }))];
  for (const m of B) { m.matrixAutoUpdate = false; m.frustumCulled = false; fig.group.add(m); } B[0].layers.enable(2);
  const base = fig.update.bind(fig); fig.update = (dt, pose) => { base(dt, pose); for (const m of B) { m.matrix.copy(fig.rig.weapon.m); m.matrixWorldNeedsUpdate = true; } };
}
/** um convidado pronto para atuar numa cena ou na luta */
export function guest(g, id, at, yaw) {
  const P = g.player; let a;
  if (id === 'kaiser') a = new Actor(g, g.figs.kaiser, kaiserClips, KS, { freq: 1.8, stride: .37, lean: 14 }, FIRE);
  else if (id === 'mikhail' || id === 'thomas' || id === 'shinkai') { const mv = fightingAs(id).moves; a = new Actor(g, g.figs[id], playerClips(mv, id), stanceOf(id, mv), styleOf(id, mv), PAL[id]); }
  else { const mv = MOVES[id], fig = g.figs[id]; if (BLADE[id]) hold(fig, BLADE[id]); a = new Actor(g, fig, playerClips(mv, id), stanceOf(id, mv), styleOf(id, mv), PAL[id]); }
  a.id = id; a.pos.copy(at); a.yaw = yaw; a.alt = 0; if (a.fig !== P.fig) a.rig.pos.y = 0; return a;
}
const play = (a, k) => a.an.play(a.clips[k] || a.clips.heavy, k === 'heavy' || k === 'thrust' ? { hits: [] } : {});
const puff = (g, p, col) => { g.fx.puff(p.clone().setY(1), '#efe9df', 6, .9, 2, .6); g.fx.ring(col, p, .3, 2.6, .35, { w: .18 }); };
/** o lado esquerdo dele, visto por ele mesmo */
const leftOf = yaw => V(Math.cos(yaw), 0, -Math.sin(yaw));
/** verdadeiro quando p está do lado do olho que Miguel furou */
export const blindSide = (B, p) => (p.x - B.pos.x) * Math.cos(B.yaw) - (p.z - B.pos.z) * Math.sin(B.yaw) > 0;

// ================================================================================================================ o olho esquerdo
export class Olho extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player; this.C = this.center(8); g.clearHazards(); g.duel.shut(); P.pending = null; P.alt = P.valt = 0; P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.fig.u.uFace.value = 2; P.awake > 0 && (P.awake = Math.max(P.awake, 6)); B.pos.copy(this.C); B.alt = B.valt = 0; B.dead = false; B.inv = true; B.seize('scene', 'hold'); B.vel.set(0, 0, 0); B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); this.d = yawDir(B.yaw); this.s = leftOf(B.yaw); B.burn_ = 9; B.fig.u.uFace.value = 1; g.audio.roar(); g.audio.guard(); g.shake(.6); g.impact(.6, EYE.hot, B.rig.world('chest')); g.fx.ring(EYE.a, B.pos, .5, 6, .5, { w: .2 }); g.audio.music(-1);
  }
  get spot() { return this.C.clone().addScaledVector(this.s, .8).addScaledVector(this.d, -1.8); }
  step(dt) {
    const { g, B } = this, P = g.player, t = this.t += dt, f = g.fx, M = this.miguel; if (!this.out) { P.pos.copy(B.pos).addScaledVector(this.d, 1.02); P.yaw = B.yaw + Math.PI; P.vel.set(0, 0, 0); P.alt = damp(P.alt, .62, 9, dt); B.yaw = Math.atan2(this.d.x, this.d.z); const e = B.eyes(); if (Math.random() < dt * (20 + t * 40)) { const q = e[Math.random() < .5 ? 0 : 1], o = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(.7); f.add.emit({ p: q.clone().add(o), v: o.multiplyScalar(-3), life: .22, s: .07, c: EYE.a, pow: 2 }); } g.shake(dt * t * .5); }
    this.once('say', .3, () => g.hud.talk('The One', 'Olhe para mim enquanto queima.')); this.once('tone', .7, () => g.audio.tone(180, 1100, 2.1, .16, 'sawtooth', { a: .8, wet: .5 }));
    this.once('miguel', .9, () => { const p = this.spot, a = this.miguel = guest(g, 'miguel', p, Math.atan2(B.pos.x - p.x, B.pos.z - p.z)); play(a, 'charge'); puff(g, p, HOLY.a); lights.flash(p.clone().setY(1.4), HOLY.a, 12, .5, 1.6); g.audio.vanish(); g.hud.talk('Templário Miguel', 'Vire o rosto dele para cá. O olho é meu.'); });
    this.once('beat', 2.4, () => { g.hud.talk(); this.task.prompt = 'heavy|Vire o rosto dele quando o anel fechar'; this.task.beat = new Beat('heavy', TUNE.one.beat.eye, 'eye' + this.task.tries); g.input.flush(); }); this.play(dt);
    if (!this.out) return;
    if (this.good) {
      const u = clamp((t - this.out - .06) / .24); if (M) { M.pos.lerpVectors(this.spot, B.pos.clone().addScaledVector(this.s, 1.0).addScaledVector(this.d, .15), smooth(0, 1, u)); M.alt = Math.sin(u * Math.PI * .5) * .45 * (1 - clamp((t - this.out - .8) / .4)); M.yaw = Math.atan2(B.pos.x - M.pos.x, B.pos.z - M.pos.z); M.rig.pos.y = M.alt; }
      this.once('stab', this.out + .3, () => this.stab()); this.once('scream', this.out + .58, () => { B.an.play(oneClips.blinded); g.audio.roar(); });
      this.once('back', this.out + 1.2, () => { if (M) { play(M, 'awaken'); M.pos.addScaledVector(this.s, .8); } }); this.once('card', this.out + 1.1, () => g.hud.phaseCard('Metade da luz dele se foi', 'Um Olho')); if (t > this.out + 2.7) this.done();
    } else if (t > this.out + .9) this.done();
  }
  beatDone(good) {
    const { g, B } = this, P = g.player, f = g.fx; this.out = this.t; this.good = good; this.task.prompt = null; const M = this.miguel;
    if (good) { P.set('ult'); P.an.play(P.clips.heavy, { t: Math.max(0, P.H.heavy[1] - .05), blend: .03 }); P.fig.u.uFace.value = 1; B.an.play(B.C.clips.stagA); g.audio.hit(1, P.mv); g.hitstop(.08); g.shake(.4); f.sparks(B.rig.world('head'), P.pal.a, 20, 10); if (M) play(M, 'thrust'); g.audio.swing(1); return; }
    f.burst(P.chest(), EYE, 2.2); lights.flash(P.chest(), EYE.a, 26, .6, 2); g.audio.zap(1.2); g.audio.boom(1); g.shake(.8); g.impact(1, EYE.hot, P.chest()); P.toMove(); P.inv = 0; P.takeHit({ dmg: Math.min(TUNE.one.beat.burn, (P.hp - 1) / g.diff.dmg), heavy: 1, src: B.pos.clone() }); B.an.play(oneClips.slamDown); if (M) { play(M, 'hurt'); M.pos.addScaledVector(this.s, 1.2); puff(g, M.pos, HOLY.a); } g.hud.call('Cedo ou tarde demais', '#ff8a90', 1);
  }
  /** a lâmina de Miguel no olho esquerdo */
  stab() {
    const { g, B } = this, f = g.fx, e = B.eyes()[1]; B.blinded(); B.seize('scene', 'recoil'); B.vel.set(0, 0, 0);
    f.star(e, '#ffffff', 3.4, .22, 3); f.star(e, HOLY.a, 5, .3, 2); f.sparks(e, EYE.a, 60, 14, { life: .7 }); f.splash(e, 16, 5); f.ring(HOLY.a, e, .1, 3.6, .4, { up: true, face: this.s, w: .16 }); f.burst(e, HOLY, 1.4); lights.flash(e, HOLY.a, 26, .6, 2); g.audio.break_(); g.hitstop(.24); g.slow(.3, .7); g.impact(1, '#ffffff', e); g.shake(.8); g.input.rumble(1, 1, 400); g.combo.hit(200);
  }
  done() { const { g, B, task } = this, P = g.player; B.inv = B.dead = false; B.burn_ = 0; if (P.st === 'ult') P.toMove(); P.inv = Math.max(P.inv, .8); B.fig.u.uFace.value = 0; g.input.flush(); this.end(); task.over_scene(); if (this.good) { task.halved(); task.sc = new Despertar(task); g.cine = true; } else { task.tries++; task.wait = TUNE.one.beat.again; B.recover(.4); } g.audio.music(3); }
  end() { this.miguel?.hide(); this.miguel = null; this.task.beat = null; }
  render(dt) { this.miguel?.render(dt); }
  /* side on, so that neither body hides the other's face: from his right while Miguel comes in beyond him, from his left for the blade */
  cam() {
    const { B, d, s, t } = this, h = B.rig.world('head'), mid = h.clone().addScaledVector(d, .5), from = (kd, ks, y) => h.clone().addScaledVector(d, kd).addScaledVector(s, ks).setY(y);
    if (this.out && this.good) return { pos: from(-.1, 3.3, h.y + .3), look: h.clone().addScaledVector(d, .3).setY(h.y - .3), fov: 48, kp: 14 };
    if (this.out) return { pos: from(1.0, -3.4, 1.5), look: mid.setY(h.y - .3), fov: 48, kp: 9 };
    if (t < .9) return { pos: from(1.1, -2.7, h.y + .05), look: mid.setY(h.y - .1), fov: 46, kp: t < .05 ? 60 : 7 };
    const u = smooth(.9, 3.6, t); return { pos: from(lerp(1.5, .8, u), lerp(-3.4, -2.6, u), h.y + .2), look: mid.addScaledVector(s, .6).setY(h.y - .25), fov: 48, kp: 6 };
  }
}

// ================================================================================================================ o despertar
const WAKE = [['andromeda', 'Adella', 'Correntes de água'], ['kaiser', 'Kaiser', 'O leão de fogo'], ['mikhail', 'Mikhail', 'Um campo de vento'], ['thomas', 'Thomas', 'Raios dourados']], SHOT = 1.9;
export class Despertar extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player; g.clearHazards(); g.duel.shut(); P.pending = null; P.alt = P.valt = 0; P.toMove(); P.vel.set(0, 0, 0); B.inv = true; B.alt = B.valt = 0; B.seize('scene', 'recoil'); B.vel.set(0, 0, 0);
    this.C = this.center(6); B.pos.copy(this.C); this.was = P.pos.clone(); const d = V(P.pos.x - this.C.x, 0, P.pos.z - this.C.z); this.d = d.lengthSq() > .1 ? d.normalize() : V(0, 0, 1); B.yaw = Math.atan2(this.d.x, this.d.z); this.cast = {}; this.k = -1; this.held = 0;
  }
  spot(i) { const s = V(this.d.z, 0, -this.d.x), p = this.C.clone().addScaledVector(this.d, 3.6 + (i % 2) * .5).addScaledVector(s, (i - 1.5) * 2.9); if (p.length() > this.g.arenaR - 1.5) p.setLength(this.g.arenaR - 1.5); return p; }
  step(dt) {
    const { g, B } = this, P = g.player, f = g.fx, t = this.t += dt, k = Math.min(WAKE.length - 1, Math.floor((t - .4) / SHOT)); P.vel.set(0, 0, 0); P.inv = .3; B.yaw = Math.atan2(this.d.x, this.d.z); B.burn_ = 1;
    this.once('set', 0, () => { if (!WAKE.some(([id]) => id === P.id)) { P.pos.copy(this.C).addScaledVector(this.d, -3.2); P.yaw = Math.atan2(this.d.x, this.d.z); } /* out of the way of the four shots */ WAKE.forEach(([id], i) => { const p = this.spot(i), yaw = Math.atan2(this.C.x - p.x, this.C.z - p.z); if (id === P.id) { P.pos.copy(p); P.yaw = yaw; this.cast[id] = P; } else this.cast[id] = guest(g, id, p, yaw); }); g.hud.talk('', 'Com um olho só, ele não recua. O grupo desperta.'); });
    if (k >= 0 && k !== this.k && t >= .4) { this.k = k; this.wake(k); }
    if (this.cast.andromeda) this.chains?.step(dt); this.cast.kaiser?.ember?.step(dt);
    if (this.lionAt != null) { const u = (t - this.lionAt) / SHOT, a = this.cast.kaiser; if (a && u < 1) this.lion.set(a.pos.clone().addScaledVector(yawDir(a.yaw), -.5).setY(2.5 + u * .25), a.yaw, 1.8 + u * .5, Math.min(1, u * 5) * clamp((1 - u) * 3)); else this.lion.set(B.pos, 0, 1, 0); }
    const w = this.cast.mikhail; if (w && k >= 2 && Math.random() < dt * 22) f.arc(WIND, w.pos.clone().setY(rand(.2, 1.9)), rand(TAU), rand(-.3, .3), rand(1.1, 1.9), .4, Math.random() < .5 ? 1 : -1);
    const h = this.cast.thomas; if (h && k >= 3 && Math.random() < dt * 16) { const c = h.pos.clone().setY(1.1); f.bolt(c, c.clone().add(V(rand(-1.4, 1.4), rand(-1, 1.6), rand(-1.4, 1.4))), GOLD.a, .05, .18, .5); }
    this.held = g.input.held('charge') ? this.held + dt : 0; g.hud.skip(clamp(this.held / TUNE.walk.skip));
    if (t > .4 + SHOT * WAKE.length + .3 || this.held >= TUNE.walk.skip) this.done();
  }
  wake(k) {
    const { g } = this, f = g.fx, [id, who, what] = WAKE[k], a = this.cast[id], p = a.pos; g.hud.talk(); g.hud.phaseCard(who, what); puff(g, p, (PAL[id] || FIRE).a); if (a !== g.player) play(a, 'awaken'); else a.an.play(a.clips.awaken || a.clips.charge);
    lights.flash(p.clone().setY(1.4), [WATER, FIRE, WIND, GOLD][k].a, 16, .7, 1.8); g.shake(.35);
    if (id === 'andromeda') { this.chains ||= waterChains(a.fig, g.scene); this.chains.anchor(this.chains.ends); this.chains.prender(p, a.yaw); g.audio.splash(1); f.tornado(WATER, p.clone(), 1.1, 2.6, 1.6); }
    if (id === 'kaiser') { this.lion ||= fireLion(g.scene); this.lionAt = this.t; a.ember = g.ember ||= new Ember(g); a.ember.on(a.fig); f.burst(p.clone().setY(1), FIRE, 1.6); g.audio.roar(); }
    if (id === 'mikhail') { f.tornado(GALE, p.clone(), 1.9, 3.6, 1.8); g.audio.noise(1.6, .4, 300, 2600, { Q: .8, a: .2, wet: .5 }); }
    if (id === 'thomas') { for (let i = 0; i < 8; i++) f.bolt(p.clone().add(V(rand(-2, 2), 12, rand(-2, 2))), p.clone().setY(rand(.2, 1.8)), i % 2 ? GOLD.a : '#ffffff', .1, .45, 1); g.audio.thunder(1); }
  }
  done() { const { g, B, task } = this, P = g.player; if (this.did.done) return; this.did.done = 1; this.end(); P.pos.copy(this.was); g.hud.talk(); g.hud.skip(0); B.inv = false; P.inv = 1.2; task.wake(); g.input.flush(); task.over_scene(); B.recover(.6); }
  end() { for (const c of Object.values(this.cast)) if (c !== this.g.player) { c.hide?.(); c.ember?.off(); } this.cast = {}; this.chains?.dispose(); this.chains = null; this.lion?.dispose(); this.lion = null; this.lionAt = null; }
  render(dt) { for (const c of Object.values(this.cast)) if (c !== this.g.player) c.render(dt); }
  cam() {
    const { C, t } = this, k = clamp(this.k, 0, 3), a = this.cast[WAKE[k][0]]; if (!a || t < .4) return { pos: C.clone().addScaledVector(this.d, 9).setY(3), look: C.clone().setY(1.6), fov: 52, kp: 6 };
    const u = clamp((t - .4 - k * SHOT) / SHOT), d = V(C.x - a.pos.x, 0, C.z - a.pos.z).normalize(), s = V(d.z, 0, -d.x), lion = k === 1; return { pos: a.pos.clone().addScaledVector(d, (lion ? 4.6 : 3.4) - u * .5).addScaledVector(s, 1.1).setY(lion ? 1.2 : 1.3), look: a.pos.clone().setY(lion ? 1.9 : 1.2), fov: 48, kp: u < .05 ? 60 : 8 };
  }
}

// ================================================================================================================ os aliados
/** a fila do botão, um por vez. os dois despertos entram na frente depois do Despertar */
const FILA = ['gabriel', 'azrael', 'hunter', 'sakura', 'harry', 'dean', 'alice'];
const BUSY = ['phase', 'kneel', 'yield', 'dying', 'exec', 'execDown', 'scene', 'clash', 'rush', 'held', 'burst'];
/** quem alcança alguém no ar */
const AIR = ['hunter', 'harry', 'andromeda'];
/** número de cada ajuda: dano e postura */
export const HELP = { gabriel: [110, 34], azrael: [170, 18], sakura: [70, 48], harry: [70, 40], dean: [70, 16], andromeda: [90, 24], kaiser: [200, 36], chains: 2.6, chill: 8 };
export class Aliados {
  constructor(g, task) { this.g = g; this.task = task; this.hunter = new Hunter(g); this.queue = [...FILA]; this.act = null; this.chains = null; this.hold = 0; }
  /** o que o medalhão mostra */
  get next() { return this.queue[0]; }
  get busy() { return this.act || this.hunter.on; }
  wake() { this.queue.unshift('andromeda', 'kaiser'); }
  /** @returns false se não há o que fazer agora */
  call() {
    const g = this.g, B = g.boss; if (this.busy || B.dead || B.inv || BUSY.includes(B.st)) return false; const up = B.st === 'fly';
    let id = this.queue[0]; if (id === 'alice' && !this.task.folk.some(c => c.held && !c.lost)) { this.queue.push(this.queue.shift()); id = this.queue[0]; }
    if (up && !AIR.includes(id)) id = 'hunter';
    if (id === 'hunter') { if (!this.hunter.strike()) return false; if (this.queue[0] === id) this.queue.push(this.queue.shift()); g.hud.cutin('hunter', 'Caçador', 1); return true; }
    this.queue.push(this.queue.splice(this.queue.indexOf(id), 1)[0]);
    const P = g.player, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(-d.z, 0, d.x), far = id === 'azrael' || id === 'harry' || id === 'sakura' || id === 'andromeda' ? 4.6 : 2.2;
    let p = B.pos.clone().addScaledVector(s, far).addScaledVector(d, .6).setY(0), civ = null;
    if (id === 'alice') { civ = this.task.prey || this.task.folk.filter(c => c.held && !c.lost).sort((a, b) => a.pos.distanceTo(B.pos) - b.pos.distanceTo(B.pos))[0]; p = civ.pos.clone().add(V(.8, 0, .3)); }
    if (p.length() > g.arenaR - 1.2) p.setLength(g.arenaR - 1.2);
    const a = guest(g, id, p, Math.atan2((civ ? civ.pos.x : B.pos.x) - p.x, (civ ? civ.pos.z : B.pos.z) - p.z)); play(a, 'charge'); puff(g, p, PAL[id].a); g.audio.vanish(); if (id === 'alice') g.hud.call(NAMES[id], PAL[id].a, 1); else g.hud.cutin(id, NAMES[id], 1); /* she has no splash art */
    this.act = { id, a, t: 0, civ }; if (id === 'kaiser') { this.lion ||= fireLion(g.scene); a.ember = g.ember ||= new Ember(g); a.ember.on(a.fig); }
    return true;
  }
  step(dt) {
    this.hunter.step(dt); if (this.hold > 0) { this.hold -= dt; const B = this.g.boss; this.chains.step(dt); if (this.hold <= 0 || B.dead || B.st === 'scene' || B.st === 'fly') { this.hold = 0; this.chains.k = 0; this.chains.step(0); } else { B.vel.set(0, 0, 0); if (B.st === 'idle') B.wait = B.t + .3; } }
    const A = this.act; if (!A) return; const g = this.g, f = g.fx, B = g.boss, a = A.a, t = A.t += dt; a.ember?.step(dt);
    if (g.cine || g.over) return this.leave();
    if (!A.civ) a.yaw = Math.atan2(B.pos.x - a.pos.x, B.pos.z - a.pos.z);
    if (t > .5 && !A.done) { A.done = 1; this.effect(A); }
    if (A.id === 'gabriel' && t > .2 && t < .55) { const to = B.pos.clone().sub(a.pos).setY(0); if (to.length() > 1.2) a.pos.addScaledVector(to.normalize(), Math.min(to.length() - 1.2, 18 * dt)); }
    if (A.id === 'kaiser' && this.lion) { const u = clamp((t - .35) / .5), from = a.pos.clone().setY(1.6), to = B.rig.world('chest'); this.lion.set(from.lerp(to, u * u), a.yaw, .9 + u * .5, t < .25 ? t * 4 : clamp((1.05 - t) * 4)); }
    if (t > 1.6) this.leave();
  }
  effect(A) {
    const g = this.g, f = g.fx, B = g.boss, { id, a } = A, pal = PAL[id], d = B.pos.clone().sub(a.pos).setY(0).normalize();
    if (id === 'alice') { const c = A.civ; play(a, 'awaken'); if (c.held && !c.lost) { this.task.rescued(c); f.ring(pal.a, c.pos, .3, 2.4, .4, { w: .2 }); f.sparks(c.pos.clone().setY(1), pal.a, 20, 6); } return; }
    if (B.dead || B.inv || BUSY.includes(B.st)) return; const c = B.rig.world('chest'), [dmg, post] = HELP[id]; play(a, id === 'gabriel' ? 'thrust' : 'heavy');
    const hit = (k = 1) => { B.posture = Math.min(99, B.posture + post * k); B.damage(dmg * k, 0, { heavy: 1 }); f.sparks(c, pal.a, 30, 12); f.star(c, pal.hot, 2.4, .14, 2); g.shake(.35); };
    if (B.st === 'fly') { if (id === 'harry' || id === 'andromeda') { this.wire(a, c, pal); B.plucked(TUNE.hunter.fall); g.hud.call('No chão', pal.a); g.shake(.4); } return; }
    if (id === 'gabriel') { for (const k of [1, -1]) f.arc(pal, c, a.yaw, k * .8, 2.4, .3, k); g.audio.swing(1); g.audio.hit(1, 'Steel'); hit(); B.react('light', d, { force: 1 }); }
    if (id === 'azrael') { this.wire(a, c, pal, .09); g.audio.zap(.9); f.burst(c, pal, 1.2); hit(); }
    if (id === 'sakura') { for (let i = 0; i < 4; i++) f.bolt(c.clone().add(V(rand(-2, 2), 9, rand(-2, 2))), c, i % 2 ? pal.a : pal.hot, .1, .35, 1); g.audio.thunder(.8); hit(); B.react('light', d, { force: 1 }); }
    if (id === 'harry') { this.wire(a, c, pal); g.audio.noise(.25, .4, 2600, 900, { Q: 3 }); B.vel.copy(d).multiplyScalar(-9); hit(); B.react('break', d.clone().negate(), { force: 1 }); }
    if (id === 'dean') { B.chillT = Math.max(B.chillT, HELP.chill); for (let i = 0; i < 9; i++) f.arc(pal, a.pos.clone().lerp(B.pos, i / 8).setY(.3), i * 1.7, rand(-.4, .4), .9, .4, i % 2 ? 1 : -1); f.ring(pal.a, B.pos, .3, 3.4, .5, { w: .25 }); f.puff(B.pos.clone().setY(.6), '#dff6ff', 12, 1.2, 2.5, .6); g.audio.glass(.9); hit(); g.hud.call('Congelado: mais lento', pal.a, 1); }
    if (id === 'andromeda') { this.chains ||= waterChains(B.fig, g.scene); this.chains.anchor(this.chains.ends); this.chains.prender(B.pos, B.yaw); this.hold = HELP.chains; if (B.st === 'attack') { B.cut(); g.clearHazards(); } B.set('recoil', 'recoil'); B.wait = HELP.chains; g.audio.splash(1); f.burst(c, WATER, 1.4); hit(); g.hud.call('Preso nas correntes', pal.a, 1); }
    if (id === 'kaiser') { f.burst(c, FIRE, 2); f.tornado(BLAZE, B.pos.clone(), 1.4, 3, .8); g.audio.roar(); g.audio.boom(1); g.impact(.6, FIRE.hot, c); hit(); B.react('break', d, { force: 1 }); }
  }
  /** um traço da mão dele até o ponto */
  wire(a, to, pal, w = .03) { const g = this.g, from = a.rig.world('haL'), ray = g.fx.ray(pal); let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; ray.set(from, to, w * (1 - t / .4), 1 - t / .4); return t < .4; }, end: () => ray.end() }); }
  leave() { const A = this.act; if (!A) return; puff(this.g, A.a.pos, PAL[A.id].a); A.a.ember?.off(); A.a.hide(); this.lion?.set(A.a.pos, 0, 1, 0); this.act = null; }
  render(dt) { this.hunter.render(dt); this.act?.a.render(dt); }
  dispose() { this.act?.a.ember?.off(); this.act?.a.hide(); this.act = null; this.hunter.dispose(); this.chains?.dispose(); this.chains = null; this.lion?.dispose(); this.lion = null; this.hold = 0; }
}

// ================================================================================================================ o Cataclismo
/** onde cada um fica na roda, em volta dele (radianos a partir do herói) */
const RING = 5.4, SPOTS = { gadreelaliado: .80, andromeda: 1.60, kaiser: 2.40, mikhail: -.80, thomas: -1.60, musashi: -2.40, satan: Math.PI, shinkai: 0 };
/** quem, quando, o botão, o nome do golpe, a cor */
const ELEMENTS = [['gadreelaliado', 1.4, 'heavy', 'Terra', EARTH, 'soil'], ['andromeda', 3.4, 'light', 'Água', WATER, 'water'], ['kaiser', 5.4, 'heavy', 'Fogo', FIRE, 'fire'], ['mikhail', 7.4, 'light', 'Vento', WIND, 'wind'], ['thomas', 9.4, 'parry', 'Raio', GOLD, 'bolt']];
export const NEED = 3;
export class Cataclismo extends Scene {
  constructor(task) { super(task); const { g, B } = this; g.clearHazards(); g.duel.shut(); this.C = this.center(5.5); this.good = 0; this.phase = 'wait'; B.dead = false; B.inv = true; B.alt = B.valt = 0; B.seize('scene', 'yield'); B.vel.set(0, 0, 0); B.burn_ = 0; B.fig.u.uFace.value = 2; const P = g.player; P.pending = null; P.alt = P.valt = 0; P.toMove(); P.vel.set(0, 0, 0); this.a0 = Math.atan2(P.pos.x - this.C.x, P.pos.z - this.C.z); if (P.pos.distanceTo(this.C) < 3) P.pos.copy(this.at(0, 3.4)); g.slow(.25, .8); g.impact(1, '#ffffff', B.rig.world('chest')); g.shake(.6); g.audio.break_(); g.audio.music(-1); g.audio.bell(); this.cast = {}; this.rise = 0; }
  at(a, r = RING) { return V(this.C.x + Math.sin(this.a0 + a) * r, 0, this.C.z + Math.cos(this.a0 + a) * r); }
  facing(p) { return Math.atan2(this.C.x - p.x, this.C.z - p.z); }
  step(dt) {
    const { g, B, task } = this, P = g.player, f = g.fx; this.t += dt; if (!this.moved) { B.pos.lerp(this.C, 1 - Math.exp(-8 * dt)); B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); }
    if (this.phase === 'wait') { if (this.t > .7) { task.prompt = 'ult|Cataclismo'; for (const k of ['ult', 'heavy', 'light']) if (g.input.buffered(k, .15)) { g.input.flush(); task.prompt = null; this.begin(); break; } } return; }
    this.play(dt); const t = this.t; this.cast.kaiser?.ember?.step(dt);
    if (this.stones) { this.rise = Math.min(1, this.rise + dt * (this.fin ? -1.6 : 2.4)); this.stones.set(this.C, this.rise); }
    if (this.chains) { this.chains.step(dt); }
    if (this.lionAt != null) { const u = (t - this.lionAt) / 1.1, a = this.cast.kaiser; if (a && u < 1) this.lion.set(a.pos.clone().setY(2).lerp(B.rig.world('chest'), smooth(.25, 1, u)), a.yaw, 1.4 + u * 1.2 * this.lionK, Math.min(1, u * 5) * clamp((1 - u) * 4)); else this.lion.set(B.pos, 0, 1, 0); }
    ELEMENTS.forEach(([who, at, key, name, pal, fn]) => {
      this.once(fn, at, () => { this.show(who); this.act(who, 'charge'); g.hud.phaseCard(NAMES[who], name); g.audio.noise(1, .3, 200, 1200, { Q: 1, a: .7 }); });
      this.once(fn + 'b', at + .5, () => { g.input.flush(); this.now = { fn: this[fn], who, pal }; task.beat = new Beat(key, TUNE.one.beat.team, fn + this.t.toFixed(2)); });
    });
    if (this.spun) { B.alt = damp(B.alt, 2.3, 2.5, dt); B.yaw += 6 * dt; if (Math.random() < dt * 14) { const p = B.rig.world('chest'); f.ring(Math.random() < .5 ? FIRE.a : WIND.a, p, .5, 2.8, .35, { up: true, face: V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w: .12 }); f.sparks(p, FIRE.a, 4, 9); } }
    this.once('end', 11.6, () => this.good >= NEED ? this.finale() : this.fail()); if (this.fin) this.after(t - this.fin, dt);
  }
  begin() { const { g } = this, P = g.player; this.phase = 'show'; this.t = 0; this.did = {}; g.hud.cutin(P.id, 'Cataclismo'); g.audio.bell(); g.impact(.7, P.pal.hot); P.set('ult'); this.show(P.id); this.act(P.id, 'charge'); }
  /** o herói do jogador, ou um que vem ajudar */
  show(id) {
    const { g } = this, P = g.player, p = this.at(SPOTS[id]); if (this.cast[id]) return;
    if (id === P.id) { g.fx.puff(P.pos, '#efe9df', 6, .9, 2, .6); P.pos.copy(p); P.yaw = this.facing(p); P.fig.ghost(P.pal.a, .4); this.cast[id] = P; }
    else { const a = this.cast[id] = guest(g, id, p, this.facing(p)); if (id === 'kaiser') { a.ember = g.ember ||= new Ember(g); a.ember.on(a.fig); g.fx.burst(p.clone().setY(1), FIRE, 1.6); } }
    puff(g, p, (this.cast[id].pal || PAL[id]).a); g.audio.vanish(); this.look = { who: id, t: this.t };
  }
  act(id, k) { const c = this.cast[id]; c.an.play(c.clips[k] || c.clips.heavy, k === 'heavy' ? { hits: [] } : {}); }
  beatDone(good) { const n = this.now; this.now = null; if (good) this.good++; this.act(n.who, 'awaken'); this.cast[n.who].an.t = .62; this.g.hud.call(good ? 'Perfeito' : 'Fraco', good ? n.pal.a : '#9a94a4', 1); n.fn.call(this, good ? 1 : .45); this.g.input.rumble(good ? 1 : .3, .6, 240); this.look = null; }
  strike(pal, k) { const { g, B } = this, p = B.rig.world('chest'); g.fx.burst(p, pal, 1.2 + 1.8 * k); lights.flash(p, pal.a, 24 * k, .7, 2); g.shake(.8 * k); g.impact(k, pal.hot, p); g.audio.boom(.6 + .8 * k); g.combo.hit(300 * k); B.an.impulse(-260 * k, rand(-90, 90)); B.fig.flash(pal.hot, .9, 6); }
  soil(k) { const { g } = this, f = g.fx; this.stones ||= earth(g.scene); this.rise = .01; this.strike(EARTH, k * .7); f.crack(this.C, 5, 11, EARTH.a); f.chunks(this.C, 46 * k | 0, 12, '#6e5c4a'); f.dustRing(this.C, 6); f.puff(this.C, '#8a765c', 16 * k, 1.8, 5, .8, 1.3); g.hud.call('A terra o segura', EARTH.a, 1); }
  water(k) { const { g, B } = this, f = g.fx; this.chains ||= waterChains(B.fig, g.scene); this.chains.anchor(this.chains.ends); this.chains.prender(this.C, B.yaw); this.strike(WATER, k * .8); f.tornado(WATER, this.C.clone(), 2 + k, 3 + 2 * k, 2.2); f.ring(WATER.a, this.C, .4, 6, .6, { w: .24 }); g.audio.splash(1.2 * k); }
  fire(k) { const { g, B } = this, f = g.fx; this.lion ||= fireLion(g.scene); this.lionAt = this.t; this.lionK = k; const a = this.cast.kaiser; if (a) { const h = a.rig.world('haR'), q = B.rig.world('chest'), d = q.clone().sub(h); for (let i = 1; i <= 9; i++) { const u = h.clone().addScaledVector(d, i / 9); f.ring(FIRE.a, u, .12, .5 + i * .13 * k, .22 + i * .03, { up: true, face: d.clone().normalize(), w: .2 }); f.sparks(u, i % 2 ? FIRE.a : FIRE.hot, 6 * k, 6, { dir: d.clone().normalize(), life: .4 }); } f.star(h, FIRE.a, 2.2, .16, 3); } this.strike(FIRE, k); f.tornado(BLAZE, this.C.clone(), 1.6 + 1.4 * k, 4 + 4 * k, 2.6); for (let i = 0; i < 3; i++) f.ring(FIRE.a, this.C, .4, 5 + i * 2 * k, .5 + i * .1, { w: .24 }); f.sparks(this.C.clone().setY(.4), FIRE.a, 60 * k, 14, { dir: V(0, 1.6, 0), life: 1 }); f.puff(this.C, '#3a1c18', 14 * k, 2, 6, .9, 1.4); f.crack(this.C, 5, 8, FIRE.a); g.audio.noise(1.6, .5 * k, 200, 900, { Q: .7, a: .1 }); this.lit = k; }
  wind(k) { const { g, B } = this, f = g.fx; this.strike(WIND, k * .8); f.tornado(GALE, this.C.clone(), 3 + 2 * k, 7 + 5 * k, 4.6); if (this.lit > .5) f.tornado(BLAZE, this.C.clone(), 2.2 + 1.6 * k, 6 + 5 * k, 4.6); for (let i = 0; i < 9; i++) f.arc(WIND, this.C.clone().setY(.4 + i * .35), i * 1.3, rand(-.3, .3), 3 + i * .25, .7, i % 2 ? 1 : -1); g.audio.noise(2.4, .5 * k, 300, 2600, { Q: .8, a: .3, wet: .5 }); if (k > .5) { this.spun = 1; this.moved = 1; B.an.play(B.C.clips.air); } }
  bolt(k) { const { g, B } = this, f = g.fx, p = B.rig.world('chest'); this.strike(GOLD, k); for (let i = 0; i < 12 * k; i++) f.bolt(V(p.x + rand(-4, 4), 17, p.z + rand(-4, 4)), i % 3 ? p.clone().add(V(rand(-.4, .4), rand(-.6, .6), rand(-.4, .4))) : this.at(rand(TAU), rand(1, 4)), i % 4 ? GOLD.a : '#ffffff', .16, .5, 1.3); g.audio.thunder(1); g.audio.zap(1.3); }
  /** as chamas do Musashi e do Satan, e o fim */
  finale() {
    const { g, B } = this, f = g.fx, p = B.rig.world('chest'); this.fin = this.t; g.over = 'exit'; g.endT = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); B.hp = 0; g.hud.cine(true); this.chains?.dispose(); this.chains = null;
    for (const [id, pal] of [['musashi', AMBER], ['satan', DARKFIRE]]) { this.show(id); this.act(id, 'heavy'); const a = this.cast[id], h = a.pos.clone().setY(1.3), d = p.clone().sub(h); for (let i = 1; i <= 10; i++) { const u = h.clone().addScaledVector(d, i / 10); f.ring(pal.a, u, .15, .6 + i * .16, .3 + i * .04, { up: true, face: d.clone().normalize(), w: .22 }); f.sparks(u, i % 2 ? pal.a : pal.hot, 8, 7, { dir: d.clone().normalize(), life: .6 }); f.puff(u, pal.b, 2, .8, 1.4, .7); } }
    this.look = null; for (const q of [FIRE, WIND, GOLD, WATER, DARKFIRE]) f.burst(p, q, 3); for (let i = 0; i < 6; i++) f.ring([FIRE, WIND, GOLD, WATER, EARTH, AMBER][i].a, this.C, .5, 9 + i * 2.5, .7 + i * .1, { w: .2 }); for (let i = 0; i < 10; i++) f.bolt(p.clone().setY(18).add(V(rand(-3, 3), 0, rand(-3, 3))), p, i % 2 ? GOLD.a : FIRE.a, .2, .6, 1.2); f.tornado(BLAZE, this.C.clone(), 4, 11, 2.2); f.crack(this.C, 9, 14, FIRE.a); f.chunks(this.C, 50, 16); f.dustRing(this.C, 8); lights.flash(p, '#ffffff', 40, 1.2, 2.4); g.audio.boom(1.8); g.audio.thunder(1); g.shake(1); g.impact(1, '#ffffff', p); g.slow(.22, 1.4); g.fov(14); B.fig.u.uFace.value = 2; for (const id in this.cast) if (id !== 'musashi' && id !== 'satan') this.act(id, 'win');
  }
  /** ele cai, a estátua cai, e o povo sai */
  after(t, dt) {
    const { g, B, task } = this, f = g.fx; this.spun = 0; B.alt = Math.max(0, B.alt - (t > .5 ? 5 * dt : 0)); if (B.alt <= 0) this.once('down', this.fin + .6, () => { B.an.play(B.C.clips.down); B.an.rate = .7; f.dustRing(B.pos, 3); g.audio.boom(.6); }); if (t > 1.6) { B.an.rate = 0; B.fig.u.uDissolve.value = clamp((t - 1.8) / 2); if (t < 3.8 && Math.random() < dt * 40) f.add.emit({ p: B.pos.clone().add(V(rand(-.6, .6), rand(.1, .6), rand(-.6, .6))), v: V(rand(-.6, .6), rand(1, 3), rand(-.6, .6)), life: 1.4, s: .09, c: Math.random() < .5 ? '#5a9bff' : EYE.a, pow: 2, g: -1, d: .5 }); }
    this.once('dawn', this.fin + 2.6, () => g.hud.talk('', 'A noite está no fim. O The One morre ao amanhecer.'));
    this.once('statue', this.fin + 3.6, () => { g.arena.fell(); g.audio.noise(1.8, .5, 90, 60, { type: 'lowpass', wet: .4 }); g.shake(.4); }); this.once('sky', this.fin + 6.2, () => { g.hud.talk(); g.arena.setPhase(0); g.audio.bell(); g.arena.ring(1); }); this.once('people', this.fin + 6.4, () => { B.gone = true; this.leave(); task.free(); }); this.once('card', this.fin + 7.4, () => { g.hud.phaseCard('A cidade recuperou a voz', 'Livre'); g.audio.music(4); }); if (t > 11) this.finished = 1;
  }
  fail() { const { g, B, task } = this, P = g.player; this.clearFx(); this.spun = 0; B.alt = B.valt = 0; B.pos.y = 0; g.fx.burst(B.rig.world('chest'), EYE, 2.4); g.fx.ring(EYE.a, B.pos, .5, 8, .5, { w: .25 }); g.audio.roar(); g.shake(.7); g.hud.call('Ele aguenta. De novo!', '#ff8a90'); this.leave(); B.inv = B.dead = false; B.hp = B.hpGhost = B.maxHp * TUNE.one.beat.back; B.fig.u.uFace.value = 0; if (P.st === 'ult') P.toMove(); P.inv = 1.5; task.over_scene(); B.recover(.8); B.skyT = 14; g.audio.music(3); g.input.flush(); }
  clearFx() { this.chains?.dispose(); this.chains = null; this.stones?.dispose(); this.stones = null; this.lion?.dispose(); this.lion = null; this.lionAt = null; }
  leave() { for (const id in this.cast) { const c = this.cast[id]; if (c !== this.g.player) c.hide?.(); c.ember?.off(); } this.cast = {}; }
  end() { this.clearFx(); this.leave(); this.task.prompt = null; }
  render(dt) { for (const id in this.cast) { const c = this.cast[id]; if (c !== this.g.player) c.render(dt); } }
  cam() {
    const { C, t, B } = this, hi = B.alt * .6; if (this.phase === 'wait') { const d = yawDir(B.yaw + .5), u = clamp(t / 6); return { pos: B.pos.clone().addScaledVector(d, 4.2 - u).setY(1.0), look: B.pos.clone().setY(1.0), fov: 46, kp: 5 }; }
    if (this.fin) { const u = t - this.fin; if (u < 1.2) return { pos: this.at(1.1, 12).setY(3.4), look: C.clone().setY(1.8), fov: 56, kp: 8 }; if (u < 3.5) return { pos: B.pos.clone().add(V(2.4, 1.2, 2.8)), look: B.pos.clone().setY(.5), fov: 46, kp: 5 }; if (u < 6.3) return { pos: V(8.5, 2.0, -3.5), look: V(0, 9 - 6 * smooth(4.2, 6, u), -25), fov: 56, kp: 6 }; return { pos: V(6.5 - (u - 6.3) * .3, 2.5, 9.5), look: V(-2, 1.6, -4), fov: 56, kp: 3.5 }; }
    const L = this.look, c = L && this.cast[L.who]; if (c && t - L.t < 1.0) { const d = V(C.x - c.pos.x, 0, C.z - c.pos.z).normalize(), s = V(d.z, 0, -d.x); return { pos: c.pos.clone().addScaledVector(d, 2.7).addScaledVector(s, 1.2).setY(1.1), look: c.pos.clone().setY(1.25), fov: 44, kp: t - L.t < .06 ? 70 : 9 }; }
    const a = .9 + t * .2; return { pos: this.at(a, 10.5).setY(2.6 + hi * .4), look: C.clone().setY(1.6 + hi), fov: 56, kp: 9 };
  }
}
