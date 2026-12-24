// Signature techniques of the three: Shinkai's Raijin, Mikhail's Spin, Kinetic Tornado, Genjutsu and Gale Leap, Thomas's venom trail,
// green veins and corrosive grip. SIGNATURE holds the cards (same format as skillset.js, which takes them in); Signature is mixed into Player.
// Times in every art are clip seconds and must match the clips of the same name in anim/signatureClips.js.
import { V, clamp, lerp, rand, smooth, yawDir } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { FAISCA } from '../vfx/real.js';

export const RAI = { a: '#ffd93c', b: '#d98a00', hot: '#fffbe0', style: 0 };
export const VENOM = { a: '#7dff3a', b: '#14480c', hot: '#eaffc8', style: 1 };
const GALE = { a: '#aebcff', b: '#5a4fd6', hot: '#ffffff', style: 2 };
/** what the Kinetic Tornado turns into when it drinks another element */
const BLEND = {
  Lightning: { pal: RAI, name: 'Tornado de Trovão', col: '#ffd93c' },
  Fire: { pal: { a: '#ff7a1e', b: '#8a1402', hot: '#ffe0a0', style: 1 }, name: 'Tornado de Fogo', col: '#ff7a1e' },
  Corrosion: { pal: VENOM, name: 'Tornado de Veneno', col: '#7dff3a' },
};
/** foes whose own power is one the tornado can drink */
const FIERY = ['kaiser', 'mamonfury', 'redgiant', 'guardian', 'wyrm'], STORMY = ['trovao', 'trent', 'fallen'];

const side = d => V(d.z, 0, -d.x);
const ease = u => u * u * (3 - 2 * u);
const span = (k, a, b) => clamp((k - a) / (b - a));
/** a point kept inside the walls; open land has none */
const inside = (g, p, m = .8) => { if (g.arena.track) return p; const r = Math.hypot(p.x, p.z), l = g.arenaR - m; if (r > l) { p.x *= l / r; p.z *= l / r; } return p; };
/** how far from c, along d, a wall can be kicked off: the rim of the arena, but never so far that the eye loses him */
const rim = (g, c, d, far = 8.5) => { if (g.arena.track) return c.clone().addScaledVector(d, 7); const R = g.arenaR - .8, b = c.x * d.x + c.z * d.z, q = c.x * c.x + c.z * c.z - R * R, t = q < 0 ? -b + Math.sqrt(b * b - q) : 0; return c.clone().addScaledVector(d, clamp(t, 3.5, far)); };
/** move him there and keep the fall away: the clip gives the shape, this gives the path */
const put = (P, p, alt) => { P.pos.set(p.x, 0, p.z); inside(P.g, P.pos, .5); P.alt = Math.max(0, alt); P.valt = 0; P.vel.set(0, 0, 0); };
const facing = (P, d) => { if (d.lengthSq() > 1e-4) P.yaw = Math.atan2(d.x, d.z); };
/** every few hundredths: a coloured copy left behind, so the speed reads */
const after = (P, dt, col, every = .03, life = .22) => { if ((P.gT = (P.gT || 0) - dt) < 0) { P.gT = every; P.fig.ghost(col, life); return true; } return false; };
const bolts = (f, a, b, col, w = .07, life = .26) => { f.bolt(a, b, '#ffffff', w * .7, life * .8, .35); f.bolt(a, b, col, w * 1.6, life, .6); };

