# 道具目錄

## 室內　`src/props/interior.js`

`import { I } from '../props/interior.js'`；呼叫 `I.名稱(z, { id, at:[x,y,z], rot, … })`。`z` 可為 Zone、`z.at(…)` 或 Node（純 Builder 只會得到靜態外觀）。

- `at` ＝**落地面中心**，局部 **+z 為正面**（人站的那一側）。例外都在表中註明：掛牆物 at＝牆面上的點（+z 朝室內，**要給牆的表面座標**：牆厚 `t` 時是牆線往內 t/2），天花物 at＝天花板點（往下垂）。
- 尺寸寫 寬(x)×深(z)×高(y)，公尺。落地家具自帶碰撞；桌上小物沒有碰撞。
- **給 `id` 才會有互動與存檔**，不給就是合併進區域網格的靜態擺設（省 draw call；純裝飾請不要給 id）。互動 id 一律是 `id` 加後綴，例：`office.desk` → `office.desk.d0`。
- 顏色 `color`、材質 `mat`（材質規格，如 `['painted',{color}]`）、互動名稱 `label` 幾乎每件都收。小件請勿用 `painted`，剝漆紋太大；要漆面就只給 `color`。
- 上鎖：抽屜與門收 `locks:{ d0:{key:'物品id', msg:'鎖住了。'}, doorL:{…} }`（內容同 `zone.drawer`／`hinged` 的 `lock`）；單一鎖用 `lock`。

**回傳值共通**：`{ B, W(局部點)→世界座標, h, … }`。`on(x,z,up)` → 檯面上的世界座標；`shelf(i,x,z,up)`、`floor(…)`、`inside(…)`、`under(…)` 也都是世界座標，直接當 `at` 用（物件本身的 `rot` 要自己加上家具的 rot）。
`drawers[i]` ＝ `{ id, node, op, space:[寬,高,深], floor }`：抽屜原點在面板中心，內底 y＝`floor`，往裡是 **−z**，可放範圍 z ∈ [−space[2], −.03]。`doors[i]` ＝ `{ id, node, op }`。

```js
const d = I.desk(z, { id: 'office.desk', at: [2, 0, 1], rot: Math.PI });
z.item({ id: 'office.note', name: '便條', parent: d.drawers[0].node, inside: d.drawers[0].id, at: [0, d.drawers[0].floor + .003, -.2], build });
const w = I.wardrobe(z, { id: 'room.w', at: [0, 0, -2] });
z.item({ id: 'room.box', name: '鐵盒', at: w.floor(.3, .1), inside: 'room.w.doorR', build });          // 開門才拿得到
const b = I.bed(z, { id: 'room.bed', at: [2, 0, 0], lift: true });
z.item({ id: 'room.letter', name: '信', at: b.under(0, .2, .003), inside: b.mattress.id, build });     // 掀床墊才看得到
```

### 桌
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `desk` | 1.5×.74×.77 | `{w,d,h, pedestals:'both'\|'left'\|'right', rows:3, leather:色\|false, handle, color, mat}` → `drawers`：d0 中央 .57×.04×.53；左櫃 d1 .31×.08×.56、d2 .31×.14×.56、d3 .31×.25×.56；右櫃 d4–d6 同左。單櫃時 d0 寬 .92 |
| `writingTable` | 1.1×.58×.75 | `{count:1\|2 抽屜數, leather}` → d0 .87×.05×.40 |
| `sideTable` | ⌀.48×.6 | `{r, h, round:true, lace}` |
| `nightstand` | .44×.38×.58 | `{door}` → d0 .33×.07×.28；下層 `shelf(0,x,z)` 淨空 .38×.27×.28，`door:true` 加小門（`id.door`） |
| `cafeTable` | ⌀.68×.73 | `{r, h, top:材質}` 大理石面鑄鐵腳 |
| `longTable` | 2.2×.8×.76 | `{w, d, h, shelf:下層板}`；`shelf(0,x,z)` 僅 `shelf:true` 時有板 |
| `diningTable` | 1.6×.9×.76 | `{cloth:桌巾色, drop}` |
| `coffeeTable` | 1.1×.52×.42 | `{glass, rack:雜誌層}`；`shelf(0,x,z)` |

### 椅與床
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `chair` | .44×.5×.93，座高 .45 | `{seat:'wood'\|'leather'\|'velvet', back:'slat'\|'splat'\|'ladder', fabric:色}`；`id` 可拉開；**`sit:'互動id'`** 可坐下（所有座椅同此） |
| `bentwood` | .4×.48×.91 | 曲木椅，`{seat}`，同上 |
| `officeChair` | .52×.54×.92 | `id` 可轉（記住角度），`{fabric, turn:初始角}` |
| `sofa` | 雙人 1.56×.82×.89；三人 2.14；`modern` 雙人 1.36×.75×.79 | `{seats:1–3, kind:'leather'\|'velvet'\|'fabric', style:'club'\|'modern', lift:true}` → `on(x,z)` 座面；lift 時最左坐墊可掀（`id.lift`）：`under.at(x,z,up)`、`inside:under.inside`，空間 .5×.55 |
| `armchair` | .92×.82×.89 | 單人沙發，選項同 sofa |
| `chaise` | 1.75×.66×.82 | 高枕在 −x；`{kind}` |
| `stool` | ⌀.32×.45（tufted ⌀.44） | `{style:'wood'\|'tufted'\|'piano', h, r, fringe}`；`id` 可推開；`on()` |
| `barStool` | ⌀.4×.8 | `id` 可轉 |
| `bed` | 1.1×2.15（雙人 1.65），頭板高 1.07、床面約 .5 | 床頭朝 **−z**。`{double, style:'wood'\|'brass', blanket:色, bare:無毯, messy, lift:true, side:'left'\|'right'}` → `mattress:{id:'….mattress'}`、`under(x,z)` 床板上（|x|<.4、|z|<.85）、`on(x,z)`、`below(x,z)` 床底地面（淨高約 .28；離床側 .6 m 以上蹲下才看得到，物件別放太裡面） |

