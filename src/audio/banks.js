// Anime sound options: three scores and three effect packs, all synthesised. Both work on an Audio (core/audio.js) that has already started.
import { rand } from '../core/math.js';

const hz = m => 440 * 2 ** ((m - 69) / 12);

/* ---------- instruments ---------- */
const curves = new WeakMap();
/** one shared overdrive per destination: many strings into it make a guitar amp */
function amp(a, out) {
  let m = curves.get(a.c); if (!m) curves.set(a.c, m = new Map()); let n = m.get(out); if (n) return n;
  const c = a.c, sh = c.createWaveShaper(), lp = c.createBiquadFilter(), g = c.createGain(), k = new Float32Array(1024);
  for (let i = 0; i < k.length; i++) { const x = i / 512 - 1; k[i] = Math.tanh(x * 6); }
  sh.curve = k; lp.type = 'lowpass'; lp.frequency.value = 3400; g.gain.value = .2; n = c.createGain(); n.connect(sh).connect(lp).connect(g).connect(out); m.set(out, n); return n;
}

/** sustained voice with its own envelope, vibrato and filters */
function voice(a, f, dur, vol, { at = 0, out, type = 'sawtooth', att = .02, rel = .1, wet = 0, lp = 0, bp, vib = 0, bend = 1, detune = [0] } = {}) {
  const c = a.c, t = c.currentTime + at, g = c.createGain(), end = t + dur + rel;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur)); g.gain.linearRampToValueAtTime(0, end);
  let head = g;
  if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; q.connect(g); head = q; }
  if (bp) { head = c.createGain(); for (const [freq, Q, v] of bp) { const q = c.createBiquadFilter(), n = c.createGain(); q.type = 'bandpass'; q.frequency.value = freq; q.Q.value = Q; n.gain.value = v; head.connect(q).connect(n).connect(g); } }
  for (const d of detune) {
    const o = c.createOscillator(); o.type = type; o.detune.value = d; o.frequency.setValueAtTime(f * bend, t); o.frequency.exponentialRampToValueAtTime(f, t + .07);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vib, t + Math.min(dur, .35)); l.connect(lg).connect(o.frequency); l.start(t); l.stop(end); }
    o.connect(head); o.start(t); o.stop(end);
  }
  g.connect(out || a.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(a.rev); }
}

const strings = new WeakMap();
/** Karplus-Strong plucked string (shamisen, koto). bright: 0..1 */
function pluck(a, m, vol, { at = 0, out, bright = .5, dur = 1, wet = .15 } = {}) {
  const c = a.c, sr = c.sampleRate, key = `${m}|${bright}|${dur}`; let map = strings.get(c); if (!map) strings.set(c, map = new Map()); let buf = map.get(key);
  if (!buf) {
    const n = Math.round(sr / hz(m)), len = Math.round(sr * dur), ring = new Float32Array(n); buf = c.createBuffer(1, len, sr); const d = buf.getChannelData(0);
    let p = 0; for (let i = 0; i < n; i++) { p += (Math.random() * 2 - 1 - p) * (.25 + bright * .75); ring[i] = p; }
    for (let i = 0; i < len; i++) { const j = i % n, v = ring[j]; d[i] = v * (1 - i / len); ring[j] = (v * (.5 + bright * .3) + ring[(j + 1) % n] * (.5 - bright * .3)) * .995; }
    map.set(key, buf);
  }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g).connect(out || a.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(a.rev); } s.start(c.currentTime + at);
}

