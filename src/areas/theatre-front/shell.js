// 銀星大戲院外殼：正面、雨遮與跑馬燈、直立霓虹、三面外牆、女兒牆、前段屋頂。
// 每面牆只做邊界線外側 0.15；內側由各室內區負責。z -19 以北的屋面（y 9.5）屬於 roof 區，這裡只做到牆頂與女兒牆。
import { ZONES, PORTALS } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { anim } from '../../props/exterior/core.js';
import { THREE, G, area, finish, share, panel, K, PI, TAU, GLOW, WINDOWS, holes, star, sheet, flat, pinned, plate, backdrop, paperBase, hand, print } from './common.js';

const W = v => v.toArray(), F = -6.85, ROOF1 = 8.3, ROOF2 = 9.5, ROOF3 = 3.75, STEP = -19, BACK = -49.5, N = -56;
/** 後台對後巷的兩扇毛玻璃窗（與 theatre-back 的 WINDOWS 相同位置） */
const REAR = [{ c: [-10.6, 1.8], w: 1.7, h: 1.4 }, { c: [-.7, 2.1], w: 1.2, h: .8 }];
const M = {
  stone: ['plaster', { color: '#a89a78' }], stone2: ['plaster', { color: '#857759' }], base: ['marbleplain', { color: '#26312f' }], brick: ['brick', { color: '#6e4b3d' }], band: ['plaster', { color: '#7f7a6c' }], tar: ['asphalt', { color: '#33373a' }], cap: ['plaster', { color: '#8a857a' }],
  teal: ['plain', { color: '#1f4a48', rough: .35, metal: .2 }], tin: ['plain', { color: '#39403f', rough: .5, metal: .5 }], iron: ['metal', { color: '#33383a' }], gilt: ['plain', { color: '#c49a50', metal: .8, rough: .32 }],
};

export function shell(T) { const z = area(ZONES['theatre.shell']); T.shell = z; walls(z); front(z); marquee(z); signs(z); posters(z); sides(z); roofs(z); glow(z); finish(z); return z; }

function walls(z) {
  const p = PORTALS, side = (s, k) => {
    const x = s * 14.075, m = { mat: M.brick, faces: s > 0 ? { w: M.brick } : { e: M.brick } };
    z.wall({ from: [x, STEP], to: [x, -7], h: ROOF1, t: .15, ...m, openings: holes(k, null, STEP, 0).filter(o => o.at > 0) });
    z.wall({ from: [x, BACK], to: [x, STEP], h: ROOF2, t: .15, ...m, openings: s > 0 ? [{ at: p.corrELane.at[2] - BACK, w: p.corrELane.w, h: p.corrELane.h, y: 0 }] : [] });
    z.wall({ from: [x, N], to: [x, BACK], h: ROOF3, t: .15, ...m, openings: s < 0 ? [{ at: p.wardrobe.at[2] - N, w: p.wardrobe.w, h: p.wardrobe.h, y: 0 }] : [] });
  };
  side(-1, 'w'); side(1, 'e');
  for (const [zone, y, h] of [['lobby', 0, 4.5], ['foyer', 4.5, ROOF1 - 4.5]]) z.wall({ from: [-14.15, -6.925], to: [14.15, -6.925], y, h, t: .15, mat: M.stone, openings: holes('s', zone, -14.15, y) });
  z.wall({ from: [-14.15, -56.075], to: [14.15, -56.075], h: ROOF3, t: .15, mat: M.brick, openings: [...REAR.map(o => ({ at: o.c[0] + 14.15, w: o.w, h: o.h, y: +(o.c[1] - o.h / 2).toFixed(3) })), { at: p.backdoor.at[0] + 14.15, w: p.backdoor.w, h: p.backdoor.h, y: 0 }] });
  z.wall({ from: [-14.15, -49.575], to: [14.15, -49.575], y: ROOF3 - .15, h: ROOF2 - ROOF3 + .15, t: .15, mat: M.brick }); z.wall({ from: [-14, -18.925], to: [14, -18.925], y: ROOF1 - .15, h: ROOF2 - ROOF1 + .15, t: .15, mat: ['plasterworn', { color: '#77756b' }] });
}

