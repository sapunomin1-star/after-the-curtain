// 手繪地圖：由 layout.js 的 ZONES／PORTALS／STAIRS 逐層描出鉛筆底稿，走過的地方才上墨與淡彩。
// 只顯示玩家自己的位置與自己插的圖釘，不標示任何目標。
import { ZONES, PORTALS, STAIRS } from '../world/layout.js';
import { G, esc, ic, el, $, fmt, clamp, rng, sfx, J, TX, drag, lineInput, reduced } from './case.js';
import { hash } from '../core/g.js';

const LEVELS = [[2, '屋頂'], [1, '二樓'], [0, '一樓'], [-1, '地下']], SHEET = [-80, -99, 72, 47], SW = SHEET[2] - SHEET[0], SH = SHEET[3] - SHEET[1];
const INK = '#1d2b30', LEAD = '#4c4a42', RED = '#a5382a', PAPER = '#e7dbbb';
const WASH = { 銀星大戲院: '#b4623a', 舊館: '#6b6590', 海燕旅社: '#3f7f86', 藍月: '#3b60a6', 霧港分局: '#6c8050', 高公館: '#a8862f', 住家: '#a15c74', 港邊: '#4f7c98' };
const NAMES = { lobby: '售票大廳', cctv: '監視器室', dressing: '化妝間', hotel1: '門廳', hotel2: '客房走廊', room203: '203', gao1: '高公館', gao2: '高公館．二樓', gaogarden: '前院', passage: '窄道', tunnelB: '地下通道', tower: '北塔', terrace: '露台', roof: '戲院屋頂', hotelroof: '旅社屋頂', icefactory: '製冰廠', backstage: '後台走道', cafe: '藍月咖啡酒館', police: '霧港分局', corrW: '西側走廊', corrE: '東側走廊', eastlane: '東巷', westlane: '西巷', icetunnel: '運冰隧道' };
const BUILD = { 銀星大戲院: [-14, -56, 14, -7], 海燕旅社: [21, -27, 35, -7], 藍月: [-12, 7, 6, 19], 霧港分局: [14, 7, 30, 21], 高公館: [34, 11, 50, 23], 住家: [-34, -21, -18, -7], 舊館: [-32, -56, -18, -42], 製冰廠: [14, -82, 38, -62], 港務小屋: [-20, -70, -12, -64] };
/* 走不進去的街廓（只畫成斜線塊） */
const BLOCKS = [[-46, -56, -34, -7], [-34, -56, -32, -21], [-32, -42, -18, -21], [21, -56, 58, -30], [56, -30, 58, -7], [-46, 7, -12, 27], [-12, 19, 6, 27], [6, 21, 14, 27], [14, 21, 30, 27], [50, 7, 58, 27]];

/* ───────── 分層的方塊 ───────── */
const boxes = [];      // { id, z, l, r:[x0,z0,x1,z1], out, void }
for (const [id, z] of Object.entries(ZONES)) {
  if (id.endsWith('.shell')) continue;
  for (const b of Array.isArray(z.bounds[0]) ? z.bounds : [z.bounds]) {
    const y = b[1], r = [b[0], b[2], b[3], b[5]], out = z.indoor === false, ls = id === 'agency' && b[0] === -12 ? [0, 1] : id === 'backstage' && y < -3 ? [-1, 0] : [y < -3 ? -1 : y < 2 ? 0 : y < 6.5 ? 1 : 2];
    for (const l of ls) boxes.push({ id, z, l, r, out }); if (id === 'hall' || id === 'stage') boxes.push({ id, z, l: 1, r, out, void: true });
  }
}
const at = (l, x, z) => { let b = null, ba = 1e9; for (const q of boxes) { if (q.l !== l || q.void || x < q.r[0] || x > q.r[2] || z < q.r[1] || z > q.r[3]) continue; const a = (q.r[2] - q.r[0]) * (q.r[3] - q.r[1]); if (a < ba) { ba = a; b = q; } } return b; };
const levelOf = y => y < -1.6 ? -1 : y < 2.6 ? 0 : y < 6.4 ? 1 : 2, visited = id => !!G.state.S.visited[id];
const shown = q => visited(q.id) || (!q.z.hidden) || (G.story.has('map') && ['passage', 'oldhall', 'mirrorhall', 'tower'].includes(q.id));

