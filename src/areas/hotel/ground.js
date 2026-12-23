// 海燕旅社一樓：門廳與交誼角、櫃台與總機、樓梯口、公共廁所、洗衣間（後門）、旅客飯廳、樓梯下的儲藏室。
import { G } from '../../core/g.js';
import * as THREE from 'three';
import { Zone } from '../../world/kit.js';
import { ZONES, STAIRS } from '../../world/layout.js';
import { I } from '../../props/interior.js';
import { labelMat, umbrella } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { MODELS, paint, hand, print, paperBase } from '../../props/models.js';
import { PAINT as P, C1, F2, PI, wall, holes, door, pane, rooms, say, sfx, got, flag } from './common.js';

const W = PI / 2;             // 局部 +z 朝東（背貼西牆）；-W 朝西、0 朝南、PI 朝北
const WOOD = ['wood', { color: '#5a3520' }], TOP = ['wood', { color: '#7a4c2b' }], INK = '#2b2620';

/** 一張手寫紙 */
export const note = (key, w, h, lines, o = {}) => paint('hotel:' + key, Math.round(w * 2600), Math.round(h * 2600), (x, a, b) => { paperBase(x, a, b, { c: o.bg || '#e7dcbd' }); const s = o.size || a * .085; lines.forEach((t, i) => hand(x, t, a * .09, b * (o.top || .12) + i * s * 1.55, s, { c: o.ink || INK })); });
/** 平放的薄紙（正面朝上、上緣朝 -z） */
export const flat = (w, h, m) => B => { B.box({ c: [0, .001, 0], size: [w, .002, h], mat: ['paper', { color: '#ddd0ae' }] }); B.plane({ c: [0, .0026, 0], size: [w - .002, h - .002], rot: [-W, 0, 0], mat: m }); };
/** 貼在牆上的紙（正面朝 +z） */
export const pinned = (w, h, m) => B => { B.box({ c: [0, 0, .001], size: [w, h, .002], mat: ['paper', { color: '#ddd0ae' }] }); B.plane({ c: [0, 0, .0026], size: [w - .002, h - .002], mat: m }); };

function structure(z) {
  const two = (n, s) => [[0, 1.1, P.low, n?.[0] && { [s]: n[0] }], [1.1, C1, P.high, n?.[1] && { [s]: n[1] }]], lob = two(), wc = [P.tile, P.tile2], wash = [P.worn, P.worn], dine = [['plaster', { color: '#7d8a78' }], P.high];
  const tr = { skirt: P.trim, rail: P.trim2 };
  z.floor({ rect: [21, -18.25, 35, -7], y: 0, mat: ['checker', { color: '#a3957a', rough: .55 }] }); z.floor({ rect: [21, -27, 27.05, -18.25], y: 0, mat: ['concrete', { color: '#86857c' }] }); z.floor({ rect: [27.05, -27, 33.1, -18.25], y: 0, mat: 'tile' }); z.floor({ rect: [33.1, -27, 35, -18.25], y: 0, mat: ['concrete', { color: '#6f6b62' }] });
  z.ceiling({ rect: [21, -27, 35, -7], y: C1, mat: P.ceil, holes: [[33.17, -22.8, 34.6, -17.6]] });
  // 外牆內側
  wall(z, { ax: 'x', at: -7.075, a: 21.15, b: 34.85, bands: lob, open: [...holes('s', 'hotel1'), { c: 28, w: 1.74, y0: 0, y1: 2.37 }], ...tr });
  const west = (a, b, bands, o = {}) => wall(z, { ax: 'z', at: 21.075, a, b, bands, open: holes('w', 'hotel1').filter(h => h.c > a && h.c < b), ...o });
  west(-15.4, -7, lob, tr); west(-18.25, -15.4, two(wc, 'e')); west(-27, -18.25, [[0, C1, P.worn]]);
  wall(z, { ax: 'z', at: 34.925, a: -18.25, b: -7, bands: lob, ...tr }); wall(z, { ax: 'z', at: 34.925, a: -27, b: -18.25, bands: [[0, C1, P.worn]] });
  wall(z, { ax: 'x', at: -26.925, a: 21.15, b: 27.05, bands: [[0, C1, P.worn]], open: [door(23, 0, 1)] }); wall(z, { ax: 'x', at: -26.925, a: 27.05, b: 33.1, bands: [[0, 1.1, dine[0]], [1.1, C1, dine[1]]], open: holes('n', 'hotel1') }); wall(z, { ax: 'x', at: -26.925, a: 33.1, b: 34.85, bands: [[0, C1, P.worn]] });
  // 隔間
  wall(z, { ax: 'x', at: -15.4, a: 21.15, b: 24.5, bands: two(wc, 'n'), ...tr }); wall(z, { ax: 'z', at: 24.5, a: -18.25, b: -15.325, bands: two(wc, 'w'), open: [door(-16.9, 0, .8)], ...tr });
  wall(z, { ax: 'x', at: -18.25, a: 21.15, b: 27.05, bands: two(wash, 'n'), open: [door(25.9, 0)], ...tr }); wall(z, { ax: 'x', at: -18.25, a: 27.05, b: 33.17, bands: two(dine, 'n'), open: [door(29.2, 0)], ...tr });
  wall(z, { ax: 'z', at: 27.05, a: -26.85, b: -18.32, bands: [[0, 1.1, P.worn, { e: dine[0] }], [1.1, C1, P.worn, { e: dine[1] }]] });
  wall(z, { ax: 'z', at: 33.1, a: -26.85, b: -18.32, t: .14, bands: [[0, 1.1, dine[0], { e: P.worn }], [1.1, C1, dine[1], { e: P.high }]], open: [door(-24.6, 0, .75, 1.9)] });
  z.box({ at: [34.7, 0, -20.2], size: [.3, RISE, 5.4], mat: P.high, solid: true });                                       // 樓梯東側補齊的厚牆，一路到屋頂
  wall(z, { ax: 'x', at: -15.4, a: 30.9, b: 34.85, bands: lob, ...tr }); wall(z, { ax: 'x', at: -10.6, a: 30.35, b: 34.85, bands: lob, ...tr });
  z.box({ at: [30.9, 0, -15.4], size: [.17, C1, .17], mat: P.trim2, solid: true }); z.box({ at: [30.32, 0, -10.6], size: [.09, C1, .19], mat: P.trim2 });
  // 門廳與樓梯口之間的樑柱
  z.box({ c: [27.7, 3.03, -15.4], size: [6.4, .54, .24], mat: P.high }); z.box({ c: [27.7, 2.77, -15.4], size: [6.42, .05, .28], mat: P.trim2 });
  z.box({ at: [26.6, 0, -15.4], size: [.26, 2.75, .26], mat: P.high, solid: true }); z.box({ at: [26.6, 0, -15.4], size: [.28, 1.1, .28], mat: P.low }); z.box({ at: [26.6, 1.1, -15.4], size: [.31, .05, .31], mat: P.trim2 }); z.box({ at: [26.6, 0, -15.4], size: [.32, .15, .32], mat: P.trim });
  // 樓梯井的收邊
  z.box({ c: [33.17, 3.44, -20.2], size: [.05, .4, 5.24], mat: P.trim }); z.box({ c: [33.9, 3.44, -17.6], size: [1.5, .4, .05], mat: P.trim });
  z.stairs({ ...STAIRS.hotel, mat: ['wood', { color: '#6e452a' }], side: ['wood', { color: '#4d2f1c' }], runner: ['carpetplain', { color: '#6b2a26' }], solidUnder: false, rail: 'left', railMat: P.trim2 });
  z.wall({ from: [33.2, -18.25], to: [33.2, -22.7], y: 0, h: .02, t: .02, mat: P.trim, solid: false });
  // 窗與門
  pane(z, 'lobbyW', { panes: [4, 2] }); pane(z, 'lobbyE', { panes: [3, 2] }); pane(z, 'wc', { panes: [2, 1], glass: ['frosted', { color: '#9fb0a6', opacity: .9 }], sill: false }); pane(z, 'wash', { panes: [3, 1], glass: ['frosted', { color: '#9fb0a6', opacity: .9 }], sill: false }); pane(z, 'dine', { panes: [2, 1], glass: ['frosted', { color: '#aab6a8', opacity: .85 }] });
  z.door({ id: 'hotel.front', at: [28, 0, -7], w: 1.6, h: 2.3, double: true, style: 'glass', color: '#4a2c1a', label: '旅社大門', depth: .32, auto: 7 });
  Dr.back = z.door({ id: 'hotel.back', at: [23, 0, -27], w: 1, style: 'metal', mat: ['painted', { color: '#4a5a52' }], label: '旅社後門', depth: .32, trim: P.iron, handle: 'lever', onOpen: () => G.state.obj('hotel.back#u', 1),
    lock: { when: () => G.player.pos.z < -27, msg: '後門從裡面拉上了插銷。' } });
  const D = {}; D.wash = z.door({ id: 'hotel1.washdoor', at: [25.9, 0, -18.25], style: 'plain', color: '#6b7a6c', label: '洗衣間', depth: .2 }); D.dine = z.door({ id: 'hotel1.dinedoor', at: [29.2, 0, -18.25], style: 'porthole', color: '#5a3520', label: '旅客飯廳', depth: .2, opened: true }); D.wc = z.door({ id: 'hotel1.wcdoor', at: [24.5, 0, -16.9], rot: W, w: .8, style: 'vent', color: '#7c8a7a', label: '廁所', depth: .2 });
  D.store = z.door({ id: 'hotel1.store', at: [33.1, 0, -24.6], rot: W, w: .75, h: 1.9, style: 'plain', color: '#54402c', label: '儲藏室', depth: .2 });
  for (const [t, c, r] of [['洗衣間　非請勿入', [25.9, 2.32, -18.16], 0], ['旅客飯廳', [29.2, 2.32, -18.16], 0], ['廁　所', [24.59, 2.32, -16.9], W]]) z.box({ c, size: [t.length * .085, .13, .012], rot: r, mat: P.trim, faces: { pz: labelMat(t, { w: t.length * 62, h: 90, bg: '#d9c99c', fg: '#4a1d16' }) } });
  Object.assign(Dr, D);
}
const RISE = 7.2, Dr = {};

