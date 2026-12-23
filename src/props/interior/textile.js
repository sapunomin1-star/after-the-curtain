// 布品：窗簾、地毯、吊掛的衣物、床組。
import { THREE, G, C, M, wood, lac, iron, matte, cloth, velvet, leaf, ctx, part, bx, bc, cy, cc, rod, beam, spin, solid, surf, skin, pad, saved, snd, tween, clamp, rng, drawTexture, pictureMat, looper, PI, TAU } from './base.js';
import { flip } from './tables.js';
import { Openable } from '../../world/objects.js';

/** 自訂開合機構（多個零件同步）。parts:[{node, apply(a), box}]；所有零件都可互動 */
export function openable(P, o) {
  const op = new Openable({ blocksPlayer: false, speed: 1.4, sounds: { open: 'cloth', close: 'cloth' }, ...o, parts: o.parts.map(p => ({ node: p.node, apply: p.apply })) });
  o.parts.forEach((p, i) => { const t = G.interact.add({ id: i ? `${o.id}~${i + 1}` : o.id, node: p.node, zone: P.zone.id, box: p.box, assist: false, range: o.range || 2.2, label: o.label, inside: o.inside, enabled: o.enabled, tools: o.tools, desc: o.desc, verb: () => op.goal > .5 ? o.back || '拉上' : o.verb || '拉開', use: () => op.toggle(), openable: op, drag: { move: (dx, dy) => op.push((o.dragX ? dx * o.dragX : -dy) * .006) } }); p.fit?.(op.amount, t); if (p.fit) { const ap = op.parts[i].apply; op.parts[i].apply = a => { ap(a); p.fit(a, t); }; } });
  return op;
}
/* 讓感應盒跟著布料收合 */
const fitBox = (t, c, h) => { if (!t?.collider) return; t.collider.setHalfExtents({ x: h[0], y: h[1], z: h[2] }); t.collider.setTranslationWrtParent({ x: c[0], y: c[1], z: c[2] }); };

