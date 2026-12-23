// 鏡框、台口、腳燈、大幕與上台的木階。蓋在 hall 區，觀眾席與售票大廳看進來都完整。
import { THREE, G, X, SHARE, PI, H2, sin, cos, gilt, walnut, dark, cream, vel, black, flat, surf, rod, polyTube } from './common.js';

const W = 7.5, H = 6.6;
export function proscenium(z) {
  /* 牆與金框 */
  z.wall({ from: [-11, -38.85], to: [11, -38.85], y: -1.25, h: 10.45, t: .3, mat: cream, faces: { n: ['brick', { color: '#4b4039' }] }, openings: [{ at: 11, w: W * 2, h: H, y: 1.25 }] });
  for (const s of [-1, 1]) { const x = s * (W + .3), y0 = 0; z.box({ c: [x, 3.3, -38.64], size: [.62, 6.6, .14], mat: cream, bevel: .02 }); for (let i = 0; i < 4; i++) z.cyl({ at: [x - .2 + i * .135, .62, -38.575], r: .036, h: 5.2, seg: 10, mat: gilt }); z.box({ at: [x, y0, -38.62], size: [.74, .56, .22], mat: cream, bevel: .03 }); z.box({ c: [x, .6, -38.6], size: [.7, .08, .24], mat: gilt, bevel: .02 }); z.box({ c: [x, 5.96, -38.6], size: [.72, .12, .26], mat: gilt, bevel: .03 }); z.geom(new THREE.SphereGeometry(.2, 18, 10, 0, PI * 2, 0, H2), gilt, { c: [x, 6.05, -38.6], uv: 1 }); z.box({ c: [s * (W + .02), 3.3, -38.62], size: [.07, 6.6, .12], mat: gilt, bevel: .02 }); }
  z.box({ c: [0, H + .42, -38.62], size: [16.5, .76, .16], mat: cream, bevel: .02 }); z.box({ c: [0, H + .04, -38.6], size: [15.1, .08, .16], mat: gilt, bevel: .02 }); z.box({ c: [0, H + .84, -38.58], size: [16.7, .12, .26], mat: gilt, bevel: .035 }); z.box({ c: [0, H + .74, -38.6], size: [16.6, .05, .2], mat: cream });
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * .62; if (Math.abs(x) < 1.7) continue; z.sphere({ c: [x, H + .42, -38.54], r: .085, scale: [1.5, 1, .5], seg: 12, mat: gilt }); for (const s of [-1, 1]) z.geom(polyTube(Array.from({ length: 7 }, (_, k) => [s * (.06 + k * .04), .1 * sin(k / 6 * PI) * s, 0]), .012, 5), gilt, { c: [x, H + .42, -38.53], uv: 1 }); }
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = H2 + i * PI / 5, r = i % 2 ? .19 : .46; i ? sh.lineTo(cos(a) * r, sin(a) * r) : sh.moveTo(cos(a) * r, sin(a) * r); }
  z.lathe({ at: [0, H + .62, -38.55], rot: [H2, 0, 0], seg: 40, points: [[.68, 0], [.68, .05], [.62, .1], [.58, .06], [.001, .05]], mat: gilt }); z.extrude({ shape: sh, depth: .06, bevel: .02, at: [0, H + .6, -38.49], mat: ['metal', { color: '#d6d2c0', rough: .3, normal: .3 }] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) z.geom(polyTube(Array.from({ length: 14 }, (_, k) => { const t = k / 13; return [s * (.62 + t * (.5 + i * .16)), .16 - i * .16 + .1 * sin(t * PI * 1.4), .02]; }), .032 - i * .005, 7), gilt, { c: [0, H + .58, -38.53], uv: 1 });
  /* 台口：深色木裙板 */
  z.box({ at: [0, -1.2, -38.55], size: [15.8, 1.2, .9], mat: walnut, faces: { py: ['planks', { color: '#4a3220' }] }, solid: true, surface: 'wood' }); z.box({ c: [0, -.04, -38.075], size: [15.9, .1, .09], mat: ['wood', { color: '#5a3824' }], bevel: .025 }); for (let i = 0; i < 14; i++) { const x = (i - 6.5) * 1.12; z.box({ c: [x, -.52, -38.085], size: [.94, .62, .03], mat: walnut, bevel: .01, seg: 1 }); z.box({ c: [x, -.52, -38.068], size: [.72, .4, .014], mat: dark, bevel: .006, seg: 1 }); } z.box({ c: [0, -.82, -38.08], size: [15.8, .14, .05], mat: dark });
  /* 腳燈 */
  const foot = z.glowMat('#ffc88a', 2), dead = ['glass', { color: '#3a332c', opacity: .8 }], hood = ['metal', { color: '#8a6d3a', rough: .42, normal: .3, side: 2 }];
  for (let i = 0; i < 11; i++) { const x = -7 + i * 1.4; z.geom(surf((u, v) => { const a = u * PI, b = v * H2; return [cos(a) * .15, sin(b) * .17, sin(a) * cos(b) * .1]; }, 16, 6, { uw: .4, vh: .2 }), hood, { c: [x, 0, -38.22], uv: 1 }); z.cyl({ c: [x, .012, -38.25], r: .05, h: .024, seg: 16, mat: black }); if (i !== 2) z.sphere({ c: [x, .068, -38.25], r: .038, seg: 14, mat: foot }); }
  const L = [z.light({ at: [-4, .42, -38.55], color: '#ffba72', intensity: 7, distance: 7.5, circuit: 'stage', mats: [foot], priority: 1.5 }), z.light({ at: [4, .42, -38.55], color: '#ffba72', intensity: 7, distance: 7.5, circuit: 'stage', priority: 1.5 })];
  z.item({ id: 'hall.bulb3', name: '第三顆腳燈', desc: '玻璃燻黑了一圈。鎢絲斷成兩截，搖一搖會響。', take: false, at: [-4.2, .068, -38.25], build: B => { B.sphere({ c: [0, 0, 0], r: .038, seg: 18, mat: dead }); B.cyl({ c: [0, -.038, 0], r: .015, h: .03, seg: 14, mat: 'brass' }); rod(B, [-.012, -.02, 0], [-.012, .01, 0], .0012, black, 4); rod(B, [.012, -.02, 0], [.014, .002, 0], .0012, black, 4); B.cyl({ c: [0, -.0535, 0], r: .012, h: .002, seg: 14, mat: flat('#c9b26a') }); }, inspect: { hint: '燈頭底下黏著一小塊膠布，寫著「等經費」。' } });
  /* 臨時木階 */
  z.stairs({ from: [5.6, -.9, -36.95], to: [5.6, 0, -38.1], width: 1.1, steps: 5, mat: ['wood', { color: '#5b3f28' }], side: walnut, rail: 'right', railMat: 'brass', solidUnder: true });
  /* 大幕 */
  const C = X.curtain(z, { id: 'stage.curtain', at: [0, 0, -39.2], w: 15.2, h: 6.55, open: .15, color: '#7a151d', trigger: { at: [-8.15, 1.25, -39.005], rot: PI, h: 4.4 } }); C.op.speed = .32;
  const op = C.op, api = {
    get amount() { return op.amount; },
    /** 立刻定位，0 全閉、1 全開 */
    set(a) { op.speed = .32; op.go(a, { instant: true, quiet: true }); api.clear?.(a > .9); },
    /** sec 秒內拉到 a */
    go(a, sec = 3) { op.speed = Math.max(.25, Math.abs(a - op.amount)) / Math.max(.1, sec); op.go(a); api.clear?.(a > .9); },
    /** 由主舞台登記：全開時先把落下的銀幕收起，演完再還原 */
    clear: null,
  };
  op.onRest = () => { op.speed = .32; }; G.world.curtain = api; SHARE.foot = L; return L;
}
