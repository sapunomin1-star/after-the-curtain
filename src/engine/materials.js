// 程序生成的 PBR 材質庫：顏色、法線、粗糙度全部在本機以雜訊合成（配方在 recipes.js），不使用任何背景圖片。
// 所有配方的貼圖疊成兩個貼圖陣列，粗糙度、金屬度等寫進頂點屬性，因此不同材質的幾何可以合併成一次繪製（AtlasMaterial）。
import * as THREE from 'three';
import { R, bakeRaw } from './recipes.js';
import { offload } from './offload.js';

export const MATERIAL_NAMES = Object.keys(R);
/* 亮度正規化倍率：gainOf(配方, 512 邊長的結果)，改動配方時要重算 */
const GAIN = { plaster: 1.38, plasterworn: 1.8262, wallpaper: 2.0862, wood: 2.0862, planks: 2.0847, parquet: 2.1033, marble: 2.5089, marbleplain: 1.826, checker: 3.4, tile: 1.5775, carpet: 1.4963, carpetplain: 1.8343, velvet: 1.3286, fabric: 1.4049, leather: 1.6097, brick: 2.2841, concrete: 1.501, asphalt: 2.6415, cobble: 3.1752, metal: 1.3188, brass: 1.2604, painted: 1.3208, rust: 2.1307, corrugated: 1.6683, rooftile: 2.9723, paper: 1.1744, books: 1.7, sand: 1.3101, ice: 1.4627, plain: 1.1746 };