// ---- Raijin: the dash that lights him. Drawn in ink (vfx/tinta.js) and staged as a scene (combat/cena.js) ----
/** an arc that crawls round a body, from it to the floor or the air */
const galho = (f, P, r = 1.1, life = .1) => { const q = rand(6.283), c = P.pos.clone().setY(P.alt + rand(.15, 1.7)), b = Math.random() < .3 ? V(c.x + Math.sin(q) * r, .03, c.z + Math.cos(q) * r) : c.clone().add(V(Math.sin(q) * r * .7, rand(-.6, .7), Math.cos(q) * r * .7)); f.relampago(c, b, .011, life, { branch: 1, amp: .2, perto: 1 }); };
/** the bolt he leaves behind him as he flies */
const rasto = (P, f, R, y) => { const q = P.pos.clone().setY(y + P.alt), L = q.distanceTo(R.last); if (L < 1.7) return; if (L < 12) { f.relampago(R.last, q, .032, .4, { amp: .13 }); f.relampago(R.last.clone().add(V(0, -.35, 0)), q.clone().add(V(0, -.35, 0)), .018, .3, FAISCA.raio); f.chao(q, FAISCA.ouro.halo, 3.2, .4, .8); } R.last = q; };
/** dust thrown off the floor, warm with the light of the bolt */
const po = (f, p, size, vel, wait = 0, life = 1.1) => f.fumaca(p, size, life, vel, { wait, lit: { p, c: '#a85a00' } });
const raijinStep = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss;
  if (k < .22) { P.face(22 * dt); P.vel.multiplyScalar(Math.exp(-14 * dt)); if ((P.gT = (P.gT || 0) - dt) < 0) { P.gT = .018; galho(f, P, 1.1, rand(.05, .1)); f.chao(P.pos, FAISCA.ouro.halo, 3.2, .1, .5); f.clareia(P.chest(), FAISCA.ouro.halo, 5, .1, 3.5); if (Math.random() < .25) { const q = P.pos.clone().add(V(rand(-.6, .6), .1, rand(-.6, .6))); f.fumaca(q, rand(.5, .9), .8, V(rand(-.6, .6), .4, rand(-.6, .6)), { dens: .45 }); f.sparks(q, P.pal.a, 3, 3, { life: .4 }); } } return; }
  if (!P.run) {
    const d = P.toBoss(), D = P.pos.distanceTo(B.pos), from = P.pos.clone(), to = inside(g, from.clone().addScaledVector(d, D < 10 ? D + 2.4 : 9)); P.run = { from, to, d, lit: 0 }; facing(P, d); P.trail.clear(); g.audio.zap(1.3); g.audio.dodge(1); g.fov(10); lights.flash(P.chest(), P.pal.a, 14, .35, 1.6);
    // the path is struck before he is seen on it: one great bolt, a thin one beside it, and the floor burnt along it
    const a = from.clone().setY(1.15), b = to.clone().setY(1.05), s = V(-d.z, 0, d.x); f.relampago(a, b, .047, .42, { amp: .13 }); f.relampago(a.clone().addScaledVector(s, .2).setY(.9), b.clone().addScaledVector(s, -.15), .026, .34, { amp: .2 }); f.relampago(a.clone().setY(.35), b.clone().setY(.2), .021, .5, { ...FAISCA.raio, amp: .18 });
    f.scar('groove', from.clone().lerp(to, .5), from.distanceTo(to) / 2, RAI, Math.atan2(d.x, d.z)); f.clareia(a.clone().lerp(b, .5), FAISCA.ouro.halo, 22, .35, 8);
    for (let i = 0; i < 7; i++) { const p = from.clone().lerp(to, (i + .5) / 7); if (i % 2) f.chao(p, FAISCA.ouro.halo, 3.4, .5, .8); po(f, p.clone().setY(.35), rand(1, 1.6), d.clone().multiplyScalar(1.5).add(V(rand(-1, 1), rand(.2, .8), rand(-1, 1))), i * .012); f.sparks(p.setY(.15), P.pal.a, 14, 6, { dir: d, spread: 1, life: .6 }); }
  }
  const R = P.run;
  if (k < .38) { put(P, R.from.clone().lerp(R.to, ease(span(k, .22, .38))), 0); facing(P, R.d); after(P, dt, P.pal.a, .02, .2); return; }
  if (!R.lit) { R.lit = 1; put(P, R.to, 0); P.fig.flash(P.pal.hot, .3, 12); f.sparks(P.chest(), P.pal.a, 24, 8, { life: .5 }); }
  P.vel.multiplyScalar(Math.exp(-14 * dt)); if ((P.gT = (P.gT || 0) - dt) < 0) { P.gT = .05; galho(f, P, .9, .06); }
};
/** where it lands: a strike out of the sky, bolts let out of him across the floor, dust thrown up and lit */
const raijinHit = (P, g, B, f) => {
  const c = B.pos.clone().setY(1.2 + B.alt), to = V().subVectors(g.cam.position, c).normalize(), q = B.pos.clone().setY(0);
  f.scar('burn', q, 2.4, RAI); f.scar('cut', B.pos, 2.6, RAI, P.yaw); f.clareia(c, FAISCA.ouro.core, 40, .3, 9); f.clareia(c, FAISCA.ouro.halo, 26, .8, 7); f.chao(q, FAISCA.ouro.halo, 7, .5, .8);
  f.brilho(c.clone().addScaledVector(to, .6), FAISCA.ouro.halo, 5.5, .4, 1.7); f.relampago(c.clone().add(V(rand(-1, 1), 8, rand(-1, 1))), c, .05, .4, { amp: .1 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + rand(-.3, .3), floor = i % 2, e = c.clone().add(V(Math.cos(a) * rand(1.6, 3), floor ? -c.y + .05 : rand(-.6, 1.9), Math.sin(a) * rand(1.6, 3))); f.relampago(c, e, rand(.021, .036), rand(.25, .6), { ...(i === 3 ? FAISCA.raio : {}), wait: rand(0, .05) }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, d = V(Math.cos(a), 0, Math.sin(a)); po(f, q.clone().addScaledVector(d, .5).setY(.5), rand(1.2, 2), d.multiplyScalar(rand(3, 5)).setY(rand(.5, 1.8)), rand(.02, .1), rand(1, 1.5)); }
  f.sparks(c, RAI.a, 90, 12, { life: .9 }); f.chunks(q.clone().setY(.2), 12, 7); g.audio.thunder(.8); g.shake(.4);
};
// ---- Raijin, pressed again: off the walls, cut after cut. Legs: up to the first wall, three through him, one that ends in front of him ----
const LEGS = [[.10, .28], [.32, .50], [.54, .72], [.76, .94], [1.00, 1.14]];
const wallStep = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss, c = B.pos.clone().setY(0);
  if (!P.run?.W) { const a0 = Math.atan2(P.pos.x - c.x, P.pos.z - c.z), W = [1.9, 4.6, 7.3, 10].map(a => rim(g, c, yawDir(a0 + a))); P.run = { W: [P.pos.clone().setY(0), ...W], i: -1, last: P.chest() }; g.audio.zap(1.2); }
  const R = P.run; let i = LEGS.findIndex(([a, b]) => k >= a && k < b);
  if (i < 0) { if (k >= LEGS[4][1]) { const d = P.toBoss(); facing(P, d); P.vel.multiplyScalar(Math.exp(-12 * dt)); P.alt = Math.max(0, P.alt - 7 * dt); } else { const j = LEGS.findIndex(([a]) => k < a) - 1; put(P, j < 0 ? R.W[0] : R.W[j + 1], j < 0 ? 0 : 2.1); if (j >= 0) P.face(30 * dt); } return; }
  const A = R.W[i], final = i === 4, Z = final ? c.clone().addScaledVector(c.clone().sub(A).setY(0).normalize(), 1.4 + B.girth) : R.W[i + 1], u = span(k, ...LEGS[i]), h0 = i ? 2.1 : 0, h1 = final ? 0 : 2.1;
  if (R.i !== i) { R.i = i; if (i) { const q = A.clone().setY(2.6); f.ring(P.pal.a, q, .2, 2.2, .26, { up: true, face: c.clone().sub(A).normalize(), w: .2 }); f.sparks(q, P.pal.a, 14, 9, { life: .3 }); f.puff(q, '#c9bdb4', 5, .9, 3, .3); g.audio.punch(); g.shake(.14); } else f.dustRing(P.pos, 2); g.audio.dodge(1); P.trail.clear(); }
  const through = i > 0 && !final, p = through ? u < .5 ? A.clone().lerp(c, u * 2) : c.clone().lerp(Z, u * 2 - 1) : A.clone().lerp(Z, u), alt = through ? lerp(u < .5 ? h0 : .7, u < .5 ? .7 : h1, u < .5 ? u * 2 : u * 2 - 1) : lerp(h0, h1, u) + (i ? 0 : Math.sin(u * Math.PI) * .6);
  facing(P, (through && u < .5 ? c : Z).clone().sub(P.pos).setY(0)); put(P, p, alt);
  after(P, dt, P.pal.a, .014, .3); rasto(P, f, R, 1.1);
};
/** one of the wall cuts landing: light across him */
const zig = i => (P, g, B) => { const f = g.fx, p = B.hitPoint(P.pos); f.brilho(p, FAISCA.ouro.halo, 2.6, .2, 1.4); f.clareia(p, FAISCA.ouro.core, 16, .2, 5); f.sparks(p, P.pal.a, 30, 10, { life: .5 }); for (let n = 0; n < 3; n++) f.relampago(p, p.clone().add(V(rand(-2, 2), rand(-1, 1.6), rand(-2, 2))), .022, .22); g.audio.zap(1 + i * .1); };

// ---- Raijin Superior: up, a curve in the air, down on the nape ----
const supStep = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss;
  if (k < .22) { P.face(20 * dt); P.vel.multiplyScalar(Math.exp(-14 * dt)); galho(f, P, 1); f.chao(P.pos, FAISCA.ouro.halo, 2.8, .1, .5); if (Math.random() < .3) f.chunks(P.pos, 2, 4); return; }
  if (!P.run) { const d = P.toBoss(), from = P.pos.clone(); P.run = { from, d, s: side(d).multiplyScalar(Math.random() < .5 ? -1 : 1), last: P.chest(), top: Math.max(2.6, B.rig.world('head', V()).y + .9), hit: 0 }; f.crack(from, 2.6, 4, P.pal.a); f.dustRing(from, 3.4); f.chunks(from, 14, 8); g.audio.zap(1.4); g.audio.boom(.7); g.fov(9); g.shake(.3); }
  const R = P.run, c = B.pos.clone().setY(0), nape = Math.max(.15, B.alt + B.rig.world('head', V()).y - B.alt - 1.35), behind = c.clone().addScaledVector(R.d, .7 + B.girth * .6);
  const apex = behind.clone().addScaledVector(R.d, .9), curve = c.clone().addScaledVector(R.s, 4).addScaledVector(R.d, -1);
  if (k < .92) {
    let p, alt; if (k < .72) { const u = ease(span(k, .22, .72)), v = 1 - u; p = V(v * v * R.from.x + 2 * v * u * curve.x + u * u * apex.x, 0, v * v * R.from.z + 2 * v * u * curve.z + u * u * apex.z); alt = v * v * 0 + 2 * v * u * (R.top + .4) + u * u * R.top; }
    else { const u = span(k, .74, .92) ** 2; p = apex.clone().lerp(behind, u); alt = lerp(R.top, nape, u); }
    facing(P, k < .72 ? p.clone().sub(P.pos).setY(0) : c.clone().sub(p)); put(P, p, alt);
    after(P, dt, P.pal.a, .016, .36); rasto(P, f, R, 1);
    return;
  }
  if (!R.hit) { R.hit = 1; put(P, behind, nape); facing(P, c.clone().sub(behind)); }
  if (k > 1.04) { const u = span(k, 1.04, 1.3); const to = behind.clone().addScaledVector(R.d, 1.2); put(P, behind.clone().lerp(to, u), lerp(nape, 0, u) + Math.sin(u * Math.PI) * .9); } else put(P, behind, nape);
};
const supBlast = (P, g, B, f) => {
  const p = B.rig.world('head', V()), q = B.pos.clone().setY(0);
  for (let i = 0; i < 4; i++) f.relampago(p.clone().add(V(rand(-2.5, 2.5), 11, rand(-2.5, 2.5))), p.clone(), i ? .026 : .055, rand(.35, .55), { amp: .11, wait: i * .03 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + rand(.4), e = q.clone().add(V(Math.sin(a) * 5, .08, Math.cos(a) * 5)); f.relampago(q.clone().setY(.15), e, .024, rand(.3, .55), i % 3 ? {} : FAISCA.raio); }
  f.brilho(p, FAISCA.ouro.halo, 7, .45, 1.9); f.chao(q, FAISCA.ouro.halo, 9, .7, 1); f.scar('burn', q, 3.4, RAI); f.crack(q, 6, 7, P.pal.a); f.chunks(q, 28, 13); f.sparks(p, P.pal.a, 130, 14, { life: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = V(Math.cos(a), 0, Math.sin(a)); po(f, q.clone().addScaledVector(d, .8).setY(.5), rand(1.5, 2.6), d.multiplyScalar(rand(4, 7)).setY(rand(.5, 2)), rand(.02, .12), rand(1.2, 1.8)); }
  f.clareia(p, FAISCA.ouro.halo, 60, .6, 9); g.audio.thunder(1); g.audio.boom(1.6); g.shake(1); g.slow(.3, .4); g.fov(11);
};

// ---- Spin ----
const bladeRing = (P, f, i, r = 1.7) => { const c = P.chest(); f.arc(P.pal, c, P.yaw + i * 2.1, (i % 2 ? .4 : -.4), r, .2, i % 2 ? 1 : -1); f.arc(GALE, c.clone(), P.yaw - i * 1.6, 1.3, r * .8, .18, 1); f.ring(P.pal.a, c, r * .9, .25, .2, { up: true, face: yawDir(P.yaw), w: .12 }); for (let n = 0; n < 3; n++) P.seed(c, 4); };
const spinOver = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss;
  if (k < .14) { P.face(24 * dt); P.vel.multiplyScalar(Math.exp(-14 * dt)); return; }
  if (!P.run) { const d = P.toBoss(), from = P.pos.clone(), D = from.distanceTo(B.pos), over = D < 8; P.run = { from, d, over, to: inside(g, over ? B.pos.clone().setY(0).addScaledVector(d, 1.7 + B.girth) : from.clone().addScaledVector(d, 5)), top: Math.max(1.7, B.rig.world('head', V()).y - .3), em: 0, n: 0 }; facing(P, d); f.dustRing(from, 2.2); g.audio.dodge(1); g.audio.noise(.8, .4, 400, 3000, { Q: 1 }); }
  const R = P.run;
  if (k < .66) { const u = span(k, .14, .66); put(P, R.from.clone().lerp(R.to, u), Math.sin(u * Math.PI) * R.top); facing(P, R.d); if ((R.em -= dt) <= 0) { R.em = .06; bladeRing(P, f, R.n++); after(P, .1, P.pal.a); } return; }
  if (R.over && k > .7) P.face(26 * dt); P.alt = 0; P.vel.multiplyScalar(Math.exp(-12 * dt));
};
const spinBody = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss;
  if (k < .14) { P.face(24 * dt); P.vel.multiplyScalar(Math.exp(-14 * dt)); return; }
  if (!P.run) { const d = P.toBoss(), from = P.pos.clone(), D = from.distanceTo(B.pos); P.run = { from, d, to: inside(g, from.clone().addScaledVector(d, clamp(D - 1.15 - B.girth, 0, 7))), em: 0, n: 0 }; facing(P, d); f.dustRing(from, 2); g.audio.dodge(1); g.audio.noise(.6, .4, 600, 3400, { Q: 1 }); }
  const R = P.run;
  if (k < .62) { const u = smooth(.14, .34, k); put(P, R.from.clone().lerp(R.to, u), Math.sin(span(k, .14, .62) * Math.PI) * .45); facing(P, R.d); if ((R.em -= dt) <= 0) { R.em = .055; const q = P.pos.clone().setY(1.15 + P.alt).addScaledVector(R.d, .7); bladeRing(P, f, R.n++, 1.2); f.sparks(q, '#ffffff', 4, 8, { dir: R.d.clone().negate(), life: .25 }); after(P, .1, P.pal.b); } return; }
  P.alt = 0; P.vel.multiplyScalar(Math.exp(-12 * dt));
};
const SPIN_OVER = { special: 1, pal: GALE, clip: 'spinOver', ink: 1, cena: { vai: 0.12, bate: 0.475, fim: 0.66, mundo: 'prata', far: 7 }, step: spinOver, ghost: 1, cuts: [.1, .72], cancel: .74, reach: 0,
  hits: [.32, .40, .48].map((t, i) => ({ t, dmg: i === 2 ? 58 : 34, post: i === 2 ? 10 : 4, react: i === 2 ? 'break' : 'light', heavy: i === 2, range: 3.6 })) };
