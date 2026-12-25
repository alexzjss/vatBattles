// Ato I, capítulo 1.5, "Distrito do Pecado": o capítulo inteiro. As entradas de BOSSES (bosses.js pega PECADO) e as três tarefas que as ligam:
//   Horda     o distrito cheio de Onis recém-nascidos: um bando (squad.js), três de cada vez
//   Cena      as passagens puláveis: a chegada à mansão, o Codex, os amuletos e a Lança na forja, e a partida com John
//   Possuido  Mikhail tomado pelo Trovão Branco, na forja: ele cede, não morre
// Cada passagem é um Game.shift(); perder na forja retoma da própria luta.
import * as THREE from 'three'; import { V, clamp, rand, smooth, lerp, turnTo, yawDir } from '../../core/math.js';
import { Squad } from '../squad.js'; import { TUNE, HEROES } from '../tuning.js'; import { TROVAO_ATTACKS } from '../trovao.js';
import { trovaoClips, TS, RIDE } from '../../anim/trovaoClips.js'; import { clawClips, CS_ } from '../../anim/clawClips.js'; import { clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { AT_EASE } from '../../anim/l1Poses.js';
import { loadFighter, Fighter } from '../../characters/fighter.js'; import { dress } from '../../characters/roster.js'; import { ATO1_BODIES } from '../../characters/ato1/index.js'; import { Blaze } from '../../characters/john.js'; import { prop } from '../../characters/props.js';
import { HorseFire, LanceAura } from '../../vfx/ato1Fx.js'; import { PAL, lights } from '../../vfx/vfx.js'; import { celEnv } from '../../render/cel.js'; import { kbd } from '../../ui/glyph.js'; import { LABELS } from '../../core/input.js';
import { clear } from '../../campaign.js'; import { ITEMS } from '../gear.js'; import { RUA } from '../../world/ato1b/distrito.js';

const PALE = '#c8f4ff', FIRE = { a: '#ffb42a', b: '#8a3a04', hot: '#fff2c4', style: 1 };
Object.assign(PAL, { pecado: { a: '#ff4a3a', b: '#4a0a10', hot: '#ffd8c8', style: 2 }, possuido: { a: PALE, b: '#1c5a7a', hot: '#ffffff', style: 2 } });
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// ---- o distrito: os Onis recém-nascidos ----
const arc = (r = 2.6, a = 70) => ({ type: 'arc', r, a });
const ONI_ATTACKS = {
  rake: { hits: [{ t: .74, kind: 'p', dmg: 7, hand: 'R', s: arc() }, { t: 1.28, kind: 'p', dmg: 9, hand: 'L', s: arc(), fin: 1, heavy: 1 }], moves: [[.40, .74, 1.5, 8], [.95, 1.28, 1.5, 8]], range: [0, 9], w: [1] },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 12, s: { type: 'circle', r: 2.2 }, heavy: 1 }], moves: [[.66, 1.10, .8, 14]], range: [0, 12], w: [1] },
};
/** entram curvados, do jeito que param: o rugido das clawClips abre os braços em cruz */
const ONI_CLIPS = { ...clawClips, intro: clip(CS_, [K(0, { h: [0, .60, -.10], s: [38, 0, 0], hd: [-40, 0, 0] }), K(1.4, {})]) };
const ONI_MOVES = [{ id: 'rake', from: 2.7, w: 3 }, { id: 'pounce', from: 5.0, w: 1 }];
/** garras nuas: nem lâmina nem raio */
const ONI_SWING = {
  handPos(h, o = V()) { return this.rig.world(h.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw);
    if (h.s?.type === 'circle') { const q = this.pos.clone().addScaledVector(d, .3); f.dustRing(q, h.s.r); f.chunks(q, 8, 6, '#8a92a6'); f.puff(q, '#aab3c6', 6, 1, 3, .4); g.audio.boom(.5); g.shake(.2); return; }
    g.audio.swing(h.heavy ? 1 : 0); g.audio.punch(); f.arc(this.pal, this.pos.clone().setY(1.2), this.yaw, h.hand === 'L' ? .5 : -.5, 1.8, .16, h.hand === 'L' ? -1 : 1);
  },
};
const COUNT = 10;
/** de onde eles saem: as duas pontas da rua */
const ENDS = [[-3.5, -12], [3.5, -12], [0, -13], [-3, 12], [3, 12]];
export class Horda {
  constructor(g) { this.g = g; this.built = false; this.et = 0; this.done = {}; this.left = COUNT; this.gap = 2; }
  get idle() { return true; } get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; } get staged() { return this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; this.sq = new Squad(g, 3, { down: () => this.tell() });
    for (const B of this.sq.all) Object.assign(B, ONI_SWING);
    [[0, -6], [-4, -8], [4, -8]].forEach(([x, z], i) => { const B = this.sq.all[i]; B.enlist(this.sq, V(x, 0, z), 0); B.set('intro', 'intro'); B.an.t = i * .2; this.left--; }); this.tell();
  }
  tell() { const n = this.left + (this.sq?.live.length || 0), e = document.querySelector('#bn'); if (e) e.textContent = n > 1 ? `Onis recém-nascidos, faltam ${n}` : 'Onis recém-nascidos, o último'; }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); }
    S.step(dt); for (const B of S.live) g.arena.clampIn?.(B.pos, .6); if (g.over) return;
    S.drill(dt, ONI_MOVES);
    if (this.left > 0 && S.live.length < 3 && (this.gap -= dt) < 0) { const P = g.player.pos, q = ENDS.map(([x, z]) => V(x, 0, z)).sort((a, b) => b.distanceTo(P) - a.distanceTo(P))[Math.floor(rand(2))], to = V(clamp(q.x, -RUA.x + 1.5, RUA.x - 1.5), 0, q.z * .55); if (S.send(q, to)) { this.left--; this.gap = 1.6; g.audio.roar(); this.tell(); } }
    if (!this.left && !S.live.length && S.all.every(B => B.dead || B.out)) this.clear();
  }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.sting('win'); g.hud.cine(true); }
  won() { } hit() { }
  frame(dt) { const g = this.g; this.et += dt; this.once('say', .6, () => g.hud.talk(HEROES[g.player.id].name, 'Acabaram. Por enquanto.')); this.once('dark', 2.8, () => g.hud.dark(true)); return this.et > 3.8; }
  cam() { const P = this.g.player, d = yawDir(P.yaw); return { pos: P.pos.clone().addScaledVector(d, 3.4).setY(1.7), look: P.pos.clone().setY(1.25), fov: 46, kp: 2 }; }
  next() { return VISIT(); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); }
  dispose() { this.g.hud.talk(); if (!this.built) return; this.sq.dispose(); this.built = false; }
}

