// The pictures of the equipment. Every item of combat/gear.js has a drawing of its own, under its own key, in ui/items (rules in CLAUDE.md, "Ícones"; check: npm run test:icones).
// Black and white stencils on a worn disc; ui/style.css turns the chosen one inside out. Outfits are shown by their photograph; their flat marks here (48 x 48, currentColor) only fill in for it.
import { INK, PAPER } from './items/kit.js';
import weapons from './items/weapons.js'; import tools from './items/tools.js'; import shinkai from './items/shinkai.js'; import thomas from './items/thomas.js'; import mikhail from './items/mikhail.js'; import shared from './items/shared.js'; import mats from './items/mats.js'; import kaizer from './items/kaizer.js'; import armaduras from './items/armaduras.js'; import kazerehai from './items/kazerehai.js';
const ART = { ...weapons, ...tools, ...shinkai, ...thomas, ...mikhail, ...shared, ...mats, ...kaizer, ...kazerehai, primeva: armaduras.primeva };
const P = {
  mantle: '<path d="M17 6h14l4 6 6 30-9-4-8 5-8-5-9 4 6-30z"/><path d="m27 14-9 13h6l-3 11 10-14h-6z" fill="var(--ink)"/>',
  kimono: '<path d="M16 6h6l2 12 2-12h6l12 9-4 11-5-2v18H13V24l-5 2-4-11z"/><path d="M19 8l5 16 5-16-5 6z" fill="var(--ink)"/><path d="M13 31h22v4H13z" fill="var(--ink)"/>',
  tie: '<path d="M7 10l9-6 4 2-6 38-7-4zM41 10l-9-6-4 2 6 38 7-4z"/><path d="M20 6h8l-2 6 4 22-6 9-6-9 4-22z"/>',
  armor: '<path d="M14 5l5 4h10l5-4 10 8-5 9-4-2v11l-11 4-11-4V20l-4 2-5-9zm9 9v19h2V14z"/><path d="m13 35 11 4 11-4 2 9-9-2-4-3-4 3-9 2z"/>',
  santa: '<path d="M10 33c1-13 8-25 20-25 8 0 12 7 12 17l-5-1c-1-5-3-7-5-7 4 5 5 10 5 16z"/><circle cx="40" cy="28" r="5"/><rect x="6" y="34" width="34" height="8" rx="4"/>',
  tricorne: '<path d="M2 30c8-2 10-6 12-12 3-8 17-8 20 0 2 6 4 10 12 12-6 7-14 6-22 4-8 2-16 3-22-4z"/><path d="m33 18 5-13 2 9 5-5-5 14z"/>',
  body: '<circle cx="24" cy="9" r="6"/><path d="M15 18h18l8 16-5 2-5-9-1 8 3 11h-7l-2-9-2 9h-7l3-11-1-8-5 9-5-2z"/>',
  none: '<path d="M14 23h20v2H14z" opacity=".6"/>',
};
/** the worn disc every item sits on: two uneven rings of ink and a few dry brush marks */
const MEDAL = `<circle cx="48" cy="48" r="46" fill="${PAPER}"/><path d="M14 30C24 14 46 8 62 14C46 14 26 22 14 30ZM82 62C76 76 60 88 40 86C58 82 72 74 82 62ZM10 58C16 70 24 76 34 80C22 80 12 70 10 58Z" fill="${INK}" opacity=".14"/><circle cx="48" cy="48" r="46" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="48" r="42.6" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="40 5 70 9 22 4" opacity=".7"/>`;
export const icon = k => ART[k] ? `<svg class="ic" viewBox="0 0 96 96" fill="none" aria-hidden="true">${MEDAL}<g transform="translate(48 48) scale(.8) translate(-48 -48)">${ART[k]}</g></svg>` : `<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${P[k] || P.none}</svg>`;
/** the figure alone, without its disc: a silhouette to stand on a pale ground (the loading page) */
export const silhouette = k => ART[k] ? `<svg class="sil" viewBox="0 0 96 96" fill="none" aria-hidden="true">${ART[k]}</svg>` : '';
