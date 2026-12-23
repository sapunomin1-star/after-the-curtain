// 運冰隧道：從冰庫的西門到戲院地下室。磚拱、鐵軌、冰車、送冰少年記的帳。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { I } from '../../props/interior.js';
import { THREE, G, rng, PI, H, FLAT, rod, iron, pl, surf, paint, paperBase, print, hand, rule, say, has, sfx, wood, planks, rust, sheet, poster, lines, labelMat, halo } from './parts.js';

const N = 'icetunnel.', Y = -4, SP = -2.3, R = 1.05, BR = ['brick', { color: '#5f4438', side: 2 }], BW = ['brick', { color: '#64483b' }], IRON = iron('#2d3335'), CONC = ['concrete', { color: '#55584f', rough: .45 }];

export function tunnel() {
  const z = new Zone(ZONES.icetunnel);
  vaults(z); track(z); lights(z); things(z);
  z.nav({ 'icetunnel.e': [12.9, Y, -67.5], 'icetunnel.m1': [7, Y, -67.42], 'icetunnel.m2': [1, Y, -67.42], 'icetunnel.x': [-4.6, Y, -67.6], 'icetunnel.b1': [-4.75, Y, -62], 'icetunnel.s': [-5, Y, -57.2] }, [['icestore.w', 'icetunnel.e', 'icestore.door'], ['icetunnel.e', 'icetunnel.m1'], ['icetunnel.m1', 'icetunnel.m2'], ['icetunnel.m2', 'icetunnel.x'], ['icetunnel.x', 'icetunnel.b1'], ['icetunnel.b1', 'icetunnel.s'], ['icetunnel.s', 'base.iceX', 'base.ice']]);
  G.audio.loop?.({ id: N + 'drip', name: 'drip', at: [2, -2, -68], zone: z.id, vol: .8, range: 14 });
  z.finish(); return z;
}

