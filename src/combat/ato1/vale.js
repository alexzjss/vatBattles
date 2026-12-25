// Capítulo 1.4, "Vale do Amanhecer e o Cemitério Falso": o capítulo inteiro. As entradas de BOSSES (bosses.js pega VALE) e as quatro tarefas que as ligam:
//   Valley  o lobo do escudo de cristal no alto do penhasco: a luta acaba quando ele leva Suna, Akashi e Kenny
//   Rite    em cena, no pentagrama: o demônio Ômega toma Andrômeda, e os Preferidos do Diabo
//   Night   a noite dos Cento e Um Mistérios no cemitério falso: ondas de Onis pelas cinco entradas, até a meia-noite
//   Lesson  em cena, na ferraria: Kenjiro ensina o Fūhaku a Mikhail
// Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida, e um recomeço volta ao lobo.
import * as THREE from 'three'; import { V, clamp, rand, pick, turnTo, wrap, yawDir } from '../../core/math.js';
import { Animator, clip, NEUTRAL } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { AT_EASE, L1_POSES } from '../../anim/l1Poses.js';
import { playerClips, STANCES, STYLE as WALKS } from '../../anim/playerClips.js'; import { bossClips } from '../../anim/bossClips.js';
import { nightClips, NS } from '../../anim/pupilClips.js'; import { HOODED_ATTACKS } from '../pupils.js';
import { creature, stills, BODY, arc, h, fin } from '../hunts/kit.js'; import { Squad } from '../squad.js';
import { ATO1_BODIES, WOLF_CLIPS } from '../../characters/ato1/index.js'; import { HexShield } from '../../vfx/ato1Fx.js'; import { Smoke } from '../../vfx/prologueFx.js';
import { PAL } from '../../vfx/vfx.js'; import { dress } from '../../characters/roster.js'; import { LABELS } from '../../core/input.js'; import { prop } from '../../characters/props.js'; import { celEnv } from '../../render/cel.js';

const CRYSTAL = '#7fd4ff', FRIENDS = ['suna', 'akashi', 'kenny'], CHOSEN = ['akira', 'kenjiro', 'akemi', 'kamui', 'kei'];
Object.assign(PAL, {
  vale: { a: '#ff9a14', b: '#3a0a10', hot: '#fff0d0', style: 2, blood: 1 }, valeOni: { a: '#c8442e', b: '#2a0806', hot: '#ffd8c0', style: 2, blood: 1 },
  valeOniFogo: { a: '#ff7a22', b: '#4a1404', hot: '#fff0c0', style: 2 }, valeRito: { a: '#c9d4e8', b: '#202838', hot: '#ffffff', style: 0 },
});

// ================================================================================================================ atores
// Quem está em cena e não é jogado: uma figura própria (a do jogo fica livre para o jogador e os parceiros), o que veste e o que faz.
const WEAPONS = { akashi: 'katana', kenjiro: 'katana', akira: 'katana', kamui: 'sword', kenny: 'brawl', suna: 'brawl', akemi: 'karate', kei: 'brawl', andromeda: 'katana', mikhail: 'sword', shinkai: 'katana', thomas: 'brawl' };
export class Actor {
  constructor(g, id, at, yaw = 0, o = {}) {
    const src = g.figs[id], C = g.valeCast ||= {}; const fig = this.fig = C[id] ||= new src.constructor(src.D); dress(fig, id);
    g.scene.add(fig.group); fig.group.visible = true; fig.u.uDissolve.value = 0; for (const c of fig.cloths) c.ready = false;
    const mv = this.mv = o.moves || WEAPONS[id] || 'brawl'; this.g = g; this.id = id; this.pos = at.clone(); this.yaw = yaw; this.vel = V(); this.an = new Animator(AT_EASE, { ...WALKS[mv], run: 1 }); this.clips = null; this.gone = false; this.t = 0; this.cool = rand(.6, 2); this.st = 'move';
  }
  /** um gesto que fica: parado, o animador endireitaria o corpo e soltaria os braços (pose.js) */
  keep(pose, s = .35) { this.an.play(clip(this.an.cur, [K(0, {}), K(s, pose), K(999, pose)], { blend: .08 })); return this; }
  /** pose parada (l1Poses e afins), guarda da arma ou um clipe */
  stand(pose = AT_EASE) { this.an.stance = pose; this.an.stop(.2); return this; }
  guard() { this.an.stance = STANCES[this.mv]; return this; }
  play(id, o) { this.clips ||= playerClips(this.mv, this.id); this.an.play(this.clips[id], o); return this; }
  face(p, dt, k = 8) { this.yaw = turnTo(this.yaw, Math.atan2(p.x - this.pos.x, p.z - this.pos.z), k * dt); }
  /** anda até o ponto; true quando chegou */
  walk(to, dt, speed = 3) { const d = V(to.x - this.pos.x, 0, to.z - this.pos.z), L = d.length(); if (L < .12) { this.vel.set(0, 0, 0); return true; } this.vel.copy(d).multiplyScalar(Math.min(speed, L * 4) / L); this.pos.addScaledVector(this.vel, dt); this.face(to, dt); return false; }
  draw(dt) {
    const F = this.fig, c = Math.cos(this.yaw), s = Math.sin(this.yaw), v = this.vel; F.group.visible = !this.gone; if (this.gone) return;
    F.rig.pos.copy(this.pos); F.rig.yaw = this.yaw; F.act = false; F.rdt = this.g.rdt; F.update(dt, this.an.update(dt, v.x * c - v.z * s, v.x * s + v.z * c, 4));
  }
  dispose() { this.fig.group.visible = false; this.fig.u.uDissolve.value = 0; this.fig.steel(true); }
}
/** um companheiro que luta: fica junto do ponto dele, avança no mais próximo e corta. Ajuda, não decide a luta */
function ally(a, dt, foes, post, dmg, reach, hit) {
  const g = a.g; if (a.gone) return; a.cool -= dt; let B = null, d = reach; for (const f of foes) { const q = f.pos.distanceTo(a.pos); if (q < d && f.pos.distanceTo(post) < reach) { d = q; B = f; } }
  if (a.st === 'cut') { a.vel.set(0, 0, 0); a.t += dt; if (!a.hit && a.t > .27) { a.hit = 1; if (a.foe && !a.foe.dead && a.pos.distanceTo(a.foe.pos) < 2.9) { hit(a.foe, dmg, a); g.audio.noise(.05, .12, 1800, 500, { Q: 1 }); } } if (a.t > .75) { a.st = 'move'; a.cool = rand(2.2, 3.8); a.an.stop(.2); } return; }
  if (B && !g.cine) { a.face(B.pos, dt, 9); if (d > 2) a.walk(B.pos.clone().addScaledVector(a.pos.clone().sub(B.pos).setY(0).normalize(), 1.7), dt, 4.2); else { a.vel.set(0, 0, 0); if (a.cool < 0 && B.hittable) { a.st = 'cut'; a.t = 0; a.hit = 0; a.foe = B; a.play('l' + (1 + (Math.random() * 3 | 0))); g.audio.swing(0); } } }
  else a.walk(post, dt, 3);
}

