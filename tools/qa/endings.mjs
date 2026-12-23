// 各結局與指認情境（不開瀏覽器）：AREAS=all node tools/qa/endings.mjs [正規表示式篩選]
import { D as d, G, THREE, run, talk, phone, talkLog, SAID, sleep, UI, data, script, tick } from './sim-people.mjs';
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { install } = createRequire(import.meta.url)('../walkthrough.cjs');
globalThis.window ??= globalThis; install(d); const B = window.__bot, S = () => G.state.S, P = () => G.player.pos, H = Math.PI / 2;
const OUT = process.env.LOG || new URL('./endings.log', import.meta.url).pathname; fs.writeFileSync(OUT, ''); const log = (...a) => { const t = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(t); fs.appendFileSync(OUT, t + '\n'); };
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const zone = () => G.world.current?.id, at = () => P().toArray().map(v => +v.toFixed(2));
const cold = () => { S().time = (23 * 60) * 60; for (const o of G.interact.openables.values()) { if (o.goal > .02 && !/curtain/.test(o.id)) { try { o.go(0); } catch {} } } for (const k of Object.keys(S().obj)) if (k.endsWith('#u')) delete S().obj[k]; S().items = {}; const keep = S().flags.prologue; S().flags = { prologue: keep }; B.blocked.clear(); d.step(1.6); };
const T = (h, m = 0) => (h * 60 + m) * 60; const setTime = t => { const from = S().time; if (t > from) G.clock.skip(t - from); else { S().time = t; G.bus.emit('skip', { from, to: t }); } d.step(.4); };
const give = (...k) => k.forEach(i => G.story.giveItem(i, 1, { silent: true })); const node = n => { const p = G.nav.nodes.get(n).p; d.tp(p.x, p.y + .02, p.z); };
let ok = 0, bad = 0; const R = async (name, f) => { if (only && !only.test(name)) return; cold(); SAID.length = 0; let r; try { r = await f(); } catch (e) { r = 'ERR ' + e.stack.split('\n').slice(0, 3).join(' | '); } const good = r === true; good ? ok++ : bad++; log(good ? '✓' : '✗', name, good ? '' : r, zone(), at(), good ? '' : SAID.slice(-3)); };
const reachs = async (n, yes = true) => { const r = await B.go(n); return r.ok === yes ? true : r; };
const both = async (...l) => { for (const [k, v] of l) if (v !== true) return [k, v]; return true; };
d.start({ at: [0, 0, -9, 0] }); await run(1);
/** 只走這個門：站在外側，按門把，走過去 */
const through = async (id, from, to, expect = true) => { d.tp(...from); d.step(.2); const o = await B.door(id); if (!!o !== expect) return { door: id, opened: o, said: SAID.slice(-2) }; if (!expect) return true; const w = d.walk(to[0], to[2], { near: .3, time: 8 }); return w.ok ? true : { door: id, walk: w }; };


