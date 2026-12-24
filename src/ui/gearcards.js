// What the two equipment screens (before a fight, ui/equip.js; at the camp, ui/wild.js) show of a slot and of an item.
// Each kind has its own colour and shape, so that nothing has to be read to be told apart. Styles: gear.css.
import './gear.css';
import { ITEMS, choices } from '../combat/gear.js'; import { HEROES, MOVES } from '../combat/tuning.js'; import { icon } from './icons.js';
export const KIND = { weapon: 'Weapon', outfit: 'Outfit', skills: 'Skill', ult: 'Ultimate', acc: 'Tool' };
/** the picture of an outfit (tools/outfit-art.mjs) */
export const outfitArt = (id, k) => `fighters/${id}/gear/${k}.webp`;
const art = (id, kind, k) => `<u class="art">${kind === 'outfit' && k ? `<img src="${outfitArt(id, k)}" alt="">` : icon(ITEMS[k]?.icon)}</u>`;
/** inside a slot's button: what is worn there. keys: the buttons that use it */
export const slotCard = (id, kind, k, { label, name = ITEMS[k]?.name || 'Empty', keys = '' }) => `${art(id, kind, k)}<span><small>${label}</small>${name}</span><em>${keys}</em>`;
/** inside the button of something that may be chosen. note: where it already is */
export const optionCard = (id, kind, k, note = '', name = ITEMS[k]?.name || 'Empty') => `${art(id, kind, k)}<span>${name}<small>${note}</small></span>`;
/** a weapon measured against the others this hero may carry */
function bars(id, k) {
  const of = w => { const W = ITEMS[w], F = { ...MOVES[W.moves], ...HEROES[id].tune, ...W.tune }; return { Speed: F.rate, Power: F.light.reduce((a, b) => a + b, 0) / F.light.length, Reach: F.range }; };
  const all = choices(id, 'weapon').map(of), me = of(k);
  return `<div class="bars">${Object.entries(me).map(([n, v]) => { const L = all.map(q => q[n]), lo = Math.min(...L), hi = Math.max(...L); return `<span>${n}<i style="--v:${hi > lo ? .25 + .75 * (v - lo) / (hi - lo) : 1}"></i></span>`; }).join('')}</div>`;
}
/** everything about one item */
export function detail(id, kind, k, name = ITEMS[k]?.name) {
  const I = ITEMS[k]; if (!I) return `<h3>Empty</h3><p>Nothing here.</p>`;
  return `<h3>${name}</h3><p>${I.text || I.desc || ''}</p>${kind === 'weapon' ? bars(id, k) : ''}${I.cost ? `<b>${I.cost} aura</b>` : I.cool && kind === 'acc' ? `<b>${I.cool} s between uses</b>` : ''}`;
}
