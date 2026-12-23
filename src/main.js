// 進入點：載入系統與區域、主迴圈、開始／讀取流程。
import { makeCull } from './world/cull.js';
import { makeWarm } from './world/warm.js';
import * as THREE from 'three';
import { G, damp } from './core/g.js';
import { makeBus } from './core/bus.js';
import { makeState } from './core/state.js';
import { makeInput } from './core/input.js';
import { makeClock } from './core/clock.js';
import { makeRenderer, makeEnvironment } from './engine/render.js';
import { configureTextures, texturesReady } from './engine/materials.js';
import { makePhysics } from './engine/physics.js';
import { makePlayer } from './engine/player.js';
import { makeLights } from './engine/lights.js';
import { makeWeather } from './engine/weather.js';
import { makeWorld } from './world/kit.js';
import { persistPhysicals } from './world/objects.js';
import { makeNav } from './world/nav.js';
import { makeInteract } from './systems/interact.js';
import { makeInspect } from './systems/inspect.js';
import { makeCloseup } from './systems/closeup.js';
import { makeStory } from './story/story.js';
import { makeUI } from './ui/ui.js';
import { AREAS } from './areas/index.js';
import { installDev, stub } from './core/dev.js';

const params = new URLSearchParams(location.search), $ = s => document.querySelector(s);
/* 後續系統：[掛載名稱, 模組, 工廠函式]。順序即建立順序 */
const SYSTEMS = [
  ['audio', () => import('./engine/audio.js'), 'makeAudio'], ['tools', () => import('./systems/tools.js'), 'makeTools'], ['puzzles', () => import('./puzzles/index.js'), 'makePuzzles'],
  ['npcs', () => import('./npc/npc.js'), 'makeNpcs'], ['dialogue', () => import('./npc/dialogue.js'), 'makeDialogue'], ['journal', () => import('./ui/journal.js'), 'makeJournal'], ['board', () => import('./ui/board.js'), 'makeBoard'],
  ['recon', () => import('./systems/recon.js'), 'makeRecon'], ['events', () => import('./systems/events.js'), 'makeEvents'], ['finale', () => import('./story/finale.js'), 'makeFinale'], ['prologue', () => import('./story/prologue.js'), 'makePrologue'],
];
/* 各階段耗時（毫秒），供測試查看 */
let lapAt = performance.now(); const lap = k => { const n = performance.now(); G.timing[k] = Math.round(n - lapAt); lapAt = n; };
let bar = 0; const progress = (v, t) => { bar = Math.max(bar, v); const i = $('#boot .bar i'); if (i) i.style.width = bar * 100 + '%'; if (t) $('#boot .what').textContent = t; return new Promise(r => setTimeout(r)); };
const fail = (e, what) => { console.error(e); G.errors.push(`${what}: ${e?.stack || e}`); };
G.errors = []; G.timing = {}; window.G = G; window.THREE = THREE;

