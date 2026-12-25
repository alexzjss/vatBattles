// How the three grow in the open world: attributes bought with souls, a tree of nodes bought with points, weapons made better or made from nothing at the forge, relics that everybody feels.
// Nothing here reaches the other modes: the numbers go through BOON (combat/gear.js), which the task fills in while it runs and empties when it ends.
import { BOON, GEAR, ITEMS, loadout, equip } from '../gear.js'; import { load, save, TEAM } from './save.js'; import { RELICS } from './relics.js';
export const ATTR = {
  power: { name: 'Força', text: 'Cada golpe fica 4% mais forte e gasta a guarda mais depressa.' },
  vigor: { name: 'Vigor', text: '7% mais vida.' },
  agility: { name: 'Agilidade', text: 'Golpes e passos mais rápidos, e esquivas que gastam menos fôlego.' },
  spirit: { name: 'Espírito', text: '6% mais aura a cada golpe, e tiros mais fortes.' },
};
/* a guest (the tutorial's Kaizer) has no record in the open world: he reads as level 1 with nothing learned */
export const level = id => 1 + Object.values(load().at[id] || {}).reduce((a, b) => a + b, 0);
export const cost = id => Math.round(60 * 1.17 ** (level(id) - 1) / 5) * 5;
export function raise(id, k) { const S = load(), c = cost(id); if (S.souls < c) return false; S.souls -= c; S.at[id][k]++; save(); return true; }
/** the tree. need: nodes that come first. who: only his */
export const TREE = {
  art2: { name: 'Segunda Arte', text: 'Abre um segundo espaço de habilidade.', cost: 1 },
  art3: { name: 'Terceira Arte', text: 'Abre o terceiro espaço de habilidade.', cost: 2, need: ['art2'] },
  might: { name: 'Mão Pesada', text: 'Golpes 10% mais fortes.', cost: 1 },
  breaker: { name: 'Quebra-Guarda', text: 'Golpes gastam a guarda 25% mais depressa.', cost: 1, need: ['might'] },
  grit: { name: 'Couro Grosso', text: '14% mais vida.', cost: 1 },
  stand: { name: 'Último Fôlego', text: 'Uma vez entre descansos, um golpe que o derrubaria o deixa de pé.', cost: 2, need: ['grit'] },
  bond: { name: 'Ombro a Ombro', text: 'Enquanto você joga com outro, ele bate 40% mais forte e sofre um terço a menos de dano.', cost: 1 },
  entrance: { name: 'Entrada Triunfal', text: 'Assumir o controle dele numa luta arremessa quem estiver por perto.', cost: 1, need: ['bond'] },
  thunder: { name: 'Trovão em Resposta', text: 'Uma aparada perfeita faz cair raios em todos os inimigos ao redor.', cost: 2, who: 'shinkai', need: ['might'] },
  rot: { name: 'O Que Fica Para Trás', text: 'Quem ele derruba deixa uma poça de ácido.', cost: 2, who: 'thomas', need: ['might'] },
  tail: { name: 'Vento a Favor', text: 'Quem ele derruba devolve aura e um pouco de vida.', cost: 2, who: 'mikhail', need: ['might'] },
};
export const knows = (id, k) => !!load().skills[id]?.includes(k);
export const tree = id => Object.keys(TREE).filter(k => !TREE[k].who || TREE[k].who === id);
/** '' when he can learn it, or why not */
export function closed(id, k) { const N = TREE[k], m = (N.need || []).find(q => !knows(id, q)); return knows(id, k) ? 'Aprendido' : m ? 'Depois de ' + TREE[m].name : load().pts < N.cost ? 'Pontos insuficientes' : ''; }
export function learn(id, k) { if (closed(id, k)) return false; const S = load(); S.pts -= TREE[k].cost; S.skills[id].push(k); save(); return true; }
/** places for skills that are open */
export const arts = id => 1 + (knows(id, 'art2') ? 1 : 0) + (knows(id, 'art3') ? 1 : 0);