/* 正面：黑石台基、直線壁柱、階梯女兒牆 */
function front(z) {
  const B = z.at([0, 0, F]), seg = [[-14.15, -3.1], [3.1, 14.15]]; for (const [a, b] of seg) { B.box({ c: [(a + b) / 2, .5, .03], size: [b - a, 1, .06], mat: M.base, skip: ['nz', 'ny'] }); B.box({ c: [(a + b) / 2, 1.02, .045], size: [b - a, .05, .09], mat: M.gilt, skip: ['nz'] }); }
  for (const [y, h, d, m] of [[4.28, .3, .1, M.stone2], [4.46, .05, .16, M.gilt], [4.86, .08, .06, M.stone2], [7.86, .1, .08, M.stone2], [8.06, .05, .14, M.gilt]]) B.box({ c: [0, y, d / 2], size: [28.3, h, d], mat: m, skip: ['nz'] });
  // 壁柱：越靠中央越高
  for (const [x, top] of [[1.5, 11.1], [4.8, 10.5], [8, 9.75], [11.05, 9.45], [13.9, 9.3]]) for (const s of [-1, 1]) { const y0 = x < 4 ? 4.5 : 0, X0 = s * x, w = x > 13 ? .5 : .62; B.box({ at: [X0, y0, .09], size: [w, top - y0, .18], mat: M.stone, skip: ['nz', 'ny'] }); B.box({ at: [X0, y0, .2], size: [w * .5, top - .25 - y0, .1], mat: M.stone2, skip: ['nz', 'ny'] }); for (const e of [-1, 1]) B.box({ at: [X0 + e * w * .36, Math.max(y0, 4.9), .19], size: [.03, top - .5 - Math.max(y0, 4.9), .03], mat: M.gilt, skip: ['nz'] }); B.box({ at: [X0, top, .09], size: [w * .72, .16, .2], mat: M.gilt }); B.box({ at: [X0, top + .16, .09], size: [w * .4, .16, .16], mat: M.stone2 }); }
  // 女兒牆：三段階梯，背面是屋頂
  for (const [a, b, h] of [[-14.15, -8, 9.2], [-8, -4.8, 9.5], [-4.8, 4.8, 10.15], [4.8, 8, 9.5], [8, 14.15, 9.2]]) { z.box({ at: [(a + b) / 2, ROOF1, -6.98], size: [b - a, h - ROOF1, .26], mat: M.stone, solid: true }); z.box({ at: [(a + b) / 2, h, -6.98], size: [b - a + .06, .08, .38], mat: M.cap }); B.box({ c: [(a + b) / 2, h - .2, .012], size: [b - a - .5, .04, .024], mat: M.gilt, skip: ['nz'] }); }
  z.solid({ at: [0, 10.15, -6.98], size: [9.6, .5, .26] });
  // 中央扇形日出
  const S = z.at([0, 10.12, F - .1]); S.geom(new THREE.CircleGeometry(1.5, 48, 0, PI), M.stone2, { c: [0, .02, .13], uv: 1 }); S.geom(new THREE.CircleGeometry(1.5, 48, 0, PI), M.stone2, { c: [0, .02, -.14], rot: [0, PI, 0], uv: 1 }); S.geom(new THREE.CylinderGeometry(1.5, 1.5, .27, 48, 1, true, -PI / 2, PI), M.cap, { c: [0, .02, 0], rot: [-PI / 2, 0, 0], uv: 1 });
  for (let i = 0; i < 13; i++) { const a = PI * (i + .5) / 13 - PI / 2; S.at([0, .02, .13], [0, 0, -a]).box({ c: [0, .98, .02], size: [i % 2 ? .05 : .1, .84, .04], mat: i % 2 ? M.teal : M.gilt }); }
  const gm = z.glowMat('#ffe2a4', 2.2); S.extrude({ shape: star(.46), depth: .1, at: [0, .52, .14], mat: M.gilt, bevel: .02 }); S.extrude({ shape: star(.33), depth: .03, at: [0, .52, .25], mat: gm }); z.light({ at: [0, 10.7, -5.7], color: '#ffd28a', intensity: 9, distance: 7, circuit: 'front', mats: [gm] });
  // 二樓窗框：每扇外側一圈石邊、窗下花磚
  for (const o of WINDOWS.filter(o => o.id === 'gallery')) { const b = z.at([o.c[0], 0, F]); for (const s of [-1, 1]) b.box({ c: [s * .8, 6.4, .04], size: [.1, 2.6, .08], mat: M.stone2, skip: ['nz'] }); b.box({ c: [0, 7.7, .05], size: [1.7, .1, .1], mat: M.stone2, skip: ['nz'] }); b.box({ c: [0, 5.1, .07], size: [1.76, .1, .16], mat: M.cap, skip: ['nz'] }); for (let i = 0; i < 3; i++) b.box({ c: [0, 7.76 + i * .001, .02], size: [.4 - i * .1, .1, .06 + i * .02], mat: M.gilt, skip: ['nz'] }); }
  // 一樓：門廊兩側石柱與黃銅格柵
  for (const s of [-1, 1]) { B.box({ at: [s * 3.36, 0, .14], size: [.52, 3.25, .28], mat: M.base, skip: ['nz', 'ny'] }); for (const e of [-.14, 0, .14]) B.box({ at: [s * 3.36 + e, .3, .285], size: [.02, 2.7, .012], mat: M.gilt }); B.box({ c: [s * 1.45, 1.56, .02], size: [.28, 3.12, .06], mat: M.gilt, skip: ['nz'] });
    for (const x of [9.55, 12.45]) { const g = z.at([s * x, 2.45, F]); g.box({ c: [0, 0, .004], size: [1.7, 2.3, .008], mat: K.black, skip: ['nz'] }); for (const e of [-1, 1]) { g.box({ c: [e * .88, 0, .05], size: [.12, 2.5, .1], mat: M.stone2, skip: ['nz'] }); g.box({ c: [0, e * 1.19, .05], size: [1.88, .12, .1], mat: M.stone2, skip: ['nz'] }); } for (let i = 0; i < 11; i++) g.box({ c: [-.75 + i * .15, 0, .04], size: [.022, 2.26, .03], mat: M.gilt }); g.torus({ c: [0, .1, .06], r: .5, t: .022, seg: 6, steps: 40, mat: M.gilt }); g.extrude({ shape: star(.36), depth: .03, at: [0, .1, .05], mat: M.gilt }); for (const y of [-.9, .95]) g.box({ c: [0, y, .055], size: [1.7, .03, .03], mat: M.gilt }); } }
  for (const x of [-14.02, 14.02, 8.0, -8.0]) X.drainpipe(z, { at: [x, 0, F + (Math.abs(x) > 14 ? .03 : .3)], h: Math.abs(x) > 14 ? 8.6 : 0.01 });
}

