// The room fights for the hero too. With the grab button: a chair is thrown at Azazel, an oil lamp breaks on him and burns where he stands,
// and while the blood is on its way the long table is turned on its side. Nothing comes up behind it; every row it stops shakes it, until it falls back on its feet.
import * as THREE from 'three'; import { V, clamp, lerp, rand, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { TABLE } from '../world/parlor.js';
const T = () => TUNE.reaper.room, WOOD = '#6e4638', FIRE = { a: '#ff9a2e', hot: '#fff0c0', b: '#7a1c08' };
export class Room {
  constructor(task) { this.task = task; this.g = task.g; this.A = task.g.arena; this.cool = 0; this.wall = null; this.rest = 0; }
  /** what the grab button would do here: [what, thing] or null */
  find(P) {
    const A = this.A, p = P.pos, d = o => Math.hypot(o.position.x - p.x, o.position.z - p.z), B = this.g.boss; if (this.cool > 0) return null;
    if (this.stands && !this.wall && this.rest <= 0 && this.danger && Math.abs(p.x) < 2.7 && Math.abs(p.z - this.mid) < this.half + .5 && p.x * B.pos.x < 0) return ['table'];
    if (!B.hittable || p.distanceTo(B.pos) < 2) return null; const busy = new Set(A.fly.map(f => f.m));
    const lamp = A.lamps.filter(m => m.visible && d(m) < 1.7).sort((a, b) => d(a) - d(b))[0]; if (lamp) return ['lamp', lamp];
    const c = A.chairs.filter(m => m.visible && !m.userData.held && !busy.has(m) && d(m) < 1.8).sort((a, b) => d(a) - d(b))[0]; return c ? ['chair', c] : null;
  }
  /** the table is whole, or its far half is still there */
  get stands() { return this.A.phase < 2; } get mid() { return this.A.phase ? -TABLE.z / 2 : 0; } get half() { return this.A.phase ? TABLE.z / 2 : TABLE.z; }
  get danger() { const B = this.g.boss; return B.st === 'attack' && (B.atk?.listen || B.aid === 'feast'); }
  prompt(P) { if (!['move', 'dodge', 'parry'].includes(P.st)) return null; const q = this.find(P); return q ? 'grab|' + { table: 'Turn the table over', lamp: 'Throw the lamp', chair: 'Throw the chair' }[q[0]] : null; }
  use(P) { const q = this.find(P); if (!q) return false; this.cool = T().cool; if (q[0] === 'table') this.flip(P); else this.throw(P, q[1], q[0] === 'lamp'); return true; }
  throw(P, m, lamp) {
    const g = this.g, f = g.fx, B = g.boss, S = T(), p0 = m.position.clone(), q0 = m.quaternion.clone(), y = P.toBoss(); m.userData.away = m.userData.held = 1; P.yaw = Math.atan2(y.x, y.z); P.startArt('room', { clip: 'toss', hits: [], cancel: .5, rate: 1.5 }); const from = P.pos.clone().addScaledVector(y, .5).setY(1.7), p = m.position; let t = 0; const spin = rand(9, 13);
    g.addHaz({ friendly: 1, step: dt => {
      t += dt; const u = clamp(t / .22); if (u < 1) { p.lerpVectors(p0, from, u); return true; } if (!this.go) { g.audio.swing(1); this.go = 1; }
      const to = B.rig.world('chest').sub(p); if (lamp) to.y -= .3; else to.y -= .5; const d = to.length(), v = S.v * dt; if (d < .9 + v || t > 2.2) return false; p.addScaledVector(to.normalize(), v); m.rotation.x += spin * dt; m.rotation.y = Math.atan2(to.x, to.z); if (lamp) { if (Math.random() < .7) f.sparks(p.clone(), FIRE.a, 2, 2, { life: .4 }); } else if (Math.random() < .3) f.speedLines(p, to, '#e8d8c0', 2); return !g.over;
    }, end: () => {
      this.go = 0; const q = p.clone(), hit = q.distanceTo(B.rig.world('chest')) < 2 && B.hittable; m.visible = false; m.userData.held = 0; m.quaternion.copy(q0); this.A.shadowDirty = true; f.chunks(q, lamp ? 8 : 20, 9, lamp ? '#30323c' : WOOD); g.audio.punch(); g.audio.noise(.18, .5, lamp ? 5200 : 900, lamp ? 2200 : 260, { Q: .8 });
      if (lamp) { g.audio.glass(.7); this.burn(hit ? B.pos : q); } else f.puff(q, '#a8968c', 5, 1, 2.6, .5); if (!hit) return; f.star(q, lamp ? FIRE.a : '#ffffff', 2.2, .12); g.hitstop(.06); g.shake(.3, y); g.combo.hit(lamp ? S.lamp : S.chair); const ear = B.st === 'attack' && B.atk?.listen; B.damage(lamp ? S.lamp : S.chair, S.posture, { heavy: 1 });
      if (ear && B.st === 'attack') { B.cut(); B.set('recoil', 'recoil'); B.vel.copy(y).multiplyScalar(5); g.hud.call('He hears nothing but the crash', '#ffd27a', 1); }
    } });
  }
  /** oil on the boards: it burns whoever comes out of the blood on top of it */
  burn(at) {
    const g = this.g, f = g.fx, S = T(), p = at.clone().setY(0); let t = 0, k = 0; f.burst(p.clone().setY(.6), FIRE, 1.4); f.crack(p, S.r, 3, FIRE.a); lights.flash(p.clone().setY(1), FIRE.a, 16, .6, 1.6); g.audio.boom(.6);
    g.addHaz({ friendly: 1, step: dt => { t += dt; const B = g.boss; for (let i = 0; i < 2; i++) if (Math.random() < dt * 46) { const a = rand(TAU), r = Math.sqrt(Math.random()) * S.r, c = Math.random(); f.nrm.emit({ p: p.clone().add(V(Math.sin(a) * r, .1, Math.cos(a) * r)), v: V(rand(-.3, .3), rand(1.4, 3), rand(-.3, .3)), life: rand(.35, .7), s: rand(.35, .7), s1: .06, d: 1.2, c: c < .3 ? FIRE.hot : c < .8 ? FIRE.a : '#d8401a', pow: 1.4, t: 1, w: rand(-2, 2) }); }
      if ((k += dt) > .5) { k = 0; lights.flash(p.clone().setY(.8), FIRE.a, 5, .5, 1.2); if (B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < S.r) { B.damage(S.burn, 2, { quiet: 1 }); f.sparks(B.rig.world('chest'), FIRE.a, 6, 5); } } return t < S.fire && !g.over; } });
  }
  /** the top goes up like a wall between the two of them */
  flip(P) {
    const g = this.g, A = this.A, s = Math.sign(P.pos.x) || 1, L = A.phase ? [A.halves[0]] : A.halves; this.wall = { s, hp: T().shield, n: A.phase, t: 0, knock: 0 }; P.yaw = -s * Math.PI / 2; P.startArt('room', { clip: 'launch', hits: [], cancel: .45, rate: 1.4 });
    for (const m of L) this.turn(m, V(s * .38, .84, m.position.z), s, .24); g.audio.noise(.3, .5, 300, 120, { Q: .8 }); g.audio.boom(.5); g.shake(.25); g.fx.puff(V(0, .4, clamp(P.pos.z, -3, 3)), '#a8968c', 10, 1.2, 4, .6); g.hud.call('Behind the table', '#e8d8c0', 1);
  }
  /** straight to its place: arena.toss would count it as cleared away */
  turn(m, p, s, dur) { const r = m.userData.r; this.A.fly.push({ m, a: m.position.clone(), b: p, q: m.quaternion.clone(), e: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r, s * (r ? -1 : 1) * Math.PI / 2)), s: dur, h: .15, t: 0 }); }
  /** the table back on its legs */
  down() { const A = this.A, w = this.wall; if (!w) return; this.wall = null; this.rest = 6; for (const m of A.halves) if (!m.userData.away) this.turn(m, m.userData.p.clone(), 0, .35); }
  /** blood aimed at a place in the shelter of the table never gets there */
  stops(p) { const w = this.wall, B = this.g.boss; if (!w || p.x * w.s < .1 || B.pos.x * w.s > 0 || Math.abs(p.z - this.mid) > this.half + .25) return false; const u = B.pos.x / (B.pos.x - p.x), z = lerp(B.pos.z, p.z, u); if (Math.abs(z - this.mid) > this.half + .1) return false; if (w.t > w.knock) { w.knock = w.t + .3; w.pend = { t: .45, z: clamp(z, this.mid - this.half, this.mid + this.half) }; } return true; }
  step(dt) {
    this.cool = Math.max(0, this.cool - dt); this.rest = Math.max(0, this.rest - dt); const w = this.wall, g = this.g; if (!w) return; w.t += dt; if (this.A.phase !== w.n) return this.down();
    if (w.pend && (w.pend.t -= dt) <= 0) { const q = V(-w.s * .5, .9, w.pend.z), f = g.fx; w.pend = null; w.hp--; f.splash(q, 16, 7); f.chunks(q, 8, 6, WOOD); f.ring(PAL.azazel.a, q, .2, 1.6, .3, { up: true, face: V(w.s, 0, 0), w: .16 }); g.audio.punch(); g.audio.splash(.6); g.shake(.2); for (const m of this.A.halves) if (!m.userData.away) m.position.x += w.s * .05; if (w.hp <= 0) { g.hud.call('The table gives way', '#ff9b8a', 1); this.down(); return; } }
    if (w.t > 9 && !this.danger) this.down();
  }
}
