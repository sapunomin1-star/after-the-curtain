// 後台模組共用零件：半牆房殼、牆裙、紙張圖集、便條、標籤。
import * as THREE from 'three';
import { G, rng, hash } from '../../core/g.js';
import { MODELS, paint, paperBase, print, hand, handWrap, rule, frame } from '../../props/models.js';
import { Atlas } from '../../puzzles/mechanical/shared.js';

export { THREE, G, MODELS, paint, rng, hash, paperBase, print, hand, handWrap, rule, frame };
export const PI = Math.PI, UP = [-PI / 2, 0, 0], N = PI, S = 0, E = PI / 2, W = -PI / 2;    // 正面朝向：N 朝北、S 朝南、E 朝東、W 朝西
export const wood = (c = '#5a3a24') => ['wood', { color: c }], flatc = c => ['plain', { color: c }], IRON = ['metal', { color: '#4a4f50' }], BLACK = ['plain', { color: '#1b1b1a' }];
export const saved = (id, d) => { const v = G.state.S.obj[id]; return v === undefined ? d : v; };
export const sfx = (name, at, vol = 1, rate) => G.audio?.sfx?.(name, { at: at?.obj ? at.obj.getWorldPosition(new THREE.Vector3()) : Array.isArray(at) ? new THREE.Vector3(...at) : at, vol, rate });

/** 一個區域共用一張紙張圖集，便條、標籤、告示都畫在裡面（同一個 draw call） */
export class Sheets extends Atlas {
  constructor(w = 2048, h = 2048, o = {}) { super(w, h, { rough: .88, metal: 0, ...o }); this.keys = new Map(); }
  /** 只有筆跡、底是透明的（粉筆、油漆字、水漬），貼在牆或地上 */
  get ink() { return this._ink ||= new Sheets(this.inkSize?.[0] || 1024, this.inkSize?.[1] || 1024, { alpha: true, rough: .95 }); }
  reg(key, W, H, draw) { let r = this.keys.get(key); if (!r) this.keys.set(key, r = this.region(W, H, draw)); return r; }
  /** 面朝 +z 的一張；rot 傳 UP 就是平放、文字上緣朝 −z */
  paste(B, { key, c = [0, 0, 0], rot = 0, size, ppm = 900, draw }) { const r = this.reg(key, size[0] * ppm, size[1] * ppm, draw); B.geom(this.fit(new THREE.PlaneGeometry(size[0], size[1]), r), this.mat, { c, rot, uv: 'keep' }); return this; }
}
/** 便條內容 → 繪圖函式。o:{ title, lines, c 紙色, ink, size 相對字級, type:true 鉛印, lined, seal, stamp } */
export const page = o => (x, w, h) => {
  const s = Math.min(w, h * 1.1) * (o.size || .075), n = (o.lines || []).length, seed = hash((o.title || '') + (o.lines || []).join('')) % 97; paperBase(x, w, h, { c: o.c || '#e9dfc4', seed, stain: o.stain ?? 1, fold: o.fold || [] });
  let y = h * .1; if (o.title) { print(x, o.title, w / 2, y + s * .5, s * 1.25, { c: o.head || '#3b2a1e', w: 800, ls: s * .12 }); y += s * 1.55; rule(x, w * .08, y, w * .92, y, 'rgba(70,52,34,.55)', Math.max(1, s * .05)); y += s * .55; } const lh = Math.min(s * 1.55, (h * .94 - y) / Math.max(1, n));
  for (const t of o.lines || []) { if (o.lined) rule(x, w * .07, y + lh * .92, w * .93, y + lh * .92, 'rgba(70,90,120,.25)', 1); if (o.type) print(x, t, w * .1, y + lh * .5, s, { a: 'left', c: o.ink || '#2b2520' }); else hand(x, t, w * .1, y + lh * .5, s, { c: o.ink || '#24304a', seed }); y += lh; }
  if (o.stamp) { x.save(); x.translate(w * .78, h * .84); x.rotate(-.14); x.strokeStyle = x.fillStyle = 'rgba(166,42,32,.78)'; x.lineWidth = s * .12; x.strokeRect(-s * 1.7, -s * .8, s * 3.4, s * 1.6); print(x, o.stamp, 0, 0, s * .95, { c: 'rgba(166,42,32,.85)', w: 800 }); x.restore(); }
  o.extra?.(x, w, h, s);
};
/** 可閱讀的紙。wall:true 貼牆（面朝 +z），否則平放。art 為 page() 的參數或 draw 函式。沒有 parent／inside 的紙直接併進靜態網格 */
export function note(z, A, { id, size = [.2, .28], art, wall, ppm = 900, tilt = 0, lift = .0022, ...o }) {
  const draw = typeof art === 'function' ? art : page(art || {}), put = b => wall ? A.paste(b.at([0, 0, lift], [0, 0, tilt]), { key: id, size, ppm, draw }) : A.paste(b.at([0, lift, 0], tilt), { key: id, rot: UP, size, ppm, draw });
  if (o.parent || o.inside || o.node) return z.reading({ id, ...o, build: put });
  put(z.at(o.at, o.rot || 0)); return z.reading({ id, ...o, size: wall ? [size[0], size[1], .03] : [size[0], .03, size[1]] });
}
/** 只是貼著看的紙或牌（沒有互動） */
export const pin = (B, A, key, c, size, art, { rot = 0, ppm = 700 } = {}) => A.paste(B, { key, c, rot, size, ppm, draw: typeof art === 'function' ? art : page(art) });
/** 有正反兩面的小卡片模型，給 z.item 用（檢視時可翻面），平放、文字朝 −z */
export const card = (A, key, [w, h], front, back, { t = .0014, ppm = 1200, edge = 'paper' } = {}) => B => { B.box({ c: [0, 0, 0], size: [w, t, h], mat: edge }); A.paste(B, { key: key + '.f', c: [0, t / 2 + .0004, 0], rot: UP, size: [w, h], ppm, draw: typeof front === 'function' ? front : page(front) }); A.paste(B, { key: key + '.b', c: [0, -t / 2 - .0004, 0], rot: [PI / 2, 0, PI], size: [w, h], ppm, draw: typeof back === 'function' ? back : page(back) }); };
/** 取用 MODELS 的可拿物品。y 給放置面高度 */
export const thing = (z, id, key, [x, y, zz], rot = 0, o = {}) => { const m = MODELS[key]; return z.item({ id, name: m.name, at: [x, y + m.rest, zz], rot, build: m.build, [m.kind === 'evidence' ? 'evidence' : 'item']: key, ...o, inspect: { rot: m.rot, ...o.inspect } }); };

