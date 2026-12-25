// The bag of the open world: what is carried and what is made of it, on one screen laid out as the inventory of Black Myth: Wukong
// (the composition, never its art): tabs on a stroke of paper across the top, a grid of squares at the left, the words in the middle,
// the thing itself large at the right, and a paper button that makes or betters it. A page of ui/wild.js; dressed by bag.css.
// Choosing a square only looks at it. Confirming the one already looked at, or the paper button, does the work.
import './bag.css';
import { ITEMS, loadout } from '../combat/gear.js'; import { TEAM, load } from '../combat/wild/save.js'; import { BREW, brew, closed, known, count, cap } from '../combat/wild/brew.js';
import { MATS, MAKE, make, temper, step, plus, afford } from '../combat/wild/progress.js'; import { RELICS } from '../combat/wild/relics.js'; import { NOTES } from '../combat/wild/data.js'; import { found as secretsFound } from '../combat/wild/secrets.js';
import { weaponCard } from './stats.js'; import { icon } from './icons.js'; import { mark } from './marks.js'; import { face } from '../characters/roster.js'; import { PAL } from '../vfx/vfx.js'; import { kbd } from './glyph.js';

const TABS = [['inv', 'Inventário'], ['arms', 'Armas'], ['relics', 'Relíquias'], ['diary', 'Diário']], COLS = 4;
export const next = (tab, d) => TABS[(TABS.findIndex(t => t[0] === tab) + d + TABS.length) % TABS.length][0];
const relicKey = name => Object.keys(RELICS).find(k => RELICS[k][0] === name);
const FROM = { m_steel: 'Sobra de arma antiga. A forja ainda o aceita.', m_bone: 'Tirado do que não ficou enterrado.', m_frost: 'Não derrete na mão.', m_horn: 'Quente por dentro, mesmo cortado.', m_amber: 'Raro. Há algo preso dentro.' };

/** what it takes, a small square each: have / need */
const costs = c => `<ul class="cost">${Object.entries(c).map(([k, n]) => { const S = load(), have = k === 'souls' ? S.souls : S.mats[k]; return `<li class="${have < n ? 'short' : ''}">${k === 'souls' ? mark('souls') : icon('m_' + k)}<span>${MATS[k] || 'Almas'}</span><b>${have} / ${n}</b></li>`; }).join('')}</ul>`;
const info = o => `<div class="bd">${o.over ? `<p class="over">${o.over}</p>` : ''}<h2>${o.name}</h2>${o.kind ? `<p class="kind">${o.kind}</p>` : ''}${o.held !== undefined ? `<p class="held">Na mochila <b>${o.held}</b></p>` : ''}${o.body || ''}</div>${o.art ? `<figure>${o.art}</figure>` : ''}<div class="bf">${o.cost ? costs(o.cost) : ''}${o.why ? `<p class="why">${o.why}</p>` : ''}${o.act ? `<button class="act${o.why ? ' off' : ''}">${o.key}${o.act}</button>` : ''}</div>`;

