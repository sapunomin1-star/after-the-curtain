// 公事包：隨身、地圖、筆記、相簿、推理板共用的外殼、材質、縮圖、卡片樣式、拖曳與鍵盤焦點。
import { G, esc, rng, clamp } from '../core/g.js';
import { ic, el, $, $$ } from './ui.js';
import { ZONES } from '../world/layout.js';
import { EVIDENCE, ITEMS, TOOLS, PEOPLE, CLAIMS, STARS, fmt } from '../story/data.js';

export { G, esc, ic, el, $, $$, fmt, clamp, rng, EVIDENCE, ITEMS, TOOLS, PEOPLE, CLAIMS, STARS };
export const sfx = (n, o) => G.audio?.sfx?.(n, o);
export const reduced = () => !!G.state.prefs.reduced;
/** 公事包自己的存檔欄位（地圖圖釘、上次停留的頁、已看過的筆記數…） */
export const J = () => (G.state.S.journal ||= { tab: 'bag', pins: [], map: null, noteSeen: 0, group: 'time' });
export const KIND_ICON = { 物證: 'clue', 文件: 'file', 影像: 'film', 聲音: 'sound', 證詞: 'people', 勘查: 'eye' };
/** 紙上的按鈕 */
export const pb = (act, text, icon, cls = '', attr = '') => `<button type="button" class="pb ${cls}" data-do="${act}" ${attr}>${icon ? ic(icon, 16) : ''}<span>${text}</span></button>`;

/* ───────── 程序材質 ───────── */
export const TX = {};
function tex(name, n, paint, seed) {
  const c = document.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d'), n, rng(seed)); TX[name] = c;
  c.toBlob(b => document.documentElement.style.setProperty('--tx-' + name, `url(${URL.createObjectURL(b)})`));
}
const pixels = (x, n, f) => { const im = x.createImageData(n, n), d = im.data; for (let i = 0, p = 0; i < n * n; i++, p += 4) { const v = f(i % n, i / n | 0); d[p] = v[0]; d[p + 1] = v[1]; d[p + 2] = v[2]; d[p + 3] = v[3]; } x.putImageData(im, 0, 0); };
/** 可無縫拼接的平滑雜訊 */
const smoothNoise = (r, g) => { const a = Float32Array.from({ length: g * g }, r); return (u, v) => { u *= g; v *= g; const i = u | 0, j = v | 0, s = u - i, t = v - j, S = s * s * (3 - 2 * s), T = t * t * (3 - 2 * t), q = (a_, b_) => a[(b_ % g) * g + a_ % g]; return (q(i, j) * (1 - S) + q(i + 1, j) * S) * (1 - T) + (q(i, j + 1) * (1 - S) + q(i + 1, j + 1) * S) * T; }; };
/** 線段跨越邊界時補畫另一側，讓貼圖能連續 */
const wrap = (x, n, fn) => { for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { x.save(); x.translate(ox, oy); fn(); x.restore(); } };
export function makeTextures() {
  if (TX.leather) return;
  tex('leather', 256, (x, n, r) => { // 皮革：細胞狀顆粒，由左上打光
    const g = 30, s = n / g, P = Array.from({ length: g * g }, () => [r(), r()]), H = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const cx = i / s | 0, cy = j / s | 0; let a = 99, b = 99; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const [u, v] = P[((cy + q + g) % g) * g + (cx + p + g) % g], d = Math.hypot((cx + p + u) * s - i, (cy + q + v) * s - j); if (d < a) { b = a; a = d; } else if (d < b) b = d; } H[j * n + i] = Math.min(1, (b - a) / 3.4); }
    pixels(x, n, (i, j) => { const h = H[j * n + i], l = h - H[((j + 1) % n) * n + (i + 1) % n], v = l * .5 + (h - .8) * .28 + (r() - .5) * .05; return v > 0 ? [255, 244, 214, v * 120] : [0, 8, 8, -v * 210]; });
  }, 71);
  tex('paper', 440, (x, n, r) => { // 紙：雲狀斑與纖維
    const a = smoothNoise(r, 7), b = smoothNoise(r, 26), c = smoothNoise(r, 124); pixels(x, n, (i, j) => { const u = i / n, v = j / n, k = .5 + (a(u, v) - .5) * .3 + (b(u, v) - .5) * .3 + (c(u, v) - .5) * .24 + (r() - .5) * .24; return k > .5 ? [122, 88, 44, (k - .5) * 105] : [255, 250, 232, (.5 - k) * 120]; });
    for (let i = 0; i < 480; i++) { const X = r() * n, Y = r() * n, A = r() * 7, L = 3 + r() * 9, w = r(); wrap(x, n, () => { x.strokeStyle = w > .5 ? 'rgba(96,66,30,.10)' : 'rgba(255,252,240,.22)'; x.lineWidth = .7; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(A) * L, Y + Math.sin(A) * L, X + Math.cos(A + .7) * L * 1.7, Y + Math.sin(A + .7) * L * 1.7); x.stroke(); }); }
  }, 23);
  tex('felt', 256, (x, n, r) => { // 絨布：短纖維
    const a = smoothNoise(r, 6); pixels(x, n, (i, j) => { const k = a(i / n, j / n) - .5 + (r() - .5) * .9; return k > 0 ? [205, 232, 214, k * 26] : [0, 0, 0, -k * 74]; });
    for (let i = 0; i < 1500; i++) { const X = r() * n, Y = r() * n, A = r() * 6.3, L = 2 + r() * 5, w = r(); wrap(x, n, () => { x.strokeStyle = w > .55 ? 'rgba(200,226,206,.055)' : 'rgba(0,0,0,.13)'; x.lineWidth = .8; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(A) * L, Y + Math.sin(A) * L); x.stroke(); }); }
  }, 47);
  tex('cork', 384, (x, n, r) => { // 軟木
    const a = smoothNoise(r, 7), b = smoothNoise(r, 44), c = smoothNoise(r, 120); pixels(x, n, (i, j) => { const k = a(i / n, j / n) * .34 + b(i / n, j / n) * .36 + c(i / n, j / n) * .3 + (r() - .5) * .14, m = .66 + k * .62; return [112 * m, 77 * m, 46 * m, 255]; });
    for (let i = 0; i < 520; i++) { const X = r() * n, Y = r() * n, R = .8 + r() * r() * 5, d = r(), A = r() * 3, q = .45 + r() * .5, pts = Array.from({ length: 7 }, () => .65 + r() * .6); wrap(x, n, () => { x.save(); x.translate(X, Y); x.rotate(A); x.scale(1, q); x.fillStyle = d > .62 ? `rgba(190,142,92,${.12 + d * .16})` : `rgba(38,20,8,${.16 + d * .34})`; x.beginPath(); for (let k = 0; k < 7; k++) { const t = k / 7 * 6.283; x[k ? 'lineTo' : 'moveTo'](Math.cos(t) * R * pts[k], Math.sin(t) * R * pts[k]); } x.fill(); x.restore(); }); }
  }, 91);
}

