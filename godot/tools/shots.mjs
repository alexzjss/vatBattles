// Fotografa quadros do trajeto no jogo atual, para comparar com a Godot.  FRAMES=30,200 OUT=dir/ node tools/play.mjs godot/tools/shots.mjs
export default async function ({ p, S }) {
  await p.evaluate(async () => { const Rt = await import('/godot/tools/route.js'); window.Rt = Rt; window.R = await Rt.setup(__game); document.querySelectorAll('body > :not(canvas)').forEach(e => e.style.display = 'none'); window.N = 0; });
  for (const n of (process.env.FRAMES || '30').split(',').map(Number)) {
    await p.evaluate(n => { const R = window.R; for (; window.N <= n; window.N++) window.Rt.frame(R, window.N); R.g.draw(1 / 30); }, n);
    await p.screenshot({ path: `${S}three_${String(n).padStart(3, '0')}.png` });
  }
}
