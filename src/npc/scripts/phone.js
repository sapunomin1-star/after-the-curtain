// 電話劇本。resolve(號碼, ctx) 回傳 { who|key, name, play, answered }；play 用與對話相同的台詞語法。
// 陌生人的狀態（好感、問過幾次）存在 S.calls['~key']，掛斷再打會記得。
const T = (h, m = 0) => (h < 12 ? h + 24 : h) * 3600 + m * 60, INSIDE = new Set(['lobby', 'stage', 'booth', 'office', 'cctv', 'dressing', 'script', 'basement']);
const CN = [...'零一二三四五六七八九'], num = n => n < 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
/** 報時台播報文字（實際時間） */
export function spoken(t) { const h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, s = Math.floor(t % 60 / 10) * 10; return `${h < 5 ? '凌晨' : h < 12 ? '上午' : h < 18 ? '下午' : '晚上'}${h % 12 === 2 ? '兩' : num(h % 12 || 12)}點${m ? num(m) + '分' : '整'}${s ? num(s) + '秒' : ''}`; }
const at = (c, id, ...z) => { const n = c.zone(id), k = typeof n === 'string' ? n : n?.id; return !!k && z.includes(k); };
const nobody = (t = '響了很久，沒有人接。') => ['#sfx:ringback wait:1.4', '#sfx:ringback wait:1.4', '*' + t];
const conn = name => ({ do: c => c.ui.connected(name) });

/* ───────── 427 後台 ───────── */
const openDoor = [{ ev: 'phone', how: '分機 427' }, { flag: 'called427' }, { do: c => c.f('dressingOpen') ? ['門……已經開了？', '*她停了一下。', '那就好。妳比我想的快。'] : [{ flag: 'dressingOpen' }, '*電話那頭有鑰匙的聲音，很輕，轉了兩下。', '化妝間的門，現在替您打開了。'] }, '不要說是誰開的。', '*她先掛斷了。'];
const first427 = ['*電話才響一聲，就被接了起來。', '後台。', '……', '您就是月白小姐請的那位偵探？', { ask: [
  { q: '她寫了一封信給我。', then: ['信上寫什麼，不用唸。', '*她的聲音壓得很低，像旁邊有人。', '她說過，會打這支分機的人，只有一個。', ...openDoor] },
  { q: '妳是誰？', then: ['後台的人。', '*她沒有要多說的意思。', '您沒有太多時間，我也沒有。', ...openDoor] },
  { q: '（不說話，聽著那頭的聲音）', then: ['*雨聲，有人在搬椅子。很近的地方，一只碼錶在走。', '……不說話也好。這裡牆很薄。', ...openDoor] }] }];
const back427 = c => {
  if (at(c, 'ye', 'script', 'backstage', 'dressing', 'props', 'corrE') || !c.G.npcs?.get?.('ye')) return c.f('yeBroke') ? ['@葉晴 後台。……是妳。', '@葉晴 我在。有話妳過來說，電話線會被別人拿起來聽。', { do: c => c.f('shenFound') && !c.t.v.ok ? (c.t.v.ok = 1, ['>她很好。', '@葉晴 ……', '*那頭很久沒有聲音。然後是一聲很輕的「好」。']) : null }] : c.pick([['後台。……門開著，趁沒有人，進去吧。'], ['後台。', '*她聽見是妳，停了半秒。', '我現在不方便。'], ['這裡是後台。首映還沒有要續映。', '*她說得很大聲，是說給旁邊的人聽的。然後很小聲地補了一句。', '等一下再打。']], 'b');
  return ['*響了六聲。接起來的人喘著氣。', '@陸川 後、後台！我是放映間的。葉晴姐不在。', '@陸川 妳要留話嗎？我寫……這裡沒有筆。', '*那頭傳來一串東西掉在地上的聲音。', '@陸川 我記在腦子裡好了。'];
};
const e427 = ({ context }) => { const c = context('~backstage'); return { key: 'backstage', name: '後台', play: c.f('called427') ? back427 : first427 }; };

