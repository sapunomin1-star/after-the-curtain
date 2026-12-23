// 觀眾席、東西側廊、主舞台、貓道、戲院屋頂。各區拆在 theatre-hall/ 底下。
// 外牆只做邊界線內側 0.15；外側由 theatre.shell 負責。
import { buildHall } from './theatre-hall/hall.js';
import { buildCorridors } from './theatre-hall/corridors.js';
import { buildStage } from './theatre-hall/stage.js';
import { buildCatwalk } from './theatre-hall/catwalk.js';
import { buildRoof } from './theatre-hall/roof.js';

/** 對外的窗洞：這幾區沒有窗（觀眾席與側廊本來就不開窗），外殼只需留東側門與消防梯。 */
export const WINDOWS = [];
export function build() { buildHall(); buildCorridors(); buildStage(); buildCatwalk(); buildRoof(); }
