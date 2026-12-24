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
// Ato I, 1.4 e 1.5 (world/ato1b): a hora e o clima de cada cenário
const P = MOODS.padrao;
Object.assign(MOODS, {
  alvorada: { ...P, sat: .74, expo: .84, tint: [.99, .99, 1.02], bloom: .40, gloss: .5 },
  ocaso: { ...P, sat: .74, expo: .90, tint: [1.02, .97, .99], bloom: .40, gloss: .45 },
  luar: { ...P, sat: .62, expo: .84, tint: [.93, .97, 1.06], bloom: .42, gloss: .4, line: 1.15, dust: '#5e5c5e' },
  brasa: { ...P, sat: .80, expo: .94, tint: [1.03, .98, .95], bloom: .45 },
  nevada: { ...P, sat: .62, expo: .80, tint: [.95, .98, 1.05], bloom: .30, gloss: .4, dust: '#b4bccc' },
  alvura: { ...P, sat: .60, expo: .74, tint: [.96, .98, 1.04], bloom: .25, gloss: .4, dust: '#c2cada' },
});
Object.assign(OF, { valeAmanhecer: 'alvorada', pentagrama: 'ocaso', cemiterioFalso: 'luar', ferraria: 'brasa', forjaYae: 'brasa', bibliotecaYae: 'brasa', distritoPecado: 'nevada', mansaoYae: 'alvura' });
