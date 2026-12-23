// 收據壓板：夾板、空白副聯與鉛筆。尺寸 .26×.03×.34（放桌面，at 為底面中心，紙頭朝 −z）；正面淨空 .5。
import { THREE, PI, TAU, rig, sheet, board, text, paper, line, star, rng, state, model, clamp, closeup, planeAt, award, reveal, hot, touch, FONT } from './kit.js';

const PW = .182, PH = .262, CW = 600, CH = 864, N = 22, M = 30; let blank = null, press = null;
const layer = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
function form(c) { // 印刷的空白表格
  paper(c, CW, CH, '#e9ddbb', 31); star(c, 78, 66, 18, '#7b2f22'); text(c, '銀星大戲院', 112, 66, 34, { weight: 700, color: '#7b2f22', gap: 4 }); text(c, '寄物單　副聯', CW - 48, 68, 24, { align: 'right', color: '#7b2f22' }); line(c, 40, 104, CW - 40, 104, '#7b2f22', 3); line(c, 40, 110, CW - 40, 110, '#7b2f22', 1);
  for (const [s, y] of [['寄物人', 176], ['時　刻', 286], ['物　品', 396], ['櫃　號', 690]]) { text(c, s, 52, y, 27, { color: '#7b2f22', weight: 600 }); line(c, 40, y + 52, CW - 40, y + 52, 'rgba(123,47,34,.55)', 1.5); } line(c, 160, 118, 160, 742, 'rgba(123,47,34,.55)', 1.5); text(c, '憑單領取　遺失概不負責', CW / 2, 798, 22, { align: 'center', color: '#7b2f22' });
}
function strokes(c) { // 上一張留下的筆壓（白色為凹痕）
  c.lineCap = c.lineJoin = 'round'; const T = (s, x, y, z, r = -.03) => { c.save(); c.translate(x, y); c.rotate(r); c.font = `600 ${z}px ${FONT.kai}`; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.lineWidth = 1.6; c.strokeStyle = '#fff'; c.strokeText(s, 0, 0); c.restore(); };
  T('高 啟 明', 204, 182, 66); T('22:02', 210, 292, 70, -.02); c.strokeStyle = '#fff'; c.lineWidth = 5.5; const x = 330, y = 535; for (const r of [108, 101]) { c.beginPath(); c.ellipse(x, y, r, r * .97, .1, .1, TAU + .2); c.stroke(); } c.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * TAU / 3 + .08; c.beginPath(); c.ellipse(x + Math.cos(a) * 60, y + Math.sin(a) * 60, 27, 25, 0, 0, TAU + .3); c.stroke(); } c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); T('白', 462, 452, 58, .02);
  c.lineWidth = 15; c.beginPath(); for (let i = 0; i < 30; i++) c.lineTo(206 + (i % 2 ? 160 : 0) + i * 2.4, 672 + i * 1.4); c.stroke();
}
function compose(c, g) { // 底紙 → 石墨 → 凹痕留白
  const t = g.tmp.getContext('2d'), via = f => { t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, CW, CH); t.drawImage(g.mask, 0, 0); t.globalCompositeOperation = 'source-in'; f(); }; c.drawImage(blank, 0, 0); via(() => { t.fillStyle = '#4a474b'; t.fillRect(0, 0, CW, CH); }); c.globalAlpha = .58; c.drawImage(g.tmp, 0, 0); c.globalAlpha = 1; c.drawImage(g.dark, 0, 0); via(() => t.drawImage(press, 0, 0)); c.drawImage(g.tmp, 0, 0); c.globalAlpha = 1;
}
function ensure() { if (blank) return; blank = layer(); form(blank.getContext('2d')); press = layer(); const p = press.getContext('2d'); strokes(p); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#efe5c8'; p.fillRect(0, 0, CW, CH); }
/** 石墨筆觸：a→b，寬 w */
function graphite(g, x0, y0, x1, y1, r) {
  const d = g.dark.getContext('2d'), m = g.mask.getContext('2d'), L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 7)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1), W = 34;
  for (let i = 0; i < n * 9; i++) { const k = r(), o = (r() - .5) * 2 * W, a = 1 - Math.abs(o) / W * .55, x = x0 + (x1 - x0) * k + nx * o, y = y0 + (y1 - y0) * k + ny * o; d.strokeStyle = `rgba(40,38,42,${.15 * a})`; d.lineWidth = 1 + r() * 3.4; d.beginPath(); d.moveTo(x, y); d.lineTo(x + (x1 - x0) / n * 2 + (r() - .5) * 3, y + (y1 - y0) / n * 2 + (r() - .5) * 3); d.stroke(); }
  m.strokeStyle = 'rgba(255,255,255,.34)'; m.lineWidth = W * 1.9; m.lineCap = 'round'; m.beginPath(); m.moveTo(x0, y0); m.lineTo(x1 + .1, y1); m.stroke();
}
const newG = () => ({ dark: layer(), mask: layer(), tmp: layer() });
const row = (g, i, r) => { const y = 124 + (i + .5) * 640 / 13; graphite(g, 176, y, 560, y + (r() - .5) * 8, r); graphite(g, 560, y + 14, 176, y + 10 + (r() - .5) * 8, r); };
let done = null; const doneMat = () => { if (!done) { ensure(); const g = newG(), r = rng(4); for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) row(g, i, r); done = board(CW, CH, c => compose(c, g)); } return done.mat; };
let rear = null; const rearMat = () => (rear ||= board(300, 432, (c, w, h) => paper(c, w, h, '#e4d7b2', 9))).mat;
const DEF = { name: '寄物單壓痕', desc: '鉛筆塗過以後，上一張的筆跡浮了出來。櫃號那一格被反覆塗掉了。', kind: '文件', build: B => sheet(B, PW, PH, doneMat(), rearMat()), inspect: { rot: [-.1, .15, 0] } };

