// Prólogo A (Shinkai), "A floresta sob a cúpula": the whole chapter. Entries of BOSSES (bosses.js takes PROLOGO_A) and the three tasks that tie them:
//   Opening  the star split in four, seen by the three, with the bell; then the way into the city
//   Walk     a Journey (journey.js) with Ekklai and Mizu at his heels: Domino City, the rope bridge, the forest, the inside of the tree
//   Meet     an encounter on the way (the Void wolf, Red Fury), which leads on to the next walk
//   Night    Nightslasher at the top of the tree: it takes shape, Ekklai fights beside him, his death is the second phase, and it breaks like glass
// Every leg is a plain Game.shift(): a lost fight is taken up again from itself, a fresh start from the star.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir, wrap } from '../core/math.js';
import { Journey } from './journey.js'; import { creature, stills, still, BODY, arc, h, fin, red } from './hunts/kit.js'; import { TUNE, HEROES } from './tuning.js';
import { PROLOGUE_BODIES } from '../characters/prologue/index.js'; import { youngShinkai, Vanishing } from '../characters/prologo.js'; import { nightslasherClips, nsbladeClips, redfuryClips, NF, NSB, RFS, STYLE } from '../anim/prologueClips.js';
import { Animator } from '../anim/pose.js'; import { playerClips, STANCES, STYLE as WALKS } from '../anim/playerClips.js'; import { POSES } from '../anim/prologoPoses.js';
import { Shatter, FlameChain, Smoke, VoidOrbs, Cloak } from '../vfx/prologueFx.js'; import { PAL, lights } from '../vfx/vfx.js'; import { END, START } from '../world/walk.js'; import { opening } from '../story/prologoStar.js';

const BLUE = '#3a6cff', RED = '#ff2a3c';
Object.assign(PAL, { nightslasher: { a: '#ff3a4e', b: '#1a0a2a', hot: '#ffd8d8', style: 3 }, nsblade: { a: '#ff3a4e', b: '#3a0614', hot: '#ffd8d8', style: 3 }, voidwolf: { a: '#46ff9a', b: '#043a1c', hot: '#e0ffee', style: 3 }, redfury: { a: '#ff5a3a', b: '#5a0c10', hot: '#ffd8c8', style: 2, blood: 1 } });

// ---- the way there ----
/** ekklai and mizu, from the bell on: they keep a few steps behind him */
const FRIENDS = ['ekklai', 'mizu'];
const friend = (g, id) => { const fig = g.figs[id]; g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; return { id, fig, an: new Animator(STANCES.katana, { ...WALKS.katana, run: 1 }), pos: V(), yaw: Math.PI, clips: null }; };
const draw = (a, g, dt, vel = V()) => { const F = a.fig, c = Math.cos(a.yaw), s = Math.sin(a.yaw); F.group.visible = !a.gone; F.rig.pos.copy(a.pos); F.rig.yaw = a.yaw; F.act = false; F.rdt = g.rdt; F.update(dt, a.an.update(dt, vel.x * c - vel.z * s, vel.x * s + vel.z * c, 4)); };
/** today's Shinkai, smaller: put in the place of the grown one, once */
function young(g) {
  g.setup.team = ['shinkai']; const fig = g.figs.pro_shinkai14; if (g.player.fig === fig) return; const P = g.player, at = P.pos.clone(), yaw = P.yaw, stats = P.stats; g.mkPlayer('shinkai', fig); const Q = g.player; Q.pos.copy(at); Q.yaw = yaw; Q.stats = stats; g.hud.hero('shinkai');
}

