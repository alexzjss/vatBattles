// The world map of the story: the one tactical map (ui/tacmap) carrying every place, nation and chapter, all on the same land.
// The front shows the section (front.go('atlas')) and hands the menu actions to act(), which answers whether it used them.
import { NACOES, LOCAIS, ROTAS, PAGINAS } from '../story/atlas.js'; import { PLACES, PORTS, at, placeOf, lonlat, nationAt } from '../world/wild/globe.js'; import { tacmap } from './tacmap/tacmap.js'; import { load } from '../combat/wild/save.js'; import { CAPITULOS, ATOS } from '../story/chapters.js'; import { cleared } from '../campaign.js'; import { setOut } from '../combat/wild/jump.js'; import './atlas.css';

const NAT = Object.fromEntries(NACOES.map(n => [n.id, n])), LOC = Object.fromEntries(LOCAIS.map(l => [l.cod, l]));
const chaptersAt = cod => CAPITULOS.filter(c => [].concat(c.local || []).includes(cod));
/** on foot: the Nature always, the others once their port has been reached by ship */
const walkable = id => id === 'natureza' || !!NAT[id] && load().camps.includes('port_' + id);
const fires = id => PLACES.filter(p => p.nacao === id && p.great?.camp).map(p => p.cod);
const playable = c => !!(c.foe || c.from || c.abre);
const state = c => !playable(c) ? ['soon', 'Em produção', 'grey'] : cleared().includes(c.id) ? ['won', 'Vencido', 'green'] : ['ready', 'Jogável', 'yellow'];
/** what a mark on the map says: something to play, everything won, something announced, nothing */
const mood = list => !list.length ? '' : list.some(c => state(c)[0] === 'ready') ? 'ready' : list.some(c => state(c)[0] === 'won') ? 'won' : 'soon';
const inNation = id => CAPITULOS.filter(c => [].concat(c.local || []).some(k => LOC[k]?.nacao === id));
/** the next chapter of the story that happens somewhere on the map */
const nextUp = () => CAPITULOS.find(c => playable(c) && c.local && !cleared().includes(c.id));
const stars = l => !l.perigo ? '<p class="dim">Perigo não avaliado</p>' : `<p>Perigo <span class="stars" aria-label="${l.perigo} de 5">${'★'.repeat(l.perigo)}<i>${'★'.repeat(5 - l.perigo)}</i></span>${l.ate ? ` <span class="dim">pode chegar a ${l.ate}</span>` : ''}</p>`;
const spot = p => ({ x: p.x, z: p.z });
/** how the ground of a nation is */
const BIOME = { vento: 'Planaltos, desertos e vales', metal: 'Canais e serras', agua: 'Montanhas e florestas úmidas', terra: 'Rocha e savana', natureza: 'Mata fechada', fogo: 'Terra queimada', gelo: 'Gelo perpétuo' };

export class Atlas {
  constructor(front, el) { this.front = front; this.el = el; this.T = tacmap(); this.ch = null; this.sel = null; this.nation = 'world'; }

  /** o: { nacao } or { local } opens there; without them, where it was left */
  open(o = {}) {
    const T = this.T, next = nextUp(), l = LOC[o.local]; this.ch = null;
    T.mount(this.el, { cls: 'atlas', focus: id => this.focus(id), pick: id => this.press(id), back: () => this.back(), tool: () => this.centre() });
    T.fog(null); T.player(null); this.draw();
    if (l) this.go(l.cod); else if (o.nacao === 'world' || NAT[o.nacao] && !NAT[o.nacao].fechada) this.frame(o.nacao, !this.seen);
    else if (!this.seen) { const k = [].concat(next?.local || [])[0]; if (k) { this.frame(LOC[k].nacao, true); this.focus(k); } else this.frame('world', true); }
    else this.frame(this.nation, true); /* the camp's map may have moved the eye */
    this.seen = true;
  }
  close() { this.ch = null; this.T.close(); }

