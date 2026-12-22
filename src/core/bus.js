// 極簡事件匯流排。on() 回傳取消函式。
export function makeBus() {
  const map = new Map();
  return {
    on(type, fn) { if (!map.has(type)) map.set(type, new Set()); map.get(type).add(fn); return () => map.get(type).delete(fn); },
    once(type, fn) { const off = this.on(type, d => { off(); fn(d); }); return off; },
    emit(type, data) {
      for (const key of [type, '*']) for (const fn of [...(map.get(key) || [])]) {
        try { fn(data, type); } catch (e) { console.error('[bus]', type, e); }
      }
    },
  };
}
