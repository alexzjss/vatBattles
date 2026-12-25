// Os cenários do Ato II, capítulos 2.2 e 2.3 (C05 a C08). O ritual do 2.3 usa o cenário que já existe.
// Quem montar as batalhas: BOSSES.x.arena = uma das chaves abaixo; o clima já está em moods.js, pela mesma chave.
// San Venganza: MURO = { z, vao, h }. Cemitério: g.arena.pontas são as cinco pontas do pentagrama (raio 21).
// Templo: g.arena.casas são as 7 casas marcadas { col, fil, x, z, lado, simbolo }; g.arena.casa(col, fil) dá o centro de
// qualquer casa e g.arena.casaDe(x, z) a casa de um ponto. Tabuleiro 8 x 8, casas de 2,2 m, col 0 a oeste, fil 0 ao norte.
// g.arena.revelar(true) faz surgir o grande símbolo no chão; g.arena.estatua é o foco de luz das quatro janelas.
// Floresta: g.arena.tumulos = { flamel: [x, z], trent: [x, z] }.
// O refúgio (C08) é o próprio bunker dos caçadores, refeito: a chave 'bunker' passa a ser este. g.arena.azrael é onde ele cai.
import { SanVenganza } from './muro.js'; import { CemiterioVenganza } from './cemiterio.js'; import { TemploEnigmas } from './templo.js';
import { FlorestaGunnyrld } from './floresta.js'; import { BunkerCacadores } from './bunker.js';
export { MURO } from './muro.js'; export { PONTAS } from './cemiterio.js'; export { TABULEIRO, CASAS, casa, casaDe } from './templo.js'; export { TUMULOS } from './floresta.js';
export const A2C2_ARENAS = {
  sanVenganza: [SanVenganza, 'O muro de San Venganza'],
  cemiterioVenganza: [CemiterioVenganza, 'O cemitério em pentagrama'],
  temploEnigmas: [TemploEnigmas, 'O templo dos enigmas'],
  florestaGunnyrld: [FlorestaGunnyrld, 'A floresta de Gunnyrld'],
  bunker: [BunkerCacadores, 'O bunker dos caçadores'],
};