const kick = (a, at, out, v = .6) => { a.tone(160, 40, .17, v, 'sine', { at, out }); a.noise(.012, v * .35, 3600, 1800, { at, out }); };
const snare = (a, at, out, v = .3) => { a.noise(.18, v, 2400, 1100, { at, out, Q: .5, wet: .15 }); a.tone(230, 150, .09, v * .7, 'triangle', { at, out }); };
const hat = (a, at, out, v = .08, d = .035) => a.noise(d, v, 9500, 8500, { at, out, type: 'highpass' });
const taiko = (a, at, out, v = .7, f = 98) => { a.tone(f * 1.5, f * .55, .42, v, 'sine', { at, out, wet: .35 }); a.noise(.07, v * .45, 900, 220, { at, out, type: 'lowpass', wet: .3 }); };
const rim = (a, at, out, v = .2) => { a.tone(1150, 900, .045, v, 'square', { at, out }); a.noise(.02, v, 3200, 2600, { at, out, Q: 3 }); };
const gtr = (a, m, dur, vol, at, out) => voice(a, hz(m), dur, vol, { at, out: amp(a, out), att: .005, rel: .04, detune: [-7, 7] });
const brass = (a, m, dur, vol, at, out) => voice(a, hz(m), dur, vol, { at, out, att: .05, rel: .2, lp: 2200, detune: [-9, 0, 9], wet: .3 });
const choir = (a, m, dur, vol, at, out) => voice(a, hz(m), dur, vol * 3.2, { at, out, att: .25, rel: .5, bp: [[700, 6, 1], [1150, 7, .6], [2700, 8, .25]], detune: [-12, -4, 4, 12], vib: .006, wet: .6 });
const flute = (a, m, dur, vol, at, out) => { voice(a, hz(m), dur, vol, { at, out, type: 'sine', att: .08, rel: .18, vib: .018, bend: .94, wet: .5 }); a.noise(Math.min(dur, .5), vol * .5, hz(m) * 2, hz(m) * 2, { at, out, Q: 9, a: .03, wet: .3 }); };

/* ---------- scores ---------- */
// level: 0 menu, 1..3 fight phases, 4 victory. n counts sixteenths, s is the length of one in seconds.

/** shonen rock: royal road progression, power chords, double kick, soaring lead */
const rockRoots = [46, 48, 45, 50, 46, 48, 50, 50]; // Bb C Am Dm | Bb C Dm Dm
const rockHooks = [[74, 0, 77, 0, 79, 0, 0, 81, 79, 0, 77, 0, 74, 0, 0, 0], [76, 0, 79, 0, 81, 0, 0, 84, 81, 0, 79, 0, 76, 0, 0, 0], [72, 0, 76, 0, 81, 0, 0, 0, 79, 0, 76, 0, 72, 0, 74, 0], [74, 0, 0, 0, 77, 0, 81, 0, 86, 0, 0, 0, 84, 0, 81, 0]];
const rock = {
  name: 'Shonen Rock', bpm: l => [92, 164, 172, 180, 92][l] || 92,
  seq(a, n, at, l, s) {
    const o = a.mus, bar = n >> 4, st = n % 16, r = rockRoots[bar % 8], minor = r % 12 === 2 || r % 12 === 9, third = minor ? 3 : 4;
    if (l === 0 || l === 4) { // ending-theme ballad
      if (st % 2 === 0) pluck(a, r + 12 + [0, 7, 12, 12 + third, 19, 12 + third, 12, 7][st / 2], .2, { at, out: o, bright: .8, dur: 1.4, wet: .4 });
      if (st === 0) { for (const k of [0, third, 7]) voice(a, hz(r + 24 + k), s * 15, .018, { at, out: o, att: .5, lp: 1600, detune: [-8, 8], wet: .4 }); voice(a, hz(r - 12), s * 14, .12, { at, out: o, type: 'sine', att: .05 }); }
      if (l === 4 && st % 4 === 0) brass(a, r + 36 + [0, third, 7, 12][st / 4], s * 3, .05, at, o);
      return;
    }
    if (l === 1 ? [0, 6, 8, 10].includes(st) : l === 2 ? [0, 2, 6, 8, 10, 14].includes(st) : st % 2 === 0) kick(a, at, o);
    if (st === 4 || st === 12 || (bar % 8 === 7 && st > 11)) snare(a, at, o, .34);
    if (st % (l > 1 ? 2 : 4) === 0) hat(a, at, o, st % 4 ? .07 : .1);
    if (st === 0 && bar % 4 === 0) a.noise(1.1, .2, 7000, 4000, { at, out: o, type: 'highpass', wet: .4 }); // crash
    const chug = l === 1 ? [0, 3, 6, 8, 11, 14] : [0, 2, 3, 6, 8, 10, 11, 14];
    if (chug.includes(st)) for (const k of [0, 7, 12]) gtr(a, r + k, s * (st % 8 === 0 ? 2.6 : 1.1), .15, at, o);
    if (st % 2 === 0) voice(a, hz(r - 12), s * 1.6, .13, { at, out: o, lp: 420, att: .004, rel: .03 });
    const hook = rockHooks[bar % 4][st];
    if (hook && (l > 1 || bar % 8 > 3)) { voice(a, hz(hook), s * 2.6, .05, { at, out: amp(a, o), att: .01, vib: .012, bend: .97 }); if (l === 3) voice(a, hz(hook + 12), s * 2.4, .028, { at, out: o, type: 'square', att: .01, vib: .012, wet: .3 }); }
    if (l === 3 && st === 0) for (const k of [0, third, 7]) brass(a, r + 24 + k, s * 6, .03, at, o);
  },
};

