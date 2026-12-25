// The pages of a camp of the open world, as one screen with tabs: the fire (the three, what is held, the hour), the forge and the
// satchel laid out as a hunters' smithy (rows of icons, what it asks for, what it gives, the hero wearing it at the left), the map
// with travel on it, and the pack. ui/wild.js (Panel) holds them: a page is (panel, button) -> { html, start, info, side, keys }.
import './camp.css';
import { HEROES } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { ITEMS, GEAR, loadout, choices } from '../combat/gear.js'; import { TEAM, load } from '../combat/wild/save.js';
import { BREW, brew, closed, known, count, cap } from '../combat/wild/brew.js';
import { MATS, MAKE, make, temper, plus, stepAt, TOP, afford, weaponName, level, cost } from '../combat/wild/progress.js';
import { effectOf } from '../combat/wild/relics.js'; import { found as secrets } from '../combat/wild/secrets.js'; import { NOTES } from '../combat/wild/data.js'; import { SPOTS } from '../world/wild/regions.js';
import { face } from '../characters/roster.js'; import { weaponCard } from './stats.js'; import { icon } from './icons.js'; import { mark } from './marks.js';

const matIcon = k => icon('mat_' + k), matName = k => k === 'souls' ? 'Almas' : MATS[k], held = (S, k) => k === 'souls' ? S.souls : S.mats[k];
const hourOf = t => t < .22 || t > .84 ? 'Noite' : t < .45 ? 'Manhã' : t < .66 ? 'Dia' : 'Anoitecer';
const HOURS = [['Manhã', .32, 'morning'], ['Anoitecer', .74, 'dusk'], ['Noite', .92, 'night']];
const SECTIONS = [['rest', 'Fogueira', 'vigor'], ['gear', 'Personagens', 'heroes'], ['forge', 'Ferraria', 'forge'], ['map', 'Mapa', 'map'], ['pack', 'Mochila', 'pack']];
const faceImg = id => `<img src="${face(id)}" alt="${HEROES[id].name}" style="--c:${PAL[id].a}">`;
const purse = S => `<div class="cp-purse"><span>${matIcon('souls')}<b>${S.souls}</b> almas</span><span>${mark('tree')}<b>${S.pts}</b> ${S.pts === 1 ? 'ponto' : 'pontos'}</span></div>`;
/** the head of every page: where we are, the sections (only at a fire) and the purse */
function head(P, button, title) {
  const tabs = P.fire ? `<nav class="cp-nav">${SECTIONS.map(([k, n, m]) => button('cp-sec' + (P.at === k ? ' on' : ''), `${mark(m)}<b>${n}</b>`, { go: () => P.at === k ? null : P.open(k) })).join('')}</nav>` : '';
  return { html: `<header class="cp-head"><h1>${title}</h1>${purse(load())}</header>${tabs}` };
}
const out = (P, button) => button('cp-out', P.up ? 'Voltar' : P.at === 'rest' ? 'Levantar' : 'Fechar', { go: () => P.back() });
/** who would have a weapon in hand: whoever carries it now, else whoever may */
const hands = k => TEAM.filter(id => loadout(id).weapon === k);
const bearer = (P, k) => hands(k).includes(P.who) ? P.who : hands(k)[0] || [P.who, ...TEAM].find(id => GEAR[id].weapons?.includes(k)) || TEAM.find(id => choices(id, 'weapon').includes(k)) || P.who;
/** what something asks for, one row for each thing */
const needs = c => `<ul class="cp-needs">${Object.entries(c).filter(([k]) => k !== 'souls').map(([k, n]) => { const h = held(load(), k); return `<li class="${h < n ? 'short' : ''}">${matIcon(k)}<b>${MATS[k]}</b><em>×${n}</em><span>tem ${h}</span></li>`; }).join('')}</ul>`;
const fee = c => c.souls ? `<div class="cp-fee${load().souls < c.souls ? ' short' : ''}">${matIcon('souls')}<span>Custo</span><b>${c.souls}</b><small>almas</small></div>` : '';

