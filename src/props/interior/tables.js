// 桌類：辦公桌、寫字桌、邊几、床頭櫃、咖啡桌、長桌、餐桌、茶几。
import { THREE, disc, C, M, wood, iron, matte, cloth, ctx, bx, bc, cy, solid, turned, TURN, surf, skin, face, drawer, leafDoor, onTop, PI, TAU } from './base.js';

/* 帶下緣線板的桌面 */
export function tableTop(B, y, w, d, m, t = .032, r = .008) { bx(B, 0, y - t, 0, w, t, d, m, r); bx(B, 0, y - t - .012, 0, w - .05, .014, d - .05, m, .003); solid(B, 0, y - t, 0, w, t, d, 'wood'); }
/* 皮面與燙金線 */
export function leatherTop(B, y, w, d, color) { bc(B, 0, y + .0002, 0, w, .003, d, ['leather', { color }], .001); for (const s of [-1, 1]) { B.box({ c: [s * (w / 2 - .018), y + .0018, 0], size: [.003, .0008, d - .036], mat: 'brass' }); B.box({ c: [0, y + .0018, s * (d / 2 - .018)], size: [w - .036, .0008, .003], mat: 'brass' }); } }

export const tables = {
  /** 雙柱（或單柱）辦公桌，正面 +z 是坐的那一側。pedestals:'both'|'left'|'right'；leather:色|false；mat 可換 ['painted',{color}] 做鐵桌 */
  desk(z, o = {}) {
    const { w = 1.5, d = .74, h = .77, pedestals = 'both', leather = '#2f4034', style = 'raised', handle = 'drop' } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.walnut), pw = o.pedestalW || .4, y0 = .07, y1 = h - .036, bh = y1 - y0, zf = d / 2 - .035, drawers = [], zb = -d / 2 + .03, dz = zf - .011 - zb, zc = zb + dz / 2;
    tableTop(B, h, w, d, m); if (leather) leatherTop(B, h, w - .2, d - .2, leather);
    const D = { ...o, style, handle }, sides = pedestals === 'both' ? [-1, 1] : pedestals === 'left' ? [-1] : [1], pcx = s => s * (w / 2 - .03 - pw / 2);
    if (o.center !== false) { const x0 = sides.includes(-1) ? pcx(-1) + pw / 2 : -w / 2 + .08, x1 = sides.includes(1) ? pcx(1) - pw / 2 : w / 2 - .08, cw = x1 - x0 - .01; drawers[0] = drawer(P, 'd0', [(x0 + x1) / 2, y1 - .062, zf], [cw, .094, d - .16], m, D); bx(B, (x0 + x1) / 2, y1 - .012, zf - .02, cw, .012, .03, m, .002); }
    for (const s of sides) {
      const x = pcx(s), k0 = s < 0 || sides.length === 1 ? 1 : 4; bx(B, x, 0, .005, pw - .03, y0, d - .1, m, .004);
      for (const e of [-1, 1]) { bx(B, x + e * (pw / 2 - .011), y0, zc, .022, bh, dz, m, .002); solid(B, x + e * (pw / 2 - .011), 0, zc, .022, y1, dz); }
      face(B.at([x + s * (pw / 2 + .001), 0, zc], s * PI / 2), 0, y0 + bh / 2, 0, dz - .04, bh - .05, m, 'frame', .006); bx(B, x, y0, -d / 2 + .036, pw - .04, bh, .014, m, .002); face(B.at([x, 0, -d / 2 + .03], PI), 0, y0 + bh / 2, 0, pw - .03, bh - .04, m, 'frame', .006); solid(B, x, 0, -d / 2 + .036, pw, y1, .014); bx(B, x, y0, zc, pw - .04, .014, dz, m, .001);
      let y = y1 - .008; (o.rows || [.13, .18, .29]).forEach((f, i, a) => { const hh = f / a.reduce((p, q) => p + q, 0) * (bh - .016 - .01 * a.length); drawers[k0 + i] = drawer(P, 'd' + (k0 + i), [x, y - hh / 2, zf], [pw - .034, hh, d - .13], m, D); y -= hh + .01; bx(B, x, y, zf - .02, pw - .04, .009, .03, m, .001); });
    }
    if (sides.length === 1) { const s = -sides[0]; for (const e of [-1, 1]) { bx(B, s * (w / 2 - .06), 0, e * (d / 2 - .07), .055, y1, .055, m, .006, 0); } solid(B, s * (w / 2 - .06), 0, 0, .055, y1, d - .1); }
    const kx = sides.length === 2 ? 0 : -sides[0] * (pw / 2 + .0), kw = w - .1 - pw * sides.length; bx(B, kx, .24, -d / 2 + .06, kw, y1 - .24, .014, m, .003); solid(B, kx, .24, -d / 2 + .06, kw, y1 - .24, .02);
    return { ...P, h, drawers, on: onTop(P, h + (leather ? .002 : 0)) };
  },
  /** 細腳寫字桌，一至兩個淺抽屜 */
  writingTable(z, o = {}) {
    const { w = 1.1, d = .58, h = .75, count = 1 } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.cherry), fy = h - .155, drawers = [];
    tableTop(B, h, w, d, m, .026, .009); if (o.leather) leatherTop(B, h, w - .16, d - .14, o.leather);
    for (const x of [-1, 1]) for (const k of [-1, 1]) { const X = x * (w / 2 - .05), Z = k * (d / 2 - .05); bx(B, X, fy, Z, .052, .13, .052, m, .005); bc(B, X, fy / 2, Z, .046, fy, .046, m, .005, [PI, 0, 0], [.52, .52]); cy(B, X, 0, Z, .013, .02, 'brass', { r2: .0125, seg: 10 }); solid(B, X, 0, Z, .05, h - .03, .05); }
    for (const x of [-1, 1]) bx(B, x * (w / 2 - .045), fy + .01, 0, .018, .12, d - .14, m, .002); bx(B, 0, fy + .01, -d / 2 + .045, w - .14, .12, .018, m, .002);
    const W = (w - .16) / count; for (let i = 0; i < count; i++) { const x = -(w - .16) / 2 + W * (i + .5); drawers.push(drawer(P, 'd' + i, [x, fy + .068, d / 2 - .046], [W - .012, .104, d - .13], m, { handle: 'knob', ...o })); } bx(B, 0, fy, d / 2 - .05, w - .15, .014, .022, m, .002); solid(B, 0, fy, -d / 2 + .05, w - .1, .12, .03);
    return { ...P, h, drawers, on: onTop(P, h + (o.leather ? .002 : 0)) };
  },
  /** 小邊几：round 圓形或方形，單腳車旋柱；lace 蕾絲墊 */
  sideTable(z, o = {}) {
    const { r = .24, h = .6, round = true } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.mahogany);
    if (round) { B.lathe({ at: [0, h - .03, 0], points: [[r - .03, 0], [r - .012, .004], [r, .014], [r, .022], [r - .004, .028], [r - .008, .03]], mat: m, seg: 36 }); disc(B, 0, h, 0, r - .007, m); disc(B, 0, h - .03, 0, r - .03, m, 24, true); solid(B, 0, h - .03, 0, r * 1.8, .03, r * 1.8); } else tableTop(B, h, r * 2, r * 2, m, .026, .008);
    turned(B, 0, .12, 0, .034, h - .15, m); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2, X = Math.sin(a), Z = Math.cos(a); B.tube({ points: [[X * .02, .17, Z * .02], [X * .08, .15, Z * .08], [X * r * .62, .055, Z * r * .62], [X * r * .86, .014, Z * r * .86]], r: .015, seg: 7, steps: 10, mat: m }); B.sphere({ c: [X * r * .88, .013, Z * r * .88], r: .017, seg: 8, rings: 6, mat: m, scale: [1, .75, 1] }); }
    solid(B, 0, 0, 0, .1, h - .03, .1); if (o.lace !== undefined ? o.lace : false) doily(B, 0, h + .001, 0, r * .72);
    return { ...P, h, on: onTop(P, h) };
  },
  /** 床頭櫃：上層抽屜＋下層開放格（或小門 door:true） */
  nightstand(z, o = {}) {
    const { w = .44, d = .38, h = .58 } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.walnut), zf = d / 2 - .014, dy = h - .1;
    tableTop(B, h, w + .03, d + .02, m, .022, .007); for (const s of [-1, 1]) { bx(B, s * (w / 2 - .01), .1, 0, .02, h - .13, d - .02, m, .003); solid(B, s * (w / 2 - .01), 0, 0, .02, h - .02, d - .02); for (const k of [-1, 1]) bc(B, s * (w / 2 - .03), .05, k * (d / 2 - .035), .034, .1, .034, m, .004, [PI, 0, 0], [.6, .6]); }
    bx(B, 0, .1, -d / 2 + .018, w - .03, h - .13, .012, m, .001); bx(B, 0, .1, 0, w - .03, .016, d - .03, m, .002); bx(B, 0, h - .168, 0, w - .03, .014, d - .03, m, .002); solid(B, 0, .1, 0, w, .016, d - .03); solid(B, 0, h - .168, 0, w, .014, d - .03);
    const drawers = [drawer(P, 'd0', [0, dy + .004, zf], [w - .046, .116, d - .05], m, o)], doors = []; if (o.door) doors.push(leafDoor(P, 'door', [-(w / 2 - .022), .12, zf], w - .044, h - .292, -1, m, { style: 'frame', ...o }));
    return { ...P, h, drawers, doors, on: onTop(P, h), shelf: (i, x = 0, zz = 0, up = 0) => P.W([x, .117 + up, zz]) };
  },
  /** 圓形咖啡桌：大理石面、鑄鐵腳 */
  cafeTable(z, o = {}) {
    const { r = .34, h = .73 } = o, P = ctx(z, o), B = P.B, m = o.top || 'marbleplain', f = iron('#25272a');
    B.lathe({ at: [0, h - .024, 0], points: [[r - .012, 0], [r - .002, .006], [r, .013], [r - .003, .02], [r - .009, .024]], mat: m, seg: 40 }); disc(B, 0, h, 0, r - .009, m, 40); disc(B, 0, h - .036, 0, r - .02, f, 24, true); B.lathe({ at: [0, h - .036, 0], points: [[r - .02, 0], [r + .003, .002], [r + .005, .012], [r + .002, .02], [r - .004, .0205]], mat: 'brass', seg: 40 });
    B.lathe({ at: [0, 0, 0], points: [[.05, .05], [.036, .075], [.022, .11], [.02, .3], [.032, .32], [.032, .335], [.02, .355], [.02, h - .12], [.03, h - .1], [.1, h - .04], [.12, h - .034]], mat: f, seg: 18 });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4, X = Math.sin(a), Z = Math.cos(a); B.tube({ points: [[X * .02, .13, Z * .02], [X * .09, .1, Z * .09], [X * .17, .045, Z * .17], [X * .235, .016, Z * .235]], r: .014, seg: 7, steps: 10, mat: f }); B.sphere({ c: [X * .24, .014, Z * .24], r: .02, seg: 8, rings: 6, scale: [1, .7, 1], mat: f }); B.torus({ c: [X * .075, .16, Z * .075], r: .032, t: .005, seg: 5, steps: 12, rot: [0, a + PI / 2, 0], mat: f }); }
    B.solid({ c: [0, h - .015, 0], size: [r * 1.72, .03, r * 1.72], surface: 'marble' }); solid(B, 0, 0, 0, .12, h - .03, .12, 'metal');
    return { ...P, h, r, on: onTop(P, h) };
  },
  /** 長桌（會議、裁縫、後台工作桌）：厚板、方腳與橫檔 */
  longTable(z, o = {}) {
    const { w = 2.2, d = .8, h = .76, shelf } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.oak);
    const n = 4, bw = d / n; for (let i = 0; i < n; i++) bx(B, 0, h - .04, -d / 2 + bw * (i + .5), w, .04, bw - .002, o.top || m, .004); solid(B, 0, h - .04, 0, w, .04, d);
    for (const x of [-1, 1]) { for (const k of [-1, 1]) { bx(B, x * (w / 2 - .1), 0, k * (d / 2 - .07), .07, h - .04, .07, m, .007); solid(B, x * (w / 2 - .1), 0, k * (d / 2 - .07), .07, h - .04, .07); } bx(B, x * (w / 2 - .1), .13, 0, .032, .06, d - .2, m, .004); bx(B, x * (w / 2 - .1), h - .13, 0, .028, .09, d - .2, m, .003); }
    for (const k of [-1, 1]) bx(B, 0, h - .13, k * (d / 2 - .07), w - .26, .09, .026, m, .003); bx(B, 0, .135, 0, w - .2, .05, .032, m, .004); if (shelf) { bx(B, 0, .19, 0, w - .24, .022, d - .16, m, .004); solid(B, 0, .19, 0, w - .24, .022, d - .16); }
    return { ...P, h, on: onTop(P, h), shelf: (i, x = 0, zz = 0, up = 0) => P.W([x, .212 + up, zz]) };
  },
  /** 餐桌：車旋腳；cloth:色 會鋪上垂邊桌巾 */
  diningTable(z, o = {}) {
    const { w = 1.6, d = .9, h = .76 } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.mahogany);
    tableTop(B, h, w, d, m, .03, .01); for (const x of [-1, 1]) for (const k of [-1, 1]) { turned(B, x * (w / 2 - .1), 0, k * (d / 2 - .1), .045, h - .13, m, TURN.baluster, 16); bx(B, x * (w / 2 - .1), h - .13, k * (d / 2 - .1), .078, .1, .078, m, .005); solid(B, x * (w / 2 - .1), 0, k * (d / 2 - .1), .08, h - .03, .08); }
    for (const k of [-1, 1]) { bx(B, 0, h - .125, k * (d / 2 - .1), w - .28, .085, .022, m, .003); bx(B, k * (w / 2 - .1), h - .125, 0, .022, .085, d - .28, m, .003); }
    if (o.cloth) drape(B, h + .003, w + .012, d + .012, o.drop || .24, typeof o.cloth === 'string' ? o.cloth : '#e4dcc8');
    return { ...P, h, on: onTop(P, h + (o.cloth ? .006 : 0)) };
  },
  /** 矮茶几：玻璃面或木面，六〇年代斜腳 */
  coffeeTable(z, o = {}) {
    const { w = 1.1, d = .52, h = .42 } = o, P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.teak);
    if (o.glass) { for (const s of [-1, 1]) { bx(B, 0, h - .05, s * (d / 2 - .03), w, .036, .03, m, .006); bx(B, s * (w / 2 - .03), h - .05, 0, .03, .036, d - .06, m, .006); } bx(B, 0, h - .012, 0, w - .01, .01, d - .01, 'glass', .003); solid(B, 0, h - .05, 0, w, .05, d, 'glass'); } else { bx(B, 0, h - .028, 0, w, .028, d, m, .012); solid(B, 0, h - .028, 0, w, .028, d); bx(B, 0, h - .07, 0, w - .2, .042, d - .16, m, .004); }
    for (const x of [-1, 1]) for (const k of [-1, 1]) { const a = [x * (w / 2 - .13), h - .04, k * (d / 2 - .1)], b = [x * (w / 2 - .06), 0, k * (d / 2 - .05)]; B.cyl({ c: [(a[0] + b[0]) / 2, a[1] / 2, (a[2] + b[2]) / 2], r: .011, r2: .02, h: Math.hypot(.07, a[1], .05), seg: 12, mat: m, rot: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(a[0] - b[0], a[1], a[2] - b[2]).normalize()) }); cy(B, b[0], 0, b[2], .0125, .03, 'brass', { seg: 10 }); solid(B, (a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, .05, h - .03, .05); }
    if (o.rack !== false) { for (let i = 0; i < 7; i++) bx(B, 0, .15, -d / 2 + .1 + i * (d - .2) / 6, w - .3, .008, .012, m, .002); for (const s of [-1, 1]) bx(B, s * (w / 2 - .14), .14, 0, .016, .014, d - .15, m, .002); }
    return { ...P, h, on: onTop(P, h), shelf: (i, x = 0, zz = 0, up = 0) => P.W([x, .16 + up, zz]) };
  },
};
/** 蕾絲墊 */
export function doily(B, x, y, z, r, color = '#e9e2d0') { const n = 48, s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = r * (.94 + .06 * Math.abs(Math.sin(a * 8))); i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, h = new THREE.Path(); h.absellipse(Math.cos(a) * r * .8, Math.sin(a) * r * .8, r * .07, r * .05, 0, TAU, true, a); s.holes.push(h); } B.geom(new THREE.ShapeGeometry(s, 5), cloth(color), { c: [x, y, z], rot: [-PI / 2, 0, 0], uv: 1 }); }
/** 垂邊布（桌巾）。w,d 為桌面、drop 垂幅；下襬有波浪 */
export function drape(B, y, w, d, drop, color, m) {
  const nu = 72, nv = 7, per = 2 * (w + d), g = surf(nu, nv, (u, v) => { // 沿桌緣一圈
    let s = u * per, x, z, nx, nz; if (s < w) { x = -w / 2 + s; z = d / 2; nx = 0; nz = 1; } else if ((s -= w) < d) { x = w / 2; z = d / 2 - s; nx = 1; nz = 0; } else if ((s -= d) < w) { x = w / 2 - s; z = -d / 2; nx = 0; nz = -1; } else { s -= w; x = -w / 2; z = -d / 2 + s; nx = -1; nz = 0; }
    const cx = Math.min(1, (w / 2 - Math.abs(x)) / .12), cz = Math.min(1, (d / 2 - Math.abs(z)) / .12), corner = 1 - Math.max(cx, cz), k = v * v * (.018 + .012 * Math.sin(u * per * 21) + .035 * corner); return [x + (nx || Math.sign(x) * corner * .8) * (k + .003), y - Math.sin(v * PI / 2) * drop * (1 + corner * .12), z + (nz || Math.sign(z) * corner * .8) * (k + .003)];
  }, { uv: [per, drop], closeU: true });
  const mm = m || cloth(color); skin(B, flip(g), mm); B.box({ c: [0, y, 0], size: [w + .006, .004, d + .006], mat: mm });
}
export const flip = g => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); return g; };
