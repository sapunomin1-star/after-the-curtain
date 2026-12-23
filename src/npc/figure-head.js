// 人物頭部：以距離場雕出骨相，再把有眼裂、唇線的網格投影上去；膚色、皺紋、鬍碴與眉毛畫在同一張貼圖。
// 頭部局部座標：原點在兩耳之間、眼睛的高度；+z 為臉的方向，+x 為本人的左側，單位公尺。
import * as THREE from '../../vendor/three.module.min.js';   // 與 import map 的 three 是同一份；背景執行緒也要能載入
import { clamp, rng } from '../core/g.js';

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mixn = (a, b, t) => a + (b - a) * t;
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const px = x - cx, py = y - cy, pz = z - cz, a = px / rx, b = py / ry, c = pz / rz, k0 = Math.sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = Math.sqrt(d * d + e * e + f * f); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
export const cone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), u = px - dx * h, v = py - dy * h, w = pz - dz * h; return Math.sqrt(u * u + v * v + w * w) - (ra + (rb - ra) * h); };
const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const RAD = Math.PI / 180;
const EAR = new THREE.CatmullRomCurve3([[-.0095, .0120], [-.0070, .0220], [.0000, .0300], [.0090, .0305], [.0160, .0240], [.0182, .0130], [.0165, .0000], [.0125, -.0115], [.0070, -.0215], [.0005, -.0295], [-.0060, -.0300], [-.0095, -.0235], [-.0100, -.0140], [-.0108, -.0030], [-.0106, .0050]].map(p => new THREE.Vector3(p[0], p[1], 0)), true);

/* 臉型參數（比例多以 1 為標準） */
export const FACE = {
  w: 1, jaw: 1, chinW: 1, chinY: 0, chinZ: 0, cheek: 1, fat: 0, brow: 1, len: 1,
  nose: { w: 1, l: 0, h: 0, tip: 1 }, lip: { w: .0235, up: 1, low: 1, y: 0 },
  eye: { x: .0315, w: .0137, up: .0050, low: .0040, tilt: .0014, z: 0, fold: .0050 }, neck: 1, adam: 0, fem: 0,
};
export const RE = .0136;            // 眼球半徑
const LID = .0015, EZ = .0722;

/** 頭部距離場。回傳 f(x,y,z)，外部為正 */
export function headField(F) {
  const w = F.w, N = F.nose, L = F.lip, J = F.jaw, ex = F.eye.x, ez = EZ + F.eye.z, mz = .0905, cy = F.chinY, cz = F.chinZ, fem = F.fem, br = F.brow, ly = L.y, nl = N.l, nh = N.h;
  return (x, y, z) => {
    const a = Math.sqrt(x * x + 1e-7);
    let d = ell(a, y, z, 0, .041, -.008, .0735 * w, .078, .093);
    d = smin(d, ell(a, y, z, 0, .034, .026, .0595 * w, .053, .0655), .02);
    d = smin(d, ell(a, y, z, 0, -.034, .029, (.0565 + F.fat * .004) * w, .062, .0545), .022);
    d = smin(d, ell(a, y, z, .0415 * w * F.cheek, -.0240, .0480, .0205, .0145, .0245), .024);              // 顴骨
    d = smin(d, ell(a, y, z, .0305, -.040 - F.fat * .002, .0585 + fem * .001, .0235 + F.fat * .005, .0245 + F.fat * .003, .0225 + F.fat * .0035 + fem * .001), .024);  // 頰
    d = smin(d, ell(a, y, z, ex, -.0165, .0660, .0200, .0095, .0140), .014);                                  // 眼下
    d = smin(d, ell(a, y, z, .0450 * J, -.046, .0170, .0130, .032, .0240), .026);                              // 咀嚼肌
    d = smin(d, cone(a, y, z, .0480 * J, -.0635, .006, .0135 * F.chinW, -.0965 + cy, .0690 + cz, .0120, .0120), .018);  // 下頷
    d = smin(d, ell(a, y, z, 0, -.0975 + cy, .0750 + cz, .0185 * F.chinW, .0145, .0150), .012);               // 下巴
    d = smin(d, ell(a, y, z, 0, -.066 + ly, .0580, .0370, .0300, .0325), .024);                               // 上下顎
    d = smin(d, cone(a, y, z, .0100, .0140, .0812, .0430 * w, .0175, .0605, .0100 * br, .0090 * br), .013);     // 眉弓
    // 眼窩
    d = smax(d, -ell(a, y, z, ex, .0010, .0990 + F.eye.z, .0190, .0105, .0118), .014);
    d = smax(d, -ell(a, y, z, .0145, .0010, .0980, .0060, .0100, .0085), .010);                                // 內眼角與鼻樑之間
    // 鼻
    let n = cone(a, y, z, 0, .0060, .0800 + nh * .8, 0, -.0345 - nl, .1005 + nh, .0066, .0074 * (.6 + .4 * N.w)); n = smin(n, ell(a, y, z, 0, -.0385 - nl, .1040 + nh, .0092 * N.tip, .0078, .0092), .007);
    n = smin(n, ell(a, y, z, .0112 * N.w, -.0425 - nl, .0950, .0062 * N.w, .0056, .0085), .0055); n = smin(n, cone(a, y, z, 0, -.0440 - nl, .1040 + nh * .6, 0, -.0490 - nl, .0930, .0034, .0036), .004);
    d = smin(d, n, .0085);
    d = smax(d, -ell(a, y, z, .0060 * N.w, -.0494 - nl, .0990, .0032 * N.w, .0026, .0046), .0030);
    // 人中、唇
    d = smax(d, -cone(a, y, z, 0, -.0535, .1000, 0, -.0625 + ly, .0992, .0022, .0020), .005);
    let u = cone(a, y, z, .0052, -.0668 + ly, mz + .0002, L.w - .0012, -.0703 + ly, .0815, .0043 * L.up, .0012); u = smin(u, ell(a, y, z, 0, -.0680 + ly, mz + .0018, .0050, .0034 * L.up, .0036), .004);
    let l = cone(a, y, z, .0040, -.0758 + ly, mz - .0010, L.w - .0030, -.0722 + ly, .0815, .0051 * L.low, .0014);
    d = smin(d, u, .0045); d = smin(d, l, .0045);
    d = smax(d, -ell(a, y, z, 0, -.0862 + ly * .5, .0998, .0190, .0034, .0082), .013);                          // 頦唇溝
    // 眼瞼包住眼球
    d = smin(d, Math.sqrt((a - ex) ** 2 + y * y + (z - ez) ** 2) - RE - LID, .0065);
    // 頸
    const nr = F.neck; let k = cone(a, y, z, 0, -.050, -.0180, 0, -.215, -.0320, .0465 * nr, .0525 * nr); k = smin(k, cone(a, y, z, .0440 * nr, -.052, -.014, .0130, -.212, .0120 * nr, .0080, .0060), .030);
    if (F.adam) k = smin(k, ell(a, y, z, 0, -.140, .0215 * nr, .0075, .0110, .0085 * F.adam), .012);
    return smin(d, k, .020 + fem * .004);
  };
}
/** 距離場梯度（單位向量） */
export function gradient(f, x, y, z, o, e = .0004) { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; o[0] = a / l; o[1] = b / l; o[2] = c / l; return o; }
export function march(f, o, d, far) { let t = far; for (let i = 0; i < 46; i++) { const v = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (v < 2e-5) break; t -= v * .85; if (t < 0) { t = 0; break; } } return t; }