/* ---- the fire ---- */
function rest(P, button) {
  const S = load(), C = SPOTS.camps[S.camp], t = P.T.A.time ?? S.time;
  const ready = Object.keys(BREW).filter(k => !closed(k)).length + (S.camp === 'start' ? smithable() : 0);
  let h = head(P, button, C.name).html; const first = SECTIONS.length;
  h += `<div class="cp-party">${TEAM.map(id => { const L = loadout(id), w = L.weapon, up = S.pts > 0 || S.souls >= cost(id);
    return button('cp-hero', `${faceImg(id)}<span><strong style="--c:${PAL[id].a}">${HEROES[id].name}</strong><small>Nível ${level(id)}</small></span><u>${icon(ITEMS[w].icon)}<small>+${plus(w)}</small></u>${(L.acc || []).filter(Boolean).map(k => `<u>${icon(ITEMS[k].icon)}</u>`).join('')}${up ? '<em>pode crescer</em>' : ''}`, { go: () => P.open('gear', { who: id }) }); }).join('')}</div>`;
  h += `<div class="cp-hours"><span>Hora: <b>${hourOf(t)}</b></span>${HOURS.map(([n, to, m]) => button('cp-hour', `${mark(m)}<b>${n}</b>`, { go: () => { P.T.wait(to); P.g.audio.bell(); P.redo(); } })).join('')}${out(P, button)}</div>`;
  h += `<div class="cp-stock">${Object.keys(MATS).map(k => `<span class="${S.mats[k] ? '' : 'none'}" title="${MATS[k]}">${matIcon(k)}<b>${S.mats[k]}</b></span>`).join('')}<span title="Frasco">${mark('vigor')}<b>${S.flask}/${S.flasks}</b></span>${ready ? `<p>${ready} ${ready === 1 ? 'coisa pode ser feita' : 'coisas podem ser feitas'} na ferraria</p>` : ''}</div>`;
  return { html: h, start: first };
}

