// The Open World: one land to be walked in any direction (world/wild/), played with the whole trio on the field. This is the task that runs it; field.js holds what it shares with its two great fights (bosses.js), data.js says what lies where, foes.js who lives there.
//   place(), travel()   the heroes are put somewhere, in the land or in one of its other places
//   spots()             everything that can be worked by hand, asked for again whenever something changes (this.S.flags)
//   guard()             wakes and puts away the enemies near the heroes      dusk(), sky()   night and weather
// Story, in no fixed order: the farm (graves, tunnel, barn, fire, the Hollow, Satã), the castle (three works, a lift with no power), the buried town (four fires), the walled city (one is taken, two are thrown away, Mamon). The gate of the tree stays shut.
import { CITY_LOCKED } from '../../world/wild/walled.js';
import { V, clamp, lerp, rand, pick, smooth, yawDir, TAU } from '../../core/math.js'; import { INFINITY } from '../../world/wild/infinity.js'; import { HEROES } from '../tuning.js'; import { PAL, lights } from '../../vfx/vfx.js'; import { SPOTS, CRYPT, PLAIN, HOLLOW_AT } from '../../world/wild/wild.js'; import { region, NAMES, PLACE } from '../../world/wild/land.js'; import { Field, near, GOLD, PALE } from './field.js'; import { Pack, KINDS } from './foes.js'; import { Horses } from './horses.js'; import { LOOT, GROUPS, NOTES, REGION } from './data.js'; import { save, TEAM } from './save.js'; import { MATS } from './progress.js'; import { ITEMS } from '../gear.js'; import { BOSSES } from '../bosses.js';
const TINT = { note: [.75, .85, 1.1], relic: [1.2, .8, 1.3], item: [1.3, 1.2, .9], seed: [1.3, 1, .3], pts: [.6, 1.2, .9] }, PLAIN_C = [1, .82, .45], WORKS = ['The Drowned Gear', 'The Eye of Brass', 'The Silent Bell'], ORDER = [2, 0, 1], CELL = 36;
export class Land extends Field {
  constructor(g, leg) { super(g, leg); this.pack = new Pack(this); this.fresh = true; this.done_ = new Set(); this.nightT = 30; this.skyT = rand(90, 170); this.sky = 'fair'; this.flareT = 18; this.hush = true; this.idle = false; this.solo = true; if (CITY_LOCKED) for (const k of ['caged', 'thrown', 'met', 'open', 'free']) delete this.F_[k]; /* a save from before the chain gets its third hero back */ this.horses = new Horses(this); }
  dispose() { this.g.player.dismount?.(true); this.horses.dispose(); super.dispose(); }
  get targets() { return this.pack.live; } get foes() { return this.pack.live; }
  get fighting() { return !!this.battle; }
  get F_() { return this.S.flags; }
  /** walking: other keys on the screen */
  get keys() {
    const P = this.g.player; if (P.st === 'ride') return [['move', 'Steer'], ['sprint', 'Gallop, hold'], ['jump', 'Jump'], ['light', 'Get down'], ['map', 'Map'], ['pause', 'Pause, pack']]; if (P.st === 'glide') return [['move', 'Steer, push to dive'], ['jump', 'Let go']];
    const tool = P.gun ? [['aim', 'Aim ' + ITEMS[P.gun].name]] : [];
    return this.battle ? null : [['move', 'Walk'], ['light', 'Strike, use'], ['jump', 'Jump'], ['sprint', 'Run, hold'], ['dodge', 'Dodge'], ...tool, ['assist0', 'Change hero'], ['flask', 'Drink'], ['map', 'Map'], ['pause', 'Pause, pack']];
  }
  /** lock on: there is somebody to lock on to */
  get lockable() { return this.pack.live.length > 0; }
  // ---- being somewhere ----
  begin() {
    const S = this.S, A = this.A, L = this.leg; this.fresh = false; A.rate = 1 / 1080; A.hush = 0; A.time = S.time; if (L.lost || !S.begun) this.heal();
    if (L.back) this.place('land', L.back, L.yaw ?? 0); else { const C = SPOTS.camps[S.camp] || SPOTS.camps.start; this.place('land', C.at, C.yaw); }
    const T = A.tr; T.fell = m => { const P = this.g.player; if (this.g.cine) return; P.damage((m - 7) * 3.4 * P.maxHp / 100, true); P.set('fall', 'fall'); this.g.shake(.5); this.g.audio.boom(.6); this.g.fx.dustRing(P.pos, 2.5); }; T.lostAt = () => this.lostStep(); A.onThunder = () => this.g.audio.thunder?.(.7);
    this.g.hud.dark(false); if (!S.begun) this.opening(); else if (L.won) this.after(L.won); else { this.g.cine = false; this.g.hud.cine(false); } this.g.lock = false; this.music(); save();
  }
  heal() { const P = this.g.player; P.hp = P.hpGhost = P.maxHp; this.S.flask = this.S.flasks; for (const id of TEAM) delete this.F_['stand_' + id]; }
  music() { const A = this.g.audio, z = this.A.zone.id, th = this.battle ? 'wildfight' : z === 'hollow' || z === 'infinity' ? 'wildhollow' : 'wild'; if (A.theme !== th) A.theme = th; A.music(this.battle ? this.battle : 1); }
  place(zone, at, yaw) {
    const g = this.g, P = g.player, A = this.A, F = this.F_; P.dismount?.(true); this.pack.clear(); this.battle = 0; g.clearHazards(); A.go(zone); A.track = A.tr; g.arenaR = 1e5; A.state({ barn: F.barn, dug: F.dug || [], blaze: F.blaze && !F.sata, gate: F.caged && !F.open }); P.toMove(); P.pos.copy(at).setY(0); P.alt = P.valt = 0; P.vel.set(0, 0, 0); P.yaw = yaw; A.tr.push(P.pos, .45, A.tr.height(P.pos.x, P.pos.z)); A.tr.hold(P);
    const o = {}; if (F.caged && !F.free) o[F.caged] = { pos: SPOTS.cage.clone(), exile: 1, hp: undefined }; const lost = F.thrown && !F.met && TEAM.find(id => id !== F.caged && id !== P.id); if (lost) o[lost] = { pos: V(F.thrown[0], 0, F.thrown[1]), exile: 1 }; this.gather(P.pos, yaw, o); for (const a of this.party) { if (a.id === F.caged && !F.free) a.held = 1; if (zone !== 'land') a.gone = !!a.exile; if (!a.exile) A.tr.push(a.pos, .4, A.tr.height(a.pos.x, a.pos.z)); }
    A.update(0); this.spots_ = null; this.cut(); this.light(); this.zoneT = 0;
  }
  /** through a dark moment to another place */
  travel(zone, at, yaw, then) { const g = this.g; if (this.going) return; this.going = 1; g.cine = true; g.hud.cine(true); g.hud.dark(true); this.prompt = null; this.later(.75, () => { this.place(zone, at, yaw); this.going = 0; g.cine = false; g.hud.dark(false); g.input.flush(); then?.(); this.music(); save(); }); }
  opening() {
    const g = this.g, S = this.S, T = SPOTS.camps.start, P = g.player; S.begun = 1; this.skippable = 1; const A = this.A, h = () => A.tr.h, tree = V(0, 0, -140), far = [[V(60, 0, 300), 120, tree, 95], [V(-90, 0, 330), 96, V(-260, 0, 190), 20], [V(-120, 0, 60), 120, V(-330, 0, -190), 80], [V(120, 0, 330), 110, V(300, 0, 110), 40]];
    this.shot(15, t => { if (t < 11.2) { const i = Math.min(3, t / 2.8 | 0), u = (t - i * 2.8) / 2.8, [p, y, l, ly] = far[i], d = V(l.x - p.x, 0, l.z - p.z).normalize(), q = p.clone().addScaledVector(d, u * 16); q.y = y - h() + u * -3; return { pos: q, look: V(l.x, ly - h(), l.z), fov: 46, kp: 300 }; } const u = smooth(11.2, 14.6, t), f = yawDir(T.yaw); return { pos: P.pos.clone().addScaledVector(f, lerp(5.2, -4.6, u)).add(V(lerp(3.4, .4, u), lerp(1.2, 2.5, u), 0)), look: P.pos.clone().addScaledVector(f, lerp(0, 4, u)).setY(1.5), fov: 52, kp: t < 11.3 ? 300 : 9 }; }, () => { this.skippable = 0; this.card('No road is marked', 'The Open World'); this.lines([['', 'Daylight at both ends. Two ways out of this mountain, and no signposts.', 3.6], [this.party[0]?.id, 'Smoke to the left. A castle behind it. Snow on the right... and that tree.', 4.4]]); });
    this.later(.6, () => g.hud.talk('', '')); g.audio.bell();
  }
  lostStep() { const g = this.g, P = g.player, T = this.A.tr, q = (T.back || T.safe || SPOTS.camps.start.at).clone(); if (this.going) return; this.going = 1; g.cine = true; g.hud.dark(true); this.later(.7, () => { this.going = 0; T.reset(); P.pos.copy(q); P.alt = P.valt = 0; P.vel.set(0, 0, 0); P.toMove(); T.hold(P); P.damage(P.maxHp * .22, true); for (const a of this.party) if (!a.exile) a.beside(); this.cut(); g.cine = false; g.hud.dark(false); }); }
  // ---- things to work ----
  spots() {
    if (this.spots_) return this.spots_; const L = [], F = this.F_, z = this.A.zone.id, add = (at, label, go, o = {}) => L.push({ at, label, go, r: 2.4, ...o });
    for (const [id, zone, at, give] of LOOT) if (zone === z && !this.S.taken.includes(id)) add(at, give.note ? 'Read' : give.relic || give.seed ? 'Take' : 'Pick up', () => this.pick(id, give), { r: 1.9, glint: give.note ? TINT.note : give.relic ? TINT.relic : give.seed ? TINT.seed : give.pts ? TINT.pts : PLAIN_C });
    if (z === 'land') {
      for (const k in SPOTS.camps) add(SPOTS.camps[k].at, () => this.S.camps.includes(k) ? 'Rest' : 'Light the camp', () => this.rest(k), { r: 3.2 }); add(SPOTS.forge, 'Work the forge', () => this.panel.open('forge'), { r: 2.8 });
      SPOTS.graves.forEach((p, i) => { if (!F.dug?.[i]) add(p, 'Rummage the grave', () => this.dig(i), { r: 2.3 }); }); if (F.dug?.[3]) add(SPOTS.hatch, 'Go down', () => this.travel('tunnel', CRYPT.start, Math.PI, () => this.card('Under the graves', 'The Snape Tunnel')), { r: 2.6 });
      if (!F.barn) add(SPOTS.barn, 'Open the barn', () => this.barn(), { r: 3 }); if (F.blaze && !F.sata) add(SPOTS.fire, 'Reach into the fire', () => this.fire(), { r: 4.6 });
      SPOTS.works.forEach((p, i) => { if (!F.works && !F.turned?.includes(i)) add(p, 'Turn ' + WORKS[i], () => this.work(i), { r: 3.4 }); }); add(SPOTS.lift, 'Call the lift', () => this.lift(), { r: 4.2 });
      add(SPOTS.shop, 'Trade with the keeper of the tower', () => this.panel.open('shop'), { r: 3.6 }); add(SPOTS.door, 'Knock at the tower', () => this.say('', 'A voice from the stall: "Upstairs is not for sale."', 3.6), { r: 2.6 }); add(SPOTS.stone, 'Touch the blue light', () => this.endless(), { r: 5 }); add(SPOTS.cut, 'Look at the cut', () => this.cutMark(), { r: 3.4 }); add(SPOTS.wall, 'Reach into the violet air', () => this.shove(), { r: 7 });
      SPOTS.frost.forEach((p, i) => { if (!F.frost?.[i]) add(p, 'Light the brazier', () => this.brazier(i), { r: 2.6 }); }); add(SPOTS.shut, 'Push the gate of the Tree', () => this.shutGate(), { r: 4.5 });
      if (CITY_LOCKED) add(SPOTS.gate.clone().add(V(0, 0, 1.6)), 'Try the gate', () => this.say('', 'Chained from the other side. Somebody is standing in that street, and does not come to open it.', 4.2), { r: 4.5 }); if (F.caged && !F.open) add(SPOTS.gate.clone().add(V(0, 0, 1.6)), () => F.met ? 'Lift it together' : F.thrown ? 'Force the gate' : 'Force the gate', () => this.force(), { r: 4 }); if (F.open && !F.free) add(SPOTS.cage, 'Break the cage', () => this.free(), { r: 3.6 }); if (F.free && !F.mamon) add(SPOTS.plaza, 'Step into the ring', () => this.ring(), { r: 5 });
      if (this.S.drop) add(V(this.S.drop.x, 0, this.S.drop.z), 'Take back what was lost', () => this.regain(), { r: 2.4, glint: [1.5, 1.2, .3], size: 2.4 });
    } else if (z === 'infinity') { add(INFINITY.out, 'Go back through the light', () => this.travel('land', SPOTS.stone.clone().add(V(0, 0, 8)), 0), { r: 2.8 }); add(INFINITY.rest, 'Catch your breath', () => this.breathe('breath2'), { r: 3 });
    } else if (z === 'tunnel') { add(CRYPT.out, 'Climb out', () => this.travel('land', SPOTS.hatch.clone().add(V(0, 0, 2.2)), 0), { r: 2.6 }); if (!this.S.items.includes('osso')) add(CRYPT.bone, 'Take the blade of bone', () => this.bone(), { r: 2.6, glint: TINT.item, size: 1.8 }); }
    else if (z === 'hollow') { add(HOLLOW_AT.start.clone().add(V(0, 0, 4)), 'Go back through the fire', () => this.travel('land', SPOTS.fire.clone().add(V(0, 0, 7)), 0), { r: 3 }); add(HOLLOW_AT.rest, 'Catch your breath', () => this.breathe('breath'), { r: 3 }); }
    return this.spots_ = L;
  }
  /** once between camps, in the places outside the world */
  breathe(k) { const F = this.F_; if (F[k]) return this.tell('The flame here has gone out', PALE); F[k] = 1; this.S.flask = this.S.flasks; const P = this.g.player; P.hp = P.maxHp; for (const a of this.party) if (!a.exile) a.up ? a.hp = a.maxHp : a.rise(1); this.tell('Flask filled'); this.g.fx.ring('#b48cff', P.pos, .3, 4, .7); this.g.audio.aura(); }
  // ---- the south ----
  endless() { if (this.battle) return; const g = this.g; g.fx.ring('#48b8ff', SPOTS.stone.clone().setY(g.player.pos.y), .5, 12, .8, { w: .3 }); g.impact(1, '#7ad0ff'); g.audio.vanish(); this.travel('infinity', INFINITY.start, Math.PI, () => { this.card('Rooms without end', 'The Infinite Castle'); if (!this.F_.endless) { this.F_.endless = 1; this.lines([['', 'A string, somewhere below. And the floor moved.', 3], [this.standing[0]?.id, 'They know we are here. All of them.', 3]]); } }); }
  cutMark() { this.g.audio.bell(); this.say('', this.F_.cut ? 'One stroke. The sap never closed it.' : 'A single cut, deeper than my arm. Whoever did this was not trying to fell it.', 4.2); if (!this.F_.cut) { this.F_.cut = 1; this.give({ pts: 1 }); save(); } }
  shove() { const g = this.g, P = g.player; g.audio.boom(.5); g.shake(.3); g.fx.ring('#a04cff', P.pos, .4, 7, .5); g.fx.sparks(P.pos.clone().setY(1.4), '#c890ff', 24, 8); this.say('', 'It pushes back. The air bends here, and the world on the other side of it is somewhere else.', 4.2); }
  again() { this.spots_ = null; this.light(); save(); }
  light() { this.A.glints = this.spots().filter(s => s.glint).map(s => ({ x: s.at.x, z: s.at.z, y: this.A.zone.height(s.at.x, s.at.z) + .55, c: s.glint, s: (s.size || 1) * .55 })); }
  near() { const P = this.g.player, p = P.pos; if (['ride', 'glide'].includes(P.st) || P.alt > 2) return null; let best = null, d = 1e9; for (const a of this.party) if (!a.up && !a.gone && near(a.pos, p) < 2.1) return { label: 'Help ' + HEROES[a.id].name + ' up', go: () => this.help(a), deep: 1 }; for (const s of this.spots()) { const q = near(s.at, p); if (q < s.r && q < d) { d = q; best = s; } } if (!best && !this.battle && this.A.zone.id === 'land') { const H = this.horses.near(p); if (H) best = { label: 'Ride the lost horse', go: () => this.mount(H) }; } return best; }
  mount(H) { this.g.player.mount(H); }
  use(I) {
    const g = this.g, P = g.player, s = this.nearNow; if (['exec', 'dead'].includes(P.st)) return false; for (const i of [0, 1]) if (I.buffered('assist' + i)) { I.consume('assist' + i); this.call(i); return false; }
    if (!s || !['move', 'dodge', 'attack'].includes(P.st) && !s.deep) return false; const b = this.battle ? 'heavy' : 'light'; if (this.battle && !s.deep || !I.buffered(b, .15)) return false; I.consume(b); this.nearNow = null; s.go(); return true;
  }
  give(o) {
    const S = this.S, g = this.g; for (const k in o.mats || {}) { S.mats[k] += o.mats[k]; this.news(`${MATS[k]}${o.mats[k] > 1 ? ' ×' + o.mats[k] : ''}`); } if (o.souls) { S.souls += o.souls; this.news(o.souls + ' souls'); } if (o.pts) { S.pts += o.pts; this.news(o.pts > 1 ? o.pts + ' points for the tree' : 'A point for the tree'); } if (o.seed) { S.flasks++; S.flask++; this.news('Golden seed: the flask holds one more'); }
    if (o.relic && !S.relics.includes(o.relic)) { S.relics.push(o.relic); this.news(o.relic); this.tell('Relic found: everybody is harder to kill'); this.suit(); } if (o.item && !S.items.includes(o.item)) { S.items.push(o.item); this.news(ITEMS[o.item].name); } if (o.note) { const n = NOTES[o.note]; if (!S.notes.includes(o.note)) { S.notes.push(o.note); S.pts += S.notes.length % 4 ? 0 : 1; if (!(S.notes.length % 4)) this.news('A point for the tree'); } g.hud.clue({ name: n.name, text: n.text, hint: 'Kept with the notes' }); this.noteT = 12; this.noteAt = g.player.pos.clone(); }
    g.audio.tone(587, 587, .4, .1, 'sine', { a: .01, wet: .7 }); g.audio.tone(880, 880, .6, .08, 'sine', { a: .01, wet: .8, at: .09 });
  }
  pick(id, give) { this.S.taken.push(id); this.give(give); this.again(); }
  regain() { const S = this.S, n = S.drop.n; S.souls += n; S.drop = null; this.news(n + ' souls'); this.tell('What was lost is yours again'); this.g.audio.aura(); this.g.fx.ring(GOLD, this.g.player.pos, .3, 4, .6); this.again(); }
  // ---- camps ----
  rest(k) {
    const g = this.g, S = this.S, P = g.player; if (!S.camps.includes(k)) { S.camps.push(k); this.card(SPOTS.camps[k].name, 'Camp found'); g.audio.bell(); this.give({ souls: 40 }); } S.camp = k; this.heal(); this.pack.clear(); this.battle = 0; this.done_.clear(); delete this.F_.breath; delete this.F_.breath2; for (const a of this.party) { if (!a.up) a.rise(1); a.hp = a.maxHp; a.energy = Math.max(a.energy, 50); } g.fx.ring(GOLD, P.pos, .3, 4, .7); S.time = this.A.time; this.again(); this.panel.open('rest');
  }
  /** from one camp to another */
  jump(k) { const C = SPOTS.camps[k]; this.S.camp = k; this.travel('land', C.at, C.yaw, () => this.tell(C.name)); }
  /** the hours go by at the fire */
  wait(t) { this.A.time = this.S.time = t; this.A.sky_ = this.sky = 'fair'; this.skyT = rand(90, 170); this.done_.clear(); this.pack.clear(); save(); }
  wipe() {
    const g = this.g, S = this.S, P = g.player, A = this.A; if (this.wiped) return; this.wiped = 1; g.cine = true; g.hud.cine(true); g.audio.music(-1); g.audio.sting('lose'); this.card('The three have fallen', 'Souls lie where they fell'); if (S.souls > 0) { const z = A.zone.id, q = z === 'land' ? (A.tr.safe || P.pos) : z === 'hollow' ? SPOTS.fire.clone().add(V(0, 0, 6)) : z === 'prairie' ? SPOTS.barn : z === 'infinity' ? SPOTS.stone.clone().add(V(0, 0, 8)) : SPOTS.hatch.clone().add(V(0, 0, 2)); S.drop = { n: S.souls, x: q.x, z: q.z }; S.souls = 0; } save();
    this.later(2.2, () => g.hud.dark(true)); this.later(3.1, () => { const C = SPOTS.camps[S.camp]; this.wiped = 0; this.done_.clear(); delete this.F_.breath; delete this.F_.breath2; this.heal(); this.place('land', C.at, C.yaw); this.heal(); g.cine = false; g.hud.dark(false); g.input.flush(); this.music(); save(); });
  }
  // ---- Snape Farm ----
  dig(i) {
    const g = this.g, F = this.F_, p = SPOTS.graves[i]; F.dug = [0, 1, 2, 3].map(j => F.dug?.[j] || j === i ? 1 : 0); g.audio.noise(.5, .5, 500, 120, { Q: .8 }); g.fx.puff(p.clone().setY(.3), '#5a4a40', 14, 1.2, 3, 1); g.fx.chunks(p.clone().setY(.2), 16, 6, '#4b423e'); g.shake(.15); this.show();
    if (i === 0) { this.give({ mats: { bone: 2, steel: 1 } }); this.say('', 'Somebody was buried with his tools.'); } else if (i === 1) { this.say('', 'Empty... no. Behind us!'); this.ambush(['w_wraith', 'w_wraith', 'w_hollow'], p); } else if (i === 2) { this.give({ note: 'grave', souls: 90 }); } else { this.say('', 'There is no bottom to this one. Steps, going down.'); g.audio.boom(.5); this.give({ pts: 1 }); } this.again();
  }
  bone() { this.give({ item: 'osso', pts: 1 }); this.card('Espada de Osso', 'It is warm'); this.say('', 'Any of us could carry it. We can change weapons at a camp.', 4); this.g.fx.star(CRYPT.bone.clone().setY(1), '#f1e6c8', 4, .5, 3); this.g.shake(.3); this.g.audio.roar(); this.ambush(['w_hollow', 'w_hollow'], CRYPT.bone.clone().add(V(-5, 0, 3))); this.again(); }
  show() { const F = this.F_; this.A.state({ barn: F.barn, dug: F.dug || [], blaze: F.blaze && !F.sata, gate: F.caged && !F.open }); }
  barn() {
    const g = this.g, F = this.F_, D = this.A.doorAt, P = g.player; F.barn = 1; this.show(); g.audio.noise(1.6, .5, 200, 90, { Q: 2, wet: .5 }); g.audio.roar(); g.shake(.5); const out = V(SPOTS.barn.x - D.x, 0, SPOTS.barn.z - D.z).normalize(), y = () => this.A.y(D.x, D.z);
    this.shot(5.2, t => ({ pos: V(D.x, y() + 2.1, D.z).addScaledVector(out, lerp(9.5, 5.4, smooth(0, 5, t))).add(V(out.z * 1.6, 0, -out.x * 1.6)), look: V(D.x, y() + 2, D.z), fov: 50, kp: 14 }), () => this.lines([['', 'That is not the inside of a barn.', 3], [this.standing[0]?.id, 'It is night in there. And that house... I know that house.', 4]])); void P; this.again();
  }
  /** the house will not have them back */
  expel() {
    const g = this.g, F = this.F_, P = g.player; if (this.thrownOut) return; this.thrownOut = 1; g.cine = true; g.hud.cine(true); P.set('fall', 'fall'); P.vel.set(0, 0, 15); g.audio.roar(); g.audio.boom(1); g.shake(.9); g.impact(1, '#bcd0ff', P.chest()); g.crackScreen?.(.7); g.fx.ring('#9fb8ff', P.pos, .5, 14, .8, { w: .3 }); const first = !F.blaze && !F.sata;
    this.later(.9, () => { this.thrownOut = 0; this.going = 0; this.travel('land', SPOTS.barn.clone().add(V((SPOTS.barn.x - this.A.doorAt.x) * 1.6, 0, (SPOTS.barn.z - this.A.doorAt.z) * 1.6)), Math.atan2(SPOTS.fire.x - SPOTS.barn.x, SPOTS.fire.z - SPOTS.barn.z), () => { if (!first) return; F.blaze = 1; this.show(); this.again(); this.give({ pts: 1 }); const c = SPOTS.fire, y = () => this.A.y(c.x, c.z); this.later(.5, () => { g.audio.boom(.8); this.shot(4.4, t => ({ pos: V(c.x + 11 - t, y() + 3.4, c.z + 13), look: V(c.x, y() + 2.4, c.z), fov: 50, kp: t < .1 ? 300 : 6 }), () => this.lines([['', 'It threw us out. As if we were strangers.', 3], [this.standing[0]?.id, 'Look at the well. That fire has no smoke.', 3.4]])); }); }); });
  }
  fire() { const g = this.g; g.fx.flames(SPOTS.fire.clone().setY(1), 2, 40); g.impact(1, '#b060ff'); g.audio.vanish(); this.travel('hollow', HOLLOW_AT.start, Math.PI, () => { this.card('Where stone forgets to fall', 'The Hollow'); if (!this.F_.hollow) { this.F_.hollow = 1; this.lines([['', 'The sky is the wrong colour.', 2.6], [this.standing[0]?.id, 'Somebody is kneeling, up there. On the big one.', 3.4]]); } }); }
  // ---- Castle Salazar ----
  work(i) {
    const g = this.g, F = this.F_, T = F.turned || [], p = SPOTS.works[i], ok = ORDER[T.length] === i; g.audio.noise(1.2, .5, 140, 420, { Q: 4, wet: .5 }); g.audio.bell(); g.shake(.3); g.fx.sparks(p.clone().setY(1.4), '#6affb0', 26, 8);
    if (!ok) { F.turned = []; this.say('', 'Wrong. Something heard that.'); this.ambush(['w_hollow', 'w_hollow', 'w_hollow'], p, 1.1); return this.again(); } F.turned = [...T, i]; if (F.turned.length < 3) { this.tell(['', 'It listens', 'It turns'][F.turned.length], '#6affb0'); return this.again(); }
    F.works = 1; this.give({ relic: 'Salazar\'s spare key', pts: 2, mats: { amber: 1 } }); const c = SPOTS.lift, y = () => this.A.y(c.x, c.z); g.audio.roar(); this.shot(5, t => { if (Math.random() < .3) g.fx.bolt(V(c.x - 4, y() + 9, c.z), V(c.x + 4, y() + rand(1, 9), c.z + rand(-3, 3)), '#6affb0', .05, .2, .6); return { pos: V(c.x + 9, y() + 3.4 + t * .5, c.z + 11), look: V(c.x, y() + 5, c.z), fov: 54, kp: t < .1 ? 300 : 6 }; }, () => this.lines([['', 'All three turn, and the lift is still dead.', 3], [this.standing[0]?.id, 'It moved a finger, no more. It wants power, and nothing up here makes that much.', 4.4]])); this.again();
  }
  lift() { this.g.audio.noise(.3, .3, 300, 90, { Q: 2 }); this.say('', this.F_.works ? 'The works are awake, but there is no power. This will have to wait.' : 'An old lift, and it goes down a long way. There is no power. Perhaps the machines around the yard...', 4.2); }
  // ---- the buried town ----
  brazier(i) {
    const g = this.g, F = this.F_, p = SPOTS.frost[i]; F.frost = [0, 1, 2, 3].map(j => F.frost?.[j] || j === i ? 1 : 0); const n = F.frost.reduce((a, b) => a + b, 0); g.fx.flames(p.clone().setY(1.2), .6, 30); lights.flash(p.clone().setY(1.6), '#ffa04a', 10, .8, 1.6); g.audio.noise(.8, .4, 300, 1400, { Q: .8 }); this.warm();
    if (n < 4) { this.tell(`${['', 'One fire', 'Two fires', 'Three fires'][n]}. The cold is coming to see`, '#ffb27a'); this.ambush(n > 1 ? ['w_rime', 'w_frozen', 'w_rime'] : ['w_rime', 'w_rime'], p, 1 + n * .05); return this.again(); }
    const c = SPOTS.fountain; this.card('The well runs again', 'The Buried Town'); g.audio.splash(1); g.fx.splash(c.clone().setY(2), 60, 9); this.give({ relic: 'Water that never froze', pts: 2, mats: { frost: 4, amber: 1 } }); this.say('', 'There is ice at the bottom that has a pulse. The forge could do something with this.', 4.4); this.again();
  }
  /** fires that were lit stay lit */
  warm() { const F = this.F_; this.lit = SPOTS.frost.filter((_, i) => F.frost?.[i]); }
  // ---- the walled city ----
  /** it takes one */
  trap() {
    const g = this.g, F = this.F_, P = g.player, a = this.standing[0]; if (!a || a.exile) return; const c = SPOTS.gate, y = () => this.A.y(c.x, c.z); a.pos.set(c.x, 0, c.z + 3); a.gh = null; a.yaw = Math.PI; F.caged = a.id; a.held = 1; a.exile = 1; this.skippable = 0; let shut = 0;
    this.shot(6.4, t => { if (t < 2.4) { a.vel.set(0, 0, -4.2); a.yaw = Math.PI; } else if (!shut) { shut = 1; this.show(); g.audio.boom(1.2); g.audio.break_(); g.shake(1); g.fx.dustRing(V(c.x, y(), c.z), 4); a.vel.set(0, 0, 0); a.yaw = 0; g.hud.talk(HEROES[a.id].name, 'Hey! It came down behind me. I cannot move it!'); } return { pos: V(c.x + 5, y() + 2.6, c.z + 11.5 - t * .4), look: V(c.x, y() + 2.4, c.z - 2), fov: 52, kp: t < .1 ? 300 : 7 }; }, () => { a.pos.copy(SPOTS.cage); a.gh = null; g.hud.talk(); this.lines([['', `${HEROES[F.caged].name} is inside. That gate wants to be forced.`, 3.6]]); this.again(); }); void P;
  }
  /** and sends two away, each to a place of its own choosing */
  force() {
    const g = this.g, F = this.F_, P = g.player, b = this.party.find(a => a.id !== F.caged); if (F.met) return this.open(); if (F.thrown) return this.say('', 'Not alone. It throws one of us as if we were nothing.', 3.4); if (!b?.up) return this.say('', 'We need everybody on his feet for this.');
    const T = this.A.tr, bad = q => { const h = T.height(q.x, q.z); return h < 3 || h > 74 || Math.abs(T.height(q.x + 2, q.z) - h) > 1 || Math.abs(T.height(q.x, q.z + 2) - h) > 1 || T.inside(q.x, q.z, h + 1, 1.2) || ['city', 'castle'].includes(region(q.x, q.z)) || near(q, PLACE.tree) < 115 || near(q, SPOTS.gate) < 170; }, any = (...far) => { let q = SPOTS.camps.farm.at; for (let i = 0; i < 900; i++) { const r = V(rand(-400, 400), 0, rand(-300, 390)); if (!bad(r) && far.every(o => near(o, r) > 190)) { q = r; break; } } return q.clone(); }, p1 = any(), p2 = any(p1);
    g.cine = true; g.hud.cine(true); g.audio.roar(); g.audio.boom(1.4); g.impact(1, '#ff6a4a'); g.shake(1.2); g.crackScreen?.(1); g.fx.ring('#ff5a2a', P.pos, .5, 16, .8, { w: .3 }); P.set('fall', 'fall'); P.vel.set(0, 0, 16); F.thrown = [p2.x, p2.z];
    this.later(.8, () => { this.going = 0; this.travel('land', p1, rand(TAU), () => { this.flareT = 9; this.lines([['', 'Where... is this? I am alone.', 3], ['', `${HEROES[b.id].name} must be somewhere too. We find each other first, then the gate.`, 4.4]]); this.give({ pts: 1 }); }); });
  }
  meet(b) { const F = this.F_; F.met = 1; b.exile = null; if (!b.up) b.rise(.4); this.card('Two again', HEROES[b.id].name); this.lines([[b.id, 'I saw your light from the other side of the hills.', 3.4], ['', `Now the gate. Together this time. ${HEROES[F.caged].name} is waiting.`, 3.8]]); this.give({ pts: 1, souls: 200 }); this.g.audio.sting?.('phase'); this.again(); }
  open() {
    const g = this.g, F = this.F_, c = SPOTS.gate, y = () => this.A.y(c.x, c.z); if (!this.standing.length) return this.say('', 'It takes two.'); F.open = 1; this.show(); g.audio.noise(2, .5, 120, 60, { Q: 2 }); this.shot(3.6, t => ({ pos: V(c.x - 6, y() + 2.2, c.z + 10), look: V(c.x, y() + 3, c.z - 1), fov: 52, kp: t < .1 ? 300 : 7 }), () => { this.card('Full of voices', 'The Walled City'); this.say('', 'Demons. The whole street of them.', 3); }); this.again();
  }
  free() { const g = this.g, F = this.F_, a = this.mates[F.caged]; if (this.battle) return; F.free = 1; g.audio.break_(); g.fx.chunks(SPOTS.cage.clone().setY(1), 30, 9, '#4c4a54'); g.shake(.5); if (a) { a.held = 0; a.exile = null; a.pos.copy(g.player.pos).add(V(1.6, 0, .6)); a.gh = null; a.hp = a.maxHp; } this.card('Three again', HEROES[F.caged].name); this.lines([[F.caged, 'Took you long enough. He is in the square. He has been laughing since you arrived.', 4.6]]); this.give({ pts: 1 }); this.again(); }
  ring() { if (this.battle) return; if (this.party.some(a => !a.up)) return this.say('', 'Not with one of us on the ground.'); this.fight('mamonwild'); }
  fight(id) { const g = this.g; if (this.going) return; this.going = 1; g.cine = true; g.hud.cine(true); g.hud.dark(true); this.S.time = this.A.time; save(); this.later(.8, () => g.shift({ boss: id, arena: 'wild', task: BOSSES[id].task, hp: this.sum() })); }
  sum() { return Object.fromEntries(this.party.map(a => [a.id, Math.max(a.hp, a.maxHp * .4)])); }
  after(w) { const g = this.g; g.cine = false; g.hud.cine(false); if (w === 'sata') this.lines([['', 'The fire is out. It is only a well again.', 3.2], [this.standing[0]?.id, 'He left the sword. I think he wanted to.', 3.4]]); else { this.lines([['', 'Quiet. For the first time since we came down the mountain.', 3.6], [this.standing[0]?.id, 'And the tree has not even noticed us.', 3.4]]); } }
  shutGate() { const F = this.F_, n = (F.sata ? 1 : 0) + (F.works ? 1 : 0) + (F.mamon ? 1 : 0) + (F.frost?.every(Boolean) ? 1 : 0); this.g.audio.boom(.5); this.g.shake(.2); this.say('', n === 4 ? 'We have been everywhere, and it still will not open. Not today. But it moved.' : 'It does not even tremble. There is more of this land to see first.', 4.4); }
  // ---- who comes ----
  ambush(kinds, at, mul = 1) { const T = this.A.tr, G = { id: 'amb', at: at.clone(), st: 'fight', loose: 1 }; this.pack.groups.push(G); const a0 = rand(TAU); kinds.forEach((k, i) => { let q; for (let n = 0; n < 12; n++) { const a = a0 + (i + n * .37) / kinds.length * TAU, r = rand(4.5, 6.5); q = V(at.x + Math.sin(a) * r, 0, at.z + Math.cos(a) * r); if (Math.abs(T.height(q.x, q.z) - T.height(at.x, at.z)) < 1.6 && !T.inside(q.x, q.z, T.height(q.x, q.z) + .5, .6)) break; q = at.clone().add(V(rand(-1.5, 1.5), 0, rand(-1.5, 1.5))); } T.push(q, .5, T.height(q.x, q.z)); this.pack.put(k, q, { mul, group: G, awake: 1 }); }); }
  guard(dt) {
    if ((this.guardT = (this.guardT || 0) - dt) > 0) return; this.guardT = .25; const S = this.pack, z = this.A.zone.id, P = this.g.player.pos, T = this.A.tr, N = this.A.night > .5, F = this.F_;
    for (const D of GROUPS) { if (D.zone !== z || D.night && !N && !S.groups.some(G => G.id === D.id) || D.when && !D.when(F) || this.done_.has(D.id) || F['g_' + D.id]) continue; const d = near(D.at, P), G = S.groups.find(G => G.id === D.id); if (G || d > 58 || S.all.length > 9 || this.g.cine) continue;
      const n = { ...D, st: 'lurk' }, r = D.tight ? 1.8 : 3.4, h = T.height(D.at.x, D.at.z), L = N && !D.great && !D.tight && z === 'land' && D.kinds.length < 3 && !F.open ? [...D.kinds, 'w_wraith'] : D.kinds; S.groups.push(n); L.forEach((k, i) => { const a = i / L.length * TAU + 1, q = D.at.clone(); if (L.length > 1) { q.x += Math.sin(a) * r; q.z += Math.cos(a) * r; } if (Math.abs(T.height(q.x, q.z) - h) > 2) q.copy(D.at); T.push(q, .5, T.height(q.x, q.z)); S.put(k, q, { mul: D.mul, group: n }); }); }
    for (const G of S.groups.slice()) {
      const M = S.all.filter(B => B.group === G && !B.dead && !B.out); if (G.st === 'clear') { if (!S.all.some(B => B.group === G)) S.groups.splice(S.groups.indexOf(G), 1); continue; } const d = Math.min(1e9, ...M.map(B => near(B.pos, P)));
      if (G.st === 'lurk') { if (d < (G.great ? 20 : 15) + (N ? 3 : 0) && !this.g.cine && M.some(B => Math.abs(B.lift) < 6)) { S.wake(G); if (G.card) { this.card(G.card[1], G.card[0]); this.g.audio.roar(); } else this.g.audio.tell(0); } else if (near(G.at, P) > 88) { M.forEach(B => S.away(B)); S.groups.splice(S.groups.indexOf(G), 1); } }
      else if (d > 46 || !G.loose && !G.great && near(G.at, P) > 62 || G.great && near(G.at, P) > 80) { if (G.loose) { M.forEach(B => S.away(B)); S.groups.splice(S.groups.indexOf(G), 1); } else { G.st = 'lurk'; for (const B of M) { B.st = 'hunt'; B.lic = 0; B.atk = null; B.an.stop(.3); } } }
    }
  }
  cleared(G) { if (G.once) { this.F_['g_' + G.id] = 1; this.card('Laid to rest', G.card[0]); this.give(G.give); this.g.audio.sting('win'); } else if (!G.loose) this.done_.add(G.id); save(); }
  dusk(dt) {
    const N = this.A.night > .5; if (this.wasN !== undefined && N !== this.wasN && this.A.zone.id === 'land') this.tell(N ? 'Night. The shadows walk' : 'Morning', N ? '#b8a8ff' : '#ffe0a8'); this.wasN = N; if (!N || this.A.zone.id !== 'land' || this.battle || this.g.cine || (this.nightT -= dt) > 0) return; this.nightT = rand(55, 95);
    const P = this.g.player.pos, T = this.A.tr, R = region(P.x, P.z); if (['start', 'city'].includes(R) || Object.values(SPOTS.camps).some(c => near(c.at, P) < 22)) return; const a = rand(TAU), q = V(P.x + Math.sin(a) * 15, 0, P.z + Math.cos(a) * 15); if (Math.abs(T.height(q.x, q.z) - T.h) > 3) return; this.ambush(R === 'snow' || R === 'white' ? ['w_rime', 'w_rime'] : pick([['w_wraith', 'w_wraith'], ['w_wraith', 'w_hollow'], ['w_wraith', 'w_wraith', 'w_wraith']]), q, .9); this.tell('Something follows you in the dark', '#b8a8ff');
  }
  weather(dt) {
    if ((this.skyT -= dt) < 0) { this.skyT = rand(140, 280); const R = this.A.region; this.sky = pick({ snow: ['fair', 'fair', 'blizzard', 'fog'], white: ['fair', 'blizzard'], castle: ['storm', 'fog', 'rain', 'fair'], wood: ['fair', 'fog', 'rain'], hunt: ['fair', 'fog', 'rain', 'fair'], rift: ['storm', 'fog', 'fair'], farm: ['fair', 'rain', 'fog', 'fair'] }[R] || ['fair', 'fair', 'rain', 'fog', 'storm']); } const cold = this.A.chill > .5, s = this.sky; this.A.weather(cold && (s === 'rain' || s === 'storm') ? 'blizzard' : !cold && s === 'blizzard' ? 'fog' : s);
  }
  /** the other one sends up a light now and then: the only word there is of where he is */
  flare(dt) {
    const F = this.F_, b = this.party.find(a => a.exile && !a.held); if (!b || F.met) return; if ((this.flareT -= dt) < 0) { this.flareT = rand(24, 36); this.fl = 0; this.flP = b.pos.clone(); this.flC = PAL[b.id].a; const d = near(b.pos, this.g.player.pos); this.g.audio.tone(1500, 500, .9, clamp(40 / d, .02, .12), 'sine', { wet: .9 }); }
    if (this.fl === undefined || this.fl > 6) return; const t = this.fl += dt, p = this.flP, d = near(p, this.g.player.pos), y0 = this.A.y(p.x, p.z), y = y0 + Math.min(90, t * 60), s = Math.max(2, d * .022); if ((this.flE = (this.flE || 0) - dt) > 0) return; this.flE = .03; const e = (x, h, z, k) => this.g.fx.add.emit({ p: V(p.x + x, h, p.z + z), v: V(0, -.6, 0), life: .5, s: s * k, s1: s * k * .4, c: this.flC, pow: 2.4 }); if (t < 1.5) e(0, y, 0, 1); else e(rand(-1, 1), y0 + 90 - (t - 1.5) * 3, rand(-1, 1), 1.5 + .5 * Math.sin(t * 20));
  }
  /** the ground that has been seen, for the map */
  seen(dt) { if ((this.seeT = (this.seeT || 0) - dt) > 0 || this.A.zone.id !== 'land') return; this.seeT = .6; const p = this.g.player.pos, i = Math.floor(p.x / CELL), j = Math.floor(p.z / CELL), M = this.S.seen, r = this.A.tr.h > 60 ? 2 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) M[(i + a) + ',' + (j + b)] = 1; const R = region(p.x, p.z); if (R !== this.reg) { this.reg = R; if (!this.g.cine && !this.battle && this.t > 3) { if (!this.F_['r_' + R]) { this.F_['r_' + R] = 1; this.card(REGION[R], NAMES[R]); this.give({ souls: 30 }); } else this.tell(NAMES[R], '#e8dcc8'); } } }
  // ---- the loop ----
  step(dt) {
    const g = this.g; if (this.fresh) this.begin(); if (!this.tick(dt)) return; const P = g.player, A = this.A, z = A.zone.id, F = this.F_, S = this.pack; if (!g.cine || this.shotT > 0) { this.weather(dt); this.S.time = A.time; } this.zoneT += dt; S.quiet = g.cine; S.step(dt); this.guard(dt);
    const n = S.live.length, lvl = n ? S.live.some(B => B.K.great) ? 3 : 2 : 0; if (lvl) { this.calm = 1.1; if (lvl !== this.battle) { const was = this.battle; this.battle = lvl; if (!was) { g.lock = true; g.hud.kk = null; g.hud.clue(); S.shown = null; } S.choose(1); this.music(); } } else if (this.battle && (this.calm -= dt) < 0 && !(this.fallT > 0) && P.st !== 'dead') { this.battle = 0; g.lock = false; this.camYaw = g.camYaw; g.hud.kk = null; for (const a of this.party) if (!a.up && !a.gone && !a.exile) a.rise(.3); this.music(); if (g.boss !== S.lead) g.boss = S.lead; save(); }
    this.hush = this.solo = !this.battle; this.idle = !!this.battle; this.pace = this.battle ? 1 : 1.35; if (!this.battle && !g.cine) { this.dusk(dt); if (P.st === 'move') P.energy = Math.min(100, P.energy + dt * .6); } this.seen(dt); this.flare(dt); if (this.noteT > 0 && ((this.noteT -= dt) < 0 || near(this.noteAt, P.pos) > 4)) { this.noteT = 0; g.hud.clue(); }
    this.nearNow = g.cine || P.alt > .3 || P.st === 'dead' ? null : this.near(); if (this.battle && !this.nearNow?.deep) this.nearNow = null; this.prompt = this.nearNow && !(this.mute > 0) ? (this.battle ? 'heavy|' : 'light|') + (typeof this.nearNow.label === 'function' ? this.nearNow.label() : this.nearNow.label) : null; if (g.cine || this.going || this.wiped) return;
    if (z === 'land') { if (F.barn && P.pos.distanceTo(V(A.doorAt.x, 0, A.doorAt.z)) < 1.5) { this.travel('prairie', PLAIN.start, Math.PI, () => { if (!F.prairie) { F.prairie = 1; this.lines([['', 'No wind. No stars I know. Only the house.', 3.4]]); } }); } else if (!CITY_LOCKED && !F.caged && !this.battle && this.standing.length === 2 && near(P.pos, SPOTS.gate) < 11) this.trap(); else if (F.thrown && !F.met) { const b = this.party.find(a => a.exile && !a.held); if (b && near(b.pos, P.pos) < 7) this.meet(b); } if ((this.warmT = (this.warmT || 0) - dt) < 0) { this.warmT = .12; if (!this.lit) this.warm(); for (const q of this.lit) if (near(q, P.pos) < 60) g.fx.flames(V(q.x, A.y(q.x, q.z) + 1.3, q.z), .35, 2); } }
    else if (z === 'prairie') { if (near(P.pos, PLAIN.door) < 2.4) this.expel(); else if (this.zoneT > 2 && P.pos.z > 86) this.travel('land', SPOTS.barn, 1.12); }
    else if (z === 'hollow') { if (!F.sata && !this.battle && Math.hypot(P.pos.x, P.pos.z) < HOLLOW_AT.ring && Math.abs(A.tr.h) < 1.5) this.fight('sata'); }
  }
  swapped(oid) { const F = this.F_, a = this.mates[oid]; if (a?.exile && F.thrown && !F.met) { F.thrown = [a.pos.x, a.pos.z]; } for (const b of this.party) if (b.slot === undefined) b.slot = 0; if (this.battle) this.pack.choose(1); }
  key(a) { super.key(a); if (a === 'map' && !this.g.cine && this.g.state === 'fight') this.panel.open('map'); }
  sweep(P, dmg, post, heavy, range) { this.pack.sweep(P, dmg, post, heavy, range); }
  render(dt) { this.pack.render(dt); super.render(dt); }
  dispose() { this.pack.dispose(); const T = this.A.tr; T.fell = T.lostAt = null; this.A.onThunder = null; this.A.glints = []; super.dispose(); }
}
export { KINDS, CELL };
