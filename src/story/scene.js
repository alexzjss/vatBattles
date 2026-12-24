// The player of the short scenes before and after a chapter. The words are in scenes.js: { id: { antes: [{ quem, texto }], depois: [...] } }.
// quem: a fighter id (name and face come from it) or a loose name, without a portrait. Without it, narration.
// Confirm, a click or a tap goes on; holding any of them, the button or back skips it all.
import { HEROES } from '../combat/tuning.js'; import { BOSSES } from '../combat/bosses.js'; import { art } from '../characters/roster.js'; import './scene.css';
const FILE = import.meta.glob('./scenes.js', { eager: true }), SHEETS = import.meta.glob('../../fighters/*/fighter.json', { eager: true, import: 'default' });
export const CENAS = FILE['./scenes.js']?.CENAS || {};
/** how long a button is held to skip, in ms */
const HOLD = 900;
const who = q => { if (!q) return {}; const sheet = SHEETS[`../../fighters/${q}/fighter.json`]; return { name: HEROES[q]?.name || BOSSES[q]?.name || sheet?.name || q, img: sheet ? `fighters/${q}/splash.webp` : BOSSES[q] ? art(q) : '' }; };
export const scene = (id, when) => CENAS[id]?.[when]?.length ? CENAS[id][when] : null;
/** shows the lines over everything; resolves once they are through or skipped. While it runs, g.telling takes the menu actions. bg: picture of the chapter */
export function tell(g, lines, bg) {
  if (!lines || g.headless && !new URLSearchParams(location.search).has('cenas') /* the tools never wait on words */) return Promise.resolve();
  return new Promise(done => {
    const el = document.createElement('section'); el.id = 'scene'; el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<img class="bg" alt=""><img class="who" alt=""><div class="box"><b></b><p></p><footer><button data-s="skip">Pular<i></i></button><button data-s="next">Continuar</button></footer></div>';
    document.querySelector('#ui').appendChild(el); const [back, face, box] = el.children, name = box.children[0], text = box.children[1], bar = el.querySelector('i');
    back.onerror = face.onerror = e => { e.target.hidden = true; }; if (bg) back.src = bg; else back.hidden = true;
    let i = -1, since = 0, finger = false, raf = 0;
    const end = () => { cancelAnimationFrame(raf); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.remove(); g.telling = null; g.input.flush(); done(); };
    const next = () => { if (++i >= lines.length) return end(); const L = lines[i], W = who(L.quem); el.classList.toggle('told', !L.quem); name.textContent = W.name || ''; text.textContent = L.texto; face.hidden = !W.img; if (W.img && face.getAttribute('src') !== W.img) face.src = W.img; };
    const up = () => { finger = false; };
    /* the press that goes on, kept down, skips: keys, pad button A or a finger */
    const held = () => finger || g.input.keys.has('Enter') || g.input.keys.has('Space') || !!g.input.prev[0];
    const watch = t => { raf = requestAnimationFrame(watch); if (!held()) since = 0; else since ||= t; const k = since ? Math.min(1, (t - since) / HOLD) : 0; bar.style.transform = `scaleX(${k})`; if (k >= 1) end(); };
    el.addEventListener('pointerdown', e => { if (!e.target.closest('button')) finger = true; }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', e => { g.audio.ui(1); if (e.target.closest('[data-s="skip"]')) end(); else next(); });
    g.telling = { act: a => { if (a === 'back' || a === 'pause') { g.audio.ui(2); end(); } else if (a === 'confirm') { g.audio.ui(0); next(); } } };
    g.input.flush(); next(); raf = requestAnimationFrame(watch);
  });
}
