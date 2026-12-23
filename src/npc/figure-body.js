// 人物身體：骨架、體型距離場、可蒙皮的放樣（loft）工具與手部。所有衣物都由 Cloth 依材質合併成少數網格。
// 模型座標：腳底中心為原點、+z 為正面、+x 為本人左側；休息姿勢雙臂外張 32 度。
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/g.js';
import { smin, smax, sstep, mixn, cone, march, gradient, vnoise, fnoise, hx } from './figure-head.js';

const RAD = Math.PI / 180, SPREAD = 32 * RAD, SN = Math.sin(SPREAD), CS = Math.cos(SPREAD);
const ellD = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / rx, b / ry, c / rz); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
/** 色碼 → 線性頂點色 */
export const rgb = (h, k = 1) => { const c = typeof h === 'string' ? hx(h) : h; return [lin(c[0]) * k, lin(c[1]) * k, lin(c[2]) * k]; };

/* 軀幹斷面：[高度(以身高 1.70 計), 半寬, 前深, 後深, 中心 z] */
const RINGS = {
  m: [[.70, .140, .080, .088, 0], [.78, .154, .088, .098, 0], [.86, .164, .096, .108, 0], [.94, .156, .099, .094, .002], [1.02, .143, .100, .083, .004], [1.10, .147, .106, .088, .003], [1.20, .161, .115, .099, -.002], [1.28, .166, .116, .105, -.006], [1.330, .167, .101, .101, -.008], [1.366, .153, .080, .086, -.009], [1.394, .117, .065, .074, -.009], [1.418, .081, .057, .065, -.008], [1.444, .061, .053, .058, -.006], [1.50, .052, .050, .052, -.002]],
  f: [[.70, .138, .080, .092, 0], [.78, .154, .086, .104, -.002], [.86, .168, .091, .112, -.003], [.94, .149, .088, .093, .000], [1.03, .119, .081, .075, .004], [1.11, .123, .086, .079, .003], [1.20, .136, .094, .087, -.001], [1.27, .141, .094, .091, -.004], [1.325, .142, .082, .087, -.007], [1.354, .126, .068, .078, -.008], [1.386, .080, .055, .066, -.008], [1.414, .054, .047, .055, -.007], [1.440, .045, .042, .047, -.005], [1.50, .040, .040, .042, -.002]],
};
/** 依身高體型算出骨架關節與斷面 */
export function metrics(C) {
  const s = C.H / 1.7, B = { sh: 1, ch: 1, wa: 1, hi: 1, belly: 0, bust: 0, arm: 1, leg: 1, hand: 1, ...C.B }, fem = !!C.fem, sx = (fem ? .147 : .166) * B.sh * s, sy = (fem ? 1.334 : 1.344) * s, eye = C.H - .118;
  const R = RINGS[fem ? 'f' : 'm'].map(([y, a, f, b, z]) => { const kc = sstep(1.08, 1.22, y) * (1 - sstep(1.36, 1.42, y)), kw = sstep(.90, .98, y) * (1 - sstep(1.08, 1.20, y)), kh = 1 - sstep(.90, 1, y), m = 1 + (B.ch - 1) * kc + (B.wa - 1) * kw + (B.hi - 1) * kh; return [y * s, a * m * (kc > .5 ? B.sh * .5 + .5 : 1), f * m + B.belly * Math.exp(-(((y - 1.03) / .10) ** 2)), b * m, z]; });
  const L1 = .276 * s, L2 = .246 * s, J = { hips: [0, .925 * s, 0], spine: [0, 1.03 * s, .002], chest: [0, 1.165 * s, -.002], neck: [0, eye - .176, -.003], head: [0, eye - .050, .014] }, headO = [0, eye, .028];
  for (const [n, k] of [['L', 1], ['R', -1]]) {
    J['clav' + n] = [k * .022, sy + .012, .012]; J['arm' + n] = [k * sx, sy, -.008]; J['fore' + n] = [k * (sx + SN * L1), sy - CS * L1, -.008]; J['hand' + n] = [k * (sx + SN * (L1 + L2)), sy - CS * (L1 + L2), -.008];
    J['thigh' + n] = [k * .091 * s * (fem ? 1 : .98), .890 * s, 0]; J['shin' + n] = [k * .087 * s, .475 * s, .006]; J['foot' + n] = [k * .085 * s, .086 * s, -.018]; J['toe' + n] = [k * .088 * s, .024, .098 * s];
  }
  J.cam = [-.030 * s, 1.215 * s, .135 * s];   // 掛在胸前、可以拿起來的相機
  const P = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', cam: 'chest' }; for (const n of 'LR') Object.assign(P, { ['clav' + n]: 'chest', ['arm' + n]: 'clav' + n, ['fore' + n]: 'arm' + n, ['hand' + n]: 'fore' + n, ['thigh' + n]: 'hips', ['shin' + n]: 'thigh' + n, ['foot' + n]: 'shin' + n, ['toe' + n]: 'foot' + n });
  const M = { s, B, fem, R, J, P, L1, L2, headO, sx, sy, thigh: (.890 - .475) * s, shin: (.475 - .086) * s, handS: (fem ? .90 : 1) * B.hand };
  const ex = C.F.eye.x, ez = .0722 + C.F.eye.z; J.eyeL = [ex, eye, headO[2] + ez]; J.eyeR = [-ex, eye, headO[2] + ez]; P.eyeL = P.eyeR = 'head'; M.hand = handFrame(M); M.fingers = []; for (const n of 'LR') for (const f of FINGERS) { const a = `${f.id}a${n}`, b = `${f.id}b${n}`; J[a] = M.hand(n, f.o); J[b] = M.hand(n, f.o.map((v, i) => v + f.d[i] * f.l1)); P[a] = 'hand' + n; P[b] = a; }
  M.names = Object.keys(P); M.index = Object.fromEntries(M.names.map((n, i) => [n, i])); return M;
}

