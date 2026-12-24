// What makes one weapon different from another: the five numbers the menus show, and the one trait each weapon carries.
// The numbers are not written here: they are read off the same data the fight uses (MOVES in tuning.js, tune in gear.js), so a bar can't lie.
// The trait numbers are here, one entry per weapon. They count only for blows of the weapon or the body: never for skills, ultimates, shots or a partner.
import { HEROES, MOVES, TUNE } from './tuning.js';
export const TRAITS = {
  katana: { name: 'Iaijutsu', text: 'The first blow within 3 s of a perfect parry or a perfect dodge hits 40% harder.', window: 3, dmg: 1.4 },
  drill: { name: 'Grinding', text: 'Each blow of an unbroken string adds 6% guard damage, up to 48%.', step: .06, max: .48 },
  hatchet: { name: 'Cull', text: 'Hits 30% harder on a foe under 30% health.', below: .3, dmg: 1.3 },
  rapier: { name: 'Point', text: 'A blow landed with the last third of the reach hits 25% harder.', from: .66, dmg: 1.25 },
  karate: { name: 'Flow', text: 'Blows give back 40% more aura.', aura: 1.4 },
  brawl: { name: 'No Rules', text: 'Hits 35% harder while his guard is broken.', dmg: 1.35 },
  sambo: { name: 'Thrower', text: 'Throws hit 35% harder.' },   // the number is MOVES.sambo.toss
  rubra: { name: 'Ruby Edge', text: 'Each level of a charged blow adds 12% on top of the charge.', step: .12 },
  maul: { name: 'Earthbreaker', text: 'A charged blow held to any level does double guard damage.', post: 2 },
  cacadora: { name: 'Rust Bite', text: 'A heavy blow leaves a wound that does 30 damage over 3 s.', dmg: 30, ticks: 6, time: 3 },
  saqueadora: { name: 'Plunder', text: 'A heavy blow that lands returns 8 extra aura.', aura: 8 },
  retalhadora: { name: 'Tailwind', text: 'Hits 25% harder within 1.5 s of a dodge.', window: 1.5, dmg: 1.25 },
  starcutter: { name: 'Overdrive', text: 'Hits 20% harder while aura is at 80 or more.', from: 80, dmg: 1.2 },
  osso: { name: 'Marrow', text: 'Every blow that lands heals 0.8% of health.', heal: .008 },
  geada: { name: 'Frostbite', text: 'A heavy blow chills him for 3 s: he waits longer between attacks.', time: 3 },
  chifre: { name: 'Gore', text: 'Does 50% more guard damage to a foe in the middle of an attack.', post: 1.5 },
  noite: { name: 'Last Night', text: 'Hits 25% harder while your health is under half.', below: .5, dmg: 1.25 },
};
/** the trait at work on one blow, before the damage is dealt: what it multiplies */
export function traitBlow(P, B, { d, range, heavy }) {
  const k = P.H.trait, T = TRAITS[k]; let dmg = 1, post = 1;
  if (k === 'katana' && P.time - P.openedAt <= T.window) { dmg = T.dmg; P.openedAt = -99; }
  else if (k === 'drill') post += Math.min(T.max, P.g.combo.n * T.step);
  else if (k === 'hatchet' && B.hp < B.maxHp * T.below || k === 'noite' && P.hp < P.maxHp * T.below) dmg = T.dmg;
  else if (k === 'rapier' && d > range * T.from) dmg = T.dmg;
  else if (k === 'brawl' && B.st === 'broken') dmg = T.dmg;
  else if (k === 'rubra' && P.st === 'heavy') dmg += T.step * P.lvl;
  else if (k === 'maul' && P.st === 'heavy' && P.lvl > 0) post = T.post;
  else if (k === 'retalhadora' && P.time - P.dodgedAt <= T.window) dmg = T.dmg;
  else if (k === 'starcutter' && P.energy >= T.from) dmg = T.dmg;
  else if (k === 'chifre' && B.st === 'attack') post = T.post;
  return { dmg, post };
}
/** and what follows a blow that landed */
export function traitLanded(P, B, { heavy }) {
  const k = P.H.trait, T = TRAITS[k];
  if (k === 'karate') P.gain((heavy ? TUNE.aura.heavy : TUNE.aura.light) * (T.aura - 1));
  else if (k === 'osso') P.hp = Math.min(P.maxHp, P.hp + P.maxHp * T.heal);
  else if (!heavy) return;
  else if (k === 'saqueadora') P.gain(T.aura);
  else if (k === 'geada') B.chill?.(T.time);
  else if (k === 'cacadora') {
    if (B.bleeding) return; B.bleeding = true; let t = 0, n = 0; const g = P.g;
    g.addHaz({ friendly: 1, step: dt => { t += dt; if (t < (n + 1) * T.time / T.ticks) return true; n++; if (g.boss === B && B.hittable && !g.over) { B.damage(T.dmg / T.ticks, 0, { quiet: 1 }); g.fx.sparks(B.hitPoint(P.pos), '#c0402a', 5, 4); } return n < T.ticks || (B.bleeding = false); }, end() { B.bleeding = false; } });
  }
}
// ---- the numbers on the menu ----
/** name shown, and the values that fill the bar from empty to full */
export const STATS = { damage: ['Damage', 12, 38], speed: ['Speed', 2, 4.5], reach: ['Reach', 2.2, 4.3], guard: ['Guard break', .6, 1.65], charged: ['Charged', 35, 115] };
const sum = a => a.reduce((n, v) => n + v, 0);
/** weapon W (an entry of ITEMS) in the hands of hero id, as bars from 0 to 100. forge: levels added at the open world's forge (8% each, progress.js) */
export function weaponStats(id, W, forge = 0) {
  const F = { ...MOVES[W.moves], ...HEROES[id]?.tune, ...W.tune }, hard = 1 + .08 * forge;
  const raw = { damage: sum(F.light) / F.light.length * hard, speed: F.light.length / sum(F.cancel) * F.rate, reach: F.range, guard: F.post || 1, charged: F.heavy[0] * hard };
  return Object.fromEntries(Object.entries(STATS).map(([k, [, lo, hi]]) => [k, Math.round(Math.max(5, Math.min(100, 100 * (raw[k] - lo) / (hi - lo))))]));
}
