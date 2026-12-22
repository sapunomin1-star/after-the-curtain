// 測試間（?dev&areas=_lab）：示範並驗證世界工具組的每一種物件。不會出現在正式遊戲。
import { G } from '../core/g.js';
import { Zone } from '../world/kit.js';
export function build() {
  const z = new Zone({ id: 'lab', name: '測試間', level: 0, bounds: [-6, -4, -10, 6, 8, 6], surface: 'wood', ambient: ['#8a7a64', '#2a1d14', .6], fog: ['#0a0d0f', .008], sees: [] });
  z.floor({ rect: [-6, -10, 6, 6], y: 0, mat: 'parquet', holes: [[3.4, 2.4, 4.6, 3.6]] }); z.ceiling({ rect: [-6, -10, 6, 6], y: 3.2, holes: [[-6, -9.8, -4.4, -3.6]] });
  z.wall({ from: [-6, -10], to: [6, -10], h: 7, mat: 'wallpaper', skirt: 'wood' }); z.wall({ from: [-6, 6], to: [6, 6], h: 3.2, mat: 'brick', openings: [{ at: 6, w: 1.4, h: 1.5, y: .9 }] }); z.window({ c: [0, 1.65, 6], w: 1.4, h: 1.5 });
  z.wall({ from: [-6, -10], to: [-6, 6], h: 7, mat: 'wallpaper' }); z.wall({ from: [6, -10], to: [6, 6], h: 7, mat: 'wallpaper' });
  z.wall({ from: [-6, -2], to: [6, -2], h: 3.2, t: .16, mat: 'plaster', openings: [{ at: 6, w: .95, h: 2.1, y: 0 }, { at: 9.4, w: 1.6, h: 2.2, y: 0 }], skirt: 'wood' });
  z.door({ id: 'lab.door', at: [0, 0, -2], label: '木門' }); z.door({ id: 'lab.door2', at: [3.4, 0, -2], w: 1.6, h: 2.2, double: true, style: 'glass', label: '玻璃門' });
  z.stairs({ from: [-5.2, 0, -3.8], to: [-5.2, 3.2, -8.4], width: 1.3, runner: 'carpet' }); z.floor({ rect: [-6, -10, 6, -2], y: 3.3, t: .1, mat: 'planks', holes: [[-6, -8.3, -4.4, -3.6]] }); z.railing({ from: [-4.4, -8.3], to: [-4.4, -3.6], y: 3.3 });
  const lamp = z.glowMat('#ffd9a0', 3); z.sphere({ c: [0, 2.7, -5], r: .14, mat: lamp }); const L1 = z.light({ at: [0, 2.6, -5], intensity: 22, mats: [lamp] }); z.light({ at: [1, 2.6, 2], intensity: 22 });
  z.toggle({ id: 'lab.sw', at: [.8, 1.25, -2.09], rot: Math.PI, lights: [L1] });
  // 桌、抽屜、抽屜內物品
  z.box({ at: [-2.6, .74, 1], size: [1.4, .05, .7], mat: ['wood', { color: '#5b3822' }], solid: true, bevel: .01 }); z.box({ at: [-2.6, 0, 1], size: [1.3, .5, .6], mat: 'wood', solid: true }); const D = z.drawer({ id: 'lab.dr', at: [-2.6, .62, 1.33], size: [1.1, .18, .5] });
  const paper = B => { B.box({ c: [0, 0, 0], size: [.2, .003, .14], mat: 'paper' }); };
  z.item({ id: 'lab.note', name: '紙條', desc: '翻過來看看。', at: [0, -.07, -.2], parent: D.node, inside: 'lab.dr', build: paper, evidence: 'letter', inspect: { traces: [{ id: 'lab.uv', kind: 'uv', at: [0, -.002, 0], rot: [Math.PI / 2, 0, 0], size: [.18, .12], draw: (c, w, h) => { c.fillStyle = '#fff'; c.font = '90px serif'; c.fillText('北塔', 120, 200); } }] } });
  z.item({ id: 'lab.cup', name: '酒杯', desc: '杯緣有口紅。', at: [-2.2, .84, 1], take: false, build: B => B.lathe({ points: [[.03, -.05], [.032, -.045], [.006, -.04], [.006, 0], [.034, .02], [.036, .06]], mat: ['glass', { opacity: .4 }] }) });
  z.physical({ id: 'lab.crate', at: [2, .26, 1], label: '木箱', build: B => B.box({ c: [0, 0, 0], size: [.5, .5, .5], mat: 'planks', solid: true }) }); z.physical({ id: 'lab.crate2', at: [2, .78, 1], label: '木箱', build: B => B.box({ c: [0, 0, 0], size: [.5, .5, .5], mat: 'planks', solid: true }) });
  z.box({ at: [2.4, .55, -4], size: [2, .1, 1.8], mat: 'fabric', solid: true }); for (const s of [-1, 1]) z.box({ at: [2.4 + s * .95, 0, -4], size: [.08, .6, 1.8], mat: 'wood', solid: true });
  z.slide({ id: 'lab.rug', at: [4, .008, 3], build: B => B.box({ c: [0, 0, 0], size: [1.7, .015, 1.7], mat: 'carpet' }), solid: false, squash: .22, by: [-.9, 0, 0], label: '地毯', verb: '掀開' });
  z.hinged({ id: 'lab.hatch', at: [3.4, 0, 3], axis: 'z', angle: 1.9, build: B => B.box({ c: [.6, -.03, 0], size: [1.2, .06, 1.2], mat: 'planks', solid: true }), label: '活板門', inside: 'lab.rug' }); z.ladder({ id: 'lab.ladder', at: [4, -3, 3.45], rot: Math.PI, h: 3, exit: [0, 0, -1], label: '梯子', inside: 'lab.hatch' }); z.floor({ rect: [2, 1, 6, 5], y: -3, mat: 'concrete' });
  z.reading({ id: 'lab.book', at: [-3, .76, 1], title: '筆記', pages: ['<p>第一頁</p>', '<p>第二頁</p>'], style: 'book', build: B => B.box({ at: [0, 0, 0], size: [.16, .03, .22], mat: 'leather' }) });
  z.look({ id: 'lab.look', at: [0, 1.6, 5.9], size: [1.4, 1.4, .1], label: '窗外', text: ['雨還沒停。', '街燈在水裡晃。'] });
  z.finish();
}
