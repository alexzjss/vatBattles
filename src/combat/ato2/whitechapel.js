// Capítulo 2.5, "Whitechapel": o capítulo inteiro. A entrada de BOSSES (bosses.js pega WHITECHAPEL) e as quatro tarefas que a ligam:
//   Inquiry   a investigação: andar pela rua e pelos becos, com Kenny atrás, e examinar quatro pistas; o sino bate a meia-noite
//   Chase     a perseguição na névoa: Jack corre rua abaixo, espreita na boca do beco, some no meio da multidão; deixá-lo longe perde
//   Blades    a luta: duas lâminas; na segunda fase ele some na névoa e volta por trás
//   Catalyst  em cena, na casa do Harry: o catalisador jogado no alçapão abre o caminho para o Castelo Infinito
// Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida, e um recomeço volta à investigação.
import * as THREE from 'three'; import { V, clamp, damp, rand, pick, turnTo, wrap, yawDir } from '../../core/math.js';
import { Animator, clip, NEUTRAL } from '../../anim/pose.js'; import { K, string } from '../../anim/forms.js'; import { bossClips } from '../../anim/bossClips.js'; import { L2B_POSES } from '../../anim/l2bPoses.js';
import { creature, arc, h, fin } from '../hunts/kit.js'; import { Seeker } from '../journey.js'; import { Actor } from '../ato1/vale.js'; import { Citizen, LOOKS } from '../folk.js';
import { dressUp } from '../../characters/l2b/index.js'; import { catalisador } from '../../characters/ato2/index.js';
import { PAL, Trail, lights } from '../../vfx/vfx.js'; import { celEnv, prep } from '../../render/cel.js'; import { LABELS } from '../../core/input.js'; import { TUNE } from '../tuning.js';

const FOG = '#8a8c94', UP = V(0, 1, 0);
PAL.jack = { a: '#c9474a', b: '#2a0a10', hot: '#ffe4de', style: 2, blood: 1 };

// ================================================================================================================ comum
/** a câmera de quem anda: atrás do ombro, o direcional da direita a gira */
function behind(g, T, dist = 4.3, high = 2.15) {
  const P = g.player, I = g.input; T.yaw ??= Math.PI; if (Math.hypot(I.look.x, I.look.y) > .05) { T.yaw -= I.look.x * 2.8 * g.rdt; T.tilt = clamp((T.tilt || 0) + I.look.y * 1.8 * g.rdt, -.4, .6); }
  else if (Math.hypot(P.vel.x, P.vel.z) > 1) { // quem anda para a frente leva a câmera junto; num beco ela entra em linha com ele, ou não caberia
    const alley = Math.abs(P.pos.x) > 6, to = alley ? (P.vel.x > 0 ? 1 : -1) * Math.PI / 2 : Math.atan2(P.vel.x, P.vel.z), d = wrap(to - T.yaw);
    if (alley ? Math.abs(P.vel.x) > 1 : Math.abs(d) < 2.1) T.yaw += d * (1 - Math.exp(-(alley ? 3.5 : .9) * g.rdt));
  }
  g.camYaw = T.yaw; const f = yawDir(T.yaw), r = V(-f.z, 0, f.x), pos = P.pos.clone().addScaledVector(f, -dist).addScaledVector(r, .55).setY(high + (T.tilt || 0) * 2.6);
  return { pos, look: P.pos.clone().addScaledVector(f, 4).setY(1.45 - (T.tilt || 0) * 3), fov: 56, kp: 9 };
}
/** nevoeiro onde ele some ou aparece */
const mist = (g, p, n = 22) => { g.fx.puff(p.clone().setY(1.0), FOG, n, 1.5, 1.8, .5); g.audio.vanish(); };
/** Jack com as duas lâminas nas mãos */
const armed = fig => { if (!fig.blades) dressUp(fig); fig.blades.draw(true); return fig; };
/** as duas fitas: cada uma sai da sua lâmina */
class Twin {
  constructor(g) { this.g = g; this.t = [new Trail(g.scene, PAL.jack), new Trail(g.scene, PAL.jack)]; }
  update(dt, fig, on, heavy) {
    const r = fig.rig, s = r.scale, at = r.carry('haL', fig.D.J.haL.clone().add(r.palmL), V()), dir = V(.16, -.8, .56).applyAxisAngle(UP, r.yaw).normalize();
    const ends = [[V(0, .08, 0).applyMatrix4(r.weapon.m), V(0, .64, 0).applyMatrix4(r.weapon.m)], [at.clone().addScaledVector(dir, .08 * s), at.clone().addScaledVector(dir, .64 * s)]];
    this.t.forEach((t, i) => { t.soft(!heavy); t.update(dt, on, ...ends[i]); });
  }
  clear() { for (const t of this.t) t.clear(); }
  dispose() { for (const t of this.t) { t.clear(); t.m.removeFromParent(); t.dispose(); } }
}