/** 對準、按 E；跳出檢視就收下 */
const take = async id => { G._insp = null; const r = await B.use(id); d.step(.2); const v = G._insp; if (v) { const f = v.take || v.onTake || v.done; try { f?.(); } catch (e) { return { ok: false, why: e.message }; } d.step(.2); } return { ...r, insp: v ? Object.keys(v).join() : null }; };
const accept = async id => { G._insp = null; const r = await B.use(id); d.step(.2); if (G._insp) { G._insp.onAccept?.(); G._insp.onClose?.(); d.step(.2); } return r; };
const script_ = (n, p) => script([], p), waitFor = async (f, s) => { for (let t = 0; t < s && !f(); t += .5) { await run(.5, 1 / 30); await sleep(60); } };
G.dev = true; G.ui.document = o => { SAID.push('D:' + o.title); setTimeout(() => o.onClose?.(), 5); }; const until = (h, m) => setTime(T(h, m));
const fresh = () => { S().npc = {}; S().claims = {}; S().ev = {}; S().items = {}; S().flags = { prologue: 1 }; S().notes = []; S().quests = {}; S().events = {}; S().time = T(22, 14); G.events.running.clear(); for (const n of G.npcs.list.values()) { n.talking = false; n.alert = 0; G.npcs.release?.(n.id); G.npcs.hold?.(n.id, null); } G.bus.emit('skip', { from: S().time, to: S().time }); d.step(.5); };
const F = f => G.state.flag(f), ev = (...l) => l.forEach(e => G.story.addEvidence(e, { silent: true })); const Q = (n, f) => R(n, async () => { fresh(); return f(); });
const npcs = () => [...G.npcs.list.values()].map(n => `${n.id}:${n.zone?.id || n.zone}`).join(' ');
/* —— 結局：真的 finale.js / cine.js / films.js，介面用最小的替身 —— */
const { cineNext, cineActive } = await import('../../src/story/cine.js');
const mk = () => { const kids = {}, L = {}; const e = { style: {}, dataset: {}, _h: '', textContent: '', classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, set innerHTML(v) { e._h = v; if (e.onhtml) e.onhtml(v); }, get innerHTML() { return e._h; }, querySelector: s => kids[s] ||= mk(), querySelectorAll: () => [], addEventListener: (t, f) => { L[t] = f; }, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, closest: () => null, focus() {}, offsetWidth: 1, scrollTop: 0, L }; return e; };
const doc0 = globalThis.document, TXT = []; globalThis.document = new Proxy({}, { get: (t, k) => k === 'createElement' ? n => { if (n !== 'div') return doc0.createElement(n); const e = mk(); e.querySelector('p').onhtml = v => { if (v) TXT.push(v.replace(/<b>(.*?)<\/b>/, '$1：').replace(/<[^>]+>/g, '')); }; return e; } : doc0[k] });
G.weather.lightning ??= () => {}; let O = {}, LAY = {}, rep = null; G.ui.stack = []; const click = (h, ds) => h({ target: { closest: s => (s === 'button' || Object.keys(ds).some(k => s === `[data-${k}]`)) ? { dataset: ds, disabled: false } : null } });
G.ui.layer = o => { const body = mk(), hs = []; const L = { id: o.id, body, el: mk(), on: (n, t, f) => hs.push(f), close: () => { delete LAY[o.id]; o.onClose?.(); }, get onClose() { return o.onClose; }, set onClose(v) { o.onClose = v; } }; LAY[o.id] = L; body._h = o.html || '';
  setTimeout(async () => {
    if (o.id === 'charge') { for (const [k, v] of Object.entries(O.charge)) { const shown = body._h.includes(`data-q="${k}" data-v="${v}"`); if (!shown) { TXT.push(`［指認書］沒有 ${k}=${v} 這個選項`); continue; } if (!new RegExp(`data-q="${k}" data-v="${v}" aria-pressed="true"`).test(body._h)) await hs[0]({ target: { closest: () => ({ dataset: { q: k, v } }) } }); } if (O.peek) { O.peek = body._h; L.close(); return; } await hs[0]({ target: { closest: () => ({ dataset: { go: '' } }) } }); }
    if (o.id === 'pick') { const w = Object.entries(O.court || {}).find(([k]) => o.html.includes(k)); if (!w) { TXT.push('［對質］無話可說'); L.close(); return; } for (const m of o.html.matchAll(/data-e="(\w+)" aria-pressed="(\w+)"/g)) if ((m[2] === 'true') !== w[1].includes(m[1])) hs[0]({ target: { closest: () => ({ dataset: { e: m[1] } }) } }); TXT.push('［對質］→ ' + w[1]); o.actions.ok(); }
    if (o.id === 'report') { rep = { o, L, body }; }
  }, 0); return L; };
