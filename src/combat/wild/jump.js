// Into the open world: from the main menu (setOut), or straight to one place of it for testing: play.html?wild=farm&hero=thomas (wild: 1, a camp of SPOTS.camps, sata or mamonwild; reset=1 begins again).
import { load, wipe, save, TEAM } from './save.js'; import { nextChapter } from '../../campaign.js';
/** who is on the road: the chapter that comes next says it, when it is told of only some of them (chapters.js, heroes). Only for a journey begun as one (F.road, set by the opening) */
export const absent = S => { const h = S.flags.road || !S.begun ? nextChapter()?.heroes : null; return h && !(S.flags.caged && !S.flags.free) && !(S.flags.thrown && !S.flags.met) ? TEAM.filter(k => !h.includes(k)) : []; };
export async function setOut(g, hero) { const S = load(), out = absent(S), lead = [hero, S.lead, 'shinkai', ...TEAM].find(k => k && !out.includes(k)); g.toSelect('wild'); await g.choose(lead); S.lead = lead; g.setup.team = [lead, ...TEAM.filter(k => k !== lead)]; g.setup.foes = ['wild']; await g.begin(); }
export async function jump(g, id, hero, reset) {
  if (reset) wipe(); const S = load(); if (id !== '1') { S.begun = 1; if (!S.camps.includes(id) && !['sata', 'mamonwild', 'infinity'].includes(id)) S.camps.push(id); if (S.camps.includes(id)) S.camp = id; save(); } await setOut(g, hero); if (['sata', 'mamonwild'].includes(id)) { g.task.step(1 / 60); g.task.fight(id); } if (id === 'infinity') { g.task.step(1 / 60); g.task.endless(); }
}
