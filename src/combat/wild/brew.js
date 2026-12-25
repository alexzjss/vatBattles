// What is made at any fire and used once: the frost flask, the grave oil, the horn lure (recipes are found in the land; the satchel carries more).
// They are taken in hand like tools (combat/kit.js): aim, heavy to go on to the next, light to use.
import * as THREE from 'three'; import { V, clamp, rand, TAU } from '../../core/math.js'; import { prep, celEnv } from '../../render/cel.js'; import { lights } from '../../vfx/vfx.js';
import { waterAt } from '../travel.js'; import { WATER } from '../../world/wild/land.js'; import { load, save } from './save.js'; import { MATS, afford, pay, price } from './progress.js';

export const BREW = {
  frasco: { name: 'Frasco de Geada', cost: { frost: 1 }, text: 'Atirado na água, faz uma placa de gelo para pisar. Numa luta, esfria a arma: quem apanha fica lento.' },
  oleo: { name: 'Óleo de Cova', cost: { bone: 2 }, text: 'No archote aceso, a chuva não o apaga. Numa luta, a arma pega fogo por pouco tempo.' },
  isca: { name: 'Isca de Chifre', cost: { horn: 1, bone: 1 }, text: 'Atirada, chama para si quem estiver perto. Um deles fica por lá e deixa o bando.' },
};
export const cap = () => load().bornal ? 4 : 2;
export const count = k => load().use[k] || 0;
export const known = k => load().recipes.includes(k);
/** '' when it can be made, or why not */
export const closed = k => !known(k) ? 'Falta a receita' : count(k) >= cap() ? 'Não cabe mais' : afford(BREW[k].cost) ? '' : 'Falta material';
export function brew(k) { if (closed(k)) return false; pay(BREW[k].cost); const S = load(); S.use[k] = count(k) + 1; save(); return true; }
export { price, MATS };

