// 電影導演：在真實的 3D 場景裡架機位、排人物走位、上字幕。序幕、對質、結局共用。
import * as THREE from 'three';
import { mergeGeometries } from 'three-addons';
import { G, clamp, damp, smooth, esc } from '../core/g.js';

const V = (p, y, z) => p?.isVector3 ? p.clone() : Array.isArray(p) ? new THREE.Vector3(...p) : new THREE.Vector3(p, y, z);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);      // 人偶局部 +z 為正面
let el = null, cur = null;

/** 場上臨時演員：不受行程控制，只在鏡頭裡存在 */
export function actor({ id, at, yaw = 0, pose = 'stand', hold, scale = 1, look }) {
  const g = G.npcs.figure?.(id, { pose, hold }); if (!g) return null; g.position.copy(V(at)); g.rotation.y = yaw; if (scale !== 1) g.scale.setScalar(scale); G.world.root.add(g);
  const a = { g, id, pose, t: Math.random() * 6, path: null, look };
  a.set = (p, o) => { a.pose = p; G.npcs.setPose?.(g, p, a.t, o); }; a.face = (p, sec = .5) => { a.turn = { to: yawTo(g.position, V(p)), sec }; };
  /** 走到某點；points 可為多點 */
  a.walk = (points, speed = 1.35, then) => { a.path = { pts: (Array.isArray(points[0]) || points[0]?.isVector3 ? points : [points]).map(V), speed, then, back: a.pose }; };
  a.tick = dt => { a.t += dt; if (a.path) { const to = a.path.pts[0], dx = to.x - g.position.x, dy = to.y - g.position.y, dz = to.z - g.position.z, L = Math.hypot(dx, dz), s = a.path.speed * dt; if (L <= s) { g.position.copy(to); a.path.pts.shift(); if (!a.path.pts.length) { const f = a.path.then; a.path = null; if (typeof f === 'string') a.pose = f; else f?.(a); if (!f) a.pose = 'stand'; } } else { g.position.x += dx / L * s; g.position.z += dz / L * s; g.position.y += dy * s / L; const y = Math.atan2(dx, dz); let d = (y - g.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; g.rotation.y += d * Math.min(1, dt * 9); a.pose = a.path.speed > 2.4 ? 'run' : 'walk'; } } else if (a.turn) { let d = (a.turn.to - g.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; g.rotation.y += d * Math.min(1, dt * 4 / a.turn.sec); if (Math.abs(d) < .01) a.turn = null; } G.npcs.setPose?.(g, a.pose, a.t, { speed: a.path?.speed, talk: a.talk > 0, look: a.look }); if (a.talk > 0) a.talk -= dt; };
  a.remove = () => { G.npcs.dispose?.(g); g.removeFromParent(); }; return a;
}
/** 登場人物本尊先離場，避免與演員重複 */
export const hideCast = on => { for (const n of G.npcs.list?.values?.() || []) { const o = n.obj || n.group || n.figure; if (!o?.isObject3D) continue; if (on) { n.cineVis ??= o.visible; n.offstage = true; o.visible = false; } else { n.offstage = false; if (n.cineVis !== undefined) o.visible = n.cineVis; n.cineVis = undefined; } } };
/** 臨時燈光 */
export const lamp = (zone, o) => { const e = G.lights.add({ pos: V(o.at), color: o.color || '#ffe0b0', intensity: o.i || 14, distance: o.d || 12, kind: o.dir ? 'spot' : 'point', dir: V(o.dir || [0, -1, 0]).normalize(), angle: o.angle || .55, penumbra: .7, shadow: !!o.shadow, zone, priority: o.p || 4, flicker: o.flicker }); return e; };

function panel() { if (el) return el; el = document.createElement('div'); el.id = 'cine'; el.innerHTML = '<button type="button" class="cine-skip">略過</button><button type="button" class="cine-main" aria-label="繼續"><small></small><p></p><i class="cine-dots"></i></button>'; G.ui.root.append(el); el.querySelector('.cine-main').addEventListener('click', () => cur?.next()); el.querySelector('.cine-skip').addEventListener('click', e => { e.stopPropagation(); cur?.skip(); }); window.addEventListener('keydown', e => { if (!cur || e.repeat || G.ui.stack.length) return; if (['Enter', 'KeyE', 'Space', 'ArrowRight'].includes(e.code)) { e.preventDefault(); cur.next(); } else if (e.code === 'Escape' && cur.canSkip) { e.preventDefault(); cur.skip(); } }); return el; }

/** 依序播放鏡頭。shots：
 *  { zone, cam:[x,y,z], look:[x,y,z], to:{cam,look}, fov, secs, figs:[{id,at,yaw,pose,hold}], lights:[…], cap, line|lines:[{who,text}], enter(ctx), tick(t,ctx,dt), leave(ctx), fade, sfx:[[秒,名稱,選項]], shake, wait } */
export function playShots(shots, { skip = true, music, after } = {}) {
  panel(); return new Promise(res => {
    const S = { i: -1, t: 0, line: 0, canSkip: skip, dead: false }, cam = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let ctx = null, busy = false; const T0 = G.state.S.time, prev = G.view, pin = G.world.pinned, torch = G.lights.torchOn, control = G.player.control;
    G.lights.torchOn = false; G.player.control = false; G.ui.cine(true); G.ui.letterbox(true); hideCast(true); el.classList.add('on'); el.querySelector('.cine-skip').hidden = !skip; const release = G.clock.pause(); if (music) G.audio.scene?.(music);
    const lines = s => s.lines || (s.line ? [{ text: s.line }] : []);
    const say = () => { const s = shots[S.i], L = lines(s)[S.line]; el.querySelector('small').textContent = s.cap || ''; const p = el.querySelector('p'); p.innerHTML = L ? (L.who ? `<b>${esc(L.who)}</b>` : '') + esc(L.text) : ''; el.classList.toggle('empty', !L && !s.cap); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); S.lt = 0; if (L?.actor && ctx) { const f = ctx.figs[L.actor]; if (f) f.talk = 1 + L.text.length * .11; } L?.on?.(ctx); };
    const clear = () => { if (!ctx) return; shots[S.i]?.leave?.(ctx); for (const f of Object.values(ctx.figs)) f?.remove(); for (const l of ctx.lights) G.lights.remove(l); ctx = null; };
    async function go(i) {
      if (S.dead) return; busy = true; const s = shots[i], soft = s?.fade !== 'cut' && (i > 0 || s?.fade); if (soft && S.i >= 0) await G.ui.fade(1, .45); if (S.dead) return; clear(); if (!s) { finish(false); return; } S.i = i; S.t = 0; S.line = 0; S.fx = [...(s.sfx || [])];
      if (s.time) G.state.S.time = s.time; const z = G.world.zone(s.zone) || G.world.current; G.world.pinned = z; G.world.enter(z, true); ctx = { figs: {}, lights: (s.lights || []).map(l => lamp(z?.id, l)), shot: s, S, data: {} }; for (const f of s.figs || []) { const o = actor(f); if (o) ctx.figs[f.key || f.id] = o; } s.enter?.(ctx); place(0); G.weather.snap(); G.lights.snap(G.camera); say(); if (soft || i === 0) await G.ui.fade(0, .55); busy = false;
    }
    function place(t) { const s = shots[S.i]; if (!s) return; const k = s.to ? smooth(clamp(t / (s.secs || 7), 0, 1)) * .999 : 0; a.set(...s.cam); b.set(...(s.look || [0, 1, 0])); if (s.to) { if (s.to.cam) a.lerp(V(s.to.cam), k); if (s.to.look) b.lerp(V(s.to.look), k); } cam.copy(a); look.copy(b); const c = G.camera, n = G.state.prefs.reduced ? 0 : (s.hand ?? .5) * .012; c.position.copy(cam); c.position.x += Math.sin(t * .9) * n; c.position.y += Math.sin(t * 1.3 + 1) * n; c.up.set(0, 1, 0); c.lookAt(look); const f = s.fov || 38; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } c.updateMatrixWorld(); }
    const view = (c, dt) => { if (S.i < 0 || !shots[S.i] || !ctx) return; S.t += dt; S.lt += dt; const s = shots[S.i]; for (const f of Object.values(ctx.figs)) f?.tick(dt); s.tick?.(S.t, ctx, dt); while (S.fx.length && S.t >= S.fx[0][0]) { const [, n, o] = S.fx.shift(); G.audio.sfx?.(n, o); } place(S.t); if (s.auto && S.t > s.auto && !busy) S.next(true); };
    S.next = auto => { if (busy || S.i < 0) return; const s = shots[S.i]; if (!auto && S.t < (s.wait || .35)) return; if (S.line < lines(s).length - 1) { S.line++; say(); G.audio.sfx?.('tick', { vol: .4 }); return; } go(S.i + 1); };
    S.skip = () => { if (S.dead || !skip) return; finish(true); };
    function finish(skipped) { S.dead = true; cur = null; const done = () => { clear(); G.state.S.time = T0; if (G.view === view) G.view = prev || null; G.world.pinned = pin || null; G.lights.torchOn = torch; G.player.control = control; el.classList.remove('on'); hideCast(false); G.ui.letterbox(false); G.ui.cine(false); release(); after?.(skipped); res(skipped ? 'skip' : 'done'); }; if (skipped) G.ui.fade(1, .3).then(done); else done(); }
    S.jump = i => go(i); G.view = view; cur = S; G.ui.fade(1, 0).then(() => go(0));
  });
}
export const cineActive = () => !!cur;
/** 測試用：直接推進 */
export const cineNext = () => cur?.next();