/** road.lines: [z passed, who, line, seconds]; road.bell: z at which the bell tolls over Domino City */
export class Walk extends Journey {
  constructor(g, leg) { super(g, leg); this.said = 0; this.rung = false; this.friends = null; this.golem = null; }
  step(dt) {
    const g = this.g, R = this.leg.road, A = g.arena; if (!this.friends) { young(g); this.path = A.track; this.friends = FRIENDS.map(id => friend(g, id)); if (R.golem) { const G_ = this.golem = g.figs.golem; g.scene.add(G_.group); G_.group.visible = true; G_.boss = null; const z = -6; G_.rig.pos.set(this.path.edge(z, 1, .5), 0, z); G_.rig.yaw = -1.9; } }
    super.step(dt); if (this.at !== undefined && this.fast) return; const P = g.player, z = this.path.of(P.pos);
    this.friends.forEach((f, i) => {
      const back = i ? .5 : -.9, q = this.path.point(clamp(z + back, END - 1, START + 3)); q.x += (i ? 1.5 : -1.5); if (!f.put) { f.put = 1; f.pos.copy(q); }
      // they keep his pace, and close what is left of the distance
      const d = V(q.x - f.pos.x, 0, q.z - f.pos.z), L = d.length(), v = V(P.vel.x, 0, P.vel.z).addScaledVector(d, 3).clampLength(0, 8); if (L > 6) f.pos.copy(q); if (L < .2 && v.lengthSq() < .5) v.set(0, 0, 0); f.vel = v; f.pos.addScaledVector(v, dt); const want = v.lengthSq() > .4 ? Math.atan2(v.x, v.z) : this.path.yaw(z); f.yaw += wrap(want - f.yaw) * Math.min(1, dt * 8);
    });
    if (R.bell !== undefined && !this.rung && z < R.bell) { this.rung = true; A.silence(true); g.audio.bell(); g.audio.tone(98, 96, 4, .28, 'sine', { a: .02, wet: .9 }); g.shake(.2); }
    const l = R.lines?.[this.said]; if (l && z < l[0] && !g.cine) { this.said++; A.voice(l[1], l[2]); this.hush_ = l[3] || 3.6; }
    if (this.golem) { const d = this.golem.rig.pos.distanceTo(P.pos); this.golem.fear = d < 2.6; this.golem.bowing = d < 6 && d >= 2.6; }
  }
  render(dt) { const g = this.g; if (!this.friends) return; this.friends.forEach(f => draw(f, g, dt, f.vel)); this.golem?.update(dt); }
  next() { return { ...this.leg.to }; }
  dispose() { super.dispose(); for (const f of this.friends || []) f.fig.group.visible = false; if (this.golem) this.golem.group.visible = false; this.friends = this.golem = null; }
}

const walkLeg = (boss, arena, road, to) => ({ boss, arena, task: Walk, road, to, last: 1 });
const fightLeg = (boss, arena, task, retry, to) => ({ boss, arena, task, to, retry });
/** the chapter, from its end to its start */
const NIGHT = () => fightLeg('nsblade', 'arvore', Night, 'Tentar de novo a partir do Nightslasher');
const CLIMB = () => walkLeg('nsblade', 'subidaArvore', { place: 'A árvore gigante', title: 'A subida por dentro', lines: [[34, 'Ekklai', 'Escada dentro de um tronco. Nunca vi uma árvore assim.'], [-26, 'Mizu', 'Aquele cogumelo é dourado.'], [-32, 'Shinkai', 'Que cheiro é esse? Enxofre.']] }, NIGHT());
const FURY = () => fightLeg('redfury', 'cachoeira', Meet, 'Tentar de novo a partir do Red Fury', CLIMB());
const FOREST = () => walkLeg('redfury', 'trilhaCogumelos', { place: 'Floresta de cogumelos', title: 'O recife que virou floresta', golem: 1, lines: [[30, 'Mizu', 'Dizem que isto era um recife de coral, antes da cúpula.'], [2, 'Ekklai', 'Aquele ali é enorme. E parece com medo da gente.'], [-30, 'Shinkai', 'Alguma coisa está nos seguindo.']] }, FURY());
const WOLF = () => fightLeg('voidwolf', 'cogumelos', Meet, 'Tentar de novo a partir do Lobo do Void', FOREST());
const BRIDGE = () => walkLeg('voidwolf', 'ponte', { place: 'A ponte de corda', title: 'Sobre as folhas vermelhas', lines: [[26, 'Ekklai', 'Não olha para baixo.'], [-24, 'Mizu', 'Do outro lado começa a floresta.']] }, WOLF());
const CITY = () => walkLeg('voidwolf', 'dominoStreet', { place: 'Domino City', title: 'Fim do expediente', bell: 8, lines: [[40, 'Ekklai', 'A cidade está cheia hoje.'], [4, 'Shinkai', 'O sino. Ele só toca para quem tem a nossa idade.'], [-12, 'Mizu', 'Para onde foi todo mundo?'], [-26, 'Ekklai', 'Então vamos. Pela ponte.']] }, BRIDGE());

