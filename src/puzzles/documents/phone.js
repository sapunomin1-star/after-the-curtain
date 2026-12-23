// 轉盤電話。尺寸（寬×高×深）：desk .24×.17×.24（放桌面，at 為底面中心）；wall .24×.34×.14、booth .26×.50×.17（at 為背板底邊中心，貼牆，局部 +z 朝使用者）。正面需淨空 .6。
import { ZONES } from '../../world/layout.js';
import { THREE, G, clamp, damp, PI, TAU, rig, hot, every, tween, wait, closeup, digitOf, planeAt, board, text, disc, coil, discShape, sfx, state, touch, FONT } from './kit.js';

/** 霧港的電話號碼。inside：只能從戲院內線撥通；free：公用電話免投幣 */
export const PHONEBOOK = {
  427: { name: '後台分機', inside: true }, 117: { name: '報時台', free: true }, 110: { name: '霧港分局', free: true }, 3517: { name: '海燕旅社總機' }, 2846: { name: '藍月咖啡酒館' },
  6062: { name: '高公館' }, 5021: { name: '偵探事務所' }, 4410: { name: '沈月白公寓' }, 1928: { name: '銀星大戲院總機' },
};
/** 各台電話自己的號碼（撥自己的號碼只會聽到忙線） */
const OWN = { lobby: '1928', stage: '427', booth: '427', office: '1928', cafe: '2846', agency: '5021', gao: '6062', flat: '4410', hotel: '3517', police: '110' };
const known = Object.keys(PHONEBOOK), STOP = -18 * PI / 180, angleOf = d => (d || 10) * PI / 6, travel = d => angleOf(d) - STOP;
export const phones = new Map();
let mats = null;
const BLACK = ['plain', { color: '#0d0d0e', rough: .22, normal: .15 }], STEEL = ['metal', { normal: .25, color: '#c4c3bb', rough: .26 }], GREY = ['plain', { metal: .12, normal: .3, color: '#38474a', rough: .5 }];

