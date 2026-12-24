// Which button does what. Defaults here, the player's own choices in localStorage ('vat-binds'). The screen that changes them is ui/binds.js.
// kb holds KeyboardEvent codes and Mouse0..4, pad holds standard gamepad button numbers. Every action has a few places (PLACES), the first one filled is what the hints show.
export const PLACES = { kb: 3, pad: 2 };
const DEF = {
  kb: {
    goU: ['KeyW', 'ArrowUp'], goD: ['KeyS', 'ArrowDown'], goL: ['KeyA', 'ArrowLeft'], goR: ['KeyD', 'ArrowRight'], jump: ['Space'], sprint: ['ShiftLeft'], light: ['Mouse0', 'KeyJ'], heavy: ['KeyE', 'KeyK', 'Mouse1'], parry: ['Mouse2', 'KeyL'], dodge: ['KeyF'], skill: ['KeyQ', 'KeyI'], slot0: ['Digit1'], slot1: ['Digit2'], slot2: ['Digit3'],
    aim: ['KeyZ'], grab: ['KeyG'], charge: ['KeyR'], ult: ['KeyV'], awaken: ['KeyT'], assist0: ['KeyC'], assist1: ['KeyX'], lock: ['Tab'], pause: ['KeyP'], flask: ['KeyH'], map: ['KeyM'],
  },
  pad: { jump: [10], sprint: [], light: [2], heavy: [3], parry: [1, 4], dodge: [0], skill: [5], aim: [4], grab: [7], charge: [6], ult: [13], awaken: [12], assist0: [14], assist1: [15], lock: [11], pause: [9], flask: [8], map: [] },
};
/** menus always answer to these, whatever the fight uses. tab: difficulty, next hero */
export const MENU_KEY = { Enter: ['confirm'], Space: ['confirm'], Escape: ['back'], ArrowUp: ['up'], ArrowDown: ['down'], ArrowLeft: ['left'], ArrowRight: ['right'], KeyW: ['up'], KeyS: ['down'], KeyA: ['left'], KeyD: ['right'], KeyQ: ['tab'], Delete: ['clear'] };
export const MENU_PAD = { 0: 'confirm', 1: 'back', 2: 'clear', 5: 'tab', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
/** Escape always pauses; F5, F11, F12 and the system keys belong to the browser */
const TAKEN = /^(Escape|F5|F11|F12|Meta.*|ContextMenu|PrintScreen)$/, KEY = 'vat-binds', copy = o => JSON.parse(JSON.stringify(o));
const valid = { kb: c => typeof c === 'string' && /^\w{1,24}$/.test(c) && !TAKEN.test(c), pad: b => Number.isInteger(b) && b >= 0 && b < 20 };
/** kb, pad: action -> its places, null for an empty one. kbOf: code -> action */
export const BINDS = { kb: {}, pad: {}, kbOf: {}, roam: false };
/** Jumping and running belong to the open world. Anywhere else their keys dodge, as they always did */
export const acting = a => !BINDS.roam && (a === 'jump' || a === 'sprint') ? 'dodge' : a;
export function setRoam(v) { if (BINDS.roam !== !!v) { BINDS.roam = !!v; refresh(); } }
/** actions on a gamepad button. Two only when the rifle's sight shares one, and only while a rifle is carried does the sight win */
export const pads = i => Object.keys(BINDS.pad).filter(a => BINDS.pad[a].includes(i));

const NAMES = { Mouse0: 'LMB', Mouse1: 'MMB', Mouse2: 'RMB', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', ShiftLeft: 'Shift', ShiftRight: 'R Shift', ControlLeft: 'Ctrl', ControlRight: 'R Ctrl', AltLeft: 'Alt', AltRight: 'AltGr', ArrowUp: '▲', ArrowDown: '▼', ArrowLeft: '◀', ArrowRight: '▶', CapsLock: 'Caps', Backspace: 'Backsp', PageUp: 'PgUp', PageDown: 'PgDn' };
const PADS = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '▲', '▼', '◀', '▶', 'Guide'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '▲', '▼', '◀', '▶', 'PS', 'Touchpad'] };
let layout = null;   // what is printed on this keyboard, where the browser tells
export const keyName = c => NAMES[c] || (layout?.get(c)?.length === 1 ? layout.get(c).toUpperCase() : c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ').replace(/^Mouse(\d+)$/, (_, n) => 'Mouse ' + (+n + 1)));
export const padName = (b, dev) => (PADS[dev] || PADS.xbox)[b] || 'Botão ' + b;
/** name of what is in a place; dev: kb, xbox or ps */
export const nameOf = (v, dev) => v == null ? '' : dev === 'kb' ? keyName(v) : padName(v, dev);

const MENU = { xbox: { confirm: 'A', back: 'B', tab: 'RB', clear: 'X', move: 'LS', look: 'RS' }, ps: { confirm: '✕', back: '○', tab: 'R1', clear: '□', move: 'LS', look: 'RS' }, kb: { confirm: 'Enter', back: 'Esc', tab: 'Q', clear: 'Del', look: 'Mouse' } };
/** what every hint on screen says, by device. Rewritten in place whenever a binding changes */
export const LABELS = { xbox: {}, ps: {}, kb: {}, touch: { jump: 'Pular', sprint: 'Correr', slots: 'Skills', aim: 'Mirar', light: 'Leve', heavy: 'Pesado', dodge: 'Esquiva', parry: 'Aparar', skill: 'Especial', lock: 'Travar', pause: 'Pausa', move: 'Direcional', look: 'Arraste', confirm: '', back: '', tab: '', clear: '', charge: 'Carregar', grab: 'Agarrar', ult: 'Supremo', awaken: 'Transformar', assist0: '1', assist1: '2', flask: 'Frasco', map: 'Mapa' } };
function refresh() {
  BINDS.kbOf = {}; for (const a in BINDS.kb) for (const c of BINDS.kb[a]) if (c) BINDS.kbOf[c] = a;
  for (const d of ['xbox', 'ps', 'kb']) { const B = BINDS[d === 'kb' ? 'kb' : 'pad'], L = LABELS[d]; Object.assign(L, MENU[d]); for (const a in B) L[a] = nameOf(B[a].find(v => v != null), d) || '–'; }
  if (!BINDS.roam) for (const d of ['xbox', 'ps', 'kb']) LABELS[d].dodge = LABELS[d].jump;
  const k = LABELS.kb, dirs = [k.goU, k.goL, k.goD, k.goR]; k.move = dirs.join(dirs.every(s => s.length === 1) ? '' : ' '); k.slots = [k.slot0, k.slot1, k.slot2].join(' '); if (k.pause === '–') k.pause = 'Esc'; for (const d of ['xbox', 'ps']) { const L = LABELS[d]; L.slots = `${L.skill} + ${L.light} ${L.heavy} ${L.parry}`; }
}
/** the player's layout over the defaults. Anything odd in storage is dropped */
function load(saved) {
  if (saved?.kb && !saved.kb.jump) { // saved before jumping existed: space and shift leave the dodge, F leaves the parry
    const kb = saved.kb, d = (kb.dodge || []).filter(v => v && v !== 'Space' && v !== 'ShiftLeft'); kb.dodge = d.length ? d : null; if (!kb.dodge) delete kb.dodge; if (kb.parry) kb.parry = kb.parry.map(v => v === 'KeyF' ? null : v); }
  for (const s of ['kb', 'pad']) { const own = saved?.[s] || {}, used = new Set(); BINDS[s] = {}; for (const a in DEF[s]) { const L = Array.isArray(own[a]) ? own[a] : DEF[s][a]; BINDS[s][a] = Array.from({ length: PLACES[s] }, (_, i) => { const v = L[i]; if (!valid[s](v) || s === 'kb' && used.has(v)) return null; used.add(v); return v; }); } }
  refresh();
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ kb: BINDS.kb, pad: BINDS.pad })); } catch { } };
export function restore(set) { load({ kb: BINDS.kb, pad: BINDS.pad, [set]: copy(DEF[set]) }); save(); }
export const bindable = (set, v) => valid[set](v);
/** leaves a place empty, unless it is the last one of its action */
export function unbind(set, a, i) { const L = BINDS[set][a]; if (!L.some((v, j) => j !== i && v != null)) return false; L[i] = null; refresh(); save(); return true; }
/** Puts v in a place. If another action had it, the two trade: it takes what was here. Returns that action, and whether it was left with nothing */
export function rebind(set, a, i, v) {
  const B = BINDS[set], L = B[a], old = L[i]; if (old === v) return {};
  // the rifle's sight may share a button with one action that has another button left
  const shared = b => set === 'pad' && (a === 'aim' || b === 'aim') && B[a === 'aim' ? b : a].filter((x, j) => x != null && x !== v && !(a !== 'aim' && j === i)).length > 0;
  const own = L.indexOf(v); if (own >= 0) { L[own] = old; L[i] = v; refresh(); save(); return {}; }
  let from = null, empty = false; for (const b in B) { const j = B[b].indexOf(v); if (b === a || j < 0 || shared(b)) continue; const back = old != null && !B[b].includes(old) && !Object.keys(B).some(q => q !== a && q !== b && B[q].includes(old) && !(set === 'pad' && q === 'aim')) ? old : null; B[b][j] = back; from = b; empty = B[b].every(x => x == null); }
  L[i] = v; refresh(); save(); return { from, empty };
}
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { } load(saved);
/** tells the hints when the browser knows what is printed on the keys */
export const learnLayout = done => { try { navigator.keyboard?.getLayoutMap?.().then(m => { layout = m; refresh(); done(); }).catch(() => { }); } catch { } };
