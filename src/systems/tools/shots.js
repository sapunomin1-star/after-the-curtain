// 底片：把場景真的拍成黑白照片。
// film：HDR 場景 → 測光 → 黑白曲線、顆粒、暗角 → canvas；renderShot：暫時佈置過去的某一刻，拍完立刻復原。
import * as THREE from 'three';
import { FullScreenQuad } from 'three-addons';
import { G, clamp, rng } from '../../core/g.js';
import { PHOTO } from '../../world/layout.js';
import { ownMat, pictureMat, mat } from '../../engine/materials.js';
import { VM, limb } from './models.js';

const VERT = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const pass = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function makeFilm(T) {
  const meterRT = new THREE.WebGLRenderTarget(24, 16, { depthBuffer: false }), meterPx = new Uint8Array(24 * 16 * 4), res = new THREE.Vector2();
  const pMeter = pass({ t: { value: null } }, `varying vec2 v; uniform sampler2D t; void main(){ float s=0.; for(int x=0;x<4;x++)for(int y=0;y<4;y++){ float l=dot(texture2D(t,v+(vec2(float(x),float(y))-1.5)/vec2(96.,64.)).rgb,vec3(.26,.66,.08)); s+=log2(max(l,1e-4)); } s=clamp((s/16.+13.)/20.,0.,1.); gl_FragColor=vec4(s,s,s,1.); }`);
  const pFilm = pass({ t: { value: null }, ex: { value: 1 }, grain: { value: .1 }, seed: { value: 0 }, vig: { value: .5 }, blur: { value: 0 }, asp: { value: 1.5 }, mono: { value: 1 }, res: { value: res }, gs: { value: 1 }, con: { value: 1 } }, `varying vec2 v; uniform sampler2D t; uniform float ex,grain,seed,vig,blur,asp,mono,gs,con; uniform vec2 res;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
    vec3 s(vec2 u){ return min(texture2D(t,u).rgb,vec3(60.)); }
    void main(){ vec3 c=vec3(0.); float w=0.; float r0=.0009+blur*.02;
      for(int i=0;i<14;i++){ float a=float(i)*2.4, r=sqrt(float(i)/14.)*r0; c+=s(v+vec2(cos(a),sin(a)*asp)*r); w+=1.; } c/=w;
      vec3 hal=vec3(0.); for(int i=0;i<16;i++){ float a=float(i)*2.4, r=.004+sqrt(float(i)/16.)*.026; hal+=max(s(v+vec2(cos(a),sin(a)*asp)*r)*ex-1.6,0.); } c=c*ex+hal/16.*.22;
      vec2 q=v-.5; c*=1.-vig*smoothstep(.06,.62,dot(q,q)*1.35);
      vec3 k=mix(c,vec3(dot(c,vec3(.24,.66,.10))),mono);
      k=1.-exp(-k*1.25); k=pow(k,vec3(1./2.05)); k=mix(k,k*k*(3.-2.*k),.42*con);
      vec2 g=v*res/gs; float gr=(n(g*.92+seed)+h(floor(g)+seed*3.1)*.6-.8); float l=dot(k,vec3(.333)); k+=gr*grain*(.35+1.3*l*(1.-l)*2.+(1.-l)*.18);
      k=.035+k*.945; k*=mix(vec3(1.),vec3(1.015,.992,.945),mono); gl_FragColor=vec4(clamp(k,0.,1.),1.); }`);
  const targets = new Map(), rt = (w, h, hdr) => { const k = w + 'x' + h + hdr; if (!targets.has(k)) targets.set(k, new THREE.WebGLRenderTarget(w, h, hdr ? { type: THREE.HalfFloatType, samples: 4 } : { depthBuffer: false })); return targets.get(k); };
  const run = (r, quad, target) => { r.setRenderTarget(target); quad.render(r); };
  /** 以 cam 拍一張 w×h 的照片。gain：[最小,最大] 自動曝光範圍；ex 直接指定曝光。out 可重用 canvas */
  return {
    expose(cam, w, h, { mono = 1, grain = .13, gain = [.35, 5], key = .2, ex = 0, vig = .55, blur = 0, ss = 1.5, seed = Math.random() * 99, gs = 1, con = 1, keepRig, once } = {}) {
      const r = G.render.r, was = { tm: r.toneMapping, t: r.getRenderTarget(), rig: T.rig.visible, ac: r.autoClear }; T.rig.visible = !!keepRig; T.busy = true; const W = Math.round(w * ss), H = Math.round(h * ss), hdr = rt(W, H, true), out = rt(w, h, false); let info = { gain: 1, level: 0 };
      try {
        r.toneMapping = THREE.NoToneMapping; r.autoClear = true; r.setRenderTarget(hdr); r.clear(); r.render(G.scene, cam); r.autoClear = true;
        pMeter.material.uniforms.t.value = hdr.texture; run(r, pMeter, meterRT); r.readRenderTargetPixels(meterRT, 0, 0, 24, 16, meterPx); let s = 0, ws = 0, peak = 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) { const l = 2 ** (meterPx[(y * 24 + x) * 4] / 255 * 20 - 13), k = 1.4 - Math.hypot((x - 11.5) / 12, (y - 7.5) / 8) * .8; s += l * k; ws += k; peak = Math.max(peak, l); } s /= ws; info.level = s; info.gain = ex || clamp(key / Math.max(s, 1e-4), gain[0], gain[1]);
        const u = pFilm.material.uniforms; u.t.value = hdr.texture; u.ex.value = info.gain; u.grain.value = grain * (1 + .16 * Math.log2(Math.max(1, info.gain))); u.seed.value = seed; u.vig.value = vig; u.blur.value = blur; u.asp.value = w / h; u.mono.value = mono; u.gs.value = gs; u.con.value = con; res.set(w, h); run(r, pFilm, out);
        const px = new Uint8ClampedArray(w * h * 4); r.readRenderTargetPixels(out, 0, 0, w, h, px); const c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return { canvas: c, ...info };
      } finally { r.setRenderTarget(was.t); r.toneMapping = was.tm; r.autoClear = was.ac; T.rig.visible = was.rig; T.busy = false; if (once) for (const [k, x] of [...targets]) if (x === hdr || x === out) { x.dispose(); targets.delete(k); } }
    },
  };
}

