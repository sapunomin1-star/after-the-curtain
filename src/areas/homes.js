// 住家：高公館（庭院、一樓、二樓、外殼）與月白的公寓（室內、外殼）。
import { watchPeeks, WINDOWS } from './homes/shared.js';
import { gaoShell } from './homes/gao-shell.js';
import { gaoYard } from './homes/gao-yard.js';
import { gaoGround } from './homes/gao-ground.js';
import { gaoUpper } from './homes/gao-upper.js';
import { flatShell } from './homes/flat-shell.js';
import { flat } from './homes/flat.js';

export { WINDOWS };
export function build() {
  const s = gaoShell(); gaoYard(); gaoGround(s.lampCover); gaoUpper();
  flatShell(); flat(); watchPeeks();
}
