// 現場重建：在真實的戲院、東巷與旅社裡，把 21:45–22:15 每個人的走位重新擺一次。
// 世界換上素模材質、依樓層剖開；時間軸、導航路徑與步行速度決定人偶怎麼走。只跟玩家手上的證物比對，不透露還沒找到的事。
import * as THREE from 'three';
import { G, clamp, damp, smooth, angleDiff, esc } from '../core/g.js';
import { ic } from '../ui/icons.js';
import { mat } from '../engine/materials.js';
import { ZONES, ANCHORS, PHOTO } from '../world/layout.js';
import { PEOPLE, EVIDENCE, CLAIMS, FACTS, fmt } from '../story/data.js';
import { makeCCTV } from './cctv.js';

const V3 = THREE.Vector3, V = p => p?.isVector3 ? p.clone() : new V3(...p), T = (h, m, s = 0) => h * 3600 + m * 60 + s, PI = Math.PI;
const T0 = T(21, 45), T1 = T(22, 15), WALK = 1.4, RUN = 3.4, CUT = 1.35;      // 步行與奔跑（公尺／秒）；剖面高度
const CAST = ['gao', 'ye', 'lu', 'shen', 'zhao', 'man'];
const HOLDS = { none: ['空手', null], white: ['白色片盤', 'reel_white'], black: ['黑色片盤', 'reel_black'], cake: ['圓形鐵盒', 'tin'] };
const FLOORS = [['x', '外觀'], [2, '屋頂'], [1, '二樓'], [0, '一樓'], [-1, '地下']];
/* 站位的說法。沒列到的用區域名稱 */
const PLACE = {
  'lobby.ticket': '售票亭前', 'lobby.phone': '大廳電話旁', 'lobby.pillar': '大廳柱子旁', 'lobby.stairW': '大廳西側樓梯口', 'lobby.stairE': '大廳東側樓梯口', 'foyer.stairW': '二樓西側樓梯頂', 'foyer.stairE': '二樓東側樓梯頂', 'foyer.sofa': '休息廊沙發', 'foyer.sofa2': '休息廊沙發', 'foyer.office': '經理室門外', 'foyer.booth': '放映間門外', 'foyer.cctv': '監視器室門外',
  'office.window': '經理室窗邊', 'booth.projector': '放映間．放映機旁', 'booth.window': '放映間．東窗前', 'booth.locker': '放映間．寄物櫃前', 'booth.table': '放映間．工作桌', 'hall.aisle': '觀眾席走道', 'hall.front': '觀眾席前排', 'hall.b07': '觀眾席 B 排 07', 'hall.last': '觀眾席最後一排', 'corrE.door': '東側門內', 'cat.gallery': '貓道北端',
  'stage.center': '舞台中央', 'stage.recorder': '側台錄音機旁', 'stage.edge': '舞台邊緣', 'stage.wingE': '東側側台', 'stage.stairTop': '側台樓梯頂', 'stage.stairFoot': '側台樓梯口', 'back.west': '後台走道西側', 'back.mid': '後台走道', 'back.east': '後台走道東側', 'back.vest': '後門內', 'back.stairFoot': '地下樓梯口', 'dressing.mirror': '化妝間．梳妝鏡前', 'dressing.wardrobe': '化妝間．衣櫃前',
  'old.stair': '舊館樓梯口', 'tower.window': '北塔．窗邊', 'tower.projector': '北塔．放映機旁', 'tower.stair': '北塔樓梯口', 'street.theatre': '戲院門口', 'street.marquee': '戲院雨棚下', 'street.crossN': '銀星街', 'street.crossS': '藍月門口', 'street.east': '東巷巷口', 'street.hotel': '旅社門口', 'street.agency': '事務所樓下',
  'elane.south': '東巷南段', 'elane.fig': '東巷．側門旁', 'elane.north': '東巷北段', 'elane.link': '旅社後巷口', 'alley.back': '戲院後門外', 'hotel.desk': '旅社櫃台', 'hotel.stair': '旅社樓梯口', 'hotel2.stair': '旅社二樓樓梯口', '203.door': '203．門邊', '203.window': '203．窗邊', '203.bed': '203．床邊', '201.bed': '201 號房', 'hroof.edge': '旅社屋頂西緣', 'hroof.hut': '旅社屋頂梯間', 'cafe.stage': '藍月．小舞台', 'cafe.bar': '藍月．吧台', 'cafe.barback': '藍月．吧台後', 'cafe.booth': '藍月．卡座',
};
/* 臨窗、臨邊的站位：證人的眼睛貼近窗邊 */
const EYES = { '203.window': [21.14, 5.2, -12], 'hroof.edge': PHOTO.camera, 'booth.window': [13.72, 6.1, -16.5] };
/* 能擺進模型的說法 */
const SAY = {
  lu_door: { who: 'lu', t: T(21, 56), pts: [[T(21, 55), 'booth.projector'], [T(21, 56), 'lobby.stairE']] },
  lu_live: { who: 'shen', t: T(22, 10), pts: [[T(22, 10), 'stage.center']] },
  gao_alibi: { who: 'gao', t: T(22, 1), pts: [[T(22, 1), 'lobby.center'], [T(22, 5), 'lobby.center']], open: true },
  zhao_window: { who: 'zhao', t: T(22, 5), pts: [[T(22, 5), '203.window']] },
  zhao_moon: { who: 'shen', t: T(22, 5), pts: [[T(22, 5), 'elane.fig', 'white']] },
  man_inside: { who: 'man', t: T(22, 1), pts: [[T(21, 45), 'cafe.stage'], [T(22, 10), 'cafe.stage']], open: true },
};
/* 監視錄影上的三次經過（畫面上的鐘） */
export const PASSES = [{ id: 'lu', who: 'lu', t: T(21, 54), dir: 'down' }, { id: 'gaoUp', who: 'gao', t: T(21, 55), dir: 'up' }, { id: 'gaoDown', who: 'gao', t: T(22, 1), dir: 'down' }];
const GROUPS = new Set(['銀星大戲院', '舊館', '霧港街區', '海燕旅社', '藍月']), FAR = new Set(['parking', 'plaza']), SHELL = { 'theatre.shell': [0, 4.5, 9.2], 'oldwing.shell': [0, 4.7, 9.4], 'hotel.shell': [0, 3.6, 7], 'cafe.shell': [0, 3.8, 7] };

