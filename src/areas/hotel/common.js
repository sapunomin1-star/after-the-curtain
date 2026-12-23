// 海燕旅社共用：樓高、窗表（外殼與室內共用同一份）、牆面與窗洞、櫃台值班的聲音。
import * as THREE from 'three';
import { G } from '../../core/g.js';
import { M } from '../../world/kit.js';
import { mat, drawTexture, pictureMat } from '../../engine/materials.js';

export const F2 = 3.6, RF = 7.2, C1 = 3.3, C2 = 6.75, PI = Math.PI;
/** 通屋頂樓梯在二樓天花與屋頂板上的開口：南緣要讓人站直走得過去 */
export const SHAFT = [33.2, -22.8, 34.6, -18.95];
/** 牆線：s 前牆 z=-7、w 西牆 x=21、e 東牆 x=35、n 後牆 z=-27、c 二樓走廊對後側平台的牆 x=27。c 為窗中心，w 寬、h 高 */
export const WINDOWS = [
  { id: 'lobbyW', wall: 's', c: [23.7, 1.65, -7], w: 2.4, h: 1.5, zone: 'hotel1', lit: .8 },
  { id: 'lobbyE', wall: 's', c: [32.6, 1.65, -7], w: 2, h: 1.5, zone: 'hotel1', lit: .7 },
  { id: 'wc', wall: 'w', c: [21, 2.15, -16.8], w: .8, h: .5, zone: 'hotel1', lit: .3 },
  { id: 'wash', wall: 'w', c: [21, 2.15, -21.4], w: 1.2, h: .6, zone: 'hotel1', lit: .5 },
  { id: 'dine', wall: 'n', c: [30.2, 1.65, -27], w: 1.4, h: 1.1, zone: 'hotel1', lit: .5 },
  { id: 'hall', wall: 's', c: [28.2, 5.15, -7], w: 1, h: 1.5, zone: 'hotel2', lit: .5 },
  { id: '201s', wall: 's', c: [32.1, 5.15, -7], w: 1.6, h: 1.5, zone: 'hotel2', lit: .12 },
  { id: '201e', wall: 'e', c: [35, 5.15, -11.6], w: 1.3, h: 1.4, zone: 'hotel2', lit: .12 },
  { id: 'land', wall: 'e', c: [35, 5.2, -25], w: .9, h: 1.3, zone: 'hotel2', lit: .4 },
  { id: 'ledge', wall: 'c', c: [27, 5.1, -24.8], w: 1.1, h: 1.4, zone: 'hotel2', lit: .4 },
  { id: '203w', wall: 'w', c: [21, 5.15, -13.5], w: 5.1, h: 1.5, zone: 'room203', lit: .35 },
  { id: '203s', wall: 's', c: [24, 5.15, -7], w: 1.5, h: 1.5, zone: 'room203', lit: .3 },
  { id: 'bath', wall: 'w', c: [21, 5.45, -20.6], w: .8, h: .7, zone: 'room203', lit: 0 },
];
export const OUT = { s: 0, w: -PI / 2, e: PI / 2, n: PI, c: -PI / 2 };           // 局部 +z 朝室外
const along = k => k === 's' || k === 'n' ? 0 : 2;
/** 某面牆上的開口 [{c, w, y0, y1}]，zone 可只取某區的窗 */
export const holes = (wall, zone) => WINDOWS.filter(v => v.wall === wall && (!zone || v.zone === zone)).map(v => ({ c: v.c[along(wall)], w: v.w, y0: v.c[1] - v.h / 2, y1: v.c[1] + v.h / 2 }));
export const win = id => WINDOWS.find(v => v.id === id);
export const door = (c, y, w = .95, h = 2.1) => ({ c, w: w + .14, y0: y, y1: y + h + .07 });

/** 直牆。ax 'x' 沿東西、'z' 沿南北；at 牆心線；bands [[y0,y1,材質,{面:材質}]…] 由下往上；上層起點附腰線。
 *  貼圖座標取自世界位置，門窗上下的牆片與兩側連成一整面，不會在門框旁斷開 */
