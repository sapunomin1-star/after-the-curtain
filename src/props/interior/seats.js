// 椅類與沙發。給 id 可推拉（辦公椅為旋轉）；給 sit:'互動id' 可坐下，再按 E 起身。
import { THREE, G, C, M, wood, lac, iron, chrome, matte, cloth, velvet, ctx, part, bx, bc, cy, cc, rod, beam, disc, spin, solid, turned, TURN, surf, skin, pad, chamfer, cushion, prism, ribbon, superRing, saved, snd, clamp, PI, TAU } from './base.js';

const LE = c => ['leather', { color: c }];
export const stuff = (kind = 'leather', color) => kind === 'velvet' ? velvet(color || '#2d4a3f') : kind === 'fabric' ? cloth(color || '#8a7c62', .3) : LE(color || '#5a2f1c');
/** 弧形橫條：寬 w、高 h、厚 t，往後彎 bow */
export function bow(B, x, y, z, w, h, t, b, m, rot) { const g = new THREE.BoxGeometry(w, h, t, 10, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setZ(i, p.getZ(i) - b * (1 - u * u)); p.setY(i, p.getY(i) - h * .1 * u * u * Math.sign(p.getY(i))); } g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i) + p.getZ(i)); skin(B, g, m, [x, y, z], rot); }
/** 坐下：把玩家放到座位，E 起身回到原處 */
export function sitSpot(P, id, p, yaw = 0, o = {}) {
  if (!P.live || !id) return; const at = P.W([p[0], p[1], p[2]]), use = () => { const pl = G.player, back = pl.pos.clone(), f = P.W([p[0], 0, p[2]]); snd('cloth', at, .8); G.ui.fade?.(.6, .12); setTimeout(() => G.ui.fade?.(0, .35), 160); pl.sit(f[0], f[1] + (o.lift || 0), f[2], P.yaw + yaw + PI, o.limit || 1.4); G.ui.tip?.('sit', '看向空處再按 E 可以起身。'); const off = G.bus.on('standup', () => { off(); pl.stand(back.x, back.y, back.z); snd('cloth', at, .6); }); };
  return P.zone.use({ id, at, size: o.size || [.5, .5, .5], rot: P.yaw, label: o.label || '椅子', verb: '坐下', range: 1.9, enabled: () => !G.player.seat, use });
}
/** 可推拉或純靜態：build(b) 內含 solid */
function movable(P, o, build, boxes, by = [0, 0, .34], label = '椅子') { if (o.id && P.live) { const s = P.zone.slide({ id: o.id, ...P.put([0, 0, 0]), by: o.by || by, turn: o.turn, build, boxes, speed: 1.5, label: o.label || label, verb: o.verb || '拉開', back: '推回去' }); return s; } build(P.B); return {}; }
const pipe = (B, pts, m, r = .006) => B.tube({ points: pts, r, seg: 5, steps: pts.length * 4, mat: m });

