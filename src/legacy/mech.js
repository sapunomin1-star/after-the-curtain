// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
// Rainlight | self-contained workbench puzzles
(() => {
  'use strict';
  let instance = 0;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const svg = (box, inside, cls='') => '<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>';
  const shape = {
    play: '<path d="M6 3L21 12 6 21Z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor" stroke="none"/>',
    wave: '<path d="M2 12H5L8 4L12 20L16 4L19 12H22"/>',
    film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8H22M2 16H22M6 4V8M10 4V8M14 4V8M18 4V8M6 16V20M10 16V20M14 16V20M18 16V20"/>',
    move: '<path d="M12 2V22M8 6L12 2L16 6M8 18L12 22L16 18M2 12H22M6 8L2 12L6 16M18 8L22 12L18 16"/>',
    spin: '<path d="M19.5 9A8 8 0 1 0 20 14M14 9H20V3"/>',
    plus: '<path d="M5 12H19M12 5V19"/>',
    minus: '<path d="M5 12H19"/>',
    undo: '<path d="M4 10L9 5M4 10L9 15M5 10H15Q21 10 21 15Q21 20 15 20H12"/>',
    speed: '<path d="M3 19A10 10 0 1 1 21 19M6 9L7 10M18 9L17 10M12 6V8M12 16L8 12"/><circle cx="12" cy="16" r="2"/>',
    key: '<path d="M12 22V14L6 10C-3 3 10 -3 12 7C14 -3 27 3 18 10L12 14M9 18H15"/>'
  };
  const icon = (name) => svg('0 0 24 24',shape[name],'yjm-icon');
  const gradient = (id, stops, radial=false, vertical=false) => {
    const tag = radial?'radialGradient':'linearGradient';
    return '<'+tag+' id="'+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+
      stops.map((color,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+color+'"/>').join('')+
      '</'+tag+'>';
  };
  function context(root, api, kind) {
    const host = document.createElement('div');
    host.className = 'yjm-host yjm-'+kind;
    root.appendChild(host);
    const clean = [];
    const timers = new Set(), frames = new Set();
    let active = true, done = false;
    const $ = selector => host.querySelector(selector);
    const $$ = selector => Array.from(host.querySelectorAll(selector));
    const on = (target, event, fn, options) => {
      if (typeof target==='string') target = $(target);
      target.addEventListener(event,fn,options);
      clean.push(()=>target.removeEventListener(event,fn,options));
    };
    const later = (fn, ms) => {
      const timer = setTimeout(()=>{ timers.delete(timer); if (active) fn(); }, ms);
      timers.add(timer);
      return timer;
    };
    const cancel = timer => { clearTimeout(timer); timers.delete(timer); };
    const frame = fn => {
      const handle = requestAnimationFrame(t=>{frames.delete(handle); if (active) fn(t);});
      frames.add(handle);
      return handle;
    };
    const status = (msg, tone='') => {
      const out = $('.yjm-message');
      out.dataset.tone = tone;
      out.textContent = msg;
    };
    const solve = () => {
      if (done || !active) return;
      done = true;
      api.solve();
    };
    const cleanup = () => {
      if (!active) return;
      active=false;
      clean.forEach(fn=>fn());
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
      host.remove();
    };
    return {
      host, $, $$, on, later, cancel, frame, status, solve, cleanup,
      uid:'yjm'+(++instance)+'-',
      play: name=>api.sfx(name), tone:(hz,sec,instrument)=>api.tone(hz,sec,instrument),
      state:api.state, save:()=>api.save(),
      quiet:window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduced'),
      message:'<div class="yjm-message" role="status" aria-live="polite" aria-atomic="true"></div>',
      screws:repeat(4,i=>'<i class="yjm-screw yjm-c'+i+'"></i>')
    };
  }

  // Magnetic tape deck
  function reelArt(u) {
    const ink = name => 'url(#'+u+name+')';
    const defs = '<defs>'+
      gradient(u+'flange',['#54483c','#c3b190','#f6e7c9','#907f65','#e2d0ad','#736854','#d2bd94'])+
      gradient(u+'hub',['#877457','#4a4035','#c5ac7e','#ffebbd','#998560','#493e2b'],true)+
      gradient(u+'spool',['#544232','#171719','#30251f','#100f12','#252320'],true)+
      gradient(u+'paper',['#856446','#ebbb7c','#ffe0a2','#fff2c8','#c5935b'],false,true)+
      gradient(u+'metal',['#4f493f','#f1d59c','#a9926c','#493c2d','#d7b47d','#544132'],false,true)+
      gradient(u+'black',['#50433a','#27292a','#121617','#1a1c1c','#0d0e10'],false,true)+
      '<path id="'+u+'petal" d="M-13 -36Q-19 -44 -25 -61 Q-26 -67 -20 -70A73 73 0 0 1 20 -70Q26 -67 25 -61Q19 -44 13 -36Q11 -33 8 -35Q0 -37 -8 -35Q-11 -33 -13 -36Z"/>'+
      '<mask id="'+u+'holes" maskUnits="userSpaceOnUse" x="-95" y="-95" width="190" height="190">'+
      '<circle r="87" fill="white"/>'+repeat(6,i=>'<use href="#'+u+'petal" fill="black" transform="rotate('+i*60+')"/>')+'</mask></defs>';
    const reel = (x, offset) =>
      '<g transform="translate('+x+' 94)"><circle r="90" cy="4" fill="#070b0d" opacity=".78"/>'+
      '<circle r="87" fill="'+ink('black')+'" stroke="#2c2822" stroke-width="4"/><circle r="81" fill="'+ink('spool')+'"/>'+
      repeat(20,i=>'<circle fill="none" stroke="#825d3b" stroke-opacity="'+(i%3===0?.32:.17)+'" r="'+(38+i*2.13)+'"/>')+
      '<g transform="rotate('+offset+')"><g class="yjm-reel"><circle r="87" fill="'+ink('flange')+'" mask="'+ink('holes')+'"/>'+
      '<g fill="none" stroke="#241f19" stroke-width="1.6" opacity=".67">'+
      repeat(6,i=>'<use href="#'+u+'petal" transform="rotate('+i*60+')"/>')+
      '<circle r="83"/><circle r="32"/></g><circle fill="none" stroke="#ffefd7" stroke-opacity=".64" r="85"/>'+
      repeat(3,i=>'<g transform="rotate('+20+i*120+') translate(0 -27)"><circle r="3.6" fill="#332f28"/><circle r="2.5" fill="'+ink('hub')+'"/><path stroke="#2a271f" d="M-1.8 0H1.8"/></g>')+
      '<circle r="20" fill="'+ink('black')+'" stroke="#fbdfad"/><circle r="14" fill="'+ink('hub')+'"/>'+
      repeat(3,i=>'<rect fill="'+ink('metal')+'" stroke="#443420" x="-4" y="-19" width="8" height="16" rx="2" transform="rotate('+i*120+')"/>')+
      '<circle r="7.5" fill="'+ink('flange')+'" stroke="#373023"/></g></g></g>';
    const meter = (id, x, label) =>
      '<g transform="translate('+x+' 17)"><rect x="-84" y="1" rx="9" width="168" height="105" fill="#090e0e" stroke="#8f866d" stroke-width="1.2"/>'+
      '<rect x="-81" y="4" rx="8" width="162" height="98" fill="'+ink('metal')+'"/><rect x="-79" y="6" rx="7" width="158" height="94" fill="#202023"/>'+
      '<rect x="-73" y="12" rx="3" width="146" height="82" fill="'+ink('paper')+'"/>'+
      '<path fill="none" stroke="#503629" d="M -61 55 Q 0 9 61 55"/>'+
      repeat(25,i=>'<path d="M0 -90V-'+(i%4===0?78:84)+'" stroke="'+(i>18?'#b63624':'#38281c')+'" stroke-width="'+(i%4===0?'2':'1')+'" transform="translate(0 109) rotate('+(-42+i*3.5)+')"/>')+
      '<g font-family="serif" font-size="10" font-weight="bold" text-anchor="middle" fill="#362620"><text x="-44" y="59">−20</text><text x="-19" y="49">−7</text><text x="6" y="48">−3</text><text x="29" y="51">0</text><text fill="#a2391e" x="48" y="61">+3</text><text y="67" font-size="13" letter-spacing="2">VU</text></g>'+
      '<g transform="translate(0 89)"><path class="yjm-needle yjm-n'+id+'" d="M-1.4 0 L-.4 -65 L.4 -65 L1.4 0Z" fill="#a62818"/></g>'+
      '<path d="M-73 77Q0 65 73 77V94H-73Z" fill="#24231f"/><path d="M-73 13H-16L-53 72H-73Z" fill="#fff9d4" opacity=".13"/>'+
      '<text fill="#f1d9a5" text-anchor="middle" font-size="14" font-weight="600" x="0" y="89" letter-spacing="2">'+label+'</text></g>';
    const roller = (x,y,r) => '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+ink('black')+'" stroke="#080907" stroke-width="3"/><circle r="'+(r*.74)+'" fill="'+ink('flange')+'"/><circle r="'+(r*.44)+'" fill="'+ink('hub')+'"/><circle r="'+(r*.19)+'" fill="#272421"/></g>';
    return svg('0 0 820 196',defs+
      '<path fill="none" stroke="#161413" stroke-width="3" d="M 95 169 L228 191 H592 L725 169"/>'+
      '<rect x="234" y="137" width="352" height="56" rx="11" fill="#151b1b" stroke="#998468"/>'+
      repeat(6,i=>'<path d="M '+(266+i*7)+' 148 v34 M '+(519+i*7)+' 148 v34" stroke="#060b0b" stroke-width="4" stroke-linecap="round"/>')+
      '<rect x="329" y="145" rx="4" width="162" height="40" fill="'+ink('metal')+'" stroke="#0f1415"/>'+
      '<rect x="333" y="148" rx="2" width="154" height="34" fill="'+ink('black')+'"/>'+
      '<text font-family="Georgia,serif" font-size="14" text-anchor="middle" x="410" y="170" fill="#eacf9d" letter-spacing="3">SILVER ★ 68</text>'+
      roller(231,172,18)+roller(589,172,18)+roller(310,166,10)+roller(510,166,10)+
      reel(121,14)+reel(699,33)+meter('a',319,'A　彩排')+meter('b',501,'B　晚會')+
      '<circle cx="410" cy="119" r="6" fill="#0b0c0a"/><circle cx="410" cy="119" r="4" fill="#f4a446" class="yjm-rec"/>','yjm-tape-art');
  }
  function knob(type, label, min, max) {
    return '<div class="yjm-dial yjm-dial-'+type+'">'+
      '<div class="yjm-dial-name">'+label+'</div>'+
      '<div role="slider" aria-label="'+label+'" aria-valuemin="'+min+'" aria-valuemax="'+max+'" class="yjm-turn" tabindex="0">'+
      svg('0 0 116 106',repeat(31,i=>'<path d="M58 1V'+(i%5?6:10)+'" stroke-width="'+(i%5?'1.1':'2.2')+'" stroke="currentColor" transform="rotate('+(-135+i*9)+' 58 58)"/>'),'yjm-ticks')+
      '<div class="yjm-knob"><div class="yjm-pin"></div></div></div>'+
      '<div class="yjm-step"><button type="button" aria-label="'+label+'減少">'+icon('minus')+'</button><span></span><button type="button" aria-label="'+label+'增加">'+icon('plus')+'</button></div></div>';
  }
  function tape(c) {
    const {host,$,$$,on,state:s,save,later,cancel,play,status,tone,frame,uid} = c;
    if(!Number.isInteger(s.speed)||s.speed<80||s.speed>130||s.speed%2) s.speed=100;
    if(!Number.isInteger(s.shift)||s.shift< -12||s.shift>12) s.shift=0;
    const w=500, h=160, speed=114, shift=-6, duration=3200;
    const review=!!s.done;
    if(review){s.speed=speed;s.shift=shift;host.classList.add('yjm-review');}
    const signals=[.205,.472,.727];
    const factor=()=>speed/s.speed;
    const timeB=t=>.49+(t-.49)*factor()+(s.shift-shift)*.0125;
    const help=review?'錄音已對齊。可單獨試聽，也能讓兩條音軌疊在一起。':'調整晚會帶，讓兩聲汽笛和玻璃碎響都與彩排帶對齊。';
    host.innerHTML = '<div class="yjm-device">'+c.screws+
      reelArt(uid)+'<div class="yjm-mixer">'+knob('speed','帶速',80,130)+
      '<div class="yjm-scope" aria-label="上下音軌。可左右拖動以移動晚會帶。">'+
      '<div class="yjm-screen-top"><span>Ａ　彩排帶</span><span>Ｂ　晚會帶</span></div>'+
      '<svg class="yjm-waves" aria-hidden="true" viewBox="0 0 500 160" preserveAspectRatio="none">'+
      repeat(41,i=>'<path d="M'+i*12.5+' 0V160" stroke="#6fba99" opacity="'+(i%4?.09:.27)+'"/>')+
      repeat(17,i=>'<path d="M0 '+i*10+'H500" stroke="#6fba99" opacity="'+(i%4?.09:.24)+'"/>')+
      '<path d="M0 40H500 M0 120H500" stroke="#a0d9b7" opacity=".3" stroke-width="1.5"/>'+
      '<path class="yjm-guides" d="'+signals.map(t=>'M'+t*w+' 3V157').join('')+'" stroke-dasharray="3 4" stroke="#f2d292" opacity=".48"/>'+
      '<path class="yjm-trackA" fill="#f9cc7b"/><path class="yjm-trackB" fill="#60e7cc"/>'+
      '<g class="yjm-scan" opacity="0"><path d="M0 0V160" stroke="#e3ffee" stroke-width="2"/><path d="M-6 0L0 8L6 0Z" fill="#e3ffee"/></g></svg></div>'+
      knob('shift','位移',-12,12)+'</div>'+
      '<div class="yjm-deck-controls">'+
      '<button type="button" class="yjm-button yjm-listenA">'+icon('play')+'試聽 A</button>'+
      '<button type="button" class="yjm-button yjm-listenB">'+icon('play')+'試聽 B</button>'+
      '<button type="button" class="yjm-button yjm-primary yjm-compare">'+icon('wave')+'疊合比對</button></div></div>'+c.message;
    const A=$('.yjm-trackA'), B=$('.yjm-trackB'), scope=$('.yjm-scope'), scan=$('.yjm-scan');
    const needles=$$('.yjm-needle');
    let locked=false, playback=false, batch=0, waiting=[], hintTimer, layered=false;
    const waveHeight=(t, b)=>{
      const d1=(t-signals[0])*18, d2=(t-signals[1])*22, d3=(t-signals[2])*36;
      const call= .92*Math.exp(-d1*d1)+.60*Math.exp(-d2*d2);
      const glass= Math.exp(-d3*d3*6)+.68*Math.exp(-((d3-.9)**2)*9)+.39*Math.exp(-((d3-1.8)**2)*13);
      const grain= (.61+.21*Math.cos(t*823)+.15*Math.cos(t*105)+.14*Math.sin(t*4213));
      const wind= 1+Math.abs(Math.sin(t*(b?320:687)))*Math.abs(Math.cos(t*(b?89:58)))*3;
      return Math.min(36,wind+33*(call+glass)*grain);
    };
    function wavePath(b){
      const top=[], bottom=[];
      for(let x=0;x<=w;x++){
        const t=x/w;
        const amp=waveHeight(t,b);
        const pos=(b?timeB(t)*w:x).toFixed(1);
        top.push(pos+' '+(-amp).toFixed(1));
        bottom.push(pos+' '+(amp*(.84+.16*Math.cos(t*832))).toFixed(1));
      }
      return 'M'+top.join('L')+'L'+bottom.reverse().join('L')+'Z';
    }
    A.setAttribute('d',wavePath(false));
    const overlay = flag => {
      layered=flag;
      scope.classList.toggle('yjm-joined',flag);
      A.setAttribute('transform',flag?'translate(0 80) scale(1 1.74)':'translate(0 40)');
      B.setAttribute('transform',flag?'translate(0 80) scale(1 1.74)':'translate(0 120)');
    };
    overlay(false);
    function stop(){
      ++batch;
      waiting.forEach(cancel);
      waiting=[];
      host.classList.remove('yjm-running','yjm-success');
      needles.forEach(n=>n.style.transform='');
      scan.setAttribute('opacity',0);
      ['A','B'].forEach(k=>{
        const btn=$('.yjm-listen'+k);
        btn.innerHTML=icon('play')+'試聽 '+k;
        btn.classList.remove('yjm-listening');
      });
      playback=false;
    }
    function describe(mode) {
      if(mode==='A') return '彩排帶　／　碼頭汽笛兩聲，接著傳來玻璃碎響。';
      return '晚會帶　／　先聽汽笛的間隔，再留意玻璃聲的時機。';
    }
    function listen(mode) {
      if(locked) return;
      cancel(hintTimer);
      const same=mode===playback;
      stop();
      if(layered) overlay(false);
      if(same){status(help);return;}
      playback=mode;
      const b=mode==='B', test=mode==='compare';
      const points=b?signals.map(timeB):signals;
      const ratio=b?factor():1;
      if(test){
        locked=!review;
        overlay(true);
        host.classList.add('yjm-success');
        status('三處聲音完全重合。晚會現場播的是下午的錄音。','good');
      }else{
        const button=$('.yjm-listen'+mode);
        button.innerHTML=icon('stop')+'停止 '+mode;
        button.classList.add('yjm-listening');
        status(describe(mode));
      }
      host.classList.add('yjm-running');
      scan.setAttribute('opacity',1);
      const key=batch, then=performance.now();
      function sweep(now) {
        if(key!==batch) return;
        const t=clamp((now-then)/duration,0,1);
        scan.setAttribute('transform','translate('+(w*t).toFixed(2)+' 0)');
        const amp=waveHeight(b?.49+(t-.49-(s.shift-shift)*.0125)/ratio:t,b);
        needles.forEach((n,i)=>{
          if(test||i===+b) n.style.transform='rotate('+(-35+amp*2.28+Math.sin(t*45)*3)+'deg)';
        });
        if(t<1) frame(sweep);
        else {
          stop();
          if(test&&!review)c.solve();
          else{overlay(false);status(help);}
        }
      }
      frame(sweep);
      const at=(pos,fn)=>waiting.push(later(fn,Math.max(0,duration*pos)));
      points.slice(0,2).forEach((t,i)=>{
        const note=i?246.94:164.81;
        const length=(i?.25:.38)*ratio;
        at(t-(i?.036:.058)*ratio,()=>tone(note/ratio,length,'horn'));

      });
      at(points[2],()=>play('shatter'));
    }
    const turners={};
    function update(type, val, silent=false) {
      if(locked||review&&!silent) return;
      const dial=turners[type];
      const {min,max,step,knob,readout,pin}=dial;
      const value=clamp(Math.round(val/step)*step,min,max);
      if(!silent && value===s[type]) return;
      if(playback)stop();
      if(layered)overlay(false);
      s[type]=value;
      const pct=(value-min)/(max-min);
      pin.style.transform='rotate('+(-135+270*pct)+'deg)';
      const text=type==='speed'?value+'%':(value<0?'−':value>0?'+':'')+Math.abs(value)+' 格';
      readout.textContent=text;
      knob.setAttribute('aria-valuenow',value);
      knob.setAttribute('aria-valuetext',text);
      B.setAttribute('d',wavePath(true));
      if(!silent){
        cancel(hintTimer);
        status(s.speed===speed&&s.shift===shift?'三處聲峰看來都吻合了。按下「疊合比對」確認。':help);
        play('tick');
        save();
      }
    }
    function bindDial(type,min,max,step) {
      const dial=$('.yjm-dial-'+type), knob=dial.querySelector('.yjm-turn');
      turners[type]={min,max,step,knob,readout:dial.querySelector('.yjm-step span'),pin:dial.querySelector('.yjm-pin')};
      update(type,s[type],true);
      if(review){
        knob.setAttribute('aria-disabled','true');
        knob.tabIndex=-1;
        dial.querySelectorAll('button').forEach(b=>b.disabled=true);
        return;
      }
      Array.from(dial.querySelectorAll('button')).forEach((button,i)=>{
        on(button,'click',()=>update(type,s[type]+(i?step:-step)));
      });
      on(knob,'keydown',e=>{
        const move={ArrowLeft:-step,ArrowRight:step,ArrowDown:-step,ArrowUp:step,PageDown:-step*4,PageUp:step*4,Home:min-s[type],End:max-s[type]};
        if(!Object.hasOwn(move,e.key))return;
        e.preventDefault();
        e.stopPropagation();
        update(type,s[type]+move[e.key]);
      });
      let drag=null;
      const angle=(e,r)=>Math.atan2(e.clientX-r.x,r.y-e.clientY)*180/Math.PI;
      on(knob,'pointerdown',e=>{
        if(locked||e.button!==0||drag) return;
        const r=knob.querySelector('.yjm-knob').getBoundingClientRect();
        const center={x:r.x+r.width/2,y:r.y+r.height/2};
        drag={center,id:e.pointerId,last:angle(e,center),moved:false,
          vertical:Math.hypot(e.clientX-center.x,e.clientY-center.y)<r.width*.22,
          startY:e.clientY,val:s[type],startVal:s[type]};
        knob.setPointerCapture(e.pointerId);
      });
      on(knob,'pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        if(drag.vertical){
          const delta=drag.startY-e.clientY;
          if(Math.abs(delta)>2) drag.moved=true;
          drag.val=drag.startVal+delta*step/5;
        }else{
          const next=angle(e,drag.center);
          const delta=((next-drag.last+540)%360)-180;
          if(Math.abs(delta)>.25) drag.moved=true;
          drag.last=next;
          drag.val=clamp(drag.val+delta*(max-min)/270,min,max);
        }
        update(type,drag.val);
      });
      on(knob,'pointerup',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        if(!drag.moved&&!drag.vertical) update(type,min+(clamp(drag.last,-135,135)+135)*(max-min)/270);
        drag=null;
      });
      on(knob,'lostpointercapture',()=>drag=null);
    }
    bindDial('speed',80,130,2);
    bindDial('shift',-12,12,1);
    let touch=null;
    on(scope,'pointerdown',e=>{
      if(locked||review||touch||e.button!==0)return;
      touch={id:e.pointerId, x:e.clientX, shift:s.shift, width:scope.getBoundingClientRect().width};
      scope.setPointerCapture(e.pointerId);
    });
    on(scope,'pointermove',e=>{
      if(!touch||touch.id!==e.pointerId)return;
      update('shift',touch.shift+(e.clientX-touch.x)*80/touch.width);
    });
    on(scope,'lostpointercapture',()=>touch=null);
    ['A','B'].forEach(key=>on('.yjm-listen'+key,'click',()=>listen(key)));
    on('.yjm-compare','click',()=>{
      if(locked)return;
      stop(); cancel(hintTimer);
      if(s.speed===speed&&s.shift===shift){play('click');listen('compare');return;}
      play('click');
      overlay(true);
      const fail=s.speed!==speed?(s.speed<speed?'汽笛聲在 B 帶隔得太遠，試著加快帶速。':'汽笛聲在 B 帶靠得太近，試著放慢帶速。'):
        (s.shift>shift?'汽笛間隔吻合，但 B 帶比較晚。往左拖一點。':'汽笛間隔吻合，但 B 帶比較早。往右拖一點。');
      status(fail,'warn');
      hintTimer=later(()=>overlay(false),1750);
    });
    status(help);
  }
  // A hand-painted panorama. The cut frames and the reconstructed tracking
  // shot both come from this same scene, so landmarks and shadows line up.
  function corridor() {
    const W=480,H=282,step=334,first=250,last=first+5*step,full=last+first;
    const scene=document.createElement('canvas');
    const scale=1.8;
    scene.width=full*scale; scene.height=H*scale;
    const p=scene.getContext('2d');
    p.scale(scale,scale);
    let seed=241178;
    const rand=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
    const stops=(g,colors)=>{colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
    const ramp=(x1,y1,x2,y2,...colors)=>stops(p.createLinearGradient(x1,y1,x2,y2),colors);
    const glow=(x,y,r,color)=>stops(p.createRadialGradient(x,y,0,x,y,r),[color,'#fff5ca00']);
    const fill=(ink,x,y,w,h)=>{p.fillStyle=ink;p.fillRect(x,y,w,h);};
    const rect=(ink,x,y,w,h,width=1)=>{p.strokeStyle=ink;p.lineWidth=width;p.strokeRect(x,y,w,h);};
    const ellipse=(ink,x,y,rx,ry=rx)=>{
      p.beginPath();p.ellipse(x,y,rx,ry,0,0,2*Math.PI);p.fillStyle=ink;p.fill();
    };
    const art=(d,ink,border=null,weight=1)=>{
      const shape=new Path2D(d);
      if(ink){p.fillStyle=ink;p.fill(shape);}
      if(border){p.strokeStyle=border;p.lineWidth=weight;p.stroke(shape);}
    };
    const line=(c,d,w=1)=>art(d,null,c,w);
    const local=(x,y,fn)=>{p.save();p.translate(x,y);fn();p.restore();};
    const lettering=(text,x,y,size,color)=>{
      p.textAlign='center';p.textBaseline='middle';
      p.font='bold '+size+'px "Songti TC","Noto Serif TC",serif';
      p.fillStyle=color;p.fillText(text,x,y);
    };
    const dark='#101f21', gold='#ecc989', light='#ffedb3';
    // Corridor mouldings, theatrical carpet and reflections.
    fill(ramp(0,0,0,225,'#102127','#405453','#536560','#293435'),0,0,full,225);
    fill(ramp(0,150,0,225,'#142425','#253437','#111b1c'),0,150,full,76);
    for(let i=0;i<full;i+=78){
      rect('#111f21',i+2,157,72,50,3);
      rect('#6e756155',i+4,159,68,46,1.5);
      rect('#b6ac7b1f',i+2,36,72,102,1.5);
      rect('#b6ac7b19',i+6,40,64,94,1);
      fill('#17272a8c',i,29,2,181);
    }
    for(let i=0;i<6;i++){
      const x=first+i*step;
      fill(glow(x,111,202,i===2?'#91b3b5ba':'#d0ba7d9c'),x-211,0,422,226);
    }
    for(const [y,h] of [[11,12],[25,3],[144,5],[153,3],[210,12]]){
      fill('#0b1a1e',0,y,full,h);
      fill('#c3a46999',0,y-1,full,1.3);
    }
    fill(ramp(0,222,0,H,'#1b292b','#52605a','#192528'),0,222,full,H-222);
    for(let i=0;i<full;i+=180){
      fill(ramp(i,0,i+128,0,'#060c0c55','#ecdaa42b','#1f312c0f'),i,222,128,H-222);
      line('#081315', 'M'+i+' 222l-40 60');
    }
    for(const y of [229,241,261]) fill('#080e0eaa',0,y,full,1);
    for(let i=0;i<3700;i++){
      fill(rand()>.5?'#faf6db14':'#030a0a18',rand()*full,rand()*H,rand()*11,.7);
    }
    function door(end) {
      fill('#0e191b',-88,20,176,202);
      rect('#715f40',-82,23,164,198,2);
      fill(ramp(-73,26,69,219,'#273739','#7e8069','#f8de97'),-72,30,144,192);
      fill(ramp(0,177,0,223,'#ceb77b','#fff4c8'),-72,177,144,46);
      // Door jamb, shadow slit and brass hardware
      fill('#1b2321',-81,20,9,202);fill('#574f38',-74,26,2,196);
      art('M-72 31L-37 50V215L-72 223Z',dark,'#b59456',1.5);
      line('#665432','M-68 41L-42 55V136L-68 139ZM-68 145L-42 143V209L-68 217Z',1.4);
      ellipse(gold,-42,134,3.6);
      if(!end){
        fill('#242820',-10,70,72,99);
        fill(ramp(-8,72,60,156,'#799091','#fbf3c1','#82998e'),-4,76,60,82);
        art('M-2 128L25 78H40L-2 150Z M25 158L55 100V114L33 158Z','#fffade55');
        for(let i=0;i<5;i++){
          for(const x of [-7,59]){
            ellipse(glow(x,79+i*19,12,'#ffdd75ef'),x,79+i*19,12);
            ellipse('#fff7d7',x,79+i*19,3.4);
          }
        }
        fill(dark,-16,172,84,7);fill('#35403f',-10,179,69,44);
        for(let i=0;i<4;i++){
          fill('#423928',i*13+3,171-i*3-5,7,6+i*3);
          fill('#241f19',i*13+5,168-i*3-5,3,4);
        }
      }else{
        fill('#2b4345',-36,55,108,116);
        art('M24 131L-37 106V166L24 139Z',ramp(-36,0,23,0,'#fff5a76b','#fff8c5'));
        for(const [x,y] of [[22,102],[52,104]]){
          ellipse(dark,x,y,15);
          for(let i=0;i<5;i++) ellipse('#c0bc87',x+Math.cos(i*1.257)*9,y+Math.sin(i*1.257)*9,3.5);
          ellipse(gold,x,y,2);
        }
        fill(dark,21,117,38,36);fill(dark,13,129,10,13);
        art('M34 149L25 206H30L40 162L50 206H55L44 149Z',dark);
        fill(glow(12,134,38,'#fffab1e0'),-27,96,78,78);
        fill('#fff6cd',10,130,4,11);
      }
      fill('#1a2525',-82,18,164,34);rect('#f5cb80',-78,20,156,30,1.6);
      lettering(end?'舊放映室':'化妝間',0,36,23,'#ffe0a6');
      art('M-72 222H72L126 282H-147Z',ramp(0,222,0,282,'#fbd58acc','#ead4a600'));
    }
    local(first-52,0,()=>door(false));
    // The cinema one-sheet, moonlit harbour above a dark sea.
    local(first+step-42,0,()=>{
      fill('#0e1819',-61,25,122,167);
      rect('#dbb569',-58,28,116,161,1.7);
      fill('#e4c992',-53,33,106,151);
      fill(ramp(0,40,0,171,'#122e37','#5c8481','#f1bf76'),-48,38,96,136);
      ellipse('#fbe5a5',-9,80,27);
      for(let i=0;i<30;i++)ellipse('#fff4cc',rand()*90-45,42+rand()*60,rand()*1);
      art('M-48 134Q-7 131 7 111T48 93V160H-48Z','#a5523c');
      art('M-48 141Q-18 135 -6 122T48 112V155H-48Z','#702f2b');
      art('M-48 149Q-16 148 0 142T48 127V174H-48Z','#182f35');
      art('M-4 174L11 121Q16 111 11 106Q2 107 5 101L3 99L7 92Q11 80 24 86C36 94 23 98 31 109L49 124L26 113L31 144L43 174Z','#102324');
      line(gold,'M-45 166H45M-45 171H45',1.2);
      lettering('銀',-31,124,18,light); lettering('星',-31,146,18,light);
      fill(glow(0,32,70,'#ffebad9e'),-75,0,150,100);
    });
    // Moonlight, metal mullions, distant skyline, slanting rain
    local(first+2*step,0,()=>{
      fill(dark,-118,22,236,153);
      fill(ramp(0,28,0,162,'#3b666d','#a9ccbf','#fde2aa'),-109,27,218,137);
      ellipse('#f9f1c7',-51,68,23);
      for(let i=-108;i<105;i+=12){
        const h=10+rand()*40;
        fill('#42676b',i,164-h,12,h);
        fill('#b8b785',i+2,168-h,3,4);
      }
      for(let i=0;i<150;i++){
        const x=-103+rand()*208, y=31+rand()*114;
        line('#f4fff152','M'+x+' '+y+'l-5 13',rand()*1.2);
      }
      for(const x of [-57,0,57])fill('#1a2e31',x-3,27,6,139);
      for(const y of [48,102])fill('#1a2e31',-109,y,218,5);
      fill('#d8c490',-123,173,246,3);
      art('M-107 163H106L19 282H-228Z',ramp(0,163,0,282,'#cbe0bd70','#f9edc11a'));
      for(const x of [-57,0,57])art('M'+x+' 163h7l-101 119h-14Z','#11232755');
    });
    // Stair outlines and iron balusters
    local(first+3*step,0,()=>{
      fill(glow(-23,110,130,'#efcb7a99'),-153,0,306,220);
      art('M-153 224L107 44H153L-86 224Z','#101b1b');
      for(let i=0;i<10;i++){
        const x=-150+25*i, y=211-18*i;
        fill('#192729',x,y,69,13);
        fill('#9b8e61',x-1,y,66,3);
        fill(dark,x+3,y-67,4,69);
        ellipse(dark,x+5,y-39,5);
      }
      line('#172527','M-153 150L50 3H153',7);
      line('#b49d68','M-154 145L47 1',2);
      fill('#10191b',-156,140,11,83);
      ellipse('#1a2727',-151,136,9);ellipse(gold,-153,133,3);
      fill('#131e21',86,35,74,12);
    });
    // Film cans, ragged labels and spools in storage.
    local(first+4*step-35,0,()=>{
      fill('#182426',-95,34,190,187); rect('#a58d5d',-92,37,184,183,2);
      for(let j=0;j<3;j++){
        const y=91+j*59;
        fill('#68654e',-95,y,190,5);
        fill('#ead59b',-95,y,190,1);
        for(let i=0;i<3;i++){
          const x=-59+i*59;
          if((j+i)%3!==1){
            ellipse('#9d9d7e',x,y-24,23);
            ellipse('#d5be85',x,y-24,20);
            for(let k=0;k<5;k++)ellipse('#263e3f',x+Math.cos(k*1.257)*13,y-24+Math.sin(k*1.257)*13,5.5);
            ellipse('#112324',x,y-24,4);
          }else{
            for(let n=0;n<4;n++){
              fill(n%2?'#73654b':'#b99e69',x-25,y-10-n*11,50,9);
              fill('#dfd3aa',x-20+n*3,y-8-n*11,14,3);
            }
          }
        }
      }
    });
    local(last+42,0,()=>door(true));
    // Sconces create vertical reference points between the shots.
    for(let i=0;i<5;i++)local(first+step*(i+.5),0,()=>{
      fill(ramp(-14,0,14,0,'#0d1c1f','#394340','#0e1819'),-14,17,28,207);
      fill('#141f1f',-22,23,44,12);
      fill('#172525',-17,204,34,19);
      fill(glow(0,94,76,'#ffda7dae'),-76,18,152,152);
      art('M-14 60H14L9 110H-9Z',ramp(0,60,0,109,'#f9c476','#fffad0','#c99955'),dark,2);
      fill(dark,-18,56,36,6);fill(dark,-12,106,24,5);
      line('#a99565','M0 61V106');
      ellipse(dark,0,115,4.5);
      art('M-11 232H12L36 282H-38Z',ramp(0,232,0,H,'#fcd08b00','#fcd08b55'));
    });
    fill(ramp(0,0,0,H,'#08101087','#0d141500','#0d141500','#06131500','#0408116e'),0,0,full,H);
    const veil=document.createElement('canvas');
    veil.width=960;veil.height=564;
    const g=veil.getContext('2d');
    g.scale(2,2);
    const edge=stops(g.createRadialGradient(W/2,H/2,28,W/2,H/2,283),['#edeed505','#18120c00','#07131447','#060909dc']);
    g.fillStyle=edge;g.fillRect(0,0,W,H);
    for(let i=0;i<18500;i++){
      g.fillStyle=rand()>.54?'#ffffe416':'#03050716';
      g.fillRect(rand()*W,rand()*H,.9,.78);
    }
    function traveller(q, x, phase, depth) {
      const pace=Math.sin(phase), stride=Math.cos(phase), lift=Math.abs(stride)*2;
      const scale=1-depth*.1;
      q.save();
      q.translate(x,246-16*depth);q.scale(scale,scale);
      q.fillStyle='#070d0dab';q.beginPath();q.ellipse(-9,-1,36,4,0,0,Math.PI*2);q.fill();
      const path=(d,ink)=>{q.fillStyle=ink;q.fill(new Path2D(d));};
      const limb=(a,b,c,d,e,f,w,col)=>{
        q.strokeStyle=col;q.lineJoin='round';q.lineCap='round';q.lineWidth=w;
        q.beginPath();q.moveTo(a,b);q.lineTo(c,d);q.lineTo(e,f);q.stroke();
      };
      // Feet plant alternately, with a bent knee and opposing arm swing.
      q.translate(0,lift);
      function leg(dir) {
        const swing=pace*dir, raise=Math.max(0,stride*dir),
          ankleX=swing*24, ankleY=-6-lift-raise*12;
        limb(0,-67,ankleX*.52+raise*12,-35-raise*3,ankleX,ankleY,9,dir<0?'#0b1414':'#080f10');
        limb(ankleX-1,ankleY,ankleX+1,ankleY+1,ankleX+9,ankleY+1-raise*3,6,'#090f10');
      }
      leg(-1);leg(1);
      path('M-6 -107L-5 -116C-23 -145 8 -147 11 -132L11 -128L14 -123L11 -122L10 -116L5 -116L5 -108Z','#091214');
      const drift=4*Math.sin(phase*.52-.8);
      const handX=-6-pace*16,handY=-56-Math.abs(pace)*3;
      limb(4,-100,8+pace*10,-82,11+pace*20,-65+Math.abs(pace)*6,8,'#847d66');
      const coat=q.createLinearGradient(-19,-74,15,-74);
      coat.addColorStop(0,'#6a6855');coat.addColorStop(.27,'#9d9980');coat.addColorStop(.7,'#d6c9a0');coat.addColorStop(1,'#ebd9aa');
      const outline='M-9 -111Q-19 -107 -16 -93L-12 -77L'+(-25+drift)+' -41Q-5 -37 19 -41L11 -74L15 -97Q13 -109 5 -110Z';
      path(outline,coat);
      q.lineWidth=1.6;q.strokeStyle='#323127';q.stroke(new Path2D(outline));
      path('M7 -105L10 -93L9 -76L14 -43L11 -73L12 -91Z','#887653');
      path('M-10 -79L12 -79L13 -75L-13 -75Z','#665a44');
      path('M-16 -110L6 -114L12 -105L-10 -100Z','#605944');
      path('M-16 -110L6 -114L12 -108L-8 -105Z','#ead3a1');
      limb(-7,-99,-10-pace*8,-78,handX,handY,12,'#534e3e');
      limb(-7,-99,-10-pace*8,-78,handX,handY-2,10,'#b9ad8c');
      limb(-5,-99,-7-pace*8,-78,handX+3,handY-2,1.6,'#ded4b3');
      limb(handX,handY-1,handX,handY+2,handX,handY+3,8,'#2a2823');
      // A dark six-hole reel, carried low and close to the coat.
      q.translate(handX,handY+17);
      function metal(x,y,r,fill,stroke,w){
        q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fillStyle=fill;q.fill();
        if(stroke){q.strokeStyle=stroke;q.lineWidth=w;q.stroke();}
      }
      metal(2,.7,19,'#0a0e0f','#867d62',1.6);
      metal(0,0,18.8,'#080e11','#d8c299',1.3);
      metal(0,0,16.4,'#171d1e','#584e3a',1);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+.1*pace;
        metal(Math.cos(a)*10.7,Math.sin(a)*10.7,4,'#b4a880','#e2d09b',.45);
      }
      metal(0,0,4,'#171d1e','#c0a571',1.4);
      metal(0,0,1.7,'#948059');
      q.restore();
    }
    function draw(canvas, t, phase=t*5.4, finishing=0, zoom=0) {
      const q=canvas.getContext('2d');
      q.save();q.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      q.save();
      if(zoom){
        const z=1+zoom*3.2;
        q.translate(W*.5,H*.5);
        q.scale(z,z);
        q.translate(-W*.5-zoom*49,-H*.5-zoom*43);
      }
      q.drawImage(scene,(first+t*step-W/2)*scale,0,W*scale,H*scale,0,0,W,H);
      traveller(q,206+t*17-12*finishing,phase,finishing);
      q.restore();
      q.drawImage(veil,0,0,W,H);
      q.globalAlpha=.25;
      q.fillStyle='#ede3b2';
      q.fillRect(30+t*7,0,.75,H);
      q.fillRect(429-t*9,0,.54,H);
      for(let i=0;i<22;i++)q.fillRect(rand()*W,rand()*H,rand()*2.5,rand()*1.7);
      q.restore();
    }
    return draw;
  }

  function film(c){
    const {host,$,$$,state:s,save,on,play,status,frame,later}=c;
    const review=!!s.done;
    if(review){
      s.order=[0,1,2,3,4,5];s.flip=[0,0,0,0,0,0];host.classList.add('yjm-review');
    }
    const names=['化妝間','海報','窗戶','樓梯','膠卷架','舊放映室'];
    const marks=[
      '<path d="M2 1L15 8L2 15Z"/>','<path d="M8 0L16 8L8 16L0 8Z"/>',
      '<circle cx="8" cy="8" r="7"/>','<path d="M8 0L10 6L16 8L10 10L8 16L6 10L0 8L6 6Z"/>',
      '<path d="M8 0L16 15H0Z"/>','<path d="M1 1H4V15H1ZM6.5 1H9.5V15H6.5ZM12 1H15V15H12Z"/>',
      '<rect x="1" y="1" width="14" height="14"/>'
    ].map(mark=>svg('0 0 16 16',mark,'yjm-cut'));
    const markNames=['起點','菱形','圓形','四角星','三角形','條紋','終點'];
    const draw=corridor();
    if(!Array.isArray(s.order)||s.order.slice().sort().join(',')!=='0,1,2,3,4,5')s.order=[4,2,5,0,3,1];
    if(!Array.isArray(s.flip)||s.flip.length!==6)s.flip=[0,1,0,0,1,1];
    const normal=review?'影格已接好。按下放映，看看人影走去哪裡，手裡又拿了什麼。':'用右上箭頭轉正，拖曳或點兩格交換，讓相同記號相接。';
    let pick=-1, dragging=null, projecting=false, finished=false, run=0, preventClick=0;
    host.innerHTML='<div class="yjm-device">'+c.screws+
      '<div class="yjm-rack"><div class="yjm-tray">'+
      repeat(6,i=>'<div class="yjm-slot"><button type="button" class="yjm-slide" aria-pressed="false" aria-keyshortcuts="R">'+
        '<span class="yjm-emulsion"><canvas aria-hidden="true" width="600" height="353"></canvas>'+
        '<span class="yjm-lmark"></span><span class="yjm-rmark"></span></span></button>'+
        '<span class="yjm-stamp">0'+(i+1)+'</span><button type="button" class="yjm-rotate" aria-label="轉正第 '+(i+1)+' 格" title="旋轉 180°　R">'+icon('spin')+'</button></div>')+
      '</div><div class="yjm-projection" hidden><canvas width="960" height="564" role="img" aria-label="走廊的放映畫面"></canvas><span></span><i></i></div></div>'+
      '<div class="yjm-strip-controls"><div class="yjm-strip-light" aria-hidden="true"></div>'+
      '<button type="button" class="yjm-button yjm-primary yjm-project">'+icon('play')+'放映</button>'+
      '<div class="yjm-strip-light" aria-hidden="true"></div></div></div>'+c.message;
    const slots=$$('.yjm-slot'),slides=$$('.yjm-slide'),faces=$$('.yjm-emulsion'),spins=$$('.yjm-rotate'),
      lightbox=$('.yjm-tray'), stage=$('.yjm-projection'), screen=$('.yjm-projection canvas'),
      counter=$('.yjm-projection span'), meter=$('.yjm-projection i'), projector=$('.yjm-project');
    const setPick=i=>{
      pick=i;
      slots.forEach((slot,j)=>{
        slot.classList.toggle('yjm-held',j===i);
        slides[j].setAttribute('aria-pressed',String(i===j));
      });
    };
    function render(i){
      const id=s.order[i], flipped=s.flip[id];
      const face=faces[i],canvas=face.querySelector('canvas');
      draw(canvas,id);
      face.querySelector('.yjm-lmark').innerHTML=marks[id];
      face.querySelector('.yjm-rmark').innerHTML=marks[id+1];
      face.classList.toggle('yjm-flipped',!!flipped);
      const desc=flipped?'倒置，左邊是'+markNames[id+1]+'，右邊是'+markNames[id]:
        '正立，左邊是'+markNames[id]+'，右邊是'+markNames[id+1];
      slides[i].setAttribute('aria-label','第 '+(i+1)+' 格，'+names[id]+'，'+desc+(review?'。':'。點選兩格交換，按 R 旋轉。'));
    }
    function swap(i,j){
      if(projecting||finished||i===j)return;
      [s.order[i],s.order[j]]=[s.order[j],s.order[i]];
      for(const k of [i,j]){
        const face=faces[k];
        face.style.transition='none';
        render(k);
        // Prevent a rotation while a new piece is laid on the light table.
        void face.offsetWidth;
        face.style.transition='';
      }
      setPick(-1);
      status('已交換第 '+(i+1)+' 與第 '+(j+1)+' 格。排好後按「放映」查看行蹤。');
      save(); play('paper');
    }
    function flip(i){
      if(projecting||finished||dragging)return;
      const id=s.order[i];
      s.flip[id]=s.flip[id]?0:1;
      render(i);setPick(-1);
      status('第 '+(i+1)+' 格已旋轉半圈。看看燈和地板的位置。');
      save();play('tick');
    }
    function choose(i){
      if(projecting||finished)return;
      if(pick===i){setPick(-1);status(normal);play('tick');}
      else if(pick===-1){
        setPick(i);status('拿起了第 '+(i+1)+' 格。再點一格交換，或點原處放回。');play('paper');
      }else swap(pick,i);
    }
    function endDrag(e,drop){
      if(!dragging||dragging.id!==e.pointerId)return;
      const d=dragging;
      dragging=null;
      slots.forEach(slot=>slot.classList.remove('yjm-over','yjm-dragging'));
      slides[d.i].style.transform='';
      if(!d.moved)return;
      preventClick=performance.now()+380;
      if(drop&&d.target>=0&&d.target!==d.i){
        swap(d.i,d.target);
      }else{
        setPick(-1);status(normal);
      }
    }
    slots.forEach((slot,i)=>{
      render(i);
      const button=slides[i];
      if(review){button.disabled=true;spins[i].hidden=true;return;}
      on(spins[i],'click',()=>flip(i));
      on(button,'click',e=>{
        if(e.detail>0&&performance.now()<preventClick && e.currentTarget===slides[i])return;
        choose(i);
      });
      on(button,'keydown',e=>{
        if(projecting||finished)return;
        if(e.key==='r'||e.key==='R'){
          e.preventDefault();e.stopPropagation();flip(i);return;
        }
        const cols=slots[2].offsetTop===slots[0].offsetTop?3:2;
        const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols};
        if(!Object.hasOwn(delta,e.key))return;
        e.preventDefault();e.stopPropagation();
        const dest=i+delta[e.key];
        if(dest<0||dest>=6)return;
        if(e.shiftKey)swap(i,dest);
        slides[dest].focus();
      });
      on(button,'pointerdown',e=>{
        if(projecting||finished||dragging||e.button!==0)return;
        preventClick=0;
        dragging={i,id:e.pointerId,x:e.clientX,y:e.clientY,target:i,moved:false,rects:slots.map(slot=>slot.getBoundingClientRect())};
        button.setPointerCapture(e.pointerId);
      });
      on(button,'pointermove',e=>{
        const d=dragging;
        if(!d||d.id!==e.pointerId)return;
        const dx=e.clientX-d.x,dy=e.clientY-d.y;
        if(!d.moved&&Math.hypot(dx,dy)<7)return;
        if(!d.moved){d.moved=true;slot.classList.add('yjm-dragging');setPick(i);play('paper');}
        const ratio=button.offsetWidth/d.rects[i].width;
        button.style.transform='translate('+(dx*ratio)+'px,'+(dy*ratio)+'px) rotate(-2deg)';
        d.target=d.rects.findIndex(rect=>e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom);
        slots.forEach((sl,j)=>sl.classList.toggle('yjm-over',j===d.target&&j!==i));
      });
      on(button,'pointerup',e=>endDrag(e,true));
      on(button,'lostpointercapture',e=>endDrag(e,false));
    });
    function stop(msg=normal){
      run++; projecting=false;
      stage.hidden=true;
      lightbox.style.visibility='';
      projector.innerHTML=icon('play')+'放映';
      host.classList.remove('yjm-running');
      status(msg,msg===normal?'':'warn');
    }
    function project(){
      if(finished||dragging)return;
      if(projecting){stop();play('click');return;}
      play('click');setPick(-1);
      const cuts=s.order.slice(), correct=cuts.every((id,i)=>id===i&&!s.flip[id]);
      stage.hidden=false;
      lightbox.style.visibility='hidden';
      host.classList.add('yjm-running');
      projecting=true;
      const thisRun=++run;
      let last=-1;
      const start=performance.now();
      function progress(n,t){
        if(n!==last){
          last=n;
          counter.textContent='0'+(n+1)+'   /   06';
          screen.setAttribute('aria-label','放映第 '+(n+1)+' 格，'+names[cuts[n]]+(s.flip[cuts[n]]?'，畫面倒置':''));
          play('tick');
        }
        meter.style.transform='scaleX('+t+')';
      }
      if(correct){
        finished=!review;
        status('試片袋　22:08 – 22:10　·　看清她走過的每扇門。','good');
        projector.innerHTML=review?icon('stop')+'停映':icon('film')+'接片完成';
        projector.disabled=!review;
        const duration=c.quiet?5000:8040;
        const show=now=>{
          if(run!==thisRun)return;
          const t=clamp((now-start)/duration,0,1);
          const u=clamp((t-.025)/.69,0,1);
          const n=Math.round(u*5);
          progress(n,t);
          let aim=u;
          if(u<.09) aim=u*u/.18;
          else if(u>.91) aim=.91-.045+(u-.91)-(u-.91)**2/.18;
          else aim=u-.045;
          const pos=aim*5/.91;
          const close=clamp((t-.73)/.115,0,1);
          if(c.quiet)draw(screen,n,n*23.4,n===5?1:0,t>.76?1:0);
          else draw(screen,pos,pos*23.4,clamp((t-.64)/.09,0,1),close*close*(3-2*close));
          if(t>.77&&counter.textContent!=='放大'){
            counter.textContent='放大';
            screen.setAttribute('aria-label','特寫。人影手上有一卷黑色六孔膠卷。');
            status('再看手邊。那捲膠片的片盤是什麼顏色？有幾個孔？','good');
          }
          if(t<1)frame(show);
          else if(review){
            projecting=false;host.classList.remove('yjm-running');
            projector.innerHTML=icon('play')+'再放映';
            status('照片放大後，能看見黑色的片盤，還有六個孔。','good');
          }else { play('clue');later(c.solve,440); }
        };
        frame(show);
      } else {
        status('試映中，留意畫面是否顛倒，或是人影突然跳到別處。');
        projector.innerHTML=icon('stop')+'停映';
        const show=now=>{
          if(run!==thisRun)return;
          const t=clamp((now-start)/3750,0,1),i=Math.min(5,Math.floor(t*6));
          if(last!==i){
            screen.style.transform=s.flip[cuts[i]]?'rotate(180deg)':'';
            draw(screen,cuts[i]);
          }
          progress(i,t);
          if(t<1)frame(show);
          else{
            const index=cuts.findIndex(id=>s.flip[id]);
            const join=cuts.findIndex((id,j)=>j&&cuts[j-1]+1!==id);
            stop(index!==-1?'第 '+(index+1)+' 格的畫面顛倒了。點右上角的箭頭旋轉。':
              '第 '+join+'、'+(join+1)+' 格之間跳接了。右邊的記號要接到下一格的同款記號。');
          }
        };
        frame(show);
      }
    }
    on(projector,'click',()=>{screen.style.transform='';project();});
    status(normal);
  }

  // Music box. A miniature brass landscape is driven by the cylinder.
  function musicArt(u){
    const ink=name=>'url(#'+u+name+')';
    let seed=16111968;
    const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    const defs='<defs>'+
      gradient(u+'sky',['#071923','#173a45','#4a6d64','#ce9c55'],false,true)+
      gradient(u+'dawn',['#ffeab2','#efc568','#c28745'],false,true)+
      gradient(u+'brass',['#704518','#e8bf77','#fff3c0','#ac7b39','#f5d28b','#613a15'])+
      gradient(u+'axis',['#503716','#f8d99a','#7a552b','#d39c55','#372013'],false,true)+
      gradient(u+'drum',['#361f11','#976333','#daa25a','#ffe294','#c18c43','#845429','#55341c','#372010'],false,true)+
      gradient(u+'moon',['#fff8cc','#ffe29b','#e2a958'],true)+
      '<clipPath id="'+u+'horizon"><path d="M0 0H760V146H0Z"/></clipPath>'+
      '<clipPath id="'+u+'cylinder"><rect x="259" y="99" width="242" height="47" rx="2"/></clipPath>'+
      '<path id="'+u+'star" d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7Z"/>'+
      '<path id="'+u+'wave" d="M0 7Q12 -3 25 6T51 5T76 5T102 5T127 5T153 5T178 5T204 5T229 5T255 5T280 5T306 5T331 5T357 5T382 5T408 5T433 5T459 5T484 5T510 5T535 5T561 5T586 5T612 5T637 5T663 5T688 5T714 5T739 5T765 5T790 5T816 5"/>'+
      '</defs>';
    const moon='<circle cx="386" cy="49" r="41" stroke="#d4b171" stroke-width=".8" fill="none" opacity=".68"/>'+
      repeat(36,i=>'<path d="M386 4V'+(i%3?6:8)+'" stroke="#ebcc85" stroke-width="1" opacity=".83" transform="rotate('+i*10+' 386 49)"/>')+
      '<circle cx="386" cy="49" r="35" fill="'+ink('moon')+'"/>'+
      '<path d="M368 59Q377 50 386 57Q402 49 411 54M363 62H417M386 65H406" fill="none" stroke="#c38c437d" stroke-width="1"/>';
    const backdrop='<rect width="760" height="146" fill="'+ink('sky')+'"/>'+
      repeat(125,()=>'<circle cx="'+random()*760+'" cy="'+(5+random()*73)+'" r="'+(.25+random()*.9)+'" fill="#ffdaa0" opacity="'+(.45+random()*.45)+'"/>')+
      repeat(11,i=>'<use href="#'+u+'star" fill="#f7d996" transform="translate('+(28+i*69)+' '+(13+random()*42)+') scale('+(.43+.56*random())+')"/>')+moon+
      '<path d="M0 50Q48 43 82 66L115 73L157 52Q200 55 241 83L305 90L394 94L485 81L536 70L581 74L616 60L636 64L684 36Q713 47 760 35V115H0Z" fill="#1f4442" stroke="#e3b565" stroke-width="1.3"/>'+
      '<path d="M0 65Q55 50 121 87L186 75L239 98L310 88L446 94Q491 89 511 92Q562 66 595 88L683 55L760 47V130H0Z" fill="#123236" stroke="#aa9759" stroke-width="1.1"/>'+
      '<path d="M0 97Q43 86 80 91T164 103Q211 91 272 103T467 107Q539 88 570 97T633 91T760 79V146H0Z" fill="#0e2d31"/>'+
      '<g transform="translate(597 0)"><path d="M-6 42L-158 51L-142 70L-5 46Z" fill="#fee5a02e"/>'+
      '<path d="M-13 87L-8 44H8L14 87Z" fill="'+ink('dawn')+'"/><path d="M-10 58L9 51V60L-11 68ZM-13 76L11 68V76L-13 84Z" fill="#773325"/>'+
      '<path d="M-12 45V38H-8V28L0 22L8 28V38H12V45Z" fill="#f5d08d" stroke="#6b4a25"/>'+
      '<path d="M-10 28H10M-13 39H13M0 22V17" stroke="#e0ac53" stroke-width="2"/>'+
      '<path d="M-5 30V37M0 30V37M5 30V37" stroke="#674124" stroke-width="2"/>'+
      '<circle cx="-6" cy="34" r="4" fill="#ffefb7"/></g>'+
      '<path d="M0 111Q75 100 115 114T202 115Q290 102 328 112T465 100Q574 115 632 95T760 92V147H0Z" fill="#12343c"/>'+
      repeat(6,i=>'<use href="#'+u+'wave" x="'+(-random()*46)+'" y="'+(95+i*8)+'" fill="none" stroke="'+(i%2?'#f5d48c':'#9cb2a0')+'" stroke-width="'+(i===2?1.6:.72)+'" opacity="'+(.42+random()*.45)+'"/>');
    const boat='<g class="yjm-boat" fill="'+ink('dawn')+'"><path d="M92 96Q130 103 171 92L161 108H106Z" stroke="#714820"/>'+
      '<path d="M131 43Q110 63 109 91L132 92Z M136 54V92L166 87Q146 80 136 54Z" stroke="#e3b75f" stroke-width="1"/>'+
      '<path d="M134 99V35M99 104Q130 108 164 101" stroke="#d3a159" stroke-width="2"/><path d="M135 37L151 41L135 46Z" fill="#b45c46"/></g>'+
      '<g fill="none" stroke="#f7da8a" stroke-linecap="round">'+
      '<path d="M211 36Q219 34 226 41Q230 32 241 30M246 47Q252 43 259 48Q264 40 271 41" stroke-width="1.8"/>'+
      '<path d="M185 48Q191 44 196 50Q200 43 206 45" stroke-width="1.2"/></g>';
    const ornament=(x,dir)=>'<g transform="translate('+x+' 0) scale('+dir+' 1)" fill="none" stroke="#d7b262" stroke-width="1.3">'+
      '<path d="M7 10V137H87M13 10V131H74M21 23V119H54M29 35V104H46"/>'+
      '<path d="M6 7H134L117 11H17L61 70V101L7 139Z" fill="#162e2e" stroke="#d5a859"/>'+
      repeat(6,i=>'<path d="M9 '+(31+15*i)+'L54 74L9 '+(48+11*i)+'" opacity=".88"/>')+
      '<use href="#'+u+'star" transform="translate(54 74) scale(1.6)" fill="#ffe6ac"/>'+
      '<path d="M50 17H150 M71 22H128M70 130H223M96 136H191"/></g>';
    const mechanism='<path d="M221 148V112Q221 100 235 100H525Q539 100 539 112V148Z" fill="#131c1b" stroke="#f3ca76" stroke-width="2"/>'+
      '<rect x="213" y="113" width="334" height="16" fill="'+ink('axis')+'" stroke="#492d1b"/>'+
      '<rect x="256" y="98" width="248" height="49" rx="4" fill="'+ink('drum')+'" stroke="#3e2819" stroke-width="1.8"/>'+
      repeat(2,i=>'<g transform="translate('+(i?505:255)+' 0) scale('+(i?1:-1)+' 1)"><rect x="-4" y="95" rx="2" width="12" height="54" fill="'+ink('axis')+'" stroke="#422819"/>'+
      '<rect x="8" y="104" width="8" height="34" rx="2" fill="'+ink('brass')+'" stroke="#422819"/>'+
      '<rect x="16" y="94" width="13" height="53" rx="5" fill="'+ink('brass')+'" stroke="#422819"/>'+
      '<path d="M19 100V141M25 100V141" stroke="#503319" stroke-width="1.4"/></g>')+
      '<g clip-path="'+ink('cylinder')+'">'+repeat(39,i=>'<path d="M'+(264+i*6.1)+' 100V146" stroke="#573419" opacity=".5"/>')+
      '<g class="yjm-pins">'+repeat(18,i=>repeat(4,j=>'<g transform="translate('+(265+((i%9)*17+j*11)%38*6.06)+' '+(53+i*6)+')"><ellipse rx="2.1" ry="1.7" fill="#522f12"/><ellipse rx="1.85" ry="1.05" cy="-1.7" fill="#fff0ae"/></g>'))+'</g></g>'+
      repeat(32,i=>'<rect x="'+(269+i*7)+'" y="126" width="5.7" height="21" fill="'+ink('brass')+'" stroke="#362616" stroke-width=".65"/>');
    return svg('0 0 760 146',defs+'<g clip-path="'+ink('horizon')+'">'+backdrop+boat+ornament(0,1)+ornament(760,-1)+mechanism+'</g>','yjm-music-art');
  }

  function box(c){
    const {host,$,$$,state:s,save,on,status,later,cancel,play,tone,uid}=c;
    const review=!!s.done;
    const notes=[[1,4,5,6,5,3,4],[1,4,5,6,1,7,5]];
    const hz=[220,246.94165,261.62557,293.66477,329.62756,349.22823,391.99544];
    const pitch=['A','B','C','D','E','F','G'];
    if(s.part!==1)s.part=0;
    if(!Array.isArray(s.take)||s.take.length>6||s.take.some(n=>!Number.isInteger(n)||n<1||n>7))s.take=[];
    let playing=false, demo=[], checking=false, assisted=false, lampTimer=null, answering=false;
    const phrase=()=>s.part?'第二句':'第一句';
    const ready=()=>review?'可以重聽她們的曲子，也可以自由彈奏。琴鍵與數字鍵都能用。':s.heard?'照剛才亮燈的順序彈七音。節奏不限，按「重聽」可再聽一次。':'先上發條，記住七個音。等燈熄滅，再用琴鍵或數字鍵彈回去。';
    host.innerHTML='<div class="yjm-device">'+c.screws+
      '<div class="yjm-painting">'+musicArt(uid)+'</div>'+
      '<div class="yjm-memory"><span class="yjm-phrase"></span>'+
      '<div class="yjm-score" role="group" aria-label="彈奏紀錄">'+repeat(7,()=>'<span></span>')+'</div>'+
      '<button type="button" class="yjm-undo" title="退一音" aria-label="退一音">'+icon('undo')+'<span>退一音</span></button></div>'+
      '<div class="yjm-keybed">'+
        repeat(7,i=>'<button type="button" data-note="'+(i+1)+'" aria-keyshortcuts="'+(i+1)+'" aria-label="琴鍵 '+(i+1)+'，音名 '+pitch[i]+'" class="yjm-ivory"><i></i><span>'+(i+1)+'</span></button>')+
        [1,3,4,6].map(i=>'<i class="yjm-ebony" style="left:'+i*100/7+'%"></i>').join('')+
      '</div><div class="yjm-box-controls">'+
      '<button type="button" class="yjm-button yjm-primary yjm-crank"></button>'+
      '<button type="button" class="yjm-button yjm-assist">'+icon('speed')+'慢速跟彈</button></div></div>'+c.message;
    const keys=$$('.yjm-ivory'), dots=$$('.yjm-score span'), wind=$('.yjm-crank'), aid=$('.yjm-assist'), undo=$('.yjm-undo');
    function update(){
      $('.yjm-phrase').textContent=review&&!playing?'自由彈':phrase();
      wind.innerHTML=playing?icon('stop')+'停止':review?icon('play')+'播放全曲':icon('key')+(s.heard?'重聽'+phrase():'上發條');
      aid.innerHTML=review?icon('speed')+'慢速播放':assisted?icon('stop')+'結束跟彈':icon('speed')+'慢速跟彈';
      aid.setAttribute('aria-pressed',String(assisted));
      wind.disabled=checking;
      aid.disabled=checking;
      undo.disabled=checking||playing||!s.take.length;
      dots.forEach((dot,i)=>{
        dot.classList.remove('yjm-singing','yjm-miss');
        dot.classList.toggle('yjm-filled',s.take[i]!=null);
        dot.classList.toggle('yjm-next',!review&&!playing&&s.take.length===i);
        dot.textContent=s.take[i]??'';
      });
      $('.yjm-score').setAttribute('aria-label','已彈 '+s.take.length+' 音。'+s.take.join('、'));
    }
    function clearLamp(){
      keys.forEach(k=>k.classList.remove('yjm-lit','yjm-pressing'));
      dots.forEach(d=>d.classList.remove('yjm-singing'));
      cancel(lampTimer);
    }
    function show(n,index,byPlayer=false,hold=false){
      clearLamp();
      keys[n-1].classList.add(byPlayer?'yjm-pressing':'yjm-lit');
      if(!byPlayer){
        dots[index].classList.add('yjm-singing');
        dots[index].textContent=n;
      }
      tone(hz[n-1],.41);
      if(!hold)lampTimer=later(()=>{
        clearLamp();
        if(!byPlayer)dots[index].textContent=s.take[index]??'';
      },byPlayer?170:395);
    }
    function stop(){
      demo.forEach(cancel);demo=[];
      clearLamp();host.classList.remove('yjm-running');
      playing=assisted=answering=false;
      update();
    }
    function reprise(slow=false){
      const pause=playing&&!slow;stop();
      if(pause){status(ready());return;}
      playing=true;assisted=slow;s.part=0;s.take=[];
      update();play('tick');host.classList.add('yjm-running');
      const beat=slow?850:540;
      const describe=()=>status((slow?'慢速演奏':'全曲演奏')+'　／　'+phrase()+'。點琴鍵可切回自由彈奏。');
      describe();
      notes.forEach((group,j)=>group.forEach((n,i)=>{
        const pos=j*8+i+(!j&&i>4?1:0);
        demo.push(later(()=>{
          if(j!==s.part){s.part=j;update();describe();}
          show(n,i);
        },240+pos*beat));
      }));
      demo.push(later(()=>{stop();status(ready());},240+16*beat));
    }
    function listen(){
      if(review){reprise();return;}
      if(checking)return;
      const pause=playing;stop();
      if(pause){status(ready());return;}
      playing=true;
      update();play('tick');
      status(phrase()+'演奏中，留意琴鍵依序亮起的數字。');
      host.classList.add('yjm-running');
      const list=notes[s.part];
      list.forEach((n,i)=>{
        const time=300+(i+(!s.part&&i>4?1:0))*540;
        demo.push(later(()=>show(n,i),time));
      });
      demo.push(later(()=>{
        s.heard=true;stop();save();
        status(ready());
      },300+(s.part?7:8)*540));
    }
    function guide(){
      if(!assisted||checking)return;
      const n=notes[s.part][s.take.length];
      answering=true;
      show(n,s.take.length,false,true);
      status(phrase()+'，第 '+(s.take.length+1)+' 音。請按亮起的 '+n+' 號琴鍵。');
    }
    function toggleGuide(){
      if(review){reprise(true);return;}
      if(checking)return;
      const was=assisted;stop();
      if(was){status(ready());return;}
      assisted=true;s.heard=true;
      const firstError=s.take.findIndex((n,i)=>n!==notes[s.part][i]);
      if(firstError!==-1)s.take=s.take.slice(0,firstError);
      play('tick');update();save();
      host.classList.add('yjm-running');
      demo.push(later(guide,260));
      status('音樂盒會等待你彈出同一個音，再示範下一音。');
    }
    function check(){
      checking=true;update();
      const mismatch=s.take.findIndex((n,i)=>n!==notes[s.part][i]);
      if(mismatch!==-1){
        dots[mismatch].classList.add('yjm-miss');
        status('第 '+(mismatch+1)+' 音不對。前面彈對的音會保留下來，可以重聽旋律。','warn');
        play('error');
        later(()=>{s.take=s.take.slice(0,mismatch);checking=false;update();save();},680);
        return;
      }
      play('clue');
      if(!s.part){
        status('第一句吻合了，接著是第二句。留意最後三個音。','good');
        const keepAid=assisted;
        later(()=>{
          stop();s.part=1;s.take=[];s.heard=false;
          checking=false;save();update();if(keepAid)toggleGuide();else listen();
        },1150);
      }else{
        stop();host.classList.add('yjm-running','yjm-success');
        status('琴聲落下，盒底的暗扣鬆開了。','good');
        later(()=>{play('unlock');c.solve();},1200);
      }
    }
    function hit(n){
      if(review){
        if(playing)stop();
        s.take.push(n);
        if(s.take.length>7)s.take.shift();
        show(n,s.take.length-1,true);update();status(ready());return;
      }
      if(checking||playing||assisted&&!answering)return;
      if(!s.heard){show(n,0,true);status(ready());return;}
      if(assisted&&n!==notes[s.part][s.take.length]){
        status('再試一次，跟著發亮的 '+notes[s.part][s.take.length]+' 號琴鍵彈。','warn');return;
      }
      answering=false;
      s.take.push(n);
      show(n,s.take.length-1,true);
      update();
      if(s.take.length===7) check();
      else{
        save();
        if(assisted)demo.push(later(guide,520));
        else status(phrase()+'已彈 '+s.take.length+' 音，還有 '+(7-s.take.length)+' 音。可按退格鍵更正。');
      }
    }
    function back(){
      if(checking||playing||!s.take.length)return;
      if(assisted){
        demo.forEach(cancel);demo=[];answering=false;
        clearLamp();
      }
      s.take.pop();
      update();if(!review)save();play('tick');
      if(assisted)demo.push(later(guide,220));
      else status('退回一音。'+ready());
    }
    on(wind,'click',listen);on(aid,'click',toggleGuide);on(undo,'click',back);
    keys.forEach((key,i)=>{
      on(key,'pointerdown',e=>{if(e.button===0)hit(i+1);});
      on(key,'click',e=>{if(!e.detail)hit(i+1);});
    });
    on(document,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.isComposing||e.defaultPrevented||!host.isConnected||!host.getClientRects().length)return;
      const field=e.target;
      if(field.closest?.('input,textarea,select,[contenteditable="true"]'))return;
      const dialog=host.closest('[role="dialog"]');
      if(host.closest('[inert]')||field!==document.body&&!host.contains(field)&&!dialog?.contains(field))return;
      if(/^[1-7]$/.test(e.key)){e.preventDefault();hit(+e.key);}
      else if(e.key==='Backspace'){e.preventDefault();back();}
    });
    update();
    status(ready());
  }

  window.mountMech = (id, root, api) => {
    const c = context(root, api, id);
    try {
      if (id==='tape') tape(c);
      else if (id==='film') film(c);
      else if (id==='box') box(c);
      else throw new Error('Unknown mechanism '+id);
    } catch (err) {
      c.cleanup();
      throw err;
    }
    return c.cleanup;
  };
})();

