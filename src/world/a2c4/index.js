// Os cenários do Ato II, capítulo 2.6 (C13 a C15). Registrados em world/arenas.js; nenhuma luta os usa ainda.
//   luta:  BOSSES.x.arena = 'infinitoMansao' | 'infinito' | 'waverly' | 'waverlyPatio' | 'waverlyAla' | 'arquimedes' | 'casebre'
//   clima: já está em moods.js, pela chave da arena.
// Castelo Infinito (infinito): g.arena.reconfigurar(etapa 0..2, instant) move as salas e devolve a duração da cena;
//   setPhase chama sozinho; g.arena.vista é a câmera sugerida para a cena.
// Pátio do sanatório (waverlyPatio): g.arena.luar são as manchas de luar que andam ({ x, z, r }).
// Domínio de Arquimedes (arquimedes): setPhase(1) faz saltar os patamares; g.arena.escalada (quatro pontos),
//   g.arena.encosto (onde o gigante fica) e g.arena.capacete (altura do capacete).
// Fotos: npx vite --port 5199 && node tools/a2c4.mjs saida/ [nome ...]
import { InfiniteHall, FlyingManor } from './castelo.js'; import { SanatoriumFront, SanatoriumCourt, SanatoriumWard } from './sanatorio.js';
import { ArchimedesDomain } from './arquimedes.js'; import { AshHut } from './casebre.js';
export const A2C4_ARENAS = {
  infinitoMansao: [FlyingManor, 'A mansão voadora'],
  infinito: [InfiniteHall, 'Castelo Infinito'],
  waverly: [SanatoriumFront, 'Sanatório Waverly Hills'],
  waverlyPatio: [SanatoriumCourt, 'O pátio do sanatório'],
  waverlyAla: [SanatoriumWard, 'Uma ala do sanatório'],
  arquimedes: [ArchimedesDomain, 'Domínio de Arquimedes'],
  casebre: [AshHut, 'O casebre branco'],
};
