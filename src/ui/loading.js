// What is on screen while something is being fetched or built: a full page with both fighters before a battle, and a small sign on the character screen.
import { BOSSES } from '../combat/bosses.js'; import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { splash } from '../characters/roster.js'; import { LABELS } from '../core/input.js'; import { paint, sleep } from '../core/pace.js';
import { kbd } from './glyph.js';
const $ = s => document.querySelector(s);
/** functions, because the button names change with the device and with what the player assigned */
const TIPS = [
  () => `A primeira esquiva é a que mais protege. Espere um segundo antes da próxima.`,
  () => `Cada esquiva seguida gasta mais estamina e protege menos.`,
  () => `Alguns chefes seguram o golpe para pegar a esquiva adiantada. Olhe o brilho, não o braço.`,
  () => `Esquive o tempo todo e o chefe começa a perseguir você.`,
  L => `Aperte ${L.parry} logo antes do impacto para uma aparada perfeita.`,
  () => `Apare várias vezes para encher a barra sob a vida dele. Cheia, a guarda quebra.`,
  L => `${L.light} é o golpe rápido, ${L.heavy} o pesado. Os combos misturam os dois.`,
  L => `${L.light}, ${L.light}, uma pausa e ${L.light}: o terceiro golpe muda.`,
  () => 'No meio de uma finalização, chame um parceiro: ele assume e continua o combo.',
  L => `${L.lock} trava a mira no oponente, ou solta.`,
  L => `Segure ${L.charge} para carregar aura quando sobrar fôlego.`,
  L => `O supremo exige o Zênite: com a aura cheia, segure ${L.charge} e golpeie com ${L.ult} antes que acabe.`,
  () => `Todos os botões podem ser trocados em Controles.`,
  () => `Perdeu uma batalha longa? Dá para tentar de novo da fase em que parou.`,
];
/** the page stays up at least this long, in seconds: less than that is a flicker */
const LEAST = .6;
export class Loading {
  constructor(g) { this.g = g; this.on = false; this.n = Math.random() * TIPS.length | 0; this.jobs = {}; }
  /** the full page: hero on the left, opponent on the right */
  async open(hero, foe) {
    this.sign(); const v = $('#wait'), B = BOSSES[foe], S = v.style, set = (q, id, name) => { splash($(q + ' img'), id); $(q + ' b').textContent = name; }; set('#wait .p', hero, HEROES[hero].name); set('#wait .c', foe, B.name); S.setProperty('--me', PAL[hero].b); S.setProperty('--vs', B.vs); S.setProperty('--vsk', Math.min(1, 7.5 / B.name.length));
    const dev = LABELS[this.g.hud.dev] ? this.g.hud.dev : 'kb', L = dev === 'touch' ? LABELS.touch : Object.fromEntries(Object.entries(LABELS[dev]).map(([k, n]) => [k, kbd(n, dev)])); $('#waitp').innerHTML = TIPS[this.n++ % TIPS.length](L); this.step(0, 'Carregando'); v.classList.remove('off'); v.classList.add('on'); this.on = true; this.since = performance.now(); await sleep(240); await paint();
  }
  /** k: 0..1 */
  async step(k, text) { if (text) $('#waitt').textContent = text; $('#waitb').style.transform = `scaleX(${k})`; $('#wait .bar').setAttribute('aria-valuenow', Math.round(k * 100)); if (this.on) await paint(); }
  async close(now) { if (!this.on) return; const v = $('#wait'), left = LEAST * 1000 - (performance.now() - this.since); if (!now && left > 0) await sleep(left); this.on = false; v.classList.add('off'); v.classList.remove('on'); }
  /** the small sign. key: which side is busy; no name: that side is done; no key: nothing is loading any more */
  sign(key, name) { if (!key) this.jobs = {}; else if (name) this.jobs[key] = name; else delete this.jobs[key]; const all = Object.values(this.jobs), e = $('#busy'); if (all.length) e.lastChild.textContent = 'Carregando ' + all.join(' e '); e.classList.toggle('on', !!all.length); }
}
