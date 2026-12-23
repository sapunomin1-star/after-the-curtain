// 室外／劇院／工業道具共用工具：放置、曲面、燈暈、動畫登錄、招牌字、接地陰影。
import * as THREE from 'three';
import { G, clamp, damp, smooth, rng, hash } from '../../core/g.js';
import { M, quat } from '../../world/builder.js';
import { drawTexture, FONT, ownMat, artTexture } from '../../engine/materials.js';
import { paint, paperBase, print, hand, rule, frame, disc, poly, grain, starPath, glyph, glyphShapes, text3d, layer } from '../models.js';
export { THREE, G, clamp, damp, smooth, rng, hash, M, quat, drawTexture, FONT, ownMat, artTexture, paint, paperBase, print, hand, rule, frame, disc, poly, grain, starPath, glyph, glyphShapes, text3d, layer };
export const PI = Math.PI, TAU = PI * 2, UP = [-PI / 2, 0, 0], DOWN = [PI / 2, 0, PI];
export const { sin, cos, abs, min, max, hypot, floor, ceil, round, sqrt } = Math;

/* ───────── 色票：同配方只換顏色會合併成一次繪製 ───────── */
export const pl = (color, rough, metal) => ['plain', { color, ...(rough !== undefined && { rough }), ...(metal !== undefined && { metal }) }];
export const enamel = c => pl(c, .28), matte = c => pl(c, .9), semi = c => pl(c, .55);
export const chrome = pl('#dfe3e5', .14, .92), steel = pl('#8f9597', .36, .8), iron = c => ['painted', { color: c || '#2b3532' }], black = pl('#17181a', .55), rubber = pl('#161617', .9), hoop = pl('#3b3530', .55, .55);
/** 烤漆鐵件：電話亭、店面、書報攤等近看會很乾淨的大面 */
export const paintwork = c => pl(c, .42);
/** 上漆木作：看得到木紋 */
export const paintwood = c => ['wood', { color: c, rough: .5 }];
export const wood = c => ['wood', { color: c || '#5a3520' }], planks = c => ['planks', { color: c || '#6b4a30' }], brass = 'brass';
const TG = new Map();
/** 有色玻璃：全部合併成一次繪製 */
export function glass(color = '#9fb8bb', opacity = .22, side = 2) { const k = color + opacity + side; if (TG.has(k)) return TG.get(k); const m = new THREE.MeshStandardMaterial({ color, roughness: .05, transparent: true, opacity, envMapIntensity: 1.7, side: side === 2 ? THREE.DoubleSide : THREE.FrontSide, depthWrite: false }); m.name = 'glass'; m.userData = { base: 'xglass' + opacity + side, tint: new THREE.Color(color), tile: 1, shared: true }; TG.set(k, m); return m; }

/* ───────── 放置 ───────── */
/** 每個道具開頭呼叫。B 為局部建造器；W(p) 世界座標；yaw 世界朝向 */
export function place(z, o = {}) { const B = z.at(o.at || [0, 0, 0], o.rot || 0), yaw = B.yaw(); return { z, o, B, yaw, W: p => B.world(p), node: (p, r = 0, opt) => z.node(B.world(p), Array.isArray(r) ? quat(yaw).multiply(quat(r)) : yaw + r, opt), rot: r => Array.isArray(r) ? quat(yaw).multiply(quat(r)) : yaw + (r || 0), dir: d => new THREE.Vector3(...d).applyQuaternion(quat(yaw)) }; }
export const at3 = n => (n.obj || n).getWorldPosition(new THREE.Vector3());
export const sfx = (name, at, vol = 1, rate) => G.audio?.sfx?.(name, { at: at?.obj ? at3(at) : at, vol, rate });
export const saved = (id, d) => { const v = id ? G.state.S.obj[id] : undefined; return v === undefined ? d : v; };

/* ───────── 動畫：只在該區看得見時更新 ───────── */
const ANIM = new Map(); let hooked = false, clock = 0;
export function anim(z, fn) { if (!hooked) { hooked = true; G.updaters.add(dt => { clock += dt; for (const [id, set] of ANIM) if (G.world.isVisible(id)) for (const f of set) f(dt, clock); }); } let s = ANIM.get(z.id); if (!s) ANIM.set(z.id, s = new Set()); s.add(fn); return () => s.delete(fn); }