/* ───────── 3517 海燕旅社 ───────── */
const to203 = c => at(c, 'zhao', 'room203') ? ['我幫您轉。', '#sfx:ringback wait:1.2', conn('海燕旅社 203'), '@趙子衡 喂？', { ask: [
  { q: '今晚十點十三分，你也是這樣接電話的嗎？', when: c => c.any('calls', 'cash') || c.f('zhaoPaid'), then: ['*那頭的呼吸停了一拍。', '@趙子衡 ……小姐，打電話聊這個，很貴的。', '@趙子衡 要談就上來。門不鎖。', { do: c => { const s = c.of('zhao'); if (s.stress != null) s.stress = Math.min(100, s.stress + 6); } }] },
  { q: '我想看你今晚的底片。', then: ['@趙子衡 大家都想看。', '@趙子衡 底片在烤乾。烤多久？烤到我想清楚為止。'] },
  { q: '（掛斷）', then: ['@趙子衡 ……喂？喂？', '*他還在說話，妳已經把話筒放下了。他在房裡，這就夠了。'] }] }] : ['203 的趙先生？我幫您轉。', ...nobody(), '沒有人接。大概又去跑新聞了。鑰匙倒是掛在板子上。'];
const to201 = c => ['201 是江小姐。', '#sfx:ringback wait:1.2', ...(at(c, 'man', 'hotel2', 'room201') ? [conn('海燕旅社 201'), '@江曼妮 誰啊？我臉上敷著小黃瓜。', '@江曼妮 喔，偵探小姐！明天說，明天說。黃瓜要掉了。'] : ['*沒有人接。', '她這時候都在藍月。您打 2846。'])];
const log3517 = ['*那頭翻本子的聲音停了下來。', '客人的電話，我們不講的。', { ask: [
  { q: '二十二點十三分，銀星大戲院打來的。我只問你有沒有。', when: c => c.any('cash', 'negative', 'zhaophoto') || c.f('zhaoPaid') || c.f('gaoPaid'), then: ['……', '*他把聲音壓低。', '經理室打來的。指名要 203。', '我接過去的時候看了鐘，老闆規定長途市話都要記秒數。四十秒。', '您要的話，我唸給您抄。別說是我唸的。', { ev: 'calls', how: '旅社總機' }, { t: 4 }] },
  { q: '我這裡有一包海燕牌。', when: c => c.item('cigs'), then: ['*很長的一口氣。', '……您等一下拿過來，放在櫃台右邊就好，不用叫我。', '戲院經理室，十點十三分，轉 203。四十秒。', '那位先生講電話不說「喂」，直接說「是我」。', { take: 'cigs' }, { ev: 'calls', how: '旅社總機' }, { t: 8 }] },
  { q: '警察也會來問的。', then: ['那就請警察來問。', '*他說得很客氣。客氣得像關門。', { t: -4 }] },
  { q: '那就算了。', then: ['謝謝您體諒。這行最怕多話。'] }] }];
const hotel = { key: 'clerk', name: '海燕旅社．櫃台', play: ['#sfx:ringback wait:1.3', { do: c => c.first ? ['海燕旅社，您好。住宿還是找人？'] : c.pick([['海燕旅社。……又是您啊。'], ['海燕旅社，您好。', '*他打了一個很長的呵欠。'], ['海燕旅社。雨這麼大，還沒睡？']], 'o') }, { menu: [
  { q: '麻煩轉 203。', then: to203 }, { q: '麻煩轉 201。', then: to201 },
  { q: '今晚有人打電話進來嗎？', when: c => !c.ev('calls'), then: log3517 },
  { q: '你們屋頂上得去嗎？', once: true, then: ['屋頂？曬被單的地方。', '鐵門的栓子壞了，老闆說下個月修。他每個月都這麼說。', '今晚有人上去過，樓梯都是泥水，我拖了兩次。', { note: '海燕旅社的屋頂鐵門沒有鎖。櫃台說，今晚有人帶著泥水從屋頂下來。', id: 'hotel-roof' }] },
  { q: '203 的窗戶，看得到東巷嗎？', once: true, when: c => c.ev('zhaophoto') || c.heard('zhao_window'), then: ['看得到雨棚。', '去年加蓋的，客人都抱怨說白天也要開燈。房價便宜五塊，就是這樣來的。', { note: '海燕旅社 203 的窗外是去年加蓋的雨棚。', id: 'hotel-awning' }] }], exit: '沒事了，謝謝。', bye: ['晚安。'] }] };

