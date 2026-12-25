// The ultimates, staged act by act. Each is (duel, game, hero, boss, direction to the boss, Partner) -> { ev, dur, tick, cam, tap, end, actors }:
// ev: [[second, fn]] in order; tap: the window in which the button struck on the glint makes the last blow heavier. The shares given to ultHit and ultFinal add up to what each ultimate is worth.
// The poses are in anim/ultClips.js; the effects are those of every other power (vfx/), over an arena left in the dark (duel.ultStep). The giant has its own (colossus.js).
import { V, clamp, damp, lerp, rand, pick, smooth, yawDir } from '../core/math.js'; import { lights } from '../vfx/vfx.js'; import { FAISCA } from '../vfx/real.js'; import { mundoDe, MUNDO } from '../vfx/tinta.js'; import { ITEMS } from './gear.js'; import { LUZ, sun, blade } from './solar.js';

export const rows = (n, t0, gap, fn) => Array.from({ length: n }, (_, i) => [t0 + i * gap, () => fn(i)]);
const inOrder = ev => ev.sort((a, b) => a[0] - b[0]);
/** the camera as a list of shots: [[from, (u 0..1 through the shot, seconds into it, t) => { pos, look, fov }]]. Each change of shot is a clean cut */
export function shots(list, dur) {
  let last = -1;
  return t => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const [t0, fn] = list[i], t1 = list[i + 1]?.[0] ?? dur, q = fn(clamp((t - t0) / (t1 - t0)), t - t0, t); q.kp = i !== last ? 9e3 : 40; last = i; return q; };
}
const BOLT = FAISCA.raio;
/** a fork from the sky (or from anywhere) onto a point, with the glow it leaves on the floor */
export const strikeAt = (f, to, from, w = .05, life = .3, col = BOLT) => { f.relampago(from, to, w, life, col); if (to.y < 1) { f.chao(to, col.halo, 4.5, life * 2, 1.4); f.brilho(to.clone().setY(.2), col.halo, 1.6, life, 1.2); } };
const around = (c, r, y = 0, a = rand(6.283)) => V(c.x + Math.sin(a) * r, y, c.z + Math.cos(a) * r);
/** slow smoke that stays where a great blow fell */
export const smoke = (f, p, n, col, r = 2, size = 2) => { for (let i = 0; i < n; i++) f.fumaca(around(p, rand(r * .2, r), rand(.2, 1)), size * rand(.7, 1.3), rand(1.1, 2), V(rand(-.8, .8), rand(.3, 1.1), rand(-.8, .8)), { col, dens: .55, wait: rand(0, .25) }); };
/** what both sides of the fight share while a scene lasts */
const stage = (g, P, B, d) => {
  const C = B.pos.clone(), s = V(d.z, 0, -d.x), small = !B.huge && !B.mounted && !B.C.big;
  return { C, s, small, start: P.pos.clone(),
    /** a point fwd metres past him (towards where the hero is not), side metres off, y high */
    at: (fwd, side, y) => C.clone().addScaledVector(d, fwd).addScaledVector(s, side).setY(y),
    put: (p, look = C) => { P.pos.set(p.x, 0, p.z); const r = Math.hypot(p.x, p.z), m = g.arenaR - .7; if (r > m) { P.pos.x *= m / r; P.pos.z *= m / r; } P.alt = Math.max(0, p.y); P.valt = 0; P.yaw = Math.atan2(look.x - p.x, look.z - p.z); },
    heart: () => B.rig.world('chest'),
    pose: (name, o) => { const c = B.C.clips?.[name]; if (c && small) B.an.play(c, o); },
    jolt: (k = 140) => B.an.impulse(rand(-k, k), rand(-k, k)),
  };
};

