// Fotos dos cenários do Ato III, C13 a C16. usage (com npx vite --port 5199): node tools/a3c4.mjs <saida/> [nome ...]; VISTAS=1 só as vistas escolhidas
// Cada arena: como o jogo mostra (atrás do lutador) de frente, lado, costas e outro lado, mais uma do alto.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
// VISTAS=1: só as vistas escolhidas de cada cenário [nome, câmera, para onde olha, campo de visão, onde fica o lutador, para onde ele olha]
const VISTAS = {
  cemiterioVelas: [['chegada', [1.6, 2.3, 7], [-.3, 1.4, -10], 60, [1.2, 0, 1]], ['caixao', [3.4, 2.5, -5.6], [-.4, .4, -9.8], 56, [3.6, 0, -8], -2.3], ['portao', [-2.5, 2.2, 1.5], [.4, 2.2, 15], 62, [0, 0, 6], 0]],
  cabanaNeve: [['chegada', [2.4, 2.1, 6.5], [-.5, 2.6, -13], 60, [1, 0, 0]], ['porta', [3.6, 1.8, -7.4], [-.6, 2.0, -13.6], 58, [1.6, 0, -9.4]], ['mata', [-5, 2.2, -1], [6, 2.6, 8], 62, [-2, 0, 1], .9]],
  cabanaDentro: [['lareira', [3.4, 2.4, 3.2], [-5, 1.0, .2], 62, [-1, 0, 1.6], -1.6], ['porta', [-2.6, 2.3, -2.8], [.8, 1.3, 6], 62, [0, 0, 1], 0], ['pintura', [1.8, 2.0, 2.6], [-.6, 2.0, -6], 58, [1.2, 0, -.6]]],
  rioGelado: [['rio', [3, 3.2, 3.5], [-2, 1.4, -14], 62, [1, 0, -3]], ['beira', [-6, 1.8, -4.5], [8, 1.2, -12], 64, [-2.5, 0, -6.4], 1.9], ['mata', [-1, 3, -6], [2, 2.4, 14], 62, [0, 0, -2], 0]],
  crateraMeteoro: [['chegada', [1.8, 2.6, 6.5], [-.3, 2.0, -14], 60, [1, 0, 0]], ['espada', [2.6, 2.3, -8.6], [-.5, 1.9, -14.6], 52, [3.4, 0, -10], -2.3], ['bacia', [-9, 5.5, 6], [3, 1, -16], 66, [-4, 0, 1], 2.4]],
  lagoSentinela: [['ilha', [2.2, 2.4, 5], [1, 3.6, -40], 58, [.6, 0, -1]], ['margem', [6, 2.2, -2], [-10, 1, -16], 62, [3, 0, -5], -2.0], ['boca', [3, 5, -24], [3, 3, -40], 46]],
  cavernaNucleo: [['chegada', [2.2, 2.6, 6.5], [-.3, 1.6, -8], 60, [1, 0, 0]], ['centro', [2.8, 2.2, -3.4], [-.2, 1.0, -7.8], 54, [3.2, 0, -5.4], -2.2], ['fundo', [-8, 3.5, 5], [1, 2, -12], 66, [-3, 0, 0], 2.4]],
};
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = await p.evaluate(async () => { const P = await import('/src/world/a3c4/index.js'), A = await import('/src/world/arenas.js'); Object.assign(A.ARENAS, P.A3C4_ARENAS); return Object.keys(P.A3C4_ARENAS); });
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async ([n, F, V_, ANTES]) => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player; A.setPhase(F, true); if (ANTES) new Function('A', ANTES)(A);
    P.fig.group.visible = true; g.boss.fig.group.visible = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const snap = (pos, look, fov, at, yaw) => { P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); g.cam.fov = fov; g.camPos.copy(pos); A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 40; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    const r = [];
    // a: para onde a câmera olha (PI é o norte, -z)
    for (const [name, a] of [['frente', Math.PI], ['lado', Math.PI / 2], ['costas', 0], ['outro', -Math.PI / 2]]) { const f = V(Math.sin(a), 0, Math.cos(a)), side = V(-f.z, 0, f.x), at = V(0, 0, 0); A.clampIn?.(at); r.push([name, snap(at.clone().addScaledVector(f, -4.3).addScaledVector(side, .7).setY(1.95), at.clone().addScaledVector(f, 4).setY(1.25), 52, at, a)]); }
    { const at = V(0, 0, -20); if (A.clampIn) A.clampIn(at, .7); else at.z = -(A.R - .7); r.push(['beira', snap(at.clone().add(V(.7, 1.95, 3.6)), at.clone().add(V(0, .9, -4)), 56, at, Math.PI)]); }
    r.push(['alto', snap(V(6, 9, 13), V(0, 1.5, -3), 56, V(0, 0, 0), Math.PI)]);
    r.length = V_.length ? 0 : r.length;
    for (const [name, pos, look, fov, at = [0, 0, 0], yaw = Math.PI] of V_) r.push([name, snap(V(...pos), V(...look), fov, V(...at), yaw)]);
    if (!V_.length) r.push(['longe', snap(V(1, 3.2, Math.min(A.R + 2, 12)), V(0, 3.2, -10), 62, V(0, 0, 0), Math.PI)]);
    return { r, tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls };
  }, [n, +(process.env.FASE || 0), process.env.VISTAS ? VISTAS[n] || [] : [], process.env.ANTES || '']);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length);
}
await b.close();