### 櫃
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `wardrobe` | 1.3×.66×2.22 | `id.doorL`、`id.doorR`、`id.clothes`（衣服向兩側撥開）。`{clothes:8 件數\|0, kinds, palette, back:'panel'\|'none'\|'door', backId, backLabel, backLock, onBack, inlay}` → `floor(x,z)`、`space` 1.18×1.95×.54、`at(x,y,z)`、`back`。背板 `door`：開口 .92×1.9，撥開衣服後才推得動，往 −z 開（牆上要留洞）；`none`＝直接露出牆洞 |
| `chest` | .96×.5×.96 | `{rows:4, split:true, marble, inlay}` → d0、d1（上層左右）.37×.11×.36；d2 .81×.13、d3 .81×.15、d4 .81×.17（深皆 .36） |
| `vanity` | 1.33×.52×.76（含鏡 1.69） | `{mirror:'oval'\|'tri'\|'rect'\|false, bulbs:true(id.bulbs), marble, inlay}` → d0 中央 .50×.05×.38；d1、d2 左、d3、d4 右 各 .25×.24×.38；`mirror`（可 `.fog(0–1)`）、`light` |
| `bookshelf` | 1.0×.34×2.02 | `{shelves:5, fill:.94, seed, gaps:[[層,x,寬]…], empty:[層…], glass:上半玻璃門 doorL/R, solidBooks}` → `shelf(層,x,z)`，層高淨空 .36，`shelfY`。放可讀的書：先 `gaps:[[2,.1,.06]]`，再用 `shelf(2,.1)` |
| `filing` | .46×.64×(抽屜數×.31+.08) | `{drawers:2–4, labels:[…], files:false, locks}` → 每抽 .37×.25×.51（有吊掛夾時物件放最前 z≈−.06 或 `files:false`） |
| `glassCabinet` | 1.02×.47×1.78 | `id.doorL/R` 玻璃門、`id.lowL/R` 下櫃。`{shelves:4, light:true, circuit}` → `shelf(i,x,z)` 淨空 .33、`low(x,z)`、`light` |
| `showcase` | 1.5×.55×.98 | 玻璃櫃檯，顧客在 +z，店員側拉門 `id.back`。`{light}` → `shelf(0\|1,x,z)`、`on()` |
| `wallCupboard` | .8×.34×.62 | at＝櫃底中心、背貼牆。`id.door0/1`。`{shelves:2, glass, mirror 藥櫃, single, bulbs}` → `shelf(i,x,z)` 淨空 .29 |

### 廚房與浴室
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `kitchen` | 深 .62、檯高 .84、磚牆至 1.28 | `{units:['drawers'(.45),'door'(.45),'doors'(.8),'sink'(.9),'open'(.6),['gap',寬]], top, splash:true, tile:色, sink:'steel', color, onTap(on)}` 由左至右置中排列。id：`id.u{i}.d{k}`、`id.u{i}.doorL/R`、`id.tap`（有水柱與水聲）→ `units[i]:{x, w, drawers, doors, floor(x,z), shelf?, sink?(x,z)}`、`tap:{on,set}`。櫃內淨空＝單元寬−.04 × 約 .5 × `clear` |
| `stove` | .6×.58×.86；table 型 .62×.38×.12 | `{style:'range'\|'table', burners, lit:[i…], guard(i)→false 擋下, onFire(i,on), ovenLock, onOven}` 旋鈕 `id.k{i}`（藍焰）、烤箱 `id.oven` → `burner(i,up)`、`oven.inside(x,z)` 層架／`oven.floor(x,z)`，淨空 .5×.45，架上高 .33 |
| `fridge` | .62×.65×1.42 | `id.door` 開門亮燈。`{side:-1\|1 樞紐, food:true, color, brand, lock, hum, onOpen}` → `shelf(0–3,x,z)` 淨高 .20/.20/.18/.10、寬 .5、深 .45；要自己放東西請 `food:false` |
| `bathtub` | 1.7×.76×.77 | 長邊沿 x、水龍頭在 −x 端 `id.tap`。`{water:0–1, feet, onTap}` → `inside(x,z)` |
| `basin` | .56×.44×.96 | 背貼牆。`{style:'pedestal'\|'wall', soap, onTap}` `id.tap` → `bowl(x,z)`、`tap` |
| `toilet` | .46×.69×.8；high 高 2.14 | 背貼牆。`{style:'low'\|'high', open, onFlush, onTank}` `id.lid`、`id.flush`、`id.tank`（low 才有）→ `tank.inside(x,up)` 水面下藏物空間約 .35×.11×.12，`inside:tank.id` |
| `radiator` | .97×.16×.66 | `{w, h}` |
| `ceilingFan` | ⌀1.24，垂 1.0 | at＝天花。`{on:true, speed, drop, r, cord}`；`id` 拉繩開關 → `set(on)` |
| `fireplace` | 1.58×.74(含爐台石)×1.16 | 背貼牆。`{lit, guard, onChange, color}`；`id` 點火／悶熄 → `light`、`set(on)`、`hearth(x,z)` 爐前、`on(x,z)` 爐台面 |

