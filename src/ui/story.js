// The story screen, built the way Ultimate Ninja Storm 4 lays its story out: one board per act, a painted path on which every
// chapter is a run of pieces (the scene before, the battle, the scene after), routes that part and meet again, a rank on every
// battle won, and the page of the piece in focus underneath. The drawing is our own, in the game's ink.
import { onFoot } from '../campaign.js'; import { setOut } from '../combat/wild/jump.js'; import { load, save } from '../combat/wild/save.js';
import { CAPITULOS, ATOS } from '../story/chapters.js'; import { cleared, playable, ranks, RANKS } from '../campaign.js';
import { scene, tell } from '../story/scene.js'; import { BOSSES } from '../combat/bosses.js'; import { art } from '../characters/roster.js';
import { brush } from './ink.js'; import './story.css';

const $ = s => document.querySelector(s);
/** across the board: how wide each piece is and the air after it (in the board's own pixels, at a height of 300) */
const WIDE = { scene: 58, fight: 150, wild: 150, soon: 96 }, IN = 26, OUT = 62, HIGH = .36, LOW = .60, LANES = [.2, .66];
/** chapters that are taken in any order run side by side: the six cases of the hunts, in two routes */
const route = c => c.from?.hunt;
/** the chapter's icon: its main opponent on its own ground (tools/chapters.mjs) */
const icon = c => playable(c) ? `campaign/icons/${c.id}.webp` : '';
const state = c => !playable(c) ? 'soon' : cleared().includes(c.id) ? 'won' : 'open';

/** the pieces of one chapter, in the order they are lived */
const pieces = c => {
  if (!playable(c)) return [{ kind: 'soon' }];
  const won = cleared().includes(c.id);
  return [...(scene(c.id, 'antes') ? [{ kind: 'scene', when: 'antes' }] : []), { kind: c.abre ? 'wild' : 'fight' }, ...(scene(c.id, 'depois') ? [{ kind: 'scene', when: 'depois', locked: !won }] : [])];
};