/* 雨遮：三面燈箱、跑馬燈泡、底面燈格 */
function marquee(z) {
  const x = 4.4, y0 = 3.24, y1 = 4.12, zf = -3.96, zb = F, D = zf - zb, zc = (zf + zb) / 2; z.box({ c: [0, (y0 + y1) / 2, zc], size: [x * 2, y1 - y0, D], mat: M.teal, solid: true, skip: ['nz'] }); z.roof(-x, zb, x, zf, y1);
  z.box({ c: [0, y1 + .03, zc + .04], size: [x * 2 + .16, .06, D + .1], mat: M.gilt }); z.box({ c: [0, y0 - .02, zc + .04], size: [x * 2 + .16, .05, D + .1], mat: M.gilt });
  const face = [z.at([0, (y0 + y1) / 2, zf]), z.at([-x, (y0 + y1) / 2, zc], -PI / 2), z.at([x, (y0 + y1) / 2, zc], PI / 2)], g = [0, 1, 2].map(() => z.glowMat('#ffdf9a', 2.6)), pix = 150, board = (key, w, h, draw) => sheet(key, Math.round(w * pix), Math.round(h * pix), (c, a, b) => { const q = c.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#fff1cf'); q.addColorStop(.5, '#f7dfae'); q.addColorStop(1, '#efcf95'); c.fillStyle = q; c.fillRect(0, 0, a, b); c.strokeStyle = 'rgba(70,40,20,.35)'; c.lineWidth = 2; for (const k of [.36, .68]) { c.beginPath(); c.moveTo(0, b * k); c.lineTo(a, b * k); c.stroke(); } draw(c, a, b); }, { glow: .95, rough: .6 });
  const lit = [];
  face.forEach((B, i) => { const w = i ? D - .3 : x * 2 - .34, h = y1 - y0 - .26, m = i ? board('mqs', w, h, (c, a, b) => { print(c, '銀　星', a / 2, b * .52, b * .62, { c: '#7d1f18', w: 900 }); }) : board('mqf', w, h, (c, a, b) => { print(c, '今晚首映', a * .13, b * .5, b * .46, { c: '#7d1f18', w: 900 }); print(c, '潮汐以南', a * .5, b * .52, b * .72, { c: '#1a1512', w: 900, ls: b * .12 }); print(c, '沈月白　主演', a * .865, b * .34, b * .3, { c: '#1a1512', w: 800 }); print(c, '高啟明　作品', a * .865, b * .7, b * .3, { c: '#1a1512', w: 800 }); }); lit.push(m);
    B.plane({ c: [0, 0, .012], size: [w, h], mat: m }); for (const s of [-1, 1]) { B.box({ c: [0, s * (h / 2 + .02), .02], size: [w + .08, .04, .05], mat: M.gilt }); B.box({ c: [s * (w / 2 + .02), 0, .02], size: [.04, h, .05], mat: M.gilt }); }
    const n = Math.round(w / .19), v = Math.round(h / .19); let k = i; const bulb = (a, b) => { B.sphere({ c: [a, b, .045], r: .03, seg: 8, mat: g[k++ % 3] }); B.cyl({ c: [a, b, .012], r: .024, h: .03, axis: 'z', seg: 8, mat: M.gilt }); }; for (let q = 0; q <= n; q++) bulb(-w / 2 + q * w / n, h / 2 + .085); for (let q = 1; q < v; q++) bulb(w / 2 + .085, h / 2 - q * h / v); for (let q = 0; q <= n; q++) bulb(w / 2 - q * w / n, -h / 2 - .085); for (let q = 1; q < v; q++) bulb(-w / 2 - .085, -h / 2 + q * h / v); });
  // 底面：放射銅條與燈泡
  const U = z.at([0, y0 - .046, zc + .04], [PI / 2, 0, 0]); U.box({ c: [0, 0, -.004], size: [x * 2 - .1, D - .1, .008], mat: M.stone2 }); for (let i = -4; i <= 4; i++) U.box({ c: [i * .96, 0, .012], size: [.03, D - .2, .03], mat: M.gilt }); for (const q of [-.9, 0, .9]) U.box({ c: [0, q, .012], size: [x * 2 - .2, .03, .03], mat: M.gilt }); let k = 0; for (let i = 0; i < 8; i++) for (const q of [-.45, .45]) { const a = -3.36 + i * .96; U.sphere({ c: [a, q, .03], r: .042, seg: 10, mat: g[k++ % 3] }); U.cyl({ c: [a, q, .012], r: .07, h: .02, axis: 'z', seg: 16, mat: M.gilt }); }
  const L = [[-2.6, -5.3], [2.6, -5.3]].map(([a, q]) => z.light({ at: [a, 2.86, q], color: '#ffd08a', intensity: 20, distance: 9, circuit: 'front', priority: 1.35 })); L.push(z.light({ at: [0, 3.7, -2.7], color: '#ffd79a', intensity: 17, distance: 10, circuit: 'front', priority: 1.2 }));
  // 吊桿
  for (const s of [-1, 1]) for (const a of [1.6, 4.1]) { const p = [s * a, y1 + .05, zf + .15 - .3], q = [s * a, 6.0 + (a < 2 ? .3 : 0), F + .06]; z.tube({ points: [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], r: .02, seg: 8, steps: 2, mat: M.iron }); z.cyl({ c: q, r: .07, h: .06, axis: 'z', seg: 14, mat: M.gilt }); }
  anim(z, (dt, t) => { const on = G.lights.circuit('front'), still = G.state.prefs?.reduced; g.forEach((m, i) => { const p = (t * 1.5 + i / 3) % 1; m.emissiveIntensity = !on ? .02 : still ? 2.2 : .55 + 2.7 * Math.max(0, Math.cos((p - .2) * TAU)) ** .6; }); for (const m of lit) m.emissiveIntensity = on ? .95 : .03; });
  // 地上的倒影
  X.puddle(z, { at: [1.6, .006, -4.7], w: 1.5, d: .7, seed: 3, glow: '#ffcf86' }); X.puddle(z, { at: [-2.9, .006, -5.0], w: 1.1, d: .6, seed: 7, glow: '#ffcf86' });
}

function signs(z) {
  const blade = X.neon(z, { at: [-4.8, 7.5, F + .98], text: '銀星', size: 1.32, vertical: true, color: '#ff5140', border: '#63e0d6', back: 'box', blade: true, double: true, flicker: .12, circuit: 'front' }); z.light({ at: [-3.6, 7.4, -4.9], color: '#ff6a52', intensity: 15, distance: 9, circuit: 'front', priority: 1.1 }); for (const y of [6.0, 9.2]) z.box({ c: [-4.8, y, F + .16], size: [.08, .08, .5], mat: M.iron });
  X.letters(z, { at: [.0, 9.1, F + .13], text: '銀星大戲院', size: .92, depth: .1, gap: .62, lit: '#ffcf7a', circuit: 'front' });
  // 屋頂的招牌開關箱
  const B = z.at([-6.2, ROOF1 + .75, -7.17], PI); B.box({ c: [0, 0, .07], size: [.42, .56, .14], mat: M.tin, bevel: .006, seg: 1 }); z.cyl({ at: [-6.2, ROOF1, -7.24], r: .02, h: .5, seg: 8, mat: M.iron }); B.plane({ c: [0, .17, .1412], size: [.3, .08], mat: plate('neonbox', [['招牌電源', .54, 70]], { w: 420, h: 112, bg: '#d8cdab', fg: '#262019', metal: 0, rough: .8 }) });
  z.toggle({ id: 'theatre.shell.neon', at: W(B.world([0, -.06, .142])), rot: PI, style: 'breaker', label: '霓虹招牌的電源', on: true, onChange: on => { blade.set?.(on); if (!on) G.ui.caption('整面牆暗了一截。街對面，有人抬起頭。'); } });
}

function posters(z) {
  const n0 = z.lights.length, P = [['tide', -5.15, 1], ['tide', 5.15, 1], ['redumb', -7.0, 0], ['nightcar', 7.0, 0]]; for (const [film, x, big] of P) { X.posterFrame(z, { film, at: [x, 2.12, F + .05], w: big ? .98 : .86, h: big ? 1.42 : 1.24, lit: true, circuit: 'front' }); } share(z, z.lights.slice(n0));
  z.look({ id: 'theatre.shell.posterW', at: [-5.15, 2.12, F + .12], size: [1, 1.44, .08], label: '《潮汐以南》海報', text: ['玻璃框裡的海報是新的。「高啟明　作品」那一行，比片名還亮。', '框的下緣塞著一朵被雨打濕的白花。'] }); z.look({ id: 'theatre.shell.posterE', at: [5.15, 2.12, F + .12], size: [1, 1.44, .08], label: '《潮汐以南》海報', text: ['同一張海報。這一張的右下角重貼過，邊緣翹了起來。'] });
  { const b = z.at([-4.93, 1.36, F + .12]); for (let i = 0; i < 9; i++) { const a = i * 2.4; b.sphere({ c: [Math.cos(a) * .02 * (i % 3), .02 + (i % 2) * .008, Math.sin(a) * .012], r: .018, seg: 7, scale: [1, .5, .8], mat: K.flat('#e9e6da', .8) }); } b.cyl({ c: [.0, -.04, 0], r: .003, h: .1, seg: 5, rot: [0, 0, .4], mat: K.flat('#40583a') }); }
  z.reading({ id: 'theatre.shell.times', at: [3.36, 1.62, F + .3], title: '放映時刻', style: 'card', build: b => pinned(b, .36, .5, sheet('times', 540, 750, (x, w, h) => { x.fillStyle = '#16302e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b566'; x.lineWidth = 6; x.strokeRect(18, 18, w - 36, h - 36); print(x, '放映時刻', w / 2, 84, 62, { c: '#e6c98c', w: 800 }); [['十一月十六日', 170, 40], ['晚　七時四十分', 250, 48], ['《潮汐以南》', 340, 58], ['首映　全院滿座', 420, 42], ['十七日起', 530, 40], ['每日三場', 600, 48]].forEach(([s, y, q]) => print(x, s, w / 2, y, q, { c: '#efe3c2' })); }), { frame: K.gold }), pages: ['<p class="big">放映時刻</p><p>十一月十六日　晚七時四十分<br>《潮汐以南》首映　全院滿座</p><p>十七日起　每日三場</p><p class="hand">「十七日起」下面的場次還沒有填。粉筆擱在框邊，已經濕了。</p>'] });
  z.look({ id: 'theatre.shell.newspaper', at: [-3.36, .16, F + .5], size: [.4, .12, .3], label: '淋濕的報紙', text: ['頭版被踩了一腳。「潮汐以南　今晚首映」。沈月白的名字印錯了一個字，月日。'] }); { const b = z.at([-3.36, .012, F + .52], .5); b.box({ c: [0, .006, 0], size: [.36, .014, .26], mat: K.flat('#a39c88', .7), bevel: .004, seg: 1 }); }
}

/* 側牆與後牆：壁柱、封死的窗、褪色的牆面字、管線 */
function sides(z) {
  for (const s of [-1, 1]) {
    const x = s * 14.15, B = z.at([x, 0, 0], s * PI / 2), u = q => s > 0 ? -q : q; // 局部 +z 朝外；沿牆座標 = u(z)
    for (const [a, b, h] of [[-19, -7, ROOF1], [-49.5, -19, ROOF2], [-56, -49.5, ROOF3]]) { const c = u((a + b) / 2); B.box({ c: [c, h - .22, .04], size: [b - a, .28, .08], mat: M.band, skip: ['nz'] }); if (h > 4) B.box({ c: [c, 4.5, .025], size: [b - a, .16, .05], mat: M.band, skip: ['nz'] }); }
    const door = s > 0 ? [-33, .75] : [-53.5, .7]; for (const [a, b] of [[-56, door[0] - door[1]], [door[0] + door[1], -7]]) B.box({ c: [u((a + b) / 2), .28, .03], size: [b - a, .56, .06], mat: M.band, skip: ['nz'] });
    for (const q of [-19, -24.8, -30.9 + (s > 0 ? 0 : -1.1), -36.7, -42.5 + (s > 0 ? 0 : -.0), -49.5]) { if (s < 0 && Math.abs(q + 30) < .7) continue; B.box({ at: [u(q), 0, .08], size: [.6, q > -20 ? ROOF1 : ROOF2 - .36, .16], mat: M.brick, skip: ['nz', 'ny'] }); }
    // 用磚封死的舊窗
    for (const q of [-21.9, -27.8, -39.6, -46]) { if (s > 0 && q === -39.6) continue; B.box({ c: [u(q), 5.9, .012], size: [1.3, 1.8, .024], mat: ['brick', { color: '#5a4238' }], skip: ['nz'] }); B.box({ c: [u(q), 4.95, .06], size: [1.6, .12, .14], mat: M.band, skip: ['nz'] }); B.box({ c: [u(q), 6.88, .04], size: [1.6, .16, .08], mat: M.band, skip: ['nz'] }); }
    for (const q of s > 0 ? [-13.9, -25.6, -41.4] : [-13.2, -26, -38.8]) X.drainpipe(z, { at: [x + s * .02, 0, q], rot: s * PI / 2, h: q > -19 ? 8 : 9.1, elbow: true });
  }
  // 東牆：電影廣告的褪色大字；側門燈；通風口
  const ghost = (key, w, h, draw) => sheet(key, Math.round(w * 110), Math.round(h * 110), (x, a, b) => { x.clearRect(0, 0, a, b); draw(x, a, b); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { x.globalAlpha = Math.random() * .5; const r = 2 + Math.random() * 14; x.fillRect(Math.random() * a, Math.random() * b, r * 2.4, r * .5); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }, { blend: true, rough: .95 });
  z.plane({ c: [14.156, 6.9, -41.4 + 3.4], size: [5.4, 2.2], rot: PI / 2, mat: ghost('ghostE', 5.4, 2.2, (x, w, h) => { print(x, '銀星大戲院', w / 2, h * .36, h * .36, { c: 'rgba(226,212,178,.62)', w: 900 }); print(x, '冷氣開放　國語巨片', w / 2, h * .76, h * .17, { c: 'rgba(226,212,178,.5)', w: 700 }); }) });
  z.plane({ c: [-14.156, 6.6, -34.4], size: [4.6, 2.6], rot: -PI / 2, mat: ghost('ghostW', 4.6, 2.6, (x, w, h) => { print(x, '海燕牌', w / 2, h * .3, h * .3, { c: 'rgba(214,190,140,.6)', w: 900 }); print(x, '香煙　提神', w / 2, h * .7, h * .22, { c: 'rgba(214,190,140,.5)', w: 700 }); }) });
  // 放映間窗外：窗台、雨遮、空調管
  { const B = z.at([14.15, 6.3, -16.5], PI / 2); B.box({ c: [0, -.82, .1], size: [2.6, .1, .24], mat: M.cap, skip: ['nz'] }); B.box({ c: [0, .84, .06], size: [2.5, .16, .12], mat: M.band, skip: ['nz'] }); for (const s of [-1, 1]) B.box({ c: [s * 1.17, 0, .04], size: [.14, 1.6, .08], mat: M.band, skip: ['nz'] }); }
  for (const [s, q] of [[1, -10.6], [-1, -10.6]]) { const B = z.at([s * 14.15, 6.4, q], s * PI / 2); B.box({ c: [0, -1.22, .1], size: [1.8, .1, .22], mat: M.cap, skip: ['nz'] }); B.box({ c: [0, 1.24, .06], size: [1.7, .16, .12], mat: M.band, skip: ['nz'] }); }
  { const B = z.at([-14.15, 6.25, -16.2], -PI / 2); B.box({ c: [0, -.72, .08], size: [1.5, .1, .18], mat: M.cap, skip: ['nz'] }); B.box({ c: [0, .73, .05], size: [1.44, .14, .1], mat: M.band, skip: ['nz'] }); for (let i = 0; i < 6; i++) B.cyl({ c: [-.5 + i * .2, 0, .06], r: .01, h: 1.34, seg: 6, mat: M.iron }); }
  // 放映間的排煙管，沿外牆上到屋頂
  z.box({ c: [14.3, 7.6, -14.95], size: [.3, .34, .34], mat: M.tin }); z.cyl({ at: [14.32, 7.4, -14.95], r: .13, h: 2.7, seg: 18, mat: M.tin }); z.cyl({ at: [14.32, 10.1, -14.95], r: .2, r2: .06, h: .18, seg: 18, mat: M.tin }); for (const y of [8.0, 9.2]) z.box({ c: [14.2, y, -14.95], size: [.2, .04, .34], mat: M.iron });
  // 東側門與後門：門框、燈、門牌
  const door = (at, rot, w, h, name) => { const B = z.at(at, rot); for (const s of [-1, 1]) B.box({ at: [s * (w / 2 + .09), 0, .04], size: [.18, h + .18, .08], mat: M.band, skip: ['nz'] }); B.box({ at: [0, h, .05], size: [w + .36, .22, .1], mat: M.band, skip: ['nz'] }); B.box({ at: [0, 0, .16], size: [w + .5, .1, .32], mat: M.cap }); B.solid({ at: [0, 0, .16], size: [w + .5, .1, .32] }); B.plane({ c: [w / 2 + .5, 1.7, .004], size: [.34, .16], mat: plate('door' + name, [[name, .54, 64]], { w: 420, h: 196, bg: '#22302d', fg: '#d9c698' }) }); };
  door([14.15, 0, -33], PI / 2, 1, 2.1, '太平門'); door([12, 0, -56.15], PI, 1, 2.1, '工作人員');
  X.lamp(z, { at: [14.16, 2.85, -33], rot: PI / 2, style: 'wall', intensity: 11, distance: 8, circuit: 'front' }); X.lamp(z, { at: [12, 2.85, -56.16], rot: PI, style: 'wall', intensity: 11, distance: 8, circuit: 'back' });
  // 後牆窗框、排水管、送貨告示
  for (const o of REAR) { const B = z.at([o.c[0], o.c[1], -56.15], PI); B.box({ c: [0, -o.h / 2 - .05, .07], size: [o.w + .3, .1, .16], mat: M.cap, skip: ['nz'] }); B.box({ c: [0, o.h / 2 + .06, .04], size: [o.w + .3, .12, .08], mat: M.band, skip: ['nz'] }); for (let i = 0; i <= Math.round(o.w / .17); i++) B.cyl({ c: [-o.w / 2 + i * o.w / Math.round(o.w / .17), 0, .05], r: .009, h: o.h, seg: 6, mat: M.iron }); }
  { const B = z.at([0, 0, -56.15], PI); B.box({ c: [-6.0 + 1.0, .28, .03], size: [15.6, .56, .06], mat: M.band, skip: ['nz'] }); } X.drainpipe(z, { at: [-13.2, 0, -56.17], rot: PI, h: 3.6 }); X.drainpipe(z, { at: [6.2, 0, -56.17], rot: PI, h: 3.6 });
  // 後高牆上的防火梯殘架與大字
  z.plane({ c: [-6, 7.2, -49.656], size: [5.6, 2.2], rot: PI, mat: ghost('ghostN', 5.6, 2.2, (x, w, h) => { print(x, '銀　星', w / 2, h * .52, h * .74, { c: 'rgba(226,212,178,.5)', w: 900 }); }) }); for (const x of [4, 9.6]) z.box({ c: [x, 6.4, -49.66], size: [1.2, 1.5, .03], mat: ['brick', { color: '#5a4238' }] });
}

/* 屋頂：前段屋面、女兒牆、從後段下來的鐵梯 */
function roofs(z) {
  z.floor({ rect: [-14, -19, 14, -7.1], y: ROOF1, t: .15, mat: M.tar, surface: 'wet' }); z.roof(-14, -19, 14, -7, ROOF1); z.floor({ rect: [-14, N, 14, -49.6], y: ROOF3 - .02, t: .16, mat: M.tar, surface: 'wet' }); z.roof(-14, N, 14, -49.5, ROOF3);
  const par = (a, b, y, h) => X.parapet(z, { from: a, to: b, y, h, t: .28, mat: ['plasterworn', { color: '#77756b' }] }); for (const s of [-1, 1]) par([s * 14, -7.1], [s * 14, -18.86], ROOF1, .9);
  par([14, -19], [14, -49.6], ROOF2, .9); for (const [a, b] of [[-19, -29.5], [-30.5, -43.2], [-44.8, -49.6]]) par([-14, a], [-14, b], ROOF2, .9); par([-14, -49.5], [14, -49.5], ROOF2, .9);
  for (const [a, b] of [[[-14, -49.7], [-14, -56]], [[14, -49.7], [14, -56]], [[-14, -56], [14, -56]]]) X.parapet(z, { from: a, to: b, y: ROOF3 - .04, h: .32, t: .26, mat: ['plasterworn', { color: '#77756b' }] });
  z.box({ c: [-8.7, ROOF2 + .02, -18.94], size: [10.2, .06, .3], mat: M.cap }); z.box({ c: [6, ROOF2 + .02, -18.94], size: [16, .06, .3], mat: M.cap });
  // 鐵梯：前段（8.3）上後段（9.5）
  z.stairs({ from: [-2.8, ROOF1, -16.9], to: [-2.8, ROOF2, -18.86], width: 1.1, mat: ['metal', { color: '#4a5052' }], side: M.iron, rail: 'both', railMat: ['metal', { color: '#4a5052' }] });
  // 正面招牌背後的角鋼架
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { z.tube({ points: [[x, ROOF1, -8.5], [x, 9.3, -7.8], [x, 10.05, -7.16]], r: .025, seg: 6, steps: 2, mat: M.iron }); z.box({ at: [x, ROOF1, -8.5], size: [.22, .05, .22], mat: M.cap }); } z.box({ c: [0, 9.0, -8.0], size: [7.6, .04, .04], mat: M.iron });
  X.ventilator(z, { at: [6.4, ROOF1, -11.6], r: .34, h: .95, speed: 1.6 }); X.ventilator(z, { at: [9.4, ROOF1, -15.4], r: .26, h: .8, speed: 2.4 }); X.skylight(z, { at: [-9.6, ROOF1, -11.6], w: 2, d: 1.4 }); X.antenna(z, { at: [11.6, ROOF1, -9.2], h: 2.4 });
  z.box({ at: [10.2, ROOF1, -12.4], size: [1.1, .72, .8], mat: M.tin, solid: true, bevel: .01, seg: 1 }); for (let i = 0; i < 9; i++) z.box({ c: [9.75 + i * .11, ROOF1 + .4, -11.99], size: [.05, .5, .02], mat: M.iron }); z.tube({ points: [[9.7, ROOF1 + .5, -12.6], [8.8, ROOF1 + .4, -12.9], [8.2, ROOF1 + .06, -13.2], [6.6, ROOF1 + .05, -13.4], [6.4, ROOF1 + .05, -11.9]], r: .05, seg: 10, steps: 40, mat: M.tin });
  for (const [x, q, w, d, s] of [[-4.4, -13.6, 2.2, 1.3, 1], [3.6, -15.2, 1.7, 1, 2], [8.3, -9.2, 1.4, .9, 3], [-11.2, -16.2, 1.5, 1, 4]]) X.puddle(z, { at: [x, ROOF1 + .004, q], w, d, seed: s });
  X.crate(z, { id: 'theatre.shell.roofcrate', at: [-10.8, ROOF1, -8.4], size: [.56, .42, .46], label: '舊字模箱', variant: 'plain' });
  // 換下來的招牌字：靠在女兒牆邊
  { const m = ['plain', { color: '#6e3a2c', rough: .55 }]; X.letters(z, { at: [-12.2, ROOF1 + .36, -7.36], rot: PI, text: '夜車', size: .66, depth: .06, mat: m }); }
  z.look({ id: 'theatre.shell.oldletters', at: [-12.2, ROOF1 + .36, -7.44], size: [1.5, .74, .2], rot: PI, label: '換下來的招牌字', text: ['「夜車」。海報換了好幾輪，沒有人把這兩個字搬下樓。', '字的背面用粉筆記著上架的日子，還有一個小小的「葉」。'] });
  z.look({ id: 'theatre.shell.roofbutts', at: [12.9, ROOF1 + .03, -11.0], size: [.4, .1, .4], label: '鐵罐', text: ['裝了半罐雨水的鳳梨罐，底下沉著十幾根海燕牌菸蒂。', '蹲在這裡，視線剛好越過矮牆，看得到旅社屋頂。'] }); z.cyl({ at: [12.9, ROOF1, -11.0], r: .042, h: .1, seg: 18, mat: ['metal', { color: '#a49a7e' }] });
  z.item({ id: 'theatre.shell.bulb', name: '換下來的跑馬燈泡', desc: '燈絲斷了。玻璃上有人用指甲油畫了一顆星。', take: false, at: [4.7, ROOF1 + .028, -7.5], rot: [PI / 2 - .2, 0, .6], build: b => { b.sphere({ c: [0, .012, 0], r: .03, seg: 20, mat: ['glass', { color: '#e8dcb4', opacity: .5 }] }); b.cyl({ c: [0, -.03, 0], r: .013, h: .03, seg: 14, mat: K.gold }); b.extrude({ shape: star(.011), depth: .001, at: [0, .012, .0298], mat: K.flat('#c23a34', .3) }); } });
  // 屋頂遠處的微光
  z.light({ at: [0, ROOF1 + 1.7, -9.6], color: '#ffb36a', intensity: 5, distance: 9, circuit: 'front', priority: .6 });
}

/* 室內沒被畫出來的時候，窗內補一層暖光 */
function glow(z) {
  const paneM = (key, a, b, k) => sheet('pane' + key, 128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(60,14,14,.72)'; if (key === 'foyer') { x.fillRect(0, 0, 26, h); x.fillRect(w - 26, 0, 26, h); x.fillRect(0, 0, w, 22); } for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(40,24,10,.12)'; x.fillRect(0, h * .55 + i * 22, w, 10); } }, { glow: k });
  const m = { lobby: paneM('lobby', '#c98f4c', '#8a5a30', .8), foyer: paneM('foyer', '#d9a25a', '#8f5a30', .8), booth: paneM('booth', '#dcb06a', '#a57a44', .95), cctv: paneM('cctv', '#39464a', '#20292c', .5) };
  for (const id of Object.keys(m)) backdrop(z, id, n => { for (const o of WINDOWS.filter(o => o.zone === id)) { const r = o.side === 's' ? 0 : o.side === 'e' ? PI / 2 : -PI / 2, B = n.at(o.c, r); B.plane({ c: [0, 0, -.2], size: [o.w + .3, o.h + .3], mat: m[id] }); B.box({ c: [0, 0, -.1], size: [.05, o.h, .05], mat: K.walnut }); for (const y of [-.25, .1]) B.box({ c: [0, y * o.h, -.1], size: [o.w, .05, .05], mat: K.walnut }); } });
}
