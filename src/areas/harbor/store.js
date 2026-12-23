// 冰庫：藍光、成排的冰、最裡面那一格（凍住的攝影機）、呼出的白氣。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { I } from '../../props/interior.js';
import { Puffs, live } from '../../puzzles/mechanical/shared.js';
import { THREE, G, rng, PI, H, FLAT, GRATE, WELL, FACE, rod, iron, pl, paint, paperBase, print, hand, rule, say, has, sfx, plain, wood, planks, rust, sheet, poster, lines, labelMat, cold } from './parts.js';

const S = 'icestore.', Y = -4, C = -.4, BLUE = '#9ad2ee', WALL = ['plasterworn', { color: '#a3b8bd' }], CORK = ['planks', { color: '#7f959b' }], FLOOR = ['concrete', { color: '#7f9298', rough: .35 }], RIME = ['ice', { color: '#d3e4e8', rough: 1.6 }], IRON = iron('#323a3c'), PIPE = pl('#dbe7ea', .85);

export function store() {
  const z = new Zone(ZONES.icestore);
  shell(z); lamps(z); stacks(z); bay(z); goods(z); breath(z);
  z.nav({ 'icestore.w': [15.2, Y, -68], 'icestore.a': [17.6, Y, -68], 'icestore.valve': [21.9, Y, -66.8], 'icestore.b': [22.4, Y, -68.4], 'icestore.c': [27.2, Y, -68.6], 'icestore.d': [27.2, Y, -75.4], 'icestore.e': [28.95, Y, -76.3], 'icestore.s0': [28.95, Y, -78], 'icestore.n': [20, Y, -75.4], 'icestore.nw': [18.8, Y, -78] }, [['icestore.w', 'icestore.a'], ['icestore.a', 'icestore.b'], ['icestore.b', 'icestore.valve'], ['icestore.b', 'icestore.c'], ['icestore.c', 'icestore.d'], ['icestore.d', 'icestore.e'], ['icestore.e', 'icestore.s0'], ['icestore.s0', 'icefactory.top'], ['icestore.d', 'icestore.n'], ['icestore.n', 'icestore.nw']]);
  G.audio.loop?.({ id: S + 'vent', name: 'ventilation', at: [22, -1, -72], zone: z.id, vol: .5, range: 18 });
  z.finish(); return z;
}

