// The cards, as data. src/combat/skills.js runs them; gear.js says who may equip which.
//   cost: aura   note: shown on the equipment screen   icon: ui/icons.js   quick: a defence, may cut a swing short like a dodge or a parry
//   form: only while that form lasts   with: heroes who must stand in the team
//   once: one use per fight   cool: seconds until it can be used again
//   sick: stages of Doença it adds to the user   time + clip, at, end: a buff   dist, gone...: a step   art: a blow, same format as arts.js   ray: a ray he aims himself, see ray.js
import { V, yawDir, rand, clamp, turnTo } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { SIGNATURE } from './signature.js';
export const SICK = { hero: 1, a: '#ff5a4a', b: '#7a0f38', hot: '#ffe3d2', style: 3 }, ICE = { hero: 1, a: '#8fe6ff', b: '#2a6cff', hot: '#f4fdff', style: 4 };
/** what an awakening turns the hero into. slots: skills that take the place of the first ones equipped while it lasts */
export const FORMS = {
  dourada: { name: 'Forma Dourada', slots: ['caca', 'azrael'], note: 'Golpes leves acertam duas vezes, uma corrente queima quem chegar perto', pal: { hero: 1, a: '#ffd03c', b: '#ff8a10', hot: '#fff7d2', style: 0 }, twice: 1, current: { r: 3, dmg: 5, every: .5 } },
  prateada: { name: 'Forma Prateada', slots: ['alice', 'tornado'], note: 'Esquivas mais longas e baratas, passos rápidos; quem erra perde a vez', pal: { hero: 1, a: '#dfe6ff', b: '#8f7bff', hot: '#ffffff', style: 2 }, eyes: 1, reflex: 1.6, tire: .5, run: 1.2, late: .9 },
};
export const ILL = { max: 5, drain: .18, heal: 8, floor: 5 }; // Doença: health per second and stage, seconds until a stage passes, never below this health
const hand = P => P.rig.world('haL', V()), side = d => V(d.z, 0, -d.x);
/** a point kept inside the walls */
const inside = (g, p) => { const r = Math.hypot(p.x, p.z), m = g.arenaR - .8; if (r > m) { p.x *= m / r; p.z *= m / r; } return p.setY(0); };

/** a pair card: Light on the beat adds to the blow */
const inStep = (P, k, f, id) => { const I = P.g.input, S = SKILLS[id]; if (P.synced || k > S.art.hits.at(-1).t) return; if (I.buffered('light', .05)) { I.consume('light'); P.synced = 1; if (k < S.art.hits.at(-1).t - .2) return; P.surge += S.sync; P.g.hud.call('No tempo', '#ffffff', 1); P.g.audio.bell(); f.star(P.chest(), '#ffffff', 2.6, .16, 3); } };
/** two crescents over the foe, one in the colour of each brother */
const cross = (P, g, tilt, k) => { const f = g.fx, c = g.boss.pos.clone().setY(1.2 + g.boss.alt), other = g.duel.p?.pal || P.pal; f.arc(P.pal, c, P.yaw, tilt, 2.6 * k, .26 * k, 1); f.arc(other, c.clone(), P.yaw, -tilt, 2.3 * k, .24 * k, -1); g.audio.swing(k > 1); g.shake(.18); };

