// 海燕旅社屋頂：曬衣場、水塔、樓梯間小屋、西南角的三腳架痕（趙子衡真正的機位），以及二樓後平台。
import { G } from '../../core/g.js';
import { Zone } from '../../world/kit.js';
import { ZONES, PHOTO } from '../../world/layout.js';
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { paint } from '../../props/models.js';
import { PAINT as P, RF, PI } from './common.js';
import { pinned } from './ground.js';
import { HUT, LOW } from './shell.js';

const W = PI / 2, Y = RF, [CX, , CZ] = PHOTO.camera;

/** 曬衣繩與濕床單；一條可以撥開 */
function laundry(z) {
  const m = ['metal', { color: '#5b6461' }], y = Y + 2.02, rows = [-16.1, -18.3], x0 = 23, x1 = 29.6;
  for (const q of rows) { for (const x of [x0, x1]) { z.cyl({ at: [x, Y, q], r: .03, h: 2.1, seg: 10, mat: m, solid: true }); z.box({ at: [x, Y, q], size: [.3, .1, .3], mat: ['concrete', { color: '#7d7b72' }] }); } z.cyl({ c: [(x0 + x1) / 2, y, q], r: .004, h: x1 - x0, axis: 'x', seg: 5, mat: ['fabric', { color: '#a8a08a' }] }); }
  const sheet = (B, w, h, c, seed = 1) => { const n = 9; for (let i = 0; i < n; i++) B.box({ c: [-w / 2 + (i + .5) * w / n, -h / 2, Math.sin(i * 1.7 + seed) * .035], size: [w / n + .012, h - (i % 2) * .03, .01], rot: [0, Math.cos(i * 1.7 + seed) * .32, 0], mat: ['fabric', { color: c, side: 2, rough: .6 }] }); for (const s of [-1, 0, 1]) B.box({ c: [s * w * .44, .012, 0], size: [.014, .08, .024], mat: ['wood', { color: '#b98a54' }] }); };
  for (const [x, q, w, h, c, s] of [[24.1, rows[0], 1.7, 1.5, '#a9a797', 1], [28.5, rows[0], 1.6, 1.45, '#b3ae9b', 2], [24.4, rows[1], 1.5, 1.35, '#9fa39a', 5], [26.9, rows[1], 1.2, .85, '#8d5f5a', 3]]) sheet(z.at([x, y - .01, q]), w, h, c, s);
  z.slide({ id: 'hotelroof.sheet', at: [26.35, y - .01, rows[0]], by: [1.05, 0, 0], squash: .35, solid: false, label: '濕透的床單', verb: '撥開', back: '拉回去', build: N => sheet(N, 1.7, 1.5, '#b7b3a3', 4), sounds: { open: 'cloth', close: 'cloth' } });
  z.item({ id: 'hotelroof.sock', name: '一隻童襪', at: [28.95, y - .1, rows[1]], take: false, build: B => { B.box({ c: [0, .02, 0], size: [.05, .1, .012], mat: ['fabric', { color: '#d9d4c4' }], bevel: .004 }); B.box({ c: [.02, -.035, 0], size: [.09, .045, .012], mat: ['fabric', { color: '#d9d4c4' }], bevel: .004 }); B.box({ c: [0, .055, 0], size: [.052, .014, .014], mat: ['fabric', { color: '#a3322c' }] }); B.box({ c: [0, .085, 0], size: [.012, .05, .02], mat: ['wood', { color: '#b98a54' }] }); }, desc: '只有一隻。洗得發薄，夾子夾得很牢。旅社現在沒有住小孩。' });
  { const n = z.at([24.9, Y, -17.3], .4); n.lathe({ points: [[.001, .01], [.2, .01], [.27, .2], [.285, .21], [.27, .205], [.2, .03], [.001, .03]], mat: ['plain', { color: '#3f6f7a', rough: .4, side: 2 }] }); n.cyl({ at: [0, .12, 0], r: .235, h: .004, seg: 24, mat: ['plain', { color: '#232b2c', rough: .06 }] }); }
  z.look({ id: 'hotelroof.basin', at: [24.9, Y + .14, -17.3], size: [.56, .28, .56], label: '洗衣盆', text: ['積了半盆雨水。盆底壓著一張字條，字都暈開了：「203 的床單，自己收。」', '水面上漂著一根火柴。'] });
}

