// What the equipment screen (ui/equip.js) shows of a slot and of an item.
// Each kind has its own colour and shape, so that nothing has to be read to be told apart. Styles: gear.css.
import './gear.css';
import { ITEMS } from '../combat/gear.js'; import { icon } from './icons.js'; import { weaponCard } from './stats.js';
/** the picture of an outfit (tools/outfit-art.mjs) */
const outfitArt = (id, k) => `fighters/${id}/gear/${k}.webp`;
const art = (id, kind, k) => `<u class="art">${kind === 'outfit' && k ? `<img src="${outfitArt(id, k)}" alt="">` : icon(ITEMS[k]?.icon)}</u>`;
/** inside a slot's button: what is worn there. keys: the buttons that use it */
export const slotCard = (id, kind, k, { label, name = ITEMS[k]?.name || 'Empty', keys = '' }) => `${art(id, kind, k)}<span><small>${label}</small>${name}</span><em>${keys}</em>`;
/** inside the button of something that may be chosen. note: where it already is */
export const optionCard = (id, kind, k, note = '', name = ITEMS[k]?.name || 'Empty') => `${art(id, kind, k)}<span>${name}<small>${note}</small></span>`;
/** everything about one item; a weapon with its five attributes, weighed against the one in hand (stats.js) */
export function detail(id, kind, k, { name = ITEMS[k]?.name, against = null, forge = 0, was = forge } = {}) {
  const I = ITEMS[k]; if (!I) return `<h3>Empty</h3><p>Nothing here.</p>`;
  return `<h3>${name}</h3>${kind === 'weapon' ? weaponCard(id, k, { against, forge, was }) : ''}<p>${I.text || I.desc || ''}</p>${I.cost ? `<b>${I.cost} aura</b>` : I.cool && kind === 'acc' ? `<b>${I.cool} s between shots</b>` : ''}`;
}