/** 收據壓板。塗出壓痕後取得【receipt】 */
export function receiptPad(api, zone, o) {
  model('receipt', DEF); ensure(); const R = rig(zone, o), { B } = R, S = state('receipt');
  B.box({ c: [0, .006, 0], size: [.232, .012, .33], mat: ['wood', { color: '#6b4327' }], bevel: .004 }); for (let i = 0; i < 4; i++) B.box({ c: [(i % 2) * .0012, .013 + i * .0011, .006 + (i % 3) * .0008], size: [PW, .001, PH], mat: ['paper', { color: '#e2d6b4' }] });
  B.box({ c: [0, .021, -.133], size: [.13, .008, .04], mat: ['metal', { normal: .25, color: '#8f8d84' }], bevel: .003 }); B.cyl({ c: [0, .027, -.148], r: .008, h: .11, axis: 'x', seg: 14, mat: ['metal', { normal: .25, color: '#a3a096' }] }); for (const s of [-1, 1]) B.torus({ c: [s * .036, .031, -.148], r: .012, t: .0018, rot: [0, PI / 2, 0], mat: ['metal', { normal: .25, color: '#a3a096' }], steps: 18, seg: 6 }); B.solid({ c: [0, .012, 0], size: [.232, .024, .33] });
  const g = newG(), r = rng(19), cells = new Uint8Array(N * M), top = R.part([0, .0178, .006], [-PI / 2, 0, 0]), b = board(CW, CH, c => compose(c, g)); let need = 0, got = 0;
  const pd = press.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, CW, CH).data, want = new Uint8Array(N * M); for (let y = 0; y < CH; y += 4) for (let x = 0; x < CW; x += 4) if (pd[(y * CW + x) * 4 + 3] > 90) want[Math.floor(y / CH * M) * N + Math.floor(x / CW * N)] = 1; need = want.reduce((a, q) => a + q, 0);
  sheet(top, PW, PH, b.mat, rearMat()); top.done(); const pad = hot(top, [0, 0, .004], [PW, PH, .012]);
  if (S.done) { for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) row(g, i, r); } else if (S.rows) for (let i = 0; i < 13; i++) if (S.rows >> i & 1) { row(g, i, r); row(g, i, r); mark(124 + (i + .5) * 640 / 13); } if (S.done || S.rows) b.draw(c => compose(c, g)); S.rows ||= 0;
  function mark(y, x0 = 176, x1 = 560) { for (let x = x0; x <= x1; x += 9) hit(x, y); }
  function hit(x, y) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = Math.floor((x + i * 24) / CW * N), q = Math.floor((y + j * 24) / CH * M); if (a < 0 || q < 0 || a >= N || q >= M) continue; const k = q * N + a; if (cells[k] < 3) { cells[k]++; if (cells[k] === 2 && want[k]) got++; } } }
  const pencil = R.part([.137, .008, .03], [PI / 2, 0, .06], n => { n.cyl({ c: [0, -.005, 0], r: .0038, h: .14, seg: 6, mat: ['plain', { metal: .12, normal: .3, color: '#a8742c', metal: .05 }] }); n.cyl({ c: [0, .0695, 0], r: .004, h: .012, seg: 12, mat: 'brass' }); n.cyl({ c: [0, .079, 0], r: .0036, h: .01, seg: 12, mat: ['plain', { color: '#8d3b34' }] }); n.cyl({ c: [0, -.084, 0], r: .0004, r2: .0038, h: .018, seg: 10, mat: ['wood', { color: '#c79a6a' }] }); n.cyl({ c: [0, -.0905, 0], r: .0002, r2: .0014, h: .006, seg: 8, mat: ['plain', { color: '#26262a' }] }); });
  const home = { p: pencil.obj.position.clone(), q: pencil.obj.quaternion.clone() }, W3 = new THREE.Vector3(), Q3 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.62, 0, -.5)); let view = null, last = null, dirty = 0, use = 0, kx = 0, ky = 0, snd = 0;
  const toPx = l => [(l.x / PW + .5) * CW, (.5 - l.y / PH) * CH], tip = (x, y) => { W3.set((x / CW - .5) * PW, .0188, (y / CH - .5) * PH + .006); };
  function rub(x, y) { if (last) { graphite(g, last[0], last[1], x, y, r); const L = Math.hypot(x - last[0], y - last[1]), n = Math.ceil(L / 16); for (let i = 1; i <= n; i++) hit(last[0] + (x - last[0]) * i / n, last[1] + (y - last[1]) * i / n); dirty = 1; if ((snd += L) > 150) { snd = 0; R.sfx('brush', [0, .02, 0], .5, 1.3 + Math.random() * .3); } } last = [x, y]; tip(x, y); use = 1; }
  function open() {
    if (S.done) { reveal(DEF); return; } if (view) return; kx = 200; ky = 150;
    view = closeup({ id: 'receipt', title: '收據壓板', cam: R.cam([0, .4, .13], [0, .012, .005], 40), hint: '紙上有字壓過的痕跡。按住鉛筆，把整張紙輕輕塗滿。', fill: 1.1, parts: [{ obj: pad, label: '空白副聯', verb: '用鉛筆塗', start(p, h) { last = null; const l = top.obj.worldToLocal(h.point.clone()); rub(...toPx(l)); }, drag(dx, dy, p, e) { const l = planeAt(e, top, 0); if (l) { const q = toPx(l); q[0] = clamp(q[0], 20, CW - 20); q[1] = clamp(q[1], 20, CH - 20); rub(...q); } }, end() { last = null; use = 0; check(); } }],
      onKey(a) { const dx = a === 'left' ? -1 : a === 'right' ? 1 : 0, dy = a === 'forward' ? -1 : a === 'back' ? 1 : 0; if (a === 'use' || a === 'jump') { last = [176, ky]; for (let i = 1; i <= 8; i++) rub(176 + i * 48, ky + (i % 2) * 10); last = null; ky = Math.min(760, ky + 46); if (ky >= 760) ky = 150; check(); return true; } if (!dx && !dy) return; if (dx) { last = [kx, ky]; kx = clamp(kx + dx * 90, 170, 565); rub(kx, ky); } if (dy) { last = [kx, ky]; ky = clamp(ky + dy * 36, 130, 765); rub(kx, ky); } last = null; check(); return true; },
      tick(dt) { if (dirty) { dirty = 0; b.draw(c => compose(c, g)); } const P = pencil.obj; if (use) { Q3v.set(0, .0915, 0).applyQuaternion(Q3).add(W3); P.position.lerp(Q3v, 1 - Math.exp(-30 * dt)); P.quaternion.slerp(Q3, 1 - Math.exp(-16 * dt)); } else { P.position.lerp(home.p, 1 - Math.exp(-6 * dt)); P.quaternion.slerp(home.q, 1 - Math.exp(-6 * dt)); } },
      onClose() { view = null; use = 0; pencil.obj.position.copy(home.p); pencil.obj.quaternion.copy(home.q); if (!S.done) { S.rows = 0; for (let i = 0; i < 13; i++) { const q = Math.floor((124 + (i + .5) * 640 / 13) / CH * M); let k = 0; for (let x = 6; x < 20; x++) k += cells[q * N + x] >= 2; if (k > 8) S.rows |= 1 << i; } touch(); } } });
  }
  const Q3v = new THREE.Vector3();
  function check() { const k = got / need; if (S.done) return; if (k > .86) { for (let i = 0; i < 13; i++) row(g, i, r); b.draw(c => compose(c, g)); award(api, 'receipt', 'receipt', { how: '鉛筆拓出壓痕' }); view?.close(); reveal(DEF); } else if (k > .15) view?.hint(k > .55 ? '字快出來了。再把空白的地方補滿。' : '灰底裡浮出白色的筆畫。繼續塗。'); }
  R.use({ id: 'receipt', c: [0, .02, 0], size: [.27, .06, .36], label: '收據壓板', verb: () => S.done ? '細看' : '查看', use: open });
  return { node: top, open };
}
