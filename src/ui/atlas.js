// The world map of the story and the maps of the nations. The land is painted once, here, on canvas; the places are buttons over it.
// The front shows the section (front.go('atlas')) and hands the menu actions to act(), which answers whether it used them.
import { NACOES, LOCAIS, ROTAS, PAGINAS } from '../story/atlas.js'; import { CAPITULOS } from '../story/chapters.js'; import { cleared } from '../campaign.js'; import { setOut } from '../combat/wild/jump.js'; import './atlas.css';

const NAT = Object.fromEntries(NACOES.map(n => [n.id, n])), LOC = Object.fromEntries(LOCAIS.map(l => [l.cod, l]));
const chaptersAt = cod => CAPITULOS.filter(c => [].concat(c.local || []).includes(cod));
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
  get places() { return LOCAIS.filter(l => l.nacao === this.view && (!PAGINAS[this.view] || l.sub === this.page)); }
  sound(k) { this.front.g?.audio?.ui(k); }
  focus(k) { if (k === this.key || !k) return; this.sel[this.spot] = k; if (this.ch) this.ch = null; this.mark(); this.info(); this.labels(); }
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
    if (k === 'walk') { this.sound(1); return void setOut(this.front.g); }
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
      : this.places.map(l => { const m = mood(chaptersAt(l.cod)); return `<button data-key="${l.cod}" class="pin ${m}" style="left:${l.x}%;top:${l.y}%" aria-label="${l.nome}"><i></i><b>${l.nome}</b></button>`; });
    this.q('.pins').innerHTML = pins.join('') + (this.view === 'natureza' ? '<button data-key="walk" class="walk">Explorar a pé</button>' : '') + `<button data-key="back" class="bk">${w ? 'Voltar' : 'Mapa-múndi'}</button>`;
    const has = k => this.q(`[data-key="${k}"]`); if (!this.key || !has(this.key)) { const L = w ? NACOES.map(n => n.id) : this.places.map(l => l.cod), of = k => w ? inNation(k) : chaptersAt(k); this.sel[this.spot] = L.find(k => mood(of(k)) === 'ready') || L.find(k => of(k).length) || L[0]; }
    const B = this.q('.board'); B.classList.remove('in', 'out'); if (zoom) { B.style.transformOrigin = origin || '50% 50%'; void B.offsetWidth; B.classList.add(zoom); }
    this.mark(); this.info(); this.labels();
  }
  info() {
    const I = this.q('.info'), k = this.key, n = NAT[k], l = LOC[k];
    if (k?.startsWith('p:')) { const [id, t] = PAGINAS.vento.find(p => p[0] === k.slice(2)), L = LOCAIS.filter(l => l.sub === id); I.innerHTML = `<h2>${t}</h2><p>${L.length === 1 ? '1 local' : L.length + ' locais'} nesta página.</p>`; return; }
    if (k === 'walk') { I.innerHTML = '<h2>Explorar a pé</h2><p>Caminhar pela Nação da Natureza, sem estrada marcada.</p>'; return; }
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
      t.classList.toggle('hide', !q); if (q) { taken.push(q); t.style.transform = `translate(${Math.round(q.dx + p.firstChild.offsetWidth / 2)}px,${Math.round(q.dy + p.firstChild.offsetHeight / 2)}px)`; }
    }
  }
}

