// A cut in the middle of a special, as an anime would stage it: his eyes, the blow in a painted world, and back to the arena. About a second in all.
// It only bends time and moves the camera: the art itself (its path, its hit, its damage) runs as always. Until the blow lands nobody else moves.
import { V, clamp, smooth } from '../core/math.js'; import { MUNDO } from '../vfx/tinta.js';
// seconds each part takes on the clock, whatever it takes in the art
const DUR = { olhos: .44, vai: .20, bate: .46 };
export class Cena {
  /** o, in clip seconds: vai when he leaves (0: no look at his eyes), bate when it lands, fim when the arena is back. mundo: the painted world
   *  far: beyond this many metres it is not staged. solta: he throws something, and the picture stays on him. larga: how much wider the picture of the way there is */
  constructor(g, P, o) {
    this.g = g; this.P = P; this.o = o; this.id = P.artId; this.d = P.toBoss(); this.s = V(-this.d.z, 0, this.d.x); /* always from his right, the side of the weapon: nothing between the lens and his face */ this.from = P.pos.clone(); this.foe = g.boss.pos.clone(); this.at = 0; this.livre = 0; this.w = 0;
    if (o.mundo) g.post.mundo(MUNDO[o.mundo], g.opt.flash ? 0 : 1); /* with the flashes turned down it keeps to its dark colours */ g.shot = null; g.hud.cine(true); this.on = 1;
  }
  /** whether it can be shown now: never over another scene, a giant, or a blow that cannot reach */
  static pode(g, P, far) { const B = g.boss; return g.opt.cuts && !g.cena && !g.cine && !g.over && !g.execCam && !g.duel.u && !g.duel.c && !g.duel.r && !g.task?.staged && !g.task?.aloft && !g.arena.track && !B.huge && !B.frame && !B.mounted && B.hittable && P.alt < .1 && P.pos.distanceTo(B.pos) < far; }
  get k() { return this.P.t * this.P.artRate; }
  get parte() { const k = this.k, o = this.o; return k < o.vai ? 0 : k < o.bate ? 1 : 2; }
  /** nobody else moves until it lands */
  get segura() { return this.on && this.parte < 2; }
  get ritmo() { if (!this.on || this.livre) return 1; const o = this.o, r = this.P.artRate, p = this.parte; return clamp(p === 0 ? o.vai / r / DUR.olhos : p === 1 ? (o.bate - o.vai) / r / DUR.vai : (o.fim - o.bate) / r / DUR.bate, .12, 1); }
  frame(dt) {
    const g = this.g, P = this.P, I = g.input, f = g.post.fx, p = this.parte; this.at += dt;
    // any attack button cuts his eyes short
    if (this.on && p === 0 && this.at > .1 && !this.livre && (I.buffered('light') || I.buffered('heavy') || I.buffered('dodge'))) { this.livre = 1; I.press = {}; }
    if (this.on && (P.st !== 'art' || P.artId !== this.id || g.over || this.k >= this.o.fim)) { this.on = 0; g.hud.cine(false); g.fx.apaga(); g.cut0 = 1; }
    const want = this.on ? 1 : 0; this.w = want ? 1 : Math.max(0, this.w - dt / .16); if (this.o.escuro) { f.mundo = 0; f.dark = this.w * this.o.escuro; } else f.mundo = this.w; g.post.quadro = p; g.fx.limpo = !!this.on && !this.o.escuro; g.fx.olhos = this.on && p === 0 && !this.livre ? this : null;
    return this.on || this.w > 0;
  }
  /** the painted world bursts from where the blow fell. After the camera has moved */
  mira() { const g = this.g; if (this.parte < 2 || !this.on) return; g.cam.updateMatrixWorld(); const q = (this.o.solta ? this.P.pos.clone().addScaledVector(this.d, 1.6) : this.foe.clone()).setY(1.2 + (this.o.solta ? 0 : g.boss.alt)).project(g.cam); g.post.center.set(clamp(q.x * .5 + .5), clamp(q.y * .5 + .5)); }
  cam() {
    if (!this.on || this.livre && this.parte === 0) return null; const P = this.P, p = this.parte, { d, s } = this;
    if (p === 0) { const h = P.rig.world('head', V()), u = smooth(0, DUR.olhos, this.at); return { pos: h.clone().addScaledVector(d, 1.25 - .22 * u).addScaledVector(s, .78 - .1 * u).add(V(0, -.10, 0)), look: h.clone().addScaledVector(d, .14).add(V(0, -.03, 0)), fov: 32, kp: 400 }; }
    if (this.o.solta) { const c = P.pos, u = Math.max(0, this.k - this.o.bate) / (this.o.fim - this.o.bate); return { pos: c.clone().addScaledVector(s, 3.5).addScaledVector(d, -1.9 - .5 * u).setY(1.0), look: c.clone().addScaledVector(d, 2.2).setY(1.5), fov: 54, kp: 400 }; }
    const w = this.o.larga || 1, m = this.from.clone().lerp(this.foe, p === 1 ? .62 : .95), D = this.from.distanceTo(this.foe), u = p === 2 ? (this.k - this.o.bate) / (this.o.fim - this.o.bate) : 0;
    return p === 1 ? { pos: m.clone().addScaledVector(s, Math.max(2.7 + D * .38, D * .72 + 1.2) * w).addScaledVector(d, -.6).setY(.8), look: m.clone().setY(1.15 + P.alt * .45), fov: 50, kp: 400 } : { pos: m.clone().addScaledVector(s, 4.9 - .5 * u).addScaledVector(d, 1.1).setY(.75), look: m.clone().addScaledVector(d, 1.25).setY(1.2), fov: 48, kp: 400 };
  }
  end() { this.on = 0; this.g.fx.limpo = false; this.g.fx.olhos = null; this.g.hud.cine(false); this.g.post.fx.mundo = 0; if (this.o.escuro) this.g.post.fx.dark = 0; }
}
