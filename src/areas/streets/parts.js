// 街區共用零件：貼紙圖集、磚牆、街屋量體、鐵柵、野貓、郵筒、手壓幫浦、火盆。
import { THREE, G, PI, TAU, UP, sin, cos, abs, min, max, hypot, floor, round, clamp, damp, rng, place, pl, iron, wood, planks, matte, steel, chrome, rubber, paint, print, hand, rule, frame, poly, disc, grain, paperBase, rod, strut, halo, ao, anim, sfx, polyTube, black } from '../../props/exterior/core.js';
import { X } from '../../props/exterior.js';
import { puddleMat } from '../../props/exterior/street.js';

export { THREE, G, PI, TAU, UP, sin, cos, abs, min, max, hypot, floor, round, clamp, damp, rng, place, pl, iron, wood, planks, matte, steel, chrome, rubber, paint, print, hand, rule, frame, poly, disc, grain, paperBase, rod, strut, halo, ao, anim, sfx, polyTube, black, X };
export const T = (h, m = 0) => h * 3600 + m * 60, now = () => G.state.S.time, flag = id => G.state.flag(id), say = (t, s) => G.ui.caption(t, s), E = PI / 2, W = -PI / 2;
export const P = (...a) => a.map(t => `<p>${t}</p>`).join('');

/** 一張貼圖放多張紙（整區只多一次繪製）。cells：{名:{w,h,draw(ctx,w,h)}}（像素）。回傳 (B, 名, {c,rot,size}) => void */
export function atlas(key, size, cells, o = {}) {
  let x0 = 0, y0 = 0, row = 0; const at = {}, pad = 4;
  for (const [k, c] of Object.entries(cells)) { if (x0 + c.w > size) { x0 = 0; y0 += row + pad; row = 0; } if (y0 + c.h > size) console.error('圖集放不下', key, k); at[k] = [x0, y0, c.w, c.h]; x0 += c.w + pad; row = max(row, c.h); }
  const m = paint('st:' + key, size, size, x => { for (const [k, c] of Object.entries(cells)) { const [a, b, w, h] = at[k]; x.save(); x.translate(a, b); x.beginPath(); x.rect(0, 0, w, h); x.clip(); c.draw(x, w, h); x.restore(); } }, o);
  return (B, k, p) => {
    const [a, b, w, h] = at[k], g = new THREE.PlaneGeometry(1, 1, p.div || 1, p.div || 1), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (a + .5 + u.getX(i) * (w - 1)) / size, 1 - (b + .5 + (1 - u.getY(i)) * (h - 1)) / size);
    const s = p.size || [p.w, p.w * h / w]; B.geom(g, m, { c: p.c, rot: p.rot || 0, scale: [s[0], s[1], 1], uv: 'keep' }); return s;
  };
}
/** 告示紙：標題＋幾行字 */
export const notice = (title, lines, o = {}) => (x, w, h) => {
  paperBase(x, w, h, { c: o.c || '#e4d9ba', seed: o.seed || 3, stain: o.stain ?? 1.4 }); if (o.red !== false) frame(x, w * .04, w * .04, w * .92, h - w * .08, o.ink2 || '#8a2a22', w * .008);
  const n = [...title].length, s = min(w * .82 / n, h * .17); print(x, title, w / 2, h * .13, s, { w: 800, c: o.head || '#7a221c' }); const k = min(h * .75 / (lines.length + .5), w * .085); lines.forEach((t, i) => (o.hand ? hand : print)(x, t, o.left ? w * .1 : w / 2, h * .27 + (i + .4) * (h * .66 / lines.length), min(k, w * .84 / max(1, [...t].length)), { a: o.left ? 'left' : 'center', c: o.ink || '#2b2520' }));
  if (o.tear) { x.globalCompositeOperation = 'destination-out'; poly(x, [[w, h], [w, h * (1 - o.tear)], [w * .8, h * (1 - o.tear * .6)], [w * .62, h]], '#000'); x.globalCompositeOperation = 'source-over'; }
};
/** 電影海報（街上淋過雨的版本） */
export const filmPoster = (title, sub, c1, c2, o = {}) => (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (o.sea) { for (let i = 0; i < 14; i++) { x.strokeStyle = `rgba(225,236,226,${.12 + i * .02})`; x.lineWidth = 2 + i * .4; x.beginPath(); for (let a = 0; a <= w; a += 8) x.lineTo(a, h * (.55 + i * .022) + sin(a * .03 + i * 1.7) * (3 + i)); x.stroke(); } poly(x, [[w * .46, h * .56], [w * .54, h * .56], [w * .56, h * .36], [w * .52, h * .28], [w * .47, h * .36]], '#1c2a30'); disc(x, w * .505, h * .25, w * .035, '#d9bfa0'); poly(x, [[w * .3, h * .2], [w * .7, h * .2], [w * .5, h * .1]], '#a32c22'); }
  else { disc(x, w * (o.dx || .6), h * .36, w * .2, o.d || 'rgba(255,236,190,.75)'); poly(x, [[w * .2, h * .7], [w * .36, h * .3], [w * .46, h * .7]], 'rgba(10,14,18,.7)'); }
  const n = [...title].length, s = min(w * .86 / n, h * .13); print(x, title, w / 2, h * (o.sea ? .73 : .8), s, { w: 900, c: '#f3e7c8' }); print(x, sub, w / 2, h * (o.sea ? .82 : .88), min(w * .06, w * .84 / [...sub].length), { c: '#f3e7c8' }); if (o.strip) { x.fillStyle = '#e2d3ab'; x.fillRect(w * .1, h * .885, w * .8, h * .06); print(x, o.strip, w / 2, h * .916, w * .06, { c: '#2a2119', w: 800 }); x.fillStyle = 'rgba(60,40,20,.35)'; poly(x, [[w * .9, h * .885], [w * .9, h * .945], [w * .84, h * .945]], '#f1e7cb'); }
  const r = rng(n * 77 + 5); for (let i = 0; i < 26; i++) { const a = r() * w; x.fillStyle = `rgba(240,232,210,${r() * .13})`; x.fillRect(a, 0, 1 + r() * 7, h * (.3 + r() * .7)); } grain(x, w, h, .3);
};

