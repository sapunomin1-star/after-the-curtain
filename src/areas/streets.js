// 霧港街區：銀星街、海燕廣場、西巷、東巷、旅社後巷、停車場、港邊後巷。
import { street } from './streets/street.js';
import { plaza } from './streets/plaza.js';
import { westlane, eastlane, linklane } from './streets/lanes.js';
import { parking } from './streets/parking.js';
import { alley } from './streets/alley.js';

export function build() { street(); plaza(); westlane(); eastlane(); linklane(); parking(); alley(); }
