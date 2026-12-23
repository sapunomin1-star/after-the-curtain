// 高公館外殼：外牆、窗、屋簷、雨庇、前院地面與圍牆、大門與鐵門、門鈴、信箱、廚房那扇窗、陽台與花架。
import { G, PI, H, F2, WINDOWS, holes, placeOf, peek, cover, amountOf, bush, vine, green, paint, paperBase, print, hand, rule, frame, stamp, sfx, say } from './shared.js';
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';

export const homeNow = () => { const n = G.npcs?.get?.('gao'); return n && !n.gone && ['gao1', 'gao2', 'gaogarden'].includes(n.zone?.id || n.zone) ? n : null; };
/** 陪襯：屋主應門後這段時間內不會把妳當成闖入者 */
export const guest = { until: 0 };

/* 沒人看得見室內時，窗後的布幔 */
const drape = (key, glow, c1, c2) => paint('hm:drape:' + key, 256, 256, (x, w, h) => { x.fillStyle = c2; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const g = x.createLinearGradient(i * w / 26, 0, (i + 1) * w / 26, 0); g.addColorStop(0, c2); g.addColorStop(.45, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(i * w / 26, 0, w / 26 + 1, h); } if (glow) { const g = x.createRadialGradient(w * .7, h * .6, 6, w * .7, h * .6, w * .75); g.addColorStop(0, 'rgba(255,236,190,.55)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } }, { glow, rough: .95 });

export function gaoShell() {
  const z = new Zone(ZONES['gao.shell']), stucco = ['plaster', { color: '#a49b84' }], tileD = ['tile', { color: '#4d4a42' }], conc = 'concrete', trim = ['concrete', { color: '#8f8a7c' }], frameM = ['painted', { color: '#2e403c' }];
  const wall = (side, from, to, a, b) => { for (const [y0, y1, m] of [[0, .62, tileD], [.62, 3.4, stucco], [3.4, 7, stucco]]) z.wall({ from, to, y: y0, h: y1 - y0, t: .15, mat: m, openings: holes('gao', side, a, b, y0, y1) }); };
  wall('n', [33.85, 10.925], [50.15, 10.925], 33.85, 50.15); wall('s', [33.85, 23.075], [50.15, 23.075], 33.85, 50.15); wall('w', [33.925, 11], [33.925, 23], 11, 23); wall('e', [50.075, 11], [50.075, 23], 11, 23);
  // 腰線、屋簷、屋頂
  for (const [c, s] of [[[42, 3.4, 10.82], [16.44, .16, .12]], [[42, 3.4, 23.18], [16.44, .16, .12]], [[33.82, 3.4, 17], [.12, .16, 12.3]], [[50.18, 3.4, 17], [.12, .16, 12.3]]]) z.box({ c, size: s, mat: trim });
  for (const x of [37.62, 46.4]) z.box({ c: [x, .62, 10.83], size: [7.6, .07, .09], mat: trim }); z.box({ c: [33.83, .62, 17], size: [.09, .07, 12.3], mat: trim });
  z.box({ c: [42, 7.11, 17], size: [17.6, .22, 13.6], mat: conc, faces: { ny: ['plaster', { color: '#8d8674' }], py: ['asphalt', { color: '#4b4f50' }] }, solid: true }); z.box({ c: [42, 7.26, 10.28], size: [17.6, .1, .16], mat: trim }); z.box({ c: [42, 7.26, 23.72], size: [17.6, .1, .16], mat: trim }); for (const x of [33.28, 50.72]) z.box({ c: [x, 7.26, 17], size: [.16, .1, 13.6], mat: trim });
  z.roof(33.2, 10.2, 50.8, 23.8, 7); X.waterTank(z, { at: [47.4, 7.22, 19.6] }); X.antenna(z, { at: [37.2, 7.22, 14.6], seed: 4 }); X.chimney(z, { at: [39.5, 7.22, 18.5], h: 1.5, smoke: false });
  X.drainpipe(z, { at: [49.68, 0, 10.84], rot: PI, h: 7 }); X.drainpipe(z, { at: [34.5, 0, 23.16], rot: 0, h: 7 });

  /* —— 窗 —— */
  const cv = { gao1: z.node([0, 0, 0], 0, { body: 'none' }), gao2: z.node([0, 0, 0], 0, { body: 'none' }) }, lamp = drape('lit', .95, '#d9a45e', '#7a4a22'), dark = drape('dark', 0, '#3b3830', '#15140f'), frost = ['frosted', { color: '#8fa3a0', opacity: .72 }];
  for (const o of WINDOWS) {
    if (o.house !== 'gao') continue; const p = placeOf(o), b = z.at(p.c, p.rot);
    if (!o.kind) { z.window({ c: p.c, rot: p.rot, w: o.w, h: o.h, panes: o.panes, frame: frameM, depth: .1, glass: o.frost ? frost : undefined, sill: false }); }
    if (o.kind !== 'door') { b.box({ c: [0, -o.h / 2 - .04, .2], size: [o.w + .24, .08, .16], mat: trim }); if (o.h > .9) { b.box({ c: [0, o.h / 2 + .09, .3], size: [o.w + .5, .09, .36], mat: trim }); if (o.y < 4 && o.h < 3) b.box({ c: [0, -o.h / 2 - .45, .153], size: [o.w * .98, .5, .008], mat: ['plaster', { color: '#8c846d' }] }); } }
    if (o.id !== 'front' && o.id !== 'back') cv[o.room].at(p.c, p.rot).plane({ c: [0, 0, -.1], size: [o.w, o.h], mat: o.id === 'living' ? lamp : dark });
  }
  for (const k in cv) { cv[k].done({ cast: false }); cover(k, cv[k]); }
  z.lampCover = lamp;
  for (const x of [-.86, .86]) z.box({ c: [33.72, 3.75, 16.3 + x], size: [.26, 4.3, .12], mat: trim });   // 樓梯長窗兩側的立板

  /* —— 前院 —— */
  z.floor({ rect: [34.2, 7.2, 50, 11], y: 0, mat: ['sand', { color: '#39402c' }], surface: 'sand', holes: [[41, 7, 43, 11]] }); z.floor({ rect: [41, 7.2, 43, 11], y: 0, mat: ['tile', { color: '#6d685c' }], surface: 'wet' });
  for (const x of [40.96, 43.04]) z.box({ at: [x, 0, 9.06], size: [.1, .07, 3.7], mat: conc });
  const pw = ['plaster', { color: '#8f8772' }], garden = (from, to, h, ops = []) => { z.wall({ from, to, h: h - .1, t: .24, mat: pw, openings: ops }); };
  const cap = (x0, z0, x1, z1, y) => { z.box({ c: [(x0 + x1) / 2, y - .03, (z0 + z1) / 2], size: [Math.max(.36, x1 - x0), .12, Math.max(.36, z1 - z0)], mat: ['rooftile', { color: '#3f4a46' }] }); };
  garden([33.88, 7], [40.8, 7], 2.05); garden([43.2, 7], [50.12, 7], 2.05); cap(33.8, 7, 40.8, 7, 2.02); cap(43.2, 7, 50.2, 7, 2.02);
  garden([34, 7.12], [34, 10.85], 2.05); garden([50, 7.12], [50, 10.85], 2.05); cap(34, 7.18, 34, 10.8, 2.02); cap(50, 7.18, 50, 10.8, 2.02);
  const globe = z.glowMat('#ffdca0', 2.4);
  for (const s of [-1, 1]) { const x = 42 + s * 1.06; z.box({ at: [x, 0, 7], size: [.3, 2.2, .32], mat: tileD, solid: true }); z.box({ at: [x, 2.2, 7], size: [.4, .08, .42], mat: trim }); z.cyl({ at: [x, 2.28, 7], r: .05, r2: .035, h: .07, seg: 14, mat: 'brass' }); z.sphere({ c: [x, 2.45, 7], r: .12, seg: 20, mat: globe }); }
  z.light({ at: [42, 2.5, 6.75], color: '#ffd69a', intensity: 9, distance: 8, circuit: 'gao.porch', mats: [globe] });
  z.door({ id: 'gao.gate', at: [42, 0, 7], w: 1.8, h: 1.75, double: true, style: 'metal', color: '#24332f', mat: ['painted', { color: '#24332f' }], frame: false, label: '鐵門', t: .04 });
  // 雨庇與門廊
  z.box({ c: [42, 2.86, 10], size: [3.4, .16, 1.75], mat: conc, faces: { ny: ['plaster', { color: '#b0a78f' }] }, solid: true }); z.box({ c: [42, 2.94, 9.12], size: [3.46, .1, .06], mat: trim }); for (const x of [40.5, 43.5]) { z.cyl({ at: [x, 0, 9.3], r: .06, h: 2.78, seg: 16, mat: ['painted', { color: '#2e403c' }], solid: true }); z.cyl({ at: [x, 0, 9.3], r: .11, h: .06, seg: 16, mat: conc }); }
  z.roof(40.3, 9.1, 43.7, 10.9, 2.8); const pg = z.glowMat('#ffe0aa', 2.6); z.cyl({ c: [42, 2.755, 10.05], r: .15, h: .05, seg: 24, mat: 'brass' }); z.sphere({ c: [42, 2.72, 10.05], r: .135, seg: 22, scale: [1, .62, 1], mat: pg }); z.light({ at: [42, 2.5, 10.05], color: '#ffd9a4', intensity: 13, distance: 9, circuit: 'gao.porch', mats: [pg], id: 'gao.porchlamp' });
  // 植栽
  for (const [x, zz, r, h, s] of [[35.1, 7.7, .5, .8, 1], [36.6, 7.65, .45, .7, 2], [38.2, 7.7, .5, .85, 3], [39.7, 7.65, .4, .65, 4], [44.6, 7.7, .5, .8, 5], [46.2, 7.65, .45, .75, 6], [47.9, 7.7, .5, .9, 7], [49.3, 7.75, .42, .8, 8], [44.8, 10.3, .38, .55, 9], [49.2, 10.3, .4, .6, 10], [36.4, 10.35, .4, .6, 11]]) bush(z, { at: [x, 0, zz], r, h, n: 190, seed: s });
  z.tube({ points: [[35.4, 0, 9.1], [35.5, 1, 9.05], [35.3, 2, 9.2], [35.6, 3, 9.1]], r: .075, seg: 9, steps: 14, mat: ['planks', { color: '#4a3a2a' }] }); z.solid({ at: [35.4, 0, 9.1], size: [.2, 2.4, .2] }); bush(z, { at: [35.5, 2.3, 9.1], r: 1.15, h: 1.7, n: 760, seed: 21, leaf: 1.5, colors: ['#2a3f28', '#35502f', '#20331f'] });

  /* —— 大門 —— */
  const outside = () => G.player.pos.z < 11, front = z.door({
    id: 'gao.front', at: [42, 0, 11], w: 1.1, h: 2.2, t: .055, style: 'panel', color: '#4c1f17', trim: ['wood', { color: '#2c1a10' }], depth: .36, label: '大門',
    lock: { key: 'gaokey', when: outside, unlocked: '鑰匙有點鏽，轉了兩次才開。', msg: () => homeNow() ? '鎖著。裡面有燈，也有走動的聲音。' : '鎖著。門後很安靜，連時鐘的聲音都沒有。' },
  });
  z.box({ c: [42, .012, 10.55], size: [.95, .024, .55], mat: ['carpetplain', { color: '#4a4034' }] });
  const ring = () => {
    sfx('ring', { at: [42, 1.6, 12.4], vol: .55, rate: 1.7, range: 26 }); sfx('switch', { at: [43, 1.3, 7], vol: .4 }); const n = homeNow(); G.bus.emit('doorbell', { id: 'gao' });
    if (!n) { say(front.open ? '門開著，沒有人應。' : G.state.S.obj['gao.rung'] ? '沒有人應門。' : '鈴聲在房子裡響了很久。樓下亮著一盞燈，沒有人來。'); G.state.obj('gao.rung', 1); return; }
    if (n.talking || !front.locked() && front.open) return; guest.until = G.state.S.time + 900; guest.wait = 2.6;
  };
  z.toggle({ id: 'gao.bell', at: [43.06, 1.32, 6.838], rot: PI, style: 'button', label: '門鈴', verb: '按', on: false, onChange: (on, first) => { if (!first) ring(); } });
  z.toggle({ id: 'gao.bell2', at: [42.82, 1.3, 10.848], rot: PI, style: 'button', label: '門鈴', verb: '按', on: false, onChange: (on, first) => { if (!first) ring(); } });
  G.updaters.add(dt => { // 屋主應門：走到客廳、開鎖，請妳進去
    const n = guest.until > G.state.S.time && G.npcs?.get?.('gao'); if (!n) return; const zid = n.zone?.id || n.zone, cur = G.world.current?.id; if (cur === 'gaogarden' || cur === 'gao1' || (cur === 'gao2' && zid === cur)) n.welcome = cur;
    if (guest.wait > 0 && (guest.wait -= dt) <= 0) { G.npcs.override?.('gao', { at: 'gao.living', activity: '見客', until: G.state.S.time + 600 }); G.npcs.goto?.('gao', 'gao.living', { then: () => { front.unlock(); front.go(1); G.npcs.say?.('gao', '這麼晚了……妳進來吧。別踩到地毯。', 4); } }); }
  });
  // 名牌、信箱（牆外投信口、牆內小門）
  z.box({ c: [40.94, 1.5, 6.832], size: [.2, .3, .012], mat: 'brass', bevel: .003 }); z.plane({ c: [40.94, 1.5, 6.8245], size: [.18, .28], rot: PI, mat: paint('hm:gaoname', 180, 280, (x, w, h) => { x.fillStyle = '#b98f45'; x.fillRect(0, 0, w, h); frame(x, 10, 10, w - 20, h - 20, '#5a3a14', 4); print(x, '高寓', w / 2, 88, 84, { v: true, ls: 18, c: '#3a220c', w: 800 }); }, { rough: .4, metal: .6 }) });
  z.box({ c: [44, 1.2, 6.87], size: [.36, .13, .02], mat: 'brass', bevel: .003 }); z.box({ c: [44, 1.2, 6.858], size: [.28, .035, .012], mat: ['plain', { color: '#14110d' }] }); z.plane({ c: [44, 1.3, 6.8665], size: [.2, .055], rot: PI, mat: paint('hm:post', 200, 55, (x, w, h) => { x.fillStyle = '#3c4641'; x.fillRect(0, 0, w, h); print(x, '信　件', w / 2, h / 2 + 2, 34, { c: '#e2d3a6', w: 700 }); }) });
  const grn = ['painted', { color: '#33513f' }], mb = z.at([44, 1.02, 7.13], 0); mb.box({ c: [0, .17, .005], size: [.4, .36, .01], mat: grn }); for (const s of [-1, 1]) { mb.box({ c: [s * .195, .17, .08], size: [.012, .36, .16], mat: grn }); mb.box({ c: [0, .17 + s * .175, .08], size: [.4, .012, .16], mat: grn }); }
  z.hinged({ id: 'gao.mail', at: [43.8, 1.02, 7.292], rot: 0, axis: 'y', angle: -1.9, label: '信箱', build: n => { n.box({ c: [.2, .17, 0], size: [.4, .36, .014], mat: grn, solid: true, bevel: .003 }); n.sphere({ c: [.36, .17, .018], r: .014, seg: 10, mat: 'brass' }); n.plane({ c: [.2, .24, .0085], size: [.16, .05], mat: paint('hm:mbno', 160, 50, (x, w, h) => { x.fillStyle = '#e2d6b4'; x.fillRect(0, 0, w, h); print(x, '銀星街 6 號', w / 2, h / 2 + 2, 26); }) }); } });
  const env = (k, bg, draw) => paint('hm:env:' + k, 384, 240, (x, w, h) => { paperBase(x, w, h, { c: bg, seed: k.length }); draw(x, w, h); });
  z.reading({ id: 'gao.mail.rent', at: [43.93, 1.04, 7.21], rot: [0, .12, 0], inside: 'gao.mail', title: '郵差塞進來的通知', label: '掛號招領與房租單', style: 'slip', build: B => { for (const [i, c, r] of [[0, '#d8cba6', 0], [1, '#c8b98e', .12]]) { B.box({ c: [i * .012, .004 + i * .004, 0], size: [.2, .003, .1], rot: r, mat: ['plain', { color: c }] }); } B.plane({ c: [.012, .0098, 0], size: [.2, .1], rot: [-H, 0, .12], mat: env('rent', '#c8b98e', (x, w, h) => { print(x, '房　租', 90, 60, 40, { w: 700 }); hand(x, '高先生', 210, 130, 44); stamp(x, '催', 330, 60, 44); }) }); }, pages: ['<h3>房租收取通知</h3><p class="type">銀星街六號　全棟連傢俱</p><p>九月份　已收<br>十月份　已收<br>十一月份　<span class="red">未收</span></p><p class="hand">高先生：您說首映以後一起算，那就過了十七號再來拜訪。牌局照舊。</p>', '<h3>掛號信招領</h3><p class="type">寄件：南洋．星洲路　招領第二次</p><p>收件人不在。逾七日退回。</p><p class="sub">背面有郵差的鉛筆字：按了鈴，燈是亮的。</p>'] });
  z.reading({ id: 'gao.mail.film', at: [44.1, 1.04, 7.21], rot: [0, -.2, 0], inside: 'gao.mail', title: '請帖退件', label: '退回的請帖', style: 'card', build: B => { B.box({ c: [0, .004, 0], size: [.17, .004, .11], mat: ['plain', { color: '#e8dfc8' }] }); B.plane({ c: [0, .0065, 0], size: [.17, .11], rot: [-H, 0, 0], mat: env('inv', '#e8dfc8', (x, w, h) => { print(x, '潮汐以南', w / 2, 80, 48, { c: '#7a2620' }); print(x, '首映招待', w / 2, 140, 30); stamp(x, '退回', 320, 190, 30); }) }); }, pages: ['<h3>《潮汐以南》首映招待</h3><p>十一月十六日晚間七時<br>銀星大戲院</p><p class="hand">大哥、大嫂：<br>位子留在第一排中間。</p><p class="sub">信封上蓋著「查無此人」。</p>'] });

  /* —— 後門與廚房那扇窗 —— */
  z.door({ id: 'gao.back', at: [47, 0, 23], w: .95, h: 2.1, style: 'plain', color: '#3e5148', mat: ['painted', { color: '#47584d' }], trim: ['wood', { color: '#33463d' }], depth: .34, label: '後門', lock: { when: () => G.player.pos.z > 23, msg: '推得動一點點。裡面有插銷。' }, onOpen: op => op.unlock(true) });
  const kw = WINDOWS.find(o => o.id === 'kitchen'), kb = z.at([kw.at, kw.y, 23]), pf = ['painted', { color: '#5a6a5c' }];
  for (const s of [-1, 1]) { kb.box({ c: [s * (kw.w / 2 - .02), kw.h / 2, 0], size: [.04, kw.h, .12], mat: pf }); kb.box({ c: [0, kw.h / 2 + s * (kw.h / 2 - .02), 0], size: [kw.w, .04, .12], mat: pf }); }
  const sash = (b, x) => { const w = kw.w / 2 + .02, h = kw.h - .08; for (const s of [-1, 1]) { b.box({ c: [x + s * (w / 2 - .022), 0, 0], size: [.044, h, .032], mat: pf }); b.box({ c: [x, s * (h / 2 - .022), 0], size: [w, .044, .032], mat: pf }); } b.box({ c: [x, .1, 0], size: [w, .022, .02], mat: pf }); b.plane({ c: [x, 0, 0], size: [w - .06, h - .06], mat: G.weather?.glass || 'glass' }); b.solid({ c: [x, 0, 0], size: [w, h, .05], surface: 'glass', meta: { see: true } }); };
  sash(kb.at([0, kw.h / 2, -.03]), kw.w / 4 - .02);
  z.slide({ id: 'gao.window', at: [kw.at, kw.y + kw.h / 2, 23.022], by: [kw.w / 2 - .05, 0, 0], speed: 1.3, label: '廚房的窗', verb: '推開', back: '關上', sounds: { open: 'cabinet', close: 'cabinet' }, build: n => { sash(n, -kw.w / 4 + .02); n.box({ c: [-kw.w / 2 + .1, -.02, .022], size: [.022, .09, .014], mat: 'brass' }); }, onOpen: () => { if (!G.state.S.obj['gao.window.seen']) { G.state.obj('gao.window.seen', 1); say('插銷沒有扣好，往旁邊一推就開了。'); } G.ui.tip('vault', '面向矮窗或矮牆，按空白鍵可以翻過去。'); } });
  z.look({ id: 'gao.window.latch', at: [48.72, 1.62, 23.06], size: [.05, .12, .05], label: '窗戶的插銷', enabled: () => amountOf('gao.window') < .2, text: ['插銷的洞歪了，扣不進去。', '窗框和窗台之間，有一道手指寬的縫。'] });
  // 後門小燈
  const bg = z.glowMat('#ffd9a0', 2); z.box({ c: [47, 2.42, 23.2], size: [.09, .16, .08], mat: ['metal', { color: '#4a5550' }] }); z.cyl({ c: [47, 2.4, 23.3], r: .055, h: .15, seg: 14, mat: bg }); z.cyl({ c: [47, 2.5, 23.3], r: .1, r2: .05, h: .06, seg: 16, mat: ['metal', { color: '#4a5550' }] }); z.light({ at: [47, 2.35, 23.45], intensity: 7, distance: 7, circuit: 'gao.backlamp', mats: [bg] });

  /* —— 陽台與花架 —— */
  z.box({ c: [44.4, 3.43, 23.78], size: [3.8, .14, 1.26], mat: conc, faces: { py: ['tile', { color: '#7a6f5e' }], ny: ['plaster', { color: '#97907c' }] }, solid: true, surface: 'wet' }); z.roof(42.5, 23.1, 46.3, 24.4, 3.4); for (const x of [43, 45.8]) z.extrude({ shape: [[0, 0], [1, 0], [0, -.4]], depth: .12, at: [x + .06, 3.36, 23.15], rot: [0, -H, 0], mat: trim });
  const rl = { y: 3.5, h: .95, mat: ['painted', { color: '#2e403c' }], gap: .13 }; z.railing({ from: [42.56, 23.18], to: [42.56, 24.34], ...rl }); z.railing({ from: [46.24, 23.18], to: [46.24, 24.34], ...rl }); z.railing({ from: [43.62, 24.34], to: [46.24, 24.34], ...rl }); z.solid({ c: [42.62, 4, 24.34], size: [.12, 1, .08] });
  z.door({ id: 'gao.balcony', at: [44.4, F2, 23], w: 1.5, h: 2.1, double: true, style: 'glass', glass: G.weather?.glass || 'glass', mat: ['painted', { color: '#2e403c' }], trim: ['painted', { color: '#2e403c' }], depth: .32, handle: 'lever', label: '落地窗', lock: { when: () => G.player.pos.z > 23, msg: '裡面扣著。隔著玻璃看得見床的一角。' }, onOpen: op => op.unlock(true) });
  const lat = ['wood', { color: '#8a8470' }], lx = 43.1; for (let i = 0; i <= 5; i++) if (i !== 2 && i !== 3) z.box({ at: [lx - .75 + i * .3, 0, 24.5], size: [.035, 3.4, .03], mat: lat }); for (let i = 1; i < 11; i++) for (const s of [-1, 1]) z.box({ c: [lx + s * .52, i * .32, 24.52], size: [.5, .03, .02], mat: lat });
  vine(z.at([lx, 0, 24.53]), [-.78, .1, -.26, 3.3], 190, 5); vine(z.at([lx, 0, 24.53]), [.26, .1, .78, 3.5], 210, 6); z.ladder({ id: 'gao.trellis', at: [lx, 0, 24.54], rot: 0, h: 3.5, w: .5, mat: ['wood', { color: '#8a8470' }], exit: [0, 0, -.78], label: '花架' });
  for (const x of [45.2, 45.75]) { z.lathe({ at: [x, 3.5, 24.1], points: [[.1, 0], [.13, .02], [.15, .22], [.165, .24], [.14, .25], [.13, .2]], seg: 20, mat: ['plain', { color: '#7d4a33' }] }); bush(z, { at: [x, 3.68, 24.1], r: .2, h: .4, n: 60, seed: x * 10 | 0, colors: ['#5a5636', '#6a6040', '#4a4a2c'] }); }

  peek('street', ['gaogarden', 'gao1'], () => amountOf('gao.gate') > .01 || G.player.pos.z > 5.6 && G.player.pos.y > .6 && Math.abs(G.player.pos.x - 42) < 9);
  z.finish(); return z;
}