/* ───────── 縮圖與圖像 ───────── */
let models = null, modelsReady = null;
/** 物件模型表（src/props/models.js）。沒有時改用場景登錄的模型 */
export const loadModels = () => (modelsReady ||= import('../props/models.js').then(m => (models = m.MODELS || m.default || {}), () => (models = {})));
export const modelOf = id => { const m = models?.[id.replace(/^tool-/, '')], w = G.world.models[id]; return m?.build ? m : w?.build ? w : null; };
const jobs = [], got = new Map(); let running = false;
const seen = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
function work() { let i = jobs.findIndex(q => q.big && q.slot.isConnected); if (i < 0) i = jobs.findIndex(q => q.slot.isConnected && seen(q.slot)); const j = jobs.splice(Math.max(0, i), 1)[0]; if (!j) { running = false; return; } if (j.slot.isConnected) { try { put(j.slot, shoot(j.id, j.big)); } catch (e) { console.error('縮圖', j.id, e); } } requestAnimationFrame(work); }
function shoot(id, big) { const k = id + (big ? '@L' : ''); if (got.has(k)) return got.get(k); const m = modelOf(id), rot = m?.rot || m?.inspect?.rot; let u = ''; if (m) u = G.inspect.thumb('m:' + k.replace(/^tool-/, ''), m.build, { ...(big ? { w: 520, h: 390 } : { w: 240, h: 180 }), ...(rot ? { rot } : {}) }) || ''; got.set(k, u); return u; }
function put(slot, url) { if (!url) return; const i = new Image(); i.alt = ''; i.draggable = false; i.src = url; slot.replaceChildren(i); slot.classList.add('ok'); }
/** 把 root 內所有 [data-thumb] 補上 3D 縮圖（一格一張，避免卡頓） */
export function fillThumbs(root) { loadModels().then(() => { for (const s of $$('[data-thumb]', root)) { const id = s.dataset.thumb, big = s.hasAttribute('data-big'); s.removeAttribute('data-thumb'); const k = id + (big ? '@L' : ''); if (got.has(k)) put(s, got.get(k)); else jobs.push({ slot: s, id, big }); } if (!running && jobs.length) { running = true; requestAnimationFrame(work); } }); }
const COP = `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="#2b2118"/><circle cx="76" cy="20" r="30" fill="#8a5c2c" opacity=".35"/><path d="M8 100c2-22 16-29 30-32l12 8 12-8c14 3 28 10 30 32z" fill="#1d2b33"/><path d="M38 68l12 10 12-10-4 32H42z" fill="#c9bda0"/><path d="M47 77h6l3 23H44z" fill="#141c22"/><path d="M35 44c0 18 6 30 15 30s15-12 15-30z" fill="#a5774f"/><path d="M50 74c9 0 15-12 15-30h-9c0 14-2 24-6 30z" fill="#7a5333"/><path d="M27 40c3-15 12-21 23-21s20 6 23 21c-14-5-32-5-46 0z" fill="#22333c"/><path d="M29 40c12-6 30-6 42 0l-2 6c-11-4-27-4-38 0z" fill="#0f181d"/><path d="M31 45c11-4 27-4 38 0-5 3-9 4-19 4s-14-1-19-4z" fill="#070c0f"/><path d="M50 23l1.700 4 4.300.3-3.300 2.700 1.100 4.200-3.800-2.300-3.800 2.300 1.100-4.200-3.300-2.700 4.300-.3z" fill="#d9b06a"/><path d="M39 54h9v5h-9zM52 54h9v5h-9zM48 56h4" fill="none" stroke="#2a1c12" stroke-width="1.300"/><path d="M44 67q6 2.500 12 0" stroke="#4e2f1c" stroke-width="1.600" fill="none"/><path d="M20 82l10-3 1 3-10 3z" fill="#d9b06a"/></svg>`;
/** 人物肖像（正方形） */
export function portrait(id, cls = '') { const p = PEOPLE[id]; if (!p?.art) return `<span class="pt ${cls}">${COP}</span>`; const [u, [x, y, w, h]] = p.art, px = w < 1 ? x / (1 - w) * 100 : 0, py = h < 1 ? y / (1 - h) * 100 : 0; return `<span class="pt ${cls}" style="background-image:url(${u});background-size:${100 / w}% ${100 / h}%;background-position:${px.toFixed(2)}% ${py.toFixed(2)}%"></span>`; }
const FACE = { lu: 'lu', gao: 'gao', shen: 'shen', man: 'man' };     // 證詞類證物以說話的人代表
/** 證物、物品、工具的圖像槽 */
export function picture(k, id, big) {
  if (k === 'ev' && FACE[id]) return portrait(id, 'th');
  const icon = k === 'ev' ? KIND_ICON[EVIDENCE[id]?.kind] : k === 'tool' ? { magnifier: 'zoom', camera: 'camera', uv: 'uv', powder: 'print', luminol: 'drop', recorder: 'mic', scope: 'scope', torch: 'torch' }[id] : k === 'star' ? 'star' : 'key';
  return `<span class="th" ${k === 'star' ? '' : `data-thumb="${k === 'tool' ? 'tool-' + id : id}"`} ${big ? 'data-big' : ''}>${ic(icon, big ? 64 : 34)}</span>`;
}

