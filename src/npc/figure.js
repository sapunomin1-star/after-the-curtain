// 程序生成的人物：頭、髮、身體、衣著共用一副骨架；姿勢混合、步態、視線、表情與說話都在這裡。
import * as THREE from 'three';
import { G, clamp, lerp, hash, rng } from '../core/g.js';
import { offload } from '../engine/offload.js';
import { shape, unpack } from './figure-kit.js';
import { paintHead, skinMaterial, canvasTex, eyeTexture, normalCanvas, vnoise, fnoise, sstep, MORPHS } from './figure-head.js';
import { hairMaterial } from './figure-hair.js';
import { metrics } from './figure-body.js';
import { CAST } from './figure-cast.js';
import { heldProp, tickProps } from './figure-props.js';
import { POSES, CH, N, holdVec } from './figure-pose.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UP = V(0, 1, 0), PI = Math.PI;
/* ───────── 布料與共用材質 ───────── */
const shared = {};
function clothTex(kind) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), H = new Float32Array(n * n), T = PI * 2 / n;
  for (let y = 0, i = 0; y < n; y++) for (let q = 0; q < n; q++, i++) { const u = q / n, v = y / n, nn = vnoise((q * 1.0) % 256, y % 256) - .5, big = fnoise(Math.cos(u * PI * 2) * 2 + 20, Math.sin(v * PI * 2) * 2 + 20) - .5; let k = 1, h = 0; if (kind === 'pin') { const s = Math.abs(((u * 16) % 1) - .5) * 2, line = sstep(.88, .97, s); h = Math.sin((q + y) * T * 96) * .22 + nn * .5; k = .92 + nn * .12 + big * .08 + line * (.55 + .5 * vnoise(q * .3, y * .5)); } else if (kind === 'twill') { h = Math.sin((q + y) * T * 96) * .25 + nn * .5; k = .93 + h * .05 + big * .10 + nn * .08; } else if (kind === 'silk') { h = nn * .10; k = .97 + big * .06 + nn * .025; } else { h = (Math.sin(q * T * 85) * Math.sin(y * T * 85)) * .55 + nn * .45; k = .95 + h * .06 + big * .06; } H[i] = h; const o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = clamp(k * 205, 0, 255); im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const map = canvasTex(c, true), normal = canvasTex(normalCanvas(H, n, n, kind === 'silk' ? .4 : .7, true)); for (const t of [map, normal]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, normal };
}
const cloth = kind => shared['c.' + kind] ||= clothTex(kind);
const SURF = {
  cloth: C => { const t = cloth(C.weave || 'twill'); return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, vertexColors: true, roughness: C.clothRough ?? .88, side: THREE.DoubleSide, envMapIntensity: .6 }); },
  cotton: () => { const t = cloth('plain'); return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, vertexColors: true, roughness: .84, side: THREE.DoubleSide, envMapIntensity: .7 }); },
  silk: C => { const t = cloth('silk'); return new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, vertexColors: true, roughness: C.silkRough ?? .42, side: THREE.DoubleSide, envMapIntensity: 1 }); },
  skin: () => skinMaterial({ vertexColors: true, roughness: .62 }), hard: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 }), metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .30, metalness: .88, envMapIntensity: 1.3 }),
  glass: () => new THREE.MeshStandardMaterial({ color: '#dfe9e6', roughness: .06, metalness: 0, transparent: true, opacity: .13, envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide }),
};
const surf = (k, C, id) => shared[`${k}.${k === 'cloth' || k === 'silk' ? id : ''}`] ||= Object.assign(SURF[k](C), { name: 'npc.' + k });

/* ───────── 每位人物的幾何與貼圖（全體實例共用） ───────── */
const kits = new Map(), made = new Map(), headSize = () => ({ low: .5, medium: .75, high: 1 })[G.render?.level] ?? .75;
/** 先把某人的幾何與頭部貼圖交給背景執行緒；prepareFigure 之前等它完成即可省下主執行緒的時間 */
export function kitAhead(id, coat = false) {
  const key = id + (coat ? '+coat' : ''); if (kits.has(key) || made.has(key)) return made.get(key)?.wait;
  const rec = { wait: offload('kit', { id, coat, size: headSize() }).then(r => { if (!r) { made.delete(key); return; } const s = unpack(r); if (r.tex) for (const k in r.tex) { const b = r.tex[k], c = s.tex[k] = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); } made.set(key, s); }) }; made.set(key, rec); return rec.wait;
}
function kit(id, { coat = false } = {}) {
  const key = id + (coat ? '+coat' : ''); if (kits.has(key)) return kits.get(key); const C = CAST[id] || CAST.lu, base = coat ? kit(id) : null, M = metrics(C), W = made.get(key)?.parts ? made.get(key) : shape(id, coat, base?.H); made.delete(key); let head, hair, eyes, mats;
  if (base) ({ head, hair, eyes, mats } = base); else {
    const T = W.tex || paintHead(W.H, C.S, headSize()); head = { geo: W.head, far: farOf(W.head, W.headFar) }; ({ hair, eyes } = W); hair.userData.far = farOf(hair, W.hairFar);
    mats = { head: skinMaterial({ map: canvasTex(T.map, true), normalMap: canvasTex(T.normal), roughnessMap: canvasTex(T.rough), roughness: 1, alphaTest: .5 }), hair: hairMaterial(C.S.hairR), eyes: new THREE.MeshStandardMaterial({ map: eyeTexture(C.S.iris), roughness: .12, envMapIntensity: 1.15, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 }) }; }
  const list = []; for (const [k, g] of W.parts) list.push({ k, g, m: surf(k, C, id), far: lodOf(g, g.userData.lod) });
  for (const g of [head.geo, hair, eyes, ...W.parts.map(p => p[1])]) { g.userData.shared = true; g.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.35); }
  const K = { id, C, M, H: W.H, head, hair, eyes, mats, list }; kits.set(key, K); return K;
}
/* 遠景共用同一份頂點，只換索引範圍 */
function lodOf(g, [a, b]) { const f = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) f.setAttribute(k, v); f.setIndex(g.index); f.setDrawRange(a, b); f.userData.shared = true; f.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.35); return f; }
/* 頭與髮的遠景版：同一份頂點，換上併過點的索引（表情仍可用） */
function farOf(g, index) { const f = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) f.setAttribute(k, v); f.morphAttributes = g.morphAttributes; f.morphTargetsRelative = g.morphTargetsRelative; f.setIndex(new THREE.BufferAttribute(index, 1)); f.userData.shared = true; f.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.35); return f; }

