// 舊館共用：窗戶清單（內牆與外殼讀同一份）、色票、拱窗、屋頂面、漏水、傾倒的防塵布等小工具。
import * as THREE from 'three';
import { G, clamp, smooth, rng } from '../../core/g.js';
import { Openable } from '../../world/objects.js';
import { anim, sfx, paint, paperBase, print, hand, rule, frame } from '../../props/exterior/core.js';
export { THREE, G, clamp, smooth, rng, Openable, anim, sfx, paint, paperBase, print, hand, rule, frame };

export const PI = Math.PI, TAU = PI * 2, N = 0, W = PI / 2, S = PI, E = -PI / 2;   // 道具朝向：正面（局部 +z）朝南=0、朝東=π/2、朝北=π、朝西=-π/2
export const FACE = { s: 0, e: PI / 2, n: PI, w: -PI / 2 };
/* 樓層：前廳 0、鏡廳 4.7、塔與露台 9.5 */
export const F0 = 0, F1 = 4.7, F2 = 9.5, X0 = -32, X1 = -18, XT = -22, Z0 = -56, Z1 = -42;
/** 窗戶：side 牆面；c 沿牆座標（北牆為 x，東西牆為 z）；y 窗台絕對高度。kind boarded 釘死｜dark 蒙塵｜arch 塔窗｜pane 清玻璃 */
export const WINDOWS = [
  { id: 'g1', zone: 'oldhall', side: 'n', c: -29.7, y: 1, w: 1.5, h: 2.3, kind: 'boarded' }, { id: 'g2', zone: 'oldhall', side: 'n', c: -20.4, y: 1, w: 1.5, h: 2.3, kind: 'boarded' }, { id: 'g3', zone: 'oldhall', side: 'w', c: -52.8, y: 1, w: 1.3, h: 2.2, kind: 'boarded' },
  { id: 'm1', zone: 'mirrorhall', side: 'n', c: -29.8, y: 5.6, w: 1.5, h: 2.7, kind: 'dark' }, { id: 'm2', zone: 'mirrorhall', side: 'n', c: -25, y: 5.6, w: 1.5, h: 2.7, kind: 'dark' }, { id: 'm3', zone: 'mirrorhall', side: 'n', c: -20.2, y: 5.6, w: 1.5, h: 2.7, kind: 'dark' }, { id: 'm4', zone: 'mirrorhall', side: 'w', c: -53.4, y: 5.6, w: 1.3, h: 2.6, kind: 'dark' }, { id: 'm5', zone: 'mirrorhall', side: 'w', c: -47.6, y: 5.6, w: 1.3, h: 2.6, kind: 'dark' },
  { id: 't0', zone: 'tower', side: 'n', c: -27, y: 10.2, w: 3.6, h: 3.1, kind: 'arch', r: 1.8 }, { id: 't1', zone: 'tower', side: 'w', c: -50.6, y: 10.55, w: 1, h: 1.7, kind: 'pane' }, { id: 't2', zone: 'tower', side: 'w', c: -45.6, y: 10.55, w: 1, h: 1.7, kind: 'pane' }, { id: 't3', zone: 'tower', side: 'e', c: -52.2, y: 10.45, w: 1.3, h: 1.6, kind: 'pane' },
];
/** 牆洞：distance 由 from 起算；y 為相對牆腳 */
export const holes = (zone, side, from, base) => WINDOWS.filter(w => w.zone === zone && w.side === side).map(w => ({ at: w.c - from, w: w.w, h: w.h, y: w.y - base }));
export const wins = (zone, side) => WINDOWS.filter(w => w.zone === zone && (!side || w.side === side));