/* ───────── 筆觸 ───────── */
function pen(x, k) {   // k：每公尺像素。所有座標與抖動都以公尺計，不同縮放的底稿才會對得起來
  const X = v => (v - SHEET[0]) * k, Y = v => (v - SHEET[1]) * k, px = Math.max(1, k / 13);
  const path = (x0, z0, x1, z1, wob, over, seed) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < .01) return; const r = rng(hash([x0, z0, x1, z1, seed].map(v => (+v).toFixed(2)).join())), ux = (x1 - x0) / L, uz = (z1 - z0) / L, n = Math.max(1, Math.round(L / 2.2)), a = -over * r(), b = L + over * r(); let p = (r() - .5) * wob; x.moveTo(X(x0 + ux * a - uz * p), Y(z0 + uz * a + ux * p)); for (let i = 1; i <= n; i++) { const t = a + (b - a) * i / n, m = a + (b - a) * (i - .5) / n, q = (r() - .5) * wob, h = p + (r() - .5) * wob * .8; x.quadraticCurveTo(X(x0 + ux * m - uz * h), Y(z0 + uz * m + ux * h), X(x0 + ux * t - uz * q), Y(z0 + uz * t + ux * q)); p = q; } };
  const api = {
    x, k, X, Y, px,
    /** 手繪線 */
    line(x0, z0, x1, z1, { c = INK, w = 1, a = 1, wob = .09, over = .22, twice, dash } = {}) { x.strokeStyle = c; x.lineCap = 'round'; x.setLineDash(dash ? dash.map(v => v * k) : []); for (let i = 0; i < (twice ? 2 : 1); i++) { x.globalAlpha = a * (i ? .55 : 1); x.lineWidth = w * px * (i ? .7 : 1); x.beginPath(); path(x0, z0, x1, z1, wob, over, i); x.stroke(); } x.setLineDash([]); x.globalAlpha = 1; },
    rect([a, b, c, d], o) { api.line(a, b, c, b, o); api.line(c, b, c, d, o); api.line(c, d, a, d, o); api.line(a, d, a, b, o); },
    /** 斜線排線 */
    hatch([a, b, c, d], { gap = .8, dir = 1, inset = .12, ...o } = {}) { const w = c - a, h = d - b; for (let t = gap * .5; t < w + h; t += gap) { let x0 = a + Math.min(t, w), z0 = b + Math.max(0, t - w), x1 = a + Math.max(0, t - h), z1 = b + Math.min(t, h); if (dir < 0) { x0 = a + c - x0; x1 = a + c - x1; } const L = Math.hypot(x1 - x0, z1 - z0); if (L < .5) continue; const u = inset / L; api.line(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, x1 - (x1 - x0) * u, z1 - (z1 - z0) * u, { over: .1, wob: .05, ...o }); } },
    /** 淡彩：中間淡、邊緣積色 */
    wash([a, b, c, d], col, alpha = .2) { const r = rng(hash(`${a}${b}${c}${d}`)); x.save(); x.globalCompositeOperation = 'multiply'; x.beginPath(); const i = .1; x.rect(X(a + i), Y(b + i), (c - a - i * 2) * k, (d - b - i * 2) * k); x.clip(); x.globalAlpha = alpha; x.fillStyle = col; x.fillRect(X(a), Y(b), (c - a) * k, (d - b) * k); const n = Math.ceil((c - a) * (d - b) / 26) + 2; for (let q = 0; q < n; q++) { const R = (1.6 + r() * 3.2) * k, cx = X(a + r() * (c - a)), cy = Y(b + r() * (d - b)), g = x.createRadialGradient(cx, cy, R * .2, cx, cy, R); const m = r() > .5; g.addColorStop(0, m ? col : PAPER); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalCompositeOperation = m ? 'multiply' : 'source-over'; x.globalAlpha = alpha * (m ? .42 : .5); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2); } x.globalCompositeOperation = 'multiply'; x.strokeStyle = col; for (const [w, al] of [[.9, .22], [.36, .4]]) { x.lineWidth = w * k; x.globalAlpha = alpha * al * 2; x.strokeRect(X(a), Y(b), (c - a) * k, (d - b) * k); } x.restore(); },
    circle(cx, cz, r, o = {}) { const g = rng(hash(`c${cx}${cz}${r}`)); x.strokeStyle = o.c || INK; x.globalAlpha = o.a ?? 1; x.lineWidth = (o.w || 1) * px; x.beginPath(); for (let i = 0; i <= 18; i++) { const t = i / 18 * 6.4, q = r * (1 + (g() - .5) * (o.wob ?? .06)); x[i ? 'lineTo' : 'moveTo'](X(cx + Math.cos(t) * q), Y(cz + Math.sin(t) * q)); } x.stroke(); if (o.fill) { x.globalAlpha = o.fa ?? .2; x.fillStyle = o.fill; x.fill(); } x.globalAlpha = 1; },
    text(t, cx, cz, size, { font = SERIF(), weight = 700, c = INK, a = 1, gap = .12, vert, align = 'center' } = {}) { const s = size * k, ch = [...t], w = ch.map(q => { x.font = `${weight} ${s}px ${font}`; return vert ? s : x.measureText(q).width; }), tot = w.reduce((p, q) => p + q, 0) + gap * s * (ch.length - 1); let p = align === 'center' ? -tot / 2 : 0; x.fillStyle = c; x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle'; ch.forEach((q, i) => { const m = p + w[i] / 2; if (vert) x.fillText(q, X(cx), Y(cz) + m); else x.fillText(q, X(cx) + m, Y(cz)); p += w[i] + gap * s; }); x.globalAlpha = 1; },
  };
  return api;
}
let _serif; const SERIF = () => (_serif ||= getComputedStyle(document.documentElement).getPropertyValue('--serif').trim() || 'serif');

/* ───────── 牆：把相鄰房間共用的邊合併，扣掉門洞 ───────── */
function walls(l) {
  const E = new Map(), rooms = boxes.filter(q => q.l === l && !q.out && !q.void && shown(q)), add = (ax, c, a, b, q, nx, nz) => { const k = ax + c.toFixed(1); if (!E.has(k)) E.set(k, { ax, c, s: [] }); E.get(k).s.push({ a, b, q, nx, nz }); };
  for (const q of rooms) { const [a, b, c, d] = q.r; add('x', b, a, c, q, 0, -1); add('x', d, a, c, q, 0, 1); add('z', a, b, d, q, -1, 0); add('z', c, b, d, q, 1, 0); }
  const ports = Object.values(PORTALS).filter(p => p.axis !== 'floor' && levelOf(p.at[1] + .2) === l).map(p => { const n = p.axis === 'x' ? [0, .6] : [.6, 0], A = at(l, p.at[0] + n[0], p.at[2] + n[1]), B = at(l, p.at[0] - n[0], p.at[2] - n[1]); return { p, A, B, ok: ![A, B].some(q => q?.z.hidden && !visited(q.id)), ink: [A, B].some(q => q && !q.out && visited(q.id)) }; }).filter(p => p.ok);
  const out = [];
  for (const e of E.values()) {
    const cuts = new Set(); for (const s of e.s) { cuts.add(s.a); cuts.add(s.b); } const mine = ports.filter(({ p }) => p.axis === e.ax && Math.abs((e.ax === 'x' ? p.at[2] : p.at[0]) - e.c) < .5); for (const { p } of mine) { const m = e.ax === 'x' ? p.at[0] : p.at[2]; cuts.add(m - p.w / 2); cuts.add(m + p.w / 2); }
    const v = [...cuts].sort((a, b) => a - b); let run = null;
    for (let i = 0; i < v.length - 1; i++) {
      const a = v[i], b = v[i + 1], m = (a + b) / 2, S = e.s.filter(s => s.a <= m && s.b >= m); if (b - a < .02 || !S.length) { run = null; continue; } if (mine.some(({ p }) => Math.abs((e.ax === 'x' ? p.at[0] : p.at[2]) - m) < p.w / 2)) { run = null; continue; }
      const px = e.ax === 'x' ? m : e.c, pz = e.ax === 'x' ? e.c : m; if (S.some(s => rooms.some(o => o !== s.q && o.id === s.q.id && px + s.nx * .3 > o.r[0] && px + s.nx * .3 < o.r[2] && pz + s.nz * .3 > o.r[1] && pz + s.nz * .3 < o.r[3]))) { run = null; continue; }
      const ink = S.some(s => visited(s.q.id)), ext = !S.some(s => { const o = at(l, px + s.nx * .4, pz + s.nz * .4); return o && !o.out; }); if (run && run.ink === ink && run.ext === ext) run.b = b; else out.push(run = { ax: e.ax, c: e.c, a, b, ink, ext });
    }
  }
  return { out, ports };
}

