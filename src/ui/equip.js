// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//   inward()          true when "back" was used up to leave a list of items instead of the screen.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action, and it receives a
// bubbling "focused" event when it is highlighted. Choices live in combat/gear.js, which remembers them. See docs/MENU.md.
import { HEROES } from '../combat/tuning.js'; import { ARTS, ULTS, SLOTS } from '../combat/arts.js'; import { ITEMS, GEAR, ROOM, choices, equip, loadout } from '../combat/gear.js'; import { LABELS } from '../core/input.js'; import { icon } from './icons.js';
const WAY = [['none', 'Neutral'], ['adv', 'Forward'], ['area', 'Side'], ['range', 'Back']];
const ROWS = [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Skill ' + (i + 1)]), ['ult', 0, 'Ultimate'], ['weapon', 0, 'Weapon'], ...Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Accessory ' + (i + 1)])];
let S = null;   // hero, element, game and chosen row
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
/** what may go in a row: weapons and ultimates always hold something, the other slots may be empty */
const options = () => { const k = ROWS[S.r][0]; return [...choices(S.id, k), ...(ROOM[k] ? [null] : [])]; };
const keys = (kind, i, dev) => { const L = LABELS[dev]; return dev === 'touch' ? '' : kind === 'skills' ? dev === 'kb' ? `<kbd>${i + 1}</kbd>` : `<kbd>${L.skill}</kbd><kbd>${L[['light', 'heavy', 'parry'][i]]}</kbd>` : kind === 'ult' ? `<kbd>${L.ult}</kbd>` : ''; };
export function panel(id, el, g) {
  if (!GEAR[id]) { S = null; const H = HEROES[id], home = SLOTS[H.moves].home, name = k => k === 'none' || k === home ? H.skill : ARTS[H.moves][k]?.name; el.innerHTML = `<dl class="kit"><dt>Weapon</dt><dd>${H.weapon}, ${H.element.toLowerCase()}</dd>${WAY.map(([k, n]) => `<dt>Special, ${n.toLowerCase()}</dt><dd>${name(k)}</dd>`).join('')}<dt>Ultimate</dt><dd>${ULTS[H.moves]}</dd><dt>Trait</dt><dd>${H.passive}</dd></dl>`; return; }
  S = { id, el, g, r: S?.id === id ? S.r : 0 }; el.innerHTML = '<div class="two"><div id="gs"></div><div id="gp"><div id="gt"></div><div id="gi"></div><div id="gd"></div></div></div>'; rows(); items();
  const E = el.firstChild, at = e => e.target.closest('button'); E.addEventListener('focused', e => { const b = e.target; if (b.dataset.i !== undefined) { if (+b.dataset.i !== S.r) { S.r = +b.dataset.i; items(); } } else tell(options()[+b.dataset.o]); });
  E.addEventListener('click', e => { const b = at(e); if (!b) return; if (b.dataset.i !== undefined) { S.r = +b.dataset.i; rows(); items(); g.audio.ui(0); g.front.focus(el.querySelector('#gi .on') || el.querySelector('#gi button'), 1); } else { const [kind, i] = ROWS[S.r]; equip(id, kind, i, options()[+b.dataset.o]); g.audio.ui(1); g.wear(id); rows(); items(); g.front.focus(el.querySelector(`#gs [data-i="${S.r}"]`), 1); } });
}
export function inward() { const f = S?.g.front.f; if (!f?.isConnected || f.dataset.o === undefined) return false; S.g.front.focus(S.el.querySelector(`#gs [data-i="${S.r}"]`), 1); tell(worn(S.id, ROWS[S.r])); return true; }
function rows() { const dev = S.g.input.device; S.el.querySelector('#gs').innerHTML = ROWS.map((R, i) => { const it = ITEMS[worn(S.id, R)]; return `<button data-i="${i}" class="${it ? '' : 'no'}${R[1] === 0 ? ' top' : ''}">${icon(it?.icon)}<span><small>${R[2]}</small>${it?.name || 'Empty'}</span><em>${it ? keys(R[0], R[1], dev) : ''}</em></button>`; }).join(''); }
function items() {
  const q = s => S.el.querySelector(s), now = worn(S.id, ROWS[S.r]); q('#gt').textContent = ROWS[S.r][2]; [...q('#gs').children].forEach((b, i) => b.classList.toggle('at', i === S.r));
  q('#gi').innerHTML = options().map((k, i) => { const it = ITEMS[k], at = k && ROWS.find(R => worn(S.id, R) === k); return `<button data-o="${i}" class="${k === now ? 'on' : ''}">${icon(it?.icon)}<span>${it?.name || 'Empty'}<small>${k === now ? 'Equipped' : at ? 'In ' + at[2].toLowerCase() : it ? '' : 'Leave this slot free'}</small></span></button>`; }).join(''); tell(now);
  const P = q('#gp'), b = q('#gs').children[S.r]; P.style.marginTop = Math.max(0, Math.min(b.offsetTop - q('#gs').offsetTop - 30, q('#gs').offsetHeight - P.offsetHeight)) + 'px';   // beside its row, so the pointer never crosses another one
}
function tell(k) { const I = ITEMS[k]; S.el.querySelector('#gd').innerHTML = I ? `<p>${I.text}</p>${I.cost ? `<b>${I.cost} energy</b>` : I.cool ? `<b>${I.cool} s between shots</b>` : ''}` : '<p>Nothing here.</p>'; }
