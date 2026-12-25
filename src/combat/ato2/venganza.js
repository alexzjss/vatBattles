// Ato II, capítulo 2.2, "San Venganza": o capítulo inteiro. As entradas de BOSSES (bosses.js pega VENGANZA) e as tarefas que as ligam:
//   Rio        a travessia: o Guardião dos Rios leva Suna e luta sobre as pedras, submergindo e emergindo em outro lugar
//   Quadro     as passagens puláveis: a estrada de ladrilhos, o cemitério, o templo e a floresta de Gunnyrld
//   Ondas      um bando (squad.js) em ondas: os mortos da cidade e, depois, as peças do tabuleiro
//   Xadrez     o Cavaleiro das Chamas: não anda, só se move como peça (torre, bispo, cavalo), e as casas queimam por onde passa
// Cada passagem é um Game.shift(): uma luta perdida recomeça de onde foi perdida.
import * as THREE from 'three'; import { V, clamp, rand, pick, lerp, smooth, turnTo, yawDir } from '../../core/math.js';
import { Cena } from '../ato1/norte.js'; import { Squad } from '../squad.js'; import { HEROES } from '../tuning.js';
import { creature, stills, BODY, arc, h, fin, red } from '../hunts/kit.js'; import { HOODED_ATTACKS } from '../pupils.js';
import { clawClips, CS_ } from '../../anim/clawClips.js'; import { bossClips } from '../../anim/bossClips.js'; import { nightClips, NS } from '../../anim/pupilClips.js'; import { azraelClips } from '../../anim/angelClips.js'; import { NEUTRAL, clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js';
import { RiverGuardian, ChessPiece, dressL2a, L2A_POSES } from '../../characters/l2a/index.js'; import { ATO1_BODIES } from '../../characters/ato1/index.js';
import { contrato, katana, livro, MaoDoDestino } from '../../characters/ato2/index.js'; import { HexShield } from '../../vfx/ato1Fx.js'; import { PAL, lights } from '../../vfx/vfx.js'; import { LIT_ADD } from '../../render/cel.js';
import { casa, casaDe } from '../../world/a2c2/templo.js';

const AGUA = '#9fd8ff', FOGO = '#ff6a1a';
Object.assign(PAL, {
  venganza: { a: '#9fd8ff', b: '#0c3048', hot: '#f0fbff', style: 1 },
  vg_morto: { a: '#b8b4a0', b: '#2a281e', hot: '#f0eee0', style: 2 }, vg_mortoa: { a: '#b8b4a0', b: '#2a281e', hot: '#f0eee0', style: 2 }, vg_mortob: { a: '#b8b4a0', b: '#2a281e', hot: '#f0eee0', style: 2 },
  vg_peao: { a: '#8ad8ff', b: '#1a3a5a', hot: '#eefaff', style: 4 }, vg_torre: { a: '#8ad8ff', b: '#1a3a5a', hot: '#eefaff', style: 4 }, vg_cavalo: { a: '#8ad8ff', b: '#1a3a5a', hot: '#eefaff', style: 4 },
  vg_chamas: { a: '#ff7a22', b: '#4a1404', hot: '#fff0c0', style: 2 }, vg_cena: { a: '#c9d4e8', b: '#202838', hot: '#ffffff', style: 0 },
});

const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
/** um corpo feito em código posa sozinho: o que Boss.render escreve em fig.act não pode passar por cima do golpe que ele lê */
const criatura = make => () => { const f = make(); Object.defineProperty(f, 'act', { get: () => f.gesto ?? null, set() { } }); return f; };
/** os clipes de uma criatura: só a duração importa (as reações vêm de bosses.js) */
const corpo = o => ({ ...bossClips, yield: bossClips.die, ...stills(o) });
const nome = id => HEROES[id]?.name || id;
const curar = (P, k) => { P.hp = P.hpGhost = Math.max(P.hp, Math.min(P.maxHp, P.maxHp * k)); };
/** aliado que só aparece junto: Fubuki, o filhote adotado no 1.3 */
function fubuki(g, x, z, yaw) { const F = ATO1_BODIES.fubuki(); g.scene.add(F.group); F.rig.pos.set(x, 0, z); F.rig.yaw = yaw; return F; }
/** perigo no chão: a marca é o próprio perigo (a água que ferve, a casa que pega fogo) */
function zona(g, { delay, live = .12, dmg, inside, tick, burst, end }) {
  const z = g.addHaz({ t: 0, delay, inside, step: dt => { const a = z.t; z.t += dt; tick?.(dt, z.t); if (a < delay && z.t >= delay) burst?.(); if (z.t >= delay && z.t < delay + live && !z.done && inside(g.player) && g.player.receive({ kind: 'r', dmg, src: g.boss.pos.clone() }) !== 'none') z.done = 1; return z.t < delay + live; }, end: () => end?.() }); return z;
}
/** chama alaranjada (a do jogo, fx.flames, é o fogo azul do Ômega) */
function chama(f, p, r, n) { for (let i = 0; i < n; i++) { const a = rand(6.283), d = Math.sqrt(Math.random()) * r, q = p.clone().add(V(Math.sin(a) * d, rand(.02, .3), Math.cos(a) * d)); f.add.emit({ p: q, v: V(Math.sin(a) * .4, rand(1.2, 3.4), Math.cos(a) * .4), life: rand(.3, .7), s: rand(.18, .4), s1: .04, d: 1.2, c: i % 3 ? '#ff6a12' : '#ffb640', pow: 1.5, t: 1, w: rand(-2, 2) }); } }
const circulo = (p, r) => P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < r;
/** a água ferve num ponto e sobe de uma vez */
function geiser(g, at, r, delay, dmg) {
  const p = at.clone().setY(0); let t = 0;
  zona(g, { delay, dmg, inside: circulo(p, r), tick: dt => { if ((t -= dt) > 0) return; t = .07; const a = rand(6.28), d = Math.sqrt(Math.random()) * r; g.fx.splash(p.clone().add(V(Math.sin(a) * d, .1, Math.cos(a) * d)), 3, 3); }, burst: () => { g.fx.splash(p.clone().setY(.4), 60, 11); g.fx.ring(AGUA, p, .4, r * 1.2, .35, { w: .24 }); g.audio.splash(1); g.shake(.25); lights.flash(p.clone().setY(1), AGUA, 8, .3, 1.4); } });
}

// ================================================================================================================ o rio
const RIO = { sweepL: 2.6, sweepR: 2.6, slam: 2.6, spout: 2.8 };
/** a flecha d'água: persegue, e aparada volta contra ele */
const flecha = (B, g, side) => {
  const from = B.rig.world(side > 0 ? 'haL' : 'haR'), P = g.player.pos, yaw = Math.atan2(P.x - from.x, P.z - from.z);
  g.wave(from.clone(), yaw, 11, false, { y: from.y, turn: 1.5, turnFor: 1.3, dmg: 9, pal: PAL.venganza }); g.fx.splash(from, 14, 6);
};
const RIO_ATTACKS = {
  sweepL: { hits: [h(1.2, 14, { ...fin, s: arc(6.6, 80) })], range: [0, 9], w: [3, 2] },
  sweepR: { hits: [h(1.2, 14, { ...fin, s: arc(6.6, 80) })], range: [0, 9], w: [3, 2] },
  slam: { hits: [red(1.55, 19, 5.0)], range: [0, 7], w: [1.6, 2] },
  spout: { hits: [], cues: [[1.2, (B, g) => flecha(B, g, 1)], [1.4, (B, g) => flecha(B, g, -1)], [1.6, (B, g) => { if (B.phase) flecha(B, g, 1); }], [1.8, (B, g) => { if (B.phase) flecha(B, g, -1); }]], range: [0, 30], w: [1.2, 2.4] },
};
const RIO_BODY = {
  ...BODY,
  damage(d, post, o = {}) { if (this.g.task?.bolha?.(d, o)) return; Object.getPrototypeOf(this).damage.call(this, d, post, o); },
  swingFx(x) { const g = this.g, f = g.fx; if (x.s?.type === 'circle') { const p = this.pos.clone().addScaledVector(yawDir(this.yaw), 2.6); f.splash(p.setY(.3), 70, 12); f.ring(AGUA, p, .5, 6, .5, { w: .25 }); g.audio.splash(1.4); g.audio.boom(.8); g.shake(.5); return; } g.audio.swing(1); g.audio.splash(.8); f.arc(this.pal, this.pos.clone().setY(1.2), this.yaw, x === RIO_ATTACKS.sweepL.hits[0] ? .12 : -.12, 5.6, .32, 1); f.splash(this.rig.world('haL'), 16, 8); g.shake(.25); },
  sweep() { }, leave() { this.gone = true; },
};
/** onde ele emerge: sobre a água entre as pedras, longe do herói */
const PONTOS = [[0, -6.8], [-6.4, -3], [6.4, -3], [-5.5, 5], [5.5, 5], [0, 7]];
export class Rio {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.t = 0; this.done = {}; this.idle = true; this.in_ = true; this.end = null; this.sub = null; this.next_ = 9; this.bolha_ = null; this.bolhaT = 6; this.ref = 0; this.anchor = V(0, 0, -6.8); this.short = g.walked.has('vg_rio') || !!leg?.at; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get solo() { return this.in_ || !!this.end; }
  get hush() { return true; }
  hit() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = 1; this.P = g.arena.guardiao;
    this.suna = null; if (!this.short) { const src = g.figs.suna, fig = this.sunaFig = src; g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; this.suna = { fig, pos: V(1.6, 0, -4.5), yaw: Math.PI }; }
    this.wolf = null;
    const m = this.casca = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 n,v,p;uniform float t;void main(){p=position;vec3 q=position*(1.+.02*sin(position.y*9.+t*3.)+.02*sin(position.x*11.-t*2.3));vec4 m=modelViewMatrix*vec4(q,1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec3 n,v,p;uniform float k,t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);float s=smoothstep(.8,1.,sin(p.y*14.+sin(p.x*7.+t*2.)*2.-t*4.));gl_FragColor=vec4(vec3(.45,.75,1.)*(f*.9+s*.18+.04),k);}' }));
    m.frustumCulled = false; m.visible = false; g.scene.add(m);
  }
  /** a bolha que devolve: golpe leve não passa e volta em água; um pesado a estoura */
  bolha(d, o) {
    const B = this.bolha_, g = this.g; if (!B || ['broken', 'exec', 'execDown', 'kneel', 'phase', 'yield'].includes(this.B.st)) return false;
    const p = g.player.pos.clone().lerp(this.B.pos, .45).setY(1.3);
    if (o.heavy) { this.estoura(); return false; }
    g.fx.ring(AGUA, p, .1, 1.1, .2, { up: true, face: g.player.pos.clone().sub(this.B.pos).setY(0).normalize(), w: .2 }); g.fx.splash(p, 6, 4);
    if (!o.quiet && this.ref <= 0) { this.ref = 1.4; const from = p.clone(), P = g.player.pos; g.wave(from, Math.atan2(P.x - from.x, P.z - from.z), 10, false, { y: 1.3, turn: .6, dmg: 8, pal: PAL.venganza }); }
    return true;
  }
  estoura() { const g = this.g; if (!this.bolha_) return; this.bolha_ = null; this.bolhaT = 16; const p = this.B.pos.clone().setY(2.4); g.fx.splash(p, 90, 13); g.audio.splash(1.4); g.audio.glass(.8); g.shake(.35); g.hitstop(.06); }
  step(dt) {
    const g = this.g, B = this.B; if (!this.built) this.build(); this.t += dt; if (this.end) return this.leaving(dt);
    if (this.in_) return this.enter(dt); if (g.over) return;
    this.ref -= dt; g.arena.agua?.(0);
    if (this.sub) return this.mergulho(dt);
    // ele não anda: fica plantado onde emergiu
    B.pos.x = this.anchor.x; B.pos.z = this.anchor.z; B.vel.set(0, 0, 0);
    if (B.phase > 0 && !this.bolha_ && B.st === 'idle' && (this.bolhaT -= dt) < 0) { this.bolha_ = { k: 0 }; g.audio.splash(1); g.audio.tone(330, 660, .8, .1, 'sine', { a: .2, wet: .7 }); }
    if ((this.next_ -= dt) < 0 && B.st === 'idle' && B.t > .25) this.afunda();
  }
  afunda() { const g = this.g, B = this.B; this.estoura(); this.sub = { t: 0 }; B.seize('scene'); B.inv = true; B.fig.state = 'submerge'; g.clearHazards(); g.audio.splash(1.2); g.fx.splash(B.pos.clone().setY(.4), 60, 10); }
  mergulho(dt) {
    const g = this.g, B = this.B, S = this.sub; S.t += dt; B.vel.set(0, 0, 0); if (B.st !== 'scene') B.seize('scene');
    if (S.t < 1.5) return;
    if (!S.to) {
      const P = g.player.pos, c = PONTOS.map(([x, z]) => V(x, 0, z)).filter(q => q.distanceTo(P) > 4.2 && q.distanceTo(this.anchor) > 1); S.to = c.length ? pick(c) : V(-P.x, 0, -P.z).setLength(6.4);
      this.anchor.copy(S.to); B.pos.copy(S.to); B.gone = true; B.yaw = B.toPlayer(); geiser(g, S.to, 3.2, 1.0, 14); g.audio.noise(1, .2, 200, 700, { Q: 1, a: .7 });
    }
    B.pos.copy(S.to);
    if (S.t > 2.5 && !S.up) { S.up = 1; B.gone = false; B.fig.state = null; B.fig.g = 0; g.audio.roar(); g.shake(.3); }
    if (S.t > 3.4) { this.sub = null; this.next_ = rand(11, 15); B.inv = false; B.set('idle'); B.an.stop(.2); B.wait = .5; }
  }
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, s = this.short ? .2 : 1; P.vel.set(0, 0, 0); g.cine = true; const G = B.fig, S = this.suna;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(-.6, 0, 3.5); P.yaw = g.camYaw = Math.PI; B.seize('scene'); B.inv = true; B.pos.set(this.P.pos.x, 0, this.P.pos.z); B.yaw = 0; G.grow = 0; G.g = 0; B.gone = true; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    if (!this.done.combate) B.pos.set(this.P.pos.x, 0, this.P.pos.z);
    if (this.short) { this.once('a', .1, () => this.surge()); this.once('b', 1.4, () => this.combate()); this.once('go', 3.2, () => this.go()); }
    else {
      this.once('a', .5, () => g.hud.talk('', 'Ventos fortes varrem o rio. Do outro lado, a estrada para San Venganza.'));
      this.once('b', 4.6, () => g.hud.talk('Suna', 'O vento joga longe quem tenta saltar. Vou pelas pedras.'));
      this.once('boil', 6.6, () => { g.hud.talk(); g.audio.noise(2, .3, 120, 600, { Q: 1, a: 1 }); });
      this.once('c', 8.2, () => this.surge());
      this.once('d', 10.4, () => g.hud.talk(nome('shinkai'), 'Suna, volta!'));
      this.once('slam', 11.2, () => { this.golpe = 0; });
      this.once('leva', 12.75, () => { g.hud.talk(); const p = S.pos.clone().setY(.6); g.fx.splash(p, 90, 13); g.audio.splash(1.4); g.audio.boom(1); g.shake(.7); g.impact(.6, '#cfefff', p); this.levada = 0; });
      this.once('e', 14.6, () => g.hud.talk('', 'O Guardião dos Rios leva Suna.'));
      this.once('f', 17.6, () => { g.hud.talk(); this.combate(); });
      this.once('go', 20, () => this.go());
    }
    // o golpe da cena: o corpo dele lê state/act que a cena escreve
    if (this.golpe !== undefined) { this.golpe += dt; G.gesto = this.golpe < 2.6 ? { id: 'slam', t: this.golpe } : null; }
    if (this.done.boil && !this.done.c) g.arena.agua(clamp((this.t - 6.6) / 1.6)); else if (this.done.c) g.arena.agua(clamp(1 - (this.t - 9) * .3));
    if (S && this.levada !== undefined) { this.levada += dt; S.pos.y = -this.levada * 2.2; S.pos.z -= this.levada * dt * 3; if (this.levada > 1.2) S.gone = true; }
  }
  surge() { const g = this.g, B = this.B; B.gone = false; B.fig.grow = 1; g.audio.roar(); g.shake(.6); g.fx.splash(this.P.pos.clone().setY(.4), 120, 14); g.audio.splash(1.4); }
  /** sai do poço e reaparece entre as pedras, onde se luta */
  combate() { const g = this.g, B = this.B; this.done.combate = 1; this.golpe = undefined; B.fig.gesto = null; B.pos.copy(this.anchor); B.yaw = 0; B.fig.g = .05; g.fx.splash(this.anchor.clone().setY(.4), 80, 12); g.audio.splash(1.2); g.shake(.4); if (this.suna) this.suna.gone = true; }
  go() { const g = this.g, B = this.B; this.in_ = false; this.t = 0; g.walked.add('vg_rio'); g.cine = false; g.hud.cine(false); g.hud.talk(); g.arena.agua(0); B.inv = false; B.gone = false; B.fig.grow = 1; B.pos.copy(this.anchor); B.set('idle'); B.an.stop(.3); B.wait = 1; g.audio.music(1); g.hud.phaseCard(...B.C.phases[B.phase]); g.input.flush(); }
  resume() { this.short = true; this.in_ = false; this.B.fig.grow = 1; this.B.pos.copy(this.anchor); }
  won() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.estoura(); this.sub = null; this.B.fig.state = 'dying'; this.end = { t: 0 }; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); g.audio.music(-1); g.audio.sting('win'); g.clearHazards(); }
  leaving(dt) {
    const g = this.g, P = g.player, E = this.end; E.t += dt; const once = (k, at, fn) => this.once('e' + k, at, fn, E.t); P.vel.set(0, 0, 0);
    once('set', 2.4, () => { this.wolf = fubuki(g, 0, 0, Math.PI); E.from = P.pos.clone().add(V(-2.2, 0, 4.5)); E.to = P.pos.clone().add(V(-1.1, 0, .3)); this.wolf.rig.pos.copy(E.from); });
    const W = this.wolf; if (W && E.from) { const k = smooth(2.4, 4.6, E.t); W.rig.pos.lerpVectors(E.from, E.to, k); const d = E.to.clone().sub(E.from); W.rig.yaw = k < 1 ? Math.atan2(d.x, d.z) : Math.atan2(P.pos.x - W.rig.pos.x, P.pos.z - W.rig.pos.z); }
    once('a', 4.6, () => { W.bark = .8; g.hud.talk('', 'Fubuki, o filhote de lobo branco, surge junto do grupo.'); });
    once('b', 7.6, () => g.hud.talk(nome('mikhail'), 'Fica perto da gente, Fubuki. O rio já levou a Suna.'));
    once('dark', 10.6, () => { g.hud.talk(); g.hud.dark(true); });
  }
  frame() { return !!this.end && this.end.t > 11.4; }
  next() { return ESTRADA(); }
  cam() {
    const g = this.g, t = this.t, P = g.player;
    if (this.end) return { pos: P.pos.clone().add(V(2.6, 1.7, 3.8)), look: P.pos.clone().add(V(-.7, .7, -.4)), fov: 46, kp: 2.4 };
    if (this.short) return { pos: V(3.5, 3.0, 10), look: V(0, 2.4, -9), fov: 56, kp: t < .1 ? 300 : 2.5 };
    if (t < 6.4) return { pos: V(2.8, 2.1, 8.4 - t * .2), look: V(0, 1.2, -8), fov: 52, kp: t < .1 ? 300 : 3 };
    if (t < 11) return { pos: V(4.6, 1.8, 1.5), look: V(0, 4.2, -19), fov: 58, kp: 3 };
    if (t < 17.4) return { pos: V(8.5, 3.2, 2.5), look: V(0, 2.6, -10), fov: 56, kp: 2.5 };
    return { pos: V(3.0, 3.0, 10), look: V(0, 2.4, -7), fov: 56, kp: 2 };
  }
  render(dt) {
    const g = this.g, B = this.B; if (!this.built) return;
    const S = this.suna; if (S) { S.fig.group.visible = !S.gone; if (!S.gone) { S.fig.rig.pos.copy(S.pos); S.fig.rig.yaw = S.yaw; S.fig.act = false; S.fig.rdt = g.rdt; S.fig.update(dt, L2A_POSES.ease); } }
    this.wolf?.update(dt);
    const m = this.casca, C = this.bolha_; if (C) C.k = Math.min(1, C.k + dt * 2); m.visible = !!C; if (C) { m.position.copy(B.pos).setY(2.6); m.scale.set(4.2 * (.4 + .6 * C.k), 4.0 * (.4 + .6 * C.k), 4.2 * (.4 + .6 * C.k)); m.material.uniforms.k.value = C.k; m.material.uniforms.t.value = g.time; }
  }
  dispose() { const g = this.g; if (this.wolf) this.wolf.dispose(); if (this.sunaFig) this.sunaFig.group.visible = false; if (this.casca) { this.casca.removeFromParent(); this.casca.geometry.dispose(); this.casca.material.dispose(); } this.wolf = this.casca = this.suna = null; this.bolha_ = this.sub = null; this.built = 0; this.B.gone = false; this.B.inv = false; this.B.fig.state = null; this.B.fig.gesto = null; this.B.fig.grow = 1; g.arena.agua?.(0); g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false; }
}

