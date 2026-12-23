# 案件物件配置（開發用，內含完整劇透）

真相與時間線以 `src/story/data.js` 的 `TRUTH` 為準。這份表決定「什麼東西在哪一區、用什麼 id、怎麼取得」。區域模組負責擺放，謎題模組負責機關本體，兩邊以這裡的 id 對齊。

## 0. 案情摘要

1968-11-16，霧港銀星大戲院首映《潮汐以南》。製片人高啟明與南洋影業的合約要求導演掛他的名字，他事先重印第七卷片尾（黑色六孔片盤）。21:58 上樓，用刮鬍刀割開葉晴的白封條、割傷右手食指，換進改版、貼上紅封；22:01 站在放映間東窗前看原版（白色三孔），22:02 寄進放映間寄物櫃，22:04 下樓。女主角沈月白 22:06 發現紅封，拿走盒裡的黑色片盤，讓首映停下來，走貓道、化妝間衣櫃暗道躲進舊館北塔；22:10 的「晚安」是她請放映員陸川播的彩排錄音。攝影記者趙子衡 22:01 從海燕旅社**屋頂**拍到歌手江曼妮提著蛋糕鐵盒走過東巷，畫面左側正好有放映間窗裡拿著白色片盤的高啟明；高啟明 22:13 打電話到旅社，用八百元買他的沉默，照片被裁掉一半，謊稱從 203 窗口拍到「22:05 逃走的女主角」。監視器與大廳壁鐘都慢三分鐘，讓高啟明的「22:01 就下樓」聽起來像不在場證明。06:30 他要搭早班渡輪離開。

觀眾都被請到觀眾席外的臨時茶會／各自散去：戲院裡留著大衣、節目單、半杯茶，用生活痕跡解釋空曠。

## 1. 門、暗道與進入方式（只有實體阻擋，沒有選單式解鎖）

| 目的地 | 路線 |
|---|---|
| 後台 | ①東廊盡頭 `stage.east` 門旁的驗票機（貴賓票）②觀眾席直接爬上舞台 ③後巷 `back.door`（外側鎖；`propkey`，或從內側打開後保持不鎖）④運冰隧道→地下道具庫 ⑤屋頂→貓道→舞台側梯 |
| 女主角化妝間 `dressing.door` | ①打分機 427 ②信任葉晴 ③`propkey` ④從舊館經衣櫃暗道反向進來 |
| 放映間 `booth.door`（二樓） | ①陸川交出 `boothkey` ②貓道小鐵門 `booth.cat`，沒鎖 |
| 監視器室 `cctv.door` | ①按鍵鎖 1928（紫外線看磨亮的鍵＋開館年份）②經理室側門 `office.side`（監視器室側可轉開；從經理室側要 `officekey`） |
| 經理室 `office.door` | ①高啟明在的時候沒鎖 ②`officekey`（售票亭抽屜）③監視器室側門 |
| 舊館／北塔 | ①衣櫃暗道 ②地下道具庫西牆布景板後的矮洞 → `tunnelB` → 梯子 → 地毯下活板門 ③戲院屋頂鐵橋（要鋪 `plank`）→ 露台 ④後巷釘死的正門（`crowbar`） |
| 戲院屋頂 | ①貓道樓梯 ②西巷消防梯（離地 1.7 m，要搬木箱墊腳） |
| 旅社 | 正門（開著）、後巷後門（內鎖，可從內打開）、二樓消防梯（可從後巷爬） |
| 203 `hotel.203` | ①`key203`（櫃台後鑰匙板）②趙子衡在房內時敲門 ③消防梯→二樓走廊窗台外的雨棚→203 窗（翻越） |
| 高公館 | ①門鈴（他在家時）②`gaokey`（前院花盆下）③廚房後門旁沒關緊的窗（翻越）④後院側門 `gao.side` 沒鎖 |
| 月白的公寓 | ①`moonkey`（化妝間首飾盒夾層，或葉晴信任後給）②公寓樓梯間信箱的備用鑰匙（要看懂便條） |
| 冰庫 | ①製冰廠啟動盤（燈號謎題）打開升降門 ②`icekey`（港務小屋牆上）③運冰隧道 |
| 檔案室 `police.archive` | ①周維安信任 ②他 00:30–01:15 巡邏時（鑰匙在他抽屜）③後門窗戶 |

## 2. 各區配置

