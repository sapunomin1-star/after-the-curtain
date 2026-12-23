// 海燕旅社外觀：外牆外側、女兒牆、屋頂板、東巷的條紋鐵皮雨棚、後巷消防梯、二樓後平台、樓梯間小屋、招牌。
import { G } from '../../core/g.js';
import { Zone } from '../../world/kit.js';
import { ZONES, PHOTO } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { WINDOWS, OUT, PAINT, F2, RF, PI, SHAFT, wall, holes, door, nightPane } from './common.js';

const O = PAINT.out, T = PAINT.outTile, IR = PAINT.iron, CAP = ['concrete', { color: '#8d8a7e' }];
/** 雨棚：西緣收在 x=17.2（鐵皮邊），斜率與配置圖相同 */
export const AWN = { x0: 17.2, x1: 20.85, z0: PHOTO.awning.z[0], z1: PHOTO.awning.z[1], y: x => PHOTO.awning.y[0] + (PHOTO.awning.y[1] - PHOTO.awning.y[0]) * (x - PHOTO.awning.x[0]) / (PHOTO.awning.x[1] - PHOTO.awning.x[0]) };
export const LOW = 3.55;                      // 二樓後平台的地面
export const HUT = { x0: 32.95, x1: 35, z0: -24.4, z1: -18.7 };

function awning(z) {
  const { x0, x1, z0, z1, y } = AWN, w = x1 - x0, a = Math.atan2(y(x1) - y(x0), w), L = w / Math.cos(a), n = 40, dz = (z1 - z0) / n, xc = (x0 + x1) / 2, t = .022, cols = ['#8f2f26', '#cfc3a1'];
  // 一片一片的浪板，紅白相間；鐵皮是硬的，踩得住人
  for (let i = 0; i < n; i++) { const B = z.at([xc, y(xc), z0 + (i + .5) * dz], PI / 2); B.box({ c: [0, -t / 2 + (i % 2) * .004, 0], size: [dz + .012, t, L], rot: [-a, 0, 0], mat: ['corrugated', { color: cols[i % 2], metal: .12, rough: .5 }] }); }
  z.at([xc, y(xc), (z0 + z1) / 2], PI / 2).solid({ c: [0, -.03, 0], size: [z1 - z0, .06, L], rot: [-a, 0, 0], surface: 'metal' });
  // 前緣：角鐵與往下垂的扇形飾邊，都不高過鐵皮
  z.box({ c: [x0 + .02, y(x0) - .055, (z0 + z1) / 2], size: [.04, .06, z1 - z0], mat: IR });
  for (let i = 0; i < n; i++) z.extrude({ shape: [[-dz / 2, 0], [dz / 2, 0], [dz / 2, -.1], [dz * .28, -.17], [0, -.195], [-dz * .28, -.17], [-dz / 2, -.1]].reverse(), depth: .006, at: [x0 - .004, y(x0) - .02, z0 + (i + .5) * dz], rot: -PI / 2, mat: ['plain', { color: cols[i % 2], rough: .55, side: 2 }] });
  // 從牆上伸出的托架：斜撐在兩公尺以上，不佔巷道
  for (let k = 0; k <= 6; k++) { const q = z1 - .15 - k * 3.12; if (q < -27) break; const s = [x0 + .05, y(x0) - .06, q], e = [x1, y(x1) - .06, q], mid = [18.7, y(18.7) - .08, q], low = [x1 - .02, 2.28, q];
    for (const [p, r, th] of [[s, e, .05], [mid, low, .045], [[19.9, y(19.9) - .08, q], [x1 - .02, 2.72, q], .03]]) { const dx = r[0] - p[0], dy = r[1] - p[1]; z.box({ c: [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, q], size: [Math.hypot(dx, dy), th, th], rot: [0, 0, Math.atan2(dy, dx)], mat: IR }); }
    z.box({ c: [x1 - .012, 2.86, q], size: [.024, 1.28, .12], mat: IR }); }
  for (const x of [18.4, 19.7]) z.box({ c: [x, y(x) - .05, (z0 + z1) / 2], size: [.04, .05, z1 - z0], mat: IR });
  // 後巷口那一段沒有牆：一根柱子立在北側牆邊
  z.box({ c: [x1 - .03, y(x1) - .09, -28.5], size: [.07, .1, 3], mat: IR }); z.cyl({ at: [x1 - .03, 0, z0 + .12], r: .045, h: y(x1) - .1, seg: 12, mat: IR, solid: true }); z.box({ at: [x1 - .03, 0, z0 + .12], size: [.2, .05, .2], mat: CAP });
  // 牆邊的壓條，積著落葉
  z.box({ c: [x1 - .06, y(x1) + .012, (z0 + z1) / 2 + 1.5], size: [.14, .03, z1 - z0 - 3], rot: [0, 0, a], mat: ['metal', { color: '#5e6563' }] });
  z.roof(x0, z0, x1, z1, 2.9);
}

