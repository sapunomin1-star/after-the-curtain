// 文件與器材類機關的共用工具：局部座標機座、遊戲時間補間、貼圖繪製、特寫輔助。
import * as THREE from 'three';
import { G, clamp, damp, lerp, smooth, esc, rng } from '../../core/g.js';
import { mat, ownMat, drawTexture, pictureMat, artTexture, FONT } from '../../engine/materials.js';
export { THREE, G, clamp, damp, lerp, smooth, esc, rng, mat, ownMat, drawTexture, pictureMat, artTexture, FONT };

export const PI = Math.PI, TAU = PI * 2;
/** 大片的平面銅件：金屬感低一些，才不會整片映出暗處 */
export const BRASS = ['brass', { metal: .5, rough: .42 }];
const vec = a => a?.isVector3 ? a.toArray() : a;
/** 某機關的存檔狀態 */
export const state = id => (G.state.S.puzzles[id] ||= {});
export const touch = () => G.state.touch();
export const sfx = (name, at, vol = 1, rate = 1) => G.audio?.sfx?.(name, { at, vol, rate });
/** 樂音：沿用原版音樂引擎的撥奏音色 */
export const tone = (hz, sec, kind) => { if (G.audio?.tone) G.audio.tone(hz, sec, kind); else window.NoirAudio?.tone?.(hz, sec, kind); };

/** 建立一座機關的局部座標系：B 為靜態幾何、root 為可動零件的母節點 */
export function rig(zone, o) {
  const at = vec(o.at), rot = o.rot || 0, B = zone.at(at, rot), root = zone.node(at, rot, { body: 'none' }); root.done();
  const W = (x, y, z) => B.world([x, y, z]);
  const r = {
    zone, B, root, rot, at, W,
    /** 可動零件（不碰撞），座標為機關局部座標 */
    part(pos, ro, build, opt = {}) { const n = (opt.parent || root).child(pos, ro || 0, { body: 'none' }); build?.(n); n.done(opt.flush); return n; },
    /** 特寫鏡頭（局部座標） */
    cam: (p, l, fov = 40) => ({ at: W(...p), look: W(...l), fov }),
    /** 互動感應盒（局部座標，c 為中心） */
    use(u) { const { c, size, ...x } = u; return G.interact.add({ assist: false, range: 2, zone: zone.id, rot, ...x, at: W(...c).toArray(), size }); },
    solid(c, size, meta) { B.solid({ c, size, meta }); return r; },
    sfx: (n, p = [0, 0, 0], vol, rate) => sfx(n, W(...p), vol, rate),
  };
  return r;
}
/** 看不見的操作區（特寫射線用） */
const GHOST = new THREE.MeshBasicMaterial({ visible: false });
export function hot(node, c, size, rot) { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), GHOST); m.position.set(...c); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = false; (node.obj || node).add(m); return m; }

/** 紙張或卡片：正反面各一張圖。shape 為以中心為原點的輪廓，正面朝 +z；t 厚度 */
export function sheet(B, w, h, front, back, { shape, t = .0007, edge } = {}) {
  if (!shape) { shape = new THREE.Shape(); shape.moveTo(-w / 2, -h / 2); shape.lineTo(w / 2, -h / 2); shape.lineTo(w / 2, h / 2); shape.lineTo(-w / 2, h / 2); shape.closePath(); }
  const face = flip => { const g = new THREE.ShapeGeometry(shape, 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = flip ? -p.getX(i) : p.getX(i); if (flip) p.setX(i, x); uv.setXY(i, x / w + .5, p.getY(i) / h + .5); } if (flip) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const q = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = q; } } return g; };
  B.geom(face(false), front, { c: [0, 0, t / 2], uv: 'keep' }); B.geom(face(true), back || front, { c: [0, 0, -t / 2], rot: [0, PI, 0], uv: 'keep' }); if (edge) B.geom(new THREE.ExtrudeGeometry(shape, { depth: t * .92, bevelEnabled: false, curveSegments: 14 }), edge, { c: [0, 0, -t * .46] }); return B;
}
/** 撕裂的邊：沿 a→b 產生不規則折點 */
export function torn(a, b, r, amp = .0018, n = 14) { const o = []; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; for (let i = 1; i < n; i++) { const k = i / n, q = (r() - .5) * 2 * amp; o.push([a[0] + dx * k - dy / L * q, a[1] + dy * k + dx / L * q]); } return o; }