/** the task of the chapter's own entry: it holds the screen black, shows the star, and sets the first road */
export class Opening {
  constructor(g, leg) { this.g = g; this.solo = this.hush = this.unarmed = this.staged = true; this.began = false; this.done = false; this.t = 0; }
  step(dt) {
    const g = this.g, B = g.boss; B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); if (g.over) return; this.t += dt;
    if (!this.began) { this.began = true; young(g); g.cine = true; g.hud.cine(true); g.hud.dark(true); g.audio.music(-1); if (g.walked.has('pro_star')) this.done = true; else { g.walked.add('pro_star'); opening(g).then(() => { this.done = true; }); } }
    if (this.done) { g.over = 'exit'; g.endT = 0; }
  }
  cam() { return { pos: V(0, 2, 9), look: V(0, 1.5, 0), fov: 50, kp: 400 }; }
  won() { } hit() { } frame() { return true; } next() { return { ...CITY(), walked: 1 }; }
  dispose() { this.g.hud.dark(false); this.g.hud.cine(false); this.g.cine = false; }
}

// ---- the encounters ----
/** the wolf's spheres: fired from its jaws, and tested against the hero here */
const fire = (B, g) => {
  const T = g.task, O = T.orbs ||= new VoidOrbs(g.scene, { speed: 8.5 }); O.fire(B.fig.muzzle(), g.player.pos.clone().setY(1.2)); g.audio.zap(.6); g.audio.noise(.4, .25, 900, 200, { Q: 2 });
};
const run = (B, g) => { const P = g.player, a = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z) + rand(1.6, 2.6) * (Math.random() < .5 ? -1 : 1), q = P.pos.clone().addScaledVector(yawDir(a), 8); g.fx.puff(B.pos.clone().setY(.6), '#0b1a12', 8, 1.2, 2.2, .8); B.blink(q); };
const WOLF_ATTACKS = {
  orb: { hits: [], cues: [[1.15, fire]], range: [3, 40], w: [3] },
  rush: { hits: [h(1.1, 12, { s: arc(2.6, 60) })], moves: [[.45, 1.1, .7, 17]], range: [0, 12], w: [2], dash: 1 },
  sniff: { hits: [], cues: [[1.2, run]], range: [0, 6], w: [.9] },
};
const vanish = (B, g) => { g.task.unseen = .72; g.audio.vanish(); };
const behind = (B, g) => { const P = g.player, a = P.yaw + Math.PI + rand(-.4, .4), q = P.pos.clone().addScaledVector(yawDir(a), 3.2), l = g.arenaR - 1; if (q.length() > l) q.setLength(l); B.pos.copy(q); B.yaw = B.toPlayer(); B.vel.set(0, 0, 0); };
const FURY_ATTACKS = {
  claws: { hits: [h(.54, 11)], moves: [[.3, .54, 1.9, 10]], range: [0, 6], w: [3] },
  slash: { hits: [h(.6, 15, fin)], moves: [[.35, .6, 2.0, 11]], range: [0, 6], w: [2] },
  pounce: { hits: [h(.9, 16, { ...fin, s: arc(3.2, 50) })], moves: [[.5, .9, 1.6, 17]], range: [3, 14], w: [2], dash: 1 },
  stalk: { hits: [h(.9, 17, { ...fin, s: arc(3.4, 70) })], moves: [[.5, .9, 1.6, 14]], cues: [[.02, vanish], [.4, behind]], range: [0, 30], w: [1.4] },
  glide: { hits: [h(1.9, 13, { s: arc(3.2, 70) })], moves: [[.4, 1.9, 1.4, 9]], range: [5, 30], w: [1.2], dash: 1 },
};
/** yields are not scenes here: they leave, and the walk goes on */
export class Meet {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.unseen = 0; this.t = 0; this.won_ = false; this.orbs = null; this.cloak = null; this.next_ = 8; this.idle = true; this.in = 0; young(g); g.walked.add('pro_star'); }
  /** it shows itself before the fight begins */
  enter(dt) {
    const g = this.g, B = this.B; const t = this.in += dt; if (!this.hi) { this.hi = 1; B.set('intro', 'intro'); g.audio.music(-1); g.audio.roar(); g.player.pos.set(0, 0, 5); g.player.yaw = Math.PI; }
    g.cine = true; g.player.vel.set(0, 0, 0); if (t < 2.2) return; this.done = 1; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .8; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush();
  }
  hit() { }
  step(dt) {
    const g = this.g, B = this.B, P = g.player; if (!this.done && !this.won_) return this.enter(dt); this.t += dt;
    if (this.orbs) { const at = P.pos.clone().setY(1.1); this.orbs.update(dt, at); if (!this.won_ && !g.over) for (const s of [...this.orbs.shots]) if (s.pos.distanceTo(at) < s.r + .55 && P.receive({ kind: 'p', dmg: s.child ? 6 : 10, src: s.pos.clone() }) !== 'dodge') this.orbs.kill(s); if (g.over) for (const s of [...this.orbs.shots]) this.orbs.kill(s); }
    if (B.id === 'redfury') {
      this.unseen = Math.max(0, this.unseen - dt); if ((this.next_ -= dt) < 0 && B.st === 'idle' && !this.won_) { this.next_ = rand(9, 13); this.unseen = 2.4; g.audio.vanish(); B.queue.unshift('stalk'); B.wait = B.t + 1.8; }
      const hide = this.unseen > 0 && !this.won_ && ['idle', 'attack'].includes(B.st) && !(B.st === 'attack' && B.aid !== 'stalk'); (this.cloak ||= new Cloak(B.fig)).set(hide, dt); B.inv = false;
    }
  }
  won() { const g = this.g; this.won_ = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.over = 'exit'; g.endT = 0; this.cloak?.set(false); g.audio.music(-1); g.audio.sting('win'); }
  frame() { return this.g.endT > 3.2; }
  next() { return { ...this.leg.to, walked: 1 }; }
  dispose() { this.orbs?.dispose(); this.cloak?.dispose(); this.orbs = this.cloak = null; }
}

