(()=>{
 const root=document.getElementById('gex-bloom'),svg=root.querySelector('svg.gex-canvas'),box=svg.querySelector('.gex-lines'),crest=svg.querySelector('.gex-sign');
 root.querySelector('.gex-art').hidden=false;
 const guides=Array.from(root.querySelectorAll('[data-question]'));
 guides.forEach((guide,index)=>guide.addEventListener('click',()=>toggle(index)));
 const groups=[[0],[1],[2],[0,1],[1,2],[2,0]];
 const names=['智能的边界','智能的进化','人机共生','端侧混合具身基模','长期记忆与遗忘','端侧智能原生 OS'];
 const B='var(--background)',C=['var(--ge-one)','var(--ge-two)','var(--ge-three)'];
 const pp=(x,y)=>x.toFixed(2)+' '+y.toFixed(2);
 const p=(d,c,n=1,more='')=>'<path fill="none" d="'+d+'" stroke="'+c+'" stroke-width="'+n+'" '+more+'/>';
 const disc=(x,y,r,f,c='none',t=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+t+'"/>';
 const label=(x,y,s,a,size,c,b=400,more='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="'+a+'" font-weight="'+b+'" '+more+'>'+s+'</text>';
 const part=name=>root.querySelector('.gex-'+name);
 const bug=part('beetle'),head=part('head'),eye=part('eye'),cover=part('covers'),feet=part('feet').children;
 const feelA=part('feeler-a'),feelB=part('feeler-b'),hind=part('back-wing'),fore=part('front-wing');
 const wheelTarget=part('wheel-target');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const attr=(el,name,value)=>el.setAttribute(name,value),tr=(el,s)=>attr(el,'transform',s);
 const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
 const clamp=t=>Math.max(0,Math.min(t,1)),smooth=t=>{const v=clamp(t);return v*v*(3-2*v)};
 const blend=(a,b,t)=>a+(b-a)*t;
 const windowed=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
 let paused=reduced.matches,inView=false,previous=null,frame=0,hover=0,attentive=false;
 const wings=[hind,fore];
 const wheel=part('wheel'),hearts=Array.from(crest.querySelectorAll('[data-heart]'));
 const trunkY=549;
 const perches=[[113,248],[368,128],[623,248],[231,264],[505,264],[368,417]];
 const departure=.34;
 let sx=1,sy=1,med=.8,last=0,lastHeight=0,focus=-1,lit=-2,now=0,started=null,touchdown=0,next=2.5;
 let travel=[],origin=null,visits=[0,1,2],markers=[],spinAt=-100,spinBase=0,spinAngle=0,landed=false;
 const home=()=>[368,trunkY-49*med/sy];
 function illuminate(k){
  if(k===lit)return;
  lit=k;
  const primaries=groups[k]||[];
  guides.forEach((guide,i)=>guide.classList.toggle('lit',primaries.includes(i)));
  for(const el of markers){
   const id=Number(el.dataset.zone);
   const active=k>=0&&(id===k||id<3&&primaries.includes(id)||id>=3&&k<3&&groups[id].includes(k));
   el.classList.toggle('lit',active);
   el.classList.toggle('dim',k>=0&&!active);
   if(active)el.style.setProperty('--accent-ink',k<3?C[k]:C[id<3?id:groups[k][0]]);
  }
  const dark='color-mix(in srgb,var(--purple) 28%,light-dark(var(--foreground),var(--background)))';
  hearts.forEach(el=>{
   const j=Number(el.dataset.heart),on=primaries.includes(j);
   attr(el,'fill',on?C[j]:dark);
   attr(el.querySelector('use'),'stroke',on?dark:'none');
   attr(el.querySelector('use'),'stroke-width','1.05');
  });
 }
 function pathForFlight(){
  const destinations=perches.map(([x,y],j)=>{
   // Land beside a joint so the wings never cover its title.
   const offset=j===3?-1:j===4||j===5?1:0;
   return [x+offset*20/sx,y-(offset?0:5+17*med)/sy];
  });
  const hops=[];
  let a=origin||home(),at=departure,from=-1;
  for(const to of [...visits,-1]){
   const b=to<0?home():destinations[to];
   const dx=b[0]-a[0],dy=b[1]-a[1],dir=dx>=0?1:-1;
   const d=Math.hypot(dx*sx,dy*sy);
   const duration=Math.min(2.35,Math.max(.95,.72+d/300));
   let c1,c2;
   if(to<0){
    c1=[a[0]-dir*82,a[1]+55];c2=[b[0]-dir*116,b[1]-55];
   }else if(from===0&&to===1){
    c1=[35,74];c2=[251,9];
   }else if(from===1&&to===2){
    c1=[479,10];c2=[681,54];
   }else if(Math.abs(dx)<88){
    c1=[a[0]+117,a[1]-67];c2=[b[0]+113,b[1]-42];
   }else{
    c1=[a[0]+dx*.48,a[1]-64];c2=[b[0]-dir*78,b[1]+Math.sign(-dy)*88];
   }
   for(const c of [c1,c2]){
    c[0]=Math.max(54,Math.min(682,c[0]));c[1]=Math.max(26,Math.min(474,c[1]));
   }
   hops.push({a,c1,c2,b,from,to,begin:at,end:at+duration,dir});
   at+=duration+(visits.length===1?3.5:2.36);
   a=b;from=to;
  }
  travel=hops;touchdown=hops[hops.length-1].end;
 }
 function along(t){
  if(t<0||!travel.length)return [0,-49,0,1,-1,0,0,0];
  const seg=travel.find(h=>t<=h.end+.21)||travel[travel.length-1];
  const {a,b,c1,c2,begin,end,from,to,dir}=seg;
  const raw=clamp((t-begin)/(end-begin)),u=.16*raw+.84*smooth(raw),v=1-u;
  const cubic=i=>v*v*v*a[i]+3*v*v*u*c1[i]+3*v*u*u*c2[i]+u*u*u*b[i];
  const px=cubic(0),py=cubic(1);
  const fly=windowed(t,begin-.10,begin+.09,end-.11,end+.11);
  const unfold=windowed(t,begin-.23,begin+.02,end-.05,end+.19);
  const crouch=windowed(t,begin-.33,begin-.18,begin-.18,begin)+.72*windowed(t,end-.04,end+.04,end+.04,end+.22);
  const near=(q)=>Math.hypot((px-q[0])*sx,(py-q[1])*sy);
  const zone=to>=0&&near(b)<64*med?to:from>=0&&near(a)<63*med?from:-1;
  const hgt=sin(pi*u),x=(px-368)*sx/med,y=(py-trunkY)*sy/med+4*hgt*sin(11*u);
  const pitch=21*Math.tanh((v*v*(c1[1]-a[1])+2*v*u*(c2[1]-c1[1])+u*u*(b[1]-c2[1]))/65)+4*sin(8*u);
  const nextDir=travel[travel.indexOf(seg)+1]?.dir??1;
  const yaw=to===-1?blend(dir,1,smooth((raw-.8)/.2)):blend(dir,nextDir,smooth((t-end+.02)/.219));
  return [x,y,pitch*hgt,yaw,zone,fly,unfold,crouch];
 }
 function spinRing(t){
  if(!landed&&t>=touchdown&&started!==null){
   landed=true;spinAt=now;spinBase=spinAngle;
  }
  const age=now-spinAt;
  if(spinAt>=0){
   const u=clamp(age/3.2),slow=clamp((age-3.2)/2.1);
   spinAngle=spinBase+640*(1-(1-u)**2)+80*(1-(1-slow)**2);
  }
  tr(wheel,'rotate('+(-spinAngle).toFixed(2)+')');
 }
 function pose(){
  const t=started===null?-1:now-started;
  const [fx,fy,heading,yaw,zone,flying,unfold,crouch]=along(t);
  const opened=unfold,idle=1-flying;
  const away=windowed(t,.04,departure+.22,touchdown-.31,touchdown+.25);
  const gait=now*1.55,breath=sin(now*2.6);
  const sweep=idle*(1-.87*away)*(6*sin(gait)+2*sin(gait*1.84)+hover*4);
  const lift=idle*(1.13*breath+.42*cos(4*gait)+hover*1.3)-crouch*2.75;
  const rolled=sweep*pi/180,ground=54.8+lift;
  const x=fx+sin(rolled)*ground,y=fy+54.8-cos(rolled)*ground;
  const spin=sweep+heading*flying+idle*1.7*sin(gait*1.37)-opened*3+5*crouch;
  const sc=blend(1.8,Math.min(1.4,1.11/med),away);
  const facing=yaw<0?-1:1;
  tr(bug,'translate('+pp(x,y)+') rotate('+(spin*facing)+') scale('+(-facing*sc*(.80+.20*Math.abs(yaw)))+' '+sc+') translate(0 12)');
  illuminate(started===null||t>touchdown?focus:zone);
  spinRing(t);
  const blink=phase=>Math.exp(-((phase-.09)**2)/.0019);
  attr(eye,'ry',2.08-1.95*Math.max(blink((now+2.65)%3.67),blink((now+2.44)%7.34)));
  tr(head,'rotate('+((.7+idle*6.8)*sin(gait*1.48)-crouch*8+hover*11)+' -12 -8)');
  tr(feelA,'rotate('+(14*sin(now*5.5)+7*sin(now*9.2)+flying*23)+' -17 -10)');
  tr(feelB,'rotate('+(12*cos(now*5.9)+9*sin(now*3.8)+flying*24)+' -14 -12)');
  const beat=tau*7.2*now,flap=sin(beat);
  tr(cover,'translate(-10 -11) rotate('+(-opened*(26+1.6*flap))+') scale(1 '+(1-.27*opened)+') translate(10 11)');
  wings.forEach((wing,i)=>{
   const degrees=i?8+30*flap:-61+35*sin(beat-.38);
   attr(wing,'opacity',unfold*(i?.94:.82));
   tr(wing,'translate(-9 -10) rotate('+(degrees*unfold)+') scale('+(unfold*(i?1:.93))+' '+(unfold*(i?.86:1))+')');
  });
  // Offset alternating tripods. The tarsi stay on the ring until lift-off.
  for(let j=0;j<2;j++){
   let trace='';
   for(let i=-1;i<2;i++){
    const cycle=now*9.4+(i+j)*pi,step=idle*(1-away)*cos(gait);
    const rootX=i*7+j*1.3,flat=i*8.6+step*1.75*sin(cycle)+j*2.15;
    const padY=18.45-Math.sqrt(Math.max(1,16.4**2-flat**2))+lift/1.8-1.45*Math.max(0,cos(cycle))*Math.abs(step);
    const tx=blend(flat,i*8+5.6+j+.95*sin(beat*.31+i),flying);
    const ty=blend(padY,.73+.92*sin(beat*.32+i+j),flying);
    const kneeX=blend(rootX+1.65*i-1.05,rootX+1.7,flying);
    trace+='M'+pp(rootX,-6.3)+'L'+pp(kneeX,ty-3.1)+'L'+pp(tx,ty)+'l'+(i===1?1.15:-1.15)+' .04';
   }
   attr(feet[1-j],'d',trace);
  }
 }
 function reflect(){
  root.toggleAttribute('data-stop',paused);
  const desc=paused?'继续动画':'暂停动画';
  attr(wheelTarget,'aria-label',desc);
  wheelTarget.querySelector('title').textContent=desc;
 }
 function refresh(){
  if(frame)cancelAnimationFrame(frame);
  previous=null;frame=0;
  if(inView&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 function beginTour(){
  if(started!==null&&now-started<touchdown){
   const [x,y]=along(now-started);
   origin=[368+x*med/sx,trunkY+y*med/sy];
  }else origin=null;
  visits=focus>=0?[focus]:[0,1,2];
  pathForFlight();started=now;landed=false;reflect();
 }
 function tick(stamp){
  const dt=previous===null?0:Math.min(.065,(stamp-previous)/1000);
  previous=stamp;now+=dt;
  hover+=((attentive?1:0)-hover)*(1-Math.exp(-dt*10));
  if(started===null&&now>=next)beginTour();
  if(started!==null&&now-started>touchdown+5.32){
   // Let the full diagram rest between tours. A chosen topic stays in focus.
   started=null;next=focus<0?now+16:Infinity;origin=null;
   reflect();
  }
  pose();
  frame=paused?0:requestAnimationFrame(tick);
 }
 function render(){
  const rect=svg.getBoundingClientRect();
  const w=Math.floor(rect.width), h=Math.round(rect.height);
  if(w<120 || h<120)return;
  last=w;lastHeight=h;sx=w/736;sy=h/642;
  const narrow=w<400,small=w<475;
  med=Math.min(.54,Math.max(.46,sx*.8));
  pathForFlight();

  // The three limbs share a trunk. Every joint has a twig from each of its two parents.
  const limb=(zone,d)=>'<g class="gex-branch cursor-interaction" data-zone="'+zone+'" style="--bough:'+C[zone]+'">'+d+'</g>';
  const line=(d,n)=>p(d,'currentColor',n);
  const taper=d=>'<path d="'+d+'" fill="currentColor"/>';
  function leaf(x,y,angle,length,a=1){
   return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+(length/40)+')" opacity="'+a+'">'+
    taper('M0 0C-12-11-8-27 2-40C5-28 16-11 0 0Z')+
    p('M0 0Q-1-10 1-25',B,1.25,'opacity=".82"')+'</g>';
  }
  function spray(d,tips){
   return line(d,1.9)+tips.map(v=>leaf(...v)).join('');
  }
  let tree='';
  // The upper stem bends gently through the centre of the crown.
  tree+=limb(1,
    taper('M360 541C371 468 385 408 365 339C344 265 378 201 367 128L369 54C374 150 381 186 371 248C355 348 410 388 375 541Z')+
    line('M366 334C342 300 270 322 231 264M369 333C391 297 472 321 505 264',3.2)+
    spray('M369 135C348 108 314 130 276 88',[[277,88,-45,41],[304,110,-84,28,.63],[312,114,-14,40,.84]])+
    spray('M369 131C395 104 428 121 449 86',[[449,86,30,40],[416,111,84,34,.67],[397,116,15,29,.84]])+
    spray('M368 89Q360 69 343 64',[[344,65,-57,29,.78],[370,82,49,34]])+
    spray('M364 288Q327 264 317 237',[[317,237,-17,34],[333,263,-76,29,.65]])+
    spray('M366 286Q398 276 415 245',[[415,245,21,38,.82],[399,266,79,30,.62]])
  );
  for(const side of [0,2]){
   // Mirror only the skeleton. Small differences between the sprays keep the canopy organic.
   const mirror=side===2, flip=mirror?' transform="translate(736 0) scale(-1 1)"':'';
   const stems=
    taper('M366 541C354 468 279 471 197 424C131 386 93 321 113 248C105 323 146 381 202 414C293 465 354 435 374 542Z')+
    taper('M111 251C114 203 169 201 168 135C177 200 117 210 116 251Z')+
    line('M138 356C144 310 212 314 231 264M186 411C162 393 126 387 103 413',3)+
    line('M228 433C279 451 311 407 368 417',3.4);
   const upper=mirror?
    spray('M116 241C101 203 74 210 64 166',[[64,166,-25,42],[78,193,-75,38,.7],[93,205,10,41,.82],[111,225,-84,28,.65]]):
    spray('M115 232Q74 213 66 171',[[66,171,-40,46],[76,198,-77,33,.64],[88,212,12,44,.82],[100,223,-83,25,.68]]);
   const inner=mirror?
    spray('M150 191Q188 186 207 155',[[207,155,47,40],[187,174,75,30,.64]]):
    spray('M155 183Q191 181 206 158',[[206,158,42,38],[187,175,86,32,.7]]);
   const outer=spray('M159 381C114 371 63 393 48 346',
    [[48,346,-28,41,.85],[65,369,-81,34,.64],[86,377,-11,35],[102,379,-51,26,.63]]);
   const low=spray('M288 455C245 458 221 517 156 518',
    [[156,518,-103,43],[189,512,-52,39,.64],[203,505,-147,36,.82],[232,482,-18,31,.68]]);
   const fork=spray('M227 433Q205 408 212 371',
    [[212,371,8,43],[211,391,55,38,.76],[218,411,-38,32,.61]]);
   const twig=spray('M171 320Q184 292 168 263',
    [[168,263,-29,29,.77],[174,288,38,33,.8]]);
   tree+=limb(side,'<g'+flip+'>'+stems+upper+inner+outer+low+fork+twig+'</g>');
  }
  let art='<g transform="scale('+sx+' '+sy+')">'+tree+'</g>';
  const fs=w<306?11.5:narrow?12.25:small?13:13.5, hs=narrow?15.5:small?17:18.5;
  const candidates=['模型终身进化','端侧原生模型','跨设备群体智能'];
  function region(j,x,y,tx,ty,lines,kind){
   const X=tx*sx,Y=ty*sy,main=kind==='question',linked=kind==='joint';
   const size=main?hs:fs, height=size*lines.length+4*(lines.length-1);
   const width=Math.max(...lines.map(t=>t==='生成式 Infra'?5.6:t.length))*size+8;
   const text=lines.map((name,i)=>label(X,Y-height/2+size*.84+i*(size+4),name,'middle',size,'currentColor',main?640:480,main?'class="gex-display"':'')).join('');
   const r=main?4.7:linked?4:2.9;
   const [a,b]=groups[j];
   const node='<g transform="translate('+pp(x*sx,y*sy)+')">'+disc(0,0,r+1.2,B)+
     disc(0,0,r,C[a])+ (linked?'<path fill="'+C[b]+'" d="M0 -'+r+'a'+r+' '+r+' 0 0 1 0 '+(2*r)+'Z"/>':'')+
     '<circle class="gex-focus-ring" r="'+(r+3.6)+'" stroke="currentColor" stroke-width="1.2" fill="none"/><circle r="15" fill="transparent"/></g>';
   const hit='<rect x="'+(X-width/2)+'" y="'+(Y-Math.max(height+9,35)/2)+'" width="'+width+'" height="'+Math.max(height+9,35)+'" fill="transparent"/>';
   const heading=main?' gex-question':'';
   art+='<g class="gex-region cursor-interaction'+heading+'" data-zone="'+j+'" style="--bough:'+C[a]+'">'+node+hit+text+'</g>';
  }
  perches.forEach(([x,y],j)=>{
   if(j<3){
    const gap=narrow?(j===1?37:54):46;
    region(j,x,y,x,y+gap,[names[j]],'question');
   }
   else{
    const broken=[['端侧混合','具身基模'],['长期记忆','与遗忘'],['端侧智能','原生 OS']];
    const offset=narrow&&j!==5?(j===3?-22:22):0;
    region(j,x,y,x+offset,y-(narrow?(j===5?62:50):43),narrow?broken[j-3]:[names[j]],'joint');
   }
  });
  region(0,168,135,168,100,['生成式 Infra']);
  region(2,568,135,568,100,['情感与心理健康']);
  region(1,369,54,369,20,['模型终身进化']);
  region(0,103,413,112,451,['端侧原生模型']);
  region(2,633,413,narrow?612:624,451,['跨设备群体智能']);
  const center=368*sx,base=trunkY*sy;
  art+=disc(center,base+5.8*med,med*20,B);
  tr(crest,'translate('+pp(center,base)+') scale('+med+')');
  attr(svg,'viewBox','0 0 '+w+' '+h);
  box.innerHTML=art;
  markers=Array.from(box.querySelectorAll('[data-zone]'));lit=-2;
  attr(svg,'aria-label','黄金体验研究树。智能的边界涵盖生成式 Infra 与端侧原生模型。智能的进化研究模型终身进化。人机共生涵盖情感与心理健康和跨设备群体智能。边界与进化共同研究端侧混合具身基模，进化与共生共同研究长期记忆与遗忘，共生与边界共同研究端侧智能原生 OS。');
  for(const el of box.querySelectorAll('.gex-region')){
    const i=Number(el.dataset.zone);
    if(i>=3){
      attr(el,'tabindex','0');attr(el,'role','button');attr(el,'aria-label',names[i]);
      attr(el,'aria-pressed',String(focus===i));
    }
    if(candidates.includes(el.textContent)){
      const title=document.createElementNS(svg.namespaceURI,'title');
      title.textContent='候选方向';
      el.append(title);
    }
  }
  pose();
 }
 function set(n,save=false){
  const index=Number.isInteger(n)&&n>=0&&n<groups.length?n:-1;
  const changed=focus!==index;
  focus=index;
  if(!last)render();
  if(save||changed){
   if(paused){started=null;origin=null;next=now+.64;pose()}
   else if(save)beginTour();
   else{started=null;origin=null;next=now+1.08;pose()}
  }
  guides.forEach((el,i)=>attr(el,'aria-pressed',String(focus===i)));
  box.querySelectorAll('[role="button"]').forEach(el=>attr(el,'aria-pressed',String(focus===Number(el.dataset.zone))));
  reflect();
 }
 function toggle(i){set(focus===i?-1:i,true)}
 function togglePause(){
  paused=!paused;
  if(!paused&&started===null)next=focus<0?now+.45:Infinity;
  reflect();refresh();
 }
 root.addEventListener('keydown',e=>{
   if(e.key!=='Enter'&&e.key!==' ')return;
   const region=e.target.closest('.gex-region');
   if(!region&&e.target!==wheelTarget)return;
   e.preventDefault();
   if(!e.repeat)region?toggle(Number(region.dataset.zone)):togglePause();
 });
 box.addEventListener('click',e=>{const el=e.target.closest('[data-zone]');if(el)toggle(Number(el.dataset.zone))});
 crest.addEventListener('pointerenter',()=>{attentive=true});
 crest.addEventListener('pointerleave',()=>{attentive=false});
 crest.addEventListener('click',event=>{
  const el=event.target.closest('[data-heart]');
  if(el)toggle(+el.dataset.heart);
  else togglePause();
 });
 reduced.addEventListener('change',()=>{
  paused=reduced.matches;started=null;next=now+1.6;pose();reflect();refresh();
 });
 document.addEventListener('visibilitychange',refresh);
 new ResizeObserver(()=>{
  const rect=svg.getBoundingClientRect();
  if(Math.floor(rect.width)!==last||Math.round(rect.height)!==lastHeight)render();
 }).observe(svg);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(svg);
 // Preserve direct links from the previous research list.
 const anchors={'#project-mobile-agent-os':5,'#project-device-native':0,'#project-agent-memory':4,'#project-vibe-infra':0,'#project-multi-agent':2};
 function followLink(){
   const i=anchors[location.hash];
   if(i===undefined)return;
   set(i,true);
   root.scrollIntoView({block:'start'});
 }
 set(-1);refresh();followLink();
 window.addEventListener('hashchange',followLink);
})();
