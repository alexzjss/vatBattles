// One entry per boss: how it moves, what it does and what ends the fight. Models, names and portraits live in fighters/<id>/.
import { PIKE_ATTACKS, TURNKEY_ATTACKS, TURNKEY, Ward, Turnkey } from './castle.js'; import { halberdClips, HS } from '../anim/halberdClips.js'; import { clawClips, CS_ } from '../anim/clawClips.js'; import { BRUCE_ATTACKS, BRUCE, Muster, Duelist } from './hall.js'; import { bruceClips, BRS } from '../anim/bruceClips.js';
import { CRONOS } from './hour.js'; import { BEAST_ATTACKS, BEAST } from './beast.js'; import { HEART, HEART_ATTACKS } from './within.js'; import { heartFigure } from '../characters/heart.js'; import { Harbour } from './suffering.js'; import { beastFigure } from '../characters/beast.js'; import { colossus } from './colossus.js'; import { ATTACKS } from './attacks.js'; import { OMEGA_ATTACKS } from './omega.js'; import { bossClips, BS } from '../anim/bossClips.js'; import { omegaClips, OS } from '../anim/omegaClips.js'; import { TROVAO_ATTACKS } from './trovao.js'; import { Flight, RIDER } from './slash.js'; import { trovaoClips, TS, RIDE, charlieMoves } from '../anim/trovaoClips.js'; import { reactClips } from '../anim/reactClips.js'; import { TUNE } from './tuning.js'; import { RITUAL_ATTACKS, Ritual } from './ritual.js'; import { AZAZEL_ATTACKS, Reaping } from './azazel.js'; import { ONE_ATTACKS, Reign } from './one.js'; import { oneClips, OS1 } from '../anim/oneClips.js'; import { GUARD_ATTACKS, Square } from './square.js'; import { guardClips, GS } from '../anim/guardClips.js'; import { Approach } from './kansas.js'; import { REAPER_ATTACKS, LongTable } from './reaper.js'; import { reaperClips } from '../anim/reaperClips.js'; import { SHADE_ATTACKS, SHADE, Umbra } from './shade.js'; import { shadeClips, SH, SHB } from '../anim/shadeClips.js'; import { azazelClips, AS } from '../anim/azazelClips.js'; import { NEUTRAL, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { GUARDIAN_ATTACKS, GUARDIAN, Binding } from './guardian.js'; import { guardianClips, GS as GUS } from '../anim/guardianClips.js'; import { CRONO_ATTACKS, Stardust } from './crono.js'; import { cronoClips } from '../anim/cronoClips.js'; import { MAMON_ATTACKS, MAMON, Contempt } from './mamon.js'; import { mamonClips, MS } from '../anim/mamonClips.js'; import { TRENT } from './trent.js'; import { WYRM } from './sky.js'; import { KEEP } from './keep.js'; import { Descend } from './prison.js'; import { X09, X09_ATTACKS, Unbound } from './x09.js'; import { DEPTHS, DEPTHS_ATTACKS, Brink } from './depths.js'; import { gripClips } from '../anim/gripClips.js'; import { x09Clips, XS } from '../anim/x09Clips.js';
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
/** Castle Machiavelli: combat/castle.js. castle: the guards of the dungeons, claw: what they keep in the last cell */
Object.assign(BOSSES, {
  castle: {
    battle: 1, part: 1, name: 'Castle Guard', fig: 'soldier', focus: [.5, .13], then: ['claw', 'muster', 'bruce'], legs: ['dome'], task: Ward, attacks: PIKE_ATTACKS, clips: halberdClips, stance: HS, style: { freq: 1.45, stride: .36, lean: 7 }, tune: TUNE.castle, opener: [[]], special: 'chop', fallback: 'thrust', aura: [.5, .45, .8], warm: '#e8e0ff', eye: 1.6, arena: 'dungeon',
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
  claw: {
    battle: 1, name: 'The Turnkey', focus: [.5, .2], own: TURNKEY, big: 1.15, girth: .35, task: Turnkey, goal: 'Do not let it take your weapon', attacks: TURNKEY_ATTACKS, clips: clawClips, stance: CS_, style: { freq: 1.2, stride: .44, lean: 8 }, tune: TUNE.claw, opener: [[], ['frenzy']], special: 'roar', fallback: 'pounce', aura: [1.0, .75, .15], warm: '#ffe6a0', eye: 1.9, wide: 1.4, arena: 'dungeon',
    title: 'Castle Machiavelli', vs: '#3a3a18', phases: [['Nobody has the key', 'The Turnkey'], ['Bare hands', 'It has your weapon']], win: ['The last cell is empty', 'It went down holding nothing.'], lose: ['The last cell', ['When its arms open wide, leave the red circle: they shut on your weapon.', 'Without a weapon you still have your hands. Hit it and it lets go.']],
  },
});
/** Battle of the Dragons: combat/trent.js */
BOSSES.trent = { name: 'Trent', ...TRENT }; BOSSES.wyrm = { name: 'The Black Dragon', part: 1, ...WYRM }; BOSSES.fallen = { name: 'Trent', part: 1, ...KEEP }; // the second part, in the air: combat/sky.js; the last, in the ruins: combat/keep.js
/** what is inside the Beast: combat/within.js. It is reached only from the capture, never chosen */
BOSSES.heart = {
  battle: 1, part: 1, name: 'The Heart', art: 'beast', focus: [.36, .52], figure: heartFigure, own: HEART, big: 1.6, attacks: HEART_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.within, opener: [['veins', 'lash']], special: 'pulse', fallback: 'lash', aura: [1.6, .2, .1], warm: '#ffb07a', eye: 3, arena: 'within',
  title: 'The Beast of Kansas', vs: '#3a0610', phases: [['It dies only from within', 'Its Heart']], win: ['', ''], lose: ['It keeps you', ['Cut the three roots, then strike the heart. Gold lashes thrown back cut deep.']],
};
/** staggers, throws and falls are the same for every boss, but start and end in his own stance */
for (const k in BOSSES) { const B = BOSSES[k]; B.clips = { ...B.clips, ...reactClips(B.stance, !!B.stance.arm) }; }