/* ---- the forge ---- */
/** every weapon anybody of the three may carry, and those still to be made */
function arms() {
  const S = load(), had = [...new Set(TEAM.flatMap(id => [loadout(id).weapon, ...choices(id, 'weapon')]))].filter(k => ITEMS[k] && !MAKE[k] && (ITEMS[k].prop !== 'bare' || hands(k).length));
  return [...had.sort((a, b) => !hands(a).length - !hands(b).length), ...Object.keys(MAKE)];
}
const lacking = k => MAKE[k] && !load().items.includes(k);
const smithable = () => arms().filter(k => lacking(k) ? afford(MAKE[k]) : plus(k) < TOP && afford(stepAt(plus(k)))).length;
const armName = k => ITEMS[k].name === 'Mãos Nuas' ? `Mãos Nuas <small>${HEROES[hands(k)[0]]?.name || ''}</small>` : ITEMS[k].name;
function look(P, k) { const id = bearer(P, k), G = P.g.galaxia; P.preview = k; if (G.id !== id || G.page !== 'weapon') G.show(id, 'weapon'); G.try('weapon', 0, k); }
function armCard(P, k, n, anvil) {
  const S = load(), id = bearer(P, k), no = lacking(k), p = plus(k), ahead = !no && n === p && p < TOP, c = no ? MAKE[k] : n > p ? stepAt(n - 1) : ahead ? stepAt(p) : null, shown = no ? 0 : n;
  const say = no ? (n ? 'Forje a arma primeiro' : !anvil ? 'Só na forja' : afford(c) ? 'Dá para forjar' : 'Falta material') : n < p ? 'Já passou por aqui' : n === p ? (hands(k).length ? 'Em uso' : 'Guardada') : n > p + 1 ? `Antes, o grau +${p + 1}` : !anvil ? 'Só na forja' : afford(c) ? 'Dá para melhorar' : 'Falta material';
  const mine = loadout(id).weapon;
  return `<section class="cp-make"><h2>${ITEMS[k].name}${shown ? ' +' + shown : ''}</h2><div class="cp-big">${icon(ITEMS[k].icon)}</div>${c ? `<h3>${ahead ? `Para o grau +${p + 1}` : 'Materiais necessários'}</h3>${needs(c)}${fee(c)}` : ''}<p class="cp-say">${say}</p></section>
<section class="cp-sheet"><h3>Ficha da arma</h3>${weaponCard(id, k, { against: mine, forge: shown, was: plus(mine) })}<p>${ITEMS[k].text || ''}</p>${shown ? `<p>Grau +${shown}: bate ${8 * shown}% mais forte, com quem a usar.</p>` : ''}<h3>Quem usa</h3><div class="cp-who">${hands(k).map(faceImg).join('') || 'Ninguém agora'}</div></section>`;
}
function useCard(k) {
  if (!known(k)) return `<section class="cp-make"><h2>Receita não achada</h2><div class="cp-big none">${mark('lock')}</div><p class="cp-say">Está em algum lugar da terra</p></section>`;
  const why = closed(k);
  return `<section class="cp-make"><h2>${BREW[k].name}</h2><div class="cp-big">${icon(ITEMS[k].icon)}</div><h3>Materiais necessários</h3>${needs(BREW[k].cost)}<p class="cp-say">${why || 'Dá para fabricar'}</p></section>
<section class="cp-sheet"><h3>Ficha</h3><p>${BREW[k].text}</p><dl><dt>No bornal</dt><dd>${count(k)} / ${cap()}</dd></dl><p>Leve na mão como uma ferramenta: mirar, pesado passa à próxima, leve usa.</p></section>`;
}
const CATS = [['arms', 'Armas'], ['use', 'Uso único']];
function forge(P, button) {
  const S = load(), anvil = !P.fire || S.camp === 'start', cat = P.cat ||= 'arms', first = (P.fire ? SECTIONS.length : 0) + CATS.length;
  let h = head(P, button, cat === 'arms' ? 'Ferraria · Armas' : 'Ferraria · Fabricar').html;
  h += `<div class="cp-list"><h2>${cat === 'arms' ? 'Forjar arma' : 'Fabricar'}</h2><nav class="cp-cats">${CATS.map(([k, n]) => button('cp-cat ' + k + (cat === k ? ' on' : ''), n, { go: () => { P.cat = k; P.mi = null; P.redo0(); }, info: () => '' })).join('')}</nav>
<p class="cp-cols"><span>${cat === 'arms' ? 'Arma' : 'Receita'}</span><span>${cat === 'arms' ? 'Graus' : 'No bornal'}</span></p><div class="cp-scroll">`;
  let start;
  if (cat === 'arms') for (const k of arms()) {
    const no = lacking(k), p = plus(k);
    h += `<div class="cp-row"><b>${armName(k)}</b>`;
    for (let n = 0; n <= TOP; n++) {
      const next = no ? n === 0 : n === p + 1, c = no ? MAKE[k] : n ? stepAt(n - 1) : null, ready = next && anvil && afford(c);
      const state = no ? (n ? 'far' : 'next') : n < p ? 'had' : n === p ? 'now' : next ? 'next' : 'far';
      h += button(`cp-cell ${state}${ready ? ' ready' : ''}`, `${icon(ITEMS[k].icon)}${n ? `<small>+${n}</small>` : ''}${state === 'now' && hands(k).length ? '<em>E</em>' : ''}`, { info: () => { look(P, k); return armCard(P, k, n, anvil); }, go: () => { if (!next || !anvil || !(no ? make(k) : temper(k))) return P.no(); P.T.suit(); P.hammer(); P.redo(); } });
    }
    h += '</div>';
  } else for (const k of Object.keys(BREW)) {
    const has = known(k), n = count(k);
    h += `<div class="cp-row"><b>${has ? BREW[k].name : '— — —'}</b>`;
    for (let i = 0; i < 4; i++) {
      const state = !has || i >= cap() ? 'none' : i < n ? 'had' : i === n ? 'next' : 'far', ready = state === 'next' && !closed(k);
      h += button(`cp-cell ${state}${ready ? ' ready' : ''}`, state === 'none' ? mark('lock') : icon(ITEMS[k].icon), { info: () => useCard(k), go: () => { if (!brew(k)) return P.no(); P.T.again(); P.ok(); P.redo(); } });
    }
    h += '</div>';
  }
  h += `</div></div><div class="cp-foot">${out(P, button)}<span>${cat === 'use' ? 'Confirme para fabricar' : anvil ? 'Confirme sobre o próximo grau para fazer' : 'Aqui só se olha: a forja fica no acampamento da montanha'}</span></div>`;
  // the page opens on what can be made, else on the first weapon in hand: its number is only known once the buttons before it are made
  const cells = [...h.matchAll(/data-i="(\d+)" class="cp-cell next ready/g), ...h.matchAll(/data-i="(\d+)" class="cp-cell (?:now|next)/g)];
  start = cells.length ? +cells[0][1] : first;
  return { html: h, start, side: 'cp-side', keys: cat === 'arms' ? 'uso único' : 'armas' };
}