// ---- as passagens ----
const HOLD = .8;
const HOLDING = { ...AT_EASE, hang: 0, R: [-.36, 1.02, .24], Rp: [-1, -.4, -.3], w: [-.08, .99, .08], L: [.27, .86, .02], Lp: [.5, -.2, -1] };
/** uma passagem: leg.script(cena) prepara quem está em cena e devolve as falas. Cada fala: { who, line, dur, cam, on(), tick(dt, t) }. Segurar Carregar pula. */
export class Cena {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.hush = this.unarmed = this.staged = true; this.actors = []; this.things = []; this.i = -1; this.t = 0; this.held = 0; this.over_ = 0; this.cam_ = null; this.beats = null; }
  get idle() { return true; }
  get prompt() { return this.i >= 0 && !this.over_ ? 'light|Continuar' : null; }
  /** um lutador da cena: o do jogador anda no lugar dele, os outros ficam parados, de braços soltos */
  put(id, x, z, yaw, o = {}) {
    const g = this.g, P = g.player; if (id === P.id) { P.pos.set(x, 0, z); P.yaw = yaw; if (o.calm) P.fig.steel(false); return { fig: P.fig, pos: P.pos, player: 1, get yaw() { return P.yaw; } }; }
    let a = this.actors.find(q => q.id === id); if (!a) { const fig = g.figs[id]; g.scene.add(fig.group); a = { id, fig, pos: V(), yaw: 0, pose: AT_EASE, hidden: false }; this.actors.push(a); for (const c of fig.cloths) c.ready = false; }
    a.pos.set(x, o.y || 0, z); a.yaw = yaw; a.pose = o.pose || AT_EASE; a.hidden = !!o.hidden; if (o.calm !== 0) a.fig.steel(false); return a;
  }
  /** algo que a cena cria: { update(dt), dispose() } */
  add(o) { this.things.push(o); return o; }
  prepare() {
    const g = this.g; g.cine = true; g.hud.cine(true); g.lock = false; g.boss.gone = true; g.boss.inv = true; g.boss.seize('scene'); g.boss.pos.set(0, 0, -20); g.audio.music(-1); g.player.vel.set(0, 0, 0);
    this.beats = this.leg.script(this); const w = document.querySelector('#walk'); w.classList.add('on'); w.children[0].textContent = ''; w.children[1].innerHTML = `Segure ${kbd(LABELS[g.hud.dev].charge, g.hud.dev)} para pular a cena`; this.next_();
  }
  next_() {
    const g = this.g; if (++this.i >= this.beats.length) { this.i = this.beats.length - 1; return this.leave(); }
    const b = this.beats[this.i]; this.t = 0; g.hud.talk(b.who || '', b.line || ''); if (!b.line) g.hud.talk(); if (b.cam) { this.cam_ = b.cam; if (!this.i) { const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); } } b.on?.();
  }
  key(a) { if ((a === 'light' || a === 'confirm') && !this.over_ && this.t > .35) this.next_(); }
  leave() { if (this.over_) return; const g = this.g; this.over_ = .001; g.hud.talk(); g.hud.dark(true); g.hud.skip(0); document.querySelector('#walk').classList.remove('on'); }
  step(dt) {
    const g = this.g; if (g.over) return; if (!this.beats) this.prepare(); g.player.vel.set(0, 0, 0); g.boss.gone = true;
    if (this.over_) { this.over_ += dt; if (this.over_ > .8) { g.over = 'exit'; g.endT = 0; } return; }
    this.t += dt; const b = this.beats[this.i]; b.tick?.(dt, this.t);
    /* quem ainda segura o botão da passagem anterior tem de soltar antes */ const down = g.input.held('charge'); if (!down) this.free = true; this.held = down && this.free ? this.held + dt : 0; g.hud.skip(clamp(this.held / HOLD)); if (this.held >= HOLD) return this.leave();
    if (this.t > (b.dur || Math.max(2.8, 1.4 + (b.line || '').length * .055))) this.next_();
  }
  hit() { } won() { } frame() { return true; } next() { return this.leg.to ? { ...this.leg.to } : null; }
  card() { return { title: 'O trovão se cala', line: 'Mikhail voltou a si, e John levou Kenny para tratamento. A Lança da Criação já está no equipamento do Thomas.', rank: 1 }; }
  cam() { const c = typeof this.cam_ === 'function' ? this.cam_() : this.cam_; return c && { kp: this.i === 0 && this.t < .1 ? 400 : 2.4, fov: 46, ...c }; }
  render(dt) {
    for (const a of this.actors) { const F = a.fig; F.group.visible = !a.hidden; if (a.hidden) continue; F.rig.pos.copy(a.pos); F.rig.yaw = a.yaw; F.act = false; F.rdt = this.g.rdt; F.update(dt, a.an ? a.an.update(dt, 0, 0, 4) : a.pose); }
    for (const o of this.things) o.update?.(dt);
  }
  dispose() {
    const g = this.g; for (const a of this.actors) { a.fig.group.visible = false; a.fig.u.uDissolve.value = 0; a.fig.steel(true); } for (const o of this.things) o.dispose?.(); this.things = []; this.actors = []; g.player.fig.steel(true);
    g.hud.talk(); g.hud.skip(0); g.hud.cine(false); g.cine = false; g.boss.gone = false; document.querySelector('#walk').classList.remove('on');
  }
}
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
const name = id => HEROES[id].name, shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
/** o outro dos dois que podem ser jogados, para quem não está sendo controlado */
const two = c => { const me = c.g.player.id; return [me, me === 'thomas' ? 'shinkai' : 'thomas']; };

