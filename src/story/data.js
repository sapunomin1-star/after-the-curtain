// 案件聖經：人物、證物、證詞、隨身物品、星票、真相時間線、指控表與結局。
// 所有 id 都以此檔為準。原版《雨幕之後》的人物、時間、物證與結局全部保留，新內容只往外延伸。
const T = (h, m, s = 0) => h * 3600 + m * 60 + s;

/* ───────── 人物 ───────── */
export const PEOPLE = {
  shen: { name: '沈月白', job: '女主角', age: 28, art: ['assets/cast.webp', [.5, .5, .5, .5]], color: '#e8d9c0', tag: '寫信委託妳的失蹤者。', look: '淺色風衣、珍珠髮夾、白色長裙' },
  ye: { name: '葉晴', job: '場記', age: 29, art: ['assets/cast.webp', [.5, 0, .5, .5]], color: '#8fae9f', tag: '名牌翻到背面，手上沾著白膠。', look: '工作背心、短髮、頸上掛著碼錶' },
  lu: { name: '陸川', job: '放映員', age: 24, art: ['assets/cast.webp', [0, .5, .5, .5]], color: '#7f8f9f', tag: '他說謝幕時，他就在側台。', look: '捲起袖子的襯衫、吊帶、滿手機油' },
  gao: { name: '高啟明', job: '製片人', age: 46, art: ['assets/cast.webp', [0, 0, .5, .5]], color: '#b8703c', tag: '一口咬定月白拿走第七卷。右手食指貼著膠布。', look: '三件式西裝、油頭、金錶' },
  zhao: { name: '趙子衡', job: '《霧港晚報》攝影記者', age: 34, art: ['assets/riders.webp', [.333, .5, .333, .5]], color: '#a08a5a', tag: '說他拍到了女主角逃走的那一刻。', look: '卡其風衣、胸前兩台相機、鬍碴' },
  man: { name: '江曼妮', job: '藍月歌手', age: 27, art: ['assets/riders.webp', [.333, 0, .333, .5]], color: '#4f6fa8', tag: '今晚的第二場遲了十分鐘才開唱。', look: '寶藍晚裝、椅背上搭著淺色風衣' },
  zhou: { name: '周維安', job: '值班巡官', age: 51, art: null, color: '#5d6b72', tag: '「沒有失主報案，就沒有案子。」', look: '深色警員制服、老花眼鏡、保溫壺' },
};
/** 可被指控的人 */
export const SUSPECTS = ['gao', 'shen', 'ye', 'lu', 'zhao', 'man'];

/* ───────── 證物 ─────────
   kind：物證｜文件｜影像｜聲音｜證詞｜勘查；key：結案關鍵；alt：另一條取得途徑（顯示在備忘與文件，不直接提示玩家）；t：與它有關的時刻 */
