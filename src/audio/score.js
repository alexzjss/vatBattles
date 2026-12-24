// The orchestral score: one engine, and a theme for each boss (keys are the ids in combat/bosses.js).
// level: 0 menu, 1..3 fight phases, 4 victory. n counts sixteenths, s is the length of one in seconds.
import { hz, voice, pluck, taiko, snare, tick, anvil, brass, choir, organ, flute, bellNote } from './synth.js';

const lead = {
  brass, choir: (a, m, d, v, at, o) => choir(a, m, d, v * .6, at, o), flute, organ, bell: bellNote,
  harp: (a, m, d, v, at, o) => { pluck(a, m, v * 4, { at, out: o, bright: .8, dur: 1.2, wet: .4 }); pluck(a, m + 12, v * 2, { at: at + .03, out: o, bright: .6, dur: 1, wet: .5 }); },
  box: (a, m, d, v, at, o) => bellNote(a, m + 12, .3, v * .8, at, o),
};

/* percussion, one bar of sixteenths at a time */
const drums = {
  epic(a, o, at, st, l) { if (st === 0) taiko(a, at, o, .85, 70); if (st === 10 || (l > 1 && (st === 6 || st === 14)) || (l === 3 && st % 4 === 2)) taiko(a, at, o, .45, 92); if (st === 4 || st === 12) snare(a, at, o, l === 1 ? .14 : .26); },
  gallop(a, o, at, st, l) { if (st % 4 === 0) taiko(a, at, o, st % 8 ? .5 : .8, 78); if (st % 4 === 2 || st % 4 === 3) taiko(a, at, o, l === 1 ? .2 : .32, 130); if (l > 1 && (st === 4 || st === 12)) snare(a, at, o, .24); },
  march(a, o, at, st, l) { if (st === 0 || st === 8) taiko(a, at, o, .7, 66); if ([0, 4, 6, 8, 12, 14, 15].includes(st)) snare(a, at, o, st % 4 ? .1 : .22); if (l > 1 && st % 2) snare(a, at, o, .05); if (l === 3 && st === 10) taiko(a, at, o, .5, 90); },
  clock(a, o, at, st, l) { if (st % (l === 3 ? 1 : 2) === 0) tick(a, at, o, st % 4 === 0 ? .09 : .045, st % 4 < 2 ? 2100 : 1500); if (st === 0 || (l > 1 && st === 8)) taiko(a, at, o, .75, 72); if (l > 1 && (st === 6 || st === 11 || st === 14)) taiko(a, at, o, .35, 110); },
  heavy(a, o, at, st, l) { if (st === 0) taiko(a, at, o, 1, 55); if (st === 8) anvil(a, at, o, l === 1 ? .07 : .12); if (l > 1 && (st === 3 || st === 11)) taiko(a, at, o, .55, 70); if (l === 3 && st % 4 === 2) taiko(a, at, o, .35, 100); },
  tribal(a, o, at, st, l) { if ([0, 3, 8, 11].includes(st)) taiko(a, at, o, st % 8 ? .4 : .75, 80); if ([6, 14].includes(st) || (l > 1 && [2, 5, 10, 13].includes(st))) taiko(a, at, o, .24, 160); if (l === 3 && st % 2) tick(a, at, o, .04, 900); },
  heart(a, o, at, st, l) { if (st === 0 || st === 3) a.tone(72, 38, .3, st ? .4 : .65, 'sine', { at, out: o }); if (l > 1 && (st === 8 || st === 11)) a.tone(72, 38, .3, .35, 'sine', { at, out: o }); if (l === 3 && st % 2 === 0) tick(a, at, o, .03, 700); },
};

const _ = null;
/** two bars of melody: offsets from the chord root, one slot per eighth */
const TUNES = {
  hero: [[12, _, _, 14, 15, _, 19, _], [20, _, 19, _, 16, _, 12, _]],
  clock: [[19, 19, _, 15, 19, _, 22, _], [24, _, 22, 19, 15, _, 12, _]],
  chant: [[12, _, 13, _, 12, _, _, _], [15, _, 13, 12, 8, _, _, _]],
  fanfare: [[12, 12, 19, _, 17, 19, 24, _], [22, _, 19, _, 17, 19, 15, _]],
  snake: [[12, 13, 16, 13, 12, _, 8, _], [7, 8, 12, _, 13, _, 12, _]],
  proud: [[24, _, _, 23, 24, _, 19, _], [20, _, 19, 17, 19, _, _, _]],
  lull: [[24, _, 19, _, 22, _, 19, _], [20, _, _, 19, 15, _, _, _]],
  devil: [[18, _, _, _, 19, _, 18, _], [12, _, 18, _, 13, _, _, _]],
};
const OST = [0, 0, 12, 0, 'x', 0, 12, 0, 7, 0, 12, 0, 'x', 0, 7, 0]; // 'x' is the chord's third
const theme = (bpm, roots, thirds, o = {}) => ({ bpm, roots, thirds, drums: 'epic', lead: 'brass', tune: 'hero', ost: OST, pad: 'choir', ...o });
const BASE = theme([140, 148, 156], [48, 44, 51, 46, 48, 44, 41, 43], [3, 4, 4, 4, 3, 4, 3, 4]);

