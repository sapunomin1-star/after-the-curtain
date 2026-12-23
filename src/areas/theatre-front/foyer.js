// 二樓：休息廊。挑空欄杆、大吊燈、沙發區、圓形絨椅、鋼琴、劇照牆、陳列櫃。
import { ZONES } from '../../world/layout.js';
import { I, ctx, ware, fedora } from '../../props/interior.js';
import { sitSpot } from '../../props/interior/seats.js';
import { X } from '../../props/exterior.js';
import { MODELS } from '../../props/models.js';
import { THREE, G, area, finish, share, panel, K, PI, TAU, GLOW, IN, H2 as Y, WINDOWS, star, along, dado, cornice, pilaster, fanSconce, ceilingLamp, sheet, flat, pinned, plate, holes, programme, paperBase, hand, print } from './common.js';

const W = v => v.toArray(), C = 8.05;
/** 高啟明此刻是否在經理室 */
export const gaoIn = () => { try { const n = G.npcs?.get?.('gao'); return !!n && !n.gone && n.zone === 'office'; } catch { return false; } };

export function foyer(T) {
  const z = area(ZONES.foyer); z.circuit = 'front'; T.foyer = z;
  z.floor({ rect: [-13.85, -14.5, 13.85, -7.15], y: Y, t: .3, mat: K.carpet, under: K.ceil, holes: [[-4.6, -12.1, 4.6, -7], [-14, -14.35, -11.6, -8.4], [11.6, -14.35, 14, -8.4]] });
  z.wall({ from: [-14, -7.075], to: [14, -7.075], y: Y, h: 3.6, t: .15, mat: K.teal, openings: holes('s', 'foyer', -14, Y) }); for (const [s, k] of [[-1, 'w'], [1, 'e']]) z.wall({ from: [s * 13.925, -14.5], to: [s * 13.925, -7], y: Y, h: 3.6, t: .15, mat: K.teal, openings: holes(k, 'foyer', -14.5, Y) });
  z.wall({ from: [-14, -14.425], to: [14, -14.425], y: Y, h: 3.6, t: .15, mat: K.teal, openings: [[-10, .95], [-5.5, .95], [1, .95]].map(([x, w]) => ({ at: x + 14, w, h: 2.1, y: 0 })) }); z.ceiling({ rect: [-13.9, -14.45, 13.9, -7.1], y: C, t: .08, mat: K.ceil });
  windows(z); voidEdge(z); trim(z); doors(z); T.chandelier = lights(z); sofas(z); east(z); stills(z);
  z.nav({ 'fy.w1': [-10.4, Y, -7.95], 'fy.w2': [-10.1, Y, -11.2], 'fy.w3': [-7.1, Y, -11.3], 'fy.w4': [-7.4, Y, -13.4], 'fy.m1': [-2.4, Y, -13.35], 'fy.e2': [10.4, Y, -13.35], 'fy.e1': [10.5, Y, -7.95], 'fy.e3': [6.6, Y, -13.35], 'fy.e4': [9.62, Y, -10.4], 'fy.e5': [9.62, Y, -12.1], 'fy.sw1': [-12.7, Y, -8.15], 'fy.se1': [12.7, Y, -8.15] },
    [['lb.sw0', 'fy.sw1'], ['lb.se0', 'fy.se1'], ['fy.sw1', 'foyer.stairW'], ['fy.se1', 'foyer.stairE'], ['foyer.stairW', 'fy.w1'], ['fy.w1', 'fy.w2'], ['fy.w2', 'foyer.cctv'], ['fy.w2', 'fy.w3'], ['fy.w3', 'foyer.sofa'], ['fy.w3', 'foyer.sofa2'], ['fy.w3', 'fy.w4'], ['fy.w4', 'foyer.cctv'], ['fy.w4', 'foyer.office'], ['foyer.office', 'fy.m1'], ['fy.m1', 'foyer.booth'], ['foyer.booth', 'fy.e3'], ['fy.e3', 'fy.e2'], ['fy.e2', 'fy.e5'], ['fy.e5', 'fy.e4'], ['fy.e4', 'fy.e1'], ['fy.e1', 'foyer.stairE']]);
  finish(z); return z;
}