export const EVIDENCE = {
  /* —— 原版十九件 —— */
  letter: { name: '委託信', kind: '文件', src: '沈月白', t: T(21, 48), desc: '「如果今晚十點十分，妳聽見我說晚安，請別相信我的聲音。」', obs: '她預先知道今晚會出事。她要我等幕升起，再去找她。' },
  ticket: { name: '首映貴賓票', kind: '文件', src: '售票大廳．售票亭', desc: '正面是《潮汐以南》B 排 07 座，打著星形孔。背面用鋼筆註著「後台分機 427」。', obs: '星形孔的位置，和後台入口那台驗票機吻合。' },
  phone: { name: '後台通話', kind: '證詞', src: '分機 427', desc: '接電話的人認得月白請來的偵探，替妳打開了化妝間的門。', obs: '電話那頭的聲音壓得很低，像怕被誰聽見。' },
  poster: { name: '翹角的海報', kind: '物證', src: '售票大廳．電影海報', desc: '「導演　高啟明」幾個燙金字是另外貼上去的。底下還有一個名字。', obs: '被蓋住的第一個字，上半部是草字頭。' },
  mic: { name: '沒接線的麥克風', kind: '物證', src: '主舞台', desc: '台上的麥克風底端沒有接線，插孔裡積著一層灰。', obs: '那句晚安，不可能從這支麥克風傳出來。' },
  tape: { name: '重合的錄音', kind: '聲音', src: '主舞台．雙盤錄音機', t: T(22, 10), key: true, alt: '港務日誌＋沒有碎的杯子，也足以說明那是舊錄音', desc: '下午彩排和今晚的晚安，連兩聲汽笛與杯子摔碎的間隔都一模一樣。', obs: '兩盤帶子，同一段聲音。' },
  lu: { name: '陸川的證詞', kind: '證詞', src: '陸川', t: T(22, 10), desc: '「我在 22:10 播了彩排帶。她說，要拿回一個人的名字。」陸川交出了放映間的鑰匙。', obs: '九點五十分她拜託他的。也就是說，她早就打算離開舞台。' },
  mirror: { name: '鏡上反字', kind: '物證', src: '女主角化妝間．梳妝鏡', desc: '月白用透明唇膏寫下兩個反字。從鏡子的另一側讀，是「北塔」。', obs: '這座戲院沒有北塔。至少新的平面圖上沒有。' },
  box: { name: '片場照片', kind: '影像', src: '女主角化妝間．星形音樂盒', key: true, alt: '場記室的分鏡本、製冰廠的八厘米底片，都能證明誰在導演', desc: '葉晴站在攝影機後面指揮月白。背面寫著「阿晴喊開拍的那天。原版第七卷，白色三孔片盤。」', obs: '原版是白色三孔。這是她們自己記下來的。' },
  ye: { name: '封盒交接單', kind: '文件', src: '葉晴', t: T(21, 55), desc: '21:55，葉晴把有自己署名的原版交給陸川。封條一欄寫著「白色，跨縫簽名」。', obs: '她承認自己才是導演。交出去的盒子，封條是白的。' },
  plan: { name: '兩張戲院圖', kind: '文件', src: '女主角化妝間．旅行箱', desc: '新舊戲院的平面圖折在一起。舊圖上有幾條從新圖消失的通道。', obs: '其中一條，起點就在化妝間。' },
  print: { name: '紅封上的指紋', kind: '物證', src: '放映間．第七卷片盒', key: true, alt: '寄物櫃把手上的血跡、經理室的白封殘片', desc: '空盒的紅色封條上有半枚指印，三處特徵與高啟明吻合。', obs: '他碰過封條。但這還不能說明他拿走的是哪一卷。' },
  gao: { name: '高啟明改口', kind: '證詞', src: '高啟明', desc: '「好，我上過樓，也重新貼過封條。我寄存的是預告片，鐵灰色，沒一個孔。」', obs: '他改口的時候，先看了一眼自己的手指。' },
  film: { name: '走廊影格', kind: '影像', src: '放映間．剪接桌', t: T(22, 8), desc: '22:08 至 22:10，穿淺色風衣的人從化妝間走向「舊放映室」，手裡提著黑色六孔片盤。', obs: '十點零八分，月白人在戲院裡面，而且往舊館走。' },
  receipt: { name: '寄物單壓痕', kind: '文件', src: '放映間．收據副聯', t: T(22, 2), key: true, alt: '未裁切的底片同樣拍到了 22:01 他手上的片盤', desc: '22:02，高啟明寄存了一捲膠片。物品欄畫著白色三孔片盤，櫃號被塗掉了。', obs: '不是灰色，也不是無孔。' },
  map: { name: '暗道圖', kind: '勘查', src: '兩張戲院圖', desc: '兩張圖疊在一起，衣櫃後面有一條窄路直通北塔的舊放映室。', obs: '戲院的牆，比圖上厚了四公尺。' },
  shen: { name: '月白的口供', kind: '證詞', src: '北塔．沈月白', t: T(22, 6), key: true, alt: '走廊影格與黑色膠卷也能說明她做了什麼', desc: '「22:06，片盒上已經是紅封。我拿走裡面那卷，讓首映停下來，接著藏到了這裡。」', obs: '她拿走的，是已經被換過的那一卷。' },
  black: { name: '黑色六孔膠卷', kind: '物證', src: '北塔．皮箱', desc: '片尾打著「導演　高啟明」。黑色，六個孔。接縫旁夾著一張沖印單副聯，委印人高啟明。', obs: '這就是走廊影格裡，月白提著的那一盤。' },
  white: { name: '白色三孔膠卷', kind: '物證', src: '放映間．寄物櫃', key: true, alt: '若高啟明先一步移走，就在他的車廂裡；最後會被帶到碼頭', desc: '片頭刻著《潮汐以南》第七卷的編號。白色三孔，與片場照片背面的記載相符。', obs: '原版沒有消失。它一直被鎖在離放映機十步遠的地方。' },

  /* —— 新線索 —— */
  credits: { name: '原版的片尾', kind: '影像', src: '北塔．舊放映機', key: true, desc: '黑暗裡只留下兩個白字。導演　葉晴。', obs: '他要偷的不是膠卷，是這兩個字。' },
  zhaophoto: { name: '「逃走的女主角」', kind: '影像', src: '趙子衡', t: T(22, 5), desc: '淺色風衣的女人提著圓形鐵盒走在東巷。趙子衡說，這是 22:05，從海燕旅社 203 的窗口拍到的沈月白。', obs: '照片兩邊的白框不一樣寬。它被裁過。' },
  angle2f: { name: '二樓窗口的雨棚', kind: '勘查', src: '海燕旅社．203', key: true, alt: '在現場重建模式放置證人視角，也能得到同樣結論', desc: '站在 203 的窗前往東巷看，整片雨棚擋在中間。別說臉，連路面都看不見。', obs: '這張照片不可能從這裡拍到。' },
  angleroof: { name: '屋頂的同一個角度', kind: '勘查', src: '海燕旅社．屋頂', key: true, desc: '從屋頂西南角望下去，牆角、側門與水溝蓋的位置，和照片完全重合。', obs: '從這個位置，放映間亮著的窗戶也在畫面裡。他為什麼不提？' },
  negative: { name: '未裁切的底片', kind: '影像', src: '海燕旅社．203 暗房', t: T(22, 1), key: true, alt: '戳破趙子衡全部謊言後，他會自己交出來', desc: '完整的畫面邊上，放映間的窗戶亮著。高啟明站在窗前，手裡是一只白色三孔片盤。窗內的掛鐘指著十點零一分。', obs: '照片被裁掉的那一半，才是真正的目擊。' },
  cash: { name: '啟明影業的信封', kind: '物證', src: '海燕旅社．203', desc: '印著「啟明影業」的信封，裡面是八百元新鈔。封口的膠還沒乾透。', obs: '一個記者，今晚從製片人那裡拿了錢。' },
  cake: { name: '圓形鐵盒', kind: '物證', src: '後台．道具間', t: T(22, 3), desc: '藍月咖啡酒館的蛋糕鐵盒，直徑和一只膠卷盒差不多。盒蓋上的雨水還沒乾，卡片寫著「給散場的妳們」。', obs: '有人今晚冒著雨，把它從外面提進來。' },
  man: { name: '江曼妮的證詞', kind: '證詞', src: '江曼妮', t: T(22, 1), key: true, alt: '胸針找回來，她會主動說；或者用蛋糕盒對質', desc: '「十點的鐘剛敲完，我就提著蛋糕走東巷，從側門放進後台。照片上那個人是我。」', obs: '那麼照片的時間就不是 22:05，照片裡的人也不是月白。' },
  cctv: { name: '大廳監視錄影', kind: '影像', src: '監視器控制室', t: T(21, 58), desc: '畫面上的鐘：21:54 陸川下樓，21:55 高啟明上樓，22:01 高啟明下樓。之後再沒有人從大廳樓梯上去。', obs: '如果 22:01 他就下來了，22:02 的寄物單又是誰填的？' },
  clock3: { name: '慢三分鐘的鐘', kind: '勘查', src: '售票大廳．壁鐘', key: true, alt: '監視錄影裡港口報時的光號，也能推出同樣的誤差', desc: '鐘背後掛著顧謙鐘錶行的修理牌：「慢三分，待修」。監視器的時間全靠這座鐘。', obs: '錄影上的每一個時間，都要加三分鐘。' },
  glass: { name: '沒有碎的杯子', kind: '物證', src: '主舞台．側台', desc: '側台的托盤上六只杯子一只不少。畚箕裡的碎玻璃底下，壓著今天下午的報紙，早就乾了。', obs: '今晚台上根本沒有杯子摔碎。' },
  horn: { name: '港務日誌', kind: '文件', src: '港務小屋', t: T(17, 32), desc: '「17:32，挖泥船離港，鳴笛兩聲。」整個晚上只有這一筆。二十一點起濃霧，全港禁鳴。', obs: '22:10 的霧港，不會有汽笛聲。' },
  contract: { name: '撕碎的合約', kind: '文件', src: '經理室．字紙簍', key: true, alt: '高公館保險箱裡有完整的一份', desc: '南洋影業買下《潮汐以南》，條件是「導演須為高啟明本人」。違約金三十萬。', obs: '晚一分鐘放，全城的報紙會笑他。放錯了片尾，他會破產。' },
  order: { name: '重製片尾的沖印單', kind: '文件', src: '高公館．保險箱', key: true, alt: '黑色膠卷裡夾著同一張單子的副聯', desc: '11 月 12 日，高啟明親筆委印「第七卷，重製尾字幕」，片盤指定黑色六孔。', obs: '首映前四天，他就準備好了另一個結局。' },
  razor: { name: '帶血的刀片', kind: '物證', src: '放映間．字紙簍', desc: '刮鬍刀片上纏著一小截白色紙膠，刀背有血。刀片盒印著 K.M.G.。', obs: '用它拆封的人，割傷了自己。' },
  seal: { name: '白封殘片', kind: '物證', src: '經理室．菸灰缸', key: true, alt: '放映機片門邊也黏著一小截', desc: '燒剩的白色封條，還看得出半個「晴」字。', obs: '原本的封條在他的菸灰缸裡。' },
  blood: { name: '把手上的血跡', kind: '物證', src: '放映間．寄物櫃', t: T(22, 2), desc: '噴上試劑，寄物櫃乙列的把手浮出一道藍光。是右手食指的位置。', obs: '今晚誰的右手食指受了傷？' },
  ferry: { name: '早班渡輪船票', kind: '文件', src: '高公館．書房', t: T(30, 30), key: true, alt: '港務小屋的訂位簿上也有他的名字', desc: '11 月 17 日 06:30，霧港往南洋。單程，高啟明，隨身行李一件。', obs: '天亮以前，他就會帶著原版離開。' },
  script: { name: '分鏡本', kind: '文件', src: '後台．場記室', desc: '整本《潮汐以南》的分鏡，頁邊滿是同一種筆跡：「這裡要等海先開口。」最後一頁簽著「晴」。', obs: '場記不畫分鏡。' },
  diary: { name: '月白的日記', kind: '文件', src: '月白的公寓', desc: '「他說海報先這樣印，片尾再改回來。我等到今天，片尾沒有改回來。」日期是 11 月 14 日。', obs: '她兩天前就發現了。' },
  foot: { name: '通道裡的腳印', kind: '勘查', src: '衣櫃後的窄道', t: T(22, 9), desc: '一行很淺的鞋印，只有去，沒有回。鞋底的粉是舞台上的滑石粉，不是雨水。', obs: '走這條路的人，今晚沒有到過外面。' },
  calls: { name: '總機紀錄', kind: '文件', src: '霧港分局．檔案室', t: T(22, 13), desc: '22:13，銀星大戲院經理室撥往海燕旅社 203。通話四十秒。', obs: '膠卷失竊才一分鐘，他先打給了一個記者。' },
};
/** 沒有合理解釋時，偵探不會說破的提醒：把兩件證物用紅線連起來，筆記會記下一句自己的想法。a,b 順序不拘。 */
export const MUSINGS = [
  ['mirror', 'film', '「北塔」和「舊放映室」，說的也許是同一個地方。'], ['mirror', 'plan', '鏡子上的地名，新圖沒有，舊圖有。'],
  ['ye', 'print', '交出去的時候是白封，後來上面是紅封。中間有人動過盒子。'], ['box', 'receipt', '照片背面記的片盤，跟寄物單上畫的，是同一種。'],
  ['gao', 'receipt', '他說是無孔的灰盤。單子上畫了三個孔。'], ['tape', 'glass', '帶子裡有杯子摔碎，今晚的杯子卻一只不少。'], ['tape', 'horn', '汽笛是下午五點三十二分的。那聲晚安也是。'],
  ['cctv', 'clock3', '鐘慢三分。錄影上的 22:01，其實是 22:04。'], ['cctv', 'receipt', '錄影說他 22:01 下樓，單子卻在 22:02 開出來。兩個時間，有一個不準。'],
  ['zhaophoto', 'angle2f', '他說的那個窗口，根本看不到這條巷子。'], ['zhaophoto', 'angleroof', '這才是按下快門的地方。'], ['zhaophoto', 'cake', '圓形鐵盒，不一定裝膠卷。'], ['zhaophoto', 'man', '照片上的人找到了。'],
  ['zhaophoto', 'film', '同一個人，不可能一邊在巷子裡淋雨，一邊在走廊裡被拍到。'], ['zhaophoto', 'foot', '鞋印是乾的。她沒有出去過。'], ['negative', 'receipt', '22:01 站在窗前，22:02 寄出那捲片子。'], ['negative', 'zhaophoto', '被裁掉的半張，才值錢。'],
  ['cash', 'calls', '電話打完，錢就到了。'], ['razor', 'blood', '同一根手指的血。'], ['razor', 'seal', '刀片割開的，就是這張白封。'], ['contract', 'order', '合約要他的名字，他就去印一個。'], ['black', 'order', '片盤、孔數、委印人，全都對上了。'],
  ['poster', 'script', '草字頭。葉。'], ['box', 'script', '一個場記，在喊開拍，也在畫分鏡。'], ['white', 'ferry', '白色那卷，本來要在六點半離開霧港。'], ['white', 'black', '同一部電影，兩個結局。'], ['diary', 'letter', '她不是臨時起意。她等了兩天。'],
];

