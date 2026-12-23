// 動態事件：停電、樓上的腳步、突然回家的屋主、搬走證物的人、跟蹤者、匿名電話、封口費與天亮的渡輪。
// 每個事件都讀寫 G.state.S.events[id]，錯過也不會讓案子卡住：重要證物一律有別的取得方式。
import * as THREE from 'three';
import { G, clamp, damp } from '../core/g.js';
import { fmt, PEOPLE } from '../story/data.js';
import { cineActive } from '../story/cine.js';
import { ZONES } from '../world/layout.js';

const T = (h, m = 0) => h * 3600 + m * 60, THEATRE = '銀星大戲院', v = new THREE.Vector3();
const HOUSE = ['gao1', 'gao2'], OLD = ['oldhall', 'mirrorhall', 'tower', 'passage', 'tunnelB'], MAINS = ['front', 'hall', 'stage', 'back', 'cctv'];

export function makeEvents() {
  const rt = {}, st = id => (G.state.S.events[id] ||= {}), f = (id, x) => G.state.flag(id, x), has = id => G.story.has(id), now = () => G.state.S.time, here = () => G.world.current?.id, isIn = (...z) => z.includes(here()), npc = id => G.npcs.get?.(id) || null, inTheatre = () => ZONES[here()]?.group === THEATRE;   // 區域物件自己的 group 是場景節點，地名要查 ZONES
  const say = (t, who, s) => G.ui.caption(t, s, who), note = (t, src = '現場', id) => G.story.note(t, { src, id, kind: 'event' }), once = id => { const e = st('once'); if (e[id]) return false; e[id] = now(); G.state.touch(); return true; };
  const idle = () => !G.ui.blocking() && !G.dialogue.active && !G.closeup.active && !G.view && !G.finale.active && !G.prologue.active && !G.player.tween && G.player.control;
  const dist = (n, p = G.player.pos) => n?.pos ? Math.hypot(n.pos.x - p.x, n.pos.z - p.z) + Math.abs(n.pos.y - p.y) * 1.5 : 999;
  const eye = () => G.player.eyePos(), hidden = () => !!G.player.hidden;
  const caughtBy = (id, r = 9) => { const n = npc(id); return !!n && !hidden() && dist(n) < r && (G.npcs.sees?.(id, eye()) || dist(n) < 1.7); };
  let tens = 0, amb = 20, hour = -1, tick = 0;

  /** 長事件：逐秒推進的階段機。每階段 { enter(r), tick(r, dt), max }，tick 回傳 true 進入下一階段 */
  const running = new Map();
  function run(id, stages, { tension = .5, onEnd } = {}) { const r = { id, i: -1, t: 0, stages, tension, data: {}, stop() { running.delete(id); } }; r.next = to => { r.i = to ?? r.i + 1; r.t = 0; const s = stages[r.i]; if (!s) { running.delete(id); onEnd?.(r); return; } s.enter?.(r); }; running.set(id, r); r.next(); return r; }

  /* ───────── 停電 ───────── */
  function blackoutOn(quiet) { for (const c of MAINS) G.lights.circuit(c, false); if (quiet) return; }
  function restore(who) { if (f('blackoutFixed')) return; for (const c of MAINS) G.lights.circuit(c, true); f('blackoutFixed', true); G.audio.sfx?.('breaker', { vol: .5 }); if (who === 'lu') { say('燈回來了。有人在地下室扳回了總開關。'); note('停電二十多分鐘後，陸川在配電室把總開關扳了回去。', '戲院'); } running.get('blackout')?.stop(); G.npcs.release?.('lu'); }
  G.bus.on('flag:blackoutFixed', () => { running.get('blackout')?.stop(); G.npcs.release?.('lu'); });
  G.bus.on('solve', ({ id }) => { if (id === 'circuit' || id === 'main') f('blackoutFixed', true); });

  /* ───────── 事件表 ───────── */
  const DEFS = {
    blackout: {
      when: () => now() > T(22, 46) && now() < T(28) && inTheatre() && isIn('foyer', 'hall', 'corrW', 'corrE', 'backstage', 'stage', 'lobby') && idle() && (Object.keys(G.state.S.ev).length >= 4 || now() > T(23, 10)),
      fire() {
        G.weather.lightning(); setTimeout(() => { G.audio.sfx?.('breaker', { vol: .9 }); blackoutOn(); f('blackout', true); G.lights.torchFlicker = .5; say('停電了。整棟樓一起安靜下來。'); note('雷打下來，戲院停電了。監視器和放映機都停了。配電室在地下。', '戲院'); G.ui.tip('dark', '按 <b>F</b> 打開手電筒。有些東西，暗了才看得見。'); }, 700);
        const t0 = now(); run('blackout', [{ enter() { G.npcs.say?.('lu', '又跳電……', 3); }, tick: r => now() > t0 + 420 }, { enter() { G.npcs.override?.('lu', { at: 'electric.panel', activity: '在配電室檢查開關', until: t0 + 3600 }); }, tick: () => now() > t0 + 1560 }, { enter() { restore('lu'); }, tick: () => true }], { tension: .28 });
      },
    },
    /* 高啟明把原版搬到車上。玩家若在場，他會裝沒事離開，晚一點再來 */
    movereel: {
      when: () => { const e = st('movereel'); return !e.done && !f('lockerOpened') && !has('white') && !f('reelMoved') && !running.has('movereel') && !f('gaoGone') && now() > (e.retry || 0) && now() < T(29, 20) && ((f('gaoAlert') && now() > T(24, 20)) || now() > T(26, 30)) && !G.dialogue.active && !running.has('homecoming'); }, repeat: true,
      fire() {
        const e = st('movereel'); let shown = false;
        run('movereel', [
          { max: 150, enter(r) { G.npcs.override?.('gao', { at: 'booth.locker', activity: '上樓', until: now() + 3000 }); G.npcs.goto?.('gao', 'booth.locker', { then: () => { r.data.there = true; } }); }, tick(r) { if (isIn('lobby', 'hall') && !shown && r.t > 4) { shown = true; G.audio.sfx?.('footupstairs', { at: [6, 7.4, -16], vol: 1 }); say('樓上有腳步聲。放映間的方向。'); } const n = npc('gao'); if (n && isIn('booth') && (n.zone?.id || n.zone) === 'booth' && caughtBy('gao', 11)) r.data.seen = true; /* 進門時看見的人，走到櫃子前也不會忘 */ if (r.data.there && r.t > 2) return true; } },
          { max: 14, enter(r) { const n = npc('gao'); if (r.data.seen || (n && dist(n) < 11 && isIn('booth', 'foyer', 'catwalk') && caughtBy('gao', 11))) { r.data.abort = true; G.npcs.lookAt?.('gao', eye()); G.npcs.say?.('gao', '……我來看看機器。停了一晚，怕它受潮。', 4); note('高啟明獨自走進放映間，看見我就轉身走了。他站的位置，離寄物櫃很近。', '放映間'); f('gaoSeenAtLocker', true); G.npcs.remember?.('gao', 'sawAtLocker'); } else { G.audio.sfx?.('unlock', { at: [11.4, 5.6, -14.8], vol: .8 }); } }, tick: r => r.t > (r.data.abort ? 3 : 9) },
          { max: 240, enter(r) { if (r.data.abort) { e.retry = now() + 1500; G.npcs.release?.('gao'); r.stop(); return; } f('reelMoved', true); G.npcs.hold?.('gao', 'reel_white'); G.npcs.override?.('gao', { at: 'lot.car', activity: '往停車場', until: now() + 3000, hold: 'reel_white' }); G.npcs.goto?.('gao', 'lot.car', { then: () => { r.data.car = true; } }); }, tick(r) { const n = npc('gao'); if (n && !f('gaoSeenReel') && dist(n) < 16 && G.world.isVisible(n.zone?.id || n.zone) && !G.physics.blocked(eye(), v.copy(n.pos).setY(n.pos.y + 1.2), { slack: .4 })) { v.sub(eye()).normalize(); if (v.dot(G.player.ray.dir) > .8) { f('gaoSeenReel', true); say('高啟明抱著一只白色的片盤，走得很快。'); note(`${fmt(now())}，高啟明抱著一只白色片盤離開戲院，往停車場的方向走。`, '跟蹤'); } } if (f('gaoSeenReel') && caughtBy('gao', 7) && !r.data.saw) { r.data.saw = true; G.npcs.say?.('gao', '跟著我做什麼？', 3); f('gaoAlert', true); } return r.data.car; } },
          { max: 8, enter() { G.audio.sfx?.('cardoor', { at: [48, 1, -20], vol: 1, range: 60 }); G.npcs.hold?.('gao', null); }, tick: r => r.t > 5 },
        ], { tension: .45, onEnd() { e.done = now(); f('reelMoved', true); G.npcs.hold?.('gao', null); G.npcs.release?.('gao'); } });
      },
    },
    /* 屋主突然回家 */
    homecoming: {
      when: () => isIn(...HOUSE) && (rt.house || 0) > 70 && now() > T(22, 50) && now() < T(29, 20) && idle() && !running.has('movereel') && npc('gao') && !HOUSE.includes(npc('gao').zone?.id || npc('gao').zone) && !st('homecoming').fired,
      fire() {
        const e = st('homecoming');
        run('homecoming', [
          { max: 13, enter(r) { G.audio.sfx?.('engine', { at: [42, .8, 4], vol: 1, range: 60 }); setTimeout(() => running.get('homecoming') === r && G.audio.sfx?.('cardoor', { at: [42, .8, 4], vol: 1, range: 40 }), 5200); setTimeout(() => running.get('homecoming') === r && G.audio.sfx?.('unlock', { at: [42, 1, 7], vol: .7, range: 30 }), 9000); say('車燈掃過窗簾。有人回來了。'); G.ui.tip('hide', '躲起來，或從別的門離開。蹲下、關掉手電筒，比較不容易被發現。'); }, tick: r => r.t > 11 },
          { max: 34, enter(r) { G.npcs.place?.('gao', isIn(...HOUSE) ? 'gao.garden' : isIn('gaogarden') ? 'street.gao' : 'street.lot'); G.npcs.override?.('gao', { at: 'gao.living', activity: '回家', until: now() + 2400 }); G.audio.sfx?.('unlock', { at: [42, 1, 11] }); G.npcs.goto?.('gao', 'gao.living', { then: () => { r.data.a = 1; } }); }, tick: r => check(r) || r.data.a },
          { max: 40, enter(r) { G.npcs.say?.('gao', G.lights.circuit('gao1.living') || ![0, false].includes(G.state.S.obj['gao1.tlamp']) ? '……燈怎麼沒關。' : '……誰把燈關了。', 3); G.npcs.override?.('gao', { at: 'gao2.study', activity: '上樓', until: now() + 2400 }); G.npcs.goto?.('gao', 'gao2.study', { then: () => { r.data.b = 1; } }); }, tick: r => check(r) || r.data.b },
          { max: 26, enter() { G.audio.sfx?.('drawer', { at: [45, 4.3, 15] }); if (!has('ferry')) f('ferryTaken', true); G.npcs.say?.('gao', `六點半……再${'零一兩三四五六七八'[clamp(Math.round((T(30, 30) - now()) / 3600), 1, 8)]}個鐘頭。`, 4); }, tick: r => check(r) || r.t > 22 },
          { max: 50, enter(r) { G.npcs.goto?.('gao', 'street.gao', { then: () => { r.data.c = 1; } }); }, tick: r => check(r) || r.data.c },
          { max: 6, enter(r) { G.audio.sfx?.('carstart', { at: [42, .8, 4], range: 60 }); if (isIn(...HOUSE, 'gaogarden')) say('車子開遠了。'); if (!e.caught && r.data.near) note('高啟明中途回了一趟家。沒開燈，直接上樓進書房，幾分鐘後又走了。', '高公館'); }, tick: r => r.t > 3 },
        ], { tension: .78, onEnd() { e.done = now(); G.npcs.release?.('gao'); } });
        function check(r) { if (r.i > 1 && isIn(...HOUSE)) r.data.near = 1; if (!isIn(...HOUSE, 'gaogarden') || r.data.caught || r.t < 1.2) return false; if (!caughtBy('gao', isIn(...HOUSE) ? 7.5 : 5)) return false; r.data.caught = true; e.caught = now(); caughtHome(r); return false; }
      },
    },
    /* 跟蹤者 */
    tail: {
      when: () => (G.story.heard('zhao_window') || has('zhaophoto')) && !f('zhaoBroke') && now() > T(23, 25) && now() < T(29) && isIn('street', 'eastlane', 'linklane', 'parking', 'plaza') && (rt.out || 0) > 22 && idle() && G.player.speed > .8 && npc('zhao') && dist(npc('zhao')) > 14,
      fire() {
        const n0 = G.player.pos.clone();
        run('tail', [
          { max: 7, enter(r) { r.data.t = 0; }, tick(r) { if (r.t > 2.5 && !r.data.a) { r.data.a = 1; say('身後的腳步聲，跟我停在同一拍。'); } if (r.t > r.data.t) { r.data.t += 1.1; G.audio.footstep?.('wet', .8, v.copy(n0)); } return r.t > 6 && isIn('street', 'eastlane', 'linklane', 'parking', 'plaza'); } },
          { max: 48, enter() { const d = G.player.dir(), q = v.copy(G.player.pos).addScaledVector(d, -13).setY(0); let best = null, bd = 1e9; for (const n of G.nav.nodes.values()) { if (n.p.y > .5 || !['street', 'eastlane', 'linklane', 'parking', 'plaza', 'alley'].includes(n.zone)) continue; const k = n.p.distanceTo(q), e = n.p.distanceTo(G.player.pos); if (e < 9 || e > 24) continue; const to = n.p.clone().sub(G.player.pos).normalize(); if (to.dot(d) > .1) continue; if (k < bd) { bd = k; best = n; } } this.fail = !best; if (!best) return; G.npcs.place?.('zhao', best.id); G.npcs.override?.('zhao', { at: best.id, activity: '跟在後面', until: now() + 1500 }); },
            tick(r, dt) { if (this.fail) return true; const z = npc('zhao'); if (!z || !isIn('street', 'eastlane', 'linklane', 'parking', 'plaza', 'alley')) return true; const d = dist(z); r.data.re = (r.data.re || 0) - dt; if (d > 13 && r.data.re < 0) { r.data.re = 1.4; const near = G.nav.nearest?.(G.player.pos); if (near) G.npcs.goto?.('zhao', near.id || near, {}); } else if (d < 8.5 && r.data.re < 0) { r.data.re = 1; G.npcs.stop?.('zhao'); } v.copy(z.pos).setY(z.pos.y + 1.3); const vis = !G.physics.blocked(eye(), v, { slack: .5 }); v.sub(eye()).normalize(); if (d < 26 && vis && v.dot(G.player.ray.dir) > .93) { r.data.seen = (r.data.seen || 0) + dt; if (r.data.seen > .45) return true; } } },
          { max: 6, enter(r) { const z = npc('zhao'); if (this.skip = !z || !r.data.seen) return; G.npcs.stop?.('zhao'); G.npcs.lookAt?.('zhao', eye()); G.npcs.hold?.('zhao', 'camera'); setTimeout(() => { G.audio.sfx?.('flash', { at: z.pos, vol: 1 }); const L = G.lights.add({ pos: v.copy(z.pos).setY(z.pos.y + 1.5).clone(), color: '#eaf4ff', intensity: 90, distance: 26, zone: here(), priority: 50 }); setTimeout(() => G.lights.remove(L), 110); f('tailPhoto', true); }, 900); say('風衣，兩台相機。他舉起其中一台，對著我。'); note(`${fmt(now())}，趙子衡在街上跟蹤我，還拍了一張。他想知道我查到了哪裡。`, '街上'); }, tick(r) { return this.skip || r.t > 3.4; } },
          /* 他沒有跑。走過去就能當面問他，不理他也行 */
          { max: 16, enter(r) { const z = npc('zhao'); if (this.skip = !z || !r.data.seen) return; G.npcs.hold?.('zhao', null); G.npcs.stop?.('zhao'); say('他沒有跑，也沒有走過來。'); }, tick(r) { const z = npc('zhao'); if (this.skip || !z) return true; if (dist(z) < 3.4 && idle()) { G.dialogue.scene('zhao', 'tailed'); return true; } return dist(z) > 24; } },
        ], { tension: .6, onEnd() { G.npcs.hold?.('zhao', null); G.npcs.release?.('zhao'); if (!f('tailPhoto')) f('tailPhoto', true); } });
      },
    },
    /* 舊館裡的另一支手電筒 */
    intruder: {
      when: () => f('shenFound') && f('gaoAlert') && now() > T(24, 10) && now() < T(29, 10) && isIn('oldhall', 'mirrorhall', 'tower') && (rt.old || 0) > 45 && idle() && !running.has('movereel') && npc('gao'),
      fire() {
        const shen = s => { const n = npc('shen'); if (n && isIn('tower') && (n.zone?.id || n.zone) === 'tower') G.npcs.say?.('shen', s, 4); };
        run('intruder', [
          { max: 8, enter() { G.audio.sfx?.('metalshut', { at: [-18, 1, -53.5], vol: 1, range: 60 }); setTimeout(() => say(isIn('tower') ? '樓下有光在動。有人找到了這裡。' : '有人進來了。手電筒的光在牆上晃。'), 1500); G.ui.tip('hide', '躲起來，或從別的門離開。蹲下、關掉手電筒，比較不容易被發現。'); }, tick(r) { if (r.t > 3.5 && !r.data.hush) { r.data.hush = 1; shen('噓。不要動。'); } return r.t > 5; } },
          { max: 40, enter(r) { G.npcs.place?.('gao', 'p.passageOld'); G.npcs.hold?.('gao', 'torch'); G.npcs.override?.('gao', { at: 'old.center', activity: '在找人', until: now() + 1800, hold: 'torch' }); G.npcs.goto?.('gao', 'old.center', { then: () => { r.data.a = 1; } }); }, tick: r => spot(r) || (r.data.a && r.t > 14) },
          { max: 60, enter(r) { G.npcs.say?.('gao', '月白？出來談。價錢可以再談。', 4); G.npcs.goto?.('gao', f('mirrorOpen') || G.interact.openables.get('mirror.gate')?.open ? 'mirror.center' : 'old.stair', { then: () => { r.data.b = 1; } }); }, tick(r) { if (r.t > 6 && !r.data.board) { r.data.board = 1; shen('第三塊地板會響。別踩。'); } return spot(r) || (r.data.b && r.t > 20); } },
          { max: 40, enter(r) { G.npcs.say?.('gao', '……老鼠。', 2); G.npcs.goto?.('gao', 'p.passageOld', { then: () => { r.data.c = 1; } }); }, tick: r => spot(r) || r.data.c },
        ], { tension: .85, onEnd(r) { st('intruder').done = now(); G.npcs.hold?.('gao', null); G.npcs.release?.('gao'); if (!r.data.caught) { note('高啟明帶著手電筒摸進舊館，喊了月白的名字。他沒有找到上塔的路。', '舊館'); f('hidShen', true); } } });
        function spot(r) { if (r.data.caught || r.t < 1 || !caughtBy('gao', isIn('tower') ? 5 : 9)) return false; r.data.caught = true; f('gaoKnowsOld', true); G.npcs.remember?.('gao', 'foundOld'); G.state.S.stats.caught++; G.npcs.lookAt?.('gao', eye()); G.npcs.say?.('gao', '偵探。原來這裡還通得過來。', 4); note('高啟明在舊館撞見了我。他現在知道這裡有路。', '舊館'); r.next(3); return false; }
      },
    },
    /* 匿名電話 */
    anoncall: { when: () => now() > T(22, 30) && isIn('lobby') && !has('mirror') && !has('shen') && idle() && (rt.zoneT || 0) > 12, fire() { ring('lobby', 'anoncall', '一個壓得很低的聲音', [['', '（聽筒裡有風聲，和很遠的雨。）'], ['？', '「妳來了。」'], ['？', '「台上的聲音是舊的。別在那裡找我。」'], ['？', '「鏡子要熱的水，才肯說話。」'], ['', '（掛斷了。）']], () => { note('大廳的公用電話響了。有人用手帕摀著話筒：「鏡子要熱的水，才肯說話。」', '匿名電話'); f('anonCall', true); }); } },
    harborcall: { when: () => now() > T(24, 5) && isIn('street', 'plaza') && !has('horn') && has('tape') && idle() && nearPhone('street', 16), fire() { ring('street', 'harborcall', '港務員', [['港務員', '「妳是銀星那位偵探吧？分局的老周說的。」'], ['港務員', '「妳在問今晚的汽笛？二十一點就起霧了，全港禁鳴。」'], ['港務員', '「不信，自己來翻日誌。小屋的門沒鎖，我下班了。」']], () => note('港務員打電話來：二十一點起全港禁鳴。日誌在碼頭的港務小屋。', '電話')); } },
    offercall: { when: () => now() > T(23, 40) && isIn('agency') && f('gaoAlert') && !f('bribed') && !f('bribeRefused') && idle() && (rt.zoneT || 0) > 8, fire() { ring('agency', 'offercall', '高啟明', [['高啟明', '「這麼晚還沒睡。」'], ['高啟明', '「月白付妳多少？我付兩倍，買妳今晚睡個好覺。」'], ['高啟明', '「我在大廳。想通了，過來拿。」']], () => { f('bribeOffer', true); note('高啟明打電話到事務所，想用兩倍的價錢讓我停手。他說他在大廳等。', '電話'); }); } },
    /* 封口費 */
    bribe: { when: () => f('gaoAlert') && !f('bribed') && !f('bribeRefused') && now() > T(23, 50) && now() < T(29, 20) && idle() && isIn('lobby', 'foyer') && npc('gao') && !running.size && (f('bribeOffer') || (proofs() >= 3 && now() > T(25))), fire: () => bribe() },
    /* 天亮前 */
    packing: { when: () => now() > T(29, 38), fire() { f('gaoGone', true); if (!has('white') && !isIn('booth', 'parking')) { f('reelMoved', true); f('reelGone', true); } /* 還沒被找到的原版，此刻起在他的行李箱裡 */ waitShip(); say('天邊開始發白。六點半有一班渡輪。'); G.ui.toast('05:38　離早班渡輪開船，不到一小時', 'time'); note('天快亮了。早班渡輪 06:30 離港。要指認誰，得在那之前。', '時間'); } },
    lasthorn: { when: () => now() > T(30, 12), fire() { G.audio.sfx?.('horn', { at: [-36, 6, -76], vol: 1.6, range: 260 }); say('霧散了。禁鳴解除，今晚的第一聲汽笛。'); note('06:12，渡輪鳴笛。這是整夜第一次聽見真的汽笛。', '碼頭'); } },
    lastcall: { when: () => now() > T(30, 22), fire() { G.ui.toast('06:22　渡輪開始收跳板', 'time'); G.audio.sfx?.('bell', { at: [-36, 3, -72], range: 120 }); } },
    escape: { when: () => now() >= T(30, 30) - 2 && !f('ended') && !G.finale.active && !G.dialogue.active, fire() { G.closeup.active && G.closeup.close?.(); G.finale.end?.(f('bribed') ? 'silence' : 'escape'); } },
  };

  /** 高啟明提著行李箱走到碼頭；到了以後箱子放在腳邊（那時候才打得開） */
  const atPier = () => { const n = npc('gao'), p = G.nav.nodes.get('quay.pier')?.p; return !n || !p || (!n.moving && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 3); };
  function waitShip() { const o = { at: 'quay.pier', activity: '等船', until: T(31) }; if (atPier()) { G.npcs.override?.('gao', { ...o, pose: 'smoke' }); return; } G.npcs.override?.('gao', { ...o, hold: 'suitcase' }); G.npcs.goto?.('gao', 'quay.pier', { then: () => { if (!f('ended')) G.npcs.override?.('gao', { ...o, pose: 'smoke' }); } }); }

  const proofs = () => Object.values(G.story.proof()).filter(a => a.length).length;
  function nearPhone(id, r) { const t = G.interact.get('phone.' + id) || G.interact.get(id + '.phone'); return t ? G.interact.center(t, v).distanceTo(G.player.pos) < r : isIn(id === 'street' ? 'street' : id); }
  /** 讓場景裡的電話響起；接起後播放對話。話機正忙就等一下再打；沒有接到，隔一陣子會再打來，最多三次 */
  function ring(phone, id, name, lines, onEnd) {
    const e = st(id), h = G.puzzles.ring?.(phone, { id, name, lines, onEnd() { e.done = now(); onEnd?.(); G.state.touch(); } }), later = s => { if (e.done) return; delete e.fired; e.retry = now() + s; G.state.touch(); }; if (!h) return later(240);
    h.answered?.then(ok => { if (!ok && (e.missed = (e.missed || 0) + 1) < 3) later(900); });
  }

  /** 高啟明開價：他在大廳攔下玩家，帶進二樓經理室。收下之後仍可退還；一直收著到天亮（或回事務所睡到天亮）才會走到「沉默的價碼」 */
  async function bribe() {
    const n = npc('gao'); G.npcs.override?.('gao', { at: isIn('foyer') ? 'foyer.office' : 'lobby.pillar', activity: '等妳', until: now() + 900 }); if (n && dist(n) > 9) G.npcs.place?.('gao', isIn('foyer') ? 'foyer.office' : 'lobby.pillar'); await new Promise(r => setTimeout(r, 500)); if (!idle()) { delete G.state.S.events.bribe.fired; G.npcs.release?.('gao'); return; }
    G.player.lookAt(v.copy(npc('gao').pos).setY(npc('gao').pos.y + 1.55).clone(), 1); G.npcs.lookAt?.('gao', eye()); say('「偵探，借一步說話。樓上。」', '高啟明', 2.4); await new Promise(r => setTimeout(r, 2500));
    const room = G.world.zone('office') && G.nav.nodes.get('office.desk'); if (room) {
      G.player.control = false; await G.ui.fade(1, .6); G.npcs.override?.('gao', { at: 'office.desk', activity: '在經理室談價錢', until: now() + 1200, pose: 'desk' }); G.npcs.place?.('gao', 'office.desk'); G.interact.openables.get('office.door')?.go?.(0); G.audio.sfx?.('doorshut', { at: [-5.5, 5.5, -14.7] });
      G.player.teleport(-5.2, 4.52, -15.5, 0, -.12); G.world.enter(G.world.zone('office'), true); G.lights.snap(G.camera); await new Promise(r => setTimeout(r, 250)); G.player.control = true; await G.ui.fade(0, .6);
    } else G.npcs.hold?.('gao', 'papers');
    const r = await G.dialogue.scene('gao', 'bribe'); G.npcs.hold?.('gao', null); G.npcs.release?.('gao');
    if (f('bribed')) { note('高啟明的信封在我外套裡。一千五。只要天亮以前什麼都不說，這件事就結束了。', '經理室'); G.npcs.remember?.('gao', 'bribed'); setTimeout(() => say('信封不重。奇怪的是，走起路來一直覺得它在。'), 1500); }
    else if (r || f('bribeRefused')) { f('bribeRefused', true); G.npcs.remember?.('gao', 'refusedBribe'); note('高啟明出一千五買我收手，還說「比那個記者多」。我沒有收。', '經理室'); f('gaoSlip', true); }
    else { const e = st('bribe'); delete e.fired; e.retry = now() + 1500; f('bribeOffered', false); }   // 話沒說完就被打斷：晚一點他會再開一次口
    G.state.save('auto');
  }
  /** 在高公館被屋主撞見 */
  async function caughtHome(r) {
    G.player.control = false; G.audio.sfx?.('sting', { vol: .7 }); G.npcs.stop?.('gao'); G.npcs.lookAt?.('gao', eye()); G.player.lookAt(v.copy(npc('gao').pos).setY(npc('gao').pos.y + 1.55).clone(), .5); f('gaoCaught', true); f('gaoAlert', true); G.state.S.stats.caught++; G.npcs.remember?.('gao', 'caughtHome'); await new Promise(x => setTimeout(x, 800));
    say('「偵探。這是我家。」', '高啟明', 2.4); await new Promise(x => setTimeout(x, 2500));
    const c = await G.ui.choose({ title: '高啟明站在門口', text: '他沒有喊，也沒有打電話。只是慢慢把手套摘下來。右手食指上，膠布滲著一點紅。', options: [{ label: '「門沒有鎖。」', value: 0 }, { label: '「你的手指在流血。」', value: 1 }, { label: '不說話，往門口走', value: 2 }] });
    const L = ['「那我會記得換鎖。請。」', '「剪報紙剪的。請妳出去，我當作沒看見。」', '「……慢走。外面雨大。」'][c ?? 2]; say(L, '高啟明', 3); if (c === 1) note('我問起他的手指，他說是剪報紙剪的。他的客廳裡，一份報紙也沒有。', '高公館'); await new Promise(x => setTimeout(x, 2600));
    await G.ui.fade(1, .6); r.stop(); const e = st('homecoming'); e.done = now(); G.player.teleport(42, 0, 4.6, Math.PI); G.world.enter(G.world.zone('street'), true); G.lights.snap(G.camera); G.player.control = true; for (const d of ['gao.front', 'gao.gate']) G.interact.openables.get(d)?.go?.(0); G.npcs.release?.('gao'); G.audio.sfx?.('doorshut', { at: [42, 1, 11] }); await G.ui.fade(0, .8); say('門在背後鎖上了。拿到的東西都還在口袋裡。');
  }

  /* 屋主照自己的作息回來，撞見玩家：第一次當面說清楚（可以選怎麼回答），之後只剩一句，都會被請出門。拿到的東西仍留著 */
  const CAUGHT = {
    zhao: { zones: ['room203'], to: [28.2, 3.62, -14, -Math.PI / 2, 'hotel2'], doors: ['203.door'], again: '「……又是妳。麵都涼了。」', out: '門在背後關上了。' },
    gao: { zones: ['gao1', 'gao2', 'gaogarden'], to: [42, 0, 4.6, Math.PI, 'street'], doors: ['gao.front', 'gao.gate'], again: '「我說過了。用走的，離開。」', out: '門在背後鎖上了。拿到的東西都還在口袋裡。' },
    office: { zones: ['office', 'cctv'], to: [-5.5, 4.52, -12.6, Math.PI, 'foyer'], doors: ['office.door'], again: '「我說過了。用走的，離開。」', out: '門在背後關上了。拿到的東西都還在口袋裡。' },
    zhou: { zones: ['police'], when: () => now() > T(24, 40) && now() < T(25, 40), to: [22, 0, 4.8, 0, 'street'], doors: [], again: '「正門。不用翻窗。」', out: '分局的門在背後輕輕帶上。' },
  };
  let throwing = false;
  G.bus.on('npcsee', ({ id, what, zone }) => {
    const k = id === 'gao' && ['office', 'cctv'].includes(zone) ? 'office' : id, C = CAUGHT[k], n = npc(id); if (!C || what !== 'private' || throwing || !C.zones.includes(zone) || !n?.moving || (C.when && !C.when()) || running.has('homecoming') || running.has('movereel') || running.has('intruder')) return;
    throwing = true; setTimeout(() => thrown(id, k, C).catch(e => { console.error('[events]', e); G.player.control = true; }).finally(() => { throwing = false; }), 1300);
  });
  async function thrown(id, k, C) {
    if (!idle() || hidden() || !C.zones.includes(here())) return; const e = st('caught'), n = npc(id); G.npcs.stop?.(id, 6);
    if (!e[k]) { e[k] = now(); G.state.touch(); await G.dialogue.scene(id, 'caught'); } else { G.player.control = false; G.player.lookAt(v.copy(n.pos).setY(n.pos.y + 1.5).clone(), .5); say(C.again, PEOPLE[id].name, 2.6); await new Promise(r => setTimeout(r, 2400)); }
    if (G.state.flag('ended')) return; G.state.S.stats.caught++; G.player.control = false; await G.ui.fade(1, .6); const [x, y, z, yaw, zone] = C.to; G.player.teleport(x, y, z, yaw); G.world.enter(G.world.zone(zone), true); G.lights.snap(G.camera); for (const d of C.doors) G.interact.openables.get(d)?.go?.(0); G.npcs.release?.(id); G.player.control = true; await G.ui.fade(0, .8); say(C.out); G.state.save('auto');
  }
  /* 葉晴看見玩家拿走鑰匙板上的後台鑰匙 */
  G.bus.on('npcsee', ({ id, what, item }) => { if (id === 'ye' && what === 'take' && item === 'script.propkey' && !f('propkeyOK')) setTimeout(() => { if (idle() && !f('propkeyOK')) G.dialogue.scene('ye', 'propkey'); }, 1500); });

  /* 環境裡的小動靜 */
  const AMB = [[() => isIn('street', 'plaza', 'westlane', 'parking'), ['growl', 9], ['meow', 7]], [() => isIn('alley', 'quay', 'terrace', 'roof'), ['gull', 16], ['splash', 9]], [() => isIn(...OLD), ['plank', 7], ['clink', 9], ['plank', 5]], [() => isIn('basement', 'electric', 'understage', 'icetunnel', 'icestore'), ['steam', 9], ['clink', 8], ['plank', 9]], [() => isIn('hotel1', 'hotel2', 'room203'), ['static', 7], ['doorshut', 11]], [() => isIn('hall', 'stage', 'catwalk'), ['plank', 12], ['ladder', 13]]];
  function ambient(dt) { amb -= dt; if (amb > 0) return; amb = 26 + Math.random() * 44; const a = AMB.find(x => x[0]()); if (!a) return; const [n, r] = a[1 + Math.floor(Math.random() * (a.length - 1))], q = Math.random() * 6.28, p = G.player.pos; G.audio.sfx?.(n, { at: [p.x + Math.cos(q) * r, p.y + (isIn('hall', 'stage', 'oldhall') ? 5 : .8), p.z + Math.sin(q) * r], vol: .45 + Math.random() * .3 }); }

  const api = {
    running, DEFS, tension: 0, done: id => !!G.state.S.events[id]?.fired,
    /** 立即觸發（測試與劇情用） */
    fire(id) { const d = DEFS[id]; if (!d) return false; st(id).fired = now(); G.state.touch(); d.fire(); return true; },
    ready() {
      const S = G.state.S; if (S.flags.blackout && !S.flags.blackoutFixed) { blackoutOn(true); const t0 = S.events.blackout?.fired || S.time; run('blackout', [{ tick: () => now() > t0 + 1560 }, { enter() { restore('lu'); }, tick: () => true }], { tension: .28 }); }
      // 事件進行到一半時存檔：原版搬到一半的接著搬完，其他的當作已經結束
      const mv = S.events.movereel; if (mv?.fired && !mv.done && S.flags.reelMoved && !S.flags.gaoGone) run('movereel', [{ max: 240, enter(r) { G.npcs.hold?.('gao', 'reel_white'); G.npcs.override?.('gao', { at: 'lot.car', activity: '往停車場', until: now() + 3000, hold: 'reel_white' }); G.npcs.goto?.('gao', 'lot.car', { then: () => { r.data.car = 1; } }); }, tick: r => r.data.car }, { max: 6, enter() { G.audio.sfx?.('cardoor', { at: [48, 1, -20], vol: 1, range: 60 }); }, tick: r => r.t > 4 }], { tension: .3, onEnd() { mv.done = now(); G.npcs.hold?.('gao', null); G.npcs.release?.('gao'); } });
      for (const [id, who] of [['homecoming', 'gao'], ['intruder', 'gao'], ['tail', 'zhao']]) { const e = S.events[id]; if (e?.fired && !e.done && !running.has('movereel')) { e.done = now(); G.npcs.hold?.(who, null); G.npcs.release?.(who); } } if (S.events.tail?.fired) f('tailPhoto', true);
      // 還沒接起（或話沒說完）的電話與開價，讀檔後重新等時機
      for (const [id, k] of [['anoncall', 'anonCall'], ['harborcall'], ['offercall', 'bribeOffer']]) { const e = S.events[id]; if (e?.fired && !e.done && !S.flags[k] && (e.missed || 0) < 3) delete e.fired; }
      if (!S.flags.bribed && !S.flags.bribeRefused) { if (S.events.bribe) delete S.events.bribe.fired; if (S.flags.bribeOffered) S.flags.bribeOffered = false; }
      if (S.flags.gaoGone && !S.flags.ended) waitShip(); buildDynamic();
    },
    update(dt) {
      if (!G.state.playing || G.state.flag('ended')) { G.audio.tension?.(0); return; }
      if (cineActive() || G.finale.active || G.prologue.active) return;      // 過場會改動時間，不可誤觸事件
      const z = here(); if (z !== rt.zone) { rt.zone = z; rt.zoneT = 0; } rt.zoneT += dt; if (HOUSE.includes(z)) rt.house = (rt.house || 0) + dt; else if (z !== 'gaogarden') rt.house = 0; if (OLD.includes(z)) rt.old = (rt.old || 0) + dt; else rt.old = 0; if (['street', 'eastlane', 'linklane', 'parking', 'plaza'].includes(z)) rt.out = (rt.out || 0) + dt; else rt.out = 0;
      const live = !G.ui.blocking(); if (live) for (const r of [...running.values()]) { const s = r.stages[r.i]; if (!s) { running.delete(r.id); continue; } r.t += dt; let ok; try { ok = s.tick?.(r, dt); } catch (e) { console.error('[events]', r.id, e); ok = true; } if (running.has(r.id) && r.stages[r.i] === s && (ok || (s.max && r.t > s.max))) r.next(); }
      tick -= dt; if (tick < 0) { tick = .5; if (f('gaoGone')) rt.pier?.(); for (const [id, d] of Object.entries(DEFS)) { const e = G.state.S.events[id]; if ((e?.fired && !d.repeat) || e?.retry > now()) continue; if (d.repeat && running.has(id)) continue; let ok = false; try { ok = d.when(); } catch (x) { if (!d.warned) { d.warned = 1; console.error('[events]', id, x); } } if (ok) { api.fire(id); break; } } }
      if (live) ambient(dt); const h = Math.floor(now() / 3600); if (hour < 0) hour = h; if (h !== hour) { hour = h; const n12 = h % 12 || 12, CN = '零一兩三四五六七八九十'.split(''); G.bus.emit('hourlight', { h: n12 }); if (h < 31 && isIn('quay', 'alley', 'roof', 'terrace', 'tower', 'hotelroof')) { say(`碼頭的報時燈閃了${n12 > 10 ? '十' + '零一二'[n12 - 10] : CN[n12]}下。`); if (once('hourlight')) note(`碼頭的報時燈每到整點會閃，幾點就閃幾下。剛才閃的時候，是 ${fmt(h * 3600)} 整。`, '碼頭', 'hourlight'); } }
      let want = f('gaoAlert') && HOUSE.includes(z) ? .4 : HOUSE.includes(z) ? .26 : OLD.includes(z) ? .14 : 0; for (const r of running.values()) want = Math.max(want, r.id === 'movereel' && !(npc('gao') && dist(npc('gao')) < 22) ? 0 : r.tension); if (now() > T(29, 50)) want = Math.max(want, clamp((now() - T(29, 50)) / 2400, 0, 1) * .6); tens = damp(tens, want, 1.2, dt); api.tension = tens; G.audio.tension?.(tens);
    },
  };
  /** 依事件才出現的東西：門縫裡的照片、碼頭的行李箱 */
  function buildDynamic() {
    const ag = G.world.zone('agency'); if (ag && !G.interact.get('agency.slip')) { ag.reading({ id: 'agency.slip', title: '', label: '門縫下的照片', style: 'photo', at: [-11.35, 3.815, 14.95], rot: .3, build(b) { b.box({ at: [0, 0, 0], size: [.18, .003, .13], mat: ['paper', { color: '#d8d2c2' }] }); b.box({ at: [0, .003, 0], size: [.16, .001, .11], mat: ['paper', { color: '#4a4c4c' }] }); }, pages: ['<p class="slip">照片上是我的背影，站在街心，抬頭看著戲院。</p><p class="slip hand">背面用原子筆寫著：「再往上看，妳也會進畫面。」</p>'], note: '門縫下塞了一張偷拍我的照片。「再往上看，妳也會進畫面。」他怕我往上看什麼？' }); const t = G.interact.get('agency.slip'), show = () => { const on = !!f('tailPhoto'); t.node?.show?.(on); }; const old = t.enabled; t.enabled = () => !!f('tailPhoto') && (!old || old()); G.bus.on('flag:tailPhoto', show); show(); }
    const q = G.world.zone('quay'); if (q && !G.interact.get('quay.suitcase')) {
      const n = q.node([-33.1, 0, -69.6], .4); n.box({ at: [0, 0, 0], size: [.62, .4, .2], mat: ['leather', { color: '#4b3423' }], bevel: .03, solid: true }); for (const x of [-.2, .2]) n.box({ at: [x, .38, .06], size: [.05, .05, .1], mat: 'brass' }); n.tube({ points: [[-.09, .4, 0], [-.07, .46, 0], [.07, .46, 0], [.09, .4, 0]], r: .012, mat: ['leather', { color: '#2f2117' }] }); n.done(); let down = false; const on = () => !!f('gaoGone') && !f('ended') && (down ||= atPier());
      G.interact.add({ id: 'quay.suitcase', node: n, label: '高啟明的行李箱', verb: '打開', enabled: on, use() { if (has('white')) { say('換洗衣物、護照、一疊外幣。'); return; } if (!f('reelGone')) { say('換洗衣物、護照、一疊外幣。沒有膠卷。'); return; } G.audio.sfx?.('unlock', { at: n.obj.position }); say('換洗衣物底下，壓著一只白色的片盤。三個孔。'); G.story.addEvidence('white', { where: '銀星碼頭．高啟明的行李箱', how: '開船前' }); G.story.giveItem('whitereel'); f('gaoAlert', true); const g = npc('gao'); if (g && dist(g) < 10) G.npcs.say?.('gao', '那是私人財物！', 3); } }); const show = () => n.show(on()); G.bus.on('flag:gaoGone', show); G.bus.on('flag:ended', show); rt.pier = show; show();
    }
  }
  G.bus.on('claimbroken', ({ id }) => { if (/^gao_/.test(id)) { G.state.S.npc.gao ||= {}; const n = Object.keys(G.state.S.claims).filter(k => /^gao_/.test(k) && G.story.broken(k)).length; if (n >= 1) f('gaoAlert', true); } });
  return api;
}
