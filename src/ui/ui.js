// 介面：準星與提示、字幕、圖層堆疊、文件閱讀、確認、標題、暫停、設定、存檔、舊版桌面機關的容器。
import { G, esc, clamp } from '../core/g.js';
import { ic } from './icons.js';
import { EVIDENCE, STARS, ITEMS, fmt, LETTER, ENDINGS } from '../story/data.js';
import { defaultPrefs, valid } from '../core/state.js';
import { ZONES } from '../world/layout.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export { ic, esc, $, $$ };
export const CREST = `<svg class="crest" viewBox="-40 -32 80 65" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M-35-9 0 25 35-9M-38-15H-21L-21-22H-14L0-30 14-22H21V-15H38M-34-10H-17V-19L0-27 17-19V-10H34M-30-5H-14M14-5H30M-23 1H-11M11 1H23M-17 7H-9M9 7H17M-9 13h18M0-24v5M-12-18l3 4M12-18l-3 4"/><path d="M0-17 3-6H15L5-1 9 10 0 4-9 10-5-1-15-6H-3Z" fill="currentColor"/><path d="M-4 23 0 28 4 23"/></svg>`;
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
export const btn = (act, text, icon, cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}">${icon ? ic(icon, 17) : ''}<span>${text}</span></button>`;

export function makeUI(root) {
  root.innerHTML = `<div id="fade"></div><div id="bars"><i></i><i></i></div>
  <div id="hud" aria-hidden="true"><div id="cross"><i></i></div><div id="prompt"><b></b><span></span></div><div id="toolbox"></div><div id="toasts"></div><div id="tips"></div><div id="saved">${ic('save', 15)}</div></div>
  <div id="caption" aria-live="polite"></div><div id="layers"></div><div id="resume">點一下畫面，繼續調查</div>`;
  const hud = $('#hud', root), cross = $('#cross', root), prompt = $('#prompt', root), toasts = $('#toasts', root), caption = $('#caption', root), layers = $('#layers', root), tips = $('#tips', root), fade = $('#fade', root), bars = $('#bars', root), toolbox = $('#toolbox', root), saved = $('#saved', root), resume = $('#resume', root);
  const stack = [], tipQ = []; let capTimer = 0, tipOn = false, thaw = null;
  const sfx = (n, o) => G.audio?.sfx?.(n, o), quality0 = G.state.prefs.quality;     // 這次載入時的畫質設定

  const api = {
    root, stack, hud, $, $$, ic, esc, el, btn, cinematic: false,
    /** 是否有介面正佔用滑鼠（遊戲暫停操作） */
    blocking: () => stack.length > 0 || api.cinematic,
    top: () => stack[stack.length - 1],
    find: id => stack.find(l => l.id === id),

    /* ───── 圖層 ─────
       layer({id, cls, title, tools(html), html, build(body, layer), onClose, onKey(action,e)=>true 表示已處理, esc:true, pause:true, bare, wide}) */
    layer(o) {
      if (o.id) api.find(o.id)?.close(true);
      const L = Object.assign({ esc: true, pause: true }, o);
      const box = el('section', `layer ${o.cls || ''}`); box.tabIndex = -1; box.setAttribute('role', 'dialog'); if (o.title) box.setAttribute('aria-label', o.title);
      box.innerHTML = o.bare ? (o.html || '') : `<div class="folio ${o.wide ? 'wide' : ''}"><header class="folio-head"><h2>${o.title || ''}</h2><div class="head-tools">${o.tools || ''}${o.esc === false ? '' : `<button type="button" class="ib" data-act="close" aria-label="關閉">${ic('close', 20)}</button>`}</div></header><div class="folio-body">${o.html || ''}</div></div>`;
      L.el = box; L.body = o.bare ? box : $('.folio-body', box); L.finish = [];
      L.on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); L.finish.push(() => t.removeEventListener(ev, fn, opt)); };
      const release = L.pause ? G.clock?.pause() : null, from = document.activeElement; showResume(false);
      L.close = silent => { const i = stack.indexOf(L); if (i < 0) return; stack.splice(i, 1); for (const f of L.finish) { try { f(); } catch (e) { console.error(e); } } release?.(); box.remove(); const under = stack.at(-1)?.el; under?.removeAttribute('inert'); if (under?.contains(from)) from.focus({ preventScroll: true }); if (!silent && L.sound !== false) sfx('uiclose'); L.onClose?.(); if (!stack.length && !api.cinematic && G.state.playing) api.relock(); };
      box.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const a = b.dataset.act; if (a === 'close') { L.close(); return; } if (L.actions?.[a]) { sfx('tick'); L.actions[a](b, e); } });
      stack.at(-1)?.el.setAttribute('inert', ''); stack.push(L); layers.append(box); G.input?.unlock(); api.setPrompt(null);
      try { L.build?.(L.body, L); } catch (e) { console.error(e); }
      box.focus({ preventScroll: true }); return L;
    },
    closeAll() { while (stack.length) stack.at(-1).close(true); },
    relock() { if (!G.state.playing) return; G.input.lock(); setTimeout(() => { if (!G.input.locked && !document.pointerLockElement && !G.input.dragLook && !api.blocking() && G.state.playing && !G.dev) showResume(true); }, 400); },

    /* ───── HUD ───── */
    setPrompt(t) {
      if (!t) { prompt.classList.remove('show'); cross.classList.remove('on'); return; }
      const verb = typeof t.verb === 'function' ? t.verb() : t.verb || '使用', label = typeof t.label === 'function' ? t.label() : t.label || '';
      prompt.innerHTML = `<b>E</b><span>${esc(verb)}<em>${esc(label)}</em></span>`; prompt.classList.add('show'); cross.classList.add('on');
    },
    toast(text, kind = '') { const t = el('div', 'toast ' + kind, `${kind ? ic({ item: 'key', tool: 'torch', save: 'save', warn: 'lock', time: 'clock' }[kind] || 'star', 17) : ''}<span>${esc(text)}</span>`); toasts.append(t); while (toasts.children.length > 4) toasts.firstChild.remove(); setTimeout(() => t.classList.add('out'), 3400); setTimeout(() => t.remove(), 4000); },
    /** 主角的獨白字幕 */
    caption(text, secs, who) { if (!text) { caption.classList.remove('show'); return; } caption.innerHTML = (who ? `<b>${esc(who)}</b>` : '') + `<span>${esc(text)}</span>`; caption.classList.add('show'); clearTimeout(capTimer); capTimer = setTimeout(() => caption.classList.remove('show'), (secs || 1.6 + text.length * .13) * 1000); },
    /** 只顯示一次的操作教學。前一則還在，或正在看文件與選單時，排隊等候 */
    tip(id, text) { if (!G.state.prefs.hints || G.state.S.flags['tip:' + id]) return; G.state.S.flags['tip:' + id] = 1; tipQ.push(text); nextTip(); },
    evidence(id) { const d = EVIDENCE[id], t = el('div', 'toast ev', `<small>證物　${esc(d.kind)}</small><b>${esc(d.name)}</b><em>Tab 查看</em>`); toasts.append(t); setTimeout(() => t.classList.add('out'), 4600); setTimeout(() => t.remove(), 5200); },
    star(id) { const d = STARS[id]; api.layer({ id: 'star', cls: 'starcard', bare: true, html: `<article class="star-paper"><div class="s">${ic('star', 40)}</div><small>星票　${G.story.starCount()} / 5</small><h3>${esc(d.title)}</h3><p>${esc(d.found)}</p><blockquote>${esc(d.text)}</blockquote>${btn('close', '收好', 'check', 'primary')}</article>`, onKey: a => { if (a === 'use' || a === 'enter') { api.find('star').close(); return true; } } }); },
    tools(html, hold) { toolbox.innerHTML = html || ''; toolbox.classList.toggle('show', !!html); clearTimeout(api._tt); if (html && !hold) api._tt = setTimeout(() => toolbox.classList.remove('show'), 2600); },

    /* ───── 過場 ───── */
    fade(to, secs = .6, color = '#000') { fade.style.background = color; fade.style.transition = `opacity ${secs}s ease`; void fade.offsetWidth; fade.style.opacity = to; return new Promise(r => setTimeout(r, secs * 1000)); },
    letterbox(on) { bars.classList.toggle('on', on); hud.classList.toggle('hide', on || api.cinematic); },
    cine(on) { api.cinematic = on; hud.classList.toggle('hide', on); if (on) { api.setPrompt(null); G.input.reset(); } },
    /** 時間地點字卡 */
    card(title, sub, secs = 3.2) { const c = el('div', 'timecard', `<small>${esc(sub || '')}</small><h2>${esc(title)}</h2>`); root.append(c); setTimeout(() => c.classList.add('out'), secs * 1000); setTimeout(() => c.remove(), secs * 1000 + 900); },
    hideHud(on) { hud.classList.toggle('hide', on); },

    /* ───── 通用視窗 ───── */
    confirm({ title, text, ok = '確定', cancel = '取消', danger }) { return new Promise(res => { let v = false; api.layer({ id: 'confirm', cls: 'confirm', title, html: `<p>${text}</p><div class="row">${cancel ? btn('no', cancel, '', 'quiet') : ''}${btn('yes', ok, '', danger ? 'danger' : 'primary')}</div>`, actions: { yes() { v = true; api.find('confirm').close(); }, no() { api.find('confirm').close(); } }, onClose: () => res(v), onKey: (a, e) => { if (e.code === 'Enter' && !document.activeElement?.closest('button')) { v = true; api.find('confirm').close(); return true; } } }); }); },
    choose({ title, text, options }) { return new Promise(res => { let v = null; const L = api.layer({ id: 'choose', cls: 'confirm choose', title, html: `${text ? `<p>${text}</p>` : ''}<div class="choices">${options.map((o, i) => `<button type="button" class="choice" data-act="c${i}" ${o.disabled ? 'disabled' : ''}><b>${o.label}</b>${o.note ? `<small>${o.note}</small>` : ''}</button>`).join('')}</div>`, actions: Object.fromEntries(options.map((o, i) => ['c' + i, () => { v = o.value ?? i; L.close(); }])), onClose: () => res(v) }); }); },
    /** 紙本閱讀。pages: html 字串陣列；style: paper|book|news|card|slip|type */
    document({ title = '', pages = [], style = 'paper', onClose, actions }) {
      let i = 0; const two = style === 'book', L = api.layer({ id: 'doc', cls: 'doc doc-' + style, bare: true, html: `<div class="sheet-wrap"><button type="button" class="ib pg prev" data-act="prev" aria-label="上一頁">${ic('back')}</button><article class="sheet"></article><button type="button" class="ib pg next" data-act="next" aria-label="下一頁">${ic('arrow')}</button></div><div class="doc-foot"><span></span>${btn('close', '收起', 'close', 'quiet')}</div>`, onClose, onKey: a => { if (a === 'left') { go(-1); return true; } if (a === 'right' || a === 'jump') { go(1); return true; } if (a === 'use') { if (i < pages.length - 1) go(1); else L.close(); return true; } if (a === 'rotate') { go(1); return true; } if (a === 'forward' || a === 'back') { sheet.scrollBy({ top: (a === 'back' ? .7 : -.7) * sheet.clientHeight, behavior: 'smooth' }); return true; } }, actions: { prev: () => go(-1), next: () => go(1), ...actions } });
      const sheet = $('.sheet', L.el), foot = () => { $('.doc-foot span', L.el).textContent = [pages.length > 1 ? `${i + 1} / ${pages.length}` : '', sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > 12 ? '下面還有，往下捲' : ''].filter(Boolean).join('　'); }; sheet.addEventListener('scroll', foot); const draw = () => { sheet.innerHTML = (title && i === 0 && style !== 'card' ? `<h3>${title}</h3>` : '') + pages[i]; $('.prev', L.el).style.visibility = i ? 'visible' : 'hidden'; $('.next', L.el).style.visibility = i < pages.length - 1 ? 'visible' : 'hidden'; sheet.scrollTop = 0; foot(); sheet.classList.remove('turn'); void sheet.offsetWidth; sheet.classList.add('turn'); };
      const go = d => { const n = Math.max(0, Math.min(pages.length - 1, i + d)); if (n !== i) { i = n; sfx('paper'); draw(); } }; draw(); return L;
    },
    /** 舊版的桌面機關（撥號盤、拼票、拓印……）。結果以 solve 回報 */
    instrument(id, title, mount, { state, onSolve, onClose, image, done } = {}) {
      const st = state || (G.state.S.puzzles[id] ||= {}); if (done) st.done = true; let off, solved = false;
      const L = api.layer({ id: 'instrument', cls: `tableau instrument ins-${id}`, title, html: '<div class="instrument-host"></div>', onClose: () => { try { off?.(); } catch (e) { console.error(e); } onClose?.(solved); } });
      const legacy = { sfx: n => window.NoirAudio?.sfx(n), tone: (...a) => window.NoirAudio?.tone(...a), save: () => G.state.touch(), state: st, image, solve: () => { if (solved) return; solved = true; st.done = true; G.state.touch(); sfx('clue'); onSolve?.(L); } };
      const m = window[mount]; if (!m) { console.error('缺少機關', mount); L.close(); return; } off = m(id, $('.instrument-host', L.el), legacy); return L;
    },

    /* ───── 標題、暫停、設定 ───── */
    title() {
      api.closeAll(); const has = !!G.state.peek('auto'), m = G.state.meta;
      const L = api.layer({ id: 'title', cls: 'titlescreen', bare: true, esc: false, pause: false, sound: false, html: `<div class="t-scrim"></div><div class="theatre-id">${CREST}<span>銀 星 大 戲 院<small>SILVER STAR CINEMA</small></span></div>
      <div class="billing"><div class="billing-top"><span>霧 港</span><i></i><span>1 9 6 8</span></div><h1><img src="assets/logo.webp" alt="雨幕之後"></h1><div class="subtitle">AFTER THE CURTAIN</div>
      <nav>${has ? `<button type="button" class="start" data-act="go"><i></i><span>繼續調查</span><i></i></button><p class="save-line">${savedLine(G.state.peek('auto'))}</p>` : `<button type="button" class="start" data-act="new"><i></i><span>開始調查</span><i></i></button>`}
      <div class="t-more">${has ? btn('new', '重新開始', 'undo', 'quiet') : ''}${btn('load', '讀取', 'load', 'quiet')}${btn('settings', '設定', 'settings', 'quiet')}${btn('keys', '操作', 'help', 'quiet')}${m.endings.length ? btn('archive', `結局 ${m.endings.length} / ${Object.keys(ENDINGS).length}`, 'film', 'quiet') : ''}</div></nav></div>
      <div class="t-foot"><span>戴上耳機，關掉房間的燈。</span><a href="classic.html" class="btn quiet">${ic('ticket', 16)}<span>經典版與《藍月夜車》</span></a></div>`,
        actions: { go: () => api.onContinue(), new: async () => { if (has && !await api.confirm({ title: '重新開始', text: '自動存檔會被新的調查取代。手動存檔和看過的結局會保留。', ok: '重新開始', danger: true })) return; api.onNew(); }, load: () => api.saves('load'), settings: () => api.settings(), keys: () => api.manual(), archive: () => api.onArchive() } });
      return L;
    },
    pause() {
      if (api.find('pause')) return; sfx('uiopen'); const pro = !!G.prologue?.active;
      const L = api.layer({ id: 'pause', cls: 'pausemenu', title: '暫停', tools: pro ? '' : `<span class="p-time">${ic('clock', 16)} ${fmt(G.state.S.time)}</span>`, html: `<div class="p-list">${btn('close', pro ? '繼續看序幕' : '繼續調查', 'arrow', 'primary')}${pro ? btn('skip', '略過序幕', 'check') : btn('save', '存檔', 'save')}${btn('load', '讀取', 'load')}${btn('settings', '設定', 'settings')}${btn('keys', '操作說明', 'help')}${pro ? '' : G.state.S.flags.ended ? btn('report', '結案報告', 'file') : btn('hint', '要一點方向', 'hint')}${btn('quit', '回到標題', 'back', 'quiet')}</div>${pro ? '' : `<p class="sub p-where">${esc(place(G.world.current))}　·　證物 ${G.story.count()}　·　星票 ${G.story.starCount()} / 5</p>`}`,
        onKey: a => { if (a === 'pause') { L.close(); return true; } }, actions: { skip: () => { L.close(); G.prologue.skip(); }, save: () => api.saves('save'), load: () => api.saves('load'), settings: () => api.settings(), keys: () => api.manual(), hint: () => api.hint(), report: () => G.finale.report(), quit: async () => { if (await api.confirm({ title: '回到標題', text: '目前進度會先自動存檔。', ok: '回到標題' })) { G.state.save('auto'); api.onQuit(); } } } });
    },
    hint() { const [a, b] = G.story.hint(); const L = api.layer({ id: 'hint', cls: 'confirm hints', title: '要一點方向', html: `<p class="h1">${esc(a)}</p><p class="h2" hidden>${esc(b)}</p><div class="row">${btn('more', '再具體一點', 'hint')}${btn('close', '我自己想', '', 'primary')}</div>`, actions: { more: t => { $('.h2', L.el).hidden = false; t.remove(); G.state.S.stats.hints = (G.state.S.stats.hints || 0) + 1; G.state.touch(); } } }); },
    saves(mode) {
      const slots = G.state.slots(), L = api.layer({ id: 'saves', cls: 'saves', title: mode === 'save' ? '存檔' : '讀取', html: `<div class="slots">${slots.map(s => mode === 'save' && s.id === 'auto' ? '' : `<div class="slot"><button type="button" class="slot-main" data-act="s${s.id}" ${mode === 'load' && !s.data ? 'disabled' : ''}><small>${s.id === 'auto' ? '自動存檔' : '存檔 ' + s.id}</small><b>${s.data ? savedLine(s.data) : s.bad ? '存檔損毀，無法讀取' : '空白'}</b>${s.data ? `<em>${new Date(s.data.saved).toLocaleString('zh-TW', { hour12: false })}</em>` : ''}</button></div>`).join('')}</div><div class="row">${btn('export', '匯出檔案', 'save', 'quiet')}${btn('import', '匯入檔案', 'load', 'quiet')}</div><p class="sub">進度存在這個瀏覽器裡。換裝置前可以先匯出。</p>`,
        actions: { ...Object.fromEntries(slots.map(s => ['s' + s.id, async () => { if (mode === 'save') { if (s.data && !await api.confirm({ title: '覆蓋存檔', text: `存檔 ${s.id} 已有進度，要覆蓋嗎？` })) return; const ok = G.state.save(s.id); api.toast(ok ? '已存檔' : '瀏覽器空間不足，無法存檔。可以先匯出檔案。', ok ? 'save' : 'warn'); L.close(); } else { if (G.state.playing && !await api.confirm({ title: '讀取存檔', text: '從那個時候重新開始。現在的進度如果還沒存檔，會找不回來。', ok: '讀取' })) return; L.close(true); api.onLoad(s.id); } }])),
          export: () => { const d = G.state.playing ? G.state.exportText() : JSON.stringify(G.state.peek('auto') || {}); if (d.length < 20) { api.toast('還沒有進度可以匯出。', 'warn'); return; } const u = URL.createObjectURL(new Blob([d], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = '雨幕之後-調查進度.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 3e4); },
          import: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { if (!f.files[0]) return; try { const d = JSON.parse(await f.files[0].text()); if (!valid(d)) throw 0; if (G.state.playing && !await api.confirm({ title: '匯入進度', text: '改從檔案裡的進度繼續。現在的進度如果還沒存檔，會找不回來。', ok: '匯入' })) return; G.state.adopt(d); api.onAdopt(); } catch { api.toast('這個檔案不是有效的進度。', 'warn'); } }; f.click(); } } });
    },
    settings() {
      const p = G.state.prefs, d = defaultPrefs();
      const range = (k, name, min, max, step, show, note) => `<label class="opt"><span>${name}${note ? `<small>${note}</small>` : ''}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${p[k]}"><output>${show(p[k])}</output></label>`;
      const sw = (k, name, note) => `<label class="opt sw"><span>${name}${note ? `<small>${note}</small>` : ''}</span><input type="checkbox" data-k="${k}" ${p[k] ? 'checked' : ''}><i></i></label>`;
      const sel = (k, name, opts, note) => `<label class="opt"><span>${name}${note ? `<small>${note}</small>` : ''}</span><select data-k="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(p[k]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
      const pc = v => Math.round(v * 100) + '%', shows = { sensitivity: v => (+v).toFixed(2), fov: v => v + '°', bob: pc, smoothing: pc, music: pc, effects: pc, brightness: pc };
      const L = api.layer({ id: 'settings', cls: 'settings', title: '設定', html: `<div class="opts"><h4>視角與操作</h4>${range('sensitivity', '滑鼠靈敏度', .2, 3, .05, shows.sensitivity)}${range('fov', '視野角度', 60, 100, 1, shows.fov)}${range('bob', '鏡頭晃動', 0, 1, .05, shows.bob)}${range('smoothing', '鏡頭平滑', 0, 1, .05, shows.smoothing)}${sw('invertY', '上下反轉')}${sw('crouchToggle', '蹲下採切換', '關閉後需按住 X 或 Ctrl')}
      <h4>聲音</h4>${range('music', '配樂', 0, 1, .05, shows.music)}${range('effects', '環境與音效', 0, 1, .05, shows.effects)}${sw('mute', '靜音')}
      <h4>畫面</h4>${sel('quality', '畫質', [['auto', '自動'], ['high', '高'], ['medium', '中'], ['low', '低']], '重新載入後生效')}<div class="row opt-re" ${p.quality === quality0 ? 'hidden' : ''}>${btn('reload', '重新載入並套用畫質', 'undo')}</div>${range('brightness', '亮度', .6, 1.8, .05, shows.brightness)}${sw('large', '放大介面文字')}${sw('reduced', '減少動態效果')}
      <h4>調查</h4>${sel('timeScale', '時間流速', [['4', '標準（4 倍）'], ['2', '從容（2 倍）'], ['1', '與現實同步'], ['0', '停在這一刻']], '天亮時，早班渡輪會離港')}${sw('subtitles', '顯示環境字幕')}${sw('hints', '顯示操作教學')}</div><div class="row">${btn('reset', '恢復預設', 'undo', 'quiet')}</div>`,
        onClose: () => G.state.savePrefs(), actions: { reset: () => { Object.assign(p, d); apply(); L.close(true); api.settings(); }, reload: () => { G.state.savePrefs(); if (G.state.playing) G.state.save('auto'); G.reboot(G.state.playing ? 'load:auto' : 'title'); } }, build(b, l) { l.on(b, 'change', () => G.state.savePrefs()); l.on(b, 'input', e => { const t = e.target, k = t.dataset.k; if (!k) return; p[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' || k === 'timeScale' ? +t.value : t.value; if (shows[k]) t.nextElementSibling.textContent = shows[k](p[k]); apply(); if (k === 'quality') $('.opt-re', b).hidden = p.quality === quality0; }); } });
      const apply = () => { document.documentElement.classList.toggle('large', p.large); document.documentElement.classList.toggle('reduced', p.reduced); G.audio?.volumes?.(); G.bus.emit('prefs', p); };
    },
    applyPrefs() { const p = G.state.prefs; document.documentElement.classList.toggle('large', p.large); document.documentElement.classList.toggle('reduced', p.reduced); },
    manual() {
      const k = (a, b) => `<div><kbd>${a}</kbd><span>${b}</span></div>`;
      api.layer({ id: 'manual', cls: 'manual', title: '操作說明', html: `<div class="keymap"><section><h4>移動</h4>${k('W A S D', '移動')}${k('滑鼠', '環顧四周')}${k('Shift', '奔跑')}${k('X／Ctrl', '蹲下')}${k('空白鍵', '跳、翻越、爬上')}</section><section><h4>互動</h4>${k('E', '開門、拿取、交談')}${k('左鍵', '操作；按住可推拉抽屜與門')}${k('右鍵', '仔細觀察、拉近視線')}${k('滾輪', '拉近拉遠、切換工具')}${k('R', '旋轉手上的物品')}</section><section><h4>工具</h4>${k('F', '手電筒')}${k('C', '相機')}${k('1 – 7', '調查工具')}${k('G', '收起工具')}</section><section><h4>調查</h4>${k('Tab', '隨身證物')}${k('J', '筆記')}${k('M', '地圖')}${k('Q', '推理板')}${k('K', '現場重建')}${k('Esc', '暫停')}</section></div><p class="sub">沒有任何標記會告訴妳該去哪裡。看不懂的時候，蹲下來、把燈關掉、換一個角度再看一次。妳隨時可以在暫停選單要一點方向。</p>` });
    },
    /** 委託信（沿用原版文字） */
    letter(onClose) { return api.document({ style: 'letter', pages: [`<div class="between"><small>銀星大戲院</small><time>${LETTER.date}</time></div><h3>${LETTER.to}</h3><p class="big">${LETTER.body.join('<br>')}</p><p>${LETTER.ps}</p><footer>${LETTER.sign}</footer>`], onClose }); },
    onContinue() { }, onNew() { }, onLoad() { }, onAdopt() { }, onQuit() { }, onArchive() { },
  };
  const place = z => { const g = ZONES[z?.id]?.group || ''; return [g !== z?.name && g, z?.name].filter(Boolean).join('　'); };     // 實際區域的 group 是模型節點，地名要查座標表
  function savedLine(s) { return `${fmt(s.time)}　·　${Object.keys(s.ev).length} 件證物`; }
  /** 滑鼠還沒鎖定：蓋上提示，遊戲時間也停著等 */
  function showResume(on) { resume.classList.toggle('show', on); if (on) thaw ||= G.clock.pause(); else { thaw?.(); thaw = null; } }
  function nextTip() {
    if (tipOn || !tipQ.length) return; tipOn = true; if (stack.length || api.cinematic) { setTimeout(() => { tipOn = false; nextTip(); }, 400); return; }
    const t = tipQ.shift(); tips.innerHTML = `<div>${ic('hint', 18)}<span>${t}</span></div>`; tips.classList.add('show'); let left = clamp(3600 + t.replace(/<[^>]+>/g, '').length * 130, 5500, 11000);
    const run = () => { if (!stack.length && !api.cinematic) left -= 200; if (left > 0) { setTimeout(run, 200); return; } tips.classList.remove('show'); setTimeout(() => { tipOn = false; nextTip(); }, 700); }; setTimeout(run, 200);     // 開著選單的時間不算
  }
  /* 選單的鍵盤操作：方向鍵（或 WASD）移動焦點，E 等同按下；Tab、Enter、空白鍵用瀏覽器原本的行為 */
  const MENUS = new Set(['title', 'pause', 'saves', 'settings', 'manual', 'confirm', 'choose', 'hint', 'star']);
  function menuKey(L, a) {
    if (!MENUS.has(L.id)) return false; const f = document.activeElement, d = { forward: -1, left: -1, back: 1, right: 1 }[a];
    if (a === 'use') { if (!f?.matches('button,a') || !L.el.contains(f)) return false; f.click(); return true; }
    if (!d) return false; const all = $$('.btn:not(:disabled),.start,.slot-main:not(:disabled),.choice:not(:disabled),input,select', L.el).filter(x => x.getClientRects().length); if (!all.length) return false;
    const i = all.indexOf(f), n = all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length]; n.focus(); n.scrollIntoView({ block: 'nearest' }); return true;
  }

  G.bus.on('focus', t => api.setPrompt(t));
  G.bus.on('use', () => setTimeout(() => { if (!api.blocking()) api.setPrompt(G.interact.focus); }, 60));
  G.bus.on('openable', () => setTimeout(() => { if (!api.blocking()) api.setPrompt(G.interact.focus); }, 60));
  G.bus.on('saved', ({ slot, ok }) => { if (slot === 'auto') { saved.classList.add('show'); setTimeout(() => saved.classList.remove('show'), 1400); } if (!ok && slot === 'auto') api.toast('瀏覽器空間不足，自動存檔失敗。請從暫停選單匯出進度。', 'warn'); });
  G.bus.on('uikey', ({ action, e }) => { const L = stack.at(-1); if (!L) return; if (L.onKey?.(action, e) || menuKey(L, action)) { e.preventDefault(); return; } if (action === 'pause' && e.code === 'Escape' && L.esc !== false) { e.preventDefault(); L.close(); } });
  window.addEventListener('keydown', e => { const L = stack.at(-1); if (L && e.code === 'Enter' && !e.repeat) L.onKey?.('enter', e); });
  G.bus.on('press:pause', () => { if (!api.blocking() && G.state.playing) { G.input.unlock(); api.pause(); } });
  G.bus.on('lostlock', () => { if (G.state.playing && !api.blocking()) api.pause(); });
  G.bus.on('lockfallback', () => { showResume(false); api.toast('瀏覽器不允許鎖定滑鼠，改為按住左鍵拖曳轉動視角。', 'warn'); });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) showResume(false); });
  resume.addEventListener('click', () => { if (api.blocking() || document.pointerLockElement) showResume(false); else G.input.lock(); });
  /* 沒有鎖定滑鼠的環境（按住拖曳）：切到別的視窗時也要自動暫停 */
  window.addEventListener('blur', () => { if (!G.dev && G.state.playing && G.input.dragLook && !api.blocking()) api.pause(); });
  return api;
}
