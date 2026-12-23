// 藍月咖啡酒館：舞台、吧台、雅座、點唱機、廚房、樓梯底下的化妝角。以前是一家理髮廳。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { I, ware, food, garment, umbrella, fedora, bookFlat } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, THREE, PI, H, S, E, W, T, wood, plain, steel, obj, say, sit, room, sheet, plate, holes, labelMat, paint, print, hand, rule, stamp, MODELS, wallRot, tint, cc, bc, rod, leaf, cull, drape, bottleRow, strip } from './kit.js';
import { WINDOWS } from './windows.js';

const CH = 3.38;   // 天花板高
const DARK = wood('#3a2114'), RED = '#6b1f22', BR = ['brick', { color: '#5e4238' }], WAIN = ['painted', { color: '#23302e' }];

export function cafe() {
  const z = new Zone({ ...ZONES.cafe, bounds: [[-10, 0, 7, 6, 3.6, 19], [-12, 0, 14.6, -10, 3.5, 19]], fog: ['#17120f', .026] });
  structure(z); bar(z); floorRoom(z); stage(z); kitchen(z); nook(z); lights(z); nav(z); z.finish(); cull(z); return z;
}

/* ───────── 建築 ───────── */
function structure(z) {
  const inner = f => o => o.zone === 'cafe' && (!f || f(o)), wn = holes(WINDOWS, 'n', -10, inner()), we = holes(WINDOWS, 'e', 7.15, inner());
  z.floor({ rect: [-10, 7, 6, 19], y: 0, mat: ['parquet', { color: '#5c3920' }], holes: [[-10, 14.3, -5.5, 19], [1.8, 15.85, 6, 19]] });
  z.floor({ rect: [-12, 14.48, -10, 19], y: 0, mat: ['planks', { color: '#4a3122' }] }); z.floor({ rect: [1.8, 15.85, 6, 19], y: 0, mat: ['tile', { color: '#9fae9f' }] }); z.floor({ rect: [-10, 14.3, -5.5, 19], y: 0, mat: ['planks', { color: '#6a4128' }] });
  const ceil = ['plaster', { color: '#4a4234' }]; z.ceiling({ rect: [-10, 7, 6, 19], y: CH, mat: ceil, t: .22 }); z.ceiling({ rect: [-12, 14.48, -10, 19], y: CH, mat: ceil, t: .22 });
  const up = ['plaster', { color: '#6e6550' }];
  z.wall({ from: [-10, 7.075], to: [6, 7.075], h: CH, t: .15, mat: up, openings: [...wn, { at: 10, w: 1.6, h: 2.3, y: 0 }] });
  z.wall({ from: [5.925, 7.15], to: [5.925, 18.85], h: CH, t: .15, mat: BR, openings: we });
  z.wall({ from: [-12, 18.925], to: [6, 18.925], h: CH, t: .15, mat: BR });
  z.wall({ from: [-9.925, 7.15], to: [-9.925, 18.85], h: CH, t: .15, mat: BR, faces: { w: up }, openings: [{ at: 17.7 - 7.15, w: 1.0, h: 2.15, y: 0 }] });
  z.wall({ from: [-11.925, 14.6], to: [-11.925, 18.85], h: CH, t: .15, mat: up }); z.wall({ from: [-12, 14.54], to: [-10, 14.54], h: CH, t: .12, mat: up });
  z.box({ c: [-10.075, CH / 2, 15.86], size: [.15, CH, 2.68], mat: up, solid: true }); z.box({ c: [-10.075, CH / 2, 18.53], size: [.15, CH, .66], mat: up, solid: true }); z.box({ c: [-10.075, 2.77, 17.7], size: [.15, 1.24, 1.0], mat: up, solid: true });
  // 廚房隔牆：吧台後的門、出餐口
  z.wall({ from: [1.8, 15.85], to: [5.85, 15.85], h: CH, t: .12, mat: BR, faces: { s: ['tile', { color: '#c4cbbb' }] }, openings: [{ at: 1.1, w: 1.0, h: .8, y: 1.06 }, { at: 3.1, w: .9, h: 2.08, y: 0 }] });
  z.wall({ from: [1.8, 15.79], to: [1.8, 18.85], h: CH, t: .12, mat: BR, faces: { e: ['tile', { color: '#c4cbbb' }] } });
  // 護牆板與低樑
  const wain = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0), b = z.at([(x0 + x1) / 2, 0, (z0 + z1) / 2], yaw), n = Math.max(1, Math.round(L / .62)); b.box({ at: [0, 0, 0], size: [L, 1.02, .03], mat: WAIN }); b.box({ c: [0, 1.04, .005], size: [L, .05, .06], mat: DARK }); b.box({ at: [0, 0, .008], size: [L, .15, .036], mat: DARK }); for (let i = 0; i < n; i++) b.box({ c: [-L / 2 + (i + .5) * L / n, .58, .018], size: [L / n - .12, .62, .014], mat: WAIN }); };
  wain(-9.85, 14.3, -9.85, 7.15); wain(-8.27, 7.15, -8.6, 7.15); wain(-5.7, 7.165, -4.25, 7.165); wain(-1.95, 7.165, -.88, 7.165); wain(.88, 7.165, 2.15, 7.165); wain(4.84, 7.165, 5.85, 7.165); for (const [x, w] of [[-7, 2.5], [-3.1, 2.2], [3.5, 2.6]]) { z.box({ at: [x, 0, 7.165], size: [w, .8, .03], mat: WAIN }); z.box({ at: [x, .8, 7.2], size: [w + .1, .045, .16], mat: DARK }); }
  wain(5.84, 7.15, 5.84, 9.7); wain(1.73, 15.8, 1.73, 18.85); wain(1.74, 18.84, -5.5, 18.84);
  for (const bz of [9.1, 11.7, 14.3]) z.box({ c: [-2, CH - .12, bz], size: [15.7, .24, .22], mat: DARK }); for (const [px, pz] of [[1.72, 14.3]]) { z.box({ at: [px, 0, pz], size: [.24, CH - .24, .24], mat: DARK, solid: true, bevel: .012 }); z.box({ at: [px, 0, pz], size: [.32, .22, .32], mat: DARK, bevel: .01 }); for (const s of [-1, 1]) z.box({ c: [px + s * .22, CH - .42, pz], size: [.1, .5, .1], rot: [0, 0, s * .75], mat: DARK }); }
}