function lounge(z, on) {
  I.rug(z, { at: [23.2, 0, -11.5], rot: W, w: 2.6, d: 1.9, kind: 'persian', color: '#6d2a26', id: 'hotel1.rug', fold: .42 });
  z.item({ id: 'hotel1.ticketstub', name: '地毯底下的船票', at: [23.75, .004, -12.3], rot: .5, inside: 'hotel1.rug', take: false, build: flat(.13, .06, note('ferry', .13, .06, ['海燕號　單程', '民國五十年 三月'], { size: 46, top: .28 })), desc: '一張沒有剪過的船票，單程。背面用鉛筆寫著：「改天再走。」' });
  I.sofa(z, { id: 'hotel1.sofa', at: [21.62, 0, -11.5], rot: W, seats: 3, kind: 'leather', color: '#4f3020', lift: true, sit: 'hotel1.sofasit' });
  I.armchair(z, { at: [23.35, 0, -13.5], rot: -.25, kind: 'leather', color: '#5a3422', sit: 'hotel1.arm1' }); I.armchair(z, { at: [23.45, 0, -9.35], rot: PI + .3, kind: 'leather', color: '#5a3422' });
  const ct = I.coffeeTable(z, { at: [23.1, 0, -11.5], rot: W, rack: true }); I.ashtray(z, { at: ct.on(.3, .05), butts: 5 }); I.cup(z, { at: ct.on(-.32, -.08) });
  z.reading({ id: 'hotel1.evening', at: ct.on(-.02, .02, .001), rot: W + .15, title: '霧港晚報　十一月十五日', style: 'news', build: flat(.4, .29, note('news', .4, .29, ['霧　港　晚　報'], { size: 90, top: .16, bg: '#cfc8b4' })), pages: [
    '<h3>《潮汐以南》明晚首映</h3><p>啟明影業投資九十萬元之文藝鉅片，明晚八時於銀星大戲院首映。製片人高啟明表示：「觀眾要看的不是海，是名字。」</p><p>影后沈月白預定登台獻唱。現場備有監視電視，為本市戲院首創。</p>',
    '<h3>更　正</h3><p class="dim">本報十一年前刊載「黑市膠卷案」新聞一則，誤植警員姓名，謹此更正。</p><p>（火柴盒大小，排在第七版右下角，尋人啟事與白蟻廣告中間。有人用指甲在旁邊劃了一道。）</p>'] });
  const st = I.sideTable(z, { at: [21.55, 0, -13.6], lace: true }); I.radio(z, { id: 'hotel1.radio', at: st.on(), rot: W - .2, style: 'wood', brand: '海聲', on: true, vol: .22, range: 7, sound: 'radio' });
  I.floorLamp(z, { id: 'hotel1.floorlamp', at: [21.62, 0, -9.55], style: 'silk', circuit: 'hotel.1f', intensity: 5.5, distance: 6, color: '#ffc88a' });
  I.tv(z, { id: 'hotel1.tv', at: [26.05, 0, -14.85], rot: 0, circuit: 'hotel.1f' });
  I.plant(z, { at: [21.6, 0, -7.65], kind: 'rubber' }); I.plant(z, { at: [29.75, 0, -7.65], kind: 'aspidistra' }); I.umbrellaStand(z, { at: [26.55, 0, -7.5], umbrellas: 2 }); I.doormat(z, { at: [28, 0, -7.85], text: '歡迎光臨' });
  // 擦鞋機
  const sh = z.node([22.35, 0, -15.06], 0, { body: 'kinematic' }); sh.box({ at: [0, 0, 0], size: [.5, .06, .34], mat: P.iron }); sh.box({ at: [0, .06, -.06], size: [.46, .3, .2], mat: ['painted', { color: '#7a2a22' }], bevel: .02 }); sh.box({ at: [0, .36, -.1], size: [.5, .12, .12], mat: ['painted', { color: '#7a2a22' }], bevel: .02 }); sh.solid({ at: [0, 0, -.04], size: [.5, .48, .28] }); sh.plane({ c: [0, .42, -.038], size: [.34, .07], mat: labelMat('自動擦鞋　免費', { w: 340, h: 70, bg: '#ead9a8', fg: '#7a1d16' }) }); sh.cyl({ c: [.2, .5, -.1], r: .022, h: .02, seg: 14, mat: ['plain', { color: '#d8cfb4', rough: .3 }] }); sh.done();
  const br = [-.12, .12].map((x, i) => { const b = sh.child([x, .15, .1], 0, { body: 'none' }); b.cyl({ c: [0, 0, 0], r: .06, h: .2, axis: 'x', seg: 18, mat: ['fabric', { color: i ? '#8f6f45' : '#1d1712' }] }); for (let k = 0; k < 10; k++) b.box({ c: [0, Math.cos(k * .628) * .06, Math.sin(k * .628) * .06], size: [.2, .012, .012], rot: [k * .628, 0, 0], mat: ['fabric', { color: i ? '#6d5232' : '#0f0c0a' }] }); b.done(); return b; });
  let run = 0; G.updaters.add(dt => { if (run <= 0 || !G.world.isVisible('hotel1')) return; run -= dt; const k = Math.min(1, run); br[0].obj.rotation.x += dt * 19 * k; br[1].obj.rotation.x -= dt * 19 * k; if (run <= 0) sfx('switch', [22.35, .5, -15], .4); });
  z.use({ id: 'hotel1.shoes', at: [22.35, .3, -14.98], size: [.56, .56, .36], label: '自動擦鞋機', verb: '踩上去', use: () => { run = 5; sfx('switch', [22.35, .5, -15]); G.audio?.loop?.({ id: 'hotel1.shoes', name: 'hum', at: [22.35, .3, -15], zone: 'hotel1', vol: .5, range: 6 }); setTimeout(() => G.audio?.loop?.({ id: 'hotel1.shoes', name: 'hum', at: [22.35, .3, -15], zone: 'hotel1', vol: 0 })?.stop?.(), 5000); G.ui.caption(flag('hotelShoes') ? '已經夠亮了。外面還在下雨。' : '黑刷子卡著一小塊膠布。有人用膠布黏鞋底，機器把它咬了下來。'); flag('hotelShoes', 1); } });
  dress(z);
  const nb = I.noticeBoard(z, { at: [23.7, 1.78, -15.315], title: '房客須知', papers: 4 });
  z.reading({ id: 'hotel1.rules', at: [23.45, 1.73, -15.285], title: '房客須知', build: pinned(.24, .32, note('rules', .24, .32, ['房客須知', '一、房租月初收', '二、不得生火', '三、不得洗相片', '四、二十三點後', '　　請小聲唱歌'], { size: 44 })), pages: ['<h3>房客須知</h3><p>一、房租每月初一收，概不賒欠。</p><p>二、房內不得生火、煮食。</p><p>三、不得在浴室<b>沖洗相片</b>。藥水會染黃磁磚。<br><small>（這一條是後來用鋼筆加上去的。底下有人用鉛筆寫：已染。）</small></p><p>四、二十三點以後請小聲唱歌。<br><small>（這一條旁邊畫了一個高跟鞋。）</small></p><p>五、屋頂曬物，下雨請自行收回。</p>'] });
  z.item({ id: 'hotel1.board.photo', name: '開幕合照', at: nb.pin(.34, .02), rot: .05, take: false, build: B => pinned(.17, .12, artPhoto())(B), desc: '旅社開張那天，一家人站在門口。那時候東邊巷子上面還沒有雨棚，照片左上角看得到一塊天。' });
  X.posterFrame(z, { at: [32.45, 1.75, -10.515], film: 'swallow', w: .66, h: .95, lit: true, circuit: 'hotel.1f' });
}
/** 大廳的裝修：天花板木樑、簾子、紅地毯、畫、魚缸 */
function dress(z) {
  const w = ['wood', { color: '#4d3220' }]; for (const x of [24.2, 27.4]) z.box({ c: [x, C1 - .075, -11.2], size: [.17, .15, 8.1], mat: w }); for (const [x, q, l, ax] of [[21.18, -11.2, 8.2, 'z'], [25.9, -7.19, 9.4, 'x']]) z.box({ c: [x, C1 - .05, q], size: ax === 'z' ? [.07, .1, l] : [l, .1, .07], mat: w });
  I.curtains(z, { id: 'hotel1.curtW', at: [23.7, 2.62, -7.15], rot: PI, w: 2.9, h: 2.15, kind: 'velvet', color: '#5e2723', open: true }); I.curtains(z, { id: 'hotel1.curtE', at: [32.6, 2.62, -7.15], rot: PI, w: 2.5, h: 2.15, kind: 'velvet', color: '#5e2723', open: true });
  z.box({ at: [28.1, 0, -11.75], size: [1.25, .008, 6.7], mat: ['carpetplain', { color: '#6b2a26' }] }); for (const s of [-1, 1]) z.box({ at: [28.1 + s * .56, 0, -11.75], size: [.05, .0095, 6.7], mat: ['carpetplain', { color: '#a8813f' }] });
  I.picture(z, { id: 'hotel1.seapic', at: [21.15, 1.85, -11.5], rot: W, w: 1.05, h: .62, scene: 'harbor', frame: 'gilt', tilt: -.015, label: '港口的畫', onOpen: () => G.ui.caption('畫的背後是另一種壁紙，比較舊，也比較貴。有一塊長方形特別乾淨，像掛過一面很大的鏡子，或是一座佈景。') }); I.picture(z, { at: [21.15, 1.8, -13.3], rot: W, w: .42, h: .56, scene: 'portrait', frame: 'black' }); I.picture(z, { at: [21.15, 1.95, -8.45], rot: W, w: .5, h: .36, scene: 'mountain', frame: 'wood' });
  // 房價表
  z.reading({ id: 'hotel1.rates', at: [31.9, 1.78, -10.677], rot: PI, title: '房價', style: 'card', label: '房價表', build: B => { B.box({ c: [0, 0, .012], size: [.62, .8, .024], mat: P.trim2, bevel: .006 }); B.plane({ c: [0, 0, .0245], size: [.55, .73], mat: paint('hotel:rates', 460, 610, x => { x.fillStyle = '#e4d6ae'; x.fillRect(0, 0, 460, 610); print(x, '房　價', 230, 70, 60, { c: '#7a1d16' }); ['住宿　四十元', '休息　十五元', '月租　三百元', '熱水　另計', '東側　減五元'].forEach((t, i) => hand(x, t, 60, 170 + i * 88, 46, { c: INK })); }) }); }, pages: ['<h3>房　價</h3><p>住宿　四十元<br>休息　十五元<br>月租　三百元<br>熱水　另計</p><p>東側　減五元</p><p class="dim">「東側　減五元」是新寫的，墨水跟別的不一樣。去年十月以後才有。</p>'] });
  aquarium(z);
}
/** 魚缸：會游的金魚、缸底的東西 */
function aquarium(z) {
  const at = [23.72, 0, -15.06], n = z.at(at), fr = ['metal', { color: '#3a3f3d' }]; for (const x of [-.4, .4]) for (const q of [-.13, .13]) n.box({ at: [x, 0, q], size: [.035, .68, .035], mat: fr }); n.box({ at: [0, .68, 0], size: [.88, .03, .34], mat: fr }); n.box({ at: [0, .14, 0], size: [.8, .02, .3], mat: fr }); n.solid({ c: [0, .6, 0], size: [.88, 1.2, .34] });
  n.box({ at: [0, .71, 0], size: [.82, .035, .28], mat: ['sand', { color: '#b59b6a' }] }); const w = ['glass', { color: '#5f9a86', opacity: .3 }]; n.box({ at: [0, .745, 0], size: [.82, .3, .28], mat: w }); for (const x of [-.415, .415]) for (const q of [-.145, .145]) n.box({ at: [x, .71, q], size: [.02, .42, .02], mat: fr }); n.box({ at: [0, 1.12, 0], size: [.86, .035, .32], mat: fr }); const g = z.glowMat('#cfeec0', 1.5), wt = z.glowMat('#2f7560', .55); n.box({ at: [0, .745, -.132], size: [.8, .3, .006], mat: wt }); n.box({ at: [0, 1.108, 0], size: [.6, .012, .08], mat: g });
  z.light({ at: [23.72, 1.0, -14.98], color: '#9fdcb8', intensity: 2.6, distance: 3.4, circuit: 'hotel.1f', mats: [g, wt] });
  for (let i = 0; i < 6; i++) n.cyl({ at: [-.32 + i * .035, .74, -.06 + (i % 3) * .05], r: .004, r2: .001, h: .16 + (i % 3) * .05, seg: 5, rot: [.1 * Math.sin(i * 2), 0, .12 * Math.cos(i)], mat: ['fabric', { color: '#4a7a45', side: 2 }] }); for (const [x, q, r] of [[.2, -.05, .045], [.27, .03, .03], [.13, .05, .026]]) n.sphere({ c: [x, .75, q], r, scale: [1.2, .7, 1], seg: 10, mat: 'concrete' });
  { const k = n.at([-.02, .752, .07], .5); k.box({ c: [0, 0, 0], size: [.075, .008, .035], mat: ['wood', { color: '#6b5a3a' }] }); k.cyl({ c: [.06, 0, 0], r: .003, h: .06, axis: 'x', seg: 6, mat: 'brass' }); }
  const fish = [0, 1, 2].map(i => { const f = z.node([at[0], .9, at[2]], 0, { body: 'none' }), m = ['plain', { color: ['#d9602a', '#d98a3a', '#c9c4b4'][i], rough: .35, side: 2 }]; f.sphere({ c: [0, 0, 0], r: .026, scale: [1.5, .9, .55], seg: 12, mat: m }); f.extrude({ shape: [[-.03, 0], [-.075, .028], [-.066, 0], [-.075, -.028]], depth: .002, at: [0, 0, -.001], mat: m }); f.done(); return { f, a: i * 2.1, h: .9, v: .5 + i * .13 }; }); let fed = 0;
  G.updaters.add(dt => { if (!G.world.isVisible('hotel1')) return; fed = Math.max(0, fed - dt); for (const o of fish) { o.a += dt * o.v * (fed ? 2.2 : 1); const p = o.f.obj.position, h = fed ? 1.0 : .87 + Math.sin(o.a * .7) * .06, x = Math.sin(o.a) * (fed ? .1 : .3), q = Math.cos(o.a * 1.3) * .07; o.h += (h - o.h) * Math.min(1, dt * 2); p.set(at[0] + x, o.h, at[2] + q); o.f.obj.rotation.y = Math.cos(o.a) > 0 ? .25 : PI - .25; } });
  z.use({ id: 'hotel1.fish', at: [23.72, .92, -14.98], size: [.9, .46, .3], label: '魚缸', verb: '敲敲玻璃', use: () => { fed = 6; sfx('clink', [23.7, .9, -15], .35); G.ui.caption(flag('hotelFish') ? '牠們又浮上來了。大概沒有人餵過第二次。' : '三條金魚。缸底沉著一把鑰匙，木牌上寫著 204。那間房漏水漏了很久。'); flag('hotelFish', 1); } });
}
/* 舊照片：門口一排人 */
const artPhoto = () => paint('hotel:openday', 420, 300, (x, W_, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cbbf9f'); g.addColorStop(1, '#8f8063'); x.fillStyle = g; x.fillRect(0, 0, W_, H); x.fillStyle = '#5d5140'; x.fillRect(70, 40, 350, 210); x.fillStyle = '#d8ccab'; x.fillRect(190, 90, 80, 150); x.fillStyle = '#efe5c6'; x.fillRect(150, 52, 190, 30); x.fillStyle = '#4a3f30'; x.font = '700 26px serif'; x.textAlign = 'center'; x.fillText('海燕旅社', 245, 76); for (const [a, h] of [[120, 92], [165, 100], [212, 84], [250, 60], [290, 98], [338, 90]]) { x.fillStyle = '#2f281f'; x.beginPath(); x.ellipse(a, 262 - h, 11, 13, 0, 0, 7); x.fill(); x.fillRect(a - 16, 274 - h, 32, h); } x.fillStyle = 'rgba(90,60,20,.18)'; x.fillRect(0, 0, W_, H); x.strokeStyle = '#efe6cd'; x.lineWidth = 16; x.strokeRect(0, 0, W_, H); });

function desk(z) {
  // L 形櫃台：木作檯身、磨亮的檯面、可以掀起來的活動板
  const x0 = 30.35, x1 = 30.95, a = -15.3, b = -11.66, len = b - a, zc = (a + b) / 2;
  z.box({ at: [(x0 + x1) / 2 + .02, 0, zc], size: [x1 - x0 - .06, 1.0, len], mat: WOOD, solid: true }); z.box({ at: [(x0 + x1) / 2, 1.0, zc], size: [x1 - x0 + .06, .05, len + .02], mat: TOP, solid: true, bevel: .012 }); z.box({ at: [x0 + .02, 0, zc], size: [.05, .12, len], mat: P.trim });
  for (let i = 0; i < 5; i++) { const q = a + (i + .5) * len / 5; z.box({ c: [x0 + .045, .56, q], size: [.03, .72, len / 5 - .1], mat: ['wood', { color: '#7a4a2a' }], bevel: .008 }); z.box({ c: [x0 + .03, .56, q], size: [.03, .52, len / 5 - .28], mat: ['wood', { color: '#653b22' }], bevel: .008 }); } z.cyl({ c: [x0 - .1, .2, zc], r: .02, h: len - .1, axis: 'z', seg: 12, mat: 'brass' }); for (const q of [a + .2, zc, b - .2]) z.box({ c: [x0 - .04, .2, q], size: [.14, .03, .03], mat: 'brass' });
  const fl = z.hinged({ id: 'hotel1.flap', at: [(x0 + x1) / 2, 1.025, b + .02], axis: 'x', angle: -1.45, label: '櫃台活動板', verb: '掀起', build: B => { B.box({ c: [0, 0, .46], size: [.6, .045, .92], mat: TOP, solid: true, bevel: .01 }); for (const s of [-1, 1]) B.box({ c: [s * .2, .024, .02], size: [.06, .006, .08], mat: 'brass' }); }, sounds: { open: 'cabinet', close: 'cabinet', shut: 'cabinetshut' } }); fl.op.at = new THREE.Vector3(30.65, 1, -11.2); fl.op.normal = new THREE.Vector3(1, 0, 0);
  // 檯面
  const T = 1.05; I.bell(z, { id: 'hotel1.bell', at: [30.55, T, -12.55], onRing: ring }); I.bankerLamp(z, { id: 'hotel1.lamp', at: [30.72, T, -14.75], rot: -W, circuit: 'hotel.1f', intensity: 4, distance: 4 });
  z.reading({ id: 'hotel1.register', at: [30.62, T + .001, -13.45], rot: -W, title: '房客登記簿', style: 'book', label: '房客登記簿', build: B => { B.box({ at: [0, 0, 0], size: [.44, .012, .31], mat: ['leather', { color: '#3a2417' }] }); for (const s of [-1, 1]) { B.box({ at: [s * .105, .012, 0], size: [.2, .012, .285], mat: ['paper', { color: '#e6dab8' }], bevel: .004 }); B.plane({ c: [s * .105, .0245, 0], size: [.19, .275], rot: [-W, 0, 0], mat: page(s) }); } }, note: '海燕旅社的登記簿：201 江曼妮，月租兩年；203 趙子衡，《霧港晚報》攝影，房租欠三個月。', pages: [
    '<h3>月租</h3><table><tr><th>房</th><th>姓名</th><th>職業</th><th>房租</th></tr><tr><td>201</td><td>江曼妮</td><td>歌手（藍月）</td><td>清　加收共同美觀費壹百</td></tr><tr><td>202</td><td>李水生</td><td>輪機長</td><td>清　白天睡覺，勿敲</td></tr><tr><td>203</td><td>趙子衡</td><td>攝影（晚報）</td><td>欠　八月　九月　十月</td></tr><tr><td>204</td><td colspan="3">漏水，整修中</td></tr></table><p class="dim">203 一欄下面另外寫著：浴室自行改裝，水費另計。</p>',
    '<h3>十一月十六日　夜班</h3><p>20:10　大雨。通知房客收衣服，沒有人收。</p><p>21:35　203 出門，沒帶傘。走的是往上的樓梯。</p><p>22:06　樓梯有泥水。拖。</p><p>22:12　又有泥水，還是同一雙鞋。再拖。</p><p>22:14　外面很吵。戲院那邊。</p><p class="dim">最後一行寫到一半，筆在紙上停了一會兒，留下一個墨點。</p>'] });
  I.penCup(z, { at: [30.78, T, -13.05] }); I.calendar(z, { at: [32.95, 1.62, -15.32], style: 'wall', month: 11, year: 1968, day: 16, shop: '海聲電器行' });
  // 右手邊的小碟子
  const cig = z.node([30.62, T, -11.98], 0, { body: 'none' }); cig.lathe({ points: [[.001, .004], [.05, .004], [.07, .016], [.072, .018], [.05, .009], [.001, .009]], mat: ['plain', { color: '#dfe3da', rough: .15, side: 2 }] }); cig.done(); const pack = z.node([30.62, T + .012 + MODELS.cigs.rest, -11.98], .4, { body: 'none' }); MODELS.cigs.build(pack); pack.done(); pack.obj.visible = got('hotel1.gift') && !flag('hotelGone');
  z.use({ id: 'hotel1.saucer', at: [30.62, T + .03, -11.98], size: [.17, .08, .17], label: '櫃台右邊的小碟子', verb: () => G.story.hasItem('cigs') && !got('hotel1.gift') ? '放一包海燕牌' : '查看', use: () => {
    if (got('hotel1.gift')) { if (!G.story.has('calls')) { G.story.addEvidence('calls', { how: '旅社總機' }); return; } G.ui.caption(flag('hotelGone') ? '碟子裡剩一根火柴，和一張摺好的收據：「謝。」' : '菸還在碟子裡。值班室裡，有椅子挪動的聲音。'); return; } if (!G.story.hasItem('cigs')) { G.ui.caption('一只空碟子，邊緣有煙灰的痕跡。擦過，沒有擦乾淨。'); return; }
    G.story.takeItem('cigs'); G.state.obj('hotel1.gift', 1); pack.obj.visible = true; sfx('pickup', [30.6, 1, -12]); const had = G.story.has('calls'); say(had ? ['……放著就好。', '您這個人，我記住了。'] : ['……放著就好，不用叫我。', '戲院經理室，十點十三分，轉 203。四十秒。', '那位先生講電話不說「喂」，直接說「是我」。']); if (!had) setTimeout(() => G.story.addEvidence('calls', { how: '旅社總機' }), G.dev ? 60 : 9000);
  } });
  G.bus.on('zone', ({ zone, from }) => { if (from?.id === 'hotel1' && zone?.id !== 'hotel1' && got('hotel1.gift')) { flag('hotelGone', 1); pack.obj.visible = false; } });
  // 櫃台裡側的抽屜
  const drw = (k, q, w) => z.drawer({ id: 'hotel1.d' + k, at: [x1 - .005, .84, q], rot: W, size: [w, .17, .42], mat: ['wood', { color: '#6a4227' }], label: '櫃台抽屜' }), d0 = drw(0, -14.4, .7), d1 = drw(1, -13.3, .7);
  z.reading({ id: 'hotel1.awningbill', at: [-.12, -.07, -.2], parent: d0.node, inside: 'hotel1.d0', title: '雨棚工程收據', style: 'slip', label: '一疊收據', build: flat(.15, .21, note('bill', .15, .21, ['東巷雨棚', '鐵皮 四十片', '長二十二公尺', '五十六年 十月'], { size: 40 })), pages: ['<h3>東巷雨棚工程</h3><p>紅白鐵皮四十片，長二十二公尺，寬四公尺。<br>托架七組。工資另計。</p><p class="right">民國五十六年十月</p><hr><p>老闆批：每房分攤壹百元，名目寫「共同美觀費」。</p><p class="dim">背面貼著三張房客的字條，都是抱怨。203 那張寫著：「窗外只剩下鐵皮。房租應該少算。」201 那張寫著：「我本來看得到船！」</p>'] });
  z.item({ id: 'hotel1.lostglove', name: '寄放的手套', at: [.18, -.055, -.2], parent: d0.node, inside: 'hotel1.d0', take: false, build: B => { for (const s of [0, 1]) { B.box({ c: [s * .012, s * .014 - .006, s * .01], size: [.09, .013, .12], rot: [0, s * .4, 0], mat: ['fabric', { color: '#6d3a3a' }], bevel: .006 }); for (let i = 0; i < 4; i++) B.box({ c: [s * .012 - .033 + i * .022, s * .014 - .006, -.085 + s * .01], size: [.017, .012, .06], rot: [0, s * .4, 0], mat: ['fabric', { color: '#6d3a3a' }], bevel: .005 }); } }, desc: '一雙小女孩的毛線手套，標籤上寫著「203 訪客。明年來拿」。日期是去年的。' });
  z.item({ id: 'hotel1.capo', name: '戒菸保證書', at: [0, -.073, -.18], parent: d1.node, inside: 'hotel1.d1', take: false, build: flat(.16, .1, note('quit', .16, .1, ['我不抽菸了。', '再抽是小狗。'], { size: 46, top: .24 })), desc: '簽名底下蓋了一個指印，指印是咖啡色的。背面是老闆娘的字：第七張。' });
  I.stool(z, { id: 'hotel1.stool', at: [31.45, 0, -14.35], style: 'wood', h: .6 });
  // 鑰匙板與值班室
  wall(z, { ax: 'z', at: 33.4, a: -15.325, b: -10.675, bands: [[0, 1.1, P.low], [1.1, C1, P.high]], open: [door(-11.7, 0, .8)], skirt: P.trim, rail: P.trim2 });
  const rk = I.keyRack(z, { at: [33.325, 1.28, -13.75], rot: -W, rows: 2, cols: 3, first: 201, floors: false, cw: .17, ch: .21, missing: [201, 203, 204] }), K = MODELS.key203;
  z.item({ id: 'hotel1.key203', name: K.name, at: hang(rk.hook(203)), rot: [W, 0, W], label: '203 的鑰匙', build: K.build, item: 'key203', desc: '木牌上刻著一隻燕子，翅膀被手指磨平了。', inspect: { rot: K.rot }, onTake: () => say(['鑰匙記得掛回來。', '……我沒看見您，您也沒看見我。']) });
  z.reading({ id: 'hotel1.slot203', at: rk.slot(203), rot: [-.2, -W, 0], title: '留給 203 的字條', style: 'slip', build: pinned(.09, .12, note('slot203', .09, .12, ['203', '報社催稿'], { size: 40 })), pages: ['<h3>203　趙先生</h3><p>報社打來三次。</p><p>「照片六點以前要到。標題給你留著，名字也給你留著。」</p><p>老闆也找您。三個月了。</p>'] });
  z.reading({ id: 'hotel1.slot201', at: rk.slot(201), rot: [-.2, -W, 0], title: '留給 201 的明信片', style: 'card', build: pinned(.1, .13, note('slot201', .1, .13, ['曼妮收'], { size: 46, bg: '#d9cfae' })), pages: ['<p>曼妮：</p><p>妳爸的手好多了，今天又去打鐵，被我罵。</p><p>收音機買了，可是妳唱的那個時間，我們都睡了。</p><p>妳唱早一點。</p><p class="right">媽</p>'] });
  I.wallClock(z, { at: [33.325, 2.42, -13.75], rot: -W, style: 'school' });
  { const g = z.glowMat('#e8b878', .8), n = z.node([33.4, 0, -11.7], -W, { body: 'kinematic' }); n.box({ c: [0, 1.05, 0], size: [.8, 2.1, .05], mat: WOOD, solid: true }); n.box({ c: [0, 1.52, .028], size: [.56, .74, .012], mat: P.trim }); n.plane({ c: [0, 1.52, .036], size: [.5, .68], mat: g }); for (const x of [-.17, 0, .17]) n.box({ c: [x, 1.52, .04], size: [.012, .7, .01], mat: P.trim }); n.box({ c: [0, .55, .03], size: [.56, .66, .014], mat: ['wood', { color: '#6a4227' }], bevel: .006 }); n.sphere({ c: [.32, 1.02, .06], r: .028, seg: 12, mat: 'brass' }); n.plane({ c: [0, 1.97, .027], size: [.34, .1], mat: labelMat('值班室', { w: 300, h: 88, bg: '#2b2a22', fg: '#e6d9b0' }) }); n.done();
    for (const s of [-1, 1]) z.box({ at: [33.36, 0, -11.7 + s * .435], size: [.26, 2.1, .07], mat: P.trim }); z.box({ c: [33.36, 2.135, -11.7], size: [.26, .07, .94], mat: P.trim }); z.box({ c: [34, 1.3, -11.7], size: [.05, 2.6, 1.2], mat: 'black' });
    const l = z.light({ at: [32.95, 1.6, -11.7], color: '#ffc080', intensity: 3, distance: 3.4, circuit: 'hotel.1f', mats: [g] }); let k = 0;
    z.use({ id: 'hotel1.duty', at: [33.33, 1.3, -11.7], size: [.12, 1.9, .84], label: '值班室', verb: '敲門', use: () => { sfx('knock', [33.3, 1.4, -11.7]); if (G.story.hasItem('cigs') && !got('hotel1.gift')) { setTimeout(() => say(['……', '您身上有海燕牌的味道。', '放在櫃台右邊就好，不用叫我。']), 700); return; }
      const L = [['門沒鎖，是卡住了。老闆說下個月修。', '鑰匙在板子上，自己拿。'], ['屋頂的燈泡也下個月修。', '什麼都是下個月。'], ['我在算帳。算到第三個月了。', '……203 的。'], ['*裡面的燈暗了一下，又亮起來。*']][Math.min(k++, 3)]; if (k > 3) { l.set(false); setTimeout(() => l.set(true), 1500); } setTimeout(() => say(L.map(s => s.replace(/\*/g, '')), k > 3 ? '' : '值班室'), 700); } }); }
  switchboard(z);
}
const hang = p => [p[0] - .012, p[1] - .05, p[2]];
const page = s => paint('hotel:reg' + s, 380, 550, (x, a, b) => { paperBase(x, a, b, { c: '#e6dab8' }); x.strokeStyle = 'rgba(120,60,40,.35)'; for (let y = 60; y < b - 20; y += 34) { x.beginPath(); x.moveTo(14, y); x.lineTo(a - 14, y); x.stroke(); } for (const q of [70, 210]) { x.beginPath(); x.moveTo(q, 30); x.lineTo(q, b - 20); x.stroke(); } (s < 0 ? ['201 江曼妮　歌手', '202 李水生　輪機長', '203 趙子衡　晚報', '204 整修中'] : ['20:10 大雨', '21:35 203 出門', '22:06 拖地', '22:12 再拖', '22:14 外面很吵']).forEach((t, i) => hand(x, t, 24, 86 + i * 68, 28, { c: INK })); });
let rings = 0;
function ring() { const L = [['來了來了。', '……', '鑰匙在板子上，簿子自己寫。熱水要等五分鐘。'], ['我聽到了。', '這個鈴很靈，按一下就好。'], ['老闆娘睡著了。', '拜託。'], ['我在。我只是沒有站起來。']]; const l = L[Math.min(rings++, 3)]; setTimeout(() => say(l), 900); }

function switchboard(z) {
  // 小總機：三條塞繩、六個塞孔、掉牌
  const at = [32.15, 0, -15.06], n = z.node(at, 0, { body: 'kinematic' }), dk = ['wood', { color: '#3f2616' }]; n.box({ at: [0, 0, -.06], size: [.86, .72, .36], mat: dk, solid: true }); n.box({ at: [0, .72, .03], size: [.9, .035, .54], mat: TOP, solid: true, bevel: .008 }); n.box({ at: [0, .755, -.14], size: [.86, .6, .2], mat: dk, solid: true, bevel: .01 });
  const pl = paint('hotel:pbx', 760, 520, (x, a, b) => { x.fillStyle = '#17181a'; x.fillRect(0, 0, a, b); ['外線一', '外線二', '櫃台', '201', '202', '203'].forEach((t, i) => { const X_ = 130 + i % 3 * 250, Y = 110 + (i / 3 | 0) * 220; x.fillStyle = '#0a0a0b'; x.beginPath(); x.arc(X_, Y, 40, 0, 7); x.fill(); x.strokeStyle = '#b08d4c'; x.lineWidth = 12; x.stroke(); print(x, t, X_, Y + 78, 38, { c: '#e6d9b0' }); }); }, { rough: .5 }); n.plane({ c: [0, 1.055, -.039], size: [.78, .53], mat: pl }); n.done();
  const J = [[-.257, 1.208], [0, 1.208], [.257, 1.208], [-.257, .984], [0, .984], [.257, .984]], names = ['外線一', '外線二', '櫃台', '201', '202', '203'], plugM = ['plain', { color: '#6a1d18', rough: .35 }];
  const cord = z.node(at, 0, { body: 'none' }); let on = +(G.state.S.obj['hotel1.pbx'] ?? -1); const plug = z.node([at[0], .79, at[2] + .16], 0, { body: 'none' }); plug.cyl({ c: [0, 0, .035], r: .012, h: .06, axis: 'z', seg: 12, mat: plugM }); plug.cyl({ c: [0, 0, .004], r: .005, h: .02, axis: 'z', seg: 8, mat: 'brass' }); plug.done(); cord.done();
  const line = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#4a1613', roughness: .7 })); z.group.add(line);
  const place = () => { const p = on < 0 ? [at[0] - .3, .8, at[2] + .16] : [at[0] + J[on][0], J[on][1], at[2] - .036]; plug.obj.position.set(...p); plug.obj.rotation.x = on < 0 ? -W : 0; const a = new THREE.Vector3(at[0] - .1, .757, at[2] + .02), e = on < 0 ? new THREE.Vector3(p[0], p[1] - .02, p[2]) : new THREE.Vector3(p[0], p[1], p[2] + .07); line.geometry.dispose(); line.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, new THREE.Vector3((a.x + e.x) / 2, on < 0 ? .775 : Math.min(a.y, e.y) + .02, Math.max(a.z, e.z) + .12), e]), 18, .0045, 6); };
  place(); const zhaoIn = () => G.npcs?.list?.get?.('zhao')?.zone === 'room203', manIn = () => G.npcs?.list?.get?.('man')?.at === '201.bed';
  J.forEach(([x, y], i) => z.use({ id: 'hotel1.pbx' + i, at: [at[0] + x, y, at[2] - .03], size: [.16, .17, .06], label: '塞孔　' + names[i], verb: () => on === i ? '拔掉' : '接上', range: 1.6, use: () => { on = on === i ? -1 : i; G.state.obj('hotel1.pbx', on); place(); sfx('switch', at, .8, 1.3); if (on < 0) return; const w = names[i], room = [[32, 4.6, -10], [30.5, 4.6, -19], [24, 4.6, -10]][i - 3];
    if (room) { sfx('ringback', at, .5); sfx('ring', room, .5); }
    setTimeout(() => { if (on !== i) return; if (i < 2) say(i ? ['撥號音。很穩的一條線。'] : ['裡面有人在講話，很遠，聽不出是哪一國的。', '是串線。'], ''); else if (i === 2) say(['*隔著門，電話鈴和人一起嘆了口氣。'].map(s => s.slice(1)), ''); else if (i === 3) manIn() ? say(['誰啊？我臉上敷著小黃瓜。'], '201．江曼妮') : say(['響了很久。她不在房裡。'], ''); else if (i === 4) say(['我沒睡。', '……我現在沒睡了。'], '202'); else zhaoIn() ? say(['我說過了，照片天亮以前會到。', '……喂？'], '203．趙子衡') : say(['響了很久。樓上聽得到，一聲一聲的。'], ''); }, 2300); } }));
  I.officeChair(z, { id: 'hotel1.opchair', at: [32.15, 0, -14.15], turn: 2.6 });
  // 通話紀錄本：晚間的那一頁被抽走了，下一頁留著筆痕
  const pad = z.reading({ id: 'hotel1.calllog', at: [at[0] + .28, .756, at[2] + .16], rot: -.12, title: '總機通話紀錄', style: 'book', build: flat(.18, .25, note('log', .18, .25, ['十一月十六日', '19:20 201 → 藍月', '20:45 外線 → 203', '21:02 外線 → 203', '21:58 外線 → 203', '22 時起另頁'], { size: 34 })), pages: ['<h3>十一月十六日</h3><p>19:20　201 → 2846　一分十秒</p><p>20:45　外線 → 203　無人接</p><p>21:02　外線 → 203　無人接</p><p>21:58　外線 → 203　無人接</p><p>22 時起　另頁</p>', '<p class="dim">「另頁」是空白的。前面那一張撕掉了，撕得很整齊，用尺壓著撕的。</p><p class="dim">空白紙上有一點凹凸，是上一張寫字時壓出來的。</p>'] });
  z.trace({ id: 'hotel1.dent', kind: 'torch', at: [at[0] + .28, .7595, at[2] + .17], rot: [-W, 0, -.12], size: [.15, .13], evidence: 'calls', label: '壓在紙上的筆痕', desc: '22:13　1928 經理室 → 203　四十秒。', draw: (c, w, h) => { c.textAlign = 'left'; c.font = `${h * .2}px "Kaiti TC","BiauKaiTC",serif`; ['22:13', '1928 經理室', '→ 203', '四十秒'].forEach((t, i) => c.fillText(t, w * .08, h * (.24 + i * .22))); } }); void pad;
}

