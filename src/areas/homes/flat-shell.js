// 公寓外殼：銀星街與西巷兩面外牆、一樓鎖上的店面、街門、屋頂與曬衣繩。北側與西側貼著鄰房，不必做。
import { G, PI, H, WINDOWS, peek, cover, amountOf, paint, paperBase, print, hand, frame, stamp } from './shared.js';
import { Zone } from '../../world/kit.js';
import { ZONES } from '../../world/layout.js';
import { X } from '../../props/exterior.js';

export function flatShell() {
  const z = new Zone(ZONES['flat.shell']), mat = ['plaster', { color: '#8c8671' }], base = ['tile', { color: '#59625c' }], trim = ['concrete', { color: '#8a8474' }], g = G.weather?.glass, W = id => WINDOWS.find(w => w.id === id), d = W('fdoor'), s = W('fstair'), e = W('feast');
  const op = (o, x) => ({ x, y: o.y, w: o.w, h: o.h });
  // 南面臨街（牆面 z −6.85）、東面臨巷（牆面 x −18）
  X.facade(z, { at: [-26.075, 0, -6.85], w: 16.15, h: 7.75, floors: 2, cols: 5, base: 3.7, t: .15, seed: 14, lit: .3, mat, baseMat: base, trim, win: [1.15, 1.35], skip: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4]], balcony: [[2, 1]], openings: [op(d, -20 + 26.075), op(s, -20 + 26.075)] });
  X.facade(z, { at: [-18, 0, -14.0], rot: H, w: 14.0, h: 7.75, floors: 2, cols: 4, base: 3.7, t: .15, seed: 23, lit: .2, mat, baseMat: base, trim, win: [1.0, 1.3], skip: [[1, 0], [1, 1], [1, 2], [1, 3], [2, 3], [2, 1]], cornice: false, openings: [op(e, 18.9 - 14)] });
  for (const o of [s, e]) { const c = o === s ? [-20, o.y + o.h / 2, -6.925] : [-18.075, o.y + o.h / 2, -18.9]; z.window({ c, rot: o === s ? 0 : H, w: o.w, h: o.h, panes: [2, 2], frame: ['painted', { color: '#4a5a52' }], depth: .1, glass: g, sill: false }); }
  // 窗台花盆與鐵窗
  { const b = z.at([-18, e.y, -18.9], H); b.box({ c: [0, -.05, .1], size: [1.75, .07, .24], mat: trim }); b.box({ c: [0, e.h + .08, .13], size: [1.8, .07, .34], mat: trim }); for (const [x, c] of [[-.5, '#8a4a30'], [.48, '#6f7f7a']]) b.lathe({ at: [x, -.015, .13], points: [[.05, 0], [.075, .12], [.08, .13], [.07, .13], [.001, .1]], seg: 16, mat: ['plain', { color: c }] }); }
  { const b = z.at([-20, s.y, -6.85]); b.box({ c: [0, -.04, .07], size: [1.6, .08, .2], mat: trim }); b.box({ c: [0, s.h + .06, .05], size: [1.6, .09, .14], mat: trim }); }
  // 一樓：收了的裁縫店與雜貨倉
  X.shopfront(z, { at: [-31.2, 0, -6.85], w: 4.6, h: 3.2, style: 'shutter', name: '福記雜貨', seed: 11 }); X.shopfront(z, { at: [-25.4, 0, -6.85], w: 5, h: 3.2, style: 'window', name: '錦繡裁縫', goods: 'tailor', lit: false, seed: 6 });
  // 街門
  z.door({ id: 'flat.front', at: [-20, 0, -7], w: 1, h: 2.2, style: 'plain', mat: ['planks', { color: '#3f5a52' }], trim: ['wood', { color: '#34463f' }], depth: .34, label: '公寓的門', swing: 1 });
  z.box({ at: [-20, 2.62, -6.55], size: [1.8, .1, .7], mat: 'concrete', solid: true }); z.roof(-20.9, -7, -19.1, -6.2, 2.6); z.box({ at: [-20, 0, -6.72], size: [1.3, .03, .26], mat: 'concrete' });
  const lm = z.glowMat('#ffd9a0', 2.1); z.cyl({ c: [-19.2, 2.32, -6.74], r: .02, h: .2, axis: 'z', seg: 8, mat: 'rust' }); z.cyl({ c: [-19.2, 2.31, -6.62], r: .12, r2: .04, h: .08, seg: 18, open: true, mat: ['metal', { color: '#3c4a46', side: 2 }] }); z.sphere({ c: [-19.2, 2.25, -6.62], r: .045, seg: 14, mat: lm }); z.light({ at: [-19.2, 2.15, -6.5], intensity: 8, distance: 7, circuit: 'flat.porch', mats: [lm], flicker: .15 });
  z.plane({ c: [-20.86, 1.62, -6.842], size: [.24, .34], mat: paint('hm:flatno', 240, 340, (x, w, h) => { x.fillStyle = '#23483f'; x.fillRect(0, 0, w, h); frame(x, 8, 8, w - 16, h - 16, '#d8cfae', 5); print(x, '銀星街', w / 2, 82, 46, { c: '#e6ddbe' }); print(x, '廿三', w / 2, 190, 88, { c: '#e6ddbe', w: 800 }); print(x, '號', w / 2, 292, 44, { c: '#e6ddbe' }); }) });
  z.reading({ id: 'flat.shell.rent', title: '門邊的紅紙', label: '門邊的紅紙', style: 'slip', at: [-20.87, 1.16, -6.838], size: [.3, .36, .05], pages: ['<h3>吉屋出租</h3><p>二樓後間，光線佳，可炊事。</p><p>限正當職業。</p><p class="hand">（劃掉）已有兩位小姐住了。</p><p class="sub">紅紙褪成粉紅色，沒有人把它撕下來。</p>'] });
  z.plane({ c: [-20.87, 1.16, -6.843], size: [.24, .3], rot: [0, 0, .03], mat: paint('hm:rentred', 240, 300, (x, w, h) => { paperBase(x, w, h, { c: '#c98a80', seed: 6 }); print(x, '吉屋出租', w / 2, 60, 46, { w: 800 }); hand(x, '二樓後間', 50, 130, 30); hand(x, '光線佳', 50, 176, 30); x.strokeStyle = '#2a1c16'; x.lineWidth = 4; x.beginPath(); x.moveTo(26, 118); x.lineTo(214, 186); x.stroke(); }) });
  // 屋頂
  z.box({ c: [-26.075, 7.36, -14.0], size: [16.15, .16, 14.3], mat: 'concrete', faces: { py: ['asphalt', { color: '#474b4c' }] }, solid: true }); z.roof(-34.2, -21, -18, -6.8, 7.3); X.waterTank(z, { at: [-31, 7.44, -17.6], rot: .3 }); X.antenna(z, { at: [-24.3, 7.44, -9.5], seed: 8 }); X.chimney(z, { at: [-22.6, 7.44, -19.8], h: 1.4, smoke: true });
  for (const [x, zz] of [[-29, -10.5], [-24, -14.6]]) { z.cyl({ at: [x, 7.44, zz], r: .035, h: 2, seg: 8, mat: 'rust' }); z.box({ c: [x, 9.3, zz], size: [.9, .05, .05], mat: 'wood' }); } for (const s2 of [-.4, .4]) z.tube({ points: [[-29 + s2 * .2, 9.3, -10.5 + s2], [-26.5, 9.05, -12.5 + s2], [-24 + s2 * .2, 9.3, -14.6 + s2]], r: .005, seg: 5, steps: 18, mat: ['plain', { color: '#9a9484' }] });
  X.drainpipe(z, { at: [-18.0, 0, -7.55], rot: H, h: 7.4 }); X.drainpipe(z, { at: [-33.6, 0, -6.85], rot: 0, h: 7.4 });
  peek('street', ['flat'], () => amountOf('flat.front') > .01);
  // 室內不可見時：樓梯窗的布幔與裁縫機旁的燈光
  const cv = z.node([0, 0, 0], 0, { body: 'none' }), blind = paint('hm:flatblind', 256, 256, (x, w, h) => { x.fillStyle = '#c9925a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? 'rgba(255,220,160,.35)' : 'rgba(90,50,24,.35)'; x.fillRect(i * w / 14, 0, w / 14, h); } x.fillStyle = 'rgba(60,32,18,.75)'; x.beginPath(); x.ellipse(w * .62, h * .62, 26, 34, 0, 0, 7); x.fill(); x.fillRect(w * .5, h * .74, 62, h * .3); }, { glow: .7, rough: .9 });
  cv.plane({ c: [-18.2, e.y + e.h / 2, -18.9], size: [e.w, e.h], rot: H, mat: blind }); cv.plane({ c: [-20, s.y + s.h / 2, -7.06], size: [s.w, s.h], mat: ['plain', { color: '#1a1a16' }] }); cv.done({ cast: false }); cover('flat', cv);
  z.finish(); return z;
}