function shell(z) {
  const t = .15, o = .075, h = C - Y; z.wall({ from: [14, -80 + o], to: [30, -80 + o], y: Y, h, t, mat: WALL, surface: 'concrete' }); z.wall({ from: [14, -64 - o], to: [30, -64 - o], y: Y, h, t, mat: WALL, surface: 'concrete' }); z.wall({ from: [30 - o, -80 + t], to: [30 - o, -64 - t], y: Y, h, t, mat: WALL, surface: 'concrete' }); z.wall({ from: [14 + o, -80 + t], to: [14 + o, -64 - t], y: Y, h, t, mat: WALL, openings: [{ at: 80 - t - 68, w: 1.6, h: 2.2 }], surface: 'concrete' });
  z.floor({ rect: [14, -80, 30, -64], y: Y, t: .2, mat: FLOOR, surface: 'concrete' }); z.ceiling({ rect: [14, -80, 30, -64], y: C, mat: CORK, holes: [GRATE, WELL] });
  // 開口邊框
  for (const [a, b, c, d] of [GRATE, WELL]) for (const [p, s] of [[[(a + c) / 2, -.33, b - .04], [c - a + .16, .27, .08]], [[(a + c) / 2, -.33, d + .04], [c - a + .16, .27, .08]], [[a - .04, -.33, (b + d) / 2], [.08, .27, d - b]], [[c + .04, -.33, (b + d) / 2], [.08, .27, d - b]]]) z.box({ c: p, size: s, mat: CORK });
  // 護木、牆腳的霜、樑
  for (const y of [-3.35, -2.6]) { z.box({ c: [22, y, -79.83], size: [15.7, .14, .05], mat: planks('#6e858b') }); z.box({ c: [29.83, y, -72], size: [.05, .14, 15.7], mat: planks('#6e858b') }); z.box({ c: [14.17, y, -74.4], size: [.05, .14, 10.8], mat: planks('#6e858b') }); }
  const r = rng(31); for (let i = 0; i < 46; i++) { const side = i % 4, k = r(), w = .5 + r() * 1.2, h2 = .1 + r() * .3; const p = side === 0 ? [14.6 + k * 14.8, -79.82] : side === 1 ? [14.6 + k * 14.8, -64.18] : side === 2 ? [29.82, -79.4 + k * 14.8] : [14.18, -79.4 + k * 10]; z.sphere({ c: [p[0], Y + .02, p[1]], r: w / 2, seg: 10, scale: side < 2 ? [1, h2 / w * 2, .3] : [.3, h2 / w * 2, 1], mat: RIME }); }
  for (const x of [17, 21, 26]) z.box({ c: [x, C - .1, -72], size: [.16, .2, 15.7], mat: IRON });
  for (const [x, q] of [[17, -74.8], [26, -74.8], [17, -66], [26, -66]]) z.box({ at: [x, Y, q], size: [.22, 3.4, .22], mat: pl('#9fb3b8', .7), solid: true });
  // 結霜的蒸發管
  for (let i = 0; i < 6; i++) { z.cyl({ c: [22, -1.05 + i * .11, -79.72], r: .035, h: 15, axis: 'x', seg: 8, mat: PIPE }); z.cyl({ c: [29.72, -1.05 + i * .11, -70], r: .035, h: 11, axis: 'z', seg: 8, mat: PIPE }); } const L = rng(9); for (let i = 0; i < 70; i++) { const n = i % 2; z.cyl({ at: n ? [15 + L() * 14, -1.18, -79.72] : [29.72, -1.18, -75 + L() * 10], r: .004, r2: .014, h: .001, seg: 5, mat: PIPE }); const l = .06 + L() * .2, p = n ? [15 + L() * 14, -1.08 - l / 2, -79.7] : [29.7, -1.08 - l / 2, -75 + L() * 10]; z.cyl({ c: p, r: .001, r2: .012, h: l, seg: 5, mat: ['glass', { color: '#d5ecf4', opacity: .6 }] }); }
  z.stairs({ from: [28, Y, -78], to: [22, 0, -78], width: 1.6, mat: ['concrete', { color: '#8d9a9c' }], side: ['concrete', { color: '#77868a' }], rail: 'both', railMat: ['metal', { color: '#7e8a8a', rough: .6 }] }); z.box({ c: [21.96, -.1, -78], size: [.14, .2, 1.78], mat: ['concrete', { color: '#8d9a9c' }], solid: true });
  z.door({ id: S + 'door', at: [14, Y, -68], rot: H, w: 1.6, h: 2.2, t: .11, style: 'metal', mat: ['painted', { color: '#8fa1a1' }], metal: ['metal', { color: '#8d9490' }], trim: ['painted', { color: '#6d8083' }], depth: .36, handle: 'lever', label: '冰庫的厚門', speed: .7 });
  z.plane({ c: [14.17, Y + 2.62, -68], rot: H, size: [1.5, .3], mat: labelMat('往　運冰隧道', { w: 900, h: 180, bg: '#dfe6e2', fg: '#23383e', size: 96 }) });
}

function lamps(z) {
  const on = has(S + 'sw') !== false; for (const [x, q, i, p] of [[18, -69.8, 9, 1], [22, -66.6, 10, 2], [27.2, -70.6, 9, 1], [18.6, -76.6, 9, 1], [28.9, -77.2, 8, 1], [24.2, -75.6, 7, .8]]) X.cageLamp(z, { at: [x, C - .01, q], drop: .38, color: BLUE, circuit: 'ice.store', intensity: i, distance: 8.5, priority: p });
  G.lights.circuit('ice.store', on); const flip = at => () => { const v = has(S + 'sw') === false; G.state.obj(S + 'sw', v); G.lights.circuit('ice.store', v); sfx('breaker', at); if (!v) say('燈一關，就只剩壓縮機的聲音了。'); };
  for (const [id, at, rot] of [['swA', [29.83, Y + 1.35, -76.6], -H], ['swB', [14.17, Y + 1.35, -66.7], H]]) z.use({ id: S + id, at, rot, label: '冰庫的燈', verb: () => has(S + 'sw') === false ? '打開' : '關掉', body: 'none', build: n => { n.box({ c: [0, 0, .02], size: [.12, .18, .05], mat: pl('#5f6f70', .5), bevel: .01 }); n.cyl({ c: [0, .02, .05], r: .025, h: .02, axis: 'z', seg: 14, mat: ['plain', { color: '#d8d2bd' }] }); n.box({ c: [0, .02, .066], size: [.012, .04, .02], mat: ['plain', { color: '#20201c' }] }); }, use: flip(at) });
  for (const [x, q, s, k] of [[19, -71, 2.6, .11], [25, -68, 2.4, .1], [21.5, -76, 2.6, .1]]) X.smoke(z, [x, Y + .15, q], { size: s, rise: .12, color: '#8fb6c6', k, n: 4, drift: .9 });
}

