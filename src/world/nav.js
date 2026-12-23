// 導航圖：節點、連線、A* 尋路。門以 id 掛在連線上，NPC 經過時會自己開門。
import * as THREE from 'three';
import { G } from '../core/g.js';
import { ANCHORS } from './layout.js';

export function makeNav() {
  const nodes = new Map();
  const api = {
    nodes,
    node(id, p, zone) { if (nodes.has(id)) { console.warn('重複的導航節點', id); return; } nodes.set(id, { id, p: new THREE.Vector3(...p), zone, links: new Map() }); },
    link(a, b, door, o = {}) { const x = nodes.get(a), y = nodes.get(b); if (!x || !y) { console.error('導航連線缺少節點', a, b); return; } door ??= x.links.get(b)?.door; const c = o.cost || x.p.distanceTo(y.p) * (1 + Math.abs(x.p.y - y.p.y) * .1); x.links.set(b, { c, door }); y.links.set(a, { c, door }); },
    /** 最近的節點。同層優先；needSight 時需無遮擋 */
    nearest(p, { zone, sight = false, max = 40 } = {}) { let best = null, bd = max; for (const n of nodes.values()) { if (zone && n.zone !== zone) continue; if (!n.links.size) continue; const d = Math.hypot(n.p.x - p.x, (n.p.y - p.y) * 4, n.p.z - p.z); if (d >= bd) continue; if (sight && G.physics.blocked(new THREE.Vector3(p.x, p.y + .9, p.z), new THREE.Vector3(n.p.x, n.p.y + .9, n.p.z), { predicate: m => !m.node })) continue; best = n; bd = d; } return best; },
    /** 回傳節點 id 陣列；avoid(linkInfo, a, b) 為 true 時不走該連線 */
    path(from, to, { avoid } = {}) {
      if (from === to) return [from]; const A = nodes.get(from), B = nodes.get(to); if (!A || !B) return null;
      const open = [[A.p.distanceTo(B.p), from]], g = new Map([[from, 0]]), prev = new Map(), closed = new Set();
      while (open.length) {
        let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, id] = open.splice(k, 1)[0]; if (closed.has(id)) continue; closed.add(id);
        if (id === to) { const out = [to]; let c = to; while (prev.has(c)) out.unshift(c = prev.get(c)); return out; }
        for (const [nb, l] of nodes.get(id).links) { if (closed.has(nb) || avoid?.(l, id, nb)) continue; const d = g.get(id) + l.c; if (d < (g.get(nb) ?? Infinity)) { g.set(nb, d); prev.set(nb, id); open.push([d + nodes.get(nb).p.distanceTo(B.p), nb]); } }
      }
      return null;
    },
    /** 路徑總長（公尺） */
    length(path) { let s = 0; for (let i = 1; i < path.length; i++) s += nodes.get(path[i - 1]).p.distanceTo(nodes.get(path[i]).p); return s; },
    /** 沿路徑走了 dist 公尺後的位置與朝向 */
    along(path, dist, out = new THREE.Vector3()) { for (let i = 1; i < path.length; i++) { const a = nodes.get(path[i - 1]).p, b = nodes.get(path[i]).p, d = a.distanceTo(b); if (dist <= d || i === path.length - 1) { out.lerpVectors(a, b, d ? Math.min(1, dist / d) : 1); return { p: out, yaw: Math.atan2(a.x - b.x, a.z - b.z), i, done: dist >= d && i === path.length - 1 }; } dist -= d; } return { p: out.copy(nodes.get(path[0]).p), yaw: 0, i: 0, done: true }; },
    /** 開發用：找出孤立的節點群 */
    islands() { const seen = new Set(), out = []; for (const id of nodes.keys()) { if (seen.has(id)) continue; const q = [id], g = []; seen.add(id); while (q.length) { const x = q.pop(); g.push(x); for (const nb of nodes.get(x).links.keys()) if (!seen.has(nb)) { seen.add(nb); q.push(nb); } } out.push(g); } return out.sort((a, b) => b.length - a.length); },
  };
  for (const [id, a] of Object.entries(ANCHORS)) api.node(id, [a[0], a[1], a[2]], a[4]);
  return api;
}
