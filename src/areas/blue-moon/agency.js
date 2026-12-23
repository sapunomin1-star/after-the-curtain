// 偵探事務所（藍月樓上）：門廳、接待間、辦公室、檔案間、化驗間、盥洗室、起居間。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { LETTER } from '../../story/data.js';
import { I, ware, food, garment } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, THREE, PI, H, S, E, W, T, wood, plain, steel, obj, flag, say, sit, room, sheet, plate, holes, labelMat, paint, print, hand, handWrap, rule, stamp, MODELS, wallRot, tint, tool, leaf, decal, paperBase, drape, strip, ajar, pegs, basket, coinB } from './kit.js';
import { WINDOWS, F2 as F } from './windows.js';

const CH = 7.0, HH = CH - F + .05, DARK = wood('#3a2316'), OAK = ['planks', { color: '#523420' }];
const PAPER = ['wallpaper', { color: '#4a5a4c' }], PLAS = ['plaster', { color: '#8f866c', tile: 4.2 }], REC = ['wallpaper', { color: '#6f5a44' }], WAIN = wood('#40261a');

export function agency() {
  const z = new Zone({ ...ZONES.agency, sees: ZONES.agency.sees.filter(i => i !== 'cafe') }); structure(z); doors(z);   // 與樓下沒有任何開口相通
  const OFFICE = [-6.97, 7, 2.57, 14.02], FILE = [-9.95, 7, -6.85, 14], LAB = [2.45, 7, 6, 11.52], WASH = [2.45, 11.4, 6, 14.02], RECEP = [-12, 13.9, -3.48, 19], LIVE = [-3.6, 13.9, 6, 19];
  room(z, [OFFICE], () => office(z), () => ajar('agency.office', 'agency.labdoor', 'agency.filedoor'));
  room(z, [FILE], () => fileroom(z), () => ajar('agency.filedoor')); room(z, [LAB], () => lab(z), () => ajar('agency.labdoor')); room(z, [WASH], () => washroom(z), () => ajar('agency.washdoor'));
  room(z, [RECEP], () => reception(z), () => ajar('agency.office', 'agency.livedoor', 'agency.door')); room(z, [LIVE], () => living(z), () => ajar('agency.livedoor', 'agency.washdoor'));
  nav(z); z.finish(); G.cull?.boxes('agency.picture', 'agency.sofaseat.lift', 'agency.wc.tank', 'agency.medicine.door0', 'agency.bed.mattress', 'agency.wardrobe.doorR', 'agency.kit.u0.doorL', 'agency.chem.lowL'); return z;
}
const up = y => F + y, P0 = p => p.toArray ? p.toArray() : p;

/* ───────── 建築 ───────── */
function structure(z) {
  const A = o => o.zone === 'agency', sh = o => ({ ...o, base: F });
  z.floor({ rect: [-10, 7, 6, 19], y: F, mat: OAK, t: .2 }); z.floor({ rect: [-12, 14.62, -10, 19], y: F, mat: OAK, t: .2 });
  z.ceiling({ rect: [-10, 7, 6, 19], y: CH, mat: ['plaster', { color: '#6f6752', tile: 5 }] }); z.ceiling({ rect: [-12, 14.62, -10, 19], y: CH, mat: ['plaster', { color: '#6f6752', tile: 5 }] });
  const W0 = { y: F - .1, h: HH + .1, mat: 'plaster' }, list = WINDOWS.map(sh).map(o => ({ ...o, y: o.y + .1 }));
  for (const [x0, x1, s] of [[-10, -6.91, PLAS], [-6.91, 2.51, PAPER], [2.51, 6, PLAS]]) z.wall({ ...W0, from: [x0, 7.075], to: [x1, 7.075], t: .15, faces: { s }, openings: holes(list, 'n', x0, o => A(o) && o.at > x0 && o.at < x1) });
  z.wall({ ...W0, from: [5.925, 7.15], to: [5.925, 18.85], t: .15, faces: { w: PLAS }, openings: holes(list, 'e', 7.15, A) });
  z.wall({ ...W0, from: [-12, 18.925], to: [-10, 18.925], t: .15, faces: { n: PLAS } }); z.wall({ ...W0, from: [-10, 18.925], to: [-3.54, 18.925], t: .15, faces: { n: REC } }); z.wall({ ...W0, from: [-3.54, 18.925], to: [6, 18.925], t: .15, faces: { n: PLAS } }); z.wall({ ...W0, from: [-11.925, 14.6], to: [-11.925, 18.85], t: .15, faces: { e: PLAS } });
  z.wall({ ...W0, from: [-9.925, 7.15], to: [-9.925, 14.02], t: .15, faces: { e: PLAS } }); z.wall({ ...W0, from: [-9.96, 14.02], to: [-9.96, 14.62], t: .08, faces: { e: REC } });
  // 門廳與接待間之間的拱門
  z.wall({ ...W0, y: F, h: HH, from: [-10, 14.62], to: [-10, 18.85], t: .16, faces: { e: REC, w: PLAS }, openings: [{ at: 2.2, w: 2.4, h: 2.45, y: 0 }] });
  const iw = (from, to, faces, openings = []) => z.wall({ from, to, y: F, h: HH, t: .12, mat: 'plaster', faces, openings });
  iw([-6.91, 7.15], [-6.91, 13.9], { e: PAPER, w: PLAS }, [{ at: 12.9 - 7.15, w: .85, h: 2.1, y: 0 }]);
  iw([-9.85, 13.96], [-3.54, 13.96], { n: PAPER, s: REC }, [{ at: 9.85 - 5.6, w: .95, h: 2.1, y: 0 }]); iw([-3.54, 13.96], [2.51, 13.96], { n: PAPER, s: PLAS }); iw([2.51, 13.96], [5.85, 13.96], { n: PLAS, s: PLAS }, [{ at: 3.4 - 2.51, w: .8, h: 2.1, y: 0 }]);
  iw([2.51, 7.15], [2.51, 13.9], { w: PAPER, e: PLAS }, [{ at: 9.9 - 7.15, w: .85, h: 2.1, y: 0 }]);
  iw([2.57, 11.46], [5.85, 11.46], { n: PLAS, s: ['tile', { color: '#8f9a90' }] });
  iw([-3.54, 14.02], [-3.54, 18.85], { e: PLAS, w: REC }, [{ at: 16.6 - 14.02, w: .9, h: 2.1, y: 0 }]);
  z.floor({ rect: [2.57, 11.52, 5.85, 13.9], y: F + .012, t: .02, mat: ['tile', { color: '#a9b7ac' }] });
  // 踢腳、腰板、掛畫線（辦公室）
  const trim = (x0, z0, x1, z1, full) => { const L = Math.hypot(x1 - x0, z1 - z0), b = z.at([(x0 + x1) / 2, F, (z0 + z1) / 2], Math.atan2(-(z1 - z0), x1 - x0)); if (L < .02) return; if (full) { b.box({ at: [0, 0, 0], size: [L, .92, .024], mat: WAIN }); b.box({ c: [0, .94, .006], size: [L, .045, .05], mat: DARK }); const n = Math.max(1, Math.round(L / .56)); for (let i = 0; i < n; i++) b.box({ c: [-L / 2 + (i + .5) * L / n, .53, .014], size: [L / n - .1, .56, .012], mat: WAIN }); b.box({ c: [0, 2.7, .004], size: [L, .035, .03], mat: DARK }); } b.box({ at: [0, 0, .006], size: [L, .14, .03], mat: DARK }); };
  trim(-6.84, 12.44, -6.84, 7.15, 1); trim(-6.84, 13.9, -6.84, 13.36, 1); trim(-5.17, 13.89, -6.84, 13.89, 0); trim(2.45, 13.89, -5.09, 13.89, 1); trim(2.44, 7.16, 2.44, 9.44, 1); trim(2.44, 10.36, 2.44, 13.89, 1); trim(-6.85, 7.16, 2.45, 7.16, 0);
  for (const w of WINDOWS.filter(o => A(o) && ['a2', 'a3', 'a4'].includes(o.id))) { z.box({ at: [w.at, F, 7.17], size: [w.w + .3, .72, .024], mat: WAIN }); z.box({ c: [w.at, w.y - .02, 7.17], size: [w.w + .24, .04, .24], mat: DARK, bevel: .008, solid: true }); for (const s of [-1, 1]) z.box({ c: [w.at + s * (w.w / 2 + .05), w.y + w.h / 2, 7.165], size: [.1, w.h + .1, .035], mat: DARK }); z.box({ c: [w.at, up(2.49), 7.17], size: [w.w + .26, .4, .05], mat: DARK }); z.box({ c: [w.at, up(2.49), 7.197], size: [w.w + .06, .24, .012], mat: WAIN }); }
  z.box({ c: [-2.2, (up(2.7) + CH) / 2, 7.154], size: [9.3, CH - up(2.7), .008], mat: PAPER }); z.box({ c: [-2.2, up(2.7), 7.168], size: [9.3, .035, .036], mat: DARK });
  z.box({ c: [4.21, (up(2.2) + CH) / 2, 7.154], size: [3.28, CH - up(2.2), .008], mat: PLAS }); z.box({ c: [4.21, up(2.2), 7.162], size: [3.28, .035, .024], mat: DARK }); z.box({ c: [5.846, (up(2.16) + CH) / 2, 12.71], size: [.008, CH - up(2.16), 2.38], mat: PLAS }); z.box({ c: [5.84, up(2.16), 12.71], size: [.022, .035, 2.38], mat: plain('#3f5a50', .4) });
  for (const [x0, x1] of [[-6.85, -5.9], [-4.1, -3.1], [-1.3, -.3], [1.5, 2.45]]) trim(x0, 7.165, x1, 7.165, 1);
  trim(-9.85, 14.03, -6.12, 14.03, 1); trim(-5.08, 14.03, -3.6, 14.03, 1); trim(-3.61, 16.12, -3.61, 14.02, 1); trim(-3.61, 18.85, -3.61, 17.08, 1); trim(-3.6, 18.84, -9.9, 18.84, 1); trim(-9.91, 15.6, -9.91, 14.02, 1); trim(-9.91, 18.85, -9.91, 18.05, 1); trim(5.84, 18.84, -3.48, 18.84, 0);
}

