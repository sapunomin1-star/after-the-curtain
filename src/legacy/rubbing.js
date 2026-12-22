// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
// The projectionist's desk — pressure marks on a receipt.
(() => {
  'use strict';
  const W=720,H=418,R=2;
  const cut=(x,a,b)=>Math.max(a,Math.min(b,x));
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  let serial=0;

  function sharpener(u) {
    const metal=(id,colors,vertical=true)=>'<linearGradient id="'+u+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+
      colors.map((c,i)=>'<stop stop-color="'+c+'" offset="'+i/(colors.length-1)+'"/>').join('')+'</linearGradient>';
    const url=id=>'url(#'+u+id+')';
    const defs='<defs>'+
      metal('ink',['#777761','#394a43','#122c2c','#233232','#071214'])+
      metal('body',['#152c2c','#405852','#263c39','#243532','#0c2122','#172223'],false)+
      metal('lid',['#b4b88d','#527165','#253c38','#152827','#283d3b','#334e47','#0b1a1a'])+
      metal('brass',['#51422a','#c6995d','#f8ddb1','#caab76','#845933','#4b311b','#be955d'])+
      metal('bar',['#583b24','#bea372','#f9e0ae','#a7793b','#6e4b2b','#d2bb8f','#624725'],false)+
      metal('knob',['#140e0f','#34271e','#645440','#191718','#0d0b0c','#3c3120'],false)+
      metal('graphite',['#483219','#a87533','#ffb951','#ed9434','#ab531e','#6a351d'])+
      metal('wood',['#766245','#ecd597','#f2ba6c','#b87442','#825334'])+
      metal('tray',['#101010','#241c15','#56381d'])+
      '<radialGradient id="'+u+'ring" cx=".47" cy=".42" r=".52"><stop stop-color="#697f71"/><stop offset=".65" stop-color="#29443e"/><stop offset=".83" stop-color="#152423"/><stop offset=".9" stop-color="#51635a"/><stop offset="1" stop-color="#162222"/></radialGradient>'+
      '<radialGradient id="'+u+'round" cx=".40" cy=".26" r=".76"><stop stop-color="#e1cba3"/><stop offset=".31" stop-color="#b09661"/><stop offset=".63" stop-color="#825537"/><stop offset=".94" stop-color="#372417"/><stop offset="1" stop-color="#23150d"/></radialGradient>'+
      '<clipPath id="'+u+'bin"><path d="M292 229L414 249V345L292 323Z"/></clipPath></defs>';
    const screw=(x,y,r)=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+url('round')+'" stroke="#241811" stroke-width="1.8"/><path d="M-'+r*.7+' 0H'+r*.7+'" transform="rotate(-35)" stroke="#271e13" stroke-width="2"/></g>';
    const base='<path d="M249 306L465 350L652 333L667 366L454 397L245 351Z" fill="#081516"/>'+
      '<path d="M257 302L472 339L655 324L663 357L455 382L245 341Z" fill="'+url('ink')+'" stroke="#0d1816" stroke-width="2"/>'+
      '<path d="M254 329L455 366L655 345M251 334L455 371L654 350" fill="none" stroke="#aa9563" stroke-width="2"/>'+
      '<path d="M271 130Q283 48 338 43L534 59L642 141L636 334L451 356L271 320Z" fill="'+url('body')+'" stroke="#152423" stroke-width="2"/>'+
      '<path d="M438 163Q457 59 543 62Q629 62 641 156L638 335L448 356Z" fill="'+url('lid')+'" stroke="#181d19" stroke-width="3"/>'+
      '<path d="M271 168L440 192L444 354L270 321Z" fill="'+url('body')+'" stroke="#655f47" stroke-width="2"/>'+
      '<path d="M268 155Q273 51 337 41L533 52Q452 65 443 180Z" fill="'+url('lid')+'" stroke="#26352e" stroke-width="3"/>'+
      '<path d="M267 179L443 203L444 214L267 189ZM268 159L445 183V190L268 165Z" fill="'+url('brass')+'" stroke="#181714"/>'+
      '<path d="M283 218L422 239V354L282 327Z" fill="'+url('bar')+'" stroke="#100e0c" stroke-width="2"/>'+
      '<path d="M292 229L414 249V345L292 323Z" fill="'+url('tray')+'" stroke="#211713" stroke-width="3"/>'+
      '<g clip-path="'+url('bin')+'"><g class="yjr-shavings">'+
      repeat(44,i=>'<g transform="translate('+(295+(i*49%129))+' '+(326-i*1.97+(i%4)*3)+') rotate('+(i*79%360)+')">'+
        '<path d="M-16 1Q-8 -12 7 -6T14 7L3 2Q8 -3 1 -2T-7 5Z" fill="'+(i%2?'#b9854a':'#ead094')+'" stroke="#714321" stroke-width="1"/>'+
        '<path d="M-16 0Q-8 -12 7 -6T14 7" fill="none" stroke="#c77524" stroke-width="2"/></g>')+
      '</g><path d="M300 220H339L310 337H271ZM382 233H396L366 357H353Z" fill="#fbe4c121"/></g>'+
      '<path d="M457 304L625 293V326L458 345Z" fill="#111e1e" stroke="#725334" stroke-width="2"/>'+
      repeat(12,i=>'<path d="M'+(468+i*13)+' '+(315-i)+'l3 15" stroke="#061011" stroke-width="6" stroke-linecap="round"/>')+
      screw(286,208,5)+screw(422,227,5)+screw(465,299,5)+screw(621,289,5);
    const pencil='<g transform="rotate(7 305 105)">'+
      '<ellipse cx="305" cy="105" rx="32" ry="57" fill="'+url('bar')+'" stroke="#513d29" stroke-width="2"/>'+
      '<ellipse cx="299" cy="105" rx="25" ry="49" fill="'+url('ink')+'" stroke="#0f1716" stroke-width="3"/>'+
      '<ellipse cx="284" cy="105" rx="18" ry="34" fill="'+url('brass')+'"/>'+
      '<path d="M243 82H284Q298 105 284 128H243Z" fill="'+url('brass')+'" stroke="#49361e" stroke-width="2"/>'+
      '<ellipse cx="243" cy="105" rx="17" ry="24" fill="'+url('round')+'"/><ellipse cx="243" cy="105" rx="12" ry="17" fill="#241911"/>'+
      '<g class="yjr-feed"><rect x="43" y="91" width="204" height="28" rx="2" fill="'+url('graphite')+'" stroke="#5b3718" stroke-width="1"/>'+
      '<path d="M57 97H247M59 111H247" stroke="#7d481b" fill="none"/><path d="M35 91H75V119H35Q29 105 35 91Z" fill="'+url('ink')+'"/>'+
      '<path d="M66 91H72V119H66ZM55 91H58V119H55Z" fill="'+url('brass')+'"/>'+
      '<path d="M94 104H130M164 104H200" stroke="#4d3219" stroke-width="1.2"/>'+
      '<path d="M147 99L149 103L155 104L150 107L151 111L147 109L143 111L144 107L139 104L145 103Z" fill="#643e16"/></g></g>';
    const centre='<g transform="translate(537 165)"><circle r="120" cy="4" fill="#0c1515" opacity=".5"/>'+
      '<circle r="118" fill="'+url('brass')+'" stroke="#271e17" stroke-width="2"/><circle r="111.5" fill="'+url('ring')+'" stroke="#1b291f" stroke-width="3"/>'+
      '<circle r="99" fill="none" stroke="#998565" stroke-width="1.5"/>'+
      repeat(48,i=>'<path d="M0 -104V-'+(i%4?99:93)+'" stroke="#e3c481" stroke-width="'+(i%4?1.3:2.5)+'" transform="rotate('+i*7.5+')"/>')+
      repeat(3,i=>'<g transform="rotate('+i*120+')"><path d="M-15 -74A76 76 0 0 1 36 -66" stroke="#e4cb87" fill="none" stroke-width="3"/><path d="M32 -74L46 -60L29 -61Z" fill="#e4cb87"/></g>')+
      '<circle r="59" fill="'+url('ring')+'" stroke="#b69660" stroke-width="1.8"/><circle r="44" fill="'+url('ink')+'" stroke="#101e1f" stroke-width="4"/>'+
      '<circle r="30" fill="'+url('brass')+'" stroke="#191610" stroke-width="2"/>'+
      '<g class="yjr-handle"><path d="M-15 1L-17 -83A17 17 0 1 1 17 -83L15 1Q0 22 -15 1Z" fill="'+url('bar')+'" stroke="#40321f" stroke-width="1.6"/>'+
      '<path d="M-6 -17V-62Q0 -65 6 -62V-17Z" fill="none" stroke="#6d4c2a" stroke-width="2"/>'+
      '<circle cy="-85" r="23" fill="'+url('brass')+'" stroke="#1f190e"/>'+
      '<ellipse cx="6" cy="-88" rx="24" ry="23" fill="'+url('knob')+'"/>'+
      '<ellipse cx="12" cy="-91" rx="21" ry="20" fill="#151715" stroke="#453a28" stroke-width="2"/>'+
      '<ellipse cx="10" cy="-96" rx="13" ry="9" fill="'+url('ink')+'"/>'+
      screw(0,0,14)+'</g></g>';
    return '<svg viewBox="0 0 720 418" aria-hidden="true" class="yjr-machine">'+defs+base+pencil+centre+'</svg>';
  }

  function pencil(u){
    return '<svg class="yjr-pencil" aria-hidden="true" viewBox="0 0 211 41">'+
      '<defs><linearGradient id="'+u+'coat" x2="0" y2="1">'+
      '<stop stop-color="#91512d"/><stop offset=".18" stop-color="#e99737"/><stop offset=".4" stop-color="#ffcd77"/><stop offset=".47" stop-color="#e0993f"/><stop offset=".72" stop-color="#d9802a"/><stop offset="1" stop-color="#753d23"/></linearGradient></defs>'+
      '<path d="M0 21L47 7H78V35H47Z" fill="#ebc487" stroke="#af7a44"/>'+
      '<path d="M1 21L46 26L51 35Z" fill="#89623e"/><path d="M0 21L17 16L17 26Z" fill="#21201c"/>'+
      '<path d="M46 7L41 14L48 19L42 27L46 35H195V7Z" fill="url(#'+u+'coat)"/>'+
      '<path d="M44 14H193M43 27H190" stroke="#b27538"/>'+
      '<rect x="175" y="7" width="32" height="28" rx="2" fill="#183633"/>'+
      '<path d="M177 7V35M182 7V35M200 7V35" stroke="#d8b579" stroke-width="2"/></svg>';
  }

  function layer(){
    const canvas=document.createElement('canvas');
    canvas.width=W*R;canvas.height=H*R;
    const ctx=canvas.getContext('2d');
    ctx.scale(R,R);
    return {canvas,ctx};
  }

  // Both the unmarked form and the graphite mask are drawn at print resolution.
  function printForm(ctx, ink, fields){
    let seed=225347;
    const rand=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
    const serif='"Songti TC","Noto Serif TC","PMingLiU",serif';
    const edge='#714837',stamp='#843e29',quiet='#926944';
    const line=(p,x,y,X,Y,col,width=1)=>{
      p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.lineWidth=width;p.strokeStyle=col;p.stroke();
    };
    const letters=(p,txt,x,y,font,color,align='center')=>{
      p.textAlign=align;p.textBaseline='middle';p.font=font;p.fillStyle=color;p.fillText(txt,x,y);
    };
    const rect=(p,x,y,w,h,c,s=1)=>{
      p.strokeStyle=c;p.lineWidth=s;p.strokeRect(x,y,w,h);
    };
    const dot=(p,x,y,r,fill,stroke='',width=1)=>{
      p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=fill;p.fill();
      if(stroke){p.lineWidth=width;p.strokeStyle=stroke;p.stroke();}
    };
    const paper=ctx.createLinearGradient(0,H,W,0);
    ['#dbb77e','#ecd4a7','#f6e6c8','#eed9af','#e2c28e'].forEach((color,i)=>paper.addColorStop(i/4,color));
    ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
    // Linen fibres and faint creases. The same seed keeps a reopened form alike.
    for(let i=0;i<37000;i++){
      const x=rand()*W,y=rand()*H;
      ctx.fillStyle=rand()>.58?'#5e493914':'#fffcdd29';
      ctx.fillRect(x,y,rand()*2.6+.3,.8);
    }
    for(let i=0;i<470;i++){
      const x=rand()*W,y=rand()*H;
      line(ctx,x,y,x+(rand()-.5)*23,y+(rand()-.5)*6,'#624e3219',.8);
    }
    for(const x of [22,361,696]){
      const fold=ctx.createLinearGradient(x-13,0,x+13,0);
      fold.addColorStop(0,'#79533300');fold.addColorStop(.43,'#7551321c');
      fold.addColorStop(.51,'#f9f2cc61');fold.addColorStop(1,'#fff8df00');
      ctx.fillStyle=fold;ctx.fillRect(x-13,0,26,H);
    }
    ctx.setLineDash([5,4]);line(ctx,0,9,W,9,'#80593677',.8);ctx.setLineDash([]);
    rect(ctx,14,16,692,390,edge,1.8);rect(ctx,18,20,684,382,quiet,1);
    for(let i=0;i<18;i++){
      dot(ctx,6,27+i*21.6,3.15,'#57453088');
      dot(ctx,714,27+i*21.6,3.15,'#57453088');
    }
    rect(ctx,27,79,666,312,edge,2.1);
    line(ctx,360,79,360,391,edge,1.7);
    line(ctx,27,219,693,219,edge,1.7);
    for(const y of [113,253]){
      line(ctx,27,y,693,y,'#885736',1.1);
      ctx.fillStyle='#95613314';ctx.fillRect(28,y-33,664,32);
    }
    ctx.save();ctx.translate(59,49);
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*2/5);
      const star=new Path2D('M0 -24L6 -6L0 0L-6 -6Z');
      ctx.fillStyle=stamp;ctx.fill(star);
    }
    dot(ctx,0,0,7,stamp);dot(ctx,0,0,3,'#f0d8a4');ctx.restore();
    letters(ctx,'銀星大戲院',165,50,'bold 28px '+serif,edge);
    line(ctx,266,35,266,65,quiet,1.2);
    letters(ctx,'寄 物 收 據',414,51,'bold 35px '+serif,edge);
    ctx.save();ctx.translate(623,50);ctx.rotate(-.045);
    rect(ctx,-53,-20,106,40,stamp,2.7);rect(ctx,-49,-16,98,32,stamp,1);
    letters(ctx,'副 聯',0,1,'bold 25px '+serif,stamp);ctx.restore();
    for(const f of fields){
      letters(ctx,f.title.split('').join(' '),f.cx,f.label,'bold 23px '+serif,edge);
      ctx.setLineDash([3,5]);
      line(ctx,f.cx-142,f.y2+2,f.cx+142,f.y2+2,'#90644399',1.4);
      ctx.setLineDash([]);
    }
    for(const [index,f] of fields.entries()){
      const {cx,cy}=f;
      const width=index===2?115:139,height=index<2?43:59;
      ink.save();
      ink.translate(cx,cy);ink.rotate((index%3-1)*.022);
      ink.lineCap='round';
      // Soft overlapping strokes, knurled boundaries and the grain of a 4B pencil.
      for(let i=0;i<610;i++){
        const y=(rand()-.5)*2*height, slope=(rand()-.5)*12;
        const begin=-width+rand()*18+Math.abs(y)*.21;
        const end=width-rand()*18-Math.abs(y)*.18;
        ink.beginPath();
        ink.moveTo(begin,y+slope+rand()*5);
        ink.quadraticCurveTo(-25,y+rand()*5,end,y-slope);
        ink.strokeStyle=rand()>.25?'#25282523':'#544c4125';
        ink.lineWidth=rand()*2.9+.6;ink.stroke();
      }
      ink.globalCompositeOperation='source-atop';
      for(let i=0;i<7300;i++){
        ink.fillStyle=rand()>.37?'#f5e7ce45':'#161b1a50';
        ink.fillRect(rand()*width*2-width,rand()*height*2-height,.5+rand()*1.45,.6+rand());
      }
      // Graphite reaches the surface but not the low grooves of the inscription.
      if(index===0){
        const type='bold 57px "Kaiti TC","BiauKaiTC","DFKai-SB",'+serif;
        for(const [i,char] of Array.from('高啟明').entries()){
          ink.save();ink.translate((i-1)*65,(1-i)*2);ink.rotate([-.09,.045,-.035][i]);
          ink.globalCompositeOperation='source-over';
          letters(ink,char,2,2,type,'#29241e');
          ink.globalCompositeOperation='destination-out';
          letters(ink,char,0,0,type,'#000');ink.restore();
        }
      }else if(index===1){
        ink.globalCompositeOperation='destination-out';
        letters(ink,'22:02',0,3,'bold 61px "Courier New",monospace','#000');
        rect(ink,-111,-31,222,62,'#000',2.1);
        for(const x of [-102,102])for(const y of [-21,21])dot(ink,x,y,2.5,'#000');
      }else if(index===2){
        // A pale three-hole core, drawn with the same spindle as the corridor film.
        ink.globalCompositeOperation='source-over';
        dot(ink,2,2,54,'#6d624d','#2f2923',2);
        dot(ink,-1,-1,53,'#fcf5d9','#ece3c1',3);
        dot(ink,-1,-1,47,'#f9f4e6','#786e55',1.6);
        for(let i=0;i<3;i++){
          const angle=i*Math.PI*2/3-Math.PI/2,x=Math.cos(angle)*29-1,y=Math.sin(angle)*29-1;
          dot(ink,x+1,y+1,13.9,'#ccb88e');
          dot(ink,x,y,13.7,'#343430','#282622',1.5);
        }
        dot(ink,-1,-1,8.6,'#f1e7c9','#736c58',1.4);
        dot(ink,-1,-1,3,'#5b554a');
      }else{
        ink.globalCompositeOperation='source-atop';
        for(let i=0;i<35;i++){
          const y=(rand()-.5)*82;
          line(ink,-118+rand()*18,y,118-rand()*18,-y+(rand()-.5)*24,'#111513b8',1+rand()*3);
        }
        ink.globalCompositeOperation='destination-out';
        for(let k=0;k<8;k++)line(ink,-105+k*21,28-rand()*8,-72+k*21,-31+rand()*7,'#000',1+rand()*3);
      }
      ink.restore();
    }
  }

  window.mountRubbing=(id,root,api)=>{
    if(id!=='receipt')throw new Error('Unknown rubbing '+id);
    const u='yjr'+(++serial)+'-', s=api.state;
    const host=document.createElement('div');
    host.className='yjr-host';root.append(host);
    const $=sel=>host.querySelector(sel);
    const clean=[];
    const on=(node,event,fn)=>{
      node.addEventListener(event,fn);
      clean.push(()=>node.removeEventListener(event,fn));
    };
    const fields=[
      {title:'寄物人',result:'高啟明',cx:194,cy:165,label:96,x1:92,x2:296,y1:135,y2:202},
      {title:'寄存時間',result:'22 點 02 分',cx:526,cy:165,label:96,x1:418,x2:634,y1:135,y2:202},
      {title:'物品',result:'白色三孔片盤',cx:194,cy:322,label:236,x1:133,x2:255,y1:270,y2:380},
      {title:'櫃號',result:'已塗銷',cx:526,cy:322,label:236,x1:441,x2:611,y1:275,y2:380}
    ];
    let finished=!!s.done, ready=!!s.ready||finished, stamp=null, frame=null;
    const steps=720;
    let turning=null,scribble=null,starting=false,active=true;
    let rotation=ready?steps:cut(Number(s.turn)||0,0,steps);
    const {canvas:printed,ctx:paper}=layer(),{canvas:graphite,ctx:ink}=layer(),
      {canvas:coating,ctx:rub}=layer(),{canvas:mask,ctx:brush}=layer();
    printForm(paper,ink,fields);
    host.innerHTML='<div class="yjr-desk"><div class="yjr-form" role="group" aria-label="銀星大戲院寄物收據副聯">'+
      '<div class="yjr-fields">'+repeat(4,i=>'<button type="button" class="yjr-cell yjr-cell-'+i+'"><span aria-hidden="true"></span></button>')+'</div>'+pencil(u)+'</div>'+
      '<div class="yjr-tool">'+sharpener(u)+'<button type="button" class="yjr-grip" aria-label="順時針轉動削鉛筆機"></button></div></div>'+
      '<div class="yjr-console"><div class="yjr-meter" aria-hidden="true"><span></span></div>'+
      '<button type="button" class="yjr-archive" hidden>收進證物簿</button><div class="yjr-status" role="status" aria-live="polite"></div></div>';
    const form=$('.yjr-form'),tool=$('.yjr-tool'),grip=$('.yjr-grip'),wheel=$('.yjr-handle'),
      feed=$('.yjr-feed'),shavings=$('.yjr-shavings'),controls=$('.yjr-fields'), pen=$('.yjr-pencil'),
      meter=$('.yjr-meter'),output=$('.yjr-status'),archive=$('.yjr-archive');
    form.prepend(printed,coating);
    printed.setAttribute('aria-hidden','true');
    coating.setAttribute('aria-hidden','true');
    const status=text=>{if(output.textContent!==text)output.textContent=text;};
    const bar=t=>meter.firstElementChild.style.transform='scaleX('+t+')';
    const describe='寄物人高啟明，寄存時間 22 點 02 分，物品是白色三孔片盤，櫃號已塗銷。';
    const pack=()=>{
      s.turn=Math.round(rotation*100)/100;
      if(ready){
        s.ready=true;delete s.cells;
      }else if(rotation===steps&&fields[0].dots){
        s.cells=fields.map(f=>f.complete?'*':f.dots.map(d=>d.hit?'1':'0').join(''));
      }
      api.save();
    };
    const composite=()=>{
      frame=null;
      rub.globalCompositeOperation='source-over';
      rub.clearRect(0,0,W,H);
      rub.drawImage(graphite,0,0,W,H);
      rub.globalCompositeOperation='destination-in';
      rub.drawImage(mask,0,0,W,H);
    };
    const redraw=()=>{if(frame===null)frame=requestAnimationFrame(composite);};
    function fillField(f){
      brush.fillStyle='#000';
      brush.fillRect(f.cx-156,f.cy-(f.cy<200?53:68),312,f.cy<200?106:136);
      f.complete=true;
      f.button.setAttribute('aria-label',f.title+'已拓印。'+f.result);
      f.button.classList.add('yjr-read');
      f.button.tabIndex=-1;
    }
    function announce(f){
      const pct=Math.round(f.count/f.dots.length*100);
      f.button.setAttribute('aria-label',f.title+'，已拓印 '+pct+'%。按空白鍵拓印下一排。');
      f.button.style.setProperty('--yjr-pct',pct+'%');
    }
    function fieldStatus(){
      const revealed=fields.filter(f=>f.complete).length;
      const coverage=fields.reduce((n,f)=>n+(f.complete?1:f.count/f.dots.length),0)/4;
      bar(coverage);
      if(revealed===4){
        ready=true;
        host.classList.add('yjr-complete');
        controls.hidden=true;
        archive.hidden=finished;
        meter.hidden=true;
        pen.style.visibility='hidden';
        form.setAttribute('aria-label','銀星大戲院寄物收據副聯。'+describe);
        form.setAttribute('role','img');
        if(finished) $('.yjr-console').hidden=true;
        else status('四欄都拓好了。櫃號已被塗銷，記得看清片盤的顏色與孔數。');
      }else status('用筆側在四個空欄裡來回塗抹，讓壓痕浮現。已辨識 '+revealed+'／4 欄。');
    }
    function startRubbing(focus=false){
      starting=false;
      host.classList.remove('yjr-sharpening');
      tool.hidden=true;
      controls.hidden=false;
      const saved=s.cells;
      fields.forEach((f,i)=>{
        f.button=$('.yjr-cell-'+i);
        f.dots=[];f.count=0;f.complete=false;
        if(ready||saved?.[i]==='*'){fillField(f);return;}
        for(let y=f.y1;y<=f.y2;y+=9)for(let x=f.x1;x<=f.x2;x+=9){
          const hit=saved?.[i]?.[f.dots.length]==='1';
          f.dots.push({x,y,hit});
          if(hit){f.count++;brush.fillRect(x-5,y-5,10,10);}
        }
        announce(f);
      });
      composite();fieldStatus();
      if(focus&&!ready)fields.find(f=>!f.complete).button.focus({preventScroll:true});
    }

    function displayRotation(){
      wheel.style.transform='rotate('+rotation+'deg)';
      feed.style.transform='translateX('+(rotation/steps*20)+'px)';
      shavings.style.transform='translateY('+(87-rotation/steps*85)+'px)';
      const percent=Math.floor(rotation/steps*100);
      bar(rotation/steps);
      grip.setAttribute('aria-label','順時針轉動削鉛筆機，已完成 '+percent+'%。按空白鍵再轉四分之一圈。');
      status('順時針轉動搖把兩圈，也可連按八次削好鉛筆。　'+percent+'%');
    }
    function turn(delta){
      if(starting||rotation>=steps||delta<=0)return;
      const notch=Math.floor(rotation/26);
      rotation=cut(rotation+delta,0,steps);
      if(Math.floor(rotation/26)!==notch)api.sfx('tick');
      displayRotation();
      if(rotation>=steps){
        starting=true;
        pack();
        api.sfx('click');
        status('筆尖削好了。換用筆芯的側面。');
        const focus=grip.matches(':focus-visible');
        stamp=setTimeout(()=>{
          if(!active)return;
          startRubbing(focus);
          api.sfx('paper');
        },600);
      }
    }
    function quarter(){
      if(turning||starting||rotation>=steps)return;
      wheel.classList.add('yjr-ease');
      turn(90);pack();
    }
    const angle=(e,d)=>Math.atan2(e.clientY-d.y,e.clientX-d.x)*180/Math.PI;
    on(grip,'pointerdown',e=>{
      if(turning||starting||rotation>=steps||e.button!==0)return;
      const box=grip.getBoundingClientRect();
      turning={x:box.left+box.width/2,y:box.top+box.height/2,id:e.pointerId,motion:0};
      turning.angle=angle(e,turning);
      grip.setPointerCapture(e.pointerId);
    });
    on(grip,'pointermove',e=>{
      if(!turning||turning.id!==e.pointerId||rotation>=steps)return;
      const now=angle(e,turning),delta=(now-turning.angle+540)%360-180;
      turning.angle=now;
      if(Math.hypot(e.clientX-turning.x,e.clientY-turning.y)<11)return;
      turning.motion+=Math.abs(delta);
      if(turning.motion<6)return;
      wheel.classList.remove('yjr-ease');
      turn(delta);
    });
    on(grip,'pointerup',e=>{
      if(!turning||turning.id!==e.pointerId)return;
      const click=turning.motion<8;
      turning=null;
      if(click)quarter();else pack();
    });
    on(grip,'lostpointercapture',()=>{if(turning){turning=null;pack();}});
    on(grip,'click',e=>{if(!e.detail)quarter();});
    on(grip,'keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){
        e.preventDefault();e.stopPropagation();quarter();
      }
    });

    let soundAt=-Infinity;
    function score(from,to){
      if(ready||rotation<steps||starting)return;
      const dx=to.x-from.x,dy=to.y-from.y,mag=dx*dx+dy*dy;
      let changed=false;
      for(const f of fields){
        if(f.complete)continue;
        let added=0;
        for(const dot of f.dots){
          if(dot.hit)continue;
          const a=dot.x-from.x,b=dot.y-from.y;
          const part=mag?cut((dx*a+dy*b)/mag,0,1):0;
          if((a-part*dx)**2+(b-part*dy)**2<37*37){
            dot.hit=true;added++;
          }
        }
        if(!added)continue;
        changed=true;
        f.count+=added;
        if(f.count>=f.dots.length*.73){
          fillField(f);
          api.sfx('tick');
        }else announce(f);
      }
      if(changed){
        const t=performance.now();
        if(t-soundAt>460){api.sfx('paper');soundAt=t;}
        fieldStatus();
        if(ready){api.sfx('clue');pack();}
      }
    }
    function stroke(from,to){
      if(ready||rotation<steps||starting)return;
      brush.lineCap='round';
      for(const [width,col] of [[88,'#0003'],[81,'#0007'],[73,'#000']]){
        brush.strokeStyle=col;brush.lineWidth=width;
        brush.beginPath();brush.moveTo(from.x,from.y);brush.lineTo(to.x+.02,to.y+.02);brush.stroke();
      }
      score(from,to);redraw();
    }
    const place=e=>{
      const box=form.getBoundingClientRect();
      return {x:cut((e.clientX-box.x)*W/box.width,0,W),y:cut((e.clientY-box.y)*H/box.height,0,H)};
    };
    const track=point=>{
      pen.style.visibility='visible';
      pen.style.left=point.x/W*100+'%';pen.style.top=point.y/H*100+'%';
      pen.classList.toggle('yjr-left',point.x>W*.75);
    };
    on(controls,'pointerdown',e=>{
      if(ready||scribble||starting||e.button!==0)return;
      const point=place(e);track(point);
      scribble={id:e.pointerId,prev:point};
      controls.setPointerCapture(e.pointerId);
      stroke(point,point);
    });
    on(controls,'pointermove',e=>{
      if(ready||starting||scribble&&scribble.id!==e.pointerId)return;
      const point=place(e);track(point);
      if(scribble){stroke(scribble.prev,point);scribble.prev=point;}
    });
    on(controls,'pointerleave',()=>{if(!scribble)pen.style.visibility='hidden';});
    on(controls,'lostpointercapture',()=>{
      if(!scribble)return;
      scribble=null;
      pen.style.visibility='hidden';
      pack();
    });
    on(controls,'click',e=>{
      if(e.detail!==0||ready||scribble)return;
      const button=e.target.closest('.yjr-cell');
      const f=fields.find(a=>a.button===button);
      if(!f||f.complete)return;
      const row=f.dots.find(d=>!d.hit).y+21;
      stroke({x:f.x1-16,y:row},{x:f.x2+16,y:row});
      pack();
      if(f.complete){
        const next=fields.find(a=>!a.complete);
        if(next)next.button.focus({preventScroll:true});
        else archive.focus({preventScroll:true});
      }
    });
    on(archive,'click',()=>{
      if(!ready||finished)return;
      s.done=finished=true;
      archive.disabled=true;
      pack();
      api.sfx('paper');api.solve();
    });
    if(rotation>=steps)startRubbing();
    else {
      controls.hidden=true;
      host.classList.add('yjr-sharpening');
      displayRotation();
    }
    return ()=>{
      if(!active)return;
      active=false;
      clean.forEach(fn=>fn());
      clearTimeout(stamp);
      if(frame!==null)cancelAnimationFrame(frame);
      if(turning||scribble)pack();
      host.remove();
    };
  };
})();