### 燈
全部回傳 `{ light, set(on, quiet), on(讀目前狀態), target }`；共同參數 `{ id(燈上開關), on:true, circuit, intensity, distance, color, flicker, shade }`。`circuit` 停電時自動熄。
| 函式 | 尺寸 | 參數 |
|---|---|---|
| `tableLamp` | ⌀.3×.48 | `style:'pleat'\|'glass'\|'silk'\|'ceramic'`、`cord`、`scale`；at＝桌面 |
| `bankerLamp` | .3×.2×.37 | 綠玻璃罩，at＝桌面 |
| `floorLamp` | ⌀.5×1.6 | `style:'silk'\|'arc'\|'reading'` |
| `sconce` | .34×.17×.25 | at＝牆面（高約 1.7）；`style:'candle'\|'glass'\|'shell'` |
| `pendant` | ⌀.38，垂 `drop:.8` | at＝天花；`style:'enamel'\|'globe'\|'cone'\|'lantern'`、`r`、`pull` 拉繩 |
| `chandelier` | ⌀1.1，垂 `drop:1.1` | at＝天花；`arms:8, r:.5, crystals:true` |
| `fluorescent` | 1.2×.2 | at＝天花；`l, tubes:1\|2, drop, bad:true`（閃爍嗡鳴）、`cord` 拉繩 |
| `bulb` | 垂 `drop:.6` | at＝天花；`sway` |
| `candle` | .16×.14×.16 | at＝放置面；`holder:'saucer'\|'stick'\|'none', n, h`；`id` 點燃／吹熄 |

### 布置
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `curtains` | `w:1.8, h:2.2`，凸出 .14 | at＝**窗簾桿中心**（牆面）。`{kind:'velvet'\|'fabric', color, sheer 白紗, valance 幔頭, open, onOpen, onClose}` → `op`；兩片都可操作 |
| `blinds` | `w:1.2, h:1.4` | at＝上緣中心。`{open, onChange}` → `set` |
| `rug` | `w:2.2, d:1.45` | `{kind:'persian'\|'deco'\|'plain', round, color, slide:[dx,dz] 推開 \| fold:.3 捲起後剩下的比例（−x 邊固定，由 +x 邊捲回）}` → `op`。底下的東西給 `inside:id` |
| `picture` | 畫心 `w:.6, h:.44` | at＝畫心、牆面。`{scene:'sea'\|'mountain'\|'flowers'\|'portrait'\|'harbor'\|'ink' \| art:'檔名',crop \| draw(ctx,w,h), frame:'gilt'\|'wood'\|'black'\|'thin', matte, plate:銘牌字, tilt}`；`id` 可像門掀開（`side`、`angle`、`onOpen`）→ `op`，後面藏物給 `inside:id` |
| `mirror` | 鏡面 `w:.5, h:.7` | at＝鏡心、牆面。`{shape:'rect'\|'oval', frame:'gilt'\|'wood'\|'none', age:0–1}` → `glass.refresh()`、`fog(0–1)` 起霧。**真的反射房間**（進區域或開關燈時重拍），每區建議 ≤3 面 |
| `wallClock` | ⌀.36（school 高 .6） | at＝鐘心、牆面。讀 `G.clock`：`{offsetSeconds:-180, stopped:[時,分], style:'school'\|'round'\|'station', second, tick}` |
| `mantelClock` | .42×.1×.22 | at＝放置面。`{style:'tambour'\|'carriage', offsetSeconds, stopped}` |
| `coatRack` | ⌀.6×1.82 | `{coats:0–4, hat}` |
| `hookRail` | (.16×hooks+.06)×.1 | at＝板心、牆面（高約 1.7）。`{hooks:5, coats}` → `hook(i)` |
| `umbrellaStand` | ⌀.28×.5（含傘 .93） | `{style:'metal', umbrellas}` |
| `vase` | ⌀.12×.24（含花 .54） | at＝放置面。`{flowers:'lily'\|'rose'\|'chrysanthemum'\|'dry'\|'none', vase:'blue'\|'green'\|'clear'\|'brass', count, petal:色}` |
| `plant` | 高 rubber 1.3、palm 1.5、fern .62、orchid .55、aspidistra .8 | `{kind, h, pot:色, glaze}` |
| `noticeBoard` | 1.1×.75 | at＝板心。`{papers:5, title, felt:色}` → `pin(x,y)` |
| `calendar` | .3×.46；tear .18×.26 | at＝中心。`{style:'wall'\|'tear', month:11, year:1968, day, shop}` |
| `screen` | 1.76×.2×1.75 | `{panels:4, pw:.48, fold, scene \| art \| draw \| color}` |
| `doormat` | .75×.45 | `{text}` |
| `keyRack` | .86×.16×.56 | at＝底緣中心、牆面。`{rows:3, cols:6, first:201, floors, missing:[203]}` → `slot(號)` 放信的格子、`hook(號)` 掛鑰匙處 |