function windows(z) {
  for (const o of WINDOWS.filter(o => o.zone === 'foyer')) {
    const rot = o.side === 's' ? 0 : o.side === 'e' ? PI / 2 : -PI / 2; z.window({ c: o.c, w: o.w, h: o.h, rot, panes: [3, 4], frame: K.bronze, depth: .16 });
    const B = z.at(o.c, rot + PI), d = .15; for (const s of [-1, 1]) B.box({ c: [s * (o.w / 2 + .07), 0, d + .02], size: [.14, o.h + .3, .04], mat: K.walnut, skip: ['nz'] }); B.box({ c: [0, o.h / 2 + .1, d + .03], size: [o.w + .36, .2, .06], mat: K.walnut, skip: ['nz'] }); B.box({ c: [0, o.h / 2 + .1, d + .062], size: [o.w + .1, .02, .008], mat: K.gold }); B.box({ c: [0, -o.h / 2 - .02, d + .06], size: [o.w + .3, .05, .16], mat: K.creamMarble, bevel: .008, seg: 1 });
  }
  for (const [x, id] of [[-9.4, 'a'], [-6.6, 'b'], [6.6, 'c'], [9.4, 'd']]) I.curtains(z, { id: 'foyer.curtain.' + id, at: [x, 7.86, IN.s], rot: PI, w: 1.9, h: 2.85, kind: 'velvet', color: '#6d1a1f', valance: true, open: true });
  for (const x of [-12.7, -3, 0, 3, 12.7]) { const B = z.at([x, 7.86, IN.s], PI); B.box({ c: [0, .02, .08], size: [2, .28, .14], mat: K.red, bevel: .02 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.cyl({ c: [s * (.98 - i * .07), -1.42, .08 + (i % 2) * .03], r: .05, r2: .04, h: 2.86, seg: 8, mat: K.red }); }
}

/** 挑空四周：樓板收邊與裝飾藝術欄杆 */
function voidEdge(z) {
  const cove = z.glowMat('#ffc987', .9); z.light({ at: [0, 4.4, -9.6], intensity: 0, distance: 1, priority: 0, mats: [cove] });
  const rail = (a, b, inward) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), B = z.at([(a[0] + b[0]) / 2, Y, (a[1] + b[1]) / 2], Math.atan2(-dz, dx)), s = inward, n = Math.round(L / .13), h = 1.02;
    B.box({ c: [0, -.14, s * .03], size: [L + .1, .42, .1], mat: K.cream }); B.box({ c: [0, -.34, s * .07], size: [L + .16, .06, .1], mat: K.cream }); for (const y of [-.02, -.24]) B.box({ c: [0, y, s * .083], size: [L + .1, .018, .008], mat: K.gold }); B.box({ c: [0, -.3, s * .125], size: [L + .1, .02, .02], mat: cove });
    B.box({ at: [0, 0, 0], size: [L + .1, .08, .14], mat: K.darkMarble }); B.box({ c: [0, h, 0], size: [L + .1, .06, .11], mat: K.walnut, bevel: .02 }); B.box({ c: [0, h - .06, 0], size: [L, .025, .035], mat: K.gold }); B.box({ c: [0, .15, 0], size: [L, .025, .035], mat: K.gold }); B.box({ c: [0, .78, 0], size: [L, .018, .025], mat: K.gold });
    for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n; B.box({ c: [x, .52, 0], size: [i % 2 ? .012 : .02, .74, .02], mat: K.gold }); } const p = Math.max(1, Math.round(L / 1.55)); for (let i = 0; i <= p; i++) { const x = -L / 2 + i * L / p; B.box({ at: [x, 0, 0], size: [.12, h + .05, .14], mat: K.walnut, bevel: .006, seg: 1 }); B.box({ c: [x, h + .08, 0], size: [.16, .04, .17], mat: K.gold, bevel: .008, seg: 1 }); if (i < p) { const q = x + L / p / 2; B.torus({ c: [q, .47, 0], r: .19, t: .012, seg: 6, steps: 32, mat: K.gold }); B.extrude({ shape: star(.15), depth: .02, at: [q, .47, -.01], mat: K.gold }); } }
    B.solid({ c: [0, h / 2 + .03, 0], size: [L + .1, h + .1, .13], surface: 'metal' });
  };
  rail([-4.6, IN.s], [-4.6, -12.1], 1); rail([4.6, -12.1], [4.6, IN.s], 1); rail([4.6, -12.1], [-4.6, -12.1], -1);
  for (const s of [-1, 1]) { rail([s * 11.6, -14.35], [s * 11.6, -8.42], s * -1 * -1); }
}

function trim(z) {
  const D = { y: Y, h: 1, base: K.ebony }; dado(z, [-11.6, IN.fn], [13.85, IN.fn], { ...D, skip: [[1.02, 2.18], [5.52, 6.68], [12.02, 13.18]] }); dado(z, [13.85, IN.s], [4.6, IN.s], { ...D, h: .72, skip: [] }); dado(z, [-4.6, IN.s], [-13.85, IN.s], { ...D, h: .72 });
  for (const s of [-1, 1]) dado(z, s > 0 ? [13.85, -8.4] : [-13.85, IN.s], s > 0 ? [13.85, IN.s] : [-13.85, -8.4], { ...D, h: .72 });
  cornice(z, [-13.85, IN.fn], [13.85, IN.fn], C, { h: .3, d: .26 }); cornice(z, [13.85, IN.s], [-13.85, IN.s], C, { h: .3, d: .26 }); cornice(z, [-13.85, IN.s], [-13.85, IN.fn], C, { h: .3, d: .26 }); cornice(z, [13.85, IN.fn], [13.85, IN.s], C, { h: .3, d: .26 });
  for (const x of [-11.05, -8, -4.8, -1.5, 1.5, 4.8, 8, 11.05]) pilaster(z, [x, Y, IN.s], PI, C - Y - .28, { w: .36 }); for (const x of [-7.75, -3.2, 3.3, 8.2]) pilaster(z, [x, Y, IN.fn], 0, C - Y - .28, { w: .36 });
  // 天花：同心圓石膏線與放射銅線
  const g = (r0, r1, y, m) => z.geom(new THREE.RingGeometry(r0, r1, 72), m, { c: [0, y, -9.6], rot: [PI / 2, 0, 0], uv: 1 }); for (const [r, h] of [[2.35, .07], [1.85, .1], [1.3, .13]]) { z.cyl({ c: [0, C - h / 2, -9.6], r, h, seg: 72, mat: K.cream }); g(r - .1, r - .04, C - h - .002, K.gold); } for (let i = 0; i < 24; i++) { const a = i * TAU / 24; z.box({ c: [Math.sin(a) * .85, C - .134, -9.6 + Math.cos(a) * .85], size: [.018, .008, .72], rot: a, mat: K.gold }); }
  for (const x of [-9.2, 9.2]) { z.box({ c: [x, C - .03, -11], size: [4, .06, 3.2], mat: K.cream }); z.box({ c: [x, C - .062, -11], size: [3.7, .008, 2.9], mat: K.gold }); z.box({ c: [x, C - .067, -11], size: [3.62, .01, 2.82], mat: K.ceil }); }
}

