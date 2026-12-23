// 舊館：一九○八年的「銀星座」。前廳、鏡廳、北塔、露台，以及整棟外觀。
import { WINDOWS } from './oldwing/shared.js';
import { oldhall } from './oldwing/oldhall.js';
import { mirrorhall } from './oldwing/mirrorhall.js';
import { tower } from './oldwing/tower.js';
import { terrace } from './oldwing/terrace.js';
import { shell } from './oldwing/shell.js';
export { WINDOWS };

export function build() {
  oldhall().z.finish(); mirrorhall().z.finish(); tower().z.finish(); terrace(); shell();
}