/** wafu: taiko, shamisen, koto and shakuhachi over a Japanese in scale on D */
const IN = [0, 1, 5, 7, 8], inNote = (i, base = 62) => base + 12 * Math.floor(i / 5) + IN[((i % 5) + 5) % 5];
const shami = [[0, 0, 5, 0, 3, 0, 2, 3, 0, 0, 5, 6, 5, 3, 2, 1], [0, 0, 5, 0, 3, 0, 2, 3, 7, 6, 5, 3, 2, 3, 2, 1], [5, 5, 8, 5, 7, 5, 6, 5, 3, 3, 6, 3, 5, 3, 2, 1]];
const wafu = {
  name: 'Wafu (samurai)', bpm: l => [70, 128, 136, 148, 70][l] || 70,
  seq(a, n, at, l, s) {
    const o = a.mus, bar = n >> 4, st = n % 16;
    if (l === 0 || l === 4) {
      if ([0, 3, 6, 10, 12].includes(st)) pluck(a, inNote([0, 2, 3, 5, 7, 8, 7, 5][(bar * 3 + st) % 8]), .28, { at, out: o, bright: .35, dur: 2, wet: .5 });
      if (st === 0 && bar % 2 === 0) flute(a, inNote([5, 7, 6, 3][(bar >> 1) % 4]), s * 22, .09, at, o);
      if (st === 0 && bar % 4 === 0) { taiko(a, at, o, .35, 70); voice(a, hz(38), s * 60, .05, { at, out: o, type: 'triangle', att: 1.5, rel: 1.5 }); }
      if (l === 4 && st % 4 === 0) taiko(a, at, o, .5);
      return;
    }
    const big = l === 1 ? [0, 8, 11] : l === 2 ? [0, 3, 8, 11, 14] : [0, 2, 3, 6, 8, 10, 11, 14];
    if (big.includes(st)) taiko(a, at, o, st % 8 === 0 ? .8 : .5);
    if (st === 4 || st === 12) taiko(a, at, o, .45, 165);
    if (st % (l > 1 ? 1 : 2) === 0) rim(a, at, o, st % 4 === 2 ? .12 : .05);
    if (bar % 4 === 3 && st >= 12) taiko(a, at, o, .35 + (st - 12) * .12, 130);
    const line = shami[(bar >> 1) % 3][st];
    if (l > 1 || st % 2 === 0) pluck(a, inNote(line, 50), .42, { at, out: o, bright: .95, dur: .5 });
    if (l === 3) pluck(a, inNote(line, 62), .2, { at: at + .012, out: o, bright: .95, dur: .4 });
    if (st === 0 && bar % 2 === 0 && (l > 1 || bar % 8 > 3)) flute(a, inNote([8, 10, 7, 11][(bar >> 1) % 4]), s * 12, .1, at, o);
    if (st === 14 && bar % 2 === 1 && l > 1) flute(a, inNote(12), s * 2, .08, at, o);
    if (st % 4 === 0) voice(a, hz(38), s * 3, .1, { at, out: o, lp: 300 });
  },
};

