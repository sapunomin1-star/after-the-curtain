// 人物系統：照行程生活、走路、開門、上下樓、坐下、注意到玩家、說話與旁聽、存讀檔。
// 外觀與動作在 figure*.js，行程與台詞在 schedule.js。npc.yaw 與錨點相同（0＝北 −z）；人偶局部 +z 為正面，兩者相差 π。
import * as THREE from 'three';
import { G, clamp, damp, lerp, smooth, angleDiff } from '../core/g.js';
import { GROUP } from '../engine/physics.js';
import { PEOPLE } from '../story/data.js';
import { ANCHORS } from '../world/layout.js';
import { Figure, prepareFigure, kitAhead, makeFigure, setFigurePose, tickProps } from './figure.js';
import { POSES } from './figure-pose.js';
import { SCHEDULE, TALKS, STRANGER, PRIVATE, REACT } from './schedule.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, IDS = ['shen', 'ye', 'lu', 'gao', 'zhao', 'man', 'zhou'];
const PACE = { shen: 1.12, ye: 1.42, lu: 1.3, gao: 1.34, zhao: 1.4, man: 1.16, zhou: 1.12 }, TALL = { shen: 1.665, ye: 1.63, lu: 1.74, gao: 1.72, zhao: 1.76, man: 1.68, zhou: 1.7 }, RUN = 3.1, R = .24;
/* 沒有座位時改用的站姿；談話中不適合繼續做的動作改成較中性的姿勢 */
const UPRIGHT = { sit: 'stand', sitlean: 'stand', desk: 'read', write: 'read', sitread: 'read', sitdrink: 'drink', sitsmoke: 'smoke', sitphone: 'phone' };
const POLITE = { sing: 'mic', write: 'desk', sitphone: 'desk', phone: 'stand', work: 'stand', camera: 'stand', look: 'stand', window: 'stand', rail: 'stand', read: 'stand', sitread: 'sit', drink: 'stand', run: 'stand', walk: 'stand', crouch: 'stand' };
/* 事件只給地點時的預設動作；能邊走邊拿的東西 */
const PLACE_POSE = { 'electric.panel': 'work', 'booth.locker': 'work', 'lot.car': 'work', 'lobby.pillar': 'arms', 'gao2.study': 'work' }, PORTABLE = new Set(['suitcase', 'reel_white', 'reel_black', 'tin', 'torch', 'umbrella', 'camera', 'papers']);
/* 玩家待在裡面時，主人就算在場也不算招待（自己家） */
const STRICT = new Set(['gao1', 'gao2']), BUSY = ['homecoming', 'intruder', 'movereel', 'tail'];

