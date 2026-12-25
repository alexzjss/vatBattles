// The cast of Prologues B and C, ready to be named by the battles and scenes that come later: nothing here is registered in the game.
//   figure(id)          a fighter or a creature by id (both answer to the same names: group, rig, u, update)
//   PROLOGO_BC_BODIES   bodies built in code: `figure` of a boss entry, with `own: BODY` and stills() from combat/hunts/kit.js
//   PROLOGO_BC_FIGHTERS bodies from the forge: fighters/<id>/model.glb
import { loadFighter, Fighter } from '../fighter.js';
import { StreetBeast } from './street.js'; import { HattedThing } from './hatted.js'; import { Raven } from './raven.js'; import { GoldHatchling } from './hatchling.js'; import { Unseen, ClawMarks } from './unseen.js'; import { EmberWolf } from './emberwolf.js';
export { StreetBeast, HattedThing, Raven, GoldHatchling, Unseen, ClawMarks, EmberWolf };
export const PROLOGO_BC_BODIES = { streetbeast: () => new StreetBeast(), hatted: () => new HattedThing(), raven: () => new Raven(), goldhatchling: () => new GoldHatchling(), unseen: () => new Unseen(), emberwolf: () => new EmberWolf() };
export const PROLOGO_BC_FIGHTERS = ['andromeda', 'kenny', 'snape', 'manto', 'newt', 'vapor'];
/** today's models, smaller, for the prologues (a separate Fighter: the grown one is not touched; the cloth is measured at this size). The boy Azrael is the youngest. */
export const YOUNGER = { mikhailJovem: ['mikhail', .88], henry: ['thomas', .88], azraelGaroto: ['azrael', .80] };
export async function younger(id) { const [who, k] = YOUNGER[id], D = await loadFighter(who); return new Fighter({ ...D, x: { ...D.x, scale: D.x.scale * k } }); }
export async function figure(id) { if (PROLOGO_BC_BODIES[id]) return PROLOGO_BC_BODIES[id](); if (YOUNGER[id]) return younger(id); return new Fighter(await loadFighter(id)); }