/* —— 遊戲時間 —— */
/** 該區看得見時每影格執行 */
export const every = (zone, fn) => { const f = dt => { if (G.state.playing && G.world.isVisible(zone.id)) fn(dt); }; G.updaters.add(f); return () => G.updaters.delete(f); };
/** 補間：fn(0→1 平滑, 線性) */
export function tween(secs, fn, done) { let t = 0, off = false; const f = dt => { if (off) return; t = Math.min(1, t + dt / Math.max(.001, secs)); fn?.(smooth(t), t); if (t >= 1) { off = true; G.updaters.delete(f); done?.(); } }; G.updaters.add(f); return () => { off = true; G.updaters.delete(f); }; }
export const wait = secs => new Promise(r => tween(secs, null, r));

/* —— 特寫 —— */
const RAY = new THREE.Raycaster(), M2 = new THREE.Vector2(), PL = new THREE.Plane(), P3 = new THREE.Vector3(), N3 = new THREE.Vector3(), Q4 = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
/** 滑鼠射線與 obj 局部 z=0 平面的交點（局部座標）；o 為沿局部 z 的偏移 */
export function planeAt(e, obj, o = 0) {
  const ob = obj.obj || obj; ob.updateWorldMatrix(true, false); M2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); RAY.setFromCamera(M2, G.camera);
  P3.set(0, 0, o).applyMatrix4(ob.matrixWorld); N3.set(0, 0, 1).applyQuaternion(ob.getWorldQuaternion(Q4)); PL.setFromNormalAndCoplanarPoint(N3, P3);
  const h = RAY.ray.intersectPlane(PL, new THREE.Vector3()); return h ? ob.worldToLocal(h) : null;
}
/** 開啟特寫。多支援 onChar(key, event, view)：未經動作對映的原始按鍵 */
let lamp = null;
/** 特寫時的柔和補光（像手電筒的餘光），o.fill 調整強弱，0 為不補光 */
function fill(c, k) {
  if (!lamp) lamp = G.lights.add({ pos: new THREE.Vector3(), color: '#ffe3bd', intensity: 1, distance: 3, on: false, priority: 90 });
  if (!k) { lamp.set(false); return; } const a = P3.set(...vec(c.at)), l = N3.set(...vec(c.look)), d = Math.max(.12, a.distanceTo(l)); lamp.pos.copy(l).addScaledVector(a.sub(l), .82); lamp.pos.y += d * .34; lamp.pos.x -= d * .22; lamp.intensity = .85 * d * d * k; lamp.distance = d * 6; lamp.set(true);
}
/** 畫面下方留給提示列：鏡頭整個往下平移一些，機關就會落在中間偏上 */
function framed(c, k = 1) { const a = new THREE.Vector3(...vec(c.at)), l = new THREE.Vector3(...vec(c.look)), f = (c.fov || 42) * (1 + .1 * k), h = 2 * a.distanceTo(l) * Math.tan(f * PI / 360), d = l.clone().sub(a).normalize(), r = new THREE.Vector3().crossVectors(d, UPV).normalize(), u = new THREE.Vector3().crossVectors(r, d).multiplyScalar(-.075 * h * k); return { at: a.add(u), look: l.add(u), fov: f }; }
export function closeup(o) {
  const build = o.build, close = o.onClose, k = o.fill ?? 1, pan = o.pan ?? 1; fill(o.cam, k);
  return G.closeup.open({ ...o, cam: framed(o.cam, pan), onClose(v) { lamp?.set(false); close?.(v); }, build(L, view) { const cam = view.camera; view.camera = (c, s) => { fill(c, k); cam(framed(c, pan), s); }; if (o.onChar) L.on(window, 'keydown', e => { if (G.ui.top() !== L || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target?.tagName)) return; if (o.onChar(e.key, e, view)) e.preventDefault(); }); build?.(L, view); } });
}
export const digitOf = k => /^[0-9]$/.test(k) ? +k : null;

