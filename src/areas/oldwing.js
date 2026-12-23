// 舊館：一九○八年的「銀星座」。前廳、鏡廳、北塔、露台，以及整棟外觀。
import { WINDOWS } from './oldwing/shared.js';
import { oldhall } from './oldwing/oldhall.js';
import { mirrorhall } from './oldwing/mirrorhall.js';
import { tower } from './oldwing/tower.js';
import { terrace } from './oldwing/terrace.js';
import { shell } from './oldwing/shell.js';
import { G } from '../core/g.js';
export { WINDOWS };

export function build() {
  oldhall().z.finish(); mirrorhall().z.finish(); tower().z.finish(); terrace(); shell();
  // 正門的木板拆掉以後，後巷看得見前廳
  const link = () => { const a = G.world.zones.get('alley'); if (a && G.state.S.obj['old.board'] && !a.sees.includes('oldhall')) a.sees = [...a.sees, 'oldhall']; }; G.bus.on('worldready', link); G.bus.on('unlock', e => { if (e.id === 'old.board') link(); });
}
