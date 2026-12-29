(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paintCanvas=document.getElementById('atelierPaint'),brushCanvas=document.getElementById('atelierBrushes'),art=document.querySelector('.hero-art');
if(!paintCanvas||!brushCanvas||!art||!window.Paint||!window.Brushes)return;
try{if(!Paint.init(paintCanvas)||!Brushes.init(brushCanvas))return}catch(e){console.warn('Atelier fallback',e);return}
let painting=null,tasks=[],active=false,complete=false,raf=0,last=0,visible=!document.hidden,button=null,scene=0,timer=0,transitioning=false,phase='paint',order=[],orderAt=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const C=(a,b,c,d,n=42)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]});
const A=(x,y,rx,ry,a,b,n=48)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]});
function brush(kind,color){return{x:0,y:0,z:28,kind,az:0,tilt:.76,roll:0,len:kind==='wide'?238:kind==='round'?150:194,size:kind==='wide'?25:kind==='round'?13:18,bx:0,by:0,handle:'#87502f',tip:'#b69a69',hair:'#d7c29e',paint:color,load:.82,alpha:1}}
function add(pts,width,colors,kind='flat',body=1.2,dry=.35,rag=.38,speed=720){const stroke=new Paint.Stroke(painting,pts,{mode:0,width,c:colors,body,dry,rag,alpha:.98,lod:0});tasks.push({stroke,kind,color:colors[0],speed})}
function beginCanvas(){Paint.clear();tasks=[];painting=new Paint.Painting(art,'#f3f0e8');return{w:painting.w,h:painting.h,m:Math.min(painting.w,painting.h),P:(x,y)=>[painting.w*x,painting.h*y]}}
function landscape(g){
 const{w,h,m,P}=g;
 add(C(P(.04,.36),P(.24,.06),P(.65,.08),P(.96,.31)),m*.12,['#a9b9c4','#c8d0c9','#e5d7b7'],'wide',1.35,.38,.4,760);
 add(A(w*.73,h*.25,m*.105,m*.105,-2.7,2.2),m*.07,['#d9ad43','#f0d27a','#e9c66c'],'wide',1.4,.2,.3,600);
 add(C(P(.02,.48),P(.2,.29),P(.32,.34),P(.48,.43)),m*.075,['#829b8b','#a4ad91','#6d887e'],'wide');
 add(C(P(.47,.43),P(.64,.29),P(.78,.34),P(.98,.46)),m*.09,['#758c85','#a6aa91','#657f77'],'wide');
 add(C(P(.15,.62),P(.34,.53),P(.66,.53),P(.86,.62)),m*.105,['#8c765b','#b39a73','#76644e'],'wide',1.5,.22,.3,560);
 add(A(w*.505,h*.635,w*.285,h*.205,Math.PI,Math.PI*2),m*.065,['#294b69','#45647a','#1d3c5a'],'wide',1.4,.25,.3,520);
 add(C(P(.17,.59),P(.34,.56),P(.66,.56),P(.84,.59)),m*.045,['#d7c49d','#eee0bd','#a58d69'],'flat');
 [.27,.43,.59,.75].forEach(x=>add(C(P(x,.57),P(x-.008,.61),P(x+.01,.66),P(x,.69)),m*.022,['#b49a72','#e4d1a9','#806b51'],'round'));
 add(C(P(.12,.77),P(.33,.68),P(.57,.83),P(.91,.73)),m*.095,['#315d78','#547f89','#244d68'],'wide',1.35,.28,.42,760);
 add(C(P(.04,.86),P(.26,.78),P(.51,.92),P(.78,.82)),m*.05,['#6d9a91','#9db6a2','#477d79'],'flat',1.2,.48,.48,780);
 add(C(P(.38,.91),P(.58,.83),P(.76,.94),P(.98,.86)),m*.027,['#e3c98e','#f0dfb8','#b99c6c'],'round',.9,.55,.52);
 [[.14,.39,.11],[.17,.44,.085],[.11,.48,.075],[.87,.43,.09],[.91,.47,.08],[.84,.51,.07]].forEach((v,i)=>add(C(P(v[0]-v[2],v[1]),P(v[0]-.03,v[1]-.08),P(v[0]+.04,v[1]-.09),P(v[0]+v[2],v[1]+.015)),m*.05,i<3?['#496c55','#78906a','#9aa27a']:['#526c50','#81906a','#a3a17a'],'flat',1.15,.5,.5));
 for(let i=0;i<8;i++){let x=.2+i*.085;add(C(P(x,.79),P(x+.04,.77),P(x+.09,.81),P(x+.13,.78)),m*.008,['#d6e0d0','#f1e4c4','#a6c0b0'],'round',.7,.8,.62,850)}
}
function botanical(g){
 const{w,h,m,P}=g;
 // warm underpainting, trunk and an asymmetrical olive canopy
 add(C(P(.12,.9),P(.26,.68),P(.36,.38),P(.52,.17)),m*.12,['#b8a17b','#d6c29a','#8b7358'],'wide',1.4,.32,.38,620);
 add(C(P(.51,.56),P(.42,.4),P(.29,.36),P(.19,.27)),m*.045,['#735c43','#a78b60','#554d3d'],'round');
 add(C(P(.51,.5),P(.63,.34),P(.76,.34),P(.87,.22)),m*.04,['#735c43','#a78b60','#554d3d'],'round');
 const clusters=[[.22,.28,.12],[.36,.19,.13],[.53,.22,.14],[.7,.25,.13],[.82,.36,.1],[.31,.39,.13],[.56,.39,.14],[.73,.44,.12],[.43,.5,.1]];
 clusters.forEach((v,i)=>{add(A(w*v[0],h*v[1],w*v[2],h*v[2]*.56,0,Math.PI*2),m*.055,i%2?['#718a68','#9eb184','#d1c49a']:['#315f50','#64866a','#9cad7b'],'wide',1.2,.48,.5,520);for(let j=0;j<3;j++){const x=v[0]+(j-1)*v[2]*.36,y=v[1]+(j%2?.03:-.04);add(C(P(x-.035,y),P(x-.01,y-.045),P(x+.035,y-.04),P(x+.055,y+.01)),m*.014,['#e0d6aa','#f0e5c8','#aab38b'],'round',.8,.75,.6,680)}});
 add(C(P(.06,.86),P(.3,.79),P(.68,.82),P(.94,.87)),m*.085,['#b6a17d','#d6c6a4','#8b775d'],'wide',1.2,.45,.5);
 add(C(P(.08,.9),P(.32,.85),P(.66,.94),P(.94,.9)),m*.025,['#4e6f5a','#82947a','#b6b08c'],'round');
 for(let i=0;i<7;i++){const x=.16+i*.11;add(C(P(x,.88),P(x+.02,.83),P(x+.06,.85),P(x+.08,.88)),m*.01,['#f0dfbb','#fff0d0','#c7b28d'],'round',.7,.8,.65,760)}
 add(A(w*.5,h*.13,m*.1,m*.055,Math.PI,Math.PI*2),m*.018,['#b88a4c','#dfc27e','#f1dfb6'],'round',.8,.4,.4,520);
}
function architecture(g){
 const{w,h,m,P}=g;
 // observatory / cloister with layered masonry and a deep blue aperture
 add(C(P(.13,.83),P(.14,.52),P(.27,.2),P(.5,.16)),m*.09,['#b5a58a','#e4d7bd','#7b827d'],'wide',1.3,.36,.42,560);
 add(C(P(.5,.16),P(.73,.2),P(.86,.52),P(.88,.83)),m*.09,['#8c9b96','#c8c9b9','#647c7a'],'wide',1.3,.38,.42,560);
 add(A(w*.5,h*.66,w*.25,h*.34,Math.PI,Math.PI*2),m*.045,['#203bd5','#4663a2','#182c6d'],'wide',1.4,.25,.32,500);
 add(C(P(.1,.66),P(.31,.58),P(.68,.58),P(.9,.66)),m*.06,['#d2b98a','#f0dfbd','#9b8664'],'wide',1.3,.28,.35,500);
 for(let i=0;i<9;i++){const x=.18+i*.08;add(C(P(x,.63),P(x,.68),P(x+.005,.74),P(x,.79)),m*.014,['#77684f','#b69a72','#e3d1ad'],'round',1,.42,.38,580)}
 add(C(P(.18,.84),P(.34,.79),P(.66,.79),P(.82,.84)),m*.04,['#536f7c','#7f9695','#b4b5a0'],'wide',1.1,.5,.45,600);
 add(A(w*.5,h*.25,w*.14,h*.14,Math.PI,Math.PI*2),m*.025,['#d4a34b','#edca7b','#fff0c8'],'round',1,.4,.35,520);
 for(let i=0;i<12;i++){const x=.23+i*.05;add([P(x,.57),P(x+(i%2?.015:-.015),.55)],m*.009,['#fff0d0','#cdbb98','#9e8a6c'],'round',.7,.8,.6,680)}
}
function vessel(g){
 const{w,h,m,P}=g;
 // studio still-life: table, terracotta amphora, cobalt glaze and reflected light
 add(C(P(.08,.82),P(.31,.78),P(.68,.79),P(.92,.83)),m*.07,['#b7a58b','#d9c8aa','#897b68'],'wide',1.3,.45,.4,600);
 add(C(P(.4,.31),P(.39,.43),P(.29,.47),P(.28,.63)),m*.06,['#b67b52','#e3b47e','#8b604a'],'wide',1.3,.3,.35,500);
 add(C(P(.28,.63),P(.28,.86),P(.72,.86),P(.72,.63)),m*.105,['#b67b52','#d99a69','#8b604a'],'wide',1.4,.3,.4,480);
 add(C(P(.72,.63),P(.71,.46),P(.61,.43),P(.6,.31)),m*.055,['#c18a61','#e6b886','#956448'],'wide',1.2,.34,.4,520);
 add(C(P(.43,.31),P(.46,.23),P(.54,.23),P(.58,.31)),m*.04,['#244b72','#527d91','#203bd5'],'round',1,.3,.35,500);
 add(A(w*.5,h*.29,w*.075,h*.025,0,Math.PI*2),m*.014,['#f1d4a4','#fff0cf','#9d7254'],'round',.8,.55,.5,580);
 add(C(P(.31,.51),P(.4,.58),P(.6,.58),P(.69,.51)),m*.045,['#244b72','#527d91','#203bd5'],'wide',1.15,.36,.42,520);
 add(C(P(.31,.69),P(.42,.76),P(.58,.76),P(.69,.69)),m*.035,['#176b51','#79a080','#d5c99d'],'wide',1.05,.48,.48,560);
 add(C(P(.43,.38),P(.4,.51),P(.4,.65),P(.43,.75)),m*.012,['#f3d8b0','#f7e6c9','#bb8054'],'round',.7,.8,.65,620);
 add(C(P(.58,.37),P(.64,.49),P(.63,.64),P(.59,.74)),m*.009,['#754f3b','#9b6748','#e2b37d'],'round',.7,.7,.6,620);
 // loose botanical sprig beside the vessel
 add(C(P(.78,.7),P(.79,.49),P(.86,.34),P(.89,.22)),m*.012,['#526c50','#81906a','#a3a17a'],'round');
 for(let i=0;i<5;i++){const y=.35+i*.07,x=.84+(i%2?.03:-.03);add(C(P(.85,y),P(.8,y-.03),P(.78,y-.08),P(.76,y-.09)),m*.025,['#718a68','#9eb184','#d1c49a'],'round',1,.6,.5,580)}
}
function compose(id){const g=beginCanvas();[landscape,botanical,architecture,vessel][id](g);painting.measure();Paint.resize();Brushes.resize();Paint.render(true)}
function drawBrush(item){Brushes.draw(item?[item]:[])}
function resetTasks(){for(const t of tasks)t.stroke.paintTo(t.stroke.len);Paint.touch();Paint.render(true)}
function start(){if(active||complete||!visible)return;active=true;phase='paint';last=0;raf=requestAnimationFrame(frame);if(button)button.textContent='BRUSH AT WORK…'}
function nextOrder(){order=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}if(order[0]===scene)[order.push(order.shift())];orderAt=0}
function done(){if(complete)return;resetTasks();complete=true;active=false;drawBrush(null);if(button)button.textContent='REVEAL ANOTHER STUDY ↗';clearTimeout(timer);if(!reduced)timer=setTimeout(eraseAndChange,2800+Math.random()*2400)}
function frame(t){raf=0;if(!visible||document.hidden||!active)return;const dt=Math.min(.04,Math.max(.001,(t-last)/1000||.016));last=t;let i=tasks.findIndex(x=>x.stroke.u<x.stroke.len-.01);if(i<0){if(phase==='erase'){Paint.clear();scene=order[orderAt++];if(orderAt>=order.length)nextOrder();compose(scene);complete=false;active=false;phase='paint';start();return}done();return}
 const task=tasks[i],s=task.stroke;s.paintTo(Math.min(s.len,s.u+task.speed*dt));const p=s.at(s.u),q=s.at(Math.max(0,s.u-s.step)),ang=Math.atan2(p.y-q.y,p.x-q.x);const b=brush(task.kind,task.color);b.x=painting.x+p.x;b.y=painting.y+p.y-scrollY;b.az=ang;b.roll=ang+Math.PI/2;b.bx=Math.cos(ang)*-8;b.by=Math.sin(ang)*-8;b.load=clamp(1-s.u/s.len*.4,.46,.9);drawBrush(b);Paint.render();raf=requestAnimationFrame(frame)}