/** 街屋量體：立面後面的屋身與屋頂（從高處看得見）。rect:[x0,z0,x1,z1] */
export function mass(z, rect, h, o = {}) {
  const [a, b, c, d] = rect, w = c - a, l = d - b, m = o.mat || ['concrete', { color: '#6f6a5c', tile: 5 }], cx = (a + c) / 2, cz = (b + d) / 2; z.box({ c: [cx, h / 2, cz], size: [w, h, l], mat: m, faces: { py: 'concrete' }, skip: ['ny', ...(o.skip || [])], solid: o.solid !== false, surface: 'concrete' }); z.roof(a, b, c, d, h);
  if (o.parapet !== false) for (const [p, q, L] of [[[cx, d - .1], 0, w], [[cx, b + .1], 0, w], [[a + .1, cz], E, l - .4], [[c - .1, cz], E, l - .4]]) z.box({ c: [p[0], h + .22, p[1]], size: [L, .44, .2], rot: q, mat: m });
}
/** 磚牆附壓頂：from/to [x,z] */
export function yardWall(z, from, to, h, o = {}) { z.wall({ from, to, h, t: o.t || .24, mat: o.mat || ['brick', { color: '#6f4a3c' }], openings: o.openings, surface: 'concrete' }); const dx = to[0] - from[0], dz = to[1] - from[1], L = hypot(dx, dz); z.box({ c: [(from[0] + to[0]) / 2, h + .04, (from[1] + to[1]) / 2], size: [L + .06, .09, (o.t || .24) + .1], rot: Math.atan2(-dz, dx), mat: 'concrete' }); if (o.glass) { const r = rng(round(L * 31)), n = round(L / .13); for (let i = 0; i < n; i++) { const t = (i + r() * .8) / n; z.box({ c: [from[0] + dx * t, h + .11, from[1] + dz * t], size: [.035, .05 + r() * .06, .012], rot: [r() * .5, r() * 6, r() * .5], mat: pl(['#5a7a5c', '#6a7f86', '#7a5a34'][i % 3], .12) }); } } }
/** 直條鐵柵 */
export function ironFence(z, from, to, o = {}) { const { h = 1.5, y = 0, gap = .15, r = .011, spear = true } = o, dx = to[0] - from[0], dz = to[1] - from[1], L = hypot(dx, dz), B = z.at([(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2], Math.atan2(-dz, dx)), m = iron(o.color || '#1f2a28'), n = round(L / gap); for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n, big = i % 12 === 0; B.box({ at: [x, 0, 0], size: big ? [.05, h + .06, .05] : [r * 2, h, r * 2], mat: m }); if (spear && !big) B.cyl({ at: [x, h, 0], r: .02, r2: .001, h: .09, seg: 4, mat: m }); } for (const k of [.12, h - .14]) B.box({ c: [0, k, 0], size: [L, .035, .03], mat: m }); if (o.solid !== false) B.solid({ c: [0, (o.solidH || h) / 2, 0], size: [L, o.solidH || h, .08], surface: 'metal' }); }

