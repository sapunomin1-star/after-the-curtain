// 世界配置圖：所有區域模組共用的座標合約。單位公尺；x 東、z 南、y 上；街道地面 y=0。
// 建築外牆以「邊界線＝牆心」計：外殼（*.shell 區）做外側 0.15，室內區做內側 0.15，總厚 0.3。
// ZONES 供 new Zone(ZONES.x)；PORTALS 是跨區開口（擁有者負責做門，另一側留洞）；ANCHORS 是 NPC 站位與巡路節點（必須保持淨空且接上導航）。

const WARM = ['#8a7a64', '#2a1d14', .34], DIM = ['#5b6468', '#1c1712', .2], DARK = ['#3a454c', '#120f0c', .09], NIGHT = ['#51697a', '#1b1f22', .42], COLD = ['#5f7886', '#141a1d', .16];
const RAINFOG = ['#141f27', .021], IN = ['#0a0d0f', .008], MURK = ['#07090a', .03];

const z = (name, floor, bounds, o = {}) => ({ name, level: floor, bounds, ...o });
/* level：-1 地下、0 一樓、1 二樓、2 三樓與屋頂（給地圖分層） */
export const ZONES = {
  /* —— 銀星大戲院 —— */
  lobby: z('售票大廳', 0, [-14, 0, -19, 14, 4.4, -7], { surface: 'marble', reverb: 'hall', ambient: WARM, fog: IN, music: 'lobby', group: '銀星大戲院', sees: ['foyer', 'street', 'theatre.shell', 'hall', 'corrW', 'corrE', 'cafe.shell', 'police.shell'] }),
  foyer: z('二樓休息廊', 1, [-14, 4.4, -14.5, 14, 8.2, -7], { surface: 'carpet', reverb: 'hall', ambient: WARM, fog: IN, music: 'lobby', group: '銀星大戲院', sees: ['lobby', 'cctv', 'office', 'booth', 'street', 'theatre.shell', 'cafe.shell', 'police.shell'] }),
  cctv: z('監視器控制室', 1, [-14, 4.4, -19, -8, 8.2, -14.5], { surface: 'tile', reverb: 'room', ambient: DIM, fog: IN, music: 'booth', group: '銀星大戲院', sees: ['foyer', 'office'] }),
  office: z('經理室', 1, [-8, 4.4, -19, -3, 8.2, -14.5], { surface: 'carpet', reverb: 'room', ambient: WARM, fog: IN, music: 'booth', group: '銀星大戲院', sees: ['foyer', 'cctv'] }),
  booth: z('放映間', 1, [-3, 4.4, -19, 14, 8.2, -14.5], { surface: 'wood', reverb: 'room', ambient: DIM, fog: IN, music: 'booth', group: '銀星大戲院', sees: ['foyer', 'hall', 'stage', 'catwalk', 'eastlane', 'theatre.shell', 'hotel.shell', 'hotelroof'] }),
  hall: z('觀眾席', 0, [-11, -1.2, -39, 11, 9.4, -19], { surface: 'carpet', reverb: 'stage', ambient: DIM, fog: IN, music: 'stage', group: '銀星大戲院', sees: ['stage', 'lobby', 'corrW', 'corrE', 'booth'] }),
  corrW: z('西側走廊', 0, [-14, 0, -39, -11, 4.2, -19], { surface: 'carpet', reverb: 'room', ambient: DIM, fog: IN, music: 'stage', group: '銀星大戲院', sees: ['lobby', 'hall', 'stage'] }),
  corrE: z('東側走廊', 0, [11, 0, -39, 14, 4.2, -19], { surface: 'carpet', reverb: 'room', ambient: DIM, fog: IN, music: 'stage', group: '銀星大戲院', sees: ['lobby', 'hall', 'stage', 'eastlane', 'theatre.shell', 'hotel.shell'] }),
  catwalk: z('貓道', 1, [11, 4.4, -45.6, 14, 9.4, -19], { surface: 'metal', reverb: 'stage', ambient: DARK, fog: IN, music: 'stage', group: '銀星大戲院', sees: ['booth', 'stage', 'hall', 'roof'] }),
  stage: z('主舞台', 0, [-14, 0, -47, 14, 9.4, -39], { surface: 'wood', reverb: 'stage', ambient: DIM, fog: IN, music: 'stage', group: '銀星大戲院', sees: ['hall', 'corrW', 'corrE', 'catwalk', 'backstage', 'understage', 'booth'] }),
  backstage: z('後台走道', 0, [[-14, 0, -49.5, 14, 3.4, -47], [6, -4, -56, 14, 3.4, -49.5]], { surface: 'concrete', reverb: 'tile', ambient: DIM, fog: IN, music: 'dressing', group: '銀星大戲院', sees: ['stage', 'dressing', 'script', 'props', 'basement', 'electric', 'alley', 'theatre.shell'] }),
  dressing: z('女主角化妝間', 0, [-14, 0, -56, -6, 3.4, -49.5], { surface: 'parquet', reverb: 'room', ambient: WARM, fog: IN, music: 'dressing', group: '銀星大戲院', sees: ['backstage', 'passage', 'alley'] }),
  script: z('場記室', 0, [-6, 0, -56, 1, 3.4, -49.5], { surface: 'planks', reverb: 'room', ambient: WARM, fog: IN, music: 'dressing', group: '銀星大戲院', sees: ['backstage', 'alley'] }),
  props: z('道具間', 0, [1, 0, -56, 6, 3.4, -49.5], { surface: 'planks', reverb: 'room', ambient: DIM, fog: IN, music: 'dressing', group: '銀星大戲院', sees: ['backstage'] }),
  basement: z('地下道具庫', -1, [-14, -4, -56, 6, -.4, -47], { surface: 'concrete', reverb: 'tunnel', ambient: DARK, fog: MURK, music: 'tower', group: '銀星大戲院', sees: ['backstage', 'electric', 'understage', 'tunnelB', 'icetunnel'] }),
  electric: z('配電室', -1, [10, -4, -56, 14, -.4, -47], { surface: 'concrete', reverb: 'tile', ambient: DARK, fog: IN, music: 'tower', group: '銀星大戲院', sees: ['backstage', 'basement', 'understage'] }),
  understage: z('舞台底下', -1, [-14, -4, -47, 14, -.3, -39], { surface: 'concrete', reverb: 'tunnel', ambient: DARK, fog: MURK, music: 'tower', group: '銀星大戲院', sees: ['stage', 'basement', 'electric'] }),
  passage: z('衣櫃後的窄道', 0, [-18, 0, -54.4, -14, 2.6, -52.6], { surface: 'concrete', reverb: 'tunnel', ambient: DARK, fog: MURK, music: 'tower', group: '舊館', hidden: true, sees: ['dressing', 'oldhall'] }),
  tunnelB: z('舊館地下通道', -1, [-26, -4, -53, -14, -.4, -51], { surface: 'wet', reverb: 'tunnel', ambient: DARK, fog: MURK, music: 'tower', group: '舊館', hidden: true, sees: ['basement', 'oldhall'] }),
  oldhall: z('舊館前廳', 0, [-32, 0, -56, -18, 4.6, -42], { surface: 'wood', reverb: 'hall', ambient: DARK, fog: MURK, music: 'tower', group: '舊館', hidden: true, sees: ['passage', 'tunnelB', 'mirrorhall', 'alley'] }),
  mirrorhall: z('鏡廳', 1, [-32, 4.6, -56, -18, 9.2, -42], { surface: 'wood', reverb: 'hall', ambient: DARK, fog: MURK, music: 'tower', group: '舊館', hidden: true, sees: ['oldhall', 'tower'] }),
  tower: z('北塔．舊放映室', 2, [-32, 9.2, -56, -22, 13.8, -42], { surface: 'wood', reverb: 'room', ambient: DIM, fog: IN, music: 'tower', group: '舊館', hidden: true, sees: ['mirrorhall', 'terrace', 'quay', 'alley', 'roof', 'ice.shell'] }),
  terrace: z('北塔露台', 2, [[-22, 9.2, -56, -18, 13, -42], [-18, 9.2, -44.8, -14, 13, -43.2]], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, music: 'tower', group: '舊館', sees: ['tower', 'roof', 'quay', 'alley', 'westlane', 'theatre.shell', 'ice.shell', 'flat.shell'] }),
  roof: z('戲院屋頂', 2, [[-14, 9.4, -49.5, 14, 14, -19], [-14, 8.2, -19, 14, 14, -7]], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '銀星大戲院', sees: ['catwalk', 'terrace', 'street', 'eastlane', 'westlane', 'alley', 'quay', 'theatre.shell', 'hotel.shell', 'hotelroof', 'cafe.shell', 'police.shell', 'gao.shell', 'flat.shell', 'ice.shell', 'parking', 'oldwing.shell', 'plaza'] }),
  'theatre.shell': z('銀星大戲院外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),
  'oldwing.shell': z('舊館外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),

  /* —— 街區 —— */
  street: z('銀星街', 0, [-46, -.5, -7, 58, 12, 7], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, music: null, group: '霧港街區', sees: ['theatre.shell', 'oldwing.shell', 'hotel.shell', 'cafe.shell', 'police.shell', 'gao.shell', 'flat.shell', 'westlane', 'eastlane', 'parking', 'plaza', 'lobby', 'foyer', 'cafe', 'police', 'hotel1', 'roof'] }),
  plaza: z('海燕廣場', 0, [[6, -.5, 7, 14, 12, 21], [30, -.5, 7, 34, 12, 27]], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['street', 'cafe.shell', 'police.shell', 'theatre.shell', 'gao.shell', 'hotel.shell', 'gaogarden', 'cafe', 'police'] }),
  westlane: z('西巷', 0, [-18, -.5, -52.5, -14, 12, -7], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['street', 'theatre.shell', 'oldwing.shell', 'flat.shell', 'terrace', 'roof', 'cafe.shell'] }),
  eastlane: z('東巷', 0, [14, -.5, -56, 21, 12, -7], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['street', 'linklane', 'alley', 'theatre.shell', 'hotel.shell', 'hotelroof', 'corrE', 'room203', 'booth', 'police.shell', 'ice.shell', 'plaza'] }),
  linklane: z('旅社後巷', 0, [21, -.5, -30, 36, 12, -27], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['eastlane', 'parking', 'hotel.shell', 'theatre.shell', 'hotelroof', 'hotel1', 'hotel2'] }),
  parking: z('停車場', 0, [36, -.5, -30, 56, 12, -7], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['street', 'linklane', 'hotel.shell', 'gao.shell', 'police.shell'] }),
  alley: z('港邊後巷', 0, [-46, -.5, -62, 58, 12, -56], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '霧港街區', sees: ['eastlane', 'quay', 'theatre.shell', 'oldwing.shell', 'ice.shell', 'backstage', 'icefactory', 'terrace'] }),
  quay: z('銀星碼頭', 0, [-46, -.5, -74, 14, 12, -62], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, music: 'arrival', group: '港邊', sees: ['alley', 'ice.shell', 'icefactory', 'harboroffice', 'theatre.shell', 'oldwing.shell', 'terrace', 'eastlane'] }),

  /* —— 港邊 —— */
  icefactory: z('廢棄製冰廠', 0, [14, 0, -82, 38, 8, -62], { surface: 'concrete', reverb: 'hall', ambient: COLD, fog: MURK, music: 'tower', group: '港邊', sees: ['icestore', 'quay', 'alley', 'ice.shell'] }),
  icestore: z('冰庫', -1, [14, -4, -80, 30, -.4, -64], { surface: 'ice', reverb: 'tunnel', ambient: COLD, fog: ['#101a20', .05], music: 'tower', group: '港邊', hidden: true, sees: ['icefactory', 'icetunnel'] }),
  icetunnel: z('運冰隧道', -1, [[-7, -4, -69.2, 14, -.6, -66.8], [-6.2, -4, -69.2, -3.8, -.6, -56]], { surface: 'wet', reverb: 'tunnel', ambient: DARK, fog: MURK, music: 'tower', group: '港邊', hidden: true, sees: ['icestore', 'basement'] }),
  harboroffice: z('港務小屋', 0, [-20, 0, -70, -12, 3.4, -64], { surface: 'wood', reverb: 'room', ambient: WARM, fog: IN, music: 'arrival', group: '港邊', sees: ['quay', 'ice.shell', 'alley'] }),
  'ice.shell': z('製冰廠外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),

  /* —— 海燕旅社 —— */
  hotel1: z('海燕旅社．門廳', 0, [21, 0, -27, 35, 3.5, -7], { surface: 'checker', reverb: 'room', ambient: WARM, fog: IN, music: 'berth', group: '海燕旅社', sees: ['street', 'hotel2', 'hotel.shell', 'linklane', 'police.shell', 'cafe.shell'] }),
  hotel2: z('海燕旅社．二樓', 1, [27, 3.5, -27, 35, 7, -7], { surface: 'carpet', reverb: 'room', ambient: DIM, fog: IN, music: 'berth', group: '海燕旅社', sees: ['hotel1', 'room203', 'linklane', 'hotel.shell', 'hotelroof', 'street', 'parking'] }),
  room203: z('203 號房', 1, [21, 3.5, -22.5, 27, 7, -7], { surface: 'planks', reverb: 'room', ambient: DIM, fog: IN, music: 'berth', group: '海燕旅社', sees: ['hotel2', 'eastlane', 'theatre.shell', 'hotel.shell', 'street', 'booth', 'roof'] }),
  hotelroof: z('旅社屋頂', 2, [21, 7, -27, 35, 12, -7], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '海燕旅社', sees: ['eastlane', 'theatre.shell', 'hotel.shell', 'street', 'booth', 'roof', 'linklane', 'parking', 'police.shell', 'cafe.shell', 'hotel2', 'alley', 'gao.shell', 'plaza'] }),
  'hotel.shell': z('海燕旅社外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),

  /* —— 街南 —— */
  cafe: z('藍月咖啡酒館', 0, [-10, 0, 7, 6, 3.6, 19], { surface: 'parquet', reverb: 'room', ambient: WARM, fog: IN, music: 'express', group: '藍月', sees: ['street', 'cafe.shell', 'theatre.shell', 'plaza', 'agency'] }),
  agency: z('偵探事務所', 1, [[-12, 0, 7, -10, 7.2, 19], [-10, 3.6, 7, 6, 7.2, 19]], { surface: 'planks', reverb: 'room', ambient: WARM, fog: IN, music: 'berth', group: '藍月', sees: ['street', 'cafe.shell', 'theatre.shell', 'plaza', 'cafe'] }),
  'cafe.shell': z('藍月外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),
  police: z('霧港分局', 0, [14, 0, 7, 30, 3.6, 21], { surface: 'tile', reverb: 'tile', ambient: ['#7d8a86', '#23231f', .36], fog: IN, music: 'credits', group: '霧港分局', sees: ['street', 'police.shell', 'plaza', 'hotel.shell', 'theatre.shell'] }),
  'police.shell': z('分局外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),

  /* —— 住家 —— */
  gaogarden: z('高公館前院', 0, [[34, -.5, 7, 50, 10, 11], [34, -.5, 23, 50, 10, 27]], { indoor: false, surface: 'wet', reverb: 'street', ambient: NIGHT, fog: RAINFOG, group: '高公館', sees: ['street', 'gao.shell', 'gao1', 'plaza', 'parking', 'police.shell', 'hotel.shell', 'gao2'] }),
  gao1: z('高公館．一樓', 0, [34, 0, 11, 50, 3.4, 23], { surface: 'parquet', reverb: 'room', ambient: WARM, fog: IN, music: 'berth', group: '高公館', sees: ['gaogarden', 'gao2', 'gao.shell', 'street'] }),
  gao2: z('高公館．二樓', 1, [34, 3.4, 11, 50, 7, 23], { surface: 'carpet', reverb: 'room', ambient: DIM, fog: IN, music: 'berth', group: '高公館', sees: ['gao1', 'gaogarden', 'gao.shell', 'street', 'parking'] }),
  'gao.shell': z('高公館外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),
  flat: z('月白的公寓', 1, [[-34, 0, -21, -18, 3.7, -7], [-34, 3.7, -21, -18, 7.3, -7]], { surface: 'planks', reverb: 'room', ambient: DIM, fog: IN, music: 'dressing', group: '住家', sees: ['street', 'flat.shell', 'westlane', 'theatre.shell', 'cafe.shell'] }),
  'flat.shell': z('公寓外觀', 0, [-200, -200, -200, -199, -199, -199], { indoor: false }),
};
for (const [id, d] of Object.entries(ZONES)) d.id = id;

/* 跨區開口。at 為門洞底部中心；axis 為牆的走向（'x'＝牆沿東西向、門朝南北；'z'＝牆沿南北向）；own＝負責做門的模組。
   其他模組只需要在同一位置留相同大小的洞（或不蓋牆）。 */
export const PORTALS = {
  front: { at: [0, 0, -7], w: 2.6, h: 2.5, axis: 'x', own: 'theatre-front', note: '戲院正門（雙開玻璃門）' },
  lobbyCorrW: { at: [-12.5, 0, -19], w: 1.1, h: 2.2, axis: 'x', own: 'theatre-hall' },
  lobbyHall: { at: [0, 0, -19], w: 2.2, h: 2.5, axis: 'x', own: 'theatre-hall', note: '觀眾席正門（雙開皮面門）' },
  lobbyCorrE: { at: [12.5, 0, -19], w: 1.1, h: 2.2, axis: 'x', own: 'theatre-hall' },
  boothCat: { at: [12.5, 4.5, -19], w: .9, h: 2, axis: 'x', own: 'theatre-hall', note: '放映間東端通往貓道的小鐵門，沒鎖。月白走的路。' },
  boothPorts: { at: [2, 5.7, -19], w: 5, h: .7, axis: 'x', own: 'theatre-front', note: '放映口與窺視窗：booth 南北牆開口，hall 端同位置開洞（x -0.5..4.5, y 5.7..6.4）' },
  corrWStage: { at: [-12.5, 0, -39], w: 1.1, h: 2.2, axis: 'x', own: 'theatre-hall' },
  corrEStage: { at: [12.5, 0, -39], w: 1.1, h: 2.2, axis: 'x', own: 'theatre-hall', note: '後台入口：貴賓票打孔機（票孔吻合才開）；從舞台側可直接推開' },
  corrELane: { at: [14, 0, -33], w: 1, h: 2.1, axis: 'z', own: 'theatre-hall', note: '東側門。江曼妮由此送蛋糕進來。' },
  stageBackW: { at: [-9, 0, -47], w: 1.2, h: 2.2, axis: 'x', own: 'theatre-hall' },
  stageBackE: { at: [9, 0, -47], w: 1.2, h: 2.2, axis: 'x', own: 'theatre-hall' },
  trapdoor: { at: [3, 0, -42], w: 1.2, h: 0, axis: 'floor', own: 'theatre-hall', note: '舞台活板門 1.2×1.2，梯子通 understage（y -4）' },
  dressing: { at: [-10, 0, -49.5], w: .95, h: 2.1, axis: 'x', own: 'theatre-back' },
  script: { at: [-2.5, 0, -49.5], w: .95, h: 2.1, axis: 'x', own: 'theatre-back' },
  props: { at: [3.5, 0, -49.5], w: 1.3, h: 2.2, axis: 'x', own: 'theatre-back' },
  backdoor: { at: [12, 0, -56], w: 1, h: 2.1, axis: 'x', own: 'theatre-back', note: '後門通後巷；外側鎖著，內側可開' },
  understageW: { at: [-4, -4, -47], w: 1.1, h: 2.1, axis: 'x', own: 'theatre-back' },
  understageE: { at: [12, -4, -47], w: 1.1, h: 2.1, axis: 'x', own: 'theatre-back' },
  wardrobe: { at: [-14, 0, -53.5], w: .9, h: 1.9, axis: 'z', own: 'theatre-back', note: '衣櫃背板暗門' },
  passageOld: { at: [-18, 0, -53.5], w: 1, h: 2.1, axis: 'z', own: 'oldwing' },
  tunnelB: { at: [-14, -4, -52], w: 1.2, h: 2, axis: 'z', own: 'theatre-back', note: '堆著布景板的矮洞' },
  hatchOld: { at: [-25, 0, -52], w: 1.1, h: 0, axis: 'floor', own: 'oldwing', note: '舊館前廳地毯下的活板門 1.1×1.1，梯子通 tunnelB' },
  icetunnel: { at: [-5, -4, -56], w: 1.2, h: 2.1, axis: 'x', own: 'theatre-back' },
  oldboard: { at: [-25, 0, -56], w: 1.4, h: 2.2, axis: 'x', own: 'oldwing', note: '舊館封死的正門，釘著木板；用撬棍可拆' },
  footbridge: { at: [-16, 9.5, -44], w: 1.2, h: 0, axis: 'floor', own: 'oldwing', note: '戲院屋頂 (-14) ↔ 露台 (-18) 的鐵橋，缺一段，要鋪木板' },
  roofHatch: { at: [13.35, 9.5, -30.5], w: 1.2, h: 2, axis: 'x', own: 'theatre-hall', note: '貓道樓梯頂的小屋門' },
  laneLadder: { at: [-14.3, 0, -30], w: .5, h: 9.5, axis: 'z', own: 'theatre-hall', note: '西巷消防梯，底部離地 1.7，需墊高' },
  hotelFront: { at: [28, 0, -7], w: 1.6, h: 2.3, axis: 'x', own: 'hotel' },
  hotelBack: { at: [23, 0, -27], w: 1, h: 2.1, axis: 'x', own: 'hotel' },
  hotelFire: { at: [30, 3.6, -27], w: .95, h: 2.1, axis: 'x', own: 'hotel', note: '二樓走廊盡頭通消防梯' },
  cafeFront: { at: [0, 0, 7], w: 1.6, h: 2.3, axis: 'x', own: 'blue-moon' },
  agencyFront: { at: [-11, 0, 7], w: .95, h: 2.2, axis: 'x', own: 'blue-moon' },
  policeFront: { at: [22, 0, 7], w: 1.8, h: 2.4, axis: 'x', own: 'police' },
  policeBack: { at: [30, 0, 18], w: .95, h: 2.1, axis: 'z', own: 'police' },
  gaoGate: { at: [42, 0, 7], w: 1.8, h: 1.8, axis: 'x', own: 'homes' },
  gaoFront: { at: [42, 0, 11], w: 1.1, h: 2.2, axis: 'x', own: 'homes' },
  gaoBack: { at: [47, 0, 23], w: .95, h: 2.1, axis: 'x', own: 'homes', note: '廚房後門' },
  gaoSide: { at: [34, 0, 25], w: 1.2, h: 1.6, axis: 'z', own: 'homes', note: '後院側門，通 plaza 東側巷 x30–34' },
  flatFront: { at: [-20, 0, -7], w: 1, h: 2.2, axis: 'x', own: 'homes' },
  iceQuay: { at: [14, 0, -67], w: 2.4, h: 2.8, axis: 'z', own: 'harbor' },
  iceAlley: { at: [26, 0, -62], w: 1.1, h: 2.1, axis: 'x', own: 'harbor' },
  iceStoreTunnel: { at: [14, -4, -68], w: 1.6, h: 2.2, axis: 'z', own: 'harbor' },
  harborDoor: { at: [-16, 0, -64], w: .95, h: 2.1, axis: 'x', own: 'harbor' },
};

/* NPC 站位與導航節點：[x, y, z, 面向 yaw(弧度，0=北 −z、π=南), zone]。各區模組必須把自己區內的 ANCHORS 用 zone.nav 連起來（節點由 main 事先登記，不要重複登記）。 */
const PI = Math.PI;
export const ANCHORS = {
  /* 跨區節點（門口中點） */
  'p.front': [0, 0, -7, 0, 'street'], 'p.lobbyCorrW': [-12.5, 0, -19, 0, 'lobby'], 'p.lobbyHall': [0, 0, -19, 0, 'lobby'], 'p.lobbyCorrE': [12.5, 0, -19, 0, 'lobby'], 'p.boothCat': [12.5, 4.5, -19, 0, 'booth'],
  'p.corrWStage': [-12.5, 0, -39, 0, 'stage'], 'p.corrEStage': [12.5, 0, -39, 0, 'stage'], 'p.corrELane': [14, 0, -33, 0, 'eastlane'], 'p.stageBackW': [-9, 0, -47, 0, 'stage'], 'p.stageBackE': [9, 0, -47, 0, 'stage'],
  'p.dressing': [-10, 0, -49.5, 0, 'backstage'], 'p.script': [-2.5, 0, -49.5, 0, 'backstage'], 'p.props': [3.5, 0, -49.5, 0, 'backstage'], 'p.backdoor': [12, 0, -56, 0, 'alley'], 'p.passageOld': [-18, 0, -53.5, 0, 'oldhall'], 'p.wardrobe': [-14, 0, -53.5, 0, 'dressing'],
  'p.hotelFront': [28, 0, -7, 0, 'street'], 'p.hotelBack': [23, 0, -27, 0, 'linklane'], 'p.cafeFront': [0, 0, 7, 0, 'street'], 'p.agencyFront': [-11, 0, 7, 0, 'street'], 'p.policeFront': [22, 0, 7, 0, 'street'], 'p.gaoGate': [42, 0, 7, 0, 'street'], 'p.gaoFront': [42, 0, 11, 0, 'gaogarden'], 'p.flatFront': [-20, 0, -7, 0, 'street'], 'p.iceQuay': [14, 0, -67, 0, 'quay'], 'p.harborDoor': [-16, 0, -64, 0, 'quay'],
  /* 戲院 */
  'lobby.center': [0, 0, -13, PI, 'lobby'], 'lobby.ticket': [-5.6, 0, -10, PI / 2, 'lobby'], 'lobby.phone': [9.2, 0, -15.6, -PI / 2, 'lobby'], 'lobby.pillar': [5.6, 0, -11, PI * .75, 'lobby'], 'lobby.stairW': [-12.7, 0, -15.4, PI, 'lobby'], 'lobby.stairE': [12.7, 0, -15.4, PI, 'lobby'],
  'foyer.stairW': [-12.7, 4.5, -7.8, 0, 'foyer'], 'foyer.stairE': [12.7, 4.5, -7.8, 0, 'foyer'], 'foyer.sofa': [-7.4, 4.5, -9.4, PI / 2, 'foyer'], 'foyer.sofa2': [-6.2, 4.5, -9.2, -PI / 2, 'foyer'], 'foyer.office': [-5.5, 4.5, -13.4, 0, 'foyer'], 'foyer.booth': [1, 4.5, -13.4, 0, 'foyer'], 'foyer.cctv': [-10, 4.5, -13.4, 0, 'foyer'],
  'office.desk': [-5.2, 4.5, -17.4, PI, 'office'], 'office.window': [-6.9, 4.5, -16, PI / 2, 'office'], 'cctv.chair': [-11, 4.5, -17, 0, 'cctv'],
  'booth.projector': [1.5, 4.5, -16.4, 0, 'booth'], 'booth.window': [13, 4.5, -16.5, -PI / 2, 'booth'], 'booth.locker': [11.4, 4.5, -15.6, PI, 'booth'], 'booth.table': [9.4, 4.5, -17.4, 0, 'booth'],
  'hall.aisle': [0, -.3, -26, 0, 'hall'], 'hall.front': [0, -.9, -36.6, 0, 'hall'], 'hall.b07': [3.6, -.75, -34.4, 0, 'hall'], 'hall.last': [-5, -.05, -20.6, 0, 'hall'],
  'corrW.mid': [-12.5, 0, -29, 0, 'corrW'], 'corrE.mid': [12.5, 0, -29, 0, 'corrE'], 'corrE.door': [12.9, 0, -33, 0, 'corrE'], 'cat.mid': [12.2, 4.5, -33, 0, 'catwalk'], 'cat.gallery': [12.2, 4.5, -45, 0, 'catwalk'],
  'stage.center': [0, 0, -42.5, PI, 'stage'], 'stage.recorder': [-10.4, 0, -42, -PI / 2, 'stage'], 'stage.edge': [-3, 0, -39.8, PI, 'stage'], 'stage.wingE': [10.6, 0, -42, PI / 2, 'stage'], 'stage.stairTop': [-13.4, 4.5, -45.9, 0, 'stage'], 'stage.stairFoot': [-13.4, 0, -39.9, 0, 'stage'],
  'back.west': [-10, 0, -48.2, 0, 'backstage'], 'back.mid': [0, 0, -48.2, 0, 'backstage'], 'back.east': [9, 0, -48.2, 0, 'backstage'], 'back.vest': [12, 0, -53, 0, 'backstage'], 'back.stairFoot': [8, -4, -55.4, 0, 'backstage'],
  'dressing.mirror': [-7.6, 0, -53, -PI / 2, 'dressing'], 'dressing.center': [-10, 0, -52.6, 0, 'dressing'], 'dressing.wardrobe': [-12.6, 0, -53.5, PI / 2, 'dressing'], 'script.desk': [-2.6, 0, -53.6, 0, 'script'], 'props.table': [3.4, 0, -52, 0, 'props'], 'electric.panel': [12.6, -4, -52, -PI / 2, 'electric'],
  'old.center': [-25, 0, -48.6, 0, 'oldhall'], 'old.stair': [-30.8, 0, -43, 0, 'oldhall'], 'mirror.center': [-25, 4.7, -49, 0, 'mirrorhall'], 'tower.window': [-27, 9.5, -54.4, 0, 'tower'], 'tower.projector': [-29.4, 9.5, -49, PI / 2, 'tower'], 'tower.stair': [-23.2, 9.5, -45, 0, 'tower'], 'terrace.rail': [-19, 9.5, -51, -PI / 2, 'terrace'],
  /* 街區 */
  'street.theatre': [0, 0, -5.4, PI, 'street'], 'street.marquee': [4.6, 0, -5.4, PI, 'street'], 'street.west': [-20, 0, -5.6, 0, 'street'], 'street.crossN': [0, 0, -4.4, PI, 'street'], 'street.crossS': [0, 0, 5.4, 0, 'street'], 'street.east': [17.5, 0, -5.6, 0, 'street'], 'street.hotel': [28, 0, -5.6, 0, 'street'], 'street.police': [22, 0, 5.6, PI, 'street'], 'street.gao': [42, 0, 5.6, PI, 'street'], 'street.lot': [41, 0, -5.8, 0, 'street'], 'street.agency': [-11, 0, 5.6, PI, 'street'],
  'elane.south': [16, 0, -9, 0, 'eastlane'], 'elane.fig': [15.2, 0, -33, 0, 'eastlane'], 'elane.north': [17.5, 0, -54, 0, 'eastlane'], 'elane.link': [19, 0, -28.5, 0, 'eastlane'], 'link.mid': [28, 0, -28.5, -PI / 2, 'linklane'], 'lot.gate': [41, 0, -9, 0, 'parking'], 'lot.car': [46, 0, -17.4, -PI / 2, 'parking'], 'alley.back': [12, 0, -58, PI, 'alley'], 'alley.mid': [-5, 0, -59, 0, 'alley'], 'alley.ice': [17, 0, -59, 0, 'alley'],
  'quay.mid': [-8, 0, -67, 0, 'quay'], 'quay.pier': [-34, 0, -69, 0, 'quay'], 'quay.bench': [2, 0, -70, 0, 'quay'],
  /* 旅社 */
  'hotel.desk': [31.6, 0, -13, PI / 2, 'hotel1'], 'hotel.lobby': [27, 0, -11, 0, 'hotel1'], 'hotel.stair': [33.9, 0, -17, 0, 'hotel1'], 'hotel2.stair': [33.9, 3.6, -23.5, 0, 'hotel2'], 'hotel2.hall': [28.2, 3.6, -14, 0, 'hotel2'], '203.door': [26.2, 3.6, -14, 0, 'room203'], '203.window': [22, 3.6, -12, PI / 2, 'room203'], '203.bed': [23.4, 3.6, -16.4, 0, 'room203'], '201.bed': [32, 3.6, -10, 0, 'hotel2'], 'hroof.edge': [21.7, 7.2, -9, .5, 'hotelroof'], 'hroof.hut': [32, 7.2, -21, 0, 'hotelroof'],
  /* 街南 */
  'cafe.center': [-1, 0, 11, 0, 'cafe'], 'cafe.stage': [-7.6, 0, 16.6, -PI / 4, 'cafe'], 'cafe.bar': [3, 0, 12.4, -PI / 2, 'cafe'], 'cafe.barback': [4.9, 0, 12.4, PI / 2, 'cafe'], 'cafe.booth': [-7.4, 0, 9.4, PI, 'cafe'], 'agency.stair': [-11, 3.8, 15.4, 0, 'agency'], 'agency.desk': [-2, 3.8, 11, 0, 'agency'],
  'police.desk': [22, 0, 13.4, 0, 'police'], 'police.front': [22, 0, 9.4, PI, 'police'], 'police.files': [27, 0, 17, -PI / 2, 'police'],
  'gao.garden': [42, 0, 9, PI, 'gaogarden'], 'gao.living': [40, 0, 15, 0, 'gao1'], 'gao.stair': [36, 0, 13, PI, 'gao1'], 'gao2.stair': [36, 3.5, 20, 0, 'gao2'], 'gao2.study': [45, 3.5, 15, 0, 'gao2'], 'gao2.bed': [45, 3.5, 20.6, 0, 'gao2'],
  'flat.stair': [-20, 3.8, -16, 0, 'flat'], 'flat.room': [-26, 3.8, -13, 0, 'flat'],
};
/* 樓梯配置（各模組照做，導航才接得上）：from 底端 → to 頂端踏面中心 */
export const STAIRS = {
  lobbyW: { from: [-12.7, 0, -14.4], to: [-12.7, 4.5, -8.4], width: 2.2 }, lobbyE: { from: [12.7, 0, -14.4], to: [12.7, 4.5, -8.4], width: 2.2 },
  stageGallery: { from: [-13.4, 0, -40.2], to: [-13.4, 4.5, -45.7], width: 1 }, roof: { from: [13.35, 4.5, -24], to: [13.35, 9.5, -30.3], width: 1.1 },
  backstage: { from: [8, -4, -54.9], to: [8, 0, -49.9], width: 1.5 }, old1: { from: [-30.8, 0, -43.5], to: [-30.8, 4.7, -50], width: 1.4 }, old2: { from: [-29, 4.7, -43.2], to: [-22.6, 9.5, -43.2], width: 1.2 },
  hotel: { from: [33.9, 0, -17.6], to: [33.9, 3.6, -22.8], width: 1.3 }, agency: { from: [-11, 0, 8.4], to: [-11, 3.8, 14.4], width: 1.4 }, gao: { from: [36, 0, 13.6], to: [36, 3.5, 19], width: 1.4 }, flat: { from: [-20, 0, -8.6], to: [-20, 3.8, -14.6], width: 1.3 }, ice: { from: [28, -4, -78], to: [22, 0, -78], width: 1.6 },
};
/* 關鍵機位：趙子衡照片的比對 */
export const PHOTO = {
  figure: [15.2, 0, -33],                // 照片裡的人
  boothWindow: [14, 6.3, -16.5],         // 亮著的放映間東窗
  camera: [21.45, 8.8, -9],              // 真正的機位：旅社屋頂西緣（眼高）
  aim: [16.2, 1.6, -30],                 // 鏡頭中心
  fov: 50, claimed: [21.6, 5.2, -12],    // 趙子衡聲稱的 203 窗口
  awning: { x: [17, 21], z: [-30, -8], y: [2.9, 3.5] },   // 雨棚：西緣 2.9、貼牆處 3.5
  time: 22 * 3600 + 60,
};
export const DAY = { car: [48, 0, -20], pier: [-36, 0, -71] };