  draw() {
    const T = this.T, next = nextUp(), main = [].concat(next?.local || []);
    // every place of the atlas, on the one land
    T.marks([...LOCAIS.map(l => { const p = placeOf(l.cod), L = chaptersAt(l.cod), m = mood(L), isMain = main.includes(l.cod), n = L.filter(playable).length;
      return { id: l.cod, x: p.x, z: p.z, name: l.nome, kind: isMain ? 'main' : m === 'ready' ? 'mission' : m === 'won' ? 'won' : m === 'soon' ? 'soon' : 'place', rank: isMain ? 0 : m ? 1 : 2, num: n > 1 ? n : 0, at: 1900 }; }),
    ...Object.values(PORTS).map(p => ({ id: 'porto:' + p.id, x: p.x, z: p.z, name: 'Porto da ' + NAT[p.id].curto, kind: 'port', rank: 2, at: 1900 }))]);
    const mid = list => ({ x: list.reduce((a, p) => a + p.x, 0) / list.length, z: list.reduce((a, p) => a + p.z, 0) / list.length });
    T.regions([
      ...NACOES.map(n => { const L = PLACES.filter(p => p.nacao === n.id), c = L.length ? mid(L) : spot({ x: at(n.pos[0] * 3.6 - 180, 84 - n.pos[1] * 1.74)[0], z: at(n.pos[0] * 3.6 - 180, 84 - n.pos[1] * 1.74)[1] }), count = inNation(n.id).filter(playable).length;
        return { id: n.id, ...c, text: n.nome, big: true, near: 13000, num: main.some(k => LOC[k]?.nacao === n.id) ? count || 1 : count, tone: main.some(k => LOC[k]?.nacao === n.id) ? 'yellow' : n.fechada ? 'grey' : 'blue' }; }),
      ...PAGINAS.vento.map(([sub, t]) => ({ ...mid(LOCAIS.filter(l => l.sub === sub).map(l => placeOf(l.cod))), text: t, near: 4700, far: 22000, geo: 1 })),
    ]);
    this.tabs(); this.mission(next);
    const here = this.sel && (T.byId[this.sel] ? this.sel : null); if (here) T.select(here); this.where();
  }
  tabs() {
    const main = [].concat(nextUp()?.local || []).map(k => LOC[k]?.nacao);
    const top = this.T.q('.tm-top'); top.innerHTML = '<div class="tm-title">Mapa</div>' + [{ id: 'world', curto: 'Mundo' }, ...NACOES].map(n => `<button data-nat="${n.id}" class="${n.id === this.nation ? 'on' : ''}">${n.curto}${main.includes(n.id) ? '<i>!</i>' : ''}</button>`).join('');
    top.onclick = e => { const b = e.target.closest('[data-nat]'); if (b) { this.sound(0); this.frame(b.dataset.nat); } };
  }
  mission(c) {
    const m = this.T.q('.tm-mission'); if (!c) { m.innerHTML = ''; return; }
    m.innerHTML = `<div class="tag"><span>${ATOS[c.ato].nome}</span><span>${c.cod}</span></div><h3>${c.nome}</h3><p>${c.texto}</p>`;
    m.onclick = () => this.go([].concat(c.local)[0]);
  }
  /** the corner that says where the eye is */
  where() {
    const n = NAT[this.nation], L = n ? inNation(n.id) : CAPITULOS.filter(c => c.local), ready = L.filter(c => state(c)[0] === 'ready').length, next = nextUp(), main = next && (!n || [].concat(next.local).some(k => LOC[k]?.nacao === n.id)) ? 1 : 0;
    this.T.q('.tm-br').innerHTML = `<h2>${n ? n.curto : 'Mundo'}</h2><div><span>Capítulos disponíveis</span><b>${ready}</b></div><div class="y"><span>História principal ◉</span><b>${main}</b></div><p>${n ? `${n.estado} · ${BIOME[n.id]}` : `${LOCAIS.length} locais em sete nações`}</p>`;
  }
  frame(id, now) {
    this.nation = id; this.ch = null; this.tabs(); this.T.lightRoutes(id);
    const L = id === 'world' ? null : PLACES.filter(p => p.nacao === id);
    if (!L) this.T.world(now); else if (L.length) this.T.frame(L, now, 2200); else { const n = NAT[id], [x, z] = at(n.pos[0] * 3.6 - 180, 84 - n.pos[1] * 1.74); this.T.look({ x, z, d: 22000, yaw: 0 }, now); }
    this.where(); if (NAT[id]) { this.sel = id; this.T.select(null); } else if (NAT[this.sel]) this.sel = null; this.info();
  }
  go(k) { const l = LOC[k]; if (!l) return; if (this.nation !== l.nacao) { this.nation = l.nacao; this.tabs(); this.where(); } this.sel = k; this.ch = null; this.T.select(k, { go: 1 }); this.info(); }
  centre() { const k = [].concat(nextUp()?.local || [])[0] || this.sel; if (LOC[k]) { this.sound(0); this.go(k); } else this.frame('world'); }

  act(a) {
    const dir = ['left', 'right', 'up', 'down'].includes(a);
    if (this.ch) {
      const C = this.ch;
      if (dir) { C.i = (C.i + (a === 'up' || a === 'left' ? -1 : 1) + C.list.length) % C.list.length; this.sound(0); this.info(); }
      else if (a === 'confirm') this.press('c:' + C.list[C.i].id); else if (a === 'back') { this.ch = null; this.sound(2); this.info(); } else return false;
      return true;
    }
    if (dir) { const it = this.T.move(a); if (it) { this.sel = it.id; this.sound(0); this.info(); } return true; }
    if (a === 'confirm') return this.press(this.sel), true;
    if (a === 'tab') { const L = ['world', ...NACOES.map(n => n.id)]; this.sound(0); this.frame(L[(L.indexOf(this.nation) + 1) % L.length]); return true; }
    if (a === 'clear') return this.T.tool('turn'), true;
    if (a === 'back' && this.nation !== 'world') { this.sound(2); this.frame('world'); return true; }
    return false;
  }
  back() { if (this.ch) { this.ch = null; return this.info(); } this.front.back(); }

