// 室內道具共用工具：放置環境、倒角方塊、參數曲面、軟墊、抽屜與門板樣式、開關、逐格更新。
import * as THREE from 'three';
import { G, clamp, smooth, rng } from '../../core/g.js';
import { M, quat } from '../../world/builder.js';
import { drawTexture, pictureMat, ownMat, FONT } from '../../engine/materials.js';

export { THREE, G, clamp, smooth, rng, M, quat, drawTexture, pictureMat, ownMat, FONT };
export const PI = Math.PI, TAU = PI * 2;
const UP = new THREE.Vector3(0, 1, 0);

/* ───────── 色票與材質 ─────────
   同配方只換顏色的材質會合併成一次繪製，所以道具盡量只用這幾種。 */
export const C = { walnut: '#4b2b19', mahogany: '#5c2a1a', oak: '#8d6539', teak: '#7a4a26', ebony: '#251812', pine: '#a87f4e', cherry: '#6e341d', cream: '#e6dcc3', ivory: '#efe7d2', red: '#8c1f22', wine: '#5e1a22', green: '#2f4a3c', teal: '#2c5a5c', navy: '#22334a', mustard: '#b98a34', black: '#17150f', grey: '#7d8480' };
export const wood = (c = C.walnut) => ['wood', { color: c }];
export const matte = c => ['plain', { color: c }];                    // 粉霧：陶土、橡膠、油漆木
export const lac = c => ['plain', { color: c, rough: .3 }];           // 亮漆、電木、塑膠
export const por = (c = '#ece8dc') => ['plain', { color: c, rough: .13 }]; // 瓷器、琺瑯
export const iron = (c = '#2f3032') => ['metal', { color: c }];       // 鑄鐵、鋼
export const chrome = (c = '#c4c8ca') => ['metal', { color: c, rough: .16, normal: .12 }];
export const leaf = c => ['plain', { color: c, rough: .55, side: 2 }];  // 葉片、花瓣、薄片（雙面）
export const cloth = (c, tile = .2) => ['fabric', { color: c, side: 2, tile }];
export const velvet = c => ['velvet', { color: c, side: 2 }];
const tg = new Map();
/** 有色玻璃（全部合併成一次繪製） */
export function tint(color = '#9fb8bb', opacity = .42) {
  const k = color + opacity; if (tg.has(k)) return tg.get(k);
  const m = new THREE.MeshStandardMaterial({ color, roughness: .05, transparent: true, opacity, envMapIntensity: 1.7, side: THREE.DoubleSide, depthWrite: false });
  m.name = 'glass'; m.userData = { base: 'tglass' + opacity, tint: new THREE.Color(color), tile: 1, shared: true }; tg.set(k, m); return m;
}

