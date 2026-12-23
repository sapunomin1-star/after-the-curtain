// 鏡面：在鏡前位置拍下房間的立方體貼圖，以房間盒做視差校正。走進區域、燈光改變時分格重拍，平時不花效能。
import { THREE, G, each } from './base.js';

const VERT = 'varying vec3 vW; varying vec3 vN; varying vec2 vUv; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }';
const FRAG = `uniform samplerCube env; uniform vec3 cpos,bmin,bmax,tint; uniform float age,ready,fog; varying vec3 vW; varying vec3 vN; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 V=normalize(vW-cameraPosition), N=normalize(vN); N=normalize(N+.004*vec3(n2(vUv*7.)-.5,n2(vUv*7.+9.)-.5,0.)); vec3 R=reflect(V,N);
  vec3 a=(bmax-vW)/R, b=(bmin-vW)/R, f=max(a,b); float t=min(min(f.x,f.y),f.z); vec3 d=vW+R*t-cpos;
  float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)), sp=smoothstep(.62,.8,n2(vUv*vec2(23.,31.))*.55+n2(vUv*vec2(90.,120.))*.35+smoothstep(.09,.0,e)*.42)*age;
  vec3 c=textureCube(env,d).rgb; c+=textureCube(env,d+vec3(.03,.02,-.03)*length(d)).rgb; c*=.5; c=mix(vec3(.02,.022,.024),c,ready);
  float edge=1.-smoothstep(.0,.05,e)*.2; c=c*tint*(.86-.1*age)*(1.-sp*.75)+vec3(.012,.011,.009)*age; c=mix(c,vec3(.32,.34,.34)*(.3+dot(c,vec3(.5))),fog);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const queue = []; let busy = null, cam = null;
/* 每格只拍一面，六格拍完一張 */
function pump() {
  if (!busy) { busy = queue.shift(); if (!busy) return; busy.face = 0; }
  const m = busy, r = G.render.r, z = m.zone; if (!G.world.isVisible(z.id)) { m.queued = false; busy = null; return; }
  cam ||= new THREE.CubeCamera(.08, 40, m.rt); if (cam.renderTarget !== m.rt) cam.renderTarget = m.rt; cam.position.copy(m.pos); cam.updateMatrixWorld(true);
  if (cam.coordinateSystem !== r.coordinateSystem) { cam.coordinateSystem = r.coordinateSystem; cam.updateCoordinateSystem(); }
  const old = r.getRenderTarget(), tm = r.toneMapping, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; for (const k of all) if (k.zone === z) k.mesh.visible = false;
  m.rt.texture.generateMipmaps = m.face === 5; r.setRenderTarget(m.rt, m.face); r.clear(); r.render(G.scene, cam.children[m.face]); r.setRenderTarget(old); r.toneMapping = tm; r.shadowMap.autoUpdate = sh; for (const k of all) if (k.zone === z) k.mesh.visible = true;
  if (++m.face > 5) { m.mat.uniforms.ready.value = 1; m.queued = false; m.done = true; busy = null; }
}
const all = new Set(); let hooked = false;
const ask = m => { if (!m.queued) { m.queued = true; queue.push(m); } };
/** 鏡面平面。c 為中心（局部）、朝局部 +z；o:{w,h,shape:'rect'|'oval', age:0–1 水銀斑, rot, geo} 回傳 {mesh, mat, fog(0–1)} */
export function mirrorGlass(P, c, o = {}) {
  const { w = .5, h = .7, age = .5 } = o, res = { low: 64, medium: 256, high: 512 }[G.render?.level] || 128, geo = o.geo || (o.shape === 'oval' ? new THREE.CircleGeometry(.5, 48).scale(w, h, 1) : new THREE.PlaneGeometry(w, h));
  if (!P.live) { P.B.geom(geo, 'mirror', { c, rot: o.rot || 0 }); return null; }
  if (!hooked) { hooked = true; G.updaters.add(() => { if (G.state.playing) pump(); }); }
  const { at, rot, parent } = P.put(c, o.rot || 0), n = P.zone.node(at, rot, { body: 'none', parent }), rt = new THREE.WebGLCubeRenderTarget(res, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), b = P.zone.bounds.find(q => { const p = n.worldPos(); return p.x >= q[0] && p.x <= q[3] && p.z >= q[2] && p.z <= q[5]; }) || P.zone.bounds[0];
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { env: { value: rt.texture }, cpos: { value: new THREE.Vector3() }, bmin: { value: new THREE.Vector3(...(o.room ? o.room.slice(0, 3) : b.slice(0, 3))) }, bmax: { value: new THREE.Vector3(...(o.room ? o.room.slice(3) : b.slice(3))) }, tint: { value: new THREE.Color(o.tint || '#e9efe9') }, age: { value: age }, ready: { value: 0 }, fog: { value: 0 } } });
  const mesh = new THREE.Mesh(geo, mat); n.obj.add(mesh); const m = { zone: P.zone, rt, mesh, mat, pos: n.worldPos([0, 0, .16]), sum: -1, t: 0 }; mat.uniforms.cpos.value.copy(m.pos); all.add(m);
  each(P, dt => { m.t -= dt; if (m.t > 0 || !G.state.playing) return; m.t = .6; const d = G.player.view.distanceTo(m.pos); if (d > 9) return; let s = 0; for (const l of P.zone.lights) if (l.lit()) s += l.intensity * l.level + l.pos.x * .13; s += (G.lights.torchOn ? .01 : 0); if (Math.abs(s - m.sum) > .5 || !m.done) { m.sum = s; ask(m); m.t = 1.2; } });
  return { mesh, mat, node: n, refresh: () => ask(m), fog: v => { mat.uniforms.fog.value = v; } };
}
