// 拘留室：兩間鐵柵小室、量身高的牆、代管物品的桌子。
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, PI, H, S, E, W, F, CH, DARK, OAK, IRON, wood, plain, WASH, SLATE, sheet, say, sfx, hand, print, rule, room, bars, labelMat, atlas, paperBase, flag } from './parts.js';
import { roomLamp } from './structure.js';

const BZ = 17.5;
export function cells(z) {
  const lamp = roomLamp(z, 'police.cellsw', [18.9, CH, 16.2], [19.95, 1.3, 15.02], 0, { intensity: 7, distance: 7.5, style: 'cone', color: '#ffd59a', label: '拘留室的燈' }); I.bulb(z, { at: [22.0, CH, 18.9], id: 'police.cellbulb', drop: .7, on: true, intensity: 4.5, distance: 5, circuit: 'police' });
  z.light({ at: [14.75, 2.35, 19.2], color: '#a9c0cc', intensity: 2.2, distance: 4.2, circuit: 'street', priority: .8 });   // 廣場的路燈從高窗照進來
  const near = () => (G.interact.openables.get('police.cells')?.amount || 0) > .02;
  /* 小室：前柵、隔牆 */
  const WHITE = WASH; z.wall({ from: [17.5, BZ - .06], to: [17.5, 20.85], y: 0, h: CH, t: .12, mat: WHITE }); z.wall({ from: [20.9, BZ - .06], to: [20.9, 20.85], y: 0, h: CH, t: .12, mat: WHITE });
  const front = (x0, x1) => bars(z.at([(x0 + x1) / 2, F, BZ]), x1 - x0, 2.6, {}), post = x => z.box({ at: [x, F, BZ], size: [.05, CH - F, .05], mat: IRON, solid: true });
  front(14.17, 16.02); front(16.98, 17.42); front(17.58, 19.4); front(20.36, 20.82); for (const x of [16.0, 17.0, 19.38, 20.38]) post(x); for (const [x0, x1] of [[14.15, 17.44], [17.56, 20.84]]) { z.box({ c: [(x0 + x1) / 2, 2.66, BZ], size: [x1 - x0, .08, .06], mat: IRON }); for (let i = 0; i < 9; i++) z.cyl({ at: [x0 + .2 + i * (x1 - x0 - .4) / 8, 2.7, BZ], r: .01, h: CH - 2.7, seg: 6, mat: IRON }); }
  room(z, [[14, 14.9, 23.1, 21]], () => {
    for (const [id, x, label] of [['police.cellA1', 16.03, '一號的鐵柵門'], ['police.cellB1', 19.41, '二號的鐵柵門']]) z.hinged({ id, at: [x, F, BZ], rot: 0, angle: 1.5, speed: 1.1, label, boxes: [[[.46, 1.25, 0], [.45, 1.24, .02]]], sounds: { open: 'metaldoor', close: 'metaldoor', shut: 'metalshut' }, build: b => { const c = b.at([.465, 0, 0]); bars(c, .9, 2.5, { gap: .13, y0: .04 }); c.box({ c: [.36, 1.1, 0], size: [.14, .22, .05], mat: IRON, bevel: .005 }); c.cyl({ c: [.38, 1.13, .03], r: .012, h: .02, axis: 'z', seg: 10, mat: 'brass' }); } });
    one(z); two(z); desk(z);
  }, near);
}
/* 一號：剛走的人 */
function one(z) {
  bunk(z, [14.62, F, 19.6]); z.look({ id: 'police.bunk', at: [14.62, .56, 19.6], size: [.7, .16, 1.7], label: '木板床', text: ['床板上還有一點溫度。空氣裡是米酒和雨衣的味道。', '毯子摺得比原來整齊。走的人很不好意思。'] });
  { const b = z.at([17.0, F, 20.45]); b.lathe({ at: [0, 0, 0], seg: 18, points: [[.001, .004], [.11, .004], [.14, .28], [.148, .285], [.14, .29], [.126, .28], [.1, .012], [.001, .012]], mat: ['metal', { color: '#7d8582', rough: .5, side: 2 }] }); b.solid({ at: [0, 0, 0], size: [.26, .28, .26], surface: 'metal' }); }
  // 牆上的刻痕
  const g = z.at([15.9, 1.4, 20.845], S), ink = plain('#4d4b41', .95); for (let k = 0; k < 4; k++) { for (let i = 0; i < 5; i++) { const n = k * 5 + i; if (n > 20) break; i < 4 ? g.box({ c: [-.3 + k * .19 + i * .03, 0, .001], size: [.005, .12, .002], rot: [0, 0, (n * 7 % 5 - 2) * .03], mat: ink }) : g.box({ c: [-.255 + k * .19, 0, .0015], size: [.005, .19, .002], rot: [0, 0, 1.1], mat: ink }); } } g.box({ c: [.46, 0, .001], size: [.005, .12, .002], mat: ink });
  z.look({ id: 'police.tally', at: [15.95, 1.4, 20.82], size: [1.0, .3, .05], label: '牆上的刻痕', text: ['五個一組，四組，又一道。二十一天。', '全部的牆都重新刷過，只有這一塊沒有。'], note: '拘留室的牆上有二十一道刻痕。整面牆都重新粉刷過，只留下這一塊。' });
  z.trace({ id: 'police.sorry', kind: 'magnifier', at: [15.95, 1.17, 20.846], rot: S, size: [.34, .06], label: '刻痕底下的小字', desc: '鉛筆，很淡：「三個禮拜。二月九日到三月二日。是我。　周」', draw: (x, w, h) => { x.fillStyle = '#5a574c'; x.font = `${h * .42}px serif`; x.textBaseline = 'middle'; x.fillText('二月九日到三月二日。是我。', w * .02, h * .5); } });
  z.item({ id: 'police.cap', name: '酒瓶蓋', desc: '米酒頭的瓶蓋，被人壓成了一朵花的樣子。', take: false, at: [15.2, F + .008, 20.6], rot: .4, build: b => { b.cyl({ c: [0, 0, 0], r: .014, h: .004, seg: 14, mat: 'metal' }); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; b.sphere({ c: [Math.cos(a) * .015, .001, Math.sin(a) * .015], r: .006, seg: 6, scale: [1, .35, 1], mat: 'brass' }); } } });
}
function bunk(z, at, rot = 0) { const b = z.at(at, rot); b.box({ c: [0, .43, 0], size: [.74, .05, 1.9], mat: wood('#5b4331'), bevel: .006 }); b.solid({ c: [0, .23, 0], size: [.74, .45, 1.9], surface: 'wood' }); for (const q of [-.8, .8]) b.box({ at: [0, 0, q], size: [.7, .41, .06], mat: wood('#4a3526') }); b.box({ c: [0, .485, .62], size: [.62, .06, .46], mat: ['fabric', { color: '#5c6250' }], bevel: .02 }); b.box({ c: [0, .5, -.76], size: [.42, .08, .24], mat: ['fabric', { color: '#8f8b78' }], bevel: .03 }); }
/* 二號：變成儲藏間 */
function two(z) {
  const p = [[18.1, 20.3, .2], [18.6, 20.45, -.15], [18.15, 19.7, .05]]; for (const [i, [x, q, r]] of p.entries()) { I.chair(z, { at: [x, F, q], rot: r, seat: 'wood', color: '#7a5434' }); } I.chair(z, { at: [18.6, F + .93, 20.42], rot: -.1, seat: 'wood', color: '#7a5434' });
  X.crate(z, { at: [20.3, F, 20.35], size: [.6, .5, .6] }); { const b = z.at([20.3, F + .5, 20.35], .2); b.box({ at: [0, 0, 0], size: [.5, .24, .36], mat: plain('#8a6b45', .92) }); b.box({ at: [0, .2, 0], size: [.508, .05, .368], mat: plain('#957650', .92) }); }
  { const b = z.at([19.3, F, 20.55], -.02); b.box({ at: [0, 0, 0], size: [1.1, .72, .03], rot: [-.16, 0, 0], mat: plain('#8d2a22', .7) }); b.plane({ c: [0, .37, .0], size: [1.0, .5], rot: [-.16, 0, 0], mat: labelMat('警民一家', { w: 512, h: 256, size: 100, bg: '#8d2a22', fg: '#e6cf94', border: false }) }); }
  z.look({ id: 'police.banner', at: [19.3, .4, 20.5], size: [1.1, .7, .16], label: '紅布條的木牌', text: ['「警民一家」。反面用粉筆寫著：警友會餐敘　座位表。', '高啟明坐第一桌。值班員沒有座位。'] });
  z.item({ id: 'police.lantern', name: '兒童節的紙燈籠', desc: '摺成一隻船。燈籠裡不是蠟燭，是一支還有電的小手電筒。', take: false, at: [20.28, F + .82, 20.3], rot: .7, build: b => { b.box({ c: [0, -.02, 0], size: [.2, .07, .09], mat: plain('#c2412f', .8), bevel: .02 }); b.box({ c: [0, .045, 0], size: [.004, .07, .004], mat: wood('#6a4527') }); b.box({ c: [.028, .05, 0], size: [.05, .05, .002], mat: plain('#ead9a8', .8) }); b.cyl({ c: [-.06, .02, 0], r: .012, h: .06, axis: 'x', seg: 12, mat: 'metal' }); } });
  I.box(z, { id: 'police.cellbox', physical: true, at: [18.2, F, 18.4], rot: .3, text: '舊表格' });
}
/* 代管物品與量身高 */
function desk(z) {
  const paper = atlas('pol:cells', 512, { ruler: { w: 200, h: 500, draw: (x, w, h) => { paperBase(x, w, h, { c: '#cfc6a6', seed: 3 }); for (let i = 0; i <= 25; i++) { const y = h * i / 25; x.fillStyle = '#2b2520'; x.fillRect(0, y, w * (i % 5 ? .22 : .42), i % 5 ? 2 : 4); if (i % 5 === 0) print(x, String(200 - i * 4), w * .5, y + 4, 22); } for (const [y, t] of [[.74, '阿許家的　七歲'], [.86, '七歲半'], [.62, '廖家老大']]) { x.fillStyle = '#8a2a22'; x.fillRect(w * .4, h * y, w * .5, 3); hand(x, t, w * .42, h * y - 12, 15, { c: '#8a2a22' }); } } } });
  { const b = z.at([23.03, 1.5, 17.1], W); b.box({ c: [0, 0, .004], size: [.44, 1.02, .008], mat: OAK }); paper(b, 'ruler', { c: [0, 0, .0095], w: .4 }); z.look({ id: 'police.ruler', at: [23.0, 1.45, 17.1], rot: W, size: [.42, 1, .03], label: '量身高的尺', text: ['給嫌犯量身高用的。紅線有三道，最高的一道到我的腰。', '「阿許家的　七歲」，「七歲半」。半年長了四公分。'] }); }
  I.longTable(z, { at: [22.66, F, 19.5], rot: W, w: 1.5, d: .66 }); const y = F + .762;
  { const b = z.at([22.6, y, 19.75], W); b.box({ at: [0, 0, 0], size: [.42, .012, .3], mat: 'metal' }); for (const s of [-1, 1]) { b.box({ at: [s * .205, 0, 0], size: [.012, .035, .3], mat: 'metal' }); b.box({ at: [0, 0, s * .145], size: [.42, .035, .012], mat: 'metal' }); } }
  z.item({ id: 'police.harmonica', name: '口琴', desc: '有三個音是啞的。剩下的剛好夠吹完一首歌。', take: false, at: [22.62, y + .026, 19.86], rot: H + .15, inspect: { hint: '背面刻了字。' }, build: b => { b.box({ c: [0, 0, 0], size: [.115, .02, .028], mat: ['metal', { color: '#a9adac', rough: .28 }], bevel: .005 }); b.box({ c: [0, 0, .0135], size: [.1, .009, .003], mat: plain('#5c3a22') }); b.plane({ c: [0, -.0102, 0], size: [.09, .018], rot: [H, 0, 0], mat: labelMat('阿水　結婚五週年', { w: 300, h: 60, size: 30, border: false, bg: '#a5a9a6', fg: '#2a2a28' }) }); } });
  z.item({ id: 'police.wallet', name: '皮夾', desc: '四塊錢、一張愛國獎券、一張太太的照片。照片比錢乾淨。', take: false, at: [22.58, y + .022, 19.66], rot: .3, build: b => { b.box({ c: [0, 0, 0], size: [.11, .014, .085], mat: ['leather', { color: '#4a2c1a' }], bevel: .004 }); b.box({ c: [.006, .0085, 0], size: [.09, .002, .06], mat: plain('#e0d3ae', .9) }); } });
  z.reading({ id: 'police.tray', title: '代管物品單', label: '代管物品單', style: 'type', at: [22.62, y + .004, 19.3], rot: W + .08, build: sheet('ptray', .16, .22, (x, w, h) => { print(x, '代管物品單', w / 2, 25, 18, { w: 700 }); for (let i = 0; i < 7; i++) rule(x, 16, 62 + i * 30, w - 32); hand(x, '廖阿水', 70, 54, 18); }), pages: ['<h3>代管物品單</h3><p>姓名：廖阿水　　事由：酒後在街上唱歌<br>收容：二十一時十分<br>離開：二十三時整，太太領回</p><p>口琴一支。皮夾一只（四元）。皮帶一條。鞋帶一副。</p><p class="hand">東西忘了拿。明天會來，每次都是。</p>', '<p class="sub">（背面，值班員附記）</p><p class="hand">唱的是〈港口的月〉，兩段。第二段歌詞記錯了，但是比原來的好。</p>'] });
  z.item({ id: 'police.board', name: '編號牌', desc: '拍存檔照片時拿在胸前的木牌。數字是活動的，停在 0021。', take: false, at: [22.86, y + .075, 18.95], rot: [-.18, W, 0], build: b => { b.box({ c: [0, 0, 0], size: [.26, .14, .012], mat: plain('#1c1f1e', .7), bevel: .003 }); b.plane({ c: [0, 0, .0068], size: [.23, .1], mat: labelMat('0021', { w: 300, h: 130, size: 90, bg: '#1c1f1e', fg: '#e0dac4', border: false }) }); b.plane({ c: [0, 0, -.0068], size: [.23, .1], rot: [0, PI, 0], mat: labelMat('四十六年　用畢請歸位', { w: 300, h: 130, size: 26, bg: '#2a2e2c', fg: '#b9b39c', border: false }) }); } });
  I.basin(z, { id: 'police.cellbasin', at: [21.6, F, 20.63], rot: S, style: 'wall' }); I.stool(z, { at: [21.95, F, 19.5] });
  { // 拍存檔照的老相機
    const b = z.at([21.35, F, 15.55], .5), m = wood('#5a3a22'); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .4; b.tube({ points: [[0, 1.12, 0], [Math.sin(a) * .34, 0, Math.cos(a) * .34]], r: .014, seg: 6, steps: 1, mat: m }); } b.box({ c: [0, 1.24, 0], size: [.24, .24, .1], mat: m, bevel: .006 }); b.box({ c: [0, 1.24, .1], size: [.17, .17, .14], mat: plain('#1c1816', .8) }); b.box({ c: [0, 1.24, .18], size: [.2, .2, .03], mat: m, bevel: .005 }); b.cyl({ c: [0, 1.24, .215], r: .038, h: .05, axis: 'z', seg: 20, mat: 'brass' }); b.cyl({ c: [0, 1.24, .241], r: .028, h: .002, axis: 'z', seg: 18, mat: plain('#101820', .08) }); b.solid({ at: [0, 0, 0], size: [.4, 1.35, .4], surface: 'wood' }); z.look({ id: 'police.camera', at: [21.35, 1.25, 15.55], rot: .5, size: [.28, .3, .42], label: '存檔用的照相機', text: ['蛇腹上補了一塊膠布。鏡頭蓋裡面寫著：「數到三，不要叫人家笑。」', '毛玻璃上，整間拘留室是倒過來的。'] }); }
}