/* ───────── 吧台 ───────── */
function bar(z) {
  const top = ['wood', { color: '#6b3519', rough: .22 }], body = wood('#3d2113'), BT = 1.04;
  // 檯身：z 9.95–14.7，北端轉角接牆
  z.box({ at: [3.86, 0, 12.4], size: [.5, BT - .05, 4.6], mat: body, solid: true }); z.box({ at: [4.7, 0, 9.98], size: [2.3, BT - .05, .44], mat: body, solid: true });
  z.box({ c: [3.8, BT - .025, 12.34], size: [.72, .05, 4.84], mat: top, bevel: .018, solid: true }); z.box({ c: [4.95, BT - .025, 9.94], size: [1.8, .05, .6], mat: top, bevel: .018, solid: true });
  for (let i = 0; i < 6; i++) z.box({ c: [3.603, .5, 10.55 + i * .74], size: [.02, .66, .58], mat: body }); for (let i = 0; i < 3; i++) z.box({ c: [4.1 + i * .66, .5, 9.753], size: [.52, .66, .02], mat: body });
  z.box({ at: [3.58, 0, 12.34], size: [.04, .12, 4.8], mat: 'brass' }); z.cyl({ c: [3.42, .2, 12.35], r: .02, h: 4.6, axis: 'z', mat: 'brass' }); for (const q of [10.4, 11.7, 13, 14.3]) z.cyl({ c: [3.5, .2, q], r: .012, h: .18, axis: 'x', seg: 8, mat: 'brass' });
  // 後櫃與酒瓶牆
  z.box({ at: [5.62, 0, 12.5], size: [.44, .92, 4.3], mat: body, solid: true }); z.box({ c: [5.6, .94, 12.5], size: [.5, .04, 4.4], mat: top, bevel: .01 });
  for (const zz of [10.38, 11.8, 13.2, 14.62]) z.box({ at: [5.7, .96, zz], size: [.28, 1.62, .06], mat: body }); z.box({ at: [5.68, 2.58, 12.5], size: [.34, .1, 4.4], mat: body, bevel: .01 });
  const bl = z.glowMat('#ffb765', 1.5); for (const y of [1.42, 1.86]) z.box({ c: [5.7, y, 12.5], size: [.24, .022, 4.2], mat: ['glass', { color: '#c9b48a', opacity: .35 }] });
  z.box({ c: [5.79, 2.5, 12.5], size: [.05, .03, 4.1], mat: bl }); z.box({ c: [5.79, .975, 12.5], size: [.05, .02, 4.1], mat: bl }); z.light({ at: [5.25, 1.9, 12.5], color: '#ffab55', intensity: 8, distance: 5, mats: [bl], id: 'cafe.backbar' });
  let sd = 0; for (const y of [.96, 1.431, 1.871]) for (const zz of [11.09, 12.5, 13.91]) if (!(y === .96 && zz === 12.5)) bottleRow(z, [5.68, y, zz], W, 1.2, ++sd);
  I.mirror(z, { at: [5.843, 1.72, 12.5], rot: W, w: 1.3, h: 1.5, frame: 'none', age: .6 });
  // 檯面上
  const c = { mat: 0 }; for (const [x, zz, k] of [[3.72, 11.1, 'tumbler'], [3.66, 13.55, 'highball']]) I.glass(z, { at: [x, BT, zz], kind: k, fill: k === 'tumbler' ? '#7a3f12' : '#b9793a', level: .35 }); I.ashtray(z, { at: [3.66, BT, 11.35], butts: 3 }); I.ashtray(z, { at: [3.7, BT, 13.9], butts: 1 });
  for (let i = 0; i < 5; i++) I.glass(z, { at: [4.02, BT, 12.55 + i * .085], kind: 'tumbler' }); z.box({ at: [4.02, BT, 12.72], size: [.16, .004, .5], mat: ['fabric', { color: '#8d9a8a' }] });
  { const q = B => { B.lathe({ points: [[.001, 0], [.06, 0], [.085, .035], [.09, .05], [.084, .05], [.055, .012], [.001, .01]], mat: plain('#d8cba8', .3) }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .05 * Math.sqrt(i / 26); B.sphere({ c: [Math.cos(a) * r, .03 + (i % 3) * .006, Math.sin(a) * r], r: .009, seg: 6, mat: plain('#b98a52') }); } }; q(z.at([3.7, BT, 12.02])); q(z.at([3.72, BT, 14.3])); }
  z.reading({ id: 'cafe.menu', title: '酒單', style: 'book', at: [3.68, BT + .003, 12.3], rot: W + .15, build: B => { B.box({ c: [0, .004, 0], size: [.17, .008, .25], mat: ['leather', { color: '#1d3040' }], bevel: .002 }); B.plane({ c: [0, .0085, -.05], size: [.1, .05], rot: [-H, 0, 0], mat: labelMat('藍　月', { w: 200, h: 100, bg: '#1d3040', fg: '#d8b765' }) }); },
    pages: ['<h3>藍月　酒單</h3><table><tr><td>威士忌（單份）</td><td>二十元</td></tr><tr><td>威士忌（老闆倒的）</td><td>二十元</td></tr><tr><td>高粱</td><td>八元</td></tr><tr><td>啤酒</td><td>十二元</td></tr><tr><td>紅酒（法國標籤）</td><td>三十元</td></tr></table><p class="hand">老闆倒的比較多。</p>', '<h3>不喝酒的</h3><table><tr><td>咖啡（可續一次）</td><td>六元</td></tr><tr><td>薑茶（本月限定）</td><td>四元</td></tr><tr><td>蘇打</td><td>五元</td></tr><tr><td>鮮奶油蛋糕，整個</td><td>江小姐自己烤，先問</td></tr></table><p class="hand">台上的人喝的那杯不是威士忌。請不要替她付錢。</p>'] });
  z.item({ id: 'cafe.fakewhisky', name: '「威士忌」', desc: '標籤是蘇格蘭的。湊近聞，是冷掉的紅茶。瓶底貼著一張膠布，寫了一個「江」字。', take: false, at: [4.0, BT + .145, 11.6], rot: W, build: B => ware.bottle(B, 0, -.145, 0, { kind: 'whisky', level: .55 }) });
  // 櫃檯：收銀機、帳本、電話、小費杯
  const reg = I.cashRegister(z, { id: 'cafe.register', at: [4.42, BT, 10.0], rot: 0, price: '46.00' });
  if (reg.drawer) z.item({ id: 'cafe.coin1', name: '一元硬幣', at: [.08, .02, -.12], parent: reg.drawer.node, inside: reg.drawer.inside, build: MODELS.coin.build, item: 'coin', quick: true });
  z.reading({ id: 'cafe.ledger', title: '帳本', label: '記帳的簿子', style: 'book', at: [4.86, BT + .002, 10.1], rot: S - .12, build: B => { B.box({ c: [0, .012, 0], size: [.2, .024, .28], mat: ['fabric', { color: '#40352a' }] }); B.box({ c: [.004, .012, 0], size: [.196, .018, .27], mat: 'paper' }); B.plane({ c: [0, .0245, -.03], size: [.12, .07], rot: [-H, 0, 0], mat: labelMat('往來帳', { w: 240, h: 140, bg: '#d8c69a', fg: '#2a1d12' }) }); },
    pages: ['<h3>賒　帳</h3><table><tr><td>趙記者</td><td>九月起，三百一十二元</td></tr><tr><td>趙記者</td><td class="hand">「稿費下來就還」　第四次</td></tr><tr><td>陸先生</td><td>無。每次都多放兩塊。</td></tr><tr><td>樓上</td><td>咖啡四十一杯，免。</td></tr><tr><td>葉小姐</td><td>一年一杯。她堅持付。</td></tr></table>', '<h3>十一月十六日</h3><table><tr><td>九點三刻</td><td>第一場。坐滿七成。</td></tr><tr><td>十點差兩分</td><td>蛋糕出爐，裝鐵盒。鐵盒是店裡的，要還。</td></tr><tr><td>十點</td><td>第二場。客人在問。</td></tr><tr><td>十點十分</td><td>第二場開始。</td></tr></table><p class="hand">客人少付兩個人的帳，算我的。她今天臉色不好，不要扣她。</p>'] });
  G.puzzles.phone(z, { id: 'cafe', at: [5.42, BT, 9.94], rot: S, style: 'desk' });
  z.item({ id: 'cafe.coin2', name: '小費杯裡的硬幣', label: '小費杯', verb: '拿一枚', at: [4.08, BT + .05, 10.62], quick: true, item: 'coin', onTake: () => say('杯子上寫著「給琴師」。我等一下還她。'), build: B => { ware.glass(B, 0, -.05, 0, { kind: 'highball' }); for (let i = 0; i < 4; i++) B.cyl({ c: [(i % 2) * .012 - .006, -.04 + i * .004, 0], r: .012, h: .003, seg: 14, mat: 'brass' }); } });
  I.radio(z, { id: 'cafe.radio', at: [5.6, .96, 12.35], rot: W, style: 'bakelite', brand: '海鷗' });
  // 後櫃的門與抽屜
  z.drawer({ id: 'cafe.bardrawer', at: [5.39, .78, 11.2], rot: W, size: [.5, .14, .36], front: body, label: '開瓶器抽屜' }); { const D = G.interact.openables.get('cafe.bardrawer').parts[0].node; z.item({ id: 'cafe.photo', name: '開張那天的照片', desc: '江曼妮、一個戴圍裙的老師傅、一張還沒拆走的理髮椅。背面有字。', take: false, parent: D, inside: 'cafe.bardrawer', at: [-.08, -.045, -.18], rot: .2, build: sheet('cphoto', .13, .09, (x, w, h) => { x.fillStyle = '#4d4437'; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = '#a99a7c'; x.fillRect(8, h * .62, w - 16, h * .3); for (const [u, k] of [[.3, .5], [.52, .56], [.74, .4]]) { x.fillStyle = '#1f1a15'; x.beginPath(); x.ellipse(w * u, h * (1.02 - k * .5), 16, h * k * .5, 0, 0, 7); x.fill(); x.fillStyle = '#c9b594'; x.beginPath(); x.arc(w * u, h * (.98 - k), 9, 0, 7); x.fill(); } }, { c: '#e2d6bb', back: (x, w, h) => { hand(x, '鏡子不要拆。客人喝醉了', 14, 34, 15); hand(x, '會想知道自己是誰。', 14, 58, 15); hand(x, '一九六二．春', 14, 96, 13); } }) });
    z.item({ id: 'cafe.razorcase', name: '理髮師的剃刀盒', desc: '老師傅留下來的。空的。刀子他帶去養老了。', take: false, parent: D, inside: 'cafe.bardrawer', at: [.12, -.04, -.2], build: B => { B.box({ c: [0, 0, 0], size: [.17, .024, .05], mat: ['leather', { color: '#2a1c14' }], bevel: .006 }); } }); }
  z.hinged({ id: 'cafe.barcab', at: [5.395, .08, 12.82], rot: W, angle: 1.9, label: '後櫃的門', build: n => { n.box({ c: [.24, .3, 0], size: [.48, .6, .022], mat: body, bevel: .005, solid: true }); n.box({ c: [.24, .3, .014], size: [.36, .46, .01], mat: body, bevel: .004 }); n.sphere({ c: [.43, .32, .028], r: .014, seg: 10, mat: 'brass' }); } });
  { const b = z.at([5.4, .08, 13.06], W); b.box({ c: [0, .3, -.012], size: [.49, .62, .004], mat: 'black' }); }
  z.item({ id: 'cafe.shoebox', name: '收據鐵盒', desc: '電費、水費、房租。房東欄寫的名字是「南洋影業置產部」，今年四月起。', take: false, inside: 'cafe.barcab', at: [5.36, .2, 13.06], rot: W, build: B => { B.box({ c: [0, 0, 0], size: [.24, .1, .16], mat: ['painted', { color: '#6a5a34' }], bevel: .008 }); B.plane({ c: [0, .0512, 0], size: [.16, .07], rot: [-H, 0, 0], mat: labelMat('房租', { w: 160, h: 70, bg: '#e2d3a8', fg: '#33261a' }) }); } });
  // 高腳椅
  for (const [i, zz] of [10.75, 11.55, 13.25, 14.1].entries()) I.barStool(z, { at: [2.98, 0, zz], rot: E, ...(i === 1 || i === 2 ? { sit: 'cafe.stool' + i } : { id: 'cafe.stool' + i }), color: RED });
}

