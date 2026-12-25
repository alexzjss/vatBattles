// The pages of the open world, over the paused game: the camp, the forge, the tree, equipment, the map that fills in as the land is walked, the pack. And the small things the HUD shows only here: souls, flask, what was just picked up.
// Panel is the task's `panel` (game.js): act(a) takes the keys while the game is paused and answers whether it used them.
// A page is { title, items, info, under }: items are the buttons (hud.menu), placed by class and style; under is what is painted behind them; info follows the focused one.
import { flaskImg } from './flask.js';
import { CAMP, turnTab } from './camp.js';
import { effectOf } from '../combat/wild/relics.js'; import { weaponCard } from './stats.js'; import { found as secretsFound } from '../combat/wild/secrets.js'; import { paintKbd } from './glyph.js'; import { LABELS } from '../core/input.js';
import { CHAPTER_SPOTS } from '../world/wild/chapterspots.js'; import { CAPITULOS, cleared } from '../campaign.js'; import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { ITEMS, loadout } from '../combat/gear.js'; import { TEAM, load, save, wipe } from '../combat/wild/save.js'; import { BREW, brew, closed as closedBrew, known, count, cap } from '../combat/wild/brew.js'; import { MATS, MAKE, make, temper, step, plus, price, afford, weaponName, PRICE, worth, buyMat, sellMat, STOCK, buyWeapon, sellWeapon, WARES, buyRelic, seedPrice, buySeed } from '../combat/wild/progress.js'; import { PLACE, NAMES } from '../world/wild/land.js'; import { PLACES, PORTS, outside, nationAt, placeOf } from '../world/wild/globe.js'; import { TERRAS } from '../world/wild/lands.js'; import { nextChapter } from '../campaign.js'; import { NACOES } from '../story/atlas.js'; import { tacmap } from './tacmap/tacmap.js'; import { SPOTS } from '../world/wild/regions.js'; import { NOTES } from '../combat/wild/data.js'; import { face } from '../characters/roster.js'; import { mark } from './marks.js'; import { icon } from './icons.js';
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
/* the flask: its 3D portrait (ui/flask.js), the doses left and the key that drinks */
const VIAL = '<img alt=""><b></b><kbd></kbd>';
const coin = id => `<img src="${face(id)}" alt="" style="--c:${PAL[id].a}">`;
const card = (title, body = '') => `<h2>${title}</h2>${body}`;
let el, hud, vial, purse;
function build() {
  if (el) return; el = document.createElement('section'); el.id = 'wild'; el.className = 'scr'; el.innerHTML = '<div class="hd"><h1></h1><p class="pur"></p></div><div class="stage"><div class="board"><div class="under"></div><div id="wm"></div></div><div class="info"></div></div><p class="keys"></p>'; $('#pause').after(el);
  hud = document.createElement('div'); hud.id = 'purse'; hud.innerHTML = '<ul></ul>'; $('#hud').append(hud);
  vial = document.createElement('div'); vial.id = 'vial'; vial.innerHTML = VIAL; purse = document.createElement('div'); purse.id = 'souls'; purse.innerHTML = '<i></i><b></b><span>almas</span>'; $('#me').append(vial, purse);
}
const NAT = Object.fromEntries(NACOES.map(n => [n.id, n]));
/** names of the old land, written where they lie once it has been walked */
const SPOKEN = [['farm', -260, 262], ['castle', -330, -262], ['snow', 300, 206], ['city', 250, -318], ['ruins', 0, -292], ['tower', -165, 668], ['oak', 80, 648], ['shrine', -30, 935], ['hunt', -20, 590], ['ravines', 250, 590], ['rift', -210, 1200], ['meadow', 140, 1120]];
/** the flask beside the hero's ribbons: of the open world, and of every other battle (combat/trio.js) */
export function paintVial(flask, n, dev) {
  build(); const k = [flask, n, dev].join(); if (vial.dataset.shown === k) return; vial.dataset.shown = k;
  const q = c => vial.querySelector(c); vial.classList.toggle('empty', !flask); vial.setAttribute('aria-label', `Frasco: ${flask} de ${n}`); q('b').textContent = flask;
  q('img').src = flaskImg(flask, n);
  paintKbd(q('kbd'), LABELS[dev].flask, dev);
}
export class Panel {
  constructor(task) { build(); this.T = task; this.g = task.g; this.at = null; this.who = task.g.player.id; this.feed = []; hud.hidden = false; document.body.classList.add('wild'); }
  // ---- opening and closing ----
  open(page, o = {}) {
    if (['gear', 'level', 'tree'].includes(page)) return this.equipment({ level: 'attr', tree: 'tree' }[page] || 'weapon', o.who);
    if (page === 'brew') { page = 'forge'; this.cat = 'use'; } else if (page === 'forge' && !this.at) this.cat = 'arms'; if (page === 'travel') page = 'map';
    if (page === 'rest') this.fire = 1; else if (!this.at) this.fire = 0; /* at a fire the sections are one screen with tabs */
    const g = this.g; if (g.state === 'fight') { this.world = 1; g.audio.ui(1); g.pause(true); if (g.state !== 'pause') return; } else if (!this.at) this.world = 0; if (page !== this.at) this.mi = null; this.up = o.up || (this.fire && page !== 'rest' && CAMP[page] ? 'rest' : null); if (!this.at) this.who = g.player.id; this.at = page; g.hud.screen('wild'); this.draw(); }
  close() { this.at = null; this.unsee(); el.classList.remove('on'); }
  /** the hero leaves the forge's picture */
  unsee() { if (!this.preview) return; this.preview = null; this.g.galaxia.try(null); }
  back() { this.shown = null; const g = this.g; if (this.up) { const u = this.up; return this.open(u, { up: u === 'rest' ? null : 'rest' }); } this.at = null; this.unsee(); if (this.world) g.pause(false); else { g.state = g.ps; g.pause(true); } }
  act(a) {
    if (!this.at) return false; const H = this.g.hud;
    if (a === 'back' || a === 'pause' || a === 'map' && this.at === 'map') { this.g.audio.ui(0); this.back(); }
    else if (a === 'tab') this.turn(1);
    // left and right turn the page's tabs, except over the tree, which is walked in every direction
    else if ((a === 'left' || a === 'right') && this.at === 'shop') this.turn(a === 'left' ? -1 : 1);
    else if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm') H.act(1, true);
    return true;
  }
  /** the next hero, or the other side of the counter */
  turn(d) {
    if (CAMP[this.at]) return turnTab(this, d);
    if (this.at === 'shop') { this.sell = !this.sell; this.mi = null; this.g.audio.ui(0); this.draw(); }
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
  equipment(tab, who) { const g = this.g; this.unsee(); g.front.lend('equip', { camp: 1, tab, who, team: TEAM, change: () => this.T.suit(), done: () => { g.hud.screen('wild'); this.redo(); } }); }
  sub(page) { if (['gear', 'level', 'tree'].includes(page)) return this.open(page); this.open(page, { up: this.at }); }
  draw() {
    if (this.at !== 'forge') this.unsee();
    if (this.at !== 'map') { this.shown = null; this.host?.remove(); }
    const fresh = CAMP[this.at]; el.dataset.p = this.at; el.classList.toggle('camp', !!fresh); if (fresh) return this.paint(fresh);
    const P = this['p_' + this.at](), S = load(), H = this.g.hud; el.querySelector('h1').textContent = P.title;
    el.querySelector('.pur').innerHTML = `<span>${mark('souls')}<b>${S.souls}</b> almas</span><span>${mark('tree')}<b>${S.pts}</b> ${S.pts === 1 ? 'ponto' : 'pontos'}</span>`;
    const tabs = P.tabs || [];
    const items = tabs.concat(P.items, { cls: 'row out', style: at(0, P.items.length), html: `<b>${this.up ? 'Voltar' : this.at === 'rest' ? 'Levantar' : 'Fechar'}</b>`, go: () => this.back() }); this.items = items;
    const mi = Math.min(this.mi ?? tabs.length, items.length - 1); el.querySelector('.under').replaceChildren(); const u = typeof P.under === 'function' ? P.under() : P.under; if (u instanceof Node) el.querySelector('.under').append(u); else el.querySelector('.under').innerHTML = u || '';
    H.menu('#wm', items); H.mi = this.mi = mi; H.draw(); this.text = P.info; this.info();
    el.querySelector('.keys').textContent = H.dev === 'touch' || !P.tabs ? '' : `${H.dev === 'kb' ? 'Q' : 'RB'}: comprar ou vender`;
    $('#wm').onmouseover = e => { const b = e.target.closest('button'); if (b) this.focus(+b.dataset.i, 1); };
  }
  /** a page of the camp (ui/camp.js): its own layout, with the buttons wherever it puts them, in the order they were made */
  paint(page) {
    const H = this.g.hud, items = [], W = $('#wm'), I = el.querySelector('.info'), top = W.querySelector('.cp-scroll')?.scrollTop || 0;
    const button = (cls, html, item) => { items.push(item); return `<button data-i="${items.length - 1}" class="${cls}">${html}</button>`; };
    if (this.at === 'map' && this.shown !== 'map') { this.shown = 'map'; this.snap = true; }
    const P = page(this, button); this.items = items; if (this.at !== 'map') el.querySelector('.under').replaceChildren(); else this.map(); W.innerHTML = P.html;
    H.items = items; H.mel = W; H.draw = () => { }; const mi = Math.min(this.mi ?? P.start ?? 0, items.length - 1); H.mi = this.mi = mi;
    W.querySelector(`[data-i="${mi}"]`)?.classList.add('f'); W.onclick = e => { const b = e.target.closest('button'); if (!b) return; this.focus(+b.dataset.i, 1); H.act(1, true); };
    W.onmouseover = e => { const b = e.target.closest('button[data-i]'); if (b) this.focus(+b.dataset.i, 1); };
    const list = W.querySelector('.cp-scroll'); if (list) { list.scrollTop = top; W.querySelector('.cp-scroll .f')?.scrollIntoView({ block: 'nearest' }); }
    el.querySelector('.keys').textContent = H.dev === 'touch' || !P.keys ? '' : `${H.dev === 'kb' ? 'Q' : 'RB'}: ${P.keys}`;
    I.className = 'info ' + (P.side || ''); this.text = P.info || ''; this.info();
  }
  info(i = this.g.hud.mi) { const it = this.items[i], I = el.querySelector('.info'), t = (typeof it?.info === 'function' ? it.info() : it?.info) ?? (typeof this.text === 'function' ? this.text() : this.text) ?? ''; if (t instanceof Node) I.replaceChildren(t); else I.innerHTML = t; }
  redo() { this.mi = this.g.hud.mi; this.draw(); }
  /** drawn again from where the page opens */
  redo0() { this.mi = null; this.draw(); }
  no() { this.g.audio.ui(2); }
  // ---- pages ----
  /** a bench in a place under the land: what is carried can be changed there */
  p_bench() { return { title: 'Uma bancada', under: this.tally(), items: [{ cls: 'row', style: at(0, 0), html: '<b>Equipamento</b>', info: '<p>Armas, skills e ferramentas.</p>', go: () => this.sub('gear') }] }; }
  /** what is held, and what time it is, at the foot of the fire's pages */
  tally() {
    const S = load(), t = this.T.A.time ?? S.time, hour = t < .22 || t > .84 ? 'Noite' : t < .45 ? 'Manhã' : t < .66 ? 'Dia' : 'Anoitecer';
    return `<dl class="tally"><dt>Almas</dt><dd>${S.souls}</dd><dt>Pontos</dt><dd>${S.pts}</dd><dt>Frascos</dt><dd>${S.flask} / ${S.flasks}</dd><dt>Hora</dt><dd>${hour}</dd></dl>`;
  }
  /** what is carried, as tiles; with a price, what is missing is marked */
  mats(c) { const S = load(), keys = c ? Object.keys(c) : Object.keys(MATS); return `<ul class="mats">${keys.map(k => { const have = k === 'souls' ? S.souls : S.mats[k]; return `<li class="${c ? have < c[k] ? 'short' : 'full' : have ? '' : 'none'}">${mark(SIGN[k])}<b>${c ? `${have}/${c[k]}` : have}</b><span>${MATS[k] || 'Almas'}</span></li>`; }).join('')}</ul>`; }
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
  p_again() { return { title: 'Recomeçar', info: card('Do alto da montanha', '<p>Almas, níveis, armas, relíquias e tudo o que foi achado serão perdidos. Não dá para desfazer.</p>'), items: [{ cls: 'row danger', html: line('Perder tudo'), go: async () => { const g = this.g, lead = load().lead; this.at = null; g.pause(false); wipe(); await g.toSelect('wild'); const { setOut } = await import('../combat/wild/jump.js'); setOut(g, lead); } }] }; }
  // ---- the map (ui/tacmap): behind the list of camps (ui/camp.js), over the whole screen ----
  get here() { const S = load(); return this.T.A.zone.id === 'land' ? this.g.player.pos : SPOTS.camps[S.camp].at; }
  map() {
    const S = load(), F = S.flags, P = this.g.player, M = tacmap(), host = this.host ||= Object.assign(document.createElement('div'), { className: 'tmhost' });
    if (!host.isConnected) el.querySelector('.under').append(host);
    M.mount(host, { cls: 'behind', back: () => this.back(), tool: () => this.aim(), pick: id => M.select(id, { go: 1 }) });
    const seen = p => F['r_' + p.id] || S.seen[Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL)];
    const known = [...Object.entries(PLACE).map(([id, p]) => ({ id, x: p.x, z: p.z, name: NAMES[id], kind: 'place' })), ...PLACES.filter(p => !p.old).map(p => ({ id: 'g:' + p.cod, x: p.x, z: p.z, name: p.nome, kind: 'place' })), ...Object.values(PORTS).map(p => ({ id: 'p:' + p.id, x: p.x, z: p.z, name: NAMES['p:' + p.id], kind: 'port' }))].filter(seen);
    M.marks([...known.map(p => ({ ...p, rank: 1 })),
      ...S.camps.filter(k => SPOTS.camps[k]?.at).map(k => ({ id: 'camp:' + k, x: SPOTS.camps[k].at.x, z: SPOTS.camps[k].at.z, name: SPOTS.camps[k].name, kind: 'camp', rank: k === S.camp ? 0 : 1, at: 900 })),
      ...(S.drop ? [{ id: 'drop', x: S.drop.x, z: S.drop.z, name: 'Almas perdidas', kind: 'drop', rank: 0, at: 900 }] : []),
      // where the story goes on: marked here and nowhere else
      ...[CAPITULOS.find(c => c.id === load().aim && !cleared().includes(c.id)) || nextChapter()].filter(c => c && CHAPTER_SPOTS[c.id]).map(c => { const p = CHAPTER_SPOTS[c.id]; return { id: 'historia', x: p.x, z: p.z, name: `${c.cod}: ${c.nome}`, kind: 'main', rank: 0, at: 1900 }; }),
      // the tree is seen from everywhere
      { id: 'arvore', x: 0, z: -140, name: 'A Árvore de Luz', kind: 'main', rank: 1, at: 1400 }]);
    M.regions([...SPOKEN.filter(([r]) => F['r_' + r]).map(([r, x, z]) => ({ x, z, text: NAMES[r], near: 600, far: 9000, geo: 1 })), ...Object.entries(TERRAS).filter(([k]) => F['r_l_' + k]).map(([k, l]) => ({ x: l.at[0][0], z: l.at[0][1], text: l.name, near: 1500, far: 13000, geo: 1 })), ...NACOES.map(n => { const L = PLACES.filter(p => p.nacao === n.id); return L.length && { x: L.reduce((a, p) => a + p.x, 0) / L.length, z: L.reduce((a, p) => a + p.z, 0) / L.length, text: n.nome, big: true, near: 13000 }; }).filter(Boolean)]);
    M.player(this.T.A.zone.id === 'land' ? { x: P.pos.x, z: P.pos.z, yaw: P.yaw } : null);
    M.fog(S.seen, .6);
    const p = this.here, id = outside(p.x, p.z) ? nationAt(p.x, p.z) : 'natureza';
    M.q('.tm-br').innerHTML = `<h2>${NAMES[this.g.task.reg] || NAT[id]?.curto || 'Mundo'}</h2><div><span>Acampamentos acesos</span><b>${S.camps.length}/${Object.keys(SPOTS.camps).length}</b></div>${S.drop ? '<div class="y"><span>Almas perdidas ◉</span><b>1</b></div>' : ''}<p>${NAT[id]?.nome || ''}</p>`;
  }
  /** looks at a camp, or at what a view takes in, to the right of the list */
  aim(camp, level = this.lv || 'perto') {
    const M = tacmap(), C = camp && SPOTS.camps[camp]?.at, p = C || this.here, now = this.snap; this.snap = false;
    M.select(C ? 'camp:' + camp : null);
    if (C) M.look({ x: C.x, z: C.z, d: 1900, yaw: 0, pitch: .9 }, now);
    else if (level === 'mundo') M.world(now);
    else {
      const id = outside(p.x, p.z) ? nationAt(p.x, p.z) : 'natureza', L = level === 'nacao' ? PLACES.filter(q => q.nacao === id) : [];
      if (L.length) M.frame(L, now, 1400); else M.look({ x: p.x, z: p.z, d: 1500, yaw: 0, pitch: .9 }, now);
    }
    // what is looked at stands clear of the list: right of it on a wide screen, under it on an upright one
    const k = M.to.d * .61, W = M.el.clientWidth, H = M.el.clientHeight;
    if (W > 760) M.look({ x: M.to.x - k * .17 * W / H }, now); else M.look({ z: M.to.z - k * .24 }, now);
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
