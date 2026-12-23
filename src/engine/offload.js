// 把費時的貼圖計算分給背景執行緒。不支援或出錯時回傳 null，由呼叫者在主執行緒自己算。
const list = [], queue = [], wait = new Map(); let seq = 0, broken = typeof Worker === 'undefined', idle = 0;
const fallback = () => { broken = true; for (const j of [...queue, ...wait.values()]) j.done(null); queue.length = 0; wait.clear(); for (const w of list) w.terminate(); list.length = 0; };
function pump() {
  if (broken) return; const max = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
  while (queue.length) {
    let w = list.find(x => !x.busy); if (!w) { if (list.length >= max) return; try { w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); } catch { fallback(); return; } list.push(w); w.onerror = e => { console.warn('背景執行緒無法使用', e.message || ''); fallback(); }; w.onmessage = ({ data }) => { const j = wait.get(data.id); wait.delete(data.id); w.busy = false; if (data.error) console.warn('背景計算失敗', data.error); j?.done(data.out || null); pump(); }; }
    const j = queue.shift(); w.busy = true; wait.set(j.id, j); w.postMessage({ id: j.id, kind: j.kind, data: j.data });
  }
  clearTimeout(idle); idle = setTimeout(() => { if (!wait.size && !queue.length) { for (const w of list) w.terminate(); list.length = 0; } }, 8000);   // 載入完就收掉，釋放記憶體
}
/** 交辦一件工作（種類見 worker.js 的 JOBS）→ Promise<結果或 null> */
export const offload = (kind, data) => new Promise(done => { if (broken) { done(null); return; } queue.push({ id: ++seq, kind, data, done }); pump(); });