// ================================================================================================================ os golpes
/** curvado, uma lâmina à frente e a outra recolhida */
export const JS = { ...NEUTRAL, h: [0, .84, 0], hr: [6, -12, 0], s: [20, -8, 0], hd: [-12, 10, 0], R: [-.34, .96, .36], L: [.40, .90, .10], w: [.12, -.25, .96], Rp: [-1, -.2, -.5], Lp: [1, -.2, -.5], Rg: [.3, .9, .1], Lg: [-.3, .9, .1], RF: [-.20, 0, -.20, -22, 8], LF: [.18, 0, .20, 14, 0] };
const right = { load: { R: [-.64, 1.44, -.12], w: [-.5, .6, -.6], s: [8, -32, 0], hr: [4, -22, 0], h: [0, .86, -.05] }, hit: { R: [.04, 1.06, .74], w: [.92, -.1, .36], s: [22, 24, 0], hr: [8, 16, 0], h: [0, .78, .18] }, follow: { R: [.38, .90, .42], w: [.6, -.4, -.5], s: [24, 38, 0] } };
const left = { load: { L: [.68, 1.42, -.12], R: [-.36, .92, .36], s: [8, 32, 0], hr: [4, 20, 0], h: [0, .86, -.05] }, hit: { L: [-.06, 1.06, .76], s: [22, -24, 0], hr: [8, -16, 0], h: [0, .78, .18] }, follow: { L: [-.42, .90, .42], s: [24, -38, 0] } };
const cross = { load: { R: [-.30, 1.74, .02], L: [.30, 1.74, .02], w: [-.2, .9, -.4], s: [-10, 0, 0], hr: [-4, 0, 0], h: [0, .92, -.04] }, hit: { R: [.16, .94, .68], L: [-.16, 1.0, .68], w: [.5, -.45, .74], s: [32, 0, 0], hr: [18, 0, 0], h: [0, .68, .22] } };
const stab = { load: { R: [-.44, 1.10, -.28], L: [.44, 1.14, -.20], w: [0, 0, 1], s: [26, -28, 0], hr: [8, -20, 0], h: [0, .72, -.14] }, hit: { R: [-.10, 1.12, .88], L: [.30, 1.0, .10], w: [.06, 0, 1], s: [28, 26, 0], hr: [10, 16, 0], h: [0, .76, .30] } };
const low = { h: [0, .52, -.04], s: [40, 0, 0], hd: [-30, 0, 0], R: [-.44, .64, .24], L: [.44, .64, .24] };
const jackClips = {
  duplo: string(JS, [[right, .66, .42], [left, 1.08, .30]], .8), trinca: string(JS, [[right, .62, .40], [left, .96, .28], [cross, 1.62, .50]], .95),
  bote: string(JS, [[stab, .94, .60]], .85), sumir: string(JS, [[stab, 1.45, .50]], .8),
  salto: clip(JS, [K(0, {}), K(.45, low), K(.66, { y: 1.3, ...cross.load }, 'out'), K(1.0, { y: .9 }), K(1.12, { y: 0, ...cross.hit }, 'in'), K(1.6, {}), K(2.1, JS)], { blend: .1 }),
};
const hide = (B, g) => { g.task.hide_(true); };
const show = (B, g) => { g.task.hide_(false); };
const ATTACKS = {
  duplo: { hits: [h(.66, 9, { s: arc(2.6, 70) }), h(1.08, 12, { ...fin, hand: 'L', s: arc(2.6, 70) })], moves: [[.30, .66, 1.6, 10], [.80, 1.08, 1.6, 9]], range: [0, 9], w: [3, 2] },
  trinca: { hits: [h(.62, 7, { s: arc(2.6, 70) }), h(.96, 7, { hand: 'L', s: arc(2.6, 70) }), h(1.62, 15, { ...fin, s: arc(2.9, 80) })], moves: [[.30, .62, 1.6, 9], [.72, .96, 1.6, 8], [1.30, 1.62, 1.6, 9]], range: [0, 8], w: [1.6, 2.2] },
  bote: { hits: [h(.94, 14, { ...fin, s: arc(3.0, 50) })], moves: [[.56, .94, 1.5, 20]], range: [3, 20], w: [2.2, 1.6], dash: 1 },
  salto: { hits: [{ t: 1.12, kind: 'r', dmg: 17, s: { type: 'circle', r: 2.3 }, heavy: 1 }], leap: [.55, 1.12], range: [3, 16], w: [1.2, 1.2] },
  sumir: { hits: [h(1.45, 15, { ...fin, s: arc(2.9, 70) })], cues: [[.18, hide], [.90, show]], moves: [[1.12, 1.45, 1.4, 12]], range: [0, 40], w: [0, 2.4] },
};
/** o que ele faz por cima de um chefe comum: as fitas saem das lâminas, e no fim ele não se quebra: vai embora andando (Blades.frame) */
const OWN = {
  sweep(dt) { const A = this.atk, hit = this.st === 'attack' && !!A && !this.gone && A.hits.find(x => x.s.type !== 'circle' && this.at > x.t - .17 && this.at < x.t + .08); this.trail?.clear(); this.g.task?.twin?.update(dt, this.fig, !!hit, hit?.heavy); },
  swingFx(x) { const g = this.g; if (x.s.type === 'circle') { g.fx.dustRing(this.pos, x.s.r); g.fx.crack(this.pos, x.s.r, 3); g.audio.boom(.6); g.shake(.25); return; } g.audio.swing(x.heavy ? 1 : 0); if (x.heavy) { lights.flash(this.rig.world('chest'), PAL.jack.a, 6, .2, .8); g.shake(.14); } },
  leave() { },
};