/* ───────── 座位區 ───────── */
function booth(z, bz, i, o = {}) {   // 靠西牆的一組對坐沙發；bz 為中心
  const lea = ['leather', { color: '#5a1f20' }], fr = DARK, X0 = -9.83, L = 1.62, cx = X0 + L / 2;
  for (const s of [-1, 1]) {
    const zc = bz + s * .72, b = z.at([cx, 0, zc], s < 0 ? 0 : S);   // 局部 +z 朝桌子
    b.box({ at: [0, 0, 0], size: [L, .3, .5], mat: fr, solid: true }); b.box({ at: [0, 0, -.27], size: [L + .03, 1.12, .07], mat: fr, solid: true }); b.box({ c: [0, 1.14, -.27], size: [L + .05, .05, .11], mat: fr, bevel: .01 });
    for (let k = 0; k < 3; k++) { const x = (k - 1) * L / 3; b.box({ c: [x, .37, .02], size: [L / 3 - .012, .15, .47], mat: lea, bevel: .045, seg: 1 }); b.box({ c: [x, .74, -.19], size: [L / 3 - .012, .54, .11], mat: lea, bevel: .04, seg: 1, rot: [-.1, 0, 0] }); for (const yy of [.62, .86]) b.sphere({ c: [x, yy, -.128 - (yy - .74) * .1], r: .011, seg: 8, mat: 'brass' }); }
    b.solid({ at: [0, .3, .02], size: [L, .14, .47], surface: 'carpet' });
  }
  const t = z.at([cx - .1, 0, bz]); t.box({ c: [0, .735, 0], size: [1.3, .04, .62], mat: ['wood', { color: '#5a2c17', rough: .25 }], bevel: .012, solid: true }); t.box({ c: [0, .735, 0], size: [1.312, .024, .632], mat: 'brass', bevel: .006 }); t.cyl({ at: [.2, 0, 0], r: .035, h: .72, mat: ['metal', { color: '#2a2b2c' }], solid: true }); t.cyl({ at: [.2, 0, 0], r: .19, r2: .15, h: .03, mat: ['metal', { color: '#2a2b2c' }] });
  I.pendant(z, { at: [cx, CH, bz], drop: 1.45, style: 'cone', color: '#ffbf7a', shade: '#234046', intensity: o.lit === false ? 0 : 6.5, distance: 4.6, ...(o.lamp && { id: o.lamp, pull: true }) });
  return { y: .757, cx, bz };
}
function floorRoom(z) {
  // —— 雅座 ——
  const b0 = booth(z, 8.3, 0), b1 = booth(z, 10.32, 1, { lamp: 'cafe.boothlamp' }), b2 = booth(z, 12.34, 2, { lit: false });
  sit(z, 'cafe.seat0', [-9.3, 0, 7.62], 0, { label: '靠窗的位子' }); sit(z, 'cafe.seat1', [-8.62, 0, 9.62], 0, { label: '雅座' }); sit(z, 'cafe.seat2', [-9.2, 0, 13.04], S, { label: '最裡面的位子' });
  z.item({ id: 'cafe.reserved', name: '預約牌', desc: '折起來的硬紙卡。立在靠窗的那一桌，兩副杯子都還扣著。', take: false, at: [-9.0, b0.y + .055, 8.3], rot: .3, build: B => { for (const s of [-1, 1]) { const k = B.at([0, 0, s * .028], [s * -.48 + (s < 0 ? PI : 0), 0, 0]); } const f = labelMat('預　約', { w: 260, h: 170, bg: '#efe4c4', fg: '#7b2a20', size: 74 }), r = paint('cf:rsv', 260, 170, (x, w, h) => { x.fillStyle = '#eee2c2'; x.fillRect(0, 0, w, h); hand(x, '十點半　兩位', 34, 62, 27); hand(x, '沈小姐', 34, 104, 27); hand(x, '「要看得到戲院的那桌」', 24, 144, 18); }); for (const [s, m] of [[1, f], [-1, r]]) { const k = B.at([0, 0, s * .024], [-s * .42, s > 0 ? 0 : PI, 0]); k.box({ c: [0, 0, 0], size: [.13, .1, .0016], mat: plain('#eee2c2') }); k.plane({ c: [0, 0, .0011], size: [.129, .099], mat: m }); } } });
  for (const s of [-1, 1]) { const q = z.at([-9.35, b0.y, 8.3 + s * .14]); q.lathe({ points: [[.026, 0], [.03, .003], [.036, .075], [.033, .075], [.027, .008]], mat: tint('#a8bcbc', .35) }); }
  // 記者的桌子：火柴盒、寫壞的稿紙
  I.ashtray(z, { at: [-8.55, b1.y, 10.45], butts: 6 }); I.glass(z, { at: [-9.05, b1.y, 10.18], kind: 'tumbler', fill: '#7a3f12', level: .2 });
  z.item({ id: 'cafe.matches', name: '海燕旅社的火柴', desc: '剩三根。封面印著一隻燕子。', take: false, at: [-8.85, b1.y + .007, 10.5], rot: .5, build: B => { B.box({ c: [0, 0, 0], size: [.05, .013, .035], mat: plain('#c8b487') }); B.plane({ c: [0, .0068, 0], size: [.049, .034], rot: [-H, 0, 0], mat: paint('cf:mf', 200, 140, (x, w, h) => { x.fillStyle = '#8c2f27'; x.fillRect(0, 0, w, h); print(x, '海燕旅社', 30, 40, 32, { c: '#f0dfb4' }); print(x, '3517', 66, 86, 28, { c: '#f0dfb4' }); }) }); B.plane({ c: [0, -.0068, 0], size: [.049, .034], rot: [H, 0, 0], mat: paint('cf:mb', 200, 140, (x, w, h) => { x.fillStyle = '#d9c79c'; x.fillRect(0, 0, w, h); hand(x, '203', 28, 44, 34); hand(x, '快門 1/60　f2.8', 14, 98, 18); }) }); } });
  z.reading({ id: 'cafe.draft', title: '揉過又攤平的稿紙', label: '稿紙', style: 'type', at: [-9.3, b1.y + .003, 10.42], rot: -.3, build: sheet('draft', .19, .26, (x, w, h) => { x.strokeStyle = '#b77b62'; for (let i = 1; i < 9; i++) { x.strokeRect(20, i * 38, w - 40, 26); } hand(x, '星空之下', 30, 62, 20); }, { curl: .012, fold: [.4, .7] }), pages: ['<p class="sub">霧港晚報　稿紙</p><p>銀星大戲院昨晚首映<s>順利</s><s>未能</s>……</p><p>女主角沈月白<s>缺席</s><s>離席</s><s>不在</s>。</p><p class="hand">標題太長。<br>標題太短。<br>先付房錢。</p>'] });
  z.look({ id: 'cafe.carving', at: [-8.6, .7, 12.34], size: [.5, .06, .5], label: '桌板底下', range: 2, enabled: () => G.player.crouching, text: ['有人用鑰匙刻了一條海平線，上面一個圓。旁邊兩個字母：Y、S。'] });
  I.vase(z, { at: [-9.62, b2.y, 12.34], flowers: 'dry', vase: 'brass' }); z.item({ id: 'cafe.coin3', name: '掉在椅腳邊的硬幣', label: '硬幣', at: [-9.45, .003, 12.2], item: 'coin', quick: true, build: MODELS.coin.build });
  // 理髮廳留下來的鏡子與價目
  I.mirror(z, { at: [-9.845, 1.86, 10.32], rot: E, w: 1.05, h: .82, frame: 'wood', age: .8 }); { const b = z.at([-9.846, 1.86, 12.34], E); b.box({ c: [0, 0, .012], size: [1.17, .94, .024], mat: DARK, bevel: .006 }); b.plane({ c: [0, 0, .0247], size: [1.05, .82], mat: 'mirror' }); }
  z.box({ c: [-9.8, 1.4, 10.32], size: [.1, .025, 1.15], mat: 'marbleplain' }); z.box({ c: [-9.8, 1.4, 12.34], size: [.1, .025, 1.15], mat: 'marbleplain' });
  I.picture(z, { id: 'cafe.picture', at: [-9.845, 1.9, 8.3], rot: E, w: .62, h: .44, frame: 'wood', scene: 'harbor', side: -1, label: '港口的畫' });
  plate(z, [-9.846, 1.9, 8.3], E, '剃頭三元　修面二元', .5, .16, { size: 70, bg: '#c9b98e' }); z.look({ id: 'cafe.oldprice', at: [-9.83, 1.9, 8.3], size: [.05, .3, .56], inside: 'cafe.picture', label: '畫後面的價目表', text: ['理髮廳的價目。最下面有人補了一行：「刮壞不收錢」。'] });
  // —— 圓桌 ——
  const chair = (x, zz, r, o) => I.bentwood(z, { at: [x, 0, zz], rot: r, ...o });
  const table = (x, zz, n, o = {}) => { I.cafeTable(z, { at: [x, 0, zz] }); for (const [i, a] of n.entries()) chair(x + Math.sin(a) * .62, zz + Math.cos(a) * .62, a + PI + (i % 2 ? .12 : -.1), o[i]); return .735; };
  let y = table(-3.1, 8.35, [H, -H], { 0: { sit: 'cafe.seat3', label: '椅子' } }); I.candle(z, { id: 'cafe.candle1', at: [-3.1, y, 8.35], holder: 'saucer' }); I.cup(z, { at: [-2.92, y, 8.22] }); I.cup(z, { at: [-3.3, y, 8.5], fill: '#3a1d0e' });
  y = table(-4.75, 11.3, [.4, 2.5, -1.9], { 1: { id: 'cafe.chair1' } }); I.ashtray(z, { at: [-4.7, y, 11.42], butts: 4 }); I.glass(z, { at: [-4.6, y, 11.15], kind: 'highball', fill: '#8a5a24', level: .5 }); I.glass(z, { at: [-4.95, y, 11.3], kind: 'highball' });
  z.reading({ id: 'cafe.paper', title: '霧港晚報', label: '摺過的晚報', style: 'news', at: [-4.92, y + .004, 11.5], rot: .5, build: B => { B.box({ c: [0, .004, 0], size: [.2, .01, .29], mat: ['paper', { color: '#cfc7b2' }] }); B.plane({ c: [0, .0095, 0], size: [.198, .288], rot: [-H, 0, 0], mat: paint('cf:news', 300, 436, (x, w, h) => { x.fillStyle = '#cbc3ae'; x.fillRect(0, 0, w, h); print(x, '霧港晚報', 24, 22, 40, { c: '#1d1b18' }); rule(x, 16, 76, w - 32); print(x, '銀星新片今晚首映', 20, 92, 27, { c: '#1d1b18' }); for (let i = 0; i < 24; i++) { x.fillStyle = 'rgba(40,36,30,.35)'; x.fillRect(20 + (i % 2) * 134, 150 + (i >> 1) * 21, 118, 5); } }) }); }, pages: ['<h3>《潮汐以南》今晚首映</h3><p>【本報訊】銀星大戲院年度新作《潮汐以南》，定今晚九時起於該院首映。製片人高啟明表示，本片耗資為歷年之冠，「觀眾會記得每一個名字」。</p><p>片長九卷，中場不休息。</p>', '<h3>港務公告</h3><p>氣象所預報，今夜二十一時後港區有濃霧，禁止鳴笛。早班渡輪六時三十分照常開航。</p><hr><h3>徵　求</h3><p>徵求懂電影沖印者一名，待遇面議。上海街二段。</p><p class="hand">（有人在這一格畫了一個圈，又塗掉。）</p>'] });
  y = table(-2.75, 13.45, [.2, -1.5, 2.2], { 0: { id: 'cafe.chair2' } }); I.candle(z, { at: [-2.7, y, 13.4], holder: 'saucer' }); I.glass(z, { at: [-2.6, y, 13.6], kind: 'wine', fill: '#5a1420', level: .4 });
  y = table(.35, 14.55, [-H, 1.2]); I.plate(z, { at: [.3, y, 14.45], food: 'cake' }); I.cup(z, { at: [.5, y, 14.7] });
  y = table(.95, 10.3, [H, -H]); I.candle(z, { id: 'cafe.candle2', at: [.95, y, 10.3], holder: 'saucer' }); I.glass(z, { at: [1.1, y, 10.18], kind: 'coupe', fill: '#c58a34', level: .6 }); I.glass(z, { at: [.78, y, 10.4], kind: 'coupe', fill: '#c58a34', level: .2 });
  y = table(-4.5, 14.15, [1.2, 2.6]); I.glass(z, { at: [-4.42, y, 14.3], kind: 'tumbler', fill: '#7a3f12', level: .5 }); z.item({ id: 'cafe.gloves', name: '一隻手套', desc: '女用，灰色羊毛。只有左手。桌上兩只杯子，一只沒動過。', take: false, at: [-4.62, y + .012, 14.05], rot: .7, build: B => { const m = ['fabric', { color: '#77787a' }]; B.box({ c: [0, 0, .03], size: [.075, .018, .1], mat: m, bevel: .008 }); for (let i = 0; i < 4; i++) B.box({ c: [-.027 + i * .018, 0, -.05 + Math.abs(i - 1.5) * .008], size: [.015, .013, .075], mat: m, bevel: .006 }); B.box({ c: [.05, 0, .01], size: [.016, .013, .06], rot: [0, -.6, 0], mat: m, bevel: .006 }); } }); I.glass(z, { at: [-4.7, y, 14.3], kind: 'tumbler', fill: '#7a3f12', level: .75 });
  // 葉晴常坐的桌子：東窗旁，黑咖啡
  y = table(4.55, 8.25, [S, -1.1], { 0: { sit: 'cafe.seat4', label: '椅子' } }); I.cup(z, { at: [4.42, y, 8.4], fill: '#2a140a' });
  z.item({ id: 'cafe.napkin', name: '畫了分鏡的餐巾紙', desc: '四格鉛筆草圖。最後一格是空的，只寫了「晚安」。', take: false, at: [4.7, y + .003, 8.1], rot: .4, build: sheet('napkin', .16, .16, (x, w, h) => { x.strokeStyle = '#3b3a36'; x.lineWidth = 2; for (let i = 0; i < 4; i++) x.strokeRect(20 + (i % 2) * 104, 26 + (i >> 1) * 84, 92, 66); x.beginPath(); x.moveTo(24, 74); x.lineTo(110, 70); x.stroke(); x.beginPath(); x.arc(150, 58, 14, 0, 7); x.stroke(); x.beginPath(); x.moveTo(40, 170); x.lineTo(60, 126); x.lineTo(80, 170); x.stroke(); hand(x, '晚安', 146, 152, 20); }, { c: '#ece6d6', back: (x, w, h) => { hand(x, '不加糖。', 60, 90, 20); hand(x, '每年這一天都坐這裡。', 22, 130, 17); } }) });
  // 門邊
  I.doormat(z, { at: [0, .002, 7.62], text: '藍月' }); I.coatRack(z, { at: [1.45, 0, 7.75], coats: 1, hat: true }); I.umbrellaStand(z, { at: [-1.35, 0, 7.5], umbrellas: 2 });
  plate(z, [-1.42, 1.62, 7.157], 0, '傘架只放傘　不放心事', .42, .12, { size: 58 });
  I.wallClock(z, { at: [1.4, 2.28, 7.155], rot: 0, style: 'round' }); 
  // 理髮椅
  { const b = z.at([.95, 0, 18.05], S - .5); b.cyl({ at: [0, 0, 0], r: .27, h: .05, mat: ['metal', { color: '#a9aca8', rough: .3 }], solid: true }); b.cyl({ at: [0, .05, 0], r: .07, h: .34, mat: ['metal', { color: '#a9aca8', rough: .3 }] }); }
  z.slide({ id: 'cafe.barberchair', at: [.95, .4, 18.05], rot: S - .5, by: [0, 0, 0], turn: 2.1, verb: '轉半圈', back: '轉回來', label: '理髮椅', build: n => { const l = ['leather', { color: '#4a1a1a' }], c = ['metal', { color: '#b9bcb8', rough: .25 }]; n.box({ c: [0, .06, .02], size: [.56, .13, .52], mat: l, bevel: .04, solid: true }); n.box({ c: [0, .42, -.25], size: [.54, .62, .13], rot: [-.14, 0, 0], mat: l, bevel: .045, solid: true }); n.box({ c: [0, .82, -.32], size: [.26, .16, .1], mat: l, bevel: .035 }); for (const s of [-1, 1]) { n.box({ c: [s * .31, .2, 0], size: [.07, .05, .46], mat: l, bevel: .02 }); n.box({ c: [s * .31, .08, .02], size: [.03, .24, .32], mat: c, bevel: .008 }); } n.box({ c: [0, -.22, .42], size: [.36, .03, .22], mat: c, rot: [.25, 0, 0], bevel: .008 }); n.box({ c: [0, -.12, .3], size: [.06, .03, .3], rot: [.8, 0, 0], mat: c }); } });
  z.look({ id: 'cafe.barbername', at: [.95, 1.75, 18.83], size: [.5, .5, .05], label: '理髮師執照', text: ['霧港理髮業公會，第○○七號。林阿土。照片裡的人笑得很用力。', '玻璃擦得比吧台還乾淨。'] }); I.picture(z, { at: [.95, 1.75, 18.845], rot: S, w: .3, h: .4, frame: 'black', scene: 'portrait' });
  // 點唱機與點歌單
  G.puzzles.jukebox(z, { at: [-1.7, 0, 18.42], rot: S });
  I.sideTable(z, { at: [-.62, 0, 18.42], r: .2, h: .72 }); z.reading({ id: 'cafe.songlist', title: '點歌單', style: 'slip', at: [-.62, .725, 18.4], rot: S + .2, build: sheet('songs', .15, .22, (x, w, h) => { print(x, '點　歌　單', 40, 18, 22, { c: '#3a2a1c' }); for (let i = 0; i < 7; i++) { rule(x, 14, 72 + i * 34, w - 28); hand(x, ['夜車三更', '藍月', '末班渡輪', '藍月', '燕子不歸', '', ''][i], 22, 66 + i * 34, 17); } }), pages: ['<h3>點歌單　十一月十六日</h3><table><tr><th>時間</th><th>歌</th><th>誰點的</th></tr><tr><td>九點五十</td><td>夜車三更</td><td>穿雨衣的客人</td></tr><tr><td>十點零五</td><td>藍月</td><td>「她人呢？」</td></tr><tr><td>十點十二</td><td>藍月</td><td>同上，加點</td></tr><tr><td>十點二十</td><td>末班渡輪</td><td>碼頭來的三位</td></tr></table><p class="hand">寫歌名就好，不要寫心得。</p>'] });
  // 天花板電扇
  I.ceilingFan(z, { id: 'cafe.fan', at: [-3.6, CH, 10.4], drop: .5, speed: .5, cord: true }); I.ceilingFan(z, { at: [.1, CH, 12.9], drop: .5, speed: .4, id: 'cafe.fan2', cord: true });
  // 牆面：海報、唱片、壁燈、樓上來的水漬
  for (const [x, f] of [[-3.45, 'moon'], [-2.72, 'swallow']]) X.posterFrame(z, { at: [x, 2.42, 18.845], rot: S, film: f, w: .5, h: .72, lit: false, gold: false });
  for (const [i, c] of ['#1f3a5c', '#5a1f20', '#3c4a34', '#6a5024'].entries()) { const b = z.at([1.735, 1.62 + (i >> 1) * .42, 16.7 + (i % 2) * .46], W); b.box({ c: [0, 0, .008], size: [.34, .34, .016], mat: DARK }); b.cyl({ c: [0, 0, .02], r: .145, h: .006, axis: 'z', seg: 40, mat: ['plain', { color: '#0c0c0d', rough: .25 }] }); b.cyl({ c: [0, 0, .024], r: .05, h: .004, axis: 'z', seg: 28, mat: plain(c) }); }
  I.sconce(z, { at: [-.35, 1.9, 18.845], rot: S, style: 'glass', color: '#ffbe80', intensity: 6.5, distance: 5.5 }); I.sconce(z, { at: [-9.843, 1.98, 9.31], rot: E, style: 'glass', color: '#ffb872', intensity: 2.5, distance: 3.5 }); I.sconce(z, { at: [-9.843, 1.98, 11.33], rot: E, style: 'glass', color: '#ffb872', intensity: 2.5, distance: 3.5 });
  plate(z, [5.842, 2.62, 9.5], W, '本店沒有報紙沒寫的事', .62, .13, { size: 58 });
  X.barrel?.(z, { at: [2.15, 0, 7.72], mat: 'wood' }); I.plant(z, { at: [2.15, .88, 7.72], kind: 'aspidistra', h: .5 }); I.plant(z, { at: [-5.95, 0, 7.62], kind: 'rubber' });
  I.curtains(z, { id: 'cafe.curtain', at: [3.5, 2.5, 7.17], rot: 0, w: 2.7, h: 1.75, color: '#40202a', open: 1 });
  for (const [x, w] of [[-4.18, .34], [-2.02, .34], [-8.1, .34], [-5.86, .3]]) drape(z, [x, 2.5, 7.16], 0, w, 1.72, '#40202a', { folds: 4, amp: .035, valance: false });
}

