// What the open world remembers between visits (localStorage 'vat-wild'). One world, one save: souls, what each hero has learned, what was found, forged, opened and beaten.
const KEY = 'vat-wild'; export const TEAM = ['shinkai', 'thomas', 'mikhail'];
const each = fn => Object.fromEntries(TEAM.map(id => [id, fn(id)]));
export const blank = () => ({
  v: 1, begun: 0, lead: '', camp: 'start', camps: ['start'], time: .40, played: 0, souls: 0, drop: null, pts: 2, flask: 1, flasks: 1, flaskBase: 1,
  at: each(() => ({ power: 0, vigor: 0, agility: 0, spirit: 0 })), skills: each(() => []), gear: {}, mats: { steel: 2, bone: 0, frost: 0, horn: 0, amber: 0 }, items: [], recipes: [], use: {}, bornal: 0, plus: {}, relics: [], notes: [], taken: [], flags: {}, seen: {}, kills: 0,
});
let S = null;
// relics are saved by the name shown in the pack: saves from before the translation hold the English one
const RENAMED = { 'Snape wedding ring': 'Aliança dos Snape', 'Brass eyelid': 'Pálpebra de latão', 'Frozen lark': 'Cotovia congelada', 'Cracked halo': 'Auréola rachada', 'Golden splinter': 'Farpa dourada', 'Tooth of the first Snape': 'Dente do primeiro Snape', 'Violet ember': 'Brasa violeta', 'Coin from the still pool': 'Moeda do lago parado', 'Peg of the lord\'s lute': 'Cravelha do alaúde do senhor', 'String of the endless castle': 'Corda do castelo infinito', 'Knight\'s last breath': 'Último suspiro do cavaleiro', 'Velvet of the Antlered One': 'Veludo do Galhado', 'Salazar\'s spare key': 'Chave reserva de Salazar', 'Water that never froze': 'Água que nunca congelou', 'Ring of the one who watched': 'Anel daquele que observava', 'Sorcerer\'s ward': 'Amuleto do feiticeiro', 'Charm of the hunt': 'Talismã da caça' };
export const load = () => { if (S) return S; S = blank(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 1) { const b = blank(); S = { ...b, ...o, at: { ...b.at, ...o.at }, skills: { ...b.skills, ...o.skills }, mats: { ...b.mats, ...o.mats } }; S.relics = S.relics.map(r => RENAMED[r] || r); /* the camp of Vanagard moved when the story went to the Nation of Nature */ S.camps = [...new Set(S.camps.map(k => k === 'V-N05' ? 'V-N06' : k))]; if (S.camp === 'V-N05') S.camp = 'V-N06'; if (!o.flaskBase) { S.flasks = Math.max(1, S.flasks - 3); S.flask = Math.min(S.flask, S.flasks); } /* the flask held four at the start; the upgrades found stay */ } } catch { } return S; };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const wipe = () => { S = blank(); save(); return S; };