  // ---- focus and choice ----
  sound(k) { this.front.g?.audio?.ui(k); }
  focus(k) { if (!k || k === this.sel && !this.ch) return; this.sel = k; this.ch = null; this.info(); }
  /** where one may set out from: a place with a fire of its own, or the nation once reached */
  camp() { const k = this.sel, p = LOC[k] && placeOf(k); if (p?.great?.camp) return k; const id = LOC[k]?.nacao || (k?.startsWith?.('porto:') ? k.slice(6) : NAT[k] ? k : NAT[this.nation] ? this.nation : null); return id && (walkable(id) || fires(id).length) ? (walkable(id) ? 'nation:' + id : fires(id)[0]) : null; }
  press(k) {
    if (!k) return;
    if (k === 'walk') { const c = this.camp(); if (!c) return this.no(); this.sound(1); if (!c.startsWith('nation:')) load().camp = c; else { const id = c.slice(7); if (id !== 'natureza') load().camp = 'port_' + id; else if (load().camp.startsWith('port_')) load().camp = 'start'; } this.close(); return void setOut(this.front.g); }
    if (k.startsWith('c:')) { const c = CAPITULOS.find(c => c.id === k.slice(2)); if (!c || !playable(c)) return this.no(); this.ch = null; this.sound(1); this.close(); return void this.front.play(c.id); }
    if (NAT[k]) { this.sound(1); return this.frame(k); }
    const L = chaptersAt(k).filter(playable);
    if (!L.length) { if (LOC[k] && this.T.to.d > 2000) { this.sound(1); return this.go(k); } return this.no(); }
    if (L.length === 1) return this.press('c:' + L[0].id);
    this.ch = { list: L, i: Math.max(0, L.findIndex(c => state(c)[0] === 'ready')) }; this.sound(1); this.info();
  }
  no() { this.sound(2); const I = this.T.q('.tm-card'); I.classList.remove('no'); void I.offsetWidth; I.classList.add('no'); }

  info() {
    const I = this.T.q('.tm-card'), k = this.sel, n = NAT[k], l = LOC[k], walk = this.camp(), walkTo = walk && (walk.startsWith('nation:') ? `pela ${NAT[walk.slice(7)].nome}` : `em ${LOC[walk].nome}`);
    const out = walk ? `<button class="act" data-k="walk">Explorar a pé ${walkTo}</button>` : '';
    I.onclick = e => { const b = e.target.closest('[data-k]'); if (b) this.press(b.dataset.k); };
    if (n) {
      const L = inNation(k).filter(playable), won = L.filter(c => state(c)[0] === 'won').length, places = LOCAIS.filter(x => x.nacao === k).length, R = ROTAS.filter(r => r.de === k || r.para === k);
      I.innerHTML = `<h2>${n.nome}</h2><p>${n.texto}</p>` + (n.fechada ? '<h3>Terras ainda fechadas</h3>' : `<h3>Levantamento</h3><div class="row"><b>Locais</b><span>${places}</span></div>${L.length ? `<div class="row"><b>Capítulos vencidos</b><span>${won} de ${L.length}</span></div>` : ''}`)
        + (R.length ? `<h3>Rotas</h3>${R.map(r => `<div class="row"><b>${NAT[r.de === k ? r.para : r.de].curto}</b><span class="dim">${r.texto}</span></div>`).join('')}` : '') + out; return;
    }
    if (k?.startsWith('porto:')) { const id = k.slice(6); I.innerHTML = `<h2>Porto da ${NAT[id].nome}</h2><p>Daqui saem os navios para as outras nações.</p>` + out; return; }
    if (!l) { I.innerHTML = ''; return; }
    const L = chaptersAt(k), C = this.ch, sub = PAGINAS[l.nacao]?.find(p => p[0] === l.sub)?.[1], p = placeOf(k), [lon, lat] = lonlat(p.x, p.z);
    const rows = L.map(c => { const [s, t, tone] = state(c), body = `<span><b>${c.cod || ''}</b> ${c.nome}</span><em class="${tone}">${t}</em>`; return playable(c) ? `<button class="row${C && C.list[C.i] === c ? ' pick' : ''}" data-k="c:${c.id}">${body}</button>` : `<div class="row off">${body}</div>`; }).join('');
    I.innerHTML = `<h2>${l.nome}</h2><p class="dim">${l.cod} · ${NAT[l.nacao].nome}${sub ? ' · ' + sub : ''} · ${Math.abs(lat).toFixed(1)}° ${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(1)}° ${lon < 0 ? 'O' : 'L'}</p><p>${l.frase}</p>${stars(l)}` + (L.length ? `<h3>${C ? 'Qual capítulo?' : L.length > 1 ? 'Capítulos' : 'Capítulo'}</h3>${rows}` : '') + (p.great?.camp ? out : '');
    I.querySelector('.pick')?.scrollIntoView({ block: 'nearest' }); if (!C) I.scrollTop = 0;
  }
}
