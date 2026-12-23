// 特寫模式：鏡頭移到機關前，解放滑鼠，直接點選、拖曳場景裡的真實零件（保險箱、配電盤、監視器、撥號盤……）。
import * as THREE from 'three';
import { G, smooth, esc, clamp, damp } from '../core/g.js';
import { ic } from '../ui/icons.js';

export function makeCloseup() {
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(), v = new THREE.Vector3(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), lk = new THREE.Vector3(), near = new THREE.Vector2(); let cur = null, out = null, EX = 0, irisT = 0;
  const pose = c => { const p = new THREE.Vector3(...(c.at.isVector3 ? c.at.toArray() : c.at)), l = new THREE.Vector3(...(c.look.isVector3 ? c.look.toArray() : c.look)); M.lookAt(p, l, UP); return { p, l, q: new THREE.Quaternion().setFromRotationMatrix(M), fov: c.fov || 42 }; };
  // 檯燈底下的白紙離鏡頭只有半公尺：照度太高就收光圈，手電筒也跟著收光，字才看得清楚
  const iris = dt => { const R = G.render; EX ||= R.exposure; if (cur) { const g = cur.goal; if ((irisT -= dt) < 0) { irisT = .1; lk.copy(g.p).sub(g.l); const d = lk.length() || .3; cur.ex = EX * clamp(3.2 / (G.lights.illum(g.l, lk.divideScalar(d)) + .01), .06, 1); G.lights.torchGain = Math.min(1, d ** 1.6 / 40); } } else G.lights.torchGain = 1; const w = cur?.ex || EX; if (R.exposure !== w) R.exposure = Math.abs(R.exposure - w) < .002 ? w : damp(R.exposure, w, 7, dt); };
  const api = {
    get active() { return !!cur; }, get current() { return cur; },
    /** {id, title, hint, cam:{at,look,fov}, parts:[{obj|node, label, verb, use(part,hit), drag(dx,dy,part,e), start(part,hit), end(part), enabled()}], html, actions, build(layer), onKey(action,view)→true, onClose, tick(dt,view), pause:false, sway:.012}
     *  parts 的 obj 可為 THREE.Object3D 或 Node；座標皆為世界座標。回傳 view：{layer, parts, add(part), camera(cam, 秒), hint(文字), close()} */
    open(o) {
      if (cur) cur.close(); let drag = null, moved = 0; const goal = pose(o.cam), view = cur = { o, t: 0, dur: .55, from: null, goal, parts: [] }; out = null;
      const L = view.layer = G.ui.layer({ id: 'closeup', cls: 'closeup', bare: true, sound: false, pause: !!o.pause, html: `${o.title ? `<div class="i-title"><h2>${esc(o.title)}</h2></div>` : ''}<div class="i-spot"></div>${o.html || ''}<div class="i-bar"><div class="i-hint">${o.hint || ''}</div><button type="button" class="btn quiet" data-act="close">${ic('undo', 18)}<span>離開</span></button></div>`, actions: o.actions, onKey: a => o.onKey?.(a, view), onClose: () => { out = { t: 0, dur: .4, p: G.camera.position.clone(), q: G.camera.quaternion.clone(), fov: G.camera.fov }; const d = drag; drag = null; d?.p.end?.(d.p); cur = null; o.onClose?.(view); } });
      Object.assign(view, { add: p => { view.parts.push(p); return p; }, remove: p => { view.parts = view.parts.filter(x => x !== p); }, camera: (c, s = .5) => { view.from = { p: G.camera.position.clone(), q: G.camera.quaternion.clone(), fov: G.camera.fov }; view.goal = pose(c); view.t = 0; view.dur = s; }, hint: t => { L.el.querySelector('.i-hint').innerHTML = t; }, close: () => L.close(), pick });
      (o.parts || []).forEach(view.add); const spot = L.el.querySelector('.i-spot'); const val = (x, p) => (typeof x === 'function' ? x(p) : x) || '', tag = p => (val(p.verb, p) + '　' + val(p.label, p)).trim(); view.retitle = () => { const p = view.hov, on = !p.enabled || p.enabled(); if (!on) { view.hov = null; spot.classList.remove('show'); return; } const t = tag(p); if (spot.textContent !== t) spot.textContent = t; }; const at = e => m.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1));
      function pick() { const b = cast(m); if (b) return b; for (let i = 0; i < 6; i++) { const h = cast(near.set(m.x + Math.cos(i * 1.047) * 18 / innerWidth, m.y + Math.sin(i * 1.047) * 18 / innerHeight)); if (h) return h; } return null; } // 細桿、輪輻的縫隙：差幾個像素也算指到
      function cast(m) { ray.setFromCamera(m, G.camera); let best = null; for (const p of view.parts) { if (p.enabled && !p.enabled()) continue; const root = p.obj?.obj || p.obj || p.node?.obj; if (!root) continue; const h = ray.intersectObject(root, true).find(x => x.object.visible); if (h && (!best || h.distance < best.h.distance)) best = { p, h }; } return best; }
      L.on(L.el, 'pointerdown', e => { if (e.target.closest('button,input,select,[data-ui]') || e.button !== 0) return; at(e); const b = pick(); if (!b) return; drag = { p: b.p, h: b.h, x: e.clientX, y: e.clientY }; moved = 0; L.el.setPointerCapture(e.pointerId); b.p.start?.(b.p, b.h); });
      L.on(L.el, 'pointermove', e => { at(e); if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); drag.p.drag?.(dx, dy, drag.p, e); return; } const p = e.target.closest?.('button,input,select,[data-ui]') ? null : pick()?.p; L.el.style.cursor = p ? p.drag ? 'grab' : 'pointer' : ''; view.hov = p; spot.classList.toggle('show', !!p?.label); if (p?.label) { spot.textContent = tag(p); spot.style.left = e.clientX + 'px'; spot.style.top = e.clientY + 'px'; } });
      view.held = () => !!drag; /* 拖曳時鏡頭不跟著游標晃，軸心才不會跑掉 */ const up = () => { const d = drag; drag = null; if (!d) return; d.p.end?.(d.p); if (moved < 6) d.p.use?.(d.p, d.h); }; L.on(L.el, 'pointerup', up); L.on(L.el, 'pointercancel', up); L.on(L.el, 'wheel', e => { e.preventDefault(); at(e); const b = pick(); (b?.p.wheel || o.wheel)?.(Math.sign(e.deltaY), b?.p); }, { passive: false }); L.on(L.el, 'contextmenu', e => e.preventDefault());
      o.build?.(L, view); return view;
    },
    close() { cur?.close(); },
    /** 站在 p 的人會不會擋在特寫鏡頭和機關之間（擋到就先不畫他） */
    blocks(p) { if (!cur) return false; const { p: a, l: b } = cur.goal, x = b.x - a.x, z = b.z - a.z, t = clamp(((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1), 0, .9); return a.y > p.y - .3 && a.y < p.y + 2.6 && Math.hypot(p.x - a.x - x * t, p.z - a.z - z * t) < .48; },
    /** 主迴圈在玩家鏡頭更新後呼叫 */
    update(dt, cam) {
      iris(dt);
      if (cur) { const c = cur; c.from ||= { p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov }; c.t = Math.min(1, c.t + dt / c.dur); const k = smooth(c.t); cam.position.lerpVectors(c.from.p, c.goal.p, k); cam.quaternion.slerpQuaternions(c.from.q, c.goal.q, k); const s = c.o.sway ?? .004; if (s && !G.state.prefs.reduced) { if (!c.held?.()) { const e = Math.min(1, dt * 9); c.sx = (c.sx || 0) + (m.x - (c.sx || 0)) * e; c.sy = (c.sy || 0) + (m.y - (c.sy || 0)) * e; } v.set((c.sx || 0) * s * 4, (c.sy || 0) * s * 3, 0).applyQuaternion(cam.quaternion); cam.position.addScaledVector(v, k); } cam.fov = c.from.fov + (c.goal.fov - c.from.fov) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (c.hov?.label) c.retitle(); c.o.tick?.(dt, c); }
      else if (out) { out.t = Math.min(1, out.t + dt / out.dur); const k = smooth(out.t), p = cam.position.clone(), r = q.copy(cam.quaternion).clone(), f = cam.fov; cam.position.lerpVectors(out.p, p, k); cam.quaternion.slerpQuaternions(out.q, r, k); cam.fov = out.fov + (f - out.fov) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (out.t >= 1) out = null; }
    },
  };
  return api;
}
