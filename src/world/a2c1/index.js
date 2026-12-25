// Ato II, 2.1 e a viagem (referências C01 a C04). Registrados em world/arenas.js; clima em world/moods.js.
// Quem montar as batalhas usa: BOSSES.x.arena = 'serraria' (ou outra das chaves abaixo).
// Vila: g.arena.entradas (vãos por onde os mortos podem chegar) e g.arena.poco (o poço seco).
// Serraria: g.arena.serras(true|false) liga e desliga as serras (também ligam sozinhas na fase 2, setPhase(1));
//   g.arena.lamina são as serras [{ x, z, r }] e g.arena.serrasLigadas diz se giram;
//   g.arena.frestas são as manchas de luz [{ x, z, hx, hz }] (meia largura e meio comprimento) e g.arena.naLuz(pos) diz se o ponto está numa delas.
// Travessia: g.arena.guardiao = { pos, altura, fundo } é o poço de onde o Guardião emerge; g.arena.agua(k) faz a água ferver ali (0 a 1).
import { VilaFantasma } from './vila.js'; import { Serraria } from './serraria.js'; import { TravessiaRio } from './rio.js'; import { EstradaLadrilhos } from './estrada.js';
export const A2C1_ARENAS = {
  vilaFantasma: [VilaFantasma, 'A vila fantasma'],
  serraria: [Serraria, 'A serraria'],
  travessiaRio: [TravessiaRio, 'A travessia do rio'],
  estradaLadrilhos: [EstradaLadrilhos, 'A estrada de ladrilhos'],
};
