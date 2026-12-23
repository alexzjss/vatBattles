// The mural of The Hunts: which cases are closed, and which creatures went home alive. Kept between visits (localStorage 'vat-hunts') until the last hunt is won.
const KEY = 'vat-hunts', blank = () => ({ done: [], spared: [] });
export const progress = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); } };
export const close = (id, spared) => { const p = progress(); if (!p.done.includes(id)) p.done.push(id); p.spared = p.spared.filter(k => k !== id); if (spared) p.spared.push(id); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { } };
export const wipe = () => { try { localStorage.removeItem(KEY); } catch { } };
