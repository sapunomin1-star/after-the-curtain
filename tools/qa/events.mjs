// 動態事件（不開瀏覽器）：AREAS=all node tools/qa/events.mjs 事件名（見 events-cases.mjs）
import fs from 'node:fs';
import { boot, d, G, said, T, THREE } from './sim-events.mjs';
const [,, name, load] = process.argv;
// 虛擬計時器：setTimeout 跟著模擬時間走
let vt = 0; const q = []; const real = globalThis.setTimeout; globalThis.setTimeout = (fn, ms = 0) => { const h = { t: vt + ms / 1000, fn, unref() {} }; q.push(h); return h; }; globalThis.clearTimeout = h => { const i = q.indexOf(h); if (i >= 0) q.splice(i, 1); };
const yieldM = () => new Promise(r => setImmediate(r));
export async function run(s, until) { for (let t = 0; t < s; t += .1) { d.step(.099); vt += .1; for (let i = 0; i < q.length;) { if (q[i].t <= vt) { const h = q.splice(i, 1)[0]; try { h.fn(); } catch (e) { console.log('TIMER ERR', e.message); } } else i++; } await yieldM(); if (until && until()) return t; } return -1; }
if (load) { G.state.adopt(JSON.parse(fs.readFileSync(load, 'utf8'))); }
await boot(); G.updaters.add(dt => {});
const S = () => G.state.S, F = (k, v) => G.state.flag(k, v), n = id => G.npcs.get(id), z = id => n(id).zone?.id || n(id).zone, tm = () => { const t = S().time; return `${Math.floor(t / 3600) % 24}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`; };
const out = []; const P = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); };
let mark = 0; const dump = (re = /./) => { const l = said.slice(mark).filter(x => typeof x === 'string' ? !/^S:/.test(x) && re.test(x) : true); mark = said.length; for (const x of l) P('   «', x); };
const at = (id, dy = .02) => { const p = G.nav.nodes.get(id).p; d.tp(p.x, p.y + dy, p.z); }; const time = (h, m = 0) => { S().time = T(h, m); for (const x of G.npcs.list.values()) {} G.bus.emit('timeskip', { from: 0, to: S().time }); };
const save = f => fs.writeFileSync(f, G.state.exportText()); const dist = id => G.player.pos.distanceTo(n(id).pos).toFixed(1);
const lines = []; let pick = () => 0; G.dialogue.auto = (k, o, c) => { if (k === 'line') P('   ' + (o.me ? '我' : o.side ? '＊' : o.name) + '｜' + o.text); if (k === 'choose') { const i = pick(o, c); P('   [' + o.map((x, j) => (j === i ? '●' : '') + x.q).join(' / ') + ']'); return i; } if (k === 'menu') return { k: 'leave' }; };
const X = { P, dump, at, time, save, dist, run, S, F, n, z, tm, d, G, T, said, setPick: f => { pick = f; } };
const C = (await import('./events-cases.mjs')).default; try { await C[name](X); } catch (e) { console.log('FAIL', e.stack.slice(0, 600)); } dump(); P('ERR', G.errors, 'time', tm()); process.exit(0);
