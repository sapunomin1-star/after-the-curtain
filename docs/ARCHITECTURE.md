# 《雨幕之後》3D 版　程式架構與模組合約

靜態網站、**沒有建置步驟**：`index.html` 以 import map 載入 `vendor/` 裡的 three.js r188、Rapier 0.14 與原生 ES modules。原版單檔遊戲完整保留在 `classic.html`；其中的桌面機關已抽成 `src/legacy/*.js`（`window.mountX`）供 3D 版重用。

## 1. 共同規則

- 單位：公尺、公斤、秒。x 東、z 南、y 上。yaw 0 面向北（−z），π/2 西，−π/2 東，π 南。**`Builder.at(pos, rot)`／節點的局部 +z 是「正面」**（朝使用者），rot = 0 時正面朝南。
- 全域物件 `G`（`src/core/g.js`）掛所有系統。模組之間只透過 `G.*`、`G.bus` 事件與 `G.state.S`（純 JSON 存檔）溝通。
- **任何會被玩家改變的東西都要寫進 `G.state.S`**（`G.state.obj(id, v)`、`G.state.flag(id, v)`、`S.puzzles[id]`…），建立時讀回。離開再回來、存檔重開都必須維持原樣。
- 遊戲內時間 `S.time`（當日秒數，過午夜繼續累加；22:14 開始，30:30 = 翌日 06:30 結束）。計時用 `G.clock.at(t, fn)` 或每影格比較，不要用 `Date.now()`。
- 文字一律臺灣正體中文、口語、節制；不劇透、不替玩家下結論（例如寫「封條是紅色的」，不要寫「這證明高啟明掉包」）。年代是 1968 年的虛構港市霧港：沒有電腦與手機，對應物是打孔卡檢索機、電傳打字機、轉盤電話與閉路電視。
- 絕不放無功能的按鈕、假互動、待辦字樣、靜態背景圖。看起來能開的抽屜就要能開。
- 效能：靜態幾何走 `Zone` 的 box/cyl/…（會自動依材質合併）；會動的才用 `node`。每區 ≤ 25 萬三角形、draw call ≤ 150、碰撞盒 ≤ 900；每盞 `zone.light` 都便宜（燈光池動態指派），但同一房間重要光源 ≤ 6。材質只用 `MATERIAL_NAMES` 加顏色選項（同名同選項會共用），少建 `ownMat`。
- 程式風格：緊湊、少註解但每個公開 API 要有一行中文說明；不得出現任何 AI 模型名稱。
- 不要改別人負責的檔案。發現核心有 bug 或缺 API：小而明確的修正可直接改核心檔（保持相容），並在回報中列出。

## 2. 核心檔案

| 檔案 | 內容 |
|---|---|
| `src/main.js` | 啟動順序、主迴圈、開始／讀取 |
| `src/core/*` | `G`、事件匯流排、存讀檔、輸入、時鐘、`dev.js` 測試介面 |
| `src/engine/*` | 渲染與後製、程序化 PBR 材質、Rapier 物理、第一人稱控制器、燈光池、天候、（音訊） |
| `src/world/kit.js` | `Zone`／`Node`：牆、地板、樓梯、欄杆、窗、燈、導航 |
| `src/world/builder.js` | 幾何：box cyl sphere lathe tube torus plane extrude geom solid |
| `src/world/objects.js` | 可互動物件：door drawer hinged slide toggle item physical reading use look ladder trace |
| `src/world/layout.js` | **座標合約**：ZONES、PORTALS、ANCHORS、STAIRS、PHOTO |
| `src/story/data.js` | **案件資料**：證物、物品、工具、證詞、真相時間線、指控表、結局 |
| `src/story/story.js` | 案情進度 API（`G.story`） |
| `src/systems/interact.js` / `inspect.js` / `closeup.js` | 準星互動與搬運／物品 360° 檢視／機關特寫 |
| `src/ui/ui.js`、`src/base.css`、`src/style.css` | 圖層、HUD、字幕、文件、設定 |

動手前請先讀：`g.js`、`kit.js`、`builder.js`、`objects.js`、`layout.js`、`data.js`、`story.js`，以及 `src/areas/_lab.js`（每種物件的用法範例）。

