// Capítulo 2.3, "O Ritual de Ouroboros". A batalha da torre (ritual.js) ganha o Salazar e o capítulo ganha o fim dele:
//   Duo      o Ômega e Salazar ao mesmo tempo, com a barra do ritual (BOSSES.ritual, no capítulo e no duelo avulso).
//            No capítulo o fim é outro: completo o ritual, os Yakshas intervêm, Azazel aparece sem luta e Azrael tira todos da torre;
//            no duelo avulso segue como antes, com a luta contra Azazel e a fuga
//   Fallen   a queda para dentro da torre, no capítulo: como no duelo, mas saindo para a mesma cena
//   Cena     (ato1/norte.js) a intervenção e, no bunker, a morte de Azrael
import { V, clamp, damp, rand, wrap, turnTo, yawDir } from '../../core/math.js'; import { TUNE, HEROES } from '../tuning.js';
import { Ritual, Below } from '../ritual.js'; import { recruit } from '../squad.js'; import { Cena } from '../ato1/norte.js'; import { Actor } from '../angel.js';
import { bossClips } from '../../anim/bossClips.js'; import { NEUTRAL, clip } from '../../anim/pose.js'; import { L2A_POSES } from '../../anim/l2aPoses.js';
import { CAPITULOS } from '../../story/chapters.js';
import { stanceOf } from '../../anim/playerClips.js'; import { PAL, lights } from '../../vfx/vfx.js';

const GREEN = '#4ae06a';
const YAKSHAS = ['dominik', 'morpheus', 'ayato', 'lilian', 'yaksha'], CAST = ['azrael', 'azazel', ...YAKSHAS];
const inChapter = g => g.setup.mode === 'campaign' && CAPITULOS[g.setup.chapter]?.id === 'ouroboros';
Object.assign(PAL, { salazar: { a: GREEN, b: '#0a3a1c', hot: '#e8ffe8', style: 2 } });
/** números de Salazar. every: segundos entre as ações dele; chant: barra por segundo enquanto ele entoa; snap: o que o ritual perde quando o cântico dele é quebrado; down: segundos de joelhos; back: vida com que se levanta */
export const SALAZAR_TUNE = { every: [2.6, 4.2], canto: 17, chant: 1 / 60, snap: .04, poise: 60, down: 12, back: .5, keep: 8, bolt: { v: 13, dmg: 9 }, repel: 3 };

// ---- os clipes de Salazar: a varinha na mão direita ----
export const SZS = { ...NEUTRAL, ...L2A_POSES.ancient, arm: 1 };
const c = (k, o = {}) => clip(SZS, k, { blend: .1, ...o }), K = (t, p, ease) => ({ t, ...p, ease });
const aim = { R: [-.12, 1.34, .66], w: [0, .08, 1], e: [0, -1, .1], hr: [4, 14, 0], s: [6, 12, 0], hd: [0, -8, 0] };
const salazarClips = {
  raio: c([K(0, {}), K(.5, { R: [-.42, 1.55, -.05], w: [-.2, .8, -.5], hr: [0, -24, 0], s: [-4, -16, 0] }), K(.8, aim, 'snap'), K(1.3, {}), K(1.7, SZS)]),
  repel: c([K(0, {}), K(.45, { R: [-.22, 1.75, .12], w: [0, 1, 0], L: [.4, 1.3, .2], s: [-10, 0, 0], hd: [-12, 0, 0] }), K(.7, { R: [-.2, .9, .55], w: [0, -.9, .4], L: [.55, .95, .25], h: [0, .74, .1], s: [18, 0, 0] }, 'snap'), K(1.2, {}), K(1.7, SZS)]),
  canto: c([K(0, {}), K(.6, { R: [-.18, 1.72, .28], w: [0, 1, .15], L: [.34, 1.36, .34], fL: .1, s: [-6, 0, 0], hd: [-18, 0, 0] }, 'out'), K(2.5, { R: [-.2, 1.76, .26] }), K(4.4, { R: [-.18, 1.72, .28] }), K(5, SZS)]),
  recoil: bossClips.recoil, die: bossClips.die,
};
export const SALAZAR_ATTACKS = {
  raio: { hits: [], cues: [[.8, (B, g) => g.task.bolt?.(B)]], range: [0, 30], w: [0] },
  repel: { hits: [{ t: .7, kind: 'p', dmg: 9, heavy: 1, s: { type: 'circle', r: SALAZAR_TUNE.repel } }], range: [0, 4], w: [0] },
  canto: { hits: [], channel: [.6, 4.4], range: [0, 30], w: [0] },
};

