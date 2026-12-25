// Ato III, criaturas grandes (trecho l3-b): nada aqui está registrado no jogo. Ver docs/L3B.md.
import { Wolf } from './wolf.js'; import { Cerberus } from './cerberus.js'; import { Rotten } from './rot.js'; import { Kaiju } from './kaiju.js'; import { Leviathan } from './leviathan.js'; import { Elemental } from './elemental.js';
/** id -> a new body */
export const L3_GRANDES = {
  lobojoseph: () => new Wolf('joseph'),
  lobomonte: () => new Wolf('mount'),
  cerbero: () => new Cerberus(),
  cadaver: () => new Rotten(),
  bestaflauta: () => new Kaiju(),
  monstrooceano: () => new Leviathan(),
  ventarok: () => new Elemental('ventarok'),
  elementaltrevas: () => new Elemental('trevas'),
  elementaltempestade: () => new Elemental('tempestade'),
};
