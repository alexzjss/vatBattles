// The controls screen: every action with its buttons, for keyboard and mouse or for a controller. Bindings themselves live in core/binds.js.
import { BINDS, LABELS, PLACES, nameOf, rebind, unbind, restore, bindable } from '../core/binds.js';
import { glyph } from './glyph.js';
const $ = s => document.querySelector(s);
const NAME = { jump: 'Pular (mundo aberto), senão esquiva', sprint: 'Correr, segure (mundo aberto)', goU: 'Andar para frente', goD: 'Andar para trás', goL: 'Andar para a esquerda', goR: 'Andar para a direita', light: 'Golpe leve', heavy: 'Golpe pesado, segure para carregar', parry: 'Aparar', dodge: 'Esquiva, duas vezes avança', skill: 'Especial, segure para as skills', slot0: 'Skill 1', slot1: 'Skill 2', slot2: 'Skill 3', aim: 'Mirar rifle, corda ou picareta', grab: 'Agarrar', charge: 'Carregar aura, segure', ult: 'Supremo, aura cheia', awaken: 'Transformar', assist0: 'Primeiro parceiro, segure para trocar', assist1: 'Segundo parceiro, segure para trocar', lock: 'Travar mira', flask: 'Beber do frasco (mundo aberto)', map: 'Mapa (mundo aberto)', pause: 'Pausa' };
const TOUCH = [['move', 'Mover'], ['look', 'Câmera'], ['light', 'Golpe leve'], ['heavy', 'Golpe pesado, segure para carregar'], ['parry', 'Aparar'], ['dodge', 'Esquiva, duas vezes avança; no mundo aberto, segure para correr'], ['jump', 'Pular (mundo aberto)'], ['slots', 'Skills equipadas'], ['aim', 'Mirar rifle, corda ou picareta; pesado troca'], ['grab', 'Agarrar'], ['charge', 'Carregar aura, segure'], ['ult', 'Supremo, aura cheia'], ['awaken', 'Transformar'], ['assist0', 'Primeiro parceiro, segure para trocar'], ['assist1', 'Segundo parceiro, segure para trocar'], ['lock', 'Travar mira'], ['pause', 'Pausa']];
const short = a => NAME[a].split(',')[0], WAIT = 6;
/** how a key is called in a sentence; the names themselves are what the drawings go by (glyph.js) */
const shown = n => ({ Space: 'Espaço', LMB: 'Botão esquerdo', MMB: 'Botão do meio', RMB: 'Botão direito' })[n] || n;
export class Controls {
  constructor(front) { this.front = front; this.set = 'kb'; this.wait = null; }
  get g() { return this.front.g; }
  get touch() { return this.g.hud.dev === 'touch'; }
  /** button names follow the controller in hand; without one, Xbox */
  get dev() { return this.set === 'kb' ? 'kb' : this.g.input.pad && this.g.input.kind(this.g.input.pad) === 'ps' ? 'ps' : 'xbox'; }
  open() { this.stop(); this.set = ['xbox', 'ps'].includes(this.g.hud.dev) ? 'pad' : 'kb'; this.say(''); this.draw(this.touch ? null : `[data-tab=${this.set}]`); }
  device() { if (!this.wait) this.draw(); }
  say(t, warn) { const e = $('#cn'); e.textContent = t || (this.touch ? 'Os botões aparecem na tela durante a luta.' : 'Escolha um botão para trocar.'); e.classList.toggle('w', !!warn); }
  draw(to) {
    const f = this.front, d = f.f?.isConnected ? f.f.dataset : {}, key = to || (d.bind ? `[data-bind="${d.bind}"]` : d.tab ? `[data-tab=${d.tab}]` : d.reset ? '[data-reset]' : null), S = this.set, dev = this.dev, top = $('#cl').scrollTop;
    $('#ctabs').innerHTML = this.touch ? '' : [['kb', 'Teclado e mouse'], ['pad', 'Controle']].map(([k, n]) => `<button data-tab="${k}" class="${k === S ? 's' : ''}">${n}</button>`).join('') + '<button data-reset="1">Restaurar padrão</button>';
    $('#cl').classList.toggle('t', this.touch);
    $('#cl').innerHTML = this.touch ? TOUCH.map(([k, n]) => `<div><kbd>${LABELS.touch[k]}</kbd>${n}</div>`).join('')
      : (S === 'pad' ? `<div><span>Mover e câmera</span><em>Analógicos</em></div>` : '') + Object.keys(BINDS[S]).map(a => `<div class="${BINDS[S][a].every(v => v == null) ? 'no' : ''}"><span>${NAME[a]}</span>${Array.from({ length: PLACES[S] }, (_, i) => { const v = BINDS[S][a][i], w = this.wait && this.wait.a === a && this.wait.i === i; return `<button data-bind="${a}:${i}" class="${w ? 'w' : ''}" aria-label="${short(a)}, ${v == null ? 'vazio' : shown(nameOf(v, dev))}">${w ? 'Aperte' : v == null ? '+' : glyph(nameOf(v, dev), dev)}</button>`; }).join('')}</div>`).join('');
    $('#cl').scrollTop = top; f.focus(key ? $('#controls ' + key) : null, 1);
  }
  press(d) {
    if (d.tab) { this.set = d.tab; this.say(''); this.draw(); }
    else if (d.reset) { restore(this.set); this.changed(); this.say(this.set === 'kb' ? 'Teclado e mouse voltaram ao padrão.' : 'O controle voltou ao padrão.'); }
    else if (d.bind) { const [a, i] = d.bind.split(':'); this.listen(a, +i); }
  }
  /** what the menu's own buttons do here before anything else. true = handled */
  act(k) {
    if (k === 'tab' && !this.touch) { this.set = this.set === 'kb' ? 'pad' : 'kb'; this.g.audio.ui(0); this.say(''); this.draw(`[data-tab=${this.set}]`); return true; }
    if (k !== 'clear') return false; const b = this.front.f?.dataset.bind; if (!b) return true; const [a, i] = b.split(':'); if (BINDS[this.set][a][i] == null) return true;
    if (unbind(this.set, a, +i)) { this.g.audio.ui(2); this.changed(); this.say(''); } else this.say(`${short(a)} precisa de pelo menos um botão.`, 1); return true;
  }
  /** the next button pressed takes this place */
  listen(a, i) {
    const I = this.g.input; this.stop(); if (this.set === 'pad' && !I.pad) return this.say('Conecte um controle e aperte um botão nele primeiro.', 1); this.wait = { a, i }; this.draw();
    this.say(this.set === 'kb' ? `Aperte uma tecla ou botão do mouse para ${short(a)}. Esc cancela.` : `Aperte um botão do controle para ${short(a)}. Esc no teclado cancela.`);
    I.capture = (from, v) => {
      if (from === 'kb' && v === 'Escape') { this.end(); return this.say(''); } if (from !== this.set) return; if (!bindable(from, v)) return this.say('Essa tecla é do navegador ou dos menus. Aperte outra.', 1);
      const { from: was, empty } = rebind(this.set, a, i, v), n = shown(nameOf(v, this.dev)); this.end(); this.g.audio.ui(1);
      if (!was) this.say(`${short(a)} agora fica em ${n}.`); else if (empty) this.say(`${n} era de ${short(was)}, que agora ficou sem botão.`, 1); else { const now = BINDS[this.set][was].filter(q => q != null).map(q => shown(nameOf(q, this.dev))).join(' e '); this.say(`${n} era de ${short(was)}, que agora fica em ${now}.`, 1); }
    };
    this.timer = setTimeout(() => { this.end(); this.say(''); }, WAIT * 1000);
  }
  stop() { clearTimeout(this.timer); this.g && (this.g.input.capture = null); this.wait = null; }
  end() { this.stop(); this.changed(); }
  /** every hint on screen says the new name */
  changed() { this.g.hud.device(this.g.hud.dev); this.draw(); }
}