export const THEMES = {
  akademia: theme([132, 142, 152], [46, 45, 41, 43, 46, 48, 41, 45], [3, 4, 4, 3, 3, 4, 4, 4], { drums: 'clock', tune: 'chant', lead: 'flute', chant: 1 }),
  procession: theme([112, 124, 136], [50, 43, 46, 45, 50, 53, 48, 45], [3, 3, 4, 4, 3, 4, 4, 4], { drums: 'march', tune: 'fanfare', pad: 'low' }),
  marksman: theme([138, 150, 162], [45, 41, 46, 44, 45, 50, 43, 44], [3, 4, 4, 4, 3, 3, 4, 4], { drums: 'clock', tune: 'devil', lead: 'harp' }),
  cronos: theme([138, 146, 156], [50, 46, 43, 45, 50, 46, 41, 45], [3, 4, 3, 4, 3, 4, 4, 4], { drums: 'clock', tune: 'clock', toll: 1 }),
  crono: theme([150, 158, 168], [52, 48, 45, 47, 52, 48, 50, 47], [3, 4, 3, 4, 3, 4, 4, 4], { drums: 'clock', tune: 'clock', lead: 'harp', arp: 1 }),
  omega: theme([140, 150, 160], [48, 44, 41, 43, 48, 51, 44, 43], [3, 4, 3, 4, 3, 4, 4, 4]),
  ritual: theme([126, 138, 152], [45, 46, 45, 43, 45, 46, 48, 46], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'tribal', tune: 'snake', lead: 'flute', chant: 1 }),
  trovao: theme([148, 158, 170], [52, 48, 55, 50, 52, 48, 45, 47], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'gallop', tune: 'fanfare', crash: 2 }),
  castle: theme([116, 126, 136], [45, 41, 46, 40, 45, 41, 38, 40], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'march', tune: 'proud', lead: 'organ', pad: 'low' }),
  muster: theme([124, 132, 140], [45, 48, 41, 43, 45, 48, 50, 40], [3, 3, 4, 4, 3, 3, 3, 4], { drums: 'march', tune: 'proud', lead: 'organ', pad: 'low' }),
  agouro: theme([134, 150, 160], [40, 40, 43, 42, 40, 47, 45, 42], [3, 3, 4, 4, 3, 3, 4, 4], { drums: 'march', tune: 'devil', lead: 'organ', pad: 'low' }),
  alkor: theme([126, 138, 150], [45, 44, 41, 40, 45, 48, 46, 40], [3, 4, 4, 4, 3, 4, 4, 4], { drums: 'march', tune: 'devil', lead: 'organ', pad: 'low' }),
  bruce: theme([138, 150, 158], [38, 46, 41, 45, 38, 46, 43, 45], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'march', tune: 'proud', lead: 'organ', pad: 'low' }),
  claw: theme([128, 142, 150], [45, 46, 45, 41, 45, 46, 48, 40], [3, 4, 3, 4, 3, 4, 3, 4], { drums: 'tribal', tune: 'devil', lead: 'organ', pad: 'low' }),
  dummy: theme([96, 96, 96], [48, 53, 45, 55, 48, 53, 50, 55], [4, 4, 3, 4, 4, 4, 3, 4], { calm: 1, lead: 'harp' }),
  guardian: theme([112, 122, 134], [46, 42, 44, 41, 46, 42, 39, 41], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'heavy', tune: 'chant', pad: 'low' }),
  mamon: theme([132, 140, 150], [50, 46, 43, 45, 50, 53, 46, 45], [3, 4, 3, 4, 3, 4, 4, 4], { tune: 'proud', lead: 'organ', arp: 1 }),
  eclipse: theme([108, 112, 120], [43, 39, 41, 38, 43, 46, 41, 38], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'heavy', tune: 'chant', pad: 'low' }),
  camp: theme([124, 132, 140], [43, 46, 41, 48, 43, 39, 46, 38], [3, 4, 4, 3, 3, 4, 4, 4], { drums: 'march', tune: 'fanfare', pad: 'low' }),
  hooded: theme([116, 128, 144], [38, 41, 37, 45, 38, 34, 36, 37], [3, 3, 4, 3, 3, 4, 3, 4], { drums: 'clock', tune: 'chant', pad: 'choir' }),
  square: theme([120, 132, 144], [48, 53, 43, 48, 45, 53, 50, 43], [3, 3, 4, 3, 4, 3, 4, 4], { drums: 'march', tune: 'fanfare', pad: 'low' }),
  one: theme([144, 154, 164], [48, 55, 57, 53, 48, 55, 53, 55], [4, 4, 3, 4, 4, 4, 4, 4], { drums: 'march', tune: 'fanfare', dark: [48, 49, 48, 46, 48, 49, 51, 49], crash: 2 }),
  trent: theme([138, 148, 160], [48, 48, 44, 46, 48, 51, 44, 43], [3, 3, 4, 4, 3, 4, 4, 4], { drums: 'march', tune: 'proud', pad: 'low', toll: 1 }),
  wyrm: theme([150, 160, 172], [50, 46, 53, 48, 50, 46, 43, 45], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'gallop', tune: 'fanfare', crash: 2 }),
  fallen: theme([134, 146, 160], [48, 44, 41, 43, 48, 49, 44, 43], [3, 4, 3, 4, 3, 4, 4, 4], { drums: 'heavy', tune: 'proud', lead: 'organ', dark: [48, 49, 48, 44, 48, 49, 51, 43], crash: 2 }),
  kansas: theme([76, 84, 92], [45, 45, 46, 45, 45, 45, 44, 45], [3, 3, 4, 3, 3, 3, 3, 3], { drums: 'heart', tune: 'lull', lead: 'box', calm: 1 }),
  reaper: theme([92, 108, 132], [45, 46, 45, 51, 45, 46, 44, 45], [3, 4, 3, 3, 3, 4, 3, 3], { drums: 'heart', tune: 'lull', lead: 'box', pad: 'choir' }),
  azazel: theme([120, 132, 148], [43, 49, 43, 44, 43, 49, 51, 44], [3, 3, 3, 4, 3, 3, 3, 4], { drums: 'heavy', tune: 'devil', lead: 'organ', chant: 1 }),
  shade: theme([134, 146, 158], [47, 48, 47, 45, 47, 48, 50, 48], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'tribal', tune: 'devil', lead: 'flute', echo: 1 }),
  // The open world: walking, fighting, the Hollow
  wild: theme([72, 72, 72], [45, 48, 41, 43, 45, 50, 48, 40], [3, 4, 4, 4, 3, 3, 4, 3], { drums: 'heart', tune: 'lull', lead: 'flute', calm: 1 }), wildfight: theme([124, 132, 144], [45, 41, 43, 40, 45, 48, 43, 44], [3, 4, 4, 3, 3, 4, 4, 4], { drums: 'tribal', tune: 'proud', lead: 'brass' }), wildhollow: theme([84, 84, 84], [42, 43, 42, 45, 42, 49, 48, 43], [3, 4, 3, 3, 3, 3, 4, 4], { drums: 'heart', tune: 'chant', lead: 'organ', calm: 1, chant: 1 }),
  sata: theme([138, 150, 164], [42, 43, 45, 43, 42, 49, 48, 43], [3, 4, 3, 4, 3, 3, 4, 4], { drums: 'tribal', tune: 'devil', lead: 'flute', chant: 1 }), mamonwild: theme([134, 146, 160], [40, 41, 40, 46, 40, 43, 41, 47], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'heavy', tune: 'devil', lead: 'organ', chant: 1 }),
  // The Hunts: a quiet camp, then one theme for each creature
  hunts: theme([80, 80, 80], [45, 53, 48, 43, 45, 53, 50, 52], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'heart', tune: 'lull', lead: 'harp', calm: 1 }),
  wendigo: theme([128, 138, 150], [43, 44, 43, 41, 43, 44, 46, 44], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'tribal', tune: 'devil', lead: 'flute', chant: 1 }),
  serpent: theme([120, 132, 146], [45, 46, 50, 48, 45, 46, 43, 44], [3, 4, 3, 4, 3, 4, 4, 4], { drums: 'tribal', tune: 'snake', lead: 'harp', arp: 1 }),
  thunder: theme([140, 150, 162], [50, 46, 53, 48, 50, 46, 43, 45], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'gallop', tune: 'proud', crash: 2 }),
  frogman: theme([126, 138, 150], [41, 42, 41, 46, 41, 42, 39, 40], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'heavy', tune: 'snake', pad: 'low' }),
  piasa: theme([142, 152, 164], [47, 43, 50, 45, 47, 43, 40, 42], [3, 4, 4, 4, 3, 4, 3, 4], { drums: 'gallop', tune: 'fanfare', crash: 2 }),
  primordial: theme([116, 128, 142], [40, 41, 40, 38, 40, 41, 43, 41], [3, 4, 3, 3, 3, 4, 4, 4], { drums: 'march', tune: 'chant', pad: 'low', toll: 1 }),
  raven: theme([146, 156, 170], [46, 47, 46, 42, 46, 47, 49, 47], [3, 4, 3, 4, 3, 4, 4, 4], { drums: 'heavy', tune: 'devil', lead: 'organ', crash: 2 }),
};
THEMES.cell = theme([92, 108, 108], [45, 45, 44, 45, 43, 43, 44, 45], [3, 3, 3, 3, 3, 4, 3, 3], { drums: 'heart', tune: 'lull', lead: 'box' }); /* battle 18: a lullaby that starts to run */
THEMES.sick_shinkai = THEMES.sick_thomas = THEMES.sick_mikhail = theme([128, 140, 140], [45, 45, 44, 45, 43, 43, 44, 45], [3, 3, 3, 3, 3, 4, 3, 3], { drums: 'tribal', tune: 'lull', lead: 'flute' });
THEMES.mamonfury = THEMES.mamon; THEMES.blackring = THEMES.shade; THEMES.headmaster = THEMES.azazel; THEMES.engine = THEMES.cronos;
const of = id => THEMES[id] || BASE;
export const bpm = (l, id) => l < 1 || l > 3 ? 72 : of(id).bpm[l - 1];

