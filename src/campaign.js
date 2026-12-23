// The story: one battle per chapter, in order. A chapter without a foe is announced but not written yet. Which ones were won is remembered between visits.
export const CHAPTERS = [
  { id: 'hour', foe: 'cronos', name: 'The Last Hour', text: 'A ruined courtyard, and three hours until time runs out.' },
  { id: 'door', foe: 'omega', name: 'The Open Door', text: 'Someone left the bunker door open. Hold the bunker.' },
  { id: 'babel', foe: 'trovao', name: 'The Sky Dragon', text: 'White Thunder waits at the top of the Tower of Babel.' },
  { id: 'ouroboros', foe: null, name: 'The Ouroboros Ritual', text: 'This chapter is still to be written.', art: 'campaign/ouroboros.webp' },
];
const KEY = 'vat-campaign';
export const cleared = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export const clear = id => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...cleared(), id])])); } catch { } };
/** a chapter opens once the one before it is won */
export const open = i => !!CHAPTERS[i]?.foe && (!i || cleared().includes(CHAPTERS[i - 1].id));
