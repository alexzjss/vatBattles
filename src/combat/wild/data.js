// What lies where in the open world: things to pick up, things to read, who waits where. Places are given from the middle of a region (at), in metres. Nothing here is drawn on the screen as a goal: a thing on the ground gives a small light, and that is all.
import { V } from '../../core/math.js'; import { PLACE } from '../../world/wild/land.js'; import { CRYPT, HOLLOW_AT } from '../../world/wild/zones.js';
const at = (n, x, z) => V(PLACE[n].x + x, 0, PLACE[n].z + z), raw = (x, z) => V(x, 0, z);
export const NOTES = {
  start: { name: 'Nailed to the bench', text: 'Whoever lit this forge meant to come back. "The tree was here before the graves. We buried them round it so it would have company."' },
  farm1: { name: 'A page from the Snape almanac', text: '"Third week. The cows will not go near the barn. Father says a door is a door. I looked through the crack and it was already night in there."' },
  farm2: { name: 'A child\'s slate', text: '"We are to stay indoors when the fire has no smoke. It is not our fire."' },
  grave: { name: 'A stone with no name', text: '"DIG ELSEWHERE", in the same hand as every other stone. The earth beside it is softer.' },
  crypt: { name: 'Chalk on the tunnel wall', text: '"They grew the blade from him while he was still talking. It remembers being a man. Do not let it get thirsty."' },
  castle: { name: 'Orders for the engine room', text: '"BELL first, that it may listen. GEAR second, that it may turn. EYE last, that it may see who woke it. Out of order, and it will send somebody to ask."' },
  castle2: { name: 'A report nobody collected', text: '"The lift goes down eleven floors. We built nine. Cut the power, Salazar said, and he went down alone to tell them why."' },
  snow: { name: 'Frozen into a doorpost', text: '"Four fires at the four corners, and the well in the middle will run. Let one go out and the cold comes to see."' },
  city: { name: 'Painted on the outer wall', text: '"IT TAKES ONE AND SENDS TWO AWAY. IT DOES NOT KNOW WHAT TO DO WITH THREE."' },
  ring: { name: 'A broken milestone', text: '"To the Tree, on foot, one hour." The hour has been crossed out, and then the foot.' },
  hollow: { name: 'Cut into the violet rock', text: '"He asked for a sword that could end a war. He was given a war that could end a sword. He has been kneeling there since."' },
  wood: { name: 'Bark, scratched from inside', text: '"It has antlers. It stands where trees stand. Count the trees, then count them again."' },
};
/** give: mats, souls, pts (points for the tree), relic, seed (one more drink of the flask), note, item */
export const LOOT = [
  ['s1', 'land', at('start', -11, -13), { note: 'start' }], ['s2', 'land', at('start', 9, -12), { mats: { steel: 2 } }], ['s3', 'land', raw(26, 330), { souls: 60 }], ['s4', 'land', raw(-34, 300), { mats: { steel: 1, bone: 1 } }],
  ['f1', 'land', at('farm', -18, 30), { note: 'farm1' }], ['f2', 'land', at('farm', 34, -34), { note: 'farm2' }], ['f3', 'land', at('farm', 58, 14), { mats: { steel: 2 } }], ['f4', 'land', at('farm', -20, -56), { relic: 'Snape wedding ring', souls: 80 }], ['f5', 'land', at('farm', -62, 22), { mats: { steel: 2, bone: 1 } }], ['f6', 'land', at('farm', 14, -60), { souls: 120 }], ['f7', 'land', at('farm', -44, 52), { seed: 1 }],
  ['c1', 'land', at('castle', 12, 30), { note: 'castle' }], ['c2', 'land', at('castle', -34, -8), { mats: { steel: 3 } }], ['c3', 'land', at('castle', 30, -24), { relic: 'Brass eyelid' }], ['c4', 'land', at('castle', 12, -30), { note: 'castle2' }], ['c5', 'land', at('castle', -12, 48), { mats: { bone: 2, steel: 1 } }],
  ['n1', 'land', at('snow', -33, 0), { note: 'snow' }], ['n2', 'land', at('snow', 26, 14), { mats: { frost: 2 } }], ['n3', 'land', at('snow', 12, -46), { relic: 'Frozen lark' }], ['n4', 'land', at('snow', -52, -22), { mats: { frost: 1, steel: 2 } }], ['n5', 'land', at('snow', 56, 8), { souls: 180 }], ['n6', 'land', at('snow', 4, 58), { seed: 1 }],
  ['u1', 'land', at('city', 18, 86), { note: 'city' }], ['u2', 'land', at('city', 40, 22), { mats: { horn: 2 } }], ['u3', 'land', at('city', -42, -20), { relic: 'Cracked halo' }], ['u4', 'land', at('city', 28, -44), { mats: { amber: 1 } }], ['u5', 'land', at('city', -30, 40), { mats: { horn: 1, steel: 2 } }],
  ['r1', 'land', raw(48, -8), { note: 'ring' }], ['r2', 'land', raw(118, -92), { mats: { amber: 1 } }], ['r3', 'land', raw(-122, -110), { mats: { amber: 1 } }], ['r4', 'land', raw(-84, -34), { seed: 1 }], ['r5', 'land', raw(92, -240), { relic: 'Golden splinter' }], ['r6', 'land', raw(-70, -262), { mats: { amber: 1, bone: 2 } }],
  ['w1', 'land', raw(-108, 296), { mats: { bone: 2 } }], ['w2', 'land', raw(-60, 128), { note: 'wood' }], ['w3', 'land', raw(-176, 20), { souls: 150 }], ['w4', 'land', raw(120, 220), { mats: { steel: 2 } }], ['w5', 'land', raw(150, 20), { souls: 140 }], ['w6', 'land', raw(-226, 286), { pts: 1, souls: 60 }], ['w7', 'land', raw(196, 300), { pts: 1 }], ['w8', 'land', raw(390, -60), { pts: 1, mats: { frost: 1 } }], ['w9', 'land', raw(-420, 40), { pts: 1, mats: { bone: 1 } }],
  ['t1', 'tunnel', CRYPT.note, { note: 'crypt' }], ['t2', 'tunnel', CRYPT.relic, { relic: 'Tooth of the first Snape', mats: { bone: 3 } }],
  ['h1', 'hollow', HOLLOW_AT.relic, { relic: 'Violet ember' }], ['h2', 'hollow', HOLLOW_AT.iron, { mats: { steel: 4, amber: 1 } }], ['h3', 'hollow', HOLLOW_AT.note, { note: 'hollow' }],
];
/** id, place, who. mul: how hard they are. when(flags), night: only after dark, once: they do not come back */
const G = (id, p, kinds, o = {}) => ({ id, zone: 'land', at: p, kinds, ...o }), W = 'w_wraith', H = 'w_hollow', R = 'w_rime', F = 'w_frozen', D = 'w_fiend';
export const GROUPS = [
  G('st1', raw(-30, 268), [W, W], { mul: .7 }), G('st2', raw(62, 262), [W, W], { mul: .8 }),
  G('fa1', at('farm', 46, 6), [W, W, W]), G('fa2', at('farm', 4, 26), [W, H, W]), G('fa3', at('farm', -6, -46), [W, W, H]), G('fa4', at('farm', 22, -42), [H, W, W]), G('fa5', at('farm', 32, 26), [W, W], { mul: .9 }), G('fa6', at('farm', -50, 34), [H, H], { night: 1 }),
  G('ca1', at('castle', 0, 64), [H, H], { mul: 1.1 }), G('ca2', at('castle', -14, 18), [H, H, W], { mul: 1.2 }), G('ca3', at('castle', 20, 8), [H, H, H], { mul: 1.2 }), G('ca4', at('castle', 2, -25), [H, W, W, H], { mul: 1.25 }),
  G('sn1', at('snow', -62, 18), [R, R]), G('sn2', at('snow', -24, 14), [R, F, R]), G('sn3', at('snow', 24, 26), [R, R, F]), G('sn4', at('snow', 30, -22), [F, F]), G('sn5', at('snow', -10, -38), [R, R, R, F]),
  G('ci1', at('city', 0, 52), [D, D], { mul: 1.1, when: f => f.open }), G('ci2', at('city', -26, 26), [D, D, H], { mul: 1.15, when: f => f.open }), G('ci3', at('city', 28, 20), [D, D, D], { mul: 1.15, when: f => f.open }), G('ci4', at('city', -14, -6), [D, 'w_butcher', D], { mul: 1.1, when: f => f.open }), G('ci5', at('city', 24, -30), [D, D, D, H], { mul: 1.2, when: f => f.open }), G('ci6', at('city', -34, -36), ['w_butcher', D], { mul: 1.2, when: f => f.open }),
  G('ri1', raw(70, -20), [W, H]), G('ri2', raw(-118, -84), [H, H, W], { mul: 1.1 }), G('ri3', raw(122, -160), [W, W, H], { mul: 1.1 }), G('wo1', raw(-96, 224), [W, W]), G('wo2', raw(-150, 120), [W, H]), G('wo3', raw(-60, 60), [W, W, W]), G('he1', raw(140, 170), [R, W]), G('he2', raw(150, 60), [W, W, H]), G('he3', raw(180, -60), [H, D], { mul: 1.1 }),
  // the ones who roam: optional, strong, each with its own thing
  G('keeper', raw(-92, -196), ['w_keeper'], { once: 1, great: 1, card: ['The Gravekeeper', 'He is still counting them'], give: { seed: 1, pts: 2 } }), G('knight', raw(246, -28), ['w_knight'], { once: 1, great: 1, card: ['The Frozen Knight', 'Sworn to a king nobody remembers'], give: { relic: 'Knight\'s last breath', pts: 2 } }), G('antler', raw(-130, 172), ['w_antler'], { once: 1, great: 1, night: 1, card: ['The Antlered One', 'Count the trees again'], give: { relic: 'Velvet of the Antlered One', pts: 2 } }),
  ...CRYPT.foes.map((p, i) => ({ id: 'tu' + i, zone: 'tunnel', at: p, kinds: i === 1 ? [H, W] : [W, W], mul: 1 })), ...HOLLOW_AT.foes.map((p, i) => ({ id: 'ho' + i, zone: 'hollow', at: p, kinds: i % 3 === 1 ? [H] : i % 2 ? [H, W] : [W, W], mul: 1.15, tight: 1 })),
];
export const REGION = { start: 'Where the road ends', farm: 'Nobody has brought the harvest in', castle: 'Something under it is awake', snow: 'It fell in one night', city: 'It takes one and sends two away', ruins: 'All of it was one garden once', white: 'Follow the poles', wood: 'It is quieter than it should be', heath: 'Wind, and stones that were walls' };
