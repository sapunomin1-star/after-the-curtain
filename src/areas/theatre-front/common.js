// 銀星大戲院前段共用：色票、裝飾藝術線腳、護牆板、柱、燈具、紙張。
import { THREE, G } from '../../puzzles/documents/kit.js';
import { paint, paperBase, hand, handWrap, print } from '../../props/models.js';
import { Zone } from '../../world/kit.js';
import { mat, mergedMaterial } from '../../engine/materials.js';

export { THREE, G, paint, paperBase, hand, handWrap, print };
export const PI = Math.PI, TAU = PI * 2, H2 = 4.5;
/** 房間內緣（牆線往內 .15） */
export const IN = { x: 13.85, s: -7.15, n: -18.85, fn: -14.35, rs: -14.65 };
export const K = {
  cream: ['plaster', { color: '#cfc09c' }], ceil: ['plaster', { color: '#c3b592' }], ceilDark: ['plaster', { color: '#7d6f58' }], teal: ['wallpaper', { color: '#2f655c' }], tealPlain: ['plaster', { color: '#2c5750' }], grey: ['plaster', { color: '#7f8b84' }],
  walnut: ['wood', { color: '#4e2a18' }], walnut2: ['wood', { color: '#693c22' }], ebony: ['wood', { color: '#24130c' }], oak: ['wood', { color: '#7d5230' }],
  gold: ['brass', { color: '#c79a4e' }], bronze: ['brass', { color: '#8a6234' }], gilt: ['plain', { color: '#c9a055', metal: .85, rough: .3 }], black: ['plain', { color: '#131211', rough: .35 }], chrome: ['metal', { color: '#c4c8ca', rough: .16, normal: .12 }],
  marble: ['marble', { color: '#d8c9ae' }], darkMarble: ['marbleplain', { color: '#23403b' }], redMarble: ['marbleplain', { color: '#6a2f28' }], creamMarble: ['marbleplain', { color: '#d6c8ad' }],
  runner: ['carpetplain', { color: '#7e1b20' }], carpet: ['carpet', { color: '#7c2024' }], red: ['velvet', { color: '#7a1c20' }], teal2: ['velvet', { color: '#27524c' }],
  iron: ['metal', { color: '#2f3335' }], steel: ['metal', { color: '#8a8f90' }], green: ['plain', { color: '#4e665d', rough: .5 }], cloth: c => ['fabric', { color: c }], flat: (c, r = .6) => ['plain', { color: c, rough: r }],
};
export const GLOW = '#ffdca4';