/* ───────── 色票 ───────── */
export const OLDWOOD = ['wood', { color: '#4a2c1a' }], DARKWOOD = ['wood', { color: '#2f1c12' }], PALE = ['wood', { color: '#7a6248', rough: .85 }], BOARD = ['planks', { color: '#6b5a46', rough: .9 }];
export const WALLP = ['wallpaper', { color: '#5a4a3a' }], WALLM = ['wallpaper', { color: '#4a3440' }], WORN = ['plaster', { color: '#8a8470' }], WORNB = ['plaster', { color: '#6f7a74' }];
export const IRON = ['metal', { color: '#2f3331', rough: .5 }], RUST = 'rust', pl = (c, rough) => ['plain', { color: c, ...(rough !== undefined && { rough }) }], cloth = (c, tile = .3) => ['fabric', { color: c, side: 2, tile }];

/* ───────── 幾何 ───────── */
/** 拱窗兩側的拱肩：cx 中心、ys 起拱高度、r 半徑、zc 牆心、t 牆厚 */
export function spandrels(z, cx, ys, r, zc, t, m) {
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(s * r, 0); for (let i = 0; i <= 20; i++) { const a = i / 20 * PI / 2; sh.lineTo(s * Math.cos(a) * r, Math.sin(a) * r); } sh.lineTo(s * r, r); sh.closePath(); z.extrude({ shape: sh, depth: t, at: [cx, ys, zc - t / 2], mat: m }); }
}
/** 圓環片（窗框、拱框）；a0..a1 弧度 */
export function archRing(r0, r1, a0 = 0, a1 = PI, n = 40) { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; i ? s.lineTo(Math.cos(a) * r1, Math.sin(a) * r1) : s.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } s.closePath(); return s; }
export function star(r, k = .42) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * k : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }
/** 平面多邊形（三或四點，逆時針為正面），uv 以公尺展開 */
export function poly(pts, two) {
  const v = pts.map(p => new THREE.Vector3(...p)), u = v[1].clone().sub(v[0]).normalize(), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize(), w = new THREE.Vector3().crossVectors(n, u), P = [], Nn = [], U = [], I = [];
  for (const f of two ? [1, -1] : [1]) { const b = P.length / 3; for (const p of v) { const d = p.clone().sub(v[0]); P.push(p.x, p.y, p.z); Nn.push(n.x * f, n.y * f, n.z * f); U.push(d.dot(u), d.dot(w)); } for (let i = 2; i < v.length; i++) f > 0 ? I.push(b, b + i - 1, b + i) : I.push(b, b + i, b + i - 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** 塔頂四坡屋頂的六個角點：簷口高 y0、屋脊高 y1、外挑 ov */
export const hip = (y0, y1, ov) => { const a = X0 - ov, b = XT + ov, c = Z0 - ov, d = Z1 + ov, x = (X0 + XT) / 2; return { nw: [a, y0, c], ne: [b, y0, c], sw: [a, y0, d], se: [b, y0, d], rn: [x, y1, -51.4], rs: [x, y1, -46.6] }; };
/** 兩點之間的方木 */
export function beam(B, a, b, w, h, m) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); B.box({ c: A.addScaledVector(d, .5).toArray(), size: [w, h, L], rot: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), mat: m }); }
export function rod(B, a, b, r, m, seg = 8) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); B.cyl({ c: A.addScaledVector(d, .5).toArray(), r, h: L, seg, rot: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), mat: m }); }