### 2.1 常用 API 摘要

```js
// 幾何（Zone、Node、at() 回傳的 Builder 都有）。at = 底面中心，c = 體中心；mat 寫法 'wood' | ['wood',{color:'#643'}] | THREE.Material
z.box({ at|c, size:[w,h,d], mat, faces:{px,nx,py,ny,pz,nz}, rot, bevel, solid:true }); z.cyl({ at|c, r, r2, h, axis, mat, solid }); z.sphere; z.lathe({ points:[[r,y]…], at, mat }); z.tube({ points, r, mat }); z.torus; z.plane({ c, size, rot, mat }); z.extrude; z.geom(geometry, mat, {c,rot,scale}); z.solid({ c, size, rot })
const B = z.at([x,y,z], yaw);  // 局部座標系；B.world([..]) 轉世界座標
z.wall({ from:[x,z], to:[x,z], y, h, t, mat, faces:{n,s,e,w}, openings:[{ at:距起點, w, h, y }], skirt, rail }); z.floor({ rect:[x0,z0,x1,z1], y, mat, holes }); z.ceiling({ rect, y, holes }); z.stairs(STAIRS.xxx + 選項); z.railing; z.window({ c, w, h, rot(局部+z朝室外), panes }); z.roof(x0,z0,x1,z1,y) // 登記遮雨範圍
const lamp = z.light({ at, color, intensity:8–30, distance, kind:'point'|'spot', dir, shadow, circuit, flicker, mats:[z.glowMat('#ffd9a0',2.4)] });
z.nav({ 'zone.a':[x,y,z] }, [['zone.a','anchor.id'], ['a','b','door.id']]);   // ANCHORS 已事先登記，只需要連線

// 互動
z.door({ id, at, rot, w, h, style:'panel|glass|porthole|metal|vent', double, lock:{ key, msg, when }, label })  // rot 使局部 x 沿門寬
const D = z.drawer({ id, at:[面板中心], rot, size:[w,h,d], lock }); z.item({ parent:D.node, inside:'抽屜id', at:[局部], … })
z.hinged({ id, at:樞紐, axis, angle, build(n), boxes, lock }); z.slide({ id, at, by, turn, build(n), verb, once }); z.toggle({ id, at, rot, lights:[…], circuit, style, onChange })
z.item({ id, name, desc, at, rot, build(B), take:true|false, evidence:'id', item:'id', star:'id', inside, parent, inspect:{ parts, traces, setup, hint }, onTake })
z.physical({ id, label, at, build(B 以重心為原點, 用 solid) }); z.reading({ id, title, pages:[html], style:'paper|book|news|card|slip|type|letter', build|size, evidence, note }); z.look({ id, at, size, label, text:[…] }); z.use({ id, at, size|build, label, verb, use(t), enabled })
z.ladder({ id, at, rot, h, exit, inside, lock }); z.trace({ id, kind:'uv'|'print'|'blood', at, rot, size, draw(ctx,w,h), evidence, label, onReveal })

// 系統
G.story.has/addEvidence/giveItem/hasItem/takeItem/giveTool/hasTool/note/claim/broken/breakClaim/addStar/quest/flag 由 G.state.flag
G.ui.toast(文字, 'item|tool|warn|time'), caption(獨白, 秒, 說話者), document({ title, pages, style }), layer({ … }), choose({ title, options }) → Promise<index|null>, confirm, instrument(id, 標題, 'mountX', { state, onSolve, onClose, image }), tip(id, 文字), fade, card, letterbox, cine
G.inspect.show({ title, desc, build, parts, traces, setup(view), onAccept, onClose }), G.inspect.thumb(key, build, {w,h,rot}) → dataURL
G.closeup.open({ title, hint, cam:{ at, look, fov }, parts:[{ obj, label, verb, use, drag, start, end, wheel, enabled }], onKey, tick, onClose })
G.audio.sfx(名稱, { at, vol, rate }), loop({ id, name, at, zone, vol, range }) → { set, stop }, scene(名稱)
G.lights.circuit(id, on); G.world.current / isVisible(zoneId); G.physics.ray / blocked
```

