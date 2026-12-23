// 案情進度：證物、物品、工具、證詞、筆記、星票與支線。所有變更都寫入 G.state.S 並發出事件。
import { G } from '../core/g.js';
import { EVIDENCE, ITEMS, TOOLS, CLAIMS, FULL_BREAK, STARS, QUESTS, PEOPLE, MUSINGS, PROOF, fmt } from './data.js';

export function makeStory() {
  const S = () => G.state.S;
  const api = {
    EVIDENCE, ITEMS, TOOLS, CLAIMS, STARS, QUESTS, PEOPLE,
    /* —— 證物 —— */
    has: id => !!S().ev[id],
    count: () => Object.keys(S().ev).length,
    /** 取得證物。重複取得不會有任何效果 */
    addEvidence(id, { where, how, data, silent } = {}) {
      const d = EVIDENCE[id]; if (!d) { console.error('未知證物', id); return false; }
      if (S().ev[id]) { if (data) Object.assign(S().ev[id], { data }); return false; }
      S().ev[id] = { t: S().time, where: where || d.src, how, data }; G.state.touch();
      if (!silent) { G.audio?.sfx?.('evidence'); G.ui.evidence?.(id); }
      G.bus.emit('evidence', { id }); G.bus.emit('evidence:' + id); return true;
    },
    /* —— 物品 —— */
    hasItem: id => (S().items[id]?.n || 0) > 0,
    itemName: id => ITEMS[id]?.name || id,
    giveItem(id, n = 1, { silent } = {}) { const d = ITEMS[id]; if (!d) { console.error('未知物品', id); return; } const s = S().items[id]; if (s && !d.stack && s.n > 0) return; S().items[id] = { t: S().time, n: (s?.n || 0) + n }; G.state.touch(); if (!silent) G.ui.toast(`取得　${d.name}`, 'item'); G.bus.emit('item', { id, n }); },
    takeItem(id, n = 1) { const s = S().items[id]; if (!s) return false; s.n = Math.max(0, s.n - n); if (!s.n) delete S().items[id]; G.state.touch(); G.bus.emit('itemused', { id }); return true; },
    /* —— 工具 —— */
    hasTool: id => !!S().tools[id],
    giveTool(id, { silent } = {}) { if (S().tools[id]) return false; S().tools[id] = 1; G.state.touch(); if (!silent) { G.audio?.sfx?.('pickup'); G.ui.toast(`取得工具　${TOOLS[id].name}　按 ${TOOLS[id].slot} 取用`, 'tool'); G.ui.tip?.('tool-' + id, `${TOOLS[id].name}：${TOOLS[id].desc}`); } G.bus.emit('tool', { id }); return true; },
    /* —— 筆記 —— kind：'fact' 事實｜'claim' 證詞｜'thought' 想法｜'event' 事件 */
    note(text, { src = '', id, kind = 'fact' } = {}) { const n = S().notes; if (id ? n.some(x => x.id === id) : n.some(x => x.text === text)) return false; n.push({ t: S().time, text, src, id, kind }); G.state.touch(); G.bus.emit('note', { text, kind }); return true; },
    /* —— 證詞 —— */
    claim(id) { const c = CLAIMS[id]; if (!c || S().claims[id]) return false; S().claims[id] = { t: S().time, npc: c.who, state: 'heard' }; api.note(`${PEOPLE[c.who].name}：「${c.text}」`, { src: '證詞', id: 'claim-' + id, kind: 'claim' }); G.bus.emit('claim', { id }); return true; },
    heard: id => !!S().claims[id],
    broken: id => S().claims[id]?.state === 'broken',
    /** 這些證物能否推翻該證詞 */
    refutes(id, evs) { const c = CLAIMS[id]; if (!c || c.truth) return false; const a = [].concat(evs); return !!c.by?.some(x => a.includes(x)) || !!c.both?.some(p => p.every(x => a.includes(x))); },
    breakClaim(id, by) {
      const c = CLAIMS[id]; if (!c || c.truth) return false; const s = S().claims[id] ||= { t: S().time, npc: c.who }; if (s.state === 'broken') return false;
      s.state = 'broken'; s.by = [].concat(by || []); s.bt = S().time; if (c.flag) G.state.flag(c.flag, true); G.state.touch(); G.bus.emit('claimbroken', { id, by });
      if (c.gives) api.addEvidence(c.gives, { how: '質問' });
      for (const [who, f] of Object.entries(FULL_BREAK)) if (f.flags.every(x => G.state.flag(x)) && !G.state.flag(f.flag)) { G.state.flag(f.flag, true); G.bus.emit('fullbreak', { who }); if (f.gives) api.addEvidence(f.gives, { how: '質問' }); }
      return true;
    },
    /* —— 星票與支線 —— */
    addStar(id) { if (S().stars[id]) return false; S().stars[id] = S().time; G.state.touch(); G.audio?.sfx?.('star'); G.ui.star?.(id); G.bus.emit('star', { id }); return true; },
    starCount: () => Object.keys(S().stars).length,
    quest(id, stage) { const q = S().quests[id]; if (stage === undefined) return q?.stage ?? -1; if (q && q.stage >= stage) return q.stage; S().quests[id] = { stage, t: S().time, done: stage >= QUESTS[id].stages.length - 1 }; G.state.touch(); api.note(QUESTS[id].stages[stage], { src: QUESTS[id].name, id: `quest-${id}-${stage}`, kind: 'event' }); G.bus.emit('quest', { id, stage }); return stage; },
    /** 兩件證物相連時，若彼此呼應，記下一句想法（不說對錯） */
    muse(a, b) { const m = MUSINGS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); return m ? m[2] : null; },
    /** 指控可用的證據鏈完整度 0–1 */
    proof() { const r = {}; for (const [k, p] of Object.entries(PROOF)) r[k] = p.ids.filter(api.has); return r; },
    now: () => fmt(S().time),
    /** 玩家主動求助時的提示：由大方向到具體地點 */
    hint() { for (const [need, a, b] of HINTS) if (need(api)) return [a, b]; return ['線索應該夠了。把手上的東西攤在推理板上，從頭想一遍。', '在推理板選「提出指控」，或打電話給周巡官。']; },
  };
  return api;
}
const f = id => G.state.flag(id);
const HINTS = [
  [s => !s.has('ticket'), '信上說，要從碎票開始。', '售票大廳左側的售票亭，打票機旁。'],
  [s => !s.has('tape') && !f('luBroke'), '晚安是誰的聲音？又是從哪裡傳出來的？', '主舞台左側，側台的雙盤錄音機。'],
  [s => !f('luBroke'), '有人堅持那聲晚安是現場說的。', '找放映員陸川談談，把錄音擺在他面前。'],
  [s => !s.has('mirror') && !s.has('shen'), '她離開之前，在哪裡待得最久？', '後台的女主角化妝間。鏡子要起霧才肯說話。'],
  [s => !s.has('film') && !s.has('shen'), '有一排相機，整晚都在替戲院拍花絮。', '二樓放映間的剪接桌。'],
  [s => !s.has('shen'), '新的戲院沒有北塔，舊的有。去舊館的路不只一條。', '化妝間的衣櫃後面、地下道具庫西側的矮洞，或戲院屋頂的鐵橋。'],
  [s => !s.has('black'), '月白帶走了什麼？', '北塔桌上的舊皮箱。'],
  [s => !s.has('print') && !f('gaoBroke'), '片盒會記得每一個碰過它的人。', '放映間的第七卷片盒，用指紋採集組。採下的指印要拿到事務所或分局比對。'],
  [s => !f('gaoBroke'), '高啟明說他沒碰過片盒。', '帶著指紋或白封殘片去問他。他多半在二樓經理室。'],
  [s => !s.has('receipt') && !s.has('white'), '寄東西的人，總會留下一張單子。', '放映間工作桌邊緣的收據壓板。'],
  [s => !s.has('zhaophoto'), '有個記者到處說他拍到了女主角逃走。', '《霧港晚報》的趙子衡。他在大廳、旅社和藍月之間打轉。'],
  [s => !s.has('angleroof') && !s.has('negative'), '照片是從哪裡拍的？自己站上去看看。', '海燕旅社 203 的窗口，然後再上屋頂。用相機比對。'],
  [s => !s.has('clock3') && s.has('cctv'), '監視錄影的時間，可信嗎？', '看看大廳那座鐘的背面。'],
  [s => !s.has('cctv'), '大廳的樓梯，整晚都有人看著。', '二樓的監視器控制室。'],
  [s => !s.has('contract') && !s.has('order'), '他為什麼非要那兩個字不可？', '經理室的字紙簍，或高公館書房的保險箱。'],
  [s => !s.has('white') && f('reelGone'), '他要帶走的東西，已經裝好了。', '碼頭。等船的人，手邊都有一只行李箱。'],
  [s => !s.has('white'), '原版沒有離開霧港。', '放映間的寄物櫃。如果櫃子空了，就去看看他的車。'],
  [s => !s.has('credits'), '讓那捲片子自己說話。', '北塔的舊放映機還能轉。'],
];