/* ───────── 2846 藍月 ───────── */
const cafe = { key: 'bar', name: '藍月．酒保', play: ['#sfx:ringback wait:1.2', '*一陣笑聲和杯子聲先衝了出來，然後才是人聲。', { do: c => c.first ? ['藍月！要訂位，還是要找老公？'] : c.pick([['藍月。……偵探小姐吧？妳不說話的時候，比別人安靜。'], ['藍月！大聲一點，有人在唱歌！']], 'o') }, { menu: [
  { q: '請江小姐聽電話。', then: c => at(c, 'man', 'cafe') || !c.G.npcs?.get?.('man') ? ['曼妮！電話！', conn('藍月．江曼妮'), ...(c.f('manBroke') ? ['@江曼妮 是妳啊！有月白的消息了嗎？', '@江曼妮 ……沒關係，沒消息我也想聽妳說話。過來坐嘛，電話裡沒有花生。'] : ['@江曼妮 喂？喔，是妳。', '@江曼妮 有什麼話過來說嘛。電話裡我聽不出妳有沒有皺眉頭。'])] : ['她不在台上，也不在台下。', '大概回旅社了。201。'] },
  { q: '今晚第二場是幾點開始的？', once: true, then: ['十點……十分。對，十點十分，我剛好在看鐘。', '曼妮從後門衝進來，頭髮都是濕的，還跟我說她嗓子不舒服。', '*他笑了一聲，又覺得不太對。', '……我是不是不該說這個？', { note: '藍月的酒保說，江曼妮十點十分才從後門趕回來，頭髮是濕的。', id: 'bar-late' }] },
  { q: '你們跟誰訂的蛋糕？', once: true, when: c => c.ev('cake'), then: ['我們自己烤的。廚房阿姨今天多做了一個，說是曼妮要的。', '圓鐵盒，綁緞帶。她還跟阿姨吵緞帶要什麼顏色。', { note: '藍月的廚房今天替江曼妮多烤了一個蛋糕，裝在圓鐵盒裡。', id: 'bar-cake' }] },
  { q: '高先生的司機來過嗎？', once: true, then: ['阿坤？來了，喝到剛剛才走。', '他說老闆讓他放假，放到明天中午。他很高興，喝得很難過。', '他說，跟了八年，第一次放假。'] }], exit: '沒事，你忙。', bye: ['好！給妳留位子！'] }] };

/* ───────── 110 霧港分局 ───────── */
const police = c => c.past(0, 30) && !c.past(1, 15) ? { key: 'police', name: '霧港分局', answered: false, play: nobody('響了十二聲。值班台沒有人。他說過，這個時候他會去碼頭巡一圈。') } : { who: 'zhou', name: '霧港分局', play: ['#sfx:ringback wait:1.1', c => c.t.v.phoneN ? ['霧港分局。', '*他聽見是妳，把茶杯放了下來。', '說。'] : ['霧港分局，周維安。', '*背景裡，一只掛鐘正好敲了半下。', '是意外，還是失竊？都不是的話，慢慢說。'], { do: c => { c.t.v.phoneN = (c.t.v.phoneN || 0) + 1; } }, { menu: [
  { q: '銀星大戲院有人失蹤了。', once: true, when: c => !c.heard('zhou_norep'), then: ['我去過了。', { claim: 'zhou_norep' }, '失主高先生只說要找人，不肯在報案單上簽名。沒有簽名，就沒有案子。', '妳要是能找到那個肯簽的人，隨時過來。單子我留著。'] },
  { q: '我想請你幫我查一件事。', once: true, then: c => c.f('zhouTrust') ? ['鑰匙都給妳了，還要我查？', '*他好像笑了一下。', '人過來吧。電話裡看不到字。'] : ['電話裡說的，我只能寫「據聞」。', '帶東西過來。看得見的，我才寫得下去。'] },
  { q: '今晚港口有沒有船鳴笛？', once: true, when: c => c.heard('lu_horn') || c.ev('tape'), then: ['二十一點就起霧了，全港禁鳴。', '要看白紙黑字，去碼頭的港務小屋。老張的日誌放在桌上，門通常不鎖。', { note: '周維安說，二十一點起霧，全港禁鳴。港務小屋有日誌。', id: 'zhou-horn' }] },
  { q: '我要指認一個人。', when: c => !c.f('ended'), then: ['*電話那頭，椅子往後推了一下。', '我聽著。不過，話從電話線走過來，會變輕。妳想好了嗎？', { ask: [{ q: '想好了。請你到戲院來。', then: ['好。', '我十分鐘到。妳站在有燈的地方等我。', { do: c => { c.G.dialogue.current && c.later(() => c.G.finale?.accuse?.('phone')); c.leaveMenu = true; } }] }, { q: '讓我再想想。', then: ['想。電話又不會跑。'] }] }] }], exit: '（掛斷）', bye: ['路上小心。'] }] };