記法：【證物 id】〔物品 id〕《工具 id》★星票　⚙謎題（`G.puzzles.*`）。`→` 後是取得方式。每區還要自行加入至少 8 個有實際功能的互動物件（抽屜、櫃子、燈、水龍頭、電器、可搬雜物、可讀文件、可推家具…）與 3 處以上環境敘事。

**lobby 售票大廳**（theatre-front）
- 售票亭（錨點 `lobby.ticket` 西側）：⚙`ticket`【ticket】；抽屜 `lobby.boothdrawer` 內〔officekey〕、零錢〔coin〕×2。
- 大立鐘（北牆或西牆，一眼可見）：⚙`pendulum`【clock3】★clock、支線 clock。鐘面時間＝實際時間 − 3 分鐘。
- 海報牆：⚙`posterPeel`【poster】＋另外幾張可閱讀的海報。開館紀念銅牌「一九二八年開館」（可讀，解按鍵鎖）。
- 公用電話 ⚙`phone` id `lobby`（錨點 `lobby.phone`）。
- 寄物間：掛著大衣（口袋可翻：節目單、〔cigs〕、趙子衡名片）；櫃檯下工具箱《uv》《powder》；失物招領簿（提到彎月胸針）。
- 販賣部：汽水冰箱、爆米花機、收銀機。

**foyer 二樓休息廊**（theatre-front）：沙發區（高、趙 22:14–22:22 談話處，茶几上兩只杯子，其中一只〔glasscup〕留有高的指紋）、歷年劇照（1928 開館照裡看得到「北塔」）、煙灰缸、鋼琴、窗外看得到街道、旅社屋頂。
**cctv 監視器控制室**（theatre-front）：⚙`keypad` id `cctv`；`G.recon.console`【cctv】；錄影帶架、配線箱（切換鏡頭電源）、值班表、給保全的便條。
**office 經理室**（theatre-front）：字紙簍〔tornbits〕→ 書桌 ⚙`contractTable`【contract】；菸灰缸【seal】；⚙`dictaphone`（撥號脈衝 3-5-1-7＝旅社總機）；牆上與南洋影業的合照、報紙社論、酒櫃、刮鬍刀盒 K.M.G.（少一片）；行事曆 11/12「沖印廠」。
**booth 放映間**（theatre-front）：第七卷空片盒（紅封有 print 痕跡 → 《powder》→〔lifted〕→ ⚙`comparator`【print】）；字紙簍【razor】；剪接桌 ⚙`filmstrip`【film】；工作桌收據壓板 ⚙`receiptPad`【receipt】；⚙`lockers`（乙列七號，密碼 2202；把手 blood 痕跡《luminol》【blood】）【white】；觀眾席側窺視窗縫 ★window；掛鐘；兩台放映機（片門邊一小截白封）；東窗（錨點 `booth.window`）；電話分機。

**hall 觀眾席**（theatre-hall）：座椅 A–M 排（B 排 07 有名牌與給妳的節目單）、椅背大衣、包廂、樂池邊、地上散落的節目單；從椅下可找到一只〔coin〕。
**corrW／corrE**（theatre-hall）：劇照、一整排花絮定時相機（東廊；可看、可拍，說明底片送剪接桌）、火警箱、`stage.east` ⚙`punch`、東側門 `corrE.lane`（內側可開）。
**catwalk／stage／roof**（theatre-hall）：麥克風【mic】（拿起翻看底部，無線、積灰）；側台 ⚙`recorder`【tape】；托盤六只杯子＋畚箕乾玻璃＋下午報紙【glass】；花瓶絹山茶 ★flower；燈光控制台 ⚙`stagelights`（開升降活板門 `stage.trap`）；布幕（可拉）、布景、舞台中央的重建點（`G.recon.open`）。屋頂：水塔、天窗、霓虹招牌背面、鴿舍、〔plank〕的替代品、鐵橋、看得到旅社屋頂。
**backstage**（theatre-back）：場次表、公告欄、分機電話 ⚙`phone` id `stage`（內線）、消防栓、後門 `back.door`。
**dressing 女主角化妝間**：⚙`fogMirror`【mirror】（熱水龍頭→起霧；反字，可用手鏡或相機翻轉）；⚙`musicbox`【box】〔lens〕；旅行箱內兩張平面圖【plan】；珍珠項鍊 ★pearls；首飾盒夾層〔moonkey〕；〔halfA〕夾在劇本裡；衣櫃（撥開衣服→背板暗門 `dressing.wardrobe`）；屏風、梳妝燈、花束卡片。
**script 場記室**：【script】分鏡本；〔halfB〕；〔frame〕（桌上壓紙的黃銅鏡框）；鑰匙板〔propkey〕（被葉晴看見會問）；第七幕燈光提示單（解 `stagelights`）；打字機、碼錶。
**props 道具間**：【cake】蛋糕鐵盒（可打開：蛋糕、卡片）；假人、武器架、面具牆、〔plank〕；可搬木箱數個。
**basement 地下道具庫**：鍋爐（熱水來源）、〔crowbar〕、〔fuse〕×1、〔crank〕、可推的布景板 `base.flat`（擋住 tunnelB）、運冰隧道鐵門 `base.ice`（門閂在這側）、老鼠、舊片倉。
**electric 配電室**：⚙`circuit` id `main`（停電事件後要修；平常可操作各迴路）、〔fuse〕×2 盒。**understage 舞台底下**：升降機械、提詞人座位、活板門梯子 `stage.ladder`、蛛網、掉落的小道具。
**passage 衣櫃後窄道**：腳印【foot】（手電筒低角度或《magnifier》／《uv》）、牆上舊戲院的粉筆塗鴉（兩個女孩身高線）。**tunnelB**：積水、舊告示、梯子 `old.ladder`。