/* ───────── 室內的門（不屬於任何一間，兩邊都看得到） ───────── */
function doors(z) {
  z.door({ id: 'agency.office', at: [-5.6, F, 13.96], rot: 0, w: .95, h: 2.1, style: 'glass', color: '#4b2c19', glass: ['frosted', { color: '#c8c2a4', emissive: '#a8773c', glow: .12, opacity: .86 }], label: '辦公室的門', depth: .18, trim: DARK, swing: -1 });
  z.door({ id: 'agency.filedoor', at: [-6.91, F, 12.9], rot: H, w: .85, h: 2.1, color: '#4b2c19', label: '檔案間的門', depth: .16, trim: DARK, swing: 1 });
  z.door({ id: 'agency.labdoor', at: [2.51, F, 9.9], rot: H, w: .85, h: 2.1, color: '#2f3a38', label: '化驗間的門', depth: .16, trim: DARK, swing: -1 });
  z.door({ id: 'agency.livedoor', at: [-3.54, F, 16.6], rot: H, w: .9, h: 2.1, color: '#4b2c19', label: '起居間的門', depth: .16, trim: DARK, swing: 1 });
  z.door({ id: 'agency.washdoor', at: [3.4, F, 13.96], rot: 0, w: .8, h: 2.1, color: '#5b6a60', label: '盥洗室的門', depth: .16, trim: DARK, swing: 1 });
}