### 小物（at＝放置面；多半無 id、純靜態）
| 函式 | 參數 |
|---|---|
| `cup` `{color, fill}`、`glass` `{kind:'tumbler'\|'highball'\|'wine'\|'shot'\|'coupe', fill:色, level}`、`bottle` `{kind:'whisky'\|'wine'\|'sorghum'\|'beer'\|'soda'\|'perfume', label, level}`、`bottles` `{w:.8}` 一排、`plate` `{food:'cake'\|'bun'\|'rice'}`、`teapot`、`teaSet` ⌀.38 `{cups:3}`、`ashtray` `{butts}` | |
| `thermos` ⌀.12×.33、`kettle` ⌀.2×.23 | `physical:true`＋`id` 可搬 |
| `books` .18×.25 `{n:4}` → `h, on()`、`papers` `{n, kind:'letter'\|'ledger'\|'blank'\|'news', spread, size}`、`penCup`、`inkwell` | |
| `suitcase` .62×.42×.19 | `id` 可掀 `{lock, tags, lining}` → `inside(x,z)` 空間 .52×.10×.36；`stand:true` 直立（不可開） |
| `wastebasket` ⌀.27×.3 | 開口。`{style:'metal', papers:紙團數}` → `inside(x,z,up)` 內底（內徑約 .2） |
| `trashBin` ⌀.42×.65 | 蓋 `id.lid` → `inside()` 內徑 .34 |
| `box` .44×.34×.32、`crate` .56×.46×.46 | `{text}`；`physical:true`＋`id` 可搬、可踩；`box` 有 `open:true` |
| `cashRegister` .51×.44×.53 | `id` 搖把（抽屜彈開、`onRing`）、`id.drawer`；`{price:'0.00', lock}` → `drawer:{node, inside:id}` 分格深約 .05 |
| `bell` ⌀.1×.07 | `id` 按鈴 `{onRing}` |

### 器物（at＝放置面或地面）
| 函式 | 尺寸 | 參數與回傳 |
|---|---|---|
| `phone` | .16×.2×.17 | 靜態外觀；`{color, handset, dial, cord}`。可撥打的用謎題模組 |
| `typewriter` | .41×.34×.38 | `id` 可敲。`{text:紙上文字, paper:false, onType(次數), enabled}` |
| `radio` | .44×.22×.28；bakelite .32×.22×.21 | `id` 開關。`{style:'wood'\|'bakelite', on, sound:'radio', brand, vol, range, onChange(on)}` → `set, on, top()` |
| `recordPlayer` | .42×.5(含掀蓋)×.48，機身高 .13 | `id` 播放：唱盤轉、唱臂落下。`{label:曲名, disc:false, sound:'jazz', guard()→false 擋下, onPlay(on)}` → `set, on` |
| `tv` | .62×.42×.92（天線 1.36）；`legs:false` 高 .5 | `id` 開關。`{draw(ctx,192,144,t) 自訂畫面, on, circuit, antenna:false}` → `set, on, light, top()` |
| `sewingMachine` | .9×.43×1.03，桌高 .74 | `id` 踩踏板 `{onSew}`；`id.d0`、`id.d1` 小抽屜 .08×.07×.28 |
| `piano` | 1.48×.63×1.3 | 琴蓋 `id.lid`，掀開後 `id.keys` 可彈 `{onPlay(n), open, music:false}` |

### 可直接取用的零件（同檔匯出，第一個參數為 Builder）
- `phoneModel(B, { color, handset:true, dial:true, cord:true })`：電話機，原點＝底面中心、+z 朝人。要自己轉撥盤、拿話筒時把 `dial`、`handset` 設 false，再用 `phoneDial(B)` 建在節點原點 `PHONE.dial`、傾角 `[PHONE.faceTilt,0,0]`，`phoneHandset(B)` 建在 `PHONE.cradle`。`PHONE.angle(i)`＝第 i 孔（`PHONE.digits[i]`）的角度，孔心半徑 `PHONE.hole`；撥號＝繞局部 z **負向**轉到 `PHONE.stop`。
- `ware.cup|glass|bottle|plate|teapot|ashtray|thermos|kettle(B,x,y,z,opt)`、`food.milk|eggs|fish|cabbage|pot|sauce(B,x,y,z)`、`paperBall(B,x,y,z,…)`、`book`／`bookFlat`（平放書）、`garment(B,x,y,z,{kind:'coat'|'suit'|'dress'|'shirt'|'cheongsam', color, hook})`、`umbrella`、`fedora`、`roomKey(B)`（原點＝掛鉤）、`bouquet`。
- 材質：`labelMat('文字',{w,h,bg,fg,size,border})` 小標籤（同文字共用）、`sheetMat(kind,seed)` 紙張、`artMat(opt,w,h)`、`paintingMat(scene,比例)`、`rugMat`。
- 機構：`openable(P,{id,parts,label,verb,back})`、`switchable`、`drawer`、`leafDoor`、`tween(秒,fn(k,t),done)`、`ctx(z,o)`、`part`、`mirrorGlass(P,c,{w,h})`、`tap(P,p,{id,reach,to})`、`waterColumn`、`flameDrop`。

