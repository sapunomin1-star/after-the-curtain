// 牆內保險箱：0–99 轉盤、三片鎖輪、鎖閂與厚門。號碼不寫在任何地方，只能聽、或看監針的抖動。
// 尺寸：門框 .52×.52，箱體深 .32（嵌入牆內；牆上需留 .47×.47 的洞，或給 proud 讓箱體凸出牆面）。at＝門面中心，前方建議留 1.2 m（開門時玩家會自動退到離門面 .9 m；退不開時門照樣全開），門往左開。
import * as THREE from 'three';
import { G, hash, rng, smooth } from '../../core/g.js';
import { Openable } from '../../world/objects.js';
import { Atlas, Spring, bench, tween, wait, sfx, live, turned, FONT, where, STEEL, enamel } from './shared.js';

const T = Math.PI * 2, mod = x => ((x % 100) + 100) % 100, near = (a, b) => Math.abs(((a - b) % 100 + 150) % 100 - 50);

export const safe = api => function (zone, { id = 'safe', at, rot = 0, proud = 0, label = '保險箱', onOpen }) {
  const key = 'safe:' + id, st = api.state(key), op = 'safe.' + id, base = zone.at(at, rot), B = base.at([0, 0, proud]);
  if (!st.c) { const r = rng(hash(id + '|' + (G.state.S.created || 1)) & 0x7fffffff), pick = (...no) => { let n; do n = 6 + Math.floor(r() * 88); while (no.some(x => near(x, n) < 14)); return n; }; for (let i = 0; i < 9; i++) r(); const a = pick(), b = pick(a), c = pick(a, b); st.c = [a, b, c]; st.d = 0; st.w = [-150, -100, -50]; }
  /* —— 箱體 —— */
  const steel = enamel('#35443e'), raw = STEEL, felt = ['velvet', { color: '#27443a' }], W = .46, D = .32, t = .022;
  for (const s of [-1, 1]) { B.box({ c: [s * (W / 2 - t / 2), 0, -D / 2 + .004], size: [t, W, D], mat: steel, faces: { [s < 0 ? 'px' : 'nx']: felt } }); B.box({ c: [0, s * (W / 2 - t / 2), -D / 2 + .004], size: [W, t, D], mat: steel, faces: { [s < 0 ? 'py' : 'ny']: felt } }); }
  B.box({ c: [0, 0, -D + t / 2], size: [W, W, t], mat: steel, faces: { pz: felt } });
  for (const s of [-1, 1]) { B.box({ c: [s * .243, 0, .003], size: [.034, .52, .022], mat: raw, bevel: .004 }); B.box({ c: [0, s * .243, .003], size: [.452, .034, .022], mat: raw, bevel: .004 }); }
  for (const x of [-.243, .243]) for (const y of [-.243, .243]) B.sphere({ c: [x, y, .015], r: .007, seg: 10, scale: [1, 1, .5], mat: raw });
  B.box({ c: [0, .098, -.2], size: [W - t * 2, .008, .2], mat: raw }); // 上層隔板
  B.solid({ c: [0, 0, -D + .01], size: [W, W, .02], surface: 'metal' });
  /* —— 內部節點 —— */
  const inner = zone.node(B.world([0, -W / 2 + t, -.155]), B.yaw(), { body: 'none' });
  const lamp = zone.light({ at: B.world([.12, .06, -.06]), color: '#ffdcae', intensity: 1.1, distance: .9, on: false, circuit: null, priority: 6 });
  /* —— 門 —— */
  const A = new Atlas(1024, 900), dw = .412, hx = -dw / 2, door = zone.node(B.world([hx, 0, .012]), B.yaw()), dt = .062, X = dw / 2;
  door.box({ c: [X, 0, -dt / 2 + .004], size: [dw, dw, dt], mat: steel, bevel: .006, solid: true }); door.box({ c: [X, 0, .006], size: [dw - .05, dw - .05, .01], mat: steel, bevel: .004 });
  door.box({ c: [X, 0, -dt - .004], size: [dw - .07, dw - .08, .016], mat: raw, bevel: .003 }); for (const y of [-.12, 0, .12]) door.cyl({ c: [.03, y, -dt - .013], r: .006, h: .004, axis: 'z', seg: 8, mat: 'brass' });
  for (const s of [-1, 1]) { door.cyl({ c: [-.004, s * .14, -.002], r: .011, h: .07, seg: 14, mat: raw }); door.sphere({ c: [-.004, s * .177, -.002], r: .011, seg: 10, mat: raw }); }
  const dc = [X, .045, .012], hc = [X, -.118, .012];
  A.plate(door, { c: [X, .171, .0135], size: [.2, .036], ppm: 2400, lines: [['永 固 金 庫', 1], ['霧港鎖廠　第四一七號', .42, { gap: .16 }]] });
  A.plate(door, { c: [X - .127, -.118, .0135], size: [.1, .098], ppm: 3400, screws: false, pad: .1, lines: [['左轉三圈', 1], ['右轉二圈', 1], ['左轉一圈', 1], ['過號不可倒退', .6, { weight: 500 }], ['須再繞一整圈', .6, { weight: 500 }]] });
  A.plate(door, { c: [X + .127, -.118, .0135], size: [.1, .098], ppm: 3400, screws: false, pad: .1, lines: [['號碼對準', 1], ['扳動把手', 1], ['輕　轉', .8, { weight: 500 }], ['齒落有聲', .8, { weight: 500 }]] });
  // 轉盤座、刻度與監針
  door.lathe({ at: dc, rot: [Math.PI / 2, 0, 0], points: [[0, 0], [.084, 0], [.086, .003], [.084, .007], [.0755, .009], [.0735, .005], [0, .005]], mat: raw, seg: 48 });
  door.extrude({ shape: [[-.007, .0885], [.007, .0885], [0, .0745]], depth: .006, at: [dc[0], dc[1], .017], mat: ['plain', { color: '#17181a', rough: .4 }] });
  door.box({ c: [X, .1365, .0155], size: [.03, .012, .007], mat: 'brass', bevel: .002 });
  // 監針要看得見：紅漆長針架在轉盤前面，聲音關掉時就靠它
  const needle = door.child([X, .1365, .0295], 0, { body: 'none' }); needle.extrude({ shape: [[-.0021, .005], [.0021, .005], [.0009, -.034], [-.0009, -.034]], depth: .0012, at: [0, 0, 0], mat: ['plain', { color: '#c22a1c', rough: .42 }] }); needle.cyl({ c: [0, 0, -.004], r: .0042, h: .0125, axis: 'z', seg: 14, mat: 'brass' }); needle.done();
  const dial = door.child([dc[0], dc[1], dc[2] + .0055], 0, { body: 'none' }), blk = ['plain', { color: '#121313', rough: .34 }];
  dial.lathe({ at: [0, 0, 0], rot: [Math.PI / 2, 0, 0], points: [[0, 0], [.07, 0], [.0715, .002], [.0715, .007], [.07, .0088], [.037, .0088], [.03, .0125], [.0285, .016]], mat: blk, seg: 60 });
  { const s = []; for (let i = 0; i < 72; i++) { const a = i / 72 * T, r = i % 2 ? .0262 : .0278; s.push([Math.cos(a) * r, Math.sin(a) * r]); } dial.extrude({ shape: s, depth: .024, at: [0, 0, .012], mat: blk }); dial.cyl({ c: [0, 0, .037], r: .0245, r2: .022, h: .003, axis: 'z', seg: 32, mat: raw }); }
  { const R = .07, px = 460, r = A.region(px, px, (x, w) => { x.fillStyle = '#131414'; x.fillRect(-2, -2, w + 4, w + 4); x.translate(w / 2, w / 2); x.strokeStyle = x.fillStyle = '#efe8d2'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 100; i++) { x.save(); x.rotate(i / 100 * T); const k = w / 2, L = i % 10 === 0 ? .15 : i % 5 === 0 ? .115 : .075; x.lineWidth = i % 5 ? 1.5 : 2.6; x.beginPath(); x.moveTo(0, -k * .975); x.lineTo(0, -k * (.975 - L)); x.stroke(); if (i % 10 === 0) { x.font = `700 ${k * .145}px ${FONT.latin}`; x.fillText(String(i), 0, -k * .73); } x.restore(); } }); const g = new THREE.RingGeometry(.037, R, 72, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / R / 2 + .5, p.getY(i) / R / 2 + .5); dial.geom(A.fit(g, r), A.mat, { c: [0, 0, .0092], uv: 'keep' }); }
  dial.done();
  // 三輻把手
  door.lathe({ at: hc, rot: [Math.PI / 2, 0, 0], points: [[0, 0], [.03, 0], [.031, .004], [.024, .009], [0, .009]], mat: raw, seg: 30 });
  const handle = door.child([hc[0], hc[1], hc[2] + .009], 0, { body: 'none' }); handle.cyl({ c: [0, 0, .012], r: .0125, r2: .011, h: .026, axis: 'z', seg: 20, mat: raw }); handle.sphere({ c: [0, 0, .026], r: .0125, seg: 16, scale: [1, 1, .6], mat: 'brass' });
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * T / 3, u = [Math.cos(a), Math.sin(a)]; handle.cyl({ c: [u[0] * .027, u[1] * .027, .018], r: .0045, h: .044, rot: [0, 0, a - Math.PI / 2], seg: 10, mat: raw }); handle.sphere({ c: [u[0] * .052, u[1] * .052, .018], r: .0088, seg: 14, mat: 'brass' }); }
  handle.done();
  const bolts = door.child([dw, 0, -.034], 0, { body: 'none' }); for (const y of [-.12, 0, .12]) bolts.cyl({ c: [-.004, y, 0], r: .0115, h: .05, axis: 'x', seg: 16, mat: STEEL }); bolts.done(); door.done(); door.impact = 'metal'; door.boxes = [[[X, 0, -.03], [dw / 2, dw / 2, .035]]];
  /* —— 鎖輪邏輯：d 為未折返的刻度；w 由外而內依序被帶動 —— */
  const N = new Spring(0, 520, 15), kick = new Spring(0, 900, 34); let busy = false, lastTick = 0, act = [false, false, false], drag = 0;
  const paintDial = () => { dial.obj.rotation.z = mod(st.d + kick.x) / 100 * T; needle.obj.rotation.z = N.x; };
  const hitGate = (strong, dir) => { N.v += dir * (strong ? 17 : 12); kick.v += dir * 42; sfx('safeclick', dial, strong ? 1 : .8, strong ? .62 : .78); };
  const pick = n => { N.v += (n % 2 ? 1 : -1) * 1.1; sfx('ratchet', dial, .3, .7 + n * .1); };
  function step(s) {
    const d0 = st.d, w = st.w; st.d += s; const o = [...w]; let lead = st.d; for (let i = 2; i >= 0; i--) { if (lead - w[i] > 100) w[i] = lead - 100; else if (lead - w[i] < 0) w[i] = lead; lead = w[i]; }
    const mv = w.map((x, i) => Math.abs(x - o[i]) > 1e-6); for (let i = 2; i >= 0; i--) if (mv[i] && !act[i]) pick(3 - i); act = mv;
    if (Math.floor(d0) !== Math.floor(st.d)) { const now = performance.now(); if (now - lastTick > 34) { lastTick = now; sfx('tick', dial, .22, 1.25); } N.v += Math.sign(s) * .35; }
    const ok = k => near(w[k], st.c[k]) <= 1.01, cross = k => { const a = o[k] - st.c[k], b = w[k] - st.c[k]; const f = s > 0 ? Math.floor : Math.ceil; return mv[k] && f(a / 100) !== f(b / 100); };
    if (s > 0) { if (mv[0]) { if (cross(0)) hitGate(false, 1); } else if (!mv[1] && ok(0) && ok(1) && cross(2)) hitGate(true, 1); } else if (!mv[0] && ok(0) && cross(1)) hitGate(false, -1);
  }
  const move = q => { const n = Math.ceil(Math.abs(q) / .25); for (let i = 0; i < n; i++) step(q / n); paintDial(); };
  const settle = () => { const r = Math.round(st.d); if (Math.abs(r - st.d) > .001) { const a = act; move(r - st.d); act = a; } st.d = r; const k = Math.floor(st.d / 100) * 100; if (Math.abs(k) >= 1000) { st.d -= k; st.w = st.w.map(x => x - k); } G.state.touch(); };
  const aligned = () => st.w.every((x, i) => near(x, st.c[i]) <= 1.01);
  /* —— 開合 —— */
  // 門往外掃 .5 m：玩家貼太近時先退半步，門不會打到人又彈回去
  const stepBack = () => { const p = G.player, c = B.world([0, 0, 0]), y = B.yaw(), nx = Math.sin(y), nz = Math.cos(y), dx = p.pos.x - c.x, dz = p.pos.z - c.z, f = dx * nx + dz * nz, side = dx * nz - dz * nx; if (p.seat || p.tween || f < 0 || f > .86 || Math.abs(side) > .75 || Math.abs(p.pos.y - c.y) > 2.2) return; const k = .9 - f, to = new THREE.Vector3(p.pos.x + nx * k, p.pos.y, p.pos.z + nz * k); if (G.physics.capsuleFree({ x: to.x, y: to.y + .05, z: to.z }, p.height - .05, .27, p.body)) p.moveAlong([to], .3 + k * .5); };
  const O = new Openable({ id: op, speed: .75, blocksPlayer: false, parts: [{ node: door, apply: a => { door.obj.rotation.set(0, B.yaw() - 2.05 * a, 0); } }], sounds: { open: 'metaldoor', close: 'metaldoor', shut: 'metalshut' }, onOpen: () => { lamp.set(true); stepBack(); }, onRest: o => lamp.set(o.amount > .1) });
  O.zone = zone.id; O.at = where(door); O.locked = () => !st.done; O.unlock = () => unlock(true); G.interact.openables.set(inner, O);
  const bolt = k => { bolts.obj.position.x = dw - .034 * k; handle.obj.rotation.z = -Math.PI / 2 * k; };
  function unlock(quiet) { if (st.done) return; api.solved(key); bolt(1); if (!quiet) sfx('unlock', door); G.bus.emit('unlock', { id: op }); }
  function pull() {
    if (busy) return; busy = true;
    if (!st.done && !aligned()) { sfx('locked', handle, .8); tween(.34, k => { handle.obj.rotation.z = -Math.sin(k * Math.PI) * .16; }, () => { busy = false; }); return; }
    sfx('safeopen', handle); tween(.7, k => bolt(smooth(k)), () => { unlock(true); view?.close(); wait(.12, () => { O.go(1); busy = false; onOpen?.(); }); });
  }
  let view = null; bolt(st.done ? 1 : 0); paintDial(); lamp.set(O.amount > .1);
  const open = () => {
    view = bench(zone, B, { id: key, title: label, hint: '按住轉盤繞圈拖曳　滾輪一格一格轉　點把手扳動', cam: { at: [0, -.012, .6], look: [0, -.03, 0], fov: 47 }, lamp: [-.3, .32, .5], lampI: .7,
      parts: [{ obj: dial.obj, label: '轉盤', verb: '轉動', drag: (dx, dy, p, e) => { const a = turned(dial, dx, dy, e); if (a) { drag = 1; move(-a / T * 100); } }, end: () => { drag = 0; settle(); }, wheel: s => { move(-s); settle(); } }, { obj: handle.obj, label: '把手', verb: '扳動', use: pull }],
      wheel: s => { move(-s); settle(); }, onKey: a => { if (a === 'left' || a === 'right') { move(a === 'left' ? 1 : -1); settle(); return true; } if (a === 'use') { pull(); return true; } }, onClose: () => { view = null; } });
  };
  live(zone, dt => { if (N.still && kick.still && !drag) return; N.step(dt); kick.step(dt); paintDial(); });
  G.interact.add({ id: op, node: door, box: false, assist: false, range: 1.9, zone: zone.id, label, verb: () => st.done ? O.goal > .5 ? '關上' : '打開' : '試著打開', openable: O, use: () => { if (!st.done) return open(); O.toggle(); }, drag: { move: (dx, dy) => { if (st.done) O.push(-dy * .008 + dx * .004); } } });
  return { node: inner, inside: inner, id: op, op: O, door, open, state: st, test: { move, settle, pull, aligned } };
};
