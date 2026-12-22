// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* 銀星大戲院 • 舞台配線盤
   A continuity check on the fixed loom. Nothing the player touches rewires the stage. */
(() => {
  'use strict';
  let serial=0;
  const sources=['開演鈴','麥克風','定音器','備用'];
  const pins=['甲','乙','丙','丁'];
  const order=[0,2,1];
  const paths=[
    [[0,2],[1]],
    [[0,2],[1],[0]]
  ];
  // Each column lists pairs of adjacent lanes that pass over one another.
  // Use the same braid for drawing, keyboard descriptions and the answer key.
  const walk=(lane,side)=>{
    const rows=[lane], words=[];
    for(const swap of paths[side]){
      const d=swap.includes(lane)?1:swap.includes(lane-1)?-1:0;
      words.push(d===1?'下移一排':d===-1?'上移一排':'直走');
      rows.push(lane+=d);
    }
    return {rows,end:lane,hint:words.join('、')};
  };
  const route=start=>{
    const a=walk(start,0), b=walk(a.end,1);
    return {point:a.end,jack:b.end,hint:'左段從第'+(start+1)+'排起，'+a.hint+'。右段接著'+b.hint+'。'};
  };
  const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const wrap=(box,art,cls='')=>'<svg viewBox="'+box+'" class="'+cls+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+art+'</svg>';
  const icon=(name)=>wrap('0 0 32 32','<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+({
    0:'<path d="M4 24H28C24 20 24 17 24 14A8 8 0 0 0 8 14C8 17 8 20 4 24ZM14 6V5A2 2 0 1 1 18 5V6M13 27Q16 31 19 27M4 7L2 13M28 7L30 13"/>',
    1:'<rect x="10" y="2" width="12" height="18" rx="5"/><path d="M6 12V14A10 10 0 0 0 26 14V12M16 24V30M9 30H23M11 7H15M17 7H21M11 11H15M17 11H21M11 15H15M17 15H21"/>',
    2:'<path d="M10 3V14A6 6 0 0 0 22 14V3M16 20V26M6 6Q4 9 6 12M26 6Q28 9 26 12M3 4Q0 9 3 14M29 4Q32 9 29 14"/><circle cx="16" cy="28" r="2"/>',
    3:'<path d="M5 16H27M16 5V27" opacity=".7"/><circle cx="16" cy="16" r="10"/>',
    headset:'<path d="M4 20V15A12 12 0 1 1 28 15V20M7 12A9.5 9.5 0 0 1 25 12"/><rect x="3" y="16" width="7" height="12" rx="3"/><rect x="22" y="16" width="7" height="12" rx="3"/>',
    next:'<path d="M4 16H28M18 6L28 16L18 26"/>',
    check:'<path d="M4 17L12 25L28 7" stroke-width="3"/>',
    up:'<path d="M16 28V4M6 14L16 4L26 14"/>',
    down:'<path d="M16 4V28M6 18L16 28L26 18"/>',
    search:'<circle cx="13" cy="13" r="10"/><path d="M21 21L29 29M8 13H18M13 8V18"/>',
    back:'<path d="M4 15A12 12 0 1 1 7 24M4 6V16H14"/>'
  })[name]+'</g>','lqc-icon');
  const gradient=(id,colors,kind='v')=>{
    const stops=colors.split(' '), radial=kind==='r', tag=radial?'radialGradient':'linearGradient';
    return '<'+tag+' id="'+id+'" '+(kind==='v'?'x1="0" y1="0" x2="0" y2="1"':radial?'cx=".41" cy=".35" r=".72"':'')+'>'+
      stops.map((s,j)=>'<stop offset="'+j/(stops.length-1)+'" stop-color="#'+s+'"/>').join('')+'</'+tag+'>';
  };
  function meter(u) {
    const fill=s=>'url(#'+u+s+')';
    const dial=gradient(u+'ivory','efd6a3 fff3d3 e4bb77 916238','r')+
      gradient(u+'brass','e2bd85 6e5038 36251f b69259')+
      gradient(u+'face','594839 322721 1a1410 3e3028')+
      gradient(u+'cap','e5d099 866243 251d18','r');
    return wrap('0 0 306 128','<defs>'+dial+'</defs>'+
      '<rect x="2" y="3" width="302" height="122" rx="14" fill="'+fill('face')+'" stroke="#151513" stroke-width="4"/>'+
      '<rect x="6" y="7" width="294" height="114" rx="10" fill="none" stroke="#f2d397" opacity=".34"/>'+
      '<rect x="14" y="13" width="278" height="96" rx="7" fill="#15130f" stroke="'+fill('brass')+'" stroke-width="3"/>'+
      '<rect x="18" y="17" width="270" height="88" rx="4" fill="'+fill('ivory')+'"/>'+
      '<g transform="translate(153 139)"><path d="M-76.86 -55.84 A95 95 0 0 1 76.86 -55.84" stroke="#75402c" stroke-width="1.2" fill="none"/>'+
      times(41,i=>{
        const a=(i-20)*2.7, k=i%8===0;
        return '<g transform="rotate('+a+')"><path d="M0 -99V-'+(k?86:i%4?94:91)+'" stroke="'+(i>=32?'#9c3023':'#483321')+'" stroke-width="'+(k?2.2:1.3)+'"/>'+
          (k?'<text x="0" y="-106" fill="'+(i>=32?'#9a2d1b':'#443126')+'" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="14" transform="rotate('+(-a)+' 0 -111)">'+i/4+'</text>':'')+'</g>';
      })+'</g><path d="M204 59 A95 95 0 0 1 230 83" stroke="#b1472f" stroke-width="4" fill="none"/>'+
      '<text x="153" y="72" text-anchor="middle" font-size="18" font-weight="bold" fill="#552d21" font-family="Georgia,serif">V U</text>'+
      '<text x="153" y="92" text-anchor="middle" font-size="10" letter-spacing="2.2" fill="#6d452c" font-family="Georgia,serif">SILVER STAR</text>'+
      '<g clip-path="url(#'+u+'window)"><defs><clipPath id="'+u+'window"><rect x="18" y="17" width="270" height="88" rx="4"/></clipPath></defs>'+
      '<g class="lqc-hand"><path d="M151 139L152 37L154 37L155 139Z" fill="#2c1b18"/><path d="M153 37V54" stroke="#a12c1b" stroke-width="2.6"/></g>'+
      '<path d="M18 17H244L155 33L18 76Z" fill="#ffffe2" opacity=".16"/><path d="M230 17H253L120 105H97Z" opacity=".07" fill="#fff"/></g>'+
      '<path d="M117 115Q153 72 189 115Z" fill="'+fill('face')+'"/><circle cx="153" cy="109" r="8" fill="'+fill('cap')+'"/><path d="M148 111L158 107" stroke="#271c13" stroke-width="2"/>','lqc-meter');
  }
  // Each sleeve is drawn from end to end so crossings have an unmistakable top
  // and underside. A tracer lights only after the contacts have been checked.
  function loom(side,width,height) {
    const dy=height/4, dx=width/paths[side].length, w=limit(Math.min(height*.029,width*.074),3.7,8.6);
    return times(4,k=>{
      const lane=side?[1,3,2,0][k]:[0,3,2,1][k];
      const y=i=>dy*(i+.5);
      const rows=walk(lane,side).rows;
      let d='M-2 '+y(lane)+'H0';
      for(let j=1;j<rows.length;j++) {
        const a=y(rows[j-1]), b=y(rows[j]);
        d+='C'+dx*(j-.56)+' '+a+' '+dx*(j-.44)+' '+b+' '+dx*j+' '+b;
      }
      d+='h2';
      const edge=(color,v,more='')=>'<path stroke="'+color+'" stroke-width="'+v+'" d="'+d+'" '+more+'/>';
      return '<g data-lane="'+lane+'" fill="none">'+
        edge('#020c0b',w+5.2,'opacity=".76" transform="translate(0 2)"')+
        edge('#101612',w+3.1)+edge('#775741',w+.5)+
        edge('#c8ab78',w-1,'transform="translate(0 -.6)"')+
        edge('#eddaa5',w*.48,'transform="translate(0 -1)" opacity=".77"')+
        edge('#4b291b',w*.77,'stroke-dasharray="1.1 3.5" opacity=".24"')+
        edge('#5bdeb7',w,'class="lqc-path-on"')+
        edge('#faffd6',w*.46,'class="lqc-flow" stroke-dasharray="2 19" stroke-linecap="round"')+
        '</g>';
    });
  }
  const screws=times(4,i=>'<span aria-hidden="true" class="lqc-screw lqc-s'+i+'"></span>');
  function rack(u) {
    const guides='<span class="lqc-rule" aria-hidden="true"></span>';
    const cords=side=>'<svg class="lqc-loom" data-side="'+side+'" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>';
    const terminals=(kind,labels)=>'<div class="lqc-strip lqc-'+kind+'s">'+times(4,i=>
      '<button type="button" class="lqc-'+kind+'" data-'+kind+'="'+i+'" aria-pressed="false" aria-label="'+(kind==='point'?'接點 ':'插孔 ')+labels[i]+'">'+
      '<span>'+labels[i]+'</span><i aria-hidden="true"></i></button>')+'</div>';
    return '<section class="lqc-bench">'+
      '<div class="lqc-dash"><div class="lqc-prompt"><div class="lqc-brand">✦ <b></b> ✦</div><strong></strong></div>'+
      meter(u)+
      '<div class="lqc-checks">'+['線路','訊號'].map(t=>'<div class="lqc-lamp"><i></i><span>'+t+'</span><b>待測</b></div>').join('')+'</div></div>'+
      '<div class="lqc-cols lqc-label" aria-hidden="true"><span>音源</span>'+guides+'<span>接點</span>'+guides+'<span>插孔</span></div>'+
      '<div class="lqc-cols lqc-rails"><div class="lqc-strip lqc-sources">'+times(4,i=>
        '<button type="button" class="lqc-source" data-source="'+i+'" aria-describedby="'+u+'directions">'+
        icon(i)+'<span>'+sources[i]+'</span><i aria-hidden="true"></i></button>')+'</div>'+
      cords(0)+terminals('point',pins)+cords(1)+terminals('jack',['1','2','3','4'])+'</div>'+
      '<div class="lqc-foot">'+
      '<div class="lqc-summary" aria-hidden="true"><span class="lqc-point-tag"></span>'+icon('next')+'<span class="lqc-jack-tag"></span></div>'+
      '<button type="button" class="lqc-btn lqc-test"></button>'+
      '<button type="button" class="lqc-headphones" aria-label="測試耳機，可拖曳插頭或點選右側插孔">'+icon('headset')+'<span>耳機</span><i></i></button></div>'+
      '<svg class="lqc-wire" aria-hidden="true" focusable="false">'+
        '<path fill="none" stroke="#120d0b" opacity=".73" stroke-width="7.5" transform="translate(0 2)"/>'+
        '<path fill="none" stroke="#511d14" stroke-width="6.5"/><path fill="none" stroke="#b04732" stroke-width="4.8"/>'+
        '<path fill="none" stroke="#fead7d" stroke-width="1.2" opacity=".55" transform="translate(0 -1)"/>'+
        '<g class="lqc-flying"><path d="M-9 0H5" stroke="#e7c27c" stroke-width="5"/><path d="M-2 0H14" stroke="#32140f" stroke-width="14"/><path d="M-1 0H13" stroke="#bc4730" stroke-width="11"/><path d="M-1 -2H13" stroke="#ef8c5e" stroke-width="2"/></g></svg>'+
      '<span class="lqc-read" id="'+u+'directions"></span></section>';
  }
  // The microphone tilts about the two screws in the cradle. Front and base
  // are projected separately, so the socket is only visible from underneath.
  function microphone(u) {
    const paint=s=>'url(#'+u+s+')';
    const px='#1c1917', nick=paint('nick'), brass=paint('rim'), face=paint('chrome');
    const pts=times(10,i=>{const r=i%2?7:16,a=(i-2.5)*Math.PI/5;return r*Math.cos(a)+','+r*Math.sin(a)+' ';});
    const bolt=x=>'<g transform="translate('+x+' 0)"><rect x="-21" y="-20" width="42" height="40" rx="8" fill="'+nick+'"/>'+
      '<circle r="19" fill="#322827"/><circle r="17" fill="'+brass+'"/><circle r="12" fill="'+nick+'"/><path d="M-8 5L8 -5" stroke="#3a2b21" stroke-width="4"/></g>';
    const grill=times(8,i=>{
      const w=94-(i===0||i===7?10:i===1||i===6?2:0);
      return '<g transform="translate(0 '+(i*22-76)+')"><rect x="'+(-w)+'" y="-5" width="'+(w*2)+'" height="13" rx="6" fill="#fff0c7"/>'+
      '<rect x="'+(-w)+'" y="-7" width="'+(w*2)+'" height="13" rx="6" fill="'+px+'"/>'+
      '<rect x="'+(3-w)+'" y="-5" width="'+(w*2-6)+'" height="10" rx="5" fill="'+paint('mesh')+'"/></g>';
    });
    const socket=times(3,i=>'<g transform="rotate('+(120*i)+') translate(0 20)"><circle r="10" fill="#201613"/><circle r="8" fill="'+brass+'"/><circle r="5.6" fill="#0c1618"/></g>');
    const dust=times(170,i=>{
      const a=i*2.397, r=43+Math.pow(Math.sin(i*.73),2)*12;
      return '<circle cx="'+(Math.cos(a)*r).toFixed(1)+'" cy="'+(Math.sin(a)*r).toFixed(1)+'" r="'+(.5+(i%8)*.12)+'" fill="'+(i%4?'#e8dab8':'#978779')+'" opacity=".69"/>';
    });
    return wrap('0 0 470 410','<defs>'+
      gradient(u+'nick','362e28 a79c85 e8dcb4 817563 37362e 9c9581 ffeabf 776150 30271e','h')+
      gradient(u+'chrome','4e4336 a19983 736958 eed9b3 fbf3db bcb298 cec4ab 95856c 443b32','h')+
      gradient(u+'rim','f7d194 987643 563614 c9a36d')+
      gradient(u+'ground','a56948 5c3429 28171c 140f12','r')+
      gradient(u+'curtain','351111 621f20 491617 1e1212 381013','h')+
      gradient(u+'shade','203136 071019 221912','r')+
      '<pattern id="'+u+'mesh" width="7" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.1" fill="#6c6758"/><circle cx="4.5" cy="4" r="1.1" fill="#575448"/></pattern></defs>'+
      '<rect width="470" height="410" fill="#2d1716"/>'+
      times(9,i=>'<path d="M'+(i*60-25)+' 0h62l'+(i-4)*18+' 365h-80Z" fill="'+paint('curtain')+'"/>')+
      '<path d="M0 356Q229 321 470 356V410H0Z" fill="'+paint('ground')+'"/>'+
      times(12,i=>'<circle cx="'+(i*43)+'" cy="'+(316+(i-5.5)**2*.85)+'" r="6" opacity=".5" fill="#fac68b"/>')+
      '<g transform="translate(235 183)">'+
      '<ellipse cy="207" rx="108" ry="15" fill="#0d0b0b" opacity=".66"/>'+
      '<rect x="-83" width="166" y="194" height="13" rx="5" fill="'+nick+'"/><ellipse cy="194" rx="82" ry="11" fill="#827563"/>'+
      '<ellipse cy="192" rx="65" ry="8" fill="#28231e"/><rect x="-17" y="136" width="34" height="58" rx="6" fill="'+nick+'"/>'+
      '<rect x="-25" y="145" width="50" height="18" rx="6" fill="'+nick+'"/>'+
      '<path d="M-142 0V80Q-142 145 -80 145H80Q142 145 142 80V0" fill="none" stroke="#2b231b" stroke-width="25"/>'+
      '<path d="M-142 0V80Q-142 145 -80 145H80Q142 145 142 80V0" fill="none" stroke="'+nick+'" stroke-width="20"/>'+
      '<path d="M-136 0V80Q-136 139 -80 139H80Q136 139 136 80V0" fill="none" stroke="#fcdfb5" stroke-width="2.2"/>'+
      '<path d="M-144 0H144" stroke="'+brass+'" stroke-width="23"/>'+
      '<rect class="lqc-shell" x="-115" y="-117" width="230" height="234" rx="31" fill="'+face+'" stroke="#34271e" stroke-width="4"/>'+
      '<g class="lqc-front">'+
      '<rect x="-114" y="-117" width="228" height="234" rx="33" fill="'+face+'"/>'+
      '<rect x="-105" y="-106" width="210" height="212" rx="26" stroke="#534739" stroke-width="2" fill="none"/>'+
      '<rect x="-102" y="-103" width="204" height="206" rx="25" fill="none" stroke="#fff2d4" stroke-width="2"/>'+
      grill+'<rect x="-24" y="-108" width="48" height="216" rx="9" fill="'+nick+'"/>'+
      '<rect x="-18" y="-104" width="36" height="208" rx="6" fill="#252626" stroke="#1f201d"/>'+
      '<rect x="-15" y="-98" width="30" height="196" rx="5" fill="'+paint('mesh')+'"/>'+
      '<circle r="25" fill="'+brass+'" stroke="#3b2b1d" stroke-width="2"/><circle r="20" fill="#6f241c"/>'+
      '<polygon fill="#ffe0a2" points="'+pts+'"/></g>'+
      '<g class="lqc-bottom">'+
      '<rect x="-114" y="-78" width="228" height="156" rx="31" fill="'+face+'"/>'+
      '<rect x="-104" y="-68" width="208" height="136" rx="22" fill="'+paint('shade')+'" stroke="#3b3329" stroke-width="5"/>'+
      '<rect x="-102" y="-66" width="204" height="132" rx="21" fill="none" stroke="#d7c397" stroke-width="1.4"/>'+
      times(4,i=>'<g transform="translate('+(i%2?82:-82)+' '+(i<2?46:-46)+')"><circle r="6" fill="'+nick+'"/><path d="M-4 2L4 -2" stroke="#271c14" stroke-width="2"/></g>')+
      '<circle r="55" fill="#32281f" stroke="#c2a57b" stroke-width="2"/>'+
      '<circle r="52" fill="'+nick+'"/><circle r="45" fill="'+px+'"/>'+
      '<circle r="41" fill="#39342b" stroke="#977857" stroke-width="2"/>'+socket+
      '<path d="M-8 -47H8V-36H-8Z" fill="#120f0c"/>'+dust+
      '<circle class="lqc-halo" r="61" fill="none" stroke="#ffda82" stroke-width="3" stroke-dasharray="8 6"/>'+
      '</g>'+bolt(-142)+bolt(142)+'</g>','lqc-portrait');
  }
  function closeup(u) {
    return '<section class="lqc-detail" hidden><div class="lqc-swing" role="slider" tabindex="0" aria-label="仰起話筒。往上拖或按方向鍵調整。" aria-valuemin="0" aria-valuemax="90">'+
      microphone(u)+'</div><div class="lqc-talk"><div class="lqc-smallhead">✦　舞台中央　✦</div><h3>檢查麥克風</h3>'+
      '<div class="lqc-stepper"><button type="button" class="lqc-down" aria-label="放低話筒">'+icon('down')+'</button>'+
      '<span class="lqc-angle"></span><button type="button" class="lqc-up" aria-label="仰起話筒">'+icon('up')+'</button></div>'+
      '<button type="button" class="lqc-btn lqc-observe"></button>'+
      '<button type="button" class="lqc-links">'+icon('back')+'回看配線盤</button></div></section>';
  }
  function mountLineCheck(id,root,api) {
    const review=!!api.state.done, s=review?
      {index:2,passed:true,show:true,angle:90,looked:true}:api.state;
    const u='lqc'+(++serial)+'-';
    const host=document.createElement('div');
    host.className='lqc';
    host.innerHTML='<div class="lqc-case"><div class="lqc-body">'+screws+rack(u)+closeup(u)+
      '</div></div><p role="status" aria-live="polite" aria-atomic="true" class="lqc-message"></p>';
    root.append(host);
    const $=sel=>host.querySelector(sel);
    const $$=sel=>Array.from(host.querySelectorAll(sel));
    const bench=$('.lqc-bench'), detail=$('.lqc-detail'), test=$('.lqc-test');
    const points=$$('.lqc-point'), jacks=$$('.lqc-jack'), starts=$$('.lqc-source');
    const lamps=$$('.lqc-lamp'), lines=$$('.lqc-loom'), lead=$('.lqc-wire'), plug=$('.lqc-flying');
    const phones=$('.lqc-headphones'), slider=$('.lqc-swing'), observe=$('.lqc-observe');
    const tidy=[];
    let gone=false, won=false, drag=null, swallow=false, err=0;
    const on=(el,event,fn,opt)=>{
      el.addEventListener(event,fn,opt);
      tidy.push(()=>el.removeEventListener(event,fn,opt));
    };
    const sound=name=>api.sfx?.(name);
    const note=(t,mood='')=>{
      $('.lqc-message').dataset.mood=mood;
      $('.lqc-message').textContent=t;
    };
    const focus=el=>{if(el&&el.isConnected&&!el.disabled)el.focus({preventScroll:false});};
    const keep=()=>{if(!review&&!gone)api.save?.();};
    const source=()=>order[s.index], key=()=>route(source());
    const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
    const relative=(el,r)=>{
      const b=el.getBoundingClientRect();
      return {x:b.left+b.width*.5-r.left,y:b.top+b.height*.5-r.top};
    };
    if(!valid(s.index,3))s.index=0;
    if(!valid(s.point,4))s.point=-1;
    if(!valid(s.jack,4))s.jack=-1;
    if(review){s.point=key().point;s.jack=key().jack;}
    s.passed=!!s.passed&&s.point===key().point&&s.jack===key().jack;
    s.show=!!s.show&&s.index===2&&s.passed;
    s.looked=!!s.looked&&s.index===2&&s.passed;
    s.angle=Number.isFinite(s.angle)?limit(s.angle,0,90):0;

    function cable(pointer=null) {
      if(s.show)return;
      const b=bench.getBoundingClientRect();
      const a=relative(phones.querySelector('i'),b);
      const tip=pointer?{x:pointer.x-b.left,y:pointer.y-b.top}:
        s.jack>=0?relative(jacks[s.jack].querySelector('i'),b):null;
      let d='';
      if(tip){
        const x=limit(tip.x,0,b.width),y=limit(tip.y,0,b.height);
        const gutter=b.width+Math.min(8,b.width*.012);
        const bend=Math.min(24,Math.max(6,Math.abs(a.y-y)*.28));
        d='M'+a.x+' '+a.y+'C'+gutter+' '+(a.y+bend*.36)+' '+gutter+' '+(a.y-bend*.4)+' '+gutter+' '+(a.y-bend)+
          'L'+gutter+' '+(y+bend)+'Q'+gutter+' '+y+' '+(gutter-bend*.63)+' '+y+'H'+x;
        plug.setAttribute('transform','translate('+x+' '+y+') rotate(-20)');
      }
      lead.querySelectorAll(':scope > path').forEach(p=>p.setAttribute('d',d));
      plug.style.display=pointer?'':'none';
      phones.classList.toggle('lqc-patched',!!tip);
    }
    function highlight() {
      lines.forEach((svg,i)=>{
        const lane=i?key().point:source();
        svg.querySelectorAll('[data-lane]').forEach(g=>{
          g.classList.toggle('lqc-lit',+g.dataset.lane===lane&&(s.passed||(err===2&&i===0)));
        });
      });
    }
    function layout(){
      if(gone||s.show)return;
      lines.forEach((svg,i)=>{
        const {width:w,height:h}=svg.getBoundingClientRect();
        const box='0 0 '+w+' '+h;
        if(!w||!h||svg.getAttribute('viewBox')===box)return;
        svg.setAttribute('viewBox',box);
        svg.innerHTML=loom(i,w,h);
      });
      highlight();cable();
    }
    function lamp(i,text,color) {
      lamps[i].dataset.light=color;
      lamps[i].querySelector('b').textContent=text;
    }
    function readout() {
      const k=source(), name=sources[k];
      $('.lqc-brand b').textContent=review?'複查':'0'+(s.index+1)+' / 03';
      $('.lqc-prompt strong').textContent=name;
      $('.lqc-read').textContent=key().hint+'先選接點，再選插孔和試音。';
      starts.forEach((b,i)=>{
        b.classList.toggle('lqc-active',i===k);
        b.classList.toggle('lqc-checked',review||order.indexOf(i)<s.index&&i!==3||i===k&&s.passed);
        b.disabled=review?i===3:i!==k||s.passed;
        b.setAttribute('aria-label',sources[i]+(review?'，重看試音結果':i===k?'，目前音源':''));
        if(i!==k)b.removeAttribute('aria-describedby');
        else b.setAttribute('aria-describedby',u+'directions');
      });
      [points,jacks].forEach((buttons,j)=>buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String((j?s.jack:s.point)===i));
        b.disabled=s.passed;
      }));
      $('.lqc-point-tag').textContent=s.point<0?'接點':pins[s.point];
      $('.lqc-jack-tag').textContent=s.jack<0?'插孔':String(s.jack+1);
      phones.disabled=s.passed;
      bench.dataset.power=s.passed?(k===1?'off':'on'):'';
      if(s.passed){
        lamp(0,'相符','good');lamp(1,k===1?'無':'有',k===1?'dim':'good');
        test.innerHTML=review||k===1?icon('search')+'查看話筒':'下一路'+icon('next');
        test.classList.add('lqc-go');
        if(k===1)note(review?'麥克風這一路沒有訊號。點左側名牌，可複查另外兩路。':'麥克風的線路對上了，指針卻停在零。檢查話筒底下的插孔。','warm');
        else note(name+'的試音傳到了擴音器。'+(review?'可點左側名牌複查其他音源。':'接著試'+sources[order[s.index+1]]+'。'),'ok');
      }else{
        lamp(0,err?'不符':'待測',err?'dim':'');
        lamp(1,'待測','');
        test.innerHTML='<i class="lqc-red"></i>試音';
        test.classList.remove('lqc-go');
        if(err===1)note('接點沒有對上'+name+'。從亮起的名牌往右看，兩條線交叉時別換線。','warm');
        else if(err===2)note('接點正確。順著'+pins[s.point]+'右邊那條線，找出另一端的插孔。','warm');
        else if(s.point<0&&s.jack>=0)note('耳機線已插好。請沿著「'+name+'」右邊的線找到中間的接點。');
        else if(s.point<0)note('從「'+name+'」沿線往右找。點中間的接點，再選右邊的插孔。');
        else if(s.jack<0)note('夾住了'+pins[s.point]+'。沿右半段找插孔，點一下或把耳機線拖過去。');
        else note('按「試音」查看指針和訊號燈。也可以再點別的接點或插孔。');
      }
      highlight();cable();
    }
    function listen() {
      if(source()===0)sound('bell');
      else if(source()===2)api.tone?.(440,.56,'wire');
      else sound('dialClick');
    }
    function contact(which,n,keyboard=false) {
      if(s.show||s.passed||gone||!valid(n,4))return;
      s[which]=n;err=0;
      sound(which==='point'?'tick':'dialClick');
      readout();keep();
      if(keyboard)focus(s.point<0?points[0]:s.jack<0?jacks[0]:test);
    }
    function examine(keyboard=false) {
      err=0;
      s.index=2;s.passed=true;
      s.point=key().point;s.jack=key().jack;
      s.show=true;
      bench.hidden=true;detail.hidden=false;
      sound('whoosh');tilt();keep();
      if(keyboard)focus(s.looked?observe:slider);
    }
    function testLine(keyboard=false) {
      if(s.show||gone)return;
      if(s.passed){
        if(review||s.index===2)return examine(keyboard);
        s.index++;s.point=-1;s.jack=-1;s.passed=false;err=0;
        sound('tick');readout();keep();
        if(keyboard)focus(starts[source()]);
        return;
      }
      if(s.point<0||s.jack<0){
        const need=s.point<0?'接點':'插孔';
        note('先選'+(s.point<0?'中間的接點':'右邊的插孔')+'，再按試音。','warm');
        if(keyboard)focus(need==='接點'?points[0]:jacks[0]);
        return;
      }
      const answer=key();
      err=s.point!==answer.point?1:s.jack!==answer.jack?2:0;
      s.passed=err===0;
      if(err)sound('error');else listen();
      readout();keep();
      if(keyboard&&err)focus(err===1?points[s.point]:jacks[s.jack]);
    }
    function back(keyboard=false){
      s.show=false;
      bench.hidden=false;detail.hidden=true;
      sound('tick');readout();layout();keep();
      if(keyboard)focus(review?starts[0]:test);
    }
    function tilt() {
      const a=s.angle*Math.PI/180;
      const y=117*Math.cos(a),z=78*Math.sin(a);
      const shell=$('.lqc-shell');
      shell.setAttribute('y',-(y+z));
      shell.setAttribute('height',2*(y+z));
      $('.lqc-front').setAttribute('transform','translate(0 '+(-z)+') scale(1 '+Math.cos(a)+')');
      $('.lqc-bottom').setAttribute('transform','translate(0 '+y+') scale(1 '+Math.sin(a)+')');
      $('.lqc-angle').textContent=Math.round(s.angle)+'°';
      slider.setAttribute('aria-valuenow',Math.round(s.angle));
      slider.setAttribute('aria-valuetext','仰角 '+Math.round(s.angle)+' 度'+(s.angle===90?'，露出插孔。':'。'));
      const ready=s.angle===90;
      $('.lqc-halo').style.opacity=ready&&!s.looked?1:0;
      $('.lqc-up').disabled=ready;
      $('.lqc-down').disabled=s.angle===0;
      if(review){
        observe.innerHTML=ready?icon('down')+'放下話筒':icon('up')+'仰起話筒';
        note('麥克風底下的插孔沒有接線。還不能排除別處有收音設備。');
      }else if(s.looked){
        observe.innerHTML=icon('check')+'收進證物簿';
        note('插孔空著，周圍積了一層灰。這支麥克風沒接上劇院的擴音器。別處是否收音，還不能確定。','ok');
      }else if(ready){
        observe.innerHTML=icon('search')+'檢查插孔';
        note('話筒底下的插孔露出來了。點一下黃圈，仔細看看。','warm');
      }else{
        observe.innerHTML=icon('up')+'仰起話筒';
        note('在話筒上往上拖，或按「仰起話筒」，查看底下有沒有接線。');
      }
    }
    function angle(n,commit=true) {
      const before=s.angle;
      s.angle=limit(n,0,90);
      if(Math.floor(before/30)!==Math.floor(s.angle/30))sound('tick');
      tilt();
      if(commit)keep();
    }
    function inspect(keyboard=false) {
      if(!s.show||won||gone)return;
      if(review){angle(s.angle===90?0:90);return;}
      if(s.looked){won=true;api.solve();return;}
      if(s.angle<90){angle(s.angle+30);return;}
      s.looked=true;sound('paper');tilt();keep();
      if(keyboard)focus(observe);
    }
    function aim(clientX,clientY,buttons,margin=8) {
      let best=-1,gap=Infinity;
      buttons.forEach((b,i)=>{
        const r=b.getBoundingClientRect();
        const dy=Math.abs(clientY-r.top-r.height*.5);
        if(dy<r.height/2+margin&&dy<gap&&clientX>=r.left-margin&&clientX<=r.right+margin){
          best=i;gap=dy;
        }
      });
      return best;
    }
    function clearAim(){
      $$('.lqc-hover').forEach(b=>b.classList.remove('lqc-hover'));
    }
    on(host,'pointerdown',e=>{
      if(e.button!==0||e.isPrimary===false||drag||gone)return;
      swallow=false;
      const b=e.target.closest('button,.lqc-swing');
      if(!b||b.disabled)return;
      let kind;
      if(b===slider)kind='mic';
      else if(s.passed||s.show)return;
      else if(b===phones||b.hasAttribute('data-jack'))kind='jack';
      else if(b.hasAttribute('data-source'))kind='source';
      else if(b.hasAttribute('data-point'))kind='point';
      if(!kind)return;
      drag={kind,b,id:e.pointerId,x:e.clientX,y:e.clientY,angle:s.angle,moving:false,point:-1};
      try{b.setPointerCapture(e.pointerId);}catch{}
    });
    on(host,'pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const {clientX:x,clientY:y}=e;
      if(!drag.moving&&Math.hypot(x-drag.x,y-drag.y)<5)return;
      drag.moving=true;
      if(drag.kind==='mic'){
        angle(drag.angle+(drag.y-y)*90/(slider.getBoundingClientRect().height*.36),false);
        return;
      }
      const k=aim(x,y,points),n=aim(x,y,jacks);
      clearAim();
      if(drag.kind!=='jack'&&k!==-1)drag.point=k;
      if(drag.point!==-1)points[drag.point].classList.add('lqc-hover');
      if(n!==-1)jacks[n].classList.add('lqc-hover');
      if(drag.kind==='jack'||n!==-1)cable({x,y});
    });
    function drop(e,abort=false) {
      if(!drag||drag.id!==e.pointerId)return;
      const {b,kind,moving,point}=drag;
      drag=null;
      clearAim();
      if(!moving)return;
      swallow=true;
      if(kind==='mic'){angle(s.angle>78?90:Math.round(s.angle/5)*5);return;}
      cable();
      if(abort||s.passed)return;
      const n=aim(e.clientX,e.clientY,jacks,14);
      const k=aim(e.clientX,e.clientY,points,14);
      if(n!==-1){
        if(kind==='source'&&point!==-1)s.point=point;
        if(kind==='point')s.point=+b.dataset.point;
        contact('jack',n);
      }else if(k!==-1&&kind!=='jack')contact('point',k);
      else note(kind==='source'?'把線追到中間的接點。也可以直接點選。':'手指移到插孔上再放開，或直接點選插孔。');
    }
    on(host,'pointerup',e=>drop(e));
    on(host,'pointercancel',e=>drop(e,true));
    on(host,'lostpointercapture',e=>drop(e,true));
    on(host,'click',e=>{
      if(swallow&&e.detail){swallow=false;return;}
      const b=e.target.closest('button,.lqc-swing');
      const byKey=e.detail===0;
      if(!b||b.disabled||gone||won)return;
      if(b===test)return testLine(byKey);
      if(b===observe)return inspect(byKey);
      if(b===slider){
        if(s.angle===90&&!s.looked)return inspect(byKey);
        angle(s.angle===90?0:s.angle+30);return;
      }
      if(b.classList.contains('lqc-up'))return angle(s.angle+30);
      if(b.classList.contains('lqc-down'))return angle(s.angle-30);
      if(b.classList.contains('lqc-links'))return back(byKey);
      if(b===phones){
        note('把耳機線拖到右邊要測的插孔，或直接點一下插孔。');
        if(byKey)focus(jacks[0]);
        return;
      }
      if(b.hasAttribute('data-source')){
        if(review){
          s.index=order.indexOf(+b.dataset.source);
          s.point=key().point;s.jack=key().jack;
          readout();listen();
        }else{
          sound('tick');note('順著亮牌右邊的線找接點。兩條線交叉時，沿原本那條走。');
          if(byKey)focus(points[0]);
        }
        return;
      }
      if(b.hasAttribute('data-point'))contact('point',+b.dataset.point,byKey);
      else if(b.hasAttribute('data-jack'))contact('jack',+b.dataset.jack,byKey);
    });
    on(host,'keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented||gone||drag)return;
      if((e.key===' '||e.key==='Enter')&&e.repeat){e.preventDefault();return;}
      if(s.show){
        if(e.target!==slider)return;
        const moves={ArrowUp:15,ArrowRight:15,ArrowDown:-15,ArrowLeft:-15,Home:-90,End:90};
        if(Object.hasOwn(moves,e.key)){e.preventDefault();angle(s.angle+moves[e.key]);}
        if(e.key==='Enter'||e.key===' '){
          e.preventDefault();
          if(s.looked||review)focus(observe);else inspect(true);
        }
        return;
      }
      const here=e.target, row=points.includes(here)?points:jacks.includes(here)?jacks:null;
      if(row&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();
        const i=row.indexOf(here);
        if(e.key==='ArrowRight')focus(row===points?jacks[i]:test);
        else if(e.key==='ArrowLeft')focus(row===jacks?points[i]:starts[source()]);
        else focus(row[(i+(e.key==='ArrowDown'?1:3))%4]);
        return;
      }
      if(!s.passed&&/^[1-4]$/.test(e.key)){
        e.preventDefault();if(e.repeat)return;
        contact(row===points?'point':row===jacks?'jack':s.point<0?'point':'jack',Number(e.key)-1,true);
      }
    });
    if(s.show){bench.hidden=true;detail.hidden=false;tilt();}
    else {readout();layout();}
    const resize=new ResizeObserver(layout);
    resize.observe(bench);
    lines.forEach(el=>resize.observe(el));
    return ()=>{
      if(gone)return;
      gone=true;drag=null;resize.disconnect();
      tidy.forEach(fn=>fn());host.remove();
    };
  }
  window.mountLineCheck=mountLineCheck;
})();