// ================================================================================================================ a investigação
/** quatro pistas: o que se vê, sem dizer o que fazer. h: altura para onde a câmera se inclina */
const CLUES = [
  { at: V(-14.9, 0, -13), h: 1.2, name: 'Fio vermelho', text: 'Preso na ponta da grade, no fundo do beco: um fio de lã vermelha, seco e desbotado. Alguém passou rente, com pressa.', hint: 'Há um fio de lã vermelho-seco preso na grade do beco.' },
  { at: V(14.6, 0, 15.4), h: 1.0, name: 'Dois cortes', text: 'A tampa do caixote tem dois cortes, lado a lado, da mesma fundura. Quem riscou tinha uma lâmina em cada mão.', hint: 'Dois cortes iguais, lado a lado: duas lâminas.' },
  { at: V(-4.6, 0, 2), h: 1.6, name: 'Uma moradora', text: '“De preto, de manto. Passou no meio da gente como se fosse um de nós. Quando olhei de novo, não estava mais.”', hint: 'A moradora diz que ele se mistura com quem está na rua e some.' },
  { at: V(4.7, 0, -7.3), h: .6, name: 'Pegadas', text: 'No calçamento molhado, pegadas fundas na frente e quase nada no calcanhar. Elas param no meio da rua, onde a gente passa.', hint: 'Ele anda na ponta dos pés, e as pegadas se perdem onde há gente.' },
];
const CHASE = () => ({ boss: 'jack', arena: 'whitechapel', task: Chase, retry: 'Tentar de novo a partir da perseguição' });
export class Inquiry {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.hush = this.unarmed = this.alone = this.staged = this.idle = true; this.pace = .72; this.t = 0; this.done = {}; this.props = []; this.folk = []; this.kenny = null; this.seek = null; this.end = null; this.prompt = null; }
  get entering() { return false; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g, P = g.player; this.built = true; P.pos.set(0, 0, 26); P.yaw = g.camYaw = this.yaw = Math.PI; g.lock = false; g.cine = false; g.hud.cine(false); g.audio.music(-1); g.input.flush();
    this.kenny = new Actor(g, 'kenny', V(1.4, 0, 27.6), Math.PI);
    this.folk = [[0, -4.9, 2.4, 1.5], [1, 4.7, 9, -1.4], [2, 4.8, -20, -1.7], [3, -4.8, -26, 1.2]].map(([i, x, z, yaw]) => { const c = new Citizen(g, LOOKS[i]); c.place(V(x, 0, z), yaw); c.do('stand'); return c; });
    // o que se acha, e a marca pálida sobre cada achado
    const mat = celEnv(), add = (geo, color, mt, p, ry = 0) => { const m = new THREE.Mesh(prep(geo.toNonIndexed(), color, mt), mat); m.position.copy(p); m.rotation.y = ry; m.layers.enable(1); g.scene.add(m); this.props.push(m); return m; };
    for (const [y, x, len, tilt] of [[1.36, 0, .34, .3], [1.30, .02, .22, -.5]]) add(new THREE.BoxGeometry(.012, .012, len), '#8a2a26', 5, V(-15.9, y, -13 + x), tilt);
    for (const s of [-.07, .07]) add(new THREE.BoxGeometry(.5, .012, .018), '#14100c', 2, V(14.45 + s, 1.36, 16.0 + s), .7);
    for (let i = 0; i < 7; i++) add(new THREE.CircleGeometry(.085, 8).rotateX(-Math.PI / 2), '#24222a', 2, V(5.2 - i * .34 + (i % 2) * .1, .012, -7.3 + (i % 2 ? .14 : -.14)));
    this.pins = CLUES.map(c => { const m = add(new THREE.OctahedronGeometry(.085), '#cfc7b4', 7, c.at.clone().setY(c.h + .85)); m.scale.y = 1.7; return m; });
    this.seek = new Seeker(g, CLUES, this.leg?.boss || g.bossId, (i, on) => { this.pins[i].visible = on; });
    g.hud.talk('Harry', 'Antes da meia-noite, olhem a rua. Ele deixa coisas para trás.'); this.talk = 4.5;
  }
  examine() { if (!this.g.cine) this.seek?.use(); }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (!this.built) this.build(); B.gone = B.inv = true; if (B.st !== 'scene') B.seize('scene'); B.pos.set(0, 0, -30); if (g.over) return; this.t += dt; g.lock = false;
    if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk();
    for (const c of this.folk) c.step(dt);
    for (const m of this.pins) m.rotation.y += dt * 2;
    const f = yawDir(this.yaw), want = P.pos.clone().addScaledVector(f, -1.9).add(V(-f.z * 1.3, 0, f.x * 1.3)); g.arena.clampIn(want); if (this.kenny.pos.distanceTo(P.pos) > 9) this.kenny.pos.copy(want); this.kenny.walk(want, dt, 5.2);
    if (this.end) return this.midnight(dt);
    if (this.seek.step(dt)) return this.close();
    this.prompt = this.seek.prompt || (this.t > 5 && !this.seek.found.size && P.vel.lengthSq() < .3 ? 'move|Procure pela rua e pelos becos' : null);
    if (this.seek.found.size === CLUES.length && this.seek.on === undefined) this.close();
  }
  close() { const g = this.g; this.end = { t: 0 }; this.prompt = null; this.seek.end(); g.cine = true; g.hud.cine(true); g.player.vel.set(0, 0, 0); g.input.flush(); g.hud.talk(); this.t = 0; this.done = {}; }
  /** o sino, e um vulto na rua */
  midnight() {
    const g = this.g, P = g.player;
    this.once('bell', .2, () => { g.audio.bell(); g.hud.talk('', 'O sino de Whitechapel bate a meia-noite.'); });
    this.once('bell2', 1.6, () => g.audio.bell());
    this.once('him', 3.2, () => { const at = P.pos.z - 11 < -30 ? P.pos.z + 11 : P.pos.z - 11; this.him = new Actor(g, 'jack', V(0, 0, clamp(at, -30, 30)), 0); armed(this.him.fig); this.him.stand(L2B_POSES.ease); this.him.face(P.pos, 1, 99); mist(g, this.him.pos); });
    this.once('k', 4.0, () => g.hud.talk('Kenny', 'Ali. É ele.'));
    this.once('run', 6.0, () => { g.hud.talk(); mist(g, this.him.pos, 30); this.him.gone = true; });
    this.once('dark', 6.8, () => g.hud.dark(true));
    this.once('go', 7.6, () => { g.over = 'exit'; g.endT = 0; });
  }
  frame() { return this.g.endT > .3; }
  next() { return { ...CHASE(), walked: 1 }; }
  cam() {
    const g = this.g; if (!this.built) return null; if (this.him && !this.him.gone) { const p = this.him.pos, d = Math.sign(g.player.pos.z - p.z) || 1; return { pos: V(p.x + 1.3, 1.6, p.z + d * 3.6), look: V(p.x, 1.35, p.z), fov: 42, kp: 4 }; }
    return this.seek.look(behind(g, this));
  }
  render(dt) { if (!this.built) return; this.kenny.draw(dt); for (const c of this.folk) c.render(dt); this.him?.draw(dt); }
  won() { } hit() { }
  dispose() { this.seek?.end(); this.seek = null; this.kenny?.dispose(); this.him?.dispose(); this.him?.fig.blades?.draw(false); for (const c of this.folk) c.fig.group.removeFromParent(); for (const m of this.props) { m.removeFromParent(); m.geometry.dispose(); } this.props = []; this.folk = []; this.built = false; const g = this.g; g.hud.skip(0); g.hud.talk(); g.hud.cine(false); g.hud.dark(false); g.cine = false; this.kenny = this.him = null; if (g.boss) g.boss.gone = false; }
}

