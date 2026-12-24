// How a stage looks, by its hour and weather. Each arena already lights itself; this is what is laid over its scenery only,
// under one rule: the backdrop never competes with the blows and the powers. Fighters and energy are not touched by it.
import { TUNE } from '../combat/tuning.js';
const L = TUNE.look;
export const MOODS = {
  /** any stage without a mood of its own: its colours, a step quieter than the fight */
  padrao: { sat: .88, expo: .91, tint: [.98, .99, 1.02], bloom: .65, gloss: L.gloss, rim: L.rim, line: L.line, glow: L.glow },
  /** overcast ruin: drained and dim, no shine on anything */
  sombrio: { sat: .52, expo: .70, tint: [.94, .95, 1.03], bloom: .30, gloss: .35, rim: .8, line: 1.25, glow: .95, dust: '#6c6766' },
};
/** arena id -> mood */
const OF = { courtyard: 'sombrio' };
export const moodOf = id => MOODS[OF[id] || 'padrao'];