/** epic: string ostinato, choir, brass and timpani, C minor */
const epicRoots = [48, 44, 51, 46, 48, 44, 41, 43], epicThird = [3, 4, 4, 4, 3, 4, 3, 4];
const epic = {
  name: 'Orquestra épica', bpm: l => [72, 140, 148, 156, 72][l] || 72,
  seq(a, n, at, l, s) {
    const o = a.mus, bar = n >> 4, st = n % 16, i = bar % 8, r = epicRoots[i], th = epicThird[i];
    if (l === 0 || l === 4) {
      if (st === 0) { for (const k of [0, 7, 12 + th]) choir(a, r + 12 + k, s * 15, l === 4 ? .045 : .032, at, o); voice(a, hz(r - 12), s * 15, .09, { at, out: o, type: 'triangle', att: .6 }); }
      if (st % 4 === 0) pluck(a, r + 24 + [0, 7, 12, th + 12][st / 4], .14, { at, out: o, bright: .3, dur: 2.2, wet: .6 });
      if (l === 4 && st % 8 === 0) { brass(a, r + 24 + (st ? 7 : 12), s * 7, .07, at, o); taiko(a, at, o, .6, 65); }
      return;
    }
    const ost = [0, 0, 12, 0, th, 0, 12, 0, 7, 0, 12, 0, th, 0, 7, 0][st];
    if (l > 1 || st % 2 === 0) voice(a, hz(r + 12 + ost), s * .7, st % 4 === 0 ? .075 : .048, { at, out: o, lp: 2600, att: .012, rel: .05, detune: [-10, 10], wet: .15 });
    if (st === 0) { taiko(a, at, o, .85, 70); voice(a, hz(r - 12), s * 14, .12, { at, out: o, lp: 260, att: .05 }); }
    if (st === 10 || (l > 1 && (st === 6 || st === 14)) || (l === 3 && st % 4 === 2)) taiko(a, at, o, .45, 92);
    if (st === 4 || st === 12) snare(a, at, o, l === 1 ? .14 : .26);
    if (bar % 4 === 3 && st > 7) snare(a, at, o, .05 + (st - 8) * .03);
    if (st === 0) for (const k of [0, th, 7]) choir(a, r + 24 + k, s * 14, l === 1 ? .022 : .034, at, o);
    const theme = [[12, 0, 0, 0, 0, 0, 14, 0, 15, 0, 0, 0, 19, 0, 0, 0], [20, 0, 0, 0, 19, 0, 0, 0, 16, 0, 0, 0, 12, 0, 0, 0]][bar % 2][st];
    if (theme && (l > 1 || i > 3)) { const m = r + 12 + theme; brass(a, m, s * 4, .085, at, o); if (l === 3) brass(a, m + 12, s * 4, .045, at, o); }
    if (st === 0 && bar % 4 === 0) a.noise(1.6, .18, 6000, 3000, { at, out: o, type: 'highpass', wet: .6 });
  },
};

export const SCORES = { rock, wafu, epic };

/* ---------- effect packs ---------- */
const ping = (a, list, v, d, o = {}) => { for (const [f, g] of list) a.tone(f, f * .996, d * rand(.8, 1.2), g * v, o.type || 'sine', { wet: o.wet ?? .5, at: o.at || 0 }); };
const rise = (a, f0, f1, dur, v, at = 0) => voice(a, f1, dur, v, { at, att: dur * .8, rel: .06, bend: f0 / f1, lp: 4200, detune: [-15, 15], wet: .4 });

