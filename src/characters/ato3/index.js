// The items of Act III (docs/trechos/a3-itens.md). One function per item. Nothing here is registered in gear.js, bosses.js or the game.
import { kazerehai, kazerehaiProp } from './kazerehai.js';
import { garra } from './garras.js';
import { flauta, pedra } from './flauta.js';
import { lancador, lancadores } from './lancador.js';
import { Fio } from './fio.js';
import { mapa, cubo } from './mapa.js';
import { pistola, bala } from './pistola.js';
import { amuleto } from './amuleto.js';
import { nucleo } from './nucleo.js';
export { kazerehai, kazerehaiProp, garra, flauta, pedra, lancador, lancadores, Fio, mapa, cubo, pistola, bala, amuleto, nucleo };
export { Chamas, Jorro, Poeira, Halo, Gelo, Fios, Esfera, aquecer } from './efeitos.js';
export { Peca, Vestido, palm } from './kit.js';
/** code of the reference -> builder */
export const ATO3_ITENS = { I01: garra, I04: flauta, I05: lancador, I06: mapa, I07: pistola, I08: amuleto, I09: nucleo, I10: kazerehai };