/* ───────── 隨身物品 ───────── */
export const ITEMS = {
  boothkey: { name: '放映間鑰匙', desc: '銅鑰匙，鑰匙圈上纏著一小截膠片。' }, officekey: { name: '經理室備用鑰匙', desc: '標籤寫著「高」。' }, propkey: { name: '後台鑰匙圈', desc: '化妝間、道具間和後門的鑰匙。' },
  key203: { name: '203 房鑰匙', desc: '木牌上刻著一隻燕子。' }, gaokey: { name: '高公館備用鑰匙', desc: '壓在花盆底下，已經生鏽了。' }, moonkey: { name: '月白的家門鑰匙', desc: '星形吊飾的背面刻著「晴」。' }, icekey: { name: '冰庫鑰匙', desc: '冷得有些黏手。' }, trunkkey: { name: '黑色轎車鑰匙', desc: '高啟明的車。' },
  fuse: { name: '瓷保險絲', desc: '十五安培。舊館配電盤用得上。', stack: true }, crowbar: { name: '撬棍', desc: '有些東西，本來就不打算讓人打開。' }, plank: { name: '長木板', desc: '夠長，也夠厚。' },
  crank: { name: '手搖把', desc: '方形軸孔。似乎是某台放映機缺的零件。' }, lens: { name: '小鏡片', desc: '星形音樂盒裡掉出來的鏡片，裝上框就是一只放大鏡。' }, frame: { name: '黃銅鏡框', desc: '少了鏡片的手持框。' },
  halfA: { name: '半張舊照片（左）', desc: '兩個女孩站在冰廠門口，右半邊不見了。' }, halfB: { name: '半張舊照片（右）', desc: '撕口旁邊寫著「第一台攝影機」。' }, oldphoto: { name: '冰廠門口的照片', desc: '「1958，第一台攝影機。冰廠老闆說，冷的地方，膠卷才不會壞。」' },
  film8: { name: '結霜的八厘米底片', desc: '在冰塊裡凍了十年。得找暗房沖出來。' }, film8dev: { name: '第一卷電影', desc: '兩個女孩，一條海岸線。片頭用粉筆寫著「第八遍，開拍」。' },
  brooch: { name: '藍月胸針', desc: '彎月形，嵌著一粒藍石。背後刻著「J.M.N.」。' }, whitereel: { name: '白色三孔膠卷', desc: '《潮汐以南》原版第七卷。' }, blackreel: { name: '黑色六孔膠卷', desc: '片尾改過的第七卷。' },
  glasscup: { name: '威士忌杯', desc: '杯身留著完整的指紋。高啟明用過的。' }, lifted: { name: '採下的指印', desc: '紅封碎角上的半枚指印，已經貼在膠片上。還沒比對。' }, coin: { name: '硬幣', desc: '點唱機、公用電話都收。', stack: true }, cigs: { name: '海燕牌香菸', desc: '櫃台的人好像想抽一根。' }, tornbits: { name: '一把碎紙', desc: '字紙簍裡撿出來的。得找張桌子拼。' },
};
/** 背包組合：兩件物品放在一起。makes 物品或 tool 工具 */
export const RECIPES = [
  { of: ['frame', 'lens'], tool: 'magnifier', text: '鏡片卡進黃銅框，剛剛好。' },
  { of: ['halfA', 'halfB'], makes: 'oldphoto', quest: ['ice', 0], text: '兩個女孩的肩膀，終於又靠在一起。' },
];
/* ───────── 調查工具（數字鍵 1–8） ───────── */
export const TOOLS = {
  magnifier: { slot: 1, name: '放大鏡', desc: '靠近並對準，看清細小的字和痕跡。' }, camera: { slot: 2, name: '相機', desc: '按 C 舉起。拍下的照片能當證物，也能與別的照片比對。' }, uv: { slot: 3, name: '紫外線燈', desc: '讓隱形墨水、唇膏與螢光粉現形。周圍要夠暗。' },
  powder: { slot: 4, name: '指紋採集組', desc: '按住左鍵刷粉。角度偏一點，紋路才看得清楚。' }, luminol: { slot: 5, name: '血跡試劑', desc: '噴灑後在黑暗中發出藍光。' }, recorder: { slot: 6, name: '手提錄音機', desc: '錄下談話、電話和環境聲。' }, scope: { slot: 7, name: '望遠鏡', desc: '看清遠處的窗戶與人。' },
  torch: { slot: 0, name: '手電筒', desc: '按 F 開關。' },
};
export const TOOL_SOURCES = { magnifier: '化妝間音樂盒的鏡片＋場記室的銅框（或分局鑑識櫃）', uv: '大廳寄物間的工具箱（或分局鑑識櫃）', powder: '大廳寄物間的工具箱（或分局鑑識櫃）', luminol: '偵探事務所的化學櫃（或分局鑑識櫃）', recorder: '偵探事務所的書桌', scope: '偵探事務所的窗台（或港務小屋）' };

