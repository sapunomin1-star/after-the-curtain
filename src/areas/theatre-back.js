// 後台：走道、化妝間、場記室、道具間、地下道具庫、配電室、舞台底下、衣櫃後窄道、舊館地下通道。
// 外牆只做邊界線內側 0.15；外側由 theatre.shell 負責。各房間拆在 theatre-back/ 底下。
import { corridor } from './theatre-back/corridor.js';
import { dressing } from './theatre-back/dressing.js';
import { passage } from './theatre-back/passage.js';
import { script } from './theatre-back/script.js';
import { props } from './theatre-back/props.js';
import { basement } from './theatre-back/basement.js';
import { electric } from './theatre-back/electric.js';
import { understage, tunnelB } from './theatre-back/under.js';

/** 對後巷（z = −56）的窗洞。c 為窗中心；毛玻璃做在內牆裡，外殼可以照這個位置開同樣大小的窗。 */
export const WINDOWS = [
  { zone: 'dressing', c: [-10.6, 1.8, -56], w: 1.7, h: 1.4 },
  { zone: 'script', c: [-.7, 2.1, -56], w: 1.2, h: .8 },
];
export function build() { corridor(); dressing(); passage(); script(); props(); basement(); electric(); understage(); tunnelB(); }