// ================================================================================================================ a perseguição
const DUEL = () => ({ boss: 'jack', arena: 'whitechapel', task: Blades, retry: 'Tentar de novo a partir da luta' });
/** v: os metros por segundo dele. lost: longe demais. wait: quanto ele espreita antes de ir embora. near: a que distância do esconderijo ele dá o bote */
export const RUN = { v: 7.4, lost: 26, wait: 9, near: 4.4, dmg: 12, pace: 1.1 };
/** por onde ele corre; lurk: onde espreita (e de onde salta), crowd: some no meio das pessoas */
const COURSE = [{ to: V(2.2, 0, 17) }, { to: V(5.0, 0, 16) }, { to: V(8.6, 0, 14.4), lurk: V(5.6, 0, 14) }, { to: V(3.0, 0, 8) }, { to: V(-2.6, 0, 0) }, { to: V(.4, 0, -9), crowd: 1 }, { to: V(2.8, 0, -18) }, { to: V(-.6, 0, -29), last: 1 }];
export class Chase {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.alone = this.unarmed = this.staged = true; this.pace = RUN.pace; this.label = 'Jack'; this.k = 1; this.state = 'run'; this.text = ''; this.t = 0; this.done = {}; this.folk = []; this.i = 0; this.mode = 'run'; this.lt = 0; this.prompt = null; this.lesson = null; this.reached = ''; this.end = null; this.built = false; }
  get entering() { return false; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g, P = g.player; this.built = true; P.pos.set(0, 0, 31); P.yaw = g.camYaw = this.yaw = Math.PI; g.lock = false; g.cine = false; g.hud.cine(false); g.hud.dark(false); g.input.flush();
    this.him = new Actor(g, 'jack', V(0, 0, 23), Math.PI); armed(this.him.fig); this.twin = new Twin(g);
    this.folk = [[0, -1.6, -8.0], [1, .9, -10.6], [2, 2.6, -8.8], [3, -3.0, -11.4], [4, .2, -13.2], [5, 3.6, -12.4], [1, -2.2, -14.6], [0, 1.9, -6.8], [3, -4.4, 6], [2, 4.6, -21]].map(([i, x, z], n) => { const c = new Citizen(g, LOOKS[i]); c.place(V(x, 0, z), rand(-3, 3)); c.do('stand'); c.walkTo = n < 8 ? { x, z, a: rand(6.28) } : null; return c; });
    g.audio.music(3); g.hud.phaseCard('A perseguição', 'Não o perca na névoa'); g.hud.talk('Kenny', 'Corre! Se a névoa fechar, a gente perde ele.'); this.talk = 3.5; this.cam(0, true);
  }
  say(who, line, time = 3) { this.g.hud.talk(who, line); this.talk = time; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (!this.built) this.build(); B.gone = B.inv = true; if (B.st !== 'scene') B.seize('scene'); B.pos.set(0, 0, -31); if (g.over) return; this.t += dt;
    if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk();
    for (const c of this.folk) { c.step(dt); const w = c.walkTo; if (w) { w.a += dt * .35; const x = w.x + Math.sin(w.a) * .7, z = w.z + Math.cos(w.a) * .7; c.vel.set(x - c.pos.x, 0, z - c.pos.z).clampLength(0, .9); c.yaw = Math.atan2(c.vel.x, c.vel.z); } }
    const H = this.him, C = COURSE[this.i], d = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z); g.lock = false; this.lt += dt;
    if (this.mode === 'run') {
      const q = V(C.to.x - H.pos.x, 0, C.to.z - H.pos.z), L = q.length(); const v = this.t < 1 ? 0 : RUN.v; H.vel.copy(q).multiplyScalar(v / (L || 1)); H.pos.addScaledVector(H.vel, dt); if (v) H.face(C.to, dt, 12);
      if (L < .35) this.arrive(C);
      if (d > RUN.lost) return this.fail();
    } else if (this.mode === 'lurk') {
      H.vel.set(0, 0, 0); H.face(P.pos, dt, 10);
      if (this.lt > .2 && (C.lurk ? Math.abs(P.pos.z - C.lurk.z) < RUN.near && P.pos.z > C.lurk.z - 1.5 : P.pos.z < C.to.z + RUN.near)) this.pounce(C); else if (this.lt > RUN.wait || P.pos.z < (C.lurk || C.to).z - 9) return this.fail();
    } else if (this.mode === 'leap') {
      // o salto até o herói, e o golpe no fim dele
      const u = clamp(this.lt / .62); H.vel.set(0, 0, 0); H.face(P.pos, dt, 14); const to = P.pos.clone().addScaledVector(H.pos.clone().sub(P.pos).setY(0).normalize(), 1.35); H.pos.lerp(to, clamp(dt / Math.max(.05, .62 - this.lt))); g.arena.clampIn(H.pos);
      if (u >= 1 && !this.struck) { this.struck = 1; g.audio.swing(1); if (d < 3.2) P.receive({ kind: 'p', dmg: RUN.dmg * g.diff.dmg, src: H.pos.clone().setY(1.2), onParry: () => { this.staggered = 1; g.hud.call('Ele recua', PAL.jack.hot, 1); } }); }
      if (this.lt > (this.staggered ? 1.7 : 1.05)) { this.mode = 'run'; this.i++; this.lt = 0; this.staggered = 0; this.struck = 0; H.an.stop(.15); }
    }
    this.prompt = this.mode === 'run' && this.t > 1.2 && P.vel.lengthSq() < 1 ? 'move|Corra atrás dele' : null;
    const far = this.mode === 'run' ? d : Math.hypot(P.pos.x - (C.lurk || C.to).x, P.pos.z - (C.lurk || C.to).z);
    this.k = clamp(1 - (far - 8) / (RUN.lost - 8)); this.state = far < 14 ? 'run' : 'close'; this.text = this.mode === 'lurk' ? 'Sumiu de vista' : `${Math.max(1, Math.round(far))} m à frente`; this.reached = `Na rua, trecho ${this.i + 1} de ${COURSE.length}`;
  }
  arrive(C) {
    const g = this.g, H = this.him; this.lt = 0;
    if (C.last) return this.cornered();
    if (C.lurk || C.crowd) { this.mode = 'lurk'; H.gone = true; mist(g, H.pos); this.say(C.crowd ? 'Kenny' : '', C.crowd ? 'Ele entrou no meio deles. Olhem bem.' : 'Ele dobrou a esquina e a névoa o engoliu.'); return; }
    this.i++;
  }
  /** ele sai de onde estava: da esquina, ou do lado de quem passa */
  pounce(C) {
    const g = this.g, H = this.him, P = g.player; let from = C.lurk; if (C.crowd) { const c = this.folk.filter(c => c.walkTo).sort((a, b) => Math.abs(a.pos.distanceTo(P.pos) - 3) - Math.abs(b.pos.distanceTo(P.pos) - 3))[0]; from = c.pos.clone().add(V(.5, 0, .3)); }
    H.pos.copy(from); g.arena.clampIn(H.pos); H.gone = false; H.face(P.pos, 1, 99); mist(g, H.pos, 12); this.mode = 'leap'; this.lt = 0; this.struck = 0; H.an.play(jackClips.bote, { rate: 1.45 });
  }
  fail() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.lesson = ['Ele sumiu na névoa', 'Não pare de correr. Onde ele desaparece, chegue perto: ele volta com as lâminas, e dá para aparar ou desviar.']; g.over = 'lose'; g.endT = 0; g.clearHazards(); this.prompt = null; g.hud.talk(); g.audio.music(-1); g.audio.bell(); }
  cornered() { const g = this.g; this.end = { t: 0 }; g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); this.prompt = null; this.him.vel.set(0, 0, 0); this.him.face(g.player.pos, 1, 99); this.him.stand(JS); g.player.vel.set(0, 0, 0); g.audio.music(-1); }
  frame(dt) { const g = this.g; this.end.t += dt; this.once('a', .5, () => g.hud.talk('', 'No fim da rua, Jack para e se vira, uma lâmina em cada mão.'), this.end.t); this.once('b', 3.4, () => g.hud.dark(true), this.end.t); if (this.end.t > 4.1) { g.hud.talk(); return true; } return false; }
  next() { return { ...DUEL(), walked: 1 }; }
  cam(dt, cut) {
    const g = this.g, P = g.player, H = this.him; if (!this.built) return null; if (this.end) return { pos: V(H.pos.x + 1.2, 1.55, H.pos.z + 3.4), look: V(H.pos.x, 1.3, H.pos.z), fov: 40, kp: 4 };
    const I = g.input; this.orb = clamp((this.orb || 0) - (Math.hypot(I.look.x, I.look.y) > .05 ? I.look.x * 2.4 * g.rdt : this.orb * 1.5 * g.rdt || 0), -1.2, 1.2); const yaw = Math.PI + this.orb, f = yawDir(yaw); g.camYaw = yaw;
    const pos = V(P.pos.x * .65 - f.x * 5.4, 3.0, P.pos.z - f.z * 5.4), look = V(P.pos.x * .5 + clamp(H.pos.x, -5, 5) * .35 + f.x * 5, 1.1, P.pos.z + f.z * 5);
    if (cut) { g.camPos.copy(pos); g.camLook.copy(look); }
    return { pos, look, fov: 58, kp: 9 };
  }
  render(dt) { if (!this.built) return; const H = this.him; H.draw(dt); this.twin.update(dt, H.fig, this.mode === 'leap' && this.lt > .38 && this.lt < .8, true); for (const c of this.folk) c.render(dt); }
  won() { } hit() { }
  dispose() { this.him?.dispose(); this.him?.fig.blades?.draw(false); this.twin?.dispose(); for (const c of this.folk) c.fig.group.removeFromParent(); this.folk = []; this.built = false; const g = this.g; g.hud.talk(); g.hud.cine(false); g.hud.dark(false); g.cine = false; if (g.boss) g.boss.gone = false; this.him = this.twin = null; }
}