/* ───────── 省繪製次數：相近材質併桶、同組燈罩共用、遠處小物不畫 ───────── */
const RGH = [.13, .3, .45, .62, .92], near = (l, v) => l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a), TWO = THREE.DoubleSide, GL = new Map();
/** 粗糙度、金屬度相近的素色件改用同一份材質；玻璃依透明度歸成幾級 */
function simpler(m) {
  const b = m.userData.base; if (!b) return m; const two = m.side === TWO;
  if (b.startsWith('plain{') && !m.transparent && !m.emissive.getHex()) return mergedMaterial(mat('plain', two ? { rough: .6, side: 2 } : m.metalness >= .4 ? { rough: near([.16, .34, .5], m.roughness), metal: .78 } : { rough: near(RGH, m.roughness) }));
  if (b.startsWith('metal{') && !two && !m.transparent) return mergedMaterial(mat('metal', m.roughness < .25 ? { rough: .16, normal: .12 } : { rough: .37, normal: .4 }));
  if (b === 'fabric{}' || b === 'velvet{}') return mergedMaterial(mat(b.slice(0, 6), { side: 2 }));
  const g = /^([tx]glass)/.exec(b); if (g) { const k = g[1] + near([.05, .16, .34, .6, .78], m.opacity) + two; if (!GL.has(k)) GL.set(k, mergedMaterial(m)); return GL.get(k); }
  return m;
}
function fuse(target, share) {
  const out = new Map(); for (const b of target.buckets.values()) {
    if (!b.i.length) continue; const m = share?.get(b.material) || simpler(b.material), q = out.get(m.uuid); if (!q) { b.material = m; out.set(m.uuid, b); continue; }
    const base = q.p.length / 3; for (const k of ['p', 'n', 'u', 'c']) for (const v of b[k]) q[k].push(v); for (const i of b.i) q.i.push(base + i);
  } target.buckets = out;
}
const light = n => { const done = n.done, child = n.child; n.done = function (o) { fuse(this.target); return done.call(this, o); }; n.child = function (...a) { return light(child.apply(this, a)); }; return n; };
/** 建立區域：之後在此區建立的動態節點都會先併桶再成形 */
export function area(def) { const z = new Zone(def), node = z.node; z.node = function (...a) { return light(node.apply(this, a)); }; z.shared = new Map(); return z; }
/** 同一個開關（或沒有開關）的一組燈共用燈罩材質 */
export function share(z, lights) { const l = lights.filter(e => e?.mats?.length), m = l[0]?.mats[0]; if (m) for (const e of l) { for (const x of e.mats) if (x !== m) z.shared.set(x, m); e.mats = [m]; } return lights; }
/** 收尾：併桶、合併成網格 */
export function finish(z) { fuse(z.target, z.shared); z.finish(); return z; }
/** 關著的箱櫃裡的東西不畫（遠處小物由 world/cull.js 統一處理） */
export const thin = (ids, boxes = []) => G.cull.boxes(...boxes);
/** 倒角薄板：正面加四道斜邊，十個三角形。c 為板心，+z 朝外 */
export function panel(B, { c, size: [w, h, d], b = .012, mat, rot = 0 }) {
  const X = w / 2, Y = h / 2, x = X - b, y = Y - b, z0 = -d / 2, z1 = d / 2, P = [], N = [], U = [], q = (n, ...v) => { const l = Math.hypot(...n); for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...v[i]); N.push(n[0] / l, n[1] / l, n[2] / l); U.push(v[i][0], v[i][1]); } };
  const o = [[-X, -Y, z0], [X, -Y, z0], [X, Y, z0], [-X, Y, z0]], f = [[-x, -y, z1], [x, -y, z1], [x, y, z1], [-x, y, z1]]; q([0, 0, 1], ...f); [[0, -d, b], [d, 0, b], [0, d, b], [-d, 0, b]].forEach((n, i) => { const j = (i + 1) % 4; q(n, o[i], o[j], f[j], f[i]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return B.geom(g, mat, { c, rot, uv: 1 });
}

/** 五角星輪廓 */
export function star(r, k = .42, n = 5, rot = 0) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = PI / 2 + rot + i * PI / n, q = i % 2 ? r * k : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }

/** 沿牆的局部建造器：牆面從 a 到 b（[x,z]，皆為牆表面），局部 x 由 0 到 L、+z 朝室內 */
export function along(z, a, b, y = 0) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); return { B: z.at([a[0], y, a[1]], Math.atan2(-dz, dx)), L }; }
const cut = (L, skip) => { let c = 0; const out = []; for (const [a, b] of [...skip].sort((p, q) => p[0] - q[0])) { if (a > c + .02) out.push([c, a]); c = Math.max(c, b); } if (c < L - .02) out.push([c, L]); return out; };

