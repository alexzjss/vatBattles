// Every number that shapes game feel lives here. See docs/TUNING.md. Times are seconds, distances metres.
export const TUNE = {
  /** light versions of the bodies (characters/lod.js): beyond `far` metres from the camera half the triangles, back to all under `near` */
  lod: { far: 7.5, near: 6.5 },
  // blows announced before they land (closing ring, gold glint, warning sound, red ring round him). Off: they are learnt by watching him
  tells: false,
  // The difficulty of the base game on top of DIFF, the author's choice. gap: share of an enemy's pauses that is left. rate: how much faster his attacks run. team: share more life a boss has for each partner on the field.
  // flask: doses, share of health one gives back (to the drinker alone), seconds to drink it, when it takes effect, pace walking while drinking. ally: what a partner's blow is worth, on the life bar and on the guard bar;
  // hurt: share of a blow he takes; far: metres he waits at while the other one is in; rest: seconds between two goes. low: share of health under which a boss goes for him. swap: chance of changing mark between two blows.
  hard: { gap: .65, rate: 1.1, team: .3, flask: { n: 1, heal: .35, time: 1.4, at: 1.05, pace: 2 }, ally: { dmg: .2, bond: .28, post: .2, hurt: 1, hurtBond: .67, far: 6.5, rest: [.8, 1.8] }, low: .35, finish: .75, swap: .45 },
  // grabs (struggle.js). rate: presses a second it takes before the enemy's strength, never above top. slip: what is lost per second, against each grab's own.
  // tire: the last presses are worth less than the first. squeeze: now and then he tightens: how often, for how long, how much faster it slips and how little a press is worth then.
  struggle: { rate: 6.1, top: 7.5, slip: 1.25, tire: .3, squeeze: { every: [.8, 1.5], for: .34, slip: 2.4, press: .55 } },
  // blade lock (duel.js): a heavy blow that meets one of his. A pulse closes every `pulse` seconds; a press inside from..to (1 = on the mark) pushes, outside it gives ground. drift: what he takes a second.
  lock: { cool: 14, meet: .22, pulse: .72, from: .76, to: 1.18, push: .18, miss: .08, drift: .06, time: 6, dmg: 80, posture: 45, lose: 16 },
  // getting up (duel.js): once a fight, on falling. time: seconds to do it, slip: lost per second, hp: share of health he stands up with, safe: seconds untouchable.
  rise: { wait: .9, time: 5, slip: .2, hp: .3, safe: 2.2 },
  // clash of powers (duel.js). rate: presses a second that hold him, before his strength; stage: more per phase of his; creep: more for each second it lasts; surge: he lunges now and then.
  clash: { rate: 5.7, top: 7, stage: .25, creep: .012, surge: { every: [1.0, 1.7], for: .34, push: 1.9 } },
  input: { buffer: .20, stickDeadzone: .18, stickOuter: .95, triggerThreshold: .35 },
  parry: {
    perfect: .128,       // press this long (or less) before impact = Perfect Parry
    guard: .32,          // up to here = partial block (chip damage)
    late: .045,          // grace AFTER impact in which a parry still counts
    recover: .34,        // whiffed parry lock-out
    spamWindow: .50, spamScale: .55,   // re-pressing within spamWindow shrinks the perfect window
    chip: .35, aura: 8, riposteWindow: 1.0,
  },
  // iEnd: untouchable until here, the rest of the step can be hit. slip: only a blow met this early slows time
  // again: dodging over and over. rest: seconds without a dodge until he is fresh again, guard: what each one in a row leaves of the protection, cost: extra stamina for each, max: how many count, least: it never protects for less than this
  dodge: { time: .52, coil: .16, dist: 2.95, iStart: .0, iEnd: .14, cancel: .42, slip: .08, perfectSlow: .32, perfectSlowFor: .38, again: { rest: 1.0, guard: .75, cost: .25, max: 3, least: .06 } },
  // accel, brake: how quickly he gets to speed and how quickly he stops. turn: radians per second his body turns, standing; turnRun: at a full run.
  // curveFrom: faster than this he cannot change course on the spot: the way he is running swings round at curve radians per second. skid: braking from faster than this scrapes the floor.
  player: { hp: 100, run: 7.6, accel: 5, brake: 6, hurtInv: .75, turn: 12, turnRun: 7, curveFrom: 3, curve: 6, skid: 4.5 },
  // What the weapon weighs in the hand (the move set of it): how much the body loads and drives, how far the weapon runs on, how slowly he recovers and how hard the blow stops the picture and the camera.
  mass: { lance: 1.15, maul: 1.45, drill: 1.25, hatchet: 1.1, brawl: 1.1, sword: 1.05, katana: 1, sambo: 1, karate: .85, rapier: .75 },
  // after contact of a plain blow or a heavy one, how much slower he comes back to guard (times the mass of the weapon)
  recover: { light: .16, heavy: .26 },
  // coil: seconds crouched before he leaves the floor. up: speed of take-off. rise, fall: gravity going up and coming down. cap: fastest he falls.
  jump: { coil: .1, up: 9.7, rise: 28, fall: 44, cap: 30 },
  // a landing, from 0 (a hop) to 1 (a long fall). soft, hard: falling speeds at those ends. slow: share of speed lost. drag: seconds he stays heavy. sag: how far the camera drops, metres.
  land: { soft: 4, hard: 18, slow: .7, drag: .34, sag: .24 },
  // a blow that lands throws the lens along it, metres. thud: the camera drops.
  jolt: { light: .11, heavy: .28, hurt: .2, fov: 2 },
  // how far he is thrown when hit (speed, metres per second) by a light and by a heavy blow
  knock: { light: 9, heavy: 15.5 },
  // how an enemy gives under an ordinary blow, on top of whatever he is doing (spring speed, about 40 to a degree). big: share a giant still takes. back: how far the hero is thrown off a giant.
  flinch: { light: 240, heavy: 440, big: .22, back: 2.4 },
  // the blade meets something. seconds the drawing is held back and for how long: in flesh, and off a guard.
  bite: { light: [.035, .13], heavy: [.06, .2], block: [.1, .24] },
  // the ground under a giant's step: how far the view drops and how much it trembles
  stomp: { sag: .04, shake: .09 },
  // tired: below this stamina, or this share of health, it shows on him
  tired: { stamina: 45, hp: .35 },
  // a turn about at a run: faster than this, he plants a foot for that long before he goes back
  pivot: { speed: 5.2, time: .25, brake: 13 },
  // a heavy blow into nothing: seconds more before he recovers
  whiff: .24,
  // feet on the floor stay where they were put. most: metres a foot may trail before it lets go. fast: speed above which nothing is planted
  plant: { most: .26, fast: 9 },
  // the hero's aura: what he starts with, and what a plain blow, a heavy one or a shot gives back. Skills and ultimates give nothing; the rest comes from a perfect parry (parry.aura) or from charging (RULES.charge)
  aura: { start: 20, light: 1, heavy: 3, shot: 3 },
  // given: stretches the stops written on particular blows
  hitstop: { light: .085, heavy: .19, perfect: .14, perfectFinisher: .2, hurt: .155, riposte: .18, exec: .24, given: 1.5 },
  shake: { light: .27, heavy: .54, perfect: .38, slam: .65, hurt: .52, phase: .9 },
  // burst: how much of a combo he takes before he breaks free with an explosion (a light stagger counts 1, anything bigger 1.6)
  boss: { phaseHp: [2600, 3100, 3600], posture: 100, strikePosture: .5, postureDecay: 1.6, rate: [1, 1.08, 1.16], gap: [[.75, 1.15], [.5, .85], [.3, .6]], brokenFor: 4.4, brokenDmg: 1.4, tell: .44, burst: 3.5 },
  // How bosses think (mind.js). react: seconds until he answers what he sees, rest: between two answers, patience: how long you may keep away, wall: metres from the edge that count as cornered.
  // hold: he keeps a blow back before its tell, for so many seconds; odds: how often, dodger: how much more often against somebody who lives by dodging. feint: chance of breaking a blow off for another one, feinter: the same against a dodger.
  mind: { react: .26, rest: 1.6, patience: 1.5, wall: 2.6, hold: [.2, .5], odds: .3, dodger: .65, feint: .15, feinter: .40 },
  // Cronos turns the clock back once in his last hour. at: health at which he may, back: seconds he goes back, least and most: health it takes to be worth it and what it can return, end: when it is done (time in the attack), posture: what being stopped costs him.
  rewind: { at: .55, back: 9, least: 260, most: 1100, end: 3.0, posture: 34 },
  // A boss that learns. read: the count at which he has learned a move, by stage of the fight; each use in a row adds one (3.5 = he turns the fifth aside). other: what is left of that count when a different move is used, forget: what it loses per second.
  // fresh: extra damage for each different move among the last four. slip: how often he steps aside instead of blocking, answer: seconds until he strikes back.
  habit: { read: [3.5, 2.6, 2.4], other: .45, forget: .10, fresh: .05, slip: .4, answer: .18 },
  // The last breath (last.js). wake: seconds of the scene before it. open: seconds added to his open guard afterwards.
  last: { wake: 2.7, open: 2 },
  // Omega: one bar instead of three. The duel is won when it drops to winAt (0.3 = 30%). steps: bar levels where he changes phase.
  omega: { hp: 11000, winAt: .3, steps: [.78, .54], postureDecay: 2.6, strikePosture: .42, rate: [1.06, 1.14, 1.22], gap: [[.5, .85], [.32, .6], [.16, .4]], brokenFor: 3.6, tell: .38, rift: { r: 2.3, delay: .72, dmg: 17 }, lane: { w: 1.5, delay: .82, dmg: 16 }, mirror: { n: 4, at: 5.6, dmg: 320, posture: 48 } },
  // Charlie. hp: what brings him down the first time; more: how much harder each time; back: part of it he gets up with if nobody climbs. share: part of a blow that still reaches the rider. down: seconds on the ground, damage meanwhile.
  // size: how large he grows, high: how far the tower sinks. ride: time = seconds on his back, r = room to fight, dmg = damage up there, gust = seconds between turns, turn = how long one lasts, pull = metres per second it drags you.
  // hang: over the wing. grip: seconds pushed against the edge before he goes over; slip: lost per second (struggle.js); stomp: seconds until the first foot comes down and between feet; posture: what missing the hand costs the boss.
  slash: { hp: 1050, more: 1.25, back: .55, share: .5, down: { time: 5.5, dmg: 1.4 }, size: 4.6, high: 58, ride: { time: 24, r: 5.2, dmg: 1.25, gust: [5, 8], turn: 1.5, pull: 3.4 }, hang: { grip: .42, slip: .12, stomp: [2.1, 1.5], dmg: 11, posture: 24 } },
  // Ritual of Ouroboros. fill: how much of the bar fills per second while he is being hit (held), left alone for `calm` seconds (free) and chanting. push: bar lost per point of damage. snap: lost when a chant breaks,
  // which takes a heavy blow or `poise` damage. book: seconds between the serpents it sends by itself. diff: how much of the difficulty reaches the bar. fall: health lost going over the rim. below: seconds the ritual takes from zero once you fell and nobody holds it back.
  ritual: { hp: 9000, winAt: .3, steps: [.78, .54], postureDecay: 2.6, strikePosture: .42, fill: { held: 1 / 95, free: 1 / 58, chant: 1 / 16 }, calm: 2.5, push: 1 / 70000, snap: .06, poise: 40, book: [4.5, 7], diff: .4, fall: 12, below: 20, serpent: { v: 11, dmg: 11, turn: 1.15, turnFor: 1.2 } },
  // Azazel. weak: health he starts with when Omega was beaten. root: spikes from the floor. vein: what swims after your steps. choke: drain = health per second, hold = seconds until the slam.
  // Azazel's bells (while the choir sings). n, at: how many and how far from the middle; rings: seconds a bell draws the blood; fly: seconds a bell knocked off its rope takes to reach him; dmg: one burst under him; cut: bursts that end the choir.
  azazel: { hp: 8600, winAt: .35, steps: [.80, .58], weak: .8, postureDecay: 2.4, strikePosture: .44, rate: [1, 1.07, 1.14], gap: [[.55, .95], [.4, .75], [.25, .5]], brokenFor: 3.6, tell: .42, rift: { r: 1.4, delay: .7, dmg: 15 }, root: { r: 1.35, delay: .66, dmg: 14 }, vein: { v: 7.6, dmg: 13, turn: 2.3, life: 3.4 }, choke: { reach: 14, delay: 1.0, drain: 5, slam: 12, hold: 3.2, posture: 22 }, bell: { n: 3, at: 6.2, rings: 2.2, fly: .6, dmg: 130, cut: 3, posture: 34 } },
  // The House in Kansas. pace: how fast he walks through the wood, as a part of his run. look: seconds of the first view of the house.
  kansas: { pace: .62, look: 3.6 },
  // The walks before a battle. pace, look: as in Kansas. reach: metres from which a thing can be examined; leave: metres that close the card again; read: seconds it stays; skip: seconds the button is held to go straight to the fight.
  walk: { pace: 1, look: 3.4, reach: 2.1, leave: 3.6, read: 14, skip: .9 },
  // The Shadow of Evil. echo: seconds until the ghost of a cut repeats it, its damage. roof: seconds between falling pieces by phase, warning, radius, damage. wall: how near the burning walls hurt, how often, how much. lane: the cuts in the dark.
  // light: driven against the burning walls. near: metres, need: seconds there, time: seconds it stays weak (no echoes, damage x frail), again: seconds before it can burn once more.
  shade: { hp: 7600, winAt: .03, steps: [.72, .40], postureDecay: 2.3, strikePosture: .46, rate: [1, 1.08, 1.16], gap: [[.55, .95], [.4, .7], [.25, .5]], brokenFor: 3.6, tell: .40, rift: { r: 2, delay: .7, dmg: 14 }, lane: { w: 1.5, delay: .86, dmg: 14 }, echo: { delay: .62, dmg: 9 }, roof: { every: [[5, 7], [3.6, 5.2], [2.4, 3.8]], delay: 1.15, r: 1.45, dmg: 13 }, wall: { near: .85, every: .75, dmg: 2 }, light: { near: 1.7, need: .45, time: 9, again: 7, frail: 1.3, posture: 16 } },
  // Azazel at the long table. thorn, row, cage: spikes (radius, seconds of warning, damage); row.gap and row.step = metres and seconds from one to the next. chair: seconds in the air before it flies, speed.
  // dark: first and every = seconds until the lantern goes out, by phase; pace = how fast the hero tiptoes; creak = metres he may walk before a board gives him away; tread, stride = his steps; tell = warning; r = reach of the blow; max = longest. back = bar he gets back from a weak team attack.
  // room: what the hero does with the furniture. chair, lamp: damage thrown; v: speed; burn, fire, r: damage per tick, seconds and radius of a broken lamp; shield: spikes a flipped table stops.
  reaper: { hp: 8800, winAt: .22, steps: [.76, .48], postureDecay: 2.4, strikePosture: .44, rate: [1, 1.07, 1.14], gap: [[.6, 1.0], [.4, .75], [.25, .5]], brokenFor: 3.6, tell: .42, rift: { r: 1.4, delay: .7, dmg: 15 }, back: .36, thorn: { r: 1.2, delay: .7, dmg: 14 }, row: { r: .82, delay: .52, step: .055, gap: 1.35, dmg: 13 }, cage: { r: 2.3, delay: 1.05, dmg: 17 }, chair: { lift: .5, v: 14, dmg: 12 }, room: { chair: 75, lamp: 60, v: 20, posture: 9, burn: 13, fire: 5.5, r: 1.9, shield: 5, cool: .8 },
    dark: { first: 20, every: [[24, 30], [20, 26], [16, 22]], pace: .34, creak: 3.4, tread: .62, stride: 1.25, tell: .62, r: 1.5, dmg: 20, max: 9 } },
  // Breach of the Eclipse, the mine. block: share of a blow from the front that passes the door; dents: heavy blows until it gives; low: seconds it stays down; turn: how fast he turns, waiting and striking, radians per second.
  // run: aim = seconds he chooses a line, per phase, v = speed; crash: damage of the rock. lance: ice out of the floor. breath: len, w = how far and how wide.
  rimeguard: { hp: 4800, winAt: .02, steps: [.52], postureDecay: 1.6, strikePosture: .5, rate: [1, 1.1], gap: [[.7, 1.1], [.45, .8]], brokenFor: 4.4, brokenDmg: 1.3, tell: .5, block: .10, dents: 4, low: 5.2, turn: [1.7, 2.5], crash: 260, run: { aim: [1.15, .95], lock: .34, v: 15.5, w: 2.3, dmg: 18 }, lance: { r: 1.05, delay: .5, dmg: 10 }, breath: { len: 9.5, w: 3.4, time: 1.05, dmg: 7 } },
  // The camp. waves: soldiers of each wave; at: how many at once; span: seconds of each; fast: how much faster the sky moves over an empty field; gang: how many may leave the hero at once; calm: seconds between two of them.
  // tower.blow: share of the tower one stroke takes. zone: a circle of cold (fill = bar per second). air: cold without a circle, per wave. bite: a full bar. fire: warm = metres it reaches, melt = bar it empties per second, near, light = to light it again, stamp = seconds to put one out.
  camp: { phaseHp: [250], waves: [5, 6, 7], at: [3, 3, 4], span: [44, 48, 52], fast: 5, gang: [1, 1, 2], calm: 7, gapIn: 1.6, tower: { blow: .05 }, zone: { r: 2.7, life: 9, fill: .30 }, air: [.006, .013, .021], bite: { pace: .62, drain: 1.6, until: .3, least: 6 }, fire: { warm: 3.6, melt: .34, near: 2.0, light: 1.5, stamp: 2.6 }, block: 1, beside: .7, parried: 34, postureDecay: 9, rate: [1.02], gap: [[.35, .8]], tell: .46, brokenFor: 1 },
  // The Hooded One. still: the stopped second (n splinters, r = where they land). many: four of him (spin = seconds they circle, gap = between two, r = distance). slit: n runs, aim, run = seconds of each.
  // hostage: every = seconds between two, time = how long the guard must stay down, grace = to let go of a blow already started, near = metres, price = health. pull: v = metres per second. air: as in camp, per phase.
  hooded: { hp: 6600, winAt: .03, steps: [.68, .36], postureDecay: 2.1, strikePosture: .5, rate: [1, 1.07, 1.13], gap: [[.6, 1.0], [.45, .8], [.35, .65]], brokenFor: 3.8, tell: .42, beat: 1.15, still: { n: 9, r: 1.9, delay: .95, dmg: 15 }, many: { spin: 1.3, gap: .62, r: 4.6, dmg: 15, posture: 34 }, slit: { n: 3, aim: 1.0, run: .55, dmg: 13, posture: 16 }, hostage: { every: [34, 44], time: 3.0, grace: .9, near: 2.6, price: 6 }, pull: { every: [10, 15], time: 3.6, v: 2.6, near: 1.9, dmg: 12 }, ward: { r: 4.2, melt: .22, falls: .2, time: 28 }, air: [.004, .007, .011] },
  // The Buried Prison. lunge: what comes out of the dark. from: metres away; aim: how long the eyes watch; v: speed. dark: seconds in the dark until it comes (fill), until it leaves by a torch (calm), how far a torch keeps it away (reach) and how long one burns.
  prison: { lunge: { from: 9, aim: .7, v: 13, dmg: 13 }, dark: { fill: 4.4, calm: 1.6, reach: 4.6, burn: 26 } },
  // Module T, the beast. bonds: rushes to turn back before he changes. winAt: where he runs away. ram: aim = seconds he chooses a line, per phase; lock = how long the line stands still; v = speed; snared = damage of the chains; hang = seconds until a broken chain is back. burst: red light out of the floor. rock: what he throws.
  x09: { hp: 8600, winAt: .10, steps: [.70, .40], bonds: 3, postureDecay: 1.8, strikePosture: .42, rate: [1, 1.07, 1.14], gap: [[.65, 1.05], [.5, .85], [.35, .65]], brokenFor: 5, brokenDmg: 1.35, tell: .46, ram: { aim: [1.25, 1.1, .95], lock: .34, v: 19, w: 2.2, dmg: 20, snared: 420, hang: 15 }, burst: { r: 1.5, delay: .85, dmg: 13 }, rock: { v: 16, dmg: 13 } },
  // The Shadow of Evil on the platform. toss: how much further its kick throws. crumble: seconds of warning before the outer ring breaks off. fall: health the ladder costs. grasp: slip = lost per second while tearing free; hold = seconds until it lets go over the drop.
  depths: { hp: 7800, winAt: .04, steps: [.68, .36], postureDecay: 2.1, strikePosture: .46, rate: [1, 1.08, 1.15], gap: [[.6, 1], [.42, .75], [.28, .55]], brokenFor: 3.8, tell: .42, toss: 1.45, crumble: 1.9, fall: 13, grasp: { delay: 1.0, reach: 3.6, slip: .22, hold: 3.6, drain: 4, posture: 26 } },
  // The escape. pace: how much faster he runs. chase: speed of the blood behind him, metres per second; lead: the most it may fall back; lash: health it takes; back: metres it yields after that.
  // every: seconds between stones, at the top and at the foot. pit, bar: health lost in a gap and against shut tentacles. leap: speed over a gap.
  escape: { pace: .98, chase: 6.3, lead: 10, lash: 14, back: 6, every: [1.5, .8], stone: { r: 1.5, delay: 1.0, dmg: 11 }, pit: 14, bar: 11, leap: 8.6 },
  // Castle Machiavelli, the guards. groups: how many wait in the dungeon and how many come down the stair. gapIn: seconds between two of them. The rest as in square.
  castle: { phaseHp: [270], groups: [3, 3], gapIn: 1.8, block: 1, beside: .7, parried: 34, postureDecay: 9, rate: [1], gap: [[.35, .8]], tell: .46, brokenFor: 1 },
  // The Turnkey. clutch: the hands that take the weapon (at: metres in front of it, r, dmg). grip: damage that makes it let go; back: seconds the weapon takes to return; loosen: posture that costs it.
  claw: { phaseHp: [1500, 1900], postureDecay: 1.8, strikePosture: .55, rate: [1, 1.08], gap: [[.65, 1.05], [.45, .8]], brokenFor: 4, tell: .44, clutch: { at: 1.5, r: 2.3, dmg: 7 }, grip: 170, back: .42, loosen: 24 },
  // The hall. all: soldiers sent in, first: how many wait inside, at: how many at once (all others stay outside as a crowd). The rest as in castle.
  muster: { phaseHp: [240], all: 6, first: 2, at: 3, gapIn: 1.5, block: 1, beside: .7, parried: 34, postureDecay: 9, rate: [1.04], gap: [[.35, .75]], tell: .46, brokenFor: 1 },
  // Bruce. from: metres at which he comes out of the smoke. knife: speed and damage of one. volley: three spears across the floor (w: width, delay: warning in seconds, gap: between two).
  // agouro.alice: her guard is a bar from 1 to 0. light, heavy = what one blow takes, mend = back per second, again = after a missed ring, drift = m/s, rush = seconds between the times he runs to her. grip: first, every = when she strangles everybody, delay = time to leave the ring, hold = seconds until she throws, after = her guard when the hero breaks loose. recoil: a missed ring.
  agouro: { hp: 5600, winAt: .03, steps: [.35], postureDecay: 2.2, strikePosture: .5, rate: [1.0, 1.12], gap: [[.55, .95], [.3, .6]], brokenFor: 3.8, tell: .42, quill: 9, lane: { w: .9, delay: 1.0, dmg: 13 }, alice: { light: .055, heavy: .12, mend: .03, again: .55, drift: 1.5, rush: 7 }, vine: { r: 1.35, delay: 1.0, gap: .28, every: [6.5, 9.5], dmg: 11 }, grip: { first: 13, every: [21, 28], delay: 1.25, hold: 5.5, drain: 3.2, slam: 14, after: .7 }, beat: 1.0, recoil: 7 },
  flight: { pace: .98, chase: 6.0, lead: 9.5, lash: 11, back: 6, every: [1.5, .85], stone: { r: 1.4, delay: 1.0, dmg: 9 }, pit: 10, leap: 8.6, column: { see: 13, delay: 1.05, dmg: 9 } },
  // alkor.skull: idle, drink = share of the bar per second with all four lights burning. take = what one light gives back, dark = seconds it stays out, starved = after all four. blast: r = radius, delay = time to run
  alkor: { hp: 5000, winAt: .03, steps: [.55], postureDecay: 2.0, strikePosture: .5, rate: [1.0, 1.08], gap: [[.6, 1.0], [.4, .75]], brokenFor: 3.8, tell: .42, star: { v: 17, dmg: 8 }, moon: { time: 1.9, dmg: 13 }, bolt: { v: 15, turn: .9, dmg: 9 }, sigil: { r: 1.5, delay: .95, gap: .24, dmg: 13 },
    skull: { first: 9, every: [15, 21], idle: .022, drink: .16, take: .15, dark: 13, starved: 11, energy: 7, back: 30, posture: 34 }, blast: { r: 9.4, delay: 2.7, dmg: 34 } },
  bruce: { hp: 4300, winAt: .03, steps: [.54], postureDecay: 2.2, strikePosture: .5, rate: [1.02, 1.1], gap: [[.5, .9], [.35, .65]], brokenFor: 3.6, tell: .40, from: 5.4, knife: { v: 19, dmg: 9 }, volley: { w: 1.3, delay: 1.0, gap: .42, dmg: 14 } },
  // The One, part one: the square. guards: how many in all (three at a time). block: share of a light blow that passes a shield. beside: share taken by those who stand next to the target. parried: health a parry costs them.
  // calm: seconds between two attempts on a civilian; threat: seconds he stands over one before striking. gapIn: seconds between arrivals. shame: rank points lost per civilian.
  // Akademia, the courtyard: the possessed (akademia: scythes), lancers and the hooded (akademia.js, a squad like The One's guards).
  akademia: { phaseHp: [320], block: .12, beside: .7, parried: 36, postureDecay: 9, rate: [1], gap: [[.25, .6]], tell: .46, brokenFor: 1 }, lancer: { phaseHp: [290], block: .12, beside: .7, parried: 36, postureDecay: 9, rate: [1], gap: [[.25, .6]], tell: .46, brokenFor: 1 }, cultist: { phaseHp: [400], block: .12, beside: .7, parried: 44, postureDecay: 9, rate: [1.05], gap: [[.2, .5]], tell: .44, brokenFor: 1 },
  // Akademia, the headmaster's room (headmaster.js). salt: times the line holds. spike, deluge: blood through the floor and from the sky. pyre: the serpent of fire. hurl: the throw; up and speed: how he flies.
  // Akademia, the stadium (judgement.js). fill: seconds the gate takes to fill in each phase; drain: what a rod takes off it; rod: seconds until a rod is lit again. lock: blows a chain takes; rest: life given back by an open tower; aid: what the freed do. feed: share of his bar given back by each caged tower when the gate strikes. back: bar left after a missed cannon.
  engine: { hp: 9000, winAt: .08, steps: [.68, .38], postureDecay: 2.2, strikePosture: .42, rate: [.94, 1.0, 1.08], gap: [[.75, 1.15], [.55, .9], [.4, .7]], brokenFor: 4.2, tell: .48, cog: { v: 14, dmg: 10, big: 15 }, rain: { r: 1.5, delay: .9, dmg: 12 }, grind: { w: 2.4, delay: .95, v: 19, dmg: 17 }, gate: { r: 2.1, delay: 1.25, dmg: 15 }, fill: [36, 30, 25], drain: .4, rod: 11, zap: 90, lock: 230, aid: { every: 12, dmg: 120, post: 16 }, feed: .03, back: .16 },
  headmaster: { hp: 8000, winAt: .15, steps: [.70, .42], postureDecay: 2.4, strikePosture: .44, rate: [1, 1.07, 1.14], gap: [[.6, 1.0], [.45, .8], [.25, .55]], brokenFor: 3.8, tell: .42, rift: { r: 1.4, delay: .7, dmg: 15 }, salt: 5, spike: { r: 1.3, delay: .68, dmg: 13 }, pyre: { v: 9, dmg: 16, turn: 1.7, turnFor: 1.5 }, hurl: { r: 1.5, delay: .95, dmg: 14, up: 7.5, speed: 11 }, deluge: { r: 1.15, delay: .95, dmg: 11 } },
  // Appel-Kai, the parade. speed: metres the car makes in a second. move: the marksman getting into place; aim: from the gold ring to the shot (first: the warning one). reach: how far from the mark still counts. bullet: what it costs the hero who takes it unparried.
  // shot, club, black: share of the Duke's health each costs him. threat: how long a man at the car gives you. crossfire: seconds between shots while there is fighting. ring: each ring of the black shot; patience: how long he holds it.
  parade: { phaseHp: [250], block: .12, beside: .7, parried: 24, calm: 7, threat: 3, mend: .1, postureDecay: 9, rate: [1], gap: [[.3, .7]], tell: .5, brokenFor: 1, pool: 4, speed: 2.1, move: .5, first: 3.2, aim: 1.6, reach: 1.35, bullet: 14, shot: .15, club: .1, black: .34, crossfire: 9.5, ring: .95, patience: 9 },
  // The chase over the roofs. pace: the hero's run; sprint, run, wait: the marksman's, by how close the hero is. lost: metres at which he is gone. reach: how far from the edge a dodge still leaps; leap: its speed; pit: health a fall costs.
  // aim, red: from the warning to a gold or a dark shot; blast: radius of the dark one; bullet, burst: what they cost; stun: seconds a turned bullet stops him. terrace: the men who hold it; crossfire: seconds between his shots there.
  chase: { pace: 1.1, sprint: 9.4, run: 6.2, wait: 3, lost: 46, near: 16, far: 26, clear: 15, blink: 19, reach: 3.8, leap: 11, pit: 14, aim: 1.35, red: 1.25, blast: 2.3, bullet: 14, burst: 18, stun: 1.6, terrace: 5, crossfire: 7, pool: 4, ring: 1.0 },
  // The marksman at bay: one bar, he gives up at winAt. tower: bullet, what a shot of his costs; back and jolt, what a turned one does to him; ring: each ring of the liberation; lash: what a missed one costs.
  marksman: { hp: 6200, winAt: .05, steps: [.55], postureDecay: 2.6, strikePosture: .45, rate: [1.02, 1.14], gap: [[.55, .9], [.3, .6]], brokenFor: 3.8, tell: .42, rift: { r: 2.2, delay: .75, dmg: 15 }, lane: { w: 1.4, delay: .85, dmg: 15 } },
  tower: { bullet: 13, back: 140, jolt: 16, ring: 1.0, lash: 10 },
  square: { phaseHp: [290], guards: 8, block: .12, beside: .7, parried: 24, calm: 7, threat: 2.2, gapIn: 2.2, shame: 12, postureDecay: 9, rate: [1], gap: [[.2, .55]], tell: .46, brokenFor: 1 },
  // The One, part two. sky: seconds on foot between flights. height: metres up. beam: aim = seconds he stares before firing at the hero, folk = at a civilian, v = speed, back = damage of a beam parried back.
  // shelter: metres from a civilian at which the hero takes the beam instead. dive: aim = seconds the lane follows, lock = the last of them it holds still, w = width, crash = damage of a monument. grab: as in azazel's choke.
  // cape: catching him as he dives past. hold: seconds the hand stays out, near: metres, high: where they fight, n: rings, need: good ones for the throw (the last must be one), beat, first: seconds, blow: damage of each good one, throw: of the fall, hurt: what a bad one costs.
  one: { hp: 9200, winAt: .25, steps: [.76, .50], postureDecay: 2.4, strikePosture: .42, rate: [1, 1.07, 1.14], gap: [[.55, .95], [.4, .75], [.25, .5]], brokenFor: 3.8, tell: .42, rift: { r: 2, delay: .7, dmg: 14 }, sky: 11, height: 4.0, shelter: 2.6, beam: { aim: 1.05, folk: 3.0, v: 25, dmg: 14, back: 260 }, dive: { aim: 1.7, lock: .45, w: 2.2, v: 34, dmg: 20, crash: 320 }, cape: { hold: .6, near: 2.7, high: 12, n: 4, need: 3, beat: .95, first: 1.2, blow: 60, hurt: 7, throw: 220 }, stomp: { r: 3.2, delay: 1.05, dmg: 18 }, grab: { drain: 4, slam: 13, hold: 3, posture: 22 },
    // half.blind: what a blow from the side of the lost eye is worth. wake: after the awakening, what Thomas deals and what Mikhail takes.
    // half: with one eye. end = where the bar stops for the Cataclysm, miss = share of beams that go wide. beat: the rings of the scenes. from, to = the part of the ring that counts; eye, team = seconds it takes to close; burn = damage of a missed eye, again = seconds until he tries again, back = bar he gets back from a weak Cataclysm.
    half: { end: .02, miss: .4, rate: 1.1, gap: .6, blind: 1.2 }, wake: { gold: 1.15, wind: .8 }, beat: { from: .74, to: 1.12, eye: 1.25, team: 1.05, burn: 24, again: 8, back: .14 } },
  // The Hunter. first: seconds before his first call, cool: between calls. fall: damage of a pull from the air. ram, posture: his shoulder. dose: seconds the vial lasts. stay: how long he stands there when he introduces himself.
  hunter: { first: 5, cool: 20, fall: 180, ram: 90, posture: 45, dose: 10, stay: 5.2 },
  // The guardian of the Styx. steps: marks of his health where a chain has to be pulled before it can go lower. leash: metres the chains let him walk. rest: health the hero gets back with each chain.
  // pull: reach = how near the hero has to be to take the chain, slip = what is lost per second, time = seconds before it slips. bolt, tide, gale: what thunder, water and wind teach him.
  // The Red Giant. winAt: the part of the bar that steel does not take off; there the lance is what counts. Rings and waves take their speed from the attacks (redgiant.js).
  redgiant: { hp: 9500, winAt: .08, steps: [.52], postureDecay: 1.8, strikePosture: .42, rate: [1, 1.1], gap: [[.8, 1.2], [.5, .85]], brokenFor: 4.2, tell: .5 },
  guardian: { hp: 7600, winAt: 0, steps: [.75, .5, .25], postureDecay: 1.5, strikePosture: .5, rate: [1, 1.05, 1.1, 1.16], gap: [[.8, 1.25], [.65, 1.05], [.55, .9], [.4, .75]], brokenFor: 7, brokenDmg: 1.25, tell: .5, leash: 3.6, slam: { r: 2.9, dmg: 21 }, fissure: { r: 1.15, delay: .92, dmg: 17 }, crack: { len: 9.6, w: 1.5, dmg: 19 }, bolt: { r: 1.65, delay: .85, dmg: 13 }, tide: { v: 10, delay: 1.25, dmg: 18 }, gale: { pull: 4.6 }, pull: { reach: 13, slip: .16, time: 5 } },
  // Cronos in the City of the Falling Star: a younger, weaker one than in the courtyard. gust: fists of wind. flame, bind, carve: the three words (hold: tearing free; pace: how fast one runs in the circle). glare: the clap; blind = seconds. ray: light of the towers. poise: light damage that spoils a word.
  crono: { hp: 7400, winAt: .12, steps: [.70, .40], postureDecay: 2, strikePosture: .46, rate: [.96, 1.03, 1.09], gap: [[.7, 1.1], [.5, .85], [.35, .65]], brokenFor: 4.4, tell: .48, poise: 40, gust: { v: 13, dmg: 9, big: 14 }, flame: { r: 1.45, delay: .85, dmg: 13 }, bind: { delay: 1.0, hold: 2.2 }, carve: { r: 3.4, life: 7, pace: .45 }, glare: { v: 11, max: 19, dmg: 10, blind: 2.6 }, ray: { w: 1.6, delay: .85, dmg: 13 } },
  // Mamon. winAt: where he loses interest and leaves. taunt: from when to when, in seconds of the attack, a blow is answered. toss: cuts thrown with two fingers. net: gap = metres from the hero to each side of the box, altar = warning of the lines of the last attack. flame: lock = seconds the line stands still before it burns, after = the fires it leaves.
  mamon: { hp: 8200, winAt: .35, steps: [.80, .58], postureDecay: 2.2, strikePosture: .44, rate: [1.02, 1.08, 1.14], gap: [[.55, .95], [.4, .7], [.25, .5]], brokenFor: 4, tell: .40, taunt: [.20, 1.5], toss: { v: 17, dmg: 9, big: 14 }, net: { w: 1.3, gap: 1.75, delay: .85, altar: .80, dmg: 13 }, flame: { w: 2.0, lock: .42, dmg: 20, after: 10 } },
  // Battle 22, Mamon. snare: roots that hold (slip: what is lost per second, hold: seconds until they crush). fire: burning at the edge of the ring, near metres from it
  mamonfury: { hp: 8800, winAt: 0, steps: [.66, .34], postureDecay: 2.2, strikePosture: .42, rate: [1.04, 1.10, 1.18], gap: [[.5, .9], [.35, .65], [.2, .45]], brokenFor: 4, tell: .40, roots: { r: 1.25, delay: .72, step: .07, dmg: 15 }, snare: { r: 1.5, delay: .85, slip: .22, hold: 2.6, crush: 16 }, pyre: { r: 2.1, delay: .9, dmg: 14 }, fire: { near: 1.1, every: .7, dmg: 5 } },
  // Battle 22, Azrael. at: share of Mamon's bar at which he comes. every: seconds between his rays. dmg, posture: a ray. big...: what the partner button asks of him, cool: seconds between. spare: he never takes Mamon below this share. free: seconds between burning roots off the hero. keep: metres from Mamon
  azrael: { at: .52, every: [3.2, 4.6], dmg: 70, posture: 5, big: 300, bigPosture: 30, first: 6, cool: 16, spare: .06, free: 12, keep: 5.5 },
  // Battle 22, the Dark Enemy. beam: the red line from his chest. stab: damage of a backstab in the dark
  blackring: { hp: 9400, winAt: 0, steps: [.68, .36], postureDecay: 2.2, strikePosture: .42, rate: [1.02, 1.08, 1.15], gap: [[.6, 1.0], [.45, .8], [.3, .55]], brokenFor: 4, tell: .40, beam: { w: 1.3, delay: .85, dmg: 16 }, stab: 14 },
  // The Beast of Kansas. keep: metres it keeps between itself and the hero. open: seconds each part stays on the ground after an attack. far: share of the damage that arrives when nothing is within reach; headDmg: how much more the head takes.
  // slam, claw: r = radius of the blow. bite, ray: w = width of the lane. cam: near = distance while he strikes a part. winAt: where this first part of the battle ends.
  /** inside the Beast: root = what each of the three takes, share = what cutting one takes from the heart, open = seconds the heart is bare, bareDmg = damage then, thrown = what a parried last lash does to a root, vein = the circles */
  within: { hp: 3000, winAt: 0, steps: [], postureDecay: 2, strikePosture: .3, brokenDmg: 1, brokenFor: 2.6, rate: [1], gap: [[.6, 1.2]], tell: .55, root: 330, share: 140, open: 8, bareDmg: 1, thrown: 160, vein: 14 },
  // The Beast in the Cell (cell.js): the Beast of Kansas, contained. cry: v = speed of the ring of sound, dmg = what it costs, stun = seconds on his feet and helpless, mash = seconds each press takes off, cut = posture it loses when a heavy blow stops the cry.
  cell: { hp: 5200, winAt: .06, steps: [.55], postureDecay: 1.6, strikePosture: .42, rate: [1, 1.12], gap: [[.7, 1.15], [.45, .8]], brokenFor: 5, brokenDmg: 1.35, tell: .48, cry: { v: 11, dmg: 8, stun: 1.7, mash: .11, cut: 22 } },
  // and the one who comes down sick (turned.js): a single bar, he kneels at winAt. frail: what the blows are worth while the cough has him.
  turned: { hp: 3200, winAt: .06, steps: [.5], postureDecay: 2.2, strikePosture: .5, rate: [1, 1.12], gap: [[.6, 1.0], [.4, .7]], brokenFor: 4.5, brokenDmg: 1.35, tell: .44, frail: 1.35 },
  beast: { hp: 9000, winAt: .14, steps: [.80, .56, .34], postureDecay: 1.1, strikePosture: .42, rate: [1, 1.05, 1.1, 1.14], power: [.92, .92, .88, .8], gap: [[.7, 1.1], [.5, .85], [.45, .75], [.4, .65]], brokenFor: 6.5, brokenDmg: 1.35, tell: .52, keep: 25, far: .5, headDmg: 1.25, open: { hand: 2.3, head: 2.4, tail: 2.2, parry: 2.8, ray: 4 }, slam: { r: 3.7, dmg: 20 }, claw: { r: 5 }, bite: { w: 4.6, dmg: 22 }, sweep: { dmg: 17 }, spear: { r: 1.75, dmg: 14 }, pounce: { dmg: 22 }, mist: { dmg: 12 }, ray: { w: 2.6, dmg: 26 }, read: [99, 3.4, 3, 2.6], forget: .04,
    // power: what its blows are worth in each phase (1 = the damage as written below).
    // feed: the bar of suffering. scale = all of it, each = one person of the crowd, fade = seconds to empty by itself, rate and harm = how much faster and harder a full bar makes it, time = seconds it stays drunk, after = what is left then. kin: the three people. r = how near he has to stand, first and every = seconds, save and loss = share of the bar
    feed: { scale: 1, each: .03, fade: 170, rate: .14, harm: .32, time: 13, after: .32 }, kin: { r: 4.6, first: 16, every: [32, 44], save: .15, loss: .34 },
    // climb: on its back. time = seconds to strike, beats = when a tail comes, ring = seconds a ring takes, slips = tails that throw him off, end = the last blow, ease = suffering it takes away
    climb: { time: 6.6, beats: [1.6, 3.6, 5.4], ring: 1.15, slips: 2, dmg: 9, light: 26, heavy: 78, tail: 120, end: 420, ease: .18 }, cam: { dist: 9.4, near: 7.2, height: 3.5, look: 5.6, fov: 62 } },
  // White Thunder: one bar per phase, first on foot, then on the dragon. He yields at the end.
  trovao: { phaseHp: [4700, 5600], postureDecay: 2.4, strikePosture: .44, rate: [1.05, 1.1], gap: [[.45, .8], [.4, .7]], brokenFor: 3.8, tell: .42, rift: { r: 2.1, delay: .78, dmg: 16 }, lane: { w: 1.6, delay: .85, dmg: 16 }, dive: { w: 2.6, delay: 1.05, dmg: 20 }, bolt: { w: 1.5, delay: .62, dmg: 16 } },
  // Trent, on the bridge. winAt: he calls his dragon there. poise: damage that chokes a breath without a heavy blow, choke: posture it costs him. arrow: n = how many he fans out in each phase, v = speed.
  // rain: arrows from the sky, r = radius of the mark. hail: the ring of arrows round the hero, r = its radius, gap = seconds between two of them.
  trent: { hp: 10600, winAt: .3, steps: [.78, .54], postureDecay: 2.6, strikePosture: .40, rate: [1.04, 1.11, 1.18], gap: [[.45, .8], [.3, .6], [.18, .42]], brokenFor: 3.6, tell: .42, poise: 70, choke: 20, arrow: { n: [3, 4, 5], v: 18, dmg: 11 }, rain: { r: 1.7, delay: .85, dmg: 14 }, hail: { n: 7, r: 6.2, gap: .44, v: 15 } },
  // The fight in the air. move: speed of Charlie, box: how far he may stray from the middle. bolt: every = seconds between two, beam: full = seconds to a full charge, dmg at none and at full. ult: damage of the joint breath.
  // stun: seconds he hangs open, cut: damage of one blow of the hero then. gap: seconds between his attacks, per phase. bite, breath, rush, ball, arrow, storm: health they take; choke: posture of a broken breath. beat: as in the Cataclysm; back: bar he gets back from a missed ending.
  // Trent in the ruins. ward: what his guard lets through, how much damage wears it down, what a parry, a closing parry and a broken breath are worth, seconds he stays open, where it comes back to if the four miss. aid: seconds between two turns of Cronos. crack, shade, wave: his three helps. beat: the ring of each hero.
  keep: { hp: 4700, winAt: .02, steps: [.68, .36], postureDecay: 2.6, strikePosture: .40, rate: [1.06, 1.13, 1.2], gap: [[.5, .85], [.35, .65], [.25, .5]], brokenFor: 4.2, tell: .42, poise: 70, choke: 20, ward: { cut: .30, wear: 1300, parry: .05, fin: .10, choke: .16, back: .45, open: 15 }, aid: [[8, 10.5], [6.5, 8.5], [5.5, 7.5]], crack: { n: [2, 3, 4], w: 1.15, delay: 1.25, open: 2.4, dmg: 10, tick: .8 }, shade: { n: [0, 2, 3], v: 3.7, life: 10, dmg: 4, hold: 2.4, }, wave: { delay: 1.5, v: 17, dmg: 7, blind: 2.4 }, beat: { max: 1.05, gap: 1.2, from: .72, to: 1.14 } },
  sky: { hp: 11500, winAt: .02, steps: [.68, .36], postureDecay: 1.4, strikePosture: 1, rate: [1, 1.1, 1.2], gap: [[1, 1], [1, 1], [1, 1]], brokenDmg: 1.25, move: 11.5, box: [8.5, 4.6], bolt: { dmg: 17, every: .21, v: 46 }, beam: { full: .95, dmg: [55, 200] }, ult: 500, stun: 3.0, cut: 62, wait: [1.15, .85, .6], bite: 18, breath: { dmg: 12, inhale: 1.45, burn: 2.3, v: [4.4, 5.4, 6.2], r: 2.0 }, rush: 20, ball: { dmg: 11, v: 17 }, arrow: { dmg: 9, v: 21 }, storm: { dmg: 14, r: 1.6, delay: 1.05 }, beat: { max: 1.3, from: .74, to: 1.12, back: .14 } },
  // hold: attack poses are held like drawn frames (0 = fully smooth); running and idling are always smooth.
  // snap: how long, in seconds, the wind-up and the contact pose linger around each blow. The blow itself lands on the same instant.
  // smear: metres of painted blur per metre a hand travels in a thirtieth of a second.
  // drag: the most, in metres, a dash may pull the figure's back edge.
  anim: { hold: 0, snap: .16, smear: .42, drag: .16,
    // weight of a blow (heroes). lead: how far ahead the hips are of the shoulders, seconds. twist: share of that turn they take, most: its limit in degrees. sink/back: loading, drop/fwd: driving, metres. bend, heel: degrees.
    weight: { lead: .07, twist: .65, most: 34, sink: .085, back: .1, drop: .095, fwd: .16, bend: 11, heel: 38 },
    // the leading foot goes out with a blow and stamps: metres it travels and how high it leaves the floor.
    step: { reach: .17, lift: .09 },
    // running: metres of ground for one cycle of the legs, at a walk and at a full run, and how far the hips drop as each foot takes the weight. lean: degrees he throws himself into a start or back into a stop, and into a turn.
    lean: { pull: 17, side: 14 },
    // after contact the weapon runs on past the drawn pose and is hauled back. time: seconds it lasts. arm, blade: share of the last movement carried on. most: metres the hand may stray. heavy: how much more for a heavy blow.
    follow: { time: .42, arm: .72, blade: .65, most: .2, heavy: 1.9 } },
  // clothes. weight: how hard loose cloth falls. hold: pull back to the tailored shape, 0..1 per step. drag: speed kept. reach: farthest a loose edge may stray, in metres. follow: how much it travels with the body.
  cloth: { weight: 9, hold: .022, drag: .955, reach: .15, stretch: 1.18, tether: 1.05, hang: .42, follow: .86, wind: 2.2 },
  // Look of the fighters. gloss: shine on skin and hair (0 = matte, like Storm; 1.3 = polished, like Sparking). rim: light along the edge.
  // shadow: depth of the painted shadow. line: width of the pen line. saturation: colour of the whole picture.
  // deep: the second, darker tone at the core of a shadow (0 = one shadow only). rim2: the cooler light on the side of the key. energy: how strongly blows and auras light the body.
  // glow: light that energy spills around itself, in its own colour. contrast: of the whole picture. dim: how dark the scenery gets behind a transformation or an ultimate (0 = never).
  // edge: width of the burning outline round a powered fighter. light: how much his energy paints his own body.
  look: { scene: +((globalThis.location && new URLSearchParams(location.search).get('scene')) ?? 2), /* the scenery drawn like the fighters: 0 off, 1 painted, 2 ink (chosen by the author). ?scene= compares */ animeHead: 1 /* the same drawing on face, skin and hair (approved) */, anime: 3, /* clothes drawn as in an anime (cel.js): 0 off, 1 clean, 2 with grain, 3 heavy ink (chosen by the author) */ photo: 1, photoSoft: 1, /* photographed surfaces on the three heroes (tools/skins.py): strength, and how far their light turns from flat tones to a smooth fall (approved) */ gloss: 1, rim: 1.7, rim2: 1, shadow: 1, deep: .5, energy: 1, line: 1.7, paint: 1, saturation: 1.26, glow: 1.15, contrast: 1.12, dim: .62, edge: 1, light: 1 },
  // Walking the open world, outside a fight. pace: share of the fighting speed (Shinkai: about 5.5 m/s jogging, 9 running). farBlur: how much of the soft distance stays there.
  roam: { pace: .65, farBlur: .4 },
  // Loose hair (characters/sway.js), approved: the three heroes. amount: 0 turns it off. reach: metres a point may leave its place. stiff, damp: the spring. lag: how much a jolt of the head throws it;
  // drag: metres it trails per m/s; hang: how far it falls when the head tips; breeze: metres it stirs at rest.
  hair: { who: ['mikhail', 'shinkai', 'thomas'], amount: 1, reach: .05, stiff: 110, damp: 8, lag: .45, jolt: 60, drag: .0055, hang: .028, breeze: .0035 },
  camera: { fov: 50, dist: 3.55, distPerMetre: .13, height: 1.95, shoulder: -.7, angle: -.5, lookBias: .46, lookHeight: 1.18, yawStiff: 5.2, posStiff: 11, orbitX: .9, orbitY: .55, orbitReturn: 2.4, maxRadius: 18.6 },
  // The Frontier, first part: Rhadamanthus in the mountain. far: share of the damage that arrives when nothing of him is within reach. open: seconds each part stays on the stone. echo: a spirit's blow (lead = seconds to see it coming). fall: health lost going over the edge.
  judge: { hp: 8200, winAt: .02, steps: [.66, .34], postureDecay: 1.4, strikePosture: .42, rate: [1, 1.07, 1.14], gap: [[.7, 1.1], [.5, .85], [.35, .65]], brokenFor: 6, brokenDmg: 1.35, tell: .5, far: .5, headDmg: 1.25, open: { hand: 2.6, parry: 3 }, slam: { r: 2.5, dmg: 18 }, claw: { r: 3.6 }, sentence: { r: 1.5, delay: .95, dmg: 13 }, quake: { back: 5 }, echo: { lead: 1.25, reach: 3.4, hit: 16, self: 18, bolt: 13, dmg: 260, posture: 22 }, bird: { lead: 1.5, w: 2.4, dmg: 17, dmgBack: 420 }, fall: 14, cam: { dist: 6.4, near: 5.0, height: 3.3, look: 3.7, fov: 60 } },
  // The Frontier, the gate: the Royal Guard and the Executioner (squad.js), one bar each. parried: health a parry takes. beside: share of a blow that reaches the other one.
  court: { phaseHp: [2100], block: .12, beside: .7, parried: 70, postureDecay: 9, rate: [1.05], gap: [[.35, .75]], tell: .46, brokenFor: 1 },
  headsman: { phaseHp: [2900], block: .12, beside: .7, parried: 80, postureDecay: 9, rate: [.95], gap: [[.35, .75]], tell: .5, brokenFor: 1 },
  // The Frontier, the throne room: Sirius. beam: aimed shots of his eyes, back = damage of one sent back. sweep: the line dragged across the floor, arc = radians to each side. cross: lines burnt across the room. throw: out of the window; slip and laser: health lost on the wall.
  sirius: { hp: 10400, winAt: .02, steps: [.66, .34], postureDecay: 2.4, strikePosture: .42, rate: [1.04, 1.12, 1.2], gap: [[.5, .85], [.32, .6], [.2, .45]], brokenFor: 3.8, tell: .42, beam: { v: 24, dmg: 12, back: 260 }, sweep: { wind: .85, run: 1.0, arc: 1.25, dmg: 17 }, cross: { n: 5, gap: .34, w: 1.3, delay: .9, dmg: 15 }, throw: { dmg: 14, slip: 6, laser: 12 } },
  // The Hunts. hp: each creature's single bar. brood: the young of the Wendigo (every: seconds between calls, most: alive at once). horse: seconds between rides of the Horseman, what his cut does.
  hunts: { gap: [[.55, .95]], tell: .46, posture: .46,
    wendigo: { hp: 5200, brood: { every: 13, most: 2, hp: 34, dmg: 7, speed: 4.6 }, tree: 2.6 }, serpent: { hp: 6200, horse: { first: 7, every: 15, dmg: 260, post: 34 }, regen: 9 },
    // sorrow, calm: how fast the tears fill and leave; sleep: seconds on the floor
    mine: { bird: 5600, sorrow: .34, calm: .14, sleep: 2.4 },
    // frog: his bar; shock: what the water does; wade: share of the walking speed in it; young: the tadpoles; cocoon: blows to open one
    swamp: { frog: 6000, shock: 18, wade: .72, every: 14, cocoon: 3, young: { hp: 24, dmg: 6, speed: 5.0 } },
    // piasa: its bar; scales, soft: what a blow keeps on its hide and once it is down; stand: seconds a rod stays lit; shot: what the long shot takes; down: seconds it stays on the ground
    piasa: { bird: 5000, scales: .55, soft: 1.25, stand: 13, shot: 700, down: 7 },
    // snow: hp of the old one; hide, chest: what a blow keeps before and under the cold; frost: seconds a stone holds; regrow: until a stone can be taken again. rider, herd: seconds of warning, speed, width, damage (boss: what the herd takes from it)
    snow: { hp: 6400, hide: .35, chest: 1.9, frost: 9, regrow: 12, first: 14, troopEvery: 26, herdEvery: 30, rider: { warn: 1.1, v: 19, w: 1.3, gap: 1.7, dmg: 15 }, herd: { warn: 2.0, v: 15, dmg: 24, boss: 320 } },
    // storm: hp of the black bird; half: share of the bar at which the golden one comes; hide, eye: what a blow keeps with the eye shut and open. sky: speed and room of the flight, seconds between bolts, len: seconds of a dive, window: share of it from which a press counts, zap: the golden bird's own shot
    storm: { hp: 7000, half: .5, hide: .7, eye: 1.8, sky: { speed: 7.5, box: [6, 2.6], every: 2.4, bolt: 13, len: 1.5, window: .74, dive: 20, zap: 34 } } },
};
/** One difficulty for everyone, between medium and hard. dmg: damage taken. win: perfect-parry window. slip: how long a dodge protects.
 *  wit: how often and how fast bosses answer what you do, hold back and feint (mind.js). */
