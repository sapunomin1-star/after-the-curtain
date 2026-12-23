// 室外、劇院與工業道具目錄。用法見 docs/PROPS.md：X.名稱(zone, { at, rot, … })。
import * as street from './exterior/street.js';
import * as vehicles from './exterior/vehicles.js';
import * as harbour from './exterior/harbour.js';
import * as theatre from './exterior/theatre.js';
import * as industry from './exterior/industry.js';
const pick = m => Object.fromEntries(Object.entries(m).filter(([, f]) => typeof f === 'function'));
export const X = { ...pick(street), ...pick(vehicles), ...pick(harbour), ...pick(theatre), ...pick(industry) };
