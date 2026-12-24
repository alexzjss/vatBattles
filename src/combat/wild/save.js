// What the open world remembers between visits (localStorage 'vat-wild'). One world, one save: souls, what each hero has learned, what was found, forged, opened and beaten.
const KEY = 'vat-wild'; export const TEAM = ['shinkai', 'thomas', 'mikhail'];
const each = fn => Object.fromEntries(TEAM.map(id => [id, fn(id)]));
export const blank = () => ({
  v: 1, begun: 0, lead: '', camp: 'start', camps: ['start'], time: .40, played: 0, souls: 0, drop: null, pts: 2, flask: 4, flasks: 4,
  at: each(() => ({ power: 0, vigor: 0, agility: 0, spirit: 0 })), skills: each(() => []), gear: {}, mats: { steel: 2, bone: 0, frost: 0, horn: 0, amber: 0 }, items: [], plus: {}, relics: [], notes: [], taken: [], flags: {}, seen: {}, kills: 0,
});
let S = null;
export const load = () => { if (S) return S; S = blank(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 1) { const b = blank(); S = { ...b, ...o, at: { ...b.at, ...o.at }, skills: { ...b.skills, ...o.skills }, mats: { ...b.mats, ...o.mats } }; } } catch { } return S; };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const wipe = () => { S = blank(); save(); return S; };