const face = panel;
/** 護牆板：踢腳、凸板、銅線、壓頂。skip:[[起,迄]…] 為門窗處（局部距離） */
export function dado(z, a, b, { y = 0, h = 1.12, skip = [], step = .78, mat = K.walnut, panel = K.walnut2, cap = K.gold, base = K.ebony } = {}) {
  const { B, L } = along(z, a, b, y);
  for (const [p, q] of cut(L, skip)) {
    const w = q - p, c = (p + q) / 2; B.box({ c: [c, h / 2, .012], size: [w, h, .024], mat, skip: ['nz', 'ny'] }); B.box({ c: [c, .085, .022], size: [w, .17, .044], mat: base, skip: ['nz', 'ny'] }); B.box({ c: [c, h + .018, .026], size: [w, .036, .052], mat, skip: ['nz'] }); B.box({ c: [c, h - .05, .028], size: [w, .014, .012], mat: cap, skip: ['nz'] });
    const n = Math.max(1, Math.round(w / step)), s = w / n; for (let i = 0; i < n; i++) { if (s < .3) break; const x = p + (i + .5) * s; face(B, { c: [x, h * .53, .03], size: [s - .16, h - .46, .014], mat: panel }); face(B, { c: [x, h * .53, .042], size: [s - .3, h - .6, .012], mat }); }
  }
}
/** 天花線：三階石膏加一道銅線；cove 給材質時在凹槽放一條暗燈 */
export function cornice(z, a, b, y, { mat = K.cream, cove, d = .2, h = .26, skip = [] } = {}) {
  const { B, L } = along(z, a, b, y);
  for (const [p, q] of cut(L, skip)) { const w = q - p, c = (p + q) / 2; [[1, 0, .34], [.66, .34, .3], [.34, .64, .36]].forEach(([k, t, f]) => B.box({ c: [c, -h * (t + f / 2), d * k / 2], size: [w, h * f, d * k], mat, skip: ['nz'] })); B.box({ c: [c, -h - .012, .01], size: [w, .018, .02], mat: K.gold, skip: ['nz'] }); if (cove) B.box({ c: [c, -h * .3, d * 1.04], size: [w, .03, .03], mat: cove }); }
}
/** 壁柱：深色石材、銅溝線、階梯柱頭 */
export function pilaster(z, at, rot, h, { w = .42, d = .09, mat = K.darkMarble } = {}) {
  const B = z.at(at, rot); B.box({ at: [0, 0, d / 2], size: [w, h, d], mat, skip: ['nz', 'ny'] }); B.box({ at: [0, 0, d / 2 + .012], size: [w + .05, .3, d + .024], mat: K.black, skip: ['nz', 'ny'] }); for (const s of [-1, 0, 1]) B.box({ c: [s * w * .27, h / 2 + .1, d + .003], size: [.012, h - 1.1, .008], mat: K.gold, skip: ['nz'] });
  for (let i = 0; i < 3; i++) B.box({ c: [0, h - .36 + i * .14, d / 2 + .012 + i * .012], size: [w + .04 + i * .05, .1, d + .024 + i * .024], mat: i === 1 ? K.gold : K.cream, skip: ['nz'] });
}
/** 圓柱：墨綠大理石、銅箍、階梯柱頭，柱頭下緣一圈暗燈 */
export function column(z, [x, y, q], h, { r = .27, mat = K.darkMarble, glow } = {}) {
  const B = z.at([x, y, q]); B.box({ at: [0, 0, 0], size: [r * 2.7, .12, r * 2.7], mat: K.black }); B.cyl({ at: [0, .12, 0], r: r * 1.22, r2: r * 1.05, h: .16, seg: 32, mat: K.gold }); B.cyl({ at: [0, .28, 0], r, h: h - .9, seg: 32, mat, open: true });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; B.box({ c: [Math.sin(a) * (r + .002), .28 + (h - .9) / 2, Math.cos(a) * (r + .002)], size: [.012, h - 1.3, .01], rot: a, mat: K.gold, skip: ['nz'] }); }
  for (const e of [.5, h - .86]) B.torus({ c: [0, e, 0], r: r + .006, t: .016, seg: 8, steps: 32, rot: [PI / 2, 0, 0], mat: K.gold });
  [[1.12, .14], [1.32, .13], [1.56, .12], [1.84, .1]].reduce((t, [k, e], i) => { B.cyl({ at: [0, t, 0], r: r * k, h: e, seg: 32, mat: i % 2 ? K.gold : K.cream }); return t + e; }, h - .62); if (glow) B.torus({ c: [0, h - .64, 0], r: r * 1.12, t: .016, seg: 6, steps: 32, rot: [PI / 2, 0, 0], mat: glow }); B.box({ at: [0, h - .13, 0], size: [r * 3.9, .13, r * 3.9], mat: K.cream, skip: ['py'] }); B.solid({ at: [0, 0, 0], size: [r * 1.9, h, r * 1.9], surface: 'marble' });
}
/** 吸頂燈：三圈階梯銅環與乳白玻璃。回傳燈 */
export function ceilingLamp(z, at, { r = .36, intensity = 16, distance = 9, circuit = 'front', color = '#ffd7a0', priority, glow = 1.5, flicker } = {}) {
  const B = z.at(at), m = z.glowMat('#ffe2b4', glow); for (let i = 0; i < 3; i++) B.cyl({ c: [0, -.03 - i * .05, 0], r: r * (1 - i * .2), r2: r * (1.04 - i * .2), h: .04, seg: 32, mat: K.gold }); B.sphere({ c: [0, -.13, 0], r: r * .62, seg: 24, scale: [1, .42, 1], mat: m, from: PI / 2, arc: PI / 2 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; B.box({ c: [Math.sin(a) * r * .84, -.1, Math.cos(a) * r * .84], size: [.018, .12, .05], rot: a, mat: K.gold }); } B.sphere({ c: [0, -.13 - r * .27, 0], r: .022, seg: 12, mat: K.gold });
  return z.light({ at: [at[0], at[1] - .42, at[2]], color, intensity, distance, circuit, mats: [m], priority, flicker });
}
/** 扇形壁燈：乳白玻璃扇葉，局部 +z 朝室內，at＝牆面燈座中心 */
export function fanSconce(z, at, rot, { intensity = 7, distance = 6, circuit = 'front', s = 1, priority, id } = {}) {
  const B = z.at(at, rot, s), m = z.glowMat('#ffe0ac', 1.5); B.box({ c: [0, -.05, .02], size: [.1, .24, .04], mat: K.gold, bevel: .008, seg: 1 }); B.box({ c: [0, -.12, .06], size: [.16, .05, .1], mat: K.gold, bevel: .01, seg: 1 });
  for (let i = -3; i <= 3; i++) { const a = i * .24, L = .3 - Math.abs(i) * .022, b = B.at([0, -.1, .07 - Math.abs(i) * .006], [0, 0, -a]); face(b, { c: [0, L / 2, .004], size: [.052, L, .012], mat: m, b: .006 }); b.box({ c: [.03, L / 2 - .02, .002], size: [.006, L - .02, .02], mat: K.gold }); }
  return z.light({ at: B.world([0, .16, .28]), color: '#ffd09a', intensity, distance, circuit, mats: [m], priority, id });
}
/** 直紋布條、紙張等小物的紙面材質 */
export const sheet = (key, w, h, draw, o) => paint('tf:' + key, w, h, draw, o);
/** 平放在桌上的紙（局部原點在紙心） */
export const flat = (B, w, h, mat, back) => { B.box({ c: [0, 0, 0], size: [w, .0016, h], mat: ['plain', { color: '#d8cbaa' }], skip: ['py'] }); B.plane({ c: [0, .0011, 0], size: [w, h], rot: [-PI / 2, 0, 0], mat }); if (back) B.plane({ c: [0, -.0011, 0], size: [w, h], rot: [PI / 2, 0, 0], mat: back }); };
/** 貼牆的紙或框：局部 +z 朝外 */
export const pinned = (B, w, h, mat, { frame, t = .006 } = {}) => { if (frame) { B.box({ c: [0, 0, .008], size: [w + .05, h + .05, .016], mat: frame, bevel: .004, seg: 1 }); B.plane({ c: [0, 0, .0168], size: [w, h], mat }); } else { B.box({ c: [0, 0, t / 2], size: [w, h, t], mat: ['plain', { color: '#d8cbaa' }], skip: ['pz', 'nz'] }); B.plane({ c: [0, 0, t + .0004], size: [w, h], mat }); } };
/** 銅／漆牌 */
export function plate(key, lines, { w = 640, h = 200, bg = '#2a1a10', fg = '#e6c98c', border = true, glow = 0, rough = .4, metal = .3 } = {}) {
  return paint('tfp:' + key, w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (border) { x.strokeStyle = fg; x.lineWidth = Math.max(2, H * .02); x.strokeRect(H * .07, H * .07, W - H * .14, H - H * .14); } lines.forEach(([t, y, s, o = {}]) => print(x, t, (o.x ?? .5) * W, y * H, s, { c: o.c || fg, w: o.w || 700, ls: o.ls || 0, f: o.f, a: o.a })); }, { rough, metal, glow });
}
/** 外側看進來時，目標區域未顯示就補一面透光的板子 */
export function backdrop(z, when, build) { const n = z.node([0, 0, 0], 0, { body: 'none' }); build(n); n.done({ cast: false }); Object.defineProperty(n.obj, 'visible', { get: () => !G.world.isVisible(when), set() { }, configurable: true }); return n; }

