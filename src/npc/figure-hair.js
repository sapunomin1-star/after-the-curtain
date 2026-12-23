// 髮型：頭皮上的底層髮殼＋沿著頭形「長」出來的髮束。每束都是有厚度的彎曲帶狀幾何，套同一張髮絲貼圖。
import * as THREE from '../../vendor/three.module.min.js';   // 與 import map 的 three 是同一份；背景執行緒也要能載入
import { clamp, rng } from '../core/g.js';
import { gradient, sstep, mixn, vnoise, normalCanvas, canvasTex } from './figure-head.js';

const RAD = Math.PI / 180, CY = .046;
/** 髮際線高度（依方位角，度）。men 有鬢角 */
export const hairY = (deg, o = {}) => { const T = [[0, .0650], [22, .0665], [36, .0600], [46, .0430], [56, .0230], [66, .0080], [74, -.0120 - (o.burn || 0)], [81, -.0060 - (o.burn || 0) * .6], [87, .0140], [102, .0110], [114, -.0220], [130, -.0560], [155, -.0720], [180, -.0740]]; let i = 0; while (i < T.length - 2 && T[i + 1][0] < deg) i++; const t = clamp((deg - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1), s = t * t * (3 - 2 * t); return mixn(T[i][1], T[i + 1][1], s) + (deg < 60 ? (o.front || 0) * (1 - sstep(40, 60, deg)) + (o.temple || 0) * Math.exp(-(((deg - 34) / 12) ** 2)) : 0); };
/** 供頭部貼圖使用的髮際遮罩 */
export const hairMask = o => (x, y, z, n) => { const d = Math.atan2(Math.abs(x), z) / RAD; return sstep(-.0045, .0050, y - hairY(d, o) + n * .011) * (o.k ?? 1); };

let strand = null;
/** 髮絲貼圖（所有角色共用；顏色由頂點色決定） */
export function strandTextures() {
  if (strand) return strand; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), H = new Float32Array(n * n);
  for (let py = 0, i = 0; py < n; py++) for (let px = 0; px < n; px++, i++) { const u = px / n, v = py / n, w = Math.sin(v * 6.283) * .012, q = (u + w + 1) % 1, a = vnoise(q * 80, v * 2) * .42 + vnoise(q * 128 + 9, v * 3) * .30 + vnoise(q * 20 + 3, v * 2) * .38, k = .74 + .34 * a; H[i] = a; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = clamp(k * 215, 0, 255); im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); const map = canvasTex(c, true), normal = canvasTex(normalCanvas(H, n, n, 1.0, true)); for (const t of [map, normal]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return strand = { map, normal };
}

/** 頭髮建造器 */
export class Hair {
  constructor(field, S) { this.f = field; this.S = S; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.r = rng((S.seed || 1) * 97 + 5); const c = new THREE.Color(S.hair), g = new THREE.Color(S.hairGrey || '#8b867f'); this.col = [c.r, c.g, c.b]; this.grey = [g.r, g.g, g.b]; }
  rnd(a = 1) { return (this.r() - .5) * 2 * a; }
  /** 頭皮上某方位的點。az 方位角（度，0 為正面，+ 為左側）、el 仰角（度） */
  root(az, el, off = 0) { const a = az * RAD, e = el * RAD, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; let t = .19; for (let i = 0; i < 40; i++) { const v = this.f(d[0] * t, CY + d[1] * t, d[2] * t); if (v < 2e-5) break; t -= v * .85; } t += off; return [d[0] * t, CY + d[1] * t, d[2] * t]; }
  shade(k, grey = 0) { return [0, 1, 2].map(m => mixn(this.col[m], this.grey[m], grey) * k); }
  /** 髮殼：由髮際到頭頂。thick(az,el) 厚度、groove 梳痕深度、flow(az,el) 梳痕相位 */
  cap({ thick = () => .008, o = {}, groove = 0, flow = az => az * .6, k = .75, grey = () => 0, lift = 0, cols = 36, rows = 10 }) {
    this.th = (p, t0) => { const l = Math.hypot(p[0], p[2]), az = Math.atan2(p[0], p[2]) / RAD, y = p[1] - hairY(Math.abs(az), o) - lift; return y <= 0 ? 0 : thick(az, Math.atan2(p[1] - CY, l) / RAD, .5) * sstep(0, .026, y); }; const base = this.p.length / 3, P = [], E0 = [], YH = []; for (let c = 0; c <= cols; c++) { const az = c / cols * 360 - 180, hy = hairY(Math.abs(az), o) + lift; let lo = -89, hi = 80; for (let q = 0; q < 12; q++) { const m = (lo + hi) / 2; this.root(az, m)[1] < hy ? lo = m : hi = m; } E0.push(lo); YH.push(hy); }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const az = c / cols * 360 - 180, e0 = E0[c];
      const t = r / rows, el = mixn(e0, 90, t), th0 = this.root(az, el), th = this.th(th0) - .0014 * (1 - sstep(0, .10, t)), w = groove ? groove * (vnoise(flow(az, el) * 1.0 + 60, 3 + el * .01) - .5) * 2 * sstep(.02, .15, t) : 0, p = this.root(az, el, th + w); P.push(p); this.p.push(...p); this.u.push(flow(az, el) * .035, t * 1.3); const s = this.shade(k * (.8 + .35 * vnoise(flow(az, el) * .7 + 20, 9)), grey(az, el)); this.c.push(...s);
    }
    const nc = cols + 1, acc = new Float32Array(P.length * 3); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * nc + c, b = a + 1, d = a + nc, e = d + 1; this.i.push(base + a, base + b, base + e, base + a, base + e, base + d); for (const [i, j, l] of [[a, b, e], [a, e, d]]) { const A = P[i], B = P[j], C = P[l], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [i, j, l]) { acc[q * 3] += x; acc[q * 3 + 1] += y; acc[q * 3 + 2] += z; } } }
    for (let r = 0; r <= rows; r++) { const a = r * nc, b = a + cols; for (let m = 0; m < 3; m++) acc[a * 3 + m] = acc[b * 3 + m] = acc[a * 3 + m] + acc[b * 3 + m]; } for (let c = 0; c <= cols; c++) { const q = (rows * nc + c) * 3; acc[q] = 0; acc[q + 1] = 1; acc[q + 2] = 0; }
    for (let q = 0; q < P.length; q++) { const l = Math.hypot(acc[q * 3], acc[q * 3 + 1], acc[q * 3 + 2]) || 1; this.n.push(acc[q * 3] / l, acc[q * 3 + 1] / l, acc[q * 3 + 2] / l); } return this;
  }
  /** 長出一束頭髮。
   *  {az, el | at:[x,y,z], len, seg, dir:[x,y,z] 起始方向, flow(p,t,d)→目標方向, off(t) 離頭皮距離, cling 0–1 貼服, w 寬, h 厚, taper(t), curl:{amp,freq,phase}, stop(p)→true 剪齊, k 明度, grey} */
  lock(L) {
    const seg = L.seg || 8, step = L.len / seg, g = [0, 0, 0], pts = [], nrm = []; let p = L.at ? [...L.at] : this.root(L.az, L.el, L.sink ?? .001), d = L.dir ? [...L.dir] : [0, 0, 1]; const off = typeof L.off === 'function' ? L.off : () => L.off ?? .008;
    for (let s = 0; s <= seg; s++) {
      const t = s / seg; if (s) { const q = L.flow ? L.flow(p, t, d) : [0, -1, 0], st = L.stiff ?? .5; for (let m = 0; m < 3; m++) d[m] = mixn(q[m], d[m], st); const l = Math.hypot(...d) || 1; for (let m = 0; m < 3; m++) { d[m] /= l; p[m] += d[m] * step; } }
      if (L.curl) { const a = L.curl.phase + t * L.curl.freq * 6.283, k = L.curl.amp * sstep(0, .3, t); if (s) { p[0] += Math.cos(a) * k * .5; p[2] += Math.sin(a) * k * .5; } }
      const v = this.f(p[0], p[1], p[2]), o = L.over ? this.th(p) * sstep(-.05, .22, t) + L.over(t, p) : off(t); gradient(this.f, p[0], p[1], p[2], g, .002); if (v < o || (L.cling && v < o + .05)) { const k = v < o ? o - v : (o - v) * L.cling; for (let m = 0; m < 3; m++) p[m] += g[m] * k; }
      if (L.body) L.body(p, g, t); pts.push([...p]); nrm.push([...g]); if (L.stop && s > 2 && L.stop(p)) break;
    }
    return this.ribbon(pts, nrm, L);
  }
  /** 由中心線與外側法線做出帶狀髮束（截面為弧形） */
  ribbon(pts, nrm, L) {
    const n = pts.length, w = L.w ?? .012, h = L.h ?? .0035, tp = L.taper || (t => t < .12 ? mixn(.75, 1, t / .12) : mixn(1, .28, sstep(.35, 1, t))), A = L.arc || (((L.w ?? .012) > .0225) ? 3 : 2), base = this.p.length / 3, u0 = this.r(), us = (L.us ?? 9) * w, k0 = (L.k ?? 1) * (.82 + this.r() * .36), gr = L.grey || 0, tw = L.twist || 0;
    for (let s = 0; s < n; s++) {
      const t = s / (n - 1), a = pts[Math.max(0, s - 1)], b = pts[Math.min(n - 1, s + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let N = nrm[s]; const dn = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = norm([N[0] - T[0] * dn, N[1] - T[1] * dn, N[2] - T[2] * dn]); let B = cross(T, N); if (tw) { const c = Math.cos(tw * t), q = Math.sin(tw * t), N2 = N.map((v, m) => v * c + B[m] * q); B = B.map((v, m) => v * c - N[m] * q); N = N2; }
      const W = w * tp(t) * .5, H = h * (.35 + .65 * tp(t)), sh = this.shade(k0 * mixn(L.rootK ?? .62, 1, sstep(0, .35, t)) * mixn(1, L.tipK ?? 1.05, t), gr);
      for (let q = 0; q <= A; q++) { const e = q / A * 2 - 1, ang = e * 1.35, y = Math.cos(ang), x = Math.sin(ang) / Math.sin(1.35); this.p.push(...[0, 1, 2].map(m => pts[s][m] + B[m] * W * x + N[m] * H * (y - .55))); const nn = norm([0, 1, 2].map(m => N[m] * (y * .7 + .45) + B[m] * x * .50)); this.n.push(...nn); this.u.push(u0 + (e * .5 + .5) * us, t * (L.len || .1) * 6); this.c.push(...sh); }
    }
    const nc = A + 1; for (let s = 0; s < n - 1; s++) for (let q = 0; q < A; q++) { const a = base + s * nc + q, b = a + 1, d = a + nc, e = d + 1; this.i.push(a, b, e, a, e, d); }
    return this;
  }
  /** 垂髮：一整片連續的長髮，貼著頭往下、離開下頷後順著肩背落下；髮梢依髮束參差。
   *  { a0,a1 方位角範圍, cols, rows, y0, y1(u) 髮梢高度, to(u)→[x,z] 髮梢位置, off, k, seed, body } */
  curtain({ a0, a1, cols = 40, rows = 15, y0 = () => .05, y1, to, off = .013, k = 1, seed = 1, body, front, wave = .004, k0 = -.06, k1 = -.27 }) {
    const g = [0, 0, 0], P = [], base = this.p.length / 3, nc = cols + 1, cl = u => vnoise(u * cols * .36 + seed * 7.3, seed * 3.1), fine = u => vnoise(u * cols * .9 + seed * 5.1, 9.7);
    const hr = (dx, dz, y) => { let t = .16; for (let i = 0; i < 30; i++) { const v = this.f(dx * t, y, dz * t - .012); if (v < 1e-4) break; t -= v * .85; } return t; };
    for (let c = 0; c <= cols; c++) {
      const u = c / cols, az = mixn(a0, a1, u) * RAD, dx = Math.sin(az), dz = Math.cos(az), top = y0(u), end = y1(u) + (cl(u) - .5) * .062 + (fine(u) - .5) * .024, R = [], [ex, ez] = to(u), cz = cl(u) - .5; let y = .085, mx = 0; const tab = []; for (; y > -.075; y -= .008) { mx = Math.max(mx, hr(dx, dz, y)); tab.push([y, mx]); }
      const rad = q => { if (q <= tab.at(-1)[0]) return tab.at(-1)[1]; const i = clamp((.085 - q) / .008, 0, tab.length - 1.001), j = i | 0; return mixn(tab[j][1], tab[j + 1][1], i - j); };
      for (let r = 0; r <= rows; r++) { const t = r / rows, h = mixn(top, end, t), q = sstep(-k0, -k1, -h), rr = rad(h) + mixn(.004, off, sstep(0, .16, t)) + cz * .0052 * sstep(.05, .5, t) + (fine(u) - .5) * .0022; let x = mixn(dx * rr, ex, q), z = mixn(dz * rr - .012, ez, q); const w = wave * sstep(.25, .7, t); x += Math.sin(h * 21 + u * 5 + seed) * w; z += Math.cos(h * 17 + u * 7) * w * .7; if (front) z = Math.max(z, mixn(-.09, .050, sstep(.03, .13, -h))); const p = [x, h, z]; if (body) body(p, g, t, front); R.push(p); }
      for (let it = 0; it < 4; it++) { for (let r = rows - 1; r > 0; r--) for (const m of [0, 2]) R[r][m] = R[r][m] * .4 + (R[r - 1][m] + R[r + 1][m]) * .3; if (body) for (let r = 1; r <= rows; r++) body(R[r], g, 1, front); }
      P.push(R);
    }
    const at = (r, c) => P[c][r], fl = a1 > a0; for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { const a = at(r, Math.max(0, c - 1)), b = at(r, Math.min(cols, c + 1)), d = at(Math.max(0, r - 1), c), e = at(Math.min(rows, r + 1), c), n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - e[0], d[1] - e[1], d[2] - e[2]])), p = at(r, c), u = c / cols, t = r / rows, s = this.shade(k * (.66 + .50 * cl(u) + .22 * fine(u)) * mixn(.80, 1.06, t)); const o = norm([p[0], 0, p[2] + .02]), sg = n[0] * o[0] + n[2] * o[2] < 0 ? -1 : 1; this.p.push(...p); this.n.push(...n.map(v => v * sg)); this.u.push(mixn(a0, a1, u) * .0195, t * 2.6); this.c.push(...s); }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = base + r * nc + c, b = a + 1, d = a + nc, e = d + 1; if (fl) this.i.push(a, d, e, a, e, b); else this.i.push(a, e, d, a, b, e); } return this;
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function hairMaterial(rough = .50) { const t = strandTextures(); const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, vertexColors: true, roughness: rough, side: THREE.DoubleSide, envMapIntensity: .7 }); m.normalScale.set(.6, .6); m.name = 'hair'; return m; }

