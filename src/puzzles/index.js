// 謎題機關總表。兩個檔案各自提供一組建造方法，合併掛在 G.puzzles。
import { G } from '../core/g.js';
const load = (p, name) => p.then(m => m[name], e => { console.error('謎題模組載入失敗', name, e); return () => ({}); });
const [mechanical, documents] = await Promise.all([load(import('./mechanical.js'), 'mechanical'), load(import('./documents.js'), 'documents')]);
export function makePuzzles() {
  const api = {
    /** 謎題狀態（存檔） */
    state: id => (G.state.S.puzzles[id] ||= {}),
    /** 記錄完成並廣播；重複呼叫無效 */
    solved(id) { const s = api.state(id); if (s.done) return false; s.done = true; s.t = G.state.S.time; G.state.touch(); G.audio?.sfx?.('clue'); G.bus.emit('solve', { id }); return true; },
    isSolved: id => !!G.state.S.puzzles[id]?.done,
  };
  return Object.assign(api, mechanical(api), documents(api));
}
