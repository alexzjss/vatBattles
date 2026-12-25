// Os cenários do 2.7 (Ato II): Yggdrasil e o Templo de Tyr. Já registrados em arenas.js; o clima está em moods.js, pela mesma chave.
//   RaizesYggdrasil   PLACA é o lugar da placa de pressão no chão.
//   FugaJormungandr   é uma estrada (walk.js): quem montar a batalha põe `fugaJormungandr: FugaJormungandr` em WAYS (roads/index.js).
//                     arena.serpente é a cabeça (characters/l2b/jormungandr.js); arena.serpente.state = 'strike' dá o bote.
//   VisaoSvartalfheim só de cena: arena.olhar(k), k de 0 a 1, devolve { pos, look, fov } da câmera.
// Fotos: npx vite --port 5199 && node tools/a2c5.mjs saida/ [nome ...]
import { RaizesYggdrasil } from './raizes.js'; import { SalaoOmega } from './salao.js'; import { TemploTyr, ForjaSindri } from './templo.js';
import { FugaJormungandr } from './fuga.js'; import { VisaoSvartalfheim } from './svartal.js';
export { PLACA } from './raizes.js'; export { FugaJormungandr };
export const A2C5_ARENAS = {
  raizesYggdrasil: [RaizesYggdrasil, 'As raízes da Yggdrasil'],
  salaoOmega: [SalaoOmega, 'O salão dourado'],
  temploTyr: [TemploTyr, 'O Templo de Tyr'],
  forjaSindri: [ForjaSindri, 'A forja do Sindri', 1],
  fugaJormungandr: [FugaJormungandr, 'Pelo corpo da Jörmungandr', 1],
  visaoSvartalfheim: [VisaoSvartalfheim, 'Visão de Svartalfheim', 1],
};