/* ───────── 表情 ───────── */
const MOOD = { calm: {}, neutral: {}, warm: { smile: .34, squint: .16, browUp: .06 }, smile: { smile: .72, squint: .34, browUp: .06 }, smug: { smile: .30, squint: .30, browIn: .12, press: .18 }, tense: { browIn: .42, press: .45, squint: .22 }, angry: { browIn: .95, press: .40, squint: .42, frown: .30 }, sad: { browSad: .80, frown: .42, squint: .16 }, afraid: { browSad: .72, browUp: .50, jaw: .10, frown: .18, wide: .55 }, surprised: { browUp: .95, jaw: .24, wide: .75 }, tired: { browSad: .22, frown: .14, lids: .30 }, away: { browIn: .10, frown: .16, press: .16 } };
const MI = Object.fromEntries(MORPHS.map((m, i) => [m, i])), look0 = V(), q0 = Q(), q1 = Q(), q2 = Q(), m0 = new THREE.Matrix4(), e0 = new THREE.Euler(), X1 = V(), Y1 = V(), Z1 = V(), t0 = V(), t1 = V(), t2 = V(), t3 = V(), t4 = V(), t5 = V(), hint = V();
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), frac = x => x - Math.floor(x), ease = t => t * t * (3 - 2 * t), eul = (q, x, y, z) => q.setFromEuler(e0.set(x, y, z, 'YXZ')), wrapA = a => { a = (a + PI) % (PI * 2); if (a < 0) a += PI * 2; return a - PI; };
/* 由兩組正交基底求旋轉：a、b 為原方向，A、B 為目標方向（b 會正交化） */
const basis = (m, y, z) => { Y1.copy(y).normalize(); Z1.copy(z).addScaledVector(Y1, -z.dot(Y1)); if (Z1.lengthSq() < 1e-8) Z1.set(Math.abs(Y1.x) < .9 ? 1 : 0, 0, Math.abs(Y1.x) < .9 ? 0 : 1).addScaledVector(Y1, -(Math.abs(Y1.x) < .9 ? Y1.x : Y1.z)); Z1.normalize(); X1.crossVectors(Y1, Z1); return m.makeBasis(X1, Y1, Z1); };