/* ───────── 體型距離場 ───────── */
/** 軀幹＋上臂的距離場。o：{ off 外擴, arm:[肩,肘,腕半徑], k, rings(y,[a,f,b,z]) 修改斷面, legs:[r0,r1,r2] , bust } */
export function bodyField(M, o = {}) {
  const N = 90, y0 = .66 * M.s, y1 = 1.52 * M.s, T = new Float32Array((N + 1) * 4), off = o.off || 0, ex = o.ex || (M.fem ? 2.15 : 2.35);
  for (let i = 0; i <= N; i++) { const y = mixn(y0, y1, i / N); let j = 0; while (j < M.R.length - 2 && M.R[j + 1][0] < y) j++; const A = M.R[j], B = M.R[j + 1], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), u = t * t * (3 - 2 * t) * .5 + t * .5; let v = [mixn(A[1], B[1], u) + off, mixn(A[2], B[2], u) + off, mixn(A[3], B[3], u) + off, mixn(A[4], B[4], u)]; if (o.rings) v = o.rings(y / M.s, v) || v; T.set(v, i * 4); }
  const E = M.J.foreL, S0 = M.J.armL, S = [S0[0] + SN * .036 * M.s, S0[1] - CS * .036 * M.s, S0[2]], W = M.J.handL, a = o.arm, k = o.k ?? .045, bust = o.bust ?? M.B.bust, G = o.legs, Th = M.J.thighL, Sh = M.J.shinL, Ft = M.J.footL;
  const f = (x, y, z) => {
    const ax = Math.abs(x), g = clamp((y - y0) / (y1 - y0), 0, .99999) * N, i = g | 0, t = g - i, q = i * 4, A = T[q] + (T[q + 4] - T[q]) * t, F = T[q + 1] + (T[q + 5] - T[q + 1]) * t, B = T[q + 2] + (T[q + 6] - T[q + 2]) * t, zc = T[q + 3] + (T[q + 7] - T[q + 3]) * t, dz = z - zc, r = (Math.pow(ax / A, ex) + Math.pow(Math.abs(dz) / (dz > 0 ? F : B), ex)) ** (1 / ex), R = Math.hypot(ax, dz); let d = r < .05 ? -Math.min(A, F, B) : R * (1 - 1 / r);
    d = Math.max(d, y0 - y, y - y1);
    if (bust) { const by = 1.222 * M.s, bx = .070 * M.s; d = smin(d, ellD(ax, y, z, bx, by, .062 * M.s + bust * .4, .054 * M.s + off, .056 * M.s + off, .044 * M.s + bust * .6 + off), .040); d = smin(d, Math.hypot(ax * .6, (y - by) * 1.3, (z - .092 * M.s - bust * .7)) - .012 - off, .05); }
    if (a) { d = smin(d, cone(ax, y, z, S[0], S[1], S[2], E[0], E[1], E[2], a[0], a[1]), k); d = smin(d, cone(ax, y, z, E[0], E[1], E[2], W[0], W[1], W[2], a[1], a[2]), .012); }
    if (G) { d = smin(d, cone(ax, y, z, Th[0], Th[1], Th[2], Sh[0], Sh[1], Sh[2], G[0], G[1]), .035); d = smin(d, cone(ax, y, z, Sh[0], Sh[1], Sh[2], Ft[0], Ft[1], Ft[2], G[1], G[2]), .02); }
    return d;
  };
  f.zc = y => { const g = clamp((y - y0) / (y1 - y0), 0, .9999) * N, i = g | 0; return T[i * 4 + 3]; }; f.o = o; f.ring = y => { const g = clamp((y - y0) / (y1 - y0), 0, .9999) * N, i = (g | 0) * 4; return [T[i], T[i + 1], T[i + 2], T[i + 3]]; };
  return f;
}
/** 由內往外找第一個表面，回傳距離 */
export function outward(f, o, d, m = .30) { let t = 0; for (let i = 0; i < 60; i++) { const v = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (v > -4e-5) break; t += Math.max(-v * .9, 2e-4); if (t >= m) return m; } return t; }
/** 袖襱：由腋下最高點到肩頭的斜切面。袖子從這個面長出來，衣身在面外收掉。inset 往內縮、drop 往下挖（背心用） */
export function armhole(M, f, { inset = 0, drop = 0, round = .012 } = {}) {
  const z = M.J.armL[2], s = M.s; let ax = M.sx + .02, ay = 1.19 * s; for (let y = 1.32 * s; y > 1.0 * s; y -= .002) { let st = 0, x0 = 0, x1 = 0; for (let x = .06; x < .40; x += .003) { const v = f(x, y, z); if (st === 0 && v > 0) { st = 1; x0 = x; } else if (st === 1 && v < 0) { x1 = x; st = 2; break; } } if (st === 2) { ax = (x0 + x1) / 2; ay = y; break; } }
  const tx = M.sx + .006 * s, ty = M.sy + outward(f, [tx, M.sy, z], [0, 1, 0], .2), l = Math.hypot(tx - ax, ty - ay), e = [(tx - ax) / l, (ty - ay) / l], n = [e[1], -e[0]], X = ax - n[0] * inset, Y = ay - n[1] * inset - drop, d0 = inset ? 0 : .009;
  return { ax, ay, top: [tx, ty], n, c: [(ax + tx) / 2, (ay + ty) / 2, z], dist: (x, y) => (Math.abs(x) - ax) * n[0] + (y - ay) * n[1], cut: (x, y) => { const p = d0 - ((Math.abs(x) - X) * n[0] + (y - Y) * n[1]), q = Y - y, h = Math.max(round - Math.abs(p - q), 0) / round; return Math.max(p, q) + h * h * round * .25; }, X, Y, d0 };
}
/** 在衣身表面取點。phi 0 為正前方（弧度，+ 往左側）、h 高度參數（超過 yoke 之後改為往頸部收攏） */
export function surface(M, f, { yoke = 1.285, emax, hole } = {}) {
  const yk = yoke * M.s, L = .15 * M.s, A = f.o?.arm ? armhole(M, f, hole) : null, o = [0, 0, 0], d = [0, 0, 0]; let t = 0;
  const cast = (phi, h) => { let oy = h, el = 0; if (h > yk) { oy = yk; el = (h - yk) / L * (emax ? emax(phi) : mixn(58, 69, (1 - Math.cos(phi)) / 2)) * RAD; } const ce = Math.cos(el); o[0] = 0; o[1] = oy; o[2] = f.zc(oy); d[0] = Math.sin(phi) * ce; d[1] = Math.sin(el); d[2] = Math.cos(phi) * ce; t = outward(f, o, d); };
  const S = (phi, h, out = 0) => {
    cast(phi, h); if (A) { const x = d[0] * t, y = o[1] + d[1] * t; if (A.cut(x, y) < 0) { /* 落在袖子裡：退到切面上 */ let a = 0, b = t; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (A.cut(d[0] * m, o[1] + d[1] * m) < 0) b = m; else a = m; } t = a; } if (!hole) out -= .0034 * sstep(-.001, .005, A.dist(d[0] * t, o[1] + d[1] * t)) * sstep(A.ay - .004, A.ay + .006, o[1] + d[1] * t); }
    const r = t + out; return [d[0] * r, o[1] + d[1] * r, o[2] + d[2] * r];
  };
  const cut = (phi, h) => { cast(phi, h); return A.cut(d[0] * t, o[1] + d[1] * t) < 0; };
  /** 某一列被袖襱切掉的角度範圍（左側），沒有切到回傳 null。hf(phi) 為該列高度 */
  S.hole = hf => { if (!A) return null; let a = 0, b = 0; for (let i = 0; i <= 26; i++) { const p = .62 + i * .075; if (cut(p, hf(p))) { if (!a) a = p; b = p; } } if (!a) return null; let l = a - .075, r = a; for (let i = 0; i < 9; i++) { const m = (l + r) / 2; cut(m, hf(m)) ? r = m : l = m; } const A0 = r; l = b; r = b + .075; for (let i = 0; i < 9; i++) { const m = (l + r) / 2; cut(m, hf(m)) ? l = m : r = m; } return [A0, l]; };
  S.top = yk + L; S.yoke = yk; S.f = f; S.arm = A; return S;
}

