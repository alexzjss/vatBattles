// Fotos dos cenários do 2.7. usage (com npx vite --port 5199): node tools/a2c5.mjs <saida/> [nome ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = ['raizesYggdrasil', 'salaoOmega', 'temploTyr', 'forjaSindri', 'fugaJormungandr', 'visaoSvartalfheim'];
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async n => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player, B = g.boss;
    P.fig.group.visible = true; B.fig.group.visible = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const snap = (pos, look, fov, at, yaw) => { P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); g.cam.fov = fov; g.camPos.copy(pos); A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 90; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    const r = [];
    if (n === 'fugaJormungandr') { const T = A.track; for (const [name, z, dz, up, side, look] of [['comeco', 46, 5.2, 2.4, .8, -10], ['meio', 14, 5.2, 2.2, -.9, -10], ['corcova', -2, 6, 3.4, 1.4, -10], ['fim', -36, 5.5, 2.4, .6, -10], ['olhando', 4, -6, 2.6, 1.5, 9]]) { const at = V(T.mid(z), 0, z); T.th = 0; T.was = z; P.pos.copy(at); T.hold(P); const lift = T.rise(z + dz) - T.rise(z), ahead = T.rise(z + look) - T.rise(z); r.push([name, snap(V(T.mid(z + dz) + side, up + lift, z + dz), V(T.mid(z + look), 1 + ahead * .6, z + look), 56, at, look < 0 ? Math.PI : 0)]); } r.push(['longe', snap(V(24, 12, 30), V(-4, -2, 0), 60, V(T.mid(20), 0, 20), Math.PI)]); }
    else if (n === 'visaoSvartalfheim') { P.fig.group.visible = false; for (const k of [0, .5, 1]) { const q = A.olhar(k); r.push(['olhar' + k * 10, snap(q.pos, q.look, q.fov, V(0, 0, 0), Math.PI)]); } }
    else {
      for (const [name, a] of [['frente', Math.PI], ['lado', Math.PI / 2], ['costas', 0], ['outro', -Math.PI / 2]]) { const f = V(Math.sin(a), 0, Math.cos(a)), side = V(-f.z, 0, f.x), at = V(0, 0, 0); A.clampIn?.(at); r.push([name, snap(at.clone().addScaledVector(f, -4.3).addScaledVector(side, .7).setY(1.95), at.clone().addScaledVector(f, 4).setY(1.25), 52, at, a)]); }
      { const at = V(0, 0, -(A.R - .7)); A.clampIn?.(at, .7); r.push(['beira', snap(at.clone().add(V(.7, 1.95, 4)), at.clone().add(V(0, 1.4, -4)), 60, at, Math.PI)]); }
      r.push(['alto', snap(V(7, 8, 12), V(0, .5, -3), 56, V(0, 0, 0), Math.PI)]);
      r.push(['longe', snap(V(1.5, 3.4, 11), V(-1, 3, -10), 66, V(0, 0, 0), Math.PI)]);
    }
    return { r, tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls };
  }, n);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length, shots.tris, shots.calls);
}
await b.close();