const SPIN_BODY = { special: 1, pal: GALE, clip: 'spinBody', ink: 1, cena: { vai: 0.14, bate: 0.575, fim: 0.7, mundo: 'prata', far: 9 }, step: spinBody, ghost: 1, cuts: [.1, .66], cancel: .72, reach: 0,
  hits: [.32, .40, .48, .58].map((t, i) => ({ t, dmg: i === 3 ? 56 : 26, post: i === 3 ? 12 : 3, react: i === 3 ? 'blast' : 'light', heavy: i === 3, range: 2.6 })),
  // this one he does with a dagger, drawn for the spin and put away after it
  ev: [[0, P => P.drawKnife()]] };

// ---- Gale Leap ----
const leapStep = (P, k, dt) => {
  const g = P.g, f = g.fx;
  if (k < .09) { P.vel.multiplyScalar(Math.exp(-16 * dt)); return; }
  if (!P.run) { const m = P.wish.lengthSq() > .1 ? P.wish.clone().normalize() : null, from = P.pos.clone(), h0 = P.alt; P.run = { from, h0, m, to: m ? inside(g, from.clone().addScaledVector(m, 9)) : from, top: m ? 2.3 : 4.8, down: 0 }; P.leapt = 0; if (m) facing(P, m); f.tornado(P.pal, from.clone(), 1.3, 2.6, .5); f.ring(P.pal.a, from, .2, 3.4, .32, { w: .2 }); f.dustRing(from, 3); for (let i = 0; i < 14; i++) P.seed(from.clone().setY(.3), 4); g.audio.noise(.7, .5, 500, 3600, { Q: 1 }); g.audio.dodge(1); g.fov(7); g.shake(.2); }
  const R = P.run;
  if (k < .72) { const u = span(k, .09, .72), v = 1 - (1 - u) ** 1.6; put(P, R.from.clone().lerp(R.to, R.m ? u : v), Math.sin(u * Math.PI) * R.top + R.h0 * (1 - u)); if (u < .5 && after(P, dt, P.pal.a, .04, .26)) { const q = P.pos.clone().setY(P.alt + .2); f.speedLines(q, R.m || V(0, 1, 0), P.pal.a, 5); f.arc(P.pal, q, rand(6.28), rand(-.2, .2), 1, .24); } return; }
  if (!R.down) { R.down = 1; P.alt = 0; f.dustRing(P.pos, 2); f.puff(P.pos, '#c9bdb4', 5, .9, 2.4, .3); g.audio.land(.6); if (P.leapt) { P.riposteT = 1.1; f.glint(P.pos.clone().setY(1.3), P.pal.a, 1.2); } }
  P.vel.multiplyScalar(Math.exp(-10 * dt));
};