/* ───────── 舞台 ───────── */
function stage(z) {
  // 弧形木邊與腳燈
  const cx = -9.85, cz = 18.85, R = 4.45, n = 18; for (let i = 0; i < n; i++) { const a0 = i / n * H, a1 = (i + 1) / n * H, a = (a0 + a1) / 2, L = R * H / n + .01; z.box({ c: [cx + Math.sin(a) * R, .008, cz - Math.cos(a) * R], size: [.07, .018, L], rot: -a + H, mat: 'brass' }); }
  z.cyl({ at: [-7.6, .002, 16.6], r: .95, h: .008, seg: 40, mat: ['carpetplain', { color: '#3a1c2a' }] });
  // 絨布背幕（貼西牆與南牆）
  drape(z, [-9.84, 2.95, 15.72], E, 2.75, 2.93, '#20304a'); drape(z, [-7.75, 2.95, 18.84], S, 3.7, 2.93, '#20304a');
  { const s = z.at([-8.7, 2.05, 18.62], S), gm = z.glowMat('#7fbcff', 1.5); for (let i = 0; i < 26; i++) { const a = -1.3 + i / 25 * 2.6; s.sphere({ c: [Math.cos(a) * -.42, Math.sin(a) * .42, 0], r: .02 + .012 * Math.cos(a), seg: 8, mat: gm }); } s.box({ c: [0, .72, .02], size: [.01, .5, .01], mat: 'black' }); const l = z.light({ at: [-8.5, 2, 18], color: '#7db8ff', intensity: 4, distance: 5, mats: [gm], id: 'cafe.moonlamp' }); z.moon = l; }
  X.micStand(z, { at: [-6.9, 0, 17.05], rot: E + .6, h: 1.42 }); z.use({ id: 'cafe.mic', at: [-6.9, 1.42, 17.05], size: [.16, .22, .16], label: '麥克風', verb: '拍一下', use: () => { const on = G.lights.circuits.get('cafe.stage') !== false && obj('cafe.amp') !== false; G.audio?.sfx?.(on ? 'knock' : 'tick', { at: [-7, 1.4, 17], vol: 1 }); say(on ? '「咚。」整間店的喇叭跟著響了一聲。' : '沒有聲音。擴音機沒開。'); } });
  // 擴音機
  { const b = z.at([-9.35, 0, 14.65], .5); b.box({ at: [0, 0, 0], size: [.5, .62, .3], mat: ['leather', { color: '#2f3a34' }], bevel: .012, solid: true }); b.plane({ c: [0, .28, .1515], size: [.44, .4], mat: ['fabric', { color: '#8a7a52' }] }); b.box({ c: [0, .56, .152], size: [.46, .07, .004], mat: 'brass' }); for (let i = 0; i < 4; i++) b.cyl({ c: [-.08 + i * .075, .56, .16], r: .014, h: .02, axis: 'z', seg: 12, mat: plain('#1a1a1a', .3) });
    const gm = z.glowMat('#ff7a4a', 2), t = z.toggle({ id: 'cafe.amp', at: b.world([-.18, .56, .156]).toArray(), rot: .5, label: '擴音機', style: 'button', color: '#d8d0b8', on: true, onChange: on => { gm.color.set(on ? '#ff7a4a' : '#2a1410'); } }); b.sphere({ c: [-.13, .56, .156], r: .008, seg: 8, mat: gm }); }
  // 低音提琴靠在角落
  { const b = z.at([-6.2, 0, 18.45], [-.14, S - .35, 0]), w = ['wood', { color: '#7a3b18', rough: .25 }], s = new THREE.Shape(); const pts = [[0, 0], [.27, .06], [.33, .3], [.22, .5], [.2, .62], [.27, .8], [.2, 1.02], [.06, 1.12]]; s.moveTo(0, 0); s.bezierCurveTo(.36, -.02, .4, .42, .21, .54); s.bezierCurveTo(.17, .66, .3, .72, .27, .9); s.bezierCurveTo(.24, 1.04, .08, 1.06, .05, 1.14); s.lineTo(-.05, 1.14); s.bezierCurveTo(-.08, 1.06, -.24, 1.04, -.27, .9); s.bezierCurveTo(-.3, .72, -.17, .66, -.21, .54); s.bezierCurveTo(-.4, .42, -.36, -.02, 0, 0); b.extrude({ shape: s, depth: .16, bevel: .018, mat: w, at: [0, .12, -.08] }); b.box({ c: [0, 1.52, .1], size: [.045, .86, .03], mat: 'black' }); b.box({ c: [0, 1.94, .06], size: [.07, .2, .05], mat: w, bevel: .012 }); b.sphere({ c: [0, 2.08, .05], r: .045, seg: 12, mat: w }); for (let i = 0; i < 4; i++) b.cyl({ c: [-.018 + i * .012, 1.18, .126], r: .0018, h: 1.5, seg: 5, mat: 'metal' }); b.box({ c: [0, .52, .12], size: [.12, .1, .012], mat: wood('#c79a62') }); for (const q of [-1, 1]) b.box({ c: [q * .1, .5, .1], size: [.01, .16, .004], mat: 'black', rot: [0, 0, q * .15] }); b.cyl({ at: [0, 0, 0], r: .008, h: .14, mat: 'metal' }); b.solid({ c: [0, .7, 0], size: [.6, 1.4, .25] }); }
  I.piano(z, { id: 'cafe.piano', at: [-4.55, 0, 18.5], rot: S, music: true, onPlay: n => { if (!z.pianoSaid) { z.pianoSaid = 1; say('中央 C 旁邊那個鍵按下去，慢半拍才起來。'); } } }); I.stool(z, { at: [-4.55, 0, 17.85], style: 'piano', id: 'cafe.pianostool' });
  z.reading({ id: 'cafe.score', title: '琴譜裡夾的曲目表', label: '曲目表', style: 'paper', at: [-4.05, 1.303, 18.55], rot: S - .2, build: sheet('set', .15, .21, (x, w, h) => { hand(x, '十六日　曲目', 26, 20, 20); for (let i = 0; i < 6; i++) hand(x, '・' + ['藍月', '夜車', '燕子', '渡輪', '藍月', '—'][i], 30, 60 + i * 32, 18); }), pages: ['<h3>十六日　曲目</h3><table><tr><td>一場　21:45</td><td>藍月／夜車三更／燕子不歸</td></tr><tr><td>二場　22:00</td><td>末班渡輪／藍月</td></tr><tr><td>三場　23:00</td><td>點什麼唱什麼</td></tr></table><p class="hand">第二場的時間被人用鉛筆畫掉，旁邊寫：<br>「我先彈。妳慢慢來。—— 阿德」<br>底下另一個筆跡：「對不起，十分鐘。」</p>'] });
  // 牆上演出照
  for (const [zz, s] of [[14.0, 'portrait']]) I.picture(z, { at: [-9.845, 2.2, zz], rot: E, w: .34, h: .44, frame: 'black', scene: s });
  z.look({ id: 'cafe.stagefloor', at: [-7.6, .02, 16.6], size: [1.2, .05, 1.2], label: '台上的地毯', range: 2.2, enabled: () => G.player.crouching, text: ['高跟鞋磨出兩個淺淺的凹。她每晚站的地方，誤差不到一個拳頭。'] });
}