`inspect` 的 `parts`：`{ id, at, size, rot, label, verb, use(view, spot), drag(dx,dy,view), enabled(view) }`；`setup(view)` 內可用 `view.part(pos, rot, build)`（可動零件，回傳含 `obj` 的建造器）、`view.spot({...})`、`view.animate(dt=>boolean)`、`view.text(字)`、`view.rebuild(build)`、`view.close()`。

## 2.2 效能相關的核心機制

- **物理**（`src/engine/physics.js`）：門與抽屜不動時是 Fixed，`sync()` 時才切成 kinematic；射線用的查詢結構只在碰撞體真的變動時重建；附近沒有醒著的剛體時不跑完整模擬。請一律用 `G.physics` 與 `Node` 的方法改動碰撞體，不要自己呼叫 `world.step()`。
- **看不見的鄰區**（`src/world/sight.js`，由 `tools/sight.cjs` 產生並以像素比對驗證）：`SIGHT['A>B']` 表示站在 A 時，這些門全關著就不必畫 B。列在 `SEALS` 的門會在 `worldready` 時搬到獨立群組，兩側任一區顯示就顯示。
- **小物剔除**（`src/world/cull.js`，`G.cull`）：依螢幕上的大小隱藏遠處的小物件；`G.cull.boxes(openable, nodes)` 讓關著的容器不畫內容物。
- **靜態網格**（`src/world/builder.js` `flushStill()`）：每區共用一組緩衝，每種材質一段，依密度切塊；陰影另以合併網格投影。
- **預熱**（`src/world/warm.js`，`G.warm`）：每影格最多花 3 毫秒把目前與相鄰區域的貼圖送進顯示卡；載入時 `G.render.precompile()` 先編譯著色器。

## 3. 系統模組合約（`src/main.js` 的 SYSTEMS）

每個模組匯出工廠函式，回傳物件會掛上 `G.<名稱>`。`ready()` 在所有區域建好後呼叫一次；`update(dt)` 每影格呼叫（遊戲中才會）。載入順序：audio, tools, puzzles, npcs, dialogue, journal, board, recon, events, finale, prologue。**區域在 build() 期間可能呼叫 tools／puzzles／recon.console 的建造方法**，其餘系統要等 ready。

### G.audio　`src/engine/audio.js`
`start(場景?)`、`volumes()`、`update(dt)`、`sfx(name,{at,vol,rate})`、`footstep(surface,vol,pos)`、`impact(kind,vol,pos)`、`cloth()`、`loop({id,name,at,zone,vol,range})→{set(v),move(p),stop()}`、`scene(name)`、`tension(0–1)`、`tape(kind,{at})`。
可用 sfx 名稱：dooropen doorclose doorshut metaldoor metalshut unlock locked drawer drawershut cabinet cabinetshut furniture switch breaker pickup paper ladder throw climb evidence star clue uiopen uiclose tick brush spray shutter flash dial dialback ring busy pickupphone hangup coin safeclick safeopen buzz spark projector reel bell horn thunder glass crowbar plank water steam knock footupstairs engine carstart cardoor whistle sting heartbeat typewriter punch lever ratchet mirror splash growl gull telex static beep。
loop 名稱：rain rainroof rainwindow wind sea hum fridge projector clock drip boiler neon radio jazz crowd boat fire steam static ventilation buzz。