// ================================================================================================================ a luta
/** a chave de portal: um cristal roxo do tamanho de um palmo, caído no chão */
const KEY_GLOW = '#a060ff';
function portalKey() {
  const group = new THREE.Group(), mat = celEnv(), add = (geo, color, y) => { geo.translate(0, y, 0); const m = new THREE.Mesh(prep(geo.toNonIndexed(), color, 7), mat); m.layers.enable(1); group.add(m); };
  add(new THREE.CylinderGeometry(.055, .048, .17, 6), '#3c1878', 0); add(new THREE.ConeGeometry(.055, .09, 6), '#5c2ea6', .13); add(new THREE.ConeGeometry(.048, .07, 6).rotateX(Math.PI), '#24104e', -.12);
  group.rotation.set(0, .6, 1.32); return group;
}
const HOUSE = () => ({ boss: 'jack', arena: 'casaHarry', task: Catalyst, retry: 'Rever a casa do Harry' });
export class Blades {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.leg = leg; this.t = 0; this.done = {}; this.idle = true; this.folk = []; this.end = null; this.in_ = true; this.short = !!g.walked.has('wc_jack'); this.built = false; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; armed(this.B.fig); this.twin = new Twin(g);
    // quem ficou na rua se encolhe junto às paredes: é no meio deles que ele some
    this.folk = [[0, -5.0, -7], [1, 5.0, -3], [2, -5.0, 4], [3, 5.0, 8], [4, -4.8, -12], [5, 4.9, 12]].map(([i, x, z]) => { const c = new Citizen(g, LOOKS[i]); c.place(V(x, 0, z), Math.atan2(-x, -z)); return c; });
  }
  /** some e volta: escondido ele não é visto nem atingido; volta ao lado de um morador, do lado das costas do herói */
  hide_(on) {
    const g = this.g, B = this.B, P = g.player; if (on === !!this.hidden) return; this.hidden = on; mist(g, B.pos);
    if (on) { B.gone = B.inv = true; this.twin.clear(); return; }
    const back = P.pos.clone().addScaledVector(yawDir(P.yaw), -3), c = this.folk.slice().sort((a, b) => a.pos.distanceTo(back) - b.pos.distanceTo(back))[0];
    const q = c && c.pos.distanceTo(back) < 3.5 ? c.pos.clone().multiplyScalar(.82) : back; g.arena.clampIn(q); B.pos.copy(q.setY(0)); B.yaw = B.toPlayer(); B.vel.set(0, 0, 0); B.gone = B.inv = false; mist(g, B.pos, 12);
  }
  step(dt) {
    const g = this.g, B = this.B; if (!this.built) this.build(); this.t += dt; for (const c of this.folk) c.step(dt); if (this.end) return;
    if (this.in_) return this.enter(dt);
    if (this.hidden && (B.st !== 'attack' || B.aid !== 'sumir')) this.hide_(false);
  }
  enter() {
    const g = this.g, B = this.B, P = g.player, k = this.short ? .3 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.hud.dark(false); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -5); B.yaw = 0; B.gone = false; B.inv = true; B.set('intro', 'intro'); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('a', .4 * k, () => g.hud.talk('Shinkai', 'Acabou a corrida.'));
    this.once('go', 3.4 * k, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; g.walked.add('wc_jack'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.gone = false; B.set('idle'); B.an.stop(.3); B.wait = .9; g.audio.music(1); g.hud.phaseCard(...B.C.phases[B.phase]); g.input.flush(); }
  resume(n) { if (n) this.in_ = false; }
  hit() { }
  won() {
    const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.hide_(false); g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); g.clearHazards(); this.end = { t: 0 }; g.audio.music(-1); g.audio.sting('win');
  }
  /** ele se levanta, dá as costas e vai embora; no lugar onde estava fica a chave */
  away() {
    const g = this.g, B = this.B, E = this.end; B.gone = true; this.twin.clear(); E.spot = B.pos.clone().setY(0); E.dir = Math.sign(B.pos.z - g.player.pos.z) || -1;
    const him = this.him = new Actor(g, 'jack', E.spot, 0); armed(him.fig).blades.draw(false); him.stand(L2B_POSES.ease); E.to = V(clamp(E.spot.x * .5, -3, 3), 0, clamp(E.spot.z + E.dir * 24, -32, 32)); him.face(E.to, 1, 99);
    const k = this.key = portalKey(); k.position.copy(E.spot).setY(.06); g.scene.add(k);
  }
  frame(dt) {
    const g = this.g, E = this.end; E.t += dt;
    this.once('dim', .9, () => g.hud.dark(true), E.t);
    this.once('away', 1.5, () => this.away(), E.t);
    this.once('see', 1.9, () => { g.hud.dark(false); g.hud.cine(true); g.hud.talk('', 'Jack se levanta, dá as costas e vai embora.'); }, E.t);
    if (this.him && !this.him.gone) { this.him.walk(E.to, dt, 2.1); if (E.t > 6.4) this.him.gone = true; }
    if (this.key && (E.glow = (E.glow || 0) - dt) < 0) { E.glow = .35; lights.flash(E.spot.clone().setY(.35), KEY_GLOW, 1.1, .6, 1.0); }
    this.once('found', 6.4, () => { g.audio.tone(660, 990, 1.4, .1, 'sine', { a: .1, wet: .8 }); g.hud.talk('', 'No chão, onde ele estava, ficou um cristal roxo.'); }, E.t);
    this.once('harry', 9.4, () => g.hud.talk('Harry', 'Uma chave de portal. Guardem, e venham para casa.'), E.t);
    this.once('black', 12.4, () => g.hud.dark(true), E.t);
    if (E.t > 13) { g.hud.talk(); return true; } return false;
  }
  next() { return { ...HOUSE(), walked: 1 }; }
  cam() {
    const B = this.B, E = this.end; if (E) {
      if (!this.him) return { pos: V(B.pos.x + 2.4, 1.8, B.pos.z + 4.4), look: V(B.pos.x, 1.1, B.pos.z), fov: 46, kp: 2.4 };
      const s = E.spot, side = s.x > 0 ? -1 : 1;
      if (E.t < 6.4) return { pos: V(s.x + side * 1.5, 2.3, s.z - E.dir * 3.6), look: V(this.him.pos.x, 1.1, this.him.pos.z), fov: 46, kp: E.t < 2 ? 300 : 2.4 };
      return { pos: V(s.x + side * .55, .95, s.z - E.dir * .95), look: V(s.x, .08, s.z), fov: 40, kp: E.t < 6.5 ? 300 : 2 };
    }
    return { pos: V(1.9, 1.7, 1.2), look: V(0, 1.25, -5), fov: 44, kp: this.t < .1 ? 300 : 3 };
  }
  render(dt) { if (!this.built) return; for (const c of this.folk) c.render(dt); this.him?.draw(dt); if (this.B.gone && !this.end) this.twin.update(dt, this.B.fig, false); }
  dispose() { if (!this.built) return; this.hidden = false; this.B.gone = false; this.B.fig.blades?.draw(false); this.twin.dispose(); this.him?.dispose(); if (this.key) { this.key.removeFromParent(); for (const m of this.key.children) m.geometry.dispose(); } this.him = this.key = null; for (const c of this.folk) c.fig.group.removeFromParent(); this.folk = []; this.built = false; const g = this.g; g.hud.talk(); g.hud.cine(false); g.hud.dark(false); g.cine = false; }
}

