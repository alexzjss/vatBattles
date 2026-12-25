// The items of Act III (docs/trechos/a3-itens.md). One function per item. Nothing here is registered in gear.js, bosses.js or the game.
import { kazerehai, kazerehaiProp } from './kazerehai.js';
import { garra } from './garras.js';
import { flauta, pedra } from './flauta.js';
import { lancador } from './lancador.js';
import { mapa, cubo } from './mapa.js';
export { kazerehai, kazerehaiProp, garra, flauta, pedra, lancador, mapa, cubo };
export { Chamas, Jorro, Poeira, Halo, Gelo, Fios, Esfera, aquecer } from './efeitos.js';
export { Peca, Vestido, palm } from './kit.js';
/** code of the reference -> builder */
export const ATO3_ITENS = { I01: garra, I04: flauta, I05: lancador, I06: mapa, I10: kazerehai };
