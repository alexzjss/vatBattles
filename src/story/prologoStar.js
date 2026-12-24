// The opening of the story, before Prologue A: the bell, and one falling star that breaks into four, seen by the three of them at once, each from where he is.
// opening(g) lays it over everything and resolves when it is over. Confirm, a click or a tap after the split goes on; back or pause skip it.
import './prologo.css';
const SEEN = [['mikhail', 'Mikhail'], ['shinkai', 'Shinkai'], ['thomas', 'Thomas']], W = 300, H = 600;
/** one window of sky: the star comes down, splits at .5 into four trails of light */
function sky(c, t, i) {
  const x = c.canvas, w = x.width, h = x.height, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05060f'); g.addColorStop(1, '#232a55'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  let s = 9 + i * 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 110; k++) { c.globalAlpha = .25 + .6 * R() * (.7 + .3 * Math.sin(t * 3 + k)); c.fillStyle = '#e8ecff'; c.fillRect(R() * w, R() * h * .8, R() < .1 ? 3 : 1.5, 1.5); } c.globalAlpha = 1;
  const from = [-.15 + i * .5, -.05], at = [.5 + (i - 1) * .06, .34], u = Math.min(1, Math.max(0, (t - .8) / 2.2)), e = u * u * (3 - 2 * u), trail = (a, b, wide, col) => { const q = c.createLinearGradient(a[0] * w, a[1] * h, b[0] * w, b[1] * h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, col); c.strokeStyle = q; c.lineWidth = wide; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0] * w, a[1] * h); c.lineTo(b[0] * w, b[1] * h); c.stroke(); }, glow = (p, r) => { const q = c.createRadialGradient(p[0] * w, p[1] * h, 0, p[0] * w, p[1] * h, r); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#ffe9a8'); q.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = q; c.beginPath(); c.arc(p[0] * w, p[1] * h, r, 0, 7); c.fill(); };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  if (t > .8 && t < 3) { const p = mix(from, at, e); trail(mix(from, at, Math.max(0, e - .45)), p, 7, '#ffe9a8'); glow(p, 34); }
  if (t >= 3) {
    const v = Math.min(1, (t - 3) / 2.4), k = 1 - (1 - v) ** 3;
    [[-.55, .42], [-.18, .60], [.22, .55], [.58, .34]].forEach(([dx, dy], n) => { const b = [at[0] + dx * k, at[1] + dy * k], a = mix(at, b, Math.max(0, 1 - (.55 + (1 - v) * .45))); trail(a, b, 4, '#ffd27a'); glow(b, 17 + Math.sin(t * 9 + n) * 2); });
    if (t < 3.6) { c.globalAlpha = 1 - (t - 3) / .6; glow(at, 150); c.globalAlpha = 1; }
  }
  // the ground he stands on, nothing but its dark edge
  c.fillStyle = '#04040a'; c.fillRect(0, h * .9, w, h * .1);
}
export function opening(g) {
  if (g.headless && !new URLSearchParams(location.search).has('cenas')) return Promise.resolve();
  return new Promise(done => {
    const el = document.createElement('section'); el.id = 'star'; el.innerHTML = SEEN.map(([id, name]) => `<figure><canvas width="${W}" height="${H}"></canvas><img src="fighters/${id}/face.webp" alt=""><figcaption>${name}</figcaption></figure>`).join('') + '<p></p>'; document.querySelector('#ui').appendChild(el);
    const views = [...el.querySelectorAll('canvas')].map(c => c.getContext('2d')), words = el.querySelector('p'), t0 = performance.now(), rang = new Set(), was = g.telling; let raf = 0, over = false;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); el.remove(); g.telling = was; g.input.flush(); done(); };
    const tick = () => {
      const t = (performance.now() - t0) / 1000; views.forEach((c, i) => sky(c, t, i));
      for (const at of [.4, 3, 5.6]) if (t > at && !rang.has(at)) { rang.add(at); g.audio.bell(); if (at === 3) g.audio.noise(1.2, .2, 2400, 300, { Q: 1 }); }
      const line = t > 5.4 ? 'O Sino de Sete Além badala só para jovens de certa idade.' : t > 3.2 ? 'Uma estrela cadente se parte em quatro.' : ''; if (words.textContent !== line) words.textContent = line;
      if (t > 9.2) return end(); raf = requestAnimationFrame(tick);
    };
    el.addEventListener('click', () => { if (performance.now() - t0 > 3500) end(); });
    g.telling = { act: a => { if (a === 'back' || a === 'pause' || a === 'confirm' && performance.now() - t0 > 3500) { g.audio.ui(2); end(); } } };
    g.input.flush(); tick();
  });
}