export function wall(z, { ax, at, a, b, t = .15, bands, open = [], skirt, rail, surface }) {
  const X = ax === 'x', yaw = X ? 0 : PI / 2, k = X ? 1 : -1, P = (s, y) => X ? [s, y, at] : [at, y, s], names = X ? ['s', 'n'] : ['e', 'w'];
  const face = (side, m, s0, s1, y0, y1) => { const w = s1 - s0, h = y1 - y0, g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, p = g.attributes.position, T = M(m).userData.tile || 1, sc = (s0 + s1) / 2, yc = (y0 + y1) / 2; for (let i = 0; i < 4; i++) uv.setXY(i, (sc + p.getX(i) * k * side) / T, (yc + p.getY(i)) / T); const c = P(sc, yc), d = side * t / 2; if (X) c[2] += d; else c[0] += d; z.geom(g, m, { c, rot: yaw + (side < 0 ? PI : 0), uv: 'keep' }); };
  bands.forEach(([y0, y1, m, F = {}], i) => {
    const seg = (s0, s1, v0, v1, mid) => { if (s1 - s0 < .002 || v1 - v0 < .002) return; const e = mid ? .0015 : 0, c = P((s0 + s1) / 2, (v0 + v1) / 2);
      z.box({ c, size: [s1 - s0, v1 - v0, t], rot: yaw, mat: m, skip: ['pz', 'nz'], solid: true, surface }); face(1, F[names[0]] || m, s0 - e, s1 + e, v0, v1); face(-1, F[names[1]] || m, s0 - e, s1 + e, v0, v1);
      const band = (q, h, d, mt) => z.box({ c: P((s0 + s1) / 2, q), size: [s1 - s0, h, t + d], rot: yaw, mat: mt }); if (v0 <= y0 + .01) { if (i === 0 && skirt) band(y0 + .075, .15, .035, skirt); if (i === 1 && rail) band(y0 + .0275, .055, .05, rail); } };
    let cur = a; for (const o of open.filter(o => o.y1 > y0 + .002 && o.y0 < y1 - .002).sort((p, q) => p.c - q.c)) { const l = o.c - o.w / 2, r = o.c + o.w / 2, lo = Math.max(o.y0, y0), hi = Math.min(o.y1, y1); seg(cur, l, y0, y1); seg(l, r, y0, lo, true); seg(l, r, hi, y1, true); cur = r; } seg(cur, b, y0, y1);
  });
}
/** 關著門的小房間：不畫裡面的活動物件，裡面的燈也不會透過牆照出來。defs：[{ rect:[x0,z0,x1,z1], y:[下,上], doors:[門的 op…], pad }] */
export function rooms(z, defs) {
  const v = new THREE.Vector3(), bb = new THREE.Box3(), L = defs.map(d => { const g = new THREE.Group(); g.name = 'room'; return { ...d, g, has: p => p.x > d.rect[0] && p.x < d.rect[2] && p.z > d.rect[1] && p.z < d.rect[3] && p.y > d.y[0] && p.y < d.y[1], lights: [], on: null }; });
  for (const o of [...z.group.children]) { if (o.position.lengthSq() < .01) continue; o.updateWorldMatrix(true, true); bb.setFromObject(o); if (bb.isEmpty()) o.getWorldPosition(v); else bb.getCenter(v); const r = L.find(r => r.has(v)); if (r) r.g.add(o); }
  for (const r of L) { z.group.add(r.g); r.lights = z.lights.filter(e => r.has(e.pos)); }
  G.updaters.add(() => { if (!G.world.isVisible(z.id)) return; const p = G.player.view || G.player.pos; for (const r of L) { const on = r.has(p) || r.doors.some(d => d.amount > .004 || d.goal > .5) || !!r.also?.(p); if (on === r.on) continue; r.on = on; r.g.visible = on; for (const e of r.lights) { e.full ??= e.level; e.level = on ? e.full : 0; G.lights.refresh(e); } } });
}
/** 依窗表放一扇固定窗 */
export function pane(z, id, o = {}) { const v = win(id); return z.window({ c: v.c, w: v.w, h: v.h, rot: OUT[v.wall], ...o }); }

/* 夜裡從外面看進去的窗：只有朝外一面，室內看不到它 */
export function nightPane(v, seed) {
  const t = drawTexture(192, Math.round(192 * v.h / v.w) || 128, (x, W, H) => {
    x.fillStyle = '#0b1114'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H), k = v.lit; g.addColorStop(0, `rgba(255,205,130,${.75 * k})`); g.addColorStop(1, `rgba(190,120,60,${.5 * k})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const n = 9, open = .16 + (seed * 37 % 10) / 40; for (const s of [0, 1]) for (let i = 0; i < n; i++) { const w = W * (.5 - open / 2) / n, a = s ? W - (i + 1) * w : i * w; x.fillStyle = i % 2 ? `rgba(${150 * k + 20},${105 * k + 20},${70 * k + 18},.85)` : `rgba(${105 * k + 14},${70 * k + 16},${46 * k + 14},.88)`; x.fillRect(a, 0, w + 1, H); }
    x.fillStyle = '#15110d'; const c = Math.max(2, Math.round(v.w / .85)); for (let i = 0; i <= c; i++) x.fillRect(W * i / c - 3, 0, 6, H); x.fillRect(0, 0, W, 5); x.fillRect(0, H - 5, W, 5); x.fillRect(0, H * .34, W, 3);
  });
  return pictureMat(t, { rough: .25, glow: v.lit ? .7 : 0 });
}

/* —— 櫃台值班的人：門後的聲音 —— */
let voice = 0;
/** 依序顯示幾句話。lines：字串或 [字串, 說話者] */
export function say(lines, who = '值班室') {
  const me = ++voice; let t = 0;
  for (const l of [].concat(lines)) { const [s, w] = Array.isArray(l) ? l : [l, who], d = 1.5 + s.length * .13; setTimeout(() => { if (voice === me) G.ui.caption(s, d + .2, w || undefined); }, t * 1000); t += d; }
  return t;
}
export const sfx = (n, at, vol = 1, rate) => G.audio?.sfx?.(n, { at, vol, rate });
export const got = id => G.state.S.obj[id] === 1;
export const flag = (k, v) => v === undefined ? G.state.S.flags[k] : G.state.flag(k, v);
/** 人物是否在某區 */
export const inZone = (who, zone) => { const n = G.npcs?.missing ? null : G.npcs?.list?.get?.(who); return !!n && !n.gone && n.zone === zone; };

/* —— 旅社裡反覆出現的顏色 —— */
export const PAINT = {
  low: ['plaster', { color: '#5f7a68', normal: .35 }], high: ['plaster', { color: '#c4b592', normal: .35 }], worn: ['plasterworn', { color: '#b1a98f', normal: .5 }], ceil: ['plaster', { color: '#9f957c', normal: .3 }], trim: ['wood', { color: '#4a2f1d' }], trim2: ['wood', { color: '#6b4529' }],
  tile: ['tile', { color: '#a9c0b4' }], tile2: ['tile', { color: '#8fa79d' }], out: ['plasterworn', { color: '#a59f88' }], outTile: ['tile', { color: '#6f8f88' }], iron: ['metal', { color: '#2b3331' }], ironRust: ['rust', { color: '#6d4a35' }],
};
export { mat };
