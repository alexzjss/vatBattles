// The cast is data: fighters/roster.json lists ids, fighters/<id>/ holds fighter.json, model.glb, folds.webp and portrait.webp.
import { HEROES, MOVES } from '../combat/tuning.js'; import { BOSSES } from '../combat/bosses.js'; import { PAL } from '../vfx/vfx.js'; import { loadFighter, Fighter } from './fighter.js'; import { ITEMS, loadout } from '../combat/gear.js';
const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); };
/** fixed battles borrow the model and portrait of a fighter */
export const body = id => BOSSES[id]?.fig || id, art = id => `fighters/${body(id)}/portrait.webp`;
export async function loadRoster() {
  const R = await json('fighters/roster.json'); const all = await Promise.all(R.heroes.map(id => json(`fighters/${id}/fighter.json`)));
  (await Promise.all(R.bosses.map(id => json(`fighters/${id}/fighter.json`)))).forEach((o, i) => { BOSSES[R.bosses[i]].name = o.name; }); for (const k in BOSSES) if (BOSSES[BOSSES[k].fig]) BOSSES[k].name = BOSSES[BOSSES[k].fig].name; R.heroes.forEach((id, i) => { const { palette, tune, ...o } = all[i]; if (!MOVES[o.moves]) throw new Error(`${id}: unknown moves "${o.moves}"`); HEROES[id] = { ...MOVES[o.moves], ...o, ...tune }; PAL[id] = palette; }); return R;
}
const live = new Map();
/** One instance per fighter, built the first time someone picks it. */
export async function fighter(id) { id = body(id); const D = await loadFighter(id); if (!live.has(id)) { const f = new Fighter(D); f.group.visible = false; live.set(id, f); dress(f, id); } return live.get(id); }
/** put the chosen weapon in his hand and the first accessory with a body on his back */
export function dress(f, id) { const L = loadout(id); if (L) f.arm(ITEMS[L.weapon].prop, ITEMS[L.acc.find(k => k && ITEMS[k].prop)]?.prop); }