/** em volta do herói, do outro lado do círculo: ele não vai atrás de ninguém */
function roam(dt) {
  const g = this.g, P = g.player.pos, R = Math.min(SALAZAR_TUNE.keep, g.arenaR - 2.5);
  if (g.over || g.cine) { this.vel.multiplyScalar(Math.exp(-6 * dt)); this.yaw = turnTo(this.yaw, this.toPlayer(), 4 * dt); return; }
  this.yaw = turnTo(this.yaw, this.toPlayer(), 6 * dt); const d = Math.hypot(P.x - this.pos.x, P.z - this.pos.z), a = Math.atan2(-P.x, -P.z), tx = Math.sin(a) * R, tz = Math.cos(a) * R, dx = tx - this.pos.x, dz = tz - this.pos.z, far = Math.hypot(dx, dz), v = d < 3 || far < .8 ? 0 : Math.min(2.4, far);
  this.vel.lerp(V(dx / (far || 1) * v, 0, dz / (far || 1) * v), 1 - Math.exp(-4 * dt));
}

export class Duo extends Ritual {
  constructor(g, leg) { super(g, leg); this.omega = g.boss; this.sal = null; this.next_ = 4.5; this.sing = 8; this.downT = 0; this.sPoke = 0; this.story = inChapter(g); }
  /** quem está de pé na torre: o herói enfrenta o que ele encara (g.boss) */
  get foes() { return this.sal ? [this.omega, this.sal].filter(B => !B.gone && !B.dead) : [this.omega]; }
  get chanting() { const B = this.omega, c_ = B.st === 'attack' && B.atk?.channel; return !!c_ && B.at >= c_[0] && B.at < c_[1]; }
  get helpless() { const g = this.g, f = g.boss; g.boss = this.omega; const r = super.helpless; g.boss = f; return r; }
  get singing() { const B = this.sal, c_ = B && B.st === 'attack' && B.atk?.channel; return !!c_ && B.at >= c_[0] && B.at < c_[1]; }
  build() {
    const g = this.g, O = this.omega; /* quem aparece no fim do capítulo vai sendo carregado durante a luta */ if (this.story) this.cast = Promise.all(CAST.map(id => g.figure(id))).then(() => { this.castIn = 1; }, e => console.error(e));
    const Boss = Object.getPrototypeOf(O).constructor; let S = g.bossObj.salazar; if (!S) S = g.bossObj.salazar = new Boss(g, g.figs.salazar, 'salazar');
    this.sal = recruit(S); S.sq = { aim: B => this.aim(B), yieldToken() { }, on: {} }; S.floor = false; S.roam = roam; S.enlist(S.sq, V(0, 0, -7.5), 0); S.floor = true; S.wait = 99;
    const duo = this; S.damage = function (d, post, { heavy } = {}) {
      if (this.dead || duo.downT > 0 || !this.hittable) return; const was = this.hp; this.hp = Math.max(1, this.hp - d); g.dealt += was - this.hp; this.fig.flash('#ffffff', heavy ? 1 : .6, heavy ? 10 : 16); this.shakeT = heavy ? .16 : .08; this.an.impulse(heavy ? -190 : -90, rand(-90, 90), rand(-40, 40)); duo.struck(d, heavy);
    };
    g.fx.puff(S.pos.clone().setY(1), '#0d3a20', 12, 1.2, 2, .6); g.audio.vanish();
  }
  /** troca quem o herói encara, com a barra e o nome dele */
  aim(B) { const g = this.g; if (!B || g.boss === B) return; g.boss = B; g.hud.boss(B.id, B.T); g.hud.phv = null; this.dwell = 0; }
  choose(dt) {
    const g = this.g, P = g.player, D = g.duel, S = this.sal, O = this.omega, B = g.boss; this.dwell = (this.dwell || 0) + dt;
    if (this.downT > 0 || O.lasted === 1) return this.aim(O); if (O.hittable === false && O.st !== 'phase') return this.aim(O);
    if (D.u || D.c || D.r || D.window || ['exec', 'riposte', 'toss', 'suplex', 'passo', 'cast', 'air', 'chase', 'ult', 'wakaze', 'cdash'].includes(P.st) || B.airborne || ['held', 'broken', 'exec', 'kneel', 'phase'].includes(O.st) && B === O) return;
    if (this.dwell < .45 || P.st !== 'move' && P.st !== 'dodge') return;
    const w = P.wish, on = !!w && w.lengthSq() > .2, cost = M => { const d = Math.hypot(M.pos.x - P.pos.x, M.pos.z - P.pos.z), a = on ? wrap(Math.atan2(M.pos.x - P.pos.x, M.pos.z - P.pos.z) - Math.atan2(w.x, w.z)) : 0; return d + (on ? Math.abs(a) * 2.6 : 0) - (M === B ? 1.8 : 0) - (M.st === 'attack' ? 1.2 : 0); };
    this.aim(cost(S) < cost(O) ? S : O);
  }
  /** um golpe em Salazar */
  struck(d, heavy) {
    const g = this.g, S = this.sal; if (this.singing) { this.sPoke += d; if (heavy || this.sPoke > SALAZAR_TUNE.poise) this.silence(); }
    if (S.hp <= 1 && this.downT <= 0) { this.downT = SALAZAR_TUNE.down; S.atk = null; S.set('kneel', 'die'); S.vel.set(0, 0, 0); g.hud.call('Salazar caiu de joelhos', GREEN, 1); g.audio.break_(); g.shake(.25); g.fx.glass(S.rig.world('chest'), PAL.salazar, 20, 8); }
  }
  silence() { const g = this.g, S = this.sal; this.sPoke = 0; this.k = Math.max(0, this.k - SALAZAR_TUNE.snap); S.atk = null; S.set('recoil', 'recoil'); S.vel.copy(yawDir(S.yaw)).multiplyScalar(-4); g.hud.call('Cântico interrompido', GREEN, 1); g.audio.glass(.9); g.fx.glass(S.rig.world('chest'), PAL.salazar, 20, 8); }
  /** um raio verde da varinha. Aparado, volta para ele */
  bolt(B) {
    const g = this.g, T = SALAZAR_TUNE.bolt, tip = V(0, .395, 0).applyMatrix4(B.rig.weapon.m), p = tip.clone(), w = g.fx.wave(PAL.salazar, .5), S = { yaw: Math.atan2(g.player.pos.x - p.x, g.player.pos.z - p.z), back: false, t: 0, done: 0 };
    g.fx.bolt(B.rig.world('haR'), tip, GREEN, .05, .2, .6); g.fx.glint(tip, GREEN, 1.2); lights.flash(tip, GREEN, 8, .3, 1); g.audio.zap(.7);
    const h = g.addHaz({ step: dt => {
      S.t += dt; const P = g.player; p.y = damp(p.y, 1.2, 6, dt);
      if (!S.back && S.t < .35) S.yaw += clamp(wrap(Math.atan2(P.pos.x - p.x, P.pos.z - p.z) - S.yaw), -.7 * dt, .7 * dt);
      p.addScaledVector(yawDir(S.yaw), T.v * (S.back ? 1.8 : 1) * dt); w.set(p, S.yaw, Math.min(1, S.t * 8), S.back ? P.pal : null); if (Math.random() < dt * 40) g.fx.add.emit({ p: p.clone(), v: yawDir(S.yaw).multiplyScalar(-2), life: .28, s: .08, c: S.back ? P.pal.a : GREEN, pow: 2 });
      if (S.back) { if (Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < 1.1 && B.hittable) { B.damage(70, 0, { heavy: 1 }); g.fx.sparks(p, P.pal.a, 20, 10); g.audio.hit(1, P.el); g.hitstop(.05); return false; } }
      else if (!S.done && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < .75) { const q = P.receive({ kind: 'p', dmg: T.dmg, src: p.clone(), onParry: () => { S.back = true; S.t = 0; if (h.gone) { h.gone = 0; g.haz.push(h); w.set(p, S.yaw, 1); } S.yaw = Math.atan2(B.pos.x - p.x, B.pos.z - p.z); } }); S.done = 1; if (q === 'hit' || q === 'guard') return false; }
      return Math.hypot(p.x, p.z) < g.arenaR + 4 && S.t < 3; }, end: () => w.end() });
  }
  duo(dt) {
    const g = this.g, S = this.sal, O = this.omega, P = g.player, other = g.boss === O ? S : O; other.step(dt); other.stepped = false;
    if (this.downT > 0) { if ((this.downT -= dt) <= 0) { S.hp = S.hpGhost = S.maxHp * SALAZAR_TUNE.back; S.set('idle'); S.an.stop(.3); g.audio.vanish(); this.next_ = 2; } return; }
    this.sing -= dt;
    if (S.st === 'idle' && S.t > .4 && !g.cine && (this.next_ -= dt) <= 0) {
      this.next_ = rand(...SALAZAR_TUNE.every); S.yaw = S.toPlayer();
      if (S.dist() < 3.4) S.start('repel'); else if (this.sing <= 0 && !this.chanting) { this.sing = SALAZAR_TUNE.canto; this.sPoke = 0; S.start('canto'); g.audio.bell(); } else if (!this.chanting) S.start('raio');
    }
    if (this.singing) { const tip = V(0, .395, 0).applyMatrix4(S.rig.weapon.m); if (Math.random() < dt * 30) g.fx.add.emit({ p: tip, v: this.rite.heart.clone().sub(tip).multiplyScalar(.9), life: .9, s: .1, c: GREEN, pow: 1.8 }); if ((this.hum2 = (this.hum2 || 0) - dt) < 0) { this.hum2 = .5; g.audio.tone(131, 139, .5, .08, 'sawtooth', { a: .12, wet: .6 }); g.fx.ring(GREEN, S.pos, .5, 2.4, .6, { w: .07, pow: 1.1 }); } this.k = Math.min(1, this.k + dt * SALAZAR_TUNE.chant * (1 + (g.diff.dmg - 1) * TUNE.ritual.diff)); if (this.k >= 1) this.leave('full'); }
    for (const [a, b] of [[S, O], [O, S]]) { const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 1.5 && a === S) { const k = (1.5 - d) / (d || 1) * Math.min(1, dt * 10); a.pos.x += (a.pos.x - b.pos.x) * k; a.pos.z += (a.pos.z - b.pos.z) * k; } }
  }
  step(dt) {
    const g = this.g; if (!this.sal) this.build(); if (g.over) return this.aim(this.omega);
    const O = this.omega, f = g.boss; g.boss = O; const before = this.k; super.step(dt); g.boss = g.over ? O : f; if (g.over) return;
    this.duo(dt); this.choose(dt);
  }
  /** só o Ômega passa por aqui (boss.js) */
  hit(d, heavy) { const g = this.g, f = g.boss; g.boss = this.omega; super.hit(d, heavy); g.boss = f; }
  /** o golpe largo também pega o outro */
  sweep(P, dmg, post, heavy, range) {
    const g = this.g; if (!this.sal) return; const other = g.boss === this.omega ? this.sal : this.omega, r = Math.min(range, 4.2) + .3; if (!other.hittable || Math.hypot(other.pos.x - P.pos.x, other.pos.z - P.pos.z) > r || Math.abs(wrap(Math.atan2(other.pos.x - P.pos.x, other.pos.z - P.pos.z) - P.yaw)) > 1.15) return;
    other.damage(dmg * P.power * .5, post * .5, { heavy }); g.fx.sparks(other.hitPoint(P.pos), P.pal.a, 8, 8);
  }
  leave(kind) { const g = this.g; if (g.over) return; this.aim(this.omega); const S = this.sal; if (S) { S.atk = null; if (this.downT <= 0) { S.set('idle'); S.an.stop(.3); } S.vel.set(0, 0, 0); } super.leave(kind); }
  fell() { this.aim(this.omega); super.fell(); }
  /** no capítulo a torre não desaba: completo o ritual, começa a intervenção */
  frame(dt) { const done = super.frame(dt); if (!this.story || this.out === 'fell') return done; if (this.done?.bye) this.byeT = (this.byeT || 0) + dt; return this.byeT > .5 && !!this.castIn; }
  next() { const n = super.next(); if (!this.story) return n; return this.out === 'fell' ? { ...n, task: Fallen } : TOWER('spire'); }
  render(dt) { const g = this.g, s = g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.sal) { if (g.figs.salazar) this.build(); return; } for (const B of [this.omega, this.sal]) if (B !== g.boss) { B.render(dt); if (B.tome) B.tome.o.visible &&= !B.gone; } }
  dispose() { const S = this.sal; if (S && this.g.boss === S) this.aim(this.omega); if (S) { S.clearHaz(); S.out = true; S.fig.group.visible = false; S.trail?.clear(); } this.sal = null; }
}

