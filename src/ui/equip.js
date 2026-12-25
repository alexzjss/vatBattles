import { kbd } from './glyph.js';
// The character sheet: the one screen where a hero is looked after (main menu, before a fight, over the pause and at the camps of the
// open world). Tabs at the left, the hero in the middle (ui/galaxia.js), the words at the right. This file is the only thing the menu knows about it:
//   panel(id, el, g, o)  fills el for the hero `id`. Called every time the screen opens or another team member is shown.
//                     o.view: to look and compare only, nothing changes (pause). o.change(id): puts it on, in place of game.wear.
//                     o.camp: at a fire of the open world, where souls and points are spent. o.tab: the tab to open on.
//   inward()          true when "back" was used up to leave a list of items instead of the screen.
// Any <button> put inside el is reachable with stick, arrows and mouse; its click handler is the action, and it receives a
// bubbling "focused" event when it is highlighted. Choices live in combat/gear.js, which remembers them. See docs/MENU.md.
import { BOON, ITEMS, ROOM, choices, equip, loadout, lent, forged } from '../combat/gear.js'; import { HEROES, ATTRS } from '../combat/tuning.js'; import { FORMS } from '../combat/skillset.js'; import { LABELS } from '../core/input.js';
import { ATTR, raise, cost, level, TREE, tree, closed, learn, knows } from '../combat/wild/progress.js'; import { load } from '../combat/wild/save.js';
import { slotCard, optionCard, detail } from './gearcards.js'; import { icon } from './icons.js'; import { mark } from './marks.js';

const TABS = [['attr', 'Atributos'], ['weapon', 'Arma'], ['skills', 'Técnicas'], ['acc', 'Acessórios'], ['outfit', 'Trajes'], ['tree', 'Habilidades'], ['profile', 'Perfil']];
const SLOTS = { weapon: [['weapon', 0, 'Arma']], outfit: [['outfit', 0, 'Traje']], skills: [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Técnica ' + (i + 1)]), ['ult', 0, 'Supremo']], acc: Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Acessório ' + (i + 1)]) };
const ELEMENT = { Lightning: 'Raio', Corrosion: 'Corrosão', Wind: 'Vento', Light: 'Luz' };
/** the mark of each branch of the tree */
const SIGN = { art2: 'gear', art3: 'gear', might: 'power', breaker: 'duel', grit: 'vigor', stand: 'ending', bond: 'heroes', entrance: 'play', thunder: 'flash', rot: 'souls', tail: 'agility' };

let S = null;   // hero, element, game, tab, the slot whose list is open, the item looked at in it
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
/** in the open world: a skill place the tree has not opened yet */
const shutSlot = ([kind, i]) => kind === 'skills' && !!BOON.open && i >= BOON.open(S.id);
const forge = k => BOON.forge?.(k) || 0, named = k => ITEMS[k] ? ITEMS[k].name + (forge(k) ? ' +' + forge(k) : '') + (forged(k) ? ' (Sindri)' : '') : 'Vazio';
/** what may go in a slot: weapons, outfits and ultimates always hold something, the others may be empty (not the first skill of the open world) */
const options = () => { const [k, i] = S.pick; return shutSlot(S.pick) ? [] : [...choices(S.id, k), ...(ROOM[k] && !(BOON.open && k === 'skills' && !i) ? [null] : [])]; };
const keys = (kind, i, dev) => { const L = LABELS[dev]; return dev === 'touch' ? '' : kind === 'skills' ? dev === 'kb' ? kbd(L['slot' + i], dev) : kbd(L.skill, dev) + kbd(L[['light', 'heavy', 'parry'][i]], dev) : kind === 'ult' ? kbd(L.ult, dev) : ''; };
const q = s => S.el.querySelector(s);