/* 列：由頸部往頭頂。y 為正面高度；e 為仰角（度）；o 為射線起點；s 為側後方的高度 */
const ROWS = [
  ['n0', { y: -.212 }], ['n1', { y: -.190 }], ['n2', { y: -.170 }], ['n3', { y: -.152 }], ['n4', { y: -.138 }],
  ['u0', { e: 0, s: 1 }], ['u1', { e: 0, s: 1 }], ['u2', { e: 0, s: 1 }], ['u3', { e: 0, s: 1 }], ['u4', { e: 0, s: 1 }],
  ['c1', { y: -.0900 }], ['c2', { y: -.0845 }], ['l0', { y: -.0805 }], ['l1', { y: -.0768 }], ['l2', { y: -.0735 }], ['le', {}], ['li', {}], ['lb', {}], ['mb', {}], ['mi', {}], ['me', {}], ['m2', { y: -.0686 }], ['m1', { y: -.0655 }], ['m0', { y: -.0622 }], ['p1', { y: -.0565 }],
  ['s0', { y: -.0522 }], ['s1', { y: -.0495 }], ['s2', { y: -.0470 }], ['t0', { y: -.0432 }], ['t1', { y: -.0388 }], ['t2', { y: -.0330 }], ['t3', { y: -.0255 }], ['t4', { y: -.0180 }], ['g3', { y: -.0128 }], ['g2', { y: -.0086 }], ['g1', {}], ['ge', {}], ['gi', {}], ['vi', {}], ['ve', {}], ['v1', {}], ['v2', {}], ['v3', {}],
  ['b0', { y: .0125 }], ['b1', { y: .0175 }], ['b2', { y: .0230 }], ['f0', { y: .0300 }], ['f1', { y: .0400 }], ['f2', { y: .0530 }], ['f3', { y: .0660 }],
  ['k1', { o: [.046, 0], e: 20 }], ['k2', { o: [.046, 0], e: 33 }], ['k3', { o: [.046, 0], e: 46 }], ['k4', { o: [.046, 0], e: 60 }], ['k5', { o: [.046, 0], e: 75 }], ['k6', { o: [.046, 0], e: 89.5 }],
];
const RI = Object.fromEntries(ROWS.map((r, i) => [r[0], i]));
const NOSE = 6, EYE = 11, TAIL = [34.5, 38.5, 43.5, 50, 58, 67, 78, 90, 104, 120, 139, 160];
const HALF = NOSE + EYE + TAIL.length;                       // 0 … HALF，外加正後方一欄
export const MORPHS = ['blink', 'squint', 'browUp', 'browIn', 'browSad', 'smile', 'frown', 'jaw', 'ooh', 'press'];
const U1 = .855;                                             // 臉部網格在貼圖上的寬度，右側留給耳朵、牙齒、睫毛