// Azrael: a long blade of golden light (drawn by skills.js) and six cuts as fast as he can make them
const SIX = [.40, .52, .64, .76, .88, 1.14];
const slash = i => [SIX[i] - .03, (P, g, B, f) => { const fin = i === 5, t = [.6, -.5, .15, -1.1, .9, 1.5][i], c = P.at(1.15); f.arc(P.pal, c, P.yaw, t, fin ? 4.8 : 3.8, fin ? .34 : .22, i % 2 ? -1 : 1); f.arc({ ...P.pal, a: '#ffffff' }, c.clone(), P.yaw, t, fin ? 3.4 : 2.7, .14, i % 2 ? -1 : 1); f.sparks(P.tip(), P.pal.a, fin ? 24 : 8, 10, { life: .25 }); if (B.pos.distanceTo(P.pos) < 4.4) { const q = B.hitPoint(P.pos), e = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(1.5); f.bolt(q.clone().sub(e), q.clone().add(e), '#ffffff', .07, .14, .12); }
  lights.flash(c, P.pal.a, fin ? 22 : 9, fin ? .45 : .14, 1.5); g.audio.swing(fin); g.audio.zap(1 + i * .12); g.shake(fin ? .7 : .14); P.vel.addScaledVector(yawDir(P.yaw), 3); if (fin) { f.crack(B.pos, 4.5, 6, P.pal.a); f.ring(P.pal.a, B.pos, .3, 6, .45, { w: .24 }); g.audio.thunder(1); g.impact(1, P.pal.hot); g.fov(8); } }];

/** Corrente de Vento: the spin of the blade throws a whirlwind that rolls ahead and takes him with it. The stick bends its way, before and after it catches him */
const gale = (P, g, B, f) => {
  const d = yawDir(P.yaw), p = P.pos.clone().setY(0).addScaledVector(d, 1.2); let t = 0, em = 0, hit = 0; const bend = (v, k) => { if (P.wish.lengthSq() < .1) return v; const a = Math.atan2(v.x, v.z), L = Math.hypot(v.x, v.z), y = turnTo(a, Math.atan2(P.wish.x, P.wish.z), k); v.x = Math.sin(y) * L; v.z = Math.cos(y) * L; return v; };
  for (let i = 0; i < 3; i++) { f.arc({ ...P.pal, style: 2 }, P.chest().setY(.6 + i * .45), P.yaw + i * 2.1, (i - 1) * .2, 3.4, .34); } f.ring(P.pal.a, P.pos, .4, 3.6, .35, { w: .18 }); f.dustRing(P.pos, 2.8); g.audio.noise(.9, .5, 250, 2600, { Q: 1 }); g.shake(.3);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; if (hit) { if (B.st !== 'blown') return false; bend(B.vel, 3.4 * dt); p.copy(B.pos).setY(0); } else p.addScaledVector(bend(d, 4 * dt), 13 * dt); if ((em -= dt) < 0) { em = .07; f.tornado(P.pal, p.clone(), .7 + t * .9, 3.4, .22); f.puff(p.clone().setY(.2), '#d9cbbd', 2, 1, 2.2, .7); for (let i = 0; i < 3; i++) P.seed(p.clone().setY(rand(.3, 2)), 3); }
    if (!hit && B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 1.9) { hit = 1; P.strike(78, 10, { heavy: 1, range: 99, hs: .1 }); B.react('blast', d, { push: 6 }); f.tornado(P.pal, B.pos.clone(), 1.8, 4.6, .6); g.audio.boom(.6); g.duel.open(0); }
    return t < (hit ? 1.7 : 1.1) && Math.hypot(p.x, p.z) < g.arenaR;
  } });
};

const GOLD = { hero: 1, a: '#a85800', b: '#541800', hot: '#ffe27a', style: 0 };

