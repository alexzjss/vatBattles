import { Game } from './game.js';
const q = new URLSearchParams(location.search), headless = q.has('test'); const g = window.__game = new Game(document.querySelector('#gl'), { headless });
g.load().then(() => { window.ready = 1; if (headless) return; let last = performance.now(); const loop = n => { requestAnimationFrame(loop); g.frame((n - last) / 1000); last = n; }; requestAnimationFrame(loop); }).catch(e => { console.error(e); document.querySelector('#loadt').textContent = 'This browser could not start WebGL 2. Try a recent Chrome, Edge or Firefox with hardware acceleration on.'; });
