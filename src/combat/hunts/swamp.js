// The third case: the swamp of the Frogman.
//   the water   four decks stand out of it. When he drives his rod into the swamp every foot in the water takes the charge: get on the planks. His too, if the blow is parried while he stands in it
//   the taken   three people hang in cocoons; a few blows free each. The sacks of blood burst into tadpoles that bite
//   the Frogman beaten, he leaves the rod and goes under
import * as THREE from 'three'; import { V, clamp, rand, yawDir, smooth } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { Hunt, clue, tickClue, RED, PALE } from './base.js'; import { close } from './save.js'; import { Brood } from './minions.js';
import { DECKS, dry } from '../../world/hunts/swamp.js'; import { SHADE_ATTACKS } from '../shade.js'; import { Citizen, LOOKS } from '../folk.js'; import { Tadpole } from '../../characters/hunts/beasts.js'; import { celEnv, prep } from '../../render/cel.js'; import { lights } from '../../vfx/vfx.js'; import { arc, h, fin, red } from './kit.js';
const T = () => TUNE.hunts.swamp, VOLT = '#b48cff', BLOOD = '#8a1420';

const plain = a => ({ ...a, cues: [] });
/** the rod into the swamp: parry it in the water and it is his own charge that runs through him */
const charge = (B, g) => { g.task.hum(1.05); };
const strike = (B, g) => { g.task.shock(); };
const hop = (B, g) => { g.audio.tone(130, 70, .25, .35, 'square', { a: .01 }); g.fx.splash(B.pos.clone().setY(.2), 20, 7); };
export const FROG_ATTACKS = {
  combo: plain(SHADE_ATTACKS.combo), flurry: plain(SHADE_ATTACKS.flurry), lunge: plain(SHADE_ATTACKS.lunge),
  zap: { hits: [h(.98, 14, { ...fin, s: arc(3.2, 60) })], moves: [[.3, .9, 2.2, 7]], cues: [[.05, charge], [1.0, strike]], range: [0, 30], w: [2.4] },
  pounce: { hits: [red(1.12, 18, 3.0)], leap: [.4, 1.12], cues: [[.4, hop], [1.14, hop]], range: [4, 30], w: [2], tellAt: .3 },
  tongue: { hits: [], proj: [{ t: .62, hand: 'R' }, { t: 1.1, hand: 'L' }], v: 17, range: [5, 30], w: [2] },
};
const FINDS = [
  { at: V(-.8, 0, 9.6), name: 'Um sapato de criança', text: 'No atracadouro, ainda amarrado. Abaixo, a lama tem dois sulcos compridos que terminam na água.', hint: 'Levaram três. Corte os casulos antes de acabar com ele.' },
  { at: V(1.6, 0, 7.4), name: 'Um saco sob as tábuas', text: 'Uma bolsa de pele cheia de sangue, morna, com algo se revirando dentro. Centenas de algos.', hint: 'Dos sacos saem girinos que mordem. Estoure-os de longe ou derrube os girinos quando vierem.' },
  { at: V(-2.2, 0, 8.2), name: 'Um poste chamuscado', text: 'A madeira está queimada num anel na linha da água, a volta toda. Os peixes ao pé do poste estão cozidos.', hint: 'A água conduz o raio. Quando ela zumbir, fique nas tábuas.' }];