/* ───────── 區域資料 ───────── */
const has = id => !!G.state.S.ev[id], seen = id => !!G.state.S.visited[id], secret = z => ZONES[z]?.hidden && !seen(z);
const FLOOR_Y = Object.fromEntries(Object.entries(ZONES).map(([id, z]) => { const y0 = (Array.isArray(z.bounds[0]) ? z.bounds[0] : z.bounds)[1], ys = Object.values(ANCHORS).filter(a => a[4] === id && a[1] >= y0 - .4).map(a => a[1]); return [id, id === 'hall' ? 0 : ys.length ? Math.max(...ys) : y0 < -1 ? y0 : y0 > 1 ? y0 + .1 : 0]; }));
const boxes = z => Array.isArray(z.bounds[0]) ? z.bounds : [z.bounds];
/** 某點屬於哪一區（只看配置圖，體積最小者優先） */
export function zoneAt(p) { let best = null, bv = 1e9; for (const [id, z] of Object.entries(ZONES)) if (!id.endsWith('.shell') && !secret(id)) for (const b of boxes(z)) if (p.x >= b[0] - .02 && p.x <= b[3] + .02 && p.y >= b[1] - .35 && p.y <= b[4] && p.z >= b[2] - .02 && p.z <= b[5] + .02) { const v = (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]); if (v < bv) { bv = v; best = id; } } return best; }
const levelAt = p => { const z = zoneAt(p); return z ? ZONES[z].level : p.y < -2 ? -1 : p.y > 6.6 ? 2 : p.y > 2.4 ? 1 : 0; };
/** 地點的說法 */
export const placeName = (a, p) => a && PLACE[a] || ZONES[a && ANCHORS[a]?.[4] || p && zoneAt(p)]?.name || '不明的地方';

/* ───────── 存檔 ───────── */
const fresh = () => ({ v: 1, t: T(21, 55), speed: 4, floor: 0, sel: null, who: {}, hide: {}, fix: false, saves: [], tests: {}, said: {}, lines: [], n: 0 });
const R = () => (G.state.S.recon ||= fresh());

