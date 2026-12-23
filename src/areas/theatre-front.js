// 銀星大戲院前段：售票大廳、二樓休息廊、監視器控制室、經理室、放映間，以及整棟戲院的外殼與前段屋頂。
import { G } from '../core/g.js';
import { lobby } from './theatre-front/lobby.js';
import { foyer } from './theatre-front/foyer.js';
import { office, cctvRoom } from './theatre-front/office.js';
import { booth } from './theatre-front/booth.js';
import { shell } from './theatre-front/shell.js';
import { gates } from './theatre-front/common.js';
export { WINDOWS } from './theatre-front/common.js';

/** 各區各自建立；其中一區出錯時，其他區仍可走動 */
export function build() {
  const T = {};
  for (const f of [lobby, foyer, cctvRoom, office, booth, shell]) try { f(T); } catch (e) { console.error('theatre-front.' + f.name, e); G.errors.push(`theatre-front.${f.name}: ${e.stack || e}`); }
  G.cull?.boxes('lobby.toolbox', 'office.mirror.door0', 'office.liquor.lowR', 'booth.cot.mattress', 'lobby.coat.grey', 'lobby.coat.khaki', 'lobby.coat.navy'); gates();
}