/* ───────── 衣物 ───────── */
/** 掛著的衣服。原點＝橫桿（掛鉤）中心，肩線沿 z、正面朝 +x；kind: coat|suit|dress|shirt|cheongsam；t 半厚；hanger 衣架、hook:true 直接掛在鉤上（肩部垂塌） */
export function garment(B, x, y, z, { kind = 'coat', color = '#4a4238', t = .05, seed = 1, l, m, hanger = true, hook = false, face = 0, trim, lining = '#1d1a18' } = {}) {
  const r = rng(seed * 977 + 13), L = l || { coat: 1.05, suit: .78, dress: 1.18, shirt: .72, cheongsam: 1.2 }[kind], W = { coat: .225, suit: .215, dress: .16, shirt: .2, cheongsam: .165 }[kind] * (hook ? .68 : 1), hem = { coat: 1.12, suit: .98, dress: 1.75, shirt: .95, cheongsam: 1.05 }[kind] * (hook ? 1.12 : 1), waist = { coat: .97, suit: .93, dress: .82, shirt: .97, cheongsam: .84 }[kind], b = B.at([x, y, z], face), ph = r() * 9, tail = kind === 'coat' || kind === 'suit', mm = m || (kind === 'dress' || kind === 'cheongsam' ? velvet(color) : cloth(color, .11)), y0 = hook ? -.03 : -.105, slope = hook ? .13 : .05, T = hook ? t * 1.25 : t, amp = (hook ? .02 : .011) * Math.min(1, t / .05);
  const wid = v => W * (v < .1 ? Math.pow(v / .1, .55) * .82 + .18 : v < .42 ? 1 + (waist - 1) * Math.sin((v - .1) / .32 * PI / 2) : waist + (hem - waist) * (v - .42) / .58);
  const at = (c, sn, v, up = 0) => { const a = Math.atan2(sn, c), th = T * (v < .1 ? .55 + v * 4.5 : 1), f = Math.max(0, v - .18) * (.5 + .5 * hem), wob = Math.sin(a * 5 + ph + v * 2) * .16 * f + Math.sin(a * 9 + ph * 2) * .1 * f, e = Math.sign(c) * Math.pow(Math.abs(c), .8), q = 1 - Math.min(1, v / .1); return [sn * (th * (1 + wob) + up) + Math.sin(v * 3 + ph) * .006 + amp * f * Math.sin(e * 8.5 + ph + v * 1.3), y0 - v * L - slope * (1 - q * q) * Math.abs(e) * 1.1, e * wid(v) * (1 + wob * .25)]; };
  const front = (zz, v, up) => { const e = clamp(zz / wid(v), -.98, .98), c = Math.sign(e) * Math.pow(Math.abs(e), 1.25); return at(c, Math.sqrt(1 - c * c), v, up); };
  skin(b, surf(30, 14, (u, v) => at(Math.cos(u * TAU), Math.sin(u * TAU), v), { uv: [.9, L], closeU: true }), mm);
  if (tail || kind === 'shirt') {
    for (const s of [-1, 1]) { const sl = L * (kind === 'coat' ? .6 : .78), ys = y0 - slope * .95 - .012; skin(b, surf(12, 9, (u, v) => { const a = u * TAU, k = v < .12 ? .55 + v * 3.75 : 1, R = (.05 - .012 * v) * k * (1 + .08 * Math.sin(a * 3 + v * 6 + ph)); return [Math.cos(a) * R * .92 + Math.sin(v * 2 + ph + s) * .014, ys - v * sl + Math.sin(a) * s * -.012 * (1 - v), s * (W * (hook ? .98 : .9) + .03 * Math.min(1, v * 5) - (hook ? .02 * v : 0)) + Math.sin(a) * R * .72]; }, { uv: [.3, sl], closeU: true }), mm); }
    const v0 = kind === 'shirt' ? .04 : .3; skin(b, surf(3, 12, (u, v) => { const k = Math.round(u * 3), w = v0 + (.985 - v0) * v; return front(.019 - k * .0125, w, k === 0 || k === 3 ? .0005 : .0055); }, { uv: [.04, L * .7] }), mm); const nb = kind === 'shirt' ? 5 : 3; for (let i = 0; i < nb; i++) { const p = front(0, v0 + .05 + i * (kind === 'shirt' ? .17 : .15), .0075); b.geom(new THREE.CylinderGeometry(kind === 'shirt' ? .0045 : .0095, kind === 'shirt' ? .0045 : .0095, .003, 14), matte(kind === 'shirt' ? '#e6dfcc' : '#1a1512'), { c: p, rot: [0, 0, PI / 2] }); }
    if (tail) { skin(b, surf(6, 8, (u, v) => front((.5 - u) * .11 * (1 - v * .92), .012 + v * .3, .0025), { uv: [.1, .3] }), cloth(lining, .11)); for (const s of [-1, 1]) { const lapel = surf(4, 12, (u, v) => { const inn = .052 * (1 - v) + .004, out = inn + (v < .42 ? .02 + .12 * v : .07 * (1 - (v - .42) / .58)), q = s > 0 ? 1 - u : u, zz = s * (inn + (out - inn) * q); return front(zz, .008 + v * .315, .004 + .008 * Math.sin(q * PI * .8)); }, { uv: [.08, .3] }); skin(b, lapel, mm); const p = front(s * .115, .56, .006), g = front(s * .115, .585, .006); bc(b, (p[0] + g[0]) / 2, (p[1] + g[1]) / 2, p[2], .007, .028, .085, mm, .003, [0, 0, 0]); } }
    skin(b, surf(16, 4, (u, v) => { const a = PI * .22 + u * PI * 1.56, R = .05 + .014 * Math.sin(v * PI * .8) + .006 * v; return [Math.cos(a) * R * .85 - .004, y0 + .028 - v * .05 - Math.max(0, Math.cos(a)) * .03, -Math.sin(a) * R]; }, { uv: [.25, .05] }), kind === 'shirt' ? mm : ['fabric', { color, tile: .11, side: 2 }]);
  }
  if (trim) b.torus({ c: [0, y0 + .005, 0], r: .042, t: .008, seg: 6, steps: 16, rot: [PI / 2, 0, 0], mat: trim });
  if (hanger && !hook) { const w = wood('#7a5530'); b.tube({ points: [[0, y0 - .045, -W * .92], [0, y0 + .012, -W * .35], [0, y0 + .03, 0], [0, y0 + .012, W * .35], [0, y0 - .045, W * .92]], r: .008, seg: 6, steps: 12, mat: w }); b.tube({ points: [[0, y0 + .03, 0], [0, -.035, 0], [.0, -.012, .018], [0, .017, .012], [0, .02, -.008], [0, .006, -.019]], r: .0022, seg: 5, steps: 14, mat: iron('#9a9c9e') }); }
}
/** 一排衣服：n 件、寬 w（沿 x），回傳建造函式用於節點 */
export function clothesRow(b, x0, x1, n, seed, kinds = ['coat', 'suit', 'dress', 'shirt'], palette = ['#3b3a40', '#5a4030', '#2f4038', '#6e1f26', '#b9a987', '#31445c', '#7b6a55', '#1f1d20']) { const r = rng(seed * 331 + 7), dx = (x1 - x0) / n; for (let i = 0; i < n; i++) garment(b, x0 + dx * (i + .5), 0, (r() - .5) * .02, { kind: kinds[Math.floor(r() * kinds.length)], color: palette[Math.floor(r() * palette.length)], seed: seed * 31 + i, t: Math.min(.052, dx * .52), face: (r() - .5) * .16 }); }