### 效能
靜態件全部合併。會動的每件約多 2–4 個 draw call；較重的組合：`kitchen` 三單元 38、`vanity` 24、`stove` 19、`desk`(兩櫃) 17、`filing`(3) 17、`fridge` 14、`wardrobe` 13。一個區域上限 150，背景家具請省略 `id`。三角面最重：`wardrobe` 約 2 萬（衣服，`clothes:0` 可省）、`bookshelf` 1.1 萬、`sofa` 1 萬、`phone` 1 萬、`chandelier` 1 萬。

## 室外與工業　`src/props/exterior.js`

`import { X } from '../props/exterior.js'`；呼叫 `X.名稱(z, { at:[x,y,z], rot, … })`。`z` 必須是 Zone。`at` 為**地面中心**，局部 **+z 為正面**（另註明者例外：招牌、窗、雨棚等掛牆物的 `at` 是牆面上的指定點，+z 朝外）。尺寸寫法為 寬(x)×高(y)×深(z)，單位公尺。除非寫明 `solid:false`，落地物件自帶碰撞。回傳值都含 `B`（該物件的局部 Builder，可 `B.world([x,y,z])` 取世界座標再放東西）。凡有 `id` 者會登記互動並存檔；不給 `id` 就只是靜態擺設（合併進區域網格，最省）。

### 街道
| 函式 | 參數與回傳 |
|---|---|
| `lamp` | `{style:'post'\|'double'\|'wall'\|'hang', h:3.7, drop(hang 垂下長度), color, intensity:16, distance:12, circuit, flicker, halo:true, wet:true(地上濕光)}` → `{light}`（雙頭燈只有一盞實際光源）。wall／hang 的 at 是牆上（天花）固定點 |
| `neon` | at＝招牌中心。`{text, size:.46(字高), vertical:true, color, border:色, back:'box'\|'frame'\|'none', double:true(兩面), blade:true(側掛，招牌面朝 ±x，牆在 −z), sub, flicker:0–1, circuit, light:true}` → `{light, mats, w, h, set(on)}`。字是真的立體燈管 |
| `letters` | at＝字列中心。`{text, size:.5, depth:.05, mat, gap:.12, vertical, lit:色, circuit}` 立體字 |
| `signboard` | at＝中心。`{w, h, text, sub, color, bg, vertical, frame, lamp:true}` 手繪木招牌 |
| `awning` | at＝牆面、雨棚**上緣**中點。`{w, d:1.2, drop:.6(前緣比後緣低), colors:[a,b], text, valance:.22}` 條紋、微垂 |
| `shopfront` | `{w:3.2, h:2.9, style:'shutter'\|'window'\|'boarded', name, goods:'clocks'\|'tailor'\|'radio'\|'books'\|'herbs'\|'cakes', lit, circuit, seed}` 厚 .5，背面貼牆 |
| `facade` | at＝牆腳中點、牆的**外表面**，+z 朝街。`{w, h, floors, cols, base:一樓高, mat, baseMat:一樓另用材質, trim, lit:.4(亮燈比例), seed, skip:[[樓,欄]…], win:[寬,高], cornice:true, balcony:[[樓,欄]…], openings:[{x,y,w,h}] 完全穿透的門窗洞（x＝洞中心、y＝洞底）, grille, solid:true, t:.3}` → `{windows:[{at,lit}], h}` |
| `parapet` | `{from:[x,z], to:[x,z], y, h:.9, t:.25, mat, cap}` |
| `waterTank` 2.2×3.4×2.2、`chimney` `{h:2.4, pots, smoke:true}`、`antenna` `{h:2.6}`、`ventilator` `{r:.32, h:1, speed}`（會轉）、`skylight` `{w:2.4, d:1.6, glow}`、`coop` 2×1.9×1.2 鴿舍 | 屋頂物件。`coop {id}` 門可開 → `{op, node, inside:[巢箱世界座標…]}`，藏物請給 `inside:id` |
| `drainpipe`、`gutter` | 落水管 at＝牆腳 `{h, r, elbow:true}`；屋簷天溝 `{from:[x,z], to:[x,z], y, r}` |
| `grate` | `{id, style:'grate'\|'manhole', w:.62, d:.62, depth:.5, lock, verb}` → `{op, node, inside}` 有 id 時可掀，`inside`＝坑底局部原點的 Node（放東西用 `parent:inside, inside:id`）。at 為路面高度，坑洞往下 depth（地面請留洞，或直接擺在實心路面上：坑底做成 2 cm 內的假深度不需要留洞時給 `depth:0`） |
| `phoneBooth` | 1×2.45×1。`{id, circuit}` → `{op, node, light, phoneAt:[世界座標], phoneRot}` 可走進去，門在 +z（會把擋路的人輕輕推開），電話機由謎題模組掛在 phoneAt |
| `busStop`、`bench` `{w:1.6, style:'park'\|'iron'\|'plain'}`、`newsstand` 2.4×2.3×1.2、`bollard`、`hydrant`、`barrier` `{w}` | |
| `trashCan` | .52×.82。`{id}` 蓋子可掀；`{id, loose:true}` 蓋子是可搬走的剛體 → `{op, node, inside:[世界座標]}`；`bin {w}` 大型垃圾箱 |
| `crate` | `{size:[.6,.5,.6], id, label, variant:'plain'\|'ice'\|'film'\|'fruit'}` 有 id＝可搬動的剛體；`barrel` `{id, mat:'wood'\|'oil'}` .58×.88；`pallet` 1.1×.13×.9；`crates {n, seed}` 靜態堆疊 |
| `ladderPiece` `{h:2.4, lean:.25}`、`bicycle` 1.75 長、`handcart` | |
| `sedan` | 1.76×1.44×4.7，車頭 +z，駕駛座在 +x（左駕）。`{color, id, trunkLock, doorLock, plate, lamps:false, circuit}` → `{trunk:{op,node}, door:{op,node}, glove:{op,node,inside:Node}, trunkInside:Node, seat:[世界座標], lights}`；id 給 `car` 時互動 id 為 `car.trunk`、`car.door`、`car.glove`（置物箱要先開車門）。行李廂淨空 1.3×.36×.85：物件掛 `parent:trunkInside, inside:'car.trunk'`（原點＝廂底中心）；置物箱物件掛 `parent:glove.inside, inside:'car.glove'`。不給 id＝關著的靜態車（省 13 個 draw call）。車門側（+x）請留 1.2 m |
| `taxi`、`van` `{text, color}` | 1.76×1.6×4.7、1.8×2×4.3，靜態 |
| `tramPole` `{h:6.5, arm:2.2, lamp:true, circuit}` → `{light, wireAt:[[世界座標],[…]]}`、`wires` `{from:[x,y,z], to:[x,y,z], n:1, sag:.4, r, gap}` | 桿到桿：`wires({ from:a.wireAt[0], to:b.wireAt[0] })` |
| `puddle` | `{w:1.6, d:1.1, seed, glow:色}`；`kerb {from:[x,z], to:[x,z], y, h:.14, w:.3, gutter:true}` 濕石緣與水溝 |