/* ───────── 各人的髮型 ───────── */
export const STYLES = {
  /** 油頭往後梳 */
  slick(H, o) {
    const gs = az => sstep(48, 72, Math.abs(az)) * (o.greyK ?? .55);
    H.cap({ o, thick: (az, el) => mixn(.0035, .0125, sstep(5, 50, el)) + .0055 * Math.exp(-((az / 36) ** 2)) * sstep(62, 25, el), groove: .0008, flow: (az, el) => az * .55 * (1 - .3 * sstep(30, 90, el)), k: .8, grey: (az, el) => gs(az) * (1 - sstep(20, 45, el)) });
    for (let i = 0; i < 34; i++) { const az = -44 + i / 33 * 88 + H.rnd(1.2), a = Math.abs(az), y = hairY(a, o), el = Math.atan2(y - CY + .004, .085) / RAD + 1.5; H.lock({ az, el, len: .205 - a * .0007, seg: 11, dir: [az * .004, .75, .5], stiff: .55, flow: p => { const l = Math.hypot(p[0], p[2]) || 1; return p[1] > .085 ? [p[0] * -1.2 + az * .003, .05, -1] : [az * .004, .7, -.6]; }, over: t => .0012 + .0020 * Math.sin(Math.PI * clamp(t * 1.3, 0, 1)), cling: .95, w: .0150, h: .0022, k: 1.05, rootK: .85, taper: t => t < .1 ? mixn(.35, 1, t / .1) : mixn(1, .4, sstep(.6, 1, t)) }); }
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const az = 50 + i / 14 * 62, a = az * s; H.lock({ az: a, el: mixn(16, -2, sstep(50, 80, az)) + (az > 80 ? 6 : 0) + (i % 3) * 9, len: .085, seg: 6, dir: [0, .15, -1], stiff: .4, flow: p => [-p[0] * 1.5, -.28, -1], over: () => .0010, cling: 1, w: .0150, h: .0018, k: .95, rootK: .9, taper: t => mixn(.3, 1, Math.sin(Math.PI * clamp(t, .08, .92))), grey: (o.greyK ?? .55) * (.5 + H.r() * .8) }); }
  },
  /** 微亂短髮：瀏海落在額前 */
  tousle(H, o) {
    const V = o.vol ?? 1, F = o.fringe ?? 1, part = o.part ?? 12, wv = o.wave ?? 1, pt = t => t < .16 ? mixn(.35, 1, t / .16) : mixn(1, .12, sstep(.45, 1, t));
    H.cap({ o, thick: (az, el) => mixn(.0045, .0190, sstep(-8, 58, el)) * V, groove: .0012, flow: (az, el) => az * .6 + el * .25, k: .7 });
    const ring = (n, e0, e1, len, over) => { for (let i = 0; i < n; i++) { const az = -180 + (i + H.r() * .8) / n * 360, a = Math.abs(az); if (a < 58) continue; let el = mixn(e0, e1, H.r()); const min = Math.atan2(hairY(a, o) - CY + .012, .088) / RAD; if (el < min) el = min + H.r() * 8; const dx = Math.sin(az * RAD), dz = Math.cos(az * RAD), side = H.rnd(.35); H.lock({ az, el, len: len * (.85 + H.r() * .4), seg: 5, dir: [dx * .3, .1, dz * .3 - .3], stiff: .5, flow: (p, t) => [dx * .10 + dz * side, -1, dz * .10 - dx * side - .30], over: t => over * (.3 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * .9) + .0012, cling: .85, w: .0220 + H.r() * .007, h: .0038, k: .92 + H.r() * .2, rootK: .78, tipK: 1.06, twist: H.rnd(.35), taper: pt, curl: { amp: .0011 * wv, freq: 1.1, phase: H.r() * 6 }, stop: p => p[1] < hairY(Math.abs(Math.atan2(p[0], p[2]) / RAD), o) - .003 }); } };
    ring(22, -40, 6, .050, .0022); ring(27, 8, 34, .066, .0038); ring(24, 34, 62, .082, .0050);
    // 頭頂往前、往兩側撥開
    for (let i = 0; i < 60; i++) { const az = part + (i % 2 ? 1 : -1) * (.5 + Math.pow(H.r(), 1.15) * 66), el = i < 30 ? 27 + H.r() * 16 : 40 + H.r() * 40, sd = az > part ? 1 : -1, near = clamp(Math.abs(az - part) / 60, 0, 1), ln = .070 + H.r() * .046; H.lock({ az, el, len: ln * (o.lenK ?? 1), seg: 6, dir: [sd * .35, .45, .8], stiff: .52, flow: (p, t) => [sd * mixn(.28, .85, near) * F + H.rnd(.12), p[2] > .062 ? -1.15 : -.1, mixn(1, .15, sstep(.3, .9, t)) - near * .5], over: t => .0030 + .0085 * V * Math.sin(Math.PI * Math.min(1, t * 1.02)) * (.6 + H.r() * .1), cling: .72, w: .0115 + H.r() * .008, h: .0034, k: .95 + H.r() * .2, rootK: .75, tipK: 1.08, twist: H.rnd(.4), taper: pt, curl: { amp: .0013 * wv, freq: 1.2, phase: H.r() * 6 }, stop: p => p[2] > .05 && p[1] < (o.fringeY ?? .026) + near * .006 + H.r() * .016 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) H.lock({ az: s * (64 + i * 3.6), el: -2 + i % 3 * 8, len: .038, seg: 5, dir: [0, -.8, -.2], flow: () => [0, -1, -.18], over: () => .0012, cling: 1, w: .0100, h: .0018, k: .9, taper: pt, stop: p => p[1] < -.016 - (o.burn || 0) });
  },
  /** 齊瀏海短髮，長度到下頷 */
  bob(H, o) {
    const blunt = t => t < .12 ? mixn(.35, 1, t / .12) : mixn(1, .86, sstep(.7, 1, t));
    H.cap({ o, thick: (az, el) => mixn(.010, .0185, sstep(-10, 60, el)), groove: .0008, flow: az => az * .5, k: .72 });
    const cut = az => mixn(-.076, -.094, sstep(80, 170, Math.abs(az)));
    for (const [n, off, e0, e1, k] of [[18, .0095, 4, 26, .78], [30, .0165, 34, 70, 1]]) for (let i = 0; i < n; i++) { const az = 58 + (i + H.r() * .5) / n * 244, a = az * RAD, dx = Math.sin(a), dz = Math.cos(a), A = az > 180 ? 360 - az : az, yc = cut(A) + H.rnd(.0014); H.lock({ az, el: mixn(e0, e1, H.r()), len: .24, seg: 8, dir: [dx * .7, .3, dz * .7], stiff: .45, flow: (p, t) => [dx * (p[1] > -.02 ? .22 : -.16), -1, dz * (p[1] > -.02 ? .22 : -.12) + (A < 100 ? .07 : 0)], off: t => off + .0045 * Math.sin(Math.PI * clamp(t * 1.2, 0, 1)) - .004 * sstep(.8, 1, t), cling: .62, w: .0340, h: .0044, k, rootK: .85, taper: blunt, stop: p => p[1] < yc }); }
    for (let i = 0; i < 38; i++) { const az = -54 + i / 37 * 108 + H.rnd(1), a = Math.abs(az), y1 = .0262 + H.rnd(.0022) - .012 * sstep(36, 54, a); H.lock({ az: az * .74, el: 40 + H.r() * 20, len: .125, seg: 7, dir: [Math.sin(az * RAD) * .6, .5, 1], stiff: .5, flow: (p, t) => [Math.sin(az * RAD) * .50 * (1 - t), mixn(.0, -1.3, sstep(0, .5, t)), Math.cos(az * RAD) * mixn(1, .04, sstep(.1, .6, t))], over: t => .0030 + .0080 * sstep(.1, .5, t) - .0045 * sstep(.6, 1, t), cling: .8, w: .0135, h: .0024, k: 1.02, rootK: .85, arc: 2, taper: t => t < .12 ? mixn(.35, 1, t / .12) : mixn(1, .34, sstep(.72, 1, t)), stop: p => p[1] < y1 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const az = s * (50 + i * 4.4); H.lock({ az, el: 38 + H.r() * 14, len: .22, seg: 9, dir: [s * .8, .1, .4], stiff: .45, flow: p => [s * (p[1] > -.01 ? .22 : -.20), -1, p[1] > -.02 ? .06 : .12], off: t => .0165 + .003 * Math.sin(t * 3.1), cling: .65, w: .0215, h: .0036, k: 1, rootK: .85, taper: blunt, stop: p => p[1] < -.069 - .008 * (i / 9) + H.rnd(.0015) }); }
  },
  /** 及背長髮，側分：髮夾那側往後收到耳後，另一側垂到胸前 */
  long(H, o) {
    const P = o.part ?? 14, len = o.len ?? .44, body = o.body;
    H.cap({ o, thick: (az, el) => mixn(.0050, .0150, sstep(-5, 60, el)) * (1 - .5 * Math.exp(-(((az - P) / 5) ** 2)) * sstep(75, 45, el)), groove: .0007, flow: (az, el) => az * .55, k: .66 });
    // 垂下的長髮：右前一片落在肩前，其餘一整片落在背後
    H.curtain({ a0: 57, a1: 108, cols: 20, rows: 15, y0: u => mixn(.050, .062, u), y1: u => -len * mixn(.70, .78, Math.sin(3.1 * u)), to: u => [mixn(.040, .128, u), mixn(.095, .070, u)], off: .014, k: 1, seed: 3, body, front: true });
    H.curtain({ a0: 98, a1: 262, cols: 42, rows: 14, y0: u => mixn(.050, .062, Math.sin(3.14 * u)), y1: u => -len * mixn(.86, 1.0, Math.sin(3.14 * u)), to: u => [mixn(.116, -.108, u), -.135], off: .017, k: .95, seed: 8, body });
    // 表層幾束，讓輪廓不至於太平
    for (let i = 0; i < 11; i++) { const az = 118 + (i + H.r() * .7) / 11 * 132, a = az * RAD, dx = Math.sin(a), dz = Math.cos(a); H.lock({ az, el: 40 + H.r() * 26, len: .19 + H.r() * .25, seg: 10, dir: [dx * .7, .15, dz * .7], stiff: .42, flow: p => p[1] > -.02 ? [dx * .15, -1, dz * .13 - .06] : [dx * .02, -1, -.02], off: t => .0195 + .002 * Math.sin(3.1 * Math.min(1, t * 2)), cling: .4, arc: 2, w: .0240, h: .0030, k: 1, rootK: .85, body, taper: t => t < .1 ? mixn(.3, 1, t / .1) : mixn(1, .08, sstep(.45, 1, t)) }); }
    // 前側：由分線往兩側梳，蓋住髮際線，髮尾疊進垂髮裡
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
      const q = i / 13, e0 = Math.atan2(hairY(Math.abs(P), o) - CY + .004, .088) / RAD, el = mixn(e0, 76, Math.pow(q, .85)), tuck = s < 0;
      H.lock({ az: P + s * 1.2, el, len: (tuck ? .225 : .235) * (.92 + H.r() * .14), seg: 11, dir: [s * 1, .28, .30 - q * .5], stiff: .50, flow: p => { const x = p[0] * s;
        if (x < .066 && p[1] > .012) return [s, mixn(-.42, .05, q) - sstep(.030, .066, x) * .9, mixn(-.18, -.42, q)];
        if (tuck) return p[2] > -.072 ? [s * .06, -.46, -1] : [s * .02 - p[0] * .5, -1, -.10];
        return p[2] > .058 ? [s * .1, -1, -.22] : [s * (.092 - x) * 3, -1, -.03]; }, over: t => .0022 + .0070 * Math.sin(3.1 * Math.min(1, t * 2.2)) * (tuck ? .55 : 1) + (tuck ? .002 : .0135) * sstep(.3, .6, t), cling: tuck ? .92 : .75, arc: 2, w: .0250, h: .0030, k: 1.02, rootK: .82, body, taper: t => t < .06 ? mixn(.45, 1, t / .06) : mixn(1, .10, sstep(.55, 1, t)), curl: { amp: .0005, freq: 1.3, phase: s + q * 2 } });
    }
  },
  /** 盤髮：全部往後上方梳進髮髻，耳前留兩綹 */
  updo(H, o) {
    const C = [0, .058, -.104]; H.cap({ o, thick: (az, el) => mixn(.0050, .0180, sstep(0, 55, el)) + .006 * Math.exp(-(((az - 18) / 30) ** 2)) * sstep(80, 40, el), groove: .0009, flow: (az, el) => az * .5, k: .62 });
    for (let i = 0; i < 46; i++) { const az = -178 + i / 45 * 356 + H.rnd(2), a = Math.abs(az), y = hairY(a, o), r0 = this_root(H, az, y + .003), fr = a < 62, wave = fr ? .0065 : .001; H.lock({ at: r0, len: fr ? .20 : a > 130 ? .13 : .165, seg: 9, dir: fr ? [az > 18 ? .7 : -.6, .7, .45] : [0, .55, -.4], stiff: .55, flow: (p, t) => { const d = [C[0] - p[0], C[1] - p[1], C[2] - p[2]], l = Math.hypot(...d); return l < .03 ? [d[1], -d[0], 0] : [d[0] / l * (fr && t < .4 ? -.35 : 1), d[1] / l + (fr ? .75 * (1 - t) : .12), d[2] / l]; }, over: t => .0014 + (.0030 + wave * .7) * Math.sin(Math.PI * Math.min(1, t * 1.15)), cling: .9, w: .0205, h: .0034, k: 1, rootK: .88, taper: t => t < .12 ? mixn(.4, 1, t / .12) : mixn(1, .55, sstep(.6, 1, t)) }); }
    // 髮髻：交疊的髮捲
    for (let k = 0; k < 13; k++) { const R = mixn(.012, .034, (k % 5) / 4), ph = k * 1.31, tilt = -.45 + H.rnd(.18), n = 10, pts = [], nr = []; for (let s = 0; s < n; s++) { const t = s / (n - 1), an = ph + t * mixn(4.4, 3.2, R / .034), x = Math.cos(an) * R, y = Math.sin(an) * R * .92, z = -Math.sqrt(Math.max(0, .0385 ** 2 - R * R)) * .78 - .004 * Math.sin(t * Math.PI); const cy = Math.cos(tilt), sy = Math.sin(tilt), Y = y * cy - z * sy, Z = y * sy + z * cy; pts.push([C[0] + x, C[1] + Y, C[2] + Z]); nr.push(norm([x * .8, Y, Z - .006])); } H.ribbon(pts, nr, { w: .0175, h: .0078, k: 1, len: .1, rootK: .85, taper: t => mixn(.42, 1, Math.sin(Math.PI * clamp(t, .06, .94))) }); }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) H.lock({ az: s * (70 + i * 5), el: -6, len: .088, seg: 9, dir: [s * .5, -.3, .5], stiff: .5, flow: (p, t) => [s * Math.sin(t * 5) * .45, -1, .1 + Math.cos(t * 5) * .3], off: .006, cling: .2, w: .0062, h: .0022, k: 1, twist: 2 * s });
  },
  /** 帽下露出的短髮 */
  under(H, o) {
    const gr = o.greyK ?? .6; for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const az = s * (mixn(62, 180, (i + .5) / 44) + H.rnd(1.5)), y = hairY(Math.abs(az), o), row = i % 4 / 3, at = this_root(H, az, mixn(Math.max(y + .012, -.034), .036, row)); H.lock({ at, len: .040 + row * .012, seg: 4, dir: [0, -.7, -.3], stiff: .35, flow: p => [-p[0] * 3, -1, -.30], off: t => .0026 + .0016 * row * (1 - t), cling: 1, w: .0108, h: .0014, k: .82, rootK: .8, grey: gr * (.55 + H.r() * .7), taper: t => mixn(.55, 1, Math.min(1, t * 5)) * mixn(1, .12, sstep(.45, 1, t)), stop: p => p[1] < y - .006 }); }
  },
};
function this_root(H, az, y) { let lo = -89, hi = 88; for (let q = 0; q < 15; q++) { const m = (lo + hi) / 2; H.root(az, m)[1] < y ? lo = m : hi = m; } return H.root(az, lo, .0012); }
/** 建出髮型幾何 */
export function buildHair(field, S) { const H = new Hair(field, S); STYLES[S.style](H, S.hairO || {}); return H.geometry(); }