**oldhall 舊館前廳**（oldwing）：防塵布家具、舊售票口、地毯 `old.rug` 下的活板門 `old.hatch`、⚙`fusebox` id `oldwing`（〔fuse〕）、釘死的正門 `old.board`。
**mirrorhall 鏡廳**：⚙`beams`（要先復電）→ 開 `mirror.gate` 通北塔樓梯。**tower 北塔**：沈月白；⚙`trunk`【black】；⚙`projector`（〔crank〕）【credits】；紅傘 ★umbrella；毛毯、熱水壺、從塔窗看得到碼頭。**terrace 露台**：鐵橋缺口、望遠架、信號燈。

**street／plaza／westlane／eastlane／linklane／parking／alley**（streets）：報攤（晚報）、公車站牌、公用電話亭 ⚙`phone` id `street`、霓虹、雨水孔；東巷排水溝蓋 `lane.drain`（〔crowbar〕或徒手抬）→〔brooch〕；東巷濕鞋印與蛋糕緞帶；`elane.fig` 的牆角、水溝蓋、側門要符合照片特徵；西巷木箱數個（墊腳爬 `lane.ladder`）；停車場高啟明的黑色轎車 `car.trunk`（〔trunkkey〕或〔crowbar〕；若他已移走原版就在這裡【white】）、置物箱、停車收費亭紀錄；後巷垃圾桶、野貓。
**hotel**：櫃台（呼叫鈴、房客登記簿：203 趙子衡、201 江曼妮；鑰匙板〔key203〕；總機）；電話簿（各處號碼）；大廳沙發、收音機、鞋油機；二樓走廊；201 江曼妮的房間（演出服、和高啟明無關的信）；203：窗口機位【angle2f】、床墊下信封【cash】、暗房（浴室）：上鎖的乾燥箱【negative】、⚙`developer`（沖〔film8〕→〔film8dev〕，也可放大底片）、【zhaophoto】另一份印樣；屋頂：機位【angleroof】、三腳架痕、底片盒、菸蒂。
**cafe 藍月**（blue-moon）：小舞台與麥克風、吧台、⚙`jukebox`（〔coin〕）、點歌單、江曼妮的化妝角、電話 ⚙`phone` id `cafe`、酒單、帳本。**agency 偵探事務所**：書桌抽屜《recorder》；化學櫃《luminol》；窗台《scope》；軟木板 → `G.board.open()`；⚙`comparator` id `agency`；沙發（休息：選擇等到幾點）；檔案櫃（舊案）；電話 ⚙`phone` id `agency`；⚙`contractTable` 也可用；牆上月白的委託信【letter】副本。
**police 霧港分局**：值班台（周維安）；鑑識櫃《uv》《powder》《luminol》《magnifier》（要他同意，或趁他巡邏）；⚙`comparator` id `police`；⚙`punchcards`（打孔卡檢索機：人名檢索→各人前科與財務卡）；⚙`telex`；檔案室【calls】；拘留室、通緝佈告、報案單。
**homes 高公館**：前院花盆〔gaokey〕、郵箱、狗屋；一樓客廳（電話 `gao`、唱機、酒櫃）、廚房（冰箱、爐、櫥櫃、後門與沒關緊的窗）、餐廳；二樓書房：油畫後 ⚙`safe` id `gao`（聽聲開鎖）【order】【contract】（完整份）；書桌抽屜【ferry】；大衣口袋〔trunkkey〕；臥室：打包一半的行李箱、衣櫃（可躲藏 `gao.hide`）、床底。
**homes 月白公寓 flat**：【diary】（書背夾層或床墊下）、兩人的合照、縫紉機、收音機、行事曆、窗外看得到戲院屋頂與舊館。
**harbor**：碼頭長椅、繫船柱、渡輪「海燕號」、燈塔與報時燈號；製冰廠：⚙`icelights`（壓縮機啟動盤）、吊車軌道、冰櫃；冰庫：⚙`valves`（蒸汽閥融冰）→〔film8〕、支線 ice；港務小屋：【horn】港務日誌、渡輪訂位簿（高啟明；【ferry】替代）、標準時鐘（正確時間）、《scope》、〔icekey〕、無線電。