/* ───────── 整張底稿 ───────── */
function paint(l, k) {
  const cv = document.createElement('canvas'); cv.width = Math.round(SW * k); cv.height = Math.round(SH * k); const x = cv.getContext('2d'), P = pen(x, k), { X, Y } = P, W = cv.width, H = cv.height, r = rng(5);
  // 紙
  x.fillStyle = PAPER; x.fillRect(0, 0, W, H); if (TX.paper) { const t = x.createPattern(TX.paper, 'repeat'); t.setTransform(new DOMMatrix().scale(k / 13)); x.fillStyle = t; x.fillRect(0, 0, W, H); }
  for (let i = 0; i < 9; i++) { const cx = r() * W, cy = r() * H, R = (8 + r() * 24) * k, g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(150,104,48,.09)'); g.addColorStop(1, 'rgba(150,104,48,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  for (let v = Math.ceil(SHEET[0] / 10) * 10; v < SHEET[2]; v += 10) { x.fillStyle = `rgba(62,96,110,${v % 50 ? .07 : .15})`; x.fillRect(X(v), 0, Math.max(1, k / 18), H); } for (let v = Math.ceil(SHEET[1] / 10) * 10; v < SHEET[3]; v += 10) { x.fillStyle = `rgba(62,96,110,${v % 50 ? .07 : .15})`; x.fillRect(0, Y(v), W, Math.max(1, k / 18)); }
  const ground = l === 0, soft = ground ? 1 : .42, vis = id => visited(id);
  // 海
  const quay = vis('quay') || vis('harboroffice') || vis('terrace') || vis('tower'); if (l >= 0) {
    const sea = [[-80, -99, 14, -74], [14, -99, 38, -82], [38, -99, 72, -62]], a = quay ? 1 : .4; x.save(); x.globalCompositeOperation = 'multiply'; for (const s of sea) { const g = x.createLinearGradient(0, Y(s[3]), 0, Y(s[3] - 26)); g.addColorStop(0, `rgba(72,116,134,${.34 * a * soft})`); g.addColorStop(.5, `rgba(72,116,134,${.16 * a * soft})`); g.addColorStop(1, `rgba(72,116,134,${.04 * a * soft})`); x.fillStyle = g; x.fillRect(X(s[0]) - 1, Y(s[1]), (s[2] - s[0]) * k + 2, (s[3] - s[1]) * k); } x.restore();
    const shore = [[-80, -74], [14, -74], [14, -82], [38, -82], [38, -62], [72, -62]]; for (let i = 0; i < 7; i++) { const d = .7 + i * .8 + i * i * .16, al = (.62 - i * .08) * a * soft; const off = shore.map(([p, q]) => [p === 14 ? p - d : p === 38 ? p + d : p, q - d]); for (let j = 1; j < off.length; j++) P.line(...off[j - 1], ...off[j], { c: '#31586a', w: 1 - i * .06, a: al, wob: .34, over: 0 }); }
    for (let i = 0; i < 90; i++) { const cx = -78 + r() * 148, cz = -97 + r() * 17; P.x.strokeStyle = '#31586a'; x.globalAlpha = .28 * a * soft; x.lineWidth = P.px * .9; const w = (.8 + r() * 1.6) * k; x.beginPath(); x.moveTo(X(cx) - w, Y(cz)); x.quadraticCurveTo(X(cx) - w * .5, Y(cz) - .5 * k, X(cx), Y(cz)); x.quadraticCurveTo(X(cx) + w * .5, Y(cz) + .5 * k, X(cx) + w, Y(cz)); x.stroke(); } x.globalAlpha = 1;
    for (let j = 1; j < shore.length; j++) P.line(...shore[j - 1], ...shore[j], { c: quay ? INK : LEAD, w: quay ? 2.4 : 1.2, a: (quay ? .9 : .5) * soft, over: 0 });
    if (quay && ground) { for (let v = -44; v < 12; v += 4) P.circle(v, -73.2, .28, { w: 1.2, fill: INK, fa: .8 }); /* 早班渡輪 */ x.save(); x.translate(X(-36), Y(-79)); x.beginPath(); const s = k; x.moveTo(-13 * s, -2.1 * s); x.lineTo(8 * s, -2.3 * s); x.quadraticCurveTo(13 * s, -1.4 * s, 14 * s, 0); x.quadraticCurveTo(13 * s, 1.4 * s, 8 * s, 2.3 * s); x.lineTo(-13 * s, 2.1 * s); x.quadraticCurveTo(-14 * s, 0, -13 * s, -2.1 * s); x.fillStyle = PAPER; x.fill(); x.strokeStyle = INK; x.lineWidth = P.px * 1.5; x.stroke(); x.lineWidth = P.px; x.strokeRect(-8 * s, -1.3 * s, 12 * s, 2.6 * s); x.beginPath(); x.arc(-3 * s, 0, .8 * s, 0, 7); x.stroke(); x.restore(); P.line(-30, -74, -30, -76.7, { w: 1.4 }); P.line(-31.2, -74, -31.2, -76.7, { w: 1.4 }); P.text('渡輪', -26.4, -79, 1.5, { gap: .3 }); }
  }
  // 街廓與建築底稿
  if (l >= 0) for (const b of BLOCKS) { const n = Object.keys(G.state.S.visited).some(id => ZONES[id]?.group === '霧港街區') ? 1 : .7; P.hatch(b, { gap: 1.05, c: LEAD, a: .26 * n * soft, w: .9 }); P.rect(b, { c: LEAD, a: .5 * n * soft, w: 1.1 }); }
  const old = ['westlane', 'alley', 'terrace', 'roof', 'quay'].some(vis) || vis('oldhall') || vis('passage');
  for (const [g, b] of Object.entries(BUILD)) { if (g === '舊館' && !old) continue; if (l !== 0) { P.rect(b, { c: LEAD, a: .34, w: 1.1, dash: [.9, .6] }); continue; } P.rect(b, { c: LEAD, a: .42, w: 1.2, twice: true }); if (g === '舊館' && !vis('oldhall') && !G.story.has('map')) P.hatch(b, { gap: .9, c: LEAD, a: .24 }); }
  // 街面
  for (const q of boxes) if (q.out && q.l === l) { const on = vis(q.id); if (!on) { if (!q.z.hidden) P.rect(q.r, { c: LEAD, a: l === 0 ? .2 : .4, w: .9, over: 0, dash: [.5, .5] }); continue; } outdoor(P, q); }
  if (ground && vis('street')) { for (const z of [-4.6, 4.6]) P.line(-46, z, 58, z, { a: .7, w: 1, over: 0 }); for (let i = -4; i <= 4; i++) { x.save(); x.globalAlpha = .13; x.fillStyle = INK; x.fillRect(X(-1.7), Y(i * .98 - .24), 3.4 * k, .48 * k); x.restore(); P.rect([-1.7, i * .98 - .24, 1.7, i * .98 + .24], { a: .45, w: .7, over: .04 }); } for (let v = -44; v < 58; v += 4) if (Math.abs(v) > 3) P.line(v, 0, v + 1.7, 0, { a: .34, w: 1, over: 0 }); }
  // 室內：淡彩、內容、牆、門、樓梯
  for (const q of boxes) if (!q.out && q.l === l) { const on = vis(q.id); if (q.void) { if (on) { const [a, b, c, d] = q.r; P.rect(q.r, { c: INK, a: .5, w: .9, dash: [.7, .45], over: 0 }); P.line(a, b, c, d, { a: .22, w: .8 }); P.line(c, b, a, d, { a: .22, w: .8 }); } continue; } if (!shown(q)) continue; if (on) { P.wash(q.r, WASH[q.z.group] || '#8a7a5c', q.id === 'hall' || q.id === 'stage' ? .24 : .2); inner(P, q); } }
  const w = walls(l); for (const s of w.out) { const seg = (d, o) => s.ax === 'x' ? P.line(s.a, s.c + d, s.b, s.c + d, o) : P.line(s.c + d, s.a, s.c + d, s.b, o); if (!s.ink) { seg(-.13, { c: LEAD, a: .4, w: .9 }); seg(.13, { c: LEAD, a: .4, w: .9 }); continue; }
    const t = s.ext ? .44 : .26; x.fillStyle = INK; x.globalAlpha = .84; if (s.ax === 'x') x.fillRect(X(s.a - (s.ext ? t / 2 : 0)), Y(s.c - t / 2), (s.b - s.a + (s.ext ? t : 0)) * k, t * k); else x.fillRect(X(s.c - t / 2), Y(s.a - (s.ext ? t / 2 : 0)), t * k, (s.b - s.a + (s.ext ? t : 0)) * k); x.globalAlpha = 1; seg(-t / 2, { w: .9, a: .85, over: .3, wob: .07 }); seg(t / 2, { w: .9, a: .85, over: .3, wob: .07 }); }
  for (const { p, ink, A, B } of w.ports) { if (!A && !B) continue; door(P, p, ink); }
  if (l === 0 && G.story.has('map') && !vis('passage')) { P.line(-14, -53.5, -18, -53.5, { c: RED, w: 2, a: .85, dash: [.5, .4], over: 0 }); P.line(-18, -53.5, -27, -53.5, { c: RED, w: 2, a: .85, dash: [.5, .4], over: 0 }); }
  for (const [id, s] of Object.entries(STAIRS)) stair(P, id, s, l); for (const [id, p] of Object.entries(PORTALS)) hatchway(P, id, p, l);
  margin(P, l);
  // 摺痕與邊緣
  for (const f of [1 / 3, 2 / 3]) { const g = x.createLinearGradient(W * f - k * 1.4, 0, W * f + k * 1.4, 0); g.addColorStop(0, 'rgba(90,60,24,0)'); g.addColorStop(.46, 'rgba(90,60,24,.13)'); g.addColorStop(.5, 'rgba(255,250,232,.34)'); g.addColorStop(.6, 'rgba(255,250,232,.1)'); g.addColorStop(1, 'rgba(255,250,232,0)'); x.fillStyle = g; x.fillRect(W * f - k * 1.4, 0, k * 2.8, H); }
  { const g = x.createLinearGradient(0, H / 2 - k * 1.4, 0, H / 2 + k * 1.4); g.addColorStop(0, 'rgba(90,60,24,0)'); g.addColorStop(.46, 'rgba(90,60,24,.12)'); g.addColorStop(.5, 'rgba(255,250,232,.32)'); g.addColorStop(1, 'rgba(255,250,232,0)'); x.fillStyle = g; x.fillRect(0, H / 2 - k * 1.4, W, k * 2.8); }
  x.save(); x.globalCompositeOperation = 'multiply'; for (const [a, b, c, d] of [[0, 0, k * 7, 0], [W, 0, W - k * 7, 0], [0, 0, 0, k * 7], [0, H, 0, H - k * 7]]) { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, 'rgba(126,86,38,.34)'); g.addColorStop(1, 'rgba(126,86,38,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.restore();
  return cv;
}
/* 室外地面 */
function outdoor(P, q) {
  const { x, k, X, Y } = P, [a, b, c, d] = q.r, r = rng(hash(q.id + a)); x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = q.l ? .3 : .2; x.fillStyle = q.id === 'gaogarden' ? '#7d9258' : q.l ? '#8d99a0' : '#7f949c'; x.fillRect(X(a), Y(b), (c - a) * k, (d - b) * k); x.restore();
  if (q.id === 'gaogarden') { P.rect(q.r, { w: 1.3, a: .8 }); for (let i = 0; i < 9; i++) { const cx = a + 1.4 + r() * (c - a - 2.8), cz = b + 1 + r() * (d - b - 2); if (Math.abs(cx - 42) < 1.8) continue; P.circle(cx, cz, .7 + r() * .4, { a: .7, w: .9, wob: .5, fill: '#6f8a4c', fa: .3 }); } return; }
  if (q.l) { P.rect(q.r, { w: 1.6, a: .9 }); P.rect([a + .5, b + .5, c - .5, d - .5], { w: .8, a: .5 }); P.hatch([a + .5, b + .5, c - .5, d - .5], { gap: 2.4, a: .16, w: .8 }); P.hatch([a + .5, b + .5, c - .5, d - .5], { gap: 2.4, a: .16, w: .8, dir: -1 }); return; }
  for (const [p, s, e, f] of [[a, b, c, b], [a, d, c, d], [a, b, a, d], [c, b, c, d]]) { const mx = (p + e) / 2, mz = (s + f) / 2, n = s === f ? [0, s === b ? -.6 : .6] : [p === a ? -.6 : .6, 0], o = at(0, mx + n[0], mz + n[1]); if (!o?.out) P.line(p, s, e, f, { w: 1.1, a: .6, over: 0 }); }
  const N = (c - a) * (d - b) / 9; x.strokeStyle = INK; x.lineWidth = P.px * .8; for (let i = 0; i < N; i++) { const cx = a + .6 + r() * (c - a - 1.6), cz = b + .4 + r() * (d - b - .8); x.globalAlpha = .1 + r() * .16; x.beginPath(); x.moveTo(X(cx), Y(cz)); x.lineTo(X(cx + .4 + r() * .7), Y(cz)); x.stroke(); } x.globalAlpha = 1;
  if (q.id === 'parking') { P.rect([37, -29, 55, -8.6], { w: .8, a: .4 }); for (let i = 0; i < 6; i++) P.line(37.6 + i * 3.2, -29, 37.6 + i * 3.2, -24.4, { w: .9, a: .55 }); }
  if (q.id === 'quay') for (let v = a + 1.5; v < c; v += 1.5) P.line(v, b, v, b + 1.6, { w: .7, a: .34, over: 0 });
}
/* 房間內的示意 */
function inner(P, q) {
  const { x, k, X, Y } = P, [a, b, c, d] = q.r;
  if (q.id === 'hall') { for (let i = 0; i < 13; i++) { const z = -21.6 - i * 1.18, sag = v => Math.abs(v) * .035; for (const s of [-1, 1]) for (let j = 0; j < 13; j++) { const v = s * (1.55 + j * .62); x.save(); x.translate(X(v), Y(z + sag(v))); x.rotate(s * .035); x.strokeStyle = INK; x.globalAlpha = .5; x.lineWidth = P.px * .75; x.strokeRect(-.22 * k, -.2 * k, .44 * k, .36 * k); x.restore(); } } x.globalAlpha = 1; for (const s of [-1, 1]) P.line(s * 1.05, -20, s * 1.05, -37.4, { a: .3, w: .7 }); }
  if (q.id === 'stage') { for (let z = b + .8; z < d; z += .8) P.line(a + .3, z, c - .3, z, { a: .16, w: .7, over: 0 }); x.strokeStyle = RED; x.globalAlpha = .7; x.lineWidth = P.px * 1.5; x.beginPath(); for (let v = -9; v <= 9; v += .15) { const z = -39.75 + Math.sin(v * 5) * .16; x[v === -9 ? 'moveTo' : 'lineTo'](X(v), Y(z)); } x.stroke(); x.globalAlpha = 1; }
  if (['understage', 'tunnelB', 'icetunnel', 'passage', 'basement', 'icestore'].includes(q.id)) P.hatch([a + .3, b + .3, c - .3, d - .3], { gap: 1.7, a: .15, w: .8 });
  if (q.id === 'catwalk') for (let z = b + .6; z < d; z += .6) P.line(a + .5, z, c - .5, z, { a: .16, w: .7, over: 0 });
  if (['hotel1', 'lobby', 'police'].includes(q.id)) { x.fillStyle = INK; x.globalAlpha = .045; const g = 1; for (let v = a; v < c; v += g) for (let z = b; z < d; z += g) if ((Math.round((v - a) / g) + Math.round((z - b) / g)) % 2) x.fillRect(X(v), Y(z), Math.min(g, c - v) * k, Math.min(g, d - z) * k); x.globalAlpha = 1; }
}
function door(P, p, ink) {
  const { x, k, X, Y } = P, [cx, , cz] = p.at, hw = p.w / 2, o = { c: ink ? INK : LEAD, a: ink ? .85 : .4, w: 1 }, h = p.axis === 'x', L = (u, v, s, t, q = o) => h ? P.line(cx + u, cz + v, cx + s, cz + t, { over: 0, wob: .04, ...q }) : P.line(cx + v, cz + u, cx + t, cz + s, { over: 0, wob: .04, ...q });
  if (p.h < 1) { L(-hw, -.12, hw, -.12); L(-hw, .12, hw, .12); L(-hw, 0, hw, 0); return; }      // 放映口：窗的畫法
  for (const s of [-1, 1]) L(s * hw, -.2, s * hw, .2, { ...o, w: 1.5 }); const leaf = (s, w) => { L(s * hw, 0, s * hw, w, { ...o, w: 1.5 }); x.strokeStyle = o.c; x.globalAlpha = o.a * .6; x.lineWidth = P.px * .8; x.beginPath(); const n = 12; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2, u = s * hw - s * Math.sin(t) * w, v = Math.cos(t) * w, q = h ? [cx + u, cz + v] : [cx + v, cz + u]; x[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1])); } x.stroke(); x.globalAlpha = 1; };
  if (p.w >= 1.5) { leaf(-1, hw); leaf(1, hw); } else leaf(-1, p.w);
}
function stair(P, id, s, l) {
  const la = levelOf(s.from[1]), lb = levelOf(s.to[1] + .2); if (l !== la && l !== lb) return; const e = l === la ? s.from : s.to, q = at(l, e[0], e[2]) || at(l, (s.from[0] + s.to[0]) / 2, (s.from[2] + s.to[2]) / 2); if (!q || !visited(q.id)) return;
  const up = l === la, dx = s.to[0] - s.from[0], dz = s.to[2] - s.from[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, w = s.width / 2 - .08, n = Math.round(L / .42), end = up ? .62 : 1, p = (t, v) => [s.from[0] + ux * t - uz * v, s.from[2] + uz * t + ux * v], ln = (a, b, o) => P.line(...a, ...b, { over: 0, wob: .04, ...o });
  P.x.save(); P.x.globalAlpha = .55; P.x.fillStyle = PAPER; const c0 = p(0, -w), c1 = p(L * end, w); P.x.fillRect(P.X(Math.min(c0[0], c1[0])), P.Y(Math.min(c0[1], c1[1])), Math.abs(c1[0] - c0[0]) * P.k, Math.abs(c1[1] - c0[1]) * P.k); P.x.restore();
  for (const v of [-w, w]) ln(p(0, v), p(L * end, v), { w: 1.2 }); for (let i = 0; i <= n * end; i++) ln(p(i * L / n, -w), p(i * L / n, w), { w: .85, a: .75 }); if (up) { ln(p(L * .56, -w - .1), p(L * .68, w + .1), { w: 1.1 }); }
  const a = up ? .3 : L - .3, b = up ? L * .5 : L * .3, d = Math.sign(b - a); ln(p(a, 0), p(b, 0), { w: 1.3, c: RED, a: .85 }); for (const v of [-.24, .24]) ln(p(b, 0), p(b - d * .42, v), { w: 1.3, c: RED, a: .85 }); const T = p(up ? -.75 : L + .75, 0); P.text(up ? '上' : '下', T[0], T[1], .78, { c: RED, a: .9 });
}
function hatchway(P, id, p, l) {
  const [cx, y, cz] = p.at, box = (w, o) => P.rect([cx - w / 2, cz - w / 2, cx + w / 2, cz + w / 2], { over: .05, wob: .04, dash: [.22, .16], ...o }), rungs = () => { for (const s of [-.24, .24]) P.line(cx + s, cz - .5, cx + s, cz + .5, { over: 0, w: 1.1 }); for (let i = -2; i <= 2; i++) P.line(cx - .24, cz + i * .22, cx + .24, cz + i * .22, { over: 0, w: .9 }); };
  if (id === 'trapdoor') { const o = G.interact.openables.get('stage.trap'), seen = visited('understage') || (o?.amount || 0) > .3; if (l === 0 && visited('stage') && seen) box(1.2); if (l === -1 && visited('understage')) { box(1.2); rungs(); } }
  if (id === 'hatchOld') { if (l === 0 && visited('oldhall') && visited('tunnelB')) box(1.1); if (l === -1 && visited('tunnelB')) { box(1.1); rungs(); } }
  if (id === 'laneLadder' && ((l === 0 && visited('westlane')) || (l === 2 && visited('roof')))) for (const s of [-.3, .3]) { P.line(cx - .55, cz + s, cx + .1, cz + s, { over: 0, w: 1.1 }); for (let i = 0; i < 4; i++) P.line(cx - .5 + i * .18, cz - .3, cx - .5 + i * .18, cz + .3, { over: 0, w: .8 }); }
  if (id === 'footbridge' && l === 2 && (visited('terrace') || visited('roof'))) { P.line(-18, -44.6, -14, -44.6, { w: 1.3 }); P.line(-18, -43.4, -14, -43.4, { w: 1.3 }); for (let v = -17.8; v < -14; v += .5) P.line(v, -44.6, v, -43.4, { w: .8, a: .7, over: 0 }); }
}
/* 圖框、題名、指北針、比例尺、圖例 */
function margin(P, l) {
  const { x, X, Y, k, px } = P, [a, b, c, d] = SHEET; for (const [i, w, al] of [[2.2, 2.2, .8], [3, .9, .6]]) P.rect([a + i, b + i, c - i, d - i], { w, a: al, over: 0, wob: .05 });
  // 指北針
  const cx = -63, cz = -58, R = 6.4; P.circle(cx, cz, R, { w: 1, a: .7, wob: .008 }); P.circle(cx, cz, R - .7, { w: .7, a: .5, wob: .008 }); for (let i = 0; i < 32; i++) { const t = i / 32 * Math.PI * 2, q = i % 4 ? .7 : 1.3; P.line(cx + Math.sin(t) * (R - .7), cz - Math.cos(t) * (R - .7), cx + Math.sin(t) * (R - .7 - q * .7), cz - Math.cos(t) * (R - .7 - q * .7), { w: .8, a: .6, over: 0, wob: .01 }); }
  for (let i = 0; i < 8; i++) { const m = i % 2, len = m ? 2.6 : i === 0 ? 7.6 : 5; x.save(); x.translate(X(cx), Y(cz)); x.rotate(i * Math.PI / 4); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -len * k); x.lineTo(s * (m ? .5 : .85) * k, -(m ? .8 : .95) * k); x.lineTo(0, 0); x.closePath(); x.fillStyle = s > 0 ? (i === 0 ? RED : INK) : PAPER; x.globalAlpha = .88; x.fill(); x.strokeStyle = INK; x.lineWidth = px * .8; x.stroke(); } x.restore(); } P.text('北', cx, cz - 9.6, 2.3, { c: RED }); P.text('東', cx + 8.2, cz, 1.5, { a: .75 }); P.text('西', cx - 8.2, cz, 1.5, { a: .75 }); P.text('南', cx, cz + 8.2, 1.5, { a: .75 });
  // 題名
  const T = [-76, 17, -49, 43]; x.save(); x.fillStyle = PAPER; x.globalAlpha = .7; x.fillRect(X(T[0]), Y(T[1]), (T[2] - T[0]) * k, (T[3] - T[1]) * k); x.restore(); P.rect(T, { w: 1.7, a: .85, over: 0 }); P.rect([T[0] + .7, T[1] + .7, T[2] - .7, T[3] - .7], { w: .8, a: .6, over: 0 }); const m = (T[0] + T[2]) / 2;
  P.text('霧港', m, 20.8, 1.7, { gap: 1.2, a: .85 }); P.text('銀星街一帶', m, 24.7, 3.5, { gap: .16 }); P.line(m - 9, 27.6, m + 9, 27.6, { w: 1, a: .6 }); P.text(LEVELS.find(q => q[0] === l)[1], m, 30.2, 2.5, { gap: .7, c: RED }); P.line(m - 9, 32.6, m + 9, 32.6, { w: 1, a: .6 });
  const s0 = m - 10; for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? PAPER : INK; x.globalAlpha = .85; x.fillRect(X(s0 + i * 5), Y(36.4), 5 * k, .55 * k); x.globalAlpha = 1; } P.rect([s0, 36.4, s0 + 20, 36.95], { w: .9, over: 0 }); ['０', '１０', '２０'].forEach((t, i) => P.text(t, s0 + i * 10, 35.1, 1.25, { weight: 500, gap: -.1 })); P.text('公尺', s0 + 22.2 - 1, 38.6, 1.15, { weight: 500 });
  P.text('民國五十七年十一月　手繪', m, 40.6, 1.15, { weight: 500, a: .8, gap: .08 });
  // 圖例
  const gx = -76, gz = 2.6, it = (i, f, t) => { f(gx + 1.6, gz + i * 2.9); P.text(t, gx + 6, gz + i * 2.9, 1.3, { weight: 500, align: 'left', a: .85 }); }; it(0, (u, v) => { x.fillStyle = INK; x.globalAlpha = .84; x.fillRect(X(u - 1), Y(v - .22), 4 * k, .44 * k); x.globalAlpha = 1; }, '走過的地方'); it(1, (u, v) => { P.line(u - 1, v - .16, u + 3, v - .16, { c: LEAD, a: .5 }); P.line(u - 1, v + .16, u + 3, v + .16, { c: LEAD, a: .5 }); }, '還沒進去過'); it(2, (u, v) => { for (let i = 0; i < 7; i++) P.line(u - .9 + i * .55, v - .6, u - .9 + i * .55, v + .6, { w: .9, over: 0 }); P.line(u - .9, v, u + 2.4, v, { c: RED, w: 1.3 }); }, '樓梯');
}