// ================================================================================================================ cenas
/** uma cena em cena: falas em legenda, uma de cada vez. Ataque leve passa à próxima; segurar Carregar pula tudo. beats: [segundos, quem, fala, fn] */
class Staged {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.hush = this.unarmed = this.alone = this.staged = true; this.i = -1; this.left = 0; this.t = 0; this.held = 0; this.actors = []; this.done = false; this.B = g.boss; this.B.gone = true; this.B.inv = true; }
  actor(id, x, z, yaw = 0, o) { const a = new Actor(this.g, id, V(x, 0, z), yaw, o); this.actors.push(a); return a; }
  key(a) { if (a === 'light' && this.i >= 0 && this.spent > .35) this.left = 0; }
  step(dt) {
    const g = this.g, B = this.B; B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); g.player.vel.set(0, 0, 0); if (g.over) return;
    if (!this.built) { this.built = 1; g.cine = true; g.hud.cine(true); g.input.flush(); const L = LABELS[g.hud.dev]; if (L) g.hud.hint(`${L.light}: próxima fala. Segure ${L.charge} para pular a cena.`); this.build(); const c = this.shot(); g.camPos.copy(c.pos); g.camLook.copy(c.look); }
    this.t += dt; this.spent += dt; this.tick(dt);
    this.held = g.input.held('charge') ? this.held + dt : 0; if (this.held > .9) return this.finish();
    if ((this.left -= dt) <= 0) { if (++this.i >= this.beats.length) return this.finish(); const [s, who, line, fn] = this.beats[this.i]; this.left = s; this.spent = 0; g.hud.talk(who, line); fn?.(); }
  }
  finish() { const g = this.g; if (this.done) return; this.done = true; g.hud.talk(); g.over = 'exit'; g.endT = 0; }
  frame() { this.g.hud.dark(true); return this.g.endT > .6; }
  cam() { if (!this.built) return null; const c = this.shot(); return { pos: c.pos, look: c.look, fov: c.fov || 46, kp: c.kp || 2.6 }; }
  render(dt) { if (!this.built) return; this.g.player.fig.group.visible = false; for (const a of this.actors) a.draw(dt); this.paint?.(dt); }
  won() { } hit() { }
  dispose() { for (const a of this.actors) a.dispose(); this.actors = []; const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); g.cine = false; g.player.fig.group.visible = true; this.B.gone = false; }
}

