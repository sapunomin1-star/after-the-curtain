// 程序生成的 PBR 材質庫：顏色、法線、粗糙度全部在本機以雜訊合成，不使用任何背景圖片。
import * as THREE from 'three';
import { rng, clamp } from '../core/g.js';

/* ───────── 可無縫拼接的雜訊 ───────── */
function lattice(n, seed) { const r = rng(seed), a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }
const latCache = new Map();
function noise(u, v, freq, seed) {          // u,v ∈ [0,1)，週期 = 1
  const key = freq * 1000 + seed; let L = latCache.get(key); if (!L) latCache.set(key, L = lattice(freq, seed * 7919 + freq));
  const x = u * freq, y = v * freq, xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = ((xi % freq) + freq) % freq, b = (a + 1) % freq, c = (((yi % freq) + freq) % freq) * freq, d = ((((yi + 1) % freq) + freq) % freq) * freq;
  return (L[c + a] * (1 - fx) + L[c + b] * fx) * (1 - fy) + (L[d + a] * (1 - fx) + L[d + b] * fx) * fy;
}
/* 兩軸頻率不同的雜訊（木紋、拉絲）：fu、fv 為 u、v 方向的格數 */
function streak(u, v, fu, fv, seed) { const key = 's' + fu + ',' + fv + ',' + seed; let L = latCache.get(key); if (!L) { const r = rng(seed * 7919 + fu * 31 + fv); L = new Float32Array(fu * fv); for (let i = 0; i < L.length; i++) L[i] = r(); latCache.set(key, L); } const x = u * fu, y = v * fv, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = ((xi % fu) + fu) % fu, b = (a + 1) % fu, c = (((yi % fv) + fv) % fv) * fu, d = ((((yi + 1) % fv) + fv) % fv) * fu; return (L[c + a] * (1 - fx) + L[c + b] * fx) * (1 - fy) + (L[d + a] * (1 - fx) + L[d + b] * fx) * fy; }
function fbm(u, v, freq, oct, seed, gain = 0.5) { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * noise(u, v, freq, seed + i * 13); t += a; a *= gain; freq *= 2; } return s / t; }
const ridge = x => 1 - Math.abs(2 * x - 1);
const mix = (a, b, t) => a + (b - a) * t;
const step = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const hex = s => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
const mix3 = (a, b, t, o) => { o[0] = mix(a[0], b[0], t); o[1] = mix(a[1], b[1], t); o[2] = mix(a[2], b[2], t); return o; };

/* ───────── 材質配方 ─────────
   每個配方：size 貼圖邊長、tile 一張貼圖涵蓋的公尺數、bump 法線強度、fn(u,v,o)
   o = {c:[r,g,b], h:高度0-1, r:粗糙度}。color 以灰白為主，實際色彩由 mat(name,{color}) 染色。 */
