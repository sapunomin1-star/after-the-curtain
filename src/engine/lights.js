// 燈光池：場景裡可以登記上百盞燈，但實際送進著色器的數量固定，依距離與重要度動態指派。
// 電路（circuit）可整組斷電；單一燈具由開關控制。
import * as THREE from 'three';
import { G, clamp, damp } from '../core/g.js';

export const QUALITY = {
  low: { point: 5, spot: 1, shadow: 0, torchShadow: 512, ratio: .75, post: false, tex: .5, ssao: false, rain: 900 },
  medium: { point: 8, spot: 2, shadow: 1, torchShadow: 1024, ratio: 1, post: true, tex: 1, ssao: false, rain: 1800 },
  high: { point: 12, spot: 3, shadow: 2, torchShadow: 1024, ratio: 1.25, post: true, tex: 1, ssao: true, rain: 3200 },
};

export function makeLights(scene, q) {
  const emitters = new Set(), circuits = new Map(), pool = [], spots = [];
  for (let i = 0; i < q.point; i++) { const l = new THREE.PointLight(0xffffff, 0, 10, 2); l.userData = { e: null, k: 0 }; scene.add(l); pool.push(l); }
  for (let i = 0; i < q.spot; i++) {
    const l = new THREE.SpotLight(0xffffff, 0, 20, .6, .6, 2); l.userData = { e: null, k: 0 }; scene.add(l, l.target); spots.push(l);
    if (i < q.shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0008; l.shadow.normalBias = .03; l.shadow.camera.near = .2; l.shadow.autoUpdate = false; l.shadow.radius = 3; }
  }
  const hemi = new THREE.HemisphereLight('#6f8790', '#2a221a', .35); scene.add(hemi);
  // 手電筒
  const torch = new THREE.SpotLight('#fff1d2', 0, 26, .46, .55, 1.6); torch.castShadow = true; torch.shadow.mapSize.set(q.torchShadow, q.torchShadow); torch.shadow.bias = -.0006; torch.shadow.normalBias = .02; torch.shadow.camera.near = .15; torch.shadow.radius = 2; scene.add(torch, torch.target);
  torch.map = cookie();
  const v = new THREE.Vector3(), w = new THREE.Vector3(); let acc = 1, sh = 0, time = 0;
  const A = { sky: new THREE.Color('#6f8790'), ground: new THREE.Color('#2a221a'), i: .35 };

  const api = {
    emitters, pool, spots, hemi, torch, torchOn: false, torchFlicker: 0, torchGain: 1, torchAt: new THREE.Vector3(.16, -.17, 0), ambient: A,   // torchAt：手電筒相對鏡頭的位置
    /** def: {pos:Vector3, color, intensity(cd), distance, kind:'point'|'spot', dir:Vector3, angle, penumbra, shadow, zone, circuit, flicker, on, mats:[會發亮的材質], priority} */
    add(def) {
      for (const k in def) if (def[k] === undefined) delete def[k];   // 未指定的選項要落回預設值（priority 為 undefined 會讓燈永遠排不進燈光池）
      const e = Object.assign({ kind: 'point', color: '#ffd7a0', intensity: 12, distance: 9, on: true, level: 1, flicker: 0, priority: 1, mats: [], cur: 0, seed: Math.random() * 100, circuit: null }, def);
      e.c = new THREE.Color(e.color); e.lit = () => e.on && (!e.circuit || circuits.get(e.circuit) !== false);
      for (const m of e.mats) m.userData.full ??= m.isMeshBasicMaterial ? m.color.clone() : m.emissiveIntensity;
      e.set = on => { e.on = on; api.refresh(e); };
      emitters.add(e); api.refresh(e); return e;
    },
    remove(e) { emitters.delete(e); },
    refresh(e) { const on = e.lit(); for (const m of e.mats) { if (m.isMeshBasicMaterial) m.color.copy(m.userData.full).multiplyScalar(on ? e.level : .06); else m.emissiveIntensity = on ? m.userData.full * e.level : 0; } },
    /** 電路斷電／復電 */
    circuit(id, on) { if (on === undefined) return circuits.get(id) !== false; circuits.set(id, on); for (const e of emitters) if (e.circuit === id) api.refresh(e); G.bus.emit('circuit', { id, on }); return on; },
    circuits,
    /** 某點的亮度估計（NPC 視覺、相機曝光用） */
    levelAt(p) { let s = 0; for (const e of emitters) if (e.lit() && G.world.isVisible(e.zone)) { const d2 = e.pos.distanceToSquared(p); if (d2 < e.distance * e.distance) s += e.intensity * e.level / (1 + d2); } return s; },
    /** 燈光池裡正亮著的燈，實際打在 p 點、朝 n 那一面上的照度（特寫收光圈用） */
    illum(p, n) { let s = 0; for (const l of [...pool, ...spots, torch]) { if (l.intensity < .01) continue; v.copy(l.position).sub(p); const d = v.length() || .01, c = v.dot(n) / d; if (c <= 0 || (l.distance && d > l.distance)) continue; let k = 1; if (l.isSpotLight) { w.copy(l.position).sub(l.target.position).normalize(); k = THREE.MathUtils.smoothstep(v.dot(w) / d, Math.cos(l.angle), Math.cos(l.angle * (1 - l.penumbra))); } s += l.intensity * c * k / Math.max(.01, d ** l.decay) * (l.distance ? (1 - (d / l.distance) ** 4) ** 2 : 1); } return s; },
    setAmbient(sky, ground, i) { A.sky.set(sky); A.ground.set(ground); A.i = i * 2.4; },
    update(dt, cam) {
      time += dt; acc += dt;
      const br = G.state.prefs.brightness;
      hemi.color.lerp(A.sky, 1 - Math.exp(-3 * dt)); hemi.groundColor.lerp(A.ground, 1 - Math.exp(-3 * dt)); hemi.intensity = damp(hemi.intensity, A.i * br, 3, dt);
      if (acc > .12) { acc = 0; assign(cam); }
      for (const l of [...pool, ...spots]) {
        const u = l.userData, e = u.e;
        if (!e) { l.intensity = 0; continue; }
        const want = e.lit() && !u.leaving ? 1 : 0; u.k = damp(u.k, want, u.leaving ? 16 : 9, dt);
        if (u.leaving && u.k < .04) { u.e = null; u.leaving = false; u.k = 0; l.intensity = 0; continue; }
        let f = 1; if (e.flicker) { const n = Math.sin(time * 13.1 + e.seed) * Math.sin(time * 7.3 + e.seed * 2.1) * Math.sin(time * 29.7 + e.seed); f = 1 - e.flicker * clamp(n * 1.4 + (Math.sin(time * 1.7 + e.seed) > .93 ? .7 : 0), 0, 1); }
        if (e.follow) { e.follow.getWorldPosition(e.pos); }
        l.position.copy(e.pos); l.color.copy(e.c); l.distance = e.distance; l.intensity = e.intensity * e.level * u.k * f * 2.3;
        if (l.isSpotLight) { l.angle = e.angle || .6; l.penumbra = e.penumbra ?? .6; l.target.position.copy(e.pos).add(e.dir); l.target.updateMatrixWorld(); }
      }
      sh += dt; if (sh > .09) { sh = 0; for (const l of spots) if (l.castShadow && l.intensity > .01) l.shadow.needsUpdate = true; }
      // 手電筒：略慢於視線，有重量感
      const on = api.torchOn ? 1 : 0; let k = on; if (api.torchFlicker > 0) { api.torchFlicker -= dt; k *= Math.random() > .4 ? 1 : .15; }
      torch.intensity = damp(torch.intensity, k * 130 * br * api.torchGain, 22, dt); torch.shadow.autoUpdate = torch.intensity > 1;
      cam.updateMatrixWorld(); v.copy(api.torchAt).applyMatrix4(cam.matrixWorld); torch.position.copy(v);
      cam.getWorldDirection(v); torch.userData.dir ??= v.clone(); torch.userData.dir.lerp(v, 1 - Math.exp(-14 * dt)).normalize();
      torch.target.position.copy(torch.position).addScaledVector(torch.userData.dir, 6); torch.target.updateMatrixWorld();
    },
  };
  const score = (e, p) => { const d = e.pos.distanceTo(p); return e.priority * e.intensity * e.level / (3 + d * d) * (d < e.distance + 26 ? 1 : 0); };
  function assign(cam) {
    const p = cam.position;
    for (const [list, kind] of [[pool, 'point'], [spots, 'spot']]) {
      const c = []; for (const e of emitters) { if (e.kind !== kind || !e.lit() || !G.world.isVisible(e.zone)) continue; const s = score(e, p); if (s > .0004) c.push([s, e]); }
      c.sort((a, b) => b[0] - a[0]);
      const want = new Set(c.slice(0, list.length).map(x => x[1])), have = new Set();
      for (const l of list) { const u = l.userData; if (u.e) { if (want.has(u.e)) { u.leaving = false; have.add(u.e); } else u.leaving = true; } }
      for (const e of want) { if (have.has(e)) continue; const l = list.find(x => !x.userData.e && (kind !== 'spot' || !e.shadow || x.castShadow)) || list.find(x => !x.userData.e); if (!l) break; l.userData.e = e; l.userData.k = 0; l.userData.leaving = false; }
    }
  }
  api.snap = cam => { for (const l of [...pool, ...spots]) { l.userData.e = null; l.userData.k = 0; l.userData.leaving = false; } assign(cam); for (const l of [...pool, ...spots]) if (l.userData.e) l.userData.k = 1; hemi.color.copy(A.sky); hemi.groundColor.copy(A.ground); hemi.intensity = A.i * G.state.prefs.brightness; };
  return api;
}
function cookie() { // 手電筒光斑：中心亮、邊緣有反射罩的環
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, '#fff'); g.addColorStop(.2, '#fff8e8'); g.addColorStop(.36, '#b8ad98'); g.addColorStop(.52, '#8f8674'); g.addColorStop(.74, '#4c463b'); g.addColorStop(.93, '#1b1813'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, n, n); x.globalAlpha = .12; x.strokeStyle = '#fff'; for (let r = 30; r < 118; r += 17) { x.lineWidth = 2 + (r % 3); x.beginPath(); x.ellipse(n / 2 + 2, n / 2 - 1, r, r * .985, .3, 0, 7); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
