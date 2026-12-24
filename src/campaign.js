// The story: one battle per chapter, in the order it happens. A chapter without a foe is announced but not written yet, and nothing waits for it. Which ones were won is remembered between visits, by id: never rename one.
export const CHAPTERS = [
  { id: 'door', foe: 'omega', name: 'The Open Door', text: 'Someone left the bunker door open. Hold the bunker.' },
  { id: 'ouroboros', foe: 'ritual', name: 'Ritual of Ouroboros', text: 'A tower adrift in the night sky, and Omega is calling something down.', art: 'campaign/ouroboros.webp' },
  { id: 'babel', foe: 'trovao', name: 'The Sky Dragon', text: 'White Thunder waits at the top of the Tower of Babel.' },
  { id: 'hades', foe: 'guardian', name: 'Claws of Hades', text: 'Down the river Styx, to the City of the Falling Star.', art: 'campaign/mamon.webp' },
  { id: 'one', foe: 'square', name: 'The One', text: 'A city under one ruler, and the hero in a blue cape who guards him.', art: 'campaign/one.webp' },
  { id: 'dragons', foe: 'trent', name: 'Battle of the Dragons', text: 'Snow, ruins, and two dragons above the city.', art: 'campaign/dragons.webp' },
  { id: 'kansas', foe: 'kansas', name: 'The House in Kansas', text: 'Three floors, covered windows, salt on the floor.', art: 'campaign/azazel.webp' },
  { id: 'prison', foe: 'prison', name: 'The Buried Prison', text: 'Seven turns down, under an old temple.', art: 'campaign/prison.webp' },
  { id: 'beast', foe: 'beast', name: 'The Beast of Kansas', text: 'It feeds on suffering, and the harbour is full of people.', art: 'campaign/beast.webp', pos: '35% 75%' },
  { id: 'castle', foe: 'castle', name: 'Castle Machiavelli', text: 'A prince, a crypt and a giant skull.', art: 'campaign/castle.webp' },
  { id: 'eclipse', foe: 'eclipse', name: 'Breach of the Eclipse', text: 'Hold the camp until the sun goes out.', art: 'campaign/eclipse.webp' },
  { id: 'hour', foe: 'akademia', name: 'The Last Hour', text: 'Akademia. The school on the hill has been taken, and time is running out.', art: 'campaign/akademia.webp' },
  { id: 'appelkai', foe: 'procession', name: 'Appel-Kai', text: 'A parade, a rooftop and a single shot.', art: 'campaign/appelkai.webp' },
  { id: 'hunts', foe: 'hunts', name: 'The Hunts', text: 'A wall of open cases: a river, a mine, a swamp, a cliff, the snow and a black storm.', art: 'campaign/hunts.webp' },
  { id: 'frontier', foe: 'rhadamanthus', name: 'The Frontier', text: 'Rhadamanthus holds the bridge. Sirius holds the castle.', art: 'campaign/frontier.webp' },
  { id: 'cell', foe: 'cell', name: 'The Beast in the Cell', text: 'Something is crying under the trapdoor.' },
  { id: 'gadreel', foe: 'gadreel', name: 'Gadreel', text: 'A fallen angel in a forest of blood.', art: 'campaign/gadreel.webp' },
  { id: 'coliseum', foe: 'colray', name: 'Tournament of the Coliseum', text: 'Five arenas, one fighter against another. Bare hands only.', art: 'campaign/coliseum.webp' },
  { id: 'giant', foe: 'redgiant', name: 'The Red Giant', text: 'A red world, and armour without a weak spot.' },
  { id: 'shadow', foe: 'mamonfury', name: 'The Dark Enemy', text: 'Mamon, Azrael, and whoever stands behind them.' },
];
const KEY = 'vat-campaign';
export const cleared = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export const clear = id => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...cleared(), id])])); } catch { } };
/** the nearest playable chapter before (-1) or after (1) this one; -1 if there is none */
/** every chapter that has an opponent is won: what keeps the secret one of the Duel hidden */
export const beaten = () => { const won = cleared(); return won.includes('shadow') /* the story was seen to its end */ || CHAPTERS.every(c => !c.foe || won.includes(c.id)); };
export const near = (i, d) => { do i += d; while (CHAPTERS[i] && !CHAPTERS[i].foe); return CHAPTERS[i] ? i : -1; };
/** a chapter opens once the playable one before it is won, and one already won stays open */
export const open = i => { const c = CHAPTERS[i], b = near(i, -1), won = cleared(); return !!c?.foe && (b < 0 || won.includes(c.id) || won.includes(CHAPTERS[b].id)); };
