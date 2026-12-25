// Fotos dos cenários de Ato II 2.1 e da viagem (C01 a C04). usage (com npx vite --port 5199): node tools/a2c1.mjs <saida/> [nome ...]
// Cada arena atrás do lutador (frente = norte, lado, costas), a beira do ringue e uma do alto. A serraria sai também com as serras ligadas
// e a travessia com a água fervendo no poço do Guardião.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = await p.evaluate(async () => Object.keys((await import('/src/world/a2c1/index.js')).A2C1_ARENAS));
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async n => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player;
    await new Promise(r => setTimeout(r, 1500)); P.fig.group.visible = true; g.boss.fig.group.visible = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const snap = (pos, look, fov, at, yaw) => { P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); g.cam.fov = fov; g.camPos.copy(pos); A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 40; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    const r = [];
    const behind = (name, a, x = 0, z = 0) => { const f = V(Math.sin(a), 0, Math.cos(a)), side = V(-f.z, 0, f.x), at = V(x, 0, z); A.clampIn?.(at); r.push([name, snap(at.clone().addScaledVector(f, -4.6).addScaledVector(side, .7).setY(2.1), at.clone().addScaledVector(f, 5).setY(1.2), 54, at, a)]); };
    behind('frente', Math.PI, 0, 3); behind('lado', -Math.PI / 2); behind('costas', 0); behind('outro', Math.PI / 2);
    r.push(['alto', snap(V(7, 11, 16), V(0, 0, -4), 56, V(0, 0, 0), Math.PI)]);
    if (A.serras) { A.setPhase(1, true); behind('serras', -Math.PI * .72, -2, -1); A.setPhase(0, true); }
    if (A.agua) { A.agua(1); behind('guardiao', Math.PI, 0, -5); A.agua(0); }
    if (n === 'estradaLadrilhos') behind('portao', Math.PI, -4, -40);
    if (n === 'vilaFantasma') behind('poco', Math.PI * 1.27, -5, -5);
    return { r, tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls };
  }, n);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length, shots.tris, shots.calls);
}
await b.close();
