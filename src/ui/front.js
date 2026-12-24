import { kbd } from './glyph.js';
// Everything before the fight: title, main menu, characters, equipment, options, controls. See docs/MENU.md.
import { setOut } from '../combat/wild/jump.js'; import './front.css';
import { weaponCard } from './stats.js';
import { LABELS } from '../core/input.js'; import { BOSSES } from '../combat/bosses.js'; import { HEROES, DIFF, ATTRS } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { art, face, splash } from '../characters/roster.js'; import { CHAPTERS, cleared, beaten, near, open } from '../campaign.js'; import { ARENAS } from '../world/arenas.js'; import { panel, inward } from './equip.js'; import { GEAR, ITEMS, loadout } from '../combat/gear.js'; import { Controls } from './binds.js'; import { Epilogue } from './epilogue.js'; import { mark } from './marks.js'; import './menus.css';
const $ = s => document.querySelector(s);
/** team: how many heroes may be taken (absent = one). foes: how many opponents may be picked, 'all' = the whole roster in order, a list = always those (fixed battles). */
/** fixed: the opponent comes from the chapter and is not chosen. */
export const MODES = {
  campaign: { name: 'Campaign', team: 3, fixed: true },
  duel: { name: 'Duel', text: 'One hero against any boss, on any stage.', art: 'shinkai', foe: 'cronos', anyBoss: 1, pickStage: 1, secret: 1 },
  team: { name: 'Team Battle', text: 'Up to three heroes against up to three bosses. Partners assist you and step in when one falls.', art: 'thomas', foe: 'omega', team: 3, foes: 3 },
  rush: { name: 'Boss Rush', text: 'Every boss in a row with one team. Health carries over, with a short rest between fights.', art: 'mikhail', foe: 'trovao', team: 3, foes: 'all' },
  ritual: { name: 'Ritual of Ouroboros', text: 'Omega is calling something down on top of a tower in the sky. Beat him before the ritual ends.', art: 'shinkai', foe: 'ritual', team: 3, foes: ['ritual'] },
  shadow: { name: 'The Dark Enemy', text: 'Mamon waits on a summit of the dark kingdom, and somebody waits behind him.', art: 'mikhail', foe: 'mamonfury', team: 3, foes: ['mamonfury'] },
  hades: { name: 'Claws of Hades', text: 'Four chains hold a giant on the bank of the Styx, and Cronos waits in a burning city.', art: 'thomas', foe: 'guardian', team: 3, foes: ['guardian'] },
  theone: { name: 'The One', text: 'A city kneels to one man. Get its people to safety, then bring down the hero in the blue cape.', art: 'mikhail', foe: 'one', team: 3, foes: ['square'] },
  redgiant: { name: 'The Red Giant', text: 'A red world, a hill with somebody on a lance, and armour without a weak spot.', art: 'thomas', foe: 'redgiant', team: 3, foes: ['redgiant'] },
  kansas: { name: 'The House in Kansas', text: 'A sealed house, a host who hears every step, and a suit of armour with nobody inside.', art: 'mikhail', foe: 'kansas', team: 3, foes: ['kansas'] },
  beast: { name: 'The Beast of Kansas', text: 'A harbour full of people, and something the size of a building.', art: 'shinkai', foe: 'beast', team: 3, foes: ['beast'] },
  dragons: { name: 'Battle of the Dragons', text: 'Trent holds an old bridge in the snow. After it, the sky, and the ruins where he fell.', art: 'thomas', foe: 'trent', team: 3, foes: ['trent'] },
  prison: { name: 'The Buried Prison', text: 'Seven turns of stair under an old temple, and something chained at the bottom that walked beside you all the way.', art: 'thomas', foe: 'prison', team: 3, foes: ['prison'] },
  coliseum: { name: 'Tournament of the Coliseum', text: 'Five arenas and one rule: bare hands.', art: 'shinkai', foe: 'colray', foes: ['colray'] },
  akademia: { name: 'Akademia', text: 'A school on a hill, taken from the inside. Its own pupils bar the way.', art: 'shinkai', foe: 'akademia', team: 3, foes: ['akademia'] },
  castle: { name: 'Castle Machiavelli', text: 'A prince who keeps an army in his halls, a skull in his crypt, and somebody he should have let go.', art: 'shinkai', foe: 'castle', team: 3, foes: ['castle'] },
  eclipse: { name: 'Breach of the Eclipse', text: 'Something frozen in the mine, an army on its way up the hill, and a sun that is about to go out.', art: 'shinkai', foe: 'eclipse', team: 3, foes: ['eclipse'] },
  wild: { name: 'Open World', team: 3, foe: 'wild', foes: ['wild'] },
  hunts: { name: 'The Hunts', text: 'A wall of open cases at a hunters\' camp. Take them in any order; the storm over Dakota waits for last.', art: 'shinkai', foe: 'hunts', team: 3, foes: ['hunts'] },
  frontier: { name: 'The Frontier', text: 'A judge in the mountain holds the bridge, and a golden son waits in the castle on the wind.', art: 'shinkai', foe: 'rhadamanthus', team: 3, foes: ['rhadamanthus'] },
  appelkai: { name: 'Appel-Kai', text: 'A parade, a rooftop and a single shot.', art: 'shinkai', foe: 'procession', team: 3, foes: ['procession'] },
  cell: { name: 'The Beast in the Cell', text: 'Something is crying under a trapdoor. It is small for what it looks like, and the room is smaller.', art: 'thomas', foe: 'cell', team: 3, foes: ['cell'] },
  armory: { name: 'Equipment', team: 3, foes: ['dummy'] },
  training: { name: 'Training', text: 'Nobody falls. Practise on the dummy.', foes: ['dummy'] },
};
/** the opponents a player can meet. any: every boss of the game, those of the fixed battles too. The dummy is for training only */
const rivals = any => Object.keys(BOSSES).filter(k => { const B = BOSSES[k]; return B.name && !B.still && !B.part && !B.secret && (any || !B.battle); });
/** the opponents nobody has heard of: a card with no face until the whole campaign is beaten */
const secrets = () => Object.keys(BOSSES).filter(k => BOSSES[k].secret);
const SEEN = 'vat-trickster';
/** main menu: screen or mode, name, what it is */
const MENU = [['story', 'Campaign', 'Fight through the story, chapter by chapter'], ['wild', 'Open World', 'One land, three heroes, no marked road'], ['duel', 'Duel', 'One hero against any boss, on any stage'], ['training', 'Training', 'Practise on the dummy'], ['gear', 'Equipment', 'Every hero, weapon and skill'], ['controls', 'Controls'], ['options', 'Options']];
export class Front {
  constructor(g) {
    this.g = g; this.at = 'load'; this.last = {}; this.binds = new Controls(this); const ui = $('#ui');
    const hit = e => { if (!this.open) return null; const b = e.target.closest('button'); return b && !b.closest('#om') && b.closest('#tips,#' + this.at); };
    ui.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });   // the browser's own focus stays out of the way
    ui.addEventListener('click', e => { if (this.g.state === 'title' && this.at === 'title') { this.g.immerse(); this.g.audio.start(); this.g.audio.ui(1); return this.go('menu'); } const b = hit(e) && e.target.closest('button'); if (!b) return; if (!b.dataset.click && b.offsetParent) this.focus(b, b === this.f); /* not one that the click itself put away */ this.press(b); });
    ui.addEventListener('mousemove', e => { const b = hit(e) && e.target.closest('button'); if (b && b !== this.f && !b.dataset.click) this.focus(b, 0, 1); });
    $('#chapters').addEventListener('wheel', e => { const c = e.currentTarget; if (c.scrollWidth > c.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); c.scrollLeft += e.deltaY; } }, { passive: false });
  }
  /** the secret code on the title or main menu: the hidden opponent of the Duel, kept in memory only, so a reload hides him again */
  cheat() { this.cheated = true; this.g.audio.bell?.(); this.g.audio.ui(1); this.say('Secret code! The Trickster is waiting in the Duel.'); }
  /** may the secret opponent be shown: the campaign is beaten, or the code was entered */
  get revealed() { return this.cheated || beaten(); }
  get open() { return !this.g.starting && (this.g.state === 'title' || this.g.state === 'select' || this.over); }
  /** the controls or the equipment, opened from the pause menu: a screen laid over it */
  get over() { return !!this.lent && this.g.state === 'pause'; }
  /** o: for the equipment (equip.js); o.done() takes the player back to where it was opened from, the pause menu if absent */
  lend(at = 'controls', o = {}) { this.lent = o; this.at = at; if (at === 'controls') this.binds.open(); else { const L = this.roster(); this.who = Math.max(0, L.indexOf(this.g.player.id)); } this.g.hud.screen(at); if (at === 'equip') { this.f = null; this.drawEquip(); } this.tips(); }
  giveBack() { const o = this.lent; this.lent = null; document.documentElement.style.setProperty('--me', PAL[this.g.player.id].a); if (o.done) o.done(); else this.g.hud.screen('pause'); }
  /** the heroes the equipment screen goes through */
  roster() { return this.g.setup.team.filter(id => GEAR[id]); }
  /** from the main menu: the three of them, with nobody to fight */
  armory() { const g = this.g; g.leave(); g.state = 'select'; g.setup.mode = 'armory'; g.setup.team = Object.keys(GEAR); g.setup.foes = ['dummy']; this.view ||= { hero: g.heroId, boss: g.bossId }; this.who = Math.max(0, g.setup.team.indexOf(g.heroId)); this.go('equip'); }
  /** opponents that nobody picks */
  get fixed() { const f = this.mode.foes; return f === 'all' ? rivals() : Array.isArray(f) ? f : null; }
  /** a chapter whose opponent is fought one against one (solo, in bosses.js) takes a single hero */
  get mode() { const M = MODES[this.g.setup.mode]; return M.fixed && BOSSES[CHAPTERS[this.g.setup.chapter]?.foe]?.solo ? { ...M, team: 0 } : M; }
  /** which figures the 3D scene shows */
  shows(state) { const f = state !== 'title' && state !== 'load'; return { hero: f, boss: f && !(state === 'select' && this.at === 'equip') }; }
  say(t) { const e = $('#say'); e.textContent = t; e.classList.toggle('on', !!t); clearTimeout(this.sayT); if (t) this.sayT = setTimeout(() => e.classList.remove('on'), 5000); }

  go(at) {
    const back = this.at; this.at = at; this.say(''); this.g.hud.items = null; const S = $('#' + at);
    if (at === 'menu') $('#mm').innerHTML = [...MENU.slice(0, 5), ...(cleared().includes('shadow') ? [['ending', 'The Ending', 'Watch the end of the story again']] : []), ...MENU.slice(5)].map(([k, n, t]) => `<button data-go="${k}" class="${t ? '' : 'minor'}"><i>${mark(k)}</i><span>${n}${t ? `<small>${t}</small>` : ''}</span></button>`).join('');
    if (at === 'story') { this.drawStory(); const won = cleared(), c = CHAPTERS.find((c, i) => open(i) && !won.includes(c.id)); if (c) this.g.foresee([c.foe]); } if (at === 'stage') this.drawStages();
    if (at === 'options') this.g.hud.menu('#om', this.g.settings()); if (at === 'controls') this.binds.open(); if (at === 'equip') this.drawEquip();
    this.g.hud.screen(at); this.tips(); const to = at === 'menu' && S.querySelector(`[data-go="${back}"]`) || S.querySelector(this.last[at] || '#none') || at === 'story' && S.querySelector('.next') || S.querySelector('.pri') || S.querySelector('#chapters button, #stages button') || S.querySelector('button'); this.focus(at === 'options' ? null : at === 'controls' ? this.f : to, 1);
  }
  /** button hints at the bottom of every screen */
  tips() { const L = LABELS[this.g.hud.dev], T = { menu: [['confirm', 'Select'], ['back', 'Title']], story: [['confirm', 'Play'], ['back', 'Back']], options: [['back', 'Back']], controls: this.g.hud.dev === 'touch' ? [['back', 'Back']] : [['confirm', 'Change'], ['clear', 'Clear'], ['back', 'Back']], chars: [['confirm', 'Choose'], ['tab', 'Difficulty'], ['back', 'Back']], equip: [['confirm', 'Select'], ...(this.roster().length > 1 ? [['tab', 'Next hero']] : []), ['back', 'Back']] }[this.at] || [['confirm', 'Select'], ['back', 'Back']]; $('#tips').innerHTML = this.at === 'title' ? '' : T.map(([k, n]) => `<button data-click="${k}">${kbd(L[k], this.g.hud.dev)}${n}</button>`).join(''); $('#tips').classList.toggle('on', this.open); }
  device() { if (!this.open) return; this.tips(); if (this.at === 'controls') this.binds.device(); if (this.at === 'equip') this.drawEquip(); }

  // ---- focus: every visible button of the screen, reached by direction ----
  /** still: under the mouse, so the screen must not move beneath it */
  focus(b, quiet, still) { this.f?.classList.remove('f'); this.f = b; if (!b) return; b.classList.add('f'); b.dispatchEvent(new Event('focused', { bubbles: true })); if (!still) b.scrollIntoView?.({ block: 'nearest', inline: b.dataset.ch ? 'center' : 'nearest' }); if (!quiet) this.g.audio.ui(0); const d = b.dataset; if (d.go) this.last.menu = `[data-go="${d.go}"]`; if (d.ch) { this.last.story = `[data-ch="${d.ch}"]`; this.showChapter(+d.ch); } if (d.stage) { this.last.stage = `[data-stage="${d.stage}"]`; this.g.chooseStage(d.stage); } if (d.pick && !quiet) this.look(d.pick); }
  move(dir) {
    const L = [...$('#' + this.at).querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent); if (!L.length) return; if (!L.includes(this.f)) return this.focus(L[0]);
    const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(this.f), H = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1; let best, bd = 1e9;
    for (const b of L) { if (b === this.f) continue; const [u, v] = mid(b), a = (H ? u - x : v - y) * s, c = Math.abs(H ? v - y : u - x); if (a < 4 || (H && c > a * 1.6)) continue; const d = a + c * 2; if (d < bd) { bd = d; best = b; } }
    if (!best && this.at === 'menu' && !H) best = L[s > 0 ? 0 : L.length - 1]; if (best) this.focus(best);
  }
  act(a) {
    const kb = this.g.input.device === 'kb'; if (this.at === 'controls' && this.binds.act(a)) return; if (this.at === 'title') { if (a === 'confirm' || (!kb && ['clear', 'heavy', 'pause'].includes(a))) { this.g.audio.ui(1); this.go('menu'); } return; }
    if (a === 'back') return this.back(); if (a === 'tab') return this.cycle(); if (this.at === 'options') return this.g.hud.nav(a);
    if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm') { if (this.f?.isConnected && this.f.offsetParent) this.f.click(); else this.move('down'); }
  }
  cycle() { const g = this.g; if (this.at === 'chars') { const D = Object.keys(DIFF); g.setDiff(D[(D.indexOf(g.diffName) + 1) % D.length]); g.audio.ui(0); this.drawDiff(); } else if (this.at === 'equip' && this.roster().length > 1) { this.who = (this.who + 1) % this.roster().length; g.audio.ui(0); this.drawEquip(); } }
  back() {
    const g = this.g; g.audio.ui(2); if (this.at === 'equip' && inward()) return; if (this.over) return this.giveBack(); if (this.at === 'equip' && g.setup.mode === 'armory') return g.toMenu(); if (this.at === 'equip' && this.mode.pickStage) return this.go('stage'); if (this.at === 'stage') { this.side = 1; this.drawChars(); return; } if (this.at === 'menu') this.go('title'); else if (this.at === 'equip') { this.side = this.mode.foes === 'all' || this.mode.fixed || this.fixed ? 0 : 1; this.drawChars(); g.choose(g.setup.team[0], 1); }
    else if (this.at === 'chars') { if (this.side) { this.side = 0; this.drawChars(); } else g.toMenu(g.setup.mode === 'campaign' ? 'story' : 'menu'); } else this.go('menu');
  }
  press(b) {
    const g = this.g, d = b.dataset, S = g.setup; if (d.click) return this.act(d.click); g.audio.ui(1); if (this.at === 'controls') return this.binds.press(d);
    if (d.go === 'ending') { g.audio.music(-1); new Epilogue(g, { menu: true }); } else if (d.go === 'wild') setOut(g); else if (d.go === 'gear') this.armory(); else if (d.go) { if (MODES[d.go]) g.toSelect(d.go); else this.go(d.go); } else if (d.stage) { this.g.chooseStage(d.stage); this.who = 0; this.go('equip'); } else if (d.ch) { const i = +d.ch; if (open(i)) { S.chapter = i; g.toSelect('campaign'); } else this.say(CHAPTERS[i].foe ? `Win chapter ${near(i, -1) + 1} first` : CHAPTERS[i].text); } else if (d.pick) this.pick(d.pick); else if (d.locked) this.say('Win every chapter of the Campaign to find out who is hiding here'); else if (d.diff) { g.setDiff(d.diff); this.drawDiff(); } else if (d.next) this.next(); else if (d.who) { this.who = +d.who; this.drawEquip(); } else if (d.fight) { for (const k of ['team', 'foes']) if (!S[k].length) return; g.immerse(); g.begin(); }
  }

  // ---- characters: first our side, then theirs ----
  chars() { const S = this.g.setup, M = this.mode; this.say(''); this.side = 0; this.who = 0; S.stage = ''; if (M.team) S.team = []; const F = this.fixed; if (M.foes) S.foes = F ? [...F] : M.foes === 'all' ? rivals() : []; if (M.fixed) S.foes = [CHAPTERS[S.chapter].foe]; const R = [...rivals(M.anyBoss), ...(M.secret && this.revealed ? secrets() : [])], here = BOSSES[this.g.bossId].fig || this.g.bossId, boss = F || M.foes === 'all' || M.fixed ? S.foes[0] : R.includes(here) ? here : R[0]; this.view = { hero: this.g.heroId, boss }; this.drawChars(); }
  get picks() { return this.g.setup[this.side ? 'foes' : 'team']; }
  get max() { return (this.side ? this.mode.foes : this.mode.team) || 1; }
  look(id) { if (this.side) { if (id === this.view.boss) return; this.view.boss = id; this.g.chooseBoss(id); } else { if (id === this.view.hero) return; this.view.hero = id; this.g.choose(id, 1); } this.drawSides(); }
  pick(id) {
    this.look(id); const S = this.g.setup, k = this.side ? 'foes' : 'team'; if (this.max === 1) { S[k] = [id]; return this.next(); }
    const L = S[k]; if (L.includes(id)) L.splice(L.indexOf(id), 1); else if (L.length < this.max) L.push(id); this.drawPicks(); if (L.length === this.max || L.length === $('#cards').children.length) this.focus($('#next'), 1);
  }
  next() { if (!this.picks.length) return; if (!this.side && this.mode.foes !== 'all' && !this.mode.fixed && !this.fixed) { this.side = 1; this.drawChars(); } else { this.who = 0; this.go(this.mode.pickStage ? 'stage' : 'equip'); } }
  drawChars() {
    const T = this.side ? BOSSES : HEROES, many = this.max > 1; this.at = 'chars'; $('#ch').textContent = this.side ? many ? 'Choose opponents' : 'Choose your opponent' : many ? 'Choose your team' : 'Choose your fighter'; $('#cs').textContent = `${this.mode.fixed ? `Chapter ${this.g.setup.chapter + 1}: ${CHAPTERS[this.g.setup.chapter].name}` : this.mode.name}${many ? `, up to ${this.max}. The first one picked fights first.` : ''}`;
    const hidden = this.side && this.mode.secret ? secrets() : [], known = hidden.length && this.revealed, locked = known ? 0 : hidden.length;
    const ids = this.side ? [...rivals(this.mode.anyBoss), ...(known ? hidden : [])] : Object.keys(T).filter(k => T[k].name), twice = k => ids.some(o => o !== k && T[o].name === T[k].name); /* two of a name: say which */
    $('#cards').classList.toggle('many', ids.length + locked > 6); $('#cards').innerHTML = ids.map(k => `<button class="card" data-pick="${k}" style="--c:${this.side ? BOSSES[k].vs : PAL[k].b}"><img src="${face(k)}" alt=""><b>${T[k].name}${twice(k) ? `<small>${T[k].title}</small>` : ''}</b><u></u></button>`).join('') + '<button class="card secret" data-locked="1" style="--c:#2a2030" aria-label="Hidden opponent"><i>?</i><b>???</b><u></u></button>'.repeat(locked); $('#next').hidden = !many; $('#chars').dataset.side = this.side; this.drawDiff(); this.drawSides(); this.drawPicks(); this.g.hud.screen('chars'); this.tips(); this.focus($(`#cards [data-pick="${this.side ? this.view.boss : this.view.hero}"]`), 1);
    if (known && beaten()) { try { if (!localStorage.getItem(SEEN)) { localStorage.setItem(SEEN, '1'); this.say('A new opponent is revealed: the Trickster!'); } } catch { } }
  }
  drawDiff() { const D = Object.keys(DIFF), at = D.indexOf(this.g.diffName); $('#diff').dataset.at = at; $('#diff').innerHTML = D.map((k, i) => `<button data-diff="${k}" class="${i === at ? 's' : ''}${i <= at ? ' lit' : ''}" aria-pressed="${i === at}"><i></i>${DIFF[k].name}</button>`).join(''); $('#dd').textContent = DIFF[this.g.diffName].desc; if (this.f && !this.f.isConnected) this.focus($('#diff .s'), 1); }
  drawSides() {
    const H = HEROES[this.view.hero], B = BOSSES[this.view.boss], R = document.documentElement.style; R.setProperty('--me', PAL[this.view.hero].a); R.setProperty('--foe', this.view.boss === 'cronos' ? '#ff4f86' : PAL[this.view.boss].a);
    $('#pl').innerHTML = `<h2>${H.name}</h2><p>${ITEMS[loadout(this.view.hero)?.weapon]?.name || H.weapon}, ${H.element.toLowerCase()}</p><div class="st">${Object.entries(ATTRS).map(([k, n]) => `<div>${n}<i style="--v:${H.points[k] * 20}%"></i></div>`).join('')}</div>${weaponCard(this.view.hero, loadout(this.view.hero)?.weapon)}`;
    $('#pr').innerHTML = `<h2>${B.name}</h2><p>${B.title}</p><p class="pc">${ARENAS[B.arena]?.[1] || ''}</p>`; splash($('#sl'), this.view.hero); splash($('#sr'), this.view.boss);
  }
  drawPicks() {
    const S = this.g.setup, M = this.mode, row = (el, ids, n, T) => { el.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<span class="${ids[i] ? 'on' : ''}">${ids[i] ? `<img src="${face(ids[i])}" alt="${T[ids[i]].name}">` : i + 1}</span>`).join('') : ''; };
    row($('#tl'), S.team, M.team || 1, HEROES); row($('#tr'), S.foes, this.fixed || M.foes === 'all' ? S.foes.length : M.foes || 1, BOSSES); const L = this.picks; document.querySelectorAll('#cards .card').forEach(c => { const i = this.max > 1 ? L.indexOf(c.dataset.pick) : -1; c.classList.toggle('in', i >= 0); c.lastChild.textContent = i >= 0 ? i + 1 : ''; }); $('#next').disabled = !L.length;
  }

  // ---- campaign ----
  drawStory() {
    const won = cleared(), next = CHAPTERS.findIndex((c, i) => open(i) && !won.includes(c.id)), all = CHAPTERS.filter(c => c.foe), done = all.filter(c => won.includes(c.id)).length;
    $('#story h1').innerHTML = `Campaign<span class="prog"><i style="--v:${done / all.length}"></i>${done} of ${all.length} cleared</span>`;
    $('#chapters').innerHTML = CHAPTERS.map((c, i) => { const state = !c.foe ? 'Coming soon' : won.includes(c.id) ? 'Cleared' : open(i) ? 'Ready' : 'Locked', img = c.art || c.foe && art(c.foe); return `<button data-ch="${i}" class="${c.art ? 'page' : c.foe ? '' : 'blank'}${open(i) || !c.foe ? '' : ' shut'}${i === next ? ' next' : ''}${won.includes(c.id) ? ' won' : ''}" style="--d:${c.foe ? BOSSES[c.foe].vs : '#2a2030'}"><i>${img ? `<img src="${img}" alt="" loading="lazy"${c.pos ? ` style="object-position:${c.pos}"` : ''}>` : ''}<u>${i + 1}</u></i><em>${state}</em><b><s>Chapter ${i + 1}</s>${c.name}</b><span>${c.text}</span></button>`; }).join('');
  }
  /** the large page of the chapter in focus (the one the trail stands on) */
  showChapter(i) { const b = $(`#chapters [data-ch="${i}"]`), S = $('#show'); if (!b) return; S.style.setProperty('--d', b.style.getPropertyValue('--d')); S.className = b.className.replace(/\bf\b/, ''); S.innerHTML = b.innerHTML; S.querySelector('img')?.removeAttribute('loading'); }

  // ---- stage of a duel ----
  drawStages() {
    const own = BOSSES[this.g.bossId].arena; this.g.setup.stage ||= '';
    /* a stage is shown by whoever holds it */
    const holder = a => { const L = rivals(true).filter(k => BOSSES[k].arena === a); return L.find(k => !BOSSES[k].battle) || L[0]; };
    const list = [['own', 'His own stage', ARENAS[own]?.[1], this.g.bossId], ...Object.entries(ARENAS).filter(([k, a]) => k !== own && !a[2] && (this.revealed || !secrets().some(s => BOSSES[s].arena === k))).map(([k, a]) => [k, a[1], '', holder(k)])];
    $('#stages').innerHTML = list.map(([k, n, t, who]) => `<button data-stage="${k}" style="--c:${BOSSES[who]?.vs || '#3a2233'}">${who ? `<img src="${face(BOSSES[who].fig || who)}" alt="" loading="lazy" onerror="this.remove()">` : ''}${mark('wild')}<b>${n}${t ? `<small>${t}</small>` : ''}</b></button>`).join('');
  }

  // ---- equipment ----
  drawEquip() {
    const g = this.g, o = this.over ? this.lent : {}, T = this.roster(), id = T[this.who] || T[0]; $('#en').textContent = HEROES[id].name; $('#el').textContent = HEROES[id].line; $('#who').innerHTML = T.length > 1 ? T.map((k, i) => `<button data-who="${i}" class="${k === id ? 's' : ''}">${HEROES[k].name}</button>`).join('') : ''; document.documentElement.style.setProperty('--me', PAL[id].a); if (!this.over) this.view.hero = id;
    $('#go').hidden = this.over || g.setup.mode === 'armory'; panel(id, $('#gear'), g, o); if (this.f && !this.f.isConnected || !this.f) this.focus($('#who .s') || $('#gear button'), 1); g.choose(id, 1);
  }
}
