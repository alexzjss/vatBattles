// The screen of a lost battle, composed like Dishonored 2's: the fallen hero painted in profile on the left, black blades across a red dusk,
// the words tilted, the choices on strokes of ink. Laid out on a 1920×1080 sheet that is fitted whole into the window (--u in gameover.css).
// Only the composition is taken from there; every drawing is ours (the portraits are painted from the heroes' models: tools/ko.py).
import './gameover.css';
import shinkai from './art/ko_shinkai.webp'; import thomas from './art/ko_thomas.webp'; import mikhail from './art/ko_mikhail.webp';
const FACE = { shinkai, thomas, mikhail };
const poly = (p, fill, o = 1) => `<polygon points="${p}" fill="${fill}" opacity="${o}"/>`, line = (x1, y1, x2, y2, c = '#e8e2da', w = 2, o = .55) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const arc = (r, a0, a1, w, o = .8, c = '#0c0709') => { const P = a => `${(450 + Math.cos(a * Math.PI / 180) * r).toFixed(0)} ${(690 + Math.sin(a * Math.PI / 180) * r).toFixed(0)}`; return `<path d="M${P(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(a1)}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}"/>`; };
const svg = body => `<svg viewBox="0 0 1920 1080" aria-hidden="true">${body}</svg>`;
/** behind the portrait: the dial, the web and the dark bands */
const BACK = svg(arc(430, 60, 215, 26, .55) + arc(385, -20, 250, 6, .7) + arc(352, 70, 190, 44, .45) + arc(300, 0, 360, 3, .5) + arc(455, 95, 140, 60, .4) +
  [150, 290, 430, 600].map(r => `<circle cx="1150" cy="330" r="${r}" fill="none" stroke="#d8cfc8" stroke-width="1" opacity=".07"/>`).join('') + Array.from({ length: 14 }, (_, i) => line(1150, 330, 1150 + Math.cos(i * .45) * 640, 330 + Math.sin(i * .45) * 640, '#d8cfc8', 1, .07)).join('') +
  poly('60,250 850,45 880,75 900,95 90,300', '#10090c', .72) + poly('560,330 930,190 1010,300 700,540 540,450', '#4a0c12', .42) + poly('0,820 140,760 640,1080 420,1080', '#0d0709', .55));
/** in front of it: the blades that cross the picture, their glints and the broken glass */
const FRONT = svg(poly('-80,1010 700,650 1120,470 1900,95 1180,515 760,720 -80,1075', '#0b0608', .9) + poly('180,1080 330,720 560,420 370,760 300,1080', '#0b0608', .72) +
  poly('1150,335 1760,440 1500,432 1210,395', '#0b0608', .92) + poly('880,1080 1480,930 1920,790 1920,850 1400,1010 1150,1080', '#0b0608', .92) + poly('1650,900 1920,700 1920,745', '#0b0608', .8) +
  line(130, 782, 660, 440, '#efe9e2', 3, .8) + line(220, 705, 420, 578, '#efe9e2', 2, .6) + line(1230, 0, 1150, 195) + line(40, 62, 180, 104) + line(985, 120, 1200, 62) + line(1525, 693, 1745, 714) + line(1322, 944, 1500, 897) + line(868, 1060, 1010, 1100) + line(1570, 390, 1665, 355) +
  ['62,398 150,428 116,470', '127,40 168,75 130,67', '1505,52 1545,55 1503,106', '1620,318 1650,286 1662,368', '992,862 1028,835 1018,872', '1142,946 1206,950 1136,1036', '1738,806 1786,812 1762,838', '1590,606 1628,606 1610,628', '52,746 92,752 66,770'].map(p => poly(p, '#cfc9c4', .62)).join('') +
  `<path d="M868 570q40 22 92 6M1262 470h210M1490 476q34-20 52 2M1650 884q10-44 52-40" stroke="#e8e2da" stroke-width="2" fill="none" opacity=".7"/>`);
const $ = s => document.querySelector(s);
/** d: title, line and rows of the end screen. hero: who fell. where: the name of the opponent */
export function gameOver(win, d, hero, where) {
  const S = $('#end'); S.classList.toggle('over', !win); if (win) return;
  if (!$('#kface')) { S.insertAdjacentHTML('afterbegin', `<div class="kart">${BACK}</div><img id="kface" alt=""><div class="kart">${FRONT}</div><div id="khead"><b></b><span></span></div><p id="ktip"></p>`); }
  const row = n => d.rows.find(r => r[0] === n)?.[1]; $('#kface').src = FACE[hero] || shinkai;
  $('#khead b').textContent = where; $('#khead span').textContent = [row('Tempo') && `Tempo ${row('Tempo').replace(':', 'm ')}s`, row('Chegou até')].filter(Boolean).join(' · ');
  $('#et').textContent = 'FIM DE JOGO'; $('#es').textContent = d.title; $('#ktip').textContent = d.line || '';
}