### 港邊
| 函式 | 參數與回傳 |
|---|---|
| `ferry` | 「海燕號」24×（船桅 9.5）×6.2，船頭 +x，+z 舷靠碼頭。at＝船身中心、y＝碼頭地面高。`{id, name, water:-1.2(水面相對 at.y), lit:true, circuit, gangway:true, gangTo:4.7(舷梯落點的局部 z), reflect(水面倒影), lineTo:[[x,y,z]…繫船柱]}` → `{B, node, lights, deckY(比碼頭高 .25), saloon:[客艙中央世界座標], upperY}`。舷梯在局部 x=2.7，碼頭邊緣請放在局部 z≤4.4。可走：舷梯→主甲板一圈→船尾門→客艙；船尾爬梯（互動 id `${id}.ladder`，沒給 id 時是 `區域id.ferry.ladder`）→上層甲板。駕駛室不能進。船身輕晃只動外觀，碰撞不動 |
| `rowboat` 1.3×.6×3.4、`lighthouse` `{h:14, beam:true, on}`（遠景，光束旋轉）→`{light, set(on)}`、`crane` `{h:6, reach:5, hook:1.7 離地, turn}` 碼頭吊臂 → `{hookAt:[世界座標]}` | |
| `net` `{w,d,h}` 網堆、`rope` `{r:.28, turns:4}` 繩圈、`ropeLine` `{from,to,sag,r}`、`fishBox` `{n:3, ice:true, seed}`→`{top}`、`buoy`、`tyre` `{hang:true}` 護舷 | |

