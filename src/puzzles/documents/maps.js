// 兩張戲院圖的疊合。沒有場景物件，由背包檢視【plan】時呼叫。
import { G, legacy, state } from './kit.js';
/** 疊合新舊平面圖 →【map】 */
export function overlayMaps(api) {
  if (!G.story.has('plan')) { G.ui.toast('手上還沒有戲院的平面圖。', 'warn'); return null; }
  return legacy(api, 'map', state('map').done ? '疊好的平面圖' : '疊合兩張平面圖', 'mountLab', { ev: 'map', how: '疊合新舊平面圖' });
}
