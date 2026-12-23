// 今晚每個人的行程、閒話與旁聽得到的對話。時間為「當日秒數」，過午夜繼續累加（00:30 ＝ 24:30）。
// 條目：{ t, at 錨點, act 正在做的事, pose, hold, yaw, mood, coat, run, when(f) 旗標條件, lines 自言自語 }。
// 同一時刻有多條成立時，取陣列中最後一條；at 為 null 表示已經不在霧港。

const h = (H, M = 0) => (H * 60 + M) * 60;
const e = (t, at, act, pose = 'stand', o = {}) => ({ t, at, act, pose, ...o });
/** 巡邏：把一段時間平均分給幾個站點 */
const patrol = (t0, t1, act, stops, o = {}) => stops.map((at, i) => e(t0 + (t1 - t0) * i / stops.length, at, act, i % 2 ? 'look' : 'stand', o));
const solved = f => f('solvedPublic') || f('solvedPrivate'), over = f => f('ended') && solved(f), lost = f => f('ended') && !solved(f);
/** 被指錯又沒有收回的人，清晨坐在分局的長椅上 */
const held = id => e(0, 'police.bench', '在分局的長椅上', 'sit', { mood: 'sad', when: f => lost(f) && f('accused') === id });

export const SCHEDULE = {
  gao: [
    e(0, 'foyer.sofa', '在休息廊和人談事情', 'sitdrink', { mood: 'smug' }),
    e(h(22, 23), 'office.desk', '在經理室打電話', 'sitphone', { mood: 'tense', lines: ['喂。是我。……沒有，沒有出事。明天照常。', '八百張票，退一張虧兩張。', '刮一下而已，沒完沒了。'] }),
    e(h(22, 38), 'office.desk', '在經理室看帳', 'desk', { mood: 'tense', lines: ['……燈光費，花籃，香檳。香檳還要另外算。', '晚一分鐘，就是一分鐘的錢。'] }),
    e(h(22, 56), 'office.window', '站在經理室窗邊', 'smoke', { mood: 'away', lines: ['雨怎麼還不停。', '……誰在下面？'] }),
    e(h(23, 10), 'lobby.center', '在大廳應付客人', 'stand', { mood: 'smug', lines: ['各位放心，片子只是晚一點。', '慢走，慢走。改天一定補請。'] }),
    e(h(23, 30), 'lobby.pillar', '在大廳抽菸', 'smoke', { mood: 'tense', lines: ['市府那邊，我會自己打電話。', '……還在找。一個女人能走到哪裡去。'] }),
    e(h(23, 50), 'gao.living', '在家裡', 'stand', { mood: 'tired', lines: ['這棟房子，晚上怎麼這麼響。', '門……有鎖。好。'] }),
    e(h(24, 32), 'gao2.study', '在書房', 'desk', { mood: 'tense', lines: ['先放這裡。明天再說。', '六年了。就六年。'] }),
    e(h(25, 12), 'gao.living', '在客廳等電話', 'phone', { mood: 'tense', lines: ['對，頭等艙。一位。', '不用叫醒我，我不會睡。'] }),
    e(h(25, 30), 'office.desk', '回到經理室', 'desk', { mood: 'tired', lines: ['天一亮就都過去了。', '……咖啡涼了。'] }),
    e(h(26, 40), 'office.window', '站在經理室窗邊', 'window', { mood: 'away', lines: ['那扇窗，怎麼一直亮著。', '霧要散了嗎。'] }),
    e(h(27, 5), 'office.desk', '在經理室收東西', 'write', { mood: 'tired', lines: ['簽名，簽名，又是簽名。'] }),
    e(h(27, 30), 'gao2.bed', '在臥室收行李', 'work', { mood: 'tense', lines: ['護照，外套，鑰匙。', '兩件襯衫就夠了。那邊熱。'] }),
    e(h(28, 30), 'gao2.study', '在書房', 'desk', { mood: 'tired', lines: ['……幾點了。'] }),
    e(h(29, 20), 'quay.pier', '在碼頭等船', 'smoke', { mood: 'away', lines: ['第一班。第一班就好。', '海還是一樣臭。'] }),
    e(0, 'quay.pier', '在碼頭等船', 'hold', { hold: 'suitcase', mood: 'away', when: f => f('gaoGone'), lines: ['第一班。第一班就好。'] }),
    e(0, 'police.files', '在分局做筆錄', 'sit', { mood: 'tired', when: over, lines: ['我的名字，怎麼寫？……你說呢。'] }),
    e(0, null, '', 'stand', { when: lost }),
  ],
  zhao: [
    e(0, 'foyer.sofa2', '在休息廊和人談事情', 'sitlean', { mood: 'tense' }),
    e(h(22, 23), 'lobby.pillar', '在大廳等著拍人', 'smoke', { mood: 'calm', lines: ['截稿還有三個多鐘頭。', '菸快沒了。', '今晚沒有散場，可惜。'] }),
    e(h(22, 55), '203.bed', '在 203 看印樣', 'sitread', { mood: 'tense', lines: ['別看錶，看顏色。', '右邊清楚就好。……清楚就好。'] }),
    e(h(23, 28), '203.window', '在 203 的窗邊', 'smoke', { mood: 'away', lines: ['隔壁又在吵了。', '沒有月亮，也好。'] }),
    e(h(23, 50), 'cafe.booth', '在藍月喝悶酒', 'sitdrink', { mood: 'tired', lines: ['標題……「星空之下」。太文了。', '再一杯。記帳。'] }),
    e(h(24, 40), 'cafe.booth', '在藍月寫稿', 'write', { mood: 'tense', lines: ['「潛逃」。……還是「離去」好了。', '這支筆漏水。'] }),
    e(h(25, 32), 'hroof.edge', '站在旅社屋頂', 'smoke', { mood: 'away', lines: ['這裡什麼都看得到。', '風停了。剛才沒有風就好了。'] }),
    e(h(26, 10), '203.bed', '在 203 坐著', 'sitlean', { mood: 'tired', lines: ['睡不著，睡不著。', '她六歲了。', '天亮就見報了。'] }),
    e(h(24), 'cafe.booth', '在藍月重寫稿子', 'write', { mood: 'calm', when: f => f('zhaoBroke') && !f('ended'), lines: ['時間。地點。價錢。', '……這次寫真的。'] }),
    e(0, 'street.marquee', '在戲院門口拍照', 'camera', { mood: 'calm', when: over, lines: ['別動，雲就要開了。'] }),
    held('zhao'),
  ],
  ye: [
    e(0, 'script.desk', '在場記室對表', 'write', { mood: 'tense', lines: ['第六場，第三條。……第七場。', '燈，提早兩秒。', '白膠又用完了。'] }),
    e(h(22, 50), 'script.desk', '在場記室', 'desk', { mood: 'away', lines: ['二十二點十分。……不對。', '少了一個呼吸。'] }),
    e(h(23, 15), 'stage.edge', '在台前核對走位', 'read', { yaw: -.84, mood: 'calm', lines: ['從這裡到側門，二十一步。', '她站在這裡的話，光會太硬。'] }),
    e(h(23, 52), 'stage.edge', '站在台前', 'arms', { yaw: -.84, mood: 'sad', lines: ['八百個位子。', '……沒有人喊停。'] }),
    e(h(24, 22), 'cafe.bar', '在藍月吧台', 'sitdrink', { mood: 'tired', lines: ['這首歌快了半拍。', '不用糖，謝謝。'] }),
    e(h(25, 30), 'dressing.center', '在女主角化妝間', 'arms', { mood: 'sad', lines: ['燈還熱著。', '花要換水了。'] }),
    e(h(26, 30), 'script.desk', '在場記室', 'write', { mood: 'tired', lines: ['潮水表……五點五十二分。', '名單。每一個名字都要對。'] }),
    e(h(28, 40), 'dressing.mirror', '在化妝鏡前', 'look', { mood: 'sad', lines: ['妳看，一夜沒睡就是這樣。'] }),
    e(0, 'tower.stair', '在北塔', 'stand', { mood: 'warm', when: f => f('yeInvited') && !f('ended'), lines: ['樓梯是二十四階。以前是二十五。'] }),
    e(0, 'tower.projector', '在北塔看著放映機', 'work', { mood: 'warm', when: f => f('watchedFilm8') && !f('ended'), lines: ['快門有一點慢。慢得剛剛好。'] }),
    e(0, 'quay.mid', '在碼頭看景', 'camera', { mood: 'smile', when: over, lines: ['再等一下。等海變白。'] }),
    held('ye'),
  ],
  lu: [
    e(0, 'stage.recorder', '在側台收線', 'work', { mood: 'afraid', lines: ['先把線收一收……先收線。', '不要纏在一起，拜託。'] }),
    e(h(23), 'back.vest', '在後門邊透氣', 'arms', { mood: 'tense', lines: ['雨聲好大，什麼都聽不見。', '……誰？沒有人。'] }),
    e(h(23, 20), 'hall.front', '在台前檢查腳燈', 'work', { mood: 'tense', lines: ['第三顆又燒了。', '這裡以前掉過一只耳環，找了三天。'] }),
    e(h(23, 42), 'hall.last', '在觀眾席撿節目單', 'read', { mood: 'sad', lines: ['掉了一地。都還是新的。', '一只手套，一支傘。明天會有人來找吧。'] }),
    e(h(24), 'booth.projector', '在放映間擦機器', 'work', { mood: 'calm', lines: ['乖，明天就有片子放了。', '碳棒剩兩根。', '六卷都好好的。……就六卷。'] }),
    e(h(25, 10), 'booth.table', '在放映間捲片', 'desk', { mood: 'tired', lines: ['手不要抖。片子會痛。'] }),
    e(h(26), 'stage.recorder', '在側台坐著', 'sit', { mood: 'sad', lines: ['喇叭還有一點熱。', '她說沒關係的。'] }),
    e(h(27, 30), 'booth.projector', '在放映間擦機器', 'work', { mood: 'tired', lines: ['擦亮一點。說不定明天用得到。'] }),
    e(0, 'booth.projector', '在放映間', 'work', { mood: 'warm', when: over, lines: ['這一卷，我要自己放。'] }),
    held('lu'),
  ],
  shen: [
    e(0, 'tower.window', '在塔窗邊', 'window', { mood: 'sad', lines: ['那邊的燈，還沒有關。', '樓下終於安靜了。'] }),
    e(h(22, 48), 'tower.projector', '在舊放映機旁', 'work', { mood: 'calm', lines: ['你也很久沒有工作了吧。', '……鴿子都睡得比我早。'] }),
    e(h(23, 25), 'tower.window', '在塔窗邊', 'read', { mood: 'calm', lines: ['第七場，她回頭。為什麼回頭？', '這句還是改掉好。'] }),
    e(h(24, 5), 'tower.projector', '在舊放映機旁', 'arms', { mood: 'sad', lines: ['二十五階。小時候數過。'] }),
    e(h(24, 40), 'tower.window', '在塔窗邊', 'window', { mood: 'calm', lines: ['港口的燈又少了一盞。', '晴應該還在對時間表。'] }),
    e(h(26, 10), 'tower.stair', '在樓梯口聽動靜', 'look', { mood: 'tense', lines: ['……是風。'] }),
    e(h(26, 30), 'tower.window', '在塔窗邊', 'drink', { mood: 'tired', hold: 'cup', lines: ['水涼了。涼了也好喝。', '雨小一點了。'] }),
    e(h(28, 20), 'tower.projector', '在舊放映機旁', 'work', { mood: 'calm', lines: ['再等一下，就有觀眾了。'] }),
    e(h(29, 15), 'terrace.rail', '在露台看天色', 'rail', { mood: 'calm', when: f => f('shenFound'), lines: ['海會先變白。', '聞到了嗎？煤煙的味道。船要來了。'] }),
    e(0, 'tower.window', '在塔窗邊', 'stand', { mood: 'warm', when: f => (f('yeInvited') || f('watchedFilm8')) && !f('ended'), lines: ['樓下有腳步聲。二十一步。'] }),
    e(0, 'quay.bench', '在碼頭長椅上', 'sit', { mood: 'smile', when: over, lines: ['我們走路回家吧。'] }),
  ],
  man: [
    e(0, 'cafe.barback', '在吧台後面倒水', 'drink', { mood: 'calm', lines: ['喉嚨有一點緊。'] }),
    e(h(22, 19), 'cafe.stage', '在台上唱歌', 'sing', { mood: 'calm' }),
    e(h(22, 50), 'cafe.bar', '在吧台休息', 'sitdrink', { mood: 'warm', lines: ['今晚的客人都不想回家。', '誰點的歌？點給誰的？'] }),
    e(h(23, 6), 'cafe.stage', '在台上唱歌', 'sing', { mood: 'calm' }),
    e(h(23, 34), 'street.crossS', '在門口抽菸', 'smoke', { coat: true, mood: 'away', lines: ['抽完這根就回去。', '好冷。早知道不要逞強。'] }),
    e(h(23, 49), 'cafe.stage', '在台上唱歌', 'sing', { mood: 'calm' }),
    e(h(24, 29), 'cafe.barback', '在吧台後面', 'hold', { hold: 'cup', mood: 'warm', lines: ['慢慢喝，外面還在下。'] }),
    e(h(24, 46), 'cafe.stage', '在台上唱歌', 'sing', { mood: 'sad' }),
    e(h(25, 30), '201.bed', '在旅社房間裡', 'sitlean', { mood: 'tired', lines: ['媽，我今天唱了十一首。', '腳好痛。這雙鞋一定是仇人做的。'] }),
    e(h(26, 40), '201.bed', '在旅社房間裡', 'sitread', { hold: 'letter', mood: 'sad', lines: ['字還是這麼醜。……我也很想妳啊。'] }),
    e(0, 'cafe.center', '在藍月', 'stand', { mood: 'smile', when: over, lines: ['早安。今天的第一首，要點什麼？'] }),
    held('man'),
  ],
  zhou: [
    e(0, 'police.desk', '在值班台寫日誌', 'write', { mood: 'calm', lines: ['案由……空白。空白也是一種寫法。', '雨聲太大，寫錯兩個字。'] }),
    e(h(22, 45), 'police.desk', '在值班台喝茶', 'sitdrink', { mood: 'tired', lines: ['還剩半壺。', '老了，茶也淡了。'] }),
    e(h(23, 20), 'police.desk', '在值班台寫日誌', 'write', { mood: 'calm', lines: ['首映，暫停。人，未尋獲。報案人……不簽名。'] }),
    e(h(24, 10), 'police.desk', '在值班台看公文', 'sitread', { mood: 'tired', lines: ['又一份。都一九六八年了，還在用複寫紙。'] }),
    ...patrol(h(24, 30), h(25, 12), '在外面巡邏', ['street.police', 'street.east', 'elane.north', 'quay.bench', 'quay.mid', 'alley.ice', 'elane.link'], { hold: 'umbrella', mood: 'calm', lines: ['門窗，有鎖。', '無異狀。……算是吧。', '這裡的燈泡，報修三次了。'] }),
    e(h(25, 12), 'police.files', '把巡邏簿放回檔案室', 'stand', { mood: 'calm', lines: ['第二層，左邊。'] }),
    e(h(25, 20), 'police.desk', '在值班台寫日誌', 'write', { mood: 'calm', lines: ['一點十五分，巡邏完畢。', '門……我出去的時候，是這樣的嗎。'] }),
    e(h(26, 20), 'police.desk', '在值班台打盹', 'sit', { mood: 'tired', lines: ['……嗯？沒事。沒事。'] }),
    e(h(28), 'police.desk', '在值班台喝茶', 'sitdrink', { mood: 'tired', lines: ['快六點的時候，最容易有人想走。'] }),
    e(0, 'police.front', '在分局', 'stand', { mood: 'calm', when: f => f('solvedPublic') && f('ended'), lines: ['案由。這次有得寫了。'] }),
  ],
};

