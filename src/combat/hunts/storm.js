// The last case: the Thunderbird gone black, over a village in Dakota. Its eye is the weak place.
//   the street   feathers like iron: the eye only opens when it is staggered (parry the last blow of a string), and then every blow goes in twice over. Its lightning brings the water towers down
//   the sky      the golden bird of the mine comes back for him. On its back: fly out of the lightning, parry the dive as the ring closes, and drive the blade into the eye
import { V, clamp, rand, pick, yawDir, smooth, lerp, damp } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close, wipe } from './save.js'; import { saddle, unseat } from '../mount.js';
import { TOWERS } from '../../world/hunts/dakota.js'; import { Thunderbird, GOLDEN } from '../../characters/hunts/birds.js'; import { lights } from '../../vfx/vfx.js'; import { BIRD_ATTACKS } from './mine.js';
const T = () => TUNE.hunts.storm, VOLT = '#ff4a5a', GVOLT = '#ffe066';

/** one of its bolts goes for a water tower */
const tower = (B, g) => g.task?.strikeTower();
const bolts = n => (B, g) => { for (let i = 0; i < n; i++) { const P = g.player, p = P.pos.clone().addScaledVector(P.vel, i % 2 ? .5 : .1); if (i > 1) p.add(V(rand(-5, 5), 0, rand(-5, 5))); g.rift(p, 1.8, .8 + i * .18, 16); } g.arena.thunder?.(1.3); };
export const RAVEN_ATTACKS = { ...BIRD_ATTACKS, storm: { hits: [], cues: [[.55, bolts(5)], [1.0, tower]], range: [0, 30], w: [2.2] }, lanes: { hits: [], center: 1, lanes: { t: .9, n: 5, gap: .5 }, range: [0, 30], w: [1.2] } };

