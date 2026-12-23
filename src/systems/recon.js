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
  'lobby.ticket': '售票亭前', 'lobby.phone': '大廳電話旁', 'lobby.pillar': '大廳柱子旁', 'lobby.stairW': '大廳西側樓梯口', 'lobby.stairE': '大廳東側樓梯口', 'foyer.stairW': '二樓西側樓梯頂', 'foyer.stairE': '二樓東側樓梯頂', 'foyer.sofa': '休息廊沙發西側', 'foyer.sofa2': '休息廊沙發東側', 'foyer.office': '經理室門外', 'foyer.booth': '放映間門外', 'foyer.cctv': '監視器室門外',
  'office.window': '經理室窗邊', 'booth.projector': '放映間．放映機旁', 'booth.window': '放映間．東窗前', 'booth.locker': '放映間．寄物櫃前', 'booth.table': '放映間．工作桌', 'hall.aisle': '觀眾席走道', 'hall.front': '觀眾席前排', 'hall.b07': '觀眾席 B 排 07', 'hall.last': '觀眾席最後一排', 'corrE.door': '東側門內', 'cat.gallery': '貓道北端',
  'stage.center': '舞台中央', 'stage.recorder': '側台錄音機旁', 'stage.edge': '舞台邊緣', 'stage.wingE': '東側側台', 'stage.stairTop': '側台樓梯頂', 'stage.stairFoot': '側台樓梯口', 'back.west': '後台走道西側', 'back.mid': '後台走道', 'back.east': '後台走道東側', 'back.vest': '後門內', 'back.stairFoot': '地下樓梯口', 'dressing.mirror': '化妝間．梳妝鏡前', 'dressing.wardrobe': '化妝間．衣櫃前',
  'old.stair': '舊館樓梯口', 'tower.window': '北塔．窗邊', 'tower.projector': '北塔．放映機旁', 'tower.stair': '北塔樓梯口', 'street.theatre': '戲院門口', 'street.marquee': '戲院雨棚下', 'street.crossN': '銀星街', 'street.crossS': '藍月門口', 'street.east': '東巷巷口', 'street.hotel': '旅社門口', 'street.agency': '事務所樓下',
  'elane.south': '東巷南段', 'elane.fig': '東巷．側門旁', 'elane.north': '東巷北段', 'elane.link': '旅社後巷口', 'alley.back': '戲院後門外', 'hotel.desk': '旅社櫃台', 'hotel.stair': '旅社樓梯口', 'hotel2.stair': '旅社二樓樓梯口', '203.door': '203．門邊', '203.window': '203．窗邊', '203.bed': '203．床邊', '201.bed': '201 號房', 'hroof.edge': '旅社屋頂西緣', 'hroof.hut': '旅社屋頂梯間', 'cafe.stage': '藍月．小舞台', 'cafe.bar': '藍月．吧台', 'cafe.barback': '藍月．吧台後', 'cafe.booth': '藍月．卡座',
};
/* 臨窗、臨邊的站位：證人的眼睛貼近窗邊 */
const EYES = { '203.window': [20.8, 5.25, -12],   // 探出窗外，已經是那扇窗能給的最好角度
  'hroof.edge': PHOTO.camera, 'booth.window': [13.72, 6.1, -16.5] };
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
export function zoneAt(p, all) { let best = null, bv = 1e9; for (const [id, z] of Object.entries(ZONES)) if (!id.endsWith('.shell') && (all || !secret(id))) for (const b of boxes(z)) if (p.x >= b[0] - .02 && p.x <= b[3] + .02 && p.y >= b[1] - .35 && p.y <= b[4] && p.z >= b[2] - .02 && p.z <= b[5] + .02) { const v = (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]); if (v < bv) { bv = v; best = id; } } return best; }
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
  const out = []; for (const f of FACTS) { const ev = f.by.filter(has), tr = track(f.who); if (!ev.length || (claim && f.id === 'cam') || !tr?.list.length || f.t < tr.list[0].t - 30) continue; sample(tr, f.t, one); let ok = inside(f, zoneAt(one.p, true)); if (!ok && one.moving) for (const d of [-20, 20]) { sample(tr, f.t + d, one); ok ||= inside(f, zoneAt(one.p, true)); } sample(tr, f.t, one); out.push({ fact: f.id, ok, ev, t: f.t, who: f.who, h: one.h, where: placeName(one.a, one.p), text: f.text }); }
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
#ifdef USE_COLOR_ALPHA
 vC=color.rgb*4.;
#elif defined(USE_COLOR)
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
    if (m.parent !== root) { g.boundingSphere || g.computeBoundingSphere(); if (g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() < .15) return -1; } if (o.transparent && (o.opacity ?? 1) < .92) return 2; if (o.transparent && (o.map || o.alphaMap) && !(o.alphaTest > 0)) return -1; return o.isMeshBasicMaterial ? 1 : o.side === THREE.DoubleSide ? 3 : 0;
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

/* ───────── 介面小工具 ───────── */
const face = id => { const p = PEOPLE[id]; if (!p.art) return `<span class="rc-face" style="--c:${p.color}">${esc(p.name[0])}</span>`; const [u, [x, y, w, h]] = p.art, px = w < 1 ? x / (1 - w) * 100 : 0, py = h < 1 ? y / (1 - h) * 100 : 0; return `<span class="rc-face" style="--c:${p.color};background-image:url(${u});background-size:${100 / w}% ${100 / h}%;background-position:${px.toFixed(2)}% ${py.toFixed(2)}%"></span>`; };
const known = id => { const S = G.state.S, n = PEOPLE[id].name; return id === 'shen' || id === 'gao' || !!S.flags['met:' + id] || Object.keys(S.npc[id]?.asked || {}).length > 0 || Object.keys(S.claims).some(c => CLAIMS[c]?.who === id) || S.notes.some(x => x.text.includes(n)) || Object.keys(S.ev).some(e => { const d = EVIDENCE[e]; return d && (d.name + d.src + d.desc).includes(n); }); };
const btn = (act, icon, label, cls = '') => `<button type="button" class="ib ${cls}" data-act="${act}" aria-label="${label}" title="${label}">${ic(icon, 18)}</button>`;
const sfx = (n, o) => G.audio?.sfx?.(n, o), hms = t => { const s = Math.round(t); return `${fmt(s)}:${String(s % 60).padStart(2, '0')}`; }, pct = t => (t - T0) / (T1 - T0) * 100, span = s => s >= 60 ? `${Math.floor(s / 60)} 分${s % 60 ? ` ${Math.round(s % 60)} 秒` : '鐘'}` : `${Math.round(s)} 秒`;
const ta = id => /^(shen|ye|man)$/.test(id) ? '她' : '他';
const html = (el, s) => { if (el._h !== s) { el._h = s; el.innerHTML = s; } };
const FRAME = `<header class="rc-top"><h2>現場重建</h2><nav class="rc-floors" role="group" aria-label="樓層">${FLOORS.map(([f, n]) => `<button type="button" data-act="floor" data-f="${f}">${n}</button>`).join('')}</nav><div class="rc-tools">${btn('undo', 'undo', '復原')}${btn('saves', 'save', '版本')}${btn('reset', 'load', '全部清空', 'rc-reset').replace(/ d="[^"]*"/, ' d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"')}${btn('help', 'help', '操作說明')}${btn('close', 'close', '離開')}</div></header>
<aside class="rc-cast" aria-label="人物"></aside>
<aside class="rc-side"><nav role="tablist"><button type="button" role="tab" data-act="tab" data-t="move">走位</button><button type="button" role="tab" data-act="tab" data-t="say">證詞</button><button type="button" role="tab" data-act="tab" data-t="check">比對</button></nav><div class="rc-body"></div></aside>
<footer class="rc-time"><div class="rc-play"><button type="button" class="ib" data-act="play" aria-label="播放"></button><output class="rc-clock"></output><div class="rc-speed" role="group" aria-label="播放速度">${[1, 2, 4, 8].map(n => `<button type="button" data-act="speed" data-n="${n}">${n}×</button>`).join('')}</div></div><div class="rc-line"><div class="rc-ruler">${Array.from({ length: 7 }, (_, i) => `<i style="left:${i / 6 * 100}%"><b>${fmt(T0 + i * 300)}</b></i>`).join('')}</div><div class="rc-lanes"></div><div class="rc-head"><b></b></div></div></footer>
<div class="rc-tags" aria-hidden="true"></div><div class="rc-drop"></div><div class="rc-pop" hidden></div>
<div class="rc-eye" hidden><div class="rc-cross"></div><div class="rc-read"></div><div class="rc-eyebar"><div class="rc-who"><small>站在</small><div class="rc-from"></div></div><div class="rc-who"><small>看向</small><div class="rc-to"></div></div><label class="opt rc-fov"><span>視野</span><input type="range" min="18" max="90" step="1" data-r="fov"><output></output></label><div class="rc-look"><button type="button" data-act="look" data-k="model">素模</button><button type="button" data-act="look" data-k="night">夜色</button></div><button type="button" class="btn quiet" data-act="orbit">${ic('undo', 16)}<span>回到模型</span></button></div></div>`;