/* ───────── 野貓 ───────── */
const COAT = { black: ['#1a1a1c', '#101012'], tabby: ['#7a624a', '#4a3828'], calico: ['#d8cfbe', '#9a5a2a'], grey: ['#6e7478', '#4a5054'], white: ['#cfcabd', '#b5afa0'] }, fur = c => pl(c, .8), limb = (B, p, q, r, r2, c) => rod(B, p, q, r, fur(c), 9, r2);
/** 會看人的貓。{id, at, rot, coat, pose:'sit'|'loaf', lines:[…], flee:[[x,y,z]…]} */
export function cat(z, o) {
  const [c, d] = COAT[o.coat || 'tabby'], loaf = o.pose === 'loaf', S = () => G.state.S.obj[o.id], gone = o.flee && S(), n = z.node(gone ? o.flee.at(-1) : o.at, gone ? (o.fleeRot ?? o.rot ?? 0) : o.rot || 0, { body: 'none' });
  if (loaf) { n.sphere({ c: [0, .085, -.03], r: .1, seg: 16, scale: [.92, .84, 1.55], mat: fur(c) }); n.sphere({ c: [0, .1, -.12], r: .085, seg: 14, scale: [1.05, .95, 1], mat: fur(c) }); for (const s of [-1, 1]) n.sphere({ c: [s * .04, .022, .12], r: .024, seg: 8, scale: [1, .8, 1.5], mat: fur(d) }); }
  else { n.sphere({ c: [0, .1, -.05], r: .095, seg: 16, scale: [1, 1.05, 1.12], mat: fur(c) }); n.geom(new THREE.CapsuleGeometry(.062, .13, 6, 14), fur(c), { c: [0, .19, .01], rot: [-.42, 0, 0] }); n.sphere({ c: [0, .23, .052], r: .052, seg: 12, scale: [1, 1.25, .9], mat: fur(o.coat === 'black' ? c : '#cdbfa6') }); for (const s of [-1, 1]) { limb(n, [s * .034, .2, .062], [s * .034, .012, .082], .021, .016, c); n.sphere({ c: [s * .034, .014, .094], r: .02, seg: 8, scale: [1, .7, 1.4], mat: fur(d) }); n.sphere({ c: [s * .075, .06, -.01], r: .055, seg: 12, scale: [.6, 1, 1.25], mat: fur(c) }); n.sphere({ c: [s * .075, .014, .052], r: .02, seg: 8, scale: [1, .7, 1.7], mat: fur(d) }); } }
  if (o.coat === 'tabby' || o.coat === 'calico') for (let i = 0; i < 4; i++) n.torus({ c: [0, loaf ? .09 : .1 + i * .03, loaf ? .04 - i * .06 : -.06 + i * .012], r: loaf ? .083 : .088 - i * .008, t: .008, seg: 5, steps: 18, arc: PI, rot: loaf ? 0 : [-.5, 0, 0], mat: fur(d) });
  n.done();
  const hy = loaf ? .17 : .315, head = n.child([0, hy, loaf ? .125 : .06], 0, { body: 'none' }); head.sphere({ c: [0, .01, 0], r: .056, seg: 16, scale: [1.02, .92, 1], mat: fur(c) }); for (const s of [-1, 1]) { head.cyl({ c: [s * .033, .067, -.006], r: .022, r2: .002, h: .046, seg: 5, rot: [0, 0, -s * .2], mat: fur(s > 0 && o.coat === 'calico' ? d : c) }); head.sphere({ c: [s * .0225, .016, .049], r: .0105, seg: 10, scale: [1, 1, .55], mat: pl('#c6d070', .8) }); head.sphere({ c: [s * .0225, .016, .0555], r: .0048, seg: 6, scale: [.5, 1.5, .5], mat: fur('#0a0a0a') }); head.sphere({ c: [s * .012, -.012, .054], r: .015, seg: 8, scale: [1, .8, .8], mat: fur(o.coat === 'black' ? '#26262a' : '#d8ccb6') }); } head.sphere({ c: [0, -.002, .064], r: .006, seg: 6, mat: fur('#8a4a48') }); head.done();
  const tail = n.child(loaf ? [.06, .05, -.16] : [0, .04, -.14], 0, { body: 'none' }); tail.tube({ points: loaf ? [[0, 0, 0], [.06, -.02, .06], [.07, -.02, .16], [.03, -.025, .24]] : [[0, 0, 0], [.07, -.02, -.04], [.15, -.025, 0], [.17, -.02, .09]], r: .016, seg: 8, steps: 16, mat: fur(d) }); tail.done();
  const v = new THREE.Vector3(), eye = new THREE.Vector3(); let yaw = 0, pit = 0, t0 = o.at[0] * 7, fl = null, away = !!gone, i = 0;
  const run = () => { if (away || !o.flee) return; away = true; fl = { t: 0, pts: [n.obj.position.clone(), ...o.flee.map(p => new THREE.Vector3(...p))] }; G.state.obj(o.id, 1); sfx('meow', n, .7); };
  anim(z, (dt, t) => {
    if (!G.player) return; n.obj.getWorldPosition(v); eye.copy(G.player.view).setY(G.player.view.y + G.player.eye); const dx = eye.x - v.x, dz = eye.z - v.z, L = hypot(dx, dz); if (L > 26) return;
    if (fl) { fl.t += dt / .42; const k = min(floor(fl.t), fl.pts.length - 2), f = min(1, fl.t - k), a = fl.pts[k], b = fl.pts[k + 1]; n.obj.position.lerpVectors(a, b, f); n.obj.position.y += sin(f * PI) * .28; n.obj.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); if (fl.t >= fl.pts.length - 1) { n.obj.position.copy(fl.pts.at(-1)); n.obj.rotation.y = o.fleeRot ?? 0; fl = null; } return; }
    if (!away && o.flee && L < 2.3 && !G.player.crouching && G.player.speed > .8) run();
    let y = L < 7 ? Math.atan2(dx, dz) - n.obj.rotation.y : sin(t * .3 + t0) * .5; y = ((y + PI) % TAU + TAU) % TAU - PI; if (abs(y) > 1.5) y = 0; yaw = damp(yaw, clamp(y, -1.15, 1.15), 5, dt); pit = damp(pit, L < 7 ? clamp(-Math.atan2(eye.y - v.y - .3, L), -.7, .2) : 0, 5, dt); head.obj.rotation.set(pit, yaw, 0, 'YXZ'); tail.obj.rotation.y = sin(t * 1.3 + t0) * .22 * (.5 + .5 * sin(t * .37 + t0));
  });
  const lines = o.lines || ['牠看了看妳的手。沒有東西。', '牠把頭轉回去，繼續看雨。'];
  G.interact.add({ id: o.id + '.pet', node: n, pad: .03, label: o.label || '野貓', verb: '伸手', range: 1.9, use: () => { sfx('meow', n, .8); say(lines[i++ % lines.length]); } });
  G.tools?.addSubject?.({ id: o.id, obj: n, r: .3, label: o.label || '野貓', zone: z.id }); return n;
}

