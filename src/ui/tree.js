// The skill tree, laid out as the one of Black Myth: Wukong (the composition, never its art): the heroes on a stroke of paper across
// the top, three groups of round nodes tied by threads, and at the right the one in question, with the paper button that is HELD to
// awaken it. The "Habilidades" tab of the character sheet (equip.js), wherever the sheet is opened; dressed by tree.css.
import './tree.css';
import { HEROES } from '../combat/tuning.js'; import { TREE, closed, knows, learn } from '../combat/wild/progress.js'; import { load } from '../combat/wild/save.js';
import { icon } from './icons.js'; import { mark } from './marks.js'; import { kbd } from './glyph.js'; import { LABELS } from '../core/input.js';

/** seconds a button is held before the point is spent */
const HOLD = .7;
const GROUPS = [['Artes', 17.6], ['Combate', 37], ['Sobrevivência', 56]];
/** where each node sits, in hundredths of the screen. Whoever is not here (a hero's own art) takes the empty place under Mão Pesada */
const AT = { art2: [17.6, 35], art3: [17.6, 55], might: [37, 35], breaker: [32.4, 55], grit: [51.4, 35], stand: [51.4, 55], bond: [60.6, 35], entrance: [60.6, 55] }, OWN = [41.6, 55];
const at = k => AT[k] || OWN;

export function draw(body, { id, o, g, heroes, names }) {
  const P = load(), N = names, links = N.flatMap(k => (TREE[k].need || []).map(q => [q, k]));
  body.innerHTML = `<div class="tree"><h1>Árvore</h1>
    <nav class="ttabs">${heroes.map((h, i) => `<button data-who="${i}" class="${h === id ? 'on' : ''}">${HEROES[h].name}</button>`).join('')}</nav>
    ${o.camp ? `<p class="tpts">${mark('tree')}<b>${P.pts}</b> ${P.pts === 1 ? 'ponto' : 'pontos'}</p>` : ''}
    <div class="tmap">${GROUPS.map(([n, x]) => `<h2 style="left:${x}%">${n}</h2>`).join('')}
    <svg class="threads" viewBox="0 0 100 100" preserveAspectRatio="none">${links.map(([a, b]) => { const [x, y] = at(a), [u, v] = at(b); return `<path class="${knows(id, b) ? 'lit' : ''}" d="M${x} ${y}C${x} ${y + 11} ${u} ${v - 11} ${u} ${v}"/>`; }).join('')}</svg>
    ${N.map(k => { const [x, y] = at(k), got = knows(id, k), why = closed(id, k), wait = TREE[k].need && !knows(id, TREE[k].need[0]); return `<button data-n="${k}" class="tn ${got ? 'got' : wait ? 'shut' : why ? 'poor' : 'can'}${TREE[k].cost > 1 ? ' key' : ''}" style="left:${x}%;top:${y}%" aria-label="${TREE[k].name}">${icon('t_' + k)}<span>${'<i></i>'.repeat(TREE[k].cost)}</span></button>`; }).join('')}
    </div><div class="tside"></div>
    <p class="tfoot">${g.hud.dev === 'touch' || heroes.length < 2 ? '' : `<span>${kbd(LABELS[g.hud.dev].tab, g.hud.dev)} próximo herói</span>`}<button data-click="back">Voltar</button></p></div>`;
}

/** the words about one node, at the right */
export function tell(body, { id, o, g }, k) {
  const side = body.querySelector('.tside'), N = TREE[k]; if (!side || !N) return;
  body.querySelectorAll('.tn').forEach(b => b.classList.toggle('sel', b.dataset.n === k));
  const P = load(), got = knows(id, k), why = closed(id, k), dev = g.hud.dev, key = dev === 'touch' ? '' : kbd(dev === 'kb' ? 'Enter' : dev === 'ps' ? '✕' : 'A', dev);
  side.innerHTML = `<h3>${N.name}</h3><figure>${icon('t_' + k)}</figure><p>${N.text}</p><div class="tb">${got ? '<p class="done">Aprendido</p>' : o.camp ? `<p class="tcost">${mark('tree')}<span>Pontos</span><b class="${P.pts < N.cost ? 'short' : ''}">${P.pts} / ${N.cost}</b></p>${why ? `<p class="why">${why}</p>` : ''}<button class="awake${why ? ' off' : ''}" data-awake="${k}"><i></i>${key}<b>Segure para despertar</b></button>` : `<p class="tcost">${mark('tree')}<span>Custa</span><b>${N.cost}</b></p><p class="why">Aprende-se nas fogueiras do mundo aberto.</p>`}</div>`;
}

let busy = 0;
/** the point is spent only if the button stays down for the whole stroke: there is no taking it back. done(learnt) */
export function hold(body, { id, o, g }, k, done, pointer) {
  if (busy) return; if (!o.camp || closed(id, k)) { if (o.camp && !knows(id, k)) g.audio.ui(2); return; }
  const input = g.input, down = () => pointer ? pointer.down : ['Enter', 'Space', 'NumpadEnter'].some(c => input.keys.has(c)) || !!input.pad?.buttons[0]?.pressed;
  if (!down()) return; const t0 = performance.now(), node = body.querySelector(`[data-n="${k}"]`); busy = 1; g.audio.tone(130, 260, HOLD, .09, 'sine', { wet: .5 });
  const fill = v => { body.querySelector(`[data-awake="${k}"]`)?.style.setProperty('--hold', v); node?.style.setProperty('--hold', v); };
  const step = now => {
    const v = Math.min(1, (now - t0) / 1000 / HOLD); if (!node.isConnected || !down()) { busy = 0; return fill(0); }
    fill(v); if (v < 1) return requestAnimationFrame(step); busy = 0; done(learn(id, k));
  };
  requestAnimationFrame(step);
}
