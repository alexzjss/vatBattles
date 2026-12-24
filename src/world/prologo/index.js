// Os cenários do Prólogo A (Shinkai). Nada aqui está registrado no jogo: quem montar o capítulo liga assim:
//   arenas.js:      import { PROLOGO_ARENAS } from './prologo/index.js';  e, depois de ARENAS:  Object.assign(ARENAS, PROLOGO_ARENAS);
//   roads/index.js: import { PROLOGO_WAYS } from '../prologo/index.js';   e, depois de WAYS:    Object.assign(WAYS, PROLOGO_WAYS);
//   luta:     BOSSES.x.arena = 'domino' | 'cogumelos' | 'arvore' | 'cachoeira' | 'cozinhaCaim'
//   caminhada: ROADS.x = { arena: 'dominoStreet' | 'ponte' | 'trilhaCogumelos' | 'subidaArvore', place: '…', title: '…' }  (x = o oponente no fim do caminho)
// Estados (g.arena é o cenário em cena):
//   setPhase(n, instant)   domino e dominoStreet: 1 o sino tocou. arvore e subidaArvore: 1 em chamas, 0 o fogo apaga. cozinhaCaim: 1 gás, 2 explosão.
//   silence(on, instant)   as duas de Domino City. gas(instant), explode(instant): a cozinha. lie(): os cogumelos se acendem. bridge(k, instant): a ponte, 0 sumida, 1 inteira.
// A luta chama setPhase sozinha quando o chefe muda de fase; a caminhada (walk) volta à fase 0 ao começar.
// Fotos sem registrar nada: npx vite --port 5199 && node tools/prologo.mjs saida/ [nome ...] [-- fase]
import { DominoStreet, DominoSquare } from './domino.js'; import { RopeBridge } from './ponte.js'; import { MushroomTrail, MushroomGlade } from './floresta.js'; import { TreeClimb, TreeCrown } from './arvore.js'; import { FallsBank } from './cachoeira.js'; import { CaimKitchen } from './cozinha.js';
export const PROLOGO_ARENAS = {
  domino: [DominoSquare, 'Domino City', 1],
  cogumelos: [MushroomGlade, 'Floresta de cogumelos'],
  arvore: [TreeCrown, 'Alto da árvore gigante'],
  cachoeira: [FallsBank, 'Cachoeira do mar'],
  cozinhaCaim: [CaimKitchen, 'A cozinha de Caim', 1],
};
export const PROLOGO_WAYS = { dominoStreet: DominoStreet, ponte: RopeBridge, trilhaCogumelos: MushroomTrail, subidaArvore: TreeClimb };