/** 建出頭部幾何（含耳、牙、睫毛與表情變形）。回傳 { geometry, field, uvAt, size } */
export function buildHead(F) {
  const earAO = [], f = headField(F), e = F.eye, ex = e.x, ez = EZ + e.z, ly = F.lip.y, tIn = Math.atan2(ex - e.w, .0815) / RAD, tOut = Math.atan2(ex + e.w * 1.03, ez + .0005) / RAD, tm = Math.atan2(F.lip.w, .0835) / RAD, mc = NOSE + 2;
  const baseT = i => i <= NOSE ? tIn * i / NOSE : i <= NOSE + EYE ? tIn + (tOut - tIn) * (i - NOSE) / EYE : i < HALF + 1 ? TAIL[i - NOSE - EYE - 1] : 180;
  const theta = (i, y) => { let t = baseT(i); if (i <= NOSE + EYE) { const k = Math.exp(-(((y + .0705 - ly) / .014) ** 2)) * 1; const q = i <= mc ? tm * i / mc : tm + (tOut - tm) * (i - mc) / (NOSE + EYE - mc); t = mixn(t, q, k); const n = Math.exp(-(((y + .046) / .008) ** 2)) * .8, nw = Math.atan2(.0175 * F.nose.w, .0945) / RAD, qn = i <= 5 ? nw * i / 5 : nw + (tOut - nw) * (i - 5) / (NOSE + EYE - 5); t = mixn(t, qn, n * (1 - k)); } return t; };
  const lidT = i => clamp((i - NOSE) / EYE, 0, 1), up = t => { const p = .44; return t <= 0 || t >= 1 ? 0 : (t < p ? Math.sin(Math.PI / 2 * t / p) ** .78 : Math.cos(Math.PI / 2 * (t - p) / (1 - p)) ** .82); }, lo = t => { const p = .6; return t <= 0 || t >= 1 ? 0 : (t < p ? Math.sin(Math.PI / 2 * t / p) ** .85 : Math.cos(Math.PI / 2 * (t - p) / (1 - p)) ** .75); };
  const lidLine = t => mixn(-.0016, e.tilt, t), yU = t => lidLine(t) + e.up * up(t), yL = t => lidLine(t) - e.low * lo(t);
  const inEye = i => i > NOSE && i < NOSE + EYE, lipY = -.0709 + ly;
  const cols = 2 * HALF + 2, rows = ROWS.length, P = new Float32Array(cols * rows * 3), done = new Float32Array(cols * rows);
  const G3 = [0, 0, 0], idx = (c, r) => r * cols + ((c % cols) + cols) % cols, at = (c, r, o) => { const i = idx(c, r) * 3; o[0] = P[i]; o[1] = P[i + 1]; o[2] = P[i + 2]; return o; };
  const colOf = c => { const h = c <= HALF + 1 ? c : cols - c; return [h, c <= HALF + 1 ? 1 : -1]; };        // 欄 0 = 正前方，HALF+1 = 正後方
  const project = (p, n = 6) => { for (let q = 0; q < n; q++) { const v = f(p[0], p[1], p[2]); if (Math.abs(v) < 1e-5) break; gradient(f, p[0], p[1], p[2], G3); p[0] -= G3[0] * v * .9; p[1] -= G3[1] * v * .9; p[2] -= G3[2] * v * .9; } return p; };
  const shoot = (i, y, oy, oz, el) => { const th = theta(i, y) * RAD, ce = Math.cos(el * RAD), o = [0, oy, oz], d = [Math.sin(th) * ce, Math.sin(el * RAD), Math.cos(th) * ce], t = march(f, o, d, .19); return [d[0] * t, oy + d[1] * t, oz + d[2] * t]; };
  // 眼睛附近每欄各列的高度
  const eyeY = (i, name) => { const t = lidT(i), U = yU(t), D = yL(t), out = i <= NOSE ? (i / NOSE) ** 2 : i >= NOSE + EYE ? Math.exp(-(i - NOSE - EYE) * .55) : 1, fold = e.fold * (.55 + .45 * up(clamp(t, .08, .92))); switch (name) { case 'g1': return D - .0032; case 'ge': case 'gi': return D - (inEye(i) ? 0 : .0004); case 'vi': case 've': return U + (inEye(i) ? 0 : .0004); case 'v1': return U + mixn(.0016, fold * .5, out); case 'v2': return U + mixn(.0036, fold, out); case 'v3': return U + mixn(.0062, fold + .0028, out); } return 0; };
  for (let c = 0; c < cols; c++) {
    const [i, sg] = colOf(c);
    for (let r = 0; r < rows; r++) {
      const [name, q] = ROWS[r]; let p;
      if (['le', 'li', 'lb', 'mb', 'mi', 'me'].includes(name)) { // 唇線：嘴角以內分成上下兩片並往口腔內收
        const s = clamp(i / mc, 0, 1), curve = -.0012 * (1 - s) + .0009 * Math.exp(-(((s - .28) / .2) ** 2)) + .0004 * s, y = lipY + curve ;
        p = shoot(i, y, y, 0, 0); if (i < mc && name[1] !== 'e') { const k = Math.sqrt(1 - s * s); p[2] -= name[1] === 'i' ? .0045 * k + .001 : .022 * k + .002; p[1] += (name[0] === 'l' ? -1 : 1) * (name[1] === 'i' ? .0012 : .0040) * k; p[0] *= name[1] === 'i' ? .97 : .9; }
      } else if (['g1', 'ge', 'gi', 'vi', 've', 'v1', 'v2', 'v3'].includes(name)) {
        const y = eyeY(i, name); p = shoot(i, y, y, 0, 0);
        if (inEye(i) && (name === 'gi' || name === 'vi')) { const d = [p[0] - ex, p[1], p[2] - ez], l = Math.hypot(...d), k = (RE + .00015) / l; p = [ex + d[0] * k, p[1] * k, ez + d[2] * k]; }
      } else if (q.e !== undefined && q.s === undefined) p = shoot(i, .09, q.o[0], q.o[1], q.e);
      else if (q.e !== undefined) p = [0, 0, 0];
      else {
        let y = q.y; const tail = i > mc ? Math.exp(-(i - mc) * .35) : 1, front = Math.exp(-((baseT(i) / 26) ** 2)); if (y < -.054 && y > -.095) y += ly * front; if (name[0] === 's' || name[0] === 't' || name === 'p1') y -= F.nose.l * front * (name === 'p1' ? .5 : name === 't4' ? .4 : 1);
        if (name[0] === 'c' || name === 'l0' || name === 'l1' || name === 'l2') { const s = clamp(i / mc, 0, 1), k = (name === 'l0' ? 1 : name === 'l1' ? .8 : name === 'l2' ? .5 : 0) * tail; y += k * (.0070 * s ** 2.4); }
        if (name === 'm0' || name === 'm1' || name === 'm2') { const s = clamp(i / mc, 0, 1), k = (name === 'm0' ? 1 : name === 'm1' ? .75 : .4) * tail; y += -k * .0072 * s ** 2.6 + (name === 'm0' ? .0009 * Math.exp(-(((s - .3) / .18) ** 2)) - .0006 * Math.exp(-((s / .14) ** 2)) : 0); }
        if (name === 'b0' && i >= NOSE) y += e.tilt * lidT(i);
        p = shoot(i, y, y, -.024 * sstep(-.085, -.135, y), 0);
        if (name === 's1' || name === 's2') { const nx = clamp(Math.abs(p[0]) / (.0165 * F.nose.w), 0, 1), k = 1 - sstep(.75, 1.15, Math.abs(p[0]) / (.0165 * F.nose.w)); if (k > 0) { const z = name === 's1' ? .0985 - nx * nx * .004 : .1062 + F.nose.h - nx * nx * .0085, g = [.0165 * F.nose.w * i / 5, (name === 's1' ? -.0500 : -.0478) - F.nose.l + nx * nx * .001, z]; project(g); p = [mixn(p[0], g[0], k), mixn(p[1], g[1], k), mixn(p[2], g[2], k)]; project(p, 3); } }
      }
      const j = idx(c, r) * 3; P[j] = p[0] * sg; P[j + 1] = p[1]; P[j + 2] = p[2]; if (i === 0 || i === HALF + 1) P[j] = 0;
    }
  }
  // 下頷底面：從頸部上緣到下巴下緣，以曲線內插後貼回表面
  for (let c = 0; c < cols; c++) { const [i] = colOf(c), A = at(c, RI.n4, [0, 0, 0]), B = at(c, RI.c1, [0, 0, 0]), k = sstep(-.2, .9, Math.cos(baseT(i) * RAD)), C = [B[0] * .97, mixn(A[1] * .45 + B[1] * .55, -.1165 + F.chinY, k), B[2] * .97 + .002 * k]; for (let r = RI.u0; r <= RI.u4; r++) { const t = (r - RI.n4) / (RI.c1 - RI.n4), u = 1 - t, p = [0, 1, 2].map(m => A[m] * u * u + 2 * C[m] * u * t + B[m] * t * t); project(p, 9); const j = idx(c, r) * 3; P[j] = i === 0 || i === HALF + 1 ? 0 : p[0]; P[j + 1] = p[1]; P[j + 2] = p[2]; } }
  // 法線、環境遮蔽
  const NB = [], N = new Float32Array(P.length), AO = new Float32Array(cols * rows), mesh = meshNormals(P, cols, rows, (c, r) => skip(c, r));
  function skip(c, r) { if (r === RI.gi) { const [i, sg] = colOf(c), a = sg > 0 ? i : i - 1; return a >= NOSE && a < NOSE + EYE; } return false; }
  for (let q = 0; q < cols * rows; q++) {
    const x = P[q * 3], y = P[q * 3 + 1], z = P[q * 3 + 2], r = Math.floor(q / cols), name = ROWS[r][0]; gradient(f, x, y, z, G3);
    const inner = (name[1] === 'b' || name[0] === 'l' || name[0] === 'm' ? colOf(q % cols)[0] < mc : inEye(colOf(q % cols)[0])) && ['li', 'lb', 'mb', 'mi', 'gi', 'vi'].includes(name) && Math.hypot(G3[0] - mesh[q * 3], G3[1] - mesh[q * 3 + 1], G3[2] - mesh[q * 3 + 2]) > .02 && (name[1] === 'b' || name[1] === 'i'); if (inner) { G3[0] = mesh[q * 3]; G3[1] = mesh[q * 3 + 1]; G3[2] = mesh[q * 3 + 2]; }
    N[q * 3] = G3[0]; N[q * 3 + 1] = G3[1]; N[q * 3 + 2] = G3[2];
    let o = 0; for (const [h, w] of [[.0025, .5], [.006, .8], [.013, .9], [.028, .7], [.05, .5]]) o += w * clamp((h - f(x + G3[0] * h, y + G3[1] * h, z + G3[2] * h)) / h, 0, 1); AO[q] = clamp(1 - o * .27, .3, 1);
  }
  // 下頷以下的遮蔽橫向抹勻，避免貼圖上出現一條條直紋
  for (let k = 0; k < 5; k++) for (let r = 0; r < rows; r++) if ('nu'.includes(ROWS[r][0][0])) { const L = AO.slice(r * cols, r * cols + cols); for (let c = 0; c < cols; c++) { const [i, sg] = colOf(c); NB[c] ||= [i > 0 ? i - 1 : 1, i < HALF + 1 ? i + 1 : HALF].map(j => { for (let q = 0; q < cols; q++) { const [a, b] = colOf(q); if (a === j && (b === sg || j === 0 || j === HALF + 1 || i === 0 || i === HALF + 1)) return q; } return c; }); AO[r * cols + c] = L[c] * .4 + (L[NB[c][0]] + L[NB[c][1]]) * .3; } }
  for (let r = 0; r < rows; r++) if ('nu'.includes(ROWS[r][0][0])) for (let c = 0; c < cols; c++) AO[r * cols + c] = mixn(AO[r * cols + c], 1, .35);
  // 貼圖座標：u 依欄、v 依列（正面的弧長）
  const U = new Float32Array(cols + 1), Vv = new Float32Array(rows), uh = []; { let s = 0; for (let i = 0; i <= HALF + 1; i++) { if (i) { const d = baseT(i) - baseT(i - 1); s += baseT(i) <= 60 ? d : d * .42; } uh.push(s); } for (let i = 0; i <= HALF + 1; i++) uh[i] /= s * 2; }
  for (let c = 0; c <= cols; c++) U[c] = U1 * (c <= HALF + 1 ? uh[c] : 1 - uh[cols - c]);
  { let s = 0; const w = (a, b) => { const n = ROWS[b][0]; const p = [0, 0, 0], q = [0, 0, 0]; at(NOSE + 5, a, p); at(NOSE + 5, b, q); let d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if ('lb mb'.includes(n)) d = .0012; if (n[0] === 'n' || n[0] === 'k') d *= .5; if (n[0] === 'u') d *= .6; return Math.max(d, .0011); }; for (let r = 1; r < rows; r++) { s += w(r - 1, r); Vv[r] = s; } for (let r = 0; r < rows; r++) Vv[r] /= s; }
  // 頂點（u 接縫在正前方會被看見，因此把接縫放到腦後：從後方那欄開始排）
  const order = []; for (let k = 0; k <= cols; k++) order.push((HALF + 1 + k) % cols); const uOf = k => { const c = order[k]; return k === 0 ? U1 : 0; };
  const pos = [], nor = [], uv = [], col = [], src = [], ix = [];
  // 重新排列 u：後 → 右側（−x）→ 前 → 左側（+x）→ 後
  const uS = k => { const c = (HALF + 1 + k), d = k <= HALF + 1 ? uh[HALF + 1 - k] : uh[k - HALF - 1]; return U1 * (k <= HALF + 1 ? .5 - d : .5 + d); };
  for (let r = 0; r < rows; r++) for (let k = 0; k <= cols; k++) { const q = idx(order[k], r); pos.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); nor.push(N[q * 3], N[q * 3 + 1], N[q * 3 + 2]); uv.push(uS(k), Vv[r]); src.push(q); }
  const nk = cols + 1; for (let r = 0; r < rows - 1; r++) for (let k = 0; k < cols; k++) { if (skip(order[k], r)) continue; const a = r * nk + k, b = a + 1, d = a + nk, g = d + 1; ix.push(a, b, g, a, g, d); }
  const gridCount = pos.length / 3;
  // 耳
  const earStart = pos.length / 3; for (const s of [-1, 1]) ear(s);
  function ear(s) {
    const A = 28, R = [0, .2, .36, .5, .62, .74, .84, .92, .98, 1, .985, .9, .7], base = pos.length / 3, side = shootSide(), sc = F.earS || 1, ang = 24 * RAD;
    const X = [side[0] + .0075, -.0125, -.0050], ax = [Math.sin(ang), 0, -Math.cos(ang)], bx = [-.10, .985, -.15], nx = [ax[1] * bx[2] - ax[2] * bx[1], ax[2] * bx[0] - ax[0] * bx[2], ax[0] * bx[1] - ax[1] * bx[0]], e1 = [], Oc = [.0015, -.0010];
    for (let j = 0; j < R.length; j++) for (let i = 0; i <= A; i++) {
      const t = i / A, q = EAR.getPoint(t % 1), rr = R[j], back = j > 9, a = mixn(Oc[0], q.x, rr), b = mixn(Oc[1], q.y, rr); let h = 0;
      const hel = sstep(.0, .05, t) * (1 - sstep(.52, .70, t)), low = sstep(-.014, -.024, b), rim = Math.exp(-(((rr - .92) / .075) ** 2)), groove = Math.exp(-(((rr - .76) / .07) ** 2)), con = 1 - sstep(.62, 1.05, Math.hypot((a + .0018) / .0092, (b + .0048) / .0122)), anti = Math.exp(-(((Math.hypot((a + .0018) / .0092, (b + .0048) / .0122) - 1.22) / .20) ** 2)) * sstep(-.004, .003, a) * (1 - low);
      h += hel * (rim * .0036 - groove * .0016) + anti * .0030 - con * .0056 + low * .0010 * (1 - rr); h += .0058 * Math.exp(-(((a + .0098) / .0030) ** 2) - ((b + .0030) / .0050) ** 2) + .0026 * Math.exp(-(((a + .0030) / .0034) ** 2) - ((b + .0165) / .0028) ** 2);
      if (back) h = -.0030 - (1 - rr) * .012; const lift = Math.max(0, a + .011) * .12, p = [0, 1, 2].map(m => X[m] + ax[m] * a * sc + bx[m] * b * sc + nx[m] * (h + lift + .0015)); pos.push(p[0] * s, p[1], p[2]); nor.push(0, 0, 0); uv.push(U1 + .012 + (1 - U1 - .02) * (.5 + a / .042), .012 + .27 * (.5 + b / .066)); src.push(-1); e1.push(clamp(1 - con * .75 - hel * groove * .55 - (back ? .5 : 0), .1, 1));
    }
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < A; i++) { const a = base + j * (A + 1) + i, b = a + 1, d = a + A + 1, g = d + 1; if (s < 0) ix.push(a, d, g, a, g, b); else ix.push(a, g, d, a, b, g); }
    // 法線
    const n = pos.length / 3 - base, acc = new Float32Array(n * 3); for (let q = ix.length - (R.length - 1) * A * 6; q < ix.length; q += 3) triNormal(pos, ix[q], ix[q + 1], ix[q + 2], acc, base); for (let j = 0; j < R.length; j++) { const a = j * (A + 1), b = a + A; for (let m = 0; m < 3; m++) acc[a * 3 + m] = acc[b * 3 + m] = acc[a * 3 + m] + acc[b * 3 + m]; } { let x = 0, y = 0, z = 0; for (let i = 0; i <= A; i++) { x += acc[i * 3]; y += acc[i * 3 + 1]; z += acc[i * 3 + 2]; } for (let i = 0; i <= A; i++) { acc[i * 3] = x; acc[i * 3 + 1] = y; acc[i * 3 + 2] = z; } }
    for (let q = 0; q < n; q++) { const l = Math.hypot(acc[q * 3], acc[q * 3 + 1], acc[q * 3 + 2]) || 1; for (let m = 0; m < 3; m++) nor[(base + q) * 3 + m] = acc[q * 3 + m] / l; }
    earAO.push(...e1);
  }
  function shootSide() { const t = march(f, [0, -.012, -.004], [1, 0, 0], .15); return [t, 0, 0]; }
  // 睫毛（上眼瞼邊緣往外的一圈細片）
  const lashAt = []; const LS = F.lash ?? .5;
  for (const s of [-1, 1]) { const base = pos.length / 3; for (let i = NOSE; i <= NOSE + EYE; i++) { const c = s > 0 ? i : (cols - i) % cols, q = idx(c, RI.ve) * 3, t = lidT(i), L = (.0009 + LS * .0034 * Math.sin(Math.PI * clamp(t * .92 + .06, 0, 1)) ** .7), o = (t - .45) * .9; for (const k of [0, 1]) { pos.push(P[q] + s * o * L * k * .75, P[q + 1] + L * k * (.10 + LS * .34) - .0002, P[q + 2] + k * L * .86 + .0002); nor.push(s * .2, .4, .9); uv.push(U1 + .015 + .12 * t, .60 + .06 * k); src.push(-2 - (idx(c, RI.ve))); } } for (let i = 0; i < EYE; i++) { const a = base + i * 2; if (s > 0) ix.push(a, a + 2, a + 3, a, a + 3, a + 1); else ix.push(a, a + 3, a + 2, a, a + 1, a + 3); } lashAt.push(base); }
  // 牙齒：上排固定、下排隨下顎
  const teeth = []; for (const [y0, y1, z0, jaw] of [[-.0640 + ly, -.0722 + ly, .0800, 0], [-.0728 + ly, -.0805 + ly, .0785, 1]]) { const base = pos.length / 3, n = 12; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2, x = a * .0190, z = z0 - a * a * .0120; for (const k of [0, 1]) { pos.push(x, k ? y1 : y0, z); nor.push(a * .5, 0, .86); uv.push(U1 + .015 + .12 * (i / n), .70 + jaw * .06 + .05 * k); src.push(jaw ? -100001 : -100000); } } for (let i = 0; i < n; i++) { const a = base + i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } teeth.push(base); }

  /* —— 表情 —— */
  const count = pos.length / 3, g = new THREE.BufferGeometry(), basePos = new Float32Array(pos), baseNor = new Float32Array(nor); g.setIndex(ix);
  const lidMove = (q, k) => { }, zs = (x, y) => { const d = (RE + LID + .0002) ** 2 - (Math.abs(x) - ex) ** 2 - y * y; return d > 0 ? Math.sqrt(d) : 0; };
  const fields = {
    blink: (x, y, z, r, i, o) => { if (i < NOSE - 2 || i > NOSE + EYE + 2) return; const t = lidT(i), U = yU(t), D = yL(t), nm = ROWS[r][0], w = { vi: 1, ve: 1, v1: .86, v2: .5, v3: .12 }[nm]; if (!w) return; const y1 = nm === 'v1' || nm === 'v2' || nm === 'v3' ? y + (D - U + .0004) * w : D + .0005 + (nm === 'vi' ? .0002 : 0); if (!inEye(i)) return; o[1] = y1 - y; const dz = zs(x, y1) - zs(x, y); o[2] = nm === 'v3' ? dz * .1 : nm === 'v2' ? dz * .55 : dz; },
    squint: (x, y, z, r, i, o) => { const nm = ROWS[r][0], t = lidT(i), k = { gi: 1, ge: 1, g1: .8, g2: .55, g3: .35 }[nm] || 0; if (k && inEye(i)) { const d = .0021 * lo(t) * k; o[1] = d; o[2] = (zs(x, y + d) - zs(x, y)) * k; } const a = Math.abs(x), c = gauss(a, y, .036, -.020, .018, .012) * front(z); o[1] += c * .0016; o[2] += c * .0012; const u = { vi: 1, ve: 1, v1: .9, v2: .7, v3: .5 }[nm]; if (u && inEye(i)) { const d = -.0013 * up(t) * u; o[1] += d; o[2] += zs(x, y + d) - zs(x, y); } },
    browUp: (x, y, z, r, i, o) => { if (r < RI.v2) return; const a = Math.abs(x), k = gauss(a, y, .028, .021, .030, .0165) * front(z); o[1] = k * .0062; o[2] = -k * .0004; const u = { v3: .45, v2: .18 }[ROWS[r][0]]; if (u) o[1] *= u; },
    browIn: (x, y, z, r, i, o) => { if (r < RI.v2) return; const a = Math.abs(x), k = gauss(a, y, .0135, .0165, .0155, .0130) * front(z), q = gauss(a, y, .036, .019, .018, .012) * front(z); o[0] = -Math.sign(x) * k * .0030 * sstep(0, .006, a); o[1] = -k * .0052 - q * .0016; o[2] = k * .0014; const u = { v3: .7, v2: .35 }[ROWS[r][0]]; if (u) o[1] *= u; },
    browSad: (x, y, z, r, i, o) => { if (r < RI.v2) return; const a = Math.abs(x), k = gauss(a, y, .0125, .019, .0145, .0140) * front(z), q = gauss(a, y, .043, .017, .015, .012) * front(z); o[0] = -Math.sign(x) * k * .0012 * sstep(0, .006, a); o[1] = k * .0056 - q * .0026; const u = { v3: .5, v2: .2 }[ROWS[r][0]]; if (u) o[1] *= u; },
    smile: (x, y, z, r, i, o) => { const a = Math.abs(x), s = Math.sign(x), k = gauss(a, y, F.lip.w + .001, -.0708 + ly, .0125, .0110) * front(z), c = gauss(a, y, .038, -.033, .019, .016) * front(z), l = gauss(a, y, 0, -.071 + ly, .016, .009) * front(z); o[0] = s * (k * .0058 + c * .0010) * sstep(0, .01, a); o[1] = k * .0052 + c * .0036 - l * .0002; o[2] = -k * .0030 + c * .0022 - l * .0010; },
    frown: (x, y, z, r, i, o) => { const a = Math.abs(x), k = gauss(a, y, F.lip.w, -.0715 + ly, .0110, .0100) * front(z), l = gauss(a, y, 0, -.078 + ly, .018, .0085) * front(z), n = gauss(a, y, .030, -.055, .012, .014) * front(z); o[1] = -k * .0046 + l * .0012 - n * .0010; o[0] = Math.sign(x) * k * .0008; o[2] = l * .0010; },
    jaw: (x, y, z, r, i, o) => { const k = jawW(x, y, z, r, i); if (k <= 0) return; const an = .235 * k, hy = -.013, hz = .004, dy = y - hy, dz = z - hz, cs = Math.cos(an), sn = Math.sin(an); o[1] = (dy * cs - dz * sn) - dy; o[2] = (dy * sn + dz * cs) - dz; o[0] = -x * .10 * k * sstep(-.085, -.07, y); },
    ooh: (x, y, z, r, i, o) => { const a = Math.abs(x), k = gauss(a, y, 0, -.071 + ly, .030, .0145) * front(z); o[0] = -x * .38 * k; o[2] = k * .0062 - (a < .012 ? 0 : 0); o[1] = (y - (-.071 + ly)) * .16 * k; },
    press: (x, y, z, r, i, o) => { const a = Math.abs(x), nm = ROWS[r][0], u = gauss(a, y, 0, -.0660 + ly, .024, .0050) * front(z), l = gauss(a, y, 0, -.0762 + ly, .022, .0055) * front(z); o[1] = -u * .0016 + l * .0018; o[2] = -(u + l) * .0022; o[0] = Math.sign(x) * gauss(a, y, F.lip.w, -.0705 + ly, .008, .007) * .0012; },
  };
  const front = z => sstep(.012, .05, z);
  function jawW(x, y, z, r, i) { const nm = ROWS[r][0], rowLow = r <= RI.lb && r >= RI.u0 ? 1 : 0, c = i <= mc ? sstep(mc * .55, mc, i) : 1, t = baseT(i), side = 1 - sstep(24, 74, t), ys = sstep(-.052, -.092, y); let k = r <= RI.lb && r >= RI.u0 ? mixn(1, mixn(.5, ys, sstep(mc, mc + 3, i)), c) : r > RI.lb && r <= RI.p1 ? c * mixn(.5 * sstep(-.056, -.070, y), ys, sstep(mc, mc + 3, i)) : r > RI.p1 ? ys : 0; if (r < RI.u0) k = [0, .02, .08, .2, .38][r]; if (nm === 'u0') k *= .6; if (nm === 'u1') k *= .8; return k * side; }
  const morphP = [], morphN = [], o = [0, 0, 0], md = MORPHS.map(() => new Float32Array(cols * rows * 3));
  MORPHS.forEach((m, mi) => {
    const D = md[mi], Pm = new Float32Array(P); for (let c = 0; c < cols; c++) { const [i] = colOf(c); for (let r = 0; r < rows; r++) { const q = idx(c, r) * 3; o[0] = o[1] = o[2] = 0; fields[m](P[q], P[q + 1], P[q + 2], r, i, o); D[q] = o[0]; D[q + 1] = o[1]; D[q + 2] = o[2]; Pm[q] += o[0]; Pm[q + 1] += o[1]; Pm[q + 2] += o[2]; } }
    const nm = meshNormals(Pm, cols, rows, skip), dp = new Float32Array(count * 3), dn = new Float32Array(count * 3);
    for (let v = 0; v < count; v++) { const s = src[v]; if (s >= 0) for (let k = 0; k < 3; k++) { dp[v * 3 + k] = D[s * 3 + k]; dn[v * 3 + k] = nm[s * 3 + k] - mesh[s * 3 + k]; } else if (s <= -100000) { if (m === 'jaw' && s === -100001) { const y = basePos[v * 3 + 1], z = basePos[v * 3 + 2], an = .235, dy = y + .013, dz = z - .004; dp[v * 3 + 1] = dy * Math.cos(an) - dz * Math.sin(an) - dy; dp[v * 3 + 2] = dy * Math.sin(an) + dz * Math.cos(an) - dz; } } else if (s <= -2) { const q = (-2 - s) * 3; for (let k = 0; k < 3; k++) dp[v * 3 + k] = D[q + k]; if (m === 'blink') { const tip = (v - lashAt[v >= lashAt[1] ? 1 : 0]) % 2; if (tip) dp[v * 3 + 1] -= .0022 * LS + .0006; } } }
    morphP.push(new THREE.BufferAttribute(dp, 3)); morphN.push(new THREE.BufferAttribute(dn, 3));
  });
  g.setAttribute('position', new THREE.BufferAttribute(basePos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(baseNor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.morphAttributes.position = morphP; g.morphAttributes.normal = morphN; g.morphTargetsRelative = true;
  return { geometry: g, field: f, P, N, AO, cols, rows, U: Array.from({ length: cols + 1 }, (_, k) => uS(k)), V: Vv, order, idx, F, earAO, eye: [ex, 0, ez], lipY, RI, skip };
}
function triNormal(p, a, b, c, acc, base = 0) { const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2], ux = p[b * 3] - ax, uy = p[b * 3 + 1] - ay, uz = p[b * 3 + 2] - az, vx = p[c * 3] - ax, vy = p[c * 3 + 1] - ay, vz = p[c * 3 + 2] - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { const j = (i - base) * 3; acc[j] += x; acc[j + 1] += y; acc[j + 2] += z; } }
/* 環狀網格的平滑法線 */
function meshNormals(P, cols, rows, skip) { const n = new Float32Array(P.length); for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) { if (skip(c, r)) continue; const a = r * cols + c, b = r * cols + (c + 1) % cols, d = a + cols, g = b + cols; triNormal(P, a, b, g, n); triNormal(P, a, g, d, n); } for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n; }

