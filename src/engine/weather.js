// 天候：雨絲（以屋頂高度圖遮蔽）、地面水花、雲層天空、閃電、天亮，以及雨水流過的玻璃與海面材質。
import * as THREE from 'three';
import { G, clamp, damp, lerp } from '../core/g.js';

const AREA = { x0: -56, z0: -96, w: 128, d: 128 };           // 高度圖涵蓋範圍
export function makeWeather(scene, q) {
  const time = { value: 0 }, density = { value: 1 }, flash = { value: 0 }, dawn = { value: 0 };
  /* 屋頂高度圖：r = 高度 / 24 */
  const N = 512, data = new Uint8Array(N * N * 4), roofTex = new THREE.DataTexture(data, N, N); roofTex.minFilter = roofTex.magFilter = THREE.NearestFilter; roofTex.needsUpdate = true;
  const area = { value: new THREE.Vector4(AREA.x0, AREA.z0, AREA.w, AREA.d) }, roof = { value: roofTex }, wind = { value: new THREE.Vector2(1.1, .5) };
  const COMMON = `uniform float time; uniform sampler2D roofT; uniform vec4 area; uniform vec2 wind; float roofAt(vec2 p){ vec2 u=(p-area.xy)/area.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; return texture2D(roofT,u).r*24.; }`;

  /* 雨絲 */
  const n = q.rain, B = new THREE.Vector3(26, 15, 26), g = new THREE.BufferGeometry(), p = new Float32Array(n * 12), s = new Float32Array(n * 4), c = new Float32Array(n * 8), ix = new Uint32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(), r = Math.random(); for (let k = 0; k < 4; k++) { p.set([x, y, z], i * 12 + k * 3); s[i * 4 + k] = r; c.set([[0, 0], [1, 0], [0, 1], [1, 1]][k], i * 8 + k * 2); } ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 1)); g.setAttribute('corner', new THREE.BufferAttribute(c, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const uni = { time, density, roofT: roof, area, wind, box: { value: B }, cam: { value: new THREE.Vector3() }, light: { value: new THREE.Color('#a9c2cc') }, flash };
  const rain = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uni, vertexShader: `${COMMON} attribute float seed; attribute vec2 corner; uniform vec3 box,cam; uniform float density; varying float a;
    void main(){ float sp=mix(9.,14.,seed); vec3 q=position*box; q.y-=time*sp; q.xz+=wind*time; vec3 o=cam-box*.5; q=mod(q-o,box)+o; float len=mix(.28,.62,seed); vec3 dir=normalize(vec3(wind.x,-sp,wind.y)); vec3 view=normalize(cam-q); vec3 side=normalize(cross(dir,view));
      float d=distance(q,cam); vec3 w=q+dir*(corner.y-.5)*len+side*(corner.x-.5)*(.0035+d*.0007); a=step(seed,density)*smoothstep(13.,5.,d)*smoothstep(.25,1.1,d)*.34; if(w.y<roofAt(q.xz)||w.y<-.12) a=0.; a*=1.-abs(corner.y-.5)*1.4; gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.); }`,
    fragmentShader: 'uniform vec3 light; uniform float flash; varying float a; void main(){ gl_FragColor=vec4(light*(.55+flash*2.),a); }' })); rain.frustumCulled = false; rain.renderOrder = 6; scene.add(rain);

  /* 水花 */
  const sn = Math.round(n * .35), sg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); sg.index = pl.index; sg.setAttribute('position', pl.attributes.position); sg.setAttribute('uv', pl.attributes.uv); const off = new Float32Array(sn * 3); for (let i = 0; i < off.length; i++) off[i] = Math.random(); sg.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3)); sg.instanceCount = sn;
  const splash = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni, vertexShader: `${COMMON} attribute vec3 off; uniform vec3 cam; uniform float density; varying vec2 v; varying float k; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    void main(){ float t=time*2.4+off.z*7.; float id=floor(t); k=fract(t); vec2 r=vec2(h(off.xy+id),h(off.yx+id*1.7)); vec2 q=cam.xz+(r-.5)*20.; float ro=roofAt(q); float y=ro>.4?ro+.02:(abs(q.y)<4.?-.105:.02); v=uv; float s=.05+k*.13; vec3 w=vec3(q.x+position.x*s,y,q.y+position.y*s); if(y>cam.y-.3||off.z>density) { k=2.; } gl_Position=k<=1.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.); }`,
    fragmentShader: 'uniform vec3 light; varying vec2 v; varying float k; void main(){ float d=length(v-.5)*2.; float r=smoothstep(.2,0.,abs(d-.8))*(1.-k); gl_FragColor=vec4(light,r*.33); }' })); splash.frustumCulled = false; splash.renderOrder = 5; scene.add(splash);

  /* 天空 */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { time, flash, dawn }, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform float time,flash,dawn; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*no(p); p=p*2.03+3.1; a*=.5; } return s; }
    void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec2 u=n.xz/(y+.18); float c=fb(u*1.3+time*.012), c2=fb(u*2.9-time*.02);
      vec3 night=mix(vec3(.034,.050,.060),vec3(.007,.012,.018),smoothstep(0.,.55,y)); night+=vec3(.055,.040,.022)*exp(-y*9.);
      vec3 day=mix(vec3(.46,.40,.36),vec3(.16,.22,.29),smoothstep(0.,.5,y)); day+=vec3(.55,.24,.10)*exp(-y*6.)*smoothstep(-.4,.9,n.x);
      vec3 col=mix(night,day,dawn); float cl=smoothstep(.32,.78,c*.7+c2*.35); col=mix(col,col*.45+vec3(.012,.016,.019)*(1.-dawn),cl*.8);
      vec3 m=normalize(vec3(-.35,.42,-.84)); float mo=dot(n,m); col+=vec3(.55,.62,.62)*(1.-dawn)*(smoothstep(.99935,.9996,mo)*.35+pow(max(mo,0.),180.)*.10)*(1.-cl*.75);
      col+=flash*vec3(.36,.42,.5)*(.35+cl)*smoothstep(-.1,.3,y); gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const moon = new THREE.DirectionalLight('#8fb0c4', 0); moon.position.set(-35, 42, -84); scene.add(moon, moon.target);

  /* 雨水流過的玻璃 */
  const glassTex = streakTexture(), glass = new THREE.MeshStandardMaterial({ color: '#a9c0c4', roughness: .08, metalness: 0, transparent: true, opacity: .26, normalMap: glassTex, normalScale: new THREE.Vector2(.9, .9), envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide }); glass.name = 'glass'; glass.userData.shared = true;
  /* 海面：波紋由兩層法線疊合 */
  const seaTex = waveTexture(), sea = new THREE.MeshStandardMaterial({ color: '#0d1c22', roughness: .16, metalness: .15, normalMap: seaTex, normalScale: new THREE.Vector2(1.1, 1.1), envMapIntensity: 1.6 }); seaTex.repeat.set(9, 5); sea.name = 'sea'; sea.userData.shared = true;

  let next = 22, bolt = 0, outdoor = 0, near = 0; const fogC = new THREE.Color(), dawnC = new THREE.Color('#8f8f8c');
  const api = {
    glass, sea, rain, sky, moon, get outdoor() { return outdoor; }, get dawn() { return dawn.value; }, get density() { return density.value; }, storm: 1,
    /** 世界建好後呼叫：把 zone.roof() 登記的矩形寫進高度圖 */
    bakeRoofs() { data.fill(0); for (const [x0, z0, x1, z1, y] of G.world.roofs) { const a = Math.floor((x0 - AREA.x0) / AREA.w * N), b = Math.ceil((x1 - AREA.x0) / AREA.w * N), c0 = Math.floor((z0 - AREA.z0) / AREA.d * N), d = Math.ceil((z1 - AREA.z0) / AREA.d * N), v = clamp(Math.round(y / 24 * 255), 0, 255); for (let j = Math.max(0, c0); j < Math.min(N, d); j++) for (let i = Math.max(0, a); i < Math.min(N, b); i++) { const k = (j * N + i) * 4; if (data[k] < v) data[k] = v; } } roofTex.needsUpdate = true; },
    lightning() { bolt = .55; const wait = .6 + Math.random() * 2.4; setTimeout(() => G.audio?.sfx?.('thunder', { vol: outdoor > .5 ? 1 : .55 }), wait * 1000); },
    /** 離最近的窗或戶外有多近（0–1），供雨聲混音 */
    update(dt, cam) {
      time.value += dt; const z = G.world.current; if (!z) return; const day = G.clock.dawn();
      outdoor = damp(outdoor, z.indoor === false && !G.world.covered(cam.position.x, cam.position.y, cam.position.z) ? 1 : 0, 3, dt); dawn.value = day; density.value = lerp(api.storm, .25, day);
      uni.cam.value.copy(cam.position); const seeOut = z.indoor === false || (z.sees || []).some(id => G.world.zones.get(id)?.indoor === false && !id.endsWith('.shell')); rain.visible = seeOut; splash.visible = z.indoor === false; sky.visible = seeOut || z.sees?.some(i => i.endsWith('.shell'));
      next -= dt; if (next < 0) { next = 28 + Math.random() * 60; if (day < .5 && seeOut) api.lightning(); }
      bolt = Math.max(0, bolt - dt); flash.value = G.state.prefs.reduced ? 0 : bolt > 0 ? (Math.sin(bolt * 50) > -.2 ? bolt * 1.8 : .1) : 0;
      moon.intensity = damp(moon.intensity, z.indoor === false ? lerp(.34, 1.3, day) + flash.value * 5 : 0, flash.value > 0 ? 30 : 6, dt); moon.color.set(day > .3 ? '#ffd2ad' : '#8fb0c4');
      fogC.set(z.fog[0]); if (z.indoor === false) { fogC.lerp(dawnC, day * .5); fogC.r += flash.value * .1; fogC.g += flash.value * .12; fogC.b += flash.value * .14; } scene.fog.color.lerp(fogC, 1 - Math.exp(-4 * dt)); scene.fog.density = damp(scene.fog.density, z.fog[1], 4, dt);
      glassTex.offset.y += dt * .035; seaTex.offset.x += dt * .006; seaTex.offset.y += dt * .011; uni.light.value.setRGB(.62, .72, .76).multiplyScalar(lerp(.55, 1.2, day));
    },
    snap() { const z = G.world.current; if (z) { scene.fog.color.set(z.fog[0]); scene.fog.density = z.fog[1]; } },
  };
  scene.fog = new THREE.FogExp2('#0a0f12', .02);
  return api;
}
function normalFrom(n, H, k) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let y = 0, i = 0; y < n; y++) for (let a = 0; a < n; a++, i += 4) { const dx = (H[y * n + (a + 1) % n] - H[y * n + (a + n - 1) % n]) * k, dy = (H[((y + 1) % n) * n + a] - H[((y + n - 1) % n) * n + a]) * k, l = 1 / Math.hypot(dx, dy, 1); im.data[i] = (-dx * l * .5 + .5) * 255; im.data[i + 1] = (dy * l * .5 + .5) * 255; im.data[i + 2] = (l * .5 + .5) * 255; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function streakTexture() { const n = 256, H = new Float32Array(n * n); for (let i = 0; i < 46; i++) { let x = Math.random() * n; const y0 = Math.floor(Math.random() * n), L = 40 + Math.random() * 200, w = 1.4 + Math.random() * 1.6; for (let k = 0; k < L; k++) { x += (Math.random() - .5) * .9; const y = (y0 + k) % n; for (let a = -4; a <= 4; a++) { const f = Math.exp(-a * a / (w * w)) * (k > L - 7 ? 1.5 : .55); const ix = y * n + ((Math.round(x) + a) % n + n) % n; H[ix] = Math.max(H[ix], f); } } } for (let i = 0; i < 240; i++) { const x = Math.random() * n, y = Math.random() * n, r = 1 + Math.random() * 2.6; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b) / r; if (d < 1) { const ix = ((Math.round(y) + b + n) % n) * n + (Math.round(x) + a + n) % n; H[ix] = Math.max(H[ix], Math.sqrt(1 - d * d)); } } } return normalFrom(n, H, 1.6); }
function waveTexture() { const n = 256, H = new Float32Array(n * n), w = []; for (let i = 0; i < 26; i++) w.push([Math.round((Math.random() - .5) * 18), Math.round((Math.random() - .3) * 14) || 1, Math.random() * 7, 1]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const [a, b, p] of w) s += Math.sin((a * x + b * y) / n * Math.PI * 2 + p) / (2 + Math.hypot(a, b)); H[y * n + x] = s; } return normalFrom(n, H, 2.2); }
