const fs = require('fs'), path = require('path');
// 整台機器最多同時開 PLAY_SLOTS 個瀏覽器（預設 3），其餘排隊，避免記憶體耗盡
module.exports = async () => {
  const dir = path.join(require('os').tmpdir(), 'curtain-play'), max = +(process.env.PLAY_SLOTS || 3), t0 = Date.now(), alive = f => { try { const pid = +fs.readFileSync(f, 'utf8'); if (!pid) return Date.now() - fs.statSync(f).mtimeMs < 5000; process.kill(pid, 0); return true; } catch { return false; } }; fs.mkdirSync(dir, { recursive: true });
  const mine = path.join(dir, `q-${String(t0).padStart(15, '0')}-${process.pid}`), drop = f => { try { fs.unlinkSync(f); } catch { /* 已清除 */ } }; fs.writeFileSync(mine, String(process.pid)); process.on('exit', () => drop(mine)); for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => process.exit(143));
  for (;;) { // 先到先用：只有排在最前面的能取空位
    const line = fs.readdirSync(dir).filter(f => f.startsWith('q-')).sort().filter(f => alive(path.join(dir, f)) || drop(path.join(dir, f)));
    if (path.join(dir, line[0] || '') === mine) for (let i = 0; i < max; i++) { const f = path.join(dir, 'slot' + i); if (fs.existsSync(f)) { if (alive(f)) continue; drop(f); } try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); } catch { continue; } process.on('exit', () => drop(f)); drop(mine); if (Date.now() - t0 > 2000) console.log('排隊', Math.round((Date.now() - t0) / 1000), '秒'); return; }
    await new Promise(r => setTimeout(r, 700 + Math.random() * 300));
  }
};
