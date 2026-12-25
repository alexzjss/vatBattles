// The world map of the story and the maps of the nations. The land is painted once, here, on canvas; the places are buttons over it.
// The front shows the section (front.go('atlas')) and hands the menu actions to act(), which answers whether it used them.
import { NACOES, LOCAIS, ROTAS, PAGINAS } from '../story/atlas.js'; import { LANDS } from '../story/geography.js'; import { chart, rose, around, emblem } from './chart.js'; import { PLACES, at, placeOf } from '../world/wild/globe.js'; import { load } from '../combat/wild/save.js'; import { CAPITULOS } from '../story/chapters.js'; import { cleared } from '../campaign.js'; import { setOut } from '../combat/wild/jump.js'; import './atlas.css';

const NAT = Object.fromEntries(NACOES.map(n => [n.id, n])), LOC = Object.fromEntries(LOCAIS.map(l => [l.cod, l]));
const chaptersAt = cod => CAPITULOS.filter(c => [].concat(c.local || []).includes(cod));
/** on foot: the Nature always, the others once their port has been reached by ship */
const walkable = id => id === 'natureza' || !!NAT[id] && load().camps.includes('port_' + id);
const fires = id => PLACES.filter(p => p.nacao === id && p.great?.camp).map(p => p.cod);
const playable = c => !!(c.foe || c.from || c.abre);
const state = c => !playable(c) ? ['soon', 'Em produção'] : cleared().includes(c.id) ? ['won', 'Vencido'] : ['ready', 'Jogável'];
/** what a mark on the map says: something to play, everything won, something announced, nothing */
const mood = list => !list.length ? '' : list.some(c => state(c)[0] === 'ready') ? 'ready' : list.some(c => state(c)[0] === 'won') ? 'won' : 'soon';
const inNation = id => CAPITULOS.filter(c => [].concat(c.local || []).some(k => LOC[k]?.nacao === id));
const stars = l => !l.perigo ? '<p class="risk none">Perigo não avaliado</p>' : `<p class="risk">Perigo <b aria-label="${l.perigo} de 5">${'★'.repeat(l.perigo)}<i>${'★'.repeat(5 - l.perigo)}</i></b>${l.ate ? ` <span>pode chegar a ${l.ate}</span>` : ''}</p>`;