/* ───────── 證詞 ─────────
   truth:false 的證詞可被揭穿。by：能單獨推翻它的證物；both：兩件一起出示才成立；near：出示這些會得到特別回應（由對話模組寫）。gives：揭穿後得到的證物；flag：揭穿後設定的旗標 */
export const CLAIMS = {
  lu_live: { who: 'lu', truth: false, text: '十點十分的晚安是現場說的。我保證，絕對沒放錄音。', by: ['tape'], both: [['glass', 'horn'], ['mic', 'glass'], ['mic', 'horn']], gives: 'lu', flag: 'luBroke' },
  lu_door: { who: 'lu', truth: false, text: '九點五十五分接完片子我就下樓了。放映間的門？我鎖好了。', by: ['cctv', 'shen', 'negative'], flag: 'luDoor' },
  lu_horn: { who: 'lu', truth: true, text: '晚安之前，我聽到港邊響了兩聲汽笛。' },
  ye_clerk: { who: 'ye', truth: false, text: '我是記場次的。整部《潮汐以南》，我沒指揮過一場戲。', by: ['box', 'script', 'credits'], gives: 'ye', flag: 'yeBroke' },
  ye_corridor: { who: 'ye', truth: true, text: '長廊有一排定時拍花絮的相機，拍下來的試片都送到樓上剪接桌。' },
  ye_away: { who: 'ye', truth: false, text: '我不知道月白會走。她什麼都沒跟我說。', by: ['diary', 'phone'], flag: 'yeKnew' },
  gao_touch: { who: 'gao', truth: false, text: '我忙著招待客人，第七卷的片盒我連碰都沒碰過。', by: ['print', 'seal', 'negative'], both: [['razor', 'blood']], gives: 'gao', flag: 'gaoBroke' },
  gao_trailer: { who: 'gao', truth: false, text: '我寄存的是預告片。鐵灰色，沒一個孔。', needs: 'gaoBroke', by: ['receipt', 'negative', 'white'], flag: 'gaoReel' },
  gao_alibi: { who: 'gao', truth: false, text: '十點零一分我就下樓了，大廳的監視器拍得清清楚楚。後來的事，與我無關。', by: ['clock3', 'negative'], flag: 'gaoAlibi' },
  gao_director: { who: 'gao', truth: false, text: '導演一直都是我。她一個場記，懂什麼電影。', by: ['credits', 'order', 'contract', 'ye'], flag: 'gaoMotive' },
  gao_zhao: { who: 'gao', truth: false, text: '那個記者？今晚第一次見。', by: ['cash', 'calls'], flag: 'gaoPaid' },
  zhao_window: { who: 'zhao', truth: false, text: '十點零五分，我在海燕旅社二樓 203 的窗口拍的。運氣好罷了。', by: ['angle2f', 'angleroof'], flag: 'zhaoWindow' },
  zhao_moon: { who: 'zhao', truth: false, text: '照片裡就是沈月白，手上提著第七卷。', by: ['man', 'cake', 'film'], flag: 'zhaoMoon' },
  zhao_money: { who: 'zhao', truth: false, text: '我跟高先生不熟，沒收過他一毛錢。', by: ['cash', 'calls'], flag: 'zhaoPaid' },
  man_inside: { who: 'man', truth: false, text: '今晚？我一步也沒離開過藍月。', by: ['cake', 'negative'], both: [['zhaophoto', 'angleroof']], gives: 'man', flag: 'manBroke' },
  shen_alone: { who: 'shen', truth: false, text: '是我一個人做的。沒有人幫我。', by: ['lu', 'ye', 'phone'], flag: 'shenTrust' },
  zhou_norep: { who: 'zhou', truth: true, text: '失主高先生只說要找人，不肯在報案單上簽名。沒有簽名，就沒有案子。' },
};
/** 趙子衡三段謊話全破後交出底片 */
export const FULL_BREAK = { zhao: { flags: ['zhaoWindow', 'zhaoMoon', 'zhaoPaid'], gives: 'negative', flag: 'zhaoBroke' } };