function fireStairs(z) {
  const m = ['metal', { color: '#3a4340' }], y = F2;
  z.box({ c: [29.55, y - .03, -27.75], size: [2.1, .06, 1.2], mat: m, solid: true, surface: 'metal' });                                   // 平台 x 28.5–30.6
  for (let i = 0; i < 10; i++) z.box({ c: [28.6 + i * .21, y + .004, -27.75], size: [.02, .012, 1.16], mat: IR });
  for (const x of [28.7, 30.4]) { z.box({ c: [x, y - .09, -27.75], size: [.06, .08, 1.2], mat: IR }); z.box({ c: [x, y - .5, -27.72], size: [.04, .04, 1.36], rot: [-.72, 0, 0], mat: IR }); }
  z.railing({ from: [28.53, -28.32], to: [30.6, -28.32], y, h: .95, mat: IR, gap: .2 }); z.railing({ from: [28.53, -28.32], to: [28.53, -27.18], y, h: .95, mat: IR, gap: .2 });
  // 坡度 36 度：再陡一點，蹲著就上不去
  z.stairs({ from: [35.55, 0, -27.75], to: [30.6, y, -27.75], width: 1.1, mat: m, side: IR, solidUnder: false, railMat: IR, rail: 'both', surface: 'metal' });
  z.box({ at: [35.75, 0, -27.75], size: [.5, .02, 1.2], mat: CAP });
}

