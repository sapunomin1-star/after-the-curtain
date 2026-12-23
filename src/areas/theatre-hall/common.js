// 觀眾席與舞台模組共用：地板坡度、布料、節目單、補間與小零件。
import * as THREE from 'three';
import { G, smooth, rng } from '../../core/g.js';
import { Zone, ownMat, M } from '../../world/kit.js';
import { Openable } from '../../world/objects.js';
import { ZONES, STAIRS } from '../../world/layout.js';
import { drawTexture, pictureMat, FONT } from '../../engine/materials.js';
import { I, umbrella, fedora, garment, bouquet, ware, labelMat } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { MODELS, paint, paperBase, print, hand, rule, frame, starPath, grain } from '../../props/models.js';
import { surf, rod, polyTube, halo, additive, anim, ao, text3d } from '../../props/exterior/core.js';
export { THREE, G, smooth, rng, Zone, ownMat, M, Openable, ZONES, STAIRS, drawTexture, pictureMat, FONT, I, X, MODELS, paint, paperBase, print, hand, rule, frame, starPath, grain, surf, rod, polyTube, halo, additive, anim, ao, text3d, umbrella, fedora, garment, bouquet, ware, labelMat };
export const PI = Math.PI, H2 = PI / 2, TAU = PI * 2, { sin, cos, abs, min, max, hypot } = Math;

/* ───────── 色票 ───────── */
export const gilt = ['metal', { color: '#b58a45', rough: .36, normal: .3 }], walnut = ['wood', { color: '#4a2a1a' }], dark = ['wood', { color: '#2f1c13' }], cream = ['plaster', { color: '#a8936c' }], umber = ['plaster', { color: '#5e523f' }], teal = ['wallpaper', { color: '#3a5a50' }], vel = (c = '#7d1a20') => ['velvet', { color: c }], black = ['plain', { color: '#17181a', rough: .55 }], iron = ['painted', { color: '#2b3233' }], steel = ['metal', { color: '#6f7576', rough: .5 }], linen = c => ['fabric', { color: c, side: 2 }], flat = (c, r = .8) => ['plain', { color: c, rough: r }];

/* ───────── 觀眾席坡度 ───────── */
export const RAKE = [[-19, 0], [-20.6, -.05], [-26, -.3], [-34.4, -.75], [-36.6, -.9], [-38.2, -.9]];
/** 觀眾席地板高度 */
export const hy = z => { for (let i = 1; i < RAKE.length; i++) { const [a, p] = RAKE[i - 1], [b, q] = RAKE[i]; if (z >= b) return p + (q - p) * Math.min(1, Math.max(0, (a - z) / (a - b))); } return -.9; };
/** 坡面上的一片（地板、走道地毯）：x0..x1、z0(南)..z1(北)，lift 高出坡面 */
export function ramp(z, x0, x1, z0, z1, mat, { t = .2, lift = 0, solid } = {}) {
  const cuts = [z0, ...RAKE.map(r => r[0]).filter(a => a < z0 - .01 && a > z1 + .01), z1];
  for (let i = 1; i < cuts.length; i++) { const a = cuts[i - 1], b = cuts[i], p = hy(a) + lift, q = hy(b) + lift, r = Math.atan2(q - p, a - b), L = hypot(a - b, q - p) + .004; z.box({ c: [(x0 + x1) / 2, (p + q) / 2 - t / 2 * cos(r), (a + b) / 2 - t / 2 * sin(r)], size: [x1 - x0, t, L], rot: [r, 0, 0], mat, solid, skip: solid ? undefined : ['ny'] }); }
}

