import { kbd } from './glyph.js';
// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g, o)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//                     The one equipment screen of the game: main menu, before a fight, over the pause and at the camps of the open world.
//                     o.view: to look and compare only, nothing changes (pause). o.change(id): puts it on, in place of game.wear.
//   inward()          true when "back" was used up to leave a list of items instead of the screen.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action, and it receives a
// bubbling "focused" event when it is highlighted. Choices live in combat/gear.js, which remembers them. See docs/MENU.md.
import { BOON, ITEMS, ROOM, choices, equip, loadout, lent } from '../combat/gear.js'; import { HEROES } from '../combat/tuning.js'; import { FORMS } from '../combat/skillset.js'; import { LABELS } from '../core/input.js'; import { slotCard, optionCard, detail } from './gearcards.js';
const ROWS = [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Skill ' + (i + 1)]), ['ult', 0, 'Ultimate'], ['weapon', 0, 'Weapon'], ['outfit', 0, 'Outfit'], ...Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Accessory ' + (i + 1)])];
let S = null;   // hero, element, game and chosen row
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
/** in the open world: a skill place the tree has not opened yet */
const shutSlot = ([kind, i]) => kind === 'skills' && !!BOON.open && i >= BOON.open(S.id);
const forge = k => BOON.forge?.(k) || 0, named = k => ITEMS[k] ? ITEMS[k].name + (forge(k) ? ' +' + forge(k) : '') : 'Empty';
/** what may go in a row: weapons, outfits and ultimates always hold something, the other slots may be empty (not the first skill of the open world) */
const options = () => { const [k, i] = ROWS[S.r]; return shutSlot(ROWS[S.r]) ? [] : [...choices(S.id, k), ...(ROOM[k] && !(BOON.open && k === 'skills' && !i) ? [null] : [])]; };
const keys = (kind, i, dev) => { const L = LABELS[dev]; return dev === 'touch' ? '' : kind === 'skills' ? dev === 'kb' ? kbd(L['slot' + i], dev) : kbd(L.skill, dev) + kbd(L[['light', 'heavy', 'parry'][i]], dev) : kind === 'ult' ? kbd(L.ult, dev) : ''; };
const AREA = ([kind, i]) => kind === 'skills' ? 's' + i : kind === 'acc' ? 'a' + i : kind;
export function panel(id, el, g, o = {}) {
  // drawn again under the cursor (another device took over): it stays where it was, list open and all
  const f = g.front.f, kept = S?.id === id && el.contains(f) ? f.dataset : null, again = kept && (kept.i !== undefined ? `#gs [data-i="${kept.i}"]` : `#gi [data-o="${kept.o ?? 0}"]`), listed = kept && kept.i === undefined;
  S = { id, el, g, o, r: S?.id === id ? S.r : 0 }; el.innerHTML = '<div class="lo"><div id="gs" class="gboard"></div><div id="gp"><div id="gt"></div><div id="gi" class="ggrid"></div></div><div id="gd" class="gdetail"></div></div>'; rows(); tell(worn(id, ROWS[S.r])); if (listed) open(); if (again) g.front.focus(el.querySelector(again), 1);
  const E = el.firstChild, at = e => e.target.closest('button');
  E.addEventListener('focused', e => { const d = e.target.dataset; if (d.i !== undefined) { S.r = +d.i; tell(worn(S.id, ROWS[S.r])); } else if (d.o !== undefined) tell(options()[+d.o]); });
  E.addEventListener('click', e => {
    const b = at(e); if (!b) return; const d = b.dataset;
    if (d.i !== undefined) { S.r = +d.i; if (shutSlot(ROWS[S.r])) { g.audio.ui(2); return tell(null); } open(); g.audio.ui(0); g.front.focus(el.querySelector('#gi .on') || el.querySelector('#gi button'), 1); }
    else if (d.x) { g.audio.ui(2); shut(); }
    else if (o.view) { g.audio.ui(2); g.front.say('Only to look: equipment changes before a fight'); }
    else { const [kind, i] = ROWS[S.r]; equip(id, kind, i, options()[+d.o]); g.audio.ui(1); (o.change || (k => g.wear(k)))(id); rows(); shut(); }
  });
}
export function inward() { if (!S?.el.querySelector('.lo.open')) return false; shut(); return true; }
/** back to the board, on the slot that was open */
function shut() { S.el.firstChild.classList.remove('open'); S.g.front.focus(S.el.querySelector(`#gs [data-i="${S.r}"]`), 1); tell(worn(S.id, ROWS[S.r])); }
function rows() { const dev = S.g.input.device; S.el.querySelector('#gs').innerHTML = ROWS.map((R, i) => { const [kind, j, label] = R, k = worn(S.id, R), no = shutSlot(R); return `<button data-i="${i}" class="gs k-${kind} a-${AREA(R)}${no ? ' shut no' : k ? '' : ' empty no'}">${slotCard(S.id, kind, k, { label, name: no ? 'Closed' : named(k), keys: k && !no ? keys(kind, j, dev) : '' })}</button>`; }).join(''); }
/** everything that fits the chosen slot */
function open() {
  const R = ROWS[S.r], kind = R[0], now = worn(S.id, R), q = s => S.el.querySelector(s);
  q('#gt').className = 'k-' + kind; q('#gt').innerHTML = `${R[2]}<button data-x="1">\u2039 Back</button>`; q('#gi').className = 'ggrid k-' + kind;
  q('#gi').innerHTML = options().map((k, i) => { const at = k && ROWS.find(o => worn(S.id, o) === k); return `<button data-o="${i}" class="go k-${kind}${k === now ? ' on' : ''}">${optionCard(S.id, kind, k, k === now ? 'Equipped' : at ? 'In ' + at[2].toLowerCase() : k ? '' : 'Leave it free', named(k))}</button>`; }).join('');
  S.el.firstChild.classList.add('open'); tell(now);
}
function tell(k) {
  const R = ROWS[S.r], [kind, i] = R, F = kind === 'skills' && ITEMS[lent(S.id, i)], now = worn(S.id, R), D = S.el.querySelector('#gd');
  D.className = 'gdetail k-' + kind; D.innerHTML = shutSlot(R) ? '<h3>Closed</h3><p>Opened in the skill tree.</p>' : detail(S.id, kind, k, { name: named(k), against: now, forge: forge(k), was: forge(now) }) + (F ? `<p class="fm">In ${FORMS[HEROES[S.id].form].name}: ${F.name}</p>` : '');
}
