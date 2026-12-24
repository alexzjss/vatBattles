// Fotos dos cenários do Prólogo A sem registrá-los no jogo. usage (com npx vite --port 5199): node tools/prologo.mjs <saida/> [nome ...] [-- fase]
// Cada arena: frente, lado, costas e de cima. Cada caminho: quatro pontos da estrada, olhando para a frente e um para trás.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), out = args.shift() || './', cut = args.indexOf('--'), phase = cut < 0 ? 0 : +args[cut + 1], names = cut < 0 ? args : args.slice(0, cut); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = await p.evaluate(async () => {
  const P = await import('/src/world/prologo/index.js'), A = await import('/src/world/arenas.js'), W = await import('/src/world/roads/index.js');
  Object.assign(A.ARENAS, P.PROLOGO_ARENAS); Object.assign(W.WAYS, P.PROLOGO_WAYS); return [...Object.keys(P.PROLOGO_ARENAS), ...Object.keys(P.PROLOGO_WAYS)];
});
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async ([n, phase]) => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, T = A.track, P = g.player; if (phase) { A.setPhase(phase, true); A.silence?.(true, true); A.setPhase(phase, true); }
    const fig = P.fig.group; fig.visible = true; g.boss.fig.group.visible = false;
    const snap = (pos, look, fov, at) => { for (let i = 0; i < 40; i++) A.update(1 / 30); P.pos.copy(at); P.vel.set(0, 0, 0); P.render(1 / 30); g.cam.fov = fov; g.cam.position.copy(pos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); g.camPos.copy(pos); if ('eye' in A) A.eye = g.camPos; A.update(0); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), r = [];
    if (T) for (const [name, z, back] of [['inicio', 54, 0], ['um', 26, 0], ['meio', 2, 0], ['fim', -30, 0], ['volta', 0, 1], ['alto', 20, 2]]) {
      A.resetTower(); if (phase) { A.setPhase(phase, true); A.silence?.(true, true); } T.th = T.angle?.(z); T.was = z; A.lift(z); const at = T.point(z), y = T.yaw(z) + (back === 1 ? Math.PI : 0), f = V(Math.sin(y), 0, Math.cos(y)), side = V(-f.z, 0, f.x);
      const pos = at.clone().addScaledVector(f, -3.7).addScaledVector(side, .6).setY(1.85), look = at.clone().addScaledVector(f, 4).setY(1.3); T.camFit(pos, z, look); if (back === 2) { pos.y = 5.5; look.y = .3; } P.yaw = y; r.push([name, snap(pos, look, 56, at)]); }
    else { const R = Math.min(A.R, 13); for (const [name, a, h, d] of [['frente', 0, 2.4, .85], ['lado', Math.PI / 2, 2.4, .85], ['costas', Math.PI, 2.4, .85], ['outro', -Math.PI / 2, 2.4, .85], ['alto', .5, 11, 1.25], ['baixo', .15, .7, .7]]) { const pos = V(Math.sin(a) * R * d, h, Math.cos(a) * R * d); P.yaw = a + Math.PI; r.push([name, snap(pos, V(0, name === 'baixo' ? 2.6 : 1.4, 0), 54, V(0, 0, 0))]); } }
    return { r, tris: g.renderer.info.render.triangles };
  }, [n, phase]);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}${phase ? '-f' + phase : ''}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length);
}
await b.close();