/* —— 冰 —— */
function stacks(z) {
  const r = rng(77); const TI = [['ice', { color: '#a8cad3', opacity: .86 }], ['ice', { color: '#8fb6c2', opacity: .9 }], ['ice', { color: '#c0dbe0', opacity: .88 }]], block = (x, y, q, a) => z.box({ c: [x, y + .23, q], rot: [(r() - .5) * .012, a, 0], size: [.98 + r() * .03, .45, .49], mat: TI[Math.floor(r() * 3)], bevel: .022, seg: 1 });
  const pile = (x0, q0, nx, nz, ny, a = 0) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { if (j === ny - 1 && r() < .35) continue; block(x0 + i * 1.04 + (r() - .5) * .05, Y + .1 + j * .47, q0 + k * .54 + (r() - .5) * .04, a + (r() - .5) * .04); } z.box({ at: [x0 + (nx - 1) * .52, Y, q0 + (nz - 1) * .27], size: [nx * 1.04 + .1, .09, nz * .54 + .06], mat: planks('#5f6a68') }); z.solid({ at: [x0 + (nx - 1) * .52, Y, q0 + (nz - 1) * .27], size: [nx * 1.04, .1 + (ny - .3) * .47, nz * .54], surface: 'glass' }); };
  pile(15, -79.4, 2, 5, 4); pile(20.4, -72.6, 2, 3, 3); pile(23.6, -72.8, 2, 4, 4); pile(17.6, -73.3, 1, 2, 2);
  // 凍在冰裡的東西
  const F1 = [16.05, Y + .1, -72.1]; X.iceBlock(z, { at: F1, rot: .5, size: [.9, .5, .56], seed: 5, frozen: b => { b.sphere({ c: [0, 0, 0], r: .13, seg: 16, scale: [1.9, .7, .3], mat: ['plain', { color: '#8a9aa0', rough: .25, metal: .4 }] }); b.geom(new THREE.ConeGeometry(.09, .14, 4), ['plain', { color: '#7a8a92' }], { c: [-.29, 0, 0], rot: [0, 0, -H], scale: [1, 1, .2] }); b.sphere({ c: [.17, .03, .036], r: .013, seg: 8, mat: ['plain', { color: '#101010' }] }); } }); z.look({ id: S + 'fish', at: [F1[0], F1[1] + .25, F1[2]], size: [.95, .55, .6], rot: .5, label: '冰裡的魚', text: ['一條石斑。眼睛還是亮的，好像只是停下來想一件事。', '牠是最後一批，還是更早的，已經看不出來了。'] });
  const F2 = [16.2, Y + .1, -70.9]; X.iceBlock(z, { at: F2, rot: -.2, size: [.8, .46, .5], seed: 9, frozen: b => { b.box({ c: [0, -.02, 0], size: [.3, .015, .1], mat: ['paper', { color: '#d9c79a' }], rot: [.1, .2, .1] }); b.geom(new THREE.ConeGeometry(.07, .16, 3), ['paper', { color: '#d9c79a' }], { c: [0, .06, 0], rot: [0, .4, 0], scale: [1, 1, .4] }); } }); z.look({ id: S + 'boat', at: [F2[0], F2[1] + .23, F2[2]], size: [.85, .5, .55], rot: -.2, label: '冰裡的紙船', text: ['摺紙船的那張紙，是一張分鏡。隔著冰，只認得出「海」跟「走過去」。'] });
  // 吊軌與冰鉤
  X.iceRail(z, { from: [15, -69.6], to: [28.6, -69.6], y: -.85, hooks: 4, hang: 1, hanger: .36 });
}

