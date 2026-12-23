// 售票亭的碎票與手動打票機。尺寸 .46×.21×.3（放櫃檯上，at 為底面中心）；正面淨空 .6。
import { G, THREE, PI, rig, sheet, board, text, paper, line, disc, starShape, torn, rng, state, tween, model, FONT, legacy, reveal } from './kit.js';

const W = .168, H = .064, INK = '#1f5a55', RED = '#a8392b'; let art = null;
function front(c, w, h) {
  paper(c, w, h, '#ecdcb0', 11); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 1.5; c.strokeRect(21, 21, w - 42, h - 42);
  const cx = 168, cy = 208; c.save(); c.beginPath(); c.arc(cx, cy, 122, PI, 0); c.lineTo(cx + 122, h - 52); c.lineTo(cx - 122, h - 52); c.closePath(); c.fillStyle = '#d9cfa4'; c.fill(); c.lineWidth = 4; c.stroke(); c.clip(); disc(c, cx + 26, cy + 14, 74, '#cf5842'); c.fillStyle = INK; c.fillRect(cx - 122, cy + 42, 244, 140); for (let i = 0; i < 9; i++) { c.strokeStyle = '#d9cfa4'; c.lineWidth = 2; c.beginPath(); for (let x = -122; x < 122; x += 6) c.lineTo(cx + x, cy + 54 + i * 12 + Math.sin(x * .07 + i) * 3); c.stroke(); }
  c.fillStyle = '#f1e6c4'; c.beginPath(); c.moveTo(cx - 74, cy + 62); c.lineTo(cx - 64, cy - 62); c.lineTo(cx - 38, cy - 62); c.lineTo(cx - 28, cy + 62); c.fill(); c.fillStyle = INK; for (const y of [-40, -4, 32]) c.fillRect(cx - 71 + (y + 62) * -.04, cy + y, 44, 13); c.fillRect(cx - 68, cy - 90, 34, 28); c.beginPath(); c.moveTo(cx - 74, cy - 90); c.lineTo(cx - 51, cy - 112); c.lineTo(cx - 28, cy - 90); c.fill(); c.restore();
  text(c, '銀星大戲院', 512, 68, 34, { align: 'center', weight: 600, color: INK, gap: 10 }); text(c, '《潮汐以南》', 500, 140, 62, { align: 'center', weight: 700, color: INK }); text(c, '首映會', 512, 212, 32, { align: 'center', color: RED, weight: 700, gap: 12 }); text(c, '1968.11.16', 512, 266, 46, { align: 'center', weight: 700, color: INK, font: FONT.latin }); text(c, 'SILVER STAR GRAND CINEMA', 512, 316, 17, { align: 'center', color: INK, font: FONT.latin, gap: 3 }); line(c, 372, 236, 652, 236, INK, 2);
  c.setLineDash([7, 8]); line(c, 706, 20, 706, h - 20, INK, 3); c.setLineDash([]); text(c, '貴賓票', 836, 86, 40, { align: 'center', weight: 700, color: RED, gap: 6 }); text(c, 'B', 796, 172, 74, { align: 'center', weight: 700, font: FONT.latin, color: INK }); text(c, '排', 858, 182, 34, { align: 'center', color: INK }); text(c, '07', 796, 262, 66, { align: 'center', weight: 700, font: FONT.latin, color: INK }); text(c, '座', 868, 270, 34, { align: 'center', color: INK }); text(c, '憑票入場．不得轉讓', 836, 326, 19, { align: 'center', color: INK });
  const r = rng(3); c.strokeStyle = 'rgba(90,60,30,.35)'; for (const [a, b] of [[[0, 190], [980, 196]], [[330, 0], [322, 380]], [[676, 0], [690, 380]]]) { c.lineWidth = 2; c.beginPath(); c.moveTo(...a); for (const p of torn(a, b, r, 7, 30)) c.lineTo(...p); c.lineTo(...b); c.stroke(); }
}
function back(c, w, h) {
  paper(c, w, h, '#e6d5a8', 23); line(c, 60, 300, w - 60, 300, 'rgba(120,80,40,.3)', 2); c.save(); c.translate(w * .48, h * .45); c.rotate(-.045); text(c, '後台分機', -190, 0, 62, { font: FONT.kai, color: '#20304e', align: 'center' }); text(c, '427', 130, 2, 100, { font: FONT.kai, color: '#20304e', align: 'center' }); c.strokeStyle = '#20304e'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, 62); c.bezierCurveTo(90, 50, 190, 72, 276, 52); c.stroke(); c.restore(); text(c, '遺失恕不補發', w / 2, h - 36, 18, { align: 'center', color: '#8a7448' });
}
/** 貴賓票模型（背包與檢視共用） */
export function ticketModel(B) {
  art ||= [board(980, 374, front), board(980, 374, back)]; const s = new THREE.Shape(), r = rng(5), c = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]; s.moveTo(...c[0]); for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; for (const p of torn(a, b, r, .0006, 22)) s.lineTo(...p); s.lineTo(...b); } const st = starShape(.0062, .45), h = new THREE.Path(st.getPoints().map(p => new THREE.Vector2(p.x + .073, p.y - .0215))); s.holes.push(h); sheet(B, W, H, art[0].mat, art[1].mat, { shape: s, t: .0006 });
}
const DEF = { name: '首映貴賓票', desc: '六片碎紙拼回一張票。右下角打著星形孔。', build: ticketModel, inspect: { rot: [.1, -.25, 0] } };