/* ───────── 6062 高公館 ───────── */
const gaohome = c => at(c, 'gao', 'gao1', 'gao2', 'gaogarden') ? { who: 'gao', name: '高公館', play: ['*響到第五聲，有人接了起來。', '……喂。', { ask: [
  { q: '高先生還沒睡。', then: ['*他認出了妳的聲音。', '妳怎麼有這個號碼。', '……電話簿。當然。', '有話明天說。明天下午。', '*他把「下午」兩個字說得特別清楚，然後掛斷了。', { a: 6 }] },
  { q: '（不出聲）', then: ['哪位？', '*聽筒裡有皮箱扣上的聲音。喀，喀。兩下。', '……', '*他掛斷了。', { a: 4, s: 6 }, { note: '打電話到高公館，他在家。背景裡有皮箱扣上的聲音。', id: 'gao-suitcase' }] },
  { q: '打錯了。', then: ['*他沒有說「沒關係」。電話直接斷了。'] }] }] } : { key: 'gaohome', name: '高公館', answered: false, play: ['#sfx:ringback wait:1.3', '#sfx:ringback wait:1.3', '#sfx:ringback wait:1.3', '*響了十五聲，沒有人接。', '*家裡沒有人。', { do: c => c.first ? [{ note: `${c.clock()} 打電話到高公館，沒有人在家。`, id: 'gao-empty', kind: 'event' }] : null }] };

/* ───────── 1928 戲院總機 ───────── */
/** 高啟明在戲院裡、而且沒有正忙著別的事，廣播才叫得動他 */
const gaoIn = c => !c.G.npcs?.get?.('gao') || (at(c, 'gao', 'lobby', 'foyer', 'cctv', 'office', 'booth', 'hall', 'corrW', 'corrE', 'catwalk', 'stage', 'backstage', 'dressing', 'script', 'props', 'basement', 'electric', 'understage') && !['movereel', 'homecoming', 'intruder'].some(k => c.G.events?.running?.has?.(k)));
const lure = c => c.G.state.S.time - (c.t.v.lure || -1e9) < 7200 ? ['又是找高先生？', '他剛剛才下來過，什麼都沒有，臉色很難看。', '您過一陣子再打吧。'] : ['請問哪裡找？', { ask: [
  { q: '南洋影業。很急。', then: ['南、南洋影業！請您不要掛斷，我馬上廣播！', '*話筒被放在桌上。遠遠地，擴音器響了起來。', '「高啟明先生，請到售票大廳，南洋來電。高啟明先生。」', c => gaoIn(c) ? '*妳把話筒輕輕掛回去。他至少會在樓下待上十五分鐘。' : ['*廣播念了兩次。很遠的地方，有人咳了一聲。', '喂？不好意思，高先生沒有過來。門口的人說，他好像出去了。'], { do: c => { if (!gaoIn(c)) return; const S = c.G.state.S, N = c.G.npcs; c.t.v.lure = S.time; c.G.state.flag('gaoLured', S.time); N?.override?.('gao', { at: 'lobby.center', activity: '在等一通電話', until: S.time + 900 }); N?.goto?.('gao', 'lobby.center'); N?.remember?.('gao', 'fooled'); c.leaveMenu = true; } }] },
  { q: '算了，我晚點再打。', then: ['好的。'] }] }];
