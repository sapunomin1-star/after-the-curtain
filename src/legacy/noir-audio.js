// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* 雨幕之後 • 音樂與擬音
   原創樂譜。所有樂器、現場聲、空間脈衝皆於本機合成。 */
(() => {
  'use strict';

  // The music box's two phrases return throughout the score. Durations here are
  // in eighths, "-" is a rest. Octave numbers use middle C = C4.
  const theme = 'A3 D4 E4 F4 E4 - C4 D4';
  const reply = 'A3 D4 E4 F4 A3 G4 E4:2';
  // Bass, open fifth, two inside parts, colour, top. Inversions are intentional.
  const harmony = {
    dm: [38,45,53,60,64,69], da: [33,45,53,62,64,69], df: [29,41,50,57,64,69],
    d6: [38,45,53,59,62,69], d7: [38,45,54,60,63,69], dmj:[38,45,54,61,64,69],
    bj: [34,41,50,57,60,65], bx: [34,41,50,57,64,69], gd: [38,43,50,58,62,69],
    gm: [31,43,50,58,65,69], g6: [31,43,52,58,62,67], gj: [31,43,50,59,66,69],
    g7: [31,43,53,59,64,69], eb: [39,46,55,62,65,69], ed: [28,40,50,55,58,67],
    em: [40,47,55,62,66,71], bm: [35,42,50,57,61,66], fs: [30,42,52,57,61,68],
    a7: [33,45,55,61,65,70], as: [33,45,55,62,64,69], am: [33,45,52,60,67,71],
    aj: [33,45,55,61,64,71], ak: [37,45,52,58,61,67], fm: [29,41,52,57,60,67],
    fa: [33,41,52,57,60,67], f7: [29,41,51,57,62,67], c6: [36,43,52,57,62,67],
    c7: [36,43,52,58,62,67], ce: [40,48,55,60,62,69], cs: [37,43,52,58,61,67],
    // On the train, the first two parts are upright bass positions. The
    // remaining four are a pianist's rootless voicing and a reply above it.
    mn9:[33,40,55,60,64,71], maj7:[32,40,56,60,64,71], mng:[31,40,55,60,64,71],
    d9x:[30,45,54,60,64,69], dmf:[29,45,53,60,64,69], cje:[28,43,55,59,64,69],
    bo9:[35,41,53,57,62,69], e7b:[28,35,56,62,65,71], e7s:[28,35,54,62,68,73],
    d9:[38,45,54,60,64,71], dj9:[38,45,54,61,64,69], cj9:[36,43,52,59,62,67],
    fj9:[29,36,52,57,64,71], b13:[34,41,56,62,67,72], am6:[33,40,54,60,64,69],
    mn6:[32,41,53,59,62,68], enb:[35,40,55,62,66,71], bm9:[35,42,54,57,62,73],
    b9:[35,42,51,57,61,68], a69:[33,40,54,61,64,71], aj9:[33,40,56,61,64,71],
    fm9:[30,37,52,57,61,68], cm9:[37,44,52,59,63,68], fsb:[30,37,52,58,62,67]
  };
  // bpm, meter, piano/strings, rain exposure, roof cutoff and projector level.
  // 「雨中的邀請」   「待映」       「無人的謝幕」
  // 「給鏡子裡的妳」 「齒孔」       「海霧」
  // 「如有其人」    「讓光穿過她」 「清晨的字幕」
  const charts = {
    title: [60/1.08,4,.91,.82, .73,3650,.06, [
      'dm '+theme, 'bj A4:3 F4 E4:2 D4:2', 'gm '+reply, 'a7 - E4 F4:2 C#4:3 -',
      'da - A3 D4 E4 F4:3 E4', 'bx D4:2 A4:2 G4 F4 E4:2',
      'ed G4:3 F4 E4:2 D4:2', 'a7 C#4:4 -:2 C#4 E4',
      'fm A4:2 G4:2 E4:3 C4', 'am B3 C4 E4 G4 B4:4',
      'bj - D5 C5 A4 F4:3 E4', 'fa G4:2 E4:2 C4:4',
      'gm D4 F4 A4:2 D5:2 C5:2', 'dm A4:3 F4 E4:3 D4',
      'bx - D4 E4 F4 A4:2 E4:2', 'as D4:6 -:2'
    ]],
    lobby: [74,3,.64,.48, .64,2300,0, [
      'df -:2 A4:2 E4:2', 'bx F4:4 E4 D4', 'g6', 'as -:4 C4 D4',
      'dm E4:3 F4 A4:2', 'da C5:2 - A4 G4:2', 'ed E4:2 D4:4', 'a7 C#4:4',
      'dm', 'ce -:2 G4 A4 C5:2', 'fm E5:2 C5:2 -:2', 'c7 G4:4 E4:2',
      'bj F4:2 -:2 D4:2', 'gm -:4 G4 A4', 'eb D5:2 A4:4', 'a7 -:4 E4 C#4'
    ]],
    stage: [52,4,.55,.68, .32,1550,.09, [
      'da -:4 A3 D4 E4:2', 'gd F4:4 E4:2', 'dm', 'cs -:4 G4:3 E4',
      'gm D4:4 -:4', 'eb -:6 F4 G4', 'as A4:4 E4:2', 'a7',
      'bj -:2 A4:3 F4 C4:2', 'ed D4:2 E4:6', 'd6', 'gd -:2 D5:5 A4',
      'da F4:4', 'bx -:4 D4 E4 A4:2', 'ed G4:2 E4:4', 'a7'
    ]],
    dressing: [66,3,.72,.49, .52,2850,0, [
      'fm A4:3 G4 E4:2', 'fa C4:4 - E4', 'bj D4 F4 A4:3 F4', 'bx E4:3 D4 C4:2',
      'gm - D4 F4:2 A4:2', 'c7 G4:4 E4:2', 'fm -:2 A4:2 C5:2', 'a7 C#5:4',
      'dm D5:2 - A4 E4:2', 'c6 G4:3 E4 C4:2', 'bj - D4 F4 A4 C5:2', 'am B4:2 G4:2 E4:2',
      'gm D4:2 F4 G4 A4:2', 'da F4:3 E4 D4:2', 'g6', 'c7 -:3 G3 C4 E4'
    ]],
    booth: [80,5,.52,.52, .34,2200,.8, [
      'dm -:6 A3 D4 E4:2', 'cs -:2 E4:3 -:2 G4 E4 C#4',
      'bj D4:6', 'as -:7 E4 G4 E4',
      'dm F4:4 E4:2 -:4', 'fa -:6 C4:2 G4:2',
      'ed -:3 D4 E4:2 -:4', 'a7 C#4:3',
      'gm D4:4 -:3 D4 F4 A4', 'da -:2 E4:4',
      'bx -:7 F4 E4 D4', 'ak -:4 G4:2 E4:3'
    ]],
    tower: [57,4,.73,.79, 1,4950,.13, [
      'gd -:2 D4:2 A4:2 F4:2', 'dm E4:4 -:2 C4 D4',
      'eb G4:3 A4 D5:3 A4', 'gd -:2 F4:2 D4:4',
      'ed - D4 E4 G4 A4:2 G4:2', 'a7 E4:3 C#4 -:2 C#4 E4',
      'dm D4:3 A3 F3:4', 'd7',
      'gm -:3 D4 G4 A4 D5:2', 'f7 C5:4 A4:3 F4',
      'eb G4:2 F4 G4 D5:4', 'da A4:4 -:2 E4 F4',
      'g6 D4:2 -:2 G4 E4 D4:2', 'bx A3:4',
      'as -:2 E4:2 G4 E4 D4:2', 'a7 C#4:4'
    ]],
    board: [62,4,.46,.34, .24,1800,0, [
      'dm', 'bx -:4 A4:2 E4:2', 'gm D4:2', 'as',
      'da -:6 A3 D4', 'gm F4:3 -:3 D4 E4', 'ed G4:3', 'a7',
      'dm A3:2 D4:2 E4:2', 'fm -:3 C4 E4:2 G4:2', 'bj', 'ce',
      'g6 -:4 E4:3 D4', 'da A3:4', 'ed', 'as -:6 G4 E4'
    ]],
    finale: [60,4,.88,.92, .42,1900,.21, [
      'dm -:2 A3 D4 E4 F4 E4:2', 'bj C4:2 D4:2 - D4 F4 A4',
      'gm D5:4 C5:2 A4 G4', 'a7 F4:2 E4:2 C#4:3 E4',
      'dm A4:3 D5 E5:2 F5:2', 'fm E5:4 C5:2 A4:2',
      'gm D5:4 A4 G4 F4:2', 'as E4:4 -:2 E4 G4',
      'dmj F#4:3 A4 D5:3 E5', 'bm F#5:4 E5:3 D5',
      'gj B4:2 A4:2 F#4:3 E4', 'aj C#4:4 -:2 C#4 E4',
      'bm D4:2 A4:2 B4:3 A4', 'gj G4:2 D4 E4 F#4:2 D4:2',
      'as A3:2 E4:2 D4:4', 'aj -:3 C#4 E4:2 G4:2'
    ]],
    credits: [60/1.08,4,.95,.84, .19,2900,.09, [
      'dmj A3 D4 E4 F#4 E4 - C#4 D4', 'gj A4:3 F#4 E4:2 D4:2',
      'em A3 D4 E4 F#4 A3 G4 E4:2', 'aj - E4 F#4:2 C#4:3 -',
      'bm -:2 F#4 A4 B4:3 A4', 'fs E4:2 A4:2 F#4:3 E4',
      'gj D4 F#4 A4:2 B4:2 D5:2', 'aj C#5:4 -:2 E4 G4',
      'dmj F#4:2 A4:2 D5:3 E5', 'fs A4:2 -:2 E4 C#4 E4:2',
      'gj D4 F#4 A4:2 D5:2 B4:2', 'bm C#5:2 B4:2 A4:3 F#4',
      'em G4:2 E4:2 B3:2 D4 E4', 'aj C#4:3 E4 G4:2 A4:2',
      'dmj D5:4 - A4 F#4 E4', 'dmj D4:6'
    ]],
    // 「藍月號」 AABA with a descending bass line beneath a five-note pickup.
    // 「一等臥鋪」 leaves gaps in it. 「開往晨光」 turns it into a major sixth.
    express: [88,4,.79,.32, .52,2070,0, [
      'mn9 - E5 C5:2 B4 G#4 A4:2', 'maj7 -:3 E4 B4 C5 B4:2',
      'mng - E5 C5:2 B4 G4 A4:2', 'd9x F#4:3 -:2 E4 A4 B4',
      'dmf C5:3 A4 E4:2 F4:2', 'cje G4:4 -:2 E4 G4',
      'bo9 B4:2 A4 F4 - D4 E4:2', 'e7b G#4:3 -:4 B4',
      'mn9 - E5 C5:2 B4 G#4 A4:2', 'maj7 -:2 E4 G#4 B4 C5 E5:2',
      'mng D5:3 C5 - A4 B4 G4', 'd9x A4:3 F#4 E4:2 -:2',
      'dmf - C5 A4:2 E4:2 D4 F4', 'cje G4:2 B4 D5 E5:4',
      'bo9 -:2 D5:3 B4 A4 F4', 'e7b E4:4 -:4',
      'cj9 -:2 G4 B4 D5:3 E5', 'enb B4:4 -:2 G4 A4',
      'fj9 C5:2 B4 A4 G4:2 E4 G4', 'b13 D4:3 -:2 D4 G4 C5',
      'mn9 B4:3 E4 A4:3 G4', 'dm -:3 A4 C5 D5 E5:2',
      'bo9 F5:3 E5 D5 B4 A4:2', 'e7b G#4:4 -:4',
      'mn9 - E5 C5:2 B4 G#4 A4:2', 'maj7 -:3 E4 B4 C5 B4:2',
      'mng - E5 C5:2 B4 A4 G4:2', 'd9x F#4:4 - E4 G4 A4',
      'dmf C5:2 A4 F4 E4:3 D4', 'e7b B4:3 G#4 F4 E4 D4:2',
      'am6 A4:5 -:3', 'e7s -:5 E4 F#4 G#4'
    ]],
    berth: [88,4,.63,.38, .31,1360,0, [
      'am6 -:3 E5 C5:2 B4:2', 'mn6 -:3 D5 B4:2 G#4:2',
      'mng -:4 A4:3 E4', 'd9x', 'dmf - E4:2 F4 -:2 A4 C5',
      'cje B4:4 -:3 G4', 'bo9 F4:3 D4', 'e7b -:5 B3 D4 F4',
      'am6 E4:3 -:3 C5 B4', 'mn6 -:2 G#4:4',
      'mng -:3 A4 G4:2 E4:2', 'd9x -:3 A4 F#4:2 E4:2',
      'dmf', 'b13 -:3 D4 G#4:2 G4:2',
      'bo9 -:4 F4 E4 D4:2', 'e7b -:3 G#3 B3 D4 F4:2'
    ]],
    arrival: [74,4,.81,.63, .14,3350,0, [
      'aj9 - E5 C#5:2 B4 G#4 A4:2', 'fm9 -:3 E4 G#4 A4 C#5:2',
      'bm9 D5:3 C#5 A4:2 F#4:2', 'e7s B4:4 -:2 E4 F#4',
      'cm9 G#4:2 B4 C#5 E5:4', 'fsb D5:2 A#4 G4 F#4:3 E4',
      'bm9 D4 F#4 A4:2 D5:2 C#5:2', 'e7s B4:4 -:4',
      'dj9 - A4 F#4:2 E4 C#4 D4:2', 'dmf -:3 D4 F4 A4 C5:2',
      'aj9 B4:3 C#5 E5:4', 'fm9 G#4:3 F#4 E4:2 -:2',
      'bm9 - D5 B4:2 A4:2 F#4 A4', 'e7s C#5:2 B4 G#4 E4:3 F#4',
      'a69 A4:6 -:2', 'aj9 -:5 E4 F#4 G#4'
    ]]
  };

  const pitch = n => 440 * Math.pow(2, (n - 69) / 12);
  const note = s => (Number(s.slice(-1)) + 1) * 12 + 'C D EF G A B'.indexOf(s[0]) + (s.includes('#') ? 1 : 0);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const twopi = Math.PI * 2, SR = 24000;
  function rng(seed) {
    let x = seed | 0 || 2219;
    return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  }
  const vary = rng(196811);
  const cache = new Map();
  let ac, mixer, cue, timer, hidden = false, broken = false;
  let sceneId = 'title', mVol = .7, fVol = .8, ducked = false;
  function cached(key, generate) {
    if (!cache.has(key)) cache.set(key, generate());
    return cache.get(key);
  }
  function buffer(sec, channels = 1, rate = SR) {
    return ac.createBuffer(channels, Math.ceil(sec * rate), rate);
  }
  function peak(d, v) {
    let p = .00001;
    for (let i = 0; i < d.length; ++i) p = Math.max(p, Math.abs(d[i]));
    for (let i = 0, k = v / p; i < d.length; ++i) d[i] *= k;
  }
  // A damped resonator with a single excitation. The two-pole recurrence is much
  // cheaper than evaluating hundreds of AudioNodes for all the piano strings.
  function partial(d, f, level, tau, phase = 0, at = 0) {
    if (f > SR * .45) return;
    const w = twopi * f / SR, r = Math.exp(-1 / (tau * SR));
    const a = 2 * Math.cos(w) * r, b = r * r;
    let x = level * Math.sin(phase), y = level * Math.sin(phase - w) / r;
    let i = Math.round(at * SR), end = Math.min(d.length, i + Math.ceil(tau * Math.max(2, Math.log(Math.abs(level)*1750)) * SR));
    for (; i < end; ++i) {
      d[i] += x;
      const z = a * x - b * y;
      y = x; x = z;
    }
  }
  // Short sections of band-limited noise. Q controls the colour of the contact.
  function rustle(d, rand, at, duration, amp, f, q, attack = .02) {
    const w = twopi * f / SR, alpha = Math.sin(w) / (2*q);
    const a = 2*Math.cos(w)/(1+alpha), b = (1-alpha)/(1+alpha), c = alpha/(1+alpha);
    let x = 0, y = 0, u = 0, v = 0;
    const off = Math.round(at * SR), n = Math.round(duration * SR);
    const end = Math.min(d.length-off, n);
    for (let i = 0; i < end; ++i) {
      const input = 2*rand()-1;
      const z = a*x - b*y + c*(input-v);
      const t = i/n;
      d[i+off] += z * amp * Math.min(1, t / attack) * (1-t)*(1-t);
      y = x; x = z; v = u; u = input;
    }
  }
  // Three piano strings slowly drift apart in the treble. Higher modes have
  // greater stiffness and die first. A felt strike and short soundboard modes
  // supply the attack, without a sampled instrument or external file.
  function keys(n, kind) {
    return cached(kind+n, () => {
      const r = rng(139*n+57), musicBox = kind === 'box', pluck = kind === 'pluck';
      const b = buffer(pluck ? 1.75 : musicBox ? 2.7 : 4.2), d = b.getChannelData(0);
      const f = pitch(n), high = lim((n-43)/42,0,1);
      if (musicBox) {
        [[1,1,1.02],[2.003,.31,.54],[3.993,.19,.39],[5.38,.12,.165],[7.65,.075,.082],[9.41,.03,.049]].forEach(([m,g,t]) => {
          partial(d,f*m,g,t*(1.4-high*.8),r()*.9);
        });
        partial(d,f*1.005,.23,.61);
        rustle(d,r,0,.026,.34,3800,.78);
      } else {
        const B = .00011 + .00058 * high * high + Math.max(0,44-n) * .000009;
        const sustain = pluck ? .33 : 1.82-high*1.08;
        for (let h = 1; h <= 23; h++) {
          const p = f*h*Math.sqrt((1+B*h*h)/(1+B));
          if (p > 9200) break;
          const strike = .12 + .88 * Math.abs(Math.sin(.395*h));
          const body = 1 + .39*Math.exp(-((p-430)**2)/54000) + .13*Math.cos(p*.021);
          let amp = strike*body*Math.pow(h,-1.31)/(1+(p/2740)**1.55);
          if (h===1 && f<95) amp *= .68;
          const tau = sustain / (1+.071*(h-1)**1.2);
          const phase = r()*1.25 + (h>8&&h<16 ? Math.PI : 0);
          partial(d,p,amp,tau,phase);
          if (!pluck) {
            if (h<=6) {
              partial(d,p*(1.00072+r()*.00037),amp*.55,tau*.88,phase+.39);
              if(n>42) partial(d,p*(.99898+r()*.00041),amp*.47,tau*.81,phase-.23);
            }
            partial(d,p*1.0014,amp*.73, .18/(1+h*.09),phase+.4);
          }
        }
        partial(d,107,.081,.091,r());
        partial(d,237,.071,.055,r());
        partial(d,396,.056,.032,r()*4);
        rustle(d,r,0,.067,.29,780,.84);
        rustle(d,r,0,.026,.13,2670,1);
      }
      const attack = SR*(musicBox ? .0018 : .0038);
      for(let i=0;i<d.length;i++) d[i] *= Math.min(1,i/attack,(d.length-i)/3000);
      peak(d,.87);
      return b;
    });
  }
  // Long swells: independent bow drift and vibrato per player, across a
  // formant-filtered, band-limited wavetable. Crossfade both ends for free loops.
  function section(n) {
    return cached('bow'+n, () => {
      const rand = rng(171*n+402), f = pitch(n), table = new Float32Array(2048);
      const b = buffer(3.7), d = b.getChannelData(0), fade = SR*.42;
      for (let h = 1; h<=34 && f*h<7100; h++) {
        const p = h*f;
        const body = .55 + .65*Math.exp(-((p-440)**2)/50000) + .23*Math.exp(-((p-2400)**2)/800000);
        const level = body*(.8+.4*rand()) / (h**1.18 * (1+(p/2950)**2));
        const phase = rand()*.9;
        for (let i=0;i<2048;i++) table[i] += Math.sin(twopi*i*h/2048+phase)*level;
      }
      for (let player=0; player<5; player++) {
        let cursor=rand()*2048, speed = 2048*f*(1+(player-2)*.00235)/SR;
        const v=twopi*(4.4+rand()*1.4)/SR, drift=twopi*(.35+rand()*.51)/SR;
        const a=rand()*twopi, p=rand()*twopi;
        let press=0,rate=0;
        for(let i=0;i<d.length+fade;i++) {
          const j=i%d.length, env=Math.min(1,i/fade,(d.length+fade-i)/fade);
          const t = Math.floor(cursor);
          const y=table[t&2047]+(table[(t+1)&2047]-table[t&2047])*(cursor-t);
          if (!(i&31)) {
            const wobble=Math.cos(i*drift+a);
            press=.89+.11*wobble;
            rate=speed*(1+.00346*Math.sin(i*v+p)+.0019*wobble);
          }
          d[j] += y * env * press;
          cursor += rate;
        }
      }
      peak(d,.76);
      return b;
    });
  }
  // Loopable rain on the marquee and water running down the roof. Each ear has
  // its own droplets; their sharp edges dull as the player moves farther inside.
  function rain() {
    return cached('rain', () => {
      const b=buffer(5.4,2), rand=rng(9094);
      for (let k=0;k<2;k++) {
        const d=b.getChannelData(k);
        let a=0, l=0, h=0;
        for(let i=0;i<d.length;i++) {
          let x=rand()+rand()-1;
          a+=.028*(x-a); l+=.008*(a-l); h+=.38*(x-h);
          d[i]=(x*.27+h*.31+(a-l)*2.5);
        }
        for(let j=0;j<278;j++) {
          const time = rand() * b.duration, f=560+rand()**2*5600;
          rustle(d,rand,time,.019+.036*rand(),.27+.87*rand(),f,1.1+rand()*3);
          if(j%6===0) partial(d,f*.65,.051,.012,0,time);
        }
        peak(d,.84);
      }
      return b;
    });
  }
  function projector() {
    return cached('motor', () => {
      const b=buffer(1.5), d=b.getChannelData(0), rand=rng(411);
      for(let i=0;i<d.length;i++) {
        const w=twopi*i/SR;
        d[i]=.021*Math.sin(w*48)+.033*Math.cos(w*96)+.013*Math.sin(w*240)+.037*(rand()-.5);
      }
      for(let i=0;i<36;i++) {
        const t=i/24+.0006*rand(), a=(i%4===0 ? 1 : .72) * (.8+.2*rand());
        rustle(d,rand,t,.034,a*.55,960,1.4);
        rustle(d,rand,t+.014,.017,a*.24,2800,.66);
        partial(d,318+rand()*10,a*.12,.006,0,t);
      }
      peak(d,.83); return b;
    });
  }
  // A plucked double bass, and a second, brighter piano with a short pedal.
  // The position of the finger along a string determines the relative heights
  // of its harmonics. Body resonances stay fixed as the bass changes pitch.
  function railNote(n, bass) {
    return cached((bass?'bass':'ivory')+n,()=>{
      const b=buffer(bass?2:3.2), d=b.getChannelData(0), r=rng(819*n+9);
      const f=pitch(n);
      if(bass) {
        for(let j=1;j<=27;j++) {
          const freq=f*j*Math.sqrt(1+.000033*(j*j-1));
          const pluck=Math.sin(.78*j)/Math.pow(j,1.17);
          const body=.64+.54*Math.exp(-((freq-108)**2)/2900)+.34*Math.exp(-((freq-275)**2)/10000);
          const amp=pluck*body;
          const tau=.49/(1+.15*(j-1));
          partial(d,freq,amp,tau,.3*j);
          // A tiny pitch overshoot at the initial release of the string.
          partial(d,freq*1.013,amp*.52,.061/(1+.057*j),.3*j);
        }
        partial(d,99,.097,.069); partial(d,174,.049,.052);
        partial(d,405,.046,.034); partial(d,638,.024,.018);
        rustle(d,r,0,.092,.44,390,1.19,.041);
        rustle(d,r,.011,.047,.119,1870,.93);
      } else {
        const high=lim((n-48)/36,0,1);
        for(let j=1;j<=19;j++) {
          const freq=f*j*Math.sqrt(1+(.00014+.00039*high*high)*(j*j-1));
          if(freq>9510) break;
          const strike=.12+.88*Math.abs(Math.sin(.314*j));
          const tone=strike/Math.pow(j,1.32)/(1+(freq/3890)**1.8);
          const tau=(1.26-.62*high)/(1+.124*(j-1)**1.15);
          const ph=.86*r();
          partial(d,freq,tone,tau,ph);
          if(j<7) {
            partial(d,freq*(.99911-.00029*r()),tone*.43,tau*.82,ph+.24);
            partial(d,freq*(1.00093+.00015*r()),tone*.47,tau*.76,ph-.32);
          }
          partial(d,freq*1.0011,tone*.68,.127/(1+j*.06),ph+.2);
        }
        partial(d,211,.037,.072); partial(d,446,.032,.046);
        rustle(d,r,0,.045,.19,1180,.92);
        rustle(d,r,0,.022,.135,3100,.89);
      }
      for(let i=0;i<d.length;i++) d[i]*=Math.min(1,i/(bass?105:59),(d.length-i)/3100);
      peak(d,.86); return b;
    });
  }
  // The low continuous wheel sound is independent of the rail joints below.
  function wheels() {
    return cached('wheels',()=>{
      const b=buffer(4.8,2), fade=SR*.4;
      for(let ear=0;ear<2;ear++) {
        const d=b.getChannelData(ear), r=rng(6381+ear);
        let a=0,l=0,h=0,z=0,hum=0,level=0,dh=0,dl=0;
        for(let i=0;i<d.length+fade;i++) {
          const y=r()+r()-1;
          a+=.031*(y-a); l+=.038*(a-l); h+=.011*(l-h); z+=.17*(y-z);
          if(!(i&15)) {
            const x=twopi*(i+16)/SR;
            dh=(.019*Math.cos(x*61+.52*Math.sin(x*.7)+ear*.12)-hum)/16;
            dl=(.87+.13*Math.cos(x*.34)-level)/16;
          }
          const air=(z-a)*.062;
          const env=Math.min(1,i/fade,(d.length+fade-i)/fade);
          d[i%d.length]+=(l-h+hum+air)*env*level;
          hum+=dh;level+=dl;
        }
        peak(d,.74);
      }
      return b;
    });
  }
  function effect(name) {
    return cached('fx:'+name, () => {
      const sec = {
        click:.15, tick:.12, clue:.36, unlock:.6, error:.5, paper:.55, glass:1.46,
        footstep:.44, shutter:.52, projector:2.1, thunder:6.9, door:1.32, stamp:.46,
        bell:2.56, whoosh:.7, reverse:1.08, drop:.52, horn:4.7, shatter:1.18,
        dialTurn:.18, dialPulse:.103, dialClick:.196, dialCall:1.1, dialBusy:.84,
        dialUp:.45, dialDown:.45, dialTime:.67, punch:.53,
        walk:.279, carriage:1.17, whistle:4.7, joint:.42, brush:.54, ride:.67, pour:.45
      }[name];
      if (!sec) return;
      const b=buffer(sec), d=b.getChannelData(0), r=rng(291719);
      function noise(at,dur,g,f,q=.85,atk=.02) { rustle(d,r,at,dur,g,f,q,atk); }
      function ring(at,f,g,tau) { partial(d,f,g,tau,0,at); }
      function catchAt(t,g,k=1) {
        noise(t,.021,g,2170*k,.73);
        noise(t+.008,.033,g*.46,640*k);
        ring(t,374*k,.37*g,.013);
        ring(t,1354*k,.094*g,.011);
        ring(t+.002,2412*k,.096*g,.014);
      }
      function thump(t,g,k=1) {
        ring(t,81*k,.46*g,.067);
        ring(t,131*k,.27*g,.038);
        ring(t+.006,209*k,.19*g,.032);
        noise(t,.154,.77*g,370*k,.66);
      }
      switch(name) {
        case 'dialTurn':
          noise(0,.16,.36,1080,.67,.29); noise(.014,.12,.105,2650,.65,.25);
          ring(.009,309,.066,.043); break;
        case 'dialPulse':
          catchAt(0,.54,1.38); catchAt(.044,.27,.76);
          ring(0,699,.086,.011); ring(.01,1431,.067,.014); break;
        case 'dialClick':
          catchAt(0,.47,.86); thump(.005,.21,2.67);
          ring(.006,488,.093,.029); break;
        case 'dialCall':
        case 'dialBusy':
        case 'dialTime': {
          const busy=name==='dialBusy', time=name==='dialTime';
          for(let i=0; i<d.length; i++) {
            const t=i/SR, seg=busy?t%.37:t, length=time?.35:busy?.185:.81;
            const level=lim(Math.min(seg/.008,(length-seg)/.018),0,1);
            d[i]=level*(time?.54*Math.sin(t*twopi*880):
              .43*Math.sin(t*twopi*(busy?480:425))+.33*Math.sin(t*twopi*(busy?620:450)));
          }
          noise(0,.89,.116,1180,.68,.17); break;
        }
        case 'dialUp':
        case 'dialDown': {
          const up=name==='dialUp';
          catchAt(0,.71,.76); thump(.012,.46,2.07);
          catchAt(.094,.53,up?1.54:.62); thump(.111,.53,up?1.95:.96);
          if(up) noise(.134,.31,.22,2450,.73,.1);
          break;
        }
        case 'punch':
          catchAt(.005,.83,.78); thump(.073,.84,1.89);
          noise(.071,.19,.27,1530,.61); catchAt(.084,.97,1.21);
          catchAt(.184,.45,1.09); ring(.191,1450,.076,.044); break;
        case 'click':
          catchAt(0,.78,1.34); catchAt(.038,.5,.91); break;
        case 'tick':
          catchAt(0,.5,1.6); ring(.006,1760,.095,.02); break;
        case 'clue':
          noise(0,.29,.62,4190,.8,.56);
          noise(.021,.29,.47,1260,.8,.42);
          catchAt(.127,.35,1.42); break;
        case 'unlock':
          catchAt(0,.69); catchAt(.051,.49,.79);
          noise(.049,.24,.64,1850,1,.35); catchAt(.152,1.13,.64);
          thump(.17,.5,1.45); ring(.17,638,.09,.067); break;
        case 'error':
          thump(0,.5,1.64); ring(0,146.83,.19,.094);
          thump(.131,.61,1.15); ring(.131,110,.16,.13); break;
        case 'paper':
          for(let i=0;i<5;i++) {
            const f=1200+1200*r();
            noise(i*.048,.26,.3+.22*r(),f,.8,.25);
          }
          for(let i=0;i<21;i++) noise(.09+.22*r(),.018,.25,2400+2200*r(),.64);
          ring(.221,269,.09,.053); break;
        case 'shatter':
          noise(0,.11,1.5,3610,.56);
          ring(.003,1174.66,.63,.057); ring(.01,2458,.27,.086);
          thump(.002,.36,2.14);
          for(let j=0;j<43;j++) {
            const at=.018+r()**2*.64, hz=1690+3890*r(), g=(1-at)*(.21+.22*r());
            noise(at,.058,g,4930,.62);
            ring(at,hz,g,.029+r()*.057);
            ring(at+.024,hz*1.46,g*.3,.029);
          }
          break;
        case 'glass':
          for(let j=0;j<2;j++) {
            const g=j===0?.8:.31;
            [1174.66,1182.1,2739,4091,7197].forEach((hz,k) => ring(.108*j,hz,g/[1,2.1,3,4,6][k],.39/(1+.6*k)));
            noise(.108*j,.038,g,3788,.68);
          }
          break;
        case 'pour':
          // The air space over the water shrinks, raising the cup resonance.
          // A few soft bubbles outlast the main jet.
          noise(.002,.366,.52,3100,.86,.24);
          noise(.027,.36,.49,1550,.63,.28);
          for(let j=0;j<22;j++) {
            const t=.009+j*.015+r()*.008, f=565+1300*t;
            const g=(.68+.38*r())*(1-1.2*t);
            noise(t,.085,g,f,5.4,.1);
            ring(t,f*(1+.36*r()),g*.132,.013);
            ring(t+.006,f*(2+r()),g*.058,.008);
          }
          ring(.349,1063,.13,.018); ring(.393,1438,.068,.011);
          noise(.349,.086,.17,1810,1.3);
          break;
        case 'walk':
          // Polished heel, floorboard, then the quieter sole. Avoid sharp UI
          // transients when a character takes several steps without stopping.
          thump(0,.55,1.55);
          ring(0,337,.171,.027); ring(.004,771,.066,.018);
          noise(0,.035,.48,1610,.76); noise(.013,.168,.21,690,.78,.2);
          ring(.086,192,.101,.034); noise(.077,.091,.266,1280,.95,.15);
          break;
        case 'carriage':
          catchAt(0,.79,.86); catchAt(.054,.49,1.46); thump(.076,.46,1.41);
          noise(.114,.61,.61,545,.86,.34); noise(.154,.53,.215,1980,.71,.29);
          // Roller passage accelerates, then catches in the opposite recess.
          [.151,.237,.304,.356,.403,.446,.49,.536,.589,.647].forEach((t,i)=>{
            noise(t,.052,.28,740+120*r(),1.1);
            ring(t,376+18*r(),.068,.024);
            if(i%3===0) ring(t,141,.072,.046);
          });
          thump(.692,.96,1.31); catchAt(.714,.76,.69);
          ring(.711,1057,.047,.129); catchAt(.827,.48,1.17);
          break;
        case 'whistle': {
          // Air pressure bends the three pipes together. A long call is
          // followed by a shorter one and a distant reflection off the hills.
          noise(.016,2.5,.57,810,1.4,.16); noise(.09,2.17,.241,2820,1.7,.26);
          noise(1.76,1.06,.39,930,.85,.15);
          // A small interpolated sine table keeps the first call responsive.
          const table=new Float32Array(2049);
          for(let i=0;i<=2048;i++) table[i]=Math.sin(twopi*i/2048);
          function sin(x) {
            const j=x|0, k=j&2047;
            return table[k]+(table[k+1]-table[k])*(x-j);
          }
          let phase=0;
          for(let i=0;i<d.length;i++) {
            const t=i/SR;
            if(t<2.67) {
              const a=lim(Math.min((t-.102)/.29,(1.8-t)/.47),0,1);
              const b=lim(Math.min((t-1.71)/.157,(2.67-t)/.44),0,1);
              const wind=a+b;
              phase+=2048*329.64*(.983+.021*wind-.0043*t+.002*Math.sin(23*t))/SR;
              d[i]+=wind*(.56*sin(phase)+.41*sin(phase*1.3338)
                +.26*sin(phase*2.017)+.22*sin(phase*1.995)
                +.073*sin(phase*3.012)+.052*sin(phase*2.674+512));
            }
            if(i>8591) d[i]+=.30*d[i-8591];
            if(i>13721) d[i]+=.147*d[i-13721];
          }
          break;
        }
        case 'joint':
          thump(0,.86,.89); ring(.006,172,.23,.052); ring(.005,468,.172,.059);
          noise(.008,.114,.72,1180,.74);
          ring(.083,133,.31,.062); noise(.083,.093,.64,714,.68);
          ring(.092,770,.063,.083); noise(.115,.21,.25,1320,1.6,.11); break;
        case 'brush':
          noise(0,.49,.6,3550,.61,.21); noise(.035,.38,.58,6170,.76,.27);
          noise(.078,.22,.21,980,.51,.24);
          ring(.081,183,.044,.051); break;
        case 'ride':
          noise(0,.079,.39,5250,.62);
          [1971,2486,3188,4444,5410,6243,6409,7251,7758,9051].forEach((f,i)=>{
            ring(.002*r(),f,.046+r()*.057,.138+r()*.083-.006*i);
          });
          noise(.009,.61,.257,6000,.47,.028); break;
        case 'footstep':
          thump(0,.86,1.26); noise(.042,.23,.35,540,.49,.27);
          thump(.084,.45,.97); noise(.097,.188,.26,1932,.73); break;
        case 'shutter':
          catchAt(0,.95); catchAt(.046,.65,.58);
          noise(.084,.218,.49,2584,.83,.26);
          for(let j=0;j<9;j++) noise(.087+.013*j,.018,.42,1412+48*j,1.1);
          catchAt(.232,.83,.73); thump(.233,.51,2.07); break;
        case 'projector': {
          catchAt(0,.79); thump(.008,.48,1.4);
          const motor=projector().getChannelData(0);
          let p=0;
          for(let i=0; i<d.length; i++) {
            const t=i/SR;
            p+=.32+.68*Math.min(1,t/.46);
            d[i]+=motor[Math.floor(p)%motor.length]*Math.min(.68,t*4,Math.max(0,(sec-t)*.8));
          }
          break;
        }
        case 'thunder':
          noise(0,3.3,1.8,113,.57,.03); noise(.096,2.57,.37,438,.72,.12);
          noise(.08,6.6,3.6,70,1.17,.27);
          for(let i=0;i<12;i++) {
            const at=r()*3.83, f=49+100*r();
            noise(at,.64+1.63*r(),1.14+r()*.75,f,1.02,.11);
            noise(at,.95,.052,820,.71,.19);
          }
          break;
        case 'door':
          catchAt(0,.82,.64); catchAt(.063,.53); thump(.084,.5,.94);
          noise(.13,.89,.37,340,1.14,.38);
          for(let i=0;i<4;i++) noise(.18+.068*i,.35,.16,450+42*i,23,.11);
          thump(.825,.84,.86); catchAt(.839,.62,.54); break;
        case 'stamp':
          noise(0,.08,.37,2264,.55,.78);
          thump(.034,.96,1.14); thump(.049,.67,2.46);
          noise(.04,.086,.83,1600,.64); catchAt(.13,.43,.69); break;
        case 'bell':
          [880,883.8,1780,2346.4,3412,4299].forEach((hz,j) => ring(0,hz,[.71,.28,.12,.17,.15,.044][j],.66/(1+.27*j)));
          catchAt(0,.54,1.17); break;
        case 'whoosh':
          for(let i=0;i<7;i++) noise(i*.052,.34,.78,284+98*i*i,.66,.46);
          noise(0,.7,1.43,370,1.7,.35); break;
        case 'reverse':
          [293.66,440,880.6,1180,2205].forEach((hz,j) => ring(.089,hz,.46/(j+1),.43/(1+.27*j)));
          noise(.09,.99,1.4,1200,.68,.07);
          noise(.08,.54,.8,3800,.73,.16);
          d.reverse(); catchAt(.98,.62,.74); break;
        case 'horn':
          ring(0,98,1,3.47); ring(0,196,.58,2.5); ring(0,294.7,.41,2.86);
          ring(0,195.6,.49,1.87); ring(0,490.1,.15,1.88); ring(0,686,.046,2.24);
          noise(0,3.22,.37,249,1.2,.46);
          for(let i=0;i<d.length;i++) d[i]*=Math.min(1,i/SR/.82,(d.length-i)/SR/2.24);
          break;
        case 'drop':
          noise(0,.089,.72,3482,1);
          ring(0,814,.43,.034); ring(.023,1360,.32,.038);
          ring(.14,966,.11,.026); break;
      }
      for (let i=0;i<d.length;i++) d[i] *= Math.min(1,i/15,(d.length-i)/350);
      peak(d,.83); return b;
    });
  }
  // Stereo early reflections, followed by a seeded, progressively darker field.
  function impulse(sec) {
    const b=buffer(sec,2,ac.sampleRate), rand=rng(1924);
    for(let c=0;c<2;c++) {
      const d=b.getChannelData(c), start=Math.round(ac.sampleRate*(.021+.003*c));
      let low=0,energy=0,envelope=1;
      const decay=Math.exp(-6.7/d.length);
      for(let i=start;i<d.length;i++) {
        const t=(i-start)/d.length;
        low+=(rand()-.5-low)*(.48-.33*t);
        d[i]=low*envelope*Math.min(1,t*36);
        envelope*=decay;
        energy+=d[i]*d[i];
      }
      const k=.89/Math.sqrt(energy);
      for(let i=start;i<d.length;i++) d[i]*=k;
      [.013,.026,.041,.052,.083].forEach((t,j) => {
        d[Math.floor((t+.005*rand())*ac.sampleRate)] += [.19,-.16,.22,-.18,.13][j];
      });
    }
    return b;
  }
  function gain(to, value=1) {
    const g=ac.createGain(); g.gain.value=value;
    if(to) g.connect(to);
    return g;
  }
  function filter(type, f, to, Q=.68) {
    const n=ac.createBiquadFilter();
    // The dry effects bus alternates mono keys and stereo spot sounds. Keep
    // both filter histories alive through those changes in Firefox.
    n.channelCount=2; n.channelCountMode='explicit';
    n.type=type; n.frequency.value=f; n.Q.value=Q; n.connect(to); return n;
  }
  function room(from,to,sec,g) {
    if(!ac.createConvolver) return;
    const wet=gain(to,g), rev=ac.createConvolver();
    rev.normalize=false; rev.buffer=impulse(sec); rev.connect(wet);
    const cut=filter('highpass',132,rev);
    from.connect(filter('lowpass',6200,cut));
  }
  // Spread the room and rain generators across separate turns. The gesture
  // which resumes the audio context stays responsive even on older phones.
  function later(task,ms) {
    window.setTimeout(() => {
      if (!ac || ac.state==='closed') return;
      try { task(); } catch (_) {}
    }, ms);
  }
  function makeMixer() {
    const master=gain(ac.destination,hidden?0:1);
    const safety=ac.createDynamicsCompressor();
    safety.threshold.value=-6; safety.knee.value=8;
    safety.ratio.value=9; safety.attack.value=.003; safety.release.value=.2;
    safety.connect(master);
    const input=filter('highpass',36,safety,.7);
    const music=gain(input,mVol), fx=gain(input,fVol);
    const orchestra=gain(music,ducked?.17:1), foley=gain(fx), weather=gain(fx,airOn?(ducked?.31:1):0);
    const notes=gain(orchestra), spot=gain(foley);
    later(()=>room(notes,orchestra,2.77,.37),39);
    later(()=>room(spot,foley,1.11,.16),147);
    return {master,music,fx,orchestra,weather,notes,spot,safety};
  }
  // AudioParam.value may be stale during ramps in WebKit. A gain target can
  // track a moving volume slider without discontinuities in the signal.
  function setGain(g,v,tc=.018) {
    const t=ac.currentTime;
    const p=g.gain;
    if(p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
    else {
      const prev=p.value;
      p.cancelScheduledValues(t); p.setValueAtTime(prev,t);
    }
    p.setTargetAtTime(v,t,tc);
    p.setValueAtTime(v,t+tc*9);
  }
  function source(buf,bus,t,level,pan=0,rate=1,hold=0,attack=.002,release=.1,loop=false,owner=null,skip=0) {
    if(!buf || level<=0 || (!loop&&skip*rate>=buf.duration)) return;
    const s=ac.createBufferSource(), e=ac.createGain(), p=e.gain;
    const now=ac.currentTime;
    t=Math.max(t,now);
    s.buffer=buf; s.playbackRate.value=rate; s.loop=loop;
    let pg=null;
    if(pan && ac.createStereoPanner) {
      pg=ac.createStereoPanner(); pg.pan.value=lim(pan,-1,1);
      e.connect(pg); pg.connect(bus);
    } else e.connect(bus);
    s.connect(e); p.value=0; p.setValueAtTime(0,t);
    p.linearRampToValueAtTime(level,t+attack);
    const stopAt=loop && !hold ? Infinity : Math.min(loop?Infinity:t+buf.duration/rate,t+(hold || buf.duration/rate)+release);
    if(hold) {
      const at=t+Math.max(attack,hold);
      p.setValueAtTime(level,at);
      p.setTargetAtTime(0,at,release*.24);
      p.setValueAtTime(0,at+release);
    }
    s.onended=() => {
      if(owner) { owner.live.delete(s); releaseRoom(owner); }
      s.onended=null; s.disconnect(); e.disconnect(); if(pg) pg.disconnect();
    };
    if(owner) owner.live.set(s,stopAt);
    s.start(t,loop?vary()*buf.duration:skip*rate);
    if(stopAt<Infinity) s.stop(stopAt);
  }
  function playKey(n, timbre, bus, t, level, hold, pan, owner, exact=false, skip=0) {
    const bow=timbre==='bow', pizz=timbre==='pluck';
    const base = Math.round(n/(bow?3:2))*(bow?3:2);
    const rail=timbre==='bass'||timbre==='ivory';
    const buf = bow ? section(base) : rail ? railNote(base,timbre==='bass') : keys(base,timbre);
    const rate = Math.pow(2,(n-base)/12) * (exact ? 1 : .9995+vary()*.001);
    const attack = bow ? Math.min(hold*.58,.55+.39*vary()) : .001;
    const release = bow ? .94 : pizz ? .25 : timbre==='box' ? .32 : rail ? .17 : .55;
    source(buf,bus,t,level,pan,rate,hold,skip?.037:attack,release,bow,owner,skip);
  }
  // Each scene has a written melody and accompaniment. The conducting clock
  // uses AudioContext time, independent of animation rate and JS timer jitter.
  const bookmarks = {};
  let disc=null;
  // Train suite. The chamber trio swings against a straighter pair of wheel
  // impacts. Both live on the same clock, with separate music and FX levels.
  function railBar(c) {
    const {id,chart,r,measure,start}=c;
    const [bpm,meter,k,s,exposure,,,lines]=chart;
    const arrival=id==='arrival', berth=id==='berth';
    const index=measure%lines.length, pass=Math.floor(measure/lines.length)%4;
    const quote=id==='express' && index===21 && pass===0;
    const [ch,...melody]=(quote?'dm '+theme:lines[index]).split(' '), h=harmony[ch];
    const next=harmony[lines[(index+1)%lines.length].split(' ')[0]];
    const last=index%4===3, close=index%8===7;
    const unit=30/bpm*(1+.006*(r()-.5)+(arrival&&close?.069:0));
    const len=meter*2, light=pass===2, walk=!berth && !arrival && pass===1;
    const lilt=arrival?.11:berth?.17:.232;
    const swell=.91+.11*Math.sin((index%8)*Math.PI/7);
    const swing=at=>at+(at%2===1?lilt:0);
    function line(at,n,kind,level,length,pan,delay=0) {
      c.pending.push({t:start+swing(at)*unit+delay,n,kind,level:level*swell*(.949+.101*r()),hold:length*unit,pan});
    }
    function sound(at,fx,level,rate,pan,kit=false) {
      c.pending.push({t:start+(kit?swing(at):at)*unit,fx,level,rate,pan,kit});
    }
    // A two-feel opens out into a walking chorus. Approach notes are chosen
    // against the *next* bass position, not a rigid repeating interval.
    let fifth=h[1];
    if(fifth>h[0]+7 && fifth>=40) fifth-=12;
    const approach=next[0]+(next[0]<=h[0] || next[0]<=28?1:-1);
    function bass(at,n,g,len) {
      line(at,n,'bass',g*(berth?.83:arrival?.78:1),len,-.16,r()*.013);
    }
    bass(0,h[0],.223,berth?1.65:walk?1.72:3.34);
    if(walk) {
      bass(2,h[2]-12,.133,1.47);
      bass(4,fifth,.162,1.52);
      bass(6,approach,.143,1.73);
    } else if(berth) {
      if(!last) bass(3,fifth,.132,1.2);
      if(index%4===2 || close) bass(6,approach,.147,1.47);
    } else {
      if(!close || pass%2) bass(4,fifth,.159,last?1.43:2.45);
      if(last && !arrival && !light) bass(6,approach,.139,1.39);
    }
    // Piano left hand anticipates a downbeat. Wider sustained responses on the
    // second chorus; only the inner voice stays when the bass is exposed.
    const ivory=arrival?'felt':'ivory';
    function chord(at,parts,g,len) {
      parts.forEach((j,i)=>line(at,h[j],ivory,k*g*(1-.07*i),len,(j-2.7)*.09,.017+i*.012));
    }
    if(arrival) {
      chord(0,[2,3],.131,5.2);
      if(!close) chord(3,[4,5],.091,3.7);
    } else if(berth) {
      chord(index%2?1:0,[2,3],.131,2.3);
      if(!light && index%2===0) chord(5,[4],.119,1.5);
    } else if(light) {
      chord(index%2?3:1,[2,3],.119,2.9);
      if(index%4===2) chord(6,[4,5],.087,1.6);
    } else {
      const early=index%4===0 || last || index%2===pass%2;
      chord(early?0:1,[2,3,4],.132,walk?1.73:2.41);
      if(!close && !quote) chord(early?5:4,index%3?[3,4]:[2,5],.103,1.42);
    }
    if(!light && (arrival || (berth && !last) || (!berth && pass===3 && index%8<6))) {
      line(0,h[2],'bow',.108*s,len-.47,-.43,.11);
      if(!berth || index%4===2) line(0,h[3],'bow',.091*s,len-.32,.41,.21);
    }
    let at=0;
    for(const token of melody) {
      const [name,num]=token.split(':'), beats=Number(num)||1;
      if(name!=='-' && !(light && index%4<2) && !(berth && pass===3 && index%2)) {
        const n=note(name), crossing=light&&n>=72;
        const time=swing(at+beats)-swing(at);
        const emphasis=(at%4===0 || beats>2?.273:beats>1?.248:.21);
        const delay=.027+r()*.012;
        line(at,n-(crossing?12:0),quote?'box':ivory,emphasis*k*(quote?.74:1),time*.92,.104,delay);
        if(pass===3 && n>=72 && beats>1) line(at,n-12,ivory,.093*k,time*.82,-.14,delay+.015);
      }
      at+=beats;
    }
    if(!arrival && !light) {
      const g=berth?.011:.019;
      if(!berth || index%2) sound(1.68,'brush',g,.88+.17*r(),.35,true);
      if(!close) sound(5.67,'brush',g*.88,.92+.15*r(),.27,true);
      if(!berth) {
        sound(0,'ride',.014,.89+.12*r(),-.43,true);
        sound(4,'ride',.011,.91+.13*r(),-.33,true);
        if(walk || (index%4===2 && pass%2)) sound(7,'ride',.008,.93+.18*r(),-.42,true);
      }
    }
    // An axle pair crosses a joint. As dawn breaks the intervals stretch, then
    // stop after the fourth bar; only the rain on the platform remains.
    const rolling=arrival?Math.max(0,1-measure/4):1;
    if(rolling) {
      const level=(berth?.027:.037)*rolling;
      const joints=arrival?[[0,4.12],[.73,5.87],[3.64],[2.91]][measure]:[0,4];
      for(let j=0;j<joints.length;j++) {
        const t=joints[j]+.04*r(), v=level*(.79+r()*.33);
        const rate=(.93+r()*.12)*(arrival?.94-.07*measure:1);
        sound(t,'joint',v,rate,j?.28:-.29);
        sound(t+.49/rate,'joint',v*.72,rate*.93,j?.16:-.18);
      }
    }
    if(r()<exposure) sound(r()*len,'drop',.021,.52+.48*r(),r()*1.49-.76);
    if(!arrival && measure%27===18) sound(0,'thunder',.073,.83+.15*r(),-.26);
    if(id==='express' && measure%41===30) sound(2,'whistle',.028,1,.42);
    c.measure++; c.start+=len*unit;
    c.pending.sort((a,b)=>a.t-b.t);
  }
  function bar(c) {
    if(c.id==='express'||c.id==='berth'||c.id==='arrival') return railBar(c);
    const {id,chart,r,measure,start} = c;
    const [bpm,meter,k,s,exposure,,,lines] = chart;
    const index=measure%lines.length, pass=Math.floor(measure/lines.length)%4;
    const [ch,...melody]=lines[index].split(' '), h=harmony[ch];
    const lush=id==='title' || id==='finale' || id==='credits', tense=id==='stage' || id==='booth' || id==='board';
    const swell=.9+.105*Math.sin((index%8)*Math.PI/7), close=index%4===3;
    const q = 60/bpm * (1+(close?.018:0)+.006*(r()-.5));
    const unit = q/2, len=meter*2;
    function put(at,n,kind,amp,gates,pan,delay=0) {
      c.pending.push({
        t:start+at*unit+delay,n,kind,level:amp*swell*(.935+.122*r()),
        hold:gates*unit,pan
      });
    }
    function key(at,j,level,hold,octave=0,kind='felt') {
      put(at,h[j]+octave,kind,level*k,hold,(j-2.5)*.1,r()*.03);
    }
    // The second pass trades the melody with the upper desk, the third
    // thins out to keys alone, the fourth reprises fragments in octaves.
    if(pass!==2 || index%4===3 || id==='tower') {
      const entering=pass===0 && index<2;
      const richness=pass===1?.83:1;
      put(0,h[2]-(id==='tower'?12:0),'bow',.119*s*richness,len-.54,-.51,.078);
      if(!entering || lush) put(0,h[3],'bow',.11*s*richness,len-.24,.35,.12);
      if((lush && index>=3) || (id==='tower' && index%4===2)) {
        put(0,h[4],'bow',.072*s*richness,len-.77,.57,.215);
      }
    }
    if(id==='booth') {
      key(0,0,.36,2,0,'pluck');
      key(3,1,.25,2,0,'pluck'); key(6,2,.19,2,0,'pluck');
      if(!close) key(8,1,.23,2,0,'pluck');
      if(index%2===0) key(1,3,.19,4);
    } else if(id==='board') {
      if(index%4!==2) key(0,0,.26,4);
      key(2,2,.18,3); key(5,3,.15,3);
      if(pass%2 && !close) key(7,4,.11,2);
    } else if(id==='stage') {
      key(0,0,.28,6);
      if(index%2===0) key(3,1,.18,3);
      if(index%4===2) key(6,5,.085,2,12,'box');
    } else if(meter===3) {
      key(0,0,.27,3,0,id==='lobby'&&pass%2===0?'pluck':'felt');
      key(2,2,.15,3);
      if(!close) key(4,3,.125,2);
      if(!close && pass===1) key(5,4,.10,2);
    } else {
      key(0,0,.212,6);
      key(1,1,.107,3.5);
      if(index!==0 || pass!==0) key(2,2,.115,4);
      if(!close || pass===1) key(4,1,.132,3.6);
      if(index%2 || pass%2) key(5,3,.096,3);
      if(pass===2 || (!melody.length && id==='tower')) {
        key(3,4,.099,2.6); key(6,5,.103,2.5);
      }
    }
    let at=0;
    for (const token of melody) {
      const [name,duration]=token.split(':'), dur=Number(duration)||1;
      if(name!=='-' && !(pass===2 && index%4>=2) && !(pass===3 && tense && index%2)) {
        const n=note(name), high=pass===3 && index%4<2 && n<70;
        const bowed=pass===1 && dur>=3;
        const chime=(id==='dressing' && pass!==1 && index<8) || high;
        const amp=(at===0 || at===4 ? .263 : dur>1?.242:.218) * k;
        const delay=.037+r()*.014+(at%2 ? .014 : 0);
        put(at,n+(chime?12:0),bowed?'bow':chime?'box':'felt',
            amp*(bowed?.94:chime?.63:1),dur*(bowed?.95:1.09),-.05,delay);
        if(lush && (pass===3 || id==='finale') && n>=64 && dur>1) {
          put(at,n-12,'felt',amp*.42,dur,-.23,delay+.015);
        }
      }
      at+=dur;
    }
    // Architectural sounds are part of each location, not the music slider.
    function outside(at,name,level,rate,pan) {
      c.pending.push({t:start+at*unit,fx:name,level,rate,pan});
    }
    if(exposure>.45) {
      const n=Math.floor(r()*5*exposure);
      for(let i=0;i<n;i++) outside(r()*len,'drop',(.017+.038*r())*exposure,.56+.78*r(),r()*1.8-.9);
      if(measure>2 && measure%17===7 && id!=='finale') outside(.5,'thunder',.113*exposure,.86+.27*r(),-.19);
      if((id==='tower' && measure%13===2) || (id==='title' && measure%23===13)) {
        outside(2,'horn',.073*exposure,1,.4);
      }
    }
    c.measure++; c.start+=len*unit;
    c.pending.sort((a,b)=>a.t-b.t);
  }
  function schedule() {
    if(!ac || !cue || hidden || ac.state==='closed') return;
    const c=disc||cue, now=ac.currentTime, horizon=now+.52;
    if(c.start<now-.12) { c.start=now+.08; c.pending.length=0; }
    if(c.start<horizon) bar(c);
    while(c.pending.length && c.pending[0].t<horizon) {
      const e=c.pending.shift();
      if(e.t<now-.12) continue;
      if(e.kit) {
        if(disc||mVol>0) source(effect(e.fx),c.music,e.t,e.level,e.pan,e.rate,0,.001,.1,false,c);
      } else if(e.fx) {
        if(fVol>0) source(effect(e.fx),c.air,e.t,e.level,e.pan,e.rate,0,.001,.1,false,c);
      } else if(disc||mVol>0) playKey(e.n,e.kind,c.music,e.t,e.level,e.hold,e.pan,c,false,e.skip);
    }
  }
  function releaseRoom(c) {
    if(c.retired && !c.live.size) {
      c.music.disconnect(); c.air.disconnect();
    }
  }
  function retire(c,fade) {
    if(!c) return;
    c.retired=true; if(c.id)bookmarks[c.id]=c.measure;
    setGain(c.music,0,fade*.16); setGain(c.air,0,fade*.16);
    const end=ac.currentTime+fade+.06;
    for (const [s,t] of c.live) {
      if(t>end) { try { s.stop(end); } catch (_) {} }
    }
    c.pending.length=0; releaseRoom(c);
  }
  function enter(id) {
    if(!ac || !mixer || disc || (cue && cue.id===id)) return;
    const first=!cue, now=ac.currentTime;
    retire(cue,1.45);
    const chart=charts[id], [,,,,rainMix,roof,motor]=chart;
    const music=gain(mixer.notes,first?.64:.04), air=gain(mixer.weather,0);
    const measure=['title','finale','credits','arrival'].includes(id)?0:bookmarks[id]||0;
    cue={id,chart,start:now+.24,pending:[],measure,live:new Map(),music,air,r:rng(739*id.length+measure+95)};
    const owner=cue;
    function atmosphere() {
      if(cue!==owner) return;
      const canopy=filter('lowpass',roof,air);
      source(rain(),canopy,ac.currentTime,.145*rainMix,0,1,0,.025,.1,true,cue);
      if(motor) source(projector(),air,ac.currentTime,.127*motor,0,1,0,.025,.1,true,cue);
      if(id==='express'||id==='berth'||id==='arrival') {
        const dawn=id==='arrival';
        source(wheels(),air,ac.currentTime,id==='berth'?.049:.063,0,dawn?.81:1,dawn?4.5:0,.18,8,true,cue);
      }
      if(!disc)setGain(air,1,.43);
    }
    if(cache.has('rain')) atmosphere(); else later(atmosphere,211);
    setGain(music,1,first?.19:.39);
  }
  const effects = {
    click:.127,tick:.083,clue:.109,unlock:.193,error:.213,paper:.192,glass:.153,
    footstep:.184,shutter:.214,projector:.195,thunder:.227,door:.232,stamp:.245,
    bell:.163,whoosh:.148,reverse:.165,shatter:.198,horn:.162,
    dialTurn:.093,dialPulse:.14,dialClick:.174,dialCall:.106,dialBusy:.096,
    dialUp:.178,dialDown:.194,dialTime:.084,punch:.221,
    walk:.092,carriage:.198,whistle:.124,pour:.139
  };
  const last=Object.create(null);
  let leftStep=false;
  function sfx(name) {
    if(!mixer || hidden || fVol===0 || !Object.prototype.hasOwnProperty.call(effects,name)) return;
    try {
      const now=ac.currentTime;
      if(now-(last[name]??-1) < (name==='tick'?.029:name==='click'?.041:.066)) return;
      last[name]=now;
      const level=effects[name], rate=name.startsWith('dial')||['glass','bell','reverse','clue','horn','whistle'].includes(name)?1:.953+.095*vary();
      if(name==='walk') {
        leftStep=!leftStep;
        source(effect(name),mixer.spot,now,level*(.89+.18*vary()),leftStep?-.09:.09,rate*(leftStep?.975:1.025));
      } else source(effect(name),mixer.spot,now,level,(vary()-.5)*.22,rate);
      if(name==='clue' || name==='unlock') {
        const seq=name==='clue'?[69,74,76]:[62,69,74,77];
        seq.forEach((n,i)=>playKey(n,'box',mixer.spot,now+.095+i*.117,.132-i*.013,.65,(i-1)*.11,null,true));
      }
    } catch (_) {}
  }
  function tone(hz,sec=.48,kind) {
    if(!mixer || hidden || !fVol || !Number.isFinite(hz) || hz<=0) return;
    try {
      const now=ac.currentTime+.006;
      const len=lim(Number(sec)||.48,.06,5), f=lim(hz,55,1900);
      if(kind==='wire') {
        // A telegraph receiver, dry so a short dot never bleeds into the gap.
        const end=now+lim(Number(sec)||.12,.02,5);
        // A band-limited receiver feeds the same safety limiter as the room.
        // The brief filter tail also flushes its look-ahead at silent gaps.
        if(!mixer.wire) mixer.wire=gain(filter('lowpass',3800,mixer.safety),fVol);
        const osc=ac.createOscillator(), gate=gain(mixer.wire,0), p=gate.gain;
        osc.frequency.value=f;
        p.setValueAtTime(0,now); p.linearRampToValueAtTime(.089,now+.004);
        p.setValueAtTime(.089,end-.004); p.linearRampToValueAtTime(0,end);
        osc.connect(gate);
        osc.onended=()=>{osc.onended=null; osc.disconnect(); gate.disconnect();};
        osc.start(now); osc.stop(end);
      } else if(kind==='horn') {
        const base=lim(Math.round(12*Math.log2(f/440)+69),33,79);
        const rounded=Math.round(base/4)*4;
        const buf=cached('steam'+rounded,()=>{
          const b=buffer(5.95), d=b.getChannelData(0), fund=pitch(rounded);
          [1,.59,.38,.12,.091,.081,.055,.019].forEach((v,j)=>{
            partial(d,fund*(j+1),v,5.8/(1+j*.14));
            partial(d,fund*(j+1)*1.004,.43*v,4.2/(1+j*.13));
          });
          rustle(d,rng(98),0,.46,.65,fund*2,.67,.2);
          peak(d,.84); return b;
        });
        source(buf,mixer.spot,now,.168,0,f/pitch(rounded),len,Math.min(.11,len*.35),.21);
      } else {
        playKey(69+12*Math.log2(f/440),'box',mixer.spot,now,.176,len,0,null,true);
      }
    } catch (_) {}
  }
  function set(music,fx) {
    if(Number.isFinite(music)) mVol=lim(music,0,1);
    if(Number.isFinite(fx)) fVol=lim(fx,0,1);
    if(!mixer) return;
    setGain(mixer.music,mVol); setGain(mixer.fx,fVol);
    if(mixer.wire) setGain(mixer.wire,fVol);
  }
  // The 3D world renders its own spatial weather, so the score can play alone.
  let airOn=true;
  function air(on) { airOn=!!on; if(mixer) setGain(mixer.weather,airOn?1:0,.2); }
  function duck(on) {
    if(ducked===!!on) return;
    ducked=!!on;
    if(!mixer) return;
    setGain(mixer.orchestra,ducked?.17:1,ducked?.057:.32);
    setGain(mixer.weather,airOn?(ducked?.31:1):0,ducked?.068:.31);
  }
  function scene(id) {
    if(!Object.prototype.hasOwnProperty.call(charts,id)) return;
    sceneId=id;
    if(!mixer || hidden) return;
    try { enter(id); } catch (_) {}
  }
  function quiet(p) {
    if(p && typeof p.catch==='function') p.catch(()=>{});
  }
  function wake() {
    if(!mixer || hidden) return;
    if(ac.state!=='running' && ac.resume) quiet(ac.resume());
    enter(sceneId);
    if(!timer) timer=window.setInterval(schedule,96);
  }
  function visibility(off) {
    if(hidden===off) return;
    hidden=off;
    if(!mixer) return;
    try {
      if(off) {
        if(timer) window.clearInterval(timer);
        timer=0;
        mixer.master.gain.cancelScheduledValues(ac.currentTime);
        mixer.master.gain.setValueAtTime(0,ac.currentTime);
        if(ac.suspend) quiet(ac.suspend());
      } else {
        setGain(mixer.master,1,.048);
        wake();
      }
    } catch (_) {}
  }
  function start() {
    if(broken) return;
    try {
      if(!ac) {
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context) return;
        ac=new Context();
        hidden=!!document.hidden;
        mixer=makeMixer();
        document.addEventListener('visibilitychange',()=>visibility(!!document.hidden));
        window.addEventListener('pagehide',()=>visibility(true));
        window.addEventListener('pageshow',()=>visibility(!!document.hidden));
      }
      wake();
    } catch (_) {
      if(!mixer) {
        broken=true;
        try { if(ac && ac.close) quiet(ac.close()); } catch (_) {}
      }
    }
  }
  // While the record player is open, freeze the scene's musical clock. Render
  // four written variations on the existing mixer, excluding location sounds.
  function turntable() {
    start();
    if(!cue||!mixer||disc||ac.state==='closed')return null;
    const room=cue, opened=ac.currentTime, idle={start:Infinity,pending:[]}, album=new Map();
    let closed=false;
    disc=idle;
    setGain(room.music,0,.06);setGain(room.air,0,.06);
    function score(id) {
      if(!album.has(id)){
        const chart=charts[id], notes=[];
        const c={id,chart,start:0,measure:0,r:rng(739*id.length+95),pending:[]};
        for(let i=0;i<chart[7].length*4;i++){
          bar(c);
          for(const e of c.pending)if(!e.fx||e.kit)notes.push(e);
          c.pending.length=0;
        }
        album.set(id,{duration:c.start,notes});
      }
      return album.get(id);
    }
    function stop() {
      if(closed)return;
      if(disc!==idle)retire(disc,.21);
      disc=idle;
    }
    function play(id,seconds=0) {
      if(closed||!Object.prototype.hasOwnProperty.call(charts,id))return;
      stop();
      const {notes,duration}=score(id);
      const from=lim(Number(seconds)||0,0,duration), start=ac.currentTime+.105-from;
      const pending=[];
      for(const e of notes){
        if(e.t>=from)pending.push({...e,t:e.t+start});
        else if(e.hold>from-e.t+.025)pending.push({...e,t:start+from,skip:from-e.t,hold:e.hold-(from-e.t)});
      }
      disc={start:Infinity,pending,live:new Map(),music:gain(mixer.notes),air:gain(null,0)};
      schedule();
      return start;
    }
    function close() {
      if(closed)return;
      stop();closed=true;disc=null;album.clear();
      const pause=ac.currentTime-opened;
      room.start+=pause;
      for(const e of room.pending)e.t+=pause;
      setGain(mixer.music,mVol);setGain(room.music,1,.21);setGain(room.air,1,.32);
      if(sceneId!==room.id&&!hidden)enter(sceneId);
    }
    return {play,stop,close,clock:()=>ac.currentTime,duration:id=>score(id).duration,
      volume:v=>{if(!closed&&Number.isFinite(v))setGain(mixer.music,lim(v,0,1));}};
  }
  window.NoirAudio={start,air,buffer:name=>ac?name==='rain'?rain():effect(name):null,scene,set,sfx,tone,duck,turntable,context:()=>ac,buses:()=>mixer};
})();