// ---- Kinetic Tornado ----
const gather = (P, k, f) => {
  if (k > .66) return; const c = P.at(1.25).addScaledVector(yawDir(P.yaw), .35), u = clamp(k / .6), q = V(rand(-1, 1), rand(-.8, 1), rand(-1, 1)).normalize().multiplyScalar(rand(1, 2.4));
  f.add.emit({ p: c.clone().add(q), v: q.multiplyScalar(-4.6), life: .22, s: .06, c: Math.random() < .5 ? '#ffffff' : P.pal.a, pow: 1.8 });
  if (Math.random() < .16) f.fumaca(c.clone().add(V(rand(-1, 1), rand(-1.1, .4), rand(-1, 1))), rand(.35, .7), .45, c.clone().sub(P.pos).setY(0).multiplyScalar(-.6), { col: '#8fa6aa', dens: .4 }); P.g.shake(.01 + u * .03);
};
const launch = (P, g, B, f) => {
  const d = yawDir(P.yaw), p = P.pos.clone().setY(0).addScaledVector(d, 1.3); let t = 0, em = 0, tick = 0, el = null; const W = f.ventania(P.pal), DUST = { Lightning: '#8a7a55', Fire: '#c4601c', Corrosion: '#4f7a38' };
  const V_ = g.vortex = {
    pos: p,
    get el() { return el; },
    /** another element reaches it: the wind takes its colour and its bite */
    feed(kind, at) { if (el || !BLEND[kind] || at && Math.hypot(at.x - p.x, at.z - p.z) > 4.2) return false; el = kind; const M = BLEND[kind]; g.hud.call(M.name, M.col); f.brilho(p.clone().setY(2), M.pal.a, 5, .4, 1.6); f.clareia(p.clone().setY(2), M.pal.a, 80, .6, 8); g.audio.boom(1); if (kind === 'Lightning') g.audio.thunder(.8); if (kind === 'Corrosion') g.audio.splash(1); g.shake(.45); t = Math.min(t, 1.1); return true; },
  };
  for (let i = 0; i < 8; i++) f.fumaca(P.pos.clone().setY(.4), rand(1, 1.6), 1, V(Math.sin(i) * 3, rand(.3, 1), Math.cos(i) * 3), { col: '#8fa6aa', dens: .6 }); g.audio.boom(.8); g.audio.noise(2.6, .5, 240, 2600, { Q: .8, a: .25, wet: .5 }); g.shake(.4); g.fov(7);
  if (FIERY.includes(g.bossId)) P.after(.45, () => V_.feed('Fire')); else if (STORMY.includes(g.bossId)) P.after(.45, () => V_.feed('Lightning'));
  g.addHaz({
    friendly: 1, step: dt => {
      t += dt; const to = V(B.pos.x - p.x, 0, B.pos.z - p.z), D = to.length(), M = el && BLEND[el], pal = M ? M.pal : P.pal;
      if (D > .1) p.addScaledVector(to, Math.min(D, 11 * dt) / D);
      const sc = 1 + Math.min(t, 1) * .6 + (el ? .5 : 0); W.set(p, sc, pal, dt);
      if ((em -= dt) <= 0) {
        em = .07; const a = rand(6.28), q = p.clone().add(V(Math.cos(a) * 1.4 * sc * .8, .25, Math.sin(a) * 1.4 * sc * .8)); // dust dragged off the floor and round
        f.fumaca(q, rand(.9, 1.5), .8, V(-Math.sin(a) * 4, rand(.6, 2), Math.cos(a) * 4), { col: DUST[el] || '#8d8078', dens: .65 }); if (Math.random() < .5) f.chunks(p.clone().setY(.1), 2, 6);
        if (el === 'Lightning') { const q = p.clone().add(V(rand(-1.4, 1.4), 0, rand(-1.4, 1.4))); f.relampago(q.clone().setY(rand(5, 8)), q.setY(.1), .03, .18); f.relampago(p.clone().add(V(rand(-1.6, 1.6), rand(.4, 3), rand(-1.6, 1.6))), p.clone().setY(rand(.4, 3)), .018, .2); g.audio.zap(.6); }
        else if (el === 'Fire') { f.sparks(p.clone().setY(rand(.3, 2.5)), pal.a, 14, 9, { dir: V(0, 1.4, 0), life: .5 }); f.chao(p, '#ff6a10', 5, .3, 1); }
        else if (el === 'Corrosion') { f.fumaca(p.clone().add(V(rand(-1.2, 1.2), rand(.3, 2.4), rand(-1.2, 1.2))), 1.3, 1, V(0, .8, 0), { col: '#4f7a38', dens: .7 }); }
      }
      if ((tick -= dt) <= 0 && D < 2.4 + B.girth && B.hittable) { tick = .3; P.sting(el ? 24 : 15, el ? 4 : 3, { el }); lights.flash(p.clone().setY(1.5), pal.a, 8, .2, 1.2); g.shake(.12); if (B.movable && !B.airborne) { B.vel.multiplyScalar(.3); B.yaw += 2.6 * .3; } }
      if (t < 2.4 && !g.over) return true;
      if (D < 3 + B.girth && B.hittable) { P.sting(el ? 120 : 75, 16, { heavy: 1, hs: .14 }); B.react('launch', P.toBoss(), { force: 1 }); P.canAir = 1; g.duel.open(0); }
      W.end(); f.brilho(p.clone().setY(1.6), pal.a, 4, .3, 1.2); f.chunks(p.clone().setY(.2), 18, 10); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; f.fumaca(p.clone().add(V(Math.cos(a), rand(.3, 2.5), Math.sin(a))), rand(1.6, 2.8), rand(1, 1.6), V(Math.cos(a) * rand(4, 7), rand(.5, 3), Math.sin(a) * rand(4, 7)), { col: DUST[el] || '#9aa6a6', dens: .7 }); } if (el === 'Lightning') { for (let i = 0; i < 4; i++) f.relampago(p.clone().add(V(rand(-2, 2), 10, rand(-2, 2))), p.clone().setY(.1), .035, .4); g.audio.thunder(1); } if (el === 'Corrosion') g.addPool(p.clone(), 2.6, 5); g.audio.boom(1.2); g.shake(.6); return false;
    }, end: () => { W.end(); if (g.vortex === V_) g.vortex = null; },
  });
};