/** 南、西、東三面外牆的開口。室內牆與外殼照同一份清單開洞。side：s 南牆 z=-7、w 西牆 x=-14、e 東牆 x=14；c 為開口中心 */
export const WINDOWS = [
  { id: 'door', zone: 'lobby', side: 's', c: [0, 1.56, -7], w: 2.6, h: 3.12 }, ...[-2.35, 2.35].map(x => ({ id: 'sidelight', zone: 'lobby', side: 's', c: [x, 1.735, -7], w: 1.5, h: 2.77 })),
  ...[-12.7, -9.4, -6.6, -3, 0, 3, 6.6, 9.4, 12.7].map(x => ({ id: 'gallery', zone: 'foyer', side: 's', c: [x, 6.4, -7], w: 1.5, h: 2.5 })),
  { id: 'landing', zone: 'foyer', side: 'e', c: [14, 6.4, -10.6], w: 1.4, h: 2.3 }, { id: 'landing', zone: 'foyer', side: 'w', c: [-14, 6.4, -10.6], w: 1.4, h: 2.3 },
  { id: 'monitor', zone: 'cctv', side: 'w', c: [-14, 6.25, -16.2], w: 1.2, h: 1.3 }, { id: 'photo', zone: 'booth', side: 'e', c: [14, 6.3, -16.5], w: 2.2, h: 1.5 },
];
/** 換成 zone.wall 的 openings。from 為牆起點座標（南牆 x、東西牆 z），y0 為牆底 */
export const holes = (side, zone, from, y0) => WINDOWS.filter(o => o.side === side && (!zone || o.zone === zone)).map(o => ({ at: (side === 's' ? o.c[0] : o.c[2]) - from, w: o.w, h: o.h, y: +(o.c[1] - o.h / 2 - y0).toFixed(3) }));

