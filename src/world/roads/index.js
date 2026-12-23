// The roads, by the opponent at the end of them. arena: name in Game.build, place and title: the card at the start
import { Street } from './street.js'; import { Tunnel } from './tunnel.js'; import { Nest } from './nest.js'; import { Isles } from './isles.js'; import { Quay } from './quay.js'; import { Avenue } from './avenue.js'; import { Watch } from './watch.js'; import { Climb } from './climb.js';
export const WAYS = { street: Street, tunnel: Tunnel, nest: Nest, isles: Isles, quay: Quay, avenue: Avenue, watch: Watch, climb: Climb };
export const ROADS = {
  cronos: { arena: 'street', place: 'Akademia', title: 'The Street That Stopped' },
  omega: { arena: 'tunnel', place: 'Under the mountain', title: 'The Access Tunnel' },
  trovao: { arena: 'nest', place: 'Tower of Babel', title: 'The Nest of Charlie' },
  ritual: { arena: 'isles', place: 'Adrift in the night sky', title: 'The Broken Bridges' },
  guardian: { arena: 'quay', place: 'Below everything', title: "The Ferryman's Quay" },
  crono: { arena: 'avenue', place: 'City of the Falling Star', title: 'The Avenue' },
  square: { arena: 'watch', place: 'After curfew', title: 'The Streets With Eyes' },
  trent: { arena: 'climb', place: 'Under the stronghold', title: 'The Mountain Trail' },
};
