// Fotos dos cenários do Ato III, C09 a C12. usage (com npx vite --port 5199): node tools/a3c3.mjs <saida/> [nome ...]; FASE=1 fotografa numa fase adiante
// Cada arena: como o jogo mostra (atrás do lutador) de frente, lado, costas e outro lado, mais uma do alto.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
// VISTAS=1: só as vistas escolhidas de cada cenário [nome, câmera, para onde olha, campo de visão, onde fica o lutador, para onde ele olha]
const VISTAS = {
  marMonstro: [['monstro', [4, 3.2, 10], [-1, .5, -16], 62, [1, 0, 2]], ['destrocos', [-7, 3.6, -6], [4, 0, 8], 66, [-3, 0, 0]], ['alto', [10, 12, 15], [0, -1, -4], 56]],
  pocoAssombrado: [['poco', [2.4, 2.2, -4.5], [-.4, 1.0, -14.6], 58, [0, 0, -7]], ['clareira', [6, 3.4, 9], [-3, .8, -8], 62, [1, 0, 2]], ['cerca', [-6, 2.4, 3], [-18, 1.0, -3], 60, [-9, 0, 1], -1.7]],
  florestaObscura: [['arvore', [3, 2.0, 4], [-1.5, 3.6, -18], 66, [0, 0, -3]], ['mata', [-5, 2.6, -2], [12, 2.0, 10], 64, [0, 0, 1], .9]],
  dojoTatame: [['patio', [3, 2.6, 7.5], [-.8, 1.4, -9], 66, [0, 0, 1]], ['janela', [-4, 2.4, 2.5], [9.6, 1.8, -1.6], 62, [2, 0, 0], 1.6], ['armas', [5, 2.8, 6], [-9, 1.8, -2], 66, [-2, 0, 0], -1.6], ['vista', [7.3, 2.35, -1.2], [13, 1.45, -1.7], 62, [5, 0, 3.4], 1.6]],
  dojoPatio: [['dojo', [2.4, 2.4, 5], [-.4, 3.4, -18], 64, [0, 0, -3]], ['portao', [-2, 3, -6], [1, 2.4, 19], 62, [0, 0, 4], 0], ['patio', [11, 6, 11], [-4, 1, -8], 60]],
  funerariaSalao: [['escadaria', [-2, 2.6, 9], [1, 3.2, -9], 68, [0, 0, 1]], ['caixoes', [2.5, 3, 7.5], [-9, 1.0, -2], 64, [-3, 0, 2], -1.9], ['porta', [-4.6, 7.4, -5], [.6, 4.6, -10], 60, [-1, 0, -4.6]]],
  funerariaAndar: [['selo', [1.6, 2.2, -2.5], [-.2, 1.9, -9.4], 56, [-.6, 0, -5]], ['andar', [-5, 3.6, 7.5], [3, .8, -4], 68, [0, 0, 1], 2.6]],
};
const [out = './', ...names] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 90000 });
const all = await p.evaluate(async () => { const P = await import('/src/world/a3c3/index.js'), A = await import('/src/world/arenas.js'); Object.assign(A.ARENAS, P.A3C3_ARENAS); return Object.keys(P.A3C3_ARENAS); });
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
