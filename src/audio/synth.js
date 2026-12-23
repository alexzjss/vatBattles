// Instruments on top of an Audio (core/audio.js). All of them stay quiet while it has no context.
import { rand } from '../core/math.js';

export const hz = m => 440 * 2 ** ((m - 69) / 12);

/** sustained voice with its own envelope, vibrato and filters */
export function voice(a, f, dur, vol, { at = 0, out, type = 'sawtooth', att = .02, rel = .1, wet = 0, lp = 0, bp, vib = 0, bend = 1, detune = [0] } = {}) {
  const c = a.c; if (!c) return; const t = c.currentTime + at, g = c.createGain(), end = t + dur + rel;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur)); g.gain.linearRampToValueAtTime(0, end);
  let head = g;
  if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; q.connect(g); head = q; }
  if (bp) { head = c.createGain(); for (const [freq, Q, v] of bp) { const q = c.createBiquadFilter(), n = c.createGain(); q.type = 'bandpass'; q.frequency.value = freq; q.Q.value = Q; n.gain.value = v; head.connect(q).connect(n).connect(g); } }
  for (const d of detune) {
    const o = c.createOscillator(); o.type = type; o.detune.value = d; o.frequency.setValueAtTime(f * bend, t); o.frequency.exponentialRampToValueAtTime(f, t + .07);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vib, t + Math.min(dur, .35)); l.connect(lg).connect(o.frequency); l.start(t); l.stop(end); }
    o.connect(head); o.start(t); o.stop(end);
  }
  g.connect(out || a.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === a.mus ? a.revM : a.rev); }
}

const strings = new WeakMap();
/** Karplus-Strong plucked string. bright: 0..1 */
export function pluck(a, m, vol, { at = 0, out, bright = .5, dur = 1, wet = .15 } = {}) {
  const c = a.c; if (!c) return; const sr = c.sampleRate, key = `${m}|${bright}|${dur}`; let map = strings.get(c); if (!map) strings.set(c, map = new Map()); let buf = map.get(key);
  if (!buf) {
    const n = Math.round(sr / hz(m)), len = Math.round(sr * dur), ring = new Float32Array(n); buf = c.createBuffer(1, len, sr); const d = buf.getChannelData(0);
    let p = 0; for (let i = 0; i < n; i++) { p += (Math.random() * 2 - 1 - p) * (.25 + bright * .75); ring[i] = p; }
    for (let i = 0; i < len; i++) { const j = i % n, v = ring[j]; d[i] = v * (1 - i / len); ring[j] = (v * (.5 + bright * .3) + ring[(j + 1) % n] * (.5 - bright * .3)) * .995; }
    map.set(key, buf);
  }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g).connect(out || a.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === a.mus ? a.revM : a.rev); } s.start(c.currentTime + at);
}

export const taiko = (a, at, out, v = .7, f = 98) => { a.tone(f * 1.5, f * .55, .42, v, 'sine', { at, out, wet: .35 }); a.noise(.07, v * .45, 900, 220, { at, out, type: 'lowpass', wet: .3 }); };
export const snare = (a, at, out, v = .3) => { a.noise(.18, v, 2400, 1100, { at, out, Q: .5, wet: .15 }); a.tone(230, 150, .09, v * .7, 'triangle', { at, out }); };
export const tick = (a, at, out, v = .1, f = 1900) => { a.tone(f, f * .8, .03, v, 'square', { at, out }); a.noise(.015, v, 4200, 3600, { at, out, Q: 4 }); };
export const anvil = (a, at, out, v = .1) => { for (const [f, g] of [[523, 1], [1397, .7], [2489, .45]]) a.tone(f, f * .99, .5, v * g, 'triangle', { at, out, wet: .4 }); a.noise(.04, v, 5000, 3000, { at, out, Q: 1 }); };
export const brass = (a, m, dur, vol, at, out) => voice(a, hz(m), dur, vol, { at, out, att: .05, rel: .2, lp: 2200, detune: [-9, 0, 9], wet: .3 });
export const choir = (a, m, dur, vol, at, out) => voice(a, hz(m), dur, vol * 3.2, { at, out, att: .25, rel: .5, bp: [[700, 6, 1], [1150, 7, .6], [2700, 8, .25]], detune: [-12, -4, 4, 12], vib: .006, wet: .6 });
export const organ = (a, m, dur, vol, at, out) => { voice(a, hz(m), dur, vol * .5, { at, out, type: 'square', att: .02, lp: 1800, detune: [-4, 4], wet: .4 }); voice(a, hz(m + 12), dur, vol, { at, out, type: 'sine', att: .02, wet: .4 }); };
export const flute = (a, m, dur, vol, at, out) => { voice(a, hz(m), dur, vol, { at, out, type: 'sine', att: .08, rel: .18, vib: .018, bend: .94, wet: .5 }); a.noise(Math.min(dur, .5), vol * .5, hz(m) * 2, hz(m) * 2, { at, out, Q: 9, a: .03, wet: .3 }); };
export const bellNote = (a, m, dur, vol, at, out) => { for (const [k, g] of [[1, 1], [2.76, .35], [5.4, .12]]) a.tone(hz(m) * k, hz(m) * k * .997, Math.max(.6, dur * 1.6) / k ** .4, vol * g, 'sine', { at, out, wet: .7 }); };
/** a rising swell that ends at f1: the charge before something big */
export const rise = (a, f0, f1, dur, v, at = 0) => voice(a, f1, dur, v, { at, att: dur * .8, rel: .06, bend: f0 / f1, lp: 4200, detune: [-15, 15], wet: .4 });
export const ping = (a, list, v, d, o = {}) => { for (const [f, g] of list) a.tone(f, f * .996, d * rand(.8, 1.2), g * v, o.type || 'sine', { wet: o.wet ?? .5, at: o.at || 0 }); };