const COCOONS = [[-7.6, -5.4], [8.0, -4.6], [2.2, -9.2]], SACKS = [[-9.4, 2.6], [9.4, 3.6], [-4.2, -9.6]];
export class SwampHunt extends Hunt {
  constructor(g, leg) { super(g, leg); this.label = 'Levados'; this.k = 0; this.text = 'Olhe em volta'; this.mode = 'look'; this.freed = 0; this.zapT = 0; this.cocoons = []; this.sacks = []; this.folk = g.swampFolk ||= [0, 1, 2].map(i => new Citizen(g, LOOKS[i])); for (const c of this.folk) c.fig.group.visible = false; }
  begin() {
    const g = this.g, P = g.player; this.away(); this.hang(); if ((g.huntSeen ||= {}).swamp) { P.pos.set(0, 0, 1.5); P.yaw = Math.PI; return this.wake(true); }
    this.roam(); P.pos.set(-.4, 0, 9.4); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(-1); g.hud.phaseCard('O Homem-Sapo', 'Um pântano em Ohio'); this.lines([['', 'Coaxar. Centenas. De repente para tudo de uma vez.', 2.8]]);
    for (const c of FINDS) this.spot({ at: c.at, h: 1.5, r: 1.3, label: 'Examinar', go: () => { clue(this, c.at, c); this.seen = (this.seen || 0) + 1; } });
    this.spot({ at: V(0, 0, 1.4), r: 2.2, label: 'Tocar o sino do atracadouro', go: () => this.wake() });
  }
  /** three cocoons on their posts, and three sacks between the reeds */
  hang() {
    const g = this.g, silk = celEnv(), mk = (geo, c, m) => { const o = new THREE.Mesh(prep(geo.toNonIndexed(), c, m), silk); o.frustumCulled = false; o.layers.enable(2); return o; };
    COCOONS.forEach(([x, z], i) => { const o = new THREE.Group(), body = mk(new THREE.SphereGeometry(.5, 14, 12).scale(1, 2, 1), '#cfc8b4', 5); body.position.y = 1.15; o.add(body); for (let k = 0; k < 4; k++) { const b = mk(new THREE.TorusGeometry(.5 - Math.abs(k - 1.5) * .06, .035, 6, 18).rotateX(Math.PI / 2), '#a8a08a', 5); b.position.y = .6 + k * .36; b.rotation.z = (k % 2 ? .18 : -.18); o.add(b); } const pole = mk(new THREE.CylinderGeometry(.07, .09, 3.4, 8), '#3e2e20', 0); pole.position.set(0, 1.5, -.55); o.add(pole); o.position.set(x, 0, z); this.add(o); const c = { o, i, hp: T().cocoon, at: V(x, 0, z) }; c.thing = g.things.add({ p: V(x, 0, z), r: .6, y: 1.2, hit: (P, dmg, heavy) => this.cut(c, dmg, heavy) }); this.cocoons.push(c); });
    SACKS.forEach(([x, z]) => { const o = mk(new THREE.SphereGeometry(.42, 14, 12).scale(1.1, .9, 1.1), BLOOD, 1); o.position.set(x, .34, z); this.add(o); const s = { o, at: V(x, 0, z) }; s.thing = g.things.add({ p: V(x, 0, z), r: .55, y: .5, hit: () => this.burst(s) }); this.sacks.push(s); });
  }
  cut(c, dmg, heavy) {
    const g = this.g; if (!c.thing) return; c.hp -= heavy ? 2 : 1; c.o.rotation.z = rand(-.16, .16); g.fx.puff(c.at.clone().setY(1.2), '#e8e2d0', 6, .7, 2, .4); g.audio.noise(.14, .3, 2400, 900, { Q: 2 }); if (c.hp > 0) return;
    g.things.drop(c.thing); c.thing = null; c.o.visible = false; this.freed++; this.k = this.freed / 3; this.text = `${this.freed} de 3 libertados`; const who = this.folk[c.i]; who.place(c.at.clone(), 0); who.flee([V(c.at.x * 1.6, 0, c.at.z * 1.6 - 4), V(c.at.x * 3, 0, c.at.z * 3 - 8)]); g.fx.puff(c.at.clone().setY(1), '#e8e2d0', 20, 1.4, 4, .8); g.audio.tone(520, 880, .4, .2, 'triangle', { wet: .5 }); g.hud.call(this.freed < 3 ? 'Um libertado' : 'Os três estão livres', PALE, 1);
  }
  burst(s) { const g = this.g; if (!s.thing) return; g.things.drop(s.thing); s.thing = null; s.o.visible = false; g.fx.splash(s.at.clone().setY(.6), 40, 9); g.fx.puff(s.at.clone().setY(.5), BLOOD, 12, 1.1, 3, .6); g.audio.splash(.9); for (let i = 0; i < 2; i++) this.young?.send(s.at.clone().add(V(rand(-.8, .8), 0, rand(-.8, .8)))); }
  wake(again) {
    const g = this.g, P = g.player, B = this.B; g.huntSeen.swamp = 1; this.mode = 'fight'; this.spots = []; this.text = `${this.freed} de 3 libertados`;
    this.young ||= new Brood(g, { make: () => new Tadpole(), n: 4, ...T().young, tone: '#20242a', from: () => V(rand(-9, 9), 0, rand(-9, -5)) });
    this.fight('O Homem-Sapo', 'O que ele pega, não solta'); this.loose(V(0, 0, -6.5), 0, 2.4); this.leapT = .8; g.fx.splash(B.pos.clone().setY(.4), 60, 12); g.audio.splash(1.4); g.audio.tone(96, 60, .9, .4, 'square', { a: .02, wet: .4 }); g.shake(.6); this.say('', again ? 'De novo, então. Tábuas quando zumbir.' : 'Devolva eles.', 2.2); this.nextSack = T().every;
  }
  /** the water warns before it bites */
  hum(t) { const g = this.g; this.zapT = t; g.audio.tone(70, 340, t, .24, 'sawtooth', { a: t * .8 }); g.hud.call('A água zumbe', VOLT, 1); }
  shock() {
    const g = this.g, P = g.player, B = this.B, f = g.fx; this.zapT = 0; g.audio.zap(1.4); g.audio.boom(.6); g.shake(.55); g.impact(.6, VOLT);
    for (let i = 0; i < 26; i++) { const a = rand(6.283), r = Math.sqrt(Math.random()) * 12, p = V(Math.sin(a) * r, .06, Math.cos(a) * r); if (!dry(p)) f.bolt(p, p.clone().add(V(rand(-2.4, 2.4), .12, rand(-2.4, 2.4))), VOLT, .06, .3, .8); } lights.flash(B.pos.clone().setY(1), VOLT, 22, .5, 2.4);
    if (!dry(P.pos) && P.alt < .4) P.receive({ kind: 'r', dmg: T().shock, heavy: 1, src: B.pos.clone() });
    for (const m of this.young?.all || []) if (m.st !== 'out' && !dry(m.pos)) this.young.kill(m);
  }
  run(dt) {
    this.once('in', 0, () => this.begin()); tickClue(this, dt); const g = this.g, P = g.player, B = this.B, f = g.fx; for (const c of this.folk) if (c.fig.group.visible && !c.away) c.step(dt);
    // wading is slower than walking the planks
    const wet = !dry(P.pos); this.pace = (this.roaming ? .8 : 1) * (wet ? T().wade : 1); if (wet && Math.hypot(P.vel.x, P.vel.z) > 2 && Math.random() < dt * 14) f.splash(P.pos.clone().setY(.1), 4, 3);
    if ((this.croak = (this.croak ?? 2) - dt) < 0) { this.croak = rand(1.2, 3.5); g.audio.tone(rand(110, 150), rand(70, 90), .16, .07, 'square', { a: .01, wet: .6 }); }
    if (this.zapT > 0) { this.zapT -= dt; for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) { const a = rand(6.283), r = Math.sqrt(Math.random()) * 11, p = V(Math.sin(a) * r, .05, Math.cos(a) * r); if (!dry(p)) f.ring(VOLT, p, .1, .9, .3, { w: .1 }); } if (Math.random() < dt * 8) for (const [x, z, r] of DECKS) f.ring(PALE, V(x, .06, z), r, r, .15, { w: .03 }); if (!(B.st === 'attack' && B.aid === 'zap') && !g.last.on) this.zapT = 0; }
    if (this.mode === 'look') return this.away(); this.young?.step(dt);
    // a parry in the water sends the charge back through him
    if (B.st === 'recoil' && B.lastAid === 'zap' && !this.fried) { this.fried = 1; if (!dry(B.pos)) { this.shock(); B.breakGuard(); g.hud.call('A própria descarga o atinge', '#ffd27a'); } } if (B.st === 'attack') { B.lastAid = B.aid; this.fried = 0; }
    if (!this.hatched && B.hp < B.maxHp * .5) { this.hatched = 1; this.say('', 'Ele está chamando os bichos de dentro dos sacos.', 2.4); for (const s of this.sacks) this.burst(s); }
  }
  won() {
    const g = this.g, left = this.cocoons.filter(c => c.thing); if (this.done.won) return; this.done.won = 1; for (const c of left) { c.hp = 0; this.cut(c, 0, true); } this.young?.clear(); this.boss_ = 0; close('swamp', true); g.audio.music(-1);
    this.end({ line: left.length < 3 ? 'Ele solta a haste e afunda. Eles vão voltar para casa.' : 'Lá vai ele para o fundo. Agora, os casulos.', hold: 5.4, card: ['O coaxar para', 'Ele afunda na água'] });
  }
  closing(dt, t) { if (t > 1.6) { const B = this.B; B.alt = -(t - 1.6) * .9; if (Math.random() < dt * 30) this.g.fx.splash(B.pos.clone().setY(.15), 4, 3); } }
  render(dt) { this.young?.render(dt); for (const c of this.folk) if (c.fig.group.visible) c.render(dt); }
  dispose() { this.young?.dispose(); for (const c of this.cocoons) if (c.thing) this.g.things.drop(c.thing); for (const s of this.sacks) if (s.thing) this.g.things.drop(s.thing); for (const c of this.folk) c.fig.group.visible = false; super.dispose(); }
}