/** 平放物（正面 +y、上緣 −z）改成貼牆站著，面朝 yaw；lean 往後仰 */
export const wallRot = (yaw, lean = 0, roll = 0) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2 - lean, 0, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll));

/** 單面牆：整片一塊幾何（貼圖連續、門洞四周沒有接縫），加門窗洞的側壁與碰撞盒。
 *  a、b 為牆線兩端（沿 x 或 z）；face 為牆面座標；dir 為牆面朝向（±1）；t 為往牆裡的厚度；open:[{at:世界座標, w, h, y}] */
export function panel(z, { along = 'x', a, b, face, dir = 1, y = 0, h, t = .08, mat, open = [], surface, reveal }) {
  const L = b - a, s = new THREE.Shape(), yaw = along === 'x' ? (dir > 0 ? 0 : PI) : dir * PI / 2, flip = along === 'x' ? dir < 0 : dir > 0, X = v => flip ? b - v : v - a, ops = open.map(o => ({ u0: X(o.at) - o.w / 2, u1: X(o.at) + o.w / 2, v0: o.y || 0, v1: (o.y || 0) + o.h })).sort((p, q) => p.u0 - q.u0);
  s.moveTo(0, 0); for (const o of ops) if (o.v0 <= .001) { s.lineTo(o.u0, 0); s.lineTo(o.u0, o.v1); s.lineTo(o.u1, o.v1); s.lineTo(o.u1, 0); } s.lineTo(L, 0); s.lineTo(L, h); s.lineTo(0, h); s.lineTo(0, 0);
  for (const o of ops) if (o.v0 > .001) { const q = new THREE.Path(); q.moveTo(o.u0, o.v0); q.lineTo(o.u0, o.v1); q.lineTo(o.u1, o.v1); q.lineTo(o.u1, o.v0); q.lineTo(o.u0, o.v0); s.holes.push(q); }
  const O = z.at(along === 'x' ? [flip ? b : a, y, face] : [face, y, flip ? b : a], yaw); O.geom(new THREE.ShapeGeometry(s), mat, { uv: 1 });
  for (const o of ops) { const rm = reveal || mat, W2 = o.u1 - o.u0, H2 = o.v1 - o.v0, m = (o.u0 + o.u1) / 2; O.plane({ c: [o.u0, o.v0 + H2 / 2, -t / 2], size: [t, H2], rot: PI / 2, mat: rm }); O.plane({ c: [o.u1, o.v0 + H2 / 2, -t / 2], size: [t, H2], rot: -PI / 2, mat: rm }); O.plane({ c: [m, o.v1, -t / 2], size: [W2, t], rot: [PI / 2, 0, 0], mat: rm }); if (o.v0 > .001) O.plane({ c: [m, o.v0, -t / 2], size: [W2, t], rot: [-PI / 2, 0, 0], mat: rm }); }
  const sol = (u0, u1, v0, v1) => { if (u1 - u0 > .002 && v1 - v0 > .002) O.solid({ c: [(u0 + u1) / 2, (v0 + v1) / 2, -t / 2], size: [u1 - u0, v1 - v0, t], surface }); }; let cur = 0; for (const o of ops) { sol(cur, o.u0, 0, h); sol(o.u0, o.u1, 0, o.v0); sol(o.u0, o.u1, o.v1, h); cur = o.u1; } sol(cur, L, 0, h); return O;
}
/** 房間外殼：四面牆各在邊界線內側 t 公尺。open:{n:[{at:世界座標, w, h, y}], …}；mat 可用 faces 分牆指定 */
export function shell(z, { rect: [x0, z0, x1, z1], y = 0, h, t = {}, mat = 'plaster', faces = {}, open = {}, floor, floorT = .2, under, ceil = 'plaster', holes, ceilHoles, skirt, skirtH, only = 'nsew', ceilY, surface, reveal }) {
  const T = k => t[k] ?? t.all ?? .08, V = { n: { a: x0, b: x1, face: z0 + T('n'), dir: 1 }, s: { a: x0, b: x1, face: z1 - T('s'), dir: -1 }, w: { along: 'z', a: z0, b: z1, face: x0 + T('w'), dir: 1 }, e: { along: 'z', a: z0, b: z1, face: x1 - T('e'), dir: -1 } };
  for (const k of only) { panel(z, { ...V[k], y, h, t: T(k), mat: faces[k] || mat, open: open[k], surface, reveal }); if (skirt) dado(z, { ...V[k], y, h: skirtH || .16, t: .018, mat: skirt, gaps: (open[k] || []).filter(o => !o.y).map(o => [o.at - o.w / 2 - .06, o.at + o.w / 2 + .06]) }); }
  if (floor) z.floor({ rect: [x0, z0, x1, z1], y, mat: floor, t: floorT, under, holes }); if (ceil) z.ceiling({ rect: [x0, z0, x1, z1], y: ceilY ?? y + h, mat: ceil, holes: ceilHoles });
}
/** 牆裙：貼在牆面上的薄板與壓條。face 為牆面位置；dir 朝室內方向；along 'x'|'z'；gaps:[[a,b]…] 世界座標 */
export function dado(z, { along = 'x', a, b, face, dir = 1, y = 0, h = 1.15, mat, cap, gaps = [], t = .014 }) {
  let cur = a; const seg = (p, q) => { if (q - p < .02) return; const m = (p + q) / 2, L = q - p, k = face + dir * t / 2, kc = face + dir * (t + .012) / 2; z.box(along === 'x' ? { at: [m, y, k], size: [L, h, t], mat } : { at: [k, y, m], size: [t, h, L], mat }); if (cap) z.box(along === 'x' ? { at: [m, y + h, kc], size: [L, .045, t + .012], mat: cap } : { at: [kc, y + h, m], size: [t + .012, .045, L], mat: cap }); };
  for (const [p, q] of [...gaps].sort((u, v) => u[0] - v[0])) { seg(cur, p); cur = q; } seg(cur, b);
}
/** 有東西要拿的層架：X.shelf 給 solid:false，再用這個補背板、層板與立柱的碰撞，手才伸得進去 */
export function shelfSolid(z, { at, rot = 0, w, h, d }, levels) { const B = z.at(at, rot); B.solid({ c: [0, h / 2, -d / 2 + .02], size: [w, h, .04], surface: 'metal' }); for (const s of [-1, 1]) B.solid({ c: [s * (w / 2 - .02), h / 2, 0], size: [.05, h, d], surface: 'metal' }); for (const y of levels) B.solid({ c: [0, y - .015, 0], size: [w, .03, d], surface: 'metal' }); }
/** 每個區域可見時才更新 */
export const live = (z, fn) => G.updaters.add(dt => { if (G.state.playing && G.world.isVisible(z.id)) fn(dt); });

