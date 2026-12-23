// 剪接桌：兩端倒片架、中間看片燈箱與小觀片器。尺寸 1.24×.40×.50（放桌面，at 為底面中心，操作面朝 +z）；正面淨空 .7。
import { BRASS, G, THREE, PI, rig, every, damp, board, text, paper, line, state, touch, harvest, legacy, reel, FONT } from './kit.js';

let cells = null;
/** 剪接桌 →【film】 */
export function filmstrip(api, zone, o) {
  const R = rig(zone, o), { B } = R, S = state('film'), cast = ['plain', { color: '#33413f', metal: .2, rough: .45, normal: .3 }], steel = ['metal', { color: '#a9a8a0', rough: .34, normal: .25 }], dark = ['plain', { color: '#17191a', rough: .4 }]; if (S.lamp === undefined) S.lamp = 1;
  const order = () => S.done ? [0, 1, 2, 3, 4, 5] : S.inst?.order || [4, 2, 5, 0, 3, 1], flip = () => S.done ? [0, 0, 0, 0, 0, 0] : S.inst?.flip || [0, 1, 0, 0, 1, 1];
  B.box({ c: [0, .011, 0], size: [1.24, .022, .5], mat: ['wood', { color: '#6b4428' }], bevel: .004 }); B.box({ c: [0, .0235, .02], size: [.72, .003, .42], mat: ['plain', { color: '#2f4a40', rough: .8 }] }); B.solid({ c: [0, .02, 0], size: [1.24, .04, .5] });
  // 倒片架
  const spools = [], crank = []; for (const s of [-1, 1]) {
    B.box({ c: [s * .5, .03, -.05], size: [.12, .018, .2], mat: cast, bevel: .004 }); B.extrude({ shape: [[-.055, 0], [.055, 0], [.022, .19], [.022, .235], [-.022, .235], [-.022, .19]], depth: .022, bevel: .004, at: [s * .5, .036, -.08], rot: 0, mat: cast }); B.cyl({ c: [s * .5, .25, -.058], r: .017, h: .05, axis: 'z', seg: 20, mat: steel });
    const n = R.part([s * .5, .25, -.012], 0, q => { reel(q, { r: .118, n: 3, metal: true, color: '#b9b7ad', film: s < 0 ? .72 : .5, w: .03 }); q.cyl({ c: [0, 0, .026], r: .012, h: .022, axis: 'z', seg: 16, mat: steel }); }); spools.push(n);
    crank.push(R.part([s * .5, .25, -.1], 0, q => { q.cyl({ c: [0, 0, 0], r: .012, h: .03, axis: 'z', seg: 16, mat: steel }); q.box({ c: [0, -.045, -.014], size: [.014, .1, .008], mat: steel, bevel: .003 }); q.cyl({ c: [0, -.088, -.036], r: .0105, h: .04, axis: 'z', seg: 14, mat: ['wood', { color: '#2b1a10' }] }); })); B.solid({ c: [s * .5, .2, -.03], size: [.24, .34, .14] });
  }
  const FILM = ['plain', { color: '#241712', rough: .3 }]; B.tube({ points: [[-.42, .19, -.012], [-.3, .11, -.012], [-.12, .1, -.012]], r: .0028, seg: 4, steps: 20, mat: FILM }); B.tube({ points: [[.45, .2, -.012], [.3, .11, -.012], [.12, .1, -.012]], r: .0028, seg: 4, steps: 20, mat: FILM });
  // 觀片器
  B.box({ c: [0, .11, -.09], size: [.24, .17, .15], mat: cast, bevel: .01 }); B.box({ c: [0, .205, -.09], size: [.1, .03, .1], mat: cast, bevel: .006 }); for (let i = 0; i < 5; i++) B.box({ c: [0, .2215, -.125 + i * .017], size: [.075, .002, .006], mat: dark }); B.box({ c: [0, .125, -.012], size: [.19, .118, .012], mat: dark, bevel: .004 }); for (const s of [-1, 1]) B.cyl({ c: [s * .1, .052, -.008], r: .012, h: .016, axis: 'z', seg: 18, mat: steel });
  const view = board(480, 282, c => { c.fillStyle = '#d9cda6'; c.fillRect(0, 0, 480, 282); }, { rough: .4, glow: .55, dim: 1 }); B.plane({ c: [0, .125, -.0055], size: [.168, .0987], mat: view.mat });
  // 看片燈箱：微微向前傾
  const T = [-.0, .032, .135], RX = [-PI / 2 + .2, 0, 0], deck = R.part(T, RX), D = B.at(T, RX); D.box({ c: [0, .01, -.002], size: [.66, .2, .024], mat: ['wood', { color: '#4e2f1c' }], bevel: .004 }); D.box({ c: [0, .01, .011], size: [.625, .165, .004], mat: BRASS, bevel: .001 });
  const lampMat = zone.glowMat('#ffe9bd', 1.5), pane = deck.child([0, .01, .0136], 0, { body: 'none' }); pane.box({ c: [0, 0, 0], size: [.6, .142, .001], mat: lampMat }); pane.done();
  const slides = Array.from({ length: 6 }, (_, i) => { const n = deck.child([(i - 2.5) * .0985, .01, .0148], 0, { body: 'none' }); n.box({ c: [0, 0, 0], size: [.0925, .082, .0009], mat: dark }); n.done(); const m = new THREE.Mesh(new THREE.PlaneGeometry(.0805, .0474), new THREE.MeshStandardMaterial({ color: '#8d8a80', roughness: .35, emissive: '#ffffff' })); m.position.z = .0008; n.obj.add(m); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const h = new THREE.Mesh(HOLE, lampMat); h.position.set((k - 3) * .0125, s * .0335, .0007); n.obj.add(h); } n.pic = m; return n; });
  // 桌上的工具：接片器、膠帶、白手套、油性筆
  B.box({ c: [.31, .031, -.09], size: [.13, .012, .07], mat: steel, bevel: .003 }); B.box({ c: [.31, .0385, -.09], size: [.128, .004, .018], mat: BRASS }); R.part([.262, .043, -.09], [0, 0, .5], q => { q.box({ c: [.045, 0, 0], size: [.1, .006, .014], mat: cast, bevel: .002 }); q.cyl({ c: [.094, .004, 0], r: .008, h: .016, seg: 14, mat: dark }); });
  B.torus({ c: [-.29, .037, -.1], r: .03, t: .0095, seg: 10, steps: 30, rot: [PI / 2, 0, 0], mat: ['plain', { color: '#d9c58c', rough: .3 }] }); B.cyl({ c: [-.215, .0285, -.02], r: .0038, h: .13, axis: 'x', rot: [0, .5, 0], seg: 10, mat: ['plain', { color: '#a83a2c' }] });
  { const g = ['fabric', { color: '#e6e1d2' }], q = B.at([-.32, .026, .0], [0, .7, 0]); q.box({ c: [0, .005, 0], size: [.075, .011, .085], mat: g, bevel: .005 }); for (let i = 0; i < 4; i++) q.box({ c: [-.029 + i * .019, .004, -.07 + Math.abs(i - 1.6) * .006], size: [.0165, .009, .066], mat: g, bevel: .004 }); }
  const tag = board(420, 130, (c, w, h) => { paper(c, w, h, '#e4d6b0', 5); text(c, '走廊定時花絮', w / 2, 44, 36, { align: 'center', weight: 700, color: '#7b2f22' }); line(c, 24, 70, w - 24, 70, '#7b2f22', 2); text(c, '試片袋　22:08 – 22:10', w / 2, 98, 28, { align: 'center', font: FONT.kai, color: '#26365a' }); }); B.at([.29, .0272, .02], [-PI / 2, 0, -.16]).plane({ c: [0, 0, 0], size: [.115, .0356], mat: tag.mat });
  function paint() { // 桌上的影格跟著謎題的排列走
    cells ||= harvest('mountMech', 'film', { done: true }, '.yjm-slide canvas').map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }); const a = order(), f = flip();
    slides.forEach((n, i) => { const t = cells[a[i]]; n.pic.material.map = n.pic.material.emissiveMap = t || null; n.pic.material.emissiveIntensity = S.lamp ? .75 : .04; n.pic.material.needsUpdate = true; n.obj.rotation.z = f[a[i]] ? PI : 0; n.obj.position.x = (i - 2.5) * (S.done ? .0927 : .0985); }); const c = cells[S.done ? 5 : a[0]]; if (c) view.draw((x, w, h) => { x.drawImage(c.image, 0, 0, w, h); });
    lampMat.color.set('#ffe9bd').multiplyScalar(S.lamp ? 1.5 : .16); view.mat.emissiveIntensity = S.lamp ? .55 : .03; view.mat.color.setScalar(S.lamp ? 1 : .5);
  }
  let built = false, turn = 0, w = 0; every(zone, dt => { if (!built) { built = true; paint(); } turn = Math.max(0, turn - dt); w = damp(w, turn > 0 ? 7 : 0, 4, dt); if (w > .02) { for (const n of spools) n.obj.rotation.z -= w * dt; for (const n of crank) n.obj.rotation.z -= w * dt; } });
  const open = () => legacy(api, 'film', S.done ? '接好的走廊試片' : '排列走廊影格', 'mountMech', { ev: 'film', how: '接好走廊試片', closed: paint, after() { turn = 1.6; R.sfx('reel', [0, .2, 0]); paint(); G.ui.caption('六格畫面接成一條，嵌進了觀片器。'); } });
  R.use({ id: 'film', c: [0, .06, .14], size: [.68, .1, .22], label: '剪接桌', verb: () => S.done ? '再看一次' : '排列影格', use: open });
  R.use({ id: 'film.rewind', c: [.5, .22, -.03], size: [.26, .3, .16], label: '倒片架', verb: '搖動', use() { turn = 1.6; R.sfx('reel', [.5, .25, 0]); } }); R.use({ id: 'film.rewind2', c: [-.5, .22, -.03], size: [.26, .3, .16], label: '倒片架', verb: '搖動', use() { turn = 1.6; R.sfx('reel', [-.5, .25, 0]); } });
  R.use({ id: 'film.lamp', c: [0, .14, -.06], size: [.24, .19, .13], label: '觀片燈', verb: () => S.lamp ? '關掉' : '打開', use() { S.lamp = S.lamp ? 0 : 1; touch(); R.sfx('switch', [.1, .05, 0]); paint(); } });
  return { open };
}
const HOLE = new THREE.PlaneGeometry(.0056, .0062);