/** 分支劇情用的導演：await D.line(…)、D.cut(…)。對質戲使用 */
export async function director({ zone, figs = [], lights = [], music, time } = {}) {
  panel(); const cam = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), from = new THREE.Vector3(), fromL = new THREE.Vector3(); let shot = null, t = 0, adv = null, dead = false, lt = 0; const prev = G.view, torch = G.lights.torchOn, t0 = G.state.S.time, release = G.clock.pause(), lamps = [], F = {}, ticks = new Set();
  G.lights.torchOn = false; G.player.control = false; G.ui.cine(true); G.ui.letterbox(true); await G.ui.fade(1, .6); hideCast(true); if (time) G.state.S.time = time; const z = G.world.zone(zone) || G.world.current; G.world.pinned = z; G.world.enter(z, true); G.weather.snap(); for (const l of lights) lamps.push(lamp(z?.id, l)); for (const f of figs) { const o = actor(f); if (o) F[f.key || f.id] = o; } el.classList.add('on'); el.querySelector('.cine-skip').hidden = true; if (music) G.audio.scene?.(music);
  const view = (c, dt) => { if (dead) return; t += dt; lt += dt; for (const f of Object.values(F)) f.tick(dt); for (const k of ticks) k(dt, t); if (!shot) return; const k = shot.secs ? smooth(clamp(t / shot.secs, 0, 1)) : 1; if (shot.move) { a.lerpVectors(from, shot.cam, k); b.lerpVectors(fromL, shot.look, k); } else { a.copy(shot.cam); b.copy(shot.look); if (shot.drift) a.addScaledVector(shot.drift, Math.min(1, t / 14)); } const n = G.state.prefs.reduced ? 0 : .006; cam.copy(a); cam.x += Math.sin(t * .8) * n; cam.y += Math.sin(t * 1.1 + 1) * n; look.copy(b); c.position.copy(cam); c.up.set(0, 1, 0); c.lookAt(look); if (Math.abs(c.fov - shot.fov) > .01) { c.fov = damp(c.fov, shot.fov, shot.move ? 4 : 99, dt); c.updateProjectionMatrix(); } c.updateMatrixWorld(); };
  G.view = view;
  const D = {
    figs: F, lamps, ticks, zone: z, busy: false,
    /** 切到某機位；secs 有值時從目前位置推移過去 */
    cut(c, l, fov = 36, { secs = 0, drift } = {}) { from.copy(shot ? cam : V(c)); fromL.copy(shot ? look : V(l)); shot = { cam: V(c), look: V(l), fov, move: secs > 0, secs, drift: drift && V(drift) }; t = 0; if (!secs) { G.camera.fov = fov; G.camera.updateProjectionMatrix(); } },
    /** 對準某人的特寫；side 左右偏移、dist 距離、h 相對頭部高度 */
    on(key, { dist = 1.5, side = .45, h = 1.56, fov = 32, secs = 0, lift = 0 } = {}) { const f = F[key]; if (!f) return; const y = f.g.rotation.y, p = f.g.position, fx = Math.sin(y), fz = Math.cos(y); D.cut([p.x + fx * dist + fz * side, p.y + h + lift, p.z + fz * dist - fx * side], [p.x, p.y + h - .02, p.z], fov, { secs }); },
    line(who, text, { actor: key, cap = '', auto = 0 } = {}) { return new Promise(res => { el.querySelector('small').textContent = cap; const p = el.querySelector('p'); p.innerHTML = (who ? `<b>${esc(who)}</b>` : '') + esc(text); el.classList.remove('empty'); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); lt = 0; if (key && F[key]) F[key].talk = .8 + text.length * .11; const done = () => { if (adv !== done) return; adv = null; res(); }; adv = done; cur = { canSkip: false, next: () => { if (lt > .3) { G.audio.sfx?.('tick', { vol: .35 }); done(); } }, skip() { } }; if (auto) setTimeout(done, auto * 1000); }); },
    hush() { el.classList.add('empty'); el.querySelector('p').innerHTML = ''; el.querySelector('small').textContent = ''; },
    async close({ fade = true } = {}) { if (dead) return; if (fade) await G.ui.fade(1, .5); dead = true; cur = null; adv = null; for (const f of Object.values(F)) f.remove(); for (const l of lamps) G.lights.remove(l); if (time) G.state.S.time = t0; if (G.view === view) G.view = prev || null; G.world.pinned = null; G.lights.torchOn = torch; G.player.control = true; el.classList.remove('on'); hideCast(false); G.ui.letterbox(false); G.ui.cine(false); release(); G.camera.fov = G.state.prefs.fov; G.camera.updateProjectionMatrix(); },
  }; return D;
}

