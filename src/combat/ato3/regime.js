// Ato III, capítulo 3.5, "A cidade do The One": o capítulo inteiro, jogado com Mikhail, sem arma. A entrada de BOSSES
// (bosses.js pega REGIME) e as tarefas que a ligam:
//   Chegada     em cena, na praça: a polícia confisca as espadas
//   (cela)      em cena, na cela do 7º subsolo: Parker, Thomas e Andrômeda
//   Biblioteca  a prisão de gelo: o bibliotecário fantasma e as cinco páginas, na ordem em que foram escritas
//   Furtiva     duas vezes: pelas ruas até os Yanannin, e na praça até as armas. Quem é visto perde o trecho; o selo de
//               vento faz barulho longe e tira os policiais do posto
//   (encontro, armas)  em cena
// Cada trecho é um Game.shift(): perder recomeça do trecho em que se perdeu.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, turnTo, wrap, yawDir } from '../../core/math.js';
import { Cena } from '../ato1/pecado.js'; import { Actor } from '../ato1/vale.js'; import { ease } from '../kansas.js'; import { TUNE, HEROES } from '../tuning.js';
import { Animator, clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { AT_EASE } from '../../anim/l1Poses.js'; import { bossClips, BS } from '../../anim/bossClips.js';
import { dressL3d } from '../../characters/l3/d.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { celEnv, LIT_ADD } from '../../render/cel.js'; import { plate } from '../../world/seals.js'; import { caixote, carroca } from '../../world/a3c5/rua.js';

const VENTO = '#b9f56a';
PAL.regime = { a: '#c8404a', b: '#2a0a10', hot: '#ffd8c8', style: 2 };

// ================================================================================================================ as etapas
const leg = (arena, task, o = {}) => ({ boss: 'regime', arena, task, ...o });
const CELA = () => leg('celaSetimo', Passagem, { script: cela, to: GELO(), last: 1 });
const GELO = () => leg('prisaoGelo', Biblioteca, { retry: 'Voltar à prisão de gelo' });
const RUAS = () => leg('ruaRestaurante', Furtiva, { where: 'ruas', retry: 'Tentar de novo pelas ruas' });
const ENCONTRO = () => leg('ruaRestaurante', Passagem, { script: encontro, to: PRACA(), last: 1 });
const PRACA = () => leg('city', Furtiva, { where: 'praca', retry: 'Tentar de novo pela praça' });
const ARMAS = () => leg('city', Passagem, { script: armas, last: 1 });

/** desarma a figura de vez: nem na mão, nem nas costas, nem na bainha. Devolve quem arma de novo */
const desarmar = fig => { const l = [...(fig.bm || []), ...(fig.sm || [])], was = l.map(m => m.visible); fig.steel(false); for (const m of l) m.visible = false; return () => { l.forEach((m, i) => { m.visible = was[i]; }); fig.steel(true); }; };
/** um dos três numa cena em que ainda está sem as armas */
function preso(c, id, x, z, yaw) { const a = c.put(id, x, z, yaw, { calm: 1 }); c.add({ dispose: desarmar(a.fig) }); return a; }

// ================================================================================================================ as cenas
const shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
const nome = id => HEROES[id].name;
/** o que se põe por cima de um modelo (o escudo da polícia, a transparência e os livros do fantasma) */
function vestir(c, id, fig) { const x = dressL3d(id, fig, c.g.scene); c.add({ update: dt => x.step(dt, c.g.cam), dispose: () => x.dispose() }); }
/** um dos policiais, parado na cena */
function guarda(c, id, x, z, yaw) { const a = c.put(id, x, z, yaw, { calm: 0 }); a.fig.steel(true); vestir(c, id, a.fig); return a; }

/** a praça: as espadas ficam com a polícia */
function confisco(c) {
  const N = Math.PI;
  c.put('mikhail', 0, -3.5, N); c.put('shinkai', -1.7, -3.0, N, { calm: 0 }); c.put('thomas', 1.7, -3.0, N, { calm: 0 });
  guarda(c, 'policiac', 0, -6.3, 0); guarda(c, 'policiab', -2.1, -6.1, .25); guarda(c, 'policia', 2.1, -6.1, -.25);
  return [
    told('Na praça, a estátua do grande mestre olha para todo mundo. A torre do sino marca a hora de todos.', shot(5.5, 2.4, 6.5, -1.5, 5.5, -26, 58), { dur: 5 }),
    say('Policial', 'Armas são proibidas. Entreguem as espadas.', shot(1.2, 1.75, -2.6, -.1, 1.55, -6.3, 42)),
    say(nome('shinkai'), 'E se a gente não quiser?', shot(-.3, 1.6, -5.4, -1.5, 1.45, -3.0, 40)),
    say('Policial', 'Então vão presos do mesmo jeito.', shot(.9, 1.7, -3.2, -.2, 1.6, -6.3, 36)),
    say(nome('mikhail'), 'Deixa. Tem gente demais na praça.', shot(1.0, 1.65, -5.6, 0, 1.55, -3.5, 36)),
    told('As espadas ficam com os homens de colete. O grupo é levado.', shot(-4.6, 3.0, 2.0, .3, 1.0, -5, 50)),
  ];
}
export class Chegada extends Cena {
  constructor(g, leg_) { super(g, leg_?.script ? leg_ : { script: confisco, to: CELA() }); }
}

/** a cela do 7º subsolo: os três presos pelos pés */
function cela(c) {
  const g = c.g, at = ['shinkai', 'mikhail', 'thomas'];
  at.forEach((id, i) => { const p = g.arena.grilhoes[i]; preso(c, id, p.x, p.z, 0); });
  c.put('andromeda', 3.9, -1.0, -.8, { calm: 1 }); const P = c.put('parker', -3.9, -.9, 1.0); vestir(c, 'parker', P.fig);
  return [
    told('Sétimo subsolo, cela de alta segurança. Correntes nos pés e uma lâmpada só.', shot(3.4, 2.6, 3.8, -.5, 1.0, -3, 56), { dur: 5 }),
    told('Na prisão há um menino de uns sete anos: Parker.', shot(-1.8, 1.4, .9, -3.9, 1.0, -.9, 46)),
    say(nome('thomas'), 'Quando isso acabar, quero treinar. Quero saber da minha família. E tirar essa droga do sangue.', shot(1.0, 1.6, -.4, 2.2, 1.45, -2.6, 40)),
    say('Andrômeda', 'Eu quero abrir uma cafeteria.', shot(1.9, 1.6, .8, 3.9, 1.45, -1.0, 40)),
    say(nome('shinkai'), 'Uma cafeteria. Daqui de dentro.', shot(-.6, 1.6, -.4, -2.2, 1.45, -2.6, 40)),
    say(nome('mikhail'), 'Primeiro a gente sai.', shot(.7, 1.6, -.8, 0, 1.5, -3.1, 36)),
    told('Do sétimo subsolo, o caminho passa por uma prisão de gelo.', shot(-3.6, 2.6, 3.6, .5, 1.4, -5, 56), { on: () => { g.arena.porta(true); g.audio.boom?.(.5); } }),
  ];
}
/** os Yanannin, no fim da rua */
function encontro(c) {
  const g = c.g;
  preso(c, 'mikhail', .3, -12.2, Math.PI); c.put('gadreelaliado', 1.7, -11.6, Math.PI - .3, { calm: 0 });
  c.put('yanannin', -.6, -14.6, .1); c.put('yananninb', .9, -14.9, -.2);
  c.add(brilho(g, 0, -14.6, 2.4));
  return [
    told('No fim da rua, o chamado é respondido. Os Yanannin, o povo pequeno que vive escondido, aparecem com as lanternas.', shot(-2.6, 1.9, -12.0, .3, .8, -15, 46), { dur: 5.5 }),
    say('Gadreel', 'Achamos.', shot(-.4, 1.6, -13.8, 1.6, 1.5, -11.6, 40)),
    say('Gadreel', 'Agora as espadas. A polícia deixou tudo na praça.', shot(-.6, 1.7, -14.0, 1.2, 1.5, -11.7, 42)),
    say(nome('mikhail'), 'Então vamos buscar.', shot(1.2, 1.6, -13.8, .3, 1.5, -12.2, 36)),
  ];
}
/** as armas de volta, e o selo no chão */
function armas(c) {
  const g = c.g, N = Math.PI, at = V(0, 0, -11.2);
  c.put('mikhail', 0, -10.2, 0, { calm: 0 }); c.put('shinkai', -1.8, -9.6, .2, { calm: 0 }); c.put('thomas', 1.8, -9.6, -.2, { calm: 0 }); g.player.fig.steel(true);
  c.add(peca(g, caixote(0, -12.2, 1.1, .2)));
  const selo = plate(2, 3.2); selo.rotation.x = -Math.PI / 2; selo.position.set(0, .06, -7.6); selo.visible = false; g.scene.add(selo);
  let t = -1; c.add({ update: dt => { if (t < 0) return; t += dt; selo.k.value = clamp(t / 1.2); selo.draw.value = clamp(t / 1.4); }, dispose: () => { selo.removeFromParent(); selo.geometry.dispose(); selo.material.dispose(); } });
  return [
    told('As armas confiscadas voltam para as mãos de quem é dono delas.', shot(3.6, 2.0, -5.2, -.2, 1.2, -10.4, 46), { on: () => { g.audio.bell(); lights.flash(at.clone().setY(1.2), '#ffe2a8', 8, .8, 1); }, dur: 4.5 }),
    say(nome('thomas'), 'Senti falta dela.', shot(.3, 1.65, -7.0, 1.8, 1.4, -9.6, 40)),
    told('No chão da praça, um selo se acende.', shot(2.6, 3.0, -3.4, 0, .1, -7.8, 46), { on: () => { selo.visible = true; t = 0; g.audio.tone(180, 620, 1.6, .16, 'sine', { a: .4, wet: .9 }); }, dur: 4 }),
    say(nome('mikhail'), 'Todo mundo junto.', shot(.8, 1.7, -7.6, 0, 1.5, -10.2, 36)),
  ];
}
export class Passagem extends Cena {
  card() { return { title: 'As armas de volta', line: 'O grupo saiu da prisão, atravessou a cidade sem ser visto e recuperou as espadas na praça do The One.', rank: 1 }; }
  dispose() { super.dispose(); this.g.player.fig.steel(true); }
}

// ================================================================================================================ peças
/** peças de cenário postas pela tarefa (as mesmas da rua do restaurante), numa malha só */
function peca(g, list) {
  const geo = mergeGeometries(list), m = new THREE.Mesh(geo, celEnv()); m.layers.enable(1); g.scene.add(m); g.shadows.dirty = true;
  return { mesh: m, dispose: () => { m.removeFromParent(); geo.dispose(); m.material.dispose(); g.shadows.dirty = true; } };
}
/** uma claridade no chão: é luz, não superfície */
function brilho(g, x, z, r, cor = '#4a3416') {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2).translate(x, .03, z), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { c: { value: new THREE.Color(cor) } },
    vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;void main(){float r=length(v)*2.;gl_FragColor=vec4(c*pow(max(1.-r,0.),1.2),1.);}' }));
  m.renderOrder = 2; g.scene.add(m); return { dispose: () => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
/** a câmera de quem anda: atrás do ombro e um pouco alta, o direcional da direita a gira */
function behind(g, T, dist, high) {
  const P = g.player, I = g.input; T.yaw ??= Math.PI; if (Math.hypot(I.look.x, I.look.y) > .05) { T.yaw -= I.look.x * 2.8 * g.rdt; T.tilt = clamp((T.tilt || 0) + I.look.y * 1.8 * g.rdt, -.4, .6); }
  else if (Math.hypot(P.vel.x, P.vel.z) > 1) { const d = wrap(Math.atan2(P.vel.x, P.vel.z) - T.yaw); if (Math.abs(d) < 2.1) T.yaw += d * (1 - Math.exp(-.9 * g.rdt)); }
  g.camYaw = T.yaw; const f = yawDir(T.yaw), pos = P.pos.clone().addScaledVector(f, -dist).setY(high + (T.tilt || 0) * 3);
  return { pos, look: P.pos.clone().addScaledVector(f, 3).setY(1.1 - (T.tilt || 0) * 3), fov: 56, kp: 8 };
}
/** o que todo trecho a pé tem em comum: o chefe fora, o herói sem arma e em passo calmo */
class Walk {
  constructor(g, leg_) { this.g = g; this.leg = leg_; this.B = g.boss; this.solo = this.alone = this.unarmed = this.staged = true; this.battle = false; this.t = 0; this.done = {}; this.built = false; this.things = []; this.talk = 0; }
  get entering() { return false; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  open(at, yaw) { const g = this.g, P = g.player; this.built = true; P.pos.copy(at); P.yaw = g.camYaw = this.yaw = yaw; this.arm = desarmar(P.fig); this.calm = ease(P); g.lock = false; g.cine = false; g.hud.cine(false); g.hud.dark(false); g.audio.music(-1); g.input.flush(); const c = behind(g, this, this.dist || 4.6, this.high || 2.4); g.camPos.copy(c.pos); g.camLook.copy(c.look); }
  say(who, line, time = 4) { this.g.hud.talk(who, line); this.talk = time; }
  base(dt) { const g = this.g, B = this.B; B.gone = B.inv = true; if (B.st !== 'scene') B.seize('scene'); B.pos.set(0, 0, -40); g.lock = false; this.t += dt; if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk(); }
  close() { const g = this.g; if (g.over) return; this.end = { t: 0 }; g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); g.player.vel.set(0, 0, 0); g.hud.talk(); g.hud.clue(); this.prompt = null; }
  frame(dt) { this.end.t += dt; if (this.end.t > .6) this.g.hud.dark(true); return this.end.t > 1.5; }
  won() { } hit() { }
  dispose() { const g = this.g; if (this.built) { this.calm?.(); this.arm?.(); } for (const o of this.things) o.dispose(); this.things = []; this.built = false; g.hud.talk(); g.hud.clue(); g.hud.dark(false); g.hud.cine(false); g.cine = false; this.B.gone = false; }
}

// ================================================================================================================ a prisão de gelo
/** as cinco páginas, na ordem em que foram escritas: o frio avança de uma para a outra. spot: qual das cinco no chão */
const PAGES = [
  { spot: 3, text: '“Trouxeram-me para cá com os livros que eu devia queimar. A tinta ainda corre bem. Vou copiar o que puder.”' },
  { spot: 0, text: '“O frio chegou ao tinteiro. Aqueço-o entre as mãos antes de cada linha. As estantes ainda abrem.”' },
  { spot: 4, text: '“As estantes congelaram fechadas. Não há mais o que copiar: agora escrevo o que lembro.”' },
  { spot: 1, text: '“Já não sinto os dedos. Escrevo sem ver a pena, de costas para a parede que tem o selo.”' },
  { spot: 2, text: '“Hoje atravessei uma estante sem abrir a porta. Não tive frio. Deixo a pena aqui.”' },
];
const BOOK = { name: 'O livro no atril', text: 'Cinco folhas foram arrancadas. Na margem, com a mesma letra: “Cada uma no seu dia, e a luz faz o resto.”' };
export class Biblioteca extends Walk {
  constructor(g, leg_) { super(g, leg_); this.got = 0; this.on = null; this.k = 0; this.label = 'Páginas'; this.state = 'quiet'; this.short = !!g.walked.has('regime_gelo'); }
  get text() { return `${this.got} de 5`; }
  get keys() { return [['light', 'Ler'], ['heavy', 'Levar a página'], ['pause', 'Pausa']]; }
  build() {
    const g = this.g; this.open(V(0, 0, 4), Math.PI); g.arena.luz(0, true); g.walked.add('regime_gelo');
    this.ghost = new Actor(g, 'bibliotecario', V(-2.6, 0, -9.4), .25); const x = dressL3d('bibliotecario', this.ghost.fig, g.scene); this.things.push({ dispose: () => { x.dispose(); this.ghost.dispose(); } }); this.fx = x;
    g.hud.phaseCard('A prisão de gelo', 'A biblioteca do fantasma');
  }
  get pageAt() { return PAGES.map(p => this.g.arena.paginas[p.spot]); }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player; this.base(dt); if (g.over) return;
    if (!this.short) { this.once('a', 1, () => this.say('Bibliotecário', 'Cinco páginas. Escrevi uma de cada vez, enquanto o frio avançava.', 5)); this.once('b', 6.4, () => this.say('Bibliotecário', 'Tragam na ordem em que as escrevi, e a porta se abre.', 5)); } else this.once('a', .6, () => this.say('Bibliotecário', 'Na ordem em que as escrevi.', 3));
    this.ghost.face(P.pos, dt, 2);
    const open = this.got === 5, d = p => Math.hypot(p.x - P.pos.x, p.z - P.pos.z);
    this.near = null; if (!open) { this.pageAt.forEach((p, i) => { if (!this.taken?.has(i) && d(p) < 1.7) this.near = i; }); if (this.near === null && d(g.arena.livro) < 2) this.near = 'book'; }
    if (this.on !== null) { const at = this.on === 'book' ? g.arena.livro : this.pageAt[this.on]; if (d(at) > 2.8) this.shut(); }
    this.prompt = open ? null : this.on === 'book' ? 'light|Fechar' : this.on !== null ? 'heavy|Levar a página' : this.near === 'book' ? 'light|Ler o livro' : this.near !== null ? 'light|Ler a página' : null;
    if (open && P.pos.z < -11 && Math.abs(P.pos.x) < 2.8) this.close();
  }
  examine() {
    const g = this.g; if (g.cine || g.over) return; if (this.on !== null) return this.shut(); if (this.near === null || this.near === undefined) return;
    this.on = this.near; const c = this.on === 'book' ? BOOK : { name: 'Uma página solta', text: PAGES[this.on].text }, at = this.on === 'book' ? g.arena.livro : this.pageAt[this.on], f = yawDir(g.camYaw), m = at.clone().sub(g.camPos);
    g.hud.talk(); g.hud.clue({ ...c, hint: '', left: m.z * f.x - m.x * f.z > 0 }); g.audio.ui(0);
  }
  shut() { this.on = null; this.g.hud.clue(); }
  /** o golpe pesado, com uma página aberta: ela vai para o livro */
  use(I) {
    if (!I.buffered('heavy')) return false; I.consume('heavy'); if (this.on === null || this.on === 'book' || this.g.over) return true;
    const g = this.g, i = this.on; this.shut(); this.taken ||= new Set();
    if (i !== this.got) return this.wrong(), true;
    this.taken.add(i); this.got++; this.k = this.got / 5; g.arena.pagina(PAGES[i].spot, false); g.arena.luz(this.got); g.audio.tone(440 + i * 90, 660 + i * 110, .9, .12, 'sine', { a: .05, wet: .9 });
    if (this.got === 5) { this.state = 'done'; g.arena.abrir(true); g.audio.boom(.6); g.shake(.3); this.say('Bibliotecário', 'Era assim. Vão. A passagem está aberta, e eu fico com os livros.', 6); }
    return true;
  }
  wrong() { const g = this.g; this.taken.forEach(i => g.arena.pagina(PAGES[i].spot, true)); this.taken.clear(); this.got = 0; this.k = 0; g.arena.luz(0); g.audio.glass(.7); g.hud.call('A luz se apaga', '#9cc8ff', 1); this.say('Bibliotecário', 'Não foi nessa ordem.', 3); }
  next() { return RUAS(); }
  cam() { if (!this.built) return null; if (this.end) return { pos: V(1.6, 2.4, -5), look: V(0, 2.2, -16), fov: 56, kp: 2 }; return behind(this.g, this, 4.6, 2.5); }
  render(dt) { if (!this.built) return; this.ghost.draw(dt); this.fx.step(dt, this.g.cam); }
}

// ================================================================================================================ a furtividade
/** see: alcance da vista (m) e meia abertura (rad). fill: por segundo de perto e de longe. hear: a que distância um passo apressado é ouvido */
export const SNEAK = { see: 8.5, half: .66, near: 1.9, far: .55, drop: .42, hear: 6.5, seal: 9, cool: 9, call: 11, look: 3.4, pace: .66 };
const PATHS = {
  ruas: {
    title: 'Pelas ruas', R: 18, card: 'Sem espada, sem ser visto', start: V(0, 0, 14.5), yaw: Math.PI, goal: { at: V(0, 0, -15), r: 2.2, label: 'Chamar os Yanannin', hint: 'Procure os Yanannin no fim da rua' }, next: ENCONTRO,
    open: ['Gadreel', 'Eu vigio a retaguarda. Acha os Yanannin, e não deixa te verem.'],
    // [x, z, meia largura, meio comprimento, o que é]
    cover: [[-2.6, 9.2, .55, .55, 'c'], [3.4, 6.4, .75, 1.15, 'w'], [-3.6, 1.2, 1.1, .55, 'c2'], [1.6, -2.4, .75, 1.15, 'w'], [-3.2, -7.6, .55, .55, 'c'], [3.4, -9.2, 1.1, .55, 'c2']],
    guards: [{ id: 'policia', route: [[-5.6, 4.0], [5.6, 3.6]] }, { id: 'policiac', route: [[5.2, -5.4], [-5.2, -5.0]] }, { id: 'policiab', route: [[0, -11.4]], yaw: 0, sweep: .9 }],
  },
  praca: {
    title: 'A praça', card: 'As armas estão junto ao palanque', start: V(0, 0, 12.4), yaw: Math.PI, goal: { at: V(0, 0, -12.6), r: 2, label: 'Pegar as armas', hint: 'O caixote junto ao palanque' }, next: ARMAS,
    open: ['Mikhail', 'É aquele caixote. E um deles não sai do lado.'],
    cover: [[-3.0, 8.4, .55, .55, 'c'], [4.0, 7.6, .75, 1.15, 'w'], [-7.0, 2.2, 1.1, .55, 'c2'], [.6, 2.4, .55, .55, 'c'], [6.6, .2, 1.1, .55, 'c2'], [-3.6, -4.2, .75, 1.15, 'w'], [4.2, -5.0, .55, .55, 'c'], [-6.8, -7.6, .55, .55, 'c'], [-2.8, -9.4, .55, .55, 'c']],
    guards: [{ id: 'policia', route: [[-9, 5.2], [8, 5.0]] }, { id: 'policiab', route: [[9, -2.0], [-10, -1.4]] }, { id: 'policia', route: [[-5.5, -6.9], [8, -7.4]] }, { id: 'policiac', route: [[.4, -10.6]], yaw: 0, sweep: .7 }],
  },
};
/** até onde vai uma linha a partir de (x, z) na direção (dx, dz) antes de bater num abrigo */
function reach(x, z, dx, dz, max, cover) {
  let best = max;
  for (const [bx, bz, w, d] of cover) {
    let t0 = 0, t1 = best;
    for (const [o, v, c, h] of [[x, dx, bx, w], [z, dz, bz, d]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(o - c) > h) t0 = 1e9; continue; } let a = (c - h - o) / v, b = (c + h - o) / v; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
    if (t0 <= t1) best = t0;
  }
  return best;
}
const pushOut = (p, cover, m) => { for (const [bx, bz, w, d] of cover) { const dx = p.x - bx, dz = p.z - bz, ox = w + m - Math.abs(dx), oz = d + m - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; if (ox < oz) p.x = bx + Math.sign(dx || 1) * (w + m); else p.z = bz + Math.sign(dz || 1) * (d + m); } return p; };

const RAYS = 22;
const beam = () => {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((RAYS + 2) * 3), far = new Float32Array(RAYS + 2), idx = [];
  for (let i = 0; i < RAYS; i++) idx.push(0, i + 2, i + 1); for (let i = 1; i < RAYS + 2; i++) far[i] = 1;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('far', new THREE.BufferAttribute(far, 1)); geo.setIndex(idx);
  const u = { k: { value: 1 }, c: { value: new THREE.Color('#5a4220') } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute float far;varying float v;void main(){v=far;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(c*k*(1.-v*.7),1.);}' }));
  m.frustumCulled = false; m.renderOrder = 2; return { m, pos, u };
};
/** um policial de ronda: vê o que está à frente, ouve pressa, vai olhar o barulho e volta ao posto. Os corpos ficam guardados no jogo */
class Watch {
  constructor(g, n, o, scene) {
    const src = g.figs[o.id], cast = g.regimeCast ||= {}, fig = this.fig = cast[o.id + n] ||= new src.constructor(src.D); g.scene.add(fig.group); fig.group.visible = true; fig.steel(true); for (const c of fig.cloths) c.ready = false;
    this.g = g; this.o = o; this.route = o.route.map(([x, z]) => V(x, 0, z)); this.pos = this.route[0].clone(); this.i = this.route.length > 1 ? 1 : 0; this.yaw = o.yaw ?? Math.atan2(this.route[1].x - this.pos.x, this.route[1].z - this.pos.z);
    this.vel = V(); this.an = new Animator(AT_EASE, { freq: 1.5, stride: .36, lean: 4 }); this.a = 0; this.st = 'round'; this.wait = 1 + n * .7; this.t = n * 1.3; this.to = V(); this.extra = dressL3d(o.id, fig, g.scene); this.cone = beam(); scene.add(this.cone.m); this.sees = false;
  }
  face(p, dt, k = 4) { this.yaw = turnTo(this.yaw, Math.atan2(p.x - this.pos.x, p.z - this.pos.z), k * dt); }
  walk(to, dt, speed) { const d = V(to.x - this.pos.x, 0, to.z - this.pos.z), L = d.length(); if (L < .15) { this.vel.set(0, 0, 0); return true; } this.vel.copy(d).multiplyScalar(Math.min(speed, L * 4) / L); this.pos.addScaledVector(this.vel, dt); this.face(to, dt, 6); return false; }
  /** um barulho: vai até lá */
  call(p) { this.to.copy(p); this.st = 'go'; this.wait = .5; }
  step(dt, P, cover, hush) {
    this.t += dt; const o = this.o, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz) || .01, off = Math.abs(wrap(Math.atan2(dx, dz) - this.yaw));
    this.sees = d < 1.1 || d < SNEAK.see && off < SNEAK.half && reach(this.pos.x, this.pos.z, dx / d, dz / d, d, cover) >= d - .01;
    const run = d < SNEAK.hear && !hush;
    if (this.sees) this.a = Math.min(1, this.a + dt * clamp(SNEAK.near - d * .17, SNEAK.far, SNEAK.near)); else if (run) this.a = Math.min(.8, this.a + dt * .7); else this.a = Math.max(0, this.a - dt * SNEAK.drop);
    if ((this.sees && this.a > .2) || run) { this.to.copy(P.pos); this.st = 'alert'; }
    if (this.st === 'alert') { this.vel.set(0, 0, 0); this.face(this.to, dt, 5); if (!this.sees && !run && this.a < .55) { this.st = 'go'; this.wait = .6; } }
    else if (this.st === 'go') { if ((this.wait -= dt) > 0) { this.vel.set(0, 0, 0); this.face(this.to, dt, 4); } else { const done = this.walk(this.to, dt, 1.9); pushOut(this.pos, cover, .35); if (done || this.wait < -6) { this.st = 'look'; this.wait = SNEAK.look; this.from = this.yaw; } } }
    else if (this.st === 'look') { this.vel.set(0, 0, 0); this.wait -= dt; this.yaw = this.from + Math.sin((SNEAK.look - this.wait) * 1.9) * 1.1; if (this.wait < 0) this.st = 'round'; }
    else { // a ronda, ou a guarda num posto só
      const q = this.route[this.i];
      if (this.route.length < 2) { if (this.walk(q, dt, 1.5)) this.yaw = turnTo(this.yaw, o.yaw + Math.sin(this.t * .7) * o.sweep, 2.2 * dt); }
      else if (this.wait > 0) { this.wait -= dt; this.vel.set(0, 0, 0); this.yaw += Math.sin(this.t * 2.1) * dt * .8; }
      else if (this.walk(q, dt, 1.45)) { this.i = (this.i + 1) % this.route.length; this.wait = 1.4; }
    }
  }
  draw(dt, cover) {
    const F = this.fig, c = Math.cos(this.yaw), s = Math.sin(this.yaw), v = this.vel; F.rig.pos.copy(this.pos); F.rig.yaw = this.yaw; F.act = false; F.rdt = this.g.rdt; F.update(dt, this.an.update(dt, v.x * c - v.z * s, v.x * s + v.z * c, 4)); this.extra.step(dt, this.g.cam);
    const P = this.cone.pos; P[0] = this.pos.x; P[1] = .045; P[2] = this.pos.z;
    for (let i = 0; i <= RAYS; i++) { const a = this.yaw - SNEAK.half + i / RAYS * SNEAK.half * 2, dx = Math.sin(a), dz = Math.cos(a), l = reach(this.pos.x, this.pos.z, dx, dz, SNEAK.see, cover), k = (i + 1) * 3; P[k] = this.pos.x + dx * l; P[k + 1] = .045; P[k + 2] = this.pos.z + dz * l; }
    this.cone.m.geometry.attributes.position.needsUpdate = true; this.cone.u.k.value = 1 + this.a * .7; this.cone.u.c.value.setRGB(.34 + this.a * .2, .23 - this.a * .1, .07);
  }
  dispose() { this.fig.group.visible = false; this.extra.dispose(); this.cone.m.removeFromParent(); this.cone.m.geometry.dispose(); this.cone.m.material.dispose(); }
}
const gesture = clip(BS, [K(0, {}), K(.18, { two: 0, hang: 0, R: [-.20, 1.38, .52], Rp: [-1, -.7, -.2], s: [6, 16, 0] }), K(.5, { two: 0, hang: 0, R: [-.05, 1.30, .62], Rp: [-1, -.7, -.2], s: [8, -8, 0] }), K(.85, BS)], { blend: .1 });

export class Furtiva extends Walk {
  constructor(g, leg_) { super(g, leg_); this.map = PATHS[leg_.where]; this.pace = SNEAK.pace; this.label = 'Vigia'; this.k = 0; this.state = 'run'; this.text = 'Escondido'; this.cool = 0; this.watch = []; this.dist = leg_.where === 'ruas' ? 4.8 : 5.6; this.high = leg_.where === 'ruas' ? 3.2 : 3.8; this.short = !!g.walked.has('regime_' + leg_.where); }
  get keys() { return [['light', 'Interagir'], ['skill', 'Selo de vento'], ['dodge', 'Esquivar (faz barulho)'], ['pause', 'Pausa']]; }
  build() {
    const g = this.g, M = this.map; if (M.R) { this.R0 = g.arenaR; g.arenaR = M.R; /* a rua é comprida: quem segura o herói são as paredes (clampIn), não o círculo da luta */ } this.open(M.start.clone(), M.yaw); g.walked.add('regime_' + this.leg.where);
    const list = []; for (const [x, z, w, , kind] of M.cover) {
      if (kind === 'w') { list.push(...carroca().map(q => q.translate(x, 0, z))); list.push(...caixote(x, z - .5, .9, .3).map(q => q.translate(0, .82, 0)), ...caixote(x, z + .45, .75, -.2).map(q => q.translate(0, .82, 0))); continue; }
      for (const e of kind === 'c2' ? [-.55, .55] : [0]) list.push(...caixote(x + e * (w > 1 ? 1 : 0), z, 1.05, e * .2), ...caixote(x + e * (w > 1 ? 1 : 0), z, .82, -.35 + e * .3).map(q => q.translate(0, 1.05, 0)));
    }
    if (this.leg.where === 'praca') list.push(...caixote(M.goal.at.x, M.goal.at.z - .9, 1.1, .2)); this.things.push(peca(g, list), brilho(g, M.goal.at.x, M.goal.at.z, 2.2));
    this.watch = M.guards.map((o, i) => new Watch(g, i, o, g.scene));
    this.seal = plate(2, 2.2); this.seal.visible = false; g.scene.add(this.seal); this.things.push({ dispose: () => { this.seal.removeFromParent(); this.seal.geometry.dispose(); this.seal.material.dispose(); } });
    this.walkSpeed = TUNE.player.run * g.player.H.attr.run * SNEAK.pace; g.hud.phaseCard(M.title, M.card); if (!this.short) this.say(...M.open, 5.5);
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, M = this.map; this.base(dt); if (g.over) return;
    pushOut(P.pos, M.cover, .35); this.cool = Math.max(0, this.cool - dt);
    const loud = Math.hypot(P.vel.x, P.vel.z) > this.walkSpeed * 1.18 || P.st === 'dodge';
    let worst = 0, who = null; for (const w of this.watch) { w.step(dt, P, M.cover, !loud); if (w.a > worst) { worst = w.a; who = w; } }
    this.k = worst; this.state = worst > .55 ? 'close' : 'run'; this.text = worst > .55 ? 'Quase visto' : worst > .1 ? 'Desconfiados' : 'Escondido';
    if (worst >= 1) return this.caught(who);
    if (!this.short) this.once('seal', 7, () => g.hud.hint('O selo de vento faz barulho longe, para onde a câmera olha', VENTO));
    this.near = Math.hypot(M.goal.at.x - P.pos.x, M.goal.at.z - P.pos.z) < M.goal.r;
    this.prompt = this.near ? 'light|' + M.goal.label : !this.cool ? 'skill|Selo de vento' : this.t > 6 && P.vel.lengthSq() < .2 ? 'move|' + M.goal.hint : null;
  }
  examine() { if (this.near && !this.g.over) this.close(); }
  /** o selo de vento: desenhado no ar, e o estouro acontece longe, à frente da câmera */
  use(I) {
    if (!I.buffered('skill')) return false; I.consume('skill'); const g = this.g, P = g.player; if (this.cool > 0 || g.over || P.st !== 'move') return true;
    const f = yawDir(g.camYaw), at = P.pos.clone().addScaledVector(f, SNEAK.seal); g.arena.clampIn?.(at); const r = Math.hypot(at.x, at.z), lim = g.arenaR - 1; if (r > lim) at.multiplyScalar(lim / r); pushOut(at, this.map.cover, .5); at.y = 0;
    this.cool = SNEAK.cool; P.yaw = g.camYaw; P.an.play(gesture); this.sealAt = { t: 0, p: P.pos.clone().addScaledVector(f, .9).setY(1.55), to: at, hit: false };
    g.audio.tone(520, 880, .35, .10, 'sine', { a: .05, wet: .6 }); return true;
  }
  sealStep(dt) {
    const S = this.sealAt, m = this.seal; if (!S) { m.visible = false; return; } const g = this.g; S.t += dt; m.visible = true;
    if (S.t < .4) { m.position.copy(S.p); m.rotation.y = g.player.yaw + Math.PI; m.scale.setScalar(.45); m.draw.value = clamp(S.t / .3); m.k.value = 1; }
    else { if (!S.hit) { S.hit = true; const p = S.to.clone().setY(1); g.fx.ring(VENTO, p, .2, 3.4, .45, { up: true, face: yawDir(g.camYaw), w: .12 }); g.fx.dustRing(S.to, 3); g.fx.puff(p, '#cfe0d0', 16, 1.6, 4, .5); g.audio.noise(.6, .4, 300, 1600, { Q: .8 }); g.audio.boom(.35); for (const w of this.watch) if (w.pos.distanceTo(S.to) < SNEAK.call) w.call(S.to); }
      const u = (S.t - .4) / .8; m.position.copy(S.to).setY(1.3 + u * .5); m.rotation.y = g.camYaw + Math.PI; m.scale.setScalar(1 + u * .5); m.k.value = clamp(1 - u); m.f.value = clamp(1 - u); if (u >= 1) { m.f.value = 1; this.sealAt = null; } }
  }
  caught(w) {
    const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); w.face(g.player.pos, 1, 99); g.player.vel.set(0, 0, 0); this.prompt = null; g.hud.talk('Policial', 'Parado!'); this.talk = 3;
    this.lesson = ['Você foi visto', 'Eles só veem o que está à frente, até onde a claridade no chão alcança. Carroças e caixotes escondem. Quem corre é ouvido. O selo de vento tira um policial do posto.']; this.reached = this.map.title; g.over = 'lose'; g.endT = 0; g.fated = false; g.audio.music(-1); g.audio.bell();
  }
  next() { return this.map.next(); }
  cam() { if (!this.built) return null; const g = this.g; if (this.end) { const at = this.map.goal.at; return { pos: V(at.x + 2.6, 2.2, at.z + 4), look: V(at.x, 1, at.z), fov: 48, kp: 2 }; } return behind(g, this, this.dist, this.high); }
  render(dt) { if (!this.built) return; for (const w of this.watch) w.draw(dt, this.map.cover); this.sealStep(dt); }
  dispose() { if (this.R0) this.g.arenaR = this.R0; this.R0 = 0; for (const w of this.watch) w.dispose(); this.watch = []; this.sealAt = null; super.dispose(); }
}

// ================================================================================================================ a entrada
/** todo o capítulo é um só "adversário" que não aparece: quem manda é a tarefa de cada trecho */
export const REGIME = {
  regime: {
    battle: 1, part: 1, solo: 1, cold: 1, name: 'A cidade do The One', fig: 'dummy', art: 'policiac', focus: [.5, .11], attacks: {}, clips: bossClips, stance: BS, style: { freq: 1, stride: .3, lean: 2 },
    tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena: 'city', task: Chegada,
    then: ['shinkai', 'mikhail', 'thomas', 'andromeda', 'gadreelaliado', 'parker', 'bibliotecario', 'yanannin', 'yananninb', 'policia', 'policiab', 'policiac'], legs: ['celaSetimo', 'prisaoGelo', 'ruaRestaurante'],
    title: 'A cidade do The One', vs: '#3a0e14', phases: [['A cidade do The One', 'A praça']], win: ['', ''], lose: ['A cidade fica com eles', ['']],
  },
};