/* ───────── 星票（原版五張，故事文字不變） ───────── */
export const STARS = {
  clock: { title: '時鐘慢了半拍', zone: 'lobby', found: '時針走得跌跌撞撞。指針背後塞著一張小票，紙角壓著星形印記。', text: '「第一次湊錢看戲，只夠買一張票。晴把票塞進我手裡，說她看過了，只是忘了結局。」', hint: '指針還在走。' },
  flower: { title: '絹做的山茶', zone: 'stage', found: '花瓣外緣還帶著細細的針腳。花心裡藏著另一張星票。', text: '「散場時，晴還在後巷等我。她問，『電影裡的海，跟我們這裡一樣嗎？』原來她沒看過。」', hint: '有朵永遠不會謝的花。' },
  pearls: { title: '一顆木珠', zone: 'dressing', found: '整串珍珠裡，有一顆是塗了白漆的木頭。摸到線結時，一張星票落了下來。', text: '「我把故事從頭講給她聽。『如果是我，我不讓女主角等那班船。』她說。」', hint: '珠子裡混著一個祕密。' },
  window: { title: '最後一排', zone: 'booth', found: '從放映窗看出去，觀眾席空著。星票就夾在這道窗縫裡。', text: '「『不等船，那怎麼回去？』晴指著我的腳，『妳有兩條腿。我們走回去。』」', hint: '換個角度，看向觀眾席。' },
  umbrella: { title: '一把舊紅傘', zone: 'tower', found: '紅傘握柄裡藏著一張小小的星票。五個字的筆跡淡到幾乎看不見。', text: '「一起走回去。」', hint: '收起來，就不怕雨了。' },
};
export const MEMORY = [['星票　／　一九五八年的霧港', '十年前，戲院只收了一個人的票錢。卻有兩個女孩記住了同一個故事。'], ['戲院外的第三條街', '她們在雨裡把最後那場戲演了七遍。第八遍，誰都沒有去等船。'], ['十年後　／　《潮汐以南》最後一天', '葉晴朝海邊喊「第八遍，開拍！」月白脫了鞋，踩著退潮的沙洲，一步一步走回來。'], ['散場以後', '「還是走路好。」月白說。「這樣到家以前，我們還能再編一個故事。」']];

