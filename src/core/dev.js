// 開發與自動測試介面（只有 ?dev 才啟用）：手動推進時間、傳送、自動行走、直接互動。
import * as THREE from 'three';
import { G } from './g.js';
import { STEP } from '../engine/physics.js';

const NOOP = () => { };
/** 尚未載入的系統以空殼代替，讓其他模組能單獨測試 */
export function stub(name) {
  const t = { missing: true }; if (name === 'dialogue') t.talk = NOOP; if (name === 'npcs') t.list = new Map();
  return new Proxy(t, { get: (o, k) => k in o ? o[k] : k === 'then' ? undefined : ['active', 'pending', 'current', 'held'].includes(k) ? null : ['update', 'ready', 'play', 'after', 'start'].includes(k) ? undefined : NOOP });
}
export function installDev({ tick, draw, begin }) {
  const d = window.__dev = {
    /** 開始遊戲並略過序幕 */
    start(o = {}) { G.state.S.flags.prologue = 1; begin(false); if (o.at) d.tp(...o.at); d.input(); d.step(.1); return d.info(); },
    input() { G.input.dragLook = true; G.ui.root.querySelector('#resume')?.classList.remove('show'); },
    tp(x, y, z, yaw = 0, pitch = 0) { G.player.teleport(x, y, z, yaw, pitch); G.world.enter(G.world.at(G.player.view), true); G.weather.snap(); G.lights.snap(G.camera); d.step(.05); return d.info(); },
    step(s = .5, dt = 1 / 60) { d.input(); for (let t = 0; t < s; t += dt) tick(dt); return true; },
    draw() { draw(1 / 60); },
    /** 看向世界座標 */
    look(x, y, z) { const e = G.player.eyePos(), dx = x - e.x, dy = y - e.y, dz = z - e.z; G.player.yaw = G.player.syaw = Math.atan2(-dx, -dz); G.player.pitch = G.player.spitch = Math.atan2(dy, Math.hypot(dx, dz)); d.step(.03); },
    lookAt(id) { const t = G.interact.get(id); if (!t) return 'no target'; const c = G.interact.center(t); d.look(c.x, c.y, c.z); return G.interact.focus?.id || null; },
    /** 像玩家一樣對準並按 E；回傳實際對到的目標 id */
    use(id) { const f = d.lookAt(id); G.interact.lastUse = 0; G.bus.emit('press', 'use'); G.bus.emit('press:use'); d.step(.05); return f; },
    /** 不管距離與視線，直接觸發 */
    force(id) { const t = G.interact.get(id); if (!t) return false; t.use?.(t, null); d.step(.05); return true; },
    press(a) { G.input.press(a); d.step(.05); }, key(code) { window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); d.step(.05); },
    hold(a, s) { G.input.hold(a, true); d.step(s); G.input.hold(a, false); },
    /** 以真實碰撞走到 [x,z]；走不到時回傳卡住的位置 */
    walk(x, z, o = {}) { const p = G.player; let still = 0, t = 0; while (t < (o.time || 30)) { const dx = x - p.pos.x, dz = z - p.pos.z, L = Math.hypot(dx, dz); if (L < (o.near || .18)) break; p.auto = { x: dx / L, z: dz / L, run: o.run }; const a = p.pos.clone(); tick(STEP); t += STEP; still = a.distanceTo(p.pos) < .004 ? still + STEP : 0; if (still > .7) { p.auto = null; return { ok: false, at: p.pos.toArray().map(v => +v.toFixed(2)), to: [x, z] }; } } p.auto = null; const L = Math.hypot(x - p.pos.x, z - p.pos.z); return { ok: L < .5, at: p.pos.toArray().map(v => +v.toFixed(2)), t: +t.toFixed(1) }; },
    /** 沿導航圖從一節點走到另一節點，途中自動開門 */
    walkNav(a, b, o = {}) { const path = G.nav.path(a, b); if (!path) return { ok: false, why: 'no path' }; if (!o.stay) { const n = G.nav.nodes.get(a).p; d.tp(n.x, n.y + .02, n.z); } for (let i = 1; i < path.length; i++) { const l = G.nav.nodes.get(path[i - 1]).links.get(path[i]), n = G.nav.nodes.get(path[i]); if (l.door) { const op = G.interact.openables.get(l.door); if (op && op.amount < .5) { op.unlock?.(true); op.swingFrom?.(G.player.pos); op.go(1); d.step(1.2); } } const r = d.walk(n.p.x, n.p.z, o); if (!r.ok) return { ok: false, seg: [path[i - 1], path[i]], ...r }; if (Math.abs(G.player.pos.y - n.p.y) > 1.2) return { ok: false, why: 'height', seg: [path[i - 1], path[i]], at: r.at, want: n.p.toArray() }; } return { ok: true, n: path.length }; },
    info() { return { pos: G.player.pos.toArray().map(v => +v.toFixed(2)), zone: G.world.current?.id, focus: G.interact.focus?.id || null, time: G.clock.text(), ui: G.ui.stack.map(l => l.id), ev: Object.keys(G.state.S.ev), errors: G.errors.slice(0, 8), calls: G.render.r.info.render.calls, tris: G.render.r.info.render.triangles }; },
    /** 列出某區所有互動目標 */
    targets(zone) { return [...G.interact.targets.values()].filter(t => !zone || t.zone === zone).map(t => ({ id: t.id, zone: t.zone, label: typeof t.label === 'function' ? t.label() : t.label, at: G.interact.center(t).toArray().map(v => +v.toFixed(2)) })); },
    /** 檢查導航：孤立節點、被牆擋住的連線 */
    navCheck(zones) { const out = [], v = new THREE.Vector3(), w = new THREE.Vector3(), seen = new Set(); for (const n of G.nav.nodes.values()) { if (zones && !zones.includes(n.zone)) continue; if (!n.links.size) out.push(['孤立', n.id]); for (const [k, l] of n.links) { const key = [n.id, k].sort().join('|'); if (seen.has(key)) continue; seen.add(key); const m = G.nav.nodes.get(k); const dy = Math.abs(n.p.y - m.p.y); if (dy > .6) continue; v.copy(n.p).setY(n.p.y + .7); w.copy(m.p).setY(m.p.y + .7); const h = G.physics.blocked(v, w, { slack: .02, predicate: x => !x.node }); if (h) out.push(['被擋', n.id, k, h.point.toArray().map(q => +q.toFixed(2)), h.meta.zone]); } } return out; },
    G, THREE,
  };
}