// ---- the forge ----
export const MATS = { steel: 'Aço velho', bone: 'Osso de cova', frost: 'Coração de gelo', horn: 'Chifre de demônio', amber: 'Âmbar dourado' };
const STEPS = [{ steel: 3, souls: 100 }, { steel: 5, souls: 220 }, { steel: 7, bone: 3, souls: 420 }, { steel: 9, frost: 2, amber: 1, souls: 700 }, { steel: 12, horn: 3, amber: 2, souls: 1100 }];
export const MAKE = { geada: { frost: 5, steel: 6, souls: 400 }, chifre: { horn: 5, steel: 6, souls: 600 } };
export const plus = k => load().plus[k] || 0, step = k => STEPS[plus(k)], stepAt = i => STEPS[i], TOP = STEPS.length;
export const afford = c => { const S = load(); return Object.entries(c).every(([k, n]) => (k === 'souls' ? S.souls : S.mats[k]) >= n); };
export const pay = c => { const S = load(); for (const k in c) if (k === 'souls') S.souls -= c[k]; else S.mats[k] -= c[k]; };
export const price = c => Object.entries(c).map(([k, n]) => `${n} ${k === 'souls' ? 'almas' : MATS[k]} (${k === 'souls' ? load().souls : load().mats[k]})`).join(', ');
export function temper(k) { const c = step(k); if (!c || !afford(c)) return false; pay(c); load().plus[k] = plus(k) + 1; save(); return true; }
export function make(k) { if (load().items.includes(k) || !afford(MAKE[k])) return false; pay(MAKE[k]); load().items.push(k); save(); return true; }
// ---- the keeper of the tower: he buys and sells ----
export const PRICE = { steel: 60, bone: 80, frost: 150, horn: 190, amber: 340 };
export const worth = k => Math.round(PRICE[k] / 3);
export function buyMat(k) { const S = load(); if (S.souls < PRICE[k]) return false; S.souls -= PRICE[k]; S.mats[k]++; save(); return true; }
export function sellMat(k) { const S = load(); if (!S.mats[k]) return false; S.mats[k]--; S.souls += worth(k); save(); return true; }
/** weapons he will sell ready made, and take back */
export const STOCK = { geada: 1600, chifre: 2100 };
export function buyWeapon(k) { const S = load(); if (S.items.includes(k) || S.souls < STOCK[k]) return false; S.souls -= STOCK[k]; S.items.push(k); save(); return true; }
export function sellWeapon(k) { const S = load(); if (!S.items.includes(k)) return false; for (const id of TEAM) if (loadout(id).weapon === k) equip(id, 'weapon', 0, GEAR[id].start.weapon); S.items.splice(S.items.indexOf(k), 1); S.souls += Math.round(STOCK[k] / 3); save(); return true; }
export const WARES = { 'Amuleto do feiticeiro': 900, 'Talismã da caça': 650 };
export function buyRelic(k) { const S = load(); if (S.relics.includes(k) || S.souls < WARES[k]) return false; S.souls -= WARES[k]; S.relics.push(k); save(); return true; }
export const seedPrice = () => [800, 1600][load().flags.seeds || 0];
export function buySeed() { const S = load(), c = seedPrice(); if (!c || S.souls < c) return false; S.souls -= c; S.flags.seeds = (S.flags.seeds || 0) + 1; S.flasks++; S.flask++; save(); return true; }
export const weaponName = k => ITEMS[k].name + (plus(k) ? ' +' + plus(k) : '');

// ---- what the rest of the game feels of it ----
function attr(id, A) {
  const S = load(), L = S.at[id]; if (!L) return A; const has = k => S.skills[id].includes(k), n = 1 + .08 * (S.plus[loadout(id)?.weapon] || 0);
  return { ...A, power: A.power * (1 + .04 * L.power + (has('might') ? .10 : 0)) * n, post: A.post * (1 + .03 * L.power) * (has('breaker') ? 1.25 : 1), vigor: A.vigor * (1 + .07 * L.vigor + (has('grit') ? .14 : 0)), aura: A.aura * (1 + .06 * L.spirit), ranged: A.ranged * (1 + .04 * L.spirit) * n, speed: A.speed * Math.min(1.18, 1 + .012 * L.agility), run: A.run * Math.min(1.2, 1 + .012 * L.agility), dodge: A.dodge * Math.max(.6, 1 - .025 * L.agility), reload: A.reload * (carries('cravelha') ? .8 : 1) };
}
const has = k => load().items.includes(k);
export const carries = k => load().relics.includes(RELICS[k][0]);
/** a hero starts with one skill; the other places are opened in the tree */
/** the tools each one walks into the open world with */
const TOOLS = { shinkai: ['rifle', 'pistola', null], thomas: ['escopeta', 'teia', 'sal'], mikhail: ['rifle', 'hook', 'picareta'] };
export function lend() { const S = load(); if (S.flags.x_m_prizec && !S.items.includes('carretel')) { S.items.push('carretel'); save(); } /* a well already emptied before the boots lay there */ if (S.flags.x_p_prizec && !S.items.includes('botas')) { S.items.push('botas'); save(); } for (const id of TEAM) S.gear[id] ||= { skills: [GEAR[id].start.skills[0], null, null], ult: GEAR[id].start.ult, weapon: GEAR[id].start.weapon, acc: [...TOOLS[id]] };
  if (!S.flags.tools) { S.flags.tools = 1; for (const id of TEAM) { const acc = S.gear[id].acc ||= []; for (const k of TOOLS[id]) if (k && !acc.includes(k)) { const i = [0, 1, 2].find(i => !acc[i]); if (i !== undefined) acc[i] = k; } } save(); } /* an older save gets them in its empty places */ Object.assign(BOON, { relic: carries, forge: plus, open: arts, attr, has, gear: S.gear, save }); }
export function take() { Object.assign(BOON, { relic: null, attr: null, has: null, gear: null, save: null, forge: null, open: null }); }
