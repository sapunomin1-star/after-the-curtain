// cafe.shell：藍月大樓外觀，以及從街上看得到的部分（兩扇街門、事務所樓梯間）。
import { Zone } from '../../world/kit.js';
import { ZONES, STAIRS } from '../../world/layout.js';
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { G, PI, H, S, E, W, wood, plain, steel, holes, onWall, backs, roomGlow, slats, decal, FONT, sheet, print, hand, stamp, rule, plate, labelMat, wallRot, bx, bc } from './kit.js';
import { WINDOWS, DOORS, L, F2 } from './windows.js';

const TOP = 7.1, PAR = 7.95;
export function shell() {
  const z = new Zone(ZONES['cafe.shell']), all = [...WINDOWS, ...DOORS], teal = ['painted', { color: '#24464a' }], brick = ['brick', { color: '#7d4636' }], stucco = ['plasterworn', { color: '#8e8a76' }], dark = wood('#2b1a10');
  /* —— 外牆 —— */
  const face = (side, from, to, out, a0) => { const f = { [side]: out[0], [{ n: 's', s: 'n', e: 'w', w: 'e' }[side]]: 'plaster' }, g = { ...f, [side]: out[1] };
    z.wall({ from, to, y: 0, h: 3.7, t: .15, mat: 'concrete', faces: f, openings: holes(all, side, a0, o => o.y < 3.7) });
    z.wall({ from, to, y: 3.7, h: PAR - 3.7, t: .15, mat: 'concrete', faces: g, openings: holes(all.map(o => ({ ...o, base: 3.7 })), side, a0, o => o.y > 3.7) }); };
  face('n', [-12.15, 6.925], [6.15, 6.925], [stucco, brick], -12.15); face('s', [-12.15, 19.075], [6.15, 19.075], [stucco, brick], -12.15);
  face('w', [-12.075, 6.85], [-12.075, 19.15], [stucco, brick], 6.85); face('e', [6.075, 6.85], [6.075, 19.15], [stucco, brick], 6.85);
  /* 窗與窗台、石過梁 */
  for (const o of WINDOWS) { const [c, r] = onWall(L, o.side, o.at, o.y + o.h / 2, .02); z.window({ c, w: o.w, h: o.h, rot: r, panes: o.panes, frame: wood(o.zone === 'cafe' ? '#1f3638' : '#3a2718'), depth: .13 }); const b = z.at(...onWall(L, o.side, o.at, 0, .15)); b.box({ c: [0, o.y - .06, .05], size: [o.w + .24, .09, .16], mat: 'concrete' }); if (o.zone === 'agency') { b.box({ c: [0, o.y + o.h + .09, .03], size: [o.w + .26, .18, .09], mat: 'concrete' }); } }
  backs(z, L, WINDOWS.filter(o => o.zone === 'cafe').concat({ id: 'd0', side: 'n', at: 0, w: 1.6, h: 2.3, y: 0 }), 'cafe', roomGlow, .75);
  backs(z, L, WINDOWS.filter(o => o.zone === 'agency' && o.id !== 'a0'), 'agency', slats, .5);
  /* —— 店面：木作、招牌、雨棚 —— */
  const N = z.at([0, 0, 6.85], S);   // 局部 +x 朝西
  for (const x of [-9.9, -5.5, -1.25, 1.25, 5.9]) { N.box({ at: [-x, 0, .05], size: [.34, 3.05, .1], mat: teal, solid: true }); N.box({ at: [-x, 0, .07], size: [.42, .34, .14], mat: teal }); N.box({ at: [-x, 2.86, .07], size: [.44, .19, .15], mat: teal }); }
  for (const [x, w] of [[-7.0, 2.6], [-3.1, 2.3], [3.5, 2.7]]) { N.box({ at: [-x, .06, .03], size: [w + .5, .66, .05], mat: teal }); for (const s of [-1, 1]) N.box({ c: [-x + s * w * .27, .4, .062], size: [w * .44, .46, .02], mat: teal, bevel: .006 }); N.box({ at: [-x, 2.42, .03], size: [w + .5, .5, .05], mat: teal }); }
  N.box({ c: [2, 3.32, .07], size: [16.1, .6, .14], mat: teal }); N.box({ c: [2, 3.65, .11], size: [16.3, .08, .26], mat: teal }); N.box({ c: [2, 3.02, .1], size: [16.2, .05, .2], mat: teal });
  X.letters(z, { at: [3.35, 3.33, 6.7], rot: S, text: '藍月咖啡酒館', size: .4, gap: .22, mat: ['brass', { color: '#d9b66a' }] });
  X.signboard(z, { at: [-5.0, 3.33, 6.7], rot: S, w: 3.4, h: .42, text: '現場演唱　每晚至一點', bg: '#1d3236', color: '#d8c48e', frame: '#1f3638' });
  X.awning(z, { at: [0, 3.0, 6.72], rot: S, w: 2.3, d: 1.15, drop: .42, colors: ['#20476a', '#d8cfb4'] });
  X.neon(z, { at: [-3.6, 5.35, 6.2], rot: S, text: '藍月', size: .66, blade: true, color: '#58b4ff', border: '#e8f2ff', sub: '酒　咖啡', flicker: .12, intensity: 9, distance: 11, circuit: 'street' });
  X.lamp(z, { at: [-9.75, 2.75, 6.72], rot: S, style: 'wall', intensity: 7, distance: 7, circuit: 'street' });
  // 弦月招牌（門楣上）
  { const s = z.at([0, 2.62, 6.7], S), gm = z.glowMat('#8cc8ff', 1.6); for (let i = 0; i < 13; i++) { const a = -1.15 + i / 12 * 2.3, r = .2; s.sphere({ c: [Math.cos(a + PI) * r + .05, Math.sin(a) * r, .1], r: .018 + .02 * Math.cos(a), seg: 8, mat: gm }); } z.light({ at: [0, 2.4, 6.2], color: '#8cc0ff', intensity: 3, distance: 5, mats: [gm], circuit: 'street' }); }
  // 事務所門旁的招牌與玻璃金字
  X.signboard(z, { at: [-9.92, 1.72, 6.74], rot: S, w: .34, h: 1.15, vertical: true, text: '偵探事務所', sub: '二樓', bg: '#16201f', color: '#e2c987', frame: '#3b2718' });
  z.at([-2.2, F2 + 1.62, 7.035], S).plane({ c: [0, 0, 0], size: [1.36, .74], mat: decal('ag', 1.36, .74, (x, w, h) => { x.fillStyle = '#d9b866'; x.textAlign = 'center'; x.font = `800 ${h * .3}px ${FONT.serif}`; x.fillText('私家偵探', w / 2, h * .38); x.font = `700 ${h * .17}px ${FONT.serif}`; x.fillText('尋人　查證　守密', w / 2, h * .64); x.font = `700 ${h * .2}px Georgia,serif`; x.fillText('TEL. 5021', w / 2, h * .9); }) });
  // 演出看板（門邊，手寫）
  { const b = z.at([1.62, 0, 6.2], [0, S - .35, 0]); for (const s of [-1, 1]) b.box({ c: [s * .3, .55, 0], size: [.04, 1.1, .05], mat: dark, rot: [.12, 0, 0] }); b.box({ c: [0, .62, .02], size: [.56, .82, .025], mat: ['plain', { color: '#1b2422' }], rot: [.12, 0, 0] }); b.solid({ at: [0, 0, 0], size: [.64, 1.1, .3] });
    z.reading({ id: 'cafe.board', title: '門口的看板', label: '演出看板', style: 'card', at: b.world([0, .62, .05]).toArray(), size: [.56, .82, .08], rot: S - .35, pages: ['<p class="hand" style="text-align:center;line-height:2.1">今　晚<br><span class="big">江　曼　妮</span><br>第一場　九點三刻<br>第二場　十點<br>第三場　十一點<br>子夜場　看雨</p><p class="hand" style="text-align:center">今日蛋糕：鮮奶油<br><s>剩六個</s>　賣完了</p>'] });
    b.at([0, .62, .037], [.12, 0, 0]).plane({ c: [0, 0, 0], size: [.54, .8], mat: decal('bd', .54, .8, (x, w, h) => { x.fillStyle = '#d8dccb'; x.textAlign = 'center'; for (const [s, y, k] of [['今晚', .16, .07], ['江曼妮', .32, .14], ['第一場　九點三刻', .47, .06], ['第二場　十點', .57, .06], ['第三場　十一點', .67, .06], ['蛋糕　賣完了', .86, .06]]) { x.font = `600 ${h * k}px ${FONT.kai}`; x.fillText(s, w / 2, h * y); } }) }); }
  /* —— 兩扇街門 —— */
  z.door({ id: 'cafe.front', at: [0, 0, 7], rot: 0, w: 1.6, h: 2.3, double: true, style: 'glass', color: '#1f3f43', label: '藍月的門', trim: ['wood', { color: '#1f3638' }], depth: .32 });
  z.door({ id: 'agency.front', at: [-11, 0, 7], rot: 0, w: .95, h: 2.2, style: 'glass', color: '#3a2416', glass: ['frosted', { color: '#b9c4b8', opacity: .8 }], label: '樓下的門', trim: ['wood', { color: '#2b1a10' }], depth: .32 });
  /* —— 樓梯間（從街上推開門就看得到，所以放在外觀區） —— */
  { const low = ['painted', { color: '#33483e' }], up = ['plasterworn', { color: '#776e58' }], up2 = ['plaster', { color: '#776e58', tile: 3.7 }], F = 'checker';
    z.floor({ rect: [-12, 7, -10, 14.45], y: 0, mat: F }); z.floor({ rect: [-12.15, 6.85, 6.15, 7], y: 0, mat: 'concrete' });
    for (const [x, f] of [[-11.925, 'e'], [-10.075, 'w']]) { z.wall({ from: [x, 7.15], to: [x, 14.62], h: 7.05, t: .15, mat: 'plaster', faces: { [f]: f === 'e' ? up : up2 } }); const s = f === 'e' ? 1 : -1; z.box({ c: [x + s * .08, .62, 7.8], size: [.012, 1.24, 1.3], mat: low }); }
    z.wall({ from: [-12, 7.075], to: [-10, 7.075], h: 3.7, t: .15, mat: up, openings: [{ at: 1, w: .95, h: 2.2, y: 0 }] }); z.wall({ from: [-12, 7.075], to: [-10, 7.075], y: 3.7, h: 3.35, t: .15, mat: up, openings: [{ at: 1, w: .8, h: 1.25, y: F2 + .45 - 3.7 }] });
    z.ceiling({ rect: [-12, 7, -10, 14.62], y: 7, mat: ['plaster', { color: '#8f866c' }] });
    z.stairs({ ...STAIRS.agency, width: 1.7, mat: ['planks', { color: '#4c2f1c' }], side: ['wood', { color: '#38231a' }], runner: ['carpetplain', { color: '#4a2524' }], rail: 'right', railMat: ['wood', { color: '#3b2416' }] }); z.floor({ rect: [-11.85, 14.39, -10.15, 14.64], y: F2, t: .3, mat: ['planks', { color: '#4c2f1c' }] });
    // 沿樓梯的護牆線
    const a = Math.atan2(F2, 6), len = Math.hypot(F2, 6); for (const [x, s] of [[-11.838, 1], [-10.162, -1]]) z.box({ c: [x, F2 / 2 + 1.05, 11.4], size: [.02, .05, len + .1], rot: [-a, 0, 0], mat: wood('#3b2416') });
    // 樓上的門
    z.wall({ from: [-11.85, 14.68], to: [-10.15, 14.68], y: F2, h: 3.25, t: .12, mat: up, openings: [{ at: .85, w: .95, h: 2.1, y: 0 }] });
    const op = z.door({ id: 'agency.door', at: [-11, F2, 14.68], rot: 0, w: .95, h: 2.1, style: 'glass', color: '#4b2c19', glass: ['frosted', { color: '#c8c2a4', emissive: '#c08a48', glow: .16, opacity: .86 }], label: '事務所的門', trim: wood('#2e1c12'), depth: .2 });
    { const nd = op.parts[0].node, t = nd.child([.47, 1.42, .004], S, { body: 'none' }), m = decal('dr', .6, .5, (x, w, h) => { x.fillStyle = '#1c1712'; x.textAlign = 'center'; x.font = `800 ${h * .24}px ${FONT.serif}`; x.fillText('偵探事務所', w / 2, h * .4); x.font = `600 ${h * .13}px ${FONT.serif}`; x.fillText('請　敲　門', w / 2, h * .68); x.fillText('門通常沒鎖', w / 2, h * .88); }); t.plane({ c: [0, 0, 0], size: [.6, .5], mat: m }); t.done({ cast: false }); }
    // 燈：入口壁燈、梯頂吊燈，共用一個開關
    const l1 = I.sconce(z, { at: [-11.85, 2.35, 7.75], rot: E, style: 'glass', intensity: 3.6, distance: 6, color: '#ffd29a' }), l2 = I.pendant(z, { at: [-11, 7, 11.6], drop: 1.5, style: 'enamel', intensity: 6.5, distance: 8, color: '#ffc88a', shade: '#2c4a3f' });
    z.toggle({ id: 'agency.stairsw', at: [-10.15, 1.3, 7.45], rot: W, lights: [l1.light, l2.light], label: '樓梯間的燈' });
    // 信箱、催繳單、告示
    const mb = z.hinged({ id: 'agency.mailbox', at: [-11.83, 1.28, 8.02], rot: E, axis: 'x', angle: -1.25, label: '信箱', build: n => { n.box({ c: [0, .17, .11], size: [.27, .34, .012], mat: ['painted', { color: '#4d3a22' }], solid: true }); n.box({ c: [0, .25, .118], size: [.17, .018, .006], mat: 'black' }); n.plane({ c: [0, .12, .1175], size: [.15, .05], mat: labelMat('二樓', { w: 150, h: 50, bg: '#e6d9b6', fg: '#2a1d12' }) }); n.box({ c: [0, .19, .128], size: [.03, .02, .02], mat: 'brass' }); } });
    { const b = z.at([-11.85, 1.28, 8.02], E), m = ['painted', { color: '#4d3a22' }]; b.box({ c: [0, .17, .006], size: [.29, .36, .012], mat: m }); for (const s of [-1, 1]) b.box({ c: [s * .139, .17, .06], size: [.012, .36, .11], mat: m }); for (const y of [-.004, .344]) b.box({ c: [0, y, .06], size: [.29, .012, .12], mat: m }); }
    z.reading({ id: 'agency.bill', title: '電費催繳單', label: '兩封催繳單', style: 'type', inside: 'agency.mailbox', at: [-11.78, 1.30, 8.0], rot: E, build: sheet('bill', .17, .1, (x, w, h) => { x.fillStyle = '#b4472f'; x.fillRect(0, 0, w, 26); print(x, '霧港電力　催繳', 14, 40, 22, { c: '#30261c' }); rule(x, 14, 74, w - 28); }), pages: ['<h3>霧港電力公司　催繳通知</h3><p>用戶：偵探事務所（二樓）</p><p>九月份、十月份電費，計四十六元，迄未繳納。</p><p>逾十一月三十日，逕予停電。</p><p class="hand">背面有人用鉛筆寫：<br>「妳的燈每天亮到三點。還是付一下吧。—— 樓下」</p>'] });
    z.reading({ id: 'agency.postcard', title: '風景明信片', label: '明信片', style: 'card', inside: 'agency.mailbox', at: [-11.76, 1.315, 8.06], rot: E + .2, build: sheet('pc', .14, .09, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d7a66b'); g.addColorStop(.55, '#a8c0bd'); g.addColorStop(.56, '#3b6470'); g.addColorStop(1, '#264650'); x.fillStyle = g; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = '#1f2f33'; x.fillRect(w * .62, h * .36, 6, h * .2); }), pages: ['<p class="hand" style="text-align:left">妹：<br>這裡的海不會起霧。找到新的工作了，修船。<br>妳上次幫我找到的那只錶，還在走。<br>不用回信，我下個月又要搬。</p><footer>阿成　十月</footer>'] });
    plate(z, [-10.152, 1.78, 7.9], W, '第七階會響', .34, .1, { size: 60 });
    I.doormat(z, { at: [-11, .002, 7.62], text: '' }); I.umbrellaStand(z, { at: [-10.38, 0, 8.05], umbrellas: 1 });
    { let on = false; G.updaters.add(() => { const q = G.player?.pos; if (!q) return; const hit = q.x < -10 && q.x > -12 && Math.abs(q.z - 10.35) < .16 && q.y > .8 && q.y < 2; if (hit && !on) G.audio?.sfx?.('cabinet', { at: [-11, 1.2, 10.35], vol: .9, rate: .62 }); on = hit; }); } }
  /* —— 屋頂 —— */
  z.box({ c: [-3, 7.17, 13], size: [18.1, .16, 12.1], mat: 'concrete', solid: true, surface: 'concrete' }); z.roof(-12.15, 6.85, 6.15, 19.15, 7.25);
  for (const [c, s] of [[[-3, PAR + .03, 6.925], [18.5, .09, .3]], [[-3, PAR + .03, 19.075], [18.5, .09, .3]], [[-12.075, PAR + .03, 13], [.3, .09, 12.2]], [[6.075, PAR + .03, 13], [.3, .09, 12.2]]]) z.box({ c, size: s, mat: 'concrete' });
  z.box({ c: [-3, 6.95, 6.78], size: [18.5, .22, .2], mat: 'concrete' }); z.box({ c: [-3, 3.86, 6.8], size: [18.4, .1, .12], mat: 'concrete' });
  X.waterTank(z, { at: [2.6, 7.25, 14.6], rot: .3 }); X.chimney(z, { at: [4.9, 7.25, 17.9], h: 1.9, pots: 2 }); X.antenna(z, { at: [-8.2, 7.25, 10.2], h: 2.8 }); X.ventilator(z, { at: [-4.2, 7.25, 16.6], r: .3, h: .95 }); X.skylight?.(z, { at: [-10.9, 7.25, 12.4], w: 1.4, d: 1.8, glow: '#c08a48' });
  X.drainpipe(z, { at: [-12.15, 0, 9], rot: W, h: 7.4 }); X.drainpipe(z, { at: [6.15, 0, 11.4], rot: E, h: 7.4 }); X.drainpipe(z, { at: [-1.6, 0, 19.15], rot: 0, h: 7.4 });
  z.finish();
}