export const SCENES = {
  // Cruz do Sol Nascente: the lens on him, the sun comes up at his back, and two cuts close a cross on the foe
  solcruz(D, g, P, B, d) {
    const f = g.fx, { C, s, at, put, heart, pose, jolt } = stage(g, P, B, d), start = P.pos.clone(), h0 = V(C.x, 1.3, C.z);
    const star = sun(g.scene), up = blade(g.scene, Math.PI / 2), across = blade(g.scene, 0);
    // the lens of the first act stands before him, low: the sun comes up behind his back
    const eye = start.clone().addScaledVector(d, 2.6).addScaledVector(s, -.55).setY(.55), back = start.clone().addScaledVector(d, -9).addScaledVector(s, .9);
    let T = 0, cuts = [-1, -1], burst = -1;
    const flare = (n, t) => { for (let i = 0; i < n; i++) f.embers(P.pos.clone().setY(t), LUZ, 1, 1.4); };
    const ev = [
      [0, () => { P.an.play(P.clips.ultIai); P.yaw = Math.atan2(d.x, d.z); f.dustRing(P.pos, 2.4); g.audio.noise(1.8, .28, 90, 1100, { Q: 1, a: 1.3 }); g.audio.tone(110, 330, 1.9, .18, 'triangle', { a: 1.4, wet: .7 }); }],
      ...rows(10, .2, .14, i => flare(3 + i, .1 + i * .12)),
      [1.05, () => { g.audio.bell(); P.fig.flash(LUZ.hot, .2, 3); f.chao(start, '#ff9a30', 9, 1.4, 1.3); }],
      [1.55, () => { P.an.play(P.clips.ultRaise, { blend: .08 }); P.alt = 0; g.audio.aura(); g.audio.tone(300, 900, .8, .16, 'sine', { wet: .8 }); }],
      ...rows(5, 1.75, .12, i => { const tip = P.tip(); f.brilho(tip, LUZ.a, .9 + i * .4, .2, 1.2); lights.flash(tip, LUZ.a, 5 + i * 3, .25, 6); }),
      // the first stroke: from the sky to the floor
      [2.55, () => { const from = P.chest(); put(at(-1.3, 0, 0)); P.an.play(P.clips.l4, { t: .1, blend: .01 }); f.relampago(from, P.chest(), .06, .3, { amp: .02, branch: 0, halo: '#ff9a20', core: '#fff6d0' }); f.speedLines(heart(), d, LUZ.a, 24); P.fig.ghost(LUZ.a, .4); g.audio.swing(1); g.audio.dodge(1); }],
      [2.68, () => { const h = heart(); cuts[0] = T; f.arc(LUZ, h, Math.atan2(d.x, d.z), 1.55, 3.8, .42); f.sparks(h, LUZ.a, 40, 14); f.scar('cut', C, 2.8, LUZ, Math.atan2(d.x, d.z)); g.audio.hit(1); g.audio.elem('Fire', 'heavy'); g.hitstop(.1); g.shake(.5); jolt(200); pose('recoil', { blend: .04 }); D.ultHit(.14, .1); g.impact(.7, LUZ.hot, h); lights.flash(h, LUZ.a, 26, .5, 10); }],
      // the second: from one side to the other
      [3.2, () => { put(at(.2, -1.7, 0), h0); P.an.play(P.clips.l2, { t: .08, blend: .01 }); P.fig.ghost(LUZ.a, .4); g.audio.swing(1); }],
      [3.32, () => { const h = heart(); cuts[1] = T; put(at(.2, 1.8, 0), h0); f.arc(LUZ, h, Math.atan2(s.x, s.z), .05, 3.8, .42, -1); f.sparks(h, LUZ.a, 40, 14); g.audio.hit(1); g.audio.elem('Fire', 'heavy'); g.hitstop(.12); g.shake(.55); jolt(220); D.ultHit(.14, .12); g.impact(.8, LUZ.hot, h); lights.flash(h, LUZ.a, 30, .6, 10); }],
      [3.55, () => { put(at(3.1, .2, 0), at(8, .2, 0)); P.an.play(P.clips.ultNoto, { blend: .12 }); g.audio.tone(1200, 1900, .7, .18, 'sine', { wet: .9 }); }],
      ...rows(6, 3.6, .09, i => { const h = V(C.x, .2 + rand(2.2), C.z); f.sparks(h, LUZ.a, 6, 5, { life: .5 }); }),
      // and the cross bursts
      [4.55, () => { burst = T; const h = heart(); f.pillar(C.clone().setY(0), LUZ, 1.4, 12, .7); f.chao(C, '#ffb040', 12, 1, 2); f.brilho(h, LUZ.hot, 6.5, .5, 1.8); f.crack(C, 5, 7, LUZ.a); f.chunks(C, 30, 9); f.ring('#ffffff', C, .4, 7, .5, { w: .2 }); f.ring(LUZ.a, C, .4, 10, .7, { w: .12 }); f.dustRing(C, 5); f.burst(h, LUZ, 1.8); f.embers(h, LUZ, 60, 1.8); g.audio.boom(1.6); g.audio.thunder(.4); g.shake(.9); g.fov(7); g.slow(.3, .5); D.ultFinal(.72); }],
      [4.9, () => { smoke(f, C, 8, '#5c4632', 2.6, 2.2); f.embers(C.clone().setY(1), LUZ, 24, 2.4); }],
    ];
    return { ev: inOrder(ev), dur: 6.2, tap: [4.1, 4.45],
      tick: (t, dt) => {
        T = t; P.vel.set(0, 0, 0);
        const rise = smooth(.15, 1.7, t), fade = 1 - smooth(2.35, 2.75, t) + smooth(3.55, 3.8, t) * (1 - smooth(4.55, 5.1, t));
        const at_ = back.clone().setY(lerp(-.6, 3.0, rise));
        if (t > 3.55) at_.copy(C).addScaledVector(s, 0).addScaledVector(d, -10).setY(3.4);
        star.set(at_, 5.2 + .5 * Math.sin(t * 2), rise * clamp(fade), g.cam, g.time);
        const c = V(C.x, 1.45, C.z), gone = burst < 0 ? 1 : 1 - clamp((t - burst) / .3), grow = k => k < 0 ? 0 : clamp((t - k) / .09), thick = burst < 0 ? 1 + .12 * Math.sin(t * 30) : 1 + (t - burst) * 6;
        up.set(c, 3.3, .42 * thick, grow(cuts[0]), gone, g.cam); across.set(c, 3.3, .42 * thick, grow(cuts[1]), gone, g.cam);
        if (t > .2 && t < 2.4 && Math.random() < dt * 30) f.add.emit({ p: start.clone().add(V(rand(-1.2, 1.2), rand(0, .3), rand(-1.2, 1.2))), v: V(0, rand(.6, 1.6), 0), life: rand(.6, 1.2), s: rand(.03, .06), s1: .005, c: Math.random() < .5 ? LUZ.hot : LUZ.a, pow: 2, d: .2 });
      },
      cam: shots([
        // I. on him: low and close, the light growing behind
        [0, u => ({ pos: eye.clone().addScaledVector(d, -u * .7).add(V(0, u * .35, 0)), look: start.clone().setY(1.18 + u * .12), fov: 40 })],
        [1.55, u => ({ pos: start.clone().addScaledVector(d, 3.0 - u * .3).addScaledVector(s, -.25).setY(.3), look: start.clone().setY(1.75), fov: 50 })],
        // II. the cuts, from the side where both lines of the cross are seen
        [2.5, u => ({ pos: at(-4.6 + u * .3, 2.1, 1.15), look: at(.2, 0, 1.35), fov: 50 })],
        [3.55, u => ({ pos: at(-5.2 + u * .5, -.6, .7), look: at(.6, 0, 1.45), fov: 50 })],
        [4.5, u => ({ pos: at(-6.6 - u * .6, 1.4, 1.5), look: at(0, 0, 1.3), fov: 54 })],
        [5.2, u => ({ pos: at(-3.2, -4.4 + u * .5, 1.1), look: at(1.6, 0, 1.0), fov: 46 })],
      ], 6.2),
      end: () => { star.end(); up.end(); across.end(); },
    };
  },
  // Mil Trovões: the draw, one step through him, the storm of cuts that carries him off the floor, the thunder called down on the blade, the fall, and the sheath. The click of it is what cuts
  thousand(D, g, P, B, d) {
    const f = g.fx, { C, s, small, at, put, heart, pose, jolt } = stage(g, P, B, d), a = P.pal.a, hot = P.pal.hot, start = P.pos.clone();
    let lift = 0, want = 0, high = 0, fall = null, held = 0;
    const veins = [], crawl = (n, w = .012) => { for (let i = 0; i < n; i++) { const p = P.rig.world(pick(['shL', 'shR', 'foL', 'foR', 'chest', 'hips', 'ftL', 'ftR']), V()); f.relampago(p, p.clone().add(V(rand(-.5, .5), rand(-.4, .5), rand(-.5, .5))), w, .14, { ...BOLT, branch: 1 }); } };
    const hand = () => P.rig.world('haR'), blade = () => P.tip();
    const ev = [
      // I. the draw: the floor feels it first
      [0, () => { P.an.play(P.clips.ultIai); P.yaw = Math.atan2(d.x, d.z); f.dustRing(P.pos, 2.4); g.audio.noise(1.6, .3, 90, 900, { Q: 1, a: 1.2 }); g.audio.tone(70, 190, 1.7, .2, 'sawtooth', { a: 1.2, wet: .5 }); }],
      ...rows(7, .12, .1, i => { const p = around(start, rand(.5, 1.8), .04); f.relampago(start.clone().setY(.05), p, .012, .2, { ...BOLT, branch: 1 }); f.chao(start, BOLT.halo, 3.2, .3, .9); if (i === 2) { f.crack(start, 2.2, 5, a); f.chunks(start, 8, 4); } f.sparks(p.clone().setY(.1), a, 5, 4, { life: .4 }); }),
      ...rows(6, .72, .1, i => { const h = hand(), tip = blade(); f.relampago(h, tip, .02, .13, { ...BOLT, branch: 2 }); crawl(2); f.brilho(h, BOLT.halo, .5 + i * .12, .14, 1.3); lights.flash(h, a, 3 + i, .15, 1); g.audio.zap(.25 + i * .06); g.shake(.04 + i * .01); }),
      // II. one step
      [1.56, () => { g.slow(.35, .14); f.glint(hand(), '#ffffff', 1.4); g.audio.tone(1600, 2600, .2, .2, 'sine', { wet: .8 }); }],
      [1.70, () => { const from = P.chest(); for (let i = 0; i < 6; i++) { P.pos.lerpVectors(start, at(3.2, 0, 0), i / 6); P.fig.ghost(i % 2 ? P.pal.b : a, .2 + i * .07); } put(at(3.2, 0, 0), at(8, 0, 0)); P.an.play(P.clips.ultPass); const to = P.chest().setY(1.15); f.relampago(from, to, .09, .42, { ...BOLT, branch: 4, amp: .05 }); f.relampago(from.clone().setY(1.15), to, .03, .55, { ...BOLT, amp: .02, branch: 0 }); f.speedLines(heart(), d, a, 30); f.scar('cut', C, 3, P.pal, Math.atan2(d.x, d.z)); f.dustRing(C, 3); g.audio.zap(1.4); g.audio.swing(1); g.shake(.5); g.fov(11); }],
      [1.94, () => { const h = heart(); f.arc(P.pal, h, Math.atan2(d.x, d.z), .1, 3.4, .5); f.hitMark(P.pal, h, 2, d); f.burst(h, P.pal, 1.3); g.audio.hit(1); g.audio.thunder(.6); g.hitstop(.09); jolt(220); pose('recoil', { blend: .04 }); D.ultHit(.05, .1); g.impact(.7, hot, h); }],
      // III. the storm: from every side, and he is lifted by it
      ...rows(14, 2.34, .105, i => { const ang = i * 2.4 + .7, hi = (i % 4) * .34 + (i > 8 ? .5 : 0), q = around(C, 2.0 + (i % 3) * .25, Math.max(0, lift + hi - .2), ang), from = P.chest(); put(q); P.an.play(P.clips[['l1', 'l2', 'l3', 'l4'][i % 4]], { t: .11, blend: .01 }); P.fig.ghost(a, .28); const h = heart(); f.relampago(from, P.chest(), .022, .18, { ...BOLT, branch: 1, amp: .08 }); f.arc(P.pal, h.clone().add(V(0, rand(-.45, .45), 0)), ang, rand(-1.35, 1.35), 2.4 + (i % 3) * .4, .32, i % 2 ? 1 : -1); f.ring('#ffffff', h, .2, 2.2, .18, { up: true, face: yawDir(ang), w: .08 }); f.sparks(h, a, 12, 12, { life: .35 }); if (i % 2) strikeAt(f, around(C, rand(1.6, 4), .04), around(C, rand(2, 5), rand(7, 11)), .03, .22); if (i % 3 === 0) { f.chao(C, BOLT.halo, 5, .3, 1.2); f.hitMark(P.pal, h, 1, yawDir(ang + Math.PI)); } jolt(); want = small ? Math.min(1.5, .12 + i * .11) : 0; g.audio.swing(.8); g.audio.hit(.8); g.shake(.14); D.ultHit(.022); if (i === 1) pose('air', { blend: .08 }); }),
      // IV. up: the thunder comes to the blade
      [3.92, () => { high = 1; put(at(-1.2, .2, 4.6)); P.an.play(P.clips.ultRaise, { blend: .03 }); f.speedLines(P.chest(), V(0, 1, 0), a, 22); g.audio.vanish(); g.audio.noise(1, .4, 200, 3400, { Q: 1, a: .7 }); g.slow(.6, .45); }],
      ...rows(5, 4.05, .12, i => { const tip = blade(); strikeAt(f, tip, tip.clone().add(V(rand(-3.5, 3.5), rand(5, 9), rand(-3.5, 3.5))), .045 + i * .008, .24); crawl(4, .018); f.brilho(tip, BOLT.halo, 1.1 + i * .35, .2, 1.4); lights.flash(tip, a, 8 + i * 3, .22, 1.3); g.audio.zap(.5 + i * .12); g.audio.thunder(.3 + i * .12); g.shake(.1 + i * .04); }),
      // V. down
      [4.80, () => { fall = { from: P.alt, t: 4.8 }; P.an.play(P.clips.ultPlunge, { blend: .03 }); g.audio.swing(1); g.audio.dodge(1); }],
      [4.96, () => { fall = null; put(at(1.3, 0, 0), C); P.yaw = Math.atan2(d.x, d.z); want = 0; lift = 0; high = 0; const h = C.clone(); const sky = h.clone().setY(14); for (let i = 0; i < 4; i++) f.relampago(sky.clone().add(V(rand(-2, 2), 0, rand(-2, 2))), h.clone().setY(.05), .12 - i * .02, .5, { ...BOLT, branch: 4, wait: i * .04 }); f.pillar(h, P.pal, 1.2, 12, .55); f.chao(h, BOLT.halo, 11, .9, 2); f.brilho(h.clone().setY(1.2), BOLT.halo, 4, .3, 1.8); f.crack(h, 6, 8, a); f.chunks(h, 32, 13); f.dustRing(h, 5.5); f.ring(a, h, .5, 10, .55, { w: .2 }); for (let i = 0; i < 6; i++) f.arc(P.pal, h.clone().setY(1), rand(6), rand(-1.2, 1.2), 3 + i * .3, .4, pick([1, -1])); lights.flash(h.clone().setY(2), a, 30, .7, 2.2); g.clarao(MUNDO.tempestade, .7); g.audio.boom(1.4); g.audio.thunder(1.2); g.shake(.9); g.hitstop(.12); g.fov(12); g.impact(1, hot, h.setY(.6)); pose('down', { blend: .05 }); P.an.play(P.clips.ultLand, { blend: .03 }); P.trail.clear(); }],
      // VI. he walks clear of it and puts the sword away, without looking
      [5.55, () => { put(at(3.6, .2, 0), at(9, .2, 0)); P.an.play(P.clips.ultNoto, { blend: .16 }); smoke(f, C, 9, '#4a536e', 2.6, 2.2); g.audio.noise(.5, .2, 3000, 900, { Q: 2 }); }],
      ...rows(9, 5.6, .1, i => { const p = around(C, rand(.2, 1.6), rand(.05, 1.4)); f.relampago(p, p.clone().add(V(rand(-.7, .7), rand(-.5, .5), rand(-.7, .7))), .012, .16, { ...BOLT, branch: 1 }); f.embers(C.clone().setY(.5), P.pal, 3, 1.6); if (i % 3 === 0) f.chao(C, BOLT.halo, 5, .35, .7); }),
      [6.20, () => { held = 1; f.glint(hand(), '#ffffff', .9); g.audio.tone(2400, 2300, .6, .2, 'sine', { wet: .9 }); }],
      [7.12, () => { const h = heart(); g.audio.glass(.5); g.audio.ui(0); f.brilho(P.rig.world('hips'), '#ffffff', .8, .2, 1.4); for (let i = 0; i < 16; i++) f.arc(P.pal, C.clone().setY(rand(.5, 2)), rand(6), rand(-1.5, 1.5), 2.4 + rand(1.4), .42, pick([1, -1])); for (let i = 0; i < 12; i++) f.relampago(h, h.clone().add(V(rand(-3, 3), rand(-1.2, 2.4), rand(-3, 3))), .04, .4, { ...BOLT, branch: 2, wait: rand(0, .1) }); for (let i = 0; i < 6; i++) strikeAt(f, around(C, rand(.4, 2.4), .04), around(C, rand(1, 4), rand(9, 14)), .08, .45); f.chao(C, BOLT.halo, 12, 1.1, 2); f.burst(h, P.pal, 2.8); f.ring(a, C, .5, 12, .65, { w: .2 }); f.ring('#ffffff', h, .3, 6, .4, { up: true, face: d, w: .1 }); f.chunks(C, 26, 12); lights.flash(h, a, 34, .9, 2.4); g.audio.boom(1.5); g.audio.thunder(1.2); g.shake(1); g.fov(10); g.impact(1, hot, h); D.ultFinal(.64); }],
      [7.55, () => { smoke(f, C, 7, '#414a63', 3, 2.6); f.embers(C.clone().setY(1), P.pal, 24, 2.6); }],
    ];
    return { ev: inOrder(ev), dur: 8.3, tap: [6.72, 7.08],
      tick: (t, dt) => {
        lift = damp(lift, want, 7, dt); if (small && t > 2.3 && t < 4.96) B.alt = lift; else if (small && t >= 4.96) B.alt = 0;
        if (high && !fall) P.alt += dt * .25; if (fall) P.alt = lerp(fall.from, 0, clamp((t - fall.t) / .16) ** 2);
        if (fall) P.fig.ghost(a, .25);
        if (held && t < 7.12 && Math.random() < dt * 14) { const p = around(C, rand(.3, 1.2), rand(.3, 1.9)); f.relampago(p, p.clone().add(V(rand(-.4, .4), rand(-.4, .4), rand(-.4, .4))), .01, .12, { ...BOLT, branch: 0 }); }
      },
      cam: shots([
        [0, u => ({ pos: start.clone().addScaledVector(d, 1.55 - u * .35).addScaledVector(s, -.9).setY(.22), look: start.clone().addScaledVector(d, .1).setY(.5 + u * .25), fov: 40 })],
        [.62, u => { const h = hand(); return { pos: h.clone().addScaledVector(d, .9 - u * .25).addScaledVector(s, 1.0 - u * .2).add(V(0, .18, 0)), look: h.clone().addScaledVector(d, -.22), fov: 34 }; }],
        [1.16, u => ({ pos: start.clone().addScaledVector(d, 1.7 - u * .5).addScaledVector(s, -.55).setY(1.18), look: start.clone().setY(1.12), fov: 34 })],
        [1.68, u => ({ pos: at(.4, 7.6 - u * .3, 1.05), look: at(.4, 0, 1.05), fov: 52 })],
        [2.34, (u, t) => { const q = .9 + t * 1.5; return { pos: C.clone().add(V(Math.sin(q) * (6 - u), 1.2 + u, Math.cos(q) * (6 - u))), look: C.clone().setY(1.2 + lift * .7), fov: 50 }; }],
        [3.0, u => ({ pos: at(-2.6 + u * .5, 1.6, .35), look: C.clone().setY(1.5 + lift), fov: 56 })],
        [3.46, u => ({ pos: at(-1.6, -3.0 - u * 2, 4.4 + u), look: C.clone().setY(.9 + lift * .6), fov: 50 })],
        [3.92, u => ({ pos: P.pos.clone().addScaledVector(d, 2.3 - u * .4).addScaledVector(s, 1.2).setY(P.alt - 1.5 + u * .4), look: P.pos.clone().setY(P.alt + 1.7), fov: 58 })],
        [4.55, u => ({ pos: P.pos.clone().addScaledVector(d, 1.3 - u * .15).addScaledVector(s, -.7).setY(P.alt + 1.75), look: P.pos.clone().setY(P.alt + 1.5), fov: 40 })],
        [4.82, u => ({ pos: at(-4.6, 7.4, 1.0 + u * .5), look: at(0, 0, 2.4 - u * .8), fov: 58 })],
        [5.55, u => ({ pos: P.pos.clone().addScaledVector(d, 2.4 - u * .5).addScaledVector(s, -.9).setY(1.0), look: P.pos.clone().addScaledVector(d, -.7).setY(1.1), fov: 40 })],
        [6.20, u => ({ pos: P.pos.clone().addScaledVector(d, 2.1 - u * .3).addScaledVector(s, -1.35).setY(1.12), look: P.pos.clone().addScaledVector(d, -.05).setY(1.10), fov: 38 })],
        [7.10, u => ({ pos: at(5.6 + u * .8, -2.8, 1.1 + u * .5), look: at(.4, 0, 1.5), fov: 54 })],
      ], 8.3) };
  },

  // Soco Doentio: the veins light, the venom is drawn out of the ground into one fist, three blows open him, the fourth leaves it all inside, and he turns his back before closing his hand
  doentio(D, g, P, B, d) {
    const f = g.fx, { C, s, small, at, put, heart, pose, jolt } = stage(g, P, B, d), a = P.pal.a, hot = P.pal.hot, start = P.pos.clone(), gap = g.boss.mounted ? 3.1 : B.C.big ? 1.9 : 1.05, near = at(-gap, 0, 0), green = i => i % 2 ? '#3f8a22' : '#66b830';
    let orb = null, size = .06, want = .06, path = null, lift = 0, up = 0, lit = 0;
    const go = (to, t, secs, ghosts = 1) => { path = { from: P.pos.clone(), to, t, secs, ghosts }; };
    /** the venom leaves the floor in threads and runs into the fist */
    const drink = (n, r) => { const h = P.palmL(); for (let k = 0; k < n; k++) { const q = around(P.pos, rand(r * .5, r), rand(.05, .7)), v = h.clone().sub(q), secs = rand(.3, .5); f.add.emit({ p: q, v: v.multiplyScalar(1 / secs), life: secs, s: rand(.05, .1), s1: .03, c: k % 3 ? a : hot, pow: 2.2 }); } };
    const ev = [
      // I. the veins
      [0, () => { P.an.play(P.clips.ultClench); g.audio.tone(60, 120, 1.4, .24, 'sawtooth', { a: .5, wet: .4 }); g.audio.noise(1.2, .22, 120, 600, { Q: 1.4, a: .8 }); }],
      [.58, () => { lit = 1; const h = P.palmL(); orb = f.orb(P.pal); want = .1; f.brilho(h, a, .8, .25, 1.2); f.ring(a, h, .1, 1.1, .3, { up: true, face: d, w: .1 }); f.puff(h, green(1), 5, .5, 1.2, .8, .7); g.audio.punch(); g.audio.splash(.5); g.shake(.2); }],
      ...rows(5, .66, .14, i => { const h = P.palmL(); f.sparks(h, a, 6, 3, { life: .5, g: 4 }); f.fumaca(h.clone(), .5, .8, V(rand(-.3, .3), .9, rand(-.3, .3)), { col: green(i), dens: .5 }); lights.flash(h, a, 3, .2, 1); g.audio.noise(.1, .14, 1800, 500, { Q: 3 }); }),
      // II. the whole of it, out of the ground
      [1.36, () => { P.an.play(P.clips.ultGather, { blend: .08 }); want = .2; g.addPool(P.pos.clone(), 2.6, 4.2); f.dustRing(P.pos, 2.8); g.audio.noise(1.7, .34, 140, 1700, { Q: 1.2, a: 1.3 }); g.audio.tone(90, 460, 1.8, .2, 'sawtooth', { wet: .5, a: 1.2 }); }],
      ...rows(11, 1.45, .14, i => { drink(10 + i, 3.2 - i * .12); const h = P.palmL(); f.ring(i % 2 ? hot : a, h, 1.6 - i * .08, .12, .22, { up: true, face: d, w: .1 }); if (i % 2) { f.crack(P.pos, 1.2 + i * .24, 4, a); f.chunks(P.pos, 4, 3 + i * .4); } f.fumaca(around(P.pos, rand(.6, 1.8), .2), 1.3, 1.2, V(0, rand(.5, 1), 0), { col: green(i), dens: .5 }); f.chao(P.pos, '#4aa52c', 4.5, .25, .8 + i * .05); lights.flash(h, a, 4 + i, .2, 1.2); g.audio.noise(.12, .18, 2600, 800, { Q: 2 }); g.shake(.03 + i * .011); }),
      // III. three blows to open him
      [3.06, () => { want = .12; g.slow(.6, .12); P.an.play(P.clips.ultGather, { t: .5, blend: .02 }); f.glint(P.palmL(), hot, 1.4); g.audio.tone(900, 2000, .25, .18, 'sine', { wet: .8 }); }],
      [3.20, () => { go(near, 3.2, .1); f.speedLines(P.chest(), d, a, 24); f.dustRing(P.pos, 3); f.crack(P.pos, 2.4, 4, a); g.audio.dodge(1); g.fov(9); }],
      [3.30, () => { P.an.play(P.clips.ultJab, { blend: .02 }); const h = heart(); f.hitMark(P.pal, h, 1, d); f.burst(h, P.pal, .9); f.ring(a, h, .2, 1.8, .22, { up: true, face: d, w: .14 }); pose('recoil', { blend: .03 }); jolt(180); g.audio.punch(); g.audio.hit(1); g.shake(.4); g.hitstop(.07); g.impact(.5, hot, h); D.ultHit(.03, .08); }],
      [3.68, () => { P.an.play(P.clips.ultUpper, { blend: .02 }); const h = heart(); f.hitMark(P.pal, h, 2, V(0, 1, 0)); f.burst(h, P.pal, 1.2); f.pillar(C.clone(), P.pal, .7, 6, .4); f.speedLines(h, V(0, 1, 0), a, 22); f.puff(h, green(0), 10, 1.4, 3, 1.6, .9); f.crack(C, 3, 4, a); pose('air', { blend: .05 }); up = small ? 1.7 : 0; jolt(220); g.audio.punch(); g.audio.boom(.8); g.shake(.6); g.hitstop(.1); g.impact(.7, hot, h); D.ultHit(.03, .1); }],
      [4.12, () => { const q = at(-gap * .9, .2, 1.3); f.speedLines(P.chest(), q.clone().sub(P.pos).normalize(), a, 14); put(q); P.fig.ghost(a, .45); P.an.play(P.clips.sickKick, { t: .28, blend: .02 }); g.audio.vanish(); }],
      [4.28, () => { const h = heart(); f.arc(P.pal, h, Math.atan2(d.x, d.z), 1.45, 2.8, .36, 1); f.hitMark(P.pal, h, 2, V(0, -1, 0)); g.audio.swing(1); g.audio.hit(1); jolt(240); g.hitstop(.09); g.shake(.5); up = 0; D.ultHit(.03, .1); }],
      [4.42, () => { const q = C.clone(); f.crack(q, 4.5, 6, a); f.chunks(q, 24, 11); f.dustRing(q, 4.2); f.burst(q.clone().setY(.4), P.pal, 1.6); g.addPool(q.clone(), 2.4, 3); put(near); P.an.play(P.clips.ultGather, { t: .35, blend: .06 }); g.audio.boom(1); g.shake(.6); pose('rise', { blend: .12 }); }],
      // IV. and everything behind it, left in him
      ...rows(4, 4.7, .14, i => { drink(14, 2.4); const h = P.palmL(); want = .14 - i * .01; f.ring('#ffffff', h, 2.2 - i * .4, .1, .2, { up: true, face: d, w: .08 }); lights.flash(h, a, 8 + i * 3, .18, 1.3); g.audio.noise(.1, .2, 3200, 900, { Q: 3 }); g.shake(.08 + i * .02); }),
      [4.72, () => g.slow(.55, .55)],
      [5.34, () => { P.an.play(P.clips.ultDrive, { blend: .03 }); const c = P.chest(); f.speedLines(c, d, a, 28); f.crack(P.pos, 3, 5, a); f.dustRing(P.pos, 3.8); g.audio.swing(1); g.fov(11); }],
      [5.46, () => { const q = heart(); size = want = .34; for (let i = 0; i < 5; i++) f.ring(i % 2 ? '#ffffff' : a, q.clone().addScaledVector(d, i * .55), .2, 1.8 + i * .75, .3 + i * .07, { up: true, face: d, w: .16 }); f.star(q, hot, 3.4, .18, 3); f.burst(q, P.pal, 1.8); f.speedLines(q, d, a, 30); f.brilho(q, a, 3, .3, 1.6); g.audio.punch(); g.audio.boom(1.2); g.shake(.85); g.hitstop(.22); g.impact(1, hot, q); pose('recoil', { blend: .03 }); D.ultHit(.11, .18); B.an.impulse(240, rand(-60, 60)); }],
      // V. it swells; he does not wait to see
      [5.86, () => { orb?.end(); orb = f.orb(P.pal); size = .2; P.an.play(P.clips.ultClose, { blend: .2 }); const q = at(-gap - 1.5, -.5, 0); go(q, 5.86, .5, 0); P.yaw = Math.atan2(-d.x, -d.z); g.audio.tone(70, 140, 1.4, .22, 'sawtooth', { a: .8 }); }],
      ...rows(7, 5.95, .13, i => { const q = heart(), o = q.clone().add(V(rand(-.5, .5), rand(-.6, .6), rand(-.5, .5))); want = .22 + i * .045; for (let k = 0; k < 2; k++) f.bolt(q, q.clone().add(V(rand(-1.3, 1.3), rand(-.9, 1.1), rand(-1.3, 1.3))), k ? hot : a, .05, .2, .3); f.puff(o, green(i), 3, .7, 1.8, 1, .6); f.star(o, a, 1.3, .12); f.ring(a, q, 1.6, .2, .18, { up: true, face: d, w: .12 }); f.splash(o, 4, 4); if (i % 2) f.crack(C, 1.5 + i * .4, 3, a); jolt(150); lights.flash(q, a, 6 + i * 2, .18, 1.4); g.audio.hit(.7); g.audio.noise(.1, .2, 500 + i * 180, 200, { Q: 2 }); g.shake(.1 + i * .03); D.ultHit(.204 / 7); }),
      // VI. the hand closes
      [7.14, () => { g.audio.punch(); g.slow(.25, .12); f.glint(P.palmL(), '#ffffff', 1); }],
      [7.26, () => { const q = heart(), floor = q.clone().setY(0), far = q.clone().addScaledVector(d, 12), r = f.ray(P.pal); r.life(.75, k => r.set(q, far, 1.1 * (1 - k * k), 1)); orb?.end(); orb = null; lit = 0; f.burst(q, P.pal, 3.2); f.brilho(q, a, 4, .35, 1.8); for (let i = 0; i < 7; i++) f.ring(i % 2 ? '#ffffff' : a, q.clone().addScaledVector(d, i * 1.35), .3, 2.4 + i * .75, .4 + i * .07, { up: true, face: d, w: .18 }); for (let i = 0; i < 16; i++) { const to = floor.clone().addScaledVector(d, rand(.5, 7)).addScaledVector(s, rand(-2.8, 2.8)); f.fumaca(to.clone().setY(rand(.3, 1.6)), rand(1.6, 3), rand(1.3, 2.4), V(rand(-.5, .5), rand(.4, 1.2), rand(-.5, .5)).addScaledVector(d, rand(.5, 2.5)), { col: green(i), dens: .6, wait: rand(0, .15) }); } for (let i = 0; i < 4; i++) f.pillar(floor.clone().addScaledVector(d, rand(.5, 4)).addScaledVector(s, rand(-1.8, 1.8)), P.pal, rand(.3, .5), rand(2.5, 4), .5); f.crack(floor, 6.5, 8, a); f.ring(a, floor, .5, 13, .7, { w: .22 }); f.chunks(floor, 34, 13); f.speedLines(q, d, a, 34); f.splash(q, 30, 10); g.addPool(floor.clone().addScaledVector(d, 1.8), 4.6, 6); lights.flash(q, a, 30, .9, 2.4); g.audio.boom(1.7); g.audio.splash(1); g.shake(1); g.impact(1, hot, q); g.fov(12); D.ultFinal(.544); }],
      [7.75, () => { f.embers(C.clone().setY(1), P.pal, 20, 2.4); f.puff(P.pos, green(0), 4, .9, .8, 1, 1.2); }],
    ];
    return { ev: inOrder(ev), dur: 8.3, tap: [5.0, 5.32], end: () => { orb?.end(); P.fig.u.uVein.value = 0; },
      tick: (t, dt) => {
        if (lit) P.fig.u.uVein.value = 1;
        if (path && dt) { const u = clamp((t - path.t) / path.secs); P.pos.lerpVectors(path.from, path.to, smooth(0, 1, u)); if (path.ghosts) P.fig.ghost(a, .3); if (u >= 1) path = null; }
        lift = damp(lift, up, up ? 9 : 22, dt); if (small && t > 3.6 && t < 4.7) B.alt = lift; else if (small && t >= 4.7 && t < 4.8) B.alt = 0;
        if (t >= 4.1 && t < 4.42) P.alt = 1.3; else if (t >= 4.42) P.alt = 0;
        if (orb) { size = damp(size, want, 9, dt); const p = t < 5.46 ? P.palmL() : heart(); orb.set(p, size * (1 + .08 * Math.sin(t * 55)), 1); if (t < 5.46) lights.flash(p, a, 2 + size * 6, .1, .8); }
      },
      cam: shots([
        [0, u => ({ pos: start.clone().addScaledVector(d, 2.0 - u * .25).addScaledVector(s, .9).setY(1.05), look: start.clone().setY(1.18), fov: 34 })],
        [.78, u => ({ pos: start.clone().addScaledVector(d, 1.5 - u * .2).addScaledVector(s, -.6).setY(1.2), look: start.clone().setY(1.34), fov: 34 })],
        [1.36, (u, t) => { const q = Math.atan2(d.x, d.z) - 1.2 + u * 2.1; return { pos: start.clone().add(V(Math.sin(q) * (3.6 - u * .8), .45 + u * .5, Math.cos(q) * (3.6 - u * .8))), look: start.clone().setY(.95), fov: 46 }; }],
        [2.62, u => { const h = P.palmL(); return { pos: h.clone().addScaledVector(d, .35).addScaledVector(s, 1.9 - u * .3).add(V(0, .25, 0)), look: h.clone().addScaledVector(d, .15), fov: 40 }; }],
        [3.20, u => ({ pos: at(-1.0, 4.6 - u * .4, 1.0), look: at(-.7, 0, 1.15), fov: 46 })],
        [3.66, u => ({ pos: at(-3.0, -2.0, .3), look: at(0, 0, 1.4 + u * 1.1), fov: 56 })],
        [4.12, u => ({ pos: at(.8, 4.4, 2.3 - u * .6), look: at(-.3, 0, 1.3 - u * .5), fov: 50 })],
        [4.70, u => ({ pos: P.pos.clone().addScaledVector(d, .15).addScaledVector(s, 2.7 - u * .35).setY(.8), look: P.pos.clone().addScaledVector(d, .2).setY(1.05), fov: 40 })],
        [5.34, u => ({ pos: at(-.7, 4.4 - u * .2, 1.25), look: at(-.3, 0, 1.2), fov: 46 })],
        [5.86, u => ({ pos: P.pos.clone().addScaledVector(d, -2.4 + u * .2).addScaledVector(s, -1.05).setY(1.5), look: C.clone().setY(1.2), fov: 44 })],
        [6.55, u => ({ pos: P.pos.clone().addScaledVector(d, -1.35 + u * .1).addScaledVector(s, .55).setY(1.35), look: P.pos.clone().addScaledVector(d, .2).addScaledVector(s, -.1).setY(1.33), fov: 36 })],
        [7.24, u => ({ pos: at(-1.5 - u * .8, 9.6, 1.9 + u * .4), look: at(1.8, 0, 1.4), fov: 58 })],
      ], 8.3) };
  },

  // Wakaze: the palm lands and the gale grows against him, rising off the floor with walls of wind turning round both; crushed small, thrown; it bursts, and he stands with the sword low while the column dies.
  // Its cold twin does the same with frost: less damage at the end, and he comes out of it frozen
  wakaze(D, g, P, B, d) {
    const f = g.fx, { C, s, at, heart, pose, jolt, small } = stage(g, P, B, d), a = P.pal.a, hot = P.pal.hot, ride = B.huge, cold = ITEMS[P.kit.ult].cold, start = P.pos.clone();
    const frost = (p, n, r) => { for (let i = 0; i < n; i++) { const q = i / n * 6.283 + rand(.3), e = p.clone().setY(0).add(V(Math.sin(q) * r, 0, Math.cos(q) * r)); f.pane(P.pal, e.clone().setY(rand(.6, 1.3)), q, rand(1.2, 2), .9); f.bolt(e, e.clone().setY(rand(1, 2.4)), a, .1, .5, .15); } f.glass(p, P.pal, n * 4, 9); g.audio.glass(Math.min(1.4, .3 + n * .1)); };
    const O = P.orb || f.rasen(P.pal), home = V(), hold = C.clone(); P.orb = O;
    let r = .3, want = .5, fly = 0, spin = 0, out = 0, rise = 0, up = 0, push = 0, wind = null, column = null, ws = 0, cs = 0, dust = 0;
    const ev = [
      [0, () => P.an.play(P.clips.waHit)],
      [.07, () => { const p = P.palmL(); g.clarao(mundoDe(P.pal), .8, p); g.audio.boom(.6); g.audio.zap(.6); g.shake(.5); g.hitstop(.1); f.star(p, a, 2.6, .16, 3); f.ring('#ffffff', p, .2, 2.4, .25, { up: true, face: d, w: .12 }); f.dustRing(C, 3); pose('recoil', { blend: .04 }); D.ultHit(.06, .1); }],
      // I. it grows against him
      [.32, () => { P.an.play(P.clips.ultPush); wind = f.ventania(P.pal); pose('air', { blend: .2 }); up = small ? .55 : 0; g.audio.noise(2.4, .4, 500, 2600, { Q: .8, a: 1.2, wet: .4 }); }],
      ...rows(13, .34, .17, i => { const p = P.palmL().addScaledVector(d, r * .6), q0 = i * 1.9; want = .42 + i * .026; for (let k = 0; k < 3; k++) { const q = q0 + k * 2.09, o = s.clone().multiplyScalar(Math.cos(q)).add(V(0, Math.sin(q), 0)); f.sparks(p.clone().addScaledVector(o, r), a, 5, 12, { dir: o.applyAxisAngle(d, 1.4), spread: .35, life: .35 }); } f.ring(i % 2 ? '#ffffff' : a, p, r, r + 1.5, .24, { up: true, face: d, w: .1 }); jolt(90); if (cold && i % 3 === 0) frost(heart(), 2 + (i / 3 | 0), 1.1); if (i % 2) { f.puff(P.pos, '#b9b0a6', 3, .6, 3.4, .5); f.chunks(around(C, rand(.6, 2), 0), 3, 4 + i * .3); } if (i % 3 === 1) { f.crack(C, 1.4 + i * .2, 4, a); f.arc(P.pal, heart(), rand(6.28), rand(-1.4, 1.4), 2 + i * .14, .36, pick([1, -1])); } if (i % 4 === 2) f.dustRing(C, 2 + i * .18); f.chao(C, a, 4 + i * .2, .25, .5); g.audio.noise(.16, .2, 1200 + i * 160, 3000 + i * 200, { Q: 2 }); g.shake(.07 + i * .006); D.ultHit(.018); }),
      [1.14, () => { push = .35; f.speedLines(P.chest(), d, a, 18); f.crack(P.pos, 2, 4, a); g.audio.swing(.7); }],
      // II. crushed into the palm
      [2.66, () => { P.an.play(P.clips.ultCrush, { blend: .08 }); want = .22; g.slow(.5, .4); g.audio.noise(.7, .4, 300, 4200, { Q: 1, a: .5 }); g.audio.tone(300, 1500, .7, .2, 'sine', { wet: .8, a: .5 }); }],
      ...rows(4, 2.72, .1, i => { const p = P.palmL().addScaledVector(d, .16); f.ring(i % 2 ? '#ffffff' : a, p, 2.6 - i * .4, .15, .2, { up: true, face: d, w: .09 }); for (let k = 0; k < 8; k++) { const q = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(1.2, 2.2)); f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-4.6), life: .22, s: .05, c: a, pow: 2 }); } lights.flash(p, a, 7 + i * 3, .16, 1.2); g.shake(.08); }),
      // III. thrown
      [3.30, () => { fly = ride ? 0 : 1; out = 1; want = 1.3; up = small ? 1.1 : 0; hold.copy(B.pos); P.an.play(P.clips.ultThrow, { blend: .02 }); pose('blown', { blend: .06 }); const p = P.palmL(); f.crack(P.pos, 3.5, 5, a); f.dustRing(P.pos, 4.4); f.chunks(P.pos, 18, 9); for (let i = 0; i < 5; i++) f.ring(i % 2 ? '#ffffff' : a, p.clone().addScaledVector(d, i * .9), .3, 2.2 + i * .55, .35 + i * .07, { up: true, face: d, w: .16 }); f.speedLines(p, d, a, 30); f.brilho(p, a, 2.4, .25, 1.4); g.audio.boom(1); g.audio.dodge(1); g.shake(.7); g.hitstop(.1); g.impact(.8, hot); g.fov(10); D.ultHit(.1, .1); }],
      [3.62, () => { P.an.play(P.clips.ultRest, { blend: .18 }); wind?.end(); wind = null; }],
      // IV. and there it opens
      [4.36, () => { const p = heart(), q = p.clone().setY(0); fly = 0; want = 3.8; f.burst(p, P.pal, 3); f.crack(q, 6.5, 7, a); column = f.ventania(P.pal); cs = .2; home.copy(p); if (cold) { frost(p, 12, 2.8); frost(p, 9, 4.6); } f.tornado(P.pal, q, 4.6, 9, 1.4); f.ring(a, q, .5, 14, .7, { w: .22 }); f.ring('#ffffff', q, .5, 9, .5, { w: .1 }); for (let i = 0; i < 11; i++) f.arc(P.pal, p, rand(6.28), rand(-1.5, 1.5), 3 + i * .28, .55, pick([1, -1]), rand(-.5, .5)); for (let i = 0; i < 24; i++) P.seed(p, 6); f.chunks(q, 40, 15); smoke(f, q, 10, cold ? '#b8d4e0' : '#9a948a', 3.4, 2.8); f.chao(q, a, 12, .8, 1.4); f.brilho(p, a, 4.5, .35, 1.6); lights.flash(p, a, 28, .9, 2.2); g.audio.boom(1.6); g.audio.noise(2, .5, 300, 2600, { Q: .8, wet: .6 }); g.shake(1); g.hitstop(.14); g.impact(1, hot, p); g.fov(12); B.alt = 0; B.valt = 0; up = 0; rise = 0; D.ultFinal(cold ? .5 : .606); if (cold && !B.dead) B.chill(cold * P.H.attr.hold); }],
      ...rows(8, 4.5, .15, i => { const q = home.clone().setY(0); f.arc(P.pal, q.clone().setY(.6 + i * .55), i * 2.3, rand(-.35, .35), 2.6 + i * .18, .42, i % 2 ? 1 : -1); f.chunks(around(q, rand(.5, 2.4), 0), 4, 6); if (i % 2) f.ring(a, q, 1, 5 + i * .6, .45, { w: .12 }); if (cold && i % 3 === 0) frost(q.clone().setY(1), 5, 3 + i * .3); g.shake(.2 - i * .02); }),
      [4.62, () => { if (column) { dust = 1; } P.endOrb(); }],
      [5.5, () => { column?.end(); column = null; smoke(f, home.clone().setY(0), 6, cold ? '#a9c4d0' : '#8a857c', 2.8, 2.4); f.embers(home.clone().setY(1.6), P.pal, 30, 3); g.audio.noise(1, .25, 900, 200, { Q: 1 }); }],
      [5.9, () => { for (let i = 0; i < 14; i++) f.nrm.emit({ p: around(home, rand(.3, 3.4), rand(3, 5.5)), v: V(rand(-.6, .6), rand(-.4, .2), rand(-.6, .6)), life: rand(.7, 1.1), s: rand(.08, .2), s1: .05, g: 12, c: '#6b5e57', t: 2, w: rand(-9, 9), floor: true }); }],
    ];
    return { ev: inOrder(ev), dur: 6.6, tap: [2.96, 3.26], end: () => { P.endOrb(); wind?.drop?.(); column?.drop?.(); wind = column = null; },
      tick: (t, dt) => {
        r = damp(r, want, out && want > 3 ? 11 : 6, dt);
        if (push && dt) { const k = Math.min(push, dt * 1.4); push -= k; P.pos.addScaledVector(d, k * .5); B.pos.addScaledVector(d, k * .5); hold.copy(B.pos); }
        if (ride && !out) P.alt = damp(P.alt, Math.max(0, heart().y - 1.35), 12, dt); if (ride && out) P.alt = Math.max(0, P.alt - 9 * dt);
        rise = damp(rise, up, 4, dt); if (small && !fly && t > .3 && t < 4.36) B.alt = rise;
        if (fly) { hold.addScaledVector(d, 7 * dt); const l = Math.hypot(hold.x, hold.z), m = g.arenaR - 1; if (l > m) hold.multiplyScalar(m / l); B.pos.x = hold.x; B.pos.z = hold.z; B.alt = damp(B.alt, 1.1, 7, dt); B.yaw += 15 * dt; if ((spin += dt) > .05) { spin = 0; f.ring(a, heart(), .4, 2.4, .32, { up: true, face: d, w: .12 }); f.puff(B.pos, '#d9cbbd', 2, 1.1, 3, .4); f.speedLines(heart(), d, a, 5); if (cold) f.pane(P.pal, hold.clone().setY(.7), rand(6.28), 1.3, 1); } }
        if (wind) { ws = damp(ws, Math.min(2.2, .9 + t * .5), 6, dt); const m = P.palmL().lerp(C, .55).setY(0); wind.set(m, ws, P.pal, dt); }
        if (column) { cs = damp(cs, dust ? 3.3 : 2.6, 5, dt); column.set(home.clone().setY(0), cs, P.pal, dt); }
        if (P.orb) { if (t < 4.36) home.copy(out ? heart() : P.palmL().addScaledVector(d, r * .75)); P.orb.set(home, r * (1 + .05 * Math.sin(t * 60)), t < 4.36 ? 1 : Math.max(0, 1 - (t - 4.36) / .28)); lights.flash(home, a, 2.5 + Math.min(r, 3), .1, .8); }
      },
      cam: shots([
        [0, u => ({ pos: P.pos.clone().addScaledVector(d, -1.4).addScaledVector(s, -1.9 + u * .2).setY(1.35 + P.alt), look: heart().lerp(P.palmL(), .4), fov: 46 })],
        [.62, u => ({ pos: at(-.6 + u * .2, -4.3 + u * .5, 1.15 + P.alt * .8), look: at(-.5, 0, 1.3 + P.alt * .8), fov: 44 })],
        [1.20, u => { const p = P.palmL(); return { pos: p.clone().addScaledVector(d, -.5 + u * .2).addScaledVector(s, -2.5 + u * .25).add(V(0, .25, 0)), look: p.clone(), fov: 40 }; }],
        [1.74, u => ({ pos: at(1.9 - u * .4, -1.9, .35), look: P.pos.clone().addScaledVector(d, .5).setY(1.3 + P.alt), fov: 54 })],
        [2.24, u => ({ pos: at(-1.4, 4.6 - u * 1.4, 3.9 - u * .5), look: at(-.55, 0, .9), fov: 48 })],
        [2.66, u => ({ pos: P.pos.clone().addScaledVector(d, .2).addScaledVector(s, -2.9 + u * .4).setY(1.5 + P.alt), look: P.pos.clone().addScaledVector(d, .55).setY(1.28 + P.alt), fov: 38 })],
        [3.30, u => ({ pos: P.pos.clone().addScaledVector(d, -2.6 - u * .5).addScaledVector(s, 1.5).setY(1.5), look: heart().lerp(P.pos.clone().setY(1.2), .2), fov: 54 })],
        [3.86, u => ({ pos: P.pos.clone().addScaledVector(d, 1.25 - u * .2).addScaledVector(s, 1.0).setY(1.25), look: P.pos.clone().setY(1.3), fov: 34 })],
        [4.34, u => { const q = home.clone().setY(0); return { pos: C.clone().lerp(q, .5).addScaledVector(s, 10.4 + u).addScaledVector(d, -3.6).setY(2.2), look: q.addScaledVector(d, -.6).setY(2.6), fov: 60 }; }],
        [5.30, u => ({ pos: P.pos.clone().addScaledVector(d, -2.7 + u * .4).addScaledVector(s, -.8).setY(.7 + u * .3), look: home.clone().setY(1.9), fov: 50 })],
      ], 6.6) };
  },

  // Ataque de Trio: each shows what he brings, three crossings, the wind throws him up, the venom brings him down, the lightning cuts him before he lands, a flurry, and the blow of the three
  trio(D, g, P, B, d, Partner) {
    const f = g.fx, { C, s, small, heart, pose, jolt } = stage(g, P, B, d), mates = ITEMS.trio.with.filter(k => k !== P.id).map(id => new Partner(g, id, g.figs[id], () => { }, 'act'));
    const all = [P, ...mates], base = Math.atan2(-d.x, -d.z), pal = i => all[i].pal || P.pal, idx = id => id === P.id ? 0 : 1 + mates.findIndex(m => m.id === id), T = idx('thomas'), M = idx('mikhail'), S = idx('shinkai');
    const yawTo = (a, p) => { a.yaw = Math.atan2(C.x - p.x, C.z - p.z); }, put = (i, a, r, h = 0) => { const q = all[i]; q.pos.set(C.x + Math.sin(a) * r, 0, C.z + Math.cos(a) * r); q.alt = h; if (i === 0) P.valt = 0; yawTo(q, q.pos); }, play = (i, c, o) => all[i].an.play(all[i].clips[c] || all[i].clips.l1, o);
    const circle = r => all.forEach((_, i) => put(i, base + i * 2.094, r)), mid = i => all[i].pos.clone().setY((all[i].alt || 0) + 1.15);
    circle(3.6); all.forEach((_, i) => play(i, 'charge'));
    let lift = 0, up = 0, falls = [], gathering = 0, wind = null, ws = .8;
    /** each element as it shows round him */
    const flare = (i, big) => { const p = mid(i), c = pal(i); if (i === S) for (let k = 0; k < (big ? 8 : 4); k++) f.relampago(p, p.clone().add(V(rand(-1, 1), rand(-1, 1.6), rand(-1, 1))), .025, .24, { ...BOLT, branch: 2 }); else if (i === T) { for (let k = 0; k < (big ? 9 : 5); k++) f.fumaca(around(all[i].pos, rand(.2, .9), (all[i].alt || 0) + rand(.1, 1.2)), rand(.8, 1.4), rand(.6, 1.1), V(0, rand(.6, 1.6), 0), { col: k % 2 ? '#3f8a22' : '#66b830', dens: .55 }); f.sparks(p, c.a, 10, 5, { life: .5, g: -3 }); } else { f.ring(c.a, all[i].pos, 1.6, .3, .4, { w: .14 }); for (let k = 0; k < (big ? 4 : 2); k++) f.arc(c, p.clone().add(V(0, rand(-.6, .5), 0)), rand(6.28), rand(-.4, .4), 1 + k * .25, .36, k % 2 ? 1 : -1); f.dustRing(all[i].pos, 1.8); } f.brilho(p, c.a, big ? 1.4 : .9, .3, .9); f.chao(all[i].pos, c.a, 3, .5, 1); lights.flash(p, c.a, 9, .4, 1.2); };
    const slash = (i, a, big) => { const h = heart(); f.arc(pal(i), h.add(V(0, rand(-.5, .5), 0)), a, rand(-1.2, 1.2), big ? 4.2 : 2.8, big ? .44 : .3, i % 2 ? 1 : -1); f.sparks(heart(), pal(i).a, 14, 12); g.audio.swing(1); g.audio.hit(1); jolt(130); };
    const hit = (i, dir, k = 1) => { const h = heart(); f.hitMark(pal(i), h, k, dir); f.burst(h, pal(i), .7 + k * .35); if (i === S) { strikeAt(f, h, h.clone().add(V(rand(-2, 2), 6, rand(-2, 2))), .06, .24); g.audio.zap(.8); } if (i === T) { f.splash(h, 10, 7); f.puff(h, '#66b830', 6, 1, 2.4, 1.2, .8); g.audio.splash(.6); } if (i === M) { f.ring(pal(i).a, h, .2, 2.4, .25, { up: true, face: dir, w: .14 }); g.audio.noise(.3, .3, 600, 2600, { Q: 1 }); } g.audio.punch(); };
    const ev = [
      // I. each in his turn
      [0, () => { g.audio.tone(100, 200, 1.4, .2, 'sawtooth', { a: .8 }); }],
      ...[0, 1, 2].flatMap(i => [[i * .52 + .04, () => { play(i, ['ultIai', 'ultClench', 'ultRest'][[S, T, M].indexOf(i)], i === S ? { t: .5 } : { t: .2 }); flare(i, 1); g.audio.swing(.6); g.audio.hit(.4); g.shake(.2); }], [i * .52 + .3, () => flare(i)]]),
      // II. three crossings
      [1.6, () => { circle(3.6); all.forEach((_, i) => { play(i, 'charge'); flare(i); }); }],
      ...rows(3, 2.15, .42, i => { const a = base + i * 2.094, from = mid(i); play(i, ['l2', 'l3', 'l4'][i], { t: .1, blend: .02 }); if (i === 0) P.fig.ghost(pal(i).a, .35); put(i, a + Math.PI, 2.4); all[i].yaw += Math.PI; const to = mid(i); f.speedLines(from, to.clone().sub(from).normalize(), pal(i).a, 22); f.bolt(from, to, pal(i).a, .1, .3, .3); f.scar('cut', C, 2.4, pal(i), a); slash(i, a, 1); hit(i, yawDir(a + Math.PI), 1); pose('recoil', { blend: .03 }); g.shake(.4); g.hitstop(.07); g.impact(.6, pal(i).hot); D.ultHit(.06); }),
      // III. up, down, and cut before he lands
      [3.55, () => { put(M, base + .7, 1.25); play(M, 'launch', { t: .12, blend: .02 }); }],
      [3.7, () => { up = small ? 2.7 : 0; wind = f.ventania(pal(M)); f.tornado(pal(M), C.clone(), 2.2, 6, .8); pose('air', { blend: .06 }); hit(M, V(0, 1, 0), 2); g.audio.boom(.7); g.shake(.5); g.hitstop(.08); D.ultHit(.02); }],
      [4.5, () => { wind?.end(); wind = null; }],
      [4.12, () => { put(T, base - .9, 1.3, 4.3); play(T, 'airSlam', { rate: .7, blend: .02 }); if (T === 0) P.fig.ghost(pal(T).a, .4); flare(T, 1); g.audio.vanish(); }],
      [4.4, () => { up = small ? 1.3 : 0; falls.push({ i: T, t: 4.4, from: 4.3, to: 2 }); hit(T, V(0, -1, 0), 2); slash(T, base, 1); g.shake(.55); g.hitstop(.1); D.ultHit(.02); }],
      [4.7, () => { const from = mid(S); put(S, base + 2.6, 2.6, 1.5); const a = from.clone(); put(S, base - .55, 2.2, 1.5); play(S, 'l3', { t: .11, blend: .01 }); f.relampago(a, mid(S), .08, .4, { ...BOLT, branch: 3 }); if (S === 0) P.fig.ghost(pal(S).a, .4); hit(S, yawDir(base + 2.6), 2); slash(S, base + 1, 1); falls.push({ i: T, t: 4.7, from: 2, to: 0 }); g.audio.thunder(.8); g.shake(.55); g.hitstop(.1); D.ultHit(.02); }],
      [5.02, () => { up = 0; falls.push({ i: S, t: 5.02, from: 1.5, to: 0 }); const q = C.clone(); f.crack(q, 4, 5, '#ffffff'); f.chunks(q, 18, 9); f.dustRing(q, 3.6); pose('down', { blend: .05 }); g.audio.boom(1); g.shake(.6); }],
      // IV. the flurry
      ...rows(9, 5.3, .11, n => { const i = n % 3, a = n * 2.4 + 1; if (i === 0) P.fig.ghost(pal(i).a, .25); put(i, a, 1.9); play(i, ['l1', 'l2', 'l3'][n % 3], { t: .12, blend: .01 }); slash(i, a); if (n % 3 === 2) { hit(i, yawDir(a + Math.PI), 1); f.ring('#ffffff', heart(), .2, 2.8, .2, { up: true, face: yawDir(a), w: .08 }); } D.ultHit(.32 / 9); g.shake(.18); }),
      // V. the three of them, at once
      [6.36, () => { pose('rise', { blend: .15 }); circle(3.4); all.forEach((_, i) => { play(i, 'twinCut', { blend: .04 }); f.speedLines(mid(i), V(0, 0, 1), pal(i).a, 8); }); gathering = 1; g.audio.tone(200, 1600, .9, .24, 'sawtooth', { a: .7, wet: .6 }); g.audio.noise(.9, .35, 200, 3000, { Q: 1, a: .7 }); g.slow(.6, .4); }],
      ...rows(4, 6.42, .14, k => all.forEach((_, i) => flare(i, k > 1))),
      [6.98, () => { gathering = 0; all.forEach((_, i) => f.glint(mid(i).setY(1.5), pal(i).a, 1.3)); g.audio.tone(900, 2200, .5, .2, 'sine', { wet: .8 }); }],
      [7.18, () => all.forEach((_, i) => { if (i === 0) P.fig.ghost(pal(i).a, .5); put(i, base + i * 2.094, 1.5); })],
      [7.24, () => { for (let i = 0; i < 3; i++) { const a = mid(i), b = heart(), r = f.ray(pal(i)); r.life(.55, k => r.set(a, b, .55 * (1 - k * k), 1)); slash(i, base + i * 2.094, 1); f.ring(pal(i).a, C, .5, 6 + i * 2.5, .55 + i * .08, { w: .2 }); f.bolt(C.clone().setY(13), C, pal(i).a, .18, .55, 1.3); f.chao(C, pal(i).a, 8 + i * 2, .9, 1); } const h = C.clone().setY(1.3); f.pillar(C, pal(M), 1.6, 12, .7); f.burst(h, P.pal, 3); f.brilho(h, '#dfe8ff', 4.5, .35, 1.6); f.crack(C, 6.5, 8, '#ffffff'); f.chunks(C, 40, 14); f.splash(h, 30, 10); smoke(f, C, 12, '#6a7288', 3.2, 2.8); lights.flash(h, '#ffffff', 34, .9, 2.2); g.audio.boom(1.6); g.audio.thunder(1.1); g.audio.glass(.8); g.shake(1); g.hitstop(.18); g.impact(1, '#ffffff', h); g.fov(12); D.ultFinal(.44); }],
      // VI. they stand
      [7.75, () => { [S, T, M].forEach((i, k) => { const a = base + (k - 1) * .62; put(i, a, 3.1); all[i].yaw = base; play(i, ['ultNoto', 'ultClose', 'ultRest'][k], { blend: .12, t: [0, .2, .1][k] }); }); }],
      ...rows(5, 7.85, .16, i => { f.embers(C.clone().setY(.8), pal(i % 3), 8, 2.2); const p = around(C, rand(.4, 2), rand(.1, 1)); f.relampago(p, p.clone().add(V(rand(-.6, .6), rand(-.4, .4), rand(-.6, .6))), .012, .16, { ...BOLT, branch: 0 }); }),
      [8.62, () => mates.forEach(a => a.end())],
    ];
    const front = yawDir(base), side = V(front.z, 0, -front.x), F = (fwd, sd, y) => C.clone().addScaledVector(front, fwd).addScaledVector(side, sd).setY(y);
    const close = i => u => { const p = all[i].pos, to = V(C.x - p.x, 0, C.z - p.z).normalize(), x = V(to.z, 0, -to.x); return { pos: p.clone().addScaledVector(to, 1.9 - u * .4).addScaledVector(x, .75 - u * .3).setY(.95 + u * .25), look: p.clone().setY(1.25), fov: 38 }; };
    return { ev: inOrder(ev), actors: mates, dur: 8.8, tap: [6.86, 7.18], end: () => { mates.forEach(a => a.end()); wind?.drop(); wind = null; },
      tick: (t, dt) => {
        if (wind) { ws = damp(ws, 2.1, 6, dt); wind.set(C, ws, pal(M), dt); }
        lift = damp(lift, up, up ? 8 : 14, dt); if (small && t > 3.6 && t < 5.3) B.alt = lift; else if (small && t >= 5.3 && t < 5.4) B.alt = 0;
        for (const w of falls) if (t < w.t + .24) all[w.i].alt = lerp(w.from, w.to, clamp((t - w.t) / .22)); falls = falls.filter(w => t < w.t + .24);
        if (gathering && dt) for (let i = 0; i < 3; i++) if (Math.random() < .7) { const p = mid(i), q = V(rand(-1, 1), rand(-.8, 1), rand(-1, 1)).normalize().multiplyScalar(rand(1, 1.8)); f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-4.5), life: .24, s: .05, c: pal(i).a, pow: 2 }); }
      },
      cam: shots([
        [0, close(0)], [.52, close(1)], [1.04, close(2)],
        [1.6, u => ({ pos: F(7.6 - u * .8, 2.0 - u, 2.4 - u * .6), look: C.clone().setY(1.1), fov: 52 })],
        [2.15, (u, t) => { const a = base + 1.1 + t * .9; return { pos: C.clone().add(V(Math.sin(a) * 6.4, 1.9, Math.cos(a) * 6.4)), look: C.clone().setY(1.2), fov: 50 }; }],
        [3.52, u => ({ pos: F(3.4 - u * .3, 3.2, .35), look: C.clone().setY(1.2 + lift * .9), fov: 56 })],
        [4.12, u => ({ pos: F(1.2, -6 + u * .8, 3.6 - u), look: C.clone().setY(2.0 + lift * .3), fov: 52 })],
        [4.68, u => ({ pos: F(4.6 - u * .6, 3.4, 1.4), look: C.clone().setY(1.3 + lift * .5), fov: 50 })],
        [5.3, (u, t) => { const a = base - 1.3 - t * 1.6; return { pos: C.clone().add(V(Math.sin(a) * 5.2, 1.3 + u * 2.2, Math.cos(a) * 5.2)), look: C.clone().setY(1.2), fov: 52 }; }],
        [6.36, u => ({ pos: F(7.4 - u * 1.2, 2.6, .7), look: C.clone().setY(1.3), fov: 52 })],
        [7.2, u => ({ pos: F(8.8 + u, 3.6, 2.6 + u), look: C.clone().setY(1.5), fov: 56 })],
        [7.75, u => ({ pos: F(7.6 - u * 1.6, .4, .75), look: F(1.5, 0, 1.25), fov: 40 })],
      ], 8.8) };
  },
};