/* ───────── 會動的東西 ───────── */
/** 天花漏水：at 滴落起點、h 落差、every 間隔秒。水滴由單一網格反覆落下，落地有聲與漣漪 */
export function leak(z, at, h, every = 1.6, vol = .5) {
  const n = z.node(at, 0, { body: 'none' }); n.sphere({ c: [0, 0, 0], r: .008, seg: 8, scale: [.8, 1.7, .8], mat: ['glass', { color: '#cfe0e4', opacity: .7 }] }); n.done({ cast: false });
  const r = z.node([at[0], at[1] - h + .012, at[2]], 0, { body: 'none' }); r.geom(new THREE.RingGeometry(.8, 1, 26), new THREE.MeshBasicMaterial({ color: '#8fa6ac', transparent: true, opacity: .3, depthWrite: false }), { rot: [-PI / 2, 0, 0], uv: 'keep' }); r.done({ cast: false }); let t = every * .4, fall = Math.sqrt(2 * h / 9.8);
  anim(z, dt => { const was = t; t += dt; if (t > every + fall) t = 0; const k = t - every; n.obj.visible = k > 0; if (k > 0) n.obj.position.y = at[1] - 4.9 * k * k; const q = t / .5; r.obj.visible = q < 1; r.obj.scale.setScalar(.02 + q * .12); if (was > t && z.id === G.world.current?.id) sfx('tick', r.obj.position, vol * .5, .6 + Math.random() * .3); });
}
/** 可扯下的防塵布：build 以布的落地中心為原點；drop 為扯下後堆放的位移；onOff 扯下時 */
export function pullSheet(z, o) {
  const n = z.node(o.at, o.rot || 0, { body: 'none' }); o.build(n); n.done(); const p = n.obj.position.clone(), d = new THREE.Vector3(o.drop[0], 0, o.drop[1]), q = n.obj.rotation.y;
  const op = new Openable({ id: o.id, speed: .85, blocksPlayer: false, sounds: { open: 'cloth' }, parts: [{ node: n, apply: a => { const lift = Math.sin(Math.min(1, a) * PI) * .35, k = smooth(clamp((a - .25) / .75, 0, 1)); n.obj.position.copy(p).addScaledVector(d, smooth(a)); n.obj.position.y = p.y + lift; n.obj.scale.set(1 - .42 * k, 1 - .84 * k, 1 - .3 * k); n.obj.rotation.y = q + a * .35; } }], onOpen: () => o.onOff?.() });
  G.interact.add({ id: o.id, node: n, zone: z.id, pad: 0, assist: false, range: 2.3, label: o.label || '防塵布', verb: '扯下', enabled: () => op.goal < .5, use: () => op.go(1), openable: op, desc: o.desc }); return op;
}
/** 一次性的手繪牆面、紙張材質 */
export const sheet = (key, w, h, draw, o) => paint('ow:' + key, w, h, draw, o);
/** 一張貼圖裝多張靜態的畫（告示、號碼牌、污漬），整區只多一次繪製。
 *  list: [[名稱, 圖集寬, 圖集高, draw, 作畫寬, 作畫高]…]；mod(m) 可調整材質。回傳 stick(B, 名稱, {c, rot, size}) */
export function album(key, W, H, list, o, mod) {
  const at = {}, g = 6; let px = g, py = g, row = 0; for (const [n, w, h] of list) { if (px + w + g > W) { px = g; py += row + g; row = 0; } if (py + h + g > H) console.error('圖集空間不足', key, n); at[n] = [px, py, w, h]; px += w + g; row = Math.max(row, h); }
  const m = sheet(key, W, H, x => { for (const [n, w, h, draw, sw = w, sh = h] of list) { const k = document.createElement('canvas'); k.width = sw; k.height = sh; draw(k.getContext('2d'), sw, sh); x.imageSmoothingQuality = 'high'; x.drawImage(k, at[n][0], at[n][1], w, h); } }, o); mod?.(m);
  return (B, n, { c, rot = 0, size }) => { const [x, y, w, h] = at[n], p = new THREE.PlaneGeometry(size[0], size[1]), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + .5 + uv.getX(i) * (w - 1)) / W, 1 - (y + .5 + (1 - uv.getY(i)) * (h - 1)) / H); B.geom(p, m, { c, rot, uv: 'keep' }); };
}
/** 粉筆字 */
export const chalk = (x, s, px, py, size, c = 'rgba(232,228,214,.8)', o = {}) => hand(x, s, px, py, size, { c, w: 400, jit: 1.6, ...o });
export const say = t => G.ui.caption(t);
export const has = k => G.state.S.obj[k];
