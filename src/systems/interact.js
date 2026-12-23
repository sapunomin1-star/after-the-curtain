// 準星互動：射線對焦、提示、使用、按住拖曳、搬運剛體。
import * as THREE from 'three';
import { G, clamp, damp } from '../core/g.js';
import { GROUP } from '../engine/physics.js';

export function makeInteract() {
  const targets = new Map(), animators = new Set(), v = new THREE.Vector3(), w = new THREE.Vector3();
  /* 全世界兩千多個目標，每格逐一檢查太慢：每隔十幾格依位置篩出身邊的幾十個（留四公尺餘裕，門與抽屜移動不會漏掉） */
  const near = []; let nearT = 0, nearX = 1e9, nearZ = 0, nearN = 0;
  const nearby = o => {
    if (--nearT > 0 && targets.size === nearN && Math.abs(o.x - nearX) + Math.abs(o.z - nearZ) < 1) return near;
    nearT = 14; nearN = targets.size; nearX = o.x; nearZ = o.z; near.length = 0;
    for (const x of targets.values()) { if (!x.assist) continue; if (G.dev && x.node) x.node.obj.updateWorldMatrix(true, false); const e = x.node && x.node.obj.matrixWorld.elements, px = e ? e[12] : x.at ? x.at[0] : 0, pz = e ? e[14] : x.at ? x.at[2] : 0, r = x.range + 4; if (x.node?.kind === 'dynamic' || Math.abs(px - o.x) < r && Math.abs(pz - o.z) < r) near.push(x); }
    return near;
  };
  const api = {
    targets, focus: null, hit: null, carrying: null, captureLook: null, grab: null, lastUse: 0,
    /** 登記一個可互動目標。
     *  t: {id, label, verb|()=>字串, use(t,hit), range, enabled(), node, box:{c,half}, at, rot, drag:{start,move,end}, tools:{uv,print,blood,magnifier,…}, inspect(), desc, assist, zone} */
    add(t) {
      t.range ??= 2.1; t.assist ??= true;
      if (targets.has(t.id)) console.warn('重複的互動 id：', t.id);
      targets.set(t.id, t);
      if (t.node) {
        t.node.owner = t; t.zone ??= t.node.zone.id;
        for (const c of t.node.colliders) { const m = G.physics.info.get(c.handle); if (m) m.target = t; }
        if (t.box !== false) { // 感應盒：預設取模型包圍盒再放大一點
          let b = t.box; if (!b) { const bb = t.node.bounds(), s = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), p = t.pad ?? .02; b = { c: c.toArray(), half: [s.x / 2 + p, s.y / 2 + p, s.z / 2 + p] }; }
          t.box = b;
          const o = new THREE.Group(); t.node.obj.add(o); t.sensorObj = o;
          const body = t.node.body && t.node.kind === 'dynamic' ? t.node.body : G.physics.body('kinematic', o); t.sensorBody = body === t.node.body ? null : body;
          if (t.sensorBody) (t.node.sensors ||= []).push({ body, obj: o });
          t.collider = G.physics.attach(body, b.c, b.half, null, { target: t, zone: t.zone }, { sensor: true });
        }
      } else if (t.at) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(Array.isArray(t.rot) ? t.rot : [0, t.rot || 0, 0]))); t.collider = G.physics.sensor(t.at, t.half || (t.size || [.3, .3, .3]).map(x => x / 2), q, { target: t, zone: t.zone }); }
      return t;
    },
    get: id => targets.get(id),
    remove(id) { const t = targets.get(id); if (!t) return; targets.delete(id); if (t.collider && !t.node) G.physics.removeCollider(t.collider); if (api.focus === t) api.focus = null; },
    center(t, out = new THREE.Vector3()) { if (t.node) { const c = t.box?.c || [0, 0, 0]; t.node.obj.updateWorldMatrix(true, false); return out.set(...c).applyMatrix4(t.node.obj.matrixWorld); } return out.set(...(t.at || [0, 0, 0])); },
    live(t) { if (t.dead || (t.enabled && !t.enabled())) return false; if (t.zone && !t.openable?.door && !G.world.isVisible(t.zone)) return false; if (t.inside) { const c = api.openables.get(t.inside); if (c && (c.amount ?? 1) < .35) return false; } return true; },
    openables: new Map(),
    /** 每影格活動中的動畫物件 */
    animate(a) { animators.add(a); }, animators,

    scan() {
      const { origin, dir } = G.player.ray;
      const h = G.physics.ray(origin, dir, 7, { mask: 0xffff & ~GROUP.PLAYER, sensors: true, predicate: (m, c) => m.player ? false : m.target ? api.live(m.target) || !c.isSensor() : !c.isSensor() });
      let t = h?.meta.target && api.live(h.meta.target) && h.dist <= h.meta.target.range ? h.meta.target : null, hit = h;
      if (!t) { // 輔助：準星附近的小物件
        let best = .075; const lim = h ? h.dist + .12 : 9;
        for (const x of nearby(origin)) {
          if (x.zone && !x.openable?.door && !G.world.isVisible(x.zone)) continue;
          api.center(x, v); w.subVectors(v, origin); const d = w.length(); if (d > x.range || d > lim || d < .1) continue; const a = w.angleTo(dir) - Math.min(.06, (x.box ? Math.max(...x.box.half) : .05) / d * .5); if (a < best && api.live(x)) { const b = G.physics.blocked(origin, v, { slack: .12, predicate: m => m.target !== x }); if (!b) { best = a; t = x; hit = { dist: d, point: v.clone(), normal: w.clone().multiplyScalar(-1 / d), meta: { target: x } }; } } }
      }
      api.hit = hit; if (t !== api.focus) { api.focus = t; G.bus.emit('focus', t); }
    },
    use(t = api.focus) {
      if (!t || !api.live(t)) return false;
      const now = performance.now(); if (now - api.lastUse < 180 && !G.dev) return false; api.lastUse = now;
      t.use?.(t, api.hit); G.bus.emit('use', { id: t.id, target: t }); return true;
    },
    /** 搬運剛體：物體會被拉向視線前方 */
    carry(node, t) { if (api.carrying) return; const c = { node, t, dist: 1.05, spin: 0, q: new THREE.Quaternion() }; const r = node.body.rotation(); c.q.set(r.x, r.y, r.z, r.w).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -G.player.yaw)); node.body.setGravityScale(0, true); node.body.setAngularDamping(6); api.carrying = c; G.audio?.sfx?.('pickup', { at: node.obj.position }); G.bus.emit('carry', node); },
    drop(power = 0) { const c = api.carrying; if (!c) return; api.carrying = null; api.focus = null; const b = c.node.body; b.setGravityScale(1, true); b.setAngularDamping(.6); if (power) { const d = G.player.ray.dir; b.setLinvel({ x: d.x * power, y: d.y * power + 1, z: d.z * power }, true); G.audio?.sfx?.('throw'); } c.t?.onDrop?.(c.node); G.bus.emit('drop', c.node); },
    carryFixed() {
      const c = api.carrying; if (!c) return; const b = c.node.body, { origin, dir } = G.player.ray;
      const p = b.translation(), tx = origin.x + dir.x * c.dist, ty = origin.y + dir.y * c.dist - .08, tz = origin.z + dir.z * c.dist;
      const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z, L = Math.hypot(dx, dy, dz); if (L > 2.2) { api.drop(); return; }
      const k = Math.min(13, 9 / Math.max(L, .2) + 7); b.setLinvel({ x: dx * k, y: dy * k, z: dz * k }, true);
      const want = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), G.player.yaw + c.spin).multiply(c.q), cur = b.rotation(), q = new THREE.Quaternion(cur.x, cur.y, cur.z, cur.w).invert().premultiply(want); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      const a = 2 * Math.acos(clamp(q.w, -1, 1)), s = Math.sqrt(Math.max(1e-6, 1 - q.w * q.w)); b.setAngvel({ x: q.x / s * a * 10, y: q.y / s * a * 10, z: q.z / s * a * 10 }, true);
    },
    update(dt) {
      for (const a of [...animators]) if (a.tick(dt) === false) animators.delete(a);
      if (G.ui?.blocking() || !G.state.playing || api.sealed) { if (api.focus) { api.focus = null; G.bus.emit('focus', null); } return; }
      if (api.grab) return;
      if (api.carrying) { const h = api.carrying.hint ||= { id: '~carry', verb: '放下', label: () => (api.carrying?.t?.label || '') + '　左鍵丟出　R 轉向' }; if (api.focus !== h) { api.focus = h; G.bus.emit('focus', h); } return; }
      api.scan();
    },
    endGrab() { const g = api.grab; if (!g) return; api.grab = null; api.captureLook = null; g.end?.(); },
    startGrab(g) { api.grab = g; api.captureLook = (dx, dy) => g.move(dx, dy); g.start?.(); },
  };
  G.bus.on('fixed', () => api.carryFixed());
  G.bus.on('press:use', () => { if (!G.input.active() || G.player.tween) return; if (api.carrying) { api.drop(); return; } if (G.player.seat && !api.focus) { G.bus.emit('standup'); return; } api.use(); });
  G.bus.on('mouse:0', down => {
    if (!down) { api.endGrab(); return; }
    if (G.ui?.blocking()) return;
    if (api.carrying) { api.drop(4.5); return; }
    if (G.tools?.active && G.tools.active !== 'none') return;      // 手上有工具：由工具系統處理
    const t = api.focus; if (!t) return;
    if (t.drag && api.live(t)) { let moved = 0; const t0 = performance.now(); api.startGrab({ start: () => t.drag.start?.(t), move: (dx, dy) => { moved += Math.abs(dx) + Math.abs(dy); t.drag.move(dx, dy, t); }, end: () => { t.drag.end?.(t); if (moved < 6 && performance.now() - t0 < 260) api.use(t); } }); }
    else api.use(t);
  });
  G.bus.on('mouse:2', down => { if (G.ui?.blocking()) return; if (api.carrying && down) { return; } const t = api.focus; if (down && t?.inspect && api.live(t) && !(G.tools?.active && G.tools.active !== 'none')) { t.inspect(t); return; } G.player.zoom = down ? 2.1 : 1; });
  G.bus.on('wheel', d => { if (api.carrying) api.carrying.dist = clamp(api.carrying.dist - d * .12, .6, 1.8); });
  G.bus.on('press:rotate', () => { if (api.carrying) api.carrying.spin += Math.PI / 6; });
  G.bus.on('hits', hits => { const now = performance.now(); for (const h of hits) { const r = h.rec; if (now - (r.lastHit || 0) < 130) continue; const vv = r.body.linvel(), sp = Math.hypot(vv.x, vv.y, vv.z); if (h.force < 25 && sp < .6) continue; r.lastHit = now; const n = r.obj.userData.node; G.audio?.impact?.(n?.impact || 'wood', clamp(h.force / 400 + sp * .1, .08, 1), r.obj.getWorldPosition(new THREE.Vector3())); G.bus.emit('impact', { node: n, force: h.force }); } });
  return api;
}