function alcove(z) {
  const t = I.writingTable(z, { id: 'hotel1.phonetable', at: [34.54, 0, -8.95], rot: -W, label: '電話桌抽屜' }); G.puzzles?.phone?.(z, { id: 'hotel', at: [34.5, .75, -9.2], rot: -W, style: 'desk' }); I.chair(z, { id: 'hotel1.phonechair', at: [33.85, 0, -8.95], rot: W, seat: 'leather' });
  z.reading({ id: 'hotel1.phonebook', at: [34.5, .752, -8.6], rot: -W + .1, title: '霧港市電話簿', style: 'book', label: '電話簿', build: B => { B.box({ at: [0, 0, 0], size: [.2, .035, .27], mat: ['paper', { color: '#c9b88a' }], bevel: .004 }); B.plane({ c: [0, .0355, 0], size: [.18, .25], rot: [-W, 0, 0], mat: note('pbook', .18, .25, ['霧港市', '電話號碼簿', '五十七年版'], { size: 46, bg: '#c3a65e', top: .2 }) }); }, note: '電話簿：報時台 117、霧港分局 110、藍月 2846、高公館 6062、銀星大戲院 1928、海燕旅社 3517、月白公寓 4410。戲院後台分機 427，只能從院內撥。', pages: ['<h3>常用號碼</h3><table><tr><td>報時台</td><td>117</td></tr><tr><td>霧港分局</td><td>110</td></tr><tr><td>海燕旅社</td><td>3517</td></tr></table>', '<h3>銀星街</h3><table><tr><td>銀星大戲院　總機</td><td>1928</td></tr><tr><td>　同　後台分機（院內撥）</td><td>427</td></tr><tr><td>藍月咖啡酒館</td><td>2846</td></tr><tr><td>偵探事務所</td><td>5021</td></tr></table>', '<h3>住宅</h3><table><tr><td>高啟明</td><td>6062</td></tr><tr><td>沈月白</td><td>4410</td></tr></table><p class="dim">「沈月白」三個字旁邊，有人用口紅畫了一顆星。</p>'] });
  z.item({ id: 'hotel1.phonecard', name: '抽屜裡的名片', at: [.15, t.drawers[0].floor + .003, -.18], parent: t.drawers[0].node, inside: t.drawers[0].id, take: false, build: flat(.09, .055, note('cards', .09, .055, ['周維安', '霧港分局'], { size: 40, top: .3 })), desc: '分局周維安的名片。背面寫著：「老闆，樓上鐵門請上鎖。第三次提醒。」' });
  // 體重計
  const s = z.node([30.85, 0, -7.75], 0, { body: 'kinematic' }), m = ['painted', { color: '#3f5f5a' }]; s.box({ at: [0, 0, .06], size: [.42, .09, .44], mat: P.iron, solid: true, bevel: .015 }); s.box({ at: [0, .09, .08], size: [.32, .012, .3], mat: ['plain', { color: '#23211d' }] }); s.box({ at: [0, .09, -.12], size: [.16, 1.05, .1], mat: m, solid: true, bevel: .02 }); s.cyl({ c: [0, 1.32, -.1], r: .19, h: .1, axis: 'z', seg: 36, mat: m }); s.torus({ c: [0, 1.32, -.048], r: .18, t: .012, mat: 'brass' });
  s.geom(new THREE.CircleGeometry(.172, 40), paint('hotel:scale', 380, 380, (x, w) => { x.fillStyle = '#e8dfc4'; x.fillRect(0, 0, w, w); for (let i = 0; i <= 60; i++) { const a = (-150 + i * 5) * PI / 180, r = i % 5 ? 160 : 146; x.strokeStyle = INK; x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(190 + Math.sin(a) * 174, 190 - Math.cos(a) * 174); x.lineTo(190 + Math.sin(a) * r, 190 - Math.cos(a) * r); x.stroke(); if (!(i % 10)) print(x, String(i * 2), 190 + Math.sin(a) * 120, 190 - Math.cos(a) * 120, 26, { c: INK }); } print(x, '公斤', 190, 262, 30, { c: '#7a1d16' }); }, { rough: .5 }), { c: [0, 1.32, -.049], uv: 'keep' }); s.done();
  const nd = s.child([0, 1.32, -.044], 0, { body: 'none' }); nd.box({ c: [0, .06, 0], size: [.008, .15, .002], mat: ['plain', { color: '#a3261d' }] }); nd.done(); const ang = v => -(-150 + v / 2 * 5) * PI / 180; nd.obj.rotation.z = ang(0); let q = 0, w = 0, tgt = 0; G.updaters.add(dt => { if (!G.world.isVisible('hotel1')) return; if (q > 0) { q -= dt; if (q <= 0) tgt = 0; } w += (tgt - w) * Math.min(1, dt * 3.2); nd.obj.rotation.z = ang(w + (q > 0 ? Math.sin(q * 8) * q * .5 : 0)); });
  z.use({ id: 'hotel1.scale', at: [30.85, .75, -7.75], size: [.44, 1.5, .5], label: '體重計', verb: '站上去', use: () => { tgt = 53; q = 5; sfx('clink', [30.85, .2, -7.7], .5); G.ui.caption(['五十三公斤。外套吸了水，至少有兩公斤是雨。', '還是五十三公斤。它比今晚任何人都誠實。'][flag('hotelScale') ? 1 : 0]); flag('hotelScale', 1); } });
  I.suitcase(z, { id: 'hotel1.bag', at: [32.3, 0, -10.2], rot: .1, tags: 2 }); I.box(z, { at: [33.1, 0, -10.25], rot: -.1, text: '寄放　勿動' });
  z.item({ id: 'hotel1.bagtag', name: '行李牌', at: [32.3, .205, -10.16], rot: .7, take: false, build: flat(.1, .055, note('tag', .1, .055, ['203 寄放', '抵八月房租'], { size: 40, top: .3 })), desc: '「203 寄放。抵八月房租。」皮箱裡是空的，只剩相機形狀的絨布凹槽。', });
}

