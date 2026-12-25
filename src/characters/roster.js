// The cast is data: fighters/roster.json lists ids, fighters/<id>/ holds fighter.json, model.glb, folds.webp, splash.webp (the cut-out art) and face.webp (its close-up).
import { HEROES, MOVES, attrOf } from '../combat/tuning.js'; import { BOSSES } from '../combat/bosses.js'; import { PAL } from '../vfx/vfx.js'; import { loadFighter, Fighter } from './fighter.js'; import { ITEMS, loadout } from '../combat/gear.js'; import { shade } from '../combat/haunt.js';
/** the cast's sheets travel inside the page: seventy small downloads before the title screen were seventy waits */
const SHEETS = import.meta.glob('../../fighters/{roster.json,*/fighter.json}', { eager: true, import: 'default' }), json = u => { const o = SHEETS['../../' + u]; if (!o) throw new Error(`${u}: missing`); return structuredClone(o); };
/** fixed battles borrow the model and art of a fighter */
export const body = id => BOSSES[id]?.fig || id;
/** art: a folder with pictures of its own, for a battle that must not show whose model it borrows */
export const art = id => `fighters/${BOSSES[id]?.art || body(id)}/splash.webp`;
export const face = id => `fighters/${BOSSES[id]?.art || body(id)}/face.webp`;
/** the close-up the fight HUD wears: the three heroes have one of their own (icon.webp) */
// the form each of them has a second portrait for
const FORM_ICON = { shinkai: 'dourada', mikhail: 'prateada' };
export const portrait = (id, form) => ['shinkai', 'thomas', 'mikhail'].includes(id) ? `fighters/${id}/icon${form && FORM_ICON[id] === form ? '-form' : ''}.webp` : face(id);
/** where the eyes are in each splash art, as fractions of it: crops keep them in frame */
export const FOCUS = {};
/** put a splash art in an <img>, telling the stylesheet where its eyes are */
export const splash = (img, id) => { const [x, y] = FOCUS[body(id)] || [.5, .3]; img.src = art(id); img.style.setProperty('--fx', x * 100 + '%'); img.style.setProperty('--fy', y * 100 + '%'); };
export async function loadRoster() {
  const R = json('fighters/roster.json'); const guests = R.guests || [], ids = [...R.heroes, ...guests]; const all = ids.map(id => json(`fighters/${id}/fighter.json`));
  R.bosses.map(id => json(`fighters/${id}/fighter.json`)).forEach((o, i) => { BOSSES[R.bosses[i]].name = o.name; FOCUS[R.bosses[i]] = o.focus; }); for (const k in BOSSES) if (BOSSES[k].focus) FOCUS[k] = BOSSES[k].focus; for (const k in BOSSES) if (BOSSES[BOSSES[k].fig] && !BOSSES[k].name) BOSSES[k].name ||= BOSSES[BOSSES[k].fig].name; ids.forEach((id, i) => { const { palette, tune, ...o } = all[i]; if (!MOVES[o.moves]) throw new Error(`${id}: unknown moves "${o.moves}"`); HEROES[id] = { ...MOVES[o.moves], ...o, ...tune, tune, points: o.attr, attr: attrOf(o.attr), ...(guests.includes(id) && { guest: 1 }) }; PAL[id] = { ...palette, hero: 1 }; /* hero: their strokes are kept to one a blow (vfx.js, TRACE) */ FOCUS[id] = o.focus; }); return R;
}
const live = new Map();
/** One instance per fighter, built the first time someone picks it, always wearing its current set. */
export async function fighter(id) { if (BOSSES[body(id)]?.figure) return BOSSES[body(id)].figure(); /* a body of its own, not the forge's */ if (BOSSES[id]?.shade) { const D = await loadFighter(body(id)); if (!live.has(id)) { const f = shade(new Fighter(D)); f.group.visible = false; live.set(id, f); } return live.get(id); } id = body(id); const D = await loadFighter(id); if (!live.has(id)) { const f = new Fighter(D); f.group.visible = false; live.set(id, f); } await dress(live.get(id), id); return live.get(id); }
/** put the chosen weapon in his hand; the rifle, or else the first tool he carries, is the second set */
export function dress(f, id, L = loadout(id)) { if (BOSSES[id]?.prop) f.arm(BOSSES[id].prop); if (L) f.arm(ITEMS[L.weapon].prop, ITEMS[L.acc.includes('rifle') ? 'rifle' : L.acc.find(k => k && ITEMS[k].prop)]?.prop); f.boots(L?.acc.includes('botas')); f.spool(L?.acc.includes('carretel')); f.strap(L?.acc.includes('escudo') ? ITEMS.escudo.worn : null); return L && f.outfit(ITEMS[L.outfit].wear); }
