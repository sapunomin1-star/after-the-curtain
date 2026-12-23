// 幾何建造器。靜態物件依材質合併成少量網格；動態物件（門、抽屜、道具）各自成組。
// 座標約定：x 向東、z 向南、y 向上。box/cyl 的 at 是「底面中心」，c 是「體中心」。
import * as THREE from 'three';
import { mat, mergedMaterial, simpler, atlasBytes, TINT } from '../engine/materials.js';

const V = (a, b = 0, c = 0) => Array.isArray(a) ? new THREE.Vector3(a[0], a[1], a[2]) : a?.isVector3 ? a.clone() : new THREE.Vector3(a, b, c);
const E = new THREE.Euler(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), ONE = new THREE.Vector3(1, 1, 1);
export const quat = r => { if (r?.isQuaternion) return r.clone(); if (Array.isArray(r)) return new THREE.Quaternion().setFromEuler(E.set(r[0], r[1], r[2], 'XYZ')); return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r || 0); };
/** 材質寫法：'wood'、['wood',{color:'#654'}]、或 THREE.Material */
export const M = m => m?.isMaterial ? m : Array.isArray(m) ? mat(m[0], m[1]) : typeof m === 'string' ? mat(m) : mat('plain');

/* 可增長的型別陣列：建造期間的暫存比一般陣列省一半以上記憶體 */
export class Grow {
  constructor(T = Float32Array) { this.a = new T(96); this.length = 0; }
  room(n) { if (this.length + n > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.length + n)); b.set(this.a.subarray(0, this.length)); this.a = b; } }
  push(x, y, z) { const n = arguments.length; this.room(n); const a = this.a; let i = this.length; a[i++] = x; if (n > 1) a[i++] = y; if (n > 2) a[i++] = z; this.length = i; }
  append(o, add = 0) { this.room(o.length); if (!add) this.a.set(o.a.subarray(0, o.length), this.length); else for (let i = 0, k = this.length; i < o.length; i++) this.a[k + i] = o.a[i] + add; this.length += o.length; }
  view() { return this.a.subarray(0, this.length); }
  *[Symbol.iterator]() { for (let i = 0; i < this.length; i++) yield this.a[i]; }
}
/* 幾何桶：累積三角形，最後合併 */
class Bucket {
  /* p 位置、n 法線（四個位元組）、u 貼圖座標、c 頂點色（四個十六位元整數）、a 材質參數、i 索引；都以最後的格式累積，收尾時只需搬移 */
  constructor(material) { this.material = material; this.p = new Grow(); this.n = new Grow(Int8Array); this.u = new Grow(); this.c = new Grow(Uint16Array); this.i = new Grow(Uint32Array); this.a = new Grow(Uint32Array); }
  /** g：BufferGeometry 或 { P, Q, U, ix, n }（位置、法線、貼圖座標、索引、點數）。k：貼圖座標倍率。mark：材質參數（atlasBytes 併成一個 32 位元整數） */
  add(g, m, tint, k = 1, mark = 0) {
    const raw = !!g.P, A = g.attributes, flat = t => { if (!t) return null; if (!t.isInterleavedBufferAttribute && !t.normalized) return t.array; const o = new Float32Array(t.count * t.itemSize); for (let i = 0; i < t.count; i++) for (let j = 0; j < t.itemSize; j++) o[i * t.itemSize + j] = t.getComponent(i, j); return o; };
    const pa = raw ? g.P : flat(A.position), na = raw ? g.Q : flat(A.normal), ua = raw ? g.U : flat(A.uv), ns = raw ? 3 : A.normal?.itemSize || 3, n = raw ? g.n : A.position.count, base = this.p.length / 3, e = m.elements, flip = m.determinant() < 0, q = N3.getNormalMatrix(m).elements;
    this.p.room(n * 3); this.n.room(n * 4); this.u.room(n * 2); this.c.room(n * 4); this.a.room(n); const P = this.p.a, N = this.n.a, U = this.u.a, C = this.c.a, b16 = v => Math.round(Math.max(0, Math.min(1, v / TINT)) * 65535), cr = b16(tint.r), cg = b16(tint.g), cb = b16(tint.b); let o = base * 3, w = base * 2, h = base * 4;
    for (let i = 0; i < n; i++, o += 3, w += 2, h += 4) {
      const x = pa[i * 3], y = pa[i * 3 + 1], z = pa[i * 3 + 2]; P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (na) { const a = na[i * ns], b = na[i * ns + 1], c = na[i * ns + 2], X = q[0] * a + q[3] * b + q[6] * c, Y = q[1] * a + q[4] * b + q[7] * c, Z = q[2] * a + q[5] * b + q[8] * c, l = 127 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); N[h] = Math.round(X * l); N[h + 1] = Math.round(Y * l); N[h + 2] = Math.round(Z * l); } else { N[h] = N[h + 2] = 0; N[h + 1] = 127; } N[h + 3] = 0;
      if (ua) { U[w] = ua[i * 2] * k; U[w + 1] = ua[i * 2 + 1] * k; } else U[w] = U[w + 1] = 0; C[h] = cr; C[h + 1] = cg; C[h + 2] = cb; C[h + 3] = 65535;
    }
    this.p.length = (base + n) * 3; this.n.length = this.c.length = (base + n) * 4; this.u.length = (base + n) * 2; this.a.a.fill(mark, base, base + n); this.a.length = base + n;
    const ix = raw ? g.ix : g.index?.array, T = raw ? ix.length : ix ? g.index.count : n; this.i.room(T); const I = this.i.a; let v = this.i.length; for (let i = 0; i < T; i += 3) { const a = base + (ix ? ix[i] : i), b = base + (ix ? ix[i + 1] : i + 1), c = base + (ix ? ix[i + 2] : i + 2); I[v++] = a; I[v++] = flip ? c : b; I[v++] = flip ? b : c; } this.i.length = v;
  }
  /** 併入另一桶 */
  join(b) { const base = this.p.length / 3; for (const k of ['p', 'n', 'u', 'c', 'a']) this[k].append(b[k]); this.i.append(b.i, base); }
  /** 位置 12 位元組、法線 4、貼圖座標 8、頂點色 8、材質參數 4 */
  build() {
    const g = new THREE.BufferGeometry(), N = this.p.length / 3, set = (k, a, size, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, size, norm));
    set('position', this.p.a.slice(0, N * 3), 3); set('normal', this.n.a.slice(0, N * 4), 4, true); set('uv', this.u.a.slice(0, N * 2), 2); set('color', this.c.a.slice(0, N * 4), 4, true); if (this.material.isAtlas) set('at', new Uint8Array(this.a.a.slice(0, N).buffer), 4, true);
    g.setIndex(new THREE.BufferAttribute(N > 65535 ? this.i.a.slice(0, this.i.length) : Uint16Array.from(this.i.view()), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    this.p = this.n = this.u = this.c = this.i = this.a = new Grow(); return g;
  }
}
const WHITE = new THREE.Color(1, 1, 1), CASTER = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })];
/** 只在畫陰影貼圖時才顯示的合併網格 */
export const casters = [];
export class Target {
  constructor(group) { this.group = group; this.buckets = new Map(); }
  push(g, material, m, k = 1) {
    const own = !material.userData.base, src = own ? material : simpler(material), mm = own ? material : mergedMaterial(src), tint = own ? WHITE : material.userData.tint;
    let b = this.buckets.get(mm.uuid); if (!b) this.buckets.set(mm.uuid, b = new Bucket(mm));
    if (mm.isAtlas) { const [x, y, z, w] = atlasBytes(src); b.add(g, m, tint, k / src.userData.rep, (x | y << 8 | z << 16 | w << 24) >>> 0); } else b.add(g, m, tint, k);
  }
  /** 靜態場景：整區共用一組頂點與索引緩衝，各材質只是其中一段；大區域再依位置切塊，讓視錐剔除有效。
   *  投影另以兩個合併網格（單面、雙面）代替，陰影貼圖每區只需畫兩次 */
  flushStill() {
    const two = m => m.side === THREE.DoubleSide, kind = m => m.transparent || m.isMeshBasicMaterial || m.alphaTest > 0 ? 2 : two(m) ? 1 : 0;
    const list = [...this.buckets.values()].filter(b => b.i.length).sort((a, b) => kind(a.material) - kind(b.material)); this.buckets.clear(); if (!list.length) return [];
    let N = 0, I = 0; for (const b of list) { N += b.p.length / 3; I += b.i.length; }
    const P = new Float32Array(N * 3), nn = new Int8Array(N * 4), U = new Float32Array(N * 2), cc = new Uint16Array(N * 4), aa = new Uint32Array(N), X = N > 65535 ? new Uint32Array(I) : new Uint16Array(I);
    const at = (a, size, norm) => new THREE.BufferAttribute(a, size, norm), drop = t => { t.onUpload(function () { this.array = new this.array.constructor(0); }); return t; };
    const pos = at(P, 3), nor = drop(at(nn, 4, true)), uv = drop(at(U, 2)), col = drop(at(cc, 4, true)), atl = drop(at(new Uint8Array(aa.buffer), 4, true)), idx = at(X, 1), out = []; let v0 = 0, i0 = 0; const ends = [0, 0], sph = [null, null];
    for (const b of list) {
      const n = b.p.length / 3, p = b.p.a, ix = b.i.a, T = b.i.length / 3, k = kind(b.material), M = b.material, A = M.isAtlas; P.set(b.p.view(), v0 * 3); nn.set(b.n.view(), v0 * 4); U.set(b.u.view(), v0 * 2); cc.set(b.c.view(), v0 * 4); if (A) aa.set(b.a.view(), v0);
      let cell = null, count = [T];
      if (T > 1500) { // 每塊至少約三千五百個三角形，稀疏的材質不切太碎
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) { const x = p[i * 3], z = p[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        const CELL = Math.max(A ? 8 : 15, Math.sqrt((x1 - x0 + 1) * (z1 - z0 + 1) * 3500 / T)), ids = new Map(); let last = NaN, li = 0; cell = new Uint32Array(T); count = [];
        for (let t = 0; t < T; t++) { const a = ix[t * 3] * 3, d = ix[t * 3 + 1] * 3, e = ix[t * 3 + 2] * 3, key = Math.floor((p[a] + p[d] + p[e]) / 3 / CELL) * 4096 + Math.floor((p[a + 2] + p[d + 2] + p[e + 2]) / 3 / CELL); if (key !== last) { last = key; li = ids.get(key); if (li === undefined) { ids.set(key, li = count.length); count.push(0); } } cell[t] = li; count[li]++; }
      }
      const C = count.length, off = [], lo = new Float32Array(C * 3).fill(1e9), hi = new Float32Array(C * 3).fill(-1e9); let s = i0; for (const c of count) { off.push(s); s += c * 3; } const cur = Uint32Array.from(off); i0 = s;
      for (let t = 0; t < T; t++) { const c = cell ? cell[t] : 0; let w = cur[c]; for (let j = 0; j < 3; j++) { const e = ix[t * 3 + j]; X[w++] = v0 + e; for (let r = 0; r < 3; r++) { const v = p[e * 3 + r], q = c * 3 + r; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; } } cur[c] = w; }
      for (let c = 0; c < C; c++) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', uv); g.setAttribute('color', col); if (A) g.setAttribute('at', atl); g.setIndex(idx); g.setDrawRange(off[c], count[c] * 3);
        g.boundingBox = new THREE.Box3(new THREE.Vector3().fromArray(lo, c * 3), new THREE.Vector3().fromArray(hi, c * 3)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
        const mesh = new THREE.Mesh(g, M); mesh.castShadow = k === 2 && M.alphaTest > 0 && !M.transparent; mesh.receiveShadow = !M.isMeshBasicMaterial; if (M.transparent) mesh.renderOrder = 2; this.group.add(mesh); out.push(mesh);
        if (k < 2) sph[k] = sph[k] ? sph[k].union(g.boundingBox) : g.boundingBox.clone();
      }
      if (k < 2) ends[k] = i0; v0 += n;
    }
    ends[1] ||= ends[0];
    for (const k of [0, 1]) { const s = k ? ends[0] : 0, e = ends[k]; if (e <= s) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setIndex(idx); g.setDrawRange(s, e - s); g.boundingBox = sph[k]; g.boundingSphere = sph[k].getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, CASTER[k]); m.name = '投影'; m.castShadow = true; m.visible = false; m.userData.caster = true; this.group.add(m); casters.push(m); }
    return out;
  }
  flush({ cast = true, receive = true } = {}) {
    const out = [];
    for (const b of this.buckets.values()) {
      if (!b.i.length) continue;
      const mesh = new THREE.Mesh(b.build(), b.material), t = b.material.transparent || b.material.isMeshBasicMaterial;
      mesh.castShadow = cast && !t; mesh.receiveShadow = receive && !b.material.isMeshBasicMaterial;
      if (b.material.transparent) mesh.renderOrder = 2;
      this.group.add(mesh); out.push(mesh);
    }
    this.buckets.clear();
    return out;
  }
  collide() { /* 子類實作 */ }
}

