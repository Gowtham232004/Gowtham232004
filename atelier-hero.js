/* The Atelier — a real bristle-rendered painting sequence.
 * Paint, brush geometry and autonomous brush scheduling are adapted under MIT;
 * see THIRD_PARTY_NOTICES.md.
 */
(()=>{'use strict';
const art=document.querySelector('.hero-art'),paintCanvas=document.getElementById('paint'),brushCanvas=document.getElementById('brushes');
if(!art||!paintCanvas||!brushCanvas)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer: coarse)').matches;
const C={blue:'#203bd5',blueHi:'#4566ec',blueDeep:'#182b9b',yellow:'#ffd52f',yellowHi:'#ffe783',orange:'#e8874d',terracotta:'#b85d43',green:'#416e58',greenHi:'#78936c',cream:'#f3f0e8',ink:'#272a31',paper:'#e8e1d3'};
window.PAINT=C;
let ok=false,painting,raf=0,last=0,visible=!document.hidden,complete=false;
try{ok=Paint.init(paintCanvas)&&Brushes.init(brushCanvas)}catch(e){console.error('Atelier renderer unavailable',e)}
if(!ok){document.documentElement.classList.add('atelier-flat');return}
document.documentElement.classList.add('atelier-live');
painting=new Paint.Painting(art,C.cream);
function bezier(p0,p1,p2,p3,n=28){const a=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;a.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}return a}
function ellipse(cx,cy,rx,ry,start=0,end=Math.PI*2,n=60){const a=[];for(let i=0;i<=n;i++){const t=start+(end-start)*i/n;a.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}return a}
function task(key,kind,pts,opt={},needs=[]){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return Crew.add({key,kind,order:0,x:painting.x+(Math.min(...xs)+Math.max(...xs))/2,top:painting.y+Math.min(...ys)-opt.width,bottom:painting.y+Math.max(...ys)+opt.width,needs,steps:[Crew.step.stroke(painting,pts,{width:opt.width||18,c:opt.c||[C.blue],body:opt.body??1.1,dry:opt.dry??.12,rag:opt.rag??.18,press:opt.press??1,smooth:true},opt.speed||1000)]})}
const tasks=[];let prev=[];
function add(key,kind,pts,opt){const t=task(key,kind,pts,opt,prev);tasks.push(t);prev=[t];return t}
function rows(x,y,w,h,n,colors,width){for(let i=0;i<n;i++){const t=(i+.5)/n,half=Math.sin(Math.PI*t)*w*.5,cy=y+t*h;const pts=bezier([x-half,cy+4],[x-half*.45,cy-7],[x+half*.45,cy+8],[x+half,cy-2],20);add('vessel-glaze-'+i,'wide',pts,{width:width||h/n*1.5,c:colors[i%colors.length],speed:1600,body:1.35,rag:.14})}}
let currentScene=-1,cycleTimer=null,transitioning=false,phase='paint',eraseTasks=[];
const palettes=[
 {name:'SKILLPROOF / EVIDENCE PIPELINE',ground:'#d7d0c1'},
 {name:'DEVGUARD / MULTI-AGENT REVIEW',ground:'#d4d0c4'},
 {name:'NETSENTINEL / TOPOLOGY & HEALING',ground:'#d8d0c0'},
 {name:'GITHUB AUDITOR / EVENT PIPELINE',ground:'#d7d0c1'}
];
function compose(){
 const r=art.getBoundingClientRect(),w=r.width,h=r.height;
 const candidates=palettes.map((_,i)=>i).filter(i=>i!==currentScene);
 currentScene=candidates[Math.floor(Math.random()*candidates.length)];
 const scene=palettes[currentScene],caption=art.querySelector('.painting-caption');
 if(caption)caption.textContent=scene.name+' · SYSTEM STUDY';
 const ink=['#203bd5','#176b51','#315a61','#b86d4c'],soft=['#8ca0e8','#8cae9b','#9bb5ad','#d9a16d'];
 const node=(key,x,y,nw,nh,color)=>{
  stroke(key+'-top','brush',line(x,y,x+nw,y,0),{width:3,c:[color],speed:650,body:.5});
  stroke(key+'-right','brush',line(x+nw,y,x+nw,y+nh,0),{width:3,c:[color],speed:650,body:.5});
  stroke(key+'-bottom','brush',line(x+nw,y+nh,x,y+nh,0),{width:3,c:[color],speed:650,body:.5});
  stroke(key+'-left','brush',line(x,y+nh,x,y,0),{width:3,c:[color],speed:650,body:.5});
  stroke(key+'-core','wide',line(x+8,y+nh*.52,x+nw-8,y+nh*.52,0),{width:5,c:[color,soft[currentScene]],speed:780,body:.55});
  for(let k=0;k<3;k++)addEllipse(key+'-port-'+k,x+nw*(.22+k*.28),y+nh*.25,2.8,2.8,[color],2,'brush');
 };
 const addEllipse=(key,x,y,rx,ry,color,width=5,kind='brush')=>stroke(key,kind,ellipse(x,y,rx,ry,0,Math.PI*2,34),{width,c:color,speed:720,body:.55,rag:.1});
 const link=(key,x1,y1,x2,y2,color,curve=0)=>{
  stroke(key,'brush',bezier([x1,y1],[x1+(x2-x1)*.32,y1+curve],[x1+(x2-x1)*.68,y2+curve],[x2,y2]),{width:3.2,c:[color,soft[currentScene]],speed:900,body:.55,rag:.12});
  const a=Math.atan2(y2-(y1+curve),x2-(x1+(x2-x1)*.68)),sz=7;
  stroke(key+'-arrow-a','brush',line(x2,y2,x2-sz*Math.cos(a-.55),y2-sz*Math.sin(a-.55)),{width:2.4,c:[color],speed:420});
  stroke(key+'-arrow-b','brush',line(x2,y2,x2-sz*Math.cos(a+.55),y2-sz*Math.sin(a+.55)),{width:2.4,c:[color],speed:420});
 };
 // A restrained drafting grid gives every scene a shared studio surface.
 for(let i=0;i<7;i++){
  const x=w*(.12+i*.12),y0=h*.16,y1=h*.84;
  stroke('construction-v-'+i,'pencil',line(x,y0,x,y1,0,8),{width:1,c:['#aeb4a7'],speed:360,body:.18,dry:.5,rag:.05});
 }
 for(let i=0;i<5;i++){
  const y=h*(.2+i*.14);
  stroke('construction-h-'+i,'pencil',line(w*.1,y,w*.9,y,0,8),{width:1,c:['#aeb4a7'],speed:360,body:.18,dry:.5,rag:.05});
 }
 if(currentScene===0){
  // SkillProof: repository selection → AI assessment → evidence → signed credential.
  const y=h*.39,nw=w*.17,nh=h*.2,xs=[w*.08,w*.30,w*.53,w*.76];
  const labels=[['REPO','SOURCE'],['AI','REVIEW'],['EVIDENCE','TRACE'],['SIGNED','BADGE']];
  xs.forEach((x,i)=>{node('skillproof-'+i,x,y,nw,nh,ink[0]);for(let k=0;k<2;k++)stroke('skillproof-label-'+i+'-'+k,'pencil',line(x+8,y+nh*.7+k*7,x+nw-8,y+nh*.7+k*7),{width:1.7,c:[soft[0]],speed:420,body:.25})});
  for(let i=0;i<3;i++)link('skillproof-flow-'+i,xs[i]+nw+3,y+nh*.5,xs[i+1]-4,y+nh*.5,ink[0],i%2? -12:12);
  stroke('skillproof-proof-loop','brush',bezier([xs[2]+nw*.5,y+nh+8],[xs[2]+nw*.5,y+nh+h*.16],[xs[1]+nw*.5,y+nh+h*.16],[xs[1]+nw*.5,y+nh+8]),{width:2.5,c:[ink[2]],speed:1100,body:.45});
 }else if(currentScene===1){
  // DevGuard: orchestrator routes context to specialist agents, then a review gate.
  const cy=h*.51,nw=w*.19,nh=h*.17;
  node('devguard-orchestrator',w*.39,cy-nh*.5,nw,nh,ink[1]);
  const agents=[[w*.08,h*.2],[w*.08,h*.68],[w*.73,h*.2],[w*.73,h*.68]];
  agents.forEach(([x,y],i)=>node('devguard-agent-'+i,x,y,w*.16,h*.14,ink[1]));
  agents.slice(0,2).forEach(([x,y],i)=>link('devguard-in-'+i,x+w*.16,y+h*.07,w*.39,cy,ink[1],i?18:-18));
  agents.slice(2).forEach(([x,y],i)=>link('devguard-out-'+i,w*.58,cy,x,y+h*.07,ink[1],i?18:-18));
  node('devguard-gate',w*.42,h*.79,w*.16,h*.12,ink[3]);
  link('devguard-approval',w*.485,cy+nh*.5,w*.5,h*.79,ink[3],12);
 }else if(currentScene===2){
  // NetSentinel: FRR routers, topology edges, telemetry and bounded healing loop.
  const pts=[[w*.18,h*.29],[w*.5,h*.18],[w*.81,h*.29],[w*.31,h*.68],[w*.69,h*.68]];
  pts.forEach(([x,y],i)=>{addEllipse('netsentinel-router-'+i,x,y,12,12,[ink[2],soft[2]],5);node('netsentinel-device-'+i,x- w*.055,y+h*.055,w*.11,h*.1,ink[2])});
  [[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[3,4]].forEach(([a,b],i)=>link('netsentinel-link-'+i,pts[a][0],pts[a][1],pts[b][0],pts[b][1],ink[2],(i%2?1:-1)*12));
  stroke('netsentinel-telemetry', 'brush',bezier([w*.12,h*.86],[w*.3,h*.76],[w*.67,h*.94],[w*.88,h*.83]),{width:4,c:[ink[3],soft[3]],speed:1200,body:.6});
  link('netsentinel-heal',w*.86,h*.81,w*.76,h*.39,ink[3],-24);
 }else{
  // GitHub Auditor: webhook intake → validation → policy decision → report.
  const y=h*.4,nw=w*.18,nh=h*.21,xs=[w*.08,w*.31,w*.55,w*.78];
  xs.forEach((x,i)=>node('auditor-stage-'+i,x,y,nw,nh,i===2?ink[3]:ink[0]));
  for(let i=0;i<3;i++)link('auditor-event-'+i,xs[i]+nw+2,y+nh*.5,xs[i+1]-3,y+nh*.5,ink[0],i===1?-14:10);
  stroke('auditor-signature','brush',bezier([xs[1]+nw*.5,y+nh+8],[xs[1]+nw*.5,y+nh+h*.19],[xs[3]+nw*.5,y+nh+h*.19],[xs[3]+nw*.5,y+nh+8]),{width:3,c:[ink[1]],speed:1100,body:.5});
  for(let i=0;i<5;i++)stroke('auditor-log-'+i,'pencil',line(w*.22,h*(.78+i*.025),w*.78,h*(.78+i*.025),0,14),{width:1.5,c:[soft[0]],speed:380,body:.2,dry:.45});
 }
 // Registration marks and a fine double-rule finish make the scene feel drafted.
 for(const [x,y] of [[w*.08,h*.12],[w*.92,h*.12],[w*.08,h*.88],[w*.92,h*.88]]){
  stroke('registration-cross','pencil',line(x-5,y,x+5,y),{width:1.4,c:[ink[3]],speed:300,body:.2});
  stroke('registration-cross-v','pencil',line(x,y-5,x,y+5),{width:1.4,c:[ink[3]],speed:300,body:.2});
 }
 if(reduce){tasks.forEach(t=>Crew.instant(t));complete=true}else{Crew.hire('wide',1);Crew.hire('brush',3);Crew.hire('pencil',1)}
}
function beginNextScene(){
 if(transitioning||document.hidden||phase!=='paint')return;
 transitioning=true;phase='erase';complete=false;eraseTasks.length=0;tasks.length=0;prev=[];
 art.classList.remove('atelier-painted');art.classList.add('atelier-erasing');
 const r=art.getBoundingClientRect(),w=r.width,h=r.height;
 // These are real wide-brush strokes loaded with the paper ground, not a CSS fade.
 // Each pass overlaps the previous one so the old pigment is physically overpainted.
 const passes=9;
 for(let i=0;i<passes;i++){
  const y=h*(.09+i*.09),dir=i%2?1:-1;
  const pts=bezier([dir>0?-w*.08:w*1.08,y+5],[w*.28,y-12],[w*.72,y+12],[dir>0?w*1.08:-w*.08,y-3],36);
  const t=task('paper-erase-'+i,'wide',pts,{width:Math.max(42,Math.min(72,h*.155)),c:[C.cream,'#eee9dd','#e5dfd1'],speed:Math.max(1300,w*2.7),body:.32,dry:.08,rag:.12,press:1},prev);
  eraseTasks.push(t);prev=[t];
 }
 Crew.hire('wide',3);Crew.hire('brush',2);
 transitioning=false;wake();
}
function finishErase(){
 if(phase!=='erase'||!eraseTasks.length||!eraseTasks.every(t=>t.done))return;
 phase='paint';art.classList.remove('atelier-erasing');
 Crew.reset();Paint.clear();tasks.length=0;prev=[];eraseTasks.length=0;
 painting=new Paint.Painting(art,C.cream);complete=false;compose();wake();
}

function frame(t){raf=0;if(!visible)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;
 Crew.update(dt);Paint.lamp.tx=.52;Paint.lamp.ty=.38;Paint.lamp.x+=(Paint.lamp.tx-Paint.lamp.x)*.08;Paint.lamp.y+=(Paint.lamp.ty-Paint.lamp.y)*.08;Paint.render();
 const ar=art.getBoundingClientRect();const list=Crew.agents.filter(a=>a.seen).map(a=>({...a,y:a.y-scrollY})).filter(a=>a.x>=ar.left-12&&a.x<=ar.right+12&&a.y>=ar.top-12&&a.y<=ar.bottom+12);Brushes.draw(list);
 if(phase==='paint'&&!complete&&tasks.length&&tasks.every(t=>t.done)){complete=true;art.classList.add('atelier-painted');if(!reduce)cycleTimer=setTimeout(beginNextScene,5200)}
 if(phase==='erase')finishErase();
 if(phase==='erase'||!complete||list.length||Math.abs(Paint.lamp.x-Paint.lamp.tx)>.002)raf=requestAnimationFrame(frame)
}
function wake(){if(!raf&&visible)raf=requestAnimationFrame(frame)}
function resize(){Brushes.resize();Paint.resize();painting?.measure();wake()}
new ResizeObserver(resize).observe(art);addEventListener('resize',resize,{passive:true});addEventListener('scroll',wake,{passive:true});
art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();Paint.lamp.tx=Math.max(.04,Math.min(.96,(e.clientX-r.left)/r.width));Paint.lamp.ty=Math.max(.04,Math.min(.96,(e.clientY-r.top)/r.height));wake()},{passive:true});
new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(art);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}});
const replay=()=>{if(transitioning)return;clearTimeout(cycleTimer);beginNextScene()};
resize();compose();wake();
})();