// What has been won, kept between visits by chapter id (story/chapters.js has the list). Every playable chapter is open.
import { CAPITULOS } from './story/chapters.js';
export { CAPITULOS };
const KEY = 'vat-campaign', HUNTS = ['hudson', 'mine', 'swamp', 'piasa', 'snow', 'storm'];
/** 'hunts' is the single chapter of old saves: it stands for the six cases */
export const cleared = () => { try { const won = JSON.parse(localStorage.getItem(KEY)) || []; return won.includes('hunts') ? [...new Set([...won, ...HUNTS])] : won; } catch { return []; } };
export const clear = id => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...cleared(), id])])); } catch { } };
/** every chapter that has an opponent is won: what keeps the secret one of the Duel hidden */
export const beaten = () => { const won = cleared(); return won.includes('shadow') /* the story was seen to its end */ || CAPITULOS.every(c => !c.foe || c.tutorial || won.includes(c.id)); };
/** the rank of a battle won, the best one kept: its place in RANKS */
export const RANKS = [['C', 'Sobrevivente'], ['B', 'Duelista'], ['A', 'Mestre'], ['S', 'Atemporal']];
export const ranks = () => { try { return JSON.parse(localStorage.getItem('vat-ranks')) || {}; } catch { return {}; } };
export const rate = (id, r) => { try { const all = ranks(); if (!(all[id] >= r)) localStorage.setItem('vat-ranks', JSON.stringify({ ...all, [id]: r })); } catch { } };
export const playable = c => !!(c?.foe || c?.abre);
/** the nearest playable chapter before (-1) or after (1) this one; -1 if there is none */
export const near = (i, d) => { do i += d; while (CAPITULOS[i] && !playable(CAPITULOS[i])); return CAPITULOS[i] ? i : -1; };
/** the chapter that comes next in the story, among those that can be played: the open world marks it on the map */
/** chapters that are gone to on foot, through the open world, the first time; the menu is for living them again */
const FOOT = ['pro-shinkai', 'door', 'norte', 'sol', 'vale', 'pecado', 'serraria', 'venganza', 'ouroboros'];
export const onFoot = c => FOOT.includes(c.id) && !cleared().includes(c.id);
export const nextChapter = () => { const won = cleared(); return CAPITULOS.find(c => c.foe && !c.tutorial && !won.includes(c.id)); };
