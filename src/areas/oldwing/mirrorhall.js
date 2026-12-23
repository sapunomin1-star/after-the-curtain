// 鏡廳：一九二八年改裝的舞廳。凹凸鏡、弧光燈與立鏡機關、通往北塔的鐵柵與二十四階樓梯。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { I, mirrorGlass, ctx, garment } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { THREE, G, PI, TAU, FACE, F1, OLDWOOD, DARKWOOD, PALE, IRON, RUST, WALLM, pl, cloth, holes, wins, beam, rod, leak, pullSheet, sheet, album, paperBase, print, hand, rule, frame, chalk, say, sfx, has, rng } from './shared.js';
import { dado, innerWindow, broken, decal, stain, slip, slopeRail, FLOOR } from './build.js';

export function mirrorhall() {
  const z = new Zone(ZONES.mirrorhall), P = G.puzzles, C = 'oldwing', id = s => 'mirrorhall.' + s, y = F1, H = 9.1, h = H - y;
  const well = [-31.85, -50, -30.1, -46.4], crack = [-20.4, -48.6, -19, -47.4], up = [-26.4, -43.9, -22.6, -42.15];
  z.floor({ rect: [-32, -56, -18, -42], y, t: .11, mat: ['parquet', { color: '#6b4c30' }], under: ['plaster', { color: '#8f8772' }], holes: [well] }); z.ceiling({ rect: [-31.99, -55.99, -18.01, -42.01], y: H, mat: ['plaster', { color: '#8a8073' }], holes: [crack, up] });
  z.box({ c: [-30.08, y - .1, -48.2], size: [.06, .24, 3.66], mat: DARKWOOD }); z.box({ c: [-30.98, y - .1, -46.38], size: [1.76, .24, .06], mat: DARKWOOD });
  dado(z, { from: [-32, -55.925], to: [-18, -55.925], y, h, high: WALLM, openings: holes('mirrorhall', 'n', -32, y) }); dado(z, { from: [-32, -42.075], to: [-18, -42.075], y, h, high: WALLM });
  dado(z, { from: [-31.925, -56], to: [-31.925, -42], y, h, high: WALLM, openings: holes('mirrorhall', 'w', -56, y) }); dado(z, { from: [-18.075, -56], to: [-18.075, -42], y, h, high: WALLM });
  for (const w of wins('mirrorhall')) innerWindow(z, w, { k: w.side === 'n' ? .55 : .28, glow: '#5a7682' });
  // 線板、壁柱、天花格
  for (const [a, b] of [[[-31.8, H - .08, -55.8], [-18.2, H - .08, -55.8]], [[-31.8, H - .08, -42.2], [-26.45, H - .08, -42.2]], [[-22.55, H - .08, -42.2], [-18.2, H - .08, -42.2]], [[-18.2, H - .08, -55.8], [-18.2, H - .08, -42.2]], [[-31.8, H - .08, -55.8], [-31.8, H - .08, -42.2]]]) beam(z, a, b, .12, .16, ['plain', { color: '#8c7440', rough: .5 }]);
  const pil = (x, q, r) => { const B = z.at([x, y, q], r); B.box({ at: [0, 0, .03], size: [.34, .3, .1], mat: DARKWOOD }); B.box({ at: [0, .3, .02], size: [.26, h - .75, .07], mat: ['plain', { color: '#6d5a3a', rough: .6 }] }); for (const e of [-.07, 0, .07]) B.box({ at: [e, .4, .058], size: [.02, h - .95, .012], mat: ['plain', { color: '#a88b4c', rough: .45 }] }); B.box({ at: [0, h - .45, .03], size: [.36, .26, .12], mat: ['plain', { color: '#a88b4c', rough: .45 }], bevel: .02 }); };
  for (const x of [-31.2, -27.4, -22.6, -18.7]) pil(x, -55.85, 0); for (const q of [-55.2, -51.8, -48.4]) pil(-18.15, q, FACE.w); for (const x of [-25.05, -21, -18.9]) pil(x, -42.15, PI); for (const q of [-55.3, -51.6]) pil(-31.85, q, FACE.e);
  for (const x of [-28.6, -23.4]) z.box({ c: [x, H - .05, -49.9], size: [.12, .1, 11.8], mat: ['plain', { color: '#7b6a4a', rough: .6 }] }); for (const q of [-52.6, -46.1]) z.box({ c: [-25, H - .05, q], size: [13.7, .1, .12], mat: ['plain', { color: '#7b6a4a', rough: .6 }] });
  broken(z, crack, H, .1, 5); leak(z, [-19.7, H + .05, -48], H + .05 - y - .02, 1.15, .7); X.puddle(z, { at: [-19.7, y, -48], w: 1.7, d: 1.3, seed: 9 }); stain(z, 11, [-19.8, y + .004, -48], [3, 2.6]); stain(z, 12, [-20, H - .004, -48.6], [3.2, 3.2], [PI / 2, 0, 0]); stain(z, 13, [-18.146, 7.2, -47.4], [2.2, 3], FACE.w);
  for (let i = 0, r = rng(29); i < 26; i++) { const a = r() * 6.3, d = .3 + r() * 1.1; z.box({ c: [-19.7 + Math.cos(a) * d * .9, y + .012, -48 + Math.sin(a) * d], size: [.05 + r() * .15, .02, .05 + r() * .12], rot: [0, r() * 3, 0], mat: ['plaster', { color: '#a59a86' }] }); }
  // 樓梯井欄杆
  z.railing({ from: [-30.05, -49.95], to: [-30.05, -46.35], y, h: 1, mat: IRON, gap: .15 }); z.railing({ from: [-31.8, -46.35], to: [-30.05, -46.35], y, h: 1, mat: IRON, gap: .15 });

  /* —— 立鏡機關與鐵柵 —— */
  P.beams(z, { id: 'beams', y, circuit: C, door: 'mirror.gate' }); G.bus.on('openable', e => { if (e.id === 'mirror.gate' && e.open) G.state.flag('mirrorOpen', true); });
  /* —— 上塔樓梯 —— */
  z.stairs({ from: [-29, y, -43.2], to: [-22.6, 9.5, -43.2], width: 1.2, steps: 24, mat: ['wood', { color: '#4c3120' }], side: OLDWOOD, rail: 'none', solidUnder: false }); slopeRail(z, [-28.95, y + .15, -43.76], [-23.1, 9.18, -43.76]); beam(z, [-29, y - .02, -43.86], [-22.6, 9.42, -43.86], .06, .3, DARKWOOD); beam(z, [-29, y - .02, -42.56], [-22.6, 9.42, -42.56], .06, .3, DARKWOOD); const a = Math.atan2(4.8, 6.4), L = Math.hypot(4.8, 6.4);
  z.box({ c: [-25.8, 7.1, -42.36], size: [L, .12, .38], rot: [0, 0, a], mat: OLDWOOD }); z.solid({ c: [-25.8, 7.1, -42.36], size: [L, .12, .38], rot: [0, 0, a] }); z.solid({ c: [-25.2, 8.1, -42.33], size: [L * .81, 1, .36], rot: [0, 0, a] });
  z.box({ c: [-29.35, y + .015, -43.2], size: [.62, .03, 1.2], mat: ['planks', { color: '#9a7c55' }] }); z.look({ id: id('step'), at: [-29.35, y + .06, -43.2], size: [.6, .1, 1.1], range: 2.4, label: '比較新的地板', text: ['樓梯口這一塊地板墊高過，把最底下的一階埋在裡面。', '現在數，是二十四階。'] });
  latch(z);

  /* —— 燈 —— */
  const ch = X.chandelier(z, { at: [-25, H, -49.2], r: .8, drop: 1.15, tiers: 2, circuit: C, intensity: 20 }), sc = [[-27.4, -55.77, 's'], [-22.6, -55.77, 's'], [-18.23, -51.8, 'w'], [-31.77, -51.6, 'e']].map(([x, q, f], i) => I.sconce(z, { at: [x, y + 2.1, q], rot: FACE[f], style: 'candle', circuit: C, intensity: 4.2, distance: 6, flicker: i === 2 ? .8 : 0 }));
  z.toggle({ id: id('sw'), at: [-31.85, y + 1.3, -50.75], rot: FACE.e, lights: [ch.light], label: '水晶燈開關' }); z.toggle({ id: id('sw2'), at: [-31.85, y + 1.3, -50.93], rot: FACE.e, lights: sc.map(s => s.light), label: '壁燈開關' }); I.sconce(z, { at: [-26.7, y + 3.05, -42.15], rot: PI, style: 'glass', circuit: C, intensity: 4, distance: 6 });
  z.light({ at: [-25, y + 2.6, -55.2], kind: 'spot', dir: [.1, -.5, 1], angle: .7, penumbra: .9, color: '#9ab2bd', intensity: 10, distance: 9, circuit: null }); z.light({ at: [-20.2, y + 1.9, -54.9], color: '#7f98a4', intensity: .7, distance: 5, circuit: null }); z.light({ at: [-29.8, y + 1.9, -54.9], color: '#7f98a4', intensity: .7, distance: 5, circuit: null });

  warped(z, id); magic(z, id); dressing(z, id); music(z, id); under(z, id);
  z.nav({ 'mh.top': [-30.8, y, -50.35], 'mh.a': [-29.9, y, -51.1], 'mh.b': [-28.7, y, -49.6], 'mh.c': [-28.9, y, -45.4], 'mh.d': [-29.75, y, -44.9], 'mh.gate': [-29.75, y, -43.2], 'mh.foot': [-28.9, y, -43.2], 'mh.e': [-20.6, y, -51.2], 'mh.n': [-25.1, y, -54.7], 'mh.s': [-23.9, y, -46.4], 'mh.end': [-22.55, 9.5, -43.2] },
    [['oh.foot', 'mh.top'], ['mh.top', 'mh.a'], ['mh.a', 'mh.b'], ['mh.b', 'mirror.center'], ['mh.b', 'mh.c'], ['mh.c', 'mh.d'], ['mh.d', 'mh.gate'], ['mh.gate', 'mh.foot', 'mirror.gate'], ['mh.foot', 'mh.end'], ['mirror.center', 'mh.e'], ['mirror.center', 'mh.s'], ['mh.a', 'mh.n'], ['mirror.center', 'mh.n']]);
  return { z };
}

