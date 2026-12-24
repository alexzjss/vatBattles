// A weapon as the menus draw it: its trait and five bars. against: the weapon it is weighed against, what would be gained in green and lost in red.
import { ITEMS } from '../combat/gear.js'; import { STATS, TRAITS, weaponStats } from '../combat/weapons.js';
/** forge, was: forge levels of the weapon shown and of the one it is weighed against (open world) */
export function weaponCard(id, key, { against = null, forge = 0, was = forge, trait = true } = {}) {
  const W = ITEMS[key]; if (W?.kind !== 'weapon') return '';
  const now = weaponStats(id, W, forge), old = against && (against !== key || was !== forge) ? weaponStats(id, ITEMS[against], was) : null, T = TRAITS[key];
  const rows = Object.entries(STATS).map(([k, [name]]) => {
    const v = now[k], o = old ? old[k] : v, d = v - o;
    return `<div class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}"><span>${name}</span><i style="--v:${Math.min(v, o)}%;--w:${Math.max(v, o)}%"></i><b>${v}</b><em>${d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''}</em></div>`;
  }).join('');
  return `<div class="wst">${rows}${old && against !== key ? `<small>Compared with ${ITEMS[against].name}</small>` : ''}${trait && T ? `<p class="trait"><strong>${T.name}.</strong> ${T.text}</p>` : ''}</div>`;
}