/* ───────── 走位計算 ───────── */
const tmp = new V3(), tmp2 = new V3();
function route(A, B) { // 兩個站位之間實際要走的路
  const node = w => w.a && G.nav.nodes.get(w.a)?.links.size ? w.a : G.nav.nearest(tmp.set(...w.p), { max: 14 })?.id, a = node(A), b = node(B), ids = a && b ? G.nav.path(a, b, { avoid: (l, x, y) => secret(G.nav.nodes.get(y).zone) }) : null, pts = [V(A.p)]; let est = false;
  if (ids) for (const id of ids) { const p = G.nav.nodes.get(id).p; if (pts.at(-1).distanceTo(p) > .05) pts.push(p.clone()); } else est = pts[0].distanceTo(tmp.set(...B.p)) > 6 || Math.abs(A.p[1] - B.p[1]) > .5;
  if (pts.length > 2 && A.p && !A.a) { const q = pts[1], r = pts[2]; if (pts[0].distanceTo(r) < q.distanceTo(r)) pts.splice(1, 1); } const e = V(B.p); if (pts.length > 1 && !B.a && ids?.length > 1) { const q = pts.at(-1), r = pts.at(-2); if (r.distanceTo(e) < r.distanceTo(q)) pts.pop(); } if (pts.at(-1).distanceTo(e) > .05) pts.push(e);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, cum, len: cum.at(-1) * (est ? 1.35 : 1), est };
}
/** 把站位表編成可查詢的走位：何時出發、走多快、來不來得及 */
export function compile(list) {
  const segs = []; for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i], r = route(a, b), dt = Math.max(.001, b.t - a.t), leave = Math.max(a.t, b.t - r.len / WALK), v = r.len / Math.max(.001, b.t - leave); segs.push({ ...r, t0: a.t, t1: b.t, dt, leave, v: Math.min(v, RUN), bad: r.len > .3 && r.len / dt > RUN, fast: v > WALK * 1.15 }); }
  return { list, segs };
}
function along(s, d, out) { d = clamp(d, 0, s.cum.at(-1)); let i = 1; while (i < s.cum.length - 1 && s.cum[i] < d) i++; const L = s.cum[i] - s.cum[i - 1] || 1; out.p.lerpVectors(s.pts[i - 1], s.pts[i] || s.pts[i - 1], (d - s.cum[i - 1]) / L); const a = s.pts[i - 1], b = s.pts[i] || a; if (Math.hypot(b.x - a.x, b.z - a.z) > .02) out.yaw = Math.atan2(b.x - a.x, b.z - a.z); return out; }
const faceOf = w => w.yaw ?? (w.a ? ANCHORS[w.a][3] + PI : 0);
/** 某一刻的狀態：{on, p, yaw, moving, speed, h, bad, a} */
export function sample(tr, t, out = { p: new V3() }) {
  const L = tr.list; out.on = L.length > 0 && t >= L[0].t - .5; out.moving = out.bad = false; out.speed = 0; out.a = null; if (!L.length) return out;
  let i = 0; while (i < L.length - 1 && t >= L[i + 1].t) i++; const w = L[i], s = tr.segs[i]; out.h = w.h || 'none'; out.p.set(...w.p); out.yaw = faceOf(w); out.a = w.a; out.i = i;
  if (s && t > s.leave && t < s.t1 && s.len > .2) { out.moving = true; out.bad = s.bad; out.speed = s.v; out.a = null; along(s, (t - s.leave) * s.v * (s.cum.at(-1) / s.len), out); } return out;
}

