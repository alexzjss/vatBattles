import { Game } from './game.js'; import { jump } from './combat/hunts/jump.js';
const q = new URLSearchParams(location.search), headless = q.has('test');
/** whatever stops the game is said on the loading page: without this it would sit there for ever */
const fail = msg => { window.__log?.('FALHA: ' + msg); document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === 'load')); document.querySelector('#loadt').textContent = msg; document.querySelector('#load .bar').hidden = true; };
const NO_GL = 'This browser could not start WebGL 2. Turn on hardware (graphics) acceleration in its settings, restart it, or try an up to date Chrome, Edge or Firefox.';
window.__boot = 'graphics';
let g; try { g = window.__game = new Game(document.querySelector('#gl'), { headless }); } catch (e) { fail(NO_GL); throw e; }
g.renderer.domElement.addEventListener('webglcontextlost', () => fail('The graphics driver stopped the game. Reload the page; if it happens again, close other tabs or update the video driver.'));
g.load().then(async () => { window.ready = 1; if (q.has('cell') || window.__cell) { g.toSelect('cell'); await g.chooseBoss('cell'); const id = q.get('hero') || window.__cell?.hero || 'shinkai'; await g.choose(id); g.setup.team = [id]; g.begin(); } if (q.has('hunt')) jump(g, q.get('hunt'), (q.get('team') || q.get('hero') || 'shinkai').split(','), !q.has('reset') && q.get('hunt') !== 'storm'); if (headless) return; let last = performance.now(); const loop = n => { requestAnimationFrame(loop); g.frame((n - last) / 1000); last = n; }; requestAnimationFrame(loop); }).catch(e => { console.error(e); fail(`The game could not load (${e?.message || e}). Check the connection and reload the page.`); });
