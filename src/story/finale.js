// 終幕：指控單 → 舞台上的當面對質 → 判定 → 結局短片 → 結案報告。
import { G, esc, clamp } from '../core/g.js';
import { ic, el, btn } from '../ui/ui.js';
import { PEOPLE, SUSPECTS, EVIDENCE, CHARGE, PROOF, ENDINGS, TRUTH, FACTS, STARS, LETTER, MEMORY, fmt } from './data.js';
import { ANCHORS, ZONES } from '../world/layout.js';
import { director, playShots } from './cine.js';
import { film, FILM_MUSIC } from './films.js';
import { picture, fillThumbs, portrait } from '../ui/case.js';

const PRE = 'SilverStar3D.v1.pre', $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)], wait = s => new Promise(r => setTimeout(r, s * 1000));
const has = id => G.story.has(id), f = (id, v) => G.state.flag(id, v), hit = (evs, by, both) => (by || []).some(x => evs.includes(x)) || (both || []).some(p => p.every(x => evs.includes(x)));

/* ───────── 對質：高啟明的五道防線 ───────── */
const ROUNDS = [
  { id: 'alibi', flag: 'gaoAlibi', says: ['「十點零一分，我已經在大廳招呼客人了。」', '「監視器拍得清清楚楚。偵探，妳總不能說，機器也會撒謊。」'], by: ['clock3', 'negative'], both: [['cctv', 'receipt']],
    win: { clock3: ['「大廳那座鐘慢三分鐘。監視器抄的，是它的時間。」', '「你下樓的時候，是十點零四分。」'], negative: ['「這張底片裡的掛鐘，指著十點零一分。」', '「窗前那個人是你。你還在樓上。」'], receipt: ['「錄影說你 22:01 下樓。寄物單卻是 22:02，你親手簽的。」', '「兩個時間，有一個不準。慢的是鐘。」'] }, done: '「……三分鐘而已。妳跟我計較三分鐘。」', pass: '「時間的事，我已經說過了。」', passed: '「說過兩次。兩次不一樣。」' },
  { id: 'touch', flag: 'gaoBroke', says: ['「好，就算我上過樓。片盒我一根手指都沒碰。」', '「誰知道是不是那個放映員自己弄丟的？」'], by: ['print', 'seal', 'negative', 'gao'], both: [['razor', 'blood']],
    win: { print: ['「紅色封條上有半枚指印。三處特徵，都是你。」'], seal: ['「白封條怎麼會在你的菸灰缸裡？燒剩的這一角，還看得到半個『晴』字。」'], negative: ['「底片裡，片盤就在你手上。」'], gao: ['「你自己改過口。『我也重新貼過封條。』這是你的原話。」'], razor: ['「你用刮鬍刀割開白封，割傷了右手食指。血留在刀背上，也留在寄物櫃的把手上。」'] }, done: '高啟明把右手收進了口袋。', pass: '「封條的事，不用再問了。」', passed: '「你承認過，紅封是你貼的。」' },
  { id: 'moon', flag: 'zhaoMoon', says: ['「有人親眼看見！十點零五分，沈月白提著第七卷從東巷跑了！」', '「照片在趙先生手上。明天就見報。」'], by: ['angle2f', 'angleroof', 'man', 'negative', 'film', 'foot'], both: [['zhaophoto', 'cake'], ['zhaophoto', 'cctv']],
    win: { angle2f: ['「從 203 的窗口，根本看不到那條巷子。雨棚擋著。」'], angleroof: ['「照片是在旅社屋頂拍的。同一個畫面裡，還有放映間亮著的窗。為什麼裁掉？」'], man: ['「照片上的人是江曼妮。她提的是蛋糕。」'], negative: ['「完整的底片在這裡。提著東西的人是江曼妮。提著第七卷的人，站在窗前。」'], film: ['「十點零八分，月白在戲院的長廊裡。她沒有出去過。」'], foot: ['「窄道裡的鞋印是乾的，沾著舞台的滑石粉。她今晚沒淋過雨。」'], cake: ['「圓形鐵盒，直徑跟片盒差不多。裡面是蛋糕。」'], zhaophoto: ['「十點零五分，大廳與走廊的影像裡，都沒有人提著膠卷出去。」'] }, done: '趙子衡低下頭，慢慢把相機的鏡頭蓋蓋了回去。', pass: '「照片……」', passed: '「照片是我裁的。別看我。」', passer: 'zhao' },
  { id: 'reel', flag: 'gaoReel', says: ['「我是寄了東西。預告片，鐵灰色，沒一個孔。」', '「妳要翻別人的行李，先去申請搜索票。」'], by: ['receipt', 'white', 'negative'],
    win: { receipt: ['「寄物單的壓痕，印出了你畫的片盤。白色，三個孔。」'], white: ['「它就在這裡。白色，三孔，《潮汐以南》第七卷。」'], negative: ['「底片裡你手上那一只，是白的。三個孔，數得出來。」'] }, done: '「……那是公司的財產。」', pass: '「預告片的事——」', passed: '「單子上畫了三個孔。」' },
  { id: 'name', flag: 'gaoMotive', says: ['「導演是我！錢是我出的，合約是我簽的！」', '「她一個場記，會什麼？觀眾要的是一個叫得出來的名字！」'], by: ['credits', 'order', 'contract', 'script', 'box', 'ye', 'black'],
    win: { credits: ['「原版的片尾只有兩個字的名字。你花錢，就是為了把它蓋掉。」'], order: ['「十一月十二日，首映前四天，你親筆委印了另一個片尾。」'], contract: ['「『導演須為高啟明本人』。違約金三十萬。你賣掉的不是電影，是她的名字。」'], script: ['「整本分鏡都是她的字。場記不畫分鏡。」'], box: ['「站在攝影機後面喊開拍的人，是葉晴。」'], ye: ['「她親手在白封上簽了名。你割開的，就是那個名字。」'], black: ['「改過的這一卷，夾著沖印單。委印人，高啟明。」'] }, done: '好一會兒，台上只有雨聲。', pass: '「導演……」', passed: '「她站在這裡。你當著她的面，再說一次？」' },
];
/* 指錯人的時候，被指的人怎麼說。第三、四格：玩家還沒查到那件事時，改說第四格，免得用亂指換到答案 */
const WRONG = {
  shen: { at: null, lines: [['', '台上沒有人應聲。沈月白還沒有走出來。'], ['ye', '「不可能是她。這部片，她演到腳底都是血。」'], ['lu', '「晚安是我放的帶子……她拜託我的。她為什麼要偷自己演的電影？」', () => f('luBroke') || has('tape'), '「不、不是她。她為什麼要偷自己演的電影？」'], ['gao', '「偵探說得很清楚了。我們就等警方找人吧。」']] },
  ye: { lines: [['ye', '「我親手封好的。白色的封條，上面寫著我的名字。」'], ['ye', '「我為什麼要偷走它？」'], ['lu', '「21:55，她把盒子交給我。我簽的收。」'], ['gao', '「場記嘛，手腳不乾淨也不是頭一回。」']] },
  lu: { lines: [['lu', '「門是我沒鎖。這個我認。」', () => f('luDoor'), '「第七卷是在我的放映間不見的。這個我認。」'], ['lu', '「可是膠卷……我連走路都怕晃到它。」'], ['ye', '「他剪那卷片子剪了三個晚上。偵探，不是他。」'], ['gao', '「年輕人，自首會輕一點。」']] },
  zhao: { lines: [['zhao', '「照片是我裁的，錢是我拿的。這兩件，算我的。」', () => f('zhaoPaid') && f('zhaoMoon'), '「我今晚拿走的東西，全都在底片上。妳可以一格一格看。」'], ['zhao', '「可是偵探，膠卷？我連放映間的門往哪邊開都不知道。」'], ['zhao', '「妳有沒有想過，是誰付錢給我？」', () => f('zhaoPaid'), '「我是記者。被拍下來的人，才需要解釋。」'], ['gao', '「記者的話，能信嗎？」']] },
  man: { lines: [['man', '「我？我提的是蛋糕。草莓的。」', () => f('manBroke'), '「我？我連自己的唱片都會坐壞。」'], ['man', '「十點敲完鐘出門，十點十分已經站在台上唱歌。四十個客人都聽見了。」', () => f('manBroke'), '「十點十分我在台上唱歌。四十個客人都聽見了。」'], ['ye', '「蛋糕在道具間，盒子還是濕的。」', () => has('cake') || f('manBroke'), '「她連放映間往哪邊走都不知道。」'], ['gao', '「藍月的人，什麼事做不出來？」']] },
};
const COURT = { gao: [0, 0, -43.1, 0], ye: [-3.1, 0, -42.5, .75], lu: [-4.5, 0, -41.6, 1.05], zhou: [-5.7, 0, -40.7, 1.3], shen: [3.4, 0, -43.3, -.6], zhao: [4.7, 0, -42.2, -.95], man: [5.6, 0, -41.1, -1.25] };