/* ───────── 資料查詢 ───────── */
export const photo = id => G.state.S.photos.find(p => String(p.id) === String(id));
export const noteKey = n => n.id || 'n' + n.t.toFixed(0) + n.text.length;
export const note = key => G.state.S.notes.find(n => noteKey(n) === key);
/** 這個人是否已經出現在調查裡（信與開場提過的兩人一開始就知道） */
export function known(id) {
  const S = G.state.S, P = PEOPLE[id]; if (!P) return false; if (id === 'shen' || id === 'gao' || S.flags['met:' + id]) return true;
  if (Object.keys(S.npc[id]?.asked || {}).length || Object.keys(S.claims).some(c => CLAIMS[c]?.who === id)) return true;
  return S.notes.some(n => n.text.includes(P.name)) || Object.keys(S.ev).some(e => { const d = EVIDENCE[e]; return d && (d.name + d.src + d.desc).includes(P.name); });
}
export const zoneName = id => G.world.zone(id)?.name || ZONES[id]?.name || '';
/** 任一種卡片的標題與內文。k：ev 證物、item 物品、who 人物、photo 照片、note 筆記、claim 證詞、text 手寫 */
export function info(k, ref, text) {
  const S = G.state.S;
  if (k === 'ev') { const d = EVIDENCE[ref]; return { title: d?.name || ref, sub: d?.kind || '', body: d?.desc || '', ok: !!S.ev[ref] }; }
  if (k === 'item') { const d = ITEMS[ref]; return { title: d?.name || ref, sub: '隨身物品', body: d?.desc || '', ok: true }; }
  if (k === 'who') { const d = PEOPLE[ref]; return { title: d.name, sub: d.job, body: d.tag, ok: true }; }
  if (k === 'photo') { const p = photo(ref); return { title: p?.note || (p ? `${zoneName(p.zone) || '照片'}　${fmt(p.t)}` : '照片'), sub: '照片', body: '', ok: !!p, photo: p }; }
  if (k === 'claim') { const c = CLAIMS[ref]; return { title: PEOPLE[c.who].name, sub: S.claims[ref]?.state === 'broken' ? '說法已改口' : '說過的話', body: `「${c.text}」`, ok: true, who: c.who, broken: S.claims[ref]?.state === 'broken' }; }
  if (k === 'note') { const n = note(ref); return { title: n?.src || '筆記', sub: n ? fmt(n.t) : '', body: n?.text || text || '', ok: true }; }
  return { title: '', sub: '', body: text || '', ok: true };
}

