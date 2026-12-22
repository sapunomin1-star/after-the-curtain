// 遊戲時鐘：以倍速前進；開啟選單時暫停。提供排程與「等待」。
import { G } from './g.js';
import { DAWN_TIME } from './state.js';
import { fmt } from '../story/data.js';

export function makeClock() {
  const timers = []; let lastMin = -1;
  const api = {
    DAWN: DAWN_TIME, hold: 0,
    get time() { return G.state.S.time; }, set time(v) { G.state.S.time = v; },
    text: () => fmt(G.state.S.time), fmt,
    /** 0（深夜）→ 1（天亮） */
    dawn: () => Math.max(0, Math.min(1, (G.state.S.time - (DAWN_TIME - 5400)) / 5400)),
    pause() { api.hold++; let done = false; return () => { if (!done) { done = true; api.hold--; } }; },
    /** 於遊戲時刻觸發一次（不寫入存檔；需持久的事件請用 events 模組） */
    at(t, fn) { timers.push({ t, fn }); },
    /** 推進遊戲時間（等待、休息）。不會越過天亮 */
    skip(seconds) { const t0 = G.state.S.time; G.state.S.time = Math.min(t0 + seconds, DAWN_TIME); G.bus.emit('timeskip', { from: t0, to: G.state.S.time }); tick(); },
    update(dt) { if (!G.state.playing || api.hold || G.state.flag('ended')) return; G.state.S.playtime += dt; G.state.S.time += dt * G.state.prefs.timeScale; tick(); },
  };
  function tick() {
    const t = G.state.S.time; for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].t) { const x = timers.splice(i, 1)[0]; try { x.fn(); } catch (e) { console.error(e); } }
    const m = Math.floor(t / 60); if (m !== lastMin) { lastMin = m; G.bus.emit('minute', { t, m }); if (t >= DAWN_TIME) G.bus.emit('dawn'); }
  }
  return api;
}
