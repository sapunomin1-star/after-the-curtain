// 每座樓梯蹲／走／跑的速度：AREAS=all node tools/qa/stairs.mjs
const { d, G } = await import('../sim.mjs');
G.npcs.list ??= new Map(); if (typeof G.npcs.list.values !== 'function') G.npcs.list = new Map();
d.start({ at: [0, 0, -9, 0] });
for (const n of G.nav.nodes.values()) for (const l of n.links.values()) { const op = l.door && G.interact.openables.get(l.door); if (op) { op.amount = op.goal = 1; op.place?.(true); } } G.physics.step?.(1 / 60);
G.input.is = () => false; const P = G.player, STEP = 1 / 60, rows = [], seen = new Set();
const go = (a, b, mode) => { P.setCrouch(false); P.teleport(a.p.x, a.p.y + .03, a.p.z, 0); for (let i = 0; i < 20; i++) { P.auto = null; P.update(STEP); G.physics.step(STEP); } if (mode === 'crouch') P.setCrouch(true); let t = 0, air = 0, n = 0; const L = a.p.distanceTo(b.p), lim = 6 + L / .15;
  while (t < lim) { const dx = b.p.x - P.pos.x, dz = b.p.z - P.pos.z, l = Math.hypot(dx, dz); if (l < .3) { P.auto = null; return [L / t, air / n, Math.abs(P.pos.y - b.p.y)]; } P.auto = { x: dx / l, z: dz / l, run: mode === 'run' }; P.update(STEP); G.physics.step(STEP); t += STEP; n++; if (!P.grounded) air++; } P.auto = null; return null; };
for (const a of G.nav.nodes.values()) for (const [k] of a.links) { const b = G.nav.nodes.get(k), key = [a.id, k].sort().join('|'); if (!b || seen.has(key)) continue; seen.add(key); const dy = b.p.y - a.p.y, flat = Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z); if (Math.abs(dy) < 1.2 || flat < Math.abs(dy) * .6) continue; const [lo, hi] = dy > 0 ? [a, b] : [b, a]; rows.push([lo.id + '→' + hi.id, (Math.atan2(Math.abs(dy), flat) * 57.3).toFixed(0), ...['crouch', 'walk', 'run'].flatMap(m => [go(lo, hi, m), go(hi, lo, m)].map(r => r ? r[0].toFixed(2) + (r[1] > .02 ? '/' + (r[1] * 100).toFixed(0) + '%離地' : '') + (r[2] > .5 ? '!高度' : '') : '卡'))]); }
console.log('樓梯 角度 蹲上 蹲下 走上 走下 跑上 跑下'); for (const r of rows) console.log(r.join(' ')); process.exit(0);