// ================================================================================================================ as passagens
/** a Cena do 1.2 com coisas que vivem a passagem inteira: { update(dt), dispose() } */
class Quadro extends Cena {
  constructor(g, leg) { super(g, leg); this.things = []; }
  add(o) { this.things.push(o); return o; }
  step(dt) { if (this.g.over || this.done) return; super.step(dt); }
  frame() { if (this.g.endT > .05) this.g.hud.dark(true); return this.g.endT > .7; }
  render(dt) { super.render(dt); for (const t of this.things) t.update?.(dt); }
  dispose() { for (const t of this.things) t.dispose?.(); this.things = []; this.g.hud.dark(false); super.dispose(); }
}
const olhar = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const shot = (px, py, pz, lx, ly, lz, fov = 46, kp) => [V(px, py, pz), V(lx, ly, lz), fov, kp];
const say = (who, line, cam, o = {}) => ({ t: o.t || 4.6, who, line, cam, ...o });
const told = (line, cam, o = {}) => say('', line, cam, o);
const passagem = (arena, beats, to, extra = {}) => ({ boss: 'vg_cena', arena, task: Quadro, beats, to, last: 1, ...extra });

/** a estrada de ladrilhos: o trio e o filhote sobem até o portão */
function estrada(c) {
  const g = c.g, ids = g.setup.team, W = c.add(fubuki(g, 1.6, 7.6, Math.PI)); W.update_ = W.update;
  const spots = [V(-.9, 0, 8), V(.4, 0, 8.6), V(-.2, 0, 7)]; ids.forEach((id, i) => c.actor(id, spots[i] || spots[0].clone(), Math.PI));
  const walk = (cc, dt) => { for (let i = 0; i < ids.length; i++) { const a = cc.actor_(ids[i]); if (!a) continue; a.vel.set(0, 0, -1.35); a.pos.z = Math.max(-18, a.pos.z - 1.35 * dt); } W.rig.pos.z = Math.max(-18, W.rig.pos.z - 1.35 * dt); };
  c.actor_ = id => id === g.player.id ? g.player : c.actors.get(id);
  const trail = () => { const z = c.actor_(ids[0]).pos.z; return z; };
  const follow = (dx, dy, dz, fov) => { const pos = V(), look = V(); return { pos, look, q: [pos, look, fov, 2.4], set() { const z = trail(); pos.set(dx, dy, z + dz); look.set(0, 1.1, z - 3); } }; };
  const a = follow(3.2, 1.8, 3.6, 48), b = follow(-3.6, 1.7, -7.4, 42), d = follow(.6, 2.6, 6.5, 52); b.set = () => { const z = trail(); b.pos.set(-3.6, 1.7, z - 7.4); b.look.set(0, 1.1, z + .4); };
  const run = f => (cc, dt) => { walk(cc, dt); f.set(); };
  const s = (who, line, f) => say(who, line, f.q, { run: run(f), on: () => f.set() });
  return [
    s('', 'Um caminho de ladrilhos cor de sol, ladeado de flores vermelhas, leva até San Venganza.', d),
    s(nome('shinkai'), 'Flores até onde a vista alcança. E nenhum passarinho.', a),
    s(nome('thomas'), 'O muro está lá no fim. O portão ficou entreaberto.', b),
    s(nome('mikhail'), 'Então alguém passou antes de nós. Ou quer que a gente passe.', a),
  ];
}
/** o cemitério: o coveiro, o contrato e o que Kenny virou */
function cemiterio(c) {
  const g = c.g, f = g.fx, ids = g.setup.team;
  const spots = [V(-1.3, 0, 4.2), V(1.2, 0, 4.4), V(0, 0, 5.2)]; ids.forEach((id, i) => c.actor(id, spots[i] || spots[0].clone(), Math.PI));
  const carter = c.actor('carter', V(0, 0, -1.6), 0); const kenny = c.actor('kenny', V(3.4, 0, -1.2), olhar(V(3.4, 0, -1.2), V(0, 0, 4))); const W = c.add(fubuki(g, -2.6, 4.8, Math.PI));
  const doc = contrato(); g.scene.add(doc.group); doc.group.visible = false; c.add({ update: dt => doc.update(dt), dispose: () => doc.dispose() });
  let kf = null, fx = null; c.add({ update: dt => { fx?.step(dt, g.cam); }, dispose: () => { fx?.dispose(); if (kf) kf.hide(); } });
  const mostra = on => { doc.group.visible = on; if (on) { doc.group.position.set(0, 1.45, -.7); doc.group.rotation.set(0, 0, 0); doc.group.scale.setScalar(1.5); doc.abrir(1); } };
  const vira = () => { const p = kenny.pos.clone(), yaw = kenny.yaw; kenny.hide(); c.actors.delete('kenny'); kf = c.actor('kennyfogo', p, yaw); fx = dressL2a('kennyfogo', kf.fig, g.scene); const q = p.clone().setY(1.2); chama(f, p.clone().setY(.2), 1.2, 60); lights.flash(q, FOGO, 18, .8, 2); g.impact(.6, '#ffc890', q); g.audio.roar(); g.audio.boom(1); g.shake(.5); };
  const wide = shot(4.6, 2.6, 8.4, 0, .9, -.4, 52), cov = shot(1.1, 1.65, 1.6, -.1, 1.35, -1.6, 40), ken = shot(1.4, 1.6, 1.4, 3.4, 1.35, -1.2, 40), group = shot(-1.2, 1.9, -1.4, .2, 1.1, 4.6, 46), paper = shot(.35, 1.6, .7, 0, 1.42, -.7, 40);
  return [
    told('O cemitério de San Venganza forma um pentagrama, para que os demônios não entrem. Há cinzas no chão e grama queimada.', wide, { t: 6 }),
    say('Carter Slade', 'Sou o coveiro. Aqui me chamam de Carter. Também me chamam de John.', cov, { on: () => { W.bark = .6; } }),
    say(nome('thomas'), 'O Cavaleiro Fantasma. Foi você que levou o Kenny.', group),
    say('Carter Slade', 'Levei. Ele está aqui. Perguntem a ele.', cov),
    say(nome('mikhail'), 'Kenny! Você está bem?', group),
    say('Kenny', 'Para continuar vivo eu aceitei um contrato. Não tem volta.', ken, { t: 5 }),
    told('Kenny se torna cavaleiro de Mephisto, o demônio dos contratos.', shot(.4, 1.9, 2.4, 3.4, 1.2, -1.2, 46), { t: 5, on: vira }),
    say(nome('shinkai'), 'Que contrato é esse, coveiro?', group),
    told('O Contrato de San Venganza vale seis milhões de almas. Os nomes se mexem no papel.', paper, { t: 6, on: () => { mostra(true); g.audio.tone(140, 90, 3, .2, 'sawtooth', { a: .5, wet: .8 }); } }),
    say('Carter Slade', 'São cinco os Selos do Diabo, postos em pentagrama.', cov, { on: () => mostra(false) }),
    say('Carter Slade', 'Castelo Infinito, Fazenda Snape, Câmara de Jade, Saint Mundus e Fazenda Flamel.', wide, { t: 6 }),
    say(nome('thomas'), 'E o templo?', group, { t: 3.4 }),
    say('Carter Slade', 'Atrás das covas. Entrem por sua conta.', cov),
  ];
}
/** depois do cavaleiro: o grande símbolo, Azrael preso, Morpheus e a Mão do Destino */
function santuario(c) {
  const g = c.g, f = g.fx, A = g.arena, ids = g.setup.team;
  const spots = [V(-1.3, 0, 2.6), V(1.3, 0, 2.6), V(0, 0, 3.6)]; ids.forEach((id, i) => c.actor(id, spots[i] || spots[0].clone(), Math.PI));
  const azr = c.actor('azrael', V(0, 0, -6.4), 0); azr.fig.steel(false); azr.an.play(azraelClips.kneel);
  const cage = [0, 1, 2].map(k => ({ s: new HexShield(g.scene, { size: 1.05, ahead: 0, radius: .9 }), yaw: k * 2.094 })); for (const k of cage) k.s.raise();
  c.add({ update: dt => { for (const k of cage) k.s.update(dt, azr.pos, k.yaw); }, dispose: () => { for (const k of cage) k.s.dispose(); A.revelar?.(false); } });
  let morph = null, mao = null, book = null;
  c.add({ update: dt => { mao?.update(dt); book?.update(dt); }, dispose: () => { mao?.dispose(); book?.dispose(); } });
  const az = shot(1.4, 1.5, -3.4, -.1, .9, -6.4, 40), group = shot(-1.6, 1.8, -1.0, .2, 1.1, 3, 46), wide = shot(5.4, 4.2, 6.2, 0, .8, -2, 56), morf = shot(.4, 1.6, 3.4, 2.6, 1.4, 6.4, 42), hand = shot(2.6, 2.0, 1.6, 0, 1.6, -2.4, 50);
  return [
    told('O Cavaleiro cai, e o templo treme. Um grande símbolo surge no chão.', wide, { t: 5.4, on: () => { A.revelar(true); g.shake(.5); g.audio.boom(1); g.audio.bell(); } }),
    told('No fundo da sala, diante do rei de bronze, Azrael está preso.', az, { t: 4.6 }),
    say('Azrael', 'Não toquem em nada. Este lugar ainda não terminou com vocês.', az),
    say(nome('mikhail'), 'Quem prendeu você aqui?', group, { t: 3.6 }),
    told('Passos na porta arrombada: Morpheus reaparece.', morf, { on: () => { morph = c.actor('morpheus', V(2.6, 0, 7.6), Math.PI); g.audio.vanish(); f.puff(morph.pos.clone().setY(1), '#1a1a22', 10, 1.2, 1.4, .6); }, run: (cc, dt) => { if (morph.pos.z > 5.4) { morph.vel.set(0, 0, -1.3); morph.pos.z -= 1.3 * dt; } else morph.vel.set(0, 0, 0); } }),
    say('Morpheus', 'Cheguei tarde para a briga, pelo visto. Ainda dá tempo para o resto.', morf, { on: () => { morph.vel.set(0, 0, 0); } }),
    told('No centro do símbolo, a Mão do Destino desperta: uma esfera azul que suga pedras, espadas e amuletos.', hand, { t: 5.6, on: () => { mao = new MaoDoDestino(g.scene, { at: V(0, 1.7, -2.4), size: .9 }); g.audio.tone(60, 200, 5, .3, 'sawtooth', { a: 1.5, wet: .8 }); }, run: () => g.shake(.03) }),
    told('O livro esmeralda de Thomas, o mesmo que foi de Salazar, se abre sozinho.', shot(.6, 1.7, -.3, 1.5, 1.35, -2.2, 42), { t: 5, on: () => { book = livro(); g.scene.add(book.group); book.group.position.set(1.5, 1.25, -2.2); book.group.rotation.y = -.45; book.group.scale.setScalar(1.25); book.absorver(g.scene); } }),
    say(nome('thomas'), 'Eu não mandei ele abrir.', group, { t: 3.6 }),
    told('A esfera encolhe até caber na palma de uma mão.', shot(1.1, 1.9, -1.0, 0, 1.7, -2.4, 36), { t: 4.4 }),
  ];
}
/** o interlúdio de Mikhail na floresta de Gunnyrld */
function gunnyrld(c) {
  const g = c.g, f = g.fx, P = g.player;
  if (P.id !== 'mikhail') P.pos.set(0, 0, 30);
  const mik = c.actor('mikhail', V(-.2, 0, -4.6), Math.PI), mine = P.id === 'mikhail'; let tro = null; const k = katana(), saya = k.bainha; k.embainhar(true);
  g.scene.add(saya.group); saya.group.visible = false; c.add({ update: dt => { if (!mine) P.fig.group.visible = false; saya.update(dt); if (saya.group.visible && tro) { saya.group.position.set(tro.pos.x - .1, 1.2, tro.pos.z + .62); saya.group.rotation.set(0, 0, Math.PI / 2); } }, dispose: () => { P.fig.group.visible = true; k.dispose(); saya.dispose(); } });
  const a = shot(1.9, 1.6, -2.4, -.2, 1.3, -5.6, 44), tombs = shot(0, 2.2, -2.6, 0, .9, -8.6, 46), br = shot(-.9, 1.6, -4.2, .1, 1.45, -7, 40), mk = shot(.8, 1.6, -6.0, -.3, 1.4, -4.4, 40), sword = shot(.8, 1.75, -3.6, -.05, 1.45, -6.6, 40);
  return [
    told('Na floresta de Gunnyrld, Mikhail encontra dois túmulos lado a lado: Nicolas Flamel e Trent M. Fernandez.', tombs, { t: 6 }),
    say('Mikhail', 'Um cemitério em pentagrama. Uma cópia do verdadeiro.', a),
    told('Sob uma luz branca e fria, o Trovão Branco aparece.', br, { on: () => { tro = c.actor('trovao', V(.1, 0, -7), 0); const p = tro.pos.clone(); f.bolt(p.clone().setY(14), p.clone().setY(.1), '#ffffff', .25, .5, 1.2); g.audio.zap(1.2); g.audio.boom(1); g.impact(.6, '#ffffff', p.setY(1.4)); g.shake(.5); lights.flash(p, '#e8f4ff', 22, .7, 2); } }),
    say('Trovão Branco', 'Fique com esta espada.', sword, { on: () => { saya.group.visible = true; g.audio.bell(); } }),
    say('Trovão Branco', 'Mate o coveiro e pegue o contrato verdadeiro.', br, { t: 5 }),
    say('Mikhail', 'O contrato que eu vi não é o verdadeiro?', mk),
    told('A espada branca espera entre os dois túmulos.', sword, { t: 4.6 }),
  ];
}
const FLORESTA = () => passagem('florestaGunnyrld', gunnyrld, null, { card: { title: 'San Venganza', line: 'A Mão do Destino ativa o ritual.', rank: 1 } });
const SANTUARIO = () => passagem('temploEnigmas', santuario, FLORESTA());