/* ---- the map, and travel on it ---- */
const LEVELS = [['perto', 'Aqui perto'], ['nacao', 'A nação'], ['mundo', 'O mundo']];
function map(P, button) {
  const S = load(), may = P.fire || (!P.T.battle && S.relics.includes('Corda do castelo infinito'));
  let h = head(P, button, may ? 'Mapa e viagem' : 'Mapa').html, start = 0;
  h += `<nav class="cp-zoom">${LEVELS.map(([k, n]) => button('cp-cat' + ((P.lv || 'perto') === k ? ' on' : ''), n, { go: () => { P.lv = k; P.redo(); }, info: () => { P.aim(null, k); return ''; } })).join('')}</nav><div class="cp-camps"><h2>Acampamentos acesos</h2><div class="cp-scroll">`;
  const camps = Object.keys(SPOTS.camps).filter(k => S.camps.includes(k));
  h += camps.map(k => button('cp-camp' + (k === S.camp ? ' here' : ''), `${mark('travel')}<b>${SPOTS.camps[k].name}</b>${k === S.camp ? '<em>aqui</em>' : ''}`, { info: () => { P.aim(k); return ''; }, go: () => { if (!may || k === S.camp && P.T.A.zone.id === 'land') return P.no(); P.at = null; P.g.pause(false); P.T.jump(k); } })).join('');
  h += `</div></div><ul class="cp-legend"><li><i class="me"></i>Você</li><li><i class="camp"></i>Acampamento</li><li><i class="drop"></i>Almas perdidas</li></ul><div class="cp-foot">${out(P, button)}<span>${may ? 'Confirme sobre um acampamento para viajar' : 'Viaja-se de uma fogueira'}</span></div>`;
  const here = [...h.matchAll(/data-i="(\d+)" class="cp-camp here/g)][0]; start = here ? +here[1] : (P.fire ? SECTIONS.length : 0);
  return { html: h, start, side: 'cp-chart', keys: 'mais longe ou mais perto', info: () => { P.aim(); return ''; } };
}

/* ---- the pack ---- */
const BAGS = [['mats', 'Materiais'], ['gear', 'Armas e ferramentas'], ['relics', 'Relíquias'], ['notes', 'Anotações'], ['secrets', 'Segredos']];
function things(S, bag) {
  const say = (name, body, sym) => ({ name, sym, info: `<section class="cp-make"><h2>${name}</h2><div class="cp-big">${sym}</div></section><section class="cp-sheet">${body}</section>` });
  if (bag === 'mats') return [...Object.keys(MATS).map(k => ({ ...say(MATS[k], `<dl><dt>Na mochila</dt><dd>${S.mats[k]}</dd></dl><p>Serve à forja${Object.values(BREW).some(b => b.cost[k]) ? ' e ao que se fabrica' : ''}.</p>`, matIcon(k)), n: S.mats[k] })), ...Object.keys(BREW).filter(k => count(k)).map(k => ({ ...say(BREW[k].name, `<p>${BREW[k].text}</p><dl><dt>No bornal</dt><dd>${count(k)} / ${cap()}</dd></dl>`, icon(ITEMS[k].icon)), n: count(k) }))];
  if (bag === 'gear') return [...new Set([...S.items, ...TEAM.flatMap(id => [loadout(id).weapon, ...loadout(id).acc])])].filter(k => k && ITEMS[k]).map(k => say(ITEMS[k].name, `<p>${ITEMS[k].text || ''}</p>${ITEMS[k].kind === 'weapon' ? weaponCard(bearer({ who: TEAM[0] }, k), k, { forge: plus(k), was: plus(k) }) : ''}<div class="cp-who">${TEAM.filter(id => loadout(id).weapon === k || loadout(id).acc.includes(k)).map(faceImg).join('')}</div>`, icon(ITEMS[k].icon)));
  if (bag === 'relics') return S.relics.map(r => say(r, `<p>${effectOf(r)}</p><p>Vale enquanto for carregada.</p>`, mark('ending')));
  if (bag === 'notes') return S.notes.map(k => say(NOTES[k].name, `<p class="cp-note">${NOTES[k].text}</p>`, mark('note')));
  return secrets(S.flags).map(t => say(t, '<p>Já descoberto.</p>', mark('note')));
}
const NONE = { mats: 'Nada ainda.', gear: 'Nada ainda.', relics: 'Nenhuma ainda. Cada uma faz uma coisa diferente.', notes: 'Nenhuma anotação ainda.', secrets: 'Nenhum ainda.' };
function pack(P, button) {
  const S = load(), bag = P.bag ||= 'mats', list = things(S, bag), tiles = bag === 'mats' || bag === 'gear' || bag === 'relics', first = (P.fire ? SECTIONS.length : 0) + BAGS.length;
  let h = head(P, button, 'Mochila').html;
  h += `<div class="cp-list"><nav class="cp-cats">${BAGS.map(([k, n]) => button('cp-cat' + (bag === k ? ' on' : ''), n, { go: () => { P.bag = k; P.mi = null; P.redo0(); }, info: () => '' })).join('')}</nav><div class="cp-scroll ${tiles ? 'cp-tiles' : 'cp-lines'}">`;
  h += list.length ? list.map(t => button(tiles ? 'cp-cell' + (t.n === 0 ? ' far' : ' had') : 'cp-camp', tiles ? `${t.sym}${t.n === undefined ? '' : `<small>${t.n}</small>`}` : `${t.sym}<b>${t.name}</b>`, { info: () => t.info, go: () => { } })).join('') : `<p class="cp-none">${NONE[bag]}</p>`;
  h += `</div></div><div class="cp-foot">${out(P, button)}</div>`;
  return { html: h, start: list.length ? first : first - BAGS.length + BAGS.findIndex(b => b[0] === bag), side: 'cp-side', keys: 'outra parte' };
}

export const CAMP = { rest, forge, map, pack };
/** Q or RB: the next part of the page that is open */
export function turnTab(P, d) {
  const step = (L, now) => L[(L.findIndex(q => q[0] === now) + d + L.length) % L.length][0];
  if (P.at === 'forge') P.cat = step(CATS, P.cat); else if (P.at === 'pack') P.bag = step(BAGS, P.bag); else if (P.at === 'map') P.lv = step(LEVELS, P.lv || 'perto'); else return;
  P.mi = null; P.g.audio.ui(0); P.redo0();
}
