// 海燕旅社：hotel.shell、hotel1、hotel2、room203、hotelroof
import { build as shell } from './hotel/shell.js';
import { build as ground } from './hotel/ground.js';
import { build as upper } from './hotel/upper.js';
import { build as room203 } from './hotel/room203.js';
import { build as roof } from './hotel/roof.js';
export { WINDOWS } from './hotel/common.js';

export function build() { for (const f of [shell, ground, upper, room203, roof]) f(); }