// ---- Nightslasher ----
/** the chain of flames, from his free hand */
const chain = (B, g) => { g.task.chain = { t: 0, to: g.player.pos.clone().setY(1.1) }; g.audio.noise(.6, .3, 300, 1600, { Q: 1, a: .2 }); };
/** caught: across the floor to the wall he goes */
const hurl = (B, g) => { const P = g.player; if (P.hp <= 0 || P.pos.distanceTo(B.pos) > 3.6 || !['hurt', 'fall'].includes(P.st)) return; const d = P.pos.clone().sub(B.pos).setY(0).normalize(); P.vel.copy(d).multiplyScalar(22); g.fx.puff(P.pos.clone().setY(.5), '#c9bdb4', 10, 1.2, 3, .4); g.shake(.4); g.audio.boom(.7); };
/** up the trunk behind him, to stand on it */
const climb = (B, g) => { const a = Math.atan2(B.pos.x - g.player.pos.x, B.pos.z - g.player.pos.z), q = yawDir(a).multiplyScalar(g.arenaR - .4); B.blink(q); };
/** the wolf: the same enemy in another shape while the attack lasts (Night draws it) */
const wolf = (B, g) => { g.task.morph(true); };
const slash = (B, g) => { g.fx.arc(B.pal, B.pos.clone().setY(.9), B.yaw, rand(-.6, .6), 3.4, .22, Math.random() < .5 ? -1 : 1); g.audio.swing(1); };
const NIGHT_ATTACKS = {
  twin: { hits: [h(.6, 11, { n: 'kesa' }), h(1.16, 15, { ...fin, n: 'dou' })], moves: [[.3, .6, 2.1, 12], [.8, 1.16, 2.1, 12]], range: [0, 7], w: [3, 2.4] },
  chain: { hits: [{ t: .92, kind: 'p', dmg: 14, hand: 'L', s: arc(8.2, 13) }], cues: [[.62, chain]], range: [3.2, 9], w: [2.2, 1.8] },
  dash: { hits: [h(1.12, 17, { ...fin, s: arc(3.8, 60), n: 'gyaku' })], moves: [[.5, 1.05, 2.0, 20]], range: [4, 30], w: [1.4, 2.4], dash: 1 },
  hurl: { hits: [{ t: .62, kind: 'r', dmg: 10, hand: 'L', s: arc(2.9, 55), heavy: 1 }], moves: [[.3, .62, 1.5, 10]], cues: [[.72, hurl]], range: [0, 5], w: [0, 2] },
  wall: { hits: [red(2.2, 20, 3)], cues: [[.22, climb]], leap: [1.6, 2.2], range: [0, 30], w: [0, 1.5] },
  wolf: { hits: [], cues: [[.05, wolf], [.62, slash], [1.15, slash]], range: [0, 30], w: [0, 1.6] },
};
NIGHT_ATTACKS.wolf.hits = [h(.62, 12, { s: arc(3.3, 70) }), h(1.15, 16, { ...fin, s: arc(3.5, 70) })]; NIGHT_ATTACKS.wolf.moves = [[.35, .62, 1.8, 12], [.85, 1.15, 1.8, 12]];

/** fig.mesh and its ink line, hidden while the wolf stands in its place */
const bare = (f, off) => { for (const m of [f.mesh, f.hull]) if (m) m.visible = !off; f.steel(!off); };