const theatre = { key: 'operator', name: '銀星大戲院．總機', play: ['#sfx:ringback wait:1.2', { do: c => c.first ? ['銀星大戲院，您好。今晚的首映暫停，退票請保留票根。', '*她念得很快，今晚大概已經念了一百遍。'] : c.pick([['銀星大戲院，您好。退票……喔，是您。'], ['銀星大戲院，您好。今晚的首映，呃，還是暫停。']], 'o') }, { menu: [
  { q: '請轉後台，427。', then: c => ['為您轉接。', '#sfx:ringback wait:1', conn('後台分機 427'), ...(c.f('called427') ? ['@後台 ……這裡在忙。妳進來說。', '*電話掛斷了。'] : [{ do: c => { const L = first427.map(tag); return L; } }]), { do: c => { c.leaveMenu = true; } }] },
  { q: '請轉經理室。', then: c => at(c, 'gao', 'office') ? ['為您轉接。', conn('經理室'), '@高啟明 說。', { ask: [{ q: '（不出聲）', then: ['@高啟明 ……哪位？', '*他等了三秒，掛斷了。他在樓上。'] }, { q: '南洋那邊，知道今晚的事了嗎？', then: ['*聽筒裡，打火機響了一下，沒有點著。', '@高啟明 誰在說話？', '*他掛得很用力。', { do: c => { const s = c.of('gao'); if (s.alert != null) { s.alert = Math.min(100, s.alert + 6); s.stress = Math.min(100, s.stress + 6); } } }] }] }] : ['為您轉接。', '#sfx:ringback wait:1.2', '*沒有人接。經理室裡沒有人。', '不好意思，高先生不在位子上。'] },
  { q: '請廣播找高啟明先生，有外線電話。', when: c => !c.f('gaoGone'), then: lure },
  { q: '今晚的電話多嗎？', once: true, then: ['快瘋了。十點十分以後，每一條線都是亮的。', '最早的一通是從經理室撥出去的，十點十三分。我記得，因為那時候大家都還在喊人，我想說怎麼有人這麼冷靜。', { note: '戲院總機說，膠卷不見以後，最早的一通電話是十點十三分從經理室撥出去的。', id: 'op-1013' }] }], exit: '沒事了，謝謝。', bye: ['感謝您的來電，請保留票根。'] }] };