const ICE = '#7f9fb4', COLD = '#8fe6ff', FIRE = '#ff8a2a';
export class Brew {
  constructor(task) { this.T = task; this.g = task.g; this.A = task.A; this.floes = []; this.fly = []; this.coat = null; this.oil = 0; this.lure = null; }
  /** what he has in the satchel, after his own tools */
  count(k) { return count(k); }
  get held() { return Object.keys(BREW).filter(k => count(k)); }
  /** where it would come down: along the sight, no further than he can throw */
  target() { const P = this.g.player, a = P.aimAt, d = a ? clamp(1.6 / Math.max(.06, -a.p + .04), 3, 12) : 6, y = a ? a.y : P.yaw; return V(P.pos.x + Math.sin(y) * d, 0, P.pos.z + Math.cos(y) * d); }
  /** water under the throw: the nearest wet point on the way out, so a flat throw over a lake still finds it */
  wetAt(to) { const P = this.g.player.pos; for (let u = .35; u <= 1.01; u += .05) { const x = P.x + (to.x - P.x) * u, z = P.z + (to.z - P.z) * u; if (waterAt(this.A, x, z) > .5) return V(x + (to.x - P.x) * .12, 0, z + (to.z - P.z) * .12); } return null; }
  use(k) {
    const g = this.g, T = this.T, P = g.player, F = T.secrets; if (!count(k)) return false; const spend = () => { load().use[k]--; save(); g.audio.noise(.15, .35, 1800, 600, { Q: 3 }); return true; };
    if (k === 'isca') { const to = this.target(); spend(); this.toss(to, '#e8dcc0', () => this.bait(to)); return true; }
    if (k === 'frasco') { const w = this.wetAt(this.target()); if (w) { spend(); this.toss(w, COLD, () => this.freeze(w)); return true; } if (T.battle) { spend(); this.paint('cold', 20); T.tell('A lâmina gela', COLD); return true; } }
    if (k === 'oleo' && (F.torch > 0 || T.battle)) { spend(); if (F.torch > 0) { F.oiled = true; F.torch = Math.max(F.torch, 24); T.tell('O archote não apaga', '#ffb27a'); } if (T.battle) { this.paint('fire', 15); T.tell('A lâmina pega fogo', '#ffb27a'); } return true; }
    g.audio.ui(2); T.tell('Não há em que usar aqui', '#d9cfc4'); return false;
  }
  paint(kind, t) { const P = this.g.player; this.coat = { id: P.id, kind, t }; lights.flash(P.pos.clone().setY(1.2), kind === 'cold' ? COLD : FIRE, 8, .5, 1.2); }
  /** what a blow of his leaves on whoever takes it */
  mark(B) { const c = this.coat; if (!c || this.g.player.id !== c.id) return; if (c.kind === 'cold') B.chillT = Math.max(B.chillT || 0, 3); else B.burnT = 3; }
  toss(to, color, then) { const P = this.g.player, from = P.pos.clone(); this.fly.push({ from, to, color, then, t: 0 }); this.g.audio.swing(.6); }
  freeze(p) {
    const g = this.g; const r = 3.4, geo = new THREE.CylinderGeometry(r, r * .9, .28, 11, 1).toNonIndexed(), m = new THREE.Mesh(prep(geo, ICE, 5), celEnv()); m.position.set(p.x, WATER - this.A.tr.h - .14, p.z); g.scene.add(m); this.floes.push({ x: p.x, z: p.z, r, t: 30, m }); this.A.tr.floes = this.floes;
    g.fx.puff(V(p.x, m.position.y + .3, p.z), '#d5ecf5', 16, 1.2, 3, .9, .5); g.fx.sparks(V(p.x, m.position.y + .3, p.z), COLD, 26, 7); g.audio.glass?.(.5); lights.flash(V(p.x, m.position.y + 1, p.z), COLD, 10, .5, 1.2);
  }
  /** they go to the horn; one of them stays by it, out of its band */
  bait(p) {
    const g = this.g, S = this.T.pack, y = this.A.y(p.x, p.z); this.lure = { p, t: 8 }; g.audio.tone(330, 180, .9, .22, 'sawtooth', { wet: .8 }); g.fx.ring('#e8dcc0', V(p.x, y + .1, p.z), .3, 3, .6, { w: .1 });
    const near = S.all.filter(B => !B.out && !B.dead && !B.K.great && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 16).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p)); for (const B of near) { B.lureT = 8; B.lureP = p; }
    const one = near.find(B => B.group && !B.group.once && S.all.filter(x => x.group === B.group && !x.dead && !x.out).length > 1); if (one) { const G = { id: 'lure' + (this.n = (this.n || 0) + 1), at: p.clone(), st: 'lurk', loose: 1 }; S.groups.push(G); S.yieldToken(one); one.group = G; one.home = p.clone(); one.spot = null; one.st = 'hunt'; one.t = 0; }
  }
  step(dt) {
    const g = this.g, f = g.fx, P = g.player;
    for (const o of this.fly.slice()) { const u = (o.t += dt / .6); const x = o.from.x + (o.to.x - o.from.x) * Math.min(1, u), z = o.from.z + (o.to.z - o.from.z) * Math.min(1, u), y = this.A.y(o.from.x, o.from.z) + 1.4 * (1 - u) + Math.sin(Math.min(1, u) * Math.PI) * 2.2; f.add.emit({ p: V(x, y, z), v: V(0, 0, 0), life: .12, s: .16, s1: .05, c: o.color, pow: 1.6 }); if (u >= 1) { this.fly.splice(this.fly.indexOf(o), 1); o.then(); } }
    for (const o of this.floes.slice()) { o.t -= dt; o.m.position.y = WATER - this.A.tr.h - .14 - (o.t < 4 ? (4 - o.t) * .02 : 0); o.m.visible = o.t > 4 || Math.sin(o.t * 18) > -.4; if (o.t <= 0) this.melt(o); }
    if (this.lure) { const L = this.lure; L.t -= dt; if (Math.random() < dt * 14) f.add.emit({ p: V(L.p.x + rand(-.2, .2), this.A.y(L.p.x, L.p.z) + .2, L.p.z + rand(-.2, .2)), v: V(0, rand(.5, 1.2), 0), life: 1, s: .09, s1: .02, c: '#e8dcc0', pow: 1.2 }); if (L.t <= 0) this.lure = null; }
    if (this.coat) { const c = this.coat; c.t -= dt; if (c.t <= 0) this.coat = null; else if (P.id === c.id && Math.random() < dt * 30) { const h = P.rig.world('haR'); f.add.emit({ p: h.add(V(rand(-.15, .15), rand(-.1, .3), rand(-.15, .15))), v: V(0, c.kind === 'cold' ? -.6 : rand(.6, 1.4), 0), life: .45, s: .08, s1: .01, c: c.kind === 'cold' ? COLD : FIRE, pow: 1.8 }); } }
  }
  melt(o) { this.g.scene.remove(o.m); o.m.geometry.dispose(); this.floes.splice(this.floes.indexOf(o), 1); }
  /** somewhere else: what was thrown stays behind */
  home() { for (const o of this.floes.slice()) this.melt(o); this.fly.length = 0; this.lure = null; }
  dispose() { this.home(); this.coat = null; }
}