const W = [1, 1, 1];
const R = {
  plaster: { size: 512, tile: 2.4, bump: 1.1, rough: .9, color: '#c9c2ae', fn(u, v, o) { const n = fbm(u, v, 5, 5, 3), s = fbm(u, v, 40, 3, 5), stain = step(.52, .78, fbm(u, v, 3, 4, 9)); const k = .86 + .16 * n - .16 * stain; o.c[0] = k; o.c[1] = k * .985; o.c[2] = k * .955; o.h = n * .5 + s * .5; o.r = .82 + .14 * s; } },
  plasterworn: { size: 512, tile: 2.6, bump: 2.6, rough: .95, color: '#aeb0a0', fn(u, v, o) { const n = fbm(u, v, 4, 6, 21), p = step(.56, .6, fbm(u, v, 6, 5, 33)), s = fbm(u, v, 48, 2, 5); const base = .82 + .2 * n, brick = .42 + .22 * s; o.c[0] = mix(base, brick * 1.12, p); o.c[1] = mix(base * .98, brick * .9, p); o.c[2] = mix(base * .93, brick * .75, p); o.h = mix(.75 + .15 * n, .3 + .2 * s, p); o.r = mix(.84, .98, p); } },
  wallpaper: { size: 512, tile: 1.06, bump: .7, rough: .78, color: '#3f6157', fn(u, v, o) {           // 菱格大馬士革花紋
    const U = u * 2, V = v * 2, cu = U - Math.floor(U) - .5, cv = V - Math.floor(V) - .5, alt = (Math.floor(U) + Math.floor(V)) & 1; const a = Math.atan2(cv, cu), d = Math.hypot(cu * 1.25, cv); const petal = .2 + .13 * Math.cos(a * 4) + .05 * Math.cos(a * 8 + alt * 3.1); const flower = step(.02, -.01, d - petal) * (1 - step(.02, -.01, d - petal * .62)) + step(.01, -.01, d - .055); const lat = step(.03, .012, Math.abs(Math.abs(cu) + Math.abs(cv) - .5)); const g = Math.min(1, flower + lat * .7); const n = fbm(u, v, 24, 3, 8); const age = fbm(u, v, 3, 4, 4); const k = (.7 + .1 * n - .1 * age); o.c[0] = mix(k, k * 1.5, g); o.c[1] = mix(k, k * 1.42, g); o.c[2] = mix(k, k * 1.12, g); o.h = .4 + g * .4 + n * .1; o.r = mix(.86, .5, g * .7); } },
  wood: { size: 512, tile: 1.6, bump: 1, rough: .55, color: '#6a3f22', fn(u, v, o) {           // 順紋（沿 u）的長條木理、山形紋與細長導管孔
    const w = (fbm(u, v, 2, 3, 2) - .5) * .11, V = v + w; const a = streak(u, V, 3, 34, 11), b = streak(u, V, 5, 96, 17), c = streak(u, V, 11, 250, 19), fig = .5 + .5 * Math.sin((V * 11 + fbm(u, v, 3, 3, 5) * 2.4) * 6.2832); const pore = step(.74, .95, streak(u, V, 30, 250, 7)) * (.5 + .5 * a); const age = fbm(u, v, 3, 4, 71); const k = .56 + .2 * a + .17 * b + .1 * c + .09 * fig - .2 * pore - .1 * age; o.c[0] = k; o.c[1] = k * (.945 + .03 * a); o.c[2] = k * (.86 + .06 * a); o.h = .6 + .08 * b + .06 * c - .16 * pore; o.r = .4 + .14 * (1 - b) + .2 * pore + .1 * age; } },
  planks: { size: 512, tile: 2, bump: 2, rough: .5, color: '#5c3a24', fn(u, v, o) { const N = 12, y = v * N, row = Math.floor(y), fy = y - row; const off = ((row * 37) % 11) / 11, x = (u + off) * 1.0, seg = Math.floor(x * 2) % 2, fx = (x * 2) % 1; const seed = row * 13 + seg * 5; const tone = .74 + .34 * ((Math.sin(seed * 91.7) * 43758.5) % 1 + 1) % 1 * .6; const gap = Math.min(step(0, .035, fy), step(0, .035, 1 - fy), step(0, .006, fx), step(0, .006, 1 - fx)); const g = .5 + .5 * Math.sin((fy * 7 + fbm(u, v, 6, 3, 40 + row % 5) * 6) * 3.2); const wear = fbm(u, v, 4, 4, 77); const k = (tone * (.78 + .2 * g) - .12 * wear) * mix(.25, 1, gap); o.c[0] = k; o.c[1] = k * .955; o.c[2] = k * .88; o.h = gap * (.7 + .1 * g); o.r = mix(.95, .34 + .3 * wear + .08 * g, gap); } },
  parquet: { size: 512, tile: 1.6, bump: 1.4, rough: .42, color: '#7a4d2a', fn(u, v, o) { const N = 4, X = u * N, Y = v * N, cx = Math.floor(X), cy = Math.floor(Y); let fx = X - cx, fy = Y - cy; if ((cx + cy) & 1) [fx, fy] = [fy, fx]; const s = Math.floor(fy * 4), t = fy * 4 - s; const id = cx * 7 + cy * 31 + s * 3; const tone = .7 + .3 * Math.abs(Math.sin(id * 12.98)); const e = Math.min(step(0, .06, t), step(0, .06, 1 - t), step(0, .015, fx), step(0, .015, 1 - fx)); const g = noise(((cx + cy) & 1 ? v : u), ((cx + cy) & 1 ? u : v), 96, 5) * .5 + .5 * fbm(u, v, 12, 2, 9); const k = tone * (.78 + .28 * g) * mix(.35, 1, e); o.c[0] = k; o.c[1] = k * .95; o.c[2] = k * .86; o.h = e * .8 + .1 * g; o.r = mix(.9, .3 + .22 * g, e); } },
  marble: { size: 512, tile: 2, bump: .25, rough: .16, color: '#d9cbb8', fn(u, v, o) { const N = 2, X = u * N, Y = v * N, fx = X - Math.floor(X), fy = Y - Math.floor(Y); const alt = (Math.floor(X) + Math.floor(Y)) & 1; const w = fbm(u, v, 4, 5, 3) * 1.4; const vein = Math.pow(ridge(fbm((u + w * .12) % 1, (v + w * .2) % 1, 4, 5, 14)), 9); const vein2 = Math.pow(ridge(fbm(u, (v + w * .1) % 1, 7, 4, 41)), 14); const cl = fbm(u, v, 5, 4, 8); const e = Math.min(step(0, .006, fx), step(0, .006, 1 - fx), step(0, .006, fy), step(0, .006, 1 - fy)); const k = (alt ? .92 : .8) * (.84 + .22 * cl) - .34 * vein - .2 * vein2; o.c[0] = mix(.25, k, e); o.c[1] = mix(.22, k * .955, e); o.c[2] = mix(.18, k * .89, e); o.h = e; o.r = mix(.7, .1 + .16 * cl + .12 * vein, e); } },
  marbleplain: { size: 512, tile: 1.8, bump: .15, rough: .2, color: '#cfc7b8', fn(u, v, o) { const w = fbm(u, v, 3, 5, 31) * 1.6; const vein = Math.pow(ridge(fbm((u + w * .14) % 1, (v + w * .18) % 1, 3, 5, 54)), 10); const cl = fbm(u, v, 4, 5, 18); const k = .78 + .24 * cl - .4 * vein; o.c[0] = k; o.c[1] = k * .97; o.c[2] = k * .92; o.h = .5; o.r = .12 + .18 * cl; } },
  checker: { size: 512, tile: 1.2, bump: .5, rough: .35, color: '#d8d2c2', fn(u, v, o) { const N = 4, X = u * N, Y = v * N, fx = X - Math.floor(X), fy = Y - Math.floor(Y), b = (Math.floor(X) + Math.floor(Y)) & 1; const n = fbm(u, v, 9, 4, 12), d = fbm(u, v, 3, 4, 71); const e = Math.min(step(0, .025, fx), step(0, .025, 1 - fx), step(0, .025, fy), step(0, .025, 1 - fy)); const k = (b ? .9 : .13) * (.8 + .25 * n) * (1 - .25 * d) * mix(.4, 1, e); o.c[0] = k; o.c[1] = k * .98; o.c[2] = k * .94; o.h = e; o.r = mix(.9, .22 + .3 * d, e); } },
  tile: { size: 512, tile: 1.2, bump: 1.4, rough: .22, color: '#bfd0c6', fn(u, v, o) { const N = 8, X = u * N, Y = v * N, fx = X - Math.floor(X), fy = Y - Math.floor(Y), id = Math.floor(X) * 17 + Math.floor(Y) * 57; const e = Math.min(step(0, .05, fx), step(0, .05, 1 - fx), step(0, .05, fy), step(0, .05, 1 - fy)); const n = fbm(u, v, 6, 4, 15); const t = .84 + .14 * Math.abs(Math.sin(id)); const k = mix(.5 - .3 * n, t * (.9 + .12 * n), e); o.c[0] = k; o.c[1] = k; o.c[2] = k * .98; o.h = e; o.r = mix(.95, .1 + .2 * n, e); } },
  carpet: { size: 512, tile: 1.4, bump: 1.6, rough: 1, color: '#8a1f22', fn(u, v, o) { const cu = (u * 2) % 1 - .5, cv = (v * 2) % 1 - .5, d = Math.hypot(cu, cv), a = Math.atan2(cv, cu); const s = step(.02, 0, d - (.17 + .08 * Math.cos(a * 5))) + step(.012, 0, Math.abs(d - .36) - .012) + step(.02, 0, Math.hypot(Math.abs(cu) - .5, Math.abs(cv) - .5) - .09); const n = noise(u, v, 256, 4) * .6 + noise(u, v, 128, 9) * .4; const w = fbm(u, v, 3, 3, 88); const k = .6 + .5 * n - .12 * w; const g = Math.min(1, s); o.c[0] = mix(k, k * 1.35, g); o.c[1] = mix(k, k * 2.9, g * .8); o.c[2] = mix(k, k * 1.6, g * .7); o.h = n; o.r = 1; } },
  carpetplain: { size: 256, tile: .8, bump: 1.7, rough: 1, color: '#7a1c20', fn(u, v, o) { const n = noise(u, v, 128, 4) * .6 + noise(u, v, 64, 9) * .4, w = fbm(u, v, 3, 3, 88); const k = .62 + .5 * n - .16 * w; o.c[0] = o.c[1] = o.c[2] = k; o.h = n; o.r = 1; } },
  velvet: { size: 256, tile: .7, bump: .8, rough: .95, color: '#8c1a20', fn(u, v, o) { const n = noise(u, v, 128, 3) * .5 + fbm(u, v, 8, 3, 7) * .5; const k = .72 + .4 * n; o.c[0] = o.c[1] = o.c[2] = k; o.h = n; o.r = .88 + .1 * n; } },
  fabric: { size: 256, tile: .5, bump: 1.4, rough: .95, color: '#b8a888', fn(u, v, o) { const N = 64, x = u * N, y = v * N; const w = ((Math.floor(x) + Math.floor(y)) & 1) ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI); const n = fbm(u, v, 6, 4, 6); const k = .68 + .24 * w + .14 * n; o.c[0] = o.c[1] = o.c[2] = k; o.h = w; o.r = .95; } },
  leather: { size: 256, tile: .6, bump: 1.8, rough: .5, color: '#5b3220', fn(u, v, o) { const n = fbm(u, v, 24, 3, 6), c = Math.pow(ridge(fbm(u, v, 12, 3, 44)), 6), w = fbm(u, v, 4, 3, 2); const k = .76 + .2 * w - .09 * c + .08 * n; o.c[0] = k; o.c[1] = k * .97; o.c[2] = k * .92; o.h = .55 * n - .16 * c + .4; o.r = .36 + .26 * w + .1 * c; } },
  brick: { size: 512, tile: 1.8, bump: 3, rough: .92, color: '#8b5040', fn(u, v, o) { const ny = 24, nx = 8, y = v * ny, row = Math.floor(y), x = u * nx + (row & 1) * .5, col = Math.floor(x), fx = x - col, fy = y - row; const n = fbm(u, v, 28, 3, 3), e = Math.min(step(.02, .06, fx), step(.02, .06, 1 - fx), step(.06, .17, fy), step(.06, .17, 1 - fy)); const id = Math.abs(Math.sin(((col + nx) % nx) * 12.9 + row * 78.2)); const grime = step(.45, .8, fbm(u, v, 3, 4, 61)); const b = (.6 + .42 * id) * (.8 + .3 * n) * (1 - .4 * grime), m = .62 + .2 * n - .2 * grime; o.c[0] = mix(m, b, e); o.c[1] = mix(m, b * .9, e); o.c[2] = mix(m * .96, b * .84, e); o.h = e * (.7 + .2 * n) + (1 - e) * .15 * n; o.r = .86 + .12 * n; } },
  concrete: { size: 512, tile: 3, bump: 1.3, rough: .9, color: '#8f8e88', fn(u, v, o) { const n = fbm(u, v, 4, 6, 7), s = fbm(u, v, 64, 2, 2), c = Math.pow(ridge(fbm(u, v, 5, 4, 91)), 26), st = step(.5, .8, fbm(u, v, 3, 5, 55)); const k = .7 + .3 * n + .08 * s - .26 * c - .16 * st; o.c[0] = k; o.c[1] = k * .99; o.c[2] = k * .96; o.h = .5 * n + .4 * s - c; o.r = .84 + .14 * s; } },
  asphalt: { size: 512, tile: 3, bump: 1.5, rough: .42, color: '#3b3e42', fn(u, v, o) { const s = noise(u, v, 180, 4) * .6 + noise(u, v, 90, 8) * .4, n = fbm(u, v, 4, 5, 13), p = step(.5, .62, fbm(u, v, 3, 4, 73)); const k = (.52 + .5 * s) * (.86 + .24 * n) * (1 - .35 * p); o.c[0] = k; o.c[1] = k; o.c[2] = k * 1.03; o.h = mix(s * .8, .3, p); o.r = mix(.62 + .2 * s, .06, p); } },
  cobble: { size: 512, tile: 1.6, bump: 3.4, rough: .5, color: '#5b5e60', fn(u, v, o) { const N = 10, y = v * N, row = Math.floor(y), x = u * N + (row & 1) * .5, col = Math.floor(x), fx = x - col - .5, fy = y - row - .5; const id = Math.abs(Math.sin(((col + N) % N) * 7.3 + row * 3.1)); const d = Math.max(Math.abs(fx), Math.abs(fy)) * .75 + Math.hypot(fx, fy) * .35, e = step(.56, .4, d); const n = fbm(u, v, 24, 3, 6), p = step(.48, .66, fbm(u, v, 3, 3, 24)); const k = mix(.2, (.55 + .35 * id) * (.8 + .3 * n), e); o.c[0] = k; o.c[1] = k; o.c[2] = k * 1.02; o.h = e * (1 - d * .7) + .1 * n; o.r = mix(.14, mix(.6, .3, p) + .15 * n, e); } },
  metal: { size: 256, tile: .8, bump: .5, rough: .38, metal: 1, color: '#9a9c9e', fn(u, v, o) { const b = noise(u, v, 4, 3) * .3 + noise((u * 1) % 1, v, 200, 4) * .7, n = fbm(u, v, 5, 4, 9); const k = .8 + .14 * b + .1 * n; o.c[0] = o.c[1] = o.c[2] = k; o.h = b; o.r = .8 + .5 * (n - .5) + .2 * b; } },
  brass: { size: 256, tile: .6, bump: .35, rough: .28, metal: 1, color: '#c99a4b', fn(u, v, o) { const n = fbm(u, v, 5, 5, 9), t = step(.55, .85, fbm(u, v, 4, 4, 32)); const k = .86 + .18 * n - .4 * t; o.c[0] = k; o.c[1] = k * (1 - .06 * t); o.c[2] = k * (1 - .12 * t); o.h = n; o.r = .7 + .4 * n + .9 * t; } },
  painted: { size: 256, tile: 1.4, bump: .9, rough: .5, metal: .15, color: '#4d6b62', fn(u, v, o) { const n = fbm(u, v, 5, 5, 9), chip = step(.68, .7, fbm(u, v, 8, 5, 18)); const k = .84 + .2 * n; o.c[0] = mix(k, .5, chip); o.c[1] = mix(k, .4, chip); o.c[2] = mix(k, .32, chip); o.h = mix(.7, .3, chip) + .1 * n; o.r = mix(.8 + .3 * n, 1.7, chip); } },
  rust: { size: 512, tile: 1.6, bump: 2, rough: .85, metal: .4, color: '#8a5a3c', fn(u, v, o) { const n = fbm(u, v, 5, 6, 9), r = step(.42, .62, n), s = fbm(u, v, 60, 2, 3); o.c[0] = mix(.72, .85 + .3 * s, r); o.c[1] = mix(.8, .5 + .2 * s, r); o.c[2] = mix(.86, .32 + .1 * s, r); o.h = r * .4 + s * .5; o.r = mix(.6, 1.1, r); } },
  corrugated: { size: 256, tile: 1.2, bump: 5, rough: .55, metal: .6, color: '#7f8a88', fn(u, v, o) { const w = .5 + .5 * Math.sin(u * Math.PI * 2 * 12), n = fbm(u, v, 5, 5, 9), r = step(.55, .75, fbm(u, v, 4, 5, 28)); const k = .7 + .25 * w + .1 * n; o.c[0] = mix(k, k * 1.05, r); o.c[1] = mix(k, k * .66, r); o.c[2] = mix(k, k * .42, r); o.h = w; o.r = mix(.8, 1.5, r); } },
  rooftile: { size: 512, tile: 1.8, bump: 5, rough: .6, color: '#3d4349', fn(u, v, o) { const N = 9, x = u * N, y = v * 7, row = Math.floor(y), fx = x - Math.floor(x), fy = y - row; const w = Math.sin(fx * Math.PI), n = fbm(u, v, 20, 3, 5); const k = (.5 + .4 * w) * (.6 + .5 * fy) * (.8 + .3 * n); o.c[0] = k; o.c[1] = k * 1.02; o.c[2] = k * 1.04; o.h = w * .7 + fy * .3; o.r = .5 + .3 * n; } },
  paper: { size: 256, tile: .5, bump: .5, rough: .9, color: '#e8dcbc', fn(u, v, o) { const n = fbm(u, v, 5, 5, 9), f = noise(u, v, 120, 4), st = step(.6, .85, fbm(u, v, 3, 4, 3)); const k = .9 + .1 * n + .04 * f - .1 * st; o.c[0] = k; o.c[1] = k * (1 - .03 * st); o.c[2] = k * (1 - .1 * st); o.h = f; o.r = .9; } },
  books: { size: 512, tile: 1, gain: 1.7, bump: 3, rough: .7, color: '#ffffff', fn(u, v, o) { const N = 26, x = u * N, i = Math.floor(x), fx = x - i, rows = 1; const pal = [[.42, .16, .13], [.18, .28, .25], [.45, .33, .17], [.16, .18, .28], [.36, .3, .24], [.5, .44, .32], [.24, .13, .12]]; const id = Math.abs(Math.sin(i * 53.7 + 1.3)); const p = pal[Math.floor(id * 6.99)]; const e = Math.min(step(0, .12, fx), step(0, .12, 1 - fx)); const h = .82 + .16 * Math.abs(Math.sin(i * 17.1)); const vv = 1 - v; const inB = vv < h ? 1 : 0; const band = (Math.abs(vv - .18) < .012 || Math.abs(vv - .62) < .012) ? 1 : 0; const n = fbm(u, v, 20, 3, 5); const k = inB * e * (.7 + .4 * n); o.c[0] = mix(p[0] * k, .8, band * inB * e * .7) + .012; o.c[1] = mix(p[1] * k, .62, band * inB * e * .7) + .01; o.c[2] = mix(p[2] * k, .3, band * inB * e * .7) + .008; o.h = inB * Math.sin(fx * Math.PI); o.r = .7; } },
  sand: { size: 256, tile: 1.4, bump: 1.4, rough: .95, color: '#7a7264', fn(u, v, o) { const n = fbm(u, v, 6, 5, 9), s = noise(u, v, 128, 3); const k = .7 + .25 * n + .2 * s; o.c[0] = o.c[1] = o.c[2] = k; o.h = s * .6 + n * .4; o.r = .95; } },
  ice: { size: 512, tile: 1.4, bump: 1.2, rough: .15, color: '#b9d6df', fn(u, v, o) { const n = fbm(u, v, 4, 5, 9), c = Math.pow(ridge(fbm(u, v, 5, 4, 91)), 14); const k = .74 + .22 * n + .3 * c; o.c[0] = k * .94; o.c[1] = k; o.c[2] = k * 1.02; o.h = n + c * .4; o.r = .1 + .4 * n; } },
  plain: { size: 64, tile: 1, bump: .4, rough: .6, color: '#ffffff', fn(u, v, o) { const n = fbm(u, v, 8, 3, 9); const k = .93 + .08 * n; o.c[0] = o.c[1] = o.c[2] = k; o.h = n; o.r = .95 + .1 * n; } },
};
export const MATERIAL_NAMES = Object.keys(R);