function hall(z) {
  I.mirror(z, { at: [28.0, 1.6, -18.165], w: .5, h: .75, shape: 'rect', frame: 'wood', age: .7 }); I.hookRail(z, { at: [31.6, 1.68, -18.165], hooks: 5, coats: 2 });
  // 拖把與泥水：從樓梯下來、停在水桶旁
  const m = z.node([32.72, 0, -17.85], .4, { body: 'none' }); m.cyl({ c: [.1, .72, -.05], r: .013, h: 1.42, rot: [-.16, 0, .06], mat: ['wood', { color: '#a08055' }] }); for (let i = 0; i < 14; i++) m.cyl({ c: [.055 + Math.sin(i * 2.1) * .05, .07, .07 + Math.cos(i * 2.1) * .05], r: .012, r2: .005, h: .15, seg: 5, rot: [Math.cos(i) * .35, 0, Math.sin(i) * .4], mat: ['fabric', { color: '#8d8268' }] }); m.done();
  z.physical({ id: 'hotel1.bucket', at: [32.25, .135, -17.8], label: '拖地的水桶', density: 140, impact: 'metal', desc: '半桶泥水。底下沉著細細的黑砂，是屋頂上那種柏油砂。', build: B => { B.lathe({ points: [[.001, -.12], [.105, -.12], [.14, .12], [.146, .125], [.146, .118], [.108, -.112], [.001, -.112]], mat: ['metal', { color: '#7f8a88', side: 2 }] }); B.cyl({ c: [0, .01, 0], r: .12, h: .004, seg: 20, mat: ['plain', { color: '#4d4231', rough: .1 }] }); B.torus({ c: [0, .12, 0], r: .143, t: .004, rot: [.35, 0, 0], arc: PI, mat: P.iron }); B.solid({ c: [0, 0, 0], size: [.24, .25, .24], surface: 'metal' }); } });
  for (const [x, q, r] of [[33.7, -17.1, .2], [33.1, -16.75, .9], [32.4, -16.9, 1.6], [33.95, -16.6, -.3]]) z.trace({ id: 'hotel1.mud' + Math.round(x * 10), kind: 'torch', at: [x, .004, q], rot: [-W, 0, r], size: [.12, .29], label: '拖過的鞋印' });
  z.look({ id: 'hotel1.wetfloor', at: [32.6, .06, -17.3], size: [.8, .12, .6], label: '還沒乾的地板', text: ['拖過了，磚縫裡還留著泥。鞋印從樓上下來，往大門出去。', '右腳的鞋底缺了一塊。'] });
  // 第五階：鬆掉的踏板
  { const sh = F2 / 21, sd = 5.2 / 21, y = sh * 5 + .044, q = -17.6 - 4.5 * sd;
    z.item({ id: 'hotel1.lottery', name: '十一張獎券', at: [33.75, y + .004, q + .03], rot: .2, inside: 'hotel1.step5', take: false, build: B => { for (let i = 0; i < 5; i++) B.box({ c: [i * .004 - .008, .001 + i * .0016, i * .003], size: [.13, .0014, .06], rot: [0, i * .07 - .1, 0], mat: ['paper', { color: i % 2 ? '#c9a27a' : '#b9c2a0' }] }); B.plane({ c: [.008, .0086, .012], size: [.12, .05], rot: [-W, 0, .1], mat: note('lott', .12, .05, ['愛港獎券 017203'], { size: 34, top: .5, bg: '#b9c2a0' }) }); }, desc: '十一張獎券，尾數全是 203。沒有一張中。最上面那張用迴紋針夾著一張紙：「中了就修樓梯。」' });
    z.hinged({ id: 'hotel1.step5', at: [33.9, y + .022, q - .11], axis: 'x', angle: -1.15, label: '第五階', verb: '掀開鬆掉的踏板', range: 1.9, build: B => { B.box({ c: [0, 0, .115], size: [1.2, .022, .235], mat: ['wood', { color: '#7d5233' }], bevel: .004 }); for (const x of [-.5, .46]) B.cyl({ c: [x, .012, .2], r: .006, h: .004, seg: 8, mat: P.iron }); }, solid: false, sounds: { open: 'plank', close: 'plank', shut: 'wood' }, onOpen: () => G.ui.caption('第五階是壞的。底下有人藏東西。') }); }
  const nt = note('stairs', .3, .2, ['小心第五階', '下個月修'], { size: 74, top: .32, bg: '#d8c894' }); const B = z.at([33.171, 1.6, -18.6], W); pinned(.3, .2, nt)(B);
}