// ================================================================================================================ a casa
/** o alçapão da casaHarry (world/a2c3/casa.js) */
const HATCH = V(5.9, 0, -6.1);
/** falas em legenda, uma de cada vez. Ataque leve passa à próxima; segurar Carregar pula tudo */
export class Catalyst {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = this.alone = this.staged = true; this.i = -1; this.left = 0; this.t = 0; this.held = 0; this.actors = []; this.done = false; this.B = g.boss; this.B.gone = true; this.B.inv = true; this.view = 0; this.cat = null; }
  get entering() { return false; }
  build() {
    const g = this.g; this.built = 1; g.cine = true; g.hud.cine(true); g.hud.dark(false); g.input.flush(); const L = LABELS[g.hud.dev]; if (L) g.hud.hint(`${L.light}: próxima fala. Segure ${L.charge} para pular a cena.`);
    const put = (id, x, z, yaw) => { const a = new Actor(g, id, V(x, 0, z), yaw); this.actors.push(a); return a; };
    this.harry = put('harry', 3.9, -4.6, 0); put('asmodeus', 2.0, -5.4, 0); put('kenny', 4.8, -1.6, 0); put('shinkai', .2, -3.2, 0); put('mikhail', 1.2, -1.6, 0); put('thomas', 2.8, -.8, 0);
    for (const a of this.actors) { a.stand(); a.face(a === this.harry ? V(1.4, 0, -1.9) : this.harry.pos, 1, 99); }
    const show = v => () => { this.view = v; };
    this.beats = [
      [4.2, '', 'De volta à casa do Harry. No canto, o alçapão.', show(0)],
      [3.6, 'Harry', 'Vocês já viram um catalisador?', show(1)],
      [3.6, 'Mikhail', 'Para que serve?', show(2)],
      [4.4, 'Harry', 'Para abrir o que não se abre por fora. Afastem-se.', () => { this.view = 1; this.throw_(); }],
      [5.0, '', 'O catalisador cai no alçapão, e uma aura brilhante sobe dele.', show(3)],
      [4.2, 'Asmodeus', 'Do outro lado é o Castelo Infinito, o reino dos Onis. Não se separem.', show(4)],
    ];
    const c = this.shot(); g.camPos.copy(c.pos); g.camLook.copy(c.look);
  }
  throw_() {
    const g = this.g; g.arena.alcapao?.(true); const c = this.cat = catalisador(); g.scene.add(c.group); this.fly = { t: 0, from: this.harry.pos.clone().setY(1.35), to: HATCH.clone().setY(.12) }; c.group.position.copy(this.fly.from); c.group.scale.setScalar(1.3); g.audio.dodge();
  }
  key(a) { if (a === 'light' && this.i >= 0 && this.spent > .35) this.left = 0; }
  step(dt) {
    const g = this.g, B = this.B; B.gone = B.inv = true; if (B.st !== 'scene') B.seize('scene'); g.player.vel.set(0, 0, 0); if (g.over) return; if (!this.built) this.build();
    this.t += dt; this.spent += dt; if (this.fly) for (const a of this.actors) a.face(HATCH, dt, 3);
    const F = this.fly; if (F && !F.done) { F.t += dt; const u = clamp(F.t / .9); this.cat.group.position.lerpVectors(F.from, F.to, u).setY(F.from.y + (F.to.y - F.from.y) * u + Math.sin(u * Math.PI) * .9); if (u >= 1) { F.done = 1; this.cat.ativar(g.scene, HATCH); g.audio.tone(196, 784, 2.4, .2, 'sine', { a: .2, wet: .9 }); g.shake(.25); } }
    this.cat?.tick(dt);
    this.held = g.input.held('charge') ? this.held + dt : 0; if (this.held > .9) return this.finish();
    if ((this.left -= dt) <= 0) { if (++this.i >= this.beats.length) return this.finish(); const [s, who, line, fn] = this.beats[this.i]; this.left = s; this.spent = 0; g.hud.talk(who, line); fn?.(); }
  }
  finish() { const g = this.g; if (this.done) return; this.done = true; g.hud.talk(); g.hud.dark(true); g.over = 'exit'; g.endT = 0; }
  frame() { return this.g.endT > .7; }
  next() { return null; }
  card() { return { title: 'Whitechapel', line: 'Jack vai embora. O grupo fica com a chave de portal, um cristal roxo, e Harry abre o caminho para o Castelo Infinito.', rank: 1 }; }
  shot() {
    const t = this.spent || 0; return [{ pos: V(-2.4, 2.5, 1.8 - t * .12), look: V(2.8, 1.0, -3.8), fov: 50 }, { pos: V(2.6, 1.65, -3.0), look: V(3.9, 1.45, -4.6), fov: 44 }, { pos: V(2.7, 1.65, -3.3), look: V(1.2, 1.35, -1.6), fov: 46 }, { pos: V(2.4 - t * .04, 2.7, -2.6 + t * .06), look: V(5.4, .7, -5.6), fov: 52 }, { pos: V(3.3, 1.7, -3.7), look: V(2.0, 1.5, -5.4), fov: 42 }][this.view];
  }
  cam() { if (!this.built) return null; const c = this.shot(); return { ...c, kp: 2.6 }; }
  render(dt) { if (!this.built) return; this.g.player.fig.group.visible = false; for (const a of this.actors) a.draw(dt); }
  won() { } hit() { }
  dispose() { for (const a of this.actors) a.dispose(); this.actors = []; if (this.cat) { this.cat.group.removeFromParent(); this.cat.dispose(); this.cat = null; } const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); g.cine = false; g.player.fig.group.visible = true; this.B.gone = false; }
}