/** a chegada: a mansão na neve e quem mora nela */
function chegada(c) {
  c.g.arena.scene.visible = true; const [me, you] = two(c);
  c.put('yae', 0, -5.5, 0); c.put('tsukasa', -1.7, -6, .15); c.put('ayame', 1.7, -6, -.15); c.put('elisa', 3.1, -5.4, -.35); c.put('murata', -3.4, -5.2, .4);
  c.put(me, -.7, 1.2, Math.PI, { calm: 1 }); c.put(you, .9, 1.4, Math.PI, { calm: 1 }); c.put('possuido', -2.2, 1.8, Math.PI); c.put('andromeda', 2.4, 1.8, Math.PI);
  return [
    told('Depois do distrito, uma mansão na neve de Nilfheim abre as portas para eles.', shot(5.5, 2.6, 7.5, -.5, 2.0, -6, 52)),
    say('Yae', 'Entrem, antes que a neve os leve. Eu sou a Yae.', shot(1.3, 1.6, -2.4, 0, 1.5, -5.5, 40)),
    say('Yae', 'Estas são Tsukasa, Ayame e Elisa, minhas filhas. O da máscara é o Murata, o ferreiro.', shot(-.3, 1.9, 0, -.3, 1.35, -5.8, 56)),
    say('Yae', 'Primeiro vocês precisam ouvir uma coisa.', shot(1.0, 1.5, -2.8, 0, 1.5, -5.5, 36)),
  ];
}
/** a biblioteca: o Codex Signatarius Zero */
function codex(c) {
  const [me, you] = two(c), k = c.g.arena.codice || V(0, 0, -3), x = k.x, z = k.z;
  c.put('yae', x, z - .8, 0); c.put(me, x - 1.3, z + 1.8, face(x - 1.3, z + 1.8, x, z - .8), { calm: 1 }); c.put(you, x + 1.2, z + 2.0, face(x + 1.2, z + 2.0, x, z - .8), { calm: 1 }); c.put('possuido', x - 2.4, z + 1.2, face(x - 2.4, z + 1.2, x, z - .8)); c.put('andromeda', x + 2.4, z + 1.2, face(x + 2.4, z + 1.2, x, z - .8));
  const at = shot(x + 2.2, 2.0, z + 3.8, x - .4, 1.3, z - .2, 48), near = shot(x + .5, 1.65, z + 1.2, x, 1.45, z - .8, 40);
  return [
    say('Yae', 'Codex Signatarius Zero. O primeiro registro de todos.', at),
    say('Yae', 'No princípio, o Criador, e diante dele o Caos, que também chamam de Samael.', near),
    say('Yae', 'Dois guardiões vieram depois: Jikhronos guarda o tempo, Platzgon guarda o espaço.', near),
    say('Yae', 'Sete anjos: Miguel, Rafael, Gabriel, Ludociel, Babel, Azrael e Lúcifer.', near),
    say('Yae', 'Lúcifer caiu. Desde a guerra ancestral contra Miguel, está preso no Tártaro.', near),
    say(name(me), 'E o que isso tem a ver com a gente?', at),
    say('Yae', 'Mais do que você gostaria. Venham para a forja.', at),
  ];
}
/** a forja: os amuletos, o Cataclismo, a fênix e a Lança, e o Trovão Branco */
function forja(c) {
  const g = c.g, f = g.fx, [me, you] = two(c);
  const mik = c.put('possuido', -2.4, -1.2, face(-2.4, -1.2, 0, -.6)), and = c.put('andromeda', 2.4, -1.2, face(2.4, -1.2, 0, -.6)), sh = c.put('shinkai', 0, 2.0, Math.PI, { calm: 1 }), th = c.put('thomas', 3.6, 2.6, face(3.6, 2.6, 0, -.5), { calm: 1 });
  c.put('yae', -3.8, 2.6, face(-3.8, 2.6, 0, -.6)); c.put('murata', -4.6, -3.0, face(-4.6, -3.0, 0, -1)); c.put('tsukasa', -5.4, 2.0, face(-5.4, 2.0, 0, 0)); c.put('ayame', -5.0, 3.6, face(-5.0, 3.6, 0, 0)); c.put('elisa', 5.4, 3.6, face(5.4, 3.6, 0, 0));
  const mid = V(0, 1.4, -.6), wide = shot(.4, 2.4, 6.4, 0, 1.2, -1, 52), who = a => { const d = yawDir(a.yaw); return { pos: a.pos.clone().addScaledVector(d, 2.6).setY(1.6), look: a.pos.clone().setY(1.3), fov: 40 }; };
  const chest = a => a.pos.clone().setY(1.25);
  /* o que se vê de cada amuleto: uma luz que pulsa no peito e um fio até o centro */
  const hum = (a, col) => { let t = 0; return (dt) => { if ((t -= dt) > 0) return; t = .12; const p = chest(a); f.sparks(p, col, 4, 2.5, { life: .5, g: -1 }); f.bolt(p, mid, col, .02, .12, .25); lights.flash(p, col, 4, .2, .7); }; };
  const storm = (dt, t) => { if (Math.random() < dt * 14) { const a = rand(6.28); f.bolt(mid, mid.clone().add(V(Math.sin(a) * 2.6, rand(-1, 1.6), Math.cos(a) * 2.6)), ['#9effe6', '#b06bff', '#fff27a'][Math.floor(rand(3))], .05, .18, .5); } if (Math.random() < dt * 8) f.ring(['#9effe6', '#b06bff', '#fff27a'][Math.floor(rand(3))], mid, .2, 2.4, .5, { w: .12 }); g.shake(dt * .7); };
  const lance = { m: null, aura: null, t: 0 };
  c.add({ update: dt => { if (!lance.m) return; lance.t += dt; if (lance.held) { /* a lança em pé na mão, a ponta para cima (o jogador já foi desenhado neste quadro: redesenha) */ if (th.player) th.fig.update(dt, HOLDING); else th.pose = HOLDING; lance.aura.update(dt, th.fig.rig.weapon.m); return; } const y = lerp(2.6, 1.5, smooth(0, 3, lance.t)); lance.m.matrix.makeRotationY(lance.t * 1.2).setPosition(0, y - .9, -.6); lance.m.matrixWorldNeedsUpdate = true; lance.aura.update(dt, lance.m.matrix); }, dispose: () => { lance.m?.removeFromParent(); lance.aura?.dispose(); if (lance.held) dress(th.fig, 'thomas'); } });
  const phoenix = (dt, t) => { const y = .6 + t * .55; if (Math.random() < dt * 40) f.embers(V(rand(-.4, .4), y, -.6 + rand(-.4, .4)), FIRE, 3, .35); if (Math.random() < dt * 6) { const s = Math.random() < .5 ? -1 : 1; f.arc(FIRE, V(s * .5, clamp(y, 1.2, 2.8), -.6), s * 1.57, s * -.45, 1.9, .45, s); } lights.flash(V(0, y, -.6), '#ff9a2a', 8, .15, 1); };
  /* a sombra do Trovão Branco, atrás dele */
  let ghost = null;
  const rise = (dt, t) => { if (!ghost) return; ghost.fig.u.uDissolve.value = clamp(1 - t * .6, .35, 1); if (Math.random() < dt * 9) f.bolt(ghost.pos.clone().setY(3.4), mik.pos.clone().setY(1.4), PALE, .06, .16, .9); };
  const enter = (dt, t) => { if (!ghost) return; const k = smooth(.2, 1.8, t); ghost.pos.lerpVectors(ghost.from, mik.pos, k); ghost.fig.u.uDissolve.value = lerp(.35, 1, smooth(1.0, 2.0, t)); if (t > 2 && !ghost.hidden) { ghost.hidden = true; mik.fig.u.uEyeDark.value = 1; const p = chest(mik); g.impact(.7, PALE, p); g.shake(.6); g.audio.zap(1.4); g.audio.boom(1); for (let i = 0; i < 3; i++) f.bolt(p.clone().add(V(rand(-2, 2), 4, rand(-2, 2))), p, i ? PALE : '#ffffff', .1, .35, 1); mik.fig.u.uEye.value = 1; mik.fig.u.uEyeCol.value.set('#e8fbff'); } };
  c.add({ dispose: () => { mik.fig.u.uEyeDark.value = 0; } });
  return [
    told('Na forja, três amuletos começam a ressoar.', wide, { on: () => g.audio.tone(220, 330, 2, .12, 'sine', { a: .4, wet: .8 }) }),
    told('O Tornado Cinético, de Mikhail.', who(mik), { tick: hum(mik, '#9effe6'), on: () => g.audio.noise(.8, .3, 300, 1400, { Q: 2 }) }),
    told('O Yorukatta, de Andrômeda.', who(and), { tick: hum(and, '#b06bff'), on: () => g.audio.tone(90, 60, 1.4, .25, 'sawtooth', { a: .2, wet: .6 }) }),
    told('E o Raiha, de Shinkai.', who(sh), { tick: hum(sh, '#fff27a'), on: () => g.audio.zap(.9) }),
    told('Juntos, os três formam um Cataclismo.', wide, { tick: storm, on: () => { g.audio.roar(); g.shake(.4); }, dur: 3.4 }),
    say('Yae', 'Para trás! Se isso crescer, leva a mansão inteira. Eu selo.', shot(-1.4, 1.9, 4.4, -3.2, 1.4, 1, 46), { tick: storm, dur: 2.6 }),
    told('Os raios roxos de Yae fecham o Cataclismo.', wide, { on: () => { const y = V(-3.8, 1.3, 2.6); for (let i = 0; i < 6; i++) f.bolt(y, mid.clone().add(V(rand(-1, 1), rand(-.6, .8), rand(-1, 1))), '#b06bff', .09, .5, .7); f.ring('#b06bff', mid, 3, .1, .7, { w: .2 }); g.impact(.6, '#d8b0ff', mid); g.audio.zap(1.2); g.audio.boom(.8); g.shake(.5); } }),
    told('Do Arco de Ra e da adaga de Shinkai nasce uma fênix de fogo.', shot(2.2, 2.2, 4.2, 0, 2.0, -.6, 50), { tick: phoenix, on: () => { g.audio.roar(); }, dur: 3.6 }),
    told('A fênix se fecha sobre si mesma e vira a Lança da Criação.', shot(1.2, 1.7, 2.6, 0, 1.6, -.6, 46), { on: () => { g.clarao(null, .4); f.ring(FIRE.a, mid, .2, 3.4, .6, { w: .2 }); f.embers(mid, FIRE, 40, 1); g.audio.glass(1); const m = lance.m = new THREE.Mesh(prop('lancara').geo, celEnv()); m.matrixAutoUpdate = false; m.frustumCulled = false; m.layers.enable(2); g.scene.add(m); lance.aura = new LanceAura(g.scene, 'ra'); }, dur: 3.4 }),
    told('Ela escolhe Thomas.', () => ({ pos: th.pos.clone().addScaledVector(yawDir(th.yaw), 3.8).setY(1.5), look: th.pos.clone().setY(1.0), fov: 42 }), { on: () => { lance.held = true; lance.m.visible = false; th.fig.arm('lancara'); th.fig.steel(true); f.embers(chest(th), FIRE, 24, .6); g.audio.zap(.8); } }),
    told('Então o ar da forja muda. Algo mais responde ao Cataclismo.', who(mik), { tick: rise, on: () => { g.audio.tone(60, 45, 2.6, .35, 'sawtooth', { a: .4, wet: .7 }); const d = yawDir(mik.yaw); ghost = c.put('trovao', mik.pos.x - d.x * .9, mik.pos.z - d.z * .9, mik.yaw, { y: .35 }); ghost.from = ghost.pos.clone(); ghost.fig.u.uDissolve.value = 1; } }),
    say('Mikhail', 'Saiam de perto de mim... agora!', who(mik), { tick: rise, dur: 2.4 }),
    told('O Trovão Branco toma Mikhail.', who(mik), { tick: enter, dur: 3.2 }),
    say(name(me), me === 'thomas' ? 'Ninguém mata ninguém aqui. Eu derrubo você, Mikhail.' : 'Aguenta firme. A gente te derruba, mas não te mata.', who(c.put(me, sh.player ? 0 : 3.6, sh.player ? 2 : 2.6, Math.PI)), {}),
  ];
}
/** depois da luta: John vem buscar Kenny */
function partida(c) {
  const g = c.g, f = g.fx, [me, you] = two(c);
  const mik = c.put('possuido', -1.3, -1.8, .25); c.put(me, .7, .8, face(.7, .8, 2.6, -3), { calm: 1 }); c.put(you, -.9, .9, face(-.9, .9, 2.6, -3), { calm: 1 });
  const ken = c.put('kenny', 2.0, -2.4, face(2.0, -2.4, 4, -3.6));
  const horse = ATO1_BODIES.horse(); g.scene.add(horse.group); horse.rig.pos.set(11, 0, -3.8); horse.rig.yaw = -Math.PI / 2;
  const john = c.put('john', 11, -3.8, -Math.PI / 2, { pose: RIDE, calm: 0 }); john.fig.steel(false); const fire = new HorseFire(g.scene, horse), blaze = new Blaze(g.scene).on(john.fig); g.renderer.compile(g.scene, g.cam);
  const H = { to: V(3.6, 0, -3.6), from: V(11, 0, -3.8), v: 0, away: false };
  const seat = (a, dz = 0) => { const s = horse.at('seat'), d = yawDir(horse.rig.yaw); a.pos.copy(s).addScaledVector(d, dz); a.pos.y -= .80 * a.fig.rig.scale; a.yaw = horse.rig.yaw; a.pose = RIDE; };
  c.add({ update: dt => { horse.update(dt); seat(john); if (H.mounted) seat(ken, -.5); fire.update(dt); blaze.step(dt, g.cam); }, dispose: () => { fire.dispose(); blaze.off(); blaze.dispose(); horse.group.removeFromParent(); horse.dispose?.(); } });
  const ride = (dt, t) => { horse.rig.pos.lerpVectors(H.from, H.to, smooth(0, 2.4, t)); if (t > 2.5 && !H.rear) { H.rear = 1; horse.state = 'rear'; g.audio.roar(); } };
  const gallop = (dt, t) => { if (!H.away) return; horse.rig.yaw = turnTo(horse.rig.yaw, 0 + .7, 3 * dt); H.v = Math.min(14, H.v + 9 * dt); horse.rig.pos.addScaledVector(yawDir(horse.rig.yaw), H.v * dt); };
  return [
    say(name(me), 'Acabou, Mikhail. É você de novo?', shot(-3.4, 1.7, 1.4, -.5, 1.2, -1.1, 46)),
    say('Mikhail', 'Eu... ataquei vocês.', shot(.2, 1.55, .5, -1.3, 1.45, -1.8, 38)),
    say(name(you), 'Não foi você. E todo mundo continua de pé.', shot(-2.6, 1.7, 2.2, -.4, 1.2, -.6, 46)),
    told('Do meio da neve, em chamas, vem John, o Cavaleiro Fantasma.', shot(-.6, 1.8, 2.6, 4.6, 1.6, -3.8, 52), { tick: ride, dur: 3.6, on: () => { horse.state = null; g.audio.noise(1.2, .3, 200, 900, { Q: 1, a: .5 }); } }),
    say('John', 'O Kenny vem comigo. Precisa de tratamento.', shot(1.0, 2.1, .2, 3.6, 1.8, -3.6, 42), { on: () => { horse.state = null; } }),
    told('Kenny monta atrás dele, e o cavalo em chamas some na neve.', shot(-1.6, 2.2, 3.4, 4, 1.4, -2, 54), { on: () => { H.mounted = 1; H.away = true; g.audio.roar(); f.puff(H.to, '#c9d2e4', 16, 2, 4, .6); }, tick: gallop, dur: 3.6 }),
  ];
}
const leg = (arena, script, to) => ({ boss: 'possuido', arena, task: Cena, script, to, last: 1 });
const FIGHT = () => ({ boss: 'possuido', arena: 'forjaYae', task: Possuido, retry: 'Tentar de novo a partir de Mikhail' });
const VISIT = () => leg('mansaoYae', chegada, leg('bibliotecaYae', codex, leg('forjaYae', forja, FIGHT())));