/** big shonen impacts: whoosh, crack, sub drop, rising charge */
const shonen = {
  name: 'Impacto Shonen',
  swing(a, h) { a.noise(h ? .3 : .17, h ? .8 : .6, h ? 260 : 600, h ? 3000 : 4200, { Q: 2.2, a: h ? .09 : .04 }); if (h) a.tone(120, 420, .22, .16, 'sawtooth', { a: .1 }); },
  hit(a, h) { a.noise(.02, .8, 6000, 3000, { Q: .4 }); a.tone(h ? 190 : 240, 30, h ? .55 : .22, h ? .95 : .6); a.noise(h ? .45 : .16, h ? .6 : .35, 2400, 90, { type: 'lowpass', wet: h ? .55 : .15 }); if (h) { a.noise(.3, .3, 3000, 500, { at: .05, Q: 1, wet: .6 }); a.tone(62, 28, .6, .6, 'sine', { at: .03 }); } },
  parry(a, fin) { a.noise(.03, .8, 8000, 6000, { Q: .5 }); ping(a, [[1568, .24], [2349, .18], [3136, .13], [4699, .09]], fin ? 1 : .75, fin ? 1.1 : .6, { type: 'triangle', wet: .7 }); a.tone(fin ? 120 : 170, 34, fin ? .6 : .2, fin ? .85 : .5); if (fin) { a.noise(.6, .22, 800, 9000, { Q: 2, at: .03, a: .25, wet: .7 }); ping(a, [[3136, .1], [4186, .08]], 1, .9, { at: .09 }); } },
  guard(a) { a.noise(.11, .5, 1400, 350, { Q: .8 }); a.tone(210, 80, .18, .5, 'triangle'); },
  tell(a, red) { if (red) { for (const at of [0, .13]) { a.tone(233, 220, .11, .2, 'square', { at }); a.tone(311, 294, .11, .14, 'square', { at }); } a.tone(70, 55, .45, .35, 'sawtooth'); } else { rise(a, 900, 2600, .1, .07); ping(a, [[2637, .14], [3951, .09], [5274, .05]], 1, .35, { at: .09 }); } },
  dodge(a, p) { a.noise(.18, .35, 3600, 500, { Q: 1.6, a: .02 }); a.noise(.1, .18, 800, 3000, { Q: 2, at: .06 }); if (p) { rise(a, 500, 2000, .22, .06); ping(a, [[2093, .12], [3136, .09]], 1, .5, { at: .18, wet: .9 }); } },
  hurt(a) { a.tone(180, 32, .42, .95); a.noise(.25, .65, 1600, 140, { type: 'lowpass' }); a.tone(520, 180, .2, .12, 'sawtooth'); },
  boom(a, big = 1) { a.noise(.03, .7, 5000, 2000, { Q: .4 }); a.tone(110, 20, 1.2 * big, 1); a.noise(1.1 * big, .7, 1100, 50, { type: 'lowpass', wet: .7 }); a.noise(.7 * big, .25, 2500, 300, { at: .08, Q: .8, wet: .8 }); },
  aura(a) { rise(a, 55, 220, .7, .14); a.noise(.9, .3, 300, 5000, { Q: 1.4, a: .6, wet: .4 }); for (let i = 0; i < 8; i++) a.noise(.04, .2, rand(2000, 6000), rand(800, 2000), { Q: 6, at: i * .09 + rand(.04) }); },
  ultimate(a) { shonen.aura(a); ping(a, [[1760, .16], [2637, .12]], 1, .8, { at: .72 }); voice(a, hz(50), .5, .1, { at: .75, lp: 1800, detune: [-10, 0, 7, 12], wet: .6 }); a.tone(130, 22, 1.4, .75, 'sine', { at: .75 }); a.noise(1.4, .6, 3000, 60, { at: .75, type: 'lowpass', wet: .8 }); },
  ui(a, k) { if (k === 1) { a.tone(880, 880, .07, .14, 'square'); a.tone(1760, 1760, .14, .12, 'triangle', { at: .06, wet: .4 }); } else a.tone(k ? 392 : 1175, k ? 262 : 1320, .07, .11, 'triangle'); },
};