// ---- Genjutsu ----
const reachStep = (P, k, dt) => { const g = P.g, B = g.boss; if (k < .3) { P.face(18 * dt); const D = P.pos.distanceTo(B.pos); P.vel.copy(P.toBoss()).multiplyScalar(D < 6 ? clamp((D - 1.25 - B.girth) * 9, 0, 18) : 0); } else P.vel.multiplyScalar(Math.exp(-14 * dt)); };
const AURA = { a: '#c4e2ff', b: '#2f7fe0', hot: '#ffffff', style: 2 };
const MIND = { a: '#ff5a7a', b: '#3a0a4a', hot: '#ffe8f0', style: 2 };
/** what the touch does to him, how long for, and how he looks while it lasts */
const TRANCE = [
  { name: 'Paralisado', time: 3.2, clip: 'stagHead', hold: .14, w: .4 },
  { name: 'Atordoado', time: 3.8, clip: 'stagA', rate: .14, w: .4 },
  { name: 'Apagado', time: 4.6, clip: 'down', hold: .55, w: .2 },
];
const touch = (P, g, B, f) => {
  const d = P.toBoss(); if (P.pos.distanceTo(B.pos) > 2.9 + B.girth || !B.hittable) return;
  const p = B.rig.world('head', V()), tired = P.stamina < 25, odds = [.85, .72, .6][B.stage] - (tired ? .2 : 0);
  if (B.movable && !B.mounted && (B.st !== 'attack' || B.open) && !B.airborne && Math.random() < odds) {
    let n = Math.random(), T = TRANCE.find(q => (n -= q.w) < 0) || TRANCE[0]; B.react('daze', d, { force: 1, trance: T });
    for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : MIND.a, p, 1.8 - i * .3, .08, .3 + i * .1, { up: true, face: d, w: .14 }); f.glint(p, '#ffffff', 2); f.glass(p, MIND, 10, 4); lights.flash(p, MIND.a, 12, .5, 1.4);
    g.duel.cool.a0 = g.duel.cool.a1 = 0; /* the opening is for the others */ g.hud.call(T.name, MIND.a); g.audio.bell(); g.audio.tone(900, 160, .8, .24, 'sine', { wet: .9 }); g.slow(.35, .45); g.post.fx.chroma = .6;
  } else { g.hud.call('Ele resiste', '#ff9b8a', 1); g.audio.guard(); f.sparks(p, MIND.a, 10, 6); P.vel.addScaledVector(d, -7); }
  // the strain sometimes comes back on him, more often when his breath is short
  if (Math.random() < (tired ? .4 : .12)) P.after(.3, () => { if (P.st === 'dead') return; P.set('hurt', 'hurt'); P.stamina = Math.max(0, P.stamina - 20); P.rest = 1.4; P.fig.u.uFace.value = 2; f.ring(MIND.a, P.rig.world('head', V()), .9, .1, .34, { up: true, face: d, w: .2 }); g.hud.call('O esforço cobra de Mikhail', '#ff9b8a', 1); g.post.fx.chroma = .5; g.audio.hurt(); });
};
/** the helpless one is sent to the others: thrown back past Mikhail, and the first partner who can meets him */
const shove = (P, g, B, f) => {
  if (!B.movable || B.pos.distanceTo(P.pos) > 4 + B.girth) return; const d = P.toBoss(), w = d.clone().negate().addScaledVector(side(d), .5).normalize(), p = B.rig.world('chest');
  P.sting(30, 8, { heavy: 1 }); if (B.react('throw', g.arena.track ? d : w, { force: 1, speed: 19 })) g.duel.open(0); f.ring('#ffffff', p, .3, 3.6, .3, { up: true, face: w, w: .16 }); f.speedLines(p, w, P.pal.a, 16); g.audio.punch(); g.audio.boom(.7); g.shake(.35);
  P.after(.22, () => { const i = [0, 1].find(j => g.reserve[j] && g.figs[g.reserve[j]]); if (i !== undefined) { g.duel.cool['a' + i] = 0; g.duel.assist(i); } });
};

