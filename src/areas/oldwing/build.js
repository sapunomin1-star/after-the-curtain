// 舊館共用建築片段：兩段式牆面、釘死的窗、柱、破天花、貼花、痕跡。
import { THREE, G, PI, FACE, OLDWOOD, DARKWOOD, PALE, IRON, pl, wins, rng, beam, sheet, album, chalk } from './shared.js';
import { pictureMat, drawTexture } from '../../engine/materials.js';

/** 牆：下段護牆板、上段壁面，共用同一組開口（開口 y 相對 y） */
export function dado(z, { from, to, y = 0, h, dh = 1.05, t = .15, low = ['planks', { color: '#4a3322' }], high, openings = [], skirt = DARKWOOD, faces }) {
  const lo = openings.filter(o => (o.y || 0) < dh).map(o => ({ ...o, h: Math.min(o.h, dh - (o.y || 0)) })), hi = openings.filter(o => (o.y || 0) + o.h > dh).map(o => { const b = Math.max(0, (o.y || 0) - dh); return { ...o, y: b, h: (o.y || 0) + o.h - dh - b }; });
  z.wall({ from, to, y, h: dh, t, mat: low, openings: lo, skirt, skirtH: .2 }); z.wall({ from, to, y: y + dh, h: h - dh, t, mat: high, openings: hi, faces });
  const dx = to[0] - from[0], dz = to[1] - from[1], L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx); let cur = 0; const seg = (a, b) => { if (b - a > .02) z.box({ c: [from[0] + dx / L * (a + b) / 2, y + dh, from[1] + dz / L * (a + b) / 2], size: [b - a, .05, t + .05], rot: yaw, mat: DARKWOOD }); };
  for (const o of [...openings].sort((a, b) => a.at - b.at)) { if ((o.y || 0) > dh || (o.y || 0) + o.h < dh) continue; seg(cur, o.at - o.w / 2); cur = o.at + o.w / 2; } seg(cur, L);
}
/** 面朝室內的局部座標：side 牆、c 沿牆、y 高、in 離牆內面距離 */
export function onWall(side, c, y, inset = 0) { const k = { n: [c, y, -55.85 + inset], s: [c, y, -42.15 - inset], w: [-31.85 + inset, y, c], e: [-18.15 - inset, y, c] }; return k[side]; }
export const inward = { n: FACE.s, s: FACE.n, w: FACE.e, e: FACE.w };
/** 室內側的窗：釘死的木板或蒙塵玻璃，背後透一點街光 */
export function innerWindow(z, w, { glow = '#6d8894', k = .5, xE } = {}) {
  const p = onWall(w.side, w.c, w.y + w.h / 2, -.075); if (w.side === 'e' && xE !== undefined) p[0] = xE; const B = z.at(p, inward[w.side]), r = rng(w.c * -13 + w.y), f = .09; // 局部 +z 朝室內
  for (const s of [-1, 1]) { B.box({ c: [s * (w.w / 2 - .03), 0, 0], size: [.06, w.h, .16], mat: OLDWOOD }); B.box({ c: [0, s * (w.h / 2 - .03), 0], size: [w.w, .06, .16], mat: OLDWOOD }); B.box({ c: [s * (w.w / 2 + f / 2), 0, .09], size: [f, w.h + f * 2, .035], mat: DARKWOOD }); } B.box({ c: [0, w.h / 2 + f / 2, .095], size: [w.w + f * 3, f * 1.2, .05], mat: DARKWOOD }); B.box({ c: [0, -w.h / 2 - .02, .13], size: [w.w + .22, .045, .16], mat: DARKWOOD });
  const gm = paneGlow(glow, k); B.plane({ c: [0, 0, -.045], size: [w.w - .06, w.h - .06], mat: gm });
  B.box({ c: [0, 0, -.02], size: [.035, w.h, .035], mat: OLDWOOD }); for (const y of [-.25, .02, .3]) B.box({ c: [0, y * w.h, -.02], size: [w.w, .03, .035], mat: OLDWOOD }); B.solid({ c: [0, 0, 0], size: [w.w, w.h, .1], surface: 'glass' });
  if (w.kind === 'boarded') { let y = -w.h / 2 + .06; while (y < w.h / 2 - .1) { const h = .19 + r() * .07, a = (r() - .5) * .05; if (r() > .05) { B.box({ c: [(r() - .5) * .06, y + h / 2, .085 + r() * .006], size: [w.w + .1 + r() * .1, h - .012, .022], rot: [0, 0, a], mat: PALE }); for (const s of [-1, 1]) B.cyl({ c: [s * (w.w / 2 - .02), y + h / 2, .1], r: .006, h: .01, axis: 'z', seg: 6, mat: IRON }); } y += h + .004 + r() * .022; } }
  return { B, gm };
}
/** 髒玻璃後面的街光：下亮上暗、雨痕與霉斑 */
const PG = new Map();
function paneGlow(col, k) { const key = col + k; let m = PG.get(key); if (m) return m; const c = new THREE.Color(col), hex = f => `rgb(${[c.r, c.g, c.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255 * f)).join(',')})`; m = pictureMat(drawTexture(256, 420, (x, w, h) => { const r = rng(31), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hex(.34)); g.addColorStop(.55, hex(.62)); g.addColorStop(1, hex(.95)); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const a = r() * w, b = r() * h; x.strokeStyle = `rgba(${r() < .6 ? '8,14,16' : '210,226,230'},${.05 + r() * .12})`; x.lineWidth = 1 + r() * 5; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - .5) * 8, b + 20 + r() * 90); x.stroke(); } for (let i = 0; i < 26; i++) { const a = r() * w, b = r() < .5 ? r() * 60 : h - r() * 80, R = 16 + r() * 50, q = x.createRadialGradient(a, b, 0, a, b, R); q.addColorStop(0, 'rgba(10,12,10,.4)'); q.addColorStop(1, 'rgba(10,12,10,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); } }), { glow: k }); m.userData.shared = true; PG.set(key, m); return m; }
/** 鑄鐵柱 */
export function column(z, x, zz, y, h, r = .1) { z.lathe({ at: [x, y, zz], seg: 20, points: [[r * 2, 0], [r * 2, .08], [r * 1.5, .12], [r * 1.6, .2], [r * 1.1, .26], [r, .5], [r * .86, h - .55], [r * 1.05, h - .5], [r * .95, h - .46], [r * 1.2, h - .3], [r * 2, h - .1], [r * 2.2, h - .08], [r * 2.2, h]], mat: ['painted', { color: '#3c4a44' }] }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; z.box({ c: [x + Math.cos(a) * r * 1.45, y + h - .22, zz + Math.sin(a) * r * 1.45], size: [.018, .16, .045], rot: [0, -a, .5], mat: 'brass' }); } z.solid({ at: [x, y, zz], size: [r * 2.3, h, r * 2.3], surface: 'metal' }); }
/** 破掉的天花：洞口邊緣的木條、垂下的灰泥片。rect 洞、y 天花底 */
export function broken(z, [x0, z0, x1, z1], y, up = .12, seed = 1) {
  const r = rng(seed * 91); z.box({ c: [(x0 + x1) / 2, y + up + .01, (z0 + z1) / 2], size: [x1 - x0 + .1, .015, z1 - z0 + .1], mat: ['planks', { color: '#2a2018' }] });
  for (const x of [x0, x1]) z.box({ c: [x, y + up / 2, (z0 + z1) / 2], size: [.02, up, z1 - z0], mat: DARKWOOD }); for (const q of [z0, z1]) z.box({ c: [(x0 + x1) / 2, y + up / 2, q], size: [x1 - x0, up, .02], mat: DARKWOOD });
  for (let x = x0 + .05; x < x1; x += .085) { const a = r() < .35 ? r() * .5 : 0, b = r() < .35 ? r() * .5 : 0; const L = (z1 - z0) * (1 - a - b); if (L < .1 || r() < .12) continue; z.box({ c: [x, y + .012, z0 + (z1 - z0) * a + L / 2], size: [.03, .008, L], rot: [(r() - .5) * .02, 0, 0], mat: PALE }); }
  for (let i = 0; i < 16; i++) { const s = r() * 4 | 0, t = r(), px = s < 2 ? x0 + (x1 - x0) * t : s === 2 ? x0 : x1, pz = s < 2 ? s ? z1 : z0 : z0 + (z1 - z0) * t; z.box({ c: [px + (r() - .5) * .12, y - .01 - r() * .03, pz + (r() - .5) * .12], size: [.1 + r() * .22, .018, .1 + r() * .2], rot: [(r() - .5) * .5, r() * 3, (r() - .5) * .5], mat: ['plaster', { color: '#a9a08a' }] }); }
}
/** 貼花：半透明的一張畫（污漬、粉筆、剝落的字），平面朝局部 +z */
const DEC = new Map();
export function decal(z, key, { c, rot = 0, size, w = 512, h, draw, rough = .95, op = 1 }) {
  const hh = h || Math.round(w * size[1] / size[0]); let m = DEC.get(key); if (!m) { m = pictureMat(drawTexture(w, hh, draw), { rough, transparent: true }); m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -3; m.opacity = op; m.name = 'plain'; DEC.set(key, m); }
  z.plane({ c, rot, size, mat: m });
}
export const FLOOR = [-PI / 2, 0, 0];
const stainArt = (k, col) => (x, w, h) => {
  const r = rng(k * 17 + 3), B = w / 384, blob = (cx, cy, R, ph) => { x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, q = R * (1 + .2 * Math.sin(a * 2 + ph) + .11 * Math.sin(a * 3 - ph * 2) + .06 * Math.sin(a * 7 + ph * 3) + .03 * Math.sin(a * 13 + ph)); i ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); };
  for (let i = 0; i < 6; i++) { const cx = w * (.38 + r() * .24), cy = h * (.38 + r() * .24), R = w * (.11 + r() * .13), ph = r() * 9; x.save(); x.shadowColor = `rgba(${col},.4)`; x.shadowBlur = 44 * B; x.shadowOffsetX = 3000; x.fillStyle = '#000'; blob(cx - 3000, cy, R, ph); x.fill(); x.shadowColor = `rgba(${col},.3)`; x.shadowBlur = 7; x.strokeStyle = '#000'; x.lineWidth = 2; blob(cx - 3000, cy, R * 1.12, ph); x.stroke(); x.restore(); }
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(0,0,0,${r() * .16})`; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); x.fill(); } };
/** 手寫紙片的 build：正反兩面 */
export const slip = (w, h, front, back) => B => { B.box({ c: [0, 0, 0], size: [w, .0012, h], mat: ['paper', { color: '#e3d6b4' }] }); if (front) B.plane({ c: [0, .0009, 0], size: [w, h], rot: FLOOR, mat: front }); if (back) B.plane({ c: [0, -.0009, 0], size: [w, h], rot: [PI / 2, 0, 0], mat: back }); };
const peelArt = k => (x, w, h) => {
    const r = rng(k * 53 + 11), P = [], n = 90, ph = [r() * 6, r() * 6, r() * 6]; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, R = .26 + (.03 + k % 3 * .03) * Math.sin(a * 2 + ph[0]) + .04 * Math.sin(a * 3 + ph[1]) + .03 * Math.sin(a * 5 + ph[2] * 2) + .022 * Math.sin(a * 11 + ph[2]) + r() * .014; P.push([w / 2 + Math.cos(a) * R * w, h / 2 + Math.sin(a) * R * h]); }
    const path = (o = 0) => { x.beginPath(); P.forEach(([a, b], i) => { const d = Math.hypot(a - w / 2, b - h / 2), e = 1 + o / d; i ? x.lineTo(w / 2 + (a - w / 2) * e, h / 2 + (b - h / 2) * e) : x.moveTo(w / 2 + (a - w / 2) * e, h / 2 + (b - h / 2) * e); }); x.closePath(); };
    x.save(); x.globalAlpha = .5; x.fillStyle = '#5f5849'; path(26); x.fill(); x.globalAlpha = 1; x.fillStyle = '#9a927c'; path(6); x.fill(); x.translate(0, 3); path(0); x.clip(); x.fillStyle = '#4b423a'; x.fillRect(0, 0, w, h); const bw = 86, bh = 30; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw; i++) { const q = 74 + r() * 40 | 0; x.fillStyle = `rgb(${q + 34},${q + 2 + r() * 10 | 0},${q - 10 | 0})`; x.fillRect(i * bw + (j % 2 ? bw / 2 : 0) + 3, j * bh + 3, bw - 6, bh - 6); } for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '20,12,8' : '150,130,110'},.16)`; x.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); }
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 14; path(2); x.stroke(); x.restore(); for (let i = 0; i < 5; i++) { let a = r() * 6.3, px = w / 2 + Math.cos(a) * w * .34, py = h / 2 + Math.sin(a) * h * .34; x.strokeStyle = 'rgba(48,42,34,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); for (let k2 = 0; k2 < 6; k2++) { a += (r() - .5) * 1.2; px += Math.cos(a) * 16; py += Math.sin(a) * 16; x.lineTo(px, py); } x.stroke(); } };
/* 污漬與剝落共用一張圖集：每區只多一次繪製 */
const COLS = ['58,44,28', '46,38,26', '20,20,16'], grime = (...a) => (GR ||= album('grime', 2048, 942, [...[0, 1, 2, 3].map(k => ['p' + k, 448, 448, peelArt(k), 512, 512]), ...COLS.flatMap((c, j) => [0, 1, 2, 3, 4].map(k => ['s' + j + k, 232, 232, stainArt(k, c), 384, 384]))], { blend: true, rough: .95 }, m => { m.alphaTest = .02; m.polygonOffset = true; m.polygonOffsetFactor = -3; m.name = 'plain'; }))(...a); let GR;
/** 水漬：不規則的邊、乾掉的水線 */
export const stain = (z, key, c, size, rot = FLOOR, col = COLS[0]) => grime(z, 's' + COLS.indexOf(col) + Math.abs(Math.round(key)) % 5, { c, rot, size });
/** 剝落的灰泥：露出紅磚。k 0–3 為形狀；c 牆面點、rot 朝外 */
export const peel = (z, k, c, rot, size) => grime(z, 'p' + k, { c, rot, size });
/** 斜欄杆：沿樓梯側邊，a、b 為踏面高度的兩端點（可以比樓梯短，留出上下樓的缺口） */
export function slopeRail(z, a, b, m = IRON) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], run = Math.hypot(dx, dz), L = Math.hypot(run, dy), n = Math.max(2, Math.round(run / .55)), B = z.at(a, Math.atan2(-dx, -dz)), t = Math.atan2(dy, run);
  for (let i = 0; i <= n; i++) { const f = i / n; B.cyl({ at: [0, f * dy, -f * run], r: i % n ? .016 : .024, h: i % n ? .94 : 1, seg: 8, mat: m }); }
  B.box({ c: [0, dy / 2 + .97, -run / 2], size: [.055, .05, L + .06], rot: [t, 0, 0], mat: m, bevel: .02 }); B.solid({ c: [0, dy / 2 + .5, -run / 2], size: [.06, 1, L], rot: [t, 0, 0], surface: 'metal' });
}