/** the sections of one tab: [title, [cell]]. A cell: { art, name, n, dot, dim, who, info(), act() } */
function sections(P, key) {
  const S = load(), tab = P.tab, fire = P.fire, why = k => !fire ? 'Fabrica-se nos acampamentos.' : closed(k);
  const done = (ok, sound) => { if (ok) { P.T.suit(); sound(); } else P.no(); P.redo(); };
  if (tab === 'inv') {
    const made = Object.keys(BREW).filter(known), tools = S.items.filter(k => ITEMS[k] && ITEMS[k].kind !== 'weapon');
    return [
      ['Fabricáveis', made.map(k => ({ art: icon(ITEMS[k].icon), name: BREW[k].name, n: count(k), dim: !count(k), dot: fire && !closed(k), info: () => info({ over: 'Uso único', name: BREW[k].name, kind: 'Fabricável', held: `${count(k)} / ${cap()}`, body: `<p>${BREW[k].text}</p><p class="soft">Leve na mão como uma ferramenta: mirar, pesado para passar à próxima, leve para usar.</p>`, art: icon(ITEMS[k].icon), cost: BREW[k].cost, why: why(k), act: fire ? 'Fabricar' : '', key }), act: () => done(fire && brew(k), () => P.ok()) })), 'Nenhuma receita ainda. Elas estão pela terra.'],
      ['Materiais', Object.keys(MATS).map(k => ({ art: icon('m_' + k), name: MATS[k], n: S.mats[k], dim: !S.mats[k], info: () => info({ name: MATS[k], kind: 'Material', held: S.mats[k], body: `<p>${FROM['m_' + k]}</p>${uses(k)}`, art: icon('m_' + k) }) }))],
      ['Ferramentas achadas', tools.map(k => ({ art: icon(ITEMS[k].icon), name: ITEMS[k].name, info: () => info({ name: ITEMS[k].name, kind: 'Ferramenta', body: `<p>${ITEMS[k].text || ''}</p><p class="soft">Veste-se em Personagens.</p>`, art: icon(ITEMS[k].icon) }) })), 'Nenhuma ainda.'],
    ];
  }
  if (tab === 'arms') {
    const worn = TEAM.map(id => [id, loadout(id).weapon]).filter(([, k], i, a) => a.findIndex(q => q[1] === k) === i), others = S.items.filter(k => ITEMS[k]?.kind === 'weapon' && !worn.some(w => w[1] === k));
    const own = ([id, k]) => { const c = step(k), no = !c ? 'Não há mais nada a acrescentar.' : !P.smith ? 'A forja fica no acampamento da montanha.' : afford(c) ? '' : 'Falta material'; return { art: icon(ITEMS[k].icon), name: ITEMS[k].name, n: '+' + plus(k), who: id, dot: P.smith && c && afford(c), info: () => info({ over: id ? 'Em uso' : 'Guardada', name: `${ITEMS[k].name}${plus(k) ? ' +' + plus(k) : ''}`, kind: c ? `Na forja: +${plus(k) + 1}, bate 8% mais forte` : 'No limite', body: weaponCard(id || P.who, k, c ? { against: k, forge: plus(k) + 1, was: plus(k) } : { forge: plus(k) }), art: icon(ITEMS[k].icon), cost: c, why: no, act: c && P.smith ? 'Temperar' : '', key }), act: () => done(P.smith && temper(k), () => P.hammer()) }; };
    return [
      ['Em uso', worn.map(own)],
      ['Guardadas', others.map(k => own([null, k]))],
      ['A forjar', Object.keys(MAKE).filter(k => !S.items.includes(k)).map(k => ({ art: icon(ITEMS[k].icon), name: ITEMS[k].name, dim: 1, dot: P.smith && afford(MAKE[k]), info: () => info({ over: 'Ainda não forjada', name: ITEMS[k].name, kind: ITEMS[k].text || '', body: weaponCard(P.who, k, { against: loadout(P.who).weapon, was: plus(loadout(P.who).weapon) }), art: icon(ITEMS[k].icon), cost: MAKE[k], why: !P.smith ? 'A forja fica no acampamento da montanha.' : afford(MAKE[k]) ? '' : 'Falta material', act: P.smith ? 'Forjar' : '', key }), act: () => done(P.smith && make(k), () => P.hammer()) }))],
    ];
  }
  return [['Relíquias', S.relics.map(r => { const k = 'r_' + relicKey(r), text = RELICS[relicKey(r)]?.[1] || ''; return { art: icon(k), name: r, info: () => info({ over: 'Vale para os três', name: r, kind: 'Relíquia', body: `<p>${text}</p>`, art: icon(k) }) }; }), 'Nenhuma ainda. Cada uma faz uma coisa diferente.']];
}
/** where a material goes */
function uses(m) {
  const L = [...Object.keys(BREW).filter(k => known(k) && BREW[k].cost[m]).map(k => BREW[k].name), ...Object.keys(MAKE).filter(k => !load().items.includes(k) && MAKE[k][m]).map(k => ITEMS[k].name), ...(Object.keys(ITEMS).some(k => ITEMS[k].kind === 'weapon' && load().items.includes(k) && step(k)?.[m]) || TEAM.some(id => step(loadout(id).weapon)?.[m]) ? ['Têmpera de armas'] : [])];
  return L.length ? `<p class="soft">Serve para: ${L.join(', ')}.</p>` : '';
}
/** the diary is read, not counted: a column of names */
function diary() {
  const S = load(), page = (name, kind, body) => () => info({ name, kind, body });
  return [
    ['Anotações', S.notes.map(k => ({ name: NOTES[k].name, info: page(NOTES[k].name, 'Anotação', `<p class="nt">${NOTES[k].text}</p>`) })), 'Nada anotado ainda.'],
    ['Segredos', secretsFound(S.flags).map(t => ({ name: t, info: page(t, 'Segredo desvendado', '') }))],
  ];
}

/** the page for ui/wild.js. P: the Panel; tab, fire (things can be made), smith (the forge is at hand) */
export function bag(P) {
  const dev = P.g.hud.dev, key = dev === 'touch' ? '' : kbd(dev === 'kb' ? 'Enter' : dev === 'ps' ? '✕' : 'A', dev), read = P.tab === 'diary', S = load();
  const tabs = TABS.map(([k, n], i) => ({ cls: 'tab' + (k === P.tab ? ' on' : ''), style: `--x:${i}`, html: `<b>${n}</b>`, go: () => { if (k !== P.tab) P.swap(k); } }));
  const items = [], heads = []; let row = 0, h = 0;
  for (const [title, cells, none] of read ? diary() : sections(P, key)) {
    if (!cells.length && !none) continue;
    heads.push(`<h3 style="--y:${row};--h:${h}">${title}${cells.length ? '' : `<small>${none}</small>`}</h3>`); h++;
    cells.forEach((c, i) => {
      const x = read ? 0 : i % COLS, y = read ? row + i : row + Math.floor(i / COLS), at = items.length + tabs.length;
      items.push({ cls: `${read ? 'entry' : 'cell'}${c.dim ? ' dim' : ''}${c.dot ? ' dot' : ''}`, style: `--x:${x};--y:${y};--h:${h}`, info: c.info,
        html: read ? `<b>${c.name}</b>` : `${c.art}${c.n === undefined ? '' : `<b>${c.n}</b>`}${c.who ? `<img src="${face(c.who)}" alt="" style="--c:${PAL[c.who].a}">` : ''}<span class="sr">${c.name}</span>`,
        /* the first press on a square looks at it, the next one works it */
        go: () => { if (P.shown !== at) return P.pick(at); c.act?.(); } });
    });
    row += read ? cells.length : Math.ceil(cells.length / COLS); if (!cells.length) h++; /* room for the line that says why */
  }
  return { title: P.fire ? 'Fogueira' : 'Mochila', tabs, items, info: info({ name: TABS.find(t => t[0] === P.tab)[1], body: '<p>Nada aqui ainda.</p>' }), under: heads.join(''), keys: dev === 'touch' ? '' : `${kbd(dev === 'kb' ? 'Q' : 'RB', dev)} próxima aba`, souls: S.souls };
}
