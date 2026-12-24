// One entry per boss: how it moves, what it does and what ends the fight. Models, names and portraits live in fighters/<id>/.
import { AGOURO_ATTACKS, AGOURO, Omen } from './omen.js'; import { agouroClips, AGS } from '../anim/agouroClips.js'; import { ALKOR_ATTACKS, ALKOR, Crypt } from './alkor.js'; import { alkorClips, ALS } from '../anim/alkorClips.js'; import { PIKE_ATTACKS, TURNKEY_ATTACKS, TURNKEY, Ward, Turnkey } from './castle.js'; import { halberdClips, HS } from '../anim/halberdClips.js'; import { clawClips, CS_ } from '../anim/clawClips.js'; import { BRUCE_ATTACKS, BRUCE, Muster, Duelist } from './hall.js'; import { bruceClips, BRS } from '../anim/bruceClips.js'; import { DARK, DARK_ATTACKS, Summons } from './blackring.js'; const darkClips = { ...shadeClips, shroud: shadeClips.sink, beam: shadeClips.cleave, eclipse: shadeClips.night }; import { FURY, FURY_ATTACKS, Wildfire } from './gloam.js'; import { furyClips, FS } from '../anim/furyClips.js';
import { TRICKSTER, TRICKSTER_ATTACKS, tricksterClips, Mischief } from './trickster.js'; import { STANCES as HSTANCES } from '../anim/playerClips.js'; import { CRONOS } from './hour.js'; import { BEAST_ATTACKS, BEAST } from './beast.js'; import { CELL_ATTACKS, CAGED, Cell, cellClips } from './cell.js'; import { cagedFigure } from '../characters/caged.js'; import { ALLIES, TURNED_ATTACKS, turnedClips, turnedFigure, SICK, Turned } from './turned.js'; import { HATCHET } from '../anim/weaponClips.js'; import { HEART, HEART_ATTACKS } from './within.js'; import { heartFigure } from '../characters/heart.js'; import { Harbour } from './suffering.js'; import { beastFigure } from '../characters/beast.js'; import { colossus } from './colossus.js'; import { ATTACKS } from './attacks.js'; import { OMEGA_ATTACKS } from './omega.js'; import { bossClips, BS } from '../anim/bossClips.js'; import { omegaClips, OS } from '../anim/omegaClips.js'; import { TROVAO_ATTACKS } from './trovao.js'; import { Flight, RIDER } from './slash.js'; import { trovaoClips, TS, RIDE, charlieMoves } from '../anim/trovaoClips.js'; import { reactClips } from '../anim/reactClips.js'; import { TUNE } from './tuning.js'; import { RITUAL_ATTACKS, Ritual } from './ritual.js'; import { AZAZEL_ATTACKS, Reaping } from './azazel.js'; import { ONE_ATTACKS, Reign } from './one.js'; import { oneClips, OS1 } from '../anim/oneClips.js'; import { GUARD_ATTACKS, Square } from './square.js'; import { guardClips, GS } from '../anim/guardClips.js'; import { Approach } from './kansas.js'; import { REAPER_ATTACKS, LongTable } from './reaper.js'; import { reaperClips } from '../anim/reaperClips.js'; import { SHADE_ATTACKS, SHADE, Umbra } from './shade.js'; import { shadeClips, SH, SHB } from '../anim/shadeClips.js'; import { azazelClips, AS } from '../anim/azazelClips.js'; import { NEUTRAL, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { GUARDIAN_ATTACKS, GUARDIAN, Binding } from './guardian.js'; import { guardianClips, GS as GUS } from '../anim/guardianClips.js'; import { CRONO_ATTACKS, Stardust } from './crono.js'; import { cronoClips } from '../anim/cronoClips.js'; import { MAMON_ATTACKS, MAMON, Contempt } from './mamon.js'; import { mamonClips, MS } from '../anim/mamonClips.js'; import { TRENT } from './trent.js'; import { WYRM } from './sky.js'; import { KEEP } from './keep.js'; import { Descend } from './prison.js'; import { X09, X09_ATTACKS, Unbound } from './x09.js'; import { HUNTS } from './hunts/index.js'; import { DEPTHS, DEPTHS_ATTACKS, Brink } from './depths.js'; import { gripClips } from '../anim/gripClips.js'; import { x09Clips, XS } from '../anim/x09Clips.js'; import { FRONTIER } from './frontier.js'; import { COLISEUM } from './coliseum.js';
import { RIME_ATTACKS, RIME, Pit } from './mine.js'; import { TROOP_ATTACKS, Camp } from './camp.js'; import { HOOD_ATTACKS, HOOD, Rift } from './rift.js'; import { hoodClips, HOS } from '../anim/hoodClips.js'; import { trooperClips, TRS } from '../anim/trooperClips.js'; import { rimeClips, RS } from '../anim/rimeClips.js';
import { REDGIANT } from './redgiant.js';
import { Judgement, ENGINE_ATTACKS } from './judgement.js'; import { cronoClips as engineClips } from '../anim/cronoClips.js'; import { HEADMASTER_ATTACKS, Tyranny } from './headmaster.js'; import { Assault } from './akademia.js'; import { PUPIL_ATTACKS, LANCER_ATTACKS, HOODED_ATTACKS } from './pupils.js'; import { scytheClips, SS, lanceClips, LS, nightClips, NS } from '../anim/pupilClips.js';
import { Parade } from './parade.js'; import { MARKSMAN_ATTACKS, Tower } from './tower.js'; import { marksmanClips, MS as MKS } from '../anim/marksmanClips.js';
import { GADREEL } from './gadreel.js'; import { WILD } from './wild/bosses.js';
/** the dummy stands upright, arms a little away from the body */
const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
export const BOSSES = {
  cronos: {
    own: CRONOS, attacks: ATTACKS, clips: bossClips, stance: BS, style: { freq: 1.35, stride: .4, lean: 10 }, tune: {}, opener: [[], ['leap', 'flurry'], ['dial', 'vanish']], special: 'dial', fallback: 'lunge', counter: ['kick2', 'slam', 'vanish'], aura: [1.5, .18, .75], warm: '#ffb08a', eye: 1.75, arena: 'courtyard',
    title: 'The Last Hour', vs: '#7a1f45', phases: [['First hour', 'The Fist'], ['Second hour', 'The Shockwave'], ['Last hour', 'The Dial']], win: ['Hour ended', 'Cronos falls. The courtyard is quiet.'], lose: ['Time ran out', ['Watch his shoulder: gold glints can be parried, red circles must be dodged.', 'Dodge through the shockwave, not away from it.', 'Step past the clock hands with a dodge as they reach you.']],
  },
  omega: {
    attacks: OMEGA_ATTACKS, clips: omegaClips, stance: OS, style: { freq: 1.25, stride: .36, lean: 7 }, tune: TUNE.omega, opener: [[], ['pyre', 'step'], ['mirror', 'flurry']], special: 'mirror', fallback: 'dash', counter: ['step', 'rifts', 'pyre'], aura: [.12, .55, 1.6], warm: '#bfe8ff', eye: 1.6, arena: 'bunker', blade: 1,
    title: 'The Open Door', vs: '#10235e', phases: [['The door was left open', 'Omega'], ['Black fire', 'The Blue Flame'], ['Nothing left to hold', 'Broken Glass']], win: ['Bunker held', 'Omega sheathes the blade and leaves through the cracks. He is not dead. You are not either.'], lose: ['The bunker falls', ['Gold glints can be parried. His last cut of a chain leaves him open.', 'Glass on the floor breaks a moment after it appears. Dodge as it bursts.', 'When he kneels in the centre, watch the floor lines and dodge across them.']],
  },
  trovao: {
    task: Flight, own: RIDER, attacks: TROVAO_ATTACKS, clips: trovaoClips, stance: TS, ride: RIDE, rideFrom: 1, spared: 1, beast: charlieMoves, style: { freq: 1.5, stride: .4, lean: 11 }, tune: TUNE.trovao, opener: [[], ['charge', 'breath']], special: 'judgement', fallback: 'storm', counter: ['step', 'talon', 'storm'], aura: [1.1, .85, .4], warm: '#ffe6a8', eye: 1.95, wide: 1.75, arena: 'babel', blade: 1, storm: 1,
    title: 'The Sky Dragon', vs: '#6b4a12', phases: [['Tower of Babel', 'The White Dragon Dagger'], ['Charlie answers his call', 'Rider and Dragon']], win: ['The storm breaks', 'White Thunder lowers the dagger. Charlie carries him up to the Golden City.'], lose: ['The tower stands', ['Alone he stays close. Parry the gold glints of the dagger and dodge the red circle when he leaps.', 'On Charlie, claws and jaws can be parried, the tail cannot. Strike the dragon until he falls, climb on, and fight White Thunder on his back.', 'When he calls the lightning from the saddle, watch the floor lines and dodge across them.']],
  },
  // part: a stretch of a battle with no boss of its own, never offered in a duel.
  // battle: fixed encounters with a mode of their own (MODES in ui/front.js), left out of the boss lists. fig: whose model, name and portrait it uses. task: goals beyond the health bar. tome: the book follows him. legs: the other arenas it moves on to, built before it starts. then: who else the battle brings, so they are loaded with it.
  // own: methods laid over Boss for this one. big: how much larger than a man its marks are drawn; it cannot be thrown, grabbed or clashed with. girth: metres added to every distance between it and the hero.
  ritual: {
    battle: 1, fig: 'omega', then: ['azazel'], legs: ['hall', 'descent', 'bunker'], task: Ritual, tome: 1, attacks: RITUAL_ATTACKS, clips: omegaClips, stance: OS, style: { freq: 1.25, stride: .36, lean: 7 }, tune: { ...TUNE.omega, ...TUNE.ritual }, opener: [[], ['serpents', 'step'], ['chant', 'flurry']], special: 'chant', fallback: 'dash', counter: ['step', 'rifts', 'pyre'], aura: [.12, .75, 1.2], warm: '#bfe8ff', eye: 1.6, arena: 'spire', blade: 1,
    title: 'Ritual of Ouroboros', vs: '#0b4a3a', phases: [['The circle is drawn', 'Omega'], ['The book answers', 'Emerald Serpent'], ['The serpent bites its tail', 'Ouroboros']], win: ['', ''], lose: ['The ritual goes on', ['Hitting him holds the ritual back. Leave him alone and it runs.', 'The green serpents can be parried: they fly back at him.', 'When he chants in the circle, a heavy blow breaks the chant.']],
  },
  azazel: {
    battle: 1, name: 'Azazel', blood: 1, task: Reaping, attacks: AZAZEL_ATTACKS, clips: azazelClips, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.azazel, opener: [[], ['hunt', 'choke'], ['choir', 'mist']], special: 'choir', fallback: 'mist', counter: ['bloom', 'mist', 'choke'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'hall',
    title: 'The Reaper', vs: '#5a0a18', phases: [['He has answered', 'Azazel'], ['The floor bleeds', 'The Listener'], ['Not a sound', 'The Choir']], win: ['', ''], lose: ['The reaper is patient', ['When he listens, stand still. The blood goes where the noise is.', 'His hand closes when the ring closes. Dodge then, or mash to break free.', 'In the choir, move between the spikes and stop before the next ones rise.']],
  },
  /** training only: it takes every blow and never answers (still) */
  dummy: {
    still: 1, attacks: {}, clips: { ...bossClips, intro: clip(DS, [K(0, {}), K(1, {})]) }, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [6000], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#ffe0b0', eye: 1.7, arena: 'courtyard',
    title: 'Practice post', vs: '#5a3d22', phases: [['Training', 'Straw and wood']], win: ['Practice over', ''], lose: ['Practice over', ['']],
  },
  guardian: {
    battle: 1, name: 'Guardian', focus: [.46, .38], own: GUARDIAN, big: 1.7, girth: 1.1, then: ['crono', 'mamon'], legs: ['starfall'], task: Binding, goal: 'Pull the four chains', attacks: GUARDIAN_ATTACKS, clips: guardianClips, stance: GUS, style: { freq: .74, stride: .46, lean: 6 }, tune: TUNE.guardian, opener: [[], ['storm'], ['tide', 'swipe'], ['gale', 'whip']], special: 'wrath', fallback: 'fissure', aura: [1.0, .16, .05], glow: .16, warm: '#ff9a6a', eye: 3.3, wide: 2.8, arena: 'styx',
    title: 'Bound at the Styx', vs: '#5c1010', phases: [['Four chains hold him', 'The Guardian of the Styx'], ['He learned the thunder', 'Three Chains'], ['The river answers him', 'Two Chains'], ['The wind is his', 'The Last Chain']], win: ['', ''], lose: ['The river takes you', ['Parry the gold glints. When his stance breaks, take hold of a chain and pull.', 'Lightning falls where you stand. Keep moving, and roll out of the last circle.', 'Do not run from the wave. Dodge into it as it reaches you.', 'When he breathes in, run away from him and save a dodge for the blow.']],
  },
  crono: {
    battle: 1, fig: 'cronos', task: Stardust, goal: 'Drive him back', attacks: CRONO_ATTACKS, clips: cronoClips, stance: BS, style: { freq: 1.25, stride: .4, lean: 9 }, tune: TUNE.crono, opener: [[], ['flame', 'folds'], ['six', 'siege']], special: 'six', fallback: 'fold', counter: ['away', 'glare', 'folds', 'away'], aura: [1.5, .18, .75], warm: '#ffb08a', eye: 1.75, arena: 'starfall',
    title: 'Before the Last Hour', vs: '#6a1228', phases: [['Distance means nothing', 'Cronos'], ['He writes on the air', 'The Seals'], ['The city answers him', 'The Six Towers']], win: ['', ''], lose: ['Out of time', ['The fist comes out beside you, not where he stands. Parry the gold ring, and the last one takes you to him.', 'Strike him hard while he writes and the word is lost. When the clap comes, dodge into the light.', 'Each tower lights before it fires. Step off the line, then parry the fist that follows.']],
  },
  mamon: {
    battle: 1, name: 'Mamon', focus: [.5, .2], own: MAMON, task: Contempt, goal: 'Make him take you seriously', attacks: MAMON_ATTACKS, clips: mamonClips, stance: MS, style: { freq: 1.15, stride: .36, lean: 5 }, tune: TUNE.mamon, opener: [[], ['flick', 'net'], ['altar', 'behind']], special: 'altar', fallback: 'dash', counter: ['behind', 'taunt', 'behind', 'net'], aura: [1.5, .10, .12], warm: '#ff9a7a', eye: 1.8, arena: 'starfall',
    title: 'The One Who Watched', vs: '#5a0610', phases: [['One arm is enough', 'Mamon'], ['He raises the other hand', 'Two Fingers'], ['He is enjoying this', 'The Altar']], win: ['', ''], lose: ['He yawns', ['His blade is fast but always ends in a big swing. Parry the last one and he is open.', 'When he opens his arms he wants you to strike. Do not. Wait until they drop.', 'The first cuts box you in, the next two cross in the middle. When he plants the blade, never stop on a red line.']],
  },
};
// The One. Its first part has no boss: a squad of guards (squad.js) that share this entry. shield: the prop on their left arm.
Object.assign(BOSSES, {
  square: {
    battle: 1, part: 1, name: 'City Guard', fig: 'guard', then: ['citizen', 'citizena', 'one', 'hunter', 'shinkai', 'thomas', 'mikhail', 'kaiser'], task: Square, shield: 'shield', attacks: GUARD_ATTACKS, clips: guardClips, stance: GS, style: { freq: 1.5, stride: .38, lean: 9 }, tune: TUNE.square, opener: [[]], special: 'slam', fallback: 'swing', aura: [1.2, .15, .2], warm: '#ffb0a0', eye: 1.55, arena: 'city',
    title: 'The One', vs: '#7a1420', phases: [['Hold the square', 'City Guard']], win: ['', ''], lose: ['The square is his', ['Blue shields stop light attacks. A heavy blow tears them away, and so does parrying the last hit of a string.']],
  },
  one: {
    battle: 1, name: 'The One', then: ['citizen', 'citizena', 'hunter', 'shinkai', 'thomas', 'mikhail', 'kaiser'], task: Reign, attacks: ONE_ATTACKS, clips: oneClips, stance: OS1, style: { freq: 1.2, stride: .38, lean: 6 }, tune: TUNE.one, opener: [[], [], ['nova']], special: 'nova', fallback: 'lunge', counter: ['nova', 'grab', 'hammer'], aura: [1.4, .10, .12], warm: '#ffc0b0', eye: 1.75, arena: 'city',
    title: 'The One', vs: '#143a8a', phases: [['The city has one voice', 'The One'], ['His eyes turn red', 'Above the law'], ['He does not know how to lose', 'Red Sky']], win: ['', ''], lose: ['The city kneels', ['Gold can be parried: his last blow of a string leaves him open. When the ring closes on you, dodge.', 'Parry the beam and it goes back to him. Or stand so that his dive ends in the statue or the tower: the lane turns gold.', 'As he dives past, press grab to take him by the cape. Three good blows up there and he comes down with you.']],
  },
});
// The House in Kansas. Its first part has no boss either: the entry only lends a name and a figure that is never seen. cold: no VS screen.
Object.assign(BOSSES, {
  // Battle 22, first part: Mamon again, with both hands. The summit, and then the wood under it (combat/gloam.js)
  mamonfury: {
    battle: 1, name: 'Mamon', focus: [.44, .12], own: FURY, legs: ['blackwood', 'hexspire'], then: ['azrael', 'blackring', 'shinkai'], task: Wildfire, goal: 'Do not let him take you down with him', attacks: FURY_ATTACKS, clips: furyClips, stance: FS, style: { freq: 1.35, stride: .40, lean: 9 }, tune: TUNE.mamonfury, opener: [[], ['roots', 'frenzy'], ['nova', 'rush']], special: 'pyre', fallback: 'rush', counter: ['answer', 'nova', 'answer', 'roots'], aura: [1.6, .45, .08], glow: .14, warm: '#ffb080', eye: 1.8, arena: 'summit',
    title: 'Nothing Left To Lose', vs: '#6a1c04', phases: [['No blade, no patience', 'Mamon'], ['The roots answer him', 'The Black Wood'], ['He sets it all alight', 'Wildfire']], win: ['Mamon falls', 'The fire dies with him, and the wood is silent.'], lose: ['Nothing left', ['Gold can be parried. Red on the ground means move: dodge out of it.', 'When the fire gathers round him, leave. It reaches further than his claws.', 'If the roots take you, press the attack buttons until they break.']],
  },
  // Battle 22, last part: the Dark Enemy on the roof of the Black Tower (combat/blackring.js), and the end of the game (combat/finale.js)
  blackring: {
    battle: 1, name: 'Dark Enemy', focus: [.5, .12], own: DARK, blade: 1, dark: 1, then: ['shinkai'], task: Summons, goal: 'Do not turn your back', attacks: DARK_ATTACKS, clips: darkClips, stance: SH, style: { freq: 1.0, stride: .38, lean: 4 }, tune: TUNE.blackring, opener: [[], ['shroud', 'combo'], ['eclipse', 'flurry']], special: 'eclipse', fallback: 'lunge', counter: ['shroud', 'cleave', 'shroud'], aura: [1.3, .05, .09], glow: .14, warm: '#ff9a9a', eye: 1.95, arena: 'hexspire',
    title: 'The Dark Enemy', vs: '#3a040c', phases: [['He stands behind them', 'Dark Enemy'], ['Under the plates', 'The Machine'], ['Lights out', 'Eclipse']], win: ['The End', ''], lose: ['Behind you', ['His breathing and the red visor tell you where he is. Listen, then meet the blade.', 'Gold can be parried. Red lines and circles have to be dodged.', 'In the dark, a gold glint behind you means a blow from there.']],
  },
  kansas: {
    battle: 1, part: 1, cold: 1, name: 'The House', fig: 'azazel', then: ['reaper', 'shade', 'shinkai', 'thomas', 'mikhail', 'kaiser'], legs: ['parlor', 'blaze'], task: Approach, attacks: {}, clips: azazelClips, stance: AS, style: { freq: 1, stride: .32, lean: 4 }, tune: {}, opener: [[]], aura: [0, 0, 0], warm: '#ffb0a0', eye: 1.75, arena: 'woods',
    title: 'The House in Kansas', vs: '#1c2a44', phases: [['Kansas, long past midnight', 'The House']], win: ['', ''], lose: ['The house keeps its secret', ['']],
  },
  reaper: {
    battle: 1, name: 'Azazel', fig: 'azazel', blood: 1, then: ['shinkai', 'thomas', 'mikhail', 'kaiser'], task: LongTable, attacks: REAPER_ATTACKS, clips: reaperClips, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.reaper, opener: [[], ['rows', 'choke'], ['feast', 'mist']], special: 'feast', fallback: 'mist', counter: ['bloom', 'mist', 'choke'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'parlor',
    title: 'The House in Kansas', vs: '#5a0a18', phases: [['He saved you a seat', 'Azazel'], ['The table breaks', 'The Host'], ['Nothing between you now', 'The Reaper']], win: ['', ''], lose: ['A chair for every lamb', ['Stand on the salt when the blood rises: it breaks there. Each ring holds three times.', 'When he listens, stand still. In the dark, take a few steps, then stop: he strikes where he last heard you.', 'The grab button throws chairs and lamps, and turns the long table over while he listens. No row comes up behind it.']],
  },
  shade: {
    battle: 1, name: 'Shadow of Evil', then: ['shinkai', 'thomas', 'mikhail', 'kaiser'], dark: 1, blade: 1, task: Umbra, own: SHADE, attacks: SHADE_ATTACKS, clips: shadeClips, stance: SH, style: { freq: 1.1, stride: .36, lean: 6 }, tune: TUNE.shade, opener: [[], ['sink', 'combo'], ['night', 'flurry']], special: 'night', fallback: 'lunge', counter: ['sink', 'sink', 'lunge'], aura: [1.2, .06, .10], glow: .16, warm: '#ff9a8a', eye: 1.9, arena: 'blaze',
    title: 'The House in Kansas', vs: '#3a0810', phases: [['It wears the armour of nobody', 'Shadow of Evil'], ['It cuts, and then its shadow cuts', 'The Echo'], ['The roof is almost gone', 'Last Night in Kansas']], win: ['', ''], lose: ['Nobody left the house', ['Skills die on its barrier. Fists, steel, throws and parries do not.', 'Every last cut leaves a red ghost behind. It repeats the blow a moment later: parry twice.', 'Fight it beside the burning walls. Once the fire has it there are no echoes, and it feels every blow.']],
  },
});
// The Beast in the Cell, battle 18: the Beast of Kansas, small, amber and shut in (cell.js). part: it only fits in its own cell. Its entrance, through the trapdoor, is its own camera (cell.js).
BOSSES.cell = {
  battle: 1, part: 1, then: ALLIES.map(id => 'sick_' + id), name: 'The Beast in the Cell', art: 'caged', focus: [.36, .52], figure: cagedFigure, own: CAGED, task: Cell, goal: 'Quiet the beast', attacks: CELL_ATTACKS, clips: cellClips, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.cell, girth: .9, opener: [['swipe', 'lunge'], ['cry']], special: 'cry', fallback: 'lunge', aura: [.55, .36, .02], warm: '#ffe08a', eye: 1.3, arena: 'oubliette',
  title: 'The Beast in the Cell', vs: '#3a2a06', phases: [['It does not want you here', 'The Beast in the Cell'], ['The chain gives way', 'Despair']], win: ['', ''], lose: ['Nobody comes down here', ['Its cry goes round the whole room: dodge through the ring, or shut its mouth with a heavy blow before it lets go.', 'Gold glints can be parried: the claws and the jaws. The rush, the leap and the tails cannot.', 'Mash any attack to shake off the daze.']],
};
// The second part of battle 18 (turned.js): whoever was waiting comes down sick. One entry per hero, with a figure of its own.
for (const id of ALLIES) { const name = id[0].toUpperCase() + id.slice(1); BOSSES['sick_' + id] = {
  battle: 1, part: 1, spared: 1, hero: id, name: `${name}, Sick`, art: id, figure: turnedFigure(id), own: SICK, blade: 1, task: Turned, goal: 'Bring him back', attacks: TURNED_ATTACKS, clips: turnedClips, stance: HATCHET, style: { freq: 1.6, stride: .37, lean: 16 }, tune: TUNE.turned, opener: [['chops'], ['fist']], special: 'fist', fallback: 'chops', aura: [.08, .55, .04], glow: .12, warm: '#d8ffb0', eye: 1.55, arena: 'oubliette',
  title: 'The Beast in the Cell', vs: '#10260a', phases: [['Something in him is not him', `${name}, Sick`], ['The fever takes him', 'Green Eye']], win: ['', ''], lose: ['Nobody comes down here', ['The axe can be parried. The green fist and the blow on the floor cannot: get out of the way.', 'When the cough takes him he is wide open.', 'Parry the last chop of a string: it opens him for the riposte.']],
}; }
// The Beast of Kansas. figure: a body of its own instead of a fighter's (characters/beast.js). part: it only fits in its own harbour, so the duel lists leave it out. ult: the scene of the heroes' ultimate, for something this large.
BOSSES.beast = {
  battle: 1, part: 1, name: 'The Beast', then: ['citizen', 'citizena', 'heart', 'martie'], legs: ['within'], focus: [.36, .52], figure: beastFigure, ult: colossus, own: BEAST, big: 3, task: Harbour, goal: 'Drive it back from the harbour', attacks: BEAST_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.beast, opener: [[], ['mist', 'hammer'], ['ray', 'pounce'], ['spears', 'ray']], special: 'ray', fallback: 'slam', aura: [1.6, .2, .1], warm: '#ffb07a', eye: 8, arena: 'harbour',
  title: 'The Beast of Kansas', vs: '#5a0c10', phases: [['It feeds on suffering', 'The Beast of Kansas'], ['It has your scent', 'The Circling Mist'], ['The tower is down', 'Red Light'], ['Nothing is left standing', 'The Sky of Blood']], win: ['', ''], lose: ['The harbour is lost', ['Gold claws can be parried. What it puts on the ground can be struck: a hand, its head, a tail.', 'Break its guard and the hook goes over its back: strike the spine, and dodge or parry the tails as the ring closes.', 'It learns the move you repeat, and it grows with every person it hurts. Stand over the ones it reaches for.', 'The red light moves. Dodge through it as the ring closes. Its head falls when the fire is spent.']],
};
// The Buried Prison. shade: its figure is drawn as a black shape, and art names the folder with its pictures, because nobody has seen him yet. Then Module T himself, turned.
Object.assign(BOSSES, {
  prison: {
    battle: 1, part: 1, cold: 1, name: 'The Prisoner', fig: 'cronos', art: 'prison', shade: 1, focus: [.49, .11], then: ['x09', 'depths'], legs: ['den', 'abyss'], task: Descend, attacks: {}, clips: bossClips, stance: BS, style: { freq: 1.2, stride: .36, lean: 8 }, tune: {}, opener: [[]], aura: [0, 0, 0], warm: '#cfe0ff', eye: 1.6, arena: 'prison',
    title: 'The Buried Prison', vs: '#1d2436', phases: [['Seven turns down', 'The Buried Prison']], win: ['', ''], lose: ['The dark keeps you', ['Read the walls of the cells before you touch the levers. When two eyes flash gold, parry.']],
  },
  eclipse: {
    battle: 1, name: 'The Icebound', fig: 'rimeguard', focus: [.5, .18], own: RIME, big: 1.25, girth: .7, then: ['camp', 'hooded', 'citizen', 'citizena'], legs: ['warcamp'], task: Pit, goal: 'Get his door out of the way', attacks: RIME_ATTACKS, clips: rimeClips, stance: RS, style: { freq: 1.0, stride: .40, lean: 5 }, tune: TUNE.rimeguard, opener: [[], ['quake', 'drive']], special: 'quake', fallback: 'crush', aura: [.10, .9, 1.5], warm: '#d8f4ff', eye: 2.1, wide: 1.5, arena: 'icemine',
    title: 'Breach of the Eclipse', vs: '#1c5a8a', phases: [['Something sleeps in the ice', 'The Icebound'], ['The cold gets up with him', 'Hoarfrost']], win: ['', ''], lose: ['Frozen where you stood', ['His door stops everything from the front. Parry the last blow of a string and his arm swings wide.', 'He turns slowly. Get behind him, and one blow is enough to open his guard.', 'When he bends behind the door he is about to run. Step off the line and let the rock stop him.']],
  },
  camp: {
    battle: 1, part: 1, name: "Archduke's Soldiers", fig: 'trooper', art: 'trooper', then: ['citizen', 'citizena'], task: Camp, goal: 'Hold until the eclipse', attacks: TROOP_ATTACKS, clips: trooperClips, stance: TRS, style: { freq: 1.45, stride: .38, lean: 9 }, tune: TUNE.camp, opener: [[]], special: 'chop', fallback: 'sweep', aura: [.2, 1.0, 1.4], warm: '#d8f4ff', eye: 1.6, arena: 'warcamp',
    title: 'Breach of the Eclipse', vs: '#2a5a78', phases: [['Hold until the eclipse', 'The Camp']], win: ['The camp holds', ''], lose: ['The camp is overrun', ['Stay near a fire: the cold slows you and then it bites. A glaive in the snow plants a circle of it, so step out.']],
  },
  hooded: {
    battle: 1, name: 'The Hooded One', fig: 'hooded', focus: [.5, .18], own: HOOD, then: ['citizen', 'citizena'], task: Rift, goal: 'Listen to the clocks', attacks: HOOD_ATTACKS, clips: hoodClips, stance: HOS, style: { freq: 1.5, stride: .38, lean: 12 }, tune: TUNE.hooded, opener: [[], ['many'], ['slits']], special: 'still', fallback: 'cross', counter: ['heel', 'drop', 'many'], aura: [.16, .9, 1.3], glow: .10, warm: '#c8f0ff', eye: 1.6, arena: 'warcamp',
    title: 'Breach of the Eclipse', vs: '#231a4a', phases: [['He came for the hour', 'The Hooded One'], ['Which of them is breathing?', 'Four Hoods'], ['Nothing stays on the ground', 'The Open Breach']], win: ['', ''], lose: ['Your hour is his', ['When the clocks run, count three ticks. On the third he is behind you: parry, or leave the circle.', 'Only the real one shines gold. When he takes a hostage, lower your guard, and be ready for your own back.', 'Run from the breach when it pulls. A gold line shows where he will come out: parry the last one and he is yours.']],
  },
  x09: {
    battle: 1, name: 'Module T', focus: [.39, .2], own: X09, big: 1.3, girth: .75, then: ['prison'], task: Unbound, goal: 'Lead his charge into the chains', attacks: X09_ATTACKS, clips: x09Clips, stance: XS, style: { freq: 1.15, stride: .46, lean: 8 }, tune: TUNE.x09, opener: [[], ['roar', 'charge'], ['hunt']], special: 'hunt', fallback: 'charge', aura: [1.6, .10, .07], warm: '#ff9a80', eye: 2.3, wide: 1.7, arena: 'den',
    title: 'The Buried Prison', vs: '#3a0f12', phases: [['Nothing holds him now', 'Module T'], ['A red light that is not his', 'X09'], ['The beast wants out', 'Borrowed Fury']], win: ['', ''], lose: ['The bottom of the prison', ['He runs in a straight line. Stand so that a chain lies on it: the line turns gold.', 'When he roars, leave the red circles and roll through the wave.', 'Three charges, one after the other. Dodge to the side, never backwards, and keep a chain for the last.']],
  },
  /** the same Shadow as in Kansas (shade), with empty hands */
  depths: {
    battle: 1, name: 'Shadow of Evil', fig: 'shade', dark: 1, own: DEPTHS, task: Brink, goal: 'Stay away from the edge', attacks: DEPTHS_ATTACKS, clips: gripClips, stance: SHB, style: { freq: 1.3, stride: .40, lean: 9 }, tune: TUNE.depths, opener: [[], ['hammer', 'behind'], ['swarm', 'grasp']], special: 'swarm', fallback: 'behind', counter: ['reap', 'behind', 'grasp'], aura: [1.2, .06, .10], glow: .16, warm: '#ff9a8a', eye: 1.9, arena: 'abyss',
    title: 'The Buried Prison', vs: '#2a0610', phases: [['It came down before you', 'Shadow of Evil'], ['Less ground to stand on', 'The Open Rim'], ['It is behind you', 'Three Shadows']], win: ['', ''], lose: ['A long way down', ['Its last blow throws you: parry it, or keep the middle of the platform behind you.', 'When it jumps, leave the red circle. It stays bent over its own fists for a moment: strike then.', 'When the ring closes on you, dodge. If it takes your throat, mash before it opens its hand.']],
  },
});
// Akademia (chapter `hour`). Its first part has no boss: three kinds of the possessed share the courtyard (akademia.js). akademia is the one with the scythe and gives the battle its name.
Object.assign(BOSSES, {
  akademia: {
    battle: 1, part: 1, name: 'Possessed Pupil', fig: 'pupil', then: ['lancer', 'cultist', 'headmaster', 'engine', 'shinkai', 'thomas', 'mikhail'], legs: ['study', 'stadium'], task: Assault, attacks: PUPIL_ATTACKS, clips: scytheClips, stance: SS, style: { freq: 1.45, stride: .38, lean: 12 }, tune: TUNE.akademia, opener: [[]], special: 'harvest', fallback: 'reap', aura: [.7, .1, 1.0], warm: '#e8c0ff', eye: 1.55, arena: 'akademia',
    title: 'Akademia', vs: '#3a1452', phases: [['The school on the hill', 'The courtyard']], win: ['', ''], lose: ['Class is not dismissed', ['A scythe reaches wide: parry it, or step back past its end. A lance only reaches straight ahead: step to the side. Red circles cannot be parried.']],
  },
  // second part: the same Azazel as in the tower and in Kansas, in the headmaster's room (headmaster.js). Only reached from the courtyard
  headmaster: {
    battle: 1, part: 1, name: 'Azazel', fig: 'azazel', blood: 1, task: Tyranny, attacks: HEADMASTER_ATTACKS, clips: { ...azazelClips, spikes: azazelClips.roots, pyre: azazelClips.hunt, hurl: azazelClips.hunt, deluge: { ...azazelClips.choir, dur: 3.4 } }, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.headmaster, opener: [[], ['hurl', 'pyre'], ['deluge', 'pyre']], special: 'deluge', fallback: 'mist', counter: ['bloom', 'mist', 'hurl'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'study',
    title: 'Akademia', vs: '#5a0a18', phases: [['The headmaster’s room', 'Azazel'], ['He takes what you were given', 'No Gifts'], ['The roof is gone', 'Red Rain']], win: ['', ''], lose: ['Class is over', ['Inside the salt line he cannot reach you with his hands, and the blood breaks on it. It does not last.', 'When he takes your gifts, light the five candles: stand by one and press grab. The star gives everything back.', 'A circle that closes under your feet is a hand: leave it. The serpent of fire can be parried back at him.']],
  },
  // the end: Cronos half machine, in the stadium, with the gate and the towers (judgement.js). Only reached from the headmaster's room
  engine: {
    battle: 1, part: 1, name: 'Cronos', fig: 'engine', focus: [.5, .2], big: 1.6, girth: .9, task: Judgement, goal: 'Stop all three', attacks: ENGINE_ATTACKS, clips: { ...engineClips, cogs: engineClips.volley, grind: engineClips.slam, rain: engineClips.six }, stance: BS, style: { freq: .8, stride: .5, lean: 6 }, tune: TUNE.engine, opener: [['cogs'], ['grind', 'folds'], ['rain', 'siege']], special: 'rain', fallback: 'fold', counter: ['slam', 'folds', 'grind'], aura: [.9, .12, 1.2], glow: .1, warm: '#e8b0ff', eye: 4.0, wide: 2.2, arena: 'stadium',
    title: 'Akademia', vs: '#2c0c4a', phases: [['The stadium, under the open gate', 'The Engine'], ['The wheels are loose', 'Grinding Hour'], ['Out of time', 'The Last Hour']], win: ['', ''], lose: ['The gate judges', ['Three things at once: him, the gate and the chains. Strike a lit rod to drain the gate before it fills.', 'Each tower you open stops feeding him, gives life back and strikes at him by itself.', 'A red line is a wheel about to cross it: step aside. Gears he throws can be parried back.']],
  },
  lancer: {
    battle: 1, part: 1, name: 'Possessed Lancer', fig: 'pupilb', attacks: LANCER_ATTACKS, clips: lanceClips, stance: LS, style: { freq: 1.45, stride: .38, lean: 10 }, tune: TUNE.lancer, opener: [[]], special: 'ram', fallback: 'thrust', aura: [.7, .1, 1.0], warm: '#e8c0ff', eye: 1.5, arena: 'akademia',
    title: 'Akademia', vs: '#3a1452', phases: [['The school on the hill', 'The courtyard']], win: ['', ''], lose: ['Class is not dismissed', ['A lance only reaches straight ahead: step to the side. When it glows red as it charges, dodge across it.']],
  },
  cultist: {
    battle: 1, part: 1, name: 'Hooded', fig: 'cultist', blade: 1, attacks: HOODED_ATTACKS, clips: nightClips, stance: NS, style: { freq: 1.2, stride: .34, lean: 6 }, tune: TUNE.cultist, opener: [[]], special: 'fang', fallback: 'strings', aura: [.1, 1.0, .5], warm: '#d8ffe8', eye: 1.75, arena: 'akademia',
    title: 'Akademia', vs: '#0c3a24', phases: [['The school on the hill', 'The courtyard']], win: ['', ''], lose: ['Class is not dismissed', ['The black sword comes three times, the last one heavy: parry it. When it is driven into the ground, leave the circle.']],
  },
});
/** Castle Machiavelli: combat/castle.js. castle: the guards of the dungeons, claw: what they keep in the last cell */
Object.assign(BOSSES, {
  castle: {
    battle: 1, part: 1, name: 'Castle Guard', fig: 'soldier', focus: [.5, .13], then: ['claw', 'muster', 'bruce', 'alkor', 'agouro'], extras: ['alice', 'alicef'], legs: ['dome', 'crypt', 'gallery'], task: Ward, attacks: PIKE_ATTACKS, clips: halberdClips, stance: HS, style: { freq: 1.45, stride: .36, lean: 7 }, tune: TUNE.castle, opener: [[]], special: 'chop', fallback: 'thrust', aura: [.5, .45, .8], warm: '#e8e0ff', eye: 1.6, arena: 'dungeon',
    title: 'Castle Machiavelli', vs: '#2a2440', phases: [['Under the castle, at night', 'The Dungeons']], win: ['', ''], lose: ['The castle keeps you', ['Their halberds reach far and come back slowly. Turn the point aside, step in, and stay close.']],
  },
  muster: {
    battle: 1, part: 1, name: 'Castle Soldier', fig: 'soldier', focus: [.5, .13], task: Muster, attacks: PIKE_ATTACKS, clips: halberdClips, stance: HS, style: { freq: 1.45, stride: .36, lean: 7 }, tune: TUNE.muster, opener: [[]], special: 'chop', fallback: 'thrust', aura: [.5, .55, .9], warm: '#e8e8ff', eye: 1.6, arena: 'dome',
    title: 'Castle Machiavelli', vs: '#1e2248', phases: [['Under the glass, at midnight', 'The Hall of the Dome']], win: ['', ''], lose: ['The hall keeps you', ['They come through the two open arches, never more than three. Keep the others behind the one you fight.']],
  },
  bruce: {
    battle: 1, name: 'Bruce', focus: [.5, .14], own: BRUCE, blade: 1, task: Duelist, attacks: BRUCE_ATTACKS, clips: bruceClips, stance: BRS, style: { freq: 1.75, stride: .42, lean: 10 }, tune: TUNE.bruce, opener: [['three', 'knives'], ['signal', 'twice']], special: 'signal', fallback: 'line', aura: [.6, .75, 1.3], warm: '#dfe8ff', eye: 1.55, arena: 'dome',
    title: 'Castle Machiavelli', vs: '#1b2350', phases: [['The sword of the prince', 'Bruce'], ['Two fingers up', 'The yard answers']], win: ['Smoke, and nobody in it', 'He left his place at the door empty.'], lose: ['Cold eyes', ['When the smoke hides him, stop and look: a glint and a clear note show where he comes from. Parry there.', 'A knife that is parried goes back to him. On the floor, leave the red lines before the spears arrive.']],
  },
  agouro: {
    battle: 1, name: 'Prince Agouro', focus: [.5, .12], own: AGOURO, blade: 1, extras: ['alice', 'alicef', 'alkor'], legs: ['crypt', 'gallery'], task: Omen, goal: 'Get to Alice and cut the thread', attacks: AGOURO_ATTACKS, clips: agouroClips, stance: AGS, style: { freq: 1.55, stride: .42, lean: 12 }, tune: TUNE.agouro, opener: [['wings', 'feathers'], ['storm', 'flock']], special: 'storm', fallback: 'wings', aura: [.7, .5, 1.3], warm: '#ece6ff', eye: 1.75, arena: 'crypt',
    title: 'Castle Machiavelli', vs: '#1a1230', phases: [['An omen in black and white', 'Prince Agouro'], ['Nobody at his back', 'Without her']], win: ['The omen came true', 'It was about him.'], lose: ['The thread holds', ['While the thread is there he cannot fall. Beat down the guard of Alice, then press as each ring closes.', 'When she lifts her hands, dodge as the ring shuts. If she has you, press anything as fast as you can.']],
  },
  alkor: {
    battle: 1, name: 'Alkor', focus: [.5, .14], own: ALKOR, blade: 1, task: Crypt, goal: 'Put out the four lights', attacks: ALKOR_ATTACKS, clips: alkorClips, stance: ALS, style: { freq: 1.5, stride: .36, lean: 5 }, tune: TUNE.alkor, opener: [['bolts', 'stars'], ['rush', 'cuts']], special: 'drink', fallback: 'bolts', aura: [.9, .6, 1.4], warm: '#ece6ff', eye: 1.5, arena: 'crypt',
    title: 'Castle Machiavelli', vs: '#22123a', phases: [['A prince and what he feeds', 'Alkor'], ['He stops pretending', 'The hidden sword']], win: ['The prince falls silent', 'The skull has closed its mouth.'], lose: ['It drank you dry', ['Strike the four lights: each one that goes out takes some back from the skull, and all four together empty it. When it is full, run to the wall.', 'If the wand drops, parry: the sword comes a moment later. Out go the lights, down comes the bar.']],
  },
  claw: {
    battle: 1, name: 'The Turnkey', focus: [.5, .2], own: TURNKEY, big: 1.15, girth: .35, task: Turnkey, goal: 'Do not let it take your weapon', attacks: TURNKEY_ATTACKS, clips: clawClips, stance: CS_, style: { freq: 1.2, stride: .44, lean: 8 }, tune: TUNE.claw, opener: [[], ['frenzy']], special: 'roar', fallback: 'pounce', aura: [1.0, .75, .15], warm: '#ffe6a0', eye: 1.9, wide: 1.4, arena: 'dungeon',
    title: 'Castle Machiavelli', vs: '#3a3a18', phases: [['Nobody has the key', 'The Turnkey'], ['Bare hands', 'It has your weapon']], win: ['The last cell is empty', 'It went down holding nothing.'], lose: ['The last cell', ['When its arms open wide, leave the red circle: they shut on your weapon.', 'Without a weapon you still have your hands. Hit it and it lets go.']],
  },
});
/** Battle of the Dragons: combat/trent.js */
BOSSES.trent = { name: 'Trent', ...TRENT }; BOSSES.wyrm = { name: 'The Black Dragon', part: 1, ...WYRM }; BOSSES.fallen = { name: 'Trent', part: 1, ...KEEP }; // the second part, in the air: combat/sky.js; the last, in the ruins: combat/keep.js
/** combat/trickster.js. secret: only in Duel, and only once the whole campaign is beaten (ui/front.js) */
BOSSES.trickster = {
  secret: 1, name: 'The Trickster', focus: [.55, .2], own: TRICKSTER, task: Mischief, spared: 1, then: ['shinkai', 'thomas', 'mikhail', 'omega', 'shade', 'trovao', 'guard', 'hunter', 'trent'], attacks: TRICKSTER_ATTACKS, clips: tricksterClips, stance: HSTANCES.sword, style: { freq: 2.1, stride: .42, lean: 16 }, tune: { phaseHp: [1900, 2200, 2600], gap: [[.45, .8], [.3, .6], [.18, .42]], rate: [1, 1.1, 1.2] }, opener: [[], [], []], aura: [.5, 1.3, 1.1], warm: '#d8fff4', eye: 1.6, arena: 'village',
  title: 'The Trickster', vs: '#4a2386', phases: [['Guess who!', 'The Trickster'], ['Now it gets silly', 'Bag of Tricks'], ['Rules are for other people', 'Toon Force']], win: ['Curtain', 'The Trickster takes a bow and leaves in a puff of confetti. He will be back. He always is.'], lose: ['Pranked', ['He changes weapon all the time: read the glint, not the toy. Gold can be parried, red circles cannot.', 'Frozen? Mash attack to break out sooner. Reversed? Trust your feet, not your thumbs.', 'Watch the floor: banana peels stay, and the anvil falls where the circle is.']],
};
/** what is inside the Beast: combat/within.js. It is reached only from the capture, never chosen */
BOSSES.heart = {
  battle: 1, part: 1, name: 'The Heart', art: 'beast', focus: [.36, .52], figure: heartFigure, own: HEART, big: 1.6, attacks: HEART_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.within, opener: [['veins', 'lash']], special: 'pulse', fallback: 'lash', aura: [1.6, .2, .1], warm: '#ffb07a', eye: 3, arena: 'within',
  title: 'The Beast of Kansas', vs: '#3a0610', phases: [['It dies only from within', 'Its Heart']], win: ['', ''], lose: ['It keeps you', ['Cut the three roots, then strike the heart. Gold lashes thrown back cut deep.']],
};
/** The Hunts: combat/hunts/ */
Object.assign(BOSSES, HUNTS);
/** the open world: combat/wild/ */
Object.assign(BOSSES, WILD);
/** The Frontier: combat/frontier.js */
Object.assign(BOSSES, FRONTIER);
/** the Tournament of the Coliseum: combat/coliseum.js */
Object.assign(BOSSES, COLISEUM);
/** Gadreel: combat/gadreel.js */
Object.assign(BOSSES, GADREEL);
/** The Red Giant: combat/redgiant.js */
Object.assign(BOSSES, REDGIANT);
/** staggers, throws and falls are the same for every boss, but start and end in his own stance */
// Appel-Kai. Its first part has no boss: the men the marksman's master has taken out of the crowd (parade.js, squad.js) share this entry.
Object.assign(BOSSES, {
  procession: {
    battle: 1, part: 1, cold: 1, name: 'The Possessed', fig: 'thrall', focus: [.46, .25], legs: ['roofs', 'belfry'], then: ['regent', 'marksman', 'ilyan', 'citizen', 'citizena', 'shinkai', 'thomas', 'mikhail'], task: Parade, attacks: GUARD_ATTACKS, clips: guardClips, stance: GS, style: { freq: 1.5, stride: .38, lean: 9 }, tune: TUNE.parade, opener: [[]], special: 'slam', fallback: 'swing', aura: [.5, .2, 1.0], warm: '#ffd8b0', eye: 1.55, arena: 'kai',
    title: 'Appel-Kai', vs: '#14565c', phases: [['Appel-Kai', 'The Parade']], win: ['', ''], lose: ['The parade ends here', ['Stand on the gold ring between the marksman and the car, and parry as it closes. A man who walks up to the car is stopped by any blow.']],
  },
  // the last part: the man himself. prop: what he is armed with, over the weapon of his model. own: he does not leave when he gives up, the task takes him from there
  marksman: {
    battle: 1, name: 'The Marksman', prop: 'rifle', then: ['ilyan', 'regent'], own: { leave() { } }, task: Tower, goal: 'Free him', attacks: MARKSMAN_ATTACKS, clips: marksmanClips, stance: MKS, style: { freq: 1.45, stride: .38, lean: 9 }, tune: TUNE.marksman, opener: [['shot'], ['shades', 'volley']], special: 'ricochet', fallback: 'lunge', counter: ['step', 'sweep', 'step'], aura: [.55, .15, 1.2], warm: '#d8c0ff', eye: 1.75, arena: 'belfry',
    title: 'Appel-Kai', vs: '#3a1a5a', phases: [['Under the clock', 'The Marksman'], ['Something else looks out', 'The Other Hand']], win: ['', ''], lose: ['The clock runs on', ['Parry a gold shot and it goes back to him. A heavy blow while he aims spoils it.', 'Keep moving when the shadows gather underfoot, and stay off the lines when the air fills with shots.']],
  },
});
for (const k in BOSSES) { const B = BOSSES[k]; B.clips = { ...B.clips, ...reactClips(B.stance, !!B.stance.arm) }; }
