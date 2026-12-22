// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
// The north tower — the script supervisor's clock photographs
(() => {
  'use strict';
  let serial=0;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const svg=(view,body,cls='')=>'<svg aria-hidden="true" focusable="false" class="'+cls+'" viewBox="'+view+'">'+body+'</svg>';
  const glyph=[
    '<path d="M25 2A20 20 0 1 0 46 28Q31 35 22 23Q15 13 25 2Z"/><path d="M35 5L37 12L44 14L37 16L35 23L33 16L26 14L33 12Z"/>',
    '<path d="M23 2L22 33H4ZM26 10L43 32L26 33ZM2 36Q23 38 46 34L39 43H9Z"/>',
    '<path d="M1 8C12 8 20 14 24 22Q30 12 47 7Q39 14 35 24L28 29L34 40L24 34L14 40L20 29L13 24Q11 17 1 8Z"/>'
  ];
  const symbol=i=>svg('0 0 48 48',glyph[i],'yjt-symbol');
  const caret=direction=>svg('0 0 24 24','<path d="'+(direction?'M8 4L16 12L8 20':'M16 4L8 12L16 20')+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>','yjt-arrow');
  const photos=[
    {motif:2,take:'第一條',hour:4,mirror:false,note:'海燕重拍。每場只留最後一條。'},
    {motif:1,take:'第一條',hour:8,mirror:false,note:'道具鐘停在整點，只記短針。'},
    {motif:0,take:'第一條',hour:5,mirror:true,note:'月亮這場，用鏡子借個角度。'},
    {motif:2,take:'第二條',hour:3,mirror:true,note:'跟月亮一樣拍。字正了，鐘才準。'}
  ];
  const names=['彎月','風帆','海燕'];
  const target=[5,8,3];

  // Each journal image is a reversible contact print. The title plate, dial,
  // winding key and wallpaper reverse together, independently of the caption.
  function photograph(canvas, index) {
    const page=photos[index],type=page.motif;
    canvas.width=960;canvas.height=540;
    const p=canvas.getContext('2d');
    p.scale(2,2);
    let seed=12483+index*810;
    const rand=()=>{seed=seed*48271%2147483647;return seed/2147483647;};
    const shade=(gradient,colors)=>{
      colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));return gradient;
    };
    const grad=(x1,y1,x2,y2,...colors)=>shade(p.createLinearGradient(x1,y1,x2,y2),colors);
    const sun=(x,y,r,...c)=>shade(p.createRadialGradient(x,y,1,x,y,r),c);
    const ink='#171713', cream='#efe2bd', gilt='#e6bc75', dark='#161e1f';
    const brass=grad(43,55,260,201,'#553e25','#c69a5c','#f5d895','#ae8d52','#5b3f24','#c7a362','#ffeab3','#785936');
    const edge=grad(7,0,310,0,'#0c1415','#62513b','#2a2a21','#111716','#705837');
    function box(x,y,w,h,c,b=null,l=1){
      if(c){p.fillStyle=c;p.fillRect(x,y,w,h);}
      if(b){p.strokeStyle=b;p.lineWidth=l;p.strokeRect(x,y,w,h);}
    }
    function path(d,c,b=null,l=1){
      const pen=new Path2D(d);
      if(c){p.fillStyle=c;p.fill(pen);}
      if(b){p.strokeStyle=b;p.lineWidth=l;p.stroke(pen);}
    }
    function oval(x,y,rx,ry,c,b=null,l=1){
      p.beginPath();p.ellipse(x,y,rx,ry,0,0,2*Math.PI);
      if(c){p.fillStyle=c;p.fill();}
      if(b){p.strokeStyle=b;p.lineWidth=l;p.stroke();}
    }
    function disc(x,y,r,c,b,l){oval(x,y,r,r,c,b,l);}
    function local(x,y,fn,a=0){p.save();p.translate(x,y);p.rotate(a);fn();p.restore();}
    function stars(){
      for(let i=0;i<131;i++)disc(rand()*480,rand()*170,rand()*1.42,'#f8d499');
      for(let i=0;i<7;i++){
        local(315+rand()*150,13+rand()*100,()=>path('M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z','#ffdf91'));
      }
    }
    box(0,0,480,270,grad(0,0,0,202,'#152e32','#637771','#d4b47a','#ebc693'));
    if(type===0){
      stars();
      disc(375,69,48,'#f9d694');
      disc(393,52,43,'#324c4c');
      path('M210 123Q248 98 287 121Q333 96 362 121Q388 114 408 133Q434 110 480 127V217H210Z','#676c5a','#d5ad72',1.7);
      path('M202 170Q238 132 300 161Q348 122 410 164Q451 150 480 150V233H202Z','#203332','#e4b474',1.3);
      for(let i=0;i<16;i++){
        const h=20+rand()*53;
        box(i*31,221-h,32,h,'#203030');
      }
      path('M326 191L378 167L433 185L480 171V230H326Z','#112021');
    }else{
      disc(type===1?319:362,60,38,'#ffe3a6');
      for(let i=0;i<16;i++){
        const x=rand()*480,y=18+rand()*92;
        path('M'+x+' '+y+'q27 -1 42 -4t38 2q-35 1 -47 3t-33 -1Z','#ffeac465');
      }
      path('M0 140Q77 130 108 123L189 155L228 122L286 112L310 118L363 97Q380 115 422 105L451 83L480 98V209H0Z','#53605a');
      path('M0 166Q101 130 193 152L238 135L309 143L361 124L403 134L455 109L480 118V211H0Z','#304343');
      box(0,156,480,67,grad(0,156,0,225,'#cfb47e','#50605a','#1c2c2c'));
      for(let i=0;i<117;i++){
        const x=rand()*480,y=156+rand()*66;
        box(x,y,rand()*37,.6+rand(),rand()>.5?'#f3d69e99':'#1b272a83');
      }
      if(type===1){
        path('M363 27L361 133H304Z',cream,ink,2);
        path('M371 51L430 130L371 134Z','#c79959',ink,2.3);
        path('M367 17V146M306 132L361 87M373 88L412 130',null,ink,2.1);
        path('M367 18L395 26L367 32Z','#9d4936',ink,1);
        path('M285 139Q365 145 449 135L423 163H315Z',ink,'#d1ad78',2);
      }else{
        for(let i=0;i<3;i++)local(341+(i%2?54:-18)*i,47+i*29,()=>{
          const s=i?.79:1.32;
          p.scale(s,s);
          path('M-39 -13Q-11 -10 0 3Q11 -12 39 -17Q26 -10 19 0L4 9L10 22L0 15L-15 23L-5 8L-20 0Q-26 -8 -39 -13Z',dark);
        },i%2?.17:-.11);
        path('M264 182Q303 133 332 160Q369 143 400 157Q447 132 480 141V221H264Z','#283231');
      }
    }
    box(0,215,480,55,grad(0,215,0,270,'#584937','#9c8058','#5a3e28'));
    box(0,217,480,3,'#392e21');
    for(let i=0;i<235;i++){
      box(rand()*470,215+rand()*55,rand()*57,rand()*1.4,rand()>.45?'#d8af6b50':'#341e164f');
    }
    // A real set sign in every shot, independent of the journal's scene names.
    local(374,197,()=>{
      box(-80,-28,164,65,edge,gilt,1.4);
      box(-78,-30,156,60,dark,brass,3);
      box(-71,-24,142,48,null,gilt);
      for(const x of [-61,61])disc(x,0,3.4,brass);
      p.textAlign='center';p.textBaseline='middle';
      p.font='700 40px "Songti TC","Noto Serif TC","PMingLiU",serif';
      p.fillStyle='#f1d098';p.fillText('銀 星',0,2);
      path('M-80 31L-91 40H90L79 31Z',ink,'#8b6c3e',1.5);
    },.025);
    const cx=154,cy=type===2?144:135;
    oval(cx,242,139,11,'#17171599');
    if(type===0){
      path('M21 226H36V78L98 28H210L272 78V226H287V244H21Z',edge,brass,4);
      path('M42 224V81L101 35H207L266 81V224Z','#613b2b',gilt,2);
      for(let i=0;i<9;i++){
        path('M48 '+(96+i*14)+'H261',null,gilt,2);
      }
      path('M48 212H260V229H48Z',ink,brass,4);
      box(26,235,257,9,brass,dark,2);
      path('M130 28Q154 -2 178 28Z',brass,dark,2);
    }
    if(type===1){
      disc(cx,cy,121,brass,dark,4);
      disc(cx,cy,113,edge,gilt,2);
      for(let i=0;i<12;i++)local(cx,cy,()=>{
        disc(0,-108,5.9,brass,dark,1.6);
        path('M-3 -110L3 -106',null,ink,1);
      },i*Math.PI/6);
      path('M37 203L10 241H81L77 212M231 212L227 241H298L271 203',brass,dark,3);
    }
    if(type===2){
      path('M100 79Q100 16 154 16Q208 16 208 79',null,dark,5);
      path('M100 76Q98 12 154 12Q210 12 208 76',null,'#c8a573',2);
      box(149,24,10,32,brass,ink,1.5);
      box(130,22,48,12,brass,ink,2);
      for(const direction of [-1,1]){
        local(cx+direction*78,52,()=>{
          path('M-40 0Q-39 -34 0 -35Q36 -34 40 0Z',brass,dark,2.4);
          box(-45,-2,90,9,brass,dark,2);
          box(-8,7,16,33,brass,dark,2);
          disc(0,-36,6,gilt,dark,1);
        },direction*.58);
        local(cx+direction*63,219,()=>{
          path('M-7 -5H7L11 24H-11Z',brass,dark,2);
        },direction*-.5);
      }
    }
    const dial=sun(cx-13,cy-17,96,'#ffedc7','#eedcb3','#d1b476','#7a5834');
    disc(cx,cy,101,brass,dark,3);
    disc(cx,cy,95,edge,'#f8dfad',2);
    disc(cx,cy,89,dial,dark,2);
    disc(cx,cy,67,null,'#ab8353',1.1);
    for(let i=0;i<60;i++)local(cx,cy,()=>{
      if(i%5===0){
        path('M0 -85L4 -78L0 -69L-4 -78Z',dark);
        if(i%15===0)disc(0,-78,2.4,'#e8bf7d');
      }else{
        path('M0 -84V-79',null,'#493923',1.6);
      }
    },i*Math.PI/30);
    path('M154 '+(cy+21)+'V'+(cy-74),null,dark,4);
    path('M154 '+(cy-83)+'l-6 18h12Z',dark);
    local(cx,cy,()=>{
      path('M-4 15L-5 -37L-11 -35L0 -63L11 -35L5 -37L4 15Z','#76331f','#241913',2);
      path('M0 -9V-49',null,'#c78e57',1.6);
    },page.hour*Math.PI/6);
    disc(cx,cy,9,brass,dark,2.3);
    disc(cx,cy,3.8,dark);
    path('M93 75Q129 42 171 52L90 193Q69 170 69 143Z','#fffae621');
    box(0,0,480,270,sun(245,132,284,'#ffffff00','#160e0300','#170f0834','#110e0bce'));
    for(let i=0;i<10900;i++)box(rand()*480,rand()*270,.4+rand(),.7+rand(),rand()>.48?'#fff1d522':'#100d0a2b');
    for(let i=0;i<5;i++)box(rand()*478,-rand()*35,.6,rand()*318,'#ffedcf4d');
    box(2,2,476,266,null,'#161716',4);
  }

  function palette(u){
    const grad=(id,colors,vertical=false,radial=false)=>{
      const tag=radial?'radialGradient':'linearGradient';
      return '<'+tag+' id="'+u+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+
        colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
    };
    return '<defs>'+
      grad('brass',['#51331a','#ac7b40','#e5be75','#fcde9e','#b6884b','#81542f','#573417','#e8bc71'])+
      grad('plate',['#65411e','#d09b58','#eed39e','#8e6939','#705032','#c89958','#483014'],true)+
      grad('strap',['#1c0d09','#85452e','#49251b','#301511','#6a3324','#280f0b'])+
      grad('hide',['#602d20','#7b4129','#583122','#2c130f','#481e13'],true)+
      grad('head',['#362313','#e4c68a','#8d6539','#341e0b'],false,true)+
      grad('black',['#0f1213','#6c6e63','#2b2c2a','#131819','#565c58','#151616','#444b45','#151514'])+
      grad('inner',['#879185','#202327','#383b37','#0a0f12','#33332e'],false,true)+
      grad('clasp',['#392018','#854a2d','#341d14','#522a1a','#261511'],true)+'</defs>';
  }
  function caseArt(u){
    const url=id=>'url(#'+u+id+')';
    const nail=(x,y,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+url('head')+'" stroke="#351808" stroke-width="1.5"/>';
    const corner=()=>'<path d="M0 59V22Q0 0 22 0H67V9Q58 29 29 31Q29 54 9 59Z" fill="'+url('brass')+'" stroke="#482715" stroke-width="2"/>'+
      '<path d="M6 49V25Q6 6 25 6H56" fill="none" stroke="#e4be75" stroke-width="2"/>'+nail(14,20,4)+nail(49,11,3.5)+nail(10,43,3.5);
    const band=(x)=>'<g transform="translate('+x+' 0)">'+
      '<path d="M-27 0V414H27V0Z" fill="#1c0c08" opacity=".78"/>'+
      '<path d="M-23 0V414H23V0Z" fill="'+url('strap')+'" stroke="#180e07" stroke-width="1.8"/>'+
      '<path d="M-17 1V414M17 1V414" stroke="#b38152" stroke-width="1.7" stroke-dasharray="4 4"/>'+
      '<path d="M-22 0V248L-18 276L0 297L18 276L22 248V0Z" fill="'+url('strap')+'" stroke="#2a110d" stroke-width="2"/>'+
      '<path d="M-16 1V249L-12 275L0 287L12 275L16 249V1" fill="none" stroke="#bf8c62" stroke-dasharray="4 4" stroke-width="1.4"/>'+
      rep(6,i=>'<circle cx="0" cy="'+(155+20*i)+'" r="4" fill="#24120d" stroke="#986444" stroke-width="1.4"/>')+
      '<rect x="-24" y="76" width="48" height="29" rx="5" fill="'+url('plate')+'" stroke="#472f13" stroke-width="2"/>'+
      '<rect x="-30" y="114" width="60" height="64" rx="9" fill="none" stroke="#24150e" stroke-width="13"/>'+
      '<rect x="-30" y="114" width="60" height="64" rx="9" fill="none" stroke="'+url('brass')+'" stroke-width="9"/>'+
      '<rect x="-23" y="121" width="46" height="10" rx="3" fill="'+url('plate')+'" stroke="#39200d"/>'+
      '<rect x="-4" y="138" width="8" height="44" rx="4" fill="'+url('brass')+'" stroke="#30190e"/>'+
      '<rect x="-25" y="210" width="50" height="20" rx="3" fill="'+url('hide')+'" stroke="#2c100c"/>'+
      nail(-11,91)+nail(11,91)+nail(0,335)+nail(0,375)+'</g>';
    const handle='<path d="M132 48L146 21Q151 11 164 11H326Q339 11 344 21L358 48" fill="none" stroke="#170c0a" stroke-width="24" stroke-linecap="round"/>'+
      '<path d="M132 48L146 21Q151 11 164 11H326Q339 11 344 21L358 48" fill="none" stroke="'+url('brass')+'" stroke-width="16"/>'+
      '<rect x="157" y="1" width="176" height="30" rx="10" fill="'+url('clasp')+'" stroke="#331b10" stroke-width="3"/>'+
      '<path d="M165 7H325M165 24H325" fill="none" stroke="#c89462" stroke-width="1.5" stroke-dasharray="4 4"/>'+
      [130,360].map(x=>'<g transform="translate('+x+' 43)"><rect x="-26" width="52" height="23" rx="6" fill="'+url('plate')+'" stroke="#39220e"/>'+nail(-16,11,5)+nail(16,11,5)+'</g>').join('');
    return svg('0 0 490 414',palette(u)+
      '<path d="M0 143H490V150H0Z" fill="#190a06"/><path d="M0 141H490M0 151H490" stroke="#9b6640" stroke-width="1.5"/>'+
      '<rect x="10" y="10" width="470" height="394" rx="17" fill="none" stroke="#b58757" stroke-width="1.8" stroke-dasharray="5 5"/>'+
      '<path d="M10 134H480M10 158H480" stroke="#c18a58" stroke-width="1.55" stroke-dasharray="5 5"/>'+
      '<path d="M123 356H366M151 365H339M174 376H316" fill="none" stroke="#452217" stroke-width="2"/>'+
      '<path d="M111 372H223L245 389L267 372H379" fill="none" stroke="#bb7c45" stroke-width="1.6"/>'+
      '<path d="M225 371L245 357L265 371L245 385Z" fill="#4a2218" stroke="#9d7343" stroke-width="1.4"/>'+
      '<path d="M245 363L248 369L255 371L248 374L245 380L242 374L235 371L242 369Z" fill="#b3884f"/>'+
      band(47)+band(443)+handle+
      rep(4,i=>'<g transform="translate('+(i%2?490:0)+' '+(i>1?414:0)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')">'+corner()+'</g>'),'yjt-case-art');
  }

  function reelArt(u){
    const url=id=>'url(#'+u+id+')';
    return svg('0 0 390 345',palette(u)+
      '<defs><mask id="'+u+'holes" maskUnits="userSpaceOnUse" x="-170" y="-170" width="340" height="340">'+
      '<circle r="156" fill="white"/>'+rep(6,i=>'<circle cx="0" cy="-92" r="34" fill="black" transform="rotate('+i*60+')"/>')+'</mask></defs>'+
      '<path d="M155 314Q245 335 284 290Q318 260 269 250Q251 235 296 206L391 158V220Q349 241 323 256T320 290Q297 354 136 332Z" fill="#130f11" stroke="#765741" stroke-width="2"/>'+
      '<path d="M296 222L392 172M320 249L392 207" stroke="#a3723c" stroke-width="6" stroke-dasharray="5 7"/>'+
      '<g transform="translate(171 170) rotate(17)"><g class="yjt-rotor">'+
      '<circle r="160" cy="9" fill="#111315" stroke="#252627" stroke-width="4"/>'+
      '<circle r="154" cy="7" fill="'+url('black')+'" stroke="#81775d" stroke-width="2"/>'+
      '<circle r="147" fill="#2c241c"/>'+
      rep(43,i=>'<circle r="'+(39+i*2.52)+'" fill="none" stroke="'+(i%3?'#6a4b31':'#110e0d')+'" stroke-width="1.6"/>')+
      '<g mask="'+url('holes')+'"><circle r="156" fill="'+url('black')+'"/><circle r="151" fill="#101214" stroke="#8d8874" stroke-width="2"/>'+
      '<circle r="145" fill="'+url('black')+'" stroke="#0f1112" stroke-width="2"/>'+
      '<circle r="137" fill="'+url('inner')+'" stroke="#817f6e" stroke-width="1.6"/>'+
      '<circle r="134" fill="#101619" opacity=".64"/>'+
      rep(6,i=>'<g transform="rotate('+i*60+')"><circle cy="-92" r="37" fill="none" stroke="#101314" stroke-width="6"/>'+
        '<circle cy="-92" r="35" fill="none" stroke="#9d9478" stroke-width="2.2"/>'+
        '<path d="M-13 -49Q0 -53 13 -49" fill="none" stroke="#766e5c" stroke-width="2"/></g>')+
      '</g><circle r="48" fill="'+url('inner')+'" stroke="#15191a" stroke-width="3"/>'+
      '<circle r="39" fill="#131618" stroke="#848271" stroke-width="1.4"/>'+
      '<circle r="25" fill="'+url('brass')+'" stroke="#291909" stroke-width="3"/>'+
      '<circle r="15" fill="#221812" stroke="'+url('plate')+'" stroke-width="3"/>'+
      '<path d="M-5 -19H5V-8H-5Z" fill="#211811"/>'+
      rep(3,i=>'<circle cx="0" cy="-33" r="3.1" fill="'+url('head')+'" transform="rotate('+i*120+')"/>')+
      '<path id="'+u+'legend" d="M-141 0A141 141 0 0 1 141 0" fill="none"/>'+
      '<text text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="11" letter-spacing="2" fill="#f1d8a4"><textPath href="#'+u+'legend" startOffset="50%">★  35 mm  ★</textPath></text></g></g>','yjt-reel-art');
  }

  window.mountTrunk=(id,root,api)=>{
    if(id!=='case')throw new Error('Unknown case '+id);
    const uid='yjt'+(++serial);
    const s=api.state;
    if(!Array.isArray(s.digits)||s.digits.length!==3||s.digits.some(n=>!Number.isInteger(n)||n<0||n>9))s.digits=[0,0,0];
    if(!Number.isInteger(s.page)||s.page<0||s.page>=photos.length)s.page=0;
    if(!Array.isArray(s.faces)||s.faces.length!==photos.length)s.faces=[false,false,false,false];
    const host=document.createElement('div');
    host.className='yjt-host';root.appendChild(host);
    const $=sel=>host.querySelector(sel),$$=sel=>Array.from(host.querySelectorAll(sel));
    const clean=[],timers=new Set();
    const on=(node,event,fn,opt)=>{
      node.addEventListener(event,fn,opt);
      clean.push(()=>node.removeEventListener(event,fn,opt));
    };
    const later=(fn,ms)=>{
      const handle=setTimeout(()=>{timers.delete(handle);fn();},ms);
      timers.add(handle);
    };
    const save=()=>api.save(),sfx=key=>api.sfx(key);
    const quiet=window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduced');
    const review=!!s.done;
    if(review)s.open=true;
    let opening=false,done=false,turns=0;
    host.innerHTML='<div class="yjt-bench">'+
      '<div class="yjt-trunk"><div class="yjt-lining" hidden>'+
        '<button type="button" class="yjt-take" aria-label="取出黑色六孔 35 毫米膠卷片盤">'+reelArt(uid+'r')+'<span>取出膠卷</span></button>'+
      '</div><div class="yjt-leather">'+caseArt(uid+'t')+
      '<div class="yjt-lock">'+rep(4,i=>'<i class="yjt-rivet yjt-rivet-'+i+'"></i>')+
        '<div class="yjt-wheels">'+rep(3,i=>
          '<div class="yjt-wheel" data-mark="'+names[i]+'">'+symbol(i)+
          '<div tabindex="0" role="spinbutton" class="yjt-tumbler" aria-label="'+names[i]+'滾輪" aria-valuemin="0" aria-valuemax="9">'+
            '<span class="yjt-band" aria-hidden="true">'+rep(5,()=>'<i></i>')+'</span></div></div>')+
          '</div><button type="button" class="yjt-latch">按下銅扣</button></div></div></div>'+
      '<div class="yjt-book"><div class="yjt-binding" aria-hidden="true">'+rep(8,()=>'<i></i>')+'</div>'+
        '<div class="yjt-header"><strong>拍攝日誌</strong><span></span></div>'+
        '<div class="yjt-leaf"><button type="button" class="yjt-print"><canvas aria-hidden="true" width="960" height="540"></canvas>'+
          '<span>'+svg('0 0 24 24','<path d="M12 2V22M8 5L2 12L8 19ZM16 5L22 12L16 19Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>')+'翻面</span></button>'+
          '<div class="yjt-caption"></div></div>'+
        '<div class="yjt-paging"><button type="button" aria-label="上一頁">'+caret(0)+'</button><span></span><button type="button" aria-label="下一頁">'+caret(1)+'</button></div>'+
      '</div></div><div class="yjt-message" role="status" aria-live="polite"></div>';
    const wheels=$$('.yjt-tumbler'),latch=$('.yjt-latch'),print=$('.yjt-print'),canvas=$('.yjt-print canvas'),
      next=$$('.yjt-paging button'),leaf=$('.yjt-leaf'),heading=$('.yjt-header span'),footer=$('.yjt-paging span'),
      caption=$('.yjt-caption'),lid=$('.yjt-leather'),lining=$('.yjt-lining'),take=$('.yjt-take');
    const say=msg=>{$('.yjt-message').textContent=msg;};
    const help='翻閱日誌，依月、帆、燕的順序找出密碼。上下拖曳滾輪，或點數字轉動。';
    const ask=review?'轉動片盤，數一數黑色片盤上的六個孔。':'箱子開了。取出裡面的片盤，仔細看看孔數。';
    const lastFocus=()=>host.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
    function spin(i,n,animate=true){
      const reel=wheels[i],tape=reel.firstElementChild;
      const prev=s.digits[i],value=(10+n%10)%10;
      if(animate&&(prev===value||opening||s.open))return;
      s.digits[i]=value;
      reel.setAttribute('aria-valuenow',value);
      reel.setAttribute('aria-valuetext',names[i]+'，'+value);
      Array.from(tape.children).forEach((node,j)=>node.textContent=(value+12-j)%10);
      if(animate){
        if(!quiet&&typeof tape.animate==='function'){
          for(const animation of tape.getAnimations())animation.cancel();
          const direction=(value-prev+10)%10<=5?-1:1;
          tape.animate([{transform:'translateY('+(direction*20)+'%)'},{transform:'none'}],{duration:134,easing:'cubic-bezier(.16,.62,.33,1.06)'});
        }
        save();sfx('tick');say(help);
      }
    }
    wheels.forEach((wheel,i)=>{
      spin(i,s.digits[i],false);
      let drag=null;
      on(wheel,'pointerdown',e=>{
        if(s.open||opening||drag||e.button!==0)return;
        const rect=wheel.getBoundingClientRect();
        drag={id:e.pointerId,start:s.digits[i],y:e.clientY,c:rect.y+rect.height*.5,step:rect.height*.328,dragged:false};
        wheel.setPointerCapture(e.pointerId);
      });
      on(wheel,'pointermove',e=>{
        if(!drag||e.pointerId!==drag.id)return;
        const distance=e.clientY-drag.y;
        if(Math.abs(distance)>7)drag.dragged=true;
        if(drag.dragged)spin(i,drag.start+Math.round(distance/drag.step));
      });
      on(wheel,'pointerup',e=>{
        if(!drag||e.pointerId!==drag.id)return;
        if(!drag.dragged)spin(i,s.digits[i]+(e.clientY>drag.c+drag.step*.44?-1:1));
        drag=null;
      });
      on(wheel,'lostpointercapture',()=>drag=null);
      on(wheel,'click',e=>{if(!e.detail)spin(i,s.digits[i]+1);});
      on(wheel,'keydown',e=>{
        if(e.metaKey||e.ctrlKey||e.altKey)return;
        if(/^[0-9]$/.test(e.key)){
          spin(i,+e.key);(wheels[i+1]||latch).focus();
        }else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
          wheels[(i+(e.key==='ArrowRight'?1:2))%3].focus();
        }else if(e.key==='ArrowUp'||e.key==='ArrowDown'||e.key===' '){
          spin(i,s.digits[i]+(e.key==='ArrowDown'?-1:1));
        }else if(e.key==='Home'||e.key==='End'){
          spin(i,e.key==='Home'?0:9);
        }else if(e.key==='Enter'){
          unlock();
        }else return;
        e.preventDefault();e.stopPropagation();
      });
      let nextWheel=0;
      on(wheel,'wheel',e=>{
        if(document.activeElement!==wheel||!e.deltaY||s.open||opening)return;
        e.preventDefault();
        const now=performance.now();
        if(now>=nextWheel){spin(i,s.digits[i]+Math.sign(e.deltaY));nextWheel=now+124;}
      },{passive:false});
    });
    function setFace(){
      const p=photos[s.page],reversed=!!p.mirror!==!!s.faces[s.page];
      canvas.classList.toggle('yjt-back',reversed);
      print.setAttribute('aria-pressed',String(!!s.faces[s.page]));
      const side=reversed?'銀星兩字左右顛倒':'銀星兩字正向';
      const position=reversed?12-p.hour:p.hour;
      print.setAttribute('aria-label',names[p.motif]+p.take+'照片，'+side+'，長針朝上，短針指向 '+position+'。按下翻面。');
    }
    function pageView(){
      const p=photos[s.page];
      heading.innerHTML=symbol(p.motif)+names[p.motif]+'　'+p.take;
      footer.textContent='0'+(s.page+1)+'　／　04';
      caption.textContent=p.note;
      photograph(canvas,s.page);
      setFace();
    }
    pageView();
    next.forEach((btn,i)=>on(btn,'click',()=>{
      if(opening||done)return;
      s.page=(s.page+(i?1:3))%4;
      pageView();
      if(!quiet&&typeof leaf.animate==='function'){
        const pos=i?1:-1;
        leaf.animate([{opacity:.38,transform:'translateX('+(pos*9)+'px) rotate('+(pos*2)+'deg)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
      }
      save();sfx('paper');say(s.open?ask:help);
    }));
    on(print,'click',()=>{
      if(opening||done)return;
      s.faces[s.page]=!s.faces[s.page];
      setFace();sfx('paper');save();
      say(s.open?ask:'照片左右對調了。「銀星」兩個字現在讀得通嗎？');
    });
    function displayOpen(){
      lid.hidden=true;
      lining.hidden=false;
      host.classList.add('yjt-open');
      say(ask);
    }
    function unlock(){
      if(opening||s.open||done)return;
      if(!target.every((v,i)=>s.digits[i]===v)){
        sfx('error');say('銅扣沒有彈開。重拍的場景用了哪一條？照片上的字有沒有顛倒？');
        if(!quiet&&typeof latch.animate==='function')latch.animate(
          [{transform:'none'},{transform:'translateX(4px)'},{transform:'translateX(-5px)'},{transform:'translateX(2px)'},{transform:'none'}],
          {duration:250,easing:'ease-out'});
        return;
      }
      const focus=lastFocus();
      opening=true;s.open=true;save();sfx('unlock');
      host.classList.add('yjt-opening');
      lining.hidden=false;
      say('喀噠。三個滾輪都卡進了凹槽。');
      later(()=>{
        displayOpen();opening=false;host.classList.remove('yjt-opening');
        if(focus)take.focus({preventScroll:true});
      },quiet?90:800);
    }
    on(latch,'click',unlock);
    if(review){
      take.setAttribute('aria-label','旋轉黑色六孔片盤');
      take.querySelector('span').textContent='轉動片盤';
    }
    on(take,'click',()=>{
      if(done||opening||!s.open)return;
      if(review){
        ++turns;
        take.querySelector('.yjt-rotor').style.transform='rotate('+(turns*60)+'deg)';
        sfx('tick');return;
      }
      done=true;sfx('clue');
      take.classList.add('yjt-taken');
      say('黑色片盤，六個孔。');
      later(()=>api.solve(),quiet?110:710);
    });
    if(s.open)displayOpen();
    else say(help);
    return ()=>{clean.forEach(fn=>fn());timers.forEach(clearTimeout);host.remove();};
  };
})();

