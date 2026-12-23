// A way straight into one stage of The Hunts, for testing: play.html?hunt=hudson&hero=thomas (hunt: camp, or a key of ROUTES; team=thomas,mikhail; reset=1 wipes the saved mural; hunt=storm closes the other five).
import { ROUTES } from './index.js'; import { HEROES } from '../tuning.js'; import { close, wipe } from './save.js'; import { FIVE } from './camp.js';
export async function jump(g, id, team, keep) {
  const T = team.filter(k => HEROES[k]); g.toSelect('hunts'); await g.choose(T[0] || 'shinkai'); g.setup.team = T.length ? T : ['shinkai']; g.setup.foes = ['hunts']; if (!keep) { wipe(); if (id === 'storm') for (const k of FIVE) close(k, k === 'mine'); }
  const R = ROUTES[id]; await g.begin(); if (R) { await g.prepare(0, R); g.shift({ ...R, walked: 1, retry: 'Try again from this case' }); }
}
