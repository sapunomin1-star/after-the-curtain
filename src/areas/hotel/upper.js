// 海燕旅社二樓：走廊、樓梯間與消防門、202／204 的門、201 江曼妮的房間。
import { G } from '../../core/g.js';
import { Zone } from '../../world/kit.js';
import { ZONES, STAIRS } from '../../world/layout.js';
import { I, labelMat } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { paint } from '../../props/models.js';
import { PAINT as P, F2, C2, PI, SHAFT, wall, holes, door, pane, rooms, say, sfx } from './common.js';
import { note, flat, pinned } from './ground.js';

const W = PI / 2, Y = F2, PAPER = ['wallpaper', { color: '#4c5f4f' }], DADO = ['wood', { color: '#4b2d1b' }], ROSE = ['wallpaper', { color: '#8a5148' }], CREAM = ['plaster', { color: '#c4b48f' }];
/** 走廊與 203 之間牆上的小孔（畫後面） */
export const PEEP = { c: -16.9, w: .09, y0: 5.03, y1: 5.12 };
const foot = () => paint('hotel:foot', 128, 300, (c, w, h) => { c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); const s = h / 2.2; c.scale(s, s); c.fillStyle = 'rgba(38,32,24,.78)'; c.beginPath(); c.ellipse(.02, -.42, .30, .52, .06, 0, 7); c.fill(); c.beginPath(); c.ellipse(-.02, .66, .20, .27, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; for (let i = -14; i < 16; i++) c.fillRect(-.4, i * .065, .8, .02); c.beginPath(); c.arc(.12, -.3, .1, 0, 7); c.fill(); for (let i = 0; i < 60; i++) c.fillRect(Math.sin(i * 7.7) * .4, Math.cos(i * 3.1) * .95, .06, .03); c.restore(); }, { blend: true, rough: .35 });
/** 一串越來越淡的泥腳印 */
export function track(z, y, pts, o = {}) { const m = foot(); let k = 0; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .62), yaw = Math.atan2(ax - bx, az - bz); for (let j = 0; j < n; j++) { const f = (j + .5) / n, s = k++ % 2 ? .1 : -.1; z.plane({ c: [ax + (bx - ax) * f + Math.cos(yaw) * s, y + .004 + (k % 3) * .0004, az + (bz - az) * f - Math.sin(yaw) * s], size: [.115 * (o.s || 1), .28 * (o.s || 1)], rot: [-W, 0, yaw], mat: m }); } } }

/** 掛在牆上的旗袍：領子、斜襟、盤釦、收腰與下襬 */
function gown(B) {
  const R = [[.04, .03], [.048, -.012], [.165, -.045], [.215, -.125], [.17, -.155], [.148, -.135], [.135, -.24], [.112, -.37], [.15, -.54], [.156, -.7], [.138, -1.12]], m = ['velvet', { color: '#2c5566' }], g = ['fabric', { color: '#b8923f' }];
  B.extrude({ shape: [...R, ...R.map(([x, y]) => [-x, y]).reverse()], depth: .03, at: [0, 0, 0], mat: m }); B.box({ c: [0, -1.112, .016], size: [.274, .014, .034], mat: g }); B.box({ c: [0, .026, .016], size: [.084, .01, .034], mat: g });
  B.box({ c: [.072, -.082, .031], size: [.17, .008, .004], rot: [0, 0, -.72], mat: g }); for (const [x, y] of [[.03, -.045], [.075, -.084], [.12, -.124]]) B.sphere({ c: [x, y, .034], r: .008, seg: 8, mat: g });
  B.cyl({ c: [0, .03, .012], r: .003, h: .08, seg: 6, mat: 'brass' }); for (const s of [-1, 1]) B.box({ c: [s * .085, -.012, .012], size: [.17, .012, .012], rot: [0, 0, -s * .2], mat: ['wood', { color: '#6e4a2c' }] });
}
function sealed(z, { id, at, rot, num, lines, label = '房門', cover }) {
  const n = z.node(at, rot, { body: 'kinematic' }); n.box({ c: [0, 1.05, 0], size: [.9, 2.1, .05], mat: ['wood', { color: '#54321e' }], solid: true }); for (const [y, h] of [[.57, .76], [1.49, .84]]) n.box({ c: [0, y, .028], size: [.63, h, .014], mat: ['wood', { color: '#5f3a24' }], bevel: .006 }); n.box({ c: [.36, 1, .028], size: [.05, .17, .008], mat: 'brass' }); n.sphere({ c: [.36, 1.02, .062], r: .028, seg: 12, mat: 'brass' }); n.plane({ c: [0, 1.82, .0365], size: [.13, .085], mat: labelMat(num, { w: 120, h: 80, bg: '#b08d4c', fg: '#1d1510' }) }); cover?.(n); n.done();
  const B = z.at(at, rot); for (const s of [-1, 1]) B.box({ at: [s * .485, 0, 0], size: [.07, 2.1, .2], mat: P.trim }); B.box({ c: [0, 2.135, 0], size: [1.04, .07, .2], mat: P.trim });
  let k = 0; z.use({ id, at: B.world([0, 1.2, .05]).toArray(), size: [.9, 1.9, .1], rot, label, verb: '敲門', use: () => { sfx('knock', at.map((v, i) => i === 1 ? v + 1.3 : v)); const l = lines[Math.min(k++, lines.length - 1)]; setTimeout(() => say(l[0], l[1]), 800); } });
}

