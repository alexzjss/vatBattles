// The controls screen: every action with its buttons, for keyboard and mouse or for a controller. Bindings themselves live in core/binds.js.
import { BINDS, LABELS, PLACES, nameOf, rebind, unbind, restore, bindable } from '../core/binds.js';
import { glyph } from './glyph.js';
const $ = s => document.querySelector(s);
const NAME = { jump: 'Jump (open world), dodge elsewhere', sprint: 'Run, hold (open world)', goU: 'Move forward', goD: 'Move back', goL: 'Move left', goR: 'Move right', light: 'Light attack', heavy: 'Heavy attack, hold to charge', parry: 'Parry', dodge: 'Dodge, twice to rush', skill: 'Special, held for equipped skills', slot0: 'Skill 1', slot1: 'Skill 2', slot2: 'Skill 3', aim: 'Aim a rifle, rope or pickaxe', grab: 'Grab', charge: 'Charge aura, hold', ult: 'Ultimate, full aura', awaken: 'Transform', assist0: 'First partner, hold to switch', assist1: 'Second partner, hold to switch', lock: 'Lock on', flask: 'Drink the flask (open world)', map: 'Map (open world)', pause: 'Pause' };
const TOUCH = [['move', 'Move'], ['look', 'Camera'], ['light', 'Light attack'], ['heavy', 'Heavy attack, hold to charge'], ['parry', 'Parry'], ['dodge', 'Dodge, twice to rush; hold to run in the open world'], ['jump', 'Jump (open world)'], ['slots', 'Equipped skills'], ['aim', 'Aim a rifle, rope or pickaxe; heavy swaps'], ['grab', 'Grab'], ['charge', 'Charge aura, hold'], ['ult', 'Ultimate, full aura'], ['awaken', 'Transform'], ['assist0', 'First partner, hold to switch'], ['assist1', 'Second partner, hold to switch'], ['lock', 'Lock on'], ['pause', 'Pause']];
const short = a => NAME[a].split(',')[0], WAIT = 6;
export class Controls {
  constructor(front) { this.front = front; this.set = 'kb'; this.wait = null; }
  get g() { return this.front.g; }
  get touch() { return this.g.hud.dev === 'touch'; }
  /** button names follow the controller in hand; without one, Xbox */
  get dev() { return this.set === 'kb' ? 'kb' : this.g.input.pad && this.g.input.kind(this.g.input.pad) === 'ps' ? 'ps' : 'xbox'; }
  open() { this.stop(); this.set = ['xbox', 'ps'].includes(this.g.hud.dev) ? 'pad' : 'kb'; this.say(''); this.draw(this.touch ? null : `[data-tab=${this.set}]`); }
  device() { if (!this.wait) this.draw(); }
  say(t, warn) { const e = $('#cn'); e.textContent = t || (this.touch ? 'Buttons appear on the screen during a fight.' : 'Choose a button to change it.'); e.classList.toggle('w', !!warn); }
  draw(to) {
    const f = this.front, d = f.f?.isConnected ? f.f.dataset : {}, key = to || (d.bind ? `[data-bind="${d.bind}"]` : d.tab ? `[data-tab=${d.tab}]` : d.reset ? '[data-reset]' : null), S = this.set, dev = this.dev, top = $('#cl').scrollTop;
    $('#ctabs').innerHTML = this.touch ? '' : [['kb', 'Keyboard and mouse'], ['pad', 'Controller']].map(([k, n]) => `<button data-tab="${k}" class="${k === S ? 's' : ''}">${n}</button>`).join('') + '<button data-reset="1">Restore defaults</button>';
    $('#cl').classList.toggle('t', this.touch);
    $('#cl').innerHTML = this.touch ? TOUCH.map(([k, n]) => `<div><kbd>${LABELS.touch[k]}</kbd>${n}</div>`).join('')
      : (S === 'pad' ? `<div><span>Move and camera</span><em>Sticks</em></div>` : '') + Object.keys(BINDS[S]).map(a => `<div class="${BINDS[S][a].every(v => v == null) ? 'no' : ''}"><span>${NAME[a]}</span>${Array.from({ length: PLACES[S] }, (_, i) => { const v = BINDS[S][a][i], w = this.wait && this.wait.a === a && this.wait.i === i; return `<button data-bind="${a}:${i}" class="${w ? 'w' : ''}" aria-label="${short(a)}, ${v == null ? 'empty' : nameOf(v, dev)}">${w ? 'Press' : v == null ? '+' : glyph(nameOf(v, dev), dev)}</button>`; }).join('')}</div>`).join('');
    $('#cl').scrollTop = top; f.focus(key ? $('#controls ' + key) : null, 1);
  }
  press(d) {
    if (d.tab) { this.set = d.tab; this.say(''); this.draw(); }
    else if (d.reset) { restore(this.set); this.changed(); this.say(this.set === 'kb' ? 'Keyboard and mouse are back to the defaults.' : 'The controller is back to the defaults.'); }
    else if (d.bind) { const [a, i] = d.bind.split(':'); this.listen(a, +i); }
  }
  /** what the menu's own buttons do here before anything else. true = handled */
  act(k) {
    if (k === 'tab' && !this.touch) { this.set = this.set === 'kb' ? 'pad' : 'kb'; this.g.audio.ui(0); this.say(''); this.draw(`[data-tab=${this.set}]`); return true; }
    if (k !== 'clear') return false; const b = this.front.f?.dataset.bind; if (!b) return true; const [a, i] = b.split(':'); if (BINDS[this.set][a][i] == null) return true;
    if (unbind(this.set, a, +i)) { this.g.audio.ui(2); this.changed(); this.say(''); } else this.say(`${short(a)} needs at least one button.`, 1); return true;
  }
  /** the next button pressed takes this place */
  listen(a, i) {
    const I = this.g.input; this.stop(); if (this.set === 'pad' && !I.pad) return this.say('Connect a controller and press any button on it first.', 1); this.wait = { a, i }; this.draw();
    this.say(this.set === 'kb' ? `Press a key or mouse button for ${short(a)}. Esc cancels.` : `Press a controller button for ${short(a)}. Esc on the keyboard cancels.`);
    I.capture = (from, v) => {
      if (from === 'kb' && v === 'Escape') { this.end(); return this.say(''); } if (from !== this.set) return; if (!bindable(from, v)) return this.say('That key belongs to the browser or the menus. Press another one.', 1);
      const { from: was, empty } = rebind(this.set, a, i, v), n = nameOf(v, this.dev); this.end(); this.g.audio.ui(1);
      if (!was) this.say(`${short(a)} is now on ${n}.`); else if (empty) this.say(`${n} was ${short(was)}, which now has no button.`, 1); else { const now = BINDS[this.set][was].filter(q => q != null).map(q => nameOf(q, this.dev)).join(' and '); this.say(`${n} was ${short(was)}, which is now on ${now}.`, 1); }
    };
    this.timer = setTimeout(() => { this.end(); this.say(''); }, WAIT * 1000);
  }
  stop() { clearTimeout(this.timer); this.g && (this.g.input.capture = null); this.wait = null; }
  end() { this.stop(); this.changed(); }
  /** every hint on screen says the new name */
  changed() { this.g.hud.device(this.g.hud.dev); this.draw(); }
}
