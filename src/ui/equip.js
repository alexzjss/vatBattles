// The equipment step, between the character screen and the fight. This file is the only thing the menu knows about equipment:
//   panel(id, el, g)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action. Keep choices in
// g.setup.gear[id]: it lives from menu to fight and through restarts. See docs/MENU.md.
import { HEROES } from '../combat/tuning.js'; import { ARTS, ULTS, SLOTS } from '../combat/arts.js'; import { SKILLS, FORMS } from '../combat/skills.js'; import { LABELS } from '../core/input.js';
const WAY = [['none', 'Neutral'], ['adv', 'Forward'], ['area', 'Side'], ['range', 'Back']];
export function panel(id, el, g) {
  const H = HEROES[id], home = SLOTS[H.moves].home, name = k => k === 'none' || k === home ? H.skill : ARTS[H.moves][k]?.name;
  el.innerHTML = `<dl class="kit"><dt>Weapon</dt><dd>${H.weapon}, ${H.element.toLowerCase()}</dd>${WAY.map(([k, n]) => `<dt>Special, ${n.toLowerCase()}</dt><dd>${name(k)}</dd>`).join('')}${(H.skills || []).map(k => { const S = SKILLS[k], L = LABELS[g?.hud.dev || 'kb']; return `<dt>${S.name}</dt><dd>${L.charge} + ${S.back ? 'back + ' : ''}${L[S.key]}${S.form ? ', in ' + FORMS[S.form].name : ''}. ${S.note}</dd>`; }).join('')}${H.form ? `<dt>${FORMS[H.form].name}</dt><dd>Awakening. ${FORMS[H.form].note}</dd>` : ''}<dt>Ultimate</dt><dd>${ULTS[H.moves]}</dd><dt>Trait</dt><dd>${H.passive}</dd></dl>`;
}
