// 港邊：銀星碼頭、廢棄製冰廠、冰庫、運冰隧道、港務小屋，以及兩棟房子的外殼。
import { WINDOWS } from './harbor/parts.js';
import { shell } from './harbor/shell.js';
import { factory } from './harbor/factory.js';
import { store } from './harbor/store.js';
import { tunnel } from './harbor/tunnel.js';
import { office } from './harbor/office.js';
import { quay } from './harbor/quay.js';
export { WINDOWS };
export function build() { shell(); quay(); office(); factory(); store(); tunnel(); }
