// 無頭瀏覽器測試工具。用法：
//   node tools/play.cjs [--areas=a,b] [--q=low|high] [--size=960x540] [--out=目錄] 腳本.cjs
//   --gpu：開出視窗、用這台電腦的顯示卡（預設是純 CPU 繪圖，在沒有顯示卡的機器上也能跑，但很慢）
// 腳本：module.exports = async ({ page, dev, shot, log }) => { … }
//   dev(fn, ...args)：在頁面執行 fn(__dev, ...args)；shot(名稱)：繪一格並存成 PNG
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; })), script = process.argv.slice(2).find(a => !a.startsWith('--'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
const serve = () => new Promise(r => { const s = http.createServer((q, res) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root)) { res.writeHead(403).end(); return; } if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d); }); }).listen(0, () => r(s)); });
const slot = require('./slot.cjs');
(async () => {
  await slot();
  const s = await serve(), url = `http://127.0.0.1:${s.address().port}/index.html?dev&fresh&q=${args.q || 'low'}${args.areas ? '&areas=' + args.areas : ''}${args.strict ? '&strict' : ''}${args.warm ? '&warm' : ''}`, [w, h] = (args.size || '960x540').split('x').map(Number), out = path.resolve(args.out || process.env.SHOTS || '/tmp/shots'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(args.gpu ? { headless: false, args: ['--ignore-gpu-blocklist'] } : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: w, height: h } }); page.setDefaultTimeout(+(args.timeout || 240000)); let bad = 0;
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver|Automatic fallback|WebGL-/.test(m.text()))) { console.log(`[${m.type()}]`, m.text().slice(0, 600)); if (m.type() === 'error') bad++; } }); page.on('pageerror', e => { bad++; console.log('[pageerror]', (e.stack || String(e)).slice(0, 900)); });
  const job = script && require(path.resolve(script)), S = job?.boot?.(args); if (S) await page.addInitScript(S => { if (sessionStorage.getItem('booted')) return; sessionStorage.setItem('booted', 1); sessionStorage.setItem('ss3d.adopt', S); sessionStorage.setItem('ss3d.boot', 'adopt'); }, S);   // 腳本可以匯出 boot(args)，直接從一份存檔開機
  const t0 = Date.now(); await page.goto(url); await page.waitForFunction('window.__ready'); console.log('載入', Date.now() - t0, 'ms', JSON.stringify(await page.evaluate('G.timing||{}')));
  const dev = (fn, ...a) => page.evaluate(([f, a]) => (0, eval)('(' + f + ')')(window.__dev, ...a), [fn.toString(), a]), shot = async (name, o = {}) => { await page.evaluate('window.__dev&&__dev.draw()'); await page.screenshot({ path: path.join(out, name + '.png'), timeout: 120000, ...o }); console.log('截圖', path.join(out, name + '.png')); };
  try { if (job) await job({ page, dev, shot, log: console.log, args }); const e = await page.evaluate('G.errors'); if (e.length) { bad++; console.log('遊戲錯誤：\n' + e.join('\n')); } } catch (e) { bad++; console.log('腳本失敗', e.stack || e); }
  await b.close(); s.close(); process.exit(bad ? 1 : 0);
})();