function eraseAndChange(){if(transitioning||!visible||reduced)return;transitioning=true;clearTimeout(timer);Paint.clear();tasks=[];painting=new Paint.Painting(art,'#f3f0e8');const w=painting.w,h=painting.h,m=Math.min(w,h),P=(x,y)=>[w*x,h*y];
 // The next brush physically overpaints the old canvas with paper pigment before the new study begins.
 for(let i=0;i<5;i++){const y=.12+i*.18;add(C(P(-.12,y),P(.2,y-.08),P(.7,y+.07),P(1.12,y)),m*.22,['#f3f0e8','#f3f0e8','#e8e2d4'],'wide',.8,.22,.12,980)}
 active=true;complete=false;phase='erase';last=0;raf=requestAnimationFrame(frame);transitioning=false}
function replay(){clearTimeout(timer);if(raf)cancelAnimationFrame(raf);raf=0;active=false;eraseAndChange()}
function onResize(){const was=complete;if(raf)cancelAnimationFrame(raf);raf=0;active=false;compose(scene);complete=false;if(was||reduced){resetTasks();complete=true}else start()}
function boot(){nextOrder();scene=order[orderAt++];compose(scene);art.classList.add('atelier-ready');button=document.createElement('button');button.type='button';button.className='atelier-replay';button.textContent='REPAINT STUDY ↺';button.setAttribute('aria-label','Replay or reveal another hand-painted study');button.addEventListener('click',replay);art.append(button);if(reduced){resetTasks();complete=true}else start();new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible&&!complete&&!active)start();else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}if(!visible)clearTimeout(timer);else if(visible&&complete&&!reduced&&!transitioning)timer=setTimeout(eraseAndChange,2200)},{threshold:0}).observe(art)}
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible&&active&&!raf)raf=requestAnimationFrame(frame);else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}if(!visible)clearTimeout(timer);else if(complete&&!reduced&&!transitioning)timer=setTimeout(eraseAndChange,1800)});
addEventListener('scroll',()=>{Paint.render(true);if(active&&art.getBoundingClientRect().bottom<0&&phase==='paint')done()},{passive:true});
addEventListener('resize',()=>{clearTimeout(window.__atelierResize);window.__atelierResize=setTimeout(onResize,220)},{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(()=>requestAnimationFrame(boot));else addEventListener('load',boot,{once:true});
})();