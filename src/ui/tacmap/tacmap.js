// The one map of the game: a tactical chart of the whole world in real relief. The story's atlas (ui/atlas.js) and the open world (ui/wild.js) both look through it;
// they only say which marks and names it carries and what is written round it.
import * as THREE from 'three'; import { WORLD, PLACES, height as worldHeight, outside } from '../../world/wild/globe.js'; import { ground, beyondEdge, WATER, BARRIER } from '../../world/wild/land.js'; import { ROTAS } from '../../story/atlas.js'; import { at } from '../../world/wild/globe.js'; import { Terrain, SEA_COLOR } from './terrain.js'; import './tacmap.css';

const FOV = 34, MIN = 320, MAX = 75000, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** how much the heights are stretched: little up close, more from far, so that the ranges still read */
const stretch = d => .95 + 2.3 * clamp(Math.log(d / 900) / Math.log(45000 / 900), 0, 1);
const heightAt = (x, z) => Math.max(WATER, outside(x, z) ? beyondEdge(x, z) : ground(x, z)) - WATER;

// ---- the marks: ours, drawn after the way of the reference ----
const svg = body => `<svg viewBox="-24 -24 48 48" aria-hidden="true">${body}</svg>`;
const pin = (rim, fill, ink) => svg(`<path d="M0 17 -7 10A14 14 0 1 1 7 10Z" fill="${fill}" stroke="${rim}" stroke-width="3"/><path d="M-9-7H9L0 8ZM-4.500-3 0 3.500 4.500-3Z" fill="${ink}" fill-rule="evenodd"/>`);
const ring = (c, inner) => svg(`<circle r="14" fill="rgba(14,18,22,.82)" stroke="${c}" stroke-width="2" stroke-dasharray="5 3.500"/>${inner}`);
export const MARKS = {
  mission: pin('#c0392b', '#eef0f0', '#3a3f45') + '<b class="flag"></b>', won: pin('#8d969c', '#c9ced2', '#59636b'), soon: pin('#5a636b', '#6d757c', '#2c3238'),
  main: ring('#f2c21a', '<circle r="6" fill="none" stroke="#f2c21a" stroke-width="3"/><circle r="1.600" fill="#f2c21a"/>'),
  place: ring('#9fb4c0', '<circle r="4" fill="#7fd0f5"/>'), port: ring('#c9d2d8', '<path d="M0-7V7M-6 1A6 6 0 0 0 6 1M-4-4H4" fill="none" stroke="#e8edf0" stroke-width="2"/>'),
  camp: ring('#8fe0a0', '<path d="M0-7 8 6H-8ZM0-1-3 6H3Z" fill="#8fe0a0" fill-rule="evenodd"/>'), drop: ring('#ffd27a', '<path d="M-2-8H2V-3H6V1H2V8H-2V1H-6V-3H-2Z" fill="#ffd27a"/>'),
  me: svg('<path d="M-20 0-10-18H10L20 0 10 18H-10Z" fill="rgba(40,150,230,.14)" stroke="#bfe6ff" stroke-width="1.500"/><g class="arrow"><path d="M0-15 11 11 0 5-11 11Z" fill="#2ea8f5" stroke="#eaf7ff" stroke-width="2" stroke-linejoin="round"/></g>'),
};