/* ───────── 床組 ───────── */
/** 披在床墊上的毯子：x 向兩側垂下 drop，z 由 z0（枕側）到 z1（床尾） */
export function blanket(B, y, w, z0, z1, drop, m, { t = .02, mess = 0, seed = 3 } = {}) {
  const H = w / 2 + .008, per = w + drop * 2, r = rng(seed), p1 = r() * 9, p2 = r() * 9, nu = 44, nv = 22, L = z1 - z0 + drop;
  const g = surf(nu, nv, (u, v) => { const s = (u - .5) * per, d = v * L, over = Math.max(0, Math.abs(s) - H), back = Math.max(0, d - (z1 - z0)), top = Math.min(Math.abs(s), H) * Math.sign(s), wr = (Math.sin(s * 9 + d * 4 + p1) * .5 + Math.sin(d * 11 - s * 5 + p2) * .35) * (.0035 + .016 * mess), cr = Math.min(1, Math.max(0, (H - Math.abs(top)) / .05)), sg = Math.sign(s), fl = Math.sin(d * 14 + p1) * .012 * (over / drop); let x = top + sg * (over > 0 ? .012 + fl : 0), y1 = y + t * (over > 0 ? .4 : 1) + wr * cr - over - (1 - cr) * .006, z = z0 + Math.min(d, z1 - z0) + (back > 0 ? .012 + Math.sin(s * 13 + p2) * .01 * back / drop : 0); if (back > 0) { y1 -= back; if (over > 0) { x -= sg * back * .1; y1 += Math.min(over, back) * .55; } } return [x, y1, z]; }, { uv: [per, L] }); skin(B, flip(g), m);
}

