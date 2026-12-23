// 七位人物的外貌設定：臉型、膚色、髮型、身形與服裝。數值單位公尺；比例以 1 為標準。
import { FACE } from './figure-head.js';
import { hairMask } from './figure-hair.js';

const face = o => ({ ...FACE, ...o, nose: { ...FACE.nose, ...o.nose }, lip: { ...FACE.lip, ...o.lip }, eye: { ...FACE.eye, ...o.eye } });
const look = o => { o.S.hairline = hairMask(o.S.hairO || {}); o.F = face(o.F); return o; };
export const CAST = {
  shen: look({
    B: { spread: .042, bust: .006, sh: .94, wa: .97, arm: .95 }, silkRough: .62,
    H: 1.665, fem: true,
    F: { w: .955, jaw: .89, chinW: .84, chinY: .003, cheek: .98, brow: .5, fem: 1, neck: .79, lash: .8, earS: .92, nose: { w: .85, h: .0006, tip: .9, l: -.001 }, lip: { w: .0236, up: 1.0, low: 1.08 }, eye: { x: .0312, w: .0141, up: .0056, low: .0042, tilt: .0017, fold: .0046 } },
    S: { seed: 1, skin: '#e9cab8', lips: '#b4625c', hair: '#2b1d17', style: 'long', hairO: { front: .002 }, blush: .16, liner: '#241612', linerW: .1, iris: '#3b2215', brow: { t: .0031, arch: .0040, y: .0196, in: .0128, out: .0470, d: .8, drop: -.0008 }, lipR: .38 },
  }),
  ye: look({
    B: { spread: .018, bust: .008, arm: .98 },
    H: 1.63, fem: true,
    F: { w: .97, jaw: .955, chinW: .92, chinY: .0022, cheek: 1, brow: .68, fem: 1, neck: .825, lash: .45, earS: .94, nose: { w: .92, tip: .95 }, lip: { w: .0240, up: .88, low: .95 }, eye: { x: .0314, w: .0137, up: .0051, low: .0040, tilt: .0019, fold: .0040 } },
    S: { seed: 2, skin: '#dcb49a', lips: '#ab6a5e', hair: '#241a16', style: 'bob', hairO: {}, blush: .12, freckle: .22, linerK: .55, iris: '#33200f', brow: { t: .0040, arch: .0022, y: .0186, in: .0120, out: .0478, d: 1.05, drop: -.0002 } },
  }),
  lu: look({
    B: { sh: .98, ch: .95, wa: .92, arm: .96 },
    H: 1.74,
    F: { w: .975, jaw: .97, chinW: .96, cheek: 1, brow: .95, neck: .97, adam: .8, lash: .3, nose: { w: .97, h: .0010 }, lip: { w: .0250, up: .88, low: .95 }, eye: { x: .0315, up: .0051, low: .0041, tilt: .0010, fold: .0042 } },
    S: { seed: 3, skin: '#d6ab90', lips: '#ac7164', hair: '#221814', style: 'tousle', hairO: { part: 10, fringeY: .024, vol: 1.05 }, beard: .16, blush: .13, linerK: .4, iris: '#3a2412', brow: { t: .0047, arch: .0020, y: .0180, in: .0118, out: .0490, d: 1.15, drop: -.0014 } },
  }),
  gao: look({
    weave: 'pin', B: { spread: .028, sh: 1, ch: 1.05, wa: 1.12, hi: 1.05, belly: .030, arm: 1, leg: 1.05 },
    H: 1.72,
    F: { w: 1.03, jaw: 1.09, chinW: 1.18, chinY: -.001, cheek: 1.02, fat: 1.25, brow: 1.15, neck: 1.17, adam: .3, lash: .2, earS: 1.06, nose: { w: 1.16, tip: 1.12, l: .0016 }, lip: { w: .0262, up: .74, low: .92, y: -.0006 }, eye: { x: .0320, w: .0133, up: .0041, low: .0037, tilt: .0003, fold: .0044 } },
    S: { seed: 4, skin: '#cc9f80', lips: '#9c6257', hair: '#1c1614', hairGrey: '#8f8a82', style: 'slick', hairO: { temple: .007, burn: .004, front: .003 }, age: .72, beard: .42, blush: .15, noseRed: .13, linerK: .4, iris: '#2a180c', brow: { t: .0050, arch: .0026, y: .0176, in: .0115, out: .0500, d: 1.2 }, moustache: { w: .0255, h: .0050, grey: .12 } },
  }),
  zhao: look({
    B: { spread: .034, sh: 1.02, wa: .97 },
    H: 1.76,
    F: { w: .985, jaw: 1, chinW: 1.02, cheek: 1.05, fat: -.7, brow: 1.1, neck: 1.02, adam: 1, lash: .25, nose: { w: 1.0, h: .0016, l: .0014 }, lip: { w: .0258, up: .80, low: .9 }, eye: { x: .0316, up: .0045, low: .0039, tilt: .0008, fold: .0045 } },
    S: { seed: 5, skin: '#c99d7c', lips: '#a06659', hair: '#291e18', style: 'tousle', hairO: { part: -16, fringeY: .034, fringe: .8, vol: 1.15, wave: 2, burn: .008 }, age: .30, beard: .95, blush: .12, linerK: .4, iris: '#3c2816', brow: { t: .0048, arch: .0030, y: .0176, in: .0112, out: .0492, d: 1.2 } },
  }),
  man: look({
    B: { spread: .020, bust: .011, sh: .94, wa: .97, hi: 1.02, arm: .96 }, silkRough: .5,
    H: 1.68, fem: true,
    F: { w: .96, jaw: .895, chinW: .88, chinY: .002, cheek: 1.02, brow: .5, fem: 1, neck: .785, lash: 1, earS: .92, nose: { w: .87, h: .0012, tip: .9 }, lip: { w: .0250, up: 1.12, low: 1.2 }, eye: { x: .0313, w: .0143, up: .0053, low: .0040, tilt: .0026, fold: .0050 } },
    S: { seed: 6, skin: '#e5bfa8', lips: '#a11f2a', lipK: .95, lipR: .28, hair: '#281916', style: 'updo', hairO: { front: .001 }, blush: .24, liner: '#120c0c', linerW: .2, linerK: 1, shadow: '#4d5f7c', shadowK: .42, iris: '#2e1a10', brow: { t: .0030, arch: .0058, y: .0204, in: .0132, out: .0482, d: .85, drop: -.0016 }, spots: [[.0415, -.0215, .0009, .9]] },
  }),
  zhou: look({
    B: { spread: .022, ch: 1.04, wa: 1.08, belly: .018, arm: 1.03 },
    H: 1.70,
    F: { w: 1.005, jaw: 1.045, chinW: 1.08, cheek: 1.03, fat: .6, brow: 1.08, neck: 1.08, adam: .7, lash: .15, earS: 1.1, nose: { w: 1.13, tip: 1.08, l: .0028 }, lip: { w: .0258, up: .64, low: .76, y: -.0010 }, eye: { x: .0316, w: .0132, up: .0037, low: .0036, tilt: -.0008, z: -.0006, fold: .0046 } },
    S: { seed: 7, skin: '#c09172', lips: '#94604f', hair: '#393430', hairGrey: '#a29c94', style: 'under', hairO: { front: .006, temple: .008, burn: .004, k: .7 }, age: 1.1, beard: .55, blush: .14, noseRed: .16, linerK: .3, iris: '#2c1c10', browC: '#4a443e', brow: { t: .0052, arch: .0024, y: .0172, in: .0112, out: .0500, d: 1.05, drop: -.0022 } },
  }),
  // 只在序幕出場的戲院門僮
  usher: look({
    B: { spread: .016, sh: .98, arm: .98 },
    H: 1.69,
    F: { w: .97, jaw: .955, chinW: .94, chinY: .001, cheek: .99, brow: .8, neck: .92, adam: .5, lash: .3, earS: 1.06, nose: { w: .98, h: -.0004, tip: .98 }, lip: { w: .0246, up: .86, low: .92 }, eye: { x: .0314, w: .0136, up: .0048, low: .0040, tilt: .0006, fold: .0044 } },
    S: { seed: 8, skin: '#d5a98c', lips: '#a86d60', hair: '#211814', style: 'under', hairO: { front: .004, temple: .004, burn: .002, k: .9, greyK: 0 }, beard: .08, blush: .16, linerK: .35, iris: '#38230f', brow: { t: .0044, arch: .0024, y: .0186, in: .0120, out: .0486, d: .95 } },
  }),
};
