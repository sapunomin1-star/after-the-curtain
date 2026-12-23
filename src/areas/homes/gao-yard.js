// 高公館庭院（gaogarden）：前院花盆下的鑰匙；後院的狗屋、水龍頭、燒紙桶、舊腳踏車與沒鎖的側門。
import { THREE, G, PI, H, UP, rng, bush, green, paint, paperBase, print, hand, rule, stamp, sheet, sfx, say, amountOf } from './shared.js';
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { I } from '../../props/interior.js';
import { X } from '../../props/exterior.js';
import { MODELS } from '../../props/models.js';
import { homeNow } from './gao-shell.js';

export function gaoYard() {
  const z = new Zone(ZONES.gaogarden), conc = 'concrete', clay = c => ['plain', { color: c, rough: .8 }], pw = ['plaster', { color: '#857d69' }];
  /* —— 前院：花盆 —— */
  const pot = (n, r, h, c, s, o = {}) => { n.lathe({ at: [0, 0, 0], points: [[r * .7, 0], [r * .74, .012], [r * .95, h * .84], [r * 1.08, h * .86], [r * 1.08, h], [r * .92, h], [r * .88, h * .9], [.001, h * .88]], seg: 24, mat: clay(c) }); bush(n, { at: [0, h * .86, 0], r: r * (o.k || 1.25), h: o.h || .34, n: o.n || 90, seed: s, colors: o.colors }); n.solid({ at: [0, 0, 0], size: [r * 1.8, h, r * 1.8], surface: 'concrete' }); };
  const say1 = { a: '底下是乾的，只有一圈白色的水漬。', b: '一隻潮蟲捲成一粒，滾進縫裡。' };
  z.slide({ id: 'gaogarden.pot1', at: [40.55, 0, 10.35], by: [-.34, 0, .02], turn: .5, build: n => pot(n, .17, .3, '#8a4e34', 3), label: '花盆', verb: '挪開', back: '挪回去', onOpen: () => say(say1.a) });
  z.slide({ id: 'gaogarden.pot2', at: [43.62, 0, 10.3], by: [.36, 0, -.05], turn: -.7, build: n => pot(n, .19, .33, '#6f5a44', 8, { h: .5, k: 1.1, colors: ['#6d6a3a', '#7c7440', '#55592f'] }), label: '枯掉的桂花', verb: '挪開', back: '挪回去' });
  z.slide({ id: 'gaogarden.pot3', at: [44.2, 0, 10.42], by: [.36, 0, -.02], turn: .4, build: n => pot(n, .15, .26, '#8a4e34', 12), label: '花盆', verb: '挪開', back: '挪回去', onOpen: () => say(say1.b) });
  z.look({ id: 'gaogarden.potmark', at: [43.62, .03, 10.05], size: [.4, .06, .2], label: '地上的刮痕', text: ['磚上有一道弧形的刮痕，新舊疊在一起。', '花早就枯了。這盆卻常常有人搬。'] });
  z.box({ at: [43.62, 0, 10.3], size: [.13, .004, .09], mat: clay('#3a2c20') });
  z.item({ id: 'gaogarden.gaokey', name: MODELS.gaokey.name, desc: '壓在花盆底下，已經生鏽了。齒上沾著泥土，柄上綁過標籤，只剩一截棉線。', at: [43.62, .005 + MODELS.gaokey.rest, 10.3], rot: .5, build: MODELS.gaokey.build, item: 'gaokey', inside: 'gaogarden.pot2', pad: .05 });
  z.item({ id: 'gaogarden.stub', name: '菸蒂', desc: '一整排，都只抽了兩口。站在這裡看得到戲院的招牌。', at: [40.35, .095, 9.62], take: false, build: B => { const r = rng(4); for (let i = 0; i < 7; i++) B.cyl({ c: [(i - 3) * .021, -.012 + (r() - .5) * .004, (r() - .5) * .03], r: .004, h: .022, axis: 'x', rot: [0, r() * 3, H], seg: 8, mat: clay(i % 2 ? '#e8dfc8' : '#c89a5a') }); } });
  z.box({ at: [40.35, 0, 9.62], size: [.3, .075, .3], mat: conc });

  /* —— 後院 —— */
  z.floor({ rect: [34.2, 23, 50, 27], y: 0, mat: ['concrete', { color: '#5b5b52' }], surface: 'wet', holes: [[38.4, 25.2, 50, 27]] }); z.floor({ rect: [38.4, 25.2, 50, 27], y: 0, mat: ['sand', { color: '#363c2a' }], surface: 'sand' });
  const wl = (from, to, ops = []) => z.wall({ from, to, h: 2.3, t: .22, mat: pw, openings: ops }), cap = (c, s) => z.box({ c, size: s, mat: ['rooftile', { color: '#3f4a46' }] });
  wl([34, 23.16], [34, 24.3]); wl([34, 25.7], [34, 27.1]); for (const s of [-1, 1]) z.box({ at: [34, 0, 25 + s * .68], size: [.28, 2.36, .16], mat: ['tile', { color: '#4d4a42' }], solid: true });
  wl([34.1, 27], [50.1, 27]); wl([50, 23.16], [50, 26.9]); cap([34, 2.34, 23.65], [.34, .1, 1.1]); cap([34, 2.34, 26.4], [.34, .1, 1.3]); cap([42, 2.34, 27], [16.3, .1, .34]); cap([50, 2.34, 25], [.34, .1, 3.7]);
  { const r = rng(9); for (let i = 0; i < 150; i++) { const x = 34.3 + r() * 15.4; z.extrude({ shape: [[-.02 - r() * .02, 0], [.02 + r() * .02, 0], [(r() - .5) * .03, .05 + r() * .06]], depth: .005, at: [x, 2.385, 27 + (r() - .5) * .14], rot: [0, r() * 3, 0], mat: ['glass', { color: i % 3 ? '#5a7a5a' : '#8aa0a0', opacity: .55 }] }); } }
  z.door({ id: 'gao.side', at: [34, 0, 25], rot: H, w: 1.2, h: 1.58, style: 'plain', mat: ['planks', { color: '#4d5a4a' }], frame: false, handle: 'lever', label: '側門', desc: '木門' });
  X.facade(z, { at: [42.5, 0, 31.5], rot: PI, w: 19, floors: 3, cols: 5, seed: 6, lit: .28, mat: ['plaster', { color: '#6f6a5c' }], solid: false });
  // 狗屋與狗
  const dh = z.at([39.4, 0, 26.2], PI), wd = ['planks', { color: '#6b4a34' }]; for (const s of [-1, 1]) { dh.box({ c: [s * .44, .33, 0], size: [.04, .66, .9], mat: wd }); } dh.box({ c: [0, .38, -.43], size: [.88, .76, .04], mat: wd }); dh.box({ c: [0, .04, 0], size: [.88, .06, .9], mat: wd }); for (const s of [-1, 1]) dh.box({ c: [s * .335, .33, .43], size: [.23, .66, .04], mat: wd }); dh.box({ c: [0, .64, .43], size: [.46, .1, .04], mat: wd }); dh.extrude({ shape: [[-.46, 0], [.46, 0], [0, .3]], depth: .04, at: [0, .66, .41], mat: wd }); dh.extrude({ shape: [[-.46, 0], [.46, 0], [0, .3]], depth: .04, at: [0, .66, -.45], mat: wd });
  for (const s of [-1, 1]) dh.box({ c: [s * .27, .81, 0], size: [.66, .03, 1.06], rot: [0, 0, -s * .578], mat: ['corrugated', { color: '#4c5652' }] }); dh.solid({ at: [0, 0, 0], size: [.92, .96, .92] }); dh.plane({ c: [0, .74, .452], size: [.34, .1], mat: paint('hm:dogname', 340, 100, (x, w, h) => { x.fillStyle = '#d8c79a'; x.fillRect(0, 0, w, h); hand(x, '導　播', w / 2, h / 2 + 4, 62, { a: 'center', c: '#7a2620' }); }) }); z.roof(38.9, 25.7, 39.9, 26.7, .7);
  z.lathe({ at: [40.25, 0, 25.75], points: [[.09, 0], [.115, .01], [.1, .055], [.092, .055], [.08, .015], [.001, .012]], seg: 22, mat: ['metal', { color: '#8a8f8c' }] });
  dog(z, dh);
  // 肉骨頭：可以丟給狗
  z.physical({ id: 'gaogarden.bone', label: '啃過的大骨頭', at: [48.9, .6, 26.45], density: 500, desc: '廚房垃圾桶旁邊那種。骨縫裡還有一點肉。', build: B => { B.cyl({ c: [0, 0, 0], r: .017, h: .17, axis: 'x', seg: 10, mat: clay('#d8c7a4') }); for (const s of [-1, 1]) for (const k of [-1, 1]) B.sphere({ c: [s * .092, 0, k * .017], r: .024, seg: 10, mat: clay('#dfd0ae') }); B.solid({ c: [0, 0, 0], size: [.22, .045, .07] }); } });
  // 垃圾桶（骨頭放在蓋上）、燒紙桶、瓦斯桶
  X.trashCan(z, { at: [48.2, 0, 26.45], id: 'gaogarden.can' }); X.crate(z, { at: [48.9, 0, 26.45], size: [.5, .5, .5] });
  const bn = z.at([45.4, 0, 26.3]); bn.cyl({ at: [0, 0, 0], r: .27, h: .82, seg: 24, open: true, mat: ['rust', { side: 2 }] }); bn.cyl({ at: [0, .5, 0], r: .26, h: .02, seg: 20, mat: clay('#1c1a18') }); for (const y of [.02, .3, .58, .81]) bn.torus({ c: [0, y, 0], r: .272, t: .01, seg: 6, steps: 28, rot: [H, 0, 0], mat: 'rust' }); for (let i = 0; i < 8; i++) bn.solid({ c: [Math.sin(i * PI / 4) * .25, .41, Math.cos(i * PI / 4) * .25], size: [.2, .82, .03], rot: i * PI / 4, surface: 'metal' }); { const r = rng(12); for (let i = 0; i < 26; i++) bn.box({ c: [(r() - .5) * .36, .52 + r() * .05, (r() - .5) * .36], size: [.05 + r() * .06, .002, .04 + r() * .05], rot: [(r() - .5) * .8, r() * 3, (r() - .5) * .8], mat: clay(['#1f1c1a', '#2c2826', '#3a352f'][i % 3]) }); }
  z.item({ id: 'gaogarden.ash', name: '燒剩的相紙', desc: '黑底，反白的字。燒得只剩右下角：「編劇」兩個字，和半個「沈」。', at: [45.33, .585, 26.24], rot: [.1, .4, .06], take: false, onTake: () => G.story.note('高公館後院的燒紙桶裡，有一張燒剩的字幕相紙，留著「編劇」和半個「沈」。', { src: '高公館後院', id: 'gao-ash' }), build: sheet('ash', .13, .1, (x, w, h) => { x.fillStyle = '#17181a'; x.fillRect(0, 0, w, h); print(x, '編劇　沈', w * .62, h * .62, 74, { c: '#ece6d4' }); x.fillStyle = '#120d09'; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 14; i++) x.lineTo(w * i / 14, h * (.34 + .12 * Math.sin(i * 2.3)) - i * 5); x.lineTo(w, 0); x.fill(); x.strokeStyle = '#7a4a22'; x.lineWidth = 6; x.stroke(); }) });
  for (const [x, c] of [[45.95, '#7a7f7a'], [46.25, '#8a3a2c']]) { const b = z.at([x, 0, 23.36]); b.lathe({ at: [0, 0, 0], points: [[.1, 0], [.14, .03], [.145, .1], [.145, .5], [.12, .6], [.05, .64], [.05, .68], [.001, .68]], seg: 22, mat: ['painted', { color: c }] }); b.cyl({ at: [0, .66, 0], r: .02, h: .08, seg: 10, mat: 'brass' }); b.torus({ c: [0, .7, 0], r: .07, t: .008, seg: 6, steps: 20, rot: [H, 0, 0], mat: ['metal', { color: '#6a6f6c' }] }); b.solid({ at: [0, 0, 0], size: [.26, .72, .26], surface: 'metal' }); }
  // 水龍頭與鐵桶
  const tp = z.at([36.6, 0, 23.16]); tp.cyl({ at: [0, 0, .05], r: .014, h: .72, seg: 8, mat: ['metal', { color: '#7a7f7c' }] }); tp.box({ at: [0, 0, .3], size: [.7, .12, .56], mat: conc, solid: true }); tp.box({ at: [0, .12, .3], size: [.56, .002, .42], mat: ['tile', { color: '#4a504a' }] });
  let run = null; const wat = z.node([36.6, .4, 23.42], 0, { body: 'none' }); wat.cyl({ c: [0, 0, 0], r: .007, h: .56, seg: 8, mat: ['glass', { color: '#cfe2e6', opacity: .5 }] }); wat.cyl({ c: [0, -.275, 0], r: .07, h: .004, seg: 18, mat: ['glass', { color: '#cfe2e6', opacity: .4 }] }); wat.done();
  z.toggle({ id: 'gaogarden.tap', at: [36.6, .73, 23.21], rot: 0, on: false, label: '水龍頭', verb: () => run ? '關緊' : '轉開', build: n => { n.cyl({ c: [0, 0, .08], r: .013, h: .16, axis: 'z', seg: 10, mat: 'brass' }); n.cyl({ c: [0, -.03, .205], r: .011, h: .05, seg: 10, mat: 'brass' }); n.sphere({ c: [0, 0, .2], r: .015, seg: 10, mat: 'brass' }); n.box({ c: [0, .045, .12], size: [.07, .012, .014], mat: 'brass' }); n.cyl({ c: [0, .02, .12], r: .007, h: .04, seg: 8, mat: 'brass' }); }, onChange: on => { wat.obj.visible = on; if (on && !run) run = G.audio?.loop?.({ id: 'gaogarden.tap', name: 'water', at: new THREE.Vector3(36.6, .3, 23.4), zone: 'gaogarden', vol: .4, range: 8 }) || {}; else if (!on && run) { run.stop?.(); run = null; } } });
  // 擦得很亮的舊腳踏車
  X.bicycle(z, { at: [37.4, 0, 24.05], rot: H }); z.roof(36.4, 23.1, 38.4, 24.5, 2.3); for (const x of [36.5, 38.3]) z.cyl({ at: [x, 0, 24.42], r: .025, h: 2.2, seg: 8, mat: ['wood', { color: '#4f5a4e' }], solid: true }); z.box({ c: [37.4, 2.32, 23.8], size: [2.1, .03, 1.5], rot: [.07, 0, 0], mat: ['corrugated', { color: '#59635d' }], solid: true });
  z.look({ id: 'gaogarden.bike', at: [37.4, .85, 24.05], size: [1.1, .4, .3], label: '腳踏車', text: ['三十年的老車。輪圈擦得比客廳的銀器還亮。', '後座綁著一條皮帶，寬度剛好綁得下兩盒底片。'] });
  z.toggle({ id: 'gaogarden.bell', at: [37.86, 1.06, 24.05], rot: 0, on: false, label: '車鈴', verb: '按', build: n => { n.sphere({ c: [0, 0, 0], r: .032, seg: 16, arc: H, mat: 'brass' }); n.box({ c: [.03, .002, 0], size: [.03, .006, .01], mat: ['metal', { color: '#b8bcbc' }] }); }, onChange: (on, first) => { if (!first) { sfx('bell', { at: [37.8, 1, 24], vol: .5, rate: 2.4 }); if (Math.random() < .3) say('聲音很亮。像是有人一直在上油。'); } } });
  // 片場搬回來的椅子、曬衣繩
  for (const [x, zz, r] of [[41.6, 26.45, .3], [42.4, 26.5, -.5]]) { const b = z.at([x, 0, zz], r); for (const s of [-1, 1]) { b.box({ c: [s * .24, .38, 0], size: [.03, .9, .035], rot: [.75, 0, 0], mat: 'wood' }); b.box({ c: [s * .24, .38, 0], size: [.03, .9, .035], rot: [-.75, 0, 0], mat: 'wood' }); b.box({ c: [s * .24, .68, -.02], size: [.045, .03, .5], mat: 'wood' }); b.box({ c: [s * .24, .85, -.27], size: [.03, .4, .03], mat: 'wood' }); } b.box({ c: [0, .43, 0], size: [.46, .012, .4], mat: ['fabric', { color: '#3b4238', side: 2 }] }); b.box({ c: [0, .9, -.27], size: [.5, .2, .012], mat: ['fabric', { color: '#3b4238', side: 2 }] }); b.solid({ at: [0, 0, 0], size: [.5, .7, .5] }); if (r > 0) b.plane({ c: [0, .9, -.262], size: [.42, .13], mat: paint('hm:dirchair', 420, 130, (c, w, h) => { c.fillStyle = '#3b4238'; c.fillRect(0, 0, w, h); print(c, '導　演', w / 2, h / 2 + 4, 84, { c: '#cfc6a8', w: 800 }); }) }); }
  z.look({ id: 'gaogarden.chair', at: [41.6, .9, 26.2], size: [.5, .24, .2], label: '折疊椅', text: ['片場用的帆布椅，背後印著「導演」。', '椅面還是新的，折痕都沒有坐開。淋在雨裡。'] });
  z.tube({ points: [[41.2, 2.1, 26.8], [44.4, 1.98, 26.2], [47.6, 2.1, 26.8]], r: .004, seg: 5, steps: 20, mat: clay('#8a8470') }); for (let i = 0; i < 5; i++) z.box({ c: [43 + i * .5, 1.96, 26.3 + Math.abs(i - 2) * .03], size: [.02, .06, .012], mat: 'wood' });
  X.puddle(z, { at: [36, 0, 24.7], w: 1.3, d: .8, seed: 3 }); X.puddle(z, { at: [44.6, 0, 24.75], w: 1.6, d: .7, seed: 7 });
  for (const [x, zz, r, h, s] of [[47, 26.6, .4, .7, 31], [49.5, 25.4, .4, .9, 32], [43.6, 26.65, .4, .6, 33], [38.7, 26.6, .25, .5, 35]]) bush(z, { at: [x, 0, zz], r, h, n: 150, seed: s });
  z.look({ id: 'gaogarden.up', at: [44.4, 3.95, 24.5], size: [2.2, .9, .16], range: 6, label: '二樓的陽台', enabled: () => G.player.pos.y < 1, text: ['花架一路搭到陽台。上面幾根橫木，磨得比較亮。'] });

  z.nav({ 'gaogarden.back': [47, 0, 24.3], 'gaogarden.mid': [42, 0, 24.7], 'gaogarden.side': [35.4, 0, 25], 'gaogarden.gate': [42, 0, 8] }, [['p.gaoGate', 'gaogarden.gate', 'gao.gate'], ['gaogarden.gate', 'gao.garden'], ['gao.garden', 'p.gaoFront', 'gao.front'], ['street.gao', 'p.gaoGate'], ['gaogarden.back', 'gaogarden.mid'], ['gaogarden.mid', 'gaogarden.side']]);
  z.finish(); return z;
}

