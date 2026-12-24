// The creatures of Prologue A, ready to be named in bosses.js (by the battle that comes later: nothing here is registered).
import { loadFighter, Fighter } from '../fighter.js';
import { NightWolf, VoidWolf } from './wolves.js'; import { MushroomGolem } from './golem.js'; import { Hatchling } from './hatchling.js';
export { NightWolf, VoidWolf, MushroomGolem, Hatchling };
/** bodies built in code: use as `figure` in the entry of a boss, with `own: BODY` and stills() from combat/hunts/kit.js */
export const PROLOGUE_BODIES = { nswolf: () => new NightWolf(), voidwolf: () => new VoidWolf(), golem: () => new MushroomGolem(), hatchling: () => new Hatchling() };
/** bodies on the fighters' skeleton (forge/prologue.mjs): fighters/<id>/model.glb */
export const PROLOGUE_FIGHTERS = ['nightslasher', 'nsblade', 'redfury'];
export async function prologueFigure(id) { if (PROLOGUE_BODIES[id]) return PROLOGUE_BODIES[id](); return new Fighter(await loadFighter(id)); }