export class Night {
  constructor(g, leg) {
    this.g = g; this.B = g.boss; this.leg = leg; this.t = 0; this.done = {}; this.idle = true; this.ally = null; this.death = null; this.chain = null; this.wolf = null; this.end = null; this.first = null; this.again = !!leg?.at || g.walked.has('pro_night'); this.stage_ = !leg?.at; this.fc = new FlameChain(g.scene); this.own = []; young(g); g.walked.add('pro_star');
  }
  get entering() { return this.stage_; }
  /** the camera is the task's only while a scene plays */
  get staged() { return this.stage_ || !!this.end; }
  hit() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** the figures of the two who came with him, and Ekklai ready to fight */
  build() {
    const g = this.g; this.built = 1; const E = this.ally = friend(g, 'ekklai'); E.pos.set(3.2, 0, 2.2); E.yaw = Math.PI; E.clips = playerClips('katana', 'ekklai'); E.cool = 2; E.st = 'move'; E.t = 0; if (this.B.phase) E.gone = true;
    const M = this.mizu = friend(g, 'mizu'); M.pos.set(-7.5, 0, 7); M.yaw = 2.3;
    const F = this.first = { fig: g.figs.nightslasher, an: new Animator(NF, STYLE.nightslasher), pos: V(0, 0, -5.5), yaw: 0, gone: true }; g.scene.add(F.fig.group); F.fig.group.visible = false;
  }
  morph(on) {
    const g = this.g, B = this.B; if (on === !!this.wolf?.on) return; if (!this.wolf) { const fig = g.figs.nswolf; g.scene.add(fig.group); this.wolf = { fig }; } const W = this.wolf; W.on = on; W.fig.group.visible = on; W.fig.snap = on; bare(B.fig, on); if (on) B.trail?.clear(); g.fx.puff(B.pos.clone().setY(1), '#07060c', 12, 1.5, 2.4, .9); g.audio.vanish(); if (on) g.audio.roar();
  }
  step(dt) {
    const g = this.g, B = this.B, P = g.player; if (!this.built) this.build(); if (this.end) return this.shatter(dt); if (this.stage_) return this.enter(dt); if (g.over) return; this.t += dt;
    if (this.chain) { const C = this.chain; C.t += dt; const k = C.t < .3 ? C.t / .3 : 1 - smooth(.55, .9, C.t); this.fc.update(dt); this.fc.set(B.rig.world('haL'), C.to, k); if (C.t > .9) { this.fc.set(C.to, C.to, 0); this.chain = null; } }
    if (this.wolf?.on && !(B.st === 'attack' && B.aid === 'wolf')) this.morph(false);
    if ((B.st === 'phase' || B.phase > 0) && !this.death && this.ally && !this.ally.gone) this.die();
    if (this.death) this.dying(dt); else this.fight(dt);
  }
  /** Ekklai keeps to the far side of the enemy, and steps in to cut */
  fight(dt) {
    const g = this.g, B = this.B, E = this.ally; if (E.gone) return; E.t += dt; E.cool -= dt; const d = V(B.pos.x - E.pos.x, 0, B.pos.z - E.pos.z), L = d.length();
    let v = V(); if (E.st === 'move') {
      const a = Math.atan2(B.pos.x - g.player.pos.x, B.pos.z - g.player.pos.z) + .7, want = E.cool < 0 ? B.pos.clone().addScaledVector(d.clone().normalize(), -1.9) : B.pos.clone().addScaledVector(yawDir(a), 3.2), q = want.sub(E.pos).setY(0), m = q.length(); if (m > .2) v = q.multiplyScalar(Math.min(E.cool < 0 ? 5.5 : 3.6, m * 4) / m); E.yaw = turnTo(E.yaw, Math.atan2(d.x, d.z), 9 * dt);
      if (E.cool < 0 && L < 2.4 && B.hittable && B.st !== 'phase') { E.st = 'cut'; E.t = 0; E.hit = 0; E.i = Math.random() * 3 | 0; E.an.play(E.clips['l' + (E.i + 1)]); g.audio.swing(0); }
    } else { if (!E.hit && E.t > .26) { E.hit = 1; if (L < 3 && B.hittable && B.hp > B.maxHp * .05) { B.damage(34, 1.5, {}); g.fx.sparks(B.hitPoint(E.pos), '#cfe0ff', 8, 8); g.audio.noise(.06, .2, 1800, 500, { Q: 1 }); } } if (E.t > .7) { E.st = 'move'; E.cool = rand(1.4, 2.8); E.an.stop(.2); } }
    E.pos.addScaledVector(v, dt); const r = Math.hypot(E.pos.x, E.pos.z), l = g.arenaR - .6; if (r > l) E.pos.multiplyScalar(l / r); E.vel = v;
  }
  /** his own blade, run through him, in black flames; then only ash */
  die() {
    const g = this.g, B = this.B, E = this.ally, D = this.death = { t: 0 }; E.st = 'dead'; E.vel = V(); E.pos.copy(B.pos).addScaledVector(yawDir(B.yaw), 1.5); const l = g.arenaR - .8; if (E.pos.length() > l) E.pos.setLength(l); E.yaw = Math.atan2(B.pos.x - E.pos.x, B.pos.z - E.pos.z); E.an.play(E.clips.die, { rate: .6 }); E.fig.steel(false);
    if (E.fig.wm) { const k = D.blade = new THREE.Mesh(E.fig.wm.geometry, E.fig.wm.material); k.scale.setScalar(E.fig.rig.scale); k.layers.enable(1); g.scene.add(k); this.own.push(k); }
    B.pos.copy(E.pos).addScaledVector(yawDir(E.yaw), 1.5); B.yaw = Math.atan2(E.pos.x - B.pos.x, E.pos.z - B.pos.z); g.slow(.3, 1.2); g.shake(.5); g.audio.break_(); g.audio.tone(70, 40, 2.6, .35, 'sine', { a: .1, wet: .8 }); g.hud.talk(HEROES.shinkai.name, 'Ekklai!'); this.hush = 2.4;
  }
  dying(dt) {
    const g = this.g, E = this.ally, D = this.death; D.t += dt; if (this.hush > 0 && (this.hush -= dt) <= 0) g.hud.talk(); if (E.gone) return; const c = E.fig.rig.world('chest');
    if (D.blade) { const d = yawDir(E.yaw); D.blade.position.copy(c).addScaledVector(d, -.55); D.blade.quaternion.setFromUnitVectors(V(0, 1, 0), d); }
    if (D.t > .5) { if (Math.random() < dt * 34) g.fx.puff(c.clone().add(V(rand(-.3, .3), rand(-.4, .2), rand(-.3, .3))), '#08060c', 1, .6, 1.4, 1.8, 1); if (Math.random() < dt * 14) g.fx.sparks(c, '#7a1020', 3, 3, { dir: V(0, 1, 0), life: .8 }); }
    E.fig.u.uDissolve.value = clamp((D.t - 2) / 2.2); if (D.t > 4.4) { E.gone = true; E.fig.group.visible = false; D.blade && (D.blade.visible = false); g.fx.puff(c, '#4a464c', 14, 1.4, 1.6, -.3, 1.4); }
  }
  // ---- it takes shape ----
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, F = this.first, t = this.t += dt, short = this.again, K = short ? .1 : 1; g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = Math.PI; g.camYaw = Math.PI; B.seize('scene'); B.gone = true; B.inv = true; B.pos.set(0, 0, -5.5); B.yaw = 0; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    B.gone = !this.done.swap; if (short) { this.once('swap', .2, () => this.swap()); this.once('go', .9, () => this.go()); return; }
    this.once('bolt', 1.0, () => { const q = V(0, .1, -5.5); g.fx.bolt(q.clone().setY(16), q, '#4aa0ff', .35, .5, 1.6); g.fx.ring(BLUE, q, .3, 9, .7, { w: .2 }); g.impact(.7, '#cfe4ff', q.clone().setY(2)); g.shake(.7); g.audio.boom(1.3); g.audio.zap(1.2); lights.flash(q.clone().setY(2), BLUE, 24, .8, 2); });
    this.once('form', 1.3, () => { F.gone = false; F.an.play(nightslasherClips.intro); this.smoke = new Smoke(g.scene); g.hud.talk('Ekklai', 'O que é aquilo?'); });
    this.once('forge', 4.0, () => { F.an.play(nightslasherClips.forge); g.hud.talk(); g.audio.roar(); });
    this.once('swap', 5.25, () => this.swap());
    this.once('look', 6.4, () => g.hud.talk('Mizu', 'Ele fez uma espada do nada.'));
    this.once('go', 8.0, () => this.go());
  }
  swap() { const g = this.g, B = this.B, F = this.first; this.done.swap = 1; F.gone = true; F.fig.group.visible = false; if (this.smoke) this.smoke.rate = 0; B.gone = false; B.pos.set(0, 0, -5.5); B.yaw = 0; B.set('intro', 'intro'); g.impact(.6, '#ffd0d8', V(0, 1.4, -5.5)); g.shake(.4); g.audio.glass(1); }
  go() { const g = this.g, B = this.B; this.stage_ = false; this.t = 0; g.walked.add('pro_night'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.gone = false; B.set('idle'); B.an.stop(.3); B.wait = 1; g.audio.music(1); g.hud.phaseCard(...B.C.phases[B.phase]); g.input.flush(); }
  /** skipTo() and a phase taken up again: he is already there and Ekklai is gone */
  resume(n) { if (n) { this.done.swap = 1; this.stage_ = false; if (this.ally) { this.ally.gone = true; this.ally.fig.group.visible = false; } } }
  // ---- the end ----
  won() {
    const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.over = 'exit'; g.endT = 0; g.hud.cine(true); this.morph(false); this.fc.set(V(), V(), 0); this.chain = null; this.end = { t: 0 }; g.audio.music(-1);
  }
  shatter(dt) {
    const g = this.g, B = this.B, E = this.end; E.t += dt; const t = E.t, once = (k, at, fn) => this.once('e' + k, at, fn, t);
    once('bolt', .5, () => { const n = B.rig.world('neck'); for (let i = 0; i < 4; i++) g.fx.bolt(n.clone().add(V(rand(-5, 5), 9, rand(-3, 3))), n, '#ffe86a', .12, .5, 1); g.fx.star(n, '#fff3b0', 4, .3, 3); g.audio.zap(1.4); g.audio.boom(1); g.shake(.6); g.impact(.8, '#fff8d0', n); });
    once('break', 1.3, () => { this.glass = new Shatter(B.fig, g.scene); B.gone = true; g.audio.glass(1.6); g.shake(.5); });
    this.glass?.update(dt); once('out', 3.2, () => g.arena.setPhase(0));
    once('red', 4.6, () => { const fig = g.figs.redcloak; g.scene.add(fig.group); this.being = new Vanishing(fig); this.being.go(V(-9, 0, -4), V(-2, 0, -2)); g.audio.vanish(); lights.flash(V(-2, 1.5, -2), '#38a8ff', 18, 1, 1.6); });
    once('musashi', 5.4, () => { const M = this.musashi = friend(g, 'musashi'); M.pos.set(-1.8, 0, -1.8); M.yaw = Math.atan2(g.player.pos.x + 1.8, g.player.pos.z + 1.8); g.fx.ring('#38a8ff', M.pos, .2, 2.4, .6, { w: .14 }); });
    once('who', 6.4, () => g.hud.talk(HEROES.shinkai.name, 'Quem é você?'));
    if (this.being) this.beingOn = this.being.step(dt);
    once('dark', 8.6, () => g.hud.dark(true)); once('end', 9.6, () => { g.hud.talk(); this.ready = true; });
  }
  frame() { return !!this.ready; }
  next() { return null; }
  card() { return { title: 'A floresta se apaga', line: 'O Nightslasher vira cinza. Ekklai ficou na árvore.', rank: 1 }; }
  cam() {
    const g = this.g, B = this.B, t = this.end ? this.end.t : this.t;
    if (this.end) { if (t < 4.4) return { pos: B.pos.clone().add(V(2.4, 1.5, 3.4)), look: B.pos.clone().setY(1.3), fov: 44, kp: t < .1 ? 60 : 3 }; return { pos: V(1.6, 1.8, 4.0), look: V(-1.6, 1.0, -2), fov: 46, kp: 3 }; }
    if (t < 1.0) return { pos: V(3.4, 2.2, 8.5), look: V(0, 1.6, -5.5), fov: 48, kp: t < .1 ? 400 : 4 }; if (t < 4.0) return { pos: V(1.6, 1.4, -.8), look: V(0, 1.3, -5.5), fov: 44, kp: 4 }; if (t < 6.4) return { pos: V(-2.0, 1.1, -1.4), look: V(0, 1.6, -5.5), fov: 46, kp: 5 }; return { pos: V(2.8, 1.9, 9), look: V(0, 1.4, -3), fov: 52, kp: 4 };
  }
  render(dt) {
    const g = this.g, W = this.wolf, B = this.B; if (!this.built) return;
    if (!this.ally.gone) draw(this.ally, g, dt, this.ally.vel); draw(this.mizu, g, dt);
    if (!this.first.gone) { const F = this.first; draw(F, g, dt); this.smoke?.step(dt, F.fig.rig.pos); } else this.smoke?.step(dt, B.pos);
    if (W?.on) { const f = W.fig; f.rig.pos.copy(B.pos); f.rig.yaw = B.yaw; f.boss = B; f.update(dt); }
    if (this.musashi) draw(this.musashi, g, dt);
    if (this.being) { const F = this.being.fig; if (this.being.t < this.being.life) F.update(dt, POSES.redcloak); else F.group.visible = false; }
  }
  dispose() {
    const g = this.g; this.morph(false); for (const k of this.own) k.removeFromParent(); this.fc.dispose(); this.smoke?.dispose(); this.glass?.dispose(); for (const a of [this.ally, this.mizu, this.first, this.musashi, this.being]) if (a) { a.fig.group.visible = false; a.fig.u.uDissolve.value = 0; } this.ally?.fig.steel(true); if (this.wolf) this.wolf.fig.group.visible = false; g.hud.cine(false); g.hud.talk(); g.cine = false; this.B.gone = false; this.built = 0;
  }
}