export function makeFinale() {
  const api = {
    active: false,
    /* ───────── 指控單 ───────── */
    accuse(how = 'board') {
      if (api.active || f('ended')) return; const S = G.state.S, h = S.board?.hypo || {}, A = { how: f('gaoGone') ? 'quay' : how, ans: {}, proof: {} }; for (const c of CHARGE) { if (h[c.id] !== undefined && h[c.id] !== null && h[c.id] !== '') A.ans[c.id] = h[c.id]; A.proof[c.id] = [...(h.proof?.[c.id] || h.ev?.[c.id] || [])].filter(has).slice(0, 4); }
      api.active = true; let go = false; const L = G.ui.layer({ id: 'charge', cls: 'charge', wide: true, title: '指認書', html: '<div class="ch-list"></div>', onClose: () => { if (!go) api.active = false; } }); draw();
      function draw() {
        const can = (q, k) => A.ans[q] === k || (G.board.think?.(q, k) ?? true); L.body.innerHTML = CHARGE.map((c, i) => { const all = c.type === 'person' ? c.options : Object.keys(c.options), list = all.filter(k => can(c.id, k)); return `<section class="ch-q"><h3><i>${i + 1}</i>${c.q}</h3><div class="ch-opts ${c.type === 'person' ? 'people' : ''}">${list.map(k => [k, c.type === 'person' ? PEOPLE[k] : c.options[k]]).map(([k, v]) => `<button type="button" data-q="${c.id}" data-v="${k}" aria-pressed="${A.ans[c.id] === k}">${c.type === 'person' ? `${portrait(k)}<b>${v.name}</b><small>${v.job}</small>` : v}</button>`).join('')}</div>${list.length < all.length ? `<p class="ch-more">${c.type === 'person' ? '也許還有沒見過的人。' : list.length ? '也許還有別的可能，只是現在想不到。' : '現在還想不到。可以先留白。'}</p>` : ''}<div class="ch-proof"><span>佐證</span>${A.proof[c.id].map(e => `<button type="button" class="chip" data-del="${c.id}" data-e="${e}" title="拿掉">${EVIDENCE[e].name}</button>`).join('')}<button type="button" class="add" data-add="${c.id}">＋ 附上證物</button></div></section>`; }).join('') + `<div class="ch-foot"><p>${A.ans.who ? `妳要在所有人面前，說出<b>${PEOPLE[A.ans.who].name}</b>的名字。` : '先決定一個名字。其餘的可以留白。'}</p><div class="row"><button type="button" class="btn quiet" data-act="close"><span>再想想</span></button><button type="button" class="btn primary" data-go ${A.ans.who ? '' : 'disabled'}><span>把所有人請到舞台上</span></button></div></div>`;
      }
      L.on(L.body, 'click', async e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset, y = L.body.scrollTop, keep = () => { draw(); L.body.scrollTop = y; };
        if (d.q) { G.audio.sfx?.('stamp', { vol: .3 }); A.ans[d.q] = A.ans[d.q] === d.v ? undefined : d.v; keep(); } else if (d.del) { A.proof[d.del] = A.proof[d.del].filter(x => x !== d.e); keep(); } else if (d.add) { const r = await pick({ title: '附上證物', claim: CHARGE.find(c => c.id === d.add).q, max: 4, have: A.proof[d.add], ok: '附上' }); if (r) { A.proof[d.add] = r; keep(); } }
        else if ('go' in d) { if (!await G.ui.confirm({ title: '指認', text: `一旦說出口，就收不回來了。目前進度會先存檔，之後可以回到這一刻。`, ok: '走上舞台', cancel: '再想想' })) return; go = true; L.close(true); court(A).catch(x => { console.error(x); G.errors.push('finale: ' + (x.stack || x)); api.active = false; G.ui.cine(false); G.ui.fade(0, .3); }); }
      });
      return L;
    },
    /** 直接進入某個結局 */
    async end(id, data = {}) {
      if (f('ended') && !data.replay) return; api.active = true; G.ui.closeAll(); const S = G.state.S; if (!data.ans || !localStorage.getItem(PRE)) snapshot(); /* 上台指認的那一刻已經存過；沒有指認就結束的，存現在 */ const report = data.report || grade(id, data); f('ended', true); S.ending = { id, t: S.time, report }; if (!G.state.meta.endings.includes(id)) G.state.meta.endings.push(id); for (const s of Object.keys(S.stars)) if (!G.state.meta.stars.includes(s)) G.state.meta.stars.push(s); G.state.saveMeta(); if (['public', 'eighth'].includes(id)) f('solvedPublic', true); if (id === 'private') f('solvedPrivate', true); G.bus.emit('ending', { id }); G.state.save('auto');
      G.audio.scene?.(FILM_MUSIC[id]); await playShots(film(id, { charge: data.ans || {} }), {}); await G.ui.fade(1, .4); settle(); G.ui.fade(0, 1); await showReport(id); api.active = false;
    },
    /** 結案報告（之後也能從暫停選單打開） */
    report() { const e = G.state.S.ending; if (e) showReport(e.id, true); },
    /** 結局收藏 */
    archive() {
      const got = G.state.meta.endings; const L = G.ui.layer({ id: 'gallery', cls: 'gallery', title: `結局　${got.length} / ${Object.keys(ENDINGS).length}`, html: `<div class="gal">${Object.entries(ENDINGS).map(([k, e]) => { const on = got.includes(k); return `<button type="button" data-act="e-${k}" ${on ? '' : 'disabled'}><div class="im" style="background-image:url(${e.still})">${on ? '' : ic('film', 30)}</div><div class="tx"><small>${e.rank}</small><b>${on ? e.name : '還沒有走到這裡'}</b></div></button>`; }).join('')}</div>${localStorage.getItem(PRE) ? `<div class="row center" style="margin-top:1.4em">${btn('pre', '回到指認之前', 'undo', 'quiet')}</div>` : ''}`, actions: { pre: () => rewind(), ...Object.fromEntries(got.map(k => ['e-' + k, () => replay(k)])) } }); return L;
    },
    /** 讀取已結案的存檔：世界留在清晨 */
    after() { settle(); G.ui.tip('after', '案子結束了。妳可以繼續在霧港走走，或從暫停選單重看結案報告。'); },
    update() { }, rewind,
  };
  function snapshot() { try { localStorage.setItem(PRE, G.state.exportText()); } catch { const S = G.state.snapshot(), p = S.photos; S.photos = p.map(x => ({ ...x, url: '' })); try { localStorage.setItem(PRE, JSON.stringify(S)); } catch { /* 空間不足 */ } S.photos = p; } }
  function rewind() { let d; try { d = JSON.parse(localStorage.getItem(PRE)); } catch { d = null; } if (!d) { G.ui.toast('沒有可以回去的時刻。', 'warn'); return; } if (d.time > 109200) d.time = 109200; sessionStorage.setItem('ss3d.adopt', JSON.stringify(d)); G.reboot('adopt'); }
  async function replay(id) { const title = !G.state.playing; G.ui.closeAll(); G.audio.scene?.(FILM_MUSIC[id]); if (id === 'eighth' && title) { /* 收藏裡重看 */ } await playShots(film(id, { charge: G.state.S.ending?.report?.ans || {} }), {}); await G.ui.fade(1, .2); G.ui.fade(0, .8); if (title) { G.audio.scene?.('title'); G.ui.title(); api.archive(); } }
  function settle() { const S = G.state.S, t0 = S.time; S.time = Math.max(t0, 30 * 3600 + 50 * 60); for (const k of G.npcs.list.keys()) { G.npcs.release?.(k); G.npcs.hold?.(k, null); } G.bus.emit('timeskip', { from: Math.min(t0, S.time - 3600), to: S.time }); /* 每個人都到清晨該在的地方 */ const [x, y, z, yaw] = [0, 0, -4.9, Math.PI]; if (G.state.playing) { G.player.teleport(x, y, z, yaw); G.world.pinned = null; G.world.enter(G.world.zone('street') || G.world.current, true); G.weather.snap(); G.lights.snap(G.camera); } G.audio.scene?.('arrival'); }

  /* ───────── 選證物 ───────── */
  /** 從持有的證物裡挑選。回傳 id 陣列，取消為 null */
  function pick({ title, claim, max = 2, have = [], ok = '出示', cancel = '返回' }) {
    return new Promise(res => { const sel = new Set(have); let v = null; const ids = Object.keys(G.state.S.ev).sort((a, b) => Object.keys(EVIDENCE).indexOf(a) - Object.keys(EVIDENCE).indexOf(b)); const L = G.ui.layer({ id: 'pick', cls: 'pick', title, html: `<p class="pick-claim">${claim}</p><div class="pick-grid">${ids.map(i => `<button type="button" data-e="${i}" aria-pressed="${sel.has(i)}" title="${esc(EVIDENCE[i].desc)}">${picture('ev', i)}<b>${EVIDENCE[i].name}</b></button>`).join('')}</div><div class="pick-foot"><span class="sub">最多 ${max} 件</span><div class="row">${btn('close', cancel, '', 'quiet')}${btn('ok', ok, 'check', 'primary')}</div></div>`, onClose: () => res(v), actions: { ok: () => { v = [...sel]; L.close(); } } }); const up = () => { for (const b of $$('.pick-grid button', L.body)) b.setAttribute('aria-pressed', sel.has(b.dataset.e)); $('[data-act=ok]', L.body).disabled = !sel.size; }; L.on(L.body, 'click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const id = b.dataset.e; if (sel.has(id)) sel.delete(id); else { if (sel.size >= max) sel.delete([...sel][0]); sel.add(id); } G.audio.sfx?.('tick'); up(); }); up(); fillThumbs(L.body); });
  }

  /* ───────── 舞台對質 ───────── */
  async function court(A) {
    const S = G.state.S, who = A.ans.who, wrong = who !== 'gao', met = f('shenFound') || has('shen'); if (S.puzzles) snapshot(); G.state.save('auto'); f('accused', who);
    const cast = ['gao', 'ye', 'lu', 'zhou', 'zhao', 'man'].filter(k => k !== who).concat(who === 'shen' ? [] : [who]).filter((x, i, a) => a.indexOf(x) === i), seat = { ...COURT }; if (wrong && who !== 'shen') { [seat.gao, seat[who]] = [seat[who], seat.gao]; }
    const D = await director({ zone: 'stage', music: 'finale', lights: [{ at: [0, 8, -41.2], dir: [0, -1, -.22], i: 92, angle: .34, d: 15, color: '#ffedcf', shadow: true, p: 9 }, { at: [-4.4, 6, -39.6], i: 9, d: 10, color: '#c8d4de' }, { at: [4.6, 6, -39.6], i: 9, d: 10, color: '#c8d4de' }], figs: cast.map(k => ({ id: k, at: seat[k].slice(0, 3), yaw: seat[k][3], pose: k === 'zhao' ? 'arms' : 'stand' })) });
    const c0 = G.world.curtain?.amount; G.world.curtain?.set?.(1); const wide = o => D.cut([1.9, 2.1, -37.4], [0, 1.3, -43], 42, { drift: [-.5, -.1, -.5], ...o }), me = t => D.line('妳', t), nameOf = k => PEOPLE[k]?.name || '';
    wide(); await G.ui.fade(0, .9); const via = { phone: '周維安掛上電話，二十分鐘後，把每一個人都帶到了台上。', police: '周維安把報案單摺好放進口袋，陪妳走回戲院。所有人都到了台上。', quay: '碼頭的風很大。周維安攔下跳板，把所有人帶回戲院的舞台。' }[A.how] || '妳一個一個把他們請到台上。沒有人坐下。'; await D.line('', via, { cap: `${fmt(S.time)}　／　主舞台` });
    if (who === 'shen') { D.on('gao', { dist: 1.7 }); await D.line('高啟明', '「偵探，大家都在等。是誰？」', { actor: 'gao' }); wide(); await me('「拿走第七卷的人，是沈月白。」'); } else { D.on(who, { dist: 1.8 }); await D.line('', `${nameOf(who)}站在燈下，看著妳。`); await me(`「換走第七卷的人，是${nameOf(who)}。」`); }
    if (f('bribed')) { D.on('gao', { dist: 1.6 }); await D.line('高啟明', '「……我們不是談好了嗎？」', { actor: 'gao' }); await me('「信封在這裡。一千五，一張都沒少。」'); await D.line('', '周維安看了看信封，又看了看妳，把它收進證物袋。'); f('bribed', false); f('bribeRefused', true); }

    if (wrong) {
      for (const [k, a, knows, b] of WRONG[who].lines) { const t = !knows || knows() ? a : b; if (k) D.on(k, { dist: 1.55, side: k === who ? .4 : -.45 }); else wide(); await D.line(k ? nameOf(k) : '', t, { actor: k }); }
      D.hush(); const c = await G.ui.choose({ title: '台上很安靜', text: '沒有一個人看起來鬆了一口氣。除了一個。', options: [{ label: '收回這句話', note: '「……我說早了。」回去繼續查。每個人都會記得這件事。', value: 'back' }, { label: '堅持指認', note: '讓周維安把人帶走。', value: 'go' }] });
      S.stats.wrong++; if (c !== 'go') { await me('「……是我說早了。對不起。」'); D.on('gao', { dist: 1.6 }); await D.line('高啟明', '「偵探也會累的。早點回去休息吧。」', { actor: 'gao' }); G.world.curtain?.set?.(c0 ?? .15); await D.close(); for (const k of new Set([...cast, who])) { const n = S.npc[k] ||= {}; n.trust = clamp((n.trust ?? 30) - (k === who ? 25 : 8), 0, 100); G.npcs.remember?.(k, k === who ? 'accusedWrong' : 'accusedOther'); } f('accused', false); G.player.teleport(0, 0, -36.4 + 2, Math.PI); if (!G.world.at(G.player.pos)) G.player.teleport(0, 0, -13, Math.PI); G.player.teleport(...ANCHORS['lobby.center'].slice(0, 3), Math.PI); G.world.enter(G.world.zone('lobby'), true); G.lights.snap(G.camera); S.time = Math.min(S.time + 1200, 109200); G.story.note(`我在所有人面前指認了${nameOf(who)}，然後收回了那句話。`, { src: '主舞台', kind: 'event' }); await G.ui.fade(0, .8); api.active = false; G.state.save('auto'); return; }
      G.world.curtain?.set?.(c0 ?? .15); await D.close(); return api.end('wrong', { ans: A.ans, proof: A.proof, lost: 5 });
    }

    /* 高啟明：五道防線 */
    let lost = 0, miss = 0; const used = new Set();
    for (const [i, r] of ROUNDS.entries()) {
      const conceded = f(r.flag) && (r.id !== 'moon' || f('zhaoBroke') || f('zhaoMoon')); D.on('gao', { dist: 1.5 + .1 * i, side: i % 2 ? -.5 : .5, fov: 31 });
      if (conceded) { await D.line('高啟明', r.pass, { actor: 'gao' }); if (r.passer) { D.on(r.passer, { dist: 1.5 }); await D.line(nameOf(r.passer), r.passed, { actor: r.passer }); } else { await me(r.passed); } await D.line('', r.done); continue; }
      for (const t of r.says) await D.line('高啟明', t, { actor: 'gao' }); let ok = false; const pre = A.proof[{ alibi: 'when', touch: 'who', moon: 'moon', reel: 'where', name: 'why' }[r.id]] || [];
      for (let n = 0; n < 2 && !ok; n++) {
        D.hush(); const ev = await pick({ title: `當面對質　${i + 1} / ${ROUNDS.length}`, claim: r.says.join('<br>'), have: n ? [] : pre.slice(0, 2), max: 2, ok: '擺到他面前', cancel: '無話可說' }); if (!ev || !ev.length) { miss++; break; }
        ok = hit(ev, r.by, r.both); if (ok) { G.audio.sfx?.('paper'); const key = Object.keys(r.win).find(k => ev.includes(k)); D.cut([.9, 1.62, -41.1], [0, 1.5, -43.1], 34, { secs: 1.6 }); for (const t of r.win[key] || Object.values(r.win)[0]) await me(t); ev.forEach(x => used.add(x)); D.on('gao', { dist: 1.15, side: .3, fov: 28 }); D.figs.gao?.set(i > 2 ? 'cower' : 'stand', { mood: 'tense' }); await D.line(r.done.startsWith('「') ? '高啟明' : '', r.done, { actor: r.done.startsWith('「') ? 'gao' : undefined }); }
        else { miss++; S.stats.wrong++; D.figs.gao?.set('arms'); await D.line('高啟明', ['「妳拿這個做什麼？這跟我說的，是兩件事。」', '「偵探，大家都淋了一晚上的雨。拿點像樣的出來。」', '「……就這樣？」'][(i + n) % 3], { actor: 'gao' }); }
      }
      if (!ok) { lost++; D.on('gao', { dist: 1.6 }); await D.line('高啟明', '「看來妳也說不出來。」', { actor: 'gao' }); if (lost >= 3) break; }
    }
    const loc = has('white') || S.items.whitereel || A.ans.where === 'locker', acc = accuracy(A.ans), won = lost <= 1 && loc && acc >= .7 && A.ans.how === 'swap';
    if (!won) {
      D.on('gao', { dist: 1.7 }); if (lost > 1) { await D.line('高啟明', '「說完了？那麼各位，散場吧。」', { actor: 'gao' }); } else if (!loc) { await D.line('高啟明', '「說得很精彩。那麼，膠卷呢？」', { actor: 'gao' }); await D.line('', '沒有人答得出來。原版不在這裡。'); } else { await D.line('高啟明', '「妳說的每一件事，都差那麼一點。」', { actor: 'gao' }); await D.line('', '他沒有否認，也沒有承認。周維安的筆停在半空。'); }
      G.world.curtain?.set?.(c0 ?? .15); await D.close(); return api.end('partial', { ans: A.ans, proof: A.proof, lost, miss });
    }
    /* 揭曉 */
    if (!has('white')) { D.on('zhou', { dist: 1.6 }); const [ask, got] = f('reelGone') ? ['「高先生，行李箱麻煩打開。」', '換洗衣物底下，壓著一只白色的片盤。三個孔。他連毛巾都包好了。'] : f('reelMoved') ? ['「高先生，車鑰匙。」', '十分鐘後，周維安提著一只白色片盤走回台上。三個孔，還沾著雨。'] : ['「乙列。陸先生，備用鑰匙。」', '五分鐘後，周維安提著一只白色片盤，從放映間走回台上。三個孔，邊上沾著灰。']; await D.line('周維安', ask, { actor: 'zhou' }); wide(); await D.line('', got); f('reelRecovered', true); } else { D.on('zhou', { dist: 1.6 }); await D.line('周維安', f('reportSigned') ? '「東西在這裡，失主的簽名也有了。這下是案子了。」' : '「東西在這裡，失主也在這裡。單子我帶著，現在就可以簽。」', { actor: 'zhou' }); }
    D.on('gao', { dist: 1.3, fov: 28 }); await D.line('高啟明', '「……我也扛過燈架。二十年前，也沒有人記得我的名字。」', { actor: 'gao' }); if (!D.figs.shen) { wide(); await D.line('', '布幕後面有腳步聲。沈月白走了出來。她一直在聽。'); }
    const { actor } = await import('./cine.js'); if (!D.figs.shen) { const a = actor({ id: 'shen', at: [6.8, 0, -44.6], yaw: -1.2 }); if (a) { D.figs.shen = a; a.walk([COURT.shen.slice(0, 3)], 1.2, x => { x.pose = 'stand'; x.face([0, 0, -40]); }); } await wait(.4); }
    D.cut([1.2, 1.7, -40.6], [2.2, 1.45, -43.2], 36, { secs: 2.4 }); await D.line('沈月白', met ? '「妳來了。謝謝妳沒有相信我的聲音。」' : '「偵探。我們還沒有好好見過面。」', { actor: 'shen' }); D.on('ye', { dist: 1.45 }); await D.line('葉晴', '「……它還在。」', { actor: 'ye' }); D.on('lu', { dist: 1.5 }); await D.line('陸川', '「樓下還有人沒走。廣播一聲，他們會回來的。」', { actor: 'lu' }); D.cut([.4, 1.7, -39.8], [-.4, 1.4, -43], 44, { secs: 2.5 }); await D.line('沈月白', '「偵探，妳會怎麼做？」', { actor: 'shen' }); D.hush();
    const eighth = f('watchedFilm8') && G.story.starCount() >= 5; let c = null; while (c === null) c = await G.ui.choose({ title: '最後一場放映', text: '白色的片盤就在妳手裡。', options: [{ label: ENDINGS.public.name, note: '把原版放上去。讓每一位觀眾，親眼看見真正的署名。', value: 'public' }, { label: ENDINGS.private.name, note: '先問葉晴想怎麼做。讓她親自決定，哪一天站在台前。', value: 'private' }, ...(eighth ? [{ label: '第八遍', note: '「原版之後，還有一卷。八厘米的。」', value: 'eighth' }] : [])] });
    G.world.curtain?.set?.(c0 ?? .15); await D.close(); return api.end(c, { ans: A.ans, proof: A.proof, lost, miss, used: [...used] });
  }

  /* ───────── 評分 ───────── */
  const accuracy = a => { const tot = CHARGE.reduce((s, c) => s + c.weight, 0); return CHARGE.reduce((s, c) => s + (a?.[c.id] === c.answer ? c.weight : 0), 0) / tot; };
  function grade(id, { ans = {}, proof = {}, lost = 0, miss = 0 }) {
    const S = G.state.S, acc = accuracy(ans), key = Object.keys(EVIDENCE).filter(k => EVIDENCE[k].key), chain = Object.values(G.story.proof()).filter(a => a.length).length / Object.keys(PROOF).length, cover = Object.keys(S.ev).length / Object.keys(EVIDENCE).length, solved = ['public', 'private', 'eighth'].includes(id), rec = G.recon.score?.() || null;
    let s = acc * 48 + chain * 16 + cover * 18 + (solved ? 14 : 0) + Math.min(4, G.story.starCount()); s -= Math.min(12, S.stats.wrong * 2) + Math.min(6, (S.stats.hints || 0)) + Math.min(6, S.stats.caught * 2); if (id === 'silence' || id === 'escape') s = Math.min(s, 40); if (id === 'wrong') s = Math.min(s, 35); s = Math.round(clamp(s, 0, 100));
    return { id, ans, proof, acc: Math.round(acc * 100), score: s, lost, miss, ev: Object.keys(S.ev).length, keyHave: key.filter(has).length, keyAll: key.length, chain: Math.round(chain * 5), stars: G.story.starCount(), hints: S.stats.hints || 0, wrong: S.stats.wrong, caught: S.stats.caught, photos: S.photos.length, broken: Object.values(S.claims).filter(c => c.state === 'broken').length, t: S.time, play: S.playtime, rec, quests: Object.values(S.quests).filter(q => q.done).length };
  }
  const WORD = s => s >= 92 ? ['無懈可擊', '每一句謊話都有了出處。這座港口的鐘，因為妳準了三分鐘。'] : s >= 78 ? ['老練', '妳知道什麼時候該開口，什麼時候該先把燈關掉。'] : s >= 60 ? ['敏銳', '方向沒有錯。還有幾個抽屜，妳經過了，沒有打開。'] : s >= 40 ? ['差了幾格', '膠卷就是這樣。少了幾格，故事就會變成另一個故事。'] : ['天還沒亮', '霧港的雨常常下一整夜。下一次，慢慢走。'];

  /* ───────── 結案報告 ───────── */
  function showReport(id, again) {
    return new Promise(res => {
      const E = ENDINGS[id], R = G.state.S.ending.report, solved = ['public', 'private', 'eighth'].includes(id), [rank, word] = WORD(R.score); let unveil = solved, tab = 'sum';
      const mins = Math.round(R.play / 60), L = G.ui.layer({ id: 'report', cls: 'report', title: '結案報告', wide: true, esc: !!again, html: `<div class="rep-head"><div class="rep-stamp">${E.rank}</div><div><h3>${E.heading}</h3><p>${E.name}　·　${fmt(R.t)}</p></div><div class="rep-score"><b>${R.score}</b><small>${rank}</small></div></div><div class="rep-tabs" role="tablist">${[['sum', '調查評價'], ['qa', `推理　${R.acc}%`], ['time', '完整時間線'], ['miss', '遺漏的證據']].map(([k, n]) => `<button type="button" role="tab" data-tab="${k}">${n}</button>`).join('')}</div><div class="rep-pane"></div><div class="rep-foot">${btn('walk', again ? '收起' : '在清晨的霧港走走', 'arrow', 'primary')}${btn('letter', '散場後，還有一封信', 'mail', 'quiet')}${solved ? btn('other', '另一個結局', 'film', 'quiet') : ''}${btn('pre', '回到指認之前', 'undo', 'quiet')}${R.stars >= 5 ? btn('memory', '星票放映', 'star', 'quiet') : ''}${btn('quit', '回到標題', 'back', 'quiet')}</div>`,
        onClose: () => res(), actions: { walk: () => L.close(), letter: () => letter(), pre: () => rewind(), quit: () => { G.state.save('auto'); G.reboot('title'); }, memory: () => memory(), other: async () => { const o = ['public', 'private', ...(f('watchedFilm8') && R.stars >= 5 ? ['eighth'] : [])].filter(x => x !== id); const c = o.length === 1 ? o[0] : await G.ui.choose({ title: '另一個結局', options: o.map(x => ({ label: ENDINGS[x].name, value: x })) }); if (!c) return; L.onClose = null; L.close(true); f('ended', false); api.active = false; await api.end(c, { replay: true, report: { ...R, id: c }, ans: R.ans }); res(); } } });
      const pane = $('.rep-pane', L.body); L.on(L.body, 'click', e => { const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); G.audio.sfx?.('paper', { vol: .5 }); } if (e.target.closest('[data-veil]')) { unveil = true; draw(); } }); draw();
      function draw() {
        for (const b of $$('[data-tab]', L.body)) b.setAttribute('aria-selected', b.dataset.tab === tab); const veil = t => `<div class="rep-veil"><p>${t}</p>${`<button type="button" class="btn" data-veil><span>還是讓我看看</span></button>`}</div>`; pane.scrollTop = 0;
        if (tab === 'sum') pane.innerHTML = `<div class="rep-grid"><p class="rep-word">${word}</p><dl><dt>推理正確率</dt><dd>${R.acc}%</dd><dt>證據鏈</dt><dd>${R.chain} / 5</dd><dt>關鍵證物</dt><dd>${R.keyHave} / ${R.keyAll}</dd><dt>全部證物</dt><dd>${R.ev} / ${Object.keys(EVIDENCE).length}</dd><dt>戳破的謊話</dt><dd>${R.broken}</dd>${R.rec ? `<dt>現場重建吻合</dt><dd>${R.rec.agree ?? 0} 項${R.rec.conflict ? `，矛盾 ${R.rec.conflict} 項` : ''}</dd>` : ''}</dl><dl><dt>說錯的時候</dt><dd>${R.wrong}</dd><dt>被當場撞見</dt><dd>${R.caught}</dd><dt>要過的提示</dt><dd>${R.hints}</dd><dt>拍下的照片</dt><dd>${R.photos}</dd><dt>星票</dt><dd>${R.stars} / 5</dd><dt>支線</dt><dd>${R.quests} / 3</dd><dt>調查時間</dt><dd>${mins >= 60 ? Math.floor(mins / 60) + ' 小時 ' : ''}${mins % 60} 分</dd></dl></div>`;
        if (tab === 'qa') pane.innerHTML = Object.keys(R.ans).length ? `<ul class="rep-qa">${CHARGE.map(c => { const a = R.ans[c.id], ok = a === c.answer, nm = k => c.type === 'person' ? PEOPLE[k]?.name : c.options[k]; return `<li class="${ok ? '' : 'no'}">${ic(ok ? 'check' : 'close', 18)}<b>${c.q}</b><span>妳的答案：${a ? nm(a) : '留白'}</span>${!ok && unveil ? `<em>實情：${nm(c.answer)}</em>` : ''}</li>`; }).join('')}</ul>${unveil ? '' : veil('答錯的地方沒有寫出實情。妳還可以回到指認之前，再走一次。')}` : '<div class="rep-veil"><p>妳沒有指認任何人。</p></div>';
        if (tab === 'time') { if (!unveil) { pane.innerHTML = veil('完整時間線會說出那一晚的全部經過。'); return; } const own = (w, t, z) => FACTS.some(x => x.who === w && Math.abs(x.t - t) < 100 && x.by.some(has)), rows = Object.entries(TRUTH).flatMap(([w, a]) => a.map(([t, at, what]) => ({ w, t, z: ZONES[ANCHORS[at]?.[4]]?.name || '', what, known: own(w, t) }))).sort((a, b) => a.t - b.t); pane.innerHTML = `<table class="rep-time"><tbody>${rows.map(r => `<tr class="${r.known ? 'known' : ''}"><td>${fmt(r.t)}</td><td>${PEOPLE[r.w].name}</td><td>${r.what}<br><small>${r.z}</small></td><td>${r.known ? '已查證' : ''}</td></tr>`).join('')}</tbody></table>`; }
        if (tab === 'miss') { const m = Object.keys(EVIDENCE).filter(k => !has(k)), s = Object.keys(STARS).filter(k => !G.state.S.stars[k]); pane.innerHTML = m.length || s.length ? `<div class="rep-miss">${m.map(k => `<div><b>${unveil ? EVIDENCE[k].name : '？'}</b><small>${EVIDENCE[k].src}</small></div>`).join('')}${s.map(k => `<div><b>一張星票</b><small>${STARS[k].hint}</small></div>`).join('')}</div>` : '<div class="rep-veil"><p>每一只抽屜都打開過了。</p></div>'; }
      }
    });
  }
  function sealed() { try { return JSON.parse(document.querySelector('#sealed').textContent); } catch { return { to: LETTER.to, message: '', from: '' }; } }
  function letter() { const d = sealed(); G.audio.sfx?.('paper'); G.ui.document({ style: 'letter', pages: [`<h3>${esc(d.to)}：</h3><p class="big">${esc(d.message).replace(/\n/g, '<br>')}</p><footer>${esc(d.from)}</footer>`] }); }
  function memory() { let i = 0; const L = G.ui.layer({ id: 'memory', cls: 'confirm', title: '星票放映', html: '<div class="starmem"></div>', actions: { next: () => { if (++i >= MEMORY.length) L.close(); else d(); } } }), d = () => { L.body.innerHTML = `<div class="starmem"><small class="gold">${MEMORY[i][0]}</small><p class="big">${MEMORY[i][1]}</p><div class="row center">${btn('next', i === MEMORY.length - 1 ? '收起' : '繼續', 'arrow', 'primary')}</div></div>`; }; d(); }
  return api;
}