export function panel(id, el, g, o = {}) {
  const f = g.front.f, same = S?.id === id && el.contains(f), kept = same ? Object.entries(f.dataset)[0] : null;
  const tab = o.tab || S?.tab || 'attr'; delete o.tab; S = { id, el, g, o, tab, pick: same && S.tab === tab ? S.pick : null, sel: S?.sel, lit: S?.lit };
  el.innerHTML = `<div class="fc"><h2 class="fhd"><small>${ELEMENT[HEROES[id].element] || HEROES[id].element}</small>${HEROES[id].name}</h2><p class="fpur"></p><button class="fx" data-click="back" aria-label="Voltar">✕</button><nav class="ftabs">${TABS.map(([k, n]) => `<button data-tab="${k}"><i></i>${n}</button>`).join('')}</nav><div class="fbody"></div></div>`;
  const E = el.firstChild;
  E.addEventListener('focused', e => {
    const d = e.target.dataset, was = S.lit; S.lit = e.target;
    if (d.tab !== undefined) { if (d.tab === S.tab) return; /* the tabs change as they are walked; coming back from the words lands on the open one */ if (was?.dataset?.tab !== undefined && was.isConnected) return turn(d.tab); queueMicrotask(() => S.g.front.focus(q(`.ftabs [data-tab="${S.tab}"]`), 1)); }
    else if (d.s !== undefined) { const R = SLOTS[S.tab][+d.s]; tell(R, worn(S.id, R)); if (R[0] === 'skills' || R[0] === 'ult') { S.g.galaxia.cast(); } else if (R[0] === 'acc') S.g.galaxia.try('acc', R[1], worn(S.id, R)); }
    else if (d.o !== undefined) look(+d.o);
    else if (d.n !== undefined) node(d.n);
  });
  E.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab !== undefined) { if (d.tab !== S.tab || S.pick) turn(d.tab); g.audio.ui(0); }
    else if (d.s !== undefined) open(SLOTS[S.tab][+d.s]);
    else if (d.o !== undefined) { if (S.sel === +d.o) take(); else { look(+d.o); g.audio.ui(0); } }
    else if (d.eq) take();
    else if (d.up) spend(raise(id, d.up), `[data-up="${d.up}"]`);
    else if (d.n !== undefined) { node(d.n); if (S.o.camp) spend(learn(id, d.n), `[data-n="${d.n}"]`); }
  });
  g.galaxia.show(id, tab); body(); if (kept) g.front.focus(el.querySelector(`[data-${kept[0]}="${kept[1]}"]`) || el.querySelector('.ftabs .on'), 1);
}
export function inward() { if (!S?.pick || !S.el.querySelector('.fc')) return false; shut(); return true; }

/** another tab */
function turn(tab) { S.tab = tab; S.pick = null; S.g.galaxia.try(null); S.g.galaxia.show(S.id, tab); body(); S.g.front.tips(); if (!S.g.front.f?.isConnected) S.g.front.focus(q('.ftabs .on'), 1); }
/** the list of everything that fits one slot */
function open(R) {
  if (shutSlot(R)) { S.g.audio.ui(2); return tell(R, null); }
  S.pick = R; const now = worn(S.id, R); S.sel = Math.max(0, options().indexOf(now)); S.g.audio.ui(0); body(); S.g.front.focus(q(`[data-o="${S.sel}"]`), 1);
}
/** back to the tab, on the slot that was open */
function shut() { const i = SLOTS[S.tab].findIndex(r => r[1] === S.pick[1] && r[0] === S.pick[0]); S.pick = null; S.g.galaxia.try(null); S.g.galaxia.show(S.id, S.tab); body(); S.g.front.focus(q(`[data-s="${i}"]`) || q('.fact [data-s]') || q('.ftabs .on'), 1); }
/** one of the list, looked at: told at the side and tried on him */
function look(i) {
  const [kind, j] = S.pick, k = options()[i]; S.sel = i; S.el.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('sel', +b.dataset.o === i)); tell(S.pick, k);
  if (kind === 'skills' || kind === 'ult') { if (k) S.g.galaxia.cast(); } else S.g.galaxia.try(kind, j, k);
}
/** put it on */
function take() {
  const { g, o, id } = S; if (o.view) { g.audio.ui(2); return g.front.say('Só para olhar: o equipamento muda antes da luta'); }
  const [kind, i] = S.pick; equip(id, kind, i, options()[S.sel]); g.audio.ui(1); (o.change || (k => g.wear(k)))(id); shut();
}
/** souls or a point spent at a fire */
function spend(ok, again) { const A = S.g.audio; if (ok) { A.tone(392, 392, .3, .12, 'sine', { wet: .5 }); A.tone(587, 587, .5, .12, 'sine', { at: .08, wet: .6 }); S.o.change?.(S.id); } else A.ui(2); const at = q('.fside')?.scrollTop; body(); if (q('.fside')) q('.fside').scrollTop = at; S.g.front.focus(q(again) || q('.ftabs .on'), 1); }

