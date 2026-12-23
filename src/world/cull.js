// 遠處小物剔除：畫面上小到看不清的物件、關著的抽屜裡的東西不送去繪製。只動圖層遮罩，不碰 visible，
// 因此不影響碰撞、互動與存檔。望遠鏡或變焦會縮小視角，門檻跟著降低。
// 隔著門窗看見的鄰區門檻較高（越遠越高）；發光的東西再小也是夜裡的一個亮點，門檻較低。
import * as THREE from 'three';
import { G } from '../core/g.js';

export function makeCull() {
  const zones = new Map(), state = new WeakMap(), boxes = new Set(), eye = new THREE.Vector3(); let t = 0, again = 0;
  const show = (e, on) => { if (on === !e.off) return; e.off = !on; if (on) e.o.layers.mask = e.mask; else { e.mask = e.o.layers.mask; e.o.layers.mask = 0; } };
  function scan(id) {
    const z = G.world.zone(id); if (!z) return; const list = [], inside = new Map();
    for (const x of G.interact.targets.values()) { if (!x.inside || !x.node || x.zone !== id) continue; const op = G.interact.openables.get(x.inside); if (op && (op.sounds?.open === 'drawer' || boxes.has(x.inside))) inside.set(x.node.obj, op); }
    (function walk(o, op, moving) {
      op = inside.get(o) || op; moving ||= !!o.userData.node || !!o.userData.figure;
      if (o.isMesh && !o.isInstancedMesh && o.frustumCulled && !o.isSkinnedMesh && !o.userData.caster) {
        let e = state.get(o); if (!e) { const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); e = { o, r: 0, op: null, off: false, mask: 0, c: new THREE.Vector3(NaN), moving, dim: o.material.isMeshBasicMaterial || o.material.emissive?.getHex() ? .45 : 1 }; o.updateWorldMatrix(true, false); e.r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (moving && e.r > 0 && e.r < .09) o.castShadow = false; state.set(o, e); }
        e.op = op; if (e.r > 0 && e.r < 1.2 || op) list.push(e);
      }
      for (const c of o.children) walk(c, op, moving);
    })(z.group, null, false);
    zones.set(id, list);
  }
  const api = {
    /** 這些容器（除抽屜外）關著時，裡面的東西不畫 */
    boxes(...ids) { ids.forEach(i => boxes.add(i)); },
    rescan: scan, zones,
    /** 照相、監視器等另設鏡頭時，暫時全部顯示 */
    all(on = true) { for (const l of zones.values()) for (const e of l) if (on) show(e, true); t = 0; },
    changed() { t = 1; },
    update(dt) {
      if ((t += dt) < .13) return; t = 0; const cam = G.camera, k = .0098 * Math.tan(cam.fov * Math.PI / 360) / .767, every = G.tools?.active === 'scope' || G.recon?.active; eye.setFromMatrixPosition(cam.matrixWorld);
      const see = [...G.world.visible]; if (see.length) { const id = see[again++ % see.length]; if (again % 6 === 0 || !zones.has(id)) scan(id); }
      for (const [id, list] of zones) { const vis = G.world.visible.has(id) && !every, near = id === G.world.current?.id; for (const e of list) { let on = true; if (vis) { if (e.op && e.op.amount < .02 && e.op.goal < .02) on = false; else { if (e.moving || e.c.x !== e.c.x) e.c.copy(e.o.geometry.boundingSphere.center).applyMatrix4(e.o.matrixWorld); const D = e.c.distanceTo(eye); on = e.r > k * e.dim * D * (e.off ? 1.07 : 1) * (near || D < 5 ? 1 : Math.min(2.4, 1 + (D - 5) * .14)); } } show(e, on); } }
    },
  };
  G.bus.on('zone', () => { t = 1; for (const id of G.world.visible) scan(id); });
  return api;
}
