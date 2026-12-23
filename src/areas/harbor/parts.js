// 港邊模組共用：牆線、開口表（室內與外殼同一份）、紙張、收工具、屋頂曲面、人在水裡的處理。
import { G, rng, clamp } from '../../core/g.js';
import { MODELS, paint, paperBase, print, hand, handWrap, rule, frame, stamp } from '../../props/models.js';
import { THREE, rod, matte, semi, iron, halo, anim, surf } from '../../props/exterior/core.js';
import { labelMat } from '../../props/interior/base.js';
export { THREE, G, rng, clamp, MODELS, paint, paperBase, print, hand, handWrap, rule, frame, stamp, rod, matte, semi, iron, halo, anim, surf, labelMat };

export const PI = Math.PI, H = PI / 2, FACE = { s: 0, e: H, n: PI, w: -H }, FLAT = [-H, 0, 0], T = (h, m = 0) => (h * 60 + m) * 60;
export const SAIL = T(30, 30);                                          // 海燕號開船
export const F = { x0: 14, x1: 38, z0: -82, z1: -62, eave: 6.4, ridge: 8.4, rz: -72 };   // 製冰廠牆線、屋簷、屋脊
export const O = { x0: -20, x1: -12, z0: -70, z1: -64, h: 3.1 };        // 港務小屋
export const BROKEN = [15.2, -65.6, 18.6, -63.2];                       // 廠房屋頂破掉的一角
export const GRATE = [17.2, -73.8, 18.8, -72.2];                        // 廠房地板的鐵格（下面是冰庫）
export const WELL = [21.9, -78.9, 28.4, -77.1];                         // 樓梯井
export const SEA = -1.2;

/* 外牆開口。side：牆面；at：沿牆的世界座標；y：下緣高 */
export const WINDOWS = [
  { b: 'factory', side: 'w', at: -67, y: 0, w: 2.4, h: 2.8, kind: 'door', id: 'quaydoor' },
  { b: 'factory', side: 's', at: 26, y: 0, w: 1.1, h: 2.1, kind: 'door', id: 'alleydoor' },
  ...[-79, -75, -71].map(at => ({ b: 'factory', side: 'w', at, y: 4.1, w: 2.2, h: 1.6, panes: [4, 3] })),
  ...[16.8, 21, 30.2, 34.6].map(at => ({ b: 'factory', side: 's', at, y: 4.1, w: 2.2, h: 1.6, panes: [4, 3] })),
  ...[17.2, 22, 26.8, 31.6, 35.6].map(at => ({ b: 'factory', side: 'n', at, y: 4.1, w: 2.2, h: 1.6, panes: [4, 3] })),
  { b: 'office', side: 's', at: -16, y: 0, w: .95, h: 2.1, kind: 'door', id: 'door' },
  { b: 'office', side: 's', at: -18.45, y: 1.08, w: 1, h: 1, panes: [2, 1] },
  { b: 'office', side: 's', at: -13.45, y: 1.08, w: 1, h: 1, panes: [2, 1] },
  { b: 'office', side: 'n', at: -17.6, y: 1, w: 1.6, h: 1.15, panes: [3, 1] },
  { b: 'office', side: 'n', at: -14.1, y: 1, w: 1.3, h: 1.15, panes: [2, 1] },
  { b: 'office', side: 'w', at: -67.2, y: 1, w: 1.2, h: 1.1, panes: [2, 1] },
  { b: 'office', side: 'e', at: -66.4, y: 1, w: 1.1, h: 1.1, panes: [2, 1] },
];
const LINE = { factory: { n: F.z0, s: F.z1, w: F.x0, e: F.x1 }, office: { n: O.z0, s: O.z1, w: O.x0, e: O.x1 } };
export const lineOf = o => LINE[o.b][o.side];
export const openings = (b, side, from, y0 = 0) => WINDOWS.filter(o => o.b === b && o.side === side).map(o => ({ at: Math.abs(o.at - from), w: o.w, h: o.h, y: o.y - y0 }));
/** 開口中心與朝外 yaw；d 為往屋外的距離 */
export const placeOf = (o, d = 0) => { const L = lineOf(o), y = o.y + o.h / 2; return { n: [[o.at, y, L - d], PI], s: [[o.at, y, L + d], 0], w: [[L - d, y, o.at], -H], e: [[L + d, y, o.at], H] }[o.side]; };

