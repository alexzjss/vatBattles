// Gamepad-first input with buffering. Keyboard/mouse is a full fallback, and touch (ui/touch.js) covers phones and tablets.
import { TUNE } from '../combat/tuning.js';
import { clamp } from './math.js';
import { BINDS, MENU_KEY, MENU_PAD, LABELS, pads } from './binds.js';
/** in a fight, the skill button held turns these into slots 1 to 3 */
const SLOT = { light: 'slot0', heavy: 'slot1', parry: 'slot2' };
export { LABELS };
/** the secret code, and which keys and buttons speak it. B and A are letters on a keyboard, buttons 1 and 0 on a pad */
const CODE = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'], CODE_KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyB: 'b', KeyA: 'a' }, CODE_PAD = { 12: 'up', 13: 'down', 14: 'left', 15: 'right', 1: 'b', 0: 'a' };
export class Input {
  constructor(el) {
    this.t = 0; this.press = {}; this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.device = 'kb'; this.keys = new Set(); this.prev = []; this.navPrev = {}; this.listeners = []; this.pad = null; this.mdx = this.mdy = 0; this.blocked = false; this.virtual = null; this.mouse = new Set(); this.pd = []; this.vheld = new Set(); this.tdown = new Set(); this.stick = null; this.touchT = -1e9; if (matchMedia('(pointer: coarse)').matches) this.device = 'touch';
    // a finger anywhere switches to the touch layout; the mouse events the browser fakes after a tap are ignored
    const touched = e => { if (e.pointerType !== 'touch') return; this.touchT = performance.now(); this.setDevice('touch'); }; addEventListener('pointerdown', touched, true); addEventListener('pointerup', touched, true); document.addEventListener('visibilitychange', () => { if (document.hidden) this.onBlur?.(); }); addEventListener('mouseup', e => { if (e.button > 2) e.preventDefault(); this.mouse.delete(e.button); });
    // while a new button is being chosen (ui/binds.js) nothing else hears the press, nor the click it would become
    addEventListener('mousedown', e => { if (!this.capture || performance.now() - this.touchT < 800) return; e.preventDefault(); e.stopImmediatePropagation(); this.mute = true; this.capture('kb', 'Mouse' + e.button); }, true); /* the click that belongs to that press comes right after the button is let go, if at all */ addEventListener('mouseup', () => { if (this.mute) setTimeout(() => { this.mute = false; }); }, true); addEventListener('click', e => { if (this.mute) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    // the wheel is a button for each way it turns: one press for each notch (a trackpad sends a stream of them)
    addEventListener('wheel', e => { const now = performance.now(); if (!e.deltaY || now - (this.wheelT || 0) < 140 || !this.capture && this.inMenu) return; this.wheelT = now; const c = e.deltaY > 0 ? 'WheelDown' : 'WheelUp'; if (this.capture) return this.capture('kb', c); this.setDevice('kb'); const a = BINDS.kbOf[c]; if (a) this.fire(a); }, { passive: true });
    addEventListener('keydown', e => {
      if (e.target.closest?.('input')) return; const c = e.code; if (c === 'Escape' && performance.now() - this.lostT < 300) return;   /* the same press that freed the mouse */ if (this.capture) { e.preventDefault(); if (!e.repeat) this.capture('kb', c); return; }
      const a = BINDS.kbOf[c], m = MENU_KEY[c]; if (a || m) e.preventDefault(); if (e.repeat) return; this.keys.add(c); this.setDevice('kb'); if (this.secret(CODE_KEY[c])) return; if (this.inMenu) { if (m) m.forEach(k => this.fire(k)); else if (a) this.fire(a); } else if (c === 'Escape') this.fire('pause'); else if (a) this.fire(a);
    });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => { this.keys.clear(); this.mouse.clear(); this.onBlur?.(); });
    el.addEventListener('mousedown', e => { if (performance.now() - this.touchT < 800) return; this.setDevice('kb'); this.mouse.add(e.button); const a = BINDS.kbOf['Mouse' + e.button]; if (a) this.fire(a); this.grab(); }); addEventListener('contextmenu', e => e.preventDefault());
    // the mouse belongs to the fight and to nothing else. The browser takes it back on Esc without telling the page about the key: that is a pause
    this.el = el; document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (on && this.inMenu) return document.exitPointerLock?.(); const lost = this.locked && !on; this.locked = on; if (lost && !this.inMenu) { this.lostT = performance.now(); this.onUnlock?.(); } });
    addEventListener('mousemove', e => { if (document.pointerLockElement) { this.mdx += e.movementX; this.mdy += e.movementY; } });
    addEventListener('gamepadconnected', e => { this.setDevice(this.kind(e.gamepad)); this.onPad?.(true, e.gamepad.id); }); addEventListener('gamepaddisconnected', () => { this.setDevice('kb'); this.onPad?.(false); });
  }
  /** takes the mouse for the camera, if a fight wants it and no menu is open. The browser may refuse outside a click or a key */
  grab() { if (!this.wantLock || this.device !== 'kb' || document.pointerLockElement || this.inMenu) return; try { this.el.requestPointerLock?.()?.catch?.(() => { }); } catch { } }
  /** one step of the secret code, listened for only where codeAt says. True: the press is its B or A and must do nothing else */
  secret(k) {
    if (!this.codeAt?.()) { this.step = 0; return false; } const i = this.step || 0;
    this.step = k === CODE[i] ? i + 1 : k === 'up' ? (i === 2 ? 2 : 1) : 0; if (this.step === CODE.length) { this.step = 0; this.onCode?.(); } return i >= 8 && k === CODE[i];
  }
  kind(p) { return /054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id) ? 'ps' : 'xbox'; }
  setDevice(d) { if (d !== this.device) { this.device = d; this.onDevice?.(d); } }
  /** menus answer to fixed buttons (binds.js), so a strange layout can never lock anybody out. Set by the game */
  get inMenu() { return !!this.menu?.(); }
  /** equipped set: skills on the held button, and a gun on the button it shares with another action */
  bind(kit, gun) { this.kit = !!kit; this.gun = !!gun; } padAct(i) { const L = pads(i); return L.length > 1 ? L.find(a => (a === 'aim') === !!this.gun) : L[0]; }
  fire(a) { if (this.kit) { if (SLOT[a] && this.held('skill')) a = SLOT[a]; } this.press[a] = this.t; for (const f of this.listeners) f(a); }
  buffered(a, w = TUNE.input.buffer) { return this.press[a] !== undefined && this.t - this.press[a] <= w; }
  /** is any button for this action down right now */
  held(a) { if (this.vheld.has(a) || this.tdown.has(a)) return true; for (const k of this.keys) if (BINDS.kbOf[k] === a) return true; for (const b of this.mouse) if (BINDS.kbOf['Mouse' + b] === a) return true; if (this.pad) for (let i = 0; i < this.prev.length; i++) if (this.prev[i] && this.padAct(i) === a) return true; return false; }
  consume(a) { delete this.press[a]; } flush() { this.press = {}; }
  update(dt) {
    this.t += dt; if (document.pointerLockElement && this.inMenu) document.exitPointerLock?.(); /* a menu always has its cursor */ const k = a => { for (const c of this.keys) if (BINDS.kbOf[c] === a) return 1; for (const b of this.mouse) if (BINDS.kbOf['Mouse' + b] === a) return 1; return 0; }; let x = k('goR') - k('goL'), y = k('goU') - k('goD'); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } let lx = this.mdx * .0045 / Math.max(dt, .004) * .12, ly = this.mdy * .0045 / Math.max(dt, .004) * .12; this.mdx = this.mdy = 0;
    let gp = null; try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected && p.buttons.length >= 10) { gp = p; break; } } catch { } this.pad = gp;
    if (gp) {
      const dz = (a, b) => { const m = Math.hypot(a, b), { stickDeadzone: i, stickOuter: o } = TUNE.input; if (m < i) return [0, 0]; const s = clamp((m - i) / (o - i)) / m; return [a * s, b * s]; }; // radial deadzone, rescaled
      const [ax, ay] = dz(gp.axes[0] || 0, gp.axes[1] || 0), [rx, ry] = dz(gp.axes[2] || 0, gp.axes[3] || 0); if (ax || ay || rx || ry) this.setDevice(this.kind(gp)); if (ax || ay) { x = ax; y = -ay; } if (rx || ry) { lx = rx * Math.abs(rx); ly = ry * Math.abs(ry); }
      gp.buttons.forEach((b, i) => { const on = b.pressed || b.value > TUNE.input.triggerThreshold; if (on && !this.prev[i]) { this.setDevice(this.kind(gp)); if (this.capture) this.capture('pad', i); else if (!this.secret(CODE_PAD[i])) { const a = this.padAct(i), m = MENU_PAD[i]; if (this.inMenu) { if (m) this.fire(m); else if (a) this.fire(a); } else if (a) this.fire(a); else if (i === 9) this.fire('pause'); } } this.prev[i] = on; });
      const n = { left: ax < -.6, right: ax > .6, up: ay < -.6, down: ay > .6 }; for (const q in n) { if (n[q] && !this.navPrev[q] && !this.capture) { this.secret(q); this.fire(q); } this.navPrev[q] = n[q]; }
    }
    if (this.stick && (this.stick.x || this.stick.y)) { x = this.stick.x; y = this.stick.y; } if (this.virtual) { x = this.virtual.x; y = this.virtual.y; } this.move.x = x; this.move.y = y; this.look.x = lx; this.look.y = ly;
  }
  rumble(strong, weak, ms) { if (this.noRumble) return; try { this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => { }); } catch { } }
}
