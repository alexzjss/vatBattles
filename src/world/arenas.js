// Every stage of the game: id (the `arena` of a boss), how it is built and what the menus call it. A stage added here is offered in Duel.
import { Arena } from './arena.js'; import { Bunker } from './bunker.js'; import { Babel } from './babel.js'; import { Spire } from './spire.js'; import { Hall } from './hall.js'; import { Descent } from './descent.js'; import { Styx } from './styx.js'; import { Starfall } from './starfall.js'; import { City } from './city.js'; import { Woods } from './woods.js'; import { Parlor } from './parlor.js'; import { Blaze } from './blaze.js'; import { Bridge } from './bridge.js'; import { Heights } from './heights.js'; import { Keep } from './keep.js';
export const ARENAS = {
  courtyard: [Arena, 'Ruined courtyard'], bunker: [Bunker, 'Invaded bunker'], babel: [Babel, 'Top of the Tower of Babel'], spire: [Spire, 'Tower adrift in the night sky'], hall: [Hall, 'Hall inside the tower'], descent: [Descent, 'Stair of the tower'],
  styx: [Styx, 'Cavern of the river Styx'], starfall: [Starfall, 'City of the Falling Star'], city: [City, 'Square of the one party'], woods: [Woods, 'Forest in Kansas, at night'], parlor: [Parlor, 'Room of the long table'], blaze: [Blaze, 'The burning house'],
  bridge: [Bridge, 'Bridge above the city, in the snow'], heights: [Heights, 'The sky over the bridge'], keep: [Keep, 'Ruins of the stronghold, at night'],
};
