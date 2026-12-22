// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* Rain behind the curtain • make light pass through the last reel */
(() => {
  'use strict';
  const TAU=2*Math.PI,D=2,W=960,H=540;
  const serif='"Songti TC","Noto Serif TC","PMingLiU",serif';
  const brush='"Kaiti TC","BiauKai","DFKai-SB","Songti TC",serif';
  const mono='ui-monospace,"SFMono-Regular",monospace';
  const gold='#efcd8a',ivory='#fff3ce';
  const feed=[338,127],take=[322,391],crank=[772,393];
  const stops=[[535,127],[565,251],[535,375],take];
  const names=['上導輪','片門','下導輪','收片輪'];
  const target={width:8,focus:4};
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const rand=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
  const format=n=>String(n).padStart(2,'0');
  function surface(w,h,d=D) {
    const el=document.createElement('canvas');el.width=Math.round(w*d);el.height=Math.round(h*d);
    const c=el.getContext('2d'); c.scale(d,d);return c;
  }
  function gradient(g,colors) {
    colors.forEach((v,k)=>g.addColorStop(k/(colors.length-1),v));return g;
  }
  const lg=(c,x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors);
  const rg=(c,x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  const brass=(c,x,y,u,v)=>lg(c,x,y,u,v,'#422c1a','#bb8547','#fff0b0','#cd9c58','#60442a','#c0955d','#674822');
  const steel=(c,x,y,u,v)=>lg(c,x,y,u,v,'#263339','#8b9a92','#f5e8ca','#6d7d76','#29373b','#918870','#233234');
  function pic(c,p,x=0,y=0,w=p.canvas.width/D,h=p.canvas.height/D) {
    c.drawImage(p.canvas,x,y,w,h);
  }
  function paint(c,f,s,l=1){
    if(f){c.fillStyle=f;c.fill();}
    if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke();}
  }
  function disk(c,x,y,r,f,s,l) {
    c.beginPath();c.arc(x,y,r,0,TAU);paint(c,f,s,l);
  }
  function oval(c,x,y,w,h,angle,f,s,l) {
    c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);paint(c,f,s,l);
  }
  function rect(c,x,y,w,h,f,s,l){
    c.beginPath();c.rect(x,y,w,h);paint(c,f,s,l);
  }
  function shape(c,coords,f,s,l,close=true){
    c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(close)c.closePath();paint(c,f,s,l);
  }
  const line=(c,p,s,l)=>shape(c,p,null,s,l,false);
  function plaque(c,x,y,w,h,r,f,s,l) {
    shape(c,[x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],f,s,l);
  }
  function text(c,str,x,y,px,color=ivory,font=serif,weight=500) {
    c.font=weight+' '+px+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  function star(c,x,y,r,color=gold) {
    const pt=[];
    for(let i=0;i<10;i++) {
      const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;
      pt.push(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    shape(c,pt,color);
  }
  function metalScrew(c,x,y,r=5,a=.5) {
    disk(c,x,y,r+2,'#0b1213','#b6a37199',1);
    disk(c,x,y,r,steel(c,x-r,y-r,x+r,y+r));
    const dx=Math.cos(a)*r*.82,dy=Math.sin(a)*r*.82;
    line(c,[x-dx,y-dy,x+dx,y+dy],'#181a15',r*.42);
  }
  function noise(c,n=14000,w=W,h=H,k=18) {
    const r=rand(k);
    for(let i=0;i<n;i++) {
      c.fillStyle=r()>.48?'#f6e8c319':'#070c141f'; c.fillRect(r()*w,r()*h,.42+r()*1.25,.43+r());
    }
  }

  function boothArt() {
    const b=surface(W,824),r=rand(1908);
    rect(b,0,0,W,824,rg(b,640,160,790,'#364e4c','#142427','#070e15','#040809'));
    for(let i=0;i<24;i++) {
      const x=i*43;
      rect(b,x,0,43,H,lg(b,x,0,x+43,0,'#04121944','#60797213','#03101629'));
      line(b,[x,0,x,H],'#090e1070',.8);
    }
    // Light from the projection window falls just across the lens barrel.
    plaque(b,852,103,186,244,10,'#0c1212','#665036',4);
    rect(b,868,120,185,212,lg(b,887,133,918,307,'#08151e','#4a4641','#312422','#070e16'),'#806042',2);
    for(let i=0;i<42;i++){
      const x=875+r()*93,y=147+r()*157,rad=r()*7+2;
      disk(b,x,y,rad,r()>.6?'#d4a55746':'#c0553629');
      disk(b,x,y,rad*3,rg(b,x,y,rad*3,'#e88d4726','#d7973300'));
    }
    rect(b,854,322,106,16,lg(b,0,322,0,338,'#4a3d31','#060b0b'));
    rect(b,0,0,W,535,rg(b,718,-56,690,'#db9f6841','#9f76351c','#0f101900'));
    for(let i=0;i<110;i++) {
      const x=80+r()*840,y=r()*435;
      disk(b,x,y,.35+r()*1.25,'#ffe7b782');
    }
    // Walnut shelf
    rect(b,0,447,W,377,lg(b,0,447,0,824,'#231912','#6b452d','#36241b','#170f0c','#543923','#271912','#121514'));
    for(let j=0;j<1400;j++) {
      const x=r()*960,y=447+r()*376;
      line(b,[x,y,x+44+r()*260,y-3+r()*5],r()>.65?'#ecb46b1d':'#0e0c0b2a',r()*1.25);
    }
    rect(b,0,513,W,17,lg(b,0,513,0,530,'#5c3824','#8a643d','#312019','#0e1012'));
    oval(b,539,494,352,39,0,'#090907ba');
    // Cast-iron feet, rails and armature
    plaque(b,317,431,445,81,17,lg(b,0,431,0,507,'#40524a','#21312e','#0d1417'),'#0a1112',5);
    plaque(b,297,479,488,35,9,steel(b,0,474,0,515),'#0d1515',3);
    plaque(b,301,486,480,21,5,'#09191b','#d1b484',1.3);
    for(let x of [329,746]) {
      plaque(b,x-29,504,58,17,4,'#0b1112','#63472b',1.2);
      metalScrew(b,x,496,4);
    }
    const enamel=lg(b,340,113,629,471,'#668178','#3c594e','#314846','#142a2c','#122224','#081516');
    shape(b,[321,144,353,106,527,317,485,350],enamel,'#081314',6);
    line(b,[347,135,503,320],'#efdfbc55',2);
    shape(b,[420,166,479,101,578,93,608,140,610,179,672,179,714,229,718,348,761,359,766,426,720,465,399,465,346,422,331,212,362,172],enamel,'#061012',6);
    line(b,[461,125,481,103,577,95,608,142,608,181,669,181,714,231],'#d3c18f9e',2);
    plaque(b,359,182,297,250,20,'#203b39','#9d936e',2);
    plaque(b,367,190,281,234,17,lg(b,364,190,610,411,'#112323','#324944','#08181a'),'#091617',3);
    // Ventilated lamphouse
    plaque(b,278,169,222,158,23,lg(b,0,166,0,333,'#6f7e6b','#3d534c','#243a37','#0c1a1b'),'#071113',4);
    plaque(b,286,177,206,142,17,null,'#c5b8868c',1.8);
    for(let i=0;i<8;i++) {
      const x=312+i*21;
      plaque(b,x,193,11,55,5,'#081111','#667566',1.1);
      line(b,[x+2,200,x+2,241],'#020707',2);
    }
    plaque(b,317,259,143,44,8,brass(b,318,258,443,291),'#151715',2);
    plaque(b,321,263,135,36,6,'#172a28','#271914',1.3);
    text(b,'銀　星',389,282,22,gold,serif,700);
    for(let x of [331,446])star(b,x,282,6);
    for(let x of [298,479])for(let y of [193,302])metalScrew(b,x,y,4,r()*3);
    // Focus assembly
    plaque(b,612,178,71,151,12,enamel,'#071316',4);
    for(let x of [625,669])for(let y of [192,314])metalScrew(b,x,y,4,r()*3);
    function barrel(x,w,y,h,color,teeth=false) {
      oval(b,x,250,10,h,0,'#162025','#645a48',1.5);
      rect(b,x,y,w,h*2,color,'#0b1010',1.6);
      if(teeth) {
        for(let u=x+3;u<x+w-2;u+=5) {
          line(b,[u,y+3,u,y+2*h-3],'#0b100f94',2.5);
          line(b,[u+1.3,y+4,u+1.3,y+2*h-4],'#fff2be4d',.9);
        }
      }
      oval(b,x+w,250,9,h,0,'#1b2b2c','#95754a',2);
    }
    barrel(650,51,191,59,steel(b,0,191,0,309));
    barrel(689,73,207,43,brass(b,0,205,0,294));
    barrel(685,27,196,54,lg(b,0,196,0,305,'#0d1513','#8f8c71','#484c41','#101b19','#172728'),true);
    barrel(745,32,201,49,brass(b,0,201,0,299),true);
    barrel(774,60,210,40,lg(b,0,210,0,290,'#0d1616','#627069','#223434','#0a1113','#293633'));
    barrel(822,17,205,45,steel(b,0,205,0,295));
    oval(b,843,250,9,40,0,lg(b,839,212,841,288,'#78a6a3','#163d44','#26312a','#0d151a'),'#091212',2);
    oval(b,844,236,4,15,0,'#9fc9be5b');
    for(let j=0;j<6;j++)line(b,[715+j*4,221,715+j*4,225+(j%3===0?7:3)],'#241b13',1.5);
    // Threading gate, flywheel and handle bracket
    plaque(b,498,92,81,337,20,lg(b,516,111,577,412,'#41544a','#192f2e','#0d1d1c'),'#0b1719',3);
    plaque(b,532,166,67,166,9,steel(b,534,171,597,311),'#0a1010',2);
    rect(b,546,169,38,162,'#0e1a1a','#342721',2);
    rect(b,552,171,26,160,'#5b5444');
    for(let y of [183,314]) {
      metalScrew(b,540,y,4,1);metalScrew(b,590,y,4,2);
    }
    plaque(b,602,215,31,69,6,brass(b,604,218,632,286),'#090f11',2);
    rect(b,609,225,15,48,'#12211f','#5a4332',1.5);
    plaque(b,402,330,91,107,15,'#223b39','#987c4a91',2);
    for(let y of [347,361,375])plaque(b,418,y,61,6,3,'#081516','#627060');
    plaque(b,650,322,142,131,16,enamel,'#0e1919',5);
    for(let x of [666,700]) {
      metalScrew(b,x,338,4,r()*3);
      metalScrew(b,x,438,4,r()*3);
    }
    for(let y of [363,394]){
      disk(b,676,y,11,'#121a19','#a59b75',1.4);
      disk(b,676,y,7,rg(b,674,y-2,12,'#ebac77','#623631','#271a19'));
    }
    disk(b,crank[0],crank[1],78,'#0d1615','#655139',2);
    disk(b,crank[0],crank[1],72,'#192727',steel(b,710,335,830,451),4);
    for(let j=0;j<50;j++) {
      const a=j*TAU/50;
      line(b,[772+65*Math.cos(a),393+65*Math.sin(a),772+70*Math.cos(a),393+70*Math.sin(a)],'#b79a6e',1.4);
    }
    // Feed spindle
    disk(b,...feed,61,'#101a1b','#786b4e',3);
    disk(b,...feed,54,steel(b,296,88,372,167),'#081214',4);
    disk(b,...feed,43,'#1b302f','#29312d',2);
    for(let j=0;j<5;j++){
      const a=j*TAU/5; metalScrew(b,feed[0]+34*Math.cos(a),feed[1]+34*Math.sin(a),4,a);
    }
    disk(b,...feed,24,brass(b,319,101,356,143),'#0d1314',3);
    plaque(b,324,113,28,28,4,steel(b,325,115,349,140),'#272520',2);
    noise(b,21000,W,824,19);
    rect(b,0,0,W,H,rg(b,498,221,588,'#04151b00','#060b1300','#03090c5f','#020709bd'));
    return b;
  }

  function reelArt(full) {
    const b=surface(240,240),r=rand(full?98:49);
    b.translate(120,120);
    const outside=full?110:101;
    const metal=full?lg(b,-74,-93,80,78,'#947d60','#ece0bd','#fff5d4','#c3b493','#f0e6cf','#8c7e65'):steel(b,-61,-91,87,70);
    disk(b,0,0,outside,'#121c1b','#0f110f',3);
    disk(b,0,0,outside-2,metal,'#e8d8af95',2);
    disk(b,0,0,outside-7,null,'#3b302349',2);
    disk(b,0,0,outside-10,null,full?'#fff7d9':'#c3d5be',1.4);
    disk(b,0,0,outside-12,null,'#6f6049a4',1.2);
    const n=full?3:5,rad=full?31.6:26;
    for(let i=0;i<n;i++) {
      const a=TAU*i/n-Math.PI*.5;
      const x=Math.cos(a)*60,y=Math.sin(a)*60;
      disk(b,x,y,rad+2.5,full?'#8c765e':'#363a32','#f8e6bdd1',1.3);
      if(full) {
        disk(b,x,y,rad,'#140e0b','#5a4b35');
        b.save();b.clip();
        for(let j=0;j<52;j++)disk(b,0,0,23+j*1.32,null,j%4?'#69432c96':'#a689546b',.77);
        rect(b,x-rad,y-rad,2*rad,2*rad,lg(b,x-rad,y-rad,x+rad,y+rad,'#110b062f','#dd9e502a','#12090662'));
        b.restore();
      } else {
        b.save(); b.globalCompositeOperation='destination-out';disk(b,x,y,rad,'#000');b.restore();
      }
    }
    for(let i=0;i<55;i++) {
      const a=TAU*r(),d=30+62*r();
      line(b,[d*Math.cos(a),d*Math.sin(a),(d+8*r())*Math.cos(a+.05),(d+9*r())*Math.sin(a+.05)],full?'#4a2f2320':'#fffce530',.9);
    }
    disk(b,0,0,26,brass(b,-19,-21,19,20),'#211e18',2);
    disk(b,0,0,19,'#263532','#57412a',1.3);
    if(full)plaque(b,-11,-11,22,22,4,'#101918','#e6cd94',2);
    else metalScrew(b,0,0,12,1.1);
    return b;
  }
  function placeReel(c,src,[x,y],angle,lift=0) {
    c.save();c.translate(x,y);c.rotate(angle);
    c.scale(1+lift*.048,1+lift*.048);
    pic(c,src,-120,-120,240,240);c.restore();
  }
  function roller(c,cx,cy,a) {
    c.save();c.translate(cx,cy);c.rotate(a);
    disk(c,0,0,35,'#102020','#2b332b',2);
    for(let k=0;k<22;k++){
      c.rotate(TAU/22); rect(c,-2.8,-34,5.6,10,'#b59a6b');
    }
    disk(c,0,0,29,brass(c,-26,-23,20,27),'#211e17',2.4);
    disk(c,0,0,22,'#203130','#6b5536',2);
    for(let i=0;i<6;i++) {
      const a=i*TAU/6;disk(c,14*Math.cos(a),14*Math.sin(a),3.7,'#081113','#947b4c',1);
    }
    metalScrew(c,0,0,7,.3);c.restore();
  }
  function handle(c,a) {
    c.save();c.translate(...crank);c.rotate(a);
    disk(c,0,0,56,steel(c,-44,-35,47,41),'#0b1110',3);
    disk(c,0,0,47,'#182a29','#837957',2);
    for(let k=0;k<6;k++) {
      c.rotate(TAU/6);
      plaque(c,-6,8,12,40,4,steel(c,-6,12,6,33),'#0c1312',1.5);
    }
    disk(c,0,0,19,brass(c,-11,-12,9,14),'#2f2115',2);
    plaque(c,-9,-11,87,22,8,brass(c,0,-14,0,12),'#161a15',2);
    metalScrew(c,0,0,7,1.2);
    disk(c,65,0,18,'#121915','#8d764a',2);
    disk(c,65,0,14,rg(c,60,-5,19,'#eea866','#a64b2c','#391a17'),'#4f241a',2);
    c.restore();
  }

  function route() {
    const samples=[[363,45]];
    const cut=[];
    function arc(x,y,r,from,to) {
      for(let i=0;i<=18;i++) {
        const a=from+(to-from)*i/18;
        samples.push([x+r*Math.cos(a),y+r*Math.sin(a)]);
      }
    }
    samples.push([462,74]);cut.push(samples.length);
    arc(535,127,30,-1.29,0);samples.push([565,163]);cut.push(samples.length);
    samples.push([565,290]);cut.push(samples.length);
    arc(535,375,30,0,1.52);samples.push([492,408]);cut.push(samples.length);
    arc(322,391,27,1.52,3.45);cut.push(samples.length);
    return {samples,cut};
  }
  const thread=route();
  function ribbon(c,points,offset) {
    const p=points.flat();
    c.lineJoin='round';
    line(c,p,'#20150c',21); line(c,p,'#ac8252',18);line(c,p,'#331e13',16);
    c.save();c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.setLineDash([2.9,4.1]);c.lineDashOffset=-offset;
    c.strokeStyle='#f8d58c';c.lineWidth=13;c.stroke();
    c.setLineDash([]);c.lineWidth=8.5;c.strokeStyle='#362117';c.stroke();
    c.setLineDash([12,3]);c.lineWidth=6.5;c.lineDashOffset=-offset;
    c.strokeStyle='#905432';c.stroke();c.restore();
  }
  function marker(c,[x,y],r,time,ok=false) {
    const alpha=.53+.23*Math.sin(time*.004);
    c.save();
    c.globalAlpha=alpha;
    disk(c,x,y,r+24,rg(c,x,y,r+24,'#f9c47300','#ffd29426','#ffd2848e','#f8c76900'));
    c.globalAlpha=1;
    disk(c,x,y,r,null,'#201f177e',5);
    c.setLineDash([9,7]);c.lineDashOffset=-time*.021;
    disk(c,x,y,r,null,ok?'#a4f8db':'#ffe4a6',3.6);
    c.restore();
  }
  function emblem(c,x,y,str,width=133) {
    plaque(c,x-width/2,y-19,width,38,8,'#0d1b1ae8','#d1a760',1.7);
    text(c,str,x,y+1,20,gold,serif,600);
  }
  function trayArt(c,[x,y],portrait) {
    if(portrait) {
      plaque(c,210,541,627,272,26,'#151b18','#936e42',2);
      plaque(c,219,550,609,254,22,'#172320','#444e3d',1.4);
      for(let x0 of [239,807])for(let y0 of [568,785])metalScrew(c,x0,y0,5);
      for(let i=0;i<3;i++) {
        line(c,[262,660+i*10,385,660+i*10],'#987544',1.8);
        line(c,[662,660+i*10,785,660+i*10],'#987544',1.8);
      }
      star(c,311,623,19);star(c,737,623,19);
    }
    disk(c,x,y,118,'#08131991','#937347',2);
    disk(c,x,y,112,'#0e1716','#635238',1);
    disk(c,x,y,72,null,'#af905874',2);
    disk(c,x,y,29,'#060c0e','#483924',3);
    if(!portrait) {
      emblem(c,x,y+151,'第 七 卷',144);
      line(c,[x-83,y+183,x+83,y+183],'#ae8857',1);
    } else {
      for(let i=0;i<3;i++)text(c,'第七卷'[i],739,680+i*29,24,gold,serif,600);
    }
  }
  function threadPlate(c,passed,portrait) {
    c.save();
    if(portrait)c.translate(206,568);else c.translate(23,127);
    const w=portrait?636:186,h=portrait?212:302;
    plaque(c,0,0,w,h,18,'#101e1b','#956f44',2);
    plaque(c,7,7,w-14,h-14,12,null,'#735c39',1);
    for(let x of [17,w-17])for(let y of [18,h-18])metalScrew(c,x,y,3.1);
    text(c,'穿　片',w/2,36,23,gold,serif,700);
    line(c,[26,60,w-26,60],'#86663e',1.4);
    if(portrait)line(c,[90,105,w-90,105],'#6a5637',2);
    else line(c,[41,100,41,253],'#6a5637',2);
    for(let i=0;i<4;i++) {
      const x=portrait?90+i*152:41,y=portrait?105:100+i*50;
      const current=i===passed,done=i<passed;
      disk(c,x,y,19,current?gold:'#15211e',done?'#7cc5ad':'#bda270',1.7);
      if(done)line(c,[x-8,y,x-1,y+7,x+9,y-6],'#a5e4c7',3.6);
      else text(c,i+1,x,y+1,21,current?'#302413':'#a69d7a',mono,600);
      text(c,names[i],portrait?x:x+74,portrait?160:y+1,portrait?26:22,current?'#ffdf99':done?'#abd3c2':'#b1a693',serif,600);
    }
    c.restore();
  }
  function machine(c,art,s,view,t,active) {
    const {base,white,empty}=art;
    const {tall,offsetX,home}=view;
    const {lift,filmPoint,speed,light,revs}=active;
    const loaded=s.phase>=1,used=s.phase>=2;
    c.save();c.translate(-offsetX,0);
    pic(c,base);
    if(!loaded)trayArt(c,home,tall);else threadPlate(c,s.passed,tall);
    roller(c,535,127,revs*2.45);
    roller(c,535,375,revs*2.45);
    handle(c,-.51+revs*.62+s.turn);
    placeReel(c,empty,take,revs*2.3);
    if(loaded) {
      c.save(); c.lineCap='round'; c.lineJoin='round';
      c.setLineDash([4,8]); line(c,thread.samples.flat(),'#f9df996b',3.1);c.setLineDash([]); c.restore();
      const pts=thread.samples.slice(0,thread.cut[s.passed]);
      if(!used&&filmPoint&&distance(pts.at(-1),filmPoint)>7)pts.push(filmPoint);
      ribbon(c,pts,revs*77);
      if(!used) {
        const [x,y]=pts.at(-1);
        disk(c,x,y,16,'#912e20','#ffe4ac',2.2);
        for(let a of [-5,0,5])line(c,[x+a,y-6,x+a,y+6],'#f0cb96',1.5);
      }
      // A polished pressure plate leaves the film visible at the aperture.
      for(let y of [205,280]){
        plaque(c,544,y,42,18,5,steel(c,543,y,580,y+12),'#23251d',1.5);
        metalScrew(c,550,y+9,3.3);metalScrew(c,580,y+9,3.3);
      }
      if(!used) {
        const p=stops[s.passed], radius=[44,39,44,46][s.passed];
        marker(c,p,radius,t);
        const dx=s.passed===3?0:s.passed===1?-77:91;
        const dy=s.passed===3?62:0;
        if(s.passed===1){
          line(c,[p[0]-57,p[1],p[0]-44,p[1]],gold,2.5);
        }
        disk(c,p[0]+dx,p[1]+dy,20,'#efcc8a','#442810',2);
        text(c,s.passed+1,p[0]+dx,p[1]+dy+1,23,'#231e15',mono,700);
      }
      placeReel(c,white,feed,revs*.75);
      metalScrew(c,...feed,10,revs*.75);
    } else {
      marker(c,feed,lift?106:72,t,!!lift);
      if(!lift) {
        c.save();c.translate(...home);c.rotate(tall?4.08:-.58);
        const x=143;
        shape(c,[x,-8,x+18,0,x,8],gold);line(c,[x-15,0,x,0],gold,2.5);c.restore();
        emblem(c,338,28,'供片軸',112);
      }
      const point=lift||home;
      disk(c,point[0]+4,point[1]+9,112,'#060b0c5f');
      placeReel(c,white,point,lift ? .115 : -.08,lift?1:0);
    }
    if(used) {
      if(!light&&!speed)marker(c,crank,85,t);
      c.beginPath();c.arc(...crank,80,-.51,-.51+s.turn);
      c.strokeStyle='#ffdb87';c.lineWidth=6;c.stroke();
      const x=676,y=363;
      disk(c,x,y,30,rg(c,x,y,30,'#b7f7b2ad','#79cd9d46','#80c09400'));
      disk(c,x,y,7,'#bdffaf','#5a7a50',1);
      if(!speed&&!light) {
        const a=-.51+s.turn+1.05;
        c.save();c.translate(...crank);c.rotate(a);
        shape(c,[77,-8,86,9,95,-8],gold);c.restore();
      }
    }
    if(light>0) {
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=light;
      shape(c,[843,222,995,147,995,354,843,278],lg(c,844,251,992,251,'#fff3c8ee','#ffd997a1','#e5b25849'));
      disk(c,844,249,148,rg(c,844,249,148,'#fffada','#ffbb6d7d','#de9d5027','#f8ae5100'));
      oval(c,844,250,9,38,0,'#ffffee');
      for(let i=0;i<8;i++)plaque(c,312+21*i,193,11,55,5,'#f7b34d91');
      rect(c,0,0,W,824,'#ffba560c');c.restore();
    }
    c.restore();
  }

  /* An original silver-print end card. The live image and optical marks share a gate. */
  const fw=744,fh=412,gx=108,gy=48;
  function velvet(c,xCenter,invert) {
    const r=rand(invert?991:1928);
    c.save();c.translate(xCenter,0);if(invert)c.scale(-1,1);
    c.beginPath();c.moveTo(-33,-55);c.lineTo(176,-55);c.bezierCurveTo(141,61,66,151,65,239);
    c.quadraticCurveTo(45,371,110,520);c.lineTo(-45,520);c.closePath();
    c.fillStyle='#4c161a';c.fill();c.save();c.clip();
    for(let i=-2;i<10;i++) {
      c.beginPath();c.moveTo(i*21,-16);c.bezierCurveTo(i*14+5,71,i*8,180,i*7,242);
      c.quadraticCurveTo(i*4,360,13*i,532);c.lineTo(13*i+28,532);
      c.quadraticCurveTo(i*4+14,360,i*7+13,242);c.bezierCurveTo(i*8+14,180,i*14+26,71,i*21+36,-16);c.closePath();
      c.fillStyle=lg(c,i*21,-10,i*7+9,260,'#1c080f','#6c191e','#371017','#842124','#310e12');c.fill();
      c.strokeStyle='#ce693739';c.lineWidth=.5+r()*1.7;c.stroke();
    }
    for(let i=0;i<3;i++) {
      c.beginPath();c.moveTo(168-i*5,-55);c.bezierCurveTo(131-i*5,61,57-i*5,151,56-i*5,239);
      c.quadraticCurveTo(36-i*5,371,101-i*5,520);c.strokeStyle=i?'#ae6d3f':'#f2b16a';c.lineWidth=i?1.6:2.6;c.stroke();
    }
    rect(c,-30,-20,222,539,lg(c,0,0,102,0,'#160c15a1','#82201619','#300e102f'));
    c.restore();
    for(let j=0;j<5;j++) {
      c.beginPath();c.moveTo(-10,226+5*j);c.quadraticCurveTo(34,255+5*j,75,240+5*j);
      c.strokeStyle=j%2?'#663f23':'#c79453';c.lineWidth=5;c.stroke();
    }
    line(c,[63,256,72,297,88,322],'#c99555',3);
    shape(c,[86,312,96,340,80,345,79,319],'#c49755');
    c.restore();
  }
  function auditoriumArt(tall) {
    const shift=tall?342:0,h=H+2*shift;
    const c=surface(W,h),r=rand(524);
    c.translate(0,shift);
    rect(c,0,-shift,W,h,rg(c,481,214,620,'#723226','#22171a','#100f13','#050a0e'));
    // Carved proscenium
    for(let i=0;i<6;i++) {
      c.beginPath();c.moveTo(20,i*7+14);c.quadraticCurveTo(480,-211+i*6,940,14+i*7);
      c.strokeStyle=i%2?'#a77642':'#4c2c24';c.lineWidth=i%2?2:6;c.stroke();
    }
    for(let k=0;k<12;k++){
      c.beginPath();c.moveTo(k*90-85,-shift-25);
      c.bezierCurveTo(k*90-65,9,k*90+37,32,k*90+45,-shift-20);
      c.closePath();c.fillStyle=lg(c,0,-shift-25,0,6,'#1e1018','#5c191e','#260d13');c.fill();
      c.strokeStyle='#9b673e';c.lineWidth=2.4;c.stroke();
    }
    if(tall) {
      // The house lights fade into the scalloped dome over the proscenium.
      for(let j=0;j<6;j++) {
        c.beginPath();c.moveTo(0,-46-j*14);c.quadraticCurveTo(480,-458+j*12,960,-46-j*14);
        c.lineWidth=j%2?3:6;c.strokeStyle=j%2?'#97653e':'#442425';c.stroke();
      }
      for(let i=0;i<28;i++) {
        const x=25+33.7*i;
        const y=-236+181*Math.pow((x-480)/480,2);
        disk(c,x,y,5,'#f8daa0');
        disk(c,x,y,19,rg(c,x,y,19,'#ffcd807d','#e4844200'));
      }
      for(let i=0;i<17;i++) {
        const theta=.23+i*(Math.PI-.46)/16;
        line(c,[480,-47,480+111*Math.cos(theta),-47-118*Math.sin(theta)],'#ca9756b0',2.1);
      }
      for(let side of [-1,1])for(let j=0;j<3;j++) {
        line(c,[480+side*92,-65+j*10,480+side*147,-95+j*10,480+side*278,-95+j*10,480+side*332,-57+j*10],'#c99864',2);
      }
      for(let side of [-1,1])for(let j=0;j<4;j++) {
        line(c,[480,-85+13*j,480+side*104,-28+j*9,480+side*298,-28+j*9,480+side*398,8+j*9],'#b88c57',1.8);
      }
      disk(c,480,-35,43,'#22171a','#aa7444',2.8);
      disk(c,480,-35,36,'#142328','#98764b',1.7);star(c,480,-35,29,gold);
    }
    plaque(c,91,28,778,453,11,'#090d10','#724934',6);
    plaque(c,99,36,762,435,7,null,'#bea47677',2);
    rect(c,gx-1,gy-1,fw+2,fh+2,'#080f13');
    for(let j=0;j<5;j++)rect(c,8,467+9*j,944,9,lg(c,0,467+9*j,0,476+9*j,'#785036','#2b1a16','#160f12'));
    velvet(c,0,false);velvet(c,960,true);
    rect(c,0,-shift,W,h,rg(c,473,250,602,'#f0e4ce00','#e3d4bf00','#13101a42','#0c0c1298'));
    for(let layer=0;layer<(tall?13:3);layer++){
      const w=58+layer*8;
      for(let i=-1;i<23;i++) {
        const x=i*w+(layer%2?12:41),y=494+layer*32+Math.pow((x-480)/480,2)*21+r()*6;
        const fc=lg(c,0,y,0,y+41,layer?'#32191d':'#55252a','#1a1114','#090e13');
        c.beginPath();c.moveTo(x,y+52);c.lineTo(x+3,y+9);c.quadraticCurveTo(x+6,y-4,x+w/2,y);
        c.quadraticCurveTo(x+w-6,y-3,x+w-4,y+9);c.lineTo(x+w,y+52);
        paint(c,fc,layer?'#6141399b':'#9e69548c',1.4);
      }
    }
    if(tall) {
      shape(c,[457,515,503,515,651,902,309,902],lg(c,0,514,0,900,'#251516','#36181a','#0a0c14'));
      for(let k=0;k<14;k++) {
        const y=530+k*28,dx=23+(y-515)*.382;
        line(c,[480-dx,y,480+dx,y],'#080b13',4);
        for(let side of [-1,1]) {
          const x=480+dx*side;
          line(c,[x-side*13,y,x,y],'#d4a969',2);
          disk(c,x,y,12,rg(c,x,y,12,'#ffb76d77','#e8894900'));
        }
      }
      rect(c,0,-shift,W,h,lg(c,0,-shift,0,H+shift,'#05090ef6','#08111b00','#08111b00','#08111b00','#05090ef7'));
    }
    c.translate(0,-shift);noise(c,13500,W,h);
    return c;
  }
  function endCard() {
    const c=surface(fw,fh),r=rand(246), horizon=259;
    rect(c,0,0,fw,fh,lg(c,0,0,0,fh,'#0c171d','#344348','#929182','#d7c8a3','#506068'));
    // Silver nitrate sky
    for(let i=0;i<210;i++){
      const x=r()*fw,y=r()*230,w=35+r()*172;
      oval(c,x,y,w,2+r()*18,-.04,rg(c,x,y,w,'#d8d4c406','#d0d1c003','#d5e0d000'));
    }
    for(let i=0;i<195;i++) {
      const x=r()*fw,y=r()*143;
      disk(c,x,y,r()*.85,'#fff5d5ab');
    }
    const sun=[631,112];
    disk(c,...sun,101,rg(c,...sun,101,'#ffefbec9','#ffeed44a','#fff0d900'));
    disk(c,...sun,31,'#fff2cc');
    for(let i=0;i<29;i++) {
      const x=486+r()*252,y=103+r()*27;
      line(c,[x,y,x+39+r()*94,y-2-r()*5],'#68717122',1+r()*2);
    }
    // Coastline in folded layers
    for(let j=0;j<4;j++) {
      const points=[0,horizon+4];
      for(let x=0;x<=fw+3;x+=3){
        const v=(x+58*j)*.016,fall=Math.pow(Math.abs(x-374)/374,1.45);
        const y=horizon-(8-j*2+fall*(76-14*j+17*Math.sin(v)+9*Math.sin(v*1.4)+6*Math.cos(v*3.9)))-r()*3;
        points.push(x,y);
      }
      points.push(fw,horizon+4);shape(c,points,['#717671','#626c68','#495859','#35494a'][j]);
    }
    rect(c,0,horizon,fw,fh-horizon,lg(c,0,horizon,0,fh,'#879084','#677979','#344d52','#162d36'));
    for(let i=0;i<2450;i++) {
      const t=r(),x=r()*fw,y=horizon+t*(fh-horizon),w=(3+r()*28)*(.4+t);
      line(c,[x,y,x+w,y+r()*1.6],r()>.5?'#d8d8bd49':'#172b324b',.36+r()*1.5);
    }
    for(let i=0;i<364;i++){
      const t=r(),y=horizon+145*t,x=627+(r()-.5)*(24+t*159);
      line(c,[x,y,x+2+r()*(7+14*t),y+r()*1.4],'#fee3ac9a',.6+r()*1.8);
    }
    // Lighthouse and rocks in the lower-left corner
    shape(c,[0,278,59,270,110,263,161,279,178,296,205,299,260,335,278,374,0,fh],'#253839');
    for(let k=0;k<132;k++) {
      const x=r()*233,y=270+Math.max(0,x-100)*.43+r()*113;
      shape(c,[x,y,x+5,y-6,x+24,y+4,x+31,y+18,x-5,y+19],r()>.5?'#17282c':'#203437');
    }
    shape(c,[90,277,100,167,121,167,131,277],lg(c,91,0,131,0,'#293b3c','#bdbba0','#dfdbbb','#47504c'),'#192a2d',1.6);
    shape(c,[96,203,125,203,127,222,94,222],'#3d403d');
    rect(c,94,152,32,20,'#1d302f');rect(c,98,154,24,15,'#eedbab');
    rect(c,89,169,43,6,'#213435');
    shape(c,[89,153,110,139,131,153],'#1e2c2f');
    line(c,[110,133,110,142],'#263b3c',2);
    for(let i of [101,110,119])line(c,[i,154,i,168],'#233534',1.5);
    disk(c,109,161,45,rg(c,109,161,45,'#ffefba94','#ffe4a52b','#ffe2a900'));
    for(let i=0;i<9;i++) {
      const x=31+r()*150,y=74+r()*54,a=4+r()*7;
      c.beginPath();c.moveTo(x-a,y-1);c.quadraticCurveTo(x-a*.4,y-2,x,y+3);c.quadraticCurveTo(x+a*.35,y-4,x+a,y-4);
      c.lineWidth=.85+r()*1.4;c.strokeStyle='#102328';c.stroke();
    }
    rect(c,0,0,fw,fh,rg(c,372,196,460,'#0e1b22bc','#101b239c','#09131a21','#06121b8e'));
    rect(c,0,0,fw,fh,lg(c,0,0,0,fh,'#040d1539','#131c2200','#0d131e1f','#08131c8a'));
    noise(c,24800,fw,fh,1968);
    // Letterpress typography and edge halation
    c.save();c.shadowBlur=15;c.shadowColor='#061016';c.shadowOffsetY=3;
    const centered=(str,x,y,sz,font,spacing,weight)=>{
      const chars=Array.from(str),step=sz+spacing;
      chars.forEach((v,i)=>text(c,v,x+(i-(chars.length-1)/2)*step,y,sz,'#fff2ce',font,weight));
    };
    centered('潮汐以南',372,134,85,brush,11,600);
    for(let j of [-1,1]) {
      line(c,[372+21*j,212,372+153*j,212],'#f1dca8',1.45);
      line(c,[372+55*j,217,372+130*j,217],'#e9d6a4c7',.9);
    }
    star(c,372,212,12,'#ffedb9');
    centered('導演',266,282,37,serif,8,600);
    centered('葉晴',428,277,66,serif,18,700);
    c.restore();
    return c;
  }
  function projectionArt() {
    return {card:endCard(),hall:null,portrait:false,reduced:new Map()};
  }
  function lensImage(art,blur) {
    if(!blur)return art.card;
    if(art.reduced.has(blur))return art.reduced.get(blur);
    // Progressive downsampling keeps focus effects consistent in offline WebKit.
    const width=Math.round(622/(1+blur**1.7));
    let p=art.card;
    while(p.canvas.width>width) {
      const w=Math.max(width,Math.round(p.canvas.width*.52));
      const next=surface(w,Math.max(5,Math.round(fh*w/fw)),1);
      next.imageSmoothingEnabled=true;next.imageSmoothingQuality='high';
      next.drawImage(p.canvas,0,0,next.canvas.width,next.canvas.height);
      p=next;
    }
    art.reduced.set(blur,p);return p;
  }
  function cinema(c,art,s,view,t,active) {
    const tall=view.tall,shift=(view.h-H)/2;
    if(!art.hall||art.portrait!==tall){art.hall=auditoriumArt(tall);art.portrait=tall;}
    const zoom=active.zoom*(tall ? .17 : .12),scale=1+zoom;
    c.save();c.translate(W/2,H/2+shift);c.scale(scale,scale);c.translate(-W/2,-H/2);
    pic(c,art.hall,0,tall?-342:0);
    const m=1+(s.width-target.width)*.055,dx=(fw-fw*m)*.5;
    const blur=Math.abs(target.focus-s.focus),img=lensImage(art,blur);
    const dust=rand(414+Math.floor(t/82));
    c.save();
    rect(c,gx,gy,fw,fh,'#080f13');c.clip();c.translate(gx,gy);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const shiftY=t?Math.sin(t*.018)*.48:0;
    pic(c,img,dx,shiftY-1,fw*m,fh+2);
    rect(c,0,0,fw,fh,rg(c,378,205,453,'#fff6c306','#fff2bc09','#18161434'));
    for(let k=0;k<97;k++) {
      const x=dust()*fw,y=dust()*fh;
      disk(c,x,y,.24+dust()*1.24,dust()>.35?'#e8e0cc36':'#050e1351');
    }
    if(t&&Math.floor(t/123)%9===1) {
      const x=dust()*fw;line(c,[x,0,x+1.5,fh],'#fffbd326',.7);
    }
    if(s.phase===3) {
      const a=dx+14,b=fw-dx-14;
      for(let px of [a,b])for(let py of [25,fh-25]) {
        const dir=px===a?1:-1;
        shape(c,[px,py-9,px+dir*12,py,px,py+9],'#ffe09b');
      }
    }
    c.restore();
    if(s.phase===3) {
      for(let [x,y,dx,dy] of [[gx,gy,1,1],[gx+fw,gy,-1,1],[gx,gy+fh,1,-1],[gx+fw,gy+fh,-1,-1]]) {
        line(c,[x+dx*36,y,x,y,x,y+dy*36],s.width===target.width?'#a9f3d0':'#ffdda1',4);
      }
    }
    c.save();c.globalCompositeOperation='screen';
    shape(c,[gx,gy,gx+fw,gy,603,H+shift,368,H+shift],lg(c,0,gy,0,H+shift,'#efdba305','#efe2a606','#b7dddf14'));
    const motes=rand(9815);
    for(let i=0;i<36;i++){
      const x=86+motes()*788,y=(motes()*617+t*.009)%617;
      disk(c,x+Math.sin(t*.0007+i)*8,y,.45+motes()*1.12,'#fff1b953');
    }
    c.restore();c.restore();
  }

  const btn=(id,label,main=false,aria='')=>'<button type="button" class="rprj-btn'+(main?' rprj-gold':'')+'" data-pj="'+id+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+label+'</button>';
  function dial(id,label,n) {
    const step=(delta,ch,hint)=>'<button type="button" class="rprj-btn rprj-step" data-pj="'+id+delta+'" aria-label="'+hint+'">'+ch+'</button>';
    return '<div class="rprj-lens" data-dial="'+id+'"><span class="rprj-name">'+label+
      '<span class="rprj-val">'+format(n)+'</span></span>'+step('-','−',id==='width'?'縮窄畫幅':'對焦刻度減一')+
      '<label class="rprj-track"><input class="rprj-bar" type="range" min="0" max="12" step="1" value="'+n+'" aria-label="'+label+'" data-knob="'+id+'"></label>'+
      step('+','＋',id==='width'?'放寬畫幅':'對焦刻度加一')+'</div>';
  }
  window.mountProjection=function mountProjection(id,root,api) {
    if(id!=='project')throw new Error('Unknown projector');
    const s=api.state;
    const reduced=document.documentElement.classList.contains('reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches;
    function init(k,def,min,max) {
      s[k]=Number.isInteger(s[k])?clamp(s[k],min,max):def;
    }
    init('phase',0,0,4); init('passed',0,0,4); init('width',2,0,12); init('focus',10,0,12);
    if(s.done)s.phase=4;
    if(s.phase===0)s.passed=0;
    if(s.phase===1&&s.passed===4)s.phase=2;
    if(s.phase>=2)s.passed=4;
    if(s.phase===3&&s.width===target.width&&s.focus===target.focus)s.phase=4;
    if(s.phase===4){s.width=target.width;s.focus=target.focus;}
    s.turn=Number.isFinite(s.turn)?clamp(s.turn,0,4.92):0;
    const host=document.createElement('section');
    host.className='rprj';
    host.innerHTML='<div class="rprj-prompt"><b></b><span></span></div><div class="rprj-stage"><canvas tabindex="0" role="application" class="rprj-can"></canvas></div>'+
      '<div class="rprj-caption" role="status" aria-live="polite"></div><div class="rprj-controls"></div><span class="rprj-reader" aria-live="polite"></span>';
    root.replaceChildren(host);
    const q=sel=>host.querySelector(sel);
    const can=q('canvas'), c=can.getContext('2d'), deck=q('.rprj-stage'), controls=q('.rprj-controls'),caption=q('.rprj-caption');
    const view={w:W,h:H,tall:false,offsetX:0,home:[120,243]};
    const active={lift:null,filmPoint:null,speed:false,revs:0,light:0,zoom:s.phase===4?1:0};
    let rig=null,screen=null,dead=false,won=false,rolling=false,clear=false;
    let pointer=null,raf=0,timer=0,saveTimer=0,dirty=false,lastDraw=-100,runAt=0,clearAt=0;
    const time=()=>performance.now();
    function sound(key) {if(!dead)api.sfx(key);}
    function sync() {
      clearTimeout(saveTimer);saveTimer=0;
      if(dirty){dirty=false;api.save();}
    }
    function save(now=false) {
      dirty=true;
      if(now)sync();else if(!saveTimer)saveTimer=setTimeout(sync,230);
    }
    function note(message,tone='') {
      if(caption.textContent!==message)caption.textContent=message;
      caption.dataset.tone=tone;
    }
    function layout() {
      if(dead)return;
      const w=deck.clientWidth,h=deck.clientHeight,tall=!!(w&&h&&w/h<1.18);
      const mechanical=s.phase<3;
      view.tall=tall;view.w=tall&&mechanical?740:W;
      view.h=tall?(mechanical?824:Math.round(clamp(W*h/w,804,1224)/2)*2):H;view.offsetX=tall&&mechanical?170:0;
      view.home=tall?[524,671]:[122,250];
      if(can.width!==view.w*D||can.height!==view.h*D){
        can.width=view.w*D;can.height=view.h*D;
      }
      const scale=Math.min(w/view.w,h/view.h);
      can.style.width=scale*view.w+'px';can.style.height=scale*view.h+'px';
      paintNow();
    }
    function paintNow(t=time()) {
      if(dead)return;
      const clock=reduced?0:t;
      lastDraw=t;
      c.setTransform(D,0,0,D,0,0);
      c.save();
      if(s.phase<3) {
        if(!rig)rig={base:boothArt(),white:reelArt(true),empty:reelArt(false)};
        let pct=0;
        if(rolling&&!reduced) {
          pct=clamp((t-runAt)/1480,0,1);
          active.revs=12*pct*pct;
          active.light=clamp((pct-.26)*3.4,0,1);
        }
        machine(c,rig,s,view,clock,active);
        if(pct>.73) {
          c.globalAlpha=clamp((pct-.73)/.27,0,1);
          rect(c,0,0,view.w,view.h,'#020509');
        }
      } else {
        if(!screen)screen=projectionArt();
        if(s.phase===4)active.zoom=reduced||!clearAt?1:1-Math.pow(1-clamp((t-clearAt)/1550,0,1),3);
        cinema(c,screen,s,view,clock,active);
      }
      c.restore();
    }
    function loop(t) {
      if(dead)return;
      if(!document.hidden&&!host.closest('[inert]')&&t-lastDraw>=(rolling?25:s.phase<3?55:64))paintNow(t);
      raf=requestAnimationFrame(loop);
    }
    function heading(n,tip,aria,tool='') {
      q('.rprj-prompt b').textContent=n;q('.rprj-prompt span').textContent=tip;
      can.setAttribute('aria-label',aria);can.dataset.tool=tool;
      can.tabIndex=s.phase===4?-1:0;
      can.style.touchAction=s.phase===4?'auto':'none';
    }
    function panel(html) {
      const previous=controls.contains(document.activeElement);
      controls.innerHTML=html;
      if(previous) {
        if(s.phase===4)q('[data-pj="continue"]').focus({preventScroll:true});
        else can.focus({preventScroll:true});
      }
    }
    function status() {
      if(s.phase===0) {
        if(active.lift) note('對準發光的供片軸，再放下片盤。');
        else note('也可以先點片盤，再點供片軸。');
      } else if(s.phase===1) {
        note('已穿 '+s.passed+' / 4 段　·　下一處是'+names[s.passed]+'。');
        q('[data-pj="undo"]').disabled=s.passed===0;
      } else if(s.phase===2) {
        if(rolling)note('放映燈亮了。','good');
        else if(s.turn>.01)note('把手已轉動 '+Math.round(s.turn/4.92*100)+'%　·　繼續順時針轉。');
        else note('膠片已就位。也可以按下啟動鈕。','good');
      } else if(s.phase===3) {
        const width=s.width===target.width,focus=s.focus===target.focus;
        const image=width?'畫幅對正':s.width<target.width?'畫幅偏窄':'畫幅過寬';
        const sharp=focus?'字跡清晰':Math.abs(target.focus-s.focus)<=2?'焦點很近了':'字跡模糊';
        note(image+'　·　'+sharp,width||focus?'good':'');
        for(const k of ['width','focus']) {
          const box=q('[data-dial="'+k+'"]');
          const ok=s[k]===target[k];
          box.dataset.lock=ok?'1':'0';
          box.querySelector('.rprj-val').textContent=format(s[k])+(ok?' ✓':'');
          const range=box.querySelector('input');
          if(range.value!==String(s[k]))range.value=s[k];
          range.setAttribute('aria-valuetext',format(s[k])+'，'+(k==='width'?image:sharp));
          q('[data-pj="'+k+'-"]').disabled=s[k]===0;
          q('[data-pj="'+k+'+"]').disabled=s[k]===12;
        }
      } else note('');
    }
    function stage() {
      host.dataset.stage=s.phase;
      switch(s.phase){
        case 0:
          heading('上片','將白色三孔片盤拖到供片軸上。','白色三孔片盤。按空白鍵拿起，再按一次掛上供片軸。');
          panel(btn('pick','拿起片盤',true));break;
        case 1:
          heading('穿片','拖動紅色片頭，依序穿過機身上標出的四處。','按順序點選上導輪、片門、下導輪與收片輪。按右方向鍵前進，左方向鍵回退。','gate');
          panel(btn('undo','退一段')+btn('thread','穿到下一處',true));break;
        case 2:
          heading('開機','順時針轉動右下方的把手，啟動放映機。','按右方向鍵搖動把手，或直接按空白鍵啟動放映。');
          panel(btn('run','啟動放映',true));break;
        case 3:
          heading('調校','轉動滾輪，讓畫面貼齊四角，直到片尾字跡清晰。','銀幕上有一張失焦的片尾字幕。左右方向鍵調畫幅，上下方向鍵調焦。','gate');
          panel(dial('width','畫幅',s.width)+dial('focus','對焦',s.focus));break;
        case 4:
          heading('片尾','','潮汐以南，導演 葉晴。','dark');
          panel(btn('continue','繼續',true));q('.rprj-reader').textContent='潮汐以南　導演 葉晴';break;
      }
      status();layout();
    }
    function mount() {
      if(s.phase!==0)return;
      active.lift=null;s.phase=1;s.passed=0;sound('click');save(true);stage();
    }
    function lift() {
      if(s.phase!==0)return;
      active.lift=[view.home[0],view.home[1]-14];
      q('[data-pj="pick"]').textContent='掛上供片軸';
      sound('paper');status();paintNow();
    }
    function step() {
      if(s.phase!==1||s.passed>=4)return;
      s.passed++;active.filmPoint=null;
      if(s.passed===4) {s.phase=2;sound('clue');stage();}
      else{sound('tick');status();}
      save(true);paintNow();
    }
    function undo() {
      if(s.phase!==1||s.passed===0)return;
      s.passed--;active.filmPoint=null;sound('tick');save(true);status();paintNow();
    }
    function run() {
      if(rolling||s.phase!==2)return;
      rolling=true;runAt=time();active.speed=true;
      q('[data-pj="run"]').disabled=true;
      sound('projector');status();paintNow();
      timer=setTimeout(()=>{
        if(dead)return;
        rolling=false;s.phase=3;rig=null;save(true);stage();
      },reduced?60:1480);
    }
    function turn(a) {
      if(rolling||s.phase!==2)return;
      const last=s.turn;
      s.turn=clamp(s.turn+Math.max(0,a),0,4.92);
      if(Math.floor(s.turn*3)>Math.floor(last*3))sound('tick');
      if(s.turn===4.92){run();return;}
      save();status();paintNow();
    }
    function tune(key,value) {
      if(s.phase!==3||clear||!(key in target))return;
      const n=clamp(Math.round(value),0,12);
      if(!Number.isFinite(n)||n===s[key])return;
      s[key]=n;
      sound(n===target[key]?'glass':'tick');save();status();paintNow();
    }
    function settle() {
      if(clear||s.phase!==3||s.width!==target.width||s.focus!==target.focus)return;
      clear=true;
      for(const el of controls.querySelectorAll('input,button'))el.disabled=true;
      sound('clue');save(true);
      timer=setTimeout(()=>{
        if(dead)return;
        s.phase=4;clearAt=time();stage();save(true);
      },reduced?40:470);
    }
    function go() {
      if(won||s.phase!==4||dead)return;
      won=true;sync();api.solve();
    }
    function click(e) {
      if(dead||won)return;
      const b=e.target.closest('button[data-pj]');
      if(!b||b.disabled)return;
      e.stopPropagation();
      const id=b.dataset.pj;
      if(id==='continue')go();
      else if(id==='pick')active.lift?mount():lift();
      else if(id==='thread')step();
      else if(id==='undo')undo();
      else if(id==='run')run();
      else if(/^(focus|width)[+-]$/.test(id)) {
        const k=id.slice(0,-1);
        tune(k,s[k]+(id.endsWith('+')?1:-1));settle();
      }
    }
    function range(e) {
      const k=e.target.dataset.knob;
      if(k!=='focus'&&k!=='width')return;
      tune(k,Number(e.target.value));
      if(e.type==='change'){sync();settle();}
    }
    function keydown(e) {
      if(dead||won||e.target!==can||e.metaKey||e.ctrlKey||e.altKey||rolling)return;
      const k=e.key;
      let handled=true;
      if(k===' '||k==='Enter'){
        if(!e.repeat) {
          if(s.phase===0)active.lift?mount():lift();
          else if(s.phase===1)step();
          else if(s.phase===2)run();
          else if(s.phase===3)q('[data-knob="width"]').focus();
          else if(s.phase===4)q('[data-pj="continue"]').focus();
        }
      } else if(s.phase===1&&(k==='ArrowRight'||k==='ArrowDown'))step();
      else if(s.phase===1&&(k==='ArrowLeft'||k==='ArrowUp'||k==='Backspace'))undo();
      else if(s.phase===2&&k==='ArrowRight')turn(.84);
      else if(s.phase===3&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k)) {
        const field=k==='ArrowLeft'||k==='ArrowRight'?'width':'focus';
        const sign=k==='ArrowLeft'||k==='ArrowDown'?-1:1;
        tune(field,s[field]+sign);settle();
      } else handled=false;
      if(handled){e.preventDefault();e.stopPropagation();}
    }
    function position(e) {
      const box=can.getBoundingClientRect();
      return [(e.clientX-box.left)*view.w/box.width+view.offsetX,(e.clientY-box.top)*view.h/box.height];
    }
    function down(e) {
      if(dead||won||rolling||clear||pointer||s.phase===4||e.button!==0)return;
      e.preventDefault();e.stopPropagation();can.focus({preventScroll:true});
      can.setPointerCapture(e.pointerId);
      const pt=position(e);
      pointer={id:e.pointerId,origin:pt,prev:pt,mode:'',moved:false};
      if(s.phase===0) {
        if(active.lift&&distance(pt,feed)<125){mount();return;}
        if(distance(pt,view.home)<129){
          pointer.mode='reel';pointer.wasHeld=!!active.lift;
          lift();
        } else {
          note(active.lift?'把白色片盤放到上方的供片軸。':'先拿起白色三孔片盤。','error');
        }
      } else if(s.phase===1) {
        pointer.mode='ribbon';
        const next=stops[s.passed],tip=thread.samples[thread.cut[s.passed]-1];
        if(distance(pt,next)<65)step();
        else if(distance(pt,tip)<62) {
          active.filmPoint=pt;sound('paper');paintNow();
        } else {
          note('先穿過'+names[s.passed]+'。跟著金圈走。','error');
        }
      } else if(s.phase===2) {
        if(distance(pt,crank)<108)pointer.mode='wheel';
        else note('把手在鏡頭下方，順時針轉動即可。');
      } else {
        pointer.mode='lens';pointer.width=s.width;pointer.focus=s.focus;
      }
    }
    function drag(e) {
      if(!pointer||pointer.id!==e.pointerId||dead||rolling||won)return;
      const pt=position(e),p=pointer;
      if(distance(pt,p.origin)>9)p.moved=true;
      if(!p.moved)return;
      e.preventDefault();
      if(p.mode==='reel'&&s.phase===0) {
        active.lift=[clamp(pt[0],view.offsetX+66,view.w+view.offsetX-66),clamp(pt[1],62,view.h-62)];
        paintNow();
      } else if(p.mode==='ribbon'&&s.phase===1) {
        const n=Math.max(1,Math.ceil(distance(p.prev,pt)/19));
        for(let i=1;i<=n&&s.phase===1;i++){
          const sample=[p.prev[0]+(pt[0]-p.prev[0])*i/n,p.prev[1]+(pt[1]-p.prev[1])*i/n];
          if(distance(sample,stops[s.passed])<55)step();
        }
        if(s.phase===1)active.filmPoint=pt;
        paintNow();
      } else if(p.mode==='wheel'&&s.phase===2) {
        if(distance(pt,crank)>=27&&distance(p.prev,crank)>=27) {
          const angle=([x,y])=>Math.atan2(y-crank[1],x-crank[0]);
          const diff=angle(pt)-angle(p.prev);
          const a=Math.atan2(Math.sin(diff),Math.cos(diff));
          if(a<-.08)note('換一個方向，順時針搖動把手。');
          else turn(a);
        }
      } else if(p.mode==='lens'&&s.phase===3) {
        const dx=pt[0]-p.origin[0],dy=pt[1]-p.origin[1];
        if(!p.axis)p.axis=Math.abs(dx)>Math.abs(dy)?'width':'focus';
        tune(p.axis,p[p.axis]+(p.axis==='width'?dx/39:-dy/31));
      }
      p.prev=pt;
    }
    function up(e) {
      if(!pointer||pointer.id!==e.pointerId)return;
      const p=pointer;pointer=null;
      if(dead||won||rolling)return;
      if(p.mode==='reel'&&s.phase===0) {
        if(p.moved&&distance(active.lift,feed)<107)mount();
        else if(p.moved||p.wasHeld||e.type==='pointercancel'){
          active.lift=null;q('[data-pj="pick"]').textContent='拿起片盤';
          if(p.moved)note('還差一點。先點片盤，再點發光的供片軸。','error');else status();
        }
      } else if(p.mode==='ribbon'){active.filmPoint=null;}
      else if(p.mode==='wheel'&&!p.moved&&e.type==='pointerup')turn(.84);
      else if(p.mode==='lens')settle();
      sync();paintNow();
    }
    stage();
    const observer=new ResizeObserver(layout);observer.observe(deck);
    can.addEventListener('pointerdown',down);
    can.addEventListener('pointermove',drag);
    for(const k of ['pointerup','pointercancel','lostpointercapture'])can.addEventListener(k,up);
    host.addEventListener('keydown',keydown);
    controls.addEventListener('click',click);
    controls.addEventListener('input',range);
    controls.addEventListener('change',range);
    window.addEventListener('pagehide',sync);
    if(!reduced)raf=requestAnimationFrame(loop);
    return function unmountProjection() {
      if(dead)return;dead=true;
      cancelAnimationFrame(raf);clearTimeout(timer);sync();
      observer.disconnect();window.removeEventListener('pagehide',sync);
      if(pointer&&can.hasPointerCapture(pointer.id))can.releasePointerCapture(pointer.id);
      host.remove();rig=screen=null;
    };
  };
})();

