// 檔案室：筆錄桌、按月份排的電話紀錄、鐵架與舊案。沒有開燈的時候要自己帶光。
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, PI, H, S, E, W, F, CH, DARK, wood, plain, sit, sign, sheet, say, hand, handWrap, print, rule, stamp, room, labelMat, MODELS, wallRot, trust } from './parts.js';
import { roomLamp } from './structure.js';

export function archive(z) {
  const l = roomLamp(z, 'police.archsw', [27.0, CH, 17.0], [25.75, 1.3, 15.02], 0, { on: false, intensity: 7.5, distance: 7, drop: 1.1, label: '檔案室的燈' });
  const near = () => ['police.archive', 'police.window', 'police.back'].some(i => (G.interact.openables.get(i)?.amount || 0) > .02) || G.player.pos.x > 29.5;
  /* 鐵架 */
  X.shelf(z, { at: [24.3, F, 20.58], rot: S, w: 2.0, h: 2.1, d: .46, rows: 5, seed: 3 }); X.shelf(z, { at: [26.4, F, 20.58], rot: S, w: 2.0, h: 2.1, d: .46, rows: 5, seed: 7 }); const A = X.shelf(z, { at: [24.55, F, 18.0], rot: 0, w: 2.0, h: 1.74, d: .42, rows: 5, seed: 11, empty: [2, 4], solid: false }); X.shelf(z, { at: [23.42, F, 16.35], rot: E, w: 1.7, h: 2.1, d: .42, rows: 5, seed: 13 });
  // 中間那排架子：開放的一層與架頂要伸得進手，碰撞分段給
  { const b = z.at([24.55, F, 18.0]), y = A.levels; b.solid({ at: [0, 0, 0], size: [2, y[2] - .005, .42], surface: 'metal' }); b.solid({ at: [0, y[3] - .025, 0], size: [2, y[4] - y[3] + .02, .42], surface: 'metal' }); for (const s of [-1, 1]) b.solid({ at: [s * .985, 0, 0], size: [.03, 1.74, .42], surface: 'metal' }); }
  { const m = plain('#9a7a4e', .92); for (const [x, q, y, r] of [[27.75, 20.5, F, .1], [28.2, 20.52, F, -.08], [27.95, 20.5, F + .31, .2]]) { const b = z.at([x, y, q], r); b.box({ at: [0, 0, 0], size: [.4, .28, .32], mat: m, solid: true }); b.box({ at: [0, .24, 0], size: [.408, .055, .328], mat: plain('#86683f', .92) }); } }
  for (const [x, q, yaw, t] of [[24.3, 20.85, S, 'y40'], [26.4, 20.85, S, 'y50'], [23.17, 16.35, E, 'lost']]) sign(z, t, [x, 2.72, q], yaw, .5);
  room(z, [[23.1, 14.9, 30.6, 21]], () => { statement(z); calls(z); cold(z, A); }, near);
}
/* 筆錄桌 */
function statement(z) {
  I.longTable(z, { at: [28.35, F, 17.0], rot: W, w: 1.4, d: .72 }); const y = F + .762; I.chair(z, { at: [27.8, F, 17.0], rot: E, seat: 'wood', sit: 'police.statement', label: '做筆錄的椅子' }); I.chair(z, { at: [29.08, F, 16.85], rot: W + .12, seat: 'wood', sit: 'police.recorder', label: '記錄的椅子' });
  I.bankerLamp(z, { id: 'police.archlamp', at: [28.48, y, 16.5], rot: W, on: false, intensity: 5, distance: 4.5 }); I.ashtray(z, { at: [28.23, y, 17.55], butts: 0 }); I.penCup(z, { at: [28.58, y, 17.42] });
  z.reading({ id: 'police.blank', title: '空白筆錄', label: '筆錄紙', style: 'type', at: [28.3, y + .004, 17.02], rot: E, build: sheet('pblank', .2, .27, (x, w, h) => { print(x, '訊　問　筆　錄', w / 2, 30, 20, { w: 700 }); for (let i = 0; i < 10; i++) rule(x, 20, 62 + i * 31, w - 40); }), pages: ['<h3>訊問筆錄</h3><p>問：姓名？<br>答：</p><p>問：以上所說，是不是自己願意說的？<br>答：</p><p class="hand">（頁緣，鉛筆）<br>問完第一句，停一下。<br>有的人很久沒有被問過名字了。</p>'] });
  z.item({ id: 'police.tissue', name: '一盒手帕', desc: '五條，洗過，燙過，摺成方形。角落都沒有繡名字。', take: false, at: [28.22, y + .032, 16.72], rot: W, build: b => { b.box({ c: [0, 0, 0], size: [.15, .056, .15], mat: plain('#7f8a72', .6), bevel: .005 }); b.box({ c: [0, .031, 0], size: [.13, .012, .13], mat: ['fabric', { color: '#d9d6c8' }], bevel: .004 }); } });
  z.look({ id: 'police.ankle', at: [28.35, .72, 17.0], size: [.6, .06, 1.2], label: '桌板的背面', range: 1.9, text: ['桌板底下黏著口香糖，七種顏色。還有人刻了一個「冤」字，被砂紙磨過，沒有磨掉。'] });
}
/* 電話紀錄：九月到十二月 */
function calls(z) {
  const C = I.filing(z, { id: 'police.tel', at: [27.15, F, 15.36], rot: 0, drawers: 4, labels: ['九月', '十月', '十一月', '十二月'], files: false, color: '#5b6761', label: '電話紀錄' }), D = C.drawers; I.filing(z, { at: [26.68, F, 15.36], rot: 0, drawers: 4, labels: ['一月', '二月', '三月', '四月'], files: false, color: '#5b6761' }); I.filing(z, { at: [27.62, F, 15.36], rot: 0, drawers: 4, labels: ['人事', '會計', '器材', '其他'], files: false, color: '#4e5a5e' });
  sign(z, 'tel', [27.15, 1.72, 15.02], 0, .6);
  const pack = (i, n, z0 = -.4, gap = .035) => { const b = z.node([0, D[i].floor, 0], 0, { parent: D[i].node, body: 'none' }); for (let k = 0; k < n; k++) { b.box({ c: [0, .1, z0 + k * gap], size: [.34, .19 + (k % 3) * .006, .012], rot: [-.1, 0, 0], mat: plain(['#b99b66', '#a98a58', '#c4a978'][k % 3], .92) }); b.box({ c: [-.11 + (k % 4) * .07, .205, z0 + .01 + k * gap], size: [.06, .02, .003], rot: [-.1, 0, 0], mat: plain('#ddd2b0', .9) }); } b.done({ cast: false }); };
  pack(0, 9); pack(1, 9); pack(2, 6); pack(3, 2);
  const m = MODELS.calls; z.item({ id: 'police.calls', name: m.name || '總機紀錄', evidence: 'calls', desc: '十一月十六日，二十一時至二十三時。按時間排列，藍色複寫。', build: m.build, parent: D[2].node, inside: D[2].id, at: [0, D[2].floor + .028, -.135], rot: [.12, 0, 0], inspect: { rot: m.rot, hint: '找二十二點十三分前後。' } });
  z.reading({ id: 'police.octcalls', title: '十月的總機紀錄', label: '十月的紀錄', style: 'type', parent: D[1].node, inside: D[1].id, at: [0, D[1].floor + .006, -.07], rot: 0, build: sheet('octc', .19, .1, (x, w) => { for (let i = 0; i < 6; i++) rule(x, 14, 20 + i * 20, w - 28); }), pages: ['<h3>十月　夜間總機　摘要</h3><p>海燕旅社 203 撥往霧港晚報　三十一次<br>海燕旅社 203 撥往南部長途　四次　<span class="hand">（皆未接通）</span></p><p>月白公寓 撥往氣象所　十七次<br><span class="hand">（問的都是同一句：明天有沒有霧？）</span></p>'] });
  z.reading({ id: 'police.telnote', title: '抽屜裡的收據', label: '送件收據', style: 'slip', parent: D[3].node, inside: D[3].id, at: [0, D[3].floor + .005, -.18], rot: .2, build: sheet('telnote', .14, .09, (x, w, h) => { print(x, '送件收據', 14, 20, 16, { w: 700, a: 'left' }); hand(x, '周維安', w * .5, h * .7, 20); }), pages: ['<h3>送件收據</h3><p>電信局夜班送件一份，十一月十六日。</p><p class="hand">這個抽屜還沒開始用。<br>先放錯在這裡，已移到「十一月」。</p>'] });
}
/* 舊案 */
function cold(z, A) {
  const s1 = (t, dz, up) => { const p = A.spot(2, t, dz); return [p[0], p[1] + up, p[2]]; };
  // 四十六年的卷宗：拉出來的盒子
  z.reading({ id: 'police.lin', title: '卷宗　四十六年第十七號', label: '翻過很多次的卷宗', style: 'type', at: s1(.3, .03, .012), rot: .12, build: b => { b.box({ c: [0, 0, 0], size: [.23, .02, .31], mat: plain('#a98a58', .92), bevel: .003 }); b.plane({ c: [0, .0105, -.06], size: [.17, .07], rot: [-H, 0, 0], mat: labelMat('四十六年　十七號', { w: 256, h: 106, size: 28 }) }); b.box({ c: [.04, 0, .1], size: [.16, .012, .12], mat: 'paper' }); }, pages: ['<h3>四十六年　第十七號</h3><p>檢舉方式：電話。姓名：<b>不願具名</b>。</p><p>嫌疑人林旺枝，碼頭工人。二月九日到案。<br>三月二日，砂糖於第四倉庫尋獲，數量無誤。</p><p>結論：查無不法。</p>', '<p>承辦：周維安。自請處分，記過一次。</p><p class="hand">調閱紀錄：<br>四十七年二月　周<br>四十八年二月　周<br>四十九年二月　周<br>……<br>五十七年二月　周</p>', '<p>夾在最後一頁的剪報照片：一個男人被帶上車，低著頭。</p><p>攝影：<b>趙子衡</b></p><p class="hand">（紙邊有人另外寫了一行：我那時候二十三歲。）</p>'], note: '1957 年第十七號卷宗：不具名的電話，抓錯了林旺枝。剪報照片的攝影是趙子衡。' });
  z.reading({ id: 'police.girls', title: '卷宗　四十七年第八十三號', label: '薄薄的卷宗', style: 'type', at: s1(.62, .03, .009), rot: -.08, build: b => { b.box({ c: [0, 0, 0], size: [.23, .012, .31], mat: plain('#b99b66', .92), bevel: .003 }); b.plane({ c: [0, .0066, -.06], size: [.17, .07], rot: [-H, 0, 0], mat: labelMat('四十七年　八十三號', { w: 256, h: 106, size: 28 }) }); }, pages: ['<h3>四十七年　第八十三號</h3><p>報案人：製冰廠老闆。<br>案由：女臨時工兩名，下班後未歸。</p><p>二十三時報案，次晨五時四十分尋獲。地點：防波堤。</p>', '<p>兩人稱：在等日出。<br>問等日出做什麼，答：<b>「要拍。」</b></p><p>未帶任何違禁品。衣服濕了一半。<br>口頭告誡，請吃豆漿，結案。</p><p class="hand">一個一直講話，一個一直看錶。</p>'] });
  z.reading({ id: 'police.umbrella', title: '遺失案　五十六年三月', label: '三聯單', style: 'paper', at: s1(.86, .04, .005), rot: .3, build: sheet('pumb', .17, .23, (x, w, h) => { print(x, '遺失　三聯單', w / 2, 25, 18, { w: 700 }); for (let i = 0; i < 7; i++) rule(x, 18, 60 + i * 30, w - 36); stamp(x, '銷案', w * .72, h * .76, 40, { rot: .15 }); }), pages: ['<h3>遺失　三聯單</h3><p>物品：紅傘一把。<br>失主：<span class="hand">沈月柏</span></p><p class="hand">（「柏」字旁邊被辦事員改成「白」。她又改回來，再被改掉。）</p><p style="color:#a3261d">次日銷案　原物尋獲</p>'], note: '去年的遺失單上，她簽的是「沈月柏」。辦事員把字改掉了。' });
  // 架頂
  z.item({ id: 'police.film', name: '架頂的紙盒', desc: '一疊沒有登出來的照片，都是同一個碼頭工人，正面，抬著頭。盒子上寫：「晚報退件　勿丟」。', take: false, at: [23.95, A.levels[4] + F + .026, 17.87], rot: S + .06, build: b => { b.box({ c: [0, 0, 0], size: [.2, .05, .15], mat: plain('#6d5a3c', .9), bevel: .004 }); b.plane({ c: [0, .0255, 0], size: [.13, .06], rot: [-H, 0, 0], mat: labelMat('晚報退件　勿丟', { w: 256, h: 118, size: 30 }) }); b.plane({ c: [0, 0, .0755], size: [.13, .035], mat: labelMat('晚報退件', { w: 256, h: 70, size: 30 }) }); } });
  I.stool(z, { id: 'police.step', at: [25.8, F, 18.55], h: .45 });
  // 架底：水桶與老鼠洞旁的紙船
  z.item({ id: 'police.boat', name: '一隻紙船', desc: '用作廢的報案單摺的。船身上看得見半句話：「……找到了，謝謝。」', take: false, at: [29.4, F + .03, 15.5], rot: .7, build: b => { for (const s of [-1, 1]) { b.box({ c: [0, 0, s * .018], size: [.13, .045, .0015], rot: [s * .45, 0, 0], mat: 'paper' }); } b.box({ c: [0, .03, 0], size: [.05, .05, .0015], mat: 'paper' }); b.box({ c: [0, -.02, 0], size: [.1, .0015, .03], mat: 'paper' }); } });
  // 接漏水的桶（大廳那只的家）
  z.look({ id: 'police.ring', at: [28.85, .02, 20.3], size: [.34, .03, .34], label: '地板上的圓印', text: ['一圈鐵鏽，剛好是一只水桶的大小。桶子不在這裡。', '水直接滴在地板上。木頭已經黑了。'] }); z.cyl({ at: [28.85, F, 20.3], r: .15, h: .0015, seg: 26, mat: plain('#5a3018', .9) }); z.cyl({ at: [28.85, F + .0015, 20.3], r: .132, h: .001, seg: 26, mat: plain('#2a2018', .25) });
  // 門邊：借閱登記
  I.writingTable(z, { id: 'police.loan', at: [29.5, F, 15.6], rot: W, w: .8, d: .5 });
  z.reading({ id: 'police.loanbook', title: '調閱登記簿', label: '調閱登記簿', style: 'book', at: [29.45, F + .768, 15.6], rot: W + .1, build: b => { b.box({ c: [0, 0, 0], size: [.21, .022, .29], mat: plain('#2f3d34', .6), bevel: .003 }); b.box({ c: [.005, 0, 0], size: [.203, .017, .283], mat: 'paper' }); b.plane({ c: [0, .0115, -.05], size: [.13, .05], rot: [-H, 0, 0], mat: labelMat('調閱登記', { w: 220, h: 84 }) }); }, pages: () => ['<h3>調閱登記簿</h3><p>五十七年二月　四十六年第十七號　周<br>五十七年五月　鐘錶行調解案　顧謙（本人）<br>五十七年八月　晚報照片糾紛案　<span class="hand">女，不願留名。說「看一下就好」。看了一個下午。</span></p>', `<p>十一月十六日</p><p class="hand">${trust() ? '電話紀錄　委託調查　已告知值班員' : '（空白。筆就放在旁邊。）'}</p>`] });
}
