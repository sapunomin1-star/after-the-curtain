// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* 銀星大戲院 • A gilt credit pasted over damaged type. */
(() => {
  'use strict';
  const D=2,TAU=2*Math.PI;
  const type='"Songti TC","Noto Serif TC","PMingLiU",serif';
  const brush='"Kaiti TC","BiauKaiTC","DFKai-SB","Songti TC","Noto Serif TC",serif';
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const unit=n=>clamp(n,0,1),mix=(a,b,p)=>a+(b-a)*p;
  const smooth=p=>p*p*(3-2*p);
  function random(seed){
    return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
  }
  function surface(w,h) {
    const canvas=document.createElement('canvas');canvas.width=Math.round(w*D);canvas.height=Math.round(h*D);
    const c=canvas.getContext('2d');c.scale(D,D);return c;
  }
  const stops=(g,tones)=>{tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));return g;};
  const grad=(c,x,y,u,v,...tones)=>stops(c.createLinearGradient(x,y,u,v),tones);
  const halo=(c,x,y,r,...tones)=>stops(c.createRadialGradient(x,y,0,x,y,r),tones);
  const gold=(c,x,y,u,v)=>grad(c,x,y,u,v,'#532911','#b97438','#ffda8d','#8e4c25','#ebbc68','#84461e','#633416');
  const steel=(c,x,y,u,v)=>grad(c,x,y,u,v,'#17212b','#649099','#cde2ce','#a1bcb7','#263b42','#6c9096','#e5e9ca');
  function paint(c,fill,line,width=1) {
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
  }
  function box(c,x,y,w,h,fill,line,width=1,r=0){
    c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
    paint(c,fill,line,width);
  }
  function oval(c,x,y,rx,ry,fill,line,width=1,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);paint(c,fill,line,width);
  }
  function disk(c,x,y,r,fill,line,width=1){oval(c,x,y,r,r,fill,line,width);}
  function poly(c,p,fill,line,width=1){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(fill)c.closePath();paint(c,fill,line,width);
  }
  const segment=(c,x,y,u,v,col,th=1)=>poly(c,[x,y,u,v],null,col,th);
  function shape(c,d,fill,line,width=1){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
    return p;
  }
  function text(c,label,x,y,scale,color,font=type,weight=700){
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=weight+' '+scale+'px '+font;c.fillText(label,x,y);
  }
  function embossed(c,label,x,y,size,font=type){
    text(c,label,x+1.8,y+2.6,size,'#140908aa',font);
    text(c,label,x-.65,y-1,size,'#fff1b3c4',font);
    text(c,label,x,y,size,grad(c,x-8,y-size*.53,x+5,y+size*.49,
      '#8d5121','#fff1b9','#f5c273','#d39447','#f5d494','#a25a27'),font);
  }
  function star(c,x,y,r,fill,outline){
    const xy=[];
    for(let i=0;i<10;i++) {
      const v=i*Math.PI/5,R=r*(i%2?.42:1);
      xy.push(x+Math.sin(v)*R,y-Math.cos(v)*R);
    }
    poly(c,xy,fill,outline,1.3);
  }
  function gleam(c,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    shape(c,'M0 -1 C.03 -.09 .09 -.05 .74 0 C.08 .04 .03 .1 0 1 C-.03 .1 -.08 .04 -.74 0 C-.08 -.04 -.03 -.1 0 -1 Z',col);
    c.restore();
  }
  function speckle(c,seed,w,h,n) {
    const r=random(seed);
    for(let i=0;i<n;i++){
      c.fillStyle=i%3?'#fff5d215':'#160d081f';
      c.fillRect(r()*w,r()*h,.4+r()*1.68,.35+r()*1.23);
    }
  }
  function threads(c,w,h,r,n,light,dark) {
    for(let j=0;j<n;j++){
      const x=w*r(),y=h*r(),k=r()**4;
      segment(c,x,y,x+(k*11+2)*r(),y+(r()-.5)*3,j%3?light:dark,.32+k*.72);
    }
  }
  function badge(c,x,y,s) {
    c.save();c.translate(x,y);c.scale(s,s);
    for(let k of [-1,1]){
      for(let i=0;i<4;i++){
        const v=i*6;
        poly(c,[k*22,v-10,k*(55-v*.6),v-10,k*(68-v*.57),v-17,k*(115-v*2),v-17],null,i===2?'#ffdf96':'#d7a45e',i===1?2:1);
      }
    }
    disk(c,0,0,29,'#7a371f','#d6974b',1.8);disk(c,0,0,24,'#381a15','#ffe6a6',1);
    star(c,0,0,20,gold(c,-11,-19,9,28),'#ffe099');c.restore();
  }

  // Keep the close-up consistent with the portrait printed in the lobby.
  function portrait(dest,p,img){
    const {w,top,slip,tall}=p;
    const y=top,h=slip.y-y+21;
    const limit=tall?w*.82:w*.575;
    const W=img?.naturalWidth||0,H=img?.naturalHeight||0;
    const sw=.198*W,sh=tall?Math.min(.42*H,sw*h/limit):.252*H;
    const b=sw?Math.min(limit,sw*h/sh):limit,x=w-b-(tall?18:25);
    const c=surface(Math.round(b),h);
    c.translate(-x,-y);
    if(W&&H){
      c.drawImage(img,W*.781,H*(tall?.096:.105),sw,sh,x,y,b,h);
    } else {
      box(c,x,y,b,h,grad(c,0,y,0,y+h,'#0a1827','#174152','#4a5b57','#efaa63','#143243'));
      disk(c,x+b*.71,y+h*.37,45,'#f9df9c','#eac98c',2);
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(x,y+h);
        for(let k=0;k<=b;k+=9)c.lineTo(x+k,y+h*(.65+.07*i+.04*Math.sin(k/18)+.05*Math.cos(i+k/35)));
        c.lineTo(x+b,y+h);paint(c,['#573e35aa','#292838','#241a1a'][i]);
      }
      const r=random(6503);
      for(let i=0;i<68;i++){
        const xx=x+b*r(),yy=y+h*(.72+r()*.13);
        segment(c,xx,yy,xx+4,yy,'#efb577aa',1.2);
      }
    }
    box(c,x,y,b,h,grad(c,0,y+h*.73,0,y+h,'#380d0900','#340b0925','#3a100f6c'));
    c.globalCompositeOperation='destination-in';
    box(c,x,y,b,h,grad(c,x,y,x+b*(tall?.54:.46),y,'#ffffff00','#ffffff40','#ffffffaa','#ffffffff'));
    dest.drawImage(c.canvas,x,y,b,h);
  }
  function typeArt(c,p){
    const {w,top,slip,tall}=p;
    const h=slip.y-top;
    if(!tall){
      const x=w*clamp(.372-h*.00025,.269,.328),size=Math.min(89,h*.332);
      badge(c,x,top+h*.17,clamp(h/268,.54,1));
      const word='潮汐以南';
      for(let i=0;i<4;i++){
        const dx=(i-1.5)*size*1.116;
        c.save();c.translate(x+dx,top+h*.523+7*Math.sin(i*2));c.rotate([-.047,.014,-.019,.025][i]);
        embossed(c,word[i],0,0,size,brush);c.restore();
      }
      const b=Math.min(h*.104,27);
      text(c,'銀 星 大 戲 院',x,top+h*.819,b,'#ffe2ad',type,650);
      for(const side of [-1,1]){
        segment(c,x+side*b*4.2,top+h*.819,x+side*b*6.3,top+h*.819,'#e2a25b',1.7);
        star(c,x+side*b*6.96,top+h*.819,b*.28,'#fac66d');
      }
    } else {
      const x=113,size=Math.min(77,h*.178);
      for(let i=0;i<4;i++){
        c.save();c.translate(x+Math.sin(i*2)*4,top+h*.5+(i-1.5)*size*1.09);
        c.rotate(.03*Math.cos(i));embossed(c,'潮汐以南'[i],0,0,size,brush);c.restore();
      }
      const x2=x+size*.87,scale=Math.min(h*.066,25);
      for(let j=0;j<5;j++)text(c,'銀星大戲院'[j],x2,top+h*.31+j*scale*1.27,scale,'#ffe3ac');
      star(c,x2,top+h*.31-scale*1.42,scale*.53,'#f2bf61','#ffdda2');
      segment(c,x2,top+h*.31+scale*6,x2,top+h*.31+scale*6.9,'#f8d287',1.6);
    }
  }

  function surround(c,p) {
    const {w,h,top,tall}=p;
    const rail=tall?22:29;
    for(const side of [0,1]){
      c.save();if(side){c.translate(w,0);c.scale(-1,1);}
      box(c,0,0,rail,h,grad(c,0,0,rail,0,'#120b09','#57321e','#1c110e','#a0693b','#4d2715','#150c09'));
      box(c,rail-7,8,6,h-14,gold(c,rail-7,0,rail+1,0),'#421f13');
      segment(c,rail+4,22,rail+4,h-26,'#ffca7eaf',1.3);
      c.restore();
    }
    box(c,0,0,w,top,gold(c,0,0,0,top),'#23120b',1.6);
    box(c,0,top*.17,w,top*.58,grad(c,0,0,w,0,'#26130c','#784526','#371a0c','#865634','#25130c'),'#24160d',1);
    box(c,0,h-19,w,19,gold(c,0,h-19,0,h),'#200e08',1);
    const count=tall?10:16;
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count,y=top*.46;
      const r=top*.235;
      disk(c,x,y,r+3,'#432411','#a66b37',1);
      disk(c,x,y,r+1,halo(c,x,y,r*1.5,'#fffddf','#ffe492','#ec941e','#8b3814'));
      disk(c,x,y,r*4.6,halo(c,x,y,r*4.6,'#ffe09198','#eea24725','#e9962500'));
      disk(c,x,y,r*.64,'#fff1b9');
    }
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(w,0);c.scale(-1,1);}
      const x=rail+9,y=top+8;
      poly(c,[x,y+65,x,y,x+95,y],null,'#ffe7ab7c',1.5);
      poly(c,[x+6,y+42,x+6,y+6,x+68,y+6],null,'#d5964e7e',1);
      star(c,x+17,y+17,7,'#f7c878c7');
      c.restore();
    }
  }

  function torn(c,x,y,a,b,seed) {
    c.save();c.translate(x,y);c.scale(a,b);
    const r=random(seed);
    c.beginPath();
    for(let i=0;i<83;i++){
      const theta=TAU*i/82;
      const s=.78+.26*r()+.10*Math.sin(theta*7);
      const px=s*Math.cos(theta),py=s*Math.sin(theta);
      if(!i)c.moveTo(px,py);else c.lineTo(px,py);
    }
    c.closePath();
    paint(c,grad(c,0,-1,0,1,'#c18953','#eedbb2','#ebc58a','#c8914f'),'#fff0c391',.032);
    c.restore();
  }
  function remains(c,w,h) {
    // Only a radical survives. Nothing representing the rest of the name
    // is drawn under the paper, including at extreme zoom.
    const x=.49*w,y=.39*h,size=Math.min(w*.00145,h*.0069);
    c.save();c.translate(x,y);c.scale(size,size);
    const ink='#48251c';
    shape(c,'M-47 -8 Q-40 -4 -25 -6 L28 -10 Q38 -14 45 -7 Q53 -1 40 0 Q21 -2 -10 2 Q-41 6 -42 4 Z',ink);
    shape(c,'M-28 -24 Q-32 -29 -24 -28 Q-9 -24 -14 -17 L-13 11 Q-14 21 -20 15 Q-23 11 -23 3 Q-24 -16 -28 -24 Z',ink);
    shape(c,'M17 -24 Q12 -30 20 -30 Q36 -27 31 -19 Q27 -13 25 -3 Q20 15 10 20 Q9 18 15 2 Q21 -19 17 -24 Z',ink);
    segment(c,-27,-21,-21,9,'#66372c',1);
    segment(c,28,-21,17,7,'#9a5d37',1);
    for(const [a,b,k] of [[-36,28,13],[-11,24,6],[18,29,5]])segment(c,a,b,a+k,b-1,'#69341bad',2);
    const r=random(3313);
    for(let j=0;j<135;j++) {
      const a=r()*98-49,b=r()*54-27;
      segment(c,a,b,a+3*r(),b+r(),j%2?'#d7ad7699':'#ffe7b879',.45+r()*.6);
    }
    c.restore();
  }
  function seal(c,w,h) {
    const x=w*.861,y=h*.51,scale=Math.min(h/118,w/555);
    c.save();c.translate(x,y);c.rotate(-.18);c.scale(scale,scale);
    c.globalAlpha=.8;
    const ink='#8b291b';
    disk(c,0,0,47,null,ink,3.3);disk(c,0,0,42,null,ink,1.5);
    star(c,0,-28,9,ink);
    for(const side of [-1,1])star(c,side*20,-25,4,ink);
    text(c,'銀 星',0,-5,23,ink,brush);
    segment(c,-31,9,31,9,ink,1.6);
    text(c,'首 映',0,24,18,ink,brush);
    const r=random(2973);
    for(let i=0;i<450;i++){
      const x=r()*100-50,y=r()*100-50;
      segment(c,x,y,x+r()*5,y+r(),i%2?'#ecd7ab96':'#e1ba8294',r()*1.6);
    }
    c.restore();
  }
  function damaged(c,p){
    const {x,y,w,h}=p.slip,r=random(217);
    c.save();c.translate(x,y);
    box(c,-11,-12,w+22,h+24,'#401615','#d4924e',1.8);
    box(c,-7,-7,w+14,h+14,'#241914','#e4b963',1.5);
    box(c,-3,-3,w+6,h+6,grad(c,0,-10,0,h,'#b47745','#ecc286','#fadf9e','#d8ab68','#b3703f'),'#2c100b',2);
    c.save();c.clip();
    for(let j=0;j<20;j++) {
      const xx=r()*w,yy=r()*h,rr=13+r()*92;
      disk(c,xx,yy,rr,halo(c,xx,yy,rr,j%2?'#6a2b0f19':'#ffedb51c','#6e341000'));
    }
    box(c,4,4,w-8,h-8,null,'#6f331c91',1.5);
    box(c,9,9,w-18,h-18,null,'#8c4a2fa8',1);
    const scale=Math.min(h*.48,w*.089);
    text(c,'導',w*.143,h*.49,scale*.73,'#6e3425',type);
    text(c,'演',w*.249,h*.49,scale*.73,'#6e3425',type);
    for(const i of [.54,.677,.745,.36,.467]){
      const xx=i*w,wid=w*(.03+r()*.085);
      torn(c,xx,h*(.4+r()*.36),wid,h*(.24+r()*.19),Math.round(i*9999));
    }
    for(let i=0;i<19;i++){
      const xx=(.38+r()*.42)*w,yy=(.13+r()*.7)*h;
      oval(c,xx,yy,r()*8,r()*5,i%3?'#c5916184':'#a16a446e',null,1,r()*.22);
    }
    remains(c,w,h);
    torn(c,w*.49,h*.76,w*.101,h*.208,1981);
    seal(c,w,h);
    threads(c,w,h,r,4250,'#fff4ce5e','#673a1c30');
    for(let i=0;i<80;i++){
      const xx=w*(.3+.67*r()),yy=h*r();
      segment(c,xx,yy,xx+r()*10,yy+r()*1.5,'#5b2e193d',r()*1.4);
    }
    c.restore();c.restore();
  }
  function board(p,img) {
    const {w,h,slip,tall}=p;
    const c=surface(w,h);
    box(c,0,0,w,h,grad(c,0,0,w,h,'#270b0d','#65201b','#2e1010'));
    const r=random(7211958);
    for(let i=0;i<26;i++) {
      const x=r()*w,y=r()*h,rad=35+r()*260;
      disk(c,x,y,rad,halo(c,x,y,rad,i%3?'#db702820':'#1e0d1067','#4c190e00'));
    }
    for(let j=0;j<3;j++){
      const x=w*.21,y=h*(.25+.12*j);
      for(let i=-5;i<18;i++)segment(c,x,y,x+Math.cos(i*.29)*w,y+Math.sin(i*.29)*w,'#efaf6a09',9+j*2);
    }
    portrait(c,p,img);
    typeArt(c,p);surround(c,p);
    const y=slip.y+slip.h+18,mid=(h+y-18)/2;
    const scale=Math.min((h-y-18)*.64,tall?25:20);
    if(scale>10){
      text(c,'十一月十六日　首　映',w*.5,mid+1,scale,'#f1ca84',type,600);
      for(const side of [-1,1]){
        const x=w*.5+side*scale*5.75,u=w*.5+side*slip.w*.488;
        segment(c,x+side*scale*.88,mid,u,mid,'#da9b58',1.35);
        segment(c,x+side*scale*1.6,mid+4,u,mid+4,'#bc7b45',1);
        star(c,x,mid,scale*.44,'#efb667');
      }
    }
    box(c,0,0,w,h,grad(c,0,0,w,0,'#110d0e36','#30090000','#fee98206','#14090800','#180c1144'));
    speckle(c,19935,w,h,Math.round(w*h*.049));
    damaged(c,p);
    return c.canvas;
  }
  function label(p){
    const {w,h}=p.slip,c=surface(w,h);
    box(c,0,0,w,h,grad(c,0,-1,0,h+2,'#0b2327','#1a4141','#112f31','#102426','#08191b'),'#29190e',1.5);
    box(c,5,6,w-10,h-12,null,gold(c,0,0,w,h),2.3);
    box(c,10,10,w-20,h-20,null,'#f7c176ac',1.1);
    const wide=Math.min(w*.109,h*.61);
    const fine=Math.min(w*.072,h*.41);
    for(let i=0;i<2;i++)embossed(c,'導演'[i],w*(.143+i*.106),h*.517,fine,type);
    for(let i=0;i<3;i++)embossed(c,'高啟明'[i],w*(.49+i*.159),h*.525,wide,brush);
    const u=w*.355;
    poly(c,[u,h*.235,u+h*.031,h*.5,u,h*.765,u-h*.031,h*.5],'#d7a95e');
    for(let side of [1,-1]){
      const x=w*.5+side*(w*.5-30);
      star(c,x,h*.5,8.3,'#dbab6a');
      for(const edge of [.22,.66])segment(c,x,h*edge,x,h*(edge+.12),'#f4c473b4',1);
    }
    const r=random(1579);
    for(let j=0;j<80;j++) {
      const x=r()*w,y=r()*h;
      segment(c,x,y,x+1+r()*6,y-r(),j%2?'#90745169':'#06151463',1);
    }
    speckle(c,1999,w,h,9300);
    threads(c,w,h,r,1780,'#fff8ca16','#100d0926');
    return c.canvas;
  }
  function backing(p){
    const {w,h}=p.slip,c=surface(w,h),r=random(992);
    box(c,0,0,w,h,grad(c,0,0,w,h,'#b68c56','#edd4a1','#d7b97d','#c09561'));
    threads(c,w,h,r,4900,'#fcf0c67c','#73442342');
    for(let i=0;i<18;i++){
      const x=w*.37+w*.61*r(),y=r()*h;
      oval(c,x,y,4+r()*28,2+r()*5,'#b3885877','#ffe4b523',1,-r()*.36);
    }
    return c.canvas;
  }

  // Orthogonal reflection about an angled crease, with the lifted side
  // foreshortened along its normal. The tweezers grip its projected corner.
  function fold(p,f,tilt=0) {
    const {w,h}=p.slip;
    const n=unit((1-f)/.65);
    const slope=Math.max(.06,(.125*(1-n)**3+tilt)*w/h+.132*n);
    const at=w*f+slope*h*.51;
    const ratio=.91-.65*(1-Math.exp(-n*6));
    const a=(1+ratio)/(1+slope*slope);
    function reflect(x,y){
      const d=x+slope*y-at;
      return {x:x-a*d,y:y-a*slope*d};
    }
    return {slope,at,a,ratio,corner:reflect(w,h),n};
  }
  function paper(c,p,t,f,tilt,shine) {
    const {x,y,w,h}=p.slip;
    const {slope:k,at:b,a,ratio,corner,n}=fold(p,f,tilt);
    c.save();c.translate(x,y);
    // The line can cross the right edge when only the corner is curling.
    const start=Math.max(0,(b-w)/k);
    const top=Math.min(w,b),bottom=b-h*k;
    c.save();
    poly(c,[0,0,top,0,top,start,bottom,h,0,h],'#182120');
    c.clip();
    c.drawImage(p.label,0,0,w,h);
    if(shine){
      const x=shine*w;
      box(c,0,0,w,h,grad(c,x-145,h*.5,x+113,0,'#ffdf9300','#efd59221','#fff7de47','#fff8e113','#ffdb9a00'));
    }
    c.restore();
    c.save();
    const end=h-1;
    const yy=(v)=>v+Math.sin(t/177+v*.19)*.6;
    for(let j=0;j<(n>.05?9:4);j++){
      const v=start+(end-start)*(j+.4)/9;
      const u=b-k*v,l=(2+Math.cos(j*2))*4;
      segment(c,u-3,v,u+l,yy(v)+1.3,'#8e592db8',1.6);
      segment(c,u,v,u+l,yy(v),'#ffdf9ac2',1);
    }
    c.restore();
    c.save();
    c.transform(1-a,-a*k,-a*k,1-a*k*k,a*b,a*b*k);
    const wedge=[top,start,w,start,w,h,bottom,h];
    c.shadowOffsetX=-4*D;c.shadowOffsetY=8*D;c.shadowColor='#1a0e0b99';c.shadowBlur=11*D;
    poly(c,wedge,'#ad7e4d','#302218',1.2);
    c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
    c.clip();c.drawImage(p.back,0,0,w,h);
    const span=Math.max(30,w+k*h-b)/(1+k*k);
    box(c,0,0,w,h,grad(c,b,0,b+span,span*k,'#561d0cb3','#92633e4d','#fff3cc8a','#fff3c956','#542c128f'));
    poly(c,wedge,null,'#fff0be',1.9/ratio);
    c.restore();
    segment(c,top,start,bottom,h,'#8b4c27',1.3);
    segment(c,top+1,start,bottom+1,h,'#fff4d2',1.1);
    c.restore();
    return {x:x+corner.x,y:y+corner.y};
  }
  function sidelight(c,p,t,cursor,reduced) {
    const {x,y,w,h}=p.slip;
    const u=x+w*cursor.u,v=y+h*cursor.v,r=p.tall?175:221;
    box(c,0,0,p.w,p.h,halo(c,u,v,r*2.35,'#ffefb942','#ffeea80b','#09060825','#03091351'));
    const glint=reduced?.69:.43+.4*Math.cos(t/450);
    c.save();c.globalAlpha=.5+glint*.5;
    const corner=fold(p,1).corner;
    disk(c,x+corner.x,y+corner.y,46,halo(c,x+corner.x,y+corner.y,46,'#ffdc8480','#ffcc5d30','#fff3b900'));
    gleam(c,x+corner.x,y+corner.y,15+glint*8,'#fff4cf');
    c.restore();
    disk(c,u,v,40,null,'#fffacd64',1.6);
    for(let n=0;n<4;n++){
      const a=n*Math.PI/2;
      segment(c,u+35*Math.cos(a),v+35*Math.sin(a),u+47*Math.cos(a),v+47*Math.sin(a),'#fff8c9cf',2.6);
    }
  }
  function mist(c,p,spot,t,wet,birth,reduced) {
    const v=p.tall?1.02:clamp(p.h/585,.68,1.03);
    const {x,y}=spot;
    const elapsed=t-birth;
    const spraying=birth>0&&elapsed<640&&!reduced;
    const strength=spraying?Math.sin(unit(elapsed/620)*Math.PI):0;
    const push=spraying?strength*9:0;
    c.save();c.translate(x,y);c.scale(v,v);
    const r=random(16939);
    // Raised, amber-coloured gum along the paper edge.
    c.save();c.rotate(.25);
    for(let i=0;i<20;i++){
      const px=(r()-.5)*25,py=(r()-.5)*38;
      oval(c,px,py,3+r()*6,4+r()*6,wet?'#6fbaab55':'#c989268c','#f1c47e93',.7);
    }
    c.restore();
    const n=wet?22:4;
    for(let i=0;i<n;i++){
      const a=r()*TAU,d=r()*27,xx=Math.cos(a)*d,yy=Math.sin(a)*d,k=1.3+r()*3.2;
      disk(c,xx,yy,k,'#8ce7fe34','#eee8afba',.87);
      disk(c,xx-1,yy-1.3,k*.42,'#fffdeaed');
    }
    const pulse=reduced?0:Math.sin(t/374)*3;
    disk(c,0,0,35+pulse,null,'#112324b5',5.5);
    disk(c,0,0,35+pulse,null,'#fbe2a5',2.7);
    if(wet){
      c.beginPath();c.arc(0,0,35+pulse,-Math.PI/2,Math.PI/2);
      paint(c,null,'#a8ffdd',6.5);
    }
    c.save();c.translate(-196,-135);c.rotate(.46);
    // Patinated brass plunger and a pressed-glass bottle.
    const shell='M-17 -10 Q-23 6 -37 10 Q-43 14 -43 30 L-38 79 Q-35 91 -19 93 H20 Q35 92 38 79 L43 30 Q43 16 35 11 Q22 4 16 -10 Z';
    c.shadowColor='#0d110f83';c.shadowBlur=11;c.shadowOffsetY=6;
    const glass=shape(c,shell,grad(c,-43,0,43,0,'#122c2e','#438e91','#1e5252','#194444','#0c2e30','#589695'),'#0b181b',2.7);
    c.shadowColor='transparent';
    c.save();c.clip(glass);
    for(let i=-3;i<=3;i++){
      segment(c,i*10,16,i*9,92,'#96e7df66',3);
      segment(c,i*10+4,15,i*9+4,92,'#061b1a5e',2);
    }
    box(c,-50,49,100,44,'#6cc6c32e');
    shape(c,'M-42 47 Q-24 60 0 48 T42 54',null,'#c2e6c597',2);
    c.restore();
    segment(c,-32,17,-29,71,'#fffadb88',3.5);
    disk(c,0,46,20,gold(c,0,25,0,69),'#312211',2);
    disk(c,0,46,16,'#172c2c','#f2d787',1.4);
    shape(c,'M0 33 Q-8 43 -8 49 A8 8 0 1 0 8 49 Q8 43 0 33 Z','#e9d096');
    box(c,-17,-45,34,39,gold(c,-18,0,19,0),'#492712',2,4);
    for(const a of [-18,-9])box(c,-24,a,48,8,gold(c,-24,0,24,0),'#2d1d15',1.6,2);
    box(c,-7,-71+push,14,28,steel(c,-7,0,7,0),'#130f0c',2,3);
    box(c,-29,-76+push,58,12,gold(c,-25,0,27,0),'#1a150f',1.4,5);
    oval(c,0,-75+push,27,6,gold(c,-25,-77,27,-72),'#483423');
    c.save();c.translate(15,-34);c.rotate(.58);
    box(c,0,-7,75,14,gold(c,0,-8,0,8),'#2a170e',1.7,3);
    for(const a of [9,56,68])box(c,a,-10,9,20,gold(c,0,-11,0,11),'#27130b',1.2,3);
    oval(c,76,0,5,8,'#141612','#edc979',1.6);
    c.restore();c.restore();
    const sx=-128,sy=-93;
    if(spraying){
      c.save();c.globalAlpha=unit(strength*2.3);
      for(let i=0;i<120;i++){
        const f=(r()+elapsed/360)%1;
        const px=mix(sx,(r()-.5)*74,f),py=mix(sy,(r()-.5)*58,f);
        disk(c,px,py,.6+r()*1.8,'#ddf4eeb0');
      }
      c.restore();
    }else{
      c.save();c.setLineDash([2,9]);
      segment(c,sx,sy,-28,-40,'#fff1c7af',2);c.restore();
    }
    c.restore();
  }
  function tweezers(c,p,tip,t,motion,reduced) {
    const k=p.tall?1.05:clamp(p.h/534,.8,1.04);
    c.save();c.translate(tip.x,tip.y);c.scale(k,k);c.rotate(tip.x>p.w*.78?-1.30:-1.17);
    c.shadowColor='#190d0988';c.shadowOffsetY=5;c.shadowBlur=5;
    for(let i of [-1,1]){
      c.save();c.scale(1,i);c.rotate(motion?0:.026);
      const z='M-2 0 Q12 5 24 5 Q130 1 189 0 Q209 1 203 15 Q198 21 178 20 L93 20 Q62 19 22 12 Q2 8 -2 0 Z';
      shape(c,z,steel(c,27,0,27,20),'#122226',1.7);
      c.shadowColor='transparent';
      for(let j=0;j<16;j++)segment(c,78+j*5,7,79+j*5,16,'#0d272aa8',2.3);
      segment(c,32,8,63,10,'#fff7d8a1',1.5);
      c.restore();
    }
    box(c,172,-21,20,42,gold(c,170,-21,189,19),'#392414',2,4);
    disk(c,182,0,6,'#504531','#f4d59b',1.4);
    segment(c,179,-3,185,3,'#a89772',1.6);
    c.restore();
    const offset=reduced?0:Math.sin(t/310)*6;
    const x=tip.x-33+offset,y=tip.y+12;
    c.save();c.translate(x,y);c.scale(k,k);
    c.shadowColor='#100e08b0';c.shadowBlur=8;c.shadowOffsetY=3;
    for(const [a,col] of [[0,'#ffe9b2'],[23,'#fff0b5a1']]){
      poly(c,[-18-a,-17,-39-a,0,-18-a,17],null,'#38220c',9);
      poly(c,[-18-a,-17,-39-a,0,-18-a,17],null,col,4.9);
    }
    c.restore();
  }
  function lens(c,p,x,y,mark) {
    const radius=p.tall?103:clamp(p.h*.196,80,111);
    const zoom=mark?2.14:1.86,src=radius/zoom;
    c.save();
    c.shadowColor='#170f0db3';c.shadowBlur=D*10;c.shadowOffsetY=D*9;
    disk(c,x,y,radius+5,null,'#151111',8);
    c.shadowColor='transparent';
    c.save();
    c.translate(x,y);c.rotate(x>p.w*.69?2.32:.8);
    box(c,radius,-14,131,28,grad(c,0,-15,0,15,'#231311','#975c38','#4d2619','#261415','#7c4a28'),'#1d1310',2.5,11);
    for(let j=0;j<7;j++)segment(c,radius+45+j*9,-13,radius+45+j*9,13,'#110e0c88',2);
    box(c,radius-4,-15,35,30,gold(c,0,-16,0,16),'#1f1811',2,5);
    for(const j of [6,25,111])box(c,radius+j,-17,9,34,gold(c,0,-17,0,17),'#392515',1,2);
    c.restore();
    c.save();
    disk(c,x,y,radius);c.clip();
    c.drawImage(c.canvas,(x-src)*D,(y-src)*D,2*src*D,2*src*D,x-radius,y-radius,radius*2,radius*2);
    disk(c,x,y,radius,halo(c,x,y,radius,'#fff4d60d','#ddffeb0b','#91e4e70f','#1a38385a'));
    c.save();c.translate(x,y);c.scale(radius/100,radius/100);
    shape(c,'M-92 -38 Q-61 -105 17 -94 L-41 -49 L-95 -12 Z','#fff5db52');
    shape(c,'M-55 -92 L53 -91 L17 -71 L-73 -65 Z','#fff6eb24');
    shape(c,'M59 68 Q85 47 88 -1',null,'#fff9ce82',3);
    c.restore();c.restore();
    disk(c,x,y,radius+3,null,'#181911',15);
    disk(c,x,y,radius+3,null,gold(c,x-radius,y-radius,x+radius,y+radius),11.4);
    disk(c,x,y,radius-1,null,'#ffdeadca',1.1);
    disk(c,x,y,radius+8,null,'#f6c67691',1.2);
    gleam(c,x-radius*.72,y-radius*.721,13,'#fffad6');
    c.restore();
  }

  const messages=[
    ['斜光燈','照一照燙金署名，找出翹起的紙角。','移動燈光，點一下有陰影的角落。','查看紙角'],
    ['噴霧瓶','沿著翹角，讓舊膠先吸點水。','按住圈中的膠痕，或在同一處輕點兩下。','噴霧'],
    ['鑷子','夾住翹角，沿箭頭向左掀。','往左拖動紙角，遇到阻力就停。','向左輕拉'],
    ['噴霧瓶','中間還有一處膠痕。','按住新的膠痕，或在圈內輕點兩下。','噴霧'],
    ['鑷子','膠痕鬆開了。繼續向左掀。','把紙邊再往左拉一段。','向左輕拉'],
    ['放大鏡','底下有舊墨跡，找出還能辨認的筆畫。','移動放大鏡，停在殘字上點一下。','辨認墨跡'],
    ['殘字','被蓋住的第一個字，只剩草字頭。','周圍的墨跡已經隨著舊膠剝落。','記下殘字']
  ];
  const lampStops=[[.105,.7],[.30,.69],[.49,.7],[.695,.66],[.94,.738]];
  const lensStops=[[.49,.378],[.665,.53],[.861,.51]];
  const gum=[{u:.928,v:.734},{u:.712,v:.576}];
  const limits=[1,.691,.35];
  const stageType=n=>['light','mist','peel','mist','peel','inspect','record'][n];

  function page(width,height,img) {
    const tall=width<480||width<730&&height>width*.87;
    const w=tall?620:960;
    const h=Math.round(tall?clamp(w*height/width,718,924):clamp(w*height/width,426,653));
    const top=tall?39:31;
    const sx=tall?48:78,sh=Math.round(tall?Math.min(h*.211,174):clamp(h*.25,112,145));
    const sy=Math.round(h-sh-(tall?clamp(h*.124,91,118):clamp(h*.152,64,92)));
    const p={w,h,tall,top,slip:{x:sx,y:sy,w:w-2*sx,h:sh}};
    p.base=board(p,img);p.label=label(p);p.back=backing(p);
    return p;
  }

  window.mountPoster=function mountPoster(id,root,api) {
    const review=api.state.done===true;
    const s=review?{stage:6,progress:0}:api.state;
    if(!Number.isInteger(s.stage)||s.stage<0||s.stage>6)s.stage=0;
    s.progress=s.stage>=1&&s.stage<=4&&s.progress>0&&s.progress<1?+s.progress:0;
    const reduced=document.documentElement.classList.contains('reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const host=document.createElement('section');
    host.className='pt-lab';
    const button=(n,text,aria)=>'<button type="button" data-pt="'+n+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+text+'</button>';
    host.innerHTML='<div class="pt-heading"><b></b><span></span></div>'+
      '<div class="pt-well"><button class="pt-art" type="button" data-pt="art"><canvas aria-hidden="true"></canvas></button></div>'+
      '<div class="pt-note" role="status" aria-live="polite"></div>'+
      '<div class="pt-buttons">'+button('prev','←','向左移動')+button('compare','對照覆貼')+button('action','查看紙角')+
        button('next','→','向右移動')+'<span class="pt-hint"></span></div>';
    root.replaceChildren(host);
    const q=v=>host.querySelector(v),btn=id=>q('[data-pt="'+id+'"]');
    const art=btn('art'),well=q('.pt-well'),can=q('canvas'),c=can.getContext('2d');
    const note=q('.pt-note'),controls=q('.pt-buttons'),triggers=[];
    const panel=root.closest('[role="dialog"]')||root;
    let dead=false,solved=false,compare=false,prior=0,raf=0,p=null,img=null,photo=null;
    let point={u:.1,v:.72},hold=0,birth=0,drag=null,tilt=0;
    let shift=null;
    const sound=k=>{if(!dead&&api.sfx)api.sfx(k);};
    const save=()=>{if(!dead&&!review)api.save();};
    function on(obj,k,fn){
      obj.addEventListener(k,fn);
      triggers.push(()=>obj.removeEventListener(k,fn));
    }
    function inactive(){return dead||solved||host.closest('[inert]');}
    function tell(message,style='') {
      if(note.textContent!==message)note.textContent=message;note.dataset.tone=style;
    }
    function aim(xy){
      point={u:xy[0],v:xy[1]};
    }
    function resetAim() {
      if(s.stage===0)aim(lampStops[0]);
      if(s.stage===5)aim(lensStops[2]);
      if(s.stage===6)aim(lensStops[0]);
    }
    function gumPoint(){return gum[s.stage===1?0:1];}
    function rawEdge() {
      const n=s.stage;
      if(n<2)return 1;
      if(n===2)return mix(limits[0],limits[1],s.progress);
      if(n===3)return limits[1];
      if(n===4)return mix(limits[1],limits[2],s.progress);
      return limits[2];
    }
    function seam(t) {
      if(!shift)return rawEdge();
      const u=unit((t-shift.start)/shift.ms);
      const edge=mix(shift.before,shift.after,smooth(u));
      if(u>=1)shift=null;
      return edge;
    }
    function draw(t=performance.now()) {
      if(!p||dead)return;
      prior=t;
      const {slip:b}=p;
      c.setTransform(D,0,0,D,0,0);c.lineJoin='round';c.lineCap='round';
      c.drawImage(p.base,0,0,p.w,p.h);
      const v=compare?1:seam(t);
      const at=(u,m)=>({x:b.x+u*b.w,y:b.y+m*b.h});
      const tip=paper(c,p,reduced?0:t,v,tilt,s.stage===0?point.u:0);
      if(compare)return;
      if(s.stage===0)sidelight(c,p,t,point,reduced);
      if(s.stage===1||s.stage===3){
        const loc=gumPoint();
        if(!shift)mist(c,p,at(loc.u,loc.v),t,s.progress,birth,reduced);
      }
      if(s.stage===2||s.stage===4)tweezers(c,p,tip,t,!!drag,reduced);
      if(s.stage>=5&&!shift){
        const pos=at(point.u,point.v);lens(c,p,pos.x,pos.y,s.stage===6);
      }
    }
    function layout(force=false) {
      if(dead)return;
      const w=well.clientWidth,h=well.clientHeight;
      if(!w||!h)return;
      if(!p||force||p.frameWidth!==w||p.frameHeight!==h){
        p=page(w,h,img);p.frameWidth=w;p.frameHeight=h;
        can.width=p.w*D;can.height=p.h*D;
        const k=Math.min(w/p.w,h/p.h);
        art.style.width=p.w*k+'px';art.style.height=p.h*k+'px';
      }
      draw();
    }
    function loop(t) {
      if(dead)return;
      const active=shift||drag||s.stage<5;
      if(active&&!document.hidden&&!host.closest('[inert]')){
        const gap=shift||drag||birth&&t-birth<690?15:72;
        if(t-prior>=gap)draw(t);
      }
      raf=requestAnimationFrame(loop);
    }
    function update() {
      const [title,desc,tip,caption]=messages[s.stage];
      const stage=s.stage,done=stage===6,search=stage===0||stage===5;
      host.dataset.stage=stage;host.dataset.tool=stageType(stage);
      q('.pt-heading b').textContent=compare?'燙金署名':title;
      q('.pt-heading span').textContent=compare?'「導演　高啟明」是後貼上的。':desc;
      btn('prev').hidden=btn('next').hidden=!search;
      btn('compare').hidden=!done;
      btn('compare').textContent=compare?'查看殘字':'對照覆貼';
      btn('compare').setAttribute('aria-pressed',String(compare));
      btn('action').hidden=review;btn('action').textContent=caption;
      q('.pt-hint').textContent=done?'':search?'方向鍵移動，空白鍵查看':'也可按空白鍵操作';
      art.disabled=done;
      const printed='《潮汐以南》海報，燙金署名「導演　高啟明」。';
      art.setAttribute('aria-label',printed+(compare?'紙條右下角有一條縫。':title+'。'+desc+tip));
      if(done){
        tell(compare?'一角已經鬆脫，下面還有字。':tip,'win');
      }else if(s.progress&&(stage===1||stage===3))tell('舊膠開始變軟。再噴一下。','yes');
      else if(s.progress&&(stage===2||stage===4))tell('紙邊已拉開一些。再向左掀。','yes');
      else tell(tip);
      draw();
    }
    function finish() {
      if(inactive()||review||s.stage!==6)return;
      solved=true;sound('paper');save();api.solve();
    }
    function change() {
      const fromArt=document.activeElement===art||document.activeElement===panel;
      clearTimeout(hold);hold=0;drag=null;tilt=0;birth=0;
      s.progress=0;s.stage++;resetAim();save();
      if(s.stage===6)sound('clue');else if(s.stage===5)sound('glass');
      else if(s.stage===1||s.stage===3)sound('paper');else sound('tick');
      update();
      if(fromArt&&s.stage===6)btn('action').focus({preventScroll:true});
    }
    function shine() {
      if(point.u>=.822&&point.v>=.4)change();
      else{sound('tick');tell('這裡很平。再看看金字右邊的紙角。');}
    }
    function inspect() {
      if(Math.abs(point.u-.49)<.115&&point.v>.025&&point.v<.797)change();
      else{
        sound('tick');
        if(point.u>.765)tell('這是銀星首映章。往左找原本的署名。');
        else if(point.u>.59)tell('只剩撕起的紙纖維。再往左一點。');
        else tell('看看第一個字還留著什麼筆畫。');
      }
    }
    function mistOne() {
      if(inactive()||(s.stage!==1&&s.stage!==3))return;
      sound('brush');birth=performance.now();s.progress+=.5;
      if(s.progress>=1)change();else{save();update();}
    }
    function peel(n,pressed=false) {
      if(inactive()||s.stage!==2&&s.stage!==4)return;
      const prev=seam(performance.now());
      const next=n>=.89?1:unit(n);
      s.progress=next;
      const to=rawEdge();
      shift=reduced||Math.abs(to-prev)<.008?null:{before:prev,after:to,start:performance.now(),ms:pressed?255:139};
      if(next<1||s.stage===4)sound('paper');
      if(next===1)change();
      else{save();update();}
    }
    function choose() {
      if(inactive())return;
      if(s.stage===0)shine();
      else if(s.stage===1||s.stage===3)mistOne();
      else if(s.stage===2||s.stage===4)peel(s.progress+.5,true);
      else if(s.stage===5)inspect();
      else finish();
    }
    function move(dir) {
      if(inactive())return;
      if(s.stage===2||s.stage===4){
        if(dir<0)peel(s.progress+.5,true);return;
      }
      if(s.stage!==0&&s.stage!==5)return;
      const targets=s.stage===0?lampStops:lensStops;
      let i=0;
      targets.forEach((xy,j)=>{if(Math.abs(xy[0]-point.u)<Math.abs(targets[i][0]-point.u))i=j;});
      i=clamp(i+dir,0,targets.length-1);
      aim(targets[i]);sound('tick');
      const label=s.stage===0?['署名左端','「導演」旁','第一個字','第二個字','右下翹角']:['第一個字','紙纖維','首映章'];
      tell('已移到'+label[i]+'。按「'+messages[s.stage][3]+'」。');
      draw();
    }

    function position(e) {
      const rect=art.getBoundingClientRect();
      const {x,y,w,h}=p.slip;
      const u=((e.clientX-rect.left)*p.w/rect.width-x)/w;
      const v=((e.clientY-rect.top)*p.h/rect.height-y)/h;
      return {u,v};
    }
    function track({u,v}) {
      if(s.stage===0)point={u:clamp(u,-.01,1.02),v:clamp(v,-.08,1.07)};
      if(s.stage===5)point={u:clamp(u,.414,.888),v:clamp(v,.12,.829)};
    }
    function nearGum(z) {
      const spot=gumPoint();return Math.abs(z.u-spot.u)<.176&&Math.abs(z.v-spot.v)<.68;
    }
    function grip(e) {
      if(!p||inactive()||e.button!==0||drag||s.stage>=6)return;
      e.preventDefault();art.focus({preventScroll:true});
      const z=position(e);
      if(z.v<-.79||z.v>1.82||z.u<-.18||z.u>1.18){
        tell(s.stage===5?'用放大鏡看看下方露出的紙面。':'檢查下方的燙金署名。');return;
      }
      shift=null;
      drag={id:e.pointerId,stage:s.stage,from:z,progress:s.progress,delta:0};
      art.setPointerCapture(e.pointerId);
      if(s.stage===1||s.stage===3) {
        if(!nearGum(z)){drag=null;tell('噴霧要對準紙邊的膠痕。');return;}
        const stage=s.stage;
        mistOne();
        if(s.stage===stage)hold=setTimeout(()=>{if(drag&&s.stage===stage)mistOne();},480);
      }else if(s.stage===2||s.stage===4) {
        const f=rawEdge();
        if(z.u<f-.44||z.u>f+.15){
          drag=null;tell('從鑷子的尖端開始，往左掀。');return;
        }
        sound('tick');
      }else track(z);
      draw();
    }
    function glide(e) {
      if(!p||inactive()||s.stage>=6)return;
      if(!drag){
        if(e.pointerType==='touch'||s.stage!==0&&s.stage!==5)return;
        const pos=position(e);
        if(pos.v<-.55||pos.v>1.54)return;
        track(pos);draw();return;
      }
      if(drag.id!==e.pointerId||drag.stage!==s.stage)return;
      const z=position(e);
      if(s.stage===2||s.stage===4){
        drag.delta=Math.max(drag.delta,drag.from.u-z.u);
        s.progress=unit(drag.progress+drag.delta/.312);
        tilt=clamp((z.v-drag.from.v)*.044,-.025,.050);
      }else track(z);
      draw();
    }
    function release(e) {
      if(!drag||drag.id!==e.pointerId)return;
      const d=drag;drag=null;tilt=0;clearTimeout(hold);hold=0;
      if(d.stage!==s.stage)return;
      if(inactive()||e.type!=='pointerup'){
        s.progress=d.stage===2||d.stage===4?d.progress:s.progress;
        draw();return;
      }
      if(s.stage===0||s.stage===5){
        track(position(e));choose();
      }else if(s.stage===2||s.stage===4){
        const end=position(e);
        const delta=Math.max(d.delta,d.from.u-end.u);
        const tap=delta<.035;
        if(tap&&(end.u-d.from.u>.045||Math.abs(end.v-d.from.v)>.32)){
          s.progress=d.progress;tell('紙角要往左掀，沿著箭頭拉就好。');draw();return;
        }
        peel(d.progress+(tap?.5:delta/.312),tap);
      }
    }
    function abortGesture(){
      if(!drag)return;
      if(drag.stage===s.stage&&(s.stage===2||s.stage===4))s.progress=drag.progress;
      drag=null;clearTimeout(hold);hold=0;tilt=0;draw();
    }
    on(art,'pointerdown',grip);
    on(art,'pointermove',glide);
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])on(art,kind,release);
    on(art,'click',e=>{if(!e.detail&&!drag)choose();});
    on(art,'contextmenu',e=>e.preventDefault());
    on(window,'blur',abortGesture);
    on(document,'visibilitychange',()=>{if(document.hidden)abortGesture();});
    on(controls,'click',e=>{
      const key=e.target.closest('button')?.dataset.pt;
      if(inactive()||!key||drag)return;
      e.stopPropagation();
      if(key==='prev')move(-1);
      if(key==='next')move(1);
      if(key==='action')choose();
      if(key==='compare'&&s.stage===6){compare=!compare;sound('paper');update();}
    });
    on(panel,'keydown',e=>{
      if(inactive()||drag||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
      if(!host.contains(e.target)&&e.target!==panel&&e.target!==root)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        if(!e.repeat)move(e.key==='ArrowLeft'?-1:1);
      }else if((e.key===' '||e.key==='Enter')&&!controls.contains(e.target)){
        if(!e.repeat)choose();
      }else return;
      e.preventDefault();e.stopPropagation();
    });
    function loaded(el){
      if(dead||!el?.naturalWidth)return;
      img=el;layout(true);
    }
    if(api.image) {
      if(typeof api.image==='string'){
        photo=new Image();on(photo,'load',()=>loaded(photo));photo.src=api.image;
      }else if(api.image.naturalWidth)img=api.image;
      else if(api.image.addEventListener)on(api.image,'load',()=>loaded(api.image));
    }
    resetAim();update();layout();
    const observer=new ResizeObserver(()=>layout());observer.observe(well);
    if(!reduced)raf=requestAnimationFrame(loop);
    return function cleanup() {
      if(dead)return;dead=true;abortGesture();
      cancelAnimationFrame(raf);clearTimeout(hold);observer.disconnect();
      triggers.splice(0).reverse().forEach(fn=>fn());host.remove();img=photo=p=null;
    };
  };
})();