const texCache = new Map();
let anisotropy = 4, texScale = 1;
export function configureTextures({ aniso = 4, scale = 1 } = {}) { anisotropy = aniso; texScale = scale; }

function bake(name) {
  if (texCache.has(name)) return texCache.get(name);
  const r = R[name]; if (!r) throw new Error('未知材質：' + name);
  const n = Math.max(32, Math.round(r.size * texScale)), N = n * n;
  const col = new Uint8ClampedArray(N * 4), H = new Float32Array(N), orm = new Uint8ClampedArray(N * 4), nor = new Uint8ClampedArray(N * 4);
  const o = { c: [0, 0, 0], h: 0, r: 1 };
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
    r.fn(x / n, y / n, o);
    col[i * 4] = o.c[0] * 235; col[i * 4 + 1] = o.c[1] * 235; col[i * 4 + 2] = o.c[2] * 235; col[i * 4 + 3] = 255;
    H[i] = o.h; orm[i * 4 + 1] = clamp(o.r, 0, 1) * 255; orm[i * 4] = 255; orm[i * 4 + 2] = 255; orm[i * 4 + 3] = 255;
  }
  // 以線性平均亮度正規化，讓 mat(…,{color}) 指定的顏色就是看到的顏色
  let sum = 0; for (let i = 0; i < N; i += 7) sum += Math.pow((col[i * 4] * .3 + col[i * 4 + 1] * .6 + col[i * 4 + 2] * .1) / 255, 2.2); const gain = r.gain ?? clamp(1 / (sum / Math.ceil(N / 7)) * .92, 1, 3.4);
  const k = r.bump * n / 256;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
    const dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * k, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * k;
    const l = 1 / Math.hypot(dx, dy, 1);
    nor[i * 4] = (-dx * l * .5 + .5) * 255; nor[i * 4 + 1] = (dy * l * .5 + .5) * 255; nor[i * 4 + 2] = (l * .5 + .5) * 255; nor[i * 4 + 3] = 255;
  }
  const make = (data, srgb) => {
    const c = document.createElement('canvas'); c.width = c.height = n;
    c.getContext('2d').putImageData(new ImageData(data, n, n), 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anisotropy;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const out = { map: make(col, true), normalMap: make(nor), roughnessMap: make(orm), recipe: r, gain };
  texCache.set(name, out);
  return out;
}

const matCache = new Map();
/** 取得材質。name 見 MATERIAL_NAMES；opts: color, rough, metal, normal, emissive, glow, opacity, side, wet
 *  另有特殊名稱：glass, frosted, mirror, glow, black, skin, water */
export function mat(name, opts = {}) {
  const key = name + JSON.stringify(opts);
  if (matCache.has(key)) return matCache.get(key);
  let m;
  if (name === 'glow') { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(opts.color || '#ffd9a0').multiplyScalar(opts.glow ?? 1.6), toneMapped: true, fog: opts.fog ?? true }); if (opts.opacity !== undefined) { m.transparent = true; m.opacity = opts.opacity; m.depthWrite = false; } }
  else if (name === 'glass') m = new THREE.MeshStandardMaterial({ color: opts.color || '#9fb8bb', roughness: opts.rough ?? .06, metalness: .0, transparent: true, opacity: opts.opacity ?? .18, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
  else if (name === 'frosted') m = new THREE.MeshStandardMaterial({ color: opts.color || '#cfd8d2', roughness: .5, transparent: true, opacity: opts.opacity ?? .62, emissive: opts.emissive || '#000000', emissiveIntensity: opts.glow ?? 0, side: THREE.DoubleSide, depthWrite: false });
  else if (name === 'mirror') m = new THREE.MeshStandardMaterial({ color: opts.color || '#c9d2d2', roughness: .04, metalness: 1, envMapIntensity: 1.5 });
  else if (name === 'black') m = new THREE.MeshStandardMaterial({ color: '#070809', roughness: .9 });
  else if (name === 'skin') m = new THREE.MeshStandardMaterial({ color: opts.color || '#d9a884', roughness: .62 });
  else {
    const t = bake(name), r = t.recipe;
    m = new THREE.MeshStandardMaterial({
      map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap,
      color: opts.color || r.color, metalness: opts.metal ?? r.metal ?? 0,
      roughness: opts.rough ?? ((r.metal ?? 0) >= .15 ? r.rough : 1),
    });
    m.color.multiplyScalar(t.gain);
    if (opts.normal !== undefined) m.normalScale.setScalar(opts.normal);
    if (opts.emissive) { m.emissive.set(opts.emissive); m.emissiveIntensity = opts.glow ?? 1; }
    if (opts.opacity !== undefined) { m.transparent = true; m.opacity = opts.opacity; }
    if (opts.side === 2) m.side = THREE.DoubleSide;
    m.userData.tile = opts.tile ?? r.tile;
    // 靜態幾何合併時，同配方不同顏色可共用一份材質，顏色改寫進頂點色
    m.userData.base = name + JSON.stringify({ ...opts, color: undefined, tile: undefined });
    m.userData.tint = m.color.clone();
  }
  m.name = name; m.userData.tile ??= 1; m.userData.shared = true;
  matCache.set(key, m);
  return m;
}
const vcCache = new Map();
/** 頂點色以 16 位元整數儲存，範圍 0–TINT（染色後的亮度可能超過 1） */
export const TINT = 4;
const RGH = [.13, .3, .45, .62, .92], nearest = (l, v) => l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
/** 粗糙度、金屬度相近的素色件改用同一份材質，減少繪製次數 */
export function simpler(m) {
  const b = m.userData.base; if (!b || m.transparent) return m; const two = m.side === THREE.DoubleSide;
  if (b.startsWith('plain{') && !m.emissive.getHex()) return two ? mat('plain', { rough: nearest([.45, .8], m.roughness), side: 2 }) : m.metalness >= .4 ? mat('plain', { rough: nearest([.16, .34, .5], m.roughness), metal: .78 }) : mat('plain', { rough: nearest(RGH, m.roughness) });
  if (b.startsWith('metal{') && !two && !m.emissive.getHex()) return m.roughness < .25 ? mat('metal', { rough: .16, normal: .12 }) : mat('metal', { rough: .37, normal: .4 });
  return m;
}
/** 供合併後的靜態網格使用：白底＋頂點色 */
export function mergedMaterial(m) {
  const key = m.userData.base; if (!key) return m;
  if (!vcCache.has(key)) { const c = m.clone(); c.color.setScalar(TINT); c.vertexColors = true; c.name = m.name + '*'; vcCache.set(key, c); }
  return vcCache.get(key);
}
/** 每個需要獨立變化（例如開關燈）的材質請用這個，不會與其他物件共用 */
export function ownMat(name, opts = {}) { const m = mat(name, opts).clone(); m.userData = { ...m.userData, shared: false, base: undefined }; return m; }

/** 以 2D canvas 畫出一張貼圖（招牌、文件、海報、螢幕）。draw(ctx, w, h)
 *  第一次要上傳顯示卡時才真正作畫，上傳後立刻釋放畫布；draw 因此不可有副作用。
 *  keep：呼叫者會直接在 tex.image 上作畫，畫布必須留著 */
export function drawTexture(w, h, draw, { srgb = true, keep = false } = {}) {
  let c = null, fn = draw, redraws = 0;
  const t = new THREE.CanvasTexture({ width: w, height: h }); t.anisotropy = anisotropy; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  const paint = () => { const n = document.createElement('canvas'); n.width = w; n.height = h; c = n; fn(n.getContext('2d'), w, h); return n; };
  Object.defineProperty(t.source, 'data', { configurable: true, get: () => c || paint(), set: v => { c = v; } });
  t.onUpdate = () => { if (!keep) c = null; };
  // 反覆重畫的（螢幕、儀表）保留畫布，避免每次重新配置
  t.userData.redraw = f => { fn = f; if (++redraws > 2) keep = true; if (keep && c) { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); f(x, w, h); } else c = null; t.needsUpdate = true; };
  if (keep) paint();
  return t;
}
export function pictureMat(tex, { rough = .7, metal = 0, glow = 0, transparent = false, side } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal, transparent, alphaTest: transparent ? .02 : 0 });
  if (glow) { m.emissive.set('#ffffff'); m.emissiveMap = tex; m.emissiveIntensity = glow; }
  if (side === 2) m.side = THREE.DoubleSide;
  return m;
}
const loader = new THREE.TextureLoader(), files = new Map();
/** 載入美術圖檔，當作世界中的海報、照片等實體印刷品（非背景）。crop=[x,y,w,h] 以 0–1 表示 */
export function artTexture(file, crop) {
  const key = file + (crop ? crop.join() : '');
  if (files.has(key)) return files.get(key);
  const t = loader.load(file); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
  if (crop) { t.offset.set(crop[0], 1 - crop[1] - crop[3]); t.repeat.set(crop[2], crop[3]); }
  files.set(key, t); return t;
}
export const FONT = { serif: '"Songti TC","Noto Serif TC","Noto Serif CJK TC","PMingLiU","BiauKaiTC",serif', kai: '"Kaiti TC","BiauKaiTC","DFKai-SB","Noto Serif TC","Noto Serif CJK TC",serif', sans: '"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif', latin: 'Georgia,"Times New Roman",serif', type: 'ui-monospace,Consolas,"Courier New",monospace' };