export function build() {
  const z = new Zone(ZONES['hotel.shell']);
  const S = (wl, ax, at, a, b, y0, y1, open = [], low) => wall(z, { ax, at, a, b, bands: low ? [[y0, 1, T], [1, y1, O]] : [[y0, y1, O]], open: [...holes(wl).filter(o => o.y0 < y1 && o.y1 > y0), ...open], surface: 'concrete' });
  // 一樓
  S('s', 'x', -6.925, 20.85, 35.15, 0, 3.5, [{ c: 28, w: 1.76, y0: 0, y1: 2.38 }], true);
  S('w', 'z', 20.925, -27.15, -6.85, 0, 3.5, [], true); S('e', 'z', 35.075, -27.15, -6.85, 0, 3.5, [], true);
  S('n', 'x', -27.075, 20.85, 35.15, 0, 3.5, [door(23, 0, 1)], true);
  // 二樓
  S('s', 'x', -6.925, 20.85, 35.15, 3.5, RF); S('w', 'z', 20.925, -22.65, -6.85, 3.5, RF); S('e', 'z', 35.075, -27.15, -6.85, 3.5, RF);
  S('n', 'x', -27.075, 26.85, 35.15, 3.5, RF, [door(30, F2)]); S('c', 'z', 26.925, -27.15, -22.35, 3.5, RF); wall(z, { ax: 'x', at: -22.575, a: 20.85, b: 26.99, bands: [[3.5, RF, O]], surface: 'concrete' });
  // 屋頂板與女兒牆（西南角的牆最矮，站著就能把手肘靠上去）
  const slab = { y: RF, t: .35, mat: 'concrete', under: 'concrete', surface: 'wet' }; z.floor({ rect: [20.85, -22.65, 27, -6.85], ...slab }); z.floor({ rect: [27, -27.15, 35.15, -6.85], ...slab, holes: [SHAFT] });
  const par = (ax, at, a, b, y = RF, h = .66) => { z.wall({ from: ax === 'x' ? [a, at] : [at, a], to: ax === 'x' ? [b, at] : [at, b], y, h, t: .29, mat: O }); z.box({ c: ax === 'x' ? [(a + b) / 2, y + h + .01, at] : [at, y + h + .01, (a + b) / 2], size: ax === 'x' ? [b - a + .04, .04, .33] : [.33, .04, b - a + .04], mat: CAP }); };
  par('z', 21, -22.65, -7.15); par('x', -7, 20.85, 35.15, RF, .9); par('z', 35, HUT.z1, -7.15); par('z', 35, -27.15, HUT.z0); par('x', -27, 26.85, 34.85); par('z', 27, -26.85, -22.5); par('x', -22.5, 21.15, 26.85);
  for (const y of [3.42, 6.98]) { z.box({ c: [28, y, -6.83], size: [14.4, .1, .05], mat: CAP }); z.box({ c: [35.17, y, -17], size: [.05, .1, 20.4], mat: CAP }); } z.box({ c: [20.83, 6.98, -14.75], size: [.05, .1, 15.8], mat: CAP });
  z.roof(21, -27, 35, -7, 6.9);
  // 二樓後平台：洗衣間的屋頂，四面矮牆，西側有一段塌了
  z.floor({ rect: [20.85, -27.15, 27, -22.5], y: LOW, t: .2, mat: 'concrete', under: 'concrete', surface: 'wet' });
  par('x', -27, 20.85, 27, LOW, .55); par('z', 21, -26.85, -24.35, LOW, .55); par('z', 21, -23.25, -22.65, LOW, .55); z.roof(21, -27, 27, -22.5, 3.3);
  for (const [x, y, q, r] of [[21, .05, -24.3, .3], [21.1, .04, -23.35, 1.1], [21.35, .035, -23.5, .4]]) z.box({ c: [x, LOW + y, q], size: [.2, .1, .13], rot: [0, r, .1], mat: 'brick' });
  awning(z); fireStairs(z);
  // 樓梯間小屋
  { const { x0, x1, z0, z1 } = HUT, h0 = 9.55, h1 = 8.55, m = ['plasterworn', { color: '#9a9684' }], a = Math.atan2(h0 - h1, z1 - z0), len = Math.hypot(h0 - h1, z1 - z0) + .5;
    z.wall({ from: [x0, z0], to: [x0, z1], y: RF, h: h1 - RF, t: .14, mat: m, openings: [{ at: 1, w: 1.04, h: 2.17, y: 0 }] }); z.wall({ from: [x1 - .02, z0], to: [x1 - .02, z1], y: RF, h: h1 - RF, t: .3, mat: m });
    for (const x of [x0, x1 - .02]) z.extrude({ shape: [[0, 0], [z1 - z0, 0], [0, h0 - h1]], depth: x === x0 ? .14 : .3, at: [x + (x === x0 ? .07 : .15), h1, z0], rot: -PI / 2, mat: m });
    z.wall({ from: [x0 - .07, z0], to: [x1 + .13, z0], y: RF, h: h0 - RF - .02, t: .14, mat: m }); z.wall({ from: [x0 - .07, z1], to: [x1 + .13, z1], y: RF, h: h1 - RF, t: .14, mat: m });
    z.box({ c: [(x0 + x1) / 2, (h0 + h1) / 2 + .05, (z0 + z1) / 2], size: [x1 - x0 + .5, .05, len], rot: [a, 0, 0], mat: ['corrugated', { color: '#6d6257' }], solid: true }); z.roof(x0, z0, x1, z1, 8.5);
  }
  // 街面：招牌、門口小雨棚、壁燈
  X.neon(z, { at: [26.2, 5.15, -6.24], text: '海燕旅社', size: .52, blade: true, color: '#ff6a4a', border: '#5fd0c4', flicker: .35, intensity: 7, distance: 9, circuit: 'hotel.sign' });
  X.awning(z, { at: [28, 3.18, -6.85], w: 2.7, d: 1.15, drop: .5, colors: ['#8f2f26', '#cfc3a1'] });
  X.signboard(z, { at: [31.9, 3.02, -6.84], w: 2.5, h: .42, text: '旅客安寧　冷熱水', bg: '#27433d' }); X.signboard(z, { at: [23.7, 2.98, -6.84], w: 2.1, h: .36, text: '有房', sub: '電話 3517', bg: '#3b2a1c' });
  X.lamp(z, { at: [29.45, 2.35, -6.85], style: 'wall', intensity: 9, distance: 7, circuit: 'hotel.1f' });
  for (const [x, h] of [[21.35, 7.1], [34.7, 7.1]]) X.drainpipe(z, { at: [x, 0, -6.85], h });
  X.drainpipe(z, { at: [20.85, 0, -7.4], rot: -PI / 2, h: 2.6, elbow: true }); X.drainpipe(z, { at: [27.6, 0, -27.15], rot: PI, h: 7.1 });
  z.box({ at: [28, 0, -6.6], size: [2, .035, .5], mat: CAP }); z.floor({ rect: [27.1, -7.16, 28.9, -6.6], y: .02, t: .2, mat: 'tile' });
  // 後巷：門燈、太平門燈
  X.lamp(z, { at: [23.9, 2.5, -27.15], rot: PI, style: 'wall', color: '#ffd59a', intensity: 8, distance: 7, halo: true });
  { const g = z.glowMat('#4fe08a', 1.7); z.box({ c: [30, 5.98, -27.2], size: [.42, .16, .09], mat: ['metal', { color: '#2a2f2c' }] }); z.plane({ c: [30, 5.98, -27.248], size: [.38, .12], rot: PI, mat: g }); z.light({ at: [30, 5.85, -27.75], color: '#6fe6a0', intensity: 4.5, distance: 6, mats: [g] }); }
  X.trashCan(z, { at: [25.4, 0, -27.5], rot: PI }); for (const x of [24.6, 26.2]) X.crate(z, { at: [x, 0, -27.55], rot: x, size: [.5, .4, .42], variant: x > 25 ? 'fruit' : 'plain' });
  // 旅社東側與停車場之間的窄水溝
  z.floor({ rect: [35.15, -27, 36, -7], y: 0, t: .3, mat: ['concrete', { color: '#6d6d67' }], surface: 'wet' }); z.box({ c: [35.45, .01, -17], size: [.24, .03, 19.6], mat: ['metal', { color: '#33393a' }] });
  // 外牆的水漬與裂縫：窗台下的深色條
  for (const v of WINDOWS) if (v.wall !== 'c') { const B = z.at(v.c, OUT[v.wall]); B.box({ c: [0, -v.h / 2 - .05, .19], size: [v.w + .24, .07, .12], mat: CAP }); B.box({ c: [0, v.h / 2 + .06, .17], size: [v.w + .2, .09, .06], mat: CAP }); }
  z.finish();
  /* 夜窗：室內區域沒有顯示時才出現，避免從遠處看見空洞 */
  const groups = {}; WINDOWS.forEach((v, i) => { const n = groups[v.zone] ||= z.node([0, 0, 0], 0, { body: 'none' }), B = n.at(v.c, OUT[v.wall]); B.plane({ c: [0, 0, .1], size: [v.w, v.h], mat: nightPane(v, i + 3) }); });
  const sync = () => { for (const [id, n] of Object.entries(groups)) n.obj.visible = !G.world.visible.has(id); }; for (const n of Object.values(groups)) n.done({ cast: false }); G.bus.on('zone', sync); sync();
}