/* ───────── 蒙皮權重 ───────── */
/** 權重函式。mode：torso｜arm｜leg｜skirt｜骨頭名稱 */
export function weights(M, mode, o = {}) {
  const I = M.index, J = M.J, s = M.s;
  if (I[mode] !== undefined) return () => [[I[mode], 1]];
  const chain = (y, z) => { const a = sstep(.955 * s, 1.075 * s, y), b = sstep(1.085 * s, 1.235 * s, y), c = sstep(J.neck[1] - .012, J.neck[1] + .030, y); return [[I.hips, 1 - a], [I.spine, a * (1 - b)], [I.chest, b * (1 - c)], [I.neck, c]]; };
  const armW = (x, y, z, r0, r1) => { const n = x >= 0 ? 'L' : 'R', k = x >= 0 ? 1 : -1, S = J['arm' + n], px = (x - S[0]) * k, py = y - S[1], pz = z - S[2], q = px * SN - py * CS, rad = Math.hypot(px - SN * q, py + CS * q, pz), w = sstep(-.040, .060, q) * (1 - sstep(r0, r1, rad)), e = sstep(-.050, .050, q - M.L1), h = sstep(-.012, .012, q - M.L1 - M.L2); return [n, w, e, h, q]; };
  const norm4 = a => { a = a.filter(v => v[1] > .004).sort((p, q) => q[1] - p[1]).slice(0, 4); let t = 0; for (const v of a) t += v[1]; for (const v of a) v[1] /= t || 1; return a; };
  if (mode === 'arm' && o.hole) { const A = weights(M, 'arm', { hand: o.hand }), T = weights(M, 'torso'), H = o.hole; return (x, y, z) => { const k = sstep(0, .120, H.dist(x, y)) ; if (k >= 1) return A(x, y, z); const m = new Map(); for (const [b, w] of T(x, y, z)) m.set(b, w * (1 - k)); for (const [b, w] of A(x, y, z)) m.set(b, (m.get(b) || 0) + w * k); return norm4([...m]); }; }
  if (mode === 'arm') return (x, y, z) => { const [n, , e, h, q] = armW(x, y, z, .2, .3), w = sstep(-.040, .060, q), c = (1 - w); return norm4([[I['clav' + n], c * .55], [I.chest, c * .45], [I['arm' + n], w * (1 - e)], [I['fore' + n], w * e * (1 - h * (o.hand ? 1 : 0))], [I['hand' + n], o.hand ? w * e * h : 0]]); };
  if (mode === 'leg') return (x, y, z) => { const l = sstep(-.018, .018, x), t = 1 - sstep(.800 * s, .925 * s, y), k = 1 - sstep(.430 * s, .520 * s, y), out = []; out.push([I.hips, 1 - t]); for (const [n, w] of [['L', l], ['R', 1 - l]]) { out.push([I['thigh' + n], t * w * (1 - k)], [I['shin' + n], t * w * k]); } return norm4(out); };
  if (mode === 'skirt') { const top = (o.top ?? .90) * s, k0 = o.k ?? .85, soft = o.soft ?? .06, sh = o.shin ?? .8; return (x, y, z) => { const l = sstep(-soft, soft, x), t = (1 - sstep(top - .20 * s, top, y)) * k0, k = (1 - sstep(.36 * s, .56 * s, y)) * sh, c = chain(y, z), out = c.map(([b, w]) => [b, w * (1 - t)]); for (const [n, w] of [['L', l], ['R', 1 - l]]) out.push([I['thigh' + n], t * w * (1 - k)], [I['shin' + n], t * w * k]); return norm4(out); }; }
  // torso
  return (x, y, z) => { const c = chain(y, z), [n, w] = armW(x, y, z, .050, .092), up = sstep(1.27 * s, 1.35 * s, y), cl = up * sstep(.050, .120, Math.abs(x)) * (1 - w) * .55, out = c.map(([b, v]) => [b, v * (1 - w) * (b === I.chest ? 1 - cl : 1)]); out.push([I['arm' + n], w], [I['clav' + n], cl * (1 - w)]); return norm4(out); };
}

