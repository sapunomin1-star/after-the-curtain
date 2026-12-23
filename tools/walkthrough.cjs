// 從新遊戲一路玩到破案：略過序幕、走路、開門、翻東西、親手操作機關、問話、反駁、牽線、寫假說、指認、五輪對質、結局與報告，
// 再回到指認之前，走另一個結局。每一件事做完都驗收（證物、物品、旗標、改口），沒有拿到就停下來說明卡在哪裡。
//
//   timeout 595 node tools/play.cjs tools/walkthrough.cjs --ck=目錄 [--from=標題或序號] [--to=…] [--soft] [--shots] [--budget=秒]
//
// 全程約需數十分鐘，一次跑不完：給 --ck 就會在每一件事做完後存檔，下次自動從斷掉的地方接著玩（--from=0 從頭來）。
// --soft：失敗時記下來、把該有的東西補上，繼續往下（除錯用）。--list 只列出要做的事。
// 走路、開門、對準都經過真的碰撞與準星；特寫裡送的是與滑鼠相同的指標事件。整段在頁面內執行，省下來回等待。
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
        let s = G.nav.nearest(P(), { sight: true, max: 14 }) || G.nav.nearest(P()); if (Math.hypot(P().x - s.p.x, P().z - s.p.z) > .5 && !d.walk(s.p.x, s.p.z, { near: .3, time: 6 }).ok) s = B.out() || s; const way = G.nav.path(s.id, node.id, { avoid: l => l.door && B.shut(l.door) }); if (!way) return { ok: false, why: `走不到 ${node.id}（鎖著：${[...B.blocked.keys()].filter(B.shut).join()}）` };
        let redo = false;   // 門就在下一個節點上時，先停在門前
        for (let i = 1; i < way.length; i++) { const l = G.nav.nodes.get(way[i - 1]).links.get(way[i]), n = G.nav.nodes.get(way[i]); if (l.door && !await B.door(l.door)) { B.blocked.set(l.door, B.sig()); B.log.push('鎖著　' + l.door); redo = true; break; } const next = way[i + 1] && n.links.get(way[i + 1])?.door, shut = next && !(G.interact.openables.get(next)?.amount > .6); let r = d.walk(n.p.x, n.p.z, { near: shut ? .8 : .3, time: 40, run: o.run ?? true }); if (shut && !r.ok && Math.hypot(P().x - n.p.x, P().z - n.p.z) < 1.4) r.ok = true; if (!r.ok) { const a = Math.random() * 6.28; d.walk(P().x + Math.sin(a) * .8, P().z + Math.cos(a) * .8, { time: 1.2 }); r = d.walk(n.p.x, n.p.z, { near: .3, time: 20 }); } if (!r.ok) return { ok: false, why: `卡在 ${way[i - 1]} → ${way[i]}`, at: r.at }; if (Math.abs(P().y - n.p.y) > 1.4) return { ok: false, why: `高度不對 ${way[i]}`, at: P().toArray() }; if (i % 4 === 0) await sleep(0); }
        if (!redo) return { ok: true, zone: G.world.current?.id, n: way.length };
      }
      return { ok: false, why: '門太多' };
    },
    /** 從腳下往外漫開，找一個看得見目標、走得到的位置，走過去並對準；裝在抽屜或櫃子裡的，先把抽屜櫃門打開 */
    async reach(id) {
      const t = G.interact.get(id); if (!t) return { ok: false, why: '沒有這個目標 ' + id }; if (t.inside && G.interact.openables.get(t.inside)?.goal < .5) { const r = await B.open(t.inside); if (!r.ok) return r; } const c0 = G.interact.center(t).clone(), away = t.zone && t.zone !== '~' && !t.openable?.door && t.zone !== G.world.current?.id && G.world.zone(t.zone), far = Math.hypot(P().x - c0.x, P().z - c0.z), high = Math.abs(P().y + 1 - c0.y) > 2.2;
      if (far < 2.6 && !high && aim(id)) return { ok: true }; const all = [...G.nav.nodes.values()].filter(n => n.links.size), own = t.openable?.door ? [] : all.filter(n => n.zone === t.zone), near = (own.length ? own : all).sort((a, b) => a.p.distanceTo(c0) - b.p.distanceTo(c0)); let last = null;
      for (let k = far > 5 || high || away ? 0 : -1; k < 4; k++) { if (k >= 0) { if (!near[k]) break; const r = await B.go(near[k].id); if (!r.ok) { last = r; continue; } if (aim(id)) return { ok: true }; } const r = await B.stand(t); if (r.ok) return r; last = r; }
      return last || { ok: false, why: '附近沒有路 ' + id };
    },
    /** 站在導航圖外的角落（櫃檯後、家具縫）：漫開找一條真的走得到路網的路 */
    out() {
      const key = (x, y, z) => Math.round(x * 5) + ',' + Math.round(z * 5) + ',' + Math.round(y / .4), s = P(), seen = new Set(), Q = [[s.x, s.y, s.z, null]], dn = V(0, -1, 0), pr = m => solid(m) && !m.node?.body?.isDynamic?.(), N = [...G.nav.nodes.values()].filter(n => n.links.size && n.p.distanceTo(s) < 12); seen.add(key(s.x, s.y, s.z));
      for (let i = 0; i < Q.length && i < 6000; i++) { const q = Q[i], [x, y, z] = q, n = N.find(n => Math.hypot(n.p.x - x, n.p.z - z) < .2 && Math.abs(n.p.y - y) < .5); if (n) { const way = []; for (let p = q; p; p = p[3]) way.unshift(p); for (let k = 1; k < way.length; k += 2) d.walk(way[k][0], way[k][2], { near: .22, time: 1.5 }); return d.walk(n.p.x, n.p.z, { near: .3, time: 3 }).ok ? n : null; }
        for (const [a, b] of D4) { const nx = x + a * .2, nz = z + b * .2, g = G.physics.ray(V(nx, y + .5, nz), dn, 1, { predicate: pr }); if (!g || g.dist < .02) continue; const ny = y + .5 - g.dist, k = key(nx, ny, nz); if (seen.has(k)) continue; seen.add(k); let ok = true; for (const hh of [.45, 1.1]) for (const [u, v] of D4) if (G.physics.ray(V(nx, ny + hh, nz), V(u, 0, v), .25, { predicate: pr })) ok = false; if (ok) Q.push([nx, ny, nz, q]); } }
      return null; },
    async stand(t, o = {}) {
      const id = t.id, c = o.c || G.interact.center(t).clone(), look = o.aim || (() => aim(id)), best = o.dist || .95, key = (x, y, z) => Math.round(x * 5) + ',' + Math.round(z * 5) + ',' + Math.round(y / .4), s = P(), seen = new Map(), Q = [[s.x, s.y, s.z, null, 0]]; seen.set(key(...Q[0]), 1); const good = [], pts = o.c ? [o.c] : points(t), dn = V(0, -1, 0), pr = m => solid(m) && !m.node?.body?.isDynamic?.(), live = G.interact.live, any = o.c ? null : t;   // 與準星用同一種射線：第一個碰到的就是它才算看得見
      const sees = (a, p) => { const w = p.clone().sub(a), l = w.length(); if (l > t.range + (any ? .5 : 0)) return false; if (!any) { const h = G.physics.ray(a, w.divideScalar(l), l, { predicate: m => !m.player && !m.see }); return !h || h.dist > l - .06; } const h = G.physics.ray(a, w.divideScalar(l), t.range, { mask: 0xffff, sensors: true, predicate: (m, c) => m.player ? false : m.target ? live(m.target) || !c.isSensor() : !c.isSensor() }); return h?.meta.target === t; };
      for (let i = 0; i < Q.length && i < 5000; i++) { const q = Q[i], [x, y, z, , n] = q, h = Math.hypot(x - c.x, z - c.z); if (h < t.range + .3) for (const e of [1.62, 1.02]) { const o = V(x, y + e, z); if (pts.some(p => sees(o, p))) { good.push([n + Math.abs(h - best) * (o.dist ? 20 : 6) + (e < 1.5 ? 8 : 0), q, e < 1.5]); break; } } if (good.length > 28) break;
        for (const [a, b] of D4) { const nx = x + a * .2, nz = z + b * .2; if (Math.hypot(nx - c.x, nz - c.z) > 9) continue; const g = G.physics.ray(V(nx, y + .5, nz), dn, 1, { predicate: pr }); if (!g || g.dist < .02) continue; const ny = y + .5 - g.dist, k = key(nx, ny, nz); if (seen.has(k)) continue; seen.set(k, 1); let ok = true; for (const hh of [.45, 1.1]) for (const [u, v] of D4) if (G.physics.ray(V(nx, ny + hh, nz), V(u, 0, v), .25, { predicate: pr })) ok = false; if (ok) Q.push([nx, ny, nz, q, n + 1]); } }
      good.sort((a, b) => a[0] - b[0]); for (const [, q, low] of good.filter((g, i) => i < 4 || i % 6 === 0).slice(0, 12)) { const way = []; for (let p = q; p; p = p[3]) way.unshift(p); let ok = true; for (let i = 0; i < way.length && ok; i += 2) { const p = way[Math.min(i, way.length - 1)]; ok = d.walk(p[0], p[2], { near: .16, time: 3 }).ok; } if (ok) d.walk(q[0], q[2], { near: .1, time: 2 }); G.player.setCrouch(low); d.step(.3); if (look()) return { ok: true, at: P().toArray().map(v => +v.toFixed(2)), low }; G.player.setCrouch(false); d.step(.1); }
      return { ok: false, why: `站不到能用 ${id} 的地方（可站 ${good.length}）`, focus: G.interact.focus?.id, at: P().toArray().map(v => +v.toFixed(2)) };
    },
    async open(id) { const op = G.interact.openables.get(id); if (!op) return { ok: false, why: '沒有這個櫃門 ' + id }; if (op.goal < .5) { const r = await B.reach(id); if (!r.ok) return r; for (let i = 0; i < 2 && op.goal < .5; i++) { if (G.interact.focus?.id !== id) aim(id); d.press('use'); d.step(1.2); } } d.step(.8); return op.amount > .5 ? { ok: true } : { ok: false, why: '打不開 ' + id, at: P().toArray().map(v => +v.toFixed(2)) }; },
    async use(id) { const r = await B.reach(id); if (!r.ok) return r; G.interact.lastUse = 0; d.press('use'); G.player.setCrouch(false); d.step(.15); await sleep(0); return r; },
    /** 目前最上層的介面與對話狀態 */
    ui() { const c = G.dialogue.current, vis = s => { const e = document.querySelector(s); return !!e && !e.hidden; }; return { top: G.ui.top()?.id || null, stack: G.ui.stack.map(l => l.id), talk: c ? vis('.tk-ev') ? 'pick' : vis('.tk-menu') ? document.querySelector('.tk-tabs')?.hidden ? 'choose' : 'menu' : 'line' : null }; },
    /** 按 E 讀完台詞，直到需要做決定或談話結束 */
    async advance(max = 900) { let last = '', text = []; for (let i = 0; i < max; i++) { const u = B.ui(); if (u.talk !== 'line') return { at: u.talk, text }; const p = document.querySelector('.tk-line p')?.textContent; if (p && p !== last) text.push(last = p); d.key('KeyE'); d.step(.12); await sleep(0); } return { at: 'stuck', text }; },
    /** 讀到下一個可以做主的地方；途中的分岔照 prefer 挑，沒有指定就選第一個沒選過的 */
    async turn(prefer = []) {
      const text = []; for (let n = 0; n < 60; n++) {
        const r = await B.advance(); text.push(...r.text); if (r.at !== 'choose') return { at: r.at, text }; const bs = [...document.querySelectorAll('.tk-list button:not(:disabled)')], q = bs.map(b => b.querySelector('span').textContent); let i = q.findIndex(x => prefer.some(p => x.includes(p))); if (i < 0) i = bs.findIndex(b => !b.classList.contains('seen') && !b.classList.contains('quiet')); if (i < 0) i = bs.length - 1;
        text.push(`〔${q.join('／')}〕選 ${i + 1}`); bs[i].click(); d.step(.1); await sleep(0); } return { at: 'loop', text }; },
    /** 走到人物面前按 E 交談 */
    async meet(id) { for (let i = 0; i < 4; i++) { const n = G.npcs.get(id); if (!n || n.gone) return { ok: false, why: '找不到 ' + id }; if (!n.offstage) { await B.go(n.pos.toArray()); const r = await B.use('npc.' + id); for (let k = 0; k < 10 && !G.dialogue.active; k++) d.step(.1); if (G.dialogue.active === id) return { ok: true, ...await B.turn() }; if (G.dialogue.active) return { ok: false, why: '開口的是 ' + G.dialogue.active }; if (i === 3) return { ...r, ok: false, why: r.why || '沒有開口' }; } d.step(6); await sleep(0); } return { ok: false, why: id + ' 不在場上' }; },
    menu: () => { const u = G.dialogue.current?.ui; return u?.m ? { cold: u.m.cold, tabs: Object.fromEntries(u.m.tabs.map(t => [t.id, t.items.map(x => (x.seen ? '✓' : '') + (x.tp?.id || x.k))])) } : null; },
    /** 在談話選單上做一件事：['ask', 話題]、['show', 證物…]、['deny', 證詞, 證物…]、['press'|'soothe'|'quiet'|'follow'|'leave'] */
    async act([k, ...a], prefer) {
      const u = G.dialogue.current?.ui; if (!u || B.ui().talk !== 'menu') return { err: '不在談話選單', ui: B.ui() }; const click = s => { const b = document.querySelector(s); if (!b || b.disabled) return false; b.click(); d.step(.05); return true; };
      const line = f => { for (const t of u.m.tabs) { const i = t.items.findIndex(f); if (i >= 0) return t.items[i].off ? '已經改口' : (click(`.tk-tabs [data-tab=${t.id}]`), click(`.tk-list [data-i="${i}"]`)) ? '' : '點不到'; } return '選單上沒有'; };
      if (k === 'ask') { const e = line(x => x.tp?.id === a[0]); if (e) return { err: `${e}　${a[0]}`, menu: B.menu() }; }
      else if (k === 'show' || k === 'deny') {
        if (k === 'show') { if (!click('.tk-bar [data-verb=show]')) return { err: '不能出示' }; } else { const e = line(x => x.k === a[0]); if (e) return { err: `${e}　${a[0]}`, menu: B.menu() }; } await sleep(0); d.step(.05); const ids = k === 'show' ? a : a.slice(1), name = i => (G.story.EVIDENCE[i] || G.story.ITEMS[i])?.name, cell = i => [...document.querySelectorAll('.tk-ev [data-ev]')].find(b => b.querySelector('b').textContent === name(i));
        for (const b of [...document.querySelectorAll('.tk-ev .sel')]) b.click(); for (const i of ids) { const b = cell(i); if (!b) { click('.tk-ev [data-pick=no]'); return { err: '手上沒有 ' + i }; } b.click(); } if (!click('.tk-ev [data-pick=ok]')) return { err: '放不上去' };
      } else if (!click(`.tk-bar [data-verb=${k}]`)) return { err: '按不到 ' + k };
      await sleep(0); return B.turn(prefer);
    },
    /** 用鑑識工具處理一處痕跡：走到適當距離、拿出工具、照著或刷滿，指紋還要用膠片採下 */
    async trace(id, tool) {
      const t = G.tools.trace(id), S = G.state.S; if (!t) return { ok: false, why: '沒有痕跡 ' + id }; if (t.o.inside) { const r = await B.open(t.o.inside); if (!r.ok) return r; } const at = () => { t.node.obj.updateWorldMatrix(true, false); return V().setFromMatrixPosition(t.node.obj.matrixWorld); }, p = at(), nn = V(0, 0, 1).transformDirection(t.node.obj.matrixWorld), look = () => { d.look(p.x, p.y, p.z); return true; };
      const near = [...G.nav.nodes.values()].filter(n => n.links.size && n.zone === t.zone).sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p)); if (Math.hypot(P().x - p.x, P().z - p.z) > 4 || G.world.current?.id !== t.zone) { const r = await B.go(near[0].id); if (!r.ok) return r; } const torch = tool === 'torch'; const r = await B.stand({ id, range: torch ? 2.7 : tool === 'powder' ? 1.22 : 1.7 }, { c: p.clone().addScaledVector(nn, .03), aim: look, dist: torch ? 1.9 : .7 }); if (!r.ok) return r;
      const mouse = on => { G.input.buttons[0] = on; G.bus.emit('mouse:0', on); }; if (torch) { G.player.setCrouch(true); if (!G.tools.torchOn) d.press('torch'); d.step(.5); look(); d.step(2.4); d.press('torch'); G.player.setCrouch(false); }
      else { G.tools.select(tool); d.step(.8); look(); mouse(true); if (tool === 'powder') { d.step(.3); for (let y = -.5; y <= .5; y += .25) for (let x = -.5; x <= .5; x += .2) { const q = t.node.obj.localToWorld(V(x * t.size[0], y * t.size[1], 0)); d.look(q.x, q.y, q.z); d.step(.12); } } else d.step(2.6); mouse(false); look(); d.step(1.2); if (tool === 'powder') { if (G.interact.focus?.id !== 'lift:' + id) return { ok: false, why: '粉還不夠', cover: t.cover, focus: G.interact.focus?.id }; G.interact.lastUse = 0; d.press('use'); d.step(2.6); } G.tools.holster(); d.step(.4); }
      return S.obj['tr:' + id] === 1 ? { ok: true } : { ok: false, why: '沒有顯現 ' + id, lux: t.want, at: P().toArray() };
    },
    /** 舉起相機、對準 look、調到 fov、按下快門 */
    async photo(look, fov) { d.key('KeyC'); d.step(1.2); d.look(...look); for (let i = 0; i < 30; i++) { const f = G.tools.camera.fov, a = Math.abs(Math.log(f / fov)); if (a < .04) break; G.tools.camera.wheel(f < fov ? 1 : -1); d.step(.25); } d.look(...look); d.step(1.2); const m = G.tools.camera.match, k = { k: +(m.k || 0).toFixed(2), v: m.vantage?.id, near: m.near?.id, err: m.vantage?.err }; G.input.buttons[0] = true; G.bus.emit('mouse:0', true); d.step(.1); G.input.buttons[0] = false; G.bus.emit('mouse:0', false); d.step(1); await sleep(50); d.key('KeyC'); d.step(.8); return { ...k, active: G.tools.active, n: G.state.S.photos.length }; },
    /** 滾輪一格一格轉某個零件 */
    wheel(label, dy, times, n = 0) { const p = B.part(label, n); if (p.err) return p; const el = G.closeup.current.layer.el; for (let i = 0; i < times; i++) { el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, clientX: p.x, clientY: p.y, bubbles: true, cancelable: true })); d.step(1 / 60); } return p; },
    /** 手鏡離鏡面上那兩個字還差多少像素 */
    mirrorText() { const p = G.closeup.current.parts.find(p => String(typeof p.label === 'function' ? p.label(p) : p.label).includes('手鏡')), o = p.obj.obj || p.obj; B.cy ??= o.position.y + .14; const f = v => { v = o.parent.localToWorld(v).project(G.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = f(o.position.clone()), b = f(V(0, B.cy + .03, o.position.z)); return [b[0] - a[0], b[1] - a[1]]; },
    /** 零件上某一點（局部座標，從零件外框中心起算）落在畫面哪裡 */
    spot(label, x = 0, y = 0, z = 0, n = 0) { const L = p => (typeof p.label === 'function' ? p.label(p) : p.label) || p.id || '', p = G.closeup.current?.parts.filter(p => L(p).includes(label) && (!p.enabled || p.enabled()))[n]; if (!p) return { err: '沒有零件 ' + label }; const o = p.obj?.obj || p.obj || p.node.obj, c = V(); if (o.geometry && !o.isInstancedMesh) { o.geometry.computeBoundingBox(); o.geometry.boundingBox.getCenter(c); } o.updateWorldMatrix(true, false); const v = c.add(V(x, y, z)).applyMatrix4(o.matrixWorld).project(G.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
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
    state: () => { const S = G.state.S; return { broken: Object.keys(S.claims).filter(k => S.claims[k].state === 'broken'), claims: Object.keys(S.claims), ev: Object.keys(S.ev), items: Object.fromEntries(Object.entries(S.items).map(([k, v]) => [k, v.n])), tools: Object.keys(S.tools), flags: Object.keys(S.flags).filter(k => S.flags[k]), stars: Object.keys(S.stars), zone: G.world.current?.id, time: G.clock.text(), at: P().toArray().map(v => +v.toFixed(2)), err: G.errors.length }; },
  };
  if (typeof Element === 'undefined') return true;   // 在 sim.mjs 裡只有走路的部分用得上

  /* ═════════ 介面 ═════════ */
  class Fail extends Error { }
  const log = (...a) => (window.__say || console.log)(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')), S = () => G.state.S, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], shown = e => !!e && e.getClientRects().length > 0;
  /** 推進時間；每十分之一秒讓出一次，等在遊戲時鐘上的非同步流程才走得動 */
  const step = async s => { for (let t = 0; t < s - 1e-6; t += .1) { d.step(Math.min(.1, s - t)); for (let i = 0; i < 4; i++) await 0; } }, wait = sleep, key = async (c, t = .1) => { d.key(c); await step(t); };
  const ok = (v, what, more) => { if (!v) throw new Fail(what + (more === undefined ? '' : '　' + JSON.stringify(more))); }, ui = B.ui;
  /** 收起讀物、檢視；檢視時有「收下」就收下 */
  const settle = async () => { for (let i = 0; i < 8; i++) { const u = ui(); if (!u.top || u.talk || ['closeup', 'instrument', 'case', 'charge', 'report'].includes(u.top)) return; const b = u.top === 'inspect' && $('.inspect [data-act=take]'); if (b) { b.click(); d.step(.05); } else await key('Escape', .3); await step(.3); await wait(20); } };
  const leave = async () => { for (let i = 0; i < 6 && ui().top; i++) await key('Escape', .5); await step(.4); };
  const go = async (to, z) => { const r = await B.go(to); ok(r.ok, '走路：' + r.why, r.at); if (z) ok([].concat(z).includes(G.world.current?.id), '人在 ' + z, G.world.current?.id); };
  /** 走過去、對準、按 E，並把跳出來的東西看完收好（keep：留著） */
  const use = async (id, keep) => { const r = await B.use(id); ok(r.ok, `使用 ${id}：${r.why}`, [r.focus, r.at]); await step(.2); if (!keep) await settle(); }, open = async id => { const r = await B.open(id); ok(r.ok, r.why, [r.focus, r.at]); await settle(); };
  const button = async (re, sel = 'button') => { const b = $$(sel).find(b => shown(b) && !b.disabled && new RegExp(re).test((b.getAttribute('aria-label') || '') + b.textContent)); ok(b, '沒有按鈕 ' + re, $$(sel).filter(shown).map(b => b.textContent.trim()).slice(-12)); b.click(); await wait(60); await step(.1); }, click = async (sel, t = .1) => { const b = $(sel); ok(b && !b.disabled, '畫面上沒有 ' + sel); b.click(); await wait(20); await step(t); };

  /* ═════════ 手：送出與真滑鼠相同的指標事件 ═════════ */
  const M = { x: 0, y: 0, down: 0, cap: null }, EP = Element.prototype; EP.setPointerCapture = function () { M.cap = this; }; EP.releasePointerCapture = function () { if (M.cap === this) M.cap = null; }; EP.hasPointerCapture = function () { return M.cap === this; };
  const under = () => document.elementFromPoint(M.x, M.y) || document.body, fire = (t, more) => { const o = { bubbles: true, cancelable: true, composed: true, clientX: M.x, clientY: M.y, pointerId: 1, isPrimary: true, pointerType: 'mouse', button: t === 'move' ? -1 : 0, buttons: M.down, ...more }, e = M.cap || under(); e.dispatchEvent(new PointerEvent('pointer' + t, o)); e.dispatchEvent(new MouseEvent('mouse' + t, { ...o, button: Math.max(0, o.button) })); };
  const mouse = { move(x, y) { M.x = x; M.y = y; fire('move'); }, down() { M.down = 1; M.on = under(); fire('down'); }, up() { M.down = 0; fire('up'); M.cap = null; const e = under(); if (e === M.on) e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: M.x, clientY: M.y })); }, wheel(dy) { under().dispatchEvent(new WheelEvent('wheel', { deltaY: dy, clientX: M.x, clientY: M.y, bubbles: true, cancelable: true })); } };
  const hit = async (x, y, t = .15) => { mouse.move(x, y); d.step(.02); mouse.down(); mouse.up(); await step(t); }, lin = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]), arc = (c, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  const drag = async (pts, t = .02) => { mouse.move(...pts[0]); d.step(.03); mouse.down(); for (const p of pts.slice(1)) { mouse.move(...p); d.step(t); await 0; } mouse.up(); await step(.1); };
  /** 世界座標落在畫面哪裡 */
  const at3 = v => { G.scene.updateMatrixWorld(); G.camera.updateMatrixWorld(); const p = v.clone().project(G.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, parts = l => G.closeup.current?.parts.filter(p => String(typeof p.label === 'function' ? p.label(p) : p.label ?? '').includes(l) && (!p.enabled || p.enabled())) || [], obj = p => p.obj?.obj || p.obj || p.node?.obj;
  const part = (l, n = 0, bias) => { const p = B.part(l, n, bias); ok(!p.err, p.err); return p; }, tap = async (l, n = 0, t = .45) => { const p = part(l, n); await hit(p.x, p.y, t); }, roll = async (l, n, k, t = .06) => { const p = part(l, n); mouse.move(p.x, p.y); for (let i = 0; i < Math.abs(k); i++) { mouse.wheel(Math.sign(k) * 100); await step(t); } };
  const press = async (...a) => { for (const c of a) { const code = /^\d$/.test(c) ? 'Digit' + c : c, o = { code, key: /^\d$/.test(c) ? c : code.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true }, e = document.activeElement || document.body; e.dispatchEvent(new KeyboardEvent('keydown', o)); e.dispatchEvent(new KeyboardEvent('keyup', o)); await wait(15); await step(.12); } }, arrows = async (sel, val, dir, n = 60) => { $(sel).focus(); for (let i = 0; i < n && !val(); i++) { $(sel).dispatchEvent(new KeyboardEvent('keydown', { key: dir, code: dir, bubbles: true, cancelable: true })); await wait(8); } }, puz = k => S().puzzles[k];

  /* ═════════ 談話、工具、公事包 ═════════ */
  const say = r => { for (const t of r.text || []) log('    ' + t.slice(0, 80)); };
  /** 走過去談話。acts 為依序要做的事，最後一定離開 */
  const talk = async (id, acts, o = {}) => {
    if (!o.on) { const r = await B.meet(id); if (o.say) say(r); ok(r.ok, `找 ${id} 談話：${r.why}`); } log(`  〈${id}〉${G.clock.text()}　${G.world.current?.id}`);
    for (const a of acts) { ok(ui().talk, `${id} 提早結束談話，還沒 ${a.join(' ')}`); const r = await B.act(a, o.prefer); if (r.err) { await B.act(['leave']); throw new Fail(`${id}　${a.join(' ')}：${r.err} ${JSON.stringify(r.menu || r.ui || '')}`); } log(`   ▸ ${a.join(' ')}　${r.at || ''}`); if (o.say) say(r); }
    if (ui().talk) await B.act(['leave']); for (let i = 0; i < 20 && G.dialogue.active; i++) await step(.3); ok(!G.dialogue.active, '談話結束', ui()); await step(.6); await settle(); };
  const trace = async (id, tool) => { const r = await B.trace(id, tool); ok(r.ok, '痕跡 ' + id, r); await step(.5); await settle(); }, photo = async (node, at, look, fov) => { await go(node); d.walk(at[0], at[2], { near: .12, time: 6 }); const r = await B.photo(look, fov); await wait(100); await step(1); ok(r.near, '機位對上', r); };
  const bag = async () => { await key('Tab', .4); if (!$('.bag-cell')) await click('[data-tab=bag]'); }, combine = async (a, b) => { await bag(); await click('.bag-side [data-f=item]'); await click(`.bag-cell[data-k=item][data-id=${a}]`); await click('.bag-sheet [data-do=combine]'); await click(`.bag-cell[data-k=item][data-id=${b}]`); await wait(900); await step(.3); await leave(); };

  /* ═════════ 要做的事 ═════════
     T(標題, 做完該有的東西, 做法)。東西寫成「種類:名稱」：ev 證物、item 物品、tool 工具、flag 旗標、star 星票、claim 聽過的證詞、broken 改口、door 打開的門、quest 支線 */
  const list = B.tasks = [], T = (name, gives, run) => list.push({ name, gives: gives.split(' ').filter(Boolean), run }), scene = name => list.push({ scene: name });
  B.has = q => { const [k, v, n] = q.split(':'), s = S(); return !!{ ev: () => s.ev[v], item: () => s.items[v], tool: () => s.tools[v], flag: () => s.flags[v], star: () => s.stars[v], claim: () => s.claims[v], broken: () => s.claims[v]?.state === 'broken', door: () => G.interact.openables.get(v)?.amount > .5, quest: () => s.quests[v] && (s.quests[v].done || s.quests[v].stage >= +(n || 0)), solved: () => s.puzzles[v]?.done }[k](); };

  scene('序幕');
  list.push({ name: '收到一封信：按住空白鍵略過序幕', gives: ['ev:letter'], real: 'prologue' });

  scene('售票大廳');
  T('碎票：六片拖回原位，打票、翻面、收進證物袋', 'ev:ticket', async () => {
    await use('ticket', 1); await wait(800); const slot = i => { const b = $$('.sxd-piece').find(e => +e.dataset.piece === i).querySelector('.sxd-selection').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    for (let g = 0; g < 9; g++) { const o = puz('ticket')?.inst?.order; if (!o) { await drag(lin(slot(1), slot(2), 6)); await wait(450); continue; } const s = o.findIndex((v, i) => v !== i); if (s < 0) break; await hit(...slot(o[s])); await wait(80); await hit(...slot(s)); await wait(420); }
    for (let i = 0; i < 6 && !S().ev.ticket; i++) { const b = $$('.sxd-act').find(b => shown(b) && !b.hidden); b?.click(); await wait(1500); await step(.2); } await settle(); });
  T('售票亭：抽屜、銅牌', 'item:officekey item:coin', async () => { for (const i of ['lobby.officekey', 'lobby.coin1', 'lobby.coin2', 'lobby.plaque']) await use(i); });
  T('立鐘：鐘裡的修理牌、鐘面後的星票，再把慢了的鐘撥準', 'ev:clock3 star:clock', async () => {
    await open('clock.case'); await use('clock3'); await open('clock.face'); await step(1); await use('lobby.star.clock'); await use('clock', 1); await step(1.2);
    for (let i = 0; i < 14 && puz('clock').off; i++) { const o = parts('撥針')[0].obj, c = at3(obj({ obj: o }).localToWorld(V())), h = at3(obj({ obj: o }).localToWorld(V(0, .038, .02))), a = Math.atan2(h[1] - c[1], h[0] - c[0]), k = -puz('clock').off / 120 * Math.PI * 2, w = Math.max(-6, Math.min(6, k)); await drag(arc(c, Math.max(20, Math.hypot(h[0] - c[0], h[1] - c[1])), a, a + w, Math.ceil(Math.abs(w) * 8) + 2)); } ok(puz('clock').off === 0, '鐘走準了', puz('clock')); await leave(); });
  T('海報：從翹起的角往下撕', 'ev:poster', async () => { await use('poster', 1); await step(1); const a = B.local(0, -.245, .04, 0); await drag(lin([a.x, a.y], [a.x + 130, a.y + 190], 22), .04); await step(1.2); await settle(); await leave(); });
  T('寄物間：工具箱、失物簿', 'tool:uv tool:powder quest:brooch:0', async () => { await open('lobby.cloakgate'); for (const i of ['lobby.tool.uv', 'lobby.tool.powder', 'lobby.lostbook']) await use(i); });
  T('首映票背面的分機：從大廳撥 427，化妝間的門會開', 'ev:phone flag:dressingOpen', async () => { await use('phone.lobby', 1); await step(1); for (const k of '427') { await press(k); await step(2.2); } for (let i = 0; i < 80 && !ui().talk; i++) await step(.3); const r = await B.turn(); say(r); await step(2); await leave(); });
  T('趙子衡：晚報的「逃走的女主角」', 'ev:zhaophoto claim:zhao_moon claim:zhao_window claim:zhao_money', () => talk('zhao', [['ask', 'photo'], ['ask', 'where'], ['ask', 'gaomoney']], { say: 1 }));
  T('高啟明：他碰過片盒嗎', 'claim:gao_touch claim:gao_alibi claim:gao_director claim:gao_zhao', () => talk('gao', [['ask', 'touch'], ['ask', 'alibi'], ['ask', 'director'], ['ask', 'reporter']], { say: 1 }));

  scene('舞台');
  T('麥克風、杯子、絹花', 'ev:mic ev:glass star:flower', async () => { await go('stage.recorder', 'stage'); await use('stage.mic', 1); await key('KeyR', .8); await settle(); await use('stage.glass'); await use('stage.flower'); });
  T('錄音機：兩盤各放一遍，辨認三個聲音，再把波形疊起來', 'ev:tape', async () => {
    await use('recorder', 1); await step(1); for (const k of ['B', 'A']) { await tap('帶盒 ' + k, 0, 1.5).catch(() => { }); await tap('播放'); await step(14); }
    for (const [t, k] of [[4.6, '汽笛'], [6.6, '汽笛'], [8.9, '杯子摔碎']]) { const o = obj(parts('記錄紙')[0]); await hit(...at3(o.parent.localToWorld(V((40 + t / 12 * 944) / 1024 * .7 - .35, -.122, .012)))); await wait(150); await button(k); await wait(150); await step(.4); }
    await tap('疊合'); await wait(400); const val = k => +$(`.yjm-dial-${k} .yjm-turn`).getAttribute('aria-valuenow'); await arrows('.yjm-dial-speed .yjm-turn', () => val('speed') === 114, val('speed') < 114 ? 'ArrowRight' : 'ArrowLeft'); await arrows('.yjm-dial-shift .yjm-turn', () => val('shift') === -6, val('shift') < -6 ? 'ArrowRight' : 'ArrowLeft'); $('.yjm-compare').click(); await wait(7000); await step(.5); await settle(); await leave(); });
  T('陸川：那聲晚安是錄音', 'claim:lu_live claim:lu_horn claim:lu_door broken:lu_live ev:lu item:boothkey', () => talk('lu', [['ask', 'night'], ['ask', 'sound'], ['ask', 'door'], ['deny', 'lu_live', 'tape']], { say: 1 }));

  scene('放映間');
  T('剪接桌：把走廊影格排回順序', 'ev:film', async () => { await go('booth.table', 'booth'); await use('film', 1); await wait(500); for (let g = 0; g < 7; g++) { const s = puz('film').inst, bad = s.order.findIndex((v, i) => v !== i); if (bad < 0) break; $$('.yjm-slide')[bad].click(); await wait(40); $$('.yjm-slide')[s.order.indexOf(bad)].click(); await wait(80); } const s = puz('film').inst; for (let i = 0; i < 6; i++) if (s.flip[s.order[i]]) { $$('.yjm-rotate')[i].click(); await wait(60); } $('.yjm-project').click(); await wait(9000); await step(.5); await settle(); await leave(); });
  T('寄物單副聯：用鉛筆把壓痕塗出來', 'ev:receipt', async () => { await use('receipt', 1); await step(1); const o = obj(parts('空白')[0]), c = V(); o.geometry.computeBoundingBox(); o.geometry.boundingBox.getCenter(c); const p = (x, y) => at3(o.localToWorld(c.clone().add(V(x, y, 0)))), a = p(-.06, .1), b = p(.08, -.11); for (let r = 0; r < 3 && !puz('receipt')?.done; r++) { const L = []; for (let i = 0; i <= 22; i++) { const y = a[1] + (b[1] - a[1]) * i / 22; L.push(...(i % 2 ? lin([b[0], y], [a[0], y], 6) : lin([a[0], y], [b[0], y], 6))); } await drag(L, .017); } await step(1); await settle(); await leave(); });
  T('片盒上的紅封：撲粉、採下指紋', 'item:lifted', () => trace('booth.redseal', 'powder'));
  T('字紙簍裡的刀片', 'ev:razor', () => use('booth.razor'));
  T('放映窗縫裡的星票', 'star:window', async () => { await open('booth.shutter2'); await use('booth.star'); });
  T('寄物櫃乙 7：2202', 'flag:lockerOpened ev:white item:whitereel', async () => {
    await use('lockers.乙7', 1); await step(.8); const G4 = [2, 2, 0, 2], w = () => puz('lockers')?.w?.['乙7'], at = i => { const m = new THREE.Matrix4(), o = G.closeup.current.parts[0].obj; o.getMatrixAt(13 * 4 + i, m); return at3(V().setFromMatrixPosition(m.premultiply(o.matrixWorld))); }; mouse.move(...at(0)); mouse.wheel(100); await step(.2); for (let i = 0; i < 4; i++) for (let k = 0; k < 10 && w()[i] !== G4[i]; k++) { mouse.move(...at(i)); mouse.wheel(100); await step(.16); } ok(w().join('') === '2202', '號碼轉到 2202', w()); await key('KeyE', 2.5); await leave(); await use('locker.white'); });

  scene('經理室與監視器室');
  T('休息室的威士忌杯', 'item:glasscup', () => use('foyer.glasscup'));
  T('字紙簍裡的碎紙，黏回合約', 'ev:contract', async () => {
    await use('office.tornbits'); await use('contract.office', 1); await step(1); const C = (await import(new URL('src/puzzles/documents/contract.js', location.href))).pieces().map(p => p.c), all = () => G.closeup.current.parts.filter(p => p.label === '碎紙'), st = i => puz('contract').p?.[i] || [[-.27, .12, 2.1], [.25, .13, -1.05], [-.18, -.13, .8], [.3, -.03, 2.6], [-.29, -.04, -1.6], [.19, -.14, .55], [-.19, .06, -.5], [.27, .05, -2.4], [.18, .02, 1.5]][i], px = (x, y) => at3(obj(all()[0]).parent.localToWorld(V(x, y, .016)));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = st(i); if (s[3]) continue; const n = parts('碎紙').indexOf(all()[i]); if (n < 0 || B.part('碎紙', n).err) continue; const k = Math.round(-Math.atan2(Math.sin(s[2]), Math.cos(s[2])) / (Math.PI / 12)); if (k) await roll('碎紙', n, -k, .02); const f = part('碎紙', n), a = px(s[0], s[1]), b = px(...C[i]); await drag(lin([f.x, f.y], [f.x + b[0] - a[0], f.y + b[1] - a[1]], 8)); } await step(3); await settle(); await leave(); });
  T('菸灰缸裡的白封', 'ev:seal', () => use('office.seal'));
  T('監視器室的密碼鎖：戲院的電話 1928', 'door:cctv.door', async () => { await use('keypad:cctv', 1); await step(.5); for (const k of '1928') await tap(`「${k}」`, 0, .2); await tap('旋鈕'); await step(2.5); await leave(); });
  T('重放錄影：三次經過樓梯的人', 'ev:cctv', async () => {
    await use('cctv.desk', 1); await step(1); await tap('錄影重放', 0, 1); const T0 = 78600, T1 = 79920; ok(G.lights.circuit('cctv') !== false, '監視器有電'); await wait(50);
    for (const t of [78840, 78900, 79260]) { const r = $('.cc-track').getBoundingClientRect(); await hit(r.x + r.width * (t - T0) / (T1 - T0), r.y + r.height / 2, .1); await key('Space', 18); if (ui().top !== 'closeup') break; } await wait(100); await step(.3); await settle(); await leave(); });
  T('停電：到地下室把總開關扳回來', 'flag:blackoutFixed', async () => {
    for (let i = 0; i < 40 && !S().flags.blackout; i++) { if (i % 6 === 0) await go(i % 12 ? 'lobby.center' : 'hall.front'); await step(20); await wait(200); } ok(S().flags.blackout, '停電了', G.clock.text()); await use('circuit:main', 1); await step(1); const s = () => puz('circuit:main'), N = ['大廳', '走廊', '舞台', '後台', '監視器', '舊館饋線'], J = [1, 1, 0, 0, 0, 1];
    for (let i = 0; i < 6; i++) if (s().sw[i]) await tap(N[i] + '刀閘', 0, .3); for (const [i, n] of ['甲線總閘', '乙線總閘'].entries()) if (!s().main[i]) await tap(n, 0, .7); for (let i = 0; i < 6; i++) if (s().jack[i] !== J[i]) await tap(N[i] + '的插頭', 0, .6); for (let i = 0; i < 6; i++) if (!s().sw[i]) await tap(N[i] + '刀閘', 0, .9); await step(3); await leave(); });

  scene('化妝間、場記室、道具間');
  T('放熱水，用手鏡讀鏡子上的反字', 'ev:mirror', async () => { await go('dressing.center', 'dressing'); await use('dressing.hot'); await step(16); await use('dressing.fog', 1); await step(1); await tap('手鏡', 0, 1); for (const [x, y] of [[0, 0], [30, 0], [-30, 0], [0, -30], [0, 30], [0, 0]]) { if (S().ev.mirror) break; const p = part('手鏡'), q = B.mirrorText(); await drag(lin([p.x, p.y], [p.x + q[0] + x, p.y + q[1] + y], 14), .05); mouse.move(p.x + q[0] + x, p.y + q[1] + y); await step(1.6); } await settle(); await leave(); });
  T('星形音樂盒：聽一遍，再把兩段旋律彈回去', 'ev:box item:lens', async () => { await use('musicbox', 1); await step(1); await tap('發條', 0, 8); await press('5', '6', '5', '3', '4'); await step(9); await press('1', '4', '5', '6', '1', '7', '5'); await step(5); await settle(); await leave(); });
  T('旅行箱、珍珠、首飾盒、劇本', 'ev:plan star:pearls item:moonkey item:halfA', async () => { await use('dressing.plan'); await use('dressing.pearls'); await open('dressing.jewel'); await use('dressing.rosette'); await step(1); await use('dressing.moonkey'); await use('dressing.play'); await use('dressing.halfA'); });
  T('場記室：分鏡本、半張照片、鏡框', 'ev:script item:halfB item:frame', async () => { for (const i of ['script.storyboard', 'script.halfB', 'script.frame']) await use(i); });
  T('葉晴：她不是場記', 'claim:ye_clerk claim:ye_corridor claim:ye_away broken:ye_clerk ev:ye', () => talk('ye', [['ask', 'job'], ['ask', 'camera'], ['ask', 'away'], ['deny', 'ye_clerk', 'box']], { say: 1 }));
  T('後台鑰匙', 'item:propkey', async () => { await use('script.propkey', 1); await settle(); for (let i = 0; i < 12 && !ui().talk && !S().items.propkey; i++) await step(.25); if (ui().talk) { say(await B.turn(['月白請我來的'])); if (ui().talk) await B.act(['leave']); } await settle(); });
  T('公事包：鏡片裝回鏡框，兩個半張拼成一張', 'tool:magnifier item:oldphoto quest:ice:0', async () => { await combine('lens', 'frame'); await combine('halfA', 'halfB'); });
  T('兩張平面圖疊起來，走出暗道', 'ev:map', async () => {
    await bag(); await click('.bag-cell[data-k=ev][data-id=plan]'); await click('.bag-sheet [data-do=overlay]'); await wait(900); await button('倒轉'); await wait(900); const r = $('.gla-canvas').getBoundingClientRect(), k = r.width / 892, p = [r.x + r.width / 2, r.y + r.height / 2], s = puz('map').inst; await drag(lin(p, [p[0] - s.offsetX * k, p[1] - s.offsetY * k], 14)); await wait(1200);
    const W = [32, 33, 25, 26, 18, 19, 11, 12, 13, 21, 22, 14, 6, 7], D = { 1: 'ArrowRight', '-1': 'ArrowLeft', 8: 'ArrowDown', '-8': 'ArrowUp' }; $('.gla-canvas').focus(); for (let i = 1; i < W.length; i++) { $('.gla-canvas').dispatchEvent(new KeyboardEvent('keydown', { key: D[W[i] - W[i - 1]], code: D[W[i] - W[i - 1]], bubbles: true, cancelable: true })); await wait(40); } await wait(3000); await step(.5); await leave(); });
  T('道具間的圓形鐵盒', 'ev:cake', () => use('props.cake'));

  scene('地下與舊館');
  T('地下室：搖把、撬棍、保險絲', 'item:crank item:crowbar item:fuse', async () => { for (const i of ['base.crank', 'base.crowbar', 'base.fuse']) await use(i); });
  T('衣櫃後的窄道：低光照出腳印', 'ev:foot', async () => { for (const i of ['dressing.closet.doorL', 'dressing.closet.doorR', 'dressing.closet.clothes']) await open(i).catch(() => { }); await open('dressing.wardrobe'); await trace('passage.foot2', 'torch'); });
  T('舊館的保險絲', 'flag:oldwingPower', async () => { await open('fusebox:oldwing.lid'); await use('fusebox:oldwing', 1); await step(.6); const L = G.closeup.current.parts.map(p => String(typeof p.label === 'function' ? p.label(p) : p.label)), seat = L.find(l => /座|險絲/.test(l)), lever = L.find(l => /柄|閘/.test(l)); await tap(seat, 0, 1.2); if (!S().flags.oldwingPower) await tap(lever, 0, 1.2); await step(1); await leave(); });
  T('鏡廳：六面鏡子把光送到石像', 'door:mirror.gate', async () => {
    await use('beams.lamp'); await step(1); for (const [k, a] of Object.entries({ v0: 180, v2: 324, v4: 108, v1: 252, s: 150, m5: 258 })) { await use('beams.' + k, 1); await step(.7); const n = Math.round((((a - puz('beams').n[k]) % 360 + 540) % 360 - 180) / 6); mouse.move(480, 270); for (let i = 0; i < Math.abs(n); i++) { mouse.wheel(Math.sign(n) * 100); await step(.05); } ok(puz('beams').n[k] === a, '鏡子轉到位 ' + k, puz('beams').n[k]); await leave(); } if (!B.has('solved:beams')) { await use('beams.statue'); await step(3); } d.walk(P().x + 1.5, P().z + 1.5, { time: 2 }); await step(6); });
  T('北塔的沈月白：她考妳一題', 'flag:shenFound ev:shen claim:shen_alone', () => talk('shen', [['ask', 'quiz'], ['ask', 'alone']], { say: 1, prefer: ['還在下', '走回去'] }));
  T('大皮箱的三個號碼', 'ev:black item:blackreel', async () => { await use('trunk', 1); await step(.8); const L = G.closeup.current.parts.slice(0, 3).map(p => typeof p.label === 'function' ? p.label(p) : p.label); for (const [i, t] of [5, 8, 3].entries()) { const n = t - (puz('case')?.digits?.[i] ?? 0); if (n) await roll(L[i], 0, n); } await tap('銅扣', 0, 3); await tap('黑色片盤', 0, 1.5); await settle(); await leave(); });
  T('窗邊的舊紅傘', 'star:umbrella', () => use('tower.umbrella'));
  T('舊放映機：穿片、裝搖把、對焦，看白色那一卷的片尾', 'ev:credits', async () => {
    const st = () => puz('projector'); await use('projector', 1); await step(.6); await tap('片盤架', 0, 1.5); for (let i = 0; i < 6 && !st()?.reel; i++) { const b = $$('button').filter(b => shown(b) && b.textContent.includes('白色')).at(-1); b?.click(); await wait(200); await step(.6); } await step(2);
    const A = [[1.585, -.148], [1.33, -.1235], [1.12, -.2], [.9, -.1335], [.615, -.168]], at = p => at3(obj(G.closeup.current.parts[0]).parent.localToWorld(V(.1, p[0], p[1]))); for (let n = 0; n < 9 && (st()?.thread ?? 0) < 4; n++) { const f = part('片頭'); await drag(lin([f.x, f.y], at(A[(st().thread || 0) + 1]), 14), .03); await step(1); } ok(st().thread >= 4, '片子穿好了', st()); await step(1.5); await tap('方軸', 0, 1.5);
    for (let i = 0; i < 40 && Math.abs(st().focus - .63) > .03; i++) { $(st().focus < .63 ? '[data-act=fp]' : '[data-act=fm]').click(); await step(.05); } document.activeElement?.blur(); G.input.hold('jump', true); dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' })); for (let i = 0; i < 90 && !S().ev.credits; i++) await step(.5); dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ' })); G.input.hold('jump', false); await settle(); await leave(); });

  scene('銀星街');
  T('自己的事務所：錄音機、螢光劑、望遠鏡', 'tool:recorder tool:luminol tool:scope', async () => { for (const i of ['agency.recorder', 'agency.luminol', 'agency.scope']) await use(i); });
  T('指紋比對儀：紅封與威士忌杯', 'ev:print', async () => {
    await use('print.agency', 1); await step(.6); const s = () => puz('print'); for (let i = 0; i < 5 && !/高|杯/.test(G.closeup.current.layer.el.textContent); i++) await tap('參考指紋', 0, .6); const lens = obj(G.closeup.current.parts[1]), c = () => at3(lens.getWorldPosition(V())), R = at3(obj(G.closeup.current.parts[0]).localToWorld(V(.165, 0, 0)))[0] - c()[0];
    for (let r = 0; r < 4; r++) { for (let i = 0; i < 200 && Math.abs(s().ang) > 1.6; i++) { mouse.move(c()[0] + R, c()[1]); mouse.wheel(s().ang > 0 ? -100 : 100); d.step(.03); } for (const [u, v] of [[0, .7], [0, 0], [-.36, .3], [.32, .02], [-.12, -.42]]) await hit(...at3(lens.localToWorld(V(u * .139, v * .139, 0))), .3); await step(2.5); if (S().ev.print) break; await tap('參考指紋', 0, .6); } await settle(); await leave(); });
  T('藍月：江曼妮說她沒離開過', 'claim:man_inside', () => talk('man', [['ask', 'night']], { say: 1 }));
  T('江曼妮：她去過後台', 'broken:man_inside ev:man', () => talk('man', [['deny', 'man_inside', 'cake']], { say: 1 }));
  T('海燕旅社：櫃檯的鑰匙', 'item:key203', () => use('hotel1.key203'));
  T('203：床墊下的信封', 'ev:cash', () => use('room203.cash'));
  T('203 的窗口拍同一個角度：被雨棚擋住', 'ev:angle2f', () => photo('203.window', [21.6, 0, -12], [16.2, 1.6, -30], 50));
  T('屋頂西緣拍同一個角度', 'ev:angleroof', () => photo('hroof.edge', [21.45, 0, -9], [16.2, 1.6, -30], 50));
  T('趙子衡：窗口、月光、錢', 'broken:zhao_moon broken:zhao_window broken:zhao_money flag:zhaoBroke', () => talk('zhao', [['deny', 'zhao_moon', 'man'], ['deny', 'zhao_window', 'angle2f'], ['deny', 'zhao_money', 'cash']], { say: 1 }));
  T('203 暗房：未裁切的底片', 'ev:negative', () => use('room203.negative'));
  T('霧港分局：周維安', 'claim:zhou_norep flag:zhouTrust', () => talk('zhou', [['ask', 'rule'], ['ask', 'solid']], { say: 1 }));
  T('分局檔案室：總機紀錄', 'ev:calls', () => use('police.calls'));
  T('高公館：花盆下的鑰匙，畫後的保險箱', 'item:gaokey ev:order', async () => {
    await use('gaogarden.gaokey'); await open('gao2.painting'); await use('safe.gao', 1); await step(.8); const id = Object.keys(S().puzzles).find(k => /safe/.test(k)), s = () => puz(id), c = () => at3(obj(parts('轉盤')[0]).getWorldPosition(V())), turn = async n => { for (let i = 0; i < Math.abs(n); i++) { mouse.move(c()[0] + 50, c()[1]); mouse.wheel(n > 0 ? -100 : 100); d.step(.02); if (i % 20 === 0) await wait(1); } }, dir = async g => { await turn(g); }; const K = s().c, mod = x => ((x % 100) + 100) % 100;
    await dir(300 + mod(K[0] - s().d)); await dir(-(200 + mod(s().d - K[1])) + 0); await dir(mod(K[2] - s().d) || 100); ok(s().w.every((x, i) => Math.min(mod(x - K[i]), mod(K[i] - x)) <= 1.01), '三個輪片都對準', s()); await tap('把手', 0, 3); await settle(); await leave(); await use('gao2.order'); });
  T('高公館書房：渡輪船票、車鑰匙', 'ev:ferry item:trunkkey', async () => { await use('gao2.ferry'); await use('gao2.trunkkey'); });
  T('月白的公寓：書背裡的日記', 'ev:diary', async () => { for (const i of ['flat.dict', 'flat.spine', 'flat.diary']) if (G.interact.get(i)) await use(i).catch(e => log('   ' + e.message)); });
  T('港務小屋：汽笛只響過一次', 'ev:horn', () => use('harboroffice.log'));

  scene('回到戲院對質');
  T('寄物櫃把手上的血', 'ev:blood', async () => { for (let i = 0; i < 2 && G.lights.circuit('front') !== false && i < 1; i++) for (const t of [...G.interact.targets.values()].filter(t => /^booth\.sw/.test(t.id))) await use(t.id).catch(() => { }); await trace('locker.blood', 'luminol'); });
  T('高啟明：紅封上是他的指紋', 'broken:gao_touch ev:gao flag:gaoBroke', () => talk('gao', [['deny', 'gao_touch', 'print']], { say: 1 }));
  T('陸川：二十二點零一分的門', 'broken:lu_door', () => talk('lu', [['deny', 'lu_door', 'cctv']], { say: 1 }));
  T('葉晴：她離開過', 'broken:ye_away', () => talk('ye', [['deny', 'ye_away', 'diary']], { say: 1 }));
  T('沈月白：不是一個人', 'broken:shen_alone flag:shenTrust', () => talk('shen', [['deny', 'shen_alone', 'lu']], { say: 1 }));

  scene('推理板');
  const board = async () => { if (!$('.bd-bar')) await key('KeyQ', .5); }, pageOf = async p => { await board(); await click(`[data-do=page][data-page=${p}]`, .3); }, card = async (k, r) => { if (!S().board.cards.some(c => c.k === k && c.ref === r)) { await click(`[data-tk=${k}]`); await click(`.tr[data-r="${r}"]`, .2); } return S().board.cards.find(c => c.k === k && c.ref === r).id; };
  T('關係圖：把東西釘上去，拉起紅線', '', async () => {
    await pageOf('free'); for (const [a, b] of [[['who', 'gao'], ['ev', 'print']], [['ev', 'white'], ['ev', 'receipt']], [['ev', 'clock3'], ['ev', 'cctv']], [['who', 'ye'], ['ev', 'script']]]) { const x = await card(...a), y = await card(...b), n = S().board.links.length; await wait(300); await hit(...(() => { const r = $(`.cd[data-c="${x}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()); await click('[data-do=link]'); await wait(50); const r = $(`.cd[data-c="${y}"]`).getBoundingClientRect(); await hit(r.x + r.width / 2, r.y + r.height / 2); await wait(100); ok(S().board.links.length > n, '牽上紅線 ' + a[1] + '－' + b[1], S().board.links.length); } });
  T('假說：誰、怎麼做、為什麼、何時、何處、月亮為什麼消失', '', async () => {
    await pageOf('hypo'); for (const [q, v, e] of [['who', 'gao', 'print'], ['how', 'swap', 'film'], ['why', 'credit', 'credits'], ['when', 'b', 'clock3'], ['where', 'locker', 'receipt'], ['moon', 'stop', '']]) { await click(`[data-do=ask][data-q=${q}]`); await click(`[data-do=set][data-v=${v}]`); if (e) await click(`.tr[data-r=${e}]`); const h = S().board.hypo; ok(h[q] === v && (!e || h.proof[q].includes(e)), '假說 ' + q, [h[q], h.proof[q]]); } });

  scene('指認');
  /** 台上：讀完字幕，直到需要出示證物、做選擇或換到別的畫面 */
  const stage = async stop => { for (let i = 0; i < 900; i++) { const t = G.ui.top()?.id; if (stop.includes(t)) return t; ok(!G.errors.some(e => /finale/.test(e)), '沒有錯誤', G.errors); d.key('KeyE'); await step(.25); await wait(4); } throw new Fail('台上停住了 ' + JSON.stringify(ui())); };
  T('從推理板提出指控，走上舞台', 'flag:accused', async () => { await board(); await click('[data-do=accuse]', .5); if (G.ui.top()?.id === 'confirm') await click('[data-act=yes]', .5); ok(G.ui.top()?.id === 'charge', '指認書打開了', ui()); const on = $$('.charge [data-q][aria-pressed=true]').map(b => b.dataset.q + ':' + b.dataset.v); log('  指認書', on, '佐證', $$('.charge .chip').map(b => b.dataset.e)); ok(on.length === 6, '假說帶進了指認書', on); await click('[data-go]', .3); await click('[data-act=yes]', .3); });
  T('五道防線：每一句都用證物回他', '', async () => {
    let n = 0; for (;;) { const t = await stage(['pick', 'choose']); if (t === 'choose') break; const claim = $('.pick .pick-claim').textContent, pre = $$('.pick [data-e][aria-pressed=true]').map(b => b.dataset.e); let want = /監視器|大廳/.test(claim) ? 'clock3' : /導演/.test(claim) ? 'credits' : /寄/.test(claim) ? 'receipt' : /片盒|碰/.test(claim) ? 'print' : 'negative'; for (const e of pre) if (e !== want) $(`.pick [data-e=${e}]`).click(); if (!pre.includes(want)) $(`.pick [data-e=${want}]`).click(); log(`   ${$('.pick h2')?.textContent || ''}　${claim.slice(0, 40)}　已附 ${pre}　→ ${want}`); await click('.pick [data-act=ok]', .3); n++; } log('   用證物贏下', n, '輪'); });
  T('最後一場放映：公開', 'flag:solvedPublic', async () => { log('   ', $$('.choose button').map(b => b.textContent.trim())); await button('把原版放上去'); ok(await stage(['report']) === 'report', '走到結案報告', ui()); });
  T('結案報告：評價、推理、時間線、遺漏', '', async () => {
    const R = S().ending.report, txt = () => $('.rep-pane').innerText.replace(/\s+/g, ' '); log('  ', $('.rep-head').innerText.replace(/\s+/g, ' ')); ok(R.acc === 100, '推理正確率 100%', R.acc); for (const t of ['sum', 'qa', 'time', 'miss']) { await click(`.report [data-tab=${t}]`); log(`   ${t}：${txt().slice(0, 260)}`); } const rows = $$('.rep-time tr'); await click('.report [data-tab=time]'); ok($$('.rep-time tr').length > 20, '時間線', rows.length); log('   已查證', $$('.rep-time tr.known').length, '/', $$('.rep-time tr').length); ok(R.lost === 0, '五輪全勝', R); ok(R.score >= 78, '評價', R.score); });

  scene('回到指認之前');
  list.push({ name: '報告上的「回到指認之前」', gives: [], real: 'rewind' });
  const again = list.filter(t => /^(從推理板提出|五道防線)/.test(t.name || '')); for (const t of again) list.push({ ...t, name: '再一次：' + t.name });
  T('最後一場放映：先問葉晴', 'flag:solvedPrivate', async () => { await button('先問葉晴'); ok(await stage(['report']) === 'report', '走到結案報告', ui()); log('  ', $('.rep-head').innerText.replace(/\s+/g, ' ')); ok(['public', 'private'].every(e => G.state.meta.endings.includes(e)), '兩個結局都收進檔案', G.state.meta.endings); });
  T('收起報告，在清晨的霧港走走', '', async () => { await click('.report [data-act=walk]', 1); await wait(1500); await step(2); ok(!G.ui.stack.length && G.player.control !== false, '又能走動了', [ui(), G.player.control]); const a = P().clone(); d.hold('forward', 1.2); ok(P().distanceTo(a) > .5, '往前走得動', [a.toArray(), P().toArray(), G.world.current?.id]); });

  /** 做第 i 件事。回傳 null（做到了）或說明 */
  B.run = async i => { const t = list[i]; try { await t.run(); await step(.2); } catch (e) { return { why: e instanceof Fail ? e.message : e.stack, lack: t.gives.filter(q => !B.has(q)), ui: ui(), zone: G.world.current?.id, at: P().toArray().map(v => +v.toFixed(2)), time: G.clock.text(), err: G.errors.slice(-3) }; } const lack = t.gives.filter(q => !B.has(q)); return lack.length ? { why: '做完了，但是少了 ' + lack.join('、'), lack, ui: ui(), zone: G.world.current?.id, at: P().toArray().map(v => +v.toFixed(2)), time: G.clock.text(), err: G.errors.slice(-3) } : null; };
  /** 收拾場面，並補上沒有拿到的東西 */
  B.patch = async L => { try { G.dialogue.end?.(); G.closeup.current?.close(); G.ui.closeAll(); } catch (e) { log('    收拾時出錯', e.message); } await step(1); await wait(100); for (const q of L) { const [k, v, n] = q.split(':'), g = G.story; ({ ev: () => g.addEvidence(v, { silent: true }), item: () => g.giveItem(v, 1, { silent: true }), tool: () => g.giveTool(v, { silent: true }), flag: () => G.state.flag(v, true), star: () => g.addStar(v), claim: () => g.claim(v), broken: () => { g.claim(v); g.breakClaim(v, []); }, door: () => { const o = G.interact.openables.get(v); o.unlock?.(true); o.go(1); }, quest: () => g.quest(v, +(n || 0)), solved: () => { (S().puzzles[v] ||= {}).done = true; } })[k](); } await step(1); await settle(); };
  B.save = () => { G.ui.closeAll(); d.step(.2); G.state.save('auto'); return JSON.stringify(S()); };
  return true;
}

/* ═════════ 頁面外：會重新載入頁面的幾件事，與執行 ═════════ */
const REAL = {
  /** 標題畫面 → 開始調查 → 按住空白鍵略過序幕。略過之後一切要恢復原狀 */
  async prologue({ page, dev, log, shot, args, boot, must }) {
    const step = s => dev((d, s) => d.step(s), s); await dev(d => { d.G.ui.title(); d.step(.2); }); await page.waitForTimeout(300); if (args.shots) await shot('00-title'); await page.click('[data-act=new]'); await page.waitForTimeout(500); await step(.5); must(await dev(d => d.G.state.playing && d.G.prologue.active), '序幕開始');
    await page.keyboard.down('Space'); for (let i = 0; i < 14; i++) { await step(.05); await page.waitForTimeout(100); } await page.keyboard.up('Space');
    for (let i = 0; i < 40 && await dev(d => d.G.prologue.active); i++) { await step(.2); await page.waitForTimeout(120); const t = await dev(d => { const l = d.G.ui.top(); if (!l) return null; const s = l.el.innerText.replace(/\s+/g, ' ').slice(0, 60); d.key('Escape'); return s; }); if (t) log('  信：' + t); }
    must(!await dev(d => d.G.prologue.active), '序幕結束'); await page.waitForTimeout(1500); await step(1); await boot();
    const s = await dev(d => { const G = d.G; return { zone: G.world.current?.id, letter: !!G.state.S.ev.letter, sealed: !!G.interact.sealed, input: G.input.enabled, control: G.player.control, seat: !!G.player.seat, ui: G.ui.stack.map(l => l.id), names: G.scene.children.concat(G.world.root.children).map(o => o.name).filter(n => /^~(aud|env|pro)/.test(n)), time: G.clock.text(), view: !!G.view, main: G.story.quest('main') }; });
    must(s.zone === 'lobby' && s.letter && !s.sealed && s.input && s.control && !s.seat && !s.ui.length && !s.names.length && !s.view && s.main === 0, '略過序幕後恢復原狀', s); const t0 = await dev(d => d.G.state.S.time); await step(2); must(await dev((d, t) => d.G.state.S.time > t, t0), '時鐘在走');
  },
  /** 報告上的「回到指認之前」：頁面重新載入，回到提出指控的那一刻，證物都在，結局不在 */
  async rewind({ page, dev, log, boot, must, ready }) {
    const was = await dev(d => ({ ev: Object.keys(d.G.state.S.ev).length, t: d.G.state.S.time, top: d.G.ui.top()?.id })); must(was.top === 'report', '報告還開著', was); await Promise.all([page.waitForNavigation({ timeout: 200000 }), page.click('.report [data-act=pre]')]); await ready(); await dev(d => { d.G.begin(false); d.step(.5); }); await boot();
    const s = await dev(d => { const S = d.G.state.S; return { ev: Object.keys(S.ev).length, ending: S.ending, ended: !!S.flags.ended, accused: S.flags.accused, zone: d.G.world.current?.id, hypo: S.board?.hypo?.who, ui: d.G.ui.stack.map(l => l.id), endings: d.G.state.meta.endings, err: d.G.errors.slice(0, 3) }; }); log('  ', JSON.stringify(s)); must(s.ev === was.ev && !s.ending && !s.ended && s.hypo === 'gao' && !s.ui.length && s.endings.includes('public'), '回到指認之前', s);
  },
};

const slug = n => n.replace(/[\s/：:]/g, '_') + '.json';
module.exports = async ({ page, dev, shot, log, args }) => {
  const T0 = Date.now(), dir = args.ck && path.resolve(args.ck), must = (v, what, more) => { if (!v) throw new Error(what + (more === undefined ? '' : '　' + JSON.stringify(more))); log('  ✓', what); }; if (dir) fs.mkdirSync(dir, { recursive: true });
  const ready = () => page.waitForFunction('window.__ready'); await page.exposeFunction('__say', t => log(t));
  // 不繪圖就不必算模糊與陰影
  const boot = async () => { await page.evaluate('(' + install + ')(__dev)'); await page.addStyleTag({ content: '*{backdrop-filter:none!important;filter:none!important;box-shadow:none!important;text-shadow:none!important}' }); }; await boot();
  const list = await page.evaluate(() => __bot.tasks.map(({ name, gives, scene, real }) => ({ name, gives, scene, real }))), file = t => path.join(dir, slug(t.name)); if (dir) fs.writeFileSync(path.join(dir, 'names'), JSON.stringify(list.map(t => t.name || null)));
  if (args.list) { list.forEach((t, i) => log(t.scene ? '── ' + t.scene : `${i}　${t.name}　${t.gives.join(' ')}`)); return; }
  const at = n => { const i = /^\d+$/.test(n) ? +n : list.findIndex(t => t.name?.includes(n) || t.scene === n); if (!list[i]) throw new Error('沒有這件事：' + n); return i; }, prev = i => { while (--i >= 0) if (!list[i].scene) return i; return -1; };
  let from = 0; if (args.from !== undefined) from = at(String(args.from)); else if (dir) for (let i = list.length - 1; i >= 0; i--) if (list[i].name && fs.existsSync(file(list[i])) && list[i].name === fs.readFileSync(path.join(dir, 'last'), 'utf8')) { from = i + 1; break; } const to = args.to !== undefined ? at(String(args.to)) : list.length - 1, budget = +(args.budget || 1e9) * 1000, failed = [];
  if (prev(from) >= 0 && !await dev(d => d.G.state.S.flags.prologue)) { const S = fs.readFileSync(file(list[prev(from)]), 'utf8'); await dev(d => { d.G.leaving = true; }); await page.evaluate(S => { sessionStorage.setItem('ss3d.adopt', S); sessionStorage.setItem('ss3d.boot', 'adopt'); location.reload(); }, S).catch(() => { }); await page.waitForTimeout(500); await ready(); await dev(d => { d.G.begin(false); d.step(.5); }); await boot(); } else if (prev(from) >= 0) { await dev(d => { d.G.begin(false); d.step(.5); }); }
  for (let i = from; i <= to; i++) {
    const t = list[i]; if (t.scene) { log(`\n── ${t.scene}`); continue; } if (Date.now() - T0 > budget) { log(`時間到，下次從「${t.name}」接著玩`); break; } const t0 = Date.now(); log(` · ${i}　${t.name}`); let r = null;
    if (t.real) { try { await REAL[t.real]({ page, dev, log, shot, args, boot, must, ready }); } catch (e) { r = { why: e.stack, lack: [] }; } } else r = await page.evaluate(i => __bot.run(i), i); const s = await dev(d => ({ t: d.G.clock.text(), z: d.G.world.current?.id, e: Object.keys(d.G.state.S.ev).length, err: d.G.errors.length }));
    log(r ? '  ✗ ' + r.why : `  ✓ ${t.gives.join(' ')}`, `　${s.t}　${s.z}　證物 ${s.e}　${((Date.now() - t0) / 1000).toFixed(0)} 秒${s.err ? '　遊戲錯誤 ' + s.err : ''}`); if (r) { log('    ' + JSON.stringify({ ...r, why: undefined })); failed.push(t.name); if (args.shots) await shot('fail-' + i); if (!args.soft || t.real) break; await page.evaluate(L => __bot.patch(L), r.lack); }
    if (dir) { fs.writeFileSync(file(t), await page.evaluate(() => __bot.save())); fs.writeFileSync(path.join(dir, 'last'), t.name); }
  }
  if (failed.length) throw new Error('沒有做成：' + failed.join('、')); log('\n全部做到了');
};
/** 有存檔就直接從那裡開機，省一次重新載入 */
module.exports.boot = args => { try { const d = path.resolve(args.ck), names = JSON.parse(fs.readFileSync(path.join(d, 'names'), 'utf8')), last = names.indexOf(fs.readFileSync(path.join(d, 'last'), 'utf8')); let i = args.from === undefined ? last : (/^\d+$/.test(args.from) ? +args.from : names.findIndex(n => n?.includes(args.from))) - 1; while (i >= 0 && !names[i]) i--; return i < 0 ? null : fs.readFileSync(path.join(d, slug(names[i])), 'utf8'); } catch { return null; } };
module.exports.install = install;   // sim.mjs 也用得上：不開瀏覽器就能先試走一段
