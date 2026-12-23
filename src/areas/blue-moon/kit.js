// 街南兩個模組（藍月／分局）共用的小工具：座位、紙張、分房顯示、牆面文件、共用小零件。
import * as THREE from 'three';
import { G } from '../../core/g.js';
import { quat } from '../../world/builder.js';
import { ctx, pad, bx, bc, cy, cc, rod, labelMat } from '../../props/interior/base.js';
import { sitSpot } from '../../props/interior/seats.js';
import { paint, paperBase, print as print0, hand, rule, frame, stamp, leaf, handWrap, MODELS } from '../../props/models.js';
import { tint } from '../../props/interior/base.js';
import { drawTexture, pictureMat, ownMat, FONT } from '../../engine/materials.js';
export { THREE, G, quat, ctx, pad, bx, bc, cy, cc, rod, labelMat, paint, paperBase, hand, rule, frame, stamp, leaf, handWrap, MODELS, tint, drawTexture, pictureMat, ownMat, FONT };

/** 鉛印字，(px,py) 為左上角 */
export const print = (x, s, px, py, size, o = {}) => print0(x, s, px, py + size / 2, size, { a: 'left', ...o });

export const PI = Math.PI, H = PI / 2, S = PI, E = H, W = -H;   // 正面朝向：E 東、W 西、S(π) 北；0 南
export const T = (h, m = 0) => (h * 60 + m) * 60;
export const flag = id => G.state.S.flags[id];
export const say = (t, s) => G.ui.caption(t, s);
export const obj = id => G.state.S.obj[id];
export const wood = (c = '#4b2b19', rough) => ['wood', { color: c, ...(rough && { rough }) }];
export const plain = (c, rough, metal) => ['plain', { color: c, ...(rough !== undefined && { rough }), ...(metal !== undefined && { metal }) }];
export const steel = (c = '#8d9391', rough = .4) => ['metal', { color: c, rough }];

/** 坐得下的位置（人物也會來坐）。rot 使局部 +z 為坐下後面對的方向 */
export const sit = (z, id, at, rot = 0, o = {}) => sitSpot(ctx(z, { at, rot }), id, [0, o.y ?? .6, .02], 0, { label: '座位', ...o });

/** 把 fn 內建立的可動物件歸到同一組；鏡頭不在任何一個 boxes 內就整組不畫（關著門的小房間）。
 *  boxes:[[x0,z0,x1,z1,y0,y1]]；when() 為真時一律顯示 */
export function room(z, boxes, fn, when) {
  const g = new THREE.Group(), old = z.group; g.name = z.id + '.room'; old.add(g); z.group = g; try { fn(); } finally { z.group = old; }
  G.updaters.add(() => { if (!G.world.isVisible(z.id)) return; const p = G.camera.position; g.visible = !!when?.() || boxes.some(b => p.x > b[0] && p.z > b[1] && p.x < b[2] && p.z < b[3] && p.y > (b[4] ?? -9) && p.y < (b[5] ?? 99)); });
  return g;
}
/** 牆上紙張的朝向：正面朝 yaw 的方向、上緣朝上 */
export const wallRot = (yaw, tilt = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(H, yaw, tilt, 'YXZ'));
/** 畫好的一張紙 → build(B)。w,h 公尺；draw(x,w,h)；k 每公尺像素 */
export function sheet(key, w, h, draw, { k = 1500, back, curl = .003, c = '#e8dcc0', seed = 3, folds, fold } = {}) {
  const mk = (n, d) => paint(`sm:${key}:${n}`, Math.round(w * k), Math.round(h * k), (x, W, H) => { paperBase(x, W, H, { c, seed, fold: (fold || []).map(f => Array.isArray(f) ? f : ['y', f]) }); d?.(x, W, H); });
  return B => leaf(B, { w, h, front: mk('f', draw), back: mk('b', back), curl, folds, nx: 6, nz: 8 });
}
/** 印刷告示牌：木框＋紙。at 牆面，yaw 面向 */
export function plate(z, at, yaw, text, w, h, o = {}) { const B = z.at(at, yaw); B.box({ c: [0, 0, .008], size: [w + .03, h + .03, .016], mat: o.frame || wood('#2e1c11'), bevel: .003 }); B.plane({ c: [0, 0, .0168], size: [w, h], mat: labelMat(text, { w: Math.round(w * 1100), h: Math.round(h * 1100), bg: o.bg || '#e6d9b6', fg: o.fg || '#2a1d12', size: o.size, border: o.border ?? true, weight: o.weight || 700 }) }); }
/** 工具：放在場景裡、收下後給工具 */
export function tool(z, id, o) { const m = MODELS[id]; return z.item({ name: m.name, build: m.build, where: z.name, inspect: { rot: m.rot }, ...o, onTake: () => { if (!G.story.giveTool(id)) G.ui.toast(`多一${id === 'recorder' ? '台' : '個'}備用。`); o.onTake?.(); } }); }
/** 小抽屜組以外、嵌在自訂家具上的單一抽屜 */
export const drawerAt = (z, id, at, rot, size, o = {}) => z.drawer({ id, at, rot, size, ...o });
/** 今晚有沒有過某個時刻 */
export const after = (h, m) => G.state.S.time >= T(h, m);
/** 周維安在不在值班台附近 */
export const zhouHere = () => { const n = G.npcs?.missing ? null : G.npcs?.get?.('zhou'); if (n?.pos) return !n.gone && n.zone === 'police' && n.pos.distanceTo(new THREE.Vector3(22, 0, 13)) < 9; const t = G.state.S.time; return !(t >= T(24, 30) && t < T(25, 12)); };
/* ───────── 外牆與內牆共用的開口表 ─────────
   一筆 { side:'n|s|e|w', at:沿牆座標, w, h, y:窗台高, zone:屋內區域, panes }；內牆與外牆都從同一份表切洞 */
