const fs = require('fs'), path = require('path'), D = __dirname;
// views: [name, feet[x,y,z], look[x,y,z], opt]
exports.run = async ({ dev, page, log }, views, { redo = false, dir = 'shots', limit = 560, setup } = {}) => {
  const out = path.join(D, dir); fs.mkdirSync(out, { recursive: true });
  await dev(d => { d.start(); document.querySelector('#hud') && (document.querySelector('#hud').style.display = 'none'); return 1; });
  await dev(d => { const G = d.G; G.render.scale = +(new URLSearchParams(location.search).get('scale') || .8); G.render.resize(); return 1; });
  if (setup) await dev(setup);
  for (const [n, p, l, o = {}] of views) {
    const f = path.join(out, n + '.jpg'); if (!redo && fs.existsSync(f)) continue;
    if (process.uptime() > limit) { log('SKIP(time)', n); continue; }
    const t0 = Date.now();
    try {
      const r = await dev((d, p, l, o) => {
        const G = d.G, t0 = performance.now(); if (o.pre) (0, eval)('(' + o.pre + ')')(d);
        d.tp(...p); d.step(o.wait ?? .5, .05); d.look(...l); d.step(.1, .05); const i = d.info(); d.look(...l);
        const t1 = performance.now(); let nt = 0; const R = G.render.r, seen = window.__seen ||= new Set();
        G.scene.traverseVisible(m => { if (!m.isMesh) return; for (const x of [m.material].flat()) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap', 'bumpMap']) { const t = x?.[k]; if (t && t.version > 0 && !t.isRenderTargetTexture && !seen.has(t)) { seen.add(t); nt++; try { R.initTexture(t); } catch { } } } });
        const t2 = performance.now(); d.draw(); const t3 = performance.now(); const e = G.render.r.info.render;
        return { ms: [t1 - t0, t2 - t1, t3 - t2].map(v => Math.round(v)), nt,  z: i.zone, pos: i.pos, calls: e.calls, tris: e.triangles, err: i.errors, ui: i.ui };
      }, p, l, o);
      await page.screenshot({ path: f, type: 'jpeg', quality: 88, timeout: 330000 });
      log(n, JSON.stringify(r), ((Date.now() - t0) / 1000).toFixed(0) + 's', process.uptime().toFixed(0));
    } catch (e) { log('ERR', n, String(e).slice(0, 300)); }
  }
};