/* ───────── 放置環境 ───────── */
/** z 可以是 Zone、z.at() 的 Builder、Node 或檢視用建造器。W(p) 轉成節點父層座標，put(p,r) 供 zone.drawer 等使用 */
export function ctx(z, o = {}) {
  const B = z.at(o.at || [0, 0, 0], o.rot || 0), t = z.target, node = t.node || null, zone = t.zone || node?.zone || null, yaw = B.yaw();
  const W = (p = [0, 0, 0]) => B.world(p).toArray();
  return { B, zone, parent: node, live: !!zone, yaw, W, put: (p, r = 0) => ({ at: W(p), rot: Array.isArray(r) ? quat(yaw).multiply(quat(r)) : yaw + r, parent: node || undefined }) };
}
/** 會動的小零件（預設無碰撞）。沒有區域時（檢視、縮圖）回傳靜態建造器 */
export function part(P, p, r, build, o = {}) {
  if (!P.live) { const b = P.B.at(p, r || 0); build?.(b); return null; }
  const { at, rot, parent } = P.put(p, r), n = P.zone.node(at, rot, { body: 'none', parent, ...o }); build?.(n); n.done(o.flush); return n;
}
export const saved = (id, d) => { const v = id ? G.state.S.obj[id] : undefined; return v === undefined ? d : v; };
export const posOf = n => (n?.obj || n).getWorldPosition(new THREE.Vector3());
export const snd = (name, at, vol = 1, rate) => G.audio?.sfx?.(name, { at: at?.obj ? posOf(at) : Array.isArray(at) ? new THREE.Vector3(...at) : at, vol, rate });
/** 一次性補間動畫 */
export const tween = (secs, fn, done) => { let t = 0; G.interact.animate({ tick(dt) { t = Math.min(1, t + dt / secs); fn(smooth(t), t); if (t < 1) return true; done?.(); return false; } }); };
/** 所在區域看得見時每影格呼叫 */
export function each(P, fn) { if (P.live) G.updaters.add(dt => { if (G.world.isVisible(P.zone.id)) fn(dt); }); }
/** 可開可關的環境聲；區域聲音由 G.audio 依距離處理 */
export function looper(P, o) { let L = null; return on => { if (on && !L) L = G.audio?.loop?.({ zone: P.zone.id, vol: .5, range: 5, ...o, at: new THREE.Vector3(...P.W(o.at)) }) || { stop() { } }; else if (!on && L) { L.stop?.(); L = null; } }; }
/** 有開／關兩態、會記住的東西。apply(on, 初次) */
export function switchable(P, o) {
  const st = { on: !!saved(o.id, o.on ?? false) };
  st.set = (on, quiet) => { on = !!on; if (on === st.on) return; st.on = on; if (o.id) G.state.obj(o.id, on); if (!quiet) snd(o.sound || 'switch', o.node || P.W(o.at || [0, .5, 0]), o.vol ?? .8); o.apply(on, false); };
  o.apply(st.on, true);
  if (o.id && P.live) st.target = G.interact.add({ id: o.id, node: o.node, box: o.box, zone: P.zone.id, assist: o.assist ?? false, range: o.range, label: o.label, verb: () => st.on ? o.off || '關掉' : o.verb || '打開', enabled: o.enabled, tools: o.tools, desc: o.desc, use: () => { if (o.guard?.() === false) return; o.act?.(!st.on); st.set(!st.on); } });
  return st;
}