/** the silver wind: a little darker than his aura, so its bands can be told from the light */
export const GALE = { hero: 1, a: '#aebcff', b: '#5a4fd6', hot: '#ffffff', style: 2 };
/** Soco de Tornado: the wind winds itself round the arm, tighter and tighter */
const coil = (P, k, f) => {
  if (k > .46) return; const p = P.rig.world('haR', V()), e = P.rig.world('foR', V()), d = p.clone().sub(e).normalize(), u = clamp(k / .3), n = Math.random();
  if (n < .5) f.ring(n < .2 ? '#ffffff' : P.pal.b, e.lerp(p, rand(0, 1.5)), .5 + u * .25, .12, .16, { up: true, face: d, w: .3 }); const q = V(rand(-1, 1), rand(-.7, .9), rand(-1, 1)).normalize().multiplyScalar(rand(.9, 1.7)); f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-5), life: .2, s: .05, c: P.pal.a, pow: 1.8 });
  if (Math.random() < .2) f.puff(P.pos, '#d9cbbd', 1, 1.2, 2, .3); P.g.shake(.015 + u * .03);
};
/** the fist lands and the tornado leaves it lying on its side; it rides on with whoever it caught and bites once more against the wall */
const cyclone = (P, g, B, f) => {
  const d = yawDir(P.yaw), up = V(0, 1, 0), a = P.rig.world('haR', V()).addScaledVector(d, .2), p = a.clone(), W = SKILLS.tornado; let t = 0, em = 0, bit = 0, own = 0;
  f.burst(a, GALE, .8); f.gyre(GALE, a.clone().addScaledVector(d, -.4), d, 1.8, 9, .6); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, a.clone().addScaledVector(d, i * 1.5), .25, 1.5 + i * .55, .26 + i * .06, { up: true, face: d, w: .18 }); f.speedLines(a, d, P.pal.a, 22); f.dustRing(P.pos, 3.4); f.crack(P.pos, 2.4, 4, P.pal.b); f.chunks(P.pos, 12, 8); lights.flash(a, GALE.a, 9, .3, 1.4); g.audio.boom(1.2); g.audio.noise(.9, .5, 3600, 260, { Q: .9 }); g.shake(.65); g.impact(.8, P.pal.hot); g.fov(10);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; if (B.st === 'blown') own = 1; const ride = own && (B.st === 'blown' || B.st === 'wall'); if (ride) p.copy(B.pos).setY(1.1 + B.alt); else p.addScaledVector(d, 20 * dt);
    if ((em -= dt) < 0) { em = .1; f.gyre(GALE, p.clone().addScaledVector(d, -1.8), d, 1.2 + t * .7, 3.2, .26); f.puff(p.clone().setY(.1), '#d9cbbd', 2, 1, 2.4, .6); for (let i = 0; i < 2; i++) P.seed(p, 3); }
    if (!bit && ride && (t > .34 || B.st === 'wall')) { bit = 1; for (let i = 0; i < 3; i++) P.after(.02 + i * .24, () => { const q = B.pos.clone().setY(0); if (B !== g.boss) return; P.sting(W.wind, 3); f.gyre(GALE, q, up, 1.8, 4.2, .36); f.arc(P.pal, q.setY(1.1), rand(6.28), rand(-1.2, 1.2), 2.4, .28, i % 2 ? 1 : -1); f.dustRing(q, 2); g.audio.noise(.25, .3, 600, 2800, { Q: 1 }); }); f.gyre(GALE, B.pos.clone().setY(0), up, 2, 4.8, .7); for (let i = 0; i < 3; i++) f.arc(P.pal, p.clone(), rand(6.28), rand(-1.3, 1.3), 2.6, .3, i % 2 ? 1 : -1); f.ring(P.pal.a, p, .3, 3.4, .35, { up: true, face: up, w: .16 }); g.audio.noise(.5, .4, 500, 3000, { Q: 1 }); return false; }
    return t < (own ? 1.1 : .45) && Math.hypot(p.x, p.z) < g.arenaR + 1;
  } });
};