/** 西南角：腳架痕、底片盒、菸蒂。女兒牆在這裡最矮 */
function corner(z) {
  const g = paint('hotel:tripod', 512, 512, (x) => { x.clearRect(0, 0, 512, 512); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .5, cx = 256 + Math.sin(a) * 178, cy = 256 + Math.cos(a) * 178; for (const [r, c] of [[34, 'rgba(20,18,15,.35)'], [22, 'rgba(12,11,9,.85)']]) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } x.strokeStyle = 'rgba(190,180,150,.35)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, 29, .4, 2.6); x.stroke(); } }, { blend: true, rough: .3 });
  z.plane({ c: [CX + .28, Y + .005, CZ], size: [.98, .98], rot: [-W, 0, 0], mat: g });
  z.look({ id: 'hotelroof.marks', at: [CX + .28, Y + .03, CZ], size: [.95, .06, .95], label: '柏油上的三個凹痕', text: ['三個圓點，排成一個三角形。壓得很深，水積在裡面。', '一隻腳離矮牆只有一個手掌寬。站在這裡的人，手肘可以靠在牆上。'], tools: { magnifier: '橡皮墊的紋路。中間有一個小小的「P」字。', camera: '從這裡，正好越過雨棚的邊緣。' }, note: '海燕旅社屋頂西南角，柏油上有三個腳架壓出來的凹痕。' });
  z.item({ id: 'hotelroof.filmbox', name: '壓扁的底片盒', at: [CX + .62, Y + .022, CZ + .74], rot: .7, take: false, build: B => { B.box({ c: [0, 0, 0], size: [.075, .035, .045], mat: ['paper', { color: '#c79a2c' }], bevel: .003 }); B.box({ c: [.0, .0, .0232], size: [.06, .02, .001], mat: ['plain', { color: '#8c2a22' }] }); B.box({ c: [.046, -.006, .0], size: [.02, .002, .04], rot: [0, 0, -.5], mat: ['paper', { color: '#c79a2c' }] }); }, desc: '高感光度，三十六張。盒蓋不見了。內側用鉛筆寫著：「推一檔，八分之一秒，靠牆。」', inspect: { rot: [.3, 2.8, 0] } });
  for (let i = 0; i < 5; i++) { const n = z.at([CX - .1 + Math.sin(i * 2.3) * .22, Y + .008, CZ + .62 + Math.cos(i * 1.9) * .16], i * 1.3); n.cyl({ c: [0, 0, 0], r: .004, h: .026, axis: 'x', seg: 8, mat: ['paper', { color: '#d8cdb0' }] }); n.cyl({ c: [.018, 0, 0], r: .0042, h: .012, axis: 'x', seg: 8, mat: ['paper', { color: '#b57a3c' }] }); }
  z.look({ id: 'hotelroof.butts', at: [CX - .1, Y + .03, CZ + .62], size: [.55, .06, .42], label: '五根菸蒂', text: ['海燕牌，五根。最早的一根泡爛了，最後一根只抽了兩口。', '他等了很久。然後有什麼事讓他把菸丟掉，用兩隻手。'] });
  z.trace({ id: 'hotelroof.sleeve', kind: 'torch', at: [21.155, Y + .46, CZ - .55], rot: [0, W, 0], size: [.42, .16], label: '矮牆上的擦痕', desc: '青苔被袖子磨掉了一段，高度剛好是一個人的手肘。' });
}

/* 掛在小屋與水塔之間的東西、可以坐的地方 */
function clutter(z) {
  X.waterTank(z, { at: [32.9, Y, -12.2] }); X.valve(z, { id: 'hotelroof.valve', at: [31.62, Y + .85, -12.2], rot: -W, r: .1, label: '水塔的閥門', open: true, onTurn: o => G.ui.caption(o ? '管子裡咕嚕一聲。樓下有人說：「有水了！」' : '水聲停了。過一會兒，樓下某個房間傳出一句很響的罵聲。') });
  z.cyl({ at: [31.62, Y, -12.2], r: .025, h: .85, seg: 10, mat: P.iron }); z.look({ id: 'hotelroof.tank', at: [32.9, Y + 1.3, -11.05], size: [1.6, 1.6, .2], label: '水塔', text: ['水泥腳上刻著一排身高記號。最高的一道旁邊寫著「阿爸」，最矮的那道沒有名字。', '最後一次加記號，是民國四十八年。'] });
  X.antenna(z, { at: [33.9, Y, -8.4], h: 2.8 }); X.ventilator(z, { at: [30.6, Y, -9], r: .28, h: .9, speed: 1.2 }); X.chimney(z, { at: [29.7, Y, -26.1], h: 1.9, smoke: true });
  for (const [x, q, w, d, s] of [[24.6, -12.8, 2.2, 1.3, 1], [28.9, -20.9, 2.6, 1.6, 2], [22.6, -20.4, 1.7, 1.1, 3], [31.2, -15.2, 1.5, 1, 4], [26.8, -8.6, 1.6, .9, 5]]) X.puddle(z, { at: [x, Y + .004, q], w, d, seed: s });
  // 竹椅與罐頭菸灰缸：房客乘涼的地方
  I.chair(z, { id: 'hotelroof.chair', at: [29.1, Y, -10.4], rot: PI - .4, seat: 'wood', sit: 'hotelroof.sit' }); I.crate(z, { id: 'hotelroof.crate', at: [28.35, Y, -10.1], physical: true, text: '汽水' });
  z.item({ id: 'hotelroof.can', name: '當菸灰缸的罐頭', at: [28.35, Y + .51, -10.1], take: false, build: B => { B.cyl({ c: [0, 0, 0], r: .038, h: .09, seg: 18, mat: ['metal', { color: '#a9a49a' }] }); B.cyl({ c: [0, 0, 0], r: .0386, h: .05, seg: 18, mat: ['paper', { color: '#3f7a5a' }] }); for (let i = 0; i < 4; i++) B.cyl({ c: [Math.cos(i * 1.7) * .02, .045, Math.sin(i * 1.7) * .02], r: .004, h: .03, seg: 6, rot: [.4 * Math.sin(i), 0, .4 * Math.cos(i)], mat: ['paper', { color: i ? '#d8cdb0' : '#c58a7a' }] }); }, desc: '裡面有兩種菸蒂。一種沾著口紅，深紅色；另一種被咬得很扁。她們坐在這裡聊過天，沒有一起下樓。' });
  // 看得見的招牌背面與霧港
  z.look({ id: 'hotelroof.view', at: [21, Y + 1.55, -15.4], size: [.4, .9, 1.8], label: '東巷對面', verb: '眺望', text: ['銀星大戲院的東牆。放映間那扇窗亮著，窗裡有一面掛鐘。', '雨棚在腳底下，像一條紅白相間的河。河的那一邊，巷子看得一清二楚。', '貓道的燈還亮著。戲院裡的人今晚都沒有回家。'], range: 3 });
  { const n = z.at([26.6, Y, -21.6], .3); for (let i = 0; i < 3; i++) n.box({ at: [i * .02, i * .1, 0], size: [.4, .1, .2], mat: 'brick' }); } z.look({ id: 'hotelroof.bricks', at: [26.6, Y + .2, -21.6], size: [.5, .4, .3], label: '幾塊磚', text: ['底下壓著一塊油布，油布底下是一疊曬壞的相紙。全黑的。', '最上面一張寫著：「阿爸教的第一課：先蓋鏡頭蓋。」'] });
  z.reading({ id: 'hotelroof.chalk', at: [HUT.x0 - .075, Y + 1.5, -21.3], rot: -W, title: '粉筆字', style: 'paper', label: '小屋牆上的粉筆字', build: pinned(.62, .4, paint('hotel:chalk', 620, 400, (x, w, h) => { x.fillStyle = '#6f6b5d'; x.fillRect(0, 0, w, h); x.font = '700 58px "Kaiti TC","BiauKaiTC",serif'; x.fillStyle = 'rgba(230,226,210,.8)'; x.textAlign = 'left'; ['曬衣時間', '201 早上', '203 不准', '屋頂門　修'].forEach((t, i) => x.fillText(t, 40, 90 + i * 86)); }, { rough: .95 })), pages: ['<h3>曬衣時間</h3><p>201　早上<br>202　隨便（反正他在睡）<br>203　<b>不准</b>。藥水味。</p><p>屋頂門的門栓　修。<br><small>（「修」字下面，每個月加一條線，已經六條。）</small></p>'] });
}

function hut(z) {
  // 小屋：樓梯上來的地方
  z.door({ id: 'hotel.roofdoor', at: [HUT.x0, Y, -23.4], rot: W, w: .9, style: 'metal', mat: ['rust', { color: '#7a4f38' }], label: '屋頂鐵門', depth: .16, trim: P.ironRust, handle: 'lever', sounds: { open: 'metaldoor' } });
  z.look({ id: 'hotelroof.bolt', at: [HUT.x0 + .1, Y + 1.25, -22.84], size: [.08, .24, .16], label: '斷掉的門栓', text: ['斷口是舊的，已經生鏽。鎖頭還好好地鎖在斷掉的那一半上。', '有人在旁邊刻了一行字：「請隨手關門，反正關不住。」'] }); z.box({ c: [HUT.x0 + .085, Y + 1.25, -22.84], size: [.03, .06, .14], mat: P.ironRust }); z.box({ c: [HUT.x0 + .1, Y + 1.19, -22.86], size: [.03, .06, .05], mat: 'brass' });
  X.cageLamp(z, { at: [HUT.x0 - .07, Y + 2.02, -22.55], rot: -W, wall: true, circuit: 'hotel.2f', intensity: 9, distance: 9, color: '#ffc27e', flicker: .25 });
  I.bulb(z, { at: [33.85, 9.0, -21.6], drop: .35, circuit: 'hotel.2f', intensity: 5, distance: 5, color: '#ffb878' });
  z.look({ id: 'hotelroof.hutmarks', at: [34.3, Y + 1, -23.9], size: [.8, 1, .1], label: '牆上的刻痕', text: ['一排「正」字。數的是下雨天。', '今晚還沒有人來刻。'] });
}

/** 二樓後平台：走廊窗外 */
function low(z) {
  X.puddle(z, { at: [24.8, LOW + .004, -25.2], w: 1.7, d: 1.1, seed: 8 }); I.crate(z, { id: 'hotelroof.lowcrate', at: [26.2, LOW, -23.2], physical: true, text: '空瓶' });
  z.look({ id: 'hotelroof.lowbutts', at: [26.6, LOW + .05, -24.2], size: [.4, .1, .5], label: '窗外的菸蒂', text: ['海燕牌。濾嘴都朝同一個方向，按得很熄，排得很整齊。', '藏得很小心。太太上二樓來，大概只看走廊，不看窗外。'] });
  for (let i = 0; i < 6; i++) z.at([26.55 + (i % 2) * .05, LOW + .006, -24.36 + i * .07]).cyl({ c: [0, 0, 0], r: .004, h: .03, axis: 'x', seg: 6, mat: ['paper', { color: i % 2 ? '#d8cdb0' : '#b57a3c' }] });
  z.look({ id: 'hotelroof.gap', at: [21, LOW + .5, -23.8], size: [.4, .7, 1.1], label: '塌掉的矮牆', text: ['缺口外面就是雨棚。鐵皮上有腳印，一直往南，通到 203 的窗下。', '鐵皮踩上去會凹，但不會塌。有人試過很多次了。'], range: 2.6 });
  { const n = z.at([24.2, LOW, -26.4], .2); n.box({ at: [0, 0, 0], size: [.8, .12, .35], mat: ['concrete', { color: '#7d7b72' }] }); n.box({ at: [0, .12, 0], size: [.7, .16, .28], mat: ['plain', { color: '#3a2d1f' }] }); for (let i = 0; i < 7; i++) n.cyl({ at: [-.28 + i * .09, .26, Math.sin(i * 3) * .06], r: .004, r2: .002, h: .22 + (i % 3) * .06, seg: 5, rot: [Math.sin(i) * .3, 0, Math.cos(i * 2) * .3], mat: ['fabric', { color: '#5c7a45' }] }); }
  z.look({ id: 'hotelroof.scallion', at: [24.2, LOW + .3, -26.4], size: [.8, .4, .35], label: '蔥', text: ['一盆蔥。有一半是剛剪的，斷口還是綠的。', '樓下那碗麵上面，沒有蔥。'] });
}

export function build() {
  const z = new Zone({ ...ZONES.hotelroof, bounds: [ZONES.hotelroof.bounds, [21, 3.5, -27, 27, 7, -22.5]] });      // 連同二樓後平台
  laundry(z); corner(z); clutter(z); hut(z); low(z);
  z.light({ at: [22.2, 10.4, -20], color: '#8fa6b4', intensity: 7, distance: 16 }); z.light({ at: [29.5, 9.6, -7.6], color: '#ff7a55', intensity: 7, distance: 8, circuit: 'hotel.sign', flicker: .3 }); z.light({ at: [24.4, 5.7, -25.6], color: '#7d9db0', intensity: 3.5, distance: 6 });
  G.tools?.addVantage?.({ id: 'angleroof', zone: 'hotelroof', pos: PHOTO.camera, look: PHOTO.aim, fov: PHOTO.fov, r: 1.1, evidence: 'angleroof' });
  z.nav({ 'hroof.top': [33.9, Y, -23.4], 'hroof.out': [32.2, Y, -23.4], 'hroof.mid': [30.6, Y, -19.6], 'hroof.gate': [30.7, Y, -14.4], 'hroof.s': [27.4, Y, -11.8], 'hroof.sw': [23, Y, -10.2] }, [['hotel2.up', 'hroof.top'], ['hroof.top', 'hroof.out', 'hotel.roofdoor'], ['hroof.out', 'hroof.hut'], ['hroof.hut', 'hroof.mid'], ['hroof.mid', 'hroof.gate'], ['hroof.gate', 'hroof.s'], ['hroof.s', 'hroof.sw'], ['hroof.sw', 'hroof.edge']]);
  z.finish();
}