/** 某面牆的開口（wall 的 openings）。from 為牆起點的座標 */
export const holes = (list, side, from, f = () => true) => list.filter(o => o.side === side && f(o)).map(o => ({ at: o.at - from, w: o.w, h: o.h, y: o.y - (o.base || 0) }));
/** 牆上位置 → 世界座標與朝外的 yaw。L 為各面的界線 {n,s,e,w}；d 往屋外的距離 */
export const onWall = (L, side, at, y, d = 0) => side === 'n' ? [[at, y, L.n - d], S] : side === 's' ? [[at, y, L.s + d], 0] : side === 'e' ? [[L.e + d, y, at], H] : [[L.w - d, y, at], -H];
/** 屋內沒有顯示時，窗後的一層燈影（只從屋外看得到），避免看穿 */
export function backs(sh, L, list, zone, draw, glow = .8) {
  const n = sh.node([0, 0, 0], 0, { body: 'none' }); let i = 0;
  for (const o of list) { const [p, r] = onWall(L, o.side, o.at, o.y + o.h / 2, -.12); n.plane({ c: p, size: [o.w + .1, o.h + .1], rot: r, mat: paint(`bk:${zone}:${o.dark ? 'd' : i++ % 3}`, 256, 256, (x, w, h) => draw(x, w, h, o, i), { glow: o.dark ? .08 : glow }) }); }
  n.done({ cast: false }); const upd = () => { n.obj.visible = !G.world.isVisible(zone); }; G.updaters.add(upd); return n;
}
/** 玻璃上的金漆字（雙面） */
export function decal(key, w, h, draw, k = 420) { return pictureMat(drawTexture(Math.round(w * k), Math.round(h * k), (x, W, HH) => { x.clearRect(0, 0, W, HH); draw(x, W, HH); }), { transparent: true, side: 2, rough: .5 }); }
/** 雨水往下流的窗外夜光（橘或藍），投進屋內 */
export const roomGlow = (x, w, h) => { const g = x.createRadialGradient(w * .5, h * .35, 4, w * .5, h * .5, w * .75); g.addColorStop(0, '#e0a052'); g.addColorStop(.5, '#7a4a22'); g.addColorStop(1, '#1a0f08'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
export const slats = (x, w, h) => { roomGlow(x, w, h); for (let y = 0; y < h; y += 13) { const g = x.createLinearGradient(0, y, 0, y + 10); g.addColorStop(0, '#b7a582'); g.addColorStop(1, '#4c402c'); x.fillStyle = g; x.fillRect(0, y, w, 10); } x.fillStyle = '#33291b'; for (const u of [.2, .8]) x.fillRect(w * u, 0, 3, h); };

/* ───────── 效能：小零件遠了不畫、關著的容器裡面不畫 ───────── */
/** 區域完成後呼叫。k：半徑一公尺的東西在幾公尺外停畫。用圖層遮蔽，不影響物件自己的 visible */
export function cull(z, k = 105, near = 3.2) {
  const list = [], v = new THREE.Vector3(), I = G.interact, holder = new Map(); for (const t of (I.targets.values?.() || I.targets)) if (t.zone === z.id && t.inside && t.node?.obj) holder.set(t.node.obj, t.inside);
  z.group.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; let q = m.parent, node = null, box = null; while (q && q !== z.group) { node ||= q.userData.node; box ||= holder.get(q); q = q.parent; } if (!node) return; const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); g.boundingBox || g.computeBoundingBox(); list.push({ m, c: g.boundingSphere.center, r: Math.max(.02, g.boundingSphere.radius), box, dr: null }); });
  // 抽屜的內裡：面板後面的那一截
  for (const e of list) { let q = e.m.parent, d = null; while (q && q !== z.group && !d) { for (const op of I.openables.values()) if (op.parts?.[0]?.node?.obj === q && op.sounds?.open === 'drawer') d = op; q = q.parent; } e.dr = d && e.m.geometry.boundingBox.max.z < 0 ? d : null; }
  let t = 9; const run = () => { const p = G.camera.position; for (const e of list) { const op = e.box && I.openables.get(e.box) || e.dr; let on = !(op && op.amount < .004); if (on) { v.copy(e.c).applyMatrix4(e.m.matrixWorld); const d = v.distanceTo(p); on = d < Math.max(near, e.r * k); } const L = on ? 0 : 30; if (e.L !== L) { e.L = L; e.m.layers.set(L); } } };
  G.updaters.add(dt => { if (!G.world.isVisible(z.id)) return; t += dt || .016; if (t > .13) { t = 0; run(); } }); return list;
}
/** 貼牆的背幕：一片波浪布（局部原點為桿中心，往下垂） */
export function drape(z, at, rot, w, h, color, { folds = Math.round(w * 6), amp = .05, valance = true } = {}) {
  const nx = folds * 6, ny = 5, g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, t = .5 - p.getY(i), a = u * folds * PI * 2; p.setXYZ(i, (u - .5) * w + Math.sin(a * .5 + 1) * .012 * t, -t * h, .08 + Math.sin(a) * amp * (.65 + .35 * t) + Math.sin(a * .37) * .02); uv.setXY(i, u * w * 1.4, t * h); } g.computeVertexNormals();
  const B = z.at(at, rot); B.geom(g, ['velvet', { color, side: 2 }], { uv: 1 }); B.cyl({ c: [0, .02, .08], r: .016, h: w + .12, axis: 'x', seg: 10, mat: 'brass' });
  if (valance) { const n = Math.max(2, Math.round(w / .7)), q = new THREE.PlaneGeometry(1, 1, n * 8, 3), s = q.attributes.position; for (let i = 0; i < s.count; i++) { const u = s.getX(i) + .5, t = .5 - s.getY(i), f = Math.abs(Math.sin(u * n * PI)); s.setXYZ(i, (u - .5) * (w + .1), .05 - t * (.16 + .16 * f), .15 + .035 * f * t); } q.computeVertexNormals(); B.geom(q, ['velvet', { color, side: 2 }], { uv: 1 }); }
}
/** 垂掛的一片布：圍巾、毛巾（局部原點為上緣中心，+z 朝外） */
export function strip(B, x, y, z, w, h, color, { folds = 2, amp = .008, tilt = 0, fringe = false, seed = 1 } = {}) {
  const g = new THREE.PlaneGeometry(w, h, folds * 6, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, t = .5 - p.getY(i) / h; p.setXYZ(i, p.getX(i) * (.82 + .18 * t) + Math.sin(t * 3 + seed) * .006, -t * h, Math.sin(u * folds * PI * 2 + seed) * amp * (.4 + .6 * t) + .004 * Math.sin(t * 5 + seed)); } g.computeVertexNormals();
  const m = ['fabric', { color, tile: .11, side: 2 }], b = B.at([x, y, z], [0, 0, tilt]); b.geom(g, m, { uv: 1 }); if (fringe) for (let i = 0; i < 7; i++) b.box({ c: [(i / 6 - .5) * w * .94, -h - .018, 0], size: [.005, .04, .004], mat: m });
}
/** 一排酒瓶（低面數，正面朝 +z） */
export function bottleRow(z, at, rot, w, seed = 1) {
  const B = z.at(at, rot), r = (() => { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), kinds = [['#3a2410', .3], ['#1f3a22', .31], ['#5a2c10', .27], ['#8a9a92', .28], ['#6a3a12', .26], ['#20282c', .3]], lab = ['#e0d2a6', '#c9b27a', '#a93a2c', '#e6e0cc', '#2f4a5c'];
  for (let x = -w / 2 + .06; x < w / 2 - .03; x += .088 + r() * .03) { if (r() < .08) { x += .05; continue; } const [c, h0] = kinds[r() * kinds.length | 0], h = h0 * (.9 + r() * .18), R = .034 + r() * .007, b = B.at([x, 0, (r() - .5) * .05], r() * .5 - .25); b.lathe({ seg: 10, points: [[.0001, 0], [R, 0], [R, h * .58], [R * .75, h * .68], [.0125, h * .78], [.0125, h * .95], [.0001, h * .95]], mat: tint(c, .82) }); b.cyl({ at: [0, h * .93, 0], r: .0145, h: h * .07, seg: 8, mat: plain(r() < .5 ? '#20180f' : '#a93a2c', .5) }); b.plane({ c: [0, h * .33, R + .0012], size: [R * 1.35, h * .26], mat: plain(lab[r() * lab.length | 0], .8) }); }
}
/** 不倒角的凸起嵌板（遠處用） */
export const panel = (b, c, size, mat) => b.box({ c, size, mat });