// ---- the entries ----
const tune = (o, hp, extra = {}) => { Object.assign(o.tune, { phaseHp: hp, ...extra }); return o; };
const lose = (title, ...tips) => [title, tips];
const PLAIN = { battle: 1, part: 1, clips: {}, stance: NSB, style: STYLE.nsblade, opener: [[]], aura: [0, 0, 0], tune: {}, phases: [['', '']], attacks: {}, arena: 'arvore' };
export const PROLOGO_A = {
  nightslasher: {
    ...tune(creature({ name: 'Nightslasher', figure: undefined, clips: nightslasherClips, stance: NF, style: STYLE.nightslasher, attacks: {}, arena: 'domino', title: 'A floresta sob a cúpula', phases: [['Prólogo A', 'A floresta sob a cúpula']] }), [3000]), art: undefined, solo: 1, only: 'shinkai', task: Opening,
    then: ['pro_shinkai14', 'ekklai', 'mizu', 'musashi', 'redcloak', 'golem', 'voidwolf', 'redfury', 'nsblade', 'nswolf'], legs: ['domino', 'dominoStreet', 'ponte', 'trilhaCogumelos', 'subidaArvore', 'cogumelos', 'cachoeira', 'arvore'],
  },
  voidwolf: tune(creature({ name: 'Lobo do Void', title: 'Prólogo A', phases: [['Ele fareja vocês', 'Lobo do Void']], figure: PROLOGUE_BODIES.voidwolf, own: BODY, clips: stills({ orb: 2, rush: 1.7, sniff: 1.7 }), attacks: WOLF_ATTACKS, fallback: 'orb', special: 'orb', arena: 'cogumelos', art: undefined, eye: 1.3, wide: 1.4, aura: [0, .5, .25], task: Meet, lose: lose('O faro dele é melhor', 'As esferas se dividem em três e perseguem: apare uma a uma ou role para o lado.', 'A investida dele pode ser aparada.') }), [1700], { gap: [[.7, 1.2]] }),
  redfury: tune(creature({ name: 'Red Fury', title: 'Prólogo A', phases: [['Ele fica invisível', 'Red Fury']], clips: { ...redfuryClips, stalk: redfuryClips.pounce }, stance: RFS, style: STYLE.redfury, blade: 1, attacks: FURY_ATTACKS, fallback: 'claws', special: 'stalk', arena: 'cachoeira', art: undefined, task: Meet, lose: lose('Ele veio por trás', 'Quando ele sumir, espere o ataque pelas costas.', 'O planar pode ser aparado.') }), [2100], { gap: [[.6, 1.0]] }),
  nsblade: tune(creature({ name: 'Nightslasher', clips: { ...nsbladeClips, wolf: still(1.9) }, own: { leave() { } }, stance: NSB, style: STYLE.nsblade, blade: 1, attacks: NIGHT_ATTACKS, fallback: 'twin', special: 'wolf', arena: 'arvore', art: undefined, task: Night, counter: ['twin', 'twin'], title: 'Nightslasher', phases: [['Guardião de artefatos amaldiçoados', 'Nightslasher'], ['Ekklai caiu', 'A árvore em chamas']], opener: [[], ['dash', 'wall']], aura: [.6, .05, .1], eye: 1.8,
    lose: ['A árvore queima sobre você', ['Apare os dois cortes em sequência. A corrente também pode ser aparada.', 'O arremesso e a queda da parede não se aparam: esquive. A forma de lobo ataca duas vezes.']] }), [2300, 2700], { gap: [[.7, 1.1], [.45, .8]], rate: [1, 1.1] }),
  pro_shinkai14: { ...PLAIN, figure: () => youngShinkai() },
};
PROLOGO_A.golem = { ...PLAIN, figure: PROLOGUE_BODIES.golem };
PROLOGO_A.nswolf = { ...PLAIN, figure: PROLOGUE_BODIES.nswolf };
