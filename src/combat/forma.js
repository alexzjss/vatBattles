// The two transformations, staged like a scene of their own. Forma Dourada is rage: it is held in, it breaks out, and he looks up at who is to pay for it.
// Forma Prateada is calm: nothing is forced, and the change is finished when he opens his eyes. The poses: anim/heroPoses.js; the times: FORMA.
import { V, yawDir, rand, clamp, lerp, smooth } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { mundoDe } from '../vfx/tinta.js'; import { RULES as R } from './arts.js'; import { FORMA } from '../anim/heroPoses.js'; import { FORMS } from './skillset.js';

const gold = P => P.H.form === 'dourada', times = P => FORMA[P.H.form] || FORMA.dourada;
/** true once, on the step that passes `at` */
const at = (P, t, when) => P.fs < when && t >= when;

export function formaStart(P) {
  const g = P.g, T = times(P); P.fs = -1; P.emit_ = 0; P.inv = T.end + .9;
  if (gold(P)) { g.audio.heartbeat(); g.audio.tone(48, 62, 3, .3, 'sawtooth', { a: .8, wet: .5 }); }
  else { g.audio.bell(); g.audio.noise(T.burst, .10, 250, 900, { Q: .6, a: 1.2, wet: .7 }); }
}

/** what shows on him at this moment: the face, the colour of the hair and eyes (0..1), how much aura, and whether the lens is on his face */
export function formaLook(P) {
  const t = P.t, T = times(P), k = clamp((t - T.look) / (T.burst - T.look));
  if (gold(P)) {
    // the hair catches and lets go, more often the nearer it is, until it stays
    const catches = t > T.look && Math.sin(t * (9 + 26 * k)) + Math.sin(t * 23) * .35 > 1.05 - 1.25 * k;
    const after = t >= T.burst, near = t > T.look + 1.0 && t < T.burst - .2;
    return { face: t < .55 ? 0 : t < T.burst - .12 ? 11 : t < T.held + .1 ? 9 : t < T.held + .6 ? 0 : 10, hair: after ? 1 : catches ? .9 : 0, eye: 0, ki: after ? t < T.held ? 1 : .8 : catches ? .75 : 0, close: t < T.look || near };
  }
  const after = t >= T.burst;
  return { face: t < T.held + .55 ? 6 : 8, hair: after ? 1 : .6 * smooth(T.look + .2, T.burst, t), eye: after ? 1 : 0, ki: after ? .55 : .3 * k, close: t < T.look };
}

export function formaStep(P, dt, t) {
  const g = P.g, f = g.fx, A = P.formPal, T = times(P), I = g.input, c = P.chest(); P.vel.set(0, 0, 0);
  // an attack button: once he has been seen, straight to the change; once it has been seen, straight back to the fight
  if (I.buffered('light') || I.buffered('heavy') || I.buffered('dodge')) { if (t > T.look * .6 && t < T.burst - .2) P.fs = t = P.t = P.an.t = T.burst - .1; else if (t > T.held + .2 && t < T.end - .3) t = P.t = P.an.t = T.end - .05; } I.press = {};
  if (t < T.burst) g.clarao(mundoDe(A), .12, c); // the arena stays dark behind him
  (gold(P) ? build : breathe)(P, dt, t, T, c);
  if (!P.fired && t >= T.burst) { P.fired = 1; P.awake = R.awake.time; P.tint(); (gold(P) ? erupt : bloom)(P, c); const B = g.boss; if (P.pos.distanceTo(B.pos) < 5.5) B.react('break', P.toBoss()); }
  P.fs = t;
  if (t > T.end) { g.cut0 = 1; g.hud.cine(false); P.toMove(); } // a hard cut back: the lens never travels through him
}

