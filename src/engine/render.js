// 繪圖管線：HDR 場景 →（環境遮蔽）→ 泛光 → 調色、暗角、底片顆粒。低畫質時直接輸出。
import * as THREE from 'three';
import { FullScreenQuad } from 'three-addons';
import { G, damp } from '../core/g.js';
import { QUALITY } from './lights.js';
import { casters } from '../world/builder.js';

export function makeRenderer(canvas) {
  const params = new URLSearchParams(location.search);
  const pick = () => { const p = params.get('q') || G.state.prefs.quality; if (QUALITY[p]) return p; const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8; return mem >= 8 && cores >= 8 ? 'high' : mem >= 4 && cores >= 4 ? 'medium' : 'low'; };
  const level = pick(), q = QUALITY[level];
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('dev') });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  r.info.autoReset = false;
  // 靜態場景的投影用合併網格，只在畫陰影貼圖的瞬間顯示
  const shadowPass = r.shadowMap.render; r.shadowMap.render = (lights, scene, camera) => { for (const m of casters) m.visible = true; shadowPass.call(r.shadowMap, lights, scene, camera); for (const m of casters) m.visible = false; };
  const api = { r, level, q, scale: 1, post: null, grade: { sat: 1, tint: new THREE.Color(1, 1, 1), vignette: .9, grain: .05, fade: 0, mono: 0, blur: 0, warp: 0 }, exposure: 1.05, fps: 60, auto: G.state.prefs.quality === 'auto' && !params.has('q') };

  const post = q.post ? makePost(r, q) : null; api.post = post;
  api.resize = () => {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 2) * q.ratio * api.scale;
    r.setPixelRatio(Math.max(.4, pr)); r.setSize(w, h, false);
    const s = r.getDrawingBufferSize(new THREE.Vector2()); post?.resize(s.x, s.y);
    if (G.camera) { G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); }
    G.bus.emit('resize', { w, h });
  };
  addEventListener('resize', api.resize);
  let slow = 0, fast = 0;
  /** 動態解析度：長時間掉幀時降低內部解析度，穩定後再升回 */
  api.adapt = dt => {
    api.fps = damp(api.fps, 1 / Math.max(dt, .001), 1.5, dt);
    if (!api.auto || G.dev) return;
    if (api.fps < 42) { slow += dt; fast = 0; } else if (api.fps > 57) { fast += dt; slow = 0; } else slow = fast = 0;
    if (slow > 2.5 && api.scale > .55) { api.scale = Math.max(.55, api.scale - .12); slow = 0; api.resize(); }
    if (fast > 12 && api.scale < 1) { api.scale = Math.min(1, api.scale + .08); fast = 0; api.resize(); }
  };
  /** hold 為 true 時略過 3D 繪圖：不透明的介面（公事包）完全遮住場景時使用 */
  api.hold = false;
  /** 正在繪圖：貼圖的延遲作畫若需要另外算圖，此時不可進行 */
  api.busy = false;
  api.render = (scene, camera, dt) => {
    if (api.hold) return;
    r.info.reset(); r.toneMappingExposure = api.exposure;
    api.busy = true; if (post) post.render(scene, camera, api, dt); else r.render(scene, camera); api.busy = false;
  };
  /** 載入時先把整個世界用到的著色器平行編譯好，走進新區域才不會停頓。最多等 secs 秒，其餘在背景完成 */
  api.precompile = (scene, camera, secs = 20) => {
    const t = r.getRenderTarget(), tm = r.toneMapping; let job; if (post) { r.setRenderTarget(post.main); r.toneMapping = THREE.NoToneMapping; }
    try { job = r.compileAsync(scene, camera); } catch (e) { console.warn('著色器預先編譯失敗', e); } finally { r.setRenderTarget(t); r.toneMapping = tm; }
    return Promise.race([job, new Promise(k => setTimeout(k, secs * 1000))]);
  };
  api.resize();
  return api;
}

const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function pass(uniforms, fragmentShader, defines) { return new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, defines: defines || {}, depthTest: false, depthWrite: false, toneMapped: false })); }