/* ───────── 皮膚貼圖 ───────── */
export const hx = s => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
const lat = (() => { const r = rng(777), a = new Float32Array(65536); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
export const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (yi & 255) << 8, b = ((yi + 1) & 255) << 8, c = xi & 255, d = (xi + 1) & 255; return (lat[a + c] * (1 - u) + lat[a + d] * u) * (1 - v) + (lat[b + c] * (1 - u) + lat[b + d] * u) * v; };
export const fnoise = (x, y) => vnoise(x, y) * .57 + vnoise(x * 2.1 + 9, y * 2.1 + 4) * .28 + vnoise(x * 4.3 + 3, y * 4.3 + 7) * .15;
/** 由高度場算法線貼圖 */
export function normalCanvas(H, w, h, k, wrap = false) { const im = new ImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const l = x ? H[i - 1] : H[wrap ? i + w - 1 : i], r = x < w - 1 ? H[i + 1] : H[wrap ? i - w + 1 : i], u = y ? H[i - w] : H[i], b = y < h - 1 ? H[i + w] : H[i], dx = (r - l) * k, dy = (b - u) * k, m = 1 / Math.hypot(dx, dy, 1); d[i * 4] = (-dx * m * .5 + .5) * 255; d[i * 4 + 1] = (dy * m * .5 + .5) * 255; d[i * 4 + 2] = (m * .5 + .5) * 255; d[i * 4 + 3] = 255; } const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); return c; }
const segD = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, h = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return [Math.hypot(x - ax - dx * h, y - ay - dy * h), h]; };