/* ───────── 衣物幾何收集器 ───────── */
const ALIAS = { cloth2: 'cotton', gloss: 'hard', leather: 'hard', glass2: 'hard', pearl: 'hard' };     // 併成較少的材質
class Buf { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.l = []; } }
export class Cloth {
  constructor(M) { this.M = M; this.b = new Map(); }
  buf(m) { m = ALIAS[m] || m; let b = this.b.get(m); if (!b) this.b.set(m, b = new Buf()); return b; }
  _v(b, p, n, u, c, w) { b.p.push(p[0], p[1], p[2]); b.n.push(n[0], n[1], n[2]); b.u.push(u[0], u[1]); b.c.push(c[0], c[1], c[2]); const a = w(p[0], p[1], p[2]); for (let k = 0; k < 4; k++) { b.si.push(a[k] ? a[k][0] : 0); b.sw.push(a[k] ? a[k][1] : 0); } }
  /** 網格面片。G[r][c]=[x,y,z]；o：{ mat, w 權重函式, col 顏色或 (r,c,p,n)→rgb, uv:公尺/單位 或 (r,c)→[u,v], closed, flip, normal(p)→n, ao } */
  grid(G, o) {
    const b = this.buf(o.mat), R = G.length, C = G[0].length, base = b.p.length / 3, acc = new Float32Array(R * C * 3), tri = [], q = (r, c) => r * C + c;
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) { if (o.skip?.(r, c)) continue; const a = q(r, c), d = q(r, c + 1), e = q(r + 1, c + 1), g = q(r + 1, c); if (o.flip) tri.push([a, e, d], [a, g, e]); else tri.push([a, d, e], [a, e, g]); }
    const P = G.flat(); for (const [i, j, k] of tri) { const A = P[i], B = P[j], D = P[k], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const m of [i, j, k]) { acc[m * 3] += x; acc[m * 3 + 1] += y; acc[m * 3 + 2] += z; } }
    if (o.closed) for (let r = 0; r < R; r++) { const a = q(r, 0) * 3, d = q(r, C - 1) * 3; for (let m = 0; m < 3; m++) acc[a + m] = acc[d + m] = acc[a + m] + acc[d + m]; }
    if (o.pole) for (const r of o.pole) { let x = 0, y = 0, z = 0; for (let c = 0; c < C; c++) { x += acc[q(r, c) * 3]; y += acc[q(r, c) * 3 + 1]; z += acc[q(r, c) * 3 + 2]; } for (let c = 0; c < C; c++) { acc[q(r, c) * 3] = x; acc[q(r, c) * 3 + 1] = y; acc[q(r, c) * 3 + 2] = z; } }
    const us = typeof o.uv === 'number' ? o.uv : 1; let vv = 0; const n = [0, 0, 0];
    for (let r = 0; r < R; r++) { if (r) { const m = C >> 1; vv += Math.hypot(G[r][m][0] - G[r - 1][m][0], G[r][m][1] - G[r - 1][m][1], G[r][m][2] - G[r - 1][m][2]); } let uu = 0; for (let c = 0; c < C; c++) { const p = G[r][c], m = q(r, c) * 3; if (c) uu += Math.hypot(p[0] - G[r][c - 1][0], p[1] - G[r][c - 1][1], p[2] - G[r][c - 1][2]); if (o.normal) { const w = o.normal(p, r, c); n[0] = w[0]; n[1] = w[1]; n[2] = w[2]; } else { const l = Math.hypot(acc[m], acc[m + 1], acc[m + 2]) || 1; n[0] = acc[m] / l; n[1] = acc[m + 1] / l; n[2] = acc[m + 2] / l; if (o.blend) o.blend(p, n); } const uv = typeof o.uv === 'function' ? o.uv(r, c, p) : [uu * us, vv * us], col = typeof o.col === 'function' ? o.col(r, c, p, n) : o.col; this._v(b, p, n, uv, col, o.w); } }
    for (const t of tri) b.i.push(base + t[0], base + t[1], base + t[2]);
    // 遠景用的簡化索引
    if (!o.nolod && R > 4 && C > 5) { for (let r = 0; r < R - 1; r += 2) { const r2 = Math.min(R - 1, r + 2); for (let c = 0; c < C - 1; c += 2) { const c2 = Math.min(C - 1, c + 2); if (o.skip?.(r, c)) continue; const a = base + q(r, c), d = base + q(r, c2), e = base + q(r2, c2), g = base + q(r2, c); if (o.flip) b.l.push(a, e, d, a, g, e); else b.l.push(a, d, e, a, e, g); } } } else if (!o.tiny) for (const t of tri) b.l.push(base + t[0], base + t[1], base + t[2]);
    return this;
  }
  /** 剛性小零件：任意 BufferGeometry。m 為 Matrix4；w 權重函式（預設依位置） */
  geom(g, mat, m, col, w, { uv = 1, tiny = true } = {}) { const b = this.buf(mat), base = b.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), flip = m.determinant() < 0; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); const p = [v.x, v.y, v.z]; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this._v(b, p, [v.x, v.y, v.z], [U ? U.getX(i) * uv : 0, U ? U.getY(i) * uv : 0], typeof col === 'function' ? col(p) : col, w); } const n = g.index ? g.index.count : P.count, ix = g.index; for (let i = 0; i < n; i += 3) { const a = base + (ix ? ix.getX(i) : i), d = base + (ix ? ix.getX(i + 1) : i + 1), e = base + (ix ? ix.getX(i + 2) : i + 2); flip ? b.i.push(a, e, d) : b.i.push(a, d, e); if (!tiny) flip ? b.l.push(a, e, d) : b.l.push(a, d, e); } return this; }
  /** 放樣管：沿 pts 掃掠圓形／橢圓截面。radius(t,φ) */
  tube(pts, radius, o) { const n = pts.length, seg = o.seg || 8, G = []; let U = o.up || [0, 0, 1]; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], T = nrm(sub(b, a)); let S = nrm(crs(U, T)); const V = nrm(crs(T, S)); if (o.track) U = V; const row = []; for (let c = 0; c <= seg; c++) { const f = c / seg * Math.PI * 2, r = typeof radius === 'function' ? radius(i / (n - 1), f) : radius, [ra, rb] = Array.isArray(r) ? r : [r, r]; row.push([0, 1, 2].map(k => pts[i][k] + S[k] * Math.cos(f) * ra + V[k] * Math.sin(f) * rb)); } G.push(row); } return this.grid(G, { closed: true, nolod: true, ...o }); }
  /** 完成：每種材質一個 BufferGeometry，索引依序為細緻、簡化兩段 */
  finish() { const out = new Map(); for (const [m, b] of this.b) { if (!b.i.length) continue; const g = new THREE.BufferGeometry(), A = (k, a, n, T = Float32Array) => g.setAttribute(k, new THREE.BufferAttribute(new T(a), n)); A('position', b.p, 3); A('normal', b.n, 3); A('uv', b.u, 2); A('color', b.c, 3); A('skinIndex', b.si, 4, Uint16Array); A('skinWeight', b.sw, 4); g.setIndex([...b.i, ...b.l]); g.userData.lod = [b.i.length, b.l.length]; g.setDrawRange(0, b.i.length); out.set(m, g); } return out; }
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, addS = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** 距離場環境遮蔽，用來壓暗腋下、褶縫 */
export function fieldAO(f, p, n, hs = [.012, .03, .06]) { let o = 0; for (const h of hs) o += clamp((h - f(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)) / h, 0, 1); return clamp(1 - o / hs.length * .9, .35, 1); }

