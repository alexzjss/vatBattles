// The Headless Horseman, an ally on the Hudson: he rides through, cuts once as he passes and is gone into the trees.
import { V, clamp, rand, yawDir } from '../../core/math.js'; import { Animator } from '../../anim/pose.js'; import { SH, shadeClips } from '../../anim/shadeClips.js'; import { RIDE } from '../../anim/trovaoClips.js'; import { Horse } from '../../characters/hunts/beasts.js'; import { lights } from '../../vfx/vfx.js';
const LEGS = Object.fromEntries(['h', 'LF', 'RF', 'Lk', 'Rk'].map(k => [k, RIDE[k]])), FIRE = '#ff7a2a';
export class Horseman {
  constructor(g) { this.g = g; const F = this.fig = g.figs.horseman; this.horse = new Horse(); this.an = new Animator(SH, { freq: 1, stride: .3, lean: 4 }); g.scene.add(F.group, this.horse.group); F.group.visible = this.horse.group.visible = false; this.on = false; this.pos = V(); }
  get busy() { return this.on; }
  /** ride through the place where `at` stands, side on as the hero sees it */
  ride(at, { dmg, post }) {
    if (this.on) return false; const g = this.g, P = g.player, d = V(at.x - P.pos.x, 0, at.z - P.pos.z).normalize(), s = V(d.z, 0, -d.x).multiplyScalar(Math.random() < .5 ? 1 : -1); this.dir = s; this.pos.copy(at).addScaledVector(d, .9).addScaledVector(s, -20); this.mark = at.clone(); this.dmg = dmg; this.post = post; this.t = 0; this.hit = 0; this.on = true; this.yaw = Math.atan2(s.x, s.z); this.an.stop(.01); g.audio.noise(1.6, .45, 130, 520, { Q: 1.4, a: .5 }); g.hud.call('O Cavaleiro investe', FIRE, 1); for (const c of this.fig.cloths) c.ready = false; return true;
  }
  step(dt) {
    if (!this.on) return; const g = this.g, B = g.boss, t = this.t += dt, f = g.fx; this.pos.addScaledVector(this.dir, 16.5 * dt); if (Math.random() < dt * 40) f.puff(this.pos.clone().setY(.1), '#8a7a62', 1, .9, 1.4, .3, .6); if ((this.clop = (this.clop || 0) - dt) < 0) { this.clop = .13; g.audio.noise(.05, .35, 420, 120, { Q: 1 }); }
    const to = B.pos.clone().sub(this.pos).dot(this.dir); if (!this.swung && to < 4.4) { this.swung = 1; this.an.play(shadeClips.cleave, { rate: 1.7 }); }
    if (!this.hit && to < .9) { this.hit = 1; if (!B.gone && B.hittable && B.pos.distanceTo(this.pos) < 4.5) { const p = B.rig.world('chest'); B.posture = Math.min(99, B.posture + this.post); B.damage(this.dmg, 0, { heavy: 1 }); B.react?.('break', this.dir.clone(), { force: 1 }); f.star(p, '#ffd9a0', 3.2, .18, 3); f.arc(B.pal, p, this.yaw + Math.PI / 2, .3, 3.2, .28); f.sparks(p, FIRE, 36, 13); lights.flash(p, FIRE, 14, .4, 1.6); g.audio.boom(.7); g.audio.swing(1); g.hitstop(.1); g.shake(.5); } else g.audio.swing(1); }
    if (t > 2.4) { this.on = false; this.swung = 0; this.fig.group.visible = this.horse.group.visible = false; }
  }
  render(dt) {
    if (!this.on) return; const F = this.fig, H = this.horse; F.group.visible = H.group.visible = true; H.rig.pos.copy(this.pos); H.rig.yaw = this.yaw; H.gallop = 1; H.update(dt); const seat = H.at('seat'); F.rig.pos.copy(seat); F.rig.pos.y -= .80 * F.rig.scale; F.rig.yaw = this.yaw; F.act = true; F.rdt = this.g.rdt; F.still = this.g.freeze > 0; const pose = this.an.update(dt, 0, 0, 5); F.update(dt, { ...pose, ...LEGS, y: 0 }); if (Math.random() < dt * 30) this.g.fx.add.emit({ p: F.rig.world('chest').add(V(0, .42, 0)), v: V(rand(-.3, .3), rand(1, 2), rand(-.3, .3)), life: rand(.2, .45), s: rand(.08, .16), c: FIRE, pow: 2, g: -1 });
  }
  dispose() { this.on = false; this.g.scene.remove(this.horse.group); this.fig.group.visible = false; }
}