/* ───────── 街上的器具 ───────── */
/** 郵筒 .5×1.45×.4：投遞口的蓋子可掀，裡面卡著信 → {op, node, mouth:Node} */
export function postbox(z, o) {
  const p = place(z, o), { B } = p, m = iron('#2f6a4a'), id = o.id; B.box({ at: [0, 0, 0], size: [.5, .12, .4], mat: 'concrete' }); B.box({ at: [0, .12, 0], size: [.46, .86, .36], mat: m, bevel: .02 }); B.box({ c: [0, 1.225, -.155], size: [.46, .49, .05], mat: m }); for (const s of [-1, 1]) B.box({ c: [s * .212, 1.225, 0], size: [.036, .49, .36], mat: m }); B.box({ c: [0, 1.05, .165], size: [.39, .14, .03], mat: m }); B.box({ c: [0, 1.36, .165], size: [.39, .22, .03], mat: m }); B.box({ c: [0, 1.0, 0], size: [.42, .02, .34], mat: matte('#0c0d0c') });
  B.extrude({ shape: [[-.25, 0], [.25, 0], [.25, .05], [.16, .13], [-.16, .13], [-.25, .05]], depth: .44, mat: m, at: [0, 1.47, -.22] }); B.solid({ at: [0, 0, 0], size: [.5, 1.0, .4], surface: 'metal' }); B.solid({ c: [0, 1.28, -.13], size: [.5, .56, .12], surface: 'metal' }); B.solid({ c: [0, 1.46, 0], size: [.5, .2, .4], surface: 'metal' }); ao(B, .6, .5);
  B.box({ c: [0, .5, .184], size: [.36, .56, .012], mat: m, bevel: .006 }); B.cyl({ c: [.14, .5, .195], r: .016, h: .012, axis: 'z', seg: 12, mat: 'brass' });
  const mouth = z.node(p.W([0, 1.015, .04]), p.yaw, { body: 'none' }), { op, node } = z.hinged({ id, at: p.W([0, 1.248, .186]), rot: p.yaw, axis: 'x', angle: -1.15, speed: 2.4, label: '投遞口', verb: '掀開', build: n => { n.box({ c: [0, -.062, 0], size: [.33, .13, .012], mat: 'brass', bevel: .004 }); n.box({ c: [0, -.112, .016], size: [.1, .014, .024], mat: 'brass', bevel: .004 }); n.solid({ c: [0, -.062, 0], size: [.33, .13, .02], surface: 'metal' }); }, sounds: { open: 'cabinet', close: 'cabinet', shut: 'cabinetshut' }, range: 2 }); return { op, node, mouth, B };
}
/** 手壓幫浦＋石槽 .9×1.1×.8：壓把手會出水 */
export function pump(z, o) {
  const p = place(z, o), { B } = p, m = iron('#2c3a38'); for (const s of [-1, 1]) { B.box({ c: [s * .42, .2, .18], size: [.09, .4, .66], mat: 'concrete' }); B.box({ c: [0, .2, .18 + s * .29], size: [.76, .4, .09], mat: 'concrete' }); } B.box({ c: [0, .08, .18], size: [.76, .16, .5], mat: ['concrete', { color: '#5a5e58' }] }); B.solid({ at: [0, 0, .18], size: [.94, .4, .68], surface: 'concrete' }); B.plane({ c: [0, .22, .18], size: [.75, .49], rot: UP, mat: ['plain', { color: '#0d1a1c', rough: .05, metal: .3 }] });
  B.lathe({ at: [0, 0, -.26], seg: 18, points: [[.12, 0], [.12, .04], [.06, .08], [.055, .5], [.085, .54], [.085, .92], [.1, .95], [.04, 1.02], [.03, 1.06]], mat: m }); B.tube({ points: [[0, .76, -.2], [0, .8, -.06], [0, .76, .06], [0, .66, .1]], r: .034, seg: 10, mat: m }); B.solid({ at: [0, 0, -.26], size: [.2, 1.1, .2], surface: 'metal' });
  const water = z.node(p.W([0, .22, .1]), p.yaw, { body: 'none' }); water.cyl({ at: [0, 0, 0], r: .012, r2: .02, h: .44, seg: 8, mat: ['glass', { color: '#cfe4ea', opacity: .5 }] }); water.done(); water.obj.visible = false; let q = 0, i = 0;
  const lever = z.use({ id: o.id, at: p.W([0, 1.03, -.26]).toArray(), rot: p.yaw, body: 'kinematic', label: '手壓幫浦', verb: '壓水', range: 2.2, build: n => { n.tube({ points: [[0, .02, .06], [0, .03, -.1], [0, -.06, -.34], [0, -.2, -.44]], r: .017, seg: 8, mat: m }); n.sphere({ c: [0, -.21, -.445], r: .03, seg: 10, mat: m }); n.solid({ c: [0, -.03, -.2], size: [.08, .24, .5], surface: 'metal' }); }, use() { if (q > 0) return; q = .001; sfx('ratchet', lever.node, .7); } }), r0 = lever.node.obj.quaternion.clone(), dq = new THREE.Quaternion(), ax = new THREE.Vector3(1, 0, 0);
  anim(z, dt => { if (!q) return; q += dt / 1.5; const s = sin(min(1, q * 1.6) * PI); lever.node.obj.quaternion.copy(r0).multiply(dq.setFromAxisAngle(ax, s * .75)); const on = q > .3 && q < .96; if (on !== water.obj.visible) { water.obj.visible = on; if (on) sfx('water', water, .8); } if (q >= 1) { q = 0; const L = o.lines; if (L) say(L[min(i++, L.length - 1)]); } }); return { B };
}
/** 油桶火盆：爐火會跳 */
export function brazier(z, o) {
  const p = place(z, o), { B } = p; B.lathe({ seg: 22, points: [[.26, 0], [.28, .02], [.28, .3], [.294, .31], [.28, .33], [.28, .62], [.292, .64], [.28, .65], [.262, .65], [.262, .34], [.001, .34]], mat: ['rust', { side: 2 }] }); for (let i = 0; i < 9; i++) B.box({ c: [sin(i * TAU / 9) * .277, .2, cos(i * TAU / 9) * .277], size: [.05, .07, .02], rot: i * TAU / 9, mat: black }); const coal = z.glowMat('#ff7a2c', 1.5), r = rng(6); for (let i = 0; i < 16; i++) { const a = r() * TAU, k = r() * .2; B.geom(new THREE.IcosahedronGeometry(.045 + r() * .03, 0), i % 3 ? coal : matte('#1a1512'), { c: [sin(a) * k, .38 + r() * .04, cos(a) * k], rot: [r() * 6, r() * 6, 0] }); } for (let i = 0; i < 5; i++) rod(B, [(r() - .5) * .3, .36, (r() - .5) * .3], [(r() - .5) * .3, .66 + r() * .16, (r() - .5) * .3], .016, matte('#2a1c12'), 5); B.solid({ at: [0, 0, 0], size: [.5, .66, .5], surface: 'metal' }); ao(B, .7, .7);
  const h = halo(z, p.W([0, .62, 0]), 1.7, '#ff8a3c', .4), light = z.light({ at: p.W([0, .95, 0]), color: '#ff9a4e', intensity: o.intensity ?? 9, distance: 7.5, flicker: .35, mats: [coal, h] }); X.smoke(z, p.W([0, .75, 0]).toArray(), { size: .5, rise: 1.5, color: '#6a5a50', k: .3, n: 4 }); return { B, light };
}
/** 牆上的配電／水表箱：門可開。body(b) 畫裡面（局部 +z 朝外，深 .14） */
export function wallBox(z, o) { const { w = .5, h = .7, d = .16 } = o, p = place(z, o), { B } = p, m = iron(o.color || '#4b5a54'); for (const s of [-1, 1]) { B.box({ c: [s * (w / 2 - .01), 0, d / 2], size: [.02, h, d], mat: m }); B.box({ c: [0, s * (h / 2 - .01), d / 2], size: [w, .02, d], mat: m }); } B.box({ c: [0, 0, .008], size: [w, h, .016], mat: matte('#23282a') }); B.solid({ c: [0, 0, .02], size: [w, h, .04], surface: 'metal' }); o.body?.(B.at([0, 0, .018])); const r = z.hinged({ id: o.id, at: p.W([-w / 2, 0, d + .008]), rot: p.yaw, axis: 'y', angle: -2.1, speed: 1.5, label: o.label || '鐵箱', lock: o.lock, build: n => { n.box({ c: [w / 2, 0, 0], size: [w, h, .016], mat: m, bevel: .005 }); n.box({ c: [w - .05, 0, .014], size: [.03, .09, .014], mat: steel, bevel: .004 }); o.face?.(n.at([w / 2, 0, .0095])); n.solid({ c: [w / 2, 0, 0], size: [w, h, .02], surface: 'metal' }); }, sounds: { open: 'cabinet', close: 'cabinet', shut: 'metalshut' }, onOpen: o.onOpen, range: 2.1 }); return { ...r, p }; }