function doors(z) {
  const sur = (x, name, sub, key) => { const B = z.at([x, Y, IN.fn]); for (const s of [-1, 1]) { B.box({ at: [s * .56, 0, .03], size: [.16, 2.22, .06], mat: K.walnut, skip: ['nz'] }); B.box({ c: [s * .49, 1.1, .062], size: [.012, 2.1, .006], mat: K.gold }); } B.box({ c: [0, 2.2, .04], size: [1.36, .2, .08], mat: K.walnut, skip: ['nz'] }); B.box({ c: [0, 2.32, .05], size: [1.46, .04, .12], mat: K.gold, skip: ['nz'] }); B.plane({ c: [0, 2.2, .082], size: [.8, .15], mat: plate(key, [[name, sub ? .4 : .54, sub ? 58 : 76, { ls: 16 }], ...(sub ? [[sub, .8, 26, { w: 500 }]] : [])], { w: 800, h: 150, border: false }) }); };
  sur(-10, '監視器控制室', '閒人勿入', 'dcctv'); sur(-5.5, '經　理　室', '', 'doffice'); sur(1, '放　映　間', '嚴禁煙火', 'dbooth');
  z.door({ id: 'cctv.door', at: [-10, Y, -14.5], style: 'metal', mat: K.flat('#4e5f5a', .5), depth: .34, label: '監視器控制室的門', lock: { msg: '門上裝著按鍵鎖。沒有鑰匙孔。' }, handle: 'lever', trim: K.ebony });
  z.door({ id: 'office.door', at: [-5.5, Y, -14.5], label: '經理室的門', depth: .34, color: '#5a2a18', trim: K.ebony, lock: { key: 'officekey', when: () => !gaoIn(), msg: '經理室鎖著。門縫下沒有光。', unlocked: '備用鑰匙轉了兩圈，門開了。' } });
  z.door({ id: 'booth.door', at: [1, Y, -14.5], style: 'metal', mat: K.flat('#5a4a3c', .55), depth: .34, label: '放映間的門', lock: { key: 'boothkey', msg: () => G.state.flag('luDoor') ? '鎖著。陸川後來才鎖上的。' : '放映間鎖著。裡面有機器空轉的聲音。', unlocked: '銅鑰匙轉動時，圈上的膠片輕輕刮著門板。' }, handle: 'lever', trim: K.ebony });
  G.puzzles.keypad(z, { id: 'cctv', at: [-10.86, Y + 1.18, IN.fn + .037], rot: 0, code: '1928', door: 'cctv.door' });
}

function lights(z) {
  const ch = X.chandelier(z, { at: [0, C - .13, -9.6], r: 1.15, drop: 2.1, tiers: 3, circuit: 'front', intensity: 58 }); if (ch.light) { ch.light.distance = 20; ch.light.priority = 1.4; }
  z.light({ kind: 'spot', at: [0, C - .3, -9.9], dir: [0, -1, -.16], angle: 1.02, penumbra: .9, intensity: 90, distance: 16, color: '#ffd9a0', shadow: true, circuit: 'front', priority: 1.3 });
  const wall = [[-8, PI], [8, PI], [-4.8, PI], [4.8, PI]].map(([x, r]) => fanSconce(z, [x, Y + 1.95, IN.s - .1], r, { intensity: 7, distance: 6 })); wall.push(...[-7.75, 3.3, 8.2].map(x => fanSconce(z, [x, Y + 1.95, IN.fn + .1], 0, { intensity: 8, distance: 6.5 })));
  const top = [ceilingLamp(z, [-9.2, C - .07, -11], { r: .4, intensity: 18, distance: 9 }), ceilingLamp(z, [9.2, C - .07, -11], { r: .4, intensity: 18, distance: 9 })];
  share(z, wall); share(z, top);
  const B = z.at([-3.2, Y + 1.28, IN.fn + .092]); B.box({ c: [0, 0, .003], size: [.24, .16, .006], mat: K.gold, bevel: .002, seg: 1 }); [['chand', -.07, '大吊燈', [ch.light].filter(Boolean)], ['wall', 0, '休息廊壁燈', wall], ['top', .07, '休息廊頂燈', top]].forEach(([k, x, label, l]) => z.toggle({ id: 'foyer.sw.' + k, at: W(B.world([x, 0, .006])), label, lights: l })); return ch.light;
}