/** rage: the sky closes, the floor gives up stones, lightning finds him */
function build(P, dt, t, T, c) {
  const g = P.g, f = g.fx, A = P.formPal, k = clamp((t - T.look) / (T.burst - T.look));
  if (at(P, t, .55)) g.audio.heartbeat();
  if (at(P, t, 1.02)) { g.audio.heartbeat(); g.audio.thunder(.5); g.shake(.2); }
  if (t < T.look) { g.shake(.006 * clamp((t - .4) / .6)); return; }
  if (t >= T.burst) { if (t < T.held) { g.shake(.05); f.storm(A, .9); if ((P.emit_ -= dt) <= 0) { P.emit_ = .13; const q = rand(6.283); f.bolt(P.pos.clone().add(V(Math.sin(q) * rand(.5, 1.1), .05, Math.cos(q) * rand(.5, 1.1))), c.clone().add(V(rand(-.4, .4), rand(-.2, .7), rand(-.4, .4))), rand() < .4 ? '#ffffff' : A.a, .02, .12); } } return; }
  if (at(P, t, T.look)) { f.dustRing(P.pos, 2.2); f.crack(P.pos, 1.8, 2.5, A.a); g.audio.boom(.45); g.shake(.25); }
  g.shake(.012 + .055 * k); f.storm(A, .3 + .55 * k);
  if ((P.emit_ -= dt) > 0) return; P.emit_ = lerp(.12, .045, k);
  const q = rand(6.283), r = rand(.7, 3.2), p = V(P.pos.x + Math.sin(q) * r, .05, P.pos.z + Math.cos(q) * r), s = rand(.03, .05 + .08 * k);
  f.nrm.emit({ p, v: V(0, rand(.35, .7) + k, 0), life: rand(.9, 1.5), s, s1: s * .8, g: -.5, c: '#5d524c', t: 2, w: rand(-3, 3) }); // stones that rise instead of fall
  if (rand() < .25 + .5 * k) { const b = P.pos.clone().add(V(rand(-.35, .35), rand(.1, 1.7), rand(-.35, .35))); f.bolt(b, b.clone().add(V(rand(-.7, .7), rand(-.5, .8), rand(-.7, .7))), rand() < .5 ? '#ffffff' : A.a, .012 + .01 * k, .1); lights.flash(c, A.a, 4 + 7 * k, .12, 1); }
  if (rand() < k * .16) { f.bolt(p.clone().setY(10), p, A.a, .07, .18); f.chunks(p, 3, 4); g.audio.thunder(.25 + .4 * k); }
  if (rand() < .5) g.audio.noise(.1, .08 + .1 * k, 300 + 900 * k, 1400 + 1600 * k, { Q: 2 });
}

function erupt(P, c) {
  const g = P.g, f = g.fx, A = P.formPal;
  f.burst(c, A, 1.4); f.ring('#ffffff', P.pos, .4, 7, .4, { w: .16 }); f.ring(A.a, P.pos, .4, 11, .7, { w: .2 }); f.crack(P.pos, 4.4, 6, A.a); f.chunks(P.pos, 34, 12); f.dustRing(P.pos, 5.5); f.storm(A, 1, 1.4); lights.flash(c, A.a, 24, 1, 2.2);
  for (let i = 0; i < 6; i++) { const q = i * 1.05; f.bolt(P.pos.clone().setY(13).add(V(rand(-2, 2), 0, rand(-2, 2))), P.pos.clone().add(V(Math.sin(q) * (.4 + i * .3), .05, Math.cos(q) * (.4 + i * .3))), i % 3 ? A.a : '#ffffff', .12, .4); }
  g.audio.roar(); g.audio.zap(.8); g.shake(.9); g.clarao(mundoDe(A), .9, c); g.hud.stroke(FORMS[P.H.form].name, A); g.input.rumble(1, 1, 600);
}

/** calm: only the breath, a pale heat that rises off him and a few pebbles that forget their weight */
function breathe(P, dt, t, T, c) {
  const g = P.g, f = g.fx, A = P.formPal, k = clamp((t - T.look) / (T.burst - T.look));
  if (at(P, t, T.look)) { g.audio.tone(196, 392, 2, .08, 'sine', { a: .9, wet: .9 }); f.ring(A.a, P.pos, .2, 2.4, 1.2, { w: .05 }); }
  if (at(P, t, T.look + .9)) { g.audio.heartbeat(); f.ring(A.a, P.pos, .2, 3.4, 1.2, { w: .05 }); }
  if (at(P, t, T.held + .55)) { g.audio.bell(); lights.flash(P.rig.world('head'), A.a, 5, .6, 1.2); }
  if (t < T.look * .5 || (P.emit_ -= dt) > 0) return; const after = t >= T.burst; P.emit_ = after ? .09 : lerp(.16, .07, k);
  const q = rand(6.283), r = rand(.22, .5), p = V(P.pos.x + Math.sin(q) * r, rand(.05, 1.3), P.pos.z + Math.cos(q) * r);
  f.fumaca(p, rand(.22, .42), rand(.9, 1.5), V(0, rand(.7, 1.4) + k, 0), { col: '#aab2d4', dens: after ? .2 : .1 + .2 * k, lit: { p: c, c: A.a } });
  f.add.emit({ p: V(P.pos.x + rand(-1.1, 1.1), rand(0, .5), P.pos.z + rand(-1.1, 1.1)), v: V(0, rand(.3, 1.1), 0), life: rand(1, 1.7), s: .022, s1: .005, c: rand() < .5 ? '#ffffff' : A.a, pow: 1.2 });
  if (k > .2 && rand() < .3) { const s = rand(.025, .06), a = rand(6.283), d = rand(.7, 2.4); f.nrm.emit({ p: V(P.pos.x + Math.sin(a) * d, .05, P.pos.z + Math.cos(a) * d), v: V(0, rand(.15, .4), 0), life: rand(1.2, 1.8), s, s1: s, g: -.1, c: '#6b6560', t: 2, w: rand(-1.5, 1.5) }); }
}