### G.tools　`src/systems/tools.js`
- `active`（`null` 或工具 id）、`select(id)`、`holster()`；數字鍵 1–7、G 收起、C 相機、F 手電筒。手上看得到 3D 工具模型。
- `addTrace(zone, o)`（由 `zone.trace` 呼叫）：uv／print／blood 痕跡，依工具、角度、距離與亮度顯現；結果存 `S.obj['tr:'+id]`，發 `trace` 事件 `{id,kind}`。
- 相機：`capture()` → `S.photos` 一筆 `{id,t,url,p,look,fov,zone,tags,keep}`；`photo` 事件。`tags` 是畫面中可辨識的目標 id（互動目標 `photoTag`、NPC、`addSubject({id,at|obj,r,label})`）。
- 機位比對：`addVantage({ id, zone, pos:[x,y,z], r, look:[x,y,z], fov, photo:'zhaophoto', onMatch(), onNear() })`；持有該照片時，舉相機可疊上半透明原照片（R 切換）對齊。
- `renderShot({ pos, look, fov, w, h, figures:[{id, at, yaw, pose, hold}], time, mono, crop })` → canvas（在真實場景裡即時拍出「照片」）。`photo(id)` → 有快取的 canvas：`'zhaophoto'`（裁切版）、`'negative'`（完整版）、其他 id 取玩家照片。`photoMat(id)` → 可貼在模型上的材質。
- 錄音機：`record({ id, label, src, secs })`；附近有對話或聲源時可錄，存 `S.recordings`。望遠鏡：8–14 倍，滾輪調整。放大鏡：近距離放大；與 `magnifier` 痕跡搭配（`addTrace` kind:'magnifier'）。

### G.puzzles　`src/puzzles/index.js`（每種機關一個檔案）
全部是「在場景裡建出實體機關＋完整邏輯＋存檔＋音效」，由區域模組呼叫。第一參數為 zone；`at`/`rot` 同一般物件（局部 +z 朝使用者）。清單見 §5。

### G.npcs　`src/npc/npc.js`（外觀 `figure.js`、行程 `schedule.js`）
- `list: Map(id→npc)`、`get(id)`；npc：`{ id, name, pos:Vector3, yaw, zone, activity, mood, talking, trust, alert, stress, asked, memory }`（後五項存 `S.npc[id]`）。
- `figure(id, { pose, hold }) → THREE.Group`（獨立的靜態人偶，給照片、重建、結局、監視錄影使用；`setPose(group, pose, t)`）。pose：stand walk run sit lean smoke phone point arms desk write sing crouch look hold carry kneel cower。hold：reel_white reel_black tin camera cigarette cup papers mic umbrella torch phone。
- `goto(id, anchor, { run, then, wait })`、`place(id, anchor)`、`say(id, 文字, 秒)`、`lookAt(id, v)`、`hold(id, 物)`、`override(id, { at, activity, until })`、`release(id)`、`sees(id, point)`、`near(id, 公尺)`、`remember(id, 事件, 資料)`。
- 會走路、開門、上樓梯、依時間換位置；看見玩家闖入私人區域或被跟蹤會提高警戒；事件：`npcarrive {id,anchor}`、`npcsee {id,what}`、`npctail {id}`。

### G.dialogue　`src/npc/dialogue.js`（劇本 `src/npc/scripts/<id>.js`）
`talk(id)`、`active`、`end()`、`phoneCall(id 或 腳本)`。3D 對話：鏡頭對準說話者、選項、出示證物（可多選）、追問、施壓、安撫、沉默、離開；信任／警戒／壓力影響回應；問題次序影響回答；可錄音。揭穿走 `G.story.breakClaim`。

### G.journal　`src/ui/journal.js`　／　G.board　`src/ui/board.js`
`journal.open('bag'|'map'|'notes'|'photos')`（Tab／M／J）：背包（3D 縮圖、重新檢視、組合）、分樓層地圖、筆記（自動＋手寫）、相簿。`board.open()`（Q）：證物／人物／照片／筆記卡拖曳、紅線與標籤、時間線頁、矛盾標記頁、假說頁、提出指控。

### G.recon　`src/systems/recon.js`（監視錄影 `cctv.js`）
`open() close() active`　`score() → {placed, agree, conflict}`（結局評分用）　`camera(id, on?)` 讀寫監視鏡頭電源（lobby corrE alley stage foyer）　`spot(zone, {at, rot, id})` 劇場模型桌。
`open()`（K 或推理板、舞台上的重建點）：真 3D 場景重建。`console(zone,{at,rot})`：監視器控制台（即時鏡頭＋錄影回放分析）。

### G.events　`src/systems/events.js`
依時間、位置、旗標觸發動態事件；`fire(id)`、`done(id)`；狀態存 `S.events`。

### G.finale　`src/story/finale.js`　／　G.prologue　`src/story/prologue.js`
`finale.accuse(方式)`（board|phone|police）、`finale.end(結局id)`、`finale.archive()`、`finale.after()`、`finale.report()`。`prologue.play() → Promise`。