### 劇院
| 函式 | 參數與回傳 |
|---|---|
| `seats` | 一排絨布椅（整區共用 InstancedMesh，200 席約 9 萬面、10 個 draw call）。`{n:12, pitch:.56, letter:'A', numbers:false, first:1, up:.8(椅墊翻起比例), seed, ends:true, color, solid}` at＝整排地面中心，+z＝觀眾面向 → `{seat(i)→[世界座標], x(i), W}`。每席深 .62、高 .98；**排距至少 1.0**（實測可走過）。請在建區當下的同一個 tick 內全部呼叫完 |
| `curtain` | at＝幕底中央，觀眾在 +z。`{id, w:6, h:4, color, fringe:true, valance:true, open:0–1 初值, solid:true, speed, trigger:{at,rot,h,enabled}, onOpen, onClose, onRest}` → `{op, gate, halves}`（`op.toggle()`／`op.go(0–1)`）。trigger 多做一組幕繩（拉開大幕／闔上大幕）；拉開過 .45 後碰撞才解除 |
| `battens` | at＝吊桿中心（高空）。`{w:5, n:5, on:true, color:[…], circuit, tilt:.5, beam:true, throw:3.6, cable:1.5, spot, intensity:22, distance:11}` → `{lights}`。整組算 1–2 盞燈 |
| `micStand` `{h:1.45}`→`{headAt}`、`tapeDeck` .62×.92×.46（落地櫃，檯面後高前低）`{color, reels:true}`→`{reels:[Node,Node], face:[c,quat]}`、`lightConsole` 1.5×1.05×.8（人站 +z）→ `{panel:{c,rot,size:[.82,.54]}}` 斜面留給機關、`piano` 1.5×1.28×.62 `{open, bench}` | |
| `projector` | `{style:'modern'\|'old', reels:{top:'white'\|'black'\|'grey'\|null, bottom:…}, scale:1, color, circuit, on, lampIntensity}` 1960 型 .75×1.95×1.5；1920 手搖型 .6×1.75×1.2；鏡頭朝 +z → `{top:Node, bottom:Node, crank:Node, shutter, lensAt, lamp, running, run(on, quiet)}`。`run` 只管轉動、燈與聲音，**存檔由呼叫端負責**（重建時用 `on:` 還原） |
| `reel` | `{kind:'white'\|'black'\|'grey', film:true, flat:true}` 直徑 .26 厚 .045（**白三孔、黑六孔、灰無孔**）；`filmCan` `{r:.142, label, open, n:1 疊, seed}`→`{top}`；`reelRack` 1.2×1.6×.35 `{seed, gap:[[層,格]…] 空格}` → `{slot(層,格)→[世界座標]}` |
| `editTable` | 1.5×.78×.75，人坐 +z。`{reels:[左,右], circuit, on, intensity}` → `{light, top:.78, glass:{c,size}}` |
| `lockerBank` | `{cols:4, rows:3, w:.36, h:.42, d:.42, labels:[…], color}` 靜態 → `{W, H}`（謎題用的寄物櫃在 G.puzzles.lockers） |
| `ticketBooth` | 2.2×2.6×1.5，窗口在 +z、後方 −z 可走進去。`{circuit, intensity}` → `{light, counter:.983, drawerAt, drawerRot}` |
| `popcorn` .75×1.7×.6 `{lit, circuit}`、`sodaFridge` .95×1.05×.62 `{id, color, lock, onOpen}` 上掀蓋→`{op, node, inside:[世界座標]}`、`counter` `{w:2.4, h:1.02, d:.6, glass:true, lit, circuit}`→`{light, top}`、`ropePosts` `{from:[x,z], to:[x,z], n, y}`、`register` .44×.46×.42（at＝檯面） | |
| `posterFrame` | at＝牆面中心。`{film:'tide'\|'yaksha'\|'nightcar'\|'redumb'\|'swallow'\|'reef'\|'jade'\|'moon'\|'lastferry', w:.7, h:1, lit:true, circuit}`；片名見 `POSTERS` |
| `chandelier` | at＝天花固定點。`{r:.8, drop:1.4, tiers:3, circuit, intensity:34, distance, on, priority}` → `{light}`，約 1.9 萬面 |
| `boxFront` | at＝包廂地板中央、**樓板頂面**，+z 朝舞台。`{w:3, d:1.3, h:.95, color, lamp:true, circuit, intensity}` → `{light}` |

### 工業與後台
| 函式 | 參數與回傳 |
|---|---|
| `boiler` | 1.3×2.3×1.5。`{id, lit:true, circuit, pressure:.45, flue:.9 煙管長, color, intensity, lock, onOpen, inside}` → `{light, gauge:Node(set 0–1), op(爐門), node, inside, set(on)}` |
| `pipes` | `{path:[[x,y,z]…] **世界座標**, r:.05, mat, brackets:true, wrap:保溫布, hang, solid}` |
| `valve` | at＝輪心，+z 朝人。`{r:.09, id, turns:2, open 初值, color, label, body:true, enabled, onTurn(open)}` → `{node, open, set(0\|1,{instant})}`；有 id 時狀態存檔 |
| `fusePanel` | .7×.95×.16，掛牆，at＝中心。`{door:1.9 開啟角(0＝關), off:[i…] 扳下的刀閘, conduit}` → `{panel:{c,size}}`。預設裝著五路刀閘（大廳／舞台／放映／後台／外牆）；**給謎題用請加 `bare:true`** 內部留空 |
| `machine` | `{kind:'pump'\|'press'\|'lift', color}` pump 1.3×.9×.7→`{gauge}`、press 1.1×1.7×.9、lift 1.4×1.1×.8→`{drum, run(on)}` |
| `compressor` | 2.2×1.9×1.2。`{run:true, circuit, color}` → `{gauges, flywheel, run(on)}` 停電時自動停轉 |
| `iceBlock` | `{size:[1,.5,.5], seed, frozen(b) 凍在裡面的東西, solid}` → `{top}`；`frozen` 的原點＝冰磚中心 |
| `iceRail` | `{from:[x,z], to:[x,z], y:3, hooks:2, hang:0\|1 掛冰磚, hanger:.4}` → `{hooks:[Node…]}`（要掛東西就用 `parent`） |
| `cageLamp` | at＝天花固定點。`{drop:.4, color, circuit, flicker:0–1, wall:true 改掛牆, shade, on, intensity, distance}` → `{light}` |
| `shelf` | `{w:1.6, h:1.9, d:.45, rows:4, fill:'boxes'\|'film'\|'bottles'\|'props'\|'none', mat:'metal'\|'wood', seed, empty:[空的層…]}` → `{levels:[y…], spot(層, t 0–1, dz)→[世界座標]}` |
| `flat` | 布景片，正面 +z、背面木框斜撐。`{w:2.4, h:3, scene:'harbour'\|'street'\|'room'\|'moon'\|'forest', brace:true}` |
| `mannequin` `{dress:色, head:true, hat, seed}` 高約 1.7→`{top}`、`maskWall` at＝牆面中心 `{n:6, cols:3, seed}`、`weaponRack` 1.6×2.1×.5、`costumeRail` `{w:1.6, h:1.65, seed}` | |
| `dustSheet` `{shape:'sofa'\|'chair'\|'table'\|'piano', seed, color}`、`scaffold` `{w:2, h:3.6, d:.9, levels:2, bamboo}`→`{decks:[y…]}` 踏板可站、`rubble` `{r:.6, h, seed}` | |
| `cobweb` | at＝天花與兩牆交會的角落，`{size:.6, seed, rot:朝房內對角線的 yaw, flat:true 平貼單牆}` |
| `mirrorStand` | `{h:1.8, w:.62, crack:true, tilt}` → `{glass:{c,size,rot}}` 鏡面是磨舊的霧銀，不即時反射（要真反射用室內的 `mirror`） |

