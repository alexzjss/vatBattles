// Gamepad-first input with buffering. Keyboard/mouse is a full fallback, and touch (ui/touch.js) covers phones and tablets.
import { TUNE } from '../combat/tuning.js';
import { clamp } from './math.js';
const PAD = { 0: 'dodge', 1: 'parry', 2: 'light', 3: 'heavy', 4: 'parry', 5: 'skill', 6: 'charge', 7: 'grab', 9: 'pause', 11: 'lock', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const KEY = { KeyJ: 'light', KeyK: 'heavy', KeyL: 'parry', KeyI: 'skill', KeyF: 'parry', KeyE: 'heavy', KeyQ: 'skill', KeyR: 'charge', KeyG: 'grab', KeyV: 'ult', KeyT: 'awaken', KeyC: 'assist0', KeyX: 'assist1', Digit1: 'slot0', Digit2: 'slot1', Digit3: 'slot2', KeyZ: 'aim', Space: 'dodge', ShiftLeft: 'dodge', Tab: 'lock', Escape: 'pause', KeyP: 'pause', Enter: 'confirm', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
/** the d-pad also answers in a fight */
const PAD2 = { 12: 'awaken', 13: 'ult', 14: 'assist0', 15: 'assist1' }, MOUSE = { 0: 'light', 1: 'heavy', 2: 'parry' };
/** for a hero with equipped skills, the special button held turns these into slots 1 to 3; without them the number keys call partners */
const SLOT = { light: 'slot0', heavy: 'slot1', parry: 'slot2' }, PLAIN = { slot0: 'assist0', slot1: 'assist1' };
export const LABELS = {
  xbox: { slots: 'RB + X Y B', aim: 'LB', light: 'X', heavy: 'Y', dodge: 'A', parry: 'B', skill: 'RB', lock: 'R3', pause: 'Menu', move: 'LS', look: 'RS', confirm: 'A', back: 'B', charge: 'LT', grab: 'RT', ult: '▼', awaken: '▲', assist0: '◀', assist1: '▶' },
  ps: { slots: 'R1 + □ △ ○', aim: 'L1', light: '□', heavy: '△', dodge: '✕', parry: '○', skill: 'R1', lock: 'R3', pause: 'Options', move: 'LS', look: 'RS', confirm: '✕', back: '○', charge: 'L2', grab: 'R2', ult: '▼', awaken: '▲', assist0: '◀', assist1: '▶' },
  kb: { slots: '1 2 3', aim: 'Z', light: 'LMB', heavy: 'E', dodge: 'Space', parry: 'RMB', skill: 'Q', lock: 'Tab', pause: 'Esc', move: 'WASD', look: 'Mouse', confirm: 'Enter', back: 'Esc', charge: 'R', grab: 'G', ult: 'V', awaken: 'T', assist0: 'C', assist1: 'X' },
  touch: { slots: 'Skills', aim: 'Aim', light: 'Light', heavy: 'Heavy', dodge: 'Dodge', parry: 'Parry', skill: 'Special', lock: 'Lock', pause: 'Pause', move: 'Stick', look: 'Drag', confirm: '', back: '', charge: 'Charge', grab: 'Grab', ult: 'Ultimate', awaken: 'Awaken', assist0: '1', assist1: '2' },
};
export class Input {
  constructor(el) {
    this.t = 0; this.press = {}; this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.device = 'kb'; this.keys = new Set(); this.prev = []; this.navPrev = {}; this.listeners = []; this.pad = null; this.mdx = this.mdy = 0; this.blocked = false; this.virtual = null; this.mouse = new Set(); this.pd = []; this.vheld = new Set(); this.tdown = new Set(); this.stick = null; this.touchT = -1e9; if (matchMedia('(pointer: coarse)').matches) this.device = 'touch';
    // a finger anywhere switches to the touch layout; the mouse events the browser fakes after a tap are ignored
    const touched = e => { if (e.pointerType !== 'touch') return; this.touchT = performance.now(); this.setDevice('touch'); }; addEventListener('pointerdown', touched, true); addEventListener('pointerup', touched, true); document.addEventListener('visibilitychange', () => { if (document.hidden) this.onBlur?.(); }); addEventListener('mouseup', e => this.mouse.delete(e.button));
    addEventListener('keydown', e => { if (e.target.closest?.('input')) return; const a = KEY[e.code]; if (a || e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return; this.keys.add(e.code); this.setDevice('kb'); if (a) this.fire(a); if (e.code === 'KeyA') this.fire('left', 1); if (e.code === 'KeyD') this.fire('right', 1); if (e.code === 'KeyW') this.fire('up', 1); if (e.code === 'KeyS') this.fire('down', 1); if (e.code === 'Space') this.fire('confirm'); if (e.code === 'Escape') this.fire('back'); });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => { this.keys.clear(); this.mouse.clear(); this.onBlur?.(); });
    el.addEventListener('mousedown', e => { if (performance.now() - this.touchT < 800) return; this.setDevice('kb'); this.mouse.add(e.button); this.fire(e.button === 2 ? 'parry' : e.button === 1 ? 'heavy' : 'light'); if (this.wantLock && !document.pointerLockElement) try { el.requestPointerLock?.()?.catch?.(() => { }); } catch { } }); addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (document.pointerLockElement) { this.mdx += e.movementX; this.mdy += e.movementY; } });
    addEventListener('gamepadconnected', e => { this.setDevice(this.kind(e.gamepad)); this.onPad?.(true, e.gamepad.id); }); addEventListener('gamepaddisconnected', () => { this.setDevice('kb'); this.onPad?.(false); });
  }
  kind(p) { return /054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id) ? 'ps' : 'xbox'; }
  setDevice(d) { if (d !== this.device) { this.device = d; this.onDevice?.(d); } }
  /** equipped set: skills on the held button, and a gun on the left shoulder button (button 4) */
  bind(kit, gun) { this.kit = !!kit; this.lb = gun ? 'aim' : 'parry'; } pad4(i) { return +i === 4 ? this.lb || 'parry' : PAD[i]; }
  fire(a) { if (this.kit) { if (SLOT[a] && this.held('skill')) a = SLOT[a]; } else a = PLAIN[a] || a; this.press[a] = this.t; for (const f of this.listeners) f(a); }
  buffered(a, w = TUNE.input.buffer) { return this.press[a] !== undefined && this.t - this.press[a] <= w; }
  /** is any button for this action down right now */
  held(a) { if (this.vheld.has(a) || this.tdown.has(a)) return true; for (const k of this.keys) if (KEY[k] === a) return true; for (const b of this.mouse) if (MOUSE[b] === a) return true; if (this.pad) for (const i in PAD) if (this.pad4(i) === a && this.prev[i]) return true; return false; }
  consume(a) { delete this.press[a]; } flush() { this.press = {}; }
  update(dt) {
    this.t += dt; const k = c => this.keys.has(c) ? 1 : 0; let x = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), y = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown'); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } let lx = this.mdx * .0045 / Math.max(dt, .004) * .12, ly = this.mdy * .0045 / Math.max(dt, .004) * .12; this.mdx = this.mdy = 0;
    let gp = null; try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected && p.buttons.length >= 10) { gp = p; break; } } catch { } this.pad = gp;
    if (gp) {
      const dz = (a, b) => { const m = Math.hypot(a, b), { stickDeadzone: i, stickOuter: o } = TUNE.input; if (m < i) return [0, 0]; const s = clamp((m - i) / (o - i)) / m; return [a * s, b * s]; }; // radial deadzone, rescaled
      const [ax, ay] = dz(gp.axes[0] || 0, gp.axes[1] || 0), [rx, ry] = dz(gp.axes[2] || 0, gp.axes[3] || 0); if (ax || ay || rx || ry) this.setDevice(this.kind(gp)); if (ax || ay) { x = ax; y = -ay; } if (rx || ry) { lx = rx * Math.abs(rx); ly = ry * Math.abs(ry); }
      gp.buttons.forEach((b, i) => { const on = b.pressed || b.value > TUNE.input.triggerThreshold; if (on && !this.prev[i]) { this.setDevice(this.kind(gp)); if (PAD[i]) this.fire(this.pad4(i)); if (PAD2[i]) this.fire(PAD2[i]); if (i === 0) this.fire('confirm'); if (i === 1) this.fire('back'); } this.prev[i] = on; });
      const n = { left: ax < -.6, right: ax > .6, up: ay < -.6, down: ay > .6 }; for (const q in n) { if (n[q] && !this.navPrev[q]) this.fire(q); this.navPrev[q] = n[q]; }
    }
    if (this.stick && (this.stick.x || this.stick.y)) { x = this.stick.x; y = this.stick.y; } if (this.virtual) { x = this.virtual.x; y = this.virtual.y; } this.move.x = x; this.move.y = y; this.look.x = lx; this.look.y = ly;
  }
  rumble(strong, weak, ms) { if (this.noRumble) return; try { this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => { }); } catch { } }
}
