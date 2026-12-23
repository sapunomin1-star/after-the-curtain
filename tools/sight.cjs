// 產生 src/world/sight.js：對每一對「可能互相看見」的區域做視線取樣，找出只靠門（或機關）相通的組合。
//   node tools/sight.cjs            全部重算並寫檔
// 牆、樑、家具等固定碰撞算遮擋；玻璃（meta.see）、可移動小物、人物不算。
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const LIM = 50; // 門縫、共面處的零星像素不算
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
// 逐像素驗證：站在 A 朝門看，B 區畫與不畫的結果必須一樣（牆面、門楣若只屬於 B，隱藏後會露出空洞）
const verify = async list => {
  const G = window.G, W = G.world, d = window.__dev, V = G.camera.position.constructor, gl = G.render.r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, bad = [];
  if (!G.state.playing) d.start({ at: [0, 0, -9, 0] }); const P = [new Uint8Array(w * h * 4), new Uint8Array(w * h * 4)]; G.render.r.shadowMap.enabled = false;
  // 以世界座標上色的替代材質：不需要貼圖與燈光，位置不同的表面一定不同色
  G.scene.overrideMaterial ||= new window.THREE.ShaderMaterial({ vertexShader: 'varying vec3 w; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: 'varying vec3 w; void main(){ gl_FragColor=vec4(fract(w*vec3(.31,.43,.37)),1.); }' });
  const cam = G.camera.clone(); cam.fov = 84; cam.updateProjectionMatrix(); const draw = i => { G.render.r.render(G.scene, cam); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, P[i]); };
  for (const [key, ids] of list) {
    const [a, b] = key.split('>'), A = W.zone(a), B = W.zone(b), at = ids.map(id => { const o = G.interact.openables.get(id); return o.at?.isVector3 ? o.at.clone() : o.parts[0].node.worldPos(); }); for (const id of ids) { const o = G.interact.openables.get(id); o.amount = o.goal = 0; o.place(true); }
    const spots = [...G.nav.nodes.values()].filter(n => n.zone === a).map(n => ({ p: n.p, d: Math.min(...at.map(q => Math.hypot(q.x - n.p.x, q.z - n.p.z))) })).filter(n => n.d > .75).sort((x, y) => x.d - y.d), pick = [...spots.slice(0, 4), ...spots.slice(4).filter((_, i, l) => i % Math.ceil(l.length / 5) === 0)].map(x => x.p); let worst = 0, where = '';
    for (const p of pick) for (const q of [...at, new V(...B.bounds[0].slice(0, 3)).add(new V(...B.bounds[0].slice(3))).multiplyScalar(.5)]) {
      cam.position.set(p.x, p.y + 1.55, p.z); cam.lookAt(q); cam.updateMatrixWorld(); const vis = new Set([a, ...A.sees]); for (const z of W.zones.values()) z.group.visible = vis.has(z.id); draw(0); B.group.visible = false; draw(1);
      let n = 0; for (let i = 0; i < P[0].length; i += 4) if (Math.abs(P[0][i] - P[1][i]) + Math.abs(P[0][i + 1] - P[1][i + 1]) + Math.abs(P[0][i + 2] - P[1][i + 2]) > 30) n++; if (n > worst) { worst = n; where = p.toArray().map(x => x.toFixed(1)).join() + ' → ' + q.toArray().map(x => x.toFixed(1)).join(); }
    }
    bad.push([key, worst, where]);
  }
  return bad;
};
const write = (out, ok) => { const E = Object.entries(out).filter(([k]) => !ok || ok.has(k)); fs.writeFileSync(path.join(root, 'src/world/sight.js'), '// 由 tools/sight.cjs 產生：站在前者時，與後者之間只靠這些門（或機關）相通；全部關著就看不見，不必繪製。\nexport const SIGHT = {\n' + E.map(([k, v]) => `  '${k}': ${JSON.stringify(v).replace(/"/g, "'")},`).join('\n') + '\n};\nexport const SEALS = new Set(Object.values(SIGHT).flat());\n'); };
const EXTRA = JSON.parse(process.env.SIGHT_EXTRA || '{}');
(async () => {
  await require('./slot.cjs')();
  const s = http.createServer((q, res) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => e ? res.writeHead(404).end() : res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }).end(d)); }).listen(0, async () => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), open = async (q = '') => { const page = await b.newPage({ viewport: { width: 320, height: 180 } }); page.setDefaultTimeout(1500000); page.on('pageerror', e => console.log('[錯誤]', String(e).slice(0, 300))); await page.goto(`http://127.0.0.1:${s.address().port}/index.html?dev&fresh&q=low${q}`); await page.waitForFunction('window.__ready'); return page; };
    const both = {}; if (!process.argv.includes('--verify')) { const page = await open(), { out, rows } = await page.evaluate(run); for (const r of rows) console.log(r.join('  ')); for (const [k, v] of Object.entries(out)) { const [x, y] = k.split('|'); both[`${x}>${y}`] = v; both[`${y}>${x}`] = v; } write(both); await page.close(); }
    else for (const m of fs.readFileSync(path.join(root, 'src/world/sight.js'), 'utf8').matchAll(/'([^']+>[^']+)': (\[[^\]]*\])/g)) both[m[1]] = JSON.parse(m[2].replace(/'/g, '"'));
    const pick = process.argv.find(a => a.startsWith('--pairs='))?.slice(8).split(','), keep = new Set(pick ? Object.keys(both).filter(k => !pick.includes(k)) : []); if (pick) for (const k of pick) { const [x, y] = k.split('>'); both[k] ||= both[`${y}>${x}`] || EXTRA[k]; }
    write(both);      // 候選先寫入，門才會搬到獨立群組
    const page = await open('&areas=theatre-front,theatre-hall,theatre-back,oldwing,streets'), list = Object.entries(both).filter(([k, v]) => v && !keep.has(k)), sees = await page.evaluate(l => l.filter(([k]) => { const [a, b] = k.split('>'); return G.world.zone(a)?.sees?.includes(b) && G.world.zone(b); }).map(x => x[0]), list), res = []; for (let i = 0; i < list.length; i++) res.push(...await page.evaluate(verify, list.slice(i, i + 1).filter(([k]) => sees.includes(k))));
    for (const r of res) console.log(r[1] > LIM ? '差異' : '一致', ...r); write(both, new Set([...keep, ...res.filter(r => r[1] <= LIM).map(r => r[0])])); await b.close(); s.close(); process.exit(0);
  });
})();
