// 從原版單檔遊戲（classic.html）抽出音樂引擎與桌面機關，供 3D 版沿用。
// 用法：node tools/extract-legacy.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../classic.html', import.meta.url), 'utf8').split('\n');
const L = (a, b) => src.slice(a - 1, b).join('\n') + '\n';
const find = (needle, from = 0) => { const i = src.findIndex((l, n) => n >= from && l.includes(needle)); if (i < 0) throw new Error('missing ' + needle); return i + 1; };
const out = (f, t) => fs.writeFileSync(new URL('../src/legacy/' + f, import.meta.url), t);

const marks = [
  ['noir-audio.js', '/* 雨幕之後 • 音樂與擬音', '// Rainlight | self-contained'],
  ['mech.js', '// Rainlight | self-contained', '/* 雨幕之後 • Hand-drawn evidence'],
  ['lab.js', '/* 雨幕之後 • Hand-drawn evidence', "// The projectionist's desk"],
  ['rubbing.js', "// The projectionist's desk", '/* 銀星大戲院 • 票房裡的兩件老東西'],
  ['dial.js', '/* 銀星大戲院 • 票房裡的兩件老東西', '// The north tower — the script'],
  ['trunk.js', '// The north tower — the script', '/* Rain behind the curtain • make light'],
  ['projection.js', '/* Rain behind the curtain • make light', '// Midnight express • the detective'],
  ['poster.js', '/* 銀星大戲院 • A gilt credit', '/* 銀星大戲院 • 舞台配線盤'],
  ['linecheck.js', '/* 銀星大戲院 • 舞台配線盤', '// 01. Projector, persistence'],
];
const js0 = find('<script id="projector">');
for (const [file, a, b] of marks) {
  const s = find(a, js0), e = find(b, s) - 1;
  let t = L(s, e);
  if (file === 'linecheck.js') t = t.slice(0, t.lastIndexOf('})();') + 5) + '\n';
  if (file === 'noir-audio.js') t = t.replace('window.NoirAudio={start,scene,set,sfx,tone,duck,turntable};', 'window.NoirAudio={start,scene,set,sfx,tone,duck,turntable,context:()=>ac,buses:()=>mixer};');
  out(file, '// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。\n' + t);
}
const css = [
  ['/* 07 / worktables */', '.preferences .folio,.gift .folio'],
  ['/* Workbench lighting, engraving', '/* Blue Moon night express • observation'],
  ['/* Silver Star foyer • poster inspection */', '/* Blue Moon Express — title'],
];
let sheet = '/* 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。 */\n';
for (const [a, b] of css) { const s = find(a); sheet += L(s, find(b, s) - 1); }
out('instruments.css', sheet);
console.log('ok');