// ================================================================================================================ a entrada
const jack = creature({
  name: 'Jack, o Assassino', clips: { ...bossClips, ...jackClips, yield: bossClips.die }, stance: JS, style: { freq: 1.7, stride: .40, lean: 14 }, attacks: ATTACKS, fallback: 'duplo', special: 'trinca', arena: 'whitechapel', art: undefined, eye: 1.65, vs: '#3a1014', warm: '#ffd0c8', aura: [.35, .04, .05], own: OWN, task: Inquiry, counter: ['duplo', 'sumir'],
  title: 'Whitechapel', phases: [['Whitechapel', 'A caçada ao Jack'], ['Ele some na névoa', 'Jack, o Assassino']], opener: [[], ['sumir']],
  lose: ['A névoa fica com ele', ['Os cortes das duas lâminas se aparam, um de cada vez. O salto não: saia de baixo.', 'Quando ele some, olhe para as suas costas. A volta dele termina numa estocada que dá para aparar.']],
});
Object.assign(jack.tune, { phaseHp: [1900, 2200], gap: [[.6, 1.05], [.4, .8]], rate: [1, 1.08] });
export const WHITECHAPEL = { jack: { ...jack, focus: [.5, .14], then: ['kenny', 'harry', 'asmodeus', 'citizen', 'citizena'], legs: ['casaHarry'] } };