// ---- Thomas ----
/** green vapour: a few small dark puffs for the body of it, many faint motes for the glow */
const haze = (f, p, n, r, s = .5) => { for (let i = 0; i < n; i++) { const q = p.clone().add(V(rand(-r, r), rand(-r, r) * .7, rand(-r, r))); if (i % 3 === 0) f.puff(q, Math.random() < .5 ? '#2c5a26' : '#1b3a1a', 1, s, .5, .9, .6); f.add.emit({ p: q, v: V(rand(-.4, .4), rand(.1, .8), rand(-.4, .4)), life: rand(.35, .8), s: rand(.05, .13), s1: .02, d: 1.5, c: VENOM.a, pow: 1.1 }); } };
/** the green mist goes ahead of the blow, through him and out the other side */
const mist = (P, g, B, f) => {
  const d = yawDir(P.yaw), s = side(d), p = P.pos.clone().setY(1.1).addScaledVector(d, .8); let t = 0, em = 0, hit = 0;
  f.arc(VENOM, P.at(1.2), P.yaw, .1, 3.4, .34); f.arc(VENOM, P.at(1.1), P.yaw, -.15, 2.8, .3, -1); g.audio.swing(1); g.audio.noise(1, .4, 1600, 300, { Q: 1.2, wet: .5 }); g.shake(.2);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; p.addScaledVector(d, 15 * dt);
    if ((em -= dt) <= 0) { em = .035; for (const k of [-.9, -.3, .3, .9]) haze(f, p.clone().addScaledVector(s, k).setY(rand(.4, 1.5)), 4, .3, .5 + t * .4); }
    if (!hit && B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 1.5 + B.girth) {
      hit = 1; P.sting(64, 14, { heavy: 1, hs: .09 }); P.infect(Math.max(1, P.sick)); const q = B.rig.world('chest'); f.burst(q, VENOM, 1.2); haze(f, q, 30, .8, .6);
      B.late = Math.max(B.late, 1.4); if (B.movable && !B.mounted && (B.st !== 'attack' || B.open)) { B.react('daze', d, { force: 1, trance: { name: 'Desnorteado', time: 1.9, clip: 'stagB', rate: .3 } }); B.yaw += rand(-1.3, 1.3); g.hud.call('Desnorteado', VENOM.a, 1); }
    }
    return t < .8 && Math.hypot(p.x, p.z) < g.arenaR + 2;
  } });
};

// ---- Soco de Aura ----
const punchStep = (P, k, dt) => {
  const g = P.g, f = g.fx, B = g.boss;
  if (k < .34) { P.face(20 * dt); P.vel.multiplyScalar(Math.exp(-14 * dt)); const h = P.rig.world('haR', V()), q = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.6, 1.3)); f.add.emit({ p: h.clone().add(q), v: q.multiplyScalar(-5), life: .2, s: .06, c: Math.random() < .5 ? '#ffffff' : AURA.b, pow: 2 }); if (Math.random() < .25) f.ring(AURA.b, h, .9, .1, .18, { up: true, face: yawDir(P.yaw), w: .24 }); return; }
  if (k < .5) { const D = P.pos.distanceTo(B.pos); P.vel.copy(yawDir(P.yaw)).multiplyScalar(clamp((D - 1.3 - B.girth) * 10, 0, 22)); after(P, dt, AURA.b, .02, .2); return; }
  P.vel.multiplyScalar(Math.exp(-14 * dt));
};
/** the aura goes on through: a ring and a cone of it out of his back */
const punchBlast = (P, g, B, f) => {
  const d = yawDir(P.yaw), p = P.rig.world('haR', V()).addScaledVector(d, .2), far = p.clone().addScaledVector(d, 4);
  f.burst(p, AURA, 2); f.star(p, '#ffffff', 3.4, .16, 3); for (let i = 0; i < 4; i++) f.ring(i % 2 ? AURA.b : '#ffffff', p.clone().addScaledVector(d, i * 1.1), .2, 1.4 + i * .8, .26 + i * .06, { up: true, face: d, w: .2 });
  const r = f.ray(AURA); r.life(.26, u => r.set(p, far, .42 * (1 - u * u), 1 - u)); f.speedLines(p, d, AURA.a, 20); f.sparks(p, AURA.a, 26, 13, { dir: d, spread: .7 }); f.dustRing(P.pos, 2.6); f.crack(P.pos.clone().addScaledVector(d, 1.2), 2.2, 4, AURA.b);
  lights.flash(p, AURA.b, 20, .4, 2); g.audio.punch(); g.audio.boom(1.2); g.shake(.6, d); g.impact(.7, AURA.hot, p); g.fov(8);
};

