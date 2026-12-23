// 從新遊戲一路玩到破案：略過序幕、走路、開門、翻東西、親手操作機關、問話、反駁、牽線、寫假說、指認、五輪對質、結局與報告。
// 每一步都驗收（證物、旗標、所在區域），任何一步不對就停下來並說明卡在哪裡。
//
//   timeout 595 node tools/play.cjs tools/walkthrough.cjs [--ck=目錄] [--from=章] [--to=章] [--shots]
//
// 全程約需數十分鐘，一次跑不完：給 --ck 就會在每一章結束時存檔，下次用 --from 接著玩。
// 走路、開門、對準都經過真的碰撞與準星；戲院、旅社、分局、公寓之間的街道以傳送帶過（walk.cjs 已逐段走過街道）。
const fs = require('fs'), path = require('path');
/** 舊圖上從衣櫃走到舊放映室的路（格號，每列 8 格） */
const MAZE = [32, 33, 25, 26, 18, 19, 11, 12, 13, 21, 22, 14, 6, 7];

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
      for (let i = 0; i < Q.length && i < 6000; i++) { const q = Q[i], [x, y, z] = q, n = N.find(n => Math.hypot(n.p.x - x, n.p.z - z) < .2 && Math.abs(n.p.y - y) < .5); if (n) { const way = []; for (let p = q; p; p = p[3]) way.unshift(p); for (let k = 0; k < way.length; k += 2) if (!d.walk(way[k][0], way[k][2], { near: .16, time: 3 }).ok) return null; return n; }
        for (const [a, b] of D4) { const nx = x + a * .2, nz = z + b * .2, g = G.physics.ray(V(nx, y + .5, nz), dn, 1, { predicate: pr }); if (!g || g.dist < .02) continue; const ny = y + .5 - g.dist, k = key(nx, ny, nz); if (seen.has(k)) continue; seen.add(k); let ok = true; for (const hh of [.45, 1.1]) for (const [u, v] of D4) if (G.physics.ray(V(nx, ny + hh, nz), V(u, 0, v), .25, { predicate: pr })) ok = false; if (ok) Q.push([nx, ny, nz, q]); } }
      return null; },
    async stand(t, o = {}) {
      const id = t.id, c = o.c || G.interact.center(t).clone(), look = o.aim || (() => aim(id)), best = o.dist || .95, key = (x, y, z) => Math.round(x * 5) + ',' + Math.round(z * 5) + ',' + Math.round(y / .4), s = P(), seen = new Map(), Q = [[s.x, s.y, s.z, null, 0]]; seen.set(key(...Q[0]), 1); const good = [], pts = o.c ? [o.c] : points(t), dn = V(0, -1, 0), pr = m => solid(m) && !m.node?.body?.isDynamic?.(), live = G.interact.live, any = o.c ? null : t;   // 與準星用同一種射線：第一個碰到的就是它才算看得見
      const sees = (a, p) => { const w = p.clone().sub(a), l = w.length(); if (l > t.range + (any ? .5 : 0)) return false; if (!any) return !G.physics.blocked(a, p, { slack: .06 }); const h = G.physics.ray(a, w.divideScalar(l), t.range, { mask: 0xffff, sensors: true, predicate: (m, c) => m.player ? false : m.target ? live(m.target) || !c.isSensor() : !c.isSensor() }); return h?.meta.target === t; };
      for (let i = 0; i < Q.length && i < 5000; i++) { const q = Q[i], [x, y, z, , n] = q, h = Math.hypot(x - c.x, z - c.z); if (h < t.range + .3) for (const e of [1.62, 1.02]) { const o = V(x, y + e, z); if (pts.some(p => sees(o, p))) { good.push([n + Math.abs(h - best) * (o.dist ? 20 : 6) + (e < 1.5 ? 8 : 0), q, e < 1.5]); break; } } if (good.length > 60) break;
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
      const near = [...G.nav.nodes.values()].filter(n => n.links.size && n.zone === t.zone).sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p)); if (Math.hypot(P().x - p.x, P().z - p.z) > 4 || G.world.current?.id !== t.zone) { const r = await B.go(near[0].id); if (!r.ok) return r; } const torch = tool === 'torch'; const r = await B.stand({ id, range: torch ? 2.7 : 1.7 }, { c: p.clone().addScaledVector(nn, .03), aim: look, dist: torch ? 1.9 : .7 }); if (!r.ok) return r;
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

  /* —— 談話、工具、公事包 —— */
  const say = r => { for (const t of r.text || []) log('    ' + t.slice(0, 90)); };
  /** 走過去談話。acts 為依序要做的事，最後一定離開 */
  const talk = async (id, acts, { prefer = [], meet = true } = {}) => {
    if (meet) { const r = await bot('meet', id); say(r); if (!r.ok) throw new Fail(`找 ${id} 談話：${r.why}`); } const S0 = await st(); log(`  〈${id}〉${S0.time}`);
    for (const a of [...acts, ['leave']]) { const u = await bot('ui'); if (!u.talk) { if (a[0] === 'leave') break; throw new Fail(`${id} 提早結束談話，還沒 ${a.join(' ')}`); } const r = await bot('act', a, prefer); if (r.err) { await bot('act', ['leave']); throw new Fail(`${id}　${a.join(' ')}：${r.err} ${JSON.stringify(r.menu || r.ui || '')}`); } log('   ▸', a.join(' ')); say(r); }
    must(!await dev(d => d.G.dialogue.active), '談話結束'); await step(.8); await settle(); };
  const star = async id => must((await st()).stars.includes(id), '星票 ' + id), claim = async (...ids) => { const s = await st(); for (const i of ids) must(s.claims.includes(i), '聽過 ' + i, s.claims); }, broke = async (...ids) => { const s = await st(); for (const i of ids) must(s.broken.includes(i), '改口 ' + i, s.broken); };
  const trace = async (id, tool) => { const r = await bot('trace', id, tool); if (!r.ok) throw new Fail(`痕跡 ${id}：${JSON.stringify(r)}`); log('  ✓ 痕跡', id); }, quest = async (id, n) => { const v = await dev((d, id) => d.G.story.quest(id), id); must(v >= n || v === true, `支線 ${id} ≥ ${n}`, v); };
  /** 公事包裡組合兩件物品 */
  const combine = async (a, b) => { await key('Tab', .4); await click('[data-tab=bag]').catch(() => { }); await click('.bag-side [data-f=item]'); await click(`.bag-cell[data-k=item][data-id=${a}]`); await click('.bag-sheet [data-do=combine]'); await click(`.bag-cell[data-k=item][data-id=${b}]`); await wait(900); await step(.3); for (let i = 0; i < 3 && (await bot('ui')).top; i++) await key('Escape', .4); };
  const press = async (...codes) => { for (const c of codes) { await page.keyboard.press(c); await wait(30); await step(.12); } };
  const button = async (re, sel = 'button') => { const p = await page.evaluate(([re, sel]) => { const b = [...document.querySelectorAll(sel)].find(b => b.offsetParent && !b.disabled && new RegExp(re).test((b.getAttribute('aria-label') || '') + b.textContent)); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [re, sel]); if (!p) throw new Fail('沒有按鈕 ' + re); await page.mouse.click(...p); await wait(60); };

  /* ═════════ 章節 ═════════ */
  const CH = [], T0 = Date.now(), chapter = (name, gives, f) => CH.push([name, f || gives, f ? gives : {}]); let failed = [];
  /** 章裡的一件事。--soft 時失敗了先記下來，繼續做下一件（除錯用） */
  const task = async (name, f) => { const t = Date.now(); log(' ·', name); try { await f(); } catch (e) { if (!args.soft) throw e; failed.push(name); log('  ✗ ' + (e instanceof Fail ? e.message : e.stack)); log('    ' + JSON.stringify(await bot('ui')) + JSON.stringify((await st()).at)); if (args.shots) await shot('fail-' + failed.length); await dev(d => { d.G.dialogue.end?.(); d.G.closeup.close?.(); d.G.ui.closeAll(); d.step(.6); }); await wait(200); } const s = (Date.now() - t) / 1000; if (s > 8) log(`   （${s.toFixed(0)} 秒）`); };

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

  chapter('售票大廳', { ev: ['ticket', 'clock3', 'poster', 'phone'], item: ['officekey', 'coin'], tool: ['uv', 'powder'], flag: ['dressingOpen'], star: ['clock'] }, async () => {
    await task('碎票：六片拖回原位，打票、翻面、收進證物袋', async () => {
      await use('ticket', { keep: true }); await wait(800); const C = [[258, 211], [478, 211], [704, 211], [258, 358], [478, 358], [704, 358]].map(([x, y]) => ({ x, y }));
      await pull(C[1], C[2], { n: 6, t: 0 }); await wait(700); for (let g = 0; g < 9; g++) { const o = (await puz('ticket')).inst.order, s = o.findIndex((p, i) => p !== i); if (s < 0) break; await pull(C[o.indexOf(s)], C[s], { n: 6, t: 0 }); await wait(700); }
      for (let i = 0; i < 3 && !(await st()).ev.includes('ticket'); i++) { await wait(1200); const b = await page.evaluate(() => { const b = [...document.querySelectorAll('.instrument button')].find(b => /打票|翻到|證物/.test(b.textContent)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); if (b) await page.mouse.click(b.x, b.y); }
      await wait(1200); await step(.5); await settle(); await evid('ticket'); });
    await task('售票亭的抽屜', async () => { for (const i of ['lobby.officekey', 'lobby.coin1', 'lobby.coin2']) await use(i); await item('officekey'); await item('coin'); await use('lobby.plaque'); });
    await task('立鐘：修理牌、鐘面後的星票，再把慢了的鐘撥準', async () => {
      await open('clock.case'); await use('clock3'); await evid('clock3'); await open('clock.face'); await step(1); await use('lobby.star.clock'); await star('clock');
      await use('clock', { keep: true }); await step(1.2); for (let i = 0; i < 14; i++) { const o = (await puz('clock')).off; if (!o) break; await spin('撥針搖把', -o / 120 * Math.PI * 2); } must((await puz('clock')).off === 0, '鐘走準了', await puz('clock')); await leave(); });
    await task('海報：從翹起的角往下撕', async () => { await use('poster', { keep: true }); await step(1); const a = await bot('local', 0, -.245, .04, 0); await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 20; i++) { await page.mouse.move(a.x + i * 6, a.y + i * 9); await step(.03); } await step(1); await page.mouse.up(); await step(.5); await settle(); await leave(); await evid('poster'); });
    await task('寄物間：工具箱、失物簿', async () => { await open('lobby.cloakgate'); await use('lobby.tool.uv'); await use('lobby.tool.powder'); await use('lobby.lostbook'); await quest('brooch', 0); });
    // 首映票背面寫著後台分機 427：從大廳的電話撥過去，化妝間的門會開
    await task('撥 427', async () => { await use('phone.lobby', { keep: true }); await step(1); for (const k of '427') { await page.keyboard.press(k); await step(2.2); } for (let i = 0; i < 60 && !(await bot('ui')).talk; i++) await step(.4); say(await bot('turn')); await step(1.5); await leave(); await evid('phone'); await flag('dressingOpen'); });
  });

  chapter('舞台', { ev: ['mic', 'glass', 'tape', 'lu'], item: ['boothkey'], broken: ['lu_live'], star: ['flower'] }, async () => {
    await task('麥克風、杯子、絹花', async () => { await go('stage.recorder', 'stage'); await use('stage.mic', { keep: true }); await key('KeyR', .8); await settle(); await evid('mic'); await use('stage.glass'); await evid('glass'); await use('stage.flower'); await star('flower'); });
    await task('錄音機：兩盤各放一遍，辨認三個聲音，再把波形疊起來', async () => {
      await use('recorder', { keep: true }); await step(1); await tap('播放'); await step(14); await tap('帶盒 A　下午彩排', { t: 1.5 }); await tap('播放'); await step(13.5);
      for (const [t, k] of [[4.6, '汽笛'], [6.6, '汽笛'], [8.9, '杯子摔碎']]) { const p = await bot('spot', '記錄紙', (40 + t / 12 * 944) / 1024 * .7 - .35, .02, 0); await page.mouse.click(p.x, p.y); await wait(300); await button(k); await wait(300); await step(.4); }
      await tap('疊合比對'); await wait(700); const S = () => puz('tape'), B = await page.evaluate(() => [...document.querySelectorAll('.instrument button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), l: b.getAttribute('aria-label') || '', x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).filter(b => /^[−+－＋-]$/.test(b.t) || /增|減|加|慢|快|早|晚/.test(b.l)));
      for (const b of B) { const a = (await S()).inst; await page.mouse.click(b.x, b.y); await wait(40); const z = (await S()).inst; b.d = [z.speed - a.speed, z.shift - a.shift]; } for (let i = 0; i < 60; i++) { const s = (await S()).inst, k = s.speed !== 114 ? 0 : 1, w = k ? -6 - s.shift : 114 - s.speed; if (!w) break; const b = B.find(b => Math.sign(b.d[k]) === Math.sign(w) && b.d[k]); await page.mouse.click(b.x, b.y); await wait(25); }
      await button('疊合比對', '.instrument button'); await wait(8500); await step(.5); await leave(); await evid('tape'); });
    await task('陸川：那聲晚安是錄音', async () => { await talk('lu', [['ask', 'night'], ['ask', 'sound'], ['ask', 'door'], ['deny', 'lu_live', 'tape']]); await claim('lu_live', 'lu_horn', 'lu_door'); await broke('lu_live'); await evid('lu'); await item('boothkey'); });
  });

  chapter('化妝間與場記室', { ev: ['mirror', 'box', 'plan', 'script', 'ye', 'map', 'cake'], item: ['moonkey', 'propkey', 'oldphoto'], tool: ['magnifier'], broken: ['ye_clerk'], star: ['pearls'] }, async () => {
    await task('放熱水，用手鏡讀鏡子上的反字', async () => { await go('dressing.center', 'dressing'); await use('dressing.hot'); await step(11); await use('dressing.fog', { keep: true }); await step(1); await tap('手鏡', { t: 1 }); for (let i = 0; i < 3 && !(await st()).ev.includes('mirror'); i++) { const p = await part('手鏡'), q = await bot('mirrorText'); await pull(p, { x: p.x + q[0], y: p.y + q[1] }, { n: 14, t: .05 }); await step(2); } await leave(); await evid('mirror'); });
    await task('星形音樂盒：聽一遍，再把兩段旋律彈回去', async () => { await use('musicbox', { keep: true }); await step(1); await tap('發條', { t: 6.5 }); await press('5', '6', '5', '3', '4'); await step(9); await press('1', '4', '5', '6', '1', '7', '5'); await step(3.5); await leave(); await settle(); await evid('box'); await item('lens'); });
    await task('旅行箱、珍珠、首飾盒、劇本', async () => { await use('dressing.plan'); await evid('plan'); await use('dressing.pearls'); await star('pearls'); await open('dressing.jewel'); await use('dressing.rosette'); await step(1); await use('dressing.moonkey'); await item('moonkey'); await use('dressing.play'); await use('dressing.halfA'); await item('halfA'); });
    await task('場記室：分鏡本、半張照片、鏡框', async () => { await use('script.storyboard'); await evid('script'); await use('script.halfB'); await item('halfB'); await use('script.frame'); await item('frame'); });
    await task('葉晴：她不是場記', async () => { await talk('ye', [['ask', 'job'], ['ask', 'camera'], ['ask', 'away'], ['deny', 'ye_clerk', 'box']]); await claim('ye_clerk', 'ye_corridor', 'ye_away'); await broke('ye_clerk'); await evid('ye'); });
    await task('當著她的面拿後台鑰匙', async () => { await use('script.propkey', { keep: true }); await wait(100); await settle(); for (let i = 0; i < 10 && !(await bot('ui')).talk; i++) await step(.2); if ((await bot('ui')).talk) say(await bot('turn', ['月白請我來的'])); await settle(); await item('propkey'); });
    await task('公事包：組合放大鏡與舊照片', async () => { await combine('lens', 'frame'); must((await st()).tools.includes('magnifier'), '鏡片＋鏡框＝放大鏡'); await combine('halfA', 'halfB'); await item('oldphoto'); await quest('ice', 0); });
    await task('兩張平面圖疊起來，走出暗道', async () => {
      await key('Tab', .4); await click('[data-tab=bag]'); await click('.bag-cell[data-k=ev][data-id=plan]'); await click('.bag-sheet [data-do=overlay]'); await wait(900); await button('倒轉'); await wait(900); const c = await page.evaluate(() => { const r = document.querySelector('.gla-canvas').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }), k = c[2] / 892, p = [c[0] + c[2] / 2, c[1] + c[3] / 2], s = (await puz('map')).inst; await page.mouse.move(...p); await page.mouse.down(); await page.mouse.move(p[0] - s.offsetX * k, p[1] - s.offsetY * k, { steps: 14 }); await wait(100); await page.mouse.up(); await wait(1200);
      await page.focus('.gla-canvas'); const D = { 1: 'ArrowRight', '-1': 'ArrowLeft', 8: 'ArrowDown', '-8': 'ArrowUp' }; for (let i = 1; i < MAZE.length; i++) { await page.keyboard.press(D[MAZE[i] - MAZE[i - 1]]); await wait(30); } await wait(3000); await step(.5); for (let i = 0; i < 4 && (await bot('ui')).top; i++) await key('Escape', .4); await evid('map'); });
    await task('道具間的蛋糕', async () => { await use('props.cake'); await evid('cake'); });
  });

  /* ═════════ 執行 ═════════ */
  const dir = args.ck && path.resolve(args.ck); if (dir) fs.mkdirSync(dir, { recursive: true });
  const at = n => { const i = CH.findIndex(([k], j) => k === n || String(j) === n); if (n && i < 0) throw new Error('沒有這一章：' + n + '　' + CH.map(c => c[0]).join('、')); return i; };
  const from = args.from ? at(args.from) : 0, to = args.to ? at(args.to) : CH.length - 1; const ready = async () => { await page.evaluate('(' + install + ')(__dev)'); await page.addStyleTag({ content: '*{backdrop-filter:none!important;filter:none!important;box-shadow:none!important;text-shadow:none!important}' }); await page.evaluate(() => { G.warm.update = () => { }; }); }; await ready();   // 不繪圖，貼圖也就不必預熱
  if (from) { const S = fs.readFileSync(path.join(dir, `${from - 1}.json`), 'utf8'); await dev((d, S) => { d.G.state.adopt(JSON.parse(S)); d.G.leaving = true; }, S); await page.evaluate(S => { sessionStorage.setItem('ss3d.adopt', S); sessionStorage.setItem('ss3d.boot', 'adopt'); G.leaving = true; }, S); await page.goto(page.url().replace('&fresh', '')); await page.waitForFunction('window.__ready'); await ready(); await dev(d => { d.G.begin(false); d.step(.5); }); }
  const budget = +(args.budget || 1e9) * 1000;   // 排隊的時間不算在內；快到時限就停在章與章之間，下次接著跑
  for (let i = from; i <= to; i++) {
    if (Date.now() - T0 > budget) { log(`時間到，下次從第 ${i} 章接著跑`); break; } const [name, f, gives] = CH[i], t0 = Date.now(), n0 = failed.length; log(`\n── ${i}　${name}`);
    try { await f(); } catch (e) { const s = await st().catch(() => null); log('  ✗ ' + (e instanceof Fail ? e.message : e.stack)); log('  ' + JSON.stringify(s)); log('  ' + JSON.stringify(await bot('ui').catch(() => null)) + ' ' + JSON.stringify(await dev(d => d.G.errors.slice(-3)))); if (args.shots) await shot('fail-' + i); throw new Error(`卡在第 ${i} 章「${name}」`); }
    let s = await st(); const lack = Object.entries({ ev: s.ev, item: Object.keys(s.items), tool: s.tools, flag: s.flags, star: s.stars, broken: s.broken }).map(([k, a]) => [k, (gives[k] || []).filter(x => !a.includes(x))]).filter(([, a]) => a.length);
    if (lack.length) { if (!args.soft) throw new Error(`第 ${i} 章「${name}」少了 ${JSON.stringify(lack)}`); log('  補上', JSON.stringify(lack)); await dev((d, L) => { const g = d.G.story; for (const [k, a] of L) for (const x of a) ({ ev: () => g.addEvidence(x, { silent: true }), item: () => g.giveItem(x, 1, { silent: true }), tool: () => g.giveTool(x, { silent: true }), flag: () => d.G.state.flag(x, true), star: () => g.addStar?.(x) ?? g.star?.(x), broken: () => { g.claim(x); g.breakClaim(x, []); } })[k](); d.step(.5); }, lack); await settle(); s = await st(); }
    log(`  ${((Date.now() - t0) / 1000).toFixed(0)} 秒　${s.time}　證物 ${s.ev.length}　星票 ${s.stars.length}${s.err ? '　遊戲錯誤 ' + s.err : ''}`);
    if (dir) fs.writeFileSync(path.join(dir, i + '.json'), await dev(d => { const G = d.G; G.ui.closeAll(); d.step(.2); G.state.save('auto'); return JSON.stringify(G.state.S); }));
  }
  if (failed.length) throw new Error('沒有做成：' + failed.join('、'));
};
module.exports.install = install;   // sim.mjs 也用得上：不開瀏覽器就能先試走一段
