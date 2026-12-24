// What makes one weapon different from another: the five numbers the menus show, and the one trait each weapon carries.
// The numbers are not written here: they are read off the same data the fight uses (MOVES in tuning.js, tune in gear.js), so a bar can't lie.
// The trait numbers are here, one entry per weapon. They count only for blows of the weapon or the body: never for skills, ultimates, shots or a partner.
import { HEROES, MOVES, TUNE } from './tuning.js';
export const TRAITS = {
  katana: { name: 'Iaijutsu', text: 'O primeiro golpe até 3 s depois de uma aparada ou esquiva perfeita bate 40% mais forte.', window: 3, dmg: 1.4 },
  drill: { name: 'Trituração', text: 'Cada golpe de uma sequência sem pausa soma 6% de quebra de guarda, até 48%.', step: .06, max: .48 },
  hatchet: { name: 'Abate', text: 'Bate 30% mais forte em inimigo com menos de 30% de vida.', below: .3, dmg: 1.3 },
  rapier: { name: 'Ponta', text: 'Um golpe que acerta no último terço do alcance bate 25% mais forte.', from: .66, dmg: 1.25 },
  karate: { name: 'Fluxo', text: 'Os golpes devolvem 40% mais aura.', aura: 1.4 },
  brawl: { name: 'Sem Regras', text: 'Bate 35% mais forte com a guarda do inimigo quebrada.', dmg: 1.35 },
  sambo: { name: 'Arremessador', text: 'Arremessos batem 35% mais forte.' },   // the number is MOVES.sambo.toss
  rubra: { name: 'Fio de Rubi', text: 'Cada nível do golpe carregado soma 12% além da carga.', step: .12 },
  maul: { name: 'Quebra-Terra', text: 'Um golpe carregado, em qualquer nível, quebra o dobro de guarda.', post: 2 },
  cacadora: { name: 'Ferrugem', text: 'O golpe pesado deixa uma ferida que causa 30 de dano em 3 s.', dmg: 30, ticks: 6, time: 3 },
  saqueadora: { name: 'Saque', text: 'O golpe pesado que acerta devolve 8 de aura a mais.', aura: 8 },
  retalhadora: { name: 'Vento a Favor', text: 'Bate 25% mais forte até 1,5 s depois de uma esquiva.', window: 1.5, dmg: 1.25 },
  starcutter: { name: 'Sobrecarga', text: 'Bate 20% mais forte com 80 de aura ou mais.', from: 80, dmg: 1.2 },
  osso: { name: 'Tutano', text: 'Cada golpe que acerta cura 0,8% da vida.', heal: .008 },
  geada: { name: 'Congelamento', text: 'O golpe pesado gela o inimigo por 3 s: ele demora mais entre os ataques.', time: 3 },
  chifre: { name: 'Chifrada', text: 'Quebra 50% mais guarda de um inimigo no meio de um ataque.', post: 1.5 },
  noite: { name: 'Última Noite', text: 'Bate 25% mais forte com a sua vida abaixo da metade.', below: .5, dmg: 1.25 },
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
export const STATS = { damage: ['Dano', 12, 38], speed: ['Velocidade', 2, 4.5], reach: ['Alcance', 2.2, 4.3], guard: ['Quebra de guarda', .6, 1.65], charged: ['Carregado', 35, 115] };
const sum = a => a.reduce((n, v) => n + v, 0);
/** weapon W (an entry of ITEMS) in the hands of hero id, as bars from 0 to 100. forge: levels added at the open world's forge (8% each, progress.js) */
export function weaponStats(id, W, forge = 0) {
  const F = { ...MOVES[W.moves], ...HEROES[id]?.tune, ...W.tune }, hard = 1 + .08 * forge;
  const raw = { damage: sum(F.light) / F.light.length * hard, speed: F.light.length / sum(F.cancel) * F.rate, reach: F.range, guard: F.post || 1, charged: F.heavy[0] * hard };
  return Object.fromEntries(Object.entries(STATS).map(([k, [, lo, hi]]) => [k, Math.round(Math.max(5, Math.min(100, 100 * (raw[k] - lo) / (hi - lo))))]));
}
