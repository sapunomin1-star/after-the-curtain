// 《潮汐以南》首映海報與貼上去的燙金署名。尺寸 .86×1.24×.05（貼牆，at 為外框底邊中心、局部 +z 朝室內）；正面淨空 .7，建議 at.y ≈ .85。
import { G, THREE, PI, TAU, rig, sheet, board, text, line, star, disc, rng, state, tween, model, clamp, damp, lerp, closeup, planeAt, award, hot, touch, FONT, pictureMat } from './kit.js';

const W = .72, H = 1.08, SW = .5, SH = .088, SY = -.332, D = [.5, -.866], R = .0115, LMAX = .092; let tex = null;
const GOLD = c => { const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#fff0b8'); g.addColorStop(.45, '#e2ab58'); g.addColorStop(.55, '#b87a38'); g.addColorStop(1, '#f4d08a'); return g; };
function gilt(c, s, x, y, size, o = {}) { c.save(); c.translate(x, y - size / 2); const k = size / 90; c.scale(k, k); c.font = `${o.weight || 700} 90px ${o.font || FONT.serif}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(16,6,4,.7)'; c.fillText(s, 3, 49); c.fillStyle = GOLD(c); c.fillText(s, 0, 45); c.restore(); }
function art(c, w, h) {
  let g = c.createLinearGradient(0, 0, 0, h * .62); g.addColorStop(0, '#0f2438'); g.addColorStop(.55, '#2d5667'); g.addColorStop(1, '#c08257'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  g = c.createRadialGradient(w * .66, h * .24, 20, w * .66, h * .24, 330); g.addColorStop(0, 'rgba(255,236,190,.55)'); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); disc(c, w * .66, h * .24, 128, '#f3e2b8'); for (const [a, b, r] of [[-34, -20, 26], [40, 30, 18], [10, -58, 14]]) disc(c, w * .66 + a, h * .24 + b, r, 'rgba(190,160,110,.22)');
  const r = rng(8); for (let i = 0; i < 90; i++) disc(c, r() * w, r() * h * .3, r() * 1.8 + .4, `rgba(255,244,214,${.2 + r() * .5})`);
  const hill = (y, a, col, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * f + a) * 26 + Math.sin(x * f * 2.7 + a * 2) * 11); c.lineTo(w, h); c.fill(); }; hill(h * .44, .6, '#3d5a66', .008); hill(h * .475, 2.2, '#22414f', .011);
  g = c.createLinearGradient(0, h * .5, 0, h * .74); g.addColorStop(0, '#1b4a5a'); g.addColorStop(1, '#0c2430'); c.fillStyle = g; c.fillRect(0, h * .5, w, h * .24); for (let i = 0; i < 60; i++) { const y = h * .5 + i * i * .1 + 6, q = Math.abs(w * .66 - w / 2) * 0; c.fillStyle = `rgba(243,220,170,${.5 - i * .006})`; const ww = 26 + r() * 120 + i * 1.4; c.fillRect(w * .66 - ww / 2 + (r() - .5) * 60 + q, y, ww, 2 + r() * 2); }
  c.fillStyle = '#d3b083'; c.beginPath(); c.moveTo(0, h * .74); c.bezierCurveTo(w * .3, h * .655, w * .5, h * .735, w, h * .68); c.lineTo(w, h * .8); c.lineTo(0, h * .8); c.fill(); c.strokeStyle = 'rgba(250,240,214,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * .738); c.bezierCurveTo(w * .3, h * .653, w * .5, h * .733, w, h * .678); c.stroke();
  // 走在潮線上的女人：剪影
  c.save(); c.translate(w * .335, h * .688); c.fillStyle = '#16202a'; c.beginPath(); c.moveTo(-18, -178); c.bezierCurveTo(-34, -120, -58, -60, -84, 0); c.bezierCurveTo(-30, 16, 30, 12, 62, -8); c.bezierCurveTo(30, -70, 24, -120, 20, -178); c.fill(); c.beginPath(); c.ellipse(1, -206, 17, 21, .12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-14, -218); c.bezierCurveTo(-60, -214, -84, -186, -116, -192); c.bezierCurveTo(-82, -170, -40, -170, -10, -186); c.fill(); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = '#16202a'; c.beginPath(); c.moveTo(16, -168); c.quadraticCurveTo(46, -132, 74, -140); c.stroke(); c.beginPath(); c.moveTo(-12, -4); c.lineTo(-20, 30); c.moveTo(20, -4); c.lineTo(34, 24); c.stroke(); c.restore();
  for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(60,40,26,${.5 - i * .06})`; c.beginPath(); c.ellipse(w * .3 - i * 44, h * .716 + i * 3 + (i % 2) * 9, 11, 5, -.2, 0, TAU); c.fill(); }
  c.fillStyle = '#5d1a1b'; c.fillRect(0, h * .765, w, h * .235); g = c.createLinearGradient(0, h * .765, 0, h); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(0, h * .765, w, h * .235);
  gilt(c, '銀星大戲院　隆重首映', w / 2, 74, 34); ['潮', '汐', '以', '南'].forEach((s, i) => gilt(c, s, 142, 200 + i * 152, 136)); text(c, 'SOUTH  OF  THE  TIDE', 50, h * .5, 22, { font: FONT.latin, color: '#f0dfb4', gap: 2 });
  text(c, '主演　沈 月 白', w - 54, h * .628, 36, { align: 'right', color: '#f6e6bd', weight: 600 });
  const Y = h / 2 - SY * h / H; line(c, 90, Y - 92, w - 90, Y - 92, '#d9a65a', 2); line(c, 90, Y + 92, w - 90, Y + 92, '#d9a65a', 2); text(c, '十一月十六日　晚間九時三十分　首映', w / 2, Y + 128, 29, { align: 'center', color: '#edd9a8' }); star(c, 120, Y + 128, 10, '#d9a65a'); star(c, w - 120, Y + 128, 10, '#d9a65a');
  // 原本印著的那一行：導演名在前
  const px = w / W, X = q => w / 2 + q * px; c.fillStyle = '#4c1517'; c.fillRect(X(-SW / 2 + .003), Y - SH / 2 * px + 4, SW * px - 8, SH * px - 8); gilt(c, '葉', X(-SW / 2 + .063), Y + 3, 90); gilt(c, '晴', X(-SW / 2 + .165), Y + 3, 90); gilt(c, '導演', X(SW / 2 - .1), Y, 52);
  for (let i = 0; i < 500; i++) { c.fillStyle = r() > .5 ? 'rgba(226,205,160,.35)' : 'rgba(40,10,10,.3)'; c.fillRect(X(-SW / 2) + r() * SW * px, Y + (r() - .5) * SH * px, 2 + r() * 12, 1 + r() * 2); }
  c.strokeStyle = '#d9a65a'; c.lineWidth = 5; c.strokeRect(22, 22, w - 44, h - 44); c.lineWidth = 1.5; c.strokeRect(33, 33, w - 66, h - 66); for (let i = 0; i < 2600; i++) { c.fillStyle = r() > .5 ? 'rgba(255,240,210,.05)' : 'rgba(0,0,0,.07)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}
function stripArt(c, w, h) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1d4b49'); g.addColorStop(.5, '#275f5a'); g.addColorStop(1, '#173c3b'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a65a'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.lineWidth = 1.5; c.strokeRect(17, 17, w - 34, h - 34); gilt(c, '導', 190, h / 2, 62); gilt(c, '演', 280, h / 2, 62); ['高', '啟', '明'].forEach((s, i) => gilt(c, s, 470 + i * 128, h / 2, 96)); star(c, 74, h / 2, 13, '#d9a65a'); star(c, w - 74, h / 2, 13, '#d9a65a'); }
function stripBack(c, w, h) { const r = rng(77); c.fillStyle = '#dccca2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = r() > .4 ? 'rgba(255,250,232,.35)' : 'rgba(130,96,52,.16)'; c.save(); c.translate(r() * w, r() * h); c.rotate(-.5 + r() * .3); c.fillRect(0, 0, 40 + r() * 160, 1 + r() * 5); c.restore(); } }
const maps = () => tex ||= { poster: board(1036, 1554, art, { dim: 1 }), strip: board(900, 158, stripArt, { rough: .38, metal: .25, dim: 1 }), back: board(900, 158, stripBack, { dim: .9 }) };
/** 沿 D 方向從左上角捲起 L 公尺；就地改寫頂點 */
function curl(g, L) {
  const p = g.attributes.position, b = g.userData.flat, cx = -SW / 2, cy = SH / 2; for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], s = (x - cx) * D[0] + (y - cy) * D[1], u = L - s; if (u <= 0) { p.setXYZ(i, x, y, .0004); continue; } let t, z; if (u < PI * R) { t = L - R * Math.sin(u / R); z = R * (1 - Math.cos(u / R)); } else { t = L + (u - PI * R); z = 2 * R + (u - PI * R) * .12; } const m = t - s; p.setXYZ(i, x + D[0] * m, y + D[1] * m, .0004 + z); }
  p.needsUpdate = true; g.computeVertexNormals();
}
const stripGeo = () => { const g = new THREE.PlaneGeometry(SW, SH, 90, 18); g.userData.flat = g.attributes.position.array.slice(); return g; };
function buildModel(B) { const m = maps(), g = stripGeo(); curl(g, LMAX); sheet(B, W, H, m.poster.mat, m.back.mat, { t: .001 }); for (const x of [m.strip.mat, backMat()]) { const o = new THREE.Mesh(g, x); o.position.set(0, SY, .001); (B.obj || B).add(o); } }
let bm = null; const backMat = () => bm ||= (() => { const m = pictureMat(maps().back.tex, { rough: .85 }); m.side = THREE.BackSide; return m; })();
const DEF = { name: '翹角的海報', desc: '署名那一條是後來才貼上去的。底下的字，只露出了上半截。', kind: '物證', build: buildModel, inspect: { rot: [0, -.15, 0], zoom: 1.6 } };

/** 海報與燙金貼條。撕開後取得【poster】 */
export function posterPeel(api, zone, o) {
  model('poster', DEF); const Q = rig(zone, o), { B } = Q, S = state('poster'), m = maps(), F = .07, cy = H / 2 + F, wood = ['wood', { color: '#2f1c12' }];
  B.box({ c: [0, cy, .008], size: [W + .02, H + .02, .016], mat: ['plain', { color: '#241a14' }] }); for (const s of [-1, 1]) { B.box({ c: [s * (W / 2 + F / 2 - .005), cy, .022], size: [F, H + F * 2 - .01, .044], mat: wood, bevel: .01 }); B.box({ c: [0, cy + s * (H / 2 + F / 2 - .005), .022], size: [W + F * 2 - .01, F, .044], mat: wood, bevel: .01 }); B.box({ c: [s * (W / 2 - .001), cy, .034], size: [.007, H + .002, .012], mat: 'brass' }); B.box({ c: [0, cy + s * (H / 2 - .001), .034], size: [W + .002, .007, .012], mat: 'brass' }); for (const t of [-1, 1]) B.sphere({ c: [s * (W / 2 + F / 2 - .005), cy + t * (H / 2 + F / 2 - .005), .044], r: .009, seg: 12, scale: [1, 1, .5], mat: 'brass' }); }
  B.plane({ c: [0, cy, .0168], size: [W, H], mat: m.poster.mat }); B.solid({ c: [0, cy, .02], size: [W + F * 2, H + F * 2, .04] });
  const n = Q.part([0, cy + SY, .0172], 0), g = stripGeo(), front = new THREE.Mesh(g, m.strip.mat), rear = new THREE.Mesh(g, backMat()); front.castShadow = true; front.receiveShadow = rear.receiveShadow = true; n.obj.add(front, rear);
  let L = S.done ? LMAX * .9 : S.peel ?? .02, want = L, shown = -1; const apply = () => { if (Math.abs(L - shown) > .0002) { shown = L; curl(g, L); g.computeBoundingSphere(); } }; apply();
  const pad = hot(n, [0, 0, .01], [SW, SH + .02, .03]); let view = null, hold = 0, snd = 0, d0 = 0;
  const cam = Q.cam([-.03, cy + SY + .05, .5], [0, cy + SY, 0], 38);
  const pull = v => { want = clamp(v, .018, LMAX); if (Math.abs(want - snd) > .011) { snd = want; Q.sfx('paper', [0, cy + SY, .03], .35, .8 + Math.random() * .3); } };
  function open() {
    if (view) return; hold = 0;
    view = closeup({ id: 'poster', title: '《潮汐以南》海報', cam, hint: S.done ? '再撕，底下的字就要跟著破了。' : '左上角翹了起來。按住往右下方拖，慢慢撕。', parts: [{ obj: pad, label: '燙金署名', verb: '撕開', start(p, h) { const l = n.obj.worldToLocal(h.point.clone()); d0 = want - .5 * ((l.x + SW / 2) * D[0] + (l.y - SH / 2) * D[1]); }, drag(dx, dy, p, e) { const l = planeAt(e, n, .012); if (l) pull(d0 + .5 * ((l.x + SW / 2) * D[0] + (l.y - SH / 2) * D[1])); } }],
      onKey(a) { if (a === 'right' || a === 'back' || a === 'use') { pull(want + .008); return true; } if (a === 'left' || a === 'forward') { pull(want - .008); return true; } },
      tick(dt) { L = damp(L, want, 11, dt); apply(); if (!S.done) { S.peel = +want.toFixed(4); if (L > LMAX * .94) { if ((hold += dt) > .45) finish(); } else hold = 0; } }, onClose() { view = null; if (!S.done) touch(); else tween(.5, k => { L = want = lerp(L, LMAX * .9, k); apply(); }); } });
  }
  function finish() { Q.sfx('paper', [0, cy + SY, .03], 1); award(api, 'poster', 'poster', { how: '撕開貼條' }); view?.hint('黏得很牢。再撕，底下的字就要跟著破了。'); G.ui.caption('底下還有字。第一個字，上半部是草字頭。', 5); }
  Q.use({ id: 'poster', c: [0, cy, .03], size: [W, H, .05], label: '《潮汐以南》海報', verb: '細看', range: 2.2, use: open });
  return { node: n, open };
}
