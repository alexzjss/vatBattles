// Os cenários do Ato III, C09 a C12. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c3.mjs saida/ [nome ...]
import { MarMonstro } from './mar.js';
import { PocoAssombrado, FlorestaObscura } from './floresta.js';
import { DojoTatame, DojoPatio } from './dojo.js';
import { FunerariaSalao, FunerariaAndar } from './funeraria.js';
export const A3C3_ARENAS = {
  marMonstro: [MarMonstro, 'O mar do monstro'],
  pocoAssombrado: [PocoAssombrado, 'O poço assombrado'],
  florestaObscura: [FlorestaObscura, 'A floresta Obscura'],
  dojoTatame: [DojoTatame, 'O tatame do dojo Yamaji'],
  dojoPatio: [DojoPatio, 'O pátio do dojo, na neve'],
  funerariaSalao: [FunerariaSalao, 'A funerária da Freya'],
  funerariaAndar: [FunerariaAndar, 'O terceiro andar da funerária'],
};
