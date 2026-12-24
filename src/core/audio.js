// All sound is synthesised with WebAudio: anime impacts, tells, ambience and an orchestral score with a theme per boss.
import { TUNE } from '../combat/tuning.js'; import { rand } from './math.js';
import { seq, bpm } from '../audio/score.js';
import { voice, taiko, ping, rise, brass, choir } from '../audio/synth.js';
export class Audio {
  constructor() { this.vol = { sfx: .8, music: .55 }; }
  start() {
    if (this.c) { this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination); this.out = comp; const g = v => { const n = c.createGain(); n.gain.value = v; n.connect(comp); return n; }; this.sfx = g(this.vol.sfx); this.mus = g(this.vol.music);
    const L = c.sampleRate * 2.2, ir = c.createBuffer(2, L, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .33; this.rev.connect(rg).connect(this.sfx); this.revM = c.createConvolver(); this.revM.buffer = ir; const rm = c.createGain(); rm.gain.value = .33; this.revM.connect(rm).connect(this.mus);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const w = c.createBufferSource(); w.buffer = nb; w.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .6; const wg = this.wind = c.createGain(); wg.gain.value = .05; w.connect(f).connect(wg).connect(this.sfx); w.start(); const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .11; lg.gain.value = 130; lf.connect(lg).connect(f.frequency); lf.start(); this.level = -1; this.beat = 0; this.next = c.currentTime + .1;
  }
  setVol(k, v) { this.vol[k] = v; if (this.c) this[k === 'sfx' ? 'sfx' : 'mus'].gain.setTargetAtTime(v, this.c.currentTime, .05); }
  tone(f0, f1, dur, vol = .3, type = 'sine', { at = 0, wet = 0, out, a = .003 } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === this.mus ? this.revM : this.rev); } o.start(t); o.stop(t + dur + .03); }
  noise(dur, vol, f0, f1, { type = 'bandpass', Q = 1, at = 0, wet = 0, out, a = .002 } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(out === this.mus ? this.revM : this.rev); } s.start(t, Math.random()); s.stop(t + dur + .03); }
  swing(h = 0) { this.noise(h ? .3 : .17, h ? .8 : .6, h ? 260 : 600, h ? 3000 : 4200, { Q: 2.2, a: h ? .09 : .04 }); if (h) this.tone(120, 420, .22, .16, 'sawtooth', { a: .1 }); }
  /** el: element of the hero. bare: flesh on flesh, no steel in it */
  hit(h = 0, el = '', bare) {
    this.noise(.02, bare ? .5 : .8, bare ? 2200 : 6000, bare ? 900 : 3000, { Q: .4 }); this.tone(h ? 190 : 240, 30, h ? .55 : .22, h ? .95 : .6); this.noise(h ? .45 : .16, h ? .6 : .35, bare ? 1500 : 2400, 90, { type: 'lowpass', wet: h ? .55 : .15 }); if (h) { this.noise(.3, .3, 3000, 500, { at: .05, Q: 1, wet: .6 }); this.tone(62, 28, .6, .6, 'sine', { at: .03 }); }
    if (el === 'Lightning') this.zap(.5 + h * .3); if (el === 'Corrosion') this.noise(.35, .13, 5200, 2200, { Q: 3, at: .02 }); if (el === 'Wind') this.noise(.28, .2, 1800, 5200, { Q: 4, a: .04 });
  }
  zap(v = .7) { for (let i = 0; i < 5; i++) this.noise(.03, .3 * v, rand(2500, 7000), rand(1000, 3000), { Q: 5, at: i * .028 + rand(.012) }); this.tone(1400, 90, .16, .13 * v, 'sawtooth'); }
  parry(fin = 0) { this.noise(.03, .8, 8000, 6000, { Q: .5 }); ping(this, [[1568, .24], [2349, .18], [3136, .13], [4699, .09]], fin ? 1 : .75, fin ? 1.1 : .6, { type: 'triangle', wet: .7 }); this.tone(fin ? 120 : 170, 34, fin ? .6 : .2, fin ? .85 : .5); if (fin) { this.noise(.6, .22, 800, 9000, { Q: 2, at: .03, a: .25, wet: .7 }); ping(this, [[3136, .1], [4186, .08]], 1, .9, { at: .09 }); } }
  guard() { this.noise(.11, .5, 1400, 350, { Q: .8 }); this.tone(210, 80, .18, .5, 'triangle'); }
  tell(red) { if (!TUNE.tells) return; if (red) { for (const at of [0, .13]) { this.tone(233, 220, .11, .2, 'square', { at }); this.tone(311, 294, .11, .14, 'square', { at }); } this.tone(70, 55, .45, .35, 'sawtooth'); } else { rise(this, 900, 2600, .1, .07); ping(this, [[2637, .14], [3951, .09], [5274, .05]], 1, .35, { at: .09 }); } }
  dodge(p = 0) { this.noise(.18, .35, 3600, 500, { Q: 1.6, a: .02 }); this.noise(.1, .18, 800, 3000, { Q: 2, at: .06 }); if (p) { rise(this, 500, 2000, .22, .06); ping(this, [[2093, .12], [3136, .09]], 1, .5, { at: .18, wet: .9 }); } }
  hurt() { this.tone(180, 32, .42, .95); this.noise(.25, .65, 1600, 140, { type: 'lowpass' }); this.tone(520, 180, .2, .12, 'sawtooth'); }
  punch() { this.noise(.13, .4, 300, 2600, { Q: 1.4, a: .05 }); this.tone(160, 36, .24, .6); this.noise(.02, .4, 4000, 2000, { Q: .5, at: .05 }); }
  boom(big = 1) { this.noise(.03, .7, 5000, 2000, { Q: .4 }); this.tone(110, 20, 1.2 * big, 1); this.noise(1.1 * big, .7, 1100, 50, { type: 'lowpass', wet: .7 }); this.noise(.7 * big, .25, 2500, 300, { at: .08, Q: .8, wet: .8 }); }
  wave() { rise(this, 110, 330, .14, .1); this.noise(.4, .4, 2400, 260, { Q: 1.2, at: .1, wet: .4 }); this.tone(320, 70, .4, .35, 'sawtooth', { at: .1 }); }
  /** set by the boss: lightning instead of glass */
  storm = false;
  thunder(v = 1) { this.noise(.07, .6 * v, 5200, 1500, { Q: .5 }); this.noise(.9, .34 * v, 420, 90, { Q: .8, at: .03, wet: .6 }); this.tone(70, 38, .5, .22 * v, 'sawtooth', { at: .02, wet: .4 }); }
  /** set by the boss: blood instead of glass */
  gore = false;
  splash(v = 1) { this.noise(.16, .5 * v, 1500, 260, { type: 'lowpass' }); this.noise(.34, .24 * v, 700, 1900, { Q: 3, at: .03, wet: .3 }); this.tone(150, 52, .2, .35 * v); }
  glass(v = 1) { if (this.gore) return this.splash(v * .8); if (this.storm) return this.thunder(v * .7); this.noise(.05, .55 * v, 8200, 4200, { Q: .6 }); this.noise(.5 * v, .22 * v, 9500, 5200, { Q: 2.5, at: .02, wet: .5 }); for (let i = 0; i < 9; i++) { const f = rand(2100, 6400); this.tone(f, f * .985, rand(.12, .5), .055 * v, 'sine', { at: rand(0, .22), wet: .6 }); } }
  /** shun: here, then not */
  vanish() { this.noise(.09, .5, 900, 9000, { Q: 3, a: .06 }); this.noise(.22, .25, 7000, 600, { Q: 3, at: .09, wet: .5 }); this.tone(1800, 240, .2, .14, 'triangle', { at: .08, wet: .6 }); }
  roar() { for (let i = 0; i < 4; i++) voice(this, 78 + i * 21, 1.2, .11, { att: .12, rel: .4, bend: 1.4, lp: 900 + i * 300, detune: [-18, 18], wet: .5 }); this.noise(1.6, .4, 480, 160, { Q: 1.3, a: .15, wet: .8 }); this.boom(1.6); }
  break_() { this.noise(.5, .6, 6000, 900, { Q: .5, wet: .7 }); for (let i = 0; i < 9; i++) this.tone(rand(1800, 5200), rand(1200, 3000), rand(.1, .4), .07, 'triangle', { at: i * .022, wet: .5 }); this.boom(.8); }
  /** ki gathering */
  aura() { rise(this, 55, 220, .7, .14); this.noise(.9, .3, 300, 5000, { Q: 1.4, a: .6, wet: .4 }); for (let i = 0; i < 8; i++) this.noise(.04, .2, rand(2000, 6000), rand(800, 2000), { Q: 6, at: i * .09 + rand(.04) }); }
  /** called now and then while the ki keeps coming. k: 0..1, how full it is */
  crackle(k = 0) { for (let i = 0; i < 3; i++) this.noise(.04, .12 + k * .12, rand(2000, 6500), rand(800, 2000), { Q: 6, at: rand(.2) }); this.tone(90 + k * 160, 120 + k * 200, .3, .1, 'sawtooth', { a: .1 }); }
  /** the held breath and the release of an ultimate or a transformation */
  ultimate() { this.aura(); ping(this, [[1760, .16], [2637, .12]], 1, .8, { at: .72 }); voice(this, 146.8, .5, .1, { at: .75, lp: 1800, detune: [-10, 0, 7, 12], wet: .6 }); this.tone(130, 22, 1.4, .75, 'sine', { at: .75 }); this.noise(1.4, .6, 3000, 60, { at: .75, type: 'lowpass', wet: .8 }); }
  /** the flash of steel when a portrait cuts across the screen */
  cut() { this.noise(.16, .35, 1500, 9000, { Q: 2.5, a: .12 }); ping(this, [[4186, .08], [6272, .05]], 1, .6, { at: .12, wet: .8 }); this.tone(90, 35, .3, .5, 'sine', { at: .12 }); }
  footfall(v = 1) { this.noise(.07, .42 * v, rand(500, 800), 160, { Q: .8 }); this.tone(rand(90, 110), 45, .07, .3 * v); }
  /** weight coming down: k from a hop to a long fall */
  land(k = .5) { this.noise(.1 + k * .14, .3 + k * .4, 700, 110, { type: 'lowpass' }); this.tone(105, 32, .11 + k * .16, .3 + k * .5); }
  heartbeat() { this.tone(70, 40, .16, .6); this.tone(62, 36, .18, .45, 'sine', { at: .2 }); }
  /** short orchestral phrases over the score: 'vs', 'phase', 'win' or 'lose' */
  sting(k) {
    if (!this.c) return; const out = this.mus, chord = (ms, at, d, v) => { for (const m of ms) brass(this, m, d, v, at, out); };
    if (k === 'vs') { taiko(this, 0, out, .9, 62); chord([50, 57, 62], 0, .25, .07); taiko(this, .3, out, 1, 55); chord([46, 58, 65], .3, 1, .08); this.noise(1.4, .2, 6000, 3000, { at: .3, out, type: 'highpass', wet: .6 }); }
    else if (k === 'phase') { for (const at of [0, .16, .32]) taiko(this, at, out, .5 + at, 80); taiko(this, .5, out, 1, 55); for (const m of [60, 63, 66]) choir(this, m, 1.1, .05, .5, out); chord([48, 54], .5, 1, .07); }
    else if (k === 'win') { [[60, 0], [64, .16], [67, .32]].forEach(([m, at]) => chord([m], at, .12, .09)); chord([60, 67, 72, 76], .5, 1.4, .06); taiko(this, .5, out, .9, 65); }
    else { [[55, 0], [51, .35], [48, .7]].forEach(([m, at]) => chord([m, m - 12], at, at > .5 ? 1.4 : .3, .07)); taiko(this, .7, out, .8, 50); }
  }
  ui(k = 0) { if (k === 1) { this.tone(880, 880, .07, .14, 'square'); this.tone(1760, 1760, .14, .12, 'triangle', { at: .06, wet: .4 }); } else this.tone(k ? 392 : 1175, k ? 262 : 1320, .07, .11, 'triangle'); }
  /** a low bell, for the end of a battle */
  toll() { for (const [f, g] of [[49, .5], [73.4, .3], [98, .18], [147, .08]]) this.tone(f, f * .99, 5, g, 'sine', { wet: .9 }); }
  bell() { for (const [f, g] of [[98, .4], [196, .22], [247, .16], [392, .1], [587, .06]]) this.tone(f, f * .995, 4, g, 'sine', { wet: .8 }); }
  /** set by the boss: whose theme plays during the fight */
  theme = '';
  /** level: -1 silent, 0 menu, 1..3 fight phases, 4 victory */
  music(l) { if (l > 0 && this.level < 1) this.beat = 0; this.level = l; }
  tick() { // lookahead scheduler
    const c = this.c; if (!c || c.state !== 'running') return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const l = this.level, s16 = 15 / bpm(l, this.theme); while (this.next < c.currentTime + .14) { const n = this.beat++; if (l >= 0) seq(this, n, this.next - c.currentTime, l, s16, this.theme); this.next += s16; }
  }
}
