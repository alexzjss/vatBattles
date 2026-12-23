// All sound is synthesised with WebAudio: impacts, tells, ambience and an adaptive three-phase score.
import { rand, clamp } from './math.js';
export class Audio {
  constructor() { this.vol = { sfx: .8, music: .55 }; }
  start() {
    if (this.c) { this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination); this.out = comp; const g = v => { const n = c.createGain(); n.gain.value = v; n.connect(comp); return n; }; this.sfx = g(this.vol.sfx); this.mus = g(this.vol.music);
    const L = c.sampleRate * 2.2, ir = c.createBuffer(2, L, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .33; this.rev.connect(rg).connect(this.sfx);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const w = c.createBufferSource(); w.buffer = nb; w.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .6; const wg = this.wind = c.createGain(); wg.gain.value = .05; w.connect(f).connect(wg).connect(this.sfx); w.start(); const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .11; lg.gain.value = 130; lf.connect(lg).connect(f.frequency); lf.start(); this.level = -1; this.step = 0; this.next = c.currentTime + .1;
  }
  setVol(k, v) { this.vol[k] = v; if (this.c) this[k === 'sfx' ? 'sfx' : 'mus'].gain.setTargetAtTime(v, this.c.currentTime, .05); }
  tone(f0, f1, dur, vol = .3, type = 'sine', { at = 0, wet = 0, out, a = .003 } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.rev); } o.start(t); o.stop(t + dur + .03); }
  noise(dur, vol, f0, f1, { type = 'bandpass', Q = 1, at = 0, wet = 0, out, a = .002 } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out || this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.rev); } s.start(t, Math.random()); s.stop(t + dur + .03); }
  swing(h = 0) { this.noise(h ? .26 : .15, h ? .32 : .2, h ? 500 : 1100, h ? 2400 : 3600, { Q: 1.4, a: .03 }); }
  /** el: element of the hero. bare: flesh on flesh, no steel in it */
  hit(h = 0, el = '', bare) { if (bare) this.noise(.07, .6, 1500, 260, { Q: .8 }); else this.noise(.09, .5, 3800, 700, { Q: .7 }); this.tone(h ? 150 : 200, 42, h ? .32 : .16, h ? .8 : .45); this.noise(h ? .3 : .13, h ? .5 : .28, 900, 120, { type: 'lowpass', wet: h ? .5 : .1 }); if (el === 'Lightning') this.zap(.5 + h * .3); if (el === 'Corrosion') this.noise(.35, .13, 5200, 2200, { Q: 3, at: .02 }); if (el === 'Wind') this.noise(.28, .2, 1800, 5200, { Q: 4, a: .04 }); }
  zap(v = .7) { for (let i = 0; i < 5; i++) this.noise(.03, .3 * v, rand(2500, 7000), rand(1000, 3000), { Q: 5, at: i * .028 + rand(.012) }); this.tone(1400, 90, .16, .13 * v, 'sawtooth'); }
  parry(fin = 0) { const v = fin ? 1 : .75; this.noise(.035, .7 * v, 7000, 5000, { Q: .5 }); for (const [f, g, d] of [[1244, .2, .9], [1868, .16, .7], [2793, .12, .55], [3951, .08, .4], [5274, .05, .28]]) { this.tone(f * (fin ? 1 : 1.12), f * .995 * (fin ? 1 : 1.12), d * v, g * v, 'triangle', { wet: .5 }); this.tone(f * 1.007, f, d * .7, g * .5 * v, 'sine'); } this.tone(fin ? 110 : 160, 38, fin ? .5 : .2, .7 * v); }
  guard() { this.noise(.1, .4, 1800, 500, { Q: 1 }); this.tone(320, 150, .16, .3, 'square'); }
  tell(red) { if (red) { this.tone(196, 185, .42, .16, 'sawtooth', { a: .02 }); this.tone(139, 131, .42, .16, 'sawtooth', { a: .02 }); } else { this.tone(2093, 2100, .22, .11, 'sine', { wet: .4 }); this.tone(3136, 3140, .16, .06, 'sine', { wet: .4 }); } }
  dodge(p = 0) { this.noise(.22, .24, 700, 2800, { Q: 1, a: .02 }); if (p) { this.tone(880, 1760, .3, .14, 'sine', { wet: .8 }); this.tone(1320, 2640, .35, .09, 'sine', { wet: .8 }); } }
  hurt() { this.tone(130, 36, .35, .9); this.noise(.22, .6, 1200, 180, { type: 'lowpass' }); }
  punch() { this.noise(.13, .3, 400, 1900, { Q: 1, a: .04 }); this.tone(90, 45, .2, .4); }
  boom(big = 1) { this.tone(95, 24, .9 * big, .95); this.noise(.9 * big, .6, 700, 60, { type: 'lowpass', wet: .6 }); this.noise(.12, .35, 2600, 800, { Q: .6 }); }
  wave() { this.tone(260, 90, .35, .3, 'sawtooth'); this.noise(.35, .3, 900, 260, { Q: 1.2 }); }
  /** set by the boss: lightning instead of glass */
  storm = false;
  thunder(v = 1) { this.noise(.07, .6 * v, 5200, 1500, { Q: .5 }); this.noise(.9, .34 * v, 420, 90, { Q: .8, at: .03, wet: .6 }); this.tone(70, 38, .5, .22 * v, 'sawtooth', { at: .02, wet: .4 }); }
  /** set by the boss: blood instead of glass */
  gore = false;
  splash(v = 1) { this.noise(.16, .5 * v, 1500, 260, { type: 'lowpass' }); this.noise(.34, .24 * v, 700, 1900, { Q: 3, at: .03, wet: .3 }); this.tone(150, 52, .2, .35 * v); }
  glass(v = 1) { if (this.gore) return this.splash(v * .8); if (this.storm) return this.thunder(v * .7); this.noise(.05, .55 * v, 8200, 4200, { Q: .6 }); this.noise(.5 * v, .22 * v, 9500, 5200, { Q: 2.5, at: .02, wet: .5 }); for (let i = 0; i < 9; i++) { const f = rand(2100, 6400); this.tone(f, f * .985, rand(.12, .5), .055 * v, 'sine', { at: rand(0, .22), wet: .6 }); } }
  vanish() { this.noise(.3, .3, 5200, 400, { Q: 3 }); this.tone(1200, 160, .28, .16, 'triangle', { wet: .6 }); }
  roar() { for (let i = 0; i < 4; i++) this.tone(78 + i * 21, 48 + i * 9, 1.5, .2, 'sawtooth', { a: .12, wet: .5 }); this.noise(1.6, .35, 480, 160, { Q: 1.3, a: .15, wet: .8 }); this.boom(1.6); }
  break_() { this.noise(.5, .6, 6000, 900, { Q: .5, wet: .7 }); for (let i = 0; i < 9; i++) this.tone(rand(1800, 5200), rand(1200, 3000), rand(.1, .4), .07, 'triangle', { at: i * .022, wet: .5 }); this.boom(.8); }
  ui(k = 0) { this.tone([520, 780, 330][k], [560, 1170, 260][k], .11, .12, 'triangle', { wet: .2 }); } bell() { for (const [f, g] of [[98, .4], [196, .22], [247, .16], [392, .1], [587, .06]]) this.tone(f, f * .995, 4, g, 'sine', { wet: .8 }); }
  /** level: -1 silent, 0 menu, 1..3 fight phases, 4 victory */
  music(l) { this.level = l; }
  tick() { // lookahead scheduler
    const c = this.c; if (!c || c.state !== 'running') return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const l = this.level, bpm = l < 1 ? 76 : [0, 146, 154, 166][l] || 76, s16 = 60 / bpm / 4; while (this.next < c.currentTime + .14) { this.seq(this.step++, this.next - c.currentTime, l, s16); this.next += s16; } }
  seq(n, at, l, s) {
    if (l < 0) return; const o = this.mus, N = (m) => 440 * 2 ** ((m - 69) / 12), bar = Math.floor(n / 16), st = n % 16; const root = [38, 38, 34, 36, 38, 38, 41, 33][bar % 8];
    if (l === 0 || l === 4) { if (st === 0) for (const k of [0, 7, 12, l === 4 ? 16 : 15]) { this.tone(N(root + 12 + k), N(root + 12 + k), s * 17, .055, 'triangle', { at, out: o, a: .5 }); } if (st % 4 === 0) { const m = [0, 7, 12, 15, 19, 15, 12, 7][(n / 4 | 0) % 8]; this.tone(N(root + 24 + m), N(root + 24 + m), .9, .06, 'sine', { at, out: o, wet: .3 }); } return; }
    // drums
    const kick = l === 1 ? [0, 6, 8, 14] : l === 2 ? [0, 3, 6, 8, 11, 14] : [0, 2, 6, 8, 10, 12, 14]; if (kick.includes(st)) { this.tone(135, 38, .19, .62, 'sine', { at, out: o }); this.noise(.015, .16, 3000, 1500, { at, out: o }); } if (st === 4 || st === 12) { this.noise(.17, .3, 1900, 900, { at, out: o, Q: .5 }); this.tone(210, 140, .1, .2, 'triangle', { at, out: o }); } if (st % (l > 1 ? 1 : 2) === 0) this.noise(.03, st % 4 === 2 ? .1 : .05, 9000, 8000, { at, out: o, type: 'highpass' }); if (bar % 4 === 3 && st > 11) this.tone(170 - (st - 12) * 22, 60, .2, .4, 'sine', { at, out: o });
    // bass
    const bp = l === 3 ? [0, 0, 12, 0, 0, 12, 0, 10, 0, 0, 12, 0, 3, 0, 12, 0] : [0, null, 0, 0, null, 0, 12, null, 0, null, 0, 0, 10, null, 12, null]; if (bp[st] != null) { this.tone(N(root + bp[st]), N(root + bp[st]) * .995, s * 1.5, .2, 'sawtooth', { at, out: o }); this.tone(N(root - 12 + bp[st]), N(root - 12), s * 1.6, .24, 'sine', { at, out: o }); }
    // organ stabs + lead
    if (st === 0 || (l > 1 && st === 10)) for (const k of [0, 3, 7, 12]) this.tone(N(root + 24 + k), N(root + 24 + k), s * (st ? 4 : 9), .035, 'square', { at, out: o, a: .01 }); const lead = [[0, 3, 7, 12, 10, 7, 3, 7], [12, 10, 7, 3, 7, 10, 12, 15], [15, 14, 12, 7, 8, 7, 3, 2]][(bar >> 1) % 3]; if ((l > 1 ? st % 2 === 0 : st % 4 === 0) && bar % 8 > (l === 1 ? 3 : 0)) { const m = root % 12 + 62 + lead[(l > 1 ? st / 2 : st / 4 + (bar % 2) * 4) % 8]; this.tone(N(m), N(m), s * 2.4, .05, l === 3 ? 'sawtooth' : 'triangle', { at, out: o, wet: .25 }); if (l === 3) this.tone(N(m + 12) * 1.004, N(m + 12), s * 1.8, .022, 'square', { at, out: o }); }
  }
}
