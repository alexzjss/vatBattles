// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//   shut()            closes the list of buttons if it is open, and says whether it was. The menu asks it before going back.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action. Keep choices in
// g.setup.gear[id]: it lives from menu to fight and is remembered between visits. See docs/MENU.md.
import { HEROES } from '../combat/tuning.js'; import { ARTS, ULTS, SLOTS } from '../combat/arts.js'; import { SKILLS, FORMS } from '../combat/skills.js'; import { LABELS } from '../core/input.js';
import { SLOTS_OF, split, home, fits, loadout, holder, equip } from '../combat/loadout.js';
const WAY = [['none', 'Neutral'], ['adv', 'Forward'], ['area', 'Side'], ['range', 'Back']];
let shutter = null;
export function shut() { const f = shutter; shutter = null; f?.(); return !!f; }
export function panel(id, el, g) {
  const H = HEROES[id], base = SLOTS[H.moves].home, name = k => k === 'none' || k === base ? H.skill : ARTS[H.moves][k]?.name, own = H.skills || []; let map = loadout(H, g.setup.gear[id]?.skills); shutter = null;
  const key = k => `<i data-k="${k}">${LABELS[g.hud.dev][k]}</i>`, keys = slot => { const s = split(slot); return `<span class="ky">${key('charge')}${s.back ? '<i>back</i>' : ''}${key(s.key)}</span>`; }, off = '<span class="ky no">Not equipped</span>';
  const info = `<dl class="kit"><dt>Weapon</dt><dd>${H.weapon}, ${H.element.toLowerCase()}</dd>${WAY.map(([k, n]) => `<dt>Special, ${n.toLowerCase()}</dt><dd>${name(k)}</dd>`).join('')}${H.form ? `<dt>${FORMS[H.form].name}</dt><dd>Awakening. ${FORMS[H.form].note}</dd>` : ''}<dt>Ultimate</dt><dd>${ULTS[H.moves]}</dd><dt>Trait</dt><dd>${H.passive}</dd></dl>`;
  const show = (html, focus) => { el.innerHTML = html; el.scrollTop = 0; g.front.focus(el.querySelector(focus) || el.querySelector('button'), 1); };
  const keep = m => { map = m; const D = loadout(H), same = own.every(k => D[k] === m[k]); if (same) delete g.setup.gear[id]; else g.setup.gear[id] = { ...g.setup.gear[id], skills: m }; g.saveOpt(); };
  const listHtml = () => `<div class="sh"><h3>Skills</h3><button class="rs" ${g.setup.gear[id] ? '' : 'disabled'}>Restore default</button></div><div class="sks">${own.map(k => { const S = SKILLS[k]; return `<button data-s="${k}" class="${map[k] ? '' : 'off'}">${map[k] ? keys(map[k]) : off}<b>${S.name}</b><small>${S.form ? `Only in ${FORMS[S.form].name}. ` : ''}${S.cost ? S.cost + ' energy. ' : ''}${S.note}</small></button>`; }).join('')}</div>${info}`;
  const wire = () => { el.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => choose(b.dataset.s))); el.querySelector('.rs').addEventListener('click', () => { g.audio.ui(1); keep(loadout(H)); list(); }); };
  const list = k => { shutter = null; show(listHtml(), k ? `[data-s="${k}"]` : '[data-s]'); wire(); };
  const choose = k => {
    g.audio.ui(1); const S = SKILLS[k], open = SLOTS_OF.filter(s => fits(k, s));
    show(`<div class="sh"><h3>${S.name}</h3><button data-t="" class="rs ${map[k] ? '' : 's'}">${map[k] ? 'Leave it out' : 'Left out'}</button></div><p class="sn">${S.note}. Choose its button.</p><div class="sks two">${open.map(s => { const o = holder(map, k, s); return `<button data-t="${s}" class="${map[k] === s ? 's' : ''}">${keys(s)}<b>${map[k] === s ? S.name : o ? SKILLS[o].name : 'Empty'}</b></button>`; }).join('')}</div>`, '.s');
    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { g.audio.ui(1); keep(equip(map, k, b.dataset.t || null)); list(k); })); shutter = () => list(k);
  };
  if (!own.length) { el.innerHTML = info; return; } el.innerHTML = listHtml(); el.scrollTop = 0; wire();
}