export function seq(a, n, at, l, s, id) {
  const o = a.mus, bar = n >> 4, st = n % 16, i = bar % 8, T = l === 0 || l === 4 ? BASE : of(id);
  const r = (l === 3 && T.dark || T.roots)[i], th = T.thirds[i];
  if (l === 0 || l === 4) { // menu and victory belong to nobody
    if (st === 0) { for (const k of [0, 7, 12 + th]) choir(a, r + 12 + k, s * 15, l === 4 ? .045 : .032, at, o); voice(a, hz(r - 12), s * 15, .09, { at, out: o, type: 'triangle', att: .6 }); }
    if (st % 4 === 0) pluck(a, r + 24 + [0, 7, 12, th + 12][st / 4], .14, { at, out: o, bright: .3, dur: 2.2, wet: .6 });
    if (l === 4 && st % 8 === 0) { brass(a, r + 24 + (st ? 7 : 12), s * 7, .07, at, o); taiko(a, at, o, .6, 65); }
    return;
  }
  drums[T.drums](a, o, at, st, l);
  if (T.calm) { // low and sparse: room to listen
    if (st === 0) { voice(a, hz(r - 12), s * 15, .08, { at, out: o, type: 'triangle', att: .8, rel: .8 }); if (i % 2 === 0 || l > 1) choir(a, r + 12 + (l > 1 ? 6 : 0), s * 14, .016, at, o); }
    if (l > 1 && st % 4 === 2) pluck(a, r + 24 + [0, th, 7, th][st >> 2], .1, { at, out: o, bright: .3, dur: 1.6, wet: .6 });
  } else {
    const k = T.ost[st] === 'x' ? th : T.ost[st];
    if (l > 1 || st % 2 === 0) voice(a, hz(r + 12 + k), s * .7, st % 4 === 0 ? .075 : .048, { at, out: o, lp: 2600, att: .012, rel: .05, detune: [-10, 10], wet: .15 });
    if (st === 0) voice(a, hz(r - 12), s * 14, .12, { at, out: o, lp: 260, att: .05 });
    if (bar % 4 === 3 && st > 7) snare(a, at, o, .05 + (st - 8) * .03);
    if (st === 0) for (const c of [0, th, 7]) T.pad === 'low' ? brass(a, r + 12 + c, s * 12, l === 1 ? .022 : .032, at, o) : choir(a, r + 24 + c, s * 14, l === 1 ? .022 : .034, at, o);
  }
  if (T.toll && st === 0 && bar % 2 === 0) bellNote(a, r + 12, 2, .12, at, o);
  if (T.arp && (l > 1 || i > 3) && st % 2 === 1) pluck(a, r + 24 + [0, th, 7, 12][(st >> 1) % 4], .09, { at, out: o, bright: .9, dur: .5 });
  if (T.chant && (st === 8 || (l === 3 && st === 12))) choir(a, r + (st === 8 ? 12 : 13), s * 3, .05, at, o);
  const note = st % 2 ? null : TUNES[T.tune][bar % 2][st / 2];
  if (note != null && (l > 1 || i > 3 || T.calm)) {
    const play = lead[T.lead], m = r + 12 + note, d = s * 3.5;
    play(a, m, d, .085, at, o); if (l === 3 && !T.calm) play(a, m + 12, d, .045, at, o);
    if (T.echo) play(a, m, d, .03, at + s * 3, o); // its shadow plays it again
  }
  if (st === 0 && bar % (T.crash ? T.crash * 2 : 4) === 0 && !T.calm) a.noise(1.6, .18, 6000, 3000, { at, out: o, type: 'highpass', wet: .6 });
}
