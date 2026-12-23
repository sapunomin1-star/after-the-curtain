// 遊戲狀態與存讀檔。所有會被記住的東西都放在 G.state.S（純 JSON）。
import { G } from './g.js';

export const VERSION = 1;
const ROOT = 'SilverStar3D.v1';
const SLOT = n => `${ROOT}.${n}`;          // auto, 1, 2, 3
const PREF = `${ROOT}.prefs`;
const META = `${ROOT}.meta`;               // 跨輪次紀錄：看過的結局、相簿

export const START_TIME = 22 * 3600 + 14 * 60;   // 22:14，以「當日秒數」計；過午夜後持續累加（00:00 = 86400）
export const DAWN_TIME = 30 * 3600 + 30 * 60;    // 翌日 06:30，早班渡輪

export const defaultPrefs = () => ({
  sensitivity: 1, invertY: false, fov: 75, bob: 0.6, smoothing: 0.25,
  music: 0.55, effects: 0.8, mute: false,
  quality: 'auto', brightness: 1, crouchToggle: true, subtitles: true, large: false,
  timeScale: 4, hints: true, reduced: false,
});

export function freshState() {
  return {
    v: VERSION, started: true, created: Date.now(), saved: 0, playtime: 0,
    time: START_TIME,
    player: null,                 // {p:[x,y,z], yaw, pitch, crouch}
    flags: {},                    // 劇情旗標
    obj: {},                      // 物件狀態：門、抽屜、家具、燈…… id → 任意 JSON
    ev: {},                       // 證物：id → {t, how, where, seen, data}
    items: {},                    // 隨身物品：id → {t, n}
    tools: { torch: 1, camera: 1 },
    notes: [],                    // 自動筆記 {t, kind, text, src}
    memo: '',                     // 玩家手寫筆記
    claims: {},                   // 聽過的證詞：id → {t, npc, state:'heard'|'broken'}
    npc: {},                      // id → {trust, alert, stress, asked:{}, memory:[], ...}
    photos: [],                   // 玩家拍的照片 {id,t,url,p,yaw,pitch,fov,tags,zone}
    recordings: [],               // 錄音 {id,t,label,src}
    board: null,                  // 推理板（由 board 模組初始化）
    recon: null,                  // 現場重建
    puzzles: {},                  // 謎題內部狀態
    stars: {},                    // 星票
    quests: {},                   // 支線：id → {stage, done}
    events: {},                   // 動態事件：id → {fired, ...}
    visited: {},                  // 去過的區域
    stats: { photos: 0, wrong: 0, caught: 0, steps: 0 },
    ending: null,                 // {id, t, report}
  };
}

const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  has(k) { try { return !!localStorage.getItem(k); } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* 無痕模式 */ } },
};

export function valid(s) {
  return !!s && typeof s === 'object' && s.v === VERSION && Number.isFinite(s.time) &&
    ['flags', 'obj', 'ev', 'items', 'tools', 'npc', 'puzzles', 'stars', 'events'].every(k => s[k] && typeof s[k] === 'object') &&
    Array.isArray(s.photos) && Array.isArray(s.notes) && (!s.player || (Array.isArray(s.player.p) && s.player.p.length === 3 && s.player.p.every(Number.isFinite)));
}

export function makeState() {
  const api = {
    S: freshState(),
    prefs: Object.assign(defaultPrefs(), store.get(PREF) || {}),
    meta: Object.assign({ endings: [], stars: [], album: [] }, store.get(META) || {}),
    ok: true, dirty: false, playing: false, last: 0,

    savePrefs() { store.put(PREF, api.prefs); G.bus.emit('prefs', api.prefs); },
    saveMeta() { store.put(META, api.meta); },

    // —— 旗標與物件狀態 ——
    flag(id, v) { if (v === undefined) return api.S.flags[id]; if (api.S.flags[id] !== v) { api.S.flags[id] = v; api.touch(); G.bus.emit('flag', { id, v }); G.bus.emit('flag:' + id, v); } return v; },
    obj(id, v) { if (v === undefined) return api.S.obj[id]; api.S.obj[id] = v; api.touch(); return v; },
    touch() { api.dirty = true; },

    // —— 存檔 ——
    snapshot() {
      const S = api.S;
      if (G.player?.ready) S.player = G.player.serialize();
      G.bus.emit('beforesave', S);
      S.saved = Date.now();
      return S;
    },
    save(slot = 'auto') {
      if (!api.playing) return false;
      const S = api.snapshot();
      let ok = store.put(SLOT(slot), S);
      if (!ok && S.photos.length > 4) {           // 空間不足時，先丟掉最舊且未當作證物的照片影像
        for (const p of S.photos) if (!p.keep && p.url) { p.url = ''; ok = store.put(SLOT(slot), S); if (ok) break; }
      }
      api.ok = ok; api.dirty = false; api.last = performance.now();
      G.bus.emit('saved', { slot, ok });
      return ok;
    },
    peek(slot = 'auto') { const s = store.get(SLOT(slot)); return valid(s) ? s : null; },
    load(slot = 'auto') { const s = api.peek(slot); if (!s) return false; api.S = Object.assign(freshState(), s); return true; },
    adopt(data) { if (!valid(data)) return false; api.S = Object.assign(freshState(), structuredClone(data)); return true; },
    remove(slot) { store.del(SLOT(slot)); },
    reset() { api.S = freshState(); },
    exportText() { return JSON.stringify(api.snapshot()); },
    slots() { return ['auto', '1', '2', '3'].map(id => { const data = api.peek(id); return { id, data, bad: !data && store.has(SLOT(id)) }; }); },
  };
  return api;
}
