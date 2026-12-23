// 檢視模式：把物品拿到眼前 360° 旋轉、拉近、翻面、拆解。物品以同一份 build() 重建，並可加上局部機構與隱藏痕跡。
import * as THREE from 'three';
import { G, clamp, damp, esc } from '../core/g.js';
import { Builder, Target } from '../world/builder.js';
import { ic, btn } from '../ui/ui.js';

/** 檢視物的可動零件；API 與世界節點相近 */
class Part extends Builder {
  constructor(parent, pos = [0, 0, 0], rot = 0) { super(null); this.obj = new THREE.Group(); this.target = new Target(this.obj); this.obj.position.set(...pos); if (Array.isArray(rot)) this.obj.rotation.set(...rot); else this.obj.rotation.y = rot; parent.add(this.obj); }
  child(pos, rot) { return new Part(this.obj, pos, rot); }
  done() { this.target.flush({ cast: true, receive: true }); return this; }
}
const TOOL_ICON = { magnifier: 'zoom', uv: 'uv', powder: 'print', luminol: 'drop' }, KIND = { uv: 'uv', print: 'powder', blood: 'luminol' };

export function makeInspect(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .01, 10), pivot = new THREE.Group(); cam.position.z = 1; scene.add(pivot, cam);
  const key = new THREE.SpotLight('#ffe2b4', 9, 6, .6, .7, 1.6), rim = new THREE.DirectionalLight('#7fb0c4', 1.1), fill = new THREE.HemisphereLight('#cfd8d6', '#4b3a28', .75), uv = new THREE.SpotLight('#5a35ff', 0, 5, .35, .8, 1.2);
  key.position.set(-.6, .9, 1.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0005; key.shadow.normalBias = .006; key.shadow.camera.near = .2; rim.position.set(1, .5, -1); uv.position.set(.1, .1, 1); scene.add(key, key.target, rim, fill, uv, uv.target);
  // 物品背後的暗幕：低畫質沒有景深模糊，全靠它把背景壓下去
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,.99999,1.); }', fragmentShader: 'varying vec2 p; uniform float k; void main(){ gl_FragColor=vec4(.016,.030,.034,k*(.62+.38*smoothstep(.2,1.25,length(p)))); }' })); veil.frustumCulled = false; veil.renderOrder = -1; scene.add(veil);
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(), q = new THREE.Quaternion(), v = new THREE.Vector3(); let cur = null; const thumbs = new Map();

  const api = {
    scene, cam, get active() { return !!cur; }, get current() { return cur; },
    /** opts: {title, kind, desc, build(B), setup(view), parts:[{id,at,size,rot,label,verb,use(view),enabled(view)}], traces:[{id,kind,at,rot,size,draw,color,evidence,label,onReveal}],
     *  rot:[x,y,z], zoom, take:true, takeLabel, onAccept, onClose(took), onKey, evidence, hint} */
    show(o) {
      if (cur) api.close(false);
      const view = cur = { o, spots: [], traces: [], vx: 0, vy: 0, zoom: o.zoom || 1, goal: o.zoom || 1, panX: 0, panY: 0, tool: null, took: false, t: 0 };
      const group = view.group = new THREE.Group(); pivot.clear(); pivot.add(group); pivot.quaternion.setFromEuler(new THREE.Euler(...(o.rot || [.25, -.35, 0])));
      const root = view.root = new Part(group); o.build?.(root); root.done();
      Object.assign(view, {
        /** 在檢視物上新增可動零件，回傳含 obj 的建造器 */
        part: (pos, rot, build) => { const p = root.child(pos, rot); build?.(p); p.done(); return p; },
        spot: s => { const g = new THREE.Mesh(new THREE.BoxGeometry(...(s.size || [.05, .05, .05])), new THREE.MeshBasicMaterial({ visible: false })); g.position.set(...s.at); if (s.rot) g.rotation.set(...(Array.isArray(s.rot) ? s.rot : [0, s.rot, 0])); (s.parent?.obj || group).add(g); s.mesh = g; g.userData.spot = s; view.spots.push(s); return s; },
        animate: fn => { view.anims ||= new Set(); view.anims.add(fn); }, text: t => { L.el.querySelector('.i-title p').textContent = t; }, title: t => { L.el.querySelector('.i-title h2').textContent = t; }, rebuild: fn => { root.obj.traverse(x => { if (x.isMesh) x.geometry.dispose(); }); root.obj.clear(); fn(root); root.done(); fit(); },
        face: (x, y, z = 0) => { view.turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); }, close: () => L.close(), accept, addTrace,
      });
      const fit = () => { const b = new THREE.Box3().setFromObject(root.obj), s = b.getSize(v).length() || .2, c = b.getCenter(new THREE.Vector3()); view.size = s; if (!view.fitted) { view.fitted = true; group.position.copy(c).negate(); } view.dist = s / (2 * Math.tan(cam.fov * Math.PI / 360)) + .02; };
      fit();
      for (const s of o.parts || []) view.spot({ ...s });
      function addTrace(t) {
        const cv = document.createElement('canvas'), W = 512, H = Math.max(32, Math.round(512 * t.size[1] / t.size[0])); cv.width = W; cv.height = H; t.draw(cv.getContext('2d'), W, H);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: new THREE.Color(t.color || { uv: '#9fd0ff', print: '#d8d2c0', blood: '#63b8ff' }[t.kind]).multiplyScalar(t.kind === 'print' ? 1 : 1.5), blending: t.kind === 'print' ? THREE.NormalBlending : THREE.AdditiveBlending });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...t.size), mat); mesh.position.set(...t.at); if (t.rot) mesh.rotation.set(...(Array.isArray(t.rot) ? t.rot : [0, t.rot, 0])); (t.parent?.obj || group).add(mesh); view.traces.push({ t, mesh, k: G.state.S.obj['tr:' + t.id] ? (t.kind === 'uv' ? 0 : 1) : 0, found: !!G.state.S.obj['tr:' + t.id] });
      }
      for (const t of o.traces || []) addTrace(t);
      const tools = Object.entries(TOOL_ICON).filter(([k]) => G.story.hasTool(k));
      const L = view.layer = G.ui.layer({ id: 'inspect', cls: 'inspect', bare: true, sound: false, html: `<div class="i-title"><small>${esc(o.kind || '')}</small><h2>${esc(o.title || '')}</h2><p>${esc(o.desc || '')}</p></div><div class="i-spot"></div><div class="i-bar"><div class="i-tools">${tools.map(([k, i]) => `<button type="button" class="ib" data-tool="${k}" title="${G.story.TOOLS[k].name}" aria-label="${G.story.TOOLS[k].name}">${ic(i, 20)}</button>`).join('')}</div><div class="row">${btn('back', o.take === false || !o.onAccept ? '放回' : '放回原處', 'undo', 'quiet')}${o.onAccept && o.take !== false ? btn('take', o.takeLabel || '收下', 'check', 'primary') : ''}</div><div class="i-hint">${o.hint || '拖曳旋轉　滾輪拉近　R 翻面　右鍵平移'}</div></div>`,
        actions: { back: () => L.close(), take: () => accept() }, onKey: (a, e) => { if (o.onKey?.(a, view)) return true; if (a === 'rotate') { flip(); return true; } if (a === 'use' || a === 'enter') { if (o.onAccept && o.take !== false) accept(); else L.close(); return true; } const tk = { tool1: 'magnifier', tool3: 'uv', tool4: 'powder', tool5: 'luminol' }[a]; if (tk) { setTool(tk); return true; } if (['left', 'right', 'forward', 'back'].includes(a)) { spin(a === 'left' ? -.35 : a === 'right' ? .35 : 0, a === 'forward' ? -.35 : a === 'back' ? .35 : 0); return true; } },
        onClose: () => { const c = cur; cur = null; pivot.clear(); uv.intensity = 0; renderer.grade.blur = 0; o.onClose?.(c.took); G.bus.emit('inspectend', { o, took: c.took }); } });
      const spotEl = L.el.querySelector('.i-spot');
      function accept() { if (view.took) return; view.took = true; G.audio?.sfx?.('pickup'); o.onAccept?.(); L.close(); }
      function setTool(k) { if (!G.story.hasTool(k)) return; view.tool = view.tool === k ? null : k; for (const b of L.el.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === view.tool); G.audio?.sfx?.('switch', { vol: .5 }); }
      function flip() { q.setFromAxisAngle(v.set(0, 1, 0), Math.PI); view.turn = pivot.quaternion.clone().premultiply(q); G.audio?.sfx?.('paper', { vol: .5 }); }
      const spin = (dx, dy) => { q.setFromAxisAngle(v.set(0, 1, 0), dx); pivot.quaternion.premultiply(q); q.setFromAxisAngle(v.set(1, 0, 0), dy); pivot.quaternion.premultiply(q); view.turn = null; };
      let drag = null, moved = 0; const at = e => { m.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); };
      const pick = () => { ray.setFromCamera(m, cam); const live = view.spots.filter(s => (!s.enabled || s.enabled(view)) && s.mesh.parent); if (!live.length) return null; const h = ray.intersectObjects(live.map(s => s.mesh), false)[0]; if (!h) return null; const solid = ray.intersectObject(view.root.obj, true).find(x => x.object.visible && !x.object.userData.spot); if (solid && solid.distance < h.distance - view.size * .08) return null; return h.object.userData.spot; };
      L.on(L.el, 'pointerdown', e => { if (e.target.closest('button')) return; at(e); drag = { x: e.clientX, y: e.clientY, b: e.button, spot: e.button === 0 ? pick() : null }; moved = 0; L.el.setPointerCapture(e.pointerId); });
      L.on(L.el, 'pointermove', e => { at(e); if (!drag) { const s = view.hover = pick(); L.el.classList.toggle('hot', !!s); spotEl.classList.toggle('show', !!s); if (s) { spotEl.textContent = (typeof s.verb === 'function' ? s.verb(view) : s.verb || '查看') + '　' + (typeof s.label === 'function' ? s.label(view) : s.label || ''); spotEl.style.left = e.clientX + 'px'; spotEl.style.top = e.clientY + 'px'; } return; }
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
        if (drag.spot?.drag) { drag.spot.drag(dx, dy, view); return; } if (view.tool === 'powder' && drag.b === 0) { brush(); return; } if (view.tool === 'luminol' && drag.b === 0) { brush(); return; }
        if (moved < 4) return; L.el.classList.add('dragging'); if (drag.b === 2) { view.panX = clamp(view.panX + dx / innerHeight * view.size, -view.size * .5, view.size * .5); view.panY = clamp(view.panY - dy / innerHeight * view.size, -view.size * .5, view.size * .5); return; } spin(dx * .009, dy * .009); view.vx = dx * .009; view.vy = dy * .009; });
      L.on(L.el, 'pointerup', e => { const d = drag; drag = null; L.el.classList.remove('dragging'); if (d && moved < 6 && d.b === 0) { const s = d.spot; if (s?.use) { G.audio?.sfx?.('tick', { vol: .5 }); s.use(view, s); } else if (view.tool === 'powder' || view.tool === 'luminol') brush(true); } if (d?.spot?.end) d.spot.end(view); });
      L.on(L.el, 'wheel', e => { e.preventDefault(); view.goal = clamp(view.goal * (e.deltaY > 0 ? .88 : 1.14), .6, 6); }, { passive: false }); L.on(L.el, 'contextmenu', e => e.preventDefault());
      const brush = big => { ray.setFromCamera(m, cam); const kind = view.tool === 'powder' ? 'print' : 'blood'; for (const T of view.traces) { if (T.t.kind !== kind) continue; const h = ray.intersectObject(T.mesh, false)[0]; if (h) { T.k = Math.min(1, T.k + (big ? .25 : .035)); if (T.k > .9) reveal(T); } } if (!view.bt || performance.now() - view.bt > 160) { view.bt = performance.now(); G.audio?.sfx?.(view.tool === 'powder' ? 'brush' : 'spray', { vol: .4 }); } };
      view.reveal = reveal; o.setup?.(view); G.audio?.sfx?.('paper', { vol: .15 }); G.bus.emit('inspect', { o }); return view;
      function reveal(T) { if (T.found) return; T.found = true; G.state.obj('tr:' + T.t.id, 1); G.audio?.sfx?.('clue'); if (T.t.label) G.ui.caption(T.t.label); if (T.t.evidence) G.story.addEvidence(T.t.evidence, { how: G.story.TOOLS[KIND[T.t.kind]].name }); T.t.onReveal?.(view); G.bus.emit('trace', { id: T.t.id, kind: T.t.kind }); }
    },
    close() { cur?.layer.close(); },
    /** 以 build(B) 算出一張透明底縮圖（PNG data URL）。key 相同者只算一次 */
    thumb(key, build, { w = 240, h = 180, rot = [.35, -.5, 0], zoom = 1 } = {}) {
      if (thumbs.has(key)) return thumbs.get(key); const g = new THREE.Group(), p = new Part(g); try { build(p); } catch (e) { console.error('縮圖', key, e); return ''; } p.done();
      const ts = thumbs.scene ||= (() => { const s = new THREE.Scene(), k = new THREE.DirectionalLight('#ffe6c0', 3.2), f = new THREE.HemisphereLight('#dfe8e6', '#5a4a38', 1.5); k.position.set(-1, 1.4, 1.6); s.add(k, f); return s; })(), tc = new THREE.PerspectiveCamera(28, w / h, .01, 50), b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), R = Math.max(.01, b.getSize(new THREE.Vector3()).length() / 2), o = new THREE.Group(); g.position.copy(c).negate(); o.rotation.set(...rot); o.add(g); ts.add(o); o.updateMatrixWorld(true); const e = new THREE.Box3().setFromObject(o, true), tn = Math.tan(14 * Math.PI / 180), fit = Math.max(e.max.y, -e.min.y, Math.max(e.max.x, -e.min.x) * h / w) / tn * 1.05 + Math.max(0, e.max.z) * .5;      // 直立的長物不要被裁掉
      tc.position.z = Math.max(R / Math.sin(14 * Math.PI / 180) * .82, fit) / zoom; tc.updateMatrixWorld(); ts.environment = G.scene.environment; ts.environmentIntensity = .8;
      const r = renderer.r, rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace }), px = new Uint8Array(w * h * 4), col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(), sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); r.render(ts, tc); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); r.setClearColor(col, al); r.shadowMap.autoUpdate = sh; rt.dispose(); ts.remove(o); o.traverse(m => { if (m.isMesh) m.geometry.dispose(); });
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); const url = cv.toDataURL(); thumbs.set(key, url); return url;
    },
    update(dt) {
      if (!cur) return; const w = cur; w.t += dt; renderer.grade.blur = damp(renderer.grade.blur, 1, 9, dt);
      if (w.anims) for (const a of [...w.anims]) if (a(dt) === false) w.anims.delete(a);
      if (w.turn) { pivot.quaternion.slerp(w.turn, 1 - Math.exp(-9 * dt)); if (pivot.quaternion.angleTo(w.turn) < .01) w.turn = null; } else if (Math.abs(w.vx) + Math.abs(w.vy) > .0004) { w.vx *= Math.exp(-6 * dt); w.vy *= Math.exp(-6 * dt); }
      w.zoom = damp(w.zoom, w.goal, 10, dt); const d = w.dist / w.zoom * (1 + .25 * Math.exp(-w.t * 7)); veil.material.uniforms.k.value = (renderer.post ? .38 : .84) * (1 - Math.exp(-w.t * 9)); cam.position.set(-w.panX, -w.panY - w.size * .05 / w.zoom, d + w.size * .1); cam.aspect = innerWidth / innerHeight; cam.near = Math.max(.002, d * .05); cam.far = d * 6 + 2; cam.updateProjectionMatrix();
      const s = Math.max(.12, w.size), U = w.tool === 'uv'; key.position.set(-.8 * s, 1.2 * s, 1.6 * s); key.distance = s * 9; key.intensity = damp(key.intensity, (U ? .12 : 7.5) * Math.pow(s * 2.2, 1.6), 8, dt); fill.intensity = damp(fill.intensity, U ? .07 : .8, 8, dt); rim.intensity = damp(rim.intensity, U ? .1 : 1.2, 8, dt);
      ray.setFromCamera(m, cam); uv.position.copy(cam.position); uv.target.position.copy(cam.position).addScaledVector(ray.ray.direction, d); uv.target.updateMatrixWorld(); uv.distance = s * 9; uv.intensity = damp(uv.intensity, U ? 2.6 * Math.pow(s * 2.2, 1.4) : 0, 10, dt);
      const dir = ray.ray.direction; for (const T of w.traces) { const mt = T.mesh.material; if (T.t.kind === 'uv') { T.mesh.getWorldPosition(v); const n = v.clone().sub(cam.position).normalize(), a = n.angleTo(dir), face = T.mesh.getWorldDirection(new THREE.Vector3()).dot(n); const k = U && face < -.15 ? Math.exp(-Math.pow(a / .16, 2)) : 0; mt.opacity = damp(mt.opacity, k, 9, dt); if (k > .72) { T.k += dt; if (T.k > .55) w.reveal(T); } } else mt.opacity = damp(mt.opacity, T.k * (T.t.kind === 'blood' ? .95 : .85), 8, dt); }
    },
    render(r) { if (!cur) return; const a = r.autoClear, tm = r.toneMapping; r.autoClear = false; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.clearDepth(); scene.environment = G.scene.environment; scene.environmentIntensity = .7; r.render(scene, cam); r.autoClear = a; r.toneMapping = tm; },
  };
  return api;
}