function toilet(z) {
  const t = I.toilet(z, { id: 'hotel1.wc', at: [22.1, 0, -17.82], style: 'low' }); I.basin(z, { id: 'hotel1.basin', at: [23.3, 0, -15.7], rot: PI }); I.mirror(z, { at: [23.3, 1.5, -15.48], rot: PI, w: .4, h: .5, frame: 'none', age: .9 });
  z.item({ id: 'hotel1.flask', name: '泡在水箱裡的酒', at: t.tank.inside(0, .05), rot: [0, .3, W], inside: t.tank.id, take: false, build: B => { B.cyl({ c: [0, 0, 0], r: .034, h: .15, seg: 18, mat: ['glass', { color: '#b8c8a0', opacity: .5 }] }); B.cyl({ c: [0, .1, 0], r: .013, h: .05, seg: 12, mat: ['glass', { color: '#b8c8a0', opacity: .5 }] }); B.cyl({ c: [0, .13, 0], r: .015, h: .018, seg: 12, mat: ['plain', { color: '#a3261d' }] }); B.box({ c: [0, 0, .031], size: [.05, .07, .012], mat: ['paper', { color: '#d8c39a' }] }); }, desc: '一瓶高粱，泡在水箱裡冰著。標籤上用鉛筆畫了刻度，每天一格，今天的那格空了兩倍。' });
  z.box({ c: [21.6, 1.05, -18.06], size: [.16, .13, .1], mat: P.iron }); z.cyl({ c: [21.6, 1.02, -17.97], r: .05, h: .1, axis: 'x', seg: 16, mat: 'paper' });
  z.look({ id: 'hotel1.graffiti', at: [22.7, 1.3, -18.16], size: [.6, .4, .04], label: '牆上的鉛筆字', text: ['「203 的水是黃的。」底下另一個人的筆跡：「那是藥水，不是我。」', '再下面，很小的字：「安靜一點，我在寫歌。」'] });
  { const c = paint('hotel:graf', 520, 300, (x) => { x.clearRect(0, 0, 520, 300); x.globalAlpha = .75; hand(x, '203 的水是黃的', 30, 70, 44, { c: '#3a3f3c' }); hand(x, '那是藥水，不是我', 60, 150, 40, { c: '#3d4a63' }); hand(x, '安靜一點，我在寫歌', 90, 220, 26, { c: '#6a2f3a' }); }, { transparent: true }); z.plane({ c: [22.7, 1.32, -18.168], size: [.55, .32], mat: c }); }
  const g = I.bulb(z, { at: [22.8, C1, -16.8], drop: .5, circuit: 'hotel.1f', intensity: 3.6, distance: 5 }); z.toggle({ id: 'hotel1.swwc', at: [24.42, 1.25, -16.2], rot: -W, lights: [g.light] });
}

