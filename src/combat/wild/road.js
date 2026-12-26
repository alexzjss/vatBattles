// Who is met on the long roads of the story: travellers on foot, a caravan now and then, and the people who live where the chapters happen. They keep to the hour: nobody is on the road at night.
// Where each one is comes from the clock of the world, not from having been simulated: walk away and come back, and they have gone on. Only a handful of figures exist, lent to whoever is near.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, pick, turnTo } from '../../core/math.js'; import { Citizen, LOOKS } from '../folk.js'; import { Horse3D } from '../../world/wild/horse.js'; import { cart, box } from '../../world/wild/parts.js'; import { WAYS, placeOf, landOf } from '../../world/wild/globe.js'; import { along } from '../../world/wild/wayside.js'; import { cleared } from '../../campaign.js'; import { DOMINO } from '../../world/wild/seacity.js';
const SEE = 95, PACE = 1.35, GAP = 520, HANDS = 9;
/** streets of the places where people live: [place, from, to], round its middle */
const STREETS = [['N-28', [-2.2, 38], [-2.2, -34]], ['N-28', [2.4, -30], [2.4, 40]], ['N-28', [-30, 2], [28, 2]], ['N-28', [26, -2.4], [-32, -2.4]], ['N-28', [1.2, 12], [-1.4, -12]], ['N-28', [-1, 24], [1.6, 6]]];
/** what they have to say: of the land they are crossing, or of the road */
const TALK = {
  terracos: ['Aqui o muro cai todo inverno, e toda primavera alguém levanta.', 'Na cidade do morro cada rua tem uma cor. Não vista a errada.'], falesias: ['Dizem que há uma cidade embaixo dessa água. Eu só vejo água.', 'Não ande na beira com vento de terra.'],
  serra: ['Um mestre de cabelo branco mora lá em cima. Nunca desceu para comprar pão.', 'Se a neve cantar, volte.'], gargantas: ['Aquele cemitério no vale não tem ninguém enterrado. Pense nisso.', 'As pedras altas são de vento. Só de vento.'],
  lagos: ['Beba na fonte. No lago, não.', 'Pesquei aqui quando era criança. O peixe era menor que eu, por pouco.'], vapor: ['A água quente cura quase tudo. O distrito, não.', 'À noite acendem lanternas vermelhas lá embaixo. Não são de gente.'],
  brejo: ['Eu contei onze casas na vila. E doze pessoas paradas na porta.', 'Pise onde tem toco. Onde tem toco já teve chão.'], aguas: ['Doze pedras no rio. Conte antes de atravessar.', 'Esse vale alimenta metade da nação.'],
  barro: ['San Venganza tem muro dos dois lados: para não entrar e para não sair.', 'Leve água. Depois leve mais.'], gigantes: ['Meu avô já chamava essas árvores de velhas.', 'Tem dois túmulos lá dentro. A luz neles não vem do sol.'],
  prados: ['Do cais saem navios para quase tudo quanto é nação.', 'Está vendo a árvore de luz? Eu nunca cheguei perto. Ninguém que eu conheço.'], sinos: ['Aqueles sinos não têm corda. Repare.', 'Moro no fim do mundo. É sossegado.'],
  bambuzal: ['Se ouvir passos no ritmo dos seus, não pare para conferir.', 'As lanternas acendem sozinhas. Eu nunca vi quem.'], cerejeiras: ['Aqui cai flor o ano inteiro. Ninguém varre.', 'Amarrei uma fita na árvore grande. Não digo o nome.'],
  petrea: ['Meu machado perdeu o fio na primeira árvore. Aí eu olhei direito.', 'Pedra não apodrece. É o que me assusta.'], salar: ['Não olhe para o chão ao meio-dia.', 'O sal guarda tudo: carroça, cavalo, dono.'],
  mangue: ['Maré baixa é estrada. Maré alta é cova.', 'O caranguejo daqui já comeu coisa melhor que você.'], fiordes: ['Depois do farol não tem nada. Já fui ver.', 'O gelo estala à noite. Parece porta.'],
};
const ROADSIDE = ['Bom dia. Estrada boa, essa.', 'Há uma pousada mais adiante. O fogo fica aceso.', 'De cavalo se chega antes. A pé se chega.', 'Vocês três andam armados demais para quem passeia.'];
/** how far along a road of length l somebody is who goes up and down it, 0..1, and which way he looks */
const swing = (t, l, o) => { const u = ((t * PACE + o) % (2 * l) + 2 * l) % (2 * l); return u < l ? [u / l, 1] : [2 - u / l, -1]; };
/** Domino City, before the night of the bell and after it */
const DOWN = [['Fim do expediente é assim. Todo mundo quer chegar primeiro.', 'Meu avô ajudou a pôr o último vidro. Diz que ouviu alguém bater do lado de fora.', 'O sino? Está sem corda desde antes de eu nascer.', 'Nunca subi. Dizem que lá em cima o teto não acaba.'], ['Ninguém lembra daquela noite. Lembramos de acordar.', 'Acendo uma vela por dia. Ainda não sei por quem.', 'Agora eu durmo com a janela fechada. Não que adiante, debaixo da água.']];
export class Road {
  constructor(T) {
    this.T = T; const g = T.g; this.t = T.S.time * 1080; this.free = []; this.on = new Map(); this.who = [];
    WAYS.forEach((W, w) => { const l = along(W, 0).l, n = Math.max(2, Math.round(l / GAP)); for (let i = 0; i < n; i++) this.who.push({ id: 'w' + w + '_' + i, W, l, o: i * 2 * l / n + w * 173, side: 1.5, cart: i === 0 && w % 2 === 0 }); });
    for (const [i, [cod, a, b]] of STREETS.entries()) { const p = placeOf(cod), W = { p: [[p.x + a[0], p.z + a[1]], [p.x + b[0], p.z + b[1]]] }; this.who.push({ id: 's' + i, W, l: Math.hypot(b[0] - a[0], b[1] - a[1]), o: i * 31, side: .4, at: p }); }
    for (const [i, W] of DOMINO.streets.entries()) { const l = Math.hypot(W[0][0] - W[1][0], W[0][1] - W[1][1]), n = l > 60 ? 2 : 1; for (let k = 0; k < n; k++) this.who.push({ id: 'd' + i + '_' + k, W: { p: W }, l, o: i * 47 + k * l, side: .8, zone: 'domino' }); }
    if (g.figs.citizen && g.figs.citizena) this.free = (g.wayfolk ||= Array.from({ length: HANDS }, (_, i) => new Citizen(g, LOOKS[i % LOOKS.length]))).slice(); for (const c of this.free) { c.away = true; c.fig.group.visible = false; }
    this.wagon = null;
  }
  /** a horse and its loaded cart, made when the first caravan comes in sight */
  haul() { if (this.wagon) return this.wagon; const root = new THREE.Group(), H = new Horse3D(3, { tack: false }), m = new THREE.Mesh(mergeGeometries([...cart().map(g => g.translate(0, 0, -3.1)), box(1.2, .6, 1.1, 0, 1.3, -3.5, '#7a5c40', 2, .1), box(.9, .5, .8, .1, 1.75, -3.4, '#8a7a5c', 2, -.2), box(1, .5, .9, 0, 1.25, -2.5, '#5c4a3c', 2)]), this.T.A.mat); m.layers.enable(1); root.add(m, H.root); this.T.A.landG.add(root); return this.wagon = { root, H, on: null }; }
  step(dt) {
    const T = this.T, A = T.A, P = T.g.player.pos; this.t += dt; const day = A.night < .55, here = A.zone.id; let asked = false;
    for (const w of this.who) {
      let c = this.on.get(w.id); const [k, dir] = swing(this.t, w.l, w.o), q = along(w.W, k, w.side * dir), d = Math.hypot(q.x - P.x, q.z - P.z), want = here === (w.zone || 'land') && (day || w.zone) && !T.battle && d < SEE + (c ? 15 : 0);
      if (!c && want && this.free.length && d > (T.zoneT < 2 ? 0 : 30)) { c = this.free.pop(); c.away = false; c.lost = false; c.fig.u.uDissolve.value = 0; c.do('stand'); c.pos.set(q.x, 0, q.z); c.yaw = q.yaw; c.wayT = 0; c.off = 0; this.on.set(w.id, c); asked = true; if (w.cart && !this.wagon?.on) this.haul().on = w.id; }
      if (!c) continue; if (!want) { this.drop(w.id); asked = true; continue; }
      // he stops for whoever stands before him; the time he lost is made up on the way
      const by = Math.hypot(c.pos.x - P.x, c.pos.z - P.z), x = c.pos.x, z = c.pos.z, a = 1 - Math.exp(-(by < 2.6 ? 6 : 2) * dt);
      if (by < 2.6) { c.vel.multiplyScalar(1 - a); c.yaw = turnTo(c.yaw, Math.atan2(P.x - x, P.z - z), 4 * dt); }
      else { const dx = q.x - x, dz = q.z - z, l = Math.hypot(dx, dz), v = Math.min(l > 1 ? 2.3 : PACE, l * 2); if (l > 12) c.pos.set(q.x, 0, q.z); else { c.vel.x += (dx / (l || 1) * v - c.vel.x) * a; c.vel.z += (dz / (l || 1) * v - c.vel.z) * a; } if (c.vel.lengthSq() > .1) c.yaw = turnTo(c.yaw, Math.atan2(c.vel.x, c.vel.z), 4 * dt); }
      c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt; c.pos.y = A.y(c.pos.x, c.pos.z);
      if (this.wagon?.on === w.id) { const G = this.wagon, f = c.yaw, X = c.pos.x - Math.sin(f) * 2.2 + Math.cos(f) * .9, Z = c.pos.z - Math.cos(f) * 2.2 - Math.sin(f) * .9, R = G.root, h = A.zone.height(X, Z); R.visible = true; R.position.set(X, h, Z); R.rotation.order = 'YXZ'; R.rotation.set(-Math.atan2(A.zone.height(X + Math.sin(f), Z + Math.cos(f)) - A.zone.height(X - Math.sin(f) * 3, Z - Math.cos(f) * 3), 4), f, 0); G.H.pose(dt, Math.hypot(c.vel.x, c.vel.z), 0); }
    }
    if (asked) T.spots_ = null;
  }
  drop(id) { const c = this.on.get(id); if (!c) return; this.on.delete(id); c.away = true; c.fig.group.visible = false; this.free.push(c); if (this.wagon?.on === id) { this.wagon.on = null; this.wagon.root.visible = false; } }
  render(dt) { for (const c of this.on.values()) c.render(dt); }
  /** for Land.spots(): his place is followed as he walks */
  add(add) { for (const [id, c] of this.on) add(c.pos, 'Conversar', () => this.talk(c, id), { r: 2.5 }); }
  talk(c, id) { const p = this.T.g.player.pos, L = landOf(p.x, p.z), w = this.who.find(q => q.id === id), done = cleared(); if (w.zone) return this.T.say('Morador', pick(DOWN[done.includes('pro-shinkai') ? 1 : 0]), 4.4); this.T.say(w.at ? 'Morador' : w.cart ? 'Mercador' : 'Viajante', w.at ? done.includes('norte') ? pick(['As quatro cores ainda se olham feio. Mas se olham.', 'Oren serve quem conhece. Agora ele conhece vocês.']) : pick(['Azul naquela rua, vermelho na outra. Eu ando no meio.', 'O bar? Tem um. Bata antes.']) : pick([...(TALK[L] || []), pick(ROADSIDE)]), 4.4); }
  dispose() { for (const id of [...this.on.keys()]) this.drop(id); this.wagon?.root.removeFromParent(); }
}
