// Every number that shapes game feel lives here. See docs/TUNING.md. Times are seconds, distances metres.
export const TUNE = {
  input: { buffer: .20, stickDeadzone: .18, stickOuter: .95, triggerThreshold: .35 },
  parry: {
    perfect: .15,        // press this long (or less) before impact = Perfect Parry
    guard: .32,          // up to here = partial block (chip damage)
    late: .045,          // grace AFTER impact in which a parry still counts
    recover: .34,        // whiffed parry lock-out
    spamWindow: .50, spamScale: .55,   // re-pressing within spamWindow shrinks the perfect window
    chip: .35, heal: 4, energy: 18, riposteWindow: 1.0,
  },
  dodge: { time: .42, dist: 3.55, iStart: .0, iEnd: .29, cancel: .25, energy: 14, perfectSlow: .32, perfectSlowFor: .38 },
  player: { hp: 100, run: 6.1, accel: 16, hurtInv: .75, turn: 18 },
  hitstop: { light: .045, heavy: .10, perfect: .115, perfectFinisher: .17, hurt: .09, riposte: .15, exec: .20 },
  shake: { light: .12, heavy: .32, perfect: .34, slam: .55, hurt: .42, phase: .9 },
  boss: { phaseHp: [1900, 2300, 2700], posture: 100, strikePosture: .5, postureDecay: 1.6, rate: [1, 1.08, 1.16], gap: [[.75, 1.15], [.5, .85], [.3, .6]], brokenFor: 4.4, brokenDmg: 1.5, tell: .44 },
  camera: { fov: 50, dist: 3.55, distPerMetre: .13, height: 1.95, shoulder: -.7, angle: -.5, lookBias: .46, lookHeight: 1.18, yawStiff: 5.2, posStiff: 11, orbitX: .9, orbitY: .55, orbitReturn: 2.4, maxRadius: 18.6 },
};
/** Difficulty multiplies damage taken and the perfect-parry window. */
export const DIFF = { Acolyte: { dmg: .6, win: 1.45, desc: 'Wider parry window, lighter blows' }, Duelist: { dmg: 1, win: 1, desc: 'The intended duel' }, Executioner: { dmg: 1.5, win: .72, desc: 'Tight windows, brutal damage' } };
export const HEROES = {
  shinkai: { name: 'Shinkai', weapon: 'Katana', element: 'Lightning', line: 'Fast chains and a blink that cuts through the target.', passive: 'Perfect parries call a bolt on Cronos', skill: 'Thunder Step', rate: 1.14, range: 3.1, stop: 1.75, light: [15, 15, 18, 30], hits: [.15, .14, .152, .195], cancel: [.26, .25, .28, .42], heavy: [56, .4, .58], stats: [5, 2, 3] },
  thomas: { name: 'Thomas', weapon: 'Spear', element: 'Corrosion', line: 'Long reach. Acid lingers and eats through his guard.', passive: 'Heavies leave acid that burns his posture', skill: 'Caustic Bloom', rate: 1, range: 3.9, stop: 2.35, light: [17, 17, 20, 32], hits: [.12, .115, .168, .21], cancel: [.28, .27, .32, .45], heavy: [64, .392, .62], stats: [2, 5, 4] },
  mikhail: { name: 'Mikhail', weapon: 'Sword', element: 'Wind', line: 'Two chained air-steps and blades that fly.', passive: 'Second dodge is free of recovery', skill: 'Vacuum Rend', rate: 1.08, range: 3.1, stop: 1.8, light: [15, 15, 19, 30], hits: [.15, .14, .152, .195], cancel: [.27, .26, .29, .43], heavy: [58, .4, .58], stats: [4, 3, 5] },
};
