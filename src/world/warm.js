// 預熱：貼圖第一次被看見時才作畫、上傳，走進新區域的那一幀會因此停頓。
// 每一幀撥出幾毫秒，先把目前區域與鄰區還沒上傳的貼圖準備好。
import { G } from '../core/g.js';
const SLOTS = ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap', 'bumpMap'], BUDGET = 3;
export function makeWarm(r) {
  let from = null, queue = [], names = [], age = 0; const seen = new WeakMap(), ready = t => seen.get(t) === t.version;
  /** 一區裡還沒上傳的貼圖 */
  function collect(id) { const z = G.world.zone(id); if (!z) return; const add = new Set(); z.group.traverse(o => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const s of SLOTS) { const t = m?.[s]; if (t && t.version > 0 && !t.isRenderTargetTexture && !t.isVideoTexture && !ready(t)) add.add(t); } }); queue.push(...add); }
  return {
    get left() { return queue.length + names.length; },
    update(dt) {
      const z = G.world.current; if (!z) return; age += dt; if (z !== from || age > 20) { const again = z === from; from = z; age = 0; if (!again || !queue.length) { queue = []; names = [...new Set([z.id, ...(z.sees || [])])]; } }
      if (!queue.length) { if (!names.length) return; collect(names.shift()); return; }
      const end = performance.now() + BUDGET; do { const t = queue.shift(); if (ready(t)) continue; try { r.initTexture(t); } catch (e) { console.warn('預熱貼圖失敗', e); } seen.set(t, t.version); } while (queue.length && performance.now() < end);
    },
  };
}