/* ───────── 辦公室 ───────── */
function office(z) {
  plate(z, [2.448, up(1.72), 9.16], W, '紅燈亮時請勿開門', .4, .1, { size: 52, bg: '#d8c69a', fg: '#7b2a20' });
  // 書桌：她坐在北側，背對窗
  const DX = -2.2, DZ = 12.0, d = I.desk(z, { id: 'agency.desk', at: [DX, F, DZ], rot: S, leather: '#2f3f33' }), top = up(.77), D = d.drawers, on = (x, zz) => [DX + x, top, DZ + zz];
  I.rug(z, { at: [-2.3, F, 11.6], w: 3.9, d: 2.9, kind: 'persian', color: '#6a2a24' });
  I.bankerLamp(z, { id: 'agency.desklamp', at: on(.5, .1), rot: S, intensity: 5.5, distance: 5, on: true }); G.puzzles.phone(z, { id: 'agency', at: on(-.52, -.06), rot: S, style: 'desk' });
  I.ashtray(z, { at: on(.12, .18), butts: 5 }); I.cup(z, { at: on(.26, -.2), fill: '#2a140a' }); I.penCup(z, { at: on(.62, -.18) });
  z.box({ c: [DX - .02, top + .003, DZ - .12], size: [.5, .005, .36], mat: ['leather', { color: '#25332b' }] }); I.papers(z, { at: on(-.05, -.12), rot: S + .1, n: 3, kind: 'letter' });
  z.reading({ id: 'agency.blotter', title: '壓在桌墊下的清單', label: '桌墊下的紙', style: 'paper', at: [DX + .3, top + .0045, DZ - .02], rot: S - .15, build: sheet('todo', .14, .19, (x, w, h) => { for (let i = 0; i < 6; i++) hand(x, ['付電費', '買燈泡', '回阿成的信', '把沙發修好', '少抽一點', '—'][i], 24, 36 + i * 38, 20); }), pages: ['<p class="hand"><s>付電費</s><br>付電費<br>買燈泡（六十燭的）<br>回阿成的信。他沒有寄件地址。<br>沙發左邊彈簧<br>少抽一點</p><p class="hand">十六日晚上：銀星。九點入場，票在外套口袋。</p>'] });
  // 抽屜
  tool(z, 'recorder', { id: 'agency.recorder', desc: MODELS.recorder.desc, parent: D[3].node, inside: D[3].id, at: [0, D[3].floor + MODELS.recorder.rest, -.24], rot: H });
  z.reading({ id: 'agency.recnote', title: '錄音機的說明卡', label: '說明卡', style: 'card', parent: D[2].node, inside: D[2].id, at: [0, D[2].floor + .003, -.2], rot: .1, build: sheet('recn', .15, .1, (x, w) => { print(x, '海鷗牌　攜帶式錄音機', 18, 20, 17); for (let i = 0; i < 4; i++) rule(x, 18, 56 + i * 20, w - 36); }), pages: ['<h3>海鷗牌　攜帶式錄音機</h3><p>一卷可錄三分鐘。錄音鍵與放音鍵同時按下。</p><p class="hand">麥克風離說話的人兩公尺以內。<br>先徵得同意——或者先想好怎麼道歉。</p>'] });
  z.item({ id: 'agency.photo', name: '合照', desc: '自己和一位老先生，站在一間鐘錶行門口。', take: false, parent: D[0].node, inside: D[0].id, at: [-.14, D[0].floor + .003, -.2], rot: .12, build: sheet('agph', .12, .09, (x, w, h) => { x.fillStyle = '#4a4237'; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = '#8f8268'; x.fillRect(8, h * .66, w - 16, h * .26); x.fillStyle = '#d3c6a2'; x.beginPath(); x.arc(w * .5, h * .24, 14, 0, 7); x.fill(); for (const [u, k] of [[.36, .5], [.6, .42]]) { x.fillStyle = '#17130f'; x.fillRect(w * u - 15, h * (.92 - k), 30, h * k); x.fillStyle = '#cdb896'; x.beginPath(); x.arc(w * u, h * (.88 - k), 10, 0, 7); x.fill(); } }, { c: '#e5dabf', back: (x, w, h) => { hand(x, '修好了就會走。', 14, 34, 16); hand(x, '修不好的，至少一天對兩次。', 14, 60, 14); hand(x, '顧　一九六四', 14, 100, 14); } }) });
  z.item({ id: 'agency.flask', name: '半瓶高粱', desc: '瓶身用麥克筆畫了一條線，旁邊寫「到這裡為止」。酒面在線的下方兩指。', take: false, parent: D[6].node, inside: D[6].id, at: [-.02, D[6].floor + .13, -.16], build: B => ware.bottle(B, 0, -.13, 0, { kind: 'sorghum', level: .4 }) });
  z.item({ id: 'agency.keycase', name: '別人家的鑰匙', desc: '七把，都貼了姓氏。每一把都對應一扇後來沒有再打開的門。', take: false, parent: D[4].node, inside: D[4].id, at: [0, D[4].floor + .012, -.2], build: B => { B.torus({ c: [0, 0, 0], r: .03, t: .002, rot: [H, 0, 0], mat: 'metal' }); for (let i = 0; i < 7; i++) { const b = B.at([0, .002 * (i % 3), 0], i * .8); b.box({ c: [0, 0, .055], size: [.007, .003, .05], mat: 'brass' }); b.cyl({ c: [0, 0, .034], r: .011, h: .003, seg: 14, mat: 'brass' }); b.box({ c: [.009, 0, .074], size: [.01, .003, .006], mat: 'brass' }); b.box({ c: [-.022, 0, .034], size: [.026, .0015, .014], mat: plain('#e3d6b4') }); } } });
  I.officeChair(z, { id: 'agency.chair', at: [-3.05, F, 11.1], rot: 0, fabric: '#3f2418', turn: .5 }); sit(z, 'agency.deskseat', [-3.05, F, 11.1], .4, { label: '自己的椅子', size: [.42, .3, .42], y: .56 });
  I.armchair(z, { at: [-1.35, F, 13.2], rot: S + .25, kind: 'leather', color: '#3f2418' }); I.chair(z, { at: [-2.95, F, 13.05], rot: S - .2, seat: 'leather', fabric: '#4a2a1c', sit: 'agency.clientseat', label: '委託人的椅子' });
  // 窗、百葉、暖氣、望遠鏡
  for (const [id, x] of [['a', -5.0], ['b', -2.2], ['c', .6]]) I.blinds(z, { id: 'agency.blind' + id, at: [x, up(2.27), 7.19], rot: 0, w: 1.46, h: 1.5, open: true });
  radiator(z, -2.2, 7.29); tool(z, 'scope', { id: 'agency.scope', at: [.28, up(.75) + MODELS.scope.rest, 7.2], rot: 1.25, desc: MODELS.scope.desc });
  z.reading({ id: 'agency.scopenote', title: '窗台上的筆記', label: '便條', style: 'slip', at: [.72, up(.753), 7.21], rot: .2, build: sheet('scn', .1, .12, (x) => { hand(x, '對面', 16, 24, 18); hand(x, '22:01', 16, 52, 18); }), pages: ['<p class="hand">從這裡看得到：<br>戲院二樓的窗，四扇。<br>旅社的屋頂。<br>碼頭的燈，起霧就沒有。</p><p class="hand">隔壁大樓頂的招牌亮起來以後，<br>這扇窗什麼都看不到，只看得到自己。</p>'] });
  // 軟木板與委託信
  I.noticeBoard(z, { at: [-6.85, up(1.62), 9.75], rot: E, w: 1.9, h: 1.15, papers: 11, felt: '#8a6640', seed: 5 });
  { const b = z.at([-6.82, up(1.62), 9.75], E), pin = plain('#a02c1e', .4); for (const [x, y, x2, y2] of [[-.62, .3, .1, .36], [.1, .36, .66, .1], [.66, .1, .18, -.34], [-.62, .3, -.4, -.3]]) { const L = Math.hypot(x2 - x, y2 - y); b.box({ c: [(x + x2) / 2, (y + y2) / 2, .012], size: [L, .008, .005], rot: [0, 0, Math.atan2(y2 - y, x2 - x)], mat: plain('#c4402e') }); for (const [p, q] of [[x, y], [x2, y2]]) b.sphere({ c: [p, q, .014], r: .009, seg: 8, mat: pin }); } }
  z.use({ id: 'agency.board', at: [-6.82, up(1.62), 9.75], size: [.12, 1.15, 1.9], label: '軟木板', verb: '整理線索', range: 2.6, use: () => G.board?.open?.() });
  z.reading({ id: 'agency.letter', title: '委託信', label: '釘在牆上的信', style: 'letter', evidence: 'letter', at: [-6.835, up(1.6), 8.4], rot: wallRot(E, -.03), build: MODELS.letter.build, pages: [`<time>${LETTER.date}</time><p>${LETTER.to}</p><p class="hand big">${LETTER.body.join('<br>')}</p><p class="sub">${LETTER.ps}</p><footer>${LETTER.sign}</footer>`] });
  I.picture(z, { id: 'agency.picture', at: [-6.85, up(1.72), 7.62], rot: E, w: .42, h: .32, frame: 'black', scene: 'harbor', side: 1, label: '褪色的畫' });
  z.item({ id: 'agency.stash', name: '信封裡的鈔票', desc: '三張一百元。封面寫：「真的不行的時候」。', take: false, inside: 'agency.picture', at: [-6.842, up(1.7), 7.62], rot: wallRot(E, .1), build: sheet('stash', .15, .08, (x, w, h) => { hand(x, '真的不行的時候', 24, h * .5, 22); }) });
  // 檔案櫃、書架、海圖
  const fc = I.filing(z, { id: 'agency.filing', at: [-6.5, F, 11.45], rot: E, drawers: 3, labels: ['未結', '已結', '不收費'], files: true });
  cases(z, fc);
  I.vase(z, { at: [-6.5, up(1.01), 11.45], flowers: 'dry', vase: 'green' });
  I.bookshelf(z, { at: [.55, F, 13.72], rot: S, seed: 9, gaps: [[2, .1, .06], [3, -.2, .16]] }); z.reading({ id: 'agency.book', title: '《電影放映概論》', label: '書脊朝內的書', style: 'book', at: [.45, up(.86), 13.7], rot: S, size: [.07, .24, .2], pages: ['<h3>《電影放映概論》</h3><p>一卷三十五厘米影片，放映時間約十分鐘。換片時，放映員須在畫面右上角出現第二個圓點以前，啟動另一台機器。</p><p class="hand">書是顧先生借我的。他說：「錶匠也該知道別人怎麼量時間。」</p>', '<p>片盤之形制各廠不一。舊廠多用三孔，新廠多用六孔。經手之人，憑手感即可分辨。</p><p class="hand">夾了一張公車票，沒有寫日期。</p>'] });
  { const s = z.at([.45, up(.86), 13.72], S); s.box({ c: [0, 0, 0], size: [.045, .22, .15], mat: ['paper', { color: '#d8caa6' }] }); }
  map(z, [-3.6, up(1.72), 13.9]);
  I.wallClock(z, { at: [-.55, up(2.15), 13.9], rot: S, style: 'school', tick: true });
  z.reading({ id: 'agency.licence', title: '營業執照', label: '裱框的執照', style: 'card', at: [-.55, up(1.45), 13.885], rot: S, size: [.36, .28, .05], pages: ['<h3>霧港市政府　營業登記</h3><p>徵信業．第一一七號</p><p>「不得代為裁判，不得代為原諒。」</p><p class="hand">（後面這一句是自己用鋼筆加上去的）</p>'] }); plate(z, [-.55, up(1.45), 13.9], S, '徵信業　第一一七號', .32, .22, { size: 40, bg: '#ddd2b0' });
  // 沙發：休息
  const sf = I.sofa(z, { at: [1.98, F, 11.95], rot: W, seats: 3, kind: 'leather', color: '#4a2c1e', id: 'agency.sofaseat', lift: true }), so = sf.under;
  rest(z, [1.95, up(.46), 12.1]);
  if (so) z.item({ id: 'agency.sofacoin', name: '卡在沙發縫的硬幣', label: '硬幣', item: 'coin', quick: true, inside: so.inside, at: P0(so.at(.06, .08, .003)), build: coinB });
  I.coffeeTable(z, { at: [.85, F, 11.95], rot: H, w: 1.0, d: .48 }); z.item({ id: 'agency.tapebox', name: '便當盒', desc: '樓下的。洗乾淨了，還沒還。裡面放了三顆柳丁糖。', take: false, at: [.85, up(.42) + .03, 12.2], rot: .3, build: B => { B.box({ c: [0, 0, 0], size: [.17, .055, .12], mat: ['metal', { color: '#b4b8b4', rough: .35 }], bevel: .014 }); B.box({ c: [0, .018, 0], size: [.174, .012, .124], mat: ['metal', { color: '#a5aaa6', rough: .35 }], bevel: .004 }); } });
  I.papers(z, { at: [.85, up(.42), 11.7], rot: .5, n: 5, kind: 'news', spread: .06 }); z.item({ id: 'agency.blanket', name: '毛毯', desc: '摺得很整齊。她大部分的覺是在這裡睡的。', take: false, at: [1.98, up(.5), 12.72], rot: 0, build: B => { for (let i = 0; i < 3; i++) B.box({ c: [0, -.03 + i * .03, 0], size: [.44, .03, .3], mat: ['fabric', { color: i === 1 ? '#5b2f2a' : '#7a4a36' }], bevel: .012 }); } });
  const fl = I.floorLamp(z, { id: 'agency.floorlamp', at: [2.1, F, 13.45], style: 'reading', intensity: 9, distance: 5 });
  // 工作桌：合約、碎紙、底片都在這裡攤開
  I.longTable(z, { at: [1.55, F, 7.66], w: 1.55, d: .72, h: .76 }); G.puzzles.contractTable(z, { id: 'agency', at: [1.42, up(.76), 7.68], rot: 0 }); z.at([2.05, up(.76), 7.6]).cyl({ at: [0, 0, 0], r: .03, h: .1, mat: tint('#caa04a', .6) });
  I.stool(z, { id: 'agency.stool', at: [.75, F, 8.35], style: 'wood' });
  basket(z, [-1.2, F, 11.75], 4); z.item({ id: 'agency.crumple', name: '揉掉的回信', desc: '「月白小姐：十點十分，我會在——」只寫了這麼多。', take: false, at: [-1.2, up(.235), 11.75], build: B => { B.geom(new THREE.IcosahedronGeometry(.036, 1), plain('#e6dcc0', .9), { c: [0, 0, 0], scale: [1, .84, 1.08] }); } });
  // 角落：飲水瓶、紙箱、唱機、盆栽
  I.plant(z, { at: [-6.42, F, 7.55], kind: 'rubber' }); I.box(z, { at: [-6.55, F, 8.45], rot: .12, text: '一九六一' }); I.box(z, { at: [-6.5, F + .32, 8.42], rot: -.2, text: '勿丟' }); I.papers(z, { at: [-6.35, F, 8.98], n: 6, kind: 'news', spread: .05 });
  { const b = z.at([-6.6, F, 13.62], E); b.box({ at: [0, 0, 0], size: [.3, .86, .3], mat: ['painted', { color: '#3b5a52' }], solid: true }); b.lathe({ seg: 18, points: [[.03, .84], [.05, .92], [.125, .98], [.13, 1.2], [.12, 1.26], [.0001, 1.27]], mat: tint('#a8c4c4', .4) }); b.cyl({ at: [0, .95, 0], r: .118, r2: .121, h: .17, seg: 18, mat: tint('#7fa3a6', .55) }); b.cyl({ c: [0, .7, .17], r: .012, h: .05, axis: 'z', seg: 8, mat: 'brass' }); }
  z.use({ id: 'agency.water', at: [-6.6, up(.8), 13.62], size: [.32, .9, .32], label: '飲水瓶', verb: '倒一杯水', use: () => { G.audio?.sfx?.('water', { at: [-6.6, up(.8), 13.6], vol: .6 }); say(['水溫溫的。', '瓶子裡咕嚕一聲，像有人要開口。', '第三杯。該去做事了。'][Math.min(2, z.drunk = (z.drunk ?? -1) + 1)]); } });
  I.sideTable(z, { at: [2.1, F, 8.72], r: .27, h: .6 }); I.recordPlayer(z, { id: 'agency.records', at: [2.1, up(.605), 8.72], rot: W, label: '雨夜', sound: 'jazz' });
  I.coatRack(z, { at: [-4.55, F, 13.55], coats: 1, hat: true });
  // 天花燈、電扇、開關
  const fan = I.ceilingFan(z, { id: 'agency.fan', at: [-1.7, CH, 10.3], drop: .55, speed: .35, cord: true });
  const pl = I.pendant(z, { at: [-4.3, CH, 10.6], drop: .7, style: 'enamel', shade: '#2f4a3c', color: '#ffcb90', intensity: 9, distance: 7, on: false }); z.toggle({ id: 'agency.officesw', at: [-4.95, up(1.3), 13.885], rot: S, lights: [pl.light], on: false, label: '辦公室的燈' });
  // 樓下招牌的藍光穿過百葉窗
  z.light({ at: [-3.6, 5.3, 4.3], kind: 'spot', dir: [.04, -.05, 1], angle: .74, penumbra: .4, color: '#4aa2f5', intensity: 95, distance: 19, shadow: true, flicker: .12, priority: 1.2, id: 'agency.neon' }); z.light({ at: [-2.4, up(1.7), 7.7], color: '#3f8fe0', intensity: 1.4, distance: 4.5, flicker: .12, id: 'agency.neonfill' });
  z.light({ at: [.9, up(1.6), 7.7], color: '#d9854a', intensity: 1.6, distance: 3.6, id: 'agency.streetfill' });
}
/** 窗下的鑄鐵暖氣片 */
function radiator(z, x, zz) { const m = plain('#a59f8b', .5, .2), b = z.at([x, F, zz]), n = 14; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * .066; for (const k of [-.04, .04]) b.cyl({ c: [u, .36, k], r: .017, h: .5, seg: 7, mat: m }); for (const y of [.12, .61]) b.box({ c: [u, y, 0], size: [.056, .055, .13], mat: m, bevel: .012, seg: 1 }); } for (const s of [-1, 1]) b.box({ at: [s * .4, 0, 0], size: [.04, .1, .12], mat: m }); b.cyl({ at: [.52, 0, 0], r: .013, h: .15, seg: 8, mat: 'brass' }); b.cyl({ at: [.52, .13, 0], r: .024, h: .04, seg: 10, mat: 'brass' }); b.solid({ at: [0, 0, 0], size: [.96, .64, .14], surface: 'metal' }); }
/** 舊案檔案（辦公室與檔案間共用寫法） */
function folder(key, color, title) { return B => { B.box({ c: [0, 0, 0], size: [.3, .012, .22], mat: plain(color, .85) }); B.box({ c: [-.09, 0, -.115], size: [.1, .008, .018], mat: plain(color, .85) }); B.plane({ c: [.04, .0065, 0], size: [.16, .07], rot: [-H, 0, 0], mat: labelMat(title, { w: 260, h: 114, bg: '#e8dcb8', fg: '#2a1d12', size: 40 }) }); }; }
function cases(z, fc) {
  const put = (i, id, title, label, color, pages) => { const d = fc.drawers[i]; z.reading({ id: 'agency.' + id, title, label, style: 'type', parent: d.node, inside: d.id, at: [0, .12, -.075], rot: [1.25, 0, 0], build: folder(id, color, label), pages }); };
  put(0, 'case1', '未結　第十一號', '燕子號的廚師', '#b99a62', ['<h3>未結．第十一號</h3><p>委託人：船員阿成</p><p>一九六五年九月，貨輪「燕子號」在外海熄火四十分鐘。靠岸時，少了一名廚師，多了一鍋還熱著的粥。</p><p>船長、大副、輪機長的說法一致，一字不差。</p>', '<p>不同的人說同一件事，通常會有一點不一樣。<br>一字不差的，多半是抄來的。</p><p class="hand">廚師的刀還寄放在 114 號寄物櫃，每年有人去付錢。</p>']);
  put(1, 'case2', '已結　第二十六號', '當鋪的懷錶', '#8f9a72', ['<h3>已結．第二十六號</h3><p>委託人：顧謙鐘錶行</p><p>失竊懷錶一只，三日後出現在當鋪，指針停在竊案發生前兩小時。</p><p>不是小偷把錶弄停，是店裡的鐘都快了兩小時：學徒為了早點下班。</p>', '<p>懷錶尋回。學徒沒有被開除。</p><p class="hand">顧先生付了雙倍，又說不能告訴學徒。</p>']);
  put(2, 'case3', '不收費　第三號', '找貓', '#a4714e', ['<h3>不收費．第三號</h3><p>委託人：樓下，江小姐</p><p>黑貓一隻，名「降 B」。三天沒有回來。</p><p>尋獲地點：銀星大戲院後巷，正在吃放映員的便當。</p>', '<p class="hand">放映員說他不知道那是誰的貓，但是他每天都多帶一條魚。</p>']);
}
function map(z, at) { // 霧港全圖
  const key = paint('ag:map', 900, 640, (x, w, h) => { paperBase(x, w, h, { c: '#d9cda6', seed: 11, fold: [['x', .33], ['x', .66], ['y', .5]] }); x.fillStyle = 'rgba(74,112,122,.55)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, 120); x.bezierCurveTo(w * .7, 180, w * .5, 90, w * .3, 150); x.bezierCurveTo(w * .15, 190, 40, 150, 0, 210); x.fill(); x.strokeStyle = '#6b4a2a'; x.lineWidth = 3; for (const y of [250, 372, 500]) { x.beginPath(); x.moveTo(30, y); x.lineTo(w - 30, y + 10); x.stroke(); } for (const u of [160, 330, 520, 700, 820]) { x.beginPath(); x.moveTo(u, 200); x.lineTo(u + 12, h - 40); x.stroke(); } const box = (a, b, c, d, t) => { x.fillStyle = 'rgba(140,90,50,.35)'; x.fillRect(a, b, c, d); x.strokeRect(a, b, c, d); print(x, t, a + 6, b + d / 2 - 11, 20, { c: '#3a2414' }); }; box(345, 262, 160, 98, '銀星大戲院'); box(540, 262, 128, 60, '海燕旅社'); box(350, 386, 120, 56, '藍月'); box(548, 386, 110, 56, '分局'); box(712, 386, 98, 90, '高公館'); box(170, 262, 120, 70, '舊館'); print(x, '霧　港　市　街　圖', 40, h - 46, 28, { c: '#3a2414' }); hand(x, '北塔？', 206, 236, 22, { c: '#a02c1e' }); x.strokeStyle = '#a02c1e'; x.lineWidth = 3; x.beginPath(); x.ellipse(236, 238, 58, 26, -.1, 0, 7); x.stroke(); });
  const b = z.at(at, S); b.box({ c: [0, 0, .008], size: [1.42, 1.02, .016], mat: wood('#2f1d12') }); b.plane({ c: [0, 0, .0168], size: [1.36, .966], mat: key });
  z.look({ id: 'agency.map', at: [at[0], at[1], at[2] - .03], size: [1.4, 1, .06], label: '霧港市街圖', text: ['戲院、旅社、碼頭，走路都不到五分鐘。', '舊館旁邊有一個紅筆畫的圈。是我自己畫的，畫的時候還不知道為什麼。', '圖例寫著：一九五九年測繪。那時候鐵橋還通。'] });
}
/** 在沙發上休息，選擇等到幾點 */
function rest(z, at) {
  const opts = [[T(22, 30), '晚上十點半'], [T(23, 0), '晚上十一點'], [T(24, 0), '午夜'], [T(24, 35), '零點三十五分'], [T(25, 30), '一點半'], [T(27, 0), '凌晨三點'], [T(28, 30), '凌晨四點半'], [T(29, 45), '清晨五點三刻']];
  z.use({ id: 'agency.rest', at, size: [.8, .3, .84], label: '沙發', verb: '躺一下', range: 2.1, use: async () => {
    const now = G.state.S.time, list = opts.filter(o => o[0] > now + 300).slice(0, 5), f = t => `${String(Math.floor(t / 3600) % 24).padStart(2, '0')}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
    if (!list.length) { say('天快亮了。現在睡著，就什麼都趕不上了。'); return; }
    const v = await G.ui.choose({ title: '躺到幾點？', text: `現在 ${f(now)}。雨打在鐵皮雨棚上，節奏很穩。`, options: [{ label: '十五分鐘就好', note: f(now + 900), value: now + 900 }, ...list.map(([t, n]) => ({ label: n, note: f(t), value: t }))] });
    if (!v) return; const lines = ['睡著以前，樓下的歌剛好唱完。', '夢裡有人一直在敲一扇沒有門把的門。', '沙發左邊的彈簧，還是沒有修。', '醒來的時候，雨小了一點。又好像沒有。'];
    await G.ui.fade(1, .9); G.clock.skip(v - G.state.S.time); await new Promise(r => setTimeout(r, 500)); await G.ui.fade(0, 1.1); say(lines[(G.state.S.obj['agency.naps'] || 0) % lines.length]); G.state.obj('agency.naps', (G.state.S.obj['agency.naps'] || 0) + 1);
  } });
}

/* ───────── 檔案間 ───────── */
function fileroom(z) {
  
  {
    const a = I.filing(z, { id: 'agency.fileA', at: [-9.5, F, 8.6], rot: E, drawers: 3, labels: ['1962–63', '1964', '1965'] }), b = I.filing(z, { id: 'agency.fileB', at: [-9.5, F, 9.12], rot: E, drawers: 3, labels: ['1966', '1967', '1968'] });
    const put = (c, i, id, title, label, color, pages, o = {}) => { const d = c.drawers[i]; z.reading({ id: 'agency.' + id, title, label, style: 'type', parent: d.node, inside: d.id, at: [0, .12, -.075], rot: [1.25, 0, 0], build: folder(id, color, label), pages, ...o }); };
    put(a, 1, 'old64', '一九六四年．第九號', '退回的委託', '#b99a62', ['<h3>一九六四年．第九號</h3><p>委託人要求證明妻子說謊。</p><p>查證三週。妻子說的每一句話都是真的。說謊的是委託人給我的那張時間表。</p>', '<p>委託退回。訂金退回。</p><p class="hand">以後收案，先查委託人。</p>']);
    put(b, 1, 'old67', '一九六七年．第四號', '剪報：更正啟事', '#8f8f86', ['<h3>霧港晚報（剪報）</h3><p>一九五七年十月　「巡官周某逮捕無辜碼頭工人，苦主獲釋」　記者　趙子衡</p><hr><p class="sub">更正啟事（同年十一月，第八版右下，約火柴盒大小）</p><p>本報前載周巡官一節，匿名電話來源經查另有其人，特此更正。</p>', '<p class="hand">一九六七年，周巡官來過一次。沒有委託什麼，只問我：查錯了的人，後來都怎麼樣。</p>']);
    put(b, 2, 'old68', '一九六八年．第十七號', '試鏡照片的真偽', '#9a6a4a', ['<h3>一九六八年．第十七號</h3><p>委託人：匿名（女）</p><p>委託內容：查證一張宣傳照上，誰被裁掉了。</p><p>結論：照片右邊原本還有一個人。裁切線旁邊，留著半隻手，食指沾墨水。</p>', '<p class="hand">她看完只說：「她一定會說，這樣構圖比較好。」<br>沒有留名字。付的是現金，信封有茉莉花的味道。</p>']);
    I.filing(z, { id: 'agency.fileC', at: [-9.5, F, 9.64], rot: E, drawers: 2, labels: ['照片', '錄音'] });
  }
  X.shelf(z, { at: [-9.62, F, 11.6], rot: E, w: 2.2, h: 2.1, d: .4, fill: 'boxes', seed: 8 }); X.shelf(z, { at: [-7.2, F, 9.2], rot: W, w: 2.6, h: 2.1, d: .4, fill: 'boxes', seed: 3 });
  X.crate(z, { id: 'agency.box1', at: [-8.9, F, 13.4], size: [.48, .34, .38], label: '搬家時沒拆的箱子', variant: 'plain' }); I.suitcase(z, { at: [-9.4, F, 13.35], stand: true });
  I.books(z, { at: [-9.5, up(.72), 9.64], n: 5 });
  const bulb = z.glowMat('#ffd9a0', 2.4), l = z.light({ at: [-8.4, up(2.25), 10.6], color: '#ffd09a', intensity: 9, distance: 6, mats: [bulb], on: false }); z.cyl({ c: [-8.4, CH - .37, 10.6], r: .004, h: .74, seg: 6, mat: 'black' }); z.sphere({ c: [-8.4, up(2.42), 10.6], r: .042, mat: bulb }); z.toggle({ id: 'agency.filesw', at: [-8.1, up(1.9), 10.6], rot: 0, lights: [l], on: false, label: '拉繩', style: 'pull', build: n => { n.cyl({ c: [0, .2, 0], r: .0025, h: .62, seg: 5, mat: plain('#c9bfa0') }); n.sphere({ c: [0, -.12, 0], r: .014, seg: 8, mat: 'brass' }); } });
  z.look({ id: 'agency.tally', at: [-7.0, up(.45), 8.0], size: [.12, .4, .5], range: 2.2, enabled: () => G.player.crouching, label: '架子底下的牆', text: ['前一個房客用鉛筆畫的「正」字，一共四十七個。最後一個少一畫。'] });
}

/* ───────── 化驗間 ───────── */
function lab(z) {
  
  z.box({ at: [4.2, F, 7.5], size: [3.2, .8, .66], mat: ['painted', { color: '#46564e' }], solid: true }); z.box({ c: [4.2, up(.825), 7.5], size: [3.28, .05, .72], mat: ['plain', { color: '#23282a', rough: .3 }], solid: true, bevel: .008 }); z.box({ c: [4.2, up(1.0), 7.16], size: [3.2, .3, .02], mat: ['tile', { color: '#c8cfc4' }] });
  for (let i = 0; i < 4; i++) z.box({ c: [3.0 + i * .8, up(.42), 7.836], size: [.72, .66, .012], mat: ['painted', { color: '#3c4a43' }], bevel: .004 });
  G.puzzles.comparator(z, { id: 'agency', at: [3.35, up(.85), 7.52], rot: 0 });
  {
    const c = I.glassCabinet(z, { id: 'agency.chem', at: [5.6, F, 9.55], rot: W, light: false }), P = p => p.toArray ? p.toArray() : p;
    const s1 = P(c.shelf(1, .1, .02)); tool(z, 'luminol', { id: 'agency.luminol', at: [s1[0], s1[1] + MODELS.luminol.rest, s1[2]], rot: W, inside: 'agency.chem.doorR', desc: MODELS.luminol.desc });
    for (const [i, x, col, hh] of [[0, -.3, '#7a3f1a', .15], [0, -.12, '#2f5a4a', .13], [0, .12, '#7a3f1a', .16], [1, -.28, '#4a6a86', .14], [2, -.3, '#8a7a3a', .12], [2, -.1, '#7a3f1a', .17], [2, .2, '#c8cfd0', .1], [3, -.2, '#7a3f1a', .13]]) { const b = z.at(P(c.shelf(i, x, -.03)), W); b.cyl({ at: [0, 0, 0], r: .034, h: hh * .72, mat: tint(col, .8) }); b.cyl({ at: [0, hh * .72, 0], r: .014, h: hh * .28, mat: tint(col, .8) }); b.cyl({ at: [0, hh * .96, 0], r: .017, h: .02, mat: plain('#1b1a18', .4) }); b.plane({ c: [0, hh * .36, .035], size: [.045, .04], mat: labelMat(['碘', '硝酸銀', '定影', '酒精', '丙酮', '硫代', '棉', '水'][(i * 3 + (x * 10 | 0) + 9) % 8], { w: 90, h: 80, bg: '#e6dcc0', fg: '#2a1d12', size: 34 }) }); }
    z.reading({ id: 'agency.labnote', title: '發光氨的用法', label: '櫃門上的字條', style: 'slip', inside: 'agency.chem.lowL', at: P(c.low(-.2, .1)), rot: W, build: sheet('lbn', .14, .16, (x) => { hand(x, '要全黑。', 24, 36, 24); hand(x, '噴一次，等三秒。', 24, 78, 18); hand(x, '漂白水也會亮。', 24, 112, 18); }), pages: ['<p class="hand">發光氨：<br>要全黑。關燈、關手電筒。<br>噴一次，等三秒。藍的才算。<br><br>漂白水也會亮。鐵鏽也會。<br>亮了只代表「這裡擦過」，不代表是誰。</p>'] });
    I.basin(z, { id: 'agency.labsink', at: [4.6, F, 11.175], rot: S, style: 'wall' });
    I.stool(z, { id: 'agency.labstool', at: [3.4, F, 8.6], style: 'wood', h: .6 });
    I.curtains(z, { id: 'agency.blackout', at: [4.2, up(2.32), 7.17], rot: 0, w: 1.15, h: 1.25, kind: 'fabric', color: '#141414', open: 0 });
  }
  // 工作檯上：搪瓷顯影盤、量杯、燒瓶、試管架
  { const y = up(.85), en = plain('#c9ccc0', .35); for (const [x, zz, c] of [[5.02, 7.5, '#3a2a1a'], [5.42, 7.5, '#5a6a66']]) { z.box({ at: [x, y, zz], size: [.34, .008, .27], mat: en }); for (const s of [-1, 1]) { z.box({ at: [x + s * .167, y, zz], size: [.008, .045, .27], mat: en }); z.box({ at: [x, y, zz + s * .132], size: [.34, .045, .008], mat: en }); } z.box({ at: [x, y + .022, zz], size: [.326, .004, .256], mat: ['glass', { color: c, opacity: .75 }] }); }
    z.lathe({ at: [4.72, y, 7.34], seg: 16, points: [[.001, .001], [.055, .001], [.055, .012], [.016, .1], [.016, .15], [.022, .155]], mat: tint('#a9c0bc', .45) }); z.cyl({ at: [2.86, y, 7.34], r: .03, h: .2, seg: 16, mat: tint('#b4c4c0', .4) }); z.cyl({ at: [2.86, y + .002, 7.34], r: .027, h: .11, seg: 16, mat: tint('#7a4a1e', .8) });
    z.box({ at: [4.0, y, 7.3], size: [.26, .02, .07], mat: DARK }); z.box({ at: [4.0, y + .07, 7.3], size: [.26, .012, .07], mat: DARK }); for (const s of [-1, 1]) z.box({ at: [4.0 + s * .124, y, 7.3], size: [.012, .082, .07], mat: DARK }); for (let i = 0; i < 5; i++) z.cyl({ at: [3.91 + i * .045, y + .02, 7.3], r: .009, h: .1, seg: 10, mat: tint(['#8a3f1a', '#a9c0bc', '#4a6a86', '#a9c0bc', '#7a7a3a'][i], .7) }); }
  // 顯微鏡（可以湊近看）
  { const b = z.at([4.45, up(.85), 7.55], -.2), m = ['metal', { color: '#1f2426', rough: .3 }]; b.box({ c: [0, .012, 0], size: [.13, .024, .18], mat: m, bevel: .008 }); b.box({ c: [0, .12, -.06], size: [.035, .22, .04], mat: m, bevel: .01 }); b.box({ c: [0, .1, .02], size: [.11, .012, .11], mat: m, bevel: .003 }); b.cyl({ c: [0, .24, .0], r: .017, h: .16, rot: [.5, 0, 0], mat: 'brass' }); b.cyl({ c: [0, .145, .015], r: .012, h: .06, mat: 'brass' }); b.cyl({ c: [0, .31, .042], r: .02, h: .03, rot: [.5, 0, 0], mat: m }); for (const s of [-1, 1]) b.cyl({ c: [s * .03, .15, -.06], r: .018, h: .016, axis: 'x', mat: 'brass' }); }
  z.look({ id: 'agency.scopelab', at: [4.45, up(1.03), 7.55], size: [.18, .36, .24], label: '顯微鏡', verb: '湊近看', text: ['玻片上是一根灰色羊毛。上個案子留下的，忘了收。', '調焦輪有點鬆。看久了，會以為是海面。'] });
  // 晾著的照片
  z.box({ c: [4.2, up(1.95), 8.1], size: [3.2, .004, .004], mat: plain('#c9bfa0') });
  for (const [i, x] of [3.0, 3.3, 4.75, 5.05].entries()) z.item({ id: 'agency.print' + i, name: ['碼頭，清晨', '空的椅子', '對面的窗', '自己的影子'][i], desc: ['霧。船。沒有人。', '戲院後門外的一把椅子。每天早上都換一個方向。', '從事務所拍的，戲院二樓。第三扇窗的窗簾比其他三扇舊。', '曝光過度。看不出是在追人，還是在躲雨。'][i], take: false, at: [x, up(1.86), 8.1], rot: wallRot(0, (i % 2 ? 1 : -1) * .05), build: sheet('prn' + i, .13, .1, (xx, w, h) => { const g = xx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#b9bab4', '#8d8c84', '#22262a', '#d8d6cc'][i]); g.addColorStop(1, ['#5b5f5e', '#2e2d29', '#0c0e10', '#9a988e'][i]); xx.fillStyle = g; xx.fillRect(8, 8, w - 16, h - 16); xx.fillStyle = '#15171a'; if (i === 0) xx.fillRect(w * .5, h * .5, w * .3, 9); if (i === 1) { xx.fillRect(w * .42, h * .4, 5, h * .4); xx.fillRect(w * .42, h * .58, w * .16, 5); xx.fillRect(w * .56, h * .58, 5, h * .22); } if (i === 2) { xx.fillStyle = '#d6b169'; for (let k = 0; k < 4; k++) xx.fillRect(w * (.14 + k * .2), h * .34, w * .12, h * .26); } if (i === 3) { xx.beginPath(); xx.ellipse(w * .5, h * .7, 14, 52, .3, 0, 7); xx.fill(); } }, { c: '#e9e6dc' }) });
  const red = z.glowMat('#ff3a28', 1.8), rl = z.light({ at: [5.6, up(2.0), 8.0], color: '#ff3b26', intensity: 1.1, distance: 5, mats: [red], on: false }), wb = z.glowMat('#ffe6bc', 2.4), wl = z.light({ at: [4.1, up(2.2), 9.4], color: '#ffdba8', intensity: 7.5, distance: 6, mats: [wb], on: false });
  z.box({ c: [5.79, up(2.05), 8.0], size: [.1, .22, .16], mat: plain('#1f1c1a') }); z.box({ c: [5.735, up(2.05), 8.0], size: [.012, .16, .11], mat: red }); z.cyl({ c: [4.1, CH - .35, 9.4], r: .004, h: .7, seg: 6, mat: 'black' }); z.sphere({ c: [4.1, up(2.46), 9.4], r: .045, mat: wb }); z.lathe({ at: [4.1, up(2.48), 9.4], points: [[.03, .06], [.05, .05], [.17, -.02], [.172, -.02], [.05, .058], [.03, .07]], mat: ['painted', { color: '#dcd8c6', side: 2 }] });
  z.toggle({ id: 'agency.labsw', at: [2.575, up(1.35), 10.55], rot: E, lights: [wl], on: false, label: '白燈' }); z.toggle({ id: 'agency.labred', at: [2.575, up(1.35), 10.72], rot: E, lights: [rl], on: false, label: '紅色安全燈', plate: plain('#7b2a20') });
  plate(z, [3.6, up(1.75), 11.398], S, '元　素　週　期　表', .9, .6, { size: 60, bg: '#cfd2bc' }); I.trashBin(z, { id: 'agency.bin', at: [5.5, F, 11.05] });
}

/* ───────── 盥洗室 ───────── */
function washroom(z) {
  const P = p => p.toArray ? p.toArray() : p;
  {
    I.bathtub(z, { id: 'agency.tub', at: [4.92, F + .012, 11.95], rot: S, water: 0 });
    const t = I.toilet(z, { id: 'agency.wc', at: [5.495, F + .012, 13.3], rot: W }); if (t.tank) z.item({ id: 'agency.watch', name: '防水袋裡的懷錶', desc: '走得很準。袋子上寫：「阿成寄放。等他不搬了再還。」', take: false, inside: t.tank.id, at: P(t.tank.inside(.02, .05)), build: B => { B.cyl({ c: [0, 0, 0], r: .024, h: .01, axis: 'z', seg: 28, mat: ['metal', { color: '#c8c4b6', rough: .25 }] }); B.cyl({ c: [0, 0, .0055], r: .02, h: .001, axis: 'z', seg: 28, mat: plain('#efe8d4') }); B.torus({ c: [0, .03, 0], r: .007, t: .0015, mat: 'metal' }); B.box({ c: [0, .007, .0065], size: [.0015, .014, .001], mat: 'black' }); B.box({ c: [.005, 0, .0065], size: [.011, .0015, .001], mat: 'black' }); } });
    I.basin(z, { id: 'agency.basin', at: [3.12, F + .012, 11.745], rot: 0 });
    const w = I.wallCupboard(z, { id: 'agency.medicine', at: [3.12, up(1.42), 11.52], rot: 0, w: .56, mirror: true, single: true, shelves: 2, d: .16 }); z.item({ id: 'agency.pills', name: '安眠藥', desc: '開藥日期是三年前。滿的。', take: false, inside: 'agency.medicine.door0', at: P(w.shelf(1, .08, 0, .035)), build: B => { B.cyl({ c: [0, 0, 0], r: .018, h: .06, mat: tint('#7a4a1e', .8) }); B.cyl({ c: [0, .036, 0], r: .019, h: .014, mat: plain('#e9e4d6') }); B.plane({ c: [0, 0, .0185], size: [.028, .03], mat: labelMat('睡前', { w: 60, h: 64, bg: '#efe8d4', fg: '#2a1d12', size: 26 }) }); } });
  }
  // 腰高的瓷磚、毛巾桿、踏腳墊
  const tl = ['tile', { color: '#8f9a90' }]; z.box({ c: [5.843, up(.78), 12.7], size: [.012, 1.52, 2.36], mat: tl }); z.box({ c: [4.86, up(.78), 13.893], size: [1.96, 1.52, .012], mat: tl }); z.box({ c: [2.577, up(.78), 12.7], size: [.012, 1.52, 2.36], mat: tl }); for (const [c, s] of [[[5.836, up(1.555), 12.7], [.03, .035, 2.36]], [[4.86, up(1.555), 13.886], [1.96, .035, .03]], [[2.584, up(1.555), 12.7], [.03, .035, 2.36]]]) z.box({ c, size: s, mat: plain('#3f5a50', .4) });
  z.cyl({ c: [2.64, up(1.25), 12.9], r: .008, h: .55, axis: 'z', seg: 8, mat: 'metal' }); strip(z.at([2.655, up(1.25), 12.9], E), 0, 0, 0, .34, .5, '#8f8674', { folds: 2 }); z.box({ c: [4.7, up(.022), 12.62], size: [.62, .02, .4], mat: ['fabric', { color: '#6a5a4c', tile: .14 }] });
  // 管線漏水：樓下廚房那只桶子的正上方
  z.look({ id: 'agency.leak', at: [4.35, up(.08), 12.75], size: [.5, .1, .5], label: '地上的水漬', text: ['磁磚縫裡的水一直乾不了。下面是藍月的廚房。', '江小姐說桶子她放就好，反正兩邊都沒錢。'] }); z.box({ c: [4.35, F + .0135, 12.75], size: [.62, .002, .46], mat: ['glass', { color: '#5a6d6a', opacity: .4 }] });
  const g = z.glowMat('#ffe2b4', 2.2), l = z.light({ at: [4.2, up(2.3), 12.75], color: '#ffd6a2', intensity: 3.6, distance: 4.5, mats: [g], on: false }); z.sphere({ c: [4.2, up(3.1), 12.75], r: .09, mat: g }); z.toggle({ id: 'agency.washsw', at: [2.83, up(1.3), 13.895], rot: S, lights: [l], on: false, label: '盥洗室的燈' });
}

/* ───────── 門廳與接待間 ───────── */
function reception(z) {
  // 門廳：衣帽、雨具、等候的長椅
  I.hookRail(z, { at: [-11.85, up(1.65), 16.4], rot: E, hooks: 5, coats: 1 }); I.umbrellaStand(z, { at: [-11.55, F, 17.9], umbrellas: 2 }); I.doormat(z, { at: [-10.62, F + .002, 15.6], rot: H, text: '擦鞋' });
  I.mirror(z, { at: [-11.846, up(1.55), 17.55], rot: E, w: .4, h: .62, frame: 'wood', shape: 'oval', age: .5 }); I.plant(z, { at: [-10.5, F, 18.4], kind: 'aspidistra' });
  plate(z, [-11.0, up(1.6), 18.848], S, '來之前　請先想好　要不要知道', .92, .2, { size: 66 });
  // 接待桌：四年前就沒有接待員了
  const DX = -5.15, DZ = 16.9, d = I.writingTable(z, { id: 'agency.recep', at: [DX, F, DZ], rot: E, count: 2, w: 1.25 }), top = up(.755), D = d.drawers;
  I.typewriter(z, { id: 'agency.typer', at: [DX - .02, top, DZ + .12], rot: E, text: '茲證明' }); I.chair(z, { at: [DX + .62, F, DZ + .08], rot: W, id: 'agency.recepchair' });
  I.bell(z, { id: 'agency.bell', at: [DX - .2, top, DZ - .46], onRing: () => { if (!z.rung) { z.rung = 1; say('按了也只有自己會出來應門。'); } } }); I.papers(z, { at: [DX + .02, top, DZ - .3], rot: E + .1, n: 4, kind: 'ledger' });
  I.tableLamp(z, { id: 'agency.receplamp', at: [DX + .1, top, DZ + .5], style: 'pleat', intensity: 8, distance: 6 });
  z.reading({ id: 'agency.visitors', title: '來客登記簿', style: 'book', at: [DX - .12, top + .002, DZ - .16], rot: W + .12, build: B => { B.box({ c: [0, .01, 0], size: [.2, .02, .27], mat: ['fabric', { color: '#3a4a52' }] }); B.box({ c: [.003, .01, 0], size: [.197, .015, .262], mat: 'paper' }); B.plane({ c: [0, .0205, -.03], size: [.11, .06], rot: [-H, 0, 0], mat: labelMat('來客', { w: 180, h: 98, bg: '#d8c69a', fg: '#2a1d12' }) }); },
    pages: ['<h3>來客登記　十一月</h3><table><tr><td>二日</td><td>電力公司</td><td>催繳</td></tr><tr><td>五日</td><td>電力公司</td><td>又催繳</td></tr><tr><td>九日</td><td>顧先生</td><td>送鐘來，沒有收錢</td></tr><tr><td>十三日</td><td>（未留姓名）</td><td>深色大衣，圍巾。坐了十分鐘</td></tr><tr><td>十四日</td><td>樓下江小姐</td><td>問樓上地板為什麼半夜會響</td></tr></table>', '<p class="hand">十三日那位：手上有墨水。問我收不收「還沒有發生的案子」。<br>我說要看是什麼。她說，那她再想想。<br>走的時候把椅子推回原位，對得很齊。</p>'] });
  z.reading({ id: 'agency.resign', title: '辭呈', label: '舊信', style: 'letter', parent: D[1].node, inside: D[1].id, at: [0, D[1].floor + .003, -.18], build: sheet('resign', .14, .2, (x) => { hand(x, '老闆：', 20, 34, 20); for (let i = 0; i < 4; i++) rule(x, 20, 70 + i * 30, 160); }), pages: ['<p class="hand">老闆：<br><br>我要結婚了。不是因為薪水。（薪水也是。）<br>打字機的 A 鍵會卡，要用左手小指。<br>您每次說「沒事」的時候，記得先去吃飯。</p><footer>阿芬　一九六四．六</footer>'] });
  z.item({ id: 'agency.ribbon', name: '備用色帶', desc: '還沒拆封，日期是一九六四年。', take: false, parent: D[0].node, inside: D[0].id, at: [0, D[0].floor + .018, -.18], build: B => { B.box({ c: [0, 0, 0], size: [.06, .03, .06], mat: plain('#a83a2c', .5), bevel: .003 }); B.plane({ c: [0, .0155, 0], size: [.05, .03], rot: [-H, 0, 0], mat: labelMat('色帶', { w: 100, h: 60, bg: '#e8dcc0', fg: '#2a1d12' }) }); } });
  // 等候區
  I.sofa(z, { at: [-7.5, F, 14.48], rot: 0, seats: 2, kind: 'fabric', color: '#4a5a52', style: 'modern', sit: 'agency.wait' }); I.coffeeTable(z, { at: [-7.5, F, 15.42], w: .95, d: .46, rack: true });
  z.reading({ id: 'agency.magazine', title: '《銀幕月刊》十月號', label: '過期的電影雜誌', style: 'news', at: [-7.6, up(.422), 15.42], rot: .25, build: B => { B.box({ c: [0, .004, 0], size: [.21, .008, .28], mat: 'paper' }); B.plane({ c: [0, .0084, 0], size: [.208, .278], rot: [-H, 0, 0], mat: paint('ag:mag', 320, 428, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24505a'); g.addColorStop(1, '#0f2026'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#e6c9a0'; x.beginPath(); x.ellipse(w * .54, h * .48, 62, 84, .1, 0, 7); x.fill(); x.fillStyle = '#15100d'; x.beginPath(); x.ellipse(w * .5, h * .4, 84, 80, .1, 3.0, 6.6); x.fill(); print(x, '銀　幕', 24, 20, 58, { c: '#f1e2b8' }); print(x, '沈月白：「我只想演沒有台詞的人。」', 20, h - 52, 17, { c: '#f1e2b8' }); }) }); }, pages: ['<h3>專訪沈月白</h3><p>問：與葉晴導演合作七部片，有沒有吵過架？</p><p>答：每天。她覺得最後一格應該是黑的，我覺得應該是海。</p><p>問：後來呢？</p><p>答：後來就拍了一片黑色的海。</p>', '<h3>編者的話</h3><p>本刊截稿時，《潮汐以南》片頭字幕仍在修訂中，導演一欄請以院方公布為準。</p><p class="hand">（這一句被人用指甲劃了一道）</p>'] });
  I.ashtray(z, { at: [-7.2, up(.42), 15.5], butts: 2 });
  // 地毯底下的腳印：以前是舞蹈教室
  const rug = I.rug(z, { id: 'agency.rug', at: [-7.3, F, 16.95], w: 2.3, d: 1.5, kind: 'deco', color: '#3c5048', fold: .3 }); 
  for (const [i, [x, zz, a, l]] of [[-7.15, 16.7, .2, 1], [-6.95, 16.95, -.3, 0], [-6.65, 16.65, .5, 1], [-6.5, 17.0, 0, 0], [-6.75, 17.3, 1.2, 1], [-7.05, 17.35, 1.0, 0]].entries()) { const b = z.at([x, F + .0012, zz], a), m = plain(l ? '#cfc09a' : '#93452f', .9); b.geom(new THREE.CircleGeometry(.05, 18), m, { rot: [-H, 0, 0], scale: [.8, 1.6, 1] }); b.geom(new THREE.CircleGeometry(.034, 14), m, { c: [0, 0, .13], rot: [-H, 0, 0] }); void i; }
  z.look({ id: 'agency.steps', at: [-6.8, up(.04), 17.0], size: [.9, .06, .9], inside: 'agency.rug', label: '漆在地板上的腳印', text: ['狐步舞。左腳白漆，右腳紅漆，從一到六。', '搬進來那年聽說這裡以前是舞蹈教室。第六步走到牆邊就停了。'] });
  // 南牆：舞蹈教室留下的招生海報、一張街景
  I.picture(z, { at: [-6.55, up(1.78), 18.846], rot: S, w: .62, h: .86, frame: 'thin', draw: (x, w, h) => { x.fillStyle = '#7a2a2c'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9b878'; x.beginPath(); x.arc(w * .5, h * .4, w * .34, 0, 7); x.fill(); x.fillStyle = '#1d1614'; for (const [u, s] of [[.42, 1], [.58, -1]]) { x.beginPath(); x.arc(w * u, h * .25, w * .05, 0, 7); x.fill(); x.beginPath(); x.moveTo(w * u, h * .29); x.quadraticCurveTo(w * (u + s * .1), h * .44, w * (u - s * .02), h * .64); x.lineTo(w * (u - s * .16), h * .64); x.quadraticCurveTo(w * (u - s * .02), h * .44, w * (u - s * .03), h * .29); x.fill(); } x.fillRect(w * .4, h * .35, w * .2, h * .02); x.fillStyle = '#efe0b8'; x.textAlign = 'center'; x.font = `800 ${h * .085}px serif`; x.fillText('白玫瑰舞蹈社', w / 2, h * .8); x.font = `600 ${h * .045}px serif`; x.fillText('狐步　華爾滋　倫巴　二樓報名', w / 2, h * .89); } });
  I.picture(z, { at: [-7.75, up(1.72), 18.846], rot: S, w: .5, h: .36, frame: 'wood', scene: 'harbor' });
  // 牆上
  I.calendar(z, { at: [-3.602, up(1.6), 15.2], rot: W, style: 'tear', day: 16 }); for (const [x, sc] of [[-8.6, 'mountain'], [-6.3, 'ink']]) I.picture(z, { at: [x, up(1.7), 14.022], rot: 0, w: .44, h: .34, frame: 'black', scene: sc });
  I.bookshelf(z, { at: [-9.1, F, 18.67], rot: S, seed: 21, fill: .6, empty: [0, 3], solidBooks: true }); for (const [x, y, c] of [[-9.3, .09, '#6a5a3a'], [-8.86, .09, '#4a5248'], [-9.1, 1.23, '#7a4a34']]) z.box({ at: [x, up(y), 18.68], size: [.34, .24, .24], mat: plain(c, .85), bevel: .004 }); I.radio(z, { id: 'agency.radio', at: [-4.2, up(.93), 18.55], rot: S, style: 'wood', brand: '海鷗' }); I.chest(z, { id: 'agency.chest', at: [-4.2, F, 18.58], rot: S, rows: 3 });
  z.item({ id: 'agency.mug', name: '有人忘了帶走的圍巾', desc: '深灰色羊毛。一直沒有人來拿。掛在這裡第三天了。', label: '圍巾', take: false, at: [-9.8, up(1.45), 17.3], rot: E, build: B => { const c = '#46484c'; B.torus({ c: [0, .115, .03], r: .022, t: .013, rot: [0, .5, 0], mat: ['fabric', { color: c, tile: .11 }] }); strip(B, -.022, .1, .026, .085, .5, c, { tilt: .05, fringe: true }); strip(B, .026, .1, .044, .075, .36, c, { tilt: -.09, fringe: true, seed: 3 }); } }); z.cyl({ c: [-9.81, up(1.58), 17.3], r: .008, h: .07, axis: 'x', mat: 'brass' });
  const pl = I.pendant(z, { at: [-7.3, CH, 16.3], drop: .8, style: 'globe', color: '#ffd3a0', intensity: 10, distance: 7.5 }), sc = I.sconce(z, { at: [-11.846, up(1.95), 15.35], rot: E, style: 'glass', intensity: 6, distance: 5, color: '#ffcb92' }); z.toggle({ id: 'agency.recepsw', at: [-10.09, up(1.3), 15.05], rot: W, lights: [pl.light, sc.light], label: '接待間的燈' });
}

/* ───────── 起居間 ───────── */
function living(z) {
  const P = p => p.toArray ? p.toArray() : p;
  {
    const bed = I.bed(z, { id: 'agency.bed', at: [5.2, F, 17.65], rot: S, blanket: '#5a6a72', lift: true, messy: true });
    z.item({ id: 'agency.savings', name: '郵局存摺', desc: '餘額四百一十二元。最後一筆是退回的訂金。', take: false, inside: bed.mattress.id, at: P(bed.under(.1, .1, .006)), build: B => { B.box({ c: [0, 0, 0], size: [.09, .006, .13], mat: plain('#2f5a46', .7) }); B.plane({ c: [0, .0032, -.02], size: [.07, .03], rot: [-H, 0, 0], mat: labelMat('郵政存簿', { w: 160, h: 70, bg: '#2f5a46', fg: '#e8dcb0' }) }); } });
    z.item({ id: 'agency.shoebox', name: '床底的鞋盒', desc: '警察學校的結業照。她在第三排，旁邊的人都在笑。', take: false, at: P(bed.below(.35, -.1)).map((v, i) => i === 1 ? v + .06 : v), rot: .2, enabled: () => G.player.crouching, build: B => { B.box({ c: [0, 0, 0], size: [.3, .11, .18], mat: plain('#a89468', .9), bevel: .003 }); B.box({ c: [0, .045, 0], size: [.31, .03, .19], mat: plain('#b7a375', .9), bevel: .003 }); } });
    const ns = I.nightstand(z, { id: 'agency.nightstand', at: [4.35, F, 18.6], rot: S }); I.tableLamp(z, { id: 'agency.bedlamp', at: [4.35, up(.585), 18.62], style: 'ceramic', intensity: 7, distance: 5.5, on: false }); z.item({ id: 'agency.earplugs', name: '一盒耳塞', desc: '樓下唱到一點。盒子從來沒有拆過。', take: false, parent: ns.drawers[0].node, inside: ns.drawers[0].id, at: [0, ns.drawers[0].floor + .012, -.14], build: B => { B.cyl({ c: [0, 0, 0], r: .025, h: .02, mat: ['metal', { color: '#a9ada8' }] }); B.cyl({ c: [0, .0105, 0], r: .021, h: .001, mat: plain('#c9b98e') }); } });
    const k = I.kitchen(z, { id: 'agency.kit', at: [-1.9, F, 18.54], rot: S, units: ['door', 'sink', 'drawers'], color: '#6a7466', tile: '#b9c2b2' }); z.item({ id: 'agency.noodles', name: '三包乾麵', desc: '櫃子裡只剩這個。', take: false, inside: 'agency.kit.u0.doorL', at: P(k.units[0].floor(0, .02)).map((v, i) => i === 1 ? v + .04 : v), rot: S, build: B => { for (let i = 0; i < 3; i++) B.box({ c: [(i - 1) * .02, -.02 + i * .03, 0], size: [.2, .028, .09], mat: plain(i % 2 ? '#d9c17a' : '#c9b06a', .8), bevel: .006 }); } });
    I.stove(z, { id: 'agency.stove', at: [-.42, F + .84, 18.56], rot: S, style: 'table', burners: 1 }); z.box({ at: [-.42, F, 18.56], size: [.68, .82, .5], mat: wood('#4a3020'), solid: true }); z.box({ at: [-.42, up(.82), 18.56], size: [.72, .02, .54], mat: DARK });
    const w = I.wardrobe(z, { id: 'agency.wardrobe', at: [1.35, F, 14.38], rot: 0, clothes: 2 }); z.item({ id: 'agency.badge', name: '繳回以前的警徽', desc: '編號 0914。應該要繳回去的。', take: false, inside: 'agency.wardrobe.doorR', at: P(w.floor(.3, .08)).map((v, i) => i === 1 ? v + .012 : v), build: B => { B.cyl({ c: [0, 0, 0], r: .032, h: .006, seg: 5, mat: 'brass' }); B.cyl({ c: [0, .004, 0], r: .018, h: .004, seg: 24, mat: ['metal', { color: '#c9ccc8' }] }); } });
  }
  I.cafeTable(z, { at: [.9, F, 16.9] }); I.chair(z, { at: [.9, F, 17.55], rot: S, sit: 'agency.eat' }); I.plate(z, { at: [.88, up(.735), 17.05], food: 'bun' }); I.cup(z, { at: [1.1, up(.735), 16.8] });
  z.reading({ id: 'agency.gunote', title: '餐桌上的字條', label: '字條', style: 'slip', at: [.72, up(.738), 16.75], rot: .3, build: sheet('gn', .1, .12, x => { hand(x, '饅頭在電鍋', 14, 34, 15); hand(x, '—樓下', 60, 90, 15); }), pages: ['<p class="hand">敲門沒人應，放門口怕被貓吃。<br>饅頭兩個。妳的窗戶又沒關。<br>今晚第二場留了位子給妳，不來也沒關係。</p><footer>曼妮</footer>'] });
  // 沙包：以前在警校練的
  { const n = z.node([-.9, CH, 14.95], 0, { body: 'none' }), l = ['leather', { color: '#5a3222' }]; for (const s of [-1, 1]) n.cyl({ c: [s * .07, -.42, 0], r: .006, h: .84, rot: [0, 0, s * .16], seg: 6, mat: 'metal' }); n.lathe({ seg: 20, points: [[.0001, -1.95], [.15, -1.93], [.17, -1.8], [.17, -.98], [.15, -.85], [.0001, -.83]], mat: l }); for (const y of [-1.1, -1.72]) n.cyl({ c: [0, y, 0], r: .1725, h: .05, seg: 20, mat: ['leather', { color: '#2e1a12' }] }); n.box({ c: [.06, -1.42, .165], size: [.16, .2, .012], mat: ['fabric', { color: '#8a7a5c' }] }); n.done();
    let a = 0, va = 0, on = false; const t = z.use({ id: 'agency.bag', at: [-.9, CH - 1.4, 14.95], size: [.42, 1.2, .42], label: '沙包', verb: '打一拳', use: () => { va += 1.5; G.audio?.sfx?.('furniture', { at: [-.9, CH - 1.4, 14.95], vol: .7, rate: .7 }); if (!z.hitBag) { z.hitBag = 1; say('補過的地方又裂開一點。裡面裝的是米。'); } if (!on) { on = true; G.interact.animate({ tick(dt) { va += -a * 14 * dt; va *= Math.exp(-.7 * dt); a += va * dt; n.obj.rotation.x = a * .35; on = Math.abs(a) + Math.abs(va) > .01; return on; } }); } } }); void t; }
  z.cyl({ c: [1.2, up(2.35), 18.2], r: .003, h: 4.4, axis: 'x', seg: 5, mat: plain('#c9bfa0') }); for (const [x, k, c, a] of [[.35, 'shirt', '#a79f88', .9], [1.25, 'shirt', '#7d8a8c', 1.25]]) garment(z.at([x, up(2.35), 18.2], a), 0, 0, 0, { kind: k, color: c });
  dressLiving(z);
  I.curtains(z, { id: 'agency.livecurtain', at: [5.84, up(2.42), 16.6], rot: W, w: 1.5, h: 1.6, kind: 'fabric', color: '#6a5a44', sheer: true, open: 1 });
  I.rug(z, { at: [3.2, F, 16.4], w: 1.9, d: 1.3, kind: 'plain', color: '#5a4a3c' }); I.books(z, { at: [4.42, F, 16.9], n: 6 });
  z.look({ id: 'agency.livewin', at: [5.95, up(1.55), 16.6], size: [.2, 1.3, 1.3], range: 2.4, label: '窗外', text: ['廣場。長椅濕透了，還是有人坐過的樣子。', '對面分局的燈亮著。那盞燈從來不關。'] });
  for (const [i, t] of ['母親，一九四九', '結業式', '第一個案子'].entries()) I.picture(z, { at: [-3.47, up(1.55 + (i % 2) * .1), 14.65 + i * .42], rot: E, w: .22, h: .28, frame: 'thin', scene: i === 2 ? 'sea' : 'portrait', plate: t });
  const pl = I.pendant(z, { at: [1.6, CH, 16.6], drop: .75, style: 'enamel', shade: '#6a4a2c', color: '#ffc88c', intensity: 11, distance: 7.5, on: false }); z.toggle({ id: 'agency.livesw', at: [-3.47, up(1.3), 17.3], rot: E, lights: [pl.light], on: false, label: '起居間的燈' });
  z.light({ at: [5.2, up(1.7), 16.6], color: '#7a94a8', intensity: 2.6, distance: 5, id: 'agency.moonfill' });
}

/** 起居間牆面的雜物（純擺設，全部合併） */
function dressLiving(z) {
  // 餐桌後面的牆：一塊層板，鬧鐘、書、空罐子裡的零錢
  z.box({ c: [2.55, up(1.52), 18.74], size: [1.25, .026, .2], mat: DARK }); for (const s of [-1, 1]) z.box({ c: [2.55 + s * .5, up(1.44), 18.78], size: [.03, .14, .13], mat: DARK });
  I.books(z, { at: [2.2, up(1.533), 18.74], rot: S, n: 5 }); I.clock?.(z, { at: [2.62, up(1.533), 18.72], rot: S }); { const b = z.at([2.95, up(1.533), 18.73]); b.cyl({ at: [0, 0, 0], r: .045, h: .11, mat: tint('#a8bcb4', .4) }); b.cyl({ at: [0, .004, 0], r: .04, h: .03, mat: plain('#9a7a3a', .5, .5) }); b.box({ c: [-.13, .05, .02], size: [.07, .1, .05], mat: plain('#7a2f24', .7) }); }
  I.picture(z, { at: [2.3, up(2.02), 18.846], rot: S, w: .5, h: .34, frame: 'wood', scene: 'sea', tilt: .03 }); I.calendar(z, { at: [3.55, up(1.62), 18.846], rot: S, style: 'wall', day: 16 });
  // 爐台與水槽上方：鍋子、砧板、一條毛巾
  z.box({ c: [-1.9, up(1.72), 18.76], size: [1.5, .024, .17], mat: DARK }); for (const s of [-1, 1]) z.box({ c: [-1.9 + s * .6, up(1.65), 18.79], size: [.03, .12, .11], mat: DARK }); food.pot(z.at([-2.35, up(1.733), 18.75]), 0, 0, 0); for (let i = 0; i < 3; i++) z.lathe({ at: [-1.95 + i * .13, up(1.733), 18.75], seg: 14, points: [[.001, 0], [.024, 0], [.036, .03], [.038, .062], [.034, .062], [.03, .012], [.001, .01]], mat: plain(['#cfc6ae', '#7d9188', '#cfc6ae'][i], .4) }); ware.bottle(z.at([-1.42, up(1.733), 18.76]), 0, 0, 0, { kind: 'sorghum', level: .1 });
  z.cyl({ c: [-.35, up(1.5), 18.8], r: .008, h: .5, axis: 'x', seg: 8, mat: 'metal' }); strip(z.at([-.35, up(1.5), 18.785], S), 0, 0, 0, .3, .46, '#a3968a', { folds: 2, amp: .01 });
  // 盥洗室門邊：帽鉤與一張剪下來的報紙照片
  pegs(z, [4.75, up(1.66), 14.022], 0, 4); strip(z.at([4.68, up(1.655), 14.075]), 0, 0, 0, .3, .62, '#6f7d78', { folds: 3, amp: .014 }); plate(z, [2.45, up(1.62), 14.022], 0, '戒菸　第七次', .3, .13, { size: 60, bg: '#d9cba4' });
}

/* ───────── 巡路 ───────── */
function nav(z) {
  const y = F; z.nav({ 'agency.hall': [-11, 0, 7.85], 'agency.st0': [-11, 0, 8.3], 'agency.st1': [-11, y, 14.42], 'agency.v1': [-10.75, y, 16.9], 'agency.r1': [-9.0, y, 16.1], 'agency.r2': [-5.9, y, 15.9], 'agency.r3': [-5.6, y, 14.6], 'agency.r4': [-4.1, y, 15.95], 'agency.r5': [-8.6, y, 17.8], 'agency.o1': [-5.6, y, 13.1], 'agency.o2': [-5.2, y, 11.0], 'agency.o3': [-3.8, y, 10.1], 'agency.o4': [-.3, y, 10.4], 'agency.o5': [.9, y, 9.6], 'agency.o6': [-5.4, y, 8.6], 'agency.o7': [-2.2, y, 8.3], 'agency.o8': [0, y, 12.9], 'agency.o9': [1.6, y, 9.9], 'agency.f1': [-7.7, y, 12.7], 'agency.f2': [-8.5, y, 10.4], 'agency.f3': [-8.5, y, 8.4], 'agency.lab1': [3.4, y, 9.9], 'agency.lab2': [4.3, y, 9.0], 'agency.lab3': [4.6, y, 10.4], 'agency.l1': [-2.6, y, 16.6], 'agency.l2': [-.6, y, 16.2], 'agency.l3': [2.4, y, 15.6], 'agency.l4': [3.4, y, 14.9], 'agency.l5': [3.9, y, 16.9], 'agency.w1': [3.5, y, 13.2], 'agency.w2': [4.5, y, 12.85], 'agency.l6': [-1.7, y, 17.7] },
    [['p.agencyFront', 'agency.hall', 'agency.front'], ['agency.hall', 'agency.st0'], ['agency.st0', 'agency.st1'], ['agency.st1', 'agency.stair', 'agency.door'], ['agency.stair', 'agency.v1'], ['agency.v1', 'agency.r1'], ['agency.r1', 'agency.r2'], ['agency.r2', 'agency.r3'], ['agency.r2', 'agency.r4'], ['agency.r1', 'agency.r5'], ['agency.r3', 'agency.o1', 'agency.office'], ['agency.o1', 'agency.o2'], ['agency.o2', 'agency.o3'], ['agency.o3', 'agency.desk'], ['agency.o3', 'agency.o7'], ['agency.o3', 'agency.o6'], ['agency.o7', 'agency.o5'], ['agency.desk', 'agency.o4'], ['agency.o4', 'agency.o5'], ['agency.o4', 'agency.o8'], ['agency.o5', 'agency.o9'], ['agency.o9', 'agency.lab1', 'agency.labdoor'], ['agency.lab1', 'agency.lab2'], ['agency.lab1', 'agency.lab3'], ['agency.o1', 'agency.f1', 'agency.filedoor'], ['agency.f1', 'agency.f2'], ['agency.f2', 'agency.f3'], ['agency.r4', 'agency.l1', 'agency.livedoor'], ['agency.l1', 'agency.l2'], ['agency.l2', 'agency.l3'], ['agency.l3', 'agency.l4'], ['agency.l3', 'agency.l5'], ['agency.l4', 'agency.w1', 'agency.washdoor'], ['agency.w1', 'agency.w2'], ['agency.l1', 'agency.l6']]);
}
