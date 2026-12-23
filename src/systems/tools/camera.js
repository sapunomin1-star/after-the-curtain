// 相機：觀景窗、測光、對焦、快門與閃光、顯影、相簿、畫面裡認得出的人與物、原照片疊圖對位。
import * as THREE from 'three';
import { G, clamp, damp } from '../../core/g.js';
import { PHOTO } from '../../world/layout.js';

const MAX = 40, W = 432, H = 288, ASPECT = W / H, WIDE = 54, TELE = 13, rad = Math.PI / 180;
const FILL = .84;                                    // 底片框佔畫面高度的比例

export function makeCamera(T) {
  const subjects = new Map(), vantages = new Map(), cam = new THREE.PerspectiveCamera(50, ASPECT, .06, 220), v = new THREE.Vector3(), w = new THREE.Vector3(), M = new THREE.Matrix4();
  const vf = document.createElement('div'); vf.id = 'vf'; vf.innerHTML = `<div class="vf-frame"><i class="c a"></i><i class="c b"></i><i class="c d"></i><i class="c e"></i><div class="vf-ref"></div><div class="vf-focus"><i></i><i></i></div><div class="vf-par"></div></div><div class="vf-meter"><i></i><b></b><span></span></div><div class="vf-foot"><span class="vf-n"></span><span class="vf-d"></span><span class="vf-z"></span><span class="vf-f"></span></div><div class="vf-shut"></div>`; G.ui.hud.append(vf);
  const $ = s => vf.querySelector(s), frame = $('.vf-frame'), refEl = $('.vf-ref'), prism = $('.vf-focus'), needle = $('.vf-meter i'), meterTxt = $('.vf-meter span'), nEl = $('.vf-n'), dEl = $('.vf-d'), zEl = $('.vf-z'), fEl = $('.vf-f'), shut = $('.vf-shut');
  const tray = document.createElement('div'); tray.id = 'develop'; G.ui.hud.append(tray);
  let fov = 44, goal = 44, focus = 3, meter = 0, lum = 0, lumT = 0, cool = 0, glow = 0, warm = 0, txt = {}, ref = null, near = null, sees = null, told = false;
  const S = () => G.state.S, put = (e, k, s) => { if (txt[k] !== s) { txt[k] = s; e.textContent = s; } };
  const fillOf = () => Math.min(FILL, .94 * innerWidth / (ASPECT * innerHeight));
  const camFov = f => 2 * Math.atan(Math.tan(f * rad / 2) / fillOf()) / rad, frameFov = () => 2 * Math.atan(Math.tan(G.camera.fov * rad / 2) * fillOf()) / rad;
  /** 底片框目前看出去的攝影機 */
  function filmCam() { G.camera.updateMatrixWorld(); cam.position.setFromMatrixPosition(G.camera.matrixWorld); cam.quaternion.setFromRotationMatrix(M.extractRotation(G.camera.matrixWorld)); cam.fov = clamp(T.api.active === 'camera' && T.k > .5 ? frameFov() : 44, 4, 90); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam; }

  /* —— 畫面裡有什麼 —— */
  const inFrame = p => { v.copy(p).project(cam); return v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .97; };
  const seen = (p, skip) => !G.physics.blocked(cam.position, p, { slack: .12, predicate: m => !m.see && !m.player && (!skip || !skip(m)) });
  const big = (r, d, min = .012) => r / Math.max(.05, d) / Math.tan(cam.fov * rad / 2) > min;
  function scan() {
    const tags = [], who = [], at = new THREE.Vector3();
    for (const t of G.interact.targets.values()) { if (!t.photoTag || !G.interact.live(t)) continue; G.interact.center(t, at); const d = at.distanceTo(cam.position), r = t.photoR || (t.box ? Math.max(...t.box.half) : .15); if (d < (t.photoRange || 45) && inFrame(at) && big(r, d) && seen(at, m => m.target === t || (t.node && m.node === t.node))) tags.push(t.photoTag === true ? t.id : t.photoTag); }
    for (const s of subjects.values()) { if (s.zone && !G.world.isVisible(s.zone)) continue; if (s.enabled && !s.enabled()) continue; const o = s.obj?.obj || s.obj; if (o) { if (!o.visible) continue; o.getWorldPosition(at); if (s.off) at.add(w.set(...s.off)); } else at.set(...(s.at.isVector3 ? s.at.toArray() : s.at)); const d = at.distanceTo(cam.position); if (d < (s.range || 60) && inFrame(at) && big(s.r || .15, d, s.min) && seen(at, m => m.node && o && m.node.obj === o)) tags.push(s.id); }
    for (const [id, n] of G.npcs?.list?.entries?.() || []) { const p = n.pos; if (!p || (n.zone && !G.world.isVisible(n.zone)) || T.npcObj(n)?.visible === false) continue; const d = at.copy(p).distanceTo(cam.position); if (d > 45) continue; let hit = 0; for (const h of [1.55, 1.15]) { at.copy(p); at.y += h * (n.activity === 'sit' || n.pose === 'sit' ? .76 : 1); if (inFrame(at) && big(.14, d, .009) && seen(at, m => m.npc || m.target?.id === id)) { hit = 1; break; } } if (hit) { tags.push(id); who.push({ id, zone: n.zone || G.world.at(p)?.id, at: p.toArray().map(x => +x.toFixed(1)), activity: n.activity || '' }); } }
    who.sort((a, b) => a.id < b.id ? -1 : 1); for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) if (Math.hypot(who[i].at[0] - who[j].at[0], who[i].at[2] - who[j].at[2]) < 4.5 && Math.abs(who[i].at[1] - who[j].at[1]) < 2) tags.push(who[i].id + '+' + who[j].id);
    return { tags: [...new Set(tags)], who };
  }

  /* —— 閃光 —— */
  function flashOn() { const t = G.lights.torch, s = { p: t.position.clone(), g: t.target.position.clone(), i: t.intensity, a: t.angle, n: t.penumbra, d: t.distance, c: t.color.clone(), u: t.shadow.autoUpdate }; t.position.copy(cam.position).add(w.set(-.03, .16, -.02).applyQuaternion(cam.quaternion)); t.target.position.copy(t.position).add(w.set(0, -.02, -4).applyQuaternion(cam.quaternion)); t.target.updateMatrixWorld(); t.updateMatrixWorld(); t.color.set('#eef4ff'); t.intensity = 420; t.angle = clamp(cam.fov * rad * 1.05, .5, 1.05); t.penumbra = .45; t.distance = 30; t.shadow.needsUpdate = true; return () => { t.position.copy(s.p); t.target.position.copy(s.g); t.target.updateMatrixWorld(); t.intensity = s.i; t.angle = s.a; t.penumbra = s.n; t.distance = s.d; t.color.copy(s.c); t.shadow.needsUpdate = true; }; }
  /* 被閃到或聽見快門的人會起戒心 */
  function disturb(flash) { const o = G.player.ray.origin; for (const [id, n] of G.npcs?.list?.entries?.() || []) { if (!n.pos || (n.zone && !G.world.isVisible(n.zone))) continue; const d = n.pos.distanceTo(o); if (d > (flash ? 16 : 4.5)) continue; w.copy(n.pos); w.y += 1.5; if (G.physics.blocked(o, w, { slack: .4, predicate: m => !m.see && !m.npc })) continue; const s = S().npc[id] ||= {}; s.alert = clamp((s.alert || 0) + (flash ? 9 : 4), 0, 100); G.npcs.remember?.(id, 'photo', { flash, zone: G.world.current?.id }); G.npcs.lookAt?.(id, o.clone()); } }

  /* —— 機位比對 —— */
  function evaluate(z) {
    if (!z.look) return 0; const e = w.copy(G.camera.position), pos = Math.hypot(e.x - z.pos[0], (e.y - z.pos[1]) * .8, e.z - z.pos[2]), p = clamp(1 - (pos - z.r * .35) / (z.r * .9), 0, 1); if (!p) return 0; G.camera.getWorldDirection(v); const d = new THREE.Vector3(...z.look).sub(new THREE.Vector3(...z.pos)).normalize(), ang = v.angleTo(d) / rad, f = Math.abs(Math.log(frameFov() / z.fov)); z.err = { pos, ang, f }; if (z.blocked) return p * clamp(1.4 - ang / 26, 0, 1);
    return p * clamp(1 - (ang - .9) / 3.6, 0, 1) * clamp(1 - (f - .05) / .16, 0, 1);
  }
  const holds = z => !z.photo || G.story.has(z.photo) || G.story.hasItem(z.photo);
  function match(dt) {
    let best = null, m = 0; near = null; for (const z of vantages.values()) { if (z.zone && G.world.current?.id !== z.zone) continue; if (!holds(z)) continue; const d = Math.hypot(G.camera.position.x - z.pos[0], G.camera.position.y - z.pos[1], G.camera.position.z - z.pos[2]); if (d < z.r * 2.2 && !z.told) { z.told = true; try { z.onNear?.(z); } catch (e) { console.error(e); } } const k = evaluate(z); if (k > m || !best) { best = z; m = k; } }
    sees = best; const show = best && !best.blocked && !S().obj['van:' + best.id] ? m : 0, was = warm; warm = damp(warm, show, show > warm ? 3.2 : 5, dt); if (was < .8 && warm >= .8) G.audio?.sfx?.('tick', { vol: .3, rate: .7 }); near = m > .62 ? best : null; return warm;
  }

  /* —— 原照片疊圖 —— */
  const REF = ['zhaophoto'], refOn = () => !!S().obj['cam.ref'];
  const refId = () => { const a = [...new Set([...REF, ...[...vantages.values()].map(z => z.photo).filter(Boolean)])]; return a.find(id => G.story.has(id) || G.story.hasItem(id)) || null; };
  function drawRef() { const id = refOn() ? refId() : null; if (ref === id) return; ref = id; refEl.innerHTML = ''; if (!id) return; const p = T.shots.plate(id); if (!p) { ref = null; return; } const c = document.createElement('canvas'), k = Math.min(1, 900 / p.canvas.width); c.width = p.canvas.width * k; c.height = p.canvas.height * k; c.getContext('2d').drawImage(p.canvas, 0, 0, c.width, c.height); refEl.append(c); const [a, b, d, e] = p.crop; Object.assign(refEl.style, { left: a * 100 + '%', top: b * 100 + '%', width: (d - a) * 100 + '%', height: (e - b) * 100 + '%' }); }

  /* —— 儲存 —— */
  function encode(c) { let u = '', k = .74; do { u = c.toDataURL('image/jpeg', k); k -= .07; } while (u.length > 23000 && k > .34); if (u.length > 40000) { const n = document.createElement('canvas'); n.width = 324; n.height = 216; n.getContext('2d').drawImage(c, 0, 0, 324, 216); u = n.toDataURL('image/jpeg', .5); } return u; }
  function trim() { const P = S().photos; while (P.length > MAX) { let i = P.findIndex(p => !p.keep); if (i < 0) i = 0; const [p] = P.splice(i, 1); T.shots.forget(String(p.id)); if (!trim.told) { trim.told = true; G.ui.toast('相簿滿了，最早的一張已經抽掉。', ''); } } }
  function develop(p, c) { tray.innerHTML = ''; const d = document.createElement('figure'), i = document.createElement('div'); i.className = 'im'; c.style.cssText = ''; i.append(c); d.append(i); tray.append(d); void d.offsetWidth; d.classList.add('in'); G.audio?.sfx?.('paper', { vol: .35, delay: .25 }); clearTimeout(develop.a); clearTimeout(develop.b); develop.a = setTimeout(() => d.classList.add('out'), 3600); develop.b = setTimeout(() => d.remove(), 4400); }

  const api = {
    subjects, vantages, get flash() { return !!S().obj['cam.flash']; }, get fov() { return fov; }, vf,
    /** 登記一個拍到會被認出的東西。{ id, at:[x,y,z] | obj:Object3D|Node, off, r 半徑, range, zone, enabled(), label } */
    addSubject(s) { subjects.set(s.id, s); return s; }, removeSubject: id => subjects.delete(id),
    /** 登記一個可與原照片對位的機位 */
    addVantage(z) { const o = { r: 1, fov: 50, blocked: z.zone === 'room203', photo: 'zhaophoto', ...z }; vantages.set(o.id, o); return o; },
    wheel(d) { const g = goal; goal = clamp(goal * (d > 0 ? 1.09 : .915), TELE, WIDE); if (g !== goal) G.audio?.sfx?.('ratchet', { vol: .07, rate: 2 }); },
    toggleFlash() { G.state.obj('cam.flash', api.flash ? 0 : 1); G.audio?.sfx?.('switch', { vol: .5, rate: 1.3 }); }, toggleRef() { if (!refId()) return false; G.state.obj('cam.ref', refOn() ? 0 : 1); G.audio?.sfx?.('paper', { vol: .4 }); drawRef(); return true; },
    zoom: () => G.state.prefs.fov / camFov(fov), filmCam, scan, evaluate,
    /** 按下快門。回傳 S.photos 的一筆 */
    capture({ flash = api.flash, quiet } = {}) {
      if (cool > 0 || !G.state.playing) return null; cool = .75; const c = filmCam(), z = G.world.current; let undo = null, shot = null; const soft = clamp(Math.abs(Math.log(focus / dist())) * .5 - .06, 0, .7);
      try { if (flash) undo = flashOn(); shot = T.film.expose(c, W, H, { gain: flash ? [.12, 1.6] : [.3, 4.2], key: .19, grain: .10, blur: soft, vig: .6, ss: G.render.level === 'low' ? 1.4 : 2 }); } finally { undo?.(); }
      const { tags, who } = scan(), P = S().photos, id = 'p' + (S().stats.photos = (S().stats.photos || 0) + 1), e = c.rotation.setFromQuaternion(c.quaternion, 'YXZ'); c.getWorldDirection(v); const p = { id, t: Math.round(S().time), url: encode(shot.canvas), p: c.position.toArray().map(x => +x.toFixed(2)), look: c.position.clone().addScaledVector(v, 5).toArray().map(x => +x.toFixed(2)), yaw: +e.y.toFixed(3), pitch: +e.x.toFixed(3), fov: +c.fov.toFixed(1), zone: z?.id || '', tags, who, flash: flash ? 1 : 0, keep: false, w: W, h: H };
      const hit = near && holds(near) && T.api.active === 'camera' ? near : null; if (hit) { p.keep = !S().obj['van:' + hit.id]; p.van = hit.id; if (!tags.includes(hit.id)) tags.push(hit.id); }
      P.push(p); trim(); G.state.touch(); G.audio?.sfx?.('shutter', { vol: .9 }); if (flash) { G.audio?.sfx?.('flash', { vol: .6 }); glow = 1; G.bus.emit('flash', { at: c.position.toArray(), photo: p }); } if (!quiet) { shut.classList.remove('go'); void shut.offsetWidth; shut.classList.add('go'); develop(p, shot.canvas); } disturb(flash); G.bus.emit('photo', { photo: p });
      if (hit) { const first = !S().obj['van:' + hit.id]; G.state.obj('van:' + hit.id, 1); if (first) setTimeout(() => { if (hit.evidence) G.story.addEvidence(hit.evidence, { where: z?.name, how: '相機', data: { photo: id } }); try { hit.onMatch?.(p, hit); } catch (er) { console.error(er); } }, G.dev ? 0 : 700); }
      return p;
    },
    /** k：舉起程度 0–1 */
    update(dt, k) {
      cool = Math.max(0, cool - dt); if (glow > 0) { glow = Math.max(0, glow - dt * 5.5); const a = T.aux, cp = G.camera; a.position.setFromMatrixPosition(cp.matrixWorld); cp.getWorldDirection(v); a.target.position.copy(a.position).addScaledVector(v, 4); a.target.updateMatrixWorld(); a.color.set('#eef4ff'); a.angle = .95; a.penumbra = .5; a.distance = 30; a.intensity = 380 * glow * glow * (G.state.prefs.reduced ? .35 : 1); T.auxUsed = true; }
      const on = k > .72; vf.classList.toggle('show', on); if (on && !told && refId()) { told = true; G.ui.tip('camref', '<b>R</b>　把手邊的照片疊進觀景窗'); } if (k <= .02) { warm = 0; near = null; return; }
      fov = damp(fov, goal, 8, dt); const h = fillOf() * innerHeight; if (Math.abs((txt.h || 0) - h) > .5) { txt.h = h; frame.style.height = h + 'px'; frame.style.width = h * ASPECT + 'px'; }
      const d = dist(); focus = Math.exp(damp(Math.log(focus), Math.log(d), 3.4, dt)); const off = clamp(Math.log(focus / d) * 34, -15, 15); prism.firstChild.style.transform = `translateX(${off.toFixed(1)}px)`; prism.lastChild.style.transform = `translateX(${(-off).toFixed(1)}px)`; if (G.render.post) T.blur = Math.min(.5, Math.max(0, Math.abs(off) / 15 - .12) * .5);
      lumT -= dt; if (lumT < 0) { lumT = .2; const r = G.player.ray; w.copy(r.origin).addScaledVector(r.dir, Math.min(6, Math.max(.1, d - .15))); lum = T.lux(w, 'cam') * .7 + T.lux(r.origin, 'cam') * .3; } meter = damp(meter, clamp(Math.log2(Math.max(lum, .02) / 1.6) / 5, -1, 1), 5, dt); needle.style.transform = `translateY(${(-meter * 46).toFixed(1)}px)`;
      put(meterTxt, 'm', api.flash ? '閃光' : meter < -.42 ? '不足' : meter > .62 ? '過亮' : '合適'); put(nEl, 'n', `第 ${String(((S().stats.photos || 0) % 36) + 1).padStart(2, '0')} 張`); put(dEl, 'd', d > 24 ? '∞' : `${d < 10 ? d.toFixed(1) : Math.round(d)} 公尺`); put(zEl, 'z', `${Math.round(24 / (2 * Math.tan(fov * rad / 2)) / 5) * 5} mm`); put(fEl, 'f', api.flash ? '閃光燈　開' : ''); fEl.classList.toggle('on', api.flash);
      drawRef(); const mt = on ? match(dt) : 0; frame.style.setProperty('--warm', mt.toFixed(3)); refEl.style.opacity = (.44 - .10 * mt).toFixed(3); vf.classList.toggle('refon', !!ref);
    },
    get match() { return { vantage: sees, k: warm, near }; },
    /** 手邊的參考照片是否可用（控制提示用） */
    hasRef: () => !!refId(), get refOn() { return refOn(); },
    /* —— 相簿 —— */
    photos: () => S().photos,
    photoInfo(id) { const p = typeof id === 'object' ? id : S().photos.find(x => String(x.id) === String(id)); if (!p) return null; const name = i => G.story.PEOPLE[i]?.name || subjects.get(i)?.label || (l => typeof l === 'function' ? l() : l)(G.interact.get(i)?.label); return { ...p, time: G.clock.fmt(p.t), where: G.world.zone(p.zone)?.name || '', names: [...new Set(p.tags.map(name).filter(Boolean))] }; },
    keep(id, on = true) { const p = S().photos.find(x => String(x.id) === String(id)); if (!p) return false; p.keep = on; G.state.touch(); return true; },
    removePhoto(id) { const i = S().photos.findIndex(x => String(x.id) === String(id)); if (i < 0) return false; S().photos.splice(i, 1); T.shots.forget(String(id)); G.state.touch(); return true; },
    /** 區域沒有自己登記時，補上照片的兩個機位 */
    defaults() { const has = z => [...vantages.values()].some(o => o.zone === z && (o.photo === 'zhaophoto')); if (G.world.zone('hotelroof') && !has('hotelroof')) api.addVantage({ id: 'angleroof', zone: 'hotelroof', pos: PHOTO.camera, look: PHOTO.aim, fov: PHOTO.fov, r: 1.1, evidence: 'angleroof' }); if (G.world.zone('room203') && !has('room203')) api.addVantage({ id: 'angle2f', zone: 'room203', pos: PHOTO.claimed, look: PHOTO.aim, fov: PHOTO.fov, r: 1.6, evidence: 'angle2f', blocked: true }); },
  };
  function dist() { const r = G.player.ray, h = G.physics.ray(r.origin, r.dir, 60, { predicate: m => !m.player && !m.see }); return clamp(h ? h.dist : 60, .35, 60); }
  return api;
}
