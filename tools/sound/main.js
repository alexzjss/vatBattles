import { Audio } from '../../src/core/audio.js';
import { SCORES, PACKS } from '../../src/audio/banks.js';
import male from './male.mp3?inline'; import female from './female.mp3?inline';
const REC = import.meta.glob('./rec/*.mp3', { eager: true, query: '?inline', import: 'default' }), rec = k => REC[`./rec/${k}.mp3`];

const a = new Audio(), $ = s => document.querySelector(s); let score = null, level = -1, on = null;
const start = () => { a.start(); };
const mark = b => { on?.classList.remove('play'); on = b; b?.classList.add('play'); };
// same lookahead scheduler as the game, with the chosen score
setInterval(() => {
  const c = a.c; if (!c || level < 0 || c.state !== 'running') return; if (a.next < c.currentTime - .3) a.next = c.currentTime + .05;
  if (!score) { a.level = level; a.tick(); return; } const s = 15 / score.bpm(level);
  while (a.next < c.currentTime + .2) { score.seq(a, a.step++, a.next - c.currentTime, level, s); a.next += s; }
}, 40);
function play(sc, l, b) {
  start(); a.mus.disconnect(); a.mus = a.c.createGain(); a.mus.gain.value = a.vol.music; a.mus.connect(a.out);
  track.pause(); score = sc; level = l; a.step = 0; a.next = a.c.currentTime + .08; mark(b);
}
const track = new window.Audio(); track.loop = true;
const stop = () => { level = -1; track.pause(); mark(); if (a.c) a.mus.disconnect(); };
$('#stop').onclick = stop;
function playRec(k, b) { stop(); track.src = rec(k); track.volume = .55; track.play(); mark(b); }

const chosen = {};
const label = () => `Trilha: ${chosen.music || '?'} · Efeitos: ${chosen.sfx || '?'} · Vozes: ${chosen.voice || '?'}`;
function card(group, key, title, desc, buttons) {
  const d = document.createElement('div'); d.className = 'c';
  d.innerHTML = `<label><input type="radio" name="${group}">${key}) ${title}</label><small>${desc}</small><div class="b"></div>`;
  for (const [text, fn] of buttons) { const b = document.createElement('button'); b.textContent = text; b.onclick = () => fn(b); d.querySelector('.b').append(b); }
  d.querySelector('input').onchange = () => { chosen[group] = `${key} (${title})`; for (const e of $('#' + group).children) e.classList.toggle('on', e === d); $('#pick').textContent = label(); };
  $('#' + group).append(d);
}

const music = (key, sc, title, desc) => card('music', key, title, desc, [['Menu', 0], ['Luta', 1], ['Fase 2', 2], ['Fase final', 3], ['Vitória', 4]].map(([t, l]) => [t, b => play(sc, l, b)]));
music('A', SCORES.rock, 'Shonen Rock', 'Guitarra distorcida, bumbo duplo e solo que sobe. Clima de abertura de anime de luta.');
music('B', SCORES.wafu, 'Wafu (samurai)', 'Taiko, shamisen, koto e shakuhachi em escala japonesa.');
music('C', SCORES.epic, 'Orquestra épica', 'Cordas em ostinato, coro, metais e tímpanos. Chefão de fim de temporada.');
card('music', 'D', 'Rock JRPG gravado', 'Faixa pronta (CC0), 45 s de amostra. Som mais cheio, mas não muda conforme a fase.', [['Ouvir', b => playRec('rec_rock', b)]]);
card('music', 'E', 'Orquestra gravada', 'Faixa orquestral pronta (CC0), 45 s de amostra. Também não muda por fase.', [['Ouvir', b => playRec('rec_orch', b)]]);
music('Atual', null, 'Manter a atual', 'Para comparar.');

const EV = [['Golpe leve', p => [p.swing, 0, p.hit, 0]], ['Golpe pesado', p => [p.swing, 1, p.hit, 1]], ['Parry', p => [p.parry, 0]], ['Parry final', p => [p.parry, 1]], ['Guarda', p => [p.guard]], ['Aviso dourado', p => [p.tell, 0]], ['Aviso vermelho', p => [p.tell, 1]], ['Esquiva', p => [p.dodge, 1]], ['Dano', p => [p.hurt]], ['Explosão', p => [p.boom, 1]], ['Aura', p => [p.aura]], ['Supremo', p => [p.ultimate]], ['Menu', p => [p.ui, 1]]];
const pack = (key, p, title, desc) => card('sfx', key, title, desc, EV.map(([t, f]) => [t, () => { start(); const [fn, v, then, w] = f(p); fn(a, v); if (then) setTimeout(() => then(a, w), v ? 190 : 110); }]));
pack('1', PACKS.shonen, 'Impacto Shonen', 'Vento pesado, estalo seco, grave que despenca e energia carregando.');
pack('2', PACKS.blade, 'Lâmina (chanbara)', 'Aço que canta, corte fino e tambor de madeira. Filme de samurai.');
pack('3', PACKS.arcade, 'Arcade de luta', 'Curto, crocante e brilhante, como anime fighter de fliperama.');
// recorded samples; the events with no sample keep the synthesised blade sound
const smp = (k, v = .9) => { const p = new window.Audio(rec(k)); p.volume = v; p.play(); };
const recorded = { ...PACKS.blade, swing: (a, h) => smp(h ? 'swingH' : 'swingL'), hit: (a, h) => { smp(h ? 'hitH' : 'hitL'); if (h) smp('slash', .6); }, parry: (a, f) => smp(f ? 'parryF' : 'parry'), guard: () => smp('guard'), dodge: () => smp('swingH', .7), aura: () => smp('magic'), ultimate: () => { smp('draw'); setTimeout(() => smp('magic'), 350); }, ui: () => smp('ui', .7) };
pack('4', recorded, 'Gravado (CC0)', 'Espadas, golpes e cortes gravados. Avisos, dano e explosão continuam sintetizados.');
const old = { swing: (a, h) => a.swing(h), hit: (a, h) => a.hit(h), parry: (a, f) => a.parry(f), guard: a => a.guard(), tell: (a, r) => a.tell(r), dodge: (a, p) => a.dodge(p), hurt: a => a.hurt(), boom: a => a.boom(1), aura: a => a.roar(), ultimate: a => a.break_(), ui: (a, k) => a.ui(k) };
pack('Atual', old, 'Manter os atuais', 'Para comparar.');

const clip = src => b => { const p = new window.Audio(src); mark(b); p.onended = () => mark(); p.play(); };
card('voice', 'Sim', 'Com vozes', 'Amostras geradas por IA (TTS). No jogo, cada lutador teria o seu timbre e gritaria nos golpes pesados e no supremo.', [['Voz grave', clip(male)], ['Voz aguda', clip(female)]]);
card('voice', 'Não', 'Sem vozes', 'Só efeitos e música.', []);
$('#pick').textContent = label();
$('#copy').onclick = e => navigator.clipboard?.writeText(label()).then(() => e.target.textContent = 'Copiado!', () => { });
