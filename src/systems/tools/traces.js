// 鑑識痕跡：紫外線螢光、指紋粉、血跡試劑、放大鏡小字、手電筒低角度的浮塵。
// 結果存 S.obj['tr:'+id]；刷到一半的粉存 S.obj['trm:'+id]。工具不對就什麼也看不到，也不提示。
import * as THREE from 'three';
import { G, clamp, damp, smooth, rng, hash } from '../../core/g.js';

export const LENS_LAYER = 5;                     // 只有放大鏡裡看得到的圖層
const N = 16, HEX = '0123456789abcdef', KIND_TOOL = { uv: '紫外線燈', print: '指紋採集組', blood: '血跡試劑', magnifier: '放大鏡', torch: '手電筒' };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** 預設指紋：逐點計算脊線——中央斗形、下方弓形，交界自然分岔；帶汗孔、磨損與按壓不均 */
export function drawPrint(c, w, h, seed = 7) {
  const r = rng(seed), P = Array.from({ length: 12 }, () => r() * 6.28), tilt = (r() - .5) * .5, cs = Math.cos(tilt), sn = Math.sin(tilt), spin = r() > .5 ? 1 : -1, N = 13 + r() * 2, sq = .82 + r() * .22, k = document.createElement('canvas'); k.width = Math.min(w, 420); k.height = Math.round(k.width * h / w); const x = k.getContext('2d'), im = x.createImageData(k.width, k.height), W = k.width, H = k.height, st = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, asp = Math.min(W, H);
  for (let py = 0, i = 3; py < H; py++) for (let px = 0; px < W; px++, i += 4) {
    const u0 = (px - W / 2) / asp * 2.1, v0 = (py - H / 2) / Math.max(asp, H * .78) * 2.1, e = Math.hypot(u0 / .84, v0 / 1.02); if (e > 1.06) continue; const u1 = u0 * cs + v0 * sn, v1 = -u0 * sn + v0 * cs, a = u1 + .055 * Math.sin(3.3 * v1 + P[0]) + .02 * Math.sin(8 * v1 + P[1]), b = v1 + .05 * Math.sin(2.9 * u1 + P[2]) + .018 * Math.sin(9 * u1 + P[3]);
    const q = b + .12, whorl = Math.hypot(a * 1.2, q * sq) + spin * Math.atan2(q, a) / 6.283 / N, arch = b * .92 + .34 * a * a + .02, m = st(.34, .86, b + .10 * Math.abs(a)), ph = whorl * (1 - m) + arch * m, wave = .5 + .5 * Math.sin(ph * N * 6.283), n1 = .5 + .25 * Math.sin(5.1 * a + P[4] + 2 * Math.sin(4.2 * b + P[5])) + .25 * Math.sin(7.3 * b + P[6] + 2 * Math.sin(3.7 * a + P[7])), press = .30 + .16 * n1;
    let al = st(press, press + .26, wave) * (1 - st(.80, 1.05, e + .10 * (n1 - .5))) * (.55 + .45 * n1); if (wave > .86 && ((px * 7 + py * 13) % 31) < 2) al *= .45; if (r() < .05) al *= .5; im.data[i - 3] = im.data[i - 2] = im.data[i - 1] = 255; im.data[i] = al * 255;
  }
  x.putImageData(im, 0, 0); x.globalCompositeOperation = 'destination-out'; x.strokeStyle = '#000'; for (let i = 0; i < 4; i++) { x.globalAlpha = .7; x.lineWidth = W * (.004 + r() * .007); const y = H * (.2 + r() * .6); x.beginPath(); x.moveTo(W * r() * .3, y); x.quadraticCurveTo(W / 2, y + (r() - .5) * H * .16, W * (.7 + r() * .3), y + (r() - .5) * H * .2); x.stroke(); }
  c.drawImage(k, 0, 0, w, h);
}
/** 預設血跡抹痕：擦拭過的弧形條紋、來不及擦掉的滴點 */
export function drawSmear(c, w, h, seed = 3) {
  const r = rng(seed); c.save(); c.lineCap = 'round'; const base = r() * 1.2 - .6;
  for (let k = 0; k < 5; k++) { const a = base + (r() - .5) * (k > 3 ? 2.4 : .9), L = w * (.26 + r() * .32), cx = w * (.36 + r() * .28), cy = h * (.32 + r() * .36), bend = (r() - .5) * h * .5, band = h * (.05 + r() * .13), dx = Math.cos(a), dy = Math.sin(a) * h / w * 1.3, nx = -dy, ny = dx; for (let i = 0; i < 40; i++) { const q = (r() + r() - 1) * band, s0 = -.5 + r() * .5, s1 = s0 + .25 + r() * .5; c.globalAlpha = .04 + r() * r() * .3; c.lineWidth = h * (.003 + r() * .016); c.beginPath(); for (let n = 0; n <= 10; n++) { const u = s0 + (s1 - s0) * n / 10, b = (u * u - .1) * bend; const x = cx + dx * L * u + nx * (q + b), y = cy + dy * L * u + ny * (q + b); n ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
  for (let i = 0; i < 9; i++) { const x = w * (.14 + r() * .72), y = h * (.14 + r() * .72), s = h * (.01 + r() * .028); c.globalAlpha = .55 + r() * .4; c.beginPath(); c.ellipse(x, y, s, s * (1 + r() * .5), r() * 3, 0, 7); c.fill(); for (let j = 0; j < 7; j++) { const a = r() * 6.3, d = s * (1.2 + r() * 2); c.globalAlpha = .4; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * .14, 0, 7); c.fill(); } }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { c.globalAlpha = r() * .5; c.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 2); } c.restore();
}
/** 預設鞋印 */
export function drawFoot(c, w, h) { c.save(); c.translate(w / 2, h / 2); const s = h / 2.15; c.scale(s, s); c.beginPath(); c.ellipse(.02, -.42, .30, .52, .06, 0, 7); c.fill(); c.beginPath(); c.ellipse(-.02, .66, .20, .27, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = .018; for (let i = -14; i < 16; i++) { c.beginPath(); c.moveTo(-.4, i * .065); c.lineTo(.4, i * .065 + .03); c.stroke(); } c.restore(); }

const GLOW_V = 'varying vec2 vU; varying vec3 vW,vN; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }';
const GLOW_F = `varying vec2 vU; varying vec3 vW,vN; uniform sampler2D ink,mask; uniform vec3 tint; uniform float uvk,tok,glow,dark,time; uniform vec3 bp,bd,tp,td; uniform vec2 bc,tc; uniform float bi,ti;
  void main(){ vec4 t=texture2D(ink,vU); if(t.a<.01) discard; vec3 n=normalize(vN), c=vec3(0.);
    if(uvk*bi>.001){ vec3 L=vW-bp; float d=length(L); L/=d; float b=smoothstep(bc.x,bc.y,dot(L,bd))*bi/(1.+d*d*.2); c+=tint*b*dark*dark*(.35+.65*abs(dot(n,L)))*2.; }
    if(glow>.001){ float m=texture2D(mask,vU).r; c+=vec3(.07,.36,1.)*glow*m*dark*(.88+.12*sin(time*5.+vU.x*21.+vU.y*13.))*2.1; }
    if(tok*ti>.001){ vec3 L=vW-tp; float d=length(L); L/=d; float b=smoothstep(tc.x,tc.y,dot(L,td))*ti/(1.+d*d*.12); float g=1.-abs(dot(n,L)); c+=vec3(.86,.80,.68)*b*smoothstep(.42,.93,g)*.42; }
    gl_FragColor=vec4(t.rgb*c*t.a,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function makeTraces(T) {
  const list = new Map(), near = [], v = new THREE.Vector3(), LP = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), S3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const shared = { bp: { value: new THREE.Vector3() }, bd: { value: new THREE.Vector3(0, 0, -1) }, bc: { value: new THREE.Vector2(.9, .96) }, bi: { value: 0 }, tp: { value: new THREE.Vector3() }, td: { value: new THREE.Vector3(0, 0, -1) }, tc: { value: new THREE.Vector2(.89, .95) }, ti: { value: 0 }, time: { value: 0 } };
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; let scanT = 0, powderTex = null, edgeTex = null;
  const S = id => G.state.S.obj['tr:' + id];

  /* —— 建立 —— */
  function add(zone, o) {
    if (list.has(o.id)) { console.warn('重複的痕跡 id：', o.id); return list.get(o.id); }
    const kinds = [].concat(o.kind || 'uv'), n = zone.node(o.at, o.rot || 0, { parent: o.parent, body: 'none' }), size = o.size || [.12, .08], seed = hash(o.id) % 9973 + 1;
    const t = { id: o.id, o, zone: zone.id, node: n, kinds, size, seed, hold: 0, glow: 0, dark: 1, k: 0, cover: 0, get found() { return S(o.id) === 1; }, pos: new THREE.Vector3(), normal: new THREE.Vector3() }; list.set(o.id, t);
    if (kinds.includes('print')) t.target = G.interact.add({ id: 'lift:' + o.id, node: n, zone: zone.id, assist: true, range: 1.5, inside: o.inside, box: { c: [0, 0, .016], half: [Math.max(.035, size[0] / 2 + .012), Math.max(.035, size[1] / 2 + .012), .03] }, label: o.liftLabel || '指印', verb: '用膠片採下', enabled: () => !t.found && !t.lifting && t.cover >= .58 && T.api.active === 'powder', use: () => lift(t) });
    if (o.boxes) n.boxes = o.boxes; n.done(); return t;
  }
  /* 第一次靠近時才畫貼圖、建網格 */
  function ensure(t) {
    if (t.ready) return; t.ready = true; const [sw, sh] = t.size, W = t.kinds.includes('print') ? 384 : 512, H = clamp(Math.round(W * sh / sw), 32, 1024), ink = canvas(W, H), c = ink.getContext('2d'); c.fillStyle = c.strokeStyle = '#fff';
    if (t.o.draw) t.o.draw(c, W, H); else if (t.kinds.includes('blood')) drawSmear(c, W, H, t.seed); else if (t.kinds.includes('torch')) drawFoot(c, W, H); else drawPrint(c, W, H, t.seed);
    t.ink = ink; t.tex = new THREE.CanvasTexture(ink); t.tex.colorSpace = THREE.SRGBColorSpace; t.tex.anisotropy = 4; const geo = new THREE.PlaneGeometry(sw, sh);
    const put = (m, layer) => { const x = new THREE.Mesh(geo, m); x.position.z = .0012; x.renderOrder = 3; if (layer) x.layers.set(layer); t.node.obj.add(x); return x; };
    if (t.kinds.some(k => k === 'uv' || k === 'blood' || k === 'torch')) {
      if (t.kinds.includes('blood')) { t.mask = canvas(N * 4, N * 4); t.maskTex = new THREE.CanvasTexture(t.mask); t.mctx = t.mask.getContext('2d', { willReadFrequently: true }); t.mctx.fillStyle = '#000'; t.mctx.fillRect(0, 0, N * 4, N * 4); }
      t.uni = { ...shared, ink: { value: t.tex }, mask: { value: t.maskTex || white }, tint: { value: new THREE.Color(t.o.color || '#9fd0ff') }, uvk: { value: t.kinds.includes('uv') ? 1 : 0 }, tok: { value: t.kinds.includes('torch') ? 1 : 0 }, glow: { value: 0 }, dark: { value: 1 } };
      t.gm = put(new THREE.ShaderMaterial({ uniforms: t.uni, vertexShader: GLOW_V, fragmentShader: GLOW_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }));
    }
    if (t.kinds.includes('magnifier')) t.lm = put(new THREE.MeshStandardMaterial({ map: t.tex, color: t.o.color || (t.kinds.length > 1 ? '#cfc6b0' : '#2a2018'), transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -3 }), LENS_LAYER);
    if (t.kinds.includes('print')) initPrint(t, put, W, H);
  }
  /* 指紋：粉末遮罩＋紋路合成在一張貼圖上；紋路在斜角時對比最高 */
  function initPrint(t, put, W, H) {
    t.mask = canvas(W >> 1, H >> 1); t.mctx = t.mask.getContext('2d'); t.out = canvas(W, H); t.tmp = canvas(W, H); t.small = canvas(N, N); t.sctx = t.small.getContext('2d', { willReadFrequently: true }); t.outTex = new THREE.CanvasTexture(t.out); t.outTex.colorSpace = THREE.SRGBColorSpace; t.outTex.anisotropy = 8;
    const i = canvas(N, N).getContext('2d', { willReadFrequently: true }); i.drawImage(t.ink, 0, 0, N, N); const d = i.getImageData(0, 0, N, N).data; t.need = []; for (let k = 0; k < N * N; k++) if (d[k * 4 + 3] > 24) t.need.push(k); if (!t.need.length) t.need = [...Array(N * N).keys()];
    const m = new THREE.MeshStandardMaterial({ map: t.outTex, transparent: true, depthWrite: false, roughness: .55, metalness: .25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float gz=1.-abs(dot(normalize(vViewPosition),normal)); float kk=smoothstep(.10,.62,gz); diffuseColor.a*=mix(.40,1.,kk); diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.46,.45,.43),.45),diffuseColor.rgb*1.12,kk); }'); }; m.customProgramCacheKey = () => 'powder'; t.pm = put(m);
    if (t.found) { t.mctx.globalAlpha = .55; t.mctx.fillStyle = '#fff'; blob(t.mctx, t.mask.width / 2, t.mask.height / 2, Math.max(t.mask.width, t.mask.height) * .62, 1); t.lifted = 1; } else { const s = G.state.S.obj['trm:' + t.id]; if (typeof s === 'string' && s.length === N * N) { const im = t.sctx.createImageData(N, N); for (let k = 0; k < N * N; k++) { im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = 255; im.data[k * 4 + 3] = HEX.indexOf(s[k]) * 17; } t.sctx.putImageData(im, 0, 0); t.mctx.imageSmoothingEnabled = true; t.mctx.drawImage(t.small, 0, 0, t.mask.width, t.mask.height); } }
    measure(t); compose(t);
  }
  const blob = (c, x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.55, `rgba(255,255,255,${a * .7})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  function measure(t) { t.sctx.clearRect(0, 0, N, N); t.sctx.drawImage(t.mask, 0, 0, N, N); const d = t.sctx.getImageData(0, 0, N, N).data; let s = 0; for (const k of t.need) s += Math.min(1, d[k * 4 + 3] / 175); t.cover = s / t.need.length; return d; }
  function compose(t) {
    const c = t.out.getContext('2d'), x = t.tmp.getContext('2d'), W = t.out.width, H = t.out.height, L = t.lifted || 0; powderTex ||= dust(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    c.globalAlpha = 1; c.drawImage(powderTex, 0, 0, W, H); c.globalCompositeOperation = 'destination-in'; c.drawImage(t.mask, 0, 0, W, H); edgeTex ||= edge(); c.drawImage(edgeTex, 0, 0, W, H);
    if (L) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = L * .8; c.fillRect(W * .06, H * .06, W * .88, H * .88); c.globalAlpha = 1; }
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(t.ink, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = t.o.color || '#a09a8c'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(t.mask, 0, 0, W, H); x.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 - L * .78; c.drawImage(t.tmp, 0, 0); c.globalAlpha = 1; t.outTex.needsUpdate = true;
  }
  function edge() { const c = canvas(128, 128), x = c.getContext('2d'), r = rng(31); x.filter = 'blur(7px)'; x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, k = 47 + r() * 8, q = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** .55; x.lineTo(64 + Math.cos(a) * k / q, 64 + Math.sin(a) * k / q); } x.fill(); return c; }
  function dust() { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = 'rgba(116,113,106,.20)'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const k = 90 + Math.random() * 90; x.fillStyle = `rgba(${k},${k - 2},${k - 7},${.08 + Math.random() * .26})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 1.6, 1 + Math.random() * 1.3); } return c; }

  /* —— 印花：抹在任何表面上的粉與試劑水漬，讓每一次操作都看得到痕跡 —— */
  function decals(count, tex, opt) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, ...opt }), count); m.count = 0; m.frustumCulled = false; m.renderOrder = 2; m.receiveShadow = true; T.scene.add(m); const rec = [], last = new THREE.Vector3(9e9, 0, 0); let i = 0;
    const set = (k, s) => { const r = rec[k]; S3.setScalar(Math.max(1e-4, r.s * s)); M.compose(r.p, r.q, S3); m.setMatrixAt(k, M); m.instanceMatrix.needsUpdate = true; };
    return { m, last, add(p, n, s, life) { q.setFromUnitVectors(Z, n); const r = { p: p.clone().addScaledVector(n, .0022 + (i % 7) * .0002), q: q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Z, Math.random() * 6.3)), s, t: 0, life }; rec[i] = r; set(i, 1); m.count = Math.max(m.count, i + 1); i = (i + 1) % count; last.copy(p); }, tick(dt) { for (let k = 0; k < rec.length; k++) { const r = rec[k]; if (!r || !r.life || r.dead) continue; r.t += dt; const f = (r.life - r.t) / 6; if (f < 1) { set(k, clamp(f, 0, 1)); if (f <= 0) r.dead = true; } } } }; }
  const smearTex = (() => { const c = canvas(128, 128), x = c.getContext('2d'), r = rng(12); for (let i = 0; i < 900; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 58 * (.6 + .4 * r()), k = 120 + r() * 60; x.fillStyle = `rgba(${k},${k - 2},${k - 8},${(1 - d / 62) * .32})`; x.fillRect(64 + Math.cos(a) * d, 64 + Math.sin(a) * d * .72, 2 + r() * 7, 1 + r() * 1.6); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const wetTex = (() => { const c = canvas(128, 128), x = c.getContext('2d'), r = rng(5); for (let i = 0; i < 120; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 56, s = .8 + r() * r() * 4.4; x.fillStyle = `rgba(28,34,36,${.28 + r() * .25})`; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, s, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const powder = decals(96, smearTex, { roughness: .8 }), wet = decals(24, wetTex, { roughness: .08, metalness: 0, opacity: .8 });

  /* —— 粒子：粉塵與噴霧 —— */
  const PN = 220, pp = new Float32Array(PN * 3), pa = new Float32Array(PN * 4), pv = new Float32Array(PN * 3), pl = new Float32Array(PN * 2), pg = new THREE.BufferGeometry(); let pi = 0, alive = 0; pp.fill(-999); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('data', new THREE.BufferAttribute(pa, 4));
  const points = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 700 }, col: { value: new THREE.Color(1, 1, 1) } }, vertexShader: 'attribute vec4 data; uniform float h; varying vec2 a; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); a=data.yz; gl_PointSize=clamp(data.x*h/-p.z,0.,90.); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec2 a; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=smoothstep(1.,.1,d)*a.x; if(k<.003) discard; gl_FragColor=vec4(vec3(a.y),k);\n#include <colorspace_fragment>\n}' })); points.frustumCulled = false; points.renderOrder = 7; T.scene.add(points); points.visible = false;
  function puff(p, dir, n, { speed = 1, spread = .3, size = .01, life = .6, alpha = .25, lum = .3 } = {}) { for (let i = 0; i < n; i++) { const k = pi, s = speed * (.5 + Math.random() * .7); pi = (pi + 1) % PN; pp.set([p.x, p.y, p.z], k * 3); pv.set([(dir.x + (Math.random() - .5) * spread) * s, (dir.y + (Math.random() - .5) * spread) * s, (dir.z + (Math.random() - .5) * spread) * s], k * 3); pa.set([size * (.6 + Math.random() * .9), alpha, lum * (.7 + Math.random() * .5), 0], k * 4); pl.set([life * (.6 + Math.random() * .8), alpha], k * 2); } alive = Math.max(alive, life * 1.5); points.visible = true; }
  function particles(dt) { if (alive <= 0) { points.visible = false; return; } alive -= dt; points.material.uniforms.h.value = G.render.r.domElement.height / (2 * Math.tan(G.camera.fov * Math.PI / 360)); for (let k = 0; k < PN; k++) { if (pp[k * 3 + 1] < -900) continue; const L = pl[k * 2]; pa[k * 4 + 3] += dt; const f = pa[k * 4 + 3] / L; if (f >= 1) { pp[k * 3 + 1] = -999; pa[k * 4 + 1] = 0; continue; } const d = Math.exp(-3.4 * dt); pv[k * 3] *= d; pv[k * 3 + 1] = pv[k * 3 + 1] * d - .32 * dt; pv[k * 3 + 2] *= d; for (let a = 0; a < 3; a++) pp[k * 3 + a] += pv[k * 3 + a] * dt; pa[k * 4 + 1] = pl[k * 2 + 1] * (1 - f) * Math.min(1, f * 8); pa[k * 4] *= 1 + dt * 1.6; } pg.attributes.position.needsUpdate = pg.attributes.data.needsUpdate = true; }

  /* —— 查詢 —— */
  const live = t => { if (!G.world.isVisible(t.zone)) return false; if (t.o.enabled && !t.o.enabled()) return false; if (t.o.inside) { const c = G.interact.openables.get(t.o.inside); if (c && (c.amount ?? 1) < .35) return false; } return true; };
  const locate = t => { t.node.obj.updateWorldMatrix(true, false); t.pos.setFromMatrixPosition(t.node.obj.matrixWorld); t.normal.set(0, 0, 1).transformDirection(t.node.obj.matrixWorld); };
  /** 射線打在痕跡平面上的局部座標；太遠或背面回傳 null */
  function onPlane(t, o, d, max) { const k = d.dot(t.normal); if (Math.abs(k) < .03) return null; const s = w.subVectors(t.pos, o).dot(t.normal) / k; if (s < .05 || s > max) return null; LP.copy(o).addScaledVector(d, s); return { s, p: t.node.obj.worldToLocal(LP) }; }
  const clear = (t, slack = .06) => !G.physics.blocked(G.player.ray.origin, w.copy(t.pos).addScaledVector(t.normal, .02), { slack, predicate: m => m.target !== t.target && !m.see && m.node !== t.node && m.node !== t.o.parent });

  const word = x => typeof x === 'function' ? x() : x, tell = t => { t.saidAt = shared.time.value; const s = word(t.o.desc) || word(t.o.label); if (s) G.ui.caption(s); };
  function reveal(t) {
    if (t.found) return; const o = t.o, again = !o.desc && [...list.values()].some(x => x !== t && x.found && x.zone === t.zone && word(x.o.label) === word(o.label)); G.state.obj('tr:' + t.id, 1); delete G.state.S.obj['trm:' + t.id]; if (!again) { G.audio?.sfx?.('clue'); tell(t); }      // 一整排同樣的鞋印，只說一次
    if (o.evidence) G.story.addEvidence(o.evidence, { where: G.world.zone(t.zone)?.name, how: KIND_TOOL[t.by || t.kinds[0]] }); if (o.item) G.story.giveItem(o.item); o.onReveal?.(t); G.bus.emit('trace', { id: t.id, kind: t.by || t.kinds[0] });
  }
  /* 用透明膠片採下指印 */
  function lift(t) {
    if (t.lifting || t.found) return; t.lifting = 1; const s = Math.max(t.size[0], t.size[1]) * 1.25, g = new THREE.Group(), film = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .8, 10, 1), new THREE.MeshStandardMaterial({ color: '#4a5552', transparent: true, opacity: .3, roughness: .3, side: THREE.DoubleSide, depthWrite: false })), ink = new THREE.Mesh(film.geometry, new THREE.MeshStandardMaterial({ map: t.tex, color: '#6a665e', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, roughness: 1 })); film.renderOrder = 4; ink.renderOrder = 5; ink.scale.set(t.size[0] / s, t.size[1] / (s * .8), 1); ink.position.z = .0004; g.add(film, ink); t.node.obj.add(g); G.audio?.sfx?.('paper', { at: t.pos, vol: .5 });
    let k = 0, peeled = false; const base = film.geometry.attributes.position.array.slice(), inkGeo = ink.geometry = film.geometry.clone();
    const bend = c => { for (const ge of [film.geometry, inkGeo]) { const p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + s / 2; p.setXYZ(i, c ? Math.sin(x * c) / c - s / 2 : base[i * 3], base[i * 3 + 1], c ? (1 - Math.cos(x * c)) / c : 0); } p.needsUpdate = true; } };
    G.interact.animate({ tick(dt) { k += dt; if (k < .42) { const f = smooth(k / .42); g.position.set(0, 0, .09 * (1 - f) + .003); bend((1 - f) * 5); } else if (k < .85) { g.position.z = .003; g.position.x = Math.sin((k - .42) * 22) * .0008; bend(0); if (!t.pressed) { t.pressed = true; G.audio?.sfx?.('brush', { at: t.pos, vol: .35 }); } }
      else { if (!peeled) { peeled = true; ink.material.opacity = .95; t.lifted = 1; compose(t); G.audio?.sfx?.('paper', { at: t.pos, vol: .8 }); } const f = smooth(clamp((k - .85) / .85, 0, 1)); bend(9 * Math.sin(Math.min(1, f * 1.5) * Math.PI)); g.updateWorldMatrix(true, false); v.copy(G.player.ray.origin).addScaledVector(G.player.ray.dir, .16).addScaledVector(w.set(0, -1, 0), .08); t.node.obj.worldToLocal(v); g.position.set(v.x * f, v.y * f, .003 + (v.z - .003) * f); g.scale.setScalar(1 - f * .55); film.material.opacity = .3 * (1 - Math.max(0, f - .8) * 5); ink.material.opacity = .95 * (1 - Math.max(0, f - .8) * 5); if (f >= 1) { g.removeFromParent(); film.geometry.dispose(); inkGeo.dispose(); film.material.dispose(); ink.material.dispose(); t.lifting = 0; t.by = 'print'; reveal(t); return false; } } return true; } });
  }

  const api = {
    list, add, shared, near, puff, reveal,
    get: id => list.get(id),
    /** 刷粉。回傳是否刷到表面 */
    brush(dt) {
      const { origin: o, dir: d } = G.player.ray, h = G.physics.ray(o, d, 1.35, { predicate: m => !m.player && !m.see }); let hit = false; api.bt = (api.bt || 0) + dt; const step = api.bt > .045; if (step) api.bt = 0;
      for (const t of near) { if (!t.kinds.includes('print') || t.found || t.lifting) continue; const c = onPlane(t, o, d, 1.35); if (!c || (h && c.s > h.dist + .07)) continue; const r = clamp(Math.max(...t.size) * .30, .012, .03), [sw, sh] = t.size; if (Math.abs(c.p.x) > sw / 2 + r || Math.abs(c.p.y) > sh / 2 + r) continue; hit = true; if (!step) continue; ensure(t);
        const mw = t.mask.width, mh = t.mask.height, px = r / sw * mw, x = (c.p.x / sw + .5) * mw, y = (.5 - c.p.y / sh) * mh; for (let i = 0; i < 4; i++) blob(t.mctx, x + (Math.random() - .5) * px * 1.1, y + (Math.random() - .5) * px, px * (.55 + Math.random() * .6), .085); const was = t.cover; measure(t); compose(t); t.dirty = true; if (was < .58 && t.cover >= .58) G.audio?.sfx?.('tick', { at: t.pos, vol: .5 }); }
      if (h && step) { if (!hit && !h.meta.node && h.point.distanceTo(powder.last) > .022) powder.add(h.point, h.normal, .055 + Math.random() * .03, 90); if (Math.random() < .5) { w.copy(h.normal).multiplyScalar(.35); w.y += .1; puff(h.point, w, 2, { speed: .35, spread: 1.6, size: .006, life: .9, alpha: .16, lum: T.lum }); } } return !!h || hit;
    },
    /** 存下刷到一半的粉 */
    settle() { for (const t of near) if (t.dirty) { t.dirty = false; const d = measure(t); let s = ''; for (let k = 0; k < N * N; k++) s += HEX[Math.round(d[k * 4 + 3] / 17)]; G.state.obj('trm:' + t.id, s); } },
    /** 噴一下試劑 */
    spray(from) {
      const { origin: o, dir: d } = G.player.ray, h = G.physics.ray(o, d, 2.2, { predicate: m => !m.player && !m.see }); puff(from, d, 34, { speed: 3.4, spread: .34, size: .012, life: .5, alpha: .14, lum: T.lum * 1.2 }); if (h && !h.meta.node) for (let i = 0; i < 2; i++) wet.add(v.copy(h.point).add(w.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).projectOnPlane(h.normal).multiplyScalar(.12 * h.dist)).clone(), h.normal, .16 + h.dist * .09, 16);
      for (const t of near) { if (!t.kinds.includes('blood')) continue; const c = onPlane(t, o, d, 2.2); if (!c || (h && c.s > h.dist + .14)) continue; const r = .07 + c.s * .11, [sw, sh] = t.size; if (Math.abs(c.p.x) > sw / 2 + r || Math.abs(c.p.y) > sh / 2 + r) continue; ensure(t); const m = N * 4; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.3, k = Math.random() * r; blob(t.mctx, ((c.p.x + Math.cos(a) * k * .8) / sw + .5) * m, (.5 - (c.p.y + Math.sin(a) * k * .8) / sh) * m, r / sw * m * .8, .5); } t.maskTex.needsUpdate = true; t.glow = Math.min(1, t.glow + .75); if (t.glow < .8) t.rise = Math.min(t.rise ?? 1, .15); }
    },
    /** 每影格更新 */
    update(dt) {
      shared.time.value += dt; particles(dt); wet.tick(dt); powder.tick(dt); const eye = G.player.ray.origin, dir = G.player.ray.dir, act = T.api.active, uv = shared.bi.value > .3, tor = shared.ti.value > .3; scanT -= dt;
      if (scanT < 0) { scanT = .25; near.length = 0; for (const t of list.values()) { if (!live(t)) { if (t.node.obj.visible && t.o.enabled) t.node.obj.visible = false; continue; } locate(t); t.node.obj.visible = true; const d2 = t.pos.distanceToSquared(eye); if (d2 < 42) { near.push(t); if (d2 < 20) ensure(t); if (t.kinds.includes('uv') || t.glow > 0) t.want = darkness(T.lux(w.copy(t.pos).addScaledVector(t.normal, .06), 'uv')); } } }
      for (const t of near) {
        if (!t.ready) continue; if (t.node.moving !== false) locate(t); t.dark = damp(t.dark, t.want ?? 1, 6, dt); v.subVectors(t.pos, eye); const dist = v.length(), ang = v.angleTo(dir), rad = Math.atan2(Math.max(...t.size) * .5, dist), face = Math.abs(v.dot(t.normal)) / Math.max(.01, dist); let ok = false;
        if (t.uni) {
          if (t.kinds.includes('blood')) { t.rise = Math.min(1, (t.rise ?? 1) + dt * 1.6); t.glow *= Math.exp(-dt * (t.o.decoy ? .55 : .042)); if (t.glow < .04) { if (t.glow > 0) { t.glow = 0; t.mctx.fillStyle = '#000'; t.mctx.fillRect(0, 0, N * 4, N * 4); t.maskTex.needsUpdate = true; } } t.uni.glow.value = smooth(t.rise) * t.glow * (t.o.decoy ? 1.5 : 1); if (t.glow * t.dark > .3 && t.rise > .6 && dist < 2.6 && ang < .3 + rad) { ok = true; t.by = 'blood'; } }
          t.uni.dark.value = t.dark; if (t.kinds.includes('uv') && uv && t.dark > .55 && dist < 3.4 && face > .1 && ang < .12 + rad * .7) { ok = true; t.by = 'uv'; } if (t.kinds.includes('torch') && tor && dist < 3.6 && face < .52 && ang < .16 + rad * .7) { ok = true; t.by = 'torch'; }
        }
        if (t.lm && T.lensUp > .9 && T.lensSharp && dist < 1.25 && ang < .10 + rad * .6) { ok = true; t.by = 'magnifier'; }
        if (ok && !t.found) { if (t.hold <= 0 && !clear(t)) continue; t.hold += dt; if (t.hold > (t.o.holdFor || 1)) { t.hold = 0; if (t.o.decoy) { if (!t.said) { t.said = true; if (t.o.label) G.ui.caption(t.o.label); t.o.onReveal?.(t); } } else reveal(t); } } else if (ok && t.o.desc && !t.o.decoy) { t.hold += dt; if (t.hold > 1.2) { t.hold = 0; if (shared.time.value - (t.saidAt ?? -99) > 14 && clear(t)) tell(t); } } else t.hold = Math.max(0, t.hold - dt * .7);
      }
      T.lensTrace = act === 'magnifier' ? near.find(t => t.by === 'magnifier' && t.hold > 0) : null;
    },
  };
  return api;
}
/** 亮度 → 螢光可見度：越亮越看不見 */
export const darkness = l => 1 - .94 * smooth((l - .55) / 1.75);
