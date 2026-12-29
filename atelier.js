(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paintCanvas=document.getElementById('atelierPaint');
const brushCanvas=document.getElementById('atelierBrushes');
const art=document.querySelector('.hero-art');
if(!paintCanvas||!brushCanvas||!art||!window.Paint||!window.Brushes)return;
try{if(!Paint.init(paintCanvas)||!Brushes.init(brushCanvas))return;}catch(error){console.warn('Atelier renderer unavailable; retaining static hero.',error);return;}
let painting=null,strokes=[],active=false,complete=false,raf=0,last=0,visible=!document.hidden,observer=null,button=null,studyIndex=0,cycleTimer=0,transitioning=false,order=[0,1,2,3],orderAt=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cubic=(a,b,c,d,n=48)=>{const out=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return out};
const arc=(cx,cy,rx,ry,a,b,n=54)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]});
function makeBrush(kind,color){return{x:0,y:0,z:28,kind,az:0,tilt:.76,roll:0,len:kind==='wide'?238:kind==='round'?150:194,size:kind==='wide'?25:kind==='round'?13:18,bx:0,by:0,handle:'#87502f',tip:'#b69a69',hair:'#d7c29e',paint:color,load:.84,alpha:1}}
function add(pg,pts,width,colors,kind='flat',body=1.25,dry=.24,rag=.3,speed=560){
 const stroke=new Paint.Stroke(pg,pts,{mode:0,width,c:colors,body,dry,rag,alpha:.98,lod:0});
 strokes.push({stroke,kind,color:colors[0],speed});
}
function compose(index=0){
 Paint.clear();strokes=[];painting=new Paint.Painting(art,'#f3f0e8');
 const w=painting.w,h=painting.h,m=Math.min(w,h),P=(x,y)=>[w*x,h*y];
 // A small landscape study: a sunlit stone bridge over a winding river.
 // Broad underpainting first; dry-brush detail and fine calligraphy last.
 add(painting,cubic(P(.05,.35),P(.22,.08),P(.59,.08),P(.91,.28)),m*.115,['#a9b9c4','#c8d0c9','#e5d7b7'],'wide',1.3,.38,.38,690);
 add(painting,arc(w*.72,h*.27,m*.115,m*.115,-2.7,2.2),m*.075,['#d9ad43','#f0d27a','#e9c66c'],'wide',1.5,.12,.24,500);
 // distant ridges
 add(painting,cubic(P(.02,.48),P(.2,.29),P(.32,.34),P(.48,.43)),m*.075,['#829b8b','#a4ad91','#6d887e'],'wide',1.3,.42,.4);
 add(painting,cubic(P(.47,.43),P(.64,.29),P(.78,.34),P(.98,.46)),m*.09,['#758c85','#a6aa91','#657f77'],'wide',1.25,.4,.42);
 // bridge shadow and the stone arch, painted in overlapping passes
 add(painting,cubic(P(.15,.62),P(.34,.53),P(.66,.53),P(.86,.62)),m*.105,['#8c765b','#b39a73','#76644e'],'wide',1.55,.22,.28,470);
 add(painting,arc(w*.505,h*.635,w*.285,h*.205,Math.PI,Math.PI*2),m*.065,['#294b69','#45647a','#1d3c5a'],'wide',1.45,.22,.3,430);
 add(painting,cubic(P(.17,.59),P(.34,.56),P(.66,.56),P(.84,.59)),m*.045,['#d7c49d','#eee0bd','#a58d69'],'flat',1.3,.22,.26,460);
 // arch piers and a small parapet rhythm
 [.27,.43,.59,.75].forEach((x,i)=>add(painting,cubic(P(x,.57),P(x-.008,.61),P(x+.01,.66),P(x,.69)),m*.022,['#b49a72','#e4d1a9','#806b51'],'round',1.1,.32,.35,500));
 // river current: long directional strokes with visible dry edges
 add(painting,cubic(P(.12,.77),P(.33,.68),P(.57,.83),P(.91,.73)),m*.095,['#315d78','#547f89','#244d68'],'wide',1.35,.28,.42,620);
 add(painting,cubic(P(.04,.86),P(.26,.78),P(.51,.92),P(.78,.82)),m*.05,['#6d9a91','#9db6a2','#477d79'],'flat',1.2,.48,.48,650);
 add(painting,cubic(P(.38,.91),P(.58,.83),P(.76,.94),P(.98,.86)),m*.027,['#e3c98e','#f0dfb8','#b99c6c'],'round',.9,.55,.52,650);
 // left cypress and right olive tree; trunks first, then separate foliage dabs
 add(painting,cubic(P(.13,.66),P(.12,.52),P(.14,.4),P(.17,.34)),m*.026,['#684f3a','#8c6848','#493f35'],'round',1.15,.34,.36,420);
 add(painting,cubic(P(.84,.65),P(.84,.54),P(.87,.45),P(.9,.4)),m*.022,['#75583d','#a17b4f','#594a39'],'round',1.1,.35,.38,420);
 [[.14,.39,.11],[.17,.44,.085],[.11,.48,.075],[.87,.43,.09],[.91,.47,.08],[.84,.51,.07]].forEach((v,i)=>add(painting,cubic(P(v[0]-v[2],v[1]),P(v[0]-.03,v[1]-.08),P(v[0]+.04,v[1]-.09),P(v[0]+v[2],v[1]+.015)),m*(i%2?.045:.055),i<3?['#496c55','#78906a','#9aa27a']:['#526c50','#81906a','#a3a17a'],'flat',1.15,.5,.5,520));
 // dry-brush light on the bridge and river glints
 add(painting,cubic(P(.25,.585),P(.42,.57),P(.58,.57),P(.76,.585)),m*.012,['#f0dfbb','#fff0d0','#c7b28d'],'round',.7,.72,.62,650);
 add(painting,cubic(P(.2,.79),P(.32,.75),P(.42,.8),P(.54,.78)),m*.009,['#d6e0d0','#f1e4c4','#a6c0b0'],'round',.7,.78,.62,700);
 add(painting,cubic(P(.61,.85),P(.7,.82),P(.79,.86),P(.9,.82)),m*.008,['#d8e1d2','#f1e4c4','#a8c4b8'],'round',.7,.8,.62,700);
 // two fine calligraphic strokes finish the composition
 add(painting,cubic(P(.06,.94),P(.28,.91),P(.31,.96),P(.49,.94)),m*.006,['#a9784d','#c59a69','#8c6547'],'round',.62,.82,.68,720);
 add(painting,cubic(P(.72,.19),P(.77,.15),P(.82,.16),P(.87,.21)),m*.007,['#fff0c8','#f5e2b4','#d9b66c'],'round',.6,.75,.58,650);
 if(index!==0)extraStudy(index);
 painting.measure();Paint.resize();Brushes.resize();Paint.render(true);
}
function extraStudy(index){
 const w=painting.w,h=painting.h,m=Math.min(w,h),P=(x,y)=>[w*x,h*y];
 const path=(pts,width,c,kind='round',speed=540,dry=.48)=>add(painting,pts,width,c,kind,1.05,dry,.42,speed);
 const line=(a,b,c,d,width,color)=>path([P(a,b),P(c,d)],m*width,[color,color,color],'round',620,.65);
 if(index===1){
  path(cubic(P(.49,.92),P(.44,.68),P(.53,.43),P(.5,.12)),m*.024,['#365d4d','#719071','#9aa67a'],'round',430,.3);
  for(let i=0;i<7;i++){const y=.28+i*.085,side=i%2?1:-1,x=.5+side*(.11+(i%3)*.025);path(cubic(P(.5,y+.13),P(.5+side*.08,y+.08),P(x+side*.08,y-.05),P(x,y)),m*.065,i%2?['#718a68','#9eb184','#d1c49a']:['#315f50','#64866a','#9cad7b'],'wide',430,.4);path(cubic(P(.5,y+.13),P(.5+side*.08,y+.08),P(x+side*.08,y-.05),P(x,y)),m*.009,['#e6d9b9','#f0e5c8','#aab38b'],'round',640,.7)}
  path(arc(w*.5,h*.16,m*.11,m*.08,Math.PI,Math.PI*2),m*.028,['#b88a4c','#dfc27e','#f1dfb6'],'round',420,.3);
 }else if(index===2){
  path(cubic(P(.12,.82),P(.18,.48),P(.28,.2),P(.5,.18)),m*.075,['#b5a58a','#e4d7bd','#7b827d'],'wide',470,.35);
  path(cubic(P(.5,.18),P(.74,.17),P(.84,.48),P(.88,.82)),m*.075,['#8c9b96','#c8c9b9','#647c7a'],'wide',470,.38);
  path(arc(w*.5,h*.64,w*.25,h*.34,Math.PI,Math.PI*2),m*.04,['#203bd5','#4663a2','#182c6d'],'wide',450,.25);
  path(cubic(P(.1,.66),P(.31,.58),P(.68,.58),P(.9,.66)),m*.06,['#d2b98a','#f0dfbd','#9b8664'],'wide',420,.28);
  for(let i=0;i<8;i++){const x=.2+i*.085;line(x,.62,x,.76,.012,'#77684f')}
 }else if(index===3){
  path(arc(w*.5,h*.5,m*.23,m*.34,-Math.PI*.82,Math.PI*.82),m*.08,['#b67b52','#e3b47e','#8b604a'],'wide',470,.28);
  path(arc(w*.5,h*.5,m*.23,m*.34,Math.PI*.18,Math.PI*.82),m*.055,['#8c654d','#c7966a','#e4c18c'],'wide',470,.42);
  path(arc(w*.5,h*.22,m*.13,m*.045,0,Math.PI*2),m*.025,['#244b72','#527d91','#203bd5'],'round',510,.22);
  path(cubic(P(.3,.39),P(.42,.47),P(.58,.47),P(.7,.39)),m*.045,['#203bd5','#4f7090','#183b66'],'wide',500,.32);
  path(cubic(P(.33,.62),P(.43,.56),P(.57,.56),P(.67,.62)),m*.04,['#176b51','#79a080','#d5c99d'],'wide',510,.5);
 }
}
function drawBrush(item){Brushes.draw(item?[item]:[])}
function finish(){if(complete)return;for(const s of strokes)s.stroke.paintTo(s.stroke.len);complete=true;active=false;Paint.touch();Paint.render(true);drawBrush(null);if(button)button.textContent='NEXT PAINTING ↗';clearTimeout(cycleTimer);if(!reduced)cycleTimer=setTimeout(nextStudy,4200+Math.random()*2600)}
function begin(){if(active||complete||!visible)return;active=true;last=0;raf=requestAnimationFrame(frame);if(button)button.textContent='PAINTING…'}
function shuffleOrder(){order=[0,1,2,3];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}if(order[0]===studyIndex)[order[0],order[1]]=[order[1],order[0]];orderAt=0}
function nextStudy(){if(transitioning||!visible||reduced)return;transitioning=true;clearTimeout(cycleTimer);const start=performance.now(),duration=950;function wipe(t){const k=Math.min(1,(t-start)/duration),r=art.getBoundingClientRect(),b=makeBrush('wide','#b7a78b');b.x=r.left-20+(r.width+40)*k;b.y=r.top+r.height*(.5+.04*Math.sin(k*6));b.az=0;b.roll=Math.PI/2;b.z=34;b.len=240;b.size=30;b.load=.08;drawBrush(b);if(k<1&&visible)requestAnimationFrame(wipe);else{drawBrush(null);Paint.clear();if(orderAt>=order.length)shuffleOrder();studyIndex=order[orderAt++];compose(studyIndex);complete=false;active=false;transitioning=false;if(reduced)finish();else begin()}}requestAnimationFrame(wipe)}
function replay(){clearTimeout(cycleTimer);if(raf)cancelAnimationFrame(raf);raf=0;active=false;nextStudy()}
function frame(t){
 raf=0;if(!visible||document.hidden||!active)return;
 const dt=Math.min(.035,Math.max(.001,(t-last)/1000||.016));last=t;
 let index=strokes.findIndex(s=>s.stroke.u<s.stroke.len-.01);
 if(index<0){finish();return}
 const task=strokes[index],s=task.stroke;s.paintTo(Math.min(s.len,s.u+task.speed*dt));
 const p=s.at(s.u),prev=s.at(Math.max(0,s.u-s.step)),angle=Math.atan2(p.y-prev.y,p.x-prev.x);
 const b=makeBrush(task.kind,task.color);b.x=painting.x+p.x;b.y=painting.y+p.y-scrollY;b.az=angle;b.roll=angle+Math.PI/2;b.bx=Math.cos(angle)*-8;b.by=Math.sin(angle)*-8;b.load=clamp(1-s.u/s.len*.4,.46,.9);
 drawBrush(b);Paint.render();raf=requestAnimationFrame(frame);
}
function onScroll(){Paint.render(true);if(active&&art.getBoundingClientRect().bottom<0)finish()}
function onResize(){const wasComplete=complete;if(raf)cancelAnimationFrame(raf);raf=0;active=false;Paint.clear();compose(studyIndex);complete=false;if(wasComplete||reduced)finish();else begin()}
function boot(){
 shuffleOrder();studyIndex=order[orderAt++];compose(studyIndex);art.classList.add('atelier-ready');
 button=document.createElement('button');button.type='button';button.className='atelier-replay';button.textContent='REPAINT STUDY ↺';button.setAttribute('aria-label','Replay the hand-painted landscape');button.addEventListener('click',replay);art.append(button);
 if(reduced)finish();else begin();
 observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting&&e.boundingClientRect.bottom<0&&active)finish();else if(e.isIntersecting&&!complete&&!active)begin()}},{threshold:0});
 observer.observe(art);
}
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible&&active&&!raf)raf=requestAnimationFrame(frame);else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}if(!visible&&cycleTimer){clearTimeout(cycleTimer);cycleTimer=0}else if(visible&&complete&&!reduced&&!transitioning)cycleTimer=setTimeout(nextStudy,1800)});
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{clearTimeout(window.__atelierResize);window.__atelierResize=setTimeout(onResize,220)},{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(()=>requestAnimationFrame(boot));else addEventListener('load',boot,{once:true});
})();