// ================================================================================================================ o lobo
const RITE = () => ({ boss: 'valeRito', arena: 'pentagrama', task: Rite, retry: 'Rever o pentagrama' });
/** o que o lobo faz: morde, salta e ergue o escudo */
const raise = (B, g) => { g.task.shield?.raise(); g.audio.tone(880, 1320, .5, .12, 'sine', { a: .05, wet: .7 }); };
const WOLF_ATTACKS = {
  bite: { hits: [h(.75, 13, { ...fin, s: arc(3.0, 60) })], moves: [[.40, .75, 1.9, 9]], range: [0, 8], w: [3] },
  pounce: { hits: [{ t: 1.05, kind: 'r', dmg: 17, s: { type: 'circle', r: 2.3 }, heavy: 1 }], leap: [.62, 1.05], range: [3.5, 30], w: [2.4] },
  ward: { hits: [], cues: [[.45, raise]], range: [0, 30], w: [1.2] },
};
/** o escudo cobre a frente dele. Golpe leve não passa; um pesado racha, o segundo parte. Pelos lados e por trás ele não protege */
const FRONT = 1.15;
const covered = (B, from) => Math.abs(wrap(Math.atan2(from.x - B.pos.x, from.z - B.pos.z) - B.yaw)) < FRONT;
const WOLF_BODY = {
  ...BODY,
  render(dt) { BODY.render.call(this, dt); },
  damage(d, post, o = {}) { const T = this.g.task; if (T?.guard?.(this, d, o)) return; if (T?.floorHp !== undefined && this.hp - d <= T.floorHp) { d = Math.max(0, this.hp - T.floorHp); T.due = true; } if (d > 0) Object.getPrototypeOf(this).damage.call(this, d, post, o); },
};
/** o trecho do vale: a chegada, a luta, e o lobo levando os três */
export class Valley {
  constructor(g, leg) {
    this.g = g; this.B = g.boss; this.leg = leg; this.t = 0; this.done = {}; this.idle = true; this.friends = []; this.shield = null; this.cages = []; this.due = false; this.cracks = 0; this.down = 0; this.end = null; this.in_ = true; this.short = !!g.walked.has('vale_lobo');
  }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get solo() { return this.in_ || !!this.end; }
  get hush() { return true; }
  hit() { } won() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = 1; this.floorHp = Math.round(this.B.maxHp * .38);
    this.friends = FRIENDS.map((id, i) => new Actor(g, id, V([-4.2, 4.2, -2.4][i], 0, [1.5, 2.2, 4.4][i]), Math.PI));
    this.shield = new HexShield(g.scene, { size: this.B.fig.size }); this.shield.lower();
  }
  /** o escudo recebe o golpe: true se o segurou */
  guard(B, d, o, from = this.g.player.pos) {
    const S = this.shield; if (!S?.standing || ['broken', 'exec', 'execDown', 'kneel'].includes(B.st) || !covered(B, from)) return false; const g = this.g, p = B.pos.clone().addScaledVector(yawDir(B.yaw), S.ahead).setY(1.0);
    S.hit(p); g.fx.sparks(p, CRYSTAL, 8, 6); g.audio.guard(); if (o.heavy) { if (++this.cracks >= 2) { this.cracks = 0; S.shatter(); this.down = 7; g.audio.glass(1.2); g.shake(.3); g.hitstop(.07); g.fx.glass(p, { a: CRYSTAL, b: '#1b3f8a', hot: '#e8f2ff', style: 4 }, 26, 9); B.breakGuard?.(); } else g.audio.glass(.5); } return true;
  }
  step(dt) {
    const g = this.g, B = this.B; if (!this.built) this.build(); this.t += dt; if (this.end) return this.capture(dt);
    if (this.in_) return this.enter(dt); if (g.over) return;
    if (this.down > 0) this.down -= dt;
    // de pé enquanto ele espera ou uiva; baixa nas investidas, e partido leva um tempo para se refazer
    const S = this.shield, busy = B.st === 'attack' && B.aid !== 'ward' || ['broken', 'exec', 'execDown', 'kneel', 'phase'].includes(B.st);
    if (this.down <= 0 && !busy) { if (S.broke >= 0) g.audio.tone(660, 990, .6, .10, 'sine', { a: .1, wet: .7 }); S.raise(); } else if (S.broke < 0) S.lower();
    if (this.due && !['exec', 'execDown'].includes(B.st)) return this.take();
    const post = B.pos.clone(); this.friends.forEach((f, i) => { const a = B.yaw + [-1.9, 1.9, Math.PI][i], at = post.clone().addScaledVector(yawDir(a), 2.6); ally(f, dt, [B], at, 9, 12, (foe, dmg, who) => { if (!this.guard(foe, dmg, {}, who.pos) && foe.hp > this.floorHp + dmg) Object.getPrototypeOf(foe).damage.call(foe, dmg, 1, { quiet: 1 }); }); });
  }
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, K_ = this.short ? .25 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -7); B.yaw = 0; B.seize('scene'); B.gone = true; B.inv = true; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('a', .5 * K_, () => g.hud.talk('', 'O vale onde o Yaksha do Sol cresceu. Demônios não entram aqui.'));
    this.once('howl', 4.6 * K_, () => { g.hud.talk(); g.audio.roar(); g.shake(.25); });
    this.once('show', 5.0 * K_, () => { B.gone = false; B.set('intro', 'intro'); g.fx.puff(B.pos.clone().setY(.4), '#c9bdb4', 14, 1.4, 3, .4); });
    this.once('b', 5.6 * K_, () => g.hud.talk('Suna', 'Então o que é aquilo?'));
    this.once('ward', 7.2 * K_, () => { this.shield.raise(); g.audio.tone(880, 1320, .8, .14, 'sine', { a: .1, wet: .8 }); g.hud.talk('Akashi', 'Cristal. Ele tem um escudo de cristal.'); });
    this.once('go', 10.2 * K_, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; this.t = 0; g.walked.add('vale_lobo'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.gone = false; B.set('idle'); B.an.stop(.3); B.wait = 1; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); }
  /** o lobo tem vida de sobra para cair: a luta acaba aqui */
  take() {
    const g = this.g, B = this.B; this.end = { t: 0 }; this.t = 0; g.over = 'exit'; g.endT = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.cine = true; g.hud.cine(true); g.audio.music(-1); B.seize('scene'); B.inv = true; this.shield.raise(); this.down = 0;
    this.friends.forEach((f, i) => { f.pos.set([-2.6, 2.6, 0][i], 0, B.pos.z + [3.4, 3.4, 4.6][i]); f.vel.set(0, 0, 0); f.st = 'move'; f.face(B.pos, 1, 99); f.stand(); });
    B.pos.x = clamp(B.pos.x, -3, 3);
  }
  capture(dt) {
    const g = this.g, B = this.B, E = this.end; E.t += dt; B.yaw = turnTo(B.yaw, 0, 3 * dt); const once = (k, at, fn) => this.once('e' + k, at, fn, E.t);
    once('roar', .4, () => { g.audio.roar(); g.shake(.4); });
    once('cage', 1.3, () => { for (const f of this.friends) { for (let k = 0; k < 3; k++) { const s = new HexShield(g.scene, { size: .9, ahead: 0, radius: .75 }); this.cages.push({ s, at: f.pos, yaw: k * 2.094 }); } f.an.impulse(-160); } g.audio.tone(988, 1480, .8, .16, 'sine', { a: .05, wet: .8 }); g.audio.glass(.8); });
    once('a', 1.9, () => g.hud.talk('Kenny', 'Não passa. Nem a lâmina passa!'));
    once('b', 4.4, () => g.hud.talk('', 'O lobo leva Suna, Akashi e Kenny dentro do cristal.'));
    once('out', 4.6, () => { g.audio.vanish(); });
    if (E.t > 4.6) { const k = clamp((E.t - 4.6) / 1.4); for (const f of this.friends) { f.fig.u.uDissolve.value = k; if (Math.random() < dt * 14) g.fx.puff(f.pos.clone().setY(rand(.3, 1.6)), '#9fdcff', 1, .5, 1, .8); } B.fig.u.uDissolve.value = k; if (k >= 1) { for (const f of this.friends) f.gone = true; B.gone = true; for (const c of this.cages) c.s.lower(); this.shield.lower(); } }
    once('dark', 7.6, () => g.hud.dark(true));
  }
  frame() { return this.end && this.end.t > 8.4; }
  next() { return { ...RITE(), walked: 1 }; }
  cam() {
    const g = this.g, B = this.B, P = g.player, t = this.t;
    if (this.end) { const e = this.end.t; return { pos: V(B.pos.x + 5.2, 2.2, B.pos.z + 7.4), look: V(B.pos.x * .5, 1.0, B.pos.z + 2.6), fov: 50, kp: e < .15 ? 12 : 3 }; }
    if (this.short || t > 4.6) return { pos: V(3.2, 1.7, 2.6), look: V(0, 1.2, -7), fov: 46, kp: t < .1 ? 300 : 3 };
    return { pos: V(1.4 - t * .25, 3.6 - t * .25, 9.5 - t * .4), look: V(0, -.5, -18), fov: 54, kp: t < .1 ? 300 : 3 };
  }
  render(dt) {
    const g = this.g, B = this.B; if (!this.built) return; const S = this.shield; S.update(dt, B.pos, B.yaw); for (const c of this.cages) c.s.update(dt, c.at, c.yaw); for (const f of this.friends) f.draw(dt);
  }
  dispose() { const g = this.g; for (const f of this.friends) f.dispose(); this.shield?.dispose(); for (const c of this.cages) c.s.dispose(); this.cages = []; this.friends = []; this.shield = null; this.built = 0; g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false; this.B.gone = false; this.B.fig.u.uDissolve.value = 0; }
}

