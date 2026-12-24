// How the three grow in the open world: attributes bought with souls, a tree of nodes bought with points, weapons made better or made from nothing at the forge, relics that everybody feels.
// Nothing here reaches the other modes: the numbers go through BOON (combat/gear.js), which the task fills in while it runs and empties when it ends.
import { BOON, GEAR, ITEMS, loadout, equip } from '../gear.js'; import { load, save, TEAM } from './save.js';
export const ATTR = {
  power: { name: 'Strength', text: 'Every blow hits 4% harder and wears the guard down faster.' },
  vigor: { name: 'Vigor', text: '7% more health.' },
  agility: { name: 'Agility', text: 'Faster blows, faster feet, and dodges that cost less stamina.' },
  spirit: { name: 'Spirit', text: '6% more aura from every blow, and stronger shots.' },
};
export const level = id => 1 + Object.values(load().at[id]).reduce((a, b) => a + b, 0);
export const cost = id => Math.round(60 * 1.17 ** (level(id) - 1) / 5) * 5;
export function raise(id, k) { const S = load(), c = cost(id); if (S.souls < c) return false; S.souls -= c; S.at[id][k]++; save(); return true; }
/** the tree. need: nodes that come first. who: only his */
export const TREE = {
  art2: { name: 'Second Art', text: 'Opens a second place for a skill.', cost: 1 },
  art3: { name: 'Third Art', text: 'Opens the third place for a skill.', cost: 2, need: ['art2'] },
  might: { name: 'Heavy Hand', text: 'Blows hit 10% harder.', cost: 1 },
  breaker: { name: 'Guard Breaker', text: 'Blows wear the guard down 25% faster.', cost: 1, need: ['might'] },
  grit: { name: 'Thick Skin', text: '14% more health.', cost: 1 },
  stand: { name: 'Last Stand', text: 'Once between rests, a blow that would end him leaves him on his feet.', cost: 2, need: ['grit'] },
  bond: { name: 'Shoulder to Shoulder', text: 'While somebody else is played he hits 40% harder and takes a third less.', cost: 1 },
  entrance: { name: 'Entrance', text: 'Taking control of him in a fight throws back whoever is near.', cost: 1, need: ['bond'] },
  thunder: { name: 'Answering Thunder', text: 'A perfect parry brings lightning down on every enemy around him.', cost: 2, who: 'shinkai', need: ['might'] },
  rot: { name: 'What Is Left Behind', text: 'Whoever he brings down leaves a pool of acid behind.', cost: 2, who: 'thomas', need: ['might'] },
  tail: { name: 'Tailwind', text: 'Whoever he brings down gives him back aura and a little health.', cost: 2, who: 'mikhail', need: ['might'] },
};
export const knows = (id, k) => load().skills[id].includes(k);
export const tree = id => Object.keys(TREE).filter(k => !TREE[k].who || TREE[k].who === id);
/** '' when he can learn it, or why not */
export function closed(id, k) { const N = TREE[k], m = (N.need || []).find(q => !knows(id, q)); return knows(id, k) ? 'Learned' : m ? 'After ' + TREE[m].name : load().pts < N.cost ? 'Not enough points' : ''; }
export function learn(id, k) { if (closed(id, k)) return false; const S = load(); S.pts -= TREE[k].cost; S.skills[id].push(k); save(); return true; }
/** places for skills that are open */
export const arts = id => 1 + (knows(id, 'art2') ? 1 : 0) + (knows(id, 'art3') ? 1 : 0);

// ---- the forge ----
export const MATS = { steel: 'Old steel', bone: 'Grave bone', frost: 'Heart of ice', horn: 'Demon horn', amber: 'Golden amber' };
const STEPS = [{ steel: 3, souls: 100 }, { steel: 5, souls: 220 }, { steel: 7, bone: 3, souls: 420 }, { steel: 9, frost: 2, amber: 1, souls: 700 }, { steel: 12, horn: 3, amber: 2, souls: 1100 }];
export const MAKE = { geada: { frost: 5, steel: 6, souls: 400 }, chifre: { horn: 5, steel: 6, souls: 600 } };
export const plus = k => load().plus[k] || 0, step = k => STEPS[plus(k)];
export const afford = c => { const S = load(); return Object.entries(c).every(([k, n]) => (k === 'souls' ? S.souls : S.mats[k]) >= n); };
const pay = c => { const S = load(); for (const k in c) if (k === 'souls') S.souls -= c[k]; else S.mats[k] -= c[k]; };
export const price = c => Object.entries(c).map(([k, n]) => `${n} ${k === 'souls' ? 'souls' : MATS[k]} (${k === 'souls' ? load().souls : load().mats[k]})`).join(', ');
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
export const WARES = { 'Sorcerer\'s ward': 900, 'Charm of the hunt': 650 };
export function buyRelic(k) { const S = load(); if (S.relics.includes(k) || S.souls < WARES[k]) return false; S.souls -= WARES[k]; S.relics.push(k); save(); return true; }
export const seedPrice = () => [800, 1600][load().flags.seeds || 0];
export function buySeed() { const S = load(), c = seedPrice(); if (!c || S.souls < c) return false; S.souls -= c; S.flags.seeds = (S.flags.seeds || 0) + 1; S.flasks++; S.flask++; save(); return true; }
export const weaponName = k => ITEMS[k].name + (plus(k) ? ' +' + plus(k) : '');

// ---- what the rest of the game feels of it ----
function attr(id, A) {
  const S = load(), L = S.at[id]; if (!L) return A; const has = k => S.skills[id].includes(k), n = 1 + .08 * (S.plus[loadout(id)?.weapon] || 0);
  return { ...A, power: A.power * (1 + .04 * L.power + (has('might') ? .10 : 0)) * n, post: A.post * (1 + .03 * L.power) * (has('breaker') ? 1.25 : 1), vigor: A.vigor * (1 + .07 * L.vigor + .06 * S.relics.length + (has('grit') ? .14 : 0)), aura: A.aura * (1 + .06 * L.spirit), ranged: A.ranged * (1 + .04 * L.spirit) * n, speed: A.speed * Math.min(1.18, 1 + .012 * L.agility), run: A.run * Math.min(1.2, 1 + .012 * L.agility), dodge: A.dodge * Math.max(.6, 1 - .025 * L.agility) };
}
const has = k => load().items.includes(k);
/** a hero starts with one skill; the other places are opened in the tree */
/** the tools each one walks into the open world with */
const TOOLS = { shinkai: ['rifle', null, null], thomas: ['teia', 'sal', null], mikhail: ['rifle', 'hook', 'picareta'] };
export function lend() { const S = load(); for (const id of TEAM) S.gear[id] ||= { skills: [GEAR[id].start.skills[0], null, null], ult: GEAR[id].start.ult, weapon: GEAR[id].start.weapon, acc: [...TOOLS[id]] };
  if (!S.flags.tools) { S.flags.tools = 1; for (const id of TEAM) { const acc = S.gear[id].acc ||= []; for (const k of TOOLS[id]) if (k && !acc.includes(k)) { const i = [0, 1, 2].find(i => !acc[i]); if (i !== undefined) acc[i] = k; } } save(); } /* an older save gets them in its empty places */ Object.assign(BOON, { forge: plus, open: arts, attr, has, gear: S.gear, save }); }
export function take() { Object.assign(BOON, { attr: null, has: null, gear: null, save: null, forge: null, open: null }); }