/** chanbara: steel, cut and wood */
const blade = {
  name: 'Lâmina (chanbara)',
  swing(a, h) { a.noise(h ? .2 : .11, h ? .85 : .65, h ? 1800 : 3000, h ? 7000 : 9000, { Q: 3.5, a: .03 }); ping(a, [[h ? 4200 : 5600, .03], [h ? 6300 : 8100, .02]], 1, h ? .35 : .2, { wet: .7 }); },
  hit(a, h, bare) { if (bare) { a.noise(.08, .65, 1300, 240, { Q: .9 }); a.tone(180, 55, .16, .55); return; } a.noise(h ? .16 : .09, .6, 9000, 1800, { Q: 1.6 }); a.noise(h ? .24 : .12, .4, 2600, 500, { at: .025, Q: 2.4, wet: .2 }); a.tone(h ? 140 : 190, 45, h ? .3 : .14, h ? .7 : .4); ping(a, [[2210, .09], [3540, .06]], 1, h ? .5 : .25); if (h) taiko(a, .02, a.sfx, .6, 80); },
  parry(a, fin) { a.noise(.02, .8, 9000, 7000, { Q: .4 }); ping(a, [[1397, .2], [2217, .17], [3322, .14], [4978, .1], [7040, .05]], fin ? 1.1 : .8, fin ? 1.8 : .9, { wet: .65 }); ping(a, [[1409, .1], [3345, .07]], 1, fin ? 1.4 : .6); a.tone(fin ? 130 : 180, 45, .2, .5); if (fin) rim(a, .12, a.sfx, .4); },
  guard(a) { a.noise(.05, .5, 4000, 2000, { Q: 1 }); ping(a, [[740, .16], [1175, .1], [1865, .07]], 1, .18, { type: 'triangle', wet: .15 }); a.tone(240, 120, .12, .35, 'triangle'); },
  tell(a, red) { if (red) { taiko(a, 0, a.sfx, .8, 75); taiko(a, .16, a.sfx, .55, 75); voice(a, 147, .3, .07, { type: 'square', lp: 900, bend: 1.12 }); } else { rim(a, 0, a.sfx, .35); ping(a, [[3520, .13], [5274, .08], [7902, .04]], 1, .55, { at: .02, wet: .7 }); } },
  dodge(a, p) { a.noise(.2, .3, 500, 2200, { Q: .8, a: .03 }); a.noise(.09, .12, 5000, 2000, { Q: 1, at: .1 }); if (p) flute(a, 86, .3, .1, 0, a.sfx); },
  hurt(a) { a.noise(.14, .55, 5000, 900, { Q: 1.4 }); a.tone(120, 34, .36, .85); a.noise(.2, .45, 900, 150, { type: 'lowpass' }); },
  boom(a, big = 1) { taiko(a, 0, a.sfx, 1, 62); taiko(a, .05, a.sfx, .5, 48); a.noise(.8 * big, .55, 800, 60, { type: 'lowpass', wet: .7 }); },
  aura(a) { flute(a, 62, .8, .12, 0, a.sfx); a.noise(.9, .26, 400, 2400, { Q: 2, a: .5, wet: .6 }); for (let i = 0; i < 6; i++) taiko(a, i * .13 * (1 - i * .05), a.sfx, .18 + i * .08, 85); },
  ultimate(a) { rim(a, 0, a.sfx, .4); rim(a, .2, a.sfx, .4); ping(a, [[2794, .16], [4186, .1]], 1, 1.4, { at: .35, wet: .8 }); a.noise(.25, .6, 1500, 9000, { at: .7, Q: 2, a: .15 }); taiko(a, .95, a.sfx, 1, 55); a.noise(.5, .5, 7000, 600, { at: .95, Q: 1, wet: .7 }); },
  ui(a, k) { if (k === 1) { pluck(a, 74, .4, { bright: .7, dur: .6 }); pluck(a, 81, .3, { at: .06, bright: .7, dur: .6 }); } else if (k) pluck(a, 55, .4, { bright: .4, dur: .4 }); else rim(a, 0, a.sfx, .12); },
};