export const say = (t, s) => G.ui.caption(t, s);
export const has = id => G.state.S.obj[id];
export const flag = id => G.state.S.flags[id];
export const sfx = (n, at, vol = 1, rate) => G.audio?.sfx?.(n, { at: at?.isVector3 ? at : new THREE.Vector3(...at), vol, ...(rate && { rate }) });
export const amountOf = id => G.interact.openables.get(id)?.amount || 0;
export const wood = (color = '#5a4630') => ['wood', { color }], planks = (color = '#6d5a42') => ['planks', { color }], step = (v, a) => a.reduce((b, c) => Math.abs(c - v) < Math.abs(b - v) ? c : b), plain = (color, rough = .6, metal) => ['plain', { color, rough: step(rough, [.15, .3, .5, .65, .9]), ...(metal !== undefined && { metal: step(metal, [0, .8]) }) }], pl = plain, rust = (color = '#7a5440') => ['rust', { color }];

/** 平放的紙：畫布貼圖在上 */
export const sheet = (key, w, h, draw, c = '#ded0ac') => { const m = paint('hb:' + key, Math.round(w * 1500), Math.round(h * 1500), (x, W, Q) => { paperBase(x, W, Q, { c, seed: key.length + 3 }); draw?.(x, W, Q); }); return B => { B.box({ c: [0, 0, 0], size: [w, .0016, h], mat: plain('#d3c6a2', .9) }); B.plane({ c: [0, .0013, 0], size: [w, h], rot: FLAT, mat: m }); }; };
/** 立著的紙、牌（貼牆）：回傳 build，正面 +z */
export const poster = (key, w, h, draw, o = {}) => { const m = paint('hb:' + key, Math.round(w * (o.k || 900)), Math.round(h * (o.k || 900)), (x, W, Q) => { paperBase(x, W, Q, { c: o.c || '#ddcfa9', seed: key.length + 7 }); draw(x, W, Q); }); return B => { if (o.board) B.box({ c: [0, 0, -.008], size: [w + .05, h + .05, .02], mat: wood(o.board) }); B.plane({ c: [0, 0, .004], size: [w, h], mat: m }); }; };
export const lines = (x, a, px, py, size, gap, o = {}) => a.forEach((s, i) => (o.hand ? hand : print)(x, s, px, py + i * gap, size, { c: '#2a231a', a: 'left', ...o }));
/** 收下後給工具 */
export function tool(z, id, o) { const m = MODELS[id]; return z.item({ name: m.name, build: m.build, where: z.name, inspect: { rot: m.rot }, ...o, onTake: () => { if (!G.story.giveTool(id)) G.ui.toast('多一個備用。'); } }); }
/** 平面多邊形（uv 以公尺計） */
export function poly(pts) {
  const v = pts.map(p => new THREE.Vector3(...p)), u = v[1].clone().sub(v[0]).normalize(), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize(), w = new THREE.Vector3().crossVectors(n, u), P = [], N = [], U = [], I = [];
  for (const p of v) { const d = p.clone().sub(v[0]); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(d.dot(u), d.dot(w)); } for (let i = 2; i < v.length; i++) I.push(0, i - 1, i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** 兩面都看得到的多邊形 */
export const face = (z, p, m) => { z.geom(poly(p), m, { uv: 1 }); z.geom(poly([...p].reverse()), m, { uv: 1 }); };
/** 廠房山形屋頂的一塊：沿 x、z 的矩形，貼著斜面。d：法線方向位移 */
export function slope(z, x0, x1, z0, z1, m, { t = .05, d = 0, faces } = {}) {
  const y = q => F.ridge - Math.abs(q - F.rz) / 10 * (F.ridge - F.eave), a = Math.atan2(y(z0) - y(z1), z1 - z0), L = Math.hypot(z1 - z0, y(z1) - y(z0));
  z.box({ c: [(x0 + x1) / 2, (y(z0) + y(z1)) / 2 + d, (z0 + z1) / 2], size: [x1 - x0, t, L], rot: [a, 0, 0], mat: m, faces });
}
export const roofY = q => F.ridge - Math.abs(q - F.rz) / 10 * (F.ridge - F.eave);
/** 屋頂破口以外的矩形 */
export const roofRects = () => { const [a, b, c, d] = BROKEN; return [[F.x0, F.x1, F.z0, F.rz], [F.x0, a, F.rz, F.z1], [c, F.x1, F.rz, F.z1], [a, c, F.rz, b], [a, c, d, F.z1]]; };
/** 在水面上吐白霧（冷的地方） */
export const cold = id => ({ icestore: 1, icefactory: .35, icetunnel: .5 })[id] || 0;