/* ───────── 曲面 ───────── */
/** f(u,v)∈[0,1]² → [x,y,z]。uw、vh 為 uv 尺度（公尺）；flip 反轉正面；close 讓 u 首尾法線接合 */
export function surf(f, nu, nv, { uw = 1, vh = 1, flip, close, u0 = 0, u1 = 1, v0 = 0, v1 = 1 } = {}) {
  const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + (u1 - u0) * i / nu, v = v0 + (v1 - v0) * j / nv; P.push(...f(u, v)); U.push(u * uw, v * vh); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  if (close) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
export const sheet = (B, f, nu, nv, m, o = {}) => B.geom(surf(f, nu, nv, o), m, { ...o, uv: o.keep ? 'keep' : 1 });
/** 兩點之間的方棍 */
export function strut(B, p, q, w, d, m, o = {}) { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), v = b.clone().sub(a), L = v.length(), r = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); if (o.up) { const X = new THREE.Vector3(1, 0, 0).applyQuaternion(r), t = new THREE.Vector3(...o.up).addScaledVector(v, -new THREE.Vector3(...o.up).dot(v)).normalize(); r.premultiply(new THREE.Quaternion().setFromUnitVectors(X, t)); } B.box({ c: a.add(b).multiplyScalar(.5).toArray(), size: [w, L + (o.ext || 0), d], rot: r, mat: m, bevel: o.bevel, solid: o.solid }); return B; }
/** 兩點之間的圓棍 */
export function rod(B, p, q, r, m, seg = 8, r2) { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), v = b.clone().sub(a), L = v.length(); B.cyl({ c: a.add(b).multiplyScalar(.5).toArray(), r, r2, h: L, seg, mat: m, rot: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()) }); return B; }
/** 沿折線走的細管（轉角斜接），燈管、把手用。closed 為封閉 */
export function polyTube(pts, r, seg = 4, closed) {
  const n = pts.length, P = [], N = [], I = [], p = pts.map(a => new THREE.Vector3(...a)), T = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(); let ref = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < n; i++) { const pr = p[closed ? (i + n - 1) % n : max(0, i - 1)], nx = p[closed ? (i + 1) % n : min(n - 1, i + 1)]; a.copy(p[i]).sub(pr); b.copy(nx).sub(p[i]); if (!a.lengthSq()) a.copy(b); if (!b.lengthSq()) b.copy(a); a.normalize(); b.normalize(); T.copy(a).add(b); if (T.lengthSq() < 1e-6) T.copy(a); T.normalize(); const k = min(1.6, 1 / max(.5, sqrt((1 + a.dot(b)) / 2))); if (abs(T.dot(ref)) > .95) ref = new THREE.Vector3(1, 0, 0); side.crossVectors(ref, T).normalize(); up.crossVectors(T, side).normalize(); for (let s = 0; s < seg; s++) { const t = s / seg * TAU, x = cos(t), y = sin(t); P.push(p[i].x + (side.x * x * k + up.x * y) * r, p[i].y + (side.y * x * k + up.y * y) * r, p[i].z + (side.z * x * k + up.z * y) * r); N.push(side.x * x + up.x * y, side.y * x + up.y * y, side.z * x + up.z * y); } }
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let s = 0; s < seg; s++) { const j = (i + 1) % n, t = (s + 1) % seg, A = i * seg + s, B = i * seg + t, C = j * seg + s, D = j * seg + t; I.push(A, C, B, B, C, D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g;
}
/** 從矩形挖掉數個洞，回傳剩下的矩形 [x0,y0,x1,y1] */
export function cutRects(rect, holes) { let parts = [rect]; for (const h of holes) parts = parts.flatMap(([a, b, c, d]) => { const x0 = max(a, h[0]), y0 = max(b, h[1]), x1 = min(c, h[2]), y1 = min(d, h[3]); if (x0 >= x1 - 1e-4 || y0 >= y1 - 1e-4) return [[a, b, c, d]]; return [[a, b, c, y0], [a, y1, c, d], [a, y0, x0, y1], [x1, y0, c, y1]].filter(r => r[2] - r[0] > .001 && r[3] - r[1] > .001); }); return parts; }
/** 朝 +z 的整面牆皮：rects 為 [x0,y0,x1,y1]，uv 連續 */
export function skin(B, rects, z, m) { const t = M(m).userData.tile || 1, P = [], N = [], U = [], I = []; for (const [a, b, c, d] of rects) { const o = P.length / 3; for (const [x, y] of [[a, b], [c, b], [a, d], [c, d]]) { P.push(x, y, z); N.push(0, 0, 1); U.push(x / t, y / t); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); B.geom(g, m, { uv: 'keep' }); }
/** 洞的四個內側面，深 d（往 −z） */
export function reveal(B, [a, b, c, d], z, dep, m) { const q = (A, w, h, r) => B.plane({ c: A, size: [w, h], rot: r, mat: m }); const k = z - dep / 2; q([a, (b + d) / 2, k], dep, d - b, [0, PI / 2, 0]); q([c, (b + d) / 2, k], dep, d - b, [0, -PI / 2, 0]); q([(a + c) / 2, b, k], c - a, dep, [-PI / 2, 0, 0]); q([(a + c) / 2, d, k], c - a, dep, [PI / 2, 0, 0]); }

/* ───────── 光暈與接地陰影 ───────── */
let RAD; const radial = () => RAD ||= drawTexture(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.35, 'rgba(255,255,255,.17)'); g.addColorStop(.7, 'rgba(255,255,255,.035)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.fillStyle = g; x.fillRect(0, 0, w, w); });
const additive = (color, k, map) => { const m = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(color).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); m.name = 'halo'; return m; };
const PG = new THREE.PlaneGeometry(1, 1), bbQ = new THREE.Quaternion(), bbP = new THREE.Vector3(), bbS = new THREE.Vector3();
/** 永遠面向鏡頭的片（燈暈、煙）。回傳 mesh */
export function billboard(parent, p, size, m, { pull = .12, order = 4 } = {}) { const q = new THREE.Mesh(PG, m); q.position.set(...(p.isVector3 ? p.toArray() : p)); q.scale.set(size, size, 1); q.renderOrder = order; q.castShadow = q.receiveShadow = false; q.frustumCulled = true; q.onBeforeRender = (r, s, cam) => { q.parent.updateWorldMatrix(true, false); bbP.copy(q.position).applyMatrix4(q.parent.matrixWorld); bbS.copy(cam.position).sub(bbP); const d = bbS.length() || 1; bbP.addScaledVector(bbS, min(pull, d * .3) / d); cam.getWorldQuaternion(bbQ); q.matrixWorld.compose(bbP, bbQ, bbS.set(q.scale.x, q.scale.y, 1)); }; (parent.obj || parent.group || parent).add(q); return q; }
/** 雨霧裡的燈暈。回傳材質，請放進 light({mats}) */
export function halo(z, p, size, color, k = .5) { const m = additive(color, k, radial()); billboard(z, p, size, m); return m; }
/** 濕地上的倒影光斑：平貼地面的拉長光暈 */
export function wetGlow(z, p, w, d, color, k = .22, yaw = 0) { const m = additive(color, k, radial()), q = new THREE.Mesh(PG, m); q.position.set(...(p.isVector3 ? p.toArray() : p)); q.rotation.set(-PI / 2, 0, yaw); q.scale.set(w, d, 1); q.renderOrder = 3; z.group.add(q); return m; }
let REF; const refl = () => REF ||= drawTexture(128, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { const t = i / 63 * 2 - 1, a = Math.exp(-t * t * 5) * (.5 + .5 * Math.sin(i * 1.7) * Math.sin(i * .61 + 1)), k = w * (.2 + .22 * (1 - abs(t))) * (1 + .3 * Math.sin(i * 2.9)), g = x.createLinearGradient(w / 2 - k, 0, w / 2 + k, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, i * 4, w, 4.5); } });
/** 水面上拉長、被漣漪切碎的燈光倒影 */
export function reflection(z, p, w, d, color, k = .5, yaw = 0) { const m = wetGlow(z, p, w, d, color, k, yaw); m.map = refl(); return m; }
let DRIP; export const drip = () => DRIP ||= paint('x:drip', 128, 256, (x, w, h) => { const r = rng(12); for (let i = 0; i < 26; i++) { const X = 6 + r() * (w - 12), L = h * (.25 + r() * .7), g = x.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(38,34,26,${.16 + r() * .3})`); g.addColorStop(1, 'rgba(38,34,26,0)'); x.fillStyle = g; x.fillRect(X, 0, 1.5 + r() * 7, L); } const g = x.createLinearGradient(0, 0, 0, h * .4); g.addColorStop(0, 'rgba(30,28,22,.5)'); g.addColorStop(1, 'rgba(30,28,22,0)'); x.fillStyle = g; x.fillRect(4, 0, w - 8, h * .4); }, { blend: true, rough: .9 });
export { additive, radial };
let AO; const aoMat = () => AO ||= (() => { const m = new THREE.MeshBasicMaterial({ map: drawTexture(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.55, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.name = 'ao'; return m; })();
/** 物件貼地的柔和陰影（整區合併成一次繪製） */
export const ao = (B, w, d, c = [0, 0], y = .007) => B.plane({ c: [c[0], y, c[1]], size: [w * 1.3, d * 1.3], rot: UP, mat: aoMat() });

/* ───────── 招牌字 ───────── */
/** 半透明貼字（印在箱子、車門、招牌上）。draw 用透明底 */
export const decal = (key, w, h, draw, o = {}) => paint('x:' + key, w, h, draw, { blend: true, rough: .6, ...o });
/** 畫在板子上的漆字招牌材質 */
export function signMat(text, { w = 2, h = .6, bg = '#24423f', color = '#efe2bd', sub, vertical, border = true, font = 'serif', glow = 0, worn = 1, art } = {}) {
  const R = min(1024, 420 / min(w, h) * max(w, h)), cw = round(w > h ? R : R * w / h), ch = round(w > h ? R * h / w : R);
  return paint('sg:' + [text, w, h, bg, color, sub, vertical, border, font, glow, worn].join('|'), cw, ch, (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); const s = min(W, H); if (border) { frame(x, s * .05, s * .05, W - s * .1, H - s * .1, color, s * .018); frame(x, s * .085, s * .085, W - s * .17, H - s * .17, color, s * .006); }
    art?.(x, W, H); const n = [...text].length; if (text) { if (vertical) { const top = sub ? .8 : .9, z = min(W * .68, H * top / (n * 1.06)); print(x, text, W / 2, H * .05 + z * .53 + (H * top - n * z * 1.04) / 2, z, { c: color, w: 800, f: font, v: true, ls: z * .04 }); if (sub) print(x, sub, W / 2, H * .92, min(W * .2, W * .8 / [...sub].length), { c: color, f: 'serif' }); } else { const z = min(H * (sub ? .52 : .66), W * .88 / n); print(x, text, W / 2, H * (sub ? .42 : .52), z, { c: color, w: 800, f: font, ls: max(0, min(z * .3, (W * .86 - n * z) / n)) }); if (sub) print(x, sub, W / 2, H * .8, min(H * .16, W * .8 / [...sub].length), { c: color, ls: 2 }); } }
    if (worn) { const r = rng(hash(text + bg)); x.globalAlpha = .5; for (let i = 0; i < 60 * worn; i++) { x.fillStyle = r() > .6 ? 'rgba(30,20,12,.35)' : bg; const a = r() * W, b = r() * H; x.fillRect(a, b, 1 + r() * 5, 1 + r() * (r() > .8 ? 26 : 4)); } x.globalAlpha = 1; const g = x.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(20,14,8,0)'); g.addColorStop(1, 'rgba(20,14,8,.35)'); x.fillStyle = g; x.fillRect(0, 0, W, H); grain(x, W, H, .16); }
  }, { rough: .6, glow });
}
/** 把單一燈光的亮度乘上 k（閃爍用） */
/** 門扇掃到玩家時把人輕輕推開（門不會因為人站在前面就打不開、關不上）。angle＝全開角度，繞 +y。
    直接移動位置：人貼著門時，角色控制器在接觸層內不會給位移 */
export function yields(z, { op, node }, angle) {
  const c = new THREE.Vector3(), to = { x: 0, y: 0, z: 0 };
  anim(z, dt => {
    const p = G.player; if (!op.stuck || !p || p.tween || p.seat) return;
    node.obj.getWorldPosition(c); const x = p.pos.x - c.x, q = p.pos.z - c.z, L = hypot(x, q) || 1, e = node.obj.matrixWorld.elements, w = Math.sign(angle * (op.goal - op.amount)) || 1;
    const s = (e[8] * x + e[10] * q) * (e[0] * x + e[2] * q) * w > 0 ? -w : w, k = min(dt, .05) * 1.3 / L;      // 站在門後就往門的反方向退
    for (const [a, b] of [[s * q + x * .7, -s * x + q * .7], [x, q], [s * q, -s * x]]) { to.x = p.pos.x + a * k; to.y = p.pos.y + .08; to.z = p.pos.z + b * k; if (!G.physics.capsuleFree(to, p.height - .12, .21, p.body)) continue; p.pos.x = to.x; p.pos.z = to.z; return; }
  });
  return { op, node };
}
export const setLevel = (l, k) => { if (abs(l.level - k) < .015) return; l.level = k; G.lights.refresh(l); };