export const SIGNATURE = {
  // ---- Shinkai ----
  raijin: { name: 'Raijin', icon: 'raijin', cost: 35, time: 10, run: 1.35, haste: 1.2, tire: .6, note: 'Raio dourado enche o corpo: tudo fica mais rápido por 10 s, e ele atravessa o inimigo num corte carregado. Aperte de novo para saltar de parede em parede e cortá-lo várias vezes',
    art: { special: 1, clip: 'raijinDash', reach: 0, cancel: .62, inv: [.2, .46], ghost: 1, pal: RAI, step: raijinStep, real: 1, cena: { vai: .22, bate: .345, fim: .50, escuro: .5, far: 10 }, hits: [{ t: .34, dmg: 110, post: 14, react: 'break', heavy: 1, range: 4.5, hs: .14 }],
      ev: [[0, (P, g, B, f) => { P.run = null; P.gT = 0; P.buff.raijin = SIGNATURE.raijin.time; P.kicked = 0; const o = P.pos.clone().setY(.05); for (let i = 0; i < 2; i++) f.relampago(o.clone().add(V(rand(-1.5, 1.5), 8, rand(-1.5, 1.5))), o, .03, .4, i ? FAISCA.raio : {}); f.chao(o, FAISCA.ouro.halo, 4, .5, 1); f.clareia(P.chest(), FAISCA.ouro.core, 24, .35, 6); P.fig.flash(RAI.hot, .35, 9); g.audio.thunder(.6); }], [.341, raijinHit]] },
    walls: { name: 'Raijin: parede a parede', special: 1, clip: 'raijinWall', cena: { vai: 0, bate: 1.125, fim: 1.28, escuro: .5, far: 14, larga: 2.1 }, reach: 0, cancel: 1.3, inv: [.08, 1.2], ghost: 1, pal: RAI, step: wallStep, real: 1,
      hits: [{ t: .41, dmg: 42, post: 4, react: 'light', range: 6, hs: .05 }, { t: .63, dmg: 42, post: 4, react: 'light', range: 6, hs: .05 }, { t: .85, dmg: 42, post: 4, react: 'light', range: 6, hs: .05 }, { t: 1.13, dmg: 96, post: 18, react: 'blast', heavy: 1, range: 6, hs: .17 }],
      ev: [[0, P => { P.run = null; }], [.40, zig(0)], [.62, zig(1)], [.84, zig(2)], [1.12, zig(3)]] } },
  raijinS: { name: 'Raijin Superior', icon: 'raijins', cost: 60, cool: 9, note: 'Salta, faz a curva no ar e crava a arma carregada na nuca do inimigo. O raio explode no impacto',
    art: { special: 1, clip: 'raijinSup', cena: { vai: .22, bate: .925, fim: 1.22, escuro: .55, far: 14, larga: 1.25 }, reach: 0, cancel: 1.36, inv: [.2, 1.3], ghost: 1, pal: RAI, step: supStep, real: 1, hits: [{ t: .93, dmg: 265, post: 34, react: 'break', heavy: 1, range: 5, hs: .24 }],
      ev: [[0, (P, g) => { P.run = null; g.audio.tone(200, 1600, .6, .2, 'sawtooth', { a: .2 }); }], [.93, supBlast]] } },

  // ---- Mikhail ----
  spin: { name: 'Spin', icon: 'spin', cost: 28, note: 'Salta girando com a lâmina no vento e corta o que vier. Direcional à frente: passa por cima da cabeça e cai nas costas; sem ele, fura o abdômen com uma adaga',
    pick: P => { const B = P.g.boss; P.run = null; return P.lean() === 'fwd' && !B.huge && !B.mounted ? SPIN_OVER : SPIN_BODY; } },
  cinetico: { name: 'Tornado Cinético', icon: 'vortex', cost: 55, cool: 10, note: 'Uma massa de aura vira um tornado que caça o inimigo. Ele bebe outros elementos (raio de Shinkai, veneno de Thomas, fogo ou tempestade do inimigo) e vira um tornado elemental',
    art: { special: 1, clip: 'cinetico', cena: { vai: 0.6, bate: 0.675, fim: 1.0, escuro: .35, far: 16, solta: 1 }, reach: 0, cancel: 1.02, inv: [.45, .8], hits: [], tick: gather, real: 1, ev: [[0, (P, g) => { g.audio.noise(.8, .4, 200, 2400, { Q: 1.2, a: .6 }); g.audio.tone(120, 520, .65, .2, 'sawtooth', { a: .5 }); }], [.68, launch]] } },
  genjutsu: { name: 'Genjutsu', icon: 'genjutsu', cost: 20, breath: 35, cool: 8, note: 'Um toque que paralisa, atordoa ou apaga, e deixa os parceiros prontos. Gasta estamina, o inimigo pode resistir e o esforço às vezes recai em Mikhail. Aperte de novo para empurrar o indefeso à equipe',
    art: { special: 1, clip: 'genjutsu', ink: 1, cena: { vai: 0.12, bate: 0.315, fim: 0.6, mundo: 'doente', far: 7 }, reach: 0, cancel: .66, hits: [], step: reachStep, ev: [[0, P => { P.stamina = Math.max(0, P.stamina - SIGNATURE.genjutsu.breath); P.rest = 1; }], [.32, touch]] },
    push: { named: 1, name: 'Empurrão', clip: 'shove', reach: 0, cancel: .44, hits: [], step: reachStep, ev: [[.3, shove]] } },
  ventania: { name: 'Salto de Ventania', icon: 'leap', cost: 14, quick: 1, note: 'Fūhaku nos pés: um salto muito longo na direção escolhida, ou muito alto parado, por cima de ondas e vãos. Emende no Passo do Cão-de-Caça ou no Wakaze',
    art: { named: 1, clip: 'ventania', reach: 0, cancel: .36, inv: [.08, .66], ghost: 1, hits: [], step: leapStep, ev: [[0, P => { P.run = null; }]] } },

  // ---- Thomas ----
  shukoudan: { name: 'Shukoudan', icon: 'finger', cost: 40, pal: AURA, note: 'A energia do corpo todo na ponta do dedo, a outra mão segurando o pulso. Segure para carregar e solte: um único disparo de aura pura',
    ray: { clip: 'shukoudan', hold: .42, go: .50, keep: .66, bare: 1, finger: 1, recoil: 11, charge: .85, time: [.1, .18], w: [.2, .5], drag: .15, every: 1, dmg: 24, post: 6, more: .9, end: { dmg: 130, post: 26, react: 'blast' } } },
  socoaura: { name: 'Soco de Aura', icon: 'aurafist', cost: 30, cool: 5, note: 'Aura no punho: o golpe explode através do inimigo e o lança',
    art: { special: 1, clip: 'socoAura', ink: 1, cena: { vai: 0.34, bate: 0.475, fim: 0.74, mundo: 'alma', far: 9 }, reach: 0, cancel: .78, pal: AURA, step: punchStep, hits: [{ t: .50, dmg: 140, post: 30, react: 'blast', heavy: 1, range: 3.2, hs: .18 }], ev: [[0, (P, g) => { g.audio.tone(140, 700, .4, .2, 'sawtooth', { a: .25 }); }], [.48, punchBlast]] } },
  rastro: { name: 'Rastro Venenoso', icon: 'mist', cost: 32, cool: 6, note: 'Um corte com névoa verde que atravessa o inimigo, envenena e desnorteia',
    art: { special: 1, clip: 'rastro', ink: 1, cena: { vai: 0.22, bate: 0.34, fim: 0.62, mundo: 'veneno', far: 6 }, reach: 1.6, cancel: .7, pal: VENOM, hits: [{ t: .36, dmg: 46, post: 8, react: 'light', range: 3.2 }], ev: [[.05, (P, g, B, f) => { haze(f, P.rig.world('haR', V()), 12, .2, .3); g.audio.noise(.4, .25, 300, 900, { Q: 3 }); }], [.345, mist]] } },
  veneno: { name: 'Veias Verdes', icon: 'veins', cost: 30, time: 16, clip: 'veins', at: .42, end: .72, dmg: 1.15, every: 4, note: 'As veias acendem em verde: todo golpe envenena e bate mais forte, mas a Doença sobe um estágio a cada quatro golpes' },
  derreter: { name: 'Abraço Corrosivo', icon: 'melt', cost: 40, sick: 1, note: 'Agarra o inimigo e despeja energia pelas mãos até o metal derreter como cera. Soma 1 de Doença',
    art: { special: 1, clip: 'grab', ink: 1, hits: [], cancel: .7, reach: 3.2, grab: 'melt', pal: VENOM } },
};

