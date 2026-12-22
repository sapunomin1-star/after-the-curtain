// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* 雨幕之後 • Hand-drawn evidence instruments. All geometry uses tabletop coordinates. */
(() => {
  'use strict';
  const W = 900, H = 510, D = 2, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const serif = '"Songti TC","PMingLiU","Noto Serif TC",serif';
  const handwriting = '"BiauKai","Kaiti TC","DFKai-SB","STKaiti","Songti TC",serif';
  const mono = 'ui-monospace,"SFMono-Regular",monospace';
  const gold = '#f4d297', milk = '#f6ebd2';
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
  const mod = (n, m) => ((n % m) + m) % m;
  const dist = (x, y, a, b) => Math.hypot(x-a, y-b);
  const move = { ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
  const seed = n => () => (n = (Math.imul(n, 1664525)+1013904223) >>> 0) / 4294967296;
  function pane(w=W,h=H,scale=D) {
    const el=document.createElement('canvas');
    el.width=Math.round(w*scale); el.height=Math.round(h*scale);
    const ctx=el.getContext('2d'); ctx.scale(scale,scale);
    return ctx;
  }
  function image(c, source, x=0, y=0, w=W, h=H) {
    c.drawImage(source.canvas,x,y,w,h);
  }
  function ramp(g, stops) {
    stops.forEach((s,i) => Array.isArray(s) ? g.addColorStop(...s) : g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  const linear = (c,x,y,a,b,...s) => ramp(c.createLinearGradient(x,y,a,b),s);
  const radial = (c,x,y,r,...s) => ramp(c.createRadialGradient(x,y,0,x,y,r),s);
  function finish(c,fill,edge,line=1) {
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (edge) { c.strokeStyle=edge; c.lineWidth=line; c.stroke(); }
  }
  function circ(c,x,y,r,fill,edge,l=1) {
    c.beginPath(); c.arc(x,y,r,0,TAU); finish(c,fill,edge,l);
  }
  function oval(c,x,y,w,h,rot,fill,edge,l=1) {
    c.beginPath(); c.ellipse(x,y,w,h,rot,0,TAU); finish(c,fill,edge,l);
  }
  function rect(c,x,y,w,h,fill,edge,l=1) {
    c.beginPath(); c.rect(x,y,w,h); finish(c,fill,edge,l);
  }
  function poly(c,p,fill,edge,l=1,closed=true) {
    c.beginPath(); c.moveTo(p[0],p[1]);
    for (let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
    if(closed) c.closePath(); finish(c,fill,edge,l);
  }
  function ln(c,p,col,l=1) { poly(c,p,null,col,l,false); }
  function plaque(c,x,y,w,h,trim,fill,edge,l=1) {
    poly(c,[x+trim,y,x+w-trim,y,x+w,y+trim,x+w,y+h-trim,x+w-trim,y+h,x+trim,y+h,x,y+h-trim,x,y+trim],fill,edge,l);
  }
  function txt(c,s,x,y,px,color=milk,font=serif,bold=500,align='center') {
    c.font=bold+' '+px+'px '+font; c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color; c.fillText(s,x,y);
  }
  function flecks(c,qty=11000,offset=30,width=1,box=[0,0,W,H]) {
    const rand=seed(offset);
    for(let i=0;i<qty;i++) {
      c.fillStyle=rand()>.5?'#eee3bc15':'#000e141f';
      c.fillRect(box[0]+rand()*box[2],box[1]+rand()*box[3],width*rand()+.3,rand()+.3);
    }
  }
  function shade(c,opacity=.6) {
    c.save(); c.globalAlpha=opacity;
    rect(c,0,0,W,H,radial(c,450,248,550,'#0a111000','#050c1100','#030907be','#000708'));
    c.restore();
  }
  function pad(c,tone='#284747') {
    rect(c,0,0,W,H,radial(c,387,160,620,tone,'#142325','#070d10'));
    for(let i=0;i<W;i+=9) ln(c,[i,0,i,H],'#afba9f0b');
    for(let i=0;i<H;i+=9) ln(c,[0,i,W,i],'#050e121a');
    flecks(c);
  }
  function star(c,x,y,r,col=gold) {
    poly(c,[x,y-r,x+r*.22,y-r*.22,x+r,y,x+r*.22,y+r*.22,x,y+r,x-r*.22,y+r*.22,x-r,y,x-r*.22,y-r*.22],col);
  }
  function screw(c,x,y,r,ang=0) {
    circ(c,x,y,r+2,'#0f1416','#9b855c');
    circ(c,x,y,r,linear(c,x-r,y-r,x+r,y+r,'#6b4c30','#f5db99','#947042','#48331d'));
    const dx=r*Math.cos(ang)*.85,dy=r*Math.sin(ang)*.85;
    ln(c,[x-dx,y-dy,x+dx,y+dy],'#241e18',r*.37);
  }
  function button(id,label,kind='',name='') {
    return '<button type="button" class="gla-btn'+(kind==='key'?' gla-key':'')+'" data-do="'+id+'"'+(kind==='main'?' data-main="1"':'')+(name?' aria-label="'+name+'" title="'+name+'"':'')+'>'+label+'</button>';
  }
  const twist=clockwise=>'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:middle;display:inline-block" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path transform="'+(clockwise?'translate(24 0) scale(-1 1)':'')+'" d="M4 10 A8.15 8.15 0 1 1 5.8 17 M4 4v6h6"/></svg>';
  const bank = (...buttons) => '<div class="gla-bank">'+buttons.join('')+'</div>';
  function sweep(x,y,p,step,fn) {
    const a=p?p[0]:x,b=p?p[1]:y,n=Math.max(1,Math.ceil(dist(x,y,a,b)/step));
    for(let j=1;j<=n;j++) fn(a+(x-a)*j/n,b+(y-b)*j/n);
  }

  window.mountLab=function mountLab(id,root,api) {
    const modules={mirror,print:prints,map:plans};
    if (!Object.prototype.hasOwnProperty.call(modules,id)) throw new Error('Unknown lab instrument');
    const host=document.createElement('section');
    host.className='gla gla-'+id;
    host.innerHTML='<div class="gla-step"><span class="gla-number"></span><span class="gla-copy"></span></div>'+
      '<div class="gla-deck"><canvas tabindex="0" class="gla-canvas" role="application"></canvas></div>'+
      '<div class="gla-caption"><span class="gla-status" role="status" aria-live="polite"></span><span class="gla-keys"></span></div>'+
      '<div class="gla-controls"></div><span class="gla-blind" aria-live="polite"></span>';
    root.replaceChildren(host);
    const get=sel=>host.querySelector(sel);
    const can=get('canvas'), deck=get('.gla-deck'), controls=get('.gla-controls');
    let finished=false,dead=false,dirty=false,pointer=null,saveTimer=0,endTimer=0,frame=0,anim=0;
    let vw=W,vh=H,doc;
    const reduce=document.documentElement.classList.contains('reduced')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c=can.getContext('2d');
    function sync() {
      clearTimeout(saveTimer); saveTimer=0;
      if(dirty) { dirty=false; api.save(); }
    }
    function save(now=false) {
      if(api.state.done)return;
      dirty=true;
      if(now) sync();
      else if (!saveTimer) saveTimer=setTimeout(sync,260);
    }
    function render() {
      frame=0; if (dead) return;
      c.setTransform(D,0,0,D,0,0); c.clearRect(0,0,vw,vh);
      c.save(); doc.draw(c); c.restore();
    }
    function redraw() {
      if(!frame && !dead) frame=requestAnimationFrame(render);
    }
    function fit() {
      if(dead) return;
      const w=deck.clientWidth, h=deck.clientHeight;
      const [u,v]=doc.size?doc.size(w,h):[W,H];
      if(u!==vw || v!==vh || can.width!==D*u || can.height!==D*v) {
        can.width=(vw=u)*D; can.height=(vh=v)*D;
      }
      const scale=Math.min(w/vw,h/vh);
      can.style.width=(vw*scale)+'px'; can.style.height=(vh*scale)+'px';
      redraw();
    }
    function tween(ms,fn,done) {
      cancelAnimationFrame(anim);
      const start=performance.now();
      function step(t) {
        if(dead) return;
        const v=reduce?1:clamp((t-start)/ms,0,1);
        fn(1-Math.pow(1-v,3)); redraw();
        if(v<1) anim=requestAnimationFrame(step);
        else if(done) done();
      }
      step(start);
    }
    function top(index,text,aria,cursor='') {
      get('.gla-number').textContent=index;
      get('.gla-copy').textContent=text;
      can.setAttribute('aria-label',aria);
      can.dataset.tool=cursor;
    }
    function note(text,kind='',keys='') {
      const out=get('.gla-status');
      if(out.textContent!==text) out.textContent=text;
      get('.gla-caption').dataset.kind=kind;
      get('.gla-keys').textContent=keys;
    }
    function hear(text) { get('.gla-blind').textContent=text; }
    function bar(html) {
      const had=controls.contains(document.activeElement);
      controls.innerHTML=html;
      if(had) can.focus({preventScroll:true});
      redraw();
    }
    function sfx(sound='click') { if(!dead) api.sfx(sound); }
    function solve(text) {
      if(finished||dead||api.state.done) return;
      finished=true; note(text,'ok'); can.dataset.tool='done';
      for(const b of controls.querySelectorAll('button')) b.disabled=true;
      sfx('click'); save(true); redraw();
      endTimer=setTimeout(()=>{ if(!dead) api.solve(); },850);
    }
    function coords(evt) {
      const b=can.getBoundingClientRect();
      return [(evt.clientX-b.left)*vw/b.width,(evt.clientY-b.top)*vh/b.height];
    }
    function down(e) {
      if(dead||finished||pointer!==null||e.button!==0) return;
      e.preventDefault(); e.stopPropagation();
      can.focus({preventScroll:true});
      pointer=e.pointerId; can.setPointerCapture(pointer);
      doc.down(...coords(e)); redraw();
    }
    function drag(e) {
      if(dead||finished) return;
      if(e.pointerId===pointer) {
        e.preventDefault(); doc.drag(...coords(e)); redraw();
      } else if(doc.hover && pointer===null && e.pointerType==='mouse') {
        doc.hover(...coords(e)); redraw();
      }
    }
    function up(e) {
      if(e.pointerId!==pointer) return;
      pointer=null;
      if(dead||finished) return;
      if(doc.up) doc.up(...coords(e)); sync(); redraw();
    }
    function key(e) {
      if(finished||dead||e.metaKey||e.ctrlKey||e.altKey) return;
      if(e.target!==can && !move[e.key]) return;
      if(doc.key(e.key,e.repeat)) {
        e.preventDefault(); e.stopPropagation(); redraw();
      }
    }
    function action(e) {
      if(dead||finished) return;
      const b=e.target.closest('button[data-do]');
      if(!b||b.disabled) return;
      e.stopPropagation(); doc.action(b.dataset.do); sync(); redraw();
    }
    doc=modules[id]({ s:api.state.done?{done:true}:api.state,top,note,hear,bar,save,sfx,solve,redraw,tween,get,fit,can });
    doc.setup(); fit(); cancelAnimationFrame(frame); render();
    const ro=new ResizeObserver(fit);
    ro.observe(deck);
    can.addEventListener('pointerdown',down);
    can.addEventListener('pointermove',drag);
    for(const evt of ['pointerup','pointercancel','lostpointercapture']) can.addEventListener(evt,up);
    controls.addEventListener('click',action);
    host.addEventListener('keydown',key);
    window.addEventListener('pagehide',sync);
    return function unmount() {
      if(dead) return;
      dead=true; sync(); ro.disconnect(); clearTimeout(endTimer); cancelAnimationFrame(frame); cancelAnimationFrame(anim);
      window.removeEventListener('pagehide',sync);
      if(pointer!==null&&can.hasPointerCapture(pointer)) can.releasePointerCapture(pointer);
      host.remove();
    };
  };

  /* I. The dressing glass */
  function mirrorArt() {
    const b=pane(), r=seed(1932);
    pad(b,'#674934');
    for(let x=0;x<W;x+=3) {
      const q=Math.round(15+r()*8+8*Math.sin(x*.25)+18*Math.pow(Math.sin(x*.078+.3),2));
      rect(b,x,0,3,H,'rgb('+q+','+Math.round(q*.37)+','+Math.round(q*.39)+')');
    }
    for(let y of [20,24,489,493]) ln(b,[0,y,W,y],'#bc8e5166');
    const brass=linear(b,65,0,770,510,'#311f14','#d8a565','#fff1b9','#986636','#4d321d','#e6ba6e','#98673d','#342518');
    plaque(b,23,8,854,494,36,'#160f0b','#65462b',2);
    plaque(b,27,12,846,486,34,linear(b,0,30,0,500,'#6a4527','#3c251b','#1b1612'),brass,3);
    plaque(b,34,19,832,472,30,null,'#f2cd844f',1);
    plaque(b,92,24,716,462,49,brass,'#100e0a',5);
    plaque(b,96,28,708,454,46,null,'#ffe2a97a',1.4);
    plaque(b,102,34,696,442,43,'#191813','#402e1c',3);
    plaque(b,106,38,688,434,42,null,'#fdd794',1.5);
    b.save();
    plaque(b,109,41,682,428,40,'#0c2429'); b.clip();
    // Rain on the reflected window
    rect(b,98,32,704,446,radial(b,461,180,380,'#6e9f97','#355e62','#113239'));
    for(let j=0;j<80;j++) {
      const x=r()*480+200, y=300-r()*150;
      rect(b,x,y,25+r()*40,300,'#142e3598');
      if(r()<.4) rect(b,x+3,y+9,7,12,'#f6cc8052');
    }
    for(let j=0;j<40;j++) {
      const x=r()*480+200,y=135+r()*200,rr=2+r()*13;
      circ(b,x,y,rr,r()<.5?'#ffcc7e6c':'#f5a26947');
      circ(b,x,y,rr*3,radial(b,x,y,rr*3,'#eeb67d42','#f7ab4d00'));
    }
    for(let x of [300,429,566,700]) {
      rect(b,x-8,0,16,420,'#112828');
      rect(b,x-7,0,2,420,'#a4afa356');
      rect(b,x-13,0,3,420,'#1a312c86');
    }
    for(let y of [105,350]) rect(b,170,y,560,14,'#102528e8');
    for(let j=0;j<830;j++) {
      const x=220+r()*440,y=40+r()*347;
      ln(b,[x,y,x-1-r()*1.5,y+5+r()*13],'#c7e8df26',.4+r());
    }
    for(let side=0;side<2;side++) {
      b.save();
      if(side){b.translate(900,0);b.scale(-1,1);}
      b.beginPath(); b.moveTo(82,0); b.lineTo(352,0); b.bezierCurveTo(345,120,248,206,205,279);
      b.quadraticCurveTo(210,369,265,505); b.lineTo(55,505); b.closePath(); b.fillStyle='#491f25'; b.fill();
      b.save(); b.clip();
      for(let i=-1;i<11;i++) {
        b.beginPath();
        b.moveTo(74+i*30,-5); b.quadraticCurveTo(122+i*12,200,102+i*10,279);
        b.lineTo(100+i*17,490); b.lineTo(139+i*17,490);
        b.lineTo(127+i*10,279); b.quadraticCurveTo(150+i*12,200,140+i*30,-5); b.closePath();
        b.fillStyle=linear(b,30*i+70,0,8*i+121,280,'#24151c','#7d3839','#2c1619','#531e23','#25171b');
        b.fill(); b.strokeStyle='#bc694416'; b.lineWidth=4; b.stroke();
      }
      for(let i=0;i<2;i++) {
        b.beginPath(); b.moveTo(346-i*6,0);
        b.bezierCurveTo(339-i*6,120,241-i*6,206,198-i*6,279); b.quadraticCurveTo(203-i*6,369,257-i*6,505);
        b.lineWidth=i?1:3; b.strokeStyle='#a97b48'; b.stroke();
      }
      b.restore();
      for(let i=0;i<6;i++) {
        b.beginPath(); b.moveTo(73,227+3*i); b.quadraticCurveTo(174,286+i*3,216,271+3*i);
        b.strokeStyle=i%2?'#b38957':'#6d5232'; b.lineWidth=3; b.stroke();
      }
      b.restore();
    }
    rect(b,100,383,695,90,linear(b,0,383,0,473,'#0f1b1a','#5f4736','#1b2021'));
    rect(b,100,390,695,3,'#54432f');
    function bottle(x,y,w,h,col) {
      const gl=linear(b,x-w,0,x+w,0,'#e4dec473','#31404375',col,'#a3806080','#c8cdb488');
      rect(b,x-w*.36,y-h-16,w*.72,16,'#aa8963','#ccb189');
      rect(b,x-w*.48,y-h-33,w*.96,15,gl,'#f3ddba97',2);
      plaque(b,x-w,y-h,w*2,h,Math.min(w/2,14),gl,'#d5b88985',2);
      rect(b,x-w*.7,y-h*.7,w*1.4,h*.46,'#e6d6b287','#ba96674a',2);
      star(b,x,y-h*.47,w*.36,'#78503c');
      ln(b,[x-w*.9,y-h*.7,x-w*.9,y-10],'#ece3c686',3);
    }
    bottle(670,419,38,82,'#65282c');
    bottle(604,424,28,58,'#c4975c');
    bottle(734,444,20,61,'#11343a');
    oval(b,266,410,60,18,0,'#51382b','#b08255',2);
    rect(b,206,389,120,24,'#a16b4d');
    oval(b,266,391,60,18,0,'#caa47b','#785536',3);
    oval(b,266,389,48,12,0,null,'#806145',1);
    // Silvering, soft reflection and age spots
    rect(b,96,36,708,444,linear(b,0,37,0,480,'#10141591','#58807829','#0a242551','#0a161882'));
    poly(b,[105,44,350,44,140,473,78,473],'#d9f4ec11');
    poly(b,[389,44,426,44,220,473,181,473],'#d9f4ec0b');
    for(let j=0;j<1200;j++) {
      const x=108+r()*680, y=(r()>.5?44:468);
      circ(b,x,y+(y<100?1:-1)*Math.pow(r(),4)*28,r()*2,'#261e159c');
    }
    flecks(b,19000);
    for(let j=0;j<60;j++){
      const x=120+r()*655,y=50+r()*410;
      ln(b,[x,y,x-2-r()*30,y+r()*31],'#f2f2dc2a',r()*.9);
    }
    b.restore();
    for(let x of [63,837]) {
      for(let y of [76,195,315,434]) {
        circ(b,x,y,28,'#19140f',brass,3);
        circ(b,x,y,23,'#68452f','#c99255',2);
        circ(b,x,y,20,radial(b,x-5,y-4,24,'#ffffff','#fff7d2','#fcdc9a','#cb632c'));
        circ(b,x,y,85,radial(b,x,y,85,'#ffefb29e','#ffb34849','#e7923c0b','#cb712e00'));
      }
      for(let y of [135,255,375]) { star(b,x,y,11,'#b9965d'); circ(b,x,y,3,'#f2d99e'); }
    }
    for(let y of [30,480]) for(let x of [74,826]) screw(b,x,y,4,(r()-.5)*2);
    for(let y of [21,489]) {
      for(let i of [-1,1]) ln(b,[450+i*15,y,450+i*142,y,450+i*158,y+(y===21?6:-6)],'#f8d5959e',1.5);
      star(b,450,y,12);
    }
    shade(b,.32);
    b.globalCompositeOperation='screen';
    for(let x of [63,837]) {
      for(let y of [76,195,315,434]) {
        circ(b,x,y,51,radial(b,x,y,51,'#fff4c9ef','#ffbf7070','#eb812500'));
        circ(b,x,y,14,radial(b,x-1,y-2,16,'#fff7deef','#fee5a867','#f7bd8000'));
      }
    }
    return b;
  }
  function dewArt() {
    const b=pane(), r=seed(182);
    b.save(); plaque(b,109,41,682,428,40,'#a5bbb02a'); b.clip();
    rect(b,105,38,690,434,radial(b,450,228,345,'#d0e6d8d9','#c1d5ccbf','#b4c9c563','#c2dbd419'));
    for(let i=0;i<96;i++) {
      const x=140+r()*640,y=70+r()*375;
      circ(b,x,y,140,radial(b,x,y,140,'#c2d2d117','#c1e0d900'));
    }
    for(let i=0;i<1550;i++) {
      const x=102+r()*689,y=40+r()*423,f=r()**3*3+.6;
      oval(b,x,y,f*.8,f*1.03,0,'#d4e9d126','#13333765',.5);
      circ(b,x-f*.24,y+f*.31,f*.31,'#f2fff0a3');
      if(i%97===0) ln(b,[x,y,x-1,y-f*10,x,y-18*f],'#f0fff33a',f*.92);
    }
    for(let x of [337,563]) {
      for(let i=0;i<3;i++) oval(b,x-34+i*35,231+r()*50,13,56,.32,'#fffbe31d');
      oval(b,x+38,273,15,39,-.62,'#3553510c');
    }
    flecks(b,27000,97);
    b.restore(); return b;
  }
  // A narrow screen shows the dressing-table shelf above and below the glass.
  function vanityArt() {
    const c=pane(W,810),r=seed(840);
    rect(c,0,0,W,810,linear(c,0,0,0,810,'#240f14','#40161e','#170d0f','#523125'));
    for(let i=0;i<18;i++) {
      const x=i*50;
      rect(c,x,0,50,162,linear(c,x,0,x+50,0,'#130d11','#3b131c','#551d24','#35141c','#130d11'));
      ln(c,[x+28,0,x+27,154],'#dda0602a',1.3);
    }
    const brass=linear(c,0,8,0,153,'#b4874c','#ffe099','#7c4b2a','#efc784','#71462b');
    for(const side of [-1,1]) {
      c.save(); c.translate(450,130); c.scale(side,1);
      for(let j=0;j<5;j++) {
        const x=198+j*31;
        ln(c,[0,-107+j*11,74,-62+j*10,x,-62+j*10,x+30,-34+j*9,450,-34+j*9],brass,j===0?3:1.6);
      }
      c.restore();
    }
    for(let a=0;a<21;a++) {
      const angle=(a+1)*Math.PI/22;
      ln(c,[450,125,450+113*Math.cos(angle),125-113*Math.sin(angle)],'#e8b36579',1.8);
    }
    circ(c,450,100,55,'#342220',brass,4);
    circ(c,450,100,48,'#192a2b','#b48a58',1.6);
    const p=[];
    for(let i=0;i<10;i++){
      const a=-Math.PI/2+i*Math.PI/5,d=i%2?17:39;
      p.push(450+d*Math.cos(a),100+d*Math.sin(a));
    }
    poly(c,p,brass,'#ffd899',1.2);
    rect(c,0,649,W,161,linear(c,0,649,0,810,'#170d0a','#4b291e','#875334','#47261c'));
    for(let k=0;k<520;k++) {
      const x=r()*900,y=658+r()*150;
      ln(c,[x,y,x+30+r()*240,y+r()*3],r()>.52?'#efbf7022':'#120d0b29',.45+r());
    }
    rect(c,0,656,W,12,'#130b08b8');
    rect(c,0,669,W,2,'#cc9b57');
    c.save();c.translate(705,748);c.rotate(-.14);
    rect(c,-161,-43,318,160,'#1e130e70');
    rect(c,-162,-52,318,146,'#a7855b','#362317',2);
    rect(c,-163,-58,318,146,'#d6bf90','#5f4225',2);
    rect(c,-149,-47,290,118,null,'#8e643b',2);
    txt(c,'潮　汐　以　南',-4,-4,29,'#663127',serif,700);
    ln(c,[-119,26,111,26],'#835037',1.2);
    star(c,-4,41,8,'#994d37');
    c.restore();
    c.save(); c.translate(229,724); c.rotate(-.205);
    const edge=linear(c,0,-23,0,23,'#4d3927','#ffdb8d','#92673d','#372318');
    rect(c,-110,-17,234,46,'#170c095c');
    plaque(c,-112,-25,122,48,6,linear(c,-90,-24,-90,21,'#1d1514','#533727','#160f0e','#2a1715'),'#201409',2);
    rect(c,-7,-24,33,46,edge,'#5a3920');
    rect(c,26,-19,45,36,edge,'#42291c');
    poly(c,[71,-16,119,-16,140,13,71,13],linear(c,0,-16,0,14,'#dcb199b0','#ffe8cde6','#d7ae9392','#7e5040d6'));
    oval(c,129,-1,8,18,-.58,'#dec2a497','#ffe2b8',1.6);
    c.restore();
    const pearl=radial(c,0,0,10,'#fffdeb','#d5c299','#66533c');
    for(let i=0;i<28;i++) {
      const ang=-.47+i*.083,x=298+174*Math.cos(ang),y=704+99*Math.sin(ang);
      circ(c,x+2,y+3,9,'#190c087e');
      c.save(); c.translate(x-2,y-2); circ(c,2,2,8,pearl); c.restore();
    }
    flecks(c,9500,60,1,[0,0,W,810]);
    rect(c,0,0,W,810,radial(c,455,418,630,'#060f1100','#0f111000','#170f0c73'));
    return c;
  }
  function mirror(ui) {
    const {s,top,note,bar,sfx,save,solve,tween,hear}=ui;
    const review=!!s.done;
    if(review){s.fog=true;s.hand=true;}
    const base=mirrorArt(),dew=dewArt();
    let vanity=null,dy=0;
    function size(w,h) {
      dy=w&&h&&w/h<1.2?150:0;
      if(dy&&!vanity)vanity=vanityArt();
      return [W,H+2*dy];
    }
    const centers=[[343,250],[557,250]], letters=['塔','北'], pieces=Array.from('樓北西塔東台');
    let lamp=[450,255], prev=null, flash=s.fog?1:0, small=s.hand?1:0, hidden=null;
    const cells=17, n=cells*cells;
    if(!Array.isArray(s.glints)||s.glints.length!==2||s.glints.some(g=>typeof g!=='string'||g.length!==n||/[^01]/.test(g)))s.glints=['0'.repeat(n),'0'.repeat(n)];
    if(review)s.glints=['1'.repeat(n),'1'.repeat(n)];
    const pct=k=>Math.round((s.glints[k].split('1').length-1)*100/n);
    const complete=k=>pct(k)>=52;
    const found=()=>Number(complete(0))+Number(complete(1));
    const ready=()=>found()===2;
    function gauge() {
      if(!s.fog) note('玻璃上有油跡的地方，不容易起霧。');
      else if(!ready()) note('找到 '+found()+' / 2 字　·　沿兩處微亮的斑痕來回掃過。','','方向鍵移動光束');
      else if(!s.hand) note('筆畫左右顛倒。再用一面鏡子，就能反讀。');
      else note('依手鏡裡的字序選兩塊字牌。');
    }
    function setup() {
      if(review) {
        top('複查','將手鏡放下或拿起，對照鏡面上的字跡。',s.hand?'手鏡上的正字是北塔。按空白鍵放下手鏡。':'玻璃上有兩個反字，按空白鍵拿起手鏡。','push');
        bar(bank(button('review',s.hand?'放下手鏡':'拿起手鏡','main')));
        note(s.hand?'手鏡裡的兩個字是「北塔」。':'左邊是反寫的「塔」，右邊是反寫的「北」。');
        return;
      }
      if(!s.fog) {
        top('01 / 03','鏡面像被人擦過。靠近一點，朝玻璃呵氣。','化妝鏡，按空白鍵呵氣。','push');
        bar(bank(button('fog','朝鏡面呵氣','main')));
      } else if(!ready()) {
        top('02 / 03','拖動光束，讓霧裡的兩個字浮現。','在化妝鏡上拖曳，或用方向鍵將光束移向鏡面中心偏左與偏右。');
        bar(bank(button('left','←','key','向左照'),button('up','↑','key','向上照'),button('down','↓','key','向下照'),button('right','→','key','向右照')));
      } else if(!s.hand) {
        top('03 / 03','有人在玻璃上寫了鏡像字。拿起手鏡看看。','兩個反字，按空白鍵拿起手鏡。','push');
        bar(bank(button('hand','拿起手鏡','main')));
      } else {
        top('03 / 03','這兩個字指向哪裡？依序選取字牌。','手鏡上的字由左向右讀作北、塔。','done');
        bar(bank(...pieces.map((p,i)=>button('pick'+i,p,'key'))));
        hear('手鏡上的字由左向右讀作北、塔。');
        hidden=null;
      }
      gauge();
    }
    function breathe() {
      if(s.fog)return;
      s.fog=true; sfx('glass'); setup(); save(true);
      tween(970,v=>{flash=v;});
    }
    function shine(x,y) {
      if(!s.fog||ready()) return;
      const was=found(),old=s.glints.slice();
      x=clamp(x,128,772); y=clamp(y,58,452); lamp=[x,y];
      sweep(x,y,prev,36,(u,v)=>{
        centers.forEach(([cx,cy],k)=>{
          if(complete(k)||dist(cx,cy,u,v)>204)return;
          const flags=s.glints[k].split('');
          for(let i=0;i<n;i++) {
            const xx=cx-80+(i%cells)*10,yy=cy-80+10*Math.floor(i/cells);
            if(dist(xx,yy,u,v)<74)flags[i]='1';
          }
          s.glints[k]=flags.join('');
          if(complete(k))s.glints[k]='1'.repeat(n);
        });
      });
      prev=lamp;
      if(found()>was) {sfx('clue'); setup();}
      if(old[0]!==s.glints[0]||old[1]!==s.glints[1])save();
    }
    function action(id) {
      if(review){
        const old=small;
        s.hand=!s.hand;sfx('glass');setup();
        tween(490,v=>{small=old+((s.hand?1:0)-old)*v;});return;
      }
      if(id==='fog')return breathe();
      if(id==='hand'&&ready()&&!s.hand) {
        s.hand=true; sfx('glass'); save(true); setup();
        tween(560,v=>{small=v;}); return;
      }
      if(id.startsWith('pick')&&s.hand) {
        const chosen=+id.slice(4);
        if(hidden===null) {
          hidden=chosen;
          ui.get('[data-do="'+id+'"]').setAttribute('aria-pressed','true');
          note('「'+pieces[chosen]+'　＿」　再選一字，或點同一字取消。');
          sfx(); return;
        }
        const first=hidden;
        ui.get('[data-do="pick'+first+'"]').setAttribute('aria-pressed','false');
        hidden=null;
        if(first===chosen) { gauge(); sfx(); return; }
        if(pieces[first]+pieces[chosen]==='北塔') solve('北塔。有人刻意把這個地名留在鏡面上。');
        else {sfx('error'); note('「'+pieces[first]+pieces[chosen]+'」不對。對照手鏡，由左往右再讀一次。','warn');}
        return;
      }
      const key='Arrow'+id.charAt(0).toUpperCase()+id.slice(1);
      if(move[key]) step(key);
    }
    function step(k) {
      const [dx,dy]=move[k]; prev=lamp;
      shine(lamp[0]+dx*34,lamp[1]+dy*34);
      prev=null;
    }
    function ink(c,x,y,letter,reverse) {
      c.save(); c.translate(x,y); c.scale(reverse?-1:1,1); c.rotate(letter==='北'?.048:-.06);
      txt(c,letter,1,2,154,'#f0fff1b5',handwriting,600);
      txt(c,letter,0,0,154,'#234749',handwriting,600);
      txt(c,letter,-1,-1,154,linear(c,0,-90,0,75,'#2d433f','#203637','#324a47'),handwriting,600);
      c.restore();
    }
    function draw(c) {
      if(dy){ image(c,vanity,0,0,W,810); c.translate(0,dy); }
      image(c,base); if(!s.fog)return;
      c.globalAlpha=flash; image(c,dew); c.globalAlpha=1;
      for(let k=0;k<2;k++){
        const [x,y]=centers[k];
        c.save();
        if(!complete(k)){
          c.beginPath();
          for(let i=0;i<n;i++)if(s.glints[k][i]==='1') c.rect(x-85+i%cells*10,y-85+Math.floor(i/cells)*10,10.3,10.3);
          c.clip();
        }
        ink(c,x,y,letters[k],true); c.restore();
      }
      if(!ready()) {
        const [x,y]=lamp;
        c.save(); plaque(c,109,41,682,428,40); c.clip(); c.globalCompositeOperation='screen';
        circ(c,x,y,137,radial(c,x,y,137,'#f5c7864d','#ffd9886b','#fde3aa30','#fdca6e00'));
        c.restore();
        circ(c,x,y,74,null,'#211e1569',2); circ(c,x,y,72,null,'#fffad999',2);
        for(let i=0;i<4;i++) {
          const a=i*TAU/4;
          ln(c,[x+Math.cos(a)*65,y+Math.sin(a)*65,x+Math.cos(a)*79,y+Math.sin(a)*79],'#fff5cc',3);
        }
      }
      if(s.hand||small>0) {
        c.save(); c.translate(0,432*(1-small));
        const brass=linear(c,190,112,700,380,'#8f6338','#f3d998','#9c6938','#edce8a','#83502e');
        poly(c,[551,364,640,545,649,553,679,541,683,529,600,355],brass,'#3c281c',4);
        ln(c,[572,374,645,526],'#fee4a9',2);
        plaque(c,189,111,522,290,78,'#0e171962');
        plaque(c,193,100,514,292,79,brass,'#432d1d',3);
        plaque(c,198,105,504,282,77,null,'#ffe4a7',2);
        plaque(c,205,112,490,268,73,linear(c,203,99,656,441,'#c9d4c9','#92ada6','#d3ddd0','#94aba8'),'#53432d',4);
        c.save(); c.clip();
        c.globalAlpha=.55; image(c,dew); c.globalAlpha=1;
        ink(c,343,247,'北',false);ink(c,557,247,'塔',false);
        poly(c,[396,94,474,94,335,389,266,389],'#ffffff2c');
        c.restore();
        for(let x of [226,674]) star(c,x,250,12,'#5c766d');
        c.restore();
      }
    }
    return {
      setup,draw,action,size,
      down(x,y) {
        if(review)return action('review');
        prev=null;
        if(!s.fog)breathe();
        else if(!ready())shine(x,y-dy);
        else if(!s.hand)action('hand');
      },
      drag(x,y) { shine(x,y-dy); },
      up(){prev=null;},
      key(k,repeat) {
        if(review&&(k===' '||k==='Enter')&&!repeat){action('review');return true;}
        if(move[k]&&s.fog&&!ready()){step(k); return true;}
        if((k===' '||k==='Enter')&&!repeat) {
          if(!s.fog)breathe(); else if(!ready())shine(...lamp); else if(!s.hand)action('hand'); else ui.get('[data-do="pick0"]').focus();
          return true;
        }
        return false;
      }
    };
  }

  /* II. Powder, tape and a rotating comparator */
  const files=['葉晴','陸川','沈月白','高啟明'];
  const anchors=[
    [[.56,-.44],[.59,.03],[.23,.63]],
    [[.12,-.62],[.48,.36],[.12,.41]],
    [[.21,-.34],[.49,-.2],[.4,.36]],
    [[.28,-.48],[.71,.19],[.095,.43]]
  ];
  const px=118, py=146;
  // Each impression has its own ridge field, ending points and pressure variation.
  function impression(kind,partial=false) {
    const t=pane(300,352), w=t.canvas.width, h=t.canvas.height;
    const out=t.createImageData(w,h), p=out.data, rand=seed(26+kind);
    const marks=anchors[kind], color=partial?[154,40,19]:[15,44,57];
    const {sin,cos,atan2,sqrt,abs,pow}=Math;
    const coeff=[.05,-.1,.18,-.14][kind];
    for(let j=0,off=0;j<h;j++) for(let i=0;i<w;i++,off+=4) {
      const x=(i-w/2)/(px*D), y=(j-h/2)/(py*D);
      const r=sqrt(x*x*(1-.11*y)+y*y);
      if(r>1.07 || (partial&&x<-.12+.06*sin(y*5)+.025*sin(y*17)))continue;
      const a=x+y*coeff+.019*sin(y*9)+.006*sin(18*x+17*y)+.003*sin(49*y-20*x);
      const b=y+.013*sin(9*x-2*y)+.004*cos(25*x+14*y);
      let field;
      if(kind===0) {
        field=21*b+7.2*Math.exp(-6*pow(a-.2*b,2))*(1.08-.4*b*b);
      } else if(kind===1) {
        const u=a-.14+.28*b*b-.095*sin(3*b), v=b-.06+.12*sin(4*a);
        field=15.7*sqrt(u*u+v*v*1.65)-atan2(v,u)/Math.PI;
      } else if(kind===2) {
        const u=a+.07+.36*b-.14*b*b,v=b+.18;
        field=18.5*sqrt(u*u+Math.min(.83*v,.068)**2)+v*2.35;
      } else {
        const u=a+.085+.37*b*b+.18*b,v=b+.045+.058*sin(3*a+1);
        field=18.9*sqrt(u*u+v*v*.81)+atan2(v,u)/Math.PI-2*b*b;
      }
      let nearest=99;
      for(let m=0;m<3;m++) {
        const dx=x-marks[m][0],dy=y-marks[m][1];
        const d2=dx*dx+dy*dy; nearest=Math.min(nearest,d2);
        field+=(m===1?-1:1)*atan2(dy,dx)/TAU;
      }
      const fuzz=sin(x*23+2*sin(9*y))*sin(y*31+.24*sin(40*x));
      const grain=rand();
      const edge=clamp((1-r+.024*fuzz+.012*sin(x*63+y*38)+.039*(grain-.5))*15,0,1);
      const wave=cos(field*TAU)+.13*fuzz+.22*sin(x*24+y*35)*sin(y*13)-.07+grain*.24;
      let density=edge*clamp(2.05*wave+.44,0,1)*(.7+grain*.3+.13*fuzz);
      if(nearest<.0003 || grain<.028)density*=.18;
      p[off]=color[0]; p[off+1]=color[1]; p[off+2]=color[2]; p[off+3]=Math.round(clamp(density,0,1)*255);
    }
    t.putImageData(out,0,0);
    return t;
  }
  function printMark(c,x,y,which,type='record') {
    if(type==='match') {
      circ(c,x,y,16,'#ffecc286','#1c6057',2.5);
      ln(c,[x-6,y,x-1,y+5,x+7,y-6],'#134a42',3);
      return;
    }
    const amber=type==='tape',r=amber?14:10,tone=amber?'#aa3216':'#112e3d';
    c.save();
    circ(c,x,y,r,null,'#fff7d8',5);
    if(amber)c.setLineDash([5,2]);
    circ(c,x,y,r,null,tone,2.8); c.setLineDash([]);
    const ang=[0,1,2][which]*TAU/3-Math.PI/2;
    const sx=x+(r+7)*Math.cos(ang),sy=y+(r+7)*Math.sin(ang);
    circ(c,sx,sy,4.2,tone,'#fff5d7',1.4);
    c.restore();
  }
  function canisterArt() {
    const b=pane(),r=seed(9040);
    pad(b,'#39433a');
    b.save(); b.translate(99,196); b.rotate(-.23);
    rect(b,-121,-120,288,368,'#10161287');
    rect(b,-125,-132,288,368,'#c0ac84','#352d1c',2);
    rect(b,-117,-124,272,352,'#cbb589','#8c704c',1.5);
    txt(b,'放 映 紀 錄',5,-84,28,'#512f27',serif,700);
    for(let i=0;i<10;i++)ln(b,[-116,-53+27*i,151,-53+27*i],'#6d573f');
    for(let x of [-65,-10,52])ln(b,[x,-53,x,190],'#6d573f');
    txt(b,'銀  星',-44,164,24,'#924231',serif,700);
    rect(b,-95,143,100,39,null,'#924231',3);
    b.restore();
    b.save(); b.translate(754,348); b.rotate(.24);
    rect(b,-88,-199,174,342,'#080b0c88');
    rect(b,-92,-207,174,342,linear(b,-90,0,90,0,'#704b31','#b78754','#61422c'),'#2e2119',3);
    for(let x of [-83,73]) for(let y=-200;y<124;y+=6) ln(b,[x,y,x,y+3],'#d4aa6e',1.5);
    for(let k=0;k<3;k++) {
      const y=-183+k*25;
      rect(b,-51,y,100,14,'#473527','#cca55f');
      rect(b,-49,y+2,96,8,'#c1a47d');
    }
    rect(b,-57,-78,111,183,'#17292b','#4f3828',2);
    rect(b,-46,-65,89,156,null,'#a48d5d',1.2);
    star(b,-1,-31,14);
    for(let i=0;i<3;i++)txt(b,'鑑識組'[i],-1,-1+i*28,21,gold,serif,700);
    b.restore();
    const cx=407,cy=252;
    b.save(); b.translate(cx,cy); b.rotate(.08);
    const edge=linear(b,-230,-120,206,116,'#414645','#f6e6bc','#596464','#354244','#d6d6bd','#28312d','#a3a799');
    circ(b,-1,12,236,'#030a0a9b');
    circ(b,0,6,232,edge,'#081213',4);
    circ(b,0,0,231,edge,'#102527',2);
    circ(b,0,0,224,'#60695e','#e0d8b9',2);
    let sheen=edge;
    if(typeof b.createConicGradient==='function') {
      sheen=ramp(b.createConicGradient(.2,0,0),['#8b998e','#5a6865','#b0b5a0','#7f8980','#cfd0ba','#849289','#5e706b','#d7d4ba','#818d86','#a8b5a8','#8b998e']);
    }
    circ(b,0,0,220,sheen,'#1d282b',4);
    for(let i=0;i<720;i++) {
      b.beginPath(); const a=r()*TAU;
      b.arc(0,0,r()*220,a,a+r()*3.3);
      b.strokeStyle=r()>.5?'#e2e7d31f':'#252e271f'; b.lineWidth=.4+r()*.6; b.stroke();
    }
    for(let rad of [211,204,181,167,159]) {
      circ(b,0,-1,rad,null,'#f8f3ce64',2);
      circ(b,0,1,rad,null,'#31413ea1',2.5);
    }
    for(let i=0;i<270;i++) {
      const a=r()*TAU,u=r()*197,x=Math.cos(a)*u,y=Math.sin(a)*u;
      ln(b,[x,y,x-r()*25,y+r()*12],'#f9f3db51',.4+r()*.6);
    }
    b.rotate(-.26);
    rect(b,-158,41,302,85,'#26282265');
    poly(b,[-157,39,143,39,143,110,130,123,-155,123],'#d8c392','#755c3e',1);
    rect(b,-151,45,287,71,null,'#865c3d98',1);
    rect(b,-150,50,285,2,'#a64134');
    rect(b,-150,109,285,2,'#a64134');
    txt(b,'銀 星 大 戲 院',-48,81,24,'#3e372d',serif,700);
    ln(b,[51,52,51,109],'#875532',1.5);
    txt(b,'35',93,75,25,'#943b2e',mono,800);
    txt(b,'M M',93,97,12,'#943b2e',mono,600);
    b.restore();
    // The ragged corner of the second, red seal remains stuck to the lid.
    b.save(); b.translate(480,179); b.rotate(-.252);
    poly(b,[-120,-66,140,-66,147,-49,143,-36,152,-30,143,-21,148,-13,146,4,153,16,143,32,148,47,140,64,-119,64,-116,54,-124,47,-117,33,-127,17,-118,10,-123,3,-117,-21,-124,-38,-117,-43,-122,-56],'#42221db3');
    poly(b,[-123,-68,139,-68,146,-51,142,-38,151,-32,142,-23,147,-15,145,2,152,14,142,30,147,45,139,62,-122,62,-119,52,-127,45,-120,31,-130,15,-121,8,-126,1,-120,-23,-127,-40,-120,-45,-125,-58],
      linear(b,-80,-61,100,62,'#a53228','#75221e','#982c25','#601f1a'),'#d29c69',1);
    for(let y of [-60,-55,49,54])ln(b,[-120,y,141,y],'#e0aa62ae',y%2?.9:1.8);
    for(let j=0;j<3;j++){
      ln(b,[-111,-44+j*39,-91,-44+j*39],'#eed3a4a5',1);
      ln(b,[109,-44+j*39,129,-44+j*39],'#eed3a4a5',1);
    }
    txt(b,'封',-97,-23,20,'#e7b474',serif,700);
    txt(b,'條',-97,16,20,'#e7b474',serif,700);
    txt(b,'七',119,-23,20,'#e7b474',serif,700);
    txt(b,'卷',119,16,20,'#e7b474',serif,700);
    flecks(b,1750,708,1.2,[-122,-69,264,133]);
    b.restore();
    for(let i=0;i<160;i++) {
      const x=476+(r()-.5)*126,y=173+(r()-.5)*96;
      circ(b,x,y,r()*1.2,'#fff9cf35');
    }
    oval(b,491,182,102,52,-.22,radial(b,488,189,95,'#fdf4c04a','#f6ffe309'));
    flecks(b); shade(b,.68); return b;
  }
  function dustBrush(c,x,y) {
    const r=seed(1912);
    c.save(); c.translate(x,y); c.rotate(-.77);
    const bronze=linear(c,-28,0,28,0,'#3c2e1d','#c38946','#f7d693','#b08551','#4a3522');
    poly(c,[-18,100,-13,240,-8,250,8,250,13,240,18,100],linear(c,-20,0,20,0,'#210d0b','#73321e','#934331','#411911','#211415'),'#201512',2);
    for(let i=0;i<164;i++) {
      const dx=(r()-.5)*111,sy=r()*22-6+Math.abs(dx)*.09;
      c.beginPath();c.moveTo(dx,sy);c.quadraticCurveTo(dx*.62,45,dx*.42,85);
      c.lineWidth=1+r()*1.5;
      c.strokeStyle=linear(c,0,sy,0,82,r()>.4?'#fbf0d5':'#a69671','#978a6d','#3e3426','#2d241b');c.stroke();
    }
    plaque(c,-24,71,48,57,5,bronze,'#2f2018',2);
    for(let dy of [78,84,114,120])ln(c,[-23,dy,23,dy],'#4a3725bc',2);
    c.restore();
  }
  function comparatorArt(tape) {
    const b=pane();
    pad(b);
    // Film envelope and adhesive lift
    b.save(); b.translate(184,250); b.rotate(-.083);
    rect(b,-148,-186,304,402,'#0208088a');
    rect(b,-152,-196,303,404,linear(b,-130,-190,150,210,'#d1bc8e','#e1d1af','#a98e6b'),'#533f28',2);
    rect(b,-142,-187,283,385,null,'#806543',1.6);
    txt(b,'現  場  採  樣',0,-155,26,'#3e372a',serif,700);
    ln(b,[-141,-128,142,-128],'#8a7354',1.2);
    ln(b,[-141,136,142,136],'#8a7354',1.2);
    rect(b,-123,-108,246,225,'#fffce451','#e6d4a9');
    b.save(); b.translate(-18,39); b.rotate(-105*RAD); b.scale(.71,.71);
    image(b,tape,-150,-176,300,352);
    anchors[3].forEach(([x,y],i)=>printMark(b,x*px,y*py,i,'tape'));
    b.restore();
    txt(b,'紅 封 碎 角',0,166,23,'#6e372a',serif,700);
    for(let x of [-132,132]){circ(b,x,-173,4,'#241f19');circ(b,x,181,4,'#241f19');}
    flecks(b,3000,53,1,[-152,-196,303,404]);
    b.restore();
    b.save(); b.translate(604,255);
    const metal=linear(b,-234,-130,226,220,'#483523','#e5bc75','#f7e4a8','#8b663d','#c39561','#69492a','#241b18');
    circ(b,4,10,244,'#03090abb');
    circ(b,0,0,243,metal,'#151110',3);
    circ(b,0,0,237,'#192e2f','#5f4229',2);
    circ(b,0,0,232,null,'#f6d999',1);
    for(let i=0;i<120;i++) {
      const ang=i*TAU/120,dx=Math.sin(ang),dy=-Math.cos(ang);
      const rad=i%5===0?204:214;
      ln(b,[dx*rad,dy*rad,dx*225,dy*225],i%5===0?'#efd9a8':'#a58a61',i%5===0?2:1);
    }
    for(let i=0;i<4;i++){
      const a=i*TAU/4;
      circ(b,Math.sin(a)*214,-Math.cos(a)*214,6,'#ead59d','#866846',1.4);
    }
    circ(b,0,0,201,metal,'#0d191a',2);
    circ(b,0,0,194,radial(b,-12,-40,247,'#fff5d7','#e6d6b5','#aa9267'),'#51372a',3);
    b.save();b.clip();
    for(let p=-180;p<=180;p+=18) {
      ln(b,[p,-198,p,198],'#47736c35');
      ln(b,[-198,p,198,p],'#47736c35');
    }
    flecks(b,5800,92,1,[-190,-190,380,380]);
    b.restore();
    b.restore(); shade(b,.32); return b;
  }
  function prints(ui) {
    const {s,top,note,bar,sfx,save,solve,hear,get,tween}=ui;
    const cols=24,rows=18,n=cols*rows;
    const review=!!s.done;
    if(review){s.powder='1'.repeat(n);s.who=3;s.lifted=true;s.angle=0;}
    const tape=impression(3,true),cache=[],powder=pane(300,352);
    image(powder,tape,0,0,300,352);
    powder.globalCompositeOperation='source-in';rect(powder,0,0,300,352,'#fff8d4');
    let base=null,plate=null;
    let brush=[575,265],prev=null,preview=null,turnRef=null,develop=1,origin=0,active=false,peel=0,particles=[];
    if(typeof s.powder!=='string'||s.powder.length!==n)s.powder='0'.repeat(n);
    if(!Number.isInteger(s.who)||s.who<0||s.who>3)s.who=0;
    if(!Number.isFinite(s.angle))s.angle=-105;
    const angle=()=>preview===null?s.angle:preview;
    const wrap=a=>mod(a+180,360)-180;
    const pct=()=>Math.round((s.powder.split('1').length-1)/n*100);
    const enough=()=>pct()>=68;
    const ready=()=>s.lifted&&s.who===3&&s.angle===0;
    function size(w,h) {
      const span=Math.round(clamp(w/Math.max(h,1)*H,510,900));
      origin=clamp((s.lifted?604:407)-span/2,0,W-span);
      return [span,H];
    }
    function matches() {
      const a=angle()*RAD,ct=Math.cos(a),st=Math.sin(a);
      return anchors[3].map(([x,y],i)=>{
        const [u,v]=anchors[s.who][i];
        return dist(ct*x*px-st*y*py,st*x*px+ct*y*py,u*px,v*py)<7;
      });
    }
    function status() {
      if(review) {
        if(!s.lifted){note('紅封碎角上採到半枚指紋。');return;}
        for(let i=0;i<4;i++)get('[data-do="file'+i+'"]').setAttribute('aria-pressed',''+(s.who===i));
        if(s.who===3)note('高啟明的三個指紋特徵都與採樣吻合。','ok');
        else note(files[s.who]+'的指紋與採樣不符。');
        return;
      }
      if(!s.lifted) {
        const lift=get('[data-do="lift"]'); lift.disabled=!enough();
        if(enough())note('半枚指紋浮現了。貼上膠帶，把紋路轉印下來。','ok');
        else note('顯紋 '+Math.min(99,Math.round(pct()/68*100))+'%　·　來回掃過紅封上的油光。','','方向鍵移動刷子');
        return;
      }
      const count=matches().filter(Boolean).length;
      const text=(angle()>0?'+':'')+Math.round(angle())+'°';
      get('.gla-readout').textContent=text;
      for(let i=0;i<4;i++)get('[data-do="file'+i+'"]').setAttribute('aria-pressed',''+(s.who===i));
      if(count===3) note('三處吻合。核對檔案上的姓名。','ok');
      else note('吻合 '+count+' / 3　·　紅虛圈對準黑實圈。','','左右旋轉，上下翻檔');
      hear(files[s.who]+'，旋轉角度 '+text+'，吻合 '+count+' 處。');
    }
    function setup() {
      if(review) {
        if(s.lifted){
          top('複查','翻看其他人的指紋，或回頭查看紅封碎角。','左右方向鍵切換檔案，空白鍵查看紅封。','push');
          if(!plate)plate=comparatorArt(tape);
          bar(bank(...files.map((p,i)=>button('file'+i,p)))+bank(button('review','看紅封碎角','main')));
        }else{
          top('複查','膠卷盒上的紅封還留著這半枚指印。','按空白鍵回到指紋比對。','push');
          if(!base)base=canisterArt();
          bar(bank(button('review','看指紋比對','main')));
        }
        status();return;
      }
      if(!s.lifted) {
        top('01 / 02','拖曳粉刷，在膠卷盒的紅封碎角上採集指紋。','拖曳刷子或用方向鍵掃過右上方紅封碎角。顯紋完成後按空白鍵取樣。');
        if(!base)base=canisterArt();
        bar(bank(button('lift','用膠帶取樣','main')));
      } else {
        top('02 / 02','對照首映紀念冊留印，轉動圓盤讓兩份指紋重合。','選檔後，以左右方向鍵每次旋轉十五度、上下方向鍵翻檔，三圈對齊時按 Enter 核對。','turn');
        if(!plate)plate=comparatorArt(tape);
        bar(bank(...files.map((p,i)=>button('file'+i,p)))+bank(button('ccw',twist(false),'key','逆時針轉十五度'),'<span class="gla-readout"></span>',button('cw',twist(true),'key','順時針轉十五度'),button('check','核對','main')));
      }
      status();
    }
    function apply(x,y) {
      if(s.lifted||enough())return;
      x=clamp(x,184,625); y=clamp(y,35,464);
      brush=[x,y];
      const flags=s.powder.split('');
      sweep(x,y,prev,26,(u,v)=>{
        for(let i=0;i<n;i++) {
          const a=383+(i%cols)*8,b=106+Math.floor(i/cols)*8;
          if(dist(a,b,u,v)<45)flags[i]='1';
        }
        particles.push([u,v]);
      });
      particles=particles.slice(-18);
      const was=pct(); s.powder=flags.join(''); prev=brush;
      if(pct()!==was){
        if(enough()) {s.powder='1'.repeat(n); sfx('clue'); tween(400,p=>{develop=p;});}
        else if(Math.floor(pct()/19)>Math.floor(was/19))sfx('tick');
        status(); save();
      }
    }
    function setAngle(a) {
      const old=s.angle;
      s.angle=wrap(Math.round(a/15)*15); preview=null;
      if(old!==s.angle)sfx(ready()?'clue':'tick');
      save(); status();
    }
    function action(id) {
      if(review) {
        if(id.startsWith('file')&&s.lifted){s.who=+id.slice(4);sfx('paper');status();}
        else if(id==='review'){s.lifted=!s.lifted;sfx('paper');setup();ui.fit();}
        return;
      }
      if(id==='lift'&&!s.lifted&&enough()) {
        s.lifted=true; sfx('paper'); save(true);
        setup(); ui.fit();
        tween(500,v=>{peel=1-v;},()=>{base=null;});
      } else if(s.lifted) {
        if(id.startsWith('file')) {
          s.who=+id.slice(4); sfx(ready()?'clue':'paper'); status(); save();
        } else if(id==='cw'||id==='ccw') setAngle(s.angle+(id==='cw'?15:-15));
        else if(id==='check') {
          if(ready())solve('高啟明。三處特徵點與半枚指紋完全吻合。');
          else {
            sfx('error');
            note('還有圈記錯開。轉動膠片，或換另一份檔案。','warn');
          }
        }
      }
    }
    function down(x,y) {
      if(review)return action('review');
      x+=origin; prev=null;
      if(!s.lifted)return apply(x,y);
      const dx=x-604,dy=y-255,d=Math.hypot(dx,dy);
      if(d>251)return;
      turnRef={x,y,ang:Math.atan2(dy,dx)/RAD,base:s.angle,straight:d<54,rim:d>183,moved:false};
      active=true;
    }
    function drag(x,y) {
      if(review)return;
      x+=origin;
      if(!s.lifted)return apply(x,y);
      if(!active||!turnRef)return;
      const q=turnRef;
      if(Math.hypot(x-q.x,y-q.y)<4&&!q.moved)return;
      q.moved=true;
      const a=q.straight?(x-q.x)*.72:Math.atan2(y-255,x-604)/RAD-q.ang;
      preview=wrap(q.base+a);
      status();
    }
    function up() {
      if(active&&s.lifted&&turnRef) {
        if(!turnRef.moved&&turnRef.rim)setAngle(turnRef.ang+90);
        else setAngle(angle());
      }
      prev=null; active=false; turnRef=null;
    }
    function key(k,repeat) {
      if(review) {
        if((k===' '||k==='Enter')&&!repeat){action('review');return true;}
        if(s.lifted&&move[k]){action('file'+mod(s.who+move[k][0]+move[k][1],4));return true;}
        return false;
      }
      if(!s.lifted){
        if(move[k]) {
          prev=brush; apply(brush[0]+move[k][0]*21,brush[1]+move[k][1]*21); prev=null;
          return true;
        }
        if((k===' '||k==='Enter')&&!repeat) { if(enough())action('lift'); else apply(...brush); return true; }
      } else {
        if(k==='ArrowLeft'||k==='ArrowRight') {action(k==='ArrowLeft'?'ccw':'cw');return true;}
        if(k==='ArrowUp'||k==='ArrowDown') {action('file'+mod(s.who+(k==='ArrowUp'?-1:1),4));return true;}
        if(/^[1-4]$/.test(k)) { action('file'+(+k-1));return true; }
        if((k===' '||k==='Enter')&&!repeat){action('check');return true;}
      }
      return false;
    }
    function powderView(c) {
      image(c,base); c.save();
      if(!enough()) {
        c.beginPath();
        for(let i=0;i<n;i++)if(s.powder[i]==='1')c.rect(379+(i%cols)*8,102+Math.floor(i/cols)*8,8.4,8.4);
        c.clip();
      }
      c.save();
      c.translate(488,205);c.rotate(-105*RAD); c.scale(.57,.57);
      image(c,powder,-150,-176,300,352);
      c.restore(); c.restore();
      if(!enough()) {
        const r=seed(12);
        for(const [x,y] of particles)for(let i=0;i<35;i++) {
          const a=TAU*r(),m=49*r();
          circ(c,x+m*Math.cos(a),y+m*Math.sin(a),r()*1.8+.33,'#eee4bd79');
        }
        circ(c,brush[0],brush[1],46,null,'#fffcd5a4',1.4);
        dustBrush(c,...brush);
      } else {
        c.save(); c.translate(483,171); c.rotate(-15*RAD);
        c.globalAlpha=s.lifted?.5:.22+.3*develop;
        rect(c,-116,-76,232,152,'#fffad655','#f6ebc3',2);
        ln(c,[-111,72,-111,-72,115,-72],'#ffffed',3);
        c.restore();
      }
    }
    function comparator(c) {
      image(c,plate);
      c.save();c.translate(604,255);
      const a=angle()*RAD;
      if(!cache[s.who])cache[s.who]=impression(s.who);
      image(c,cache[s.who],-150,-176,300,352);
      c.save(); c.rotate(a);
      poly(c,[-27,-168,58,-158,142,-82,143,85,78,155,-34,167],'#fff2c226','#aa674c99',1.2);
      image(c,tape,-150,-176,300,352);
      poly(c,[-14,-233,14,-233,0,-195],'#e7ae58','#432b19',2);
      circ(c,0,-225,4,'#782c1e');
      c.restore();
      const match=matches();
      anchors[s.who].forEach(([x,y],i)=>printMark(c,x*px,y*py,i,match[i]?'match':'record'));
      c.save();c.rotate(a);
      anchors[3].forEach(([x,y],i)=>{if(!match[i])printMark(c,x*px,y*py,i,'tape');});
      c.restore();
      c.restore();
    }
    function draw(c) {
      c.translate(-origin,0);
      if(!s.lifted)powderView(c);
      else {
        comparator(c);
        if(peel>0&&base){ c.globalAlpha=peel; powderView(c); }
      }
    }
    return {size,setup,action,down,drag,up,key,draw};
  }

  /* III. Two plans from different years */
  const walks=[
    [32,33,25,26,18,19,11,12,13,21,22,14,6,7],
    [32,24,16,17,9,10,2,3,4],
    [9,8,0,1],
    [33,34,35,36,37,29,30,31,23,15],
    [26,27],[13,5],[12,20],[30,38,39]
  ];
  const closures=[[3,11],[4,5],[17,18],[10,11],[27,19],[23,22],[29,21],[15,7]];
  const routes=walks.flatMap(path=>path.slice(1).map((n,i)=>[path[i],n]));
  const linked=(pairs,a,b)=>pairs.some(([m,n])=>(m===a&&n===b)||(m===b&&n===a));
  const northInk='#dbeadf';
  function blueprint(h) {
    const b=pane(W,h), r=seed(1957);
    const Y=n=>n*h/H;
    rect(b,0,0,W,h,radial(b,431,Y(230),631,'#20515b','#143c49','#0a2334','#071922'));
    for(let i=0;i<W;i+=14) ln(b,[i,0,i,h],i%70?'#c3ece316':'#c3ece32e');
    for(let i=0;i<h;i+=14) ln(b,[0,i,W,i],i%70?'#c3ece316':'#c3ece32e');
    rect(b,12,12,W-24,h-24,null,'#bfd4c790',1.5);
    rect(b,17,17,W-34,h-34,null,'#bfd4c775',.8);
    for(let x=44;x<870;x+=22){
      ln(b,[x,12,x,x%66?18:22],'#b6cfbd75');
      ln(b,[x,h-12,x,h-(x%66?18:22)],'#b6cfbd75');
    }
    const line='#d4ece38f',faint='#dcf2e85e',wall='#b7d5d294';
    function wallLine(points,l=2) {
      const p=points.map((n,i)=>i%2?Y(n):n);
      ln(b,p,wall,l+3); ln(b,p,'#14323b',l);
    }
    function chalkbox(x,y,w,d,small=false){
      rect(b,x,Y(y),w,Y(d),null,small?faint:line,small?1.3:2.1);
    }
    // The newer plan shows walls and seats. The tracing carries passageways.
    wallLine([57,451,57,65,172,65,172,50,340,50,340,35,551,35,551,50,696,50,696,61,846,61,846,451,623,451,623,470,236,470,236,451,57,451],4);
    wallLine([57,290,244,290,244,202,650,202,650,299,846,299]);
    wallLine([150,65,150,290]); wallLine([57,193,150,193]);
    wallLine([58,363,238,363,238,450]); wallLine([150,329,150,363]);
    wallLine([244,202,244,88,366,88,366,50]);
    wallLine([545,49,545,88,650,88,650,202]);
    wallLine([244,144,342,144,342,202]); wallLine([546,202,546,144,650,144]);
    wallLine([742,62,742,298]); wallLine([742,201,846,201]);
    wallLine([846,364,651,364,651,451]); wallLine([744,364,744,451]);
    wallLine([242,290,242,364,275,396,619,396,651,364,651,299]);
    for(let x of [161,661]){
      chalkbox(x,214,69,65,true);
      for(let k=1;k<=8;k++)ln(b,[x,Y(214+7*k),x+69,Y(214+7*k)],faint);
      ln(b,[x+35,Y(218),x+35,Y(274),x+30,Y(267)],line,1.5);
    }
    for(let x of [262,588]){
      chalkbox(x,100,48,32,true);
      for(let k=0;k<4;k++) {
        const xx=x+5+k*12;
        circ(b,xx,Y(116),4,null,faint,1);
      }
    }
    function doorway(x,y) {
      const rr=25;
      b.beginPath(); b.arc(x,Y(y),rr,-Math.PI/2,0); b.strokeStyle=line; b.lineWidth=1.3; b.stroke();
      ln(b,[x,Y(y)-rr,x,Y(y)],line,1.8);
      ln(b,[x,Y(y),x+rr,Y(y)],'#19434b',5);
    }
    for(const [x,y] of [[95,193],[185,363],[702,364],[787,201],[370,202],[495,202]])doorway(x,y);
    chalkbox(347,91,195,92);chalkbox(355,99,179,76,true);
    for(let x=363;x<529;x+=14)ln(b,[x,Y(168),x+4,Y(175)],faint);
    txt(b,'舞　台',445,Y(133),22,'#dbeee88a',serif,600);
    for(let k=0;k<10;k++) {
      const from=328-5*k,to=572+5*k;
      const y=218+k*14;
      b.beginPath(); b.moveTo(from,Y(y));
      b.quadraticCurveTo(450,Y(y+49),to,Y(y)); b.lineWidth=1;b.strokeStyle=faint; b.stroke();
      for(let j=from+8;j<to-5;j+=13) {
        if(Math.abs(j-450)<12||Math.abs(j-450)>91&&Math.abs(j-450)<108)continue;
        const t=(j-from)/(to-from),yy=y+98*(1-t)*t;
        rect(b,j-4,Y(yy+1),8,Y(6),'#c3e1dc32',faint,.8);
      }
    }
    for(let x of [81,819])for(let y of [88,138,239,265,328,381,436]){
      rect(b,x-4,Y(y)-4,8,8,'#0d303a',faint);
    }
    // Paper fold and tiny imperfections
    for(let x of [228,453,676]) {
      rect(b,x-9,0,18,h,linear(b,x-9,0,x+9,0,'#19292a00','#0a182b39','#e8f1d616','#e8f1d600'));
    }
    rect(b,0,h/2-11,W,22,linear(b,0,h/2-11,0,h/2+11,'#20333500','#091e292f','#e0f8da1c','#e9ddd600'));
    flecks(b,24500,86,1.6,[0,0,W,h]);
    for(let i=0;i<20;i++){
      const x=r()*W,y=r()*h;
      ln(b,[x,y,x+r()*112,y+15-r()*38],'#def4e525',r());
    }
    return b;
  }
  function rose(c,x,y,color) {
    circ(c,x,y,24,'#132932e3',color,1.4);
    poly(c,[x,y-27,x+8,y+11,x,y+5,x-8,y+11],color);
    ln(c,[x,y+6,x,y+20],color,2);
    for(let k of [-1,1])ln(c,[x+k*12,y,x+k*27,y],color,1.8);
    txt(c,'北',x+44,y+1,21,color,serif,700);
  }
  function plans(ui) {
    const {s,top,note,bar,sfx,save,solve,hear,get,tween}=ui;
    let h=H,b=null,trace=null,offset=0,grab=null,last=null,bad=null,badStrength=0,fin=false;
    const path=()=>s.route;
    const head=()=>path()[path().length-1];
    if(!Number.isFinite(s.offsetX))s.offsetX=96;
    if(!Number.isFinite(s.offsetY))s.offsetY=-54;
    if(typeof s.invert!=='boolean')s.invert=true;
    if(!Array.isArray(s.route)||s.route.length>40||new Set(s.route).size!==s.route.length||s.route[0]!==32||!s.route.every((p,i,a)=>i===0||linked(routes,p,a[i-1])))s.route=[32];
    if(head()===7)s.route.pop();
    const review=!!s.done;
    if(review){s.registered=true;s.route=walks[0].slice();s.offsetX=s.offsetY=0;s.invert=false;}
    const xy=i=>[100+i%8*100,(87+84*Math.floor(i/8))*h/H];
    const marks=()=>[[129,106*h/H],[606,167*h/H],[754,393*h/H]];
    const arrows=()=>bank(button('left','←','key','向左'),button('up','↑','key','向上'),button('down','↓','key','向下'),button('right','→','key','向右'));
    const edges=routes.concat(closures);
    const all=[...new Set(edges.flat())];
    const adjacent=(node,k)=>{
      const [dx,dy]=move[k];
      if(!dx||((node%8+dx)>=0&&(node%8+dx)<8))return node+dx+dy*8;
      return -1;
    };
    function inkTrace() {
      const p=pane(W,h),g='#e8c388';
      poly(p,[29,27,861,27,876,43,876,h-35,869,h-25,30,h-25,23,h-40,23,41],
        linear(p,0,0,W,h,'#fce0a72a','#a2a2842a','#f6de9f23'),g,1.8);
      rect(p,30,34,W-60,h-66,null,'#edce924a',1);
      for(let i=0;i<7;i++){
        const x=i*114+105;
        ln(p,[x,37,x,49],'#e0c48d9f'); ln(p,[x,h-35,x,h-47],'#e0c48d9f');
      }
      p.save();p.globalAlpha=.53;
      for(const [m,n] of edges) {
        const [x,y]=xy(m), [u,v]=xy(n);
        ln(p,[x,y,u,v],'#2631307d',17);
        p.setLineDash([8,5]);
        ln(p,[x,y,u,v],g,3);p.setLineDash([]);
        if(x===u){
          ln(p,[x-8,y,u-8,v],g,1.5);ln(p,[x+8,y,u+8,v],g,1.5);
        } else {
          ln(p,[x,y-8,u,v-8],g,1.5);ln(p,[x,y+8,u,v+8],g,1.5);
        }
      }
      p.restore();
      for(const [x,y] of marks()) {
        circ(p,x,y,26,'#1e301e3d','#2f271b',6);
        circ(p,x,y,26,null,'#ffe0a0',4);
        circ(p,x,y,20,null,'#ffe0a0',1.4);
        for(let a=0;a<4;a++) {
          const u=Math.cos(a*TAU/4),v=Math.sin(a*TAU/4);
          ln(p,[x+u*23,y+v*23,x+u*34,y+v*34],'#ffe0a0',2);
        }
      }
      rose(p,514,280*h/H,'#ffdc8a');
      txt(p,'舊　圖',515,326*h/H,22,'#ffdc8a',serif,700);
      flecks(p,4500,22,1,[28,28,W-56,h-56]);
      return p;
    }
    function size(w,available) {
      const newH=w&&available&&w/available<1.27?752:H;
      if(h!==newH||!b) {
        h=newH; b=blueprint(h);
        trace=s.registered?null:inkTrace();
      }
      return [W,h];
    }
    function status() {
      if(fin)return;
      if(!s.registered) {
        const remaining=Math.hypot(s.offsetX,s.offsetY);
        if(s.invert)note('兩枚指北針朝著相反方向。','','空白鍵倒轉，方向鍵移動');
        else if(remaining>68)note('指北針已同向。移動舊圖，讓三枚十字都落進金環。','','方向鍵微調');
        else note('快對準了。微調位置，讓金環的中心壓在十字上。','','方向鍵微調');
        const dir=(n,p,q)=>Math.abs(n)<.5?'':(n>0?p:q)+Math.round(Math.abs(n))+'格。';
        hear((s.invert?'指北針朝下。':'指北針已朝上。')+dir(s.offsetX/24,'向左','向右')+dir(s.offsetY/18,'向上','向下'));
      } else {
        const prev=path()[path().length-2];
        const opts=Object.keys(move).filter(k=>linked(routes,head(),adjacent(head(),k))&&adjacent(head(),k)!==prev);
        const names={ArrowRight:'右',ArrowLeft:'左',ArrowUp:'上',ArrowDown:'下'};
        get('[data-do="back"]').disabled=get('[data-do="start"]').disabled=path().length<=1;
        if(!opts.length)note('這條路走不通。點剛才的路口退回去。','warn');
        else note('從化妝間出發，避開打叉的封牆。','','方向鍵移動，退格鍵回頭');
        hear('目前走了 '+(path().length-1)+' 段。'+(opts.length?'可向'+opts.map(k=>names[k]).join('、')+'。':'死路，請回頭。'));
      }
    }
    function setup() {
      if(review) {
        top('複查','切換疊圖與步行路線，對照戲院改建前後的通道。','按空白鍵切換疊圖和路線。','push');
        bar(bank(button('review',s.registered?'看兩張疊圖':'看步行路線','main')));
        note(s.registered?'暗道把化妝間和北塔舊放映室連了起來。':'三枚定位記號重合，舊通道的位置一目了然。');
        return;
      }
      if(!s.registered) {
        top('01 / 02','疊合兩張平面圖，將舊圖的三個金環套上白色十字。','拖動舊圖對齊三處定位點。空白鍵倒轉舊圖，方向鍵微調。','turn');
        bar(bank(button('flip','倒轉舊圖','main'))+arrows());
      } else {
        top('02 / 02','沿虛線拖曳或逐點連線，找出通往北塔舊放映室的暗道。','從化妝間到北塔。沿虛線用方向鍵移動，退格鍵回頭。');
        bar(arrows()+bank(button('back','退一步'),button('start','重畫')));
      }
      status();
    }
    function register(tolerance) {
      if(s.registered)return;
      if(!s.invert&&Math.hypot(s.offsetX,s.offsetY)<=tolerance) {
        s.offsetX=0;s.offsetY=0;s.registered=true;
        trace=null; offset=0;grab=null;last=null;
        setup(); note('兩圖吻合。新圖封住了幾條舊路，仔細看每一個路口。','ok');
        sfx('clue');save(true);
      } else {status();save();}
    }
    function turn() {
      if(s.registered)return;
      s.invert=!s.invert;
      sfx('paper'); register(18);
      if(!s.registered) {
        tween(430,v=>{offset=(1-v)*Math.PI;});
      }
    }
    function shift(x,y) {
      s.offsetX=clamp(x,-248,248);s.offsetY=clamp(y,-154,154);
    }
    function advance(node,strict=false) {
      if(fin||node===head())return;
      const past=path().indexOf(node);
      if(past!==-1&&(strict||past===path().length-2)) {
        s.route=path().slice(0,past+1); sfx('tick');bad=null;status();save();return;
      }
      if(linked(routes,head(),node)) {
        path().push(node); bad=null;
        if(node===7) {
          fin=true; solve('化妝間與北塔舊放映室之間，果然還有一條暗道。');
        } else { sfx('tick');status();save(); }
        return;
      }
      const blocked=linked(closures,head(),node);
      if(!strict&&!blocked)return;
      const [x,y]=xy(head()),[u,v]=node>=0&&node<40?xy(node):xy(head());
      if(bad&&bad.node===node&&!strict)return;
      bad={x:blocked?(x+u)/2:x,y:blocked?(y+v)/2:y,node};
      sfx('error');note(blocked?'這段已經封死，從上個路口繞過去。':'兩處沒有直接相連，沿虛線走到相鄰的圓點。','warn');
      tween(690,v=>{badStrength=1-v;});
    }
    function direction(k) {
      if(!s.registered) {
        const [dx,dy]=move[k]; shift(s.offsetX+24*dx,s.offsetY+18*dy);
        sfx('tick'); register(17); return;
      }
      advance(adjacent(head(),k),true);
    }
    function action(id) {
      if(review){
        s.registered=!s.registered;
        if(!s.registered&&!trace)trace=inkTrace();
        sfx('paper');setup();return;
      }
      if(id==='flip')return turn();
      if(id==='back'||id==='start') {
        if(path().length>1)advance(id==='back'?path()[path().length-2]:32,true);
        return;
      }
      const k='Arrow'+id.charAt(0).toUpperCase()+id.slice(1);
      if(move[k])direction(k);
    }
    function key(k,repeat) {
      if(review){
        if((k===' '||k==='Enter')&&!repeat){action('review');return true;}
        return false;
      }
      if(move[k]){direction(k);return true;}
      if((k===' '||k==='Enter')&&!repeat&&!s.registered){turn();return true;}
      if(k==='Backspace'&&s.registered){action('back');return true;}
      return false;
    }
    function find(x,y,max) {
      let best=null,limit=max;
      for(const node of all) {
        const d=dist(...xy(node),x,y);
        if(d<limit){limit=d;best=node;}
      }
      return best;
    }
    function down(x,y) {
      if(review)return action('review');
      if(!s.registered) {
        grab=[x,y,s.offsetX,s.offsetY];return;
      }
      last=[x,y];
      const p=find(x,y,45);
      if(p!==null)advance(p,true);
    }
    function drag(x,y) {
      if(review)return;
      if(!s.registered) {
        if(!grab)return;
        shift(grab[2]+x-grab[0],grab[3]+(y-grab[1])*H/h);status();save();return;
      }
      if(!last||fin)return;
      sweep(x,y,last,16,(a,b)=>{
        const p=find(a,b,36);if(p!==null)advance(p);
      });
      last=[x,y];
    }
    function up() {
      if(!s.registered&&grab)register(24);
      last=grab=null;
    }
    function header(c) {
      const y1=414*h/H+55;
      const y2=87*h/H-48;
      plaque(c,34,y1-20,139,40,8,'#0d292f','#efcd8a',1.8);
      txt(c,'化妝間',103,y1+1,25,gold,serif,700);
      plaque(c,625,y2-20,239,40,8,'#0d292f','#efcd8a',1.8);
      txt(c,'北塔・舊放映室',745,y2+1,25,gold,serif,700);
    }
    function drawPlans(c) {
      for(const [x,y] of marks()){
        circ(c,x,y,20,'#15303e','#d5e5cf',1.5);
        ln(c,[x-14,y,x+14,y],'#faffef',4.4);
        ln(c,[x,y-14,x,y+14],'#faffef',4.4);
      }
      rose(c,300,241*h/H,northInk);
      txt(c,'現　圖',300,287*h/H,22,northInk,serif,700);
      c.save();c.translate(W/2+s.offsetX,h/2+s.offsetY*h/H); c.rotate((s.invert?Math.PI:0)+offset);
      image(c,trace,-W/2,-h/2,W,h); c.restore();
    }
    function drawPath(c) {
      c.lineCap='round'; c.lineJoin='round';
      for(const [m,n] of edges) {
        const [x,y]=xy(m),[u,v]=xy(n);
        ln(c,[x,y,u,v],'#08202be0',18);
        ln(c,[x,y,u,v],'#a8ae8770',14);
        ln(c,[x,y,u,v],'#173339',11);
      }
      c.setLineDash([7,9]);
      for(const [m,n] of edges) ln(c,[...xy(m),...xy(n)],'#f2d7a4',3);
      c.setLineDash([]);
      for(const [m,n] of closures) {
        const [x,y]=xy(m),[u,v]=xy(n);
        c.save();c.translate((x+u)/2,(y+v)/2);
        plaque(c,-15,-15,30,30,6,'#943d30','#fec894',1.7);
        ln(c,[-7,-7,7,7],'#ffe5b4',3.7);ln(c,[-7,7,7,-7],'#ffe5b4',3.7);
        c.restore();
      }
      if(path().length>1){
        const points=path().flatMap(xy);
        ln(c,points,'#c88b4b66',21);ln(c,points,'#ffa949',9);ln(c,points,'#fff3b8',4);
      }
      const hnode=head();
      for(const node of all) {
        const [x,y]=xy(node);
        const used=path().includes(node),current=node===hnode;
        const choice=linked(routes,hnode,node)&&!used;
        if(node===7||node===32||current) {
          circ(c,x,y,23,'#0e2a2f','#ffe5a3',2.4);
          circ(c,x,y,18,current?'#f0bd6c':'#14373a','#edae68',1.6);
          if(node===7||node===32)star(c,x,y,14,current?'#312816':'#ffe8af');
          else circ(c,x,y,7,'#57371e');
        } else if(used) {
          circ(c,x,y,9,'#f2b95d','#ffebac',2);
        } else {
          circ(c,x,y,13,'#0d2b32',choice?'#fff3a8':'#d8c297',2.7);
          if(choice)circ(c,x,y,6,'#ffdc8a');
        }
      }
      if(bad&&badStrength>0) {
        c.save(); c.globalAlpha=badStrength;
        circ(c,bad.x,bad.y,26+13*(1-badStrength),null,'#ffad80',5); c.restore();
      }
    }
    function draw(c) {
      image(c,b,0,0,W,h);
      if(s.registered)drawPath(c);else drawPlans(c);
      header(c);
    }
    return {size,setup,draw,action,key,down,drag,up};
  }
})();