/* ───────── 廚房 ───────── */
function kitchen(z) {
  z.door({ id: 'cafe.kitchendoor', at: [4.9, 0, 15.85], rot: 0, w: .9, h: 2.08, style: 'porthole', swing: -1, color: '#3a4a44', label: '廚房的門', depth: .16, trim: DARK });
  const box = [[1.8, 15.7, 5.9, 18.9]], vis = () => { const p = G.camera.position; return (obj('cafe.hatch') || 0) > .02 || (obj('cafe.kitchendoor') || 0) > .02 || G.interact.openables.get('cafe.kitchendoor')?.amount > .01 || G.interact.openables.get('cafe.hatch')?.amount > .01; };
  // 出餐口：拉板
  z.box({ c: [2.9, 1.03, 15.85], size: [1.16, .05, .42], mat: wood('#5b3319'), solid: true, bevel: .008 }); for (const s of [-1, 1]) z.box({ c: [2.9 + s * .54, 1.47, 15.85], size: [.08, .86, .18], mat: DARK }); z.box({ c: [2.9, 1.9, 15.85], size: [1.16, .08, .18], mat: DARK });
  z.slide({ id: 'cafe.hatch', at: [2.9, 1.46, 15.86], by: [0, .74, .02], label: '出餐口的拉板', verb: '推上去', back: '拉下來', sounds: { open: 'cabinet', close: 'cabinet' }, build: n => { n.box({ c: [0, 0, 0], size: [.99, .78, .02], mat: ['painted', { color: '#50584a' }], solid: true }); n.box({ c: [0, -.32, -.02], size: [.24, .03, .03], mat: 'brass' }); } });
  I.bell(z, { id: 'cafe.bell', at: [2.55, 1.055, 15.72], onRing: () => { if (!z.rung) { z.rung = 1; say('廚房沒有人應。九點以後，廚師就是廚房裡那台冰箱。'); } } });
  room(z, box, () => {
    const k = I.kitchen(z, { id: 'cafe.kit', at: [3.55, 0, 18.54], rot: S, units: ['doors', 'sink', 'drawers'], tile: '#c4cbbb', color: '#5e6b5c' });
    z.item({ id: 'cafe.recipe', name: '抄在日曆紙背面的食譜', desc: '蛋四個，糖少一匙。字很用力。', take: false, parent: k.units[2].drawers[0].node, inside: k.units[2].drawers[0].id, at: [0, k.units[2].drawers[0].floor + .003, -.2], build: sheet('recipe', .14, .2, (x, w, h) => { hand(x, '鮮奶油蛋糕', 40, 22, 20); for (let i = 0; i < 6; i++) hand(x, ['蛋四個', '糖少一匙（她怕胖）', '麵粉　三合', '奶油要打到站得住', '烤四十分', '一定要做兩個'][i], 20, 64 + i * 32, 16); }, { back: (x, w, h) => { print(x, '16', 70, 60, 90, { c: '#9c2f24' }); print(x, '十一月', 70, 170, 24, { c: '#9c2f24' }); hand(x, '月白生日', 60, 220, 20); } }) });
    for (const [i, t] of [[0, '醬油'], [1, '醋']]) z.at(k.units[0].floor(-.15 + i * .16, 0).toArray?.() || k.units[0].floor(-.15 + i * .16, 0), 0).cyl({ at: [0, 0, 0], r: .04, h: .24, mat: tint('#3a1d10', .85) });
    const f = I.fridge(z, { id: 'cafe.fridge', at: [2.2, 0, 16.42], rot: E, color: '#c9cdbf', food: false, brand: '雪國' }); { const P = p => p.toArray ? p.toArray() : p; ware.plate(z.at(P(f.shelf(1, 0, 0))), 0, 0, 0, {}); food.milk(z.at(P(f.shelf(0, .12, 0))), 0, 0, 0); food.eggs(z.at(P(f.shelf(2, -.05, 0))), 0, 0, 0); food.cabbage?.(z.at(P(f.shelf(2, .16, 0))), 0, 0, 0);
      z.item({ id: 'cafe.halfcake', name: '切了一半的蛋糕', desc: '同一爐烤的第二個。只缺一角，叉子還插在上面。紙條寫：「等她回來再切」。', take: false, inside: 'cafe.fridge.door', at: P(f.shelf(1, 0, 0, .06)), build: B => { B.cyl({ c: [0, 0, 0], r: .1, h: .07, seg: 32, arc: PI * 1.7, mat: plain('#efe4cc', .7) }); B.cyl({ c: [0, .037, 0], r: .102, h: .008, seg: 32, arc: PI * 1.7, mat: plain('#f6efe0', .6) }); for (let i = 0; i < 7; i++) B.sphere({ c: [Math.cos(i * .72) * .08, .048, -Math.sin(i * .72) * .08], r: .012, seg: 8, mat: plain('#f8f2e6', .5) }); B.box({ c: [.02, .08, .02], size: [.012, .1, .003], rot: [.3, .4, .2], mat: 'metal' }); } }); }
    I.stove(z, { id: 'cafe.stove', at: [5.52, 0, 17.0], rot: W, burners: 2, lit: [0] }); const kt = I.kettle(z, { at: [5.5, .875, 16.85], physical: false });
  }, vis);
  // 水槽上方：層板、鍋子、一排掛著的勺子
  z.box({ c: [3.55, 1.72, 18.73], size: [1.9, .028, .22], mat: DARK }); for (const s of [-1, 0, 1]) z.box({ c: [3.55 + s * .82, 1.64, 18.78], size: [.03, .14, .12], mat: DARK }); for (const [x, r, h] of [[2.85, .12, .15], [3.2, .1, .12], [4.2, .13, .1]]) { z.cyl({ at: [x, 1.734, 18.73], r, r2: r * .94, h, seg: 24, mat: ['metal', { color: '#8f9490', rough: .42 }] }); z.cyl({ at: [x, 1.734 + h, 18.73], r: r * 1.03, h: .012, seg: 24, mat: ['metal', { color: '#a5aaa6', rough: .35 }] }); z.sphere({ c: [x, 1.76 + h, 18.73], r: .014, seg: 8, mat: 'black' }); }
  for (let i = 0; i < 6; i++) z.cyl({ at: [3.7, 1.734 + i * .012, 18.72], r: .1 - i * .001, h: .009, seg: 24, mat: plain('#dcd6c4', .35) });
  z.cyl({ c: [3.55, 1.56, 18.79], r: .006, h: 1.5, axis: 'x', seg: 8, mat: 'metal' }); for (const [x, l] of [[2.95, .2], [3.1, .24], [3.26, .18]]) { z.box({ c: [x, 1.55 - l / 2, 18.785], size: [.012, l, .004], mat: 'metal' }); z.sphere({ c: [x, 1.55 - l, 18.79], r: .028, seg: 12, scale: [1, .5, 1], mat: 'metal' }); } strip(z.at([4.05, 1.56, 18.78], S), 0, 0, 0, .26, .4, '#a9a48f', { folds: 2 });
  // 食材架、漏水桶、雜物
  X.shelf(z, { at: [2.06, 0, 17.55], rot: E, w: 1.1, h: 1.8, d: .32, fill: 'boxes', seed: 4 }); 
  z.physical({ id: 'cafe.bucket', at: [4.35, .14, 16.85], label: '接漏水的桶子', desc: '接了半桶。漏的地方在樓上盥洗室正下方。', build: B => { B.lathe({ points: [[.001, -.13], [.1, -.13], [.135, .13], [.13, .13], [.097, -.12], [.001, -.12]], mat: ['metal', { color: '#8b9290' }] }); B.cyl({ c: [0, .02, 0], r: .115, h: .004, mat: ['glass', { color: '#4d6468', opacity: .6 }] }); B.torus({ c: [0, .13, 0], r: .134, t: .005, mat: 'metal', rot: [H, 0, 0] }); B.solid({ c: [0, 0, 0], size: [.22, .26, .22] }); } });
  { let t = 0; G.updaters.add(dt => { if (!G.world.isVisible('cafe')) return; t -= dt || .016; if (t < 0) { t = 1.6 + Math.random() * 1.8; if (G.camera.position.distanceTo(new THREE.Vector3(4.35, 1, 16.85)) < 5) G.audio?.sfx?.('tick', { at: [4.35, .3, 16.85], vol: .35, rate: .6 }); } }); }
  X.crate(z, { id: 'cafe.crate1', at: [5.4, 0, 18.35], size: [.5, .36, .4], variant: 'fruit', label: '柳丁箱' });
  const kb = z.glowMat('#ffe2b0', 2.4); z.cyl({ c: [3.8, CH - .3, 17.3], r: .004, h: .6, seg: 6, mat: 'black' }); z.sphere({ c: [3.8, CH - .62, 17.3], r: .045, mat: kb }); z.lathe({ at: [3.8, CH - .6, 17.3], points: [[.03, .06], [.05, .05], [.17, -.02], [.172, -.02], [.05, .058], [.03, .07]], mat: ['painted', { color: '#dcd8c6', side: 2 }] });
  const kl = z.light({ at: [3.8, CH - .75, 17.3], color: '#ffdcae', intensity: 13, distance: 6, mats: [kb], on: true }); z.toggle({ id: 'cafe.kitchensw', at: [4.28, 1.3, 15.915], rot: 0, lights: [kl], label: '廚房的燈' });
  z.reading({ id: 'cafe.kitchennote', title: '貼在牆上的條子', label: '條子', style: 'slip', at: [5.843, 1.55, 16.2], rot: wallRot(W, .04), build: sheet('knote', .14, .16, (x, w, h) => { hand(x, '鐵盒兩個', 24, 26, 20); hand(x, '借出去一個', 24, 62, 20); hand(x, '記得要回來', 24, 98, 20); }), pages: ['<p class="hand">蛋糕鐵盒兩個。<br>一個在這裡裝米。<br>一個今晚借給曼妮。<br><br>她說十分鐘就回來。</p>'] });
}

