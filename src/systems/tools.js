// 調查工具：選取、手持模型、瞄準與使用、工具列；痕跡、相機、錄音、放大鏡、望遠鏡各在 tools/ 底下。
// 操作：1–7 選工具（再按一次收起）、G 收起、C 相機、F 手電筒（舉著相機時為閃光燈）、左鍵使用、右鍵瞄準、滾輪調整或換工具、R 疊原照片／重播錄音。
import * as THREE from 'three';
import { G, clamp, damp, lerp, smooth, angleDiff } from '../core/g.js';
import { TOOLS, PEOPLE } from '../story/data.js';
import { buildModel } from './tools/models.js';
import { makeTraces, darkness } from './tools/traces.js';
import { makeFilm, makeShots } from './tools/shots.js';
import { makeCamera } from './tools/camera.js';
import { makeLens, makeScope, RIG_FOV } from './tools/optics.js';
import { makeRecorder } from './tools/recorder.js';

const SIZE = .4, TR = Math.tan(RIG_FOV * Math.PI / 360), BRIGHT = 1.4;
const ORDER = Object.entries(TOOLS).filter(([, t]) => t.slot > 0).sort((a, b) => a[1].slot - b[1].slot).map(([id]) => id);
const ICON = { magnifier: 'zoom', camera: 'camera', uv: 'uv', powder: 'print', luminol: 'drop', recorder: 'mic', scope: 'scope', torch: 'torch' };
const KEYS = { magnifier: '按住左鍵舉起　滾輪調整倍率', camera: '左鍵拍照　滾輪伸縮　右鍵閃光燈　C 放下', uv: '左鍵開關　右鍵收窄光束', powder: '按住左鍵刷粉　右鍵湊近', luminol: '左鍵噴灑', recorder: '左鍵錄音　R 重播　右鍵翻帶子', scope: '滾輪調整倍率　左鍵屏住呼吸　右鍵放下' };
const HOOK = { magnifier: ['magnifier'], uv: ['uv'], powder: ['powder', 'print'], luminol: ['luminol', 'blood'], recorder: ['recorder'] };
const TWO = new Set(['camera', 'powder', 'recorder', 'scope']);     // 佔用左手的工具：手電筒改夾在身上，光照舊