let d201 = null;
function structure(z) {
  const hall = [[Y, Y + .95, DADO], [Y + .95, C2, PAPER]], tr = { rail: P.trim2, skirt: P.trim }, r201 = f => [[Y, Y + .95, DADO, { [f]: ['wood', { color: '#6b4a34' }] }], [Y + .95, C2, PAPER, { [f]: ROSE }]], all201 = [[Y, Y + .95, ['wood', { color: '#6b4a34' }]], [Y + .95, C2, ROSE]];
  z.floor({ rect: [27, -27, 29.35, -7], y: Y, mat: ['carpet', { color: '#5e2a26' }], under: P.ceil }); z.floor({ rect: [29.35, -15.35, 35, -7], y: Y, mat: 'planks', under: P.ceil }); z.floor({ rect: [29.35, -27, 35, -15.35], y: Y, mat: ['carpet', { color: '#5e2a26' }], under: P.ceil, holes: [[33.2, -22.8, 34.6, -17.6]] });
  z.ceiling({ rect: [27, -27, 35, -7], y: C2, mat: P.ceil, holes: [SHAFT] });
  wall(z, { ax: 'x', at: -7.075, a: 27.15, b: 29.35, bands: hall, open: holes('s', 'hotel2').filter(h => h.c < 29), ...tr }); wall(z, { ax: 'x', at: -7.075, a: 29.35, b: 34.85, bands: all201, open: holes('s', 'hotel2').filter(h => h.c > 29), ...tr });
  wall(z, { ax: 'z', at: 34.925, a: -15.35, b: -7, bands: all201, open: holes('e', 'hotel2').filter(h => h.c > -15), ...tr }); wall(z, { ax: 'z', at: 34.925, a: -27, b: -15.35, bands: hall, open: holes('e', 'hotel2').filter(h => h.c < -15), ...tr });
  wall(z, { ax: 'x', at: -26.925, a: 27.15, b: 34.85, bands: hall, open: [door(30, Y)], ...tr });
  wall(z, { ax: 'z', at: 27.075, a: -27, b: -7, bands: hall, open: [...holes('c'), door(-14, Y), PEEP], ...tr });
  wall(z, { ax: 'z', at: 29.35, a: -23.075, b: -7.15, bands: r201('e'), open: [door(-13.2, Y), door(-19.4, Y)], ...tr });
  wall(z, { ax: 'x', at: -15.35, a: 29.425, b: 34.85, bands: r201('s'), ...tr }); wall(z, { ax: 'x', at: -23, a: 29.425, b: 31.625, bands: hall, open: [door(30.5, Y)], ...tr }); wall(z, { ax: 'z', at: 31.55, a: -22.925, b: -15.425, bands: hall, ...tr });
  z.box({ c: [29.5, Y + 1.1, -19.4], size: [.05, 2.3, 1.2], mat: 'black' }); z.box({ c: [30.5, Y + 1.1, -22.86], size: [1.2, 2.3, .05], mat: 'black' });
  // 樓梯：通往屋頂的第二段
  z.stairs({ from: [33.9, Y, -17.6], to: [33.9, 7.2, -22.8], width: STAIRS.hotel.width, mat: ['wood', { color: '#5c3c26' }], side: ['wood', { color: '#3f281a' }], solidUnder: false, rail: 'left', railMat: P.trim2 });
  z.railing({ from: [33.12, -22.86], to: [33.12, -17.5], y: Y, h: .95, mat: P.trim2, gap: .17 }); z.box({ c: [33.2, 6.97, (SHAFT[1] + SHAFT[3]) / 2], size: [.04, .5, SHAFT[3] - SHAFT[1]], mat: P.high }); z.box({ c: [33.9, 6.97, SHAFT[3]], size: [1.4, .5, .04], mat: P.high });
  // 窗與門
  pane(z, 'hall', { panes: [2, 3] }); pane(z, '201s', { panes: [3, 2] }); pane(z, '201e', { panes: [2, 2] }); pane(z, 'land', { panes: [2, 3] });
  z.door({ id: 'hotel.fire', at: [30, Y, -27], style: 'metal', mat: ['painted', { color: '#6a3a2e' }], label: '太平門', depth: .32, trim: P.iron, handle: 'bar', auto: 9 });
  d201 = z.door({ id: 'hotel.201', at: [29.35, Y, -13.2], rot: W, color: '#5f3a24', label: '201', depth: .2 });
  // 走廊西窗：外面就是後平台
  const v = [27, 5.1, -24.8], f = ['wood', { color: '#3b2a1c' }], B = z.at(v, -W); for (const s of [-1, 1]) { B.box({ c: [s * .5275, 0, 0], size: [.045, 1.4, .14], mat: f }); B.box({ c: [0, s * .6775, 0], size: [1.1, .045, .14], mat: f }); } B.box({ c: [0, -.71, -.1], size: [1.24, .04, .16], mat: f });
  z.slide({ id: 'hotel2.window', at: B.world([0, 0, 0]).toArray(), rot: -W, by: [0, .82, 0], label: '走廊的窗', verb: '往上推開', back: '拉下來', build: N => { for (const s of [-1, 1]) { N.box({ c: [s * .48, 0, 0], size: [.05, 1.3, .045], mat: f }); N.box({ c: [0, s * .625, 0], size: [1, .05, .045], mat: f }); } N.box({ c: [0, 0, 0], size: [1, .03, .03], mat: f }); N.box({ c: [0, 0, 0], size: [.025, 1.3, .03], mat: f }); N.plane({ c: [0, 0, 0], size: [.94, 1.24], mat: G.weather?.glass || 'glass' }); N.solid({ c: [0, 0, 0], size: [1, 1.3, .045], surface: 'glass', meta: { see: true } }); }, sounds: { open: 'furniture', close: 'furniture' }, onOpen: () => G.audio?.sfx?.('rain', { at: v, vol: .4 }) });
}

