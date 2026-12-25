// Every stage of the game: id (the `arena` of a boss), how it is built and what the menus call it. A stage added here is offered in Duel, unless a third value says it is only a passage.
import { Meadow } from './meadow.js';
import { Summit, Blackwood, Hexspire } from './gloam.js'; import { Oubliette } from './oubliette.js';
import { Gallery } from './gallery.js'; import { Dungeon } from './dungeon.js'; import { Dome } from './dome.js'; import { Crypt } from './crypt.js';
import { RedColiseum } from './redwaste.js';
import { Mine as IceMine } from './mine.js'; import { Camp as WarCamp } from './camp.js'; import { Village } from './village.js'; import { Stadium } from './stadium.js'; import { Akademia } from './akademia.js'; import { Study } from './study.js'; import { Camp } from './hunts/camp.js'; import { Hudson } from './hunts/hudson.js'; import { Mine } from './hunts/mine.js'; import { Swamp } from './hunts/swamp.js'; import { Cliffs } from './hunts/cliffs.js'; import { Snow } from './hunts/snow.js'; import { Dakota } from './hunts/dakota.js'; import { Arena } from './arena.js'; import { Bunker } from './bunker.js'; import { Babel } from './babel.js'; import { Spire } from './spire.js'; import { Hall } from './hall.js'; import { Descent } from './descent.js'; import { Styx } from './styx.js'; import { Starfall } from './starfall.js'; import { City } from './city.js'; import { Woods } from './woods.js'; import { Parlor } from './parlor.js'; import { Blaze } from './blaze.js'; import { Prison } from './prison.js'; import { Den } from './den.js'; import { Abyss } from './abyss.js'; import { Bridge } from './bridge.js'; import { Heights } from './heights.js'; import { Keep } from './keep.js'; import { Harbour } from './harbour.js'; import { Within } from './within.js'; import { Pass } from './pass.js'; import { Gate } from './gate.js'; import { Throne } from './throne.js'; import { Kai } from './kai.js'; import { Roofs } from './roofs.js'; import { Belfry } from './belfry.js';
import { Bloodwood } from './bloodwood.js'; import { Coliseum } from './coliseum.js';
import { Wild } from './wild/wild.js';
import { PROLOGO_ARENAS } from './prologo/index.js';
import { NORTE_SOL_ARENAS } from './norte-sol/index.js';
import { ATO1B_ARENAS } from './ato1b/index.js';
import { A2C1_ARENAS } from './a2c1/index.js';
export const ARENAS = {
  campo: [Meadow, 'Campo das flores brancas'],
  wild: [Wild, 'O mundo aberto', 1],
  bloodwood: [Bloodwood, 'Floresta dos tentáculos de sangue'],
  oubliette: [Oubliette, 'Cela sob o alçapão', 1],
  redcoliseum: [RedColiseum, 'Coliseu do mundo vermelho', 1],
  dungeon: [Dungeon, 'Masmorras do Castelo Machiavelli'], dome: [Dome, 'Salão da cúpula de vidro'], crypt: [Crypt, 'Cripta da caveira gigante'], gallery: [Gallery, 'Galeria desabando', 1],
  courtyard: [Arena, 'Pátio em ruínas'], bunker: [Bunker, 'Bunker invadido'], babel: [Babel, 'Topo da Torre de Babel'], spire: [Spire, 'Torre à deriva no céu noturno'], hall: [Hall, 'Salão dentro da torre'], descent: [Descent, 'Escadaria da torre'],
  summit: [Summit, 'Cume do reino sombrio'], blackwood: [Blackwood, 'O bosque negro'], hexspire: [Hexspire, 'Telhado da Torre Negra'],
  styx: [Styx, 'Caverna do rio Estige'], starfall: [Starfall, 'Cidade da Estrela Cadente'], city: [City, 'Praça do partido único'], woods: [Woods, 'Floresta no Kansas, à noite'], parlor: [Parlor, 'Sala da mesa comprida'], blaze: [Blaze, 'A casa em chamas'], prison: [Prison, 'Prisão sob um templo antigo'], den: [Den, 'Fundo da prisão enterrada'], abyss: [Abyss, 'Plataforma sobre o abismo'],
  colosseum: [Coliseum, 'O Coliseu das cinco arenas'],
  icemine: [IceMine, 'Mina abandonada sob o acampamento'], warcamp: [WarCamp, 'O acampamento da resistência, na neve'], bridge: [Bridge, 'Ponte sobre a cidade, na neve'], heights: [Heights, 'O céu sobre a ponte'], keep: [Keep, 'Ruínas da fortaleza, à noite'], harbour: [Harbour, 'Um porto na chuva'], kai: [Kai, 'A avenida de Appel-Kai', 1], roofs: [Roofs, 'Os telhados de Appel-Kai', 1], belfry: [Belfry, 'Sob o relógio de Appel-Kai'], within: [Within, 'Dentro da Besta'], village: [Village, 'A Vilazinha'], camp: [Camp, 'Acampamento dos caçadores'], hudson: [Hudson, 'O Hudson, atrás do moinho'], mine: [Mine, 'A mina de Hemlock'], swamp: [Swamp, 'O pântano do Homem-Sapo'], cliffs: [Cliffs, 'Os penhascos do Piasa'], snow: [Snow, 'Neve fora de época'], dakota: [Dakota, 'Um vilarejo em Dakota'], pass: [Pass, 'Ponte do juiz'], gate: [Gate, 'Portão do Castelo do Vento'], throne: [Throne, 'Trono do Castelo do Vento'], akademia: [Akademia, 'Akademia, a escola na colina'], study: [Study, 'A sala do diretor'], stadium: [Stadium, 'O estádio sob o portão aberto'],
};
/** Prólogo A */
Object.assign(ARENAS, PROLOGO_ARENAS);
Object.assign(ARENAS, NORTE_SOL_ARENAS, ATO1B_ARENAS);
/** Ato II, 2.2 e 2.3 (C05 a C08) */
import { A2C2_ARENAS } from './a2c2/index.js';
Object.assign(ARENAS, A2C2_ARENAS);
/** Ato II, 2.1 e a viagem (C01 a C04) */
Object.assign(ARENAS, A2C1_ARENAS);
// Ato II, 2.6 (world/a2c4/)
import { A2C4_ARENAS } from './a2c4/index.js';
Object.assign(ARENAS, A2C4_ARENAS);
// Ato II, 2.7 (world/a2c5/): Yggdrasil e o Templo de Tyr
import { A2C5_ARENAS } from './a2c5/index.js';
Object.assign(ARENAS, A2C5_ARENAS);
/** Ato II, 2.4 e 2.5 (world/a2c3/) */
import { A2C3_ARENAS } from './a2c3/index.js';
Object.assign(ARENAS, A2C3_ARENAS);
// Ato III, C01 a C04 (world/a3c1/)
import { A3C1_ARENAS } from './a3c1/index.js';
Object.assign(ARENAS, A3C1_ARENAS);
// Ato III, C05 a C08 (world/a3c2/)
import { A3C2_ARENAS } from './a3c2/index.js';
Object.assign(ARENAS, A3C2_ARENAS);
// Ato III, C13 a C16 (world/a3c4/)
import { A3C4_ARENAS } from './a3c4/index.js';
Object.assign(ARENAS, A3C4_ARENAS);
// Ato III, C09 a C12 (world/a3c3/)
import { A3C3_ARENAS } from './a3c3/index.js';
Object.assign(ARENAS, A3C3_ARENAS);
// Ato III, C17 a C20 (world/a3c5/)
import { A3C5_ARENAS } from './a3c5/index.js';
Object.assign(ARENAS, A3C5_ARENAS);
// the open world sets the stages of the story down on its own ground (world/wild/relive.js)
import { STAGES } from './wild/relive.js';
STAGES.make = (id, scene) => new ARENAS[id][0](scene);
