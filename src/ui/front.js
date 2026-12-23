// Everything before the fight: title, main menu, combat mode, characters, equipment, options, controls. See docs/MENU.md.
import './front.css';
import { LABELS } from '../core/input.js'; import { BOSSES } from '../combat/bosses.js'; import { HEROES, DIFF } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { art, face, splash } from '../characters/roster.js'; import { CHAPTERS, cleared, near, open } from '../campaign.js'; import { panel, inward } from './equip.js'; import { ITEMS, loadout } from '../combat/gear.js';
const $ = s => document.querySelector(s);
/** team: how many heroes may be taken (absent = one). foes: how many opponents may be picked, 'all' = the whole roster in order, a list = always those (fixed battles). */
/** fixed: the opponent comes from the chapter and is not chosen. duel: listed on the duel screen. */
export const MODES = {
  campaign: { name: 'Campaign', team: 3, fixed: true },
  duel: { name: 'Duel', text: 'One hero against one boss.', art: 'shinkai', foe: 'cronos' },
  team: { name: 'Team Battle', text: 'Up to three heroes against up to three bosses. Partners assist you and step in when one falls.', art: 'thomas', foe: 'omega', team: 3, foes: 3 },
  rush: { name: 'Boss Rush', text: 'Every boss in a row with one team. Health carries over, with a short rest between fights.', art: 'mikhail', foe: 'trovao', team: 3, foes: 'all' },
  ritual: { name: 'Ritual of Ouroboros', text: 'Omega is calling something down on top of a tower in the sky. Beat him before the ritual ends.', art: 'shinkai', foe: 'ritual', team: 3, foes: ['ritual'] },
  hades: { name: 'Claws of Hades', text: 'Four chains hold a giant on the bank of the Styx, and Cronos waits in a burning city.', art: 'thomas', foe: 'guardian', team: 3, foes: ['guardian'] },
  theone: { name: 'The One', text: 'A city kneels to one man. Get its people to safety, then bring down the hero in the blue cape.', art: 'mikhail', foe: 'one', team: 3, foes: ['square'] },
  prison: { name: 'The Buried Prison', text: 'Seven turns of stair under an old temple, cells with nobody in them, and something that walks beside you in the dark.', art: 'thomas', foe: 'prison', team: 3, foes: ['prison'] },
  training: { name: 'Training', text: 'Nobody falls and energy refills. Practise on the dummy, or on a boss.' },
};
/** the opponents a player can meet: the dummy is for training only */
const rivals = training => Object.keys(BOSSES).filter(k => BOSSES[k].name && !BOSSES[k].battle && (training || !BOSSES[k].still)).sort((a, b) => !!BOSSES[b].still - !!BOSSES[a].still);
/** main menu: screen or mode, name, what it is */
const MENU = [['story', 'Campaign', 'Fight through the story, chapter by chapter'], ['mode', 'Duel', 'One on one, teams or every boss in a row'], ['training', 'Training', 'Practise on the dummy'], ['controls', 'Controls'], ['options', 'Options']];
const PLACE = { courtyard: 'Ruined courtyard', bunker: 'Invaded bunker', babel: 'Top of the Tower of Babel', city: 'The square of the one party', spire: 'Top of a tower adrift in the night sky', styx: 'Cavern of the river Styx', starfall: 'City of the Falling Star', prison: 'Prison under an old temple' };
const MOVES = [['move', 'Move'], ['look', 'Camera'], ['light', 'Light attack'], ['heavy', 'Heavy attack, hold to charge'], ['parry', 'Parry'], ['dodge', 'Dodge, twice to rush'], ['slots', 'Equipped skills'], ['aim', 'Aim, with a rifle equipped'], ['grab', 'Grab'], ['charge', 'Charge energy, hold'], ['ult', 'Ultimate, full energy'], ['awaken', 'Awaken'], ['assist0', 'First partner'], ['assist1', 'Second partner'], ['lock', 'Lock on'], ['pause', 'Pause']];
export class Front {
  constructor(g) {
    this.g = g; this.at = 'load'; this.last = {}; const ui = $('#ui');
    const hit = e => { if (!this.open) return null; const b = e.target.closest('button'); return b && !b.closest('#om') && b.closest('#tips,#' + this.at); };
    ui.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });   // the browser's own focus stays out of the way
    ui.addEventListener('click', e => { if (this.g.state === 'title' && this.at === 'title') { this.g.immerse(); this.g.audio.start(); this.g.audio.ui(1); return this.go('menu'); } const b = hit(e) && e.target.closest('button'); if (!b) return; if (!b.dataset.click) this.focus(b, b === this.f); this.press(b); });
    ui.addEventListener('mousemove', e => { const b = hit(e) && e.target.closest('button'); if (b && b !== this.f && !b.dataset.click) this.focus(b, 0, 1); });
    $('#chapters').addEventListener('wheel', e => { const c = e.currentTarget; if (c.scrollWidth > c.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); c.scrollLeft += e.deltaY; } }, { passive: false });
  }
  get open() { return this.g.state === 'title' || this.g.state === 'select'; }
  /** opponents that nobody picks */
  get fixed() { const f = this.mode.foes; return f === 'all' ? Object.keys(BOSSES).filter(k => BOSSES[k].name && !BOSSES[k].battle) : Array.isArray(f) ? f : null; }
  get mode() { return MODES[this.g.setup.mode]; }
  /** which figures the 3D scene shows */
  shows(state) { const f = state !== 'title' && state !== 'load'; return { hero: f, boss: f && !(state === 'select' && this.at === 'equip') }; }
  say(t) { const e = $('#say'); e.textContent = t; e.classList.toggle('on', !!t); clearTimeout(this.sayT); if (t) this.sayT = setTimeout(() => e.classList.remove('on'), 5000); }

  go(at) {
    const back = this.at; this.at = at; this.say(''); this.g.hud.items = null; const S = $('#' + at);
    if (at === 'menu') $('#mm').innerHTML = MENU.map(([k, n, t]) => `<button data-go="${k}" class="${t ? '' : 'minor'}">${n}${t ? `<small>${t}</small>` : ''}</button>`).join('');
    if (at === 'story') this.drawStory();
    if (at === 'mode') $('#modes').innerHTML = ['duel', 'team', 'rush', 'ritual', 'hades', 'theone', 'prison'].map(k => { const m = MODES[k]; return `<button data-mode="${k}" style="--c:${PAL[m.art].b};--d:${BOSSES[m.foe].vs}"><i><img src="${art(m.art)}" alt=""></i><i><img src="${art(m.foe)}" alt=""></i><b>${m.name}</b><span>${m.text}</span></button>`; }).join('');
    if (at === 'options') this.g.hud.menu('#om', this.g.settings()); if (at === 'controls') this.drawControls(); if (at === 'equip') this.drawEquip();
    this.g.hud.screen(at); this.tips(); const to = at === 'menu' && S.querySelector(`[data-go="${back}"]`) || S.querySelector(this.last[at] || '#none') || at === 'story' && S.querySelector('.next') || S.querySelector('.pri') || S.querySelector('button'); this.focus(at === 'options' ? null : to, 1);
  }
  /** button hints at the bottom of every screen */
  tips() { const L = LABELS[this.g.hud.dev], T = { menu: [['confirm', 'Select'], ['back', 'Title']], story: [['confirm', 'Play'], ['back', 'Back']], options: [['back', 'Back']], controls: [['back', 'Back']], chars: [['confirm', 'Choose'], ['skill', 'Difficulty'], ['back', 'Back']], equip: [['confirm', 'Select'], ...(this.g.setup.team.length > 1 ? [['skill', 'Next hero']] : []), ['back', 'Back']] }[this.at] || [['confirm', 'Select'], ['back', 'Back']]; $('#tips').innerHTML = this.at === 'title' ? '' : T.map(([k, n]) => `<button data-click="${k}"><kbd>${L[k]}</kbd>${n}</button>`).join(''); $('#tips').classList.toggle('on', this.open); }
  device() { if (!this.open) return; this.tips(); if (this.at === 'controls') this.drawControls(); if (this.at === 'equip') this.drawEquip(); }

  // ---- focus: every visible button of the screen, reached by direction ----
  /** still: under the mouse, so the screen must not move beneath it */
  focus(b, quiet, still) { this.f?.classList.remove('f'); this.f = b; if (!b) return; b.classList.add('f'); b.dispatchEvent(new Event('focused', { bubbles: true })); if (!still) b.scrollIntoView?.({ block: 'nearest', inline: b.dataset.ch ? 'center' : 'nearest' }); if (!quiet) this.g.audio.ui(0); const d = b.dataset; if (d.go) this.last.menu = `[data-go="${d.go}"]`; if (d.mode) this.last.mode = `[data-mode="${d.mode}"]`; if (d.ch) this.last.story = `[data-ch="${d.ch}"]`; if (d.pick && !quiet) this.look(d.pick); }
  move(dir) {
    const L = [...$('#' + this.at).querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent); if (!L.length) return; if (!L.includes(this.f)) return this.focus(L[0]);
    const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(this.f), H = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1; let best, bd = 1e9;
    for (const b of L) { if (b === this.f) continue; const [u, v] = mid(b), a = (H ? u - x : v - y) * s, c = Math.abs(H ? v - y : u - x); if (a < 4 || (H && c > a * 1.6)) continue; const d = a + c * 2; if (d < bd) { bd = d; best = b; } }
    if (!best && this.at === 'menu' && !H) best = L[s > 0 ? 0 : L.length - 1]; if (best) this.focus(best);
  }
  act(a) {
    const kb = this.g.input.device === 'kb'; if (this.at === 'title') { if (a === 'confirm' || (!kb && ['light', 'heavy', 'pause'].includes(a))) { this.g.audio.ui(1); this.go('menu'); } return; }
    if (a === 'back') return this.back(); if (a === 'skill') return this.cycle(); if (this.at === 'options') return this.g.hud.nav(a);
    if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm' && this.f?.isConnected) this.f.click();
  }
  cycle() { const g = this.g; if (this.at === 'chars') { const D = Object.keys(DIFF); g.setDiff(D[(D.indexOf(g.diffName) + 1) % D.length]); g.audio.ui(0); this.drawDiff(); } else if (this.at === 'equip' && g.setup.team.length > 1) { this.who = (this.who + 1) % g.setup.team.length; g.audio.ui(0); this.drawEquip(); } }
  back() {
    const g = this.g; g.audio.ui(2); if (this.at === 'equip' && inward()) return; if (this.at === 'menu') this.go('title'); else if (this.at === 'equip') { this.side = this.mode.foes === 'all' || this.mode.fixed || this.fixed ? 0 : 1; this.drawChars(); g.choose(g.setup.team[0], 1); }
    else if (this.at === 'chars') { if (this.side) { this.side = 0; this.drawChars(); } else g.toMenu({ training: 'menu', campaign: 'story' }[g.setup.mode] || 'mode'); } else this.go('menu');
  }
  press(b) {
    const g = this.g, d = b.dataset, S = g.setup; if (d.click) return this.act(d.click); g.audio.ui(1);
    if (d.go) { if (d.go === 'training') g.toSelect('training'); else this.go(d.go); } else if (d.mode) g.toSelect(d.mode); else if (d.ch) { const i = +d.ch; if (open(i)) { S.chapter = i; g.toSelect('campaign'); } else this.say(CHAPTERS[i].foe ? `Win chapter ${near(i, -1) + 1} first` : CHAPTERS[i].text); } else if (d.pick) this.pick(d.pick); else if (d.diff) { g.setDiff(d.diff); this.drawDiff(); } else if (d.next) this.next(); else if (d.who) { this.who = +d.who; this.drawEquip(); } else if (d.fight) { for (const k of ['team', 'foes']) if (!S[k].length) return; g.immerse(); g.begin(); }
  }

  // ---- characters: first our side, then theirs ----
  chars() { const S = this.g.setup, M = this.mode; this.say(''); this.side = 0; this.who = 0; if (M.team) S.team = []; const F = this.fixed; if (M.foes) S.foes = F ? [...F] : M.foes === 'all' ? rivals() : []; if (M.fixed) S.foes = [CHAPTERS[S.chapter].foe]; const R = rivals(S.mode === 'training'), here = BOSSES[this.g.bossId].fig || this.g.bossId, boss = F || M.foes === 'all' || M.fixed ? S.foes[0] : S.mode === 'training' ? this.trainee || R[0] : R.includes(here) ? here : R[0]; this.view = { hero: this.g.heroId, boss }; this.drawChars(); }
  get picks() { return this.g.setup[this.side ? 'foes' : 'team']; }
  get max() { return (this.side ? this.mode.foes : this.mode.team) || 1; }
  look(id) { if (this.side) { if (id === this.view.boss) return; this.view.boss = id; if (this.g.setup.mode === 'training') this.trainee = id; this.g.chooseBoss(id); } else { if (id === this.view.hero) return; this.view.hero = id; this.g.choose(id, 1); } this.drawSides(); }
  pick(id) {
    this.look(id); const S = this.g.setup, k = this.side ? 'foes' : 'team'; if (this.max === 1) { S[k] = [id]; return this.next(); }
    const L = S[k]; if (L.includes(id)) L.splice(L.indexOf(id), 1); else if (L.length < this.max) L.push(id); this.drawPicks(); if (L.length === this.max || L.length === $('#cards').children.length) this.focus($('#next'), 1);
  }
  next() { if (!this.picks.length) return; if (!this.side && this.mode.foes !== 'all' && !this.mode.fixed && !this.fixed) { this.side = 1; this.drawChars(); } else { this.who = 0; this.go('equip'); } }
  drawChars() {
    const T = this.side ? BOSSES : HEROES, many = this.max > 1; this.at = 'chars'; $('#ch').textContent = this.side ? many ? 'Choose opponents' : 'Choose your opponent' : many ? 'Choose your team' : 'Choose your fighter'; $('#cs').textContent = `${this.mode.fixed ? `Chapter ${this.g.setup.chapter + 1}: ${CHAPTERS[this.g.setup.chapter].name}` : this.mode.name}${many ? `, up to ${this.max}. The first one picked fights first.` : ''}`;
    $('#cards').innerHTML = (this.side ? rivals(this.g.setup.mode === 'training') : Object.keys(T).filter(k => T[k].name)).map(k => `<button class="card" data-pick="${k}" style="--c:${this.side ? BOSSES[k].vs : PAL[k].b}"><img src="${face(k)}" alt=""><b>${T[k].name}</b><u></u></button>`).join(''); $('#next').hidden = !many; $('#chars').dataset.side = this.side; this.drawDiff(); this.drawSides(); this.drawPicks(); this.g.hud.screen('chars'); this.tips(); this.focus($(`#cards [data-pick="${this.side ? this.view.boss : this.view.hero}"]`), 1);
  }
  drawDiff() { $('#diff').innerHTML = Object.keys(DIFF).map(k => `<button data-diff="${k}" class="${k === this.g.diffName ? 's' : ''}">${k}</button>`).join(''); $('#dd').textContent = DIFF[this.g.diffName].desc; if (this.f && !this.f.isConnected) this.focus($('#diff .s'), 1); }
  drawSides() {
    const H = HEROES[this.view.hero], B = BOSSES[this.view.boss], R = document.documentElement.style; R.setProperty('--me', PAL[this.view.hero].a); R.setProperty('--foe', this.view.boss === 'cronos' ? '#ff4f86' : PAL[this.view.boss].a);
    $('#pl').innerHTML = `<h2>${H.name}</h2><p>${ITEMS[loadout(this.view.hero)?.weapon]?.name || H.weapon}, ${H.element.toLowerCase()}</p><div class="st">${['Speed', 'Reach', 'Power'].map((n, i) => `<div>${n}<i style="--v:${H.stats[i] * 20}%"></i></div>`).join('')}</div>`;
    $('#pr').innerHTML = `<h2>${B.name}</h2><p>${B.title}</p><p class="pc">${PLACE[B.arena] || ''}</p>`; splash($('#sl'), this.view.hero); splash($('#sr'), this.view.boss);
  }
  drawPicks() {
    const S = this.g.setup, M = this.mode, row = (el, ids, n, T) => { el.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<span class="${ids[i] ? 'on' : ''}">${ids[i] ? `<img src="${face(ids[i])}" alt="${T[ids[i]].name}">` : i + 1}</span>`).join('') : ''; };
    row($('#tl'), S.team, M.team || 1, HEROES); row($('#tr'), S.foes, this.fixed || M.foes === 'all' ? S.foes.length : M.foes || 1, BOSSES); const L = this.picks; document.querySelectorAll('#cards .card').forEach(c => { const i = this.max > 1 ? L.indexOf(c.dataset.pick) : -1; c.classList.toggle('in', i >= 0); c.lastChild.textContent = i >= 0 ? i + 1 : ''; }); $('#next').disabled = !L.length;
  }

  // ---- campaign ----
  drawStory() {
    const won = cleared(), next = CHAPTERS.findIndex((c, i) => open(i) && !won.includes(c.id));
    $('#chapters').innerHTML = CHAPTERS.map((c, i) => { const state = !c.foe ? 'Coming soon' : won.includes(c.id) ? 'Cleared' : open(i) ? 'Ready' : 'Locked', img = c.art || c.foe && art(c.foe); return `<button data-ch="${i}" class="${c.art ? 'page' : c.foe ? '' : 'blank'}${open(i) || !c.foe ? '' : ' shut'}${i === next ? ' next' : ''}" style="--d:${c.foe ? BOSSES[c.foe].vs : '#120c14'}"><i>${img ? `<img src="${img}" alt="">` : i + 1}</i><em>${state}</em><b><s>Chapter ${i + 1}</s>${c.name}</b><span>${c.text}</span></button>`; }).join('');
  }

  // ---- equipment ----
  drawEquip() { const g = this.g, T = g.setup.team, id = T[this.who] || T[0]; $('#en').textContent = HEROES[id].name; $('#el').textContent = HEROES[id].line; $('#who').innerHTML = T.length > 1 ? T.map((k, i) => `<button data-who="${i}" class="${k === id ? 's' : ''}">${HEROES[k].name}</button>`).join('') : ''; document.documentElement.style.setProperty('--me', PAL[id].a); this.view.hero = id; panel(id, $('#gear'), g); if (this.f && !this.f.isConnected) this.focus($('#who .s') || $('#go'), 1); g.choose(id, 1); }
  drawControls() { const L = LABELS[this.g.hud.dev]; $('#cl').innerHTML = MOVES.map(([k, n]) => `<div><kbd>${L[k]}</kbd>${n}</div>`).join(''); }
}