/* ───────── 幾何 ───────── */
/** 以世界尺度重新展開 uv（依法線主軸投影）。axis 為木紋走向：0 x、1 y、2 z */
export function uvBox(g, axis = 0) { const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), q = [0, 0, 0]; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), f = ax > ay && ax > az ? 0 : ay > az ? 1 : 2; q[0] = p.getX(i); q[1] = p.getY(i); q[2] = p.getZ(i); let a = f === 0 ? 2 : 0, b = f === 1 ? 2 : 1; if (axis === b) { const t = a; a = b; b = t; } uv[i * 2] = q[a]; uv[i * 2 + 1] = q[b]; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
/** 倒角方塊：44 個三角形，法線由面平滑過渡，邊緣吃得到光。top 可讓上端縮放（錐形腳） */
export function chamfer(w, h, d, r = .006, top) {
  r = Math.min(r, w * .49, h * .49, d * .49); const P = [], N = [], I = [], W = w / 2, H = h / 2, D = d / 2, at = (sx, sy, sz, a) => { P.push(sx * (a === 0 ? W : W - r), sy * (a === 1 ? H : H - r), sz * (a === 2 ? D : D - r)); N.push(a === 0 ? sx : 0, a === 1 ? sy : 0, a === 2 ? sz : 0); };
  const id = (sx, sy, sz, a) => ((sx > 0 ? 4 : 0) + (sy > 0 ? 2 : 0) + (sz > 0 ? 1 : 0)) * 3 + a;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (let a = 0; a < 3; a++) at(sx, sy, sz, a);
  if (top) for (let i = 0; i < 24; i++) if (P[i * 3 + 1] > 0) { P[i * 3] *= top[0]; P[i * 3 + 2] *= top[1]; }
  const tri = (a, b, c) => { const v = k => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]], [A, B, Q] = [v(a), v(b), v(c)], u = B.map((x, i) => x - A[i]), t = Q.map((x, i) => x - A[i]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], m = [0, 1, 2].map(i => N[a * 3 + i] + N[b * 3 + i] + N[c * 3 + i]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0) I.push(a, b, c); else I.push(a, c, b); }, quad = (a, b, c, e) => { tri(a, b, c); tri(b, e, c); };
  const S = [-1, 1];
  for (const s of S) { quad(id(s, -1, -1, 0), id(s, 1, -1, 0), id(s, -1, 1, 0), id(s, 1, 1, 0)); quad(id(-1, s, -1, 1), id(1, s, -1, 1), id(-1, s, 1, 1), id(1, s, 1, 1)); quad(id(-1, -1, s, 2), id(1, -1, s, 2), id(-1, 1, s, 2), id(1, 1, s, 2)); }
  for (const a of S) for (const b of S) { quad(id(a, b, -1, 0), id(a, b, -1, 1), id(a, b, 1, 0), id(a, b, 1, 1)); quad(id(a, -1, b, 0), id(a, -1, b, 2), id(a, 1, b, 0), id(a, 1, b, 2)); quad(id(-1, a, b, 1), id(-1, a, b, 2), id(1, a, b, 1), id(1, a, b, 2)); for (const c of S) tri(id(a, b, c, 0), id(a, b, c, 1), id(a, b, c, 2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return uvBox(g, h > Math.max(w, d) ? 1 : d > w * 1.2 ? 2 : 0);
}
const tileOf = m => M(m).userData.tile || 1;
const put = (B, g, m, c, rot) => { const mm = M(m), t = mm.userData.base ? tileOf(m) : 1, uv = g.attributes.uv, e = B.m.elements, k = mm.userData.base && mm.name === 'wood' ? (c[0] + e[12]) * 7.31 + (c[1] + e[13]) * 3.77 + (c[2] + e[14]) * 5.13 : 0; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / t + k * .37, uv.getY(i) / t + k); B.geom(g, mm, { c, rot, uv: 'keep' }); };
/** 倒角方塊，y 為底面 */
export function bx(B, x, y, z, w, h, d, m, r = .005, rot, top) { put(B, chamfer(w, h, d, r, top), m, [x, y + h / 2, z], rot); }
/** 倒角方塊，y 為中心 */
export function bc(B, x, y, z, w, h, d, m, r = .005, rot, top) { put(B, chamfer(w, h, d, r, top), m, [x, y, z], rot); }
const cylGeo = (r, r2, h, seg, open, arc = TAU) => { const g = new THREE.CylinderGeometry(r2, r, h, seg, 1, !!open, 0, arc), uv = g.attributes.uv, k = Math.max(r, r2) * arc, n = (seg + 1) * 2; for (let i = 0; i < uv.count; i++) i < n ? uv.setXY(i, uv.getY(i) * h, uv.getX(i) * k) : uv.setXY(i, uv.getX(i) * r * 2, uv.getY(i) * r * 2); return g; };
const AX = { x: [0, 0, PI / 2], z: [PI / 2, 0, 0] };
/** 圓柱，y 為底面；o:{r2,seg,open}。木紋順著長度 */
export const cy = (B, x, y, z, r, h, m, o = {}) => put(B, cylGeo(r, o.r2 ?? r, h, o.seg || 16, o.open, o.arc), m, [x, y + h / 2, z], o.rot ?? AX[o.axis]);
/** 圓柱，以中心定位，axis 或 rot */
export const cc = (B, x, y, z, r, h, m, axis = 'y', o = {}) => put(B, cylGeo(r, o.r2 ?? r, h, o.seg || 12, o.open, o.arc), m, [x, y, z], o.rot ?? AX[axis]);
/** 兩點之間的圓棒 */
export function rod(B, a, b, r, m, seg = 8, r2 = r) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); put(B, cylGeo(r, r2, L, seg), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], new THREE.Quaternion().setFromUnitVectors(UP, d.divideScalar(L))); }
/** 兩點之間的倒角方木 */
export function beam(B, a, b, w, d, m, r = .004, top) { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); put(B, chamfer(w, L, d, r, top), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], new THREE.Quaternion().setFromUnitVectors(UP, v.divideScalar(L))); }
/** 水平圓盤（平面展開貼圖，不會呈放射狀） */
export function disc(B, x, y, z, r, m, seg = 36, down) { const g = new THREE.CircleGeometry(r, seg), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - .5) * r * 2, (uv.getY(i) - .5) * r * 2); put(B, g, m, [x, y, z], [down ? PI / 2 : -PI / 2, 0, 0]); }
/** 車旋體：points [[半徑,高]…] 由下往上；木紋順著高度 */
export function spin(B, x, y, z, points, m, seg = 20, rot) { const g = new THREE.LatheGeometry(points.map(p => new THREE.Vector2(Math.max(p[0], .0001), p[1])), seg), uv = g.attributes.uv, ys = points.map(p => p[1]), H = Math.max(...ys) - Math.min(...ys) || .1, R = Math.max(...points.map(p => p[0])) * TAU; let L = 0; for (let i = 1; i < points.length; i++) L += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]); if (M(m).userData.base) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * L, uv.getX(i) * R); put(B, g, m, [x, y, z], rot); }
export const solid = (B, x, y, z, w, h, d, surface = 'wood') => B.solid({ at: [x, y, z], size: [w, h, d], surface });
/** 參數曲面 f(u,v)→[x,y,z]，正面為 ∂u×∂v；uv 為公尺。closeU 時接縫法線平滑 */
export function surf(nu, nv, f, { uv = [1, 1], closeU } = {}) {
  const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); P.push(p[0], p[1], p[2]); U.push(i / nu * uv[0], j / nv * uv[1]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  if (closeU) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
/** 斷面柱：contour [[x,y]…]（逆時針、不重複首點）沿 z 伸展 depth；端面內縮 r 做圓邊，貼圖依弧長展開 */
export function prism(contour, depth, r = .012, crease = .5) {
  const n = contour.length, C2 = contour.map(p => new THREE.Vector2(p[0], p[1])), L = [0]; for (let i = 0; i < n; i++) L.push(L[i] + C2[i].distanceTo(C2[(i + 1) % n]));
  const N = C2.map((p, i) => { const a = C2[(i + n - 1) % n], b = C2[(i + 1) % n], d = new THREE.Vector2(b.y - a.y, a.x - b.x).normalize(); return d; }), rows = r ? [[0, r], [r * .3, r * .3], [r, 0], [depth - r, 0], [depth - r * .3, r * .3], [depth, r]] : [[0, 0], [depth, 0]];
  const P = [], U = [], I = []; for (const [z, k] of rows) for (let i = 0; i <= n; i++) { const c = C2[i % n], m = N[i % n]; P.push(c.x - m.x * k, c.y - m.y * k, z); U.push(z, L[i]); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const caps = THREE.ShapeUtils.triangulateShape(C2.map((c, i) => c.clone().addScaledVector(N[i], -r)), []); for (const e of [0, 1]) { const base = P.length / 3; for (let i = 0; i < n; i++) { P.push(C2[i].x - N[i].x * r, C2[i].y - N[i].y * r, e ? depth : 0); U.push(C2[i].x, C2[i].y); } for (const t of caps) I.push(base + t[0], base + t[e ? 1 : 2], base + t[e ? 2 : 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const nn = g.attributes.normal; for (let j = 0; j < rows.length; j++) { const a = j * (n + 1), b = a + n, x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); } return g;
}
/** 中心線加厚成封閉斷面：pts [[x,y]…]、t(k) 半厚 */
export function ribbon(pts, t) { const n = pts.length, A = [], B = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = t(i / (n - 1)); A.push([pts[i][0] + dy / l * k, pts[i][1] - dx / l * k]); B.push([pts[i][0] - dy / l * k, pts[i][1] + dx / l * k]); } return [...A, ...B.reverse()]; }
/** 超橢圓輪廓點（軟墊滾邊用） */
export const superRing = (w, d, n, k = 36) => [...Array(k)].map((_, i) => { const a = i / k * TAU, c = Math.cos(a), s = Math.sin(a), r = Math.pow(Math.abs(c) ** n + Math.abs(s) ** n, -1 / n); return [c * r * w / 2, s * r * d / 2]; });
/** 飽滿的軟墊：超橢球形狀。puff 上下鼓起量；n 邊角方正度；tuft:[欄,列,深] 拉扣 */
export function cushion(w, h, d, { puff = .3, n = 4, seg = 10, tuft, sag = 0 } = {}) {
  const [sx, sy, sz] = Array.isArray(seg) ? seg : [seg, Math.max(4, seg >> 1), seg], g = new THREE.BoxGeometry(2, 2, 2, sx, sy, sz), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const L = Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n) || 1, k = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); x *= k / L; y *= k / L; z *= k / L;
    const e = (1 - x * x) * (1 - z * z); let Y = y * (h / 2) * (1 - puff + puff * Math.pow(Math.max(0, e), .45)); if (sag && y > 0) Y -= sag * e * y;
    if (tuft && y > 0) { const u = (x + 1) / 2 * tuft[0], v = (z + 1) / 2 * tuft[1], q = (Math.cos((u - .5) * TAU) * .5 + .5) * (Math.cos((v - .5) * TAU) * .5 + .5); Y -= tuft[2] * Math.pow(q, 3) * y * Math.min(1, e * 4); }
    p.setXYZ(i, x * w / 2, Y, z * d / 2);
  }
  const m = weld(g); m.computeVertexNormals(); return uvBox(m);
}
/** 合併同位置頂點，讓法線連續 */
export function weld(g) { const p = g.attributes.position, map = new Map(), P = [], ix = [], src = g.index ? g.index.array : [...Array(p.count).keys()]; for (const k of src) { const key = Math.round(p.getX(k) * 2e4) + ',' + Math.round(p.getY(k) * 2e4) + ',' + Math.round(p.getZ(k) * 2e4); let i = map.get(key); if (i === undefined) { map.set(key, i = P.length / 3); P.push(p.getX(k), p.getY(k), p.getZ(k)); } ix.push(i); } const I = []; for (let i = 0; i < ix.length; i += 3) if (ix[i] !== ix[i + 1] && ix[i + 1] !== ix[i + 2] && ix[i] !== ix[i + 2]) I.push(ix[i], ix[i + 1], ix[i + 2]); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); return o; }
/** 軟墊放進場景 */
export const pad = (B, x, y, z, w, h, d, m, o = {}) => put(B, cushion(w, h, d, o), m, [x, y, z], o.rot);
/** 任意曲面放進場景（uv 以公尺計） */
export const skin = (B, g, m, c, rot) => put(B, g, m, c || [0, 0, 0], rot);
/** 車旋圓腳：prof [[半徑比例, 高度比例]…] */
export const TURN = { baluster: [[.55, 0], [.8, .02], [.9, .05], [.6, .08], [.5, .12], [.72, .3], [.95, .5], [.7, .62], [.5, .68], [.8, .72], [.8, .75], [1, .77], [1, 1]], taper: [[.42, 0], [.5, .02], [.7, .5], [1, .8], [.8, .82], [1, .85], [1, 1]], bun: [[.5, 0], [.9, .15], [1, .45], [.85, .75], [.5, .9], [.7, 1]] };
export const turned = (B, x, y, z, r, h, m, prof = TURN.baluster, seg = 14) => spin(B, x, y, z, prof.map(([a, b]) => [a * r, b * h]), m, seg);
/** 平行於 xz 的葉形／花瓣：根部在原點、朝 +z 伸出並下垂 */
export function leafGeo(w, l, { droop = .4, fold = .25, nu = 4, nv = 6, tip = 1.6, wave = 0 } = {}) { return surf(nu, nv, (u, v) => { const s = u * 2 - 1, k = Math.pow(Math.sin(Math.PI * Math.pow(v, 1 / tip) * .98 + .02), .8) * w / 2, a = v * droop; return [s * k, l * (Math.sin(a) ? (1 - Math.cos(a)) / droop * -1 : 0) + Math.abs(s) * k * fold + Math.sin(v * 9 + s) * wave, l * (droop ? Math.sin(a) / droop : v)]; }, { uv: [w, l] }); }