// ---- Mikhail possuído ----
/** um passo de luz até o outro lado do herói, sobre a linha que ele já marcou no chão */
const mark = (B, g) => { const P = g.player, a = B.toPlayer(); B.trail_ = { a, p: P.pos.clone() }; const L = g.boss.T.lane; g.lane(P.pos.clone(), a, L.w, L.delay, L.dmg); g.audio.zap(.6); };
const cross = (B, g) => {
  const T = B.trail_; if (!T) return; const from = B.pos.clone(), to = T.p.clone().addScaledVector(yawDir(T.a), 3.6); B.blink(to); const end = B.pos.clone();
  for (const y of [.5, 1.1, 1.6]) g.fx.bolt(from.clone().setY(y), end.clone().setY(y), y === 1.1 ? '#ffffff' : PALE, y === 1.1 ? .14 : .05, .45, .12); g.fx.speedLines(end.clone().setY(1.1), yawDir(T.a).negate(), PALE, 18); lights.flash(end.clone().setY(1.2), PALE, 14, .35, 1.6); g.shake(.25); g.audio.vanish();
};
const A = TROVAO_ATTACKS;
const POSS_ATTACKS = {
  combo: { ...A.combo, w: [3, 2.2] }, flurry: { ...A.flurry, w: [2.2, 2] }, step: { ...A.step, w: [1.8, 1.8] }, rush: { ...A.rush, w: [1.8, 1.6] }, talon: { ...A.talon, w: [1, 1.6] },
  /* cortes de vento: meias-luas rápidas, que se aparam e voltam */
  vento: { hits: [], proj: [{ t: .6, n: 'a1' }, { t: .84, n: 'a2' }, { t: 1.08, n: 'a1' }, { t: 1.62, n: 'a4', big: 1 }], range: [3.5, 30], w: [2, 1.2], v: 23 },
  vendaval: { hits: [], proj: [{ t: .6, n: 'a1' }, { t: .84, n: 'a2' }, { t: 1.08, n: 'a1' }], fan: { t: 1.62, n: 3, spread: .9 }, range: [3.5, 30], w: [0, 1.8], v: 23 },
  /* o rastro de luz: a linha no chão, e ele atravessa por ela; duas vezes, e um corte no fim */
  rastro: { hits: [{ t: 2.5, n: 'a5', kind: 'p', dmg: 18, hand: 'R', fin: 1, heavy: 1, s: arc(3.4, 65) }], cues: [[.30, mark], [1.14, cross], [1.34, mark], [2.16, cross]], moves: [[2.3, 2.5, 1.85, 40]], range: [0, 30], w: [1.2, 1.8] },
};
export class Possuido {
  constructor(g) { this.g = g; this.t = this.et = 0; this.done = {}; this.entering_ = true; this.was = V(); this.tk = 0; }
  get idle() { return true; } get entering() { return this.entering_; } get staged() { return this.entering_ || this.g.over === 'exit'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  resume() { this.entering_ = false; }
  /** a Lança acabou de escolher Thomas: é com ela que ele luta aqui, mesmo antes de ela entrar no equipamento */
  lend(P) { if (P.id !== 'thomas' || P.lend) return; const own = P.H.trait; P.lend = ITEMS[own]?.moves === 'lance' ? own : 'lancara'; this.lent = P; P.fig.arm(ITEMS[P.lend].prop, P.gun && ITEMS[P.gun].prop); P.fig.steel(true); P.trail.clear(); P.restyle(); }
  unlend() { const P = this.lent; if (!P) return; this.lent = null; P.lend = null; dress(P.fig, P.id); P.trail.clear(); if (P === this.g.player) P.restyle(); }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (g.over) return; this.t += dt; this.lend(P);
    if (this.entering_) {
      this.once('set', 0, () => { P.pos.set(0, 0, 3.6); P.yaw = Math.PI; B.seize('scene', 'intro'); B.pos.set(0, 0, -2.4); B.yaw = 0; g.cine = true; g.hud.cine(true); g.audio.music(-1); g.audio.roar(); });
      this.once('go', 1.6, () => { this.entering_ = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .7; B.inv = false; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[B.phase]); }); return;
    }
    // o rastro de luz que ele deixa quando anda depressa, e o trovão que corre por ele
    const c = B.pos.clone(); if ((this.tk -= dt) < 0) { this.tk = .035; const d = c.distanceTo(this.was); if (d > .28 && d < 4) g.fx.bolt(this.was.clone().setY(1.1), c.clone().setY(1.1), PALE, .06, .3, .1); this.was.copy(c); }
    if (Math.random() < dt * (B.phase ? 7 : 3)) { const p = B.rig.world(['chest', 'haR', 'haL', 'head'][Math.floor(rand(4))]); g.fx.bolt(p, p.clone().add(V(rand(-.4, .4), rand(-.3, .5), rand(-.4, .4))), PALE, .014, .09, .2); }
  }
  hit() { }
  /** ele cede, não morre */
  won() { const g = this.g; if (g.over) return; this.et = 0; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); if (g.setup.mode === 'campaign') clear('pecado'); }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.et += dt, f = g.fx, once = (k, at, fn) => this.once('e' + k, at, fn, t), me = HEROES[P.id].name; B.vel.set(0, 0, 0); P.vel.set(0, 0, 0);
    once('calm', .1, () => P.toMove()); P.yaw = turnTo(P.yaw, face(P.pos.x, P.pos.z, B.pos.x, B.pos.z), 4 * dt);
    if (t > 1.6 && t < 4.2 && Math.random() < dt * 40) f.add.emit({ p: B.rig.world('chest'), v: V(rand(-1, 1), rand(1.5, 4), rand(-1, 1)), life: rand(.5, 1.2), s: rand(.04, .09), c: PALE, pow: 2, g: -1, d: .5 });
    once('leaves', 2.0, () => { const p = B.rig.world('chest'); for (let i = 0; i < 4; i++) f.bolt(p, p.clone().add(V(rand(-2, 2), 6, rand(-2, 2))), i % 2 ? PALE : '#ffffff', .1, .5, 1); g.audio.zap(1.3); g.audio.vanish(); g.shake(.4); B.fig.u.uEyeDark.value = 0; B.fig.u.uFace.value = 0; });
    once('hail', 3.6, () => g.hud.talk(me, 'Acabou. Solta, Mikhail.')); once('wake', 5.8, () => g.hud.talk('Mikhail', 'Vocês... estão inteiros?')); once('dark', 8.2, () => { g.hud.talk(); g.hud.dark(true); }); return t > 9.2;
  }
  next() { return leg('mansaoYae', partida, null); }
  render() { const B = this.g.boss; if (this.g.over !== 'exit' || this.et < 2) B.fig.u.uEyeDark.value = 1; }
  dispose() { this.unlend(); const B = this.g.bossObj.possuido; if (B) B.fig.u.uEyeDark.value = 0; this.g.hud.talk(); }
  cam() {
    const g = this.g, B = g.boss, d = yawDir(B.yaw), s = V(d.z, 0, -d.x);
    if (g.over === 'exit') { const t = this.et; return { pos: B.pos.clone().addScaledVector(d, lerp(3.2, 2.2, smooth(0, 8, t))).addScaledVector(s, 1.1).setY(1.4), look: B.pos.clone().setY(1.0), fov: 46, kp: 3 }; }
    return { pos: B.pos.clone().addScaledVector(d, lerp(1.7, 2.8, smooth(0, 1.6, this.t))).addScaledVector(s, .6).setY(1.5), look: B.pos.clone().setY(1.4), fov: 44, kp: this.t < .1 ? 200 : 5 };
  }
}