async function boot() {
  G.dev = params.has('dev'); const canvas = $('#view');
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('nogl');
  G.bus = makeBus(); G.state = makeState(); G.bus.on('beforesave', persistPhysicals);
  const want = sessionStorage.getItem('ss3d.boot') || ''; sessionStorage.removeItem('ss3d.boot');
  if (want === 'adopt') { try { G.state.adopt(JSON.parse(sessionStorage.getItem('ss3d.adopt'))); } catch { /* 忽略 */ } sessionStorage.removeItem('ss3d.adopt'); }
  else if (want.startsWith('load:')) G.state.load(want.slice(5)); else if (want !== 'new' && !params.has('fresh')) G.state.load('auto');
  await progress(.05, '架起放映機');
  G.render = makeRenderer(canvas); const q = G.render.q; configureTextures({ aniso: G.render.level === 'low' ? 2 : 8, scale: q.tex });
  const scene = G.scene = new THREE.Scene(), camera = G.camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, .05, 220); scene.add(camera); G.render.resize();
  scene.environment = makeEnvironment(G.render.r); scene.environmentIntensity = .55;
  G.ui = makeUI($('#ui')); G.input = makeInput(canvas); G.clock = makeClock(); G.story = makeStory(); G.ui.applyPrefs();
  G.physics = await makePhysics(); G.lights = makeLights(scene, q); G.weather = makeWeather(scene, q); G.world = makeWorld(); scene.add(G.world.root); G.nav = makeNav(); G.interact = makeInteract(); G.player = makePlayer(camera); G.cull = makeCull(); G.warm = makeWarm(G.render.r); G.inspect = makeInspect(G.render); G.closeup = makeCloseup(); lap('核心');
  await progress(.15, '調整燈光與膠卷');
  const mods = await Promise.all(SYSTEMS.map(([, load], i) => load().then(m => m, e => { if (!G.dev || params.has('strict')) fail(e, SYSTEMS[i][0]); return null; })));
  for (let i = 0; i < SYSTEMS.length; i++) { const [name, , make] = SYSTEMS[i]; try { G[name] = mods[i] ? mods[i][make]() : stub(name); } catch (e) { fail(e, name); G[name] = stub(name); } } lap('系統');
  const only = params.get('areas')?.split(',').filter(Boolean), names = only || Object.keys(AREAS), areas = await Promise.all(names.map(n => (AREAS[n] ? AREAS[n]() : import(`./areas/${n}.js`)).catch(e => { if (!G.dev || only) fail(e, n); return null; })));
  const LABEL = { 'theatre-front': '售票大廳', 'theatre-hall': '觀眾席與舞台', 'theatre-back': '後台', oldwing: '舊館', streets: '銀星街', hotel: '海燕旅社', 'blue-moon': '藍月', police: '霧港分局', homes: '高公館', harbor: '碼頭' }; lap('區域模組');
  for (let i = 0; i < names.length; i++) { if (!areas[i]) continue; await progress(.2 + .6 * i / names.length, LABEL[names[i]]); const t0 = performance.now(); try { areas[i].build(); } catch (e) { fail(e, names[i]); } G.timing[names[i]] = Math.round(performance.now() - t0); } lap('區域');
  G.weather.bakeRoofs(); G.bus.emit('worldready'); for (const n of ['npcs', 'events', 'tools', 'recon']) { try { await G[n].ready?.(); } catch (e) { fail(e, n + '.ready'); } }
  lap('就緒'); await progress(.88, '等雨落下'); G.physics.step(); lap('物理');
  G.ui.onContinue = () => begin(false); G.ui.onNew = () => { if (G.state.S.visited.lobby || G.state.S.flags.prologue || G.state.peek('auto')) reboot('new'); else begin(true); }; G.ui.onLoad = id => reboot('load:' + id); G.ui.onQuit = () => reboot('title'); G.ui.onArchive = () => G.finale.archive?.(); G.ui.onAdopt = () => { const S = G.state.S; try { sessionStorage.setItem('ss3d.adopt', JSON.stringify(S)); } catch { S.photos = S.photos.map(p => ({ ...p, url: '' })); sessionStorage.setItem('ss3d.adopt', JSON.stringify(S)); } reboot('adopt'); };     // 放不下時捨棄照片影像
  G.reboot = reboot; G.begin = begin; await texturesReady(G.render.r); lap('貼圖'); titleCamera(0, true); tick(1 / 60); lap('首格運算'); if (!G.dev || params.has('warm')) { await progress(.94, '沖洗底片'); await G.render.precompile(scene, camera); lap('著色器'); } if (G.dev) scene.updateMatrixWorld(); else draw(1 / 60); lap('首格繪圖'); await progress(1, '');
  const b = $('#boot'); if (G.dev) { b.remove(); installDev({ tick, draw, begin }); window.__ready = true; return; }
  if (want === 'new' || want === 'adopt' || want.startsWith('load:')) { b.querySelector('.what').textContent = '點一下，走進雨裡'; b.style.cursor = 'pointer'; await new Promise(r => { b.addEventListener('click', r, { once: true }); addEventListener('keydown', r, { once: true }); }); drop(b); begin(want === 'new'); } else { drop(b); G.ui.title(); addEventListener('pointerdown', () => G.audio.start?.('title'), { once: true }); }
  requestAnimationFrame(loop);
}
const drop = b => { b.style.opacity = 0; b.style.pointerEvents = 'none'; setTimeout(() => b.remove(), 950); };
function reboot(how) { G.leaving = true; if (how !== 'title') sessionStorage.setItem('ss3d.boot', how); location.reload(); }