export class Story {
  constructor(front, picture, rivalOf) {
    this.front = front; this.picture = picture; this.rivalOf = rivalOf; this.nodes = []; this.ask = null;
    this.board = $('#board'); this.path = $('#path'); this.pins = $('#pins');
    this.board.addEventListener('wheel', e => { const c = this.board; if (c.scrollWidth > c.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); c.scrollLeft += e.deltaY; } }, { passive: false });
    new ResizeObserver(() => { if (front.at === 'story' && this.board.clientHeight !== this.h) this.layout(); }).observe(this.board);
  }
  /** the act of the first chapter not won yet */
  get pending() { const won = cleared(); return CAPITULOS.find(c => c.foe && !won.includes(c.id)); }

  draw() {
    const won = cleared(), all = CAPITULOS.filter(c => c.foe), share = L => L.length ? Math.round(L.filter(c => won.includes(c.id)).length / L.length * 100) : 0;
    this.ato ??= (this.pending || all[0]).ato;
    $('#sp').innerHTML = `<b>${share(all)}<i>%</i></b><span>${all.filter(c => won.includes(c.id)).length} de ${all.length} batalhas</span>`;
    $('#acts').innerHTML = ATOS.map(a => { const L = all.filter(c => c.ato === a.id), k = share(L); return `<button data-ato="${a.id}" class="${k === 100 ? 'won' : ''}" title="${a.nome}" style="--v:${k}%">${a.id ? a.id : 'P'}</button>`; }).join('');
    this.show(this.ato, true);
  }
  /** one act on the board */
  show(n, redraw) {
    if (n === this.ato && !redraw) return; this.ato = n; this.shut(); if (!redraw) delete this.front.last.story;
    const won = cleared(), L = CAPITULOS.filter(c => c.ato === n), all = L.filter(c => c.foe);
    for (const b of $('#acts').children) b.classList.toggle('s', +b.dataset.ato === n);
    $('#an').innerHTML = `<small>${n ? `Ato ${n}` : 'Antes de tudo'}</small>${ATOS[n].nome}${all.length ? `<em>${all.filter(c => won.includes(c.id)).length}/${all.length}</em>` : ''}`;
    this.layout(); this.board.scrollLeft = 0; this.info(this.start());
  }
  /** where the board opens: the battle that is waiting, or the first thing that can be done */
  start() { return this.nodes.find(q => q.el.classList.contains('next')) || this.nodes.find(q => (q.kind === 'fight' || q.kind === 'wild') && q.el.classList.contains('open')) || this.nodes.find(q => q.kind === 'fight') || this.nodes.find(q => q.kind !== 'soon') || this.nodes[0]; }

  /** places the pieces and paints the way between them */
  layout() {
    const h = this.h = this.board.clientHeight || 300, k = Math.max(.62, Math.min(1.3, h / 300)), won = cleared(), next = this.pending;
    const chapters = CAPITULOS.filter(c => c.ato === this.ato), nodes = [], links = [], labels = [], ranked = ranks();
    let x = 40 * k, tail = [], turn = 0;
    const lay = (c, x, y) => {
      const run = pieces(c).map(p => ({ ...p, c }));
      for (const p of run) { const w = WIDE[p.kind] * k; p.x = x + w / 2; p.y = y * h; p.w = w; x += w + IN * k; }
      run.forEach((p, i) => i && links.push([run[i - 1], p, c])); nodes.push(...run);
      const mid = run.find(p => p.kind !== 'scene') || run[0]; labels.push({ c, x: mid.x, y: mid.y + (mid.kind === 'soon' ? 38 : 56) * k });
      return { run, end: x - IN * k };
    };
    const join = (run, c) => { for (const t of tail) links.push([t, run[0], c]); };
    for (let i = 0; i < chapters.length; i++) {
      const c = chapters[i];
      if (route(c)) {
        const set = []; while (chapters[i] && route(chapters[i])) set.push(chapters[i++]); i--;
        const half = Math.ceil(set.length / 2), ends = [set.slice(0, half), set.slice(half)].map((lane, l) => {
          let at = x + 30 * k, last = null;
          for (const c of lane) { const { run, end } = lay(c, at, LANES[l]); if (last) links.push([last, run[0], c]); else join(run, c); last = run[run.length - 1]; at = end + OUT * k; }
          return { last, end: at };
        });
        tail = ends.map(e => e.last); x = Math.max(...ends.map(e => e.end)) + 30 * k; continue;
      }
      const { run, end } = lay(c, x, turn++ % 2 ? LOW : HIGH); join(run, c); tail = [run[run.length - 1]]; x = end + OUT * k;
    }
    const W = Math.max(this.board.clientWidth, x - OUT * k + 40 * k);
    /* a short act stands in the middle of the board */
    const shift = Math.max(0, (this.board.clientWidth - (x - OUT * k + 40 * k)) / 2); for (const q of [...nodes, ...labels]) q.x += shift;
    this.pins.style.width = this.path.style.width = W + 'px'; this.pins.style.setProperty('--k', k.toFixed(3));
    this.pins.innerHTML = nodes.map((p, i) => {
      const c = p.c, s = state(c), cls = `node ${p.kind} ${s}${p.locked ? ' locked' : ''}${p.when ? ' ' + p.when : ''}${c === next && p.kind === 'fight' ? ' next' : ''}`, at = `style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;--d:${c.foe ? BOSSES[this.rivalOf(c)].vs : c.abre ? '#1d3a26' : '#2a2030'}"`;
      const img = p.kind === 'fight' || p.kind === 'wild' ? icon(c) : '', r = ranked[c.id];
      const face = p.kind === 'scene' ? (p.locked ? LOCK : FILM) : p.kind === 'soon' ? '<b>···</b>' : `<u>${img ? `<img src="${img}" alt="" loading="lazy">` : ''}</u>${p.kind === 'wild' ? '' : SWORDS}${s === 'won' ? `<em>${r === undefined ? '✓' : RANKS[r][0]}</em>` : ''}`;
      return `<button data-node="${i}" data-id="${c.id}:${p.when || p.kind}" class="${cls}" ${at} aria-label="${c.nome}: ${label(p)}">${face}</button>`;
    }).join('') + labels.map(l => `<p class="lb ${state(l.c)}" style="left:${l.x.toFixed(1)}px;top:${l.y.toFixed(1)}px"><s>${l.c.cod}</s>${l.c.nome}</p>`).join('');
    this.nodes = nodes.map((p, i) => ({ ...p, el: this.pins.children[i] }));
    this.paint(W, h, k, links.map(([a, b, c]) => [a, b, won.includes(a.c.id) && (a.c === c ? true : won.includes(c.id))]));
  }
  /** the way, in brush strokes: dry ink where nobody has been, the ember where the story was already walked */
  paint(W, h, k, links) {
    const d = Math.min(2, devicePixelRatio || 1), cv = this.path; cv.width = W * d; cv.height = h * d; cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    links.forEach(([a, b, done], i) => {
      const x0 = a.x, y0 = a.y, x1 = b.x, y1 = b.y, m = (x0 + x1) / 2, bez = u => { const v = 1 - u, x = v * v * v * x0 + 3 * v * v * u * m + 3 * v * u * u * m + u * u * u * x1, y = v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * y1 + u * u * u * y1; return [x, y]; };
      const at = u => { const p = bez(u), q = bez(Math.min(1, u + .01)), o = bez(Math.max(0, u - .01)), dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [p[0], p[1], -dy / l, dx / l]; };
      brush(c, at, 0, 1, 13 * k, '#07050a', i * 3 + 1, .95);
      brush(c, at, 0, 1, (done ? 6 : 3.4) * k, done ? '#e8884a' : '#cdbfa8', i * 3 + 2, done ? 1 : .5, 9);
    });
  }

  /** the page under the board */
  info(q) {
    if (!q) return; const c = q.c, s = state(c), img = this.picture(c), P = $('#page'), r = ranks()[c.id], fight = q.kind === 'fight';
    this.now = q; if (!this.ask) for (const n of this.nodes) n.el.classList.toggle('cur', n === q);
    const bg = $('#sbg'); if (img && bg.getAttribute('src') !== img) bg.src = img; bg.classList.toggle('on', !!img);
    const what = fight && onFoot(c) ? 'A pé, pelo mundo aberto' : q.kind === 'soon' ? 'Em produção' : q.locked ? 'Vença a batalha para rever' : label(q);
    P.className = `${s} ${q.kind}`; P.style.setProperty('--d', c.foe ? BOSSES[this.rivalOf(c)].vs : '#2a2030');
    P.innerHTML = `<figure>${icon(c) ? `<img src="${icon(c)}" alt="">` : ''}</figure><div class="tx"><p class="cap">Capítulo ${c.cod}<span>${what}</span></p><h3>${c.nome}</h3><p class="desc">${c.texto}</p></div>`
      + (this.ask ? `<div class="ask"><button data-ask="all">Capítulo inteiro<small>com a cena</small></button><button data-ask="only">${c.abre ? 'Só explorar' : 'Só a batalha'}<small>direto</small></button></div>`
        : fight && s === 'won' ? `<div class="rank"><b>${r === undefined ? '✓' : RANKS[r][0]}</b><span>${r === undefined ? 'Vencido' : RANKS[r][1]}</span></div>`
          : fight ? `<div class="rank none"><b>${BOSSES[this.rivalOf(c)] ? `<img src="${art(this.rivalOf(c))}" alt="" onerror="this.remove()">` : ''}</b><span>${BOSSES[this.rivalOf(c)]?.name || ''}</span></div>` : '');
  }

  focus(i) { const q = this.nodes[i]; if (q && !this.ask) this.info(q); }
  press(i) {
    const q = this.nodes[i]; if (!q) return; const { c, kind } = q, F = this.front;
    if (kind === 'soon') return F.say(`${c.nome}: em produção`);
    if (q.locked) return F.say('Vença a batalha deste capítulo para ver o que vem depois');
    if (kind === 'scene') return void tell(F.g, scene(c.id, q.when), c);
    if (onFoot(c)) { const S = load(); S.aim = c.id; save(); F.g.immerse(); return void setOut(F.g); }
    if (!scene(c.id, 'antes')) return F.play(c.id);
    /* with a scene before it, the battle asks how much of the chapter is wanted */
    this.ask = q; this.info(q); F.focus($('#page [data-ask="all"]'), 1);
  }
  answer(how) { const q = this.ask; if (!q) return; this.ask = null; this.front.play(q.c.id, how === 'only'); }
  /** closes the question; says whether there was one */
  shut() { const q = this.ask; if (!q) return false; this.ask = null; this.info(q); if (q.el.isConnected) this.front.focus(q.el, 1); return true; }

  /** the arrows walk the path: left and right in the order of the story, up and down between routes and to the acts. False: let the screen decide */
  move(dir) {
    const F = this.front, f = F.f, H = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1;
    if (this.ask) { const b = $(`#page [data-ask="${f?.dataset.ask === 'all' ? 'only' : 'all'}"]`); F.focus(b); return true; }
    /* down from the acts or the ways out: back to the piece that was in hand */ if (dir === 'down' && f?.closest('#story .nav') && this.now?.el.isConnected) { F.focus(this.now.el); return true; }
    if (f?.dataset.node === undefined) return false;
    const i = +f.dataset.node, q = this.nodes[i];
    if (H) {
      const to = this.nodes[i + s];
      if (to) F.focus(to.el);
      else if (ATOS[this.ato + s]) { this.show(this.ato + s); const n = this.nodes; F.focus(n[s > 0 ? 0 : n.length - 1].el); }
      return true;
    }
    /* the other route, level with this one */
    const other = this.nodes.filter(o => (o.y - q.y) * s > this.h * .3).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0];
    if (other && Math.abs(other.x - q.x) < this.h * .8) { F.focus(other.el); return true; }
    if (s < 0) { F.focus($('#acts .s')); return true; }
    return true;
  }
}
const label = p => p.kind === 'scene' ? (p.when === 'antes' ? 'Cena de abertura' : 'Cena final') : p.kind === 'fight' ? 'Batalha' : p.kind === 'wild' ? 'Terreno aberto' : 'Em produção';
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const FILM = svg('<path d="M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4"/>');
const LOCK = svg('<rect x="6" y="11" width="12" height="9"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>');
const SWORDS = svg('<path d="M4 4l11 11M20 4L9 15M6 14l4 4M18 14l-4 4M5 19l3-3M19 19l-3-3"/>');