// ================================================================================================================ as ondas
/** entram pela beira, andando; três de cada vez */
export class Ondas {
  constructor(g, leg) { this.g = g; this.leg = leg; this.O = leg.ondas; this.wave = leg.wave || 0; this.label = this.O.label; this.k = 0; this.text = ''; this.state = 'held'; this.built = false; this.et = 0; this.done = {}; this.door = 0; }
  get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; } get staged() { return this.g.over === 'exit'; }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor, C = lead.C;
    if (!lead.pool) {
      lead.pool = [lead]; for (const [id, n] of Object.entries(this.O.pool)) for (let i = lead.pool.filter(B => B.id === id).length; i < n; i++) { const f = g.figs[id]; lead.pool.push(new Boss(g, VENGANZA[id].figure ? VENGANZA[id].figure() : new f.constructor(f.D), id)); }
    }
    this.sq = new Squad(g, lead.pool.length, { down: B => this.down(B) }, lead.pool);
    for (const B of this.sq.all) Object.assign(B, this.O.swing);
    this.total = this.O.waves.reduce((a, w) => a + w.length, 0); this.killed = this.O.waves.slice(0, this.wave).reduce((a, w) => a + w.length, 0); this.queue = [...this.O.waves[this.wave]]; this.gap = this.wave ? 1 : 1.6; this.rest = 0;
    this.wolf = this.O.wolf ? fubuki(g, -3.4, 5.4, Math.PI) : null;
    g.cine = false; g.hud.cine(false); g.hud.dark(false); curar(g.player, .8); if (!this.wave) { g.hud.phaseCard(...C.phases[0]); this.said = 0; } this.tell();
  }
  tell() { this.k = this.killed / this.total; this.text = `Onda ${this.wave + 1} de ${this.O.waves.length}`; }
  name() { const B = this.g.boss, e = document.querySelector('#bn'); if (e && e.textContent !== B.C.name) e.textContent = B.C.name; }
  spawn() {
    const g = this.g, kind = this.queue[0], B = this.sq.all.find(q => q.id === kind && q.out && !q.loose); if (!B) return; const [fx_, fz, tx, tz] = this.O.doors[this.door++ % this.O.doors.length], from = V(fx_, 0, fz), to = V(tx, 0, tz);
    B.enlist(this.sq, from, olhar(from, to)); B.fig.u.uDissolve.value = 0; B.goal = to; B.st = 'enter'; B.t = 0; this.queue.shift(); g.fx.puff(from.clone().setY(.5), this.O.dust, 8, 1.2, 1.4, .4); g.audio.tone(110, 70, .7, .12, 'sawtooth', { a: .05, wet: .7 });
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; S.step(dt); this.name(); for (const B of S.live) g.arena.clampIn?.(B.pos, .6); if (g.over || g.cine) return;
    this.said += dt; if (!this.wave && this.said > 1.2 && this.said < 1.2 + dt * 2) g.hud.call(this.O.line, '#d9cfc4', 1);
    S.drill(dt, this.O.moves);
    if (this.queue.length && S.live.length < 3 && (this.gap -= dt) < 0) { this.gap = 1.3; this.spawn(); }
    if (!this.queue.length && !S.live.length && S.all.every(B => B.dead || B.out)) { if (this.wave === this.O.waves.length - 1) { if ((this.rest += dt) > 1) this.clear(); } else if ((this.rest += dt) > 1.6) this.nextWave(); }
  }
  nextWave() {
    const g = this.g; this.wave++; this.rest = 0; this.gap = 1.4; this.queue = [...this.O.waves[this.wave]]; curar(g.player, Math.min(1, g.player.hp / g.player.maxHp + .2));
    g.mark = { ...this.leg, wave: this.wave, bout: g.bout, retry: `Tentar de novo a partir da onda ${this.wave + 1}` }; g.hud.phaseCard(`Onda ${this.wave + 1} de ${this.O.waves.length}`, this.O.label); g.audio.sting('phase'); this.tell();
  }
  down(B) { this.killed++; this.gap = Math.max(this.gap, .8); this.tell(); this.g.fx.puff(B.pos.clone().setY(1), this.O.dust, 10, 1.2, 2, .8); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  clear() { const g = this.g; if (g.over) return; this.k = 1; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.sting('win'); g.hud.cine(true); }
  frame(dt) { const g = this.g; this.et += dt; this.once('say', .7, () => g.hud.talk(this.O.after[0], this.O.after[1])); this.once('dark', 3.8, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 4.6; }
  cam() { const P = this.g.player, d = yawDir(P.yaw); return { pos: P.pos.clone().addScaledVector(d, 3.6).setY(1.8), look: P.pos.clone().setY(1.2), fov: 46, kp: 2 }; }
  next() { return this.O.next(); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); this.wolf?.update(dt); }
  dispose() { this.g.hud.talk(); this.wolf?.dispose(); this.wolf = null; if (!this.built) return; this.sq.dispose(); this.built = false; this.g.hud.cine(false); this.g.hud.dark(false); this.g.cine = false; }
}