## 3. 支線
- **ice**：stage 0＝合成〔oldphoto〕；1＝冰庫看見凍住的攝影機；2＝取得〔film8〕；3＝沖出〔film8dev〕；4＝在北塔放映機前讓葉晴與沈月白一起看完（`eighth` 結局條件之一，另需五張星票與破案）。
- **brooch**：0＝得知胸針（失物招領簿或江曼妮）；1＝找到〔brooch〕；2＝交還江曼妮 →【man】。
- **clock**：0＝看見修理牌【clock3】；1＝把鐘調準（117 報時台、港務小屋標準鐘或報時燈號得到正確時間）。

## 4. 電話號碼
427 後台分機（內線）；117 報時台；110 分局；3517 海燕旅社總機（可轉 203／201）；2846 藍月；6062 高公館；5021 偵探事務所；4410 月白公寓；1928 銀星大戲院總機。報時台給出正確時間（可與大廳的鐘比較）。

## 5. 謎題建造介面（`G.puzzles`）

`src/puzzles/mechanical.js`：`safe(zone,{id,at,rot})→{node,inside}`（牆內保險箱；轉盤聽聲、把手；回傳內部節點供擺放物品）、`lockers(zone,{at,rot})`、`beams(zone,{…})`、`circuit(zone,{id,at,rot})`、`fusebox(zone,{id,at,rot,circuit})`、`icelights(zone,{at,rot,door})`、`stagelights(zone,{at,rot,onSolve})`、`keypad(zone,{id,at,rot,code,door})`、`pendulum(zone,{at,rot})`、`valves(zone,{at,rot})`、`punch(zone,{at,rot,door})`。

`src/puzzles/documents.js`：`ticket(zone,{at,rot})`、`phone(zone,{id,at,rot,style:'desk|wall|booth',internal})`、`posterPeel(zone,{at,rot})`、`recorder(zone,{at,rot})`、`fogMirror(zone,{at,rot,tapAt})`、`musicbox(zone,{at,rot})`、`trunk(zone,{at,rot})`、`filmstrip(zone,{at,rot})`、`receiptPad(zone,{at,rot})`、`comparator(zone,{id,at,rot})`、`contractTable(zone,{id,at,rot})`、`developer(zone,{id,at,rot})`、`projector(zone,{at,rot,screen:{c,size,rot}})`、`punchcards(zone,{at,rot})`、`telex(zone,{at,rot})`、`dictaphone(zone,{at,rot})`、`jukebox(zone,{at,rot})`；非場景：`overlayMaps()`【map】（背包中檢視【plan】時可用）、`call(number, phoneId)`、`ring(phoneId, script)`、`PHONEBOOK`。

除 `keypad` 等嵌牆機關外，`at` 是機關底面中心，桌上型機關（ticket phone musicbox comparator dictaphone receiptPad filmstrip contractTable telex 之外形）放在區域模組自己的桌面高度；落地型（lockers punchcards developer projector jukebox pendulum circuit icelights stagelights punch recorder）自帶機身，`at` 為地面。每個機關檔頭註明實際尺寸（寬×高×深）與需要的淨空。

## 6. 旗標（G.state.flag）
prologue ended blackout blackoutFixed oldwingPower called427 dressingOpen luBroke luDoor yeBroke yeKnew gaoBroke gaoReel gaoAlibi gaoMotive gaoPaid zhaoWindow zhaoMoon zhaoPaid zhaoBroke manBroke shenTrust shenFound gaoAlert（高啟明起疑） reelMoved（原版已移到車上） reelGone（已被帶上船） lockerOpened trunkOpened gaoCaught（被撞見搜屋） zhouTrust bribed（收下封口費） accused solvedPublic solvedPrivate watchedFilm8。
