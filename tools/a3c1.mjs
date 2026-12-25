// Fotos dos cenários C01 a C04 (Ato III). usage (com npx vite --port 5199): node tools/a3c1.mjs <saida/> [nome ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 120000 });
/** por cenário: [nome, câmera, para onde olha, abertura, onde fica o lutador, para onde vira] */
const SHOTS = {
  cinzeiroArautos: [['luta', [1.2, 2.2, 6.4], [0, 2.4, -10], 58, [0, 0, 1.5], Math.PI], ['roda', [-7, 4.6, -6.5], [1, 3, -22], 58, [-2, 0, -8], Math.PI - .5], ['cavaleiros', [-9, 2.6, -3], [-30, 4.4, -6.5], 52, [-14, 0, -5.4], -Math.PI / 2]],
  navioVoador: [['conves', [1.6, 2.6, -8], [0, 2.2, 6], 58, [0, 0, -3.5], 0], ['reuniao', [3.4, 2.5, 4.4], [-.4, 1.4, 11.4], 52, [-1.2, 0, 8.4], 0], ['longe', [34, 9, -30], [0, 4, -1], 46, [0, 0, 0], 0]],
  cavernaMemorias: [['luta', [1.2, 2.6, 8], [0, 2.4, -12], 62, [0, 0, 2.5], Math.PI], ['cristais', [6, 3.2, 6], [-12, 1, -8], 62, [-4, 0, 0], -2.2], ['lago', [-6, 3, -1], [3, 4.5, -20], 66, [-3, 0, -6], 2.6], ['sul', [-1, 5.4, -8.5], [.5, 1, 8], 70, [0, 0, 1], Math.PI]],
  temploDeuses: [['luta', [1.0, 2.6, 9.5], [0, 3.6, -12], 62, [0, 0, 4], Math.PI], ['dragao', [5, 3.0, -2], [13.5, 4.6, -1], 62, [8, 0, .5], 1.6], ['salao', [0, 12, 15], [0, 1, -5], 66, [0, 0, 0], Math.PI]],
};
for (const n of names.length ? names : Object.keys(SHOTS)) {
  const shots = await p.evaluate(async ([n, list]) => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player, B = g.boss;
    P.fig.group.visible = true; B.fig.group.visible = false;
    const V = a => new THREE.Vector3(...a);
    const r = list.map(([name, pos, look, fov, at, yaw, k]) => { const o = V(at); P.pos.copy(o); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); if (k !== undefined) A.foto?.(k); g.cam.fov = fov; g.camPos.copy(V(pos)); if (name !== 'longe' && name !== 'salao') A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(V(look)); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 90; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, o, A.shade, false); g.post.render(g.scene, g.cam); return [name, g.renderer.domElement.toDataURL()]; });
    return { r, tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls };
  }, [n, SHOTS[n]]);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length, shots.tris, shots.calls);
}
await b.close();
