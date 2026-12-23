// 姿勢資料：每個姿勢是一組通道（骨盆、脊椎、頭、腳掌、手腕目標、手指）。手臂以手腕目標做反向運動，因此姿勢之間可以平滑混合。
// 手臂座標：相對肩關節、+x 為身體外側、+y 上、+z 前；公尺（以身高 1.70 計）。
export const CH = { hy: 0, hz: 1, hx: 2, hp: 3, hw: 4, hr: 5, sp: 6, sw: 7, sr: 8, cp: 9, cw: 10, np: 11, dp: 12, dw: 13, dr: 14, shL: 15, shR: 16, koL: 17, koR: 18, fL: 19, fR: 24, aL: 29, aR: 47, lockL: 65, lockR: 66 };
export const N = 67;
/* 手指彎曲：拇指、食、中、無名、小指 */
const F = { rest: [.34, .42, .52, .60, .66], open: [.12, .10, .12, .16, .20], fist: [.75, 1.45, 1.55, 1.58, 1.55], grip: [.62, 1.12, 1.22, 1.28, 1.28], point: [.70, .06, 1.45, 1.55, 1.55], cig: [.42, .30, .34, .80, .95], pen: [.62, .78, .86, 1.05, 1.15], flat: [.22, .10, .10, .12, .16], cup: [.58, .92, .98, 1.02, 1.05], plate: [.45, .52, .56, .60, .62], phone: [.55, .80, .88, .95, .98], cam: [.55, .55, .95, 1.05, 1.10] };
/* 手臂：[目標, 手肘方向, 指尖方向, 掌心方向, 手指] */
export const ARM = {
  down: [[.044, -.502, .026], [.15, 0, -1], [-.06, -1, .10], [-1, .02, -.22], F.rest],
  relax: [[.046, -.495, .050], [.18, 0, -1], [-.08, -1, .18], [-1, .05, -.12], F.rest],
  hip: [[-.010, -.325, .030], [1, .1, -.45], [-.55, -.62, .45], [-.55, 0, -.75], F.plate],
  pocket: [[.016, -.440, .095], [.8, 0, -.7], [-.18, -.96, .10], [-.95, .1, -.15], F.plate],
  lapD: [[-.030, -.325, .275], [.7, -.1, -.6], [-.35, -.18, .92], [-.05, -1, -.10], F.plate],
  lapC: [[-.120, -.335, .235], [.8, -.1, -.5], [-.78, -.10, .55], [-.10, -.9, -.45], F.rest],
  desk: [[-.050, -.225, .345], [.75, -.3, -.5], [-.45, -.04, .88], [-.05, -1, .02], F.plate],
  write: [[-.045, -.205, .345], [.8, -.25, -.5], [-.52, -.16, .82], [-.62, -.74, -.1], F.pen],
  crossO: [[-.205, -.235, .200], [.7, -.55, .1], [-.96, .16, -.18], [-.15, -.15, -1], F.plate],
  crossU: [[-.185, -.285, .165], [.7, -.55, .1], [-.96, .10, -.12], [-.10, -.10, -1], F.flat],
  smokeR: [[-.005, -.185, .300], [.45, -.9, -.2], [-.48, .62, .58], [-.70, .10, -.62], F.cig],
  smokeP: [[-.072, .020, .265], [.55, -.9, .1], [-.46, .72, -.50], [-.30, .25, -.92], F.cig],
  smokeD: [[.046, -.480, .075], [.25, 0, -1], [-.10, -.96, .22], [-.95, .1, -.25], F.cig],
  phone: [[.012, .078, .150], [.55, -.95, .1], [-.42, .72, -.52], [-.88, -.18, .30], F.phone],
  point: [[-.075, -.035, .495], [.6, -.8, 0], [-.16, .05, .98], [-.90, -.42, -.12], F.point],
  offer: [[-.090, -.170, .400], [.6, -.8, -.1], [-.18, .10, .97], [-.32, .92, .08], F.plate],
  carry: [[-.060, -.265, .250], [.8, -.5, -.3], [-.55, .10, .82], [-.55, .82, .10], F.plate],
  hold: [[-.075, -.130, .285], [.6, -.9, 0], [-.30, .62, .70], [-.72, .10, -.68], F.grip],
  reel: [[-.030, -.215, .290], [.6, -.9, -.1], [-.18, .25, .95], [-.95, .10, -.12], F.cup],
  cup: [[-.030, -.175, .285], [.55, -.9, -.1], [-.55, .22, .80], [-.80, .05, -.58], F.cup],
  drink: [[-.065, -.005, .235], [.6, -.85, .1], [-.62, .45, .42], [-.62, .05, -.78], F.cup],
  papers: [[-.055, -.175, .270], [.6, -.9, -.1], [-.42, .55, .72], [-.45, .66, -.60], F.plate],
  mic: [[-.090, .010, .225], [.55, -.9, 0], [-.55, .55, -.35], [-.42, -.30, -.85], F.grip],
  sing: [[.060, -.185, .330], [.5, -.8, -.4], [.12, .18, .97], [-.30, .92, .20], F.open],
  singO: [[.180, -.060, .350], [.4, -.9, -.3], [.40, .25, .88], [-.35, .88, .10], F.open],
  umbrella: [[-.040, -.120, .215], [.6, -.9, -.2], [-.30, .22, .92], [-.92, .1, -.30], F.grip],
  torch: [[.034, -.330, .265], [.4, -.3, -.9], [-.18, -.62, .74], [-.95, .05, -.20], F.fist],
  suitcase: [[.128, -.492, .012], [.3, 0, -1], [-.02, -1, .02], [-1, 0, -.05], F.fist],
  camR: [[-.058, .150, .128], [.9, -.75, .1], [-.30, .82, .48], [-.94, -.28, -.10], F.cam], camL: [[-.078, .100, .130], [.55, -.95, .1], [-.55, .50, .62], [-.35, .80, -.40], F.plate],
  chestR: [[-.045, -.285, .195], [.8, -.6, -.2], [-.36, .50, .78], [-.92, -.10, -.36], F.cam], chestL: [[-.055, -.335, .205], [.7, -.8, -.1], [-.62, .30, .70], [-.25, .90, -.20], F.plate],
  knee: [[-.040, -.300, .330], [.8, -.2, -.4], [-.30, -.45, .84], [-.10, -.90, -.35], F.plate],
  floor: [[.010, -.490, .160], [.6, 0, -1], [0, -.6, .8], [0, -.9, -.4], F.flat],
  coverR: [[-.105, .165, .150], [.9, -.3, .5], [-.72, .60, -.35], [-.20, -.30, -.93], F.plate], coverL: [[-.085, .200, .120], [.9, -.3, .5], [-.75, .52, -.40], [-.20, -.35, -.92], F.plate],
  lean: [[.030, -.470, -.085], [.4, 0, -1], [-.05, -.92, -.35], [-.25, -.2, -.95], F.plate], rail: [[-.040, -.250, .325], [.8, -.4, -.4], [-.35, -.45, .82], [-.1, -.9, -.4], F.cup],
  tune: [[-.080, -.200, .360], [.7, -.5, -.4], [-.30, -.12, .95], [-.30, -.90, -.20], F.pen], push: [[-.02, -.06, .42], [.7, -.7, -.3], [-.1, .75, .65], [-.1, .1, 1], F.flat],
};
/** 由設定組出通道向量。o 可含任一通道名稱，以及 L、R（手臂名稱）、fL、fR（腳：x,y,z,pitch,yaw） */
export function make(o, base) { const v = base ? Float32Array.from(base) : new Float32Array(N); for (const [k, x] of Object.entries(o)) { if (k === 'L' || k === 'R') { const i = k === 'L' ? CH.aL : CH.aR, a = ARM[x]; let q = i; for (const p of a) for (const n of p) v[q++] = n; } else if (k === 'fL' || k === 'fR') x.forEach((n, i) => { v[CH[k] + i] = n; }); else v[CH[k]] = x; } return v; }
const STAND = make({ hy: .005, hp: .02, sp: .015, cp: -.02, np: .02, dp: -.01, fL: [.012, 0, .010, 0, .12], fR: [.018, 0, -.018, 0, .17], L: 'down', R: 'relax' }), SIT = make({ hz: -.055, hp: -.16, sp: .10, cp: .05, np: .03, dp: .02, koL: .10, koR: .12, fL: [.030, 0, .405, 0, .10], fR: [.040, 0, .365, 0, .16], L: 'lapD', R: 'lapC', lockL: 1, lockR: 1 });
const s = (o, seat) => ({ v: make(o, seat ? SIT : STAND), seat: !!seat });
/* a 主姿勢；b 週期姿勢與節拍 beat(t)→0–1；sway 重心晃動；free 雙手可由手持物接管 */
export const POSES = {
  stand: { ...s({}), b: make({ hx: .022, hr: -.03, sr: .04, fR: [.03, 0, -.03, 0, .24], koR: .06, R: 'down', L: 'relax' }, STAND), beat: t => slow(t / 11), free: true },
  hold: { ...s({ R: 'hold', lockR: 1, dp: .06 }), free: true },
  walk: { ...s({}), free: true }, run: { ...s({ sp: .10, cp: .06 }), free: true },
  look: { ...s({ dw: .30, cw: .08, R: 'down' }), b: make({ dw: -.34, cw: -.10, dp: -.04 }, STAND), beat: t => slow(t / 7), free: true },
  sit: { ...s({}, 1), b: make({ hr: .02, sp: .13, L: 'lapC', R: 'lapD' }, SIT), beat: t => slow(t / 23), free: true },
  sitlean: { ...s({ hp: .10, sp: .30, cp: .14, np: -.16, dp: -.14, L: 'knee', R: 'knee' }, 1), free: true },
  desk: { ...s({ hp: -.02, sp: .16, cp: .08, np: .10, dp: .14, L: 'desk', R: 'desk' }, 1), free: true },
  write: { ...s({ hp: 0, sp: .20, cp: .10, np: .16, dp: .22, dr: .05, L: 'desk', R: 'write' }, 1), jot: true, item: 'pen' },
  lean: { ...s({ hy: -.035, hz: -.045, hp: -.13, sp: -.02, cp: .06, np: .06, dp: .02, fL: [.0, 0, .075, 0, .10], fR: [-.055, 0, .175, 0, .30], L: 'pocket', R: 'relax', lockL: 1 }), b: make({ hy: -.035, hz: -.045, hp: -.13, cp: .10, np: .10, dp: .08, fL: [.0, 0, .075, 0, .10], fR: [-.055, 0, .175, 0, .30], L: 'pocket', R: 'pocket', lockL: 1 }, STAND), beat: t => slow(t / 17), free: true },
  smoke: { ...s({ hx: .016, sr: .02, L: 'crossU', R: 'smokeR', lockL: 1, lockR: 1, fR: [.03, 0, .04, 0, .26] }), b: make({ hx: .016, L: 'crossU', R: 'smokeP', dp: -.03, lockL: 1, lockR: 1, fR: [.03, 0, .04, 0, .26] }, STAND), beat: puff, item: 'cigarette', puff: true },
  sitsmoke: { ...s({ sp: .04, L: 'lapD', R: 'smokeR' }, 1), b: make({ sp: .02, L: 'lapD', R: 'smokeP', dp: -.03 }, SIT), beat: puff, item: 'cigarette', puff: true },
  phone: { ...s({ dr: -.10, dp: .03, L: 'pocket', R: 'phone', lockL: 1, lockR: 1 }), b: make({ dr: -.10, dp: .10, L: 'hip', R: 'phone', lockR: 1 }, STAND), beat: t => slow(t / 13), item: 'phone' },
  sitphone: { ...s({ sp: .14, dr: -.10, dp: .06, L: 'desk', R: 'phone' }, 1), item: 'phone' },
  point: { ...s({ cw: .16, R: 'point', lockR: 1 }) }, offer: { ...s({ sp: .03, R: 'offer', lockR: 1 }), free: false },
  arms: { ...s({ hx: .014, L: 'crossU', R: 'crossO', lockL: 1, lockR: 1, sp: -.01 }), b: make({ hx: -.014, sr: .03, L: 'crossU', R: 'crossO', lockL: 1, lockR: 1, fL: [.03, 0, .03, 0, .24] }, STAND), beat: t => slow(t / 14) },
  sing: { ...s({ hx: .018, sr: -.03, dp: -.07, dr: .05, R: 'mic', L: 'sing', lockL: 1, lockR: 1, fR: [.03, 0, .06, 0, .22] }), b: make({ hx: -.022, sr: .05, dp: -.10, dr: -.08, cw: .10, R: 'mic', L: 'singO', lockL: 1, lockR: 1, fR: [.03, 0, .06, 0, .22] }, STAND), beat: t => .5 + .5 * Math.sin(t * .85), item: 'mic', sway: 1.8 },
  mic: { ...s({ R: 'mic', L: 'down', lockR: 1 }), item: 'mic' },
  camera: { ...s({ sp: .05, np: .03, dp: .04, L: 'camL', R: 'camR', lockL: 1, lockR: 1, fL: [.02, 0, .10, 0, .1] }), item: 'camera' },
  carry: { ...s({ sp: -.03, L: 'carry', R: 'carry', lockL: 1, lockR: 1 }), item: 'tin' },
  read: { ...s({ np: .10, dp: .20, L: 'papers', R: 'hold', lockL: 1, lockR: 1 }), item: 'papers' }, sitread: { ...s({ sp: .08, np: .10, dp: .16, L: 'papers', R: 'lapC' }, 1), item: 'papers' },
  drink: { ...s({ R: 'cup', L: 'down', lockR: 1 }), b: make({ R: 'drink', L: 'down', dp: -.10, lockR: 1 }, STAND), beat: sip, item: 'cup' }, sitdrink: { ...s({ R: 'cup', L: 'lapD' }, 1), b: make({ R: 'drink', L: 'lapD', dp: -.10 }, SIT), beat: sip, item: 'cup' },
  work: { ...s({ sp: .16, cp: .08, np: .10, dp: .14, L: 'tune', R: 'tune', lockL: 1, lockR: 1 }), jot: true }, rail: { ...s({ hz: -.05, sp: .20, cp: .06, np: -.04, dp: -.06, L: 'rail', R: 'rail', lockL: 1, lockR: 1, fL: [.02, 0, .04, 0, .1] }), free: true },
  window: { ...s({ hx: .014, dp: .04, L: 'crossU', R: 'relax', lockL: 1 }), b: make({ dp: .10, L: 'crossU', R: 'crossO', lockL: 1, lockR: 1 }, STAND), beat: t => slow(t / 19) },
  crouch: { ...s({ hy: -.430, hz: -.055, hp: .30, sp: .22, cp: .10, np: -.18, dp: -.16, koL: .20, koR: .22, fL: [.03, 0, .15, 0, .14], fR: [.03, 0, -.15, .62, .16], L: 'knee', R: 'tune', lockL: 1, lockR: 1 }), low: true },
  kneel: { ...s({ hy: -.445, hz: -.02, hp: .12, sp: .10, np: -.02, dp: .06, koL: .10, koR: .05, fL: [.02, 0, .30, 0, .10], fR: [.02, 0, -.395, 1.10, .05], L: 'knee', R: 'relax', lockL: 1, lockR: 1 }), low: true },
  cower: { ...s({ hy: -.480, hz: -.09, hp: .42, sp: .42, cp: .28, np: .28, dp: .26, koL: .05, koR: .05, fL: [-.01, 0, .10, 0, .05], fR: [-.01, 0, .04, .20, .08], L: 'coverL', R: 'coverR', lockL: 1, lockR: 1, shL: .1, shR: .1 }), low: true, shake: 1 },
};
/* 手持物接管手臂 */
export const HOLD = { reel_white: { R: 'reel' }, reel_black: { R: 'reel' }, tin: { L: 'carry', R: 'carry' }, camera: { L: 'chestL', R: 'chestR' }, cigarette: { R: 'smokeR' }, cup: { R: 'cup' }, papers: { L: 'papers' }, letter: { L: 'papers' }, script: { L: 'papers' }, book: { L: 'papers' }, notebook: { L: 'papers' }, mic: { R: 'mic' }, umbrella: { R: 'umbrella' }, torch: { R: 'torch' }, phone: { R: 'phone' }, suitcase: { R: 'suitcase' }, pen: { R: 'hold' } };
export const holdVec = {}; for (const [k, a] of Object.entries(HOLD)) { holdVec[k] = {}; for (const h of ['L', 'R']) if (a[h]) holdVec[k][h] = make({ [h]: a[h] }).slice(h === 'L' ? CH.aL : CH.aR, (h === 'L' ? CH.aL : CH.aR) + 18); }
function slow(x) { const f = x - Math.floor(x), e = q => q * q * (3 - 2 * q); return f < .42 ? 0 : f < .5 ? e((f - .42) / .08) : f < .92 ? 1 : 1 - e((f - .92) / .08); }
function puff(t) { const f = (t / 9.5) % 1, e = q => q * q * (3 - 2 * q); return f < .55 ? 0 : f < .64 ? e((f - .55) / .09) : f < .77 ? 1 : f < .86 ? 1 - e((f - .77) / .09) : 0; }
function sip(t) { const f = (t / 14) % 1, e = q => q * q * (3 - 2 * q); return f < .6 ? 0 : f < .67 ? e((f - .6) / .07) : f < .76 ? 1 : f < .84 ? 1 - e((f - .76) / .08) : 0; }