/* —— 最裡面那一格 —— */
function bay(z) {
  const P = planks('#5c7076'), q = -64.15; for (const x of [20.42, 23.58]) { z.box({ c: [x, Y + 1.05, q - .62], size: [.06, 2.1, 1.24], mat: P, solid: true }); z.box({ at: [x, Y, q - 1.27], size: [.1, 2.3, .08], mat: IRON }); } z.box({ c: [22, Y + 2.3, q - 1.27], size: [3.26, .1, .08], mat: IRON });
  G.puzzles.valves(z, { id: 'valves', at: [22, Y, -64.65], rot: PI });
  const no = (x, n, s) => { z.box({ c: [x, Y + 2.3, q - 1.315], size: [.5, .22, .02], mat: wood('#3c3226') }); z.plane({ c: [x, Y + 2.3, q - 1.327], rot: PI, size: [.46, .18], mat: labelMat(n, { w: 320, h: 124, bg: '#dcd6be', fg: '#22302f', size: s || 74 }) }); }; no(22, '八　沈・葉', 52); no(17.8, '九'); no(26.2, '七');
  for (const x of [15.4, 28.4]) z.box({ c: [x, Y + 1.05, q - .62], size: [.06, 2.1, 1.24], mat: P, solid: true }); for (const [a, b] of [[15.4, 20.42], [23.58, 28.4]]) z.box({ c: [(a + b) / 2, Y + 2.3, q - 1.27], size: [b - a, .1, .08], mat: IRON });
  // 寄放單、分格旁的刻字
  z.reading({ id: S + 'tag', at: [23.53, Y + 1.5, q - .7], rot: -H, title: '寄放單', label: '釘在隔板上的寄放單', style: 'slip', build: poster('hb:tag', .16, .2, (x, w, h) => { print(x, '寄放單', w / 2, 24, 22, { w: 800 }); lines(x, ['第八格', '八厘米攝影機一台', '底片一捲（已拍）', '沈　葉'], 14, 58, 15, 28, { hand: true }); }, { c: '#d8d2b8' }), pages: ['<h3>寄放單　第八格</h3><p>八厘米攝影機　一台<br>底片　一捲（拍完，未沖）</p><p>寄放人　沈月白、葉晴<br>期限　<span class="hand">錢存夠了就來拿</span></p>', '<p>背面</p><p class="hand">沖一捲要四十五元。<br>還差二十九元。</p>'] });
  z.plane({ c: [20.46, Y + 1.12, q - .75], rot: H, size: [.5, .3], mat: paint('hb:scratch', 500, 300, (x, w, h) => { x.strokeStyle = 'rgba(214,232,238,.8)'; x.lineWidth = 3; for (let i = 0; i < 23; i++) { const X0 = 30 + (i % 12) * 36 + (i % 5) * 2, Y0 = i < 12 ? 30 : 130; x.beginPath(); if (i % 5 === 4) { x.moveTo(X0 - 130, Y0 + 56); x.lineTo(X0 + 6, Y0 + 8); } else { x.moveTo(X0, Y0); x.lineTo(X0 + 3, Y0 + 62); } x.stroke(); } hand(x, '還差', 330, 236, 46, { c: 'rgba(214,232,238,.8)' }); }, { blend: true }) });
  z.look({ id: S + 'tally', at: [20.48, Y + 1.12, q - .75], size: [.06, .34, .54], label: '隔板上的刻痕', text: ['一劃一天。刻到第二十三劃，後面寫著「還差」。', '刻痕很低。那時候她們大概是蹲著刻的。'] });
  z.trace({ id: S + 'promise', kind: 'torch', at: [20.462, Y + .62, q - .72], rot: [0, H, 0], size: [.4, .2], label: '霜底下的字', desc: '「以後，換我們自己演。」兩種字跡，一人寫一半。', draw: (x, w, h) => { hand(x, '以後，換我', w * .3, h * .36, h * .24, { c: '#fff' }); hand(x, '們自己演。', w * .66, h * .7, h * .22, { c: '#fff' }); } });
  // 小鐵盒：存錢罐
  z.box({ c: [21.2, Y + 1.745, q - .12], size: [1.4, .025, .22], mat: P }); for (const x of [20.6, 21.8]) z.box({ c: [x, Y + 1.68, q - .06], size: [.03, .12, .1], mat: IRON });
  z.item({ id: S + 'tin', name: '餅乾鐵盒', desc: '蓋子上貼著膠布：「攝影機基金」。裡面是空的，只剩一張算式。', at: [21.1, Y + 1.8, q - .13], rot: .2, take: false, build: B => { B.box({ c: [0, 0, 0], size: [.18, .08, .12], mat: ['plain', { color: '#8a3b30', rough: .4 }], bevel: .008 }); B.box({ c: [0, .034, 0], size: [.186, .018, .126], mat: ['plain', { color: '#a4503f', rough: .4 }], bevel: .004 }); B.plane({ c: [0, .0435, 0], size: [.13, .035], rot: FLAT, mat: paint('hb:tin', 260, 70, (x, w, h) => { x.fillStyle = '#dccfa8'; x.fillRect(0, 0, w, h); hand(x, '攝影機基金', w / 2, h / 2, 38); }) }); }, inspect: { parts: [{ id: 'lid', at: [0, .034, 0], size: [.19, .03, .13], verb: '打開', label: '蓋子', use: v => v.text('一張算式：「月　四百六十，晴　四百六十。一樣多。機器九百二十。」底下畫了一條海岸線。') }] } });
}

