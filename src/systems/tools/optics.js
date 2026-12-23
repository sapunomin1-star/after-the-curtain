// 放大鏡（真的再算一次放大後的畫面，經鏡片折射貼回鏡面）與望遠鏡（單筒視野、呼吸晃動）。
import * as THREE from 'three';
import { G, clamp, damp } from '../../core/g.js';
import { LENS_LAYER } from './traces.js';

export const RIG_FOV = 60;                       // 手持模型一律以這個視角呈現，不受鏡頭縮放影響
const TR = Math.tan(RIG_FOV * Math.PI / 360);

export function makeLens(T, model) {
  const { r, lens } = model.parts, low = G.render.level === 'low', size = low ? 420 : 760; let rt = null, blur = 0, mag = 2.6, goal = 2.6; const cam = new THREE.PerspectiveCamera(20, 1, .03, 60), v = new THREE.Vector3(), w = new THREE.Vector3(); cam.layers.enable(LENS_LAYER);
  const uni = { t: { value: null }, blur: { value: 0 }, k: { value: 0 }, px: { value: 1 / size } };
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: true, vertexShader: 'varying vec2 u; void main(){ u=position.xy/' + r.toFixed(4) + '; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float blur,k,px;
      vec3 s(vec2 c){ return texture2D(t,.5+c*.5).rgb; }
      void main(){ float d=length(u); if(d>1.) discard; vec2 n=u/max(d,1e-4); float e=pow(d,5.); vec2 c=u*(.80+.20*d*d)-n*e*.34; float ca=.006+.028*e; vec3 col;
        if(blur>.02){ col=vec3(0.); float W=0.; for(int i=0;i<18;i++){ float a=float(i)*2.4, q=sqrt(float(i)/18.)*blur*.075; col+=s(c+vec2(cos(a),sin(a))*q); W+=1.; } col/=W; }
        else col=vec3(s(c*(1.+ca)).r, s(c).g, s(c*(1.-ca)).b);
        col*=1.-.62*smoothstep(.80,1.,d); col+=vec3(.10,.12,.13)*smoothstep(.55,1.,d)*smoothstep(-.2,.9,dot(n,normalize(vec2(-.5,.8))))*.35; col*=vec3(.97,1.,.985);
        gl_FragColor=vec4(col,k);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  glass.position.set(...lens); glass.renderOrder = 9; glass.frustumCulled = false; model.obj.add(glass);
  // 鏡片表面的反光：沒舉起時看到的就是一片玻璃
  const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 2.2, 40, 14, 0, Math.PI * 2, 0, Math.asin(1 / 2.2)), new THREE.MeshStandardMaterial({ color: '#b9ced0', transparent: true, opacity: .10, roughness: .03, envMapIntensity: 2.2, depthWrite: false })); shine.rotation.x = Math.PI / 2; shine.position.set(lens[0], lens[1], lens[2] - r * 2.2 * Math.cos(Math.asin(1 / 2.2)) + .001); shine.renderOrder = 10; shine.frustumCulled = false; model.obj.add(shine);
  glass.onBeforeRender = (rr, scene, main) => {
    if (T.inLens || !uni.k.value) return; rt ||= new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, samples: low ? 0 : 4 }); T.inLens = true;
    main.getWorldPosition(cam.position); glass.getWorldPosition(v); model.obj.getWorldPosition(w); const depth = -v.clone().applyMatrix4(main.matrixWorldInverse).z / T.rig.scale.z, half = Math.atan(r / depth / TR * Math.tan(main.fov * Math.PI / 360)); cam.up.set(0, 1, 0).applyQuaternion(main.quaternion); cam.lookAt(v); cam.fov = 2 * Math.atan(Math.tan(half) / mag) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const tgt = rr.getRenderTarget(), sh = rr.shadowMap.autoUpdate, was = T.rig.visible; rr.shadowMap.autoUpdate = false; T.rig.visible = false; rr.setRenderTarget(rt); rr.state.buffers.depth.setMask(true); if (!rr.autoClear) rr.clear(); rr.render(scene, cam); rr.setRenderTarget(tgt); rr.shadowMap.autoUpdate = sh; T.rig.visible = was; uni.t.value = rt.texture; T.inLens = false;
  };
  return {
    glass, get mag() { return mag; }, wheel(d) { goal = clamp(goal * (d > 0 ? .86 : 1.16), 1.8, 6); },
    update(dt, k) { mag = damp(mag, goal, 9, dt); uni.k.value = clamp(k * 1.25 - .15, 0, 1); glass.visible = uni.k.value > .01; const h = G.interact.hit?.dist ?? 9, want = clamp((h - 1.3) / 1.8, 0, 1) + clamp((.17 - h) / .1, 0, 1) * .6; blur = damp(blur, want, 5, dt); uni.blur.value = blur; T.lensUp = k; T.lensSharp = blur < .25; },
  };
}

export function makeScope(T) {
  const mask = document.createElement('div'); mask.id = 'scopemask'; mask.innerHTML = '<i></i>'; G.ui.hud.append(mask); let mag = 8, goal = 8, t = 0, air = 1, spent = false; const base = Math.tan(75 * Math.PI / 360);
  return {
    mask, get mag() { return mag; }, holding: false,
    fov: () => 2 * Math.atan(base / mag) * 180 / Math.PI,
    wheel(d) { const g = goal; goal = clamp(goal * (d > 0 ? .9 : 1.11), 8, 14); if (g !== goal) G.audio?.sfx?.('ratchet', { vol: .12, rate: 1.6 }); },
    /** k：舉起程度。回傳鏡頭晃動 [pitch, yaw] */
    update(dt, k, out) {
      mag = damp(mag, goal, 7, dt); mask.style.opacity = clamp(k * 3 - 2, 0, 1); mask.classList.toggle('show', k > .66); if (k < .5) { out[0] = out[1] = 0; this.holding = false; air = Math.min(1, air + dt * .3); return; }
      t += dt; if (this.holding && !spent) { air -= dt / 4.5; if (air <= 0) { spent = true; G.audio?.sfx?.('cloth', { vol: .5 }); } } else { air = Math.min(1, air + dt * .28); if (air > .45) spent = false; }
      const still = this.holding && !spent ? .14 : spent ? 1.9 : 1, amp = (G.state.prefs.reduced ? .35 : 1) * (G.player.crouching ? .55 : 1) * (.0021 + .004 * clamp(G.player.speed / 2.5, 0, 1.6)); this.amp = damp(this.amp ?? 1, still, 3, dt);
      out[0] = (Math.sin(t * 1.27) + .45 * Math.sin(t * 2.9 + 1) + .16 * Math.sin(t * 7.1)) * amp * this.amp; out[1] = (Math.sin(t * .83 + 2) + .4 * Math.sin(t * 2.2) + .14 * Math.sin(t * 6.3 + 2)) * amp * this.amp;
      mask.firstChild.style.transform = `translate(-50%,-50%) translate(${(-out[1] * 900).toFixed(1)}px,${(out[0] * 900).toFixed(1)}px)`;
    },
  };
}