const SKELETON = `<div class="tm-view"></div><div class="tm-pins"></div><div class="tm-clouds"></div><div class="tm-shade"></div>
<button class="tm-back" data-tm="back"><kbd>Esc</kbd> Voltar</button><nav class="tm-top"></nav>
<div class="tm-left"><div class="tm-mission"></div><div class="tm-card" aria-live="polite"></div></div>
<div class="tm-compass"><svg viewBox="-50 -50 100 100"><g><circle r="34" fill="rgba(10,14,18,.5)" stroke="#8d979e" stroke-width="1"/><circle r="17" fill="rgba(150,160,166,.18)"/><path d="M0-34V-24M34 0H24M0 34V24M-34 0H-24" stroke="#cfd6da" stroke-width="1.500"/><path d="M-4-18 0-30 4-18Z" fill="#e8edf0"/><g class="n"><text y="-38">N</text><text x="42" y="4">L</text><text y="46">S</text><text x="-42" y="4">O</text></g></g></svg></div>
<div class="tm-br"></div>
<div class="tm-hints"><button data-tm="focus"><kbd>C</kbd> Centrar</button><button data-tm="geo"><kbd>G</kbd> Nomes geográficos</button><button data-tm="pins"><kbd>V</kbd> Esconder marcas</button><button data-tm="turn"><kbd>R</kbd> Norte / 3D</button></div>
<div class="tm-zoom"><button data-tm="out" aria-label="Afastar">−</button><div><i></i></div><button data-tm="in" aria-label="Aproximar">+</button><span>1x</span></div>
<p class="tm-wait">Levantando o relevo <b></b></p>`;

