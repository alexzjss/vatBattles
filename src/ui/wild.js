// The pages of the open world, over the paused game: the camp, the forge, the tree, equipment, the map that fills in as the land is walked, the pack. And the small things the HUD shows only here: souls, flask, what was just picked up.
// Panel is the task's `panel` (game.js): act(a) takes the keys while the game is paused and answers whether it used them.
// A page is { title, items, info, under }: items are the buttons (hud.menu), placed by class and style; under is what is painted behind them; info follows the focused one.
import { effectOf } from '../combat/wild/relics.js'; import { weaponCard } from './stats.js'; import { found as secretsFound } from '../combat/wild/secrets.js'; import { paintKbd } from './glyph.js'; import { LABELS } from '../core/input.js';
import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { ITEMS, loadout } from '../combat/gear.js'; import { TEAM, load, save, wipe } from '../combat/wild/save.js'; import { ATTR, raise, cost, level, TREE, tree, closed, learn, knows, MATS, MAKE, make, temper, step, plus, price, afford, weaponName, PRICE, worth, buyMat, sellMat, STOCK, buyWeapon, sellWeapon, WARES, buyRelic, seedPrice, buySeed } from '../combat/wild/progress.js'; import { HALF, ZMAX, NAMES } from '../world/wild/land.js'; import { PLACES, PORTS, at as worldAt, outside, nationAt } from '../world/wild/globe.js'; import { NACOES } from '../story/atlas.js'; import { chart, around, points, dot, badge } from './chart.js'; import { SPOTS } from '../world/wild/regions.js'; import { NOTES } from '../combat/wild/data.js'; import { face } from '../characters/roster.js'; import { mark } from './marks.js'; import { icon } from './icons.js';
const $ = q => document.querySelector(q), CELL = 36;
const NIGHT = 'À noite há mais sombras à solta, e certas coisas só andam nessa hora.';
const HOURS = [['morning', 'Manhã', 'Esperar a manhã', .32], ['dusk', 'Anoitecer', 'Esperar o anoitecer', .74], ['night', 'Noite', 'Esperar a noite', .92]];
/** relics are saved by their English names (combat/wild): only what is shown changes */
const RELICS = { 'Sorcerer\'s ward': 'Selo do feiticeiro', 'Charm of the hunt': 'Amuleto da caçada', 'Ring of the one who watched': 'Anel de quem observava', 'Salazar\'s spare key': 'Chave reserva de Salazar', 'Water that never froze': 'Água que nunca congelou', 'Snape wedding ring': 'Aliança dos Snape', 'Brass eyelid': 'Pálpebra de latão', 'Frozen lark': 'Cotovia congelada', 'Cracked halo': 'Auréola rachada', 'Golden splinter': 'Lasca dourada', 'Tooth of the first Snape': 'Dente do primeiro Snape', 'Violet ember': 'Brasa violeta', 'Coin from the still pool': 'Moeda do poço parado', 'Peg of the lord\'s lute': 'Cravelha do alaúde do senhor', 'String of the endless castle': 'Corda do castelo infinito', 'Knight\'s last breath': 'Último suspiro do cavaleiro', 'Velvet of the Antlered One': 'Veludo do Galhudo' };
const relic = r => RELICS[r] || r;
const SIGN = { souls: 'souls', steel: 'gear', bone: 'note', frost: 'spirit', horn: 'power', amber: 'ending' };
/* a line of a page's column: a small square for what it is, the words, and what goes at the far end */
const line = (name, end = '', sym = '') => `${sym ? `<i>${sym}</i>` : ''}<b>${name}</b>${end ? `<em>${end}</em>` : ''}`;
/** the mark of what was just picked up, from the words that announce it */
const found = t => { const m = Object.keys(MATS).find(k => t === MATS[k]), it = Object.keys(ITEMS).find(k => t === ITEMS[k].name); return m ? mark(SIGN[m]) : it ? icon(ITEMS[it].icon) : mark(/^almas$/i.test(t) ? 'souls' : /ponto/i.test(t) ? 'tree' : /semente/i.test(t) ? 'vigor' : load().relics.includes(t) ? 'ending' : 'note'); };
const at = (x, y, more = '') => `--x:${x};--y:${y};${more}`;
/* the flask beside the hero's ribbons: a glass vial, the liquid stepped by the doses, one mark per dose */
const VIAL = '<svg viewBox="0 0 40 112" aria-hidden="true"><clipPath id="vialc"><path d="M9 25l7-10h8l7 10v77l-5 6H14l-5-6Z"/></clipPath><path class="glass" d="M13 2h14v12l8 10v78l-6 8H11l-6-8V24l8-10Z"/><g clip-path="url(#vialc)"><g class="liq"><path class="body" d="M7 26c7-4 15 4 26 0v100H7Z"/><path class="top" d="M7 26c7-4 15 4 26 0"/></g></g><g class="marks"></g><path class="shine" d="M11 28v68"/><path class="cork" d="M12 2h16"/></svg><b></b><kbd></kbd>';
const coin = id => `<img src="${face(id)}" alt="" style="--c:${PAL[id].a}">`;
const card = (title, body = '') => `<h2>${title}</h2>${body}`;
const pips = (n, of, col = '') => `<span class="pips"${col ? ` style="--c:${col}"` : ''}>${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
let el, hud, vial, purse;
function build() {
  if (el) return; el = document.createElement('section'); el.id = 'wild'; el.className = 'scr'; el.innerHTML = '<div class="hd"><h1></h1><p class="pur"></p></div><div class="stage"><div class="board"><div class="under"></div><div id="wm"></div></div><div class="info"></div></div><p class="keys"></p>'; $('#pause').after(el);
  hud = document.createElement('div'); hud.id = 'purse'; hud.innerHTML = '<ul></ul>'; $('#hud').append(hud);
  vial = document.createElement('div'); vial.id = 'vial'; vial.innerHTML = VIAL; purse = document.createElement('div'); purse.id = 'souls'; purse.innerHTML = '<i></i><b></b><span>almas</span>'; $('#me .bars').append(vial, purse);
}
/** how much of the world each of the three maps shows: round the hero, his nation, everything */
const LEVELS = [['perto', 'Aqui perto', 'O chão em volta.'], ['nacao', 'A nação', 'A terra inteira onde estamos.'], ['mundo', 'O mundo', 'Todas as nações, como no mapa da campanha.']];
function frameOf(level, p) {
  const old = !outside(p.x, p.z);
  if (level === 'mundo') { const [x0, z0] = worldAt(-180, 84), [x1, z1] = worldAt(180, -90); return { key: 'mundo', W: 1200, H: 615, b: { x0, z0, x1, z1 }, o: { marks: false, roads: false } }; }
  if (level === 'nacao') { const id = old ? 'natureza' : nationAt(p.x, p.z), list = PLACES.filter(q => q.nacao === id); if (list.length) return { key: 'nacao:' + id, W: 750, H: 1000, b: around(list, .75, .1, 1400), o: { marks: false } }; }
  if (old) return { key: 'velha', W: 720, H: 1286, b: { x0: -HALF, z0: -HALF, x1: HALF, z1: ZMAX }, o: { marks: false } };
  const cx = Math.round(p.x / 500) * 500, cz = Math.round(p.z / 500) * 500; return { key: `perto:${cx}:${cz}`, W: 750, H: 1000, b: { x0: cx - 750, z0: cz - 1000, x1: cx + 750, z1: cz + 1000 }, o: { marks: false } };
}
/** the map opens the point under the mouse, or the one tapped */
function hover(c, pts) {
  const base = document.createElement('canvas'); base.width = c.width; base.height = c.height; base.getContext('2d').drawImage(c, 0, 0); let on = null;
  const show = (p, u) => { if (p === on) return; on = p; const x = c.getContext('2d'); x.drawImage(base, 0, 0); if (p) badge(x, p.a, p.d, p.kind, p.name, u); };
  c.onpointermove = c.onpointerdown = e => { const r = c.getBoundingClientRect(), u = 1 / Math.min(r.width / c.width, r.height / c.height), a = (e.clientX - r.left) * u, d = (e.clientY - r.top) * u; let best = null, bd = (e.pointerType === 'mouse' ? 12 : 22) * u; for (const p of pts) { const q = Math.hypot(p.a - a, p.d - d); if (q < bd) { bd = q; best = p; } } show(best, u); };
  c.onpointerleave = e => { if (e.pointerType === 'mouse') show(null); };
}
/** the flask beside the hero's ribbons: of the open world, and of every other battle (combat/trio.js) */
export function paintVial(flask, n, dev) {
  build(); const k = [flask, n, dev].join(); if (vial.dataset.shown === k) return; vial.dataset.shown = k;
  const q = c => vial.querySelector(c); vial.classList.toggle('empty', !flask); vial.setAttribute('aria-label', `Frasco: ${flask} de ${n}`); q('b').textContent = flask;
  q('.liq').style.transform = `translateY(${(flask ? (1 - flask / n) * 80 : 90).toFixed(1)}px)`;
  q('.marks').innerHTML = Array.from({ length: n - 1 }, (_, i) => { const y = (106 - (i + 1) * 80 / n).toFixed(1); return `<path d="M5 ${y}h9M26 ${y}h9"/>`; }).join('');
  paintKbd(q('kbd'), LABELS[dev].flask, dev);
}
export class Panel {
  constructor(task) { build(); this.T = task; this.g = task.g; this.at = null; this.who = task.g.player.id; this.feed = []; hud.hidden = false; document.body.classList.add('wild'); }
  // ---- opening and closing ----
  open(page, o = {}) { if (page === 'gear') return this.equipment(); const g = this.g; if (g.state === 'fight') { this.world = 1; g.audio.ui(1); g.pause(true); if (g.state !== 'pause') return; } else if (!this.at) this.world = 0; if (page !== this.at) this.mi = null; this.up = o.up; if (!this.at) this.who = g.player.id; this.at = page; g.hud.screen('wild'); this.draw(); }
  close() { this.at = null; el.classList.remove('on'); }
  back() { const g = this.g; if (this.up) { const u = this.up; return this.open(u, { up: u === 'rest' ? null : 'rest' }); } this.at = null; if (this.world) g.pause(false); else { g.state = g.ps; g.pause(true); } }
  act(a) {
    if (!this.at) return false; const H = this.g.hud;
    if (a === 'back' || a === 'pause' || a === 'map' && this.at === 'map') { this.g.audio.ui(0); this.back(); }
    else if (a === 'tab') this.turn(1);
    // left and right turn the page's tabs, except over the tree, which is walked in every direction
    else if ((a === 'left' || a === 'right') && this.at !== 'tree' && (this.heroPage || this.at === 'shop')) this.turn(a === 'left' ? -1 : 1);
    else if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm') H.act(1, true);
    return true;
  }
  /** the next hero, or the other side of the counter */
  turn(d) {
    if (this.heroPage) { this.who = TEAM[(TEAM.indexOf(this.who) + d + TEAM.length) % TEAM.length]; this.g.audio.ui(0); this.redo(); }
    else if (this.at === 'shop') { this.sell = !this.sell; this.mi = null; this.g.audio.ui(0); this.draw(); }
  }
  /** a setting changes sideways and is left up or down; among medallions the direction is followed on the screen */
  move(a) {
    const H = this.g.hud, n = this.items.length, side = a === 'left' || a === 'right', back = a === 'up' || a === 'left';
    if (this.items[H.mi]?.change) { if (side) return H.act(a === 'left' ? -1 : 1); return this.focus((H.mi + (back ? -1 : 1) + n) % n); }
    const L = [...el.querySelectorAll('#wm button')], mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(L[H.mi]); let best = -1, bd = 1e9;
    L.forEach((b, i) => { if (i === H.mi) return; const [u, v] = mid(b), d = (side ? u - x : v - y) * (back ? -1 : 1), c = Math.abs(side ? v - y : u - x); if (d < 4 || side && c > d * 1.6) return; if (d + c * 2 < bd) { bd = d + c * 2; best = i; } });
    this.focus(best < 0 ? (H.mi + (back ? -1 : 1) + n) % n : best);
  }
  /** moves the highlight without drawing again, so nothing moves under the mouse */
  focus(i, mouse) { const H = this.g.hud, L = el.querySelectorAll('#wm button'); if (i === H.mi) return; L[H.mi]?.classList.remove('f'); H.mi = this.mi = i; L[i].classList.add('f'); this.info(); if (!mouse) { L[i].scrollIntoView({ block: 'nearest' }); this.g.audio.ui(0); } }
  /** the equipment screen of the whole game (ui/equip.js), laid over the camp */
  equipment() { const g = this.g; g.front.lend('equip', { change: () => this.T.suit(), done: () => { g.hud.screen('wild'); this.redo(); } }); }
  sub(page) { this.open(page, { up: this.at }); }
  draw() {
    const P = this['p_' + this.at](), S = load(), H = this.g.hud; this.heroPage = !!P.heroes; el.dataset.p = this.at; el.querySelector('h1').textContent = P.title;
    el.querySelector('.pur').innerHTML = `<span>${mark('souls')}<b>${S.souls}</b> almas</span><span>${mark('tree')}<b>${S.pts}</b> ${S.pts === 1 ? 'ponto' : 'pontos'}</span>`;
    const tabs = P.heroes ? TEAM.map((id, i) => ({ cls: 'tab hero' + (id === this.who ? ' on' : ''), style: at(0, i), html: `${coin(id)}<b>${HEROES[id].name}<small>Nível ${level(id)}</small></b>`, go: () => { this.who = id; queueMicrotask(() => this.redo()); }, info: P.heroInfo })) : P.tabs || [];
    const items = tabs.concat(P.items, { cls: 'row out', style: at(0, P.items.length), html: `<b>${this.up ? 'Voltar' : this.at === 'rest' ? 'Levantar' : 'Fechar'}</b>`, go: () => this.back() }); this.items = items;
    const mi = Math.min(this.mi ?? tabs.length, items.length - 1); el.querySelector('.under').replaceChildren(); const u = typeof P.under === 'function' ? P.under() : P.under; if (u instanceof Node) el.querySelector('.under').append(u); else el.querySelector('.under').innerHTML = u || '';
    H.menu('#wm', items); H.mi = this.mi = mi; H.draw(); this.text = P.info; this.info();
    el.querySelector('.keys').textContent = H.dev === 'touch' || !(P.heroes || P.tabs) ? '' : `${H.dev === 'kb' ? 'Q' : 'RB'}: ${P.heroes ? 'próximo herói' : 'comprar ou vender'}`;
    $('#wm').onmouseover = e => { const b = e.target.closest('button'); if (b) this.focus(+b.dataset.i, 1); };
  }
  info(i = this.g.hud.mi) { const it = this.items[i], I = el.querySelector('.info'), t = (typeof it?.info === 'function' ? it.info() : it?.info) ?? (typeof this.text === 'function' ? this.text() : this.text) ?? ''; if (t instanceof Node) I.replaceChildren(t); else I.innerHTML = t; }
  redo() { this.mi = this.g.hud.mi; this.draw(); }
  no() { this.g.audio.ui(2); }
  // ---- pages ----
  /** at the fire: a plain column at the left, the three and the land left in sight */
  p_rest() {
    const S = load(), C = SPOTS.camps[S.camp];
    const list = [['level', 'Subir nível', 'Gaste almas para fortalecer um herói.'], ['tree', 'Habilidades', 'Gaste pontos em artes novas.'], ['gear', 'Equipamento', 'Armas, skills e ferramentas.'], ...(S.camp === 'start' ? [['forge', 'Forja', 'Faça as armas baterem mais forte.']] : []), ['travel', 'Viajar', 'Vá até qualquer acampamento já aceso.'], ['map', 'Mapa', 'O que já foi visto.'], ['pack', 'Mochila', 'Materiais, relíquias e anotações.'], ['time', 'Passar o tempo', NIGHT]];
    return { title: C.name, under: this.tally(), items: list.map(([k, n, text], i) => ({ cls: 'row', style: at(0, i), html: `<b>${n}</b>`, info: `<p>${text}</p>`, go: () => this.sub(k) })) };
  }
  /** a bench in a place under the land: what is carried can be changed there */
  p_bench() { return { title: 'Uma bancada', under: this.tally(), items: [{ cls: 'row', style: at(0, 0), html: '<b>Equipamento</b>', info: '<p>Armas, skills e ferramentas.</p>', go: () => this.sub('gear') }] }; }
  /** the hours that can be waited for */
  p_time() {
    return { title: 'Passar o tempo', under: this.tally(), items: HOURS.map(([k, n, title, to], i) => ({ cls: 'row', style: at(0, i), html: `<b>${n}</b>`, info: `<p>${title}. ${NIGHT}</p>`, go: () => { this.T.wait(to); this.g.audio.bell(); this.back(); } })) };
  }
  /** what is held, and what time it is, at the foot of the fire's pages */
  tally() {
    const S = load(), t = this.T.A.time ?? S.time, hour = t < .22 || t > .84 ? 'Noite' : t < .45 ? 'Manhã' : t < .66 ? 'Dia' : 'Anoitecer';
    return `<dl class="tally"><dt>Almas</dt><dd>${S.souls}</dd><dt>Pontos</dt><dd>${S.pts}</dd><dt>Frascos</dt><dd>${S.flask} / ${S.flasks}</dd><dt>Hora</dt><dd>${hour}</dd></dl>`;
  }
  p_level() {
    const id = this.who, S = load(), c = cost(id), K = Object.keys(ATTR), top = Math.max(10, ...K.map(k => S.at[id][k] + 1));
    /* the shape of the hero, and where the next level would take it */
    const radar = grow => { const q = (v, i) => { const r = 8 + 64 * v / top, a = i / K.length * Math.PI * 2; return `${(100 + Math.sin(a) * r).toFixed(1)},${(100 - Math.cos(a) * r).toFixed(1)}`; }, shape = add => K.map((k, i) => q(S.at[id][k] + (k === add ? 1 : 0), i)).join(' ');
      return `<svg class="radar" viewBox="0 0 200 200" style="--c:${PAL[id].a}">${[.25, .5, .75, 1].map(f => `<polygon class="web" points="${K.map((_, i) => q(top * f, i)).join(' ')}"/>`).join('')}${grow ? `<polygon class="next" points="${shape(grow)}"/>` : ''}<polygon class="now" points="${shape()}"/>${K.map((k, i) => `<g transform="translate(${100 + Math.sin(i / 4 * Math.PI * 2) * 86 - 9},${100 - Math.cos(i / 4 * Math.PI * 2) * 86 - 9}) scale(.38)" class="${k === grow ? 'grow' : ''}">${mark(k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}</svg>`; };
    const cost_ = `<p class="cost${S.souls < c ? ' short' : ''}">${mark('souls')}<b>${c}</b> almas para o nível ${level(id) + 1}${S.souls < c ? `, faltam ${c - S.souls}` : ''}</p>`;
    return { title: 'Subir nível', heroes: 1, heroInfo: radar() + cost_, items: K.map(k => ({ cls: 'row' + (S.souls < c ? ' dim' : ''), html: line(ATTR[k].name, `${S.at[id][k]} <u>→</u> ${S.at[id][k] + 1}`, mark(k)), info: radar(k) + `<p>${ATTR[k].text}</p>` + cost_, go: () => { if (raise(id, k)) { this.T.suit(); this.ok(); } else this.no(); this.redo(); } })) };
  }
  p_tree() {
    const id = this.who, N = tree(id), kids = k => N.filter(q => TREE[q].need?.[0] === k), depth = k => TREE[k].need ? 1 + depth(TREE[k].need[0]) : 0, X = {}; let n = 0;
    const place = k => { const C = kids(k); if (!C.length) return X[k] = n++; C.forEach(place); return X[k] = (X[C[0]] + X[C[C.length - 1]]) / 2; }; N.filter(k => !TREE[k].need).forEach(place);
    const px = k => (X[k] + .5) / n * 100, py = k => 20 + depth(k) * 46;
    const state = k => knows(id, k) ? 'got' : closed(id, k) ? 'shut' : 'can', sign = { art2: 'gear', art3: 'gear', might: 'power', breaker: 'duel', grit: 'vigor', stand: 'ending', bond: 'heroes', entrance: 'play', thunder: 'flash', rot: 'souls', tail: 'agility' };
    return { title: 'Habilidades', heroes: 1, heroInfo: card(HEROES[id].name, '<p>Escolha um nó para ver o que ele dá.</p>'),
      under: `<svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none">${N.filter(k => TREE[k].need).map(k => { const p = TREE[k].need[0], m = (py(p) + py(k)) / 2; return `<path class="${knows(id, k) ? 'got' : knows(id, p) ? 'can' : ''}" d="M${px(p)} ${py(p)}V${m}H${px(k)}V${py(k)}"/>`; }).join('')}</svg>`,
      items: N.map(k => ({ cls: 'node ' + state(k), style: at(px(k).toFixed(2), py(k)), html: `<i>${mark(state(k) === 'shut' && TREE[k].need && !knows(id, TREE[k].need[0]) ? 'lock' : sign[k])}</i><b>${TREE[k].name}</b><em>${knows(id, k) ? '✓' : TREE[k].cost}</em>`, info: () => card(TREE[k].name, `<p>${TREE[k].text}</p><p class="cost${state(k) === 'shut' ? ' short' : ''}">${mark('tree')}<b>${closed(id, k) || `${TREE[k].cost} de ${load().pts} pontos`}</b></p>`), go: () => { if (learn(id, k)) { this.T.suit(); this.ok(); } else this.no(); this.redo(); } })) };
  }
  /** what is carried, as tiles; with a price, what is missing is marked */
  mats(c) { const S = load(), keys = c ? Object.keys(c) : Object.keys(MATS); return `<ul class="mats">${keys.map(k => { const have = k === 'souls' ? S.souls : S.mats[k]; return `<li class="${c ? have < c[k] ? 'short' : 'full' : have ? '' : 'none'}">${mark(SIGN[k])}<b>${c ? `${have}/${c[k]}` : have}</b><span>${MATS[k] || 'Almas'}</span></li>`; }).join('')}</ul>`; }
  p_forge() {
    const S = load(), W = TEAM.map(id => [id, loadout(id).weapon]).filter(([, k], i, a) => a.findIndex(q => q[1] === k) === i), others = S.items.filter(k => ITEMS[k]?.kind === 'weapon' && !W.some(w => w[1] === k)), mats = this.mats();
    const up = (k, id) => ({ cls: 'row' + (step(k) && afford(step(k)) ? ' ready' : ''), html: line(ITEMS[k].name, `${id ? coin(id) : ''}+${plus(k)}`, icon(ITEMS[k].icon)), info: () => card(weaponName(k), step(k) ? `${weaponCard(id || this.who, k, { against: k, forge: plus(k) + 1, was: plus(k) })}<p>Próximo: <b>+${plus(k) + 1}</b>. Bate 8% mais forte, com quem a usar.</p>${this.mats(step(k))}` : '<p>Não há mais nada a acrescentar.</p>') + '<h3>Na mochila</h3>' + mats, go: () => { if (temper(k)) { this.T.suit(); this.hammer(); } else this.no(); this.redo(); } });
    return { title: 'A forja', info: card('A forja', '<p>Faça as armas baterem mais forte.</p>') + mats, items: [...W.map(([id, k]) => up(k, id)), ...others.map(k => up(k)), ...Object.keys(MAKE).filter(k => !S.items.includes(k)).map(k => ({ cls: 'row new' + (afford(MAKE[k]) ? ' ready' : ''), html: line(ITEMS[k].name, 'Forjar', icon(ITEMS[k].icon)), info: () => card(ITEMS[k].name, `${weaponCard(this.who, k, { against: loadout(this.who).weapon, was: plus(loadout(this.who).weapon) })}<p>${ITEMS[k].text || ITEMS[k].desc || ''}</p><p title="${price(MAKE[k]).replace(/"/g, '')}">Precisa de:</p>${this.mats(MAKE[k])}`), go: () => { if (make(k)) this.hammer(); else this.no(); this.redo(); } }))] };
  }
  /** the sorcerer of the tower buys and sells */
  p_shop() {
    const S = load(), mats = this.mats(), seed = seedPrice(), sell = !!this.sell;
    const done = (ok, suit) => { if (ok) { if (suit) this.T.suit(); this.coin(); } else this.no(); this.redo(); };
    /* d: what the purse gains (selling) or loses (buying) */
    const sum = d => `<dl class="sum"><dt>Almas</dt><dd>${S.souls}</dd><dt>${S.souls + d < 0 ? 'Faltam' : 'Ficam'}</dt><dd${S.souls + d < 0 ? ' class="short"' : ''}>${Math.abs(S.souls + d)}</dd></dl>`;
    const ware = (name, end, sym, d, title, text, go, k, cls = '') => ({ cls: 'row' + (S.souls + d < 0 ? ' short' : '') + cls, html: line(name, end, sym), info: () => card(title, `${k ? weaponCard(this.who, k, { against: loadout(this.who).weapon, was: plus(loadout(this.who).weapon), forge: plus(k) }) : ''}<p>${text}</p>`) + sum(d) + mats, go });
    const buy = () => [
      ...Object.keys(STOCK).filter(k => !S.items.includes(k)).map(k => ware(ITEMS[k].name, STOCK[k], icon(ITEMS[k].icon), -STOCK[k], ITEMS[k].name, ITEMS[k].text, () => done(buyWeapon(k)), k)),
      ...Object.keys(WARES).filter(k => !S.relics.includes(k)).map(k => ware(relic(k), WARES[k], mark('ending'), -WARES[k], relic(k), effectOf(k), () => done(buyRelic(k), 1))),
      ...(seed ? [ware('Semente dourada', seed, mark('vigor'), -seed, 'Semente dourada', 'O frasco ganha mais uma dose.', () => done(buySeed()))] : []),
      ...Object.keys(MATS).map(k => ware(MATS[k], PRICE[k], mark(SIGN[k]), -PRICE[k], MATS[k], 'Para a forja na montanha.', () => done(buyMat(k)))),
    ];
    const give = () => [
      ...Object.keys(STOCK).filter(k => S.items.includes(k)).map(k => ware(ITEMS[k].name, '+' + Math.round(STOCK[k] / 3), icon(ITEMS[k].icon), Math.round(STOCK[k] / 3), ITEMS[k].name, 'Quem a usava volta para a própria arma.', () => done(sellWeapon(k), 1), k)),
      ...Object.keys(MATS).map(k => ware(`${MATS[k]} <small>(${S.mats[k]})</small>`, '+' + worth(k), mark(SIGN[k]), S.mats[k] ? worth(k) : 0, MATS[k], 'Um de cada vez.', () => done(sellMat(k)), null, S.mats[k] ? '' : ' dim')),
    ];
    const quote = card('Compra e venda', '<p>"Almas na mesa. O que não serve a você, serve a mim."</p>') + sum(0) + mats;
    return { title: 'O guardião da torre', info: quote, tabs: [['Comprar', false], ['Vender', true]].map(([n, v], i) => ({ cls: 'tab' + (v === sell ? ' on' : ''), style: at(i, 0), html: `<b>${n}</b>`, info: quote, go: () => { if (v !== sell) { this.sell = v; this.mi = null; queueMicrotask(() => this.draw()); } } })), items: sell ? give() : buy() };
  }
  /** the camps in a column, the chart beside it with the one in question lit */
  p_travel() {
    const S = load();
    return { title: 'Viajar', info: () => this.map(), items: Object.keys(SPOTS.camps).filter(k => S.camps.includes(k)).map(k => ({ cls: 'row', html: line(SPOTS.camps[k].name, k === S.camp ? 'Aqui' : ''), info: () => this.map(k), go: () => { if (k === S.camp && this.T.A.zone.id === 'land') return this.no(); this.at = null; this.g.pause(false); this.T.jump(k); } })) };
  }
  p_map() { return { title: 'Mapa', under: () => this.map(), info: `<ul class="legend"><li><i class="me"></i>Você</li><li><i class="camp"></i>Acampamento</li><li><i class="drop"></i>Almas perdidas</li><li><i class="treeL"></i>A árvore de luz</li></ul>`, items: LEVELS.map(([k, n, text]) => ({ cls: 'row' + ((this.lv || 'perto') === k ? ' on' : ''), html: line(n), info: `<p>${text}</p>`, go: () => { this.lv = k; this.redo(); } })) }; }
  p_pack() {
    const S = load(), list = (t, v, none) => `<h3>${t}</h3>${v.length ? `<ul class="chips">${v.join('')}</ul>` : `<p>${none}</p>`}`;
    const carried = this.mats() + list('Relíquias', S.relics.map(r => `<li>${mark('ending')}<span>${relic(r)}<br><small>${effectOf(r)}</small></span></li>`), 'Nenhuma ainda. Cada uma faz uma coisa diferente.') + list('Segredos', secretsFound(S.flags).map(t => `<li>${mark('note')}${t}</li>`), '') + list('Armas achadas', S.items.map(k => `<li>${icon(ITEMS[k].icon)}${ITEMS[k].name}</li>`), 'Nenhuma ainda.');
    return { title: 'Mochila e anotações', info: carried, items: [{ cls: 'row', html: line('O que levamos', '', mark('pack')), info: carried, go: () => { } }, ...S.notes.map(k => ({ cls: 'row', html: line(NOTES[k].name, '', mark('note')), info: card(NOTES[k].name, `<p class="nt">${NOTES[k].text}</p>`), go: () => { } }))] };
  }
  p_again() { return { title: 'Recomeçar', info: card('Do alto da montanha', '<p>Almas, níveis, armas, relíquias e tudo o que foi achado serão perdidos. Não dá para desfazer.</p>'), items: [{ cls: 'row danger', html: line('Perder tudo'), go: async () => { const g = this.g, lead = load().lead; this.at = null; g.pause(false); wipe(); await g.toSelect('wild'); const { setOut } = await import('../combat/wild/jump.js'); setOut(g, lead); } }] }; }
  // ---- the map ----
  map(lit, pins, level) {
    const S = load(), F = S.flags, P = this.g.player, here = this.T.A.zone.id === 'land' ? P.pos : SPOTS.camps[S.camp].at, focus = lit ? SPOTS.camps[lit].at : here;
    const M = frameOf(level || (lit ? outside(focus.x, focus.z) ? 'nacao' : 'perto' : this.lv || 'perto'), focus), { W, H, b } = M, c = this.cv ||= document.createElement('canvas'), x = (c.width = W, c.height = H, c.getContext('2d')), k = W / (b.x1 - b.x0), at = (wx, wz) => [(wx - b.x0) * k, (wz - b.z0) * k];
    // the whole sheet, faint: coasts and hills as anybody knows them; what was walked, in full
    x.drawImage(chart('wild:bare:' + M.key, W, H, b, { bare: 1 }), 0, 0); x.fillStyle = 'rgba(22,28,40,.66)'; x.fillRect(0, 0, W, H);
    if (M.key === 'mundo') x.drawImage(chart('wild:' + M.key, W, H, b, M.o), 0, 0);
    else {
      // the walked cells are laid sharp and blurred once, all together
      const m = document.createElement('canvas'), q0 = document.createElement('canvas'); m.width = q0.width = W; m.height = q0.height = H; const y = m.getContext('2d'), z = q0.getContext('2d'); z.fillStyle = '#000'; const cell = Math.max(3, CELL * k); for (const q in S.seen) { const [i, j] = q.split(',').map(Number), [a, d] = at(i * CELL, j * CELL); if (a > -cell && d > -cell && a < W && d < H) z.fillRect(a - 3, d - 3, cell + 6, cell + 6); } y.filter = 'blur(10px)'; y.drawImage(q0, 0, 0); y.filter = 'none'; y.globalCompositeOperation = 'source-in'; y.drawImage(chart('wild:' + M.key, W, H, b, M.o), 0, 0); x.drawImage(m, 0, 0);
    }
    x.textAlign = 'center'; x.lineJoin = 'round'; const word = (t, wx, wz, s = 30) => { const [a, d] = at(wx, wz); if (a < 0 || d < 0 || a > W || d > H) return; x.font = `600 ${s}px 'Grenze Gotisch',serif`; x.lineWidth = s / 4; x.strokeStyle = 'rgba(243,233,218,.88)'; x.strokeText(t, a, d); x.fillStyle = '#22161f'; x.fillText(t, a, d); };
    // the tree is seen from everywhere
    if (M.key === 'velha') { const [a, d] = at(0, -140), g = x.createRadialGradient(a, d, 0, a, d, 70); g.addColorStop(0, 'rgba(255,214,110,.95)'); g.addColorStop(.4, 'rgba(255,190,70,.5)'); g.addColorStop(1, 'rgba(255,190,70,0)'); x.fillStyle = g; x.fillRect(a - 70, d - 70, 140, 140); }
    if (M.key === 'mundo') for (const n of NACOES) { const [wx, wz] = worldAt(n.pos[0] * 3.6 - 180, 84 - n.pos[1] * 1.74); word(n.curto, wx, wz, 42); }
    else {
      const s = M.key === 'velha' ? 30 : 26;
      for (const [r, px, pz] of [['farm', -260, 262], ['castle', -330, -262], ['snow', 300, 206], ['city', 250, -318], ['ruins', 0, -292], ['tower', -165, 668], ['oak', 80, 648], ['shrine', -30, 935], ['hunt', -20, 590], ['ravines', 250, 590], ['rift', -210, 1200], ['meadow', 140, 1120]]) if (F['r_' + r] && M.key !== 'nacao:natureza') word(NAMES[r], px, pz, s);
      for (const p of PLACES) if (!p.old && F['r_g:' + p.cod]) word(p.nome, p.x, p.z + 26 / k, s - 4);
      for (const p of Object.values(PORTS)) if (F['r_p:' + p.id] || S.camps.includes('port_' + p.id)) word(NAMES['p:' + p.id], p.x, p.z + 30 / k, s - 4);
    }
    // the points are kept as small as can be seen; the one under the mouse or the finger opens (hover)
    const pts = [], seen = p => F['r_' + p.id] || S.seen[Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL)], put = (p, fill, r) => { const [a, d] = at(p.x, p.z); if (a < 0 || d < 0 || a > W || d > H) return; dot(x, a, d, fill, r); pts.push({ a, d, kind: p.kind, name: p.name }); };
    if (M.key !== 'mundo') for (const p of points()) if (seen(p)) put(p);
    for (const id of pins ? [] : S.camps) { const C = SPOTS.camps[id]?.at; if (C) put({ x: C.x, z: C.z, kind: 'peak', name: SPOTS.camps[id].name }, id === lit ? '#ff7a2a' : '#8fe0a0', id === lit ? 7 : 3.5); }
    if (S.drop) put({ x: S.drop.x, z: S.drop.z, kind: 'graves', name: 'Almas perdidas' }, '#ffd27a', 4);
    if (this.T.A.zone.id === 'land') { const [a, d] = at(P.pos.x, P.pos.z), q = P.yaw; x.save(); x.translate(a, d); x.rotate(Math.PI - q); x.beginPath(); x.moveTo(0, -12); x.lineTo(7.5, 8); x.lineTo(0, 4); x.lineTo(-7.5, 8); x.closePath(); x.lineWidth = 4; x.strokeStyle = '#0e1016'; x.stroke(); x.fillStyle = PAL[P.id].a; x.fill(); x.restore(); }
    hover(c, pts); c.className = 'map'; return c;
  }
  // ---- sounds ----
  ok() { const A = this.g.audio; A.tone(392, 392, .3, .12, 'sine', { wet: .5 }); A.tone(587, 587, .5, .12, 'sine', { at: .08, wet: .6 }); }
  coin() { const A = this.g.audio; A.tone(1480, 1480, .08, .1, 'triangle'); A.tone(1975, 1975, .22, .09, 'triangle', { at: .06, wet: .4 }); }
  hammer() { const A = this.g.audio; for (let i = 0; i < 3; i++) { A.tone(1900 - i * 160, 1500, .22, .14, 'triangle', { at: i * .17, wet: .4 }); A.tone(420, 380, .12, .14, 'square', { at: i * .17 }); } }
  // ---- on the screen while walking ----
  news(t) { const q = t.match(/^(.*?) ×(\d+)$/), s = t.match(/^(\d+) (almas)$/), name = q ? q[1] : s ? 'Almas' : t, li = document.createElement('li'); li.innerHTML = `<i>${found(name)}</i><span></span><b>${q ? q[2] : s ? s[1] : ''}</b>`; li.children[1].textContent = name; hud.lastChild.append(li); setTimeout(() => li.remove(), 4200); while (hud.lastChild.children.length > 3) hud.lastChild.firstChild.remove(); }
  hud(dt) {
    const S = load(), T = this.T, dev = this.g.hud.dev, k = [S.souls, S.flask, S.flasks, T.gainT > 0 ? T.gain : 0, dev].join(); if (T.gainT > 0 && (T.gainT -= dt) <= 0) T.gain = 0; if (k === this.hk) return; this.hk = k;
    purse.children[0].textContent = T.gain ? `+${T.gain}` : ''; purse.children[1].textContent = S.souls;
    paintVial(S.flask, S.flasks, dev);
  }
  dispose() { this.close(); hud.hidden = true; hud.lastChild.innerHTML = ''; document.body.classList.remove('wild'); }
}
