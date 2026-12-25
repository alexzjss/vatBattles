// The Dark Enemy, second part: Azrael. He comes down into the burning wood, fights beside the hero with red light, and when it is over somebody stabs him in the back.
//   Actor     a figure that is nobody's opponent: somewhere to stand, clips to play
//   Angel     Azrael as a partner: he shoots by himself, burns the roots off the hero, and the second partner button asks him for everything
//   Farewell  the scene after Mamon falls (run by the task, combat/gloam.js)
import { V, clamp, damp, lerp, rand, smooth, turnTo, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Animator } from '../anim/pose.js'; import { AZS, azraelClips, DKS, enemyClips } from '../anim/angelClips.js';
const T = () => TUNE.azrael, SOOT = '#0d0a12', BUSY = new Set(['phase', 'kneel', 'yield', 'dying', 'exec', 'execDown', 'scene', 'clash', 'rush', 'held', 'burst']);

export class Actor {
  constructor(g, id, stance, style) { this.g = g; this.fig = g.figs[id]; this.rig = this.fig.rig; this.an = new Animator(stance, style); this.an.size = this.rig.scale; this.pos = V(); this.vel = V(); this.yaw = 0; this.alt = 0; this.on = false; g.scene.add(this.fig.group); this.fig.group.visible = false; }
  put(at, yaw) { this.pos.copy(at); this.yaw = yaw; this.alt = 0; this.vel.set(0, 0, 0); this.on = true; this.fig.u.uDissolve.value = 0; this.fig.steel(true); this.an.stop(.01); for (const c of this.fig.cloths) c.ready = false; }
  face(p, dt = 1) { this.yaw = turnTo(this.yaw, Math.atan2(p.x - this.pos.x, p.z - this.pos.z), 12 * dt); }
  hide() { this.on = false; this.fig.group.visible = false; }
  render(dt) {
    if (!this.on) return; this.fig.group.visible = true; this.rig.pos.copy(this.pos); this.rig.pos.y = this.alt; this.rig.yaw = this.yaw; this.fig.act = true; this.fig.rdt = this.g.rdt; this.fig.still = this.g.freeze > 0;
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), lx = this.vel.x * c - this.vel.z * s, lz = this.vel.x * s + this.vel.z * c; this.fig.update(dt, this.an.update(dt, lx, lz, 5));
  }
}

