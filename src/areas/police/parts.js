// 分局共用零件：油漆牆裙、鐵柵、紙張圖集、鋼櫃門、值班巡官在不在。
import { atlas, notice, P } from '../streets/parts.js';
import { G, THREE, PI, H, S, E, W, T, wood, plain, steel, obj, flag, say, sit, room, sheet, holes, labelMat, paint, hand, handWrap, rule, frame, stamp, MODELS, wallRot, tint, tool, leaf, decal, paperBase, zhouHere, after, onWall, FONT } from '../blue-moon/kit.js';
import { print } from '../../props/models.js';   // 置中版
import { ctx, bx, bc, cy, cc } from '../../props/interior/base.js';
export { atlas, notice, P, G, THREE, PI, H, S, E, W, T, wood, plain, steel, obj, flag, say, sit, room, sheet, holes, labelMat, paint, print, hand, handWrap, rule, frame, stamp, MODELS, wallRot, tint, tool, leaf, decal, paperBase, zhouHere, after, onWall, FONT, ctx, bx, bc, cy, cc };

export const F = .006, CH = 3.5;                                   // 室內地面、天花
export const GREEN = ['plaster', { color: '#33493d', tile: 2.2, rough: .48 }], CREAM = ['plaster', { color: '#928b70', tile: 3.4 }], WASH = ['plaster', { color: '#7d7d6e', tile: 3 }], SLATE = ['plaster', { color: '#38443f', tile: 2.4, rough: .5 }], DARK = wood('#33231a'), OAK = wood('#6a4527'), GREY = plain('#5d6b66', .5), IRON = ['metal', { color: '#33383a', rough: .5 }];
export const trust = () => !!flag('zhouTrust'), hasKeys = () => obj('police.keys') === 1;
/** 周維安看得到妳動他的東西 */
export const watched = () => zhouHere() && !trust();
export const sfx = (n, at, vol = 1, rate) => G.audio?.sfx?.(n, { at, vol, rate });

/** 牆裙：從 from 到 to（皆為牆面座標），n 為朝室內的法線；gaps 為 [起,迄]（距 from） */
export function dado(z, from, to, n, gaps = [], { h = .96, mat = GREEN, cap = DARK, rail } = {}) {
  const dx = to[0] - from[0], dz = to[1] - from[1], Ln = Math.hypot(dx, dz), ux = dx / Ln, uz = dz / Ln, yaw = Math.atan2(n[0], n[1]); let c = 0;
  const seg = (a, b) => { if (b - a < .02) return; const m = (a + b) / 2, B = z.at([from[0] + ux * m, F, from[1] + uz * m], yaw), w = b - a; B.box({ at: [0, 0, .007], size: [w, h, .014], mat }); B.box({ c: [0, h + .012, .01], size: [w, .026, .022], mat: cap }); B.box({ at: [0, 0, .012], size: [w, .13, .024], mat: plain('#1f2422', .5) }); if (rail) B.box({ c: [0, rail, .008], size: [w, .05, .02], mat: cap }); };
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) { seg(c, a); c = b; } seg(c, Ln);
}
/** 直條鐵柵（含上下橫檔與碰撞）。from/to:[x,z] */
export function bars(B, w, h, { gap = .115, r = .012, y0 = .05, solid = true, mid = true } = {}) {
  const n = Math.max(2, Math.round(w / gap)); for (let i = 0; i <= n; i++) B.cyl({ at: [-w / 2 + w * i / n, y0, 0], r, h: h - y0, seg: 7, mat: IRON });
  for (const y of [y0, h, ...(mid ? [h * .5] : [])]) B.box({ c: [0, y, 0], size: [w + .02, .05, .022], mat: IRON });
  if (solid) B.solid({ c: [0, h / 2, 0], size: [w, h, .04], surface: 'metal', meta: { see: true } });
}
/** 鋼製對開門的一片：side −1 左、1 右；局部原點在樞紐 */
export const leafBuild = (w, h, side, m, { vent = true, label, knob = true } = {}) => n => {
  const cx = -side * w / 2; n.box({ c: [cx, h / 2, 0], size: [w - .006, h - .006, .018], mat: m, solid: true, bevel: .004 }); n.box({ c: [cx, h / 2, .0105], size: [w - .07, h - .08, .006], mat: m, bevel: .003 });
  if (vent) for (const y of [h * .86, h * .12]) for (let i = 0; i < 4; i++) n.box({ c: [cx, y + i * .02, .0145], size: [w * .5, .006, .006], mat: plain('#23282a', .6) });
  if (knob) { n.box({ c: [-side * (w - .05), h * .5, .02], size: [.03, .1, .012], mat: ['metal', { color: '#b4b8b8', rough: .3 }], bevel: .004 }); n.cyl({ c: [-side * (w - .05), h * .5, .036], r: .009, h: .03, axis: 'z', seg: 8, mat: ['metal', { color: '#b4b8b8', rough: .3 }] }); }
  if (label) n.plane({ c: [cx, h * .74, .0142], size: [Math.min(.2, w * .55), .06], mat: labelMat(label, { w: 220, h: 66, bg: '#ddd2ae', fg: '#241a12' }) });
};

/** 門牌與小告示：全分局共用一張圖集 */
const SIGNS = { staff: ['茶水更衣室', 1], cells: ['拘留室', 1], archive: ['檔案室', 1], tools: ['機具借用　請先登記'], dress: ['衣冠不整　民眾不敢開口'], tel: ['電信局送存　總機紀錄'], y40: ['四十年－四十九年'], y50: ['五十年－五十六年'], lost: ['遺失／拾得'] }; let signs;
export function sign(z, k, at, yaw, w, h = w * .24) { signs ||= atlas('pol:signs', 512, Object.fromEntries(Object.entries(SIGNS).map(([id, [t, dark]]) => [id, { w: 250, h: 60, draw: (x, W2, H2) => { x.fillStyle = dark ? '#1d2b26' : '#d8cda8'; x.fillRect(0, 0, W2, H2); if (!dark) frame(x, 4, 4, W2 - 8, H2 - 8, '#5a4a36', 1.5); print(x, t, W2 / 2, H2 / 2 + 1, Math.min(36, W2 * .86 / [...t].length), { c: dark ? '#d9c48c' : '#2a1d12', w: 700 }); } }]))); const B = z.at(at, yaw); B.box({ c: [0, 0, .007], size: [w + .02, h + .02, .014], mat: DARK }); signs(B, k, { c: [0, 0, .0148], size: [w, h] }); }
