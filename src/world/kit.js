// 世界建造工具組：區域（Zone）、牆／地板／樓梯／窗、動態節點（Node）、燈具、巡路節點。
import * as THREE from 'three';
import { G } from '../core/g.js';
import { Builder, Target, M, quat, surfaceOf } from './builder.js';
import { mat, ownMat } from '../engine/materials.js';
import { GROUP } from '../engine/physics.js';
import { SIGHT, SEALS } from './sight.js';

/* ───────── 矩陣更新 ───────── */
const native = THREE.Object3D.prototype.updateMatrixWorld;
class Pose { constructor() { this.x = this.y = this.z = this.a = this.b = this.c = this.d = this.u = this.v = this.w = NaN; this.parent = null; } }
/** 等同 updateMatrixWorld，但位置、旋轉、縮放與父物件都沒變的就跳過（自己記一份，因為 updateWorldMatrix 會清掉旗標） */
function sync(o, force) {
  if (o.updateMatrixWorld !== native) { o.updateMatrixWorld(force); return; }
  const p = o.position, q = o.quaternion, s = o.scale, k = o._pose ||= new Pose();
  if (!o.matrixAutoUpdate) force = true; else if (k.x !== p.x || k.y !== p.y || k.z !== p.z || k.a !== q.x || k.b !== q.y || k.c !== q.z || k.d !== q.w || k.u !== s.x || k.v !== s.y || k.w !== s.z) { k.x = p.x; k.y = p.y; k.z = p.z; k.a = q.x; k.b = q.y; k.c = q.z; k.d = q.w; k.u = s.x; k.v = s.y; k.w = s.z; o.updateMatrix(); force = true; }
  if (k.parent !== o.parent) { k.parent = o.parent; force = true; }
  if (force || o.matrixWorldNeedsUpdate) { if (o.matrixWorldAutoUpdate) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
  const l = o.children; for (let i = 0; i < l.length; i++) sync(l[i], force);
}

/* ───────── 世界登錄 ───────── */
export function makeWorld() {
  const zones = new Map();
  const w = {
    zones, current: null, visible: new Set(), roofs: [], safe: [0, 0, -9], models: {}, root: new THREE.Group(),
    isVisible: id => !id || w.visible.has(id),
    zone: id => zones.get(id),
    /** 點所在的區域（體積最小者優先） */
    at(p) { let best = null; for (const z of zones.values()) for (const b of z.bounds) if (p.x >= b[0] && p.x <= b[3] && p.y >= b[1] - .3 && p.y <= b[4] && p.z >= b[2] && p.z <= b[5]) { const v = (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]); if (!best || v < best.v) best = { z, v }; } return best?.z || null; },
    enter(z, force) {
      if (!z || (z === w.current && !force)) return;
      const from = w.current; w.current = z; w.lookedFrom = null;
      w.look();
      G.lights.setAmbient(z.ambient[0], z.ambient[1], z.ambient[2]);
      if (!G.state.S.visited[z.id]) { G.state.S.visited[z.id] = G.state.S.time; G.bus.emit('discover', z); }
      G.bus.emit('zone', { zone: z, from });
    },
    /** 重新決定哪些區域可見：z.sees 之中，被關著的門完全擋住的略過（SIGHT 由 tools/sight.cjs 以視線取樣產生） */
    look() {
      const z = w.current, ops = G.interact.openables, shut = b => { const l = SIGHT[z.id + '>' + b]; return !!l && l.every(id => { const o = ops.get(id); return o && o.amount < .012 && o.goal < .012; }); };
      const vis = new Set([z.id]); let key = ''; for (const id of z.sees || []) { if (shut(id)) key += id + ' '; else vis.add(id); }
      if (key === w.shutKey && z === w.lookedFrom) return; w.shutKey = key; w.lookedFrom = z; w.visible = vis; for (const y of zones.values()) y.group.visible = vis.has(y.id); G.cull?.changed();
    },
    /** 過場時固定顯示某區 */
    pinned: null,
    update() { if (w.pinned) { w.enter(w.pinned); return; } const z = w.at(G.player.view); if (z) { w.enter(z); w.look(); if (G.player.grounded) w.safe = G.player.pos.toArray(); } },
    /** 該處上方是否有屋頂（雨水遮蔽） */
    covered(x, y, z) { for (const r of w.roofs) if (x > r[0] && x < r[2] && z > r[1] && z < r[3] && y < r[4]) return true; return false; },
  };
  w.root.name = 'world';
  // 隔開兩區的門（連同門框）搬到獨立群組：任一側看得見就要畫，不隨所屬區域一起消失
  const skins = []; G.bus.on('worldready', () => { for (const id of SEALS) { const op = G.interact.openables.get(id); if (!op) continue; const g = new THREE.Group(), ids = new Set([op.zone]); g.name = 'skin.' + id; for (const [k, l] of Object.entries(SIGHT)) if (l.includes(id)) k.split('>').forEach(x => ids.add(x)); for (const n of [...op.parts.map(p => p.node), op.frameNode]) if (n && [...zones.values()].some(z => z.group === n.obj.parent)) g.add(n.obj); if (!g.children.length) continue; w.root.add(g); skins.push({ g, zones: [...ids].map(i => zones.get(i)).filter(Boolean) }); } });
  // three 每格重算全世界一萬多個物件的矩陣；這裡只處理看得見的區域裡真的動過的東西，隱藏的區域每格輪流檢查一個
  let turn = 0; w.root.updateMatrixWorld = function () { for (const k of skins) k.g.visible = k.zones.some(z => z.group.visible); const l = this.children, n = l.length; turn = (turn + 1) % (n || 1); for (let i = 0; i < n; i++) if (l[i].visible || i === turn) sync(l[i], false); };   // 不理會傳入的 force：場景本身不動，three 卻總是傳 true
  return w;
}