/* ───────── 樓梯下的化妝角 ───────── */
function nook(z) {
  // 門洞的珠簾／布簾
  I.curtains(z, { id: 'cafe.nookcurtain', at: [-9.82, 2.2, 17.7], rot: E, w: 1.02, h: 2.16, kind: 'fabric', color: '#6a3a34', open: 0 });
  room(z, [[-12, 14.4, -5, 19]], () => {
    const v = I.vanity(z, { id: 'cafe.vanity', at: [-11, 0, 14.92], rot: 0, bulbs: true, mirror: 'rect' }), d = v.drawers;
    z.item({ id: 'cafe.lipstick', name: '口紅', desc: '暗紅色，用掉一半。杯緣的顏色。', take: false, parent: d[0].node, inside: d[0].id, at: [-.1, d[0].floor + .011, -.16], build: B => { B.cyl({ c: [0, 0, 0], r: .01, h: .06, axis: 'x', seg: 16, mat: 'brass' }); B.cyl({ c: [.04, 0, 0], r: .0075, h: .024, axis: 'x', seg: 14, mat: plain('#6e1420', .4) }); } });
    z.reading({ id: 'cafe.contract', title: '一封沒有回的信', label: '南洋影業的信封', style: 'type', parent: d[1].node, inside: d[1].id, at: [0, d[1].floor + .003, -.18], build: sheet('nyl', .2, .1, (x, w, h) => { print(x, '南洋影業股份有限公司', 16, 18, 18, { c: '#2a3f55' }); hand(x, '江曼妮小姐　啟', 90, 70, 22); }), pages: ['<h3>南洋影業</h3><p>江小姐大鑒：</p><p>承高啟明先生推薦，擬請台端參與新片插曲灌錄，條件從優。惟貴店租約明年到期，望一併考慮。</p><p class="hand">（信紙角落，口紅寫的一個字：「不」。）</p>'] });
    // 椅背上的米色風衣、椅子底下的鞋
    I.bentwood(z, { at: [-11, 0, 15.72], rot: S }); { const b = z.at([-11, 0, 15.98], S); const c = ['fabric', { color: '#a08c66', side: 2, tile: .11 }]; b.box({ c: [0, .72, -.02], size: [.46, .46, .05], mat: c, bevel: .02 }); b.box({ c: [0, .95, .0], size: [.44, .06, .12], mat: c, bevel: .028 }); for (const s of [-1, 1]) b.box({ c: [s * .235, .62, .0], size: [.09, .52, .07], rot: [0, 0, s * .07], mat: c, bevel: .03 }); b.box({ c: [0, .66, -.05], size: [.47, .04, .012], mat: ['fabric', { color: '#857350', tile: .11 }] }); }
    z.look({ id: 'cafe.coat', at: [-11, .72, 16.0], size: [.62, .7, .22], label: '米色風衣', text: ['肩膀是乾的，下襬和左袖口還是濕的。', '口袋裡一截白色緞帶，沾著一點奶油。', '領口別針的地方，布勾破了一小塊。'] });
    z.item({ id: 'cafe.shoes', name: '平底鞋', desc: '台上穿高跟鞋，這一雙是走路的。鞋底的泥還沒乾。', take: false, at: [-11.42, .045, 16.15], rot: .5, build: B => { for (const s of [-1, 1]) { const k = B.at([s * .055, 0, s * .012], s * .08), l = ['leather', { color: '#3a2620' }]; k.box({ c: [0, -.036, 0], size: [.075, .014, .235], mat: plain('#1c1512'), bevel: .006 }); k.box({ c: [0, -.012, -.05], size: [.066, .05, .12], mat: l, bevel: .02 }); k.box({ c: [0, -.016, .07], size: [.07, .04, .1], mat: l, bevel: .018 }); k.box({ c: [.012, -.0438, -.02], size: [.05, .002, .12], mat: plain('#6e5a3c', .9) }); } } });
    z.cyl({ at: [-10.4, 0, 14.95], r: .11, r2: .14, h: .28, seg: 18, open: true, mat: ['metal', { color: '#6a5a44', side: 2 }] }); X.costumeRail(z, { at: [-11.45, 0, 17.75], rot: E, w: 1.35, seed: 6 });
    I.suitcase(z, { id: 'cafe.case', at: [-10.55, 0, 18.55], rot: W, tags: true }); const cs = G.interact.openables.get('cafe.case');
    z.item({ id: 'cafe.score7', name: '七年前的唱片', desc: '《藍月》，江曼妮。一九六一年，海燕唱片。背面簽了兩個名字：曼妮、月白。', take: false, inside: 'cafe.case', at: [-10.55, .05, 18.55], rot: W, build: B => { const m = k => paint('cf:lp' + k, 300, 300, (x, w, h) => { x.fillStyle = k ? '#d9ccac' : '#1f3a5c'; x.fillRect(0, 0, w, h); if (k) { hand(x, '曼妮', 60, 120, 40); hand(x, '月白', 160, 190, 40); } else { x.fillStyle = '#e9e2c4'; x.beginPath(); x.arc(150, 120, 60, 0, 7); x.fill(); x.fillStyle = '#1f3a5c'; x.beginPath(); x.arc(174, 108, 54, 0, 7); x.fill(); print(x, '藍　月', 96, 214, 40, { c: '#e9e2c4' }); print(x, '江曼妮', 120, 264, 20, { c: '#e9e2c4' }); } }); B.box({ c: [0, 0, 0], size: [.18, .003, .18], mat: plain('#1f3a5c') }); B.plane({ c: [0, .0018, 0], size: [.179, .179], rot: [-H, 0, 0], mat: m(0) }); B.plane({ c: [0, -.0018, 0], size: [.179, .179], rot: [H, 0, 0], mat: m(1) }); } });
  }, () => G.interact.openables.get('cafe.nookcurtain')?.amount > .01);
  I.hookRail(z, { at: [-10.16, 1.65, 16.1], rot: W, hooks: 5, coats: 0 });
  // 牆面：海報、帽盒層板、貼滿的剪報、一條沒摺的披巾
  X.posterFrame(z, { at: [-11.846, 1.82, 16.35], rot: E, film: 'moon', w: .56, h: .8, lit: false, gold: false });
  z.box({ c: [-11.74, 1.98, 17.85], size: [.24, .024, 1.3], mat: DARK }); for (const s of [-1, 1]) z.box({ c: [-11.8, 1.91, 17.85 + s * .5], size: [.12, .12, .03], mat: DARK });
  for (const [zz, r, h, c, y = 0] of [[17.45, .1, .13, '#5a2a30'], [17.45, .085, .1, '#c2b08a', .13], [17.86, .105, .16, '#2c4258'], [18.2, .08, .1, '#8a7a58']]) { z.cyl({ at: [-11.74, 1.992 + y, zz], r, h, seg: 26, mat: plain(c, .85) }); z.cyl({ at: [-11.74, 1.992 + y + h - .02, zz], r: r + .004, h: .024, seg: 26, mat: plain(c, .7) }); }
  for (const [i, [zz, y, t]] of [[15.62, 1.78, .06], [15.78, 1.6, -.1], [15.55, 1.52, -.04], [15.86, 1.82, .12]].entries()) z.at([-10.156, y, zz], W).box({ c: [0, 0, .001], size: [.12 + (i % 2) * .03, .15, .0015], rot: [0, 0, t], mat: ['paper', { color: ['#d8ccac', '#cbbd98', '#e0d6bd', '#c4b792'][i] }] });
  strip(z.at([-10.2, 1.63, 16.34], W), 0, 0, 0, .16, .74, '#7a2a34', { folds: 3, amp: .016, fringe: true });
  // 牆上小照片：北塔前的兩個女孩之外的第三個人
  z.item({ id: 'cafe.polaroid', name: '塞在鏡框邊的照片', desc: '三個年輕人坐在理髮椅上。右邊那個把臉轉開了，只拍到圍巾。', take: false, at: [-10.16, 1.32, 15.3], rot: wallRot(W, .08), build: sheet('nph', .09, .11, (x, w, h) => { x.fillStyle = '#3d372e'; x.fillRect(8, 8, w - 16, h - 40); for (const u of [.28, .5, .73]) { x.fillStyle = '#b7a688'; x.beginPath(); x.arc(w * u, h * .3, 11, 0, 7); x.fill(); x.fillStyle = '#171310'; x.fillRect(w * u - 14, h * .38, 28, h * .26); } }, { c: '#ece4cf', back: (x, w, h) => { hand(x, '曼妮、我、葉晴。', 12, 40, 14); hand(x, '她說她不上相。', 12, 72, 14); } }) });
  const nb = z.glowMat('#ffcf95', 2), nl = z.light({ at: [-11, 2.5, 17.2], color: '#ffc58a', intensity: 6, distance: 5, mats: [nb] }); z.cyl({ c: [-11, 3.0, 17.2], r: .004, h: .74, seg: 6, mat: 'black' }); z.sphere({ c: [-11, 2.62, 17.2], r: .038, mat: nb }); z.toggle({ id: 'cafe.nooksw', at: [-10.16, 1.32, 17.05], rot: W, lights: [nl], label: '化妝角的燈泡' });
}