// ================================================================================================ o fim do capítulo
const stand = id => { const S = HEROES[id] ? stanceOf(id, HEROES[id].moves) : NEUTRAL; return { ...S, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [S.s[0] * .15, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] }; };
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
class Refugio extends Cena {
  /** como em Cena, com a pose de quem não é do trio */
  actor(id, pos, yaw) {
    const g = this.g; if (id === g.player.id) { const P = g.player; P.pos.copy(pos); P.yaw = yaw; return P; }
    let a = this.actors.get(id); if (!a) { a = new Actor(g, id, stand(id), { freq: 1.5, stride: .38, lean: 8 }); this.actors.set(id, a); } a.put(pos, yaw); return a;
  }
  /** Azrael no chão, ou Shinkai de joelhos: pose que fica */
  hold(id, pose) { const a = this.actors.get(id), P = id === this.g.player.id ? this.g.player : null; const S = a ? a.an.stance : stand(id), k = clip(S, [{ t: 0, ...pose }, { t: 60 }], { blend: .01 }); if (P) { P.an.play(k); this.kept = k; } else a?.an.play(k); }
}
const trio = (c_, spots, look) => ['shinkai', 'thomas', 'mikhail'].forEach((id, i) => { if (c_.g.setup.team.includes(id)) c_.actor(id, spots[i], facing(spots[i], look)); });
const flat = { two: 0, hr: [-74, 0, 0], s: [-6, 0, 0], hd: [-4, 18, 0], h: [0, .2, -.42], y: 0, R: [-.4, .2, -.1], L: [.66, .2, -.5], RF: [-.22, .02, .42, -10, -20], LF: [.24, .1, .46, 10, -10] };
const knee = { two: 0, hang: 1, h: [0, .5, 0], hr: [8, 0, 0], s: [22, 0, 0], hd: [28, 0, 0], RF: [-.16, 0, -.34, -8, 62], LF: [.18, 0, .18, 8, 0] };
/** onde cada um dos YAKSHAS para na torre: Dominik à frente, o das Chamas, que é o maior, atrás de todos */
const POSTS = [[2.0, 0, 3.0], [3.3, 0, 2.6], [4.3, 0, 3.6], [2.9, 0, 4.5], [5.0, 0, 5.2]];
const towerBeats = c_ => {
  const g = c_.g, A = g.arena, mid = V(0, 0, 0), azz = V(0, 0, -3.6);
  const spots = [V(-1.4, 0, 4.6), V(-2.6, 0, 5.2), V(-.2, 0, 5.4)];
  const flash = (p, s = 1) => { g.fx.bolt(p.clone().setY(16), p.clone().setY(.05), '#9fd0ff', .22 * s, .34, 1.4); lights.flash(p.clone().setY(2), '#bfe0ff', 24 * s, .4, 1.8); g.audio.thunder?.(.9); g.shake(.3 * s); };
  return [
    { t: 4.6, line: 'Dominik e os quatro Yakshas rompem o céu e intervêm.', cam: [V(7.4, 3.4, 8.4), V(.4, 1.1, .6), 52, 400], on: () => { A.rite?.show?.(1, .4, 0); A.rite?.take?.(); /* o salão de dentro da torre não tem o corpo nem o Colt */ trio(c_, spots, mid); YAKSHAS.forEach((id, i) => { const p = V(...POSTS[i]); c_.actor(id, p, facing(p, azz)); flash(p, .5); }); } },
    { t: 4.4, line: 'Da luz sai alguém de roupa preta e chapéu branco. Ninguém ali ousa atacá-lo.', cam: [V(1.4, 1.6, 1.0), V(0, 1.45, -3.6), 38, 4], on: () => { c_.actor('azazel', azz, 0); g.fx.puff(azz.clone().setY(1), '#1a0508', 20, 1.4, 2.4, .8); lights.flash(azz.clone().setY(1.6), '#ff5a4a', 14, .8, 1); g.audio.tone(80, 50, 2.4, .25, 'sawtooth', { a: .3, wet: .8 }); } },
    { t: 3.6, who: 'Dominik', line: 'Não é hora de lutar. Azrael, tira todo mundo daqui!', cam: [V(.7, 1.65, .7), V(2.0, 1.45, 3.0), 36], on: () => { const p = V(.9, 0, 3.0); c_.actor('azrael', p, facing(p, azz)); flash(p, .6); } },
    { t: 2.6, who: 'Azrael', line: 'Raijin Superior.', cam: [V(-.5, 1.6, .9), V(.9, 1.35, 3.0), 36], on: () => { g.audio.zap(1.2); } },
    { t: 2.2, line: 'Num clarão, todos deixam a torre.', cam: [V(9, 5, 10), V(0, 1.2, 2), 56, 3], on: () => { flash(V(.6, 0, 4), 1.4); g.impact(1, '#ffffff', V(.6, 1.2, 4)); for (const a of c_.actors.values()) { g.fx.puff(a.pos.clone().setY(1), '#cfe4ff', 8, 1, 3, .5); if (a.fig.id !== 'azazel') a.hide(); } g.player.fig.group.visible = false; }, run: (c_, dt, u) => { if (u > .55) g.hud.dark(true); } },
  ];
};

