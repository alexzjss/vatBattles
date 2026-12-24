// The end of the story. The list of chapters rolls by; the three heroes shine and show who made them; "The End?"; then the whole world, seen from above, burns (world/worldmap.js),
// and the two lines. Run by the finale (combat/finale.js) and again from the main menu. It draws on a canvas of its own, over the game, which stops drawing meanwhile.
//   new Epilogue(game, { menu, done })   update(dt) is what a frame does: it calls it by itself, except under test (?test), where whoever drives the game does
import * as THREE from 'three'; import { CHAPTERS } from '../campaign.js'; import { face } from '../characters/roster.js'; import { buildWorld, LENGTH } from '../world/worldmap.js'; import { clamp, smooth } from '../core/math.js';

/** the three, and who made each of them at the table */
const MAKERS = [['thomas', 'Thomas', 'Felipe', '#7dff5a'], ['mikhail', 'Mikhail', 'Pedro', '#cdd6ff'], ['shinkai', 'Shinkai', 'Davi', '#6fb4ff']];
/** somebody seen against a light: head and shoulders, each with hair of their own */
const SHAPES = ['M50 14c13 0 22 10 22 24 0 9-3 16-8 21l1 8c16 4 28 13 31 33H4c3-20 15-29 31-33l1-8c-5-5-8-12-8-21 0-14 9-24 22-24z',
  'M50 9l7 7 9-3 2 9 9 4-5 7c1 3 1 8 0 12-1 7-4 11-8 14l1 8c16 4 28 13 31 33H4c3-20 15-29 31-33l1-8c-6-5-9-13-9-22l-4-9 8-2 2-10 9 3z',
  'M50 12c16 0 25 11 24 27l-3 4c0 8-3 13-7 16l1 8c16 4 28 13 31 33H4c3-20 15-29 31-33l1-8c-5-4-8-10-8-17l-5-5c2-15 11-25 27-25z'];
const CSS = `#epilogue{position:fixed;inset:0;z-index:40;overflow:hidden;color:#fff4e0;font-family:"Barlow Condensed",system-ui,sans-serif;text-align:center;touch-action:none;user-select:none}
#epilogue canvas{position:absolute;inset:0;width:100%;height:100%;display:none}
#epilogue .roll{position:absolute;left:0;right:0;top:0;will-change:transform;text-shadow:0 2px 8px #000,0 0 3px #000}
#epilogue .h{font-family:"Grenze Gotisch",Georgia,serif}
#epilogue .trio{display:flex;justify-content:center;gap:3vmin;margin:4vmin 2vw}
#epilogue .one{width:min(30vw,30vmin);min-width:0}
#epilogue .pic{position:relative;width:100%;aspect-ratio:1;border-radius:50%;overflow:visible}
#epilogue .pic img,#epilogue .pic svg{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#1a1220}
#epilogue .name{position:relative;margin-top:2vmin;font:clamp(26px,6vmin,56px)/1.1 "Grenze Gotisch",Georgia,serif}
#epilogue .name b,#epilogue .name i{display:block;font-weight:400;font-style:normal}
#epilogue .name i{position:absolute;left:0;right:0;top:0;color:#ffd86a}
#epilogue .veil{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
#epilogue .lines{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4vmin;padding:0 5vw;font-family:"Grenze Gotisch",Georgia,serif;font-size:clamp(30px,7.4vmin,82px);line-height:1.1;pointer-events:none}
#epilogue .lines div{opacity:0}
#epilogue .word{display:inline-block;position:relative}
#epilogue .word i{font-style:normal;position:absolute;left:0;right:0;top:0;opacity:0;color:#ffd86a;text-shadow:0 0 18px #ff9a1a}
#epilogue .close{position:absolute;right:12px;top:12px;padding:8px 14px;border:1px solid #ffffff55;background:#0008;color:#fff4e0;font:600 15px system-ui,sans-serif;border-radius:8px;cursor:pointer;z-index:2}`;

