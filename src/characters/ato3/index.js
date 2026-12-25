// The items of Act III (docs/trechos/a3-itens.md). One function per item. Nothing here is registered in gear.js, bosses.js or the game.
import { kazerehai, kazerehaiProp } from './kazerehai.js';
import { garra } from './garras.js';
import { flauta, pedra } from './flauta.js';
export { kazerehai, kazerehaiProp, garra, flauta, pedra };
export { Chamas, Jorro, Poeira, Halo, Gelo, Fios, Esfera, aquecer } from './efeitos.js';
export { Peca, Vestido, palm } from './kit.js';
/** code of the reference -> builder */
export const ATO3_ITENS = { I01: garra, I04: flauta, I10: kazerehai };