// ---- marks ----
const svg = (body, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
const glyph = id => svg({ vento: '<path d="M3 5h18M6 9h14M7 13h9M10 17h6M12 21h2"/>', metal: '<path d="M12 3l5 6-5 12-5-12zM7 9h10"/>', agua: '<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/>', terra: '<path d="M2 20 9 7l4 7 3-4 6 10z"/>', natureza: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>', fogo: '<path d="M12 3c1 5 7 7 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 3 2 4 2 4s0-6 2-10z"/>', gelo: '<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>' }[id]);

// ---- the world: the continents of the real one, in longitude and latitude, simplified by hand ----
const W = 1600, H = 820;
const ll = s => s.split(' ').map(p => p.split(',').map(Number)), world = pts => pts.map(([lon, lat]) => [(lon + 180) / 360 * W, (84 - lat) / 174 * H]);
const LANDS = {
  vento: [ll('-168,66 -162,70 -141,70 -128,70 -108,68 -96,68 -94,72 -83,70 -87,64 -94,59 -92,57 -82,55 -80,51 -77,62 -70,61 -64,60 -56,52 -66,50 -61,46 -70,43 -74,40 -76,35 -81,31 -80,25 -83,29 -90,29 -97,27 -98,22 -95,18 -91,19 -87,21 -88,16 -83,15 -83,10 -77,8 -81,7 -86,11 -92,15 -105,20 -110,23 -115,30 -118,34 -124,40 -124,48 -133,55 -140,60 -150,61 -158,56 -166,54 -158,59 -166,61 -161,64'), ll('-55,60 -43,60 -22,70 -18,80 -34,83 -58,82 -72,78 -56,73 -52,66')],
  natureza: [ll('-77,8 -72,12 -62,11 -52,5 -50,0 -35,-6 -39,-14 -41,-22 -48,-26 -53,-34 -58,-39 -65,-41 -65,-47 -69,-52 -68,-55 -74,-52 -75,-44 -73,-37 -71,-30 -70,-18 -76,-14 -81,-5 -80,1 -77,4')],
  metal: [ll('-9,37 -9,43 -2,44 -5,48 2,51 8,54 8,57 11,56 10,59 5,59 5,62 13,66 18,70 28,71 40,66 46,68 60,69 61,60 59,52 50,46 47,43 40,44 37,47 31,46 28,43 26,40 23,37 20,40 13,45 14,42 18,40 16,38 11,43 8,44 3,43 0,39 -5,36'), ll('-5,50 1,51 0,53 -2,56 -3,58 -6,58 -5,55 -3,54 -5,52'), ll('-22,64 -14,65 -16,66 -23,66')],
  terra: [ll('-6,36 10,37 11,33 20,31 32,31 34,28 37,22 43,12 51,12 48,5 40,-3 40,-15 35,-22 32,-29 26,-34 18,-35 15,-27 12,-17 13,-8 9,-1 9,4 4,6 -8,4 -13,9 -17,14 -17,21 -10,30'), ll('44,-16 50,-13 47,-25 44,-23')],
  agua: [ll('60,69 73,73 90,76 105,78 130,73 150,71 170,70 180,68 180,65 170,60 163,56 157,51 156,57 164,62 150,59 135,54 141,48 130,42 129,35 126,35 124,40 118,39 122,31 120,26 110,20 106,20 109,12 105,9 100,13 104,1 99,8 98,16 92,22 87,21 80,13 77,8 73,17 70,22 62,25 56,26 60,22 55,17 44,13 39,21 35,28 35,36 27,37 27,40 30,41 41,41 47,43 50,46 59,52 61,60'), ll('130,31 136,34 141,36 142,40 145,44 141,45 140,41 136,37 130,34'), ll('96,5 106,-6 102,-5 98,0'), ll('109,1 117,7 119,1 116,-4 110,-3'), ll('131,-1 141,-3 150,-8 143,-9 138,-7')],
  fogo: [ll('114,-22 122,-18 129,-15 131,-12 137,-12 136,-15 141,-17 142,-11 146,-19 153,-26 150,-37 144,-39 138,-35 132,-32 123,-34 115,-34'), ll('173,-35 178,-38 174,-41 171,-44 167,-46 172,-41')],
  gelo: [ll('-182,-79 -150,-76 -120,-74 -90,-73 -68,-72 -62,-64 -57,-63 -62,-70 -60,-76 -30,-77 -12,-71 0,-70 40,-68 70,-69 90,-66 140,-66 170,-72 182,-79 182,-96 -182,-96')],
};

const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** a hand's line: every long stretch is broken in two and pushed aside, again and again */
function rough(pts, amp, R, closed = true) {
  const out = [], n = pts.length;
  const cut = (a, b, m) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d < 9) return void out.push(a); const k = (R() - .5) * Math.min(d * .34, m), c = [(a[0] + b[0]) / 2 - dy / d * k, (a[1] + b[1]) / 2 + dx / d * k]; cut(a, c, m * .62); cut(c, b, m * .62); };
  for (let i = 0; i < (closed ? n : n - 1); i++) cut(pts[i], pts[(i + 1) % n], amp);
  if (!closed) out.push(pts[n - 1]); return out;
}
const path = (x, pts, closed = true) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (closed) x.closePath(); };
const inside = (pts, a, b) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x, y] = pts[i], [u, v] = pts[j]; if (y > b !== v > b && a < (u - x) * (b - y) / (v - y) + x) c = !c; } return c; };
const stroke = (x, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, fill = (x, c) => { x.fillStyle = c; x.fill(); };
const INK = '#22161f', PAPER = '#d8c49c';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; return [c, x]; };

function parchment(x, w, h, R) {
  x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const a = R() * w, b = R() * h, r = 40 + R() * 190, g = x.createRadialGradient(a, b, 0, a, b, r), dark = R() < .55; g.addColorStop(0, dark ? 'rgba(140,104,62,.14)' : 'rgba(250,236,200,.2)'); g.addColorStop(1, 'rgba(160,120,80,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  for (let i = 0; i < w * h / 260; i++) { x.fillStyle = R() < .5 ? 'rgba(80,52,36,.16)' : 'rgba(255,244,214,.2)'; x.fillRect(R() * w, R() * h, 1 + R() * 1.6, 1 + R() * 1.6); }
}
function frame(x, w, h) {
  const g = x.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, w * .66); g.addColorStop(0, 'rgba(60,30,20,0)'); g.addColorStop(1, 'rgba(60,28,18,.5)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = INK; x.lineWidth = 7; x.strokeRect(9, 9, w - 18, h - 18); x.lineWidth = 2; x.strokeRect(20, 20, w - 40, h - 40);
  for (let i = 20, k = 0; i < w - 20; i += 40, k++) if (k % 2) { x.fillStyle = INK; x.fillRect(i, 12, Math.min(40, w - 20 - i), 6); x.fillRect(i, h - 18, Math.min(40, w - 20 - i), 6); }
  for (let j = 20, k = 0; j < h - 20; j += 40, k++) if (k % 2) { x.fillStyle = INK; x.fillRect(12, j, 6, Math.min(40, h - 20 - j)); x.fillRect(w - 18, j, 6, Math.min(40, h - 20 - j)); }
}
/** the rings an engraver draws in the water around a coast: under the land, which covers their inner half */
function water(x, polys, k = 1) {
  for (const [w, a] of [[34, .1], [21, .17], [10, .3]]) { for (const p of polys) { path(x, p); stroke(x, `rgba(62,62,84,${a})`, w * k); } for (const p of polys) { path(x, p); stroke(x, PAPER, (w - 3.4) * k); } }
}
/** cel shading: the body, a hard shadow to the south east, a lit rim to the north west, ink around */
function mass(x, p, base, shade, lit, k = 1) {
  x.save(); path(x, p); x.clip(); path(x, p); fill(x, shade); x.save(); x.translate(-11 * k, -13 * k); path(x, p); fill(x, base); x.restore(); x.translate(4 * k, 5 * k); path(x, p); stroke(x, lit, 4 * k); x.restore();
}
const ink = (x, p, w = 3.2) => { path(x, p); stroke(x, INK, w); x.save(); x.translate(1.2, 1.6); path(x, p); stroke(x, 'rgba(34,22,31,.35)', w * .5); x.restore(); };
/** points inside a shape, apart from each other */
function scatter(p, n, gap, R) {
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), a = Math.min(...X), b = Math.min(...Y), w = Math.max(...X) - a, h = Math.max(...Y) - b, out = [];
  for (let i = 0; i < n * 30 && out.length < n; i++) { const u = a + R() * w, v = b + R() * h; if (inside(p, u, v) && !out.some(([s, t]) => Math.hypot(s - u, t - v) < gap)) out.push([u, v]); }
  return out.sort((q, r) => q[1] - r[1]);
}