/* 盒子的一個面，貼圖以世界尺度展開（不會被拉伸）。cut 為圓角半徑，seg 為圓角分段：
   每面是一張格網，邊緣的點沿圓角推出，相鄰兩面在 45 度處相接 */
const AXES = [[2, 1, 0, -1, 1, 1], [2, 1, 0, 1, 1, -1], [0, 2, 1, 1, -1, 1], [0, 2, 1, 1, 1, -1], [0, 1, 2, 1, 1, 1], [0, 1, 2, -1, 1, -1]], GRID = new Map();
/* 每次共用同一份暫存，由 Bucket.add 立刻抄走 */
const SCRATCH = { P: new Float32Array(3468), Q: new Float32Array(3468), U: new Float32Array(2312) };
function faceGeometry(size, f, tile, cut = 0, seg = 1, off) {
  const [u, v, w, su, sv, sw] = AXES[f], hu = size[u] / 2, hv = size[v] / 2, hw = size[w] / 2, L = [], n = cut ? seg * 2 + 2 : 2; for (let i = 0; i < n; i++) L.push(!cut ? i : i <= seg ? i / seg : (n - 1 - i) / seg);   // L：0 在 45 度線上，1 在平面起點
  const N = n * n, { P, Q, U } = SCRATCH; let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
    const du = i < n / 2 ? -1 : 1, dv = j < n / 2 ? -1 : 1; let a = du * hu, b = dv * hv, c = hw, x = 0, y = 0, z = 1;
    if (cut) { x = du * Math.tan((1 - L[i]) * Math.PI / 4); y = dv * Math.tan((1 - L[j]) * Math.PI / 4); const l = Math.hypot(x, y, 1); x /= l; y /= l; z /= l; a = du * (hu - cut) + x * cut; b = dv * (hv - cut) + y * cut; c = hw - cut + z * cut; }
    const o = k * 3; P[o + u] = a * su; P[o + v] = b * sv; P[o + w] = c * sw; Q[o + u] = x * su; Q[o + v] = y * sv; Q[o + w] = z * sw; const p = off ? [P[o] + off[0], P[o + 1] + off[1], P[o + 2] + off[2]] : [P[o], P[o + 1], P[o + 2]]; U[k * 2] = (f < 2 ? p[2] : p[0]) / tile; U[k * 2 + 1] = (f > 1 && f < 4 ? p[2] : p[1]) / tile;
  }
  let ix = GRID.get(n); if (!ix) { const I = []; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); } GRID.set(n, ix = new Uint16Array(I)); }
  return { P, Q, U, ix, n: N };
}
const FACES = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];

