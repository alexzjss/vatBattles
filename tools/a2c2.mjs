// Fotos dos cenários de 2.2 e 2.3 (C05 a C08). usage (com npx vite --port 5199): node tools/a2c2.mjs <saida/> [nome ...]
// Cada arena: a câmera do jogo de frente, lado, costas e outro lado, a beira, o alto e um plano aberto.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +(process.env.W || 1120), height: +(process.env.H || 630) } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = await p.evaluate(async () => Object.keys((await import('/src/world/a2c2/index.js')).A2C2_ARENAS));
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async ([n, only]) => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player;
    P.fig.group.visible = true; g.boss.fig.group.visible = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const snap = async (pos, look, fov, at, yaw) => { P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); g.cam.fov = fov; g.camPos.copy(pos); A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 40; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    for (let i = 0; i < 40; i++) { g.post.render(g.scene, g.cam); await new Promise(r => setTimeout(r, 50)); } // as fotos das superfícies chegam
    const r = [];
    for (const [name, a] of [['frente', Math.PI], ['lado', Math.PI / 2], ['costas', 0], ['outro', -Math.PI / 2]]) { const f = V(Math.sin(a), 0, Math.cos(a)), side = V(-f.z, 0, f.x), at = V(0, 0, 0); A.clampIn?.(at); r.push([name, await snap(at.clone().addScaledVector(f, -4.3).addScaledVector(side, .7).setY(1.95), at.clone().addScaledVector(f, 4).setY(1.25), 52, at, a)]); }
    { const at = V(0, 0, -20); if (A.clampIn) A.clampIn(at, .7); else at.z = -(A.R - .7); r.push(['beira', await snap(at.clone().add(V(.9, 2.2, 4.6)), at.clone().add(V(0, 1.2, -4)), 56, at, Math.PI)]); }
    r.push(['alto', await snap(V(6, 9, 13), V(0, 1, -3), 56, V(0, 0, 0), Math.PI)]);
    r.push(['longe', await snap(V(1, 3.2, Math.min(A.R + 2, 10)), V(0, 2.6, -10), 62, V(0, 0, 0), Math.PI)]);
    if (A.revelar) { A.revelar(true); r.push(['simbolo', await snap(V(3, 6, 8.5), V(0, 0, -1.5), 60, V(0, 0, 2), Math.PI)]); A.revelar(false); }
    return { r, tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls };
  }, [n]);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length, shots.tris, shots.calls);
}
await b.close();
