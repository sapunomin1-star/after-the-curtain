// 實體機關（一）：保險箱、寄物櫃、鏡廳光束、配電盤、舊館保險絲箱、壓縮機燈號、舞台燈控台、按鍵鎖、落地鐘、蒸汽閥、驗票機。
import { safe } from './mechanical/safe.js';
import { lockers } from './mechanical/lockers.js';
import { beams } from './mechanical/beams.js';
import { circuit, fusebox } from './mechanical/power.js';
import { icelights, valves } from './mechanical/ice.js';
import { keypad, punch } from './mechanical/entry.js';
import { pendulum } from './mechanical/pendulum.js';
import { stagelights, cueSheet } from './mechanical/stagelights.js';

export function mechanical(api) {
  return { safe: safe(api), lockers: lockers(api), beams: beams(api), circuit: circuit(api), fusebox: fusebox(api), icelights: icelights(api), valves: valves(api), keypad: keypad(api), punch: punch(api), pendulum: pendulum(api), stagelights: stagelights(api), cueSheet: cueSheet(api) };
}