// ================================================================================================================ o pentagrama
const NIGHT = () => ({ boss: 'valeOni', arena: 'cemiterioFalso', task: Night, retry: 'Tentar de novo a partir do cemitério' });
/** ajoelhada, a cabeça caída */
const KNEEL = { ...AT_EASE, h: [0, .52, 0], s: [24, 0, 0], hd: [30, 0, 0], RF: [-.14, 0, -.30, 0, 80], LF: [.14, 0, .28, 0, 0] };
/** a adaga contra o próprio peito */
const RAISED = { ...AT_EASE, hang: 0, two: 0, R: [-.06, 1.34, .46], Rp: [-.9, -.3, -.2], w: [.0, -.15, -1], L: [.26, .86, .02], Lp: [.5, -.2, -1], hd: [-10, 0, 0], s: [-6, 0, 0] };
const STRUCK = { ...RAISED, R: [-.02, 1.28, .15], s: [20, 0, 0], hd: [20, 0, 0], h: [0, .86, 0] };
export class Rite extends Staged {
  build() {
    const g = this.g, A = g.arena, tips = this.tips = A.tips;
    this.andro = this.actor('andromeda', 0, 0, 0); this.andro.fig.steel(false);
    // a adaga é a do jogo (props.js), posta na mão dela só para este instante
    const d = this.dagger = new THREE.Mesh(prop('adaga').geo, celEnv()); d.layers.enable(2); d.visible = false; d.frustumCulled = false; g.scene.add(d);
    this.trio = [this.actor('shinkai', -1.5, 4.2, Math.PI), this.actor('mikhail', 0, 4.8, Math.PI), this.actor('thomas', 1.5, 4.2, Math.PI)];
    this.chosen = CHOSEN.map((id, i) => { const t = tips[[0, 1, 4, 2, 3][i]]; const a = this.actor(id, t.x * .8, t.z * .8, Math.atan2(-t.x, -t.z)); a.gone = true; return a; });
    this.smoke = new Smoke(g.scene, 46); this.smoke.rate = 0; this.smokeAt = V(0, 2.6, 0); this.view = 0;
    const show = k => () => { this.view = k; };
    this.beats = [
      [4.2, '', 'No fundo do vale, um pentagrama riscado no chão.', show(0)],
      [3.2, 'Shinkai', 'Andrômeda? Sai daí.', show(1)],
      [4.6, '', 'Uma fumaça sem corpo desce sobre ela. O demônio Ômega possui Andrômeda.', () => { this.view = 2; this.smoke.rate = 1; this.smokeAt.y = .1; g.audio.tone(90, 45, 3.5, .25, 'sawtooth', { a: .4, wet: .8 }); this.andro.keep(RAISED, .9); this.dagger.visible = true; }],
      [3.6, 'Ômega', 'Só precisamos do melhor.', () => { this.view = 3; }],
      [3.4, '', 'E crava uma adaga no peito.', () => { this.view = 3; this.stab = .9; }],
      [4.6, '', 'Do outro lado do risco, cinco jovens marcados pelo demônio: os Preferidos do Diabo.', () => { this.view = 4; this.smoke.rate = 0; this.andro.keep(KNEEL, .8); this.dagger.visible = false; for (const a of this.chosen) { a.gone = false; g.fx.puff(a.pos.clone().setY(.8), '#14101a', 12, 1.2, 1.6, .6); } g.audio.vanish(); }],
      [4.4, 'Akira Museigen', 'Kenjiro, Akemi, Kamui, Kei e eu. Ele marcou todos nós.', show(5)],
      [4.6, '', 'Só um sairia vivo. Faltam vinte e três horas para a meia-noite.', show(4)],
      [3.6, 'Mikhail', 'Então ninguém fica aqui esperando.', show(1)],
      [5.4, '', 'É a noite dos Cento e Um Mistérios: mais de quinhentos Onis. O plano é segurar a linha e buscar os outros na ferraria.', show(0)],
    ];
    this.stab = 0;
  }
  tick(dt) {
    const g = this.g, a = this.andro; if (this.stab > 0) { this.stab -= dt; if (this.stab <= .5 && !this.struck) { this.struck = 1; a.keep(STRUCK, .12); g.hud.dark(true); g.audio.noise(.14, .5, 2600, 300, { Q: 1 }); g.shake(.5); } if (this.stab <= 0) { g.hud.dark(false); g.hud.cine(true); g.hud.talk(this.beats[this.i][1], this.beats[this.i][2]); } }
    for (const t of this.trio) t.face(a.pos, dt, 4);
  }
  shot() {
    const t = this.i < 0 ? 0 : this.spent || 0, v = this.view;
    return [{ pos: V(.0, 7.6, 14 - t * .25), look: V(0, 0, -.5), fov: 48 }, { pos: V(3.4, 1.9, 6.8), look: V(-.4, 1.2, 1.6) }, { pos: V(1.9 - t * .1, 1.5, 3.5 - t * .1), look: V(0, 1.25, 0) }, { pos: V(.95, 1.5, 2.2), look: V(-.05, 1.3, 0), fov: 40 }, { pos: V(5.2 - t * .2, 3.0, 8.6), look: V(0, .9, -3), fov: 54 }, { pos: V(.6, 1.6, -3.4), look: V(this.chosen[0].pos.x, 1.45, this.chosen[0].pos.z), fov: 34 }][v];
  }
  paint(dt) {
    this.smoke.step(dt, this.smokeAt); const d = this.dagger; if (!d.visible) return; const R = this.andro.fig.rig, hand = R.world('haR'), to = R.world('chest').sub(hand).normalize(); d.position.copy(hand); d.quaternion.setFromUnitVectors(V(0, 1, 0), to);
  }
  next() { return { ...NIGHT(), walked: 1 }; }
  dispose() { this.smoke?.dispose(); this.dagger?.removeFromParent(); super.dispose(); }
}