export class Epilogue {
  constructor(g, { menu = false, done } = {}) {
    this.g = g; this.menu = menu; this.done = done; this.t = 0; this.stage = 'credits'; this.st = 0; this.did = {}; this.world = null; this.renderer = null; g.epilogue = this; g.input.flush(); document.exitPointerLock?.();
    const el = this.el = document.createElement('div'); el.id = 'epilogue'; const names = CHAPTERS.map(c => `<div style="font-size:clamp(20px,3.4vmin,30px);margin:1.1vmin 0">${c.name}</div>`).join('');
    el.innerHTML = `<style>${CSS}</style><canvas></canvas><div class="roll"><div class="h" style="font-size:clamp(34px,8vmin,72px);line-height:1.05;margin:0 4vw">Vínculos Além do Tempo</div><div style="opacity:.75;font-size:clamp(16px,2.6vmin,22px);margin:6vmin 0 2vmin;letter-spacing:.2em">THE ROAD TO THIS MORNING</div>${names}
      <div style="opacity:.75;font-size:clamp(16px,2.6vmin,22px);margin:12vmin 0 0;letter-spacing:.2em">THE THREE, AND WHO MADE THEM</div>
      <div class="trio">${MAKERS.map(([id, name, who, col], i) => `<div class="one" style="--c:${col}"><div class="pic"><svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffcf6a"/><circle cx="50" cy="42" r="46" fill="#ffe9b0"/><path d="${SHAPES[i]}" fill="#1c1020"/></svg><img alt="" src="${face(id)}"></div><div class="name"><b>${name}</b><i style="opacity:0">${who}</i></div></div>`).join('')}</div>
      <div style="margin-top:8vmin;opacity:.75;font-size:clamp(16px,2.6vmin,22px)">and Azrael, who did not finish his sentence</div><div class="h end" style="font-size:clamp(46px,11vmin,110px);margin:16vmin 0 60vh">The End?</div></div><div class="veil"></div>
      <div class="lines"><div class="l1">They are coming for us</div><div class="l2">But we <span class="word"><b style="font-weight:inherit">must</b><i>will</i></span> stand.</div></div>${menu ? '<button class="close" type="button">Close</button>' : ''}`;
    if (menu) el.style.background = 'linear-gradient(#24335e,#7a3f5a 60%,#c9793f)'; else el.style.background = 'linear-gradient(#0000,#1a0c1455 50%,#0000)';
    el.querySelector('.close')?.addEventListener('click', e => { e.stopPropagation(); this.close(); }); document.body.append(el);
    this.roll = el.querySelector('.roll'); this.veil = el.querySelector('.veil'); this.canvas = el.querySelector('canvas'); this.y = innerHeight * .9; this.held = 0; this.roll.style.transform = `translateY(${this.y}px)`;
    if (!g.headless) { let last = performance.now(); const loop = n => { if (this.over) return; this.raf = requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); last = n; this.update(dt); }; this.raf = requestAnimationFrame(loop); }
  }
  once(k, at, fn, t = this.st) { if (t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  to(s) { this.stage = s; this.st = 0; }
  update(dt) {
    const g = this.g; if (this.over) return; const paused = !this.menu && g.state === 'pause'; this.el.style.visibility = paused ? 'hidden' : ''; if (paused) return; this.t += dt; this.st += dt;
    if (this.stage === 'credits') this.credits(dt); else if (this.stage === 'dark') this.darken(); else if (this.stage === 'flight') this.flight(); else if (this.stage === 'lines') this.lines();
  }
  /** the list rolls; it stops on the three while they turn into the people behind them */
  credits(dt) {
    const g = this.g, H = innerHeight, trio = this.el.querySelector('.trio'), end = this.el.querySelector('.end'), stopAt = -(trio.offsetTop + trio.offsetHeight / 2 - H * .5), last = -(end.offsetTop + end.offsetHeight / 2 - H * .5), speed = Math.max(60, H * .13);
    const skip = this.st > 1.5 && ['light', 'heavy', 'parry', 'dodge'].some(a => g.input.buffered(a, .15)); if (skip) { g.input.flush(); this.did.skipped = 1; this.to('dark'); return; }
    if (!this.did.shown && this.y <= stopAt) { this.y = stopAt; this.reveal(dt); } else this.y = Math.max(this.did.shown ? last : stopAt, this.y - speed * dt);
    this.roll.style.transform = `translateY(${this.y}px)`; if (this.y <= last + .5 && this.did.shown) { this.held += dt; if (this.held > 3.5) this.to('dark'); }
  }
  reveal(dt) {
    const g = this.g, h = this.h = (this.h || 0) + dt, ones = [...this.el.querySelectorAll('.one')];
    ones.forEach((o, i) => { const glow = smooth(.6 + i * .45, 2.4 + i * .45, h), turn = smooth(3.4 + i * .5, 4.2 + i * .5, h), col = MAKERS[i][3], pic = o.querySelector('.pic');
      pic.style.boxShadow = `0 0 ${glow * 7}vmin ${glow * 1.6}vmin ${turn > .5 ? '#ffd86a' : col}`; pic.style.transform = `scale(${1 + .06 * glow + .12 * Math.sin(clamp(turn) * Math.PI)})`; const img = pic.querySelector('img'); img.style.opacity = 1 - turn; img.style.filter = `brightness(${1 + glow * 1.4 + Math.sin(clamp(turn) * Math.PI) * 4})`;
      const [hero, player] = o.querySelector('.name').children, flash = Math.sin(clamp(turn) * Math.PI); hero.style.opacity = 1 - smooth(0, .6, turn); player.style.opacity = smooth(.4, 1, turn); o.querySelector('.name').style.textShadow = `0 0 ${flash * 4}vmin #fff2c0, 0 2px 8px #000`; });
    for (let i = 0; i < 3; i++) { this.once('g' + i, .6 + i * .45, () => g.audio.tone(330 * [1, 1.26, 1.5][i], 660 * [1, 1.26, 1.5][i], 1.6, .12, 'sine', { a: .8, wet: .8 }), h); this.once('r' + i, 3.6 + i * .5, () => { g.audio.bell(); g.audio.parry(0); }, h); }
    if (h > 9) this.did.shown = 1;
  }
  darken() {
    const g = this.g; this.veil.style.opacity = smooth(0, 2, this.st); this.once('hush', 0, () => g.audio.music(-1), this.st);
    if (this.st > 2.1 && !this.world) { this.roll.style.display = 'none'; this.el.style.background = '#000'; const lite = matchMedia('(pointer:coarse)').matches; const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.2 : 1.6)); this.world = buildWorld({ lite }); this.cam = new THREE.PerspectiveCamera(50, 1, .5, 2400); g.hold = true; this.draw(0); this.did = {}; this.to('flight'); }
  }
  draw(t) {
    const r = this.renderer, w = innerWidth, h = innerHeight; if (this.w !== w || this.hh !== h) { this.w = w; this.hh = h; r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 68 : 50; this.cam.updateProjectionMatrix(); } this.world.update(t, this.cam); r.render(this.world.scene, this.cam);
  }
  flight() {
    const t = this.st; this.canvas.style.display = 'block'; this.draw(Math.min(t, LENGTH)); this.veil.style.opacity = Math.max(1 - smooth(0, 2.5, t), smooth(LENGTH - 3, LENGTH, t)); this.score(t);
    if (t >= LENGTH) { this.canvas.style.display = 'none'; this.did = {}; this.to('lines'); }
  }
  /** its own music: a low note that will not leave, a choir that climbs, drums that close in, and the fire under all of it */
  score(t) {
    const a = this.g.audio, hz = m => 440 * 2 ** ((m - 69) / 12), bar = Math.floor(t / 4), CHORDS = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]], loud = .35 + .65 * smooth(6, 42, t);
    if (t < LENGTH - 3) this.once('bar' + bar, bar * 4, () => { const c = CHORDS[bar % 4]; for (const m of c) { a.tone(hz(m), hz(m) * 1.003, 4.6, .035 * loud, 'sawtooth', { a: 1.4, wet: .8 }); if (t > 16) a.tone(hz(m + 12), hz(m + 12) * .997, 4.4, .028 * loud, 'triangle', { a: 1.8, wet: .9 }); } a.tone(hz(c[0] - 12), hz(c[0] - 12), 4.4, .14 * loud, 'sine', { a: .5, wet: .4 }); a.noise(4.6, .05 + .16 * smooth(10, 44, t), 260, 520, { Q: .5, a: 1.6, wet: .4 }); if (t > 30) a.tone(hz(c[2] + 24), hz(c[2] + 24), 3.8, .02 * loud, 'sine', { a: 1, wet: .9 }); }, t);
    const beat = t < 24 ? 2 : t < 40 ? 1 : .5, n = Math.floor(t / beat); if (t > 8 && t < LENGTH - 5) this.once('d' + beat + '_' + n, n * beat, () => { const v = (.16 + .3 * smooth(8, 46, t)) * (n % 4 ? .7 : 1); a.tone(130, 46, .42, v, 'sine', { wet: .35 }); a.noise(.08, v * .5, 900, 200, { Q: .6, wet: .3 }); }, t);
    for (const [k, at] of [8, 12, 16, 21, 24, 27, 31, 35, 40, 42, 45].entries()) this.once('hit' + k, at, () => { a.boom(1.1); a.noise(1.6, .4, 1600, 120, { Q: .5, wet: .5 }); }, t);
    for (const [k, at] of [45.8, 48, 50.5, 53, 56].entries()) this.once('roar' + k, at, () => { a.tone(70, 38, 2.6, .26, 'sawtooth', { a: .5, wet: .8 }); a.noise(2.4, .2, 220, 90, { Q: 2, a: .6, wet: .7 }); }, t);
  }
  lines() {
    const t = this.st, L = this.el.querySelector('.lines'), [a, b] = L.children, must = b.querySelector('b'), will = b.querySelector('i'), audio = this.g.audio; this.veil.style.opacity = 1;
    a.style.opacity = smooth(1.0, 2.6, t) * (1 - smooth(11.5, 13, t)); b.style.opacity = smooth(3.8, 5.4, t) * (1 - smooth(11.5, 13, t)); const k = smooth(7.4, 8.4, t); must.style.opacity = 1 - k; will.style.opacity = k; will.style.transform = `scale(${1 + .35 * Math.sin(k * Math.PI)})`;
    this.once('b1', 1.0, () => audio.tone(55, 55, 3, .2, 'sine', { a: .8, wet: .9 }), t); this.once('b2', 3.8, () => audio.tone(65, 65, 3, .2, 'sine', { a: .8, wet: .9 }), t); this.once('w', 7.6, () => { audio.boom(1.2); audio.bell(); for (const m of [146.8, 220, 293.7, 440]) audio.tone(m, m, 4, .06, 'sawtooth', { a: .2, wet: .9 }); }, t);
    if (t > 13.6) this.close();
  }
  close() {
    if (this.over) return; this.over = true; cancelAnimationFrame(this.raf); this.world?.dispose(); this.renderer?.dispose(); this.renderer?.forceContextLoss(); this.el.remove(); const g = this.g; g.epilogue = null; g.hold = false; g.input.flush(); if (this.menu) g.audio.music(-1); this.done?.();
  }
}
