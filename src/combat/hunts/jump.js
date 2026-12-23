// A way straight into one stage of The Hunts, for testing: play.html?hunt=hudson&hero=thomas (hunt: camp, or a key of ROUTES; team=thomas,mikhail; keep=1 leaves the saved mural as it is).
import { ROUTES } from './index.js'; import { HEROES } from '../tuning.js'; import { close, wipe } from './save.js'; import { FIVE } from './camp.js';
export async function jump(g, id, team, keep) {
  const T = team.filter(k => HEROES[k]); g.toSelect('hunts'); await g.choose(T[0] || 'shinkai'); g.setup.team = T.length ? T : ['shinkai']; g.setup.foes = ['hunts']; if (!keep) { wipe(); if (id === 'storm') for (const k of FIVE) close(k, k === 'mine'); }
  const R = ROUTES[id]; await g.begin(); if (R) { await g.prepare(0, R); g.shift({ ...R, walked: 1, retry: 'Try again from this case' }); }
}
/** the private test page: it sets window.HUNT_MENU to the list of stages it offers, and this lays their buttons over the title */
export function menu(g, list) {
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:50;display:flex;flex-wrap:wrap;gap:6px;max-width:min(96vw,760px);font:600 14px sans-serif';
  const hero = document.createElement('select'); hero.innerHTML = '<option value="shinkai">Shinkai</option><option value="thomas">Thomas</option><option value="mikhail">Mikhail</option><option value="shinkai,thomas,mikhail">All three</option>'; box.append(hero);
  for (const [id, name] of list) { const b = document.createElement('button'); b.textContent = name; b.style.cssText = 'padding:8px 12px;border:2px solid #000;background:#f3e9da;cursor:pointer'; b.onclick = async () => { b.blur(); g.audio.start(); if (g.state !== 'title' && g.state !== 'select') g.toMenu(); await jump(g, id, hero.value.split(',')); }; box.append(b); }
  for (const e of [box]) e.addEventListener('mousedown', x => x.stopPropagation()); document.body.append(box);
}