// ---- os mortos da cidade ----
const MORTO_ATTACKS = {
  rake: { hits: [{ t: .74, kind: 'p', dmg: 6, hand: 'R', s: arc(2.5, 70) }, { t: 1.28, kind: 'p', dmg: 9, hand: 'L', s: arc(2.5, 70), fin: 1, heavy: 1 }], moves: [[.40, .74, 1.5, 6], [.95, 1.28, 1.5, 6]], range: [0, 9], w: [1] },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 11, s: { type: 'circle', r: 2.0 }, heavy: 1 }], moves: [[.66, 1.10, .8, 12]], range: [0, 12], w: [1] },
};
const MORTO_CLIPS = { ...bossClips, ...clawClips, yield: bossClips.die, intro: clip(L2A_POSES.dead, [K(0, {}), K(1.2, {})]) };
const MAOS = {
  handPos(x, o = V()) { return this.rig.world(x.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(x) { const g = this.g, f = g.fx; if (x.s?.type === 'circle') { const q = this.pos.clone().addScaledVector(yawDir(this.yaw), .3); f.dustRing(q, x.s.r); f.puff(q, '#9a9284', 6, 1, 3, .4); g.audio.boom(.4); g.shake(.2); return; } g.audio.swing(x.heavy ? 1 : 0); f.arc(this.pal, this.pos.clone().setY(1.2), this.yaw, x.hand === 'L' ? .5 : -.5, 1.7, .14, x.hand === 'L' ? -1 : 1); },
};
const MORTOS = () => ({ boss: 'vg_morto', arena: 'sanVenganza', task: Ondas, retry: 'Tentar de novo a partir dos mortos', ondas: {
  label: 'San Venganza', line: 'Os mortos da cidade saem de trás do muro', after: [nome('shinkai'), 'O portão está livre. O cemitério fica do outro lado.'], swing: MAOS, dust: '#4a4436', wolf: 1,
  pool: { vg_morto: 2, vg_mortoa: 2, vg_mortob: 2 },
  waves: [['vg_morto', 'vg_mortoa', 'vg_mortob'], ['vg_mortoa', 'vg_morto', 'vg_mortob', 'vg_morto'], ['vg_mortob', 'vg_mortoa', 'vg_morto', 'vg_mortob', 'vg_mortoa']],
  moves: [{ id: 'rake', from: 2.5, w: 3 }, { id: 'pounce', from: 4.6, w: 1 }],
  doors: [[-1.4, -14, -1.4, -9], [1.4, -14, 1.4, -9], [-12, -6, -7, -4], [12, -6, 7, -4], [-11, 6, -7, 4], [11, 6, 7, 4]],
  next: () => passagem('cemiterioVenganza', cemiterio, PECAS()),
} });
const ESTRADA = () => passagem('estradaLadrilhos', estrada, MORTOS());

// ---- as peças do tabuleiro ----
const PECA_ATTACKS = {
  slam: { hits: [red(1.2, 12, 2.1)], moves: [[.45, 1.15, .9, 9]], range: [0, 9], w: [1] },
  charge: { hits: [h(.98, 11, { ...fin, s: arc(2.4, 55) })], moves: [[.84, 1.3, 1.0, 16]], range: [0, 12], w: [1] },
};
const PEDRA = {
  ...BODY,
  swingFx(x) { const g = this.g, f = g.fx; if (x.s?.type === 'circle') { const q = this.pos.clone(); f.dustRing(q, x.s.r); f.chunks(q, 14, 8, '#c4bdae'); f.crack(q, x.s.r, 3); g.audio.boom(.7); g.shake(.3); return; } g.audio.swing(1); g.audio.punch(); f.speedLines(this.rig.world('chest'), yawDir(this.yaw).negate(), '#c4bdae', 10); f.dustRing(this.pos, 1.6); },
  sweep() { },
};
const PECAS = () => ({ boss: 'vg_peao', arena: 'temploEnigmas', task: Ondas, retry: 'Tentar de novo a partir do templo', ondas: {
  label: 'O templo dos enigmas', line: 'As peças brancas do tabuleiro se movem', after: [nome('thomas'), 'Falta uma peça. A que está pegando fogo.'], swing: {}, dust: '#a9a294',
  pool: { vg_peao: 3, vg_torre: 1, vg_cavalo: 2 },
  waves: [['vg_peao', 'vg_peao', 'vg_peao'], ['vg_peao', 'vg_cavalo', 'vg_peao', 'vg_cavalo'], ['vg_torre', 'vg_peao', 'vg_cavalo', 'vg_peao', 'vg_peao']],
  moves: [{ id: 'slam', from: 3.4, w: 3, who: 'vg_peao' }, { id: 'slam', from: 3.4, w: 3, who: 'vg_torre' }, { id: 'slam', from: 3.2, w: 1, who: 'vg_cavalo' }, { id: 'charge', from: 6, w: 3, who: 'vg_cavalo' }],
  doors: [[-5.5, -7.7, -5.5, -4.4], [5.5, -7.7, 5.5, -4.4], [-1.1, -7.7, -1.1, -4.4], [3.3, -7.7, 3.3, -4.4], [-7.7, -3.3, -4.4, -3.3], [7.7, -3.3, 4.4, -3.3]],
  next: () => XADREZ(),
} });

// ================================================================================================================ o cavaleiro
/** de perto ele golpeia da própria casa, sem sair dela */
const parado = a => ({ ...a, moves: [], blink: undefined, range: [0, 3.9] });
const CAVALEIRO = {
  strings: { ...parado(HOODED_ATTACKS.strings), w: [3, 3] },
  fang: { ...parado(HOODED_ATTACKS.fang), w: [1.2, 2] },
  /* esperar: quando o herói está longe, ele só olha */
  lunge: { hits: [], range: [0, 99], w: [0, 0] },
  torre: { hits: [], range: [0, 99], w: [0, 0] }, bispo: { hits: [], range: [0, 99], w: [0, 0] }, cavalo: { hits: [], range: [0, 99], w: [0, 0] },
};
const L_ = n => clip(NS, [K(0, {}), K(n, {})]);
const CAV_CLIPS = { ...bossClips, ...nightClips, yield: bossClips.die, lunge: L_(.5), torre: L_(4), bispo: L_(4), cavalo: L_(4) };
const FIXO = {
  /** só as casas o movem: nada de empurrão, arremesso ou salto para longe */
  react() { return false; },
  slip() { },
};
/** os caminhos: dão as casas por onde passa (a última é onde para), ou nada se não houver */
const dentro = (c, f) => c >= 0 && c < 8 && f >= 0 && f < 8;
const reta = (c, f, dc, df, n) => { const out = []; for (let i = 1; i <= n; i++) { if (!dentro(c + dc * i, f + df * i)) break; out.push([c + dc * i, f + df * i]); } return out; };
const PECA = {
  torre: (c, f, tc, tf) => { const dc = tc - c, df = tf - f, x = Math.abs(dc) >= Math.abs(df); return reta(c, f, x ? Math.sign(dc) || 1 : 0, x ? 0 : Math.sign(df) || 1, Math.abs(x ? dc : df) + 1); },
  bispo: (c, f, tc, tf) => { const dc = Math.sign(tc - c) || pick([-1, 1]), df = Math.sign(tf - f) || pick([-1, 1]), n = Math.max(2, Math.min(Math.abs(tc - c), Math.abs(tf - f)) + 1); let out = reta(c, f, dc, df, n); if (!out.length) out = reta(c, f, -dc, -df, n); return out; },
  cavalo: (c, f, tc, tf) => { const all = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, b]) => [c + a, f + b]).filter(q => dentro(...q)); return [all.reduce((a, b) => Math.hypot(b[0] - tc, b[1] - tf) < Math.hypot(a[0] - tc, a[1] - tf) ? b : a)]; },
};
export class Xadrez {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.leg = leg; this.idle = true; this.t = 0; this.done = {}; this.in_ = !leg?.at; this.end = null; this.at_ = [3, 1]; this.move = null; this.next_ = 1.6; this.n = 0; this.fires = []; this.short = g.walked.has('vg_cav') || !!leg?.at; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get solo() { return this.in_ || !!this.end; }
  get hush() { return true; }
  hit() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = 1; this.fx_ = dressL2a('chamas', this.B.fig, g.scene);
    this.geo = new THREE.PlaneGeometry(2.14, 2.14).rotateX(-Math.PI / 2);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec2 v;varying vec3 w;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float a=n(w.xz*2.4+vec2(t*1.3,-t*2.1))*.6+n(w.xz*6.-t*3.)*.4;vec2 e=abs(v-.5)*2.;float edge=smoothstep(1.,.75,max(e.x,e.y));float f=smoothstep(.35,.85,a+.15)*edge;gl_FragColor=vec4(mix(vec3(.6,.08,.0),vec3(1.,.62,.15),f)*(f*1.15+.3*edge),k);}` });
  }
  casa_(c, f) { const q = casa(c, f); return V(q.x, 0, q.z); }
  /** a casa acende, pega fogo e apaga: quem está nela quando o fogo sobe se queima */
  queima(c, f, delay, live) {
    const g = this.g, q = this.casa_(c, f), m = new THREE.Mesh(this.geo, this.mat.clone()); m.position.copy(q).setY(.04); m.renderOrder = 3; g.scene.add(m); this.fires.push(m); let e = 0;
    zona(g, { delay, live, dmg: 13, inside: P => Math.abs(P.pos.x - q.x) < 1.1 && Math.abs(P.pos.z - q.z) < 1.1,
      tick: (dt, t) => { const u = m.material.uniforms; u.t.value = g.time; u.k.value = t < delay ? .15 + .55 * (t / delay) ** 2 : clamp((delay + live - t) / .25); if ((e -= dt) <= 0) { e = t < delay ? .16 : .1; chama(g.fx, q.clone().add(V(rand(-.8, .8), .05, rand(-.8, .8))), .3, t < delay ? 1 : 5); } },
      burst: () => { chama(g.fx, q.clone().setY(.1), 1, 20); lights.flash(q.clone().setY(1), FOGO, 7, .3, 1.2); g.audio.noise(.35, .2, 500, 1600, { Q: 1, a: .05 }); },
      end: () => { m.removeFromParent(); m.material.dispose(); const i = this.fires.indexOf(m); if (i >= 0) this.fires.splice(i, 1); } });
  }
  lance(kind) {
    const g = this.g, B = this.B, P = g.player.pos, t = casaDe(clamp(P.x, -8.7, 8.7), clamp(P.z, -8.7, 8.7)) || casa(3, 6), [c, f] = this.at_;
    let path = PECA[kind](c, f, t.col, t.fil); if (!path.length) return false;
    const to = path[path.length - 1], a = this.casa_(c, f), b = this.casa_(...to), wait = .75, step = kind === 'cavalo' ? 0 : .11, dur = kind === 'cavalo' ? .75 : .1 * path.length + .12, fica = B.phase ? 2.0 : .45;
    if (kind === 'cavalo') { const [x, y] = to; this.queima(x, y, wait + dur - .1, fica); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(x + dx, y + dz)) this.queima(x + dx, y + dz, wait + dur - .05, fica); }
    else path.forEach(([x, y], i) => this.queima(x, y, wait - .1 + i * step, fica));
    this.move = { kind, a, b, to, t: 0, wait, dur, hop: kind === 'cavalo' }; B.queue = []; B.start(kind); B.yaw = olhar(a, b); g.audio.tone(kind === 'torre' ? 90 : kind === 'bispo' ? 130 : 180, 60, .9, .22, 'sawtooth', { a: .2, wet: .6 }); return true;
  }
  anda(dt) {
    const g = this.g, B = this.B, M = this.move; M.t += dt; const u = clamp((M.t - M.wait) / M.dur);
    if (B.st !== 'attack' || B.aid !== M.kind) { if (M.t < M.wait) { this.move = null; return; } }
    // a guarda quebrada ou a mudança de fase interrompem o lance onde ele estiver
    if (['phase', 'broken', 'exec', 'execDown', 'kneel', 'yield', 'dying'].includes(B.st)) { const q = casaDe(B.pos.x, B.pos.z); this.at_ = q ? [q.col, q.fil] : M.to; this.move = null; B.airY = 0; return; }
    B.vel.set(0, 0, 0); B.pos.lerpVectors(M.a, M.b, u * u * (3 - 2 * u)); B.airY = M.hop ? Math.sin(u * Math.PI) * 2.6 : 0; if (u > 0 && u < 1) { if (Math.random() < dt * 60) chama(g.fx, B.pos.clone().setY(.2), .4, 2); if (Math.random() < .2) B.fig.ghost(FOGO, .25); }
    if (u >= 1) { this.at_ = M.to; this.move = null; g.fx.dustRing(B.pos, 2); g.audio.land(1); g.shake(M.hop ? .5 : .25); B.recover(0); B.wait = .25; }
  }
  step(dt) {
    const g = this.g, B = this.B; if (!this.built) this.build(); this.t += dt; if (this.end) return this.fim(dt);
    if (this.in_) return this.enter(dt); if (g.over) return;
    if (this.move) return this.anda(dt);
    // fora do movimento ele está sempre no centro de uma casa
    const q = this.casa_(...this.at_); B.pos.x = q.x; B.pos.z = q.z; B.vel.set(0, 0, 0); B.airY = 0;
    if (B.st !== 'idle') return; B.yaw = turnTo(B.yaw, B.toPlayer(), 6 * dt);
    const longe = B.dist() > 3.6; if ((this.next_ -= dt * (longe ? 1.6 : 1)) > 0 || B.t < .3) return;
    const ordem = B.phase ? ['torre', 'cavalo', 'bispo', 'bispo', 'cavalo', 'torre'] : ['torre', 'torre', 'cavalo'];
    const kind = ordem[this.n++ % ordem.length]; if (this.lance(kind)) this.next_ = B.phase ? (this.n % 2 ? .4 : 2.6) : 3.0;
  }
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, K_ = this.short ? .25 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(1.1, 0, 5.5); P.yaw = g.camYaw = Math.PI; const q = this.casa_(...this.at_); B.pos.copy(q); B.yaw = 0; B.seize('scene'); B.inv = true; B.gone = true; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('show', .8 * K_, () => { B.gone = false; B.set('intro', 'intro'); chama(g.fx, B.pos.clone().setY(.2), 1.2, 60); g.audio.roar(); g.shake(.4); lights.flash(B.pos.clone().setY(1.2), FOGO, 18, .8, 2); });
    this.once('a', 1.8 * K_, () => g.hud.talk('', 'O Cavaleiro das Chamas guarda o templo.'));
    this.once('go', 7.2 * K_, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; this.t = 0; g.walked.add('vg_cav'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.gone = false; B.set('idle'); B.an.stop(.3); B.wait = 1; curar(g.player, .85); g.audio.music(1); g.hud.phaseCard(...B.C.phases[B.phase]); g.input.flush(); }
  resume() { this.in_ = false; this.B.pos.copy(this.casa_(...this.at_)); }
  won() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.move = null; this.end = { t: 0 }; g.over = 'exit'; g.endT = 0; g.hud.cine(true); g.clearHazards(); g.audio.music(-1); g.audio.sting('win'); }
  fim(dt) { this.end.t += dt; if (this.end.t > 3.4) this.g.hud.dark(true); }
  frame() { return !!this.end && this.end.t > 4.2; }
  next() { return SANTUARIO(); }
  cam() {
    const g = this.g, B = this.B, t = this.t;
    if (this.end) return { pos: B.pos.clone().add(V(2.8, 1.8, 3.8)), look: B.pos.clone().setY(1), fov: 44, kp: 3 };
    return { pos: V(3.4 - t * .2, 2.6, B.pos.z + 7.4 - t * .25), look: V(B.pos.x * .7, 1.2, B.pos.z), fov: 48, kp: t < .1 ? 300 : 2.5 };
  }
  render(dt) { if (!this.built) return; this.fx_.list.forEach(x => { x.mesh && (x.mesh.visible = !this.B.gone); }); if (!this.B.gone) this.fx_.step(dt, this.g.cam); }
  dispose() { const g = this.g; if (!this.built) return; this.fx_?.dispose(); for (const m of this.fires) { m.removeFromParent(); m.material.dispose(); } this.fires = []; this.geo.dispose(); this.mat.dispose(); this.built = 0; this.move = null; this.B.gone = false; this.B.airY = 0; g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false; }
}
const XADREZ = () => ({ boss: 'vg_chamas', arena: 'temploEnigmas', task: Xadrez, retry: 'Tentar de novo a partir do Cavaleiro' });

// ================================================================================================================ as entradas
const morto = (fig, pose) => ({
  battle: 1, part: 1, cold: 1, spared: 1, name: 'Morto da cidade', fig, attacks: MORTO_ATTACKS, clips: MORTO_CLIPS, stance: L2A_POSES[pose], style: { freq: 1.0, stride: .26, lean: 10 }, tune: { phaseHp: [170], block: .2, beside: .7, parried: 40, postureDecay: 9, rate: [1], gap: [[.5, 1.0]], tell: .46, brokenFor: 1.2 }, opener: [[]], special: 'pounce', fallback: 'rake', rush: 'pounce', aura: [.2, .25, .1], warm: '#d8d0b8', eye: 1.6, vs: '#22241a', arena: 'sanVenganza',
  title: 'San Venganza', phases: [['Os mortos da cidade', 'San Venganza']], win: ['', ''], lose: ['San Venganza fica com vocês', ['As garras vêm duas vezes: apare a segunda para abrir o morto. O bote não se apara, saia debaixo.']],
});
const peca = (kind, name, hp, wide) => ({
  battle: 1, part: 1, cold: 1, spared: 1, name, art: kind, figure: criatura(() => new ChessPiece(kind, 'branca')), own: PEDRA, clips: corpo({ slam: 2.4, charge: 2.2 }), stance: DS, attacks: PECA_ATTACKS, style: { freq: 1.1, stride: .3, lean: 6 }, tune: { phaseHp: [hp], block: .2, beside: .7, parried: 40, postureDecay: 9, rate: [1], gap: [[.5, 1.0]], tell: .46, brokenFor: 1.2 }, girth: wide, opener: [[]], special: 'slam', fallback: 'slam', rush: kind === 'cavalo' ? 'charge' : 'slam', aura: [.1, .4, .6], warm: '#d8f0ff', eye: 1.3, vs: '#1c2a38', arena: 'temploEnigmas',
  title: 'O templo dos enigmas', phases: [['As peças se movem', 'O templo dos enigmas']], win: ['', ''], lose: ['Xeque', ['A pancada de cima não se apara: saia do lugar. A investida do cavalo pode ser aparada.']],
});
export const VENGANZA = {
  venganza: {
    ...creature({
      name: 'Guardião dos Rios', art: 'rio', figure: criatura(() => new RiverGuardian()), own: RIO_BODY, clips: corpo(RIO), attacks: RIO_ATTACKS, fallback: 'spout', special: 'slam', task: Rio, arena: 'travessiaRio', big: 1.6, girth: 1.9, eye: 5.5, wide: 2.2, vs: '#0c3048', warm: '#c8e8ff', aura: [.2, .5, .8], title: 'San Venganza',
      phases: [['Ele se ergue das águas', 'O Guardião dos Rios'], ['Uma bolha o cerca', 'Os arcos d’água']],
      lose: ['O rio leva vocês', ['Os braços e as flechas se aparam. A pancada de cima não: saia do círculo. Onde a água ferve, ele vai subir.', 'A bolha devolve golpes leves. Um golpe pesado a estoura.']],
    }), opener: [[], ['spout', 'slam']], tune: { phaseHp: [4200, 4400], hp: 0, gap: [[1.0, 1.5], [.7, 1.1]], rate: [1, 1.08], tell: .5, strikePosture: .8 },
    then: ['vg_morto', 'vg_mortoa', 'vg_mortob', 'vg_peao', 'vg_torre', 'vg_cavalo', 'vg_chamas', 'vg_cena', 'suna', 'carter', 'kenny', 'kennyfogo', 'azrael', 'morpheus', 'trovao', 'shinkai', 'thomas', 'mikhail'],
    legs: ['estradaLadrilhos', 'sanVenganza', 'cemiterioVenganza', 'temploEnigmas', 'florestaGunnyrld'],
  },
  /** quem segura o lugar do chefe enquanto uma passagem roda: não aparece */
  vg_cena: { battle: 1, part: 1, cold: 1, name: 'Carter Slade', fig: 'carter', attacks: {}, clips: bossClips, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena: 'cemiterioVenganza', title: 'San Venganza', vs: '#1a1424', phases: [['', '']], win: ['', ''], lose: ['', ['']] },
  vg_morto: morto('morto', 'dead'), vg_mortoa: morto('mortoa', 'dead2'), vg_mortob: morto('mortob', 'dead'),
  vg_peao: peca('peao', 'Peão', 210, .1), vg_torre: peca('torre', 'Torre', 620, .25), vg_cavalo: peca('cavalo', 'Cavalo', 380, .2),
  vg_chamas: {
    battle: 1, part: 1, cold: 1, spared: 1, name: 'Cavaleiro das Chamas', fig: 'chamas', blade: 1, own: FIXO, task: Xadrez, attacks: CAVALEIRO, clips: CAV_CLIPS, stance: NS, style: { freq: 1.1, stride: .34, lean: 6 }, tune: { phaseHp: [2800, 3000], gap: [[.9, 1.4], [.6, 1.1]], rate: [1, 1.1], tell: .46 }, opener: [[], []], special: 'fang', fallback: 'lunge', aura: [1.0, .35, .05], glow: .12, warm: '#ffc890', eye: 1.8, vs: '#3a1204', arena: 'temploEnigmas',
    title: 'O templo dos enigmas', phases: [['Ele só se move como peça', 'O Cavaleiro das Chamas'], ['Todas as casas são dele', 'As diagonais']], win: ['', ''], lose: ['Xeque-mate', ['Torre anda reto, cavalo salta em L: olhe as casas que acendem e saia delas. De perto a espada se apara.', 'Agora ele também corta na diagonal, e o fogo demora mais nas casas.']],
  },
};
