// Equipment screen: the slots on the left, what fits the chosen slot beside them, the hero wearing it on the right.
import { ITEMS, GEAR, ROOM, choices, equip, loadout } from '../combat/gear.js'; import { HEROES } from '../combat/tuning.js'; import { LABELS } from '../core/input.js'; import { icon } from './icons.js';
const $ = s => document.querySelector(s);
const ROWS = [...Array.from({ length: ROOM.skills }, (_, i) => ['skills', i, 'Skill ' + (i + 1)]), ['ult', 0, 'Ultimate'], ['weapon', 0, 'Weapon'], ...Array.from({ length: ROOM.acc }, (_, i) => ['acc', i, 'Accessory ' + (i + 1)])];
const worn = (id, [kind, i]) => { const v = loadout(id)[kind]; return Array.isArray(v) ? v[i] : v; };
export const hasGear = id => !!GEAR[id];
export class GearMenu {
  constructor(g) {
    this.g = g; this.r = ROWS.length; this.list = null; $('#gs').onclick = e => { const b = e.target.closest('button'); if (!b) return; this.r = +b.dataset.i; this.list = null; this.open(); }; $('#gi').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!this.list) this.open(); this.c = +b.dataset.i; this.take(); }; $('#gb').onclick = () => { this.r = ROWS.length; this.go(); };
  }
  show(id) { this.id = id; this.r = ROWS.length; this.list = null; $('#gn').textContent = HEROES[id].name; this.draw(); }
  /** what may go in a row: weapons and ultimates always hold something, the other slots may be empty */
  options(r = this.r) { const R = ROWS[r]; return R ? [...choices(this.id, R[0]), ...(ROOM[R[0]] ? [null] : [])] : []; }
  key(kind, i) { const L = LABELS[this.g.input.device]; return kind === 'skills' ? this.g.input.device === 'kb' ? `<kbd>${i + 1}</kbd>` : `<kbd>${L.skill}</kbd><kbd>${L[['light', 'heavy', 'parry'][i]]}</kbd>` : kind === 'ult' ? `<kbd>${L.ult}</kbd>` : ''; }
  draw() {
    const end = this.r === ROWS.length, now = !end && worn(this.id, ROWS[this.r]), opts = this.options(), pick = this.list ? opts[this.c] : now;
    $('#gs').innerHTML = ROWS.map((R, i) => { const it = ITEMS[worn(this.id, R)]; return `<button data-i="${i}" class="${i === this.r ? 'f' : ''}${it ? '' : ' no'}${R[1] === 0 ? ' top' : ''}">${icon(it?.icon)}<span><small>${R[2]}</small>${it?.name || 'Empty'}</span><em>${it ? this.key(R[0], R[1]) : ''}</em></button>`; }).join('');
    $('#gb').classList.toggle('f', end); $('#gp').classList.toggle('on', !end); $('#gp').classList.toggle('act', !!this.list);
    $('#gt').textContent = end ? '' : ROWS[this.r][2]; $('#gi').innerHTML = opts.map((k, i) => { const it = ITEMS[k], at = k && ROWS.find(R => worn(this.id, R) === k); return `<button data-i="${i}" class="${this.list && i === this.c ? 'f' : ''}${k === now ? ' on' : ''}">${icon(it?.icon)}<span>${it?.name || 'Empty'}<small>${k === now ? 'Equipped' : at ? 'In ' + at[2].toLowerCase() : it ? '' : 'Leave this slot free'}</small></span></button>`; }).join('');
    const I = ITEMS[pick]; $('#gd').innerHTML = end ? '' : I ? `<p>${I.text}</p>${I.cost ? `<b>${I.cost} energy</b>` : I.cool ? `<b>${I.cool} s between shots</b>` : ''}` : '<p>Nothing here.</p>';
  }
  open() { this.list = true; this.c = Math.max(0, this.options().indexOf(worn(this.id, ROWS[this.r]))); this.g.audio.ui(0); this.draw(); }
  take() { const [kind, i] = ROWS[this.r]; equip(this.id, kind, i, this.options()[this.c]); this.list = null; this.g.audio.ui(1); this.g.wear(); this.draw(); }
  go() { this.g.audio.ui(1); this.g.begin(); }
  nav(a) {
    const n = this.list ? this.options().length : ROWS.length + 1, d = a === 'up' ? -1 : a === 'down' ? 1 : 0; if (d) { if (this.list) this.c = (this.c + d + n) % n; else this.r = (this.r + d + n) % n; this.g.audio.ui(0); this.draw(); return; }
    if (this.list) { if (a === 'confirm' || a === 'right') this.take(); else if (a === 'back' || a === 'left') { this.list = null; this.g.audio.ui(0); this.draw(); } return; }
    if (a === 'confirm') { if (this.r === ROWS.length) this.go(); else this.open(); } else if (a === 'right' && this.r < ROWS.length) this.open(); else if (a === 'back') this.g.toSelect();
  }
}