// ================================================================================================================ a noite
const FORGE = () => ({ boss: 'valeRito', arena: 'ferraria', task: Lesson, retry: 'Rever a ferraria' });
/** as garras e o bote do Oni, e a espada em brasa do maior */
const ONI = { ...L1_POSES.oni, arm: 0 };
const hands = { hang: 0, two: 0, Rp: [-.9, -.3, -.3], Lp: [.9, -.3, -.3], Rg: [-.2, .2, 1], Lg: [.2, .2, 1], fR: .5, fL: .5 };
const oc = k => clip(ONI, k, { blend: .1 });
const oniClips = {
  swipe: oc([K(0, {}), K(.40, { ...hands, R: [-.55, 1.66, -.18], L: [.34, 1.05, .34], s: [-6, -32, 0], hr: [0, -18, 0], h: [0, .9, -.08] }), K(.60, { s: [-8, -34, 0] }), K(.68, { R: [.16, .94, .74], L: [.34, 1.0, -.1], s: [22, 30, 0], hr: [8, 16, 0], h: [0, .80, .22] }, 'snap'), K(1.0, {}), K(1.45, ONI)]),
  twin: oc([K(0, {}), K(.38, { ...hands, R: [-.55, 1.66, -.18], L: [.34, 1.0, .3], s: [-6, -30, 0] }), K(.58, {}), K(.66, { R: [.14, .95, .72], s: [20, 26, 0], h: [0, .82, .16] }, 'snap'), K(.90, { L: [.56, 1.66, -.14], R: [-.3, 1.0, .3], s: [-4, 30, 0] }), K(1.10, {}), K(1.18, { L: [-.16, .94, .76], R: [-.4, .96, -.1], s: [22, -28, 0], h: [0, .80, .26] }, 'snap'), K(1.45, {}), K(1.9, ONI)]),
  pounce: oc([K(0, {}), K(.34, { ...hands, h: [0, .56, 0], s: [34, 0, 0], R: [-.4, .7, -.3], L: [.4, .7, -.3] }), K(.55, {}), K(.74, { y: 1.1, h: [0, .9, 0], s: [-14, 0, 0], R: [-.4, 1.9, .1], L: [.4, 1.9, .1], RF: [-.2, .4, -.3, -18, 50], LF: [.2, .5, .2, 14, 20] }, 'out'), K(1.06, { y: 0, h: [0, .52, .2], s: [36, 0, 0], R: [-.3, .3, .8], L: [.3, .3, .8], RF: [-.2, 0, -.1, -18, 0], LF: [.2, 0, .3, 14, 0] }, 'in'), K(1.5, {}), K(2.0, ONI)]),
};
const ONI_ATTACKS = {
  swipe: { hits: [h(.68, 8, { ...fin, hand: 'L', s: arc(2.5, 70) })], moves: [[.30, .68, 1.6, 8]], range: [0, 9], w: [3] },
  twin: { hits: [h(.66, 6, { hand: 'L', s: arc(2.5, 70) }), h(1.18, 8, { ...fin, hand: 'L', s: arc(2.5, 80) })], moves: [[.28, .66, 1.6, 8], [.88, 1.18, 1.6, 6]], range: [0, 9], w: [2] },
  pounce: { hits: [{ t: 1.06, kind: 'r', dmg: 12, s: { type: 'circle', r: 2.0 }, heavy: 1 }], leap: [.58, 1.06], range: [2.5, 9], w: [1.2] },
  ram: { hits: [h(1.06, 9, { ...fin, hand: 'L', s: arc(2.7, 60) })], moves: [[.56, 1.06, 1.5, 17]], range: [0, 14], w: [1] },
};
const onClips = { ...bossClips, ...oniClips, ram: oniClips.pounce };
const MOVES = { valeOni: [{ id: 'swipe', from: 2.2, w: 3 }, { id: 'twin', from: 2.2, w: 2 }, { id: 'pounce', from: 4.5, w: 1 }], valeOniFogo: [{ id: 'strings', from: 2.8, w: 3 }, { id: 'fang', from: 2.6, w: 1 }, { id: 'ram', from: 6, w: 1 }] };
/** quem vem em cada onda, e por quantas das cinco entradas */
export const WAVES = [
  { list: ['valeOni', 'valeOni', 'valeOni'], doors: [0] },
  { list: ['valeOni', 'valeOni', 'valeOni', 'valeOni'], doors: [1, 4] },
  { list: ['valeOni', 'valeOni', 'valeOniFogo', 'valeOni', 'valeOni'], doors: [2, 3] },
  { list: ['valeOni', 'valeOni', 'valeOni', 'valeOniFogo', 'valeOni', 'valeOni'], doors: [0, 1, 4] },
  { list: ['valeOniFogo', 'valeOni', 'valeOni', 'valeOniFogo', 'valeOni', 'valeOni', 'valeOni'], doors: [0, 1, 2, 3, 4] },
];
const POOL = { valeOni: 3, valeOniFogo: 2 }, LIMIT = 3;
/** os quatro que seguram a linha com o trio */
const HOLD = [['akira', -5.6, -3.4], ['akemi', 5.6, -3.4], ['kamui', -6.2, 3.2], ['kei', 6.2, 3.2]];
class Horde extends Squad {
  of(kind) { return this.all.find(B => B.id === kind && B.out && !B.loose); }
  bring(kind, from, to) { const B = this.of(kind); if (!B) return null; B.enlist(this, from, Math.atan2(to.x - from.x, to.z - from.z)); B.fig.u.uDissolve.value = 0; B.goal = to.clone(); B.st = 'enter'; B.t = 0; return B; }
  drill(dt) { if (this.token || this.g.over || this.g.cine || (this.rest -= dt * (['charge', 'aim', 'cast', 'beam'].includes(this.g.player.st) ? 2.5 : 1)) > 0) return; const L = this.live.filter(B => B.st === 'idle' && B.t > .3); if (!L.length) return; const P = this.g.player.pos, B = L.reduce((a, b) => b.pos.distanceTo(P) + (b === this.last ? 2 : 0) < a.pos.distanceTo(P) + (a === this.last ? 2 : 0) ? b : a), m = pick(MOVES[B.id].flatMap(q => Array(q.w).fill(q))); this.token = this.last = B; B.next = { id: m.id, from: m.from }; B.t = Math.min(B.t, .5); }
}
export class Night {
  constructor(g, leg) { this.g = g; this.leg = leg?.wave !== undefined ? leg : null; this.wave = this.leg?.wave || 0; this.label = 'Meia-noite'; this.k = 0; this.state = 'held'; this.text = ''; this.built = false; this.holders = []; this.et = 0; this.done = {}; this.born = []; this.gone_ = 0; }
  get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live || [this.g.boss]; } get staged() { return this.g.over === 'exit'; }
  get total() { return WAVES.reduce((a, w) => a + w.list.length, 0); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor;
    if (!lead.pool) {
      lead.pool = [lead]; for (const [id, n] of Object.entries(POOL)) for (let i = lead.pool.filter(B => B.id === id).length; i < n; i++) { const f = g.figs[id]; lead.pool.push(new Boss(g, new f.constructor(f.D), id)); }
    }
    this.sq = new Horde(g, lead.pool.length, { down: B => this.down(B) });
    // o Oni de mãos vazias golpeia com as garras: um risco curto, sem anel (por cima do que squad.js dá a cada membro)
    for (const B of this.sq.all) if (!B.fig.wm) Object.defineProperties(B, { swingFx: { value(h) { const f = this.g.fx; f.arc(this.pal, this.pos.clone().setY(1.15), this.yaw, rand(-.7, .7), 1.5, .16, h.back ? -1 : 1); this.g.audio.swing(0); }, configurable: true }, handPos: { value(h, o = V()) { return this.rig.world('haL', o); }, configurable: true } });
    this.holders = HOLD.map(([id, x, z]) => { const a = new Actor(g, id, V(x, 0, z), Math.atan2(x, z)); a.guard(); a.post = V(x, 0, z); return a; });
    this.queue = [...WAVES[this.wave].list]; this.killed = WAVES.slice(0, this.wave).reduce((a, w) => a + w.list.length, 0); this.gap = .8; this.rest = 0; this.door = 0;
    g.cine = false; g.hud.cine(false); g.hud.dark(false); this.announce(); this.gap = 1.6; this.tell();
  }
  announce() { this.g.hud.phaseCard(this.wave ? `Onda ${this.wave + 1} de ${WAVES.length}` : 'Mais de quinhentos Onis', this.wave === WAVES.length - 1 ? 'Os últimos antes da meia-noite' : 'A noite dos Cento e Um Mistérios'); this.g.audio.bell(); }
  tell() { this.k = this.killed / this.total; this.text = `Onda ${this.wave + 1} de ${WAVES.length}`; }
  name() { const B = this.g.boss, e = document.querySelector('#bn'); if (e && e.textContent !== B.C.name) e.textContent = B.C.name; }
  spawn() {
    const g = this.g, A = g.arena, kind = this.queue[0]; if (!this.sq.of(kind)) return; const doors = WAVES[this.wave].doors, E = A.entradas[doors[this.door++ % doors.length]], from = E.origem.clone(); from.x += rand(-.8, .8); from.z += rand(-.8, .8);
    this.sq.bring(kind, from, E.entrada.clone().multiplyScalar(.82)); g.fx.puff(E.entrada.clone().setY(.5), '#1a1c24', 8, 1.2, 1.4, .4); g.audio.tone(120, 70, .7, .14, 'sawtooth', { a: .05, wet: .7 }); this.queue.shift();
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } S.step(dt); this.name(); if (g.over) return;
    if (g.cine) return; S.drill(dt);
    const foes = S.live.filter(B => B.st !== 'enter'); for (const a of this.holders) ally(a, dt, foes, a.post, 16, 7.5, (B, d, who) => { B.damage(d, 2, {}); if (!B.doomed) B.react('light', B.pos.clone().sub(who.pos).setY(0).normalize(), { push: 1.5 }); });
    if (this.queue.length && S.live.length < LIMIT && (this.gap -= dt) < 0) { this.gap = 1.2; this.spawn(); }
    if (!this.queue.length && !S.live.length && S.all.every(B => B.dead || B.out)) { if (this.wave === WAVES.length - 1) { if ((this.rest += dt) > .8) this.midnight(); } else if ((this.rest += dt) > 1.8) this.next_(); }
  }
  next_() {
    const g = this.g, P = g.player; this.wave++; this.rest = 0; this.gap = 1.6; this.door = 0; this.queue = [...WAVES[this.wave].list]; P.hp = P.hpGhost = Math.min(P.maxHp, P.hp + P.maxHp * .22);
    g.mark = { boss: 'valeOni', arena: 'cemiterioFalso', task: Night, wave: this.wave, bout: g.bout, retry: `Tentar de novo a partir da onda ${this.wave + 1}` }; this.announce(); this.tell(); g.audio.sting('phase');
  }
  down(B) { this.killed++; this.gap = Math.max(this.gap, .8); this.tell(); this.g.fx.puff(B.pos.clone().setY(1), '#1a0c0a', 10, 1.2, 2, .8); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  midnight() { const g = this.g; if (g.over) return; this.k = 1; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); }
  frame(dt) {
    const g = this.g; this.et += dt; this.once('bell', .5, () => { g.audio.bell(); g.hud.talk('', 'Meia-noite.'); }); this.once('b2', 2.0, () => g.audio.bell()); this.once('c', 3.4, () => g.hud.talk('Kenjiro', 'A linha aguentou. Mikhail, comigo, até a ferraria.')); this.once('dark', 6.4, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 7.2;
  }
  cam() { const P = this.g.player.pos, u = clamp(this.et / 6); return { pos: V(P.x * .5 + 4.4 - u * 2, 2.2 + u * 3, P.z * .5 + 8), look: V(0, 2 + u * 5, -16), fov: 50, kp: 2.2 }; }
  next() { return { ...FORGE(), walked: 1 }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); for (const a of this.holders) a.draw(dt); }
  dispose() { if (!this.built) return; this.sq.dispose(); for (const a of this.holders) a.dispose(); this.holders = []; this.built = false; this.g.hud.cine(false); this.g.hud.talk(); this.g.hud.dark(false); }
}

