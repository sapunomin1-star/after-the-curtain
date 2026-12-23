// 隨身證物、筆記、相簿（公事包的三頁）。G.journal.open('bag'|'map'|'notes'|'photos')
import { RECIPES } from '../story/data.js';
import { G, esc, ic, el, $, $$, fmt, sfx, J, pb, TOOLS, EVIDENCE, ITEMS, PEOPLE, CLAIMS, STARS, registerPane, openCase, closeCase, caseOpen, setupCase, fillThumbs, picture, portrait, known, info, note, noteKey, photo, zoneName, sheet, sheetActs, peek, pinned, drag, ghost, inside, lineInput, reduced } from './case.js';
import { mapPane } from './map.js';

const S = () => G.state.S, KINDS = ['物證', '文件', '影像', '聲音', '證詞', '勘查'];

/* ═════════ 隨身 ═════════ */
function bagPane(host, ctx, arg) {
  let sel = null, mix = null; const jj = J(); jj.filter ||= 'all';
  host.innerHTML = `<nav class="bag-side" aria-label="分類"></nav><div class="bag-tray"><div class="bag-scroll"></div><p class="bag-say" aria-live="polite"></p></div><article class="cs-sheet bag-sheet"></article>`;
  const side = $('.bag-side', host), box = $('.bag-scroll', host), say = $('.bag-say', host), paper = $('.bag-sheet', host); let sayT = 0;
  const speak = t => { say.textContent = t; say.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('show'), 4200); };
  const lists = () => { const s = S(), byT = o => (a, b) => (o[a].t || 0) - (o[b].t || 0); return { ev: Object.keys(s.ev).filter(k => EVIDENCE[k]).sort(byT(s.ev)), item: Object.keys(s.items).filter(k => ITEMS[k] && s.items[k].n > 0).sort(byT(s.items)), tool: Object.keys(s.tools).filter(k => TOOLS[k]).sort((a, b) => (TOOLS[a].slot || 9) - (TOOLS[b].slot || 9)), star: Object.keys(s.stars).filter(k => STARS[k]) }; };
  const cell = (k, id) => { const e = k === 'ev' ? S().ev[id] : k === 'item' ? S().items[id] : null, n = (k === 'ev' ? EVIDENCE : k === 'item' ? ITEMS : k === 'tool' ? TOOLS : STARS)[id]; return `<button type="button" class="bag-cell k-${k} ${e && !e.seen ? 'new' : ''}" data-k="${k}" data-id="${id}">${picture(k, id)}<b>${esc(n.name || n.title)}</b>${e?.n > 1 ? `<em>${e.n}</em>` : ''}${k !== 'star' && k !== 'tool' && pinned(k, id) ? `<i class="pinned">${ic('pin', 13)}</i>` : ''}</button>`; };
  function draw() {
    const L = lists(), f = jj.filter, total = L.ev.length + L.item.length + L.tool.length + L.star.length;
    const row = (k, name, n) => `<button type="button" class="side-tab ${f === k ? 'on' : ''}" data-f="${k}" aria-pressed="${f === k}"><span>${name}</span><small>${n || ''}</small></button>`;
    side.innerHTML = row('all', '全部', total) + '<hr>' + KINDS.map(k => row(k, k, L.ev.filter(e => EVIDENCE[e].kind === k).length)).join('') + '<hr>' + row('item', '物品', L.item.length) + row('tool', '工具', L.tool.length) + (L.star.length ? row('star', '星票', L.star.length) : '');
    const sec = []; const add = (name, k, ids) => { if (ids.length) sec.push(`<section><h4><span>${name}</span></h4><div class="bag-grid">${ids.map(i => cell(k, i)).join('')}</div></section>`); };
    if (f === 'all' || KINDS.includes(f)) add(f === 'all' ? '證物' : f, 'ev', L.ev.filter(e => f === 'all' || EVIDENCE[e].kind === f)); if (f === 'all' || f === 'item') add('隨身物品', 'item', L.item); if (f === 'all' || f === 'tool') add('調查工具', 'tool', L.tool); if (f === 'all' || f === 'star') add('星票', 'star', L.star);
    const none = f === 'item' ? '口袋裡沒有別的東西。' : f === 'all' || f === 'tool' ? '' : '還沒有找到這一類的東西。', top = box.scrollTop;
    box.innerHTML = (f === 'all' && !L.ev.length ? '<p class="bag-none">還沒有收下任何證物。覺得哪裡奇怪，就拿起來看一看。</p>' : '') + (sec.join('') || `<p class="bag-none">${none}</p>`); box.scrollTop = top; fillThumbs(box); mark();
  }
  function mark() { for (const c of $$('.bag-cell', box)) { const on = !!sel && c.dataset.k === sel[0] && c.dataset.id === sel[1]; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); c.classList.toggle('dim', !!mix && (c.dataset.k !== 'item' || c.dataset.id === mix)); } host.classList.toggle('mixing', !!mix); }
  function pick(k, id, quiet) {
    if (mix) { if (k === 'item' && id !== mix) { const a = mix; mix = null; combine(a, id); return; } mix = null; mark(); if (k === 'item') return; }
    sel = [k, id]; jj.sel = sel; const e = k === 'ev' ? S().ev[id] : k === 'item' ? S().items[id] : null; if (e && !e.seen) { e.seen = 1; G.state.touch(); $(`.bag-cell[data-k="${k}"][data-id="${id}"]`, box)?.classList.remove('new'); }
    if (!quiet) sfx(k === 'ev' && EVIDENCE[id].kind === '文件' ? 'paper' : 'tick', { vol: .5 }); paper.innerHTML = sheet(k, id); paper.classList.remove('in'); void paper.offsetWidth; paper.classList.add('in'); paper.scrollTop = 0; fillThumbs(paper); mark();
  }
  function blank() { sel = null; paper.innerHTML = `<div class="sh-empty">${ic('clue', 40)}<p>選一件東西，仔細看看。</p></div>`; }
  function combine(a, b) {
    const r = RECIPES.find(x => x.of.includes(a) && x.of.includes(b)); const at = id => $(`.bag-cell[data-k="item"][data-id="${id}"]`, box);
    if (!r) { for (const i of [a, b]) { const c = at(i); c?.classList.remove('no'); void c?.offsetWidth; c?.classList.add('no'); } sfx('locked', { vol: .35 }); speak(`${ITEMS[a].name}和${ITEMS[b].name}湊在一起，沒有什麼變化。`); mark(); return; }
    for (const i of [a, b]) at(i)?.classList.add('merge'); sfx('coin', { vol: .5 });
    setTimeout(() => { G.story.takeItem(a); G.story.takeItem(b); if (r.makes) G.story.giveItem(r.makes, 1, { silent: true }); if (r.tool) G.story.giveTool(r.tool, { silent: true }); if (r.quest) G.story.quest(...r.quest); sfx('clue'); if (!caseOpen()) return; const k = r.tool ? 'tool' : 'item', id = r.tool || r.makes; if (!['all', k].includes(jj.filter)) jj.filter = 'all'; draw(); pick(k, id, true); const n = $(`.bag-cell[data-k="${k}"][data-id="${id}"]`, box); n?.classList.add('fresh'); n?.scrollIntoView({ block: 'center' }); speak(r.text); }, reduced() ? 0 : 320);
  }
  ctx.on(side, 'click', e => { const b = e.target.closest('[data-f]'); if (!b) return; jj.filter = b.dataset.f; mix = null; sfx('tick', { vol: .5 }); draw(); $(`[data-f="${jj.filter}"]`, side).focus({ preventScroll: true }); });
  ctx.on(box, 'click', e => { const c = e.target.closest('.bag-cell'); if (c && !c.dataset.drag) pick(c.dataset.k, c.dataset.id); });
  ctx.on(box, 'dblclick', e => { const c = e.target.closest('.bag-cell'); if (c && c.dataset.k !== 'star') $('[data-do=examine]', paper)?.click(); });
  // 拖曳：物品疊到另一件物品上＝組合；拖到「推理板」分頁＝釘上去
  ctx.on(box, 'pointerdown', e => {
    const c = e.target.closest('.bag-cell'); if (!c || e.button || c.dataset.k === 'star' || c.dataset.k === 'tool') return; const { k, id } = c.dataset; let g, over = null; const tab = $('[data-tab=board]', ctx.L.el);
    const hit = ev => { const t = document.elementFromPoint(ev.clientX, ev.clientY); return k === 'item' ? t?.closest?.('.bag-cell.k-item') : null; };
    drag(e, { cursor: 'grabbing', start: () => { c.dataset.drag = 1; c.classList.add('lift'); g = ghost(picture(k, id)); const src = $('img', c); if (src) $('.th', g.el).replaceChildren(src.cloneNode()); tab?.classList.add('catch'); sfx('pickup', { vol: .4 }); }, move: ev => { g.at(ev.clientX, ev.clientY); const t = hit(ev), o = t && t !== c ? t : null; if (o !== over) { over?.classList.remove('over'); over = o; over?.classList.add('over'); } tab?.classList.toggle('over', inside(tab.getBoundingClientRect(), ev.clientX, ev.clientY)); },
      end: ev => { const drop = tab && inside(tab.getBoundingClientRect(), ev.clientX, ev.clientY); c.classList.remove('lift'); over?.classList.remove('over'); tab?.classList.remove('catch', 'over'); setTimeout(() => delete c.dataset.drag, 0); if (drop) { g.drop(); G.board.pin?.(k, id); draw(); speak('釘上推理板了。'); } else if (over) { g.drop(); combine(id, over.dataset.id); } else g.back(c.getBoundingClientRect()); } });
  });
  ctx.acts({ ...sheetActs(() => sel, () => { draw(); pick(...sel, true); speak('釘上推理板了。'); }), combine: () => { const n = lists().item.length; if (n < 2) { speak('手邊沒有別的物品可以組合。'); return; } if (mix) { mix = null; mark(); return; } mix = sel[1]; if (!['all', 'item'].includes(jj.filter)) jj.filter = 'item'; draw(); speak('要跟哪一件放在一起？'); } });
  draw(); const want = arg?.id ? [arg.k || 'ev', arg.id] : jj.sel, L0 = lists(), ok = w => w && L0[w[0]]?.includes(w[1]), fresh = L0.ev.filter(i => !S().ev[i].seen).at(-1);
  if (arg?.id && ok(want)) pick(...want, true); else if (fresh) pick('ev', fresh, true); else if (ok(want)) pick(...want, true); else if (L0.ev.length) pick('ev', L0.ev.at(-1), true); else if (L0.item.length) pick('item', L0.item[0], true); else blank();
  $('.bag-cell.on', box)?.scrollIntoView({ block: 'nearest' });
  return { refresh() { draw(); if (sel) { const L = lists(); if (L[sel[0]]?.includes(sel[1])) paper.dataset.k === sel.join() || (paper.innerHTML = sheet(...sel), fillThumbs(paper)); else blank(); } }, go(a) { if (a?.id) pick(a.k || 'ev', a.id); }, onKey(a) { if (a === 'pause' && mix) { mix = null; mark(); say.classList.remove('show'); return true; } } };
}