/** 旁聽得到的對話。who 都到了 at 才會開始；只有玩家在聽得見的距離內才有聲音。cut：發現有人在聽時的反應 */
export const TALKS = [
  { id: 'sofa', who: ['gao', 'zhao'], at: { gao: 'foyer.sofa', zhao: 'foyer.sofa2' }, from: 0, to: h(22, 23), keep: h(22, 27), range: 13, wary: 4.2,
    lines: [['gao', '茶是涼的，將就一下。'], ['zhao', '我不是來喝茶的，高先生。'], ['gao', '我知道。你是來發稿的。'], ['zhao', '報社等我到兩點。版面還空著。'], ['gao', '那就留大一點。人要清楚，時間也要清楚。', 1.2], ['zhao', '……時間。', 1.6], ['gao', '對，時間。你們做新聞的，不是最講究這個？'], ['zhao', '高先生，有些東西，拍進去就是拍進去了。', 1.4], ['gao', '報紙就那麼兩欄寬。'], ['zhao', '……', .8], ['gao', '你抽什麼牌子？明天換一種，換好一點的。'], ['zhao', '我抽習慣了。'], ['gao', '習慣都是可以改的。', 1.5], ['zhao', '我今晚沒有來過這裡。'], ['gao', '誰來過？']],
    cut: [['gao', '……那就先這樣。慢走。', .6], ['zhao', '我自己下去。']],
    note: '二樓休息廊，高啟明和一個掛著相機的男人坐在一起說話，聲音壓得很低。版面，還有時間。', src: '二樓休息廊' },
  { id: 'mic', who: ['ye', 'lu'], at: { ye: 'stage.edge', lu: 'hall.front' }, from: h(23, 20), to: h(23, 42), keep: h(23, 46), range: 15, wary: 3.4,
    lines: [['ye', '小陸。'], ['lu', '在！'], ['ye', '台上那支麥克風，今天是誰擦的？', 1], ['lu', '……沒有人擦。今天太忙了。', 1.2], ['ye', '嗯。', 1.8], ['lu', '葉姊，妳覺得……她現在會冷嗎？'], ['ye', '她穿了風衣。', 1.4], ['lu', '那就好。'], ['ye', '腳燈修好就去吃點東西。你從下午到現在，只喝了一瓶汽水。'], ['lu', '妳怎麼知道？'], ['ye', '瓶子放在第二排。我記下來了。']],
    cut: [['ye', '有人來了。', .5], ['lu', '……我去看腳燈。']],
    note: '舞台上那支麥克風，今天沒有人擦過。葉晴特地問了陸川。', src: '主舞台' },
  { id: 'bar', who: ['man', 'ye'], at: { man: 'cafe.barback', ye: 'cafe.bar' }, from: h(24, 29), to: h(24, 46), keep: h(24, 50), range: 10, wary: 0,
    lines: [['man', '熱的。先喝，不收妳錢。'], ['ye', '謝謝。', 1.2], ['man', '妳們戲院今天……有沒有人切蛋糕？'], ['ye', '什麼蛋糕？', 1], ['man', '沒有就算了，當我沒問。', 1.5], ['ye', '妳的第二場，慢了十分鐘。'], ['man', '妳連這個都知道？'], ['ye', '街上聽得見。', 1.2], ['man', '……妳們的人，回來了嗎？'], ['ye', '還沒有。'], ['man', '會回來的。唱歌的人跟演戲的人，都捨不得觀眾。']],
    note: '江曼妮問葉晴，戲院裡有沒有人切蛋糕。葉晴不知道有什麼蛋糕。', src: '藍月' },
];