/** 一具可動的人物。group 局部 +z 為正面、原點在腳底 */
export class Figure {
  constructor(id, { coat = false, pose = 'stand', hold = null, seat = .45 } = {}) {
    const K = this.kit = kit(id, { coat }), M = this.M = K.M; this.id = id; this.group = new THREE.Group(); this.group.name = 'figure.' + id; this.group.userData.figure = this; this.seat = seat; const r = this.rand = rng(hash(id) + 11);
    const B = this.bones = {}, list = M.names.map(n => { const b = B[n] = new THREE.Bone(); b.name = n; return b; }); for (const n of M.names) { const p = M.P[n], J = M.J[n], O = p ? M.J[p] : [0, 0, 0]; B[n].position.set(J[0] - O[0], J[1] - O[1], J[2] - O[2]); if (p) B[p].add(B[n]); } this.group.add(B.hips); this.rest = Object.fromEntries(M.names.map(n => [n, B[n].position.clone()]));
    B.hips.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(list); this.meshes = []; const add = (g, m, far, shadow = true) => { const s = new THREE.SkinnedMesh(g, m); s.bind(this.skeleton, new THREE.Matrix4()); s.castShadow = shadow; s.receiveShadow = true; s.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.35); s.userData.near = g; s.userData.far = far || g; this.group.add(s); this.meshes.push(s); return s; };
    this.head = add(K.head.geo, K.mats.head, K.head.far); this.head.morphTargetInfluences = MORPHS.map(() => 0); this.eyes = add(K.eyes, K.mats.eyes, null, false); this.hair = add(K.hair, K.mats.hair, K.hair.userData.far); for (const p of K.list) add(p.g, p.m, p.far, p.k !== 'glass').renderOrder = p.k === 'glass' ? 2 : 0;
    // 手中物的插槽
    for (const n of ['L', 'R']) { const s = this['socket' + n] = new THREE.Group(); basis(m0, t0.set(...M.hand(n, [0, 1, 0], true)), t1.set(...M.hand(n, [0, 0, 1], true))); s.quaternion.setFromRotationMatrix(m0); s.scale.setScalar(M.handS); B['hand' + n].add(s); }
    this.v = Float32Array.from(POSES.stand.v); this.tv = new Float32Array(N); this.from = Float32Array.from(this.v); this.blend = 1; this.pose = 'stand'; this.t = r() * 20; this.off = r() * 40; this.mood = 'calm'; this.talk = 0; this.talking = false; this.look = null; this.morph = new Float32Array(MORPHS.length + 2); this.gz = { cy: 0, cp: 0, ny: 0, np: 0, ey: 0, ep: 0, w: 0 }; this.blinkT = 1 + r() * 3; this.blinkP = 1; this.sac = [0, 0, 0]; this.speed = 0; this.gw = 0; this.phase = r(); this.feet = [0, 1].map(() => ({ x: 0, y: 0, z: 0, yaw: 0, x0: 0, y0: 0, z0: 0, yaw0: 0, sw: false, set: false, ny: null })); this.hipDrop = 0; this.far = false; this.acc = 0; this.held = null; this.holdW = { L: 0, R: 0 }; this.ground = null; this.shake = 0; this.lastYaw = null; this.seatY = 0;
    if (hold) this.hold(hold); this.set(pose, true); this.update(0, { snap: true });
  }
  /** 換姿勢；snap 立即到位 */
  set(p, snap) { if (!POSES[p]) p = 'stand'; if (p === this.pose && !snap) return; this.from.set(this.v); this.pose = p; this.blend = snap ? 1 : 0; const it = POSES[p].item; if (it && !this.wanted) this._hold(it); else if (!this.wanted) this._hold(null); if (snap) this.v.set(POSES[p].v); }
  /** 手裡拿的東西；null 放下 */
  hold(name) { this.wanted = name || null; this._hold(name || POSES[this.pose]?.item || null); }
  _hold(name) { if ((this.held?.name || null) === (name || null)) return; if (this.held) { this.held.obj.removeFromParent(); this.held = null; this.bones.cam.scale.setScalar(1); } if (!name) return; const h = heldProp(name); if (!h) return; this.held = h; this['socket' + h.hand].add(h.obj); this.bones.cam.scale.setScalar(h.name === 'camera' ? .001 : 1); }
  /** 頭部（兩眼之間）的世界座標 */
  headPos(o = V()) { this.bones.head.updateWorldMatrix(true, false); return o.set(0, .050, .085).applyMatrix4(this.bones.head.matrixWorld); }
  mouthPos(o = V()) { this.bones.head.updateWorldMatrix(true, false); return o.set(0, -.022, .100).applyMatrix4(this.bones.head.matrixWorld); }
  /** 遠近切換：遠處用簡化索引並降低更新頻率 */
  lod(far) { if (this.far === far) return; this.far = far; for (const m of this.meshes) m.geometry = far ? m.userData.far : m.userData.near; }
  /** 每幀更新。o：{ speed 移動速率, yawRate, run, ground(x,z,y)→地面高度, snap, every 省略間隔 } */
  update(dt, o = {}) {
    if (o.every && !o.snap) { this.acc += dt; if (this.acc < o.every) return; dt = this.acc; this.acc = 0; } const P = POSES[this.pose], v = this.v, tv = this.tv, M = this.M, s = M.s; this.t += dt; const t = this.t + this.off, sp = this.speed = o.snap ? o.speed || 0 : damp(this.speed, o.speed || 0, 9, dt);
    // 目標姿勢＝主姿勢與週期姿勢的混合，再交給手持物接管手臂
    const b = P.b ? P.beat(t) : 0; if (b > 0) for (let i = 0; i < N; i++) tv[i] = P.v[i] + (P.b[i] - P.v[i]) * b; else tv.set(P.v); this.beat = b;
    const hv = this.held && (P.free || !P.item && !P.low && this.wanted) ? holdVec[this.held.name] : null; for (const [n, off, lk] of [['L', CH.aL, CH.lockL], ['R', CH.aR, CH.lockR]]) { const w = this.holdW[n] = o.snap ? +!!hv?.[n] : damp(this.holdW[n], hv?.[n] ? 1 : 0, 8, dt); if (hv?.[n]) this['hv' + n] = hv[n]; if (w > .002 && this['hv' + n]) { const a = this['hv' + n]; for (let i = 0; i < 18; i++) tv[off + i] += (a[i] - tv[off + i]) * w; tv[lk] = Math.max(tv[lk], w); } }
    if (P.seat) tv[CH.hy] = (this.seat + .098 * s) / s - .925; if (this.blend < 1) { this.blend = Math.min(1, this.blend + dt / (P.seat || POSES[this.prev]?.seat ? .9 : .55)); const k = ease(this.blend); for (let i = 0; i < N; i++) v[i] = this.from[i] + (tv[i] - this.from[i]) * k; } else v.set(tv); this.prev = this.pose;
    if (P.jot) { v[CH.aR] += Math.sin(t * 5.1) * .010 * (.6 + .4 * Math.sin(t * .7)); v[CH.aR + 1] += Math.sin(t * 11) * .0025; v[CH.aR + 2] += Math.sin(t * 7.3) * .006; }
    this._body(dt, t, sp, o); this._look(dt, t, o); this._face(dt, t, o); if (this.held) this._item();
  }
  _body(dt, t, sp, o) {
    const v = this.v, M = this.M, B = this.bones, R = this.rest, s = M.s, g = this.group, P = POSES[this.pose], q = this.q ||= Object.fromEntries(['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'clavR'].map(n => [n, Q()])), pos = this.p ||= { chest: V(), hips: V(), spine: V() };
    const yaw = g.rotation.y, dy = this.lastYaw === null ? 0 : wrapA(yaw - this.lastYaw); this.lastYaw = yaw; const turn = dt > 0 ? Math.min(1.1, Math.abs(dy) / dt * .22) : 0, ve = Math.max(sp, turn > .12 && !P.seat ? turn : 0), run = sstep(1.95, 2.7, sp); const gw = this.gw = o.snap ? +(sp > .05) : damp(this.gw, ve > .06 && !P.seat && !P.low ? 1 : 0, ve > .06 ? 10 : 6, dt);
    const L = .52 + .48 * ve, sf = lerp(.60, .36, run); if (gw > .01) this.phase = frac(this.phase + ve * dt / L); const ph = this.phase, c1 = Math.cos(ph * PI * 2), s1 = Math.sin(ph * PI * 2), am = clamp(ve / 1.3, 0, 1.4) * gw;
    // 呼吸與重心
    const br = Math.sin(t * (1.35 + run * 2 + this.shake)), sw = P.sway || 1, idle = 1 - gw, wx = (Math.sin(t * .43) * .006 + Math.sin(t * .29 + 1) * .005) * idle * sw, tr = this.shakeAmt = P.shake ? Math.sin(t * 31) * .004 : this.mood === 'afraid' ? Math.sin(t * 27) * .0012 : 0;
    const hr = v[CH.hr] + s1 * .035 * am, hw = v[CH.hw] + c1 * .085 * am; let hy = v[CH.hy] * s; const hx = v[CH.hx] * s * idle + wx + s1 * -.014 * am, hz = v[CH.hz] * s;
    eul(q.hips, v[CH.hp] + (.03 + run * .12) * gw, hw, hr); eul(q0, v[CH.sp] + br * .0045, v[CH.sw] - hw * .6, v[CH.sr] - hr * .8 + tr); q.spine.copy(q.hips).multiply(q0); eul(q1, v[CH.cp] + br * .010, v[CH.cw] - hw * 1.05 + this.gz.cy, wx * -1.2); q.chest.copy(q.spine).multiply(q1);
    // 腳
    const F = this._feet(ph, sf, L, ve, run, gw, sp, dt, o, P), leg = (M.thigh + M.shin) * .998; let need = 9; for (let i = 0; i < 2; i++) { const k = i ? -1 : 1, f = F[i]; t0.copy(R['thigh' + (i ? 'R' : 'L')]).applyQuaternion(q.hips); const ax = f.ax - hx - t0.x, az = f.az - hz - t0.z, r2 = leg * leg - ax * ax - az * az; const top = f.ay + Math.sqrt(Math.max(.02, r2)) - t0.y; const wt = f.air; need = Math.min(need, top + wt * .10); }
    const want = M.J.hips[1] + hy + s1 * 0 + (run * -.045 + Math.abs(Math.sin(ph * PI * 2 + (run > .5 ? 1 : 0))) * .022 * run) * gw; let H = Math.min(want, need - .002); H = Math.max(H, want - .30); if (o.snap || !this.hipSet) { this.hipH = H; this.hipSet = true; } else this.hipH = damp(this.hipH, H, H < this.hipH ? 26 : 13, dt); pos.hips.set(hx, Math.min(this.hipH, need), hz);
    B.hips.position.copy(pos.hips); B.hips.quaternion.copy(q.hips); B.spine.quaternion.copy(q0); B.chest.quaternion.copy(q1); pos.spine.copy(R.spine).applyQuaternion(q.hips).add(pos.hips); pos.chest.copy(R.chest).applyQuaternion(q.spine).add(pos.spine);
    for (let i = 0; i < 2; i++) this._leg(i, F[i], q.hips, pos.hips); for (let i = 0; i < 2; i++) this._arm(i, q.chest, pos.chest, ph, am, run, gw, br, t);
  }
  /* 腳掌：站立時照姿勢；行走時踩在世界座標上，擺盪期間才移動，因此不會滑步 */
  _feet(ph, sf, L, ve, run, gw, sp, dt, o, P) {
    const v = this.v, M = this.M, s = M.s, g = this.group, yaw = g.rotation.y, cy = Math.cos(yaw), sy = Math.sin(yaw), px = g.position.x, pz = g.position.z, py = g.position.y, out = this.fo ||= [{}, {}], gs = g.scale.x || 1;
    // 只播動作、沒有真的往前移（過場鏡頭跟拍）時，讓踩點往後退，步伐一樣成立
    if (this.lpx !== undefined && gw > .01 && sp > .05 && dt > 0 && !o.snap) { const mv = (px - this.lpx) * sy + (pz - this.lpz) * cy, ex = sp * dt; if (mv < ex * .3 && mv > -ex) for (const f of this.feet) { f.x -= sy * (ex - mv); f.z -= cy * (ex - mv); f.x0 -= sy * (ex - mv); f.z0 -= cy * (ex - mv); } } this.lpx = px; this.lpz = pz;
    for (let i = 0; i < 2; i++) {
      const k = i ? -1 : 1, c = i ? CH.fR : CH.fL, J = M.J[i ? 'footR' : 'footL'], f = this.feet[i], F = out[i], p = frac(ph + (i ? .5 : 0)), ix = J[0] + v[c] * s * k, iz = J[2] + v[c + 2] * s; let x = ix, z = iz, y = v[c + 1], pitch = v[c + 3], fy = v[c + 4] * k, air = 0;
      if (gw > .004) {
        const bx = (J[0] * (.62 - run * .25)), a = L * sf * .5, bias = J[2] - .008 - run * .05; let wx, wz; const w = (lx, lz) => { wx = px + (lx * cy + lz * sy) * gs; wz = pz + (-lx * sy + lz * cy) * gs; }; const stance = p < sf; let q;
        const gy = (X, Z) => { const h = this.ground?.(X, Z, py); return h === undefined || h === null || Math.abs(h - py) > .5 ? py : h; };
        if (stance) { if (!f.set || f.sw || o.snap) { w(bx, bias + a - p * L); f.x = wx; f.z = wz; f.y = this.far ? py : gy(wx, wz); f.yaw = yaw; f.set = true; f.sw = false; } q = p / sf; pitch = q < .16 ? -lerp(.34, 0, q / .16) * (1 - run) : q > .58 ? lerp(0, run > .5 ? .85 : .62, ((q - .58) / .42) ** 1.6) : 0; }
        else { if (!f.sw || !f.set) { f.sw = true; f.x0 = f.set ? f.x : (w(bx, bias - a), wx); f.z0 = f.set ? f.z : wz; f.y0 = f.set ? f.y : py; f.yaw0 = f.set ? f.yaw : yaw; f.set = true; f.ny = null; } q = (p - sf) / (1 - sf); const rem = (1 - q) * (1 - sf) * L; w(bx, bias + a + rem); if (f.ny === null || (q > .6 && !f.chk)) { f.ny = this.far ? py : gy(wx, wz); f.chk = q > .6; } if (q < .5) f.chk = false; const e = q - Math.sin(q * PI * 2) / (PI * 2) * .55; f.x = lerp(f.x0, wx, e); f.z = lerp(f.z0, wz, e); const up = Math.max(0, f.ny - f.y0), lift = (.030 + .045 * Math.min(1, ve / 1.3) + run * .10) * Math.sin(PI * q) ** .85 + up * .35 * Math.sin(PI * q); f.y = lerp(f.y0, f.ny, ease(clamp(q * 1.35, 0, 1))) + lift; f.yaw = yaw; pitch = q < .45 ? lerp(run > .5 ? .95 : .62, .10, q / .45) : lerp(.10, -.34 * (1 - run), (q - .45) / .55); air = Math.sin(PI * q); }
        const dx = (f.x - px) / gs, dz = (f.z - pz) / gs, lx = dx * cy - dz * sy, lz = dx * sy + dz * cy; x = lerp(ix, lx, gw); z = lerp(iz, lz, gw); y = lerp(y, (f.y - py) / gs, gw); pitch = lerp(v[c + 3], pitch * Math.min(1, ve / .8), gw); fy = lerp(fy, wrapA(f.yaw - yaw) + k * .07, gw); air *= gw;
      } else { f.set = false; f.sw = false; if (this.ground && !P.seat && !this.far) { const X = px + (ix * cy + iz * sy) * gs, Z = pz + (-ix * sy + iz * cy) * gs; if (o.snap || f.iy === undefined || (f.gx - X) ** 2 + (f.gz - Z) ** 2 > .0006 || Math.abs(f.gyr - py) > .01) { const h = this.ground(X, Z, py); f.iy = h === undefined || h === null || Math.abs(h - py) > .32 ? 0 : (h - py) / gs; f.gx = X; f.gz = Z; f.gyr = py; } y += f.iy; } }
      // 腳跟離地時以腳掌前緣為支點，腳尖離地時以腳跟為支點
      const pv = pitch > 0 ? .150 * s : -.052 * s, h = J[1], cp = Math.cos(pitch), sp1 = Math.sin(pitch), az = pv - pv * cp + h * sp1, ay = h * cp + pv * sp1; F.ax = x + Math.sin(fy) * az; F.az = z + Math.cos(fy) * az; F.ay = y + ay; F.pitch = pitch; F.yaw = fy; F.air = air; F.ko = v[i ? CH.koR : CH.koL] * (1 - gw);
    } return out;
  }
  _leg(i, f, qh, ph) {
    const n = i ? 'R' : 'L', k = i ? -1 : 1, B = this.bones, R = this.rest, M = this.M, a = t0.copy(R['thigh' + n]).applyQuaternion(qh).add(ph), b = t1.set(f.ax, f.ay, f.az), d = t2.subVectors(b, a); let L = d.length(); const l1 = M.thigh, l2 = M.shin, mx = (l1 + l2) * .9995; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } L = Math.max(L, Math.abs(l1 - l2) + .02); d.normalize();
    hint.set(Math.sin(f.yaw) + k * (f.ko + .03), 0, Math.cos(f.yaw)).addScaledVector(d, -hint.dot(d)); if (hint.lengthSq() < .01) hint.set(0, 1, 0).addScaledVector(d, -d.y); hint.normalize(); const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca), kn = t3.copy(a).addScaledVector(d, l1 * ca).addScaledVector(hint, l1 * sa), end = t4.copy(a).addScaledVector(d, L);
    // 大腿、小腿休息方向為 −y、膝蓋朝 +z
    t5.subVectors(a, kn); basis(m0, t5, hint); q1.setFromRotationMatrix(m0); B['thigh' + n].quaternion.copy(q2.copy(qh).invert()).multiply(q1); t5.subVectors(kn, end); basis(m0, t5, hint); q2.setFromRotationMatrix(m0); B['shin' + n].quaternion.copy(q0.copy(q1).invert()).multiply(q2); eul(q1, f.pitch, f.yaw, 0); B['foot' + n].quaternion.copy(q0.copy(q2).invert()).multiply(q1); B['toe' + n].quaternion.setFromAxisAngle(X1.set(1, 0, 0), -Math.max(0, f.pitch) * .85);
  }
  _arm(i, qc, pc, ph, am, run, gw, br, t) {
    const n = i ? 'R' : 'L', k = i ? -1 : 1, v = this.v, o = i ? CH.aR : CH.aL, B = this.bones, R = this.rest, M = this.M, s = M.s, lock = v[i ? CH.lockR : CH.lockL], w = gw * (1 - lock * .92), T = t0.set(v[o], v[o + 1], v[o + 2]), H = t1.set(v[o + 3], v[o + 4], v[o + 5]), F = t2.set(v[o + 6], v[o + 7], v[o + 8]), P = t3.set(v[o + 9], v[o + 10], v[o + 11]); let curl = 1;
    if (w > .01) { const a = Math.sin((ph + (i ? 0 : .5)) * PI * 2 + .35) * (.30 + .10 * run) * Math.min(1.25, am) - .04 + run * .02, bend = lerp(.20 + .22 * Math.max(0, a), 1.45 + .2 * a, run), l1 = .276, l2 = .246, x = .052 + .02 * run, yy = -(l1 * Math.cos(a) + l2 * Math.cos(a + bend)), zz = l1 * Math.sin(a) + l2 * Math.sin(a + bend); T.x = lerp(T.x, x - run * .05, w); T.y = lerp(T.y, yy, w); T.z = lerp(T.z, zz, w); H.x = lerp(H.x, .18, w); H.y = lerp(H.y, 0, w); H.z = lerp(H.z, -1, w); F.x = lerp(F.x, -.06, w); F.y = lerp(F.y, -Math.cos(a + bend + .12), w); F.z = lerp(F.z, Math.sin(a + bend + .12), w); P.x = lerp(P.x, -1, w); P.y = lerp(P.y, .02, w); P.z = lerp(P.z, -.10, w); curl = 1 + run * w * 1.4; }
    if (this.talking && !lock && gw < .3) { const g = this.gest; if (g && g.i === i && g.w > 0) { const e = ease(clamp(Math.min(g.w, g.d - g.w) * 2.2, 0, 1)); T.x = lerp(T.x, -.02 + g.x, e * g.k); T.y = lerp(T.y, -.235 + g.y + Math.sin(t * 6) * .006, e * g.k); T.z = lerp(T.z, .30 + Math.sin(t * 5.2) * .012, e * g.k); F.lerp(t5.set(-.25, .20, .95), e * g.k); P.lerp(t5.set(-.62, .70, .0), e * g.k); H.lerp(t5.set(.5, -.8, -.4), e * g.k); } }
    T.x += (this.kit.C.B?.spread || 0) * sstep(-.36, -.46, T.y); T.y += br * .0022; T.multiplyScalar(s); for (const a of [T, H, F, P]) a.x *= k;
    // 聳肩、鎖骨
    const sh = v[i ? CH.shR : CH.shL] + br * .010 + Math.max(0, T.y / s + .05) * .55 - .12; eul(q0, 0, 0, k * sh); B['clav' + n].quaternion.copy(q0); const qk = q1.copy(qc).multiply(q0); const S = t4.copy(R['arm' + n]).applyQuaternion(qk).add(t5.copy(R['clav' + n]).applyQuaternion(qc)).add(pc); for (const a of [T, H, F, P]) a.applyQuaternion(qc);
    const l1 = M.L1, l2 = M.L2; let L = T.length(); const mx = (l1 + l2) * .9985; if (L > mx) { T.multiplyScalar(mx / L); L = mx; } if (L < .09) { T.multiplyScalar(.09 / Math.max(L, 1e-4)); L = .09; } const d = X1.copy(T).divideScalar(L), dx = d.x, dy = d.y, dz = d.z, hd = H.x * dx + H.y * dy + H.z * dz; H.x -= dx * hd; H.y -= dy * hd; H.z -= dz * hd; H.normalize(); const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca), e = this['el' + n] ||= V(); e.set(dx * l1 * ca + H.x * l1 * sa, dy * l1 * ca + H.y * l1 * sa, dz * l1 * ca + H.z * l1 * sa); const fw = this['fw' + n] ||= V(); fw.subVectors(T, e).normalize(); H.negate();
    const r = this['rb' + n] ||= (() => { const dir = V(...M.hand(n, [0, 1, 0], true)); basis(m0, dir, V(0, 0, 1)); const up = Q().setFromRotationMatrix(m0).invert(); basis(m0, dir, V(...M.hand(n, [0, 0, 1], true))); return { up, hd: Q().setFromRotationMatrix(m0).invert() }; })();
    basis(m0, e, H); const qu = (this['qu' + n] ||= Q()).setFromRotationMatrix(m0).multiply(r.up); B['arm' + n].quaternion.copy(q2.copy(qk).invert()).multiply(qu); basis(m0, fw, H); const qf = q0.setFromRotationMatrix(m0).multiply(r.up);
    // 手腕限制：指尖方向不離前臂太遠
    F.normalize(); const an = F.dot(fw); if (an < .35) F.addScaledVector(fw, .35 - an).normalize(); basis(m0, F, P); const qh = q2.setFromRotationMatrix(m0).multiply(r.hd); // 前臂分擔一半的扭轉
    const rel = this.qr ||= Q(); rel.copy(qf).invert().multiply(qh); const ax = Y1.set(...M.hand(n, [0, 1, 0], true)), tw = 2 * Math.atan2(rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, rel.w); const tq = this.qt ||= Q(); tq.setFromAxisAngle(ax, wrapA(tw) * .55); qf.multiply(tq); const qq = this.qw ||= Q(); B['fore' + n].quaternion.copy(qq.copy(qu).invert()).multiply(qf); B['hand' + n].quaternion.copy(qq.copy(qf).invert()).multiply(qh);
    // 手指
    const tick = Math.sin(t * .9 + i * 2) * .03; for (let f = 0; f < 5; f++) { const c = clamp(v[o + 12 + f] * curl, 0, 1.65), id = ['th', 'ix', 'md', 'rg', 'pk'][f]; if (!f) { const T0 = this['tx' + n] ||= (() => { const a = V(...M.hand(n, [.70, .64, .31], true)).normalize(), b = V(...M.hand(n, [-.35, .45, .85], true)).normalize(); return V().crossVectors(a, b).normalize(); })(); /* 放鬆時拇指收在食指旁；握東西時才轉到掌前 */ const A0 = this['ta' + n] ||= (() => { const a = V(...M.hand(n, [.70, .64, .31], true)).normalize(), b = V(...M.hand(n, [.20, .95, .25], true)).normalize(); return V().crossVectors(a, b).normalize(); })(), ad = sstep(.06, .32, c) * (1 - sstep(.44, .60, c)); B['tha' + n].quaternion.setFromAxisAngle(T0, c * lerp(.72, .30, ad)); if (ad > .001) B['tha' + n].quaternion.premultiply(q0.setFromAxisAngle(A0, ad * .46)); B['thb' + n].quaternion.setFromAxisAngle(T0, c * .80); } else { X1.set(0, 0, -k); B[id + 'a' + n].quaternion.setFromAxisAngle(X1, c * .92 + tick); B[id + 'b' + n].quaternion.setFromAxisAngle(X1, c * 1.08 + tick); } }
  }
  /* 視線：眼睛先到、頭跟上、胸口最後才轉，超過角度就不勉強 */
  _look(dt, t, o) {
    const z = this.gz, B = this.bones, v = this.v, g = this.group; let y = 0, p = 0, on = 0; if (this.look) { t0.copy(this.look); g.worldToLocal(t0); const s = this.M.s, hy = this.p.chest.y + (this.M.headO[1] - this.M.J.chest[1]); t0.y -= hy; t0.z -= .06; const h = Math.hypot(t0.x, t0.z), a = Math.atan2(t0.x, t0.z); if (Math.abs(a) < 2.35 || Math.abs(z.ny) > .5) { y = clamp(a, -1.45, 1.45); p = clamp(-Math.atan2(t0.y, h), -.62, .70); on = 1; } if (Math.abs(a) > 2.6) on = 0; if (!on) y = p = 0; }
    const w = z.w = o.snap ? on : damp(z.w, on, 5, dt), base = this.q, cw = wrapA(Math.atan2(2 * (base.chest.x * base.chest.z + base.chest.w * base.chest.y), 1 - 2 * (base.chest.x ** 2 + base.chest.y ** 2))) - z.cy, cp = Math.asin(clamp(-2 * (base.chest.y * base.chest.z - base.chest.w * base.chest.x), -1, 1));
    const need = y - cw * on, k = o.snap ? 1 : 1 - Math.exp(-6.5 * dt), k2 = o.snap ? 1 : 1 - Math.exp(-2.6 * dt); z.cy += (clamp(need * .22, -.34, .34) * on - z.cy) * k2; const ny = clamp(need - z.cy, -1.12, 1.12) * .93 * on, np = clamp(p - cp, -.75, .75) * .86 * on; z.ny += (ny - z.ny) * k; z.np += (np - z.np) * k;
    const free = 1 - w, li = this.talking ? .5 : 1, dy = v[CH.dw] * free + (Math.sin(t * .37) * .05 + Math.sin(t * .23 + 2) * .06) * free * li + (this.talking ? Math.sin(t * 1.9) * .022 : 0), dp = (v[CH.dp] * free + Math.sin(t * .31 + 1) * .015) + (this.talking ? Math.sin(t * 2.7) * .020 + Math.sin(t * 4.3) * .010 * this.voice : 0), dr = v[CH.dr] + Math.sin(t * .27) * .018 + (this.talking ? Math.sin(t * 1.3) * .020 : 0);
    eul(q0, v[CH.np] * free + z.np * .42, z.ny * .42 + dy * .3, dr * .35); B.neck.quaternion.copy(q0); eul(q1, dp + z.np * .58, z.ny * .58 + dy * .7, dr * .65 - z.ny * .05); B.head.quaternion.copy(q1);
    // 眼球：補足頭還沒轉到的角度，外加細小的跳動
    const S = this.sac; S[2] -= dt; if (S[2] <= 0) { S[2] = .35 + this.rand() * (this.look ? 1.9 : 3.2); const a = this.look ? .035 : .20; S[0] = (this.rand() - .5) * 2 * a; S[1] = (this.rand() - .5) * a * .8; } const ey = clamp((need - z.cy - z.ny) * w + S[0], -.52, .52), ep = clamp((p - cp - z.np) * w + S[1] - (this.mood === 'away' ? -.18 : 0), -.30, .36), ke = o.snap ? 1 : 1 - Math.exp(-24 * dt); z.ey += (ey - z.ey) * ke; z.ep += (ep - z.ep) * ke; for (const n of ['L', 'R']) eul(B['eye' + n].quaternion, z.ep, z.ey + (n === 'L' ? -.022 : .022) * w, 0);
  }
  _face(dt, t, o) {
    const E = MOOD[this.mood] || MOOD.calm, m = this.morph, F = this.head.morphTargetInfluences; let jaw = E.jaw || 0, ooh = 0, press = E.press || 0, smile = E.smile || 0; const vo = this.voice || 0;
    // 說話：音節節奏的開合，句中有停頓
    let tv = 0; if (this.talking) { const syl = Math.abs(Math.sin(t * 8.7 + Math.sin(t * 2.3) * 1.4)), gap = sstep(-.75, -.45, Math.sin(t * 1.37 + 1) + Math.sin(t * .83) * .6); tv = syl * gap; } if (POSES[this.pose].item === 'mic' && this.pose === 'sing') tv = Math.max(tv, .35 + .5 * Math.max(0, Math.sin(t * 2.1)) * (Math.sin(t * .55) > -.6 ? 1 : 0)); if (POSES[this.pose].puff && this.beat > .9) ooh = .55; this.voice = damp(vo, tv, 22, dt || 1); jaw += this.voice * .52; ooh += this.voice * .42 * Math.max(0, Math.sin(t * 3.9)); press *= 1 - Math.min(1, this.voice * 3); if (this.talking) smile *= .8;
    // 手勢
    if (this.talking) { const g = this.gest ||= { w: 0, d: 0, i: 1, k: 1, x: 0, y: 0, next: .6 }; if (g.w > 0) g.w -= dt; else if ((g.next -= dt) <= 0) { g.d = g.w = 1.1 + this.rand() * 1.5; g.i = this.rand() < .68 ? 1 : 0; g.k = .55 + this.rand() * .45; g.x = (this.rand() - .5) * .10; g.y = (this.rand() - .5) * .10; g.next = 1.2 + this.rand() * 3.4; } }
    // 眨眼
    this.blinkT -= dt; if (this.blinkT <= 0) { this.blinkP = 0; this.blinkT = (this.mood === 'tense' || this.mood === 'afraid' ? 1.3 : 2.4) + this.rand() * 3.4; if (this.rand() < .14) this.blinkT = .32; } let bl = 0; if (this.blinkP < 1) { this.blinkP = Math.min(1, this.blinkP + dt / .20); bl = Math.sin(PI * Math.pow(this.blinkP, .8)); } const lid = clamp(this.gz.ep * .55 + (E.lids || 0) - (E.wide || 0) * .16, -.12, .5);
    const tg = [Math.max(bl, lid), E.squint || 0, (E.browUp || 0) + (this.talking ? .10 * Math.max(0, Math.sin(t * 1.7)) : 0), E.browIn || 0, E.browSad || 0, smile, E.frown || 0, jaw, ooh, press], k = o.snap ? 1 : 1 - Math.exp(-7 * dt), kf = o.snap ? 1 : 1 - Math.exp(-26 * dt); for (let i = 0; i < tg.length; i++) { m[i] += (tg[i] - m[i]) * (i === MI.jaw || i === MI.ooh ? kf : k); F[i] = m[i]; } F[MI.blink] = Math.max(bl, m[0]);
  }
  /* 需要保持直立或水平的手持物 */
  _item() { const h = this.held, H = this.bones['hand' + h.hand]; if (!h.upright && !h.level && !h.aim) return; H.updateWorldMatrix(true, false); if (h.aim) { /* 手電筒：照向視線或正前方略低處 */ const S = this['socket' + h.hand]; S.updateWorldMatrix(true, false); S.getWorldPosition(t1); if (this.look && this.gz.w > .5) t0.copy(this.look).sub(t1).normalize(); else { const y = this.group.rotation.y + this.gz.cy; t0.set(Math.sin(y), -.16, Math.cos(y)).normalize(); } const y = this.group.rotation.y, fx = Math.sin(y), fz = Math.cos(y); if (t0.x * fx + t0.z * fz < .55) t0.set(fx, t0.y, fz).normalize(); (this.aim ||= t0.clone()).lerp(t0, .12).normalize(); Z1.set(0, 1, 0); X1.copy(this.aim); Z1.crossVectors(X1, Z1).normalize(); Y1.crossVectors(Z1, X1); q1.setFromRotationMatrix(m0.makeBasis(X1, Y1, Z1)); q0.setFromRotationMatrix(m0.extractRotation(S.matrixWorld)); h.obj.quaternion.copy(q0.invert()).multiply(q1); return; } this['socket' + h.hand].updateWorldMatrix(true, false); q0.setFromRotationMatrix(m0.extractRotation(this['socket' + h.hand].matrixWorld)); q1.setFromAxisAngle(UP, this.group.rotation.y + this.gz.cy); h.obj.quaternion.copy(q0.invert()).multiply(q1); if (h.both) { const L = this.bones.handL, R = this.bones.handR; L.updateWorldMatrix(true, false); t0.set(...this.M.hand('L', [0, .075, .03], true)).applyMatrix4(L.matrixWorld); t1.set(...this.M.hand('R', [0, .075, .03], true)).applyMatrix4(R.matrixWorld); t0.add(t1).multiplyScalar(.5); const y = this.group.rotation.y, [ox, oy, oz] = h.both; t0.x += Math.cos(y) * ox + Math.sin(y) * oz; t0.y += oy; t0.z += Math.cos(y) * oz - Math.sin(y) * ox; this['socket' + h.hand].worldToLocal(t0); h.obj.position.copy(t0); } }
  dispose() { this.group.removeFromParent(); this.skeleton.dispose(); }
}
/** 預先生成某人的幾何與貼圖（載入畫面時呼叫，避免遊戲中停頓） */
export const prepareFigure = (id, o) => { kit(id, o); };
/** 獨立人偶（照片、重建、結局）。回傳 Group，局部 +z 為正面；group.userData.figure 為 Figure 本體 */
export function makeFigure(id, o = {}) { if (id === 'man' && o.coat === undefined && o.hold === 'tin') o = { ...o, coat: true }; const f = new Figure(id, o); return f.group; }
/** 設定獨立人偶的姿勢與時間。o：{ speed, talk, look, hold, mood, seat } */
export function setFigurePose(g, pose, t = 0, o = {}) { const f = g?.userData?.figure; if (!f) return; const dt = f.poseT === undefined || t < f.poseT || t - f.poseT > .5 ? 0 : t - f.poseT, snap = f.poseT === undefined; f.poseT = t; if (pose) f.set(pose, snap); if (o?.hold !== undefined) f.hold(o.hold); if (o?.mood) f.mood = o.mood; if (o?.seat) f.seat = o.seat; f.talking = !!o?.talk; if (o?.look !== undefined) { if (!o.look) f.look = null; else (f.look ||= V()).copy(Array.isArray(o.look) ? t5.set(...o.look) : o.look.isVector3 ? o.look : o.look.pos || t5.set(0, 0, 0)); } const moving = pose === 'walk' || pose === 'run'; tickProps(t); f.update(dt || (snap ? 0 : 1 / 60), { speed: moving ? o?.speed ?? (pose === 'run' ? 3.2 : 1.35) : 0, snap }); }
export { tickProps };
