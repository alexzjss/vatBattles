// What the lands of the Nation of Nature leave to be found (world/wild/lands.js says which land has what, nature.js how each looks): herbs to pick, ore to break, bells to ring, springs to drink from, graves, wrecks.
// Nothing is written down by hand: the ground is cut in squares of SIDE metres and each square, by its own number, has one thing or none. Only those near the hero exist.
// What is gathered grows again after RENEW rests at a fire; the rest stays as it was left. The save keeps S.finds: { 'i,j': rests when it was taken }.
import * as THREE from 'three'; import { V, rng, pick, TAU } from '../../core/math.js'; import { ground, road, wet } from '../../world/wild/land.js'; import { landOf, inland, nearby, outside, PLACES } from '../../world/wild/globe.js'; import { TERRAS } from '../../world/wild/lands.js'; import { FINDS, GIRTH, made } from '../../world/wild/nature.js'; import { SPOTS } from '../../world/wild/regions.js'; import { save } from './save.js';
const SIDE = 62, REACH = 3, RENEW = 3, LAIR = 230, once = 1;
const mend = (T, k) => { const P = T.g.player; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * k); T.g.fx.ring('#8fd0a0', P.pos, .3, 3, .6); };
/** label, what one hand does. once: never again. gone: it is not seen any more once taken */
const DO = {
  herb: { say: 'Colher', gone: 1, go: T => { mend(T, .12); T.give({ souls: 15 }); T.tell('Folhas amargas, que fecham cortes', '#b8d8a0'); } },
  shrooms: { say: 'Colher', gone: 1, go: (T, F) => { if (F.R() < .22) { T.g.player.damage(T.g.player.maxHp * .08, true); T.tell('Este não era dos bons', '#c89a6a'); } else mend(T, .18); T.give({ souls: 20 }); } },
  orchard: { say: 'Colher os frutos', go: T => { mend(T, .15); T.give({ souls: 10 }); } },
  hive: { say: 'Tirar o mel', go: (T, F) => { mend(T, .3); if (F.R() < .4) { T.g.player.damage(T.g.player.maxHp * .05, true); T.tell('As abelhas não gostaram', '#d8b050'); } } },
  ore: { say: 'Quebrar o veio', gone: 1, go: (T, F) => { T.g.audio.break_(); T.g.fx.chunks(F.at.clone().setY(.8), 18, 6, '#5a5a62'); T.g.shake(.2); T.give({ mats: { steel: 1 + (F.R() < .4 ? 1 : 0) } }); } },
  crystal: { say: 'Partir o cristal', gone: 1, go: (T, F) => { T.g.audio.break_(); T.g.fx.chunks(F.at.clone().setY(.8), 16, 6, '#a4d8f4'); T.give({ mats: { frost: 1 } }); } },
  amber: { say: 'Raspar a resina', go: T => T.give({ mats: { amber: 1 } }) },
  carcass: { say: 'Revirar os ossos', gone: 1, go: (T, F) => { T.give({ mats: { bone: 1 + (F.R() < .4 ? 1 : 0) } }); if (F.R() < .25) T.ambush(TERRAS[F.land].foes[0], F.at, 1); } },
  antlers: { say: 'Pegar a galhada', gone: 1, go: T => T.give({ mats: { horn: 1 } }) },
  nest: { say: 'Olhar o ninho', once, go: (T, F) => { T.say('', F.R() < .5 ? 'Três ovos, ainda mornos. No meio deles, algo que brilha.' : 'Penas de corvo e uma fivela de prata. Ladrão de bico.'); T.give({ souls: 70 }); } },
  cairn: { say: 'Pôr uma pedra', once, go: T => { T.g.audio.boom(.15); T.say('', 'Uma pedra a mais. Quem passou antes deixou a dele.'); T.give({ souls: 50 }); } },
  cart: { say: 'Revistar a carroça', once, go: (T, F) => { T.give(pick([{ mats: { steel: 2 } }, { souls: 130 }, { mats: { steel: 1, bone: 1 } }])); if (F.R() < .45) { T.say('', 'O dono não foi longe.'); T.ambush(TERRAS[F.land].foes[0], F.at, 1); } } },
  bench: { say: 'Sentar e olhar', once, go: T => { const P = T.g.player.pos, M = T.S.seen; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (a * a + b * b < 82) M[(Math.floor(P.x / 36) + a) + ',' + (Math.floor(P.z / 36) + b)] = 1; mend(T, .1); T.tell('Daqui dá para ver longe: o mapa ganhou terreno', '#e8dcc8'); } },
  bell: { say: 'Tocar o sino', once, go: (T, F) => { T.g.audio.bell(); if (F.R() < .5) { T.say('', 'O som vai, e volta acompanhado.'); T.later(1.4, () => T.ambush(TERRAS[F.land].foes[F.R() < .5 ? 0 : 1] || TERRAS[F.land].foes[0], F.at, 1.05)); } else T.say('', 'O som demora a sumir. Longe, outro sino responde.'); T.give({ souls: 90 }); } },
  grave: { say: 'Ficar um instante', once, go: (T, F) => { T.say('', pick(['Um nome raspado, e flores que alguém trocou esta semana.', '"Foi buscar água." Nada além disso.', 'A terra ainda está fofa.', 'Duas datas, com um inverno só entre elas.'])); T.give({ souls: 60 }); if (T.A.night > .5 && F.R() < .5) T.ambush(['w_wraith', 'w_wraith'], F.at, 1); } },
  spring: { say: 'Beber da fonte', go: T => { mend(T, .4); T.g.audio.splash?.(.4); } },
  bath: { say: 'Entrar na água quente', go: T => { const P = T.g.player; P.hp = P.maxHp; for (const a of T.party) if (!a.exile && a.up) a.hp = a.maxHp; T.g.audio.splash?.(.6); T.g.fx.ring('#a8dcd8', P.pos, .4, 5, .8); T.tell('O calor chega até o osso', '#bfe4e0'); } },
};
export class Finds {
  constructor(T) { this.T = T; this.live = new Map(); this.geo = {}; this.group = new THREE.Group(); T.A.zones.land.group.add(this.group); this.lairs = new Map(); this.at = null; T.S.finds ||= {}; T.S.rests ||= 0; }
  /** is what is there still to be taken */
  ready(F) { const t = this.T.S.finds[F.key]; return t === undefined || !DO[F.kind].once && this.T.S.rests - t >= RENEW; }
  /** what the square (i, j) has, if anything */
  roll(i, j) {
    const R = rng((i * 92821 + j * 68917 ^ 5077) | 0); if (R() < .16) return null;
    for (let n = 0; n < 6; n++) { const x = (i + .1 + R() * .8) * SIDE, z = (j + .1 + R() * .8) * SIDE, land = landOf(x, z); if (!land || inland(x, z) < 40 || wet(x, z)) continue; const r = road(x, z), h = ground(x, z); if (r.d < 6 || Math.hypot(ground(x + 2, z) - h, ground(x, z + 2) - h) > 1.1) continue; if (nearby(x, z).some(p => Math.hypot(p.x - x, p.z - z) < (p.story ? p.story.flat + 8 : p.great ? p.great.R : 58))) continue; if (Object.values(SPOTS.camps).some(c => Math.hypot(c.at.x - x, c.at.z - z) < 14)) continue; const L = TERRAS[land].finds; return { key: i + ',' + j, land, kind: L[R() * L.length | 0], at: V(x, 0, z), h, ry: R() * TAU, R }; }
    return null;
  }
  step() {
    const T = this.T, P = T.g.player.pos; if (T.A.zone.id !== 'land') return; const ci = Math.floor(P.x / SIDE), cj = Math.floor(P.z / SIDE), k = ci + ',' + cj; if (k === this.at) return; this.at = k; if (!outside(P.x, P.z) && !this.live.size && Math.abs(P.x) < 300 && P.z > -300 && P.z < 1200) return;
    for (const [q, F] of this.live) { const [i, j] = q.split(','); if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) > REACH) { if (F) this.away(F); this.live.delete(q); } }
    for (let i = ci - REACH; i <= ci + REACH; i++) for (let j = cj - REACH; j <= cj + REACH; j++) { const q = i + ',' + j; if (this.live.has(q)) continue; const F = this.roll(i, j); this.live.set(q, F); if (F) this.put(F); } T.spots_ = null;
  }
  put(F) { const g = this.geo[F.kind] ||= made(FINDS[F.kind]), m = F.m = new THREE.Mesh(g, this.T.A.mat); m.position.set(F.at.x, F.h, F.at.z); m.rotation.y = F.ry; m.layers.enable(1); m.visible = !DO[F.kind].gone || this.ready(F); this.group.add(m); if (GIRTH[F.kind]) { F.bar = (this.bars ||= new Map()).get(F.key) || this.T.A.tr.solid('land', { x: F.at.x, z: F.at.z, r: GIRTH[F.kind], top: F.h + 2 }); this.bars.set(F.key, F.bar); F.bar.off = !m.visible; } }
  away(F) { this.group.remove(F.m); }
  /** for Land.spots() */
  add(add) { for (const F of this.live.values()) if (F && this.ready(F)) add(F.at, DO[F.kind].say, () => this.take(F), { r: (GIRTH[F.kind] || .4) + (F.kind === 'bath' ? 2.6 : 1.7) }); }
  take(F) { const D = DO[F.kind], T = this.T; if (T.battle || !this.ready(F)) return; T.S.finds[F.key] = T.S.rests; if (D.gone) { F.m.visible = false; if (F.bar) F.bar.off = true; } D.go(T, F); T.again(); save(); }
  /** a night's rest: what was picked begins to grow again */
  rested() { const S = this.T.S; S.rests++; for (const k in S.finds) { const F = this.live.get(k); if (F && this.ready(F)) { F.m.visible = true; if (F.bar) F.bar.off = false; } } }
  /** who lives round (x, z): one lair to each square of LAIR metres, in the measure of data.js GROUPS */
  *foes(x, z) {
    const ci = Math.floor(x / LAIR), cj = Math.floor(z / LAIR);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const k = i * 4096 + j; let G = this.lairs.get(k); if (G === undefined) { G = this.lair(i, j); this.lairs.set(k, G); } if (G) yield G; }
  }
  lair(i, j) {
    const R = rng((i * 50021 + j * 31337 ^ 911) | 0); if (R() < .3) return null;
    for (let n = 0; n < 8; n++) { const x = (i + .15 + R() * .7) * LAIR, z = (j + .15 + R() * .7) * LAIR, land = landOf(x, z); if (!land || inland(x, z) < 60 || wet(x, z) || road(x, z).d < 19) continue; const h = ground(x, z); if (Math.hypot(ground(x + 2, z) - h, ground(x, z + 2) - h) > .9 || PLACES.some(p => Math.hypot(p.x - x, p.z - z) < (p.story ? p.story.flat + 45 : 95)) || Object.values(SPOTS.camps).some(c => Math.hypot(c.at.x - x, c.at.z - z) < 60)) continue; const L = TERRAS[land].foes, night = R() < .25; return { id: 'l' + i + '_' + j, zone: 'land', at: V(x, 0, z), kinds: L[R() * L.length | 0], mul: 1 + R() * .2, ...(night ? { night: 1 } : {}) }; }
    return null;
  }
  dispose() { this.group.removeFromParent(); for (const k in this.geo) this.geo[k].dispose(); for (const b of this.bars?.values() || []) b.off = true; }
}