/** 把法線往距離場的梯度靠攏，讓兩片重疊的布料接縫看不出來 */
export function blendTo(f, p, n, k, e = .004) { if (k <= .001) return; gradient(f, p[0], p[1], p[2], g3, e); for (let i = 0; i < 3; i++) n[i] = mixn(n[i], g3[i], k); const l = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= l; n[1] /= l; n[2] /= l; }
const g3 = [0, 0, 0];

/* ───────── 袖子／手臂 ───────── */
/** 沿手臂放樣。side 'L'|'R'；q0..q1 為離肩關節的距離；r(q) 半徑（給 field 則貼合表面）；fold(q,φ) 位移；hole 為袖襱（由衣身表面的 S.arm 取得），有給就從那個切面長出來 */
export function sleeve(cl, side, o) {
  const M = cl.M, k = side === 'L' ? 1 : -1, S = M.J['arm' + side], rows = o.rows || 16, cols = o.cols || 13, G = [], ax = [k * SN, -CS, 0], X = [k * CS, SN, 0], f = o.field, end = o.q1 ?? M.L1 + M.L2 - .006, H = o.hole; let q0 = o.q0 ?? -.055;   // φ：0 = 外側，π/2 = 前方
  const pt = (q, phi) => { const c = Math.cos(phi), s = Math.sin(phi), d = [X[0] * c, X[1] * c, s], a = [S[0] + ax[0] * q, S[1] + ax[1] * q, S[2]]; let r = o.r ? o.r(q, phi) : 0; if (f) r = outward(f, a, d, o.max?.(q) ?? .13); r += (o.off || 0) + (o.fold ? o.fold(q, phi) : 0); return addS(a, d, r); };
  let nf = 0; if (H) { const F = 5, qa = (H.ax - M.sx) * SN + (M.sy - H.ay) * CS + .024, c0 = H.c, pr = o.proud ?? .0022; for (let i = -1; i <= F; i++) { const t = Math.max(0, i) / (F + 1), e = t * t * (3 - 2 * t) * .6 + t * .4, n = nrm([mixn(H.n[0], SN, e), mixn(H.n[1], -CS, e), 0]), cc = [k * mixn(c0[0], M.sx + SN * qa, e), mixn(c0[1], M.sy - CS * qa, e), mixn(c0[2], S[2], e)], row = []; for (let c = 0; c <= cols; c++) { const phi = c / cols * Math.PI * 2, cs = Math.cos(phi), d = [k * -n[1] * cs, n[0] * cs, Math.sin(phi)], r = outward(f, cc, d, .19) + (i < 0 ? -.005 : pr * (1 - t) ** 2 + (o.fold ? o.fold(.10 * t, phi) * t : 0)); row.push(addS(cc, d, r)); } G.push(row); } nf = G.length; q0 = qa + .006; }
  for (let r = H ? 1 : 0, N = H ? rows - 5 : rows; r <= N; r++) { const q = mixn(q0, end, o.dist ? o.dist(r / N) : H ? (r / N) ** 1.28 : r / N), row = []; for (let c = 0; c <= cols; c++) row.push(pt(q, c / cols * Math.PI * 2)); G.push(row); }
  if (o.hem !== false) { const th = o.hem ?? .004; for (const [dq, dr] of [[.002, -th * .5], [-.004, -th], [-.035, -th * 1.4]]) { const row = []; for (let c = 0; c <= cols; c++) { const phi = c / cols * Math.PI * 2, p = pt(end, phi), a = [S[0] + ax[0] * end, S[1] + ax[1] * end, S[2]], d = nrm(sub(p, a)), R = Math.hypot(...sub(p, a)) + dr; row.push(addS(addS(a, d, R), ax, dq)); } G.push(row); } }
  const uk = Math.max(1, Math.round((o.uv ?? 4) * .36)), V = [0]; for (let r = 1; r < G.length; r++) V[r] = V[r - 1] + Math.hypot(...sub(G[r][0], G[r - 1][0])); const W = weights(M, 'arm', { hand: o.hand, hole: H });
  cl.grid(G, { mat: o.mat, w: W, col: o.col, uv: (r, c) => [c / cols * uk, V[r] * (o.uv ?? 4)], closed: true, flip: k < 0, normal: o.normal, blend: f && !o.normal ? (p, n) => { const q = H ? H.dist(p[0], p[1]) : (p[0] - S[0]) * ax[0] + (p[1] - S[1]) * ax[1]; blendTo(f, p, n, 1 - sstep(.03, .10, q)); } : null }); return pt;
}
/** 袖子的自然皺褶 */
export const sleeveFolds = (M, amp = 1, seed = 0) => (q, phi) => { const e = (q - M.L1) / .070, inn = .35 + .65 * Math.max(0, Math.sin(phi)), a = Math.sin(q * 118 + Math.cos(phi + seed) * 2.4 + seed) * Math.exp(-e * e) * .0036 * inn, b = (fnoise(q * 14 + seed * 5 + 20, Math.cos(phi) * 1.4 + 20 + seed) - .5) * .0085, w = Math.sin(q * 95 + phi * 1.0 + seed) * .0016 * sstep(M.L1 + M.L2 * .55, M.L1 + M.L2, q); return (a + b + w) * amp * sstep(.02, .10, q); };