/* ───────── 目標（幾何去處） ───────── */
class StaticTarget extends Target {
  constructor(group, zone) { super(group); this.zone = zone; }
  collide(p, half, q, meta) { this.last = G.physics.box([p.x, p.y, p.z], half, q, { zone: this.zone.id, ...meta }); }
}
class NodeTarget extends Target {
  constructor(node) { super(node.obj); this.node = node; }
  collide(p, half, q, meta) { this.node._shapes.push([[p.x, p.y, p.z], half, q.clone(), meta]); }
}

/* ───────── 動態節點：會動的東西 ───────── */
export class Node extends Builder {
  constructor(zone, pos, rot, { body = 'kinematic', parent, mass, density, friction, ccd, shape } = {}) {
    super(null); const obj = new THREE.Group(); this.obj = obj; this.zone = zone; this.kind = body; this.opts = { mass, density, friction, ccd, shape }; this._shapes = []; this.colliders = [];
    this.target = new NodeTarget(this); obj.position.set(...(pos.isVector3 ? pos.toArray() : pos)); obj.quaternion.copy(quat(rot)); (parent?.obj || parent || zone.group).add(obj); obj.userData.node = this; this.children = []; parent?.children?.push(this);
  }
  /** 收尾：合併網格、建立剛體與碰撞。之後改動 obj 的位置要呼叫 sync() */
  done(o) {
    this.meshes = [...(this.meshes || []), ...this.target.flush(o)];
    if (this.kind !== 'none' && this._shapes.length) {
      this.body ||= G.physics.body(this.kind, this.obj, this.opts);
      for (const [c, h, q, meta] of this._shapes) this.colliders.push(G.physics.attach(this.body, c, h, q, { zone: this.zone.id, node: this, group: this.kind === 'dynamic' ? GROUP.PROP : GROUP.DOOR, ...meta, target: this.owner }, { density: this.opts.density, friction: this.opts.friction, shape: meta.shape || this.opts.shape }));
      this._shapes = [];
    }
    return this;
  }
  /** 子節點（例如櫃子裡的抽屜） */
  child(pos, rot, o = {}) { return new Node(this.zone, pos, rot, { ...o, parent: this }); }
  sync(teleport) { if (this.body && this.kind === 'kinematic') G.physics.sync(this.body, this.obj, teleport); for (const c of this.children) c.sync(teleport); for (const s of this.sensors || []) if (s.body) G.physics.sync(s.body, s.obj, teleport); }
  solidOn(on) { for (const c of this.colliders) c.setEnabled(on); for (const c of this.children) c.solidOn(on); }
  show(on) { this.obj.visible = on; this.solidOn(on); }
  remove() { G.physics.removeBody(this.body); this.body = null; this.colliders = []; for (const c of this.children) c.remove(); for (const s of this.sensors || []) G.physics.removeBody(s.body); this.sensors = []; this.obj.removeFromParent(); this.obj.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
  worldPos(p = [0, 0, 0]) { this.obj.updateWorldMatrix(true, false); return new THREE.Vector3(...p).applyMatrix4(this.obj.matrixWorld); }
  /** 局部包圍盒 */
  bounds() { const b = new THREE.Box3(), inv = new THREE.Matrix4(), t = new THREE.Box3(); this.obj.updateWorldMatrix(true, true); inv.copy(this.obj.matrixWorld).invert(); this.obj.traverse(m => { if (m.isMesh) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv); b.union(t); } }); return b; }
}