export const textile = {
  /** 床。w .98 單人、double:true 為 1.5；lift:true 且有 id 時床墊可掀（互動 id＝id.mattress），回傳 under(x,z)＝床板上的位置；bare 無毯；床頭朝 −z */
  bed(z, o = {}) {
    const { double = false, l = 2.02, style = 'wood' } = o, w = o.w || (double ? 1.5 : .98), P = ctx(z, o), B = P.B, m = o.mat || wood(o.color || C.walnut), br = o.metal || 'brass', yb = .3, yr = .39, ym = yr - .03, mh = .19, W = w + .06, hz = -l / 2 - .03, side = o.side === 'left' ? -1 : 1;
    if (style === 'wood') {
      for (const [zz, H, k] of [[hz, 1.02, 1], [l / 2 + .03, .58, 0]]) { for (const s of [-1, 1]) { bx(B, s * (W / 2 + .01), 0, zz, .055, H, .055, m, .007); B.sphere({ c: [s * (W / 2 + .01), H + .022, zz], r: .028, seg: 12, rings: 8, mat: m }); solid(B, s * (W / 2 + .01), 0, zz, .055, H, .055); } bc(B, 0, H - .06, zz, W - .03, .07, .036, m, .01); bc(B, 0, yb + .03 + (H - .1 - yb) / 2, zz, W - .03, H - .13 - yb, .018, m, .003); const n = double ? 3 : 2, pw = (W - .1) / n; for (let i = 0; i < n; i++) bc(B, -(W - .1) / 2 + pw * (i + .5), yb + .04 + (H - .14 - yb) / 2, zz + (k ? .012 : .012), pw - .05, H - .24 - yb, .012, m, .005); solid(B, 0, yb, zz, W, H - yb, .04); }
    } else { // 銅管床
      for (const [zz, H] of [[hz, 1.08], [l / 2 + .03, .72]]) { for (const s of [-1, 1]) { cy(B, s * W / 2, 0, zz, .02, H, br, { seg: 14 }); B.sphere({ c: [s * W / 2, H + .02, zz], r: .032, seg: 14, rings: 10, mat: br }); solid(B, s * W / 2, 0, zz, .05, H, .05, 'metal'); } for (const y of [H - .06, H - .34, yb + .06]) if (y > yb) cc(B, 0, y, zz, .011, W, br, 'x'); const n = Math.round(W / .14); for (let i = 1; i < n; i++) cy(B, -W / 2 + W * i / n, yb + .06, zz, .0065, H - .12 - yb, br, { seg: 8 }); solid(B, 0, yb, zz, W, H - yb, .03, 'metal'); }
    }
    for (const s of [-1, 1]) { bx(B, s * (W / 2 - .008), yb, 0, .026, yr - yb, l + .03, style === 'wood' ? m : iron(), .004); solid(B, s * (W / 2 - .008), yb, 0, .026, yr - yb, l); }
    for (let i = 0; i < 9; i++) bx(B, 0, yb + .025, -l / 2 + .12 + i * (l - .24) / 8, W - .03, .016, .085, wood('#a5834f'), .002); B.solid({ c: [0, yb + .032, 0], size: [W, .018, l] });
    const mt = cloth(o.ticking || '#cfc6b0', .1), sheet = cloth('#e9e4d8', .1), bk = o.kind === 'velvet' ? velvet(o.blanket || '#4a2330') : cloth(o.blanket || '#7a2a2c', .12), top = ym + mh, zp = -l / 2 + .26;
    const bedding = (b, dy = 0, dx = 0) => {
      const at = b.at([dx, dy, 0]); bc(at, 0, ym + mh / 2 - .005, 0, w, mh, l - .02, mt, .045); for (const y of [ym + .03, ym + mh - .035]) at.tube({ points: [[-w / 2 + .03, y, l / 2 - .012], [w / 2 - .03, y, l / 2 - .012], [w / 2 - .001, y, l / 2 - .045], [w / 2 - .001, y, -l / 2 + .045]], r: .006, seg: 5, steps: 26, mat: mt });
      if (o.bare) return; const n = double ? 2 : 1; for (let i = 0; i < n; i++) pad(at, double ? (i ? .36 : -.36) : 0, top + .062, zp, .6, .15, .38, sheet, { puff: .62, n: 3.2, seg: 12, rot: [.08, (i ? -1 : 1) * .03, 0] });
      const z0 = -l / 2 + .56; blanket(at, top - .005, w, z0, l / 2 - .012, .168, bk, { mess: o.messy ? 1 : .15, t: .022, seed: o.seed || 3 }); blanket(at, top + .009, w, z0 - .035, z0 + .13, .13, sheet, { t: .022, mess: .1, seed: 8 }); blanketEdge(at, top, w, z0, sheet);
    };
    let mattress = null;
    if (o.id && P.live && o.lift !== false) {
      const px = -side * w / 2, H = P.zone.hinged({ id: o.id + '.mattress', ...P.put([px, ym, 0]), axis: 'z', angle: side * .62, speed: 1.1, build: b => { bedding(b, -ym, -px); }, solid: false, label: o.label || '床墊', verb: '掀起來', sounds: { open: 'cloth', close: 'cloth', shut: 'cloth' }, box: { c: [-px, mh / 2 + .02, .0], half: [w / 2, mh / 2 + .03, l / 2] } }); mattress = { id: o.id + '.mattress', ...H };
      B.solid({ c: [0, ym - .012, 0], size: [w, .012, l] }); const col = P.zone.node(...(() => { const q = P.put([px, ym, 0]); return [q.at, q.rot, { parent: q.parent }]; })()); col.solid({ c: [-px, mh / 2, 0], size: [w, mh, l], surface: 'carpet' }); col.done(); col.owner = H.op; const it = G.interact.get(o.id + '.mattress'); for (const c of col.colliders) { const inf = G.physics.info.get(c.handle); if (inf) inf.target = it; } H.op.parts.push({ node: col, apply: () => { col.obj.quaternion.copy(H.node.obj.quaternion); } }); H.op.place(true);
    } else { bedding(B); solid(B, 0, ym, 0, w, mh, l, 'carpet'); }
    return { ...P, h: top, mattress, under: (x = 0, zz = 0, up = 0) => P.W([x, yb + .043 + up, zz]), on: (x = 0, zz = 0, up = 0) => P.W([x, top + .02 + up, zz]), below: (x = 0, zz = 0, up = 0) => P.W([x, up, zz]) };
  },
};
/* 反摺的床單邊 */
function blanketEdge(B, top, w, z0, m) { B.tube({ points: [[-w / 2 - .012, top - .09, z0 - .034], [-w / 2 - .01, top + .008, z0 - .034], [-w / 2 + .03, top + .026, z0 - .035], [0, top + .027, z0 - .036], [w / 2 - .03, top + .026, z0 - .035], [w / 2 + .01, top + .008, z0 - .034], [w / 2 + .012, top - .09, z0 - .034]], r: .009, seg: 6, steps: 34, mat: m }); }
export { fitBox };
