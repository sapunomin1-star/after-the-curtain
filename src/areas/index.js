// 區域模組清單。每個模組 export function build()，以 new Zone(ZONES.x) 建立自己負責的區域並呼叫 zone.finish()。
export const AREAS = {
  'theatre-front': () => import('./theatre-front.js'),   // lobby foyer cctv office booth theatre.shell（整棟外牆與前段屋頂）
  'theatre-hall': () => import('./theatre-hall.js'),     // hall corrW corrE catwalk stage roof
  'theatre-back': () => import('./theatre-back.js'),     // backstage dressing script props basement electric understage passage tunnelB
  oldwing: () => import('./oldwing.js'),                 // oldhall mirrorhall tower terrace oldwing.shell
  streets: () => import('./streets.js'),                 // street plaza westlane eastlane linklane parking alley
  hotel: () => import('./hotel.js'),                     // hotel1 hotel2 room203 hotelroof hotel.shell
  'blue-moon': () => import('./blue-moon.js'),           // cafe agency cafe.shell
  police: () => import('./police.js'),                   // police police.shell
  homes: () => import('./homes.js'),                     // gaogarden gao1 gao2 gao.shell flat flat.shell
  harbor: () => import('./harbor.js'),                   // quay icefactory icestore icetunnel harboroffice ice.shell
};
