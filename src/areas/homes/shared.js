// 住家模組共用：外牆開口表（室內與外殼同一份）、窗框、窗後布幔、門開時露出室內、紙張小物。
import * as THREE from 'three';
import { G, rng } from '../../core/g.js';
import { paint, paperBase, print, hand, handWrap, rule, frame, stamp } from '../../props/models.js';

export { THREE, G, rng, paint, paperBase, print, hand, handWrap, rule, frame, stamp };
export const PI = Math.PI, H = PI / 2, UP = [-H, 0, 0];
export const F2 = 3.5, C1 = 3.1, C2 = 6.3;            // 高公館：二樓地面、一樓與二樓天花
export const Y2 = 3.8, CF = 6.35;                      // 公寓：二樓地面、天花

/* 外牆開口。side：n s w e 牆面；at：沿牆的世界座標；y：下緣世界高；kind：win（一般窗）door（門洞）slide（可拉開的窗） */
const LINE = { gao: { n: 11, s: 23, w: 34, e: 50 }, flat: { n: -21, s: -7, w: -34, e: -18.15 } };  // 公寓東牆外皮齊巷道界線（x −18），牆體在界線以內
export const WINDOWS = [
  { id: 'living', house: 'gao', room: 'gao1', side: 'n', at: 38.9, y: .75, w: 2.2, h: 1.6, panes: [3, 2] },
  { id: 'dining', house: 'gao', room: 'gao1', side: 'n', at: 46.9, y: .75, w: 2.2, h: 1.6, panes: [3, 2] },
  { id: 'front', house: 'gao', room: 'gao1', side: 'n', at: 42, y: 0, w: 1.1, h: 2.2, kind: 'door' },
  { id: 'stair', house: 'gao', room: 'gao1', side: 'w', at: 16.3, y: 1.9, w: 1.2, h: 3.7, panes: [2, 7], frost: true },
  { id: 'wc', house: 'gao', room: 'gao1', side: 'w', at: 21, y: 1.75, w: .6, h: .6, panes: [1, 2], frost: true },
  { id: 'card', house: 'gao', room: 'gao1', side: 's', at: 41, y: .85, w: 1.8, h: 1.45, panes: [3, 2] },
  { id: 'back', house: 'gao', room: 'gao1', side: 's', at: 47, y: 0, w: .95, h: 2.1, kind: 'door' },
  { id: 'kitchen', house: 'gao', room: 'gao1', side: 's', at: 48.75, y: .95, w: 1.5, h: 1.2, kind: 'slide' },
  { id: 'nook', house: 'gao', room: 'gao2', side: 'n', at: 36, y: 4.3, w: 1.2, h: 1.5, panes: [2, 2] },
  { id: 'small', house: 'gao', room: 'gao2', side: 'n', at: 39.8, y: 4.5, w: .9, h: 1.2, panes: [2, 2] },
  { id: 'study', house: 'gao', room: 'gao2', side: 'n', at: 45, y: 4.25, w: 2.8, h: 1.55, panes: [4, 2] },
  { id: 'hall', house: 'gao', room: 'gao2', side: 'w', at: 21, y: 4.3, w: 1, h: 1.5, panes: [2, 2] },
  { id: 'bath', house: 'gao', room: 'gao2', side: 's', at: 39.8, y: 5.05, w: .7, h: .8, panes: [1, 2], frost: true },
  { id: 'balcony', house: 'gao', room: 'gao2', side: 's', at: 44.4, y: F2, w: 1.5, h: 2.1, kind: 'door' },
  { id: 'bed', house: 'gao', room: 'gao2', side: 's', at: 47.6, y: 4.3, w: 1.5, h: 1.45, panes: [2, 2] },
  { id: 'fdoor', house: 'flat', room: 'flat', side: 's', at: -20, y: 0, w: 1, h: 2.2, kind: 'door' },
  { id: 'fstair', house: 'flat', room: 'flat', side: 's', at: -20, y: 4.3, w: 1.3, h: 1.3, panes: [2, 2] },
  { id: 'feast', house: 'flat', room: 'flat', side: 'e', at: -18.9, y: 4.65, w: 1.5, h: 1.35, panes: [2, 2] },
];
export const lineOf = o => LINE[o.house][o.side];
/** 給 zone.wall 用的開口：某棟某面牆、從 from 起、高度 y0–y1 之間 */
export const holes = (house, side, from, to, y0, y1) => WINDOWS.filter(o => o.house === house && o.side === side && o.at > Math.min(from, to) && o.at < Math.max(from, to) && o.y < y1 && o.y + o.h > y0).map(o => { const a = Math.max(o.y, y0), b = Math.min(o.y + o.h, y1); return { at: Math.abs(o.at - from), w: o.w, h: b - a, y: a - y0 }; });
/** 開口中心（世界）與朝室外的 yaw */
export const placeOf = (o, off = 0) => { const L = lineOf(o), y = o.y + o.h / 2; return { n: { c: [o.at, y, L + off], rot: PI }, s: { c: [o.at, y, L - off], rot: 0 }, w: { c: [L + off, y, o.at], rot: -H }, e: { c: [L - off, y, o.at], rot: H } }[o.side]; };
/** 室內側的窗套與窗台板 */
export function casing(z, o, mat = ['wood', { color: '#4a3020' }], sill = true) {
  const p = placeOf(o, .15), b = z.at(p.c, p.rot + PI), w = o.w, h = o.h, t = .075;   // 局部 +z 朝室內
  for (const s of [-1, 1]) { b.box({ c: [s * (w / 2 + t / 2), 0, .008], size: [t, h + t * 2, .03], mat }); b.box({ c: [s * (w / 2 - .006), 0, -.07], size: [.012, h, .15], mat }); }
  b.box({ c: [0, h / 2 + t / 2, .008], size: [w, t, .03], mat }); b.box({ c: [0, h / 2 - .006, -.07], size: [w, .012, .15], mat }); if (o.kind !== 'door') { b.box({ c: [0, -h / 2 - .02, .03], size: [w + t * 2, .04, sill ? .19 : .1], mat }); b.box({ c: [0, -h / 2 + .006, -.07], size: [w, .012, .15], mat }); }
}

