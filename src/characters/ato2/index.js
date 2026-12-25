// The items of Act II (docs/trechos/a2-itens.md). Scene things: nothing here is registered in gear.js, bosses.js or the game, and none is equipment.
import { colt } from './colt.js'; import { livro } from './livro.js'; import { gema, MaoDoDestino } from './mao.js'; import { contrato, caneta } from './contrato.js'; import { katana } from './katana.js'; import { amuleto } from './amuleto.js'; import { catalisador } from './catalisador.js';
export { colt, livro, gema, MaoDoDestino, contrato, caneta, katana, amuleto, catalisador };
export { Aura, Fios, Esfera, aquecer } from './efeitos.js'; export { Peca, palm } from './kit.js';
/** code of the reference -> builder */
export const ATO2_ITENS = { I01: colt, I02: livro, I03: livro, I04: gema, I05: contrato, I06: katana, I07: amuleto, I08: catalisador };