/* 狗屋裡的老狗：看不清楚全身，只有鼻子、耳朵和反光的眼睛 */
function dog(z, dh) {
  const f = ['fabric', { color: '#2a241f', tile: .05 }], f2 = ['fabric', { color: '#4a3b2c', tile: .05 }], blk = ['plain', { color: '#0c0a09', rough: .25 }], n = z.node(dh.world([0, .07, -.02]), PI, { body: 'none' });
  n.sphere({ c: [0, .13, -.12], r: .19, seg: 18, scale: [1.15, .74, 1.25], mat: f }); for (const s of [-1, 1]) { n.sphere({ c: [s * .13, .05, .18], r: .045, seg: 12, scale: [.8, .8, 2.4], mat: f2 }); n.sphere({ c: [s * .13, .04, .28], r: .042, seg: 12, scale: [1, .7, 1.2], mat: f2 }); } n.done();
  const h = n.child([0, .13, .12], 0, { body: 'none' }); h.sphere({ c: [0, .06, .05], r: .095, seg: 18, scale: [1, .92, 1.05], mat: f }); h.sphere({ c: [0, .03, .145], r: .055, seg: 14, scale: [.95, .8, 1.5], mat: f2 }); h.sphere({ c: [0, .055, .225], r: .021, seg: 12, scale: [1.2, .85, .8], mat: blk }); for (const s of [-1, 1]) { h.sphere({ c: [s * .085, .085, 0], r: .055, seg: 12, scale: [.35, 1.25, .8], rot: [0, 0, s * .5], mat: f }); }
  h.done(); const eye = ['glow', { color: '#a9c86a', glow: .5 }], e = h.child([0, .085, .135], 0, { body: 'none' }); for (const s of [-1, 1]) e.sphere({ c: [s * .04, 0, 0], r: .0105, seg: 10, mat: eye }); e.done();
  let near = 0, wait = 0, lift = 0, t = 0, blink = 3; const at = new THREE.Vector3(...n.worldPos([0, .3, .4]).toArray()), fed = () => !!G.state.S.obj['gaogarden.dog'];
  const bark = k => { sfx('growl', { at, vol: .9 * k, rate: 3.1 + Math.random() * .3, range: 30 }); sfx('growl', { at, vol: .8 * k, rate: 2.7, range: 30, delay: .32 }); };
  z.use({ id: 'gaogarden.doghouse', at: dh.world([0, .34, .44]).toArray(), size: [.46, .56, .14], rot: PI, label: '狗屋', verb: () => fed() ? '摸摸牠' : '靠近', use: () => { if (fed()) { say(['牠把下巴擱在妳手背上，濕濕的。', '項圈上沒有牌子，只有一顆片場的銅夾子。', '牠聞了聞妳的袖子，又睡著了。'][Math.random() * 3 | 0]); sfx('cloth', { at, vol: .4 }); return; } if (G.interact.carrying) return; sfx('growl', { at, vol: .7, rate: 1.1 }); say('低低的喉音。黑暗裡有兩點綠色的光。牠想吃東西。'); lift = 2; } });
  G.updaters.add(dt => {
    if (!G.world.isVisible('gaogarden')) return; t += dt; const p = G.player.pos, d = Math.hypot(p.x - at.x, p.z - at.z); n.obj.scale.set(1, 1 + Math.sin(t * 1.7) * .018, 1);
    lift += ((d < 4.5 && p.z > 23 ? 1 : 0) - Math.min(1, lift)) * dt * 2.5; h.obj.rotation.x = -.32 * lift + (1 - Math.min(1, lift)) * .2; h.obj.position.y = .1 + .05 * lift; blink -= dt; if (blink < -.14) blink = 2 + Math.random() * 4; e.obj.visible = blink > 0 && lift > .3; h.obj.rotation.y += ((d < 4.5 ? Math.max(-.6, Math.min(.6, Math.atan2(-(p.x - at.x), -(p.z - at.z)))) : 0) - h.obj.rotation.y) * dt * 3;
    if (fed()) return; const bone = G.physics.dynamics && [...G.physics.dynamics].find(r => r.id === 'gaogarden.bone');
    if (bone) { const b = bone.body.translation(); if (Math.hypot(b.x - at.x, b.z - at.z) < 1.15 && b.y < .6 && G.interact.carrying?.t?.id !== 'gaogarden.bone') { G.state.obj('gaogarden.dog', 1); sfx('coin', { at, vol: .35, rate: .5 }); say('骨頭被拖進狗屋裡。很久沒有聲音，然後是咬東西的聲音。'); return; } }
    wait -= dt; if (G.world.current?.id !== 'gaogarden' || p.z < 23) { near = 0; return; } if (d < 5.4) near += dt * (G.player.crouching ? .35 : 1); else near = Math.max(0, near - dt);
    if (near > 1.4 && wait <= 0) { wait = 9 + Math.random() * 8; bark(G.player.crouching ? .5 : 1); G.player.noise = Math.max(G.player.noise || 0, 14); if (!G.state.S.flags['gao:dog']) { G.state.flag('gao:dog', 1); setTimeout(() => say('狗叫了兩聲，又縮回去。牠好像被關在外面很久了。'), 900); } const g = homeNow(); if (g && (g.zone?.id || g.zone) === 'gao1') G.npcs.say?.('gao', '……別叫。沒有人。', 3); }
  });
}