export class Builder {
  constructor(target, matrix = new THREE.Matrix4()) { this.target = target; this.m = matrix; }
  /** 以新的局部原點建立子建造器。rot 為 yaw 弧度或 [x,y,z] */
  at(pos, rot = 0, scale = 1) { return new Builder(this.target, this.m.clone().multiply(new THREE.Matrix4().compose(V(pos), quat(rot), typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : V(scale)))); }
  _m(c, rot, scale) { return M4.compose(V(c), quat(rot), scale ? (typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : V(scale)) : ONE).premultiply(this.m).clone(); }
  _solid(c, size, rot, o = {}) { const m = this._m(c, rot), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); this.target.collide(p, [size[0] / 2 * s.x, size[1] / 2 * s.y, size[2] / 2 * s.z], q, o); }

  /** {at|c, size:[w,h,d], mat, faces:{px,nx,py,ny,pz,nz}, skip:['ny'], rot, bevel, solid, surface} */
  box(o) {
    const [w, h, d] = o.size, c = o.c || [o.at?.[0] || 0, (o.at?.[1] || 0) + h / 2, o.at?.[2] || 0], m = this._m(c, o.rot);
    const cut = o.bevel ? Math.min(o.bevel, w / 2.01, h / 2.01, d / 2.01) : 0, seg = o.seg || (cut < .014 ? 1 : 2), one = o.faces ? null : M(o.mat);
    for (let f = 0; f < 6; f++) { if (!cut && o.skip?.includes(FACES[f])) continue; const mm = one || M(o.faces[FACES[f]] ?? o.mat); this.target.push(faceGeometry(o.size, f, mm.userData.tile || 1, cut, seg, o.uv), mm, m); }
    if (o.solid) this._solid(c, o.size, o.rot, { surface: o.surface || surfaceOf(M(o.mat).name) });
    return this;
  }
  /** {at|c, r, r2, h, seg, axis:'y'|'x'|'z', mat, rot, open, solid} r2 為上端半徑 */
  cyl(o) {
    const r2 = o.r2 ?? o.r, c = o.c || [o.at?.[0] || 0, (o.at?.[1] || 0) + o.h / 2, o.at?.[2] || 0], mm = M(o.mat), t = mm.userData.tile || 1;
    const g = new THREE.CylinderGeometry(r2, o.r, o.h, o.seg || 20, 1, !!o.open, 0, o.arc || Math.PI * 2), uv = g.attributes.uv, k = Math.max(o.r, r2) * (o.arc || Math.PI * 2) / t;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * o.h / t);
    const rot = o.rot ?? (o.axis === 'x' ? [0, 0, Math.PI / 2] : o.axis === 'z' ? [Math.PI / 2, 0, 0] : 0);
    this.target.push(g, mm, this._m(c, rot));
    if (o.solid) this._solid(c, [Math.max(o.r, r2) * 1.8, o.h, Math.max(o.r, r2) * 1.8], rot, { surface: o.surface || surfaceOf(mm.name) });
    return this;
  }
  sphere(o) { const g = new THREE.SphereGeometry(o.r, o.seg || 20, o.rings || Math.ceil((o.seg || 20) * .7), 0, Math.PI * 2, o.from || 0, o.arc || Math.PI); return this.geom(g, o.mat, { c: o.c || o.at, rot: o.rot, scale: o.scale, uv: o.r * 3 }); }
  /** points: [[半徑, 高度], …] 由下往上 */
  lathe(o) { return this.geom(new THREE.LatheGeometry(o.points.map(p => new THREE.Vector2(Math.max(p[0], .0001), p[1])), o.seg || 24), o.mat, { c: o.at || o.c, rot: o.rot, scale: o.scale, uv: 1, side: o.side }); }
  tube(o) { const cur = new THREE.CatmullRomCurve3(o.points.map(p => V(p)), !!o.closed, 'catmullrom', o.tension ?? .5); return this.geom(new THREE.TubeGeometry(cur, o.steps || o.points.length * 6, o.r, o.seg || 8, !!o.closed), o.mat, { uv: 1, c: o.at || o.c, rot: o.rot }); }
  torus(o) { return this.geom(new THREE.TorusGeometry(o.r, o.t, o.seg || 10, o.steps || 32, o.arc || Math.PI * 2), o.mat, { c: o.c || o.at, rot: o.rot, uv: 1 }); }
  /** 平面，預設朝 +z。畫作、招牌、文件都用它；貼圖 0–1 */
  plane(o) { const g = new THREE.PlaneGeometry(o.size[0], o.size[1], o.div || 1, o.div || 1), mm = M(o.mat); if (mm.userData.base) { const t = mm.userData.tile, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * o.size[0] / t, uv.getY(i) * o.size[1] / t); } this.target.push(g, mm, this._m(o.c || o.at || [0, 0, 0], o.rot)); return this; }
  /** shape: THREE.Shape 或 [[x,y],…]（位於 xy 平面），沿 +z 擠出 depth */
  extrude(o) { const s = o.shape.getPoints ? o.shape : new THREE.Shape(o.shape.map(p => new THREE.Vector2(p[0], p[1]))); return this.geom(new THREE.ExtrudeGeometry(s, { depth: o.depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2, curveSegments: o.seg || 12, steps: 1 }), o.mat, { c: o.at || o.c, rot: o.rot, uv: 1 }); }
  /** 任意幾何。uv: 'keep' 保留；數字 = 原 uv 乘以多少公尺 */
  geom(g, material, o = {}) {
    const mm = M(material), k = o.uv !== 'keep' && mm.userData.base ? (typeof o.uv === 'number' ? o.uv : 1) / (mm.userData.tile || 1) : 1;
    this.target.push(g, mm, this._m(o.c || o.at || [0, 0, 0], o.rot, o.scale), k);
    if (o.solid) { g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new THREE.Vector3()), cc = b.getCenter(new THREE.Vector3()); this.at(o.c || o.at || [0, 0, 0], o.rot || 0, o.scale || 1)._solid(cc.toArray(), s.toArray(), 0, { surface: o.surface || surfaceOf(mm.name) }); }
    return this;
  }
  /** 只有碰撞、沒有外觀 */
  solid(o) { const [w, h, d] = o.size; this._solid(o.c || [o.at?.[0] || 0, (o.at?.[1] || 0) + h / 2, o.at?.[2] || 0], o.size, o.rot, { surface: o.surface || 'wood', ...o.meta }); return this; }
  /** 此建造器原點的世界座標與 yaw（供燈光、標記點使用） */
  world(p = [0, 0, 0]) { return V(p).applyMatrix4(this.m); }
  yaw() { const e = new THREE.Euler().setFromRotationMatrix(this.m, 'YXZ'); return e.y; }
}
const SURF = { wood: 'wood', planks: 'wood', parquet: 'wood', marble: 'marble', marbleplain: 'marble', checker: 'tile', tile: 'tile', carpet: 'carpet', carpetplain: 'carpet', velvet: 'carpet', fabric: 'carpet', concrete: 'concrete', brick: 'concrete', plaster: 'concrete', plasterworn: 'concrete', asphalt: 'wet', cobble: 'wet', metal: 'metal', brass: 'metal', painted: 'metal', rust: 'metal', corrugated: 'metal', rooftile: 'concrete', sand: 'sand', ice: 'ice' };
export const surfaceOf = name => SURF[String(name).replace('*', '')] || 'wood';