function dialFace(num, pub) {
  return board(256, 256, (c, w) => {
    disc(c, 128, 128, 128, '#efe6cf'); disc(c, 128, 128, 124, null, '#8d7a55', 2); for (let i = 1; i <= 10; i++) { const a = angleOf(i), x = 128 + Math.cos(a) * 95, y = 128 - Math.sin(a) * 95; text(c, i % 10, x, y + 1, 30, { font: FONT.latin, weight: 700, align: 'center', color: i === 10 ? '#8e2f22' : '#1b1d1c' }); }
    disc(c, 128, 128, 44, '#f6efdc', '#7a6844', 2); text(c, '霧港電信', 128, 113, 13, { align: 'center', color: '#5a4a30' }); text(c, num || (pub ? '公　用' : '內　線'), 128, 135, 24, { font: FONT.latin, weight: 700, align: 'center', color: '#23262a' });
  }, { rough: .45, dim: 1 });
}
/** 話筒模型：沿局部 x，聽筒在 −x、話筒在 +x，朝 −y */
export function handset(B, m = BLACK) {
  B.tube({ points: [[-.082, .004, 0], [-.05, .022, 0], [0, .029, 0], [.05, .022, 0], [.082, .004, 0]], r: .0125, seg: 12, steps: 26, mat: m });
  for (const s of [-1, 1]) { B.lathe({ at: [s * .088, -.024, 0], rot: [0, 0, s * .16], points: [[.0001, 0], [.021, 0], [.0265, .005], [.0275, .014], [.024, .026], [.015, .036], [.0001, .039]], mat: m, seg: 26 }); B.cyl({ c: [s * .0915, -.0247, 0], r: .017, h: .0015, seg: 22, rot: [0, 0, s * .16], mat: ['metal', { normal: .25, color: '#6f7070' }] }); }
  B.cyl({ c: [.104, -.004, 0], r: .0042, h: .02, axis: 'x', seg: 8, mat: m });
}
/** 轉盤電話。o: {id, at, rot, style:'desk|wall|booth', internal, number} */
export function phone(zone, o) {
  const style = o.style || 'desk', R = rig(zone, o), { B, W } = R, id = o.id, own = o.number || OWN[id] || '', S = state('phone'), inside = !!o.internal || ZONES[zone.id]?.group === '銀星大戲院', paid = style === 'booth' && id !== 'lobby' && !inside;
  const face = dialFace(own.length === 4 ? own : '', paid); let D, CR, hookPos, cam;                       // D 轉盤位置；CR 話筒靜置
  if (style === 'desk') {
    const s = new THREE.Shape(); s.moveTo(-.1, 0); s.lineTo(-.1, .062); s.quadraticCurveTo(-.098, .094, -.066, .096); s.lineTo(-.022, .096); s.quadraticCurveTo(-.004, .096, .012, .084); s.lineTo(.092, .034); s.quadraticCurveTo(.106, .024, .106, .01); s.lineTo(.106, 0); s.closePath();
    B.extrude({ shape: s, depth: .176, bevel: .009, seg: 10, at: [.088, .01, 0], rot: [0, -PI / 2, 0], mat: BLACK }); B.box({ c: [0, .006, .003], size: [.182, .012, .2], mat: BLACK, bevel: .004 });
    for (const x of [-.075, .075]) for (const z of [-.075, .08]) B.cyl({ at: [x, 0, z], r: .009, h: .006, seg: 10, mat: ['plain', { color: '#2b2622' }] });
    for (const x of [-1, 1]) { B.box({ c: [x * .062, .112, -.045], size: [.02, .022, .062], mat: BLACK, bevel: .006 }); for (const z of [-.073, -.017]) B.box({ c: [x * .062, .128, z], size: [.022, .02, .01], mat: BLACK, bevel: .004 }); }
    B.solid({ c: [0, .06, 0], size: [.19, .12, .21] }); D = { p: [0, .0738, .0605], r: [-(PI / 2 - .5586), 0, 0] }; CR = { p: [0, .152, -.045], r: [0, 0, 0] }; hookPos = [0, .118, -.045]; cam = R.cam([0, .47, .34], [0, .062, .03], 34);
    R.from = new THREE.Vector3(-.088, .02, -.06);
  } else if (style === 'wall') {
    B.box({ c: [0, .17, .012], size: [.24, .34, .024], mat: ['wood', { color: '#4a2d1c' }], bevel: .006 }); B.box({ c: [0, .155, .06], size: [.18, .25, .08], mat: BLACK, bevel: .016 }); B.box({ c: [0, .275, .062], size: [.1, .02, .06], mat: BLACK, bevel: .006 });
    for (const s of [-1, 1]) { B.box({ c: [s * .058, .293, .062], size: [.02, .022, .06], mat: BLACK, bevel: .005 }); B.box({ c: [s * .058, .31, .09], size: [.02, .024, .01], mat: BLACK, bevel: .003 }); }
    B.solid({ c: [0, .17, .05], size: [.24, .34, .1] }); D = { p: [0, .14, .1015], r: [-.06, 0, 0] }; CR = { p: [0, .333, .062], r: [0, 0, 0] }; hookPos = [0, .295, .062]; cam = R.cam([0, .2, .62], [0, .175, .06], 38); R.from = new THREE.Vector3(-.06, .032, .06);
  } else {
    B.box({ c: [0, .25, .01], size: [.27, .5, .02], mat: ['metal', { normal: .25, color: '#6d7273' }], bevel: .006 }); B.box({ c: [.012, .25, .075], size: [.2, .44, .12], mat: GREY, bevel: .014 }); B.box({ c: [.012, .43, .137], size: [.17, .046, .006], mat: STEEL, bevel: .002 }); B.box({ c: [.012, .082, .137], size: [.074, .056, .008], mat: STEEL, bevel: .003 }); B.box({ c: [.012, .078, .1405], size: [.05, .034, .004], mat: ['black'] });
    B.box({ c: [.07, .43, .1415], size: [.026, .034, .004], mat: 'brass', bevel: .001 }); B.box({ c: [.07, .43, .1445], size: [.0035, .02, .002], mat: ['black'] }); for (const [x, y] of [[-.075, .455], [.1, .455], [-.075, .06], [.1, .06]]) B.cyl({ c: [x, y, .1365], r: .005, h: .004, axis: 'z', seg: 8, mat: STEEL });
    const lab = board(256, 64, (c, w, h) => { c.fillStyle = '#e8ddc0'; c.fillRect(0, 0, w, h); text(c, paid ? '市內通話　一枚' : '館內與市內通話', 128, 22, 21, { align: 'center', weight: 700, color: '#26302f' }); text(c, paid ? '報時 117　警局 110　免投幣' : '分機請直撥', 128, 47, 16, { align: 'center', color: '#7a2c20' }); }, { rough: .6, dim: .9 }); B.plane({ c: [-.018, .43, .1408], size: [.13, .034], mat: lab.mat });
    B.box({ c: [-.112, .33, .07], size: [.03, .05, .1], mat: GREY, bevel: .006 }); for (const s of [-1, 1]) B.box({ c: [-.128, .33 + s * .014, .118], size: [.02, .008, .03], mat: STEEL, bevel: .002 });
    B.solid({ c: [0, .25, .07], size: [.27, .5, .14] }); D = { p: [.012, .25, .1365], r: [0, 0, 0] }; CR = { p: [-.146, .255, .115], r: [0, 0, -PI / 2] }; hookPos = [-.112, .33, .115]; cam = R.cam([.0, .29, .74], [0, .26, .08], 40); R.from = new THREE.Vector3(-.05, .035, .08);
  }
  const frame = R.part(D.p, D.r, n => { n.cyl({ c: [0, 0, .002], r: .061, h: .006, axis: 'z', seg: 40, mat: STEEL }); n.geom(new THREE.CircleGeometry(.0555, 40), face.mat, { c: [0, 0, .0056], uv: 'keep' }); });
  const wheel = R.part([0, 0, .0085], 0, n => {
    const holes = []; for (let i = 1; i <= 10; i++) { const a = angleOf(i); holes.push([Math.cos(a) * .0412, Math.sin(a) * .0412, .0087]); } holes.push([0, 0, .019]);
    n.geom(new THREE.ExtrudeGeometry(discShape(.0535, holes), { depth: .0022, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0006, bevelSegments: 1, curveSegments: 26 }), ['metal', { normal: .25, color: '#a9a89f', rough: .3 }]); n.torus({ c: [0, 0, .0026], r: .0195, t: .0012, seg: 6, steps: 28, mat: STEEL });
  }, { parent: frame });
  const stop = R.part([0, 0, 0], 0, n => { const a = STOP - .1; n.box({ c: [Math.cos(a) * .052, Math.sin(a) * .052, .0145], size: [.024, .0055, .0025], rot: [0, 0, a], mat: STEEL, bevel: .001 }); n.box({ c: [Math.cos(a) * .0625, Math.sin(a) * .0625, .009], size: [.004, .0055, .014], rot: [0, 0, a], mat: STEEL }); }, { parent: frame }); void stop;
  const hs = R.part(CR.p, CR.r, handset), hook = R.part(hookPos, 0, n => { if (style === 'booth') n.box({ c: [-.012, 0, 0], size: [.03, .01, .012], mat: STEEL, bevel: .002 }); else for (const s of [-1, 1]) n.cyl({ c: [s * .034, 0, 0], r: .005, h: .02, seg: 10, mat: STEEL }); }), lampM = null; void lampM;
  const cord = coil(R.root, { turns: style === 'booth' ? 30 : 24, r: .0055, t: .0017, sag: .05 }), endL = new THREE.Vector3(), up = new THREE.Vector3();
  const home = { p: new THREE.Vector3(...CR.p), q: hs.obj.quaternion.clone() };
  const P = { id, zone, node: hs, state: 'idle', dialed: '', turn: 0, digits: [], off: 0, ringing: null, held: 0, number: own };
  const cordUpdate = sag => { hs.obj.updateMatrix(); endL.set(.113, -.004, 0).applyMatrix4(hs.obj.matrix); cord.set(R.from, endL, sag); };
  cordUpdate(style === 'desk' ? .012 : .1);

  /* —— 話筒：0 在架上、1 在手上 —— */
  const inv = new THREE.Matrix4(), hp = new THREE.Vector3(), hq = new THREE.Quaternion(), eq = new THREE.Quaternion().setFromEuler(new THREE.Euler(.35, .35, 1.15)); let lift = 0, goal = 0, wob = 0;
  every(zone, dt => {
    const near = G.player.pos.distanceToSquared(W(0, 0, 0)) < 9; if (!near && !P.ringing && lift < .001) return;
    if (goal && !G.closeup.active && !P.busy && G.player.pos.distanceTo(W(0, -.9, .5)) > 1.9) api.hang();
    const old = lift; lift = clamp(lift + (goal - lift > 0 ? 1 : -1) * dt * 2.6, 0, 1); if (Math.abs(goal - lift) < .02) lift = goal;
    hook.obj.position.y = hookPos[1] + (style === 'booth' ? .008 : .005) * lift;
    if (lift > 0) { const k = lift * lift * (3 - 2 * lift); hp.set(-.2, -.115 - .02 * (1 - k), -.42).applyMatrix4(G.camera.matrixWorld); inv.copy(R.root.obj.matrixWorld).invert(); hp.applyMatrix4(inv); hq.copy(G.camera.quaternion).multiply(eq).premultiply(R.root.obj.getWorldQuaternion(new THREE.Quaternion()).invert()); up.copy(home.p); up.y += Math.sin(k * PI) * .05; hs.obj.position.lerpVectors(up, hp, k); hs.obj.quaternion.slerpQuaternions(home.q, hq, k); cordUpdate(.05 + .1 * k); }
    else if (old > 0) { hs.obj.position.copy(home.p); hs.obj.quaternion.copy(home.q); cordUpdate(style === 'desk' ? .012 : .1); }
    if (P.ringing) { const r = P.ringing; r.t += dt; const c = r.t % 3; if (c < dt * 1.01 || r.first) { r.first = false; r.n++; R.sfx('ring', CR.p, 1); if (r.n > (r.max || 14)) { P.stopRing(false); return; } } wob = c < 1.3 ? Math.sin(r.t * 95) * .0016 : damp(wob, 0, 14, dt); hs.obj.position.y = home.p.y + Math.abs(wob); hs.obj.rotation.set(CR.r[0] + wob * 4, CR.r[1], CR.r[2] + wob * 6); if (c > 1.3 && c < 1.5) cordUpdate(style === 'desk' ? .012 : .1); }
  });

  const say = t => G.closeup.current?.phone === P && G.closeup.current.hint(t);
  const show = () => say(P.dialed ? `<b class="ph-num">${[...P.dialed].join(' ')}</b>` : HINT);
  const HINT = '把手指伸進數字孔，順時針轉到底再放開。也可以直接按數字鍵。';
  /* —— 轉盤 —— */
  let grab = null, queue = [], spin = null, idle = 0;
  const setTurn = t => { P.turn = t; wheel.obj.rotation.z = -t; };
  function back(d) { // 回轉並送出脈衝
    const from = P.turn, secs = Math.max(.12, from / (TAU * .86)); let n = 0; R.sfx('dialback', D.p, .8); spin = 'back';
    tween(secs, null, () => { setTurn(0); spin = null; if (d !== null) push(d); next(); }); let t = 0; const f = dt => { t += dt; const left = Math.max(0, from * (1 - t / secs)); setTurn(left); const c = d === null ? 0 : Math.floor((from - left) / (PI / 6) + .35); while (n < c && n < (d || 10)) { n++; R.sfx('tick', D.p, .45); G.bus.emit('dialpulse', { id, n }); } if (t >= secs) G.updaters.delete(f); }; G.updaters.add(f);
  }
  function auto(d) { if (spin || grab) return; spin = 'fwd'; R.sfx('dial', D.p, .7); const T = travel(d); tween(.16 + T * .085, k => setTurn(T * k), () => { spin = null; back(d); }); }
  function next() { if (queue.length && !spin && !grab) auto(queue.shift()); }
  function press(d) { if (P.state !== 'offhook' || queue.length > 6) return; queue.push(d); next(); }
  function push(d) {
    if (P.state !== 'offhook') return; P.dialed += d; idle = 0; show(); const s = P.dialed;
    if (PHONEBOOK[s] && !known.some(k => k !== s && k.startsWith(s))) return connect(s);
    if (!known.some(k => k.startsWith(s)) && s.length >= (/^1/.test(s) ? 3 : 4)) connect(s); else if (s.length >= 4) connect(s);
  }
  const off = () => { goal = 1; P.state = 'offhook'; P.dialed = ''; queue = []; R.sfx('pickupphone', CR.p); };
  async function connect(num) {
    P.state = 'calling'; queue = []; const tk = P.token = {}, live = () => P.token === tk; await wait(.5); if (!live()) return; const e = PHONEBOOK[num];
    S.log ||= []; S.log.push({ n: num, from: id, t: Math.round(G.state.S.time) }); if (S.log.length > 30) S.log.shift(); touch();
    if (paid && !(e?.free) && !P.coin) { if (!G.story.hasItem('coin')) { R.sfx('busy', D.p, .6); say('聽筒裡只有斷續的嘟聲。這一通需要一枚硬幣。'); await wait(2.4); if (live()) reset(); return; } G.story.takeItem('coin'); P.coin = true; R.sfx('coin', [.07, .43, .15]); say('硬幣落進話機。'); await wait(.8); if (!live()) return; }
    if (e && !e.inside && num === own || (e?.inside && !inside)) { for (let i = 0; i < 3; i++) { R.sfx('busy', D.p, .6); say(e.inside && !inside ? '「這是戲院的內線號碼，外線無法接通。」' : '嘟、嘟、嘟。線路忙碌中。'); await wait(1); if (!live()) return; } refund(); reset(); return; }
    say(`<b class="ph-num">${[...num].join(' ')}</b>　電話正在接通……`); for (let i = 0; i < (e ? 2 : 1); i++) { R.sfx('ring', D.p, .28); await wait(1.5); if (!live()) return; }
    if (!e) { R.sfx('busy', D.p, .6); say('「您撥的號碼是空號，請查明後再撥。」'); await wait(2.6); if (live()) { refund(); reset(); } return; }
    P.coin = false; talk(num);
  }
  const refund = () => { if (P.coin) { P.coin = false; G.story.giveItem('coin', 1, { silent: true }); R.sfx('coin', [.012, .08, .14], .8); G.ui.toast('硬幣從退幣口掉了出來。'); } };
  const reset = () => { P.dialed = ''; P.state = 'offhook'; show(); };
  /** 接通後交給對話系統；沒有劇本時使用簡短的內建應答 */
  async function talk(script, incoming) {
    P.state = 'talking'; P.busy = true; goal = 1; const tk = P.token; let r = false; view?.close(); view = null;
    if (!G.dialogue?.missing && G.dialogue?.phoneCall) { try { r = G.dialogue.phoneCall(script, { phoneId: id, incoming }); if (r?.then) r = await r; else if (G.dialogue.active) while (G.dialogue.active) await wait(.2); } catch (e) { console.error(e); } }
    if (r === false || G.dialogue?.missing) await fallback(script, id); if (P.token !== tk) return; G.bus.emit('phonecall', { id, number: typeof script === 'string' ? script : null, incoming: !!incoming }); P.busy = false; api.hang();
  }
  /* —— 特寫 —— */
  let view = null;
  function open() {
    if (P.ringing) return answer(); if (P.busy) return; if (view) return; off(); idle = 0;
    const parts = [
      { obj: wheelHit, label: () => '撥號盤', verb: '轉動', start(p, h) { if (P.state !== 'offhook' || spin) return; const q = frame.obj.worldToLocal(h.point.clone()), a = (Math.atan2(q.y, q.x) + TAU) % TAU, r = Math.hypot(q.x, q.y); let d = null, best = .3; for (let i = 1; i <= 10; i++) { const e = Math.abs(((a - angleOf(i) + PI) % TAU + TAU) % TAU - PI); if (e < best) { best = e; d = i % 10; } } if (d === null || r < .024) return; grab = { d, a, last: a, sum: 0, full: false }; R.sfx('dial', D.p, .5); },
        drag(dx, dy, p, e) { if (!grab) return; const q = planeAt(e, frame, .008); if (!q) return; const a = Math.atan2(q.y, q.x); let s = a - grab.last; while (s > PI) s -= TAU; while (s < -PI) s += TAU; grab.last = a; grab.sum = clamp(grab.sum - s, 0, travel(grab.d)); setTurn(grab.sum); if (!grab.full && grab.sum > travel(grab.d) - .07) { grab.full = true; R.sfx('tick', D.p, .9); } },
        end() { const g = grab; grab = null; if (!g) return; if (g.full) back(g.d); else if (g.sum < .05) { setTurn(0); press(g.d); } else back(null); } },
      { obj: hookHit, label: '話筒架', verb: '按一下重撥', use() { R.sfx('hangup', CR.p, .6); P.token = null; refund(); reset(); } },
    ];
    view = closeup({ id: 'phone', title: own.length === 4 ? `電話　${own}` : style === 'booth' ? '公用電話' : '內線電話', hint: HINT, cam, parts, onChar: k => { const d = digitOf(k); if (d !== null) { press(d); return true; } if (k === 'Backspace') { R.sfx('hangup', CR.p, .5); P.token = null; refund(); reset(); return true; } },
      tick(dt) { if (P.state === 'offhook' && P.dialed && !spin && !grab && !queue.length && (idle += dt) > 6) { idle = 0; connect(P.dialed); } }, onClose: () => { view = null; if (!P.busy) { P.token = null; refund(); api.hang(); } } }); view.phone = P; P.view = view;
  }
  const wheelHit = hot(frame, [0, 0, .008], [.112, .112, .012]), hookHit = hot(R.root, style === 'booth' ? [-.13, .33, .11] : [CR.p[0], CR.p[1] - .03, CR.p[2]], style === 'booth' ? [.06, .08, .08] : [.17, .05, .07]);
  function answer() { const r = P.ringing; P.stopRing(true); R.sfx('pickupphone', CR.p); goal = 1; P.token = {}; talk(r.script, true); }
  P.stopRing = ok => { const r = P.ringing; if (!r) return; P.ringing = null; hs.obj.position.copy(home.p); hs.obj.quaternion.copy(home.q); cordUpdate(style === 'desk' ? .012 : .1); r.done(ok); if (!ok) { S.missed ||= []; S.missed.push({ id, t: Math.round(G.state.S.time) }); touch(); G.bus.emit('phonemissed', { id }); } };
  const api = P.api = { ...P, phone: P, open, target: null, hang() { if (!goal) return; goal = 0; P.state = 'idle'; P.busy = false; P.dialed = ''; queue = []; tween(.42, null, () => { if (!goal) R.sfx('hangup', CR.p); }); }, call: n => { off(); P.token = {}; return connect(String(n)); } };
  const c = style === 'desk' ? [0, .085, 0] : style === 'wall' ? [0, .18, .08] : [0, .26, .09];
  api.target = R.use({ id: 'phone.' + id, c, size: style === 'desk' ? [.25, .19, .26] : style === 'wall' ? [.26, .38, .2] : [.36, .54, .22], label: o.label || (style === 'booth' ? '公用電話' : '電話'), verb: () => P.ringing ? '接起' : '拿起話筒', range: 2.1, use: open, enabled: () => !P.busy && !goal });
  phones.set(id, P); return api;
}
/** 從某台電話直接撥出（劇情用）。回傳 Promise */
export async function call(number, phoneId) { const p = phones.get(phoneId); if (p && !p.busy) return p.api.call(number); const r = !G.dialogue?.missing && G.dialogue?.phoneCall?.(number, { phoneId }); return r === false || G.dialogue?.missing ? fallback(String(number), phoneId) : r; }
/** 讓某台電話響起。script 交給 G.dialogue.phoneCall；o.max 響幾聲後停。回傳 {stop(), answered:Promise<boolean>}；找不到或佔線時回傳 false */
export function ring(phoneId, script, o = {}) { const p = phones.get(phoneId); if (!p || p.busy || p.ringing) return false; let done; const answered = new Promise(r => { done = r; }); p.ringing = { t: 0, n: 0, first: true, script, max: o.max, done }; return { stop: () => p.stopRing(false), answered }; }