/** 路緣石：石塊有深淺，外緣削角，外加排水溝的積水。from→to 行進方向的左手邊是車道 */
export function kerb(z, from, to, y, h = .13) { const dx = to[0] - from[0], dz = to[1] - from[1], L = hypot(dx, dz), B = z.at([(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2], Math.atan2(-dz, dx)), n = max(1, round(L / .95)), r = rng(round(from[0] * 13 + to[1] * 7) + 3); for (let i = 0; i < n; i++) { const k = h + (r() - .5) * .008; B.extrude({ shape: [[-.15, -.05], [.15, -.05], [.15, k - .03], [.125, k], [-.15, k]], depth: L / n - .014, mat: ['concrete', { color: ['#6a6c68', '#62655f', '#72736c'][i % 3], rough: .45 }], at: [-L / 2 + i * L / n + L / n - .007, 0, 0], rot: [0, -E, 0] }); } B.solid({ c: [0, h / 2 - .03, 0], size: [L, h + .06, .3], surface: 'concrete' }); B.box({ c: [0, .002, -.26], size: [L, .008, .22], mat: ['concrete', { color: '#3c403d', rough: .3 }] }); B.geom(new THREE.PlaneGeometry(L, .13), puddleMat(), { c: [0, .0085, -.25], rot: UP, uv: 'keep' }); }
/** 垂掛的布：把平面沿 z 起伏 */
export function wavy(g, a, ph = 0) { const p = g.attributes.position; g.computeBoundingBox(); const { min: lo, max: hi } = g.boundingBox; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) - lo.x) / (hi.x - lo.x), v = 1 - (p.getY(i) - lo.y) / (hi.y - lo.y); p.setZ(i, sin(u * 13 + ph) * a * (.35 + v) + sin(u * 5 + v * 3 + ph * 2) * a * .8); } g.computeVertexNormals(); return g; }