export const seats = {
  /** 木椅。seat:'wood'|'leather'|'velvet'；back:'slat'|'splat'|'ladder' */
  chair(z, o = {}) {
    const P = ctx(z, o), m = o.mat || wood(o.color || C.walnut), sm = o.seat && o.seat !== 'wood' ? stuff(o.seat, o.fabric) : null, w = .43, d = .43, hs = .45, H = o.h || .92, st = o.back || 'slat';
    const build = B => {
      for (const s of [-1, 1]) { bc(B, s * (w / 2 - .025), hs / 2 - .015, d / 2 - .03, .036, hs - .03, .036, m, .005, [PI, 0, 0], [.62, .62]); beam(B, [s * (w / 2 - .035), 0, -d / 2 - .015], [s * (w / 2 - .03), hs, -d / 2 + .02], .034, .036, m, .005); beam(B, [s * (w / 2 - .03), hs - .02, -d / 2 + .02], [s * (w / 2 - .045), H, -d / 2 - .075], .032, .03, m, .006, [.82, .75]); bc(B, s * (w / 2 - .028), hs - .055, 0, .018, .05, d - .07, m, .003); cc(B, s * (w / 2 - .03), .17, 0, .008, d - .05, m, 'z', { seg: 8 }); }
      bc(B, 0, hs - .055, d / 2 - .03, w - .08, .05, .018, m, .003); bc(B, 0, hs - .055, -d / 2 + .02, w - .08, .05, .018, m, .003); cc(B, 0, .2, 0, .008, w - .06, m, 'x', { seg: 8 });
      bc(B, 0, hs - .018, .005, w, .024, d + .01, m, .009, 0, [.985, .985]); if (sm) pad(B, 0, hs + .008, .008, w - .03, .07, d - .03, sm, { puff: .45, n: 5, seg: 8 });
      const by = (y, t) => { const k = (y - hs) / (H - hs); return -d / 2 + .02 - .095 * k + (t || 0); }; bow(B, 0, H - .035, by(H - .035), w - .06, .085, .02, .018, m, [-.2, 0, 0]);
      if (st === 'slat') { for (let i = -2; i <= 2; i++) beam(B, [i * .062, hs, by(hs)], [i * .066, H - .06, by(H - .06, -.014)], .026, .009, m, .003); } else if (st === 'ladder') for (const y of [hs + .13, hs + .25]) bow(B, 0, y, by(y), w - .07, .045, .016, .014, m, [-.2, 0, 0]);
      else { const s = new THREE.Shape(); s.moveTo(-.035, 0); s.bezierCurveTo(-.03, .1, -.075, .16, -.06, .24); s.bezierCurveTo(-.05, .3, -.03, .32, -.055, .4); s.lineTo(.055, .4); s.bezierCurveTo(.03, .32, .05, .3, .06, .24); s.bezierCurveTo(.075, .16, .03, .1, .035, 0); const hole = new THREE.Path(); hole.absellipse(0, .22, .022, .05, 0, TAU, true); s.holes.push(hole); const g = new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 8 }); skin(B, g, m, [0, hs, by(hs) - .004], [-.215, 0, 0]); }
      B.solid({ at: [0, 0, 0], size: [w, hs, d] }); B.solid({ c: [0, (hs + H) / 2, -d / 2 - .03], size: [w - .04, H - hs, .06], rot: [-.2, 0, 0] });
    };
    const s = movable(P, o, build, [[[0, .45, 0], [w / 2, .45, d / 2]]]); if (o.sit) sitSpot(P, o.sit, [0, .6, .02], 0, { label: o.label }); return { ...P, ...s, h: hs };
  },
  /** 曲木椅（咖啡館） */
  bentwood(z, o = {}) {
    const P = ctx(z, o), m = o.mat || wood(o.color || '#2e1a10'), hs = .455, R = .2, cane = o.seat === 'wood' ? m : cloth('#94713f', .3);
    const build = B => {
      spin(B, 0, hs - .03, 0, [[R - .03, 0], [R - .004, .004], [R, .014], [R - .004, .028], [R - .022, .032], [R - .03, .026]], m, 28); disc(B, 0, hs - .004, 0, R - .027, cane, 28); disc(B, 0, hs - .03, 0, R - .03, m, 20, true);
      B.torus({ c: [0, .2, 0], r: R - .035, t: .009, seg: 7, steps: 26, rot: [PI / 2, 0, 0], mat: m });
      for (const s of [-1, 1]) B.tube({ points: [[s * .185, 0, .16], [s * .165, .2, .13], [s * .13, hs - .035, .105]], r: .0135, seg: 8, steps: 8, mat: m });
      const L = [[-.19, 0, -.2], [-.165, .2, -.165], [-.165, hs - .01, -.135], [-.185, .62, -.19], [-.17, .8, -.235], [-.085, .885, -.262], [0, .9, -.268]], F = [...L, ...L.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])]; B.tube({ points: F, r: .0135, seg: 8, steps: 44, mat: m });
      const N = [[-.1, hs - .012, -.155], [-.115, .6, -.185], [-.1, .74, -.218], [-.045, .81, -.24], [0, .822, -.244]], K = [...N, ...N.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])]; B.tube({ points: K, r: .0105, seg: 7, steps: 30, mat: m });
      B.solid({ at: [0, 0, 0], size: [.38, hs, .38] }); B.solid({ c: [0, .68, -.2], size: [.36, .44, .06], rot: [-.24, 0, 0] });
    };
    const s = movable(P, o, build, [[[0, .45, 0], [.2, .45, .2]]]); if (o.sit) sitSpot(P, o.sit, [0, .6, .02], 0, { label: o.label }); return { ...P, ...s, h: hs };
  },
  /** 辦公旋轉椅：id 可轉動 */
  officeChair(z, o = {}) {
    const P = ctx(z, o), B = P.B, m = wood(o.color || C.oak), sm = stuff(o.seat || 'leather', o.fabric || '#3a2418'), st = iron('#33352f'), hs = .47;
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4, X = Math.sin(a), Z = Math.cos(a); beam(B, [X * .03, .12, Z * .03], [X * .25, .065, Z * .25], .04, .034, m, .008, [.8, .8]); cc(B, X * .24, .024, Z * .24, .024, .018, matte('#1a1a1a'), 'x', { seg: 14, rot: [0, a, PI / 2] }); cy(B, X * .24, .04, Z * .24, .009, .03, st, { seg: 8 }); }
    spin(B, 0, .07, 0, [[.045, 0], [.05, .03], [.035, .06], [.024, .08], [.022, .3]], st, 14); solid(B, 0, 0, 0, .3, .4, .3, 'metal');
    const body = n => {
      bx(n, 0, hs - .11, 0, .2, .025, .2, st, .006); bx(n, 0, hs - .088, .01, .45, .03, .43, m, .012); pad(n, 0, hs - .012, .012, .43, .1, .41, sm, { puff: .42, n: 5, seg: 10, tuft: [3, 3, .006] });
      for (const s of [-1, 1]) { n.tube({ points: [[s * .21, hs - .075, .12], [s * .235, hs + .06, .13], [s * .235, hs + .17, .12]], r: .012, seg: 7, steps: 8, mat: m }); bc(n, s * .235, hs + .185, .0, .045, .022, .3, m, .01); n.tube({ points: [[s * .235, hs + .18, -.13], [s * .225, hs + .18, -.19], [s * .17, hs + .21, -.235]], r: .013, seg: 7, steps: 8, mat: m }); }
      rod(n, [0, hs - .1, -.1], [0, hs + .08, -.25], .012, st); rod(n, [0, hs + .07, -.25], [0, hs + .24, -.3], .012, st);
      const sq = (u, v) => { let x = u * 2 - 1, y = v * 2 - 1; const l = Math.pow(x ** 4 + y ** 4, .25) || 1, k = Math.max(Math.abs(x), Math.abs(y)) / l; return [x * k, y * k]; }, g = surf(14, 8, (u, v) => { const [x, y] = sq(u, v), a = x * .76, r = .3 - .035 * Math.sqrt(Math.max(0, (1 - x * x) * (1 - y * y))); return [Math.sin(a) * r, y * .155, .3 - Math.cos(a) * r]; }, { uv: [.45, .3] }); skin(n, g, sm, [0, hs + .28, -.255], [-.14, 0, 0]); const g2 = surf(14, 8, (u, v) => { const [x, y] = sq(1 - u, v), a = x * .77, r = .316; return [Math.sin(a) * r, y * .158, .3 - Math.cos(a) * r]; }, { uv: [.45, .3] }); skin(n, g2, m, [0, hs + .28, -.255], [-.14, 0, 0]);
      const rim = superRing(1.54, .316, 4, 40).map(([a, y]) => { const q = new THREE.Vector3(Math.sin(a) * .308, y, .3 - Math.cos(a) * .308).applyEuler(new THREE.Euler(-.14, 0, 0)); return [q.x, q.y + hs + .28, q.z - .255]; }); n.tube({ points: rim, closed: true, r: .012, seg: 6, steps: 44, mat: m });
      n.solid({ at: [0, hs - .1, 0], size: [.44, .12, .42] }); n.solid({ c: [0, hs + .28, -.25], size: [.42, .3, .06], rot: [-.14, 0, 0] });
    };
    if (!(o.id && P.live)) { body(B.at([0, 0, 0], o.turn || 0)); if (o.sit) sitSpot(P, o.sit, [0, .6, .02], 0, { label: o.label }); return { ...P, h: hs }; }
    const n = part(P, [0, 0, 0], 0, body, { body: 'kinematic' }), y0 = P.yaw; let a = saved(o.id, o.turn || 0), v = 0; const set = () => { n.obj.rotation.set(0, y0 + a, 0); n.sync(); }; n.obj.rotation.set(0, y0 + a, 0); n.sync(true);
    const run = { tick(dt) { a += v * dt; v *= Math.exp(-1.5 * dt); set(); if (Math.abs(v) > .05) return true; G.state.obj(o.id, +a.toFixed(2)); return false; } }, push = k => { v = clamp(v + k, -7, 7); G.interact.animate(run); };
    G.interact.add({ id: o.id, node: n, box: false, assist: false, label: o.label || '旋轉椅', verb: '轉一下', use: () => { push(3.2 * (a % 2 > 1 ? -1 : 1)); snd('cabinet', n, .35, 1.3); }, drag: { move: dx => push(dx * .02) } });
    if (o.sit) sitSpot(P, o.sit, [0, .6, .02], 0, { label: o.label }); return { ...P, node: n, h: hs };
  },
  /** 沙發。seats 1–3；kind:'leather'|'velvet'|'fabric'；style:'club' 捲臂拉扣｜'modern' 細腳方墊；lift:true（id.lift）或自訂 id：最左邊坐墊可掀，回傳 under.at(x,z) */
  sofa(z, o = {}) {
    if (o.lift === true) o = { ...o, lift: o.id ? o.id + '.lift' : null };
    const { seats: n = 2, kind = 'leather', style = 'club' } = o, P = ctx(z, o), B = P.B, club = style === 'club', sm = stuff(kind, o.color), sw = o.seatW || (n === 1 ? .56 : .6), arm = club ? .17 : .075, W = n * sw + arm * 2, D = club ? .86 : .8, hs = .43, ha = club ? .62 : .56, hb = club ? .84 : .8, m = wood(o.wood || (club ? C.ebony : C.teak)); let under = null;
    const inner = n * sw, zb = -D / 2, bt = club ? .2 : .14;
    if (club) {
      bx(B, 0, .085, .01, W - .06, .2, D - .07, sm, .02); for (const x of [-1, 1]) for (const k of [-1, 1]) turned(B, x * (W / 2 - .09), 0, k * (D / 2 - .09), .032, .09, m, TURN.bun, 12);
      const prof = []; { const a = arm / 2, R = a + .012, yc = ha - .1 - R + .012; prof.push([-a + .022, 0], [a - .022, 0], [a - .022, yc - .075], [a - .012, yc - .06]); for (let i = 0; i <= 16; i++) { const t = -.7 + i / 16 * (PI + 1.4); prof.push([Math.cos(t) * R, yc + Math.sin(t) * R]); } prof.push([-a + .012, yc - .06], [-a + .022, yc - .075]); } // 捲臂斷面
      for (const x of [-1, 1]) { const ax = x * (inner / 2 + arm / 2); skin(B, prism(prof, D - .08, .02), sm, [ax, .1, -D / 2 + .04]); const cx = 0, my = prof.reduce((a, q) => Math.max(a, q[1]), 0) * .5; for (let i = 3; i < prof.length - 1; i++) { const [a, b] = [prof[i], prof[(i + 1)]], m0 = [(a[0] + b[0]) / 2 * .84, (a[1] + b[1]) / 2 - .0 - .013 * Math.sign((a[1] + b[1]) / 2 - (ha - .2))]; if (m0[1] > .1) B.sphere({ c: [ax + m0[0], .1 + m0[1], D / 2 - .0405], r: .0058, seg: 6, rings: 4, scale: [1, 1, .6], mat: 'brass' }); } B.solid({ c: [ax, ha / 2, 0], size: [arm, ha, D - .04], surface: 'carpet' }); }
      const back = cushion(W - .04, .2, hb - .26, { puff: .5, n: 6, seg: [n * 14 + 4, 4, 14] }); backTuft(back, W - .04, hb - .26, n * 3); skin(B, back, sm, [0, .26 + (hb - .26) / 2 + .02, zb + .14], [PI / 2 - .13, 0, 0]);
      B.geom(new THREE.CapsuleGeometry(.062, W - .2, 6, 14), sm, { c: [0, hb - .01, zb + .075], rot: [0, 0, PI / 2], uv: 1.2 }); bx(B, 0, .12, zb + .045, W - .05, hb - .16, .06, sm, .02);
    } else {
      for (const s of [-1, 1]) { bx(B, 0, .2, s * (D / 2 - .06), W - .04, .05, .035, m, .008); bx(B, s * (W / 2 - .03), .2, 0, .035, .05, D - .1, m, .008); for (const k of [-1, 1]) rod(B, [s * (W / 2 - .05), 0, k * (D / 2 - .08)], [s * (W / 2 - .09), .21, k * (D / 2 - .13)], .013, m, 10, .021); beam(B, [s * (W / 2 - .03), .22, D / 2 - .1], [s * (W / 2 - .03), ha - .02, D / 2 - .13], .032, .036, m, .008); beam(B, [s * (W / 2 - .03), .22, zb + .1], [s * (W / 2 - .03), ha - .02, zb + .07], .032, .036, m, .008); bc(B, s * (W / 2 - .03), ha, -.02, .062, .024, D - .12, m, .011); B.solid({ c: [s * (W / 2 - .03), ha / 2, 0], size: [.07, ha, D - .1] }); }
      bx(B, 0, .245, .02, inner - .01, .03, D - .12, matte('#2a2119'), .004); beam(B, [0, .25, zb + .1], [0, hb - .1, zb + .035], inner, .02, m, .006);
      for (let i = 0; i < n; i++) pad(B, -inner / 2 + sw * (i + .5), .56, zb + .16, sw - .012, .15, .46, sm, { puff: .42, n: 6, seg: 10, tuft: [2, 2, .012], rot: [PI / 2 - .2, 0, 0] });
    }
    const top = hs + (club ? .02 : .0), cz = club ? .06 : .045, cd = D - (club ? .2 : .14), one = (b, x, y) => { pad(b, x, y, cz, sw - .006, club ? .19 : .16, cd, sm, { puff: .32, n: 7, seg: 12 }); for (const h of [-.034, .034]) b.tube({ points: superRing(sw - .008, cd - .002, 7).map(q => [x + q[0], y + h, cz + q[1]]), closed: true, r: .0045, seg: 5, steps: 72, mat: sm }); };
    const yc = top - (club ? .075 : .07);
    for (let i = 0; i < n; i++) { const x = -inner / 2 + sw * (i + .5); if (i === 0 && o.lift && P.live) { const y0 = yc - .08, z0 = cz - cd / 2 + .05, H = P.zone.hinged({ id: o.lift, ...P.put([x, y0, z0]), axis: 'x', angle: -.95, speed: 1.6, build: b => one(b.at([0, 0, 0]), 0, 0, cz), label: '坐墊', verb: '掀起來', sounds: { open: 'cloth', close: 'cloth', shut: 'cloth' }, box: { c: [0, .08, cd / 2 - .05], half: [sw / 2 - .02, .1, cd / 2 - .03] } }); H.node.obj.children.forEach(k => { if (k.isMesh) k.position.set(0, .08, -z0); }); under = { inside: o.lift, at: (dx = 0, dz = 0, up = 0) => P.W([x + dx, (club ? .286 : .276) + up, cz + dz]), size: [sw - .1, cd - .15] }; } else one(B, x, yc); }
    B.solid({ at: [0, .08, .02], size: [inner, club ? .2 : .19, D - .1], surface: 'carpet' }); if (!o.lift) B.solid({ at: [0, .28, .06], size: [inner, hs - .28, cd], surface: 'carpet' }); else if (n > 1) B.solid({ at: [sw / 2, .28, .06], size: [inner - sw, hs - .28, cd], surface: 'carpet' }); B.solid({ c: [0, hb / 2 + .02, zb + .1], size: [W, hb, .18], rot: [-.08, 0, 0], surface: 'carpet' });
    if (o.sit) sitSpot(P, o.sit, [n > 1 ? sw * (n - 1) / 2 : 0, .55, .1], 0, { label: o.label || '沙發', size: [sw, .5, .6] });
    return { ...P, h: hs, w: W, d: D, under, on: (x = 0, zz = 0, up = 0) => P.W([x, hs + .015 + up, zz]) };
  },
  /** 單人扶手椅（club 或 modern，同 sofa 選項） */
  armchair(z, o = {}) { return seats.sofa(z, { label: '扶手椅', ...o, seats: 1 }); },
  /** 貴妃椅：高枕在 −x 端 */
  chaise(z, o = {}) {
    const P = ctx(z, o), B = P.B, sm = stuff(o.kind || 'velvet', o.color || '#274b40'), m = wood(o.wood || C.ebony), L = 1.75, D = .68, hs = .42;
    for (const x of [-1, 1]) for (const k of [-1, 1]) { B.tube({ points: [[x * (L / 2 - .16), .22, k * (D / 2 - .07)], [x * (L / 2 - .1), .13, k * (D / 2 - .05)], [x * (L / 2 - .13), .05, k * (D / 2 - .045)], [x * (L / 2 - .08), .012, k * (D / 2 - .03)]], r: .019, seg: 8, steps: 12, mat: m }); B.sphere({ c: [x * (L / 2 - .075), .016, k * (D / 2 - .028)], r: .022, seg: 10, rings: 8, scale: [1, .7, 1], mat: m }); }
    bx(B, 0, .19, 0, L - .12, .055, D - .04, m, .014); for (let i = 0; i < 2; i++) B.box({ c: [0, .217, (i ? 1 : -1) * (D / 2 - .0195)], size: [L - .2, .004, .002], mat: 'brass' });
    pad(B, .07, .335, 0, L - .3, .22, D - .03, sm, { puff: .28, n: 8, seg: 16, tuft: [7, 3, .016] });
    const line = []; for (let i = 0; i <= 12; i++) { const t = i / 12; line.push([-L / 2 + .27 - .2 * Math.pow(t, 1.25), .24 + .5 * t]); } const e = line[12]; for (let i = 1; i <= 9; i++) { const a = i / 9 * PI * 1.15; line.push([e[0] - .05 + Math.cos(a + .3) * .05, e[1] + Math.sin(a + .3) * .05]); }
    skin(B, prism(ribbon(line, k => k < .6 ? .036 : .036 - .016 * (k - .6) / .4), D - .05, .014), sm, [0, 0, -(D - .05) / 2]); for (const s of [-1, 1]) B.tube({ points: line.map(p => [p[0], p[1], s * (D / 2 - .021)]), r: .013, seg: 7, steps: 40, mat: m });
    B.geom(new THREE.CapsuleGeometry(.07, D - .24, 6, 14), sm, { c: [-L / 2 + .33, .49, 0], rot: [PI / 2, 0, 0], uv: 1.2 }); for (const s of [-1, 1]) B.sphere({ c: [-L / 2 + .33, .49, s * (D / 2 - .05)], r: .014, seg: 8, rings: 6, mat: 'brass' });
    B.solid({ at: [.05, .19, 0], size: [L - .1, hs - .19, D - .03], surface: 'carpet' }); B.solid({ at: [-L / 2 + .12, .2, 0], size: [.22, .52, D - .05], surface: 'carpet' });
    if (o.sit) sitSpot(P, o.sit, [.25, .55, .05], 0, { label: o.label || '貴妃椅', size: [.8, .5, .6] });
    return { ...P, h: hs, on: (x = 0, zz = 0, up = 0) => P.W([x, hs + .015 + up, zz]) };
  },
  /** 凳子。style:'wood' 圓木凳｜'tufted' 拉扣流蘇圓凳｜'piano' 可旋高低琴凳造型 */
  stool(z, o = {}) {
    const P = ctx(z, o), st = o.style || 'wood', hs = o.h || (st === 'tufted' ? .46 : .45), m = o.mat || wood(o.color || C.walnut);
    const build = B => {
      if (st === 'wood') { spin(B, 0, hs - .03, 0, [[.14, 0], [.158, .006], [.162, .016], [.158, .026], [.15, .03]], m, 26); disc(B, 0, hs, 0, .152, m, 26); disc(B, 0, hs - .03, 0, .14, m, 20, true); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4, X = Math.sin(a), Z = Math.cos(a); rod(B, [X * .185, 0, Z * .185], [X * .105, hs - .028, Z * .105], .0125, m, 10, .017); } for (const [y, k] of [[.15, 0], [.21, 1]]) for (const s of [-1, 1]) { const r = .185 - .08 * y / hs, q = r * .7071; k ? rod(B, [-q, y, s * q], [q, y, s * q], .008, m) : rod(B, [s * q, y, -q], [s * q, y, q], .008, m); } }
      else { const sm = stuff(o.seat || 'velvet', o.fabric || '#7c1620'), R = o.r || .21; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4; turned(B, Math.sin(a) * (R - .045), 0, Math.cos(a) * (R - .045), .022, hs - .16, m, TURN.baluster, 12); } spin(B, 0, hs - .17, 0, [[R - .03, 0], [R - .008, .004], [R - .006, .03], [R - .02, .034]], m, 28); skin(B, tuftDisc(R, .13), sm, [0, hs - .125, 0]); if (o.fringe !== false) { const nF = 92; for (let i = 0; i < nF; i++) { const a = i / nF * TAU; B.cyl({ c: [Math.sin(a) * (R + .004), hs - .175, Math.cos(a) * (R + .004)], r: .0036, r2: .0028, h: .062, seg: 4, mat: velvet(o.fringeColor || '#a3772f'), open: true, rot: [0, a, 0] }); } B.torus({ c: [0, hs - .142, 0], r: R + .002, t: .0055, seg: 6, steps: 40, rot: [PI / 2, 0, 0], mat: velvet(o.fringeColor || '#a3772f') }); } }
      B.solid({ at: [0, 0, 0], size: [.3, hs, .3] });
    };
    const s = movable(P, o, build, [[[0, hs / 2, 0], [.15, hs / 2, .15]]], [0, 0, .3], '凳子'); if (o.sit) sitSpot(P, o.sit, [0, .6, 0], 0, { label: o.label || '凳子' }); return { ...P, ...s, h: hs, on: (x = 0, zz = 0, up = 0) => P.W([x, hs + up, zz]) };
  },
  /** 吧台高腳椅：鍍鉻柱、皮面 */
  barStool(z, o = {}) {
    const P = ctx(z, o), B = P.B, hs = o.h || .76, sm = stuff(o.seat || 'leather', o.fabric || '#7b1d1f'), c = chrome();
    spin(B, 0, 0, 0, [[.2, 0], [.205, .006], [.2, .014], [.1, .03], [.045, .05], [.032, .09], [.026, .1], [.026, hs - .1], [.05, hs - .085], [.05, hs - .07]], c, 24); B.torus({ c: [0, .24, 0], r: .155, t: .011, seg: 8, steps: 28, rot: [PI / 2, 0, 0], mat: c }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; rod(B, [0, .24, 0], [Math.sin(a) * .155, .24, Math.cos(a) * .155], .007, c); }
    const seat = n => { spin(n, 0, hs - .072, 0, [[.16, 0], [.182, .004], [.186, .02], [.182, .036]], c, 28); skin(n, tuftDisc(.18, .085, 5), sm, [0, hs - .038, 0]); };
    solid(B, 0, 0, 0, .3, hs - .02, .3, 'metal'); if (!(o.id && P.live)) seat(B); else { const n = part(P, [0, 0, 0], 0, seat); let v = 0, run = { tick(dt) { n.obj.rotation.y += v * dt; v *= Math.exp(-1.3 * dt); return Math.abs(v) > .05; } }; G.interact.add({ id: o.id, node: n, assist: false, label: o.label || '高腳椅', verb: '轉一下', use: () => { v = 7; G.interact.animate(run); snd('cabinet', n, .25, 1.5); } }); }
    if (o.sit) sitSpot(P, o.sit, [0, hs, 0], 0, { label: o.label || '高腳椅', lift: .22 }); return { ...P, h: hs };
  },
};
/* 靠背菱形拉扣：對朝上的一面加深凹點（之後整體轉成朝前） */
function backTuft(g, w, h, cols) { const p = g.attributes.position, rows = 2; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y <= .01) continue; const u = (p.getX(i) / w + .5) * cols, v = (p.getZ(i) / h + .5) * rows; let q = 0; for (let r = 0; r <= rows; r++) { const off = r & 1 ? .5 : 0, du = (u - off) - Math.round(u - off), dv = v - r; q = Math.max(q, Math.exp(-(du * du + dv * dv * .5) * 26)); } const e = 1 - Math.pow(Math.abs(p.getX(i) / w * 2), 6); p.setY(i, y - .032 * q * e); } g.computeVertexNormals(); }
/** 拉扣圓墊（極座標網格） */
export function tuftDisc(R, h, n = 6, nu = 48, nv = 14) { const btn = [[0, 0]]; for (let i = 0; i < n; i++) btn.push([Math.sin(i / n * TAU) * R * .52, Math.cos(i / n * TAU) * R * .52]); const g = surf(nu, nv, (u, v) => { const a = -u * TAU, t = v * 1.28, k = Math.min(1, t), r = t <= 1 ? Math.pow(k, .92) * R : R * (1 + .012 * Math.sin((t - 1) / .28 * PI)), x = Math.sin(a) * r, z = Math.cos(a) * r; let y = t <= 1 ? h * Math.pow(Math.max(0, 1 - Math.pow(k, 3.4)), .5) * .62 + h * .38 : h * .38 * (1 - (t - 1) / .28) - .02; for (const b of btn) { const d = Math.hypot(x - b[0], z - b[1]) / R; y -= h * .34 * Math.exp(-d * d * 90) + h * .1 * Math.exp(-d * d * 14); } if (k > .5 && t < 1.05) y -= h * .05 * Math.pow(Math.abs(Math.cos(a * n / 2)), 14) * Math.min(1, (k - .5) * 5); return [x, y, z]; }, { uv: [R * TAU, R * 1.3], closeU: true }); return g; }
