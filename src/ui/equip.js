import { kbd } from './glyph.js';
// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//   inward()          true when "back" was used up to leave a list of items instead of the screen.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action, and it receives a
// bubbling "focused" event when it is highlighted. Choices live in combat/gear.js, which remembers them. See docs/MENU.md.
import { HEROES } from '../combat/tuning.js'; import { ITEMS, ROOM, choices, equip, loadout, lent } from '../combat/gear.js'; import { FORMS } from '../combat/skillset.js'; import { LABELS } from '../core/input.js'; import { icon } from './icons.js'; import { weaponCard } from './stats.js';
const ROWS = [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Skill ' + (i + 1)]), ['ult', 0, 'Ultimate'], ['weapon', 0, 'Weapon'], ['outfit', 0, 'Outfit'], ...Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Accessory ' + (i + 1)])];
let S = null;   // hero, element, game and chosen row
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
/** what may go in a row: weapons, outfits and ultimates always hold something, the other slots may be empty */
const options = () => { const k = ROWS[S.r][0]; return [...choices(S.id, k), ...(ROOM[k] ? [null] : [])]; };
const keys = (kind, i, dev) => { const L = LABELS[dev]; return dev === 'touch' ? '' : kind === 'skills' ? dev === 'kb' ? kbd(L['slot' + i], dev) : kbd(L.skill, dev) + kbd(L[['light', 'heavy', 'parry'][i]], dev) : kind === 'ult' ? kbd(L.ult, dev) : ''; };
export function panel(id, el, g) {
  S = { id, el, g, r: S?.id === id ? S.r : 0 }; el.innerHTML = '<div class="two"><div id="gs"></div><div id="gp"><div id="gt"></div><div id="gi"></div><div id="gd"></div></div></div>'; rows(); items();
  const E = el.firstChild, at = e => e.target.closest('button'); E.addEventListener('focused', e => { const b = e.target; if (b.dataset.i !== undefined) { if (+b.dataset.i !== S.r) { S.r = +b.dataset.i; items(); } } else tell(options()[+b.dataset.o]); });
  E.addEventListener('click', e => { const b = at(e); if (!b) return; if (b.dataset.i !== undefined) { S.r = +b.dataset.i; rows(); items(); g.audio.ui(0); g.front.focus(el.querySelector('#gi .on') || el.querySelector('#gi button'), 1); } else { const [kind, i] = ROWS[S.r]; equip(id, kind, i, options()[+b.dataset.o]); g.audio.ui(1); g.wear(id); rows(); items(); g.front.focus(el.querySelector(`#gs [data-i="${S.r}"]`), 1); } });
}
export function inward() { const f = S?.g.front.f; if (!f?.isConnected || f.dataset.o === undefined) return false; S.g.front.focus(S.el.querySelector(`#gs [data-i="${S.r}"]`), 1); tell(worn(S.id, ROWS[S.r])); return true; }
function rows() { const dev = S.g.input.device; S.el.querySelector('#gs').innerHTML = ROWS.map((R, i) => { const it = ITEMS[worn(S.id, R)]; return `<button data-i="${i}" class="${it ? '' : 'no'}${R[1] === 0 ? ' top' : ''}">${icon(it?.icon)}<span><small>${R[2]}</small>${it?.name || 'Empty'}</span><em>${it ? keys(R[0], R[1], dev) : ''}</em></button>`; }).join(''); }
function items() {
  const q = s => S.el.querySelector(s), now = worn(S.id, ROWS[S.r]); q('#gt').textContent = ROWS[S.r][2]; [...q('#gs').children].forEach((b, i) => b.classList.toggle('at', i === S.r));
  q('#gi').innerHTML = options().map((k, i) => { const it = ITEMS[k], at = k && ROWS.find(R => worn(S.id, R) === k); return `<button data-o="${i}" class="${k === now ? 'on' : ''}">${icon(it?.icon)}<span>${it?.name || 'Empty'}<small>${k === now ? 'Equipped' : at ? 'In ' + at[2].toLowerCase() : it ? '' : 'Leave this slot free'}</small></span></button>`; }).join(''); tell(now);
  const P = q('#gp'), b = q('#gs').children[S.r], w = ROWS[S.r][0] === 'weapon'; P.classList.toggle('w', w); P.style.marginTop = w ? '0px' : Math.max(0, Math.min(b.offsetTop - q('#gs').offsetTop - 30, q('#gs').offsetHeight - P.offsetHeight)) + 'px';   // beside its row, so the pointer never crosses another one
}
function tell(k) { const I = ITEMS[k], [kind, i] = ROWS[S.r], F = kind === 'skills' && ITEMS[lent(S.id, i)]; S.el.querySelector('#gd').innerHTML = I ? `${I.kind === 'weapon' ? weaponCard(S.id, k, { against: worn(S.id, ROWS[S.r]) }) : ''}<p>${I.text}</p>${I.cost ? `<b>${I.cost} aura</b>` : I.cool ? `<b>${I.cool} s between shots</b>` : ''}` : '<p>Nothing here.</p>'; if (F) S.el.querySelector('#gd').insertAdjacentHTML('beforeend', `<p class="fm">In ${FORMS[HEROES[S.id].form].name}: ${F.name}</p>`); }
