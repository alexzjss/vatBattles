// The first case: the Wendigo and the Serpent of the Hudson.
//   the woods   three traces to read, then a tear in the air leads into the Dark Realm (black and white, the water stopped), where the trail shows the way to the nest
//   the nest    the Wendigo and its young. Its rib strike runs it into dead trunks, which hold it. Beaten, it crawls back into the nest: four heaps of salt and the seal 封 close it for good
//   the river   the Serpent. The Horseman rides with the hero. Cut it down, or break the three sluice posts of the mill and let it live
import * as THREE from 'three'; import { V, clamp, rand, yawDir } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close } from './save.js'; import { Brood } from './minions.js'; import { Horseman } from './horse.js';
import { ATTACKS } from '../attacks.js'; import { lights } from '../../vfx/vfx.js'; import { NEST, PINS, TREES } from '../../world/hunts/hudson.js'; import { arc, h, fin, red } from './kit.js';
const T = () => TUNE.hunts.wendigo, ROT = '#3d3a2a', JADE = '#7ff0b8';

// ---- the Wendigo ----
const gore = (B, g) => { const a = B.pos, d = yawDir(B.yaw); for (const t of TREES) { const dx = t.x - a.x, dz = t.z - a.z, along = dx * d.x + dz * d.z; if (along > -.6 && along < 2.6 && Math.abs(dx * d.z - dz * d.x) < 1.0) { g.fx.chunks(V(t.x, 1.4, t.z), 26, 10, '#52443a'); g.fx.puff(V(t.x, 1.2, t.z), '#8a7a62', 12, 1.3, 4); g.audio.boom(.9); g.shake(.6); g.hitstop(.12); B.clearHaz(); B.breakGuard(); B.brokenLeft = 1; g.hud.call('As garras ficaram presas no tronco', '#ffd27a'); return; } } };
const howl = (B, g) => { g.audio.roar(); g.audio.tone(540, 190, 1.4, .25, 'sawtooth', { a: .2, wet: .7 }); g.shake(.3); g.fx.ring(RED, B.pos, .6, 7, .8, { w: .1 }); g.task?.call_(2); };
export const WENDIGO_ATTACKS = {
  rake: ATTACKS.jab3, flurry: ATTACKS.flurry, kick2: ATTACKS.kick2, leap: { ...ATTACKS.leap, rings: [ATTACKS.leap.rings[0]] },
  /** the strike for the ribs: it cannot be parried, and it goes on through whatever is behind */
  pierce: { hits: [{ t: .88, kind: 'r', dmg: 24, s: arc(3.3, 34), heavy: 1 }], moves: [[.60, .88, .2, 40]], cues: [[.90, gore]], range: [3.5, 30], w: [3.2], dash: 1 },
  howl: { hits: [], cues: [[.5, howl]], range: [0, 30], w: [.9] },
};

// ---- the Serpent ----
const spit = (B, g) => { g.audio.splash(.6); g.wave(B.pos.clone().addScaledVector(yawDir(B.yaw), 1.4), B.toPlayer(), 14, false, { dmg: 12, pal: B.pal, turn: .9, turnFor: .6 }); };
const coil = (B, g) => { const p = g.player.pos.clone(); g.task.coil(p); };
const under = (B, g) => { g.fx.splash(B.pos.clone().setY(.4), 40, 9); g.audio.splash(1); B.inv = true; }, track = (B, g) => { const P = g.player.pos, d = V(P.x - B.pos.x, 0, P.z - B.pos.z); if (d.length() > .5) B.pos.copy(P).addScaledVector(d.normalize(), -.5); const q = B.pos.clone(); g.fx.ring(RED, q, 2.8, 2.8, .7, { w: .12, pow: 1.6 }); g.fx.ring(RED, q, 0, 2.8, .7, { w: .5, pow: .9 }); g.audio.tell(1); g.fx.splash(q.setY(.2), 16, 4); }, rise = (B, g) => { B.inv = false; g.fx.splash(B.pos.clone().setY(.6), 70, 13); g.audio.splash(1.4); g.audio.boom(.6); g.shake(.5); };
export const SERPENT_ATTACKS = {
  bite: { hits: [h(1.0, 16, { ...fin, s: arc(4.6, 34) })], moves: [[.55, 1.0, 3.2, 14]], range: [0, 9], w: [3] },
  twin: { hits: [h(.9, 9, { s: arc(4.2, 50) }), h(1.7, 17, { ...fin, s: arc(4.4, 50) })], moves: [[.5, .9, 3.0, 9], [1.35, 1.7, 3.0, 10]], range: [0, 8], w: [2.4] },
  wave: { hits: [red(1.35, 18, 3.6)], rings: [{ t: 1.37, v: 10, max: 17 }, { t: 1.9, v: 10, max: 17 }], range: [0, 12], w: [2], tellAt: .3 },
  coil: { hits: [], cues: [[.3, coil]], range: [0, 30], w: [1.6] },
  spit: { hits: [], cues: [[.8, spit], [1.35, spit], [1.9, spit]], range: [4.5, 30], w: [2.6] },
  dive: { hits: [red(1.75, 20, 2.8)], cues: [[.45, under], [1.05, track], [1.72, rise]], range: [3, 30], w: [1.6], tellAt: 1.05 },
};