/** no explosion: one clean pulse across the floor and the air straight up */
function bloom(P, c) {
  const g = P.g, f = g.fx, A = P.formPal;
  f.ring('#ffffff', P.pos, .3, 9, .9, { w: .07 }); f.ring(A.a, P.pos, .2, 6, 1.1, { w: .12 }); f.ring(A.a, c, .2, 2.6, .5, { up: true, face: yawDir(P.yaw), w: .08 }); f.dustRing(P.pos, 3.2); f.storm(A, .55, .9); lights.flash(c, A.a, 14, 1.2, 1.6);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; f.fumaca(V(P.pos.x + Math.sin(a) * .35, rand(.1, .6), P.pos.z + Math.cos(a) * .35), rand(.5, .8), rand(1.1, 1.6), V(Math.sin(a) * .9, rand(2, 4.5), Math.cos(a) * .9), { col: '#b4bcdc', dens: .28, lit: { p: c, c: A.a } }); }
  g.audio.bell(); g.audio.boom(.55); g.shake(.2); g.hud.stroke(FORMS[P.H.form].name, A); g.input.rumble(.5, .3, 500);
}

/** the shots. d: the way he faces; s: his side */
export function formaCam(P) {
  const t = P.t, T = times(P), d = yawDir(P.yaw), s = V(d.z, 0, -d.x), h = P.rig.world('head'), p = P.pos;
  const shot = (from, ahead, side, up, fov, lookUp = .04, kp = 400) => ({ pos: from.clone().addScaledVector(d, ahead).addScaledVector(s, side).add(V(0, up, 0)), look: from.clone().add(V(0, lookUp, 0)), fov, kp });
  const round = (a, r, y, look, fov, kp = 60) => ({ pos: p.clone().addScaledVector(d, Math.cos(a) * r).addScaledVector(s, Math.sin(a) * r).setY(y), look: p.clone().setY(look), fov, kp });
  if (gold(P)) {
    if (t < .55) return shot(P.rig.world('haL'), .62 - .12 * t, .34, .08, 24, 0); // the fist, shutting
    if (t < T.look) { const k = (t - .55) / (T.look - .55); return shot(h, 1.3 - .35 * k, .3 - .12 * k, -.16, 30); } // his face, from a little below
    if (t < T.look + 1.0) { const k = (t - T.look); return round(.75 - .9 * k, 3.3 - .5 * k, .45, 1.05, 44); }
    if (t < T.burst - .2) { const k = (t - T.look - 1.0); return shot(h, 1.05 - .2 * k, -.42, -.08, 32); } // the hair changing, seen close
    if (t < T.burst + .4) { const k = (t - T.burst) / .4; return shot(h, 1.2 + .25 * k, .5, -.12, 38, .03); } // the scream, close
    if (t < T.held) { const k = clamp((t - T.burst - .4) / (T.held - T.burst - .4)); return round(.55, 3.0 + .7 * k, .35, 1.25, 50 - 4 * k); }
    const k = smooth(T.held, T.end - .25, t); return shot(h, 1.55 - .55 * k, .08, -.07, 29, .03); // and the look
  }
  if (t < T.look) { const k = t / T.look; return shot(h, 1.0 - .1 * k, .75 - .2 * k, .02, 30); }
  if (t < T.burst) { const k = (t - T.look) / (T.burst - T.look); return round(-1.25 + 1.25 * k, 3.6 - .9 * k, .7 + .25 * k, 1.1, 40); }
  if (t < T.held) { const k = clamp((t - T.burst) / (T.held - T.burst)); return round(0, 3.2 + 1.1 * smooth(0, 1, k), .4, 1.25, 50); }
  const k = smooth(T.held, T.end - .25, t); return shot(h, .95 - .2 * k, .04, -.01, 27, .02); // the eyes
}