export function makeTools() {
  const rig = new THREE.Group(), models = {}, v = new THREE.Vector3(), w = new THREE.Vector3(), sway = [0, 0], S = () => G.state.S; rig.name = 'viewmodel'; G.camera.add(rig); rig.visible = false; G.lights.torchAt?.set(-.17, -.17, .02);
  const aux = new THREE.SpotLight('#8b2dff', 0, 14, .42, .85, 1.7); G.scene.add(aux, aux.target);
  const T = { scene: G.scene, rig, aux, k: 0, lum: .2, lensUp: 0, blur: 0, mute: false, busy: false, inLens: false, ready: false, npcObj: n => [n?.obj, n?.group, n?.root, n?.fig, n?.model, n?.body].map(o => o?.isObject3D ? o : o?.obj?.isObject3D ? o.obj : null).find(Boolean) || null };
  let shown = null, eq = 0, want = null, aim = false, use = false, kick = 0, t = 0, carried = -9, prev = null, ly = 0, lp = 0, lagX = 0, lagY = 0, lamp = 0, narrow = 0, uvOn = false, sprayT = 0, brushT = 0, brushK = 0, blurred = false, up = false, brightT = 0, brightSaid = -99, hookT = 0, hookOn = null, torchEq = 0, luxT = 0, viewCls = false, hidden = false, zoomed = false;

  /** p 點實際受到的光（含遮蔽）。mode 'uv'：連手電筒直射也算 */
  T.lux = (p, mode) => {
    let s = G.lights.ambient.i * .12; for (const e of G.lights.emitters) { if (!e.lit() || !G.world.isVisible(e.zone)) continue; const d2 = e.pos.distanceToSquared(p); if (d2 > e.distance * e.distance) continue; let k = e.intensity * e.level / (1 + d2); if (k < .06) continue; const d = Math.sqrt(d2); v.subVectors(p, e.pos).divideScalar(Math.max(d, .001)); if (e.kind === 'spot' && e.dir) { w.copy(e.dir).normalize(); const a = Math.acos(clamp(v.dot(w), -1, 1)), A = e.angle || .6; k *= 1 - smooth((a - A * .6) / (A * .5)); if (k < .06) continue; } k *= 1 - (d / e.distance) ** 4;
      if (d > .6) { const from = e.pos.clone().addScaledVector(v, Math.min(.35, d * .3)); if (G.physics.blocked(from, p, { slack: .1, predicate: m => !m.see && !m.node })) k *= .06; } s += k; }
    if (mode && G.lights.torch.intensity > 4) { const L = G.lights.torch; v.subVectors(p, L.position); const d = v.length(); w.copy(L.userData.dir || v).normalize(); const a = Math.acos(clamp(v.divideScalar(Math.max(d, .01)).dot(w), -1, 1)); s += 34 / (1 + d * d) * (1 - smooth((a - .16) / .32)); }
    return s;
  };
  T.film = makeFilm(T); const shots = T.shots = makeShots(T);
  let empty = -1e4; const has = id => id === 'torch' || G.story.hasTool(id), owned = () => ORDER.filter(has);
  const free = () => G.state.playing && !G.ui.blocking() && !G.interact.sealed && !G.interact.carrying && !G.view && !G.closeup?.active && !G.inspect?.active;
  const usable = () => free() && G.input.active() && !G.player.tween && G.frame - carried > 2;
  const model = id => models[id] ||= buildModel(id, rig);

  const api = T.api = {
    active: null, traces: null, camera: null, recorder: null, lux: T.lux,
    /** 目前是否舉在眼前（觀景窗、望遠鏡、放大鏡） */
    get raised() { return up && T.k > .6; }, get torchOn() { return G.lights.torchOn; }, get uvOn() { return uvOn; },
    /** 取用工具。沒有這件工具時不做任何事 */
    select(id, { silent } = {}) {
      if (!id || id === 'none') return api.holster(); if (id === 'torch') return api.torch(true); if (!ORDER.includes(id) || !has(id)) return false; if (api.active === id) return true; leave(); api.active = want = id; up = id === 'camera' || id === 'scope'; if (id === 'uv') uvOn = true; G.state.obj('tool', id); if (!silent) G.audio?.sfx?.('cloth', { vol: .45 }); hud(); if (G.interact.focus) G.bus.emit('focus', G.interact.focus); return true;
    },
    /** 收起工具 */
    holster({ silent } = {}) { if (!api.active) return false; leave(); api.active = want = null; up = false; G.state.obj('tool', 0); if (!silent) G.audio?.sfx?.('cloth', { vol: .35, rate: .9 }); G.ui.tools(''); return true; },
    /** 手電筒開關 */
    torch(on = !G.lights.torchOn) { if (on === G.lights.torchOn) return on; G.lights.torchOn = on; G.state.obj('torch', on ? 1 : 0); G.audio?.sfx?.('switch', { vol: .7 }); G.bus.emit('torch', { on }); return on; },
    /* —— 契約：痕跡 —— */
    addTrace: (zone, o) => T.traces.add(zone, o), trace: id => T.traces.get(id), revealTrace: id => { const x = T.traces.get(id); if (x) T.traces.reveal(x); },
    /* —— 契約：相機 —— */
    capture: o => T.camera.capture(o), addVantage: o => T.camera.addVantage(o), addSubject: o => T.camera.addSubject(o), removeSubject: id => T.camera.removeSubject(id),
    renderShot: o => shots.renderShot(o), photo: id => shots.photo(id), photoMat: id => shots.photoMat(id),
    photos: () => T.camera.photos(), photoInfo: id => T.camera.photoInfo(id), photoURL: id => S().photos.find(p => String(p.id) === String(id))?.url || shots.photo(id)?.toDataURL('image/jpeg', .88) || '', keep: (id, on) => T.camera.keep(id, on), removePhoto: id => T.camera.removePhoto(id),
    /* —— 契約：錄音 —— */
    record: o => T.recorder.record(o), heard: o => T.recorder.heard(o), playRecording: (x, o) => T.recorder.play(x, o), get recording() { return T.recorder.active; },
    /** 世界建好後呼叫一次 */
    ready() {
      T.ready = true; T.recorder.tap(); T.camera.defaults(); shots.fill();
      const cap = G.ui.caption; G.ui.caption = (text, secs, who) => { if (who && text && !T.mute) T.recorder.heard({ who: Object.keys(PEOPLE).find(k => PEOPLE[k].name === who) || who, text, secs }); return cap.call(G.ui, text, secs, who); };
      if (G.npcs && !G.npcs.missing && G.npcs.say) { const say = G.npcs.say; G.npcs.say = (id, text, secs, ...a) => { T.recorder.heard({ who: id, text, secs, at: G.npcs.get?.(id)?.pos }); return say.call(G.npcs, id, text, secs, ...a); }; }
    },
    update,
  };
  T.traces = api.traces = makeTraces(T); T.camera = api.camera = makeCamera(T); T.recorder = api.recorder = makeRecorder(T); api.shots = shots; T.scope = makeScope(T); api.darkness = darkness; T.recorder.tap();
  const restore = () => { G.lights.torchOn = !!S().obj.torch; const id = S().obj.tool; if (id && has(id) && id !== 'camera' && id !== 'scope') api.select(id, { silent: true }); if (id === 'uv') uvOn = false; }; G.bus.on('resume', restore);

  /* 收起前的善後 */
  function leave() { const id = api.active; if (!id) return; if (id === 'powder') T.traces.settle(); if (id === 'recorder' && T.recorder.active) T.recorder.stop(); if (id === 'camera' || id === 'scope') { G.player.zoom = 1; } use = aim = false; T.lensUp = 0; }
  function hud() { const L = owned(); G.ui.tools(`<div class="tb">${L.map(id => `<span class="${id === api.active ? 'on' : ''}">${G.ui.ic(ICON[id], 22)}<small>${TOOLS[id].slot}</small></span>`).join('')}</div>${api.active ? `<p><b>${TOOLS[api.active].name}</b>${KEYS[api.active]}</p>` : ''}`); }
  const toggle = id => { if (!usable()) return; if (!has(id)) { if (performance.now() - empty > 2500) { empty = performance.now(); G.ui.toast('工具包的這一格還是空的。'); } return; } if (api.active === id) { api.holster(); if (prev && id === 'camera') { const p = prev; prev = null; api.select(p); } } else { prev = id === 'camera' ? api.active : null; api.select(id); } };
  ORDER.forEach(id => G.bus.on('press:tool' + TOOLS[id].slot, () => toggle(id))); G.bus.on('press:camera', () => toggle('camera')); G.bus.on('press:holster', () => { if (!usable()) return; prev = null; api.holster(); });
  G.bus.on('press:torch', () => { if (!usable()) return; if (api.active === 'camera' && up) T.camera.toggleFlash(); else if (has('torch')) api.torch(); });
  G.bus.on('press:rotate', () => { if (!usable()) return; if (api.active === 'camera' && up) T.camera.toggleRef(); else if (api.active === 'recorder') replay(); });
  G.bus.on('wheel', d => {
    if (!usable() || G.interact.grab) return; const id = api.active; if (id === 'camera' && up) return T.camera.wheel(d); if (id === 'scope' && up) return T.scope.wheel(d); if (id === 'magnifier' && T.k > .5) return T.lens.wheel(d); if (!id && G.input.buttons[2]) { G.player.zoom = clamp(G.player.zoom * (d > 0 ? .88 : 1.14), 1.3, 3.2); return; }
    const L = [null, ...owned().filter(x => x !== 'camera')]; if (L.length < 3) return; const i = Math.max(0, L.indexOf(id)), n = L[(i + d + L.length) % L.length]; prev = null; if (n) api.select(n); else api.holster();
  });
  G.bus.on('mouse:0', down => {
    if (!down) { if (use && api.active === 'powder') T.traces.settle(); use = false; return; } if (!usable() || !api.active) return; use = true; const id = api.active; G.ui.tools('');
    if (id === 'camera') { if (T.k > .8) shoot(); } else if (id === 'uv') { uvOn = !uvOn; G.audio?.sfx?.('switch', { vol: .6, rate: 1.2 }); } else if (id === 'recorder') { if (T.recorder.active) T.recorder.stop(); else { T.recorder.start(); hook(true); } } else if (id === 'luminol') sprayT = Math.min(sprayT, .02);
  });
  G.bus.on('mouse:2', down => { if (!api.active) return; G.player.zoom = 1; if (!down) { aim = false; return; } if (!usable()) return; aim = true; const id = api.active; if (id === 'camera') T.camera.toggleFlash(); else if (id === 'scope') { up = !up; G.audio?.sfx?.('cloth', { vol: .3 }); } else if (id === 'recorder') { aim = false; G.journal?.open?.('notes', { sub: 'tapes' }); } });
  G.bus.on('tool', () => { if (G.state.playing) hud(); }); G.bus.on('dialogue', e => { if (e?.on && T.recorder.playing) T.recorder.halt(); }); G.bus.on('beforesave', () => { if (api.active === 'powder') T.traces.settle(); });

  function shoot() { const p = T.camera.capture(); if (!p) return; kick = 1; for (const t of G.interact.targets.values()) { const f = t.tools?.camera; if (f && p.tags.includes(t.photoTag === true ? t.id : t.photoTag || t.id)) typeof f === 'function' ? f(p, t) : G.ui.caption(f); } }
  function replay() { const R = T.recorder; if (R.playing) { R.halt(); return; } if (R.active) R.stop(); const x = S().recordings.at(-1); if (!x) { G.audio?.sfx?.('switch', { vol: .4 }); return; } G.audio?.sfx?.('switch', { vol: .6 }); G.ui.tools(`<p><b>重播</b>${G.ui.esc(x.label)}</p>`); R.play(x, { onLine: (l, d) => { G.ui.caption(l.text, d + .3, PEOPLE[l.who]?.name || l.who || undefined); } }); }
  /* 對準互動目標使用工具：目標自己寫的反應（t.tools） */
  function hook(now, dt = 0) { const f = G.interact.focus, id = api.active, k = HOOK[id]?.find(x => f?.tools?.[x]); if (!k) { hookT = 0; hookOn = null; return; } if (hookOn === f.id + k) return; hookT += dt; if (!now && hookT < .8) return; hookT = 0; hookOn = f.id + k; const r = f.tools[k]; if (typeof r === 'function') r(f, G.interact.hit); else if (r) G.ui.caption(r); }
  function tooBright(p, dt) { if (T.lux(p, 'uv') < BRIGHT) { brightT = 0; return; } brightT += dt; if (brightT > .5 && t - brightSaid > 16) { brightSaid = t; G.ui.caption('房間太亮了。'); } }

  function update(dt) {
    t += dt; if (G.interact.carrying) carried = G.frame; const P = G.player, cam = G.camera, ray = P.ray, show = free() && !P.tween, id = api.active, calm = G.state.prefs.reduced ? .25 : 1; if (!show) use = aim = false; T.auxUsed = false; T.blur = 0;
    /* 換手 */
    if (shown !== want || !show) { eq = Math.max(0, eq - dt * 5.5); if (eq <= 0 && shown !== want) { if (shown) models[shown].obj.visible = false; shown = want; T.k = 0; if (shown) model(shown); } } else if (shown) eq = Math.min(1, eq + dt * 3.4);
    const cur = shown && models[shown], raise = show && shown === id && eq > .3 && (id === 'camera' || id === 'scope' ? up : id === 'magnifier' ? use || aim : id === 'uv' ? use || aim : id === 'powder' ? use : id === 'recorder' ? T.recorder.active || T.recorder.playing : id === 'luminol' ? use || aim : false); T.k = damp(T.k, raise ? 1 : 0, raise ? (up ? 7.5 : 9) : 11, dt); if (T.k < .002) T.k = 0; const k = T.k;
    luxT -= dt; if (luxT < 0) { luxT = .25; const l = T.lux(ray.origin); T.lumW = clamp(.05 + l * .16, .05, .85); } T.lum = damp(T.lum, T.lumW ?? .2, 5, dt);

    aimK = damp(aimK, aim ? 1 : 0, 8, dt);
    /* 視野縮放：每格重設，避免被一般右鍵縮放蓋掉 */
    if (id === 'camera' && up && show) { P.zoom = lerp(1, T.camera.zoom(), smooth(k)); zoomed = true; } else if (id === 'scope' && up && show && k > .45) { P.zoom = G.state.prefs.fov / T.scope.fov(); zoomed = true; } else if (id && id !== 'recorder' && (k > .02 || aimK > .02 || aim)) { P.zoom = 1 + (id === 'magnifier' ? .18 * k : id === 'uv' ? narrow * .3 : id === 'powder' ? .18 * k + aimK * 2.1 : .18 * k + aimK * 1.15); zoomed = true; } else if (zoomed) { P.zoom = 1; zoomed = false; }
    T.camera.update(dt, shown === 'camera' ? k * (show ? 1 : 0) : 0);
    T.scope.holding = id === 'scope' && use; T.scope.update(dt, shown === 'scope' && show ? k : 0, sway); if (sway[0] || sway[1]) { cam.rotation.x += sway[0]; cam.rotation.y += sway[1]; cam.updateMatrixWorld(); cam.getWorldDirection(ray.dir); if (k > .8 && G.scene.fog.density > .006) G.scene.fog.density = Math.max(.006, G.scene.fog.density * .55); }
    const view = (shown === 'camera' || shown === 'scope') && k > .66 && show, lensing = shown === 'magnifier' && k > .4; if (view !== viewCls) { viewCls = view; G.ui.hud.classList.toggle('t-view', view); if (view) G.ui.tools(''); } if (lensing !== hidden) { hidden = lensing; G.ui.hud.classList.toggle('t-lens', lensing); }

    /* 使用 */
    if (show && shown === id && id) {
      if (id === 'powder') { const on = use && k > .55; brushT -= dt; const hit = on && T.traces.brush(dt); brushK = damp(brushK, hit ? 1 : 0, 9, dt); if (hit) { if (brushT <= 0) { brushT = .27; G.audio?.sfx?.('brush', { vol: .4 }); } hook(false, dt); } }
      if (id === 'luminol') { sprayT -= dt; if (use && sprayT <= 0 && k > .35) { sprayT = .55; kick = 1; G.audio?.sfx?.('spray', { vol: .6 }); cur.obj.updateWorldMatrix(true, true); T.traces.spray(cur.parts.pump.obj.localToWorld(new THREE.Vector3(0, .013, -.05))); hook(true); const h = G.physics.ray(ray.origin, ray.dir, 3, { predicate: m => !m.player }); if (h) tooBright(w.copy(h.point).addScaledVector(h.normal, .06).clone(), 1); } }
      if (id === 'uv' && uvOn) { const h = G.physics.ray(ray.origin, ray.dir, 4, { predicate: m => !m.player && !m.see }); hook(false, dt); if (h) { luxB -= dt; if (luxB < 0) { luxB = .2; tooBright(h.point.addScaledVector(h.normal, .06), .2); } } }
      if (id === 'magnifier' && k > .8) hook(false, dt);
    } else brushK = damp(brushK, 0, 9, dt);
    if (!use && id !== 'uv' && id !== 'recorder' && !aim) { hookT = 0; if (id !== 'magnifier' || k < .2) hookOn = null; } if (hookOn && !hookOn.startsWith(G.interact.focus?.id || '~')) hookOn = null;

    /* 紫外線燈 */
    const lit = shown === 'uv' && uvOn && show && eq > .5; lamp = damp(lamp, lit ? (Math.random() > .985 ? .7 : 1) : 0, lit ? 7 : 16, dt); narrow = damp(narrow, aim && shown === 'uv' ? 1 : 0, 7, dt); const B = T.traces.shared; B.bi.value = lamp * (1 + narrow * .5);
    if (lamp > .01) { v.set(.09, -.075, -.15).applyMatrix4(cam.matrixWorld); B.bp.value.copy(v); w.copy(ray.origin).addScaledVector(ray.dir, clamp(G.interact.hit?.dist || 2.4, .7, 5)); B.bd.value.subVectors(w, v).normalize(); const A = lerp(.44, .22, narrow); B.bc.value.set(Math.cos(A), Math.cos(A * .5)); if (!T.auxUsed) { aux.position.copy(v); aux.target.position.copy(v).add(B.bd.value); aux.target.updateMatrixWorld(); aux.color.set('#8b2dff'); aux.angle = A * 1.05; aux.penumbra = .9; aux.distance = 9; aux.intensity = lamp * lerp(15, 32, narrow); T.auxUsed = true; } }
    if (!T.auxUsed) aux.intensity = 0; const L = G.lights.torch; B.ti.value = L.intensity / 130; if (B.ti.value > .02) { B.tp.value.copy(L.position); B.td.value.copy(L.userData.dir || ray.dir); B.tc.value.set(Math.cos(L.angle), Math.cos(L.angle * .55)); }
    T.traces.update(dt); T.recorder.update(dt, shown === 'recorder' ? cur.parts : null); if (T.blur || blurred) { G.render.grade.blur = damp(G.render.grade.blur, T.blur, 14, dt); blurred = !!T.blur || G.render.grade.blur > .002; if (!blurred) G.render.grade.blur = 0; }

    /* —— 手持模型 —— */
    const torchShow = show && G.lights.torchOn && !(shown && TWO.has(shown)) && !view; torchEq = damp(torchEq, torchShow ? 1 : 0, 8, dt); if (torchEq < .004) torchEq = 0;
    rig.visible = (!!cur && eq > 0) || torchEq > 0; if (!rig.visible) { ly = P.syaw; lp = P.spitch; return; }
    const f = Math.tan(cam.fov * Math.PI / 360) / TR, ax = clamp(cam.aspect / 1.6, .55, 1); rig.scale.set(SIZE * f, SIZE * f, SIZE);
    const dx = clamp(angleDiff(ly, P.syaw), -.2, .2), dy = clamp(P.spitch - lp, -.2, .2); ly = P.syaw; lp = P.spitch; lagX = damp(lagX, clamp(dx / Math.max(dt, .004) * .012, -.055, .055) * calm, 9, dt); lagY = damp(lagY, clamp(-dy / Math.max(dt, .004) * .012, -.045, .045) * calm, 9, dt); kick = Math.max(0, kick - dt * 4.5);
    const bob = P.bob * calm * (1 - k * .75), bx = Math.cos(P.bobT) * .013 * bob, by = -Math.abs(Math.sin(P.bobT)) * .016 * bob, br = Math.sin(t * 1.35) * .0032 * calm, br2 = Math.sin(t * .9 + 1) * .0024 * calm;
    if (cur) {
      const { def, obj, parts } = cur, e = smooth(eq), s = smooth(k); obj.visible = eq > 0 && !(view && k > .74); const [hp, hr] = def.hip, [up_, ur] = def.use;
      obj.position.set(lerp(hp[0] * ax, up_[0], s) + lagX * (1 - s * .6) + bx + br2, lerp(hp[1], up_[1], s) + lagY * (1 - s * .6) + by + br - (1 - e) * .26 + P.dip * .3, lerp(hp[2], up_[2], s) + (1 - e) * .05); obj.rotation.set(lerp(hr[0], ur[0], s) - (1 - e) * .75 + lagY * 1.4, lerp(hr[1], ur[1], s) + lagX * 1.6, lerp(hr[2], ur[2], s) + lagX * 1.3 + bx * 1.2 + (1 - e) * .2);
      if (shown === 'powder') { const a = t * 21; obj.position.x += Math.sin(a) * .017 * brushK; obj.position.y += Math.cos(a * .5) * .006 * brushK; obj.rotation.z += Math.sin(a + .6) * .16 * brushK; parts.plume.obj.rotation.x = FWDX + .1 * brushK; parts.plume.obj.rotation.z = -Math.cos(a) * .34 * brushK; }
      if (shown === 'luminol') { const p = Math.sin(Math.min(1, kick) * Math.PI); parts.pump.obj.position.y = .084 - .010 * p; obj.position.z += .008 * p; obj.rotation.x += .05 * p; }
      if (shown === 'uv') { parts.glass.emissiveIntensity = lamp * 1.7; parts.sw.obj.position.z = damp(parts.sw.obj.position.z, uvOn ? -.041 : -.031, 20, dt); }
      if (shown === 'camera' && kick) obj.rotation.x += .03 * kick;
      if (shown === 'magnifier') { T.lens ||= makeLens(T, cur); T.lens.update(dt, k); if (k > .1) { obj.position.x += Math.sin(t * 1.1) * .0016 * calm; obj.position.y += Math.sin(t * 1.7) * .0013 * calm; } } else T.lensUp = 0;
    } else T.lensUp = 0;
    const tm = torchEq > 0 ? model('torch') : models.torch; if (tm) { tm.obj.visible = torchEq > 0; if (torchEq > 0) { const [hp, hr] = tm.def.hip, o = 1 - torchEq, r = shown && eq > .2 ? 1 : 0; torchSide = damp(torchSide, r, 7, dt); tm.obj.position.set(lerp(hp[0], hp[0] - .02, torchSide) * ax + lagX + bx * .8, hp[1] + lagY + by - o * .28 - br, hp[2] + o * .05); tm.obj.rotation.set(hr[0] - o * .8 + lagY * 1.4, hr[1] + lagX * 1.6, hr[2] - lagX); tm.parts.lens.m.color.copy(G.lights.torch.intensity > 8 ? tm.parts.lens.on : tm.parts.lens.off); } }
  }
  let luxB = 0, torchSide = 0, aimK = 0; const FWDX = -Math.PI / 2;
  return api;
}
