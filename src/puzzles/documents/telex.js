// 分局的收報機。尺寸 .52×.36×.50（放桌面，at 為底面中心，紙面朝 +z）；正面淨空 .6。整點前後會自己打出當下的電報。
import { BRASS, G, THREE, PI, rig, every, board, text, paper, line, state, touch, clamp, closeup } from './kit.js';

const T = (h, m = 0) => h * 3600 + m * 60;
/** 電報：t 為到達時刻（隔日加 24 時） */
export const BULLETINS = [
  { id: 'fog', t: T(21, 5), from: '霧港氣象所', body: ['二十一時起本港濃霧，能見度', '不足五十公尺。港務局通告：', '全港船隻禁航，並禁止鳴笛。', '解除時間另行通知。'], note: ['二十一點起濃霧，全港船隻禁航、禁止鳴笛。', 'telex-fog'] },
  { id: 'power', t: T(21, 40), from: '霧港電力公司', body: ['舊城區變電所負載過高。', '今夜若有短暫停電，請各用戶', '自行檢查保險絲，勿撥緊急電話。'] },
  { id: 'theatre', t: T(22, 20), from: '本局值勤台', body: ['二十二時十五分，銀星大戲院', '電話通報，首映膠卷一卷不見。', '通報人高啟明。未填報案單，', '暫不立案。'] },
  { id: 'moon', t: T(23, 0), from: '各分局', body: ['協尋：女，二十八歲，演員，', '淺色風衣。來源為晚報記者', '電話，未經查證。', '各單位見到人時，先問清楚。'] },
  { id: 'news', t: T(24, 10), from: '霧港晚報編輯部', body: ['向貴局查詢：女主角是否', '已列為嫌犯。本報二時截稿。', '', '（鉛筆批註：不予回覆。周）'] },
  { id: 'phone', t: T(25, 0), from: '電信局　長途台', body: ['今夜市內總機紀錄已整理，', '二十一時至二十三時一冊，', '循例送存貴局檔案室。'] },
  { id: 'fog2', t: T(26, 30), from: '霧港氣象所', body: ['霧勢未減。預計清晨五時後', '自東南方漸散。', '全港繼續禁航、禁鳴。'] },
  { id: 'ferry', t: T(28, 0), from: '南洋輪船公司', body: ['十一月十七日早班渡輪海燕號，', '視霧況照常六時三十分啟航。', '旅客名單已於昨夜截止，', '正本存放港務小屋。'], note: ['早班渡輪海燕號六點三十分照開。旅客名單在港務小屋。', 'telex-ferry'] },
  { id: 'clear', t: T(29, 40), from: '霧港氣象所', body: ['濃霧消散中。', '六時起解除禁航。', '日出時刻六時五十二分。'] },
];
const CW = 40, LINE = 34, PW = 640, PH = 760;
const hhmm = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + String(Math.floor(t / 60) % 60).padStart(2, '0');
/** 收報機：依時刻打出電報 */
export function telex(api, zone, o) {
  const R = rig(zone, o), { B } = R, S = state('telex'), body = ['plain', { color: '#56655f', metal: .15, rough: .5, normal: .4 }], dark = ['plain', { color: '#17191a', rough: .4 }], steel = ['metal', { color: '#a9a8a0', rough: .34, normal: .25 }]; S.n ||= 0; let view = null;
  // 機身
  B.extrude({ shape: [[-.25, .012], [.25, .012], [.25, .075], [.15, .1], [.1, .19], [-.12, .235], [-.25, .235]], depth: .5, bevel: .006, at: [.25, 0, 0], rot: [0, -PI / 2, 0], mat: body }); for (const x of [-.21, .21]) for (const z of [-.2, .2]) B.cyl({ at: [x, 0, z], r: .018, h: .012, seg: 14, mat: dark }); B.solid({ c: [0, .13, 0], size: [.52, .26, .5] });
  for (const s of [-1, 1]) B.box({ c: [s * .254, .12, -.03], size: [.01, .2, .4], mat: dark, bevel: .003 });
  // 鍵盤
  { const K = B.at([0, .0885, .197], [.245, 0, 0]); K.box({ c: [0, -.002, 0], size: [.4, .01, .094], mat: dark, bevel: .003 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 12 - (r === 3 ? 6 : 0); i++) K.cyl({ c: r === 3 ? [(i - 2.5) * .032, .008, .036] : [(i - 5.5) * .031 + r * .006 - .006, .008, -.034 + r * .0235], r: .0098, h: .011, seg: 14, mat: ['plain', { color: r === 3 ? '#7c3a2c' : '#d9d2bd', rough: .35 }] }); }
  const plate = board(420, 80, (c, w, h) => { c.fillStyle = '#c79b52'; c.fillRect(0, 0, w, h); text(c, '霧港分局　收報機', w / 2, h / 2, 36, { align: 'center', weight: 700, color: '#2a1c0c' }); }, { rough: .4, metal: .4 }); B.at([0, .145, .1295], [-.46, 0, 0]).plane({ c: [-.15, 0, .0068], size: [.13, .0248], mat: plate.mat });
  // 滾筒、字車、紙卷
  B.box({ c: [0, .24, -.04], size: [.44, .02, .17], mat: dark, bevel: .004 }); const platen = R.part([0, .268, -.055], 0, n => { n.cyl({ c: [0, 0, 0], r: .023, h: .4, axis: 'x', seg: 26, mat: ['plain', { color: '#1c1c1c', rough: .7 }] }); for (const s of [-1, 1]) { n.cyl({ c: [s * .218, 0, 0], r: .021, h: .026, axis: 'x', seg: 20, mat: dark }); for (let i = 0; i < 8; i++) n.box({ c: [s * .218, Math.cos(i * PI / 4) * .021, Math.sin(i * PI / 4) * .021], size: [.026, .003, .003], rot: [i * PI / 4, 0, 0], mat: steel }); } }); for (const s of [-1, 1]) B.box({ c: [s * .203, .258, -.055], size: [.008, .06, .07], mat: steel, bevel: .002 });
  B.cyl({ c: [0, .268, -.165], r: .043, h: .36, axis: 'x', seg: 34, mat: ['paper', { color: '#ded3b2' }] }); B.cyl({ c: [0, .268, -.165], r: .008, h: .42, axis: 'x', seg: 12, mat: steel }); for (const s of [-1, 1]) B.box({ c: [s * .205, .255, -.165], size: [.008, .06, .03], mat: steel, bevel: .002 });
  const car = R.part([-.16, .262, -.012], 0, n => { n.box({ c: [0, 0, 0], size: [.052, .034, .034], mat: steel, bevel: .004 }); n.box({ c: [0, .012, -.02], size: [.016, .026, .01], mat: BRASS, bevel: .002 }); n.cyl({ c: [-.014, .02, .004], r: .011, h: .004, seg: 18, mat: dark }); n.cyl({ c: [.014, .02, .004], r: .011, h: .004, seg: 18, mat: dark }); }); B.cyl({ c: [0, .252, -.012], r: .004, h: .4, axis: 'x', seg: 10, mat: steel });
  // 從滾筒往上送、向後倒的紙
  const pg = new THREE.PlaneGeometry(.34, .4, 1, 18), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const v = (pp.getY(i) + .2) / .4, s = v * .4, a = Math.min(1, s / .05); pp.setXYZ(i, pp.getX(i), s < .05 ? s * .96 : .048 + (s - .05) * .955, (s < .05 ? .0265 * (1 - a * .35) : .0172 - (s - .05) * .3)); } pg.computeVertexNormals();
  const sheet = board(PW, PH, c => paper(c, PW, PH, '#ece2c4', 31, .5), { rough: .92, side: 2 }), page = R.part([0, .27, -.055], 0, n => n.geom(pg, sheet.mat, { uv: 'keep' }));
  const lm = zone.glowMat('#ffb04a', 2.4); R.part([.19, .195, .1], 0, n => { n.cyl({ c: [0, 0, 0], r: .011, h: .01, seg: 18, mat: steel }); n.sphere({ c: [0, .007, 0], r: .0085, seg: 14, mat: lm }); }); lm.color.multiplyScalar(.08);
  /* 內容：印過的電報排成一條長紙，cur 為正在打的那份的進度 */
  const rows = b => [`${hhmm(b.t)}　${b.from}`, ...b.body, `（完）`, '', '']; let cur = null, at = 0, back = 0, feed = 0, beat = 0; const all = () => { const a = []; BULLETINS.slice(0, S.n).forEach(b => a.push(...rows(b).map((s, i) => [s, i === 0]))); return a; };
  function draw(c) { paper(c, PW, PH, '#ece2c4', 31, .5); c.fillStyle = 'rgba(90,60,30,.35)'; for (let y = 14; y < PH; y += 26) for (const x of [12, PW - 12]) { c.beginPath(); c.arc(x, y, 4, 0, PI * 2); c.fill(); } const a = all(); if (cur) { let n = at; rows(cur).forEach((s, i) => { if (n <= 0) return; a.push([s.slice(0, n), i === 0]); n -= s.length + 1; }); } let y = PH - 22 + back * LINE + feed * LINE; for (let i = a.length - 1; i >= 0 && y > -20; i--, y -= LINE) if (y < PH + 20 && a[i][0]) { text(c, a[i][0], CW, y, 27, { color: a[i][1] ? '#7a2c20' : '#2a2320', weight: a[i][1] ? 700 : 500 }); if (a[i][1]) line(c, CW, y - 25, PW - CW, y - 25, 'rgba(90,60,30,.4)', 1.5); } }
  const total = b => rows(b).reduce((n, s) => n + s.length + 1, 0), pend = () => BULLETINS.filter(b => b.t <= G.state.S.time).length; { const k = pend(); if (S.n < k - 1) S.n = k - 1; } sheet.draw(draw);
  every(zone, dt => {
    if (!cur) { if (S.n < pend()) { cur = BULLETINS[S.n]; at = 0; back = 0; beat = .6; R.sfx('beep', [0, .25, 0], .5); R.sfx('bell', [0, .25, 0], .35, 1.6); } else { if (feed) feed = 0; return; } }
    lm.color.set('#ffb04a').multiplyScalar(.6 + 1.8 * (Math.sin(G.frame * .35) > 0 ? 1 : 0)); if ((beat -= dt) > 0) return; beat = .052; const L = rows(cur); let n = at, i = 0; while (i < L.length && n > L[i].length) { n -= L[i].length + 1; i++; } at++; const x = -.16 + clamp(n / 19, 0, 1) * .31; car.obj.position.x = x; car.obj.position.z = -.012 - (at % 2) * .004; if (n < (L[i]?.length || 0)) { if (at % 2) R.sfx('typewriter', [x, .26, 0], .3, 1.1); } else { platen.obj.rotation.x -= .7; beat = .2; R.sfx('ratchet', [0, .26, 0], .22, 1.5); }
    sheet.draw(draw); if (at >= total(cur)) { const b = cur; cur = null; S.n++; touch(); lm.color.set('#ffb04a').multiplyScalar(.08); car.obj.position.x = -.16; if (view) read(b); view?.hint(HINT()); sheet.draw(draw); }
  });
  const read = b => { if (b?.note) G.story.note(b.note[0], { src: '分局．收報機', id: b.note[1] }); }, HINT = () => cur ? '字車來回跑，紙一格一格往上送。' : S.n ? '滾輪或 ↑ ↓ 捲紙，看更早的電報。' : '紙上還是空白的。';
  const len = () => all().length, scroll = d => { const m = Math.max(0, len() - 16); const v = clamp(back + d, 0, m); if (v === back) return; back = v; platen.obj.rotation.x += d * .3; R.sfx('ratchet', [0, .26, 0], .25, 1.3); sheet.draw(draw); };
  function open() { if (view) return; for (const b of BULLETINS.slice(0, S.n)) read(b); view = closeup({ id: 'telex', title: '收報機', cam: R.cam([0, .6, .6], [0, .43, -.08], 40), fill: .7, pan: 1.5, hint: HINT(), wheel: s => scroll(s < 0 ? 2 : -2), parts: [{ obj: page, label: '電報紙', drag(dx, dy) { acc += dy; while (Math.abs(acc) > 14) { scroll(-Math.sign(acc) * -1); acc -= Math.sign(acc) * 14; } }, start() { acc = 0; }, wheel: s => scroll(s < 0 ? 2 : -2) }], onKey(a) { if (a === 'forward') { scroll(2); return true; } if (a === 'back') { scroll(-2); return true; } }, onClose() { view = null; back = 0; sheet.draw(draw); } }); } let acc = 0;
  R.use({ id: 'telex', c: [0, .3, 0], size: [.5, .56, .48], label: '收報機', verb: '看電報', use: open }); return { open };
}
