// What a hero can carry into a duel: three skills, one ultimate, one main weapon and up to three accessories. The same slots and buttons for everyone.
// The cards come from skillset.js. way: one of the specials that belong to the hero (arts.js).
// A weapon brings its style with it: moves names an entry of MOVES (tuning.js) and a set of clips (anim/playerClips.js); prop is its body (characters/props.js), or none for the one in his model.
// Items: name, cost (aura), text (one line for the menu), icon (ui/icons.js). Numbers of each effect sit here too.
import { SKILLS, FORMS, ICE } from './skillset.js'; import { HEROES, MOVES } from './tuning.js';
const way = (way, name, icon, text) => ({ kind: 'skills', name, cost: 35, way, icon, text });
export const ITEMS = {
  ...Object.fromEntries(Object.entries(SKILLS).map(([k, S]) => [k, { kind: 'skills', name: S.name, cost: S.cost, time: S.dist ? 0 : S.time, cool: S.once || k === 'absorve' || S.gun ? 0 : S.cool, quick: S.quick, aimed: !!S.ray, icon: S.icon, text: S.note + '.' }])),
  hound: { kind: 'skills', name: 'Passo do Cão-de-Caça', cost: 25, quick: 1, icon: 'hound', text: 'Pass through any attack as shadow, even red ones, and come out behind him, or hold back to slip away. The shadow you leave bites. A blow passed through readies a riposte.', bite: 42, far: 9 },
  dandelion: { kind: 'skills', name: 'Dente-de-Leão', cost: 40, icon: 'seed', text: 'Wind wraps his weapon, or his fists, for 12 seconds: faster blows, faster feet, heavier hits. Each blow plants a seed; press again, or let it end, and they all burst.', seeds: 12, burst: 9, time: 12, rate: 1.15, dmg: 1.2, run: 1.15 },
  windblade: { kind: 'skills', name: 'Lâmina de Vento', cost: 25, icon: 'blade', text: 'Throw a crescent of wind that follows him, turns and comes back: it cuts on both ways.', dmg: 62, post: 6, speed: 27 },
  wakaze: { kind: 'ult', name: 'Wakaze', cost: 100, icon: 'orb', text: 'Gather a sphere of wind in the palm and charge. If it lands, nothing is left standing. If he slips away, half the aura is lost. Strike on the glint for a heavier end.', start: 50, form: .55, rush: 1.25, speed: 23, slip: [.2, .3, .4] },
  // the same charge and scene as Wakaze. cold: seconds the boss stays frozen
  wakazeG: { kind: 'ult', name: 'Wakaze: Estilo Criogênico', cost: 100, icon: 'frost', pal: ICE, cold: 12, text: 'Wakaze made of frost: gather, charge, and drive it into him. A little less damage, but he comes out frozen for 12 seconds. If he slips away, half the aura is lost.', start: 50, form: .55, rush: 1.25, speed: 23, slip: [.2, .3, .4] },
  // ---- Shinkai's own specials ----
  step: way('adv', 'Thunder Step', 'dash', 'Vanish and cut through him with lightning. Press it again at the end to cut back through him, free.'), circle: way('area', 'Raijin Circle', 'circle', 'A full turn: lightning drags him in, then throws him into the air.'),
  thousand: { kind: 'ult', name: 'Thousandfold Thunder', cost: 100, icon: 'blade', text: 'A storm of cuts too fast to see, closed by one bolt. Strike on the glint for a heavier end.' },
  doentio: { kind: 'ult', name: 'Soco Doentio', cost: 100, icon: 'venom', text: 'All the venom in him packed into one fist. He drives it in, and it bursts out the other side. Close the hand on the glint for a heavier end.' },
  katana: { kind: 'weapon', moves: 'katana', name: 'Katana', icon: 'katana', text: 'His own blade, quick and light.' },
  drill: { kind: 'weapon', moves: 'drill', name: 'Perfuradora de Montanhas', icon: 'drill', prop: 'drill', tune: { post: 1.3 }, text: 'A lance shaped like a drill, worn over hand and forearm. Slow, heavy, and the longest reach there is.' },
  hatchet: { kind: 'weapon', moves: 'hatchet', name: 'Machadinha de Combate', icon: 'hatchet', prop: 'hatchet', text: 'Short chops, hooks and the boot. Has to be close; breaks his guard faster than any blade.' },
  rapier: { kind: 'weapon', moves: 'rapier', name: 'Rapieira', icon: 'rapier', prop: 'rapier', tune: { post: .85 }, text: 'One hand, side on: quick thrusts and long lunges, closed by a sabre cut.' },
  karate: { kind: 'weapon', moves: 'karate', name: 'Mãos Nuas', icon: 'fists', prop: 'bare', tune: { post: .85 }, text: 'No weapon. Karate: the fastest string there is, fists and long kicks.' },
  brawl: { kind: 'weapon', moves: 'brawl', name: 'Mãos Nuas', icon: 'fists', prop: 'bare', tune: { post: 1.25 }, text: 'No weapon. A brawl: ribs, elbows, knees and forehead. Heavy on his guard.' },
  sambo: { kind: 'weapon', moves: 'sambo', name: 'Mãos Nuas', icon: 'fists', prop: 'bare', tune: { post: 1.1 }, text: 'No weapon. Sambo and boxing: quick hands, a hard right, and throws that hurt more.' },
  rubra: { kind: 'weapon', moves: 'sword', name: 'Espada Rubra', icon: 'sword', text: 'A medium sword with a blade of blood-red ruby.', prop: 'rubra', tune: { light: [16, 16, 20, 33], post: 1.1 }, trail: { a: '#ff2f4e', b: '#7a0418', hot: '#ffd9d2', style: 2 } },
  maul: { kind: 'weapon', moves: 'maul', name: 'Marreta', icon: 'maul', prop: 'maul', text: 'A sledgehammer held in both hands. Very slow and heavy: hits far harder than any blade and crushes his guard.', tune: { rate: .68, slow: .64, light: [26, 26, 31, 51] } },
  cacadora: { kind: 'weapon', moves: 'katana', name: 'Katana Caçadora', icon: 'katana', prop: 'cacadora', text: 'An old hunting katana, rusted over its golden metal. A little slower than a sound blade, and it bites deeper.', tune: { rate: 1.08, light: [16, 16, 20, 33], post: 1.1 }, trail: { a: '#e8b84a', b: '#7a3a10', hot: '#fff0c4', style: 2 } },
  // a great sword swung as the maul is, with a glow of its own
  saqueadora: { kind: 'weapon', moves: 'maul', name: 'Espada Saqueadora', icon: 'greatsword', prop: 'saqueadora', aura: '#46d672', text: 'A great sword wrapped in green energy, held in both hands. Slow and heavy, with a long reach that crushes his guard.', tune: { rate: .74, slow: .72, range: 3.5, stop: 2.0, light: [25, 25, 31, 50], post: 1.4 }, trail: { a: '#5cff9a', b: '#0c5a30', hot: '#e8ffe8', style: 2 } },
  // tools: an accessory with a prop is drawn to aim; walk = how fast he steps meanwhile
  hook: { kind: 'acc', name: 'Corda com Gancho', icon: 'hook', text: 'Aim and fire: the hook bites where the sight is and drags him there, to the floor or right up to the boss.', prop: 'hook', cool: 2.5, walk: 3.4, range: 17, speed: 27 },
  picareta: { kind: 'acc', name: 'Picareta', icon: 'pick', text: 'Aim and throw. It stays where it falls: walk over it to take it back before you can throw again.', prop: 'picareta', cool: 0, walk: 3.2, speed: 30, dmg: 85, head: 140, post: 16, reach: 1.15 },
  // two swords that fight as the katana does; tune: what each changes in its numbers
  retalhadora: { kind: 'weapon', moves: 'katana', name: 'Retalhadora de Nuvens', icon: 'cloudblade', prop: 'retalhadora', text: 'A katana of the wind, clouds along its edge and a dragon for a guard. Reaches farther than a plain blade, and cuts a little lighter.', tune: { range: 3.45, stop: 1.9, light: [14, 14, 17, 29], post: .95 }, trail: { a: '#7ff2e4', b: '#12706c', hot: '#eafffb', style: 2 } },
  starcutter: { kind: 'weapon', moves: 'katana', name: 'Starcutter', icon: 'saber', prop: 'starcutter', text: 'A blade of blue energy on a black hilt. The quickest sword there is, a little lighter in the blow.', tune: { rate: 1.26, light: [13, 13, 16, 28], post: .85 }, trail: { a: '#4aa8ff', b: '#0a2c8a', hot: '#ffffff', style: 2 } },
  // worn on the left forearm. guard: seconds before impact that still block, chip: damage that gets through a block, window: width of the perfect parry
  escudo: { kind: 'acc', name: 'Escudo de Metal', icon: 'buckler', worn: 'buckler', text: 'A round steel shield on the left arm. Easier parries, a longer block, and much less gets through it.', guard: .46, chip: .12, window: 1.2 },
  // Teia de Aura: a hook of electric aura. A foe off his balance comes to the hero; a steady one, the hero goes to him
  teia: { kind: 'acc', name: 'Teia de Aura', icon: 'web', text: 'Aim and fire a sticky strand of electric aura. A foe who is airborne or reeling is pulled to you; anything heavy, or the floor, pulls you to it.', prop: 'bare', cool: 3.5, walk: 3.4, range: 17, speed: 30, shock: 16 },
  // Pedra de Sal: a circle poured at his feet. While the foe stands in it: rate, his speed; weak, what his blows are worth; hurt and post, what he takes
  sal: { kind: 'acc', name: 'Pedra de Sal', icon: 'salt', text: 'Kneel and pour a circle of salt where you stand. For 14 s a foe inside it is slower, hits 30% softer, takes 20% more damage and breaks sooner. Lure him in.', prop: 'bare', cool: 20, walk: 3.4, r: 4, time: 14, at: .4, end: .66, rate: .8, weak: .7, hurt: 1.2, post: 1.5 },
  trio: { kind: 'ult', name: 'Ataque de Trio', cost: 100, icon: 'trio', with: ['shinkai', 'thomas', 'mikhail'], text: 'All three fall on one target from three sides and finish together. Needs the whole team standing.' },
  // what he wears: wear names a file of fighters/<id>/gear (characters/outfit.js), none for the clothes of his model
  traje: { kind: 'outfit', name: 'Traje de Caçador', icon: 'mantle', text: 'His own coat and boots.' },
  armadura: { kind: 'outfit', name: 'Armadura Gótica', icon: 'armor', wear: 'plate', text: 'Full plate in the German manner, without the helmet. It changes how he looks, not how he fights.' },
  natal: { kind: 'outfit', name: 'Traje de Natal', icon: 'santa', wear: 'xmas', text: 'Dressed for Christmas: Mikhail as Santa, Thomas as an elf, Shinkai in a knitted sweater and antlers.' },
  vestes: { kind: 'outfit', name: 'Vestes de Caçador', icon: 'tricorne', wear: 'hunter', text: 'A long weathered coat and shoulder cape, a tricorne and a cloth over the face. The same for all three.' },
  corpo: { kind: 'outfit', name: 'Corpo Base', icon: 'body', wear: 'base', text: 'No clothes or armour, only compression shorts. To see the body the equipment is fitted on.' },
  // found or forged in the open world only (found: 1): nobody can pick them anywhere else
  osso: { kind: 'weapon', found: 1, moves: 'sword', name: 'Espada de Osso', icon: 'sword', prop: 'osso', text: 'A jaw and a spine, sharpened by somebody who had time. It bites deep.', tune: { rate: 1.0, light: [19, 19, 24, 38], range: 3.3, post: 1.2 }, trail: { a: '#f1e6c8', b: '#6a4a2a', hot: '#ffffff', style: 2 } },
  geada: { kind: 'weapon', found: 1, moves: 'rapier', name: 'Lança de Geada', icon: 'rapier', prop: 'geada', text: 'Forged around a heart of ice from the Buried Town. A long, quick thrust that cuts cold.', tune: { rate: 1.18, light: [16, 16, 19, 33], range: 3.7, post: .9 }, trail: { a: '#9be8ff', b: '#1d4f9a', hot: '#ffffff', style: 2 } },
  chifre: { kind: 'weapon', found: 1, moves: 'hatchet', name: 'Machado de Chifre', icon: 'hatchet', prop: 'chifre', text: 'Two demon horns bound to an iron haft, still hot. Nothing breaks a guard faster.', tune: { light: [21, 21, 26, 42], post: 1.55 }, trail: { a: '#ff6a2a', b: '#6a1006', hot: '#ffe6b0', style: 2 } },
  noite: { kind: 'weapon', found: 1, moves: 'katana', name: 'Noite de Satã', icon: 'katana', prop: 'noite', aura: '#a04cff', text: 'The black blade of the samurai in the purple sky. It did not break when he did.', tune: { rate: 1.16, light: [17, 17, 21, 35], range: 3.3, post: 1.05 }, trail: { a: '#b45cff', b: '#2a0a5a', hot: '#f4e4ff', style: 2 } },
  rifle: { kind: 'acc', name: 'Rifle de Caça', icon: 'rifle', text: 'Hold to aim over the shoulder, then fire. The head takes almost double. One shot, then it reloads.', prop: 'rifle', cool: 8, dmg: 58, head: 108, walk: 2.3 },
};
/** The open world (combat/wild) lays its own things over this: attr(id, attr) returns the hero's attributes with what he has learned there, has(item) says whether a found or forged weapon is his, gear is its own set of loadouts, kept by save() instead of in 'vat-gear', forge(item) is what the forge has added to a weapon and open(id) how many skill places the hero has opened. Outside that mode all of it is empty. */
export const BOON = { attr: null, has: null, gear: null, save: null, forge: null, open: null };
/** together, awakening and Dente-de-Leão never go past these */
export const CAP = { rate: 1.28, dmg: 1.4 };
export const ROOM = { skills: 3, acc: 3 };
export const GEAR = {
  shinkai: { items: ['indra', 'manto', 'passo', 'cintila', 'absorve', 'disparo', 'tsukuyomi', 'step', 'circle', 'lance', 'raijin', 'raijinS', 'thousand', 'trio', 'traje', 'natal', 'vestes', 'armadura', 'corpo', 'rifle', 'katana', 'osso', 'geada', 'chifre', 'noite', 'drill', 'rapier', 'karate'], start: { skills: ['indra', 'manto', 'passo'], ult: 'thousand', weapon: 'katana', acc: [null, null, null] } },
  thomas: { items: ['chute', 'incons', 'esquivaD', 'suplex', 'clareza', 'shukoudan', 'socoaura', 'rastro', 'veneno', 'derreter', 'dual', 'brothers', 'tsukuyomi', 'doentio', 'trio', 'traje', 'natal', 'vestes', 'armadura', 'corpo', 'teia', 'sal', 'hatchet', 'osso', 'geada', 'chifre', 'noite', 'cacadora', 'saqueadora', 'rapier', 'brawl'], start: { skills: ['chute', 'incons', 'esquivaD'], ult: 'doentio', weapon: 'hatchet', acc: [null, null, null] } },
  mikhail: { items: ['hound', 'dandelion', 'windblade', 'corrente', 'tentaculo', 'wakazeG', 'canhao', 'canhaoG', 'dente', 'spin', 'cinetico', 'genjutsu', 'ventania', 'dual', 'brothers', 'tsukuyomi', 'wakaze', 'trio', 'traje', 'natal', 'vestes', 'armadura', 'corpo', 'rubra', 'osso', 'geada', 'chifre', 'noite', 'maul', 'rapier', 'retalhadora', 'starcutter', 'sambo', 'rifle', 'hook', 'picareta', 'escudo'], start: { skills: ['hound', 'dandelion', 'windblade'], ult: 'wakaze', weapon: 'rubra', acc: ['rifle', null, null] } },
};
/** the skill his form puts in slot i while it lasts */
export const lent = (id, i) => FORMS[HEROES[id].form]?.slots?.[i] || null;
export const choices = (id, kind) => GEAR[id].items.filter(k => ITEMS[k].kind === kind && (!ITEMS[k].found || BOON.has?.(k)));
const KEY = 'vat-gear', memo = {}; let saved = null;
const stored = () => { if (BOON.gear) return BOON.gear; if (!saved) { saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { } } return saved; };
/** the hero's current choice, or null when he has no menu. Anything unknown or repeated in storage is dropped. */
export function loadout(id) {
  const G = GEAR[id]; if (!G) return null; if (memo[id] && memo[id].of === BOON.gear) return memo[id].L; const s = stored()[id] || G.start, own = (k, kind) => choices(id, kind).includes(k) ? k : null;
  const row = kind => { const seen = new Set(), src = Array.isArray(s[kind]) ? s[kind] : G.start[kind]; return Array.from({ length: ROOM[kind] }, (_, i) => { const k = own(src[i], kind); if (!k || seen.has(k)) return null; seen.add(k); return k; }); };
  const L = { skills: row('skills'), ult: own(s.ult, 'ult') || G.start.ult, weapon: own(s.weapon, 'weapon') || G.start.weapon, outfit: own(s.outfit, 'outfit') || 'traje', acc: row('acc') }; memo[id] = { L, of: BOON.gear }; return L;
}
/** put an item in a slot; one that already sits elsewhere trades places */
export function equip(id, kind, i, item) {
  const L = loadout(id); if (ROOM[kind]) { const a = L[kind], from = item ? a.indexOf(item) : -1; if (from >= 0) a[from] = a[i]; a[i] = item; } else if (item) L[kind] = item;
  if (BOON.gear) { BOON.gear[id] = L; BOON.save?.(); return L; }
  try { localStorage.setItem(KEY, JSON.stringify({ ...stored(), [id]: L })); } catch { } saved = { ...stored(), [id]: L }; return L;
}
/** the hero as he fights now: his own numbers under those of the weapon he carries. empty: it was taken from him, and only his hands are left (castle.js) */
export function fightingAs(id, empty) { const H = HEROES[id], trait = empty ? choices(id, 'weapon').find(k => ITEMS[k].prop === 'bare') : loadout(id)?.weapon, W = ITEMS[trait], mv = W?.moves || H.moves; const F = { ...H, ...MOVES[mv], ...H.tune, ...W?.tune, moves: mv, trait }, A = BOON.attr ? BOON.attr(id, H.attr) : H.attr; return { ...F, attr: A, rate: F.rate * A.speed, range: F.range * A.reach, stop: F.stop * A.reach }; }
