// The camp of The Hunts: the hero walks up to the mural, reads a case and sets out. The order is free; the storm over Dakota is pinned up last and can be read only when the other five are closed.
// Camp is a task like Ritual (see ritual.js); CASES is what each sheet says and where it leads.
import { V, clamp } from '../../core/math.js'; import { HEROES } from '../tuning.js'; import { Hunt } from './base.js'; import { progress, wipe } from './save.js'; import { MURAL, SHEETS, paint } from '../../world/hunts/camp.js';
/** small drawings for the sheets, round (0, 0), about 200 wide */
const L = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const F = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const dot = (g, x, y, r, c) => { g.save(); if (c) g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.restore(); };
const antlers = (g, y) => { for (const s of [-1, 1]) { L(g, 6, s * 14, y, s * 46, y - 30, s * 66, y - 66); L(g, 4, s * 34, y - 18, s * 68, y - 24); L(g, 4, s * 54, y - 46, s * 36, y - 70); } };
export const CASES = [
  { id: 'hudson', name: 'Wendigo and the Serpent', place: 'The Hudson', text: 'A silent forest, a creek of salt water and a river full of dead fish. Two campers found with their ribs open. Something smells of rot and wet earth.', hint: 'A circle of salt and the seal 封 close a nest. A river spirit can be freed instead of killed.',
    draw: g => { antlers(g, -28); F(g, -16, -34, 16, -34, 10, 8, 0, 34, -10, 8); dot(g, -7, -14, 4, '#c0202a'); dot(g, 7, -14, 4, '#c0202a'); L(g, 9, -86, 70, -56, 48, -26, 68, 6, 50, 38, 70, 70, 50, 90, 62); } },
  { id: 'mine', name: 'The Hemlock Mine', place: 'A storm that turns on itself', text: 'A bird of storms circles the shaft and will not leave. Miners come out weeping and lie down to sleep where they stand.', hint: 'Something of the bird was taken. Guns do nothing to it. The crying one in the mine means no harm, but it cannot stay.',
    draw: g => { F(g, -96, -30, -30, -2, 0, -44, 30, -2, 96, -30, 52, 28, 14, 22, 0, 46, -14, 22, -52, 28); dot(g, 0, -40, 12); g.save(); g.scale(.75, 1); dot(g, 0, 68, 24); g.restore(); } },
  { id: 'swamp', name: 'The Frogman', place: 'A swamp in Ohio', text: 'Houses on stilts, croaking all night, and people gone from their beds. Under the boards, sacks of blood full of tadpoles.', hint: 'He fights with rods that carry lightning. Water carries it too: watch where you stand when it strikes.',
    draw: g => { dot(g, -30, -34, 22); dot(g, 30, -34, 22); dot(g, -30, -36, 9, '#e9dcbd'); dot(g, 30, -36, 9, '#e9dcbd'); F(g, -60, -18, 60, -18, 40, 30, -40, 30); L(g, 6, -34, 6, 0, 16, 34, 6); L(g, 7, 70, -70, 86, 70); dot(g, 68, -78, 9); } },
  { id: 'piasa', name: 'The Piasa Bird', place: 'The cliffs of Illinois', text: 'Painted on the rock long before the town: scales, the antlers of a deer, a face that is almost a person, and a tail that goes round its body twice.', hint: 'The old painting shows one long shot passing through two bolts of lightning.',
    draw: g => { antlers(g, -36); dot(g, 0, -20, 24); dot(g, -8, -24, 4, '#e9dcbd'); dot(g, 8, -24, 4, '#e9dcbd'); L(g, 4, -8, -8, 8, -8); F(g, -20, -4, -94, -26, -66, 22, -20, 26); F(g, 20, -4, 94, -26, 66, 22, 20, 26); L(g, 8, 0, 8, -10, 46, 40, 68, 70, 44, 44, 30, 36, 50); } },
  { id: 'snow', name: 'The Primordial', place: 'Minnesota, out of season', text: 'Snow in a month that has none. An empty cabin with a totem of bones at the door, blue stones in the ground and tracks of a great many horses.', hint: 'Its chest is the weak place, and only after the cold 冷 has taken it. The blue stones are cold to the bone.',
    draw: g => { antlers(g, -40); F(g, -26, -40, 26, -40, 40, 40, 14, 76, -14, 76, -40, 40); g.save(); g.strokeStyle = '#6fd8ff'; for (let i = 0; i < 3; i++) { const a = i * 1.05; L(g, 5, -Math.cos(a) * 20, 14 - Math.sin(a) * 20, Math.cos(a) * 20, 14 + Math.sin(a) * 20); } g.restore(); } },
  { id: 'storm', name: 'The Black Storm', place: 'A village in Dakota', text: 'A dark bird with red eyes tears the towers down with lightning. Nobody has seen a sky like it.', hint: 'Its eye is the weak place. A debt paid at the mine may come back to help.',
    draw: g => { F(g, -100, -46, -36, -10, 0, -48, 36, -10, 100, -46, 62, 30, 20, 20, 0, 56, -20, 20, -62, 30); dot(g, -8, -34, 6, '#e01820'); dot(g, 8, -34, 6, '#e01820'); g.save(); g.strokeStyle = '#7a1424'; L(g, 7, 34, 30, 14, 58, 36, 56, 18, 88); g.restore(); } },
];
export const FIVE = CASES.slice(0, 5).map(c => c.id);
export class Camp extends Hunt {
  constructor(g, leg) {
    super(g, leg); const P = g.player; this.label = 'Cases'; this.picked = null; this.P0 = progress(); g.down = []; g.arena.sheets.forEach((s, i) => { const c = CASES[i]; paint(s.cv, c, this.status(c)); s.tex.needsUpdate = true; });
    CASES.forEach((c, i) => this.spot({ at: V(SHEETS[i], 0, MURAL + 1.5), r: 1.5, h: 3.9, label: () => this.status(c) === 'shut' ? 'Not yet' : this.picked === c ? 'Set out' : 'Read', go: () => this.read(c, i) }));
    if (g.setup.team.length > 1) this.spot({ at: V(-6.4, 0, .6), r: 2, h: 2.4, label: 'Change hunter', go: () => this.swap() });
    this.k = this.closed / 5; this.text = `${this.closed} of 5 closed`;
  }
  get closed() { return FIVE.filter(id => this.P0.done.includes(id)).length; }
  status(c) { return this.P0.spared.includes(c.id) ? 'spared' : this.P0.done.includes(c.id) ? 'done' : c.id === 'storm' && this.closed < 5 ? 'shut' : 'open'; }
  begin() {
    const g = this.g, P = g.player; this.away(); this.roam(); P.hp = P.hpGhost = 100; P.pos.set(0, 0, 3.6 + 3.2); P.yaw = Math.PI; this.camYaw = g.camYaw = Math.PI; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); g.audio.music(0);
    const n = this.closed, spared = this.P0.spared.length; this.lines(n === 0 && !this.leg.back ? [['', 'Five cases on the wall, and a sixth that nobody touches.'], ['', 'Where do I start?', 2.4]] : n >= 5 && !this.P0.done.includes('storm') ? [['', 'All five are closed. And now that storm over Dakota...', 3.6]] : [['', `${n} of five closed.`, 2.4]]);
  }
  run() { this.once('in', 0, () => this.begin()); if (this.card_) { const c = this.card_; if (Math.abs(this.g.player.pos.x - c.x) > 1.8 || this.g.player.pos.z > MURAL + 4) { this.card_ = null; this.picked = null; this.g.hud.clue(); } } }
  read(c, i) {
    const g = this.g; if (this.status(c) === 'shut') { g.hud.call('Close the other five first', '#ff9a8a', 1); g.audio.ui(2); return; }
    if (this.picked !== c) { this.picked = c; this.card_ = { x: SHEETS[i] }; g.hud.talk(); this.lines_ = []; g.hud.clue({ name: c.name, text: c.text, hint: c.hint, left: i > 2 }); g.audio.ui(1); return; }
    g.hud.clue(); this.go(c.id);
  }
  /** another of the team leads the next hunt */
  swap() { const g = this.g, T = g.setup.team, i = T.indexOf(g.player.id), id = T[(i + 1) % T.length], at = g.player.pos.clone(), yaw = g.player.yaw, stats = g.player.stats, energy = g.player.energy; this.guard?.(); this.guard = null; g.mkPlayer(id, g.figs[id]); const P = g.player; P.stats = stats; P.energy = energy; P.pos.copy(at); P.yaw = yaw; this.roam(); g.hud.hero(id); g.hud.cutin(id, HEROES[id].name); g.fx.ring(P.pal.a, at, .3, 3, .5); }
  go(id) { const g = this.g; this.to = id; this.end({ hold: .5 }); g.audio.ui(1); g.audio.bell(); }
  next() { const R = this.g.huntRoutes[this.to]; return { ...R, walked: 1, retry: `Try again from ${CASES.find(c => c.id === this.to).name}` }; }
  won() { }
}