/** 磨石子地：同一張貼圖，底色由繪圖決定 */
const TZ = new Map();
export function terrazzo(key = 'grey', base = '#8f8b7e', chips = ['#5a574e', '#c9c2ae', '#77604a', '#a8a08c', '#3d3b37'], tile = 2.4) {
  if (TZ.has(key)) return TZ.get(key); const m = paint('tb:terrazzo' + key, 1024, 1024, (x, w, h) => { const r = rng(hash(key)); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 160 + r() * 200); g.addColorStop(0, `rgba(${r() < .6 ? '40,34,26' : '230,222,200'},.09)`); g.addColorStop(1, 'rgba(0,0,0,0)'); const px = r() * w, py = r() * h; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.setTransform(1, 0, 0, 1, px + ox, py + oy); x.fillStyle = g; x.fillRect(-360, -360, 720, 720); } } x.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 5200; i++) { x.fillStyle = chips[Math.floor(r() * chips.length)]; x.globalAlpha = .35 + r() * .4; const s = 1.5 + r() * r() * 7, px = r() * w, py = r() * h; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.257 + r() * .5, q = s * (.6 + r() * .5); x[k ? 'lineTo' : 'moveTo'](px + Math.cos(a) * q, py + Math.sin(a) * q); } x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = 'rgba(150,120,60,.7)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); }, { rough: .5, wrap: true }); m.userData.tile = tile; TZ.set(key, m); return m;
}