/* ───────── 支線 ───────── */
export const QUESTS = {
  main: { name: '失蹤的女主角與第七卷', stages: ['22:10，觀眾聽見沈月白說晚安。22:11，台上無人。22:12，高啟明喊第七卷被拿走了。'] },
  ice: { name: '第一台攝影機', stages: ['照片撕成兩半，背後寫著「冰廠」。', '冰庫裡凍著一台八厘米攝影機。底片還在裡面。', '底片需要一間暗房。', '兩個女孩的第一卷電影。該讓她們親眼看看。', '她們看完了。'] },
  brooch: { name: '藍月胸針', stages: ['江曼妮丟了一枚彎月胸針。她說，那比她的命還重要。', '胸針找到了。', '她收下胸針，欠妳一句實話。'] },
  clock: { name: '慢三分鐘的鐘', stages: ['顧謙的修理牌掛了半年，沒有人把鐘調回來。', '霧港的時間，準了。'] },
};

/* ───────── 真相（只有重建比對與結局用；介面不得直接揭露） ─────────
   走位：[時刻, 錨點, 說明, 手持物]。人物在兩點之間沿導航路徑移動。 */
export const TRUTH = {
  shen: [[T(21, 45), 'dressing.mirror', '在化妝間'], [T(21, 48), 'stage.recorder', '去找陸川，請他代播彩排帶'], [T(21, 53), 'dressing.mirror', '換上風衣，在鏡上留字'], [T(22, 3), 'cat.gallery', '走貓道上放映間'], [T(22, 6), 'booth.table', '發現紅封，取走盒內的黑色片盤', 'black'], [T(22, 8), 'dressing.center', '回化妝間，經長廊進舊館', 'black'], [T(22, 10), 'old.center', '走進舊館', 'black'], [T(22, 13), 'tower.window', '藏身北塔', 'black']],
  ye: [[T(21, 45), 'script.desk', '在場記室'], [T(21, 51), 'booth.table', '親手封好第七卷，白封跨縫簽名', 'white'], [T(21, 55), 'booth.projector', '把片盒交給陸川'], [T(21, 57), 'corrE.mid', '離開放映間'], [T(22, 0), 'back.mid', '在後台對場次'], [T(22, 12), 'script.desk', '聽見高啟明大喊']],
  lu: [[T(21, 45), 'stage.recorder', '準備音控'], [T(21, 53), 'booth.projector', '接第六卷'], [T(21, 57), 'lobby.stairE', '下樓，門沒有鎖'], [T(21, 59), 'stage.recorder', '顧側台'], [T(22, 10), 'stage.recorder', '按約定播放彩排錄音'], [T(22, 13), 'booth.projector', '發現空盒，鎖上門']],
  gao: [[T(21, 45), 'lobby.center', '在大廳招待客人'], [T(21, 58), 'foyer.stairE', '上樓'], [T(21, 59), 'booth.table', '用刀片割開白封，換進改版，貼上紅封', 'black'], [T(22, 1), 'booth.window', '站在窗前檢查原版', 'white'], [T(22, 2), 'booth.locker', '把原版寄進櫃子', 'white'], [T(22, 4), 'lobby.center', '下樓'], [T(22, 12), 'stage.center', '上台喊第七卷被拿走了']],
  zhao: [[T(21, 45), 'hroof.edge', '在旅社屋頂守著戲院'], [T(22, 1), 'hroof.edge', '按下快門'], [T(22, 4), '203.bed', '回 203 沖底片'], [T(22, 13), '203.bed', '接到高啟明的電話'], [T(22, 16), 'foyer.sofa', '到戲院談價錢']],
  man: [[T(21, 45), 'cafe.stage', '唱第一場'], [T(22, 0), 'street.crossS', '十點鐘聲敲完，提著蛋糕出門', 'cake'], [T(22, 1), 'elane.fig', '走過東巷', 'cake'], [T(22, 3), 'props.table', '把蛋糕放進道具間'], [T(22, 8), 'cafe.center', '回到藍月'], [T(22, 10), 'cafe.stage', '第二場遲了']],
};
/** 重建模式可檢核的事實。玩家手上有 by 之一時，才會以該證物檢查走位；ok(state) 由重建模組依走位判斷 */
export const FACTS = [
  { id: 'handover', t: T(21, 55), who: 'lu', at: 'booth', by: ['ye'], text: '21:55 交接單：葉晴在放映間把片盒交給陸川。' }, { id: 'handover2', t: T(21, 55), who: 'ye', at: 'booth', by: ['ye'], text: '21:55 交接單：葉晴在放映間。' },
  { id: 'deposit', t: T(22, 2), who: 'gao', at: 'booth', by: ['receipt', 'blood'], text: '22:02 寄物單：高啟明在放映間的寄物櫃前。' }, { id: 'window', t: T(22, 1), who: 'gao', at: 'booth', by: ['negative'], text: '22:01 底片：高啟明站在放映間東窗前。' },
  { id: 'cam', t: T(22, 4), who: 'gao', at: 'lobby', by: ['clock3'], text: '監視錄影加三分鐘：高啟明 22:04 才下到大廳。' }, { id: 'take', t: T(22, 6), who: 'shen', at: 'booth', by: ['shen'], text: '22:06 月白口供：她在放映間取走盒內的片盤。' },
  { id: 'corridor', t: T(22, 9), who: 'shen', at: ['dressing', 'passage', 'backstage', 'oldhall'], by: ['film', 'foot'], text: '22:08–22:10 走廊影格：她在化妝間與舊館之間。' }, { id: 'playback', t: T(22, 10), who: 'lu', at: 'stage', by: ['lu', 'tape'], text: '22:10 錄音機：陸川在側台播帶。' },
  { id: 'lane', t: T(22, 1), who: 'man', at: 'eastlane', by: ['man', 'negative'], text: '22:01 江曼妮證詞：她走在東巷。' }, { id: 'shutter', t: T(22, 1), who: 'zhao', at: 'hotelroof', by: ['angleroof'], text: '快門的位置：趙子衡在旅社屋頂。' }, { id: 'stagevoid', t: T(22, 10), who: 'shen', not: 'stage', by: ['tape', 'mic', 'lu'], text: '22:10 麥克風沒有接線：月白不在台上。' },
];

