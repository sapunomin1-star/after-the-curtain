// 可操作物件：門、抽屜、掀蓋／櫃門、可推家具、開關、可拾取物、剛體、可閱讀物、梯子、鑑識痕跡。
// 全部以 id 記錄狀態於 G.state.S.obj，離開再回來仍維持原樣。
import * as THREE from 'three';
import { G, clamp, damp, smooth } from '../core/g.js';
import { Zone, Node, M } from './kit.js';
import { SEALS } from './sight.js';
import { ownMat } from '../engine/materials.js';

const T3 = new THREE.Vector3(), IP = new THREE.Vector3(), IM = new THREE.Matrix4();
const saved = (id, d) => { const v = G.state.S.obj[id]; return v === undefined ? d : v; };
/** 節點碰撞盒是否碰到玩家（避免門板把人卡進牆） */
function touchesPlayer(node, grow = .3, give = false) {
  if (!G.player || !node.boxes) return false;
  node.obj.updateWorldMatrix(true, false); IM.copy(node.obj.matrixWorld).invert();
  for (const y of [.3, .9, 1.4]) { if (y > G.player.height) break; T3.copy(G.player.pos).setY(G.player.pos.y + y).applyMatrix4(IM); for (const [c, h] of node.boxes) { const dx = Math.max(0, Math.abs(T3.x - c[0]) - h[0]), dy = Math.max(0, Math.abs(T3.y - c[1]) - h[1]), dz = Math.max(0, Math.abs(T3.z - c[2]) - h[2]); if (Math.hypot(dx, dy, dz) < grow) { if (give) { T3.set(Math.sign(T3.x - c[0]) * dx, 0, Math.sign(T3.z - c[2]) * dz); if (T3.lengthSq() < 1e-6) T3.set(0, 0, Math.sign(node.obj.worldToLocal(IP.copy(G.player.pos)).z - c[2]) || 1); T3.transformDirection(node.obj.matrixWorld).setY(0); if (T3.lengthSq() > .01) G.player.give = { x: T3.x, z: T3.z }; } return true; } } }
  return false;
}
const pos = n => n.obj.getWorldPosition(new THREE.Vector3());

/** 可連續開合的機構：amount 0（關）→ 1（全開） */
/** 開鎖之後停一下，順手把它打開 */
const follow = (op, first) => { let t = 0; const f = dt => { t += dt; if (t < .55) return; G.updaters.delete(f); if (!op.goal) { first?.(); op.go(1); } }; G.updaters.add(f); };
export class Openable {
  constructor(o) {
    Object.assign(this, { speed: 1.7, sounds: {}, amount: 0, goal: 0, vel: 0, blocksPlayer: true, latch: true }, o);
    this.amount = this.goal = clamp(+saved(this.id, this.initial || 0) || 0, 0, 1); G.interact.openables.set(this.id, this); this.place(true);
  }
  get open() { return this.amount > .5; }
  place(teleport) { for (const p of this.parts) { p.apply(this.amount, this.sign || 1); p.node.sync(teleport); } }
  sound(k, vol = 1) { const s = this.sounds[k]; if (s) G.audio?.sfx?.(s, { at: pos(this.parts[0].node), vol }); }
  go(a, { instant, quiet } = {}) {
    a = clamp(a, 0, 1); const was = this.goal; this.goal = a; this.dragging = false;
    if (instant) { this.amount = a; this.place(true); this.store(); return; }
    if (Math.abs(a - this.amount) < .001) return;
    if (!quiet) this.sound(a > this.amount ? 'open' : 'close');
    this.from = this.amount; this.t = 0; G.interact.animate(this); if (a > was) this.onOpen?.(this); else this.onClose?.(this);
    G.bus.emit('openable', { id: this.id, open: a > was });
  }
  toggle(o) { this.go(this.goal > .5 ? 0 : 1, o); }
  store() { G.state.obj(this.id, +this.amount.toFixed(2)); }
  /** 按住滑鼠推拉 */
  push(d) { this.dragging = true; this.vel = clamp(this.vel + d * 9, -3.4, 3.4); G.interact.animate(this); }
  tick(dt) {
    const old = this.amount; let next;
    if (this.dragging) { next = clamp(old + this.vel * dt, 0, 1); this.vel *= Math.exp(-5 * dt); this.goal = next > .5 ? 1 : 0; }
    else { this.t += dt * this.speed / Math.max(.25, Math.abs(this.goal - this.from)); next = this.from + (this.goal - this.from) * smooth(Math.min(1, this.t)); }
    this.amount = next; this.place();
    if (this.blocksPlayer && next !== old && this.parts.some(p => touchesPlayer(p.node, .3, !this.dragging))) { this.amount = old; this.place(); if (!this.dragging) { this.t -= dt * this.speed; this.stuck = (this.stuck || 0) + dt; if (this.stuck > 1.2) { this.stuck = 0; this.goal = this.goal < old || old > .5 ? 1 : 0; this.from = old; this.t = 0; if (Math.abs(this.goal - old) < .02) return this.finish(); } } return true; }
    this.stuck = 0;
    if (this.dragging) { if (old > .02 && next <= .001) { this.sound('shut', clamp(Math.abs(this.vel), .3, 1)); this.vel = 0; } if (Math.abs(this.vel) < .02 && !G.interact.grab) return this.finish(); if (old < .06 && next >= .06) { this.sound('open', .6); this.onOpen?.(this); } return true; }
    if (this.t >= 1) { if (this.goal === 0) this.sound('shut'); else this.sound('stop', .5); return this.finish(); }
    return true;
  }
  finish() { this.store(); this.onRest?.(this); return false; }
}