export const DIFF = { dmg: 1.25, win: .86, slip: .94, wit: 1.15 };
/** when each blow lands and when the next may follow, in clip seconds. Every style is drawn to the same instants (anim/strikes.js); rate is what makes one faster than another. */
const TIME = { hits: [.15, .14, .152, .195], cancel: [.26, .25, .28, .42] }, heavy = (dmg, out = .58) => [dmg, .4, out];
/** Fighting styles. The weapon he carries picks one (moves, in gear.js); a fighter may override any number under "tune" in fighters/<id>/fighter.json.
 *  range: how far a blow reaches   stop: where he plants his feet   post: posture damage   weight: how long a blow stops the world   toss: damage of a throw */
export const MOVES = {
  katana: { ...TIME, rate: 1.14, range: 3.1, stop: 1.75, light: [15, 15, 18, 30], heavy: heavy(56) },
  sword: { ...TIME, rate: 1.08, range: 3.1, stop: 1.8, light: [15, 15, 19, 30], cancel: [.27, .26, .29, .43], heavy: heavy(58) },
  rapier: { ...TIME, rate: 1.2, range: 3.5, stop: 2.05, light: [13, 13, 16, 30], heavy: heavy(54) },
  // the Lance of Creation: longer than a sword, shorter than the drill, between the two in weight
  lance: { ...TIME, rate: 1.02, range: 3.8, stop: 2.3, light: [17, 17, 21, 36], heavy: heavy(66), weight: 1.15 },
  drill: { ...TIME, rate: .92, range: 4.1, stop: 2.3, light: [20, 20, 24, 40], heavy: heavy(78, .62), weight: 1.25 },
  // slow: how fast the charged blow plays (1 = as every other style)
  maul: { ...TIME, rate: .8, range: 3.2, stop: 1.85, light: [27, 27, 33, 54], heavy: heavy(108, .66), slow: .76, post: 1.5, weight: 1.6 },
  hatchet: { ...TIME, rate: 1, range: 2.7, stop: 1.5, light: [20, 20, 24, 38], heavy: heavy(74, .62), post: 1.35, weight: 1.35 },
  karate: { ...TIME, rate: 1.3, range: 2.7, stop: 1.35, light: [12, 12, 15, 27], heavy: heavy(52) },
  brawl: { ...TIME, rate: 1.08, range: 2.6, stop: 1.25, light: [16, 17, 20, 34], heavy: heavy(66), post: 1.35, weight: 1.2 },
  sambo: { ...TIME, rate: 1.2, range: 2.65, stop: 1.3, light: [13, 14, 17, 30], heavy: heavy(58), toss: 1.35 },
};
/** What sets the heroes apart, on top of any weapon they carry: five attributes from 1 to 5 ("attr" in fighter.json). The light builds carry a few points more, to make up for it.
 *  3 changes nothing; every point above or below moves the numbers in attrOf. The bars on the selection screen are these points. */