/** 觀眾席上的人影（只在過場存在）。facing：0 面向舞台；回傳移除函式 */
export function audience({ keep = .78, skipSeat = true } = {}) {
  /* 空出主角的座位，以及從那裡望向台中央麥克風的視線 */
  const seats = (G.world.hallSeats || []).filter(s => { if (!skipSeat) return true; const dx = s[0] - 3.6, dz = s[2] + 34.4, k = clamp((dx * -3.6 + dz * -5.66) / 45, 0, 1); return Math.hypot(dx, dz) > .5 && Math.hypot(dx + 3.6 * k, dz + 5.66 * k) > .4; }); if (!seats.length) return null; const pick = seats.filter((s, i) => ((i * 7919) % 100) < keep * 100).slice(0, 260), g = new THREE.Group(); g.name = '~audience';
  const body = new THREE.LatheGeometry([[.001, 0], [.2, 0], [.23, .2], [.235, .42], [.2, .54], [.09, .6], [.055, .66]].map(p => new THREE.Vector2(...p)), 14).scale(1, 1, .62), ear = x => new THREE.SphereGeometry(.03, 8, 6).scale(.45, 1.1, .8).translate(x, -.01, -.005), head = mergeGeometries([new THREE.SphereGeometry(.105, 18, 14).scale(.9, 1.18, 1.02), ear(.097), ear(-.097), new THREE.CylinderGeometry(.052, .062, .14, 12, 1, true).translate(0, -.13, -.015)]), hair = new THREE.SphereGeometry(.116, 20, 12, 0, Math.PI * 2, 0, 1.86).rotateX(-.62).scale(.93, 1.14, 1.05).translate(0, 0, -.006);     // 髮際斜切：前額高、後頸低
  const M = o => new THREE.MeshStandardMaterial({ roughness: .9, ...o }); const parts = [[body, M({}), .42, ['#1d2226', '#2b2320', '#23303a', '#3a2a26', '#1a1a1e', '#4a3f34', '#30383a']], [head, M({}), 1.2, ['#a9826a', '#b58d73', '#9c765f']], [hair, M({ roughness: .6 }), 1.235, ['#15110f', '#1c1613', '#0e0d0e', '#4b4744']]], m = new THREE.Matrix4(), sz = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (const [geo, mat, y, cols] of parts) { const I = new THREE.InstancedMesh(geo, mat, pick.length); pick.forEach((s, i) => { const r = k => ((i * 73 + k * 151) % 97) / 97; e.set(r(1) * .1 - .02, Math.PI + (r(2) - .5) * .5 + (s[3] || 0), (r(3) - .5) * .08); m.compose(V(s[0] + (r(4) - .5) * .06, s[1] + y + (r(5) - .5) * .09, s[2] + .02), q.setFromEuler(e), V(1, 1, 1)); if (geo === hair) { const w = r(6); m.multiply(w < .34 ? sz.makeScale(1.16, 1.3, 1.16).setPosition(0, -.03, -.012) : w < .6 ? sz.makeScale(1.03, 1.06, 1.05) : sz.identity()); } I.setMatrixAt(i, m); I.setColorAt(i, c.set(cols[(i * 13 + 5) % cols.length])); }); I.frustumCulled = false; g.add(I); }
  G.scene.add(g); return () => g.removeFromParent();
}
/** 投影在銀幕上的字卡。lines: [{t,size,y}]；回傳 mesh */
export function screenCard(lines, { at = [0, 4.3, -40.7], size = [9.6, 5.4], rot = 0, bg = '#07080a', ink = '#f4efe2' } = {}) { const c = document.createElement('canvas'); c.width = 1280; c.height = Math.round(1280 * size[1] / size[0]); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const l of lines) { x.font = `600 ${l.size || 80}px "Noto Serif TC","Songti TC",serif`; x.letterSpacing = (l.gap ?? 14) + 'px'; x.fillText(l.t, 640, c.height * (l.y ?? .5)); } for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; x.fillRect(Math.random() * 1280, Math.random() * c.height, 1 + Math.random() * 2, 1 + Math.random() * 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(...at); m.rotation.y = rot; G.scene.add(m); m.userData.end = () => { m.removeFromParent(); t.dispose(); m.geometry.dispose(); m.material.dispose(); }; return m; }