/** arcade fighter: short, crunchy, bright */
const arcade = {
  name: 'Arcade de luta',
  swing(a, h) { a.noise(h ? .14 : .08, h ? .75 : .55, h ? 700 : 1400, h ? 5000 : 6500, { Q: 1, a: .015 }); },
  hit(a, h) { a.noise(.05, .75, 2200, 1400, { Q: .5 }); a.tone(h ? 320 : 440, 50, h ? .2 : .09, h ? .45 : .3, 'square'); a.tone(h ? 120 : 170, 45, h ? .28 : .12, h ? .85 : .55); a.noise(h ? .22 : .08, h ? .5 : .3, 5000, 700, { Q: .7, at: .02 }); if (h) for (let i = 1; i < 4; i++) a.noise(.03, .3 / i, 3000, 1500, { at: i * .05 }); },
  parry(a, fin) { for (const [i, f] of (fin ? [1319, 1976, 2637, 3951] : [1760, 2637]).entries()) a.tone(f, f, fin ? .3 : .14, .13, 'square', { at: i * .035, wet: .5 }); a.noise(.03, .7, 8000, 6000, { Q: .5 }); a.tone(200, 50, .18, .65); },
  guard(a) { a.noise(.06, .55, 900, 600, { Q: 1.5 }); a.tone(160, 110, .09, .35, 'square'); },
  tell(a, red) { if (red) for (const at of [0, .1, .2]) a.tone(440, 415, .07, .17, 'square', { at }); else { a.tone(1568, 1568, .05, .13, 'square'); a.tone(3136, 3136, .2, .1, 'square', { at: .05, wet: .4 }); } },
  dodge(a, p) { a.noise(.13, .3, 1200, 4500, { Q: 2 }); a.tone(300, 900, .1, .08, 'square'); if (p) for (let i = 0; i < 4; i++) a.tone(880 * 1.25 ** i, 880 * 1.25 ** i, .08, .09, 'square', { at: .08 + i * .045, wet: .5 }); },
  hurt(a) { a.tone(360, 60, .25, .3, 'square'); a.noise(.14, .65, 1400, 300, { Q: .7 }); a.tone(110, 40, .28, .8); },
  boom(a, big = 1) { a.noise(.7 * big, .8, 1800, 80, { type: 'lowpass', wet: .4 }); a.tone(180, 25, .6 * big, .9); a.tone(90, 30, .5 * big, .3, 'square'); },
  aura(a) { for (let i = 0; i < 14; i++) a.tone(220 * 2 ** (i / 7), 220 * 2 ** ((i + 2) / 7), .07, .1, 'square', { at: i * .05 }); a.noise(.8, .2, 500, 6000, { Q: 2, a: .6 }); },
  ultimate(a) { arcade.aura(a); for (const f of [523, 659, 784, 1047]) a.tone(f, f, .5, .1, 'square', { at: .74, wet: .5 }); arcade.boom(a, 1.6); a.noise(1, .6, 4000, 100, { at: .78, type: 'lowpass', wet: .6 }); },
  ui(a, k) { if (k === 1) { a.tone(988, 988, .06, .13, 'square'); a.tone(1319, 1319, .16, .13, 'square', { at: .06 }); } else a.tone(k ? 220 : 660, k ? 165 : 660, .05, .1, 'square'); },
};

export const PACKS = { shonen, blade, arcade };
