// 無頭瀏覽器測試工具。用法：
//   node tools/play.cjs [--areas=a,b] [--q=low|high] [--size=960x540] [--out=目錄] 腳本.cjs
// 腳本：module.exports = async ({ page, dev, shot, log }) => { … }
//   dev(fn, ...args)：在頁面執行 fn(__dev, ...args)；shot(名稱)：繪一格並存成 PNG
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; })), script = process.argv.slice(2).find(a => !a.startsWith('--'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
const serve = () => new Promise(r => { const s = http.createServer((q, res) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root)) { res.writeHead(403).end(); return; } if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d); }); }).listen(0, () => r(s)); });
// 整台機器最多同時開 PLAY_SLOTS 個瀏覽器（預設 3），其餘排隊，避免記憶體耗盡
const slot = async () => {
  const dir = path.join(require('os').tmpdir(), 'curtain-play'), max = +(process.env.PLAY_SLOTS || 3), t0 = Date.now(), alive = f => { try { const pid = +fs.readFileSync(f, 'utf8'); if (!pid) return Date.now() - fs.statSync(f).mtimeMs < 5000; process.kill(pid, 0); return true; } catch { return false; } }; fs.mkdirSync(dir, { recursive: true });
  const mine = path.join(dir, `q-${String(t0).padStart(15, '0')}-${process.pid}`), drop = f => { try { fs.unlinkSync(f); } catch { /* 已清除 */ } }; fs.writeFileSync(mine, String(process.pid)); process.on('exit', () => drop(mine)); for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => process.exit(143));
  for (;;) { // 先到先用：只有排在最前面的能取空位
    const line = fs.readdirSync(dir).filter(f => f.startsWith('q-')).sort().filter(f => alive(path.join(dir, f)) || drop(path.join(dir, f)));
    if (path.join(dir, line[0] || '') === mine) for (let i = 0; i < max; i++) { const f = path.join(dir, 'slot' + i); if (fs.existsSync(f)) { if (alive(f)) continue; drop(f); } try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); } catch { continue; } process.on('exit', () => drop(f)); drop(mine); if (Date.now() - t0 > 2000) console.log('排隊', Math.round((Date.now() - t0) / 1000), '秒'); return; }
    await new Promise(r => setTimeout(r, 700 + Math.random() * 300));
  }
};
(async () => {
  await slot();
  const s = await serve(), url = `http://127.0.0.1:${s.address().port}/index.html?dev&fresh&q=${args.q || 'low'}${args.areas ? '&areas=' + args.areas : ''}${args.strict ? '&strict' : ''}`, [w, h] = (args.size || '960x540').split('x').map(Number), out = path.resolve(args.out || process.env.SHOTS || '/tmp/shots'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: w, height: h } }); page.setDefaultTimeout(+(args.timeout || 240000)); let bad = 0;
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver|Automatic fallback|WebGL-/.test(m.text()))) { console.log(`[${m.type()}]`, m.text().slice(0, 600)); if (m.type() === 'error') bad++; } }); page.on('pageerror', e => { bad++; console.log('[pageerror]', (e.stack || String(e)).slice(0, 900)); });
  const t0 = Date.now(); await page.goto(url); await page.waitForFunction('window.__ready'); console.log('載入', Date.now() - t0, 'ms', JSON.stringify(await page.evaluate('G.timing||{}')));
  const dev = (fn, ...a) => page.evaluate(([f, a]) => (0, eval)('(' + f + ')')(window.__dev, ...a), [fn.toString(), a]), shot = async (name, o = {}) => { await page.evaluate('window.__dev&&__dev.draw()'); await page.screenshot({ path: path.join(out, name + '.png'), timeout: 120000, ...o }); console.log('截圖', path.join(out, name + '.png')); };
  try { if (script) await require(path.resolve(script))({ page, dev, shot, log: console.log, args }); const e = await page.evaluate('G.errors'); if (e.length) { bad++; console.log('遊戲錯誤：\n' + e.join('\n')); } } catch (e) { bad++; console.log('腳本失敗', e.stack || e); }
  await b.close(); s.close(); process.exit(bad ? 1 : 0);
})();