function hallway(z) {
  I.rug(z, { at: [28.2, Y, -11], rot: W, w: 6.6, d: 1.1, kind: 'deco', color: '#5a2320' });
  sealed(z, { id: 'hotel2.202', at: [29.32, Y, -19.4], rot: -W, num: '202', lines: [[['我沒睡。'], '202'], [['拜託，我四點要上船。'], '202'], [['*鼾聲停了三秒，又接了回去。'.slice(1)], '']] });
  sealed(z, { id: 'hotel2.204', at: [30.5, Y, -23.03], rot: PI, num: '204', label: '204　整修中', lines: [[['裡面有滴水聲。', '一滴，隔很久，又一滴。'], ''], [['門縫底下塞著毛巾。毛巾是乾的。'], '']], cover: n => { for (const [y, r] of [[1.45, .22], [.8, -.18]]) n.box({ c: [0, y, .05], size: [1.02, .13, .025], rot: [0, 0, r], mat: ['wood', { color: '#a5835a' }] }); } });
  // 203 門口：貼了膠布的皮鞋、三個月的帳單
  { const m = ['leather', { color: '#2a1c14' }]; z.item({ id: 'hotel2.shoes', name: '203 門口的皮鞋', at: [27.36, Y + .05, -13.12], rot: W - .12, take: false, build: B => { for (const s of [-1, 1]) { const q = B.at([s * .058, 0, 0], s * -.05); q.box({ c: [0, -.042, 0], size: [.088, .014, .27], mat: ['plain', { color: '#15110d' }], bevel: .006 }); q.box({ c: [0, -.012, .065], size: [.084, .05, .13], mat: m, bevel: .022 }); q.box({ c: [0, .012, -.06], size: [.078, .09, .14], mat: m, bevel: .022 }); q.box({ c: [0, .048, -.06], size: [.05, .012, .09], mat: ['fabric', { color: '#0f0c0a' }], bevel: .004 }); if (s > 0) q.box({ c: [.0, -.0505, .06], size: [.096, .003, .075], mat: ['fabric', { color: '#c9bfa2' }] }); } }, desc: '擦得很亮，鞋底卻磨穿了，用醫療膠布貼著。鞋跟的縫裡卡著黑色的柏油砂，還是濕的。', inspect: { rot: [2.4, .4, 0] } }); }
  z.reading({ id: 'hotel2.bills', at: [27.156, Y + 1.32, -13.32], rot: W, title: '夾在門邊的帳單', style: 'slip', build: B => { for (let i = 0; i < 3; i++) pinned(.12, .17, note('due' + i, .12, .17, ['203 房租', ['八月', '九月', '十月'][i], '未繳'], { size: 44 }))(B.at([i * .02 - .02, -i * .012, i * .003], [0, 0, (i - 1) * .07])); }, pages: ['<h3>203　房租</h3><p>八月　未繳<br>九月　未繳<br>十月　未繳</p><p>最後一張的背面，有人用鉛筆算過：</p><p>800 − 300 = 500<br>500 − 鏡頭 = ……</p><p class="dim">等號後面沒有寫下去。</p>'] });
  I.umbrellaStand(z, { at: [27.36, Y, -15.05], umbrellas: 1 });
  z.item({ id: 'hotel2.tray', name: '走廊上的空碗', at: [29.1, Y + .02, -18.45], rot: .3, take: false, build: B => { B.box({ c: [0, -.008, 0], size: [.36, .012, .26], mat: ['plain', { color: '#6d2a22', rough: .35 }], bevel: .005 }); B.lathe({ at: [-.06, 0, 0], points: [[.001, 0], [.04, 0], [.08, .055], [.083, .057], [.075, .052], [.036, .01], [.001, .01]], mat: ['plain', { color: '#dfe3da', rough: .2, side: 2 }] }); for (const s of [0, 1]) B.cyl({ c: [.09, .004, -.03 + s * .02], r: .003, h: .22, axis: 'z', seg: 6, mat: 'wood' }); }, desc: '202 的宵夜。碗底留了一張船員證的影本當押金，照片上的人閉著眼睛。' });
  // 走廊家具
  const t = I.sideTable(z, { id: 'hotel2.table', at: [28.2, Y, -7.6], r: .22, lace: true }); I.vase(z, { at: t.on(), flowers: 'dry', vase: 'blue' });
  const c = I.curtains(z, { id: 'hotel2.curtain', at: [28.2, 6.12, -7.15], rot: PI, w: 1.3, h: 1.9, kind: 'fabric', color: '#6b5a3a', open: true }); void c;
  I.noticeBoard(z, { at: [29.27, Y + 1.55, -16.9], rot: -W, w: .7, h: .5, papers: 3 }); z.reading({ id: 'hotel2.notice', at: [29.245, Y + 1.56, -16.95], rot: -W + .0, title: '公告：關於雨棚', style: 'paper', build: pinned(.2, .27, note('awn', .2, .27, ['公　告', '東側房間', '白天請開燈', '電費照算'], { size: 62 })), pages: ['<h3>公　告</h3><p>東巷雨棚業已完工。東側各房白日光線不足者，請自行開燈，電費照算。</p><p>雨棚係本社財產，<b>嚴禁攀爬、晾衣、丟菸蒂</b>。</p><p class="right">海燕旅社　啟</p><p class="dim">「丟菸蒂」三個字底下，畫了三條線。</p>'] });
  // 畫後面的小孔
  z.box({ c: [27.156, 5.2, PEEP.c], size: [.006, .7, .8], mat: ['wallpaper', { color: '#5d7060' }], faces: {}, solid: false }); 
  I.picture(z, { id: 'hotel2.painting', at: [27.166, 5.2, PEEP.c], rot: W, w: .62, h: .46, scene: 'sea', frame: 'gilt', tilt: .03, label: '歪掉的海景畫', onOpen: () => G.ui.caption('牆上有個小孔，邊緣被手指磨得很光。另一頭有光的時候，看得見一張床的床腳。') });
  z.look({ id: 'hotel2.peep', at: [27.16, 5.075, PEEP.c], size: [.03, .12, .12], inside: 'hotel2.painting', label: '牆上的小孔', verb: '湊過去看', text: () => { const n = G.npcs?.list?.get?.('zhao'); return n?.zone === 'room203' ? '有人坐在床邊，背對著這面牆。他一直在看錶。' : '沒有人。窗簾的影子在床單上慢慢地動。'; } });
  // 消防桶、泥腳印
  for (const i of [0, 1]) { const b = z.at([31.0 + i * .32, Y, -23.3]); b.lathe({ points: [[.001, .002], [.09, .002], [.125, .24], [.13, .245], [.12, .238], [.09, .02], [.001, .02]], mat: ['painted', { color: '#8c2a22', side: 2 }] }); b.cyl({ at: [0, .18, 0], r: .112, h: .006, seg: 18, mat: 'sand' }); }
  z.look({ id: 'hotel2.sand', at: [31.16, Y + .15, -23.3], size: [.6, .3, .3], label: '消防砂桶', text: ['砂子上插滿菸蒂，全是海燕牌。', '有一根沒抽完，濾嘴上沾著一點白色的藥膏。'] });
  track(z, Y, [[33.6, -16.9], [32.4, -16.9], [32.4, -23.7], [28.4, -23.6], [28.2, -14.4], [27.5, -14.1]]);
  z.look({ id: 'hotel2.tracks', at: [32.4, Y + .04, -19.4], size: [.6, .08, 2], label: '泥腳印', text: ['從上面下來，去的是走廊那頭。二樓沒有人拖。', '右腳鞋底缺一塊，踩出來像少了半個月亮。'] });
  I.crate(z, { id: 'hotel2.crate', at: [27.6, Y, -26.4], physical: true, text: '燈泡' }); I.box(z, { at: [34.4, Y, -16.0], text: '床單' });
  z.look({ id: 'hotel2.landwin', at: [34.83, 5.2, -25], size: [.06, 1.2, .9], label: '樓梯間的窗', text: ['停車場那邊，有一輛黑色的車停得很直。', '雨打在鐵皮上的聲音，這一側比較小。'] });
}