/* ───────── 散在各處的節目單、名片、便條 ───────── */
const paperPair = (key, w, h, front, back) => { const k = 900 / Math.max(w, h), a = sheet(key + 'f', Math.round(w * k), Math.round(h * k), front), b = sheet(key + 'b', Math.round(w * k), Math.round(h * k), back); return B => flat(B, w, h, a, b); };
export const programme = paperPair('prog', .148, .21, (x, w, h) => {
  paperBase(x, w, h, { c: '#e9dcb8', seed: 4 }); x.fillStyle = '#1f4a4a'; x.fillRect(w * .07, h * .05, w * .86, h * .52); x.fillStyle = '#d9a65a'; x.beginPath(); x.arc(w * .64, h * .24, w * .13, 0, 7); x.fill(); x.strokeStyle = '#e9dcb8'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); for (let u = 0; u <= 40; u++) x.lineTo(w * (.07 + .86 * u / 40), h * (.38 + i * .02) + Math.sin(u * .5 + i) * 4); x.stroke(); }
  print(x, '潮汐以南', w / 2, h * .66, w * .15, { w: 800, c: '#7a221c', ls: 6 }); print(x, '首映特刊', w / 2, h * .745, w * .062, { ls: 14, c: '#2b2520' }); print(x, '銀星大戲院　一九六八年十一月十六日', w / 2, h * .88, w * .038, { c: '#5b4a34' }); print(x, '非賣品', w / 2, h * .93, w * .032, { c: '#5b4a34' });
}, (x, w, h) => {
  paperBase(x, w, h, { c: '#e6d8b2', seed: 9 }); print(x, '演職員', w / 2, h * .08, w * .07, { c: '#7a221c', ls: 20 }); [['導　演', '高啟明'], ['製片人', '高啟明'], ['女主角', '沈月白'], ['場　記', '葉　晴'], ['放　映', '陸　川'], ['歌　唱', '江曼妮'], ['沖　印', '南洋影業']].forEach(([a, b], i) => { print(x, a, w * .16, h * (.17 + i * .065), w * .05, { a: 'left' }); print(x, b, w * .84, h * (.17 + i * .065), w * .055, { a: 'right', w: 700 }); });
  x.strokeStyle = 'rgba(90,60,40,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * .12, h * .65); x.lineTo(w * .88, h * .65); x.stroke(); ['全片七卷。第六卷映畢，', '休息十分鐘，女主角登台致意。', '第七卷於致意後接映。'].forEach((s, i) => print(x, s, w / 2, h * (.71 + i * .05), w * .044)); print(x, '場內請勿吸菸、攝影、嗑瓜子', w / 2, h * .92, w * .036, { c: '#7a221c' });
});
export const zhaoCard = paperPair('zhaocard', .09, .055, (x, w, h) => { paperBase(x, w, h, { c: '#ece4cf', seed: 2 }); print(x, '霧港晚報', w * .08, h * .2, h * .13, { a: 'left', c: '#7a221c', w: 800 }); print(x, '攝影記者', w * .08, h * .5, h * .1, { a: 'left' }); print(x, '趙子衡', w * .56, h * .52, h * .26, { w: 800, ls: 10 }); print(x, '採訪組　夜間不接電話', w * .92, h * .86, h * .08, { a: 'right', c: '#5b4a34' }); },
  (x, w, h) => { paperBase(x, w, h, { c: '#e8dfc8', seed: 7 }); hand(x, '海燕 203', w * .14, h * .42, h * .24, { c: '#22324e' }); hand(x, '沖片中，請先敲門', w * .14, h * .74, h * .13, { c: '#22324e' }); });
