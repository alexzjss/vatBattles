// The creatures of Act I. Nothing here is registered in the game: see docs/ATO1_CRIATURAS.md
import { Fubuki, ValleyWolf } from './wolves.js'; import { SnowElemental } from './snow.js'; import { FlameHorse } from './horse.js';
export * from './wolves.js'; export * from './snow.js'; export * from './horse.js';
export const ATO1_BODIES = { fubuki: o => new Fubuki(o), wolf: o => new ValleyWolf(o), snow: o => new SnowElemental(o), horse: o => new FlameHorse(o) };
