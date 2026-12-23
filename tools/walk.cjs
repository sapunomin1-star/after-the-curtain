// 全地圖行走測試：用玩家真正的碰撞控制器，把導航圖每一段路雙向各走一次，列出卡住的地方。
//   node tools/play.cjs [--areas=…] --timeout=1500000 tools/walk.cjs
module.exports = async ({ dev, log }) => {
  await dev(d => { d.start({ at: [0, 0, -9, 0] }); });
  const total = await dev(d => { const G = d.G, seen = new Set(), L = []; for (const n of G.nav.nodes.values()) for (const [k, l] of n.links) { const key = [n.id, k].sort().join('|'); if (seen.has(key)) continue; seen.add(key); if (window.__walkZones && !window.__walkZones.includes(n.zone)) continue; L.push([n.id, k, l.door || null]); } window.__edges = L; window.__bad = []; window.__skip = [];
    for (const n of G.npcs.list?.values?.() || []) n.col?.setEnabled(false);
    for (const n of G.nav.nodes.values()) for (const l of n.links.values()) { const op = l.door && G.interact.openables.get(l.door); if (op) { op.amount = op.goal = 1; op.place?.(true); } } G.physics.step(); return [L.length, G.nav.nodes.size, G.nav.islands().map(g => g.length + ':' + g.slice(0, 4).join(','))]; });
  log('連線', total[0], '節點', total[1], '節點群', JSON.stringify(total[2]));
  for (let i = 0; i < total[0]; i += 20) {
    await dev((d, i) => {
      const G = d.G, P = G.player, STEP = 1 / 60, N = id => G.nav.nodes.get(id), f = v => +v.toFixed(2);
      const go = (a, b) => { // 只推進玩家與物理，速度快得多
        P.setCrouch(false); P.teleport(a.p.x, a.p.y + .03, a.p.z, 0); let still = 0, t = 0; const lim = 4 + a.p.distanceTo(b.p) / 1.2;
        while (t < lim) { const dx = b.p.x - P.pos.x, dz = b.p.z - P.pos.z, l = Math.hypot(dx, dz); if (l < .3 && Math.abs(P.pos.y - b.p.y) < 1) return null; P.auto = { x: dx / (l || 1), z: dz / (l || 1) }; const x = P.pos.x, z = P.pos.z; P.update(STEP); t += STEP; still = Math.hypot(P.pos.x - x, P.pos.z - z) < .004 ? still + STEP : 0; if (still > .6 && !P.crouchWish) { P.setCrouch(true); still = -.4; } else if (still > .6) break; if (P.pos.y < b.p.y - 6 && P.pos.y < a.p.y - 6) return ['墜落', P.pos.toArray().map(f)]; }
        const e = P.pos.clone(); e.y += .5; const dir = b.p.clone().sub(P.pos).setY(0).normalize(), hit = G.physics.ray(e, dir, 1.2, { predicate: m => !m.player }); return [Math.hypot(b.p.x - P.pos.x, b.p.z - P.pos.z) < .5 ? '高度不符' : '卡住', P.pos.toArray().map(f), hit ? (hit.meta.target?.id || hit.meta.node?.owner?.id || hit.meta.zone || '?') + '@' + f(hit.dist) : '-']; };
      for (const [a, b, door] of window.__edges.slice(i, i + 20)) { const A = N(a), B = N(b), dy = Math.abs(A.p.y - B.p.y), flat = Math.hypot(A.p.x - B.p.x, A.p.z - B.p.z); if (dy > 1.2 && flat < dy * .75) { window.__skip.push(a + '→' + b + '（梯子）'); continue; }
        const op = door && G.interact.openables.get(door), was = op?.amount; if (door && !op) window.__bad.push([a, b, '沒有這扇門 ' + door]); if (op) { op.amount = op.goal = 1; op.place?.(true); G.physics.step(); }
        for (const [x, y] of [[A, B], [B, A]]) { const r = go(x, y); if (r) window.__bad.push([x.id, y.id, ...r, door || '']); } if (op) { op.amount = op.goal = was; op.place?.(true); } }
      P.auto = null; P.setCrouch(false);
    }, i);
  }
  const r = await dev(() => [window.__bad, window.__skip]); log('略過梯子', r[1].length, r[1].join(' ')); log('有問題', r[0].length); for (const b of r[0]) log(JSON.stringify(b));
};