### 可直接取用的小零件（也掛在 X 上）
`smoke(z,[x,y,z],{size,rise,color,k,n,drift})` 飄煙→停止函式、`flick(z,light,k)` 老燈管閃爍、`mesh(B,c,w,h,rot,cell)` 鐵絲網、`pigeon(B,色,sit)`、`crateBody(B,[w,h,d],variant,{open,solid})`、`barrelBody(B,kind,色)`、`shelter(P,x0,z0,x1,z1,y)` 遮雨範圍。

### 效能（三角面／draw call，合併前單件）
`sedan` 有 id 3.7 萬／38、無 id 3.5 萬／25；`taxi` 3.5 萬／29；`ferry` 3.5 萬／44；`projector` 4 萬／28（放映室放兩台沒問題，別當遠景）；`editTable` 3.1 萬（兩個片盤）；`chandelier` 1.9 萬；`tapeDeck` 1.7 萬；`reelRack` 1.4 萬；`van` 1.4 萬；`shopfront` 鐘錶 1 萬、其餘約 .6 萬；`coop` .6 萬／30。同區共用材質會再合併，實際 draw call 少於相加。街上的遠車請用 `van` 或少放。

## 證物模型　`src/props/models.js`

`import { MODELS } from '../props/models.js'`。`MODELS[id] = { name, build(B), rot, rest, kind }`，涵蓋 `EVIDENCE`、`ITEMS`、`TOOLS` 的**每一個** id。

- `build(B)`：真實尺寸、以原點為體心。**平放物（紙張、票、照片、鑰匙、片盤、工具）正面朝 +y、文字上緣朝 −z**，所以放桌上只要給 yaw；立著的東西（杯子、麥克風、手電筒…）直立、正面朝 +z。
- `rest`：原點到底部的距離（第一次讀取才計算）。放在桌面高 `h` 的地方就用 `at:[x, h + MODELS.id.rest, z]`。另有 `size:[寬,高,深]` 與 `flat`（是否為平放物）。
- `rot`：檢視器與縮圖的建議起始角度：`G.inspect.thumb('m:' + id, MODELS[id].build, { rot: MODELS[id].rot })`；`z.item({ …, build: MODELS.ticket.build, inspect: { rot: MODELS.ticket.rot } })`。
- 縮圖 key 請統一用 `'m:' + id`，各介面才會共用快取。
- 紋理第一次 build 才畫，重複使用同一份。照片類（`zhaophoto`、`negative`）在 `G.tools.photo(id)` 可用時會換成實拍畫面，沒有時用手繪版（兩者白框都是**左窄右寬**，放映室的窗在左側）。

```js
const M = MODELS.ticket;
z.item({ id: 'lobby.ticketitem', name: M.name, at: [x, .92 + M.rest, z], rot: .2, build: M.build, evidence: 'ticket', inspect: { rot: M.rot } });
```

另外匯出共用零件：`reel(B,{ kind:'white'|'black'|'grey', film:true, at, rot })`、`can(B,{ r, h, label, seal:'white'|'red'|null })`、`tapeReel(B,{ at, rot, r:.088, fill })`（錄音帶盤）、`tumbler(B,{ r, h, at, liquid })`、`micHead(B)`、`leaf(B,{ w,h, front, back, curl, at, rot })`（單張紙，front/back 為材質）、`paint(key, w, h, draw(ctx,w,h), opt)`（畫一次就快取的材質）、`paperBase(ctx,w,h,opt)`、`hand(ctx, 字, x, y, 字級, opt)`（手寫字）、`print(...)`（鉛印字）、`glyph(字)`（字形輪廓，可擠出成立體字）、`posterMat(id)`、`POSTERS`（原創電影海報九張）、`FIG`（年代剪影畫法）。