/** 依外觀設定 S 畫出頭部貼圖。回傳 {map, normal, rough}（canvas） */
export function paintHead(H, S, size = 1) {
  const W = Math.round(1024 * size), HH = Math.round(1024 * size), { P, AO, cols, rows, U, V, order, F, RI } = H, base = hx(S.skin), red = [.80, .30, .22], ex = F.eye.x, ly = F.lip.y, lips = hx(S.lips), hair = hx(S.hair), mc = NOSE + 2, age = S.age || 0, line = hx(S.liner || '#2a1a14'), shadow = S.shadow ? hx(S.shadow) : null, beard = S.beard || 0, seed = S.seed || 1;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = HH; const x2 = cv.getContext('2d'), im = x2.createImageData(W, HH), D = im.data, HT = new Float32Array(W * HH), RW = 256, RG = new Uint8ClampedArray(RW * RW * 4).fill(255);
    const mixC = (c, t, k) => { c[0] += (t[0] - c[0]) * k; c[1] += (t[1] - c[1]) * k; c[2] += (t[2] - c[2]) * k; }, c = [0, 0, 0];
  let r = 0; for (let py = 0; py < HH; py++) {
    const v = 1 - (py + .5) / HH; r = 0; while (r < rows - 2 && V[r + 1] < v) r++; const fv = clamp((v - V[r]) / (V[r + 1] - V[r]), 0, 1), fr = r + fv; let k = 0;
    for (let px = 0; px < W * U1; px++) {
      const u = (px + .5) / W; while (k < cols - 1 && U[k + 1] < u) k++; const fu = clamp((u - U[k]) / (U[k + 1] - U[k]), 0, 1), q00 = r * cols + order[k], q10 = r * cols + order[k + 1], q01 = q00 + cols, q11 = q10 + cols, w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv;
      const x = P[q00 * 3] * w00 + P[q10 * 3] * w10 + P[q01 * 3] * w01 + P[q11 * 3] * w11, y = P[q00 * 3 + 1] * w00 + P[q10 * 3 + 1] * w10 + P[q01 * 3 + 1] * w01 + P[q11 * 3 + 1] * w11, z = P[q00 * 3 + 2] * w00 + P[q10 * 3 + 2] * w10 + P[q01 * 3 + 2] * w01 + P[q11 * 3 + 2] * w11; let ao = AO[q00] * w00 + AO[q10] * w10 + AO[q01] * w01 + AO[q11] * w11;
      const a = Math.abs(x), fi = Math.abs(k + fu - HALF - 1), sa = Math.atan2(x, z) * .084, n1 = fnoise(sa * 60 + seed * 7 + 30, y * 60 + 50), n2 = vnoise(sa * 900 + 400, y * 900 + 400), n3 = fnoise(sa * 210 + 90, y * 210 + 90), fz = sstep(.0, .045, z);
      c[0] = base[0]; c[1] = base[1]; c[2] = base[2]; const nf = sstep(-.06, .03, z); let h = (n3 * .10 + n2 * .22) * nf, ro = .60;
      const lum = .95 + (n1 - .5) * .13 + (n2 - .5) * .035; c[0] *= lum + (n3 - .5) * .035; c[1] *= lum; c[2] *= lum - (n3 - .5) * .03;
      mixC(c, red, fz * ((S.blush ?? .13) * gauss(a, y, .041, -.029, .021, .017) + (S.noseRed ?? .10) * gauss(a, y, 0, -.038, .017, .013) + .05 * gauss(a, y, 0, -.1, .02, .014)) * (.7 + n1 * .6)); c[0] *= 1 + .015 * fz * sstep(.02, .05, y); c[2] *= 1 - .035 * fz * sstep(.02, .05, y);
      // 眼周
      const soc = gauss(a, y, ex, .004, .0205, .0105) * fz; mixC(c, [.36, .20, .16], soc * (.10 + age * .07)); mixC(c, [.40, .25, .24], gauss(a, y, ex - .003, -.0125, .013, .0052) * fz * (.12 + age * .16)); if (shadow && fr > RI.ve && fr < RI.b0 + .4) mixC(c, shadow, sstep(NOSE - .5, NOSE + 2.5, fi) * sstep(NOSE + EYE + 1.4, NOSE + EYE - .6, fi) * sstep(RI.b0 + .4, RI.v2 - .6, fr) * (S.shadowK ?? .4));
      const ti = clamp((fi - NOSE) / EYE, 0, 1), eyeIn = fi > NOSE - .15 && fi < NOSE + EYE + .6; if (eyeIn) { if (fr >= RI.vi && fr <= RI.v1) { const kk = fr <= RI.ve ? .92 : Math.exp(-(((fr - RI.ve) / (.16 + (S.linerW ?? .1) * (.35 + ti * 1.1))) ** 2)); mixC(c, line, kk * sstep(NOSE - .1, NOSE + 1.4, fi) * (S.linerK ?? .8)); if (fr <= RI.ve) mixC(c, [.45, .24, .2], .3); } if (fr <= RI.gi && fr >= RI.ge) mixC(c, [.66, .40, .36], .7); if (fr < RI.ge && fr > RI.g1) mixC(c, line, Math.exp(-(((RI.ge - fr) / .22) ** 2)) * .28 * (.4 + ti) * (S.linerK ?? .8)); const crease = Math.exp(-(((fr - RI.v2) / .28) ** 2)) * sstep(NOSE + .2, NOSE + 2.5, fi) * sstep(NOSE + EYE + .6, NOSE + EYE - 1.5, fi); mixC(c, [.34, .18, .14], crease * .42 * (S.crease ?? 1)); h -= crease * 1.2; }
      if (fi < NOSE + 1.2 && fi > NOSE - 1.3 && fr > RI.ge - .7 && fr < RI.ve + .7) mixC(c, [.72, .42, .36], .35 * Math.exp(-((fi - NOSE) ** 2) / .5));
      // 唇
      if (fr > RI.l0 - 1 && fr < RI.m0 + 1 && fi < mc + 1.6) { const s = fi / mc, lowS = fr <= RI.lb, e0 = lowS ? sstep(RI.l0 - .25, RI.l0 + .35, fr) : sstep(RI.m0 + .22, RI.m0 - .25, fr), e1 = 1 - sstep(.90, 1.06, s), k1 = e0 * e1; const grain = vnoise(x * 1500, y * 160 + 40) * .5 + vnoise(x * 3000, y * 200) * .5, l = (lowS ? 1.05 : .86) * (.86 + grain * .24); mixC(c, [lips[0] * l, lips[1] * l, lips[2] * l], k1 * (S.lipK ?? .8)); h += k1 * (grain - .5) * 1.4; ro = mixn(ro, S.lipR ?? .42, k1); const m = Math.min(Math.abs(fr - RI.le), Math.abs(fr - RI.me)), near = fr >= RI.le && fr <= RI.me ? 0 : m; if (s < 1.12) mixC(c, [.20, .07, .06], Math.exp(-((near / .34) ** 2)) * .82 * (1 - sstep(1.0, 1.14, s))); if (fr >= RI.li && fr <= RI.mi && s < 1) { const dk = Math.min(1, Math.min(fr - RI.li, RI.mi - fr) + .35); mixC(c, [.05, .015, .015], dk); ro = .8; } }
      // 鼻孔
      const nd = Math.hypot((a - .0062 * F.nose.w) / .0040, (y + .0500 + F.nose.l) / .0024, (z - .0985) / .0060); mixC(c, [.14, .05, .04], .85 * (1 - sstep(.55, 1.15, nd)));
      // 皺紋（年紀）
      if (age > 0 && fz > .1) { let wr = 0; for (const [wy, wk] of [[.0365, .8], [.0445, 1], [.0530, .7]]) wr += wk * Math.exp(-(((y - wy - Math.sin(x * 60) * .0012 - a * a * -1.6 + (vnoise(x * 120 + wy * 999, 5) - .5) * .0016) / .00075) ** 2)) * (1 - sstep(.026, .046, a)) * age * .8; for (const wx of [.0058]) wr += Math.exp(-(((a - wx - (y - .012) * .15) / .0008) ** 2)) * sstep(.001, .008, y) * sstep(.027, .018, y) * age; for (const [dy, bx, by] of [[.0015, .0610, .0085], [-.0005, .0620, .0005], [-.0025, .0600, -.0070]]) wr += Math.exp(-((segD(a, y, ex + .0185, dy, bx, by)[0] / .0006) ** 2)) * age * .7; h -= wr * 2.4; mixC(c, [.40, .22, .16], clamp(wr, 0, 1) * .26); }
      { const [dn, tn] = segD(a, y, .0205 * F.nose.w, -.0440, .0315, -.0670 + ly), nl = Math.exp(-((dn / (.0016 + age * .0004)) ** 2)) * sstep(0, .15, tn) * sstep(1.05, .7, tn) * (.16 + age * .75) * fz; h -= nl * 2.6; mixC(c, [.42, .22, .17], nl * .42); const [de] = segD(a, y, ex - .012, -.0085, ex + .010, -.0150), eb = Math.exp(-((de / .0014) ** 2)) * age * .5 * fz; h -= eb * 2; mixC(c, [.40, .24, .20], eb * .35); }
      // 鬍碴與鬍
      if (beard > 0) { const jawM = sstep(-.048, -.072, y - (a > .03 ? (a - .03) * .35 : 0) + (n1 - .5) * .012) * sstep(-.136, -.115, y) * sstep(-.022, .012, z), must = gauss(a, y, .008, -.0585 + ly * .5, .0195, .0052) * fz, inLip = gauss(a, y, 0, -.071 + ly, .021, .0066), side = gauss(z, y, .012, -.035, .010, .03) * sstep(.05, .058, a), m = clamp(Math.max(jawM * (1 - gauss(a, y, .02, -.0835, .014, .004) * .5), must, side * .8) * (1 - inLip * 1.4), 0, 1), dots = sstep(.60 - beard * .16, .78, vnoise(sa * 1700 + 600, y * 1700 + 433)); mixC(c, [.36, .31, .30], m * (.08 + beard * .22)); mixC(c, [.11, .085, .08], m * dots * beard * .55); h += m * dots * 1.2 * beard; }
      // 頭皮與髮際
      if (S.hairline) { const hm = S.hairline(x, y, z, (vnoise(sa * 1150 + 300, y * 130 + 60) - .5) * .8); if (hm > 0) { const st = .75 + .5 * vnoise(sa * 1300 + 550, y * 60 + 60); mixC(c, [hair[0] * st, hair[1] * st, hair[2] * st], clamp(hm, 0, 1)); ro = mixn(ro, .75, clamp(hm, 0, 1)); ao = mixn(ao, 1, .5 * clamp(hm, 0, 1)); } }
      if (S.spots) for (const [sx, sy, sr, sk, sc] of S.spots) { const dd = Math.hypot(x - sx, y - sy) / sr; if (dd < 1.4 && z > 0) mixC(c, sc ? hx(sc) : [.18, .09, .07], (1 - sstep(.7, 1.3, dd)) * sk); }
      if (S.freckle) { const fk = sstep(.70, .86, vnoise(x * 520 + 11, y * 520 + 19)) * gauss(a, y, .026, -.022, .024, .013) * fz; mixC(c, [.55, .32, .20], fk * S.freckle); }
      const kr = mixn(ao, 1, .26), kg = mixn(ao, 1, .15), kb = mixn(ao, 1, .13); const o = (py * W + px) * 4; D[o] = c[0] * kr * 255; D[o + 1] = c[1] * kg * 255; D[o + 2] = c[2] * kb * 255; D[o + 3] = 255; HT[py * W + px] = h;
      if (!(py & 3) && !(px & 3)) { const rx = Math.floor(px / W * RW), ry = Math.floor(py / HH * RW); ro -= .07 * gauss(a, y, 0, -.03, .016, .02) * fz + .05 * gauss(a, y, 0, .04, .035, .02) * fz; RG[(ry * RW + rx) * 4 + 1] = clamp(ro + (n3 - .5) * .12 + (S.dry || 0), .2, 1) * 255; }
    }
  }
  // 耳、睫毛、牙齒
  const B0 = Math.ceil(W * U1); for (let py = 0; py < HH; py++) { const v = 1 - (py + .5) / HH; for (let px = B0; px < W; px++) { const u = (px + .5) / W, o = (py * W + px) * 4; let r1 = base[0], g1 = base[1], b1 = base[2], al = 255; if (v < .30) { const a = ((u - U1 - .012) / (1 - U1 - .02) - .5) * .042, b = ((v - .012) / .27 - .5) * .066, n = fnoise(a * 300 + 20, b * 300 + 20), con = 1 - sstep(.62, 1.05, Math.hypot((a + .0018) / .0092, (b + .0048) / .0122)), hol = Math.exp(-(((a + .0060) / .0030) ** 2) - ((b + .0045) / .0038) ** 2), rr = Math.hypot((a - .0035) / .0150, (b - .002) / .0290), gr = Math.exp(-(((rr - .76) / .09) ** 2)) * sstep(-.5, .2, b / .03 + a / .017 * .6), k = (.93 + (n - .5) * .16) * (1 - con * .34) * (1 - gr * .28); r1 = mixn(r1, red[0], .13) * k * (1 + con * .06); g1 = mixn(g1, red[1], .13) * k; b1 = mixn(b1, red[2], .13) * k; r1 = mixn(r1, .12, hol * .85); g1 = mixn(g1, .05, hol * .85); b1 = mixn(b1, .04, hol * .85); }
    else if (v > .59 && v < .68) { r1 = .045; g1 = .03; b1 = .027; }
    else if (v > .69 && v < .83) { const s = (u - U1 - .015) / .12, up = v < .755, n = Math.abs(((s * 10 + (up ? 0 : .5)) % 1 + 1) % 1 - .5) * 2, e = sstep(1, .8, n), vig = 1 - Math.abs(s - .5) * 1.1; r1 = .80 * mixn(.55, 1, e) * vig; g1 = .74 * mixn(.45, 1, e) * vig; b1 = .62 * mixn(.4, 1, e) * vig; }
    D[o] = r1 * 255; D[o + 1] = g1 * 255; D[o + 2] = b1 * 255; D[o + 3] = al; } }
  x2.putImageData(im, 0, 0);
  // 毛髮筆觸：把臉上的 (x,y) 換算成貼圖位置
  const uvAt = (x, y) => { let best = 1e9, bk = 0, br = 0; const m = HALF + 1, L = NOSE + EYE + 6; for (let r = RI.c1; r < rows - 3; r++) for (let k = m - L; k <= m + L; k++) { const q = (r * cols + order[k]) * 3; if (P[q + 2] < .01) continue; const d = (P[q] - x) ** 2 + (P[q + 1] - y) ** 2; if (d < best) { best = d; bk = k; br = r; } } let uu = bk, vv = br; for (let it = 0; it < 3; it++) { const k0 = clamp(Math.floor(uu), m - L, m + L - 1), r0 = clamp(Math.floor(vv), 0, rows - 2), a = (r0 * cols + order[k0]) * 3, b = (r0 * cols + order[k0 + 1]) * 3, d = a + cols * 3, g = b + cols * 3, fu = uu - k0, fv = vv - r0, X = (P[a] * (1 - fu) + P[b] * fu) * (1 - fv) + (P[d] * (1 - fu) + P[g] * fu) * fv, Y = (P[a + 1] * (1 - fu) + P[b + 1] * fu) * (1 - fv) + (P[d + 1] * (1 - fu) + P[g + 1] * fu) * fv, xu = P[b] - P[a], xv = P[d] - P[a], yu = P[b + 1] - P[a + 1], yv = P[d + 1] - P[a + 1], det = xu * yv - xv * yu; if (Math.abs(det) < 1e-12) break; const dx = x - X, dy = y - Y; uu += clamp((dx * yv - dy * xv) / det, -1, 1); vv += clamp((dy * xu - dx * yu) / det, -1, 1); } const k0 = clamp(Math.floor(uu), 0, cols - 1), r0 = clamp(Math.floor(vv), 0, rows - 2); return [(U[k0] + (U[k0 + 1] - U[k0]) * (uu - k0)) * W, (1 - (V[r0] + (V[r0 + 1] - V[r0]) * (vv - r0))) * HH]; };
  const rn = rng(seed * 31 + 7), stroke = (pts, w, col, al) => { x2.globalAlpha = al; x2.strokeStyle = col; x2.lineWidth = w * size; x2.lineCap = 'round'; x2.beginPath(); pts.forEach((p, i) => { const q = uvAt(p[0], p[1]); i ? x2.lineTo(q[0], q[1]) : x2.moveTo(q[0], q[1]); }); x2.stroke(); x2.globalAlpha = 1; };
  const Bw = S.brow || {}, bi = Bw.in ?? .0125, bo = Bw.out ?? .0485, by = Bw.y ?? .0195, bt = Bw.t ?? .0042, arch = Bw.arch ?? .0040, bd = Bw.drop ?? -.0010, nb = Math.round(150 * (Bw.d ?? 1));
  for (const s of [-1, 1]) { const mid = t => [mixn(bi, bo, t), by + arch * Math.sin(Math.PI * clamp((t - .05) * .78, 0, 1)) + bd * sstep(.55, 1, t) * 3.2], th = t => bt * (t < .25 ? mixn(.75, 1, t / .25) : mixn(1, .22, (t - .25) / .75)); stroke(Array.from({ length: 9 }, (_, i) => { const p = mid(i / 8 * .92 + .04); return [p[0] * s, p[1]]; }), bt * 2300, S.browC || S.hair, .16 + .12 * (Bw.d ?? 1)); stroke(Array.from({ length: 9 }, (_, i) => { const p = mid(i / 8 * .84 + .06); return [p[0] * s, p[1]]; }), bt * 1100, S.browC || S.hair, .22);
    for (let i = 0; i < nb; i++) { const t = Math.pow(rn(), .9), p = mid(t), o = (rn() - .5) * th(t) * 1.9, an = mixn(1.25, .12, sstep(0, .45, t)) * (o < 0 ? 1 : .75) - (o > 0 ? .25 * t : 0) + (rn() - .5) * .25, L = (.0032 + rn() * .0026) * (1 - t * .2), x = p[0], y = p[1] + o; stroke([[x * s, y], [(x + Math.cos(an) * L * .5) * s, y + Math.sin(an) * L * .5], [(x + Math.cos(an * .7) * L) * s, y + Math.sin(an * .7) * L * .85]], .9 + rn() * .7, S.browC || S.hair, .34 + rn() * .4); } }
  if (S.moustache) for (let i = 0; i < 520; i++) { const M = S.moustache, s = rn() < .5 ? -1 : 1, t = rn(), x = .0012 + t * M.w, y = -.0545 - t * .0052 + ly * .6 - rn() * M.h * (1 - t * .55), an = -Math.PI / 2 + mixn(.35, 1.15, t) + (rn() - .5) * .4, L = .0028 + rn() * .0022; stroke([[x * s, y], [(x + Math.cos(an) * L) * s, y + Math.sin(an) * L]], 1 + rn() * .8, rn() < (M.grey || 0) ? '#8d867e' : S.hair, .5 + rn() * .4); }
  if (S.strokes) S.strokes(stroke, rn);
  const rc = document.createElement('canvas'); rc.width = rc.height = RW; rc.getContext('2d').putImageData(new ImageData(RG, RW, RW), 0, 0);
  return { map: cv, normal: normalCanvas(HT, W, HH, .55 * (S.bump ?? 1)), rough: rc, uvAt };
}