/* ───────── 互動頁 ───────── */
const cache = new Map(), sig = () => Object.keys(G.state.S.visited).sort().join() + (G.story.has('map') ? '+m' : '') + ((G.interact.openables.get('stage.trap')?.amount || 0) > .3);
function sheetOf(l, hi) { const s = sig(), key = `${l}${hi ? 'H' : 'L'}`; let c = cache.get(key); if (!c || c.s !== s) { c = { s, cv: paint(l, hi ? 17 : 7) }; cache.set(key, c); const H = [...cache.keys()].filter(q => q.endsWith('H')); if (H.length > 2) cache.delete(H.find(q => q !== key)); } return c.cv; }
const PIN = `<svg viewBox="0 0 24 30" aria-hidden="true"><ellipse cx="13" cy="28" rx="5" ry="1.500" fill="#000" opacity=".3"/><path d="M12 28V15" stroke="#6b665c" stroke-width="1.600"/><circle cx="12" cy="9" r="7.500" fill="#b23a2c"/><circle cx="12" cy="9" r="7.500" fill="none" stroke="#6e1d14" stroke-width=".8"/><ellipse cx="9.500" cy="6.300" rx="2.600" ry="1.900" fill="#f3a594" opacity=".85"/></svg>`;
export function mapPane(host, ctx, arg) {
  const jj = J(), P0 = G.player.view, here = levelOf(P0.y + .3), rootPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize); jj.pins ||= [];
  let level = here, prev = null, mix = 1, w = 10, h = 10, dpr = 1, raf = 0, placing = false, lastT = 0; const min = () => Math.min(w / SW, h / SH) * .98, cur = { x: P0.x, z: P0.z, s: 0 }, to = { x: P0.x, z: P0.z, s: 0 };
  host.innerHTML = `<div class="map-view" tabindex="0" data-first aria-label="地圖"><canvas></canvas><div class="map-over"><div class="map-me"><i></i><svg viewBox="-12 -12 24 24"><path d="M0-10 7 8 0 4-7 8z"/></svg></div></div><p class="map-where"></p></div>
    <div class="map-lv" role="group" aria-label="樓層">${LEVELS.map(([l, n]) => `<button type="button" data-do="lv" data-l="${l}"><span>${n}</span>${l === here ? '<i></i>' : ''}</button>`).join('')}</div>
    <div class="map-ctl"><button type="button" class="ib" data-do="pin" aria-label="插圖釘" title="插圖釘">${ic('pin', 19)}</button><button type="button" class="ib" data-do="me" aria-label="回到現在的位置" title="回到現在的位置">${ic('cross', 19)}</button><button type="button" class="ib" data-do="in" aria-label="放大">${ic('plus', 19)}</button><button type="button" class="ib" data-do="out" aria-label="縮小">${ic('minus', 19)}</button></div>`;
  const view = $('.map-view', host), cv = $('canvas', host), x = cv.getContext('2d'), over = $('.map-over', host), me = $('.map-me', host), where = $('.map-where', host), pins = new Map();
  const SX = v => (v - cur.x) * cur.s + w / 2, SZ = v => (v - cur.z) * cur.s + h / 2, WX = p => (p - w / 2) / cur.s + cur.x, WZ = p => (p - h / 2) / cur.s + cur.z;
  const limit = () => { to.s = clamp(to.s, min(), 38); const m = v => v > 0 ? v + 5 : 0, mx = m(SW / 2 - w / 2 / to.s), mz = m(SH / 2 - h / 2 / to.s), cx = (SHEET[0] + SHEET[2]) / 2, cz = (SHEET[1] + SHEET[3]) / 2; to.x = clamp(to.x, cx - mx, cx + mx); to.z = clamp(to.z, cz - mz, cz + mz); };
  function size() { const r = view.getBoundingClientRect(); if (r.width < 4) return; w = r.width; h = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); limit(); kick(); }
  /* 文字：依縮放決定顯示建築名或房名，窄巷直書 */
  function word(t, cx, cz, px, { vert, c = INK, a = 1, gap = .14 } = {}) { const ch = [...t]; x.font = `700 ${px}px ${SERIF()}`; const W = ch.map(q => vert ? px : x.measureText(q).width), tot = W.reduce((p, q) => p + q, 0) + gap * px * (ch.length - 1); let p = -tot / 2; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const pass of [0, 1]) { p = -tot / 2; ch.forEach((q, i) => { const m = p + W[i] / 2, X = vert ? cx : cx + m, Y = vert ? cz + m : cz; if (pass) { x.fillStyle = c; x.globalAlpha = a; x.fillText(q, X, Y); } else { x.strokeStyle = PAPER; x.globalAlpha = .8 * a; x.lineWidth = px * .28; x.strokeText(q, X, Y); } p += W[i] + gap * px; }); } x.globalAlpha = 1; }
  function labels(l, a) {
    const f = rootPx() / 14, s = cur.s, big = s < 7.5; const best = new Map(); for (const q of boxes) { if (q.l !== l || !visited(q.id)) continue; const A = (q.r[2] - q.r[0]) * (q.r[3] - q.r[1]); if (!best.has(q.id) || A > best.get(q.id).A) best.set(q.id, { q, A }); }
    if (big) for (const [g, B] of Object.entries(BUILD)) { const R = boxes.filter(q => q.l === l && !q.out && !q.void && visited(q.id) && (q.r[0] + q.r[2]) / 2 > B[0] && (q.r[0] + q.r[2]) / 2 < B[2] && (q.r[1] + q.r[3]) / 2 > B[1] && (q.r[1] + q.r[3]) / 2 < B[3]).map(q => q.r), b = l === 0 ? B : [0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...R.map(r => r[i]))); if (R.length && (b[2] - b[0]) * s > 44) { const W = (b[2] - b[0]) * s, t = g === '住家' ? '公寓' : g, px = clamp(W / t.length * .8, 11 * f, 17 * f), v = W < t.length * 11.5 * f; word(t, SX((b[0] + b[2]) / 2), SZ((b[1] + b[3]) / 2), v ? 11.5 * f : px, { vert: v, a }); } }
    for (const { q } of best.values()) {
      const n = NAMES[q.id] || q.z.name, W = (q.r[2] - q.r[0]) * s, H = (q.r[3] - q.r[1]) * s, L = [...n].length; if (q.void) { if (!big) word('挑空', SX((q.r[0] + q.r[2]) / 2), SZ((q.r[1] + q.r[3]) / 2), 12 * f, { a: a * .55, gap: .5 }); continue; } if (big && !q.out) continue;
      const street = q.out && l === 0; let cx = (q.r[0] + q.r[2]) / 2, cz = (q.r[1] + q.r[3]) / 2; if (q.id === 'street') { const u = [WX(0), WX(w)]; cx = clamp(cur.x > -10 && cur.x < 14 ? cur.x + 9 : cur.x, -38, 50); cx = clamp(cx, u[0] + 8, u[1] - 8); cz = 2.4; } if (q.id === 'alley') { cx = clamp(cur.x, -40, 50); } if (q.id === 'hall') cz = -29.2; { const m = G.player.view, d = 30 * f / s; if (level === here && Math.abs(m.x - cx) < d * 2 && Math.abs(m.z - cz) < d) { const u = cz >= m.z ? m.z + d : m.z - d; cz = u > q.r[3] - .6 || u < q.r[1] + .6 ? (cz >= m.z ? m.z - d : m.z + d) : u; } }
      const base = clamp((street ? 14.5 : 13) * f * clamp(s / 13, .84, 1.24), 11 * f, 20 * f), vert = H > W * 1.15 && W < L * base * 1.12, room = vert ? H > L * base * 1.16 && W > base * 1.02 : W > L * base * 1.06 && H > base * 1.05; if (!room) { const sm = 11 * f, v2 = H > W, ok = v2 ? H > L * sm * 1.12 && W > sm : W > L * sm * 1.02 && H > sm; if (ok) word(n, SX(cx), SZ(cz), sm, { vert: v2 && W < L * sm, a, gap: .04 }); continue; }
      word(n, SX(cx), SZ(cz), base, { vert, a: street ? a * .86 : a, gap: street ? .5 : .14 });
    }
  }
  function layer(l, a) { const hi = cur.s * dpr > 8.5, img = sheetOf(l, hi); x.globalAlpha = a; x.drawImage(img, SX(SHEET[0]), SZ(SHEET[1]), SW * cur.s, SH * cur.s); x.globalAlpha = 1; labels(l, a); }
  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.save(); x.shadowColor = '#000b'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = PAPER; x.fillRect(SX(SHEET[0]), SZ(SHEET[1]), SW * cur.s, SH * cur.s); x.restore();
    if (mix < 1 && prev !== null) layer(prev, 1); layer(level, mix < 1 ? mix : 1);
    const v = G.player.view, on = level === here; me.style.transform = `translate(${SX(v.x)}px,${SZ(v.z)}px)`; me.classList.toggle('off', !on); $('svg', me).style.transform = `rotate(${-G.player.yaw}rad)`;
    for (const [id, n] of pins) { const p = jj.pins.find(q => q.id === id); if (p) { n.style.transform = `translate(${SX(p.x)}px,${SZ(p.z)}px)`; n.hidden = p.l !== level; } }
  }
  function frame(t) { raf = 0; const dt = Math.min(.05, (t - lastT) / 1000 || .016); lastT = t; const k = reduced() ? 1 : 1 - Math.exp(-14 * dt); let live = false; for (const q of ['x', 'z', 's']) { const d = to[q] - cur[q]; if (Math.abs(d) > (q === 's' ? .004 : .4 / cur.s)) { cur[q] += d * k; live = true; } else cur[q] = to[q]; } if (mix < 1) { mix = reduced() ? 1 : Math.min(1, mix + dt * 4.5); live = true; } draw(); if (live) raf = requestAnimationFrame(frame); else lastT = 0; }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const zoomAt = (f, px = w / 2, pz = h / 2) => { const wx = (px - w / 2) / to.s + to.x, wz = (pz - h / 2) / to.s + to.z; to.s = clamp(to.s * f, min(), 38); to.x = wx - (px - w / 2) / to.s; to.z = wz - (pz - h / 2) / to.s; limit(); kick(); };
  function setLevel(l) { if (l === level) return; prev = level; level = l; mix = 0; where.textContent = ''; sfx('paper', { vol: .6 }); marks(); kick(); }
  const marks = () => { for (const b of host.querySelectorAll('[data-l]')) { const on = +b.dataset.l === level; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
  /* 圖釘 */
  function addPin(p, fresh) {
    const n = el('div', 'map-pin' + (fresh ? ' fresh' : ''), `<button type="button" class="hd" aria-label="圖釘 ${esc(p.t)}">${PIN}</button><span class="tg">${esc(p.t)}</span>`); over.append(n); pins.set(p.id, n); $('.tg', n).hidden = !p.t;
    ctx.on($('.hd', n), 'pointerdown', e => { e.stopPropagation(); drag(e, { move: (ev, dx, dy) => { p.x += dx / cur.s; p.z += dy / cur.s; n.classList.add('drag'); draw(); }, end: () => { n.classList.remove('drag'); G.state.touch(); sfx('tick'); n.dataset.moved = 1; setTimeout(() => delete n.dataset.moved); } }); });
    ctx.on($('.hd', n), 'click', () => { if (!n.dataset.moved) edit(p); }); ctx.on($('.tg', n), 'click', () => edit(p)); return n;
  }
  function edit(p) {
    $('.map-edit', host)?.remove(); const n = pins.get(p.id), f = el('div', 'map-edit', `<input type="text" maxlength="16" placeholder="寫個標記" value="${esc(p.t)}" aria-label="圖釘標記"><button type="button" class="ib" aria-label="拔掉圖釘" title="拔掉">${ic('close', 15)}</button>`); n.append(f); n.classList.add('editing'); const i = $('input', f); let gone = false;
    lineInput(i, v => { setTimeout(() => { if (gone) return; f.remove(); n.classList.remove('editing'); }, 120); p.t = v; $('.tg', n).textContent = v; $('.tg', n).hidden = !v; $('.hd', n).setAttribute('aria-label', '圖釘 ' + v); G.state.touch(); }); $('button', f).addEventListener('click', () => { gone = true; jj.pins = jj.pins.filter(q => q !== p); pins.delete(p.id); n.remove(); G.state.touch(); sfx('tick'); }); for (const ev of ['pointerdown', 'dblclick']) f.addEventListener(ev, e => e.stopPropagation()); i.focus(); i.select();
  }
  function place(px, pz) { const p = { id: 'p' + Date.now().toString(36) + jj.pins.length, l: level, x: +WX(px).toFixed(2), z: +WZ(pz).toFixed(2), t: '' }; jj.pins.push(p); G.state.touch(); sfx('switch', { vol: .5 }); addPin(p, true); setPlacing(false); draw(); edit(p); }
  const setPlacing = v => { placing = v; view.classList.toggle('placing', v); $('[data-do=pin]', host).classList.toggle('selected', v); where.textContent = v ? '點一下要插圖釘的位置' : ''; };
  const spot = (px, pz) => { const q = at(level, WX(px), WZ(pz)); if (!q || !visited(q.id)) return ''; const t = G.state.S.visited[q.id]; return `${q.z.group && q.z.group !== q.z.name ? q.z.group + '　' : ''}${q.z.name.replace(q.z.group + '．', '')}${t > 1000 ? '　' + fmt(t) + ' 第一次來' : ''}`; };
  const local = e => { const r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  ctx.on(view, 'pointerdown', e => { if (e.button > 1) return; const p0 = local(e); drag(e, { start: () => view.classList.add('drag'), move: (ev, dx, dy) => { to.x -= dx / to.s; to.z -= dy / to.s; limit(); cur.x = to.x; cur.z = to.z; kick(); }, end: () => view.classList.remove('drag'), click: () => { if (placing) place(...p0); } }); });
  ctx.on(view, 'pointermove', e => { if (!placing && !e.buttons) where.textContent = spot(...local(e)); }); ctx.on(view, 'dblclick', e => { if (!e.target.closest('.map-pin')) place(...local(e)); });
  ctx.on(view, 'wheel', e => { e.preventDefault(); zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * .0021), ...local(e)); }, { passive: false });
  const center = () => { level !== here && setLevel(here); to.x = P0.x; to.z = P0.z; to.s = Math.max(to.s, 13); limit(); kick(); };
  ctx.acts({ lv: b => setLevel(+b.dataset.l), pin: () => setPlacing(!placing), me: center, in: () => zoomAt(1.4), out: () => zoomAt(1 / 1.4) });
  ctx.on(window, 'keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || G.ui.top()?.id !== 'case') return; const k = e.key; if (k === '+' || k === '=') zoomAt(1.25); else if (k === '-' || k === '_') zoomAt(.8); else if (k === 'PageUp' || k === 'PageDown') { const i = LEVELS.findIndex(q => q[0] === level) + (k === 'PageUp' ? -1 : 1); if (LEVELS[i]) setLevel(LEVELS[i][0]); } else return; e.preventDefault(); });
  size(); const saved = jj.map; to.s = saved?.s || 12.5; to.x = P0.x; to.z = P0.z; limit(); Object.assign(cur, to); if (!reduced()) cur.s = to.s * .86; for (const p of jj.pins) addPin(p); marks(); draw(); kick();
  return { resize: size, refresh: kick, go() { }, destroy() { cancelAnimationFrame(raf); jj.map = { s: +to.s.toFixed(2) }; for (const k of [...cache.keys()]) if (k.endsWith('H')) cache.delete(k); }, setLevel,
    onKey(a, e) { if (a === 'pause' && placing) { setPlacing(false); return true; } if (document.activeElement && host.contains(document.activeElement) && document.activeElement !== view) return false; const d = { left: [-1, 0], right: [1, 0], forward: [0, -1], back: [0, 1] }[a]; if (d) { to.x += d[0] * 70 / to.s; to.z += d[1] * 70 / to.s; limit(); kick(); return true; } if (a === 'use') { place(w / 2, h / 2); return true; } } };
}
