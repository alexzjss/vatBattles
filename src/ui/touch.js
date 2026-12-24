// On-screen controls for phones and tablets: floating stick on the left, action buttons on the right, drag anywhere else to turn the camera.
import { clamp } from '../core/math.js'; import { ITEMS } from '../combat/gear.js'; import { icon } from './icons.js';
const BTN = [['light', 'Leve'], ['heavy', 'Pesado'], ['dodge', 'Esquiva'], ['jump', 'Pular'], ['parry', 'Aparar'], ['skill', 'Especial'], ['slot0', ''], ['slot1', ''], ['slot2', ''], ['aim', ''], ['charge', 'Carregar'], ['grab', 'Agarrar'], ['ult', 'Supremo'], ['awaken', 'Transformar'], ['assist0', 'Parceiro 1'], ['assist1', 'Parceiro 2'], ['lock', 'Travar'], ['flask', 'Frasco'], ['map', 'Mapa'], ['pause', 'Pausa']];
const R = 56, DEAD = .16, LOOK = 2.2;
export class Touch {
  constructor(input, root) {
    this.input = input; this.on = false; this.ids = new Map();   // pointerId -> what that finger is doing
    const el = this.el = document.createElement('div'); el.id = 'touch';
    el.innerHTML = `<div class="stick"><i></i></div>` + BTN.map(([a, n]) => `<button type="button" tabindex="-1" data-a="${a}">${n}</button>`).join('');
    root.prepend(el); this.kit(null); this.base = el.querySelector('.stick'); this.knob = this.base.firstChild;
    el.addEventListener('pointerdown', e => this.down(e)); el.addEventListener('pointermove', e => this.drag(e));
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(k, e => this.up(e.pointerId));
  }
  /** equipped skills and gun take the place of the special button; the finger that holds the sight also moves it */
  kit(L) { const q = a => this.el.querySelector(`[data-a=${a}]`); q('skill').hidden = !!L; ['slot0', 'slot1', 'slot2', 'aim'].forEach((a, i) => { const b = q(a), k = L?.[i]; b.hidden = !k; if (k) { b.dataset.s = k; b.innerHTML = icon(ITEMS[k].icon); b.setAttribute('aria-label', ITEMS[k].name); } else delete b.dataset.s; }); }
  down(e) {
    e.preventDefault(); const I = this.input; I.setDevice('touch'); try { this.el.setPointerCapture(e.pointerId); } catch { }
    const b = e.target.closest('button'); if (b) { const a = b.dataset.a; this.ids.set(e.pointerId, { a, b, look: a === 'aim' || !!ITEMS[b.dataset.s]?.aimed, x: e.clientX, y: e.clientY }); I.tdown.add(a); b.classList.add('d'); I.fire(a); return; }
    if (e.clientX < innerWidth * .45 && !this.stickId()) { this.ids.set(e.pointerId, { stick: true, x: e.clientX, y: e.clientY }); const s = this.base.style; s.left = e.clientX + 'px'; s.top = e.clientY + 'px'; this.base.classList.add('d'); return; }
    this.ids.set(e.pointerId, { look: true, x: e.clientX, y: e.clientY });
  }
  drag(e) {
    const f = this.ids.get(e.pointerId); if (!f) return;
    if (f.look) { this.input.mdx += (e.clientX - f.x) * LOOK; this.input.mdy += (e.clientY - f.y) * LOOK; f.x = e.clientX; f.y = e.clientY; return; }
    if (!f.stick) return;
    let dx = (e.clientX - f.x) / R, dy = (e.clientY - f.y) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    this.knob.style.transform = `translate(${dx * R}px,${dy * R}px)`; const m = Math.min(l, 1), k = m < DEAD ? 0 : clamp((m - DEAD) / (.85 - DEAD)) / m; this.input.stick = { x: dx * k, y: -dy * k };
  }
  stickId() { for (const [id, f] of this.ids) if (f.stick) return id; }
  up(id) {
    const f = this.ids.get(id); if (!f) return; this.ids.delete(id);
    if (f.a) { if (![...this.ids.values()].some(o => o.a === f.a)) { this.input.tdown.delete(f.a); f.b.classList.remove('d'); } }
    if (f.stick) { this.input.stick = null; this.knob.style.transform = ''; this.base.style.left = this.base.style.top = ''; this.base.classList.remove('d'); }
  }
  show(on) { if (on === this.on) return; this.on = on; this.el.classList.toggle('on', on); if (!on) for (const id of [...this.ids.keys()]) this.up(id); }
}