/* ───────── 比對 ───────── */
const inside = (f, z) => f.not ? z !== f.not : [].concat(f.at).includes(z), one = { p: new V3() };
const names = ids => ids.map(id => `〈${EVIDENCE[id].name}〉`).join('、');
/** 只比對玩家手上的證物。回傳 [{ok, ev, t, who, text}]；ok 為 null 表示只供參考 */
export function compare(track, { fix = false, claim = false } = {}) {
  const out = []; for (const f of FACTS) { const ev = f.by.filter(has), tr = track(f.who); if (!ev.length || (claim && f.id === 'cam') || !tr?.list.length || f.t < tr.list[0].t - 30) continue; sample(tr, f.t, one); let ok = inside(f, zoneAt(one.p)); if (!ok && one.moving) for (const d of [-20, 20]) { sample(tr, f.t + d, one); ok ||= inside(f, zoneAt(one.p)); } sample(tr, f.t, one); out.push({ fact: f.id, ok, ev, t: f.t, who: f.who, h: one.h, where: placeName(one.a, one.p), text: f.text }); }
  if (has('cctv')) for (const c of PASSES) {   // 錄影：那一刻前後一分鐘內，這個人有沒有經過大廳樓梯
    const t = c.t + (fix ? 180 : 0), tr = track(c.who), L = tr?.list; if (!L?.length || t < L[0].t - 75 || (!claim && fix && c.id === 'gaoDown' && has('clock3'))) continue;
    let ok = Math.abs(L[0].t - t) <= 75 && (sample(tr, L[0].t, one), (c.dir === 'down' ? /^lobby$/ : /^foyer$/).test(zoneAt(one.p) || '')); let y0 = null; for (let d = -75; d <= 75 && !ok; d += 5) { sample(tr, t + d, one); if (!one.on) continue; const y = one.p.y; if (y0 !== null && y !== y0 && (y > y0) === (c.dir === 'up') && y > .1 && y < 4.4 && Math.abs(one.p.x) > 11 && one.p.z > -19) ok = true; y0 = y; }
    sample(tr, t, one); out.push({ cam: c.id, ok, soft: true, ev: fix ? ['cctv', 'clock3'] : ['cctv'], t, who: c.who, where: placeName(one.a, one.p), text: `${fix ? '加上三分鐘以後' : '照畫面上的鐘'}，${PEOPLE[c.who].name} ${fmt(t)} 走${c.dir === 'up' ? '上' : '下'}大廳樓梯。` });
  }
  return out;
}