/* ───────── 燈光 ───────── */
function lights(z) {
  // 吧台上方三盞搪瓷燈，共用一顆開關
  const list = []; for (const [i, zz] of [11, 12.4, 13.8].entries()) list.push(I.pendant(z, { at: [3.75, CH, zz], drop: 1.12, r: .17, style: 'enamel', shade: '#7a2a22', color: '#ffc27c', intensity: i === 1 ? 13 : 5, distance: i === 1 ? 6.5 : 3.5 }).light);
  z.toggle({ id: 'cafe.barsw', at: [5.845, 1.3, 15.3], rot: W, lights: list, label: '吧台的燈' });
  // 大廳：兩盞低垂的燈，入口一盞
  const hall = [[-3.9, 9.6], [-1.2, 13.3]].map(([x, zz]) => I.pendant(z, { at: [x, CH, zz], drop: .95, r: .2, style: 'lantern', color: '#ffb872', intensity: 9.5, distance: 7.5 }).light), en = I.sconce(z, { at: [-.98, 1.95, 7.155], rot: 0, style: 'glass', color: '#ffc68a', intensity: 6, distance: 5.5 }).light;
  I.sconce(z, { at: [5.84, 1.95, 9.45], rot: W, style: 'glass', color: '#ffbe80', intensity: 6, distance: 5 });
  z.toggle({ id: 'cafe.hallsw', at: [1.06, 1.3, 7.155], rot: 0, lights: [...hall, en], label: '店裡的燈' });
  // 舞台聚光（真的有燈具）
  const gm = z.glowMat('#fff0d2', 3), P = [-5.2, 3.0, 14.0], T3 = [-7.6, 1.1, 16.6], dir = T3.map((v, i) => v - P[i]), yaw = Math.atan2(dir[0], dir[2]), pit = Math.atan2(dir[1], Math.hypot(dir[0], dir[2])), b = z.at(P, new THREE.Quaternion().setFromEuler(new THREE.Euler(-pit, yaw, 0, 'YXZ')));
  b.cyl({ c: [0, 0, -.06], r: .09, h: .3, axis: 'z', mat: ['metal', { color: '#25282a' }] }); b.cyl({ c: [0, 0, .1], r: .1, h: .05, axis: 'z', mat: ['metal', { color: '#25282a' }] }); b.geom(new THREE.CircleGeometry(.082, 24), gm, { c: [0, 0, .127] }); z.box({ c: [P[0], 3.16, P[2]], size: [.05, .2, .05], mat: ['metal', { color: '#25282a' }] });
  const sp = z.light({ at: [P[0] - .1, P[1] - .1, P[2] + .1], kind: 'spot', dir, angle: .42, penumbra: .55, color: '#ffe3b4', intensity: 46, distance: 9, shadow: true, mats: [gm], priority: 1.4, id: 'cafe.spot' });
  z.toggle({ id: 'cafe.stagesw', at: [-9.843, 1.35, 13.82], rot: E, lights: [sp, z.moon], label: '舞台燈' });
  // 街上霓虹的藍光從窗戶滲進來
  z.light({ at: [-4.6, 1.9, 7.5], color: '#4f9fe8', intensity: 4, distance: 5, id: 'cafe.neonspill' });
}