/* —— 魚市的貨、外套、溫度計、雪橇 —— */
function goods(z) {
  const q = -64.15; for (const [x, n, s] of [[24.4, 5, 2], [25.3, 4, 5], [27.6, 5, 8]]) X.fishBox(z, { at: [x, Y, q - .55], n, seed: s }); for (const [x, n, s] of [[16.1, 4, 11], [17, 5, 12], [19.6, 3, 15]]) X.fishBox(z, { at: [x, Y, q - .55], n, seed: s }); X.shelf(z, { at: [29.5, Y, -71.6], rot: -H, w: 2.4, h: 1.9, fill: 'none', mat: 'metal' }); for (let i = 0; i < 3; i++) X.fishBox(z, { at: [29.48, Y + .12 + i * .62, -72.2 + i * .5], rot: H, n: 1, seed: 20 + i });
  z.look({ id: S + 'fishbox', at: [24.85, Y + .8, q - .55], size: [1.7, .9, .5], label: '魚箱', text: ['箱子上的粉筆字：「十六日，免動」。今天的貨，明早出。', '最底下那箱墊著一張去年的電影海報。'] });
  // 外套
  const c = [29.8, Y + 1.72, -74.7]; I.hookRail(z, { at: c, rot: -H, hooks: 3, coats: 2 }); z.look({ id: S + 'coats', at: [29.68, Y + 1.15, -74.7], size: [.24, 1, .5], label: '掛著的棉外套', verb: '摸摸口袋', text: () => has(S + 'gloves') ? '兩件棉外套。袖口都改短過。' : '口袋裡有一雙小手套，左手右手用一條毛線連著。', onLook: () => G.state.obj(S + 'gloves', 1) });
  // 溫度計
  z.use({ id: S + 'thermo', at: [29.82, Y + 1.6, -77.6], rot: -H, label: '溫度計', verb: '查看', body: 'none', build: n => { n.box({ c: [0, 0, .008], size: [.09, .34, .016], mat: wood('#5b4028'), bevel: .003 }); n.plane({ c: [0, 0, .0165], size: [.08, .32], mat: paint('hb:thermo', 120, 480, (x, w, h) => { x.fillStyle = '#e4dcc2'; x.fillRect(0, 0, w, h); for (let i = 0; i <= 30; i++) rule(x, 66, 40 + i * 13, i % 5 ? 84 : 100, 40 + i * 13, '#2a241a', i % 5 ? 2 : 4); rule(x, 50, 36, 50, 440, '#c9c2aa', 10); rule(x, 50, 330, 50, 440, '#a02f26', 6); }) }); n.sphere({ c: [-.007, -.135, .02], r: .008, seg: 8, mat: ['plain', { color: '#a02f26' }] }); }, use: () => say(G.puzzles.isSolved?.('valves') ? '零下九度。剛才那陣蒸汽，讓它稍微動了一下。' : '零下十二度。') });
  // 警鈴
  z.use({ id: S + 'bell', at: [14.17, Y + 1.5, -69.35], rot: H, label: '求救鈴', verb: '按', body: 'none', build: n => { n.box({ c: [0, 0, .015], size: [.14, .2, .03], mat: ['plain', { color: '#b9c4c2' }], bevel: .005 }); n.cyl({ c: [0, -.03, .035], r: .026, h: .02, axis: 'z', seg: 18, mat: ['plain', { color: '#a3302a', rough: .35 }] }); n.plane({ c: [0, .055, .0305], size: [.12, .05], mat: labelMat('有人在內', { w: 200, h: 84, size: 40 }) }); }, use: () => { sfx('bell', [14.2, Y + 1.5, -69.35], .7); setTimeout(() => say(has(S + 'rang') ? '鈴聲往樓上去。沒有人下來。' : '鈴還會響。以前，樓上會有人立刻跑下來。'), 600); G.state.obj(S + 'rang', 1); } });
  // 雪橇：推開看得到後面的字
  z.slide({ id: S + 'sled', at: [18.9, Y, -79.25], by: [2.1, 0, 0], label: '運冰橇', verb: '推開', back: '拉回來', boxes: [[[0, .3, 0], [.55, .3, .35]]], build: n => { for (const s of [-1, 1]) { n.box({ c: [0, .06, s * .24], size: [1, .06, .05], mat: IRON }); for (const x of [-.35, .35]) n.box({ at: [x, .08, s * .24], size: [.05, .16, .05], mat: IRON }); } n.box({ c: [0, .26, 0], size: [1.05, .04, .6], mat: planks('#7a6a50'), solid: true }); n.box({ c: [.05, .44, 0], size: [.6, .32, .42], mat: ['fabric', { color: '#8b8468' }], bevel: .06, solid: true }); rod(n, [-.5, .26, -.24], [-.62, .95, -.24], .015, IRON, 6); rod(n, [-.5, .26, .24], [-.62, .95, .24], .015, IRON, 6); rod(n, [-.62, .95, -.24], [-.62, .95, .24], .015, IRON, 6); } });
  z.look({ id: S + 'behind', at: [18.9, Y + .5, -79.83], size: [.9, .4, .05], label: '牆上的字', inside: S + 'sled', text: ['紅色蠟筆：「膠卷不能曬太陽。人可以。」', '旁邊畫了一顆太陽跟一顆月亮，太陽在笑。'] }); z.plane({ c: [18.9, Y + .5, -79.84], size: [.9, .4], mat: paint('hb:crayon', 720, 320, (x, w, h) => { hand(x, '膠卷不能曬太陽。', w * .45, h * .3, 60, { c: 'rgba(158,52,40,.85)' }); hand(x, '人可以。', w * .34, h * .62, 60, { c: 'rgba(158,52,40,.85)' }); x.strokeStyle = 'rgba(158,52,40,.85)'; x.lineWidth = 6; x.beginPath(); x.arc(w * .72, h * .66, 40, 0, 7); x.stroke(); for (let i = 0; i < 9; i++) { const a = i * .7; x.beginPath(); x.moveTo(w * .72 + Math.cos(a) * 52, h * .66 + Math.sin(a) * 52); x.lineTo(w * .72 + Math.cos(a) * 70, h * .66 + Math.sin(a) * 70); x.stroke(); } x.beginPath(); x.arc(w * .72, h * .66, 20, .3, 2.8); x.stroke(); x.beginPath(); x.arc(w * .9, h * .6, 34, .9, 5.2); x.stroke(); x.beginPath(); x.arc(w * .92, h * .6, 28, 1.2, 4.9); x.stroke(); }, { cut: true }) });
  z.physical({ id: S + 'block', at: [20.2, Y + .18, -69.0], rot: .6, label: '一小塊冰', density: 300, friction: .08, impact: 'glass', build: n => { n.box({ c: [0, 0, 0], size: [.34, .3, .26], mat: ['ice', { color: '#a9cbd4', opacity: .8 }], bevel: .02 }); n.solid({ c: [0, 0, 0], size: [.34, .3, .26] }); } });
}

/* —— 呼出的白氣：冷的地方才有 —— */
function breath(z) {
  const P = new Puffs(z, { max: 40, color: '#c4d6dc', drag: 1.6, grow: 3.2, grav: -.03 }), d = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3(); let t = 1;
  G.updaters.add(dt => { if (!G.state.playing || !G.world.isVisible(z.id)) return; P.update(dt); const k = cold(G.world.current?.id); if (!k || G.closeup?.active) return; t -= dt; if (t < 0) { t = 3.3 - Math.min(1.6, G.player.vel?.length?.() * .5 || 0); G.camera.getWorldDirection(d); for (let i = 0; i < 7; i++) { p.copy(G.camera.position).addScaledVector(d, .34 + i * .018).setY(G.camera.position.y - .13 + d.y * .3); v.copy(d).multiplyScalar(.42 + Math.random() * .25); v.x += (Math.random() - .5) * .12; v.y += Math.random() * .05; v.z += (Math.random() - .5) * .12; P.emit(p, v, 1.3 + Math.random() * .8, .05 + Math.random() * .05, .11 * k); } } });
}
