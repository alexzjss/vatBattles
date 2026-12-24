// What has been won, kept between visits by chapter id (story/chapters.js has the list). Every playable chapter is open.
import { CAPITULOS } from './story/chapters.js';
export { CAPITULOS };
const KEY = 'vat-campaign', HUNTS = ['hudson', 'mine', 'swamp', 'piasa', 'snow', 'storm'];
/** 'hunts' is the single chapter of old saves: it stands for the six cases */
export const cleared = () => { try { const won = JSON.parse(localStorage.getItem(KEY)) || []; return won.includes('hunts') ? [...new Set([...won, ...HUNTS])] : won; } catch { return []; } };
export const clear = id => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...cleared(), id])])); } catch { } };
/** every chapter that has an opponent is won: what keeps the secret one of the Duel hidden */
export const beaten = () => { const won = cleared(); return won.includes('shadow') /* the story was seen to its end */ || CAPITULOS.every(c => !c.foe || won.includes(c.id)); };
export const playable = c => !!(c?.foe || c?.abre);
/** the nearest playable chapter before (-1) or after (1) this one; -1 if there is none */
export const near = (i, d) => { do i += d; while (CAPITULOS[i] && !playable(CAPITULOS[i])); return CAPITULOS[i] ? i : -1; };
