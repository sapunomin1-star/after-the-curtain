// police.shell：一九三○年代的紅磚派出所。兩樓高、灰白飾帶、門口兩盞藍燈；街門、後門與檔案室的窗也在這裡。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, PI, H, S, E, W, wood, plain, paint, holes, onWall, P, atlas, notice, sfx, say, hand, bars, frame, print, stamp, FONT, obj } from './parts.js';
import { WINDOWS, DOORS, UPPER, L } from './windows.js';
import { backs } from '../blue-moon/kit.js';

const TOP = 7.5, PAR = 8.15, STONE = ['plaster', { color: '#97917e', tile: 2.2 }], BASE = ['plaster', { color: '#6b675b', tile: 1.8 }], BRICK = ['brick', { color: '#5f3a30' }], WF = wood('#2c443a');
export function shell() {
  const z = new Zone(ZONES['police.shell']), low = [...WINDOWS, ...DOORS], all = [...low, ...UPPER];
  /* —— 牆 —— */
  const wall = (side, from, to, a0) => { const inn = { n: 's', s: 'n', e: 'w', w: 'e' }[side], f = { [side]: BRICK, [inn]: ['plain', { color: '#15140f', rough: .9 }] };
    z.wall({ from, to, y: 0, h: 3.7, t: .15, mat: 'concrete', faces: f, openings: holes(low, side, a0) }); z.wall({ from, to, y: 3.7, h: PAR - 3.7, t: .15, mat: 'concrete', faces: f, openings: holes(UPPER.map(o => ({ ...o, base: 3.7 })), side, a0) }); };
  wall('n', [13.85, 6.925], [30.15, 6.925], 13.85); wall('s', [13.85, 21.075], [30.15, 21.075], 13.85); wall('w', [13.925, 7], [13.925, 21], 7); wall('e', [30.075, 7], [30.075, 21], 7);
  /* —— 灰白飾帶：遇到開口就斷開 —— */
  const band = (side, y, h, d, mat = STONE) => { const [a, b] = side === 'n' || side === 's' ? [13.85 - d, 30.15 + d] : [6.85, 21.15]; let c = a; const seg = (p, q) => { if (q - p < .03) return; const [at, r] = onWall(L, side, (p + q) / 2, y + h / 2, .15 + d / 2); z.box({ c: at, size: [q - p, h, d], rot: r, mat }); };
    for (const o of all.filter(o => o.side === side && o.y < y + h && o.y + o.h > y).sort((p, q) => p.at - q.at)) { seg(c, o.at - o.w / 2 - .12); c = o.at + o.w / 2 + .12; } seg(c, b); };
  for (const side of ['n', 'w', 'e']) { band(side, 0, .62, .05, BASE); for (const y of [1.5, 2.25]) band(side, y, .11, .02); band(side, 3.12, .72, .05); band(side, 3.84, .1, .13); for (const y of [5.0, 5.65, 6.3]) band(side, y, .1, .02); band(side, 6.72, .16, .05); band(side, TOP - .18, .2, .17); }
  for (const [c, s] of [[[22, PAR + .035, 6.92], [16.6, .09, .34]], [[22, PAR + .035, 21.08], [16.6, .09, .34]], [[13.92, PAR + .035, 14], [.34, .09, 14.2]], [[30.08, PAR + .035, 14], [.34, .09, 14.2]]]) z.box({ c, size: s, mat: STONE });
  /* 轉角石 */
  for (const x of [13.98, 30.02]) for (let i = 0; i < 9; i++) z.box({ c: [x, .92 + i * .42 + (i > 5 ? .62 : 0), 6.835], size: [i % 2 ? .3 : .42, .26, .05], mat: STONE });
  /* 山牆：警徽與年份 */
  { const B = z.at([22, 0, 6.85], S); B.box({ at: [0, 6.88, -.02], size: [4.3, 1.9, .16], mat: BRICK, faces: { nz: 'concrete' } }); B.box({ c: [0, 8.84, 0], size: [4.6, .14, .3], mat: STONE }); for (const s of [-1, 1]) { B.box({ at: [s * 2.12, 6.72, .02], size: [.32, 2.2, .18], mat: STONE }); B.sphere({ c: [s * 2.12, 9.1, .02], r: .17, seg: 16, mat: STONE }); }
    B.cyl({ c: [0, 7.95, .07], r: .5, h: .06, axis: 'z', seg: 40, mat: STONE }); B.torus({ c: [0, 7.95, .1], r: .43, t: .03, mat: 'brass' }); for (let i = 0; i < 8; i++) B.box({ c: [Math.sin(i * PI / 4) * .23, 7.95 + Math.cos(i * PI / 4) * .23, .11], size: [.09, .3, .03], rot: [0, 0, -i * PI / 4], mat: 'brass' }); B.cyl({ c: [0, 7.95, .13], r: .17, h: .05, axis: 'z', seg: 28, mat: ['plain', { color: '#23456a', rough: .3 }] }); X.letters(z, { at: [22, 7.2, 6.74], rot: S, text: '一九三四', size: .22, gap: .5, mat: STONE }); }
  /* —— 窗 —— */
  for (const o of [...WINDOWS, ...UPPER]) { const [c, r] = onWall(L, o.side, o.at, o.y + o.h / 2, .03), [p] = onWall(L, o.side, o.at, 0, .15), b = z.at(p, r), wf = o.sash ? wood('#4a5a4c') : WF;
    if (!o.sash) z.window({ c, w: o.w, h: o.h, rot: r, panes: o.panes, frame: wf, depth: .11, sill: false });
    if (o.id !== 'e2') b.box({ c: [0, o.y - .05, .05], size: [o.w + .26, .1, .18], mat: STONE }); b.box({ c: [0, o.y + o.h + .1, .025], size: [o.w + .24, .2, .07], mat: STONE }); b.box({ c: [0, o.y + o.h + .12, .045], size: [.17, .26, .08], mat: STONE }); for (const s of [-1, 1]) b.box({ c: [s * (o.w / 2 + .055), o.y + o.h / 2, .014], size: [.11, o.h, .04], mat: STONE });
    if (o.bars) { const q = b.at([0, o.y, .02]); bars(q, o.w - .06, o.h, { gap: .12, y0: 0, mid: false, solid: false }); } }
  /* 二樓的燈影與看不見屋內時的窗後布幕 */
  const lit = (x, w, h) => { const g = x.createRadialGradient(w * .5, h * .2, 4, w * .5, h * .3, w); g.addColorStop(0, '#e6c27c'); g.addColorStop(.6, '#7e6238'); g.addColorStop(1, '#20180f'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#14110d'; x.fillRect(w * .08, h * .74, w * .4, h * .26); x.fillRect(w * .6, h * .6, w * .26, h * .4); }, dim = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#12191b'); g.addColorStop(1, '#080b0c'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let y = 0; y < h * .6; y += 11) { x.fillStyle = 'rgba(120,130,118,.16)'; x.fillRect(0, y, w, 6); } };
  for (const o of UPPER) { const [p, r] = onWall(L, o.side, o.at, o.y + o.h / 2, -.06); z.plane({ c: p, size: [o.w + .06, o.h + .06], rot: r, mat: paint('po:up' + (o.lit ? 1 : 0), 256, 256, o.lit ? lit : dim, { glow: o.lit ? .7 : .1 }) }); }
  backs(z, L, [...WINDOWS, { id: 'd', side: 'n', at: 22, w: 1.8, h: 2.4, y: 0 }], 'police', lit, .7);
  /* —— 大門：門套、雨庇、兩盞藍燈 —— */
  const N = z.at([22, 0, 6.85], S); for (const s of [-1, 1]) { N.box({ at: [s * 1.17, 0, .07], size: [.44, 2.72, .18], mat: STONE, solid: true }); N.box({ at: [s * 1.17, 2.72, .08], size: [.54, .14, .22], mat: STONE }); N.box({ at: [s * 1.17, 0, .08], size: [.52, .3, .22], mat: STONE }); }
  N.box({ c: [0, 2.6, .07], size: [1.92, .24, .18], mat: STONE }); N.box({ c: [0, 2.94, .62], size: [3.5, .16, 1.3], mat: STONE }); N.box({ c: [0, 3.04, .66], size: [3.6, .06, 1.4], mat: BASE }); N.box({ c: [0, 2.94, 1.29], size: [3.3, .06, .03], mat: 'brass' });
  for (const s of [-1, 1]) N.tube({ points: [[s * 1.45, 3.06, 1.12], [s * 1.45, 3.75, .04]], r: .014, seg: 6, steps: 2, mat: ['metal', { color: '#33383a' }] }); z.roof(20.2, 5.5, 23.8, 6.85, 2.9); z.solid({ c: [22, 2.95, 6.2], size: [3.5, .16, 1.3], surface: 'concrete' });
  z.box({ c: [22, 3.12, 5.66], size: [2.9, .05, .06], mat: 'brass' }); for (const s of [-1, 0, 1]) z.box({ c: [22 + s * 1.3, 3.1, 5.72], size: [.03, .1, .12], mat: 'brass' });
  X.letters(z, { at: [22, 3.4, 5.66], rot: S, text: '霧港分局', size: .46, gap: .42, depth: .06, mat: ['brass', { color: '#d2b069' }] });
  for (const s of [-1, 1]) { const q = N.at([s * 1.78, 2.28, 0]), gm = z.glowMat('#2a63d8', 1.35); q.box({ c: [0, .12, .02], size: [.12, .3, .04], mat: ['metal', { color: '#2b3032' }], bevel: .006 }); q.tube({ points: [[0, .16, .03], [0, .34, .16], [0, .36, .32], [0, .27, .36]], r: .014, seg: 7, steps: 12, mat: ['metal', { color: '#2b3032' }] }); q.sphere({ c: [0, .07, .36], r: .155, seg: 22, mat: gm }); q.cyl({ at: [0, .2, .36], r: .1, r2: .05, h: .07, seg: 18, mat: ['metal', { color: '#2b3032' }] }); q.cyl({ at: [0, -.12, .36], r: .05, r2: .085, h: .05, seg: 18, mat: ['metal', { color: '#2b3032' }] });
    X.letters(z, { at: q.world([0, .07, .52]).toArray(), rot: S, text: '警', size: .15, depth: .008, mat: ['plain', { color: '#0d1c30' }] }); z.light({ at: q.world([0, .0, .75]).toArray(), color: '#69a6ff', intensity: 9, distance: 9, mats: [gm], circuit: 'street', priority: 1.15 }); }
  z.door({ id: 'police.front', at: [22, 0, 7], rot: 0, w: 1.8, h: 2.4, double: true, style: 'glass', color: '#2c443a', label: '分局的門', trim: wood('#22352d'), depth: .32 });
  /* —— 門口兩側 —— */
  const paper = atlas('pol:ext', 512, {
    miss: { w: 250, h: 300, draw: (x, w, h) => { notice('協　尋', ['', '', '', '走失老人　陳阿公', '七十八歲　灰色布衣', '兩隻腳穿不同的鞋'], { seed: 21 })(x, w, h); x.fillStyle = '#6f6552'; x.fillRect(w * .32, h * .25, w * .36, h * .29); x.fillStyle = '#c9b796'; x.beginPath(); x.ellipse(w * .5, h * .37, 24, 30, 0, 0, 7); x.fill(); x.fillStyle = '#efe8d4'; x.beginPath(); x.ellipse(w * .5, h * .31, 25, 14, 0, Math.PI, 0); x.fill(); x.fillStyle = '#3f3a30'; x.fillRect(w * .4, h * .47, w * .2, h * .07); } },
    fog: { w: 240, h: 170, draw: notice('濃霧通告', ['二十一時起　全港禁航', '並禁止鳴笛', '霧港分局　十一月十六日'], { seed: 22, c: '#d8d6c2' }) },
    tip: { w: 240, h: 90, draw: (x, w, h) => { x.fillStyle = '#7d2b22'; x.fillRect(0, 0, w, h); print(x, '檢　舉　箱', w / 2, h * .5, 40, { c: '#ead9ae', w: 800 }); } }, nail: { w: 240, h: 60, draw: (x, w, h) => { x.fillStyle = '#b79a68'; x.fillRect(0, 0, w, h); hand(x, '請進來說。', w / 2, h * .5, 34, { a: 'center', c: '#2a1a10' }); } },
  });
  { const b = z.at([24.0, 1.55, 6.85], S); b.box({ c: [0, 0, .03], size: [.98, .82, .06], mat: wood('#3a2718'), bevel: .006 }); b.box({ c: [0, 0, .056], size: [.88, .72, .012], mat: ['fabric', { color: '#3f4d42' }] }); paper(b, 'miss', { c: [-.2, 0, .066], w: .4, rot: [0, 0, .02] }); paper(b, 'fog', { c: [.23, .12, .066], w: .34, rot: [0, 0, -.03] }); b.box({ c: [0, .45, .09], size: [1.06, .05, .2], rot: [.2, 0, 0], mat: STONE });
    z.reading({ id: 'police.extboard', title: '分局公告欄', label: '公告欄', style: 'paper', at: [24.0, 1.55, 6.77], rot: S, size: [.9, .74, .06], pages: ['<h3>協　尋</h3><p>陳阿公，七十八歲，灰色布衣。兩隻腳穿不同的鞋。常往碼頭方向走，說要接船。</p><p class="hand">（鉛筆：每次都在渡輪碼頭的長椅找到。先去那裡看。）</p>', '<h3>濃霧通告</h3><p>二十一時起，全港船隻禁航，並禁止鳴笛。解除時間另行通知。</p><p>霧港分局　十一月十六日</p>'], note: '分局門口的通告：十一月十六日二十一時起，全港船隻禁航、禁止鳴笛。' }); }
  { const b = z.at([19.98 + .35, 1.18, 6.85], S), m = plain('#7d2b22', .45); b.box({ c: [.0, 0, .08], size: [.3, .42, .16], mat: m, bevel: .012, solid: true }); b.box({ c: [0, .23, .09], size: [.33, .03, .2], mat: m, bevel: .008 }); b.box({ c: [0, .13, .163], size: [.19, .02, .006], mat: 'black' }); paper(b, 'tip', { c: [0, -.02, .162], w: .22 }); b.box({ c: [0, .125, .172], size: [.26, .06, .016], rot: [0, 0, .05], mat: wood('#9b7c4e') }); paper(b, 'nail', { c: [0, .125, .181], w: .22, rot: [0, 0, .05] }); for (const s of [-1, 1]) b.cyl({ c: [s * .115, .125 + s * .006, .182], r: .006, h: .006, axis: 'z', seg: 8, mat: IRONC });
    z.look({ id: 'police.tipbox', at: [20.33, 1.2, 6.72], rot: S, size: [.32, .46, .1], label: '檢舉箱', text: ['投遞口釘了一塊木條，上面用毛筆寫著「請進來說」。', '釘子鏽得很勻。釘了十幾年了。'], note: '分局門口的檢舉箱被人釘死了，上面寫著「請進來說」。' }); }
  X.bicycle(z, { at: [26.75, 0, 6.5], rot: H, color: '#1c2b26' }); z.look({ id: 'police.bike', at: [26.75, .62, 6.45], size: [1.5, .8, .3], label: '巡邏用的腳踏車', text: ['前燈的電池被拿掉了。坐墊上綁著塑膠袋。', '車鈴用膠布纏住了。怕吵到人，還是怕人聽見？'] });
  X.puddle(z, { at: [25.4, 0, 5.6], w: 1.5, d: .7, seed: 51, glow: '#4a8fe8' }); X.puddle(z, { at: [20.1, 0, 5.3], w: 1.2, d: .6, seed: 52, glow: '#4a8fe8' });
  /* —— 後門與檔案室的窗（臨短巷） —— */
  z.door({ id: 'police.back', at: [30, 0, 18], rot: H, w: .95, h: 2.1, depth: .3, style: 'metal', mat: ['metal', { color: '#3c4b46', rough: .5 }], handle: 'lever', trim: ['metal', { color: '#2a3431', rough: .5 }], label: '分局後門', lock: { msg: '後門從裡面閂著。', when: () => G.player.pos.x > 30.05 }, onOpen: () => G.state.obj('police.back#u', 1) });
  { const f = wood('#4a5a4c'), gl = G.weather?.glass || 'glass', B = z.at([30.03, 1.0, 19.4], E); for (const s of [-1, 1]) B.box({ at: [s * .425, 0, 0], size: [.05, 1.4, .13], mat: f }); B.box({ at: [0, 0, 0], size: [.9, .045, .13], mat: f }); B.box({ at: [0, 1.355, 0], size: [.9, .045, .13], mat: f });
    B.box({ c: [0, .73, .03], size: [.8, .045, .04], mat: f }); B.plane({ c: [0, 1.04, .03], size: [.8, .6], mat: gl }); B.box({ c: [0, 1.04, .03], size: [.022, .6, .03], mat: f }); B.solid({ c: [0, 1.06, .03], size: [.8, .66, .03], surface: 'glass', meta: { see: true } });
    const w = z.slide({ id: 'police.window', at: B.world([0, .385, -.022]).toArray(), rot: E, by: [0, .66, 0], speed: .8, label: '檔案室的窗', verb: '往上推', back: '拉下來', sounds: { open: 'furniture', close: 'furniture' }, build: n => { for (const s of [-1, 1]) { n.box({ c: [s * .378, 0, 0], size: [.046, .7, .036], mat: f }); n.box({ c: [0, s * .328, 0], size: [.8, .046, .036], mat: f }); } n.box({ c: [0, 0, 0], size: [.02, .64, .026], mat: f }); n.plane({ c: [0, 0, 0], size: [.74, .64], mat: gl }); n.box({ c: [0, .3, .026], size: [.1, .02, .02], mat: 'brass' }); n.solid({ c: [0, 0, 0], size: [.8, .7, .04], surface: 'glass', meta: { see: true } }); }, onOpen: () => sfx('rain', [30.1, 1.4, 19.4], .4) });
    z.look({ id: 'police.windowlatch', at: B.world([0, .73, .06]).toArray(), size: [.1, .05, .2], label: '窗閂', text: ['窗閂的缺口磨圓了，扣不住。', '縫裡塞著摺成小方塊的報修單，一共三張。'], enabled: () => w.op.amount < .5 });
    // 翻過窗台
    z.use({ id: 'police.climb', at: [30.02, 1.34, 19.4], size: [.44, .56, .78], label: '打開的窗', verb: () => G.player.pos.x > 30 ? '翻進去' : '翻出去', range: 1.9, inside: 'police.window', enabled: () => w.op.goal > .5 && !G.player.tween, use: () => { const p = G.player, V = G.player.pos.clone().constructor, out = p.pos.x > 30, s = out ? 1 : -1; if (p.crouching) p.setCrouch(false); sfx('climb', [30, 1, 19.4], .7); p.moveAlong([new V(30 + s * .62, .1, 19.4), new V(30 + s * .3, .98, 19.4), new V(30 - s * .3, .98, 19.4), new V(30 - s * .85, .03, 19.4)], 1.5); if (out && !obj('police.climbed')) { G.state.obj('police.climbed', 1); setTimeout(() => say('屋裡是紙和樟腦的味道。'), 1700); } } }); }
  /* —— 屋頂 —— */
  z.box({ c: [22, TOP - .1, 14], size: [16.1, .16, 14.1], mat: 'concrete', solid: true, surface: 'concrete' }); z.roof(13.85, 6.85, 30.15, 21.15, TOP);
  X.chimney(z, { at: [16.0, TOP - .02, 18.6], h: 1.9, pots: 2 }); X.antenna(z, { at: [27.6, TOP - .02, 16.2], h: 4.4 }); X.ventilator(z, { at: [19.6, TOP - .02, 17.0], r: .28, h: .9 }); X.waterTank(z, { at: [24.4, TOP - .02, 18.6], rot: .2 });
  X.drainpipe(z, { at: [13.85, 0, 14.6], rot: W, h: 7.4 }); X.drainpipe(z, { at: [30.15, 0, 10.6], rot: E, h: 7.4 }); X.lamp(z, { style: 'wall', at: [30.15, 2.85, 16.7], rot: E, intensity: 9, distance: 8, circuit: 'street' });
  { const b = z.at([13.85, 0, 16.6], W); b.box({ at: [0, 0, .28], size: [1.1, .5, .5], mat: BASE, solid: true }); b.box({ c: [0, .52, .28], size: [1.0, .04, .4], mat: ['sand', { color: '#43382c' }] }); I.plant(z, { at: b.world([-.2, .5, .28]).toArray(), kind: 'aspidistra', h: .7, pot: '#5a4632' }); }
  z.finish();
}
const IRONC = ['metal', { color: '#4a4f50' }];
