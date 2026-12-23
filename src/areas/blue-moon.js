// 街南：藍月咖啡酒館（一樓）、偵探事務所（二樓）與整棟外觀。
import { cafe } from './blue-moon/cafe.js';
import { agency } from './blue-moon/agency.js';
import { shell } from './blue-moon/shell.js';
export { WINDOWS } from './blue-moon/windows.js';

export function build() { shell(); cafe(); agency(); }