/* ───────── 手 ───────── */
const FINGERS = [
  { id: 'th', o: [.0200, .0200, .0080], d: [.700, .640, .310], l1: .0430, l2: .0500, r: [.0125, .0104, .0082] },
  { id: 'ix', o: [.0275, .0880, .0010], d: [.090, .995, .015], l1: .0420, l2: .0425, r: [.0093, .0083, .0066] },
  { id: 'md', o: [.0088, .0930, .0000], d: [.015, 1, .010], l1: .0450, l2: .0470, r: [.0095, .0085, .0067] },
  { id: 'rg', o: [-.0100, .0885, .0008], d: [-.045, .998, .015], l1: .0415, l2: .0440, r: [.0090, .0080, .0063] },
  { id: 'pk', o: [-.0275, .0790, .0025], d: [-.105, .992, .025], l1: .0320, l2: .0360, r: [.0079, .0070, .0055] },
].map(f => ({ ...f, d: nrm0(f.d) }));
function nrm0(v) { const l = Math.hypot(...v); return v.map(x => x / l); }
/** 手部局部座標（x 拇指側、y 指尖方向、z 掌心）→ 模型座標 */
function handFrame(M) { return (n, p, dir) => { const k = n === 'L' ? 1 : -1, W = M.J['hand' + n], s = dir ? 1 : M.handS, x = p[0] * s, y = p[1] * s, z = p[2] * s; const v = [k * SN * y - k * CS * z, -CS * y - SN * z, x]; return dir ? v : [W[0] + v[0], W[1] + v[1], W[2] + v[2]]; }; }
export function handField() {
  return (x, y, z) => { let d = 1; for (const f of FINGERS) { const a = f.o, e = [0, 1, 2].map(i => a[i] + f.d[i] * f.l1), t = [0, 1, 2].map(i => e[i] + f.d[i] * (f.l2 - f.r[2])); if (f.id !== 'th') d = smin(d, cone(x, y, z, a[0] * .62, .004, -.0010, a[0], a[1], a[2], .0125, f.r[0] + .0016), .012); let q = cone(x, y, z, a[0], a[1], a[2], e[0], e[1], e[2], f.r[0], f.r[1]); q = smin(q, cone(x, y, z, e[0], e[1], e[2], t[0], t[1], t[2], f.r[1] + .0002, f.r[2]), .004); q = smin(q, Math.hypot(x - e[0], y - e[1], z - e[2] + .0008) - f.r[1] - .0004, .003); d = smin(d, q, f.id === 'th' ? .012 : .0045); }
    d = smin(d, ellD(x, y, z, .0200, .0360, .0085, .0155, .0300, .0125), .014); d = smin(d, ellD(x, y, z, -.0225, .0360, .0060, .0125, .0320, .0110), .012); d = smin(d, cone(x * .84, y, z * 1.16, 0, -.050, 0, 0, .006, 0, .0238, .0228), .016); d = smax(d, -ellD(x, y, z, 0, .055, .0230, .018, .026, .0095), .010); return Math.max(d, 0) === 0 ? d : d; };
}
/** 建出一隻手。opt：{ skin 顏色, nail 顏色, tape:true 食指膠布 } */
export function hand(cl, n, { skin, nail = '#e2b3a0', tint = .16, tape, grime = 0, glue } = {}) {
  const M = cl.M, f = handField(), k = n === 'L' ? 1 : -1, I = M.index, H = M.hand, flat = M.handS, base = rgb(skin, .93), red = rgb('#c4664e'), g = [0, 0, 0]; const toM = p => H(n, p), nm = p0 => { gradient(f, p0[0], p0[1], p0[2], g, .0006); return H(n, g, true); };
  const wrist = [[0, -.045, 0], [0, .006, 0]];
  const colAt = (p, kn = 0) => { const gx = gradient(f, p[0], p[1], p[2], [0, 0, 0], .0006); const ao = fieldAO(f, p, gx, [.004, .010, .018]), nn = vnoise(p[0] * 300 + 50, p[1] * 300 + 50), wr = sstep(-.03, .05, p[1]), r = clamp(.06 + (tint * .5 + sstep(-.2, .8, gx[2]) * .10) * wr + kn * .30, 0, .6), l = (.93 + nn * .06) * mixn(1, ao, .6 * wr), d = grime * sstep(.45, .7, vnoise(p[0] * 160 + 9, p[1] * 160 + 9)) * .8, gl = glue ? sstep(.66, .74, vnoise(p[0] * 130 + 31, p[1] * 130 + 77)) * sstep(.03, .08, p[1]) * .8 : 0; return [0, 1, 2].map(i => mixn(mixn(mixn(base[i], red[i], r) * l * (i ? 1 : mixn(1, 1 / l, .25)), .02, d), .62, gl)); };
  // 手掌
  { const G = [], C = [], N = [], TW = [], cols = 12, T = FINGERS.find(q => q.id === 'th'), it = I['tha' + n], aw = weights(M, 'arm', { hand: true }); let vi = 0; const rows = [-.034, -.026, -.012, .004, .022, .040, .058, .075].map(y => ({ y, e: 0 })).concat([25, 50, 72, 88].map(e => ({ y: .075, e }))); for (const { y, e } of rows) { const row = [], cr = [], nr = []; for (let c = 0; c <= cols; c++) { const a = c / cols * Math.PI * 2, ce = Math.cos(e * RAD), d = [Math.cos(a) * ce, Math.sin(e * RAD), Math.sin(a) * ce], m = e ? .052 : .060, o = [0, y, .001]; const p1 = [d[0] * m, y + d[1] * m, .001 + d[2] * m]; const t = f(...p1) <= 0 ? mixn(m, .034, sstep(0, 70, e)) : march(f, o, d, m), p = [d[0] * t, y + d[1] * t, .001 + d[2] * t]; const tc = Math.min(t, e ? .046 : .060), p2 = [d[0] * tc, y + d[1] * tc, .001 + d[2] * tc]; row.push(toM(p2)); cr.push(colAt(p2)); nr.push(nm(p2)); { /* 拇指根部的掌肉跟著拇指走 */ const q = sub(p2, T.o), s = q[0] * T.d[0] + q[1] * T.d[1] + q[2] * T.d[2], rd = Math.hypot(...[0, 1, 2].map(i => q[i] - T.d[i] * s)); TW.push(sstep(-.016, .010, s) * (1 - sstep(T.r[0] * 1.15, T.r[0] * 2.0, rd))); } } G.push(row); C.push(cr); N.push(nr); }
    cl.grid(G, { mat: 'skin', w: (x, y, z) => { const t = TW[vi++], a = aw(x, y, z); return t < .01 ? a : a.map(([b, v]) => [b, v * (1 - t)]).concat([[it, t]]).sort((p, q) => q[1] - p[1]).slice(0, 4); }, col: (r, c) => C[r][c], uv: 1, normal: (p, r, c) => N[r][c], flip: k < 0, closed: true }); }
  for (const F of FINGERS) {
    const a = F.o, seg = 10, cols = 7, L = F.l1 + F.l2, th = F.id === 'th', side = nrm0(crs(F.d, [0, 0, 1])), up = crs(side, F.d), ia = I[`${F.id}a${n}`], ib = I[`${F.id}b${n}`], ih = I['hand' + n], G = [], C = [], N = [], W = []; const ts = [-.012, 0, .011, .022, .75, 1, 1.25]; const ss = th ? [-.014, .002, .020, F.l1 - .008, F.l1, F.l1 + .009, F.l1 + F.l2 * .5, L - .009] : [-.010, .004, .022, F.l1 - .007, F.l1 + .001, F.l1 + .009, F.l1 + F.l2 * .55, L - .010];
    const rows = ss.map(s => ({ s, e: 0 })).concat([38, 85].map(e => ({ s: L - .0085, e })));
    for (const { s, e } of rows) { const o = addS(a, F.d, s), row = [], cr = [], nr = [], ce = Math.cos(e * RAD), se = Math.sin(e * RAD), m = s < .012 ? F.r[0] + (th ? .007 : .0022) : F.r[0] + .003; for (let c = 0; c <= cols; c++) { const an = c / cols * Math.PI * 2, d = [0, 1, 2].map(i => (side[i] * Math.cos(an) + up[i] * Math.sin(an)) * ce + F.d[i] * se), pe = addS(o, d, m), t = (f(...pe) <= 0 ? m : march(f, o, d, m)) * (s < -.004 ? .80 : s < .003 ? .90 : s < .006 ? .965 : 1), p = addS(o, d, t), dorsal = -(d[2]); row.push(toM(p)); nr.push(nm(p)); const kn = Math.exp(-(((s - F.l1) / .008) ** 2)) * sstep(0, .8, dorsal) + .5 * sstep(L - .02, L, s) ; cr.push(colAt(p, kn)); } G.push(row); C.push(cr); N.push(nr); W.push(s); }
    const wf = (r) => { const s = rows[r].s, x = sstep(-.010, .008, s), y = sstep(-.006, .006, s - F.l1); return [[ih, 1 - x], [ia, x * (1 - y)], [ib, x * y]].filter(v => v[1] > .001); };
    let rr = 0, cc = 0; const taped = tape && F.id === 'ix'; const cnt = { r: 0, c: 0 }; const w = () => { const v = wf(cnt.r); if (++cnt.c > cols) { cnt.c = 0; cnt.r++; } return v; };
    cl.grid(G, { mat: 'skin', w, col: (r, c) => C[r][c], uv: 1, normal: (p, r, c) => N[r][c], flip: k < 0, closed: true });
    // 指甲
    { const s0 = L - .0135 * (th ? 1.2 : 1), s1 = L - .0008, wN = F.r[2] * (th ? .86 : .80), Gn = []; for (let r = 0; r <= 3; r++) { const t = r / 3, s = mixn(s0, s1, t), row = []; for (let c = 0; c <= 4; c++) { const u = (c / 4 - .5) * 2, wd = wN * (t < .2 ? .72 + t * 1.4 : t > .85 ? .92 : 1), o = addS(addS(a, F.d, s), side, u * wd), t2 = march(f, o, [-up[0], -up[1], -up[2]].map((v, i) => v), .02), h = Math.sqrt(Math.max(0, 1 - u * u * .55)); let p = addS(o, up, up[2] > 0 ? -1 * Math.min(.0095, t2) : Math.min(.0095, t2)); p = addS(p, up, (up[2] > 0 ? -1 : 1) * .0004 * h); if (t > .9) p = addS(p, up, (up[2] > 0 ? 1 : -1) * .0010); row.push(toM(p)); } Gn.push(row); } cl.grid(Gn, { mat: 'gloss', w: () => [[ib, 1]], col: rgb(nail), uv: 1, flip: up[2] > 0 ? k < 0 : k > 0, nolod: true, tiny: true }); }
    if (taped) { const Gt = []; for (const [s, dr] of [[F.l1 + .006, .0002], [F.l1 + .0062, .0012], [F.l1 + .013, .0014], [F.l1 + .020, .0012], [F.l1 + .0202, .0002]]) { const o = addS(a, F.d, s), row = []; for (let c = 0; c <= 12; c++) { const an = c / 12 * Math.PI * 2, d = [0, 1, 2].map(i => side[i] * Math.cos(an) + up[i] * Math.sin(an)), t = march(f, o, d, .013); row.push(toM(addS(o, d, t + dr))); } Gt.push(row); } cl.grid(Gt, { mat: 'cotton', w: () => [[ib, 1]], col: rgb('#d9c6a4'), uv: 4, closed: true, flip: k < 0, nolod: true }); }
  }
}