export class Atlas {
  constructor(front, el) {
    this.front = front; this.el = el; this.view = 'world'; this.page = 'kansas'; this.sel = {}; this.paint = {}; this.ch = null;
    el.innerHTML = '<header><div class="tt"><h1></h1><p></p></div><nav class="tabs"></nav></header><div class="main"><div class="area"><div class="board"><div class="sheet"></div><div class="pins"></div></div></div><aside class="info" aria-live="polite"></aside></div>';
    this.q = s => el.querySelector(s);
    el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); this.touch = e.pointerType === 'touch'; this.was = b?.dataset.key === this.key; });
    el.addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest('.board button, .tabs button'); if (b) this.focus(b.dataset.key); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'), t = this.touch; this.touch = false;
      if (!b) return void this.land(e);
      const k = b.dataset.key; if (t && !this.was && LOC[k]) return this.focus(k); /* a first tap only looks */
      if (LOC[k] || NAT[k]) this.focus(k); this.press(k);
    });
    new ResizeObserver(() => this.labels()).observe(this.q('.board'));
  }

  /** o: { nacao } or { local } opens there; without them, where it was left */
  open(o = {}) {
    const l = LOC[o.local]; if (l) { this.view = l.nacao; if (l.sub) this.page = l.sub; this.sel[this.spot] = l.cod; } else if (o.nacao === 'world' || NAT[o.nacao] && !NAT[o.nacao].fechada) this.view = o.nacao;
    this.ch = null; this.draw();
  }
  close() { this.ch = null; this.paint = {}; this.q('.sheet').replaceChildren(); } /* the sheets are large: give their memory back */

  act(a) {
    const dir = ['left', 'right', 'up', 'down'].includes(a);
    if (this.ch) {
      const C = this.ch;
      if (dir) { C.i = (C.i + (a === 'up' || a === 'left' ? -1 : 1) + C.list.length) % C.list.length; this.sound(0); this.info(); }
      else if (a === 'confirm') this.press('c:' + C.list[C.i].id); else if (a === 'back') { this.ch = null; this.sound(2); this.info(); } else return false;
      return true;
    }
    if (dir) return this.move(a), true;
    if (a === 'confirm') return this.press(this.key), true;
    if (a === 'tab') { const P = PAGINAS[this.view]; if (P) this.press('p:' + P[(P.findIndex(p => p[0] === this.page) + 1) % P.length][0]); return true; }
    if (a === 'back' && this.view !== 'world') return this.leave(), true;
    return false;
  }

  // ---- focus and choice ----
  get spot() { return this.view === 'vento' ? 'vento/' + this.page : this.view; }
  get key() { return this.sel[this.spot]; }
  /** the place in view that has a fire of its own (world/wild/great.js): one may set out straight from it */
  get camp() { const k = this.chosen, p = LOC[k] && placeOf(k); return p?.great?.camp && this.view === p.nacao ? k : walkable(this.view) ? null : fires(this.view)[0] || null; }
  get places() { return LOCAIS.filter(l => l.nacao === this.view && (!PAGINAS[this.view] || l.sub === this.page)); }
  sound(k) { this.front.g?.audio?.ui(k); }
  focus(k) { if (k === this.key || !k) return; this.sel[this.spot] = k; if (LOC[k]) this.chosen = k; if (this.ch) this.ch = null; this.mark(); this.info(); this.labels(); }
  mark() { this.el.querySelectorAll('button[data-key]').forEach(b => b.classList.toggle('sel', b.dataset.key === this.key)); this.el.querySelectorAll('.route').forEach(r => r.classList.toggle('lit', r.dataset.n.split(' ').includes(this.key))); }
  /** the direction is followed on the screen, as in the camp's pages; where nothing lies that way, the list goes on */
  move(a) {
    const L = [...this.el.querySelectorAll('.board button, .tabs button')], at = L.findIndex(b => b.dataset.key === this.key); if (at < 0) return this.focus(L[0]?.dataset.key);
    const side = a === 'left' || a === 'right', s = a === 'up' || a === 'left' ? -1 : 1, mid = b => { const r = (b.querySelector('i') || b).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(L[at]); let best, bd = 1e9;
    L.forEach((b, i) => { if (i === at) return; const [u, v] = mid(b), d = (side ? u - x : v - y) * s, c = Math.abs(side ? v - y : u - x); if (d < 3 || side && c > d * 1.8) return; if (d + c * 2 < bd) { bd = d + c * 2; best = b; } });
    this.focus((best || L[(at + s + L.length) % L.length]).dataset.key); this.sound(0);
  }
  press(k) {
    if (!k) return;
    if (k === 'back') return this.view === 'world' ? this.front.back?.() : this.leave();
    if (k === 'walk' && this.camp) { this.sound(1); load().camp = this.camp; return void setOut(this.front.g); }
    if (k === 'walk') { this.sound(1); if (this.view !== 'natureza') load().camp = 'port_' + this.view; else if (load().camp.startsWith('port_')) load().camp = 'start'; return void setOut(this.front.g); }
    if (k.startsWith('p:')) { this.page = k.slice(2); this.sound(0); this.draw(); return; }
    if (k.startsWith('c:')) { const c = CAPITULOS.find(c => c.id === k.slice(2)); if (!c || !playable(c)) return this.no(); this.ch = null; this.sound(1); return void this.front.play(c.id); }
    const n = NAT[k]; if (n) return n.fechada ? this.no() : this.enter(k);
    const L = chaptersAt(k).filter(playable); if (!L.length) return this.no(); if (L.length === 1) return this.press('c:' + L[0].id);
    this.ch = { list: L, i: Math.max(0, L.findIndex(c => state(c)[0] === 'ready')) }; this.sound(1); this.info();
  }
  no() { this.sound(2); const I = this.q('.info'); I.classList.remove('no'); void I.offsetWidth; I.classList.add('no'); }
  enter(id) { const [x, y] = NAT[id].pos; this.view = id; this.sound(1); this.draw('in', `${x}% ${y}%`); }
  leave() { const from = this.view; this.ch = null; this.view = 'world'; this.sel.world = from; this.sound(2); this.draw('out'); }
  /** a click on a continent of the world map chooses it */
  land(e) {
    if (this.view !== 'world' || !e.target.closest('.sheet')) return; const r = this.q('.sheet').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    const hit = Object.keys(LANDS).find(id => LANDS[id].some(p => inside(world(p), x, y))); if (hit) { this.focus(hit); this.press(hit); }
  }

  // ---- drawing ----
  draw(zoom, origin) {
    const w = this.view === 'world', n = NAT[this.view], P = PAGINAS[this.view], key = w ? 'world' : this.spot;
    this.el.dataset.v = this.view; this.q('h1').textContent = w ? 'Mapa-múndi' : n.nome; this.q('header p').textContent = w ? 'Os focos de Aura na natureza' : n.estado;
    this.q('.tabs').innerHTML = P ? P.map(([id, t]) => { const m = mood(LOCAIS.filter(l => l.sub === id).flatMap(l => chaptersAt(l.cod))); return `<button data-key="p:${id}" class="${id === this.page ? 'on' : ''} ${m}"${id === this.page ? ' aria-current="page"' : ''}>${t}</button>`; }).join('') : '';
    const sheet = this.paint[key] ||= w ? paintWorld() : paintNation(key); this.q('.sheet').replaceChildren(sheet, ...(w ? [routes()] : []));
    const pins = w ? NACOES.map(n => { const L = inNation(n.id), m = mood(L), count = L.filter(playable).length; return `<button data-key="${n.id}" class="nat ${m}${n.fechada ? ' shut' : ''}" style="left:${n.pos[0]}%;top:${n.pos[1]}%;--c:${n.cor}" aria-label="${n.nome}"><i>${n.fechada ? LOCK : glyph(n.id)}</i><b>${n.curto}</b>${count ? `<em>${count}</em>` : ''}</button>`; })
      : this.places.map(l => { const m = mood(chaptersAt(l.cod)), [px, py] = percent(placeOf(l.cod), bounds(key)); return `<button data-key="${l.cod}" class="pin ${m}" style="left:${px.toFixed(2)}%;top:${py.toFixed(2)}%" aria-label="${l.nome}"><i><canvas width="64" height="64" data-kind="${placeOf(l.cod).kind}"></canvas></i><b>${l.nome}</b></button>`; });
    this.q('.pins').innerHTML = pins.join('') + (walkable(this.view) || fires(this.view).length ? '<button data-key="walk" class="walk">Explorar a pé</button>' : '') + `<button data-key="back" class="bk">${w ? 'Voltar' : 'Mapa-múndi'}</button>`;
    for (const c of this.q('.pins').querySelectorAll('canvas[data-kind]')) emblem(c.getContext('2d'), c.dataset.kind, 32, 35, 21);
    const has = k => this.q(`[data-key="${k}"]`); if (!this.key || !has(this.key)) { const L = w ? NACOES.map(n => n.id) : this.places.map(l => l.cod), of = k => w ? inNation(k) : chaptersAt(k); this.sel[this.spot] = L.find(k => mood(of(k)) === 'ready') || L.find(k => of(k).length) || L[0]; }
    const B = this.q('.board'); B.classList.remove('in', 'out'); if (zoom) { B.style.transformOrigin = origin || '50% 50%'; void B.offsetWidth; B.classList.add(zoom); }
    this.mark(); this.info(); this.labels();
  }
  info() {
    const I = this.q('.info'), k = this.key, n = NAT[k], l = LOC[k];
    if (k?.startsWith('p:')) { const [id, t] = PAGINAS.vento.find(p => p[0] === k.slice(2)), L = LOCAIS.filter(l => l.sub === id); I.innerHTML = `<h2>${t}</h2><p>${L.length === 1 ? '1 local' : L.length + ' locais'} nesta página.</p>`; return; }
    if (k === 'walk') { I.innerHTML = `<h2>Explorar a pé</h2><p>${this.camp ? `Começar em ${LOC[this.camp].nome}` : `Caminhar pela ${NAT[this.view].nome}`}.</p>`; return; }
    if (k === 'back') { I.innerHTML = `<h2>${this.view === 'world' ? 'Voltar' : 'Mapa-múndi'}</h2><p>${this.view === 'world' ? 'Sair do mapa.' : 'Voltar a ver o mundo inteiro.'}</p>`; return; }
    if (n) {
      const L = inNation(k), ready = L.filter(playable), won = ready.filter(c => state(c)[0] === 'won').length, places = LOCAIS.filter(l => l.nacao === k).length, R = ROTAS.filter(r => r.de === k || r.para === k);
      I.innerHTML = `<h2>${n.nome}</h2><p class="sub">${n.estado}</p><p>${n.texto}</p>` + (n.fechada ? `<p class="closed">${LOCK} Terras ainda fechadas</p>` : `<p class="tally">${places} locais${ready.length ? `<br>${won} de ${ready.length} capítulos vencidos` : ''}</p>`)
        + (R.length ? `<h3>Rotas</h3><ul class="routes">${R.map(r => `<li><b>${NAT[r.de === k ? r.para : r.de].curto}</b> ${r.texto}</li>`).join('')}</ul>` : ''); return;
    }
    if (!l) { I.innerHTML = ''; return; }
    const L = chaptersAt(k), C = this.ch, sub = PAGINAS[l.nacao]?.find(p => p[0] === l.sub)?.[1];
    const rows = L.map(c => { const [s, t] = state(c), body = `<span>${c.cod ? `<small>${c.cod}</small> ` : ''}${c.nome}</span><em>${t}</em>`; return playable(c) ? `<button data-key="c:${c.id}" class="ch ${s}${C && C.list[C.i] === c ? ' pick' : ''}">${body}</button>` : `<div class="ch ${s}">${body}</div>`; }).join('');
    I.innerHTML = `<p class="code">${l.cod}${sub ? ' · ' + sub : ''}</p><h2>${l.nome}</h2>${stars(l)}<p>${l.frase}</p>` + (L.length ? `<h3>${C ? 'Qual capítulo?' : L.length > 1 ? 'Capítulos' : 'Capítulo'}</h3><div class="chs">${rows}</div>` : '<p class="quiet">Nenhum capítulo acontece aqui.</p>');
    I.querySelector('.pick')?.scrollIntoView({ block: 'nearest' }); if (!C) I.scrollTop = 0;
  }
  /** names are written only where they fit; the one in focus is always written */
  labels() {
    const B = this.q('.board'), w = B.clientWidth, h = B.clientHeight; if (!w || this.view === 'world') return;
    const taken = [], box = (b, i) => ({ x: b.offsetLeft - i / 2, y: b.offsetTop - i / 2, r: b.offsetLeft + i / 2, b: b.offsetTop + i / 2 }), hit = (a, b) => a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y;
    const pins = [...B.querySelectorAll('.pin')];
    for (const b of B.querySelectorAll('.walk, .bk')) taken.push({ x: b.offsetLeft, y: b.offsetTop, r: b.offsetLeft + b.offsetWidth, b: b.offsetTop + b.offsetHeight });
    for (const p of pins) taken.push(box(p, p.firstChild.offsetWidth));
    const rank = p => p.dataset.key === this.key ? 0 : p.classList.contains('ready') ? 1 : p.classList.length > 2 ? 2 : 3;
    for (const p of [...pins].sort((a, b) => rank(a) - rank(b))) {
      const t = p.querySelector('b'), d = p.firstChild.offsetWidth / 2 + 3, tw = t.offsetWidth, th = t.offsetHeight, x = p.offsetLeft, y = p.offsetTop;
      const tries = [[d, -th / 2], [-d - tw, -th / 2], [-tw / 2, d], [-tw / 2, -d - th], [d - 4, d - 6], [-d - tw + 4, d - 6], [d - 4, -d - th + 6], [-d - tw + 4, -d - th + 6]].map(([dx, dy]) => ({ dx, dy, x: x + dx, y: y + dy, r: x + dx + tw, b: y + dy + th })), fits = q => q.x >= 2 && q.y >= 2 && q.r <= w - 2 && q.b <= h - 2;
      let q = tries.find(q => fits(q) && !taken.some(o => hit(q, o)));
      if (!q && !rank(p)) q = tries.find(fits) || tries[0];
      t.classList.toggle('hide', !q); if (q) { taken.push(q); t.style.transform = `translate(${Math.round(q.dx)}px,${Math.round(q.dy)}px)`; }
    }
  }
}

