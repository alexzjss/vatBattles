import { kbd } from './glyph.js';
// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//   inward()          true when "back" was used up to leave a list of items instead of the screen.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action, and it receives a
// bubbling "focused" event when it is highlighted. Choices live in combat/gear.js, which remembers them. See docs/MENU.md.
import { HEROES } from '../combat/tuning.js'; import { ITEMS, ROOM, choices, equip, loadout, lent } from '../combat/gear.js'; import { FORMS } from '../combat/skillset.js'; import { LABELS } from '../core/input.js'; import { KIND, slotCard, optionCard, detail } from './gearcards.js';
const ROWS = [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Skill ' + (i + 1)]), ['ult', 0, 'Ultimate'], ['weapon', 0, 'Weapon'], ['outfit', 0, 'Outfit'], ...Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Accessory ' + (i + 1)])];
let S = null;   // hero, element, game and chosen row
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
/** what may go in a row: weapons, outfits and ultimates always hold something, the other slots may be empty */
const options = () => { const k = ROWS[S.r][0]; return [...choices(S.id, k), ...(ROOM[k] ? [null] : [])]; };
const keys = (kind, i, dev) => { const L = LABELS[dev]; return dev === 'touch' ? '' : kind === 'skills' ? dev === 'kb' ? kbd(L['slot' + i], dev) : kbd(L.skill, dev) + kbd(L[['light', 'heavy', 'parry'][i]], dev) : kind === 'ult' ? kbd(L.ult, dev) : ''; };
const AREA = ([kind, i]) => kind === 'skills' ? 's' + i : kind === 'acc' ? 'a' + i : kind;
export function panel(id, el, g) {
  // drawn again under the cursor (another device took over): it stays where it was, list open and all
  const f = g.front.f, kept = S?.id === id && el.contains(f) ? f.dataset : null, again = kept && (kept.i !== undefined ? `#gs [data-i="${kept.i}"]` : `#gi [data-o="${kept.o ?? 0}"]`), listed = kept && kept.i === undefined;
  S = { id, el, g, r: S?.id === id ? S.r : 0 }; el.innerHTML = '<div class="lo"><div id="gs" class="gboard"></div><div id="gp"><div id="gt"></div><div id="gi" class="ggrid"></div></div><div id="gd" class="gdetail"></div></div>'; rows(); tell(worn(id, ROWS[S.r])); if (listed) open(); if (again) g.front.focus(el.querySelector(again), 1);
  const E = el.firstChild, at = e => e.target.closest('button');
  E.addEventListener('focused', e => { const d = e.target.dataset; if (d.i !== undefined) { S.r = +d.i; tell(worn(S.id, ROWS[S.r])); } else if (d.o !== undefined) tell(options()[+d.o]); });
  E.addEventListener('click', e => {
    const b = at(e); if (!b) return; const d = b.dataset;
    if (d.i !== undefined) { S.r = +d.i; open(); g.audio.ui(0); g.front.focus(el.querySelector('#gi .on') || el.querySelector('#gi button'), 1); }
    else if (d.x) { g.audio.ui(2); shut(); }
    else { const [kind, i] = ROWS[S.r]; equip(id, kind, i, options()[+d.o]); g.audio.ui(1); g.wear(id); rows(); shut(); }
  });
}
export function inward() { if (!S?.el.querySelector('.lo.open')) return false; shut(); return true; }
/** back to the board, on the slot that was open */
function shut() { S.el.firstChild.classList.remove('open'); S.g.front.focus(S.el.querySelector(`#gs [data-i="${S.r}"]`), 1); tell(worn(S.id, ROWS[S.r])); }
function rows() { const dev = S.g.input.device; S.el.querySelector('#gs').innerHTML = ROWS.map((R, i) => { const [kind, j, label] = R, k = worn(S.id, R); return `<button data-i="${i}" class="gs k-${kind} a-${AREA(R)}${k ? '' : ' empty no'}">${slotCard(S.id, kind, k, { label, keys: k ? keys(kind, j, dev) : '' })}</button>`; }).join(''); }
/** everything that fits the chosen slot */
function open() {
  const R = ROWS[S.r], kind = R[0], now = worn(S.id, R), q = s => S.el.querySelector(s);
  q('#gt').className = 'k-' + kind; q('#gt').innerHTML = `${R[2]}<button data-x="1">\u2039 Back</button>`; q('#gi').className = 'ggrid k-' + kind;
  q('#gi').innerHTML = options().map((k, i) => { const at = k && ROWS.find(o => worn(S.id, o) === k); return `<button data-o="${i}" class="go k-${kind}${k === now ? ' on' : ''}">${optionCard(S.id, kind, k, k === now ? 'Equipped' : at ? 'In ' + at[2].toLowerCase() : k ? '' : 'Leave it free')}</button>`; }).join('');
  S.el.firstChild.classList.add('open'); tell(now);
}
function tell(k) { const [kind, i] = ROWS[S.r], F = kind === 'skills' && ITEMS[lent(S.id, i)]; S.el.querySelector('#gd').className = 'gdetail k-' + kind; S.el.querySelector('#gd').innerHTML = detail(S.id, kind, k) + (F ? `<p class="fm">In ${FORMS[HEROES[S.id].form].name}: ${F.name}</p>` : ''); }