/** 還不認識的時候，互動提示與字幕上的稱呼（依外表） */
export const STRANGER = { shen: '塔裡的女人', ye: '穿工作背心的女人', lu: '捲著袖子的年輕人', gao: '穿三件式西裝的男人', zhao: '掛著相機的男人', man: '穿寶藍晚裝的女人', zhou: '值班巡官', 'man+coat': '穿淺色風衣的女人' };
/** 各人不希望外人進去的地方：zone → 主人。ok(f) 成立時表示主人已經同意 */
export const PRIVATE = { office: { who: 'gao' }, cctv: { who: 'gao' }, gao1: { who: 'gao' }, gao2: { who: 'gao' }, gaogarden: { who: 'gao' }, room203: { who: 'zhao', ok: f => f('zhaoBroke') }, script: { who: 'ye', ok: f => f('yeBroke') }, dressing: { who: 'ye', ok: f => f('yeBroke') || f('dressingOpen') || f('called427') }, booth: { who: 'lu', ok: f => f('luDoor') || f('luBroke') }, police: { who: 'zhou', near: ['police.files', 6], ok: f => f('zhouTrust') }, hotel2: { who: 'man', near: ['201.bed', 3.6], ok: f => f('manBroke') } };
/** 被手電筒直照、發現東西不見、聽見有人在附近跑動時的反應 */
export const REACT = {
  torch: { gao: '把那個東西拿開。', zhao: '別照，底片會曝光。……習慣了。', ye: '燈壓低一點，謝謝。', lu: '好、好亮……', shen: '噓。外面看得見光。', man: '舞台燈都沒有妳這支亮。', zhou: '手電筒，照地上。' },
  missing: { gao: '……誰動過這裡？', zhao: '咦。剛剛還在這裡的。', ye: '位置不對。少了一樣。', lu: '奇怪，我明明放在這裡……', shen: '嗯？少了什麼。', man: '我的東西呢？', zhou: '抽屜……我沒有關好嗎。' },
  noise: { gao: '誰在跑？', zhao: '哇，趕火車啊。', ye: '……有人在跑。', lu: '誰、誰啊？', shen: '有人上來了。', man: '跳舞嗎？', zhou: '走廊不要跑。' },
};
