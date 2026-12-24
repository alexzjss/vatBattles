// What is on screen while something is being fetched or built: a full page with both fighters before a battle, and a small sign on the character screen.
import { BOSSES } from '../combat/bosses.js'; import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { splash } from '../characters/roster.js'; import { LABELS } from '../core/input.js'; import { paint, sleep } from '../core/pace.js';
import { kbd } from './glyph.js';
const $ = s => document.querySelector(s);
/** functions, because the button names change with the device and with what the player assigned */
const TIPS = [
  () => `The first dodge protects you best. Pause for a second before the next one.`,
  () => `Each dodge in a row costs more stamina and protects less.`,
  () => `Some bosses hold a blow back to catch an early dodge. Watch the flash, not the arm.`,
  () => `Dodge all the time and the boss will start to chase you.`,
  L => `Press ${L.parry} just before a blow lands for a perfect parry.`,
  () => `Parry again and again to fill the bar under his health. When it is full, his guard breaks.`,
  L => `${L.light} is the fast attack, ${L.heavy} the heavy one. Combos can mix both.`,
  L => `${L.lock} locks the camera on your opponent, or frees it.`,
  L => `Hold ${L.charge} to charge aura when there is room to breathe.`,
  L => `The ultimate needs the Zenith: with a full aura, hold ${L.charge}, then strike with ${L.ult} before it runs out.`,
  () => `Every button can be changed under Controls.`,
  () => `Lost a long battle? You can try again from the phase you reached.`,
];
/** the page stays up at least this long, in seconds: less than that is a flicker */
const LEAST = 1.4;
export class Loading {
  constructor(g) { this.g = g; this.on = false; this.n = Math.random() * TIPS.length | 0; this.jobs = {}; }
  /** the full page: hero on the left, opponent on the right */
  async open(hero, foe) {
    this.sign(); const v = $('#wait'), B = BOSSES[foe], S = v.style, set = (q, id, name) => { splash($(q + ' img'), id); $(q + ' b').textContent = name; }; set('#wait .p', hero, HEROES[hero].name); set('#wait .c', foe, B.name); S.setProperty('--me', PAL[hero].b); S.setProperty('--vs', B.vs); S.setProperty('--vsk', Math.min(1, 7.5 / B.name.length));
    const dev = LABELS[this.g.hud.dev] ? this.g.hud.dev : 'kb', L = dev === 'touch' ? LABELS.touch : Object.fromEntries(Object.entries(LABELS[dev]).map(([k, n]) => [k, kbd(n, dev)])); $('#waitp').innerHTML = TIPS[this.n++ % TIPS.length](L); this.step(0, 'Loading'); v.classList.remove('off'); v.classList.add('on'); this.on = true; this.since = performance.now(); await sleep(420); await paint();
  }
  /** k: 0..1 */
  async step(k, text) { if (text) $('#waitt').textContent = text; $('#waitb').style.transform = `scaleX(${k})`; $('#wait .bar').setAttribute('aria-valuenow', Math.round(k * 100)); if (this.on) await paint(); }
  async close(now) { if (!this.on) return; const v = $('#wait'), left = LEAST * 1000 - (performance.now() - this.since); if (!now && left > 0) await sleep(left); this.on = false; v.classList.add('off'); v.classList.remove('on'); }
  /** the small sign. key: which side is busy; no name: that side is done; no key: nothing is loading any more */
  sign(key, name) { if (!key) this.jobs = {}; else if (name) this.jobs[key] = name; else delete this.jobs[key]; const all = Object.values(this.jobs), e = $('#busy'); if (all.length) e.lastChild.textContent = 'Loading ' + all.join(' and '); e.classList.toggle('on', !!all.length); }
}
