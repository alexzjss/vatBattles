// The player of the short scenes before and after a chapter. The words are in scenes.js: { id: { antes: [{ quem, texto, com, onde }], depois: [...] } }.
// quem: a fighter id (name and figure come from it) or a loose name, with nobody to show. Without it, narration.
// com: who is on stage from this line on, 'left side | right side' (ids); it holds until another line changes it. onde: another arena than the mission's.
// The picture is played in 3D (stage.js). Confirm, a click or a tap goes on; holding any of them, the button or back skips it all.
import { HEROES } from '../combat/tuning.js'; import { BOSSES } from '../combat/bosses.js'; import { art } from '../characters/roster.js';
import { Stage, hasBody } from './stage.js'; import { stroke, tintOf } from './voice.js'; import './scene.css';
const FILE = import.meta.glob('./scenes.js', { eager: true }), SHEETS = import.meta.glob('../../fighters/*/fighter.json', { eager: true, import: 'default' });
export const CENAS = FILE['./scenes.js']?.CENAS || {};
/** how long a button is held to skip, in ms */
const HOLD = 900;
const nameOf = q => HEROES[q]?.name || BOSSES[q]?.name || SHEETS[`../../fighters/${q}/fighter.json`]?.name || q;
export const scene = (id, when) => CENAS[id]?.[when]?.length ? CENAS[id][when] : null;
const rival = c => c.from?.boss || (c.from?.hunt ? { hudson: 'wendigo', mine: 'thunder', swamp: 'frogman', piasa: 'piasa', snow: 'primordial', storm: 'raven' }[c.from.hunt] : c.foe);
/** where a chapter's scenes are played */
export const arenaOf = c => c.abre ? 'wild' : BOSSES[rival(c)]?.arena || 'courtyard';
/** every line with who is on stage when it is said */
export function direct(c, lines) {
  let left = c.heroes || ['shinkai', 'thomas', 'mikhail'], right = [], where = arenaOf(c);
  return lines.map(L => {
    if (L.com !== undefined) { const [a, b = ''] = L.com.split('|'); left = a.split(' ').filter(Boolean); right = b.split(' ').filter(Boolean); }
    if (L.onde) where = L.onde;
    let l = left, r = right; if (L.quem && hasBody(L.quem) && !l.includes(L.quem) && !r.includes(L.quem)) { if (HEROES[L.quem]) l = [...l, L.quem]; else r = [L.quem, ...r]; }
    return { ...L, left: l, right: r, where };
  });
}
const wipe = cv => cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
/** shows the lines over everything; resolves once they are through or skipped. While it runs, g.telling takes the menu actions. c: the chapter */
export function tell(g, raw, c) {
  if (!raw || g.headless && !new URLSearchParams(location.search).has('cenas') /* the tools never wait on words */) return Promise.resolve();
  return new Promise(done => {
    const lines = direct(c, raw), el = document.createElement('section'); el.id = 'scene'; el.className = 'load'; el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<img class="bg" alt=""><div class="dip"></div><div class="talk"><canvas class="wash"></canvas><div class="col"><b></b><canvas class="rule"></canvas><p></p></div></div><footer><button data-s="skip">Pular<i></i></button><button data-s="next">Continuar<s></s></button></footer>';
    const ui = document.querySelector('#ui'); ui.appendChild(el); ui.classList.add('telling');
    const $ = s => el.querySelector(s), back = $('.bg'), name = $('b'), text = $('p'), rule = $('.rule'), wash = $('.wash'), dip = $('.dip'), bar = $('button i');
    back.onerror = () => { back.hidden = true; }; const bg = c.art || c.foe && art(rival(c)); if (bg) back.src = bg; else back.hidden = true;
    let i = -1, since = 0, finger = false, raf = 0, over = false, busy = true; const stage = new Stage(g), was = g.telling;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', paint); stage.close(); el.remove(); ui.classList.remove('telling'); g.telling = was; g.input.flush(); done(); };
    let L = null;
    const paint = () => {
      wipe(wash); for (const [y, w, a, s] of [[.62, 1.0, .55, 3], [.8, .7, .6, 9], [.42, .5, .35, 14]]) stroke(wash, '#0b070d', wash.clientHeight * w, y, s, a);
      wipe(rule); if (L?.quem) stroke(rule, tintOf(L.quem), 7, .5, i * 7 + 2, .95);
    };
    const show = () => {
      el.classList.toggle('told', !L.quem); name.textContent = L.quem ? nameOf(L.quem) : ''; text.textContent = L.texto;
      if (stage.cast(L.left, L.right)) { dip.classList.remove('on'); void dip.offsetWidth; dip.classList.add('on'); }
      stage.speak(L.quem); paint(); const col = $('.col'); col.classList.remove('in'); void col.offsetWidth; col.classList.add('in');
    };
    const next = async () => {
      if (busy || over) return; if (++i >= lines.length) return end(); L = lines[i];
      if (stage.name !== L.where) { busy = true; try { await stage.set(L.where); } catch (e) { console.error(e); } busy = false; if (over) return; }
      show();
    };
    const up = () => { finger = false; };
    /* the press that goes on, kept down, skips: keys, pad button A or a finger */
    const held = () => finger || g.input.keys.has('Enter') || g.input.keys.has('Space') || !!g.input.prev[0];
    const watch = t => { raf = requestAnimationFrame(watch); if (!held()) since = 0; else since ||= t; const k = since ? Math.min(1, (t - since) / HOLD) : 0; bar.style.transform = `scaleX(${k})`; if (k >= 1) end(); };
    el.addEventListener('pointerdown', e => { if (!e.target.closest('button')) finger = true; }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', paint);
    el.addEventListener('click', e => { g.audio.ui(1); if (e.target.closest('[data-s="skip"]')) end(); else next(); });
    g.telling = { stage, act: a => { if (a === 'back' || a === 'pause') { g.audio.ui(2); end(); } else if (a === 'confirm') { g.audio.ui(0); next(); } } };
    g.input.flush(); raf = requestAnimationFrame(watch);
    /* the figures and the ground are fetched behind a sheet of ink; should they fail, the lines are still read over the chapter's picture */
    stage.prepare(lines[0].where, [...new Set(lines.flatMap(l => [...l.left, ...l.right]))]).then(() => { if (over) return stage.close(); stage.ready = true; el.classList.add('live'); }).catch(e => console.error(e)).finally(() => { if (over) return; busy = false; el.classList.remove('load'); next(); });
  });
}