export const SKILLS = {
  ...SIGNATURE,
  // ---- Shinkai ----
  // a blade of blue lightning takes the place of his steel; without a blade it runs over drill or fists. dmg, post: multipliers; reach: extra metres
  indra: { name: 'Lâmina de Indra', icon: 'indra', cost: 40, time: 16, clip: 'conjure', at: .36, end: .62, dmg: 1.25, post: 1.2, reach: .4, bolt: 24, rest: .5, note: 'Lâmina elétrica, ou raios na broca e nos punhos: mais dano e alcance, e cada golpe pesado chama um raio do céu' },
  // near, stay, blast: the body of lightning a dodge leaves behind: how close sets it off, how long it waits, its damage
  // run, haste: multipliers on running and attack speed; tire: what a dodge costs; regen: stamina recovery
  manto: { name: 'Manto da Tempestade', icon: 'mantle', cost: 35, time: 14, clip: 'mantle', at: .3, end: .55, run: 1.3, haste: 1.12, tire: .6, regen: 1.4, near: 2.3, stay: 1.4, blast: 30, note: 'Corrida e ataques mais rápidos, esquivas mais baratas. Cada esquiva deixa um duplo elétrico que estoura quando o inimigo chega perto' },
  // gone: when the body turns to lightning and back; safe: untouchable until here; next: when he may act again
  passo: { name: 'Passo Trovejante', icon: 'bolt', quick: 1, cost: 18, time: .42, dist: 5.6, gone: [.05, .25], hide: 1, safe: .33, next: .3, cut: 44, note: 'Suma e reapareça em qualquer direção, intocável. Atravesse o inimigo e o raio o corta' },
  // reflex: multiplies how long a dodge is untouchable and how early a slip counts
  cintila: { name: 'Cintilação', icon: 'spark', cost: 25, time: 12, clip: 'tense', at: .3, end: .5, reflex: 1.6, answer: 34, extend: 1.5, far: 9, note: 'A esquiva protege por mais tempo. Um desvio no último instante ou uma aparada perfeita responde com um raio e faz durar mais' },
  // window: how long the press absorbs; each blow taken in adds `store` to the next lightning special, up to max blows
  absorve: { name: 'Absorver Carga', icon: 'absorb', quick: 1, cost: 0, cool: 3, window: .3, store: .35, max: 3, note: 'Uma aparada que guarda o golpe para o próximo especial, até raios sem defesa. Com três guardados, aperte de novo para soltar tudo em volta',
    full: { special: 1, name: 'Descarga', clip: 'area', ink: 1, cena: { vai: 0.24, bate: 0.345, fim: 0.66, mundo: 'tempestade', far: 8 }, reach: 0, cancel: .84, inv: [.1, .6], hits: [{ t: .36, dmg: 170, post: 24, react: 'blast', heavy: 1, range: 5.6, hs: .18 }], ev: [[0, (P, g, B, f) => { for (let i = 0; i < 6; i++) f.bolt(P.chest().add(V(rand(-2.4, 2.4), rand(-1, 2), rand(-2.4, 2.4))), P.chest(), i % 2 ? '#ffffff' : P.pal.a, .05, .3, .5); g.audio.zap(1); }],
      [.35, (P, g, B, f) => { const c = P.pos.clone(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = c.clone().add(V(Math.sin(a) * 5, .1, Math.cos(a) * 5)); f.bolt(P.chest(), q, i % 3 ? P.pal.a : '#ffffff', .1, .34, 1); } f.burst(P.chest(), P.pal, 2); f.ring(P.pal.a, c, .4, 7, .5, { w: .24 }); f.ring('#ffffff', c, .4, 5, .4, { w: .12 }); f.crack(c, 4.6, 6, P.pal.a); f.dustRing(c, 4); lights.flash(P.chest(), P.pal.a, 22, .5, 2); g.audio.thunder(1); g.audio.boom(1.2); g.shake(.8); g.impact(1, P.pal.hot); g.fov(9); }]] } },
  dual: { name: 'Soco da Dualidade', icon: 'fists', cost: 55, with: ['thomas', 'mikhail'], sync: .5, note: 'Thomas e Mikhail socam juntos. Aperte Leve no instante do soco para 50% a mais de dano. Os dois precisam estar na equipe',
    art: { special: 1, clip: 'dualPunch', ink: 1, cena: { vai: 0.24, bate: 0.485, fim: 0.8, mundo: 'alma', far: 9 }, reach: 0, cancel: .92, inv: [.2, .56], rushIn: [.24, .5, 26, 1.7], hits: [{ t: .5, dmg: 280, post: 26, react: 'blast', heavy: 1, range: 3.6, hs: .2 }],
      tick: (P, k, f) => inStep(P, k, f, 'dual'),
      ev: [[0, P => { P.synced = 0; }], [0, (P, g) => g.duel.pair(SKILLS.dual.with.find(k => k !== P.id))], [.24, (P, g, B, f) => { f.dustRing(P.pos, 3); f.speedLines(P.chest(), yawDir(P.yaw), P.pal.a, 14); g.audio.dodge(1); }],
        [.49, (P, g, B, f) => { const d = yawDir(P.yaw), s = side(d), q = P.pos.clone().setY(1.3).addScaledVector(d, 1.3), pals = [P.pal, g.duel.p?.pal || P.pal]; pals.forEach((pal, i) => { const o = q.clone().addScaledVector(s, i ? .45 : -.45), r = f.ray(pal), b = o.clone().addScaledVector(d, 9); r.life(.4, k => r.set(o, b, .5 * (1 - k * k), 1)); f.burst(o, pal, 1.8); for (let n = 0; n < 3; n++) f.ring(pal.a, o.clone().addScaledVector(d, n * 1.4), .3, 2.6 - n * .5, .35, { up: true, face: d, w: .2 }); }); f.crack(q.clone().setY(0), 5, 6, P.pal.a); f.chunks(q.clone().setY(0), 26, 12); lights.flash(q, '#ffffff', 22, .5, 2); g.audio.boom(1.4); g.shake(.8); g.impact(1, '#ffffff'); g.fov(10); }]] } },
  // Lâmina da Irmandade: the same pair, with their weapons
  brothers: { name: 'Lâmina da Irmandade', icon: 'twin', cost: 45, with: ['thomas', 'mikhail'], sync: .4, note: 'Thomas e Mikhail cortam como um só, armas cruzadas num alvo. Aperte Leve no último corte para mais dano. Os dois precisam estar na equipe',
    art: { special: 1, clip: 'twinCut', ink: 1, cena: { vai: 0.1, bate: 0.505, fim: 0.78, mundo: 'alma', far: 9 }, reach: 0, cancel: .9, inv: [.2, .62], rushIn: [.08, .3, 26, 1.9], hits: [{ t: .24, dmg: 40, post: 5, react: 'light', range: 3.8, hs: .05 }, { t: .38, dmg: 40, post: 5, react: 'light', range: 3.8, hs: .05 }, { t: .52, dmg: 170, post: 24, react: 'blast', heavy: 1, range: 4, hs: .18 }],
      tick: (P, k, f) => inStep(P, k, f, 'brothers'),
      ev: [[0, P => { P.synced = 0; }], [0, (P, g) => g.duel.pair(SKILLS.brothers.with.find(k => k !== P.id), 'twinCut')], [.2, (P, g, B, f) => { f.dustRing(P.pos, 2.6); f.speedLines(P.chest(), yawDir(P.yaw), P.pal.a, 14); g.audio.dodge(1); }],
        [.23, (P, g) => cross(P, g, .7, 1)], [.37, (P, g) => cross(P, g, -.7, 1)], [.51, (P, g, B, f) => { cross(P, g, .8, 1.5); cross(P, g, -.8, 1.5); const q = B.pos.clone().setY(0); f.crack(q, 4.4, 6, P.pal.a); f.chunks(q, 18, 10); f.ring('#ffffff', q.setY(1.2), .3, 4.4, .35, { up: true, face: yawDir(P.yaw), w: .14 }); g.audio.boom(1.1); g.shake(.6); g.impact(1, '#ffffff'); g.fov(8); }]] } },
  // gun: the accessory it needs in his hands. He shoulders it and aims as usual; Light fires. Leaving without firing gives the aura back
  disparo: { name: 'Disparo Elétrico', icon: 'volt', cost: 40, gun: 'rifle', dmg: 150, head: 250, post: 26, note: 'A aura de Indra enche a bala: mire e aperte Leve. O tiro perfura forte e a corrente salta dentro do inimigo. Exige o Rifle de Caça' },
  // a domain. free: what stands between the hero and a supernatural foe is gone while it lasts (see skills.js, player.js, ritual.js, camp.js)
  tsukuyomi: { name: 'Mundo do Tsukuyomi', icon: 'moon', cost: 60, once: 1, time: 24, clip: 'sense', at: .42, end: .66, rate: .8, hurt: 1.3, post: 1.4, note: 'Uma vez por luta. 24 s no Reino das Trevas: o inimigo fica lento, leva mais dano, quebra antes, deixa rastro e perde a barreira. Golpes vermelhos podem ser aparados, os relógios param, a aura enche sozinha e as ferramentas voltam', regen: 3 },
  // ray: a ray he aims himself. What each number means: ray.js
  caca: { name: 'Caça-Relâmpago', icon: 'beam', form: 'dourada', cost: 35, note: 'Segure para juntar raio dourado nas mãos, solte para disparar e mire o feixe enquanto ele queima',
    ray: { clip: 'kame', hold: .56, go: .68, keep: .9, bare: 1, lit: GOLD, charge: .9, time: [.5, .95], w: [.44, .74], drag: .38, every: .1, dmg: 19, post: 2.4, more: .5, end: { dmg: 74, post: 14, react: 'blast' } } },
  azrael: { name: 'Azrael', icon: 'wing', form: 'dourada', cost: 55, extra: 4, note: 'Uma lâmina de aura dourada: seis cortes num borrão. Continue apertando Leve para até mais quatro antes do último',
    art: { special: 1, clip: 'azraelCuts', ink: 1, cena: { vai: 0.1, bate: 1.1, fim: 1.36, mundo: 'noite', far: 9, larga: 0.85 }, reach: 0, cancel: 1.4, inv: [.3, 1.24], rushIn: [.1, .36, 28, 1.9], hits: SIX.map((t, i) => ({ t, dmg: i === 5 ? 130 : 28, post: i === 5 ? 24 : 3, react: i === 5 ? 'blast' : 'light', heavy: i === 5, range: 4.4, hs: i === 5 ? .2 : .045 })),
      // one more: the clock of the move goes back to just before the fifth cut
      tick: (P, k) => { const I = P.g.input; if (P.fired === 5 && k > SIX[4] + .03 && k < SIX[5] - .06 && P.more < SKILLS.azrael.extra && I.buffered('light')) { I.consume('light'); P.more++; P.g.boss.juice = Math.max(0, P.g.boss.juice - 1); const t = SIX[4] - .05; P.t = t / P.artRate; P.an.t = t; P.fired = 4; P.evI = 5; } },
      ev: [[0, (P, g, B, f) => { P.more = 0; g.audio.zap(.9); g.audio.tone(300, 1400, .3, .2, 'sawtooth'); f.ring(P.pal.a, P.chest(), 2.2, .2, .3, { up: true, face: yawDir(P.yaw), w: .16 }); }], ...SIX.map((_, i) => slash(i))] } },

  // ---- Thomas ----
  // per: extra damage for each stage he carries; rot: health the foe loses every half second for each stage, during lasts
  chute: { name: 'Chute Doentio', icon: 'boot', cost: 32, sick: 1, per: .12, rot: 1.6, lasts: 6, note: 'Um chute brutal, mais forte a cada estágio de Doença, que passa a doença ao inimigo. Soma 1 de Doença',
    art: { special: 1, clip: 'sickKick', ink: 1, cena: { vai: 0.26, bate: 0.41, fim: 0.68, mundo: 'doente', far: 6 }, reach: 3.6, cancel: .8, pal: SICK, hits: [{ t: .42, dmg: 150, post: 16, react: 'blast', heavy: 1, range: 3, hs: .15, then: P => P.infect(P.sick) }],
      ev: [[.1, (P, g, B, f) => { f.puff(P.pos, '#8f2140', 5, .4, 2.4, .4, .5); g.audio.noise(.3, .3, 200, 1400, { Q: 1 }); }], [.38, (P, g, B, f) => { f.arc(SICK, P.at(1.25), P.yaw, .35, 2.8, .3); f.arc(SICK, P.at(1.2), P.yaw, .2, 2.3, .24); f.speedLines(P.chest(), side(yawDir(P.yaw)), SICK.a, 10); g.audio.punch(); g.shake(.35); }]] } },
  suplex: { name: 'Suplex', icon: 'throw', cost: 28, sick: 1, note: 'Agarre e crave no chão. Aperte Leve na queda para emendar outro, até três. Cada um soma 1 de Doença', art: { special: 1, clip: 'grab', ink: 1, hits: [], cancel: .7, reach: 3, grab: 'suplex', pal: SICK } },
  esquivaD: { name: 'Esquiva Doentia', icon: 'dash', quick: 1, cost: 12, sick: 1, time: .44, dist: 6.4, gone: [.04, .26], safe: .32, next: .32, cloud: 4, note: 'Um salto envenenado, muito rápido. Deixa uma poça e infecta quem ele atravessar. Soma 1 de Doença' },
  // dmg: every blow. The world goes grey and only his foe's aura shows
  incons: { name: 'Inconsciência', icon: 'shut', cost: 45, time: 12, clip: 'letGo', at: .5, end: .7, dmg: 1.3, note: 'Larga os sentidos: golpes muito mais fortes, e apanhar não o interrompe. Só a aura do inimigo continua colorida' },
  // window: parry window; gap: damage while the foe is attacking; also slips the first blow that would land
  clareza: { name: 'Clareza', icon: 'eye', cost: 30, time: 12, clip: 'sense', at: .42, end: .6, window: 1.5, gap: 1.35, note: 'Lê o inimigo: aparar fica fácil, o contragolpe mais forte e o primeiro golpe é desviado sozinho. Uma aparada perfeita renova o desvio' },

  // ---- Mikhail ----
  corrente: { name: 'Corrente de Vento', icon: 'gust', cost: 28, note: 'Um giro que solta um redemoinho. Guie o redemoinho, e quem ele carrega, com o direcional',
    art: { special: 1, clip: 'gale', ink: 1, cena: { vai: 0.28, bate: 0.335, fim: 0.6, mundo: 'vento', far: 16, solta: 1 }, reach: 0, cancel: .72, hits: [], ev: [[.34, gale]] } },
  tentaculo: { name: 'Tentáculo de Vento', icon: 'whip', cost: 30, note: 'Três chicotadas de vento a até 6 m. A última agarra o inimigo e o puxa para perto',
    art: { special: 1, clip: 'whip', ink: 1, cena: { vai: 0.26, bate: 0.815, fim: 1.02, mundo: 'vento', far: 8, larga: 1.3 }, reach: 1.4, cancel: 1.04, hits: [.32, .56, .84].map((t, i) => ({ t, dmg: 38 + i * 8, post: 6, react: i < 2 ? 'light' : 'break', heavy: i > 1, range: 6.2, ...(i > 1 && { then: P => P.tug(.3, 20, 1.5, P.pos) }) })),
      ev: [.3, .54, .82].map((t, i) => [t, (P, g, B, f) => { const c = P.at(1.1 + i * .15); for (let q = 0; q < 4; q++) f.arc({ ...P.pal, style: q % 2 ? 2 : 0 }, c.clone().setY(c.y - q * .1), P.yaw, [.28, -.4, 1][i] + q * .05, 6.4 - q * .6, .4 + q * .06, i % 2 ? -1 : 1); const e = P.at(1.2).addScaledVector(yawDir(P.yaw), 2.6); f.ring(P.pal.a, e, .2, 1.8, .3, { up: true, face: yawDir(P.yaw), w: .2 }); f.sparks(e, P.pal.a, 12, 9); g.audio.noise(.3, .35, 700, 3600, { Q: 2 }); g.shake(.14); }]) } },
  canhao: { name: 'Canhão de Aura', icon: 'beam', cost: 35, note: 'Segure para carregar, solte para disparar um feixe de aura mirável. Quanto mais carregado, mais longo e forte',
    ray: { clip: 'shot', hold: .3, go: .39, keep: .7, charge: 1, time: [.45, 1.05], w: [.34, .68], drag: .42, every: .1, dmg: 15, post: 2, more: .5, end: { dmg: 58, post: 13, react: 'blast' } } },
  // shatter: what the ice on the floor does when it breaks
  canhaoG: { name: 'Canhão de Aura Gélido', icon: 'ray', cost: 60, pal: ICE, note: 'Salta, paira no ar e mira um feixe congelante. Ele retarda o inimigo, e o gelo que deixa no chão estoura sob ele',
    ray: { clip: 'skyRay', hold: .36, go: .46, keep: .7, lift: 1, ice: 1, charge: .9, time: [.6, 1.15], w: [.34, .62], drag: .55, every: .1, dmg: 15, post: 2.2, more: .4, end: { dmg: 52, post: 12, react: 'break' }, shatter: { dmg: 80, post: 12 } } },
  // One use per fight. miss: of the blows that would land, one in this many goes wide, the first included. late: seconds the foe waits when the wind reorders the turns
  // swap: seconds between partners while it blows, and each call trades places with him. inv: untouchable while the wind gathers
  alice: { name: 'Alice', icon: 'alice', form: 'prateada', once: 1, cost: 50, time: 12, clip: 'alice', at: .56, end: .92, inv: .95, miss: 2, late: 2, swap: 4, answer: 32, note: 'Uma vez por luta. O inimigo perde a vez e, por 12 s, um golpe em cada dois erra e o vento revida; os parceiros voltam rápido e trocam de lugar com ele' },
  // wind: each of the three bites of the tornado once it stops with the foe
  tornado: { name: 'Soco de Tornado', icon: 'cyclone', form: 'prateada', cost: 20, cool: 6, wind: 18, note: 'Uma investida em parafuso que termina num soco: o tornado carrega o inimigo pela arena e o mói onde parar',
    art: { special: 1, clip: 'cyclone', ink: 1, cena: { vai: 0.3, bate: 0.47, fim: 0.76, mundo: 'prata', far: 10 }, reach: 0, cancel: .86, bare: 1, inv: [.28, .52], rushIn: [.30, .47, 40, 1.35], hits: [{ t: .48, dmg: 130, post: 18, react: 'blast', heavy: 1, range: 8, line: 1.6, hs: .17, speed: 34, force: 1 }], tick: coil,
      ev: [[0, (P, g) => { g.audio.noise(.5, .4, 260, 3200, { Q: 1.4, a: .42 }); g.audio.tone(140, 620, .45, .16, 'sawtooth', { a: .3 }); }], [.30, (P, g, B, f) => { const d = yawDir(P.yaw), c = P.chest(); f.gyre(GALE, c.clone().addScaledVector(d, -.6), d, 1.1, 3.4, .26); f.speedLines(c, d.clone().negate(), P.pal.a, 14); f.dustRing(P.pos, 2.8); f.crack(P.pos, 1.5, 3, P.pal.b); g.audio.dodge(1); g.fov(6); }], [.475, cyclone]] } },
  // r: size of the field, which stays where it was opened. ward: damage taken from a foe inside; lift: how much higher he is thrown; close: damage when he closes it
  dente: { name: 'Campo de Dente-de-Leão', icon: 'field', cost: 40, time: 12, clip: 'plant', at: .4, end: .66, r: 5.5, ward: .75, lift: 1.42, close: 55, note: 'Um campo de vento: dentro dele o inimigo bate mais fraco e voa o dobro. Aperte de novo para fechar: ele é puxado ao centro e lançado' },
};
