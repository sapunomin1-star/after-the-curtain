// 海燕旅社 203：晚報攝影趙子衡的房間。西窗對著東巷的雨棚；浴室改成暗房。
import { G } from '../../core/g.js';
import { Zone } from '../../world/kit.js';
import { ZONES, PHOTO } from '../../world/layout.js';
import { I, labelMat } from '../../props/interior.js';
import { MODELS, paint } from '../../props/models.js';
import { PAINT as P, F2, C2, PI, wall, holes, door, pane, rooms, say, sfx, got, flag, inZone } from './common.js';
import { note, flat, pinned } from './ground.js';
import { PEEP, track } from './upper.js';

const W = PI / 2, Y = F2, PAPER = ['wallpaper', { color: '#77683f' }], DADO = ['wood', { color: '#57371f' }];
const BATH = -18.3;              // 浴室隔間牆心
export const tripod = (B, h, o = {}) => { const m = ['metal', { color: '#7d8280', rough: .35 }], d = ['plain', { color: '#1a1a1a', rough: .5 }]; for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + (o.turn || 0), r = o.spread ?? .34, L = Math.hypot(r, h); B.cyl({ c: [Math.sin(a) * r / 2, h / 2, Math.cos(a) * r / 2], r: .011, h: L, seg: 8, rot: [Math.cos(a) * -Math.atan2(r, h), 0, Math.sin(a) * Math.atan2(r, h)], mat: m }); B.sphere({ c: [Math.sin(a) * r, .012, Math.cos(a) * r], r: .014, seg: 8, mat: d }); } B.cyl({ c: [0, h + .02, 0], r: .035, h: .06, seg: 16, mat: d }); B.box({ c: [0, h + .065, 0], size: [.09, .02, .07], mat: d }); };
const shotArt = (key, draw) => paint('hotel:ph:' + key, 300, 220, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a3833'); g.addColorStop(1, '#141311'); x.fillStyle = g; x.fillRect(0, 0, w, h); draw(x, w, h); x.strokeStyle = '#d9d2bd'; x.lineWidth = 18; x.strokeRect(0, 0, w, h); });
const person = (x, a, b, s, c = '#0e0d0c') => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b - 74 * s, 10 * s, 13 * s, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(a - 17 * s, b); x.lineTo(a - 13 * s, b - 58 * s); x.lineTo(a + 13 * s, b - 58 * s); x.lineTo(a + 17 * s, b); x.fill(); };
const ARTS = {
  rain: shotArt('rain', (x, w, h) => { x.fillStyle = '#c9c0a4'; x.fillRect(120, 40, 60, 74); person(x, 210, 190, 1.1); x.strokeStyle = 'rgba(220,220,210,.35)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 9, (i * 37) % 160); x.lineTo(i * 9 - 5, (i * 37) % 160 + 40); x.stroke(); } }),
  crowd: shotArt('crowd', (x, w) => { for (let i = 0; i < 12; i++) person(x, 24 + i * 24, 200 - (i % 3) * 14, .8 + (i % 3) * .1, i % 2 ? '#0d0c0b' : '#26231f'); x.fillStyle = '#efe6cc'; x.fillRect(70, 30, 160, 26); }),
  child: shotArt('child', (x) => { person(x, 150, 200, 1.5, '#22201c'); x.fillStyle = '#d8cfb8'; x.beginPath(); x.ellipse(150, 90, 22, 27, 0, 0, 7); x.fill(); x.fillStyle = '#1a1816'; x.fillRect(142, 100, 16, 6); x.beginPath(); x.arc(150, 72, 25, PI, 0); x.fill(); }),
  tower: shotArt('tower', (x) => { x.fillStyle = '#6c675b'; x.fillRect(30, 60, 70, 160); x.fillRect(196, 44, 74, 176); x.fillStyle = '#efe6cc'; x.fillRect(222, 70, 16, 24); x.fillStyle = '#24221e'; x.fillRect(100, 130, 96, 90); }),
};

function structure(z) {
  const rm = [[Y, Y + .9, DADO], [Y + .9, C2, PAPER]], tr = { skirt: P.trim, rail: P.trim2 }, th = [[Y, Y + 1.5, P.tile], [Y + 1.5, C2, ['plasterworn', { color: '#a7a68c' }]]], b2 = f => [[Y, Y + .9, DADO, { [f]: P.tile }], [Y + .9, Y + 1.5, PAPER, { [f]: P.tile }], [Y + 1.5, C2, PAPER, { [f]: ['plasterworn', { color: '#a7a68c' }] }]];
  z.floor({ rect: [21, BATH, 27, -7], y: Y, mat: 'planks', under: P.ceil }); z.floor({ rect: [21, -22.5, 27, BATH], y: Y, mat: ['tile', { color: '#a3a48e' }], under: P.ceil }); z.ceiling({ rect: [21, -22.5, 27, -7], y: C2, mat: P.ceil });
  const w = holes('w', 'room203');
  wall(z, { ax: 'z', at: 21.075, a: BATH, b: -7, bands: rm, open: w.filter(h => h.c > BATH), ...tr }); wall(z, { ax: 'z', at: 21.075, a: -22.5, b: BATH, bands: th, open: w.filter(h => h.c < BATH) });
  wall(z, { ax: 'x', at: -7.075, a: 21.15, b: 26.85, bands: rm, open: holes('s', 'room203'), ...tr }); wall(z, { ax: 'z', at: 26.925, a: BATH, b: -7, bands: rm, open: [door(-14, Y), PEEP], ...tr }); wall(z, { ax: 'z', at: 26.925, a: -22.5, b: BATH, bands: th });
  wall(z, { ax: 'x', at: -22.425, a: 21.15, b: 26.85, bands: th });
  wall(z, { ax: 'x', at: BATH, a: 21.15, b: 26.85, bands: b2('n'), open: [door(25.2, Y, .85)], skirt: P.trim });
  bath = z.door({ id: 'room203.bath', at: [25.2, Y, BATH], w: .85, style: 'plain', color: '#5a4a34', label: '浴室', depth: .2, swing: -1 });
  z.box({ c: [25.2, 6.0, BATH + .085], size: [.4, .14, .014], mat: P.trim, faces: { pz: labelMat('沖片中', { w: 280, h: 96, bg: '#7a1d16', fg: '#f0dfb8' }) } });
  door203 = z.door({ id: 'hotel.203', at: [27, Y, -14], rot: W, color: '#54321e', label: '203', depth: .32,
    lock: { key: 'key203', unlocked: '鑰匙轉了半圈，卡住，再轉半圈。', when: () => G.player.pos.x > 26.9, msg: () => inZone('zhao', 'room203') ? '有人在裡面。椅子響了一聲。' : '203 鎖著。', onTry: knock } });
  // 西窗：北邊兩格釘死，南邊一格可以推開
  z.window({ c: [21, 5.15, -14.35], w: 3.4, h: 1.5, rot: -W, panes: [2, 1], sill: false }); z.window({ c: win203s, w: 1.5, h: 1.5, rot: 0, panes: [2, 2] }); pane(z, 'bath', { panes: [1, 1], glass: ['plain', { color: '#0d0c0b' }], sill: false, rain: false });
  const f = ['wood', { color: '#3b2a1c' }], c = -11.8; for (const y of [4.42, 5.88]) z.box({ c: [21, y, c], size: [.12, .04, 1.7], mat: f }); for (const q of [-12.63, -10.97]) z.box({ c: [21, 5.15, q], size: [.12, 1.42, .04], mat: f }); z.box({ c: [21.12, 4.385, -13.5], size: [.2, .035, 5.2], mat: f });
  z.slide({ id: 'room203.window', at: [21.085, 5.15, c], by: [0, 0, -1.62], label: '203 的窗', verb: '推開', back: '拉上', build: N => { for (const s of [-1, 1]) { N.box({ c: [0, 0, s * .8], size: [.035, 1.42, .05], mat: f }); N.box({ c: [0, s * .69, 0], size: [.035, .05, 1.6], mat: f }); } N.box({ c: [.026, 0, .74], size: [.012, .1, .03], mat: 'brass' }); N.plane({ c: [0, 0, 0], size: [1.56, 1.36], rot: W, mat: G.weather?.glass || 'glass' }); N.solid({ c: [0, 0, 0], size: [.04, 1.4, 1.62], surface: 'glass', meta: { see: true } }); }, sounds: { open: 'furniture', close: 'furniture' }, onOpen: () => G.audio?.sfx?.('rain', { at: [21, 5, c], vol: .5 }) });
}
const win203s = [24, 5.15, -7];
/* 敲門：他在房裡就會來開 */
let answering = 0, door203 = null, bath = null;
function knock() {
  if (answering) return; sfx('knock', [27, 4.9, -14]); const op = door203;
  if (!inZone('zhao', 'room203')) { setTimeout(() => say(['沒有人應門。門縫底下是暗的。'], ''), 900); return; }
  answering = 1; setTimeout(() => say([['誰？', '趙子衡'], ['……等一下，我收個東西。', '趙子衡']], '趙子衡'), 700); setTimeout(() => { op?.unlock?.(true); op?.go?.(1); answering = 0; }, 4200);
}

function living(z) {
  // 床：床墊下的信封
  const b = I.bed(z, { id: 'room203.bed', at: [21.8, Y, -17.15], blanket: '#5a5f55', messy: true, lift: true, side: 'right' }), C = MODELS.cash;
  G.npcs?.seat?.('203.bed', { at: [22.35, Y, -16.35], yaw: -W, h: .5 });
  z.item({ id: 'room203.cash', name: C.name, evidence: 'cash', at: b.under(.12, .1, C.rest + .002), rot: .4, inside: b.mattress.id, build: C.build, inspect: { rot: C.rot }, how: '203 床墊下' });
  z.item({ id: 'room203.shoe', name: '床底下的童鞋', at: b.below(.3, .5), rot: 1.1, take: false, build: B => { const m = ['plain', { color: '#a3322c', rough: .35 }]; B.box({ at: [0, 0, 0], size: [.06, .012, .15], mat: ['plain', { color: '#2a1c14' }], bevel: .005 }); B.box({ at: [0, .01, .035], size: [.058, .034, .075], mat: m, bevel: .015 }); B.box({ at: [0, .01, -.045], size: [.056, .05, .055], mat: m, bevel: .012 }); B.box({ at: [0, .042, -.004], size: [.06, .006, .014], mat: m }); }, desc: '一隻紅色的童鞋，標價還沒撕。十五號半。鞋盒上寫著「十二月　生日」。只有一隻，另一隻在桌上當紙鎮。' });
  // 床頭：香菸鐵盒裡的東西
  const ns = I.nightstand(z, { id: 'room203.ns', at: [22.62, Y, -18.0] }), top = Y + .58; I.tableLamp(z, { id: 'room203.lamp', at: [22.53, top, -18.06], style: 'pleat', scale: .8, circuit: 'hotel.2f', intensity: 3.6, distance: 5, on: true });
  I.ashtray(z, { at: [22.75, top, -17.92], butts: 7 }); z.item({ id: 'room203.mints', name: '薄荷糖', at: [.02, ns.drawers[0].floor + .012, -.14], parent: ns.drawers[0].node, inside: ns.drawers[0].id, take: false, build: B => B.box({ c: [0, 0, 0], size: [.07, .018, .05], mat: ['painted', { color: '#3f7a6a' }], bevel: .005 }), desc: '半盒。盒蓋內側貼著小紙條：「見到她之前三天，不准抽。」' });
  // 書桌：打字機上的稿子
  const d = I.desk(z, { id: 'room203.desk', at: [24, Y, -7.56], rot: PI, w: 1.5, pedestals: 'left', color: '#6a4227' }), T = Y + .77; I.chair(z, { id: 'room203.chair', at: [24.1, Y, -8.35], rot: 0, seat: 'leather', sit: 'room203.sit' });
  I.typewriter(z, { id: 'room203.typewriter', at: [24.05, T, -7.6], rot: PI, text: '銀星驚變' }); I.bankerLamp(z, { id: 'room203.desklamp', at: [24.6, T, -7.42], rot: PI, circuit: 'hotel.2f', intensity: 4.5, distance: 6, on: true });
  z.reading({ id: 'room203.draft', at: [23.62, T + .002, -7.62], rot: PI + .12, title: '打字稿', style: 'type', label: '打好的稿子', build: flat(.2, .28, note('draft', .2, .28, ['銀星驚變', '女星攜片潛逃', '', '本報記者　趙子衡', '目擊／攝影'], { size: 44 })), pages: ['<h3>銀星驚變　女星攜片潛逃</h3><p>【本報記者趙子衡目擊】昨晚首映之夜，影后沈月白於二十二時<u>〇五</u>分手提第七卷原片，自戲院東巷倉皇離去，適為記者於旅社窗口攝得。</p><p>製片人高啟明先生痛心表示：「我把她當女兒看。」</p><p class="dim">「〇五」兩個字的顏色比別的字深。同一個位置打過兩次。</p><p class="dim">高啟明那句話，在稿子上是先打好的，引號裡原本空著。</p>'], tools: { magnifier: '「〇五」底下，壓著另一個比較淺的「〇一」。' } });
  z.trace({ id: 'room203.typo', kind: 'magnifier', at: [23.6, T + .0045, -7.56], rot: [-W, 0, PI + .12], size: [.11, .05], label: '重打過的數字', desc: '「〇五」底下，壓著一個比較淺的「〇一」。', draw: (c, w, h) => { c.font = `${h * .7}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('〇一', w / 2, h / 2); } });
  z.item({ id: 'room203.shoe2', name: '當紙鎮的童鞋', at: [23.42, T + .001, -7.42], rot: 2.4, take: false, build: B => { const m = ['plain', { color: '#a3322c', rough: .35 }]; B.box({ at: [0, 0, 0], size: [.06, .012, .15], mat: ['plain', { color: '#2a1c14' }], bevel: .005 }); B.box({ at: [0, .01, .035], size: [.058, .034, .075], mat: m, bevel: .015 }); B.box({ at: [0, .01, -.045], size: [.056, .05, .055], mat: m, bevel: .012 }); }, desc: '鞋底寫著地址，南部的。下面一行：「要買大一號。小孩長得很快，你又不在。」' });
  // 抽屜：鐵盒＝女兒的照片與小鑰匙
  z.item({ id: 'room203.tin', name: '海燕牌鐵盒', at: [.05, d.drawers[1].floor + .013, -.2], parent: d.drawers[1].node, inside: d.drawers[1].id, verb: '打開鐵盒', build: B => { B.box({ c: [0, 0, 0], size: [.09, .022, .08], mat: ['painted', { color: '#b99b58' }], bevel: .005 }); B.plane({ c: [0, .0115, 0], size: [.08, .07], rot: [-W, 0, 0], mat: labelMat('海燕', { w: 160, h: 140, bg: '#c7ab66', fg: '#7a1d16' }) }); }, take: true, quick: true, onTake: () => { G.state.obj('room203.smallkey', 1); sfx('clink', [24, 4.3, -7.6]); G.story.note('趙子衡的鐵盒裡：一張小女孩的照片，缺了兩顆門牙。照片後面夾著一把很小的鑰匙。', { src: '海燕旅社 203', id: 'hotel-tin' }); G.ui.caption('一張小女孩的照片，缺了兩顆門牙。照片後面，夾著一把很小的鑰匙。', 6); } });
  z.reading({ id: 'room203.pawn', at: [-.05, d.drawers[2].floor + .002, -.2], parent: d.drawers[2].node, inside: d.drawers[2].id, title: '當票', style: 'slip', build: flat(.12, .17, note('pawn', .12, .17, ['裕昌當鋪', '長鏡頭 一支', '三百元', '十一月底'], { size: 34 })), pages: ['<h3>裕昌當鋪</h3><p>長鏡頭一支。當金三百元。期限十一月底。</p><p class="dim">票上蓋著「已贖」，日期是今天，十一月十六日。</p><p class="dim">昨天他沒有錢。</p>'], note: '趙子衡今天贖回了長鏡頭，三百元。' });
  z.reading({ id: 'room203.correction', at: [0, d.drawers[3].floor + .002, -.2], parent: d.drawers[3].node, inside: d.drawers[3].id, title: '剪下來的更正啟事', style: 'news', label: '泛黃的剪報', build: flat(.1, .08, note('corr', .1, .08, ['更　正', '周維安'], { size: 40, bg: '#cbbf9a' })), pages: ['<h3>更　正</h3><p>本報日前刊載「黑市膠卷案」照片一幀，圖說誤植為警員周維安收受財物。實為協助搜證。謹此更正。</p><p class="right">民國四十六年</p><p class="dim">火柴盒大的一塊，剪得很整齊。原來那張照片，佔半個版面，釘在它後面。</p><p class="dim">攝影：趙子衡。那年二十三歲。</p>'] });
  // 牆上：剪報與舊底片
  I.noticeBoard(z, { at: [26.84, 5.25, -16.2], rot: -W, title: '見報', papers: 5 });
  z.item({ id: 'room203.front', name: '第一張頭版', at: [26.825, 5.2, -15.75], rot: -W, take: false, build: B => { pinned(.2, .26, note('front', .2, .26, ['霧港晚報', '', '', '頭版'], { size: 60, bg: '#cbbf9a' }))(B); B.plane({ c: [0, .0, .004], size: [.15, .11], mat: ARTS.child }); }, desc: '一個站在淹水街上的小女孩。底下的圖說只有四個字：「她在等人。」日期是民國四十五年。右下角的攝影者名字，被人用紅筆圈過很多次。' });
  I.calendar(z, { at: [22.75, 5.35, -18.215], style: 'wall', month: 11, year: 1968, day: 16, shop: '裕昌當鋪' }); z.look({ id: 'room203.calendar', at: [22.75, 5.3, -18.2], size: [.3, .44, .03], label: '月曆', verb: '翻到下個月', text: ['十二月九日畫了一個圈，旁邊寫「六歲」。圈的外面又描了一圈。', '十一月三十日寫著「房租」，沒有圈。'] });
  // 他說的機位：窗邊的腳架
  { const n = z.node([21.62, Y, -10.35], 0, { body: 'kinematic' }); tripod(n, 1.38, { turn: .4 }); n.box({ c: [0, 1.52, 0], size: [.13, .09, .06], mat: ['plain', { color: '#191919', rough: .35 }], bevel: .008 }); n.box({ c: [0, 1.525, 0], size: [.132, .05, .062], mat: ['leather', { color: '#241c17' }] }); n.cyl({ c: [-.06, 1.52, -.0], r: .028, h: .1, axis: 'x', seg: 20, mat: ['metal', { color: '#8d918f', rough: .25 }] }); n.solid({ c: [0, .75, 0], size: [.24, 1.5, .24] }); n.done(); }
  z.look({ id: 'room203.tripod', at: [21.62, Y + 1, -10.35], size: [.5, 1.2, .5], label: '窗邊的腳架', text: ['腳架對著窗。鏡頭上有一層薄灰，灰上沒有手印。', '三隻腳的橡皮墊都嵌著黑色的砂，跟屋頂的柏油是同一種。', '從觀景窗看出去，是一片紅白相間的鐵皮。'] });
  // 相機箱、皮箱、衣櫃
  I.wardrobe(z, { id: 'room203.wardrobe', at: [26.5, Y, -9.1], rot: -W, clothes: 3, kinds: ['suit', 'coat', 'shirt'], palette: ['#4b4a42', '#6b5f4a', '#c9c2ae'] });
  const cs = I.suitcase(z, { id: 'room203.camcase', at: [26.45, Y, -11.55], rot: -W, tags: 1, lining: '#4a1f24', color: '#1f1a17' }); { const q = cs.inside(-.08, 0), n = z.at([q[0], q[1], q[2]], -W); n.cyl({ c: [0, .045, 0], r: .042, h: .24, axis: 'x', seg: 24, mat: ['metal', { color: '#2a2c2c', rough: .3 }] }); n.cyl({ c: [.125, .045, 0], r: .046, h: .02, axis: 'x', seg: 24, mat: 'brass' }); }
  z.look({ id: 'room203.lens', at: cs.inside(-.08, 0).map((v, i) => v + (i === 1 ? .05 : 0)), size: [.12, .1, .3], inside: 'room203.camcase', label: '長鏡頭', text: ['剛贖回來的。鏡身上還繫著當鋪的棉線。', '前端的遮光罩是濕的，裡面有水珠。房間裡沒有漏水。'] });
  // 暖爐上的麵、髒衣服、地毯、窗簾
  I.stove(z, { id: 'room203.stove', at: [26.45, Y + .47, -12.5], rot: -W, style: 'table', burners: 1 }); I.crate(z, { id: 'room203.stovebox', at: [26.45, Y, -12.5], rot: W, text: '相紙' }); I.rug(z, { id: 'room203.rug', at: [24.1, Y, -11.6], w: 2.1, d: 1.35, kind: 'plain', color: '#5c4a35', fold: .35 });
  z.item({ id: 'room203.budget', name: '壓在地毯下的紙條', at: [24.75, Y + .004, -11.5], rot: .3, inside: 'room203.rug', take: false, build: flat(.14, .1, note('budget', .14, .1, ['八百', '房租　鏡頭　鞋', '還剩　回去的車票'], { size: 38, top: .24 })), desc: '「八百。房租、鏡頭、鞋。還剩：回去的車票，一張。」「一張」後來改成「兩張」，又改回「一張」。' });
  I.curtains(z, { id: 'room203.curtains', at: [21.16, 6.08, -14.5], rot: W, w: 3.1, h: 1.72, kind: 'fabric', color: '#6b5b3c', open: true }); I.curtains(z, { at: [24, 6.05, -7.16], rot: PI, w: 1.9, h: 1.75, kind: 'fabric', color: '#6b5b3c', open: true });
  { const n = z.at([25.75, Y, -17.55], .3); for (let i = 0; i < 4; i++) n.box({ at: [Math.sin(i * 2) * .1, i * .035, Math.cos(i * 3) * .08], size: [.36 - i * .04, .045, .3 - i * .03], rot: i * .8, mat: ['fabric', { color: ['#8d8268', '#c9c2ae', '#4b4a42', '#a39a80'][i] }], bevel: .018 }); }
  I.coatRack(z, { at: [26.45, Y, -15.05], coats: 1, hat: true }); z.look({ id: 'room203.coat', at: [26.45, Y + 1.25, -15.05], size: [.45, .9, .45], label: '還在滴水的外套', verb: '摸口袋', text: ['兩邊肩膀濕透了，背後是乾的。有人靠著一面矮牆，站了很久。', '左邊口袋：屋頂鐵門的鏽屑，一張《藍月》的火柴。右邊口袋：空的底片盒蓋。'] });
  // 掛在繩上的照片
  z.cyl({ c: [24.0, 5.72, -9.95], r: .0025, h: 5.7, axis: 'x', seg: 5, mat: ['fabric', { color: '#cfc7b2' }] });
  [['rain', 22.6, '一扇亮著的窗，窗外有人在雨裡等。背面寫著：「沒有用。沒有新聞。」'], ['crowd', 23.5, '今晚首映的人潮。他在一個人的臉上畫了十字，那張臉沒有看鏡頭，在看錶。'], ['tower', 24.5, '銀星大戲院的兩座塔，白天拍的。視角很高，畫面下緣有一截矮牆。'], ['child', 25.4, '一個小女孩，笑的時候用手遮住嘴。這張沒有寫價錢。']].forEach(([k, x, t], i) => { z.item({ id: 'room203.print' + i, name: '晾著的照片', at: [x, 5.61, -9.95], rot: [0, .12 * (i % 2 ? 1 : -1), 0], take: false, build: B => { B.box({ c: [0, 0, 0], size: [.24, .176, .003], mat: ['paper', { color: '#d9d2bd' }] }); for (const s of [0, PI]) B.plane({ c: [0, 0, s ? -.0018 : .0018], size: [.24, .176], rot: s, mat: s ? note('back' + i, .24, .176, ['', ['沒有用', '看錶的人', '兩座塔', '不賣'][i]], { size: 60 }) : ARTS[k] }); B.box({ c: [.06, .095, 0], size: [.012, .05, .014], mat: ['wood', { color: '#b98a54' }] }); }, desc: t }); });
  // 窗邊的裁紙桌
  cutting(z);
  // 門縫下的催租單
  z.reading({ id: 'room203.rent', at: [26.35, Y + .003, -13.7], rot: 1.2, title: '門縫下塞進來的字條', style: 'slip', build: flat(.14, .09, note('rent', .14, .09, ['趙先生', '十二月起漲價'], { size: 40, top: .3 })), pages: ['<p>趙先生：</p><p>十二月起東側房間每月減五元（因雨棚），另加共同美觀費分攤。</p><p>加起來是漲。</p><p class="right">櫃台</p><p class="dim">背面有鞋印，踩過又踩回去。</p>'] });
  z.look({ id: 'room203.peep', at: [26.84, 5.075, PEEP.c], size: [.03, .12, .12], label: '牆上的小孔', text: '有光從走廊那邊漏進來。孔的旁邊，用鉛筆寫著「知道啦」。' });
  track(z, Y, [[26.2, -14], [23.8, -14.2], [22.9, -16.0]], { s: .95 });
}

/** 西窗下：裁紙刀、墨水漬、裁下來的邊；南端牆上釘著舊作 */
function cutting(z) {
  const t = I.diningTable(z, { at: [21.72, Y, -14.55], rot: W, w: 1.15, d: .72 }), T = t.on(0, 0)[1], B = z.at([21.72, T, -14.7], W), iron = ['metal', { color: '#6f7876', rough: .3 }]; I.stool(z, { at: [22.55, Y, -14.5], style: 'wood' });
  B.box({ at: [0, 0, 0], size: [.4, .022, .32], mat: ['wood', { color: '#4a5a4c' }], bevel: .004 }); for (let i = 0; i < 9; i++) B.box({ c: [-.16 + i * .04, .0225, 0], size: [.0015, .001, .3], mat: ['plain', { color: '#c9c2a4' }] }); B.box({ c: [.19, .026, 0], size: [.012, .008, .32], mat: iron });
  B.at([-.02, .0235, .02], .06).plane({ c: [0, .001, 0], size: [.18, .24], rot: [-W, 0, 0], mat: ARTS.tower });
  z.hinged({ id: 'room203.cutter', at: B.world([.205, .04, -.15]).toArray(), rot: W, axis: 'x', angle: -.95, solid: false, label: '裁紙刀', verb: '提起刀臂', build: N => { N.box({ c: [0, 0, .16], size: [.012, .022, .36], mat: iron }); N.cyl({ c: [0, .004, .37], r: .012, h: .09, axis: 'z', seg: 12, mat: ['wood', { color: '#2a1a10' }] }); N.cyl({ c: [0, 0, 0], r: .014, h: .03, axis: 'x', seg: 12, mat: 'brass' }); }, sounds: { open: 'lever', close: 'lever', shut: 'punch' }, onOpen: () => { if (!got('room203.cutsaid')) { G.state.obj('room203.cutsaid', 1); G.ui.caption('刀口很利。刀座的縫裡卡著黑色的藥膜屑，今天的。'); } } });
  const N = z.at([21.72, T, -14.12], W + .2); N.at([.1, 0, .05], .5).box({ at: [0, 0, 0], size: [.26, .03, .32], mat: ['paper', { color: '#cfc8b4' }] }); I.cup(z, { at: t.on(-.46, .2) }); I.ashtray(z, { at: t.on(.47, -.2), butts: 4 });
  const b = I.wastebasket(z, { at: [21.55, Y, -15.42], papers: 3 }); z.item({ id: 'room203.offcut', name: '裁下來的邊', at: b.inside(.02, .02, .13), rot: [.5, .6, .2], take: false, build: B => { for (let i = 0; i < 4; i++) { const q = B.at([i * .016 - .024, i * .002, 0], i * .09 - .1); q.box({ c: [0, 0, 0], size: [.03, .001, .17], mat: ['paper', { color: '#d9d2bd' }] }); q.plane({ c: [0, .001, 0], size: [.028, .168], rot: [-W, 0, 0], mat: strip(i) }); q.plane({ c: [0, -.001, 0], size: [.028, .168], rot: [W, 0, 0], mat: note('cutb' + i, .028, .168, ['', '', i === 2 ? '左' : ''], { size: 34 }) }); } }, desc: '相紙的邊，切成好幾條。不只切了一刀。大半是磚牆，其中一條上緣有一塊過曝的白。背面用鉛筆寫著「左」。', inspect: { rot: [.6, .3, 0] } });
  [['crowd', -8.7, 5.42, .05], ['rain', -9.15, 5.0, -.04], ['tower', -9.5, 5.5, -.02], ['child', -8.35, 4.98, .03]].forEach(([k, q, y, r]) => pinned(.26, .19, ARTS[k])(z.at([21.153, y, q], [0, W, r])));
  z.look({ id: 'room203.oldwork', at: [21.17, 5.24, -8.95], size: [.04, .8, 1.5], label: '釘在牆上的舊作', text: ['每一張底下都用鉛筆寫著哪一天、登在第幾版。大部分寫的是「未登」。', '小孩那一張沒有寫日期，圖釘換過好幾次。'] });
  for (const [x, q, n, r] of [[26.35, -10.55, 9, .1], [25.95, -10.5, 5, -.2]]) for (let i = 0; i < n; i++) z.box({ at: [x + Math.sin(i * 2.3) * .012, Y + i * .034, q + Math.cos(i * 1.7) * .012], size: [.4, .032, .29], rot: W + r + Math.sin(i * 1.3) * .05, mat: ['paper', { color: ['#b9b09a', '#c9c1aa', '#aaa08a'][i % 3] }] });
}
const strip = i => paint('hotel:strip' + i, 56, 336, (x, w, h) => { x.fillStyle = '#24221f'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 12) for (let k = -1; k < 4; k++) { const v = 34 + ((y * 7 + k * 13 + i * 29) % 22); x.fillStyle = `rgb(${v},${v - 2},${v - 5})`; x.fillRect(k * 24 + (y / 12 % 2) * 12 + 1, y + 1, 22, 10); } if (i === 1) { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f4efe0'); g.addColorStop(1, '#8d877a'); x.fillStyle = g; x.fillRect(0, 26, w * .8, 78); } });

function darkroom(z) {
  // 白燈：平常關著；紅燈由暗房工作檯控制
  const w = I.bulb(z, { at: [24.4, C2, -20.3], drop: .5, circuit: 'hotel.2f', on: false, intensity: 5, distance: 6, color: '#ffe2b4' }); z.toggle({ id: 'room203.swbath', at: [24.45, Y + 1.25, -18.385], rot: PI, on: false, label: '白燈開關', lights: [w.light] });
  G.puzzles?.developer?.(z, { id: 'hotel', at: [24.2, Y, -22.03], rot: 0, lamp: w.light });
  I.bathtub(z, { id: 'room203.tub', at: [21.56, Y, -20.5], rot: W, water: .35 }); I.toilet(z, { id: 'room203.wc', at: [22.55, Y, -18.73], rot: PI, style: 'low' }); I.basin(z, { id: 'room203.basin', at: [23.6, Y, -18.6], rot: PI }); I.wallCupboard(z, { id: 'room203.medicine', at: [23.6, Y + 1.32, -18.38], rot: PI, mirror: true, single: true });
  // 浴缸上的繩子：正在滴水的底片與印樣
  z.cyl({ c: [21.75, 5.78, -20.5], r: .0025, h: 3.7, axis: 'z', seg: 5, mat: ['fabric', { color: '#cfc7b2' }] });
  for (let i = 0; i < 3; i++) { const n = z.at([21.75, 5.77, -21.6 + i * .28], W); n.box({ c: [0, -.42, 0], size: [.035, .82, .001], mat: ['plain', { color: '#2a241f', rough: .2, opacity: .85 }] }); n.box({ c: [0, .0, 0], size: [.02, .05, .012], mat: ['wood', { color: '#b98a54' }] }); n.box({ c: [0, -.85, 0], size: [.03, .04, .012], mat: ['metal', { color: '#8d918f' }] }); }
  z.look({ id: 'room203.strips', at: [21.75, 5.35, -21.3], size: [.1, .86, .72], label: '晾著的底片', text: ['三條。首映的人潮，一格一格。', '第三條少了一格。剪得很準，兩邊的齒孔都是完整的。'] });
  const PH = MODELS.zhaophoto; if (PH) z.item({ id: 'room203.zhaophoto', name: '還沒乾的印樣', evidence: 'zhaophoto', at: [21.75, 5.66, -19.55], rot: [0, W + .15, 0], enabled: () => !G.story.has('zhaophoto'), build: B => { PH.build(B.at?.([0, 0, 0], PH.rot || [0, 0, 0]) || B); }, inspect: { rot: PH.rot }, how: '203 暗房' });
  // 化學藥品
  chemicals(z);
  z.look({ id: 'room203.stain', at: [22.6, Y + .02, -20.6], size: [1.2, .06, 1.2], label: '磁磚上的黃漬', text: ['定影液。滴了好幾年，磁磚縫是茶色的。', '靠近排水孔的地方，有一個小小的、完整的腳印。光腳，六歲左右。那是去年。'] });
  { const m = paint('hotel:hypo', 512, 512, (x) => { x.clearRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const a = 256 + Math.sin(i * 5.1) * 170, b = 256 + Math.cos(i * 3.7) * 170, r = 18 + (i * 13 % 50); const g = x.createRadialGradient(a, b, 2, a, b, r); g.addColorStop(0, 'rgba(120,84,20,.5)'); g.addColorStop(1, 'rgba(120,84,20,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); } }, { blend: true, rough: .4 }); z.plane({ c: [22.7, Y + .004, -20.7], size: [1.4, 1.4], rot: [-W, 0, 0], mat: m }); }
  z.trace({ id: 'room203.fixprint', kind: 'uv', at: [25.84, Y + 1.32, -18.383], rot: [0, PI, 0], size: [.16, .2], label: '門邊的手印', desc: '藥水浸過的手，扶著牆站了一會兒。', draw: (c, w, h) => { c.beginPath(); c.ellipse(w * .5, h * .64, w * .2, h * .18, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(w * (.22 + i * .14), h * (.28 + Math.abs(i - 2) * .05), w * .045, h * .17, (i - 2) * .16, 0, 7); c.fill(); } } });
  cabinet(z);
}
function chemicals(z) {
  const at = [26.05, Y, -22.2], B = z.at(at), wd = ['wood', { color: '#5a3b24' }], F = [['顯影液', '#5b3a1c'], ['停影液', '#c9b24a'], ['定影液', '#8fa7a0'], ['蒸餾水', '#b8c8c4'], ['冰醋酸', '#4a5a4a']];
  for (const s of [-1, 1]) B.box({ at: [s * .56, 0, 0], size: [.03, 1.9, .28], mat: wd, solid: true }); for (const y of [.12, .72, 1.2, 1.62]) B.box({ c: [0, y, 0], size: [1.12, .024, .28], mat: wd }); B.solid({ c: [0, .5, 0], size: [1.12, 1, .28] });
  F.forEach(([t, c], i) => { const x = -.44 + i * .215; B.cyl({ at: [x, .732, .02], r: .055, h: .2, seg: 16, mat: ['plain', { color: c, rough: .25 }] }); B.cyl({ at: [x, .932, .02], r: .02, h: .05, seg: 12, mat: ['plain', { color: '#1c1a18' }] }); B.plane({ c: [x, .82, .0765], size: [.075, .055], mat: labelMat(t, { w: 150, h: 110, bg: '#e6dcbd', fg: '#2b2620' }) }); });
  for (let i = 0; i < 7; i++) B.box({ at: [-.42 + i * .13, 1.632, .01 + (i % 2) * .02], size: [.11, .13 + (i % 3) * .03, .16], mat: ['paper', { color: ['#9a4a2e', '#2f4a46', '#c3a65e'][i % 3] }] }); for (const x of [-.3, .22]) B.box({ at: [x, 1.212, 0], size: [.3, .055, .22], mat: ['plain', { color: x < 0 ? '#a3322c' : '#e6e3d8', rough: .3 }], bevel: .006 });
  z.reading({ id: 'room203.formula', at: [26.3, Y + .134, -22.12], rot: .2, title: '沖片紀錄', style: 'book', label: '最底層的筆記本', build: flat(.15, .21, note('formula', .15, .21, ['沖片紀錄', 'D-76 二十度', '九分半', '別看錶'], { size: 38 })), pages: ['<h3>沖片紀錄</h3><p>D-76，二十度，九分半。別看錶，看顏色。</p><p>停影三十秒。定影十分鐘。水洗：看水費。</p>', '<h3>十一月十六日</h3><p>22:20　一捲，三十六張。</p><p>第十七張：左邊那扇窗，過曝，但是<b>人是清楚的</b>。</p><p>放大。裁。放大。裁。</p><p class="dim">最後一行寫得很用力，紙都破了：「右邊那一半，也是真的。」</p>'], note: '趙子衡的沖片紀錄：第十七張，左邊有一扇過曝的窗。他裁掉了。' });
}
function cabinet(z) {
  // 乾燥箱：上鎖，裡面是沒有裁過的底片
  const at = [26.52, Y, -20.4], n = z.node(at, -W, { body: 'kinematic' }), m = ['painted', { color: '#5c6d66' }]; n.box({ at: [0, 0, 0], size: [.62, .09, .5], mat: P.iron, solid: true }); for (const s of [-1, 1]) n.box({ at: [s * .3, .09, 0], size: [.02, 1.41, .5], mat: m, solid: true }); n.box({ at: [0, 1.48, 0], size: [.62, .02, .5], mat: m, solid: true }); n.box({ at: [0, .09, 0], size: [.58, .02, .48], mat: m }); n.box({ c: [0, .79, -.24], size: [.62, 1.4, .02], mat: m, solid: true }); n.cyl({ c: [0, 1.36, 0], r: .004, h: .56, axis: 'x', seg: 6, mat: 'brass' }); n.box({ at: [0, 1.5, 0], size: [.24, .05, .16], mat: P.iron }); n.done();
  z.hinged({ id: 'room203.cabinet', at: z.at(at, -W).world([-.3, .785, .255]).toArray(), rot: -W, angle: -1.75, label: '乾燥箱', lock: { when: () => !got('room203.smallkey'), msg: () => flag('zhaoBroke') ? '鎖著。他說過鑰匙在菸盒裡。' : '小小的掛鎖，擦得很亮。', unlocked: '' }, onOpen: () => { if (!got('room203.cabopen')) { G.state.obj('room203.cabopen', 1); sfx('unlock', at, .8); G.ui.toast('鐵盒裡的小鑰匙，剛好轉得動。'); } },
    build: B => { B.box({ c: [.3, 0, 0], size: [.6, 1.39, .02], mat: m }); B.box({ c: [.3, .12, .011], size: [.4, .8, .006], mat: ['glass', { color: '#38423e', opacity: .55 }] }); B.box({ c: [.55, -.02, .02], size: [.035, .12, .02], mat: 'brass' }); B.plane({ c: [.3, .6, .0115], size: [.3, .08], mat: labelMat('勿開　底片乾燥中', { w: 320, h: 84, bg: '#d9c99c', fg: '#4a1d16' }) }); B.solid({ c: [.3, 0, 0], size: [.6, 1.39, .025] }); } });
  const N = MODELS.negative, q = z.at(at, -W); for (const x of [-.18, .18]) q.box({ c: [x, .98, .02], size: [.036, .7, .001], mat: ['plain', { color: '#2a241f', rough: .2, opacity: .85 }] });
  if (N) z.item({ id: 'room203.negative', name: N.name, evidence: 'negative', at: q.world([.0, .11 + N.rest + .001, .08]).toArray(), rot: -W + .1, inside: 'room203.cabinet', enabled: () => !G.story.has('negative'), build: N.build, inspect: { rot: N.rot }, how: '203 暗房的乾燥箱' });
  z.look({ id: 'room203.envelope', at: q.world([.12, .13, -.08]).toArray(), size: [.18, .04, .22], inside: 'room203.cabinet', label: '紙袋', text: ['紙袋上寫著「第十七張。原來的樣子。」', '下面另有一行鉛筆字，擦過了：「不登。也不丟。」'] }); q.box({ c: [.12, .118, -.08], size: [.16, .012, .2], mat: ['paper', { color: '#b89a62' }] });
}

export function build() {
  const z = new Zone(ZONES.room203); structure(z); living(z); darkroom(z);
  const c = I.bulb(z, { at: [24.3, C2, -12.9], drop: .45, circuit: 'hotel.2f', on: false, intensity: 6, distance: 8, color: '#ffd2a0' }); z.toggle({ id: 'room203.sw', at: [26.84, Y + 1.25, -13.25], rot: -W, on: false, lights: [c.light] });
  z.light({ at: [20.7, 5.5, -13.2], color: '#8fa3ad', intensity: 3.5, distance: 7 });                       // 雨棚反射進來的灰光
  z.light({ at: [24, 5.4, -6.4], color: '#ff7350', intensity: 4, distance: 6, circuit: 'hotel.sign', flicker: .25 });
  G.tools?.addVantage?.({ id: 'angle2f', zone: 'room203', pos: PHOTO.claimed, look: PHOTO.aim, fov: PHOTO.fov, r: 1.6, evidence: 'angle2f', blocked: true });
  z.nav({ '203.mid': [24.6, Y, -14.4], '203.bathdoor': [25.35, Y, -16.85], '203.bath': [25.1, Y, -19.5], '203.dev': [24.2, Y, -20.9], '203.south': [24.4, Y, -10.6] }, [['203.door', '203.mid'], ['203.mid', '203.bed'], ['203.mid', '203.window'], ['203.bed', '203.bathdoor'], ['203.mid', '203.bathdoor'], ['203.bathdoor', '203.bath', 'room203.bath'], ['203.bath', '203.dev'], ['203.window', '203.south'], ['203.mid', '203.south']]);
  z.finish();
  rooms(z, [{ rect: [21, -22.5, 27, -18.3], y: [3.5, 7], doors: [bath] }, { rect: [21, -18.3, 27, -7], y: [3.5, 7], doors: [door203], also: p => p.x < 21 || p.z > -7 }]);
}
