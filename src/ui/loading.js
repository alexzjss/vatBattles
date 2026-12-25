// What is on screen while something is being fetched or built. One page for every wait (the start of the game and every battle), laid out like the
// loading screen of Breath of the Wild: pale above, black below, a tip with its title astride the line between them, how the group stands in the
// corner, the weapons of the group as silhouettes on the horizon, our mark and the turning dots. And a small sign on the character screen.
import { HEROES } from '../combat/tuning.js'; import { ITEMS, loadout } from '../combat/gear.js'; import { load, TEAM } from '../combat/wild/save.js'; import { level } from '../combat/wild/progress.js'; import { LABELS } from '../core/input.js'; import { paint, sleep } from '../core/pace.js';
import { silhouette } from './icons.js'; import { mark } from './marks.js';
import { kbd } from './glyph.js';
const $ = s => document.querySelector(s);
/** [title, text]; the text is a function, because the button names change with the device and with what the player assigned */
const TIPS = [
  ['A primeira esquiva', () => `A primeira esquiva é a que mais protege. Espere um segundo antes da próxima.`],
  ['Fôlego', () => `Cada esquiva seguida gasta mais estamina e protege menos.`],
  ['Golpes atrasados', () => `Alguns chefes seguram o golpe para pegar a esquiva adiantada. Espere o braço descer.`],
  ['Fuga demais', () => `Esquive o tempo todo e o chefe começa a perseguir você.`],
  ['Aparada perfeita', L => `Aperte ${L.parry} logo antes do impacto para uma aparada perfeita.`],
  ['Quebra de guarda', () => `Apare várias vezes para encher a barra sob a vida dele. Cheia, a guarda quebra.`],
  ['Combos', L => `${L.light} é o golpe rápido, ${L.heavy} o pesado. Os combos misturam os dois.`],
  ['A pausa no golpe', L => `${L.light}, ${L.light}, uma pausa e ${L.light}: o terceiro golpe muda.`],
  ['Passar a vez', () => 'No meio de uma finalização, chame um parceiro: ele assume e continua o combo.'],
  ['Travar a mira', L => `${L.lock} trava a mira no oponente, ou solta.`],
  ['Aura', L => `Segure ${L.charge} para carregar aura quando sobrar fôlego.`],
  ['O supremo', L => `O supremo exige o Zênite: com a aura cheia, segure ${L.charge} e golpeie com ${L.ult} antes que acabe.`],
  ['Seus botões', () => `Todos os botões podem ser trocados em Controles.`],
  ['Batalhas longas', () => `Perdeu uma batalha longa? Dá para tentar de novo da fase em que parou.`],
];
/** the page stays up at least this long, in seconds: less than that is a flicker */
const LEAST = .6;
const FLASK = full => `<svg class="fl${full ? '' : ' no'}" viewBox="0 0 24 28" aria-hidden="true"><path d="M8 1h8v3h-1.5v5C19 11 22 14 22 18.5 22 24 17.5 27 12 27S2 24 2 18.5C2 14 5 11 9.5 9V4H8z"/></svg>`;
export class Loading {
  constructor(g) {
    this.g = g; this.on = false; this.n = Math.random() * TIPS.length | 0; this.jobs = {}; this.page = null;
    addEventListener('click', e => { if (e.target.closest?.('.ld-next')) this.tip(); });
    addEventListener('keydown', e => { if (this.page && !e.repeat && ['Enter', 'Space', 'KeyE'].includes(e.code)) this.tip(); });
  }
  /** the next tip on the page that is up */
  tip() {
    if (!this.page) return; const [title, text] = TIPS[this.n++ % TIPS.length], dev = LABELS[this.g.hud.dev] ? this.g.hud.dev : 'kb', L = dev === 'touch' ? LABELS.touch : Object.fromEntries(Object.entries(LABELS[dev]).map(([k, n]) => [k, kbd(n, dev)]));
    $(this.page + ' .ld-title').textContent = title; $(this.page + ' .ld-text').innerHTML = text(L); $(this.page + ' .ld-next').innerHTML = 'Próxima dica ' + (dev === 'touch' ? '' : L.confirm || '');
  }
  /** fills a page: how the group stands, the weapons of whoever goes, a tip. Watches the pad while it is up */
  dress(page, team) {
    this.page = page; const S = load(), lead = TEAM.includes(team[0]) ? team[0] : null, row = (n, k, name) => `<p aria-label="${name}: ${n}">${n.toLocaleString('pt-BR')} ${mark(k)}</p>`;
    $(page + ' .ld-stat').innerHTML = `<p class="fls" aria-label="Frascos: ${S.flask} de ${S.flasks}">${Array.from({ length: S.flasks }, (_, i) => FLASK(i < S.flask)).join('')}</p>` + (lead ? row(level(lead), 'level', 'Nível') : '') + row(S.pts, 'tree', 'Pontos') + row(S.souls, 'souls', 'Almas');
    $(page + ' .ld-arms').innerHTML = team.map(id => { const w = (TEAM.includes(id) || HEROES[id]?.guest) && loadout(id)?.weapon; return w ? silhouette(ITEMS[w].icon) : ''; }).join('');
    this.tip(); let was = true; const pad = () => { if (this.page !== page) return; let down = false; try { down = [...navigator.getGamepads?.() || []].some(p => p?.buttons[0]?.pressed); } catch { } if (down && !was) this.tip(); was = down; requestAnimationFrame(pad); }; pad();
  }
  /** the page the game starts behind */
  boot() { this.dress('#load', TEAM); }
  /** team: who goes into the battle, the one in front first */
  async open(team) {
    this.sign(); const v = $('#wait'); this.dress('#wait', team); this.step(0, 'Carregando'); v.classList.remove('off'); v.classList.add('on'); this.on = true; this.since = performance.now(); await sleep(240); await paint();
  }
  /** k: 0..1 */
  async step(k, text) { if (text) $('#waitt').textContent = text; $('#waitb').style.transform = `scaleX(${k})`; $('#wait .bar').setAttribute('aria-valuenow', Math.round(k * 100)); if (this.on) await paint(); }
  async close(now) { if (!this.on) return; const v = $('#wait'), left = LEAST * 1000 - (performance.now() - this.since); if (!now && left > 0) await sleep(left); this.on = false; this.page = null; v.classList.add('off'); v.classList.remove('on'); }
  /** the small sign. key: which side is busy; no name: that side is done; no key: nothing is loading any more */
  sign(key, name) { if (!key) this.jobs = {}; else if (name) this.jobs[key] = name; else delete this.jobs[key]; const all = Object.values(this.jobs), e = $('#busy'); if (all.length) e.lastChild.textContent = 'Carregando ' + all.join(' e '); e.classList.toggle('on', !!all.length); }
}
