// O mesmo trajeto e as mesmas contas do teste na Godot, no jogo atual. Abrir /godot/bench.html com `npm run dev`.
import { Game } from '../../src/game.js'; import { G } from '../../src/render/cel.js'; import * as Rt from './route.js';
const meter = document.querySelector('#meter'), t0 = performance.now();
const g = window.__game = new Game(document.querySelector('#gl'), { headless: true });
await g.load(); const R = await Rt.setup(g);
document.querySelectorAll('body > :not(canvas):not(#meter)').forEach(e => e.style.display = 'none');
g.ratio = devicePixelRatio; g.opt.quality = 'Auto'; g.resize(); // os pixels da própria tela, como a Godot em tela cheia
const info = g.renderer.info; info.autoReset = false;
const gl = g.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
const card = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '?';
const load = Math.round(performance.now() - t0);
let n = 0, clock = 0, last = 0, warm = 1, done = false, summary = '', shown = 0; const times = {}, u0 = G.uTime.value;
const stats = (name, a) => { const s = [...a].sort((x, y) => x - y), sum = s.reduce((x, y) => x + y, 0); return `${name.padEnd(9)} média ${(1000 * s.length / sum).toFixed(1).padStart(5)} q/s · 1% piores ${s[Math.floor(s.length * .99)].toFixed(1).padStart(6)} ms · pior ${s.at(-1).toFixed(1).padStart(6)} ms · travadas >50 ms: ${s.filter(x => x > 50).length}`; };
function report() {
  const lines = [`Three.js (jogo atual) · ${card} · ${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`, `carregou em ${load} ms`], all = [];
  for (const k in times) { all.push(...times[k]); lines.push(stats(k, times[k])); }
  lines.push(stats('tudo', all)); summary = lines.join('\n'); console.log(summary);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([summary + '\n'], { type: 'text/plain' })); a.download = 'resultado-threejs.txt'; a.click();
}
function loop(now) {
  requestAnimationFrame(loop); const dt = last ? (now - last) / 1000 : 0; last = now;
  if (warm > 0) warm -= Math.min(dt, .1); else clock += Math.min(dt, .1);
  let s; while (n <= Math.floor(clock * Rt.FPS) || !s) { s = Rt.frame(R, n % Rt.LENGTH); if (n % Rt.LENGTH === 0) R.hit = false; if (n <= Math.floor(clock * Rt.FPS)) n++; else break; }
  G.uTime.value = u0 + clock; info.reset(); g.draw(dt || 1 / 60);
  if (!done && warm <= 0 && dt) { (times[s.name] ||= []).push(dt * 1000); if (clock * Rt.FPS >= Rt.LENGTH) { done = true; report(); } }
  if (now - shown > 500) { shown = now; meter.textContent = `${dt ? (1 / dt).toFixed(0) : '-'} quadros/s · ${info.render.calls} chamadas · ${(info.render.triangles / 1e6).toFixed(1)} mi triângulos\n${done ? summary : 'medindo a primeira volta (15 s)...'}`; }
}
requestAnimationFrame(loop);