/* 人偶模組尚未載入時的替身：遠看像個人的剪影，有外套、頭髮與手上的東西 */
function standin(o) {
  const g = new THREE.Group(), m = new VM(g), man = o.id !== 'man' && o.id !== 'shen' && o.id !== 'ye', coat = ['fabric', { color: man ? '#2b2d33' : '#d9cdb2' }], skin = ['plain', { color: '#d8b394', rough: .7 }], hair = ['plain', { color: '#17120f', rough: .6 }], put = (p, r, k) => m.geom(limb(p, r, { seg: 12 }), k, { uv: 1 });
  if (man) { put([[-.09, .02, 0], [-.10, .5, 0], [-.08, .92, 0]], [.07, .075, .09], coat); put([[.09, .02, 0], [.10, .5, 0], [.08, .92, 0]], [.07, .075, .09], coat); m.lathe({ seg: 20, scale: 1, points: [[.17, .86], [.19, 1.0], [.205, 1.25], [.215, 1.42], [.12, 1.52], [.06, 1.55]], mat: coat }); } else { put([[-.05, .02, .03], [-.05, .45, 0]], [.035, .05], skin); put([[.06, .02, -.06], [.05, .45, 0]], [.035, .05], skin); m.lathe({ seg: 24, points: [[.24, .42], [.235, .5], [.165, .98], [.15, 1.05], [.175, 1.28], [.17, 1.38], [.09, 1.45], [.05, 1.48]], mat: coat }); }
  const y = man ? 1.66 : 1.58; put([[0, y - .16, 0], [0, y - .1, 0]], [.05, .05], skin); m.sphere({ c: [0, y, 0], r: .1, scale: [.86, 1.12, .96], seg: 18, mat: skin }); m.sphere({ c: [0, y + .025, -.02], r: .112, scale: man ? [.9, 1, 1] : [1.02, 1.12, 1.05], seg: 18, mat: hair });
  const s = man ? 1.42 : 1.36; put([[-.2, s, 0], [-.27, s - .28, -.02], [-.24, s - .52, .05]], [.055, .048, .034], coat); const lift = o.hold === 'reel_white' || o.pose === 'hold'; put(lift ? [[.2, s, 0], [.27, s - .26, .06], [.16, s - .16, .27]] : [[.2, s, 0], [.27, s - .28, 0], [.27, s - .56, .04]], [.055, .048, .034], coat);
  if (o.hold === 'tin') { m.cyl({ c: [.31, s - .74, .06], r: .13, h: .07, axis: 'x', seg: 28, mat: ['metal', { color: '#cfc9b4', rough: .35 }] }); m.sphere({ c: [.27, s - .6, .045], r: .04, mat: skin }); } if (o.hold?.startsWith('reel')) { const w = ['plain', { color: o.hold === 'reel_white' ? '#f1ede0' : '#141414', rough: .5 }], a = m.at([.12, s - .14, .34], [Math.PI / 2, 0, 0]); a.torus({ c: [0, 0, 0], r: .125, t: .012, rot: [Math.PI / 2, 0, 0], steps: 36, mat: w }); a.cyl({ c: [0, 0, 0], r: .04, h: .02, seg: 20, mat: w }); for (let i = 0; i < 3; i++) a.box({ c: [Math.cos(i * 2.09) * .08, 0, Math.sin(i * 2.09) * .08], size: [.1, .012, .05], rot: -i * 2.09, mat: w }); m.sphere({ c: [.16, s - .16, .29], r: .04, mat: skin }); }
  m.done(); return g;
}
/* 區域尚未蓋好時（單獨測試模組）的簡單實景：濕巷、磚牆、亮窗、雨棚 */
/* 高啟明手上那只片盤：白色、三孔。照片是關鍵證物，盤面固定朝向鏡頭 */
function whiteReel() {
  const g = new THREE.Group(), b = new VM(g), sh = new THREE.Shape(); sh.absarc(0, 0, .150, 0, Math.PI * 2); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3, h = new THREE.Path(); h.absarc(Math.cos(a) * .082, Math.sin(a) * .082, .040, 0, Math.PI * 2, true); sh.holes.push(h); } const c = new THREE.Path(); c.absarc(0, 0, .013, 0, Math.PI * 2, true); sh.holes.push(c);
  for (const z of [-.013, .011]) b.geom(new THREE.ExtrudeGeometry(sh, { depth: .002, bevelEnabled: false, curveSegments: 28 }), ['plain', { color: '#efece2', rough: .5 }], { c: [0, 0, z] }); b.cyl({ c: [0, 0, 0], r: .132, h: .020, axis: 'z', seg: 40, mat: ['plain', { color: '#17110d', rough: .6 }] }); b.done(); return g;
}
function backdrop() {
  const g = new THREE.Group(), b = new VM(g); b.box({ c: [17.5, -.1, -31], size: [7, .2, 50], mat: ['asphalt', { rough: .35 }] }); b.box({ c: [13, 5, -42], size: [2, 10, 28], mat: 'brick' }); b.box({ c: [13, 2.75, -17.5], size: [2, 5.5, 21], mat: 'brick' }); b.box({ c: [13, 8.55, -17.5], size: [2, 2.7, 21], mat: 'brick' }); b.box({ c: [13, 6.35, -22.6], size: [2, 1.7, 10.8], mat: 'brick' }); b.box({ c: [13, 6.35, -11.5], size: [2, 1.7, 9], mat: 'brick' }); b.box({ c: [12.05, 6.35, -16.5], size: [.1, 1.8, 2.2], mat: ['plaster', { color: '#d8c79a' }] }); b.box({ c: [19, 3.2, -19], size: [4, .05, 22], rot: [0, 0, .149], mat: ['metal', { color: '#5f686a' }] }); b.box({ c: [24, 3.6, -17], size: [6, 7.2, 20], mat: 'concrete' }); b.box({ c: [21.1, 7.5, -17], size: [.2, .6, 20], mat: 'brick' }); b.box({ c: [14.03, 1.1, -33], size: [.1, 2.2, 1.1], mat: ['metal', { color: '#3c4a47' }] }); b.box({ c: [17.5, 5, -56], size: [9, 10, .3], mat: 'brick' }); b.done(); return g;
}

