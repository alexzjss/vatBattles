// Which skill sits on which button. The choice is made on the equipment screen (ui/equip.js) and read by Player (skills.js).
//   A slot is a button, 'light', or a button with the stick pulled back, 'light_back'. A choice is { skill: slot, other: null }; null = left out.
import { SKILLS } from './skillset.js';
export const SLOTS_OF = ['light', 'heavy', 'grab', 'skill'].flatMap(k => [k, k + '_back']).concat('dodge', 'parry');
export const split = slot => { const [key, back] = slot.split('_'); return { key, back: !!back }; };
export const home = id => SKILLS[id].key + (SKILLS[id].back ? '_back' : '');
/** steps only live on the dodge, and the parry only takes what works together with a parry */
export function fits(id, slot) { const S = SKILLS[id]; if (S.dist) return slot === 'dodge'; if (slot === 'dodge') return false; return slot === 'parry' ? !!S.guard : S.guard !== 'only'; }
/** two skills may share a button when one of them only exists inside a form */
const clash = (a, b) => !!SKILLS[a].form === !!SKILLS[b].form;
/** the full map for a hero, with anything unknown, misplaced or doubled put right */
export function loadout(H, saved = {}) {
  const out = {}, own = H.skills || [], taken = (id, slot) => Object.keys(out).some(k => out[k] === slot && clash(k, id)), put = (id, s) => { out[id] = s && !taken(id, s) ? s : null; };
  for (const id of own) if (id in saved) put(id, saved[id] && SLOTS_OF.includes(saved[id]) && fits(id, saved[id]) ? saved[id] : saved[id] === null ? null : home(id));
  for (const id of own) if (!(id in saved)) put(id, home(id)); return out;
}
/** who holds a slot, seen from the skill that wants it */
export const holder = (map, id, slot) => Object.keys(map).find(k => k !== id && map[k] === slot && clash(k, id));
/** puts a skill on a slot (null = off). Whoever was there takes the old place, or goes off when it cannot live there. */
export function equip(map, id, slot) { const was = map[id], o = slot && holder(map, id, slot), out = { ...map, [id]: slot }; if (o) out[o] = was && fits(o, was) ? was : null; return out; }