/* ═════════ 筆記 ═════════ */
const SUB = [['notes', '筆記'], ['people', '人物'], ['tapes', '錄音']];
const HOUR = t => { const h = Math.floor(t / 3600) % 24; return ['午夜零點', '凌晨一點', '凌晨兩點', '凌晨三點', '凌晨四點', '清晨五點', '清晨六點'][h] || `晚上${['十點', '十一點'][h - 22] || h + ' 點'}`; };
function notesPane(host, ctx, arg) {
  const jj = J(); let sub = arg?.who ? 'people' : arg?.sub || jj.sub || 'notes', who = arg?.who || jj.who || null, tape = null, playing = null;
  host.innerHTML = `<div class="nb"><div class="nb-rings">${'<i></i>'.repeat(9)}</div><section class="nb-page l"></section><section class="nb-page r"></section></div>`;
  const l = $('.nb-page.l', host), r = $('.nb-page.r', host); ctx.tools.innerHTML = `<div class="seg">${SUB.map(([k, n]) => `<button type="button" data-do="sub" data-sub="${k}">${n}</button>`).join('')}</div>`;
  const entry = n => { const k = noteKey(n), c = n.id?.startsWith('claim-') && S().claims[n.id.slice(6)], broken = c?.state === 'broken', on = pinned('note', k); return `<li class="nt n-${n.kind} ${broken ? 'broken' : ''}"><time>${fmt(n.t)}</time><div><p>${esc(n.text)}</p><small>${esc(n.src || '')}${broken ? '<em>後來改口了</em>' : ''}</small></div><button type="button" class="nt-pin ${on ? 'on' : ''}" data-do="pinnote" data-n="${esc(k)}" aria-label="${on ? '已釘在推理板' : '釘上推理板'}" title="${on ? '已釘在推理板' : '釘上推理板'}">${ic('pin', 15)}</button></li>`; };
  function groups() {
    const N = S().notes, g = new Map(), put = (k, n) => { if (!g.has(k)) g.set(k, []); g.get(k).push(n); };
    if (jj.group === 'src') for (const n of N) put(n.src || '隨手記下', n); else if (jj.group === 'who') { for (const n of N) { const ps = Object.values(PEOPLE).filter(p => n.text.includes(p.name)); if (ps.length) for (const p of ps) put(p.name, n); else put('其他', n); } const o = g.get('其他'); if (o) { g.delete('其他'); g.set('其他', o); } } else for (const n of N) put(HOUR(n.t), n); return g;
  }
  function drawNotes() {
    const g = groups(), top = $('.nb-list', l)?.scrollTop;
    l.innerHTML = `<header><h3>調查筆記</h3><div class="seg ink" role="group" aria-label="分組">${[['time', '時間'], ['src', '出處'], ['who', '人物']].map(([k, n]) => `<button type="button" data-do="group" data-g="${k}" class="${jj.group === k ? 'on' : ''}">${n}</button>`).join('')}</div></header><div class="nb-list">${g.size ? [...g].map(([k, a]) => `<section><h4>${esc(k)}</h4><ul>${a.map(entry).join('')}</ul></section>`).join('') : '<p class="nb-none">還沒有記下什麼。<br>聽見的話、看見的事，都會留在這一頁。</p>'}</div>`;
    const box = $('.nb-list', l); box.scrollTop = top ?? (jj.group === 'time' ? 1e6 : 0); jj.noteSeen = S().notes.length;
  }
  function drawMemo() { if ($('.memo', r)) return; r.innerHTML = `<header><h3>隨手寫</h3><small class="memo-n"></small></header><div class="memo-wrap"><textarea class="memo" spellcheck="false" placeholder="想到什麼就寫下來。只有妳自己看得到。" aria-label="手寫筆記"></textarea></div>`; const t = $('.memo', r); t.value = S().memo || ''; const cnt = () => { const n = t.value.replace(/\s/g, '').length; $('.memo-n', r).textContent = n ? `${n} 字` : ''; }; cnt(); t.addEventListener('input', () => { S().memo = t.value; G.state.touch(); cnt(); }); t.addEventListener('keydown', e => e.stopPropagation()); }
  function drawPeople() {
    const ids = Object.keys(PEOPLE).filter(known); if (!ids.includes(who)) who = ids[0]; jj.who = who;
    l.innerHTML = `<header><h3>人物</h3></header><div class="nb-list ppl">${ids.map(id => { const p = PEOPLE[id]; return `<button type="button" class="pp ${id === who ? 'on' : ''}" data-do="who" data-w="${id}">${portrait(id)}<span><b>${p.name}</b><small>${esc(p.job)}</small></span></button>`; }).join('')}</div>`;
    const p = PEOPLE[who], cl = Object.entries(S().claims).filter(([k]) => CLAIMS[k]?.who === who).sort((a, b) => a[1].t - b[1].t), rel = Object.keys(S().ev).filter(e => EVIDENCE[e] && (EVIDENCE[e].name + EVIDENCE[e].src + EVIDENCE[e].desc).includes(p.name)), on = pinned('who', who);
    r.innerHTML = `<div class="nb-list who"><div class="who-top">${portrait(who, 'big')}<div><h3>${p.name}</h3><p class="who-job">${esc(p.job)}　${p.age} 歲</p><p>${esc(p.look)}</p>${pb(on ? 'seewho' : 'pinwho', on ? '已釘在推理板' : '釘上推理板', 'pin', on ? 'on' : '')}</div></div><p class="who-tag">${esc(p.tag)}</p>
      <h4>說過的話</h4>${cl.length ? `<ul class="say">${cl.map(([k, c]) => { const by = [].concat(c.by || []).map(b => EVIDENCE[b]?.name).filter(Boolean); return `<li class="${c.state === 'broken' ? 'broken' : ''}"><time>${fmt(c.t)}</time><div><p>「${esc(CLAIMS[k].text)}」</p>${c.state === 'broken' ? `<small>${c.bt ? fmt(c.bt) + '　' : ''}${by.length ? `看到${by.map(b => `〈${esc(b)}〉`).join('')}之後，改口了。` : '後來改口了。'}</small>` : ''}</div></li>`; }).join('')}</ul>` : `<p class="nb-none sm">${who === 'shen' && !S().ev.shen ? '還沒有見到她。' : '還沒有好好談過。'}</p>`}
      ${rel.length ? `<h4>提到這個人的東西</h4><div class="who-rel">${rel.map(e => `<button type="button" class="tagb" data-do="peek" data-e="${e}">${esc(EVIDENCE[e].name)}</button>`).join('')}</div>` : ''}</div>`;
  }
  function drawTapes() {
    const R = S().recordings, live = R.find(x => x.id === tape) || R.at(-1); tape = live?.id ?? null;
    l.innerHTML = `<header><h3>錄音</h3></header><div class="nb-list">${R.length ? R.map(x => `<button type="button" class="tp ${x.id === tape ? 'on' : ''}" data-do="tape" data-t="${esc(x.id)}">${ic('film', 26)}<span><b>${esc(x.label || '一段錄音')}</b><small>${fmt(x.t)}　${x.secs ? Math.round(x.secs) + ' 秒' : ''}</small></span></button>`).join('') : `<p class="nb-none">${G.story.hasTool('recorder') ? '還沒有錄下任何聲音。' : '手邊沒有錄音機。'}</p>`}</div>`;
    if (!live) { r.innerHTML = '<div class="nb-list"><div class="deck off"><i class="reel"></i><i class="reel"></i><b></b></div></div>'; return; } const txt = live.lines?.length ? live.lines : live.text;
    r.innerHTML = `<header><h3>${esc(live.label || '一段錄音')}</h3><small>${fmt(live.t)}</small></header><div class="nb-list"><div class="deck ${playing === live.id ? 'run' : ''}"><i class="reel"></i><i class="reel"></i><b></b></div><div class="deck-bar"><i></i></div><div class="sh-act">${pb('play', playing === live.id ? '停下' : '播放', playing === live.id ? 'pause' : 'play')}</div>${txt ? `<div class="tape-txt">${[].concat(txt).map(t => `<p>${typeof t === 'object' ? `<b>${esc(PEOPLE[t.who]?.name || t.who || '我')}</b>${esc(t.text)}` : esc(t)}</p>`).join('')}</div>` : ''}</div>`;
  }
  let stopT = 0, handle = null; const stop = () => { clearTimeout(stopT); const h = handle, was = playing; handle = null; playing = null; h?.stop?.(); if (was && !h?.stop) sfx('switch', { vol: .5 }); };
  function play() {
    const x = S().recordings.find(q => q.id === tape); if (!x) return; if (playing) { stop(); drawTapes(); return; } playing = x.id; sfx('switch', { vol: .6 }); drawTapes();
    const done = () => { if (playing !== x.id) return; playing = null; handle = null; if (host.isConnected && sub === 'tapes') drawTapes(); }, line = q => { const i = (x.lines || []).indexOf(q); $$('.tape-txt p', r).forEach((n, j) => n.classList.toggle('now', j === i)); $('.tape-txt .now', r)?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); };
    const h = G.tools.playRecording?.(x, { onEnd: done, onLine: line }) || G.audio.tape?.(x.kind || 'voice', {}); handle = h?.stop ? h : null; const secs = Math.min(60, h?.secs || (typeof h === 'number' && h > 1 && h) || x.secs || 8), b = $('.deck-bar i', r); if (b) { b.style.transition = `width ${secs}s linear`; void b.offsetWidth; b.style.width = '100%'; } if (!handle) stopT = setTimeout(done, secs * 1000);
  }
  function draw() { jj.sub = sub; for (const b of $$('[data-sub]', ctx.tools)) b.classList.toggle('on', b.dataset.sub === sub); host.dataset.sub = sub; if (sub !== 'tapes') stop(); if (sub === 'notes') { drawNotes(); drawMemo(); } else if (sub === 'people') drawPeople(); else drawTapes(); }
  ctx.acts({ sub: b => { if (sub === b.dataset.sub) return; sub = b.dataset.sub; r.innerHTML = ''; draw(); sfx('paper'); }, group: b => { jj.group = b.dataset.g; drawNotes(); $('.nb-list', l).scrollTop = 0; $(`[data-g=${jj.group}]`, l)?.focus(); }, who: b => { who = b.dataset.w; drawPeople(); sfx('paper', { vol: .5 }); $(`[data-w=${who}]`, l)?.focus(); }, peek: b => peek('ev', b.dataset.e), pinnote: b => { if (b.classList.contains('on')) { openCase('board', { show: ['note', b.dataset.n] }); return; } G.board.pin?.('note', b.dataset.n); b.classList.add('on'); b.title = '已釘在推理板'; }, pinwho: () => { G.board.pin?.('who', who); drawPeople(); }, seewho: () => openCase('board', { show: ['who', who] }), tape: b => { stop(); tape = b.dataset.t; const R = S().recordings.find(x => String(x.id) === tape); tape = R?.id; drawTapes(); }, play });
  draw(); return { refresh: draw, go(a) { if (a?.who) { sub = 'people'; who = a.who; r.innerHTML = ''; draw(); } else if (a?.sub) { sub = a.sub; r.innerHTML = ''; draw(); } }, destroy: stop };
}

