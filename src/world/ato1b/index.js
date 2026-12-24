// Os cenários do Ato I, capítulos 1.4 e 1.5. Nada aqui está registrado no jogo: quem montar as batalhas liga assim:
//   arenas.js:  import { ATO1B_ARENAS } from './ato1b/index.js';  e, depois de ARENAS:  Object.assign(ARENAS, ATO1B_ARENAS);
//   luta:       BOSSES.x.arena = 'cemiterioFalso'   (ou outra das chaves abaixo)
//   clima:      já está em moods.js, pela chave da arena.
// Cemitério, defesa por ondas: g.arena.entradas (ou ENTRADAS) são as cinco pontas do pentagrama: { entrada, origem }.
// Pentagrama: g.arena.tips são as cinco pontas riscadas no chão. Biblioteca: g.arena.codice é onde está o códice.
// Fotos sem registrar nada: npx vite --port 5199 && node tools/ato1b.mjs saida/ [nome ...]
import { ValeAmanhecer, Pentagrama } from './vale.js'; import { CemiterioFalso } from './cemiterio.js'; import { Ferraria, ForjaYae } from './ferrarias.js';
import { DistritoPecado } from './distrito.js'; import { MansaoYae } from './mansao.js'; import { BibliotecaYae } from './biblioteca.js';
export { ENTRADAS } from './cemiterio.js';
export const ATO1B_ARENAS = {
  valeAmanhecer: [ValeAmanhecer, 'Vale do Amanhecer'],
  pentagrama: [Pentagrama, 'O pentagrama no vale'],
  cemiterioFalso: [CemiterioFalso, 'O cemitério falso, à lua cheia'],
  ferraria: [Ferraria, 'A ferraria'],
  distritoPecado: [DistritoPecado, 'Distrito do Pecado'],
  mansaoYae: [MansaoYae, 'A mansão da Yae'],
  forjaYae: [ForjaYae, 'A forja da mansão'],
  bibliotecaYae: [BibliotecaYae, 'A biblioteca da mansão'],
};
