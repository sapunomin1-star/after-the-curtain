// 不開瀏覽器走遍全地圖：AREAS=all node tools/walk.mjs [區域,區域…]（內容與 tools/walk.cjs 相同）
import { createRequire } from 'node:module';
import { d, G } from './sim.mjs';
G.npcs.list ??= new Map(); if (typeof G.npcs.list.values !== 'function') G.npcs.list = new Map();
globalThis.__walkZones = process.argv[2]?.split(',');
await createRequire(import.meta.url)('./walk.cjs')({ dev: async (f, a) => f(d, a), log: (...a) => console.log(...a) });
console.log('錯誤', G.errors.length, G.errors.slice(0, 5).join(' | ')); process.exit(0);