function laundry(z) {
  X.boiler(z, { id: 'hotel1.boiler', at: [22.05, 0, -19.35], rot: W });
  const k = I.kitchen(z, { id: 'hotel1.tub', at: [21.46, 0, -22.3], rot: W, units: ['sink', 'open'], tile: '#a9bcb2', sink: 'steel', color: '#6d7d74' }); void k;
  const t = I.longTable(z, { at: [26.35, 0, -23.2], rot: -W, w: 2.1, d: .75, shelf: true }); const B = z.at([26.35, .765, -23.2], -W); B.box({ at: [0, 0, 0], size: [1.9, .02, .68], mat: ['fabric', { color: '#cfc7b2' }], bevel: .008 });
  for (const [x, q, n] of [[-.7, -.08, 6], [-.3, -.1, 4]]) for (let i = 0; i < n; i++) B.box({ at: [x + (i % 3) * .006, .02 + i * .032, q], size: [.34, .03, .4], rot: (i % 2) * .05, mat: ['fabric', { color: i % 3 ? '#d6d1c2' : '#c6bfae' }], bevel: .012 });
  // 熨斗
  z.use({ id: 'hotel1.iron', at: B.world([.45, .02, .02]).toArray(), rot: -W + .5, build: N => { N.extrude({ shape: [[-.055, -.1], [.055, -.1], [.05, .03], [0, .12], [-.05, .03]], depth: .05, rot: [-W, 0, 0], at: [0, 0, 0], mat: ['metal', { color: '#8a8f90', rough: .25 }] }); N.box({ c: [0, .105, .02], size: [.028, .028, .13], mat: ['wood', { color: '#23150d' }], bevel: .01 }); for (const s of [-1, 1]) N.box({ c: [0, .07, .02 + s * .05], size: [.016, .06, .016], mat: P.iron }); N.solid({ c: [0, .06, 0], size: [.11, .12, .22], surface: 'metal' }); }, label: '熨斗', verb: '摸一下', use: () => { sfx('steam', [26.4, .9, -23.6], .5); G.ui.caption('還是溫的。底下的床單燙出一個船形的印子，沒有人把它拿起來。'); } });
  X.shelf(z, { at: [24.3, 0, -18.6], w: 1.5, h: 1.8, d: .4, fill: 'boxes', seed: 4 }); I.wastebasket(z, { at: [26.65, 0, -21.6], papers: 0 });
  // 曬衣繩上的枕頭套
  for (const [x, i] of [[24, 0], [24.55, 1], [25.1, 2]]) { const s = z.at([x, 2.12, -25.1], .06 * (i - 1)); s.box({ c: [0, -.32, 0], size: [.44, .62, .012], mat: ['fabric', { color: ['#d2ccba', '#c8c2b2', '#d8d3c4'][i], side: 2 }], bevel: .005 }); for (const q of [-.17, .17]) s.box({ c: [q, .0, 0], size: [.012, .07, .02], mat: ['wood', { color: '#b98a54' }] }); } z.cyl({ c: [24.1, 2.12, -25.1], r: .004, h: 5.8, axis: 'x', seg: 6, mat: P.iron });
  z.look({ id: 'hotel1.pillow', at: [25.1, 1.8, -25.1], size: [.46, .6, .06], label: '枕頭套', verb: '翻過來看', text: ['203 的。洗過了，黃色的藥水漬還在，形狀像一座島。', '枕頭套縫線裡夾著一根很長的捲髮。繡著 201。'] });
  z.item({ id: 'hotel1.laundrybill', name: '洗衣單', at: B.world([.78, .023, -.12]).toArray(), rot: -W + .2, take: false, build: flat(.13, .18, note('wash', .13, .18, ['201 洗衣', '淺色風衣 一件', '急件 明早', '不要用熨斗'], { size: 36 })), desc: '「201。淺色風衣一件，急件，明早要。溼透了，不要用熨斗，會縮。」風衣還沒有送下來。' });
  const f = [27.05 - .075, 1.55, -19.5]; X.fusePanel(z, { at: f, rot: -W }); const q = z.at(f, -W);
  [['一樓', 'hotel.1f'], ['二樓', 'hotel.2f'], ['招牌', 'hotel.sign']].forEach(([n, c], i) => { const y = .26 - i * .26, p = q.world([-.05, y, .055]).toArray(); z.toggle({ id: 'hotel1.fuse' + i, at: p, rot: -W, style: 'breaker', circuit: c, label: n + '總開關' }); q.plane({ c: [.16, y, .052], size: [.2, .09], mat: labelMat(n, { w: 180, h: 80, bg: '#d9cfae', fg: '#2a1d12' }) }); });
  I.crate(z, { id: 'hotel1.crate', at: [21.7, 0, -25.9], physical: true, text: '肥皂' }); I.crate(z, { id: 'hotel1.crate2', at: [22.05, .47, -26.2], text: '肥皂' });
  const l1 = I.fluorescent(z, { at: [24.2, C1, -22], l: 1.2, tubes: 1, bad: true, circuit: 'hotel.1f', intensity: 6.5, distance: 9 }); z.toggle({ id: 'hotel1.swwash', at: [25.2, 1.25, -18.33], rot: PI, lights: [l1.light] });
  z.look({ id: 'hotel1.bolt', at: [23.62, 1.35, -26.84], size: [.2, .5, .05], label: '門邊的字條', text: ['「後門晚上十點上栓。誰沒帶鑰匙，請走前面，前面不關。」'] }); pinned(.18, .24, note('bolt', .18, .24, ['後門', '晚上十點', '上栓'], { size: 80, top: .24 }))(z.at([23.75, 1.4, -26.85]));
}

