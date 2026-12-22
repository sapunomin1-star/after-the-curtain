// 空間音效：聽者隨鏡頭移動，聲音依距離、方位、遮擋與房間殘響變化。配樂沿用原版 NoirAudio 的樂譜。
import * as THREE from 'three';
import { G, clamp, damp } from '../core/g.js';
import { SFX, LOOPS, STEPS, HITS, SR, murmur } from './synth.js';

const ALIAS = { clue: '~clue', evidence: '~clue', star: '~unlock', shutter: '~shutter', engine: '@engine', projector: '~projector', pour: '~pour', stamp: '~stamp', bigbell: '~bell' }; // ~ 取自原版音效；@ 取自循環音的一段
const REVERB = { room: [.55, .16, 3800], hall: [2.1, .34, 5200], stage: [2.9, .4, 4300], tunnel: [2.4, .5, 2700], street: [1.3, .1, 2200], tile: [1.1, .36, 6500] };
const V = p => p?.isVector3 ? p : Array.isArray(p) ? new THREE.Vector3(...p) : p;

export function makeAudio() {
  const N = window.NoirAudio, cache = new Map(), loops = new Map(), rooms = new Map(), f = new THREE.Vector3(), up = new THREE.Vector3(), lp = new THREE.Vector3(), last = {}; let ac = null, out, dry, wetA, wetB, slot = 0, room = '', musicK = 1, wantK = 1, occT = 0, stepN = 0, drone = null, tens = 0, tensWant = 0, beat = 0;
  const steps = new Map(), hits = new Map();
  const buffer = data => { const b = ac.createBuffer(1, data.length, SR); b.copyToChannel(data, 0); return b; };
  const get = name => { if (cache.has(name)) return cache.get(name); let b = null; const a = ALIAS[name]; if (a?.[0] === '~') b = N.buffer(a.slice(1)); else if (a?.[0] === '@') b = buffer(LOOPS[a.slice(1)]()); else if (SFX[name]) b = buffer(SFX[name]()); else if (LOOPS[name]) b = buffer(LOOPS[name]()); else if (name === 'loop:projector') b = N.buffer('projector'); else { if (G.dev) console.warn('沒有這個音效', name); } cache.set(name, b); return b; };
  const variants = (map, src, key, n) => { if (!map.has(key)) map.set(key, []); const a = map.get(key); if (a.length < n) { const b = buffer(src[key]()); a.push(b); return b; } return a[Math.floor(Math.random() * a.length)]; };
  /** 位置聲源鏈：音量 → 遮擋低通 → 聲相 → 乾／濕匯流 */
  function chain(at, { vol = 1, ref = 1.3, range = 26, roll = 1.25, send = 1 } = {}) {
    const g = ac.createGain(); g.gain.value = vol; const lpf = ac.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 18000; lpf.Q.value = .4; g.connect(lpf); let p = null, tail = lpf;
    if (at) { p = ac.createPanner(); p.panningModel = G.render.level === 'low' ? 'equalpower' : 'HRTF'; p.distanceModel = 'exponential'; p.refDistance = ref; p.maxDistance = range; p.rolloffFactor = roll; setPos(p, at); lpf.connect(p); tail = p; }
    tail.connect(dry); const s = ac.createGain(); s.gain.value = send; lpf.connect(s); s.connect(wetA); s.connect(wetB); return { g, lpf, p, s, vol, end() { for (const n of [g, lpf, p, s]) n?.disconnect(); } };
  }
  const setPos = (p, v) => { if (p.positionX) { p.positionX.value = v.x; p.positionY.value = v.y; p.positionZ.value = v.z; } else p.setPosition(v.x, v.y, v.z); };
  /** 0 = 完全被擋，1 = 暢通 */
  function openness(at) { const c = G.camera.position, d = c.distanceTo(at); if (d < 1.4 || !G.physics) return 1; const z = G.world.at(at); let k = 1; if (z && !G.world.isVisible(z.id)) k *= .35; const h = G.physics.blocked(c, at, { slack: .25, predicate: m => !m.see }); if (h) k *= .42; return k; }
  const occlude = (c, k, t = 0) => { const now = ac.currentTime; c.lpf.frequency.setTargetAtTime(k > .95 ? 18000 : 380 + 3200 * k * k, now, t || .001); c.g.gain.setTargetAtTime(c.vol * (.25 + .75 * k), now, t || .001); };
  function impulse(sec, cut) { const n = Math.ceil(sec * ac.sampleRate), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / n, a = clamp(cut / 16000 * (1.1 - t * .8), .04, .9); l += ((Math.random() * 2 - 1) - l) * a; d[i] = l * Math.pow(1 - t, 2.6) * Math.min(1, i / 160); } for (let e = 0; e < 7; e++) d[Math.floor((.006 + Math.random() * .05 * (1 + sec)) * ac.sampleRate) % n] += (Math.random() - .5) * .8; let s = 0; for (const x of d) s += x * x; const k = 1 / Math.sqrt(s); for (let i = 0; i < n; i++) d[i] *= k; } return b; }
  function reverb(kind) { if (kind === room || !REVERB[kind]) return; room = kind; const [sec, wet, cut] = REVERB[kind], now = ac.currentTime; if (!rooms.has(kind)) rooms.set(kind, impulse(sec, cut)); slot ^= 1; const on = slot ? conv[1] : conv[0], off = slot ? conv[0] : conv[1]; on.c.buffer = rooms.get(kind); on.g.gain.cancelScheduledValues(now); on.g.gain.setTargetAtTime(wet, now, .25); off.g.gain.cancelScheduledValues(now); off.g.gain.setTargetAtTime(0, now, .25); }
  let conv = [];
  function build() {
    ac = N.context(); if (!ac) return; const bus = N.buses().fx; out = ac.createGain(); out.gain.value = .9; out.connect(bus); dry = ac.createGain(); dry.connect(out); wetA = ac.createGain(); wetB = ac.createGain();
    conv = [wetA, wetB].map(w => { const c = ac.createConvolver(), g = ac.createGain(); c.normalize = false; g.gain.value = 0; w.connect(c); c.connect(g); g.connect(out); return { c, g }; }); N.air(false); reverb(G.world?.current?.reverb || 'street');
    const later = ['rain', 'wind', 'dooropen', 'doorshut', 'drawer', 'ring', 'thunder', 'crowd', 'jazz', 'sea']; const warm = () => { const n = later.shift(); if (!n) return; get(n); setTimeout(warm, 60); }; setTimeout(warm, 400);
    for (const l of loops.values()) l.begin();
    api.amb = { rain: api.loop({ id: '~rain', name: 'rain', vol: 0 }), roof: api.loop({ id: '~roof', name: 'rainroof', vol: 0 }), win: api.loop({ id: '~win', name: 'rainwindow', vol: 0 }), wind: api.loop({ id: '~wind', name: 'wind', vol: 0 }), sea: api.loop({ id: '~sea', name: 'sea', vol: 0 }), room: api.loop({ id: '~room', name: 'ventilation', vol: 0 }) };
  }
  const api = {
    get ready() { return !!ac; }, loops,
    /** 需在使用者點擊後呼叫 */
    start(scene) { if (!N) return; N.start(); if (!ac) build(); api.volumes(); if (scene) api.scene(scene); },
    volumes() { const p = G.state.prefs; N?.set(p.mute ? 0 : p.music * musicK, p.mute ? 0 : p.effects); },
    /** 換配樂場景；null 讓配樂退到背景 */
    scene(id) { if (id) { N?.scene(id); wantK = 1; } else wantK = .18; }, get sceneId() { return wantK; },
    /** 配樂壓低（對話、錄音時） */
    duck(on) { N?.duck(on); },
    sfx(name, { at, vol = 1, rate = 1, range, delay = 0 } = {}) {
      if (!ac || G.state.prefs.mute) return null; const now = ac.currentTime; if (last[name] && now - last[name] < .03) return null; last[name] = now; const b = get(name); if (!b) return null;
      const p = at && V(at), c = chain(p, { vol: vol * (p ? 1.25 : .75), range }); if (p) occlude(c, openness(p)); const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); s.connect(c.g); s.onended = () => c.end(); s.start(now + delay); return { stop() { try { s.stop(); } catch { /* 已結束 */ } } };
    },
    footstep(surface = 'wood', vol = 1, pos) { if (!ac) return; const k = STEPS[surface] ? surface : 'wood', b = variants(steps, STEPS, k, 5), mine = !pos || pos === G.player.pos, c = chain(mine ? null : V(pos).clone().setY(V(pos).y + .1), { vol: vol * (mine ? .3 : .8), send: mine ? 1.6 : 1, range: 30 }); if (!mine) occlude(c, openness(V(pos).clone().setY(V(pos).y + .5))); const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = (mine ? (stepN++ % 2 ? .97 : 1.03) : 1) * (.95 + Math.random() * .1); s.connect(c.g); s.onended = () => c.end(); s.start(); },
    impact(kind, vol = .5, pos) { if (!ac) return; const k = HITS[kind] ? kind : STEPS[kind] ? 'wood' : 'wood', c = chain(V(pos), { vol: vol * 1.1 }), s = ac.createBufferSource(); s.buffer = variants(hits, HITS, k, 4); s.playbackRate.value = .88 + Math.random() * .24; s.connect(c.g); s.onended = () => c.end(); s.start(); },
    cloth() { api.sfx('cloth', { vol: .5 }); },
    /** 持續的環境聲。at 省略為無方位。回傳 {set(音量), move(位置), rate(倍率), stop()} */
    loop({ id, name, at, zone, vol = 1, range = 14, ref = 1.2 }) {
      loops.get(id)?.stop(); const L = { id, at: at ? V(at).clone() : null, zone, vol, k: 0, cur: 0, src: null, dead: false,
        begin() { if (L.dead || L.src || !ac) return; const b = name === 'projector' ? N.buffer('projector') : get(name); if (!b) return; L.c = chain(L.at, { vol: 0, range: range * 2, ref, roll: 1.4, send: L.at ? .8 : .15 }); const s = L.src = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = L.r || 1; s.connect(L.c.g); s.start(0, Math.random() * b.duration); },
        end() { if (!L.src) return; try { L.src.stop(); } catch { /* 已停 */ } L.c.end(); L.src = null; L.cur = 0; },
        set(v) { L.vol = v; return L; }, move(p) { (L.at ||= new THREE.Vector3()).copy(V(p)); if (L.c?.p) setPos(L.c.p, L.at); return L; }, rate(r) { L.r = r; if (L.src) L.src.playbackRate.setTargetAtTime(r, ac.currentTime, .08); return L; }, stop() { L.dead = true; if (L.src) { const c = L.c, s = L.src; c.g.gain.setTargetAtTime(0, ac.currentTime, .06); setTimeout(() => { try { s.stop(); } catch { /* 已停 */ } c.end(); }, 350); L.src = null; } if (loops.get(id) === L) loops.delete(id); }, range };
      loops.set(id, L); return L;
    },
    /** 緊張度 0–1：低鳴與心跳 */
    tension(v) { tensWant = clamp(v, 0, 1); },
    /** 聽不清字句的人聲。who 為人物 id；phone：話筒音色 */
    murmur(who, secs = 1.6, { at, vol = .5, phone } = {}) { if (!ac) return; const f0 = { shen: 212, ye: 196, man: 224, lu: 128, gao: 104, zhao: 116, zhou: 96 }[who] || 150, b = buffer(murmur(f0, clamp(secs, .5, 7), phone ? .6 : 1)), c = chain(at && V(at), { vol: vol * (at ? 1 : .5) }), s = ac.createBufferSource(); s.buffer = b; if (phone) { const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 480; l.type = 'lowpass'; l.frequency.value = 2700; s.connect(h); h.connect(l); l.connect(c.g); } else s.connect(c.g); s.onended = () => c.end(); s.start(); return s; },
    /** 錄音帶片段：'goodnight'（月白的晚安＋兩聲汽笛＋杯子）、'pulses'（3-5-1-7 撥號）、'hiss' */
    tape(kind, { at, vol = 1 } = {}) { if (!ac) return 0; const o = { at, vol }; api.sfx('static', { ...o, vol: vol * .3 }); if (kind === 'goodnight') { api.murmur('shen', 3.6, { at, vol: vol * .8, phone: true }); for (const d of [1.1, 2.6]) api.sfx('horn', { ...o, vol: vol * .22, delay: d, rate: 1.3 }) || 0; setTimeout(() => api.sfx('horn', { ...o, vol: vol * .2, rate: 1.31 }), 2300); setTimeout(() => api.sfx('glass', { ...o, vol: vol * .35 }), 3500); return 5; } if (kind === 'pulses') { let t = 300; for (const n of [3, 5, 1, 7]) { for (let i = 0; i < n; i++) { setTimeout(() => api.sfx('dialback', { ...o, vol: vol * .9 }), t); t += 100; } t += 620; } return t / 1000; } return 1; },
    update(dt) {
      if (!ac || ac.state !== 'running') return; const cam = G.camera, L = ac.listener, z = G.world.current, play = G.state.playing; cam.getWorldDirection(f); up.set(0, 1, 0).applyQuaternion(cam.quaternion); lp.copy(cam.position);
      if (L.positionX) { L.positionX.value = lp.x; L.positionY.value = lp.y; L.positionZ.value = lp.z; L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = up.x; L.upY.value = up.y; L.upZ.value = up.z; } else { L.setPosition(lp.x, lp.y, lp.z); L.setOrientation(f.x, f.y, f.z, up.x, up.y, up.z); }
      if (z) reverb(z.reverb || 'room');
      const mk = damp(musicK, wantK, .8, dt); if (Math.abs(mk - musicK) > .0005) { musicK = mk; api.volumes(); }
      occT -= dt; const tick = occT < 0; if (tick) occT = .22;
      for (const l of loops.values()) { const seen = !l.zone || G.world.isVisible(l.zone), near = !l.at || l.at.distanceTo(lp) < l.range * 1.6; if (seen && near && l.vol > .002) { l.begin(); if (l.src && tick) { l.c.vol = l.vol; occlude(l.c, l.at ? openness(l.at) : 1, .12); } } else if (l.src && (!near || !seen || l.vol <= .002)) { l.idle = (l.idle || 0) + dt; l.c.g.gain.setTargetAtTime(0, ac.currentTime, .15); if (l.idle > 1.2) { l.end(); l.idle = 0; } } }
      if (api.amb && z) { // 雨、風、海：依所在位置混音
        const o = G.weather.outdoor, storm = G.weather.density ?? 1, top = z.indoor !== false ? { 2: .5, 1: .34, 0: .16 }[z.level] ?? 0 : 0, sea = clamp(1 - (lp.z + 66) / 46, 0, 1), wind = z.indoor === false ? (z.level >= 2 ? .5 : .16) : z.id === 'tower' || z.id === 'icefactory' ? .2 : .02; const s = (l, v) => l.set(damp(l.vol, v, 2.5, dt));
        s(api.amb.rain, o * .5 * storm); s(api.amb.roof, (1 - o) * top * .8 * storm); s(api.amb.win, (1 - o) * (z.level >= 0 && z.indoor !== false ? .12 : 0) * storm); s(api.amb.wind, wind * (.5 + .5 * o)); s(api.amb.sea, z.level < 0 ? 0 : sea * (z.indoor === false ? .5 : .1)); s(api.amb.room, z.indoor === false ? 0 : .06);
      }
      tens = damp(tens, play ? tensWant : 0, .9, dt); if (tens > .02) { if (!drone) { const g = ac.createGain(), l = ac.createBiquadFilter(); g.gain.value = 0; l.type = 'lowpass'; l.frequency.value = 190; for (const h of [55, 58.4, 82.6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(l); o.start(); } l.connect(g); g.connect(out); drone = g; } drone.gain.setTargetAtTime(tens * .085, ac.currentTime, .2); beat -= dt; if (tens > .45 && beat < 0) { beat = 1.15 - tens * .45; api.sfx('heartbeat', { vol: (tens - .3) * .8 }); } } else if (drone) drone.gain.setTargetAtTime(0, ac.currentTime, .3);
    },
  };
  G.bus.on('zone', ({ zone: z }) => { if (!G.state.playing || G.ui.cinematic) return; api.scene(z.music || null); });
  G.bus.on('prefs', () => api.volumes());
  return api;
}
