// 從新遊戲一路玩到破案：略過序幕、走路、開門、翻東西、親手操作機關、問話、反駁、牽線、寫假說、指認、五輪對質、結局與報告。
// 每一步都驗收（證物、旗標、所在區域），任何一步不對就停下來並說明卡在哪裡。
//
//   timeout 595 node tools/play.cjs tools/walkthrough.cjs [--ck=目錄] [--from=章] [--to=章] [--shots]
//
// 全程約需數十分鐘，一次跑不完：給 --ck 就會在每一章結束時存檔，下次用 --from 接著玩。
// 走路、開門、對準都經過真的碰撞與準星；戲院、旅社、分局、公寓之間的街道以傳送帶過（walk.cjs 已逐段走過街道）。
const fs = require('fs'), path = require('path');

/* ═════════ 頁面內：像玩家一樣走路與對準 ═════════ */
function install(d) {
  const { G, THREE } = d, V = (x, y, z) => new THREE.Vector3(x, y, z), P = () => G.player.pos, sleep = ms => new Promise(r => setTimeout(r, ms)), D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const solid = m => !m.player && !m.npc, eye = () => G.player.eyePos();
  /** 門扇、抽屜的樞紐在邊上：逐一試著對準各塊碰撞體 */
  const points = t => { const c = G.interact.center(t).clone(), out = [c]; for (const q of t.node?.colliders || []) { const p = q.translation(), w = V(p.x, p.y, p.z); out.push(w); if (t.openable?.door) out.push(V(p.x, P().y + 1.1, p.z)); } return out; };
  const aim = id => { const t = G.interact.get(id); if (!t) return false; for (const p of points(t)) { d.look(p.x, p.y, p.z); if (G.interact.focus?.id === id) return true; } return false; };
  const B = window.__bot = {
    sleep, aim, blocked: new Set(), log: [],
    /** 走近並推開路上的門；鎖著就記下來，改走別條路 */
    async door(id) { const op = G.interact.openables.get(id); if (!op || op.amount > .6 || op.goal > .5) return true; if (!aim(id)) { const t = G.interact.get(id), c = points(t)[1] || points(t)[0]; d.walk(c.x, c.z, { near: 1.1, time: 4 }); aim(id); } const f = G.interact.focus; if (!f?.openable || f.openable !== op) return false; d.press('use'); d.step(1.1); if (op.goal < .5) { d.press('use'); d.step(1.1); } await sleep(0); return op.goal > .5; },
    /** 沿導航圖走到節點 */
    async go(to, o = {}) {
      const node = typeof to === 'string' ? G.nav.nodes.get(to) : G.nav.nearest(V(...to), { max: 30 }); if (!node) return { ok: false, why: '沒有節點 ' + to };
      for (let k = 0; k < 12; k++) {
        const s = G.nav.nearest(P(), { sight: true, max: 14 }) || G.nav.nearest(P()), way = G.nav.path(s.id, node.id, { avoid: l => l.door && B.blocked.has(l.door) }); if (!way) return { ok: false, why: `走不到 ${node.id}（鎖著：${[...B.blocked].join()}）` };
        let redo = false; if (Math.hypot(P().x - s.p.x, P().z - s.p.z) > .5) d.walk(s.p.x, s.p.z, { near: .3, time: 12 });
        for (let i = 1; i < way.length; i++) { const l = G.nav.nodes.get(way[i - 1]).links.get(way[i]), n = G.nav.nodes.get(way[i]); if (l.door && !await B.door(l.door)) { B.blocked.add(l.door); B.log.push('鎖著　' + l.door); redo = true; break; } let r = d.walk(n.p.x, n.p.z, { near: .3, time: 40, run: o.run ?? true }); if (!r.ok) { const a = Math.random() * 6.28; d.walk(P().x + Math.sin(a) * .8, P().z + Math.cos(a) * .8, { time: 1.2 }); r = d.walk(n.p.x, n.p.z, { near: .3, time: 20 }); } if (!r.ok) return { ok: false, why: `卡在 ${way[i - 1]} → ${way[i]}`, at: r.at }; if (Math.abs(P().y - n.p.y) > 1.4) return { ok: false, why: `高度不對 ${way[i]}`, at: P().toArray() }; if (i % 4 === 0) await sleep(0); }
        if (!redo) return { ok: true, zone: G.world.current?.id, n: way.length };
      }
      return { ok: false, why: '門太多' };
    },
    /** 從腳下往外漫開，找一個看得見目標、走得到的位置，走過去並對準 */
    async reach(id) {
      const t = G.interact.get(id); if (!t) return { ok: false, why: '沒有這個目標 ' + id }; if (!G.interact.live(t) && !t.zone) return { ok: false, why: '現在不能用 ' + id };
      const c0 = G.interact.center(t).clone(), far = Math.hypot(P().x - c0.x, P().z - c0.z); if (far < 2.6 && Math.abs(P().y + 1 - c0.y) < 2 && aim(id)) return { ok: true };
      if (far > 5 || Math.abs(P().y + 1 - c0.y) > 2.2) { const n = [...G.nav.nodes.values()].filter(n => n.links.size && (!t.zone || t.zone === '~' || n.zone === t.zone || t.openable?.door)).sort((a, b) => a.p.distanceTo(c0) - b.p.distanceTo(c0))[0]; const r = await B.go(n.id); if (!r.ok) return r; if (aim(id)) return { ok: true }; }
      const c = G.interact.center(t).clone(), key = (x, y, z) => Math.round(x * 5) + ',' + Math.round(z * 5) + ',' + Math.round(y / .4), s = P(), seen = new Map(), Q = [[s.x, s.y, s.z, null, 0]]; seen.set(key(...Q[0]), 1); const good = [], pts = points(t), dn = V(0, -1, 0), pr = m => solid(m) && !m.node?.body?.isDynamic?.();
      for (let i = 0; i < Q.length && i < 5000; i++) { const q = Q[i], [x, y, z, , n] = q, h = Math.hypot(x - c.x, z - c.z); if (h < t.range + .3) for (const e of [1.62, 1.02]) { const o = V(x, y + e, z); if (pts.some(p => o.distanceTo(p) < t.range - .08 && !G.physics.blocked(o, p, { slack: .1, predicate: m => m.target !== t && !m.player }))) { good.push([n + Math.abs(h - .95) * 6 + (e < 1.5 ? 8 : 0), q, e < 1.5]); break; } } if (good.length > 60) break;
        for (const [a, b] of D4) { const nx = x + a * .2, nz = z + b * .2; if (Math.hypot(nx - c.x, nz - c.z) > 9) continue; const g = G.physics.ray(V(nx, y + .5, nz), dn, 1, { predicate: pr }); if (!g || g.dist < .02) continue; const ny = y + .5 - g.dist, k = key(nx, ny, nz); if (seen.has(k)) continue; seen.set(k, 1); let ok = true; for (const hh of [.45, 1.1]) for (const [u, v] of D4) if (G.physics.ray(V(nx, ny + hh, nz), V(u, 0, v), .25, { predicate: pr })) ok = false; if (ok) Q.push([nx, ny, nz, q, n + 1]); } }
      good.sort((a, b) => a[0] - b[0]); for (const [, q, low] of good.filter((g, i) => i < 4 || i % 6 === 0).slice(0, 12)) { const way = []; for (let p = q; p; p = p[3]) way.unshift(p); let ok = true; for (let i = 0; i < way.length && ok; i += 2) { const p = way[Math.min(i, way.length - 1)]; ok = d.walk(p[0], p[2], { near: .16, time: 3 }).ok; } if (ok) d.walk(q[0], q[2], { near: .1, time: 2 }); G.player.setCrouch(low); d.step(.3); if (aim(id)) return { ok: true, at: P().toArray().map(v => +v.toFixed(2)), low }; G.player.setCrouch(false); d.step(.1); }
      return { ok: false, why: `站不到能用 ${id} 的地方（可站 ${good.length}）`, focus: G.interact.focus?.id, at: P().toArray().map(v => +v.toFixed(2)) };
    },
    async use(id) { const r = await B.reach(id); if (!r.ok) return r; G.interact.lastUse = 0; d.press('use'); G.player.setCrouch(false); d.step(.15); await sleep(0); return r; },
    /** 目前最上層的介面與對話狀態 */
    ui() { const c = G.dialogue.current, vis = s => { const e = document.querySelector(s); return !!e && !e.hidden; }; return { top: G.ui.top()?.id || null, stack: G.ui.stack.map(l => l.id), talk: c ? vis('.tk-ev') ? 'pick' : vis('.tk-menu') ? document.querySelector('.tk-tabs')?.hidden ? 'choose' : 'menu' : 'line' : null }; },
    /** 按 E 讀完台詞，直到需要做決定或談話結束 */
    async advance(max = 900) { let last = '', text = []; for (let i = 0; i < max; i++) { const u = B.ui(); if (u.talk !== 'line') return { at: u.talk, text }; const p = document.querySelector('.tk-line p')?.textContent; if (p && p !== last) text.push(last = p); d.key('KeyE'); d.step(.12); await sleep(0); } return { at: 'stuck', text }; },
    state: () => { const S = G.state.S; return { ev: Object.keys(S.ev), items: Object.fromEntries(Object.entries(S.items).map(([k, v]) => [k, v.n])), tools: Object.keys(S.tools), flags: Object.keys(S.flags).filter(k => S.flags[k]), stars: Object.keys(S.stars), zone: G.world.current?.id, time: G.clock.text(), at: P().toArray().map(v => +v.toFixed(2)), err: G.errors.length }; },
  };
  return true;
}

