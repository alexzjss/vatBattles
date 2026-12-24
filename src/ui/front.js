import { kbd } from './glyph.js';
// Everything before the fight: title, main menu, characters, equipment, options, controls. See docs/MENU.md.
import { setOut } from '../combat/wild/jump.js'; import './front.css';
import { weaponCard } from './stats.js';
import { LABELS } from '../core/input.js'; import { BOSSES } from '../combat/bosses.js'; import { HEROES, DIFF, ATTRS } from '../combat/tuning.js'; import { PAL } from '../vfx/vfx.js'; import { art, face } from '../characters/roster.js'; import { CAPITULOS, cleared, beaten, playable } from '../campaign.js'; import { ATOS } from '../story/chapters.js'; import { scene, tell } from '../story/scene.js'; import { ROUTES } from '../combat/hunts/index.js'; import { ARENAS } from '../world/arenas.js'; import { panel, inward } from './equip.js'; import { GEAR, ITEMS, loadout } from '../combat/gear.js'; import { Controls } from './binds.js'; import { Epilogue } from './epilogue.js'; import { mark } from './marks.js'; import './menus.css';
const $ = s => document.querySelector(s);
/** the world map is a screen of its own (ui/atlas.js); the glob builds without the file */
const ATLAS = import.meta.glob('./atlas.js');
/** who is shown as the opponent of a chapter: the one its battle is taken up against */
export const rivalOf = c => c.from?.hunt ? ROUTES[c.from.hunt].boss : c.from?.boss || c.foe;
/** its picture: the art of the chapter, or else of its opponent */
const picture = c => c.art || c.foe && art(rivalOf(c));
/** team: how many heroes may be taken (absent = one). foes: how many opponents may be picked, 'all' = the whole roster in order, a list = always those (fixed battles). */
/** fixed: the opponent comes from the chapter and is not chosen. */
export const MODES = {
  campaign: { name: 'História', team: 3, fixed: true },
  duel: { name: 'Duelo', text: 'Um herói contra qualquer chefe, em qualquer cenário.', art: 'shinkai', foe: 'cronos', anyBoss: 1, pickStage: 1, secret: 1 },
  team: { name: 'Batalha em equipe', text: 'Até três heróis contra até três chefes. Os parceiros ajudam e entram quando um cai.', art: 'thomas', foe: 'omega', team: 3, foes: 3 },
  rush: { name: 'Maratona de chefes', text: 'Todos os chefes em sequência com uma só equipe. A vida e o frasco passam de uma luta para a outra, sem descanso.', art: 'mikhail', foe: 'trovao', team: 3, foes: 'all' },
  ritual: { name: 'O Ritual de Ouroboros', text: 'O Ômega chama alguma coisa no alto de uma torre no céu. Vença antes que o ritual termine.', art: 'shinkai', foe: 'ritual', team: 3, foes: ['ritual'] },
  shadow: { name: 'O Inimigo Sombrio', text: 'Mamon espera num cume do reino das trevas, e alguém espera atrás dele.', art: 'mikhail', foe: 'mamonfury', team: 3, foes: ['mamonfury'] },
  hades: { name: 'Garras de Hades', text: 'Quatro correntes prendem um gigante à margem do Styx, e Cronos espera numa cidade em chamas.', art: 'thomas', foe: 'guardian', team: 3, foes: ['guardian'] },
  theone: { name: 'The One', text: 'Uma cidade se ajoelha diante de um homem. Salve o povo e derrube o herói de capa azul.', art: 'mikhail', foe: 'one', team: 3, foes: ['square'] },
  redgiant: { name: 'O Gigante Vermelho', text: 'Um mundo vermelho, uma colina com alguém numa lança e uma armadura sem ponto fraco.', art: 'thomas', foe: 'redgiant', team: 3, foes: ['redgiant'] },
  kansas: { name: 'A Casa de Kansas', text: 'Uma casa lacrada, um anfitrião que ouve cada passo e uma armadura sem ninguém dentro.', art: 'mikhail', foe: 'kansas', team: 3, foes: ['kansas'] },
  beast: { name: 'A Besta de Kansas', text: 'Um porto cheio de gente e algo do tamanho de um prédio.', art: 'shinkai', foe: 'beast', team: 3, foes: ['beast'] },
  dragons: { name: 'A Batalha dos Dragões', text: 'Trent guarda uma velha ponte na neve. Depois, o céu e as ruínas onde ele caiu.', art: 'thomas', foe: 'trent', team: 3, foes: ['trent'] },
  prison: { name: 'A Prisão Subterrânea', text: 'Sete voltas de escada sob um velho templo, e algo acorrentado no fundo que andou ao seu lado o caminho todo.', art: 'thomas', foe: 'prison', team: 3, foes: ['prison'] },
  coliseum: { name: 'Torneio do Coliseu', text: 'Cinco arenas e uma regra: só as mãos.', art: 'shinkai', foe: 'colray', foes: ['colray'] },
  akademia: { name: 'Akademia', text: 'Uma escola numa colina, tomada por dentro. Os próprios alunos barram o caminho.', art: 'shinkai', foe: 'akademia', team: 3, foes: ['akademia'] },
  castle: { name: 'Castelo Maquiavel', text: 'Um príncipe com um exército nos salões, uma caveira na cripta e alguém que ele devia ter deixado partir.', art: 'shinkai', foe: 'castle', team: 3, foes: ['castle'] },
  eclipse: { name: 'A brecha do eclipse', text: 'Algo congelado na mina, um exército subindo a colina e um sol prestes a apagar.', art: 'shinkai', foe: 'eclipse', heroes: ['mikhail', 'thomas'], team: 3, foes: ['eclipse'] },
  wild: { name: 'Explorar', team: 3, foe: 'wild', foes: ['wild'] },
  hunts: { name: 'As Caçadas', text: 'Um mural de casos abertos num acampamento de caçadores. A ordem é livre; a tempestade fica por último.', art: 'shinkai', foe: 'hunts', team: 3, foes: ['hunts'] },
  frontier: { name: 'A Fronteira', text: 'Um juiz na montanha guarda a ponte, e um filho dourado espera no castelo ao vento.', art: 'shinkai', foe: 'rhadamanthus', team: 3, foes: ['rhadamanthus'] },
  appelkai: { name: 'Appel-Kai', text: 'Um desfile, um telhado e um único tiro.', art: 'shinkai', foe: 'procession', team: 3, foes: ['procession'] },
  cell: { name: 'A Besta da cela', text: 'Alguma coisa chora sob um alçapão. É pequena para o que parece, e a sala é menor.', art: 'thomas', foe: 'cell', team: 3, foes: ['cell'] },
  armory: { name: 'Equipamento', team: 3, foes: ['dummy'] },
  training: { name: 'Treino', text: 'Ninguém cai. Pratique no boneco.', foes: ['dummy'] },
};
/** the opponents a player can meet. any: every boss of the game, those of the fixed battles too. The dummy is for training only */
const rivals = any => Object.keys(BOSSES).filter(k => { const B = BOSSES[k]; return B.name && !B.still && !B.part && !B.secret && (any || !B.battle); });
/** the opponents nobody has heard of: a card with no face until the whole campaign is beaten */
const secrets = () => Object.keys(BOSSES).filter(k => BOSSES[k].secret);
const SEEN = 'vat-trickster';
/** main menu: screen or mode, name, what it is */
const MENU = [['story', 'História', 'Capítulo por capítulo, do prólogo ao fim'], ['duel', 'Duelo', 'Um herói contra qualquer chefe, em qualquer cenário'], ['training', 'Treino', 'Pratique no boneco'], ['gear', 'Equipamento', 'Todos os heróis, armas e habilidades'], ['controls', 'Controles'], ['options', 'Opções']];
/** the options stand round the rim of a clock face, its centre off the screen to the left; the hand points at the one in focus (--x, --y in vh) */
const dialled = list => list.map(([k, n, t], i) => { const a = -29 + i * 56 / (list.length - 1), r = a * Math.PI / 180; return `<button data-go="${k}" data-a="${a.toFixed(1)}" style="--x:${(-29 + 61 * Math.cos(r)).toFixed(2)};--y:${(60 + 61 * Math.sin(r)).toFixed(2)}"><span>${n}${t ? `<small>${t}</small>` : ''}</span></button>`; }).join('');
export class Front {
  constructor(g) {
    this.g = g; this.at = 'load'; this.last = {}; this.binds = new Controls(this); const ui = $('#ui');
    const hit = e => { if (!this.open) return null; const b = e.target.closest('button'); return b && !b.closest('#om') && b.closest(this.at === 'atlas' ? '#tips' /* the map hears its own buttons */ : '#tips,#' + this.at); };
    ui.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });   // the browser's own focus stays out of the way
    ui.addEventListener('click', e => { if (this.g.state === 'title' && this.at === 'title') { this.g.immerse(); this.g.audio.start(); this.g.audio.ui(1); return this.go('menu'); } const b = hit(e) && e.target.closest('button'); if (!b) return; if (!b.dataset.click && b.offsetParent) this.focus(b, b === this.f); /* not one that the click itself put away */ this.press(b); });
    ui.addEventListener('mousemove', e => { const b = hit(e) && e.target.closest('button'); if (b && b !== this.f && !b.dataset.click) this.focus(b, 0, 1); });
    $('#chapters').addEventListener('wheel', e => { const c = e.currentTarget; if (c.scrollWidth > c.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); c.scrollLeft += e.deltaY; } }, { passive: false });
  }
  /** the secret code on the title or main menu: the hidden opponent of the Duel, kept in memory only, so a reload hides him again */
  cheat() { this.cheated = true; this.g.audio.bell?.(); this.g.audio.ui(1); this.say('Código secreto! O Trickster está esperando no Duelo.'); }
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
  get mode() { const M = MODES[this.g.setup.mode]; return M.fixed && BOSSES[CAPITULOS[this.g.setup.chapter]?.foe]?.solo ? { ...M, team: 0 } : this.cast ? { ...M, team: Math.min(M.team, this.cast.length) } : M; }
  /** the heroes a chapter of the story, or a mode, allows (absent = any) */
  get cast() { const S = this.g.setup; return (S.mode === 'campaign' ? CAPITULOS[S.chapter] : MODES[S.mode])?.heroes || null; }
  /** which figures the 3D scene shows */
  shows(state) { const f = state !== 'title' && state !== 'load', one = state === 'select' && this.at === 'chars'; /* there, only whoever is being chosen */ return { hero: f && !(one && this.side), boss: f && !(state === 'select' && this.at === 'equip') && !(one && !this.side) }; }
  say(t) { const e = $('#say'); e.textContent = t; e.classList.toggle('on', !!t); clearTimeout(this.sayT); if (t) this.sayT = setTimeout(() => e.classList.remove('on'), 5000); }

  go(at) {
    const back = this.at; if (at !== 'atlas') this.shutAtlas(); this.at = at; this.say(''); this.g.hud.items = null; const S = $('#' + at);
    if (at === 'menu') $('#mm').innerHTML = dialled([...MENU.slice(0, 4), ...(cleared().includes('shadow') ? [['ending', 'O fim', 'Veja de novo o fim da história']] : []), ...MENU.slice(4)]);
    if (at === 'story') { if (back === 'chars') this.ato = CAPITULOS[this.g.setup.chapter]?.ato; this.drawStory(); const c = this.pending; if (c?.foe) this.g.foresee([c.foe]); } if (at === 'stage') this.drawStages(); if (at === 'atlas') this.openAtlas();
    if (at === 'options') this.g.hud.menu('#om', this.g.settings()); if (at === 'controls') this.binds.open(); if (at === 'equip') this.drawEquip();
    if (this.g.state === 'select') this.g.stage(); this.g.hud.screen(at); this.tips(); const to = at === 'menu' && S.querySelector(`[data-go="${back}"]`) || S.querySelector(this.last[at] || '#none') || at === 'story' && S.querySelector('#chapters .next') || S.querySelector('.pri') || S.querySelector('#chapters button, #stages button') || S.querySelector('button'); if (at !== 'atlas') this.focus(at === 'options' ? null : at === 'controls' ? this.f : to, 1);
  }
  /** button hints at the bottom of every screen */
  tips() { const L = LABELS[this.g.hud.dev], T = { menu: [['confirm', 'Selecionar'], ['back', 'Título']], story: [['confirm', 'Jogar'], ['tab', 'Próximo ato'], ['back', 'Voltar']], options: [['back', 'Voltar']], controls: this.g.hud.dev === 'touch' ? [['back', 'Voltar']] : [['confirm', 'Trocar'], ['clear', 'Limpar'], ['back', 'Voltar']], chars: [['confirm', 'Escolher'], ['tab', 'Dificuldade'], ['back', 'Voltar']], equip: [['confirm', 'Selecionar'], ...(this.roster().length > 1 ? [['tab', 'Próximo herói']] : []), ['back', 'Voltar']] }[this.at] || [['confirm', 'Selecionar'], ['back', 'Voltar']]; $('#tips').innerHTML = this.at === 'title' ? '' : T.map(([k, n]) => `<button data-click="${k}">${kbd(L[k], this.g.hud.dev)}${n}</button>`).join(''); $('#tips').classList.toggle('on', this.open); }
  device() { if (!this.open) return; this.tips(); if (this.at === 'controls') this.binds.device(); if (this.at === 'equip') this.drawEquip(); }

  // ---- focus: every visible button of the screen, reached by direction ----
  /** still: under the mouse, so the screen must not move beneath it */
  focus(b, quiet, still) { this.f?.classList.remove('f'); this.f = b; if (!b) return; b.classList.add('f'); b.dispatchEvent(new Event('focused', { bubbles: true })); if (!still) b.scrollIntoView?.({ block: 'nearest', inline: b.dataset.ch ? 'center' : 'nearest' }); if (!quiet) this.g.audio.ui(0); const d = b.dataset; if (d.go) { this.last.menu = `[data-go="${d.go}"]`; $('#menu').style.setProperty('--a', d.a + 'deg'); } if (d.ch) { this.last.story = `[data-ch="${d.ch}"]`; this.showChapter(+d.ch); } if (d.ato && !still) this.showAct(+d.ato); if (d.stage) { this.last.stage = `[data-stage="${d.stage}"]`; this.g.chooseStage(d.stage); } if (d.pick && !quiet) this.look(d.pick); }
  move(dir) {
    const L = [...$('#' + this.at).querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent); if (!L.length) return; if (!L.includes(this.f)) return this.focus(L[0]);
    const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(this.f), H = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1; let best, bd = 1e9;
    for (const b of L) { if (b === this.f) continue; const [u, v] = mid(b), a = (H ? u - x : v - y) * s, c = Math.abs(H ? v - y : u - x); if (a < 4 || (H && c > a * 1.6)) continue; const d = a + c * 2; if (d < bd) { bd = d; best = b; } }
    if (!best && this.at === 'menu' && !H) best = L[s > 0 ? 0 : L.length - 1];
    /* past the end of the trail, on into the next act */ if (H && this.at === 'story' && this.f.dataset.ch && (!best || !best.dataset.ch)) { const a = this.ato + s; if (ATOS[a]) { this.showAct(a); const T = $('#chapters').children; this.focus(T[s > 0 ? 0 : T.length - 1]); } return; }
    if (best) this.focus(best);
  }
  act(a) {
    const kb = this.g.input.device === 'kb'; if (this.at === 'controls' && this.binds.act(a)) return; if (this.at === 'title') { if (a === 'confirm' || (!kb && ['clear', 'heavy', 'pause'].includes(a))) { this.g.audio.ui(1); this.go('menu'); } return; }
    if (this.at === 'atlas') { if (!this.atlas?.act(a) && a === 'back' && this.at === 'atlas' /* the map may have left by itself */) this.back(); return; }
    if (a === 'back') return this.back(); if (a === 'tab') return this.cycle(); if (this.at === 'options') return this.g.hud.nav(a);
    if (['left', 'right', 'up', 'down'].includes(a)) this.move(a); else if (a === 'confirm') { if (this.f?.isConnected && this.f.offsetParent) this.f.click(); else this.move('down'); }
  }
  cycle() { const g = this.g; if (this.at === 'story') { this.showAct((this.ato + 1) % ATOS.length); g.audio.ui(0); this.focus($('#chapters .next') || $('#chapters button'), 1); } else if (this.at === 'chars') { const D = Object.keys(DIFF); g.setDiff(D[(D.indexOf(g.diffName) + 1) % D.length]); g.audio.ui(0); this.drawDiff(); } else if (this.at === 'equip' && this.roster().length > 1) { this.who = (this.who + 1) % this.roster().length; g.audio.ui(0); this.drawEquip(); } }
  back() {
    const g = this.g; g.audio.ui(2); if (this.at === 'atlas') return this.go('story'); if (this.at === 'equip' && inward()) return; if (this.over) return this.giveBack(); if (this.at === 'equip' && g.setup.mode === 'armory') return g.toMenu(); if (this.at === 'equip' && this.mode.pickStage) return this.go('stage'); if (this.at === 'stage') { this.side = 1; this.drawChars(); return; } if (this.at === 'menu') this.go('title'); else if (this.at === 'equip') { this.side = this.mode.foes === 'all' || this.mode.fixed || this.fixed ? 0 : 1; this.drawChars(); g.choose(g.setup.team[0], 1); }
    else if (this.at === 'chars') { if (this.side) { this.side = 0; this.drawChars(); } else g.toMenu(g.setup.mode === 'campaign' ? 'story' : 'menu'); } else this.go('menu');
  }
  press(b) {
    const g = this.g, d = b.dataset, S = g.setup; if (d.click) return this.act(d.click); g.audio.ui(1); if (this.at === 'controls') return this.binds.press(d);
    if (d.go === 'ending') { g.audio.music(-1); new Epilogue(g, { menu: true }); } else if (d.go === 'wild') { g.immerse(); setOut(g); } else if (d.go === 'gear') this.armory(); else if (d.go) { if (MODES[d.go]) g.toSelect(d.go); else this.go(d.go); } else if (d.stage) { this.g.chooseStage(d.stage); this.who = 0; this.go('equip'); } else if (d.ch) this.play(CAPITULOS[+d.ch].id); else if (d.ato) this.showAct(+d.ato); else if (d.pick) this.pick(d.pick); else if (d.locked) this.say('Vença todos os capítulos da História para descobrir quem se esconde aqui'); else if (d.diff) { g.setDiff(d.diff); this.drawDiff(); } else if (d.next) this.next(); else if (d.who) { this.who = +d.who; this.drawEquip(); } else if (d.fight) { for (const k of ['team', 'foes']) if (!S[k].length) return; g.immerse(); this.fight(); }
  }
  /** straight to a chapter: from the story screen, the map or the end of the one before */
  play(id) {
    const i = CAPITULOS.findIndex(c => c.id === id), c = CAPITULOS[i], g = this.g; if (!c) return; if (!playable(c)) return this.say(`${c.nome}: em produção`);
    this.told = null; g.setup.chapter = i; if (!c.abre) return g.toSelect('campaign'); g.immerse(); tell(g, scene(c.id, 'antes'), picture(c)).then(() => setOut(g));
  }
  /** the words before a chapter are said once: not again on the way back from the equipment */
  async fight() {
    const g = this.g, c = g.setup.mode === 'campaign' && CAPITULOS[g.setup.chapter]; if (c && this.told !== c.id) { this.told = c.id; await tell(g, scene(c.id, 'antes'), picture(c)); if (g.state !== 'select') return; } g.begin();
  }

  // ---- the world map ----
  openAtlas() {
    const el = $('#atlas'), load = ATLAS['./atlas.js'], missing = () => { el.innerHTML = '<p class="soon">O mapa-múndi ainda não está disponível.</p>'; };
    if (!load) return missing(); if (this.atlas) return this.atlas.open(); load().then(m => { if (this.at !== 'atlas') return; this.atlas = new m.Atlas(this, el); this.atlas.open(); }).catch(e => { console.error(e); missing(); });
  }
  shutAtlas() { if (this.at === 'atlas') this.atlas?.close(); }

  // ---- characters: first our side, then theirs ----
  chars() { this.shutAtlas(); const S = this.g.setup, M = this.mode; this.say(''); this.side = 0; this.who = 0; S.stage = ''; if (M.team) S.team = []; const F = this.fixed; if (M.foes) S.foes = F ? [...F] : M.foes === 'all' ? rivals() : []; if (M.fixed) S.foes = [CAPITULOS[S.chapter].foe]; const R = [...rivals(M.anyBoss), ...(M.secret && this.revealed ? secrets() : [])], here = BOSSES[this.g.bossId].fig || this.g.bossId, boss = M.fixed ? rivalOf(CAPITULOS[S.chapter]) : F || M.foes === 'all' ? S.foes[0] : R.includes(here) ? here : R[0]; this.view = { hero: this.cast && !this.cast.includes(this.g.heroId) ? this.cast[0] : this.g.heroId, boss }; this.drawChars(); }
  get picks() { return this.g.setup[this.side ? 'foes' : 'team']; }
  get max() { return (this.side ? this.mode.foes : this.mode.team) || 1; }
  look(id) { if (this.side) { if (id === this.view.boss) return; this.view.boss = id; this.g.chooseBoss(id); } else { if (id === this.view.hero) return; this.view.hero = id; this.g.choose(id, 1); } this.drawSides(); }
  pick(id) {
    this.look(id); const S = this.g.setup, k = this.side ? 'foes' : 'team'; if (this.max === 1) { S[k] = [id]; return this.next(); }
    const L = S[k]; if (L.includes(id)) L.splice(L.indexOf(id), 1); else if (L.length < this.max) L.push(id); this.drawPicks(); if (L.length === this.max || L.length === $('#cards').children.length) this.focus($('#next'), 1);
  }
  next() { if (!this.picks.length) return; if (!this.side && this.mode.foes !== 'all' && !this.mode.fixed && !this.fixed) { this.side = 1; this.drawChars(); } else { this.who = 0; this.go(this.mode.pickStage ? 'stage' : 'equip'); } }
  drawChars() {
    const T = this.side ? BOSSES : HEROES, many = this.max > 1; this.at = 'chars'; $('#ch').textContent = this.side ? many ? 'Escolha os adversários' : 'Escolha o adversário' : many ? 'Escolha a equipe' : 'Escolha o lutador'; const C = CAPITULOS[this.g.setup.chapter]; $('#cs').textContent = `${this.mode.fixed ? `Capítulo ${C.cod}: ${C.nome}` : this.mode.name}${many ? `, até ${this.max}. O primeiro escolhido luta primeiro.` : ''}`;
    const hidden = this.side && this.mode.secret ? secrets() : [], known = hidden.length && this.revealed, locked = known ? 0 : hidden.length;
    const ids = this.side ? [...rivals(this.mode.anyBoss), ...(known ? hidden : [])] : Object.keys(T).filter(k => T[k].name && (!this.cast || this.cast.includes(k))), twice = k => ids.some(o => o !== k && T[o].name === T[k].name); /* two of a name: say which */
    $('#cards').classList.toggle('many', ids.length + locked > 6); $('#cards').innerHTML = ids.map(k => `<button class="card" data-pick="${k}" style="--c:${this.side ? BOSSES[k].vs : PAL[k].b}"><img src="${face(k)}" alt=""><b>${T[k].name}${twice(k) ? `<small>${T[k].title}</small>` : ''}</b><u></u></button>`).join('') + '<button class="card secret" data-locked="1" style="--c:#2a2030" aria-label="Adversário oculto"><i>?</i><b>???</b><u></u></button>'.repeat(locked); $('#next').hidden = !many; $('#chars').dataset.side = this.side; this.g.stage(); this.drawDiff(); this.drawSides(); this.drawPicks(); this.g.hud.screen('chars'); this.tips(); this.focus($(`#cards [data-pick="${this.side ? this.view.boss : this.view.hero}"]`), 1);
    if (known && beaten()) { try { if (!localStorage.getItem(SEEN)) { localStorage.setItem(SEEN, '1'); this.say('Um novo adversário se revela: o Trickster!'); } } catch { } }
  }
  drawDiff() { const D = Object.keys(DIFF), at = D.indexOf(this.g.diffName); $('#diff').dataset.at = at; $('#diff').innerHTML = D.map((k, i) => `<button data-diff="${k}" class="${i === at ? 's' : ''}${i <= at ? ' lit' : ''}" aria-pressed="${i === at}"><i></i>${DIFF[k].name}</button>`).join(''); $('#dd').textContent = DIFF[this.g.diffName].desc; if (this.f && !this.f.isConnected) this.focus($('#diff .s'), 1); }
  drawSides() {
    const H = HEROES[this.view.hero], B = BOSSES[this.view.boss], R = document.documentElement.style; R.setProperty('--me', PAL[this.view.hero].a); R.setProperty('--foe', this.view.boss === 'cronos' ? '#ff4f86' : PAL[this.view.boss].a);
    $('#pl').innerHTML = `<h2>${H.name}</h2><p>${ITEMS[loadout(this.view.hero)?.weapon]?.name || H.weapon}, ${({ Lightning: 'raio', Corrosion: 'corrosão', Wind: 'vento' })[H.element] || H.element.toLowerCase()}</p><div class="st">${Object.entries(ATTRS).map(([k, n]) => `<div>${n}<i style="--v:${H.points[k] * 20}%"></i></div>`).join('')}</div>${weaponCard(this.view.hero, loadout(this.view.hero)?.weapon)}`;
    $('#pr').innerHTML = `<h2>${this.mode.fixed && CAPITULOS[this.g.setup.chapter].from?.hunt ? BOSSES[this.view.boss].name : B.name}</h2><p>${B.title}</p><p class="pc">${ARENAS[B.arena]?.[1] || ''}</p>`;
  }
  drawPicks() {
    const S = this.g.setup, M = this.mode, row = (el, ids, n, T) => { el.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<span class="${ids[i] ? 'on' : ''}">${ids[i] ? `<img src="${face(ids[i])}" alt="${T[ids[i]].name}">` : i + 1}</span>`).join('') : ''; };
    row($('#tl'), S.team, M.team || 1, HEROES); row($('#tr'), S.foes, this.fixed || M.foes === 'all' ? S.foes.length : M.foes || 1, BOSSES); const L = this.picks; document.querySelectorAll('#cards .card').forEach(c => { const i = this.max > 1 ? L.indexOf(c.dataset.pick) : -1; c.classList.toggle('in', i >= 0); c.lastChild.textContent = i >= 0 ? i + 1 : ''; }); $('#next').disabled = !L.length;
  }

  // ---- story: the acts along the top, the chapters of one of them along the bottom ----
  /** the first playable chapter not won yet */
  get pending() { const won = cleared(); return CAPITULOS.find(c => c.foe && !won.includes(c.id)); }
  drawStory() {
    const won = cleared(), all = CAPITULOS.filter(c => c.foe), done = all.filter(c => won.includes(c.id)).length; this.ato ??= (this.pending || CAPITULOS.find(c => c.foe)).ato;
    $('#story h1').innerHTML = `História<span class="prog"><i style="--v:${done / all.length}"></i>${done} de ${all.length} vencidos</span>`;
    $('#acts').innerHTML = ATOS.map(a => { const L = CAPITULOS.filter(c => c.ato === a.id && c.foe); return `<button data-ato="${a.id}" class="${L.length && L.every(c => won.includes(c.id)) ? 'won' : ''}" title="${a.nome}">${a.id ? `Ato ${a.id}` : a.nome}</button>`; }).join(''); this.showAct(this.ato, true);
  }
  showAct(n, redraw) {
    if (n === this.ato && !redraw) return; this.ato = n; const won = cleared(), next = this.pending; if (!redraw) delete this.last.story;
    for (const b of $('#acts').children) b.classList.toggle('s', +b.dataset.ato === n); $('#an').textContent = ATOS[n].nome;
    $('#chapters').innerHTML = CAPITULOS.map((c, i) => { if (c.ato !== n) return ''; const on = playable(c), w = won.includes(c.id), state = !on ? 'Em produção' : c.abre ? 'Terreno aberto' : w ? 'Vencido' : 'Disponível', img = picture(c); return `<button data-ch="${i}" class="${c.art ? 'page' : img ? '' : 'blank'}${on ? '' : ' soon'}${c === next ? ' next' : ''}${w ? ' won' : ''}" style="--d:${c.foe ? BOSSES[rivalOf(c)].vs : c.abre ? '#1d3a26' : '#2a2030'}"><i>${img ? `<img src="${img}" alt="" loading="lazy"${c.pos ? ` style="object-position:${c.pos}"` : ''}>` : ''}<u>${c.cod}</u></i><em>${state}</em><b><s>Capítulo ${c.cod}</s>${c.nome}</b><span>${c.texto}</span></button>`; }).join(''); $('#chapters').scrollLeft = 0;
    this.showChapter(+($('#chapters .next') || $('#chapters button')).dataset.ch);
  }
  /** the large page of the chapter in focus (the one the trail stands on) */
  showChapter(i) { const b = $(`#chapters [data-ch="${i}"]`), S = $('#show'); if (!b) return; S.style.setProperty('--d', b.style.getPropertyValue('--d')); S.className = b.className.replace(/\bf\b/, ''); S.innerHTML = b.innerHTML; S.querySelector('img')?.removeAttribute('loading'); }

  // ---- stage of a duel ----
  drawStages() {
    const own = BOSSES[this.g.bossId].arena; this.g.setup.stage ||= '';
    /* a stage is shown by whoever holds it */
    const holder = a => { const L = rivals(true).filter(k => BOSSES[k].arena === a); return L.find(k => !BOSSES[k].battle) || L[0]; };
    const list = [['own', 'O cenário do adversário', ARENAS[own]?.[1], this.g.bossId], ...Object.entries(ARENAS).filter(([k, a]) => k !== own && !a[2] && (this.revealed || !secrets().some(s => BOSSES[s].arena === k))).map(([k, a]) => [k, a[1], '', holder(k)])];
    $('#stages').innerHTML = list.map(([k, n, t, who]) => `<button data-stage="${k}" style="--c:${BOSSES[who]?.vs || '#3a2233'}">${who ? `<img src="${face(BOSSES[who].fig || who)}" alt="" loading="lazy" onerror="this.remove()">` : ''}${mark('wild')}<b>${n}${t ? `<small>${t}</small>` : ''}</b></button>`).join('');
  }

  // ---- equipment ----
  drawEquip() {
    const g = this.g, o = this.over ? this.lent : {}, T = this.roster(), id = T[this.who] || T[0]; $('#en').textContent = HEROES[id].name; $('#el').textContent = HEROES[id].line; $('#who').innerHTML = T.length > 1 ? T.map((k, i) => `<button data-who="${i}" class="${k === id ? 's' : ''}">${HEROES[k].name}</button>`).join('') : ''; document.documentElement.style.setProperty('--me', PAL[id].a); if (!this.over) this.view.hero = id;
    $('#go').hidden = this.over || g.setup.mode === 'armory'; panel(id, $('#gear'), g, o); if (this.f && !this.f.isConnected || !this.f) this.focus($('#who .s') || $('#gear button'), 1); g.choose(id, 1);
  }
}