/* ───────── 貼圖陣列 ───────── */
const MAX = 512, texCache = new Map(), raw = new Map(), sizeOf = name => Math.max(32, Math.round(R[name].size * texScale));
let anisotropy = 4, texScale = 1, baking = null;
const atlas = { c: { value: null }, n: { value: null } };
/** 開機時呼叫：設定貼圖品質，並開始在背景計算全部配方 */
export function configureTextures({ aniso = 4, scale = 1 } = {}) {
  anisotropy = aniso; texScale = scale; const S = Math.round(MAX * scale), D = MATERIAL_NAMES.length, make = srgb => { const t = new THREE.DataArrayTexture(new Uint8Array(S * S * 4 * D), S, S, D); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = anisotropy; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  atlas.c.value = make(true); atlas.n.value = make(false);
  /* 小貼圖重複鋪滿一層；列的順序顛倒，與畫布貼圖上傳時的翻轉一致 */
  const place = (name, layer, r) => { const n = sizeOf(name), row = n * 4, base = layer * S * S * 4; for (const [src, t] of [[r.col, atlas.c.value], [r.nor, atlas.n.value]]) { const d = t.image.data; for (let y = 0; y < S; y++) { const s = src.subarray((n - 1 - y % n) * row, (n - y % n) * row), at = base + y * S * 4; for (let x = 0; x < S; x += n) d.set(s, at + x * 4); } } };
  const order = MATERIAL_NAMES.map((name, i) => [name, i]).sort((a, b) => R[b[0]].size - R[a[0]].size);
  baking = Promise.all(order.map(async ([name, i]) => { const r = await offload('mat', { name, n: sizeOf(name) }) || bakeRaw(name, sizeOf(name)); raw.set(name, r); place(name, i, r); }));
}
/** 等貼圖算完並上傳顯示卡；第一次繪圖前呼叫 */
export async function texturesReady(renderer) { await baking; for (const u of [atlas.c, atlas.n]) { const t = u.value; if (!t?.image.data) continue; t.needsUpdate = true; renderer.initTexture(t); t.image.data = null; } raw.clear(); }

const PARS = `uniform highp sampler2DArray atlasC,atlasN; varying vec4 vAt; varying vec2 vAtUv;
mat3 atlasFrame(vec3 e,vec3 N,vec2 uv){ vec3 q0=dFdx(e),q1=dFdy(e); vec2 a=dFdx(uv),b=dFdy(uv); vec3 u=cross(q1,N),v=cross(N,q0),T=u*a.x+v*b.x,B=u*a.y+v*b.y; float d=max(dot(T,T),dot(B,B)); return mat3(T*(d==0.?0.:inversesqrt(d)),B*(d==0.?0.:inversesqrt(d)),N); }`;
const swap = (s, list) => { for (const [k, v] of list) s = s.replace(`#include <${k}>`, v); return s; };
/** 合併網格共用的材質：依頂點屬性 at（層、粗糙度、金屬度、法線強度）取用貼圖陣列 */
export class AtlasMaterial extends THREE.MeshStandardMaterial {
  get isAtlas() { return true; }
  onBeforeCompile(s) {
    s.uniforms.atlasC = atlas.c; s.uniforms.atlasN = atlas.n;
    s.vertexShader = swap(s.vertexShader, [['common', '#include <common>\nattribute vec4 at; varying vec4 vAt; varying vec2 vAtUv;'], ['uv_vertex', '#include <uv_vertex>\nvAt=vec4(at.x*255.,at.y,at.z,at.w*4.); vAtUv=uv;']]);
    s.fragmentShader = swap(s.fragmentShader, [['common', '#include <common>\n' + PARS], ['map_fragment', 'vec4 atlasT=texture(atlasC,vec3(vAtUv,vAt.x)); diffuseColor.rgb*=atlasT.rgb;'], ['roughnessmap_fragment', 'float roughnessFactor=vAt.y*atlasT.a;'], ['metalnessmap_fragment', 'float metalnessFactor=vAt.z;'],
      ['normal_fragment_maps', 'mat3 atlasM=atlasFrame(-vViewPosition,normal,vAtUv);\n#ifdef DOUBLE_SIDED\natlasM[0]*=faceDirection; atlasM[1]*=faceDirection;\n#endif\nvec3 mapN=texture(atlasN,vec3(vAtUv,vAt.x)).xyz*2.-1.; mapN.xy*=vAt.w; normal=normalize(atlasM*mapN);']]);
  }
  customProgramCacheKey() { return 'atlas'; }
}
/* 直接使用（沒有經過建造器）的材質才需要的單張貼圖：上傳時才作畫 */
function single(name) {
  if (texCache.has(name)) return texCache.get(name);
  const make = (pick, srgb) => { const n = sizeOf(name), t = new THREE.CanvasTexture({ width: n, height: n }); let c = null; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anisotropy; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    const paint = () => { let r = raw.get(name); if (!r) { r = bakeRaw(name, n); raw.set(name, r); setTimeout(() => raw.delete(name), 3000); } const d = new Uint8ClampedArray(n * n * 4); pick(r, d); c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(d, n, n), 0, 0); return c; };
    Object.defineProperty(t.source, 'data', { configurable: true, get: () => c || paint(), set: v => { c = v; } }); t.onUpdate = () => { c = null; }; return t; };
  const out = { map: make((r, d) => { d.set(r.col); for (let i = 3; i < d.length; i += 4) d[i] = 255; }, true), normalMap: make((r, d) => d.set(r.nor)), roughnessMap: make((r, d) => { for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 2] = d[i + 3] = 255; d[i + 1] = r.col[i + 3]; } }), recipe: R[name], gain: GAIN[name] };
  texCache.set(name, out); return out;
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
    if (!R[name]) throw new Error('未知材質：' + name); const t = single(name), r = t.recipe;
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
    m.userData.layer = MATERIAL_NAMES.indexOf(name); m.userData.rep = MAX / r.size;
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
/** 供合併後的網格使用：白底＋頂點色。有配方的材質只剩透明度、發光與單雙面會分開 */
export function mergedMaterial(m) {
  const u = m.userData; if (!u.base) return m; const glow = m.emissive?.getHex() ? m.emissive.getHexString() + m.emissiveIntensity : '', key = u.layer === undefined ? u.base : `atlas|${m.side}|${m.transparent ? m.opacity : ''}|${glow}`;
  if (!vcCache.has(key)) {
    let c; if (u.layer === undefined) c = m.clone(); else { c = new AtlasMaterial({ side: m.side, transparent: m.transparent, opacity: m.opacity }); c.userData = { shared: true, tile: 1 }; if (glow) { c.emissive.copy(m.emissive); c.emissiveIntensity = m.emissiveIntensity; } }
    c.color.setScalar(TINT); c.vertexColors = true; c.name = (u.layer === undefined ? m.name : 'atlas') + '*'; vcCache.set(key, c);
  }
  return vcCache.get(key);
}
/** 材質寫進頂點屬性的四個位元組：層、粗糙度、金屬度、法線強度 */
export const atlasBytes = m => { const b = v => Math.round(Math.max(0, Math.min(1, v)) * 255); return [m.userData.layer, b(m.roughness), b(m.metalness), b(m.normalScale.x / 4)]; };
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