/** 花籃：竹架、花團、兩條賀聯 */
export function flowerStand(z, at, rot, { to = '首映誌慶', from = '南洋影業公司　敬賀', seed = 1, h = 1.55 } = {}) {
  const B = z.at(at, rot), r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(seed * 977 + 13), C = [['#b8332b', '#d9b54a', '#efe6d2'], ['#c9743a', '#efe6d2', '#a02a48'], ['#d9b54a', '#efe6d2', '#c2506a']][seed % 3];
  for (const a of [-.5, PI / 3 * 2 - .5, PI / 3 * 4 - .5]) B.cyl({ c: [Math.sin(a) * .16, h * .36, Math.cos(a) * .16], r: .012, h: h * .76, seg: 6, rot: [Math.cos(a) * -.17, 0, Math.sin(a) * .17], mat: K.oak }); B.lathe({ at: [0, h * .62, 0], seg: 20, points: [[.001, 0], [.13, .01], [.2, .14], [.22, .22]], mat: ['wood', { color: '#9a7440', side: 2 }] });
  for (let i = 0; i < 46; i++) { const a = r() * TAU, e = r(), R = .32 * Math.sqrt(e), y = h * .62 + .24 + (1 - e) * .24 + r() * .04; B.sphere({ c: [Math.sin(a) * R, y, Math.cos(a) * R], r: .035 + r() * .025, seg: 6, rings: 4, scale: [1, .7, 1], mat: ['plain', { color: C[Math.floor(r() * 3)], rough: .8 }] }); } for (let i = 0; i < 16; i++) { const a = i * TAU / 16; B.box({ c: [Math.sin(a) * .33, h * .62 + .22, Math.cos(a) * .33], size: [.07, .006, .2], rot: [.35, a, 0], mat: ['plain', { color: '#33502f', side: 2 }] }); }
  const rib = (t, k) => sheet('rib' + t, 120, 900, (x, w, H) => { x.fillStyle = '#a3241f'; x.fillRect(0, 0, w, H); x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 9; i++) x.fillRect(i * 14, 0, 4, H); { const n = [...t].length, q = Math.min(84, 820 / n); print(x, t, w / 2, (H - q * (n - 1)) / 2, q * .82, { v: true, ls: q * .18, c: '#f0d48a', w: 800 }); } }, { side: 2 }); for (const [s, t] of [[-1, to], [1, from]]) B.plane({ c: [s * .13, h * .43, .27], size: [.1, .8], rot: [-.1, s * .12, s * .03], mat: rib(t) });
  B.solid({ at: [0, 0, 0], size: [.42, h * .9, .42] });
}