/* ───────── 皮膚與眼球材質 ───────── */
const WRAP = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', 'vec3 wr = vec3(.30,.17,.13); vec3 wd = clamp((vec3(dot(geometryNormal,directLight.direction))+wr)/(1.0+wr),0.,1.); wd *= wd*.35+.65; reflectedLight.directDiffuse += wd * directLight.color * diffuseBRDF * ( 1.0 - F );');
/** 皮膚材質：受光邊緣帶一點血色的柔和過渡 */
export function skinMaterial(o) { const m = new THREE.MeshStandardMaterial(o); m.color.setRGB(.97, 1.03, 1.13); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', WRAP); }; m.customProgramCacheKey = () => 'skin1'; m.name = 'skin'; return m; }
export const canvasTex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const eyeTex = new Map();
/** 眼球貼圖：虹膜在 +z 極點 */
export function eyeTexture(iris = '#3a2114', bright = 1) {
  const key = iris + bright; if (eyeTex.has(key)) return eyeTex.get(key); const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), I = hx(iris);
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) { const dx = (px + .5) / n * 2 - 1, dy = 1 - (py + .5) / n * 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), o = (py * n + px) * 4; const vein = sstep(.62, .80, fnoise(a * 9 + 40, r * 5 + 10)) * sstep(.5, .95, r); let R = .82 * bright, Gg = .775 * bright, B = .73 * bright; const sh = 1 - .42 * sstep(.38, .92, r) - .16 * sstep(-.1, .7, dy); R *= sh * (1 + .02 * vein); Gg *= sh * (1 - .16 * vein) * .985; B *= sh * (1 - .18 * vein) * .97;
    const ir = .44, k = sstep(ir + .022, ir - .012, r); if (k > 0) { const q = r / ir, fib = .72 + .55 * vnoise(a * 22 + 80, q * 3) * (1 - .4 * q) + .25 * vnoise(a * 48 + 9, q * 2), lim = 1 - .72 * sstep(.74, 1, q), up = 1 - .45 * sstep(-.1, .34, dy) + .55 * sstep(-.05, -.32, dy); const r2 = I[0] * fib * lim * up * 1.12, g2 = I[1] * fib * lim * up * 1.12, b2 = I[2] * fib * lim * up * 1.12; R = mixn(R, r2, k); Gg = mixn(Gg, g2, k); B = mixn(B, b2, k); const pk = sstep(.172, .148, r); R = mixn(R, .008, pk); Gg = mixn(Gg, .006, pk); B = mixn(B, .006, pk); }
    im.data[o] = R * 255; im.data[o + 1] = Gg * 255; im.data[o + 2] = B * 255; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const t = canvasTex(c, true); eyeTex.set(key, t); return t;
}
/** 單顆眼球幾何（中心為原點，角膜略凸） */
export function eyeGeometry() { const g = new THREE.SphereGeometry(RE, 14, 10); g.rotateX(Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y) / RE; uv.setXY(i, .5 + x / RE * .5 * (z > 0 ? 1 : 0) + (z > 0 ? 0 : x / (r * RE + 1e-9) * .5), .5 + (z > 0 ? y / RE * .5 : y / (r * RE + 1e-9) * .5)); if (z > 0 && r < .46) p.setZ(i, z + .0007 * (1 - (r / .46) ** 2)); } g.computeVertexNormals(); return g; }