/** 鐵柵內側的門閂：從塔上下來的人可以自己開門 */
function latch(z) {
  const B = z.at([-28.62, 6.05, -42.15], PI); B.box({ c: [0, 0, .01], size: [.16, .26, .02], mat: IRON, bevel: .004 }); const n = z.node(B.world([0, .02, .03]), PI, { body: 'none' }); n.box({ c: [0, -.05, .02], size: [.03, .2, .025], mat: IRON, bevel: .005 }); n.sphere({ c: [0, -.155, .025], r: .022, seg: 14, mat: 'brass' }); n.done(); rod(z, [-28.62, 6.18, -42.17], [-28.62, 8.4, -42.17], .008, IRON); rod(z, [-28.62, 8.4, -42.17], [-29.1, 8.4, -42.17], .008, IRON);
  const op = () => G.interact.openables.get('mirror.gate'), set = () => { n.obj.rotation.set(op()?.open ? -.9 : 0, PI, 0); }; G.bus.on('worldready', set); G.bus.on('openable', e => { if (e.id === 'mirror.gate') setTimeout(set, 60); });
  z.use({ id: 'mirror.latch', at: [-28.62, 6.0, -42.2], rot: PI, size: [.24, .4, .16], label: '門閂', range: 2, verb: () => op()?.open ? '查看' : '扳下', enabled: () => G.player.pos.x > -29.25, use: () => { const g = op(); if (!g || g.open) { say('一根鐵桿沿著牆爬上去，接到門楣後面。從這一側，不需要光。'); return; } sfx('lever', [-28.6, 6, -42.2], .8); g.unlock?.(true); g.go(1); set(); say('鐵柵鬆開了。從這一側，不需要光。'); } });
  // 掛在門閂上的鐵絲鉤：有人從柵欄外面搆到過它
  z.tube({ points: [[-28.6, 5.86, -42.2], [-28.63, 5.84, -42.215], [-28.65, 5.88, -42.2], [-28.63, 5.6, -42.185], [-28.65, 5.3, -42.2], [-28.6, 5.02, -42.175]], r: .0028, seg: 5, steps: 26, mat: ['metal', { color: '#a4a7a5' }] }); z.look({ id: 'mirror.hook', at: [-28.63, 5.4, -42.2], size: [.16, .74, .08], label: '拉直的衣架', text: ['鐵絲衣架拉成一長條，末端彎了一個小鉤，還掛在門閂上。', '長度剛好從柵欄外搆得到這裡。'] });
}
/** 三面凹凸鏡：反射真的會變形 */
function warped(z, id) {
  const y = F1, M = [[-24, '哈哈鏡　長', (u, v) => .1 * Math.cos((u - .5) * PI * .9), '照出來的人又長又薄，像一條晾著的圍巾。'], [-22.05, '哈哈鏡　短', (u, v) => .13 * Math.cos((v - .5) * PI * .95), '鏡子裡的我只剩一半高。風衣倒是很合身。'], [-19.95, '哈哈鏡　浪', (u, v) => .045 * Math.sin(v * TAU * 1.5) + .02 * Math.sin(u * TAU), '頭跟身體各走各的。']];
  M.forEach(([x, name, f, text], i) => {
    const B = z.at([x, y, -42.15], PI), w = 1.05, hh = 2.05, cy = 1.28, nu = 20, nv = 40, P3 = [], U = [], I2 = []; for (let j = 0; j <= nv; j++) for (let k = 0; k <= nu; k++) { const u = k / nu, v = j / nv; P3.push((u - .5) * w, (v - .5) * hh, f(u, v)); U.push(u, v); } for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const q = j * (nu + 1) + k; I2.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I2); g.computeVertexNormals();
    B.box({ at: [0, .1, .02], size: [w + .3, hh + .36, .04], mat: DARKWOOD }); for (const s of [-1, 1]) { B.box({ c: [s * (w / 2 + .07), cy, .1], size: [.14, hh + .28, .2], mat: ['wood', { color: '#5a2320' }], bevel: .012 }); B.box({ c: [s * (w / 2 + .012), cy, .16], size: [.03, hh, .09], mat: 'brass' }); B.box({ c: [0, cy + s * (hh / 2 + .07), .1], size: [w + .28, .14, .2], mat: ['wood', { color: '#5a2320' }], bevel: .012 }); } B.solid({ c: [0, cy, .1], size: [w + .28, hh + .3, .22], surface: 'glass' });
    mirrorGlass(ctx(B), [0, cy, .05], { w, h: hh, geo: g, age: .55 + i * .15 }); sign(B, name, { c: [0, cy + hh / 2 + .07, .202], size: [.55, .118] });
    z.look({ id: id('warp' + i), at: B.world([0, cy, .16]).toArray(), rot: PI, size: [w, hh, .2], range: 2.6, label: name, text: i === 2 ? [text, '灰塵上擦出兩個圓。一個在我眼睛的高度，一個只到我的腰。低的那個，很舊了。'] : text });
  });
  decal(z, 'wipe', { c: [-19.72, y + 1.62, -42.31], rot: PI, size: [.3, .3], op: .35, draw: (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w * .5); g.addColorStop(0, 'rgba(210,205,190,0)'); g.addColorStop(.7, 'rgba(210,205,190,.8)'); g.addColorStop(1, 'rgba(210,205,190,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); } });
  z.box({ c: [-18.165, y + 1.7, -53.4], size: [.03, .45, .6], mat: DARKWOOD }); sign(z, 'rule', { c: [-18.182, y + 1.7, -53.4], rot: FACE.w, size: [.56, .41] });
}
/** 魔術師的木箱：箱底還有一層 */
function magic(z, id) {
  const y = F1, B = z.at([-26.3, y, -55.45], 0), m = ['wood', { color: '#6a2420' }], w = .95, d = .55, h = .56; for (const s of [-1, 1]) { B.box({ at: [s * (w / 2 - .012), 0, 0], size: [.024, h, d], mat: m, solid: true }); B.box({ at: [0, 0, s * (d / 2 - .012)], size: [w, h, .024], mat: m, solid: true }); for (const e of [-1, 1]) B.box({ at: [s * (w / 2 - .02), 0, e * (d / 2 - .02)], size: [.05, h + .003, .05], mat: 'brass' }); } B.box({ at: [0, 0, 0], size: [w, .02, d], mat: DARKWOOD, solid: true });
  B.extrude({ shape: starS(.13), depth: .006, at: [0, .3, d / 2], mat: 'brass' });
  z.hinged({ id: id('box'), at: B.world([0, h, -d / 2 + .01]).toArray(), axis: 'x', angle: -1.85, label: '魔術師的木箱', build: n => { n.box({ c: [0, .03, d / 2 - .01], size: [w + .02, .06, d + .02], mat: m, solid: true, bevel: .008 }); n.box({ c: [0, -.001, d / 2 - .01], size: [w - .06, .003, d - .06], mat: cloth('#2a3350') }); for (const s of [-1, 1]) n.box({ c: [s * .3, .03, d / 2 - .01], size: [.04, .066, d + .026], mat: 'brass' }); } });
  const f = z.hinged({ id: id('false'), at: B.world([-w / 2 + .03, .25, 0]).toArray(), axis: 'z', angle: 1.25, label: '箱底的布環', verb: '拉起', inside: id('box'), solid: false, box: { c: [w - .16, .012, .12], half: [.1, .03, .1] }, build: n => { n.box({ c: [w / 2 - .03, 0, 0], size: [w - .065, .012, d - .06], mat: cloth('#7a2430') }); n.tube({ points: [[w - .15, .006, .13], [w - .125, .026, .13], [w - .1, .006, .13]], r: .004, seg: 5, mat: cloth('#c9a262') }); } });
  I.papers(z, { at: B.world([-.2, .02, .05]).toArray(), n: 2, kind: 'blank', spread: .03 });
  z.item({ id: id('wand'), name: '魔術棒', desc: '黑漆木棒，兩頭包白。其中一頭轉得動。', at: B.world([-.08, .272, -.1]).toArray(), rot: .3, inside: id('box'), take: false, enabled: () => !f.op.open, build: n => { n.cyl({ c: [0, 0, 0], r: .008, h: .3, axis: 'x', seg: 16, mat: pl('#17161a', .3) }); for (const s of [-1, 1]) n.cyl({ c: [s * .165, 0, 0], r: .0085, h: .04, axis: 'x', seg: 16, mat: pl('#e6dfcb', .4) }); }, inspect: { parts: [{ id: 'cap', at: [.165, 0, 0], size: [.05, .03, .03], verb: '轉開', label: '白色的那一頭', use: v => { v.text('裡面塞著一朵壓扁的紙花，和一行字：「觀眾看哪裡，妳就不要在哪裡。」'); } }] } });
  z.item({ id: id('cards'), name: '紙牌', desc: '一整副牌，五十二張都是紅心女王。', at: B.world([.12, .035, .04]).toArray(), rot: -.4, inside: id('false'), take: false, build: n => { n.box({ c: [0, 0, 0], size: [.063, .018, .088], mat: ['paper', { color: '#e6dcc4' }] }); n.plane({ c: [0, .0095, 0], size: [.063, .088], rot: FLOOR, mat: sheet('queen', 252, 352, (x, w, h) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a3281f'; x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44); const heart = (a, b, s) => { x.fillStyle = '#a3281f'; x.beginPath(); x.moveTo(a, b + s); x.bezierCurveTo(a - s * 1.6, b - s * .2, a - s * .8, b - s * 1.2, a, b - s * .3); x.bezierCurveTo(a + s * .8, b - s * 1.2, a + s * 1.6, b - s * .2, a, b + s); x.fill(); }; heart(48, 62, 16); heart(w - 48, h - 62, 16); print(x, 'Q', w / 2, h * .42, 120, { c: '#a3281f', w: 800 }); heart(w / 2, h * .7, 40); }) }); n.plane({ c: [0, -.0095, 0], size: [.063, .088], rot: [PI / 2, 0, 0], mat: sheet('qback', 252, 352, (x, w, h) => { x.fillStyle = '#23405a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8cba4'; for (let i = -h; i < w; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); } hand(x, '選哪一張都一樣', 34, h / 2, 26, { c: '#f2ead2' }); }) }); }, inspect: { rot: [1, 0, 0] } });
}
const starS = r => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * .42 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };
/** 東北角：舞者的化妝桌與戲服 */
function dressing(z, id) {
  const y = F1, V = I.vanity(z, { id: id('vanity'), at: [-18.45, y, -53.6], rot: FACE.w, mirror: false, bulbs: false, color: '#6b4630', label: '化妝桌抽屜' }), d = V.drawers;
  z.item({ id: id('powder'), name: '蜜粉盒', desc: '圓紙盒，盒蓋上印著一隻燕子。粉早就硬了。', parent: d[0].node, inside: d[0].id, at: [.1, d[0].floor + .016, -.16], take: false, build: B => { B.cyl({ c: [0, 0, 0], r: .034, h: .03, seg: 34, mat: ['paper', { color: '#c98f8a' }] }); B.cyl({ c: [0, .011, 0], r: .0355, h: .012, seg: 34, mat: ['paper', { color: '#d8a49a' }] }); }, inspect: { parts: [{ id: 'lid', at: [0, .012, 0], size: [.08, .016, .08], verb: '打開', label: '盒蓋', use: v => v.text('粉塊上有一枚小小的指印。印子比我的小指還細。') }] } });
  z.reading({ id: id('call'), parent: d[1].node, inside: d[1].id, at: [0, d[1].floor + .004, -.18], title: '通告單', style: 'slip', build: slip(.14, .19, sheet('call', 280, 380, (x, w, h) => { paperBase(x, w, h, { c: '#dccba0', seed: 31 }); print(x, '通　告', w / 2, 50, 40, {}); for (let i = 0; i < 7; i++) rule(x, 30, 100 + i * 34, w - 30, 100 + i * 34, 'rgba(50,40,30,.5)', 3); })), pages: ['<p>十二姊妹　通告</p><p>七點　全員化妝<br>七點四十　熱身（請勿在鏡廳中央，星形地板剛打蠟）<br>八點　開演</p><p>舞鞋不夠，第七位起請自備。</p><p>第十二位今日請假，由掃地的阿滿代跳。<br>不要讓她謝幕，她會哭。</p>'] });
  I.stool(z, { id: id('stool'), at: [-19.25, y, -53.55], style: 'tufted', label: '圓凳' }); I.vase(z, { at: V.on(-.48, -.05), flowers: 'dry', vase: 'green', count: 5 });
  // 靠牆的破鏡子
  { const B = z.at([-18.4, y, -52.35], [0, FACE.w, 0]).at([0, 0, 0], [-.14, 0, 0]); B.box({ at: [0, 0, 0], size: [.62, 1.35, .03], mat: DARKWOOD }); const s = [[-.27, .05], [.27, .05], [.27, .9], [.12, 1.02], [.18, 1.3], [-.27, 1.3]]; B.extrude({ shape: s, depth: .004, at: [0, 0, .016], mat: 'mirror' }); z.solid({ at: [-18.4, y, -52.35], size: [.3, 1.3, .62], surface: 'glass' }); }
  X.costumeRail(z, { at: [-19.6, y, -55.35], rot: 0, w: 1.3, seed: 6 }); X.mannequin(z, { at: [-31.25, y, -55.1], rot: .7, dress: '#5a1f2c', seed: 2 }); X.mannequin(z, { at: [-30.5, y, -55.35], rot: .35, dress: '#24434a', seed: 4 }); X.maskWall(z, { at: [-31.85, y + 1.75, -52.55], rot: FACE.e, n: 4, cols: 2 });
}
/** 西牆：蓋布的鋼琴 */
function music(z, id) {
  const y = F1, K = I.piano(z, { id: id('piano'), at: [-31.5, y, -53.9], rot: FACE.e, music: false }), sid = id('sheet');
  pullSheet(z, { id: sid, at: [-31.47, y, -53.9], rot: FACE.e, drop: [.75, 1.75], label: '蓋著的家具', build: n => X.dustSheet(n.at([0, 0, .03], 0, [1.05, 1.045, 1.2]), { shape: 'piano', seed: 6, color: '#a59d8c' }), onOff: () => say('是一架鋼琴。琴蓋上沒有灰。') });
  I.stool(z, { id: id('bench'), at: [-30.75, y, -54.35], style: 'piano', label: '琴凳' });
  const list = sheet('list', 300, 420, (x, w, h) => { paperBase(x, w, h, { c: '#e0d2ac', seed: 41, fold: [['y', .5]] }); ['豆腐　兩塊', '蔥', '鹽', '燈泡　四十燭', '牙粉', '虱目魚（問價）'].forEach((t, i) => hand(x, t, 40, 60 + i * 56, 32, { c: '#33405a' })); }), poem = sheet('poem1', 300, 420, (x, w, h) => { paperBase(x, w, h, { c: '#dccda6', seed: 42, fold: [['y', .5]] }); ['鏡子裡的人', '都走了', '剩下燈', '還在練習', '亮'].forEach((t, i) => hand(x, t, 44 + i * 14, 80 + i * 62, 36, { c: '#33405a' })); });
  z.item({ id: id('list'), name: '買菜的紙條', desc: '折過一次的紙條。墨水還很新。', at: K.on(.35, .02, .003), rot: FACE.e + .3, inside: sid, take: false, build: slip(.1, .14, list, poem), inspect: { rot: [1.1, 0, 0] } });
  I.candle(z, { id: id('candle'), at: [-31.7, 5.606, -52.93], holder: 'stick', on: false });
}
/** 上塔樓梯底下：舞台的雷聲；欄杆邊的粉筆格子 */
function under(z, id) {
  const y = F1, n = z.node([-26.15, 6.5, -42.5], PI, { body: 'none' }); n.box({ c: [0, -.75, 0], size: [.78, 1.4, .006], mat: ['metal', { color: '#7f8685', rough: .45 }] }); n.box({ c: [0, -.05, 0], size: [.84, .06, .04], mat: PALE }); n.box({ c: [0, -1.46, 0], size: [.84, .05, .04], mat: PALE }); for (const s of [-1, 1]) n.cyl({ at: [s * .3, -.03, 0], r: .004, h: .3, seg: 6, mat: IRON }); n.done();
  let q = 9; G.updaters.add(dt => { if (q > 3) return; q += dt; const a = Math.exp(-q * 1.5); n.obj.rotation.x = Math.sin(q * 13) * .09 * a; n.obj.scale.z = 1 + Math.sin(q * 41) * 6 * a; if (q > 3) { n.obj.rotation.x = 0; n.obj.scale.z = 1; } });
  z.use({ id: id('thunder'), at: [-26.15, 5.72, -42.55], rot: PI, size: [.86, 1.5, .1], label: '雷板', verb: '搖一搖', use: () => { q = 0; sfx('thunder', [-26.15, 5.7, -42.6], .8, 1.25); if (!has(id('thunder'))) { G.state.obj(id('thunder'), 1); say('一整片薄鐵皮。搖一下，整個大廳都是雷聲。外面的雨停了半拍。'); } } });
  X.crates(z, { at: [-18.75, y, -43.05], n: 3, seed: 4 });
  decal(z, 'hop', { c: [-29.35, y + .004, -48.1], rot: [-PI / 2, 0, 0], size: [.86, 3], w: 300, h: 1040, op: .8, draw: (x, w, h) => { x.strokeStyle = 'rgba(228,224,208,.85)'; x.lineWidth = 6; const u = h / 7.2, box = (a, b, t) => { x.strokeRect(a - u * .46, b - u * .46, u * .92, u * .92); chalk(x, t, a - 18, b + 4, 62); }; const c = w / 2; box(c, h - u * .6, '一'); box(c, h - u * 1.55, '二'); box(c - u * .48, h - u * 2.5, '三'); box(c + u * .48, h - u * 2.5, '四'); box(c, h - u * 3.45, '五'); box(c - u * .48, h - u * 4.4, '六'); box(c + u * .48, h - u * 4.4, '七'); box(c, h - u * 5.35, '八'); chalk(x, '海', c - 40, u * .75, 84); } });
  z.look({ id: id('hop'), at: [-29.35, y + .03, -48.1], size: [.86, .06, 3], range: 2.6, label: '粉筆畫的格子', text: ['跳房子。一到八，最後一格寫著「海」。', '第八格的線，比別格描得更粗。'] });
}
const sign = (...a) => (SIGN ||= album('mirrorhall', 860, 580, [...['哈哈鏡　長', '哈哈鏡　短', '哈哈鏡　浪'].map(t => [t, 420, 90, (c, W, H) => { c.fillStyle = '#5a2320'; c.fillRect(0, 0, W, H); print(c, t, W / 2, H / 2 + 3, 52, { c: '#d9bd76' }); }]), ['rule', 424, 310, (x, w, h) => { x.fillStyle = '#23302c'; x.fillRect(0, 0, w, h); frame(x, 14, 14, w - 28, h - 28, '#b89a58', 4); print(x, '鏡廳', w / 2, 70, 58, { c: '#e0cd96' }); ['一人一次一角', '請勿以手觸鏡', '請勿與鏡中人爭吵'].forEach((t, i) => print(x, t, w / 2, 160 + i * 70, 40, { c: '#e0cd96' })); }, 520, 380]]))(...a); let SIGN;