function sofas(z) {
  // 高啟明（西側、面東）與趙子衡（東側、面西）談話的位子。錨點在椅子前方
  I.rug(z, { at: [-6.8, Y + .002, -9.1], w: 3.9, d: 2.7, kind: 'deco' });
  I.armchair(z, { at: [-8.36, Y, -9.4], rot: PI / 2, kind: 'velvet', color: '#6a1d22', sit: 'foyer.seatW' }); I.armchair(z, { at: [-5.24, Y, -9.2], rot: -PI / 2, kind: 'velvet', color: '#6a1d22', sit: 'foyer.seatE' }); I.sofa(z, { id: 'foyer.sofa', at: [-6.8, Y, -7.62], rot: PI, seats: 3, kind: 'velvet', color: '#6a1d22', lift: true, sit: 'foyer.seatS' });
  const t = I.coffeeTable(z, { at: [-6.8, Y, -8.42], rack: true }), top = p => t.on ? t.on(...p) : [-6.8 + p[0], Y + .42, -8.42 + p[1]];
  const at = (x, q, up = 0) => { const p = top([x, q]); return [p[0], p[1] + up, p[2]]; };
  z.item({ id: 'foyer.glasscup', name: MODELS.glasscup.name, item: 'glasscup', desc: '西側這一只。杯底還有一口酒，杯身上的指印很完整。', at: at(-.3, -.08, MODELS.glasscup.rest), build: MODELS.glasscup.build, inspect: { rot: MODELS.glasscup.rot }, tools: { magnifier: '四根手指，一截空白。食指那一段，像是隔著什麼東西握的。' } });
  z.item({ id: 'foyer.glass2', name: '另一只威士忌杯', desc: '東側這一只，喝得一滴不剩。杯底黏著菸灰。', take: false, at: at(.32, -.05, .045), build: b => ware.glass(b, 0, -.045, 0, { kind: 'tumbler' }) });
  I.bottle(z, { at: at(.02, .1), kind: 'whisky', level: .55 }); I.ashtray(z, { at: at(.18, .12), butts: 5 }); z.look({ id: 'foyer.ashtray', at: at(.18, .12, .03), size: [.16, .08, .16], label: '菸灰缸', text: ['兩種菸蒂。海燕牌的抽到只剩濾嘴，進口的只抽了三分之一。', '灰是溫的。'] });
  z.item({ id: 'foyer.coaster', name: '紙杯墊', desc: '被水浸得起皺，背面有鉛筆字。', take: false, at: at(-.3, .12, .004), rot: [0, .4, 0], build: b => { b.cyl({ c: [0, 0, 0], r: .046, h: .003, seg: 32, mat: K.flat('#d9c9a0', .9) }); b.geom(new THREE.CircleGeometry(.0455, 32), sheet('coast', 256, 256, (x, w, h) => { x.fillStyle = '#cdbb8c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a221c'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, 108, 0, 7); x.stroke(); print(x, '銀星', w / 2, h / 2, 76, { c: '#7a221c', w: 800 }); }), { c: [0, .0017, 0], rot: [-PI / 2, 0, 0], uv: 'keep' }); b.geom(new THREE.CircleGeometry(.0455, 32), sheet('coastb', 256, 256, (x, w, h) => { x.fillStyle = '#d6c69a'; x.fillRect(0, 0, w, h); hand(x, '01', 60, 110, 62, { c: '#3a3630' }); hand(x, '05', 140, 170, 74, { c: '#3a3630' }); x.strokeStyle = '#3a3630'; x.lineWidth = 5; x.beginPath(); x.moveTo(48, 118); x.lineTo(124, 96); x.stroke(); }), { c: [0, -.0017, 0], rot: [PI / 2, 0, 0], uv: 'keep' }); }, onTake: () => G.story.note('休息廊茶几上的杯墊，背面鉛筆寫著「01」，劃掉，改成「05」。', { src: '二樓休息廊', id: 'foyer.coaster' }) });
  z.reading({ id: 'foyer.magazine', at: at(.02, -.14, .008), rot: .2, title: '霧港影訊', style: 'news', build: b => { b.box({ c: [0, 0, 0], size: [.21, .012, .28], mat: ['paper'] }); b.plane({ c: [0, .0063, 0], size: [.208, .278], rot: [-PI / 2, 0, 0], mat: sheet('mag', 420, 560, (x, w, h) => { x.fillStyle = '#b8462f'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8d6a6'; x.fillRect(24, 130, w - 48, h - 160); print(x, '霧港影訊', w / 2, 70, 78, { c: '#f0e2b8', w: 900 }); x.fillStyle = '#33403f'; x.beginPath(); x.ellipse(w / 2, 330, 92, 120, 0, 0, 7); x.fill(); print(x, '高啟明：我拍的不是電影，是霧港', w / 2, h - 60, 24, { c: '#33261c' }); }) }); }, pages: ['<h3>高啟明專訪</h3><p>問：您身兼製片與導演，如何分配時間？</p><p>答：導演是眼睛，製片是腳。我兩樣都有。</p><p>問：聽說片場的分鏡都由場記整理？</p><p>答：場記很能幹。字也寫得漂亮。</p><p class="hand">「字也寫得漂亮」這一句，被原子筆劃了兩道。</p>'] });
  I.tableLamp(z, { id: 'foyer.lampW', at: [-8.55, Y + .6, -8.25], style: 'silk', circuit: 'front', intensity: 7 }); I.sideTable(z, { at: [-8.55, Y, -8.25] });
  // 椅子底下
  z.item({ id: 'foyer.flashbulb', name: '燒過的閃光燈泡', desc: '玻璃裡面一片焦藍。只能用一次的那種。', take: false, at: [-5.0, Y + .022, -8.62], rot: [0, .5, PI / 2], build: b => { b.sphere({ c: [0, .014, 0], r: .017, seg: 20, scale: [1, 1.2, 1], mat: ['glass', { color: '#6f86a8', opacity: .6 }] }); b.sphere({ c: [0, .012, 0], r: .011, seg: 12, mat: K.flat('#46566c', .5) }); b.cyl({ c: [0, -.014, 0], r: .0075, h: .02, seg: 16, mat: K.chrome }); } });
  X.reelRack && 0; I.plant(z, { at: [-11.05, Y, -13.85], kind: 'palm' });
}

function east(z) {
  // 圓形絨椅，中間一盆棕櫚
  { const c = [8.2, Y, -10.4], B = z.at(c); B.cyl({ at: [0, 0, 0], r: .84, h: .1, seg: 48, mat: K.ebony }); B.lathe({ at: [0, .1, 0], seg: 48, points: [[.001, 0], [.86, 0], [.9, .06], [.9, .24], [.86, .32], [.5, .34], [.42, .4], [.36, .82], [.38, .88], [.34, .9], [.001, .9]], mat: ['velvet', { color: '#6a1d22' }] }); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; B.sphere({ c: [Math.sin(a) * .66, .435, Math.cos(a) * .66], r: .012, seg: 8, mat: K.gold }); B.box({ c: [Math.sin(a) * .905, .25, Math.cos(a) * .905], size: [.02, .28, .012], rot: a, mat: K.gold }); } B.solid({ at: [0, 0, 0], size: [1.5, .44, 1.5], surface: 'carpet' }); B.solid({ at: [0, .4, 0], size: [.66, .6, .66], surface: 'carpet' }); I.plant(z, { at: [c[0], Y + .98, c[2]], kind: 'fern', solid: false }); for (const [k, a] of [['a', 0], ['b', PI * .66], ['c', -PI * .66]]) sitSpot(ctx(z, { at: c, rot: a }), 'foyer.round.' + k, [0, .6, .62], 0, { label: '圓形絨椅' }); }
  // 鋼琴：背靠挑空
  I.piano(z, { id: 'foyer.piano', at: [5.12, Y, -10.1], rot: PI / 2, music: false }); I.stool(z, { id: 'foyer.pianostool', at: [5.98, Y, -10.1], style: 'piano' });
  z.reading({ id: 'foyer.score', at: [5.13, Y + 1.312, -9.72], rot: PI / 2 + .3, title: '手抄琴譜', style: 'paper', build: b => flat(b, .22, .3, sheet('score', 440, 600, (x, w, h) => { paperBase(x, w, h, { c: '#ece1c2', seed: 27 }); hand(x, '晚安，霧港', w / 2, 60, 46, { a: 'center' }); x.strokeStyle = '#4a4034'; for (let r = 0; r < 6; r++) for (let l = 0; l < 5; l++) { x.lineWidth = 1.5; x.beginPath(); x.moveTo(30, 120 + r * 78 + l * 9); x.lineTo(w - 30, 120 + r * 78 + l * 9); x.stroke(); } x.fillStyle = '#231d18'; for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const y = 116 + r * 78 + ((i * 7 + r * 3) % 6) * 7; x.beginPath(); x.ellipse(60 + i * 40, y + 6, 7, 5, -.4, 0, 7); x.fill(); x.fillRect(65 + i * 40, y - 22, 2, 28); } })), pages: ['<p class="big">〈晚安，霧港〉</p><p>江曼妮抄。給月白墊場用。</p><p class="hand">這裡慢一點，等她走到燈下面。<br>謝幕的那一句，不用伴奏。</p>'] });
  // 文具桌
  const d = I.writingTable(z, { id: 'foyer.desk', at: [11.0, Y, -11.6], rot: -PI / 2, count: 1 }); I.bankerLamp(z, { id: 'foyer.desklamp', at: [11.05, Y + .75, -11.95], rot: -PI / 2, circuit: 'front', intensity: 5 }); I.papers(z, { at: [10.95, Y + .752, -11.45], rot: -PI / 2, n: 5, kind: 'letter' });
  if (d.drawers?.[0]) z.reading({ id: 'foyer.refund', parent: d.drawers[0].node, inside: d.drawers[0].id, at: [-.1, d.drawers[0].floor + .004, -.16], title: '一疊退票單', style: 'slip', build: b => { for (let i = 0; i < 3; i++) flat(b.at([i * .002, i * .003, i * -.003], i * .03), .16, .1, sheet('refund', 480, 300, (x, w, h) => { paperBase(x, w, h, { c: '#e6dab6', seed: 29 }); print(x, '退　票　單', w / 2, 56, 50, { c: '#7a221c' }); ['座　號', '金　額', '事　由'].forEach((s, k) => print(x, s, 40, 124 + k * 56, 32, { a: 'left' })); })); }, pages: ['<p>整疊都蓋好了章，一張也沒有發出去。</p><p>最上面那張的「事由」欄，已經替客人填好了：</p><p class="hand">女主角身體不適。</p><p class="sub">日期印的是今天，墨水卻是乾透的。</p>'] });
  I.chair(z, { id: 'foyer.deskchair', at: [10.45, Y, -10.72], rot: PI / 2 + .7, seat: 'leather', sit: 'foyer.desksit' });
  // 陳列櫃
  const S = I.glassCabinet(z, { id: 'foyer.cabinet', at: [5.9, Y, IN.fn + .3], circuit: 'front', light: true });
  z.item({ id: 'foyer.badge', name: '帶位員名牌', desc: '琺瑯掉了一角。', take: false, inside: 'foyer.cabinet.doorL', at: (p => [p[0], p[1] + .008, p[2]])(S.shelf(2, -.2, 0)), rot: [0, .2, 0], build: b => { b.box({ c: [0, 0, 0], size: [.09, .008, .036], mat: K.gold, bevel: .002, seg: 1 }); b.plane({ c: [0, .0043, 0], size: [.084, .03], rot: [-PI / 2, 0, 0], mat: plate('badge', [['帶位　07', .54, 90]], { w: 420, h: 150, bg: '#efe8d2', fg: '#1f3a4c' }) }); b.plane({ c: [0, -.0043, 0], size: [.084, .03], rot: [PI / 2, 0, 0], mat: plate('badgeb', [['沈 月 白', .54, 70, { f: 'kai', w: 500 }]], { w: 420, h: 150, bg: '#9a7a40', fg: '#3a2a14', border: false }) }); } });
  z.item({ id: 'foyer.firstticket', name: '開館第一張票', desc: '票根上印著「北塔放映室　一樓」。', take: false, inside: 'foyer.cabinet.doorR', at: (p => [p[0], p[1] + .003, p[2]])(S.shelf(2, .22, .02)), rot: [0, -.1, 0], build: b => flat(b, .13, .055, sheet('first', 650, 275, (x, w, h) => { paperBase(x, w, h, { c: '#dcc896', seed: 31, stain: 1.4 }); x.strokeStyle = '#1f3a34'; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28); print(x, '銀星大戲院', 210, 80, 58, { w: 800, c: '#1f3a34' }); print(x, '北塔放映室　一樓', 210, 150, 36, { c: '#1f3a34' }); print(x, '一九二八', 210, 214, 44, { c: '#8a2a20' }); print(x, '001', 540, 140, 96, { f: 'latin', c: '#8a2a20', w: 800 }); }), sheet('firstb', 650, 275, (x, w, h) => { paperBase(x, w, h, { c: '#d6c28e', seed: 33 }); hand(x, '遷館日撿到。北塔已封。', 40, 150, 44, { c: '#3a3024' }); })) });
  I.mantelClock(z, { at: S.shelf(3, .1, 0), stopped: [9, 40], style: 'carriage' }); X.reel(z, { at: S.shelf(1, -.2, 0), kind: 'grey' }); X.filmCan(z, { at: S.shelf(1, .22, 0), n: 2, label: '夜車' });
  // 被留下的東西
  fedora(z.at([9.05, Y + .44, -10.4], .5), 0, 0, 0, { color: '#4a4034' }); ware.cup(z.at([7.65, Y + .44, -10.0]), 0, 0, 0, { color: '#e6e0ce', fill: '#7a4a1e' });
  z.item({ id: 'foyer.balloon', name: '小孩畫的電影票', desc: '蠟筆畫的，摺在絨椅的縫裡。', take: false, at: [8.62, Y + .47, -9.86], rot: [.5, .7, .2], build: b => flat(b, .12, .06, sheet('kid', 480, 240, (x, w, h) => { x.fillStyle = '#ece3cc'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = '#b8462f'; x.strokeRect(20, 20, w - 40, h - 40); x.strokeStyle = '#2f5a78'; for (let i = 0; i < 3; i++) { x.beginPath(); for (let u = 0; u < 9; u++) x.lineTo(60 + u * 28, 150 + i * 18 + (u % 2) * 10); x.stroke(); } hand(x, '海', 330, 130, 120, { c: '#2f5a78' }); }), sheet('kidb', 480, 240, (x, w, h) => { x.fillStyle = '#e6dcc2'; x.fillRect(0, 0, w, h); hand(x, '最後一排', 60, 130, 76, { c: '#b8462f' }); })) });
  I.floorLamp(z, { id: 'foyer.floorlamp', at: [11.05, Y, -8.9], style: 'silk', circuit: 'front', intensity: 8 });
  z.look({ id: 'foyer.viewE', at: [13.85, 6.4, -10.6], size: [.1, 2.2, 1.4], range: 4.5, label: '東側的窗', text: ['隔著東巷，是海燕旅社的屋頂。矮牆的高度，剛好可以把手肘靠在上面。', '雨棚把巷子整條蓋住了。'] }); z.look({ id: 'foyer.viewS', at: [-9.4, 6.3, -7.12], size: [1.4, 2.2, .06], range: 2.4, label: '窗外', text: ['銀星街。計程車的燈在水裡拖得很長。', '對面藍月的霓虹閃了一下，又亮了。'] });
}

function stills(z) {
  // 1928 開館照：翻過來有字
  const old = sheet('p1928', 900, 640, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cbb98c'); g.addColorStop(.7, '#b7a273'); g.addColorStop(1, '#6b5a3c'); x.fillStyle = g; x.fillRect(0, 0, w, h); const d = '#4a3d29', m = '#7d6a48';
    x.fillStyle = m; x.fillRect(300, 250, 470, 290); x.fillStyle = d; x.fillRect(290, 232, 490, 22); for (let i = 0; i < 7; i++) { x.fillStyle = '#3b3020'; x.fillRect(326 + i * 62, 290, 34, 78); x.fillStyle = '#a8946a'; x.fillRect(326 + i * 62, 290, 34, 4); } x.fillStyle = '#382d1d'; x.fillRect(470, 420, 130, 120); x.fillStyle = '#cdbb8c'; x.fillRect(420, 380, 230, 34); print(x, '銀星大戲院', 535, 398, 28, { c: '#3b3020', w: 800 });
    x.fillStyle = '#86724c'; x.fillRect(150, 90, 150, 450); x.fillStyle = d; x.beginPath(); x.moveTo(135, 92); x.lineTo(225, 26); x.lineTo(315, 92); x.fill(); x.fillStyle = '#2f2618'; for (const y of [140, 250, 360]) x.fillRect(204, y, 42, 62); x.fillStyle = '#cdbb8c'; x.fillRect(258, 130, 34, 210); print(x, '北塔放映', 275, 160, 30, { v: true, ls: 14, c: '#3b3020', w: 800 });
    x.fillStyle = '#5a4b32'; x.fillRect(0, 540, w, 100); for (let i = 0; i < 24; i++) { const a = 60 + i * 34, b = 528 + (i % 3) * 14; x.fillStyle = i % 4 ? '#2b2418' : '#d8c89c'; x.fillRect(a, b, 18, 56); x.fillStyle = '#c4b184'; x.beginPath(); x.arc(a + 9, b - 8, 8, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,240,200,.08)'; x.fillRect(0, 0, w, 60); print(x, '銀星大戲院開館紀念　一九二八年', w / 2, h - 24, 28, { c: '#efe2bd' });
  });
  const B = z.at([4.6, Y + 1.7, IN.fn]);
  z.item({ id: 'foyer.photo1928', name: '開館那天的照片', desc: '一九二八年。戲院旁邊立著一座塔，塔身掛著直招牌。', take: false, at: W(B.world([0, 0, .02])), build: b => { b.box({ c: [0, 0, 0], size: [.7, .53, .024], mat: K.walnut, bevel: .006, seg: 1 }); b.plane({ c: [0, 0, .0125], size: [.62, .44], mat: old }); b.plane({ c: [0, 0, -.0125], size: [.62, .44], rot: PI, mat: sheet('p1928b', 900, 640, (x, w, h) => { paperBase(x, w, h, { c: '#c9b88c', seed: 40 }); hand(x, '左邊是北塔，放映機在最上面。', 80, 190, 46, { c: '#33291c' }); hand(x, '遷館以後，塔就封了。', 80, 280, 46, { c: '#33291c' }); hand(x, '那台手搖的太重，沒有搬。', 80, 370, 46, { c: '#33291c' }); }) }); }, onTake: () => G.story.note('一九二八年的開館照：舊戲院左側有一座「北塔」，放映機在塔頂。', { src: '二樓休息廊', id: 'foyer.photo1928' }) });
  const S = [[-8.72, 'usher', ['一九五八年，帶位小姐合照。後排左邊那個，手裡還抓著手電筒。', '她旁邊的女孩別過臉去，只拍到半邊短髮。']], [-3.95, 'crew', ['《夜車》劇組合照。高啟明坐在正中央，戴著導演的帽子。', '真正拿著分鏡本的人站在最旁邊，手擋在臉前面。']], [-1.6, 'set', ['冰廠碼頭的外景。雨是用三支水管噴的。']], [2.55, 'fire', ['一九五三年遷館，工人抬著觀眾席的椅子過街。', '照片角落，舊館的門上已經釘了兩塊木板。']], [7.4, 'premiere', ['《紅傘》首映。沈月白一手拿花，一手拉著鏡頭外的人。', '拉著的那隻手上，戴著碼錶的繩子。']], [9.35, 'sea', ['《潮汐以南》劇照。海、鐵軌、沒有船。']]];
  S.forEach(([x, k, text], n) => { const w = n % 2 ? .46 : .54, h = n % 2 ? .58 : .4, y = Y + 1.72, b = z.at([x, y, IN.fn]); pinned(b, w, h, sheet('still' + k, Math.round(w * 900), Math.round(h * 900), (c, p, q) => still(c, p, q, k)), { frame: n % 2 ? K.gold : K.walnut }); z.look({ id: 'foyer.still.' + k, at: [x, y, IN.fn + .03], size: [w, h, .05], label: '劇照', text }); });
}
/** 歷年劇照：黑白剪影 */
function still(x, w, h, k) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9a08c'); g.addColorStop(1, '#5e574a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const D = '#221e19', L = '#d9cfb8', M = '#7a715f';
  const man = (a, b, s, o = {}) => { x.fillStyle = o.c || D; x.beginPath(); x.ellipse(a, b + s * .62, s * .26, s * .5, 0, PI, 0); x.fill(); x.fillRect(a - s * .26, b + s * .6, s * .52, s * .9); x.fillStyle = L; x.beginPath(); x.ellipse(a, b, s * .13, s * .17, 0, 0, 7); x.fill(); x.fillStyle = D; x.beginPath(); x.ellipse(a, b - s * .07, s * .15, s * .13, 0, PI, 0); x.fill(); if (o.hat) { x.fillRect(a - s * .24, b - s * .1, s * .48, s * .035); x.fillRect(a - s * .14, b - s * .24, s * .28, s * .15); } };
  if (k === 'usher') { for (let i = 0; i < 5; i++) man(w * (.16 + i * .17), h * (.34 + (i % 2) * .06), h * .4, { c: i % 2 ? '#38322a' : '#2a2620' }); x.fillStyle = L; x.fillRect(w * .3, h * .62, 6, 30); }
  else if (k === 'crew') { for (let i = 0; i < 6; i++) man(w * (.1 + i * .16), h * (.36 + (i % 3) * .07), h * .26, { hat: i === 3 }); x.fillStyle = L; x.fillRect(w * .88, h * .56, w * .09, h * .07); }
  else if (k === 'set') { x.fillStyle = M; x.fillRect(0, h * .55, w, h * .45); x.fillStyle = D; x.fillRect(w * .1, h * .2, w * .36, h * .4); for (let i = 0; i < 80; i++) { x.strokeStyle = 'rgba(230,224,206,.35)'; x.beginPath(); const a = (i * 53) % w, b = (i * 97) % h; x.moveTo(a, b); x.lineTo(a - 8, b + 34); x.stroke(); } man(w * .7, h * .42, h * .34); }
  else if (k === 'fire') { x.fillStyle = M; x.fillRect(w * .05, h * .08, w * .5, h * .6); x.fillStyle = D; x.fillRect(w * .2, h * .34, w * .16, h * .34); x.strokeStyle = L; x.lineWidth = 9; x.beginPath(); x.moveTo(w * .16, h * .42); x.lineTo(w * .4, h * .5); x.moveTo(w * .16, h * .58); x.lineTo(w * .4, h * .54); x.stroke(); for (let i = 0; i < 4; i++) { man(w * (.56 + i * .11), h * .5, h * .22); } x.fillStyle = D; x.fillRect(w * .52, h * .66, w * .42, h * .07); }
  else if (k === 'premiere') { man(w * .5, h * .34, h * .5, { c: '#d3c9b2' }); x.fillStyle = L; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(w * .34 + (i % 3) * 14, h * .56 + Math.floor(i / 3) * 13, 9, 0, 7); x.fill(); } x.strokeStyle = L; x.lineWidth = 12; x.beginPath(); x.moveTo(w * .6, h * .6); x.lineTo(w, h * .68); x.stroke(); }
  else { x.fillStyle = L; x.beginPath(); x.arc(w * .68, h * .3, h * .1, 0, 7); x.fill(); x.fillStyle = '#4a4438'; x.fillRect(0, h * .52, w, h * .48); for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(220,210,184,.4)'; x.fillRect(w * .6 - i * 3, h * (.54 + i * .025), 50 + i * 9, 2); } x.strokeStyle = D; x.lineWidth = 6; x.beginPath(); x.moveTo(0, h * .9); x.lineTo(w, h * .74); x.moveTo(0, h); x.lineTo(w, h * .8); x.stroke(); man(w * .3, h * .5, h * .3); }
  const v = x.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,14,8,.55)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
}