/* ───────── 布與紙 ───────── */
/** 垂掛的布（腿幕、沿幕、罩簾）：from/to [x,z]，y0 下緣、y1 上緣 */
export function drape(z, { from, to, y0, y1, color = '#141416', folds, amp = .05, mat, hem, swag = 0 }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], L = hypot(dx, dz), B = z.at([(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2], Math.atan2(-dz, dx)), n = folds || max(3, Math.round(L / .24)), f = (u, t) => { const a = u * n * TAU; return amp * (.7 + .3 * t) * sin(a + .6 * sin(a * .31)) + amp * .3 * sin(a * 2.3 + t * 3) * t; };
  B.geom(surf((u, v) => { const lo = y0 + (swag ? swag * (1 - 4 * (u - .5) ** 2) * -1 : 0); return [(u - .5) * L, lo + (y1 - lo) * v, f(u, 1 - v)]; }, min(220, n * 6), swag ? 5 : 3, { uw: L * 1.5, vh: y1 - y0 }), mat || ['velvet', { color, side: 2 }], { uv: 1 });
  if (hem) B.geom(surf((u, v) => [(u - .5) * L, y0 + (swag ? -swag * (1 - 4 * (u - .5) ** 2) : 0) + .1 * v - .01, f(u, 1) + .006], min(220, n * 6), 1, { uw: L * 1.5, vh: .1 }), ['fabric', { color: hem, side: 2 }], { uv: 1 });
  return B;
}
/** 搭在椅背上的大衣。局部原點＝椅位地面中心、+z 朝舞台（與座椅相同） */
export function drapedCoat(B, color, seed = 1, w = .5) {
  const r = rng(seed * 31 + 5), ph = r() * 6, m = ['fabric', { color, side: 2 }], P = [[.60, -.1], [.8, -.15], [.96, -.19], [.998, -.25], [.985, -.315], [.8, -.345], [.5, -.37], [.26 + r() * .08, -.4]];
  const at = v => { const k = v * (P.length - 1), i = min(P.length - 2, Math.floor(k)), t = k - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; };
  B.geom(surf((u, v) => { const [y, z] = at(v), s = (u - .5) * (w + .1 * sin(v * 4 + ph)), hang = max(0, v - .55) * 2; return [s, y + .018 * sin(u * 9 + ph) * hang - .05 * hang * (u - .5) ** 2 * 4, z + (v < .4 ? .012 : -.012) + .02 * sin(u * 17 + ph + v * 2) * (.25 + hang)]; }, 26, 18, { uw: w, vh: 1.1, flip: true }), m, { uv: 1 });
  for (const s of [-1, 1]) B.geom(polyTube([[s * w * .42, .97, -.24], [s * (w * .5 + .02), .86, -.3], [s * (w * .52 + .02), .62, -.35], [s * (w * .5), .42, -.36]], .046, 7), m, { uv: 1 });
  B.geom(polyTube([[-.12, 1.0, -.2], [-.07, 1.03, -.25], [0, 1.035, -.27], [.07, 1.03, -.25], [.12, 1.0, -.2]], .022, 6), ['fabric', { color: '#241d18', side: 2 }], { uv: 1 });
}
/** 首映節目單封面 */
export const progCover = () => paint('hall:prog', 420, 600, (x, w, h) => { x.fillStyle = '#16323a'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, h * .3, 0, h); g.addColorStop(0, 'rgba(210,170,110,0)'); g.addColorStop(.6, 'rgba(212,160,100,.55)'); g.addColorStop(1, 'rgba(20,40,48,.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(236,214,170,${.5 - i * .045})`; x.lineWidth = 2.5; x.beginPath(); for (let a = 0; a <= w; a += 14) x.lineTo(a, h * (.66 + i * .035) + sin(a * .03 + i) * (4 + i)); x.stroke(); } x.fillStyle = '#ead9b0'; x.fillRect(w * .7, h * .36, 10, h * .26); x.beginPath(); x.arc(w * .7 + 5, h * .35, 12, 0, 7); x.fill(); frame(x, 16, 16, w - 32, h - 32, '#d8bd80', 4); print(x, '潮汐以南', w / 2, h * .17, 78, { c: '#f0e2bd', w: 900, ls: 6 }); print(x, '首　映　節　目　單', w / 2, h * .26, 24, { c: '#d8bd80' }); print(x, '銀星大戲院', w / 2, h * .93, 28, { c: '#f0e2bd', ls: 6 }); grain(x, w, h, .2); });
const progBack = () => paint('hall:progb', 420, 600, (x, w, h) => { paperBase(x, w, h, { c: '#d9cba4', seed: 8 }); print(x, '本片承蒙各界支持', w / 2, h * .14, 28, { c: '#4a3826' }); for (let i = 0; i < 11; i++) { x.fillStyle = 'rgba(60,44,28,.5)'; x.fillRect(w * .18, h * (.24 + i * .045), w * (.5 + (i * 37 % 14) / 100), 4); } frame(x, w * .16, h * .76, w * .68, h * .13, '#6d5030', 3); print(x, '南洋影業有限公司', w / 2, h * .825, 26, { c: '#6d5030' }); });
/** 掉在地上的節目單：at 地面點，slope 沿坡 */
export function programme(B, at, yaw, { open, slope = -.053, flip } = {}) { const b = B.at([at[0], at[1] + .006, at[2]], [slope, 0, 0]).at([0, 0, 0], yaw), t = open ? .16 : .01; for (const s of open ? [-1, 1] : [1]) { const k = b.at([0, 0, 0], [0, 0, s * t]); k.plane({ c: [s * .053, .004, 0], size: [.105, .15], rot: [-H2, 0, 0], mat: open || flip ? progBack() : progCover() }); k.plane({ c: [s * .053, .002, 0], size: [.105, .15], rot: [H2, 0, 0], mat: progCover() }); } }

/* ───────── 燈罩併桶 ───────── */
/** 同一個開關底下的一組燈共用發光材質（同名材質取第一份），少幾次繪製 */
export function share(z, lights) { const rep = {}; z.shared ||= new Map(); for (const e of lights) if (e?.mats) e.mats = [...new Set(e.mats.map(m => { const k = m.name || 'glow'; rep[k] ||= m; if (rep[k] !== m) z.shared.set(m, rep[k]); return rep[k]; }))]; return lights; }
/** 收尾：先把共用的發光材質併成一桶，再合併成網格 */
export function finish(z) { const t = z.target.buckets; for (const [k, b] of [...t]) { const m = z.shared?.get(b.material); if (!m) continue; const q = t.get(m.uuid); if (q) q.join(b); else { b.material = m; t.set(m.uuid, b); } t.delete(k); } z.finish(); return z; }

/* ───────── 動畫與文字 ───────── */
export const tween = (sec, fn, done) => { let t = 0; G.interact.animate({ tick(dt) { t = min(1, t + dt / sec); fn(smooth(t), t); if (t < 1) return true; done?.(); return false; } }); };
export const sfx = (n, at, vol = 1, rate) => G.audio?.sfx?.(n, { at: at?.isVector3 ? at : at?.obj ? at.obj.getWorldPosition(new THREE.Vector3()) : at ? new THREE.Vector3(...at) : undefined, vol, rate });
export const say = (t, s) => G.ui.caption(t, s);
export const saved = (id, d) => { const v = G.state.S.obj[id]; return v === undefined ? d : v; };
/** 小標籤：在 B 的局部 +z 面貼字 */
export const label = (B, c, w, h, text, o = {}) => B.plane({ c, size: [w, h], rot: o.rot, mat: labelMat(text, { w: Math.round(w / h * 96), h: 96, ...o }) });
/** 發亮的指示牌（太平門、出口）。回傳材質，放進 light({mats}) */
export function exitSign(z, at, rot, text = '太平門', { w = .5, h = .2, color = '#d9473a' } = {}) {
  const t = drawTexture(320, Math.round(320 * h / w), (x, W, H) => { x.fillStyle = '#efe0c0'; x.fillRect(0, 0, W, H); x.fillStyle = color; x.fillRect(8, 8, W - 16, H - 16); x.fillStyle = '#fff1d4'; x.font = `800 ${H * .56}px ${FONT.sans}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H * .53); }), m = pictureMat(t, { glow: .85, rough: .4 }), B = z.at(at, rot);
  B.box({ c: [0, 0, .035], size: [w + .04, h + .04, .07], mat: black }); B.plane({ c: [0, 0, .0715], size: [w, h], mat: m }); return m;
}
/** 牆上的火警箱：玻璃小窗、拉柄。{id,at,rot} */
export function fireBox(z, { id, at, rot, broken }) {
  const B = z.at(at, rot), red = flat('#9c231c', .42); B.box({ c: [0, 0, .045], size: [.26, .34, .09], mat: red, bevel: .012 }); B.box({ c: [0, .07, .092], size: [.17, .13, .006], mat: black }); label(B, [0, -.1, .0915], .19, .055, '火警　擊碎玻璃', { bg: '#efe0c0', fg: '#8a1d17' }); B.cyl({ c: [0, .07, .1], r: .026, h: .02, axis: 'z', mat: flat('#e8dcc0', .4) }); if (!broken) B.plane({ c: [0, .07, .116], size: [.17, .13], mat: 'glass' });
  const n = z.node(B.world([.17, .02, .05]), B.yaw(), { body: 'none' }); n.box({ c: [.012, .02, 0], size: [.024, .12, .018], mat: 'brass', bevel: .005 }); n.done(); let k = 0;
  z.use({ id, at, rot, size: [.3, .4, .24], label: '火警箱', verb: '試聽', use() { tween(.5, q => { n.obj.rotation.x = sin(q * PI) * .5; }); sfx('bell', at, .28, 1.5); say(['拉柄壓到一半，箱子裡「叮」了一聲。線路是通的。', '真的拉下去，整條街都會醒。先不要。'][k++ % 2]); } }); return B;
}
/** 相框裡的劇照：draw(ctx,w,h) */
export function still(z, { at, rot, w = .42, h = .56, key, draw, id, title, text, frameMat = walnut }) {
  const B = z.at(at, rot); B.box({ c: [0, 0, .012], size: [w + .07, h + .07, .024], mat: frameMat, bevel: .006 }); B.plane({ c: [0, 0, .0255], size: [w + .005, h + .005], mat: flat('#d8ccac') }); B.plane({ c: [0, .012, .0265], size: [w - .05, h - .075], mat: paint('still:' + key, 460, Math.round(460 * (h - .075) / (w - .05)), draw, { rough: .32 }) });
  if (id) z.look({ id, at: B.world([0, 0, .03]).toArray(), rot: B.yaw(), size: [w, h, .06], label: title, text });
  return B;
}

/* ───────── 吊桿 ───────── */
/** 跨檔共用：FLY[id] 是吊在舞台上方、由貓道繩索升降的東西；SHARE 放腳燈與投影片 */
export const FLY = {}, SHARE = {};
/** 可升降的吊物：at 為放下時的位置，up 收起時抬高多少。amount 0＝收起、1＝放下 */
export function flown(z, { id, at, up, build, speed = .3, apply }) { const n = z.node(at, 0, { body: 'none' }); build(n); n.done(); const y0 = n.obj.position.y, op = new Openable({ id, speed, blocksPlayer: false, sounds: { open: 'ratchet', close: 'ratchet' }, parts: [{ node: n, apply: a => { n.obj.position.y = y0 + up * (1 - a); apply?.(a, n); } }] }); FLY[id] = op; op.node = n; return op; }
/** 白色絹山茶，花面朝 +y */
export function camellia(B, { c = '#efeadc', r = .034, seed = 1, heart = true, leaf = true } = {}) {
  const m = ['fabric', { color: c, side: 2 }], q = rng(seed * 7 + 1); for (const [n, R, tilt, y] of [[6, 1, .28, 0], [5, .78, .62, .004], [4, .52, 1.0, .008]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + tilt * 2 + q() * .2, b = B.at([0, y, 0], a).at([0, 0, r * .12], [-tilt, 0, 0]); b.geom(surf((u, v) => { const w = sin(PI * min(1, .12 + v * .9)) ** .6 * .62; return [(u - .5) * 2 * w * r * R, r * .22 * (4 * (u - .5) ** 2 + .7 * v * v - .06 * sin(v * 9)), v * r * R * 1.05]; }, 7, 5, { uw: .1, vh: .1 }), m, { uv: 1 }); }
  if (heart) { B.sphere({ c: [0, .012, 0], r: r * .24, seg: 10, mat: flat('#d3a83e') }); for (let i = 0; i < 9; i++) B.sphere({ c: [sin(i * .7) * r * .2, .018 + (i % 3) * .001, cos(i * .7) * r * .2], r: .0016, seg: 6, mat: flat('#f0cf6a') }); }
  if (leaf) for (const a of [.6, 3.4]) B.at([0, -.003, 0], a).geom(surf((u, v) => [(u - .5) * 2 * sin(PI * v) * .014, .004 * sin(v * PI) + .003 * abs(u - .5), .012 + v * .055], 4, 8, {}), linen('#2f4a34'), { uv: 1 });
}
