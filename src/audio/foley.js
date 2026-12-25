// The recordings in sounds/ (tools/sounds.mjs) on top of an Audio (core/audio.js).
import { BANK } from './bank.js';
import { rand } from '../core/math.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** the files are asked for as soon as the page opens and decoded when there is a context to do it with */
let files = null;
const ask = () => files ||= Object.entries(BANK).flatMap(([g, n]) => Array.from({ length: n }, (_, i) => ({ g, i, bytes: fetch(`sounds/${g}_${i}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null) })));

export class Foley {
  constructor(a) { this.a = a; this.buf = {}; this.last = {}; if (typeof fetch === 'function') ask(); }
  decode() {
    const c = this.a.c; return this.ready ||= Promise.all((ask()).map(async f => { const b = await f.bytes; if (b) (this.buf[f.g] ||= [])[f.i] = await c.decodeAudioData(b.slice(0)).catch(() => undefined); }));
  }
  /** one take of a group, never the same one twice in a row. dur: cut it there. ends: finish at this time instead of starting at `at`.
      lp/lp1: low-pass at the start and the end. Returns false while the recording has not arrived */
  play(group, { vol = .5, at = 0, rate = 1, dur = 0, att = 0, wet = 0, out, lp = 0, lp1 = 0, loop = false, ends = 0, i } = {}) {
    const a = this.a, c = a.c, list = this.buf[group]; if (!c || !list?.length) return false;
    let k = i ?? Math.floor(Math.random() * list.length); if (i === undefined && list.length > 1 && k === this.last[group]) k = (k + 1) % list.length; this.last[group] = k;
    const b = list[k % list.length]; if (!b) return false;
    rate = clamp(rate * rand(.96, 1.04), .3, 3); const full = b.duration / rate; let t = c.currentTime + at, skip = 0;
    if (ends) { const room = ends - at; if (full <= room) t = c.currentTime + ends - full; else skip = (full - room) * rate; }
    const len = loop ? (dur || 1) : Math.min(dur || full, full - skip / rate);
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = loop; s.playbackRate.value = rate;
    let head = g; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.setValueAtTime(lp, t); if (lp1) f.frequency.exponentialRampToValueAtTime(lp1, t + Math.max(.02, len)); f.connect(g); head = f; }
    const rel = Math.min(len * .35, .25), up = Math.min(att, len - rel); g.gain.setValueAtTime(up > 0 ? 0 : vol, t); if (up > 0) g.gain.linearRampToValueAtTime(vol, t + up);
    if (loop || len < full - skip / rate - .01) { g.gain.setValueAtTime(vol, t + len - rel); g.gain.linearRampToValueAtTime(0, t + len); }
    s.connect(head); g.connect(out || a.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(a.rev); }
    s.start(t, loop ? rand(0, b.duration * .5) : skip); s.stop(t + len + .02); return true;
  }
  /** what a band of filtered noise stood for: air moving, something breaking, the ground */
  noise(dur, vol, f0, f1, { type = 'bandpass', Q = 1, at = 0, wet = 0, a = .002 } = {}) {
    const hi = Math.max(f0, f1), o = { at, wet }, v = Math.min(1, vol * 1.5);
    if (dur >= 2.5) return this.play('wind', { ...o, vol: v * 1.3, dur, att: Math.min(a, dur * .6), loop: true, lp: clamp(f0 * 4, 500, 12000), lp1: clamp(f1 * 4, 500, 12000) });
    if (dur <= .09) return Q >= 4 ? this.play('spark', { ...o, vol: v, dur: Math.max(.08, dur * 2), rate: 1.2 }) : f0 >= 4000 ? this.play('cut', { ...o, vol: v * .8, dur: .12, rate: 1.3 }) : this.play('knock', { ...o, vol: v, dur: .18, rate: clamp(f0 / 1800, .7, 1.6) });
    if (a >= dur * .4) { // it swells: ends where the synth used to
      if (f1 > f0 * 1.5) { this.play('swell', { ...o, vol: v * .7, ends: at + dur, rate: 1.2 }); return this.play('wind', { ...o, vol: v, dur, att: dur * .8, loop: true, lp: clamp(f0 * 3, 400, 9000), lp1: clamp(f1 * 3, 400, 12000) }); }
      return this.play('wind', { ...o, vol: v * 1.2, dur, att: dur * .7, loop: true, lp: clamp(f0 * 4, 400, 9000), lp1: clamp(f1 * 4, 400, 9000) });
    }
    if (type === 'lowpass' || hi <= 500) return dur > .35 ? this.play('rock', { ...o, vol: v, rate: clamp(.9 - dur * .2, .5, .85), dur: dur * 1.4, lp: clamp(hi * 5, 500, 6000) }) : this.play('thud', { ...o, vol: v, rate: .85, lp: clamp(hi * 6, 700, 7000) });
    if (Q >= 5) return this.play('spark', { ...o, vol: v, dur: dur * 1.2 });
    const short = dur < .3; return this.play(short ? 'swish' : 'whoosh', { ...o, vol: v * 1.1, rate: clamp((short ? .2 : .5) / dur, .55, 1.5) * (f1 < f0 ? .85 : 1), dur: dur * 1.3, lp: clamp(hi * 3, 1500, 16000) });
  }
  /** what an oscillator stood for: a low blow, a ring, a rising charge */
  tone(f0, f1, dur, vol, type = 'sine', { at = 0, wet = 0, a = .003 } = {}) {
    const o = { at, wet }, v = Math.min(1, vol * 1.4), r = f1 / f0;
    if (f0 < 200 && r <= 1.1) {
      if (a >= dur * .25 || (dur > 1 && type === 'sawtooth')) return dur > 1.8 ? this.play('wind', { ...o, vol: v, dur, att: a, loop: true, lp: 420 }) : this.play('growl', { ...o, vol: v * .9, rate: .7, dur: dur * 1.2, att: Math.min(a, dur * .5) });
      return dur < .35 ? this.play('thud', { ...o, vol: v, rate: clamp(f0 / 130, .6, 1.2), lp: 1600 }) : this.play('boom', { ...o, vol: v * .9, rate: clamp(f0 / 110, .5, .95), dur: Math.max(.5, dur * 1.3), lp: 1800 });
    }
    if (r > 1.4) return this.play('swell', { ...o, vol: v * 1.1, ends: at + dur, rate: clamp(Math.sqrt(r), 1, 1.8), att: dur * .3 });
    if (r < .67) return f0 < 600 ? this.play('thud', { ...o, vol: v, rate: clamp(f0 / 220, .6, 1.4) }) : this.play('whoosh', { ...o, vol: v, rate: .8, dur: dur * 1.3 });
    if (dur < .1) return this.play('tap', { ...o, vol: v, rate: clamp(f0 / 600, .8, 2) });
    return this.play('bell', { ...o, vol: v * .9, rate: clamp(f0 / 660, .4, 2.6), dur: Math.max(1, dur * 1.5), att: a > .1 ? a : 0, i: 0 });
  }
}
