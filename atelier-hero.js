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
 {name:'BOTANICAL / STILL LIFE',ground:'#d7d0c1'},
 {name:'ARCHITECTURE / FIELD STUDY',ground:'#d4d0c4'},
 {name:'MOUNTAIN / ATMOSPHERE',ground:'#d8d0c0'},
 {name:'CERAMIC / FORM STUDY',ground:'#d7d0c1'},
 {name:'DRAFTING / INSTRUMENT STUDY',ground:'#d6d0c2'}
];
function stroke(key,kind,pts,opt){return add(key,kind,pts,opt)}
function line(x1,y1,x2,y2,bend=0,n=24){return bezier([x1,y1],[x1+(x2-x1)*.33,y1+bend],[x1+(x2-x1)*.66,y2+bend],[x2,y2],n)}
function washGround(w,h,color){stroke('ground-wash','wide',line(w*.05,h*.87,w*.95,h*.85,5),{width:24,c:[color,'#eee7d9','#cfc8b8'],speed:2100,body:.42,rag:.3})}
function compose(){
 const r=art.getBoundingClientRect(),w=r.width,h=r.height,cx=w*.54,cy=h*.52;
 const candidates=palettes.map((_,i)=>i).filter(i=>i!==currentScene);
 currentScene=candidates[Math.floor(Math.random()*candidates.length)];
 const scene=palettes[currentScene],caption=art.querySelector('.painting-caption');if(caption)caption.textContent=scene.name+' · ORIGINAL BRUSH STUDY';
 washGround(w,h,scene.ground);
 const addEllipse=(key,x,y,rx,ry,color,width=12,kind='brush')=>stroke(key,kind,ellipse(x,y,rx,ry,0,Math.PI*2,58),{width,c:color,speed:1700,body:1.25,rag:.23});
 if(currentScene===0){
  const vx=w*.55,vy=h*.54,vw=Math.min(w*.32,176),vh=Math.min(h*.45,218),top=vy-vh*.46;
  addEllipse('sun-disc',w*.61,h*.25,w*.17,h*.17,[C.yellow,C.yellowHi,C.orange],19,'wide');
  const profile=[.34,.43,.62,.91,1,.96,.82,.65,.48,.37,.34];
  for(let i=0;i<profile.length-1;i++){const t=(i+.5)/(profile.length-1),half=vw*.5*(profile[i]+profile[i+1])*.5,yy=top+t*vh;stroke('vessel-glaze-'+i,'wide',line(vx-half,yy,vx+half,yy,Math.sin(i)*5),{width:vh/(profile.length-1)*1.38,c:i<2?[C.blueDeep,C.blue,C.blueHi]:i<7?[C.terracotta,C.orange,C.yellow]:[C.blue,C.blueDeep,C.green],speed:1400,body:1.4,rag:.17})}
  stroke('vase-lip','brush',line(vx-vw*.19,top+vh*.04,vx+vw*.19,top+vh*.04,-4),{width:13,c:[C.yellow,C.yellowHi,C.orange],speed:850});
  stroke('stem','brush',line(vx,top+vh*.1,w*.36,h*.15,-34),{width:6,c:[C.green,C.greenHi],speed:1000});
  stroke('leaf-left','brush',bezier([w*.46,h*.36],[w*.34,h*.23],[w*.25,h*.31],[w*.36,h*.41]),{width:17,c:[C.green,C.greenHi,'#b0a56c'],speed:900});
  stroke('leaf-right','brush',bezier([w*.48,h*.32],[w*.61,h*.18],[w*.7,h*.27],[w*.62,h*.37]),{width:17,c:[C.green,C.greenHi,'#b0a56c'],speed:900});
  addEllipse('flower',w*.36,h*.16,Math.min(w*.08,38),Math.min(w*.07,32),[C.orange,C.yellow,C.yellowHi],11);
 }else if(currentScene===1){
  // Architectural field sketch: a hand-painted arched bridge, masonry and reflected water.
  const bx=w*.53,by=h*.59,span=w*.62,base=by+h*.18,top=by-h*.18;
  stroke('horizon','wide',line(w*.08,h*.45,w*.93,h*.44,-4),{width:7,c:['#a7a18e','#e7dfcf'],speed:1200,body:.5});
  stroke('bridge-deck','wide',line(bx-span*.5,top,bx+span*.5,top,-2),{width:17,c:[C.terracotta,'#d7a16a','#9e674b'],speed:1500});
  for(let i=0;i<17;i++){const x=bx-span*.47+i*span*.94/16;stroke('arch-rib-'+i,'brush',bezier([x,top+4],[x-4,top+34],[x-9,base-14],[x-13,base]),{width:3.2,c:['#a65f43','#d9a16d','#796d5b'],speed:460,body:.55,dry:.3})}
  stroke('bridge-arch','brush',bezier([bx-span*.34,top+15],[bx-span*.27,base+h*.03],[bx+span*.27,base+h*.03],[bx+span*.34,top+15]),{width:9,c:['#75584b','#bd8057','#e4b67d'],speed:1600});
  for(let i=0;i<8;i++)stroke('water-reflection-'+i,'wide',line(w*(.18+i*.025),base+h*(.05+i*.025),w*(.72+i*.018),base+h*(.05+i*.025),Math.sin(i)*3),{width:3+i%3,c:i%2?['#557d78','#8eb0a0']:['#c38b62','#e0b78b'],speed:600,body:.45,dry:.35});
  stroke('distant-hill','brush',bezier([w*.06,h*.4],[w*.25,h*.18],[w*.38,h*.32],[w*.51,h*.39]),{width:13,c:['#71866d','#a6a17a'],speed:1300});
  stroke('near-hill','brush',bezier([w*.58,h*.4],[w*.7,h*.2],[w*.83,h*.28],[w*.96,h*.38]),{width:14,c:['#54715d','#87936d'],speed:1300});
 }else if(currentScene===2){
  // Atmospheric landscape: layered ridges, a winding river and dry-brush pines.
  addEllipse('pale-sun',w*.73,h*.22,w*.12,h*.12,['#e9c66c','#f2d991','#f4e8c8'],14,'wide');
  for(let layer=0;layer<4;layer++){const y=h*(.35+layer*.105),amp=18+layer*5;stroke('ridge-'+layer,'wide',bezier([w*.02,y+amp],[w*.24,y-amp*1.5],[w*.46,y+amp*.8],[w*.98,y-amp*.3]),{width:18-layer*2,c:layer<2?['#82917e','#a8a58c','#d1c4a8']:['#71816a','#8e8b70','#b6a17d'],speed:1600,body:.7,rag:.28})}
  stroke('river','wide',bezier([w*.48,h*.95],[w*.3,h*.72],[w*.76,h*.66],[w*.55,h*.49]),{width:28,c:['#557c82','#8eb0a9','#d5d0b9'],speed:1900,body:.8,rag:.25});
  for(let i=0;i<13;i++){const x=w*(.08+i*.068),y=h*(.53+(i%4)*.055);stroke('pine-trunk-'+i,'brush',line(x,y-30,x,y+24,0,8),{width:3,c:['#625a45','#79654b'],speed:400,body:.5});for(let k=0;k<3;k++)stroke('pine-bough-'+i+'-'+k,'brush',bezier([x,y-25+k*13],[x-12,y-10+k*13],[x+12,y-9+k*13],[x,y+1+k*13]),{width:8,c:['#4e6d58','#71866a','#9b986e'],speed:480,body:.8,rag:.3})}
 }else if(currentScene===3){
  // Ceramic vessel on linen: broad glaze bands and a restrained cast shadow.
  const vx=w*.53,top=h*.25,vh=h*.55,vw=Math.min(w*.42,218),profile=[.18,.31,.58,.92,1,.92,.68,.44,.28,.24];
  addEllipse('backdrop-disc',w*.69,h*.29,w*.15,h*.17,['#d9b978','#e9d7a7'],18,'wide');
  for(let i=0;i<profile.length-1;i++){const t=(i+.5)/(profile.length-1),half=vw*.5*(profile[i]+profile[i+1])*.5,y=top+t*vh;stroke('ceramic-band-'+i,'wide',bezier([vx-half,y],[vx-half*.5,y-6],[vx+half*.5,y+7],[vx+half,y]),{width:vh/(profile.length-1)*1.45,c:i<3?['#527b79','#8cb2a4','#d6c7a4']:i<7?['#b86d4c','#d79564','#e5bd87']:['#315a61','#527d7b','#a7b8a0'],speed:1500,body:1.45,rag:.2})}
  stroke('ceramic-rim','brush',line(vx-vw*.16,top+4,vx+vw*.16,top+4,-3),{width:12,c:['#e9d5a7','#fff0cc'],speed:800});
  stroke('ceramic-highlight','brush',bezier([vx-vw*.2,top+vh*.28],[vx-vw*.28,top+vh*.48],[vx-vw*.22,top+vh*.65],[vx-vw*.12,top+vh*.8]),{width:4,c:['#f2d8ad','#fff0d1'],speed:950,body:.4,dry:.15});
 }else{
  // Drafting-table still life: architectural elevation, parallel rule and brass compass.
  const cx=w*.51,cy=h*.49,r=Math.min(w*.25,118),left=w*.12,right=w*.88,top=h*.2,bottom=h*.78;
  stroke('plan-sheet-edge','wide',line(left,top,right,top,0),{width:5,c:['#b7ae9b','#f4eddb'],speed:850,body:.35,dry:.35});
  stroke('plan-sheet-side','wide',line(right,top,right,bottom,0),{width:5,c:['#b7ae9b','#f4eddb'],speed:850,body:.35,dry:.35});
  stroke('plan-sheet-base','wide',line(right,bottom,left,bottom,0),{width:5,c:['#b7ae9b','#f4eddb'],speed:850,body:.35,dry:.35});
  stroke('plan-sheet-left','wide',line(left,bottom,left,top,0),{width:5,c:['#b7ae9b','#f4eddb'],speed:850,body:.35,dry:.35});
  for(let i=0;i<8;i++){
   const yy=top+h*(.08+i*.055);
   stroke('draft-rule-'+i,'brush',line(left+w*.08,yy,right-w*.08,yy,0,18),{width:i===0?3:1.6,c:i===0?['#6b7e7a']:['#81918a','#aab2a3'],speed:480,body:.35,dry:.48});
  }
  stroke('elevation-ground','wide',line(w*.24,h*.68,w*.78,h*.68,0),{width:5,c:['#315a61','#78908a'],speed:850,body:.45,dry:.2});
  stroke('elevation-wall','brush',line(w*.34,h*.43,w*.34,h*.68,0),{width:5,c:['#315a61','#587d79'],speed:850});
  stroke('elevation-wall-top','brush',line(w*.34,h*.43,w*.68,h*.43,0),{width:5,c:['#315a61','#587d79'],speed:850});
  stroke('elevation-wall-right','brush',line(w*.68,h*.43,w*.68,h*.68,0),{width:5,c:['#315a61','#587d79'],speed:850});
  stroke('elevation-roof-a','brush',line(w*.29,h*.44,w*.51,h*.29,-4),{width:6,c:['#b86d4c','#d49a6a'],speed:850});
  stroke('elevation-roof-b','brush',line(w*.51,h*.29,w*.73,h*.44,4),{width:6,c:['#b86d4c','#d49a6a'],speed:850});
  stroke('elevation-door','brush',bezier([w*.46,h*.68],[w*.45,h*.56],[w*.55,h*.56],[w*.54,h*.68]),{width:4,c:['#b86d4c','#d49a6a'],speed:850});
  stroke('compass-arm-a','brush',line(cx-r*.72,cy-r*.45,cx+r*.62,cy+r*.5,0),{width:5,c:['#b17a43','#e1bd7b'],speed:900});
  stroke('compass-arm-b','brush',line(cx-r*.72,cy+r*.5,cx+r*.62,cy-r*.45,0),{width:5,c:['#b17a43','#e1bd7b'],speed:900});
  addEllipse('compass-hinge',cx-r*.72,cy-r*.45,6,6,['#bd7f42','#f2d49a'],4);
  stroke('rolled-plan','wide',bezier([w*.74,h*.74],[w*.82,h*.72],[w*.84,h*.79],[w*.77,h*.81]),{width:15,c:['#e4d5b8','#b7a98d'],speed:900,body:.6,rag:.25});
 }}
 for(let i=0;i<5;i++){const y=h*(.73+i*.025);stroke('dry-highlight-'+i,'brush',line(w*.2,y,w*.78,y-2,Math.sin(i)*3),{width:2.4,c:i%2?['#f1d9b4','#fff0d4']:[C.blueHi,'#91a9ef'],speed:520,body:.38,dry:.4,rag:.32})}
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
 const list=Crew.agents.filter(a=>a.seen).map(a=>({...a,y:a.y-scrollY}));Brushes.draw(list);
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