/** 碎票＋打票機。拼回後取得【ticket】 */
export function ticket(api, zone, o) {
  model('ticket', DEF); const R = rig(zone, o), { B } = R, S = state('ticket');
  // 打票機：鑄鐵底座、壓柄、票槽
  B.box({ c: [.1, .014, -.03], size: [.15, .028, .2], mat: ['plain', { metal: .12, normal: .3, color: '#2b3a3a' }], bevel: .006 }); B.box({ c: [.1, .07, -.095], size: [.07, .11, .05], mat: ['plain', { metal: .12, normal: .3, color: '#2b3a3a' }], bevel: .012 }); B.box({ c: [.1, .043, -.005], size: [.09, .014, .1], mat: ['metal', { normal: .25, color: '#8d8b80' }], bevel: .003 }); B.box({ c: [.1, .062, .0], size: [.082, .008, .08], mat: ['metal', { normal: .25, color: '#a8a598' }], bevel: .002 }); B.cyl({ c: [.1, .082, .0], r: .013, h: .036, seg: 16, mat: 'brass' });
  const st = starShape(.012, .45); B.geom(new THREE.ExtrudeGeometry(st, { depth: .003, bevelEnabled: false }), 'brass', { c: [.1, .029, .058], rot: [-PI / 2, 0, 0] }); B.solid({ c: [.1, .06, -.03], size: [.15, .12, .2] });
  const lever = R.part([.1, .118, -.095], 0, n => { n.cyl({ c: [0, 0, 0], r: .012, h: .076, axis: 'x', seg: 14, mat: ['metal', { normal: .25, color: '#77756b' }] }); n.box({ c: [0, .012, .075], size: [.02, .014, .15], rot: [-.12, 0, 0], mat: ['metal', { normal: .25, color: '#8d8b80' }], bevel: .004 }); n.sphere({ c: [0, .03, .16], r: .017, seg: 16, mat: ['plain', { color: '#6d1f1a', rough: .3 }] }); n.cyl({ c: [0, -.004, .095], r: .008, h: .026, seg: 10, mat: ['metal', { normal: .25, color: '#a8a598' }] }); });
  // 紙屑盤與六片碎票
  B.cyl({ at: [-.1, 0, .02], r: .088, r2: .1, h: .012, seg: 36, mat: ['wood', { color: '#4a2a18' }] }); B.torus({ c: [-.1, .0125, .02], r: .097, t: .004, seg: 8, steps: 40, rot: [PI / 2, 0, 0], mat: ['wood', { color: '#5a3520' }] });
  const bits = R.part([-.1, .0125, .02], 0, n => {
    art ||= [board(980, 374, front), board(980, 374, back)]; const r = rng(41);
    for (let i = 0; i < 6; i++) { const cx = i % 3, cy = i / 3 | 0, w = W / 3, h = H / 2, s = new THREE.Shape(), P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; s.moveTo(...P[0]); for (let k = 0; k < 4; k++) { for (const p of torn(P[k], P[(k + 1) % 4], r, .0016, 10)) s.lineTo(...p); s.lineTo(...P[(k + 1) % 4]); } const g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv; for (let j = 0; j < p.count; j++) uv.setXY(j, (p.getX(j) + (cx - 1) * w) / W + .5, (p.getY(j) + (cy - .5) * h) / H + .5); const a = i / 6 * 6.28 + .4, q = .052; n.geom(g, art[0].mat, { c: [Math.cos(a) * q, .0012 + i * .0009, Math.sin(a) * q * .95], rot: [-PI / 2 + (r() - .5) * .12, (r() - .5) * .1, a + r() * 2], uv: 'keep' }); }
  });
  const sync = () => { bits.obj.visible = !S.done; }; sync();
  let swing = 0; const punch = () => { if (swing) return; swing = 1; R.sfx('punch', [.1, .06, 0]); tween(.5, (k, t) => { lever.obj.rotation.x = Math.sin(t * PI) * .34; }, () => { swing = 0; lever.obj.rotation.x = 0; }); };
  R.use({ id: 'ticket.punch', c: [.1, .09, -.01], size: [.16, .18, .24], label: '打票機', verb: '壓下', use() { punch(); if (!S.punched) { S.punched = 1; G.state.touch(); G.ui.caption('刀模是一顆星。貴賓票專用。'); } } });
  R.use({ id: 'ticket', c: [-.1, .03, .02], size: [.23, .08, .23], label: '撕碎的票', verb: '拼回', enabled: () => !S.done, use() {
    R.sfx('paper', [-.1, .02, 0]); legacy(api, 'ticket', '撕碎的貴賓票', 'mountDial', { ev: 'ticket', how: '拼回碎票', after() { sync(); reveal(DEF, { kind: '文件', hint: '拖曳旋轉　滾輪拉近　R 翻到背面' }); } });
  } });
  return { node: bits };
}