const refugeBeats = c_ => {
  const g = c_.g, A = g.arena, z = A.azrael || V(-14.4, 0, 0);
  const at = (x, zz) => V(z.x + x, 0, z.z + zz);
  const wound = () => { const p = z.clone().add(V(.02, .34, -.42)); g.fx.splash(p, 6, 2.2); };
  return [
    { t: 5.2, line: 'No refúgio dos caçadores, o ferimento de Azrael não fecha: o pescoço cortado, o ventre perfurado.', cam: [V(z.x + 1.4, 2.8, z.z + 2.6), V(z.x + .1, .3, z.z - .1), 46, 400], on: () => {
      g.audio.music(-1); for (const q of g.ruins.list || []) q.m.visible = false; /* os entulhos da beira do ringue ficariam na frente dele */
      c_.actor('azrael', at(0, .2), Math.PI / 2); c_.hold('azrael', flat);
      const sp = [at(.95, -.1), at(1.6, 1.3), at(1.5, -1.6)]; trio(c_, sp, z); c_.hold('shinkai', knee); wound();
    } },
    { t: 3.2, who: 'Azrael', line: 'Shinkai...', cam: [V(z.x + .5, 1.5, z.z + 1.6), V(z.x + .15, .5, z.z), 40] },
    { t: 4.2, who: 'Azrael', line: 'Me prometa que vai alcançar a...', cam: [V(z.x - .6, 1.6, z.z + 1.1), V(z.x + .5, .65, z.z - .1), 36], on: wound },
    { t: 4.0, line: 'Ele morre antes de terminar a frase.', cam: [V(z.x - 1.0, 2.6, z.z + 2.3), V(z.x + .3, .3, z.z - .1), 42, 1.2] },
    { t: 4.6, who: 'Lilian', line: 'Foi Azazel quem o matou. O Trovão Superior dos Demônios.', cam: [V(z.x + .9, 1.6, z.z - .3), V(z.x + 2.9, 1.4, z.z - .6), 38], on: () => { c_.actor('lilian', at(2.9, -.6), facing(at(2.9, -.6), z)); ['dominik', 'morpheus', 'ayato', 'yaksha'].forEach((id, i) => { const p = at(...[[2.8, 1.1], [3.4, 2.1], [3.8, -2.2], [5.0, .4]][i]); c_.actor(id, p, facing(p, z)); }); } },
    { t: 4.6, who: 'Dominik', line: 'Então está decidido. Os Yakshas declaram guerra aos demônios.', cam: [V(z.x - 1.2, 2.2, z.z + 3.6), V(z.x + 2.4, 1.3, z.z + .2), 48] },
  ];
};