/* ───────── 抽屜面板與把手 ───────── */
/** 把手：drop 垂環｜knob 圓鈕｜cup 杯形｜bar 直桿｜ring 圓環｜cut 挖口（無金屬） */
export function handle(B, x, y, z, style = 'drop', m = 'brass', s = 1) {
  if (style === 'knob') { cc(B, x, y, z + .006, .006 * s, .014, m, 'z', { seg: 8 }); B.sphere({ c: [x, y, z + .02 * s], r: .0135 * s, seg: 12, rings: 8, scale: [1, 1, .75], mat: m }); }
  else if (style === 'drop') { for (const k of [-1, 1]) { B.sphere({ c: [x + k * .036 * s, y + .006, z + .007], r: .0075 * s, seg: 8, rings: 6, mat: m }); } bc(B, x, y + .004, z + .0012, .098 * s, .03 * s, .0024, m, .001); B.torus({ c: [x, y + .006, z + .013], r: .036 * s, t: .0034 * s, seg: 6, steps: 12, arc: PI, rot: [.25, 0, PI], mat: m }); }
  else if (style === 'cup') { B.geom(new THREE.SphereGeometry(.036 * s, 14, 8, 0, TAU, 0, PI / 2), m, { c: [x, y - .008, z], rot: [0, 0, 0], scale: [1.15, .62, .62] }); bc(B, x, y - .008, z + .001, .095 * s, .004, .006, m, .001); }
  else if (style === 'bar') { for (const k of [-1, 1]) cc(B, x + k * .05 * s, y, z + .011, .004, .022, m, 'z', { seg: 8 }); cc(B, x, y, z + .022, .0055, .14 * s, m, 'x', { seg: 8 }); }
  else if (style === 'vbar') { for (const k of [-1, 1]) cc(B, x, y + k * .05 * s, z + .011, .004, .022, m, 'z', { seg: 8 }); cc(B, x, y, z + .022, .0055, .14 * s, m, 'y', { seg: 8 }); }
  else if (style === 'ring') { B.cyl({ c: [x, y + .012, z + .003], r: .013 * s, h: .006, axis: 'z', seg: 12, mat: m }); B.torus({ c: [x, y - .008, z + .01], r: .018 * s, t: .0028 * s, seg: 6, steps: 16, rot: [.2, 0, 0], mat: m }); }
  else if (style === 'cut') bc(B, x, y, z + .001, .1 * s, .022, .003, matte('#17110b'), .001);
}
/** 抽屜／門板表面：raised 凸起嵌板｜flat 素面｜lip 銑邊。w,h 為外框 */
export function face(B, cx, cy_, z, w, h, m, style = 'raised', t = .02) {
  bc(B, cx, cy_, z, w, h, t, m, .0035);
  if (style === 'raised') { const e = Math.min(.03, h * .18); bc(B, cx, cy_, z + t / 2 + .001, w - e * 2, h - e * 2, .008, m, .0038); }
  else if (style === 'frame') { const e = Math.min(.055, w * .16); for (const s of [-1, 1]) { bc(B, cx + s * (w / 2 - e / 2), cy_, z + t / 2 + .002, e, h, .01, m, .003); bc(B, cx, cy_ + s * (h / 2 - e / 2), z + t / 2 + .002, w - e * 2 + .002, e, .01, m, .003); } bc(B, cx, cy_, z + t / 2 - .002, w - e * 2 - .03, h - e * 2 - .03, .01, m, .0045); }
}
const autoId = (o, k) => o.id ? `${o.id}.${k}` : null;
/** 抽屜（局部 p 為面板中心）。回傳 {id, node, op, space:[寬,高,深], floor}。沒有 id 時只畫面板 */
export function drawer(P, k, p, size, m, o = {}) {
  const [w, h, d] = size, id = autoId(o, k), front = n => { face(n, 0, 0, 0, w, h, m, o.style || 'raised'); const hs = o.handle || 'drop'; if (hs !== 'none') for (const s of w > .62 && !o.single ? [-1, 1] : [0]) handle(n, s * w * .29, o.handleY || 0, .0145, hs, o.metal || 'brass', Math.min(1, w / .2)); o.face?.(n, w, h); };
  if (!id || !P.live) { front(P.B.at(p)); solid(P.B, p[0], p[1] - h / 2, p[2] - .05, w, h, .1); return { id: null, node: null, space: [w - .06, h - .05, d - .05], floor: -h / 2 + .018 }; }
  const lock = o.locks?.[k] || o.locks?.[+String(k).replace(/\D/g, '')], D = P.zone.drawer({ id, ...P.put(p), size, mat: m, inner: o.inner || wood('#8f7250'), lock, label: o.labels?.[k] || o.label || '抽屜', travel: o.travel || d * .8, build: front, cast: false, onOpen: o.onOpen, tools: o.tools });
  return { id, node: D.node, op: D.op, space: [w - .06, h - .05, d - .05], floor: -h / 2 + .018 };
}
/** 櫃門。side −1 = 樞紐在左；p 為樞紐側門板底緣（局部）。style: frame|flat|glass|raised */
export function leafDoor(P, k, p, w, h, side, m, o = {}) {
  const id = autoId(o, k), t = o.t || .02, cx = -side * w / 2, build = n => {
    if (o.style === 'glass') { const e = o.rail || .045; for (const s of [-1, 1]) { bc(n, cx + s * (w / 2 - e / 2), h / 2, 0, e, h, t, m, .003); bc(n, cx, h / 2 + s * (h / 2 - e / 2), 0, w - e * 2, e, t, m, .003); } if (o.mullion) for (let i = 1; i < o.mullion; i++) bc(n, cx, h * i / o.mullion, 0, w - e * 2, .016, t * .7, m, .003); n.plane({ c: [cx, h / 2, 0], size: [w - e * 2, h - e * 2], mat: o.glass || 'glass' }); }
    else face(n, cx, h / 2, 0, w - .004, h - .004, m, o.style || 'frame', t);
    const hx = -side * (w - (o.inset || .035)), hs = o.handle || 'knob'; if (hs !== 'none') handle(n, hx, o.handleY ?? h / 2, t / 2 + (o.style === 'glass' ? 0 : .007), hs, o.metal || 'brass'); o.face?.(n, cx, w, h);
    n.solid({ c: [cx, h / 2, 0], size: [w, h, t], surface: o.surface || 'wood', meta: o.style === 'glass' ? { see: true } : undefined });
  };
  if (!id || !P.live) { build(P.B.at(p)); return { id: null, node: null }; }
  const H = P.zone.hinged({ id, ...P.put(p), axis: 'y', angle: (o.angle || 1.85) * side, build, boxes: [[[cx, h / 2, 0], [w / 2, h / 2, t / 2]]], lock: o.locks?.[k], label: o.label || '櫃門', sounds: o.sounds, onOpen: o.onOpen, onClose: o.onClose, inside: o.inside, enabled: o.enabled, tools: o.tools });
  return { id, node: H.node, op: H.op };
}
/** 桌面、層板的放置點：on(x,z,抬高) → 世界座標 */
export const onTop = (P, y) => (x = 0, z = 0, up = 0) => P.W([x, y + up, z]);

/* ───────── 文字小標籤 ───────── */
const lab = new Map();
/** 紙標籤／銅牌材質（同文字共用） */
export function labelMat(text, { w = 256, h = 96, bg = '#e6d9b6', fg = '#2a1d12', font = FONT.serif, size, border = true, weight = 600 } = {}) {
  const k = [text, w, h, bg, fg, size].join('|'); if (lab.has(k)) return lab.get(k);
  const lines = String(text).split('\n'), t = drawTexture(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = .12; for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#5a3a18' : '#fff'; x.fillRect((i * 97) % W, (i * 53) % H, 30 + i % 17, 1 + i % 3); } x.globalAlpha = 1; if (border) { x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(7, 7, W - 14, H - 14); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = size || Math.min(H * .56 / lines.length, W * .9 / Math.max(...lines.map(l => l.length || 1))); x.font = `${weight} ${s}px ${font}`; lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * s * 1.2 + s * .04)); });
  const m = pictureMat(t, { rough: .75 }); lab.set(k, m); return m;
}