// ---- the woods and the nest ----
const FINDS = [
  { at: V(6.2, 0, 8.6), name: 'Os dois campistas', text: 'A barraca ainda está armada. Os dois jazem onde dormiam, as costelas abertas por baixo. O cheiro é de podre e terra molhada, e não vem deles.', hint: 'O bote nas costelas não se apara. Esquive e deixe uma árvore morta atrás de você: ele não consegue arrancar as garras.' },
  { at: V(-2.6, 0, -10.4), name: 'Peixes mortos', text: 'Um cardume inteiro, de barriga para cima. A água cheira a metal. Algo vivia neste rio e está sofrendo.', hint: 'O espírito do rio está doente, não é mau. O moinho rio acima tem três postes de comporta.' },
  { at: V(6.6, 0, -10.2), name: 'Pó negro', text: 'Cristal moído fino como farinha, da roda do moinho. Queima a pele. Rio abaixo, nada cresce.', hint: 'Quebre os três postes que prendem as correntes e o moinho desaba.' }];
export class HudsonWoods extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'Rastros'; this.found = 0; this.mode = 'arrive'; this.poured = 0; this.brood = null; g.arena.reset(); g.arena.realm(false); this.B.C.attacks.howl.w = [.9]; }
  get mono() { return this.mode === 'realm'; }
  begin() {
    const g = this.g, P = g.player; this.away(); if ((g.huntSeen ||= {}).hudson) return this.wake(true);
    this.roam(); P.pos.set(1.5, 0, 11.5); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.hud.phaseCard('O Hudson', 'A floresta muda');
    this.lines([['', 'Nenhum pássaro. Nenhum.', 2.4], ['', 'Um acampamento ali. Peixes na margem. Deixa eu ver.', 2.8]]); this.k = 0; this.text = 'Leia o chão';
    FINDS.forEach((c, i) => { const s = this.spot({ at: c.at, h: 1.7, label: 'Examinar', go: () => { clue(this, c.at, c); if (!s.read) { s.read = s.quiet = 1; this.found++; this.k = this.found / 3; this.text = `${this.found} de 3`; if (this.found === 2) this.later(2.4, () => this.rift()); } } }); });
  }
  rift() { const g = this.g, at = V(-1.6, 0, 7.4); this.say('', 'O rastro simplesmente acaba. Algo anda onde este mundo não enxerga.'); this.text = 'Atravesse'; this.mode = 'rift'; g.audio.tone(60, 240, 1.6, .2, 'sine', { a: .8, wet: .8 }); this.tear = this.spot({ at, h: 2.4, label: 'Entrar no Reino Sombrio', go: () => this.cross(at) }); this.glow = 0; }
  cross(at) { const g = this.g; this.spots = []; this.mode = 'realm'; g.arena.realm(true); g.audio.music(-1); g.audio.bell(); g.audio.noise(2, .35, 3000, 200, { Q: .6, wet: .8 }); g.impact(1, '#ffffff', at.clone().setY(1.4)); g.hud.phaseCard('Aqui o tempo para', 'O Reino Sombrio'); this.say('', 'Tudo parou. E ali: pegadas, ainda molhadas.'); this.text = 'Siga o rastro'; this.spot({ at: NEST.clone().add(V(1.9, 0, .5)), r: 2.2, label: 'Olhar dentro do ninho', go: () => this.wake() }); }
  /** out of the Dark Realm, with the thing that was waiting in it */
  wake(again) {
    const g = this.g, P = g.player, B = this.B; this.spots = []; this.mode = 'fight'; g.huntSeen.hudson = 1; g.arena.realm(false); this.label = 'Filhotes'; this.k = 1; this.text = 'Eles caçam junto';
    if (again) { P.pos.set(-2.5, 0, -1); P.yaw = -1.9; } this.fight('O Wendigo', 'Podridão e terra molhada'); this.loose(NEST.clone(), Math.atan2(P.pos.x - NEST.x, P.pos.z - NEST.z), 2.2); B.alt = 0; B.an.play(B.C.clips.intro); g.fx.chunks(NEST.clone().setY(.4), 30, 9, '#d8ccb0'); g.fx.puff(NEST.clone().setY(.6), '#2a2018', 22, 1.6, 4, 1); g.audio.roar(); g.audio.boom(1); g.shake(.8); this.say('', again ? 'De volta ao ninho. Primeiro o sal, então.' : 'Aí está você.', 2.2); g.hud.cine(false); this.nextCall = T().brood.every * .7;
    this.brood ||= new Brood(g, { fig: 'wendling', n: 3, ...T().brood, tone: ROT, from: () => NEST.clone().add(V(rand(-1.2, 1.2), 0, rand(-1.2, 1.2))) });
  }
  call_(n) { if (!this.brood) return; for (let i = 0; i < n && this.brood.live < T().brood.most; i++) this.brood.send(NEST.clone().add(V(rand(-1.6, 1.6), 0, rand(-1.6, 1.6)))); }
  run(dt) {
    this.once('in', 0, () => this.begin()); tickClue(this, dt); const g = this.g, B = this.B;
    if (this.mode === 'arrive' || this.mode === 'rift' || this.mode === 'realm') { this.away(); if (this.tear && this.mode === 'rift' && Math.random() < dt * 40) g.fx.add.emit({ p: V(this.tear.at.x + rand(-.5, .5), rand(.1, 2.6), this.tear.at.z + rand(-.15, .15)), v: V(rand(-.2, .2), rand(.2, 1), 0), life: rand(.4, .9), s: rand(.05, .14), c: Math.random() < .5 ? '#ffffff' : '#c9b8ff', pow: 2 }); return; }
    this.brood?.step(dt); if (this.brood) this.k = this.brood.live / T().brood.most;
    if (this.mode === 'fight') { if (B.st === 'broken' && B.brokenLeft) { B.brokenLeft = 0; B.t = Math.max(0, B.T.brokenFor - T().tree); B.execReady = false; } if ((this.nextCall -= dt) < 0 && !g.cine) { this.nextCall = T().brood.every; this.call_(1); } return; }
    // sealing: the thing is under the bones, and its young come out for whoever kneels there
    this.away(); if ((this.nextCall -= dt) < 0) { this.nextCall = 7.5; this.call_(1); } if (Math.random() < dt * 8) g.fx.puff(NEST.clone().add(V(rand(-.8, .8), .2, rand(-.8, .8))), '#3a2a22', 1, .9, .8, 1.4); if ((this.quake = (this.quake || 3) - dt) < 0) { this.quake = 3.5; g.shake(.25); g.audio.tone(70, 40, 1, .25, 'sawtooth', { a: .1, wet: .5 }); }
  }
  /** beaten, it drags itself home. It will heal there unless the nest is closed */
  won() {
    const g = this.g, B = this.B; if (this.mode !== 'fight') return; this.mode = 'seal'; B.dead = false; B.execReady = false; this.away(); B.fig.group.visible = false; this.boss_ = 0; this.solo = true; g.audio.music(1);
    g.fx.puff(B.pos.clone().setY(1), '#2a2018', 26, 1.8, 4, 1); g.fx.ring(RED, B.pos, 3, .4, .6, { w: .2 }); g.audio.roar(); g.player.hp = Math.min(g.player.maxHp, g.player.hp + 30); this.nextCall = 6; this.label = 'Sal'; this.k = 0; this.text = '0 de 4'; this.lines([['', 'Voltou para o ninho. Ao amanhecer vai estar inteiro de novo.', 2.6], ['', 'Sal em volta de tudo. Depois o selo.', 2.4]]);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .8, at = NEST.clone().add(V(Math.sin(a) * 2.5, 0, Math.cos(a) * 2.5)); const s = this.spot({ at, r: 1.3, h: 1.3, label: 'Jogar sal', go: () => { this.spots.splice(this.spots.indexOf(s), 1); this.pour(at, a); } }); }
  }
  pour(at, a) {
    const g = this.g; this.poured++; this.k = this.poured / 4; this.text = `${this.poured} de 4`; g.audio.noise(.5, .3, 6000, 3000, { Q: 1.2 }); const heap = this.add(this.heap(a)); heap.position.set(NEST.x, .03, NEST.z); g.fx.sparks(at.clone().setY(.4), PALE, 24, 5, { life: .7 });
    if (this.poured < 4) return; this.label = 'Selo'; this.text = '封'; this.say('', 'O anel está fechado. Agora a palavra.', 2.4); this.spot({ at: NEST.clone().add(V(1.9, 0, .5)), r: 2.2, h: 2.2, label: 'Pôr o selo 封', go: () => this.shut() });
  }
  /** a quarter of the ring of salt */
  heap(a) { return new THREE.Mesh(new THREE.RingGeometry(2.3, 2.7, 24, 1, a - Math.PI / 2 - Math.PI / 4, Math.PI / 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dfe6f4' })); }
  shut() {
    const g = this.g, p = NEST.clone().setY(1.2); this.spots = []; this.mode = 'sealed'; this.brood.clear(); g.audio.bell(); g.audio.roar(); g.impact(1, '#ffffff', p); g.shake(.9); g.fx.burst(p, { a: '#fff0c0', b: '#8a5a18', hot: '#ffffff', style: 1 }, 2.4); g.fx.ring('#ffd27a', NEST, .5, 8, .9, { w: .14 }); lights.flash(p, '#ffe0a0', 30, 1.2, 2); g.hud.phaseCard('O ninho está selado', '封'); this.later(3.2, () => this.end({ line: 'Um já foi. Agora o rio: nunca foi só o Wendigo.', hold: 3.4 }));
  }
  next() { return { boss: 'serpent', arena: 'hudson', task: HudsonRiver, walked: 1, retry: 'Tentar de novo: o rio' }; }
  render(dt) { this.brood?.render(dt); }
  dispose() { this.brood?.dispose(); this.g.arena.realm?.(false); super.dispose(); }
}

// ---- the river ----
export class HudsonRiver extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'Moinho'; this.broken = 0; this.k = 0; this.text = 'Três postes o seguram'; this.coils = null; g.arena.reset(); this.guest = 'horseman'; this.rider = new Horseman(g); this.next_ = TUNE.hunts.serpent.horse.first; }
  begin() {
    const g = this.g, P = g.player, B = this.B; this.away(); P.pos.set(0, 0, 1); P.yaw = Math.PI; g.camYaw = Math.PI; this.solo = true; g.cine = true; g.hud.cine(true); const at = V(0, 0, -7);
    this.shot(4.4, t => ({ pos: V(3.4 - t * .3, 1.4 + t * .2, -1.5), look: V(0, 1.2 + clamp(t - 1) * .8, -8), fov: 48 }));
    this.later(.4, () => { g.audio.noise(2, .4, 120, 500, { Q: 1, a: 1.2 }); g.shake(.3); }); this.later(1.2, () => { B.gone = false; B.fig.group.visible = true; B.pos.copy(at); B.yaw = 0; B.fig.P.sink = 1; for (let i = 0; i < 3; i++) g.fx.splash(at.clone().setY(.4), 40, 12); g.audio.splash(1.6); g.audio.roar(); g.shake(.7); });
    this.later(2.2, () => this.say('', 'Aí está você. Olha só o seu estado.')); this.later(3.6, () => { g.audio.noise(.8, .4, 200, 900, { Q: 1 }); this.rider.ride(at.clone().add(V(0, 0, 4)), { dmg: 0, post: 0 }); this.say('Cavaleiro Sem Cabeça', '(Ele ergue a espada. Está com você.)', 2.6); });
    this.later(4.4, () => { this.fight('A Serpente do Hudson', 'Um espírito do rio'); this.loose(at, 0, 1); this.say('', 'Ou eu quebro aquele moinho, e você volta para casa.', 3); });
    PINS.forEach((p, i) => this.spot({ at: p.clone().add(V(0, 0, .5)), r: 1.7, h: 2.3, label: 'Quebrar o poste da comporta', when: () => this.boss_ && !g.arena.pins[i].broken, go: () => this.snapPin(i) }));
  }
  snapPin(i) {
    const g = this.g, P = g.player, p = PINS[i]; P.an.play(P.clips.heavy || P.clips.l1, { rate: 1.4 }); g.arena.snap(i); this.broken++; this.k = this.broken / 3; this.text = `${this.broken} de 3`; g.fx.chunks(p.clone().setY(1), 18, 8, '#4a3426'); g.fx.sparks(p.clone().setY(1.4), '#ffd9a0', 26, 10); g.audio.break_(); g.audio.guard(); g.shake(.4); g.hitstop(.08);
    if (this.broken === 1) this.say('', 'Uma corrente solta. A roda está tremendo.', 2.2); if (this.broken < 3) return;
    this.freed = 1; this.boss_ = 0; const B = this.B; B.clearHaz(); g.clearHazards(); this.coils = null; this.spots = []; B.inv = true; B.dead = true; B.atk = null; B.set('yield', 'yield'); g.arena.raze(); g.audio.music(-1); g.audio.boom(1.6); g.shake(1); g.hud.phaseCard('O moinho desaba', 'O rio corre limpo');
    close('hudson', true); this.end({ line: 'Vai. É seu de novo.', hold: 7.5 });
  }
  coil(p) {
    const g = this.g, B = this.B, delay = 1.15; g.fx.ring(RED, p, 3.0, 3.0, delay, { w: .12, pow: 1.6 }); g.fx.ring(RED, p, 0, 3.0, delay, { w: .6, pow: .9 }); g.audio.tell(1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.fx.splash(p.clone().add(V(Math.sin(a) * 2.8, .15, Math.cos(a) * 2.8)), 3, 3); }
    g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 3.0, step(dt) { this.t += dt; if (this.t < delay) return true; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.fx.tentacle(p.clone().add(V(Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2)), rand(2, 2.8), .24, .7, a); } g.fx.splash(p.clone().setY(.8), 40, 8); g.audio.splash(.9); g.shake(.4); if (this.inside(g.player)) g.player.receive({ kind: 'r', dmg: 20, heavy: 1, src: p.clone() }); return false; } });
  }
  call(i) { if (i !== 1 || !this.boss_) return false; if (this.g.duel.cool.a1 > 0 || this.rider.busy) return true; this.g.duel.cool.a1 = 16; this.summon(); this.next_ = TUNE.hunts.serpent.horse.every; return true; }
  summon() { const H = TUNE.hunts.serpent.horse; this.rider.ride(this.B.pos, H); }
  run(dt) {
    this.once('in', 0, () => this.begin()); const g = this.g, B = this.B; this.rider.step(dt); if (!this.boss_) { if (B.st !== 'scene' && !this.freed && B.gone) this.away(); return; }
    if ((this.next_ -= dt) < 0 && !B.gone && !B.inv && g.duel.cool.a1 <= 0) { this.next_ = TUNE.hunts.serpent.horse.every; g.duel.cool.a1 = 8; this.summon(); }
    // the mill feeds its pain
    if (B.hp > 0 && B.hp < B.maxHp && !this.broken) B.hp = Math.min(B.maxHp, B.hp + TUNE.hunts.serpent.regen * dt);
    if (Math.random() < dt * 14 && !B.gone) g.fx.nrm.emit({ p: B.rig.world(Math.random() < .5 ? 'head' : 'chest'), v: V(rand(-.3, .3), rand(-1, 0), rand(-.3, .3)), life: rand(.4, .8), s: rand(.06, .14), g: 6, c: '#141018', t: 2 });
  }
  won() { if (this.freed) return; this.rider.on = false; this.boss_ = 0; close('hudson'); this.end({ line: 'Ela parou. O rio continua preto.', hold: 5 }); }
  render(dt) { this.rider.render(dt); }
  dispose() { this.rider.dispose(); super.dispose(); }
}
