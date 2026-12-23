// 實體機關共用工具：刻字銘牌圖集、旋轉與平面拖曳、補間、彈簧指針、水氣與火花、特寫開場。
import * as THREE from 'three';
import { G, clamp, angleDiff } from '../../core/g.js';
import { drawTexture, FONT } from '../../engine/materials.js';

const V3 = THREE.Vector3, tv = new V3(), tp = new THREE.Plane(), ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
export { FONT };

/** 全案共用的物件模型（載入失敗時用各機關自備的簡化造型） */
export const MODELS = await import('../../props/models.js').then(m => m.MODELS || {}, () => ({}));
/** 世界座標（Node、Object3D 皆可） */
export const where = o => (o.obj || o).getWorldPosition(new V3());
/** 於某物件的位置播放音效 */
export const sfx = (name, o, vol = 1, rate = 1) => G.audio?.sfx?.(name, { at: !o ? undefined : o.isVector3 ? o : where(o), vol, rate });
/** 補間：fn(k 0→1) 於 sec 秒內執行 */
export function tween(sec, fn, done) { let t = 0; const a = { tick(dt) { t += dt; const k = Math.min(1, t / sec); fn(k); if (k >= 1) { done?.(); return false; } return true; }, stop() { G.interact.animators.delete(a); } }; G.interact.animate(a); return a; }
export const wait = (sec, fn) => tween(sec, () => { }, fn);
/** 區域看得見時才每影格執行 */
export function live(zone, fn) { G.updaters.add(dt => { if (G.state.playing && G.world.isVisible(zone.id)) fn(dt); }); }
/** 從正面看順時針拖了多少弧度 */
export function turned(o, dx, dy, e) {
  (o.obj || o).getWorldPosition(tv).project(G.camera); const cx = (tv.x + 1) / 2 * innerWidth, cy = (1 - tv.y) / 2 * innerHeight, x = e.clientX - cx, y = e.clientY - cy;
  if (Math.hypot(x, y) < 7 || Math.hypot(x - dx, y - dy) < 7) return 0; return angleDiff(Math.atan2(y - dy, x - dx), Math.atan2(y, x));
}
/** 滑鼠在某物件局部平面（法線為局部 +z，高度 z）上的局部座標 */
export function onPlane(o, e, z = 0, out = new V3()) {
  const b = o.obj || o; b.updateWorldMatrix(true, false); ray.setFromCamera(m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), G.camera);
  tp.setFromNormalAndCoplanarPoint(new V3(0, 0, 1).transformDirection(b.matrixWorld), new V3(0, 0, z).applyMatrix4(b.matrixWorld)); const h = ray.ray.intersectPlane(tp, out); return h ? b.worldToLocal(h) : null;
}
/** 帶慣性與阻尼的指針 */
export class Spring { constructor(x = 0, k = 90, c = 9) { this.x = this.goal = x; this.v = 0; this.k = k; this.c = c; } step(dt) { for (let n = Math.ceil(dt / .012), h = dt / n; n--;) { this.v += ((this.goal - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; } get still() { return Math.abs(this.v) < .002 && Math.abs(this.goal - this.x) < .002; } }

/* ───────── 銘牌與印刷 ───────── */
/** 一張畫布放下整台機關的刻字、刻度、紙條。尺寸以公尺計，ppm 為每公尺像素 */
export class Atlas {
  constructor(w = 1024, h = 1024, { rough = .52, metal = .12, alpha = false, glow = 0 } = {}) {
    this.w = w; this.h = h; this.tex = drawTexture(w, h, () => { }, { keep: true }); this.x = this.tex.image.getContext('2d'); this.cx = this.cy = 3; this.row = 0;
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, roughness: rough, metalness: metal, transparent: alpha, depthWrite: !alpha, polygonOffset: alpha, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (glow) { this.mat.emissive.set('#ffffff'); this.mat.emissiveMap = this.tex; this.mat.emissiveIntensity = glow; }
  }
  /** 在畫布上配置一塊並作畫，回傳 uv 範圍 */
  region(W, H, draw) {
    W = Math.round(W); H = Math.round(H); if (this.cx + W + 3 > this.w) { this.cx = 3; this.cy += this.row + 6; this.row = 0; } if (this.cy + H + 3 > this.h) { console.error('機關圖集空間不足', W, H); return [0, 0, .01, .01]; }
    const { x } = this, X = this.cx, Y = this.cy, paint = f => { x.save(); x.beginPath(); x.rect(X - 2, Y - 2, W + 4, H + 4); x.clip(); x.translate(X, Y); f(x, W, H); x.restore(); this.tex.needsUpdate = true; };
    paint(draw); this.cx += W + 6; this.row = Math.max(this.row, H); const r = [X / this.w, 1 - (Y + H) / this.h, W / this.w, H / this.h]; r.paint = f => { x.clearRect(X, Y, W, H); paint(f); }; return r;
  }
  /** 把幾何的 0–1 uv 對到某塊 */
  fit(g, r) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, r[0] + uv.getX(i) * r[2], r[1] + uv.getY(i) * r[3]); return g; }
  /** 貼一塊平面：{c, rot, size:[w,h], ppm, draw(ctx,W,H)} */
  put(B, { c, rot, size, ppm = 2600, draw, round }) { const r = this.region(size[0] * ppm, size[1] * ppm, draw), g = round ? new THREE.CircleGeometry(size[0] / 2, 40) : new THREE.PlaneGeometry(size[0], size[1]); B.geom(this.fit(g, r), this.mat, { c, rot, uv: 'keep' }); return r; }
  /** 刻字牌：lines [[文字, 相對字高, {…}]…]；kind brass|steel|enamel|black|card */
  plate(B, { c, rot, size, lines, kind = 'brass', ppm, screws = true, thick = .002, pad = .16, border = true }) {
    if (thick) B.box({ c: [c[0], c[1], c[2] - thick / 2 - .0004], size: [size[0], size[1], thick], rot, mat: kind === 'brass' ? 'brass' : kind === 'steel' ? 'metal' : ['plain', { color: kind === 'black' ? '#161514' : '#cfc8b4' }] });
    return this.put(B, { c, rot, size, ppm, draw: (x, w, h) => { ground(x, w, h, kind, { screws, border }); text(x, w, h, lines, kind, pad); } });
  }
}
const INK = { brass: ['#1c1105', '#ffeab8'], steel: ['#15191b', '#f4f8f8'], enamel: ['#1d2430', null], black: ['#e4d7b2', null], card: ['#2c2620', null], red: ['#fff1dc', null], green: ['#efe9d2', null] };
/** 牌面底色 */
export function ground(x, w, h, kind, { screws, border } = {}) {
  const g = x.createLinearGradient(0, 0, w * .6, h), C = { brass: ['#b98f49', '#d9b46c', '#a47a39'], steel: ['#9ca3a5', '#c3c9ca', '#878e91'], enamel: ['#ece5d0', '#f3eddb', '#ddd4bb'], black: ['#1d1b19', '#262320', '#151312'], card: ['#e4d6b2', '#efe3c4', '#d8c89f'], red: ['#8e2a22', '#a23429', '#77211b'], green: ['#2f5146', '#39604f', '#274439'] }[kind];
  g.addColorStop(0, C[0]); g.addColorStop(.45, C[1]); g.addColorStop(1, C[2]); x.fillStyle = g; x.fillRect(-2, -2, w + 4, h + 4);
  if (kind === 'brass' || kind === 'steel') { x.globalAlpha = .07; for (let i = 0; i < h; i += 2) { x.fillStyle = i % 5 ? '#fff' : '#000'; x.fillRect(0, i, w, 1); } x.globalAlpha = 1; }
  if (kind === 'card' || kind === 'enamel') { x.globalAlpha = .05; for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#5b4020' : '#fff'; x.fillRect((i * 97.3) % w, (i * 53.9) % h, w * .06, 1.5); } x.globalAlpha = 1; }
  const s = Math.min(w, h); if (border) { x.strokeStyle = INK[kind][0]; x.globalAlpha = .6; x.lineWidth = Math.max(1.2, s * .014); x.strokeRect(s * .055, s * .055, w - s * .11, h - s * .11); x.globalAlpha = 1; }
  if (screws && kind !== 'card') for (const [a, b] of [[.11, .5], [1 - .11, .5]]) { const cx = a < .5 ? s * .16 : w - s * .16, cy = h * b, r = Math.max(2, s * .045); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(cx + 1, cy + 1, r, 0, 7); x.fill(); x.fillStyle = kind === 'black' ? '#8d8a80' : '#e9d9ae'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx - r * .7, cy - r * .5); x.lineTo(cx + r * .7, cy + r * .5); x.stroke(); }
}
/** 刻字（含高光邊） */
export function ink(x, s, px, py, size, { kind = 'brass', font = FONT.serif, weight = 700, align = 'center', color, gap = .08, base = 'middle' } = {}) { const [a, b] = INK[kind] || INK.brass; x.font = `${weight} ${size}px ${font}`; x.textAlign = align; x.textBaseline = base; x.letterSpacing = (size * gap).toFixed(1) + 'px'; const o = align === 'center' ? size * gap / 2 : 0; if (b) { x.fillStyle = b; x.globalAlpha = .4; x.fillText(s, px + o + size * .035, py + size * .05); x.globalAlpha = 1; } x.fillStyle = color || a; x.fillText(s, px + o, py); x.letterSpacing = '0px'; }
export function text(x, w, h, lines, kind, pad = .16) { const sum = lines.reduce((a, l) => a + l[1] * 1.28, 0), H = h * (1 - pad * 2), u = H / Math.max(sum, 1); let y = h / 2 - sum * u / 2; for (const [s, k, o = {}] of lines) { let z = k * u; x.font = `${o.weight || 700} ${z}px ${o.font || FONT.serif}`; const gap = o.gap ?? .08, W = x.measureText(s).width + s.length * z * gap, lim = w * (1 - Math.min(.24, .3 * h / w)) - (kind === 'card' ? 0 : h * .1); if (W > lim) z *= lim / W; ink(x, s, o.align === 'left' ? w * .1 : w / 2, y + k * u * .64, z, { kind, ...o }); y += k * u * 1.28; } }

/** 圓形儀表面：{r 半徑, min, max, step, minor, a0, a1（弧度，0 = 上方，順時針為正）, unit, bands:[[a,b,色]]} */
export const dialFace = o => (x, w, h) => {
  const c = w / 2, R = w / 2, a = v => o.a0 + (o.a1 - o.a0) * (v - o.min) / (o.max - o.min) - Math.PI / 2; const g = x.createRadialGradient(c, c * .8, 0, c, c, R); g.addColorStop(0, '#f6efdb'); g.addColorStop(.8, '#e9dfc4'); g.addColorStop(1, '#c9bb97'); x.fillStyle = g; x.fillRect(-2, -2, w + 4, h + 4);
  for (const [p, q, col] of o.bands || []) { x.strokeStyle = col; x.lineWidth = R * .13; x.beginPath(); x.arc(c, c, R * .79, a(p), a(q)); x.stroke(); }
  x.strokeStyle = '#1c1a17'; x.lineWidth = R * .012; x.beginPath(); x.arc(c, c, R * .86, a(o.min), a(o.max)); x.stroke();
  const n = Math.round((o.max - o.min) / (o.minor || o.step)); for (let i = 0; i <= n; i++) { const v = o.min + (o.max - o.min) * i / n, big = Math.abs(v / o.step - Math.round(v / o.step)) < .01, t = a(v); x.lineWidth = R * (big ? .028 : .014); x.beginPath(); x.moveTo(c + Math.cos(t) * R * .86, c + Math.sin(t) * R * .86); x.lineTo(c + Math.cos(t) * R * (big ? .7 : .78), c + Math.sin(t) * R * (big ? .7 : .78)); x.stroke(); if (big) { x.fillStyle = '#1c1a17'; x.font = `600 ${R * (o.num || .19)}px ${FONT.latin}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(+v.toFixed(1)), c + Math.cos(t) * R * .53, c + Math.sin(t) * R * .53); } }
  if (o.unit) { x.fillStyle = '#4b3a28'; x.font = `600 ${R * .17}px ${FONT.serif}`; x.textAlign = 'center'; x.fillText(o.unit, c, c + R * .42); }
};
/** 圓形儀表：在 B 上造錶殼與錶面，回傳指針節點（obj.rotation.z = −角度） */
export function gauge(zone, B, A, { c, r = .07, face, mat = 'brass', parent, ppm = 1900, rot = 0 }) {
  const C = B.at(c, rot); C.lathe({ at: [0, 0, 0], rot: [Math.PI / 2, 0, 0], points: [[0, 0], [r * 1.12, 0], [r * 1.18, .006], [r * 1.18, .02], [r * 1.12, .03], [r * 1.02, .031], [r * 1.0, .018], [0, .018]], mat, seg: 36 });
  A.put(C, { c: [0, 0, .0192], size: [r * 2, r * 2], ppm, round: true, draw: dialFace({ r, ...face }) }); C.geom(new THREE.CircleGeometry(r * 1.0, 32), ['glass', { opacity: .1 }], { c: [0, 0, .0285] });
  const n = parent ? parent.child([c[0], c[1], c[2] + .0215], rot, { body: 'none' }) : zone.node(C.world([0, 0, .0215]), C.yaw(), { body: 'none' }).child([0, 0, 0], 0, { body: 'none' }); n.box({ c: [0, r * .34, 0], size: [r * .035, r * .98, .0015], mat: ['plain', { color: '#8d1f18' }] }); n.cyl({ c: [0, 0, .001], r: r * .09, h: .005, axis: 'z', seg: 14, mat: ['plain', { color: '#241f1a' }] }); n.done({ cast: false });
  const s = new Spring(face.min, 70, 7), a = v => -(face.a0 + (face.a1 - face.a0) * clamp((v - face.min) / (face.max - face.min), -.03, 1.04));
  return { node: n, spring: s, set: v => { s.goal = v; }, step(dt, jitter = 0) { s.step(dt); n.obj.rotation.z = a(s.x + (jitter ? (Math.random() - .5) * jitter : 0)); }, snap(v) { s.x = s.goal = v; s.v = 0; n.obj.rotation.z = a(v); } };
}

/* ───────── 粒子：水氣、火花、灰塵 ───────── */
export class Puffs {
  constructor(zone, { max = 48, color = '#aebcc0', add = false, grav = 0, drag = 1.2, grow = 1.6, soft = true } = {}) {
    this.zone = zone; this.max = max; this.i = 0; this.o = { grav, drag, grow }; this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.s = new Float32Array(max); this.a = new Float32Array(max); this.l = new Float32Array(max); this.L = new Float32Array(max); this.S = new Float32Array(max); this.A = new Float32Array(max); this.alive = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('s', new THREE.BufferAttribute(this.s, 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 600 } }, vertexShader: 'attribute float s,a; varying float A; uniform float k; void main(){ A=a; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=a>.001?clamp(s*k*projectionMatrix[1][1]/-p.z,1.,k*.8):0.; }', fragmentShader: `uniform vec3 c; varying float A; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.||A<.002) discard; gl_FragColor=vec4(c,A*${soft ? 'pow(1.-d,1.6)' : 'smoothstep(1.,.2,d)'});\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    this.obj = new THREE.Points(g, this.m); this.obj.frustumCulled = false; this.obj.renderOrder = 4; this.obj.visible = false; zone.group.add(this.obj);
  }
  /** 世界座標 p、速度 v、壽命 life、大小 size、濃度 alpha */
  emit(p, v, life, size, alpha) { const i = this.i = (this.i + 1) % this.max, k = i * 3; this.p[k] = p.x; this.p[k + 1] = p.y; this.p[k + 2] = p.z; this.v[k] = v.x; this.v[k + 1] = v.y; this.v[k + 2] = v.z; this.l[i] = this.L[i] = life; this.S[i] = size; this.A[i] = alpha; this.obj.visible = true; }
  burst(p, n, speed, life, size, dir) { const v = new V3(); for (let i = 0; i < n; i++) { v.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(speed * (.3 + Math.random())); if (dir) v.addScaledVector(dir, speed * .6); this.emit(p, v, life * (.4 + Math.random() * .8), size * (.5 + Math.random()), 1); } }
  update(dt) {
    if (!this.obj.visible) return; let any = 0; const { grav, drag, grow } = this.o, f = Math.exp(-drag * dt); for (let i = 0; i < this.max; i++) { if (this.l[i] <= 0) { this.a[i] = 0; continue; } any++; this.l[i] -= dt; const k = i * 3, u = 1 - Math.max(0, this.l[i]) / this.L[i]; for (let j = 0; j < 3; j++) { this.v[k + j] *= f; this.p[k + j] += this.v[k + j] * dt; } this.v[k + 1] -= grav * dt; this.s[i] = this.S[i] * (1 + u * grow); this.a[i] = this.l[i] <= 0 ? 0 : this.A[i] * Math.min(1, u * 8) * (1 - u); }
    const g = this.obj.geometry.attributes; g.position.needsUpdate = g.s.needsUpdate = g.a.needsUpdate = true; this.m.uniforms.k.value = G.render.r.domElement.height; if (!any) this.obj.visible = false;
  }
}

/* ───────── 特寫 ───────── */
/** 以機關局部座標開啟特寫；四周太暗時補一點光，免得只看見一片黑 */
export function bench(zone, B, o) {
  const w = p => B.world(p), cam = { at: w(o.cam.at), look: w(o.cam.look), fov: o.cam.fov }; let lamp = null;
  if (o.lamp !== false && G.lights.levelAt(w(o.cam.look)) < 1.4) lamp = G.lights.add({ pos: w(o.lamp || [o.cam.at[0] - .25, o.cam.at[1] + .3, o.cam.at[2]]), color: '#ffe3bd', intensity: o.lampI || 1.1, distance: 4, zone: zone.id, priority: 40 });
  const view = G.closeup.open({ ...o, cam, onClose: v => { if (lamp) G.lights.remove(lamp); o.onClose?.(v); } }); view.to = (c, s) => view.camera({ at: w(c.at), look: w(c.look), fov: c.fov }, s); return view;
}
/** 依 id 打開門或艙蓋：先解鎖再開。可傳入函式。沒找到時等世界建好再試 */
export function openDoor(door, { open = true, quiet } = {}) { if (!door) return; if (typeof door === 'function') { door(); return; } const run = () => { const op = G.interact.openables.get(door); if (!op) return false; op.unlock?.(quiet); if (open) op.go(1); return true; }; if (!run()) G.bus.once('worldready', run); }
/** 近看也乾淨的金屬與烤漆（避免大尺度斑駁） */
export const STEEL = ['plain', { color: '#a3a9ab', metal: .82, rough: .36 }], IRON = ['plain', { color: '#3a3d3e', metal: .6, rough: .5 }], enamel = (color, rough = .4) => ['plain', { color, metal: .18, rough }];
export const DARK = ['plain', { color: '#191817' }], BAKE = ['plain', { color: '#241f1b', rough: .45 }], PORCELAIN = ['plain', { color: '#e8e1cf', rough: .3 }];

/** 五角星輪廓 */
export const starShape = (r, k = .42) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q * Math.cos(a), q * Math.sin(a)); } s.closePath(); return s; };