### 過場與事件補充（區域與系統都會用到）
- `src/story/cine.js`：`playShots(shots,opt)`（結局短片，機位與演員都在真實場景裡）、`director({zone,figs,lights})`（舞台對質）、`actor({id,at,yaw,pose,hold})`、`lamp(zoneId,{…})`、`audience()`、`screenCard()`。過場期間 `G.view(camera,dt)` 接管鏡頭、`G.world.pinned` 固定目前區域、`G.ui.cine(true)` 關閉互動。
- 觀眾席模組要提供：`G.world.hallSeats = [[x,座面下地板y,z,微轉yaw],…]`、`G.world.seatB07 = [x,y,z]`（B 排 07 的地板座標，玩家序幕坐的位置）、`G.world.curtain = { amount, set(0–1), go(0–1, 秒) }`（0 閉、1 全開，平常 .15；狀態不必存檔）。
- `G.player.hidden = true/false`：躲藏點（`gao.hide`、床底、布幕後…）設定；為真時 NPC 看不見玩家。
- `G.interact.sealed`：序幕期間停用互動。
- 事件 `hourlight {h}`：每個遊戲整點發出一次，h 為 1–12（燈塔報時燈號用）。
- 事件新增旗標：gaoSeenAtLocker gaoSeenReel gaoGone ferryTaken tailPhoto anonCall bribeOffer bribeRefused gaoSlip hidShen gaoKnowsOld mirrorOpen reelRecovered。
- 電話來電劇本：`G.puzzles.ring(phoneId, { id, name, lines:[[說話者id或null, 文字],…], onEnd(answered) })`；互動 id 為 `phone.<id>`。
- 音訊補充：`G.audio.loops`（Map）、`murmur(人物id, 秒, {at,vol,phone})`、`duck(on)`；`zone.music` 決定配樂場景，`zone.reverb` 決定殘響。

### 事件（G.bus）
evidence{id} evidence:<id> item{id} itemused tool{id} note claim{id} claimbroken{id,by} fullbreak{who} star{id} quest{id,stage} flag{id,v} flag:<id> zone{zone,from} discover(zone) openable{id,open} unlock{id} locked{id} use{id,target} take{id,def} read{id} carry drop impact{node,force} trace{id,kind} photo{photo} circuit{id,on} minute(分) dawn timeskip saved prefs resume worldready focus(target) inspect inspectend npcarrive npcsee npctail dialogue{id,on} solve{id}（謎題完成） ending{id}

## 4. 測試

```bash
node tools/play.cjs --areas=你的區域,相鄰區域 --q=low --out=/tmp/…/shots 你的腳本.cjs
```
腳本 `module.exports = async ({ page, dev, shot, log }) => {…}`；`dev(fn, …args)` 在頁面執行 `fn(__dev, …args)`。`__dev`：`start({at:[x,y,z,yaw]})`、`tp`、`look(x,y,z)`、`step(秒)`、`use(id)`（真的對準再按 E，回傳實際對到的 id）、`force(id)`、`walk(x,z)`（真實碰撞行走）、`walkNav(a,b)`（沿導航走並開門）、`navCheck([zoneIds])`、`targets(zone)`、`press(action)`、`key('KeyE')`、`info()`。`shot(名)` 存 PNG；**務必用 Read 打開截圖親眼檢查**。畫質檢查用 `--q=high --size=1280x720`。機器只有 4 核心且多人共用，截圖不要太多、不要同時開多個瀏覽器。`--areas` 省略時載入全部已存在的區域。測試腳本與截圖放在自己的暫存目錄，不要放進專案。

其他工具（都不必開瀏覽器，數十秒內可以檢查全世界；測試台是 `tools/sim.mjs`，使用真實的物理、玩家、互動、導航與謎題程式）：

```bash
AREAS=all node tools/walk.mjs            # 每一段路雙向走一次
AREAS=all node tools/reach.mjs lobby     # 每個互動目標是否能從走得到的站位對準
node tools/sight.cjs                     # （瀏覽器）重新產生並驗證 src/world/sight.js
```
