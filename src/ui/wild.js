// The pages of the open world, over the paused game: the camp, the forge, the tree, equipment, the map that fills in as the land is walked, the pack. And the small things the HUD shows only here: souls, flask, what was just picked up.
// Panel is the task's `panel` (game.js): act(a) takes the keys while the game is paused and answers whether it used them.
// A page is { title, items, info, under }: items are the buttons (hud.menu), placed by class and style; under is what is painted behind them; info follows the focused one.
import { weaponCard } from './stats.js';
import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { ITEMS, choices, equip, loadout } from '../combat/gear.js'; import { TEAM, load, save, wipe } from '../combat/wild/save.js'; import { ATTR, raise, cost, level, TREE, tree, closed, learn, knows, arts, MATS, MAKE, make, temper, step, plus, price, afford, weaponName, PRICE, worth, buyMat, sellMat, STOCK, buyWeapon, sellWeapon, WARES, buyRelic, seedPrice, buySeed } from '../combat/wild/progress.js'; import { HALF, NZ, ZMAX, ground, road, region, cold, wood, beyond, wet, WATER, NAMES } from '../world/wild/land.js'; import { SPOTS } from '../world/wild/regions.js'; import { NOTES } from '../combat/wild/data.js'; import { face } from '../characters/roster.js'; import { mark } from './marks.js'; import { icon } from './icons.js';
const $ = q => document.querySelector(q), CELL = 36, SIZE = 280, TALL = NZ;
const HOURS = [['morning', 'Wait for morning', .32], ['dusk', 'Wait for dusk', .74], ['night', 'Wait for night', .92]];
const at = (x, y, more = '') => `--x:${x};--y:${y};${more}`;
const coin = id => `<img src="${face(id)}" alt="" style="--c:${PAL[id].a}">`;
const card = (title, body = '') => `<h2>${title}</h2>${body}`;
const pips = (n, of, col = '') => `<span class="pips"${col ? ` style="--c:${col}"` : ''}>${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
let el, hud, chart;
function build() {
  if (el) return; el = document.createElement('section'); el.id = 'wild'; el.className = 'scr'; el.innerHTML = '<div class="hd"><h1></h1><p class="pur"></p></div><div class="stage"><div class="board"><div class="under"></div><div id="wm"></div></div><div class="info"></div></div><p class="keys"></p>'; $('#pause').after(el);
  hud = document.createElement('div'); hud.id = 'purse'; hud.innerHTML = '<span class="so"></span><span class="fl"></span><ul></ul>'; $('#hud').append(hud);
}
/** the land from above, painted once: height, water of mist, woods, snow, roads */
function chartOf() {
  if (chart) return chart; const c = chart = document.createElement('canvas'); c.width = SIZE; c.height = TALL; const x = c.getContext('2d'), I = x.createImageData(SIZE, TALL), D = I.data, m = HALF * 2 / SIZE;
  for (let j = 0; j < TALL; j++) for (let i = 0; i < SIZE; i++) { const wx = (i + .5) * m - HALF, wz = (j + .5) * m - HALF, h = ground(wx, wz), s = ground(wx - 5, wz - 5) - h, k = cold(wx, wz), w = wood(wx, wz), r = road(wx, wz); let v = [196, 178, 146]; const mix = (c, a) => { v = v.map((q, n) => q + (c[n] - q) * a); }; if (w > .25) mix([112, 122, 92], Math.min(.75, w)); mix([232, 234, 238], k * .85); if (h > 60) mix([226, 220, 214], Math.min(.6, (h - 60) / 80)); mix(s > 0 ? [60, 46, 50] : [250, 242, 226], Math.min(.55, Math.abs(s) * .11)); if (h % 12 < 1.0) mix([110, 88, 78], .35); if (h < 0) mix([70, 62, 84], Math.min(1, -h / 14)); if (wet(wx, wz) > 0 && h < WATER + .4) mix([92, 138, 170], .9); if (beyond(wx, wz) > -6) mix([128, 74, 190], beyond(wx, wz) < 8 ? .95 : .45); if (r.d < 3.4) mix([120, 74, 48], .8); const n = (j * SIZE + i) * 4; D[n] = v[0]; D[n + 1] = v[1]; D[n + 2] = v[2]; D[n + 3] = 255; }
  x.putImageData(I, 0, 0); return c;
}
export class Panel {
  constructor(task) { build(); this.T = task; this.g = task.g; this.at = null; this.who = task.g.player.id; this.feed = []; hud.hidden = false; document.body.classList.add('wild'); }
  // ---- opening and closing ----
  open(page, o = {}) { const g = this.g; if (g.state === 'fight') { this.world = 1; g.audio.ui(1); g.pause(true); if (g.state !== 'pause') return; } else if (!this.at) this.world = 0; if (page !== this.at) this.mi = null; this.up = o.up; if (!this.at) this.who = g.player.id; this.at = page; g.hud.screen('wild'); this.draw(); }
  close() { this.at = null; el.classList.remove('on'); }
  back() { const g = this.g; if (this.up) { const u = this.up; return this.open(u, { up: u === 'rest' ? null : 'rest' }); } this.at = null; if (this.world) g.pause(false); else { g.state = g.ps; g.pause(true); } }
  act(a) {
    if (!this.at) return false; const H = this.g.hud;
    if (a === 'back' || a === 'pause' || a === 'map' && this.at === 'map') { this.g.audio.ui(0); this.back(); }
    else if (a === 'tab') { if (this.heroPage) { this.who = TEAM[(TEAM.indexOf(this.who) + 1) % TEAM.length]; this.g.audio.ui(0); this.redo(); } }
    else if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm') H.act(1, true);
    return true;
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
  sub(page) { this.open(page, { up: this.at }); }
  draw() {
    const P = this['p_' + this.at](), S = load(), H = this.g.hud; this.heroPage = !!P.heroes; el.dataset.p = this.at; el.querySelector('h1').textContent = P.title;
    el.querySelector('.pur').innerHTML = `<span>${mark('souls')}<b>${S.souls}</b> souls</span><span>${mark('tree')}<b>${S.pts}</b> ${S.pts === 1 ? 'point' : 'points'}</span>`;
    const heroes = P.heroes ? TEAM.map((id, i) => ({ cls: 'hero' + (id === this.who ? ' on' : ''), style: at(0, i), html: `${coin(id)}<b>${HEROES[id].name}<small>Level ${level(id)}</small></b>`, go: () => { this.who = id; queueMicrotask(() => this.redo()); }, info: P.heroInfo })) : [];
    const items = heroes.concat(P.items, { cls: 'out', html: `<i>${mark('back')}</i><b>${this.up ? 'Back' : this.at === 'rest' ? 'Get up' : 'Close'}</b>`, go: () => this.back() }); this.items = items;
    const mi = Math.min(this.mi ?? heroes.length, items.length - 1); el.querySelector('.under').replaceChildren(); const u = typeof P.under === 'function' ? P.under() : P.under; if (u instanceof Node) el.querySelector('.under').append(u); else el.querySelector('.under').innerHTML = u || '';
    H.menu('#wm', items); H.mi = this.mi = mi; H.draw(); this.text = P.info; this.info();
    el.querySelector('.keys').textContent = H.dev === 'touch' || !P.heroes ? '' : `${H.dev === 'kb' ? 'Q' : 'RB'}: next hero`;
    $('#wm').onmouseover = e => { const b = e.target.closest('button'); if (b) this.focus(+b.dataset.i, 1); };
  }
  info(i = this.g.hud.mi) { const it = this.items[i], I = el.querySelector('.info'), t = (typeof it?.info === 'function' ? it.info() : it?.info) ?? (typeof this.text === 'function' ? this.text() : this.text) ?? ''; if (t instanceof Node) I.replaceChildren(t); else I.innerHTML = t; }
  redo() { this.mi = this.g.hud.mi; this.draw(); }
  no() { this.g.audio.ui(2); }
  /** what each of the three is made of, beside the fire */
  team() { const S = load(); return `<div class="team">${TEAM.map(id => `<div style="--c:${PAL[id].a}">${coin(id)}<p><b>${HEROES[id].name}</b><small>Level ${level(id)} · ${weaponName(loadout(id).weapon)}</small>${Object.keys(ATTR).map(k => `<span title="${ATTR[k].name}">${mark(k)}${S.at[id][k]}</span>`).join('')}</p></div>`).join('')}</div>`; }
  // ---- pages ----
  /** the ring around the fire */
  p_rest() {
    const T = this.T, S = load(), C = SPOTS.camps[S.camp];
    const ring = [['level', 'Level up', 'Spend souls to make a hero stronger.'], ['tree', 'Skill tree', 'Spend points on new arts.'], ['gear', 'Equipment', 'Weapons, skills and tools.'], ...(S.camp === 'start' ? [['forge', 'Forge', 'Make weapons hit harder.']] : []), ['travel', 'Travel', 'Walk to any camp that has been lit.'], ['map', 'Map', 'What has been seen so far.'], ['pack', 'Pack', 'Materials, relics and notes.']];
    const night = 'At night there are more shadows about, and some things only walk then.';
    const t = this.T.A.time ?? S.time, a = (t - .5) * Math.PI * 2, hour = t < .22 || t > .84 ? 'Night' : t < .45 ? 'Morning' : t < .66 ? 'Day' : 'Dusk';
    return {
      title: C.name,
      under: `<div class="circle"></div>${this.team()}<div class="clock"><svg viewBox="0 0 100 100"><path d="M10 50a40 40 0 0 1 80 0" class="day"/><path d="M90 50a40 40 0 0 1-80 0" class="dark"/><circle cx="${(50 + Math.sin(a) * 40).toFixed(1)}" cy="${(50 - Math.cos(a) * 40).toFixed(1)}" r="8" class="${hour === 'Night' ? 'moon' : 'sun'}"/></svg><b>${hour}</b></div>`,
      items: [...ring.map(([k, n, text], i) => { const q = i / ring.length * Math.PI * 2; return { cls: 'orb', style: at(Math.sin(q).toFixed(3), (-Math.cos(q)).toFixed(3)), html: `<i>${mark(k)}</i><b>${n}</b>`, info: card(n, `<p>${text}</p>`), go: () => this.sub(k) }; }),
      ...HOURS.map(([k, n, to], i) => ({ cls: 'hour', style: at(i, 0), html: `<i>${mark(k)}</i><b>${n.replace('Wait for ', '')}</b>`, info: card(n, `<p>${night}</p>`), go: () => { T.wait(to); this.g.audio.bell(); this.redo(); } }))],
    };
  }
  p_level() {
    const id = this.who, S = load(), c = cost(id), K = Object.keys(ATTR), top = Math.max(10, ...K.map(k => S.at[id][k] + 1));
    /* the shape of the hero, and where the next level would take it */
    const radar = grow => { const q = (v, i) => { const r = 8 + 64 * v / top, a = i / K.length * Math.PI * 2; return `${(100 + Math.sin(a) * r).toFixed(1)},${(100 - Math.cos(a) * r).toFixed(1)}`; }, shape = add => K.map((k, i) => q(S.at[id][k] + (k === add ? 1 : 0), i)).join(' ');
      return `<svg class="radar" viewBox="0 0 200 200" style="--c:${PAL[id].a}">${[.25, .5, .75, 1].map(f => `<polygon class="web" points="${K.map((_, i) => q(top * f, i)).join(' ')}"/>`).join('')}${grow ? `<polygon class="next" points="${shape(grow)}"/>` : ''}<polygon class="now" points="${shape()}"/>${K.map((k, i) => `<g transform="translate(${100 + Math.sin(i / 4 * Math.PI * 2) * 86 - 9},${100 - Math.cos(i / 4 * Math.PI * 2) * 86 - 9}) scale(.38)" class="${k === grow ? 'grow' : ''}">${mark(k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}</svg>`; };
    const cost_ = `<p class="cost${S.souls < c ? ' short' : ''}">${mark('souls')}<b>${c}</b> souls for level ${level(id) + 1}${S.souls < c ? `, ${c - S.souls} short` : ''}</p>`;
    return { title: 'Level up', heroes: 1, heroInfo: radar() + cost_, items: K.map((k, i) => ({ cls: 'tile' + (S.souls < c ? ' dim' : ''), style: at(i % 2, i >> 1), html: `<i>${mark(k)}</i><b>${ATTR[k].name}</b><em>${S.at[id][k]} <u>→</u> ${S.at[id][k] + 1}</em>${pips(S.at[id][k], top, PAL[id].a)}`, info: radar(k) + `<p>${ATTR[k].text}</p>` + cost_, go: () => { if (raise(id, k)) { this.T.suit(); this.ok(); } else this.no(); this.redo(); } })) };
  }
  p_tree() {
    const id = this.who, N = tree(id), kids = k => N.filter(q => TREE[q].need?.[0] === k), depth = k => TREE[k].need ? 1 + depth(TREE[k].need[0]) : 0, X = {}; let n = 0;
    const place = k => { const C = kids(k); if (!C.length) return X[k] = n++; C.forEach(place); return X[k] = (X[C[0]] + X[C[C.length - 1]]) / 2; }; N.filter(k => !TREE[k].need).forEach(place);
    const px = k => (X[k] + .5) / n * 100, py = k => 20 + depth(k) * 46;
    const state = k => knows(id, k) ? 'got' : closed(id, k) ? 'shut' : 'can', sign = { art2: 'gear', art3: 'gear', might: 'power', breaker: 'duel', grit: 'vigor', stand: 'ending', bond: 'heroes', entrance: 'play', thunder: 'flash', rot: 'souls', tail: 'agility' };
    return { title: 'Skill tree', heroes: 1, heroInfo: card(HEROES[id].name, '<p>Choose a node to see what it gives.</p>'),
      under: `<svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none">${N.filter(k => TREE[k].need).map(k => { const p = TREE[k].need[0], m = (py(p) + py(k)) / 2; return `<path class="${knows(id, k) ? 'got' : knows(id, p) ? 'can' : ''}" d="M${px(p)} ${py(p)}V${m}H${px(k)}V${py(k)}"/>`; }).join('')}</svg>`,
      items: N.map(k => ({ cls: 'node ' + state(k), style: at(px(k).toFixed(2), py(k)), html: `<i>${mark(state(k) === 'shut' && TREE[k].need && !knows(id, TREE[k].need[0]) ? 'lock' : sign[k])}</i><b>${TREE[k].name}</b><em>${knows(id, k) ? '✓' : TREE[k].cost}</em>`, info: () => card(TREE[k].name, `<p>${TREE[k].text}</p><p class="cost${state(k) === 'shut' ? ' short' : ''}">${mark('tree')}<b>${closed(id, k) || `${TREE[k].cost} of ${load().pts} points`}</b></p>`), go: () => { if (learn(id, k)) { this.T.suit(); this.ok(); } else this.no(); this.redo(); } })) };
  }
  p_gear() {
    const id = this.who, L = loadout(id), open = arts(id), was = (this.was ||= {})[id] ||= L.weapon, say = k => k ? card(weaponName(k), `${weaponCard(id, k, { against: was, forge: plus(k), was: plus(was) })}<p>${ITEMS[k].text || ITEMS[k].desc || ''}</p>`) : card('Empty', '<p>Nothing here.</p>'), big = k => `<div class="big" style="--c:${PAL[id].a}">${icon(ITEMS[k]?.icon)}</div>`;
    const row = (label, kind, i, cur, x, y, on = 1) => ({ cls: 'slot' + (on ? '' : ' shut') + (cur ? '' : ' empty'), style: at(x, y), html: `<i>${on ? icon(ITEMS[cur]?.icon) : mark('lock')}</i><b><small>${label}</small>${on ? cur ? weaponName(cur) : 'Empty' : 'Closed'}</b>`, info: () => on ? big(cur) + say(cur) : card('Closed', '<p>Opened in the skill tree.</p>'), change: d => { if (!on) return this.no(); const used = kind === 'skills' ? L.skills : kind === 'acc' ? L.acc : [], C = choices(id, kind).filter(k => k === cur || !used.includes(k)); if (kind === 'acc' || kind === 'skills' && i) C.push(null); const n = C[(C.indexOf(cur ?? null) + d + C.length) % C.length]; equip(id, kind, i, n); save(); this.T.suit(); queueMicrotask(() => this.redo()); } });
    return { title: 'Equipment', heroes: 1, heroInfo: say(L.weapon), items: [row('Weapon', 'weapon', 0, L.weapon, 0, 0), row('Ultimate', 'ult', 0, L.ult, 1, 0), ...[0, 1, 2].map(i => row('Skill ' + (i + 1), 'skills', i, L.skills[i], i % 2, 1 + (i >> 1), i < open)), ...(choices(id, 'acc').length ? [0, 1, 2].map(i => row('Tool ' + (i + 1), 'acc', i, L.acc[i], (i + 1) % 2, i ? 3 : 2)) : [])] };
  }
  /** what is carried, as tiles; with a price, what is missing is marked */
  mats(c) { const S = load(), sign = { souls: 'souls', steel: 'gear', bone: 'note', frost: 'spirit', horn: 'power', amber: 'ending' }, keys = c ? Object.keys(c) : Object.keys(MATS); return `<ul class="mats">${keys.map(k => { const have = k === 'souls' ? S.souls : S.mats[k]; return `<li class="${c ? have < c[k] ? 'short' : 'full' : have ? '' : 'none'}">${mark(sign[k])}<b>${c ? `${have}/${c[k]}` : have}</b><span>${MATS[k] || 'Souls'}</span></li>`; }).join('')}</ul>`; }
  p_forge() {
    const S = load(), W = TEAM.map(id => [id, loadout(id).weapon]).filter(([, k], i, a) => a.findIndex(q => q[1] === k) === i), others = S.items.filter(k => ITEMS[k]?.kind === 'weapon' && !W.some(w => w[1] === k)), mats = this.mats(), big = k => `<div class="big">${icon(ITEMS[k].icon)}</div>`;
    const up = (k, id) => ({ cls: 'ware' + (step(k) && afford(step(k)) ? ' ready' : ''), html: `<i>${icon(ITEMS[k].icon)}</i><b>${ITEMS[k].name}${pips(plus(k), 5)}</b>${id ? coin(id) : ''}`, info: () => big(k) + card(weaponName(k), step(k) ? `${weaponCard(id || this.who, k, { against: k, forge: plus(k) + 1, was: plus(k) })}<p>Next: <b>+${plus(k) + 1}</b>. It hits 8% harder, for whoever holds it.</p>${this.mats(step(k))}` : '<p>There is nothing left to add.</p>') + mats, go: () => { if (temper(k)) { this.T.suit(); this.hammer(); } else this.no(); this.redo(); } });
    return { title: 'The forge', info: mats, items: [...W.map(([id, k]) => up(k, id)), ...others.map(k => up(k)), ...Object.keys(MAKE).filter(k => !S.items.includes(k)).map(k => ({ cls: 'ware new' + (afford(MAKE[k]) ? ' ready' : ''), html: `<i>${icon(ITEMS[k].icon)}</i><b>${ITEMS[k].name}<small>Forge it</small></b>`, info: () => big(k) + card(ITEMS[k].name, `${weaponCard(this.who, k, { against: loadout(this.who).weapon, was: plus(loadout(this.who).weapon) })}<p>${ITEMS[k].text || ITEMS[k].desc || ''}</p><p title="${price(MAKE[k]).replace(/"/g, '')}">It takes:</p>${this.mats(MAKE[k])}`), go: () => { if (make(k)) this.hammer(); else this.no(); this.redo(); } }))] };
  }
  /** the sorcerer of the tower buys and sells */
  p_shop() {
    const S = load(), mats = this.mats(), seed = seedPrice(), sign = { steel: 'gear', bone: 'note', frost: 'spirit', horn: 'power', amber: 'ending' };
    const done = (ok, suit) => { if (ok) { if (suit) this.T.suit(); this.coin(); } else this.no(); this.redo(); };
    const ware = (name, tag, sym, title, text, go, cls = '', k) => ({ cls: 'ware' + cls, html: `<i>${sym}</i><b>${name}<small>${tag}</small></b>`, info: k ? () => card(title, `${weaponCard(this.who, k, { against: loadout(this.who).weapon, was: plus(loadout(this.who).weapon), forge: plus(k) })}<p>${text}</p>`) + mats : card(title, `<p>${text}</p>`) + mats, go });
    return { title: 'The keeper of the tower', info: card('Buying and selling', '<p>"Souls on the table. What you have no use for, I have."</p>') + mats, items: [
      ...Object.keys(STOCK).map(k => S.items.includes(k) ? ware(ITEMS[k].name, `Sell +${Math.round(STOCK[k] / 3)}`, icon(ITEMS[k].icon), 'Sell ' + ITEMS[k].name, 'Whoever was holding it goes back to his own weapon.', () => done(sellWeapon(k), 1), '', k) : ware(ITEMS[k].name, `${STOCK[k]} souls`, icon(ITEMS[k].icon), 'Buy ' + ITEMS[k].name, ITEMS[k].text, () => done(buyWeapon(k)), ' new' + (S.souls >= STOCK[k] ? ' ready' : ''), k)),
      ...Object.keys(WARES).filter(k => !S.relics.includes(k)).map(k => ware(k, `${WARES[k]} souls`, mark('ending'), 'Buy ' + k, 'A relic: everybody is harder to kill.', () => done(buyRelic(k), 1), S.souls >= WARES[k] ? ' ready' : '')),
      ...(seed ? [ware('Golden seed', `${seed} souls`, mark('vigor'), 'Golden seed', 'The flask holds one more.', () => done(buySeed()), S.souls >= seed ? ' ready' : '')] : []),
      ...Object.keys(MATS).map(k => ware(MATS[k], `Buy ${PRICE[k]}`, mark(sign[k]), 'Buy ' + MATS[k], 'For the forge in the mountain.', () => done(buyMat(k)))),
      ...Object.keys(MATS).map(k => ware(MATS[k], `Sell +${worth(k)} (${S.mats[k]})`, mark(sign[k]), 'Sell ' + MATS[k], 'One at a time.', () => done(sellMat(k)), S.mats[k] ? '' : ' dim')),
    ] };
  }
  /** where a place of the land falls on the chart, in percent */
  spot(p) { return at(((p.x + HALF) / (HALF * 2) * 100).toFixed(2), ((p.z + HALF) / (ZMAX + HALF) * 100).toFixed(2)); }
  /** the camps are chosen on the map itself */
  p_travel() {
    const S = load();
    return { title: 'Travel', under: () => this.map(null, true), info: card('Travel', '<p>Choose a fire on the map.</p>'), items: Object.keys(SPOTS.camps).filter(k => S.camps.includes(k)).map(k => ({ cls: 'pin' + (k === S.camp ? ' here' : ''), style: this.spot(SPOTS.camps[k].at), html: `<i>${mark(k === S.camp ? 'spirit' : 'travel')}</i><b>${SPOTS.camps[k].name}</b>`, info: card(SPOTS.camps[k].name, `<p>${k === S.camp ? 'You are resting here.' : 'Press to walk there.'}</p>`), go: () => { if (k === S.camp && this.T.A.zone.id === 'land') return this.no(); this.at = null; this.g.pause(false); this.T.jump(k); } })) };
  }
  p_map() { return { title: 'Map', under: () => this.map(), info: `<ul class="legend"><li><i class="me"></i>You</li><li><i class="camp"></i>Camp</li><li><i class="drop"></i>Lost souls</li><li><i class="treeL"></i>The tree of light</li></ul>`, items: [] }; }
  p_pack() {
    const S = load(), list = (t, v, none) => `<h3>${t}</h3>${v.length ? `<ul class="chips">${v.join('')}</ul>` : `<p>${none}</p>`}`;
    const carried = this.mats() + list('Relics', S.relics.map(r => `<li>${mark('ending')}${r}</li>`), 'None yet. Each one makes everybody harder to kill.') + list('Weapons found', S.items.map(k => `<li>${icon(ITEMS[k].icon)}${ITEMS[k].name}</li>`), 'None yet.');
    return { title: 'Pack and notes', info: carried, items: [{ cls: 'note', html: `<i>${mark('pack')}</i><b>What we carry</b>`, info: carried, go: () => { } }, ...S.notes.map(k => ({ cls: 'note', html: `<i>${mark('note')}</i><b>${NOTES[k].name}</b>`, info: card(NOTES[k].name, `<p class="nt">${NOTES[k].text}</p>`), go: () => { } }))] };
  }
  p_again() { return { title: 'Begin again', info: card('From the top of the mountain', '<p>Souls, levels, weapons, relics and everything found so far will be lost. This cannot be undone.</p>'), items: [{ cls: 'danger', html: `<i>${mark('restart')}</i><b>Lose everything</b>`, go: async () => { const g = this.g, lead = load().lead; this.at = null; g.pause(false); wipe(); await g.toSelect('wild'); const { setOut } = await import('../combat/wild/jump.js'); setOut(g, lead); } }] }; }
  // ---- the map ----
  map(lit, pins) {
    const S = load(), c = this.cv ||= document.createElement('canvas'), n = SIZE * 3; t = TALL * 3; c.width = n; c.height = t; const x = c.getContext('2d'), k = n / (HALF * 2), at = (wx, wz) => [(wx + HALF) * k, (wz + HALF) * k], F = S.flags; x.fillStyle = '#c9b594'; x.fillRect(0, 0, n, t);
    const m = document.createElement('canvas'); m.width = n; m.height = t; const y = m.getContext('2d'); y.fillStyle = '#000'; y.filter = 'blur(14px)'; for (const q in S.seen) { const [i, j] = q.split(',').map(Number), [a, b] = at(i * CELL, j * CELL); y.fillRect(a - 4, b - 4, CELL * k + 8, CELL * k + 8); } y.filter = 'none'; y.globalCompositeOperation = 'source-in'; y.imageSmoothingEnabled = true; y.drawImage(chartOf(), 0, 0, n, t); x.drawImage(m, 0, 0);
    x.textAlign = 'center'; x.lineJoin = 'round'; const word = (t, wx, wz, s = 30) => { const [a, b] = at(wx, wz); x.font = `600 ${s}px 'Grenze Gotisch',serif`; x.lineWidth = 7; x.strokeStyle = 'rgba(243,233,218,.85)'; x.strokeText(t, a, b); x.fillStyle = '#22161f'; x.fillText(t, a, b); };
    // the tree is seen from everywhere
    { const [a, b] = at(0, -140), g = x.createRadialGradient(a, b, 0, a, b, 70); g.addColorStop(0, 'rgba(255,214,110,.95)'); g.addColorStop(.4, 'rgba(255,190,70,.5)'); g.addColorStop(1, 'rgba(255,190,70,0)'); x.fillStyle = g; x.fillRect(a - 70, b - 70, 140, 140); }
    for (const [r, px, pz] of [['farm', -260, 262], ['castle', -330, -262], ['snow', 300, 206], ['city', 250, -318], ['ruins', 0, -292], ['tower', -165, 668], ['oak', 80, 648], ['shrine', -30, 935], ['hunt', -20, 590], ['ravines', 250, 590], ['rift', -210, 1200], ['meadow', 140, 1120]]) if (F['r_' + r]) word(NAMES[r], px, pz);
    for (const id of pins ? [] : S.camps) { const C = SPOTS.camps[id].at, [a, b] = at(C.x, C.z), s = id === lit ? 17 : 11; x.beginPath(); x.moveTo(a, b - s); x.lineTo(a + s * .8, b + s * .7); x.lineTo(a - s * .8, b + s * .7); x.closePath(); x.lineWidth = 4; x.strokeStyle = '#22161f'; x.stroke(); x.fillStyle = id === lit ? '#ff7a2a' : '#f3e9da'; x.fill(); }
    if (S.drop) { const [a, b] = at(S.drop.x, S.drop.z); x.beginPath(); x.arc(a, b, 9, 0, 7); x.fillStyle = '#ffd27a'; x.lineWidth = 4; x.strokeStyle = '#22161f'; x.stroke(); x.fill(); }
    const z = this.T.A.zone.id, P = this.g.player; if (z === 'land') { const [a, b] = at(P.pos.x, P.pos.z), q = P.yaw; x.save(); x.translate(a, b); x.rotate(Math.PI - q); x.beginPath(); x.moveTo(0, -19); x.lineTo(12, 13); x.lineTo(0, 6); x.lineTo(-12, 13); x.closePath(); x.lineWidth = 6; x.strokeStyle = '#22161f'; x.stroke(); x.fillStyle = PAL[P.id].a; x.fill(); x.restore(); } c.className = 'map'; void region; return c;
  }
  // ---- sounds ----
  ok() { const A = this.g.audio; A.tone(392, 392, .3, .12, 'sine', { wet: .5 }); A.tone(587, 587, .5, .12, 'sine', { at: .08, wet: .6 }); }
  coin() { const A = this.g.audio; A.tone(1480, 1480, .08, .1, 'triangle'); A.tone(1975, 1975, .22, .09, 'triangle', { at: .06, wet: .4 }); }
  hammer() { const A = this.g.audio; for (let i = 0; i < 3; i++) { A.tone(1900 - i * 160, 1500, .22, .14, 'triangle', { at: i * .17, wet: .4 }); A.tone(420, 380, .12, .14, 'square', { at: i * .17 }); } }
  // ---- on the screen while walking ----
  news(t) { const li = document.createElement('li'); li.textContent = t; hud.lastChild.append(li); setTimeout(() => li.remove(), 4200); while (hud.lastChild.children.length > 5) hud.lastChild.firstChild.remove(); }
  hud(dt) { const S = load(), T = this.T, k = [S.souls, S.flask, S.flasks, T.gainT > 0 ? T.gain : 0].join(); if (T.gainT > 0 && (T.gainT -= dt) <= 0) T.gain = 0; if (k === this.hk) return; this.hk = k; hud.children[0].innerHTML = `<b>${S.souls}</b> souls${T.gain ? `<i>+${T.gain}</i>` : ''}`; hud.children[1].innerHTML = '<u></u>'.repeat(S.flask) + '<s></s>'.repeat(Math.max(0, S.flasks - S.flask)); }
  dispose() { this.close(); hud.hidden = true; hud.lastChild.innerHTML = ''; document.body.classList.remove('wild'); }
}
