// Fotos dos cenários do Ato I (1.2 e 1.3) sem registrá-los no jogo. usage (com npx vite --port 5199): node tools/norte-sol.mjs <saida/> [nome ...]
// Cada arena: os quatro lados, de cima e de baixo, com um lutador no centro para dar a escala.
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), out = args.shift() || './', names = args; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } });
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
await p.goto(process.env.URL || 'http://localhost:5199/play.html?test'); await p.waitForFunction('window.ready', null, { timeout: 120000 });
const all = await p.evaluate(async () => { const N = await import('/src/world/norte-sol/index.js'), A = await import('/src/world/arenas.js'); Object.assign(A.ARENAS, N.NORTE_SOL_ARENAS); return Object.keys(N.NORTE_SOL_ARENAS); });
// estados extras: nome do arquivo -> chamada
const EXTRA = { cidadeNorte: { porta: A => { A.visor(true, true); }, aberta: A => { A.abrir(true, true); }, tempestade: A => { A.tempestade(true, true); } }, barVelas: { passagem: A => A.passagem(true, true) }, campoNeve: { aperta: A => A.setPhase(1, true) } };
for (const n of names.length ? names : all) {
  const shots = await p.evaluate(async ([n, extra]) => {
    const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), g = __game; g.state = 'title'; g.setArena(n); const A = g.arena, P = g.player;
    const fig = P.fig.group; fig.visible = true; g.boss.fig.group.visible = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const snap = (pos, look, fov, at) => { for (let i = 0; i < 40; i++) A.update(1 / 30); P.pos.copy(at); P.vel.set(0, 0, 0); P.render(1 / 30); g.cam.fov = fov; g.cam.position.copy(pos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); g.camPos.copy(pos); if ('eye' in A) A.eye = g.camPos; A.update(0); C.lights.update(0); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.post.render(g.scene, g.cam); return g.renderer.domElement.toDataURL(); };
    const R = A.R, D = A.camR - .4, r = [];
    // a câmera do jogo: atrás do lutador, olhando para o outro lado da arena
    for (const [name, yaw] of [['norte', Math.PI], ['leste', Math.PI / 2], ['sul', 0], ['oeste', -Math.PI / 2]]) { const f = V(Math.sin(yaw), 0, Math.cos(yaw)), at = f.clone().multiplyScalar(-Math.min(R * .5, D - 4)), pos = at.clone().addScaledVector(f, -4).add(V(f.z * .7, 2.1, -f.x * .7)); P.yaw = yaw; r.push([name, snap(pos, at.clone().addScaledVector(f, 4).setY(1.5), 56, at)]); }
    P.yaw = 0; r.push(['longe', snap(V(.5, 3.6, D), V(0, 2.4, -6), 62, V(0, 0, 0))]); r.push(['alto', snap(V(4, 9, D * .8), V(0, 0, -3), 60, V(0, 0, 0))]); r.push(['olhar', snap(V(0, 1.2, 6), V(0, 4.6, -10), 66, V(0, 0, 0))]);
    if (n === 'cidadeNorte') { const d = A.doorAt; r.push(['portaPerto', snap(d.clone().multiplyScalar(.74).setY(2), d.clone().setY(1.7), 45, d.clone().multiplyScalar(.82).setY(0))]); }
    for (const [name, src] of Object.entries(extra)) { A.resetTower(); eval(src)(A); const d = n === 'cidadeNorte' ? A.doorAt : null; if (name === 'porta' || name === 'aberta') r.push([name, snap(d.clone().multiplyScalar(.74).setY(2), d.clone().setY(1.7), 45, V(0, 0, 0))]); else if (name === 'passagem') r.push([name, snap(V(-5, 2.2, 1.5), V(-11, 1.6, -.5), 56, V(0, 0, 0))]); else r.push([name, snap(V(.5, 3, D), V(0, 3, -6), 62, V(0, 0, 0))]); }
    A.resetTower(); return { r, tris: g.renderer.info.render.triangles };
  }, [n, Object.fromEntries(Object.entries(EXTRA[n] || {}).map(([k, f]) => [k, f.toString()]))]);
  for (const [name, url] of shots.r) writeFileSync(`${out}/${n}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, shots.r.length, 'tris', shots.tris);
}
await b.close();