/* ───────── 拖曳、焦點 ───────── */
/** 統一的拖曳：超過門檻才算拖，否則視為點擊 */
export function drag(e, { start, move, end, click, slop = 4, cursor }) {
  const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let on = false, lx = x0, ly = y0;
  const mv = ev => { if (ev.pointerId !== id) return; if (!on) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < slop) return; on = true; if (cursor) document.documentElement.style.setProperty('cursor', cursor); if (start?.(ev) === false) { off(); return; } } move?.(ev, ev.clientX - lx, ev.clientY - ly, ev.clientX - x0, ev.clientY - y0); lx = ev.clientX; ly = ev.clientY; };
  const up = ev => { if (ev.pointerId !== id) return; off(); if (on) end?.(ev, ev.type !== 'pointercancel'); else if (ev.type === 'pointerup') click?.(ev); };
  const off = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); document.documentElement.style.removeProperty('cursor'); };
  addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
}
/** 跟著游標的浮影 */
export function ghost(html, cls = '') { const g = el('div', 'cs-ghost ' + cls, html); (cur?.L.el || document.body).append(g); return { el: g, at(x, y) { g.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(-2deg)`; }, drop() { g.remove(); }, back(rect) { if (!rect || reduced()) { g.remove(); return; } g.style.transition = 'transform .22s ease-in,opacity .22s'; g.style.transform = `translate(${rect.left + rect.width / 2}px,${rect.top + rect.height / 2}px) translate(-50%,-50%) scale(.6)`; g.style.opacity = 0; setTimeout(() => g.remove(), 230); } }; }
export const inside = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
const FOCUS = 'button:not(:disabled),[tabindex="0"],input:not([type=hidden]),textarea,select';
/** 方向鍵移動焦點：找該方向上最近的可操作元素 */
export function navFocus(root, dx, dy) {
  const a = document.activeElement, list = $$(FOCUS, root).filter(x => x !== a && x.offsetParent !== null && x.getClientRects().length);
  if (!list.length) return false; if (!root.contains(a) || a === root) { const f = $('[data-first]', root) || list[0]; f.focus(); f.scrollIntoView({ block: 'nearest' }); return true; }
  const c = r => [r.left + r.width / 2, r.top + r.height / 2], ar = a.getBoundingClientRect(), [ax, ay] = c(ar); let best = null, bs = 1e9;
  for (const x of list) { const r = x.getBoundingClientRect(), [bx, by] = c(r), p = dx ? (bx - ax) * dx : (by - ay) * dy; if (p < 3) continue; const gap = dx ? Math.max(0, r.top - ar.bottom, ar.top - r.bottom) + Math.abs(by - ay) * .3 : Math.max(0, r.left - ar.right, ar.left - r.right) + Math.abs(bx - ax) * .3, s = p + gap * 3; if (s < bs) { bs = s; best = x; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; } return false;
}
const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
/** 一行中文輸入：輸入法選字中的 Enter 不算送出 */
export function lineInput(input, commit) { input.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); input.blur(); } e.stopPropagation(); }); input.addEventListener('blur', () => commit(input.value.trim())); }

/* ───────── 外殼 ───────── */
export const TABS = [['bag', '隨身', 'Tab'], ['map', '地圖', 'M'], ['notes', '筆記', 'J'], ['photos', '相簿', ''], ['board', '推理板', 'Q']];
const KEYTAB = { bag: 'bag', map: 'map', journal: 'notes', board: 'board' }, panes = new Map(); let cur = null, dirty = false;
/** 登記一頁：{ mount(host, ctx, arg) → { refresh(), go(arg), onKey(action,e), destroy() } } */
export const registerPane = (id, def) => { panes.set(id, def); };
export const caseOpen = () => cur;
export const closeCase = () => cur?.L.close();
/** 打開公事包到某一頁；已開著就換頁 */
export function openCase(id = J().tab, arg) {
  if (!panes.has(id)) id = 'bag'; if (cur) { if (cur.id === id) cur.pane?.go?.(arg); else show(id, arg); return cur.L; }
  if (!G.state.playing) return null; makeTextures();
  const L = G.ui.layer({
    id: 'case', cls: 'cs', bare: true, title: '公事包', html: `<div class="cs-desk"></div><div class="cs-case"><i class="cs-stitch"></i><i class="cs-corner a"></i><i class="cs-corner b"></i><i class="cs-corner c"></i><i class="cs-corner d"></i>
    <header class="cs-top"><nav class="cs-tabs" role="tablist">${TABS.filter(t => panes.has(t[0])).map(([k, n, key]) => `<button type="button" role="tab" class="cs-tab" data-tab="${k}"><span>${n}</span>${key ? `<kbd>${key}</kbd>` : ''}<i class="dot"></i></button>`).join('')}</nav><div class="cs-tools"></div><time class="cs-time">${G.clock.text()}</time><button type="button" class="ib cs-close" data-act="close" aria-label="收起公事包">${ic('close', 20)}</button></header>
    <div class="cs-body"></div></div>`,
    onKey: (a, e) => key(a, e), onClose: () => { unmount(); clearTimeout(cur?.hold); G.render.hold = false; cur = null; G.bus.emit('caseclose'); },
  });
  cur = { L, id: null, pane: null }; sfx('uiopen');
  L.on(L.el, 'click', e => { const t = e.target.closest('[data-tab]'); if (t) show(t.dataset.tab); }); L.on(L.el, 'contextmenu', e => e.preventDefault());
  L.on(window, 'resize', () => cur?.pane?.resize?.()); cur.hold = setTimeout(() => { if (cur && !cur.away) G.render.hold = true; }, 420);   // 桌面完全遮住場景後，暫停背後的 3D 繪圖
  show(id, arg, true); return L;
}
function unmount() { if (!cur) return; try { cur.pane?.destroy?.(); } catch (e) { console.error(e); } for (const f of cur.off || []) f(); cur.off = []; cur.pane = null; }
function show(id, arg, first) {
  if (!first) sfx('paper'); if (document.activeElement && cur.L.el.contains(document.activeElement)) document.activeElement.blur?.(); unmount(); cur.id = id; J().tab = id;
  for (const t of $$('.cs-tab', cur.L.el)) { const on = t.dataset.tab === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); }
  const body = $('.cs-body', cur.L.el), tools = $('.cs-tools', cur.L.el), host = el('div', `cs-pane p-${id}`); tools.innerHTML = ''; body.replaceChildren(host); const off = cur.off = [];
  const ctx = { L: cur.L, host, tools, away, on(t, ev, fn, o) { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); }, bus(ev, fn) { off.push(G.bus.on(ev, fn)); },
    /** 以 data-do 屬性分派按鈕 */
    acts(map) { for (const r of [host, tools]) ctx.on(r, 'click', e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const f = map[b.dataset.do]; if (f) { if (!b.dataset.quiet) sfx('tick', { vol: .6 }); f(b, e); } }); } };
  cur.pane = panes.get(id).mount(host, ctx, arg) || {}; dots(); if (!typing()) cur.L.el.focus({ preventScroll: true });
}
/** 分頁上的小紅點：還沒看過的東西 */
function dots() { if (!cur) return; const S = G.state.S, un = { bag: Object.values(S.ev).some(e => !e.seen) || Object.values(S.items).some(e => !e.seen), notes: S.notes.length > J().noteSeen && cur.id !== 'notes' }; for (const t of $$('.cs-tab', cur.L.el)) t.classList.toggle('new', !!un[t.dataset.tab] && t.dataset.tab !== cur.id); }
/** 暫時收起公事包（3D 檢視時讓出畫面） */
export function away(on) { if (!cur) return; cur.away = on; cur.L.el.classList.toggle('away', on); G.render.hold = !on; }
function key(a, e) {
  if (typing()) { if (a === 'pause') { if (!(e.isComposing || e.keyCode === 229)) document.activeElement.blur(); return true; } return false; }
  if (KEYTAB[a]) { if (KEYTAB[a] === cur.id) cur.L.close(); else show(KEYTAB[a]); return true; }
  if (cur.pane?.onKey?.(a, e)) return true;
  if (a === 'recon' && G.recon && !G.recon.missing) { cur.L.close(); G.recon.open(); return true; }
  const d = { left: [-1, 0], right: [1, 0], forward: [0, -1], back: [0, 1] }[a]; if (d) { navFocus(cur.L.el, ...d); return true; }
  if (a === 'use') { const f = document.activeElement; if (f && cur.L.el.contains(f) && f !== cur.L.el) { f.click(); return true; } }
  return false;
}
export function setupCase() {
  makeTextures(); loadModels(); const go = t => () => { if (cur) { if (cur.id === t) cur.L.close(); else show(t); } else if (!G.ui.blocking() && G.state.playing && !G.interact.sealed) openCase(t); };
  for (const [k, t] of Object.entries(KEYTAB)) G.bus.on('press:' + k, go(t));
  const later = () => { if (!cur || dirty) return; dirty = true; requestAnimationFrame(() => { dirty = false; if (!cur) return; cur.pane?.refresh?.(); dots(); }); };
  for (const ev of ['evidence', 'item', 'itemused', 'tool', 'note', 'star', 'claim', 'claimbroken', 'photo', 'recording']) G.bus.on(ev, later);
  G.bus.on('dialogue', d => { if (d?.on && PEOPLE[d.id]) G.state.S.flags['met:' + d.id] = 1; });
}

/* ───────── 證物卡（背包右頁與推理板的「查看」共用） ───────── */
const docOf = id => id === 'letter' ? 'letter' : G.world.models[id]?.doc || models?.[id]?.doc || null;
const readDoc = id => { const d = docOf(id); if (d === 'letter') { G.ui.letter(); return; } G.ui.document({ title: d.title, pages: typeof d.pages === 'function' ? d.pages() : d.pages, style: d.style }); };
/** 重新拿起證物或物品，進入 3D 檢視；結束後回到公事包。場景裡的模型朝向各異，沒有附上檢視角度的就改用模型表的那一份 */
export function examine(id, k = 'ev') {
  const key = k === 'tool' && modelOf('tool-' + id) ? 'tool-' + id : id, w = G.world.models[key], m = modelOf(key); if (!m) return; const d = k === 'ev' ? EVIDENCE[id] : k === 'item' ? ITEMS[id] : TOOLS[id], wi = w?.inspect || {}; away(true); const back = () => { away(false); };
  G.inspect.show({ title: d.name, kind: k === 'ev' ? d.kind : k === 'item' ? '隨身物品' : '調查工具', desc: d.desc, rot: m.rot, ...(m.inspect || {}), ...wi, build: wi.build || (w?.build && (wi.rot || !m.rot) ? w.build : m.build), evidence: k === 'ev' ? id : undefined, take: false, onAccept: undefined, onClose: back });
}
export const pinned = (k, ref) => !!G.state.S.board?.cards?.some(c => c.k === k && c.ref === String(ref));
/** 右側紙頁：一件東西的完整紀錄 */
export function sheet(k, id) {
  const S = G.state.S;
  if (k === 'star') { const d = STARS[id]; return `<div class="sh-pic star">${ic('star', 64)}</div><small class="sh-kind">星票</small><h3>${esc(d.title)}</h3><p>${esc(d.found)}</p><blockquote>${esc(d.text)}</blockquote>`; }
  const d = k === 'ev' ? EVIDENCE[id] : k === 'item' ? ITEMS[id] : TOOLS[id], e = k === 'ev' ? S.ev[id] : k === 'item' ? S.items[id] : null, has3d = !!modelOf(k === 'tool' ? 'tool-' + id : id) || (k === 'tool' && !!modelOf(id));
  const meta = k === 'ev' ? [e?.where || d.src, e?.t ? fmt(e.t) + ' 取得' : '', e?.how || ''] : k === 'item' ? [e?.t ? fmt(e.t) + ' 取得' : '', e?.n > 1 ? `共 ${e.n} 個` : ''] : [d.slot ? `數字鍵 ${d.slot}` : '按 F'];
  const b = []; if (has3d && !(k === 'ev' && FACE[id])) b.push(pb('examine', '拿起來看', 'zoom')); if (k === 'ev' && docOf(id)) b.push(pb('read', '重讀', 'file'));
  if (k === 'ev' && id === 'plan' && !G.puzzles.missing && G.puzzles.overlayMaps) b.push(pb('overlay', '把兩張圖疊起來', 'map'));
  if (k === 'item') b.push(pb('combine', '組合', 'plus')); if (k === 'tool') b.push(pb('equip', '拿在手上', 'hand'));
  if (k !== 'tool') b.push(pinned(k, id) ? pb('unpin', '已釘在推理板', 'pin', 'on') : pb('pin', '釘上推理板', 'pin'));
  return `<div class="sh-pic">${picture(k, id, true)}</div><small class="sh-kind">${esc(k === 'ev' ? d.kind : k === 'item' ? '隨身物品' : '調查工具')}</small><h3>${esc(d.name)}</h3><p class="sh-meta">${meta.filter(Boolean).map(esc).join('<i></i>')}</p><p class="sh-desc">${esc(d.desc)}</p>${d.obs ? `<p class="sh-obs">${esc(d.obs)}</p>` : ''}<div class="sh-act">${b.join('')}</div>`;
}
/** sheet() 按鈕的共用行為 */
export const sheetActs = (get, after) => ({
  examine: () => { const [k, id] = get(); examine(id, k); }, read: () => readDoc(get()[1]), overlay: () => G.puzzles.overlayMaps(),
  equip: () => { const id = get()[1]; closeCase(); if (id === 'torch') G.bus.emit('press:torch'); else G.tools.select?.(id); },
  pin: () => { const [k, id] = get(); G.board.pin?.(k, id); after?.('pin'); }, unpin: () => { const [k, id] = get(); openCase('board', { show: [k, id] }); },
});
/** 疊在推理板上的小視窗：查看一張卡的內容 */
export function peek(k, ref) {
  if (k === 'photo') { panes.get('photos')?.view?.(ref); return; } if (k === 'who') { openCase('notes', { who: ref }); return; } if (k !== 'ev' && k !== 'item') return;
  const L = G.ui.layer({ id: 'peek', cls: 'cs-peek', bare: true, html: `<article class="cs-sheet">${sheet(k, ref)}<button type="button" class="ib sh-x" data-act="close" aria-label="關閉">${ic('close', 18)}</button></article>`, onKey: a => { const t = KEYTAB[a]; if (t || a === 'use') { L.close(); return true; } } });
  $$('[data-do=pin],[data-do=unpin],[data-do=combine]', L.el).forEach(b => b.remove()); fillThumbs(L.el);
  const acts = sheetActs(() => [k, ref]); L.on(L.el, 'click', e => { if (e.target === L.el) { L.close(); return; } const b = e.target.closest('[data-do]'); if (!b) return; sfx('tick'); if (b.dataset.do === 'examine') L.close(true); acts[b.dataset.do]?.(); });
}