// ---- marks ----
const svg = (body, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
const glyph = id => svg({ vento: '<path d="M3 5h18M6 9h14M7 13h9M10 17h6M12 21h2"/>', metal: '<path d="M12 3l5 6-5 12-5-12zM7 9h10"/>', agua: '<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/>', terra: '<path d="M2 20 9 7l4 7 3-4 6 10z"/>', natureza: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>', fogo: '<path d="M12 3c1 5 7 7 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 3 2 4 2 4s0-6 2-10z"/>', gelo: '<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>' }[id]);

// ---- the sheets: all cut from the ground that is walked (ui/chart.js) ----
const W = 1600, H = 820, world = pts => pts.map(([lon, lat]) => [(lon + 180) / 360 * W, (84 - lat) / 174 * H]);
const ll = s => s.split(' ').map(p => p.split(',').map(Number));
const inside = (pts, a, b) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x, y] = pts[i], [u, v] = pts[j]; if (y > b !== v > b && a < (u - x) * (b - y) / (v - y) + x) c = !c; } return c; };
/** the world sheet keeps the frame of longitude and latitude, so that the routes and the clicks fall where they should */
const GLOBE_BOUNDS = (() => { const [x0, z0] = at(-180, 84), [x1, z1] = at(180, -90); return { x0, z0, x1, z1 }; })(), NW = 1400, NH = 900;
/** what part of the world a nation's sheet (or a page of it) shows */
const bounds = key => { const [id, page] = key.split('/'); return around(PLACES.filter(p => p.nacao === id && (!page || p.sub === page)), NW / NH, .12, 1400); };
const percent = (p, b) => [(p.x - b.x0) / (b.x1 - b.x0) * 100, (p.z - b.z0) / (b.z1 - b.z0) * 100];
function paintWorld() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.drawImage(chart('atlas:world', W, H, GLOBE_BOUNDS, { marks: false, roads: false }), 0, 0); rose(x, 130, 590, 56); return c;
}
function paintNation(key) {
  const c = document.createElement('canvas'); c.width = NW; c.height = NH; const x = c.getContext('2d');
  x.drawImage(chart('atlas:' + key, NW, NH, bounds(key), {}), 0, 0); rose(x, NW - 92, 100, 40); return c;
}

/** the routes lie over the paint, so that the ones of the nation in focus light up */
function routes() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ROTAS.map(r => `<g class="route ${r.meio}" data-n="${r.de} ${r.para}">${r.tracos.map(t => { const p = world(t), d = p.map((q, i) => { if (!i) return `M${q}`; const o = p[i - 1], n = p[i + 1] || q, b = p[i - 2] || o, k = .17; return `C${o[0] + (q[0] - b[0]) * k},${o[1] + (q[1] - b[1]) * k} ${q[0] - (n[0] - o[0]) * k},${q[1] - (n[1] - o[1]) * k} ${q}`; }).join(''); return `<path class="under" d="${d}"/><path d="${d}"/>`; }).join('')}</g>`).join('');
  return s;
}

