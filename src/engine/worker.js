// 背景執行緒：材質與人物頭部貼圖的計算。由 offload.js 啟動，工作逐件送來、逐件送回。
// 背景執行緒沒有 import map，這裡用到的模組都要能以相對路徑載入（figure-*.js 直接指向 vendor）。
import { bakeRaw } from './recipes.js';

const canvas = () => new OffscreenCanvas(1, 1);
globalThis.document ??= { createElement: canvas };   // 作畫程式以 document.createElement('canvas') 取得畫布
let cast; const heads = () => cast ||= Promise.all(['head', 'cast', 'kit'].map(n => import(`../npc/figure-${n}.js`))).then(l => Object.assign({}, ...l));
const JOBS = {
  mat({ name, n }) { const { col, nor } = bakeRaw(name, n); return [{ col, nor }, [col.buffer, nor.buffer]]; },
  async kit({ id, coat, size }) { const { shape, pack, paintHead, CAST } = await heads(), s = shape(id, coat), [out, move] = pack(s); if (!coat) { const T = paintHead(s.H, CAST[id].S, size); out.tex = {}; for (const k of ['map', 'normal', 'rough']) move.push(out.tex[k] = T[k].transferToImageBitmap()); } return [out, move]; },
};
onmessage = async ({ data: { id, kind, data } }) => { try { const [out, move] = await JOBS[kind](data); postMessage({ id, out }, move); } catch (e) { postMessage({ id, error: String(e?.stack || e) }); } };
