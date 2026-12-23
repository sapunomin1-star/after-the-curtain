// 文件與器材類機關（docs/CASE.md §5 第二組）。各機關的尺寸與淨空寫在 documents/ 內各檔檔頭。
import { phone, call, ring, PHONEBOOK } from './documents/phone.js';
import { ticket } from './documents/ticket.js';
import { posterPeel } from './documents/poster.js';
import { receiptPad } from './documents/receipt.js';
import { recorder } from './documents/recorder.js';
import { musicbox } from './documents/musicbox.js';
import { fogMirror } from './documents/mirror.js';
import { trunk } from './documents/trunk.js';
import { filmstrip } from './documents/film.js';
import { contractTable } from './documents/contract.js';
import { dictaphone } from './documents/dictaphone.js';
import { telex } from './documents/telex.js';
import { jukebox } from './documents/jukebox.js';
import { comparator } from './documents/comparator.js';
import { punchcards } from './documents/punchcards.js';
import { developer } from './documents/developer.js';
import { projector } from './documents/projector.js';
import { overlayMaps } from './documents/maps.js';

/** 回傳所有建造方法，由 puzzles/index.js 併入 G.puzzles */
export function documents(api) {
  const bind = f => (...a) => f(api, ...a);
  return { phone, call, ring, PHONEBOOK, ticket: bind(ticket), posterPeel: bind(posterPeel), receiptPad: bind(receiptPad), recorder: bind(recorder), musicbox: bind(musicbox), fogMirror: bind(fogMirror), trunk: bind(trunk), filmstrip: bind(filmstrip), contractTable: bind(contractTable), dictaphone: bind(dictaphone), telex: bind(telex), jukebox: bind(jukebox), comparator: bind(comparator), punchcards: bind(punchcards), developer: bind(developer), projector: bind(projector), overlayMaps: bind(overlayMaps) };
}