/* ═════════ 相簿 ═════════ */
const MOUNT = '<i class="mc a"></i><i class="mc b"></i><i class="mc c"></i><i class="mc d"></i>', tilt = id => ((String(id).split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 100) / 100 * 1.7).toFixed(2);
const shot = p => p.url ? `<img src="${p.url}" alt="" draggable="false">` : '<span class="lost">這張底片沒有留下影像</span>';
const caption = p => p.note || zoneName(p.zone) || '照片';
/** 照片裡認得出來的人與物 */
function subjects(p) { const out = new Set(); for (const t of p.tags || []) { const id = typeof t === 'object' ? t.id : t, l = PEOPLE[id]?.name || (typeof t === 'object' && t.label) || G.interact.get(id)?.label; const s = typeof l === 'function' ? l() : l; if (s) out.add(s); } return [...out].slice(0, 8); }
/** 可供比對的影像：玩家照片，加上手邊的證物照片 */
const SRC = new Map(); function plates() { const a = S().photos.filter(p => p.url).map(p => ({ id: String(p.id), name: `${caption(p)}　${fmt(p.t)}`, url: p.url })); for (const id of ['negative', 'zhaophoto']) { if (!S().ev[id]) continue; if (!SRC.has(id)) { let u = ''; try { const c = G.tools.photo?.(id); u = c?.toDataURL ? c.toDataURL('image/jpeg', .9) : ''; } catch (e) { console.error(e); } if (u) SRC.set(id, u); } if (SRC.get(id)) a.unshift({ id: 'ev:' + id, name: EVIDENCE[id].name, url: SRC.get(id) }); } return a; }
function photosPane(host, ctx, arg) {
  const max = 6; let page = Math.max(0, Math.ceil(S().photos.length / max) - 1);
  host.innerHTML = '<div class="al"><button type="button" class="ib al-pg" data-do="prev" aria-label="上一頁"></button><div class="al-book"><div class="al-page"></div></div><button type="button" class="ib al-pg" data-do="next" aria-label="下一頁"></button></div><p class="al-foot"></p>'; const book = $('.al-page', host), foot = $('.al-foot', host); $('[data-do=prev]', host).innerHTML = ic('back'); $('[data-do=next]', host).innerHTML = ic('arrow');
  function draw() {
    const P = S().photos, n = Math.max(1, Math.ceil(P.length / max)); page = Math.min(page, n - 1);
    ctx.tools.innerHTML = plates().length > 1 ? pb('compare', '照片比對', 'eye', 'lite') : '';
    book.innerHTML = P.length ? P.slice(page * max, page * max + max).map(p => `<button type="button" class="al-ph" data-do="view" data-p="${esc(p.id)}" style="--r:${tilt(p.id)}deg"><span class="im">${shot(p)}${MOUNT}</span><b>${p.keep ? ic('star', 13) : ''}${esc(caption(p))}</b><small>${fmt(p.t)}</small></button>`).join('') : `<div class="al-none"><span class="im">${MOUNT}</span><p>相簿還是空的。<br>按 C 舉起相機，左鍵按下快門。</p></div>`;
    $('[data-do=prev]', host).style.visibility = page ? '' : 'hidden'; $('[data-do=next]', host).style.visibility = page < n - 1 ? '' : 'hidden'; foot.textContent = P.length ? `${P.length} 張　第 ${page + 1} / ${n} 頁` : '';
  }
  const turn = d => { const n = Math.ceil(S().photos.length / max), p = Math.max(0, Math.min(n - 1, page + d)); if (p === page) return; page = p; sfx('paper'); draw(); book.classList.remove('in'); void book.offsetWidth; book.classList.add('in'); };
  ctx.acts({ prev: () => turn(-1), next: () => turn(1), view: b => viewPhoto(b.dataset.p, draw), compare: () => comparePhotos() }); draw(); if (arg?.id) setTimeout(() => viewPhoto(arg.id, draw)); if (arg?.compare) setTimeout(() => comparePhotos(...arg.compare));
  return { refresh: draw, go(a) { if (a?.id) viewPhoto(a.id, draw); if (a?.compare) comparePhotos(...a.compare); } };
}
/** 大張檢視：註記、保留、釘上推理板、比對、丟掉 */
function viewPhoto(id, after) {
  const p = photo(id); if (!p) return; const L = G.ui.layer({ id: 'photo', cls: 'cs-photo', bare: true, html: '', onClose: () => after?.(), onKey: (a, e) => { if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { if (a === 'pause') document.activeElement.blur(); return true; } if (a === 'left' || a === 'right') { step(a === 'left' ? -1 : 1); return true; } if (['bag', 'map', 'journal', 'board', 'use'].includes(a)) { L.close(); return true; } } });
  const step = d => { const P = S().photos, i = P.findIndex(q => q.id === p.id), n = P[i + d]; if (!n) return; L.close(true); sfx('paper'); viewPhoto(n.id, after); };
  const draw = () => { const sub = subjects(p), P = S().photos, i = P.findIndex(q => q.id === p.id); L.el.innerHTML = `<figure class="ph-big"><span class="im">${shot(p)}</span></figure><aside class="cs-sheet ph-side"><small class="sh-kind">照片　${i + 1} / ${P.length}</small><h3>${esc(zoneName(p.zone) || '照片')}</h3><p class="sh-meta">${fmt(p.t)} 拍下</p><label class="ph-note"><small>背面寫著</small><input type="text" maxlength="28" value="${esc(p.note || '')}" placeholder="寫一句註記"></label>${sub.length ? `<p class="ph-sub"><small>畫面裡有</small>${sub.map(s => `<span>${esc(s)}</span>`).join('')}</p>` : ''}
    <div class="sh-act">${pb('keep', p.keep ? '已列為證物' : '列為證物', 'star', p.keep ? 'on' : '')}${pinned('photo', p.id) ? pb('see', '已釘在推理板', 'pin', 'on') : pb('pin', '釘上推理板', 'pin')}${plates().length > 1 && p.url ? pb('compare', '與另一張比對', 'eye') : ''}${pb('del', '丟掉', 'close', 'red')}</div><button type="button" class="ib sh-x" data-act="close" aria-label="關閉">${ic('close', 18)}</button></aside>`; const n = $('input', L.el); lineInput(n, v => { if (v !== (p.note || '')) { p.note = v; G.state.touch(); } }); };
  const acts = { keep: () => { p.keep = !p.keep; G.state.touch(); draw(); }, pin: () => { G.board.pin?.('photo', p.id); draw(); }, see: () => { L.close(true); openCase('board', { show: ['photo', p.id] }); }, compare: () => comparePhotos(String(p.id)), del: async () => { if (!await G.ui.confirm({ title: '丟掉這張照片', text: pinned('photo', p.id) ? '推理板上的同一張也會一起拿下來。' : '丟掉以後就找不回來了。', ok: '丟掉', danger: true })) return; if (!G.tools.removePhoto?.(p.id)) { const P = S().photos, i = P.findIndex(q => q.id === p.id); if (i >= 0) P.splice(i, 1); } G.board.unpin?.('photo', p.id); G.state.touch(); sfx('paper'); L.close(true); } };
  L.on(L.el, 'click', e => { if (e.target === L.el) { L.close(); return; } const b = e.target.closest('[data-do]'); if (b) { sfx('tick', { vol: .6 }); acts[b.dataset.do]?.(); } }); draw();
}
/** 照片比對：並排、疊合、分割線 */
export function comparePhotos(a, b) {
  const P = plates(); if (P.length < 2) return; a = P.find(p => p.id === a)?.id || P.at(-1).id; b = P.find(p => p.id === b && b !== a)?.id || P.find(p => p.id !== a).id; let mode = 'split', k = 50, slot = 1; const by = id => P.find(p => p.id === id);
  const L = G.ui.layer({ id: 'compare', cls: 'cs-cmp', bare: true, html: `<div class="cmp"><header><h3>照片比對</h3><div class="seg">${[['side', '並排'], ['over', '疊合'], ['split', '分割線']].map(([m, n]) => `<button type="button" data-do="mode" data-m="${m}">${n}</button>`).join('')}</div><button type="button" class="ib" data-act="close" aria-label="關閉">${ic('close', 20)}</button></header><div class="cmp-view"></div><div class="cmp-ctl"><span class="na"></span><input type="range" min="0" max="100" aria-label="比例"><span class="nb_"></span></div><div class="cmp-strip"></div></div>`, onKey: x => { if (['bag', 'map', 'journal', 'board'].includes(x)) { L.close(); return true; } if ((x === 'left' || x === 'right') && mode !== 'side') { k = Math.max(0, Math.min(100, k + (x === 'left' ? -4 : 4))); set(); return true; } } });
  const view = $('.cmp-view', L.el), rg = $('input', L.el), strip = $('.cmp-strip', L.el); const set = () => { rg.value = k; view.style.setProperty('--k', k + '%'); view.style.setProperty('--o', k / 100); };
  const draw = () => { view.className = 'cmp-view m-' + mode; const A = by(a), B = by(b); view.innerHTML = `<div class="pa"><img src="${A.url}" alt="" draggable="false"></div><div class="pb_"><img src="${B.url}" alt="" draggable="false"></div>${mode === 'split' ? '<i class="bar"><b></b></i>' : ''}`; $('.na', L.el).textContent = A.name; $('.nb_', L.el).textContent = B.name; rg.style.visibility = mode === 'side' ? 'hidden' : ''; for (const x of $$('[data-m]', L.el)) x.classList.toggle('on', x.dataset.m === mode); strip.innerHTML = P.map(p => `<button type="button" class="${p.id === a ? 'a' : p.id === b ? 'b' : ''}" data-do="use" data-p="${esc(p.id)}" title="${esc(p.name)}"><img src="${p.url}" alt="${esc(p.name)}" draggable="false">${p.id === a ? '<i>左</i>' : p.id === b ? '<i>右</i>' : ''}</button>`).join(''); set(); };
  L.on(rg, 'input', () => { k = +rg.value; set(); }); L.on(view, 'pointerdown', e => { if (mode === 'side') return; e.preventDefault(); const f = ev => { const q = $('.pa', view).getBoundingClientRect(); k = Math.max(0, Math.min(100, (ev.clientX - q.left) / q.width * 100)); set(); }; f(e); drag(e, { slop: 0, move: f }); });
  L.on(L.el, 'click', e => { const x = e.target.closest('[data-do]'); if (!x) return; sfx('tick', { vol: .5 }); if (x.dataset.do === 'mode') mode = x.dataset.m; else { const id = x.dataset.p; if (id === a || id === b) return; if (slot) b = id; else a = id; slot ^= 1; } draw(); }); draw(); sfx('paper');
}

/* ═════════ 對外 ═════════ */
registerPane('bag', { mount: bagPane }); registerPane('map', { mount: mapPane }); registerPane('notes', { mount: notesPane }); registerPane('photos', { mount: photosPane, view: id => viewPhoto(id) });
export function makeJournal() {
  setupCase();
  return {
    /** 打開公事包：'bag' 隨身｜'map' 地圖｜'notes' 筆記｜'photos' 相簿。arg 可指定項目（{id}／{who}／{compare:[a,b]}） */
    open: (tab, arg) => openCase(tab, arg), close: closeCase, get active() { return !!caseOpen(); },
    /** 兩張照片並排或疊合比對。a、b 為照片 id，或 'ev:zhaophoto'、'ev:negative' */
    compare: (a, b) => openCase('photos', { compare: [a, b] }),
    /** 是否已認識某人 */
    known,
  };
}