/** 進入遊戲。fresh：從序幕開始 */
function begin(fresh) {
  G.ui.closeAll(); G.audio.start?.(); const S = G.state.S; G.render.grade.fade = 0;
  if (fresh || !S.flags.prologue) { G.player.teleport(0, 0, -9, 0); G.state.playing = true; G.world.enter(G.world.at(G.player.view), true); G.lights.snap(G.camera); const done = () => { G.state.flag('prologue', 1); G.state.save('auto'); }; Promise.resolve(G.prologue.play?.()).then(done, e => { fail(e, 'prologue'); done(); G.ui.cine(false); G.ui.relock(); }); }
  else { if (S.player) G.player.restore(S.player); else G.player.teleport(0, 0, -12, 0); G.state.playing = true; G.world.enter(G.world.at(G.player.view) || G.world.zone('lobby') || [...G.world.zones.values()][0], true); G.lights.snap(G.camera); G.weather.snap(); G.bus.emit('resume'); G.ui.relock(); if (S.flags.ended) G.finale.after?.(); }
}
/** 標題畫面：雨夜戲院門口的實景慢移 */
let tt = 0; function titleCamera(dt, snap) {
  tt += dt; const c = G.camera, a = Math.sin(tt * .06) * .5; c.position.set(6.5 + a * 2.4, 1.9 + Math.sin(tt * .05) * .15, 5.4); c.rotation.set(.17, .62 + a * .12, 0, 'YXZ'); c.fov = 52; c.updateProjectionMatrix(); c.updateMatrixWorld(); G.player.view.set(c.position.x, 0, c.position.z);
  const z = G.world.zone('street') || [...G.world.zones.values()][0]; if (z && G.world.current !== z) { G.world.enter(z, true); G.weather.snap(); if (snap) G.lights.snap(c); }
}

let last = 0, autosave = 0;
function tick(dt) {
  G.dt = dt; G.frame++; const playing = G.state.playing;
  if (playing) {
    G.clock.update(dt); G.player.update(dt); G.interact.update(dt); G.tools.update?.(dt); G.npcs.update?.(dt); G.dialogue.update?.(dt); G.events.update?.(dt); G.recon.update?.(dt); G.prologue.update?.(dt); G.finale.update?.(dt);
    G.closeup.update(dt, G.camera); if (G.view) G.view(G.camera, dt); G.world.update();
    autosave += dt; if (autosave > 45 && !G.ui.blocking() && G.player.grounded) { autosave = 0; if (G.state.dirty) G.state.save('auto'); }
  } else if (G.view) { G.view(G.camera, dt); G.world.update(); } else titleCamera(dt);
  for (const u of G.updaters) u(dt); G.physics.writeBack(); G.cull.update(dt); if (!G.dev || params.has('warm')) G.warm.update(dt); G.weather.update(dt, G.camera); G.lights.update(dt, G.camera); G.inspect.update(dt); G.audio.update?.(dt);
}
G.updaters = new Set();
function draw(dt) { G.render.render(G.scene, G.camera, dt); G.inspect.render(G.render.r); }
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.1, (t - last) / 1000 || .016); last = t; if (document.hidden) return; try { tick(dt); draw(dt); } catch (e) { if (!loop.err || t - loop.err > 3000) { loop.err = t; fail(e, 'loop'); } } G.render.adapt(dt); }

addEventListener('visibilitychange', () => { if (document.hidden && G.state?.playing) G.state.save('auto'); });
addEventListener('beforeunload', e => { if (!G.state?.playing || G.leaving) return; G.state.save('auto'); e.preventDefault(); e.returnValue = ''; });
addEventListener('error', e => G.errors.push('window: ' + e.message)); addEventListener('unhandledrejection', e => G.errors.push('promise: ' + (e.reason?.stack || e.reason)));
boot().catch(e => { console.error(e); G.errors.push('boot: ' + (e?.stack || e)); const w = $('#boot .what'); if (w) w.innerHTML = e.message === 'nogl' ? '這個瀏覽器無法使用 WebGL 2。<br><small>請更新瀏覽器，並確認已開啟硬體加速。</small><a href="classic.html">改玩經典版</a>' : '放映機卡住了，請重新整理。<br><a href="classic.html">或改玩經典版</a>'; window.__ready = 'error'; });
