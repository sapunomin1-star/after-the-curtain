// 霧港分局：值班大廳、機具間、茶水更衣室、拘留室、檔案室與整棟外觀。
import { Zone } from '../world/kit.js';
import { ZONES } from '../world/layout.js';
import { G, room } from './blue-moon/kit.js';
import { shell } from './police/shell.js';
import { structure } from './police/structure.js';
import { hall } from './police/hall.js';
import { bay } from './police/bay.js';
import { staff } from './police/staff.js';
import { cells } from './police/cells.js';
import { archive } from './police/archive.js';
export { WINDOWS } from './police/windows.js';

const ajar = k => (G.interact.openables.get('police.' + k)?.amount || 0) > .02;
/** 一間側室：靜態與會動的都收進同一組，門關著、鏡頭又不在裡面時整組不畫 */
const wing = (z, box, fn, when) => room(z, [box], () => { const old = z.target; z.target = new old.constructor(z.group, z); try { fn(z); z.target.flushStill(); } finally { z.target = old; } }, when);
export function build() {
  shell(); const z = new Zone(ZONES.police), cam = () => G.camera.position, out = p => p.x < 14 || p.x > 30 || p.z < 7 || p.z > 21; structure(z);
  room(z, [[17.9, 7, 30.1, 15]], () => { hall(z); bay(z); }, () => out(cam()) || ['staff', 'cells', 'archive'].some(ajar));
  wing(z, [14, 7, 18, 15], staff, () => ajar('staff') || cam().x < 14 || cam().z < 7);
  wing(z, [14, 14.9, 23.1, 21], cells, () => ajar('cells')); wing(z, [23.1, 14.9, 30.6, 21], archive, () => ajar('archive') || cam().x > 29.8);
  nav(z); z.finish(); gate(z); G.cull?.boxes('police.lk1', 'police.lk2', 'police.lk3', 'police.lk4', 'police.cupboard.door0', 'police.cupboard.door1', 'police.forensic.lowL', 'police.cot.mattress'); return z;
}
/** 導航：街門、值班台、機具間、四扇內門 */
function nav(z) {
  z.nav({ 'police.in': [22, 0, 8.1], 'police.e1': [24.6, 0, 10.4], 'police.gap': [25.35, 0, 12.2], 'police.e2': [24.9, 0, 13.7], 'police.bay': [27.7, 0, 11.2], 'police.bayN': [27.6, 0, 9.0], 'police.bayS': [27.6, 0, 13.6], 'police.bench': [19.7, 0, 9.6], 'police.gate': [19.7, 0, 11.4], 'police.behind': [21.9, 0, 14.25], 'police.w': [20.2, 0, 14.2], 'police.sdoor': [18.7, 0, 13.55], 'police.celldoor': [19.2, 0, 14.1], 'police.staffin': [17.0, 0, 13.45], 'police.staffmid': [16.4, 0, 11.6], 'police.tea': [16.3, 0, 9.0],
    'police.cellin': [19.2, 0, 16.0], 'police.cellA': [15.6, 0, 16.4], 'police.cellB': [18.4, 0, 16.4], 'police.cellE': [21.5, 0, 16.6], 'police.prints': [21.7, 0, 18.7], 'police.archin': [24.9, 0, 15.95], 'police.archback': [28.5, 0, 18.4], 'police.aisle': [27.0, 0, 19.3], 'police.aisleW': [24.9, 0, 19.5], 'police.laneout': [31, 0, 18] },
  [['p.policeFront', 'police.in', 'police.front'], ['police.in', 'police.front'], ['police.front', 'police.e1'], ['police.e1', 'police.gap'], ['police.gap', 'police.e2'], ['police.e2', 'police.desk'], ['police.e1', 'police.bay'], ['police.bay', 'police.bayN'], ['police.bay', 'police.bayS'], ['police.front', 'police.bench'], ['police.bench', 'police.gate'], ['police.desk', 'police.behind'], ['police.behind', 'police.w'], ['police.e2', 'police.behind'], ['police.w', 'police.sdoor'],
    ['police.sdoor', 'police.staffin', 'police.staff'], ['police.staffin', 'police.staffmid'], ['police.staffmid', 'police.tea'], ['police.cellin', 'police.cellB'], ['police.cellB', 'police.cellA'], ['police.cellin', 'police.cellE'], ['police.cellE', 'police.prints'],
    ['police.e2', 'police.archin', 'police.archive'], ['police.archin', 'police.files'], ['police.files', 'police.aisle'], ['police.aisle', 'police.archback'], ['police.aisle', 'police.aisleW'], ['police.archback', 'police.laneout', 'police.back'], ['police.w', 'police.celldoor'], ['police.sdoor', 'police.celldoor'], ['police.celldoor', 'police.cellin', 'police.cells']]);
  G.bus.on('worldready', () => { const has = n => G.nav.nodes.get(n)?.links.size; if (has('plaza.lane2')) G.nav.link('police.laneout', 'plaza.lane2'); if (has('street.police')) G.nav.link('street.police', 'p.policeFront', 'police.front'); });
}
/** 光不會被牆擋住，所以隔著關上的門就先收掉：每盞燈只照它所在的那一間 */
function gate(z) {
  const R = { staff: [14, 7, 17.95, 14.95], cells: [14, 14.95, 23.1, 21], archive: [23.1, 14.95, 30, 21] }, at = (p, r) => p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3], where = p => p.x < 14 || p.x > 30 || p.z < 7 || p.z > 21 ? 'out' : Object.keys(R).find(k => at(p, R[k])) || 'hall';
  const L = z.lights.map(e => ({ e, room: where(e.pos), p: e.priority, d: e.distance })), open = ajar;
  let t = 1; G.updaters.add(dt => { if (!G.world.isVisible(z.id) || (t += dt || .016) < .08) return; t = 0; const w = where(G.camera.position); for (const o of L) { const on = o.room === w || (w === 'hall' ? open(o.room) : o.room === 'hall' ? w === 'out' || open(w) : w === 'out' && o.room === 'staff'); o.e.priority = on ? o.p : 0; o.e.distance = on ? o.d : .05; } });
}