export const Signature = {
  resetSignature() { this.kicked = 0; this.knife = 0; this.run = null; this.leapt = 0; this.veins = 0; this.fig.u.uVein.value = 0; },
  drawKnife() { if (!this.fig.kit) return; this.knife = 1; this.fig.tool('adaga'); this.fig.wield(1); this.trail.clear(); },
  /** pressed again: the walls for Raijin, the shove for Genjutsu. True when the press was used */
  recastSignature(id) {
    const g = this.g, B = g.boss, free = ['move', 'attack', 'heavy', 'dodge', 'parry', 'charge', 'cdash'].includes(this.st) || this.st === 'art' && this.t > this.cancelT;
    if (id === 'raijin' && this.on('raijin') && !this.kicked && free && B.hittable && this.pos.distanceTo(B.pos) < 12) { this.kicked = 1; this.startArt('raijinWalls', SIGNATURE.raijin.walls); return true; }
    if (id === 'genjutsu' && B.st === 'daze' && free && B.pos.distanceTo(this.pos) < 7) { this.startArt('empurrao', SIGNATURE.genjutsu.push); return true; }
    return false;
  },
  /** the spinning blade meets what comes at him */
  cutsAway(h) {
    const A = this.art; if (!(this.st === 'art' && A.cuts && h.kind === 'p')) return false; const k = this.t * this.artRate; if (k < A.cuts[0] || k > A.cuts[1]) return false;
    const g = this.g, f = g.fx, c = this.chest(), s = h.src || g.boss.pos, p = c.clone().addScaledVector(V(s.x - this.pos.x, 0, s.z - this.pos.z).normalize(), .9);
    f.star(p, '#ffffff', 2.2, .14, 3); f.sparks(p, '#ffd9a0', 16, 11); f.sparks(p, this.pal.a, 12, 9); f.arc(this.pal, c, rand(6.28), rand(-1, 1), 1.8, .22); g.audio.parry(0); g.hud.call('Cortado', this.pal.a, 1); return true;
  },

  // ---- Veias Verdes ----
  cast_veneno() { const g = this.g, f = g.fx, p = this.pos.clone(), c = this.chest(); this.veins = 0; this.fig.flash('#7dff3a', .8, 4); f.ring(VENOM.a, p, .3, 4, .45, { w: .22 }); f.burst(c, VENOM, 1.2); haze(f, c, 36, .9); f.crack(p, 2, 4, VENOM.a); lights.flash(c, VENOM.a, 16, .6, 1.8); g.audio.boom(.6); g.audio.splash(1); g.shake(.3); g.hud.call(SIGNATURE.veneno.name, VENOM.a); },
  /** a plain blow while the veins are lit */
  venomBlow(heavy) {
    if (!this.on('veneno')) return; const g = this.g, f = g.fx, B = g.boss, p = B.hitPoint(this.pos); this.infect(Math.max(1, this.sick)); haze(f, p, heavy ? 12 : 5, .3, .4); f.sparks(p, VENOM.a, heavy ? 12 : 5, 7);
    if (++this.veins >= SIGNATURE.veneno.every) { this.veins = 0; if (this.sick < 5) { this.fall_ill({ sick: 1 }); g.hud.call('Doença ' + this.sick, VENOM.a, 1); } }
  },

  // ---- Abraço Corrosivo: both hands on him until it runs ----
  startMelt() { this.ticks = 0; this.set('melt', 'melt'); },
  meltStep(dt, t) {
    const g = this.g, B = g.boss, f = g.fx, d = yawDir(this.yaw), END = 1.7; this.vel.set(0, 0, 0);
    if (!this.fired) {
      if (B.st !== 'held') return this.toMove();
      B.pos.copy(this.pos).addScaledVector(d, .9 + B.girth * .5); B.yaw = this.yaw + Math.PI; B.alt = 0; B.vel.set(0, 0, 0);
      const u = clamp((t - .2) / (END - .2)), hot = u > .6 ? '#ff8a20' : '#7dff3a';
      for (const h of ['haL', 'haR']) { const p = this.rig.world(h, V()); if (Math.random() < .25 + u * .6) f.sparks(p, Math.random() < .5 ? hot : '#eaffc8', 2, 4 + u * 5, { life: .3 }); if (Math.random() < .08 + u * .3) f.nrm.emit({ p, v: V(rand(-.8, .8), rand(-.5, 1), rand(-.8, .8)), life: rand(.5, .9), s: rand(.07, .15), s1: .04, g: 15, c: u > .45 ? '#ffb030' : '#7be038', t: 2, floor: true }); if (Math.random() < .08) f.puff(p, '#cfe6c0', 1, .7, .8, 1.6); if (Math.random() < .2) f.ring(hot, p, .05, .35 + u * .3, .16, { up: true, face: d, w: .3 }); }
      if (t > .25 && (this.gT = (this.gT || 0) - dt) < 0) { this.gT = .2; const p = B.rig.world('chest'); B.damage(13 + 9 * u, 5, { heavy: 1 }); g.combo.hit(13 + 9 * u); lights.flash(p, hot, 7 + u * 9, .2, 1.2); g.shake(.08 + u * .14); g.audio.crackle(u); B.fig.flash(hot, .3 + u * .5, 8); }
      if (t >= END) { this.fired = 1; const p = B.rig.world('chest'); this.strike(96, 24, { heavy: 1, range: 5, hs: .18 }); this.infect(this.sick); if (B.st === 'held') { B.st = 'idle'; if (B.react('blast', d, { force: 1, speed: 20 })) g.duel.open(0); } f.burst(p, VENOM, 2); f.crack(B.pos, 3.4, 5, VENOM.a); g.addPool(B.pos.clone(), 2.2, 4 * this.H.attr.hold); g.audio.boom(1.1); g.audio.break_(); g.impact(.8, VENOM.hot, p); g.shake(.6); }
    }
    if (t > 2.15) this.toMove();
  },

  // ---- what they look like, and what has to be put away ----
  signatureTimers() { if (this.knife && !(this.st === 'art' && this.artId === 'spin')) { this.knife = 0; this.fig.wield(0); this.trail.clear(); } },
  signatureRender(dt) {
    const f = this.g.fx, lit = this.on('veneno') || this.st === 'melt' || this.st === 'art' && this.artId === 'rastro', U = this.fig.u.uVein;
    U.value += ((lit ? 1 : 0) - U.value) * Math.min(1, dt * 6);
    if (dt <= 0 || !this.fig.group.visible || (this.fx3 = (this.fx3 || 0) - dt) > 0) return; this.fx3 = .07;
    if (this.on('raijin')) { this.arcing(['shL', 'shR', 'foL', 'foR', 'haR', 'chest', 'hips', 'ftL', 'ftR', 'head'], .022); if (this.vel.length() > 3) { this.fig.ghost(RAI.a, .24); f.sparks(this.pos.clone().setY(.1), RAI.a, 3, 4, { life: .35 }); f.bolt(this.chest(), this.chest().addScaledVector(this.vel, -.14), RAI.a, .05, .18, .4); } }
    if (this.on('veneno') && Math.random() < .5) haze(f, this.rig.world(Math.random() < .5 ? 'haL' : 'haR', V()), 1, .08, .2);
  },
};
