// The drawings that stand for buttons: key caps, a mouse with the button lit, the face buttons, bumpers, triggers and sticks of a pad.
// Given the name the hints already use (core/binds.js) and the device in hand. Text stays as the label for screen readers.
const INK = '#14101a', EDGE = '#f3e9da', LIT = '#ffb341';
const svg = (w, body, k = 1) => `<svg viewBox="0 0 ${w} 32" width="${w / 32 * k}em" height="${k}em" aria-hidden="true">${body}</svg>`;
const text = (x, y, s, size = 17, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="'Barlow Condensed',sans-serif" font-weight="600" font-size="${size}" fill="${fill}">${s}</text>`;
const line = (d, c = INK, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const escape = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** a key seen from a little above: the skirt below, the top face with its legend */
const cap = (w, legend) => svg(w, `<rect x="1" y="2" width="${w - 2}" height="29" rx="6" fill="#8d8494" stroke="${INK}" stroke-width="2"/><rect x="4" y="4" width="${w - 8}" height="22" rx="4" fill="${EDGE}"/>${legend}`);
const ARROW = { '▲': 0, '▶': 90, '▼': 180, '◀': 270 };
const arrow = (x, y, turn, fill = INK) => `<path d="M0-7 6.5 4H-6.5Z" fill="${fill}" transform="translate(${x} ${y}) rotate(${turn})"/>`;
/** keys whose legend is a drawing and a word */
const WIDE = {
  Space: () => cap(76, line('M22 13v6h32v-6')),
  Shift: () => cap(58, line('M15 8l-7 8h4v5h6v-5h4Z', INK, 2) + text(39, 15.5, 'Shift', 15)),
  'R Shift': () => cap(70, line('M15 8l-7 8h4v5h6v-5h4Z', INK, 2) + text(45, 15.5, 'R Shift', 14)),
  Tab: () => cap(56, line('M8 15h11m-4-4 4 4-4 4M22 10v10') + text(39, 15.5, 'Tab', 15)),
  Enter: () => cap(62, line('M21 9v7H9m4-4-4 4 4 4') + text(42, 15.5, 'Enter', 14)),
};
function key(name) {
  if (name in ARROW) return cap(32, arrow(16, 15, ARROW[name]));
  if (WIDE[name]) return WIDE[name]();
  const w = name.length < 2 ? 32 : Math.round(16 + name.length * 8.5);
  return cap(w, text(w / 2, 15.5, escape(name), name.length < 2 ? 19 : 15));
}
/** the four direction keys, as they sit under the hand */
function cluster([u, l, d, r]) {
  const k = (x, y, s) => `<rect x="${x}" y="${y}" width="17" height="15" rx="3.5" fill="${EDGE}" stroke="${INK}" stroke-width="1.6"/>${s in ARROW ? `<path d="M0-4 4 3H-4Z" fill="${INK}" transform="translate(${x + 8.5} ${y + 7.5}) rotate(${ARROW[s]})"/>` : text(x + 8.5, y + 8, escape(s), 12)}`;
  return `<svg viewBox="0 0 55 32" width="${55 / 32 * 1.25}em" height="1.25em" aria-hidden="true">${k(19, 0, u)}${k(1, 16, l)}${k(19, 16, d)}${k(37, 16, r)}</svg>`;
}
/** button: 0 left, 1 wheel, 2 right, 3 and 4 the thumb buttons, -1 the mouse being moved */
function mouse(button) {
  const lit = i => button === i ? LIT : EDGE, body = `<path d="M4 13C4 5 8 2 13 2s9 3 9 11v7c0 7-4 10-9 10S4 27 4 20Z" fill="${EDGE}"/><path d="M4 14V13C4 5 8 2 13 2v12Z" fill="${lit(0)}"/><path d="M22 14V13C22 5 18 2 13 2v12Z" fill="${lit(2)}"/>`
    + line('M4 14h18M13 2v12', INK, 1.6) + `<path d="M4 13C4 5 8 2 13 2s9 3 9 11v7c0 7-4 10-9 10S4 27 4 20Z" fill="none" stroke="${INK}" stroke-width="2"/><rect x="10.5" y="5" width="5" height="8" rx="2.5" fill="${button === 1 ? LIT : '#8d8494'}" stroke="${INK}" stroke-width="1.4"/>`;
  if (button === -1) return svg(44, `<g transform="translate(9)">${body}</g>` + line('M7 12 2 16l5 4M37 12l5 4-5 4', EDGE, 2.6), 1.2);
  if (button > 2) return svg(26, body + `<rect x="1" y="${button === 3 ? 19 : 14}" width="6" height="5" rx="2" fill="${LIT}" stroke="${INK}" stroke-width="1.4"/>`, 1.25);
  return svg(26, body, 1.25);
}
const disc = body => svg(32, `<circle cx="16" cy="16" r="14.5" fill="${INK}" stroke="${EDGE}" stroke-width="2.2"/>${body}`);
const FACE = { A: '#79d35a', B: '#ff6a5a', X: '#59a8ff', Y: '#ffd23f' };
const SHAPE = {
  '✕': line('M10 10l12 12M22 10 10 22', '#8fb4ff', 3), '○': `<circle cx="16" cy="16" r="7.5" fill="none" stroke="#ff7d7d" stroke-width="3"/>`,
  '□': `<rect x="9.5" y="9.5" width="13" height="13" fill="none" stroke="#f29ad8" stroke-width="3"/>`, '△': line('M16 8 24.5 22.5h-17Z', '#5fe0c0', 3),
};
const bumper = n => svg(44, `<path d="M3 25v-9C3 8 12 6 24 6h13c3 0 5 2 5 5v14Z" fill="${EDGE}" stroke="${INK}" stroke-width="2"/>${text(23, 17, n)}`);
const trigger = n => svg(34, `<path d="M5 30c0-18 3-28 13-28 8 0 11 8 11 28Z" fill="${EDGE}" stroke="${INK}" stroke-width="2"/>${text(17.5, 19, n)}`);
const stick = (s, click) => disc(`<circle cx="16" cy="${click ? 18 : 16}" r="9" fill="${EDGE}"/>${text(16, (click ? 18 : 16) + .5, s, 13)}${click ? `<path d="M11 3h10l-5 6Z" fill="${LIT}"/>` : ''}`);
const dpad = way => svg(32, `<path d="M11 2h10v9h9v10h-9v9H11v-9H2V11h9Z" fill="${INK}" stroke="${EDGE}" stroke-width="2"/>${arrow(16, 16, 0, 'none')}${{ '▲': '<rect x="12" y="3" width="8" height="10"', '▼': '<rect x="12" y="19" width="8" height="10"', '◀': '<rect x="3" y="12" width="10" height="8"', '▶': '<rect x="19" y="12" width="10" height="8"' }[way]} rx="2" fill="${LIT}"/>`);
function padButton(name) {
  if (name in FACE) return disc(text(16, 16.5, name, 20, FACE[name]));
  if (SHAPE[name]) return disc(SHAPE[name]);
  if (/^[LR](B|1)$/.test(name)) return bumper(name);
  if (/^[LR](T|2)$/.test(name)) return trigger(name);
  if (/^[LR]S$/.test(name)) return stick(name[0]);
  if (/^[LR]3$/.test(name)) return stick(name[0], true);
  if (name in ARROW) return dpad(name);
  if (name === 'Menu' || name === 'Options') return disc(line('M9 10.5h14M9 16h14M9 21.5h14', EDGE));
  if (name === 'View' || name === 'Share') return disc(`<g fill="none" stroke="${EDGE}" stroke-width="2"><rect x="8" y="9" width="11" height="9"/><rect x="13" y="14" width="11" height="9" fill="${INK}"/></g>`);
  return key(name);
}
const MOUSE = { LMB: 0, MMB: 1, RMB: 2, 'Mouse 4': 3, 'Mouse 5': 4, Mouse: -1 };
function one(name, dev) {
  if (dev !== 'kb') return padButton(name);
  if (name in MOUSE) return mouse(MOUSE[name]);
  const dirs = /^\S{4}$/.test(name) && /^[A-Z▲▼◀▶]+$/.test(name) ? [...name] : null;
  return dirs ? cluster(dirs) : key(name);
}
/** every drawing in a label: "RB + X Y B", "1 2 3", "LMB" */
export function glyph(label, dev) {
  if (!label || label === '–' || dev === 'touch') return escape(label || '');
  if (label in MOUSE || label === 'R Shift' || label.startsWith('Mouse ')) return one(label, dev);
  return label.split(' + ').map(part => part.split(' ').map(n => one(n, dev)).join('')).join('<i>+</i>');
}
/** a whole hint. Touch screens keep the word */
export const kbd = (label, dev) => dev === 'touch' || !label || label === '–' ? `<kbd>${escape(label || '')}</kbd>` : `<kbd class="g" aria-label="${escape(label)}">${glyph(label, dev)}</kbd>`;
/** the same, into a <kbd> already on the page */
export function paintKbd(e, label, dev) {
  const draw = dev !== 'touch' && !!label && label !== '–'; e.classList.toggle('g', draw);
  if (draw) { e.setAttribute('aria-label', label); e.innerHTML = glyph(label, dev); } else { e.removeAttribute('aria-label'); e.textContent = label || ''; }
}