/* —— 門開著才看得見裡面：外面的區域平常不畫室內 —— */
const peeks = [], covers = [];
export const peek = (from, zones, open) => peeks.push({ from, zones, open, on: false });
/** 區域看得見時隱藏、看不見時顯示的節點（窗後的布幔） */
export const cover = (zoneId, node) => covers.push({ zoneId, node, v: null });
export function watchPeeks() {
  G.updaters.add(() => {
    const w = G.world, cur = w.current?.id;
    for (const p of peeks) { if (cur !== p.from) { p.on = false; continue; } const on = !!p.open(); if (on) for (const id of p.zones) { const q = w.zones.get(id); if (q && !w.visible.has(id)) { w.visible.add(id); q.group.visible = true; } } else if (p.on) for (const id of p.zones) { const q = w.zones.get(id); if (q && !(w.current.sees || []).includes(id)) { w.visible.delete(id); q.group.visible = false; } } p.on = on; }
    for (const c of covers) { const v = !w.visible.has(c.zoneId); if (v !== c.v) { c.v = v; c.node.obj.visible = v; } }
  });
}
export const amountOf = id => G.interact.openables.get(id)?.amount || 0;

/* —— 植物與紙 —— */
const LG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.03, .06, .018, .03, .06, .018, 0, .14, .03], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0, 1, 1], 2)); g.setIndex([0, 2, 1, 1, 2, 3]); g.computeVertexNormals(); return g; })();
export const green = c => ['plain', { color: c, side: 2, rough: .6 }];
/** 一叢灌木（葉片堆成橢球）。{at, r, h, n, seed, colors} */
export function bush(B, { at = [0, 0, 0], r = .45, h = .7, n = 220, seed = 1, colors = ['#2f4a2c', '#3c5a35', '#26402a'], leaf = 1 } = {}) {
  const q = rng(seed * 71 + 5), b = B.at(at), E = new THREE.Euler();
  for (let i = 0; i < n; i++) { const t = q() * PI * 2, u = q() * 2 - 1, s = Math.sqrt(1 - u * u), k = .72 + q() * .32; const x = Math.cos(t) * s * r * k, y = h * .52 + u * h * .48 * k, zz = Math.sin(t) * s * r * k; E.set((q() - .3) * 1.5, -t + H + (q() - .5), (q() - .5) * .8); b.geom(LG, green(colors[i % colors.length]), { c: [x, Math.max(.02, y), zz], rot: [E.x, E.y, E.z], scale: (.8 + q() * .9) * leaf }); }
}
/** 爬藤：沿一片格架撒葉子。rect [x0,y0,x1,y1]（局部 xy 面） */
export function vine(B, rect, n, seed = 3, colors = ['#33502e', '#425f38', '#294428']) { const q = rng(seed * 37 + 1); for (let i = 0; i < n; i++) { const x = rect[0] + q() * (rect[2] - rect[0]), y = rect[1] + Math.pow(q(), .8) * (rect[3] - rect[1]); B.geom(LG, green(colors[i % 3]), { c: [x, y, .015 + q() * .05], rot: [-.5 - q() * .9, (q() - .5) * 1.4, PI * .8 + (q() - .5) * 1.2], scale: .8 + q() * .7 }); } }
/** 平放的紙：畫布貼圖在上（與背面）。size [寬,長] */
export const sheet = (key, w, h, draw, back) => { const f = paint('hm:' + key, Math.round(512 * Math.min(1, w / h)) || 256, Math.round(512 * Math.min(1, h / w)) || 256, draw), k = back && paint('hm:' + key + ':b', Math.round(512 * Math.min(1, w / h)) || 256, Math.round(512 * Math.min(1, h / w)) || 256, back); return B => { B.box({ c: [0, 0, 0], size: [w, .0016, h], mat: ['plain', { color: '#d9ccab' }] }); B.plane({ c: [0, .0012, 0], size: [w, h], rot: UP, mat: f }); B.plane({ c: [0, -.0012, 0], size: [w, h], rot: [H, 0, 0], mat: k || ['plain', { color: '#d9ccab' }] }); }; };
/** 直立的框中圖（給牆上小圖） */
export const card = (key, w, h, draw, o) => paint('hm:' + key, Math.round(Math.min(768, 1600 * w)), Math.round(Math.min(768, 1600 * w) * h / w), draw, o);
/** 電燈開關（掛牆） */
export const sw = (z, id, at, rot, circuit, on, label = '電燈開關') => z.toggle({ id, at, rot, circuit, on, label, plate: ['plain', { color: '#d8cfb6', rough: .4 }] });
export const say = (t, s) => G.ui.caption(t, s);
export const sfx = (n, o) => G.audio?.sfx?.(n, o);
