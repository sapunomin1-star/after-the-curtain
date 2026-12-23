// sim.mjs 加上真正的人物、對話、事件與結局
// 真的人物、對話（自動挑選）、事件；結局只記錄呼叫
import { d, G, THREE, said } from '../sim.mjs';
const R = new URL('../../src/', import.meta.url).href, imp = p => import(R + p);
export const SAID = said;
globalThis.ImageData = class { constructor(a, w, h) { if (typeof a === 'number') { this.width = a; this.height = w; this.data = new Uint8ClampedArray(a * w * 4); } else { this.data = a; this.width = w; this.height = h; } } };
const talkLog = []; export { talkLog };
const [{ makeNpcs }, { makeDialogue }, { makeEvents }, { makeFinale }, data, sched] = await Promise.all(['npc/npc.js', 'npc/dialogue.js', 'systems/events.js', 'story/finale.js', 'story/data.js', 'npc/schedule.js'].map(imp));
export { data, sched };
const layer = () => ({ el: { querySelector: () => stubEl(), querySelectorAll: () => [stubEl(), stubEl(), stubEl()] }, body: stubEl(), on() {}, close() {} });
function stubEl() { const e = { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => stubEl(), querySelectorAll: () => [], insertAdjacentHTML() {}, scrollIntoView() {}, setAttribute() {}, children: [{}, {}, {}, {}], set innerHTML(v) {}, get innerHTML() { return ''; } }; return e; }
export const UI = { choose: [], fades: 0, confirm: true, layers: [] };
const over = { layer: o => { UI.layers.push(o); return Object.assign(layer(), { o }); }, choose: async o => { talkLog.push('〔選擇〕' + o.title + '：' + o.options.map(x => x.label).join('／')); const w = UI.choose.shift(); return typeof w === 'function' ? w(o) : w === undefined ? (o.options[0].value ?? 0) : w; }, confirm: async () => UI.confirm, cine() {}, letterbox() {}, card() {}, top: () => null, instrument() {} };
const ui0 = G.ui; G.ui = new Proxy(over, { get: (o, k) => k in o ? o[k] : ui0[k], set: (o, k, v) => { o[k] = v; return true; } });
globalThis.requestAnimationFrame ??= () => 0;
G.npcs = makeNpcs(); G.dialogue = makeDialogue(); G.events = makeEvents(); G.finale = makeFinale(); G.recon = new Proxy({ score: () => ({ placed: 0, agree: 0, conflict: 0 }), active: false, spot() {}, console() {} }, { get: (o, k) => k in o ? o[k] : k === 'then' ? undefined : () => {} });
G.finale.calls = []; G.finale._end = G.finale.end; G.finale.end = (id, o) => { G.finale.calls.push([id, o]); G.state.flag('ended', true); };
G.finale._accuse = G.finale.accuse; G.finale.accuse = how => { G.finale.calls.push(['accuse', how]); };
G.bus.emit('worldready'); for (const n of ['npcs', 'events']) await G[n].ready?.();
G.view = null;
/* 主迴圈：加上人物、對話、事件 */
const { STEP } = await imp('engine/physics.js');
export const tick = dt => { G.dt = dt; G.frame++; G.clock.update(dt); G.player.update(dt); G.interact.update(dt); G.npcs.update?.(dt); G.dialogue.update?.(dt); G.events.update?.(dt); G.world.update(); for (const u of G.updaters) u(dt); G.physics.writeBack(); G.lights.update(dt, G.camera); };
const dv = await imp('core/dev.js'); dv.installDev({ tick, draw() {}, begin() { G.state.playing = true; } }); export const D = globalThis.__dev;
export const sleep = ms => new Promise(r => setTimeout(r, ms));
/** 跑 s 秒，讓 Promise 有機會前進 */
export async function run(s, dt = 1 / 60) { for (let t = 0; t < s; t += dt) { tick(dt); if (((t / dt) | 0) % 6 === 0) await sleep(0); } }
/** 對話自動機：plan 是一串動作；line 全部跳過 */
export function script(plan = [], prefer = []) {
  const q = [...plan]; let ev = null;
  G.dialogue.auto = (kind, x, c) => {
    if (kind === 'line') { talkLog.push((x.me ? '妳' : x.name || '＊') + '：' + x.text); return; }
    if (kind === 'choose') { const qs = x.map(o => o.q); let i = qs.findIndex(s => prefer.some(p => s.includes(p))); if (i < 0) i = 0; talkLog.push(`〔${qs.join('／')}〕→${i + 1}`); return i; }
    if (kind === 'evidence') { talkLog.push('〔出示〕' + ev); return ev; }
    if (kind === 'menu') { const a = q.shift(); if (!a) return { k: 'leave' }; talkLog.push('〔' + a.join(' ') + '〕'); const all = x.tabs.flatMap(t => t.items);
      if (a[0] === 'ask') { const it = all.find(i => i.tp?.id === a[1]); if (!it) { talkLog.push('！沒有題目 ' + a[1] + '　有：' + all.map(i => i.tp?.id || i.k).join()); return script.next(x, c); } return { k: 'ask', item: it, tab: 'case' }; }
      if (a[0] === 'deny') { const it = all.find(i => i.k === a[1]); if (!it || it.off) { talkLog.push('！不能反駁 ' + a[1]); return script.next(x, c); } ev = a.slice(2); return { k: 'deny', item: it, tab: 'said' }; }
      if (a[0] === 'show') { ev = a.slice(1); return { k: 'show' }; } return { k: a[0] }; }
  };
  script.next = (x, c) => G.dialogue.auto('menu', x, c);
}
export async function talk(id, plan, prefer) { const i0 = talkLog.length; script(plan, prefer); let done = false; const p = G.dialogue.talk(id); Promise.resolve(p).then(() => { done = true; }); for (let i = 0; i < 400 && (!done || G.dialogue.active); i++) { tick(1 / 60); await sleep(0); } G.dialogue.auto = null; return { done, log: talkLog.slice(i0) }; }
export async function phone(num, id = 'lobby', plan = [], prefer = []) { const i0 = talkLog.length; script(plan, prefer); let r; const ctx = { phoneId: id, internal: ['lobby', 'stage', 'booth', 'office', 'cctv', 'dressing', 'script', 'basement'].includes(id) }; let done = false; G.dialogue.phoneCall(num, ctx).then(x => { r = x; done = true; }); for (let i = 0; i < 400 && !done; i++) { tick(1 / 60); await sleep(0); } G.dialogue.auto = null; return { r, log: talkLog.slice(i0) }; }
/** 存一份、還原一份：只還原狀態（世界物件不重建） */
export { d, G, THREE };