/* ───────── 區域 ───────── */
const FACE6 = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
export class Zone extends Builder {
  /** def: {id, name, level(樓層), bounds:[x0,y0,z0,x1,y1,z1] 或多組, indoor, surface, reverb:'room|hall|stage|tunnel|street|tile', ambient:[天光色,地光色,強度], fog:[色,密度], music, sees:[區域id…]} */
  constructor(def) {
    super(null);
    Object.assign(this, { indoor: true, surface: 'wood', reverb: 'room', ambient: ['#6b7f86', '#2b2118', .28], fog: ['#0a0f12', .012], music: null, sees: [], level: 0 }, def);
    this.bounds = Array.isArray(def.bounds[0]) ? def.bounds : [def.bounds]; this.group = new THREE.Group(); this.group.name = def.id;
    this.target = new StaticTarget(this.group, this); G.world.root.add(this.group); G.world.zones.set(def.id, this); this.lights = [];
  }
  /** 區域內容放完後呼叫，合併靜態幾何 */
  finish() { this.target.flushStill(); return this; }
  /** 建立會動的節點。body: 'kinematic'（程式控制）|'dynamic'（受重力）|'none' */
  node(pos, rot = 0, o) { return new Node(this, pos, rot, o); }

  /* —— 建築 —— */
  /** 牆。from/to:[x,z]；openings:[{at:距起點公尺, w, h, y}]；faces 以朝向指定材質 {n,s,e,w}；skirt 踢腳板材質 */
  wall({ from, to, y = 0, h = 3, t = .2, mat: m = 'plaster', faces = {}, openings = [], surface, skirt, skirtH = .16, solid = true, rail, railH = 1 }) {
    const dx = to[0] - from[0], dz = to[1] - from[1], L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), ux = dx / L, uz = dz / L;
    // 局部 +z 面朝向世界 (sin yaw, cos yaw)
    const dirName = (x, z) => Math.abs(x) > Math.abs(z) ? (x > 0 ? 'e' : 'w') : (z > 0 ? 's' : 'n');
    const fz = dirName(Math.sin(yaw), Math.cos(yaw)), bz = dirName(-Math.sin(yaw), -Math.cos(yaw));
    const F = { pz: faces[fz] ?? m, nz: faces[bz] ?? m, px: m, nx: m, py: m, ny: m };
    const side = (e, f, y0, y1) => { const w = .02, c = e + (f === 'px' ? -w / 2 : w / 2); if (y1 - y0 > .002) this.box({ c: [from[0] + ux * c, (y0 + y1) / 2, from[1] + uz * c], size: [w, y1 - y0, t - .001], rot: yaw, mat: m, uv: [0, (y0 + y1) / 2, 0], skip: FACE6.filter(k => k !== f) }); };
    const seg = (a, b, y0, y1) => { if (b - a < .002 || y1 - y0 < .002) return; const c = (a + b) / 2, cx = from[0] + ux * c, cz = from[1] + uz * c, my = (y0 + y1) / 2; if (solid) this.solid({ c: [cx, my, cz], size: [b - a, y1 - y0, t], rot: yaw, surface: surface || surfaceOf(M(m).name) });
      // 牆段彼此重疊 1.5 毫米（不留透光的接縫），花紋沿整面牆連續
      const g = .0015; this.box({ c: [cx, my, cz], size: [b - a + g * 2, y1 - y0 + g * 2, t], rot: yaw, mat: m, faces: F, uv: [c, my, 0], skip: ['px', 'nx'] }); if (a < .002) side(0, 'nx', y0, y1); if (b > L - .002) side(L, 'px', y0, y1);
      if (skirt && y0 <= y + .01) this.box({ c: [cx, y + skirtH / 2, cz], size: [b - a, skirtH, t + .035], rot: yaw, mat: skirt, uv: [c, 0, 0] });
      if (rail && y0 <= y + railH && y1 > y + railH) this.box({ c: [cx, y + railH, cz], size: [b - a, .06, t + .05], rot: yaw, mat: rail, uv: [c, 0, 0] }); };
    let cur = 0; const list = [...openings].sort((a, b) => a.at - b.at);
    // 牆段本身不做側面（側面會和相鄰牆段的正面共邊，露出一像素的亮線），只在牆的兩端與洞口兩側補上
    for (const o of list) for (const [e, f] of [[o.at - o.w / 2, 'px'], [o.at + o.w / 2, 'nx']]) if (e > .002 && e < L - .002) side(e, f, y + (o.y || 0), Math.min(y + h, y + (o.y || 0) + o.h));
    if (list.some((o, i) => i && o.at - o.w / 2 < Math.max(...list.slice(0, i).map(p => p.at + p.w / 2)) - .002)) { // 上下交疊的洞（門上方另有窗）：逐段扣掉
      const cut = [...new Set([0, L, ...list.flatMap(o => [o.at - o.w / 2, o.at + o.w / 2]).filter(v => v > 0 && v < L)])].sort((a, b) => a - b);
      for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], b = cut[i], m2 = (a + b) / 2; let lo = y; for (const o of list.filter(o => Math.abs(o.at - m2) < o.w / 2).sort((p, q) => (p.y || 0) - (q.y || 0))) { const y0 = y + (o.y || 0); if (y0 > lo) seg(a, b, lo, y0); lo = Math.max(lo, Math.min(y + h, y0 + o.h)); } seg(a, b, lo, y + h); }
      return this;
    }
    for (const o of list) { const a = o.at - o.w / 2, b = o.at + o.w / 2, y0 = y + (o.y || 0), y1 = Math.min(y + h, y0 + o.h); seg(cur, a, y, y + h); seg(a, b, y, y0); seg(a, b, y1, y + h); cur = b; }
    seg(cur, L, y, y + h);
    return this;
  }
  _slab(rect, y0, y1, faces, m, holes, solid, surface) { // 把矩形扣掉洞後切成數塊
    let parts = [rect];
    for (const h of holes || []) parts = parts.flatMap(([a, b, c, d]) => { const x0 = Math.max(a, h[0]), z0 = Math.max(b, h[1]), x1 = Math.min(c, h[2]), z1 = Math.min(d, h[3]); if (x0 >= x1 || z0 >= z1) return [[a, b, c, d]]; return [[a, b, c, z0], [a, z1, c, d], [a, z0, x0, z1], [x1, z0, c, z1]].filter(r => r[2] - r[0] > .001 && r[3] - r[1] > .001); });
    for (const [a, b, c, d] of parts) this.box({ c: [(a + c) / 2, (y0 + y1) / 2, (b + d) / 2], size: [c - a, y1 - y0, d - b], mat: m, faces, solid, surface });
  }
  /** 地板：上表面在 y。rect:[x0,z0,x1,z1]；under 為底面材質；holes 為樓梯井等開口 */
  floor({ rect, y = 0, mat: m = 'planks', t = .2, under, holes, surface, solid = true }) { this._slab(rect, y - t, y, { py: m, ny: under || m }, under || m, holes, solid, surface || surfaceOf(M(m).name)); return this; }
  /** 天花板：下表面在 y */
  ceiling({ rect, y = 3, mat: m = 'plaster', t = .08, holes, solid = true, top }) { this._slab(rect, y, y + t, { ny: m, py: top || m }, m, holes, solid); return this; }
  /** 樓梯：from/to 為底端與頂端踏面中心 [x,y,z]（水平方向需沿 x 或 z）。mat 踏面、side 立面、runner 地毯 */
  stairs({ from, to, width = 1.2, mat: m = 'planks', side, runner, rail = 'both', railMat = 'brass', steps, solidUnder = true, surface }) {
    const dx = to[0] - from[0], dz = to[2] - from[2], rise = to[1] - from[1], run = Math.hypot(dx, dz), n = steps || Math.max(2, Math.round(rise / .175)), yaw = Math.atan2(-dx, -dz), sh = rise / n, sd = run / n;
    const B = this.at(from, yaw);          // 局部：往 -z 前進、往 +y 上升
    for (let i = 0; i < n; i++) {
      const top = (i + 1) * sh, z = -(i + .5) * sd, hh = solidUnder ? top : sh + .04;
      B.box({ c: [0, top - hh / 2, z], size: [width, hh, sd + .001], mat: side || m, faces: { py: m }, skip: ['ny'] });
      B.box({ c: [0, top + .012, z + .012], size: [width + .02, .035, sd + .03], mat: m });
      if (runner) { B.box({ c: [0, top + .036, z + .014], size: [width * .72, .014, sd + .036], mat: runner }); B.box({ c: [0, top - sh / 2, z + sd / 2 + .012], size: [width * .72, sh, .014], mat: runner }); }
    }
    const len = Math.hypot(run, rise), a = Math.atan2(rise, run), th = .24, off = sh * .42;
    B.solid({ c: [0, rise / 2 + off - Math.cos(a) * th / 2, -run / 2 - Math.sin(a) * th / 2], size: [width, th, len], rot: [a, 0, 0], surface: surface || surfaceOf(M(runner || m).name) });
    for (const s of [-1, 1]) {
      const on = rail === 'both' || (rail === 'left' && s < 0) || (rail === 'right' && s > 0); if (!on) continue;
      const x = s * (width / 2 - .05), count = Math.max(2, Math.round(run / .55));
      for (let i = 0; i <= count; i++) { const f = i / count; B.cyl({ at: [x, f * rise + (f < 1 ? sh * .5 : 0), -f * run], r: .016, h: .9, seg: 8, mat: railMat }); }
      B.box({ c: [x, rise / 2 + .94 + sh * .5, -run / 2], size: [.055, .05, len + .08], rot: [a, 0, 0], mat: railMat, bevel: .02 });
      B.solid({ c: [x, rise / 2 + .5 + sh * .5, -run / 2], size: [.06, 1, len], rot: [a, 0, 0], surface: 'metal' });
    }
    return this;
  }
  /** 直線欄杆。from/to:[x,z]，y 為地面 */
  railing({ from, to, y = 0, h = .95, mat: m = 'brass', gap = .16, post = .014, solid = true }) {
    const dx = to[0] - from[0], dz = to[1] - from[1], L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), B = this.at([(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2], yaw), n = Math.max(1, Math.round(L / gap));
    for (let i = 0; i <= n; i++) B.cyl({ at: [-L / 2 + L * i / n, 0, 0], r: i % 8 ? post : post * 2, h, seg: 8, mat: m });
    B.box({ c: [0, h, 0], size: [L + .04, .055, .06], mat: m, bevel: .02 }); B.box({ c: [0, .1, 0], size: [L, .025, .025], mat: m });
    if (solid) B.solid({ c: [0, h / 2 + .05, 0], size: [L, h + .1, .08], surface: 'metal' });
    return this;
  }
  /** 窗：c 為窗中心，rot 使局部 +z 朝室外；panes:[欄,列] */
  window({ c, w = 1.4, h = 1.6, rot = 0, panes = [2, 3], frame = ['wood', { color: '#3b2a1c' }], glass, depth = .12, solid = true, rain = true, sill = true, glow }) {
    const B = this.at(c, rot), f = .055;
    for (const s of [-1, 1]) { B.box({ c: [s * (w / 2 - f / 2), 0, 0], size: [f, h, depth], mat: frame }); B.box({ c: [0, s * (h / 2 - f / 2), 0], size: [w, f, depth], mat: frame }); }
    for (let i = 1; i < panes[0]; i++) B.box({ c: [-w / 2 + w * i / panes[0], 0, 0], size: [.028, h, .04], mat: frame });
    for (let i = 1; i < panes[1]; i++) B.box({ c: [0, -h / 2 + h * i / panes[1], 0], size: [w, .028, .04], mat: frame });
    if (sill) B.box({ c: [0, -h / 2 - .02, -depth * .4], size: [w + .16, .045, depth + .14], mat: frame });
    const gm = glass || (glow ? ['frosted', { color: glow, emissive: glow, glow: .8, opacity: .92 }] : rain && G.weather?.glass ? G.weather.glass : ['glass']);
    B.plane({ c: [0, 0, 0], size: [w - f, h - f], mat: gm });
    if (solid) B.solid({ c: [0, 0, 0], size: [w, h, .06], surface: 'glass', meta: { see: true } });
    return this;
  }
  /** 屋頂遮雨範圍（給雨滴與雨聲用） */
  roof(x0, z0, x1, z1, y) { G.world.roofs.push([x0, z0, x1, z1, y]); return this; }

  /* —— 燈 —— */
  /** 純光源。at:[x,y,z]，kind 'spot' 時給 dir:[x,y,z]。回傳可 set(on) 的燈 */
  light({ at, color = '#ffd3a0', intensity = 10, distance = 9, kind = 'point', dir = [0, -1, 0], angle, penumbra, shadow, circuit = this.circuit, flicker, on = true, mats = [], priority, id, follow }) {
    const e = G.lights.add({ pos: at?.isVector3 ? at.clone() : new THREE.Vector3(...at), color, intensity, distance, kind, dir: new THREE.Vector3(...dir).normalize(), angle, penumbra, shadow, circuit, flicker, on, mats, priority, zone: this.id, id, follow });
    this.lights.push(e); return e;
  }
  /** 發光材質（燈罩、燈泡）。與 light({mats:[…]}) 搭配即可隨開關明滅 */
  glowMat(color = '#ffd9a0', glow = 2.2) { return ownMat('glow', { color, glow }); }

  /* —— 巡路 —— */
  /** nodes: {id:[x,y,z]}；links: [[a,b],[a,b,門id]] */
  nav(nodes, links = []) { for (const [id, p] of Object.entries(nodes)) G.nav.node(id, p, this.id); for (const [a, b, door] of links) G.nav.link(a, b, door); return this; }
}
export { M, mat, ownMat, quat };
