// 手提錄音機：聽得見的都會讓音量指針擺動；按下紅鍵就錄。內容存 S.recordings，可在這裡或筆記的「錄音」頁重播。
import * as THREE from 'three';
import { G, clamp, damp } from '../../core/g.js';
import { PEOPLE } from '../../story/data.js';

const NAMES = { rain: '雨聲', rainroof: '屋頂的雨聲', rainwindow: '打在窗上的雨', wind: '風聲', hum: '電流的嗡鳴', clock: '鐘擺聲', boiler: '鍋爐低鳴', fire: '爐火', ventilation: '通風管的聲音', boat: '船機聲', radio: '收音機', jazz: '爵士樂', sea: '海浪', crowd: '人聲', projector: '放映機的運轉聲', neon: '霓虹燈的電流聲', fan: '電扇', fridge: '冷凍機', engine: '引擎聲', water: '水聲', drip: '滴水聲', buzz: '蜂鳴' };
const HITS = { horn: '汽笛', ring: '電話鈴', bell: '鈴聲', bigbell: '鐘聲', thunder: '雷聲', whistle: '哨音', busy: '忙線音', ringback: '撥通的回鈴', dial: '撥號聲', dialback: '撥號盤轉回', glass: '玻璃碎裂', knock: '敲門聲', meow: '貓叫', gull: '海鷗', typewriter: '打字機', telex: '電傳打字機', projector: '放映機的運轉聲', doorshut: '關門聲', metalshut: '鐵門關上', footupstairs: '樓上的腳步聲', carstart: '汽車發動', cardoor: '車門', coin: '硬幣落地', static: '雜訊' };
const AMB = new Set(['~rain', '~roof', '~win', '~wind', '~sea', '~room', '~tape']), LIMIT = 120, KEEP = 24;

