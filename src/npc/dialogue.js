// 對話系統：3D 運鏡、字幕、詢問／出示／反駁／追問／施壓／安撫／沉默／錄音，以及電話。
// 劇本在 ./scripts/*.js。隱藏數值 trust／alert／stress（0–100）存在 S.npc[id]，只用語氣、動作與意願表現。
//
// 劇本語法（陣列，依序演出）：
//   '文字' 對方說；'>文字' 玩家說；'*文字' 動作描述；'@ye 文字' 另一個人說
//   '#tense close away hold:cigarette sfx:coin wait:1.2 end' 舞台指示（表情、鏡位、視線、手持物、音效、停頓、結束談話）
//   { t, a, s } 信任／警戒／壓力增減　{ claim } 登記證詞　{ said } 登記一般陳述　{ flag, v }　{ ev }　{ item }　{ note, id, kind }　{ quest:[id,階段] }　{ ret } 回傳值
//   題目 { id, q, say, more, … }；題目裡有謊話時加上 lie:證詞 id、overQ、over，揭穿以後改問改答，不會再把謊話重講一遍
//   { ask:[{ q, when, then, end }] } 分岔選項　{ menu:[…], exit } 反覆選單　{ if, then, else }　{ do(c) } 自訂（可回傳台詞）　函式 c => 台詞
import * as THREE from 'three';
import { G, clamp, damp, smooth, esc } from '../core/g.js';
import { EVIDENCE, ITEMS, CLAIMS, PEOPLE, fmt } from '../story/data.js';
import { ic } from '../ui/icons.js';
import gao from './scripts/gao.js';
import lu from './scripts/lu.js';
import ye from './scripts/ye.js';
import zhao from './scripts/zhao.js';
import man from './scripts/man.js';
import shen from './scripts/shen.js';
import zhou from './scripts/zhou.js';
import phone from './scripts/phone.js';
import { morning } from './scripts/morning.js';

export const SCRIPTS = { gao, lu, ye, zhao, man, shen, zhou };
const FEMALE = new Set(['shen', 'ye', 'man']);
const MOODS = new Set(['calm', 'warm', 'tense', 'angry', 'sad', 'afraid', 'smug', 'tired', 'surprised']);
const TABS = [['case', '今晚的事'], ['people', '關於某人'], ['life', '閒談'], ['said', '說過的話']];
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const list = (x, c) => { while (typeof x === 'function') x = x(c); return arr(x); };
/** 其他模組寫入的記憶事件名稱 → 劇本用的種類 */
const KIND = [[/tail|follow/i, 'tail'], [/caught|snoop|search|trespass|intru|private|break/i, 'snoop'], [/steal|theft|take|took/i, 'steal'], [/photo|camera/i, 'photo'], [/rec/i, 'rec'], [/noise|run/i, 'noise']];
const kindOf = m => { const e = String(m?.e ?? m?.event ?? m?.ev ?? m?.type ?? m?.kind ?? m?.id ?? m?.what ?? (Array.isArray(m) ? m[0] : m) ?? ''); return KIND.find(([r]) => r.test(e))?.[1] || e; };

/** 事件模組的來電台詞 [[說話者, 台詞]…] → 劇本語法 */
const callLines = o => [].concat(o.lines || []).map(l => { const [n, t] = Array.isArray(l) ? l : [l.who ?? o.name ?? '', l.text ?? l], x = String(t).replace(/^「([\s\S]*)」$/, '$1'); return !n ? '*' + x.replace(/^（([\s\S]*)）$/, '$1') : n === '妳' ? '>' + x : `@${n} ${x}`; });