/* ---- what is on the screen ---- */
function body() {
  const { id, o } = S, H = HEROES[id], W = q('.fbody'), F = q('.fc'), dev = S.g.input.device, [kind] = S.pick || [];
  F.dataset.tab = S.tab; F.classList.toggle('pick', !!S.pick); F.classList.toggle('arts', kind === 'skills' || kind === 'ult');
  S.el.querySelectorAll('.ftabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const P = o.camp && load(); q('.fpur').innerHTML = P ? `<span>${mark('souls')}<b>${P.souls}</b> almas</span><span>${mark('tree')}<b>${P.pts}</b> ${P.pts === 1 ? 'ponto' : 'pontos'}</span>` : '';
  if (S.pick) return list();
  if (S.tab === 'attr') { W.innerHTML = `<div class="fside">${attributes()}</div>`; return; }
  if (S.tab === 'tree') return skillTree();
  if (S.tab === 'profile') { W.innerHTML = `<div class="fside"><h3>${H.name}</h3><dl class="fdl"><dt>Elemento</dt><dd>${ELEMENT[H.element] || H.element}</dd><dt>Arma</dt><dd>${ITEMS[loadout(id).weapon]?.name}</dd><dt>Passiva</dt><dd>${H.passive}</dd>${FORMS[H.form] ? `<dt>Forma</dt><dd>${FORMS[H.form].name}</dd>` : ''}</dl><p>${H.line}</p></div>`; return; }
  const R = SLOTS[S.tab];
  if (S.tab === 'weapon' || S.tab === 'outfit') {
    const k = worn(id, R[0]);
    W.innerHTML = `<div class="fside"><div class="fd">${detail(id, S.tab, k, { name: named(k), against: k, forge: forge(k) })}</div></div><div class="fact"><button class="fgo" data-s="0">${o.view ? 'Ver todos' : 'Trocar'}</button></div>`; return;
  }
  W.innerHTML = `<div class="fside"><div class="flist">${R.map((r, i) => { const [k, j, label] = r, it = worn(id, r), no = shutSlot(r); return `<button data-s="${i}" class="fs k-${k}${it && !no ? '' : ' empty'}">${slotCard(id, k, no ? null : it, { label, name: no ? 'Fechado' : named(it), keys: it && !no ? keys(k, j, dev) : '' })}</button>`; }).join('')}</div><div class="fd"></div></div>`;
  tell(R[0], worn(id, R[0]));
}
/** the list of a slot: things at the left with their words at the right; techniques the other way round */
function list() {
  const { id } = S, [kind, , label] = S.pick, now = worn(id, S.pick), arts = kind === 'skills' || kind === 'ult';
  const cards = options().map((k, i) => { const at = k && (SLOTS[S.tab] || []).find(r => worn(id, r) === k); return `<button data-o="${i}" class="go k-${kind}${k === now ? ' on' : ''}${i === S.sel ? ' sel' : ''}">${optionCard(id, kind, k, k === now ? 'Equipado' : at ? 'Em ' + at[2] : k ? '' : 'Deixar livre', named(k))}</button>`; }).join('');
  const act = S.o.view ? '' : '<button class="fgo" data-eq="1">Equipar</button>';
  q('.fbody').innerHTML = `<div class="${arts ? 'flist fopt' : `fgrid k-${kind}`}"><h3>${label}</h3>${cards}</div><div class="${arts ? 'fdet' : 'fside'}"><div class="fd"></div></div><div class="fact">${act}</div>`;
  tell(S.pick, options()[S.sel]);
}
/** the words about one item, for the slot R */
function tell(R, k) {
  const [kind, i] = R, D = q('.fd'); if (!D) return; const now = worn(S.id, R), F = kind === 'skills' && ITEMS[lent(S.id, i)];
  D.className = 'fd gdetail k-' + kind; D.innerHTML = shutSlot(R) ? '<h3>Fechado</h3><p>Abre na árvore de habilidades.</p>' : detail(S.id, kind, k, { name: named(k), against: now, forge: forge(k), was: forge(now) }) + (F ? `<p class="fm">Na ${FORMS[HEROES[S.id].form].name}: ${F.name}</p>` : '');
}
/** the shape he has in any battle, and what he has grown in the open world */
function attributes() {
  const { id, o } = S, H = HEROES[id], P = load(), c = cost(id), poor = P.souls < c;
  const shape = Object.entries(ATTRS).map(([k, n]) => `<div><span>${n}</span><i style="--v:${H.points[k] * 20}%"></i><b>${H.points[k]}</b></div>`).join('');
  const grown = Object.keys(ATTR).map(k => o.camp ? `<button class="fup${poor ? ' dim' : ''}" data-up="${k}">${mark(k)}<b>${ATTR[k].name}<small>${ATTR[k].text}</small></b><em>${P.at[id][k]} → ${P.at[id][k] + 1}</em></button>` : `<div class="fup">${mark(k)}<b>${ATTR[k].name}</b><em>${P.at[id]?.[k] || 0}</em></div>`).join('');
  return `<h3>${H.name}</h3><div class="fst">${shape}</div><h4>Mundo aberto <span>Nível ${level(id)}</span></h4>${grown}<p class="fnote${o.camp && poor ? ' short' : ''}">${o.camp ? `${c} almas para o nível ${level(id) + 1}${poor ? `, faltam ${c - P.souls}` : ''}` : 'Sobe com almas, nas fogueiras.'}</p><p class="fline">${H.line}</p>`;
}
/** the tree as a list, each branch under the one it grows from */
function skillTree() {
  const { id } = S, N = tree(id), kids = k => N.filter(x => TREE[x].need?.[0] === k), rows = [];
  const put = (k, d) => { rows.push([k, d]); kids(k).forEach(x => put(x, d + 1)); }; N.filter(k => !TREE[k].need).forEach(k => put(k, 0));
  q('.fbody').innerHTML = `<div class="fside"><div class="flist ftree">${rows.map(([k, d]) => { const got = knows(id, k), wait = !got && TREE[k].need && !knows(id, TREE[k].need[0]); return `<button data-n="${k}" class="fn ${got ? 'got' : closed(id, k) ? 'shut' : 'can'}" style="--d:${d}"><u>${mark(wait ? 'lock' : SIGN[k])}</u><b>${TREE[k].name}</b><em>${got ? '✓' : TREE[k].cost}</em></button>`; }).join('')}</div><div class="fd gdetail"></div></div>`;
  node(rows[0][0]);
}
function node(k) {
  const D = q('.fd'); if (!D || !TREE[k]) return; const got = knows(S.id, k), shut = closed(S.id, k);
  D.innerHTML = `<h3>${TREE[k].name}</h3><p>${TREE[k].text}</p><p class="fnote${shut && !got ? ' short' : ''}">${got ? 'Aprendido' : S.o.camp ? shut || `Custa ${TREE[k].cost}. Escolha de novo para aprender.` : `Custa ${TREE[k].cost}. Aprende-se nas fogueiras do mundo aberto.`}</p>`;
}