/** 現場重建系統 */
export function makeRecon() {
  const cctv = makeCCTV(), skin = makeSkin(), ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), v = new V3(), v2 = new V3(), st = { p: new V3() }; let A = null;
  const tracks = new Map(), track = id => A?.claim && SAY[A.claim].who === id ? A.claimTrack : tracks.get(id);
  const compileAll = () => { tracks.clear(); for (const id of CAST) { const l = R().who[id]; if (l?.length) tracks.set(id, compile(l)); } };
  const U = { time: { value: 0 }, lo: { value: -99 }, hi: { value: 99 } };

  /* ───── 樓層剖面 ───── */
  function shown(id, F) {
    const z = ZONES[id]; if (!z || FAR.has(id) || secret(id)) return false; const shell = SHELL[id]; if (shell) return F !== -1 && (id !== 'oldwing.shell' || F === 'x' || seen('oldhall')); if (!GROUPS.has(z.group)) return false;
    if (F === 'x' || F === 2) return true; return F === -1 ? z.level === -1 : z.level >= 0 && z.level <= F && id !== 'roof';
  }
  function floor(F, quiet) {
    A.floor = F; if (F !== 'x') R().floor = F; for (const id of A.zones) {
      const u = skin.zone(id), z = ZONES[id], s = SHELL[id]; A.vis.set(id, shown(id, F)); u.cut.value = F === 'x' ? 0 : 1; u.lo.value = -99; u.hi.value = 99; u.low.value = 0; u.dim.value = 0; if (F === 'x') continue;
      if (s) { u.low.value = 1; u.lo.value = F > 0 ? s[F] - .12 : -9; u.hi.value = s[Math.max(0, F)] + CUT; u.fy.value = s[Math.max(0, F)]; }
      else { const y = FLOOR_Y[id], out = z.indoor === false; u.fy.value = y; if (z.level === F) { u.hi.value = y + (out && F > 0 ? 9 : CUT); u.lo.value = -9; } else { u.hi.value = out && F > 0 ? 99 : F === 2 ? 99 : y + CUT; u.dim.value = out ? .28 : .5; } }
    }
    U.hi.value = 99; A.bg.userData.base.position.y = F === -1 ? -4.1 : -.12; A.L.el.querySelectorAll('[data-act=floor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === String(F))); if (!quiet) sfx('lever', { vol: .35 }); labels();
  }
  const levelOf = id => { const s = A.state.get(id); return s?.on ? levelAt(s.p) : null; };
  const onFloor = lv => A.floor === 'x' || lv === null || lv === A.floor;

  /* ───── 每次繪製前後：只有這台鏡頭看得到素模世界 ───── */
  const saved = { vis: [], kids: [], lights: [] };
  function stageIn() {
    const W = G.world, L = G.lights, X = G.weather, S = G.scene; saved.vis.length = saved.kids.length = saved.lights.length = 0; const model = A.look === 'model';
    for (const z of W.zones.values()) { saved.vis.push(z.group, z.group.visible); if (model) z.group.visible = A.mode === 'orbit' ? !!A.vis.get(z.id) : A.eyeVis.has(z.id); }
    for (const o of S.children) { if (o === W.root || o === A.group || o.isLight || o === G.camera) continue; if (model || o.userData?.reconHide) { saved.kids.push(o, o.visible); o.visible = false; } }
    for (const n of G.npcs.list?.values?.() || []) { const o = n.obj || n.group || n.figure; if (o?.isObject3D) { saved.kids.push(o, o.visible); o.visible = false; } }
    saved.kids.push(G.camera, G.camera.visible); G.camera.visible = false; A.bg.visible = model; if (!model) return;
    for (const l of S.children) if (l.isLight && l !== L.hemi && l !== X.moon) { saved.lights.push(l, l.intensity); l.intensity = 0; if (l.shadow) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = false; } }
    saved.fog = S.fog.density; saved.hemi = [L.hemi.intensity, L.hemi.color.getHex(), L.hemi.groundColor.getHex()]; saved.moon = [X.moon.intensity, X.moon.color.getHex(), ...X.moon.position.toArray()];
    S.fog.density = 1e-6; L.hemi.intensity = 2.1; L.hemi.color.set('#fff3dc'); L.hemi.groundColor.set('#8a7a66'); X.moon.intensity = 2.4; X.moon.color.set('#fff0d6'); X.moon.position.set(-46, 78, 42); X.moon.updateMatrixWorld(); X.moon.target.updateMatrixWorld();
  }
  function stageOut() {
    const L = G.lights, X = G.weather; for (let i = 0; i < saved.vis.length; i += 2) saved.vis[i].visible = saved.vis[i + 1]; for (let i = saved.kids.length - 2; i >= 0; i -= 2) saved.kids[i].visible = saved.kids[i + 1]; for (let i = 0; i < saved.lights.length; i += 2) saved.lights[i].intensity = saved.lights[i + 1];
    if (!saved.hemi) return; G.scene.fog.density = saved.fog; L.hemi.intensity = saved.hemi[0]; L.hemi.color.setHex(saved.hemi[1]); L.hemi.groundColor.setHex(saved.hemi[2]); X.moon.intensity = saved.moon[0]; X.moon.color.setHex(saved.moon[1]); X.moon.position.fromArray(saved.moon, 2); X.moon.updateMatrixWorld(); saved.hemi = null;
  }

  /* ───── 夜色：照原來的燈與雨看出去 ───── */
  function night(on) {
    const W = G.world, L = G.lights; if (on) { skin.set(false); const z = W.at(G.camera.position) || W.current; if (!z || W.current === z && A.night) return; A.night ||= { pinned: W.pinned, cur: W.current, vis: W.visible, groups: [...W.zones.values()].map(q => [q.group, q.group.visible]) }; W.pinned = z; W.current = z; W.visible = new Set([z.id, ...(z.sees || [])]); for (const y of W.zones.values()) y.group.visible = W.visible.has(y.id); L.setAmbient(...z.ambient); }
    else { if (A.night) { const n = A.night; A.night = null; W.pinned = n.pinned; W.current = n.cur; W.visible = n.vis; for (const [g, vis] of n.groups) g.visible = vis; if (n.cur) L.setAmbient(...n.cur.ambient); } if (A.open) skin.set(true); }
    G.weather.snap(); L.snap(G.camera); G.scene.fog.density = W.current?.fog[1] ?? G.scene.fog.density;
  }
  function look(k) { if (A.look === k) return; A.look = k; night(k === 'night'); A.L.el.querySelectorAll('[data-act=look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); }

  /* ───── 開啟、關閉 ───── */
  function open() {
    if (A || !G.state.playing || G.view || G.ui.find('recon')) return false; const S = R(); G.closeup.close(); G.tools?.holster?.(); G.ui.fade(1, 0); compileAll();
    const cam = G.camera; A = { open: true, floor: 0, mode: 'orbit', look: 'model', playing: false, vis: new Map(), eyeVis: new Set(), state: new Map(), figs: new Map(), undo: [], tab: S.lines.length && !S.stale ? 'check' : 'move', group: new THREE.Group(), was: { fov: cam.fov, near: cam.near }, orbit: { t: V([5, 0, -25]), r: 88, yaw: .5, pitch: .98 }, cur: { t: V([5, 0, -25]), r: 108, yaw: .2, pitch: 1.24 }, sel: CAST.includes(S.sel) ? S.sel : null, claim: null };
    A.zones = Object.keys(ZONES).filter(id => G.world.zone(id) && (SHELL[id] !== undefined || GROUPS.has(ZONES[id].group)) && !FAR.has(id) && !secret(id)); A.bg = backdrop(); A.group.name = 'recon'; A.group.add(A.bg); G.scene.add(A.group);
    skin.collect(A.zones); skin.set(true); const sc = G.scene, b0 = sc.onBeforeRender, a0 = sc.onAfterRender; A.hooks = [b0, a0]; sc.onBeforeRender = function (r, s, c, t) { b0.call(this, r, s, c, t); if (A && c === G.camera) { A.staged = true; stageIn(); } }; sc.onAfterRender = function (r, s, c) { if (A?.staged && c === G.camera) { A.staged = false; stageOut(); } a0.call(this, r, s, c); };
    G.view = view; G.ui.hideHud(true); const L = A.L = G.ui.layer({ id: 'recon', cls: 'recon', bare: true, sound: false, html: FRAME, actions: ACT, onKey: key, onClose: shut }); L.el.setAttribute('aria-label', '現場重建'); wire(L); floor(S.floor ?? 0, true); sync(); drawAll(); sfx('furniture', { vol: .5 }); sfx('uiopen'); G.audio?.sfx?.('dial', { delay: .25, vol: .4 }); G.ui.fade(0, .55);
    witnessNote(); if (!S.seen) { S.seen = 1; help(); } G.bus.emit('recon', { open: true }); return true;
  }
  function shut() {
    if (!A) return; const a = A; G.ui.fade(1, 0); if (a.night) night(false); drape(null); a.open = false; skin.set(false); skin.clear(); [G.scene.onBeforeRender, G.scene.onAfterRender] = a.hooks; for (const f of a.figs.values()) dropFigure(f.g); a.group.traverse(o => { if (o.isMesh && !o.userData.shared && o.material?.isShaderMaterial) { o.geometry.dispose(); o.material.dispose(); } }); a.group.removeFromParent(); A = null; if (G.view === view) G.view = null; G.camera.fov = a.was.fov; G.camera.near = a.was.near; G.camera.updateProjectionMatrix(); const e = G.player.view; if (e) G.camera.position.copy(e); G.camera.updateMatrixWorld(); G.lights.snap(G.camera); G.weather.snap(); G.ui.hideHud(!!G.ui.cinematic); G.state.touch(); sfx('uiclose'); G.ui.fade(0, .4); G.bus.emit('recon', { open: false });
  }

  /* ───── 鏡頭 ───── */
  function view(cam, dt) {
    if (!A) return; if (A.mode === 'orbit') { const o = A.orbit, c = A.cur, k = G.state.prefs.reduced ? 60 : 7; c.t.x = damp(c.t.x, o.t.x, k, dt); c.t.y = damp(c.t.y, o.t.y, k, dt); c.t.z = damp(c.t.z, o.t.z, k, dt); c.r = damp(c.r, o.r, k, dt); c.pitch = damp(c.pitch, o.pitch, k, dt); c.yaw += angleDiff(c.yaw, o.yaw) * (1 - Math.exp(-k * dt)); cam.position.set(c.t.x + c.r * Math.sin(c.yaw) * Math.cos(c.pitch), c.t.y + c.r * Math.sin(c.pitch), c.t.z + c.r * Math.cos(c.yaw) * Math.cos(c.pitch)); cam.lookAt(c.t); set(cam, 38, .4); }
    else { const w = A.w; if (w.follow) eyeOf(w.follow, w.p); w.cy += angleDiff(w.cy, w.yaw) * (1 - Math.exp(-9 * dt)); w.cp = damp(w.cp, w.pitch, 9, dt); w.cf = damp(w.cf, w.fov, 9, dt); w.cur.lerp(w.p, 1 - Math.exp(-6 * dt)); cam.position.copy(w.cur); cam.rotation.set(w.cp, w.cy, 0, 'YXZ'); set(cam, w.cf, .05); }
    cam.updateMatrixWorld(); tags();
  }
  const set = (cam, fov, near) => { if (cam.fov !== fov || cam.near !== near) { cam.fov = fov; cam.near = near; cam.updateProjectionMatrix(); } };
  const focus = (p, r) => { if (A.mode !== 'orbit') return; A.orbit.t.copy(p); if (r) A.orbit.r = Math.min(A.orbit.r, r); };

  /* 大幕跟著模型裡的時刻走：22:11 才升起。只動外觀與遮擋，不改存檔，離開時放回原位 */
  function drape(t) { const op = G.interact.openables.get('stage.curtain'); if (!op) return; if (t === null) return op.place(true); const a = smooth(clamp((t - T(22, 11)) / 5, 0, 1)); if (A.drape === a) return; A.drape = a; for (const p of op.parts) { p.apply(a, op.sign || 1); p.node.obj.updateMatrixWorld(true); p.node.sync(true); } }

  /* ───── 人偶 ───── */
  function sync() { // 依存檔重建人偶與路線
    const S = R(), want = new Set(CAST.filter(id => track(id)?.list.length)); for (const [id, f] of A.figs) if (!want.has(id)) { dropFigure(f.g); f.ring.geometry.dispose(); f.ring.material.dispose(); f.ring.removeFromParent(); f.path?.removeFromParent(); f.path?.geometry.dispose(); A.figs.delete(id); A.state.delete(id); }
    for (const id of want) {
      let f = A.figs.get(id); if (!f) { f = { hold: null, pose: '' }; f.g = figure(id, null); f.ring = new THREE.Mesh(new THREE.RingGeometry(.36, .46, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(PEOPLE[id].color).multiplyScalar(1.25), transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide, fog: false })); f.ring.renderOrder = 4; f.g.userData.figure?.lod?.(false); A.group.add(f.g, f.ring); A.figs.set(id, f); }
      const tr = track(id); if (f.tr !== tr) { f.tr = tr; f.path?.removeFromParent(); f.path?.geometry.dispose(); f.path?.material.dispose(); f.path = ribbon(tr, PEOPLE[id].color, U); A.group.add(f.path); }
    } pose(0);
  }
  function pose(dt) {
    const S = R(), t = S.t; drape(t); for (const id of CAST) { const f = A.figs.get(id); if (!f) continue; let s = A.state.get(id); if (!s) A.state.set(id, s = { p: new V3() }); sample(f.tr, t, s); if (A.drag?.id === id && A.drag.p) { s.on = true; s.moving = false; s.speed = 0; s.p.copy(A.drag.p); }
      const lv = s.on ? levelAt(s.p) : null, off = !!S.hide[id], see = s.on && !off && (A.mode === 'eye' ? A.w.follow !== id : onFloor(lv) || (A.floor === 1 && lv === 0) || A.floor === 2); f.g.visible = see; f.ring.visible = see && A.mode === 'orbit'; f.path.visible = !off && A.mode === 'orbit' && (!A.sel || A.sel === id || !!A.claim); f.path.material.uniforms.a.value = A.sel === id || A.claim ? .95 : .55; f.lv = lv; if (!s.on) continue;
      f.g.position.copy(s.p); f.yaw = f.yaw === undefined || dt === 0 ? s.yaw : f.yaw + angleDiff(f.yaw, s.yaw) * (1 - Math.exp(-10 * dt)); f.g.rotation.y = f.yaw; f.ring.position.set(s.p.x, s.p.y + .035, s.p.z); const near = A.sel === id ? 1.25 : 1; f.ring.scale.setScalar(near + (A.sel === id ? Math.sin(U.time.value * 3) * .05 : 0)); f.ring.material.color.set(s.bad ? '#ff4a2e' : PEOPLE[id].color).multiplyScalar(1.25);
      const h = HOLDS[s.h]?.[1] || null; if (f.g.userData.pawn && h !== f.hold) { const g = pawn(id, h); g.userData.pawn = true; f.g.removeFromParent(); A.group.add(g); f.g = g; f.hold = h; g.position.copy(s.p); g.rotation.y = f.yaw; } f.hold = h; const rate = R().speed, sp = s.moving && A.playing ? s.speed : 0, ps = s.moving ? s.speed > 2.2 ? 'run' : 'walk' : 'stand'; setPose(f.g, ps, U.time.value, { speed: Math.min(sp * Math.min(rate, 1.6), 4.2), hold: h, mood: 'calm' }); }
  }
  /* ───── 名牌與地名 ───── */
  function labels() {
    if (!A.L) return; const F = A.floor, box = A.L.el.querySelector('.rc-tags'), L = F === 'x' ? [['銀星大戲院', [0, 11, -28]], ['海燕旅社', [28, 9, -17]], ['藍月', [-2, 8.4, 13]], ['銀星街', [-20, .3, 0]], ['東巷', [17.5, .3, -45]], ['港邊後巷', [0, .3, -59]]] : Object.entries(ZONES).filter(([id, z]) => A.vis.get(id) && !SHELL[id] && z.level === F).map(([id, z]) => { const b = boxes(z)[0], c = id === 'street' ? [12, 2] : id === 'alley' ? [4, -59] : [(b[0] + b[3]) / 2, (b[2] + b[5]) / 2]; return [z.name.replace(/^.*[．]/, ''), [c[0], FLOOR_Y[id] + .3, c[1]]]; });
    box.innerHTML = L.map(([n]) => `<span class="rc-zone">${esc(n)}</span>`).join('') + CAST.map(id => `<span class="rc-name" data-id="${id}" style="--c:${PEOPLE[id].color}"><b>${PEOPLE[id].name}</b><i></i></span>`).join(''); A.zl = L.map(([, p], i) => [box.children[i], V(p)]); A.nl = CAST.map((id, i) => [box.children[L.length + i], id]);
  }
  const boxesOn = new Float32Array(80); let tagN = 0;
  function put(el, p, show, zone) { if (show) { v.copy(p).project(G.camera); show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; } const X = show ? (v.x + 1) / 2 * innerWidth : 0, Y = show ? (1 - v.y) / 2 * innerHeight : 0; if (Y < 56) show = false; if (show && zone) { const w = el._w ||= el.offsetWidth / 2 + 5; for (let i = 0; i < tagN; i += 3) if (Math.abs(boxesOn[i] - X) < boxesOn[i + 2] + w && Math.abs(boxesOn[i + 1] - Y) < 19) { show = false; break; } if (show && tagN < 78) { boxesOn[tagN] = X; boxesOn[tagN + 1] = Y; boxesOn[tagN + 2] = w; tagN += 3; } } if (el._on !== show) { el._on = show; el.style.visibility = show ? 'visible' : 'hidden'; } if (!show) return; el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`; }
  function tags() {
    if (!A.zl) return; const orb = A.mode === 'orbit'; tagN = 0; for (const [el, p] of A.zl) put(el, p, orb, true);
    for (const [el, id] of A.nl) { const f = A.figs.get(id), s = A.state.get(id), on = !!(f && s?.on && !R().hide[id] && f.g.visible && (orb || f.seen || A.w.to === id)); put(el, v2.copy(s?.p || v2).setY((s?.p.y || 0) + (orb ? 2.15 : 1.95)), on); if (!on) continue; const x = !orb && !f.seen ? '看不見' : s.bad ? '來不及' : A.floor !== 'x' && f.lv !== A.floor && orb ? FLOORS.find(q => q[0] === f.lv)?.[1] || '' : HOLDS[s.h]?.[1] ? HOLDS[s.h][0] : ''; if (el._x !== x) { el._x = x; el.lastChild.textContent = x; } const c = `rc-name ${A.sel === id ? 'on' : ''} ${s.bad || (!orb && !f.seen) ? 'bad' : ''}`; if (el._c !== c) { el._c = c; el.className = c; } }
  }

  /* ───── 證人視角 ───── */
  const suspectPhoto = () => has('zhaophoto') || !!G.state.S.claims.zhao_window || !!G.state.S.claims.zhao_moon;
  const POINTS = () => [['203.window', '203．窗口', seen('room203') || suspectPhoto()], ['hroof.edge', '旅社屋頂西緣', seen('hotelroof') || !!R().tests.window], ['booth.window', '放映間東窗', seen('booth')], ['hall.b07', 'B 排 07', true], ['elane.fig', '東巷．側門旁', seen('eastlane') || suspectPhoto()], ['lobby.center', '售票大廳', true]].filter(p => p[2]);
  function eyeOf(id, out) { const s = CAST.includes(id) ? A.state.get(id) : null, a = s ? s.a : id; if (EYES[a]) return out.set(...EYES[a]); if (s) return out.copy(s.p).setY(s.p.y + (PEOPLE[id].age < 30 && id !== 'gao' ? 1.56 : 1.64)); return out.set(...ANCHORS[a].slice(0, 3)).setY(ANCHORS[a][1] + (a === 'hall.b07' ? 1.14 : 1.58)); }
  function eye(id) {
    const s = CAST.includes(id) && A.state.get(id); if (CAST.includes(id) && !s?.on) return; const first = A.mode !== 'eye', w = A.w ||= { p: new V3(), cur: new V3(), fov: 52, cf: 52 }; w.from = id; w.follow = s ? id : null; eyeOf(id, w.p); const a = s ? s.a : id; w.yaw = s ? s.yaw + PI : ANCHORS[a][3]; w.pitch = -.04; w.to = null; w.res = null;
    if (/^(203\.window|hroof\.edge|booth\.window)$/.test(a || '')) aim(v.set(...PHOTO.aim)); if (first) { A.mode = 'eye'; w.cur.copy(w.p); w.cy = w.yaw; w.cp = w.pitch; w.cf = w.fov; G.ui.fade(1, 0); G.ui.fade(0, .4); A.L.el.classList.add('eyeing'); A.L.el.querySelector('.rc-eye').hidden = false; for (const z of A.zones) { const u = skin.zone(z); u.hi.value = 99; u.lo.value = -99; u.cut.value = u.dim.value = u.low.value = 0; } }
    const z = zoneAt(w.p), near = new Set(A.zones.filter(q => SHELL[q] || ZONES[q].indoor === false)); const add = q => { near.add(q); for (const x of ZONES[q]?.sees || []) near.add(x); }; if (z) { add(z); for (const x of [...(ZONES[z].sees || [])]) add(x); } add('booth'); A.eyeVis = new Set([...near].filter(q => A.zones.includes(q))); if (A.look === 'night') night(true); A.hud = 1; drawEye(); sfx('dial', { vol: .3 });
  }
  const see = m => !m.see && !m.sensor; function lineOfSight() { for (const [id, f] of A.figs) { const s = A.state.get(id); f.seen = !!s?.on && [1.5, .9].some(h => !G.physics.blocked(A.w.cur, v2.copy(s.p).setY(s.p.y + h), { predicate: see, slack: .35 })); } }
  function orbit() { if (A.mode !== 'eye') return; look('model'); A.mode = 'orbit'; A.L.el.classList.remove('eyeing'); A.L.el.querySelector('.rc-eye').hidden = true; if (A.mark) A.mark.visible = false; floor(A.floor, true); G.ui.fade(1, 0); G.ui.fade(0, .4); sfx('dial', { vol: .3 }); drawRays(); pose(0); }
  function aim(p) { const w = A.w; v2.subVectors(p, w.p); w.yaw = Math.atan2(-v2.x, -v2.z); w.pitch = Math.atan2(v2.y, Math.hypot(v2.x, v2.z)); }
  /** 視線測試：從證人的眼睛到目標身上七個點，逐一對真實幾何打射線 */
  function sight(to, quiet) {
    const w = A.w; w.to = to; w.rt = R().t; const base = to === 'photo' ? V(PHOTO.figure) : A.state.get(to)?.on ? A.state.get(to).p.clone() : null; if (!base) { w.res = null; return drawEye(); } aim(v.copy(base).setY(base.y + 1.05)); if (w.fov > 40 && !quiet) w.fov = 34; const dir = v2.subVectors(base, w.p).setY(0).normalize().clone(), side = new V3(-dir.z, 0, dir.x), pts = [.15, .5, .9, 1.25, 1.6].map(h => base.clone().setY(base.y + h)); for (const k of [-.19, .19]) pts.push(base.clone().setY(base.y + 1.2).addScaledVector(side, k));
    let see = 0, hit = null; for (const q of pts) { const h = skin.sight(w.p, q, A.eyeVis); if (!h) see++; else if (!hit || q === pts[3]) hit = h; } const a = PHOTO.awning, aw = hit && hit.point.x > a.x[0] - .3 && hit.point.x < a.x[1] + .3 && hit.point.z > a.z[0] - .5 && hit.point.z < a.z[1] + .5 && hit.point.y > a.y[0] - .5 && hit.point.y < a.y[1] + .5, L = w.p.distanceTo(base);
    w.res = { see, n: pts.length, aw, d: hit?.dist, L }; w.res.text = see >= 3 ? (see === pts.length ? `看得見。距離 ${L.toFixed(0)} 公尺，中間沒有東西擋著。` : `看得見大半個人。距離 ${L.toFixed(0)} 公尺。`) : see ? '只露出一小角，認不出是誰。' : aw ? `看不見。${hit.dist.toFixed(0)} 公尺外，整片雨棚橫在中間。` : `看不見。${hit.dist.toFixed(0)} 公尺外就被擋住了。`;
    if (!quiet) sfx(see >= 3 ? 'clue' : 'tick'); const from = w.follow ? A.state.get(w.follow).a : w.from, key = from === '203.window' ? 'window' : from === 'hroof.edge' ? 'roof' : null, lane = to === 'photo' || zoneAt(base) === 'eastlane'; if (key && lane) { R().tests[key] = { eye: w.p.toArray().map(q => +q.toFixed(2)), to: base.toArray().map((q, i) => +(q + (i === 1 ? 1.1 : 0)).toFixed(2)), hit: see < 3 && hit ? hit.point.toArray().map(q => +q.toFixed(2)) : null, see, n: pts.length, aw: !!aw }; G.state.touch(); witnessNote(); } drawEye();
  }
  /* 證人視角的結果寫進調查。沒聽過那張照片之前，角度沒有意義，等聽到了再說 */
  function witnessNote() {
    const T = R().tests || {}; if (!suspectPhoto()) return; if (T.window?.aw && T.window.see < 3) { if (G.story.addEvidence('angle2f', { how: '現場重建' })) { G.story.note('從 203 的窗口往東巷看，雨棚擋在中間。要把那個人拍進去，鏡頭得在雨棚管不到的地方。旅社往上還有一層，可以上去看看。', { src: '現場重建', id: 'recon-up', kind: 'thought' }); } }
    if (T.roof && T.roof.see >= 3 && !has('angleroof')) G.story.note('模型裡，旅社屋頂西緣看得見東巷側門。模型只說得出角度，牆角和水溝蓋對不對得上，要親自上去拿照片比一比。', { src: '現場重建', id: 'recon-roof', kind: 'thought' });
  }
  function drawRays() { // 測過的視線留在模型上
    A.rays?.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); A.rays?.removeFromParent(); A.rays = new THREE.Group(); for (const q of Object.values(R().tests)) { const a = V(q.eye), b = V(q.hit || q.to), c = q.hit ? '#ff5a3c' : '#8fe0c8', m = new THREE.MeshBasicMaterial({ color: c, fog: false }); m.userData.shared = false; const d = v.subVectors(b, a), L = d.length(), t = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, L, 6), m); t.position.copy(a).addScaledVector(d, .5); t.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); const e = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), m); e.position.copy(b); const s = e.clone(); s.position.copy(a); A.rays.add(t, e, s); } A.group.add(A.rays);
  }
  function drawEye() {
    if (!A || A.mode !== 'eye') return; const w = A.w, q = s => A.L.el.querySelector(s), chip = (act, id, n, on) => `<button type="button" data-act="${act}" data-id="${id}" aria-pressed="${on}">${esc(n)}</button>`, ppl = CAST.filter(id => A.state.get(id)?.on && !R().hide[id]);
    html(q('.rc-from'), ppl.map(id => chip('from', id, PEOPLE[id].name, w.from === id)).join('') + POINTS().map(([id, n]) => chip('from', id, n, w.from === id)).join('')); html(q('.rc-to'), (ppl.filter(id => id !== w.from).map(id => chip('to', id, PEOPLE[id].name, w.to === id)).join('') + (suspectPhoto() ? chip('to', 'photo', '照片裡的人影', w.to === 'photo') : '')) || '<em>模型裡沒有別人</em>');
    const r = q('.rc-read'), P = POINTS().find(p => p[0] === w.from); html(r, `<small>${esc(w.follow ? `${PEOPLE[w.follow].name}　${placeName(A.state.get(w.follow).a, A.state.get(w.follow).p)}` : P?.[1] || '')}　${fmt(R().t)}</small>${w.res ? `<p class="${w.res.see >= 3 ? 'ok' : 'no'}">${esc(w.res.text)}</p>` : '<p>拖曳轉動視線，或選一個要看的人。</p>'}`); q('.rc-fov input').value = w.fov; q('.rc-fov output').textContent = `${Math.round(w.fov)}°`; A.L.el.querySelectorAll('[data-act=look]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === A.look));
    if (w.to === 'photo' && !A.mark) { A.mark = pawn('zhao'); const dark = mat('plain', { color: '#4d4a44', rough: .9 }); A.mark.traverse(o => { if (o.isMesh) o.material = dark; }); A.mark.position.set(...PHOTO.figure); A.group.add(A.mark); } if (A.mark) A.mark.visible = w.to === 'photo' && !ppl.some(id => A.state.get(id).p.distanceTo(A.mark.position) < 1);
  }

  /* ───── 編輯走位 ───── */
  const cp = o => JSON.parse(JSON.stringify(o));
  function edit(fn) { const S = R(); A.undo.push(JSON.stringify({ who: S.who, hide: S.hide, sel: A.sel })); if (A.undo.length > 60) A.undo.shift(); if (A.claim) endClaim(); fn(S); for (const id in S.who) if (!S.who[id].length) delete S.who[id]; if (S.lines.length) S.stale = true; G.state.touch(); compileAll(); sync(); drawAll(); }
  function undo() { const u = A.undo.pop(); if (!u) { sfx('tick'); return; } const S = R(), o = JSON.parse(u); if (A.claim) endClaim(); S.who = o.who; S.hide = o.hide; select(o.sel, true); if (S.lines.length) S.stale = true; G.state.touch(); compileAll(); sync(); drawAll(); sfx('paper'); }
  const snapT = t => clamp(Math.round(t / 30) * 30, T0, T1), at30 = (l, t) => l.find(w => Math.abs(w.t - t) < 15);
  function place(id, p, a) { edit(S => { const l = S.who[id] ||= [], t = snapT(S.t), w = at30(l, t), h = l.length ? sample(tracks.get(id), t, st).h : 'none'; if (w) { w.p = p; w.a = a; delete w.yaw; } else l.push({ t, p, a, h }); l.sort((x, y) => x.t - y.t); S.t = t; }); select(id); sfx('furniture', { vol: .5 }); }
  /** 游標下的地面：該樓層各區的地板 → 貼近真實高度 → 吸附最近的站位 */
  function pickFloor(x, y) {
    ray.setFromCamera(m2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), G.camera); const o = ray.ray.origin, d = ray.ray.direction; let best = null; if (d.y > -.02) return null;
    for (const id of A.zones) { const z = ZONES[id]; if (SHELL[id] !== undefined || !A.vis.get(id) || (A.floor !== 'x' && z.level !== A.floor) || (A.floor === 'x' && z.indoor !== false)) continue; const fy = FLOOR_Y[id], k = (fy - o.y) / d.y; if (k < 0) continue; const px = o.x + d.x * k, pz = o.z + d.z * k; for (const b of boxes(z)) if (px > b[0] + .15 && px < b[3] - .15 && pz > b[2] + .15 && pz < b[5] - .15 && (!best || k < best.k)) best = { k, id, p: new V3(px, fy, pz) }; }
    if (!best) return null; const h = G.physics.ray(v.copy(best.p).setY(best.p.y + .62), v2.set(0, -1, 0), 2.6); if (h && h.dist > .05) best.p.y = h.point.y; let a = null, bd = A.floor === 'x' ? 3.2 : 1.5; for (const [k, q] of Object.entries(ANCHORS)) { if (q[4] !== best.id || k.startsWith('p.')) continue; const dd = Math.hypot(q[0] - best.p.x, q[2] - best.p.z); if (dd < bd && Math.abs(q[1] - best.p.y) < 1.2) { bd = dd; a = k; } } if (a) best.p.set(...ANCHORS[a].slice(0, 3)); return { p: best.p, a, zone: best.id };
  }
  const near = (x, y) => { let best = null, bd = 34; for (const [id, f] of A.figs) { const s = A.state.get(id); if (!f.g.visible || !s?.on) continue; for (const h of [.2, .9, 1.6]) { v.copy(s.p).setY(s.p.y + h).project(G.camera); const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (d < bd) { bd = d; best = id; } } } return best; };
  function startDrag(id, e, fromDock) {
    const drop = A.L.el.querySelector('.rc-drop'); A.drag = { id, p: null }; drop.innerHTML = face(id) + '<b></b>'; drop.className = 'rc-drop on'; drop.style.setProperty('--c', PEOPLE[id].color); if (A.playing) toggle(false); sfx('pickup', { vol: .5 }); let hit = null;
    const mv = ev => { const over = ev.target.closest?.('.rc-cast,.rc-side,.rc-time,.rc-top'); hit = over ? null : pickFloor(ev.clientX, ev.clientY); drop.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; drop.classList.toggle('bad', !hit); drop.lastChild.textContent = hit ? placeName(hit.a, hit.p) : over ? '' : '這裡站不了人'; if (hit?.a !== A.drag.a && hit?.a) sfx('tick', { vol: .3 }); A.drag.a = hit?.a; A.drag.p = hit?.p || null; if (hit && !A.figs.has(id)) marker(hit.p, id); else if (hit) marker(null); };
    const off = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); drop.className = 'rc-drop'; if (!A) return; A.drag = null; marker(null); }, up = ev => { off(); if (!A) return; if (hit && ev.type === 'pointerup') place(id, hit.p.toArray().map(q => +q.toFixed(2)), hit.a); else sfx('tick'); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); A.offDrag = off; mv(e);
  }
  function marker(p, id) { if (!p) { if (A.mk) A.mk.visible = false; return; } if (!A.mk) { A.mk = new THREE.Mesh(new THREE.RingGeometry(.3, .5, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })); A.mk.renderOrder = 8; A.group.add(A.mk); } A.mk.visible = true; A.mk.material.color.set(PEOPLE[id].color).multiplyScalar(1.3); A.mk.position.copy(p).y += .05; }
  function select(id, quiet) { A.sel = id; R().sel = id; if (id && !quiet && A.tab === 'check') A.tab = 'move'; drawAll(); }
  function toggle(on = !A.playing) { const S = R(); if (on && S.t >= T1 - 1) S.t = T0; A.playing = on; if (!on) S.t = Math.round(S.t); G.state.touch(); sfx(on ? 'switch' : 'tick', { vol: .5 }); drawPlay(); }
  function seek(t, snap) { R().t = clamp(snap ? snapT(t) : t, T0, T1); G.state.touch(); }

  /* ───── 證詞 ───── */
  const sayable = () => Object.keys(SAY).filter(k => G.state.S.claims[k]);
  function test(k) { if (A.claim === k) { endClaim(); sync(); drawAll(); return; } if (A.mode === 'eye') orbit(); A.claim = k; A.claimTrack = compile(SAY[k].pts.map(([t, a, h]) => ({ t, p: ANCHORS[a].slice(0, 3), a, h: h || 'none' }))); R().said[k] = 1; if (A.playing) toggle(false); seek(SAY[k].t); sync(); A.tab = 'say'; const lv = ZONES[ANCHORS[SAY[k].pts.find(p => p[0] >= SAY[k].t)?.[1] || SAY[k].pts[0][1]][4]].level; if (A.floor !== lv) floor(lv, true); focus(v.set(...ANCHORS[SAY[k].pts.at(-1)[1]].slice(0, 3)), 34); sfx('paper'); drawAll(); G.state.touch(); A.L.el.querySelector('.rc-say.on')?.scrollIntoView({ block: 'nearest' }); }
  function endClaim() { A.claim = null; A.claimTrack = null; }
  function verdict(k) { // 這句話和手上的證物合不合
    const c = SAY[k], tr = A.claim === k ? A.claimTrack : compile(c.pts.map(([t, a, h]) => ({ t, p: ANCHORS[a].slice(0, 3), a, h: h || 'none' }))), end = c.open ? c.pts.at(-1)[0] : c.pts.at(-1)[0] + 90, all = compare(id => id === c.who ? tr : null, { fix: R().fix && has('clock3'), claim: true }).filter(r => r.t >= c.pts[0][0] - 75 && r.t <= end);
    if ((k === 'zhao_window') && has('angle2f')) all.push({ ok: false, ev: ['angle2f'], t: c.t, who: 'zhao', where: '203．窗邊' }); return all;
  }
  /* ───── 比對 ───── */
  function check() { if (A.claim) { endClaim(); sync(); } const S = R(), res = compare(track, { fix: S.fix && has('clock3') }); S.lines = res.map(({ fact, cam, ok, soft, ev, t, who, where, text }) => ({ fact, cam, ok, soft, ev, t, who, where, text: soft ? text : undefined })); S.stale = false; S.checked = (S.checked || 0) + 1; A.tab = 'check'; G.state.touch(); const n = res.filter(r => !r.ok && !r.soft).length; sfx(res.length ? n ? 'stamp' : 'clue' : 'tick', { vol: .7 }); drawAll(); }
  const rest = () => FACTS.some(f => f.by.some(has) && !R().who[f.who]?.length);
  const holdWord = r => r.h && r.h !== 'none' ? `，拿著${HOLDS[r.h][0]}` : '';

  /* ───── 畫面 ───── */
  const $ = q => A.L.el.querySelector(q);
  function drawCast() { const S = R(); html($('.rc-cast'), CAST.filter(id => known(id) || S.who[id]?.length).map(id => { const n = S.who[id]?.length || 0, bad = tracks.get(id)?.segs.some(s => s.bad); return `<div class="rc-p ${A.sel === id ? 'on' : ''} ${n ? 'placed' : ''} ${S.hide[id] ? 'off' : ''} ${bad ? 'bad' : ''}" data-id="${id}" style="--c:${PEOPLE[id].color}"><button type="button" class="rc-grab" data-act="who" data-id="${id}">${face(id)}<span><b>${PEOPLE[id].name}</b><small data-at="${id}"></small></span></button>${n ? `<button type="button" class="rc-hide" data-act="hide" data-id="${id}" aria-pressed="${!S.hide[id]}" aria-label="${S.hide[id] ? '顯示' : '隱藏'}${PEOPLE[id].name}">${ic(S.hide[id] ? 'minus' : 'eye', 15)}</button>` : ''}</div>`; }).join('') + `<p class="rc-note">把人拖到地板上</p>`); A.atEls = [...A.L.el.querySelectorAll('[data-at]')]; drawAt(); }
  function drawAt() { for (const el of A.atEls || []) { const id = el.dataset.at, s = A.state.get(id), x = !track(id)?.list.length ? '還沒放進模型' : !s?.on ? '還沒出現' : s.moving ? s.bad ? '來不及走到' : s.speed > 2.2 ? '跑著' : s.speed > WALK * 1.15 ? '快步走' : '走路中' : placeName(s.a, s.p); if (el.textContent !== x) el.textContent = x; } }
  function drawPlay() { const S = R(); html($('[data-act=play]'), ic(A.playing ? 'pause' : 'play', 20)); $('[data-act=play]').setAttribute('aria-label', A.playing ? '暫停' : '播放'); A.L.el.querySelectorAll('[data-act=speed]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === S.speed)); drawHead(); }
  function drawHead() { const S = R(), x = hms(S.t); if (A.headT === x) return; A.headT = x; $('.rc-clock').textContent = x; $('.rc-head').style.left = pct(S.t) + '%'; $('.rc-head b').textContent = fmt(S.t); const p = $('.rc-put b'), q = snapT(S.t), y = q % 60 ? hms(q) : fmt(q); if (p && p.textContent !== y) p.textContent = y; }
  function drawLanes() {
    const S = R(), ids = CAST.filter(id => track(id)?.list.length); A.L.el.style.setProperty('--n', Math.max(3, ids.length)); const marks = S.lines.length && !S.stale && !A.claim ? S.lines : []; html($('.rc-lanes'), ids.map(id => { const tr = track(id), L = tr.list; return `<div class="rc-lane ${A.sel === id ? 'on' : ''} ${S.hide[id] ? 'off' : ''}" data-id="${id}" style="--c:${PEOPLE[id].color}"><span>${PEOPLE[id].name}</span><u style="left:${pct(L[0].t)}%"></u>${tr.segs.map(s => s.len < .3 ? '' : `<i class="${s.bad ? 'bad' : s.fast ? 'fast' : ''}" style="left:${pct(s.leave)}%;width:${pct(s.t1) - pct(s.leave)}%"></i>`).join('')}${L.map((w, i) => `<button type="button" class="rc-w" data-w="${i}" data-id="${id}" style="left:${pct(w.t)}%" title="${fmt(w.t)}　${esc(placeName(w.a, V(w.p)))}" aria-label="${PEOPLE[id].name} ${fmt(w.t)} ${esc(placeName(w.a, V(w.p)))}"></button>`).join('')}${marks.filter(m => m.who === id).map(m => `<em class="${m.soft ? 'soft' : ''} ${m.ok ? 'ok' : 'no'}" style="left:${pct(m.t)}%"></em>`).join('')}</div>`; }).join('') || '<p class="rc-empty">時間軸還是空的。選一個時刻，把人放到當時該在的地方。</p>');
  }
  const places = () => { const g = {}; for (const [a, q] of Object.entries(ANCHORS)) { if (a.startsWith('p.') || !PLACE[a] || !A.zones.includes(q[4])) continue; (g[ZONES[q[4]].name] ||= []).push(`<option value="${a}">${PLACE[a]}</option>`); } return Object.entries(g).map(([n, o]) => `<optgroup label="${n}">${o.join('')}</optgroup>`).join(''); };
  const row = r => `<li class="${r.soft ? 'soft' : ''} ${r.ok ? 'ok' : 'no'}"><button type="button" data-act="goto" data-t="${r.t}" data-id="${r.who}"><i>${ic(r.ok ? 'check' : 'close', 13)}</i><span>${r.soft ? `<b>${esc(r.text)}</b><small>${names(r.ev)}　妳的模型裡，${ta(r.who)}${r.ok ? '確實經過那裡' : `在${esc(r.where)}`}</small>` : `<b>${fmt(r.t)}　${PEOPLE[r.who].name}在${esc(r.where)}</b><small>${names(r.ev)}${r.ok ? '　說得通' : '　對不上'}</small>`}</span></button></li>`;
  function drawSide() {
    const S = R(), id = A.sel; A.L.el.querySelectorAll('.rc-side [role=tab]').forEach(b => { b.setAttribute('aria-selected', b.dataset.t === A.tab); b.classList.toggle('dot', b.dataset.t === 'say' && sayable().some(k => !S.said[k])); }); const b = $('.rc-body');
    if (A.tab === 'move') {
      const L = id && S.who[id] || [], tr = tracks.get(id); html(b, !id ? '<p class="rc-hint">左邊選一個人，或直接把人拖到模型裡。</p>' : `<div class="rc-sel">${face(id)}<div><b>${PEOPLE[id].name}</b><small>${PEOPLE[id].job}</small></div></div><label class="rc-put"><span><b>${fmt(snapT(S.t))}</b> 放到</span><select data-r="place"><option value="">選一個地方</option>${places()}</select></label>
      <ol class="rc-pts">${L.map((w, i) => { const s = tr?.segs[i - 1], g = s && s.len > .3 ? `<li class="rc-leg ${s.bad ? 'bad' : ''}">${s.bad ? `${Math.round(s.len)} 公尺只有${span(s.dt)}，來不及` : `${Math.round(s.len)} 公尺　${s.fast ? s.v > 2.2 ? '得用跑的' : '得快步走' : `走${span(Math.round(s.len / WALK))}`}`}</li>` : ''; return `${g}<li class="rc-pt"><div class="rc-t"><button type="button" data-act="shift" data-i="${i}" data-d="-30" aria-label="早三十秒">${ic('minus', 11)}</button><button type="button" class="rc-tt" data-act="goto" data-t="${w.t}" data-id="${id}">${w.t % 60 ? hms(w.t) : fmt(w.t)}</button><button type="button" data-act="shift" data-i="${i}" data-d="30" aria-label="晚三十秒">${ic('plus', 11)}</button></div><b>${esc(placeName(w.a, V(w.p)))}</b><button type="button" class="rc-del" data-act="del" data-i="${i}" aria-label="拿掉這一站">${ic('close', 12)}</button><div class="rc-hold" role="group" aria-label="手上拿的東西">${Object.entries(HOLDS).map(([h, [n]]) => `<button type="button" data-act="hold" data-i="${i}" data-h="${h}" aria-pressed="${(w.h || 'none') === h}" title="${n}" aria-label="${n}"><i class="h-${h}"></i></button>`).join('')}</div></li>`; }).join('')}</ol>${L.length ? `<div class="rc-acts"><button type="button" class="btn quiet" data-act="turn">${ic('undo', 15)}<span>轉向</span></button><button type="button" class="btn quiet" data-act="eyeof">${ic('eye', 15)}<span>${ta(id)}的視角</span></button><button type="button" class="btn quiet" data-act="wipe">${ic('close', 15)}<span>移出模型</span></button></div>` : ''}`);
    } else if (A.tab === 'say') {
      const l = sayable(); html(b, `${has('clock3') && has('cctv') ? `<label class="opt sw rc-fix"><span>錄影時間加三分鐘</span><input type="checkbox" data-r="fix" ${S.fix ? 'checked' : ''}><i></i></label>` : ''}${l.length ? l.map(k => { const c = SAY[k], on = A.claim === k, r = on ? verdict(k) : []; return `<article class="rc-say ${on ? 'on' : ''}" data-k="${k}" style="--c:${PEOPLE[c.who].color}"><button type="button" data-act="say" data-k="${k}">${face(c.who)}<span><b>${PEOPLE[c.who].name}</b><q>${esc(CLAIMS[k].text)}</q></span></button>${on ? `<ul class="rc-res">${r.map(row).join('') || '<li class="none">手上的證物還說不了什麼。</li>'}</ul>` : ''}</article>`; }).join('') : '<p class="rc-hint">還沒有哪句話能擺進模型裡。多問幾個人，聽聽他們說自己在哪裡。</p>'}`);
    } else {
      const h = S.lines.filter(r => !r.soft), s = S.lines.filter(r => r.soft), n = Object.keys(S.who).length; html(b, `<button type="button" class="btn primary rc-check" data-act="check" ${n ? '' : 'disabled'}>${ic('clue', 16)}<span>與物證比對</span></button>${has('clock3') && has('cctv') ? `<label class="opt sw rc-fix"><span>錄影時間加三分鐘</span><input type="checkbox" data-r="fix" ${S.fix ? 'checked' : ''}><i></i></label>` : ''}${!S.checked ? `<p class="rc-hint">${n ? '只會比對妳手上已經有的證物。' : '先把人放進模型。'}</p>` : `${S.stale ? '<p class="rc-stale">走位改過了，這是上一次的結果。</p>' : ''}${S.lines.length ? `<p class="rc-sum"><b>${h.filter(r => r.ok).length}</b> 件說得通　<b class="no">${h.filter(r => !r.ok).length}</b> 件對不上</p>` : '<p class="rc-hint">手上的證物還沒有一件能說明這些走位。</p>'}<ul class="rc-res">${h.sort((a, c) => a.ok - c.ok || a.t - c.t).map(row).join('')}</ul>${s.length ? `<h4>對照監視錄影</h4><ul class="rc-res">${s.map(row).join('')}</ul>` : ''}${rest() ? '<p class="rc-hint">有些證物牽涉到的人，還沒放進模型。</p>' : ''}`}`);
    }
  }
  function drawAll() { if (!A?.L) return; drawCast(); drawLanes(); drawSide(); drawPlay(); drawEye(); drawRays(); $('[data-act=undo]').disabled = !A.undo.length; const c = $('.rc-pop'); if (!c.hidden && c.dataset.k === 'saves') saves(true); A.L.el.classList.toggle('claiming', !!A.claim); }

  /* ───── 版本、說明 ───── */
  function saves(keep) { const c = $('.rc-pop'), S = R(); if (!keep && !c.hidden && c.dataset.k === 'saves') { c.hidden = true; return; } c.hidden = false; c.dataset.k = 'saves'; html(c, `<button type="button" class="ib rc-x" data-act="closepop" aria-label="收起">${ic('close', 16)}</button><h4>儲存的版本</h4>${S.saves.length ? `<ul>${S.saves.map((q, i) => `<li><button type="button" data-act="load" data-i="${i}"><b>${esc(q.n)}</b><small>${Object.keys(q.who).map(id => PEOPLE[id].name).join('、')}</small></button><button type="button" class="ib" data-act="drop" data-i="${i}" aria-label="刪除${esc(q.n)}">${ic('close', 14)}</button></li>`).join('')}</ul>` : '<p>還沒有儲存過。不同的推測可以各留一份，隨時換回來。</p>'}<div class="rc-new"><input type="text" maxlength="14" placeholder="第 ${S.n + 1} 種推測" aria-label="版本名稱"><button type="button" class="btn" data-act="keep" ${Object.keys(S.who).length && S.saves.length < 6 ? '' : 'disabled'}>儲存現在的走位</button></div>`); }
  function help() { const c = $('.rc-pop'); if (!c.hidden && c.dataset.k === 'help') { c.hidden = true; return; } c.hidden = false; c.dataset.k = 'help'; html(c, '<h4>怎麼擺</h4><dl><dt>放人</dt><dd>選好時刻，把左邊的人拖到地板上。換個時刻再拖一次，人就會自己走過去。</dd><dt>看</dt><dd>左鍵拖曳旋轉，右鍵拖曳平移，滾輪遠近。點兩下移到那裡。</dd><dt>時間</dt><dd>空白鍵播放，左右鍵一次半分鐘。時間軸上的菱形可以拖曳。</dd><dt>證人視角</dt><dd>選一個人，按下視角鍵，看看當時到底看得見什麼。</dd></dl><button type="button" class="btn" data-act="closepop">知道了</button>'); }

  /* ───── 操作 ───── */
  const ACT = {
    floor: b => { if (A.mode === 'eye') orbit(); floor(b.dataset.f === 'x' ? 'x' : +b.dataset.f); pose(0); G.state.touch(); }, undo, reset: async () => { if (!Object.keys(R().who).length) return; if (await G.ui.confirm({ title: '全部清空', text: '把所有人移出模型，重新開始。儲存過的版本會留著，也可以按復原。', ok: '清空', danger: true }) && A) { edit(S => { S.who = {}; S.hide = {}; S.lines = []; S.checked = 0; }); sfx('paper'); } },
    saves: () => saves(), help, closepop: () => { $('.rc-pop').hidden = true; }, tab: b => { A.tab = b.dataset.t; if (A.tab !== 'say' && A.claim) { endClaim(); sync(); } drawAll(); }, play: () => toggle(), speed: b => { R().speed = +b.dataset.n; G.state.touch(); drawPlay(); },
    who: b => { const id = b.dataset.id; if (A.tab !== 'move') { A.tab = 'move'; if (A.claim) { endClaim(); sync(); } } select(id); const s = A.state.get(id); if (s?.on) { if (A.mode === 'orbit') { if (A.floor !== 'x' && A.floor !== levelAt(s.p)) floor(levelAt(s.p)); focus(s.p, 40); } } }, hide: b => { const S = R(), id = b.dataset.id; S.hide[id] ? delete S.hide[id] : S.hide[id] = 1; G.state.touch(); pose(0); drawAll(); },
    shift: b => edit(S => { const l = S.who[A.sel], w = l[+b.dataset.i], t = clamp(w.t + +b.dataset.d, T0, T1); if (!l.some(q => q !== w && q.t === t)) { w.t = t; S.t = t; } l.sort((x, y) => x.t - y.t); }), del: b => { edit(S => { S.who[A.sel].splice(+b.dataset.i, 1); }); sfx('paper'); }, hold: b => { edit(S => { S.who[A.sel][+b.dataset.i].h = b.dataset.h; }); sfx('pickup', { vol: .5 }); }, wipe: () => { edit(S => { delete S.who[A.sel]; }); sfx('paper'); },
    turn, eyeof: () => { const s = A.state.get(A.sel); if (!s?.on) { const L = R().who[A.sel]; if (!L) return; seek(L[0].t); pose(0); } eye(A.sel); }, from: b => eye(b.dataset.id), to: b => sight(b.dataset.id), orbit, look: b => look(b.dataset.k), check, say: b => test(b.dataset.k),
    goto: b => { seek(+b.dataset.t); if (A.playing) toggle(false); pose(0); const s = A.state.get(b.dataset.id); if (A.tab !== 'move') { A.sel = b.dataset.id; } if (s?.on && A.mode === 'orbit') { if (A.floor !== 'x') floor(levelAt(s.p), true); focus(s.p, 40); } drawAll(); },
    keep: () => { const S = R(), i = $('.rc-pop input'); S.n++; S.saves.push({ n: i.value.trim() || `第 ${S.n} 種推測`, t: G.state.S.time, who: cp(S.who) }); G.state.touch(); sfx('stamp', { vol: .5 }); drawAll(); }, load: b => { const q = R().saves[+b.dataset.i]; edit(S => { S.who = cp(q.who); S.hide = {}; }); $('.rc-pop').hidden = true; sfx('paper'); }, drop: b => { R().saves.splice(+b.dataset.i, 1); G.state.touch(); sfx('paper'); saves(true); },
  };
  function turn() { const id = A.sel, S = R(), l = S.who[id]; if (!l) return; const s = sample(tracks.get(id), S.t, st); if (!s.on) return; edit(() => { const w = l[s.i]; w.yaw = +(((faceOf(w) + PI / 4) % (PI * 2)).toFixed(3)); }); sfx('tick'); }
  function key(a, e) {
    if (a === 'jump') { if (e.target?.closest?.('button') && e.target !== A.L.el) return false; toggle(); return true; } if (a === 'left' || a === 'right') { if (e.code.startsWith('Arrow') || A.mode === 'orbit') seek(R().t + (a === 'left' ? -30 : 30), true); pose(0); return true; } if (a === 'rotate' && A.sel) { turn(); return true; } if (a === 'recon') { A.L.close(); return true; }
    if ((a === 'forward' || a === 'back') && A.mode === 'orbit') { A.orbit.r = clamp(A.orbit.r * (a === 'forward' ? .88 : 1.14), 7, 120); return true; } if (a === 'pause' && e.code === 'Escape') { const p = $('.rc-pop'); if (!p.hidden) { p.hidden = true; return true; } if (A.mode === 'eye') { orbit(); return true; } if (A.claim) { endClaim(); sync(); drawAll(); return true; } } return false;
  }
  function wire(L) {
    const el = L.el; let dr = null; const surface = t => t === el || t.classList.contains('rc-tags'), pts = new Map(); let pinch = 0;
    L.on(el, 'pointerdown', e => {
      if (!e.target.closest('.rc-pop,[data-act=saves],[data-act=help]')) $('.rc-pop').hidden = true;
      const g = e.target.closest('.rc-grab'), w = e.target.closest('.rc-w'), say = e.target.closest('.rc-say>button'); if (e.button === 0 && g) return later(e, () => startDrag(g.dataset.id, e, true)); if (e.button === 0 && say && !A.claim) return later(e, ev => cardDrag(say.dataset.k, ev)); if (e.button === 0 && w) { const S = R(), p = S.who[w.dataset.id]?.[+w.dataset.w]; if (!p || A.claim) return; A.sel = w.dataset.id; A.tab = 'move'; seek(p.t); pose(0); drawAll(); return later(e, () => slide(w.dataset.id, +w.dataset.w)); }
      if (e.target.closest('.rc-line')) { scrub(e); const mv = ev => scrub(ev), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (A) drawAll(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
      if (!surface(e.target)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (A.mode === 'orbit' && e.button === 0 && !e.shiftKey && pts.size === 1 && !A.claim) { const id = near(e.clientX, e.clientY); if (id) { pts.clear(); let moved = false; later(e, () => { moved = true; select(id); startDrag(id, e); }, () => { if (!moved) { select(id); sfx('tick'); } }); return; } } el.setPointerCapture(e.pointerId); dr = { x: e.clientX, y: e.clientY, pan: e.button > 0 || e.shiftKey }; el.classList.add('grabbing');
    });
    L.on(el, 'pointermove', e => {
      if (!dr) { if (A.mode === 'orbit' && surface(e.target) && !A.drag) el.style.cursor = near(e.clientX, e.clientY) ? 'pointer' : ''; return; } if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && A.mode === 'orbit') A.orbit.r = clamp(A.orbit.r * pinch / d, 7, 120); pinch = d; return; }
      const dx = e.clientX - dr.x, dy = e.clientY - dr.y; dr.x = e.clientX; dr.y = e.clientY; const o = A.orbit; if (A.mode === 'eye') { const w = A.w, k = w.fov / 52 * .0032; w.yaw += dx * k; w.pitch = clamp(w.pitch + dy * k, -1.45, 1.2); w.cy = w.yaw; w.cp = w.pitch; if (w.to) { w.to = null; w.res = null; drawEye(); } return; }
      if (dr.pan) { const k = o.r * .0011; o.t.x -= (Math.cos(o.yaw) * dx + Math.sin(o.yaw) * dy) * k; o.t.z -= (-Math.sin(o.yaw) * dx + Math.cos(o.yaw) * dy) * k; o.t.x = clamp(o.t.x, -50, 60); o.t.z = clamp(o.t.z, -80, 30); } else { o.yaw -= dx * .006; o.pitch = clamp(o.pitch + dy * .005, .12, 1.54); }
    });
    const end = e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) dr = null; el.classList.remove('grabbing'); }; L.on(el, 'pointerup', end); L.on(el, 'pointercancel', end); L.on(el, 'contextmenu', e => e.preventDefault());
    L.on(el, 'dblclick', e => { if (!surface(e.target) || A.mode !== 'orbit') return; const h = pickFloor(e.clientX, e.clientY); if (h) focus(h.p, 26); });
    L.on(el, 'wheel', e => { if (e.target.closest('.rc-side,.rc-cast,.rc-pop,.rc-eyebar')) return; e.preventDefault(); const k = Math.exp(clamp(e.deltaY, -120, 120) * .0012); if (A.mode === 'eye') { A.w.fov = clamp(A.w.fov * k, 18, 90); drawEye(); } else { A.orbit.r = clamp(A.orbit.r * k, 7, 120); } }, { passive: false });
    L.on(el, 'input', e => { if (e.target.dataset.r === 'fov') { A.w.fov = +e.target.value; $('.rc-fov output').textContent = `${Math.round(A.w.fov)}°`; } }); L.on(el, 'change', e => { const r = e.target.dataset.r; if (r === 'fix') { R().fix = e.target.checked; G.state.touch(); sfx('switch'); if (A.tab === 'check' && R().checked) check(); else drawAll(); } if (r === 'place' && e.target.value) { const a = e.target.value; const id = A.sel; place(id, ANCHORS[a].slice(0, 3), a); const lv = ZONES[ANCHORS[a][4]].level; if (A.floor !== 'x' && A.floor !== lv) floor(lv); focus(v.set(...ANCHORS[a].slice(0, 3)), 34); el.focus({ preventScroll: true }); } });
    const box = $('.rc-line'), scrub = e => { if (A.playing) toggle(false); const r = box.getBoundingClientRect(); seek(T0 + (e.clientX - r.left) / r.width * (T1 - T0)); R().t = Math.round(R().t / 5) * 5; pose(0); drawHead(); drawAt(); };
    function later(e, go, click) { const x = e.clientX, y = e.clientY, mv = ev => { if (Math.hypot(ev.clientX - x, ev.clientY - y) > 5) { off(); go(ev); } }, up = () => { off(); click?.(); }, off = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', off, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', off, true); }
    function slide(id, i) { let t = R().who[id][i].t; const btnEl = [...el.querySelectorAll('.rc-w')].find(b => b.dataset.id === id && +b.dataset.w === i), mv = e => { const r = box.getBoundingClientRect(), n = snapT(T0 + (e.clientX - r.left) / r.width * (T1 - T0)); if (n !== t && !R().who[id].some((w, k) => k !== i && w.t === n)) { t = n; btnEl.style.left = pct(t) + '%'; seek(t); drawHead(); sfx('tick', { vol: .25 }); } }, up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); if (!A) return; if (t !== R().who[id][i].t) edit(S => { S.who[id][i].t = t; S.who[id].sort((x, y) => x.t - y.t); }); else drawAll(); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); }
    function cardDrag(k, e) { const drop = $('.rc-drop'); drop.innerHTML = face(SAY[k].who) + '<b>放進模型，試試這句話</b>'; drop.style.setProperty('--c', PEOPLE[SAY[k].who].color); drop.className = 'rc-drop on'; sfx('paper', { vol: .5 }); const mv = ev => { drop.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; drop.classList.toggle('bad', !!ev.target.closest?.('.rc-side')); }, up = ev => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); drop.className = 'rc-drop'; if (A && !ev.target.closest?.('.rc-side')) test(k); }; mv(e); addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); }
    L.finish.push(() => A?.offDrag?.());
  }

  /* ───── 每影格 ───── */
  let ticks = 0;
  function update(dt) {
    if (++ticks === 4) autoSpot(); cctv.update(dt); if (!A) return; U.time.value += dt; const S = R(); if (A.playing) { S.t += dt * S.speed; if (S.t >= T1) { S.t = T1; toggle(false); } } drawHead(); pose(dt); A.hud = (A.hud || 0) + dt; if (A.hud > .2) { A.hud = 0; drawAt(); if (A.mode === 'eye') { const w = A.w; if (w.follow && !A.state.get(w.follow)?.on) orbit(); else { if (w.to && w.to !== 'photo' && w.rt !== S.t) { const s = A.state.get(w.to); if (!A.playing) sight(w.to, true); else { w.res = null; if (s?.on) aim(v.copy(s.p).setY(s.p.y + 1.05)); } } lineOfSight(); drawEye(); } } }
  }
  /** 給結案報告：放了幾個人、走位與手上證物相符與矛盾的件數 */
  function score() { const S = R(), had = !!A; if (!had) compileAll(); const r = compare(id => tracks.get(id)).filter(q => !q.soft); return { placed: Object.keys(S.who).filter(id => S.who[id].length).length, agree: r.filter(q => q.ok).length, conflict: r.filter(q => !q.ok).length }; }

  /* ───── 舞台上的模型桌 ───── */
  let spotDone = false; const sets = [];
  /** 在某一區擺一張戲院模型桌（重建的實體入口）。at 為桌腳地板中心、rot 為朝向；桌面 1.34×1.12、高 .8，模型高約 .2 */
  function spot(zone, { at, rot = 0, id = 'recon.table' } = {}) {
    const n = zone.node(at, rot, { body: 'kinematic' }), wood = ['wood', { color: '#4a3323' }], card = ['plain', { color: '#e9e0c8', rough: .92 }], dark = ['plain', { color: '#8d8571', rough: .95 }], K = .0125, Y = .815, mx = x => (x - 3) * K, mz = z => (z + 26) * K; spotDone = true;
    n.box({ c: [0, .775, 0], size: [1.34, .05, 1.12], mat: wood, bevel: .008, solid: true }); n.box({ c: [0, .7, 0], size: [1.2, .1, .98], mat: wood }); for (const x of [-.58, .58]) for (const z of [-.47, .47]) n.box({ c: [x, .33, z], size: [.06, .66, .06], mat: wood }); n.solid({ c: [0, .4, 0], size: [1.24, .72, 1.02] }); for (const z of [-.47, .47]) n.box({ c: [0, .16, z], size: [1.12, .035, .035], mat: wood });
    n.box({ c: [0, .806, 0], size: [1.2, .012, 1.0], mat: ['plain', { color: '#2f4a41', rough: .95 }] });
    const block = (x0, z0, x1, z1, y0, y1, m = card) => n.box({ c: [(mx(x0) + mx(x1)) / 2, Y + (y0 + y1) / 2 * K, (mz(z0) + mz(z1)) / 2], size: [(x1 - x0) * K, (y1 - y0) * K, (z1 - z0) * K], mat: m });
    const walls = (x0, z0, x1, z1, h, t = .7) => { block(x0, z0, x1, z0 + t, 0, h); block(x0, z1 - t, x1, z1, 0, h); block(x0, z0 + t, x0 + t, z1 - t, 0, h); block(x1 - t, z0 + t, x1, z1 - t, 0, h); };
    walls(-14, -56, 14, -7, 9.2); for (const [a, b, c, d] of [[-14, -19.3, 14, -18.7], [-11.3, -39, -10.7, -19], [10.7, -39, 11.3, -19], [-14, -47.3, 14, -46.7], [-14, -49.8, 6, -49.2], [-6.3, -56, -5.7, -49.5], [.7, -56, 1.3, -49.5], [5.7, -56, 6.3, -49.5]]) block(a, b, c, d, 0, 3.6); for (let i = 0; i < 9; i++) for (const x of [-9, .6]) block(x, -35 + i * 1.75, x + 8.4, -34.2 + i * 1.75, 0, .9, ['plain', { color: '#8c3a34', rough: .9 }]); block(-10.6, -47, 10.6, -39.2, 0, 1.1, ['wood', { color: '#9a7448' }]);
    walls(21, -27, 35, -7, 7.2); block(26.7, -27, 27.3, -7, 0, 3.6); walls(-10, 7, 6, 13.5, 6.4); walls(14, 7, 30, 13.5, 6.4); block(17, -30, 21, -8, 3, 3.4, dark); for (const z of [-29, -22, -15, -9]) block(17, z, 17.4, z + .4, 0, 3, dark); walls(-32, -56, -18, -42, 7, .7);
    const roof = n.child([mx(0), Y + 9.25 * K, mz(-31.5)], 0, { body: 'none' }); roof.box({ c: [0, .012, 0], size: [28.6 * K, .022, 49.6 * K], mat: card, bevel: .003 }); roof.box({ c: [-6 * K, .036, 2 * K], size: [3.4 * K, .028, 3.4 * K], mat: card }); roof.box({ c: [0, .034, 23.6 * K], size: [16 * K, .03, 1.2 * K], mat: ['plain', { color: '#8c3a34', rough: .9 }] });
    const glow = zone.glowMat('#ffe2ae', 2.6), brass = ['brass', {}]; n.cyl({ c: [-.56, .815, .44], r: .062, h: .02, seg: 28, mat: brass }); n.tube({ points: [[-.56, .82, .44], [-.565, 1.05, .43], [-.5, 1.2, .37], [-.4, 1.25, .28]], r: .007, mat: brass }); n.lathe({ at: [-.385, 1.17, .265], points: [[.02, .085], [.034, .08], [.05, .05], [.082, 0], [.078, 0], [.046, .048], [.018, .075]], rot: [0, 0, 0], seg: 28, mat: ['painted', { color: '#2f4b42' }] }); n.sphere({ c: [-.385, 1.195, .265], r: .026, mat: glow });
    const pawns = Object.fromEntries(CAST.map((c, i) => { const q = n.child([.52, .813, -.4 + i * .055], 0, { body: 'none' }); q.lathe({ at: [0, 0, 0], points: [[0, 0], [.013, 0], [.013, .004], [.006, .012], [.008, .028], [.0045, .036], [0, .038]], seg: 14, mat: ['plain', { color: PEOPLE[c].color, rough: .5 }] }); q.sphere({ c: [0, .043, 0], r: .0085, mat: ['plain', { color: PEOPLE[c].color, rough: .5 }] }); return [c, q.done()]; }));
    roof.done(); n.done(); const lp = n.worldPos([-.385, 1.14, .265]), light = zone.light({ at: lp, color: '#ffdca2', intensity: 1.4, distance: 3.2, mats: [glow], on: false, priority: 1.4 }), base = roof.obj.position.clone(); let k = 0, want = 0, run = false;
    const show = () => { for (const c of CAST) { const l = G.state.S.recon?.who?.[c], w = l?.[l.length - 1], o = pawns[c].obj; if (w && Math.abs(mx(w.p[0])) < .58 && Math.abs(mz(w.p[2])) < .48) { o.position.set(mx(w.p[0]), Y + .001, mz(w.p[2])); o.scale.setScalar(1.25); } else { o.position.set(.52, .813, -.4 + CAST.indexOf(c) * .055); o.scale.setScalar(1); } } };
    const go = w => { want = w; light.set(!!w || !!G.state.S.recon?.n0); if (run) return; run = true; G.interact.animate({ tick(dt) { k = clamp(k + (want ? dt : -dt) / .75, 0, 1); const e = smooth(k); roof.obj.position.set(base.x + .2 * e, base.y + Math.sin(e * PI) * .1 + .015 * e, base.z); roof.obj.rotation.z = -.5 * Math.sin(e * PI); if (k === want) { run = false; return false; } } }); };
    const place = () => { const e = k; roof.obj.position.set(base.x + .2 * e, base.y + .015 * e, base.z); show(); }; let wait = null;
    G.interact.add({ id, node: n, label: '戲院模型', verb: '重建現場', range: 2.4, enabled: () => !A && !wait, use: () => { R().n0 = 1; G.state.touch(); sfx('furniture', { at }); sfx('switch', { at, delay: .1 }); go(1); wait = { t: 0 }; G.interact.animate({ tick(dt) { wait.t += dt; if (wait.t < .8) return; wait = null; if (!open()) go(0); return false; } }); } });
    sets.push({ show, close: () => { show(); go(0); }, load: () => { light.set(!!G.state.S.recon?.n0); place(); } }); if (G.state.S.recon) sets.at(-1).load(); return n;
  }
  function autoSpot() { // 舞台模組沒有自己擺的話，找一塊空地放上去
    const z = G.world.zone('stage'); if (spotDone || !z || [...G.interact.targets.keys()].some(k => /recon/.test(k))) return; for (const [x, zz, rot] of [[-12.2, -45.6, PI / 2], [11.6, -45.4, -PI / 2], [-6.4, -45.7, 0], [6.6, -45.7, 0], [9.2, -45.7, 0], [-12.6, -40.6, PI / 2], [4.6, -45.2, 0]]) { let free = true; for (const dy of [.12, .5, .95, 1.3]) for (let i = 0; i < 8 && free; i++) { const a = i / 8 * PI * 2; if (G.physics.ray(v.set(x, dy, zz), v2.set(Math.cos(a), 0, Math.sin(a)), 1.02)) free = false; } const g = G.physics.ray(v.set(x, .3, zz), v2.set(0, -1, 0), 1); if (!free || !g || Math.abs(g.point.y) > .06) continue; spot(z, { at: [x, 0, zz], rot }); return; }
  }
  const api = {
    /** 進入重建模式；遊戲未開始或正在過場時回傳 false */
    open, get active() { return !!A; }, close() { A?.L.close(); }, score, spot, update,
    /** 監視器控制台，見 cctv.js */
    console: (zone, o) => cctv.console(zone, o), camera: (id, on) => cctv.camera(id, on), cctv,
    ready() { cctv.ready(); G.bus.on('press:recon', () => { if (G.state.playing && !G.ui.blocking() && !G.ui.cinematic && !G.view && !G.interact.sealed) open(); }); G.bus.on('recon', ({ open: o }) => { if (!o) for (const s of sets) s.close(); }); G.bus.on('resume', () => { for (const s of sets) s.load(); }); for (const e of ['evidence', 'claim']) G.bus.on(e, () => { if (G.state.S.recon?.tests) witnessNote(); }); },
    /** 測試用 */
    get _() { return A && { A, skin, tracks, near, pickFloor, place, sight, eye, orbit, check, test, select, seek, floor }; },
  };
  return api;
}