// ---- things drawn on the land; each at a point, s: its size ----
function peak(x, a, b, s, c, shade, snow) {
  const L = [a - s, b + s * .55], T = [a - s * .08, b - s * .75], Rr = [a + s, b + s * .55];
  path(x, [L, T, Rr]); fill(x, c); path(x, [T, Rr, [a + s * .12, b + s * .55], [a + s * .2, b]]); fill(x, shade);
  if (snow) { path(x, [[a - s * .46, b - s * .2], T, [a + s * .42, b - s * .22], [a + s * .2, b - s * .08], [a, b - s * .27], [a - s * .22, b - s * .06]]); fill(x, snow); }
  path(x, [L, T, Rr], false); stroke(x, INK, Math.max(1.6, s * .09));
}
function tree(x, a, b, s, c, shade) {
  x.beginPath(); x.moveTo(a, b + s); x.lineTo(a, b + s * .3); stroke(x, INK, s * .2);
  x.beginPath(); x.arc(a, b, s * .7, 0, 7); fill(x, c); x.save(); x.clip(); x.beginPath(); x.arc(a + s * .35, b + s * .35, s * .65, 0, 7); fill(x, shade); x.restore(); x.beginPath(); x.arc(a, b, s * .7, 0, 7); stroke(x, INK, 1.8);
}
function crystal(x, a, b, s, c, shade) {
  for (const [dx, h, w, t] of [[-.5, .9, .28, -.3], [.48, 1, .28, .32], [0, 1.5, .36, 0]]) { x.save(); x.translate(a + dx * s * .7, b + s * .5); x.rotate(t); const q = [[-w * s, 0], [-w * s, -h * s * .75], [0, -h * s], [w * s, -h * s * .75], [w * s, 0]]; path(x, q); fill(x, c); path(x, [[0, -h * s], [w * s, -h * s * .75], [w * s, 0], [0, 0]]); fill(x, shade); path(x, q); stroke(x, INK, 2); x.restore(); }
}
function tornado(x, a, b, s) {
  const funnel = [[a - s, b - s], [a + s, b - s], [a + s * .5, b - s * .25], [a + s * .2, b + s * .45], [a - s * .05, b + s], [a - s * .1, b + s * .4], [a - s * .45, b - s * .25]];
  path(x, funnel); fill(x, 'rgba(255,255,255,.94)'); ink(x, funnel, 2.6);
  x.save(); path(x, funnel); x.clip(); for (let i = 0; i < 6; i++) { const y = b - s * .82 + i * s * .3, w = s * (1 - i * .14); x.beginPath(); x.ellipse(a - i * s * .02, y - s * .14, w, s * .2, -.08, .1, Math.PI - .1); stroke(x, 'rgba(90,120,128,.85)', 3); } x.restore();
  for (const [dy, r] of [[-1.12, 1.2], [-1.32, .8]]) { x.beginPath(); x.ellipse(a, b + dy * s, r * s, s * .14, -.06, Math.PI * .1, Math.PI * 1.7); stroke(x, 'rgba(255,255,255,.9)', 4); }
}
function flow(x, pts, w, c, R) { const p = rough(pts, 26, R, false); path(x, p, false); stroke(x, INK, w + 4); path(x, p, false); stroke(x, c, w); path(x, p, false); stroke(x, 'rgba(255,255,255,.35)', w * .25); }
function pool(x, a, b, rx, ry, c, R) { const p = rough(Array.from({ length: 10 }, (_, i) => { const t = i / 10 * Math.PI * 2; return [a + Math.cos(t) * rx, b + Math.sin(t) * ry]; }), 18, R); path(x, p); fill(x, c); x.save(); path(x, p); x.clip(); x.translate(7, 9); path(x, p); stroke(x, 'rgba(30,50,80,.3)', 14); x.restore(); ink(x, p, 2.6); }
function compass(x, a, b, s) {
  x.save(); x.translate(a, b); x.beginPath(); x.arc(0, 0, s * .62, 0, 7); stroke(x, INK, 2); x.beginPath(); x.arc(0, 0, s * .7, 0, 7); stroke(x, INK, 1);
  for (let i = 0; i < 8; i++) { const long = i % 2 ? .5 : 1; x.save(); x.rotate(i * Math.PI / 4); path(x, [[0, -s * long], [s * .11, -s * .11], [0, 0]]); fill(x, INK); path(x, [[0, -s * long], [-s * .11, -s * .11], [0, 0]]); fill(x, '#f3e9da'); path(x, [[0, -s * long], [s * .11, -s * .11], [0, 0], [-s * .11, -s * .11]]); stroke(x, INK, 1.4); x.restore(); }
  x.fillStyle = INK; x.font = `600 ${s * .42}px 'Grenze Gotisch',serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; [['N', 0, -1], ['L', 1, 0], ['S', 0, 1], ['O', -1, 0]].forEach(([t, u, v]) => x.fillText(t, u * s * 1.3, v * s * 1.3)); x.restore();
}

/** each nation by its element: [body, shadow, rim] and what grows on it */
const SKIN = {
  vento: [['#a9bfaa', '#728b84', '#e4efdd'], (x, p, R, big) => { if (big) for (const [a, b] of scatter(p, 46, 34, R)) { x.beginPath(); x.moveTo(a - 11, b); x.quadraticCurveTo(a, b - 8, a + 9, b - 1); x.arc(a + 7, b + 1, 4, -1, 2.4); stroke(x, 'rgba(240,250,244,.8)', 2.4); } }],
  metal: [['#9e94b4', '#6b6087', '#e2dcf0'], (x, p, R, big) => { for (const [a, b] of scatter(p, big ? 17 : 0, 36, R)) crystal(x, a, b, 9 + R() * 8, '#e8e0f6', '#a797c8'); }],
  agua: [['#82b0ce', '#4f7ea8', '#dff2fb'], (x, p, R, big) => { for (const [a, b] of scatter(p, big ? 62 : 0, 44, R)) { const s = 9 + R() * 12, q = [[a - s, b + s * .2], [a - s * .2, b - s * .7], [a + s * .9, b - s * .1], [a + s * .1, b + s * .7]]; path(x, q); fill(x, R() < .5 ? '#c3e3f4' : '#a4cde8'); path(x, [q[0], q[1], [a, b]]); fill(x, 'rgba(255,255,255,.6)'); path(x, q); stroke(x, 'rgba(34,48,80,.6)', 1.6); } }],
  terra: [['#c4955c', '#8c6040', '#ecc890'], (x, p, R, big) => { if (!big) return; for (const [a, b] of scatter(p, 34, 44, R)) peak(x, a, b, 12 + R() * 9, '#d6a86c', '#7c5238'); }],
  natureza: [['#7f9d55', '#4f6d40', '#c6d488'], (x, p, R, big) => { for (const [a, b] of scatter(p, big ? 70 : 0, 24, R)) tree(x, a, b, 7 + R() * 5, '#5f8c45', '#35582f'); for (const [a, b] of scatter(p, big ? 60 : 0, 20, R)) { path(x, [[a, b - 6], [a + 2, b - 1], [a + 6, b], [a + 2, b + 1], [a, b + 6], [a - 2, b + 1], [a - 6, b], [a - 2, b - 1]]); fill(x, '#ffd56a'); } }],
  fogo: [['#8c4c40', '#5a2c2c', '#d88a5c'], (x, p, R, big) => { if (!big) return; for (const [a, b] of scatter(p, 11, 46, R)) { const q = rough([[a - 22, b - 8], [a - 4, b + 4], [a + 8, b - 3], [a + 24, b + 12]], 16, R, false); path(x, q, false); stroke(x, '#ff7a2a', 6); path(x, q, false); stroke(x, '#ffd56a', 2); } for (const [a, b] of scatter(p, 5, 60, R)) { peak(x, a, b, 19, '#6e3830', '#3c1c20'); x.beginPath(); x.ellipse(a - 2, b - 13, 5, 3.4, 0, 0, 7); fill(x, '#ffb341'); } }],
  gelo: [['#e2ecf0', '#a9c2d4', '#ffffff'], (x, p, R, big) => { if (big) for (const [a, b] of scatter(p.filter(q => q[1] < H + 4), 60, 40, R)) if (b < H - 28) peak(x, a, b, 8 + R() * 10, '#f6fbfd', '#98b4cc'); }],
};

function paintWorld() {
  const [c, x] = canvas(W, H), R = rng(7); parchment(x, W, H, R);
  /* the lines of the chart, under everything */
  for (let lon = -150; lon <= 150; lon += 30) { const a = (lon + 180) / 360 * W; path(x, [[a, 20], [a, H - 20]], false); stroke(x, 'rgba(90,60,40,.16)', 1.5); }
  for (let lat = -60; lat <= 60; lat += 30) { const b = (84 - lat) / 174 * H; path(x, [[20, b], [W - 20, b]], false); stroke(x, 'rgba(90,60,40,.16)', 1.5); }
  for (let i = 0; i < 260; i++) { const a = 30 + R() * (W - 60), b = 30 + R() * (H - 60); x.beginPath(); x.moveTo(a - 9, b); x.quadraticCurveTo(a - 4, b - 6, a, b); x.quadraticCurveTo(a + 4, b - 6, a + 9, b); stroke(x, 'rgba(66,70,96,.24)', 1.6); }
  const L = Object.entries(LANDS).map(([id, polys], k) => [id, polys.map((p, i) => rough(world(p), 15, rng(31 + k * 9 + i)))]);
  water(x, L.flatMap(q => q[1]));
  for (const [id, polys] of L) { const [[base, shade, lit], deco] = SKIN[id]; polys.forEach((p, i) => { mass(x, p, base, shade, lit, i ? .5 : 1); x.save(); path(x, p); x.clip(); deco(x, p, rng(101 + i + id.length * 13), !i); x.restore(); ink(x, p, i ? 2.2 : 3.2); }); }
  /* the sign of each element, larger than life */
  const at = (lon, lat) => world([[lon, lat]])[0];
  for (const [lon, lat, s] of [[-101, 37, 46], [-117, 58, 24], [-82, 42, 20]]) tornado(x, ...at(lon, lat), s);
  for (const [lon, lat, s] of [[29, 56, 30], [48, 62, 20]]) crystal(x, ...at(lon, lat), s, '#f2ecff', '#9d8cc4');
  for (const [lon, lat, s] of [[92, 34, 36], [112, 62, 26]]) crystal(x, ...at(lon, lat), s, '#e6f8ff', '#77b4da');
  peak(x, ...at(22, 8), 46, '#e0b274', '#73492f');
  peak(x, ...at(134, -23), 36, '#7a3f34', '#3c1c20'); { const [a, b] = at(134, -23); x.beginPath(); x.ellipse(a - 3, b - 25, 9, 5, 0, 0, 7); fill(x, '#ffb341'); stroke(x, INK, 2); flow(x, [[a - 3, b - 22], [a - 10, b - 2], [a - 4, b + 18]], 5, '#ff8a34', R); }
  for (const [lon, lat] of [[-58, -6], [-61, -22]]) { const [a, b] = at(lon, lat); tree(x, a - 14, b + 6, 15, '#c8a93c', '#8a6a24'); tree(x, a + 14, b + 2, 17, '#6c9a48', '#3b5f30'); tree(x, a, b - 8, 19, '#80ad52', '#46702f'); }
  compass(x, 120, 560, 56); frame(x, W, H); return c;
}
/** the routes lie over the paint, so that the ones of the nation in focus light up */
function routes() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ROTAS.map(r => `<g class="route ${r.meio}" data-n="${r.de} ${r.para}">${r.tracos.map(t => { const p = world(t), d = p.map((q, i) => { if (!i) return `M${q}`; const o = p[i - 1], n = p[i + 1] || q, b = p[i - 2] || o, k = .17; return `C${o[0] + (q[0] - b[0]) * k},${o[1] + (q[1] - b[1]) * k} ${q[0] - (n[0] - o[0]) * k},${q[1] - (n[1] - o[1]) * k} ${q}`; }).join(''); return `<path class="under" d="${d}"/><path d="${d}"/>`; }).join('')}</g>`).join('');
  return s;
}

// ---- the nations, on sheets of 1400 by 900; positions in percent, like the places ----
const NW = 1400, NH = 900, P = s => ll(s).map(([a, b]) => [a * NW / 100, b * NH / 100]);
function paintNation(key) {
  const [id, page] = key.split('/'), [c, x] = canvas(NW, NH), R = rng([...key].reduce((n, q) => n * 31 + q.charCodeAt(0) | 0, 5)); parchment(x, NW, NH, R);
  for (let i = 0; i < 190; i++) { const a = R() * NW, b = R() * NH; x.beginPath(); x.moveTo(a - 11, b); x.quadraticCurveTo(a - 5, b - 7, a, b); x.quadraticCurveTo(a + 5, b - 7, a + 11, b); stroke(x, 'rgba(66,70,96,.26)', 1.8); }
  const S = SHEETS[page || id], polys = S.land.map(p => rough(P(p), 44, R));
  water(x, polys, 1.5); const [base, shade, lit] = S.tone || SKIN[id][0];
  for (const p of polys) { mass(x, p, base, shade, lit, 1.6); x.save(); path(x, p); x.clip();
    /* quiet texture, so that names stay readable over it */
    for (const [a, b] of scatter(p, 240, 46, R)) { x.beginPath(); x.moveTo(a - 7, b); x.lineTo(a - 2, b - 6); x.moveTo(a, b); x.lineTo(a + 3, b - 8); x.moveTo(a + 6, b); x.lineTo(a + 9, b - 5); stroke(x, 'rgba(34,22,31,.2)', 1.8); }
    x.restore(); }
  const T = things(x, R); x.save(); S.draw(T, x, R); x.restore(); for (const p of polys) ink(x, p, 4);
  compass(x, ...S.rose, 40); frame(x, NW, NH); return c;
}
/** the pieces of a nation's sheet, in percent */
function things(x, R) {
  const px = (a, b) => [a * NW / 100, b * NH / 100];
  const many = (a, b, rx, ry, n, gap, f) => { const [u, v] = px(a, b), [w, h] = px(rx, ry), p = Array.from({ length: 12 }, (_, i) => [u + Math.cos(i / 12 * Math.PI * 2) * w, v + Math.sin(i / 12 * Math.PI * 2) * h]); for (const [s, t] of scatter(p, n, gap, R)) f(s, t); };
  return {
    px,
    wash: (a, b, rx, ry, c) => { const [u, v] = px(a, b), [w, h] = px(rx, ry); x.save(); x.translate(u, v); x.scale(w, h); const g = x.createRadialGradient(0, 0, .2, 0, 0, 1); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); },
    hills: (a, b, rx, ry, n, s = 26, c = '#cbb28a', d = '#7d6252', snow) => many(a, b, rx, ry, n, s * 1.5, (u, v) => peak(x, u, v, s * (.75 + R() * .5), c, d, snow)),
    peak: (a, b, s, c = '#bfa890', d = '#6e5560', snow = '#fbfdff') => peak(x, ...px(a, b), s, c, d, snow),
    woods: (a, b, rx, ry, n, c = '#6f8c4e', d = '#405c36') => many(a, b, rx, ry, n, 17, (u, v) => tree(x, u, v, 9 + R() * 5, c, d)),
    river: (s, w = 13, c = '#6fa6c4') => flow(x, P(s), w, c, R),
    lake: (a, b, rx, ry, c = '#6fa6c4') => pool(x, ...px(a, b), ...px(rx, ry), c, R),
    town: (a, b, n = 9, spread = 5) => many(a, b, spread, spread * 1.2, n, 26, (u, v) => { const s = 9 + R() * 4; path(x, [[u - s, v], [u + s, v], [u + s, v + s * 1.1], [u - s, v + s * 1.1]]); fill(x, '#efe0c0'); stroke(x, INK, 2); path(x, [[u - s * 1.3, v], [u, v - s], [u + s * 1.3, v]]); fill(x, '#a8503c'); stroke(x, INK, 2); }),
    castle: (a, b, s = 30, c = '#d9cbb0') => { const [u, v] = px(a, b); for (const [dx, h, w] of [[-1, 1.1, .34], [1, 1.1, .34], [0, 1.6, .5]]) { const cx = u + dx * s * .8; path(x, [[cx - w * s, v + s * .5], [cx - w * s, v + s * .5 - h * s], [cx + w * s, v + s * .5 - h * s], [cx + w * s, v + s * .5]]); fill(x, c); stroke(x, INK, 2.6); path(x, [[cx - w * s * 1.25, v + s * .5 - h * s], [cx, v + s * .5 - h * s - s * .7], [cx + w * s * 1.25, v + s * .5 - h * s]]); fill(x, '#5c4a72'); stroke(x, INK, 2.6); } },
    line: (s, c, w, dash = []) => { const p = P(s); x.save(); x.setLineDash(dash); path(x, p, false); stroke(x, c, w); x.restore(); },
    wall: s => { const p = P(s); path(x, p, false); stroke(x, INK, 22); path(x, p, false); stroke(x, '#c9bda6', 15); x.save(); x.setLineDash([3, 22]); path(x, p, false); stroke(x, INK, 15); x.restore(); },
    /** a crack in the ground: broken like a coast */
    rift: (s, w) => { const p = rough(P(s), 60, R, false); path(x, p, false); stroke(x, INK, w + 6); path(x, p, false); stroke(x, '#4a3440', w); },
    bolts: (s, c) => { const p = rough(P(s), 70, R, false); path(x, p, false); stroke(x, c.replace('1)', '.35)'), 26); path(x, p, false); stroke(x, c, 5); path(x, p, false); stroke(x, '#fff', 1.6); },
    stones: (a, b, r, n, c = '#d8d2c6') => { const [u, v] = px(a, b); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, s = u + Math.cos(t) * r, q = v + Math.sin(t) * r * .55; path(x, [[s - 6, q], [s - 4, q - 18], [s + 4, q - 20], [s + 6, q]]); fill(x, c); stroke(x, INK, 2.2); } },
  };
}

const FULL = '-4,-4 104,-4 104,104 -4,104';
const SHEETS = {
  kansas: { land: ['-4,-4 95,-4 93,20 98,44 90,63 97,82 94,104 -4,104'], tone: ['#c3b878', '#8f8658', '#eee3a8'], rose: [1310, 180], draw: T => {
    T.wash(75, 13, 26, 22, 'rgba(244,248,255,.95)'); T.hills(76, 10, 17, 8, 12, 30, '#d6d2d2', '#8a8494', '#fbfdff'); T.peak(75, 17, 46);
    T.river('72,17 68,34 72,50 66,64 60,76 68,88 66,104'); T.woods(13, 80, 12, 14, 60); T.woods(28, 17, 8, 9, 18); T.woods(26, 90, 7, 8, 14);
    T.peak(14, 64, 62, '#c6a878', '#7a5a46', null); T.lake(76, 80, 8, 7); T.lake(9, 92, 3.5, 3);
    T.peak(50, 46, 66, '#c9b184', '#8a6c50', null); T.castle(50, 40, 34); T.town(50, 53, 16, 11); T.line('50,62 58,58 66,52 74,30', 'rgba(110,70,44,.75)', 6, [14, 10]); T.woods(84, 30, 6, 9, 14); T.woods(40, 26, 6, 6, 12);
  } },
  york: { land: [FULL], tone: ['#d0a26c', '#9a6a46', '#f2d09a'], rose: [1320, 110], draw: T => {
    T.wash(34, 36, 34, 30, 'rgba(178,66,46,.85)'); T.hills(36, 28, 24, 9, 17, 32, '#c4634a', '#7c3430'); T.hills(24, 46, 16, 8, 8, 30, '#c4634a', '#7c3430');
    T.river('-2,30 18,40 34,42 45,38 58,44 72,40 88,48 104,44', 12); T.town(70, 20, 22, 14); T.town(82, 52, 6, 5); T.town(13, 20, 5, 5);
    T.hills(14, 82, 12, 12, 9, 34); T.woods(58, 58, 7, 9, 16); T.woods(90, 88, 9, 9, 22); T.woods(40, 92, 12, 6, 16);
  } },
  norte: { land: [FULL], tone: ['#b9c3b4', '#83909c', '#eaf2ee'], rose: [1320, 640], draw: T => {
    T.wash(50, -6, 90, 62, 'rgba(250,252,255,1)'); T.wash(64, 8, 20, 11, 'rgba(90,224,170,.75)'); T.wash(74, 12, 14, 9, 'rgba(170,130,240,.6)');
    T.hills(22, 6, 18, 6, 10, 30, '#d9dde6', '#8089a0', '#fff'); T.hills(82, 40, 14, 7, 8, 26, '#d9dde6', '#8089a0', '#fff'); T.peak(42, 16, 86); T.peak(34, 17, 46); T.peak(50, 18, 40); T.peak(26, 29, 40);
    T.lake(11, 18, 5, 5); T.lake(46, 66, 6, 4.5); T.lake(28, 50, 6, 5, '#7f9fc0'); T.hills(26, 45, 12, 8, 7, 24, '#8fa6c4', '#4e6488');
    T.woods(70, 46, 11, 9, 48, '#4c5e48', '#2a3830'); T.woods(34, 88, 16, 8, 30); T.woods(66, 90, 9, 7, 14); T.town(91, 15, 11, 6); T.castle(52, 33, 22); T.castle(79, 27, 22, '#dff1fb'); T.stones(18, 67, 42, 5); 
  } },
  /* the states where the hunts were: the outline of the real country */
  estados: { land: ['4,9 30,6 50,6 62,19 68,32 77,23 85,18 94,14 89,30 84,39 81,56 73,69 74,82 76,90 70,82 66,72 58,73 52,76 46,77 44,86 36,77 30,69 21,64 14,64 8,54 3,40'], tone: ['#c6bd8c', '#8c8a66', '#efe6b8'], rose: [1270, 780], draw: T => {
    T.hills(22, 33, 8, 22, 22, 25); T.hills(9, 40, 3, 12, 6, 20); T.hills(73, 49, 4, 10, 7, 17, '#b9b48c', '#6e7058');
    T.lake(58, 16, 5, 3.5); T.lake(64, 24, 2.4, 6); T.lake(70, 21, 3.6, 4.5); T.lake(73, 31, 4.5, 2);
    T.river('53,11 55,24 58,42 60,56 56,70 57,77', 10); T.river('25,13 40,24 46,34 52,42 59,47', 7); T.river('42,8 43,16 47,24', 6); T.river('83,28 80,31 72,42 66,47 60,57', 6);
    T.woods(79, 36, 5, 5, 14); T.woods(68, 37, 4, 4, 8); T.town(86, 24, 5, 3);
  } },
  fronteira: { land: ['-4,-4 74,-4 66,18 72,40 64,60 74,80 68,104 -4,104'], tone: ['#a99c8c', '#6f6274', '#dccfbc'], rose: [105, 110], draw: (T, x) => {
    T.wash(10, 90, 40, 30, 'rgba(196,184,112,.9)'); T.wall('-3,80 14,76 30,79 46,74 68,78'); T.hills(34, 58, 30, 8, 24, 40, '#9c8c92', '#54405a'); T.hills(36, 30, 30, 9, 24, 44, '#9c8c92', '#54405a', '#efe8ee');
    T.river('28,36 30,50 26,62 30,74', 16, '#a9d8e8'); T.river('44,34 47,46 43,58', 10, '#a9d8e8');
    T.line('50,45 62,40 76,34', INK, 16); T.line('50,45 62,40 76,34', '#cbbfa8', 9);
    const [a, b] = T.px(82, 36); x.beginPath(); x.ellipse(a, b + 150, 90, 20, 0, 0, 7); fill(x, 'rgba(34,22,31,.22)');
    path(x, [[a - 120, b + 24], [a + 120, b + 24], [a + 60, b + 70], [a + 14, b + 120], [a - 40, b + 78]]); fill(x, '#7a6472'); stroke(x, INK, 4); T.castle(82, 35, 62);
  } },
  agua: { tone: ['#b7ccd6', '#7d98ae', '#f2fafc'], land: ['-4,-4 104,-4 104,104 62,104 46,94 30,93 17,86 13,96 -4,92 -4,70 4,62 -4,54'], rose: [1320, 790], draw: (T, x) => {
    T.wash(62, -4, 74, 44, 'rgba(248,252,255,1)'); T.hills(66, 8, 16, 6, 9, 30, '#dbe8f4', '#7e9cc0', '#fff'); T.peak(72, 21, 74); T.peak(39, 17, 50); T.hills(91, 17, 7, 5, 4, 30, '#dbe8f4', '#7e9cc0', '#fff');
    T.river('72,27 62,36 56,44 44,56 36,66 23,76 15,92', 14); T.lake(55, 45, 9, 8); T.woods(55, 45, 2.4, 2, 6, '#5d7f68', '#33503f');
    T.rift('32,45 35,54 32,62 35,70', 16);
    T.woods(45, 60, 7, 8, 22, '#b9f0e0', '#4f9a9c'); T.woods(66, 57, 9, 9, 34, '#3f5a58', '#22343c'); T.woods(60, 72, 6, 6, 16); T.hills(87, 48, 6, 7, 6, 24, '#dbe8f4', '#6f8eb8', '#fff');
    T.town(23, 57, 16, 8); T.town(26, 39, 7, 5); T.stones(23, 82, 52, 12);
    const [a, b] = T.px(23, 58); x.beginPath(); x.arc(a, b + 14, 140, Math.PI, 0); x.closePath(); fill(x, 'rgba(190,230,255,.3)'); stroke(x, INK, 4); x.beginPath(); x.arc(a, b + 14, 122, Math.PI * 1.12, Math.PI * 1.42); stroke(x, 'rgba(255,255,255,.85)', 7);
  } },
  metal: { land: ['-4,-4 104,-4 104,104 14,104 6,88 12,73 1,66 11,59 -4,50'], rose: [1320, 800], draw: T => {
    T.river('-3,6 12,10 24,8 36,12 42,4 44,-3', 26); T.hills(86, 12, 10, 8, 8, 40, '#c3bad2', '#685c82', '#fff'); T.peak(85, 18, 66); T.line('85,11 83,16 87,19 84,25', INK, 5);
    T.hills(9, 59, 3, 2, 2, 34); T.hills(9, 76, 3, 2, 2, 34);
    T.woods(19, 20, 12, 12, 70, '#3c3c50', '#201e30'); T.woods(61, 30, 9, 9, 40, '#57704c', '#33472f'); T.woods(92, 66, 6, 14, 20);
    T.river('58,4 56,22 52,32 56,42 46,48 36,42 38,30 50,30', 11); T.peak(46, 42, 52, '#bcaecc', '#6c5c86', null); T.castle(46, 37, 30);
    T.town(22, 49, 12, 7); T.town(55, 81, 11, 7); T.town(73, 72, 8, 6); T.wash(73, 68, 13, 14, 'rgba(34,26,38,.7)'); T.town(80, 52, 4, 4); T.stones(62, 51, 46, 10);
  } },
  terra: { land: ['13,-4 104,-4 104,104 20,104 10,90 15,76 6,64 12,52 5,40 16,28 9,14'], rose: [1320, 800], draw: (T, x) => {
    T.hills(34, 14, 12, 8, 10, 34, '#d9ac70', '#80543a'); T.hills(88, 58, 10, 20, 14, 34, '#d9ac70', '#80543a'); T.hills(46, 80, 14, 9, 10, 30, '#d9ac70', '#80543a'); T.hills(30, 66, 8, 6, 5, 26, '#d9ac70', '#80543a');
    T.woods(55, 23, 8, 8, 20, '#6c7448', '#414c2e');
    T.town(43, 44, 26, 10); T.castle(62, 50, 24, '#c9bfd0');
    const [a, b] = T.px(70, 77); x.beginPath(); x.ellipse(a, b + 10, 110, 58, 0, 0, 7); fill(x, '#8a5a3c'); stroke(x, INK, 4); x.beginPath(); x.ellipse(a, b + 18, 78, 36, 0, 0, 7); fill(x, '#54342c'); stroke(x, INK, 3);
    
  } },
  /* as drawn: snow peaks to the north west, forest north, the canyon across, the lakes, the range and the barrier to the west */
  natureza: { land: ['-4,-4 92,-4 96,14 91,30 97,48 91,64 98,82 92,104 -4,104'], rose: [1335, 100], draw: T => {
    T.wash(8, 8, 38, 30, 'rgba(248,252,255,1)'); T.hills(9, 9, 9, 7, 7, 42, '#d8dfea', '#7c86a0', '#fff'); T.hills(28, 6, 7, 4, 4, 30, '#d8dfea', '#7c86a0', '#fff');
    T.woods(46, 10, 20, 9, 90, '#4f7438', '#2c4a28'); T.woods(34, 24, 8, 6, 20);
    T.rift('22,22 36,33 50,34 62,48 76,58', 34); T.river('22,22 36,33 50,34 62,48 76,58 84,74 97,88', 12, '#62b8c0');
    T.lake(32, 48, 6, 6, '#4fc4c0'); T.lake(43, 62, 7, 5, '#4fc4c0'); T.lake(56, 57, 4.5, 4, '#4f9cc4');
    T.hills(13, 46, 4, 26, 18, 34, '#a98660', '#624430'); T.hills(9, 78, 9, 4, 7, 30, '#a98660', '#624430'); T.hills(21, 66, 3, 8, 4, 28, '#a98660', '#624430'); T.hills(32, 66, 3, 7, 3, 28, '#a98660', '#624430');
    T.stones(74, 34, 40, 9); T.stones(85, 8, 46, 11, '#a874d8'); T.wash(85, 8, 10, 10, 'rgba(150,80,210,.55)'); T.stones(37, 52, 30, 8, '#9fd8ee');
    T.line('50,23 50,14', INK, 16); T.line('50,23 50,14', '#c39be8', 9); T.wash(50, 14, 6, 7, 'rgba(180,110,240,.85)');
    T.wash(72, 40, 12, 12, 'rgba(120,108,88,.8)'); T.wash(68, 82, 12, 10, 'rgba(240,236,224,.85)'); T.wash(68, 90, 12, 10, 'rgba(170,50,46,.5)');
    T.line('18,82 30,79 43,83 55,79 68,82', 'rgba(110,60,40,.75)', 6, [12, 11]);
    T.bolts('2,-2 4,26 1,52 4,74 1,102', 'rgba(150,80,230,1)'); T.bolts('90,0 94,14 89,30 95,48 89,64 95,82 90,102', 'rgba(90,200,230,1)');
  } },
};