export function makeShots(T) {
  const cache = new Map(), mats = new Map(), v = new THREE.Vector3(); let raw = null;
  const copyLight = l => ({ p: l.position.clone(), c: l.color.clone(), i: l.intensity, d: l.distance, a: l.angle, n: l.penumbra, t: l.target?.position.clone(), u: { ...l.userData } });
  const putLight = (l, s) => { l.position.copy(s.p); l.color.copy(s.c); l.intensity = s.i; l.distance = s.d; if (l.isSpotLight) { l.angle = s.a; l.penumbra = s.n; l.target.position.copy(s.t); l.target.updateMatrixWorld(); } l.userData = s.u; };
  /** 在真實場景裡拍一張「過去的照片」。回傳 canvas。
   *  { pos, look, fov, w, h, figures:[{id, at, yaw, pose, hold}], time, mono, crop:[x0,y0,x1,y1], zone, zones, lights:[{pos,color,intensity,distance}], fill:{pos,look,color,intensity,angle}, hideNpcs, props(group) } */
  function renderShot(o) {
    const w = o.w || 720, h = o.h || 480, S = G.state.S, W = G.world, L = G.lights, X = G.weather, cam = new THREE.PerspectiveCamera(o.fov || 50, w / h, .08, 220); cam.position.set(...o.pos); cam.lookAt(...o.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const all = [...L.pool, ...L.spots, L.torch, T.aux], save = { time: S.time, cur: W.current, vis: W.visible, groups: [...W.zones.values()].map(z => [z, z.group.visible]), fogC: G.scene.fog.color.clone(), fogD: G.scene.fog.density, amb: [L.ambient.sky.clone(), L.ambient.ground.clone(), L.ambient.i], hemi: [L.hemi.color.clone(), L.hemi.groundColor.clone(), L.hemi.intensity], moon: X.moon.intensity, moonC: X.moon.color.clone(), rain: X.rain.visible, sky: X.sky.visible, lights: all.map(copyLight), npcs: [] };
    const extra = new THREE.Group(); let out = null;
    try {
      if (o.time !== undefined) S.time = o.time; const z = W.zone(o.zone) || W.at(cam.position) || W.current; const vis = new Set(o.zones || [z?.id, ...(z?.sees || [])]); W.current = z; W.visible = vis; for (const y of W.zones.values()) y.group.visible = vis.has(y.id);
      if (z) { L.setAmbient(...z.ambient); X.snap(); } L.snap(cam); X.update(0, cam); if (z?.indoor === false) { X.moon.intensity = .34 + G.clock.dawn(); X.sky.visible = true; } if (o.sky) X.sky.visible = true; G.scene.fog.density *= o.fog ?? .55; L.update(0, cam); L.torch.intensity = 0; T.aux.intensity = 0;
      if (o.hideNpcs !== false) for (const n of G.npcs?.list?.values?.() || []) { const b = T.npcObj(n); if (b?.visible) { save.npcs.push(b); b.visible = false; } }
      for (const f of o.figures || []) { let g = null; try { g = G.npcs?.figure?.(f.id, { pose: f.pose, hold: f.hold }); } catch (e) { console.error(e); } if (!g?.isObject3D) g = standin(f); g.position.set(...f.at); g.rotation.y = f.yaw || 0; extra.add(g); } o.props?.(extra); G.scene.add(extra); extra.updateMatrixWorld(true);
      if (o.fill) { const a = T.aux, f = o.fill; a.position.set(...f.pos); a.target.position.set(...f.look); a.target.updateMatrixWorld(); a.color.set(f.color || '#dfe8ea'); a.intensity = f.intensity ?? 300; a.angle = f.angle ?? .5; a.penumbra = 1; a.distance = f.distance ?? 60; }
      (o.lights || []).forEach((d, i) => { const l = L.pool[L.pool.length - 1 - i]; if (!l) return; l.position.set(...d.pos); l.color.set(d.color || '#ffe2b0'); l.intensity = d.intensity ?? 40; l.distance = d.distance ?? 9; });
      for (const s of L.spots) if (s.castShadow) s.shadow.needsUpdate = true;
      out = T.film.expose(cam, w, h, { mono: o.mono === false ? 0 : 1, grain: o.grain ?? .12, gain: o.gain || [.4, 14], key: o.key ?? .2, seed: o.seed ?? 4.7, ss: o.ss ?? 1.6, gs: o.gs ?? 1, vig: o.vig ?? .5, ex: o.ex, con: o.con ?? 1, once: o.once }).canvas;
    } finally {
      S.time = save.time; W.current = save.cur; W.visible = save.vis; for (const [z, on] of save.groups) z.group.visible = on; G.scene.fog.color.copy(save.fogC); G.scene.fog.density = save.fogD; L.ambient.sky.copy(save.amb[0]); L.ambient.ground.copy(save.amb[1]); L.ambient.i = save.amb[2]; L.hemi.color.copy(save.hemi[0]); L.hemi.groundColor.copy(save.hemi[1]); L.hemi.intensity = save.hemi[2]; X.moon.intensity = save.moon; X.moon.color.copy(save.moonC); X.rain.visible = save.rain; X.sky.visible = save.sky; all.forEach((l, i) => putLight(l, save.lights[i])); for (const s of L.spots) if (s.castShadow) s.shadow.needsUpdate = true; for (const b of save.npcs) b.visible = true;
      extra.removeFromParent(); extra.traverse(m => { if (m.isMesh && m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); });
    }
    return o.crop ? cropTo(out, o.crop) : out;
  }
  const cropTo = (c, [a, b, d, e], w) => { const sw = c.width * (d - a), sh = c.height * (e - b), k = (w || sw) / sw, n = canvas(Math.round(sw * k), Math.round(sh * k)); n.getContext('2d').drawImage(c, c.width * a, c.height * b, sw, sh, 0, 0, n.width, n.height); return n; };

  /* 22:01，東巷 */
  const need = ['eastlane', 'theatre.shell', 'booth', 'hotel.shell', 'hotelroof', 'linklane', 'alley', 'police.shell', 'ice.shell'];
  function lane() {
    if (raw) return raw; const real = !!G.world.zone('eastlane') && !!G.world.zone('theatre.shell'), low = G.render.level === 'low', P = PHOTO, man = [13.42, 4.5, P.boothWindow[2] - .5], toCam = Math.atan2(P.camera[0] - man[0], P.camera[2] - man[2]);
    raw = renderShot({ pos: P.camera, look: P.aim, fov: P.fov, w: low ? 1500 : 2400, h: low ? 1000 : 1600, ss: 1, once: true, time: P.time, zone: 'eastlane', zones: need, fog: .42, key: .17, grain: .11, gs: low ? 1.1 : 1.6, vig: .42, seed: 7.3,
      figures: [{ id: 'man', at: P.figure, yaw: -1.8, pose: 'carry', hold: 'tin' }, { id: 'gao', at: man, yaw: toCam - .1, pose: 'carry', hold: 'none' }],
      fill: { pos: [20.6, 9.5, -22], look: [P.figure[0] - .3, 1.2, P.figure[2]], intensity: 64, angle: .5, color: '#e9efef' },
      lights: [{ pos: [13.72, 7.15, P.boothWindow[2] + .55], color: '#ffe0a8', intensity: 15, distance: 6 }, { pos: [16.6, 4.4, -31.6], color: '#ffe6bd', intensity: 7, distance: 10 }, { pos: [17.4, 5.2, -41], color: '#cfe0e6', intensity: 60, distance: 18 }],
      sky: true, props: g => { if (!real) g.add(backdrop()); const r = whiteReel(), f = toCam - .1; r.position.set(man[0] + Math.sin(f) * .38, man[1] + 1.17, man[2] + Math.cos(f) * .38); r.rotation.set(-.30, f, 0, 'YXZ'); g.add(r); } });
    return raw;
  }
  /* 相紙：不等寬的白邊、壓痕、折角 */
  const OWN = new Set(['zhaophoto', 'zhaoplain', 'negative', 'negfilm']), CROP = [.27, .25, .70, .70];
  function print(img, { l, t, r, b, seed = 5 }) {
    const c = canvas(img.width + l + r, img.height + t + b), x = c.getContext('2d'), R = rng(seed); x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() > .5 ? '120,100,70' : '255,255,255'},${R() * .06})`; x.fillRect(R() * c.width, R() * c.height, 1 + R() * 2, 1 + R() * 2); } x.drawImage(img, l, t);
    x.strokeStyle = 'rgba(30,26,20,.35)'; x.lineWidth = 1; x.strokeRect(l - .5, t - .5, img.width + 1, img.height + 1); const s = x.createLinearGradient(0, 0, c.width, c.height); s.addColorStop(0, 'rgba(255,250,235,.10)'); s.addColorStop(.45, 'rgba(255,250,235,0)'); s.addColorStop(1, 'rgba(60,40,15,.14)'); x.fillStyle = s; x.fillRect(0, 0, c.width, c.height);
    for (const [px, py, qx, qy] of [[c.width - 74, 0, c.width, 58], [0, c.height - 40, 52, c.height]]) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); x.strokeStyle = 'rgba(60,45,25,.28)'; x.beginPath(); x.moveTo(px + 2, py + 1); x.lineTo(qx, qy + 2); x.stroke(); } return c;
  }
  function make(id) {
    if (id === 'zhaophoto') { const i = cropTo(lane(), CROP); const u = i.width / 100; return print(i, { l: Math.round(u * 1.7), t: Math.round(u * 4.2), r: Math.round(u * 5.4), b: Math.round(u * 5), seed: 11 }); }
    if (id === 'zhaoplain') return cropTo(lane(), CROP);
    if (id === 'negative') { const f = lane(), m = Math.round(f.width * .012), c = canvas(f.width + m * 2, f.height + m * 2), x = c.getContext('2d'), R = rng(8); x.fillStyle = '#12100e'; x.fillRect(0, 0, c.width, c.height); x.drawImage(f, m, m); x.fillStyle = '#12100e'; for (let i = 0; i < 90; i++) { const a = R() * c.width, b = R() * c.height; x.fillRect(a, R() > .5 ? m - 1 : c.height - m - 1, 6 + R() * 26, 1.5 + R() * 1.5); x.fillRect(R() > .5 ? m - 1 : c.width - m - 1, b, 1.5 + R(), 6 + R() * 22); } return c; }
    if (id === 'negfilm') { const f = lane(), W = 1020, H = 700, c = canvas(W, H), x = c.getContext('2d'); x.fillStyle = '#3a2a20'; x.fillRect(0, 0, W, H); x.filter = 'invert(1) sepia(.55) brightness(.82) contrast(.92)'; const iw = 830, ih = iw / 1.5; x.drawImage(f, (W - iw) / 2, (H - ih) / 2, iw, ih); x.filter = 'none'; x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) for (const y of [16, H - 52]) { x.beginPath(); x.roundRect(24 + i * 113, y, 54, 36, 9); x.fill(); } x.globalCompositeOperation = 'source-over'; return c; }
    return null;
  }
  const api = {
    renderShot, CROP, whiteReel,
    /** 有快取的照片 canvas：'zhaophoto'（含白邊）｜'zhaoplain'（同一張、不含白邊）｜'negative'｜'negfilm'（負片條）｜玩家照片 id。玩家照片為非同步載入，載好後會重繪並更新貼圖 */
    photo(id) {
      if (cache.has(id)) return cache.get(id); let c = null;
      if (OWN.has(id)) { if (!T.ready) return null; try { c = make(id); } catch (e) { console.error('照片沖洗失敗', e); return null; } }
      else { const p = G.state.S.photos.find(x => String(x.id) === String(id)); if (!p?.url) return null; const F = 14; c = canvas(p.w || 432, p.h || 288); const x = c.getContext('2d'); x.fillStyle = '#1b1917'; x.fillRect(0, 0, c.width, c.height); const im = new Image(); im.onload = () => { c.width = im.width + F * 2; c.height = im.height + F * 2; x.fillStyle = '#ece7da'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, F, F); const m = mats.get(id); if (m) { m.map.dispose(); m.map.needsUpdate = true; } }; im.src = p.url; }
      if (c) cache.set(id, c); return c;
    },
    /** 可貼在模型上的照片材質（快取共用）。build() 期間即可索取，世界就緒後才真正顯影 */
    photoMat(id) {
      if (mats.has(id)) return mats.get(id); const c = api.photo(id), t = new THREE.CanvasTexture(c || canvas(8, 8)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = pictureMat(t, { rough: .36 }); m.userData.shared = true; m.userData.photo = id; if (!c) m.userData.wait = true; mats.set(id, m); return m;
    },
    aspect(id) { const c = api.photo(id); return c ? c.width / c.height : 1.4; },
    /** 世界就緒後，把 build() 期間要求過的照片洗出來 */
    fill() { for (const [id, m] of mats) if (m.userData.wait) { const c = api.photo(id); if (!c) continue; m.map.dispose(); m.map.image = c; m.map.needsUpdate = true; m.userData.wait = false; } },
    /** 照片中央影像的純畫面（不含白邊），對位疊圖用 */
    plate(id) { if (id === 'zhaophoto') { const c = api.photo('zhaoplain'); return c && { canvas: c, crop: CROP }; } const c = api.photo(id); return c && { canvas: c, crop: [0, 0, 1, 1] }; },
    /** 丟掉快取；案發照片會整批重拍，已貼在模型上的材質一併更新 */
    forget(id) { if (OWN.has(id)) { raw = null; for (const k of OWN) cache.delete(k); for (const k of OWN) { const m = mats.get(k); if (m) m.userData.wait = true; } if (T.ready) api.fill(); return; } cache.delete(id); mats.delete(id); },
  };
  return api;
}