/* —— 繪圖 —— */
/** 繪字：o {font, weight, color, align, base, gap 字距, vertical} */
export function text(c, s, x, y, size, o = {}) {
  s = String(s); const kai = o.font === FONT.kai; c.save(); c.font = `${o.weight || (kai ? 600 : 500)} ${size}px ${o.font || FONT.serif}`; c.fillStyle = c.strokeStyle = o.color || '#241c14'; c.lineWidth = size * (kai ? .034 : .016); c.lineJoin = 'round'; c.textBaseline = o.base || 'middle'; if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  const put = (t, a, b) => { c.fillText(t, a, b); if (size > 17) c.strokeText(t, a, b); };
  if (o.vertical) { c.textAlign = 'center'; [...s].forEach((ch, i) => put(ch, x, y + i * (size + (o.gap || 0)))); }
  else if (o.gap) { const a = [...s], w = a.map(ch => c.measureText(ch).width + o.gap), W = w.reduce((p, q) => p + q, 0) - o.gap; let px = o.align === 'center' ? x - W / 2 : o.align === 'right' ? x - W : x; c.textAlign = 'left'; a.forEach((ch, i) => { put(ch, px, y); px += w[i]; }); }
  else { c.textAlign = o.align || 'left'; put(s, x, y); }
  c.restore();
}
/** 自動換行；回傳結束的 y */
export function wrap(c, s, x, y, w, size, lh, o = {}) { c.font = `${o.weight || 400} ${size}px ${o.font || FONT.serif}`; let line = ''; for (const ch of String(s)) { if (ch === '\n' || (c.measureText(line + ch).width > w && !'，。、」）：；？！'.includes(ch))) { text(c, line, x, y, size, o); y += lh; line = ch === '\n' ? '' : ch; } else line += ch; } if (line) { text(c, line, x, y, size, o); y += lh; } return y; }
/** 紙面：底色、纖維與舊漬 */
export function paper(c, w, h, base = '#eadcb8', seed = 7, k = 1) {
  const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9 * k; i++) { const x = r() * w, y = r() * h, q = (.1 + r() * .35) * Math.max(w, h), g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, i % 2 ? 'rgba(120,84,40,.07)' : 'rgba(255,248,225,.1)'); g.addColorStop(1, 'rgba(120,84,40,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  const n = Math.min(9000, w * h / 90) * k; for (let i = 0; i < n; i++) { c.fillStyle = r() > .5 ? 'rgba(90,62,30,.07)' : 'rgba(255,252,236,.12)'; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
}
export const line = (c, x0, y0, x1, y1, col = '#5a4630', w = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
export const disc = (c, x, y, r, fill, stroke, w = 1) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
export function star(c, x, y, r, fill, rot = -PI / 2, k = .42) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
/** 畫布貼圖＋材質。回傳 {tex, mat, draw(fn)} */
export function board(w, h, draw, o = {}) { const tex = drawTexture(w, h, draw), m = o.basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.side === 2 ? THREE.DoubleSide : THREE.FrontSide, toneMapped: true }) : pictureMat(tex, o); m.userData.shared = false; if (!o.basic && !o.glow) m.color.setScalar(o.dim ?? .74); return { tex, mat: m, draw: tex.userData.redraw, w, h }; }
/** 星形輪廓（公尺） */
export function starShape(r, k = .5, round = 0) { const s = new THREE.Shape(), P = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * k : r; P.push([Math.cos(a) * q, Math.sin(a) * q]); } if (!round) { P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return s; } const n = P.length, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], p = mix(b, a, round), q = mix(b, c, round); i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(b[0], b[1], q[0], q[1]); } s.closePath(); return s; }
export const circleHole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
/** 帶孔圓盤（片盤、撥號盤）：holes [[x,y,r]…] */
export function discShape(r, holes) { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false); for (const h of holes) s.holes.push(circleHole(...h)); return s; }
/** 膠卷片盤。軸向為局部 z；n 孔、film 膠片外徑（0 為空盤） */
export function reel(B, { r = .12, n = 3, color = '#e9e4d6', film = .8, w = .036, metal = false, hole }) {
  const holes = [[0, 0, r * .07]], hr = hole || (n <= 3 ? r * .27 : r * .2); for (let i = 0; i < n; i++) { const a = PI / 2 + i * TAU / n; holes.push([Math.cos(a) * r * .56, Math.sin(a) * r * .56, hr]); }
  const s = discShape(r, holes), m = metal ? ['metal', { color, rough: .4, normal: .25 }] : ['plain', { color, metal: .1, rough: .42, normal: .3 }], t = .003;
  for (const z of [-w / 2 - t, w / 2]) B.geom(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 28 }), m, { c: [0, 0, z] });
  for (const z of [-w / 2 - t / 2, w / 2 + t / 2]) B.torus({ c: [0, 0, z], r: r, t: .0024, seg: 6, steps: 48, mat: m });
  B.cyl({ c: [0, 0, 0], r: r * .3, h: w, axis: 'z', seg: 24, mat: ['plain', { color: '#26231f' }] }); if (film) B.cyl({ c: [0, 0, 0], r: r * film, h: w * .9, axis: 'z', seg: 40, mat: ['plain', { color: '#1b1512', rough: .35 }] });
}
/** 會下垂的捲線：每次 set(a, b) 就地更新頂點，不配置記憶體 */
export function coil(parent, { turns = 26, r = .006, t = .0016, color = '#12110f', sag = .1, seg = 220 } = {}) {
  const ring = 5, N = seg + 1, pos = new Float32Array(N * ring * 3), nor = new Float32Array(N * ring * 3), idx = []; for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring, c = a + ring, d = b + ring; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, color === '#12110f' ? CORD : new THREE.MeshStandardMaterial({ color, roughness: .55 })); m.frustumCulled = false; (parent.obj || parent).add(m);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), d = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), c0 = new THREE.Vector3(), c1 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), o = new THREE.Vector3();
  const curve = (k, out) => { out.lerpVectors(p, q, k); out.y -= Math.sin(k * PI) * s; return out; }; let s = sag;
  const helix = (k, out) => { curve(k, out); curve(Math.min(1, k + .01), c1); curve(Math.max(0, k - .01), d); d.subVectors(c1, d).normalize(); u.crossVectors(d, Math.abs(d.y) > .95 ? RIGHT : up).normalize(); v.crossVectors(d, u); const e = Math.min(1, Math.min(k, 1 - k) * 14), a = k * turns * TAU; out.addScaledVector(u, Math.cos(a) * r * e).addScaledVector(v, Math.sin(a) * r * e); return out; };
  return { mesh: m, set(a, b, sg = sag) { p.copy(a); q.copy(b); s = sg; for (let i = 0; i < N; i++) { const k = i / seg; helix(k, c0); helix(Math.min(1, k + .002), o); if (k > .997) { helix(k - .002, o); d.subVectors(c0, o); } else d.subVectors(o, c0); d.normalize(); u.crossVectors(d, Math.abs(d.y) > .95 ? RIGHT : up).normalize(); v.crossVectors(d, u); for (let j = 0; j < ring; j++) { const an = j * TAU / ring, ca = Math.cos(an), sa = Math.sin(an), n = (i * ring + j) * 3; nor[n] = u.x * ca + v.x * sa; nor[n + 1] = u.y * ca + v.y * sa; nor[n + 2] = u.z * ca + v.z * sa; pos[n] = c0.x + nor[n] * t; pos[n + 1] = c0.y + nor[n + 1] * t; pos[n + 2] = c0.z + nor[n + 2] * t; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
}
const RIGHT = new THREE.Vector3(1, 0, 0), CORD = new THREE.MeshStandardMaterial({ color: '#141210', roughness: .55 });
/** 登記證物／物品的 3D 模型，供背包重新檢視 */
export const model = (id, def) => { G.world.models[id] ??= def; };
/** 粒子煙霧（蒸汽）：n 顆柔邊貼片 */
let puffTex = null;
export function steam(parent, { n = 26, size = .16, rise = .32, spread = .12, color = '#dfe8ea', opacity = .16, life = 2.6 } = {}) {
  puffTex ||= drawTexture(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const P = []; for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 5; (parent.obj || parent).add(m); P.push({ m, t: Math.random() * life, x: 0, z: 0, k: 0 }); }
  return { level: 0, tick(dt) { for (const p of P) { p.t += dt; if (p.t > life) { p.t = 0; p.x = (Math.random() - .5) * spread; p.z = (Math.random() - .5) * spread; p.k = this.level * (.6 + Math.random() * .4); } const q = p.t / life; p.m.visible = p.k > .02; if (!p.m.visible) continue; p.m.position.set(p.x * (1 + q * 1.6) + Math.sin(p.t * 2 + p.x * 40) * .02 * q, q * rise * life, p.z * (1 + q)); p.m.scale.setScalar(size * (.35 + q * 1.5)); p.m.material.opacity = opacity * p.k * Math.sin(Math.min(1, q * 1.15) * PI); } } };
}
/** 完成謎題並登錄證物（同一瞬間寫入，離開或重新載入都不會遺失） */
export function award(api, id, ev, o = {}) { const first = api.solved(id); if (ev) G.story.addEvidence(ev, o); return first; }
/** 把證物拿到眼前細看 */
export function reveal(def, o = {}) { const v = G.inspect.show({ title: def.name, desc: def.desc, kind: def.kind || '', build: def.build, take: false, ...def.inspect, ...o }), b = v?.layer?.el.querySelector('[data-act=back] span'); if (b) b.textContent = o.label || '收好'; return v; }
/** 開啟舊版桌面機關。完成時立即登錄，稍後收起並呼叫 after() */
export function legacy(api, id, title, mount, { kind = id, ev, how, after, closed, delay = 1.2 } = {}) {
  const S = state(id), L = G.ui.instrument(kind, title, mount, { state: S.inst ||= {}, done: !!S.done, onClose: closed, onSolve: L => { award(api, id, ev, { how }); setTimeout(() => { L.close(); after?.(); }, delay * 1000); } });
  L?.el?.querySelector('[role="application"]')?.focus({ preventScroll: true }); // 按鍵由裡面的畫布接收，打開就要能用
  // Tab 在各個按鈕與零件之間移動焦點，整座機關只用鍵盤也能操作
  L?.on(window, 'keydown', e => { if (e.code !== 'Tab' || G.ui.top() !== L) return; e.preventDefault(); e.stopPropagation(); const F = [...L.el.querySelectorAll('.instrument-host button:not([disabled]),.instrument-host [tabindex="0"],.instrument-host input,.folio-head button')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'), i = F.indexOf(document.activeElement); if (F.length) F[(i + (e.shiftKey ? i < 0 ? 0 : -1 : 1) + F.length) % F.length].focus({ focusVisible: true }); }, true);
  return L;
}

/** 借用原版機關畫好的畫面：在畫面外掛載一次，取出符合 sel 的畫布 */
export function harvest(mount, id, st, sel) {
  if (!window[mount]) return []; const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-3000px;top:0;width:960px;height:600px;visibility:hidden'; document.body.append(d); let out = [];
  try { const off = window[mount](id, d, { state: st, save() { }, sfx() { }, tone() { }, solve() { } }); out = [...d.querySelectorAll(sel)].map(s => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c; }); off?.(); } catch (e) { console.error(e); } d.remove(); return out;
}
/** 平面鏡：真的映出房間。w×h 公尺，加在 parent 的局部 z=0 平面；遠離時停止更新 */
export function mirrorPane(parent, w, h, { tint = '#c3ccc8', px = 640, near = 5 } = {}) {
  const low = G.render.level === 'low', n = low ? px * .5 : px, rt = new THREE.WebGLRenderTarget(Math.round(n), Math.round(n * h / w), { type: THREE.HalfFloatType, samples: low ? 0 : 2 }), cam = new THREE.PerspectiveCamera(), TM = new THREE.Matrix4();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, tm: { value: TM }, tint: { value: new THREE.Color(tint) } }, vertexShader: 'uniform mat4 tm; varying vec4 q; varying vec2 vUv; void main(){ vUv=uv; q=tm*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec3 tint; varying vec4 q; varying vec2 vUv; void main(){ vec2 p=q.xy/q.w; vec3 c=texture2D(t,p).rgb*.6+texture2D(t,p+vec2(.0022,.0012)).rgb*.2+texture2D(t,p-vec2(.0022,.0012)).rgb*.2; vec2 e=min(vUv,1.-vUv); float a=smoothstep(0.,.07,min(e.x,e.y)); gl_FragColor=vec4(c*tint*(.62+.38*a)+vec3(.012,.014,.013),1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n }'.replace('1.); #', '1.);\n#') }));
  const P = new THREE.Plane(), N = new THREE.Vector3(), mp = new THREE.Vector3(), cp = new THREE.Vector3(), v = new THREE.Vector3(), l = new THREE.Vector3(), tg = new THREE.Vector3(), rm = new THREE.Matrix4(), cl = new THREE.Vector4(), q = new THREE.Vector4(); let skip = 0;
  m.onBeforeRender = (r, scene, camera) => {
    if (busy || !camera.isPerspectiveCamera || (camera !== G.camera && skip)) return; mp.setFromMatrixPosition(m.matrixWorld); cp.setFromMatrixPosition(camera.matrixWorld); rm.extractRotation(m.matrixWorld); N.set(0, 0, 1).applyMatrix4(rm); v.subVectors(mp, cp); if (v.dot(N) > 0) return; if (v.length() > near && (skip = (skip + 1) % 12)) return;
    v.reflect(N).negate().add(mp); rm.extractRotation(camera.matrixWorld); l.set(0, 0, -1).applyMatrix4(rm).add(cp); tg.subVectors(mp, l).reflect(N).negate().add(mp); cam.position.copy(v); cam.up.set(0, 1, 0).applyMatrix4(rm).reflect(N); cam.lookAt(tg); cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
    TM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(m.matrixWorld);
    P.setFromNormalAndCoplanarPoint(N, mp).applyMatrix4(cam.matrixWorldInverse); cl.set(P.normal.x, P.normal.y, P.normal.z, P.constant); const pm = cam.projectionMatrix.elements; q.set((Math.sign(cl.x) + pm[8]) / pm[0], (Math.sign(cl.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]); cl.multiplyScalar(2 / cl.dot(q)); pm[2] = cl.x; pm[6] = cl.y; pm[10] = cl.z + 1 - .002; pm[14] = cl.w;
    const old = r.getRenderTarget(), sh = r.shadowMap.autoUpdate; busy = true; m.visible = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.state.buffers.depth.setMask(true); if (!r.autoClear) r.clear(); r.render(scene, cam); r.setRenderTarget(old); r.shadowMap.autoUpdate = sh; m.visible = true; busy = false; const vp = camera.viewport; if (vp) r.state.viewport(vp);
  };
  m.castShadow = m.receiveShadow = false; (parent.obj || parent).add(m); return m;
}
let busy = false;
/** 特寫期間壓暗房間裡的其他燈：回傳 set(k, 環境光?)，k 為 0（原樣）– 1（全暗）；keep(e) 為真的燈不動 */
export function dimmer(zone, keep = () => false, floor = .03) {
  let held = null, last = 0;
  return (k, amb) => { if (Math.abs(k - last) < .02 && !(k === 0 && last) || !k && !held) return; last = k; if (!held) held = [...G.lights.emitters].filter(e => !keep(e) && e.zone === zone.id && e.level > .02).map(e => [e, e.level]); for (const [e, l] of held) { e.level = l * lerp(1, floor, k); G.lights.refresh(e); } const a = G.world.current?.ambient; if (amb && k) G.lights.setAmbient(...amb); else if (a) G.lights.setAmbient(a[0], a[1], a[2] * lerp(1, .3, k)); if (!k) held = null; };
}
