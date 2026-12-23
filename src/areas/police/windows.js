// 分局的外牆開口（內牆與外牆共用同一份）。界線：x 14..30、z 7..21
export const L = { n: 7, s: 21, w: 14, e: 30 };
const n = (id, at) => ({ id, zone: 'police', side: 'n', at, w: 1.2, h: 1.55, y: 1.0, panes: [2, 3] });
export const WINDOWS = [
  n('n1', 15.9), n('n2', 18.9), n('n3', 25.1), n('n4', 28.1),
  { id: 'w1', zone: 'police', side: 'w', at: 10.3, w: 1.1, h: 1.45, y: 1.05, panes: [2, 3] },
  { id: 'w2', zone: 'police', side: 'w', at: 19.2, w: .8, h: .45, y: 2.35, panes: [1, 1], bars: true, dark: true },   // 拘留室高窗
  { id: 'e1', zone: 'police', side: 'e', at: 8.5, w: 1.0, h: 1.4, y: 1.1, panes: [2, 3] },
  { id: 'e2', zone: 'police', side: 'e', at: 19.4, w: .9, h: 1.4, y: 1.0, panes: [1, 2], sash: true, dark: true },     // 檔案室：關不緊的那扇
];
/** 外牆上的門洞 */
export const DOORS = [{ id: 'policeFront', side: 'n', at: 22, w: 1.8, h: 2.4, y: 0 }, { id: 'policeBack', side: 'e', at: 18, w: .95, h: 2.1, y: 0 }];
/** 二樓（不開放，只有外觀） */
export const UPPER = [...[15.9, 18.9, 22, 25.1, 28.1].map((at, i) => ({ id: 'u' + i, side: 'n', at, w: 1.1, h: 1.5, y: 4.75, panes: [2, 3], lit: i === 3 })), ...[9.2, 12.6, 16, 19.4].map((at, i) => ({ id: 'ue' + i, side: 'e', at, w: 1.0, h: 1.4, y: 4.8, panes: [2, 3] })), ...[9.2, 12.8, 16.4].map((at, i) => ({ id: 'uw' + i, side: 'w', at, w: 1.0, h: 1.4, y: 4.8, panes: [2, 3], lit: i === 1 }))];
