// 產生 src/world/sight.js：對每一對「可能互相看見」的區域做視線取樣，找出只靠門（或機關）相通的組合。
//   node tools/sight.cjs            全部重算並寫檔
// 牆、樑、家具等固定碰撞算遮擋；玻璃（meta.see）、可移動小物、人物不算。
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const run = async () => {
  const G = window.G, W = G.world, P = G.physics, D = P.GROUP, ops = [...G.interact.openables.values()], out = {}, rows = []; window.__dev.start({ at: [0, 0, -9, 0] });
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, V = G.camera.position.constructor;
  const flat = z => z.bounds, pick = z => { const b = flat(z), vol = b.map(q => (q[3] - q[0]) * (q[5] - q[2])), s = vol.reduce((a, c) => a + c, 0); let k = r() * s, i = 0; while (i < b.length - 1 && (k -= vol[i]) > 0) i++; const q = b[i], top = Math.min(q[4], q[1] + (z.indoor ? 9 : 10)); return new V(q[0] + .15 + r() * (q[3] - q[0] - .3), q[1] + .25 + r() * Math.max(.2, top - q[1] - .4), q[2] + .15 + r() * (q[5] - q[2] - .3)); };
  const clear = (a, b) => { const d = new V().subVectors(b, a), L = d.length(); d.divideScalar(L); return !P.ray(a, d, L, { mask: D.WORLD | D.DOOR, predicate: m => !m.see && m.group !== D.PLAYER }); };
  const set = (o, a) => { o.amount = o.goal = a; o.place(true); }, was = ops.map(o => o.amount), step = () => P.world.step(); 
  const test = (A, B, n) => { let k = 0; for (let i = 0; i < n; i++) if (clear(pick(A), pick(B)) && ++k > 1) return k; return k; };
  // 對準門洞的取樣：從門兩側各取一點，機會遠高於隨機
  const at = o => { const p = o.at?.isVector3 ? o.at.clone() : new V(); if (!o.at?.isVector3) o.parts[0].node.obj.getWorldPosition(p); return p; };
  const pairs = new Map(); for (const z of W.zones.values()) for (const id of z.sees || []) { const y = W.zone(id); if (y && !/\.shell$/.test(id) && !/\.shell$/.test(z.id)) pairs.set([z.id, id].sort().join('|'), [z, y].sort((a, b) => a.id < b.id ? -1 : 1)); }
  ops.forEach(o => { try { set(o, 0); } catch { /* 略 */ } }); step();
  const through = (A, B, p, n) => { let k = 0; for (let i = 0; i < n; i++) { const a = pick(A), q = p.clone().add(new V((r() - .5) * 1.4, (r() - .5) * 2, (r() - .5) * 1.4)), d = q.sub(a), L = d.length(); d.divideScalar(L); const b = a.clone().addScaledVector(d, L + .4 + r() * 7); if (!B.bounds.some(c => b.x > c[0] && b.x < c[3] && b.y > c[1] && b.y < c[4] && b.z > c[2] && b.z < c[5])) continue; if (clear(a, b) && ++k > 1) return k; } return k; };
  const near = (o, z) => { const p = at(o); return z.bounds.some(c => p.x > c[0] - 1.3 && p.x < c[3] + 1.3 && p.y > c[1] - 1.5 && p.y < c[4] + 1.5 && p.z > c[2] - 1.3 && p.z < c[5] + 1.3); };
  for (const [key, [A, B]] of pairs) {
    const cand = ops.filter(o => near(o, A) && near(o, B)); let open = test(A, B, 5000); if (open < 2) for (const o of cand) { open += through(A, B, at(o), 500) + through(B, A, at(o), 500); if (open > 1) break; }
    if (open > 1) { rows.push([key, '相通']); continue; }
    const need = []; for (const o of cand) { try { set(o, 1); step(); const k = through(A, B, at(o), 900) + through(B, A, at(o), 900); set(o, 0); step(); if (k > 0) need.push(o.id); } catch { need.push(o.id); } }
    rows.push([key, open ? '勉強' : '封閉', need.join(' ')]); if (!open && need.length) out[key] = need;
  }
  ops.forEach((o, i) => { try { set(o, was[i]); } catch { /* 略 */ } });
  return { out, rows };
};
(async () => {
  const s = http.createServer((q, res) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => e ? res.writeHead(404).end() : res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }).end(d)); }).listen(0, async () => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 480, height: 270 } }); page.setDefaultTimeout(560000);
    await page.goto(`http://127.0.0.1:${s.address().port}/index.html?dev&fresh&q=low`); await page.waitForFunction('window.__ready');
    const { out, rows } = await page.evaluate(run); for (const r of rows) console.log(r.join('  '));
    fs.writeFileSync(path.join(root, 'src/world/sight.js'), '// 由 tools/sight.cjs 產生：兩區之間只靠這些門（或機關）相通；全部關著時互相看不見，就不必繪製。\nexport const SIGHT = {\n' + Object.entries(out).map(([k, v]) => `  '${k}': ${JSON.stringify(v).replace(/"/g, "'")},`).join('\n') + '\n};\n');
    await b.close(); s.close(); process.exit(0);
  });
})();
