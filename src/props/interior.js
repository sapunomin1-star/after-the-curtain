// 室內道具總表。用法：import { I } from '../props/interior.js'；I.desk(z, { id, at:[x,y,z], rot })。參數、尺寸與內部空間見 docs/PROPS.md「室內」。
import { tables } from './interior/tables.js';
import { seats } from './interior/seats.js';
import { textile } from './interior/textile.js';
import { storage } from './interior/storage.js';
import { kitchen } from './interior/kitchen.js';
import { fixtures } from './interior/fixtures.js';
import { lamps } from './interior/lamps.js';
import { decor } from './interior/decor.js';
import { small } from './interior/small.js';
import { devices } from './interior/devices.js';

/** 全部室內道具：fn(z, { at, rot, …}) */
export const I = { ...tables, ...seats, ...textile, ...storage, ...kitchen, ...fixtures, ...lamps, ...decor, ...small, ...devices };

/* 給謎題、檢視模型與其他模組直接用的零件（第一個參數都是 Builder） */
export { phoneModel, phoneHandset, phoneDial, PHONE } from './interior/devices.js';
export { ware, paperBall, sheetMat, stampMat } from './interior/small.js';
export { food } from './interior/kitchen.js';
export { book, bookFlat } from './interior/storage.js';
export { garment, openable } from './interior/textile.js';
export { roomKey, umbrella, fedora, bouquet, rugMat, artMat, frameRect, hands } from './interior/decor.js';
export { paintingMat } from './interior/paint.js';
export { mirrorGlass } from './interior/mirror.js';
export { flameDrop, waterColumn, tap } from './interior/fx.js';
export { ctx, part, labelMat, drawer, leafDoor, switchable, tween, handle } from './interior/base.js';
