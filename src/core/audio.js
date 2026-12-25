// Sound effects are recordings (sounds/, audio/foley.js); the orchestral score, with a theme per boss, is synthesised with WebAudio.
import { TUNE } from '../combat/tuning.js'; import { rand, clamp } from './math.js';
import { seq, bpm } from '../audio/score.js';
import { taiko, brass, choir } from '../audio/synth.js'; import { Foley } from '../audio/foley.js';
export class Audio {
  constructor() { this.vol = { sfx: .8, music: .55 }; this.f = new Foley(this); }
  start() {
    if (this.c) { this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination); this.out = comp; const g = v => { const n = c.createGain(); n.gain.value = v; n.connect(comp); return n; }; this.sfx = g(this.vol.sfx); this.mus = g(this.vol.music);
    const L = c.sampleRate * 2.2, ir = c.createBuffer(2, L, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .33; this.rev.connect(rg).connect(this.sfx); this.revM = c.createConvolver(); this.revM.buffer = ir; const rm = c.createGain(); rm.gain.value = .33; this.revM.connect(rm).connect(this.mus);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.f.decode().then(() => this.ambience());
    this.level = -1; this.beat = 0; this.next = c.currentTime + .1;
  }
  ambience() {
    const c = this.c, b = this.f.buf.wind?.[0]; if (!b) return; const w = c.createBufferSource(); w.buffer = b; w.loop = true; const g = this.wind = c.createGain(); g.gain.value = .09; w.connect(g).connect(this.sfx); w.start();
  }
  setVol(k, v) { this.vol[k] = v; if (this.c) this[k === 'sfx' ? 'sfx' : 'mus'].gain.setTargetAtTime(v, this.c.currentTime, .05); }
  tone(f0, f1, dur, vol = .3, type = 'sine', { at = 0, wet = 0, out, a = .003 } = {}) { const c = this.c; if (!c) return; if (out !== this.mus) return this.f.tone(f0, f1, dur, vol, type, { at, wet, a }); const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === this.mus ? this.revM : this.rev); } o.start(t); o.stop(t + dur + .03); }
  noise(dur, vol, f0, f1, { type = 'bandpass', Q = 1, at = 0, wet = 0, out, a = .002 } = {}) { const c = this.c; if (!c) return; if (out !== this.mus) return this.f.noise(dur, vol, f0, f1, { type, Q, at, wet, a }); const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === this.mus ? this.revM : this.rev); } s.start(t, Math.random()); s.stop(t + dur + .03); }
  /** a recording by name (audio/foley.js): group, then volume, delay, speed... */
  p(g, o) { return this.f.play(g, o); }
  swing(h = 0) { this.p(h ? 'whoosh' : 'swish', { vol: h ? .75 : .45, rate: h ? .85 : 1.05 }); if (h) this.p('blade', { vol: .35, rate: .9, at: .04 }); }
  /** el: element of the hero. bare: flesh on flesh, no steel in it */
  hit(h = 0, el = '', bare) {
    if (bare) { this.p('punch', { vol: 1, rate: h ? .9 : 1.05 }); this.p('thud', { vol: h ? .6 : .35, rate: 1.1 }); } else { this.p('cut', { vol: h ? .8 : .6, rate: h ? .85 : 1 }); this.p('knock', { vol: h ? .65 : .4, at: .006 }); }
    if (h) { this.p('thud', { vol: .9, rate: .7, wet: .4 }); this.p('flesh', { vol: .3, rate: .9, at: .02 }); this.p(bare ? 'knock' : 'clash', { vol: .25, rate: .8, at: .03, wet: .5 }); }
    this.elem(el, h ? 'heavy' : 'hit');
  }
  /** the voice of an element. k: 'swing' (the blow in the air), 'hit', 'heavy', 'dash', 'power' (a skill, the awakening, the ultimate) */
  elem(el, k = 'hit') {
    const big = k === 'power', v = { swing: .5, hit: .75, heavy: 1, dash: .6, power: 1 }[k], p = (g, vol, o) => this.p(g, { ...o, vol: vol * v });
    if (el === 'Lightning') { p('volt', .7, { dur: big ? .9 : k === 'heavy' ? .45 : .22, rate: k === 'dash' ? 1.3 : 1 }); if (k === 'heavy' || big) p('thunder', .45, { dur: big ? 1.8 : .55, rate: 1.25, wet: .3 }); if (big) p('volt', .4, { at: .18, rate: .75, dur: .7, wet: .4 }); }
    else if (el === 'Wind') { p('gust', .7, { rate: k === 'heavy' || big ? .8 : 1.15, dur: big ? 1.4 : .5 }); if (k === 'heavy') p('swish', .4, { rate: .8, at: .07 }); if (big) { p('gust', .55, { at: .15, rate: .6, wet: .5 }); p('wind', .9, { dur: 1.5, att: .5, loop: true, lp: 900, lp1: 6000 }); } }
    else if (el === 'Corrosion') { if (k !== 'swing') p('bubble', .55, { dur: big ? 1.2 : .35, rate: .9 }); p('hiss', k === 'swing' ? .25 : .4, { dur: big ? 1.3 : k === 'heavy' ? .7 : .3, rate: .8, at: .02 }); if (k === 'heavy' || big) p('flesh', .55, { rate: .65 }); if (big) p('water', .4, { rate: .55, at: .12, wet: .4 }); }
    else if (el === 'Fire' || el === 'Light') { p('flame', .7, { dur: big ? 1.2 : .4, rate: k === 'dash' ? 1.2 : .9 }); if (k === 'heavy' || big) p('fire', .6, { rate: .85, wet: .3 }); if (big) p('boom', .4, { rate: .7, at: .05, dur: 1 }); }
  }
  zap(v = .7) { this.p('spark', { vol: .38 * v, dur: .35 }); this.p('spark', { vol: .22 * v, rate: 1.4, at: .06, dur: .2 }); }
  parry(fin = 0) { this.p('clash', { vol: fin ? 1 : .85, rate: fin ? .9 : 1.05, wet: .35 }); this.p('clang', { vol: fin ? .7 : .35, wet: .5 }); this.p('thud', { vol: fin ? .7 : .35, rate: fin ? .6 : 1 }); if (fin) { this.p('gong', { vol: .25, rate: 1.4, at: .03, wet: .6 }); this.p('whoosh', { vol: .35, rate: .7, at: .08 }); } }
  guard() { this.p('guard', { vol: .85 }); this.p('thud', { vol: .35, rate: 1.1 }); }
  tell(red) { if (!TUNE.tells) return; if (red) { for (const at of [0, .13]) this.p('gong', { vol: .4, rate: .9, at, dur: .2 }); } else this.p('chime', { vol: .35, rate: 1.4 }); }
  dodge(p = 0) { this.p('swish', { vol: .5, rate: .7 }); this.p('cloth', { vol: .45, dur: .25 }); if (p) { this.p('swell', { vol: .25, rate: 1.8, ends: .22 }); this.p('chime', { vol: .3, at: .18, wet: .9 }); } }
  hurt() { this.p('punch', { vol: .9, rate: .75 }); this.p('thud', { vol: .8, rate: .65 }); this.p('flesh', { vol: .35, rate: .85 }); }
  punch() { this.p('swish', { vol: .4, rate: .8 }); this.p('punch', { vol: .9, at: .05 }); }
  boom(big = 1) { this.p('boom', { vol: Math.min(1, .55 + .25 * big), rate: clamp(1.15 - big * .25, .55, 1.15), dur: 1.6 * big, wet: .5 }); this.p('thud', { vol: .7, rate: .6 }); this.p('rock', { vol: .4 * Math.min(1.5, big), rate: .75, at: .08, wet: .6 }); if (big >= 1.5) this.p('blast', { vol: .6, wet: .6 }); }
  wave() { this.p('swell', { vol: .35, rate: 1.6, ends: .14 }); this.p('whoosh', { vol: .7, rate: .7, at: .1, wet: .4 }); this.p('boom', { vol: .35, rate: .9, at: .12, dur: .7 }); }
  /** set by the boss: lightning instead of glass */
  storm = false;
  thunder(v = 1) { this.p('spark', { vol: .5 * v, rate: .8, dur: .3 }); this.p('thunder', { vol: Math.min(1, .7 * v), dur: 2.4, wet: .3 }); this.p('boom', { vol: .3 * v, rate: .7, at: .02, dur: .8 }); }
  /** set by the boss: blood instead of glass */
  gore = false;
  splash(v = 1) { this.p('water', { vol: .45 * v, rate: .8 }); this.p('flesh', { vol: .4 * v, at: .02 }); this.p('thud', { vol: .25 * v, rate: 1.1, lp: 900 }); }
  glass(v = 1) { if (this.gore) return this.splash(v * .8); if (this.storm) return this.thunder(v * .7); this.p('glass', { vol: Math.min(.8, .4 * v), wet: .4 }); if (v > 1) this.p('glass', { vol: .35, rate: .75, at: .06, wet: .5 }); }
  /** shun: here, then not */
  vanish() { this.p('swell', { vol: .2, rate: 1.8, ends: .09 }); this.p('swish', { vol: .4, rate: .65, at: .07, wet: .5 }); this.p('cloth', { vol: .3, at: .02, dur: .2 }); }
  roar() { this.p('roar', { vol: .9, rate: .9, dur: 2.6, wet: .5 }); this.p('roar', { vol: .45, rate: .65, at: .08, dur: 2.2, wet: .6 }); this.boom(1.2); }
  break_() { this.p('rock', { vol: .7, wet: .5 }); this.p('glass', { vol: .55, rate: .8, wet: .5 }); this.p('clang', { vol: .4, rate: .7, wet: .6 }); this.boom(.8); }
  /** ki gathering */
  aura() { this.p('swell', { vol: .4, rate: 1.1, ends: .9, wet: .4 }); this.p('wind', { vol: .7, dur: 1.1, att: .6, loop: true, lp: 500, lp1: 6000 }); for (let i = 0; i < 4; i++) this.p('spark', { vol: .2, at: i * .18 + rand(.05), dur: .2 }); }
  /** called now and then while the ki keeps coming. k: 0..1, how full it is */
  crackle(k = 0) { this.p('spark', { vol: .2 + k * .2, rate: .9 + k * .4, at: rand(.1), dur: .3 }); this.p('wind', { vol: .25 + k * .25, dur: .4, att: .15, loop: true, lp: 700 + k * 3000 }); }
  /** the held breath and the release of an ultimate or a transformation */
  ultimate() { this.aura(); this.p('unsheathe', { vol: .4, at: .65, wet: .7 }); this.p('gong', { vol: .55, rate: .7, at: .75, wet: .6 }); this.p('blast', { vol: .8, at: .75, wet: .6 }); this.p('boom', { vol: .7, rate: .55, at: .75 }); }
  /** the flash of steel when a portrait cuts across the screen */
  cut() { this.p('unsheathe', { vol: .7, rate: 1.1 }); this.p('swish', { vol: .4, rate: .8, at: .08 }); this.p('thud', { vol: .4, rate: .6, at: .12 }); }
  footfall(v = 1) { this.p('step', { vol: .4 * v, rate: rand(.85, 1.05) }); }
  /** weight coming down: k from a hop to a long fall */
  land(k = .5) { this.p('thud', { vol: .3 + k * .5, rate: 1.15 - k * .45 }); this.p('step', { vol: .4 + k * .3, rate: .75 }); if (k > .6) this.p('rock', { vol: .25, at: .03, dur: .6 }); }
  heartbeat() { this.p('heart', { vol: .8 }); }
  /** short orchestral phrases over the score: 'vs', 'phase', 'win' or 'lose' */
  sting(k) {
    if (!this.c) return; const out = this.mus, chord = (ms, at, d, v) => { for (const m of ms) brass(this, m, d, v, at, out); };
    if (k === 'vs') { taiko(this, 0, out, .9, 62); chord([50, 57, 62], 0, .25, .07); taiko(this, .3, out, 1, 55); chord([46, 58, 65], .3, 1, .08); this.noise(1.4, .2, 6000, 3000, { at: .3, out, type: 'highpass', wet: .6 }); }
    else if (k === 'phase') { for (const at of [0, .16, .32]) taiko(this, at, out, .5 + at, 80); taiko(this, .5, out, 1, 55); for (const m of [60, 63, 66]) choir(this, m, 1.1, .05, .5, out); chord([48, 54], .5, 1, .07); }
    else if (k === 'win') { [[60, 0], [64, .16], [67, .32]].forEach(([m, at]) => chord([m], at, .12, .09)); chord([60, 67, 72, 76], .5, 1.4, .06); taiko(this, .5, out, .9, 65); }
    else { [[55, 0], [51, .35], [48, .7]].forEach(([m, at]) => chord([m, m - 12], at, at > .5 ? 1.4 : .3, .07)); taiko(this, .7, out, .8, 50); }
  }
  ui(k = 0) { if (k === 1) { this.p('unsheathe', { vol: .3, rate: 1.25, dur: .35, i: 0 }); this.p('tap', { vol: .35, i: 0 }); } else if (k) this.p('page', { vol: .12, dur: .25 }); else this.p('tap', { vol: .22, rate: 1.5, i: 1 }); }
  /** a low bell, for the end of a battle */
  toll() { this.p('gong', { vol: .8, rate: .42, wet: .9, i: 0 }); this.p('bell', { vol: .25, rate: .4, wet: .9, i: 0 }); }
  bell() { this.p('bell', { vol: .8, rate: .55, wet: .8, i: 0 }); this.p('gong', { vol: .3, rate: .7, wet: .8, i: 1 }); }
  /** set by the boss: whose theme plays during the fight */
  theme = '';
  /** level: -1 silent, 0 menu, 1..3 fight phases, 4 victory */
  music(l) { if (l > 0 && this.level < 1) this.beat = 0; this.level = l; }
  tick() { // lookahead scheduler
    const c = this.c; if (!c || c.state !== 'running') return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const l = this.level, s16 = 15 / bpm(l, this.theme); while (this.next < c.currentTime + .14) { const n = this.beat++; if (l >= 0) seq(this, n, this.next - c.currentTime, l, s16, this.theme); this.next += s16; }
  }
}
