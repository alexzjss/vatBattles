// The heroes' ultimate against something the size of a building. The other scenes (ultimates.js) dance round a man, and would happen inside its skull; this one goes up its face and comes down on it.
// Same shape as those: (duel, game, hero, boss, direction to the boss) -> { ev, dur, tick, cam }. The boss lifts its head to B.lift metres while the scene lasts.
import { V, clamp, lerp, pick, rand, smooth } from '../core/math.js'; import { lights } from '../vfx/vfx.js'; import { ITEMS } from './gear.js'; import { rows, shots, smoke } from './ultimates.js';
export function colossus(D, g, P, B, d) {
  const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), base = C.clone().addScaledVector(d, -5.5), hot = P.pal.hot, a = P.pal.a, TOP = 9, face = () => C.clone().addScaledVector(d, -4).setY(2.2 + (B.lift || 0)); let mode = 0, from = V(), sun = null, k = 0; P.orb && P.endOrb?.(); P.pos.copy(base);
  const blink = q => { const p0 = P.chest(); P.fig.ghost(a, .4); P.pos.set(q.x, 0, q.z); P.alt = Math.max(0, q.y - 1); P.valt = 0; f.speedLines(P.chest(), q.clone().sub(p0).normalize(), a, 10); return p0; };
  /** what his element does round a point */
  const el = (p, n) => { if (P.el === 'Lightning') for (let i = 0; i < n; i++) f.bolt(p.clone().add(V(rand(-5, 5), rand(4, 12), rand(-5, 5))), p, i % 2 ? '#ffffff' : a, .14, .3, 1.1); else if (P.el === 'Corrosion') f.puff(p, '#58c22e', n + 2, 2.4, 5, 1.2, 1.1); else for (let i = 0; i < n; i++) f.arc(P.pal, p, rand(6.28), rand(-1.4, 1.4), 5 + i, .5, i % 2 ? 1 : -1); };
  const yaw = () => Math.atan2(d.x, d.z) + Math.PI;
  const ev = [
    // I. it rears up over him
    [0, () => { P.an.play(P.clips.ultEnd || P.clips.charge); g.audio.noise(1, .4, 160, 1800, { Q: 1, a: .8 }); f.ring(a, P.pos, 5, .4, .7, { w: .12 }); f.dustRing(P.pos, 2.4); }],
    [.4, () => { B.lift = TOP; g.audio.roar(); g.shake(.5); }],
    ...rows(4, .5, .18, i => { f.chunks(C.clone().addScaledVector(d, rand(-4, -1)).addScaledVector(s, rand(-3, 3)), 6, 6 + i); el(P.chest(), i > 1 ? 1 : 0); g.shake(.12); }),
    [1.1, () => { P.an.play(P.clips.charge || P.clips.judge); el(P.chest(), 2); f.glint(P.chest(), a, 1.4); }],
    // II. up its face
    [1.5, () => { f.crack(P.pos, 3, 5, a); f.dustRing(P.pos, 4); f.chunks(P.pos, 18, 11); g.audio.boom(.9); g.audio.dodge(1); g.shake(.5); g.fov(9); from.copy(P.pos); mode = 1; P.an.play(P.clips.cdash); }],
    ...rows(9, 1.9, .15, i => { mode = 2; const c = face(), w = i * 2.4, q = c.clone().addScaledVector(s, Math.cos(w) * 4.2).addScaledVector(d, -1.6 + (i % 3) * 1.3).add(V(0, Math.sin(w) * 2.6 + .6, 0)), p0 = blink(q); P.yaw = Math.atan2(c.x - q.x, c.z - q.z); P.an.play(P.clips[['l1', 'l2', 'l3'][i % 3]], { t: .11, blend: .01 }); f.arc(P.pal, c, yaw() + rand(-.5, .5), rand(-1.4, 1.4), 7, .4, i % 2 ? 1 : -1); f.ring('#ffffff', q, .3, 4.4, .24, { up: true, face: d, w: .08 }); f.star(c.clone().addScaledVector(d, -2.5), a, 4.5, .14); el(c, 1); if (P.el === 'Lightning') f.bolt(p0, P.chest(), a, .10, .25, .5); B.fig.flash?.('#ffffff', .8, 12); D.ultHit(.034); g.shake(.22); if (i % 3 === 1) g.impact(.6, hot); }),
    // III. one between the eyes
    [3.4, () => { const c = face(), q = c.clone().addScaledVector(d, -3.4).add(V(0, .4, 0)); blink(q); P.yaw = Math.atan2(c.x - q.x, c.z - q.z); P.an.play(P.clips.l4 || P.clips.l3, { t: .05, blend: .02 }); g.slow(.45, .25); g.audio.tone(500, 1700, .4, .2, 'sine', { wet: .7 }); }],
    [3.6, () => { const c = face().addScaledVector(d, -1.4); f.burst(c, P.pal, 3.4); f.hitMark(P.pal, c, 2, d); for (let i = 0; i < 6; i++) f.arc(P.pal, c, yaw() + rand(-1, 1), rand(-1.5, 1.5), 6 + i * .5, .45, pick([1, -1])); el(c, 3); f.brilho(c, a, 5, .35, 1.6); g.audio.boom(1.1); g.shake(.8); g.hitstop(.16); g.impact(1, hot, c); B.fig.flash?.('#ffffff', 1, 8); }],
    // IV. above it, gathering everything
    [3.95, () => { mode = 3; blink(face().addScaledVector(d, -1).setY(TOP + 15)); P.an.play(P.clips.ultRaise || P.clips.judge || P.clips.charge); sun = f.orb(P.pal); g.audio.tone(200, 900, 1.2, .25, 'triangle', { wet: .7, a: .6 }); g.slow(.6, .5); }],
    ...rows(6, 4.1, .16, i => { const p = P.chest().setY(P.alt + 3.6); for (let j = 0; j < 8; j++) { const q = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(4, 8)); f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-3.4), life: .29, s: .16, c: a, pow: 2 }); } el(p, 1 + (i > 3)); f.ring(i % 2 ? '#ffffff' : a, p, 6 - i * .4, .4, .3, { up: true, face: d, w: .06 }); f.brilho(p, a, 1.5 + i * .5, .2, 1.1); lights.flash(p, a, 10 + i * 4, .2, 1.5); g.shake(.08 + i * .03); g.audio.thunder?.(.2 + i * .1); }),
    // V. down
    [5.1, () => { mode = 4; P.an.play(P.clips.ultPlunge || P.clips.airSlam, { rate: P.clips.ultPlunge ? 1 : .6 }); g.audio.swing(1); from.set(P.pos.x, P.alt, P.pos.z); }],
    [5.34, () => { const c = face(), q = C.clone(); sun?.end(); sun = null; mode = 5; B.lift = 0; const r = f.ray(P.pal), top = c.clone().setY(40); r.life(.9, u => r.set(top, q.clone().setY(.1), 2.6 * (1 - u * u), 1)); el(c, 9); f.burst(c, P.pal, 5.5); f.brilho(c, a, 8, .45, 1.8); g.audio.thunder(1.2); g.impact(1, hot, c); g.hitstop(.18); g.fov(12); g.shake(.9); }],
    [5.54, () => { const q = C.clone().addScaledVector(d, -2); P.pos.copy(base); P.alt = 0; P.an.play(P.clips.ultLand || P.clips.ultEnd || P.clips.charge, { blend: .05 }); P.yaw = Math.atan2(d.x, d.z); P.trail.clear(); f.crack(q, 9, 9, a); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : a, q, 1, 12 + i * 5, .6 + i * .14, { w: .18 }); f.chunks(q, 44, 17); smoke(f, q, 18, '#77738a', 8, 5); f.puff(q, '#8b8794', 22, 3.4, 11, .7, 1.4); f.dustRing(q, 7); f.chao(q, a, 22, 1.2, 1.4); lights.flash(q.clone().setY(2), a, 36, .9, 2.4); g.audio.boom(1.8); g.shake(1); g.input.rumble(1, 1, 600); if (P.el === 'Corrosion') g.addPool(q, 4.4, 6); const cold = ITEMS[P.kit?.ult]?.cold; if (cold) { for (let i = 0; i < 26; i++) f.puff(q.clone().add(V(rand(-7, 7), rand(0, 5), rand(-4, 7))), i % 2 ? '#d8f4ff' : '#8fe6ff', 1, rand(1.5, 3), 4, .6, 1.6); f.ring('#8fe6ff', q, 1, 16, .8, { w: .2 }); g.audio.glass(1.2); B.chill(cold * P.H.attr.hold); } D.ultFinal(.694); }],
    // VI. what is left
    ...rows(6, 5.8, .18, i => { const q = C.clone().addScaledVector(d, -2).addScaledVector(s, rand(-6, 6)).addScaledVector(d, rand(-3, 3)); for (let j = 0; j < 6; j++) f.nrm.emit({ p: q.clone().setY(rand(5, 9)), v: V(rand(-1, 1), rand(-1, 0), rand(-1, 1)), life: rand(.8, 1.2), s: rand(.15, .4), s1: .1, g: 14, c: '#6b5e57', t: 2, w: rand(-9, 9), floor: true }); el(q.setY(.4), 1); f.embers(q.setY(1), P.pal, 8, 2); g.shake(.16 - i * .02); }),
    [6.5, () => { P.an.play(P.clips.ultEnd || P.clips.charge, { blend: .2 }); }],
  ];
  return { ev: ev.sort((x, y) => x[0] - y[0]), dur: 7.6, end: () => { sun?.end(); P.endOrb?.(); },
    tick: (t, dt) => {
      if (mode === 1) { const u = smooth(1.5, 1.87, t); P.alt = u * 8; P.pos.copy(from).addScaledVector(d, u * 1.5); if (dt) P.fig.ghost(a, .3); }
      if (mode === 3) { k = Math.min(1, k + dt * 1.1); sun?.set(P.chest().setY(P.alt + 3.6), .4 + k * 2.8, 1); P.alt += dt * .7; }
      if (mode === 4) { P.alt = lerp(from.y, TOP + 2, clamp((t - 5.1) / .24)); sun?.set(P.chest(), 2.6, 1); P.fig.ghost(a, .3); }
    },
    cam: shots([
      [0, u => ({ pos: base.clone().addScaledVector(d, -3.6 + u).addScaledVector(s, 1.8).setY(.5), look: base.clone().addScaledVector(d, 4).setY(lerp(2.4, 6, smooth(.3, .9, u))), fov: 58 })],
      [1.1, u => ({ pos: P.pos.clone().addScaledVector(d, 2.2 - u * .4).addScaledVector(s, -1.2).setY(.9), look: P.pos.clone().setY(1.25), fov: 40 })],
      [1.5, u => ({ pos: base.clone().addScaledVector(s, 9 - u * 2).addScaledVector(d, -3).setY(2 + u * 4), look: C.clone().addScaledVector(d, -3.5).setY(4 + u * 4), fov: 58 })],
      [1.9, (u, t) => { const w = -.9 + t * .9; return { pos: C.clone().addScaledVector(d, -4 - Math.cos(w) * 15).addScaledVector(s, Math.sin(w) * 15).setY(TOP - 1), look: C.clone().addScaledVector(d, -2).setY(TOP + 1.5), fov: 56 }; }],
      [3.4, u => ({ pos: face().addScaledVector(d, -7.5 + u).addScaledVector(s, -6).add(V(0, -.8, 0)), look: face().addScaledVector(d, -1.8), fov: 52 })],
      [3.95, u => ({ pos: P.pos.clone().addScaledVector(d, -3.8 + u * .5).addScaledVector(s, 2.4).setY(P.alt - 1.4), look: P.pos.clone().addScaledVector(d, 1.5).setY(P.alt + 1.9), fov: 60 })],
      [4.6, u => ({ pos: P.pos.clone().addScaledVector(d, 2.6 - u * .4).addScaledVector(s, -1.1).setY(P.alt + 2), look: P.pos.clone().setY(P.alt + 1.6), fov: 46 })],
      [5.1, u => ({ pos: C.clone().addScaledVector(s, 19).addScaledVector(d, -11).setY(4.5 + u), look: C.clone().addScaledVector(d, -1).setY(lerp(9, 5, smooth(0, .4, u))), fov: 60 })],
      [6.5, u => ({ pos: base.clone().addScaledVector(d, -3.4 + u * .6).addScaledVector(s, -1.3).setY(1.1), look: C.clone().addScaledVector(d, -3).setY(2.6), fov: 52 })],
    ], 7.6) };
}
