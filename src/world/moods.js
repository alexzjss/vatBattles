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
// Ato I, 1.2 e 1.3 (world/norte-sol/): hora e clima de cada cenário
Object.assign(MOODS, {
  /** fim de tarde encoberto nas ruas da cidade-fortaleza */
  tardeNorte: { sat: .74, expo: .86, tint: [1.02, .98, .97], bloom: .5, gloss: .7, rim: .9, line: 1.05, glow: 1, dust: '#8a7c6e' },
  /** noite de porão, só velas */
  velas: { sat: .80, expo: .98, tint: [1.05, .97, .90], bloom: .55, gloss: .6, rim: .95, line: 1.05, glow: 1 },
  /** galpão fechado sob lâmpadas */
  galpao: { sat: .72, expo: .84, tint: [1.0, .98, .97], bloom: .45, gloss: .6, rim: .95, line: 1.1, glow: 1 },
  /** dia frio de montanha: claro, mas contido para a neve não estourar */
  diaDeNeve: { sat: .72, expo: .80, tint: [.95, .98, 1.05], bloom: .35, gloss: .6, rim: .85, line: 1.15, glow: 1, dust: '#e4ecf6' },
  /** salão de pedra com luz branca de inverno */
  salaoFrio: { sat: .72, expo: .84, tint: [.97, .99, 1.04], bloom: .45, gloss: .7, rim: .95, line: 1.05, glow: 1 },
  /** a câmara verde e dourada, luz do alto */
  jade: { sat: .78, expo: .82, tint: [1.0, 1.0, .95], bloom: .45, gloss: .8, rim: .95, line: 1.05, glow: 1 },
  /** nevasca: quase sem cor */
  nevasca: { sat: .55, expo: .76, tint: [.94, .97, 1.06], bloom: .3, gloss: .4, rim: .8, line: 1.25, glow: .95, dust: '#e4ecf6' },
});
Object.assign(OF, { cidadeNorte: 'tardeNorte', barVelas: 'velas', academia: 'galpao', temploAr: 'diaDeNeve', temploTrono: 'salaoFrio', camaraJade: 'jade', campoNeve: 'nevasca' });