export function makeRecorder(T) {
  let rec = null, level = 0, bump = 0, tock = 0, spin = 0, speed = 0, play = null, uid = 0; const recent = [], v = new THREE.Vector3(), S = () => G.state.S;
  const vec = p => p?.isVector3 ? p : Array.isArray(p) ? v.set(...p) : null, near = (p, r) => { const q = vec(p); return !q ? 1 : clamp(1 - q.distanceTo(G.player.ray.origin) / r, 0, 1); };
  /* 聲音模組不必知道錄音機的存在：這裡旁聽它發出的聲音 */
  function tap() {
    const A = G.audio; if (!A || A.tapped) return; A.tapped = true; const loop = A.loop, sfx = A.sfx, mur = A.murmur, tape = A.tape;
    A.loop = o => { const L = loop.call(A, o); if (L && typeof L === 'object') { L.name = o.name; L.label = o.label; } return L; };
    A.sfx = (name, o) => { const k = near(o?.at, o?.range || 14) * (o?.vol ?? 1); if (G.state.playing && k > .02 && !T.mute) { bump = Math.max(bump, Math.min(1, k * .9)); if (rec && HITS[name] && k > .05) sound(name, 'hit', k); } return sfx.call(A, name, o); };
    A.murmur = (who, secs, o) => { if (G.state.playing) bump = Math.max(bump, near(o?.at, 12) * .8); return mur.call(A, who, secs, o); };
    A.tape = (kind, o) => { const k = near(o?.at, 9); if (rec && !play && k > .15) { rec.kind = kind; rec.label ||= kind === 'goodnight' ? '錄音帶裡的晚安' : kind === 'pulses' ? '一串撥號聲' : ''; } bump = Math.max(bump, k * .9); return tape.call(A, kind, o); };
  }
  function sound(name, type, k) { const s = rec.sounds.find(x => x.name === name && x.type === type); if (s) { s.k = Math.max(s.k, +k.toFixed(2)); if (type === 'loop') s.d = +(rec.t - s.at).toFixed(1); return; } if (rec.sounds.length < 14) rec.sounds.push({ name, type, at: +rec.t.toFixed(1), d: 1, k: +k.toFixed(2) }); }
  const who = id => PEOPLE[id]?.name || id || '';
  function title(r) { if (r.label) return r.label; const p = [...new Set(r.lines.map(l => who(l.who)).filter(Boolean))]; if (p.length === 1) return `${p[0]}說的話`; if (p.length > 1) return `${p.slice(0, 2).join('與')}的談話`; const s = [...r.sounds].sort((a, b) => (b.k * (b.type === 'hit' ? 1.6 : 1)) - (a.k * (a.type === 'hit' ? 1.6 : 1)))[0]; return s ? (s.label || NAMES[s.name] || HITS[s.name] || '環境聲') : '只有底噪的一段帶子'; }
  function push(x) { const R = S().recordings, i = R.findIndex(r => r.id === x.id); if (i >= 0) R.splice(i, 1, x); else R.push(x); while (R.length > KEEP) R.splice(Math.max(0, R.findIndex(r => !r.keep)), 1); G.state.touch(); G.bus.emit('recording', { id: x.id, recording: x }); return x; }
  const api = {
    tap, get active() { return !!rec; }, get playing() { return !!play; }, get secs() { return rec?.t || 0; }, get level() { return level; }, get spin() { return spin; },
    /** 有人說了一句話（字幕、NPC、電話）。at 省略視為就在身邊 */
    heard({ who: id, text, at, secs }) { if (!text) return; const k = near(at, 11); if (k <= .03) return; const l = { who: id || '', text: String(text).replace(/<[^>]+>/g, '') }; const dup = recent.find(r => r.text === l.text && S().time - r.t < 20); if (dup) return; recent.push({ ...l, t: S().time }); if (recent.length > 30) recent.shift(); if (rec) rec.lines.push({ ...l, at: +rec.t.toFixed(1), d: secs || 1 + l.text.length * .16 }); },
    start() { if (rec) return false; api.halt(); rec = { t: 0, lines: [], sounds: [], at: S().time, zone: G.world.current?.id }; G.audio?.sfx?.('lever', { vol: .35, rate: 1.5 }); return true; },
    stop() { const r = rec; if (!r) return null; rec = null; G.audio?.sfx?.('switch', { vol: .7 }); if (r.t < .8) return null; const x = push({ id: 'r' + Math.round(r.at) + '-' + ++uid, t: Math.round(r.at), label: title(r), src: r.lines[0]?.who || r.sounds[0]?.name || r.zone || '', secs: Math.max(1, Math.round(r.t)), lines: r.lines, sounds: r.sounds, zone: r.zone, ...(r.kind ? { kind: r.kind } : {}) }); G.ui.toast(`錄下　${x.label}`, 'item'); return x; },
    /** 直接存入一段錄音（對話、電話、劇情）。沒有錄音機時回傳 null */
    record({ id, label, src, secs, lines, kind, sounds, keep, consent, silent }) {
      if (!G.story.hasTool('recorder')) return null; const old = S().recordings.find(r => r.id === id); if (old && !lines) return old;
      if (!lines && src && /^talk-/.test(id || '')) { const log = G.dialogue?.status?.(src)?.log || S().npc[src]?.talk?.log || []; lines = log.slice(-14).filter(([n]) => n).map(([n, text]) => ({ who: Object.keys(PEOPLE).find(k => PEOPLE[k].name === n) || (n === '妳' ? '' : n), text: String(text).replace(/<[^>]+>/g, '') })); }
      const x = push({ id: id || 'r' + Math.round(S().time) + '-' + ++uid, t: Math.round(S().time), label: label || '一段錄音', src: src || '', secs: Math.round(secs || Math.max(4, (lines || []).reduce((s, l) => s + 1 + l.text.length * .16, 0))), lines: lines || [], sounds: sounds || [], zone: G.world.current?.id, ...(kind ? { kind } : {}), ...(keep ? { keep: true } : {}), ...(consent !== undefined ? { consent } : {}) }); if (!silent) G.ui.toast(`錄下　${x.label}`, 'item'); return x;
    },
    /** 重播。onLine(台詞) 逐句回報；回傳 { secs, stop() } */
    play(x, { onLine, onEnd, at } = {}) {
      if (typeof x !== 'object') x = S().recordings.find(r => r.id === x); if (!x) return null; api.halt(); const A = G.audio, timers = [], loops = [], after = (t, f) => timers.push(setTimeout(f, Math.max(0, t) * 1000)); let end = Math.min(60, x.secs || 6), over = false; T.mute = true;
      const fin = () => { if (over) return; over = true; T.mute = false; timers.forEach(clearTimeout); for (const l of loops) l?.stop?.(); if (play === h) play = null; A?.duck?.(false); onEnd?.(); }; const h = { secs: end, stop: fin, x }; play = h; A?.duck?.(true);
      const hiss = A?.loop?.({ id: '~tape', name: 'ventilation', vol: .10, at }); hiss?.rate?.(2.6); if (hiss) loops.push(hiss); A?.sfx?.('static', { vol: .25, at });
      if (x.kind) { const s = A?.tape?.(x.kind, { at, vol: .9 }); if (s) end = Math.max(2, Math.min(end, s + 1)); }
      let t = .6; for (const l of x.lines || []) { const d = l.d || 1 + l.text.length * .16, s = Math.max(t, Math.min(l.at ?? 0, end - d)); t = s + d; after(s, () => { bump = .85; A?.murmur?.(l.who, d, { at, vol: .5, phone: true }); onLine?.(l, d); }); } if ((x.lines || []).length) end = Math.max(end, t + .4);
      for (const s of x.sounds || []) if (s.type === 'loop') after(s.at, () => { if (over) return; const L = A?.loop?.({ id: '~tape-' + s.name, name: s.name, vol: .28 * s.k + .06, at }); if (L) loops.push(L); }); else after(s.at, () => { bump = .9; A?.sfx?.(s.name, { vol: .3 * s.k + .1, at, rate: .97 }); });
      h.secs = end; after(end, () => { A?.sfx?.('switch', { vol: .4, at }); fin(); }); return h;
    },
    halt() { play?.stop(); },
    get now() { return play?.x || null; },
    update(dt, parts) {
      let want = .03; const A = G.audio; if (A?.loops?.values) for (const l of A.loops.values()) { if (!l.vol || (l.zone && !G.world.isVisible(l.zone))) continue; const n = l.at ? near(l.at, (l.range || 14)) : AMB.has(l.id) ? .5 : .8; want += l.vol * n * .55; if (rec && l.name && l.id !== '~tape' && !String(l.id).startsWith('~tape-') && l.vol * n > .05) sound(l.name, 'loop', clamp(l.vol * n, 0, 1)); }
      if (rec) { rec.t += dt; tock += dt; if (rec.t >= LIMIT) { api.stop(); G.ui.caption('帶子轉到底了。'); } }
      bump *= Math.exp(-4.2 * dt); const n = clamp(want, 0, .55) * (.75 + .25 * Math.sin(G.frame * .31) * Math.sin(G.frame * .17)) + bump * .75; level = damp(level, clamp(n, 0, 1), n > level ? 16 : 5, dt); speed = damp(speed, rec || play ? 1 : 0, 3, dt); spin += dt * speed * 2.4;
      if (parts) { parts.reels[0].obj.rotation.y = -spin; parts.reels[1].obj.rotation.y = -spin * 1.12 + .7; parts.needle.obj.rotation.y = .86 - level * 1.72; const L = parts.lamp; L.m.color.copy(rec && (tock % 1.1 < .75) ? L.on : L.off); parts.keys[0].obj.position.y = damp(parts.keys[0].obj.position.y, rec ? .0075 : .013, 18, dt); parts.keys[1].obj.position.y = damp(parts.keys[1].obj.position.y, rec || play ? .0085 : .013, 18, dt); }
    },
  };
  return api;
}
