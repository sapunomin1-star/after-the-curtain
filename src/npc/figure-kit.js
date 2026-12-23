// 人物的幾何（頭、髮、眼、衣）：純計算、不碰畫布，主執行緒與背景執行緒（engine/worker.js）共用。
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, lerp } from '../core/g.js';
import { buildHead, eyeGeometry, sstep } from './figure-head.js';
import { buildHair, hairY } from './figure-hair.js';
import { metrics } from './figure-body.js';
import { wear } from './figure-wear.js';
import { CAST } from './figure-cast.js';

const PI = Math.PI;
/** 一個人的全部幾何。coat：只算穿大衣的衣著（頭髮臉共用原本的），H 為先前算好的頭 */
export function shape(id, coat = false, H = null) {
  const C = CAST[id] || CAST.lu, M = metrics(C), I = M.index, o = M.headO, fresh = !H; H ||= buildHead(C.F); const parts = [...wear(id, M, { field: H.field }, C, { coat })]; if (coat) return { H, parts };
  const head = cull(fresh ? H.geometry : H.geometry.clone(), C.S).translate(...o); skin(head, (x, y) => { const h = y - o[1], a = sstep(-.172, -.100, h), c = sstep(-.168, -.212, h); return [[I.head, a], [I.neck, (1 - a) * (1 - c)], [I.chest, (1 - a) * c]]; });
  const S = { ...C.S, hairO: { ...C.S.hairO, body: longHair(M) } }; const hair = buildHair(H.field, S).translate(...o); skin(hair, (x, y, z) => { const h = y - o[1], a = sstep(-.20, -.055, h); return [[I.head, a], [I.neck, (1 - a) * .25], [I.chest, (1 - a) * .75]]; });
  let eyes; const g = eyeGeometry(), P = [], Nn = [], U = [], X = []; let b = 0; for (const n of ['L', 'R']) { const J = M.J['eye' + n], p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + J[0], p.getY(i) + J[1], p.getZ(i) + J[2]); Nn.push(nn.getX(i), nn.getY(i), nn.getZ(i)); U.push(u.getX(i), u.getY(i)); } for (const i of g.index.array) X.push(i + b); b += p.count; } eyes = new THREE.BufferGeometry(); eyes.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); eyes.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); eyes.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); eyes.setIndex(X); skin(eyes, x => [[x > 0 ? I.eyeL : I.eyeR, 1]]);
  return { H, head, headFar: coarse(head, .0105), hair, hairFar: coarse(hair, .0125), eyes, parts };
}
/* —— 在執行緒之間搬運幾何 —— */
const att = a => [a.array, a.itemSize, a.normalized], raw = ([a, n, z]) => new THREE.BufferAttribute(a, n, z);
const packGeo = g => ({ a: Object.fromEntries(Object.entries(g.attributes).map(([k, v]) => [k, att(v)])), m: Object.fromEntries(Object.entries(g.morphAttributes).map(([k, l]) => [k, l.map(att)])), rel: g.morphTargetsRelative, ix: g.index && att(g.index), lod: g.userData.lod });
const openGeo = d => { const g = new THREE.BufferGeometry(); for (const k in d.a) g.setAttribute(k, raw(d.a[k])); for (const k in d.m) g.morphAttributes[k] = d.m[k].map(raw); g.morphTargetsRelative = d.rel; if (d.ix) g.setIndex(raw(d.ix)); if (d.lod) g.userData.lod = d.lod; return g; };
/** shape() 的結果 → 可傳送的資料與要移交的緩衝 */
export function pack(s) { const out = { parts: s.parts.map(([k, g]) => [k, packGeo(g)]), headFar: s.headFar, hairFar: s.hairFar }; for (const k of ['head', 'hair', 'eyes']) if (s[k]) out[k] = packGeo(s[k]); const move = new Set(); (function walk(v) { if (ArrayBuffer.isView(v)) move.add(v.buffer); else if (v && typeof v === 'object') for (const k in v) walk(v[k]); })(out); return [out, [...move]]; }
export function unpack(d) { const s = { ...d, parts: d.parts.map(([k, g]) => [k, openGeo(g)]) }; for (const k of ['head', 'hair', 'eyes']) if (d[k]) s[k] = openGeo(d[k]); return s; }
/* 頭皮被髮殼或帽子蓋住的三角形不必畫 */
function cull(g, S) { const p = g.attributes.position, out = [], ix = g.index.array, hat = S.style === 'under', hid = i => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (hat) return y > .066; const d = Math.atan2(Math.abs(x), z) * 180 / PI; return y > hairY(d, S.hairO || {}) + .014 && Math.hypot(x, z) > .02 || y > .10; }; for (let i = 0; i < ix.length; i += 3) if (!(hid(ix[i]) && hid(ix[i + 1]) && hid(ix[i + 2]) && Math.abs(p.getX(ix[i])) < .078)) out.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(out); return g; }
/* 頭與髮的遠景版：把相距一公分內的頂點併成一個，只換索引（表情仍可用） */
function coarse(g, cell) { const p = g.attributes.position, n = g.attributes.normal, rep = new Map(), id = new Uint32Array(p.count), out = []; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) / cell) + ',' + Math.round(p.getY(i) / cell) + ',' + Math.round(p.getZ(i) / cell) + (n.getZ(i) > -.2 ? 'f' : 'b') + (n.getX(i) > 0 ? 'l' : 'r'); let r = rep.get(k); if (r === undefined) rep.set(k, r = i); id[i] = r; } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const a = id[ix[i]], b = id[ix[i + 1]], c = id[ix[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } return p.count > 65535 ? new Uint32Array(out) : new Uint16Array(out); }
function skin(g, w) { const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = w(p.getX(i), p.getY(i), p.getZ(i)).filter(q => q[1] > .004); let t = 0; for (const q of a) t += q[1]; a.slice(0, 4).forEach((q, k) => { si[i * 4 + k] = q[0]; sw[i * 4 + k] = q[1] / t; }); } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g; }
/* 長髮不穿進肩膀與背 */
function longHair(M) { const s = M.s, o = M.headO, R = M.R; return (p, g, _t, front) => { const y = p[1] + o[1]; if (y > 1.475 * s) return; let j = 0; while (j < R.length - 2 && R[j + 1][0] < y) j++; const A = R[j], B = R[j + 1], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), ex = .040 + .030 * sstep(1.33 * s, 1.40 * s, y) + (p[2] + o[2] > .03 ? .022 * (1 - sstep(1.27 * s, 1.36 * s, y)) : 0), a = lerp(A[1], B[1], t) + ex, z0 = lerp(A[4], B[4], t), z = p[2] + o[2] - z0 - .012, d = lerp(z > 0 ? A[2] : A[3], z > 0 ? B[2] : B[3], t) + ex, r = Math.hypot(p[0] / a, z / d); if (r < 1 && r > .05) { const nz = (front ? 1 : Math.sign(z || -1)) * Math.sqrt(Math.max(0, 1 - (p[0] / a) ** 2)) * d; if (Math.abs(p[0]) < a * .96) p[2] = nz + z0 + .012 - o[2]; else { p[0] /= r; p[2] = z / r + z0 + .012 - o[2]; } } }; }