Object.assign(Zone.prototype, {
  /** 門。at 為門洞底部中心；rot 使局部 +x 沿門寬、±z 為兩側。
   *  {id, at, rot, w, h, style:'panel|glass|porthole|metal|plain|vent', mat, color, double, handle:'knob|lever|bar', lock:{msg, key, when()}, label, auto(秒), swing:±1, onOpen, frame, trim, opened} */
  door(o) {
    const { id, w = .95, h = 2.1, t = .05, style = 'panel', double = false } = o, zone = this, frame = this.at(o.at, o.rot || 0); let fn = null;
    const leafMat = o.mat || ['wood', { color: o.color || '#5a3520' }], brass = o.metal || 'brass', trim = o.trim || ['wood', { color: '#3c2617' }];
    if (o.frame !== false) { const f = .07, d = o.depth || .26; const B = SEALS.has(id) ? (fn = this.node(frame.world([0, 0, 0]), frame.yaw(), { body: 'none' })) : frame; for (const s of [-1, 1]) { B.box({ c: [s * (w / 2 + f / 2), h / 2, 0], size: [f, h, d], mat: trim }); frame.solid({ c: [s * (w / 2 + f / 2), h / 2, 0], size: [f, h, d], surface: 'wood' }); } B.box({ c: [0, h + f / 2, 0], size: [w + f * 2, f, d], mat: trim }); fn?.done(); }
    const lw = double ? w / 2 : w, parts = [], handles = [];
    for (const s of double ? [-1, 1] : [-1]) {
      const n = this.node(frame.world([s * w / 2, 0, 0]), frame.yaw()), k = -s, cx = k * lw / 2, W = lw - .01;   // 樞紐在邊緣，門板向內延伸
      if (style === 'glass') { for (const e of [-1, 1]) { n.box({ c: [cx + e * (W / 2 - .05), h / 2, 0], size: [.1, h - .01, t], mat: leafMat }); } n.box({ c: [cx, .12, 0], size: [W, .24, t], mat: leafMat }); n.box({ c: [cx, h - .06, 0], size: [W, .11, t], mat: leafMat }); n.plane({ c: [cx, h / 2 + .05, 0], size: [W - .18, h - .36], mat: o.glass || 'glass' }); n.solid({ c: [cx, h / 2, 0], size: [W, h, t], surface: 'glass', meta: { see: true } }); }
      else {
        n.box({ c: [cx, h / 2, 0], size: [W, h - .012, t], mat: leafMat, solid: true });
        if (style === 'panel') for (const f of [-1, 1]) for (const [py, ph] of [[h * .27, h * .36], [h * .71, h * .4]]) { n.box({ c: [cx, py, f * (t / 2 + .004)], size: [W * .7, ph, .012], mat: leafMat, bevel: .005 }); n.box({ c: [cx, py, f * (t / 2 + .01)], size: [W * .56, ph - .12, .012], mat: leafMat, bevel: .005 }); }
        if (style === 'porthole') for (const f of [-1, 1]) { n.torus({ c: [cx, h * .7, f * (t / 2)], r: .15, t: .022, mat: brass }); n.geom(new THREE.CircleGeometry(.145, 24), ['frosted', { color: '#d9c79a', opacity: .9 }], { c: [cx, h * .7, f * (t / 2 + .004)], rot: [0, f < 0 ? Math.PI : 0, 0] }); n.box({ c: [cx, .16, f * (t / 2 + .003)], size: [W * .96, .28, .006], mat: brass }); }
        if (style === 'metal') { for (const f of [-1, 1]) { n.box({ c: [cx, h * .5, f * (t / 2 + .006)], size: [W * .86, h * .86, .01], mat: leafMat, bevel: .004 }); for (const y of [.3, .55, .8]) n.box({ c: [cx, h * y, f * (t / 2 + .014)], size: [W * .8, .035, .012], mat: leafMat }); } }
        if (style === 'vent') for (const f of [-1, 1]) for (let i = 0; i < 7; i++) n.box({ c: [cx, h * .2 + i * .045, f * (t / 2 + .006)], size: [W * .6, .02, .02], rot: [f * .5, 0, 0], mat: leafMat });
      }
      const hx = k * (lw - .085), hy = o.handleY || 1.02, kind = o.handle || (double ? 'bar' : 'knob');
      const hn = n.child([hx, hy, 0], 0, { body: 'none' });
      for (const f of [-1, 1]) {
        if (kind === 'bar') { hn.cyl({ c: [-k * .02, .05, f * .06], r: .013, h: .5, seg: 10, mat: brass }); for (const y of [-.17, .27]) hn.cyl({ c: [-k * .02, y, f * .04], r: .01, h: .05, axis: 'z', seg: 8, mat: brass }); }
        else { n.box({ c: [hx, hy - .02, f * (t / 2 + .003)], size: [.05, .17, .006], mat: brass, bevel: .002 }); hn.cyl({ c: [0, 0, f * (t / 2 + .02)], r: .009, h: .04, axis: 'z', seg: 8, mat: brass }); if (kind === 'lever') hn.box({ c: [-k * .05, 0, f * (t / 2 + .045)], size: [.13, .018, .018], mat: brass, bevel: .006 }); else hn.sphere({ c: [0, 0, f * (t / 2 + .052)], r: .029, seg: 14, scale: [1, 1, .72], mat: brass }); }
      }
      hn.done(); handles.push(hn); n.done(); n.boxes = [[[cx, h / 2, 0], [W / 2, h / 2, t / 2]]]; n.impact = 'wood';
      const max = (o.angle || 1.75) * k; parts.push({ node: n, apply: (a, sign) => { n.obj.rotation.set(0, frame.yaw() + max * a * sign, 0); } });
    }
    const metal = style === 'metal', locked = () => !!(o.lock && !saved(id + '#u', 0) && (o.lock.when ? o.lock.when() : true));
    const op = new Openable({ id, parts, sign: o.swing || saved(id + '#s', 1), initial: o.opened ? 1 : 0, speed: o.speed || 1.25, sounds: metal ? { open: 'metaldoor', close: 'metaldoor', shut: 'metalshut' } : { open: 'dooropen', close: 'doorclose', shut: 'doorshut' }, onOpen: a => o.onOpen?.(a), onRest: a => { if (a.open && o.auto) setTimeout(() => { if (a.open && !a.dragging) a.go(0); }, o.auto * 1000); } });
    op.zone = zone.id; op.door = true; op.frameNode = fn; op.clear = style === 'glass'; op.locked = locked; op.at = frame.world([0, 1, 0]); op.normal = new THREE.Vector3(Math.sin(frame.yaw()), 0, Math.cos(frame.yaw())); op.width = w; op.lockDef = o.lock;
    op.unlock = quiet => { if (!locked()) return; G.state.obj(id + '#u', 1); if (!quiet) G.audio?.sfx?.('unlock', { at: op.at }); G.bus.emit('unlock', { id }); };
    const jiggle = (n = 1) => { for (const hd of handles) { let q = 0; G.interact.animate({ tick(dt) { q += dt * 5; hd.obj.rotation.z = Math.sin(Math.min(q, Math.PI)) * .7 * n; return q < Math.PI; } }); } };
    op.jiggle = jiggle;
    op.swingFrom = p => { if (o.swing) return; if (op.amount < .02) { op.sign = T3.subVectors(p, op.at).dot(op.normal) > 0 ? 1 : -1; G.state.obj(id + '#s', op.sign); } };
    const use = () => {
      if (locked()) {
        const key = o.lock.key; if (key && G.story.hasItem(key)) { op.unlock(); G.ui.toast(o.lock.unlocked || `用${G.story.itemName(key)}打開了門鎖。`); jiggle(); follow(op, () => op.swingFrom?.(G.player.pos)); return; }
        jiggle(.4); G.audio?.sfx?.('locked', { at: op.at }); G.ui.toast(typeof o.lock.msg === 'function' ? o.lock.msg() : o.lock.msg || '門鎖著。'); o.lock.onTry?.(); G.bus.emit('locked', { id }); return;
      }
      op.swingFrom(G.player.pos); if (op.goal < .5) jiggle(); op.toggle();
    };
    op.use = use;
    parts.forEach((p, i) => G.interact.add({ id: i ? id + '~2' : id, node: p.node, box: false, assist: false, range: 2.3, label: o.label || '門', verb: () => locked() ? '轉動門把' : op.goal > .5 ? '關上' : '打開', use, openable: op,
      drag: { start: () => { if (!locked()) op.swingFrom(G.player.pos); }, move: (dx, dy) => { if (!locked()) op.push((-dy) * .008 * (op.amount < .03 && dy > 0 ? 0 : 1) + dx * .002); } }, tools: o.tools, desc: o.desc }));
    return op;
  },

  /** 抽屜。at 為抽屜面板中心（關閉時），局部 +z 為拉出方向。{id, at, rot, size:[w,h,d], travel, mat, front, handle, label, lock, parent(節點), build(n) 自訂面板與把手, cast:false 不投影} 回傳 {op, node}；抽屜內物品用 parent:node, inside:id，局部原點即面板中心 */
  drawer(o) {
    const [w, h, d] = o.size, m = o.mat || ['wood', { color: '#5b3822' }], inner = o.inner || ['wood', { color: '#8a6a48' }], travel = o.travel ?? d * .78;
    const base = Array.isArray(o.at) ? new THREE.Vector3(...o.at) : o.at, n = this.node(base, o.rot || 0, { parent: o.parent });
    if (o.build) { o.build(n); n.solid({ c: [0, 0, 0], size: [w, h, .022] }); } else n.box({ c: [0, 0, 0], size: [w, h, .022], mat: o.front || m, solid: true, bevel: .004 }); n.box({ c: [0, -h / 2 + .012, -d / 2], size: [w - .03, .01, d - .02], mat: inner, solid: true });
    for (const s of [-1, 1]) n.box({ c: [s * (w / 2 - .02), -.01, -d / 2], size: [.012, h - .04, d - .02], mat: inner, solid: true }); n.box({ c: [0, -.01, -d + .015], size: [w - .03, h - .04, .012], mat: inner });
    if (!o.build && o.handle !== 'none') { if (o.handle === 'knob') for (const s of w > .5 ? [-1, 1] : [0]) n.sphere({ c: [s * w * .28, 0, .026], r: .015, seg: 12, mat: o.metal || 'brass' }); else { n.box({ c: [0, 0, .034], size: [Math.min(.12, w * .4), .014, .012], mat: o.metal || 'brass', bevel: .004 }); for (const s of [-1, 1]) n.box({ c: [s * Math.min(.05, w * .17), 0, .022], size: [.012, .014, .02], mat: o.metal || 'brass' }); } }
    n.done(o.cast === false ? { cast: false } : undefined); const home = n.obj.position.clone(), dir = new THREE.Vector3(0, 0, 1).applyQuaternion(n.obj.quaternion);
    const op = new Openable({ id: o.id, speed: 2, blocksPlayer: false, parts: [{ node: n, apply: a => n.obj.position.copy(home).addScaledVector(dir, travel * a) }], sounds: { open: 'drawer', close: 'drawer', shut: 'drawershut' }, onOpen: o.onOpen });
    const locked = () => !!(o.lock && !saved(o.id + '#u', 0) && (o.lock.when ? o.lock.when() : true)); op.locked = locked; op.unlock = () => { G.state.obj(o.id + '#u', 1); G.audio?.sfx?.('unlock', { at: pos(n) }); };
    const use = () => { if (locked()) { if (o.lock.key && G.story.hasItem(o.lock.key)) { op.unlock(); G.ui.toast(o.lock.unlocked || '鎖開了。'); follow(op); return; } G.audio?.sfx?.('locked', { at: pos(n), vol: .6 }); G.ui.toast(typeof o.lock.msg === 'function' ? o.lock.msg() : o.lock.msg || '抽屜上了鎖。'); o.lock.onTry?.(); return; } op.toggle(); };
    G.interact.add({ id: o.id, node: n, box: false, assist: false, label: o.label || '抽屜', verb: () => locked() ? '試著拉開' : op.goal > .5 ? '推回' : '拉開', use, openable: op, drag: { move: (dx, dy) => { if (!locked()) op.push(dy * .012); } }, tools: o.tools });
    return { op, node: n };
  },

  /** 掀蓋、櫃門、冰箱門、箱蓋。at 為樞紐位置；build(n) 以樞紐為原點建模；axis 'y'|'x'|'z'；angle 弧度 */
  hinged(o) {
    const n = this.node(o.at, o.rot || 0, { parent: o.parent, body: o.solid === false ? 'none' : 'kinematic' }); o.build(n); n.done(); if (o.boxes) n.boxes = o.boxes;
    const q0 = n.obj.quaternion.clone(), ax = new THREE.Vector3(o.axis === 'x' ? 1 : 0, !o.axis || o.axis === 'y' ? 1 : 0, o.axis === 'z' ? 1 : 0), dq = new THREE.Quaternion();
    const op = new Openable({ id: o.id, speed: o.speed || 1.7, blocksPlayer: !!o.boxes, initial: o.opened ? 1 : 0, parts: [{ node: n, apply: a => n.obj.quaternion.copy(q0).multiply(dq.setFromAxisAngle(ax, (o.angle ?? 1.7) * a)) }], sounds: o.sounds || { open: 'cabinet', close: 'cabinet', shut: 'cabinetshut' }, onOpen: o.onOpen, onClose: o.onClose });
    const locked = () => !!(o.lock && !saved(o.id + '#u', 0) && (o.lock.when ? o.lock.when() : true)); op.locked = locked; op.unlock = quiet => { G.state.obj(o.id + '#u', 1); if (!quiet) G.audio?.sfx?.('unlock', { at: pos(n) }); G.bus.emit('unlock', { id: o.id }); };
    const use = () => { if (locked()) { if (o.lock.key && G.story.hasItem(o.lock.key)) { op.unlock(); G.ui.toast(o.lock.unlocked || '鎖開了。'); follow(op); return; } G.audio?.sfx?.('locked', { at: pos(n), vol: .6 }); G.ui.toast(typeof o.lock.msg === 'function' ? o.lock.msg() : o.lock.msg || '打不開。'); o.lock.onTry?.(); return; } op.toggle(); };
    G.interact.add({ id: o.id, node: n, box: o.box ?? (n.colliders.length ? false : undefined), assist: false, range: o.range, label: o.label || '櫃門', verb: () => locked() ? '試著打開' : op.goal > .5 ? '關上' : o.verb || '打開', use, enabled: o.enabled, inside: o.inside, openable: op, drag: { move: (dx, dy) => { if (!locked()) op.push((-dy * .009) + dx * .004); } }, tools: o.tools });
    return { op, node: n };
  },

  /** 可推動的家具、地毯、畫框。by:[dx,dy,dz] 局部位移，turn 弧度；squash 讓地毯捲起（沿局部 x 壓縮到比例） */
  slide(o) {
    const n = this.node(o.at, o.rot || 0, { parent: o.parent, body: o.solid === false ? 'none' : 'kinematic' }); o.build(n); n.done(); if (o.boxes) n.boxes = o.boxes;
    const p0 = n.obj.position.clone(), q0 = n.obj.quaternion.clone(), by = new THREE.Vector3(...(o.by || [0, 0, 0])).applyQuaternion(q0), dq = new THREE.Quaternion(), up = new THREE.Vector3(...(o.axis || [0, 1, 0]));
    const op = new Openable({ id: o.id, speed: o.speed || .7, blocksPlayer: !!o.boxes, parts: [{ node: n, apply: a => { n.obj.position.copy(p0).addScaledVector(by, a); if (o.turn) n.obj.quaternion.copy(q0).multiply(dq.setFromAxisAngle(up, o.turn * a)); if (o.squash) { n.obj.scale.x = 1 - (1 - o.squash) * a; n.obj.scale.y = 1 + a * 6; } } }], sounds: o.sounds || { open: 'furniture', close: 'furniture' }, onOpen: o.onOpen, onClose: o.onClose, onRest: o.onRest });
    G.interact.add({ id: o.id, node: n, box: n.colliders.length && !o.squash ? false : undefined, assist: false, range: o.range, label: o.label || '家具', verb: () => op.goal > .5 ? o.back || '推回原位' : o.verb || '推開', enabled: o.enabled, use: () => { if (op.goal > .5 && o.once) return; op.toggle(); }, openable: op, desc: o.desc, tools: o.tools });
    return { op, node: n };
  },

  /** 開關。{id, at, rot, label, on, lights:[燈], circuit, style:'switch|breaker|button|pull', onChange(on)} 局部 +z 朝使用者 */
  toggle(o) {
    const n = this.node(o.at, o.rot || 0, { parent: o.parent, body: 'none' });
    if (o.build) o.build(n); else if (o.style === 'breaker') { n.box({ c: [0, 0, .01], size: [.08, .16, .03], mat: ['plain', { color: '#1c1a18' }], bevel: .006 }); } else if (o.style === 'button') n.cyl({ c: [0, 0, .008], r: .032, h: .016, axis: 'z', mat: 'brass' }); else n.box({ c: [0, 0, .005], size: [.08, .12, .01], mat: o.plate || 'brass', bevel: .003 });
    const k = n.child([0, 0, o.style === 'breaker' ? .03 : .014], 0, { body: 'none' }); if (!o.build) { if (o.style === 'breaker') k.box({ c: [0, 0, .015], size: [.03, .06, .035], mat: ['plain', { color: o.color || '#8c2a22' }], bevel: .004 }); else if (o.style === 'button') k.cyl({ c: [0, 0, .004], r: .02, h: .016, axis: 'z', mat: ['plain', { color: o.color || '#e8dcc0' }] }); else k.box({ c: [0, 0, .008], size: [.014, .026, .022], mat: ['plain', { color: '#e9dfc8' }], bevel: .003 }); }
    k.done(); n.done(); const st = { on: saved(o.id, o.on ?? true) };
    const apply = first => { if (o.style !== 'button' && !o.build) k.obj.rotation.x = st.on ? -.5 : .5; for (const l of o.lights || []) l.set(st.on); if (o.circuit) G.lights.circuit(o.circuit, st.on); o.onChange?.(st.on, first); };
    st.set = (on, quiet) => { st.on = on; G.state.obj(o.id, on); if (!quiet) G.audio?.sfx?.(o.style === 'breaker' ? 'breaker' : 'switch', { at: pos(n) }); apply(false); };
    st.node = n; st.knob = k; apply(true);
    G.interact.add({ id: o.id, node: n, pad: .05, label: o.label || '電燈開關', verb: o.verb || (() => st.on ? '關掉' : '打開'), enabled: o.enabled, range: o.range, use: () => { if (o.style === 'button') { let q = 0; G.interact.animate({ tick(dt) { q += dt * 7; k.obj.position.z = .014 - Math.sin(Math.min(q, Math.PI)) * .008; return q < Math.PI; } }); } st.set(!st.on); }, tools: o.tools, inside: o.inside });
    return st;
  },

  /** 可拿起檢視的物品。
   *  {id, name, at, rot, build(B), take:true|false, evidence, item, desc, inspect:{parts,doc,scale,onOpen}, inside, parent, enabled, onTake, onLook, label, verb}
   *  take:true 收下後從場景消失；false 看完放回。evidence 收下（或看過）即登錄證物。build 以物品中心為原點。 */
  item(o) {
    const key = o.id, taken = saved(key, 0) === 1; if (o.evidence) G.world.models[o.evidence] ??= o; if (o.item) G.world.models[o.item] ??= o;
    const n = this.node(o.at, o.rot || 0, { parent: o.parent, body: 'none' }); o.build(n); n.done(); n.impact = o.impact;
    const t = G.interact.add({ id: key, node: n, zone: this.id, label: o.label || o.name, verb: o.verb || (o.take === false ? '查看' : '拿起'), inside: o.inside, range: o.range || 2, pad: o.pad ?? .025, box: o.box, enabled: () => saved(key, 0) !== 1 && (!o.enabled || o.enabled()), tools: o.tools, item: o, use: () => look(), inspect: () => look() });
    const hide = () => { n.obj.visible = false; }; if (taken) hide();
    const accept = () => { if (o.take !== false) { G.state.obj(key, 1); hide(); } if (o.evidence) G.story.addEvidence(o.evidence, { where: o.where || this.name, how: o.how }); if (o.item) G.story.giveItem(o.item); if (o.star) G.story.addStar(o.star); o.onTake?.(o); G.bus.emit('take', { id: key, def: o }); };
    const look = () => { o.onLook?.(o); G.audio?.sfx?.(o.sound || 'pickup', { at: pos(n), vol: .7 }); if (o.quick) { accept(); return; } n.obj.visible = false; G.inspect.show({ title: o.name, desc: o.desc, build: o.build, evidence: o.evidence, take: o.take !== false, ...o.inspect, onAccept: accept, onClose: took => { if (!took) { n.obj.visible = saved(key, 0) !== 1; if (o.take === false) accept(); } } }); };
    t.look = look; t.reset = () => { G.state.obj(key, 0); n.obj.visible = true; };
    return { node: n, target: t };
  },

  /** 受物理影響、可搬可丟的雜物。build 以重心為原點並用 solid 給碰撞盒 */
  physical(o) {
    const n = this.node(o.at, o.rot || 0, { body: 'dynamic', density: o.density || 250, friction: o.friction, ccd: o.ccd, shape: o.shape }); o.build(n); n.done(); n.impact = o.impact || 'wood';
    const rec = n.body.userData; rec.home = n.obj.getWorldPosition(new THREE.Vector3()); rec.id = o.id; const s = saved(o.id);
    if (Array.isArray(s)) { n.body.setTranslation({ x: s[0], y: s[1], z: s[2] }, true); n.body.setRotation({ x: s[3], y: s[4], z: s[5], w: s[6] }, true); rec.moving = true; } else if (!o.awake) n.body.sleep();
    G.interact.add({ id: o.id, node: n, box: false, label: o.label || '雜物', verb: '搬起', range: 2.1, use: t => { if (o.onUse?.(t) === false) return; G.interact.carry(n, t); }, onDrop: o.onDrop, inspect: o.desc ? () => G.ui.caption(o.desc) : null, tools: o.tools, enabled: o.enabled });
    return n;
  },

  /** 可閱讀的文件、書、告示。{id, at, rot, build|size, title, pages:[html], evidence, note, onRead, label, inside, parent, style:'paper|book|news|card|slip'} */
  reading(o) {
    const open = () => { G.audio?.sfx?.('paper', { at: center() }); G.ui.document({ title: o.title, pages: typeof o.pages === 'function' ? o.pages() : o.pages, style: o.style, onClose: () => { G.state.obj(o.id, 1); if (o.evidence) G.story.addEvidence(o.evidence, { where: this.name }); if (o.note) G.story.note(o.note, { src: o.title, id: o.id }); o.onRead?.(); G.bus.emit('read', { id: o.id }); } }); };
    let n; const def = { id: o.id, zone: this.id, label: o.label || o.title, verb: o.verb || '閱讀', inside: o.inside, range: o.range, enabled: o.enabled, tools: o.tools, use: open, inspect: open };
    if (o.evidence) G.world.models[o.evidence] ??= { build: o.build, name: o.title, doc: o };
    if (o.build) { n = this.node(o.at, o.rot || 0, { parent: o.parent, body: 'none' }); o.build(n); n.done(); G.interact.add({ ...def, node: n, pad: .02 }); } else G.interact.add({ ...def, at: this.world(o.at).toArray(), size: o.size, rot: o.rot });
    const center = () => n ? pos(n) : this.world(o.at); return { node: n, open };
  },

  /** 一般互動點。{id, at, rot, size|build, label, verb, use(t), enabled, range, desc, tools, parent, inside, solid} */
  use(o) {
    if (o.build) { const n = this.node(o.at, o.rot || 0, { parent: o.parent, body: o.body || 'kinematic' }); o.build(n); n.done(); const t = G.interact.add({ assist: true, ...o, at: undefined, zone: this.id, node: n, box: o.box ?? (n.colliders.length ? false : undefined) }); t.node = n; return t; }
    return G.interact.add({ assist: false, ...o, at: this.world(o.at).toArray(), zone: this.id });
  },
  /** 觀察點：看到時顯示一行獨白。text 字串或陣列（輪流） */
  look(o) { let i = 0; return this.use({ verb: '查看', ...o, use: t => { const a = typeof o.text === 'function' ? [o.text()] : [].concat(o.text); G.ui.caption(a[i++ % a.length]); if (o.note) G.story.note(o.note, { src: o.label, id: o.id }); o.onLook?.(t); } }); },

  /** 梯子：at 底端中心，rot 使局部 +z 朝攀爬者；h 高度；exit 頂端落腳點（局部）；使用後自動攀爬。inside：活板門 id，關著時不能從上方使用；lock()：回傳 true 表示不能爬 */
  ladder({ id, at, rot = 0, h, w = .46, mat: m = 'metal', exit = [0, 0, -.75], label = '梯子', lock, inside, enabled }) {
    const B = this.at(at, rot); for (const s of [-1, 1]) B.cyl({ at: [s * w / 2, 0, 0], r: .02, h: h + .9, seg: 8, mat: m }); for (let y = .28; y < h; y += .28) B.cyl({ c: [0, y, 0], r: .014, h: w, axis: 'x', seg: 8, mat: m }); B.solid({ c: [0, h / 2, 0], size: [w, h, .06], surface: 'metal' });
    const lo = B.world([0, 0, .5]), hi = B.world([0, h + .03, .32]), top = B.world([exit[0], h + (exit[1] || 0) + .03, exit[2]]);
    const climb = up => { if (lock?.()) return; const P = G.player; if (P.crouching) P.setCrouch(false); P.moveAlong(up ? [lo.clone(), hi, top] : [hi, lo.clone().setY(lo.y + .03)], .6 + h * .32); let k = 0; const iv = setInterval(() => { G.audio?.sfx?.('ladder', { vol: .5 }); if (++k > h * 1.4 || !P.tween) clearInterval(iv); }, 330); };
    this.use({ id, at: this === B ? at : B.world([0, Math.min(1.2, h / 2), .05]).toArray(), size: [w + .1, 1.6, .2], rot, label, verb: '往上爬', range: 2, enabled, use: () => climb(true) });
    this.use({ id: id + '~top', at: B.world([0, h + .5, 0]).toArray(), size: [w + .2, 1, .5], rot, label, verb: '往下爬', range: 2, inside, enabled: () => G.player.pos.y > lo.y + h - .6 && (!enabled || enabled()), use: () => climb(false) });
    return this;
  },

  /** 鑑識痕跡：只有對的工具才看得見。
   *  {id, kind:'uv'|'print'|'blood', at, rot, size:[w,h], draw(ctx,w,h), color, evidence, label, parent, normal, onReveal, desc} 平面朝局部 +z；at 微離表面 */
  trace(o) { return G.tools.addTrace(this, o); },
});

/* 剛體位置寫入存檔 */
export function persistPhysicals(S) { for (const r of G.physics.dynamics) { if (!r.id) continue; const p = r.body.translation(), q = r.body.rotation(), h = r.home; if (Math.hypot(p.x - h.x, p.y - h.y, p.z - h.z) > .06) S.obj[r.id] = [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map(v => +v.toFixed(3)); } }