/* ───────── 指控表 ───────── */
/* 正確答案不要固定排在第一個 */
export const CHARGE = [
  { id: 'who', q: '誰調換了第七卷，偷走了一個人的名字？', type: 'person', options: SUSPECTS, answer: 'gao', weight: 3 },
  { id: 'how', q: '是怎麼做到的？', options: { steal: '趁停電把第七卷帶出戲院', force: '逼陸川交出片盒', swap: '用改過片尾的拷貝換走原版，再貼上紅封', edit: '直接剪掉原版的片尾' }, answer: 'swap', weight: 2 },
  { id: 'why', q: '為了什麼？', options: { money: '把原版賣給別的片商', credit: '合約要求導演掛他的名字，他改了片尾', revenge: '報復沈月白拒演', insure: '詐領膠卷的保險金' }, answer: 'credit', weight: 2 },
  { id: 'when', q: '調包發生在什麼時候？', options: { a: '21:48 至 21:55', b: '21:58 至 22:02', c: '22:05 至 22:08', d: '22:10 至 22:12' }, answer: 'b', weight: 2 },
  { id: 'where', q: '原版第七卷後來在哪裡？', options: { tower: '北塔的皮箱', lane: '東巷，被一個女人提走', locker: '放映間的寄物櫃，之後被他移到車上', sea: '已經沉進港裡' }, answer: 'locker', weight: 1 },
  { id: 'moon', q: '沈月白為什麼消失？', options: { flee: '偷了膠卷畏罪逃走', kidnap: '被人帶走', stunt: '為了新聞版面演的一齣戲', stop: '發現紅封後帶走假的第七卷，讓首映停下來' }, answer: 'stop', weight: 2 },
];
/** 支撐指控的證物：每一類至少一件，證據鏈才完整 */
export const PROOF = {
  touch: { name: '他碰過片盒', ids: ['print', 'seal', 'razor', 'blood', 'negative', 'gao'] }, reel: { name: '他拿走的是原版', ids: ['receipt', 'white', 'negative', 'box'] },
  time: { name: '時間對得上', ids: ['clock3', 'receipt', 'negative', 'ye'] }, motive: { name: '動機', ids: ['contract', 'order', 'credits', 'poster', 'black', 'ferry'] }, moon: { name: '月白的清白', ids: ['shen', 'film', 'tape', 'lu', 'angleroof', 'man', 'foot'] },
};
/* ───────── 結局 ───────── */
export const ENDINGS = {
  public: { name: '讓銀幕說話', heading: '在場的八百人', rank: '完美破案', still: 'assets/premiere.webp' }, private: { name: '留一場給她們', heading: '兩個人的首映', rank: '完美破案', still: 'assets/dawn.webp' },
  partial: { name: '還有幾格黑畫面', heading: '沒有說完的結局', rank: '真相尚未完全揭露', still: 'assets/booth.webp' }, wrong: { name: '錯的名字', heading: '又一個被寫錯的人', rank: '錯誤指控', still: 'assets/desk.webp' },
  escape: { name: '早班渡輪', heading: '06:30，霧港往南洋', rank: '真兇逃脫', still: 'assets/tower.webp' }, silence: { name: '沉默的價碼', heading: '沒有人問起的晚上', rank: '隱藏真相', still: 'assets/lobby.webp' },
  eighth: { name: '第八遍，開拍', heading: '她們的第一卷電影', rank: '特殊隱藏結局', still: 'assets/stars.webp' },
};
/** 重要線索的提示：先給方向，再給地點。只在玩家主動要求時顯示。cond 傳回 true 表示目前該提示它 */
export const LETTER = { date: '1968. 11. 16', to: '親愛的偵探，', body: ['如果今晚十點十分，', '妳聽見我說晚安，', '請別相信我的聲音。', '', '等幕升起，來找我。'], ps: '去售票亭拼回碎票。只有打上星孔的貴賓票，才能從側門進後台。但這座戲院的門，從來不只一扇。', sign: '沈月白' };
export const fmt = t => { const m = Math.floor(t / 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