G.ui.choose = async o => { const i = Math.max(0, o.options.findIndex(x => new RegExp(O.pick || '^$').test(x.label + (x.note || '')))); TXT.push(`［選擇］${o.options.map(x => x.label).join('／')} → ${o.options[i].label}`); return o.options[i].value ?? i; };
G.finale.end = G.finale._end; G.finale.accuse = G.finale._accuse; globalThis.sessionStorage ??= { setItem() {}, getItem: () => null, removeItem() {} }; let booted = null; G.reboot = h => { booted = h; };
const spin = async (stop, secs = 150) => { const t0 = Date.now(); while ((Date.now() - t0) / 1000 < secs) { for (let i = 0; i < 6; i++) { tick(1 / 20); G.view?.(G.camera, 1 / 20); } cineNext(); await sleep(1); if (stop()) return true; } return false; };
const GOOD = { who: 'gao', how: 'swap', why: 'credit', when: 'b', where: 'locker', moon: 'stop' }, ALL = ['letter', 'print', 'receipt', 'clock3', 'negative', 'credits', 'order', 'angleroof', 'man', 'shen', 'ye', 'lu', 'tape'], COURT = { '十點零一分': ['negative'], '片盒我一根': ['print'], '東巷': ['angleroof'], '預告片': ['receipt'], '導演是我': ['credits'] };
const prep = o => { fresh(); S().ending = undefined; S().stats.wrong = 0; S().stars = {}; for (const s of o.stars || []) S().stars[s] = 1; Object.assign(S().flags, o.flags); ev(...(o.ev || ALL)); if (o.items) give(...o.items); S().time = T(...(o.time || [26])); S().board = { hypo: { proof: {} } }; localStorage.removeItem?.('ss3d.pre'); G.finale.active = false; rep = null; TXT.length = 0; O = { charge: GOOD, court: COURT, pick: 'x', ...o }; };
const F1 = (n, o, end) => R(n, async () => { prep(o); if (o.go) await o.go(); else G.finale.accuse(o.how || 'board'); const done = await spin(() => rep || (end === null && !G.finale.active)); if (o.show !== undefined) log(TXT.slice(o.show).join('\n     ')); if (!done) return { why: '沒走完', t: TXT.slice(-4) }; if (end === null) return !F('ended') && !F('accused') && zone() === 'lobby' && G.player.control ? true : { f: S().flags, z: zone() }; const E = S().ending; const r = E.report, tabs = {}; for (const t of ['qa', 'time', 'miss']) { } rep.o.actions.walk(); await spin(() => !G.finale.active, 5); await run(.5); if (E.id !== end) return { got: E.id, t: TXT.slice(-8) }; log(`    ${end}　分數 ${r.score}　正確 ${r.acc}　輸 ${r.lost}　證據鏈 ${r.chain}　${TXT.length} 句`); return F('ended') && zone() === 'street' && G.player.control && !G.view ? true : { z: zone(), c: G.player.control, v: !!G.view }; });
for (const w of ['shen', 'ye', 'lu', 'zhao', 'man']) { await F1(`指錯 ${w}：收回`, { charge: { who: w }, ev: ['letter'], pick: '收回', time: [23], show: w === 'shen' ? 0 : 3 }, null); await F1(`指錯 ${w}：堅持`, { charge: { who: w }, ev: ['letter'], pick: '堅持', time: [23] }, 'wrong'); }
await F1('partial：沒有證物', { ev: ['tape'], court: {} }, 'partial');
await F1('partial：沒有原版，也答錯地方', { charge: { ...GOOD, where: 'lane' }, show: -8 }, 'partial');
await F1('partial：名字對，做法錯', { charge: { who: 'gao', how: 'steal', where: 'locker' }, items: ['whitereel'], show: -8 }, 'partial');
await F1('public：原版在櫃子', { pick: '公開|原版放上去', show: -14 }, 'public');
await F1('public：原版在車上', { flags: { reelMoved: true }, pick: '原版放上去', show: -22 }, 'public');
await F1('private：原版在行李箱、05:50', { flags: { reelMoved: true, reelGone: true, gaoGone: true, shenFound: true }, pick: '親自決定', time: [29, 50], show: -24 }, 'private');
await F1('eighth：真的看過八厘米＋五張星票', { ev: [...ALL, 'white'], items: ['whitereel'], flags: { shenFound: true, watchedFilm8: true, reportSigned: true, gaoBroke: true, zhaoBroke: true, gaoReel: true, gaoAlibi: true, gaoMotive: true }, stars: ['clock', 'flower', 'pearls', 'window', 'umbrella'], pick: '第八遍', show: 0 }, 'eighth');
await F1('沒看過八厘米 → 沒有第三個選項', { ev: [...ALL, 'white'], stars: ['clock', 'flower', 'pearls', 'window', 'umbrella'], pick: '第八遍', show: -16 }, 'public');
await F1('指認時已經 06:28', { time: [30, 28], pick: '原版放上去', flags: { gaoGone: true, reelMoved: true, reelGone: true } }, 'public');
await F1('06:30 逃脫（事件）', { flags: { gaoGone: true, reelGone: true, reelMoved: true }, time: [30, 29], go: async () => { node('police.desk'); }, show: 0 }, 'escape');
await F1('06:30 沉默（事件）', { flags: { gaoGone: true, bribed: true }, time: [30, 29], go: async () => { node('police.desk'); }, show: 0 }, 'silence');
await F1('收了錢還是指認 → 當場交出信封', { flags: { bribed: true }, pick: '原版放上去' }, 'public');
await R('指認書不洩漏', async () => { const c = {}; for (const [n, e] of [['剛開始', ['letter', 'ticket']], ['查了一半', ['letter', 'ticket', 'mic', 'tape', 'lu', 'mirror', 'box']], ['都齊了', ALL]]) { prep({ ev: e, peek: 1, charge: {} }); if (n !== '剛開始') for (const k of ['ye', 'lu', 'zhao', 'man', 'gao']) (S().npc[k] ||= {}).talk = { n: 1, v: {}, shown: {}, said: {}, ready: {}, log: [], told: 0, cold: 0 }; G.finale.accuse('board'); await sleep(20); c[n] = [...String(O.peek).matchAll(/data-q="(\w+)" data-v="(\w+)"/g)].map(m => m[1] + ':' + m[2]).join(' '); } log('   ', c); return true; });
log(ok, bad, G.errors.slice(0, 6)); process.exit(0);