/* —— 內建應答：對話系統沒有接手時使用 —— */
const CN = '零一二三四五六七八九'.split(''), num = n => n < 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
/** 報時台的播報文字 */
export function timeText(t = G.state.S.time) { const h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, s = Math.floor(t % 60 / 10) * 10; return `下面音響　${h < 5 ? '凌晨' : h < 12 ? '上午' : h < 18 ? '下午' : '晚上'}${h % 12 === 2 ? '兩' : num(h % 12 || 12)}點${m ? num(m) + '分' : '整'}${s ? num(s) + '秒' : ''}。`; }
async function fallback(script, id) {
  const say = async (who, t, secs = 1.4 + t.length * .15) => { G.ui.caption(t, secs + .2, who); await wait(secs); };
  if (typeof script === 'object' && script) { for (const l of [].concat(script.lines || script.text || [])) Array.isArray(l) ? await say(l[0], l[1]) : await say(l.who || script.name || '電話', l.text || String(l)); script.onEnd?.(); return; }
  switch (String(script)) {
    case '117': for (let i = 0; i < 2; i++) { await say('報時台', timeText(), 3.2); sfx('beep'); await wait(.6); } G.state.flag('knowTime', 1); G.story.note(`打 117 聽到的標準時間是 ${G.story.now()}。`, { src: '報時台', id: 'time117' }); break;
    case '427': if (G.state.flag('called427')) { await say('後台', '門開著，趁現在沒人，進去吧。'); break; } await say('後台', '……後台。'); await say('後台', '妳是她請來的？她說過會有人打這支分機。'); await say('後台', '化妝間的門我替妳開了。別說是我說的。'); G.state.flag('called427', 1); G.state.flag('dressingOpen', 1); G.story.addEvidence('phone', { how: '電話' }); break;
    case '110': await say('周維安', '霧港分局，周維安。'); await say('周維安', '沒有人簽報案單，我這邊就沒有案子。有東西要給我看，就帶到分局來。'); break;
    case '3517': await say('海燕旅社', '海燕旅社，您好。203 的趙先生？我幫您轉。'); await wait(2); await say('海燕旅社', '沒有人接。要留話的話，請到櫃台寫張條子。'); break;
    case '2846': await say('藍月', '藍月。今晚還有一場，江小姐唱到打烊。'); break;
    case '1928': await say('總機', '銀星大戲院。首映暫停，何時續映請留意大廳公告。'); break;
    default: { const e = PHONEBOOK[script]; for (let i = 0; i < 3; i++) { sfx('ring', undefined, .28); await wait(1.6); } await say(e?.name || '電話', '響了很久，沒有人接。', 2.2); }
  }
}
