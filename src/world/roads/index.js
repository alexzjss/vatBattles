// The roads, by the opponent at the end of them. arena: name in Game.build, place and title: the card at the start
import { RedWay } from './redway.js';
import { RedRoad } from '../../combat/redroad.js';
import { Pilgrim } from './pilgrim.js'; import { Festival } from './festival.js'; import { Hill } from './hill.js'; import { Street } from './street.js'; import { Tunnel } from './tunnel.js'; import { Nest } from './nest.js'; import { Isles } from './isles.js'; import { Quay } from './quay.js'; import { Avenue } from './avenue.js'; import { Watch } from './watch.js'; import { Climb } from './climb.js'; import { Temple } from './temple.js'; import { Wake } from './wake.js';
import { PROLOGO_WAYS } from '../prologo/index.js';
export const WAYS = { redway: RedWay, street: Street, tunnel: Tunnel, nest: Nest, isles: Isles, quay: Quay, avenue: Avenue, watch: Watch, climb: Climb, temple: Temple, wake: Wake, pilgrim: Pilgrim, festival: Festival, hill: Hill };
/** Prólogo A: os caminhos do capítulo (combat/prologoA.js os percorre, sem entrada em ROADS) */
Object.assign(WAYS, PROLOGO_WAYS);
export const ROADS = {
  cronos: { arena: 'street', place: 'Akademia', title: 'A Rua que Parou' },
  omega: { arena: 'tunnel', place: 'Sob a montanha', title: 'O Túnel de Acesso' },
  trovao: { arena: 'nest', place: 'Torre de Babel', title: 'O Ninho de Charlie' },
  ritual: { arena: 'isles', place: 'À deriva no céu noturno', title: 'As Pontes Quebradas' },
  guardian: { arena: 'quay', place: 'Abaixo de tudo', title: 'O Cais do Barqueiro' },
  crono: { arena: 'avenue', place: 'Cidade da Estrela Cadente', title: 'A Avenida' },
  square: { arena: 'watch', place: 'Depois do toque de recolher', title: 'As Ruas com Olhos' },
  trent: { arena: 'climb', place: 'Sob a fortaleza', title: 'A Trilha da Montanha' },
  prison: { arena: 'temple', place: 'Sob um templo antigo', title: 'O Caminho do Templo' },
  beast: { arena: 'wake', place: 'Kansas, a cidade portuária', title: 'No Rastro Dela' },
  akademia: { arena: 'hill', place: 'Akademia', title: 'A Estrada da Colina' },
  redgiant: { arena: 'redway', task: RedRoad, place: 'Um mundo vermelho', title: 'A Estrada para o Coliseu' },
  procession: { arena: 'festival', place: 'Appel-Kai, de manhã cedo', title: 'Antes do Desfile' },
  rhadamanthus: { arena: 'pilgrim', place: 'Onde as montanhas julgam', title: 'O Caminho dos Peregrinos' },
};
// Ato II, 2.7: a fuga pelo corpo da Jörmungandr
import { FugaJormungandr } from '../a2c5/index.js';
WAYS.fugaJormungandr = FugaJormungandr;
