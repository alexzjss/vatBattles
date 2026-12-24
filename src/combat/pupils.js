// The possessed of Akademia: pupils with scythes, lancers, and the hooded ones with black swords that come out of the serpent statues. Same format as attacks.js.
// Each kind needs a `ram` (squad.js sends it when somebody has waited too long for his turn). MOVES: id, how far away it starts from, how often.
const arc = (r = 2.9, a = 70) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 }, red = (t, dmg, r) => ({ t, kind: 'r', dmg, s: { type: 'circle', r }, heavy: 1 });
export const PUPIL_ATTACKS = {
  reap: { hits: [h(.80, 13, { ...fin, s: arc(3.2, 100) })], moves: [[.34, .80, 2.0, 7]], range: [0, 9], w: [1] },
  twice: { hits: [h(.66, 9, { s: arc(3.1, 95) }), h(1.22, 12, { ...fin, s: arc(3.1, 95), back: 1 })], moves: [[.30, .66, 2.0, 7], [.90, 1.22, 2.0, 6]], range: [0, 9], w: [1] },
  harvest: { hits: [red(1.02, 16, 2.8)], moves: [[.30, .76, 1.4, 6]], range: [0, 9], w: [1], tellAt: .28 },
  ram: { hits: [h(.96, 12, { ...fin, s: arc(3.0, 60) })], moves: [[.60, .96, 1.8, 20]], range: [0, 12], w: [1] },
};
export const LANCER_ATTACKS = {
  thrust: { hits: [h(.72, 12, { ...fin, s: arc(4.0, 22) })], moves: [[.38, .72, 2.8, 9]], range: [0, 9], w: [1] },
  triple: { hits: [h(.60, 7, { s: arc(3.8, 26) }), h(.98, 7, { s: arc(3.8, 26) }), h(1.42, 11, { ...fin, s: arc(4.0, 26) })], moves: [[.28, .60, 2.8, 7], [.70, .98, 2.6, 5], [1.12, 1.42, 2.4, 7]], range: [0, 9], w: [1] },
  fan: { hits: [h(.88, 12, { ...fin, s: arc(3.4, 110) })], moves: [[.40, .88, 2.2, 6]], range: [0, 9], w: [1] },
  ram: { hits: [{ t: 1.04, kind: 'r', dmg: 15, hand: 'R', s: arc(3.8, 24), heavy: 1 }], moves: [[.60, 1.04, 1.6, 22]], range: [0, 14], w: [1] },
};
export const HOODED_ATTACKS = {
  strings: { hits: [h(.58, 7), h(.98, 8, { back: 1 }), h(1.54, 13, fin)], moves: [[.26, .58, 1.8, 9], [.72, .98, 1.8, 7], [1.20, 1.54, 1.7, 8]], range: [0, 9], w: [1] },
  lunge: { hits: [h(.94, 13, fin)], blink: .46, moves: [[.70, .94, 1.6, 14]], range: [0, 20], w: [1] },
  fang: { hits: [red(1.06, 17, 3.0)], moves: [[.30, .70, 1.4, 5]], range: [0, 9], w: [1], tellAt: .30 },
  ram: { hits: [h(.94, 12, fin)], moves: [[.56, .94, 1.6, 20]], range: [0, 12], w: [1] },
};
export const MOVES = {
  akademia: [{ id: 'reap', from: 3.0, w: 3 }, { id: 'twice', from: 3.0, w: 2 }, { id: 'harvest', from: 2.6, w: 1 }, { id: 'ram', from: 6, w: 1 }],
  lancer: [{ id: 'thrust', from: 4.0, w: 3 }, { id: 'triple', from: 3.6, w: 2 }, { id: 'fan', from: 3.0, w: 1 }, { id: 'ram', from: 7, w: 2 }],
  cultist: [{ id: 'strings', from: 2.8, w: 3 }, { id: 'lunge', from: 6, w: 2 }, { id: 'fang', from: 2.6, w: 1 }],
};
