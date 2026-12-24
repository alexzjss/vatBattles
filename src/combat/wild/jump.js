// Into the open world: from the main menu (setOut), or straight to one place of it for testing: play.html?wild=farm&hero=thomas (wild: 1, a camp of SPOTS.camps, sata or mamonwild; reset=1 begins again).
import { load, wipe, save, TEAM } from './save.js';
export async function setOut(g, hero) { const S = load(), lead = hero || S.lead || 'shinkai'; g.toSelect('wild'); await g.choose(lead); S.lead = lead; g.setup.team = [lead, ...TEAM.filter(k => k !== lead)]; g.setup.foes = ['wild']; await g.begin(); }
export async function jump(g, id, hero, reset) {
  if (reset) wipe(); const S = load(); if (id !== '1') { S.begun = 1; if (!S.camps.includes(id) && !['sata', 'mamonwild', 'infinity'].includes(id)) S.camps.push(id); if (S.camps.includes(id)) S.camp = id; save(); } await setOut(g, hero); if (['sata', 'mamonwild'].includes(id)) { g.task.step(1 / 60); g.task.fight(id); } if (id === 'infinity') { g.task.step(1 / 60); g.task.endless(); }
}
