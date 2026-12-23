// 外殼（ice.shell）：製冰廠的磚牆、鐵皮屋頂、煙囪、招牌，港務小屋的木板牆與屋頂，三扇對外的門。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { THREE, G, rng, PI, H, F, O, BROKEN, WINDOWS, openings, placeOf, slope, roofRects, face, rod, iron, pl, paint, print, rule, say, has, sfx, plain, wood, planks, rust, FACE, poster, lines, halo } from './parts.js';

const BRICK = ['brick', { color: '#7a4a3a' }], OLD = ['brick', { color: '#66402f' }], CAP = ['concrete', { color: '#7d7a70' }], TIN = ['corrugated', { color: '#5c625c' }], RUSTY = ['corrugated', { color: '#7a5442' }], BOARD = ['planks', { color: '#6f7a70' }], TRIM = ['wood', { color: '#d5cdb4' }];

export function shell() {
  const z = new Zone(ZONES['ice.shell']); works(z); hut(z); z.finish(); return z;
}

function works(z) {
  const T = .15, o = .075, wall = (side, a, b) => { const w = { n: [[a, F.z0 - o], [b, F.z0 - o]], s: [[a, F.z1 + o], [b, F.z1 + o]], w: [[F.x0 - o, a], [F.x0 - o, b]], e: [[F.x1 + o, a], [F.x1 + o, b]] }[side]; z.wall({ from: w[0], to: w[1], h: F.eave, t: T, mat: BRICK, openings: openings('factory', side, a), surface: 'concrete' }); };
  wall('n', F.x0 - T, F.x1 + T); wall('s', F.x0 - T, F.x1 + T); wall('w', F.z0, F.z1); wall('e', F.z0, F.z1);
  // 山牆
  for (const x of [F.x0 - T, F.x0, F.x1, F.x1 + T]) if (x !== F.x0 && x !== F.x1) face(z, [[x, F.eave, F.z0 - T], [x, F.ridge + .08, F.rz], [x, F.eave, F.z1 + T]], BRICK);
  // 勒腳、壁柱、腰線（門口讓開）
  const band = (y, h, d, m) => { for (const [side, a, b, doors] of [['n', F.x0 - T, F.x1 + T, []], ['s', F.x0 - T, F.x1 + T, [[25.3, 26.7]]], ['w', F.z0, F.z1, [[-68.35, -65.65]]]]) { let c = a; for (const [p, q] of y < 2.9 ? [...doors, [b, b]] : [[b, b]]) { const L = p - c; if (L > .05) { const m2 = (c + p) / 2; if (side === 'w') z.box({ c: [F.x0 - T - d / 2, y + h / 2, m2], size: [d, h, L], mat: m }); else z.box({ c: [m2, y + h / 2, side === 'n' ? F.z0 - T - d / 2 : F.z1 + T + d / 2], size: [L, h, d], mat: m }); } c = q; } } };
  band(0, .7, .05, CAP); band(3.55, .12, .07, CAP); band(F.eave - .22, .2, .1, CAP);
  for (const x of [14.1, 19, 23.4, 28.4, 32.4, 37.9]) z.box({ at: [x, 0, F.z1 + T + .06], size: [.42, F.eave - .2, .14], mat: OLD, solid: true }); for (const x of [14.1, 19.6, 24.4, 29.2, 33.6, 37.9]) z.box({ at: [x, -3, F.z0 - T - .06], size: [.42, F.eave + 2.8, .14], mat: OLD }); for (const q of [-81.8, -77, -73, -69.2, -64.6, -62.3]) z.box({ at: [F.x0 - T - .06, 0, q], size: [.14, F.eave - .2, .42], mat: OLD, solid: true });
  // 伸進海裡的牆腳
  z.box({ c: [26, -1.6, F.z0 - .1], size: [24.4, 3.2, .3], mat: ['concrete', { color: '#4d524c' }] }); z.box({ c: [F.x0 - .1, -1.6, -78], size: [.3, 3.2, 8.2], mat: ['concrete', { color: '#4d524c' }] }); z.box({ c: [F.x1 + .1, -1.6, -78], size: [.3, 3.2, 8.2], mat: ['concrete', { color: '#4d524c' }] });
  // 髒玻璃的高窗
  const r = rng(12), grime = ['frosted', { color: '#4d5a56', opacity: .95 }];
  for (const w of WINDOWS.filter(w => w.b === 'factory' && w.panes)) {
    const [c, yaw] = placeOf(w), B = z.at(c, yaw), FR = iron('#2c3431'); B.plane({ c: [0, 0, 0], size: [w.w, w.h], mat: grime }); for (let i = 0; i <= 4; i++) B.box({ c: [-w.w / 2 + w.w * i / 4, 0, 0], size: [.035, w.h, .06], mat: FR }); for (let i = 0; i <= 3; i++) B.box({ c: [0, -w.h / 2 + w.h * i / 3, 0], size: [w.w, .035, .06], mat: FR }); B.box({ c: [0, -w.h / 2 - .05, .2], size: [w.w + .3, .1, .16], mat: CAP }); B.box({ c: [0, w.h / 2 + .1, .165], size: [w.w + .3, .2, .06], mat: OLD });
    for (let k = 0; k < 2; k++) { const i = Math.floor(r() * 4), j = Math.floor(r() * 3), bx = r() < .5; B.box({ c: [-w.w / 2 + (i + .5) * w.w / 4, -w.h / 2 + (j + .5) * w.h / 3, .02], size: [w.w / 4 - .04, w.h / 3 - .04, .012], mat: bx ? planks('#5d4c38') : ['black'] }); }
  }
  // 屋頂
  for (const [a, b, c, d] of roofRects()) { slope(z, a - (a === F.x0 ? .35 : 0), b + (b === F.x1 ? .1 : 0), c - (c === F.z0 ? .35 : 0), d + (d === F.z1 ? .35 : 0), TIN, { d: .13, t: .05 }); z.roof(a, c, b, d, F.eave - .4); }
  { const [a, b, c, d] = BROKEN, y = q => F.ridge - Math.abs(q - F.rz) / 10 * (F.ridge - F.eave) + .16; for (const [x, q, w, l, t, s] of [[a + .5, b + .35, .9, .8, -.5, .2], [c - .35, d - .5, .7, 1.1, .7, -.3], [a + .3, d - .3, .6, .7, .9, .4]]) z.box({ c: [x, y(q) - .14, q], size: [w, .02, l], rot: [.22 + t * .5, s, t * .4], mat: RUSTY }); for (const x of [a + .9, c - 1]) rod(z, [x, y(b), b], [x, y(d), d], .025, rust(), 6); }
  z.box({ c: [26, F.ridge + .2, F.rz], size: [24.6, .1, .5], mat: RUSTY }); slope(z, 23, 26, -79, -75, RUSTY, { d: .17, t: .02 }); slope(z, 30, 32.4, -70, -66, RUSTY, { d: .17, t: .02 });
  for (const x of [20, 29]) X.ventilator(z, { at: [x, F.ridge + .1, F.rz], r: .42, h: .9, speed: .5 });
  // 煙囪、水塔腳架、冷卻管
  { const c = [33, 0, F.z0 + 1.2]; z.cyl({ at: [c[0], 7.2, c[2]], r: .75, r2: .5, h: 8.2, seg: 22, mat: BRICK }); for (const y of [14.6, 15.1]) z.cyl({ at: [c[0], y, c[2]], r: .62, h: .22, seg: 22, mat: CAP }); z.plane({ c: [c[0], 12, c[2] - .68], rot: PI, size: [.7, 2.6], mat: paint('hb:stack', 180, 660, (x, w, h) => { ['製', '冰'].forEach((s, i) => print(x, s, w / 2, h * (.27 + i * .45), 150, { c: 'rgba(230,222,200,.75)', w: 900 })); }, { cut: true }) }); }
  // 招牌：朝碼頭
  { const B = z.at([F.x0 - T, 3.05, -67], -H); B.box({ c: [0, .27, .05], size: [4.4, .62, .06], mat: ['wood', { color: '#38443f' }] }); B.plane({ c: [0, .27, .083], size: [4.3, .54], mat: paint('hb:icesign', 1290, 162, (x, w, h) => { x.fillStyle = '#2c4246'; x.fillRect(0, 0, w, h); x.strokeStyle = '#bfb48f'; x.lineWidth = 5; x.strokeRect(9, 9, w - 18, h - 18); print(x, '霧港製冰廠', w * .43, h / 2 + 4, 104, { c: '#ddd3b2', w: 900, ls: 34 }); print(x, '民國卅六年', w * .87, h / 2 + 4, 40, { c: '#b7ab86', ls: 4 }); for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(90,54,32,${.1 + (i % 5) * .05})`; x.fillRect((i * 83) % w, 0, 5 + i % 7, h * (.3 + (i % 4) * .2)); } }, { rough: .8 }) }); X.lamp(z, { at: [F.x0 - T, 3.9, -65.1], rot: -H, style: 'wall', intensity: 9, distance: 9, color: '#ffd9a0', flicker: .25 }); }
  z.box({ at: [F.x0 - .8, 0, -67], size: [1.2, .05, 3], mat: CAP }); // 矮坡
  // 雨棚與後巷的門燈
  z.box({ c: [26, 2.52, F.z1 + .62], size: [1.9, .05, 1], rot: [.16, 0, 0], mat: RUSTY }); for (const s of [-1, 1]) rod(z, [26 + s * .85, 2.1, F.z1 + T], [26 + s * .85, 2.45, F.z1 + 1], .018, iron(), 6);
  poster('hb:closed', .5, .62, (x, w, h) => { print(x, '公　告', w / 2, 64, 52, { w: 900 }); lines(x, ['本廠自民國四十八年', '九月卅日起停止營業。', '冰庫仍由魚市承租，', '夜間請走碼頭側門。'], 40, 150, 34, 60); print(x, '廠主　啟', w - 96, h - 60, 32); x.fillStyle = 'rgba(120,90,50,.2)'; x.fillRect(0, h * .6, w, h * .1); }, { board: '#3b3026' })(z.at([24.9, 1.6, F.z1 + T + .03], 0));
  z.look({ id: 'icefactory.closed', at: [24.9, 1.6, F.z1 + T + .06], size: [.56, .7, .06], label: '停業公告', text: ['民國四十八年九月停業。冰庫還租給魚市。', '紙角被人撕去一小條，拿去記別的事了。'] });
  X.drainpipe(z, { at: [19.6, 0, F.z1 + T], rot: 0, h: F.eave - .2 }); X.drainpipe(z, { at: [F.x0 - T, 0, -70.2], rot: -H, h: F.eave - .2 });
  // 兩扇門：碼頭側的對開鐵門、後巷的小門（裡面上了閂）
  z.door({ id: 'icefactory.quaydoor', at: [F.x0, 0, -67], rot: H, w: 2.4, h: 2.8, double: true, style: 'metal', mat: ['painted', { color: '#53605a' }], metal: rust('#6d4a38'), trim: ['metal', { color: '#3b403d', rough: .7 }], depth: .34, label: '製冰廠大門', speed: .8 });
  const inside = () => G.player.pos.z < F.z1;
  z.door({ id: 'icefactory.alleydoor', at: [26, 0, F.z1], rot: 0, w: 1.1, h: 2.1, style: 'metal', mat: ['painted', { color: '#4a5a52' }], metal: iron(), trim: ['metal', { color: '#3b403d', rough: .7 }], depth: .34, label: '後巷小門', lock: { when: () => !inside(), msg: '推不動。門閂在裡面。' }, onOpen: () => { if (!has('icefactory.alleydoor#u')) { G.state.obj('icefactory.alleydoor#u', 1); sfx('unlock', [26, 1, F.z1]); say('門閂拉開了。以後可以從後巷進出。'); } } });
}

function hut(z) {
  const T = .15, o = .075, wall = (side, a, b, w0, w1) => z.wall({ from: w0, to: w1, y: 0, h: O.h, t: T, mat: BOARD, openings: openings('office', side, a), surface: 'wood' });
  wall('n', O.x0 - T, 0, [O.x0 - T, O.z0 - o], [O.x1 + T, O.z0 - o]); wall('s', O.x0 - T, 0, [O.x0 - T, O.z1 + o], [O.x1 + T, O.z1 + o]); wall('w', O.z0, 0, [O.x0 - o, O.z0], [O.x0 - o, O.z1]); wall('e', O.z0, 0, [O.x1 + o, O.z0], [O.x1 + o, O.z1]);
  // 石腳、角柱、窗套
  for (const [c, s] of [[[-16, .06, O.z0 - T - .03], [8.4, .12, .06]], [[-18.3, .06, O.z1 + T + .03], [3.6, .12, .06]], [[-13.7, .06, O.z1 + T + .03], [3.6, .12, .06]], [[O.x0 - T - .03, .06, -67], [.06, .12, 6.4]], [[O.x1 + T + .03, .06, -67], [.06, .12, 6.4]]]) z.box({ c, size: s, mat: 'concrete' });
  for (const x of [O.x0 - T, O.x1 + T]) for (const q of [O.z0 - T, O.z1 + T]) z.box({ at: [x, 0, q], size: [.16, O.h, .16], mat: TRIM });
  for (const w of WINDOWS.filter(w => w.b === 'office')) { const [c, yaw] = placeOf(w), B = z.at(c, yaw), door = w.kind === 'door'; for (const s of [-1, 1]) B.box({ c: [s * (w.w / 2 + .05), door ? .03 : 0, T + .015], size: [.1, w.h + (door ? .06 : .2), .04], mat: TRIM }); B.box({ c: [0, w.h / 2 + .06, T + .02], size: [w.w + .3, .12, .06], mat: TRIM }); if (!door) { B.box({ c: [0, -w.h / 2 - .05, T + .05], size: [w.w + .3, .06, .16], mat: TRIM }); z.window({ c, w: w.w, h: w.h, rot: yaw, panes: w.panes, frame: TRIM, depth: .1, sill: false }); } }
  // 四坡水屋頂
  const e = O.h + .02, x0 = O.x0 - .7, x1 = O.x1 + .7, z0 = O.z0 - .7, z1 = O.z1 + .7, top = 4.75, A = [x0, e, z0], B = [x1, e, z0], C = [x1, e, z1], D = [x0, e, z1], P = [-17.6, top, -67], Q = [-14.4, top, -67], TILE = ['rooftile', { color: '#4c5658' }];
  face(z, [D, C, Q, P], TILE); face(z, [B, A, P, Q], TILE); face(z, [A, D, P], TILE); face(z, [C, B, Q], TILE); z.box({ c: [-16, e - .03, -67], size: [x1 - x0, .06, z1 - z0], mat: TRIM }); rod(z, P, Q, .07, TILE, 8); for (const [a, b] of [[A, P], [D, P], [B, Q], [C, Q]]) rod(z, a, b, .05, TILE, 6); for (const [a, b] of [[A, B], [D, C], [A, D], [B, C]]) rod(z, [a[0], e - .03, a[2]], [b[0], e - .03, b[2]], .05, iron('#4a5552'), 8);
  z.roof(x0, z0, x1, z1, O.h);
  // 門廊燈、招牌、旗杆、風向計、煙囪
  X.lamp(z, { at: [-14.95, 2.35, O.z1 + T], rot: 0, style: 'wall', intensity: 10, distance: 9, color: '#ffd29a' }); X.signboard(z, { at: [-16, 2.62, O.z1 + T + .06], w: 1.9, h: .42, text: '銀星碼頭港務小屋', bg: '#23403d' });
  X.chimney(z, { at: [-12.9, 3.6, -65.2], h: 1.5, pots: 1, smoke: true });
  { const x = -18.9, q = -68.9; rod(z, [x, 3.4, q], [x, 8.6, q], .05, iron('#c9c3ae'), 10, .03); rod(z, [x - 1.1, 7.1, q], [x + 1.1, 7.1, q], .025, iron('#c9c3ae'), 8); for (const s of [-1, 1]) for (const k of [-1, 1]) rod(z, [x, 8.3, q], [x + s * 1.3, 3.5, q + k * .95], .006, iron('#20262a'), 4); const n = z.node([x, 8.62, q], 0, { body: 'none' }); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; rod(n, [0, 0, 0], [Math.cos(a) * .3, 0, Math.sin(a) * .3], .008, iron('#c9c3ae'), 5); n.sphere({ c: [Math.cos(a) * .32, 0, Math.sin(a) * .32], r: .06, seg: 10, mat: ['metal', { color: '#a9aba4' }] }); } n.done(); G.updaters.add(dt => { if (G.world.isVisible('ice.shell')) n.obj.rotation.y += dt * 5.2; });
    // 濃霧信號：兩個黑球
    for (const y of [6.7, 6.2]) z.sphere({ c: [x + .8, y, q], r: .2, seg: 14, mat: iron('#16191a') }); rod(z, [x + .8, 7.1, q], [x + .8, 5, q], .006, iron('#5a5444'), 4); }
  // 窗台上的手套（南窗）
  for (const [dx, a] of [[-.16, .2], [.1, -.3]]) { const g = z.at([-18.45 + dx, 1.045, O.z1 + T + .06], a); g.box({ c: [0, .012, 0], size: [.09, .022, .1], mat: ['fabric', { color: '#c9bfa0' }], bevel: .009 }); for (let i = 0; i < 4; i++) g.box({ c: [-.033 + i * .022, .01, .075], size: [.018, .016, .06], mat: ['fabric', { color: '#c9bfa0' }], bevel: .006 }); g.box({ c: [.058, .01, .02], size: [.045, .016, .018], rot: .7, mat: ['fabric', { color: '#c9bfa0' }], bevel: .006 }); }
  // 遠看時窗後的暖光（室內沒有顯示的時候）
  const glow = paint('hb:hutglow', 128, 128, (x, w, h) => { const g = x.createRadialGradient(w * .6, h * .3, 4, w / 2, h / 2, w * .8); g.addColorStop(0, '#f1c98a'); g.addColorStop(.5, '#a8733c'); g.addColorStop(1, '#2c1c10'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(28,18,10,.75)'; x.fillRect(w * .12, h * .62, w * .5, h * .4); x.fillRect(w * .7, h * .4, w * .12, h * .6); }, { glow: .75 }), n = z.node([0, 0, 0], 0, { body: 'none' }); for (const w of WINDOWS.filter(w => w.b === 'office' && w.panes)) { const [c, yaw] = placeOf(w, -.17); n.plane({ c, size: [w.w + .1, w.h + .1], rot: yaw, mat: glow }); } n.box({ c: [-16, 1.05, O.z1 - .3], size: [.95, 2.1, .02], mat: ['black'] }); n.done({ cast: false }); let v = null; G.updaters.add(() => { const on = !G.world.isVisible('harboroffice'); if (on !== v) { v = on; n.obj.visible = on; } });
  z.door({ id: 'harboroffice.door', at: [-16, 0, O.z1], rot: 0, w: .95, h: 2.1, style: 'glass', color: '#46584f', trim: TRIM, depth: .36, label: '港務小屋的門', handle: 'knob' });
}