module.exports = async ({ page, dev, shot, log, args }) => {
  /* ═════════ 測試台 ═════════ */
  class Fail extends Error { }
  const bot = (name, ...a) => page.evaluate(([n, a]) => window.__bot[n](...a), [name, a]), wait = ms => page.waitForTimeout(ms), step = s => dev((d, s) => d.step(s), s), st = () => bot('state');
  const must = (ok, what, more) => { if (!ok) throw new Fail(what + (more === undefined ? '' : '　' + JSON.stringify(more))); log('  ✓', what); };
  const evid = async (...ids) => { await step(.1); const s = await st(); for (const id of ids) must(s.ev.includes(id), '證物 ' + id, s.ev); }, item = async (id, yes = true) => { const s = await st(); must(!!s.items[id] === yes, (yes ? '物品 ' : '用掉 ') + id, s.items); }, flag = async (...f) => { const s = await st(); for (const x of f) must(s.flags.includes(x), '旗標 ' + x, s.flags); }, zone = async z => { const s = await st(); must([].concat(z).includes(s.zone), '人在 ' + z, [s.zone, s.at]); };
  const key = async (code, t = .1) => { await dev((d, c) => d.key(c), code); await step(t); };
  const click = async sel => { const b = await page.$(sel); if (!b) throw new Fail('畫面上沒有 ' + sel); await b.click(); await step(.05); };
  /** 走到節點或座標（門自己開） */
  const go = async (to, z) => { const r = await bot('go', to); if (!r.ok) throw new Fail('走路：' + r.why + ' ' + JSON.stringify(r.at || '')); if (z) await zone(z); return r; };
  /** 收起讀物、檢視；檢視時有「收下」就收下 */
  const settle = async () => { for (let i = 0; i < 6; i++) { const u = await bot('ui'); if (!u.top || u.talk || ['closeup', 'instrument'].includes(u.top)) return u; if (u.top === 'inspect' && await page.$('.inspect [data-act=take]')) await click('.inspect [data-act=take]'); else await key('Escape', .3); await step(.3); await wait(30); } return bot('ui'); };
  /** 走過去、對準、按 E，並把跳出來的東西看完收好 */
  const use = async (id, { keep } = {}) => { const r = await bot('use', id); if (!r.ok) throw new Fail(`使用 ${id}：${r.why} ${JSON.stringify([r.focus, r.at])}`); return keep ? bot('ui') : settle(); };
  const open = async id => { const o = await dev((d, id) => { const o = d.G.interact.openables.get(id); return o ? { goal: o.goal } : null; }, id); if (!o) throw new Fail('沒有這個櫃門 ' + id); if (o.goal < .5) await use(id); await step(1); must(await dev((d, id) => d.G.interact.openables.get(id).amount > .5, id), '打開 ' + id); };

  /* ═════════ 章節 ═════════ */
  const CH = [], chapter = (name, f) => CH.push([name, f]);

  chapter('序幕', async () => {
    await dev(d => { d.G.ui.title(); d.step(.2); }); await wait(300); if (args.shots) await shot('00-title'); await click('[data-act=new]'); await wait(500); await step(.5);
    must(await dev(d => d.G.state.playing && d.G.prologue.active), '序幕開始');
    await page.keyboard.down('Space'); for (let i = 0; i < 14; i++) { await step(.05); await wait(100); } await page.keyboard.up('Space');
    for (let i = 0; i < 40 && await dev(d => d.G.prologue.active); i++) { await step(.2); await wait(120); const u = await bot('ui'); if (u.top) { log('  信：' + (await page.evaluate(() => G.ui.top().el.innerText)).replace(/\s+/g, ' ').slice(0, 60)); await key('Escape', .2); } }
    must(!await dev(d => d.G.prologue.active), '序幕結束'); await wait(1500); await step(1); await zone('lobby'); await evid('letter');
    const s = await dev(d => { const G = d.G; return { sealed: !!G.interact.sealed, input: G.input.enabled, control: G.player.control, seat: !!G.player.seat, ui: G.ui.stack.map(l => l.id), left: [...document.querySelectorAll('.pro-skip,.cine')].map(e => e.className), names: G.scene.children.concat(G.world.root.children).map(o => o.name).filter(n => /^~(aud|env|pro)/.test(n)), time: G.clock.text(), fade: G.render.grade.fade, view: !!G.view, main: G.story.quest('main') }; });
    must(!s.sealed && s.input && s.control && !s.seat && !s.ui.length && !s.names.length && !s.view && s.main === 0, '略過序幕後恢復原狀', s); log('  ', JSON.stringify(s));
    const t0 = await dev(d => d.G.state.S.time); await step(2); must(await dev((d, t) => d.G.state.S.time > t, t0), '時鐘在走');
  });

  /* ═════════ 執行 ═════════ */
  const dir = args.ck && path.resolve(args.ck); if (dir) fs.mkdirSync(dir, { recursive: true });
  const at = n => { const i = CH.findIndex(([k], j) => k === n || String(j) === n); if (n && i < 0) throw new Error('沒有這一章：' + n + '　' + CH.map(c => c[0]).join('、')); return i; };
  const from = args.from ? at(args.from) : 0, to = args.to ? at(args.to) : CH.length - 1; await page.evaluate('(' + install + ')(__dev)');
  if (from) { const S = fs.readFileSync(path.join(dir, `${from - 1}.json`), 'utf8'); await dev((d, S) => { d.G.state.adopt(JSON.parse(S)); d.G.leaving = true; }, S); await page.evaluate(S => { sessionStorage.setItem('ss3d.adopt', S); sessionStorage.setItem('ss3d.boot', 'adopt'); G.leaving = true; }, S); await page.goto(page.url().replace('&fresh', '')); await page.waitForFunction('window.__ready'); await page.evaluate('(' + install + ')(__dev)'); await dev(d => { d.G.begin(false); d.step(.5); }); }
  for (let i = from; i <= to; i++) {
    const [name, f] = CH[i], t0 = Date.now(); log(`\n── ${i}　${name}`);
    try { await f(); } catch (e) { const s = await st().catch(() => null); log('  ✗ ' + (e instanceof Fail ? e.message : e.stack)); log('  ' + JSON.stringify(s)); log('  ' + JSON.stringify(await bot('ui').catch(() => null)) + ' ' + JSON.stringify(await dev(d => d.G.errors.slice(-3)))); if (args.shots) await shot('fail-' + i); throw new Error(`卡在第 ${i} 章「${name}」`); }
    const s = await st(); log(`  ${((Date.now() - t0) / 1000).toFixed(0)} 秒　${s.time}　證物 ${s.ev.length}　星票 ${s.stars.length}`);
    if (dir) fs.writeFileSync(path.join(dir, i + '.json'), await dev(d => { const G = d.G; G.ui.closeAll(); d.step(.2); G.state.save('auto'); return JSON.stringify(G.state.S); }));
  }
};
