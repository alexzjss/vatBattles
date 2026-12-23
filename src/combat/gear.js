// What a hero can carry into a duel: three skills, one ultimate, one main weapon and up to three accessories. The same slots and buttons for everyone.
// The cards come from skillset.js. way: one of the four specials of his style (arts.js).
// Items: name, cost (energy), text (one line for the menu), icon (ui/icons.js). Numbers of each effect sit here too.
import { SKILLS, FORMS } from './skillset.js'; import { HEROES } from './tuning.js';
const way = (way, name, icon, text) => ({ kind: 'skills', name, cost: 40, way, icon, text });
export const ITEMS = {
  ...Object.fromEntries(Object.entries(SKILLS).map(([k, S]) => [k, { kind: 'skills', name: S.name, cost: S.cost, time: S.dist ? 0 : S.time, quick: S.quick, icon: S.icon, text: S.note + '.' }])),
  hound: { kind: 'skills', name: 'Passo do Cão-de-Caça', cost: 25, quick: 1, icon: 'hound', text: 'Melt into shadow, pass through any attack, even red ones, and come out behind him. Hold back to slip away instead. Pass through a blow and your next light attack is a riposte.' },
  dandelion: { kind: 'skills', name: 'Dente-de-Leão', cost: 40, icon: 'seed', text: 'Wind wraps the blade for 12 seconds: faster cuts, faster feet, heavier hits.', time: 12, rate: 1.15, dmg: 1.2, run: 1.15 },
  windblade: { kind: 'skills', name: 'Lâmina de Vento', cost: 30, icon: 'blade', text: 'Throw a crescent of wind that follows him across the arena.', dmg: 92, post: 9, speed: 27 },
  wakaze: { kind: 'ult', name: 'Wakaze', cost: 100, icon: 'orb', text: 'Gather a sphere of wind in the palm and charge. If it lands, nothing is left standing. If he slips away, half the energy is lost.', start: 50, form: .55, rush: 1.25, speed: 23, slip: [.2, .3, .4] },
  // ---- the specials of each style ----
  step: way('adv', 'Thunder Step', 'dash', 'Vanish and cut through him with lightning.'), circle: way('area', 'Raijin Circle', 'circle', 'A full turn with the blade: lightning strikes all around.'), lance: way('range', 'Raijin Lance', 'ray', 'A straight bolt from the point of the katana, at any distance.'),
  bloom: way('area', 'Caustic Bloom', 'seed', 'The spear strikes the ground and acid bursts all around.'), ivy: way('adv', 'Ivy Charge', 'spear', 'A long charge behind the point of the spear.'), rain: way('range', 'Rain of Lances', 'rain', 'Lances of acid fall on him from above.'),
  thousand: { kind: 'ult', name: 'Thousandfold Thunder', cost: 100, icon: 'blade', text: 'A storm of cuts too fast to see, closed by one bolt.' },
  verdant: { kind: 'ult', name: 'Judgement of the Verdant Sun', cost: 100, icon: 'sun', text: 'A green sun rises over the field and falls on him.' },
  katana: { kind: 'weapon', name: 'Katana', icon: 'katana', text: 'His own blade, quick and light.' }, spear: { kind: 'weapon', name: 'Spear', icon: 'spear', text: 'His own spear: the longest reach of the three.' },
  rubra: { kind: 'weapon', name: 'Espada Rubra', icon: 'sword', text: 'A medium sword with a blade of blood-red ruby.', prop: 'rubra', trail: { a: '#ff2f4e', b: '#7a0418', hot: '#ffd9d2', style: 2 } },
  rifle: { kind: 'acc', name: 'Rifle de Caça', icon: 'rifle', text: 'Hold to aim over the shoulder, then fire. The head takes almost double. One shot, then it reloads.', prop: 'rifle', cool: 8, dmg: 58, head: 108, walk: 2.3 },
};
/** together, awakening and Dente-de-Leão never go past these */
export const CAP = { rate: 1.28, dmg: 1.4 };
export const ROOM = { skills: 3, acc: 3 };
export const GEAR = {
  shinkai: { items: ['indra', 'manto', 'passo', 'cintila', 'absorve', 'dual', 'step', 'circle', 'lance', 'thousand', 'katana', 'rifle'], start: { skills: ['indra', 'manto', 'passo'], ult: 'thousand', weapon: 'katana', acc: ['rifle', null, null] } },
  thomas: { items: ['chute', 'incons', 'esquivaD', 'suplex', 'clareza', 'dual', 'bloom', 'ivy', 'rain', 'verdant', 'spear', 'rifle'], start: { skills: ['chute', 'incons', 'esquivaD'], ult: 'verdant', weapon: 'spear', acc: ['rifle', null, null] } },
  mikhail: { items: ['hound', 'dandelion', 'windblade', 'corrente', 'tentaculo', 'wakazeG', 'canhao', 'canhaoG', 'dente', 'wakaze', 'rubra', 'rifle'], start: { skills: ['hound', 'dandelion', 'windblade'], ult: 'wakaze', weapon: 'rubra', acc: ['rifle', null, null] } },
};
/** the skill his form puts in slot i while it lasts */
export const lent = (id, i) => FORMS[HEROES[id].form]?.slots?.[i] || null;
export const choices = (id, kind) => GEAR[id].items.filter(k => ITEMS[k].kind === kind);
const KEY = 'vat-gear', memo = {}; let saved = null;
const stored = () => { if (!saved) { saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { } } return saved; };
/** the hero's current choice, or null when he has no menu. Anything unknown or repeated in storage is dropped. */
export function loadout(id) {
  const G = GEAR[id]; if (!G) return null; if (memo[id]) return memo[id]; const s = stored()[id] || G.start, own = (k, kind) => choices(id, kind).includes(k) ? k : null;
  const row = kind => { const seen = new Set(), src = Array.isArray(s[kind]) ? s[kind] : G.start[kind]; return Array.from({ length: ROOM[kind] }, (_, i) => { const k = own(src[i], kind); if (!k || seen.has(k)) return null; seen.add(k); return k; }); };
  return memo[id] = { skills: row('skills'), ult: own(s.ult, 'ult') || G.start.ult, weapon: own(s.weapon, 'weapon') || G.start.weapon, acc: row('acc') };
}
/** put an item in a slot; one that already sits elsewhere trades places */
export function equip(id, kind, i, item) {
  const L = loadout(id); if (ROOM[kind]) { const a = L[kind], from = item ? a.indexOf(item) : -1; if (from >= 0) a[from] = a[i]; a[i] = item; } else if (item) L[kind] = item;
  try { localStorage.setItem(KEY, JSON.stringify({ ...stored(), [id]: L })); } catch { } saved = { ...stored(), [id]: L }; return L;
}