function makePost(r, q) {
  const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const main = new THREE.WebGLRenderTarget(4, 4, { ...opt, samples: 4 });
  if (q.ssao) { main.depthTexture = new THREE.DepthTexture(4, 4); main.depthTexture.type = THREE.UnsignedIntType; }
  const N = 5, down = [], up = []; for (let i = 0; i < N; i++) { down.push(new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false })); up.push(new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false })); }
  const ao = q.ssao ? new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }) : null, ao2 = q.ssao ? new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }) : null;
  const pDown = pass({ t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first;
    vec3 s(vec2 o){ return min(texture2D(t,vUv+o*px).rgb,vec3(24.)); }
    void main(){ vec3 a=s(vec2(0.)),b=s(vec2(-1.,-1.)),c=s(vec2(1.,-1.)),d=s(vec2(-1.,1.)),e=s(vec2(1.,1.)),f=s(vec2(-2.,0.)),g=s(vec2(2.,0.)),h=s(vec2(0.,-2.)),i=s(vec2(0.,2.));
      vec3 v=a*.25+(b+c+d+e)*.125+(f+g+h+i)*.0625; if(first>.5){ float l=max(v.r,max(v.g,v.b)); v*=smoothstep(.75,1.9,l); } gl_FragColor=vec4(v,1.); }`);
  const pUp = pass({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .7 } }, `varying vec2 vUv; uniform sampler2D t,b; uniform vec2 px; uniform float k;
    void main(){ vec3 v=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ float w=(x==0?2.:1.)*(y==0?2.:1.)/16.; v+=texture2D(t,vUv+vec2(float(x),float(y))*px*1.4).rgb*w; } gl_FragColor=vec4(texture2D(b,vUv).rgb+v*k,1.); }`);
  const pAO = q.ssao && pass({ d: { value: null }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D d; uniform mat4 inv,proj; uniform vec2 res;
    vec3 P(vec2 u){ float z=texture2D(d,u).x; vec4 p=inv*vec4(u*2.-1.,z*2.-1.,1.); return p.xyz/p.w; }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 p=P(vUv); if(-p.z>45.){ gl_FragColor=vec4(1.); return; }
      vec3 n=normalize(cross(dFdx(p),dFdy(p))); float a=h(gl_FragCoord.xy)*6.283, occ=0.; float R=.55; float sr=R*proj[1][1]*.5/-p.z;
      for(int i=0;i<11;i++){ float f=(float(i)+.5)/11.; float t=a+float(i)*2.4; vec2 o=vec2(cos(t),sin(t))*f*sr*vec2(res.y/res.x,1.); vec3 v=P(vUv+o)-p; float l=length(v); occ+=max(0.,dot(n,v/l)-.09)*smoothstep(R*1.6,R*.2,l); }
      gl_FragColor=vec4(vec3(clamp(1.-occ/11.*2.6,0.,1.)),1.); }`);
  const pBlur = q.ssao && pass({ t: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ float v=0.; for(int x=-2;x<2;x++)for(int y=-2;y<2;y++) v+=texture2D(t,vUv+(vec2(float(x),float(y))+.5)*px).r; gl_FragColor=vec4(vec3(v/16.),1.); }`);
  const pOut = pass({ t: { value: null }, bl: { value: null }, ao: { value: null }, ex: { value: 1 }, sat: { value: 1 }, tint: { value: new THREE.Color() }, vig: { value: 1 }, grain: { value: .05 }, time: { value: 0 }, fade: { value: 0 }, mono: { value: 0 }, blur: { value: 0 }, warp: { value: 0 }, res: { value: new THREE.Vector2() } }, `
    varying vec2 vUv; uniform sampler2D t,bl,ao; uniform float ex,sat,vig,grain,time,fade,mono,blur,warp; uniform vec3 tint; uniform vec2 res;
    vec3 rrt(vec3 v){ vec3 a=v*(v+.0245786)-.000090537; vec3 b=v*(.983729*v+.4329510)+.238081; return a/b; }
    vec3 aces(vec3 c){ const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); return clamp(B*rrt(A*(c*ex/.6)),0.,1.); }
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){ vec2 u=vUv, c=u-.5; float d2=dot(c,c); u+=c*d2*warp;
      vec3 col;
      if(blur>.001){ col=vec3(0.); float w=0.; for(int i=0;i<16;i++){ float a=float(i)*2.4, r=sqrt(float(i)/16.)*blur*.02; col+=texture2D(t,u+vec2(cos(a),sin(a))*r*vec2(res.y/res.x,1.)).rgb; w+=1.; } col/=w; }
      else { vec2 ca=c*d2*.006; col=vec3(texture2D(t,u-ca).r,texture2D(t,u).g,texture2D(t,u+ca).b); }
      #ifdef USE_AO
      float o=texture2D(ao,u).r; float lum=dot(col,vec3(.3,.6,.1)); col*=mix(o,1.,smoothstep(.6,3.,lum));
      #endif
      col+=texture2D(bl,u).rgb*.13; col=aces(col);
      float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,sat); col=mix(col,vec3(l)*vec3(1.04,1.,.92),mono); col*=tint;
      col=mix(col,col*col*(3.-2.*col),.18);
      col*=1.-vig*smoothstep(.12,.62,d2)*.85; col*=1.-fade;
      col=pow(max(col,0.),vec3(1./2.2)); col+=(h(gl_FragCoord.xy+fract(time)*431.)-.5)*grain*(1.-l*.6);
      gl_FragColor=vec4(col,1.); }`, q.ssao ? { USE_AO: 1 } : {});
  const set = (quad, target) => { r.setRenderTarget(target); quad.render(r); };
  let W = 4, H = 4, time = 0;
  return {
    main,
    resize(w, h) { W = w; H = h; main.setSize(w, h); let a = w, b = h; for (let i = 0; i < N; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); down[i].setSize(a, b); up[i].setSize(a, b); } ao?.setSize(w >> 1, h >> 1); ao2?.setSize(w >> 1, h >> 1); },
    render(scene, camera, api, dt) {
      time += dt || 0; const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping;
      r.setRenderTarget(main); r.clear(); r.render(scene, camera);
      if (pAO) { const u = pAO.material.uniforms; u.d.value = main.depthTexture; u.inv.value.copy(camera.projectionMatrixInverse); u.proj.value.copy(camera.projectionMatrix); u.res.value.set(W, H); set(pAO, ao); pBlur.material.uniforms.t.value = ao.texture; pBlur.material.uniforms.px.value.set(2 / W, 2 / H); set(pBlur, ao2); }
      let src = main.texture, sw = W, sh = H;
      for (let i = 0; i < N; i++) { const u = pDown.material.uniforms; u.t.value = src; u.px.value.set(1 / sw, 1 / sh); u.first.value = i ? 0 : 1; set(pDown, down[i]); src = down[i].texture; sw = down[i].width; sh = down[i].height; }
      let cur = down[N - 1];
      for (let i = N - 2; i >= 0; i--) { const u = pUp.material.uniforms; u.t.value = cur.texture; u.b.value = down[i].texture; u.px.value.set(1 / cur.width, 1 / cur.height); set(pUp, up[i]); cur = up[i]; }
      const u = pOut.material.uniforms, g = api.grade; u.t.value = main.texture; u.bl.value = cur.texture; if (ao2) u.ao.value = ao2.texture; u.ex.value = api.exposure * 1.22; u.sat.value = g.sat; u.tint.value.copy(g.tint); u.vig.value = g.vignette; u.grain.value = g.grain; u.time.value = time; u.fade.value = g.fade; u.mono.value = g.mono; u.blur.value = g.blur; u.warp.value = g.warp; u.res.value.set(W, H);
      set(pOut, null); r.toneMapping = tm;
    },
  };
}

/** 用程序場景烘一張環境反射圖：濕地、銅器、玻璃才有東西可映 */
export function makeEnvironment(r) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.030,.026,.022),vec3(.030,.044,.055),smoothstep(-.3,.6,d.y)); gl_FragColor=vec4(c,1.); }' })));
  const strip = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  strip(0, 9, 0, 5, 5, '#ffcf90', 3); strip(12, 3, -6, 1.4, 4, '#ffc27a', 4); strip(-12, 3, 5, 1.4, 4, '#ffc27a', 4); strip(-6, 5, -12, 3, 2, '#7fb6c6', 1.6); strip(7, 4, 12, 4, 2, '#8fc0cc', 1.2); strip(10, 1, 9, .5, 3, '#ff6a4a', 3); strip(-13, 2, -4, .4, 3, '#ffd9a0', 5);
  const t = pm.fromScene(s, .02).texture; pm.dispose(); return t;
}