/** 427 的台詞改由轉接後的人說 */
function tag(l) { if (typeof l === 'string') return /^[*#>@]/.test(l) ? l : '@後台 ' + l; if (l.ask) return { ask: l.ask.map(o => ({ ...o, then: o.then.map(tag) })) }; if (l.do) return { do: c => { const r = l.do(c); return Array.isArray(r) ? r.map(tag) : r; } }; return l; }

/* ───────── 4410 月白公寓 ───────── */
const flat = c => { const n = c.context('~landlady').t.n; return n < 1 ? { key: 'landlady', name: '沈月白公寓', answered: false, play: ['#sfx:ringback wait:1.3', '#sfx:ringback wait:1.3', '*響了二十聲。', '*妳想像那間沒有人的房間，電話在桌上一直響。'] } : { key: 'landlady', name: '房東太太', play: ['*這次有人接了。拖鞋聲，很重。', '別打了，別打了！三更半夜，整棟樓都聽得見！', c => c.t.v.told ? ['妳上次問過了嘛。信箱！頂上！'] : { ask: [
  { q: '我是沈小姐的朋友。她今晚還沒有回家。', then: ['……還沒回來？', '*拖鞋聲停了。', '她出門的時候還跟我說，散場要帶蛋糕給我吃。', '妳要不要上去看看？她怕自己忘記帶鑰匙，備用的那把都黏在信箱裡面，頂上。我跟她說過這樣不安全。', { do: c => { c.t.v.told = 1; } }, { note: '月白的房東太太說，備用鑰匙黏在公寓信箱裡面，頂上。', id: 'landlady-key' }] },
  { q: '對不起，打錯了。', then: ['打錯二十聲喔！', '*電話重重地掛上了。'] }] }] }; };

/* ───────── 5021 自己的事務所 ───────── */
const mine = { key: 'mine', name: '偵探事務所', answered: false, play: c => ['#sfx:ringback wait:1.3', ...c.pick([['*響了八聲。', '*沒有人接。當然沒有。那是妳自己的電話。'], ['*響了十二聲。桌上那盞檯燈，出門前好像沒有關。'], ['*妳聽著自己辦公室的電話響。', '*原來委託人等妳接電話的時候，是這種感覺。']], 'm')] };

/* ───────── 117 報時台 ───────── */
const time117 = c => { const t = () => spoken(c.G.state.S.time); return { key: 'time', name: '報時台', play: ['#sfx:beep', c => `下面音響，${t()}。`, '#sfx:beep wait:.9', { do: c => { const S = c.G.state.S; c.G.state.flag('trueTime', S.time); c.G.state.flag('knowTime', 1); c.G.story.note(`打 117 聽到的標準時間是 ${c.clock()}。`, { src: '報時台', id: 'time117' }); if (c.ev('clock3') || c.been('lobby')) return ['*大廳那座鐘，走得比她慢。']; } }, c => `下面音響，${t()}。`, '#sfx:beep wait:.5'] }; };

/* ───────── 陌生號碼 ───────── */
const WRONG = [
  { name: '一個小孩', play: ['喂？', '我媽媽說不可以跟陌生人講電話。', '妳是陌生人嗎？', { ask: [{ q: '是。', then: ['那再見。', '*他很有禮貌地掛斷了。'] }, { q: '快去睡覺。', then: ['……妳怎麼知道我沒睡？', '*電話那頭傳來逃跑的腳步聲。'] }] }] },
  { name: '一位老先生', play: ['大聲一點！', '……不是阿土啊？', '阿土說今晚要打來的。他每年都這麼說。', '*他沒有馬上掛斷。他陪妳聽了一會兒雨。'] },
  { name: '麵店', play: ['麵賣完了！', '剩滷蛋。滷蛋要不要？', '……不要就不要，掛什麼電話。'] },
  { name: '一個女人', play: ['你終於打來了。', '*她哭了一下，才發現不是妳。', '……對不起。妳可以假裝沒聽到嗎？', '>可以。', '謝謝。'] },
];
const odd = n => { const h = [...n].reduce((a, x) => a * 31 + +x | 0, 7) >>> 0; return n.length !== 4 || h % 3 ? { key: 'void', name: '空號', answered: false, play: ['#sfx:busy wait:.6', '*「您撥的號碼是空號，請查明後再撥。」'] } : { key: 'odd' + h % WRONG.length, ...WRONG[h % WRONG.length] }; };

export default {
  /** 依號碼找到接電話的人 */
  resolve(n, ctx, H) {
    const c = H.context('~line'); c.context = H.context; const inside = ctx.internal ?? (!ctx.phoneId || INSIDE.has(ctx.phoneId));
    switch (n) {
      case '427': return inside ? e427(H) : { key: 'void', name: '電信局', answered: false, play: ['#sfx:busy wait:.5', '*「這是戲院的內線號碼，外線無法接通。請撥 1928，由總機轉接。」'] };
      case '3517': return hotel; case '2846': return cafe; case '110': return police(c); case '6062': return gaohome(c); case '5021': return mine; case '4410': return flat(c); case '1928': return theatre; case '117': return time117(c);
      case '111': return { key: 'time', name: '電信局', answered: false, play: ['*「報時台已改為 117，請改撥 117。」'] };
      case '0': return inside ? { key: 'operator0', name: '戲院內線', play: ['今晚的後台分機，寫在貴賓票背面。', '……我只是總機，別的不知道。'] } : { key: 'operator0', name: '電信局', play: ['電信局，您好。查號請翻電話簿，旅社和咖啡館都有放。'] };
      default: return odd(n);
    }
  },
};