export function makeDialogue() {
  let cur = null, cam = null, out = null; const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), v = V(), w = V(), q = new THREE.Quaternion();
  const S = () => G.state.S, st = G.story;

  /* ───────── 人物狀態 ───────── */
  function person(id) {
    const b = SCRIPTS[id]?.base || {}, s = S().npc[id] ||= {}; if (!s.talk) { s.trust = clamp((s.trust ?? 30) + (b.trust ?? 30) - 30, 0, 100); s.alert = clamp((s.alert ?? 0) + (b.alert ?? 10), 0, 100); s.stress = clamp((s.stress ?? 0) + (b.stress ?? 15), 0, 100); s.talk = { n: 0, shown: {}, said: {}, ready: {}, log: [], cold: 0, v: {}, told: 0 }; }
    s.asked ||= {}; s.memory ||= []; return s;
  }
  /** 隔一段時間再談，戒心與壓力會慢慢退回平常的樣子 */
  function settle(c) { const h = (S().time - (c.t.last ?? S().time)) / 3600, b = c.script.base || {}; c.t.last = S().time; if (h <= 0) return; for (const [k, v] of [['alert', 26], ['stress', 30]]) if (c.s[k] > (b[k] ?? 10)) c.s[k] = Math.max(b[k] ?? 10, c.s[k] - h * v); }
  const bump = (s, k, d) => { s[k] = clamp((s[k] || 0) + d, 0, 100); };

  /** 劇本看到的情境 */
  function context(id, o = {}) {
    const real = !!SCRIPTS[id], s = real ? person(id) : (S().calls ||= {})[id || '~'] ||= { trust: 40, alert: 0, stress: 0, asked: {}, memory: [], talk: { n: 0, shown: {}, said: {}, ready: {}, log: [], cold: 0, v: {}, told: 0 } };
    const c = {
      id, s, t: s.talk, o, G, real, over: false, ret: undefined, after: null, cost: 0, press: 0, quiet: 0, last: null, rec: null, warm: 0, script: SCRIPTS[id] || {},
      get trust() { return s.trust; }, get alert() { return s.alert; }, get stress() { return s.stress; }, get time() { return S().time; }, get first() { return c.t.n <= 1; },
      ev: (...a) => a.every(x => st.has(x)), any: (...a) => a.some(x => st.has(x)), count: () => st.count(), item: x => st.hasItem(x), tool: x => st.hasTool(x), f: x => G.state.flag(x), heard: x => st.heard(x), broken: x => st.broken(x), quest: x => st.quest(x),
      did: x => Object.keys(s.asked).some(k => k === x || k.startsWith(x + '#') || k === x + '^'), shown: x => c.t.shown[x]?.n || 0, showedAny: () => Object.keys(c.t.shown).length, mem: k => s.memory.some(m => kindOf(m) === k), past: (h, m = 0) => S().time >= (h < 12 ? h + 24 : h) * 3600 + m * 60,
      met: p => !!S().npc[p]?.talk?.n, of: p => S().npc[p] || {}, zone: p => G.npcs?.get?.(p)?.zone?.id || G.npcs?.get?.(p)?.zone || null, been: z => !!S().visited[z], clock: () => fmt(S().time),
      /** 循環取一句，不連續重複 */
      pick(a, key) { a = list(a, c); if (!a.length) return []; const i = (c.t.v[key] ?? -1) + 1; c.t.v[key] = i; return arr(a[i % a.length]); },
      goto: (p, anchor, x) => G.npcs?.goto?.(p, anchor, x), later(fn) { c.after = fn; }, end() { c.over = true; },
    };
    return c;
  }
  const knows = (c, p) => p !== c.id && (['shen', 'gao', 'ye', 'lu'].includes(p) || c.met(p) || (p === 'zhao' && c.any('zhaophoto', 'cash', 'calls')) || (p === 'man' && (c.any('cake', 'man') || c.quest('brooch') >= 0)));

  /* ───────── 演出 ───────── */
  const who = (c, id) => PEOPLE[id]?.name || c.o.name || '';
  function mood(c, m, id = c.id) { c.mood = m; const n = G.npcs?.get?.(id); if (n) { n.mood = m; G.npcs.mood?.(id, m); } }
  function stage(c, s) {
    let wait = 0;
    for (const k of s.slice(1).trim().split(/\s+/)) {
      const [a, b] = k.split(':');
      if (MOODS.has(a)) mood(c, a); else if (a === 'close' || a === 'mid' || a === 'wide') frame(c, a); else if (a === 'away' || a === 'down') gaze(c, a); else if (a === 'you') gaze(c, 'you');
      else if (a === 'hold') G.npcs?.hold?.(c.id, b === 'none' ? null : b); else if (a === 'sfx') G.audio?.sfx?.(b, c.actor ? { at: c.actor.head(V()) } : undefined); else if (a === 'wait') wait += +b; else if (a === 'end') c.over = true; else if (a === 'break') c.breakNow?.(); else console.error('未知的舞台指示', k);
    }
    return wait;
  }
  function gaze(c, how) {
    c.gaze = how; if (!c.actor || !G.npcs?.lookAt) return; const h = c.actor.head(V()), e = G.camera.position;
    if (how === 'you') G.npcs.lookAt(c.id, G.player.eyePos()); else { const a = Math.atan2(e.x - h.x, e.z - h.z) + (how === 'away' ? 1.05 : .15); G.npcs.lookAt(c.id, new THREE.Vector3(h.x + Math.sin(a) * 2, h.y - (how === 'down' ? 1.6 : .15), h.z + Math.cos(a) * 2)); }
  }
  /** 執行一段劇本 */
  async function play(c, x) {
    for (const l of list(x, c)) {
      if (!cur || c.dead) return; if (l == null || l === false) continue;
      if (typeof l === 'function') { await play(c, l); continue; }
      if (Array.isArray(l)) { await play(c, l); continue; }
      if (typeof l === 'string') {
        if (l[0] === '#') { const t = stage(c, l); if (t) await c.ui.pause(t); continue; }
        if (l[0] === '>') { gaze(c, 'you'); await line(c, 'me', l.slice(1)); continue; }
        if (l[0] === '*') { await line(c, null, l.slice(1)); continue; }
        if (l[0] === '@') { const i = l.indexOf(' '), p = l.slice(1, i); await line(c, p, l.slice(i + 1)); continue; }
        await line(c, c.id || 'phone', l); continue;
      }
      if (l.t) bump(c.s, 'trust', l.t); if (l.a) bump(c.s, 'alert', l.a); if (l.s) bump(c.s, 'stress', l.s);
      if (l.wrong) { S().stats.wrong++; G.state.touch(); }
      if (l.claim) { if (!CLAIMS[l.claim]) console.error('未知證詞', l.claim); if (!c.t.said[l.claim]) c.t.said[l.claim] = S().time; st.claim(l.claim); }
      if (l.said) { if (!c.script.said?.[l.said]) console.error('未知陳述', c.id, l.said); c.t.said[l.said] ||= S().time; }
      if (l.flag) G.state.flag(l.flag, l.v ?? true); if (l.ev) st.addEvidence(l.ev, { how: l.how || '談話', where: l.where }); if (l.item) st.giveItem(l.item); if (l.take) st.takeItem(l.take); if (l.quest) st.quest(...l.quest);
      if (l.note) st.note(l.note, { id: l.id, kind: l.kind || 'fact', src: l.src || who(c, c.id) }); if ('ret' in l) c.ret = l.ret;
      if (l.do) { const r = await l.do(c); if (Array.isArray(r) || typeof r === 'string') await play(c, r); }
      if (l.if) await play(c, l.if(c) ? l.then : l.else);
      if (l.ask) await branch(c, l.ask); if (l.menu) await menuLoop(c, l);
      G.state.touch();
    }
  }
  async function line(c, id, text) {
    const me = id === 'me', side = id === null, name = me ? '妳' : side ? '' : id === c.id || id === 'phone' ? who(c, c.id) : PEOPLE[id]?.name || id; if (typeof text !== 'string' || !text) { console.error('空白台詞', c.id, text); return; }
    if (!me && !side) { focus(c, id === 'phone' ? c.id : id); speak(c, id, true); }
    const pid = me ? '' : PEOPLE[id] ? id : Object.keys(PEOPLE).find(k => PEOPLE[k].name === name) || ''; if (c.rec && !side) c.rec.lines.push({ who: me ? '' : pid || name, text, at: +((performance.now() - c.rec.real) / 1000).toFixed(1), d: 1 + text.length * .15 });
    c.t.log.push([me ? '妳' : name, text]); if (c.t.log.length > 60) c.t.log.splice(0, c.t.log.length - 60);
    const voice = me || side || api.auto ? null : G.audio?.murmur?.(pid || c.id, clamp(text.replace(/[…。，、？！「」]/g, '').length * .13, .45, 4.5), c.actor ? { at: c.actor.head(V()), vol: .34 } : { vol: .42, phone: true });
    await c.ui.line({ name, job: me || side ? '' : PEOPLE[id]?.job || '', text, me, side }); if (voice?.stop) try { voice.stop(); } catch { /* 已結束 */ } if (!me && !side) speak(c, id, false);
  }
  function speak(c, id, on) { const n = G.npcs?.get?.(id); if (n) { n.speaking = on; if (on && c.gaze !== 'away' && c.gaze !== 'down') gaze(c, 'you'); } }
  async function branch(c, opts) {
    const a = opts.filter(o => !o.when || o.when(c)); if (!a.length) return; const i = await c.ui.choose(a.map(o => ({ q: o.q, note: o.note }))); if (i == null || !a[i]) return; const o = a[i];
    if (o.say !== undefined) await play(c, o.say); else if (!/^[（(]/.test(o.q)) await play(c, '>' + o.q); await play(c, o.then);
  }
  async function menuLoop(c, m) {
    const used = new Set(); while (cur && !c.dead && !c.over && !c.leaveMenu) {
      const a = m.menu.filter((o, i) => (!o.when || o.when(c)) && !(o.once && used.has(i))); if (!a.length) break;
      const i = await c.ui.choose([...a.map(o => ({ q: o.q, seen: used.has(m.menu.indexOf(o)) })), { q: m.exit || '（結束）', quiet: true }], { esc: a.length }); if (i == null || i >= a.length) { await play(c, m.bye); break; }
      const o = a[i]; used.add(m.menu.indexOf(o)); if (o.say !== undefined) await play(c, o.say); else if (!/^[（(]/.test(o.q)) await play(c, '>' + o.q); await play(c, o.then); if (o.exit) break;
    }
    c.leaveMenu = false;
  }

  /* ───────── 詢問 ───────── */
  /** 題目裡那句謊話（tp.lie）已經被揭穿，或真相已由別的話說破：改問 overQ、改答 over */
  const moot = (c, tp) => !!tp.lie && (st.broken(tp.lie) || !!c.f(CLAIMS[tp.lie].flag));
  const vkey = (c, tp) => moot(c, tp) ? tp.id + '^' : tp.ver ? `${tp.id}#${+tp.ver(c) || 0}` : tp.id, wording = (c, tp, n) => { const q = moot(c, tp) ? tp.overQ : n && tp.q2 ? tp.q2 : tp.q; return typeof q === 'function' ? q(c) : q; };
  /** 目前可問的題目 */
  function topics(c) {
    const r = []; for (const tp of c.script.topics || []) if (!tp.when || tp.when(c)) r.push(tp);
    for (const [p, a] of Object.entries(c.script.about || {})) if (knows(c, p) && (!a.when || a.when(c))) r.push({ id: 'about-' + p, group: 'people', ...a, q: a.q || `${PEOPLE[p].name}這個人，${FEMALE.has(c.id) ? '妳' : '你'}怎麼看？`, label: PEOPLE[p].name });
    return r;
  }
  const ready = (c, n) => !n || (typeof n === 'function' ? n(c) : (n.trust == null || c.trust >= n.trust) && (n.alert == null || c.alert <= n.alert) && (n.stress == null || c.stress >= n.stress));
  /** 戒心太重時什麼都不肯說；安撫、離開一陣子或帶來他在意的東西都能緩和，不會永久關上 */
  const shut = (c, a = 78, t = 32) => c.real && !c.o.phone && c.alert > a && c.trust < t;
  async function ask(c, tp) {
    const key = vkey(c, tp), n = c.s.asked[key] || 0; c.cost += 22; c.press = c.quiet = 0; c.last = tp; { const q0 = wording(c, tp, n); if (!/^[（(]/.test(q0)) await play(c, '>' + q0); }
    if (moot(c, tp)) { c.last = null; c.s.asked[key] = n + 1; if (!n) { c.warm++; bump(c.s, 'trust', 2); } else if (n > 1) await play(c, c.pick(c.script.again, 'again')); await play(c, tp.over); return; }
    if (!n && (!ready(c, tp.need) || shut(c))) { await play(c, (!ready(c, tp.need) && tp.cold) || c.pick(c.script.cold, 'cold')); return; }
    if (n) { c.s.asked[key] = n + 1; if (n > 2) bump(c.s, 'alert', 2); if (tp.again) await play(c, tp.again); else { await play(c, c.pick(c.script.again, 'again')); await play(c, recap(c, tp)); } return; }
    c.s.asked[key] = 1; c.warm++; bump(c.s, 'trust', 2); G.state.touch(); await play(c, tp.say); if (c.over || c.dead) return; if (tp.warm && c.trust >= (tp.warmAt ?? 50)) { c.s.asked[key + '~'] = 1; await play(c, tp.warm); }
  }
  /** 重問時只重述重點台詞，不重複觸發效果 */
  function recap(c, tp) { const o = []; const walk = x => { for (const l of list(x, c)) { if (typeof l === 'string') { if (!/^[>*#@]/.test(l)) o.push(l); } else if (Array.isArray(l) || typeof l === 'function') walk(l); else if (l?.if) walk(l.if(c) ? l.then : l.else); else if (l?.claim) o.push(l); } }; walk(tp.say); return o; }
  async function follow(c) {
    const tp = c.last; c.cost += 14; c.press = c.quiet = 0; if (!tp) { await play(c, c.pick(c.script.noMore, 'nm')); return; }
    const key = vkey(c, tp) + '+'; if (tp.more && !c.s.asked[key]) { await play(c, '>' + (tp.moreQ || c.pick(['說清楚一點。', '然後呢？', '就這樣？', '我想聽仔細一點。', '還有呢？'], 'mq')[0])); if (!ready(c, tp.moreNeed) || shut(c, 66, 36)) { bump(c.s, 'alert', 2); await play(c, tp.moreCold || c.pick(c.script.cold, 'cold')); return; } c.s.asked[key] = 1; bump(c.s, 'alert', 1); await play(c, tp.more); return; }
    await play(c, '>' + c.pick(['還有嗎？', '再想想。', '還漏了什麼嗎？'], 'mq2')[0]); bump(c.s, 'alert', 2); await play(c, c.pick(c.script.noMore, 'nm'));
  }
  /** 語氣動作：press 施壓、soothe 安撫、quiet 沉默。題目可各有一次專屬反應 */
  async function tone(c, k) {
    const tp = c.last, key = tp && vkey(c, tp) + '!' + k, X = c.script; c.cost += 10; const own = tp?.[k] && !c.s.asked[key];
    if (k === 'press') {
      c.quiet = 0; c.press++; await play(c, '>' + c.pick(X.pressSay || ['我沒有時間聽這個。說實話。', '你最好想清楚再回答。'], 'ps')[0]); bump(c.s, 'stress', 12); bump(c.s, 'alert', 7); bump(c.s, 'trust', -5); if (c.stress > 60) mood(c, 'tense');
      if (c.press >= 2) { await play(c, X.press2); if (c.over) c.t.cold = S().time + 300; c.press = 0; return; }
      if (own) { c.s.asked[key] = 1; await play(c, tp.press); } else await play(c, c.pick(X.press, 'pr'));
    } else if (k === 'soothe') {
      c.press = c.quiet = 0; const n = c.t.v.sootheN = (c.t.v.sootheN || 0) + 1; await play(c, '>' + c.pick(X.sootheSay || ['慢慢來，不急。', '我不是來找麻煩的。', '說到妳願意說的地方就好。'], 'ss')[0]); bump(c.s, 'stress', -12); bump(c.s, 'alert', c.alert > 66 ? -9 : -4); if (n < 5) bump(c.s, 'trust', 4); if (c.t.cold > S().time) c.t.cold = 0; if (c.mood === 'tense' || c.mood === 'angry') mood(c, 'calm');
      if (own) { c.s.asked[key] = 1; await play(c, tp.soothe); } else await play(c, c.pick(X.soothe, 'so'));
    } else {
      c.press = 0; c.quiet++; bump(c.s, 'stress', 5); await play(c, c.pick(['*妳沒有接話，只是看著' + (FEMALE.has(c.id) ? '她' : '他') + '。', '*妳讓安靜留在兩個人中間。', '*妳等著。雨聲填滿了空檔。'], 'qs')); await c.ui.pause(.7);
      if (own) { c.s.asked[key] = 1; await play(c, tp.quiet); } else await play(c, c.quiet > 2 ? c.pick(X.quiet2 || X.quiet, 'q2') : c.pick(X.quiet, 'qu'));
    }
  }

  /* ───────── 出示與反駁 ───────── */
  const lies = c => Object.keys(CLAIMS).filter(k => CLAIMS[k].who === c.id && !CLAIMS[k].truth && !st.broken(k) && !c.f(CLAIMS[k].flag) && (!CLAIMS[k].needs || c.f(CLAIMS[k].needs)));
  const lay = (c, ids) => { const n = ids.map(i => `「${EVIDENCE[i]?.name || ITEMS[i]?.name}」`), m = FEMALE.has(c.id) ? '她' : '他'; return c.pick(ids.length > 1 ? [`*妳把${n.join('和')}並排放在${m}面前。`, `*妳先放下${n[0]}，再放下${n[1]}。`] : [`*妳把${n[0]}遞到${m}面前。`, `*妳拿出${n[0]}。`, `*妳讓${m}看${n[0]}。`], 'lay' + ids.length); };
  /** 出示（不針對特定說法）：只有反應；太早亮出關鍵證物，對方會收口或先想好說詞 */
  async function show(c, ids) {
    c.cost += 18; c.press = c.quiet = 0; const T = c.t; await play(c, lay(c, ids)); G.audio?.sfx?.('paper'); const items = ids.filter(i => ITEMS[i] && !EVIDENCE[i]);
    if (items.length) { for (const i of items) { const r = c.script.items?.[i]; await play(c, r || c.pick(c.script.itemFallback || c.script.fallback, 'if')); T.shown[i] = { n: (T.shown[i]?.n || 0) + 1, t: S().time }; } return; }
    const live = lies(c), hit = live.filter(k => st.refutes(k, ids)), fresh = hit.filter(k => !st.heard(k)), known = hit.filter(k => st.heard(k));
    for (const i of ids) G.npcs?.remember?.(c.id, 'shown', { ev: i });
    const early = fresh.find(k => c.script.claims?.[k]?.early); if (early && !known.length && !ids.every(i => T.shown[i])) { // 他還沒說出那句話，就先看到了底牌
      const k = early, d = c.script.claims[k]; T.ready[k] = { t: S().time, ev: ids, n: 0 }; bump(c.s, 'alert', 14); bump(c.s, 'stress', 6); for (const i of ids) T.shown[i] = { n: (T.shown[i]?.n || 0) + 1, t: S().time };
      await play(c, d.early); T.said[k] ||= S().time; st.claim(k); return;
    }
    const both = ids.length > 1 && c.script.pairs?.find(p => p.of.every(x => ids.includes(x)));
    if (both) await play(c, both.say); else for (const i of ids) {
      const r = c.script.show?.[i], n = T.shown[i]?.n || 0, body = r && !Array.isArray(r) && typeof r === 'object' && ('say' in r) ? r : { say: r };
      if (n && body.say) { await play(c, body.again || c.pick(c.script.seen, 'seen')); } else if (body.say) { await play(c, body.say); bump(c.s, 'alert', 2); } else await play(c, c.pick(c.script.fallback, 'fb')); T.shown[i] = { n: n + 1, t: S().time }; if (c.over || c.dead) return;
    }
    if (known.length) { bump(c.s, 'stress', 6); bump(c.s, 'alert', 4); await play(c, c.pick([c.script.claims?.[known[0]]?.flinch, ...list(c.script.flinch, c)].filter(Boolean), 'fl' + known[0])); }
    if (T.cold > S().time && c.trust > 25) T.cold = 0;
  }
  /** 反駁一句他說過的話。證物對得上才會改口；答錯只會付出信任 */
  async function challenge(c, k, ids) {
    const C = CLAIMS[k], d = C ? c.script.claims?.[k] || {} : c.script.said[k], T = c.t; c.cost += 24; c.press = c.quiet = 0;
    const you = FEMALE.has(c.id) ? '妳' : '你', quote = d.quote || (C?.text || d.text).split(/[。？]/).reduce((a, b) => b.length > a.length ? b : a); await play(c, '>' + c.pick([`${you}剛才說，「${quote}」。這句話不對。`, `「${quote}」${you}是這麼說的。那這個要怎麼解釋？`, `回到${you}說過的一句話。「${quote}」我不這麼認為。`], 'ch')[0]);
    await play(c, lay(c, ids)); G.audio?.sfx?.('paper'); for (const i of ids) T.shown[i] = { n: (T.shown[i]?.n || 0) + 1, t: S().time };
    if (C && !C.truth && st.refutes(k, ids)) {
      const r = T.ready[k]; if (r && r.n < 2 && c.stress < 62 && S().time - r.t < 2400 && st.refutes(k, r.ev) && ids.every(i => r.ev.includes(i))) { r.n++; bump(c.s, 'stress', 14); await play(c, d.ready || c.pick(c.script.wrong, 'wr')); return; }
      let done = false; c.breakNow = () => { if (done) return; done = true; bump(c.s, 'stress', 14); bump(c.s, 'alert', 6); st.breakClaim(k, ids); };
      G.audio?.tension?.(.6); mood(c, 'tense'); frame(c, 'close'); const full = c.script.full && c.f(c.script.full.flag); await play(c, typeof d.broken === 'function' ? d.broken(c, ids) : d.broken); c.breakNow(); c.breakNow = null; c.last = null; delete T.ready[k]; if (!c.dead) await play(c, d.then);
      if (c.script.full && !full && c.f(c.script.full.flag) && !c.dead) { await c.ui.pause(.5); await play(c, c.script.full.say); } G.audio?.tension?.(0); frame(c, 'mid'); return;
    }
    const near = ids.map(i => d.near?.[i]).find(Boolean); if (near) { bump(c.s, 'alert', 3); await play(c, near); return; }
    S().stats.wrong++; bump(c.s, 'trust', -6); bump(c.s, 'alert', 6); c.t.v.wrongN = (c.t.v.wrongN || 0) + 1; G.state.touch(); await play(c, c.pick([...list(d.wrong, c), ...list(c.script.wrong, c)], 'w' + k)); if (c.t.v.wrongN % 4 === 0 && c.script.fedup) { await play(c, c.script.fedup); if (c.over) T.cold = S().time + 240; }
  }
  /** 可反駁的陳述：正式證詞與一般說法混在一起，讓玩家自己挑 */
  function statements(c) {
    const a = Object.keys(c.t.said).map(k => ({ k, at: c.t.said[k], text: CLAIMS[k]?.text || c.script.said?.[k]?.text, broken: st.broken(k) })).filter(x => x.text); for (const k of Object.keys(S().claims)) if (CLAIMS[k]?.who === c.id && !c.t.said[k]) a.push({ k, at: S().claims[k].t, text: CLAIMS[k].text, broken: st.broken(k) });
    return a.sort((x, y) => x.broken - y.broken || x.at - y.at);
  }

  /* ───────── 錄音 ───────── */
  async function record(c) {
    const he = FEMALE.has(c.id) ? '她' : '他';
    if (c.rec) { const i = await c.ui.choose([{ q: '（按下停止鍵）' }, { q: '（讓帶子繼續轉）', quiet: true }], { esc: 1 }); if (i === 0) { stopRec(c); await play(c, '*妳按下停止鍵。帶盤轉了半圈，停住。'); } return; }
    const i = await c.ui.choose([{ q: `介意我錄下來嗎？` }, { q: `（把手伸進口袋，悄悄按下錄音鍵）` }, { q: '（算了）', quiet: true }], { esc: 2 }); if (i == null || i === 2) return;
    if (i === 0) { await play(c, '>介意我錄下來嗎？'); await consent(c); }
    else { startRec(c, 'secret'); await play(c, `*口袋裡輕輕「喀」了一聲。${he}好像沒有注意到。`); }
  }
  async function consent(c) { const R = c.script.rec || {}, ok = typeof R.ok === 'function' ? R.ok(c) : R.ok !== false; await play(c, ok ? R.yes : R.no); if (ok) startRec(c, 'open'); else bump(c.s, 'alert', 5); return ok; }
  function startRec(c, mode) { c.rec = { mode, t0: S().time, real: performance.now(), n: 0, risk: 0, lines: [] }; G.audio?.sfx?.('switch', { vol: .4 }); c.ui.rec(true); }
  function stopRec(c) { const r = c.rec; if (!r) return; c.rec = null; c.ui.rec(false); G.audio?.sfx?.('switch', { vol: .4 }); if (!r.n) return; G.tools?.record?.({ id: `talk-${c.id}-${Math.round(r.t0)}`, label: `與${who(c, c.id)}的談話`, src: c.id, secs: Math.max(3, Math.round((performance.now() - r.real) / 1000)), lines: r.lines.slice(-40), consent: r.mode === 'open' }); G.state.flag('rec:' + c.id, r.mode === 'open' ? 2 : c.f('rec:' + c.id) || 1); }
  /** 偷錄有可能被發現：警戒越高越快 */
  async function recRisk(c) { const r = c.rec; if (!r) return; r.n++; if (r.mode !== 'secret') return; r.risk += 6 + c.alert * .22; if (r.risk < 62) return; c.rec = null; c.ui.rec(false); bump(c.s, 'trust', -16); bump(c.s, 'alert', 18); c.s.memory.push({ e: 'rec', t: S().time }); G.audio?.sfx?.('switch'); await play(c, ['#tense', c.script.rec?.caught || '*帶子轉到了底，口袋裡響亮地「喀」了一聲。']); }

  /* ───────── 主流程 ───────── */
  const tells = async c => { const X = c.script.tells; if (!X) return; for (const [k, lim] of [['alert', [48, 74]], ['stress', [50, 76]], ['trust', [52, 72]]]) { const lv = lim.filter(x => c.s[k] >= x).length; if (lv > (c.tell[k] ?? 0) && X[k]) { c.tell[k] = lv; await play(c, '*' + c.pick(X[k], 'tell' + k)[0]); return; } } };
  async function opening(c) {
    const X = c.script; await play(c, c.t.cold > S().time ? X.coldOpen || X.open : X.open); if (c.over) return;
    for (const m of c.s.memory.slice(c.t.told)) { const k = kindOf(m), x = X.mem?.[k]; if (x && !c.t.v['m:' + k]) { c.t.v['m:' + k] = 1; await play(c, x); break; } } c.t.told = c.s.memory.length;
  }
  async function loop(c) {
    if (c.f('ended')) return play(c, morning(c)); await opening(c); let tab = 'case';
    if (c.wasRec && !c.over && !c.dead) { await play(c, `*${FEMALE.has(c.id) ? '她' : '他'}看了一眼妳手上正在轉的帶盤。妳按下停止鍵，把錄音機放低。`); await play(c, '>介意我錄下來嗎？'); await consent(c); }
    while (!c.over && !c.dead && cur === c) {
      const cold = c.t.cold > S().time, tps = cold ? [] : topics(c), says = statements(c); const act = await c.ui.menu({ tab, cold, tabs: TABS.map(([id, name]) => ({ id, name, items: id === 'said' ? says.map(x => ({ q: `「${x.text}」`, seen: x.broken, off: x.broken, k: x.k })) : tps.filter(t => (t.group || 'case') === id).map(t => { const n = c.s.asked[vkey(c, t)] || 0; return { q: wording(c, t, n), seen: n > 0, tp: t }; }).sort((a, b) => a.seen - b.seen) })), canFollow: !!c.last, canShow: st.count() > 0, canRec: !!st.hasTool('recorder'), rec: !!c.rec });
      if (!act || c.dead) break; tab = act.tab || tab; const n0 = c.t.log.length;
      if (act.k === 'leave') { await play(c, c.pick(c.script.bye, 'bye')); break; }
      if (act.k === 'ask') await ask(c, act.item.tp); else if (act.k === 'follow') await follow(c); else if (act.k === 'press' || act.k === 'soothe' || act.k === 'quiet') await tone(c, act.k); else if (act.k === 'rec') await record(c);
      else if (act.k === 'show') { const ids = await c.ui.evidence({ title: '出示證物', items: true, shown: c.t.shown }); if (ids?.length) await show(c, ids); else continue; }
      else if (act.k === 'deny') { const ids = await c.ui.evidence({ title: '這句話不對', quote: act.item.q, shown: {}, claim: act.item.k }); if (ids?.length) await challenge(c, act.item.k, ids); else continue; }
      if (c.dead) break; if (c.t.log.length !== n0) await recRisk(c); if (!c.over && !c.dead) await tells(c);
    }
  }
  const actorOf = (id, o) => {
    const n = o.actor || (id && G.npcs?.get?.(id)) || null, p = n?.pos || (o.at && new THREE.Vector3(...arr(o.at))); if (!p) return null; const h = o.h || (id === 'gao' || id === 'zhou' ? 1.6 : FEMALE.has(id) ? 1.5 : 1.58);
    return { n, pos: p, head(t = V()) { if (n?.headPos) return n.headPos(t); const o3 = n?.head?.isObject3D ? n.head : null; return o3 ? o3.getWorldPosition(t) : t.set(p.x, p.y + h, p.z); } };
  };
  async function run(id, o, body) {
    if (cur) return null; const c = context(id, o); cur = c; c.tell = {}; if (!o.phone || !c.real) c.t.n++; if (c.real) settle(c); c.actor = o.phone ? null : actorOf(id, o); for (const k of ['alert', 'stress', 'trust']) c.tell[k] = [48, 74].filter(x => c.s[k] >= x).length;
    G.interact?.drop?.(); G.player.zoom = 1; const tool = G.tools?.active; if (!o.phone && tool && tool !== 'none') { c.tool = tool; c.wasRec = !!G.tools.recording && c.real; G.tools.holster?.(); }
    c.ui = makePanel(c); c.dur = performance.now(); if (c.actor) { const n = c.actor.n; if (n) { n.talking = true; G.npcs.lookAt?.(id, G.player.eyePos()); } cam = null; frame(c, 'mid', true); }
    G.audio?.duck?.(true); G.bus.emit('dialogue', { id, on: true, phone: !!o.phone }); let err = null;
    try { await body(c); } catch (e) { err = e; console.error('[dialogue]', id, e); }
    stopRec(c); const ret = c.ret; finish(c); if (err) G.errors?.push('dialogue ' + id + ': ' + (err.stack || err)); if (c.after) { try { await c.after(c); } catch (e) { console.error(e); } } return ret === undefined ? null : ret;
  }
  function finish(c) {
    if (cur !== c) return; cur = null; c.dead = true; const n = c.actor?.n; if (n) { n.talking = false; n.speaking = false; if (!c.keepMood) n.mood = c.alert > 70 || c.stress > 75 ? 'tense' : 'calm'; G.npcs.mood?.(c.id, n.mood); G.npcs.lookAt?.(c.id, null); }
    if (c.actor && cam) out = { t: 0, p: G.camera.position.clone(), q: G.camera.quaternion.clone(), fov: G.camera.fov }; cam = null; c.ui.close(); G.ui.root.classList.remove('talking'); G.audio?.duck?.(false); G.audio?.tension?.(0);
    if (c.actor) G.player.lookAt?.(c.actor.head(V()), .05); if (c.tool) G.tools.select?.(c.tool); const cost = Math.min(600, c.cost) * (G.state.prefs.timeScale / 4); if (c.real) c.t.last = S().time; if (cost > 0) S().time = Math.min(S().time + cost, Math.max(S().time, G.clock.DAWN - 1)); G.state.touch(); G.bus.emit('dialogue', { id: c.id, on: false, phone: !!c.o.phone });
  }

  /* ───────── 運鏡 ───────── */
  /** 過肩位置的構圖：鏡頭從玩家頭側望過去，避開牆與家具；左右取較空的一側，談話期間不越軸 */
  function frame(c, kind, first) {
    if (!c.actor) return; if (c.shot === kind && !first) return; c.shot = kind; const h = c.actor.head(V()), e = G.player.eyePos(), base = Math.atan2(e.x - h.x, e.z - h.z), near = Math.hypot(e.x - h.x, e.z - h.z);
    const want = { mid: [clamp(near + .3, 1.5, 2.05), 32], close: [clamp(near * .8, 1.1, 1.45), 28], wide: [clamp(near + .95, 2.1, 2.9), 40] }[kind], tries = []; const sides = c.side ? [c.side] : [1, -1];
    for (const s of sides) for (const o of [.24, .36, .12, .5, 0, .68]) for (const k of [1, .84, .7]) tries.push([s * o, want[0] * k, s, Math.abs(o - .24) + (1 - k) * 2.4]);
    if (c.side) for (const o of [0, .2, .4]) for (const k of [.8, .6]) tries.push([-c.side * o, want[0] * k, c.side, 3 + o]);
    let best = null; for (const [o, d, s, cost] of tries) {
      if (best && cost >= best.cost) continue; const a = base + o; v.set(Math.sin(a), 0, Math.cos(a)); const p = h.clone().addScaledVector(v, d); p.y = Math.max(h.y - .06, h.y + (e.y - h.y) * .4);
      w.copy(h).addScaledVector(v, .24); const L = w.distanceTo(p) + .2, hit = G.physics.ray(w, V().subVectors(p, w).normalize(), L, { predicate: m => !m.player && !m.npc && !m.npcs && m.target?.id !== c.id }); if (hit) continue;
      let tight = 0; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = G.physics.ray(p, { x, y: 0, z }, .14); if (r) tight = 1; } if (tight) continue; best = { p, side: s, cost, d };
    }
    if (!best) { const p = e.clone(); if (p.distanceTo(h) < .7) p.addScaledVector(V().subVectors(p, h).setY(0).normalize(), .3); best = { p, side: c.side || 1, d: p.distanceTo(h), cost: 9 }; }
    c.side ||= best.side; const from = cam ? { p: cam.p.clone(), q: cam.q.clone(), fov: cam.fov } : { p: G.camera.position.clone(), q: G.camera.quaternion.clone(), fov: G.camera.fov };
    cam = { p: from.p.clone(), q: from.q.clone(), fov: from.fov, from, goal: best.p, d: best.d, tf: want[1], t: 0, dur: first ? 1.05 : 1.5, h: h.clone(), side: c.side, id: c.id };
  }
  /** 另一人說話時，把焦點移過去（兩人同場的段落） */
  function focus(c, id) { if (!c.actor || !id || id === cam?.id) return; const n = id === c.id ? c.actor.n : G.npcs?.get?.(id); if (!n?.pos) return; const a = actorOf(id, id === c.id ? c.o : {}); if (!a || a.head(v).distanceTo(G.player.eyePos()) > 9) return; if (cam) { cam.id = id; cam.who = a; } }
  function camera(dt) {
    const C = G.camera; if (cur?.actor && cam) {
      cam.t = Math.min(1, cam.t + dt / cam.dur); const k = smooth(cam.t), a = cam.who || cur.actor; a.head(v); cam.h.x = damp(cam.h.x, v.x, 3.2, dt); cam.h.y = damp(cam.h.y, v.y, 3.2, dt); cam.h.z = damp(cam.h.z, v.z, 3.2, dt);
      const T = performance.now() / 1000, m = G.state.prefs.reduced ? 0 : 1; const p = cam.p.copy(cam.goal); p.x += Math.sin(T * .41) * .006 * m; p.y += Math.sin(T * .53 + 1) * .005 * m;
      // 對準點往右偏，讓人物落在畫面左三分之一，右側留給選項
      w.subVectors(cam.h, p); const L = Math.hypot(w.x, w.z), sh = L * Math.tan(cam.tf * Math.PI / 360) * C.aspect * .3; const rx = -w.z / L, rz = w.x / L; M.lookAt(p, w.set(cam.h.x + rx * sh, cam.h.y - L * .075, cam.h.z + rz * sh), UP); q.setFromRotationMatrix(M);
      C.position.lerpVectors(cam.from.p, p, k); C.quaternion.slerpQuaternions(cam.from.q, q, k); C.fov = cam.from.fov + (cam.tf - cam.from.fov) * k; cam.p.copy(C.position); cam.q.copy(C.quaternion); cam.fov = C.fov; C.updateProjectionMatrix(); C.updateMatrixWorld();
    } else if (out) { out.t = Math.min(1, out.t + dt / .55); const k = smooth(out.t), p = C.position.clone(), r = C.quaternion.clone(), f = C.fov; C.position.lerpVectors(out.p, p, k); C.quaternion.slerpQuaternions(out.q, r, k); C.fov = out.fov + (f - out.fov) * k; C.updateProjectionMatrix(); C.updateMatrixWorld(); if (out.t >= 1) out = null; }
  }

  /* ───────── 公開介面 ───────── */
  const api = {
    /** 正在談話的人物 id（電話為 'phone'），沒有則為 null */
    get active() { return cur ? cur.o.phone ? 'phone' : cur.id : null; }, get current() { return cur; }, scripts: SCRIPTS, auto: null,
    /** 與人物交談。o：{ actor, at } 供測試用替身。回傳 Promise，談話結束時完成 */
    talk(id, o = {}) { if (!SCRIPTS[id]) { console.error('沒有劇本', id); return Promise.resolve(null); } return run(id, o, loop); },
    /** 演出一段指定情節（事件模組用），例如 scene('gao','bribe') → { accept }。結束後若 then:'talk' 接著一般談話 */
    scene(id, key, o = {}) { const f = SCRIPTS[id]?.scenes?.[key]; if (!f) { console.error('沒有這段情節', id, key); return Promise.resolve(null); } return run(id, o, async c => { await play(c, list(f, c)); if (o.then === 'talk' && !c.over) await loop(c); }); },
    /** 一句招呼或反應的台詞（給 G.npcs.say 用）。kind：pass 擦身、tail 被跟蹤、snoop 發現闖入、dark 停電、late 深夜 */
    bark(id, kind = 'pass') { const b = SCRIPTS[id]?.barks?.[kind]; if (!b || G.state.flag('ended') && ['pass', 'late'].includes(kind)) return ''; /* 夜裡的閒話，天亮後不再說 */ const c = context(id); return c.pick(b, 'bk' + kind)[0] || ''; },
    /** 打電話。number 為號碼，或來電腳本 { name, lines:[[說話者, 台詞]…], play, who|key, onEnd }；ctx：{ phoneId, internal, incoming }。回傳 { number, answered, who } */
    async phoneCall(number, ctx = {}) {
      const own = typeof number === 'object' && number, num = own ? String(own.number || '') : String(number).replace(/\D/g, ''); if (cur) return { number: num, answered: false, busy: true };
      const e = own ? { ...own, key: own.key || own.id || 'incoming', play: own.play || callLines(own) } : phone.resolve(num, ctx, { G, person, context }), K = S().calls ||= {}; (K.log ||= []).push([num || e.name || '', Math.round(S().time)]); if (K.log.length > 40) K.log.shift();
      const r = await run(e.who || '~' + e.key, { phone: true, name: e.name, ...ctx }, async c => { c.call = e; c.context = context; c.ui.dial(e.name || num, ctx.incoming); await play(c, e.play); if (own?.onEnd) c.later(own.onEnd); });
      G.audio?.sfx?.('hangup'); G.state.touch(); return { number: num, answered: e.answered !== false, who: e.who || e.key, ...(r && typeof r === 'object' ? r : {}) };
    },
    /** 強制結束（事件打斷） */
    end() { const c = cur; if (!c) return; c.over = c.dead = true; c.ui.abort(); finish(c); },
    /** 讀取人物的談話狀態（結局與推理板用）：{ trust, alert, stress, asked, shown, talked } */
    status(id) { const s = S().npc[id]; return s ? { trust: s.trust, alert: s.alert, stress: s.stress, asked: s.asked || {}, shown: s.talk?.shown || {}, talked: s.talk?.n || 0, log: s.talk?.log || [] } : null; },
    /** 直接調整好感（事件模組用） */
    adjust(id, { trust = 0, alert = 0, stress = 0 } = {}) { const s = person(id); bump(s, 'trust', trust); bump(s, 'alert', alert); bump(s, 'stress', stress); G.state.touch(); },
    topics: id => topics(context(id)).map(t => t.id), context, play, _: { ask, show, challenge, tone, follow, topics, statements, vkey, list },
    update(dt) { if (cur) { cur.ui.tick(dt); if (cur?.actor) { if (cur.gaze !== 'away' && cur.gaze !== 'down') G.npcs?.lookAt?.(cur.id, G.player.eyePos()); } } camera(dt); },
  };
  G.bus.on('dawn', () => { if (cur) api.end(); });

  /* ───────── 介面 ───────── */
  function makePanel(c) {
    const isPhone = !!c.o.phone, L = G.ui.layer({ id: 'talk', cls: 'talk' + (isPhone ? ' talk-phone' : ''), bare: true, esc: false, sound: false, onKey: () => true, html: `<div class="tk-shade"></div>${isPhone ? '<div class="tk-call"></div>' : ''}
      <div class="tk-menu" hidden><nav class="tk-tabs" role="tablist"></nav><ol class="tk-list"></ol></div>
      <div class="tk-foot"><div class="tk-line" aria-live="polite"><div class="tk-name"><b></b><small></small></div><p><span></span><i class="tk-next">${ic('down', 16)}</i><span class="rest"></span></p></div><div class="tk-bar" hidden></div></div><div class="tk-rec" hidden><i></i>錄音中</div><div class="tk-log" hidden></div><div class="tk-ev" hidden></div>` });
    G.ui.root.classList.add('talking'); const $ = s => L.el.querySelector(s), elMenu = $('.tk-menu'), elTabs = $('.tk-tabs'), elList = $('.tk-list'), elLine = $('.tk-line'), elBar = $('.tk-bar'), elLog = $('.tk-log'), elEv = $('.tk-ev'), spans = L.el.querySelectorAll('.tk-line p span'); let wait = null, type = null, pauseT = 0, mode = null; const sfx = (n, o) => G.audio?.sfx?.(n, o);
    const resolve = x => { const d = wait; wait = null; mode = null; d?.(x); }, hold = m => new Promise(r => { wait = r; mode = m; });
    const you = FEMALE.has(c.id) ? '她' : '他';
    const ui = {
      /** 一句話：逐字浮現，再按一次前進 */
      line(o) {
        if (c.dead) return Promise.resolve(); if (api.auto) return Promise.resolve(api.auto('line', o, c)); elMenu.hidden = true; elBar.hidden = true; const nm = elLine.querySelector('.tk-name'); elLine.className = 'tk-line' + (o.me ? ' me' : '') + (o.side ? ' side' : ''); nm.querySelector('b').textContent = o.name || ''; nm.querySelector('small').textContent = o.job || ''; nm.style.display = o.side ? 'none' : '';
        type = { text: o.text, i: 0, acc: 0, n: o.text.length }; put(); if (o.me) sfx('tick', { vol: .25 }); return hold('line');
      },
      pause(t) { if (c.dead || api.auto) return Promise.resolve(); pauseT = t; return hold('pause'); },
      choose(items, { esc = -1 } = {}) { if (c.dead) return Promise.resolve(null); if (api.auto) return Promise.resolve(api.auto('choose', items, c)); showList(items, null); ui.escTo = esc; return hold('choose'); },
      menu(m) { if (c.dead) return Promise.resolve(null); if (api.auto) return Promise.resolve(api.auto('menu', m, c)); ui.m = m; ui.tab = m.tabs.find(t => t.id === m.tab)?.items.length ? m.tab : m.tabs.find(t => t.items.length)?.id || 'case'; paintMenu(); return hold('menu'); },
      evidence(o) { if (c.dead) return Promise.resolve(null); if (api.auto) return Promise.resolve(api.auto('evidence', o, c)); openPicker(o); return hold('evidence'); },
      rec(on) { $('.tk-rec').hidden = !on; }, dial(n, inc) { const e = $('.tk-call'); if (e) e.innerHTML = `${ic('sound', 18)}<span>${inc ? '來電' : '通話中'}</span><b>${esc(n || '')}</b>`; }, connected(name) { const e = $('.tk-call b'); if (e) e.textContent = name || ''; },
      abort() { type = null; resolve(null); }, close() { type = null; L.close(true); },
      tick(dt) {
        if (type && type.i < type.n) { type.acc += dt * (c.fast ? 90 : 27); let n = 0; while (type.acc >= 1 && type.i < type.n) { const ch = type.text[type.i++]; type.acc -= 1; n++; if (type.i < type.n) { if (/[。？！]/.test(ch)) type.acc -= 7; else if (/[，、；：]/.test(ch)) type.acc -= 3; else if (ch === '…') type.acc -= 3; } } if (n) put(); }
        if (mode === 'pause') { pauseT -= dt; if (pauseT <= 0) resolve(); }
      },
    };
    function put() { spans[0].textContent = type.text.slice(0, type.i); spans[1].textContent = type.text.slice(type.i); elLine.classList.toggle('done', type.i >= type.n); }
    function advance() { if (mode === 'pause') { resolve(); return; } if (mode !== 'line') return; if (type && type.i < type.n) { type.i = type.n; put(); return; } resolve(); }
    let items = [], sel = -1;
    function showList(a, tabs) { items = a; elMenu.hidden = false; elTabs.hidden = !tabs; elMenu.classList.toggle('plain', !tabs); elList.innerHTML = a.map((x, i) => `<li><button type="button" data-i="${i}" class="${x.seen ? 'seen' : ''} ${x.quiet ? 'quiet' : ''}" ${x.off ? 'disabled' : ''}><b>${i < 9 ? i + 1 : '·'}</b><span>${esc(x.q)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span></button></li>`).join(''); elList.scrollTop = 0; sel = -1; }
    const VERBS = [['show', 'R', '出示證物'], ['follow', 'V', '追問'], ['press', 'X', '施壓'], ['soothe', 'C', '安撫'], ['quiet', 'Z', '沉默'], ['rec', 'T', '錄音']];
    function paintMenu() {
      const m = ui.m, t = m.tabs.find(x => x.id === ui.tab), vis = m.tabs.filter(x => x.items.length); elTabs.innerHTML = vis.map(x => `<button type="button" role="tab" data-tab="${x.id}" class="${x.id === ui.tab ? 'on' : ''}" aria-selected="${x.id === ui.tab}">${x.name}</button>`).join(''); showList(t?.items || [], true); if (ui.tab === 'said') elList.insertAdjacentHTML('afterbegin', `<li class="hint">挑出一句妳認為不對的話</li>`); if (m.cold) elList.innerHTML = `<li class="hint">${you}不打算回答妳的問題</li>`;
      elBar.hidden = false; elBar.innerHTML = VERBS.filter(([k]) => k !== 'rec' || m.canRec).map(([k, key, name]) => `<button type="button" data-verb="${k}" ${(k === 'follow' && !m.canFollow) || (k === 'show' && !m.canShow) ? 'disabled' : ''}><kbd>${key}</kbd>${k === 'rec' && m.rec ? '停止錄音' : name}</button>`).join('') + `<i></i><button type="button" data-verb="log"><kbd>L</kbd>紀錄</button><button type="button" data-verb="leave"><kbd>Esc</kbd>離開</button>`; elLine.classList.add('dim');
    }
    const pickItem = i => { const x = items[i]; if (!x || x.off) return; sfx('tick'); if (mode === 'choose') { elMenu.hidden = true; resolve(i); } else if (mode === 'menu') { elMenu.hidden = true; elBar.hidden = true; elLine.classList.remove('dim'); resolve(ui.tab === 'said' ? { k: 'deny', item: x, tab: ui.tab } : { k: 'ask', item: x, tab: ui.tab }); } };
    const verb = k => { if (k === 'log') { toggleLog(); return; } if (mode !== 'menu') return; const m = ui.m; if ((k === 'follow' && !m.canFollow) || (k === 'show' && !m.canShow) || (k === 'rec' && !m.canRec)) return; sfx('tick'); elMenu.hidden = true; elBar.hidden = true; elLine.classList.remove('dim'); resolve({ k, tab: ui.tab }); };
    const turn = d => { const vis = ui.m.tabs.filter(x => x.items.length), i = vis.findIndex(x => x.id === ui.tab), n = vis[(i + d + vis.length) % vis.length]; if (n && n.id !== ui.tab) { ui.tab = n.id; sfx('paper', { vol: .4 }); paintMenu(); } };
    const move = d => { const bs = [...elList.querySelectorAll('button:not(:disabled)')]; if (!bs.length) return; sel = sel < 0 ? (d > 0 ? 0 : bs.length - 1) : (sel + d + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle('on', i === sel)); bs[sel].scrollIntoView({ block: 'nearest' }); };
    function toggleLog(on = elLog.hidden) { elLog.hidden = !on; if (on) { elLog.innerHTML = `<header><h3>談話紀錄</h3><button type="button" class="ib" data-verb="log" aria-label="關閉">${ic('close', 18)}</button></header><div class="tk-pages">${c.t.log.map(([n, t]) => n ? `<p class="${n === '妳' ? 'me' : ''}"><b>${esc(n)}</b>${esc(t)}</p>` : `<p class="side">${esc(t)}</p>`).join('')}</div>`; const p = elLog.querySelector('.tk-pages'); p.scrollTop = p.scrollHeight; sfx('paper'); } }
    /* 證物選取：左為清單，右為細節；可選一至兩件 */
    let P = null;
    function openPicker(o) {
      const ev = Object.keys(S().ev).filter(k => EVIDENCE[k]).sort((a, b) => S().ev[b].t - S().ev[a].t), it = o.items ? Object.keys(S().items).filter(k => ITEMS[k] && S().items[k].n > 0) : []; P = { o, all: [...ev, ...it], sel: [], cur: 0 }; if (o.claim) { P.sel = (G.board?.marks?.(o.claim) || []).filter(k => P.all.includes(k)).slice(0, 2); if (P.sel.length) P.cur = P.all.indexOf(P.sel[0]); } elEv.hidden = false;
      elEv.innerHTML = `<div class="tk-pick"><header><h3>${esc(o.title)}</h3>${o.quote ? `<q>${esc(o.quote.replace(/^「|」$/g, ''))}</q>` : ''}</header><div class="tk-cols"><div class="tk-grid">${P.all.map((k, i) => { const d = EVIDENCE[k] || ITEMS[k]; return `${i === ev.length && it.length ? '<h4>隨身物品</h4>' : ''}<button type="button" data-ev="${i}"><small>${EVIDENCE[k] ? esc(d.kind) : '物品'}${o.shown?.[k] ? '　看過' : ''}</small><b>${esc(d.name)}</b></button>`; }).join('')}</div><aside><small></small><h3></h3><p></p><em></em></aside></div><footer><span></span><button type="button" class="btn quiet" data-pick="no">收回</button><button type="button" class="btn primary" data-pick="ok">放到${you}面前</button></footer></div>`; paintPick(); sfx('paper');
    }
    function paintPick() {
      const bs = elEv.querySelectorAll('[data-ev]'); bs.forEach((b, i) => { b.classList.toggle('cur', i === P.cur); b.classList.toggle('sel', P.sel.includes(P.all[i])); }); bs[P.cur]?.scrollIntoView({ block: 'nearest' }); const k = P.all[P.cur], d = EVIDENCE[k] || ITEMS[k], a = elEv.querySelector('aside'); if (d) { a.children[0].textContent = d.src || '隨身物品'; a.children[1].textContent = d.name; a.children[2].textContent = d.desc; a.children[3].textContent = d.obs || ''; }
      elEv.querySelector('footer span').textContent = P.sel.length ? P.sel.map(x => (EVIDENCE[x] || ITEMS[x]).name).join('　＋　') : '選一件，或把兩件一起放上去'; elEv.querySelector('[data-pick=ok]').disabled = !P.sel.length;
    }
    const togglePick = i => { P.cur = i; const k = P.all[i], j = P.sel.indexOf(k); if (j >= 0) P.sel.splice(j, 1); else if (!EVIDENCE[k]) P.sel = [k]; else { P.sel = P.sel.filter(x => EVIDENCE[x]); P.sel.push(k); if (P.sel.length > 2) P.sel.shift(); } sfx('tick'); paintPick(); };
    const closePick = ok => { const s = P?.sel; elEv.hidden = true; P = null; resolve(ok && s?.length ? [...s] : null); };
    const pickKey = e => { const g = elEv.querySelector('.tk-grid'), cols = Math.max(1, Math.round(g.clientWidth / (g.querySelector('button')?.offsetWidth + 8 || 200))), n = P.all.length, D = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols, KeyD: 1, KeyA: -1, KeyS: cols, KeyW: -cols }[e.code]; if (D) { P.cur = clamp(P.cur + D, 0, n - 1); paintPick(); } else if (e.code === 'KeyE' || e.code === 'Space') togglePick(P.cur); else if (e.code === 'Enter') { if (!P.sel.length) togglePick(P.cur); closePick(true); } else if (e.code === 'Escape') closePick(false); };
    L.on(L.el, 'click', e => {
      const b = e.target.closest('button'); if (b?.dataset.verb) { verb(b.dataset.verb); return; } if (b?.dataset.tab) { ui.tab = b.dataset.tab; sfx('paper', { vol: .4 }); paintMenu(); return; } if (b?.dataset.i !== undefined) { pickItem(+b.dataset.i); return; }
      if (b?.dataset.ev !== undefined) { togglePick(+b.dataset.ev); return; } if (b?.dataset.pick) { closePick(b.dataset.pick === 'ok'); return; } if (!elLog.hidden) { if (!e.target.closest('.tk-log')) toggleLog(false); return; } if (P) return; advance();
    });
    L.on(elEv, 'dblclick', e => { const b = e.target.closest('[data-ev]'); if (b && P) { P.sel = [P.all[+b.dataset.ev]]; closePick(true); } }); L.on(elEv, 'pointerover', e => { const b = e.target.closest('[data-ev]'); if (b && P && P.cur !== +b.dataset.ev) { P.cur = +b.dataset.ev; paintPick(); } });
    L.on(window, 'keydown', e => {
      if (e.repeat || G.ui.top() !== L || api.auto) return; const k = e.code; if (/^(Digit|Numpad)[1-9]$|^Key|^Arrow|^Enter|^Space|^Escape|^Tab/.test(k)) e.preventDefault(); if (!elLog.hidden) { if (['Escape', 'KeyL', 'KeyE', 'Enter'].includes(k)) toggleLog(false); return; } if (P) { pickKey(e); return; } if (k === 'KeyL') { toggleLog(true); return; }
      if (mode === 'line' || mode === 'pause') { if (['KeyE', 'Space', 'Enter'].includes(k)) advance(); else if (k === 'Escape' && type) { type.i = type.n; put(); } return; }
      const d = /^(?:Digit|Numpad)([1-9])$/.exec(k); if (d) { pickItem(+d[1] - 1); return; } if (k === 'ArrowDown' || k === 'KeyS') { move(1); return; } if (k === 'ArrowUp' || k === 'KeyW') { move(-1); return; }
      if (['KeyE', 'Space', 'Enter'].includes(k)) { const b = elList.querySelector('button.on'); if (b) pickItem(+b.dataset.i); else move(1); return; }
      if (mode === 'choose') { if (k === 'Escape' && ui.escTo >= 0) pickItem(ui.escTo); return; }
      if (mode === 'menu') { if (k === 'ArrowRight' || k === 'KeyD' || k === 'Tab') turn(1); else if (k === 'ArrowLeft' || k === 'KeyA') turn(-1); else if (k === 'Escape') verb('leave'); else { const x = { KeyR: 'show', KeyV: 'follow', KeyX: 'press', KeyC: 'soothe', KeyZ: 'quiet', KeyT: 'rec' }[k]; if (x) verb(x); } }
    });
    return ui;
  }
  return api;
}