// ---- as entradas ----
const bare = id => async () => { const f = new Fighter(await loadFighter(id)); f.group.visible = false; return f; };
/** o Mikhail da história: com a Retalhadora, qualquer que seja o equipamento dele */
const taken = async () => { const f = await bare('mikhail')(); f.arm('retalhadora'); return f; };
const EXTRAS = ['possuido', 'yae', 'tsukasa', 'ayame', 'elisa', 'murata', 'andromeda', 'kenny', 'john', 'trovao', 'thomas', 'shinkai'];
export const PECADO = {
  pecado: {
    battle: 1, part: 1, name: 'Onis Recém-Nascidos', art: 'oni', focus: [.51, .1], figure: bare('oni'), then: EXTRAS, legs: ['mansaoYae', 'bibliotecaYae', 'forjaYae'], task: Horda, rush: 'pounce',
    attacks: ONI_ATTACKS, clips: ONI_CLIPS, stance: CS_, style: { freq: 1.5, stride: .40, lean: 12 }, tune: { phaseHp: [260], block: .12, beside: .7, parried: 30, postureDecay: 9, rate: [1.05], gap: [[.35, .75]], brokenFor: 1 }, opener: [[]], special: 'pounce', fallback: 'rake', aura: [.9, .1, .05], warm: '#ffb0a0', eye: 1.5, arena: 'distritoPecado',
    title: 'Distrito do Pecado', vs: '#4a0c12', phases: [['A cidade encheu de Onis', 'Onis Recém-Nascidos']], win: ['', ''], lose: ['O distrito fica com eles', ['Não deixe que cerquem você: as duas garras podem ser aparadas, o salto se esquiva para o lado.']],
  },
  possuido: {
    battle: 1, part: 1, name: 'Mikhail Possuído', art: 'mikhail', focus: [.52, .37], figure: taken, spared: 1, blade: 1, own: { leave() { } },
    attacks: POSS_ATTACKS, clips: { ...trovaoClips, vento: trovaoClips.arrows, vendaval: trovaoClips.arrows, rastro: trovaoClips.rush }, stance: TS, style: { freq: 1.5, stride: .40, lean: 11 }, tune: { phaseHp: [3000, 3300], postureDecay: 2.4, strikePosture: .45, rate: [1.02, 1.12], gap: [[.5, .9], [.35, .65]], brokenFor: 3.8, lane: { w: 1.5, delay: .8, dmg: 15 } },
    opener: [['vento'], ['rastro', 'vendaval']], special: 'rastro', fallback: 'combo', counter: ['step', 'flurry', 'talon'], aura: [.7, 1.0, 1.3], warm: '#e8fbff', eye: 1.7, arena: 'forjaYae', task: Possuido,
    title: 'Tomado pelo Trovão Branco', vs: '#123a4a', phases: [['Ele não é ele', 'Mikhail Possuído'], ['O trovão não solta', 'Vento e Trovão']], win: ['O trovão se cala', 'Mikhail voltou a si.'], lose: ['O trovão não soltou', ['A linha no chão é o caminho dele: saia dela antes que o clarão passe.', 'Os cortes de vento voltam contra ele se aparados no momento certo.', 'Depois do corte que fecha o rastro, ele fica um instante aberto.']],
  },
};
