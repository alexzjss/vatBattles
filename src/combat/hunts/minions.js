// Small things that come at the hero beside the boss: brood of the Wendigo, tadpoles of the Frogman, riders of the Shogun. Each is a borrowed figure that runs in, rears (gold glint) and leaps:
// parry it or cut it down. They are things (combat/things.js), so any blow of the hero reaches them.
import { V, clamp, rand, smooth, wrap, turnTo, yawDir } from '../../core/math.js'; import { Animator } from '../../anim/pose.js'; import { bossClips, BS } from '../../anim/bossClips.js'; import { lights } from '../../vfx/vfx.js';
export class Brood {
  /** o: { fig: id of the model (or make(): a body built in code), n: most at once, hp, dmg, speed, tone: colour of what comes off them, from(): where the next rises } */
  constructor(g, o) { this.g = g; this.o = o; const F = o.make ? null : g.figs[o.fig]; this.all = Array.from({ length: o.n }, (_, i) => { const fig = o.make ? o.make() : i ? new F.constructor(F.D) : F; g.scene.add(fig.group); fig.group.visible = false; return { fig, an: new Animator(BS, { freq: 2.4, stride: .5, lean: 16 }), pos: V(), vel: V(), yaw: 0, st: 'out', t: 0, hp: 0, thing: null }; }); this.count = 0; }
  get live() { return this.all.filter(m => m.st !== 'out' && m.st !== 'die').length; }
  send(at) {
    const m = this.all.find(x => x.st === 'out'); if (!m) return null; const g = this.g; m.st = 'rise'; m.t = 0; m.hp = this.o.hp; m.pos.copy(at || this.o.from()); m.vel.set(0, 0, 0); m.yaw = Math.atan2(g.player.pos.x - m.pos.x, g.player.pos.z - m.pos.z); m.fig.group.visible = true; m.fig.u.uDissolve.value = 0; for (const c of m.fig.cloths) c.ready = false; m.an.stop(.01); m.thing = g.things.add({ p: m.pos, r: .55, y: .9, hit: (P, dmg, heavy) => this.hit(m, dmg, heavy) }); g.fx.puff(m.pos.clone().setY(.3), this.o.tone, 9, 1, 2.4, 1, .7); g.fx.crack(m.pos, 1.2, 2); g.audio.noise(.35, .25, 300, 120, { Q: 2, wet: .3 }); this.count++; return m;
  }
  hit(m, dmg, heavy) { const g = this.g; if (m.st === 'die' || m.st === 'out') return; m.hp -= heavy ? this.o.hp : Math.max(dmg, this.o.hp * .5); m.fig.flash('#ffffff', 1, 12); g.fx.splash(m.pos.clone().setY(.9), 6, 5); if (m.hp <= 0) return this.kill(m); m.st = 'stun'; m.t = 0; m.vel.set(m.pos.x - g.player.pos.x, 0, m.pos.z - g.player.pos.z).normalize().multiplyScalar(heavy ? 9 : 4); m.an.play(bossClips.hop); }
  kill(m) { if (m.st === 'die') return; m.st = 'die'; m.t = 0; this.g.things.drop(m.thing); this.g.audio.noise(.2, .3, 900, 200, { Q: 2 }); m.an.play(bossClips.die || bossClips.hop, { rate: 1.6 }); this.on?.(m); }
  clear() { for (const m of this.all) if (m.st !== 'out') { if (m.thing) this.g.things.drop(m.thing); m.st = 'out'; m.fig.group.visible = false; this.g.fx.puff(m.pos.clone().setY(.8), this.o.tone, 6, .8, 2, .6); } }
  step(dt) {
    const g = this.g, P = g.player; let claim = this.all.some(m => m.st === 'wind' || m.st === 'leap');
    for (const m of this.all) { if (m.st === 'out') continue; const t = m.t += dt, dx = P.pos.x - m.pos.x, dz = P.pos.z - m.pos.z, d = Math.hypot(dx, dz) || 1;
      if (m.st === 'rise') { if (t > .7) { m.st = 'run'; m.t = 0; } }
      else if (m.st === 'die') { m.vel.multiplyScalar(Math.exp(-5 * dt)); m.fig.u.uDissolve.value = clamp((t - .15) / .8); if (t > 1.0) { m.st = 'out'; m.fig.group.visible = false; } }
      else if (g.over || g.cine) m.vel.multiplyScalar(Math.exp(-6 * dt));
      else if (m.st === 'stun') { m.vel.multiplyScalar(Math.exp(-5 * dt)); if (t > .9) { m.st = 'run'; m.t = 0; } }
      else if (m.st === 'run') { m.yaw = turnTo(m.yaw, Math.atan2(dx, dz), 8 * dt); const want = !claim && d < 4.4 && t > .4 ? 0 : d < 3 ? -1.2 : this.o.speed; m.vel.lerp(V(dx / d * want + dz / d * Math.sin(g.time * 1.3 + m.pos.x) * 1.4, 0, dz / d * want - dx / d * Math.sin(g.time * 1.3 + m.pos.x) * 1.4), 1 - Math.exp(-5 * dt)); if (want === 0) { claim = true; m.st = 'wind'; m.t = 0; m.an.play(bossClips.lunge, { rate: 1.05 }); const q = V(), gl = g.fx.tell(q, '#ffd27a', .62, .9), fn = gl.fn; gl.fn = (...a) => { q.copy(m.pos).setY(1.2); if (m.st !== 'wind') gl.dead = 1; fn(...a); }; g.audio.tell(0); } }
      else if (m.st === 'wind') { m.yaw = turnTo(m.yaw, Math.atan2(dx, dz), 9 * dt); m.vel.multiplyScalar(Math.exp(-12 * dt)); if (t > .6) { m.st = 'leap'; m.t = 0; m.hit = 0; m.vel.set(dx / d, 0, dz / d).multiplyScalar(Math.min(17, d / .2)); g.audio.swing(0); } }
      else if (m.st === 'leap') { if (t > .12 && !m.hit && d < 1.7) { m.hit = 1; P.receive({ kind: 'p', dmg: this.o.dmg, src: m.pos.clone(), onParry: () => { m.st = 'stun'; this.hit(m, this.o.hp, 1); } }); m.vel.multiplyScalar(.2); } if (t > .45 && m.st === 'leap') { m.st = 'stun'; m.t = .2; } }
      m.pos.addScaledVector(m.vel, dt); const r = Math.hypot(m.pos.x, m.pos.z), l = g.arenaR - .5; if (r > l) { m.pos.x *= l / r; m.pos.z *= l / r; }
    }
  }
  render(dt) { for (const m of this.all) { if (m.st === 'out') continue; const c = Math.cos(m.yaw), s = Math.sin(m.yaw), v = m.vel, pose = m.an.update(dt, v.x * c - v.z * s, v.x * s + v.z * c, 5), R = m.fig.rig; R.pos.copy(m.pos); R.pos.y = m.st === 'rise' ? -1.2 * (1 - smooth(0, .65, m.t)) : m.st === 'leap' ? Math.sin(clamp(m.t / .45) * Math.PI) * .7 : 0; R.yaw = m.yaw; m.fig.act = m.st !== 'run'; m.fig.rdt = this.g.rdt; m.fig.still = this.g.freeze > 0; m.fig.update(dt, pose); } }
  dispose() { for (const m of this.all) { if (m.thing) this.g.things.drop(m.thing); m.st = 'out'; m.fig.group.visible = false; m.fig.u.uDissolve.value = 0; if (this.o.make) this.g.scene.remove(m.fig.group); } }
}