export const ATTRS = { strength: 'Força', vigor: 'Vigor', agility: 'Agilidade', range: 'Alcance', control: 'Controle' };
/** the points as multipliers.
 *  power, post: close damage and guard damage   vigor: health   speed: attacks   run: feet   dodge: stamina a dodge costs   window: width of the perfect parry
 *  ranged: rays, shots and whatever strikes from afar   reach: how far a blow reaches   hold: how long ice, fields and pools last   aura: aura gained   reload: seconds a tool takes to come back */
export function attrOf(points) {
  const d = k => (points?.[k] ?? 3) - 3, s = d('strength'), a = d('agility'), r = d('range'), c = d('control');
  return { power: 1 + .08 * s, post: 1 + .08 * s, vigor: 1 + .1 * d('vigor'), speed: 1 + .05 * a, run: 1 + .06 * a, dodge: 1 - .08 * a, window: 1 + .05 * a, ranged: 1 + .12 * r, reach: 1 + .04 * r, hold: 1 + .15 * c, aura: 1 + .07 * c, reload: 1 - .1 * c };
}
/** from this reach on, a blow counts as struck from afar: it takes `ranged` and pays no aura */
export const FAR = 28;
/** Filled from fighters/roster.json at start-up. */
export const HEROES = {};
// Gadreel. One bar, as Omega's, and short pauses: he is fast. ray: the line of dark energy (width, seconds of warning, damage). spike: a knot of tentacles under the feet (radius, seconds of warning, damage). lash: the whip from the trees; posture and hurt: what parrying it costs him. snare: the ring that takes hold (drain: health per second, hold: seconds until it crushes).
// cage: radius of the ring and of each knot, seconds of warning, the middle one and how much later it comes. wild: seconds between two lashes of the forest by itself, in the second and third phases.
TUNE.gadreel = { hp: 8400, winAt: .03, steps: [.70, .38], postureDecay: 2.2, strikePosture: .46, rate: [1.04, 1.12, 1.2], gap: [[.4, .7], [.26, .5], [.14, .36]], brokenFor: 3.6, tell: .40, rift: { r: 1.4, delay: .7, dmg: 14 }, ray: { w: 1.4, delay: .8, dmg: 15 }, spike: { r: 1.3, delay: .72, dmg: 13 }, lash: { delay: 1.25, dmg: 14, posture: 22, hurt: 70 }, snare: { delay: 1.1, drain: 4, hold: 2.6, dmg: 12 }, cage: { ring: 2.4, r: .95, core: 1.5, delay: .95, after: .55 }, wild: [[7, 10], [4.5, 7]], heal: { n: 3, at: 8.5, hp: 3, rate: 45, hurt: 120, dry: 18 } };
