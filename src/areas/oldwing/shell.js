// 舊館外觀：一九○八年的紅磚樓、釘死的正門、北塔與四坡瓦頂。從後巷、碼頭、西巷與戲院屋頂都看得到。
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';
import { ownMat, pictureMat, drawTexture } from '../../engine/materials.js';
import { THREE, G, PI, FACE, F2, WINDOWS, wins, OLDWOOD, DARKWOOD, PALE, IRON, RUST, pl, spandrels, archRing, star, poly, hip, beam, rod, print, hand, rng } from './shared.js';
import { decal, peel, stain } from './build.js';
import { DOOR } from './tower.js';

const BRICK = ['brick', { color: '#6b4336' }], STONE = ['concrete', { color: '#7f7b70' }], PLAS = ['plaster', { color: '#7b7666' }], TILE = ['rooftile', { color: '#3d4649' }], PAINT = ['painted', { color: '#3f4f49' }];
const at = { n: (c, y, o) => [c, y, -56.15 - o], w: (c, y, o) => [-32.15 - o, y, c], e: (c, y, o) => [-17.85 + o, y, c], s: (c, y, o) => [c, y, -41.85 + o] }, OUT = { n: FACE.n, w: FACE.w, e: FACE.e, s: FACE.s };

export function shell() {
  const z = new Zone(ZONES['oldwing.shell']), H1 = 4.55, op = (side, from, y0, y1, extra = []) => [...WINDOWS.filter(w => w.side === side && w.zone !== 'tower' && w.y >= y0 && w.y < y1).map(w => ({ at: w.c - from, w: w.w, h: w.h, y: w.y - y0 })), ...extra], tw = (side, from) => wins('tower', side).map(w => ({ at: w.c - from, w: w.w, h: w.h, y: w.y - F2 }));
  const bands = [[-.3, H1], [H1, F2]], wall = (from, to, y, h, openings, mat) => z.wall({ from, to, y, h, t: .15, mat, openings });
  for (const [y0, y1] of bands) {
    const g = y0 < 0; wall([-32.15, -56.075], [-17.85, -56.075], y0, y1 - y0, op('n', -32.15, y0, y1, g ? [{ at: 7.15, w: 1.54, h: 2.27, y: .3 }] : []), BRICK); wall([-32.075, -56], [-32.075, -42], y0, y1 - y0, op('w', -56, y0, y1), BRICK);
    wall([-17.925, -56], [-17.925, -42], y0, y1 - y0, g ? [{ at: 2.5, w: 1.14, h: 2.17, y: .3 }] : [], BRICK); wall([-32.15, -41.925], [-17.85, -41.925], y0, y1 - y0, [], BRICK);
  }
  const TH = 13.55 - F2; wall([-32.15, -56.075], [-21.85, -56.075], F2, TH, tw('n', -32.15), PLAS); wall([-32.075, -56], [-32.075, -42], F2, TH, tw('w', -56), PLAS); wall([-32.15, -41.925], [-21.85, -41.925], F2, TH, [], PLAS); wall([-21.925, -56], [-21.925, -42], F2, TH, [...tw('e', -56), { at: DOOR.z + 56, w: DOOR.w + .14, h: DOOR.h + .07 }], PLAS);
  /* —— 線腳、壁柱、隅石 —— */
  const belt = (y, h, o, m, x0 = -32.15, x1 = -17.85) => { z.box({ c: [(x0 + x1) / 2, y, -56.15 - o / 2], size: [x1 - x0 + o * 2, h, o], mat: m }); z.box({ c: [(x0 + x1) / 2, y, -41.85 + o / 2], size: [x1 - x0 + o * 2, h, o], mat: m }); z.box({ c: [x0 - o / 2, y, -49], size: [o, h, 14.3], mat: m }); z.box({ c: [x1 + o / 2, y, -49], size: [o, h, 14.3], mat: m }); };
  belt(4.6, .24, .14, STONE); belt(4.42, .1, .08, STONE); belt(9.38, .2, .16, STONE); belt(9.2, .12, .09, STONE); belt(13.3, .16, .1, STONE, -32.15, -21.85); belt(10.02, .1, .06, STONE, -32.15, -21.85);
  { const y = .25, h = .9, o = .05, run = (c, w, d) => z.box({ c: [c[0], y, c[1]], size: [w, h, d], mat: STONE }); // 勒腳：在正門與窄道的門口斷開
    run([-29.02, -56.175], 6.36, o); run([-20.98, -56.175], 6.36, o); run([-25, -41.825], 14.4, o); run([-32.175, -49], o, 14.3); run([-17.825, -55.12], o, 2.06); run([-17.825, -47.38], o, 11.06); }
  for (const x of [-31.95, -27.3, -22.7, -18.05]) for (const [y, h] of [[.7, 3.67], [4.72, 4.42]]) { z.box({ at: [x, y, -56.2], size: [.46, h, .1], mat: BRICK }); z.box({ at: [x, y + h - .3, -56.22], size: [.56, .24, .15], mat: STONE }); z.box({ at: [x, y, -56.22], size: [.56, .22, .15], mat: STONE }); }
  for (const x of [-31.95, -22.05]) for (let i = 0; i < 7; i++) z.box({ c: [x, 10.32 + i * .42, -56.17], size: [i % 2 ? .34 : .52, .36, .05], mat: STONE });
  /* —— 窗 —— */
  for (const w of WINDOWS) if (w.kind === 'boarded' || w.kind === 'dark') outer(z, w); else if (w.kind === 'pane') { const e = w.side === 'e'; z.window({ c: [e ? -22 : -32, w.y + w.h / 2, w.c], w: w.w, h: w.h, rot: e ? FACE.e : FACE.w, panes: [2, 3], frame: ['wood', { color: '#4b4a3e' }], depth: .14 }); const B = z.at([e ? -21.85 : -32.15, w.y, w.c], e ? FACE.e : FACE.w); surround(B, w); }
  for (const [k, c, rot, w] of [[0, [-30.4, 12.3, -56.156], PI, 1.8], [2, [-23.6, 11.0, -56.156], PI, 1.6], [1, [-32.156, 12.4, -53.6], FACE.w, 2.2], [3, [-32.156, 11.2, -47.9], FACE.w, 2], [3, [-21.844, 12.4, -49.7], FACE.e, 2.2], [0, [-21.844, 10.5, -54.3], FACE.e, 1.3], [1, [-21.844, 12.2, -44.2], FACE.e, 1.8], [2, [-18.106, 9.98, -50.2], FACE.w, .9], [1, [-20, 9.98, -55.894], 0, .8]]) peel(z, k, c, rot, [w, w * .8]);
  for (const [k, c, rot, w, h] of [[51, [-27, 12.7, -41.844], 0, 4, 1.4], [52, [-21.843, 11.4, -52.2], FACE.e, 2.4, 3.6], [53, [-21.843, 12.1, -46.1], FACE.e, 2.2, 2.6], [54, [-30.6, 7.2, -56.158], PI, 2.4, 4], [55, [-20.4, 6.6, -56.158], PI, 2.6, 4.4], [56, [-25.2, 3.62, -56.158], PI, 4.4, 1.6]]) stain(z, k, c, [w, h], rot, '20,20,16');
  arch(z); entrance(z); roof(z); ghosts(z); gap(z); neighbours(z);
  z.roof(-32.2, -56.2, -17.8, -41.8, F2);
  for (const [x, zz, r, h] of [[-31.45, -56.15, PI, 9.1], [-18.6, -56.15, PI, 9.1]]) X.drainpipe(z, { at: [x, 0, zz], rot: r, h }); X.drainpipe(z, { at: [-17.85, 0, -46.2], rot: FACE.e, h: 9.05 }); X.drainpipe(z, { at: [-21.85, F2, -55.3], rot: FACE.e, h: 3.7 });
  z.finish(); return z;
}
const surround = (B, w, hood = true) => { for (const s of [-1, 1]) B.box({ c: [s * (w.w / 2 + .08), w.h / 2, .03], size: [.16, w.h + .1, .06], mat: STONE }); B.box({ c: [0, w.h + .11, .04], size: [w.w + .4, .2, .1], mat: STONE }); if (hood) B.box({ c: [0, w.h + .24, .08], size: [w.w + .52, .07, .18], mat: STONE }); B.box({ c: [0, -.05, .07], size: [w.w + .4, .1, .16], mat: STONE }); };
/** 不透明的舊窗：髒玻璃、百葉窗 */
function outer(z, w) {
  const B = z.at(at[w.side](w.c, w.y, 0), OUT[w.side]), r = rng(w.c * -7 + w.y); surround(B, w); B.plane({ c: [0, w.h / 2, -.1], size: [w.w, w.h], mat: ['plain', { color: '#12181a', rough: .16 }] });
  for (const s of [-1, 1]) { B.box({ c: [s * (w.w / 2 - .035), w.h / 2, -.075], size: [.07, w.h, .06], mat: PAINT }); B.box({ c: [0, w.h / 2 + s * (w.h / 2 - .035), -.075], size: [w.w, .07, .06], mat: PAINT }); } B.box({ c: [0, w.h / 2, -.07], size: [.05, w.h, .05], mat: PAINT }); for (const y of [.28, .54, .78]) B.box({ c: [0, w.h * y, -.075], size: [w.w, .035, .04], mat: PAINT });
  if (w.kind === 'dark') { for (let i = 0; i < 2; i++) { const px = (r() < .5 ? -1 : 1) * w.w / 4, py = w.h * [.14, .41, .66, .89][r() * 4 | 0]; B.plane({ c: [px, py, -.094], size: [w.w / 2 - .06, w.h * .2], mat: ['plain', { color: i ? '#3b3a30' : '#050708', rough: .9 }] }); } return; }
  for (const s of [-1, 1]) { const L = w.w / 2, lost = w.id === 'g2' && s > 0, S = B.at([s * (w.w / 2 + .01), 0, .07], [0, lost ? 0 : s * (w.id === 'g3' ? -2.6 : -.1 - r() * .12), lost ? -.09 : 0]); S.box({ c: [-s * .035, w.h / 2, 0], size: [.07, w.h, .035], mat: PAINT }); S.box({ c: [-s * (L - .045), w.h / 2, 0], size: [.07, w.h, .035], mat: PAINT }); for (const y of [.04, w.h / 2, w.h - .04]) S.box({ c: [-s * L / 2, y, 0], size: [L - .04, .08, .035], mat: PAINT }); for (let y = .13; y < w.h - .1; y += .085) { if (Math.abs(y - w.h / 2) < .06 || r() < .07) continue; S.box({ c: [-s * L / 2, y, 0], size: [L - .13, .07, .008], rot: [.65, 0, 0], mat: PAINT }); } }
}
/** 北塔拱窗：中央下格是可開的窗扇（在塔內），其餘固定 */
function arch(z) {
  const w = wins('tower', 'n')[0], r = w.r, ys = w.y + w.h - r, zc = -56, fr = ['metal', { color: '#39423f', rough: .55 }], glass = G.weather?.glass || ['glass']; spandrels(z, w.c, ys, r, -56.075, .15, PLAS);
  z.extrude({ shape: archRing(r - .07, r), depth: .14, at: [w.c, ys, zc - .07], mat: fr }); for (const s of [-1, 1]) z.box({ c: [w.c + s * (r - .035), (w.y + ys) / 2, zc], size: [.07, ys - w.y, .14], mat: fr }); z.box({ c: [w.c, w.y + .035, zc], size: [w.w, .07, .14], mat: fr }); z.box({ c: [w.c, ys, zc], size: [w.w, .07, .1], mat: fr });
  for (const s of [-1, 1]) { z.box({ c: [w.c + s * .6, (w.y + ys) / 2, zc], size: [.055, ys - w.y, .09], mat: fr }); z.box({ c: [w.c + s * 1.17, (w.y + ys) / 2, zc], size: [.03, ys - w.y, .05], mat: fr }); z.box({ c: [w.c + s * 1.18, w.y + .7, zc], size: [1.1, .03, .05], mat: fr }); } for (const R of [.62, 1.2]) z.extrude({ shape: archRing(R - .018, R + .018), depth: .05, at: [w.c, ys, zc - .025], mat: fr }); for (let i = 1; i < 6; i++) { const a = i * PI / 6; rod(z, [w.c + Math.cos(a) * .62, ys + Math.sin(a) * .62, zc], [w.c + Math.cos(a) * (r - .05), ys + Math.sin(a) * (r - .05), zc], .014, fr, 6); } z.extrude({ shape: star(.36), depth: .03, at: [w.c, ys + .3, zc - .015], mat: ['brass', { color: '#8a744a' }] });
  const sh = new THREE.Shape(); sh.moveTo(-r + .06, 0); sh.lineTo(r - .06, 0); sh.absarc(0, 0, r - .06, 0, PI, false); z.geom(new THREE.ShapeGeometry(sh, 24), glass, { c: [w.c, ys, zc] }); for (const s of [-1, 1]) z.plane({ c: [w.c + s * 1.18, (w.y + ys) / 2, zc], size: [1.12, ys - w.y - .06], mat: glass });
  z.extrude({ shape: archRing(r + .02, r + .3), depth: .12, at: [w.c, ys, -56.27], mat: STONE }); z.box({ c: [w.c, ys + r + .2, -56.26], size: [.34, .5, .2], mat: STONE }); for (const s of [-1, 1]) z.box({ c: [w.c + s * (r + .16), (w.y + ys) / 2, -56.21], size: [.28, ys - w.y, .12], mat: STONE }); z.box({ c: [w.c, w.y - .06, -56.27], size: [4.5, .12, .26], mat: STONE });
  // 塔裡沒有人在場時，從碼頭看上去：窗後一點燭火的暖色
  const n = z.node([w.c, 0, -55.9], PI, { body: 'none' }), t = drawTexture(256, 220, (x, W, H) => { x.fillStyle = '#090807'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W * .74, H * .8, 4, W * .74, H * .8, W * .62); g.addColorStop(0, '#ffb45c'); g.addColorStop(.12, '#b8662a'); g.addColorStop(.45, '#4a2a16'); g.addColorStop(1, 'rgba(12,9,8,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#0a0807'; x.fillRect(W * .3, H * .5, W * .1, H * .5); x.beginPath(); x.arc(W * .35, H * .47, W * .035, 0, 7); x.fill(); }); const gm = pictureMat(t, { glow: 1.1 }); n.plane({ c: [0, w.y + w.h / 2, 0], size: [w.w, w.h], mat: gm });
  for (const q of wins('tower', 'w').concat(wins('tower', 'e'))) { const e = q.side === 'e', c = z.group ? null : null; void c; n.plane({ c: [-((e ? -22.1 : -31.9) - w.c), q.y + q.h / 2, -(q.c + 55.9)], rot: (e ? FACE.e : FACE.w) - PI, size: [q.w, q.h], mat: ['plain', { color: '#0d0f10', rough: 1 }] }); } n.done({ cast: false });
  const upd = () => { n.obj.visible = !G.world.visible.has('tower'); }; G.bus.on('zone', () => setTimeout(upd, 0)); G.updaters.add(() => { const v = !G.world.visible.has('tower'); if (n.obj.visible !== v) n.obj.visible = v; });
}
/** 正門外：石階、破鐵架雨庇、少一個字的招牌 */
function entrance(z) {
  const c = -25, f = -56.15; z.box({ c: [c, .005, f - .34], size: [2.5, .03, .68], mat: STONE }); for (const s of [-1, 1]) z.box({ c: [c + s * .98, 1.2, f - .05], size: [.3, 2.4, .1], mat: STONE }); z.box({ c: [c, 2.5, f - .06], size: [2.5, .3, .14], mat: STONE });
  for (const s of [-1, 1]) { rod(z, [c + s * 1.35, 3.05, f], [c + s * 1.35, 3.05, f - 1.35], .02, IRON); rod(z, [c + s * 1.35, 3.8, f], [c + s * 1.35, 3.06, f - 1.3], .009, IRON); z.torus({ c: [c + s * 1.35, 2.86, f - .2], r: .17, t: .01, seg: 6, steps: 20, rot: [0, PI / 2, 0], mat: IRON }); } rod(z, [c - 1.35, 3.05, f - 1.35], [c + 1.35, 3.05, f - 1.35], .02, IRON); for (let i = 1; i < 6; i++) rod(z, [c - 1.35 + i * .45, 3.05, f], [c - 1.35 + i * .45, 3.05, f - 1.35], .011, IRON); for (const i of [0, 1, 3, 5]) z.box({ c: [c - 1.125 + i * .45, 3.07, f - (i === 3 ? .4 : .67)], size: [.43, .008, i === 3 ? .75 : 1.3], rot: i === 1 ? [0, .03, .02] : 0, mat: ['glass', { color: '#6b7c78', opacity: .4 }] });
  z.box({ c: [c, 3.74, f - .04], size: [3.4, .82, .06], mat: ['painted', { color: '#2f3b38' }] }); for (const s of [-1, 1]) z.box({ c: [c, 3.74 + s * .41, f - .06], size: [3.5, .06, .1], mat: OLDWOOD });
  const L = (t, x, y, r) => X.letters(z, { at: [x, y, f - .1], rot: [0, PI, 0], text: t, size: .52, depth: .05, mat: ['brass', { color: '#7a6a44' }] }); L('銀', c + 1, 3.74); L('座', c - 1, 3.74); decal(z, 'ghost-xing', { c: [c, 3.74, f - .073], rot: PI, size: [.62, .62], op: .55, draw: (x, w) => print(x, '星', w / 2, w / 2 + 6, w * .82, { c: '#141a19', w: 800 }) });
  // 掉下來的「星」字靠在牆邊
  X.letters(z, { at: [-22.95, .3, f - .13], rot: PI, text: '星', size: .52, depth: .05, mat: ['brass', { color: '#7a6a44' }] });
  X.puddle(z, { at: [-27.2, 0, -57.1], w: 1.7, d: .8, seed: 12 });
}
/** 四坡瓦頂、天溝、屋脊與風向星 */
function roof(z) {
  const q = hip(13.55, 17.2, .5); z.geom(poly([q.nw, q.sw, q.rs, q.rn]), TILE); z.geom(poly([q.ne, q.rn, q.rs, q.se]), TILE); z.geom(poly([q.nw, q.rn, q.ne]), TILE); z.geom(poly([q.sw, q.se, q.rs]), TILE);
  for (const [a, b] of [[q.nw, q.rn], [q.ne, q.rn], [q.sw, q.rs], [q.se, q.rs], [q.rn, q.rs]]) rod(z, a, b, .075, ['rooftile', { color: '#333b3e' }], 8);
  const y = 13.47; for (const [c, s] of [[[-27, y, -56.33], [11, .12, .36]], [[-27, y, -41.67], [11, .12, .36]], [[-32.33, y, -49], [.36, .12, 14.3]], [[-21.67, y, -49], [.36, .12, 14.3]]]) z.box({ c, size: s, mat: DARKWOOD }); for (const s of [-1, 1]) { z.solid({ c: [-27 + s * 2.75, 15.3, -49], size: [6.6, .1, 15], rot: [0, 0, -s * .5858] }); }
  X.gutter(z, { from: [-21.4, -56.5], to: [-21.4, -41.5], y: 13.5 }); X.gutter(z, { from: [-32.5, -56.55], to: [-21.5, -56.55], y: 13.5 });
  rod(z, [-27, 17.1, -51.4], [-27, 19.1, -51.4], .018, IRON); z.sphere({ c: [-27, 17.34, -51.4], r: .12, seg: 16, mat: IRON }); z.extrude({ shape: star(.34), depth: .03, at: [-27, 19.3, -51.4], rot: .5, mat: ['brass', { color: '#8d7a50' }] }); rod(z, [-27.5, 18.4, -51.4], [-26.5, 18.4, -51.4], .008, IRON); rod(z, [-27, 18.4, -51.9], [-27, 18.4, -50.9], .008, IRON);
  // 露台的女兒牆
  const pw = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), c = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], r = Math.atan2(-dz, dx); z.box({ at: [c[0], F2, c[2]], size: [L, .98, .25], rot: r, mat: PLAS, solid: true }); z.box({ at: [c[0], F2 + .98, c[2]], size: [L + .08, .07, .34], rot: r, mat: STONE }); };
  pw([-21.85, -56.025], [-17.85, -56.025]); pw([-17.975, -55.9], [-17.975, -44.62]); pw([-17.975, -43.38], [-17.975, -42.1]); pw([-21.85, -41.975], [-17.85, -41.975]);
}
/** 西牆褪色的大字、磚牆上的爬藤 */
function ghosts(z) {
  decal(z, 'ghostwall', { c: [-32.156, 3.0 + 4.2, -50.5], rot: FACE.w, size: [3.6, 3.4], w: 900, op: .5, draw: (x, w, h) => { x.fillStyle = 'rgba(214,202,166,.55)'; x.fillRect(20, 20, w - 40, h - 40); x.strokeStyle = 'rgba(80,28,22,.8)'; x.lineWidth = 12; x.strokeRect(46, 46, w - 92, h - 92); print(x, '銀星座', w / 2, h * .3, 230, { c: 'rgba(96,30,24,.9)', w: 900 }); print(x, '每夜開演', w / 2, h * .58, 120, { c: 'rgba(96,30,24,.8)' }); print(x, '雨天照常', w / 2, h * .8, 120, { c: 'rgba(96,30,24,.8)' }); x.globalCompositeOperation = 'destination-out'; const r = rng(77); for (let i = 0; i < 500; i++) { x.globalAlpha = .2 + r() * .7; x.fillRect(r() * w, r() * h, 6 + r() * 44, 3 + r() * 12); } } });
  const r = rng(63), leaf = pl('#26362a', .8), leaf2 = pl('#34452f', .8); for (let v = 0; v < 6; v++) { let x = -20.9 + v * .42 + r() * .2, y = 0; const pts = [[x, 0, -56.17]]; const top = 3 + r() * 5.6; while (y < top) { y += .5; x += (r() - .5) * .34; pts.push([x, y, -56.17 - r() * .02]); } z.tube({ points: pts, r: .008, seg: 5, steps: pts.length * 3, mat: pl('#3a3024', .9) }); for (const p of pts) for (let i = 0; i < 9; i++) z.box({ c: [p[0] + (r() - .5) * .44, p[1] + (r() - .5) * .5, -56.19 - r() * .05], size: [.07 + r() * .05, .08 + r() * .05, .004], rot: [(r() - .5) * .9, PI + (r() - .5) * .9, r() * 3], mat: r() < .5 ? leaf : leaf2 }); }
}
/** 舊館與新館之間、窄道外面的那一段牆 */
function gap(z) {
  z.wall({ from: [-17.85, -56.0], to: [-14.15, -56.0], y: -.3, h: 3.6, t: .2, mat: BRICK }); z.wall({ from: [-17.85, -52.47], to: [-14.15, -52.47], y: -.3, h: 3.6, t: .1, mat: BRICK }); z.box({ c: [-16, 3.34, -54.25], size: [3.7, .08, 3.9], mat: ['corrugated', { color: '#565c58' }], solid: true }); z.box({ c: [-16, 3.36, -56.12], size: [3.7, .12, .1], mat: STONE }); z.roof(-17.85, -56.1, -14.15, -52.4, 3.38);
  X.ventilator(z, { at: [-15.1, 3.38, -53.6], r: .22, h: .7 }); for (const x of [-17.2, -14.9]) z.box({ c: [x, 1.6, -56.12], size: [.12, 3.2, .06], mat: STONE });
  decal(z, 'nobill', { c: [-16.1, 1.55, -56.103], rot: PI, size: [1.5, .5], op: .6, draw: (x, w, h) => print(x, '禁止張貼', w / 2, h / 2 + 4, 110, { c: '#c9c2ac', w: 700 }) });
}
/** 南側低矮的鄰屋瓦頂：從露台、塔窗與戲院屋頂往下看 */
function neighbours(z) {
  const r = rng(5), hut = (x0, z0, x1, z1, y, rh) => { const cx = (x0 + x1) / 2, w = x1 - x0; z.box({ at: [cx, -.3, (z0 + z1) / 2], size: [w, y + .3, z1 - z0], mat: ['plasterworn', { color: '#6d6a5e' }], solid: true }); const a = [x0 - .25, y, z0 - .2], b = [x1 + .25, y, z0 - .2], c = [x0 - .25, y, z1 + .2], d = [x1 + .25, y, z1 + .2], e = [cx, y + rh, z0 - .2], f = [cx, y + rh, z1 + .2]; z.geom(poly([a, c, f, e]), TILE); z.geom(poly([b, e, f, d]), TILE); z.geom(poly([a, e, b]), PLAS); z.geom(poly([c, d, f]), PLAS); rod(z, e, f, .07, TILE, 8); z.roof(x0, z0, x1, z1, y + rh * .6); };
  hut(-31.6, -41.2, -25.4, -33.6, 5.2 + r() * .4, 1.7); hut(-24.8, -41.2, -18.6, -31.6, 4.4, 1.6); hut(-31.6, -32.9, -25.2, -22.6, 4.6, 1.8); hut(-24.6, -30.9, -18.6, -22.4, 5.3, 1.6);
}