export class Angel extends Actor {
  constructor(g) { super(g, 'azrael', AZS, { freq: 1.7, stride: .40, lean: 10 }); this.clear(); }
  clear() { this.act = null; this.t = 0; this.next_ = T().first; this.freeT = 0; this.ray?.end(); this.ray = null; this.orb?.end(); this.orb = null; }
  /** he lands there and is in the fight */
  join(at, yaw) { this.clear(); this.put(at, yaw); this.an.play(azraelClips.drop); }
  hide() { this.clear(); super.hide(); }
  /** the partner button. @returns false if he cannot just now */
  strike() { const B = this.g.boss; if (!this.on || this.act || B.dead || B.inv || BUSY.has(B.st)) return false; this.begin('burst'); return true; }
  begin(kind) { const g = this.g; this.act = { kind, t: 0, done: 0 }; this.an.play(azraelClips[kind]); this.orb = g.fx.orb(PAL.azrael); g.audio.noise(kind === 'burst' ? 1 : .5, .25, 300, 2200, { Q: 1.2, a: .3 }); if (kind === 'burst') g.hud.hint('Afaste-se', PAL.azrael.a, 1); }
  /** red light from his hand to p */
  shoot(p, w, life) { const g = this.g, f = g.fx, a = this.rig.world('haL'), ray = f.ray(PAL.azrael); let t = 0; const q = p.clone(); f.bolt(a, q, PAL.azrael.a, w * .7, .2, .5); f.bolt(a, q, '#ffffff', w * .25, .14, .5); g.addHaz({ friendly: 1, step: dt => { t += dt; const u = t / life; ray.set(a, q, w * (1 - u * u), 1 - u); return t < life; }, end: () => ray.end() }); f.sparks(q, PAL.azrael.a, 26, 10, { life: .6 }); f.ring(PAL.azrael.a, q, .2, 1.6 + w * 6, .3, { up: true, face: q.clone().sub(a).setY(0).normalize(), w: .14 }); lights.flash(q, PAL.azrael.a, 12, .35, 1.4); g.audio.zap(.8); }
  /** quiet: nothing of his own to do (scenes, the last breath) */
  step(dt, quiet) {
    if (!this.on) return; const g = this.g, B = g.boss, P = g.player, t = this.t += dt, A = this.act; if (t < .5) this.alt = 7 * (1 - smooth(0, .42, t)); else this.alt = 0;
    // he keeps to the side of the fight, across from nobody
    const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(), s = V(-d.z, 0, d.x); if (s.dot(this.pos.clone().sub(B.pos)) < 0) s.negate(); const want = B.pos.clone().addScaledVector(s, T().keep).addScaledVector(d, -1.2); want.clampLength(0, g.arenaR - 1.4);
    const to = want.sub(this.pos).setY(0), far = to.length(); this.vel.lerp(far > 1 && !A && t > 1.2 ? to.multiplyScalar(Math.min(5.5, far * 1.6) / far) : to.set(0, 0, 0), 1 - Math.exp(-6 * dt)); this.pos.addScaledVector(this.vel, dt); this.face(B.pos, dt);
    if (quiet || g.over) { this.vel.set(0, 0, 0); if (A) { this.act = null; this.orb?.end(); this.orb = null; } return; }
    this.freeT = Math.max(0, this.freeT - dt); const task = g.task;
    if (A) {
      A.t += dt; const burst = A.kind === 'burst', hit = burst ? 1.10 : .62, hand = this.rig.world('haL'); if (this.orb && A.t < hit) this.orb.set(hand, (burst ? .42 : .16) * clamp(A.t / hit), 1);
      if (!A.done && A.t >= hit) { A.done = 1; this.orb?.end(); this.orb = null; if (B.hittable && !BUSY.has(B.st)) { const p = B.rig.world('chest'), K = T(), dmg = Math.min(burst ? K.big : K.dmg, Math.max(0, B.hp - B.maxHp * K.spare)); this.shoot(p, burst ? .55 : .10, burst ? .55 : .22); if (burst) { g.hitstop(.08); g.shake(.55); g.impact(.7, PAL.azrael.hot, p); g.audio.boom(1); if (B.st === 'attack' || B.st === 'idle') { B.cut(); B.set('recoil', 'recoil'); B.vel.copy(p).sub(this.pos).setY(0).normalize().multiplyScalar(6); g.clearHazards(); } } B.posture = Math.min(99, B.posture + (burst ? K.bigPosture : K.posture)); if (dmg > 0) B.damage(dmg, 0, { heavy: burst, quiet: !burst }); } else this.shoot(B.rig.world('chest'), .08, .2); }
      if (A.t > (burst ? 2.0 : 1.2)) this.act = null; return;
    }
    if (task?.held && this.freeT <= 0 && task.held.t > .9) { this.freeT = T().free; this.begin('cast'); this.act.done = 1; this.orb?.end(); this.orb = null; this.shoot(P.pos.clone().setY(.9), .16, .3); task.release(); g.hud.call('Azrael queima as raízes que prendem você', PAL.azrael.a, 1); return; }
    if (t > 1.6 && (this.next_ -= dt) <= 0 && B.hittable && !BUSY.has(B.st)) { this.next_ = rand(...T().every); this.begin('cast'); }
  }
}