/* ───────── 巡路 ───────── */
function nav(z) {
  z.nav({ 'cafe.in': [0, 0, 8.3], 'cafe.n1': [-5.6, 0, 9.9], 'cafe.n2': [-6.6, 0, 12.6], 'cafe.n3': [-6.3, 0, 14.6], 'cafe.n4': [-1, 0, 12.6], 'cafe.n5': [2.3, 0, 12.4], 'cafe.n6': [2.4, 0, 15.2], 'cafe.n7': [4.85, 0, 15.25], 'cafe.kit': [4.85, 0, 17.1], 'cafe.kit2': [3.4, 0, 17.4], 'cafe.n8': [-1.2, 0, 16.4], 'cafe.juke': [-1.7, 0, 17.3], 'cafe.n9': [2.6, 0, 9.3], 'cafe.nook0': [-9.2, 0, 17.7], 'cafe.nook1': [-10.8, 0, 17.4], 'cafe.nook2': [-10.75, 0, 16.4], 'cafe.n10': [-3.4, 0, 16.2], 'cafe.n11': [-2.6, 0, 10.4] },
    [['p.cafeFront', 'cafe.in', 'cafe.front'], ['cafe.in', 'cafe.center'], ['cafe.center', 'cafe.n11'], ['cafe.n11', 'cafe.n1'], ['cafe.n1', 'cafe.booth'], ['cafe.booth', 'cafe.n2'], ['cafe.n2', 'cafe.n3'], ['cafe.n3', 'cafe.stage'], ['cafe.center', 'cafe.n4'], ['cafe.center', 'cafe.n5'], ['cafe.n4', 'cafe.n5'], ['cafe.n5', 'cafe.bar'], ['cafe.n5', 'cafe.n6'], ['cafe.n6', 'cafe.n7'], ['cafe.n7', 'cafe.barback'], ['cafe.n7', 'cafe.kit', 'cafe.kitchendoor'], ['cafe.kit', 'cafe.kit2'], ['cafe.n4', 'cafe.n8'], ['cafe.n8', 'cafe.juke'], ['cafe.n8', 'cafe.n10'], ['cafe.n10', 'cafe.stage'], ['cafe.in', 'cafe.n9'], ['cafe.stage', 'cafe.nook0'], ['cafe.nook0', 'cafe.nook1'], ['cafe.nook1', 'cafe.nook2']]);
}