function vaults(z) {
  const h = SP - Y, t = .15, w = (a, b, o = {}) => z.wall({ from: a, to: b, y: Y, h, t, mat: BW, surface: 'concrete', ...o }), J = -3.65;
  z.floor({ rect: [-7, -69.2, 14, -66.65], y: Y, t: .2, mat: CONC, surface: 'concrete' }); z.floor({ rect: [-6.2, -66.65, -3.8, -56], y: Y, t: .2, mat: CONC, surface: 'concrete' });
  w([-7, -69.125], [14, -69.125]); w([-3.8, -66.875], [14, -66.875]); w([-6.125, -66.8], [-6.125, -56]); w([-3.875, -66.8], [-3.875, -56]);
  // 拱頂
  z.geom(surf((u, v) => [J + (14 - J) * u, SP + Math.sin(PI * v) * R, -68 + Math.cos(PI * v) * R], 24, 16, { uw: 14 - J, vh: PI * R }), BR, { uv: 1 }); z.geom(surf((u, v) => [-5 + Math.cos(PI * v) * R, SP + Math.sin(PI * v) * R, -66.65 + 10.65 * u], 16, 16, { uw: 10.65, vh: PI * R }), BR, { uv: 1 });
  z.solid({ c: [5.2, SP + R + .1, -68], size: [17.8, .2, 2.4], surface: 'concrete' }); z.solid({ c: [-5, SP + R + .1, -61.3], size: [2.4, .2, 10.8], surface: 'concrete' }); for (const s of [-1, 1]) { z.solid({ c: [5.2, SP + .55, -68 + s * 1.1], size: [17.8, 1.1, .2], surface: 'concrete' }); z.solid({ c: [-5 + s * 1.1, SP + .55, -61.3], size: [.2, 1.1, 10.8], surface: 'concrete' }); }
  // 磚拱肋
  for (const x of [-1, 2, 5, 8, 11]) for (let i = 0; i < 15; i++) { const a = PI * (i + .5) / 15; z.box({ c: [x, SP + Math.sin(a) * (R - .03), -68 + Math.cos(a) * (R - .03)], size: [.24, .07, .225], rot: [H - a, 0, 0], mat: ['brick', { color: '#75533f' }] }); } for (const q of [-64, -61, -58.6]) for (let i = 0; i < 15; i++) { const a = PI * (i + .5) / 15; z.box({ c: [-5 + Math.cos(a) * (R - .03), SP + Math.sin(a) * (R - .03), q], size: [.225, .07, .24], rot: [0, 0, a - H], mat: ['brick', { color: '#75533f' }] }); }
  for (const x of [-1, 2, 5, 8, 11]) for (const s of [-1, 1]) z.box({ at: [x, Y, -68 + s * 1.01], size: [.26, SP - Y, .1], mat: ['brick', { color: '#75533f' }] }); for (const q of [-64, -61, -58.6]) for (const s of [-1, 1]) z.box({ at: [-5 + s * 1.01, Y, q], size: [.1, SP - Y, .26], mat: ['brick', { color: '#75533f' }] });
  // 轉角室：平頂
  const top = SP + R; z.ceiling({ rect: [-7, -69.2, J, -66.65], y: top, t: .1, mat: ['concrete', { color: '#6a6a60' }] }); w([-6.925, -69.05], [-6.925, -66.65], { h: top - Y }); z.wall({ from: [-7, -66.725], to: [-6.05, -66.725], y: Y, h: top - Y, t, mat: BW }); z.wall({ from: [-7, -69.125], to: [J, -69.125], y: SP, h: top - SP, t, mat: BW }); 
  const lun = () => { const s = new THREE.Shape(); s.moveTo(-1.2, -.02); s.lineTo(-1.2, R + .02); s.lineTo(1.2, R + .02); s.lineTo(1.2, -.02); s.lineTo(R, -.02); s.absarc(0, 0, R, 0, PI, false); s.lineTo(-1.2, -.02); return s; };
  z.extrude({ shape: lun(), depth: .12, seg: 24, mat: BW, at: [J - .1, SP, -68], rot: H }); z.extrude({ shape: lun(), depth: .12, seg: 24, mat: BW, at: [-5, SP, -66.72], rot: 0 });
  // 兩頭的牆：冰庫門、戲院門
  const end = (c, rot, ww, hh) => { const B = z.at(c, rot), s = new THREE.Shape(); s.moveTo(-1.2, 0); s.lineTo(-1.2, 3); s.lineTo(1.2, 3); s.lineTo(1.2, 0); s.lineTo(ww / 2, 0); s.lineTo(ww / 2, hh); s.lineTo(-ww / 2, hh); s.lineTo(-ww / 2, 0); s.closePath(); B.extrude({ shape: s, depth: .13, mat: BW }); for (const k of [-1, 1]) B.solid({ c: [k * (ww / 2 + 1.2) / 2, 1.5, .065], size: [1.2 - ww / 2, 3, .13] }); B.solid({ c: [0, hh + .4, .065], size: [ww, .8, .13] }); }; end([13.86, Y, -68], H, 1.6, 2.2); end([-5, Y, -56.14], 0, 1.2, 2.1);
  // 白華、青苔、水漬
  const r = rng(13), ST = paint('hb:stain', 128, 256, (x, w, k) => { for (let i = 0; i < 30; i++) { const X0 = r() * w, L = k * (.3 + r() * .65), g = x.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(${i % 3 ? '196,196,178' : '58,78,52'},${.1 + r() * .25})`); g.addColorStop(1, 'rgba(120,120,100,0)'); x.fillStyle = g; x.fillRect(X0, 0, 3 + r() * 14, L); } }, { blend: true }); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; z.plane({ c: [-2 + i * 1.25, Y + .9, -68 + s * 1.046], rot: s > 0 ? PI : 0, size: [.9, 1.6], mat: ST }); } for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; z.plane({ c: [-5 + s * 1.046, Y + .9, -65.4 + i * 1.4], rot: s > 0 ? -H : H, size: [.9, 1.6], mat: ST }); }
  for (const [x, q, a, b, s] of [[3.2, -67.6, 1.8, .8, 3], [9.6, -67.7, 1.3, .7, 8], [-4.9, -63.4, 1, 1.6, 5], [-5.2, -57.6, 1.2, .9, 6]]) X.puddle(z, { at: [x, Y + .004, q], w: a, d: b, seed: s });
}

function track(z) {
  const RL = ['metal', { color: '#6b635a', rough: .55 }], c = -68.4; for (const s of [-1, 1]) z.box({ c: [4.7, Y + .03, c + s * .24], size: [17.6, .045, .04], mat: RL }); for (let i = 0; i < 29; i++) z.box({ c: [-3.8 + i * .61, Y + .008, c], size: [.14, .022, .74], mat: planks('#4a3b2c') });
  z.cyl({ c: [-5.3, Y + .008, -68.1], r: .72, h: .03, seg: 30, mat: ['metal', { color: '#4a4c49', rough: .6 }] }); for (const s of [-1, 1]) { z.box({ c: [-5.3, Y + .03, -68.1 + s * .24], size: [1.2, .03, .04], mat: RL }); z.box({ c: [-5.4 + s * .24, Y + .03, -62], size: [.04, .045, 10.6], mat: RL }); }
  z.slide({ id: N + 'cart', at: [9.2, Y, c], by: [-5.2, 0, 0], speed: .35, label: '運冰車', verb: '推', back: '推回去', boxes: [[[0, .4, 0], [.62, .4, .36]]], sounds: { open: 'furniture', close: 'furniture', stop: 'metalshut' }, build: n => { for (const x of [-.4, .4]) for (const s of [-1, 1]) n.cyl({ c: [x, .17, s * .24], r: .12, h: .05, axis: 'z', seg: 20, mat: IRON }); n.box({ c: [0, .31, 0], size: [1.24, .06, .66], mat: planks('#6b5a42'), solid: true }); for (const s of [-1, 1]) { n.box({ c: [0, .46, s * .31], size: [1.24, .22, .035], mat: planks('#5f4f3a') }); n.box({ c: [s * .6, .46, 0], size: [.035, .22, .62], mat: planks('#5f4f3a') }); } n.solid({ c: [0, .46, 0], size: [1.24, .24, .66] }); rod(n, [.62, .4, -.24], [.8, .98, -.24], .016, IRON, 6); rod(n, [.62, .4, .24], [.8, .98, .24], .016, IRON, 6); rod(n, [.8, .98, -.24], [.8, .98, .24], .016, IRON, 6); n.box({ c: [-.1, .44, 0], size: [.7, .16, .46], mat: ['fabric', { color: '#7b7257' }], bevel: .05 }); n.plane({ c: [0, .47, .33], size: [.7, .13], mat: labelMat('銀星專用', { w: 420, h: 78, bg: '#5f4f3a', fg: '#d8cba6', size: 58 }) }); } });
  z.reading({ id: N + 'bill', at: [9.2, Y + .006, c + .02], rot: .4, enabled: () => (G.interact.openables.get(N + 'cart')?.amount || 0) > .55, title: '掉在軌道間的送貨單', label: '軌道間的紙', style: 'slip', build: sheet('tbill', .12, .16, (x, w, h) => { print(x, '送　貨　單', w / 2, 30, 24, { w: 800 }); lines(x, ['銀星大戲院', '冰　二塊', '收訖'], 24, 80, 24, 44, { hand: true }); }), pages: ['<h3>送貨單</h3><p>銀星大戲院　冰二塊　收訖</p><p class="hand">賣部的阿姨說，冰錢先欠著，讓我進去看一場。<br>我看了三場。</p>'] });
}

function lights(z) {
  for (const [p, i] of [[[10.6, SP + R - .02, -68], 6], [[4, SP + R - .02, -68], 6], [[-5, SP + R - .02, -67.8], 6.5], [[-5, SP + R - .02, -60], 6]]) X.cageLamp(z, { at: p, drop: .16, color: '#ffc07a', circuit: 'ice.tunnel', intensity: i, distance: 7, flicker: .18 });
  const cur = has(N + 'sw') === true; G.lights.circuit('ice.tunnel', cur); const flip = at => () => { const v = has(N + 'sw') !== true; G.state.obj(N + 'sw', v); G.lights.circuit('ice.tunnel', v); sfx('breaker', at); }; for (const [id, at, rot] of [['swA', [13.84, Y + 1.35, -67.0], -H], ['swB', [-3.97, Y + 1.35, -57.1], -H]]) z.use({ id: N + id, at, rot, label: '隧道的電燈', verb: () => has(N + 'sw') === true ? '關掉' : '打開', body: 'none', range: 2.2, build: n => { n.box({ c: [0, 0, .02], size: [.1, .16, .045], mat: IRON, bevel: .01 }); n.box({ c: [0, .01, .055], size: [.022, .06, .03], mat: ['plain', { color: '#cfc6aa' }], bevel: .004 }); }, use: flip(at) });
  // 電線管
  z.cyl({ c: [5, SP - .06, -66.985], r: .014, h: 17.4, axis: 'x', seg: 6, mat: IRON }); z.cyl({ c: [-3.985, SP - .06, -61.4], r: .014, h: 10.4, axis: 'z', seg: 6, mat: IRON }); z.cyl({ at: [-3.985, Y + 1.43, -57.1], r: .012, h: .23, seg: 6, mat: IRON });
}

function things(z) {
  // 轉角的小神龕：送冰的人拜的
  { const B = z.at([-6.85, Y + 1.05, -68], H), RD = ['wood', { color: '#7a2a20' }]; B.box({ c: [0, 0, .16], size: [.62, .05, .34], mat: RD }); B.box({ c: [0, .3, .02], size: [.6, .56, .03], mat: RD }); for (const s of [-1, 1]) { B.box({ c: [s * .29, .3, .13], size: [.03, .56, .24], mat: RD }); rod(B, [s * .22, -.03, .04], [s * .22, -.3, .01], .014, IRON, 6); } B.box({ c: [0, .6, .14], size: [.72, .04, .36], rot: [.12, 0, 0], mat: RD }); B.plane({ c: [0, .33, .037], size: [.3, .38], mat: paint('hb:tudi', 240, 304, (x, w, h) => { x.fillStyle = '#8f2c20'; x.fillRect(0, 0, w, h); print(x, '福德正神', w / 2, h / 2, 60, { c: '#d9b45c', v: true, w: 900 }); }) }); B.cyl({ at: [0, .025, .2], r: .05, r2: .06, h: .06, seg: 18, mat: 'brass' }); for (let i = 0; i < 5; i++) B.cyl({ at: [-.03 + i * .015, .08, .2 + (i % 2) * .02], r: .0018, h: .05 + (i % 3) * .03, seg: 4, mat: ['plain', { color: '#8a4a34' }] }); }
  I.candle(z, { id: N + 'candle', at: [-6.6, Y + 1.077, -68.2], on: false, holder: 'saucer', intensity: 4, distance: 5 }); z.look({ id: N + 'shrine', at: [-6.72, Y + 1.38, -68], size: [.3, .6, .6], label: '土地公', text: ['紅紙褪成橘色。香爐裡的香腳是舊的，灰上面有新的水痕。', '供桌上放著一張撕過的票根。有人拿電影拜土地公。'] });
  // 一塊冰換一場電影
  z.plane({ c: [5.3, Y + 1.32, -69.04], size: [2.4, 1], mat: paint('hb:films', 1200, 500, (x, w, h) => { const c = 'rgba(224,218,198,.75)'; hand(x, '一塊冰　＝　一場', 270, 50, 52, { c }); ['夜車', '紅色啞鈴', '海夜叉', '燕歸來', '第八號暗礁', '玉手鐲', '夜車', '夜車'].forEach((s, i) => { const X0 = 120 + (i % 4) * 290, Y0 = 150 + (i > 3 ? 170 : 0); hand(x, s, X0, Y0, 42, { c }); x.strokeStyle = c; x.lineWidth = 5; for (let k = 0; k < 1 + (i * 7 % 5); k++) { x.beginPath(); x.moveTo(X0 - 50 + k * 22, Y0 + 40); x.lineTo(X0 - 48 + k * 22, Y0 + 84); x.stroke(); } }); }, { blend: true }) });
  z.look({ id: N + 'films', at: [5.3, Y + 1.32, -69.0], size: [2.4, 1, .06], label: '牆上的粉筆帳', text: ['「一塊冰＝一場」。底下記著片名，跟看過的次數。', '《夜車》寫了三次。最後一次後面加了：「換結局了？」'] });
  // 里程牌、方向
  for (const [c, rot, s] of [[[13.0, Y + 1.75, -66.96], PI, '往銀星　三十步'], [[-3.96, Y + 1.7, -65.5], -H, '往銀星　十五步'], [[-6.04, Y + 1.7, -58.2], H, '戲院地下室　請敲門']]) z.plane({ c, rot, size: [.7, .18], mat: labelMat(s, { w: 560, h: 144, bg: '#d5cfb6', fg: '#25312f', size: 60, border: '#25312f' }) });
  // 漏水的管子與閥、桶
  z.tube({ points: [[14, Y + 2.0, -67.02], [8.4, Y + 2.0, -67.02], [8.3, Y + 1.95, -67.02], [8.28, Y + 1.2, -67.02], [8.28, Y, -67.02]], r: .035, seg: 8, steps: 40, tension: .05, mat: rust('#6d5344') }); X.valve(z, { id: N + 'valve', at: [8.28, Y + 1.25, -67.1], rot: PI, r: .075, turns: 1.2, open: 1, label: '漏水的閥', onTurn: o => { const l = G.audio.loops?.get?.(N + 'drip'); l?.set?.(o ? .8 : .08); say(o ? '水又開始滴了。' : '滴水聲停了。隧道一下子變得很長。'); } });
  z.physical({ id: N + 'pail', at: [7.7, Y + .15, -67.25], label: '水桶', density: 110, impact: 'metal', build: n => { n.cyl({ c: [0, 0, 0], r: .11, r2: .14, h: .28, seg: 20, open: true, mat: ['metal', { color: '#6f7674', side: 2 }] }); n.cyl({ c: [0, .08, 0], r: .13, h: .004, seg: 20, mat: ['plain', { color: '#1d2a2e', rough: .08 }] }); n.solid({ c: [0, 0, 0], size: [.24, .28, .24] }); } });
  // 塞在牆縫的報紙、木箱、瓶
  z.reading({ id: N + 'news', at: [-3.98, Y + 1.1, -61.9], rot: -H, title: '塞牆縫的報紙', label: '塞在磚縫裡的報紙', style: 'news', build: n => { for (let i = 0; i < 4; i++) n.box({ c: [(i - 1.5) * .05, (i % 2) * .02, .015], size: [.05, .09, .05], rot: [.3 * i, .4, .5 * i], mat: ['paper', { color: '#b3a888' }], bevel: .012 }); n.box({ c: [0, 0, -.01], size: [.24, .14, .03], mat: ['black'] }); }, pages: ['<h3>霧港晚報　四十七年八月二十日</h3><p>「製冰廠女工兩名昨夜未歸，天明於防波堤尋獲。二人稱在等日出，並無他意。」</p>', '<h3>同版　廣告</h3><p>八厘米攝影機　九百二十元<br>可分期　銀星街照相材料行</p><p class="hand">廣告被人用鉛筆圈了起來。</p>'] });
  X.crates(z, { at: [-6.45, Y, -66.95 - 1.75], n: 2, seed: 9 }); z.physical({ id: N + 'crate', at: [-5.65, Y + .23, -58.6], rot: .2, label: '空冰箱', density: 120, build: n => X.crateBody(n, [.5, .44, .5], 'ice', { solid: true }) });
  z.item({ id: N + 'cap', name: '小學生的帽子', desc: '帽帶內側縫著名字：阿海。帽子裡塞著四張票根，都是同一部片。', at: [-5.68, Y + .012, -59.4], rot: .8, take: false, build: B => { B.lathe({ points: [[.001, .075], [.06, .07], [.09, .045], [.095, .01], [.1, 0]], mat: ['fabric', { color: '#7b7a55' }], seg: 24 }); B.box({ c: [0, .004, .1], size: [.13, .006, .07], rot: [.12, 0, 0], mat: ['fabric', { color: '#6a6948' }], bevel: .003 }); }, inspect: {} });
  z.trace({ id: N + 'prints', kind: 'torch', at: [-1.6, Y + .005, -67.5], rot: [-H, 0, H], size: [.12, .27], label: '泥上的鞋印', desc: '膠鞋，來回很多趟，都是同一雙。最近的一次，也積了灰。' });
}
