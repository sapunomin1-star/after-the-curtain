// 海燕號：停在碼頭邊到 06:30。整艘船（網格、碰撞、燈、互動）收在同一組，開船後一起消失；片尾用 G.world.ferry 讓它離岸。
import { X } from '../../props/exterior.js';
import { THREE, G, PI, H, SAIL, say, has, sfx, plain, wood, planks, iron, pl, rod, paint, paperBase, print, hand, lines, labelMat, poster, sheet, FLAT, rule } from './parts.js';

const K = 'quay.ferry', AT = [-36, 0, -78.4];

export function ferryBoat(z) {
  const g0 = z.group, t0 = z.target, l0 = z.lights.length, cols = [], g = new THREE.Group(), t = Object.create(t0); g.name = 'ferry'; g0.add(g); t.buckets = new Map(); t.group = g; t.collide = (...a) => { t0.collide(...a); cols.push(t0.last); }; z.group = g; z.target = t; let F; const n0 = new Set(G.interact.targets?.keys?.() || []), ids = [];
  try { F = X.ferry(z, { id: K, at: AT, rot: 0, water: -1.2, lit: true, gangway: true, gangTo: 4.72, lineTo: [[-28, .56, -73.2], [-44, .56, -73.2]] }); fit(z, F, ids); const had = new Set(g.children); t.flushStill(); F.still = g.children.filter(c => !had.has(c)); } finally { z.group = g0; z.target = t0; }
  void n0; const lights = z.lights.slice(l0), docked = () => G.state.S.time < SAIL; let on = null, forced = null, move = null;
  for (const id of [K + '.ladder', K + '.ladder~top', ...ids]) { const q = G.interact.get(id); if (!q) continue; const e = q.enabled; q.enabled = () => docked() && (!e || e()); }
  const show = (v, solid) => { g.visible = v; for (const c of cols) c?.setEnabled(solid); for (const l of lights) l.set(v); for (const m of F.still) m.visible = solid; };
  G.world.ferry = { docked, group: g, node: F.node,
    /** 片尾用：offset [x,y,z] 固定位置；null 交還給時鐘 */
    set(o) { move = null; forced = o; if (o) { g.position.set(...o); show(true, false); on = 'film'; } else { g.position.set(0, 0, 0); on = null; } },
    sail(a, b, secs) { this.set(a); move = { a, b, secs, t: 0 }; } };
  G.updaters.add(dt => {
    if (move) { move.t = Math.min(1, move.t + dt / move.secs); const k = move.t * move.t * (3 - 2 * move.t) * .5 + move.t * .5; g.position.set(...move.a.map((v, i) => v + (move.b[i] - v) * k)); }
    if (forced) return; const d = docked(); if (d === on) return; const first = on === null; on = d; g.position.set(0, 0, 0); show(d, d); const l = G.audio.loops?.get?.('quay.boat'); l?.set?.(d ? .5 : 0);
    if (!d) { const p = G.player.pos; if (p.z < -74.05 && p.x < -23.4 && p.x > -48.6 && p.y > -1.4) { G.player.teleport(-34, .02, -70.4, 0, 0); if (!first) say('船員把妳請下船。跳板在身後收了起來。'); } }
  });
}

/* —— 船上的東西 —— */
function fit(z, F, ids) {
  const W = (x, y, q) => [AT[0] + x, AT[1] + y, AT[2] + q], D = .25, add = o => { ids.push(o); return o; };
  // 船尾那排的保留牌
  z.reading({ id: add(K + '.seat'), at: W(-6.24, D + .72, 1.2), rot: -H, title: '保留座', label: '椅背上的牌子', style: 'slip', build: n => { n.box({ c: [0, 0, .008], size: [.2, .11, .004], mat: ['paper', { color: '#e6dcbf' }] }); n.plane({ c: [0, 0, .0105], size: [.19, .1], mat: paint('hb:resv', 380, 200, (x, w, h) => { paperBase(x, w, h, { c: '#e6dcbf' }); print(x, '保　留', w / 2, 52, 44, { w: 800, c: '#8c2a22' }); hand(x, '高先生　行李一件', w / 2, 132, 38); }) }); }, pages: ['<h3>保　留</h3><p class="hand">高先生。船尾靠窗。<br>行李一件，自己拿，不要碰。</p>'] });
  z.reading({ id: add(K + '.rules'), at: W(3.18, D + 1.5, -1.05), rot: -H, title: '乘客須知', label: '乘客須知', style: 'type', build: poster('hb:rules', .4, .5, (x, w, h) => { print(x, '乘客須知', w / 2, 44, 36, { w: 800 }); lines(x, ['一　開船前十分鐘收跳板', '二　活禽請放船尾', '三　暈船者請看遠方', '四　本船不等人'], 26, 110, 27, 70); }, { board: '#3b3026' }), pages: ['<h3>乘客須知</h3><p>一　開船前十分鐘收跳板。<br>二　活禽請放船尾。<br>三　暈船者請看遠方。<br>四　本船不等人。</p><p class="hand">第四條底下：「等過一次。民國四十七年。她們沒有來。」</p>'] });
  // 船鐘
  const c = W(-8.24, D + 1.72, 1.05), b = z.node(c, 0, { body: 'none' }); b.lathe({ seg: 22, points: [[.085, -.15], [.08, -.135], [.055, -.07], [.045, -.02], [.02, 0], [.001, .003]], mat: ['brass', { side: 2 }] }); rod(b, [0, -.03, 0], [0, -.19, 0], .005, 'brass'); b.done(); z.box({ c: [c[0] + .06, c[1] + .02, c[2]], size: [.14, .025, .025], mat: 'brass' }); let s = 0; z.use({ id: add(K + '.bell'), at: [c[0], c[1] - .08, c[2]], size: [.2, .26, .2], label: '船鐘', verb: '敲', use: () => { sfx('bell', c, .8, 1.25); s = .5; let q = 0; G.interact.animate({ tick(dt) { q += dt; b.obj.rotation.z = Math.sin(q * 9) * s * Math.exp(-q * 1.6); return q < 3; } }); if (!has(K + '.bell')) { G.state.obj(K + '.bell', 1); setTimeout(() => say('船上沒有人出來看。鍋爐在甲板底下，自己哼著。'), 900); } } });
  // 船員的便當與紙牌
  z.look({ id: add(K + '.cards'), at: W(-3.05, D + .47, -1.2), size: [.4, .08, .5], label: '椅子上的牌局', text: ['三個人的牌，打到一半。輪到中間那個。', '賭注是三顆糖。'] }); const r = [[0, .1], [.09, .13], [-.08, .08], [.03, -.12], [.1, -.15], [-.06, -.14]]; r.forEach(([x, q], i) => z.box({ c: W(-3.05 + x, D + .4435 + i * .0008, -1.2 + q), size: [.055, .001, .085], rot: i * .9, mat: plain(i % 2 ? '#e8e0c8' : '#8c2a22', .6) })); for (let i = 0; i < 3; i++) z.sphere({ c: W(-3.05 + (i - 1) * .03, D + .45, -1.19), r: .009, seg: 8, mat: plain(['#c9503a', '#d8b04a', '#5f9a7a'][i], .3) });
  // 舷梯旁的開船牌（留在碼頭上）
}
