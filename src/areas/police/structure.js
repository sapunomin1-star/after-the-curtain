// 分局室內的殼：地面、天花、牆、隔間、柱樑、窗框、門與各室的燈。
import { I } from '../../props/interior.js';
import { G, H, S, E, W, F, CH, CREAM, GREEN, DARK, OAK, IRON, wood, plain, holes, dado, trust, hasKeys, watched, labelMat, plate, say, zhouHere } from './parts.js';
import { WINDOWS, DOORS } from './windows.js';

const D2 = [[13.55, 'police.staff', '茶水更衣室'], [19.2, 'police.cells', '拘留室'], [24.9, 'police.archive', '檔案室']];
export function structure(z) {
  const all = [...WINDOWS, ...DOORS], WHITE = ['plasterworn', { color: '#9c9a88', tile: 3 }], DUSTY = ['plaster', { color: '#7e765f', tile: 4 }], CEIL = ['plaster', { color: '#7f7a66', tile: 5 }];
  /* 地面 */
  z.floor({ rect: [18, 7, 30, 14.95], y: F, mat: ['tile', { color: '#7f7b6c', tile: 2.4 }], t: .1, surface: 'tile' }); z.floor({ rect: [14, 7, 18, 14.95], y: F, mat: ['planks', { color: '#4c3a2a' }], t: .1, surface: 'wood' });
  z.floor({ rect: [14, 14.95, 23.1, 21], y: F, mat: ['concrete', { color: '#6b6a60', tile: 3 }], t: .1, surface: 'concrete' }); z.floor({ rect: [23.1, 14.95, 30, 21], y: F, mat: ['planks', { color: '#3e2f22' }], t: .1, surface: 'wood' });
  z.ceiling({ rect: [14, 7, 30, 21], y: CH, mat: CEIL });
  /* 外牆內面 */
  z.wall({ from: [14, 7.075], to: [30, 7.075], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { s: CREAM }, openings: holes(all, 'n', 14) });
  z.wall({ from: [14.075, 7.15], to: [14.075, 14.95], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { e: CREAM }, openings: holes(all, 'w', 7.15, o => o.at < 14) }); z.wall({ from: [14.075, 14.95], to: [14.075, 20.85], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { e: WHITE }, openings: holes(all, 'w', 14.95, o => o.at > 14) });
  z.wall({ from: [29.925, 7.15], to: [29.925, 14.95], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { w: CREAM }, openings: holes(all, 'e', 7.15, o => o.at < 14) }); z.wall({ from: [29.925, 14.95], to: [29.925, 20.85], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { w: DUSTY }, openings: holes(all, 'e', 14.95, o => o.at > 14) });
  z.wall({ from: [14, 20.925], to: [23.1, 20.925], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { n: WHITE } }); z.wall({ from: [23.1, 20.925], to: [30, 20.925], y: 0, h: CH + .05, t: .15, mat: 'plaster', faces: { n: DUSTY } });
  /* 隔間 */
  const iw = (from, to, faces, openings = []) => z.wall({ from, to, y: 0, h: CH + .05, t: .14, mat: 'plaster', faces, openings });
  iw([17.95, 7.15], [17.95, 14.88], { e: CREAM, w: CREAM }, [{ at: 13.55 - 7.15, w: .85, h: 2.1, y: 0 }]);
  iw([14.15, 14.95], [23.1, 14.95], { n: CREAM, s: WHITE }, [{ at: 19.2 - 14.15, w: .95, h: 2.1, y: 0 }]); iw([23.1, 14.95], [29.85, 14.95], { n: CREAM, s: DUSTY }, [{ at: 24.9 - 23.1, w: .95, h: 2.1, y: 0 }]);
  iw([23.1, 15.02], [23.1, 20.85], { w: WHITE, e: DUSTY });
  /* 牆裙 */
  dado(z, [18.02, 7.15], [29.85, 7.15], [0, 1], [[2.93, 5.03]]); dado(z, [18.02, 7.15], [18.02, 14.88], [1, 0], [[5.9, 6.9]]); dado(z, [18.02, 14.88], [29.85, 14.88], [0, -1], [[.63, 1.73], [6.33, 7.43]]); dado(z, [29.85, 7.15], [29.85, 14.88], [-1, 0]);
  dado(z, [14.15, 7.15], [17.88, 7.15], [0, 1]); dado(z, [14.15, 7.15], [14.15, 14.88], [1, 0]); dado(z, [17.88, 7.15], [17.88, 14.88], [-1, 0], [[5.9, 6.9]]); dado(z, [14.15, 14.88], [17.88, 14.88], [0, -1]);
  const PIT = plain('#454d49', .7); dado(z, [14.15, 15.02], [23.03, 15.02], [0, 1], [[4.5, 5.6]], { h: 1.3, mat: ['painted', { color: '#4e5c58', tile: 2.6 }], cap: PIT }); dado(z, [14.15, 20.85], [23.03, 20.85], [0, -1], [], { h: 1.3, mat: ['painted', { color: '#4e5c58', tile: 2.6 }], cap: PIT }); dado(z, [14.15, 15.02], [14.15, 20.85], [1, 0], [], { h: 1.3, mat: ['painted', { color: '#4e5c58', tile: 2.6 }], cap: PIT }); dado(z, [23.03, 15.02], [23.03, 20.85], [-1, 0], [], { h: 1.3, mat: ['painted', { color: '#4e5c58', tile: 2.6 }], cap: PIT });
  /* 柱與樑：大廳／機具間 */
  const beam = ['plasterworn', { color: '#a19b80', tile: 3 }]; for (const q of [9.35, 12.1]) { z.box({ at: [26.05, 0, q], size: [.28, CH, .28], mat: beam, solid: true, surface: 'plaster' }); z.box({ at: [26.05, F, q], size: [.31, .96, .31], mat: GREEN }); z.box({ at: [26.05, .96, q], size: [.33, .03, .33], mat: DARK }); z.box({ at: [26.05, CH - .42, q], size: [.4, .08, .4], mat: beam }); }
  z.box({ c: [26.05, CH - .16, 11.015], size: [.3, .34, 7.73], mat: beam }); z.box({ c: [22, CH - .11, 9.9], size: [7.9, .22, .24], mat: beam });
  // 半高隔屏：木板與玻璃，隔開候客處與電報機
  { const b = z.at([26.05, F, 8.18], H); b.box({ at: [0, 0, 0], size: [2.06, 1.0, .06], mat: GREEN, solid: true }); b.box({ c: [0, 1.02, 0], size: [2.06, .05, .12], mat: DARK }); b.plane({ c: [0, 1.5, 0], size: [2.02, .9], mat: ['frosted', { color: '#b9c4b2', opacity: .55 }] }); b.box({ c: [0, 1.97, 0], size: [2.06, .05, .07], mat: DARK }); for (const x of [-1.0, -.33, .33, 1.0]) b.box({ c: [x, 1.5, 0], size: [.04, .92, .05], mat: DARK }); b.solid({ c: [0, 1.5, 0], size: [2.06, 1, .05], surface: 'glass', meta: { see: true } }); }
  /* 窗內框 */
  for (const o of WINDOWS) { const n = { n: [0, 1], w: [1, 0], e: [-1, 0] }[o.side], p = o.side === 'n' ? [o.at, 0, 7.15] : o.side === 'w' ? [14.15, 0, o.at] : [29.85, 0, o.at], b = z.at(p, Math.atan2(n[0], n[1])); if (o.bars) continue; const m = o.id === 'e2' ? wood('#4a5a4c') : DARK;
    b.box({ c: [0, o.y - .02, .04], size: [o.w + .22, .04, .2], mat: m, bevel: .006 }); for (const s of [-1, 1]) b.box({ c: [s * (o.w / 2 + .045), o.y + o.h / 2, .012], size: [.09, o.h + .06, .03], mat: m }); b.box({ c: [0, o.y + o.h + .055, .016], size: [o.w + .24, .11, .04], mat: m }); }
  /* 牆上電線管 */
  for (const [a, b] of [[[18.05, 3.2, 7.4], [18.05, 3.2, 14.7]], [[18.2, 3.3, 14.85], [29.7, 3.3, 14.85]]]) z.tube({ points: [a, b], r: .012, seg: 6, steps: 1, mat: IRON });
  /* 門 */
  const lab = (at, yaw, t) => plate(z, at, yaw, t, .1 + [...t].length * .075, .12, { bg: '#1d2b26', fg: '#d9c48c', border: false });
  z.door({ id: 'police.staff', at: [17.95, F, 13.55], rot: H, w: .85, h: 2.1, style: 'panel', color: '#4b3222', label: '茶水更衣室的門', depth: .18, trim: DARK }); lab([18.03, 2.3, 13.55], E, '茶水更衣室');
  z.door({ id: 'police.cells', at: [19.2, F, 14.95], rot: 0, w: .95, h: 2.1, style: 'metal', mat: ['painted', { color: '#3f4f49' }], handle: 'lever', metal: 'metal', label: '拘留室的門', depth: .2, trim: ['painted', { color: '#2d3835' }] }); lab([19.2, 2.3, 14.87], S, '拘留室');
  z.door({ id: 'police.archive', at: [24.9, F, 14.95], rot: 0, w: .95, h: 2.1, style: 'glass', color: '#4b3222', glass: ['frosted', { color: '#a9ae9a', opacity: .9 }], label: '檔案室的門', depth: .18, trim: DARK, lock: { when: () => !trust() && !hasKeys(), msg: () => zhouHere() ? '鎖著。身後的筆停了一下。' : '鎖著。鑰匙孔擦得很亮。' } }); lab([24.9, 2.3, 14.87], S, '檔案室');
}

/** 一間房的燈：吊燈＋門邊開關 */
export const roomLamp = (z, id, at, sw, rot, o = {}) => { const l = I.pendant(z, { at, on: o.on ?? true, circuit: 'police', style: 'enamel', intensity: 9, distance: 7.5, drop: .8, ...o }); z.toggle({ id, at: sw, rot, on: o.on ?? true, lights: [l], plate: plain('#d8cfb4', .5), label: o.label || '電燈開關' }); return l; };