export class StormHunt extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'O olho'; this.k = 0; this.text = 'Fechado'; this.mode = 'intro'; this.fallen = 0; this.strikes = 0; g.arena.wreck(-1); this.gold = g.goldbird ||= new Thunderbird(GOLDEN, .95); this.add(this.gold.group); this.gold.group.visible = false; this.gpos = V(0, 20, 30); this.ride = { x: 0, y: 0 }; }
  begin() {
    const g = this.g, P = g.player, B = this.B; this.away(); P.pos.set(0, 0, 5); P.yaw = Math.PI; g.camYaw = Math.PI; if ((g.huntSeen ||= {}).sky) { this.mode = 'fight'; this.solo = false; B.gone = false; B.fig.group.visible = true; B.hp = B.hpGhost = B.maxHp * T().half; this.boss_ = 1; return this.ascend(); }
    if (g.huntSeen.storm) return this.wake(); this.mode = 'intro'; g.cine = true; g.hud.cine(true); g.audio.music(-1); g.hud.phaseCard('A Tempestade Negra', 'Um vilarejo em Dakota');
    this.shot(6.2, t => ({ pos: V(2.5, 1.6 + t * .15, 9), look: V(0, 3 + smooth(2, 4.5, t) * 6, -8), fov: 54 })); this.later(.8, () => this.say('', 'Ninguém na rua. Estão todos nos porões.')); this.later(2.6, () => { this.strikeTower(); }); this.later(3.6, () => { B.gone = false; B.fig.group.visible = true; B.pos.set(0, 0, -9); B.yaw = 0; B.alt = 14; g.audio.roar(); g.audio.thunder?.(1.4); g.shake(.7); this.falling = 14; }); this.later(6.2, () => this.wake());
  }
  wake() {
    const g = this.g, B = this.B; g.huntSeen.storm = 1; this.mode = 'fight'; this.falling = 0; B.alt = 0; this.fight('O Pássaro-Trovão Negro', 'O olho é o ponto fraco'); this.loose(V(0, 0, -7), 0, 1.6); B.queue = ['storm']; this.say('', 'Olha os olhos dele. Vermelhos feito brasa. Mira no olho.', 2.6);
  }
  strikeTower() {
    const g = this.g, f = g.fx, i = [0, 1, 2].filter(k => !(this.fallen & 1 << k)); if (!i.length) return; const k = pick(i), p = TOWERS[k]; this.fallen |= 1 << k; const mark = p.clone(); f.ring(RED, mark, 3.4, 3.4, .9, { w: .12, pow: 1.6 }); f.ring(RED, mark, 0, 3.4, .9, { w: .5, pow: .9 }); g.audio.tell(1);
    this.later(.9, () => { for (let n = 0; n < 3; n++) f.bolt(p.clone().setY(30).add(V(rand(-3, 3), 0, rand(-3, 3))), p.clone().setY(5.5), VOLT, .3, .45, 1.6); g.arena.wreck(k); g.arena.thunder(1.6); f.chunks(p.clone().setY(4), 46, 13, '#7a5a40'); f.chunks(p.clone().setY(6), 24, 10, '#4a3a30'); f.puff(p.clone().setY(1.5), '#8a7a68', 26, 2.4, 7, 1, 1.4); f.flames(p.clone().setY(.4), 2.2, 34); g.audio.boom(1.5); g.audio.zap(1.4); g.shake(.9); lights.flash(p.clone().setY(4), VOLT, 34, .6, 2); const P = g.player; if (this.mode === 'fight' && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 3.4) P.receive({ kind: 'r', dmg: 20, heavy: 1, src: p.clone() }); });
  }
  /** open when it cannot guard it */
  get eye() { return ['broken', 'recoil', 'exec', 'stagger', 'crumple', 'down', 'wall'].includes(this.B.st); }
  run(dt) {
    this.once('in', 0, () => this.begin()); const g = this.g, P = g.player, B = this.B, f = g.fx;
    if (this.mode === 'intro') { if (this.falling > 0) { this.falling = Math.max(0, this.falling - dt * 12); B.alt = this.falling; } else if (B.gone) this.away(); return; }
    if (this.mode === 'sky') return this.fly(dt);
    const open = this.eye; this.k = open ? 1 : clamp(B.posture / 100); this.label = 'O olho'; this.text = open ? 'Aberto: ataque!' : 'Apare para abrir'; if (open && Math.random() < dt * 9) f.star(B.rig.world('head'), '#ff2a2a', 1.6, .14, 3);
    if (B.hp < B.maxHp * T().half) this.ascend();
  }
  /** the golden bird comes for him */
  ascend() {
    const g = this.g, B = this.B, P = g.player, f = g.fx; this.mode = 'sky'; g.huntSeen.sky = 1; B.clearHaz(); g.clearHazards(); B.dead = false; B.execReady = false; B.seize('scene'); B.inv = false; this.solo = false; this.tA = 0; this.gold.group.visible = true; this.gpos.set(P.pos.x + 3, 16, P.pos.z + 26); this.rider = null; this.from = V(B.pos.x, B.alt, B.pos.z); this.ride.x = this.ride.y = 0; this.atk_ = null; this.next_ = 6.5; this.boltT = 7; this.shoot_ = 0; g.cine = true; g.hud.cine(true); g.arena.setPhase(2); g.audio.music(3); g.audio.roar(); this.lines([['', 'Esse grito. É o da mina.', 2.2], ['', 'Ele voltou. Certo: lá vamos nós para cima.', 2.2]]);
  }
  mountUp() {
    const g = this.g, P = g.player, self = this; this.rider = P; g.duel.p?.end(); g.duel.p = null; const D = this.D ||= { get yaw() { return self.gyaw; }, lean: [0, 0], perch: up => self.gpos.clone().add(V(0, 2.55 + up, 0)) }; saddle(P, D, dt => { P.time += dt; P.t += dt; P.inv = Math.max(0, P.inv - dt); P.artTimers(dt); P.an.rate = 1; }); P.hp = Math.max(P.hp, 70); g.hud.kk = null; g.fx.ring(P.pal.a, this.gpos.clone().add(V(0, 2, 0)), .4, 4, .5, { w: .15 }); g.audio.dodge();
  }
  get keys() { return this.mode === 'sky' ? [['move', 'Voar'], ['light', 'Raio do pássaro dourado'], ['parry', 'Aparar o mergulho'], ['heavy', 'Cravar no olho']] : super.keys; }
  hurt(d) { const g = this.g, P = g.player; if (P.inv > 0) return; P.damage(d * g.diff.dmg); P.inv = .7; g.audio.hurt(); g.shake(.5); g.impact(.3, '#ff3040'); P.fig.flash('#ff2a3c', 1, 8); if (P.hp <= 0) { this.noRise = 1; unseat(P); P.alt = 0; P.set('dead', 'die'); this.rider = null; g.onDeath(); } }
  fly(dt) {
    const g = this.g, B = this.B, f = g.fx, I = g.input, t = this.tA += dt, H = T().sky; const rise = smooth(1.2, 4.2, t); this.gyaw = Math.PI;
    // the gold one swoops in, takes him up, and the two of them climb
    if (t < 1.6) this.gpos.lerp(V(g.player.pos.x, -.6, g.player.pos.z), 1 - Math.exp(-4 * dt)); else { if (this.rider !== g.player) this.mountUp(); const free = t > 4.2; if (free) { this.ride.x = clamp(this.ride.x + I.move.x * H.speed * dt, -H.box[0], H.box[0]); this.ride.y = clamp(this.ride.y + I.move.y * H.speed * .7 * dt, -H.box[1], H.box[1]); } const want = V(this.ride.x, lerp(0, 17, rise) + this.ride.y, lerp(3, 4, rise)); this.gpos.lerp(want, 1 - Math.exp(-7 * dt)); this.D.lean = [-this.ride.y * 1.5 - (1 - smooth(3.5, 4.5, t)) * 16 * rise, -I.move.x * 16 * (free ? 1 : 0)]; }
    // the black one, ahead
    const A = this.atk_, home = V(Math.sin(this.tA * .55) * 6.5, 17 + Math.sin(this.tA * .9) * 2.2, -13); let at = home, face = 0;
    if (A?.k === 'dive') { A.t += dt; const u = A.t / A.len; at = home.clone().lerp(this.gpos.clone().add(V(0, 0, -3.4)), smooth(0, 1, clamp(u))); this.beat = { key: 'parry', t: A.t, max: A.len, i: A.i, gap: 0, aim: 0 }; if (I.buffered('parry', .1)) { I.consume('parry'); const ok = u > H.window && u < 1.04; g.hud.ink.hit(ok); if (ok) this.parried_(); else { A.miss = 1; g.audio.swing(0); } } if (this.atk_ === A && u > 1.06) { this.atk_ = null; this.beat = null; this.hurt(H.dive); this.next_ = 3.4; } }
    else if (A?.k === 'open') { A.t += dt; at = this.gpos.clone().add(V(0, -.3, -4.6)); this.beat = { key: 'heavy', t: A.t, max: A.len, i: A.i, gap: 0 }; const u = A.t / A.len; if (I.buffered('heavy', .1)) { I.consume('heavy'); const ok = u > H.window && u < 1.06; g.hud.ink.hit(ok); if (ok) this.stab(); else this.slip_(); } else if (u > 1.08) { g.hud.ink.hit(false); this.slip_(); } }
    else if (A?.k === 'fall') { A.t += dt; at = V(0, lerp(17, -4, smooth(.3, 3, A.t)), -13); if (Math.random() < dt * 40) f.puff(B.rig.world('chest'), Math.random() < .5 ? '#1a1420' : '#6a1424', 2, 1.4, 1, .4); }
    else if (t > 4.2) { if ((this.next_ -= dt) < 0) { this.atk_ = { k: 'dive', t: 0, len: H.len, i: this.dives = (this.dives || 0) + 1 }; g.audio.tell(0); g.audio.roar(); }
      if ((this.boltT -= dt) < 0) { this.boltT = H.every * (this.strikes ? .75 : 1); this.bolt(); } }
    const k = 1 - Math.exp(-(A?.k === 'dive' ? 12 : 4) * dt); this.from.lerp(at, t < 1.2 ? 0 : k); B.pos.set(this.from.x, 0, this.from.z); B.alt = this.from.y - (A?.k === 'fall' ? 0 : 1); B.yaw = face; B.vel.set(0, 0, 0);
    // the gold one's own lightning
    this.shoot_ -= dt; if (t > 4.2 && I.held('light') && this.shoot_ <= 0 && A?.k !== 'fall') { this.shoot_ = .34; const from = this.gpos.clone().add(V(rand(-1, 1), 1.9, -1.6)), to = B.rig.world('chest'); f.bolt(from, to, GVOLT, .12, .16, .8); f.sparks(to, GVOLT, 8, 9); g.audio.zap(.3); B.hp = Math.max(B.maxHp * .08, B.hp - H.zap); B.fig.flash('#ffffff', .6, 14); g.dealt += H.zap; }
    this.k = this.strikes / 3; this.label = 'O olho'; this.text = A?.k === 'open' ? 'Golpeie!' : A?.k === 'dive' ? 'Apare o mergulho' : `Acertos: ${this.strikes} de 3`; if (t < 4.2) this.text = 'Subindo';
    if (t > 4.2 && !this.flown) { this.flown = 1; g.cine = false; g.hud.cine(false); g.input.flush(); g.hud.phaseCard('No pássaro dourado', 'Apare o mergulho. Golpeie o olho'); }
    I.consume('dodge'); I.consume('ult');
  }
  bolt() {
    const g = this.g, f = g.fx, p = this.gpos.clone().add(V(rand(-.5, .5), 2.4, 0)), view = g.cam.position.clone().sub(p).normalize(); f.ring(RED, p, 2.4, .7, .85, { w: .12, pow: 2, up: true, face: view }); f.ring(RED, p, .1, .7, .85, { w: .5, up: true, face: view }); g.audio.tell(1);
    this.later(.85, () => { if (this.mode !== 'sky') return; const m = this.B.rig.world('head'); f.bolt(m, p, VOLT, .22, .3, 1.4); f.bolt(m, p, '#ffffff', .08, .22, 1); lights.flash(p, VOLT, 20, .35, 1.6); g.audio.zap(1); g.arena.thunder(.9); const q = this.gpos; if (Math.hypot(q.x - p.x, q.y + 2.4 - p.y) < 1.7) this.hurt(T().sky.bolt); });
  }
  parried_() { const g = this.g, f = g.fx, p = this.B.rig.world('head'); this.atk_ = { k: 'open', t: 0, len: T().sky.len * .8, i: this.atk_.i + 100 }; this.beat = null; f.star(p, '#ffe0a0', 4, .2, 3); f.sparks(p, GVOLT, 40, 13); g.audio.parry(1); g.hitstop(.14); g.slow(.35, .9); g.shake(.5); g.hud.call('Aparada perfeita. O olho!', '#ffd27a'); g.player.stats.perfect++; g.player.stats.parries++; g.input.flush(); }
  slip_() { this.atk_ = null; this.beat = null; this.next_ = 3.6; this.g.hud.call('Ele se afasta', '#d9cfc4', 1); }
  stab() {
    const g = this.g, f = g.fx, B = this.B, p = B.rig.world('head'), P = g.player; this.strikes++; this.beat = null; this.atk_ = null; this.next_ = 4; P.an.play(P.clips.heavy || P.clips.l1, { rate: 1.3 }); f.star(p, '#ff2a2a', 5, .3, 3.4); f.sparks(p, '#ff4a4a', 60, 16, { life: 1 }); f.bolt(this.gpos.clone().add(V(0, 2.5, 0)), p, GVOLT, .3, .35, 1); g.impact(1, '#ffffff', p); g.hitstop(.25); g.slow(.25, 1); g.shake(1); g.audio.boom(1.2); g.audio.glass(1.2); B.hp = Math.max(1, B.hp - B.maxHp * T().half / 3 * 1.02); B.fig.flash('#ff2a2a', 1, 4); g.hud.call(this.strikes < 3 ? 'No olho' : 'O vermelho se apaga', '#ffd27a');
    if (this.strikes >= 3) this.fall_();
  }
  fall_() {
    const g = this.g, B = this.B; this.atk_ = { k: 'fall', t: 0 }; this.beat = null; B.hp = 0; g.audio.roar(); g.audio.music(-1); this.say('', 'Lá vai ele. Calma, agora. Calma.', 3); this.later(1.2, () => { g.fx.burst(B.rig.world('chest'), { a: '#ff2a3c', b: '#14101a', hot: '#ffd0d0', style: 1 }, 2.6); g.audio.boom(1.6); g.arena.calm?.(); });
    this.later(3.2, () => { close('storm'); this.final = 1; this.end({ hold: 4.6, card: ['A tempestade se desfaz', 'Nada mais na parede'], line: 'Esse era o último. O dourado já está indo para casa.' }); });
  }
  closing(dt) { this.gpos.z -= dt * 6; this.gpos.y += dt * 1.4; }
  won() { if (this.mode === 'fight') { this.B.dead = false; this.B.hp = this.B.maxHp * T().half * .98; this.ascend(); } }
  cam() {
    if (this.mode === 'sky' && this.tA > 1.6) { const u = smooth(1.6, 4.2, this.tA), p = this.gpos, B = this.B; if (this.out) return { pos: p.clone().add(V(5, 4, 9)), look: p.clone().add(V(0, 1, -4)), fov: 56, kp: 3 }; return { pos: p.clone().add(V(-p.x * .25, 4.4 + (1 - u) * 2, 8.6)), look: V(p.x * .45 + B.pos.x * .25, p.y + 1.6, p.z - 9), fov: 58, kp: 9 }; }
    return super.cam();
  }
  get staged() { return this.mode === 'sky' || super.staged; }
  next() { return null; }
  card() { const p = this.g.player; wipe(); return { title: 'O mural está vazio', line: 'Seis casos, e o último deles está voando para casa.', rows: [['Vida restante', Math.ceil(p.hp)]], rank: 1 }; }
  render(dt) { const G = this.gold; if (!G.group.visible) return; G.rig.pos.copy(this.gpos); G.rig.yaw = this.gyaw ?? Math.PI; G.update(dt); if (this.rider && this.mode !== 'sky') unseat(this.rider); }
  dispose() { unseat(this.g.player); if (this.rider) unseat(this.rider); super.dispose(); }
}
/** feathers like iron everywhere but the eye */
export const FEATHERS = { damage(d, post, o) { const t = this.g.task, S = TUNE.hunts.storm; Object.getPrototypeOf(this).damage.call(this, d * (t?.eye ? S.eye : S.hide), post, o); } };