// ================================================================================================================ a ferraria
const WIND = '#dfeaf2', PALWIND = { a: WIND, b: '#5a6a78', hot: '#ffffff', style: 1 };
export class Lesson extends Staged {
  build() {
    const g = this.g; this.kenji = this.actor('kenjiro', -1.4, -1.2, Math.PI / 2); this.mika = this.actor('mikhail', 1.4, -1.2, -Math.PI / 2); this.others = [this.actor('shinkai', -2.6, 2.6, Math.PI - .5), this.actor('thomas', 2.6, 2.6, Math.PI + .5)];
    this.kenji.guard(); this.mika.guard(); this.fx_ = null; this.view = 0; const show = k => () => { this.view = k; };
    const form = (a, k, cam) => () => { this.view = cam; this.fx_ = { a, k, t: 0, n: 0 }; if (k === 'cloud') a.play('charge'); else if (k === 'spin') a.play('cyclone'); else a.play('l1'); };
    this.beats = [
      [4.0, '', 'Meia-noite. Na ferraria, com a forja acesa.', show(0)],
      [3.6, 'Kenjiro', 'Fūhaku é vento. Sozinho ele é fraco: só fica forte unido.', show(1)],
      [3.6, 'Kenjiro', 'Primeiro, a nuvem.', form(this.kenji, 'cloud', 2)],
      [3.6, 'Kenjiro', 'Depois, o giro.', form(this.kenji, 'spin', 2)],
      [3.8, 'Kenjiro', 'E então os cortes. Agora você.', form(this.kenji, 'cuts', 2)],
      [3.0, 'Mikhail', 'Nuvem.', form(this.mika, 'cloud', 3)],
      [3.0, 'Mikhail', 'Giro.', form(this.mika, 'spin', 3)],
      [3.4, 'Mikhail', 'Cortes.', form(this.mika, 'cuts', 3)],
      [3.8, '', 'Mikhail aprende o Fūhaku.', show(0)],
    ];
  }
  tick(dt) {
    const g = this.g, F = this.fx_; this.kenji.face(this.mika.pos, dt); this.mika.face(this.kenji.pos, dt); for (const o of this.others) o.face(this.mika.pos, dt, 3);
    if (!F) return; const a = F.a, c = a.fig.rig.pos, t = F.t += dt;
    if (F.k === 'cloud' && t < 1.6) { if (Math.random() < dt * 40) g.fx.fumaca(c.clone().add(V(rand(-.8, .8), rand(.2, 1.4), rand(-.8, .8))), rand(.5, .9), rand(.8, 1.4), V(rand(-.4, .4), rand(.1, .4), rand(-.4, .4)), { col: WIND, dens: .45 }); if (!F.n) { F.n = 1; g.audio.noise(1.6, .2, 300, 900, { Q: 1, a: .4 }); } }
    if (F.k === 'spin' && !F.n) { F.n = 1; g.fx.tornado(PALWIND, c.clone(), 1.1, 2.4, 1.0); g.audio.noise(.9, .3, 400, 2400, { Q: 1 }); g.fx.dustRing(c, 1.6); }
    if (F.k === 'cuts') { const at = [.15, .55, .95][F.n]; if (at !== undefined && t > at) { const i = F.n++; a.play('l' + (i + 1)); g.fx.arc(PALWIND, c.clone().setY(1.2), a.yaw, [-.5, .5, 0][i], 2.4, .28, i % 2 ? -1 : 1); g.audio.swing(1); } }
  }
  shot() {
    const t = this.spent || 0, v = this.view; return [{ pos: V(.0, 2.1, 5.8 - t * .2), look: V(0, 1.1, -1.5), fov: 50 }, { pos: V(1.2, 1.6, 1.2), look: V(-1.4, 1.35, -1.2), fov: 40 }, { pos: V(1.0 - t * .1, 1.5, 2.9), look: V(-1.1, 1.15, -1.2), fov: 46 }, { pos: V(-1.0 + t * .1, 1.5, 2.9), look: V(1.1, 1.15, -1.2), fov: 46 }][v];
  }
  next() { return null; }
  card() { return { title: 'Meia-noite', line: 'Mikhail aprende o Fūhaku. Akira leva o grupo ao Distrito do Pecado.', rank: 1 }; }
}