/* ───────── 鞋 ───────── */
/** 皮鞋。o：{ col, len, heel 跟高, w, toe 尖度, open 露出腳背, skin 腳背膚色, sole } */
export function shoe(cl, n, o = {}) {
  const M = cl.M, k = n === 'L' ? 1 : -1, F = M.J['foot' + n], I = M.index, len = (o.len || .272) * (M.fem ? .92 : 1) * M.s, w0 = (o.w || .047) * (M.fem ? .88 : 1), hl = o.heel ?? .024, x0 = F[0], z0 = F[2] - .062 * M.s, col = rgb(o.col || '#1c1411'), sole = rgb(o.sole || '#0d0a08'), tw = 6 * RAD * k;
  const wf = (x, y, z) => { const t = sstep(z0 + len * .60, z0 + len * .72, z); return [[I['foot' + n], 1 - t], [I['toe' + n], t]]; };
  const P = (u, a, h) => { const z = u * len, lat = u < .5 ? 1 : 1, x = a; const c = Math.cos(tw), s = Math.sin(tw); return [x0 + x * c + (z - .06) * s, h, z0 + z * c - x * s * 0]; };
  const width = u => w0 * (u < .22 ? mixn(.60, .72, Math.sqrt(u / .22)) : u < .66 ? mixn(.72, 1, sstep(.22, .66, u)) : Math.pow(Math.max(0, 1 - ((u - .66) / .345) ** (o.toe ? 1.75 : 2.5)), .5)), lift = u => hl * (1 - sstep(.18, .62, u)) + .006 * sstep(.82, 1, u);
  const hgt = u => o.open ? (u < .30 ? mixn(.054, .034, sstep(.02, .30, u)) : u < .60 ? mixn(.034, .047, sstep(.36, .60, u)) : mixn(.047, .026, sstep(.60, .97, u))) : u < .40 ? mixn(.098, .088, u / .40) : mixn(.088, .040, sstep(.40, .74, u)) * (u > .9 ? mixn(1, .74, (u - .9) / .1) : 1);
  const loft = (us, W, H, sh, pin, dy, mat, c0, cols) => { const G = us.map(u => { const w = W(Math.min(u, .9995)) * (u === 0 ? .55 : 1), h = H(u) * (u === 0 ? .92 : u > .98 ? .62 : 1), b = lift(u) + .009 + dy, row = []; for (let c = 0; c <= cols; c++) { const a = c / cols * Math.PI, ca = Math.cos(a), sa = Math.sin(a); row.push(P(u, Math.sign(ca) * Math.pow(Math.abs(ca), .72) * w * (1 - pin(u) * sa * sa), b + Math.pow(sa, sh(u)) * h + (u > .5 && !o.open ? .0014 * Math.sin(u * 190) * sa * Math.exp(-(((u - .62) / .06) ** 2)) : 0))); } return row; }); { const e = G.at(-1), b = G[0]; G.unshift(b.map(p => [(p[0] + (b[0][0] + b[cols][0]) / 2 * 4) / 5, p[1], p[2] + .001])); G.push(e.map(p => [p[0], Math.min(p[1], e[0][1] + .004), p[2] + .0004]), e.map(p => [(e[0][0] + e[cols][0]) / 2, e[0][1], p[2] - .002])); } cl.grid(G, { mat, w: wf, col: (r, c, p) => { const v = .82 + .3 * sstep(.02, .09, p[1]); return c0.map(q => q * v); }, uv: 6 }); return G; };
  loft([0, .012, .05, .12, .20, .29, .38, .47, .56, .66, .76, .85, .92, .97, 1], width, hgt, u => o.open ? .62 : u < .42 ? .55 : .85, u => o.open ? .06 : u < .42 ? .34 : .04, 0, 'leather', col, 11);
  // 露出的腳背：比鞋口高，相交處自然成為鞋口線
  if (o.open && o.skin) loft([.035, .07, .13, .20, .28, .36, .44, .52, .60, .68], u => width(u) * (u < .3 ? .80 : .90), u => u < .20 ? mixn(.066, .094, sstep(.03, .20, u)) : mixn(.094, .036, Math.pow(sstep(.18, .70, u), .85)), u => mixn(.62, .80, sstep(.2, .5, u)), u => .30 * (1 - sstep(.25, .6, u)), .001, 'skin', rgb(o.skin, .92), 12);
  // 鞋底與鞋跟
  const S = []; for (const [d, e] of [[.0042, .000], [.0042, .009], [.0005, .0095]]) S.push([d, e]); const ring = (dw, e) => { const row = []; const m = 18; for (let c = 0; c <= m; c++) { const t = c / m, up = t < .5, u = up ? 1 - Math.cos(t * 2 * Math.PI / 1) * .5 - .5 : 0; const v = up ? (1 - Math.cos(t * 2 * Math.PI)) / 2 : (1 + Math.cos((t - .5) * 2 * Math.PI)) / 2, sd = up ? 1 : -1, W = width(clamp(v, 0, .9995)) * (v < .004 ? .5 : 1) + dw, vv = v * (1 + dw * 2 / len) - dw / len; row.push(P(vv, sd * W * (v > .995 ? .15 : 1), lift(v) + e)); } return row; };
  cl.grid([ring(.0005, 0), ring(.0032, .0005), ring(.0032, .0088), ring(-.0010, .0098)], { mat: 'leather', w: wf, col: sole, uv: 5, nolod: true, flip: true });
  { const a = ring(.0005, 0), G2 = [a, a.map((p, i) => { const q = a[a.length - 1 - i]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; })]; cl.grid(G2, { mat: 'leather', w: wf, col: sole, uv: 5, nolod: true, flip: false }); }
  if (hl > .01) { const Gh = [], thin = o.stiletto, zz = [[.02, .20]]; const hw = (thin ? .017 : w0 * .70), hz = thin ? .030 : .062; for (const [h, q] of [[hl + .002, 1], [hl * .5, thin ? .62 : .95], [.0005, thin ? .48 : .93], [0, .3]]) { const row = []; for (let c = 0; c <= 12; c++) { const a = c / 12 * Math.PI * 2, x = Math.cos(a) * hw * q, z = .010 + hz / 2 + Math.sin(a) * hz / 2 * q - (thin ? (1 - q) * -.004 : 0); const cz = Math.cos(tw); row.push([x0 + x + (z - .06) * Math.sin(tw), h, z0 + z]); } Gh.push(row); } cl.grid(Gh, { mat: 'leather', w: () => [[I['foot' + n], 1]], col: sole, uv: 5, closed: true, nolod: true, flip: false }); }
  // 鞋帶
  if (o.lace) for (let i = 0; i < 4; i++) { const u = .40 + i * .055, h = lift(u) + .009 + hgt(u) + .0012; cl.geom(new THREE.BoxGeometry(.0024, .026, .0022), 'cotton', new THREE.Matrix4().compose(new THREE.Vector3(...P(u, 0, h - .001)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), new THREE.Vector3(1, 1, 1)), rgb('#0c0a09'), wf); }
}
export { SN, CS, SPREAD, ellD };
