// 由 tools/extract-legacy.mjs 自 classic.html 抽出，請勿手動修改。
/* 銀星大戲院 • 票房裡的兩件老東西 */
(() => {
  'use strict';
  let instance=0;
  const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  const rad=a=>a*Math.PI/180;
  const polar=(r,a)=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))];
  const point=(svg,e)=>{
    const m=svg.getScreenCTM();
    if(!m) return [0,0];
    const p=svg.createSVGPoint(); p.x=e.clientX;p.y=e.clientY;
    const q=p.matrixTransform(m.inverse()); return [q.x,q.y];
  };
  const star=(x,y,r)=>'M'+times(10,i=>{const [u,v]=polar(i%2?r*.415:r,-90+i*36);return (x+u).toFixed(1)+' '+(y+v).toFixed(1)+' '})+'Z';
  function paint(uid,name,colors,type='y') {
    const tag=type==='r'?'radialGradient':'linearGradient';
    const angle=type==='r'?'cx=".36" cy=".14" r=".89"':type==='d'?'x2="1" y2=".88"':type==='x'?'x2="1" y2="0"':'x2="0" y2="1"';
    return `<${tag} id="${uid+name}" ${angle}>${colors.split(' ').map((c,i,arr)=>`<stop offset="${i/(arr.length-1)}" stop-color="#${c}"/>`).join('')}</${tag}>`;
  }
  function mount(id,root,api) {
    const host=document.createElement('section');
    host.className='sxd sxd-'+id;
    root.append(host);
    const $=sel=>host.querySelector(sel), $$=sel=>Array.from(host.querySelectorAll(sel));
    let alive=true,done=false;
    const cleanup=[],frames=new Set(),timers=new Set();
    const on=(el,type,fn,opts)=>{
      el.addEventListener(type,fn,opts);
      cleanup.push(()=>el.removeEventListener(type,fn,opts));
    };
    const later=(fn,ms)=>{
      const h=setTimeout(()=>{timers.delete(h);if(alive&&!done)fn()},ms);
      timers.add(h);return h;
    };
    const quiet=()=>document.documentElement.classList.contains('reduced') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function tween(ms,step,end) {
      const t0=performance.now();
      const go=t=>{
        if(!alive||done) return;
        const u=limit((t-t0)/ms,0,1);
        step(u);
        if(u===1) {if(end) end();return}
        const f=requestAnimationFrame(v=>{frames.delete(f);go(v)});frames.add(f);
      };
      go(t0);
    }
    const fire=name=>{if(alive&&!done) api.sfx(name)};
    const solve=()=>{if(alive&&!done){done=true;api.solve()}};
    const save=()=>{if(alive&&!done)api.save()};
    const finish=()=>{
      if(!alive) return;
      alive=false;cleanup.forEach(fn=>fn());frames.forEach(cancelAnimationFrame);timers.forEach(clearTimeout);
      host.remove();
    };
    const msg=(text,tone='')=>{
      const out=$('.sxd-msg');
      if(out.dataset.tone!==tone) out.dataset.tone=tone;
      if(out.textContent!==text) out.textContent=text;
    };
    const uid='sxd'+(++instance)+'-';
    const ctx={host,$,$$,on,later,tween,save,fire,msg,solve,quiet,state:api.state,uid,ink:n=>'url(#'+uid+n+')'};
    try { if(id==='ticket') ticket(ctx); else if(id==='phone') phone(ctx); }
    catch(e){finish();throw e}
    return finish;
  }

  // A linocut of the harbour printed across six pieces. The bill and its
  // perforated stub share the same registration marks and paper grain.
  function ticketArt(c) {
    const {uid:u,ink:g}=c;
    const green='#164c4b',red='#a83728',paper='#ecd5a4';
    const silhouette='M-1 13Q12 12 13 0H862Q862 13 875 13V160A20 20 0 0 0 875 200V347Q862 347 862 360H13Q13 347 0 347V200A20 20 0 0 0 0 160Z';
    const rules=`<g stroke="${green}" fill="none">
      <path stroke-width="3" d="M27 15H848Q849 26 860 26V145Q822 180 860 215V334Q849 334 848 345H27Q26 334 15 334V215Q53 180 15 145V26Q26 26 27 15Z"/>
      <path stroke-width="1.5" d="M30 21H845L854 30V142Q815 180 854 218V330L845 339H30L21 330V218Q60 180 21 142V30Z"/>
      <path stroke="${paper}" stroke-width="3" d="M693 0V360"/>
      <path stroke="#735633" stroke-width="3.5" stroke-dasharray="6 8" d="M693 0V360"/>
      ${times(4,i=>`<g transform="translate(${i%2?835:40} ${i>1?322:38})"><path fill="${green}" d="${star(0,0,11)}"/><circle r="14"/></g>`)}
    </g>`;
    const bill=`<path d="${silhouette}" fill="${g('paper')}"/><g clip-path="${g('outline')}"><path d="${silhouette}" fill="${g('weave')}" opacity=".36"/>${rules}</g>`;
    const horizon=`<g clip-path="${g('coast')}" fill="${green}">
        <circle fill="#c94d36" cx="158" cy="137" r="67"/>
        ${times(14,i=>`<path stroke="${paper}" stroke-width="${.7+i*.11}" d="M88 ${115+i*6}h149"/>`)}
        <path opacity=".45" d="M0 180Q26 180 37 166T67 150L86 160L108 167L134 183L155 175L170 172L183 164L206 152L240 175L275 181V235H0Z"/>
        <path d="M16 206Q60 185 108 200T212 192L274 179V310H16Z"/>
        ${times(19,i=>`<path fill="none" stroke="${paper}" stroke-width="${1+i*.085}" d="M${18-(i%4)*6} ${202+i*5.9}q24 -10 50 -4t48 1t41 -2t48 -2t45 0t43 1"/>`)}
        <path d="M65 199L76 191L86 172L101 172L110 106H132L139 178L157 185L172 197L192 201L208 209L192 215L120 222L75 220L34 224Z"/>
        <path fill="${paper}" d="M105 185L113 111H126L129 183Z"/>
        <path d="M109 126h23v12h-24zM106 151h25v11h-26zM116 172h8v15h-8z"/>
        <path d="M104 106h33v7h-33zM107 102V85L103 82L119 69L136 82L133 85V102Z"/>
        <path fill="${paper}" d="M110 87h5v13h-5zm8 0h6v13h-6zm9 0h3v13h-3z"/>
        <path fill="none" stroke="${green}" stroke-width="2" d="M119 76V60M182 92q9 -6 16 3q4 -13 15 -12M178 106q5 -5 11 1q2 -8 8 -8M56 141q6 -3 12 1q3 -8 8 -7"/>
        <path d="M186 238L235 233L228 241L200 247Z"/>
        <path stroke="${paper}" stroke-width="2" d="M184 232H235L228 241L198 243Z"/>
        <path stroke="${green}" stroke-width="2" d="M210 232V209"/>
        <path fill="${paper}" d="M207 207L192 227H207ZM212 214L225 229H212Z"/>
      </g>`;
    const title=`<g text-anchor="middle" fill="${green}" font-weight="700">
        <text x="458" y="75" font-size="34" letter-spacing="8">銀星大戲院</text>
        <path d="M254 92H665M254 103H665" fill="none" stroke="${green}" stroke-width="1.5"/>
        ${times(2,i=>`<path fill="${red}" d="${star(272+i*374,63,16)}"/><path stroke="${green}" stroke-width="3" d="M${295+i*292} 63h32"/>`)}
        <text x="461" y="185" font-size="68" letter-spacing="3" textLength="401" lengthAdjust="spacingAndGlyphs">《潮汐以南》</text>
        <g transform="translate(460 217)">
         <path d="M-198 0h115m166 0h115" stroke="${red}" stroke-width="2.8"/>
         <path d="M-92 0l16 -6v12zm184 0l-16 -6v12z" fill="${red}"/>
         <text y="12" font-size="31" fill="${red}" letter-spacing="6">首映會</text>
        </g>
        <text x="460" y="289" font-family="Georgia,serif" font-size="49" letter-spacing="4">1968.11.16</text>
        <text x="355" y="325" font-family="Georgia,serif" font-size="15.5" letter-spacing="6.5">SILVER STAR  ★  GRAND CINEMA</text>
        <path stroke="${green}" stroke-width="2" d="M67 314h56m465 0h79M67 321h56m465 0h79"/>
      </g>`;
    const stub=`<g font-weight="700" text-anchor="middle" fill="${green}">
        <text x="773" y="76" font-size="29" letter-spacing="3" fill="${red}">貴賓票</text>
        <path fill="none" stroke="${green}" stroke-width="2" d="M710 94H837M710 102H837"/>
        <text x="775" y="159" font-size="54" font-family="Georgia,var(--sxd-serif)">B<tspan font-size="30"> 排</tspan></text>
        <text x="775" y="223" font-size="53" font-family="Georgia,var(--sxd-serif)">07<tspan font-size="30">座</tspan></text>
        <path fill="none" stroke="${green}" stroke-width="1.7" d="M710 244H837M710 300H837"/>
        <text x="766" y="324" font-family="Georgia,serif" font-size="14" letter-spacing="2">B • 07</text>
      </g>`;
    return `<defs aria-hidden="true">
      ${paint(u,'paper','c7a66f ebd29e f9e6b7 f0dda9 e5c388 f0d59f dab678','d')}
      ${paint(u,'bronze','705024 d4a455 f9e8af a36b2a f4cc83 835223 372419')}
      ${paint(u,'handle','521a17 973827 c25d3d 792420 4c1314 2c0d0b')}
      ${paint(u,'iron','231917 b39160 f0e2b8 53453a 998462 3e2e20','d')}
      <pattern id="${u}weave" width="92" height="91" patternUnits="userSpaceOnUse">
       ${times(55,i=>`<path stroke="${i%4?'#8a6226':'#fff8d3'}" opacity="${.17+(i%11)/27}" stroke-width="${.4+(i%5)*.3}" d="M${i*41%92} ${i*i*7%91}l${2+i%3} ${1-i%4}"/>`)}
       ${times(7,i=>`<path fill="none" stroke-width=".5" stroke="#866c40" opacity=".43" d="M0 ${i*13}q23 -6 46 0t46 0"/>`)}
      </pattern>
      <clipPath id="${u}outline"><path d="${silhouette}"/></clipPath>
      <clipPath id="${u}coast"><rect x="55" y="37" width="178" height="256" rx="89"/></clipPath>
      <mask id="${u}punched" maskUnits="userSpaceOnUse" x="-2" y="-2" width="880" height="364">
       <path d="M-2 -2H878V362H-2Z" fill="#fff"/><path d="${star(802,269.3,15.6)}" fill="#000"/>
      </mask>
      <g id="${u}front">
        ${bill}
        <g clip-path="${g('outline')}">
          <rect x="50" y="32" width="188" height="266" rx="94" fill="none" stroke="${green}" stroke-width="1.7"/>
          <rect x="55" y="37" width="178" height="256" rx="89" fill="none" stroke="${green}" stroke-width="3.7"/>
          ${horizon}${title}${stub}
          <path d="${silhouette}" fill="${g('weave')}" opacity=".56"/>
          <path d="M44 359L121 270M108 0L182 111M477 0L430 360M764 360L875 304" stroke="#fffce3" opacity=".34" stroke-width="2"/>
          <path d="M46 359L123 270M110 0L184 111M479 0L432 360M766 360L875 306" stroke="#84683b" opacity=".18" stroke-width="2"/>
        </g>
      </g>
      <g id="${u}back">
       <g transform="translate(875 0) scale(-1 1)" mask="${g('punched')}">${bill}<use href="#${u}front" opacity=".055"/></g>
       <g fill="${green}" text-anchor="middle" opacity=".74">
        <path d="${star(96,101,30)}"/><text font-size="24" x="96" y="176">存根</text>
        <text x="96" y="211" font-size="16" font-family="Georgia,serif" letter-spacing="3">B • 07</text>
        <text x="522" y="82" font-size="25" letter-spacing="8" font-weight="700">銀星大戲院</text>
        <path d="M232 108H805M232 282H805" stroke="${green}" stroke-width="2.5"/>
        <text x="524" y="316" font-size="18" letter-spacing="3">開映後恕不退票　憑票入場　對號入座</text>
       </g>
       <g text-anchor="middle" transform="rotate(-3 520 199)" fill="#272e3e">
        <text x="392" y="222" font-size="67" font-family="var(--sxd-pen)" font-weight="600" letter-spacing="4">後台分機</text>
        <text x="673" y="226" font-size="108" font-family="Georgia,serif" font-style="italic" letter-spacing="5">427</text>
        <path d="M563 247Q654 238 777 240Q658 241 607 257L617 252Q570 256 563 247Z" fill="#8b302d"/>
       </g>
      </g>
    </defs>`;
  }
  const W=875/3,H=180,ox=67,oy=51;
  const centre=i=>[W*(i%3+.5),H*(i<3?.5:1.5)];
  function tears() {
    let seed=711;
    const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function rip(x,y,dx,dy,depth) {
      const a=[],length=Math.hypot(dx,dy);
      const bend=3.7+rng()*4.9, dir=rng()<.5?1:-1;
      for(let pos=0;;pos=Math.min(pos+1.7+rng()*5.4,length)) {
        const t=pos/length;
        const skip=!pos||pos===length;
        const off=skip?0:depth*(dir*Math.sin(Math.PI*t)*Math.sin(bend*t)*12+(rng()-.5)*7);
        a.push([x+dx*t-dy/length*off,y+dy*t+dx/length*off]);
        if(pos===length) return a;
      }
    }
    const rows=Array.from({length:9},(_,i)=>rip(i%3*W,Math.floor(i/3)*H,W,0,i>=3&&i<6?1:0));
    const cols=Array.from({length:8},(_,i)=>rip(i%4*W,Math.floor(i/4)*H,0,H,i%4===0||i%4===3?0:1));
    return Array.from({length:6},(_,i)=>{
      const k=i+(i>=3?1:0), [cx,cy]=centre(i);
      const p=rows[i].concat(cols[k+1],[...rows[i+3]].reverse(),[...cols[k]].reverse());
      return 'M'+p.map(v=>(v[0]-cx).toFixed(1)+' '+(v[1]-cy).toFixed(1)).join('L')+'Z';
    });
  }
  function punchArt(c) {
    const {ink:g}=c;
    return `<g class="sxd-punch">
      <path fill="#000" opacity=".43" d="M-20 -2H130L165 22V68Q161 74 150 73H45Q13 73 5 55Z" transform="translate(5 8)"/>
      <path fill="${g('iron')}" stroke="#231915" stroke-width="3" d="M0 -25H116Q157 -24 160 -9V47Q157 68 126 68H70L49 46H10L5 25H112L104 11H-6Z"/>
      <rect x="80" y="34" width="70" height="22" rx="10" fill="#241715"/>
      <path d="M87 39H139" stroke="#ae8b62" stroke-width="3" opacity=".55"/>
      <g class="sxd-plunger">
        <rect x="-13" y="-21" width="26" height="33" rx="6" fill="${g('iron')}" stroke="#4e3726" stroke-width="1"/>
        <path fill="${g('bronze')}" stroke="#432b19" stroke-width="2.3" d="M-24 -13Q-26 -39 8 -38L124 -24Q156 -19 153 11L146 24L-18 3Q-26 0 -24 -13Z"/>
        <path fill="#fff3c3" opacity=".6" d="M-19 -24Q-13 -39 7 -35L110 -23Q82 -19 -19 -24Z"/>
        <path fill="${g('handle')}" stroke="#331516" stroke-width="2" d="M-22 -16Q-44 -18 -48 -40Q-48 -63 -18 -61L72 -44Q86 -42 88 -26L85 -12Q82 -2 70 -2Z"/>
        <path fill="none" stroke="#ffde91" stroke-width="4" stroke-linecap="round" opacity=".6" d="M-32 -49Q-26 -54 -8 -49L62 -37"/>
        ${times(6,i=>`<path d="M${30+i*6} -33l-4 21" stroke="#380807" opacity=".7" stroke-width="2"/>`)}
      </g>
      <circle cx="122" cy="6" r="19" fill="#634224" stroke="#271b16" stroke-width="3"/>
      <circle cx="122" cy="6" r="15" fill="${g('bronze')}"/>
      <path stroke="#37251a" stroke-width="4.6" d="M113 -1L131 13"/>
      <circle cx="0" cy="-3" r="7" fill="${g('iron')}" stroke="#3b2817" stroke-width="2"/>
    </g>`;
  }

  function ticket(c) {
    const {host,$,$$,uid:u,ink:g,on,fire,msg,save,state,solve,tween,quiet}=c;
    const inspect=state.done===true, cut=tears(), initial=[4,2,3,1,5,0];
    const order=inspect?[0,1,2,3,4,5]:Array.isArray(state.order)&&state.order.slice().sort().join(',')==='0,1,2,3,4,5'?state.order.map(Number):initial.slice();
    const solved=()=>order.reduce((a,b,i)=>a+(i===b?1:0),0);
    const locked=i=>i===order[i];
    let stage=inspect?'punched':solved()===6?(['punched','back'].includes(state.stage)?state.stage:'front'):'pieces';
    const names=['左上','上方中央','右上','左下','下方中央','右下'];
    host.innerHTML=`<div class="sxd-note"><span class="sxd-guide"></span><span class="sxd-counter"></span></div>
      <div class="sxd-mat">
        <svg viewBox="0 0 1010 462" class="sxd-sheet" role="group" xmlns="http://www.w3.org/2000/svg" aria-label="六片撕開的貴賓票">
          ${ticketArt(c)}
          <defs aria-hidden="true">${times(6,i=>`<clipPath id="${u}cut${i}"><path d="${cut[i]}"/></clipPath>`)}</defs>
          <path d="M14 57V14H57M953 14H996V57M14 405V448H57M953 448H996V405" fill="none" stroke="#dcbc7d" stroke-width="2" opacity=".65"/>
          <g class="sxd-spread">
            <rect x="67" y="51" width="875" height="360" fill="#051212" stroke="#dbc08e" stroke-width="2" opacity=".5" stroke-dasharray="5 7"/>
            <g class="sxd-papers">
              ${times(6,i=>{
                const [x,y]=centre(i);
                return `<g class="sxd-piece" data-piece="${i}">
                  <path class="sxd-shadow" transform="translate(4 8)" d="${cut[i]}"/>
                  <path d="${cut[i]}" fill="#f8e7c5" stroke="#b49866" stroke-width="1.6"/>
                  <g clip-path="${g('cut'+i)}"><use href="#${u}front" transform="translate(${-x} ${-y})"/></g>
                  <path class="sxd-rip" d="${cut[i]}"/>
                  <path class="sxd-selection" tabindex="0" role="button" d="${cut[i]}"/>
                </g>`;
              })}
            </g>
          </g>
          <g class="sxd-whole" display="none" aria-hidden="true">
            <g class="sxd-flip">
              <rect width="875" height="360" x="3" y="10" fill="#000" opacity=".38" rx="23"/>
              <g class="sxd-bill"><use href="#${u}front"/>
                <g class="sxd-validation" transform="rotate(-7 770 272)" fill="#94271e" opacity=".9">
                  <path d="M719 251H830V293H719Z M723 255H826V289H723Z" fill="none" stroke="#98291f" stroke-width="2"/>
                  <text x="756" y="282" font-family="var(--sxd-serif)" text-anchor="middle" font-size="28" font-weight="800">驗訖</text>
                </g>
              </g>
              <use class="sxd-reverse" href="#${u}back"/>
            </g>
            <g class="sxd-confetti" display="none" pointer-events="none">
              <path fill="#061c19" opacity=".72" d="${star(1.5,2.8,15.6)}"/>
              <path fill="#f1d49a" stroke="#c4a369" stroke-width=".8" d="${star(0,0,15.6)}"/>
              <path d="M0 -15.6L2 0L-6 -2Z" fill="#ffefc6" opacity=".64"/>
            </g>
            ${punchArt(c)}
          </g>
        </svg>
      </div>
      <div class="sxd-ticket-result"><div class="sxd-msg" role="status" aria-live="polite"></div><button class="sxd-act sxd-gold" type="button" hidden></button></div>`;
    const svg=$('.sxd-sheet'), pieces=$$('.sxd-piece'), papers=$('.sxd-papers'), hits=$$('.sxd-selection');
    const act=$('.sxd-act'), whole=$('.sxd-whole'), flip=$('.sxd-flip'), tool=$('.sxd-punch');
    papers.append(...order.map(i=>pieces[i]));
    const pos=[], startPos=(i,slot)=>{
      const [x,y]=centre(slot);
      if(i===slot) return [ox+x,oy+y,0,1];
      return [ox+x+(slot%3-1)*35,oy+y+(slot<3?-17:17),[-3.4,1.8,-2,2.6,-2.2,3.8][slot],.94];
    };
    let pick=null,drag=null,busy=false,version=0;
    function persist(){if(inspect)return;state.order=order.slice();state.stage=stage;save()}
    function move(i,v) {
      const [x,y,angle,scale]=v;
      pieces[i].setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
      pos[i]=v;
    }
    function writeHeader(){
      $('.sxd-guide').textContent=stage==='pieces'?'拖曳交換碎片，或依序點選兩片。':'銀星大戲院　・　貴賓票';
      $('.sxd-counter').textContent=stage==='pieces'?'已拼合　'+solved()+' / 6':stage==='back'?'背面':'正面';
    }
    function rest(showFinish=false) {
      const rev=++version;
      writeHeader();
      const start=pos.slice(), finish=pieces.map((_,i)=>startPos(i,order.indexOf(i)));
      pieces.forEach((el,i)=>{
        el.classList.toggle('sxd-fixed',locked(i));
        el.classList.remove('sxd-hold','sxd-over');
        hits[i].setAttribute('aria-description',['燈塔和夕陽','戲院名稱與片名','貴賓票與排數','浪花和帆船','首映會及日期','座位號碼'][i]);
        hits[i].setAttribute('aria-label',names[order.indexOf(i)]+'碎片'+(locked(i)?'，已對齊':''));
        hits[i].setAttribute('tabindex',locked(i)?'-1':'0');
        hits[i].setAttribute('aria-disabled',String(locked(i)));
        hits[i].setAttribute('aria-pressed',String(pick===i));
      });
      const complete=()=>{
        if(rev===version && showFinish){
          busy=false;fire('clue');render();
        }
      };
      if(!start.length || quiet()) { finish.forEach((v,i)=>move(i,v));complete();return; }
      tween(245,t=>{
        if(rev!==version) return;
        const a=1-(1-t)**3;
        start.forEach((p,i)=>move(i,p.map((v,j)=>v+(finish[i][j]-v)*a)));
      },complete);
    }
    function choose(i) {
      if(locked(i)){msg('這片已經放對了，試試其他碎片。');return}
      if(pick===null || pick===i){
        pick=pick===i?null:i;
        fire('paper');
        msg(pick===null?'再挑一片，找找它的邊框。':'再選一片，就能交換位置。');
        rest();return;
      }
      swap(pick,i);
    }
    function swap(a,b) {
      if(locked(a)||locked(b)||a===b) {rest();return}
      const s=order.indexOf(a),t=order.indexOf(b),count=solved();
      order[s]=b; order[t]=a; pick=null;
      if(solved()===6){stage='front'; busy=true}
      persist();
      const plus=solved()-count;
      fire(plus?'dialClick':'paper');
      msg(plus?(plus===2?'兩片都對上了。':'裂口吻合，這片固定了。'):'看看細框和圖案能不能連成一線。',plus?'good':'');
      rest(stage==='front');
      if(stage==='pieces' && document.activeElement?.closest('.sxd-fixed')) {
        const next=order.find(id=>!locked(id));
        if(next!==undefined) hits[next].focus({preventScroll:true});
      }
    }
    function hit(x,y) {
      if(x<-54||x>1064||y<-45||y>507) return -1;
      const col=x<345?0:x<666?1:2;
      return order[col+(y>=231?3:0)];
    }
    function cleanupDrag() {
      if(!drag) return;
      const pointer=drag.pointer;
      drag=null;
      if(svg.hasPointerCapture(pointer)) svg.releasePointerCapture(pointer);
      svg.classList.remove('sxd-dragging');
      pieces.forEach(p=>p.classList.remove('sxd-hold','sxd-over'));
    }
    on(svg,'pointerdown',e=>{
      const el=e.target.closest('.sxd-piece');
      if(!el||busy||stage!=='pieces'||drag||!e.isPrimary||e.button!==0) return;
      e.preventDefault();
      const i=Number(el.dataset.piece);
      if(locked(i)){msg('這一片已固定，移動其餘碎片就好。');return}
      ++version;
      const [x,y]=point(svg,e);
      pieces.forEach((_,k)=>move(k,startPos(k,order.indexOf(k))));
      drag={pointer:e.pointerId,i,x,y,x0:e.clientX,y0:e.clientY,start:pos[i],moving:false};
      svg.setPointerCapture(e.pointerId);
      papers.append(el);
      hits[i].focus({preventScroll:true});
    });
    on(svg,'pointermove',e=>{
      if(!drag||e.pointerId!==drag.pointer) return;
      const d=drag, i=d.i;
      if(!d.moving && Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<5) return;
      if(!d.moving) {
        d.moving=true;pick=null;fire('paper');
        svg.classList.add('sxd-dragging');
        pieces[i].classList.add('sxd-hold');
        hits.forEach(el=>el.setAttribute('aria-pressed','false'));
      }
      const [x,y]=point(svg,e);
      const cx=limit(d.start[0]+x-d.x,40,973),cy=limit(d.start[1]+y-d.y,30,437);
      const hover=hit(x,y);
      pieces.forEach((el,j)=>el.classList.toggle('sxd-over',hover===j && j!==i && !locked(j)));
      move(i,[cx,cy,quiet()?0:limit((d.x-x)*.009,-3,3),1]);
    });
    on(svg,'pointerup',e=>{
      if(!drag||e.pointerId!==drag.pointer) return;
      const {i,moving}=drag;
      const target=hit(...point(svg,e));
      cleanupDrag();
      if(!moving){choose(i);return}
      if(target>=0 && i!==target && !locked(target)) swap(i,target);
      else {
        msg(target>=0&&locked(target)?'這裡已經對齊了，找一片還能移動的。':'拖到另一片上方，放開就會交換位置。');
        rest();
      }
    });
    ['pointercancel','lostpointercapture'].forEach(type=>on(svg,type,e=>{
      if(drag?.pointer===e.pointerId){cleanupDrag();rest()}
    }));
    on(svg,'keydown',e=>{
      const el=e.target.closest('.sxd-piece');
      if(!el||busy||drag||stage!=='pieces') return;
      const i=Number(el.dataset.piece),slot=order.indexOf(i);
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault();if(!e.repeat) choose(i);
      } else if(e.key.startsWith('Arrow')){
        e.preventDefault();
        const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key]||1;
        for(let z=1;z<=6;z++){
          const k=order[(slot+offset*z+24)%6];
          if(!locked(k) && k!==i){hits[k].focus({preventScroll:true});break}
        }
      }
    });
    on(svg,'click',e=>{
      if(stage!=='pieces'){if(e.target.closest('.sxd-whole'))advance();return}
      const el=e.target.closest('.sxd-piece');
      if(!busy && e.detail===0 && el) choose(Number(el.dataset.piece));
    });
    function position(x=ox,z=1) {
      flip.setAttribute('transform',`translate(${x+437.5} 51) scale(${z} 1) translate(-437.5 0)`);
    }
    function placeTool(x=831,a=-.5) {
      tool.setAttribute('transform',`translate(${x} 323)`);
      $('.sxd-plunger').setAttribute('transform',`rotate(${a} 122 6)`);
    }
    function offcut(progress){
      const piece=$('.sxd-confetti');
      if(progress<=0){piece.setAttribute('display','none');return}
      piece.removeAttribute('display');
      const t=limit(progress,0,1),x=831+82*Math.sin(t*Math.PI*.5),y=321+112*t*t-35*Math.sin(t*Math.PI);
      piece.setAttribute('transform',`translate(${x} ${y}) rotate(${t*316}) scale(${1-.82*Math.sin(t*Math.PI)**2} 1)`)
    }
    function stamped(yes) {
      $('.sxd-validation').style.display=yes?'':'none';
      $('.sxd-bill').setAttribute('mask',yes?g('punched'):'none');
    }
    function render() {
      writeHeader();
      if(stage==='pieces'){
        msg('找出燈塔、片名和座位號碼的位置。');
        rest();return;
      }
      $('.sxd-spread').style.display='none';
      whole.removeAttribute('display');
      const back=stage==='back',ready=stage==='front';
      $('.sxd-bill').style.display=back?'none':'';
      $('.sxd-reverse').style.display=back?'':'none';
      tool.style.display=ready?'':'none';
      position(ready?29:ox);placeTool(831,15);
      stamped(!ready);offcut(ready?0:1); act.hidden=false;act.disabled=false;
      svg.setAttribute('aria-label',back?'票背手寫字，後台分機 427':'銀星大戲院，《潮汐以南》首映會，1968 年 11 月 16 日，B 排 07 座');
      if(ready){
        msg('票根拼好了。按下紅色握柄驗票。','good');
        act.textContent='壓下打票機';
      } else if(back) {
        msg('鋼筆寫著「後台分機 427」。','good');
        act.textContent=inspect?'翻到正面':'收進證物袋';
      } else {
        msg(inspect?'《潮汐以南》首映會，B 排 07 座。':'星孔打好了。票背透出幾筆字跡。');
        act.textContent='翻到背面';
      }
      if(!host.closest('[inert]')) act.focus({preventScroll:true});
    }
    function advance() {
      if(busy||stage==='pieces') return;
      if(stage==='back' && !inspect){fire('paper');solve();return}
      busy=true;act.disabled=true;
      if(stage==='front'){
        let struck=false;
        tween(quiet()?68:785,t=>{
          if(!struck && t>=.23){struck=true;fire('punch');stamped(true)}
          const slide=limit((t-.53)/.47,0,1)**2;
          placeTool(831+290*slide,15*(1-Math.sin(limit(t/.47,0,1)*Math.PI)));
          position(29+38*slide);offcut((t-.42)/.58);
        },()=>{stage='punched';busy=false;persist();render()});
      } else {
        fire('paper');
        const toBack=stage!=='back';
        tween(quiet()?48:505,t=>{
          const back=toBack?(t>=.5):(t<.5);
          $('.sxd-bill').style.display=back?'none':'';
          $('.sxd-reverse').style.display=back?'':'none';
          position(ox,quiet()?1:Math.abs(Math.cos(t*Math.PI)));
        },()=>{stage=toBack?'back':'punched';busy=false;persist();render()});
      }
    }
    on(act,'click',advance);
    render();
  }
  // Zero sends ten pulses. The finger stop sits a fixed
  // 19 degrees below the horizontal, tangent to the moving fingertip.
  const cx=335,cy=366;
  const baseAngle=n=>-24-30*((n||10)-1);
  const stopAngle=n=>19-baseAngle(n);
  const xy=(r,a)=>polar(r,a).map(v=>v.toFixed(2)).join(' ');
  function wedge(a) {
    return `M${xy(188,a-14.8)}A188 188 0 0 1 ${xy(188,a+14.8)}L${xy(87,a+14.8)}A87 87 0 0 0 ${xy(87,a-14.8)}Z`;
  }
  function phoneArt(c) {
    const {uid:u,ink:g}=c;
    const baseShape='M180 69H491Q524 69 529 101L591 486Q603 574 548 579H122Q64 574 79 486L141 101Q147 69 180 69Z';
    const hand='M335 27C414 27 478 33 502 29Q543 16 574 39Q602 61 608 100Q612 130 599 151Q580 180 533 178Q490 178 476 156Q464 140 454 113Q446 95 426 95L244 95Q224 95 216 113Q206 140 194 156Q180 178 137 178Q90 180 71 151Q58 130 62 100Q68 61 96 39Q127 16 168 29C192 33 256 27 335 27Z';
    const coil='M98 114Q63 113 64 171L43 181'+times(19,i=>`q-22 6 -7 17q32 9 26 -9q-4 -8 ${-19-Math.cos(i*.7)*3} 6`)+'Q19 531 51 551T121 542';
    const copper=`<g transform="translate(${cx} ${cy})">
      <circle cy="7" r="207" fill="#061b19" opacity=".73"/>
      <circle r="204" fill="${g('ring')}" stroke="#0b2925" stroke-width="3"/>
      <circle r="193" fill="${g('ivory')}" stroke="#1e211b" stroke-width="3"/>
      <circle r="187" fill="none" stroke="#695432" stroke-width="1.3" opacity=".6"/>
      ${times(10,i=>{
        const n=(i+1)%10, a=baseAngle(n), [x,y]=polar(167,a);
        return `<text x="${x}" y="${y+11.6}" font-size="37" font-weight="700" text-anchor="middle" font-family="Times New Roman,serif" fill="${n?'#192e29':'#8e3023'}">${n}</text>`;
      })}
      <path d="M161 -17Q171 4 164 30" fill="none" stroke="#99432c" stroke-linecap="round" stroke-width="4"/>
      <path d="M155 23L161 39L172 26Z" fill="#99432c"/>
      <circle r="147" fill="${g('under')}" stroke="#6a542d" stroke-width="3"/>
      <circle r="115" fill="none" stroke="#14221d" stroke-width="54" opacity=".45"/>
      <g class="sxd-wheel">
        <circle cy="4" r="149" fill="#0c1410" opacity=".58" mask="${g('wheelMask')}"/>
        <circle r="148" fill="${g('plate')}" mask="${g('wheelMask')}"/>
        <circle r="146" fill="none" stroke="#fff1be" stroke-width="1.5" opacity=".9"/>
        <circle r="141" fill="none" stroke="#645537" stroke-width="1.6" opacity=".65"/>
        <circle r="87" fill="none" stroke="#7b633d" stroke-width="3"/>
        <circle r="84" fill="none" stroke="#f7e1ae" stroke-width="1.4"/>
        ${times(10,i=>`<g transform="translate(${xy(115,baseAngle(i))})">
          <circle r="24" fill="none" stroke="${g('hole')}" stroke-width="4"/>
          <path d="M-19 -8A20 20 0 0 1 20 2" fill="none" stroke="#06130e" stroke-width="3.4" opacity=".92"/>
          <path d="M-17 12A20 20 0 0 0 11 17" fill="none" stroke="#a6bd9a" stroke-width="1.4" opacity=".72"/>
        </g>`)}
        <g transform="rotate(23) translate(115 0)">
          <circle r="13" fill="#302a1c"/><circle r="10" fill="${g('steel')}"/>
          <path stroke="#4f4a3c" stroke-width="3" d="M-6 0H6"/>
        </g>
        ${times(13,i=>`<path d="M92 0H${i%3?108:113}" stroke="#695630" stroke-width="1.25" transform="rotate(${i*3.2+.1})"/>`)}
      </g>
      <circle r="80" fill="${g('ring')}" stroke="#2f281b" stroke-width="1.6"/>
      <circle r="71" fill="${g('ivory')}" stroke="#222a1c" stroke-width="2"/>
      <circle r="64" fill="none" stroke="#875f3a" stroke-width="1.5" opacity=".66"/>
      <g fill="#274437" text-anchor="middle">
        <path d="${star(0,-36,14)}" fill="#8c3327"/>
        <path d="M-50 -16H50M-49 18H49" stroke="#7d6a42" stroke-width="1.4"/>
        <text x="1" y="9" font-size="19" letter-spacing=".9" font-weight="700">銀星大戲院</text>
        <text x=".8" y="42" font-size="17" letter-spacing="2" font-weight="600">內線</text>
      </g>
      <path d="M-64 -4A66 66 0 0 1 56 -32Q10 -39 -64 -4Z" fill="#fff8df" opacity=".22"/>
      <g transform="rotate(32)">
        <path d="M110 3Q111 -3 123 -4L191 -8Q213 -20 223 -10L234 10Q224 29 208 24L117 13Q109 11 110 3Z" fill="#070d08" opacity=".67" transform="translate(3 6)"/>
        <path d="M100 5L101 -6Q104 -11 113 -10L191 -12Q207 -24 218 -14L230 8Q230 19 214 19L111 12Z" fill="${g('steel')}" stroke="#333530" stroke-width="2.2"/>
        <path d="M103 -6L193 -10Q204 -20 215 -12L219 -4L105 -1Z" fill="#fffce0" opacity=".72"/>
        <circle cx="207" r="12" fill="#464538" stroke="#fbe9c6" stroke-width="1.4"/>
        <circle cx="207" r="9" fill="${g('hole')}"/>
        <path d="M202 -5L212 5" stroke="#463523" stroke-width="3.4"/>
        <path class="sxd-stop" d="M102 -6L175 -9" stroke="#ffd171" stroke-width="5" stroke-linecap="round"/>
      </g>
      ${times(10,i=>{
        const n=(i+1)%10,a=baseAngle(n);
        return `<g class="sxd-key" data-digit="${n}">
          <path class="sxd-touch" d="${wedge(a)}" tabindex="0" role="button" aria-label="撥 ${n}"/>
          <circle transform="translate(${xy(115,a)})" class="sxd-highlight" r="24"/>
          <circle transform="translate(${xy(167,a)})" class="sxd-halo" r="20"/>
        </g>`;
      })}
    </g>`;
    return `<svg viewBox="0 0 640 608" xmlns="http://www.w3.org/2000/svg" class="sxd-phone-art" role="group" aria-label="旋轉式電話">
      <defs aria-hidden="true">
        ${paint(u,'jade','95b8a0 5c9382 347463 286353 184c42 12352f 071914','r')}
        ${paint(u,'rim','172f2a 3b6455 10201d 082521 214a3f 0b1513')}
        ${paint(u,'hand','052720 467a6a 6e9d89 4c8974 306652 245343 194131 08241e 020f0d')}
        ${paint(u,'ear','a9bda1 528a74 366852 1b473c 0b2922 041613','r')}
        ${paint(u,'cord','0e1b16 2c4537 102b24 051714 20382e','x')}
        ${paint(u,'ring','28483b 8f9a74 1c3d34 05231c 193229 65806a 193028','d')}
        ${paint(u,'ivory','ffefc9 f2dfb5 eadeba d5bb88 f2dea8','d')}
        ${paint(u,'under','a5a078 24433a 112820 10251e 0a1713','r')}
        ${paint(u,'plate','675130 c2a56a f7e3b0 d7b97c b18d4e 90723f c2a36b f1d392 a18346 514429','d')}
        ${paint(u,'hole','48331e 6d5531 9b814d dabe84 fce9b5')}
        ${paint(u,'steel','2f362c 7d7f6c fff8dc b8b797 645b43 bba67a 4b4638')}
        <mask id="${u}wheelMask" x="-155" y="-155" width="310" height="310" maskUnits="userSpaceOnUse">
          <circle r="150" fill="#fff"/>
          ${times(10,i=>`<circle transform="translate(${xy(115,baseAngle(i))})" r="23" fill="#000"/>`)}
        </mask>
      </defs>
      <g aria-hidden="true">
        <g class="sxd-cord" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path stroke="#000" stroke-width="14" opacity=".46" transform="translate(4 5)" d="${coil}"/>
          <path stroke="#07110e" stroke-width="12" d="${coil}"/>
          <path stroke="${g('cord')}" stroke-width="8" d="${coil}"/>
          <path stroke="#91aa91" stroke-width="1.5" opacity=".52" transform="translate(0 -2.3)" d="${coil}"/>
        </g>
        <path d="${baseShape}" transform="translate(6 18)" fill="#020f10" opacity=".82"/>
        <path d="${baseShape}" transform="translate(0 11)" fill="${g('rim')}" stroke="#030f0d" stroke-width="3"/>
        <path d="${baseShape}" fill="${g('jade')}" stroke="#11261e" stroke-width="3.4"/>
        <path d="M101 488L158 112Q165 82 189 82L483 82Q513 84 518 120L578 486" fill="none" stroke="#d3e5bf" stroke-width="3" opacity=".28"/>
        <path d="M142 164L92 487Q83 542 116 560L125 475L164 185Z" fill="#bbe2be" opacity=".11"/>
        <path d="M522 151L579 496Q583 545 549 559L533 463L504 183Z" fill="#000b08" opacity=".32"/>
        <path d="M78 507Q76 577 129 577H540Q582 574 593 540" fill="none" stroke="#619a7c" stroke-width="2.2" opacity=".5"/>
        <path d="M85 531Q96 564 125 564L523 569L144 570Q96 568 85 531Z" fill="#bdd0a5" opacity=".37"/>
        ${times(2,i=>`<g transform="translate(${i?468:202} 78)">
          <rect x="-17" y="-8" width="34" height="80" rx="16" fill="#061813" stroke="#224939" stroke-width="3"/>
          <rect x="-13" y="21" width="26" height="43" rx="9" fill="${g('steel')}"/>
          <rect x="-6" y="37" width="12" height="25" rx="5" fill="#24372a"/>
        </g>`)}
      </g>
      <g class="sxd-handset" aria-hidden="true">
        <path fill="#061411" opacity=".72" d="${hand}" transform="translate(3 8)"/>
        <path d="${hand}" fill="${g('hand')}" stroke="#09251d" stroke-width="3"/>
        <path d="M164 36Q320 24 502 35L477 46Q344 35 202 45Z" fill="#ecf8d8" opacity=".28"/>
        <path d="M186 73Q289 88 473 73L455 90Q337 82 214 90Z" fill="#031b18" opacity=".48"/>
        <path d="M245 46Q317 41 415 46" fill="none" stroke="#f2ffdd" stroke-width="4" stroke-linecap="round" opacity=".4"/>
        ${times(2,i=>`<g transform="translate(${i?534:136} 102) scale(${i?-1:1} 1)">
          <path d="M-72 4Q-69 -63 -22 -72Q36 -84 58 -37Q81 13 54 58Q9 85 -47 60Q-74 45 -72 4Z" fill="${g('ear')}"/>
          <path d="M-68 21Q-56 67 -4 66T64 22Q61 65 32 72Q-55 86 -68 21Z" fill="#041d18" opacity=".81"/>
          <path d="M-61 -23Q-22 -73 30 -48Q-7 -64 -52 -13Z" fill="#eef1cb" opacity=".34"/>
          <path d="M-61 29Q-12 54 55 37M-62 34Q-14 59 51 42" stroke="#01120d" opacity=".51" stroke-width="2.8" fill="none"/>
          <path d="M-67 27Q-27 55 53 37" fill="none" stroke="#95b598" stroke-width="1.6" opacity=".55"/>
          <ellipse cx="-22" cy="-43" rx="20" ry="7" transform="rotate(-28 -22 -43)" fill="#fffee1" opacity=".44"/>
        </g>`)}
      </g>
      ${copper}
    </svg>`;
  }
  function phone(c) {
    const {host,$,$$,on,later,fire,msg,save,state,solve,tween,quiet}=c;
    host.innerHTML=`<div class="sxd-instructions"><span>順時針轉到底再放手，</span><span>也能直接點按或輸入數字。</span></div>
      <div class="sxd-desk">
        <div class="sxd-instrument">${phoneArt(c)}</div>
        <div class="sxd-answer">
          <div class="sxd-directory">
            <div class="sxd-directory-title"><span>銀星大戲院</span>內線簿</div>
            <div class="sxd-extension"><span>總機</span><i></i><b>0</b></div>
            <div class="sxd-extension"><span>報時台</span><i></i><b>111</b></div>
            <div class="sxd-record" role="group" aria-label="撥號紀錄">
              ${times(3,()=>'<span></span>')}
            </div>
          </div>
          <div class="sxd-line" role="status" aria-live="polite" aria-atomic="true">
            <div class="sxd-signal"><i></i><span></span></div>
            <div class="sxd-msg"></div>
          </div>
          <div class="sxd-answer-actions">
            <button class="sxd-act sxd-again" type="button">掛斷重撥</button>
            <button class="sxd-act sxd-gold sxd-next" type="button" hidden>繼續</button>
          </div>
        </div>
      </div>`;
    const svg=$('.sxd-phone-art'),wheel=$('.sxd-wheel'), keys=$$('.sxd-key');
    const next=$('.sxd-next'), again=$('.sxd-again'), dots=$$('.sxd-record span');
    const signal=$('.sxd-signal span'), log=$('.sxd-record');
    const inspect=state.done===true;
    let digits=inspect?'427':/^(0|[1-9]\d{0,2})$/.test(String(state.number))?String(state.number):'';
    let mode='idle', current=null,queued=[],drag=null,angle=0,change=0,up=false;
    const complete=()=>digits==='0'||digits.length===3;
    const value=()=>digits+(current===null?'':String(current))+queued.join('');
    const atPhone=()=>host.isConnected && !host.closest('[inert],[aria-hidden="true"]');
    function write(){
      if(!inspect){state.number=digits;save()}
    }
    function status(label,text,tone=''){
      if(signal.textContent!==label) signal.textContent=label;
      msg(text,tone);
      if(host.dataset.signal!==tone) host.dataset.signal=tone;
    }
    function turn(a) {
      angle=a;wheel.setAttribute('transform','rotate('+a+')');
    }
    function display() {
      const ink=value();
      dots.forEach((el,i)=>{
        el.textContent=ink[i]??'';
        el.classList.toggle('sxd-pencil',i>=digits.length);
      });
      log.setAttribute('aria-label','已撥 '+(digits.split('').join(' ')||'零個數字'));
      for(const el of keys) {
        el.classList.toggle('sxd-current',Number(el.dataset.digit)===current);
        el.firstElementChild.setAttribute('tabindex',mode==='success'&&!inspect?'-1':'0');
        el.firstElementChild.setAttribute('aria-disabled',String(mode==='success'&&!inspect));
      }
      host.classList.toggle('sxd-offhook',up);
      host.classList.toggle('sxd-connected',mode==='success'&&!inspect);
      host.classList.toggle('sxd-ringing',mode==='calling');
      next.hidden=inspect||mode!=='success';
      again.hidden=!inspect&&mode==='success';
      again.disabled=!up;
    }
    function idle() {
      mode='idle';
      status(digits?'已撥 '+digits.split('').join(' '):'等候撥號',
        digits?'再撥 '+(3-digits.length)+' 碼，就能接通分機。':'得想辦法打通後台的電話。');
      display();
    }
    function answer(sound=true) {
      if(digits==='427') {
        mode='success';
        if(sound) fire('dialUp');
        status('後台接通','後台。……您就是月白小姐請的那位偵探？化妝間的門，現在替您打開了。','good');
      } else if(digits==='0') {
        mode='operator';
        if(sound) fire('dialUp');
        status('總機','今晚的後台分機寫在貴賓票背面。','good');
      } else if(digits==='111') {
        mode='time';
        if(sound) fire('dialTime');
        status(inspect?'當晚報時　22:18':'報時台　22:18',inspect?'那通報時電話裡，時間是晚上十點十八分。':'現在時間，晚上十點十八分整。','good');
      } else {
        mode='wrong';
        if(sound) fire('dialBusy');
        status('空號','查無這支分機。可以撥 0 問問總機。','warn');
      }
      display();
      if(!inspect && mode==='success' && atPhone()) {
        next.focus({preventScroll:true});
        if(sound) next.scrollIntoView({block:'nearest',inline:'nearest'});
      }
    }
    function connect() {
      const seq=change;
      mode='calling';
      display();
      const valid=['427','0','111'].includes(digits);
      status('轉接中',valid?'嘟——　嘟——':'嘟、嘟、嘟……');
      if(valid) fire('dialCall');
      later(()=>{if(seq===change) answer()},valid?934:315);
    }
    function unhold() {
      if(drag && svg.hasPointerCapture(drag.pointer)) {
        svg.releasePointerCapture(drag.pointer);
      }
      drag=null;host.classList.remove('sxd-dragging','sxd-touchstop');
    }
    function hang(audible=true) {
      ++change;
      unhold();
      digits='';current=null;queued=[];up=false;
      if(audible) fire('dialDown');
      turn(0);write();idle();
    }
    function lift() {
      if(!up){up=true;fire('dialUp')}
    }
    function progress() {
      display();
      if(current!==null) status('撥號中　'+value().split('').join(' '),
        queued.length?'已記下下一碼，等撥盤回彈。':'放手後，撥盤會回到原位。');
    }
    function spring(ok) {
      const n=current,seq=change,total=n||10, initial=angle;
      if(ok)fire('dialClick');
      if(!ok) status('尚未撥出','順時針轉到銀色擋片再放開，或直接點按數字。','warn');
      let pulses=0;
      const short=quiet();
      const duration=short?132:ok?total*88+95:Math.max(95,initial*1.45);
      if(short)fire('dialPulse');
      tween(duration,t=>{
        if(seq!==change) return;
        const pos=t<.05?t*t*10:t>.95?.95-10*(1-t)**2:t-.025;
        const rot=short?0:limit(pos/.95,0,1);
        turn(short?0:initial*(1-rot));
        if(ok && !short && pulses<total && rot>=(pulses+.46)/total) {
          fire('dialPulse');pulses++;
        }
      },()=>{
        if(seq!==change) return;
        turn(0);current=null;
        if(ok) {digits+=String(n);write()}
        if(complete()){queued=[];connect()}
        else if(queued.length) pump();
        else if(ok) idle();
        else {mode='idle';display()}
      });
    }
    function wind(n,from=0) {
      const seq=change, goal=stopAngle(n);
      const short=quiet();
      let latch=0;
      tween(short?44:126+(goal-from)*.85,t=>{
        if(seq!==change) return;
        const progress=t*t*(3-2*t);
        turn(short?0:from+(goal-from)*progress);
        if(!short && angle>latch){fire('dialTurn');latch+=75}
      },()=>{
        if(seq!==change) return;
        host.classList.add('sxd-touchstop');
        later(()=>{
          if(seq!==change) return;
          host.classList.remove('sxd-touchstop'); spring(true);
        },short?1:45);
      });
    }
    function pump() {
      if(current!==null||!queued.length) return;
      current=queued.shift();mode='turn';progress();
      wind(current);
    }
    function available() {
      if((mode==='success'&&!inspect)||mode==='calling'||drag) return false;
      if(complete()) hang(false);
      const code=value();
      return code.length<3 && !code.startsWith('0');
    }
    function queue(n) {
      if(!available()) return;
      lift();
      queued.push(n);
      if(current===null) pump(); else progress();
    }
    function polarAt(e) {
      const [x,y]=point(svg,e);
      return Math.atan2(y-cy,x-cx)*180/Math.PI;
    }
    on(svg,'pointerdown',e=>{
      const key=e.target.closest('.sxd-key');
      if(!key||!e.isPrimary||e.button!==0||!available()) return;
      e.preventDefault();
      const n=Number(key.dataset.digit);
      key.firstElementChild.focus({preventScroll:true});
      if(current!==null){queue(n);return}
      lift();
      mode='turn';current=n;
      drag={pointer:e.pointerId,n,x:e.clientX,y:e.clientY,prev:polarAt(e),travel:0,hit:false,moving:false,tooth:0};
      svg.setPointerCapture(e.pointerId);
      host.classList.add('sxd-dragging');
      progress();
    });
    on(svg,'pointermove',e=>{
      const d=drag;
      if(!d||e.pointerId!==d.pointer) return;
      const a=polarAt(e);
      const delta=(a-d.prev+540)%360-180;d.prev=a;
      d.travel=limit(d.travel+delta,-8,stopAngle(d.n)+5);
      if(!d.moving && Math.hypot(e.clientX-d.x,e.clientY-d.y)<5) return;
      d.moving=true;
      const end=stopAngle(d.n), old=d.hit;
      d.hit=d.travel>=end-6 || (d.hit && d.travel>=end-16);
      turn(d.hit?end:limit(d.travel,0,end));
      host.classList.toggle('sxd-touchstop',d.hit);
      if(d.hit && !old){fire('dialClick');status('已到擋片','放手，讓撥盤回彈。','good')}
      else if(!d.hit){
        if(angle>=d.tooth){fire('dialTurn');d.tooth+=38}
        if(d.travel<0) status('方向反了','順時針轉動撥盤。','warn');
        else status('撥號中　'+d.n,'繼續順時針轉到銀色擋片。');
      }
    });
    on(svg,'pointerup',e=>{
      if(!drag||e.pointerId!==drag.pointer) return;
      const d=drag;unhold();
      if(!d.moving)wind(d.n);
      else if(d.hit || angle>=stopAngle(d.n)-13)wind(d.n,angle);
      else spring(false);
    });
    ['lostpointercapture','pointercancel'].forEach(type=>on(svg,type,e=>{
      if(!drag||e.pointerId!==drag.pointer)return;
      unhold();spring(false);
    }));
    on(svg,'click',e=>{
      const key=e.target.closest('.sxd-key');
      if(e.detail===0 && key) queue(Number(key.dataset.digit));
      else if(e.target.closest('.sxd-handset') && (inspect||mode!=='success')) {
        if(up) hang(); else {lift();idle()}
      }
    });
    on(document,'keydown',e=>{
      if(e.defaultPrevented || e.metaKey||e.ctrlKey||e.altKey||!atPhone() || (mode==='success'&&!inspect) ||
        e.target.closest?.('input,textarea,select,[contenteditable]')) return;
      const key=e.target.closest?.('.sxd-key');
      if(/^[0-9]$/.test(e.key)){
        e.preventDefault();if(!e.repeat) queue(Number(e.key));
      } else if(e.key==='Backspace'||e.key==='Delete'){
        if(up){e.preventDefault();if(!e.repeat)hang()}
      } else if(key && (e.key===' '||e.key==='Enter')){
        e.preventDefault();if(!e.repeat) queue(Number(key.dataset.digit));
      } else if(key && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?1:-1;
        keys[(keys.indexOf(key)+step+10)%10].firstElementChild.focus({preventScroll:true});
      }
    });
    on(again,'click',()=>{hang();keys[0].firstElementChild.focus({preventScroll:true})});
    on(next,'click',()=>{if(!inspect && mode==='success'){fire('dialDown');solve()}});
    up=!!digits;
    if(complete()) answer(false); else idle();
  }

  window.mountDial=mount;
})();

