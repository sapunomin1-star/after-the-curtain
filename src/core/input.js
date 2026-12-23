// 鍵盤、滑鼠與指標鎖定。遊戲模式（locked）與介面模式（ui 堆疊開啟）分流。
import { G } from './g.js';

export const KEYS = {
  forward: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'], crouch: ['ControlLeft', 'ControlRight', 'KeyX'], jump: ['Space'],
  use: ['KeyE'], torch: ['KeyF'], rotate: ['KeyR'], camera: ['KeyC'], bag: ['Tab'], map: ['KeyM'], journal: ['KeyJ'], board: ['KeyQ'],
  holster: ['KeyG'], pause: ['Escape', 'KeyP'], recon: ['KeyK'],
  tool1: ['Digit1'], tool2: ['Digit2'], tool3: ['Digit3'], tool4: ['Digit4'], tool5: ['Digit5'], tool6: ['Digit6'], tool7: ['Digit7'], tool8: ['Digit8'],
};
const byCode = {};
for (const [action, codes] of Object.entries(KEYS)) for (const c of codes) byCode[c] = action;

export function makeInput(canvas) {
  const held = new Set();
  const api = {
    held, dx: 0, dy: 0, wheel: 0, buttons: [false, false, false],
    locked: false, wantLock: false, dragLook: false, enabled: true, lastLock: 0, lostAt: -1e4,
    is(action) { return api.active() && held.has(action); },
    active() { return api.enabled && (api.locked || api.dragLook) && !G.ui?.blocking(); },
    take() { const r = [api.dx, api.dy]; api.dx = api.dy = 0; return r; },
    takeWheel() { const w = api.wheel; api.wheel = 0; return w; },
    lock() {
      api.wantLock = true;
      if (document.pointerLockElement === canvas) { api.locked = true; return; }
      const go = opt => { try { const p = canvas.requestPointerLock?.(opt); p?.catch?.(() => { if (!api.wantLock) return; if (opt) go(); else api.fallback(); }); if (!canvas.requestPointerLock) api.fallback(); } catch { api.fallback(); } };
      go({ unadjustedMovement: false });
    },
    // 有些環境（內嵌框架、部分瀏覽器）不允許鎖定指標：改為按住滑鼠拖曳轉動視角。
    fallback() { if (api.lastLock) return; if (!api.dragLook) { api.dragLook = true; G.bus.emit('lockfallback'); } },
    unlock() { api.wantLock = false; if (document.pointerLockElement) document.exitPointerLock(); api.locked = false; held.clear(); api.buttons.fill(false); },
    reset() { held.clear(); api.buttons.fill(false); api.dx = api.dy = api.wheel = 0; },
    // 測試與觸控用：直接送出動作
    press(action) { G.bus.emit('press', action); G.bus.emit('press:' + action); },
    hold(action, on) { on ? held.add(action) : held.delete(action); },
  };
  document.addEventListener('pointerlockchange', () => {
    const on = document.pointerLockElement === canvas;
    if (on && !api.wantLock) { document.exitPointerLock(); return; }   // 請求鎖定後介面又開了：晚到的鎖定要放掉，否則介面收不到滑鼠
    if (on) { api.locked = true; api.dragLook = false; api.lastLock = performance.now(); G.bus.emit('locked'); }
    else { const was = api.locked; api.locked = false; held.clear(); api.buttons.fill(false); if (was && api.wantLock) { api.wantLock = false; api.lostAt = performance.now(); G.bus.emit('lostlock'); } }
  });
  document.addEventListener('pointerlockerror', () => api.fallback());
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;
  window.addEventListener('keydown', e => {
    const action = byCode[e.code];
    if (!action) return;
    if (typing(e)) { if (action === 'pause' && e.code === 'Escape') G.bus.emit('uikey', { action, e }); return; }
    if (e.metaKey || (e.altKey && e.code !== 'AltLeft')) return;
    if (e.code === 'Escape' && performance.now() - api.lostAt < 250) return;     // 有些瀏覽器解除鎖定後仍會送出這次 Esc，別讓剛打開的暫停選單又關上
    if (G.state?.playing || G.ui?.blocking()) {
      // 蹲下（Ctrl）時同時按 W/S/D 等會觸發瀏覽器快捷鍵，能攔的都攔下。選單裡的 Tab 留給瀏覽器移動焦點，介面自己處理時才攔（uikey）
      if (!(G.ui?.blocking() && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) || (e.code === 'Tab' && (e.repeat || !G.ui.top()))) e.preventDefault();
    }
    if (e.repeat) return;
    if (G.ui?.blocking()) { G.bus.emit('uikey', { action, e }); return; }
    if (!G.state?.playing) return;
    held.add(action);
    if (api.enabled) api.press(action);
  });
  window.addEventListener('keyup', e => { const a = byCode[e.code]; if (a) { held.delete(a); G.bus.emit('release:' + a); } });
  window.addEventListener('blur', () => { api.reset(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('mousemove', e => {
    if (!api.locked && !(api.dragLook && api.buttons[0])) return;
    // 部分瀏覽器鎖定瞬間會吐出極大的位移
    const mx = Math.abs(e.movementX) > 400 ? 0 : e.movementX, my = Math.abs(e.movementY) > 400 ? 0 : e.movementY;
    api.dx += mx; api.dy += my;
  });
  canvas.addEventListener('mousedown', e => {
    if (G.ui?.blocking() || !G.state?.playing) return;
    if (!api.locked && !api.dragLook) { api.lock(); return; }
    api.buttons[e.button] = true;
    if (api.enabled) { G.bus.emit('mouse', { button: e.button, down: true }); G.bus.emit('mouse:' + e.button, true); }
  });
  window.addEventListener('mouseup', e => { if (!api.buttons[e.button]) return; api.buttons[e.button] = false; G.bus.emit('mouse', { button: e.button, down: false }); G.bus.emit('mouse:' + e.button, false); });
  canvas.addEventListener('wheel', e => { e.preventDefault(); api.wheel += Math.sign(e.deltaY); if (api.active()) G.bus.emit('wheel', Math.sign(e.deltaY)); }, { passive: false });
  return api;
}
