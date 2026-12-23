// 手持工具的 3D 模型：戴皮手套的手、放大鏡、相機、紫外線燈、指紋刷與粉罐、試劑噴瓶、手提錄音機、單筒望遠鏡、手電筒。
// 皆以握點為原點、−z 為前方、公尺為單位；由 tools.js 掛在鏡頭上並等比縮小，避免插進牆裡。
import * as THREE from 'three';
import { Builder, Target } from '../../world/builder.js';
import { ownMat, drawTexture, pictureMat, FONT } from '../../engine/materials.js';

/* 鏡頭邊的材質：近距離的燈不會過曝，暗處仍留一點輪廓 */
const patched = new WeakMap(), PARS = THREE.ShaderChunk.lights_pars_begin.replace('float lightDistance = length( lVector );\n\t\tlight.color = pointLight', 'float lightDistance = max( length( lVector ), .9 );\n\t\tlight.color = pointLight').replace('float lightDistance = length( lVector );\n\t\t\tlight.color = spotLight', 'float lightDistance = max( length( lVector ), 4.2 );\n\t\t\tlight.color = spotLight');
export function vmMat(m) {
  if (!m.isMeshStandardMaterial) return m; if (patched.has(m)) return patched.get(m); const c = m.clone(); c.name = m.name; c.userData = { ...m.userData, vm: 1 };
  c.onBeforeCompile = s => { m.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_pars_begin>', PARS).replace('#include <opaque_fragment>', 'outgoingLight = min( outgoingLight + diffuseColor.rgb * vec3( .030, .034, .038 ), vec3( 3. ) );\n#include <opaque_fragment>'); }; c.customProgramCacheKey = () => 'vm' + (m.isAtlas ? 'atlas' : '');
  patched.set(m, c); patched.set(c, c); return c;
}
/** 手持模型的零件；用法同世界的 Node（child／done） */
export class VM extends Builder {
  constructor(parent, pos = [0, 0, 0], rot = 0) { super(null); this.obj = new THREE.Group(); this.target = new Target(this.obj); this.obj.position.set(...pos); if (Array.isArray(rot)) this.obj.rotation.set(...rot); else this.obj.rotation.y = rot; parent?.add(this.obj); }
  child(pos, rot) { return new VM(this.obj, pos, rot); }
  done() { for (const m of this.target.flush({ cast: false, receive: false })) { m.material = vmMat(m.material); m.frustumCulled = false; if (m.material.transparent) m.renderOrder = 8; } return this; }
}
/** 沿曲線掃出粗細可變、兩端圓頭的管狀體（手指、手臂） */
export function limb(pts, rad, { seg = 10, steps, sx = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = steps || pts.length * 4, F = c.computeFrenetFrames(n, false), P = [], N = [], U = [], I = [], v = new THREE.Vector3(), rings = [];
  const R = t => { const x = t * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f); return rad[i] + (rad[i + 1] - rad[i]) * s; };
  const cap = 3; for (let k = 0; k < cap; k++) { const a = (k + .15) / cap * Math.PI / 2; rings.push([0, -Math.cos(a) * R(0), Math.sin(a) * R(0), -Math.cos(a)]); } for (let i = 0; i <= n; i++) rings.push([i, 0, R(i / n), 0]); for (let k = cap - 1; k >= 0; k--) { const a = (k + .15) / cap * Math.PI / 2; rings.push([n, Math.cos(a) * R(1), Math.sin(a) * R(1), Math.cos(a)]); }
  rings.forEach(([i, off, r, nt], q) => { const p = c.getPointAt(i / n), T = F.tangents[i], A = F.normals[i], B = F.binormals[i]; for (let s = 0; s <= seg; s++) { const a = s / seg * Math.PI * 2, x = Math.cos(a) * sx, y = Math.sin(a); v.copy(p).addScaledVector(T, off).addScaledVector(A, x * r).addScaledVector(B, y * r); P.push(v.x, v.y, v.z); v.set(0, 0, 0).addScaledVector(A, Math.cos(a) / sx).addScaledVector(B, y).normalize().multiplyScalar(Math.sqrt(1 - nt * nt)).addScaledVector(T, nt); N.push(v.x, v.y, v.z); U.push(s / seg * .12, q * .012); } });
  const W = seg + 1; for (let q = 0; q < rings.length - 1; q++) for (let s = 0; s < seg; s++) { const a = q * W + s, b = a + W; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const GLOVE = ['leather', { color: '#2a2220', rough: .92 }], GLOVE2 = ['leather', { color: '#5d4a3c', rough: 1.1 }], SLEEVE = ['fabric', { color: '#8b7450', tile: .16 }], SLEEVE2 = ['fabric', { color: '#6d5a3c', tile: .16 }], UP = new THREE.Vector3(0, 1, 0);
/** 右手（side −1 為左手）：握住沿局部 +y、半徑 r 的把手。拇指在 +z（靠近自己），手指由 −z 繞到 −x；前臂沿 arm 方向伸出畫面 */
export function hand(B, { r = .014, side = 1, arm = [.07, -.15, .2], reach = .08, thumb = 1, spread = 0 } = {}) {
  if (side < 0) B = B.at([0, 0, 0], 0, [-1, 1, 1]); const f = .0094;
  for (let i = 0; i < 4; i++) {
    const y = .030 - i * (.0196 + spread), L = reach * [.92, 1.05, 1, .8][i], k = f * [1, 1.05, 1, .9][i], R = r + k * .92, a0 = .3, da = Math.min(3.85, L / R), pts = [[r + .017, y * .93, .012], [r + .019, y * .97, -.006]];
    for (let j = 0; j < 6; j++) { const a = a0 + da * j / 5; pts.push([Math.cos(a) * R, y - j * .0006, -Math.sin(a) * R]); }
    B.geom(limb(pts, [k * 1.1, k * 1.22, k * 1.06, k * 1.02, k * 1.1, k * .98, k * 1.02, k * .86], { steps: 22 }), GLOVE, { uv: 1 });
    B.geom(limb([[r + .028, y * .95, -.002], [r + .0285, y * .8, .018], [r + .027, y * .62, .038]], [.0016, .002, .0012], { seg: 6, steps: 6 }), GLOVE2, { uv: 1 });      // 手背縫線
  }
  B.sphere({ c: [r + .0145, -.001, .030], r: 1, seg: 20, scale: [.0158, .0415, .047], mat: GLOVE });
  if (thumb) B.geom(limb([[r + .010, -.016, .052], [r * .75 + .002, .004, r + .026], [r * .1, .028, r + .0135], [-r * .55 - .004, .046, r * .85 + .008], [-r * .8 - .008, .054, r * .55 + .006]], [.0145, .0142, .0112, .0106, .0086], { steps: 18 }), GLOVE, { uv: 1 });
  const a = new THREE.Vector3(...arm), L = a.length(); a.divideScalar(L); const w = new THREE.Vector3(r + .0145, -.008, .062), q = new THREE.Quaternion().setFromUnitVectors(UP, a), at = d => w.clone().addScaledVector(a, d).toArray();
  B.geom(limb([[r + .0145, -.004, .044], at(.004), at(.05), at(.09)], [.026, .0235, .025, .027]), GLOVE, { uv: 1 });
  B.lathe({ at: at(.028), rot: q, seg: 22, points: [[.0255, 0], [.0288, .001], [.0292, .008], [.0268, .010]], mat: GLOVE2 });
  B.lathe({ at: at(.052), rot: q, seg: 28, points: [[.031, .03], [.0355, .004], [.039, 0], [.0415, .003], [.0425, .02], [.0428, .04]], mat: SLEEVE }); B.lathe({ at: at(.092), rot: q, seg: 28, points: [[.0428, 0], [.0455, .001], [.0462, .012], [.0452, .022], [.043, .023]], mat: SLEEVE2 }); B.lathe({ at: at(.115), rot: q, seg: 28, points: [[.0428, 0], [.047, .06], [.056, Math.max(.12, L)]], mat: SLEEVE });
}
const label = (w, h, draw) => pictureMat(drawTexture(w, h, draw), { rough: .75 });
const paperLabel = (main, sub, bg = '#d9cba4', ink = '#33271a') => label(256, 160, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, h - 18); c.lineWidth = 1; c.strokeRect(15, 15, w - 30, h - 30); c.fillStyle = ink; c.textAlign = 'center'; c.font = `700 46px ${FONT.serif}`; c.fillText(main, w / 2, 84); c.font = `400 19px ${FONT.serif}`; c.fillText(sub, w / 2, 122); for (let i = 0; i < 240; i++) { c.fillStyle = `rgba(80,55,20,${Math.random() * .09})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 2); } });

const FWD = [-Math.PI / 2, 0, 0];
/* 每件工具：build(root) 回傳會動的零件。hip／use 為 [位置, 旋轉]（鏡頭座標） */
export const MODELS = {
  magnifier: {
    hip: [[.165, -.235, -.40], [-.32, .42, -.30]], use: [[0, -.1465, -.232], [0, 0, 0]],
    build(m) {
      m.lathe({ seg: 20, points: [[.004, -.062], [.0095, -.060], [.0125, -.05], [.0115, -.03], [.0105, 0], [.0112, .03], [.0128, .046], [.0095, .054]], mat: ['wood', { color: '#4a2715', rough: .5 }] });
      m.lathe({ seg: 20, points: [[.0098, .052], [.0112, .054], [.0112, .062], [.0085, .065], [.0078, .078], [.009, .081], [.009, .084], [.0065, .088]], mat: 'brass' });
      m.torus({ c: [0, .1465, 0], r: .0605, t: .0042, seg: 12, steps: 56, mat: 'brass' }); m.torus({ c: [0, .1465, .0042], r: .0582, t: .0016, seg: 8, steps: 56, mat: 'brass' }); m.torus({ c: [0, .1465, -.0042], r: .0582, t: .0016, seg: 8, steps: 56, mat: 'brass' });
      hand(m, { r: .0115, arm: [.075, -.2, .12] }); return { lens: [0, .1465, 0], r: .0585 };
    },
  },
  camera: {
    hip: [[.075, -.21, -.36], [.18, .12, 0]], use: [[.02, -.028, -.16], [0, 0, 0]],
    build(m) {
      const blk = ['leather', { color: '#1a1716', rough: .85 }], chr = ['metal', { color: '#c9cac6', rough: .3 }], drk = ['plain', { color: '#0f1011', rough: .5 }];
      m.box({ c: [0, 0, 0], size: [.139, .05, .031], mat: blk, bevel: .012, seg: 3 }); m.box({ c: [0, .034, 0], size: [.140, .021, .032], mat: chr, bevel: .008, seg: 3 }); m.box({ c: [0, -.028, 0], size: [.140, .008, .032], mat: chr, bevel: .0038 });
      m.box({ c: [-.012, .049, -.001], size: [.052, .012, .027], mat: chr, bevel: .005 }); m.cyl({ at: [.052, .044, 0], r: .0092, h: .008, seg: 24, mat: chr }); m.cyl({ at: [.052, .052, 0], r: .0035, h: .004, seg: 12, mat: chr }); m.cyl({ at: [.031, .044, 0], r: .0085, h: .007, seg: 24, mat: chr }); m.cyl({ at: [-.055, .044, 0], r: .0105, h: .009, seg: 28, mat: chr }); m.box({ c: [-.052, .056, 0], size: [.016, .003, .004], mat: chr, bevel: .001 });
      for (const x of [-.032, .006, .05]) m.box({ c: [x, .038, -.0165], size: [x === .006 ? .008 : .015, .009, .002], mat: ['glass', { color: '#5a7f8c', opacity: .85 }] }); m.box({ c: [-.048, .037, .0165], size: [.011, .008, .002], mat: drk });
      const L = m.at([.004, -.002, -.0155], [-Math.PI / 2, 0, 0]); L.lathe({ seg: 36, points: [[.026, 0], [.0265, .004], [.0235, .005], [.0235, .012], [.025, .013], [.025, .022], [.022, .023], [.022, .031], [.0232, .032], [.0232, .037], [.019, .038], [.0165, .034]], mat: chr }); L.cyl({ at: [0, .0128, 0], r: .0252, h: .009, seg: 36, mat: drk }); L.sphere({ c: [0, .029, 0], r: .0168, seg: 24, scale: [1, .32, 1], mat: ['glass', { color: '#3c4f7a', opacity: .88 }] });
      const F = m.at([-.012, .056, .002]); F.box({ c: [0, .006, 0], size: [.016, .012, .02], mat: drk }); F.lathe({ at: [0, .046, -.012], rot: [Math.PI / 2 + .1, 0, 0], seg: 36, points: [[.006, .016], [.016, .012], [.03, .004], [.037, -.008], [.0385, -.009]], mat: ['metal', { color: '#dfe0dc', rough: .18, side: 2 }] }); F.sphere({ c: [0, .044, -.018], r: .006, seg: 12, scale: [1, 1.5, 1], mat: ['frosted', { color: '#dfeaf0', opacity: .9 }] }); F.box({ c: [0, .026, -.004], size: [.026, .034, .016], mat: drk, bevel: .003 });
      const H = m.at([.069, -.004, .004]); hand(H, { r: .0145, arm: [.10, -.2, .12], reach: .066, thumb: 1 }); const K = m.at([-.069, -.006, .002]); hand(K, { r: .0145, side: -1, arm: [.10, -.2, .12], reach: .066 }); return {};
    },
  },
  uv: {
    hip: [[.155, -.165, -.36], [.05, .10, 0]], use: [[.10, -.135, -.34], [.03, .05, 0]],
    build(m) {
      const b = m.at([0, 0, 0], FWD), bak = ['plain', { color: '#15110f', rough: .38 }]; b.lathe({ seg: 28, points: [[.004, -.088], [.014, -.087], [.018, -.08], [.0185, -.05], [.0178, .02], [.0185, .055], [.021, .062], [.026, .075], [.035, .088], [.0365, .094], [.0365, .128], [.034, .132], [.031, .1325]], mat: bak });
      for (let i = 0; i < 5; i++) b.torus({ c: [0, .097 + i * .0065, 0], r: .0367, t: .0013, rot: [Math.PI / 2, 0, 0], steps: 36, seg: 6, mat: bak }); b.lathe({ seg: 32, points: [[.0365, .126], [.0392, .127], [.0392, .136], [.034, .137], [.0325, .134]], mat: ['metal', { color: '#a6a8a8', rough: .32 }] });
      const glass = ownMat('plain', { color: '#2b1060', rough: .12, emissive: '#6a2cff', glow: 1 }); glass.emissiveIntensity = 0; b.sphere({ c: [0, .128, 0], r: .033, seg: 28, scale: [1, .2, 1], mat: glass });
      m.box({ c: [0, .0195, -.036], size: [.010, .005, .022], mat: ['metal', { color: '#a6a8a8', rough: .3 }], bevel: .002 }); const sw = m.child([0, .023, -.036], 0); sw.box({ c: [0, 0, 0], size: [.007, .005, .008], mat: ['plain', { color: '#9a2f24' }], bevel: .0016 }); sw.done();
      m.geom(new THREE.CylinderGeometry(.0187, .0187, .036, 14, 1, true, -.55, 1.1), label(256, 150, (c, w, h) => { c.fillStyle = '#b8b09a'; c.fillRect(0, 0, w, h); c.fillStyle = '#231b14'; c.font = `700 50px ${FONT.serif}`; c.textAlign = 'center'; c.fillText('紫外線', w / 2, 92); }), { c: [0, 0, -.004], rot: [-Math.PI / 2, 0, 0], uv: 'keep' });
      m.tube({ points: [[0, 0, .085], [.004, -.012, .10], [.02, -.06, .10], [.05, -.16, .12], [.08, -.3, .18]], r: .0032, seg: 6, mat: ['plain', { color: '#1a1614' }] });
      const h = m.at([0, 0, .012], FWD); hand(h, { r: .0185, arm: [.035, -.2, -.08] }); return { glass, sw };
    },
  },
  powder: {
    hip: [[.135, -.175, -.35], [.30, .30, .10]], use: [[.062, -.088, -.41], [.16, .30, .12]],
    build(m) {
      const b = m.at([0, 0, 0], [-Math.PI / 2, 0, 0]); b.lathe({ seg: 18, points: [[.002, -.082], [.0048, -.080], [.0062, -.06], [.0046, -.03], [.0052, .02], [.0074, .045], [.0078, .058], [.006, .062]], mat: ['wood', { color: '#7a4a24', rough: .45 }] }); b.lathe({ seg: 20, points: [[.0078, .058], [.0088, .06], [.0088, .078], [.0082, .08]], mat: ['metal', { color: '#c3c4bf', rough: .28 }] });
      const hair = drawTexture(256, 128, (c, w, h) => { c.fillStyle = '#5c5147'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1100; i++) { const x = Math.random() * w, k = 40 + Math.random() * 120; c.strokeStyle = `rgba(${k + 14},${k + 4},${k - 8},.5)`; c.lineWidth = .6 + Math.random(); c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + (Math.random() - .5) * 8, h * .5, x + (Math.random() - .5) * 18, 0); c.stroke(); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(216,214,206,.55)'); g.addColorStop(.35, 'rgba(120,112,104,.1)'); g.addColorStop(1, 'rgba(10,8,6,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const hm = pictureMat(hair, { rough: 1 }), plume = m.child([0, 0, -.079], FWD); const pr = [[.0076, 0], [.0125, .010], [.0178, .026], [.0192, .038], [.0168, .050], [.0105, .060], [.003, .0655], [.0002, .066]]; plume.geom(new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(...p)), 28), hm, { uv: 'keep' });
      for (let i = 0; i < 60; i++) { const a = i * 2.4, k = .3 + .7 * ((i * 37) % 60) / 60, R = .0185 * Math.sqrt(k); plume.tube({ points: [[Math.cos(a) * R * .5, .008, Math.sin(a) * R * .5], [Math.cos(a) * R * 1.04, .036, Math.sin(a) * R * 1.04], [Math.cos(a) * R * .82, .060 + .012 * (1 - k), Math.sin(a) * R * .82]], r: .00034, seg: 3, steps: 5, mat: ['fabric', { color: i % 3 ? '#8d857a' : '#4d443b' }] }); } plume.done();
      const h = m.at([0, 0, .018], FWD); hand(h, { r: .0062, arm: [.13, -.13, -.09], reach: .072 });
      const j = m.child([-.27, -.055, .035], [.24, .1, -.05]); j.lathe({ seg: 32, points: [[.002, -.034], [.0265, -.034], [.0285, -.031], [.0285, .022], [.0262, .026], [.0262, .033], [.0242, .033], [.0242, .012]], mat: ['glass', { color: '#5a4426', opacity: .82, rough: .2 }] }); j.cyl({ at: [0, -.032, 0], r: .0262, h: .045, seg: 28, mat: ['plain', { color: '#8f8c86', rough: 1 }] }); j.sphere({ c: [.003, .0125, .002], r: .022, seg: 20, scale: [1, .16, 1], mat: ['plain', { color: '#a09d97', rough: 1 }] }); j.torus({ c: [0, .028, 0], r: .0266, t: .0014, rot: [Math.PI / 2, 0, 0], seg: 6, steps: 32, mat: ['glass', { color: '#5a4426', opacity: .9 }] });
      j.geom(new THREE.CylinderGeometry(.0289, .0289, .03, 20, 1, true, -.75, 1.5), paperLabel('指紋粉', '銀灰．細目'), { c: [0, -.008, 0], uv: 'keep' }); hand(j.at([0, -.004, 0]), { r: .0288, side: -1, arm: [.09, -.2, .06] }); j.done(); return { plume, jar: j };
    },
  },
  luminol: {
    hip: [[.17, -.21, -.38], [.02, .16, -.04]], use: [[.115, -.165, -.36], [0, .08, 0]],
    build(m) {
      m.lathe({ seg: 36, points: [[.002, -.062], [.028, -.062], [.0315, -.058], [.0315, .026], [.029, .036], [.016, .046], [.0135, .052], [.0135, .060]], mat: ['glass', { color: '#7e9aa0', opacity: .42, rough: .08 }] }); m.lathe({ seg: 32, points: [[.002, -.060], [.0275, -.059], [.0296, -.055], [.0296, .012], [.002, .0125]], mat: ['glass', { color: '#cfe0d4', opacity: .5, rough: .05 }] });
      m.lathe({ seg: 28, points: [[.0138, .050], [.0175, .051], [.0175, .066], [.0145, .068], [.0145, .073], [.009, .076], [.007, .084]], mat: 'brass' }); m.tube({ points: [[0, .05, 0], [.001, 0, .002], [.004, -.054, .004]], r: .0018, seg: 6, mat: ['metal', { color: '#b8bab8' }] });
      const P = m.child([0, .084, 0], 0); P.cyl({ at: [0, -.012, 0], r: .0045, h: .022, seg: 14, mat: ['metal', { color: '#cfcfca', rough: .25 }] }); P.lathe({ seg: 24, points: [[.0045, .008], [.012, .010], [.0132, .014], [.0125, .019], [.009, .0205], [.0002, .0205]], mat: 'brass' }); P.cyl({ c: [0, .013, -.020], r: .0028, h: .03, axis: 'z', seg: 12, mat: 'brass' }); P.cyl({ c: [0, .013, -.036], r: .0045, h: .006, axis: 'z', seg: 14, mat: 'brass' }); P.done();
      m.geom(new THREE.CylinderGeometry(.0319, .0319, .044, 24, 1, true, -.9 + Math.PI * 0, 1.8), paperLabel('血跡試劑', '避光保存'), { c: [0, -.018, 0], rot: [0, -.35, 0], uv: 'keep' }); hand(m.at([0, .004, 0]), { r: .0315, arm: [.07, -.2, .09], thumb: 0, reach: .084 });
      m.geom(limb([[.04, -.012, .05], [.036, .022, .046], [.024, .056, .032], [.010, .092, .012], [.001, .1075, -.001]], [.0145, .0142, .0118, .0106, .0090], { steps: 18 }), GLOVE, { uv: 1 }); return { pump: P };
    },
  },
  recorder: {
    hip: [[.05, -.198, -.45], [.84, 0, 0]], use: [[.0, -.128, -.40], [1.02, 0, 0]],
    build(m) {
      const cs = ['leather', { color: '#4a2c1a', rough: .7 }], chr = ['metal', { color: '#c4c5c0', rough: .3 }], pl = ['plain', { color: '#1b1a19', rough: .5 }]; m.box({ c: [0, -.03, 0], size: [.262, .058, .196], mat: cs, bevel: .010, seg: 3 }); m.box({ c: [0, .0035, 0], size: [.25, .010, .184], mat: ['metal', { color: '#a9aaa4', rough: .45 }], bevel: .003 }); m.box({ c: [0, .0092, -.026], size: [.236, .003, .118], mat: pl, bevel: .001 });
      const reels = [-1, 1].map(s => { const R = m.child([s * .058, .0175, -.032], 0), w = ['plain', { color: '#c9c3b2', rough: .35 }]; R.cyl({ at: [0, -.0055, 0], r: .030, h: .0065, seg: 40, mat: ['plain', { color: '#3f2517', rough: .32 }] }); R.cyl({ at: [0, -.006, 0], r: .0125, h: .0085, seg: 24, mat: w }); const sh = new THREE.Shape(); sh.absarc(0, 0, .050, 0, Math.PI * 2); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, h = new THREE.Path(); h.absellipse(Math.cos(a) * .0305, Math.sin(a) * .0305, .0135, .0118, 0, Math.PI * 2, true, a); sh.holes.push(h); } R.geom(new THREE.ExtrudeGeometry(sh, { depth: .0012, bevelEnabled: false, curveSegments: 40 }), ['metal', { color: '#c6c5bc', rough: .42 }], { c: [0, .0022, 0], rot: [-Math.PI / 2, 0, 0] }); R.cyl({ at: [0, .002, 0], r: .0055, h: .006, seg: 3, mat: chr }); R.done(); return R; });
      m.box({ c: [0, .017, .026], size: [.05, .016, .022], mat: chr, bevel: .004 }); for (const s of [-1, 1]) { m.cyl({ at: [s * .046, .010, .030], r: .0045, h: .012, seg: 14, mat: chr }); m.tube({ points: [[s * .088, .0155, -.028], [s * .046 + s * .0045, .0155, .030], [s * .024, .0155, .0375], [0, .0155, .0385]], r: .0011, seg: 4, mat: ['plain', { color: '#3f2517' }] }); }
      const dial = drawTexture(384, 224, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6e7b4'); g.addColorStop(1, '#d8bd79'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 1.02); c.strokeStyle = '#2a2118'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 150, Math.PI * 1.22, Math.PI * 1.62); c.stroke(); c.strokeStyle = '#a82a1c'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 150, Math.PI * 1.62, Math.PI * 1.78); c.stroke(); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.22 + .056 * i); c.strokeStyle = i > 7 ? '#a82a1c' : '#2a2118'; c.lineWidth = i % 5 ? 3 : 5; c.beginPath(); c.moveTo(Math.cos(a) * 146, Math.sin(a) * 146); c.lineTo(Math.cos(a) * (i % 5 ? 166 : 176), Math.sin(a) * (i % 5 ? 166 : 176)); c.stroke(); } c.fillStyle = '#2a2118'; c.font = `600 26px ${FONT.serif}`; c.textAlign = 'center'; c.fillText('音量', 0, -62); });
      const dm = pictureMat(dial, { rough: .5 }); dm.emissive.set('#ffd98a'); dm.emissiveMap = dial; dm.emissiveIntensity = .28; m.box({ c: [.078, .0135, .064], size: [.074, .012, .046], mat: pl, bevel: .003 }); m.plane({ c: [.078, .0202, .064], size: [.066, .0385], rot: [-Math.PI / 2, 0, 0], mat: dm }); const needle = m.child([.078, .0215, .0835], 0); needle.box({ c: [0, 0, -.0145], size: [.0009, .0006, .029], mat: ['plain', { color: '#1c1410' }] }); needle.done(); m.cyl({ at: [.078, .0202, .0835], r: .004, h: .002, seg: 14, mat: pl }); m.box({ c: [.078, .0238, .064], size: [.066, .001, .0385], mat: ['glass', { opacity: .12 }] });
      const keys = [-.098, -.076, -.054, -.032, -.010].map((x, i) => { const k = m.child([x, .013, .066], 0); k.box({ c: [0, 0, 0], size: [.019, .012, .034], mat: ['plain', { color: i ? '#d8cfb8' : '#a5291d', rough: .4 }], bevel: .003 }); k.done(); return k; });
      const lamp = ownMat('glow', { color: '#ff3a22', glow: 2.4 }), off = lamp.color.clone().multiplyScalar(.06), on = lamp.color.clone(); lamp.color.copy(off); m.sphere({ c: [.022, .0125, .056], r: .0042, seg: 14, mat: lamp }); m.cyl({ at: [.022, .010, .078], r: .008, h: .010, seg: 24, mat: chr });
      for (const s of [-1, 1]) { m.torus({ c: [s * .134, -.018, -.02], r: .009, t: .002, rot: [0, 0, 0], seg: 6, steps: 20, mat: chr }); m.tube({ points: [[s * .134, -.012, -.02], [s * .15, .05, .02], [s * .19, .17, .15], [s * .2, .30, .34]], r: .0055, seg: 6, mat: cs }); }
      return { reels, needle, keys, lamp: { m: lamp, on, off } };
    },
  },
  scope: {
    hip: [[.15, -.17, -.34], [.05, .22, 0]], use: [[.004, -.012, -.2], [0, 0, 0]],
    build(m) {
      const b = m.at([0, 0, .02], FWD), brs = 'brass'; b.lathe({ seg: 32, points: [[.009, -.118], [.0165, -.118], [.0175, -.112], [.0135, -.104], [.0125, -.098], [.0125, -.055]], mat: brs }); b.lathe({ seg: 32, points: [[.0152, -.058], [.0165, -.057], [.0165, -.048], [.0152, -.046], [.0152, .010]], mat: brs }); b.lathe({ seg: 32, points: [[.0182, .006], [.0198, .008], [.0198, .018], [.0186, .020]], mat: brs });
      b.lathe({ seg: 32, points: [[.0186, .019], [.0190, .022], [.0190, .112], [.0186, .114]], mat: ['leather', { color: '#5a2f1b', rough: .7 }] }); b.lathe({ seg: 36, points: [[.0186, .112], [.0212, .115], [.0228, .124], [.0232, .150], [.0245, .152], [.0245, .160], [.0205, .161], [.0195, .156]], mat: brs }); b.sphere({ c: [0, .155, 0], r: .0198, seg: 24, scale: [1, .16, 1], mat: ['glass', { color: '#47647a', opacity: .9 }] });
      hand(m.at([0, 0, -.045], FWD), { r: .0192, arm: [.05, -.2, -.07] }); hand(m.at([0, 0, .030], FWD), { r: .0168, side: -1, arm: [.09, -.2, -.05], thumb: 0 }); return {};
    },
  },
  torch: {
    hip: [[-.175, -.185, -.34], [.06, -.06, .06]], use: [[-.175, -.185, -.34], [.06, -.06, .06]],
    build(m) {
      const b = m.at([0, 0, 0], FWD), chr = ['metal', { color: '#aeb2b1', rough: .3 }]; b.lathe({ seg: 28, points: [[.003, -.095], [.013, -.094], [.0165, -.088], [.0165, -.08], [.0155, -.078], [.0155, .06], [.0175, .066], [.0225, .080], [.0290, .094], [.0300, .098], [.0300, .112], [.0262, .114], [.0255, .108]], mat: chr }); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; b.box({ c: [Math.cos(a) * .0155, -.01, Math.sin(a) * .0155], size: [.0016, .12, .0016], rot: -a, mat: chr }); } b.torus({ c: [0, .103, 0], r: .0302, t: .0016, rot: [Math.PI / 2, 0, 0], steps: 36, seg: 6, mat: chr });
      const lens = ownMat('glow', { color: '#fff0cc', glow: 3 }), on = lens.color.clone(), off = on.clone().multiplyScalar(.05); lens.color.copy(off); b.cyl({ at: [0, .1085, 0], r: .0258, h: .003, seg: 28, mat: lens }); m.box({ c: [0, .0175, -.04], size: [.009, .005, .026], mat: ['plain', { color: '#1a1817' }], bevel: .002 });
      hand(m.at([0, 0, .016], FWD), { r: .0160, side: -1, arm: [.04, -.2, -.08] }); return { lens: { m: lens, on, off } };
    },
  },
};
/** 建立一件工具的模型，隱藏後回傳 { obj, parts, def } */
export function buildModel(id, parent) { const def = MODELS[id], m = new VM(parent); const parts = def.build(m); m.done(); m.obj.visible = false; return { obj: m.obj, parts, def }; }