/** Mamon is down. Azrael has something to say about the tower, and does not get to the end of it */
export class Farewell {
  constructor(g, angel) {
    this.g = g; this.z = angel; this.t = 0; this.done = {}; const P = g.player, B = g.boss; this.dark = new Actor(g, 'blackring', DKS, { freq: 1.0, stride: .34, lean: 2 });
    // the three of them on one line across the middle of the wood: the hero, Azrael facing him, and nothing behind Azrael yet
    this.d = V(0, 0, 1); this.a = V(0, 0, -.7); this.h = V(0, 0, 1.9); this.e = V(0, 0, -1.78); this.side = 1;
  }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  say(who, line) { this.g.hud.talk(who, line); }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss, Z = this.z, E = this.dark, f = g.fx, t = this.t += dt, me = HEROES[P.id].name, sh = P.id === 'shinkai'; P.vel.set(0, 0, 0); Z.vel.set(0, 0, 0); E.vel.set(0, 0, 0); g.lock = false; g.cine = true; g.combo.reset(); g.hud.cine(true); /* every step: the finisher that ended Mamon gives the screen back as it closes */
    if (t < 3.2) { if (!B.gone) { B.fig.u.uDissolve.value = clamp((t - .8) / 2.2); if (t > .8 && Math.random() < dt * 60) f.add.emit({ p: B.pos.clone().add(V(rand(-.5, .5), rand(.1, 1.4), rand(-.5, .5))), v: V(rand(-1, 1), rand(1, 3), rand(-1, 1)), life: rand(.6, 1.4), s: .07, c: rand(1) < .5 ? '#ff6a1a' : '#ffc060', pow: 2, g: -1 }); } }
    this.once('out', .1, () => { g.arena.burnTo = 0; }); this.once('gone', 3.2, () => { B.gone = true; });
    this.once('dark', 2.6, () => g.hud.dark(true)); this.once('set', 3.4, () => { g.hud.dark(false); B.gone = true; if (P.st !== 'move') P.toMove(); P.pos.copy(this.h); P.yaw = Math.PI; Z.put(this.a, 0); Z.an.play(azraelClips.talk); g.audio.music(-1); });
    this.once('s1', 4.0, () => this.say('Azrael', 'Está feito. Ele era a última coisa entre você e aquela torre.')); this.once('s2', 7.6, () => this.say(me, 'Você sabia que eu viria aqui.')); this.once('s3', 10.0, () => this.say('Azrael', 'Eu sabia de quem é o nome que espera lá em cima. Não é de um estranho. É...'));
    this.once('come', 10.8, () => { E.put(this.e, 0); E.fig.u.uDissolve.value = 1; g.audio.tone(46, 40, 4, .4, 'sawtooth', { a: 1.2, wet: .7 }); }); if (t > 10.8 && t < 12.4 && E.on) { E.fig.u.uDissolve.value = 1 - smooth(10.8, 12.4, t); if (Math.random() < dt * 60) f.puff(E.pos.clone().add(V(rand(-.5, .5), rand(.1, 1.9), rand(-.3, .3))), SOOT, 1, .6, 1.2, .8); }
    for (const [k, at] of [['b1', 11.4], ['b2', 12.6], ['b3', 15.2], ['b4', 16.8]]) this.once(k, at, () => { g.audio.noise(.7, .35, 420, 260, { Q: 6, a: .35 }); g.audio.noise(.6, .28, 260, 180, { Q: 6, a: .1, at: .75 }); });
    this.once('warn', 12.5, () => this.say(me, 'Atrás de você!')); this.once('raise', 12.7, () => E.an.play(enemyClips.thrust));
    this.once('stab', 13.4, () => { Z.an.play(azraelClips.stabbed); const p = Z.rig.world('chest'); g.hud.talk(); g.slow(.25, 1.0); g.hitstop(.12); g.impact(1, '#ff2030', p); g.shake(.8); g.audio.break_(); g.audio.boom(.9); g.audio.music(-1); f.sparks(p, '#ff2a3c', 60, 10, { life: .9 }); f.star(p, '#ff6a6a', 2.6, .2, 3); lights.flash(p, '#ff1a2c', 20, .8, 2); });
    this.once('word', 15.4, () => this.say('Inimigo Sombrio', 'Anjos falam demais.')); this.once('pull', 16.4, () => { g.hud.talk(); Z.an.play(azraelClips.kneel); g.audio.swing(1); f.sparks(Z.rig.world('chest'), '#ff2a3c', 24, 6); });
    this.once('last', 17.8, () => this.say('Azrael', sh ? 'Shinkai... pegue o que me resta. Não deixe aquilo usar o seu nome.' : 'Encontre Shinkai. Leve a ele o que me resta... aquilo usa o nome dele.'));
    // what he has left: a gold light, to Shinkai if he is here and away to find him if he is not
    this.once('gold', 21.2, () => { g.hud.talk(); g.audio.bell(); this.orb = f.orb({ a: '#ffd03c', b: '#ff8a10', hot: '#fff7d2', style: 0 }); }); if (this.orb) { const u = smooth(21.4, 23.8, t), a = Z.rig.world('chest'), b = sh ? P.chest() : V(-9, 9, 14), p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * 1.2; this.orb.set(p, .2 + .1 * Math.sin(t * 11), 1); if (Math.random() < dt * 50) f.add.emit({ p, v: V(rand(-.5, .5), rand(-.2, .8), rand(-.5, .5)), life: rand(.5, 1), s: .06, c: '#ffd86a', pow: 2.4 }); if (u >= 1) { this.orb.end(); this.orb = null; if (sh) { f.ring('#ffd03c', P.chest(), .2, 2.6, .5, { up: true, face: V(0, 0, -1), w: .2 }); lights.flash(P.chest(), '#ffd03c', 16, .8, 2); g.audio.parry(1); } } }
    if (t > 22.4 && Z.on) { Z.fig.u.uDissolve.value = clamp((t - 22.4) / 2.6); if (t < 25 && Math.random() < dt * 50) f.add.emit({ p: Z.pos.clone().add(V(rand(-.4, .4), rand(.1, 1.2), rand(-.4, .4))), v: V(0, rand(.8, 2), 0), life: rand(.6, 1.4), s: .05, c: '#ffd86a', pow: 2.2 }); } this.once('faded', 25.2, () => Z.hide());
    this.once('bye', 24.6, () => this.say('Inimigo Sombrio', 'Suba, então. A torre está aberta.')); this.once('leave', 27.0, () => { g.hud.talk(); g.audio.vanish(); }); if (t > 27 && E.on) { E.fig.u.uDissolve.value = clamp((t - 27) / 1.4); if (Math.random() < dt * 60) f.puff(E.pos.clone().add(V(rand(-.5, .5), rand(.1, 1.9), rand(-.3, .3))), SOOT, 1, .6, 1.2, .8); } this.once('left', 28.4, () => E.hide());
    this.once('black', 29.0, () => g.hud.dark(true)); return t > 30;
  }
  cam() {
    const g = this.g, P = g.player, B = g.boss, t = this.t, look = (z, y = 1.35) => V(0, y, z);
    if (t < 3.4) return { pos: B.pos.clone().add(V(2.8, 1.4, 3.4)), look: B.pos.clone().setY(.8), fov: 42, kp: 4 };
    if (t < 7.4) return { pos: V(1.5, 1.6, 3.4), look: look(-.7), fov: 36, kp: t < 3.5 ? 60 : 2 }; if (t < 9.8) return { pos: V(-1.3, 1.65, -2.4), look: look(1.9, 1.5), fov: 36, kp: t < 7.5 ? 60 : 3 };
    if (t < 13.3) return { pos: V(1.0, 1.55, 2.0), look: look(-1.4, 1.45), fov: lerp(36, 30, smooth(10.8, 13, t)), kp: t < 9.9 ? 60 : 3 }; if (t < 16.3) return { pos: V(3.3, 1.35, -.9), look: look(-1.0, 1.25), fov: 40, kp: t < 13.4 ? 60 : 3 };
    if (t < 21) return { pos: V(.9, 1.0, 1.0), look: look(-.8, 1.0), fov: 40, kp: t < 16.4 ? 60 : 2 }; if (t < 24.4) return { pos: V(3.6, 1.7, .8), look: look(.3, 1.1), fov: 46, kp: 3 }; return { pos: V(1.4, 1.5, 2.6), look: look(-1.8, 1.4), fov: 40, kp: t < 24.5 ? 60 : 2 };
  }
  render(dt) { this.dark.render(dt); }
  end() { this.orb?.end(); this.orb = null; this.dark.hide(); }
}
