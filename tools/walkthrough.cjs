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
    sleep, aim, blocked: new Map(), log: [],
    /** 鎖著的門先記著；拿到新東西、門被打開之後就不算數了 */
    sig: () => Object.keys(G.state.S.items).length + '/' + Object.keys(G.state.S.flags).length, shut: id => B.blocked.get(id) === B.sig() && !(G.interact.openables.get(id)?.goal > .5),
    /** 走近並推開路上的門；鎖著就記下來，改走別條路 */
    async door(id) { const op = G.interact.openables.get(id); if (!op || op.amount > .6 || op.goal > .5) return true; if (!aim(id)) { const t = G.interact.get(id), c = points(t)[1] || points(t)[0]; d.walk(c.x, c.z, { near: 1.1, time: 4 }); aim(id); } const f = G.interact.focus; if (!f?.openable || f.openable !== op) return false; d.press('use'); d.step(1.1); if (op.goal < .5) { d.press('use'); d.step(1.1); } await sleep(0); return op.goal > .5; },
    /** 沿導航圖走到節點 */
    async go(to, o = {}) {
      const node = typeof to === 'string' ? G.nav.nodes.get(to) : G.nav.nearest(V(...to), { max: 30 }); if (!node) return { ok: false, why: '沒有節點 ' + to };
      for (let k = 0; k < 12; k++) {
        const s = G.nav.nearest(P(), { sight: true, max: 14 }) || G.nav.nearest(P()), way = G.nav.path(s.id, node.id, { avoid: l => l.door && B.shut(l.door) }); if (!way) return { ok: false, why: `走不到 ${node.id}（鎖著：${[...B.blocked.keys()].filter(B.shut).join()}）` };
        let redo = false;   // 門就在下一個節點上時，先停在門前
        if (Math.hypot(P().x - s.p.x, P().z - s.p.z) > .5) d.walk(s.p.x, s.p.z, { near: .3, time: 12 });
        for (let i = 1; i < way.length; i++) { const l = G.nav.nodes.get(way[i - 1]).links.get(way[i]), n = G.nav.nodes.get(way[i]); if (l.door && !await B.door(l.door)) { B.blocked.set(l.door, B.sig()); B.log.push('鎖著　' + l.door); redo = true; break; } const next = way[i + 1] && n.links.get(way[i + 1])?.door, shut = next && !(G.interact.openables.get(next)?.amount > .6); let r = d.walk(n.p.x, n.p.z, { near: shut ? .8 : .3, time: 40, run: o.run ?? true }); if (shut && !r.ok && Math.hypot(P().x - n.p.x, P().z - n.p.z) < 1.4) r.ok = true; if (!r.ok) { const a = Math.random() * 6.28; d.walk(P().x + Math.sin(a) * .8, P().z + Math.cos(a) * .8, { time: 1.2 }); r = d.walk(n.p.x, n.p.z, { near: .3, time: 20 }); } if (!r.ok) return { ok: false, why: `卡在 ${way[i - 1]} → ${way[i]}`, at: r.at }; if (Math.abs(P().y - n.p.y) > 1.4) return { ok: false, why: `高度不對 ${way[i]}`, at: P().toArray() }; if (i % 4 === 0) await sleep(0); }
        if (!redo) return { ok: true, zone: G.world.current?.id, n: way.length };
      }
      return { ok: false, why: '門太多' };
    },
    /** 從腳下往外漫開，找一個看得見目標、走得到的位置，走過去並對準 */
    async reach(id) {
      const t = G.interact.get(id); if (!t) return { ok: false, why: '沒有這個目標 ' + id }; const c0 = G.interact.center(t).clone(), away = t.zone && t.zone !== '~' && !t.openable?.door && t.zone !== G.world.current?.id && G.world.zone(t.zone), far = Math.hypot(P().x - c0.x, P().z - c0.z), high = Math.abs(P().y + 1 - c0.y) > 2.2;
      if (far < 2.6 && !high && aim(id)) return { ok: true }; const all = [...G.nav.nodes.values()].filter(n => n.links.size), own = t.openable?.door ? [] : all.filter(n => n.zone === t.zone), near = (own.length ? own : all).sort((a, b) => a.p.distanceTo(c0) - b.p.distanceTo(c0)); let last = null;
      for (let k = far > 5 || high || away ? 0 : -1; k < 4; k++) { if (k >= 0) { if (!near[k]) break; const r = await B.go(near[k].id); if (!r.ok) { last = r; continue; } if (aim(id)) return { ok: true }; } const r = await B.stand(t); if (r.ok) return r; last = r; }
      return last || { ok: false, why: '附近沒有路 ' + id };
    },
    async stand(t) {
      const id = t.id, c = G.interact.center(t).clone(), key = (x, y, z) => Math.round(x * 5) + ',' + Math.round(z * 5) + ',' + Math.round(y / .4), s = P(), seen = new Map(), Q = [[s.x, s.y, s.z, null, 0]]; seen.set(key(...Q[0]), 1); const good = [], pts = points(t), dn = V(0, -1, 0), pr = m => solid(m) && !m.node?.body?.isDynamic?.(), slack = .1 + Math.max(0, ...(t.half || t.size?.map(v => v / 2) || t.box?.half || []));   // 感應盒裡面還有實心的東西：準星碰到盒子就算
      for (let i = 0; i < Q.length && i < 5000; i++) { const q = Q[i], [x, y, z, , n] = q, h = Math.hypot(x - c.x, z - c.z); if (h < t.range + .3) for (const e of [1.62, 1.02]) { const o = V(x, y + e, z); if (pts.some(p => o.distanceTo(p) < t.range + slack - .2 && !G.physics.blocked(o, p, { slack, predicate: m => m.target !== t && !m.player }))) { good.push([n + Math.abs(h - .95) * 6 + (e < 1.5 ? 8 : 0), q, e < 1.5]); break; } } if (good.length > 60) break;
        for (const [a, b] of D4) { const nx = x + a * .2, nz = z + b * .2; if (Math.hypot(nx - c.x, nz - c.z) > 9) continue; const g = G.physics.ray(V(nx, y + .5, nz), dn, 1, { predicate: pr }); if (!g || g.dist < .02) continue; const ny = y + .5 - g.dist, k = key(nx, ny, nz); if (seen.has(k)) continue; seen.set(k, 1); let ok = true; for (const hh of [.45, 1.1]) for (const [u, v] of D4) if (G.physics.ray(V(nx, ny + hh, nz), V(u, 0, v), .25, { predicate: pr })) ok = false; if (ok) Q.push([nx, ny, nz, q, n + 1]); } }
      good.sort((a, b) => a[0] - b[0]); for (const [, q, low] of good.filter((g, i) => i < 4 || i % 6 === 0).slice(0, 12)) { const way = []; for (let p = q; p; p = p[3]) way.unshift(p); let ok = true; for (let i = 0; i < way.length && ok; i += 2) { const p = way[Math.min(i, way.length - 1)]; ok = d.walk(p[0], p[2], { near: .16, time: 3 }).ok; } if (ok) d.walk(q[0], q[2], { near: .1, time: 2 }); G.player.setCrouch(low); d.step(.3); if (aim(id)) return { ok: true, at: P().toArray().map(v => +v.toFixed(2)), low }; G.player.setCrouch(false); d.step(.1); }
      return { ok: false, why: `站不到能用 ${id} 的地方（可站 ${good.length}）`, focus: G.interact.focus?.id, at: P().toArray().map(v => +v.toFixed(2)) };
    },
    async open(id) { const op = G.interact.openables.get(id); if (!op) return { ok: false, why: '沒有這個櫃門 ' + id }; if (op.goal < .5) { const r = await B.reach(id); if (!r.ok) return r; for (let i = 0; i < 2 && op.goal < .5; i++) { if (G.interact.focus?.id !== id) aim(id); d.press('use'); d.step(1.2); } } d.step(.8); return op.amount > .5 ? { ok: true } : { ok: false, why: '打不開 ' + id, at: P().toArray().map(v => +v.toFixed(2)) }; },
    async use(id) { const r = await B.reach(id); if (!r.ok) return r; G.interact.lastUse = 0; d.press('use'); G.player.setCrouch(false); d.step(.15); await sleep(0); return r; },
    /** 目前最上層的介面與對話狀態 */
    ui() { const c = G.dialogue.current, vis = s => { const e = document.querySelector(s); return !!e && !e.hidden; }; return { top: G.ui.top()?.id || null, stack: G.ui.stack.map(l => l.id), talk: c ? vis('.tk-ev') ? 'pick' : vis('.tk-menu') ? document.querySelector('.tk-tabs')?.hidden ? 'choose' : 'menu' : 'line' : null }; },
    /** 按 E 讀完台詞，直到需要做決定或談話結束 */
    async advance(max = 900) { let last = '', text = []; for (let i = 0; i < max; i++) { const u = B.ui(); if (u.talk !== 'line') return { at: u.talk, text }; const p = document.querySelector('.tk-line p')?.textContent; if (p && p !== last) text.push(last = p); d.key('KeyE'); d.step(.12); await sleep(0); } return { at: 'stuck', text }; },
    /** 特寫中的零件：回傳畫面上真的點得到它的一點（被別的零件遮住的不算） */
    part(label, n = 0, bias) {
      const v = G.closeup.current; if (!v) return { err: '沒有特寫' }; const L = p => (typeof p.label === 'function' ? p.label(p) : p.label) || p.id || '', on = p => !p.enabled || p.enabled(), p = v.parts.filter(p => on(p) && L(p).includes(label))[n]; if (!p) return { err: `沒有零件 ${label}：${v.parts.filter(on).map(L).join('|')}` };
      const root = q => q.obj?.obj || q.obj || q.node?.obj, R = root(p), box = new THREE.Box3().setFromObject(R), c = V(), s = [1e9, 1e9, -1e9, -1e9], sx = v => (v.x + 1) / 2 * innerWidth, sy = v => (1 - v.y) / 2 * innerHeight; for (let i = 0; i < 8; i++) { c.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(G.camera); s[0] = Math.min(s[0], sx(c)); s[1] = Math.min(s[1], sy(c)); s[2] = Math.max(s[2], sx(c)); s[3] = Math.max(s[3], sy(c)); }
      const ray = new THREE.Raycaster(), m = new THREE.Vector2(), cx = (s[0] + s[2]) / 2 + (bias?.[0] || 0) * (s[2] - s[0]) / 2, cy = (s[1] + s[3]) / 2 + (bias?.[1] || 0) * (s[3] - s[1]) / 2; let best = null;
      for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const x = s[0] + (s[2] - s[0]) * i / 20, y = s[1] + (s[3] - s[1]) * j / 20, e = Math.hypot(x - cx, y - cy); if (x < 1 || y < 1 || x > innerWidth - 1 || y > innerHeight - 1 || best && best.e <= e) continue; m.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(m, G.camera); let b = null; for (const q of v.parts) { if (!on(q) || !root(q)) continue; const h = ray.intersectObject(root(q), true).find(z => z.object.visible); if (h && (!b || h.distance < b.d)) b = { q, d: h.distance }; } if (b?.q !== p || document.elementFromPoint(x, y)?.closest('button')) continue; best = { x, y, e }; }
      R.getWorldPosition(c).project(G.camera); return best ? { x: best.x, y: best.y, ox: sx(c), oy: sy(c) } : { err: '點不到 ' + label };
    },
    /** 某零件的局部座標落在畫面哪裡 */
    local(i, x, y, z, up = 0) { const p = G.closeup.current.parts[i]; let o = p.obj?.obj || p.obj || p.node?.obj; for (; up > 0; up--) o = o.parent; const v = o.localToWorld(V(x, y, z)).project(G.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
    puzzle: k => JSON.parse(JSON.stringify(G.state.S.puzzles[k] ?? null)),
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
  const open = async id => { const r = await bot('open', id); if (!r.ok) throw new Fail(`${r.why} ${JSON.stringify([r.focus, r.at])}`); await settle(); };

  /* —— 特寫中的手：真的滑鼠 —— */
  const part = async (...a) => { const p = await bot('part', ...a); if (p.err) throw new Fail(p.err); return p; }, puz = k => bot('puzzle', k);
  const tap = async (label, { n = 0, t = .45, bias } = {}) => { const p = await part(label, n, bias); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); await step(t); return p; };
  const pull = async (a, b, { n = 12, t = .02 } = {}) => { await page.mouse.move(a.x, a.y); await step(.03); await page.mouse.down(); for (let i = 1; i <= n; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); if (t) await step(t); } await page.mouse.up(); await step(.1); };
  const roll = async (label, dy, times = 1, n = 0) => { const p = await part(label, n); await page.mouse.move(p.x, p.y); for (let i = 0; i < times; i++) { await page.mouse.wheel(0, dy); await step(.03); } };
  /** 繞著零件的軸心轉 rad（順時針為正） */
  const spin = async (label, rad, { n = 0, per = .22 } = {}) => { const p = await part(label, n, [.75, 0]), r = Math.max(14, Math.hypot(p.x - p.ox, p.y - p.oy)), a0 = Math.atan2(p.y - p.oy, p.x - p.ox), N = Math.ceil(Math.abs(rad) / per); await page.mouse.move(p.x, p.y); await page.mouse.down(); for (let i = 1; i <= N; i++) { const a = a0 + rad * i / N; await page.mouse.move(p.ox + Math.cos(a) * r, p.oy + Math.sin(a) * r); await step(.02); } await page.mouse.up(); await step(.1); };
  const leave = async () => { for (let i = 0; i < 4 && (await bot('ui')).top; i++) await key('Escape', .5); await step(.4); };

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

  chapter('售票大廳', async () => {
    // 碎票：六片拖回原位，打票、翻面、收進證物袋
    await use('ticket', { keep: true }); await wait(800); const C = [[258, 211], [478, 211], [704, 211], [258, 358], [478, 358], [704, 358]].map(([x, y]) => ({ x, y }));
    await pull(C[1], C[2], { n: 6, t: 0 }); await wait(700); for (let g = 0; g < 9; g++) { const o = (await puz('ticket')).inst.order, s = o.findIndex((p, i) => p !== i); if (s < 0) break; await pull(C[o.indexOf(s)], C[s], { n: 6, t: 0 }); await wait(700); }
    for (let i = 0; i < 3 && !(await st()).ev.includes('ticket'); i++) { await wait(1200); const b = await page.evaluate(() => { const b = [...document.querySelectorAll('.instrument button')].find(b => /打票|翻到|證物/.test(b.textContent)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); if (b) await page.mouse.click(b.x, b.y); }
    await wait(1200); await step(.5); await settle(); await evid('ticket');
    // 售票亭抽屜裡的鑰匙與零錢
    await open('lobby.boothdrawer'); for (const i of ['lobby.officekey', 'lobby.coin1', 'lobby.coin2']) await use(i); await item('officekey'); await item('coin'); await use('lobby.plaque');
    // 立鐘：鐘門裡的修理牌、鐘面後的星票，再把針撥快三分鐘
    await open('clock.case'); await use('clock3'); await evid('clock3'); await use('clock.face'); await step(1.4); await use('lobby.star.clock'); must((await st()).stars.includes('clock'), '星票 clock');
    await use('clock', { keep: true }); await step(1.2); for (let i = 0; i < 14; i++) { const o = (await puz('pendulum')).off; if (!o) break; await spin('撥針搖把', -o / 120 * Math.PI * 2); } must((await puz('pendulum')).off === 0, '鐘走準了', await puz('pendulum')); await leave();
    // 海報：從翹起的角往下撕
    await use('poster', { keep: true }); await step(1); { const a = await bot('local', 0, -.245, .04, 0); await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 20; i++) { await page.mouse.move(a.x + i * 6, a.y + i * 9); await step(.03); } await step(1); await page.mouse.up(); await step(.5); } await settle(); await leave(); await evid('poster');
    // 寄物間：工具箱、失物簿、大衣口袋
    await open('lobby.cloakgate').catch(() => { }); await open('lobby.toolbox'); await use('lobby.tool.uv'); await use('lobby.tool.powder'); must(['uv', 'powder'].every(t => true) && (await st()).tools.includes('uv') && (await st()).tools.includes('powder'), '工具 uv、powder'); await use('lobby.lostbook'); must(await dev(d => d.G.story.quest('brooch')) === 0, '支線　胸針'); await zone('lobby');
  });

  /* ═════════ 執行 ═════════ */
  const dir = args.ck && path.resolve(args.ck); if (dir) fs.mkdirSync(dir, { recursive: true });
  const at = n => { const i = CH.findIndex(([k], j) => k === n || String(j) === n); if (n && i < 0) throw new Error('沒有這一章：' + n + '　' + CH.map(c => c[0]).join('、')); return i; };
  const from = args.from ? at(args.from) : 0, to = args.to ? at(args.to) : CH.length - 1; const ready = async () => { await page.evaluate('(' + install + ')(__dev)'); await page.evaluate(() => { G.warm.update = () => { }; }); }; await ready();   // 不繪圖，貼圖也就不必預熱
  if (from) { const S = fs.readFileSync(path.join(dir, `${from - 1}.json`), 'utf8'); await dev((d, S) => { d.G.state.adopt(JSON.parse(S)); d.G.leaving = true; }, S); await page.evaluate(S => { sessionStorage.setItem('ss3d.adopt', S); sessionStorage.setItem('ss3d.boot', 'adopt'); G.leaving = true; }, S); await page.goto(page.url().replace('&fresh', '')); await page.waitForFunction('window.__ready'); await ready(); await dev(d => { d.G.begin(false); d.step(.5); }); }
  for (let i = from; i <= to; i++) {
    const [name, f] = CH[i], t0 = Date.now(); log(`\n── ${i}　${name}`);
    try { await f(); } catch (e) { const s = await st().catch(() => null); log('  ✗ ' + (e instanceof Fail ? e.message : e.stack)); log('  ' + JSON.stringify(s)); log('  ' + JSON.stringify(await bot('ui').catch(() => null)) + ' ' + JSON.stringify(await dev(d => d.G.errors.slice(-3)))); if (args.shots) await shot('fail-' + i); throw new Error(`卡在第 ${i} 章「${name}」`); }
    const s = await st(); log(`  ${((Date.now() - t0) / 1000).toFixed(0)} 秒　${s.time}　證物 ${s.ev.length}　星票 ${s.stars.length}`);
    if (dir) fs.writeFileSync(path.join(dir, i + '.json'), await dev(d => { const G = d.G; G.ui.closeAll(); d.step(.2); G.state.save('auto'); return JSON.stringify(G.state.S); }));
  }
};
module.exports.install = install;   // sim.mjs 也用得上：不開瀏覽器就能先試走一段