// ================================================================================================================ as entradas
const tune = (o, hp, extra = {}) => { Object.assign(o.tune, { phaseHp: [hp], ...extra }); return o; };
/** um Oni da horda: vida curta, sem escudo, um golpe pesado o derruba */
const oni = (name, fig, hp, o) => ({
  battle: 1, part: 1, name, fig, vs: '#3a0e08', spared: 1, attacks: ONI_ATTACKS, clips: onClips, stance: ONI, style: { freq: 1.55, stride: .36, lean: 14 }, tune: { phaseHp: [hp], block: .12, beside: .7, parried: 40, postureDecay: 9, rate: [1], gap: [[.3, .7]], tell: .46, brokenFor: 1 }, opener: [[]], special: 'pounce', fallback: 'swipe', aura: [.8, .2, .1], warm: '#ffc8a0', eye: 1.6, arena: 'cemiterioFalso',
  title: 'O cemitério falso', phases: [['A noite dos Cento e Um Mistérios', 'O cemitério falso']], win: ['', ''], lose: ['A linha caiu', ['As garras vêm uma ou duas vezes: apare a segunda para abrir o Oni. O bote não se apara, saia debaixo.', 'Não deixe os Onis cercarem você: golpes pesados acertam quem está ao lado.']], ...o,
});
export const VALE = {
  vale: {
    ...tune(creature({
      name: 'Lobo do Vale', figure: () => ATO1_BODIES.wolf(), own: WOLF_BODY, clips: stills(WOLF_CLIPS), attacks: WOLF_ATTACKS, fallback: 'bite', special: 'pounce', arena: 'valeAmanhecer', title: 'Vale do Amanhecer', phases: [['Ele ergue um escudo de cristal', 'O lobo do vale']], task: Valley, art: 'vale', girth: .35, eye: 1.3, wide: 1.5, vs: '#3a2412', warm: '#ffd0a0', aura: [.9, .45, .1],
      lose: ['O lobo do vale', ['O escudo de cristal cobre a frente. Pelos lados e por trás ele não protege.', 'Um golpe pesado racha o cristal, o segundo parte: aproveite antes que ele se refaça.', 'A mordida se apara. O salto não: saia debaixo.']],
    }), 4200, { gap: [[.7, 1.2]] }),
    then: ['valeRito', 'valeOni', 'valeOniFogo', 'suna', 'akashi', 'kenny', 'andromeda', ...CHOSEN], legs: ['pentagrama', 'cemiterioFalso', 'ferraria'],
  },
  /** quem segura o lugar do chefe enquanto a cena roda: não aparece */
  valeRito: { battle: 1, part: 1, name: 'Ômega', fig: 'omega', attacks: {}, clips: bossClips, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena: 'pentagrama', title: 'Vale do Amanhecer', vs: '#1a1424', phases: [['', '']], win: ['', ''], lose: ['', ['']] },
  valeOni: oni('Oni', 'oni', 170),
  valeOniFogo: oni('Oni da espada de fogo', 'onifogo', 420, { attacks: HOODED_ATTACKS, clips: nightClips, stance: NS, blade: 1, special: 'fang', fallback: 'strings', style: { freq: 1.25, stride: .34, lean: 8 }, eye: 1.85 }),
};