const CARD = { title: 'O refúgio', line: 'Azrael morreu. Os Yakshas declaram guerra aos demônios.', rank: 1 };
const REFUGE = () => ({ boss: 'ritual', arena: 'bunker', task: Refugio, beats: refugeBeats, card: CARD, last: 1 });
const TOWER = arena => ({ boss: 'ritual', arena, task: Refugio, beats: towerBeats, to: REFUGE(), last: 1 });

export class Fallen extends Below {
  frame(dt) { const g = this.g; this.cast ||= Promise.all(CAST.map(id => g.figure(id))).then(() => { this.castIn = 1; }, e => console.error(e)); return super.frame(dt) && !!this.castIn; }
  next() { return TOWER('hall'); }
}

/** a entrada de BOSSES: o Salazar, e o ritual com ele. ritual: a entrada que já existe */
export function OUROBOROS(ritual) {
  const salazar = {
    battle: 1, part: 1, name: 'Salazar, o Antigo', goal: 'Cale o cântico dele', attacks: SALAZAR_ATTACKS, clips: salazarClips, stance: SZS, style: { freq: 1.1, stride: .34, lean: 4 }, tune: { hp: 1300, rate: [1], gap: [[1, 1.4]], postureDecay: 3, strikePosture: .5, brokenDmg: 1.4, block: 1, parried: 0, beside: .6, steps: [], winAt: 0 },
    opener: [[]], special: 'canto', fallback: 'raio', aura: [.05, .5, .15], warm: '#c8ffd0', eye: 1.75, arena: 'spire', phases: [['O círculo está traçado', 'Salazar, o Antigo']], win: ['', ''], lose: ['O ritual continua', ['']],
  };
  return { salazar, ritual: { ...ritual, task: Duo, extras: ['salazar'], lose: ['O ritual continua', ['Bater no Ômega atrasa o ritual. Salazar também entoa: um golpe pesado o cala.', 'As serpentes e os raios verdes podem ser aparados: eles voltam.', 'Quando alguém entoar no círculo, um golpe pesado quebra o cântico.']] } };
}
