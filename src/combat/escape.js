// Last part of the Ritual of Ouroboros: down the falling tower with the blood at his heels, through the portal and into the bunker. Nobody to fight, only a way to run.
// Escape and Refuge are tasks like Ritual (see ritual.js). solo: the boss's bars are hidden, only the task's own bar stays. prompt: a hint over the HUD, "action|text". pace: how much faster the hero runs.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, yawDir, smooth, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { STAIR, END, GAPS, portalM } from '../world/descent.js'; import { rock } from '../world/arena.js'; import { celEnv, prep } from '../render/cel.js';
const T = () => TUNE.escape, BLOOD = PAL.azazel, RED = '#ff2a3c', JUMPS = ['hop', 'dodge', 'cdash'], M = STAIR.mid;
/** bars of tentacles that shut one side of the stair: [angle, 1 = the wall side, -1 = the open side] */
export const BARS = [[4.6, 1], [7.4, -1], [9.9, 1], [10.35, -1], [12.4, -1], [14.5, 1], [16.4, -1], [16.8, 1], [18.4, 1]];
export class Escape {
  constructor(g, leg) {
    this.g = g; this.leg = leg; this.solo = true; this.label = 'Fuga'; this.k = 0; this.state = 'run'; this.pace = T().pace; this.t = 0; this.c = .1 - 9 / M; this.next_ = 2.2; this.done = {}; this.lift = []; this.bars = BARS.map(([a, s]) => ({ a, s })); this.k_ = 0; this.stones = 0; this.hurtT = 0; this.lesson = ['Soterrado', 'Continue correndo. Esquive para saltar os vãos, fique fora dos círculos e siga pelo lado livre quando o sangue fechar o outro.'];
    const B = g.boss, P = g.player; B.gone = true; B.inv = true; B.seize('scene'); g.lock = false; this.tr = g.arena.track; this.tr.reset(); P.alt = 0; this.tr.at(.1, M, P.pos); const d = this.tr.dir(); P.yaw = Math.atan2(d.x, d.z); g.camYaw = P.yaw;
  }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** effects that belong to a place on the stair ride up with it */
  pin(o, a, y = 0) { this.lift.push({ o, a, y }); return o; }
  spike(a, r, h, w, life, lean) { const q = this.tr.at(a, r); return this.pin(this.g.fx.tentacle(q, h, w, life, lean ?? rand(TAU)), a, -.05); }
  step(dt) {
    const g = this.g, P = g.player, tr = this.tr, E = T(), B = g.boss; B.gone = true; if (B.st !== 'scene') B.seize('scene'); this.t += dt; this.lift = this.lift.filter(q => { q.o.m.position.y = g.arena.yAt(q.a) + q.y; return !q.o.dead && q.o.t < q.o.life; }); if (g.over) return;
    const d = tr.dir(tr.a + .5); tr.at(tr.a + 1.1, M, B.pos); B.alt = 0; // the aim of a rush: always further down
    const want = Math.atan2(d.x, d.z); g.camYaw += Math.atan2(Math.sin(want - g.camYaw), Math.cos(want - g.camYaw)) * (1 - Math.exp(-7 * dt)); g.lock = false;
    this.once('call', .1, () => { g.hud.talk('Azazel', 'Corram, cordeirinhos.'); g.audio.roar(); g.shake(.7); g.audio.music(3); }); this.once('go', 1.5, () => { g.cine = false; g.hud.cine(false); g.input.flush(); g.hud.phaseCard('A torre está desabando', 'Corra'); }); this.once('hush', 3.4, () => g.hud.talk());
    if (this.pit) return this.pitStep(dt);
    // gaps: a dodge or a rush carries him over, anything else drops him
    const G = GAPS.find(([a, w]) => tr.a < a + w + .02 && tr.a > a - .55), jump = JUMPS.includes(P.st) || P.st === 'art' && (P.artId === 'hound' || P.artId === 'ventania'); this.prompt = null; if (G) { const [a, w] = G, near = (a - tr.a) * M; if (near < 4.6 && near > -.1 && !jump) this.prompt = 'jump|Saltar'; if (jump && near < 2.4 || this.leap) { if (!this.leap && (P.vel.dot(tr.dir()) > 0 || P.st === 'cdash')) { this.leap = { from: tr.a, to: Math.max(a + w + .06, tr.a + .12) }; g.audio.dodge(1); } } if (!this.leap && tr.a > a + .012 && tr.a < a + w - .012) return this.fall(a + w); }
    if (this.leap) { const L = this.leap, u = clamp((tr.a - L.from) / (L.to - L.from)); if (u >= 1) { this.leap = null; P.alt = P.valt = 0; g.fx.dustRing(P.pos, 1.8); g.shake(.12); } else { const v = tr.dir().multiplyScalar(E.leap); P.pos.addScaledVector(v, dt); if (P.vel.dot(v) > 0) P.vel.multiplyScalar(.2); tr.hold(P); P.alt = Math.sin(u * Math.PI) * .95; P.valt = 0; P.inv = Math.max(P.inv, .05); if (P.st === 'move') P.vel.copy(v); } }
    this.k = clamp(tr.a / END); this.chase(dt); this.rain(dt); this.shut(dt); if (tr.a > END + .34) this.through();
  }
  fall(to) { const g = this.g, P = g.player; this.pit = { t: 0, to: to + .07 }; P.plunge(); P.stats.hits++; g.combo.reset(); g.audio.hurt(); g.audio.noise(.9, .4, 300, 1400, { Q: .8, a: .2 }); g.hud.call('Errou o salto', '#ff8a90', 1); }
  pitStep(dt) { const g = this.g, P = g.player, p = this.pit, u = clamp((p.t += dt) / .85); P.vel.set(0, 0, 0); if (u < 1) return; this.pit = null; this.tr.a = p.to; this.tr.at(p.to, M, P.pos); this.tr.hold(P); P.alt = P.valt = 0; P.toMove(); P.inv = 1.5; P.fig.u.uFace.value = 0; const d = this.tr.dir(); P.yaw = Math.atan2(d.x, d.z); g.fx.puff(P.pos, '#aab0c4', 8, 1, 3); this.c = Math.min(this.c, p.to - 6 / M); this.bite(T().pit); }
  /** damage that does not stop his legs */
  bite(n) { const g = this.g, P = g.player; P.damage(n * g.diff.dmg); g.post.fx.red = 1; g.shake(.35); g.audio.hurt(); P.fig.flash('#ff8070', .9, 7); if (P.hp <= 0) { P.set('dead', 'die'); g.onDeath(); } }
  /** the blood behind him. It never falls far back, and the stair goes with it */
  chase(dt) {
    const g = this.g, P = g.player, E = T(), tr = this.tr, gap = (tr.a - this.c) * M; if (this.t < .2) return; const v = E.chase * (g.diff.dmg > 1 ? 1.07 : g.diff.dmg < 1 ? .9 : 1) + Math.max(0, gap - E.lead) * 1.4; if (this.t > 1.6 || gap > 5) this.c += v * dt / M; /* it waits until he can run */ this.state = gap < 5.5 ? 'close' : 'run'; if ((this.k_ -= dt) < 0) { this.k_ = .10; for (let i = 0; i < 2; i++) { const r = lerp(STAIR.r0, STAIR.r1, Math.random()), a = this.c - rand(0, 1.6) / M; this.spike(a, r, rand(1.8, 4.2), rand(.18, .36), rand(.7, 1.1), a + Math.PI / 2 + rand(-.5, .5)); } const q = tr.at(this.c, rand(STAIR.r0, STAIR.r1)); q.y = g.arena.yAt(this.c) + .4; g.fx.splash(q, 4, 6); }
    if (gap < 8 && Math.random() < dt * 9) { const wall = Math.random() < .5, a = tr.a + rand(-1.5, 3.5) / M; this.spike(a, wall ? STAIR.r1 + .3 : STAIR.r0 + .1, rand(1.4, 2.6), .2, .9, wall ? a + Math.PI : a); lights.flash(V(P.pos.x, 1, P.pos.z), BLOOD.a, 8, .4, .7); } // they reach past him along both edges when they are near
    const b = g.arena.crumble(this.c - 1.2 / M); if (b) { const q = tr.at(b.a, M); q.y = g.arena.yAt(b.a); g.fx.chunks(q, 10, 7, '#6c738c'); g.fx.puff(q, '#9aa1b8', 4, 1.8, 3, .8, .8); g.audio.boom(clamp(1 - gap / 22, .15, .8)); g.shake(.10); } g.shake(dt * clamp(1.6 - gap / 12, .3, 1.4));
    if (gap < 1.1 && P.inv <= 0) { for (let i = 0; i < 5; i++) this.spike(tr.a - .06, tr.r + rand(-1, 1), rand(2, 3), .22, .7, tr.a + Math.PI / 2); g.audio.splash(1); P.inv = .9; P.stats.hits++; this.c -= E.back / M; P.vel.copy(tr.dir()).multiplyScalar(9); this.bite(E.lash); }
  }
  /** stones: a circle where one is about to land, a little ahead of where he runs */
  rain(dt) { if (this.t < 2.2 || this.tr.a > END - .5 || (this.next_ -= dt) > 0) return; const E = T(), P = this.g.player, u = this.k; this.next_ = lerp(...E.every, u) * rand(.8, 1.2); const v = Math.max(0, P.vel.dot(this.tr.dir())); this.stone(this.tr.a + (v * E.stone.delay + rand(-1, 2.2)) / M, Math.random() < .6 ? this.tr.r + rand(-.6, .6) : rand(STAIR.r0 + 1, STAIR.r1 - 1)); if (u > .45) this.stone(this.tr.a + (v * E.stone.delay + rand(2, 6)) / M, rand(STAIR.r0 + 1, STAIR.r1 - 1)); }
  stone(a, r) {
    const g = this.g, f = g.fx, S = T().stone, p = this.tr.at(a, r), s = rand(.9, 1.4), m = this.mesh(); this.pin(f.ring(RED, p, S.r, S.r, S.delay, { w: .12, pow: 1.6 }), a, .09); this.pin(f.ring(RED, p, 0, S.r, S.delay, { w: .5, pow: .9 }), a, .09); m.scale.setScalar(s); m.rotation.set(rand(6), rand(6), 0); const w = rand(-4, 4);
    const H = g.addHaz({ t: 0, delay: S.delay, a, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < S.r, step: dt => { H.t += dt; const u = H.t / S.delay, y = g.arena.yAt(a); if (u < 1) { m.position.set(p.x, y + .4 + 13 * (1 - u * u), p.z); m.rotation.x += w * dt; return true; } const q = p.clone().setY(y + .2); f.chunks(q, 14, 8, '#7c849c'); f.puff(q, '#aab0c4', 7, 1.5, 4, .6, .8); g.audio.boom(.55); g.shake(.2); if (H.inside(g.player) && !this.leap && !this.pit) g.player.receive({ kind: 'r', dmg: S.dmg, src: p.clone() }); return false; }, end: () => { m.visible = false; } });
  }
  mesh() { const L = Escape.rocks ||= []; let m = L.find(x => !x.visible); if (!m) { m = new THREE.Mesh(Escape.geo ||= (() => { const g = rock(5), k = g.attributes.aColor, c = new THREE.Color('#7d84a0'); for (let i = 0; i < k.count; i++) k.setXYZ(i, c.r, c.g, c.b); return g; })(), celEnv()); this.g.scene.add(m); L.push(m); } m.visible = true; return m; }
  /** one side of the stair shuts */
  shut() { const g = this.g, P = g.player, tr = this.tr; for (const b of this.bars) { const d = (b.a - tr.a) * M; if (!b.up && d < 13 && d > 0) { b.up = 1; const [u, v] = b.s > 0 ? [M + .2, STAIR.r1] : [STAIR.r0, M - .2]; for (let i = 0; i < 5; i++) this.spike(b.a + rand(-.02, .02), lerp(u, v, i / 4), rand(2.4, 3.6), .26, 4.5, rand(TAU)); const q = tr.at(b.a, (u + v) / 2); q.y = g.arena.yAt(b.a) + .3; g.fx.splash(q, 22, 8); g.audio.splash(1); } if (b.up && !b.hit && Math.abs(d) < .55 && (tr.r - M) * b.s > -.1 && !this.leap) { b.hit = 1; if (P.receive({ kind: 'r', dmg: T().bar, src: tr.at(b.a + .1, tr.r) }) === 'dodge') b.hit = 1; } } }
  through() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; this.end = this.tr.a; g.hud.cine(true); g.audio.vanish(); g.audio.bell(); g.impact(.6, '#dff4ff'); g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); }
  won() { } hit() { }
  frame(dt) { const g = this.g, P = g.player; this.et += dt; P.pos.addScaledVector(this.tr.dir(), 6 * dt); this.tr.hold(P); if (this.et > .28) P.fig.group.visible = false; if (this.et > .4 && !this.done.dark) { this.done.dark = 1; g.hud.dark(true); } return this.et > 1.3; }
  next() { return { boss: 'azazel', arena: 'bunker', task: Refuge, last: 1 }; }
  /** always from behind and above, looking down the stair */
  get staged() { return true; }
  cam() { const tr = this.tr, g = this.g, a = tr.a; if (this.t < 1.5) { const p = tr.at(a + 4.2 / M, M - 1.6), q = tr.at(a - 2.5 / M, M); p.y = g.arena.yAt(a + 4.2 / M) + 1.0; q.y = 1.5; return { pos: p, look: q, fov: 58, kp: this.t < .1 ? 60 : 8 }; } // first a look back at what is coming
    const r = lerp(M, tr.r || M, .55), back = tr.at(a - 5.4 / M, r * .96), look = tr.at(a + 5 / M, lerp(M, r, .5)); back.y = g.arena.yAt(a - 5.4 / M) + 3.35; look.y = g.arena.yAt(a + 5 / M) + .45 + (this.pit ? Math.max(-3, g.player.alt) * .5 : 0); return { pos: back, look, fov: 62, kp: 9 }; }
}
/** The bunker. He stumbles out of the portal, something follows him, and the vault door ends it. */
export class Refuge {
  constructor(g) { this.g = g; this.solo = true; this.hush = true; this.t = 0; this.done = {}; this.staged = true; this.et = 0; const B = g.boss, P = g.player; B.gone = true; B.seize('scene'); this.z = -26; P.pos.set(0, 0, this.z); P.yaw = 0; const m = this.gate = g.arena.portal ||= (() => { const o = new THREE.Mesh(new THREE.CircleGeometry(3.6, 44), portalM()); o.position.set(0, 4.1, -27.5); g.arena.scene.add(o); return o; })(); m.visible = true; m.scale.setScalar(1); g.arena.vault(0); }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss, t = this.t += dt, f = g.fx; B.gone = true; B.pos.set(0, 0, 9); if (g.over) { this.place(); return; } const z = t < 2.1 ? lerp(-26, -12.5, t / 2.1) : lerp(-12.5, -11, smooth(2.1, 2.7, t)); P.vel.set(0, 0, t < 2.1 ? 6.2 : 1.5 * (1 - smooth(2.1, 2.7, t))); this.z = z; if (P.st !== 'move' && P.st !== 'win') P.toMove(); P.yaw = t < 2.7 ? 0 : lerp(0, Math.PI, smooth(2.7, 3.1, t)); this.place();
    this.once('burst', 1.7, () => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, o = f.tentacle(V(Math.sin(a) * 1.6, 0, -24.4), rand(4, 6.5), .34, 2.0, rand(-.5, .5)); o.m.position.y = 1.2 + Math.cos(a); o.m.rotation.set(1.25, 0, Math.sin(a) * .5); } g.audio.splash(1.3); g.audio.roar(); g.shake(.6); lights.flash(V(0, 4, -23), BLOOD.a, 22, 1, 1.6); });
    this.once('hinge', 2.5, () => { g.audio.noise(.9, .5, 260, 90, { Q: 2, a: .1, wet: .5 }); g.audio.tone(60, 44, .9, .4, 'sawtooth', { a: .1 }); }); g.arena.vault(smooth(2.5, 3.35, t) ** 1.6);
    this.once('slam', 3.35, () => { g.audio.boom(1.8); g.audio.parry(1); g.shake(1); g.impact(.8, '#fff0d8', V(0, 4, -22)); f.puff(V(0, 1, -21.6), '#c9bdb4', 22, 2, 7, .8, 1.1); f.splash(V(0, 2.4, -21.4), 46, 10); f.sparks(V(0, 4, -21.6), '#ffd9a0', 34, 12); this.gate.visible = false; }); this.once('still', 4.6, () => { g.hud.phaseCard('A porta aguenta', 'Refúgio'); g.audio.music(4); }); this.once('win', 4.3, () => P.set('win', 'win')); this.once('end', 7.4, () => { g.over = 'exit'; g.endT = 0; });
  }
  place() { const P = this.g.player; P.pos.set(0, 0, this.z); P.alt = 0; } won() { } hit() { } frame() { return true; } next() { return null; }
  cam() { const t = this.t; return t < 2.3 ? { pos: V(2.6, 1.5, Math.max(this.z + 6.4, -15)), look: V(0, 1.9, this.z - 2), fov: 54, kp: 5 } : t < 4 ? { pos: V(3.6, 1.7, -4.5), look: V(-.6, 3.0, -20), fov: 52, kp: 4 } : { pos: V(2.6, 1.3, -14.6 + .1 * (t - 4)), look: V(-.7, 1.35, -11), fov: 46, kp: 2.6 }; }
  card() { return { title: 'Fora da torre', line: 'O ritual funcionou, e Azazel anda pelo mundo. Mas o cofre está fechado, e você está vivo atrás dele.', rows: [['Vida restante', Math.ceil(this.g.player.hp)]], rank: 1 }; }
}