function room201(z) {
  const b = I.bed(z, { id: 'hotel2.bed', at: [33.74, Y, -8.05], rot: -W, double: true, style: 'brass', blanket: '#8a4a55', messy: true, lift: true, side: 'left' });
  G.npcs?.seat?.('201.bed', { at: [33.15, Y, -8.75], yaw: 0, h: .5 });
  const ns = I.nightstand(z, { id: 'hotel2.ns', at: [34.6, Y, -9.4], rot: -W }), T = ns.on ? ns.on() : [34.6, Y + .58, -9.4]; I.tableLamp(z, { id: 'hotel2.lamp201', at: [34.66, T[1], -9.3], style: 'silk', shade: '#d98f7a', circuit: 'hotel.2f', intensity: 8, distance: 8, on: true });
  z.item({ id: 'hotel2.cucumber', name: '一碟小黃瓜片', at: [34.5, T[1] + .02, -9.52], take: false, build: B => { B.lathe({ points: [[.001, -.01], [.05, -.01], [.07, .004], [.072, .006], [.05, -.005], [.001, -.005]], mat: ['plain', { color: '#dfe3da', rough: .15, side: 2 }] }); for (let i = 0; i < 6; i++) B.cyl({ c: [Math.cos(i) * .026, -.001 + i * .0022, Math.sin(i * 1.7) * .026], r: .019, h: .0025, seg: 16, rot: [.1 * i, 0, .08], mat: ['plain', { color: i % 2 ? '#b7c987' : '#9fb873' }] }); }, desc: '少了兩片。兩片的大小剛好是眼睛。' });
  // 信：家裡寄來的，跟今晚沒有關係
  z.reading({ id: 'hotel2.letter', at: b.under(-.2, .1, .003), rot: .3, inside: b.mattress.id, title: '家裡寄來的信', style: 'letter', label: '床墊下的一疊信', build: B => { for (let i = 0; i < 4; i++) flat(.19, .13, note('home' + i, .19, .13, ['江曼妮小姐　親啟', '海燕旅社 201'], { size: 34, top: .3, bg: i % 2 ? '#d8cfae' : '#e2d8b8' }))(B.at([i * .006, i * .003, -i * .008], i * .12)); }, pages: ['<p>阿妮：</p><p>爸的手燙到，不要緊，左手而已。打鐵的人不用左手寫字。</p><p>你唱歌的錢收到了。你媽買了一台收音機。每天晚上十點打開，你還沒有唱，我們就睡了。</p><p class="right">爸</p>', '<p>阿妮：</p><p>隔壁問你在城裡做什麼，我說你做鐵。他們說女孩子怎麼做鐵。</p><p>我說她比我硬。</p><p class="right">爸</p><p class="dim">信紙的摺痕磨得快要斷了。這一封讀過很多次。</p>'] });
  // 梳妝台
  const v = I.vanity(z, { id: 'hotel2.vanity', at: [31.6, Y, -15], mirror: 'tri', bulbs: true }); I.stool(z, { id: 'hotel2.vstool', at: [31.6, Y, -14.25], style: 'tufted' });
  const vt = Y + .76; I.bottle(z, { at: [31.15, vt, -15.05], kind: 'perfume' }); I.bottles(z, { at: [32.05, vt, -15.12], w: .3 });
  z.item({ id: 'hotel2.receipt', name: '百貨行的收據', at: [31.45, vt + .003, -14.92], rot: .2, take: false, build: flat(.1, .16, note('coat', .1, .16, ['海港百貨行', '米色風衣', '兩件', '打九折'], { size: 40 })), desc: '「米色風衣，兩件。第二件九折。」日期是十月。底下用口紅寫著：「一件給月白。她穿起來像明星，我穿起來像她。」' });
  z.item({ id: 'hotel2.dad', name: '鐵匠鋪的照片', at: [32.0, vt + .062, -15.1], rot: [-.18, -.2, 0], take: false, build: B => { B.box({ c: [0, 0, 0], size: [.13, .11, .012], mat: ['wood', { color: '#6b4529' }], bevel: .004 }); B.plane({ c: [0, 0, .0065], size: [.11, .09], mat: paint('hotel:smith', 330, 270, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b7a988'); g.addColorStop(1, '#6e6048'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3024'; x.fillRect(200, 150, 80, 26); x.fillRect(225, 176, 30, 60); x.fillStyle = '#251e16'; for (const [a, q, s] of [[110, 96, 1], [160, 150, .6]]) { x.beginPath(); x.arc(a, q, 22 * s, 0, 7); x.fill(); x.fillRect(a - 32 * s, q + 20 * s, 64 * s, 170 * s); } x.fillStyle = '#e8c27a'; x.beginPath(); x.arc(240, 142, 14, 0, 7); x.fill(); x.fillStyle = 'rgba(90,60,20,.2)'; x.fillRect(0, 0, w, h); }) }); B.box({ c: [0, -.02, -.03], size: [.02, .09, .05], rot: [.4, 0, 0], mat: ['wood', { color: '#6b4529' }] }); }, desc: '一個很高的男人站在鐵砧旁邊，手搭在小女孩頭上。背面寫著：「阿妮七歲，已經拿得動小榔頭。」' });
  if (v.drawers) z.item({ id: 'hotel2.tax', name: '共同美觀費收據', at: [0, v.drawers[0].floor + .003, -.18], parent: v.drawers[0].node, inside: v.drawers[0].id, take: false, build: flat(.13, .08, note('beauty', .13, .08, ['共同美觀費', '壹百元整　201'], { size: 40, top: .3 })), desc: '「茲收到 201 江小姐共同美觀費，壹百元整。」背面寫滿了歌詞，每一句都押「棚」的韻，每一句都是罵人的。' });
  // 演出服與衣櫃
  I.wardrobe(z, { id: 'hotel2.wardrobe', at: [29.78, Y, -9.2], rot: W, clothes: 5, kinds: ['cheongsam', 'dress'], palette: ['#8c1f3a', '#2c5a5c', '#b98a34'] }); X.costumeRail(z, { at: [33.7, Y, -14.75], w: 1.7, seed: 6 });
  z.look({ id: 'hotel2.gown', at: [33.7, Y + 1.05, -14.55], size: [1.5, 1.1, .3], label: '演出服', verb: '翻看', text: ['亮片掉了一排，用不同顏色的線補回去。遠看完全看不出來。', '衣架中間空了一格，那一格的衣架是溼的。', '每一件的標籤都剪掉了，繡上同一個彎月。'] });
  { const s = z.at([32.75, Y, -10.25], .5); for (const k of [-1, 1]) { const q = s.at([k * .06, 0, k * .03], k * .25); q.box({ c: [0, .012, .03], size: [.075, .012, .19], mat: ['plain', { color: '#8c1f3a', rough: .3 }], bevel: .005 }); q.box({ c: [0, .045, .085], size: [.076, .045, .08], mat: ['plain', { color: '#8c1f3a', rough: .3 }], bevel: .018 }); q.box({ c: [0, .035, -.06], size: [.02, .07, .02], mat: ['plain', { color: '#1c120e' }] }); } }
  z.look({ id: 'hotel2.heels', at: [32.75, Y + .06, -10.25], size: [.3, .14, .3], label: '高跟鞋', text: ['鞋碼二十三。後跟墊了棉花，棉花已經磨成灰色。', '鞋底很乾淨。今晚她穿的是另一雙。'] });
  // 桌子、歌譜、唱機
  const d = I.writingTable(z, { id: 'hotel2.desk201', at: [30.6, Y, -7.46], rot: PI }); I.chair(z, { id: 'hotel2.chair201', at: [30.6, Y, -8.2], rot: 0, sit: 'hotel2.sit201' }); I.recordPlayer(z, { id: 'hotel2.player', at: [30.3, Y + .75, -7.44], rot: PI, label: '江曼妮的試音片', sound: 'jazz' });
  z.reading({ id: 'hotel2.song', at: [30.98, Y + .752, -7.45], rot: PI - .12, title: '寫到一半的歌', style: 'paper', build: flat(.2, .28, note('song', .2, .28, ['第十二首', '你在燈下', '我在巷口', '下雨不要緊', '蛋糕不能淋到'], { size: 46 })), pages: ['<h3>第十二首</h3><p>你在燈下，我在巷口<br>風衣一樣，名字不一樣<br>下雨不要緊<br>蛋糕不能淋到</p><p class="dim">最後一行劃掉，又寫回來，旁邊加了一句：「她十點十分才下戲。九點五十要出門。」</p>'] });
  z.item({ id: 'hotel2.unposted', name: '抽屜裡的車票', at: [.1, d.drawers[0].floor + .003, -.2], parent: d.drawers[0].node, inside: d.drawers[0].id, take: false, build: flat(.085, .055, note('train', .085, .055, ['霧港 → 山下', '來回'], { size: 44, top: .3 })), desc: '回鄉的來回車票，過年那班。去年的，也是來回。兩張都沒有剪。' });
  I.suitcase(z, { id: 'hotel2.case', at: [30.15, Y, -11.2], rot: W - .2, tags: 3, lining: '#7a3a44' }); I.rug(z, { at: [32.0, Y, -11.2], w: 2, d: 1.3, kind: 'deco', color: '#7a3a3a' }); I.curtains(z, { id: 'hotel2.cur201', at: [32.1, 6.15, -7.15], rot: PI, w: 2, h: 1.95, kind: 'fabric', color: '#7d3f44', sheer: true, open: false }); I.mirror(z, { at: [29.435, 5.2, -11.5], rot: W, w: .4, h: 1.1, shape: 'rect', frame: 'gilt', age: .4 });
  I.vase(z, { at: [34.62, Y + .58, -9.1], flowers: 'none', vase: 'clear' }); z.item({ id: 'hotel2.doorcard', name: '掛在門把上的牌子', at: [29.45, Y + .93, -12.82], rot: [0, W, 0], take: false, build: B => { B.box({ c: [0, 0, 0], size: [.1, .22, .004], mat: ['paper', { color: '#d9c58a' }] }); for (const s of [0, 1]) B.plane({ c: [0, 0, s ? -.0025 : .0025], size: [.096, .21], rot: s ? PI : 0, mat: note('dnd' + s, .096, .21, s ? ['', '請　打　擾'] : ['', '請勿打擾'], { size: 44, bg: '#d9c58a', ink: s ? '#8c1f3a' : '#2b2620', top: .2 }) }); }, desc: '「請勿打擾」。翻過來，背面用口紅改寫成：「請打擾。」' });
  { const n = z.at([34.8, 5.9, -13.4], -W); n.box({ c: [0, 0, .01], size: [.03, .03, .02], mat: 'brass' }); gown(z.at([34.79, 5.86, -13.4], -W)); }
}

export function build() {
  const z = new Zone(ZONES.hotel2), c = 'hotel.2f'; structure(z); hallway(z); room201(z);
  const s = [-9.6, -17.9, -21.9].map((q, i) => I.sconce(z, { at: [29.27, Y + 1.78, q], rot: -W, style: 'glass', circuit: c, intensity: 3, distance: 5.5, color: '#ffc27e', flicker: i === 1 ? .35 : 0 })), l = I.pendant(z, { at: [31.6, C2, -24.9], drop: .7, style: 'enamel', circuit: c, intensity: 5, distance: 7 }), u = I.bulb(z, { at: [32.4, C2, -16.3], drop: .5, circuit: c, intensity: 2.6, distance: 5, color: '#ffbf7a' });
  z.toggle({ id: 'hotel2.sw', at: [32.6, Y + 1.25, -26.84], lights: [l.light, u.light] }); z.toggle({ id: 'hotel2.sw2', at: [29.265, Y + 1.25, -12.35], rot: -W, lights: s.map(a => a.light) });
  z.light({ at: [28.2, 5.3, -6.4], color: '#ff7350', intensity: 5, distance: 6.5, circuit: 'hotel.sign', flicker: .2 }); z.light({ at: [27.6, 5.6, -24.8], color: '#7d9db0', intensity: 2.2, distance: 5 }); z.light({ at: [32.1, 5.4, -7.9], color: '#ff8a62', intensity: 3, distance: 5, circuit: 'hotel.sign' });
  z.nav({ 'hotel2.land': [30.4, Y, -24.9], 'hotel2.n': [28.2, Y, -23.6], 'hotel2.mid': [28.2, Y, -18.4], 'hotel2.s': [28.2, Y, -13.2], 'hotel2.end': [28.2, Y, -8.7], '201.in': [30.2, Y, -13.2], '201.mid': [32.1, Y, -12.6], 'hotel2.w1': [32.4, Y, -23.75], 'hotel2.w2': [32.4, Y, -16.6], 'hotel2.up': [33.9, Y, -16.75], 'hotel2.fire': [30, Y, -26.1] }, [
    ['hotel2.stair', 'hotel2.w1'], ['hotel2.stair', 'hotel2.land'], ['hotel2.land', 'hotel2.w1'], ['hotel2.land', 'hotel2.n'], ['hotel2.land', 'hotel2.fire'], ['hotel2.n', 'hotel2.mid'], ['hotel2.mid', 'hotel2.hall'], ['hotel2.hall', 'hotel2.s'], ['hotel2.s', 'hotel2.end'], ['hotel2.s', '201.in', 'hotel.201'], ['201.in', '201.mid'], ['201.mid', '201.bed'], ['hotel2.w1', 'hotel2.w2'], ['hotel2.w2', 'hotel2.up'], ['hotel2.hall', '203.door', 'hotel.203']]);
  G.nav.node('hfire.top', [30, Y, -27.75], 'linklane'); G.nav.node('hfire.head', [30.35, Y, -27.75], 'linklane'); G.nav.node('hfire.foot', [36.05, 0, -27.8], 'linklane'); G.nav.node('hfire.lane', [35.9, 0, -29], 'linklane');
  for (const [a, b, d] of [['hotel2.fire', 'hfire.top', 'hotel.fire'], ['hfire.top', 'hfire.head'], ['hfire.head', 'hfire.foot'], ['hfire.foot', 'hfire.lane'], ['hfire.lane', 'link.mid']]) G.nav.link(a, b, d);
  z.finish();
  rooms(z, [{ rect: [29.35, -15.35, 35, -7], y: [3.5, 7], doors: [d201], also: p => p.z > -7 || p.x > 35 }]);
}