class TacMap {
  constructor() {
    const el = this.el = document.createElement('div'); el.className = 'tacmap'; el.innerHTML = SKELETON; this.q = s => el.querySelector(s);
    this.lite = matchMedia('(pointer:coarse)').matches;
    this.cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 20, 150000); this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(SEA_COLOR);
    this.v = { x: 2000, z: 0, d: 50000, yaw: 0, pitch: .96 }; this.to = { ...this.v }; this.lift = 0; this.items = []; this.names = []; this.hide = false; this.geo = true; this.me = null; this.sel = null;
    this.ptr = new Map(); this.events();
  }
  /** the renderer and the land are only made when the map is first opened */
  start() {
    if (this.r) return; const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, this.lite ? 1.25 : 1.75)); this.q('.tm-view').append(r.domElement);
    this.land = new Terrain(this.lite); this.scene.add(this.land.group);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(2e5, 2e5), new THREE.MeshBasicMaterial({ color: SEA_COLOR })); sea.rotation.x = -Math.PI / 2; sea.position.set(4000, -6, 0); this.scene.add(sea);
    this.lines = new THREE.Group(); this.scene.add(this.lines); this.routes(); this.built(); this.waters();
  }
  // ---- what lies on the land ----
  strip(pts, color, opacity, dash) {
    const P = []; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 120)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; P.push(new THREE.Vector3(x, heightAt(x, z) + 5, z)); } }
    const g = new THREE.BufferGeometry().setFromPoints(P), m = dash ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 110, gapSize: 80 }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity }), l = new THREE.Line(g, m); if (dash) l.computeLineDistances(); this.lines.add(l); return l;
  }
  routes() {
    this.route = [];
    for (const R of ROTAS) for (const t of R.tracos) { const p = t.map(([lon, lat]) => at(lon, lat)), C = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), pts = C.getPoints(p.length * 24).map(q => [q.x, q.z]); this.route.push({ R, l: this.strip(pts, R.meio === 'portal' ? 0xb48be0 : 0xe8edf0, .4, R.meio === 'portal') }); }
    if (BARRIER) this.strip(BARRIER, 0xa877e8, .95);
  }
  /** the great places are built: their pyramids, halls and walls stand on the relief */
  built() {
    const G = this.towns = new THREE.Group(), face = (c) => new THREE.MeshBasicMaterial({ color: c }), tones = [face(0x8d8878), face(0x6c685d), face(0xa7a190), face(0x56534b)], roof = [face(0x4a5468), face(0x3d4557), face(0x5a6478), face(0x333a4a)];
    const sand = [face(0xc0a476), face(0x8d7650), face(0xd8bd8c), face(0xa48a5e)];
    const add = (geo, mats, x, y, z) => { const m = new THREE.Mesh(geo, mats); m.position.set(x, y, z); G.add(m); return m; };
    // one tone to each side: light comes from the north-west
    const block = (x, z, w, d, base, hi, m) => add(new THREE.BoxGeometry(w, hi, d), [m[1], m[0], m[2], m[3], m[3], m[0]], x, base + hi / 2, z);
    for (const p of PLACES) {
      const g = p.great; if (!g) continue;
      for (const D of g.decks) if (D.k === 'pyr') { const c = new THREE.ConeGeometry(D.b * Math.SQRT2, D.H, 4, 1, true).toNonIndexed(); c.rotateY(Math.PI / 4); c.clearGroups(); for (let i = 0; i < 4; i++) c.addGroup(i * 3, 3, i); add(c, [sand[3], sand[1], sand[0], sand[2]], p.x + D.x, D.h - WATER + D.H / 2, p.z + D.z); }
      for (const [a, b, c, d] of g.rooms) block(p.x + (a + c) / 2, p.z + (b + d) / 2, c - a, d - b, heightAt(p.x + (a + c) / 2, p.z + (b + d) / 2), 11, roof);
      for (const run of g.walls || []) for (let i = 1; i < run.length; i++) { const [ax, az] = run[i - 1], [bx, bz] = run[i], l = Math.hypot(bx - ax, bz - az), x = p.x + (ax + bx) / 2, z = p.z + (az + bz) / 2; block(x, z, l, 3, heightAt(x, z) - 1, 7, tones).rotation.y = -Math.atan2(bz - az, bx - ax); }
    }
    this.scene.add(G);
  }
  /** the name of the sea, written flat on the water */
  waters() {
    const c = document.createElement('canvas'); c.width = 1400; c.height = 140; const x = c.getContext('2d'), draw = () => { x.clearRect(0, 0, 1400, 140); x.font = "600 104px 'Barlow Condensed',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(196,208,214,.34)'; x.letterSpacing = '52px'; x.fillText('MAR ABERTO', 726, 76); tex.needsUpdate = true; };
    const tex = new THREE.CanvasTexture(c); draw(); document.fonts?.ready.then(draw);
    for (const [lon, lat, turn, w] of [[-140, -12, -1.25, 8500], [-30, 30, -1.1, 5000], [-18, -38, .5, 6500], [80, -30, -.2, 7500], [165, 25, 1.35, 6500]]) { const [px, pz] = at(lon, lat), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 10), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, turn); m.position.set(px, 2, pz); this.scene.add(m); }
  }

  // ---- what the callers hand over ----
  /** into host, fresh of whatever the last caller put there. o: { cls, pick(item), focus(item), back(), tool(name) } */
  mount(host, o = {}) {
    this.start(); this.o = o; this.el.className = 'tacmap ' + (o.cls || ''); if (this.el.parentNode !== host) host.append(this.el);
    for (const s of ['.tm-top', '.tm-mission', '.tm-card', '.tm-br']) { const n = this.q(s); n.innerHTML = ''; n.className = s.slice(1); }
    if (!this.on) { this.on = true; this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); }
  }
  close() { this.on = false; cancelAnimationFrame(this.raf); this.ptr.clear(); }
  /** items: { id, x, z, kind (of MARKS), name, rank: 0 always, 1 nearer, 2 nearest, num, tone, at (distance to look from) } */
  marks(items) {
    const host = this.q('.tm-pins'); host.querySelectorAll('.tm-pin').forEach(e => e.remove());
    this.items = items.map(it => { const b = document.createElement('button'); b.className = `tm-pin ${it.kind}`; b.dataset.id = it.id; b.setAttribute('aria-label', it.name); b.innerHTML = `<i>${MARKS[it.kind]}</i><span>${it.num ? `<em class="${it.tone || 'blue'}">${it.num}</em>` : ''}${it.name}</span>`; host.append(b); return { ...it, rank: it.rank ?? 1, el: b, y: heightAt(it.x, it.z) }; });
    this.byId = Object.fromEntries(this.items.map(i => [i.id, i])); if (this.sel && !this.byId[this.sel]) this.sel = null; this.lit();
  }
  /** region names: { x, z, text, near, far (the distances it is read between), num, tone, big, id } */
  regions(list) {
    const host = this.q('.tm-pins'); host.querySelectorAll('.tm-name').forEach(e => e.remove());
    this.names = list.map(n => { const e = document.createElement(n.id ? 'button' : 'div'); e.className = 'tm-name' + (n.big ? ' big' : ''); if (n.id) e.dataset.id = n.id; e.innerHTML = `${n.num ? `<em class="${n.tone || 'blue'}">${n.num}</em>` : ''}${n.text}`; host.append(e); return { near: 0, far: 1e9, ...n, el: e, y: heightAt(n.x, n.z) }; });
  }
  /** me: { x, z, yaw } or null */
  player(me) {
    this.q('.tm-me')?.remove(); this.me = null; if (!me) return; const e = document.createElement('div'); e.className = 'tm-me'; e.innerHTML = MARKS.me; this.q('.tm-pins').append(e); this.me = { ...me, el: e, y: heightAt(me.x, me.z) };
  }
  /** the walked cells (keys 'i,j' of side cell): what is not among them lies in the dark. null: all is known */
  fog(seen, dark = 1, cell = 36) {
    const U = this.land.uniforms; if (!seen) return void (U.fog.value = 0);
    const W = 1024, H = 506, a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = W; a.height = b.height = H; const x = a.getContext('2d'), y = b.getContext('2d'), kx = W / (WORLD.x1 - WORLD.x0), kz = H / (WORLD.z1 - WORLD.z0);
    x.fillStyle = '#fff'; for (const q in seen) { const [i, j] = q.split(',').map(Number); x.fillRect((i * cell - WORLD.x0) * kx - 1.5, (j * cell - WORLD.z0) * kz - 1.5, cell * kx + 3, cell * kz + 3); }
    y.fillStyle = '#000'; y.fillRect(0, 0, W, H); y.filter = 'blur(2px)'; y.drawImage(a, 0, 0);
    if (U.seen.value.isCanvasTexture) U.seen.value.dispose(); const t = new THREE.CanvasTexture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; U.seen.value = t; U.fog.value = dark;
  }
  lightRoutes(id) { for (const { R, l } of this.route) { const on = R.de === id || R.para === id; l.material.opacity = on ? .95 : .34; l.material.color.set(on ? 0xf2c21a : R.meio === 'portal' ? 0xb48be0 : 0xe8edf0); } }

  // ---- the eye ----
  /** move the view; what is left out stays. now: without the glide */
  look(v, now) { Object.assign(this.to, v); this.to.d = clamp(this.to.d, MIN, MAX); if (now) Object.assign(this.v, this.to, { d: this.to.d }); }
  /** looks at a set of points so that all of them fit */
  frame(list, now, least = 900) {
    const X = list.map(p => p.x), Z = list.map(p => p.z), w = Math.max(least, Math.max(...X) - Math.min(...X)), h = Math.max(least, Math.max(...Z) - Math.min(...Z)), a = this.el.clientWidth / Math.max(1, this.el.clientHeight) || 1.6, k = 2 * Math.tan(FOV * Math.PI / 360);
    this.look({ x: (Math.min(...X) + Math.max(...X)) / 2, z: (Math.min(...Z) + Math.max(...Z)) / 2 + h * .03, d: Math.max(w * 1.22 / (k * a), h * 1.36 / k), yaw: 0, pitch: .98 }, now);
  }
  world(now) { this.look({ x: (WORLD.x0 + WORLD.x1) / 2 - 900, z: 0, d: (WORLD.x1 - WORLD.x0) * .9 / (2 * Math.tan(FOV * Math.PI / 360) * Math.max(1, this.el.clientWidth / Math.max(1, this.el.clientHeight) || 1.7)), yaw: 0, pitch: 1.05 }, now); }
  select(id, o = {}) {
    const it = this.byId?.[id]; this.sel = it ? id : null; this.lit(); if (!it) return;
    if (o.go) this.look({ x: it.x, z: it.z, d: Math.min(this.to.d, it.at || 2600) }); else if (o.keep) { const p = this.project(it.x, it.y, it.z); if (!p || p[0] < this.W * .3 || p[0] > this.W * .85 || p[1] < this.H * .16 || p[1] > this.H * .82) this.look({ x: it.x, z: it.z }); }
  }
  lit() { for (const i of this.items) i.el.classList.toggle('sel', i.id === this.sel); }
  /** the mark that lies in that direction on the screen from the one chosen */
  move(dir) {
    const L = this.items.filter(i => i.p), cur = this.byId?.[this.sel], p = cur && this.project(cur.x, cur.y, cur.z), [x, y] = p || [this.W / 2, this.H / 2], side = dir === 'left' || dir === 'right', s = dir === 'up' || dir === 'left' ? -1 : 1; let best, bd = 1e9;
    for (const i of this.items) { if (i === cur || this.hide) continue; const q = this.project(i.x, i.y, i.z); if (!q || i.rank > this.rank() && !L.includes(i)) continue; const d = (side ? q[0] - x : q[1] - y) * s, c = Math.abs(side ? q[1] - y : q[0] - x); if (d < 3 || c > d * 2.2) continue; if (d + c * 1.8 < bd) { bd = d + c * 1.8; best = i; } }
    if (best) this.select(best.id, { keep: 1 }); return best;
  }
  rank() { return this.to.d > 22000 ? 0 : this.to.d > 8000 ? 1 : 2; }
  zoom(f, sx, sy) {
    const T = this.to, d = clamp(T.d * f, MIN, MAX), k = 1 - d / T.d;
    if (sx != null) { const h = this.ground(sx, sy); if (h) { T.x += (h.x - T.x) * k; T.z += (h.z - T.z) * k; } }
    T.d = d; this.bound();
  }
  bound() { const T = this.to; T.x = clamp(T.x, WORLD.x0, WORLD.x1); T.z = clamp(T.z, WORLD.z0, WORLD.z1); T.pitch = clamp(T.pitch, .5, 1.5); }
  /** where the pointer meets the level of what is looked at */
  ground(sx, sy) { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(sx / this.W * 2 - 1, 1 - sy / this.H * 2), this.cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.01) return null; const t = (this.lift - o.y) / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }
  pan(dx, dy) { const T = this.to, k = T.d * 2 * Math.tan(FOV * Math.PI / 360) / this.H, c = Math.cos(T.yaw), s = Math.sin(T.yaw), f = dy / Math.sin(T.pitch); T.x -= (c * dx + s * f) * k; T.z -= (-s * dx + c * f) * k; this.bound(); this.v.x = T.x; this.v.z = T.z; }
  project(x, y, z) { const v = this.vec ||= new THREE.Vector3(); v.set(x, y * this.scale, z).project(this.cam); return v.z > 1 ? null : [(v.x + 1) / 2 * this.W, (1 - v.y) / 2 * this.H]; }

  // ---- hands ----
  events() {
    const el = this.el;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { if (e.target.closest('.tm-left, .tm-br')) return; e.preventDefault(); const r = el.getBoundingClientRect(); this.zoom(Math.exp(clamp(e.deltaY, -240, 240) * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    el.addEventListener('pointerdown', e => { if (e.target.closest('.tm-left, .tm-br, .tm-top, .tm-hints, .tm-zoom, .tm-back')) return; this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, turn: e.button === 2 || e.shiftKey, on: e.target.closest('[data-id]')?.dataset.id }); this.moved = false; });
    addEventListener('pointerup', e => this.ptr.delete(e.pointerId)); addEventListener('pointercancel', e => this.ptr.delete(e.pointerId));
    addEventListener('pointermove', e => {
      const P = this.ptr.get(e.pointerId); if (!P || !this.on) return; const dx = e.clientX - P.x, dy = e.clientY - P.y, two = this.ptr.size === 2 ? [...this.ptr.values()].find(q => q !== P) : null;
      if (Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > 6) this.moved = true;
      if (two) { const a = Math.hypot(P.x - two.x, P.y - two.y), b = Math.hypot(e.clientX - two.x, e.clientY - two.y), r = el.getBoundingClientRect(); this.zoom(a / Math.max(1, b), (e.clientX + two.x) / 2 - r.left, (e.clientY + two.y) / 2 - r.top); this.to.yaw -= Math.atan2(e.clientY - two.y, e.clientX - two.x) - Math.atan2(P.y - two.y, P.x - two.x); this.to.pitch += dy * .003; this.bound(); this.moved = true; }
      else if (P.turn) { this.to.yaw -= dx * .006; this.to.pitch += dy * .005; this.bound(); }
      else if (this.moved) this.pan(dx, dy);
      P.x = e.clientX; P.y = e.clientY;
    });
    /* only a mouse that moves chooses: marks that glide under a still one do not */ el.addEventListener('pointermove', e => { const id = e.pointerType === 'mouse' && !this.ptr.size && e.target.closest('[data-id]')?.dataset.id; if (id && id !== this.sel) { this.sel = id; this.lit(); this.o.focus?.(id); } });
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-tm]'); if (t) return void this.tool(t.dataset.tm);
      const b = e.target.closest('.tm-pins [data-id]'); if (!b || this.moved) return; const id = b.dataset.id, first = id !== this.sel; this.sel = id; this.lit(); this.o.focus?.(id); if (e.pointerType === 'touch' && first) return; this.o.pick?.(id);
    });
    addEventListener('keydown', e => { if (!this.on || e.repeat && !'+-=qe'.includes(e.key)) return; const k = e.key.toLowerCase(), t = { c: 'focus', g: 'geo', v: 'pins', r: 'turn', '+': 'in', '=': 'in', '-': 'out' }[k]; if (t && this.shown() && !e.ctrlKey && !e.metaKey) this.tool(t); });
  }
  tool(t) {
    if (t === 'back') return this.o.back?.();
    if (t === 'in' || t === 'out') return this.zoom(t === 'in' ? .62 : 1.6);
    if (t === 'geo') this.geo = !this.geo; else if (t === 'pins') this.hide = !this.hide;
    else if (t === 'turn') { const flat = this.to.pitch > 1.3; this.look({ pitch: flat ? .72 : 1.5, yaw: 0 }); }
    else if (t === 'focus') this.o.tool?.('focus');
    this.el.classList.toggle('nopins', this.hide);
  }
  pad(dt) {
    const g = [...navigator.getGamepads?.() || []].find(Boolean); if (!g) return; const dead = v => Math.abs(v) > .18 ? v : 0, x = dead(g.axes[2] || 0), y = dead(g.axes[3] || 0), z = (g.buttons[7]?.value || 0) - (g.buttons[6]?.value || 0);
    if (x || y) this.pan(-x * dt * this.W * .7, -y * dt * this.H * .9); if (z) this.zoom(Math.exp(-z * dt * 1.8));
  }

  shown() { return this.el.isConnected && (this.el.checkVisibility?.({ visibilityProperty: true }) ?? true); }
  // ---- each frame ----
  tick(now) {
    if (!this.on) return; this.raf = requestAnimationFrame(t => this.tick(t)); const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
    if (!this.el.isConnected) return this.close(); if (!this.shown()) return; const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return;
    if (W !== this.W || H !== this.H) { this.W = W; this.H = H; this.r.setSize(W, H); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); }
    this.pad(dt);
    const v = this.v, T = this.to, k = 1 - Math.exp(-dt * 9); v.x += (T.x - v.x) * k; v.z += (T.z - v.z) * k; v.d *= Math.pow(T.d / v.d, k); v.yaw += (T.yaw - v.yaw) * k; v.pitch += (T.pitch - v.pitch) * k;
    this.scale = stretch(v.d); this.lift += (heightAt(v.x, v.z) * this.scale * clamp(1 - v.d / 20000, 0, 1) - this.lift) * k;
    const c = Math.cos(v.pitch) * v.d; this.cam.position.set(v.x + Math.sin(v.yaw) * c, this.lift + Math.sin(v.pitch) * v.d, v.z + Math.cos(v.yaw) * c); this.cam.lookAt(v.x, this.lift, v.z); this.cam.near = Math.max(5, v.d * .06); this.cam.far = v.d * 5 + 6000; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.land.update(this.cam.position, this.scale); this.lines.scale.y = this.towns.scale.y = this.scale;
    this.r.render(this.scene, this.cam);
    const wait = this.q('.tm-wait'); wait.hidden = this.land.ready; if (!this.land.ready) wait.lastChild.textContent = Math.round(this.land.progress * 100) + '%';
    this.place();
    this.q('.tm-compass g').setAttribute('transform', `rotate(${v.yaw * 180 / Math.PI})`);
    const z = clamp(Math.log(MAX / v.d) / Math.log(MAX / MIN), 0, 1); this.q('.tm-zoom i').style.width = z * 100 + '%'; const x = Math.max(1, 50000 / v.d); this.q('.tm-zoom span').textContent = (x < 10 ? x.toFixed(1).replace('.0', '') : Math.round(x)) + 'x';
  }
  /** marks and names over the relief; a name is written only where it fits */
  place() {
    const taken = [], free = (a, b, c, d) => !taken.some(t => a < t[2] && c > t[0] && b < t[3] && d > t[1]), put = (e, p) => { e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; };
    const on = p => p && p[0] > -60 && p[0] < this.W + 60 && p[1] > -40 && p[1] < this.H + 60, rank = this.rank();
    if (this.me) { const m = this.me, p = this.project(m.x, m.y, m.z), q = this.project(m.x + Math.sin(m.yaw) * 20, m.y, m.z + Math.cos(m.yaw) * 20); m.el.hidden = !on(p); if (on(p)) { put(m.el, p); if (q) m.el.querySelector('.arrow').setAttribute('transform', `rotate(${Math.atan2(q[0] - p[0], p[1] - q[1]) * 180 / Math.PI})`); taken.push([p[0] - 18, p[1] - 18, p[0] + 18, p[1] + 18]); } }
    for (const i of this.items) { const near = i.rank <= rank || i.id === this.sel, p = near && !this.hide && this.project(i.x, i.y, i.z); i.p = on(p) ? p : null; i.el.hidden = !i.p; if (i.p) { put(i.el, p); taken.push([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9]); } }
    const size = e => e.wh ||= [e.offsetWidth, e.offsetHeight];
    for (const n of this.names) {
      const p = this.to.d >= n.near && this.to.d < n.far && (this.geo || !n.geo) && this.project(n.x, n.y, n.z); n.el.hidden = !on(p); if (!on(p)) continue;
      const [w, h] = size(n.el); if (!w) continue; let y = p[1] - h / 2; if (!free(p[0] - w / 2, y, p[0] + w / 2, y + h)) y = p[1] + 18; if (!free(p[0] - w / 2, y, p[0] + w / 2, y + h)) { n.el.hidden = true; continue; }
      put(n.el, [p[0] - w / 2, y]); taken.push([p[0] - w / 2, y, p[0] + w / 2, y + h]);
    }
    const order = i => i.id === this.sel ? 0 : i.kind === 'main' ? 1 : i.kind === 'mission' ? 2 : 3;
    for (const i of this.items.filter(i => i.p).sort((a, b) => order(a) - order(b))) {
      const s = i.el.lastElementChild; s.hidden = false; const [w, h] = size(s); const [x, y] = i.p;
      const tries = [[18, -h / 2], [-18 - w, -h / 2], [-w / 2, 20], [-w / 2, -24 - h]], q = tries.find(([a, b]) => free(x + a, y + b, x + a + w, y + b + h)) || (i.id === this.sel ? tries[0] : null);
      if (!q) { s.hidden = true; continue; } s.style.translate = `${Math.round(q[0])}px ${Math.round(q[1])}px`; taken.push([x + q[0], y + q[1], x + q[0] + w, y + q[1] + h]);
    }
  }
}
let one = null;
/** the map is one: its land, once raised, is kept */
export const tacmap = () => one ||= new TacMap();
export { heightAt, worldHeight };
