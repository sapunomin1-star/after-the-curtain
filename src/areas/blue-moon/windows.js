// 藍月大樓的外牆開口（內牆與外牆共用同一份）。界線：x −12..6、z 7..19
export const L = { n: 7, s: 19, w: -12, e: 6 };
export const F2 = 3.8;   // 二樓樓面
export const WINDOWS = [
  // 藍月（一樓）
  { id: 'c1', zone: 'cafe', side: 'n', at: -7.0, w: 2.5, h: 1.5, y: .85, panes: [3, 2] },
  { id: 'c2', zone: 'cafe', side: 'n', at: -3.1, w: 2.2, h: 1.5, y: .85, panes: [3, 2] },
  { id: 'c3', zone: 'cafe', side: 'n', at: 3.5, w: 2.6, h: 1.5, y: .85, panes: [3, 2] },
  { id: 'c4', zone: 'cafe', side: 'e', at: 8.5, w: 1.5, h: 1.3, y: 1.0, panes: [2, 2] },
  { id: 'c5', zone: 'cafe', side: 'e', at: 17.7, w: .8, h: .6, y: 1.95, panes: [2, 1], dark: true },       // 廚房氣窗
  // 事務所（二樓）
  { id: 'a0', zone: 'agency', side: 'n', at: -11, w: .8, h: 1.25, y: F2 + .45, panes: [2, 3], dark: true },      // 樓梯間
  { id: 'a1', zone: 'agency', side: 'n', at: -8.4, w: .8, h: 1.0, y: F2 + 1.15, panes: [2, 2], dark: true }, // 檔案間
  { id: 'a2', zone: 'agency', side: 'n', at: -5.0, w: 1.5, h: 1.55, y: F2 + .75, panes: [2, 2] },
  { id: 'a3', zone: 'agency', side: 'n', at: -2.2, w: 1.5, h: 1.55, y: F2 + .75, panes: [2, 2] },
  { id: 'a4', zone: 'agency', side: 'n', at: .6, w: 1.5, h: 1.55, y: F2 + .75, panes: [2, 2] },
  { id: 'a5', zone: 'agency', side: 'n', at: 4.2, w: .9, h: 1.0, y: F2 + 1.15, panes: [2, 2], dark: true }, // 化驗間（遮光布）
  { id: 'a6', zone: 'agency', side: 'e', at: 16.6, w: 1.4, h: 1.4, y: F2 + .85, panes: [2, 2] },            // 起居間
  { id: 'a7', zone: 'agency', side: 'e', at: 12.8, w: .5, h: .5, y: F2 + 1.6, panes: [1, 1], dark: true },  // 盥洗室
];
/** 外牆上的門洞 */
export const DOORS = [{ id: 'cafeFront', side: 'n', at: 0, w: 1.6, h: 2.3, y: 0 }, { id: 'agencyFront', side: 'n', at: -11, w: .95, h: 2.2, y: 0 }];