function dining(z) {
  const k = I.kitchen(z, { id: 'hotel1.kit', at: [29.7, 0, -26.52], units: ['doors', 'sink', 'open'], splash: false, tile: '#b7b59c', color: '#6f8272' }); I.stove(z, { id: 'hotel1.stove', at: [28.75, .84, -26.55], style: 'table', burners: 2, lit: [0] }); I.kettle(z, { at: [28.6, .975, -26.55] });
  z.item({ id: 'hotel1.noodles', name: '一碗冷掉的麵', at: [31.05, .88, -26.5], take: false, build: B => { B.lathe({ points: [[.001, -.035], [.04, -.035], [.045, -.03], [.085, .03], [.088, .034], [.08, .03], [.04, -.022], [.001, -.022]], mat: ['plain', { color: '#dfe3da', rough: .2, side: 2 }] }); B.cyl({ c: [0, .01, 0], r: .068, h: .004, seg: 22, mat: ['plain', { color: '#9b7b45', rough: .2 }] }); for (let i = 0; i < 9; i++) B.torus({ c: [Math.cos(i * 2.4) * .025, .013, Math.sin(i * 2.4) * .025], r: .02 + i * .002, t: .003, seg: 5, steps: 14, rot: [W, 0, 0], mat: ['plain', { color: '#dcc58e' }] }); for (const s of [-1, 1]) B.cyl({ c: [.02 + s * .006, .045, 0], r: .003, h: .23, axis: 'x', rot: [0, .2, W], seg: 6, mat: 'wood' }); }, desc: '麵泡得很脹。碗底壓著字條：「203，趁熱。」字條下面還有一張，日期是昨天。' });
  I.fridge(z, { id: 'hotel1.fridge', at: [32.62, 0, -26.45], food: true, color: '#c9cdbd' });
  for (const [x, q, n] of [[28.9, -23.2, 1], [31.3, -21.6, 2]]) { I.diningTable(z, { at: [x, 0, q], w: 1.2, d: .8, cloth: n > 1 ? '#8a9a86' : undefined }); I.chair(z, { id: 'hotel1.dc' + n, at: [x - .3, 0, q + .72], rot: PI, sit: n > 1 ? 'hotel1.dsit' : undefined }); I.chair(z, { at: [x + .3, 0, q - .72], rot: 0 }); }
  I.teaSet(z, { at: [31.3, .77, -21.6], cups: 2 }); I.thermos(z, { id: 'hotel1.thermos', at: [28.55, .765, -23.35], physical: true });
  z.reading({ id: 'hotel1.menu', at: [27.128, 1.6, -21.2], rot: W, title: '早餐', style: 'card', build: B => { B.box({ c: [0, 0, .012], size: [.7, .9, .024], mat: P.trim2, bevel: .006 }); B.plane({ c: [0, 0, .0245], size: [.62, .82], mat: paint('hotel:menu', 480, 640, x => { x.fillStyle = '#24312c'; x.fillRect(0, 0, 480, 640); ['早　餐', '稀飯　醬瓜', '荷包蛋　一人一個', '豆漿', '', '六點到八點', '過時不候'].forEach((t, i) => hand(x, t, 240, 80 + i * 82, i ? 44 : 64, { c: '#dfe3d6', a: 'center' })); }) }); }, pages: ['<h3>早餐</h3><p>稀飯　醬瓜　豆漿</p><p>荷包蛋　<b>一人一個</b></p><p>六點到八點，過時不候</p><p class="dim">「一人一個」是後來用粉筆描粗的。旁邊有另一個人的字：「我早上唱不起來，留一個。201」</p>'] });
  z.item({ id: 'hotel1.egg', name: '留給 201 的蛋', at: [31.55, .795, -21.35], take: false, build: B => { B.lathe({ points: [[.001, -.012], [.07, -.012], [.1, .008], [.102, .01], [.07, -.006], [.001, -.006]], mat: ['plain', { color: '#dfe3da', rough: .15, side: 2 }] }); B.sphere({ c: [0, -.004, 0], r: .05, scale: [1, .12, .9], mat: ['plain', { color: '#efeadb' }] }); B.sphere({ c: [.006, .004, 0], r: .018, scale: [1, .6, 1], mat: ['plain', { color: '#d99a2c', rough: .3 }] }); }, desc: '一顆荷包蛋，用碗蓋著放到現在。盤子邊壓著一張票根：藍月，前排，十一月十六日。送票的人自己沒有去。' });
  const l = I.pendant(z, { id: 'hotel1.dinelamp', at: [31.3, C1, -21.6], drop: 1.35, style: 'enamel', pull: true, circuit: 'hotel.1f', intensity: 6.5, distance: 6.5 }); void l; const l2 = I.pendant(z, { at: [28.9, C1, -23.4], drop: 1.2, style: 'enamel', circuit: 'hotel.1f', on: false, intensity: 6, distance: 6.5 }); z.toggle({ id: 'hotel1.swdine', at: [28.4, 1.25, -18.33], rot: PI, on: false, lights: [l2.light] });
  void k; I.wallCupboard(z, { id: 'hotel1.cup', at: [27.13, 1.45, -24.7], rot: W, shelves: 2 });
}