export function makeNpcs() {
  const list = new Map(), seats = new Map(), closing = [], a0 = V(), a1 = V(), a2 = V(), d0 = V(), DOWN = { x: 0, y: -1, z: 0 }, talk = { cur: null, i: 0, wait: 0, cut: false, heard: 0 };
  let acc = 0, frozen = false, eyeP = V(), seq = 0, pz = null, blackT = 0;
  const S = () => G.state.S, now = () => G.state.S.time, flag = id => G.state.S.flags[id], rnd = (a, b) => a + Math.random() * (b - a), node = id => G.nav.nodes.get(id), save = id => S().npc[id] ||= {};

  class Npc {
    constructor(id) {
      Object.assign(this, { id, name: PEOPLE[id].name, pos: V(), yaw: 0, zone: null, activity: '', pose: 'stand', mood: 'calm', talking: false, speaking: false, offstage: false });
      this.obj = new THREE.Group(); this.obj.name = 'npc.' + id; this.obj.visible = false; this.fig = null; this.coat = false;
      Object.assign(this, { plan: null, ov: null, cmd: null, holdX: null, at: null, goal: undefined, node: null, way: null, i: 0, seg: null, from: V(), vel: V(), speed: 0, vy: 0, spot: null, phase: 'idle', ph: 0, halt: 0, side: 0, block: 0, soft: 0, full: false, gone: false, step: 0, sayT: 0, lookV: null, lookT: 0, eyeT: rnd(0, 3), eyeOn: false, seeP: false, sus: 0, welcome: null, tail: 0, tails: 0, glance: 0, greetT: 0, idleT: rnd(8, 20), barkT: 0, torchT: 0, noisy: 0, noiseT: 0, faceT: 0, opened: null, sense: rnd(0, .2), lost: 0 });
    }
    get trust() { return save(this.id).trust ?? 30; } set trust(v) { save(this.id).trust = v; }
    get alert() { return save(this.id).alert ?? 0; } set alert(v) { save(this.id).alert = v; }
    get stress() { return save(this.id).stress ?? 0; } set stress(v) { save(this.id).stress = v; }
    get asked() { return save(this.id).asked ||= {}; } get memory() { return save(this.id).memory ||= []; }
    get moving() { return this.phase === 'walk'; }
    /** 頭部世界座標（談話鏡頭用） */
    headPos(t = V()) { return this.fig && this.obj.visible ? this.fig.headPos(t) : t.set(this.pos.x, this.pos.y + (this.seated ? 1.18 : TALL[this.id] - .12), this.pos.z); }
    get seated() { return this.phase === 'seat' && !!this.spot?.h; }
  }
  for (const id of IDS) list.set(id, new Npc(id));
  if (!G.dev || /[?&]cast\b/.test(location.search)) { IDS.forEach(id => kitAhead(id)); kitAhead('man', true); }
  const get = id => list.get(id) || null;

  /* ───────── 稱呼 ───────── */
  const known = id => { const s = S().npc[id]; return !!(s?.talk?.n || s?.known || (id === 'gao' && flag('prologue')) || (id === 'shen' && flag('shenFound'))); };
  const label = n => known(n.id) ? n.name : STRANGER[n.id + (n.coat ? '+coat' : '')] || STRANGER[n.id];

  /* ───────── 行程 ───────── */
  const inTalk = n => talk.cur && !talk.over && talk.cur.who.includes(n.id) && now() < talk.cur.keep;
  function planOf(n) {
    const t = now(); if (n.ov) { if (n.ov.until !== undefined && t >= n.ov.until) { if (n.holdX && n.holdX === n.ov.hold) n.holdX = null; n.ov = null; if (n.cmd?.state === 'wait') n.cmd = null; } else return n.ov; }
    if (n.plan && !n.plan.k && inTalk(n)) return n.plan; const L = SCHEDULE[n.id]; let best = L[0]; for (const e of L) if (t >= e.t && (!e.when || e.when(flag))) best = e; return best;
  }
  function onPlan(n, p) { const was = n.plan; n.plan = p; n.activity = p.act; n.lineI = 0; if (!n.talking) n.mood = baseMood(n); if (was && n.at && n.at === p.at) settle(n); }
  const baseMood = n => n.alert > 74 ? 'tense' : n.plan?.mood || 'calm';

  /* ───────── 路徑 ───────── */
  const hidden = z => !!G.world.zone(z)?.hidden, ladder = (a, b) => { const y = Math.abs(a.p.y - b.p.y); return y > 1.2 && Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) < y * .75; };
  /** 平常不走暗道、梯子與釘死的門；真的別無他路才走 */
  function route(a, b) {
    const A = node(a), B = node(b); if (!A || !B) return null; const hz = hidden(A.zone) || hidden(B.zone);
    const soft = (l, x, y) => { const p = node(x), q = node(y); if (!hz && hidden(q.zone)) return true; if (ladder(p, q)) return true; if (l.door) { const op = G.interact.openables.get(l.door); if (op && !op.door && op.amount < .5) return true; } return false; };
    return G.nav.path(a, b, { avoid: soft }) || (hz ? G.nav.path(a, b) : null);
  }
  function plot(n, to) {
    let best = null; const tryFrom = (id, via) => { const p = route(id, to); if (!p) return; const L = G.nav.length(p) + Math.hypot(n.pos.x - node(id).p.x, n.pos.z - node(id).p.z); if (!best || L < best.L) best = { p, L, via }; };
    if (n.seg && !n.at) { const [a, b] = n.seg, d = node(a)?.links.get(b)?.door; tryFrom(a, d); tryFrom(b, d); } else if (n.node && node(n.node)) tryFrom(n.node);
    if (!best) { const q = G.nav.nearest(n.pos, { max: 14, sight: n.full }) || G.nav.nearest(n.pos, { max: 14 }); if (q) tryFrom(q.id); }
    if (!best) return null; const w = best.p.map((id, i) => ({ id, p: node(id).p, door: i ? node(best.p[i - 1]).links.get(id)?.door : best.via })); if (w.length > 1 && !best.via && Math.hypot(w[0].p.x - n.pos.x, w[0].p.z - n.pos.z) < .35) w.shift(); return w;
  }
  /** 起身：先回到座位前方 */
  function rise(n) { const y = n.spot?.yaw ?? n.yaw; n.snapSeat ||= { p: n.pos.clone(), f: V(n.pos.x - Math.sin(y) * .44, n.pos.y, n.pos.z - Math.cos(y) * .44) }; n.snapSeat.p.copy(n.pos); n.phase = 'rise'; n.ph = 0; }
  /** 兩點之間能不能直接走過去（同一高度、沒有家具擋著、腳下有地板） */
  function clear(a, b) { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz); if (Math.abs(a.y - b.y) > .12 || L > 9 || L < .05) return L < .05; const ux = dx / L, uz = dz / L; for (const s of [-.22, .22]) for (const h of [.28, .45, .74, 1.2]) if (G.physics.ray({ x: a.x - uz * s, y: a.y + h, z: a.z + ux * s }, { x: ux, y: 0, z: uz }, L, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP, predicate: m => !m.npc })) return false; for (let q = .5; q < L; q += .5) { const g = drop(a.x + ux * q, a.y + .5, a.z + uz * q, .9); if (!g || Math.abs(g.point.y - a.y) > .15) return false; } return true; }
  function setGoal(n, at) {
    n.goal = at; n.lost = 0; if (at === null) return; if (n.at === at) { settle(n); return; }
    n.way = plot(n, at); n.i = 0; n.from.copy(n.pos); n.block = 0; if (!n.way) { if (!node(at)) console.warn('人物找不到地點', n.id, at); if (n.phase === 'seat') rise(n); else n.phase = 'idle'; n.lost = .001; return; }
    if (n.full) for (let k = 0; k < 3 && n.way.length > 1 && !n.way[0].door && !n.way[1].door && clear(n.pos, n.way[1].p); k++) n.way.shift(); n.seg = [n.node || n.way[0].id, n.way[0].id]; if (n.phase === 'seat' && n.full) rise(n); else { n.phase = 'walk'; n.snapSeat = null; } n.at = null; n.spot = null;
  }
  /** 直接出現在某節點 */
  function put(n, at, yaw) { const q = node(at); if (!q) return false;  n.pos.copy(q.p); n.yaw = yaw ?? anchorYaw(at); n.at = n.node = at; n.goal = at; n.way = null; n.seg = null; n.phase = 'idle'; n.spot = null; n.speed = 0; n.vel.set(0, 0, 0); n.snap = true; n.lost = 0; rezone(n, true); settle(n, true); moved(n, true); return true; }
  const anchorYaw = at => ANCHORS[at]?.[3] ?? node(at)?.yaw ?? 0;
  function arrive(n) {
    const at = n.goal; n.at = n.node = at; n.way = null; n.seg = null; n.phase = 'idle'; n.speed = 0; const c = n.cmd; if (c && c.at === at) { c.state = 'wait'; c.t = c.wait ?? 10; } settle(n, !n.full);
    G.bus.emit('npcarrive', { id: n.id, anchor: at }); if (c && c.then) { const f = c.then; c.then = null; try { f(n); } catch (e) { console.error('[npc]', n.id, e); } }
  }

  /* ───────── 位置細節：座位、朝向 ───────── */
  const taken = (n, x, z) => { for (const o of list.values()) if (o !== n && o.spot?.h && Math.hypot(o.spot.p.x - x, o.spot.p.z - z) < .42) return true; return !!G.player.seat && Math.hypot(G.player.pos.x - x, G.player.pos.z - z) < .5; };
  const drop = (x, y, z, L) => G.physics.ray({ x, y, z }, DOWN, L, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP, predicate: m => !m.npc });
  /** 由登記的椅子、觀眾席、或實際量測桌椅高度，替人物找一個真的能坐的位置 */
  function seatFor(n, at) {
    const A = node(at); if (!A) return null; const reg = seats.get(at); if (reg) return taken(n, reg.p.x, reg.p.z) ? null : reg; const p = A.p; let best = null, bd = 1.75;
    for (const t of G.interact.targets.values()) { if (t.verb !== '坐下' || !t.at) continue; const [x, y, z] = t.at, d = Math.hypot(x - p.x, z - p.z); if (d >= bd || y < p.y || y > p.y + 1.3 || taken(n, x, z)) continue; const g = drop(x, y + .5, z, 1.4), hh = g ? g.point.y - p.y : .45; bd = d; best = { p: V(x, p.y, z), yaw: (t.rot || 0) + PI, h: clamp(hh < .3 ? .45 : hh, .34, .82) }; }
    if (best) return best; if (A.zone === 'hall') { for (const s of G.world.hallSeats || []) { const d = Math.hypot(s[0] - p.x, s[2] - p.z); if (d < Math.max(bd, 2.6) && Math.abs(s[1] - p.y) < .6 && (!best || d < bd) && !taken(n, s[0], s[2])) { bd = d; best = { p: V(s[0], s[1], s[2]), yaw: s[3] || 0, h: .45 }; } } if (best) return best; }
    const on = drop(p.x, p.y + 1, p.z, 1.2), oh = on ? on.point.y - p.y : 0; if (oh > .3 && oh < .66 && on.normal.y > .8 && !taken(n, p.x, p.z)) { // 錨點就在椅子上：椅背那一側是後面，否則照錨點方向
      let f = anchorYaw(at), c = 9; for (let k = 0; k < 8; k++) { const b = k * PI / 4, g = G.physics.ray({ x: p.x, y: on.point.y + .22, z: p.z }, { x: Math.sin(b), y: 0, z: Math.cos(b) }, .42, { mask: GROUP.WORLD | GROUP.PROP, predicate: m => !m.npc }); if (g && g.dist < c) { c = g.dist; f = b; } } best = { p: V(p.x, p.y, p.z), yaw: f, h: oh }; seats.set('~' + at, best); return best;
    }
    let sc = 9; for (let k = 0; k < 16; k++) {
      const a = k * PI / 8, dx = Math.sin(a), dz = Math.cos(a); let edge = -1, H = 0; for (let r = .14; r < 1.62; r += .07) { const g = drop(p.x + dx * r, p.y + 1, p.z + dz * r, 1.2), q = g ? g.point.y - p.y : 0; if (q < .22) continue; if (q > .32 && q < .64 && g.normal.y > .8) { edge = r; H = q; } break; } if (edge < 0) continue;
      let dep = 0; for (let q = .07; q < .62; q += .07) { const g = drop(p.x + dx * (edge + q), p.y + 1, p.z + dz * (edge + q), 1.2); if (!g || Math.abs(g.point.y - p.y - H) > .07) break; dep = q; } if (dep < .26) continue; const r = edge + Math.min(.2, dep * .55), x = p.x + dx * r, z = p.z + dz * r; if (taken(n, x, z)) continue;
      const wide = s => { const g = drop(x + dz * s, p.y + 1, z - dx * s, 1.2); return g && Math.abs(g.point.y - p.y - H) < .08; }; if (!wide(.15) || !wide(-.15)) continue; const back = b => G.physics.ray({ x, y: p.y + H + .26, z }, { x: Math.sin(b), y: 0, z: Math.cos(b) }, .55, { mask: GROUP.WORLD | GROUP.DOOR }); let f = a + PI, pen = .3; if (back(a)) pen = 0; else for (const s of [PI / 2, -PI / 2]) if (back(a + s) && !back(a - s)) { f = a + s + PI; pen = .12; } const q = edge + pen; if (q < sc) { sc = q; best = { p: V(x, p.y, z), yaw: f + PI, h: H }; }
    } if (best) seats.set('~' + at, best); return best;
  }
  function settle(n, snap) {
    const p = n.cmd && n.cmd.at === n.at ? null : n.plan, q = node(n.at); if (!q) return; const sit = p && POSES[p.pose]?.seat && n.at === p.at; let sp = null; if (sit && !snap && n.phase === 'seat' && n.spot?.h && n.sat === n.at) return; if (sit && (n.full || snap)) { const c = seats.get('~' + n.at); sp = c && !taken(n, c.p.x, c.p.z) ? c : seatFor(n, n.at); }
    if (sp && n.spot === sp && n.phase === 'seat') return; if (!sp && n.phase === 'seat') { if (snap || !n.full) { n.phase = 'idle'; n.pos.copy(q.p); } else rise(n); n.spot = null; return; }
    n.spot = sp ? { ...sp } : { p: q.p, yaw: p?.yaw ?? anchorYaw(n.at), h: 0 }; if (sp) { n.spot = sp; n.sat = n.at; n.snapSeat = null; if (snap) { n.pos.copy(sp.p); n.yaw = sp.yaw; n.phase = 'seat'; n.ph = 1; n.snap = true; } else { n.phase = 'toseat'; n.ph = 0; n.round = 0; n.reachT = 0; } } else if (snap) { n.yaw = n.spot.yaw; n.snap = true; }
  }

  /* ───────── 看與聽 ───────── */
  const block = (a, b) => G.physics.blocked(a, b, { slack: .3, predicate: m => !m.see && !m.npc && !m.player && !m.target?.npc });
  /** 玩家有多顯眼：燈光、手電筒、蹲下 */
  function visibility() { const l = clamp(.22 + G.lights.levelAt(eyeP) / 3.2, .22, 1); return (G.lights.torchOn ? 1 : l) * (G.player.crouching ? .62 : 1); }
  /** 是否看得見某點：視角、距離、亮度與遮蔽 */
  function sees(id, point, range = 18) {
    const n = get(id); if (!n || n.gone || n.offstage || !point) return false; const p = point.isVector3 ? point : a1.set(point.x, point.y, point.z), h = n.headPos(a0), dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, p.y - h.y, dz), me = Math.hypot(p.x - eyeP.x, p.z - eyeP.z) < .6 && Math.abs(p.y - eyeP.y) < 1.4;
    if (me && G.player.hidden) return false; let r = range; if (me) { r *= visibility(); if (n.lamp?.on && d < 13 && facing(n, dx, dz) < .42) r = range; r = Math.max(r, 1.6); } if (d > r) return false; if (facing(n, dx, dz) > (d < 1.4 ? 1.9 : 1.08)) return false; return !block(h, p);
  }
  const facing = (n, dx, dz) => Math.abs(angleDiff(n.yaw + (n.fig ? n.fig.gz.cy + n.fig.gz.ny : 0), Math.atan2(-dx, -dz)));
  const range = n => Math.hypot(n.pos.x - G.player.pos.x, (n.pos.y - G.player.pos.y) * 1.6, n.pos.z - G.player.pos.z);
  const busy = n => (n.ov || n.cmd) && BUSY.some(k => G.events?.running?.has?.(k)) && n.id !== 'lu';

  /** 說一句話。只有玩家聽得見時才有字幕與聲音；回傳是否聽得見 */
  function say(id, text, secs, o = {}) {
    const n = get(id); if (!n || !text || n.gone) return false; const L = String(text).replace(/[…。，、？！「」]/g, '').length, t = secs || clamp(1.3 + L * .16, 1.6, 6); n.sayT = Math.min(t, .5 + L * .17); n.saidT = 0;
    if (!G.state.playing || n.offstage) return false; const h = n.headPos(a0), d = h.distanceTo(eyeP), far = !G.world.isVisible(n.zone); let r = o.range || 12; if (d > r) return false; if (block(h, eyeP)) r *= far ? .5 : .72; if (d > r) return false;
    G.audio.murmur?.(id, clamp(L * .14, .4, 4), { at: h.clone(), vol: .34 }); if (G.state.prefs.subtitles !== false) G.ui.caption(/^[「（]/.test(text) ? text : `「${text}」`, t, label(n)); return true;
  }
  const speak = (n, text, secs, o) => api.say(n.id, text, secs, o);
  function bark(n, kind, gap = 9) { if (n.barkT > 0 || n.talking || G.dialogue?.active) return false; const x = REACT[kind]?.[n.id] || G.dialogue?.bark?.(n.id, kind); if (!x) return false; n.barkT = gap; n.idleT = Math.max(n.idleT, 12); return speak(n, x); }
  function remember(id, ev, data) { const s = save(id), m = s.memory ||= [], last = m[m.length - 1]; if (last && last.e === ev && now() - last.t < 60 && !data?.ev) return; m.push({ e: ev, t: Math.round(now()), ...data }); if (m.length > 80) { m.shift(); if (s.talk?.told) s.talk.told--; } G.state.touch(); }
  const raise = (n, k) => { n.alert = clamp(n.alert + k, 0, 100); G.state.touch(); };
  const face = (n, secs, p = eyeP) => { (n.lookV ||= V()).copy(p); n.lookT = Math.max(n.lookT, secs); n.faceT = Math.max(n.faceT, secs * .8); };

  /** 發現玩家在不該在的地方 */
  function catchIn(n, what, data) { n.sus = 0; n.caughtT = 60; raise(n, what === 'take' ? 16 : 13); remember(n.id, what === 'take' ? 'steal' : 'snoop', { zone: pz, ...data }); if (n.id === 'gao') G.state.flag('gaoAlert', true); n.halt = Math.max(n.halt, 4.5); face(n, 5); n.barkT = 0; n.mood = 'angry'; n.moodT = 7; bark(n, 'snoop', 12); G.audio.sfx?.('sting', { vol: .28 }); G.bus.emit('npcsee', { id: n.id, what, zone: pz, ...data }); }
  const privy = zone => { const P = PRIVATE[zone]; if (!P || P.ok?.(flag)) return null; if (P.near) { const q = node(P.near[0]); if (!q || Math.hypot(q.p.x - G.player.pos.x, q.p.z - G.player.pos.z) > P.near[1]) return null; } return P; };

  /* 每 0.2 秒一次的感知 */
  function sense(n, dt) {
    const d = range(n), vis = G.world.isVisible(n.zone); n.near = d; const close = vis && d < 20 && Math.abs(n.pos.y - G.player.pos.y) < 3.2; n.seeP = close && !n.gone && sees(n.id, eyeP);
    if (n.talking || G.dialogue?.active || !vis) { n.tail = Math.max(0, n.tail - dt * .2); return; } const pl = G.player, mine = privy(pz);
    // 私人空間
    if (mine?.who === n.id && n.seeP && !busy(n) && !(n.caughtT > 0) && n.welcome !== pz) { n.sus += dt * clamp(2.6 - d * .16, .7, 2.4) * (pl.crouching ? .7 : 1); if (n.sus > .35 && n.sus < 1) face(n, 1.2); if (n.sus >= 1) { catchIn(n, 'private'); return; } } else n.sus = Math.max(0, n.sus - dt * .4);
    // 被跟蹤：走在身後、跟得夠久
    if (n.moving && !busy(n) && n.speed > .6 && d < 15 && !pl.hidden) {
      const fx = -Math.sin(n.yaw), fz = -Math.cos(n.yaw), dx = pl.pos.x - n.pos.x, dz = pl.pos.z - n.pos.z, L = Math.hypot(dx, dz) || 1, back = -(dx * fx + dz * fz) / L, same = pl.speed > .4 && (-Math.sin(pl.yaw) * fx - Math.cos(pl.yaw) * fz) > -.2, hear = d < (pl.noise || 0) * 1.05;
      if (back > .35 && same && d > 1.8) n.tail += dt * (.035 + (hear ? .075 : 0) + (d < 6 ? .05 : 0)) * (G.lights.torchOn ? 1.3 : 1) * (pl.crouching ? .5 : 1); else n.tail = Math.max(0, n.tail - dt * .035);
      if (n.tail > .42 && n.glance <= 0 && n.halt <= 0) { n.glance = 9; n.halt = 1.5; n.lookBack = 1.5; face(n, 1.5, a2.set(n.pos.x - fx * 4, n.pos.y + 1.5, n.pos.z - fz * 4)); }
      if (n.lookBack > 0 && n.seeP) { n.tail += dt * (d < 9 ? .55 : .3); } if (n.tail >= 1) tailed(n);
    } else if (n.lookBack > 0 && n.seeP) { n.tail += dt * (d < 9 ? .55 : .3); if (n.tail >= 1) tailed(n); } else n.tail = Math.max(0, n.tail - dt * .05);
    // 被手電筒照臉
    if (G.lights.torchOn && n.seeP && d < 5.5) { n.headPos(a0).sub(eyeP).normalize(); if (a0.dot(pl.ray.dir) > .975) { n.torchT += dt; if (n.torchT > 1.1) { n.torchT = -26; bark(n, 'torch'); face(n, 2); n.mood = 'tense'; n.moodT = 3; raise(n, 2); } } else n.torchT = Math.min(n.torchT + dt * .5, 0) || Math.max(0, n.torchT - dt); } else if (n.torchT < 0) n.torchT += dt; else n.torchT = 0;
    // 跑動的聲音
    if ((pl.noise || 0) > 7 && d < pl.noise + 1.5 && n.noiseT <= 0 && G.world.zone(pz)?.indoor !== false) { n.noiseT = 1.4; if (!n.seeP) face(n, 1.6); if (++n.noisy === 4) { n.noisy = -12; if (bark(n, 'noise')) { remember(n.id, 'noise', { zone: pz }); raise(n, 3); } } }
    // 回到自己的地方，發現少了東西
    const miss = S().npc[n.id]?.miss; if (miss?.length && n.at && !n.moving && miss.some(m => m.z === n.zone)) { n.missT = (n.missT || 0) + dt; if (n.missT > 7) { n.missT = 0; const got = miss.filter(m => m.z === n.zone); save(n.id).miss = miss.filter(m => m.z !== n.zone); remember(n.id, 'steal', { items: got.map(m => m.id) }); raise(n, 10); n.barkT = 0; bark(n, 'missing'); if (n.id === 'gao') G.state.flag('gaoAlert', true); G.bus.emit('npcsee', { id: n.id, what: 'missing', items: got.map(m => m.id) }); } }
    // 擦身而過
    if (d < 2.3 && n.seeP && n.greetT <= 0 && !inTalk(n) && !busy(n)) { n.greetT = 75; if (Math.random() < .55 && !n.eyeOn) bark(n, now() > 27 * 3600 && Math.random() < .5 ? 'late' : 'pass'); }
  }
  function tailed(n) { n.tail = 0; n.tails++; n.lookBack = 0; n.halt = 3.4; face(n, 3.6); raise(n, 9); remember(n.id, 'tail', { zone: pz }); n.barkT = 0; bark(n, 'tail', 10); n.mood = 'tense'; n.moodT = 5; if (n.id === 'gao' && n.alert > 55) G.state.flag('gaoAlert', true); G.bus.emit('npctail', { id: n.id });
    if (n.tails % 2 === 0 && !n.cmd && !n.ov && !['shen', 'zhou'].includes(n.id)) { let b = null, bd = 60; for (const x of ['lobby.center', 'street.crossN', 'cafe.center', 'street.hotel', 'street.police', 'hall.aisle']) { const q = node(x); if (!q?.links.size || x === n.goal) continue; const d = q.p.distanceTo(n.pos); if (d > 5 && d < bd) { bd = d; b = x; } } if (b) n.cmd = { at: b, wait: 14, state: 'go' }; } }

  /* ───────── 走路 ───────── */
  const ground = (x, z, y) => { const g = drop(x, y + .55, z, 1.25); return g ? g.point.y : null; };
  function surface(n) { const g = drop(n.pos.x, n.pos.y + .4, n.pos.z, .9); return g?.meta.surface || G.world.zone(n.zone)?.surface || 'wood'; }
  function footfall(n, run) { const d = n.near ?? range(n); if (d > 20) return; const vis = G.world.isVisible(n.zone); G.audio.footstep?.(surface(n), (run ? 1 : .62) * (vis ? 1 : .45), n.pos); }
  function doors(n, w, A) { // 回傳 true 表示要停下來等門
    const op = w.door && G.interact.openables.get(w.door); if (!op || !op.at || op.go === undefined) return false; const bx = w.p.x - A.x, bz = w.p.z - A.z, L = Math.hypot(bx, bz) || 1, ux = bx / L, uz = bz / L, ah = (op.at.x - n.pos.x) * ux + (op.at.z - n.pos.z) * uz;
    if (ah > 1.15 || ah < -.25) return false; if (op.goal > .5) { if (op.amount < (ah < .5 ? .84 : .6) && ah < .95) return true; if (n.opened !== op && !closing.some(c => c.op === op)) { /* 本來就開著的門不去動它 */ } return false; }
    if (ah < -.05) return false; const lk = op.locked?.(); if (n.doorT === undefined) { n.doorT = lk ? .7 : .18; if (lk) G.audio.sfx?.('unlock', { at: op.at, vol: .6 }); } n.doorT -= G.dt || .016; if (n.doorT > 0) return ah < .95; n.doorT = undefined; op.swingFrom?.(n.pos); op.go(1); n.reach = .5; if (n.opened !== op) { n.opened = op; closing.push({ op, n, t: 0 }); } return ah < .95;
  }
  function shutDoors(dt) { for (let i = closing.length - 1; i >= 0; i--) { const c = closing[i], p = c.op.at; c.t += dt; const dn = Math.hypot(c.n.pos.x - p.x, c.n.pos.z - p.z) + (Math.abs(c.n.pos.y - p.y) > 2 ? 9 : 0), dp = Math.hypot(G.player.pos.x - p.x, G.player.pos.z - p.z); if (c.op.goal < .5) { closing.splice(i, 1); continue; } if (dn < 1.05 && c.n.full && !c.n.gone) { c.near = true; continue; } if (!c.near && c.n.full && c.t < 6) continue; if (dp < 1.25 && c.t < 14) continue; if ([...list.values()].some(o => o !== c.n && o.full && o.moving && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 1.8)) continue; c.op.go(0); if (c.n.opened === c.op) c.n.opened = null; closing.splice(i, 1); } }

  function walk(n, dt) {
    const w = n.way[n.i], last = n.i === n.way.length - 1, A = n.i ? n.way[n.i - 1].p : n.from, run = n.cmd?.run || n.plan?.run, pl = G.player; let want = run ? RUN : PACE[n.id] * (n.held === 'suitcase' ? .9 : 1); const dx = w.p.x - n.pos.x, dz = w.p.z - n.pos.z, d = Math.hypot(dx, dz), slope = Math.abs(w.p.y - A.y) > .15; if (slope) want *= run ? .7 : .8;
    // 轉角提前轉向，走弧線而不是折線
    a1.copy(w.p); const nx = n.way[n.i + 1], tight = w.door || nx?.door || slope; if (nx && d < .75) { const ex = nx.p.x - w.p.x, ez = nx.p.z - w.p.z, e = Math.hypot(ex, ez) || 1, k = (1 - d / .75) * (tight ? .18 : .5); if ((ex * dx + ez * dz) / (e * d || 1) > -.3) { a1.x += ex / e * k; a1.z += ez / e * k; } } if (d < (last ? .08 : tight ? .16 : .34) || (n.i && d < 1 && ((w.p.x - A.x) * dx + (w.p.z - A.z) * dz) < 0)) { n.node = w.id; if (last) { arrive(n); return; } n.i++; n.seg = [w.id, n.way[n.i].id]; return; }
    let hx = a1.x - n.pos.x, hz = a1.z - n.pos.z, L = Math.hypot(hx, hz) || 1; hx /= L; hz /= L; if (last && d < .5) want *= Math.max(.45, d / .5); let stop = doors(n, w, A);
    // 讓路
    const px = pl.pos.x - n.pos.x, pzz = pl.pos.z - n.pos.z, pd = Math.hypot(px, pzz), level = Math.abs(pl.pos.y - n.pos.y) < 1.3, ahead = pd ? (px * hx + pzz * hz) / pd : 0; let ox = 0;
    if (level && !pl.hidden && pd < 2.4 && ahead > .1 && n.soft <= 0) { // 對準玩家身側八十公分處繞過去；兩側都沒路才停下來等
      const lat = px * -hz + pzz * hx; if (!n.side) n.side = lat > 0 ? -1 : 1; if (Math.abs(lat) < .74) { const go = k => { const tx = pl.pos.x - hz * k * .82, tz = pl.pos.z + hx * k * .82, L2 = Math.hypot(tx - n.pos.x, tz - n.pos.z) || 1; return G.physics.ray({ x: n.pos.x, y: n.pos.y + .8, z: n.pos.z }, { x: (tx - n.pos.x) / L2, y: 0, z: (tz - n.pos.z) / L2 }, L2 + .25, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP, predicate: m => !m.npc }) ? null : [(tx - n.pos.x) / L2, (tz - n.pos.z) / L2]; }; const g = go(n.side) || (n.side = -n.side, go(n.side)); if (g) { const k = clamp((2.4 - pd) / .8, 0, 1); hx = lerp(hx, g[0], k); hz = lerp(hz, g[1], k); const q = Math.hypot(hx, hz) || 1; hx /= q; hz /= q; if (pd < 1) want *= .75; } else if (pd < .95) { stop = true; n.block += dt; } }
      if (pd < .56 && ahead > .6) { stop = true; n.block += dt; }
    } else if (pd > 2.6) { n.side = 0; n.block = Math.max(0, n.block - dt); }
    for (const o of list.values()) if (o !== n && o.full && Math.abs(o.pos.y - n.pos.y) < 1.2) { const qx = o.pos.x - n.pos.x, qz = o.pos.z - n.pos.z, q = Math.hypot(qx, qz); if (q < 1.7 && q > .01 && (qx * hx + qz * hz) / q > .3) { ox += .45 * (1.7 - q); if (q < .5) want *= .4; } }
    if (ox) { const sx = hz * Math.sign(ox), sz = -hx * Math.sign(ox); const g = G.physics.ray({ x: n.pos.x, y: n.pos.y + .8, z: n.pos.z }, { x: sx, y: 0, z: sz }, .72, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP }); if (!g) { const k = Math.min(.8, Math.abs(ox)); hx += sx * k; hz += sz * k; L = Math.hypot(hx, hz); hx /= L; hz /= L; } else n.side = -n.side; }
    if (n.block > 1.6 && n.barkT <= 0) { bark(n, 'pass', 7); face(n, 1.5); } if (n.block > 5.5) { n.soft = 1.6; n.block = 0; if (last && d < 1.2) { arrive(n); return; } }
    const target = stop ? 0 : want; n.vel.x = damp(n.vel.x, hx * target, stop ? 14 : 7, dt); n.vel.z = damp(n.vel.z, hz * target, stop ? 14 : 7, dt); const sp = Math.hypot(n.vel.x, n.vel.z); n.pos.x += n.vel.x * dt; n.pos.z += n.vel.z * dt; n.speed = sp; if (sp > .12) turn(n, Math.atan2(-n.vel.x, -n.vel.z), 7.5, dt); else if (stop) turn(n, Math.atan2(-hx, -hz), 6, dt);
    const ax = w.p.x - A.x, az = w.p.z - A.z, k = clamp(((n.pos.x - A.x) * ax + (n.pos.z - A.z) * az) / (ax * ax + az * az || 1), 0, 1), ey = lerp(A.y, w.p.y, k), g = ground(n.pos.x, n.pos.z, slope ? n.pos.y : ey); const y = g === null || Math.abs(g - (slope ? n.pos.y : ey)) > (slope ? .6 : .24) ? ey : g; n.pos.y = damp(n.pos.y, y, slope ? 9 : 14, dt);
  }
  const turn = (n, yaw, k, dt) => { const d = angleDiff(n.yaw, yaw), m = 6.5 * dt; n.yaw += clamp(d * (1 - Math.exp(-k * dt)), -m, m); return Math.abs(d); };
  /** 看不見的時候：只沿路徑推進，不開門、不算動作 */
  function drift(n, dist) { while (n.way && dist > 0) { const w = n.way[n.i], d = n.pos.distanceTo(w.p); if (d > dist) { a1.subVectors(w.p, n.pos); n.yaw = Math.atan2(-a1.x, -a1.z); n.pos.addScaledVector(a1, dist / d); n.step += dist; return; } dist -= d; n.step += d; n.pos.copy(w.p); n.node = w.id; if (n.i === n.way.length - 1) { arrive(n); return; } n.i++; n.seg = [w.id, n.way[n.i].id]; } }

  /* ───────── 每影格 ───────── */
  function rezone(n, force) { const z = G.world.at(a1.copy(n.pos).setY(n.pos.y + .3))?.id || node(n.node)?.zone || n.zone; if (z === n.zone && !force) return; n.zone = z; if (n.target) n.target.zone = z; if (n.lamp) n.lamp.zone = z; }
  function moved(n, teleport) { if (!n.body) return; const p = { x: n.pos.x, y: n.pos.y, z: n.pos.z }; if (teleport) n.body.setTranslation(p, true); n.body.setNextKinematicTranslation(p); const t = n.target; t.at[0] = p.x; t.at[1] = p.y + (n.seated ? .95 : 1.25); t.at[2] = p.z; }
  function solid(n, on) { if (n.solid === on || !n.body) return; n.solid = on; n.col.setEnabled(on); }
  const low = n => n.seated || n.phase === 'toseat' && n.ph > .3;
  const inView = n => { const c = G.camera.position, d = a0.subVectors(n.pos, c).setY(0), L = d.length(); return G.world.isVisible(n.zone) && L < 60 && (L < 2.5 || d.divideScalar(L).dot(d0.copy(G.player.ray.dir).setY(0).normalize()) > .35); };
  function wearing(n) { const want = !!n.plan?.coat; if (want === n.coat || (n.obj.visible && inView(n))) return; n.coat = want; if (n.fig) { const s = n.fig; n.fig = null; build(n); s.dispose(); n.snap = true; } }
  function build(n) { if (n.fig) return; n.fig = new Figure(n.id, { coat: n.coat }); n.obj.add(n.fig.group); n.fig.ground = ground; n.held = null; n.snap = true; }
  function wantHold(n) {
    if (n.holdX) return n.holdX; if (n.plan?.hold && !(n.plan.hold === 'umbrella' && G.world.zone(n.zone)?.indoor !== false) && (PORTABLE.has(n.plan.hold) || n.at === n.plan.at) && !(n.cmd && !n.plan.k)) return n.plan.hold; const p = POSES[n.pose], z = G.world.zone(n.zone); if (n.pose !== 'walk' && n.pose !== 'run' && !(p?.free && !p.seat && !n.talking && n.umb)) return n.umb = null; const old = n.umb; if (z && z.indoor === false) n.umb = n.id !== 'zhao' && !G.world.covered(n.pos.x, n.pos.y + 1.7, n.pos.z) && (G.weather.dawn || 0) < .75 ? 'umbrella' : n.umbT > 0 ? old : null; else n.umb = n.moving && G.lights.levelAt(a1.copy(n.pos).setY(n.pos.y + 1.3)) < .35 && z ? 'torch' : n.umbT > 0 ? old : null; if (n.umb && n.umb !== old) n.umbT = 1.6; return n.umb;
  }
  /** 人物手上的手電筒真的會照亮四周 */
  function lamp(n, on) { if (!on) { if (n.lamp?.on) n.lamp.set(false); return; } n.lamp ||= G.lights.add({ kind: 'spot', pos: V(), dir: V(0, 0, 1), color: '#fff0d0', intensity: 46, distance: 17, angle: .36, penumbra: .6, zone: n.zone, priority: 7, on: false }); n.fig.socketR.getWorldPosition(n.lamp.pos); if (n.fig.aim) { n.lamp.dir.copy(n.fig.aim); n.lamp.pos.addScaledVector(n.fig.aim, .16); } if (!n.lamp.on) n.lamp.set(true); }

  /** 從椅背後面過來時，先繞到側面再到正面，不穿過椅子 */
  function detour(n, sp, fx, fz) {
    const rx = n.pos.x - sp.p.x, rz = n.pos.z - sp.p.z, f = rx * fx + rz * fz, s = rx * -fz + rz * fx; if (n.round === 2 || f > .3) return null; if (Math.abs(s) > .5 && f > .1) { n.round = 2; return null; }
    if (!n.round) { const free = k => !G.physics.ray({ x: sp.p.x, y: sp.p.y + .8, z: sp.p.z }, { x: -fz * k, y: 0, z: fx * k }, .85, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP, predicate: m => !m.npc }); const k = s >= 0 ? 1 : -1; n.round = 1; n.roundS = free(k) ? k : free(-k) ? -k : 0; } if (!n.roundS) return null; const back = f < -.1 && Math.abs(s) < .5 ? Math.min(-.05, f) : .32; return d0.set(sp.p.x - fz * n.roundS * .62 + fx * back, 0, sp.p.z + fx * n.roundS * .62 + fz * back);
  }
  function idle(n, dt) {
    const pl = G.player, sp = n.spot; n.speed = damp(n.speed, 0, 12, dt); n.vel.multiplyScalar(Math.exp(-12 * dt));
    if (n.phase === 'rise') { n.ph += dt / .8; if (n.snapSeat) { n.pos.x = lerp(n.snapSeat.p.x, n.snapSeat.f.x, smooth(n.ph)); n.pos.z = lerp(n.snapSeat.p.z, n.snapSeat.f.z, smooth(n.ph)); } if (n.ph >= 1) { n.snapSeat = null; n.from.copy(n.pos); if (n.way) n.phase = 'walk'; else { n.phase = 'idle'; if (n.at) settle(n); } } return; }
    if (n.phase === 'toseat' && sp?.h) {
      const fx = -Math.sin(sp.yaw), fz = -Math.cos(sp.yaw), seatX = sp.p.x + fx * .44, seatZ = sp.p.z + fz * .44; let tx = seatX, tz = seatZ; if (n.ph <= 0) { const w = detour(n, sp, fx, fz); if (w) { tx = w.x; tz = w.z; } const dx = tx - n.pos.x, dz = tz - n.pos.z, d = Math.hypot(dx, dz); if (d > .06 && (n.reachT = (n.reachT || 0) + dt) < 7) { const v = Math.min(.85, d * 3 + .12); n.pos.x += dx / d * v * dt; n.pos.z += dz / d * v * dt; n.speed = v; turn(n, d > .3 || w ? Math.atan2(-dx, -dz) : sp.yaw, 7, dt); return; } if (w) { n.round = 2; return; } n.reachT = 0; n.round = 0; n.speed = 0; if (turn(n, sp.yaw, 7, dt) < .22) { if (taken(n, sp.p.x, sp.p.z) || Math.hypot(pl.pos.x - sp.p.x, pl.pos.z - sp.p.z) < .5) return; n.ph = .001; n.snapSeat = { p: sp.p, f: n.pos.clone() }; } return; }
      n.ph = Math.min(1, n.ph + dt / .95); const k = smooth(n.ph); n.pos.x = lerp(n.snapSeat.f.x, sp.p.x, k); n.pos.z = lerp(n.snapSeat.f.z, sp.p.z, k); n.pos.y = damp(n.pos.y, sp.p.y, 10, dt); turn(n, sp.yaw, 10, dt); if (n.ph >= 1) n.phase = 'seat'; return;
    }
    if (n.phase === 'seat') { n.yaw += angleDiff(n.yaw, sp?.yaw ?? n.yaw) * (1 - Math.exp(-8 * dt)); return; }
    // 站著：面向錨點方向；玩家靠近說話時轉過來
    let yaw = sp?.yaw ?? n.yaw; if (sp && n.at && !n.halted) { const dx = sp.p.x - n.pos.x, dz = sp.p.z - n.pos.z, d = Math.hypot(dx, dz); if (d > .05 && d < 1.2 && n.near > .8) { n.pos.x += dx * Math.min(1, dt * 2.4); n.pos.z += dz * Math.min(1, dt * 2.4); } }
    if (n.talking || n.faceT > 0) { const q = n.talking ? eyeP : n.lookV || eyeP; yaw = Math.atan2(-(q.x - n.pos.x), -(q.z - n.pos.z)); if (!n.talking && n.lookBack <= 0 && !n.halted && Math.abs(angleDiff(n.yaw, yaw)) < .9) yaw = n.yaw; } if (Math.abs(angleDiff(n.yaw, yaw)) > .04) turn(n, yaw, 4.5, dt);
  }

  function poseOf(n) {
    if (n.phase === 'walk' && !n.halted) return n.speed > 1.95 ? 'run' : 'walk'; if (n.phase === 'toseat' && n.ph <= 0) return n.speed > .1 ? 'walk' : 'stand'; if (n.phase === 'rise' || n.halted && n.phase !== 'seat') return 'stand'; const c = n.cmd && n.cmd.at === n.at && !n.plan?.k; let p = c ? n.cmd.pose || 'stand' : n.plan && n.at === n.plan.at ? n.plan.pose : 'stand'; const seat = n.phase === 'seat' || n.phase === 'toseat';
    if (POSES[p]?.seat && !seat) p = UPRIGHT[p] || 'stand'; if (!POSES[p]?.seat && seat) p = 'sit'; if (n.talking) p = POLITE[p] || p; else if (inTalk(n) && p === 'work') p = 'stand'; return p;
  }
  function gaze(n, dt) {
    const f = n.fig, look = f.look ||= V(); let on = true; if (n.lookT > 0 || n.talking) look.copy(n.lookV || eyeP); else if (n.partner && !n.partner.gone) n.partner.headPos(look);
    else { // 玩家靠近時看一眼，再把視線移開，不會一直盯著
      n.eyeT -= dt; const ok = n.seeP && n.near < (n.moving ? 3 : 4.2) && !['write', 'sing', 'camera'].includes(n.pose); if (n.eyeT <= 0) { n.eyeOn = ok && !n.eyeOn; n.eyeT = n.eyeOn ? rnd(1.6, n.moving ? 1.8 : 4) : rnd(2.5, 6.5); } on = n.eyeOn && ok; look.copy(eyeP); }
    if (!on) f.look = null;
  }

  function step(n, dt) {
    for (const k of ['sayT', 'halt', 'barkT', 'greetT', 'glance', 'lookBack', 'faceT', 'lookT', 'soft', 'noiseT', 'caughtT', 'umbT']) if (n[k] > 0) n[k] -= dt; if (n.moodT > 0 && (n.moodT -= dt) <= 0 && !n.talking) n.mood = baseMood(n);
    const p = planOf(n); if (p !== n.plan) onPlan(n, p); const c = n.cmd; if (c?.state === 'wait' && !n.talking && (c.t -= dt) <= 0) n.cmd = null; const goal = n.cmd ? n.cmd.at : p.at;
    if (goal === null || goal === undefined) { if (!n.gone && !(n.obj.visible && inView(n))) { n.gone = true; n.zone = null; n.goal = null; n.at = null; n.obj.visible = false; solid(n, false); lamp(n, false); } if (n.gone) return; } else if (n.gone) { n.gone = false; put(n, goal); }
    const d = n.near = range(n), vis = !n.offstage && G.world.isVisible(n.zone), full = (vis && d < 70) || d < 13; if (full !== n.full) { n.full = full; if (full) { rezone(n); if (n.at && n.phase !== 'walk') settle(n, true); n.snap = true; } }
    if (goal !== n.goal && !n.talking) setGoal(n, goal); wearing(n);
    // 找不到路：等玩家看不見的時候再出現在目的地
    if (n.lost > 0) { n.lost += dt; if (n.lost > 2 && !(vis && inView(n)) && node(n.goal)) { put(n, n.goal); finish(n); } }
    n.halted = n.talking || n.halt > 0; const was = n.step;
    if (n.phase === 'walk') { if (n.halted) idle(n, dt); else if (n.full) { const x = n.pos.x, z = n.pos.z; walk(n, dt); n.step += Math.hypot(n.pos.x - x, n.pos.z - z); } else drift(n, dt * (n.cmd?.run ? RUN : PACE[n.id])); } else idle(n, dt);
    if (!n.full && n.phase === 'rise') { n.phase = n.way ? 'walk' : 'idle'; }
    if ((n.zt = (n.zt || 0) - dt) <= 0) { n.zt = .15; rezone(n); } if ((n.sense -= dt) <= 0) { n.sense += .2; if (n.full) sense(n, .2); else n.seeP = false; }
    // 實體
    solid(n, n.full && vis && n.soft <= 0 && !G.interact.sealed); if (n.solid) { const h = low(n) ? .30 : .58; if (n.capH !== h) { n.capH = h; n.col.setHalfHeight(h); n.col.setTranslationWrtParent({ x: 0, y: h + R + .06, z: 0 }); } squeeze(n, dt, d); } moved(n);
    n.obj.visible = vis && d < 90; n.pose = poseOf(n); if (POSES[n.pose].seat) n.pose = n.phase === 'seat' || n.phase === 'toseat' ? n.pose : 'stand'; const near = n.near;
    if (!n.obj.visible) { lamp(n, false); if (n.phase === 'walk' && !n.halted && Math.floor(n.step / .68) !== Math.floor(was / .68)) footfall(n, n.cmd?.run); return; }
    build(n); const f = n.fig, g = f.group; g.visible = !G.closeup?.blocks?.(n.pos); g.position.copy(n.pos); g.rotation.y = n.yaw + PI; f.seat = n.spot?.h || .45; f.mood = n.mood; f.talking = n.speaking || n.sayT > 0 || n.mime > 0; gaze(n, dt); const hold = wantHold(n); if (hold !== n.held) { n.held = hold; f.hold(hold); } f.set(n.pose, n.snap);
    const back = !inView(n), far = near > 10; f.lod(far); const ph = Math.floor(f.phase * 2); f.update(dt, { speed: n.speed, snap: n.snap, every: n.snap ? 0 : back ? .1 : near > 24 ? .07 : far ? .034 : 0 }); n.snap = false; if (n.speed > .35 && Math.floor(f.phase * 2) !== ph) footfall(n, n.speed > 1.95); lamp(n, f.held?.name === 'torch');
  }
  function finish(n) { const c = n.cmd; G.bus.emit('npcarrive', { id: n.id, anchor: n.goal }); if (c) { c.state = 'wait'; c.t = c.wait ?? 10; if (c.then) { const f = c.then; c.then = null; f(n); } } }
  /** 玩家硬要擠過去的時候側身讓開，不會把人卡死 */
  function squeeze(n, dt, d) { const pl = G.player; if (d > .72) { n.push = 0; return; } const wish = Math.hypot(pl.vel.x, pl.vel.z); if (wish > .7 && pl.speed < wish * .45 && !pl.seat) { n.push = (n.push || 0) + dt; if (n.push > .32) { n.push = 0; n.soft = 1.1; } } if (d < R + .2) n.soft = Math.max(n.soft, .25); }

  /* ───────── 旁聽與閒話 ───────── */
  function talks(dt) {
    const T = talk.cur; for (const n of list.values()) { n.mime = Math.max(0, (n.mime || 0) - dt); }
    if (!T) { talk.scan = (talk.scan || 0) - dt; if (talk.scan > 0) return; talk.scan = .4; const t = now(); for (const n of list.values()) n.partner = null; for (const X of TALKS) { if (t < X.from || t >= X.to || S().obj['talk:' + X.id]) continue; const [a, b] = X.who.map(get); if (![a, b].every(n => n.at === X.at[n.id] && !n.cmd && !n.ov && !n.talking && n.plan?.at === n.at)) continue; a.partner = b; b.partner = a; if (!a.full) continue; a1.addVectors(a.pos, b.pos).multiplyScalar(.5); a1.y += 1.2; const d = a1.distanceTo(eyeP); if (d < X.range * .82 && Math.abs(a1.y - eyeP.y) < 2.6 && (!block(a1, eyeP) || d < X.range * .5) && !G.dialogue?.active && !G.ui.blocking()) { Object.assign(talk, { cur: X, i: 0, wait: 1.1, cut: false, over: false, heard: 0, lines: X.lines }); return; } if (Math.random() < .3 && !a.mime && !b.mime) (Math.random() < .5 ? a : b).mime = rnd(1.4, 3.4); } return; }
    const [a, b] = T.who.map(get), done = () => { S().obj['talk:' + T.id] = talk.cut ? 2 : 1; G.state.touch(); talk.cur = null; talk.over = true; a.idleT = Math.max(a.idleT, 14); b.idleT = Math.max(b.idleT, 14); if (!talk.cut && talk.heard >= T.lines.length * .6) G.story.note(T.note, { src: T.src, id: 'talk-' + T.id }); G.bus.emit('overheard', { id: T.id, full: !talk.cut, heard: talk.heard }); };
    if (a.talking || b.talking) { talk.cut = true; done(); return; } if (a.ov || b.ov || a.cmd || b.cmd) { talk.cut = true; done(); return; } if (G.ui.blocking() || G.dialogue?.active) return; a.partner = b; b.partner = a; if (!talk.cut && T.wary && (a.seeP && a.near < T.wary || b.seeP && b.near < T.wary)) { talk.cut = true; talk.lines = T.cut; talk.i = 0; talk.wait = .5; for (const n of [a, b]) if (n.near < 7) face(n, 2.4); }
    if ((talk.wait -= dt) > 0) return; const l = talk.lines[talk.i++]; if (!l) { done(); return; } const n = get(l[0]), len = l[1].replace(/[…。，、？！]/g, '').length, secs = clamp(1.25 + len * .155, 1.5, 5); if (speak(n, l[1], secs + .25, { range: T.range })) talk.heard++; talk.wait = secs + (l[2] || .35);
  }
  /** 一個人的時候會自言自語；玩家不出聲就聽得到 */
  function mutter(n, dt) { if (!n.full || n.moving || n.talking || inTalk(n) || n.partner || !n.plan?.lines || n.at !== n.plan.at || G.dialogue?.active || G.ui.blocking() || busy(n)) return; if (n.near > 9) { n.idleT = Math.max(n.idleT, 3); return; } if ((n.idleT -= dt) > 0) return; const L = n.plan.lines, s = save(n.id).said ||= {}, key = n.plan.k ? 'x' : SCHEDULE[n.id].indexOf(n.plan), i = s[key] || 0; n.idleT = i < L.length - 1 ? rnd(13, 26) : rnd(55, 110); if (speak(n, L[i % L.length], 0, { range: 8 })) s[key] = i + 1; else n.idleT = 6; }

  /* ───────── 存讀檔與跳時間 ───────── */
  const r3 = v => +v.toFixed(3);
  function store() { for (const n of list.values()) { const s = save(n.id); s.loc = n.gone ? { t: now(), gone: 1 } : { t: now(), p: n.pos.toArray().map(r3), yaw: r3(n.yaw), n: n.node, at: n.at, seg: n.seg, hx: n.holdX || undefined, tails: n.tails || undefined, ov: n.ov ? { at: n.ov.at, activity: n.ov.act, until: n.ov.until, hold: n.ov.hold, pose: n.ov.pose } : undefined }; } }
  function restore(n) {
    const l = S().npc[n.id]?.loc; n.plan = null; if (l?.ov && (l.ov.until === undefined || l.ov.until > now())) { setOverride(n, { ...l.ov, until: l.ov.until === undefined ? undefined : Math.min(l.ov.until, now() + 900) }); } onPlan(n, planOf(n)); n.tails = l?.tails || 0; if (n.plan.at === null) return; if (!l?.p || Math.abs(now() - l.t) > 400) { put(n, n.plan.at) || put(n, 'lobby.center'); return; }
    n.holdX = l.ov ? l.hx || null : null; if (l.at && node(l.at) && l.at === n.plan.at) { put(n, l.at); return; } n.pos.set(...l.p); n.yaw = l.yaw; n.node = l.n && node(l.n) ? l.n : G.nav.nearest(n.pos)?.id || n.plan.at; n.seg = l.seg?.every(node) ? l.seg : null; n.at = l.at && node(l.at) ? l.at : null; n.phase = 'idle'; n.goal = undefined; n.snap = true; rezone(n, true); moved(n, true);
  }
  function skipped({ from, to }) { for (const n of list.values()) { if (n.talking) continue; n.cmd = null; const p = planOf(n); if (p !== n.plan) onPlan(n, p); if (p.at === null || p.at === undefined) continue; const start = Math.max(from, p.k ? from : p.t || from); if (n.at === p.at) { n.goal = p.at; settle(n, true); continue; } n.phase = 'idle'; n.spot = null; setGoal(n, p.at); if (!n.way) { put(n, p.at); continue; } n.phase = 'walk'; drift(n, (to - start) * 1.25); rezone(n); n.snap = true; moved(n, true); } talk.cur = null; }

  /* ───────── 對外 ───────── */
  function setOverride(n, o) { const act = o.activity || '', p = POSES[act] ? act : null; const at = o.at ?? n.goal ?? n.at ?? n.node; n.ov = { k: ++seq, t: 0, at, act, until: o.until, hold: o.hold, pose: o.pose || p || PLACE_POSE[at] || 'stand', yaw: o.yaw, mood: o.mood || (n.id === 'gao' ? 'tense' : undefined), run: o.run, lines: o.lines }; if (n.cmd && (n.cmd.state === 'wait' || n.cmd.at !== at)) n.cmd = null; return n.ov; }
  const nodeId = a => typeof a === 'string' ? a : a?.id || null;
  const api = {
    list, get,
    /** 獨立人偶（照片、重建、結局、監視畫面）。局部 +z 為正面 */
    figure(id, o = {}) { try { return makeFigure(id, o); } catch (e) { console.error('[figure]', id, e); return null; } },
    /** 設定獨立人偶的姿勢與時間。o：{ speed, talk, look, hold, mood, seat } */
    setPose: setFigurePose,
    /** 移除獨立人偶 */
    dispose(g) { g?.userData?.figure?.dispose(); },
    /** 走到錨點或任一導航節點；到了呼叫 then(npc)，停留 wait 秒後回到原本的行程 */
    goto(id, anchor, { run, then, wait, pose } = {}) { const n = get(id), at = nodeId(anchor); if (!n) return false; if (!node(at)) { console.warn('goto：沒有這個節點', id, anchor); then && setTimeout(() => then(n), 0); return false; } n.halt = 0; n.cmd = { at, run, then, wait, pose, state: 'go' }; if (n.at === at) { n.goal = at; n.cmd.state = 'wait'; n.cmd.t = wait ?? 10; n.cmd.then = null; then && setTimeout(() => then(n), 0); } return true; },
    /** 立刻出現在錨點 */
    place(id, anchor) { const n = get(id); if (!n) return false; n.gone = false; n.cmd = null; n.halt = 0; onPlan(n, planOf(n)); return put(n, nodeId(anchor)); },
    /** 停在原地幾秒（預設 3） */
    stop(id, secs = 3) { const n = get(id); if (!n) return; n.cmd = null; n.halt = secs; n.goal = undefined; if (n.phase === 'walk') { n.phase = 'idle'; n.way = null; } },
    say, /** 看向某點；null 解除 */
    lookAt(id, p) { const n = get(id); if (!n) return; if (!p) { n.lookT = 0; n.faceT = 0; return; } (n.lookV ||= V()).set(p.x, p.y, p.z); n.lookT = 5; if (!n.talking) n.faceT = 4; },
    /** 手裡拿著；null 放下 */
    hold(id, what) { const n = get(id); if (n) n.holdX = what || null; },
    /** 心情（表情） */
    mood(id, m) { const n = get(id); if (n) { n.mood = m || baseMood(n); n.moodT = 0; } },
    /** 暫時改變行程，直到 until（遊戲時刻，秒）或 release。o：{ at, activity, until, hold, pose, yaw, mood, run } */
    override(id, o = {}) { const n = get(id); if (!n) return; if (o.at !== undefined && !node(o.at)) console.warn('override：沒有這個節點', id, o.at); setOverride(n, o); G.state.touch(); },
    release(id) { const n = get(id); if (!n) return; n.ov = null; n.cmd = null; G.state.touch(); },
    sees, /** 玩家是否在幾公尺內 */
    near(id, m = 3) { const n = get(id); return !!n && !n.gone && range(n) <= m; },
    remember, /** 區域模組登記座位：錨點 → { at:[x,y,z] 椅面正下方的地面, yaw（同錨點慣例，坐著時面向）, h 椅面高 } */
    seat(anchor, { at, yaw = 0, h = .45 }) { seats.set(anchor, { p: V(...at), yaw, h }); },
    known, /** 目前該怎麼稱呼（認識之前以外表稱呼） */
    label: id => { const n = get(id); return n ? label(n) : ''; },
    async ready() {
      for (const n of list.values()) { // 剛體與互動
        G.world.root.add(n.obj); n.body = G.physics.body('kinematic', n.obj); n.body.isNpc = true; n.capH = .58; n.target = G.interact.add({ id: 'npc.' + n.id, npc: n.id, label: () => label(n), verb: '交談', range: 2.7, zone: '~', box: { c: [0, 0, 0], half: [.18, .3, .18] }, enabled: () => !n.gone && !n.offstage && n.obj.visible && !n.talking && !G.dialogue?.active, use: () => { n.halt = 0; n.sayT = 0; G.dialogue.talk(n.id); } }); n.target.at = [0, 0, 0];
        const { RAPIER, world, groups, info } = G.physics; n.col = world.createCollider(RAPIER.ColliderDesc.capsule(.58, R).setTranslation(0, .58 + R + .06, 0).setFriction(0).setCollisionGroups(groups(GROUP.NPC, 0xffff)), n.body); info.set(n.col.handle, { npc: n.id, target: n.target, surface: 'fabric' }); n.col.setEnabled(false); n.solid = false; restore(n);
      }
      const what = document.querySelector('#boot .what'), bar = document.querySelector('#boot .bar i'); if (G.dev && !/[?&]cast\b/.test(location.search)) return; // 測試時用到誰才生成誰
      for (let i = 0; i < IDS.length; i++) { if (what) what.textContent = '演員就位　' + PEOPLE[IDS[i]].name; if (bar) bar.style.width = 80 + 8 * i / IDS.length + '%'; await Promise.all([kitAhead(IDS[i]), new Promise(r => setTimeout(r))]); prepareFigure(IDS[i]); } await Promise.all([kitAhead('man', true), new Promise(r => setTimeout(r))]); prepareFigure('man', { coat: true });
    },
    update(dt) {
      if (!G.state.playing) return; dt = Math.min(dt, .1);
      // 過場影片期間（cine.js 的 hideCast）本尊離場：時刻可能被改成案發當時，整組凍結，結束後原地接續
      let off = true; for (const n of list.values()) if (!n.offstage) { off = false; break; } if (off !== frozen) { frozen = off; for (const n of list.values()) { if (off) { n.obj.visible = false; solid(n, false); lamp(n, false); } else n.snap = true; } } if (off) { tickProps(acc += dt); return; }
      eyeP.copy(G.player.view); eyeP.y += G.player.eye; pz = G.world.current?.id; acc += dt; tickProps(acc); for (const n of list.values()) { step(n, dt); mutter(n, dt); } talks(dt); shutDoors(dt);
      if (blackT > 0 && (blackT -= dt) <= 0) { let b = null; for (const n of list.values()) if (n.full && !n.gone && n.near < 13 && (!b || n.near < b.near)) b = n; if (b) { b.barkT = 0; bark(b, 'dark'); b.mood = 'surprised'; b.moodT = 3; } }
    },
  };

  /* ───────── 事件 ───────── */
  G.bus.on('beforesave', store); G.bus.on('timeskip', skipped);
  G.bus.on('zone', ({ zone, from }) => { const P = PRIVATE[zone?.id]; for (const n of list.values()) if (n.welcome && n.welcome !== zone?.id) n.welcome = null; if (P && !STRICT.has(zone.id)) { const n = get(P.who); if (n && !n.gone && n.zone === zone.id && from) n.welcome = zone.id; } });
  G.bus.on('take', ({ id, def }) => { if (!def || def.take === false) return; const z = def.zone || G.world.current?.id, P = PRIVATE[z]; if (!P || P.ok?.(flag)) return; const n = get(P.who); if (!n || n.gone) return; if (n.zone === z && n.seeP) catchIn(n, 'take', { item: id }); else (save(n.id).miss ||= []).push({ id, z }); });
  G.bus.on('use', ({ id, target: t }) => { if (!t || t.npc || t.openable?.door || t.verb === '坐下') return; const z = t.zone || G.world.current?.id, P = PRIVATE[z]; if (!P || P.ok?.(flag)) return; const n = get(P.who); if (!n || n.zone !== z || !n.seeP || n.useT > now() || n.talking) return; n.useT = now() + 90; raise(n, 5); face(n, 3); remember(n.id, 'snoop', { zone: z, on: id }); bark(n, 'snoop', 12); G.bus.emit('npcsee', { id: n.id, what: 'use', zone: z, on: id }); });
  G.bus.on('circuit', ({ on }) => { if (!on && G.state.playing && blackT <= 0) blackT = .9; });
  return api;
}