/* ───────── 素模材質 ───────── */
const VS = `varying vec3 vW,vN,vC; void main(){ vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
 vec4 w=modelMatrix*p; vW=w.xyz; vN=mat3(modelMatrix)*n;
#ifdef USE_COLOR
 vC=color.rgb;
#else
 vC=vec3(-1.);
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `varying vec3 vW,vN,vC; uniform float lo,hi,low,dim,fy,cut,tone,kind; uniform vec3 bg;
void main(){ if(vW.y>hi) discard; float under=step(vW.y,lo); if(under>.5&&low<.5) discard;
 vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 c;
 if(!gl_FrontFacing&&cut>.5&&under<.5&&kind<.5){ float h=step(.5,fract((vW.x+vW.z)*2.2)); c=mix(vec3(.23,.045,.035),vec3(.30,.062,.046),h); }
 else { vec3 v=vC.r<0.?vec3(tone):vC; float l=dot(v,vec3(.3,.59,.11)); float k=mix(.30,.74,smoothstep(.0,.42,pow(max(l,0.),.8))); vec3 hue=mix(vec3(1.,.93,.80),clamp(v/max(l,.03),.45,1.7),.30); c=k*k*hue;
  float d=max(dot(N,normalize(vec3(-.46,.78,.42))),0.), s=N.y*.5+.5; c*=.34+.30*s+.72*d; float w=1.-abs(N.y); c*=mix(1.,mix(.62,1.,smoothstep(0.,.75,vW.y-fy)),w);
  if(N.y>.92){ vec2 q=vW.xz,f=fwidth(q),g=abs(fract(q-.5)-.5)/max(f,vec2(1e-4)); float ln=(1.-min(min(g.x,g.y),1.))*smoothstep(.45,.08,max(f.x,f.y)); c*=1.-.17*ln; }
  if(kind>.5&&kind<1.5) c=vec3(1.05,.86,.52); }
 c=mix(c,bg*1.7+c*.10,dim*(under>.5?1.12:1.)); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const GLASS = `varying vec3 vW,vN,vC; uniform float lo,hi,low,dim,fy,cut,tone,kind; uniform vec3 bg; void main(){ if(vW.y>hi||vW.y<lo) discard; float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); gl_FragColor=vec4(vec3(.42,.66,.66),(.16+.30*f)*(1.-dim*.7));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const BG = new THREE.Color('#0c1f26');
function makeSkin() {
  const mats = new Map(), zu = new Map(), c = new THREE.Color(); let recs = [], on = false;
  const zone = id => { if (!zu.has(id)) zu.set(id, { lo: { value: -9 }, hi: { value: 99 }, low: { value: 0 }, dim: { value: 0 }, fy: { value: 0 }, cut: { value: 0 } }); return zu.get(id); };
  const get = (id, kind, vc, tone) => { const k = `${id}|${kind}|${vc}|${tone}`; if (!mats.has(k)) mats.set(k, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: kind === 2 ? GLASS : FS, vertexColors: vc, side: THREE.DoubleSide, transparent: kind === 2, depthWrite: kind !== 2, uniforms: { ...zone(id), tone: { value: tone }, kind: { value: kind === 2 ? 0 : kind }, bg: { value: BG } } })); return mats.get(k); };
  /* 決定每個網格換成什麼：0 實體、1 燈、2 玻璃、3 薄片（沒有剖面）、-1 不畫 */
  function classify(m, root) {
    const o = Array.isArray(m.material) ? m.material[0] : m.material, g = m.geometry; if (!m.isMesh || m.isSkinnedMesh || !g?.attributes.normal || !o) return -1; if (o.transparent && (o.isShaderMaterial || o.isMeshBasicMaterial || o.depthTest === false)) return -1;
    if (m.parent !== root) { g.boundingSphere || g.computeBoundingSphere(); if (g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() < .15) return -1; } if (o.transparent && (o.opacity ?? 1) < .92) return 2; return o.isMeshBasicMaterial ? 1 : o.side === THREE.DoubleSide ? 3 : 0;
  }
  return {
    zone, get on() { return on; }, get recs() { return recs; },
    collect(ids) { recs = []; for (const id of ids) { const root = G.world.zone(id)?.group; if (!root) continue; root.updateWorldMatrix(true, true); root.traverse(m => { if (m.isPoints || m.isLine || m.isSprite) { if (m.visible) recs.push({ m, hide: true, id }); return; } if (!m.isMesh) return; const k = classify(m, root), r = { m, id, kind: k, orig: m.material, hide: k < 0 && m.visible, root }; if (k >= 0) { const o = Array.isArray(m.material) ? m.material[0] : m.material, vc = !!(o.vertexColors && m.geometry.attributes.color); let tone = 0; if (!vc && k !== 1 && k !== 2) { c.copy(o.color || c.set('#888')); tone = Math.round(clamp(Math.pow(c.r * .3 + c.g * .59 + c.b * .11, .8), 0, 1) * 6) / 6 * .8 + .03; } r.mm = get(id, k, vc, tone); } recs.push(r); }); } },
    set(v) { if (v === on) return; on = v; for (const r of recs) { if (r.hide) r.m.visible = !v; else if (r.kind >= 0) { if (v) { r.orig = r.m.material; r.m.material = r.mm; } else r.m.material = r.orig; } } },
    /** 視線：a 到 b 之間第一個擋住的實體表面（玻璃不算） */
    sight(a, b, ids) { const d = tmp2.subVectors(b, a), L = d.length(), ray = new THREE.Raycaster(a, d.clone().normalize(), .02, L - .06); let best = null; for (const r of recs) { if (r.kind < 0 || r.kind === 2 || r.hide || !r.m.visible || (ids && !ids.has(r.id))) continue; const g = r.m.geometry; g.boundingSphere || g.computeBoundingSphere(); const h = ray.intersectObject(r.m, false)[0]; if (h && (!best || h.distance < best.dist)) best = { dist: h.distance, point: h.point, zone: r.id }; } return best; },
    clear() { recs = []; },
  };
}

/* ───────── 場上的東西：人偶、腳下圓環、路線、底座 ───────── */
/** 人偶模組不在時的替身：車製的木頭小人，胸前一圈人物色 */
export function pawn(id, hold) {
  const g = new THREE.Group(), c = PEOPLE[id]?.color || '#c8b48a', wood = mat('wood', { color: '#b98d5a' }), paint = mat('plain', { color: c, rough: .5 }), add = (geo, m, y = 0) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.castShadow = true; g.add(q); return q; };
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 28); add(lathe([[0, 0], [.2, 0], [.205, .03], [.17, .07], [.1, .14], [.085, .4], [.12, .82], [.19, 1.16], [.205, 1.3], [.16, 1.4], [.06, 1.46], [.055, 1.5]]), wood); add(new THREE.SphereGeometry(.125, 24, 18), wood, 1.6).scale.set(.9, 1.1, .95); add(lathe([[.155, .98], [.172, 1.04], [.186, 1.1], [.176, 1.1], [.16, 1.04]]), paint);
  if (hold === 'tin') { const q = add(new THREE.CylinderGeometry(.13, .13, .08, 28), mat('metal', { color: '#cfc9b4', rough: .35 }), 1.02); q.position.z = .27; } else if (hold?.startsWith('reel')) { const q = add(new THREE.TorusGeometry(.12, .02, 8, 32), mat('plain', { color: hold === 'reel_white' ? '#f1ede0' : '#161514', rough: .5 }), 1.12); q.position.z = .25; q.rotation.x = -.35; }
  return g;
}
/** 取得一具人偶；任何一步失敗都退回替身 */
export function figure(id, hold, pose = 'stand') { let g = null; try { g = G.npcs.figure?.(id, { pose, hold: hold || undefined }); } catch (e) { console.error('人偶', id, e); } if (!g?.isObject3D) { g = pawn(id, hold); g.userData.pawn = true; } return g; }
export const setPose = (g, pose, t, o) => { if (!g.userData.pawn) G.npcs.setPose?.(g, pose, t, o); };
export const dropFigure = g => { try { G.npcs.dispose?.(g); } catch (e) { console.error(e); } g.removeFromParent(); };

const PATH_V = 'attribute float s; attribute float bad; varying float vS,vB,vY; void main(){ vS=s; vB=bad; vec4 w=modelMatrix*vec4(position,1.); vY=w.y; gl_Position=projectionMatrix*viewMatrix*w; }';
const PATH_F = `varying float vS,vB,vY; uniform vec3 col; uniform float a,time,lo,hi; void main(){ if(vY<lo||vY>hi) discard; float d=fract(vS*.9-time*.55), k=mix(.42,1.,smoothstep(.0,.5,d)*step(d,.93)); vec3 c=col; if(vB>.5){ c=vec3(.95,.20,.13); if(fract(vS*1.6)>.55) discard; k=1.; } gl_FragColor=vec4(c,a*k);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
function ribbon(tr, color, U) {
  const p = [], s = [], bad = [], ix = [], n = new V3(), d = new V3(); let L = 0;
  for (const g of tr.segs) { if (g.len < .3) continue; for (let i = 1; i < g.pts.length; i++) { const a = g.pts[i - 1], b = g.pts[i]; d.subVectors(b, a); const l = d.length(); if (l < .03) continue; n.set(-d.z, 0, d.x).normalize().multiplyScalar(.075); const o = p.length / 3; for (const [q, e] of [[a, 1], [a, -1], [b, 1], [b, -1]]) { p.push(q.x + n.x * e, q.y + .06, q.z + n.z * e); s.push(L + (q === b ? l : 0)); bad.push(+g.bad); } ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); L += l; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('s', new THREE.Float32BufferAttribute(s, 1)); geo.setAttribute('bad', new THREE.Float32BufferAttribute(bad, 1)); geo.setIndex(ix);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: PATH_V, fragmentShader: PATH_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(color) }, a: { value: .9 }, ...U } })); m.frustumCulled = false; m.renderOrder = 5; return m;
}
function backdrop() {
  const g = new THREE.Group(), sky = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `varying vec3 d; void main(){ float y=normalize(d).y; vec3 c=mix(vec3(.0075,.022,.029),vec3(.020,.048,.058),smoothstep(-.75,.35,y)); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` })); sky.renderOrder = -10; sky.frustumCulled = false;
  const base = new THREE.Mesh(new THREE.CircleGeometry(120, 64).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `varying vec3 w; void main(){ vec2 c=w.xz-vec2(3.,-26.); float f=smoothstep(105.,30.,length(c)); vec2 q=w.xz/5., e=fwidth(q), g=abs(fract(q-.5)-.5)/max(e,vec2(1e-4)); float l=1.-min(min(g.x,g.y),1.); gl_FragColor=vec4(vec3(.10,.17,.17),l*.30*f);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` })); base.renderOrder = -5; g.add(sky, base); g.userData = { sky, base }; return g;
}