function store(z) {
  // 樓梯下的儲藏室：沒有燈，越往裡越矮
  const S = (x, q, r, i) => I.suitcase(z, { at: [x, i * .195, q], rot: r, tags: 1, color: ['#5b3a22', '#3e4a45', '#6b2f2a'][i % 3] }); S(34.45, -26.3, W, 0); S(34.45, -26.28, W + .06, 1); S(34.42, -26.3, W - .05, 2);
  const c = I.suitcase(z, { id: 'hotel1.lost', at: [34.45, 0, -25.4], rot: -W, tags: 3 }); z.item({ id: 'hotel1.weddingpair', name: '兩張結婚照', at: c.inside(.05, 0).map((v, i) => v + (i === 1 ? .006 : 0)), rot: .3, inside: 'hotel1.lost', take: false, build: flat(.16, .11, artPhoto()), desc: '同一位新郎，兩位新娘。皮箱上的名字被刮掉了，地址寫著「不必寄回」。' });
  z.box({ at: [33.36, 0, -26.3], size: [.05, 1.1, .9], rot: [0, 0, -.12], mat: ['wood', { color: '#54402c' }] }); z.look({ id: 'hotel1.oldsign', at: [33.42, .6, -26.3], size: [.1, 1, .9], label: '舊招牌', text: ['「海燕旅社　附設照相館」。照相館三個字，被油漆蓋掉了，沒有蓋完。', '背面還釘著價目表：全家福一張，八角。'] });
  { const q = z.at([33.41, .58, -26.3], [0, W, 0]); q.at([0, 0, 0], [-.12, 0, 0]).plane({ c: [0, 0, .012], size: [.8, .3], mat: labelMat('海燕旅社　附設照相館', { w: 640, h: 200, bg: '#4a5a4c', fg: '#d8c894', size: 54 }) }); }
  I.crate(z, { id: 'hotel1.box', at: [33.6, 0, -23.2], physical: true, text: '聖誕燈' }); z.box({ at: [34.3, 0, -23.35], size: [.7, .9, .32], mat: ['wood', { color: '#4a3524' }], solid: true }); I.books(z, { at: [34.2, .9, -23.35], n: 5 });
  // 最裡面：蹲下爬進去才看得到
  z.reading({ id: 'hotel1.tin', at: [34.15, .003, -20.35], rot: .5, title: '餅乾盒裡的相片簿', style: 'book', label: '生鏽的餅乾盒', verb: '打開', build: B => { B.box({ at: [0, 0, 0], size: [.24, .07, .17], mat: ['rust', { color: '#7a5a3a' }], bevel: .012 }); B.box({ at: [0, .068, 0], size: [.25, .02, .18], mat: ['painted', { color: '#8c3a2a' }], bevel: .008 }); }, pages: ['<h3>民國十七年</h3><p>銀星大戲院開幕那天，從這裡的屋頂拍的。兩座塔，中間是一條還沒有鋪好的路。</p><p>相紙背面寫著：「阿爸扛機器，我扛腳架。屋頂西南角，那裡的牆最矮，腳架站得穩。」</p>', '<h3>民國二十年</h3><p>同一個角度，北邊的塔窗子全暗了。</p><p>「阿爸說不要再拍那一邊。」</p>'], note: '旅社早年附設照相館。老闆的父親在屋頂西南角拍過銀星大戲院，那裡的矮牆最適合架腳架。' });
  z.look({ id: 'hotel1.understep', at: [33.9, 1.15, -20.9], size: [.9, .5, .3], label: '樓梯底面', verb: '往上看', text: ['踏板背面用粉筆寫著日期。第五階的日期最多，每個月都有一個，都寫著「下個月」。'] });
}

export function build() {
  const z = new Zone(ZONES.hotel1); z.circuit = undefined;
  structure(z); lounge(z); desk(z); alcove(z); hall(z); toilet(z); laundry(z); dining(z); store(z);
  // 燈與開關
  const c = 'hotel.1f', a = I.pendant(z, { at: [25.2, C1, -9.6], drop: .75, style: 'globe', circuit: c, intensity: 5.5, distance: 8, color: '#ffc584' }), b = I.pendant(z, { at: [28, C1, -12.6], drop: .75, style: 'globe', circuit: c, intensity: 6.5, distance: 8.5, color: '#ffc584' }), h = I.fluorescent(z, { at: [30.6, C1, -16.9], l: 1.2, tubes: 1, circuit: c, intensity: 4.2, distance: 7 }), s = I.sconce(z, { at: [33.325, 2.05, -14.75], rot: -W, style: 'glass', circuit: c, intensity: 3.2, distance: 4.5 });
  z.toggle({ id: 'hotel1.sw', at: [30.26, 1.3, -10.6], rot: -W, lights: [a.light, b.light] }); z.toggle({ id: 'hotel1.swhall', at: [31.1, 1.3, -15.485], rot: PI, lights: [h.light] }); z.toggle({ id: 'hotel1.swdesk', at: [33.315, 1.3, -12.55], rot: -W, lights: [s.light] });
  I.ceilingFan(z, { id: 'hotel1.fan', at: [23.6, C1, -11.6], drop: .8, on: true, speed: .5 });
  z.light({ at: [23.7, 1.9, -6.3], color: '#ff7a58', intensity: 5, distance: 6, circuit: 'hotel.sign', flicker: .15 });       // 招牌的紅光從前窗滲進來
  z.nav({ 'hotel1.in': [28, 0, -8.7], 'hotel1.hall': [28.4, 0, -16.8], 'hotel1.hallE': [32, 0, -16.6], 'hotel1.hallW': [25.9, 0, -16.8], 'hotel1.wash': [25.4, 0, -19.9], 'hotel1.wash2': [23.6, 0, -23.6], 'hotel1.back': [23, 0, -25.6], 'hotel1.dine': [29.2, 0, -19.6], 'hotel1.dine2': [30.1, 0, -24.9], 'hotel1.storein': [33.75, 0, -24.6], 'hotel1.wcin': [23.4, 0, -16.9], 'hotel1.lounge': [24.7, 0, -11.4], 'hotel1.gate': [29.8, 0, -11.2], 'hotel1.deskS': [31.7, 0, -11.3], 'hotel1.phone': [32.7, 0, -8.8] }, [
    ['p.hotelFront', 'hotel1.in', 'hotel.front'], ['hotel1.in', 'hotel.lobby'], ['hotel.lobby', 'hotel1.hall'], ['hotel.lobby', 'hotel1.lounge'], ['hotel.lobby', 'hotel1.gate'], ['hotel1.in', 'hotel1.gate'], ['hotel1.gate', 'hotel1.hall'], ['hotel1.gate', 'hotel1.deskS', 'hotel1.flap'], ['hotel1.deskS', 'hotel.desk'], ['hotel1.in', 'hotel1.phone'], ['hotel1.hall', 'hotel1.hallE'], ['hotel1.hallE', 'hotel.stair'], ['hotel1.hall', 'hotel1.hallW'], ['hotel1.hallW', 'hotel1.wcin', 'hotel1.wcdoor'], ['hotel1.hallW', 'hotel1.wash', 'hotel1.washdoor'], ['hotel1.wash', 'hotel1.wash2'], ['hotel1.wash2', 'hotel1.back'], ['hotel1.back', 'p.hotelBack', 'hotel.back'], ['hotel1.hall', 'hotel1.dine', 'hotel1.dinedoor'], ['hotel1.dine', 'hotel1.dine2'], ['hotel1.dine2', 'hotel1.storein', 'hotel1.store'], ['hotel.stair', 'hotel2.stair']]);
  z.finish();
  rooms(z, [{ rect: [21, -18.25, 24.5, -15.4], y: [0, 3.4], doors: [Dr.wc] }, { rect: [21, -27, 27.05, -18.25], y: [0, 3.4], doors: [Dr.wash, Dr.back] }, { rect: [27.05, -27, 33.1, -18.25], y: [0, 3.4], doors: [Dr.dine, Dr.store] }, { rect: [33.1, -27, 35, -18.3], y: [0, 1.95], doors: [Dr.store] }]);
}
