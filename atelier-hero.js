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
function compose(){
 const r=art.getBoundingClientRect(),w=r.width,h=r.height,cx=w*.56,cy=h*.54;
 // Background ground: a few dry, broad studio strokes.
 add('ground-01','wide',bezier([w*.08,h*.86],[w*.32,h*.82],[w*.68,h*.9],[w*.92,h*.84]),{width:18,c:['#d7d0c1','#eee7d9','#cfc8b8'],speed:1900,body:.5,rag:.24});
 // Soft sun disk, built from curved loaded brush rings rather than a CSS circle.
 add('sun-underpaint','wide',ellipse(cx+w*.06,h*.27,w*.18,h*.19,0,Math.PI*2,80),{width:18,c:[C.yellow,C.yellowHi,C.orange],speed:2400,body:1.2,rag:.23});
 add('sun-core','brush',ellipse(cx+w*.06,h*.27,w*.135,h*.145,.2,Math.PI*2+.2,72),{width:28,c:[C.yellow,C.yellowHi,C.orange],speed:2200,body:1.4,rag:.17});
 // Vase silhouette: layered horizontal impasto bands make a tangible vessel.
 const vx=w*.53,vy=h*.49,vw=Math.min(w*.31,176),vh=Math.min(h*.48,222);
 const profile=[.34,.43,.62,.91,1,.96,.82,.65,.48,.37,.34];
 const top=vy-vh*.46;
 for(let i=0;i<profile.length-1;i++){
  const t=(i+.5)/(profile.length-1),half=vw*.5*(profile[i]+profile[i+1])*.5;
  const yy=top+t*vh,pts=bezier([vx-half,yy],[vx-half*.55,yy-7],[vx+half*.55,yy+8],[vx+half,yy],22);
  add('vase-body-'+i,'wide',pts,{width:vh/(profile.length-1)*1.36,c:i<2?[C.blueDeep,C.blue,C.blueHi]:i<7?[C.terracotta,C.orange,C.yellow]:[C.blue,C.blueDeep,C.green],speed:1450,body:1.42,rag:.16});
 }
 // Neck, lip and foot — narrow, deliberate strokes like a studio potter's glaze.
 add('vase-neck-left','brush',bezier([vx-vw*.16,top+vh*.04],[vx-vw*.18,top+vh*.12],[vx-vw*.27,top+vh*.17],[vx-vw*.32,top+vh*.25]),{width:12,c:[C.yellow,C.orange,C.terracotta],speed:1100});
 add('vase-neck-right','brush',bezier([vx+vw*.16,top+vh*.04],[vx+vw*.18,top+vh*.12],[vx+vw*.27,top+vh*.17],[vx+vw*.32,top+vh*.25]),{width:12,c:[C.blue,C.blueHi,C.green],speed:1100});
 add('vase-lip','wide',bezier([vx-vw*.19,top+vh*.045],[vx-vw*.1,top+vh*.015],[vx+vw*.1,top+vh*.015],[vx+vw*.19,top+vh*.045]),{width:15,c:[C.yellow,C.yellowHi,C.orange],speed:950});
 add('vase-foot','brush',bezier([vx-vw*.3,top+vh*.94],[vx-vw*.2,top+vh*1.02],[vx+vw*.2,top+vh*1.02],[vx+vw*.3,top+vh*.94]),{width:12,c:[C.blueDeep,C.blue,C.green],speed:900});
 // Botanical stems, each with a slightly varied hand-drawn curve.
 const flowerY=h*.12, flowerX=cx+w*.04;
 add('stem-main','brush',bezier([vx,top+vh*.08],[vx-w*.03,h*.27],[flowerX-w*.08,h*.18],[flowerX,flowerY+18]),{width:7,c:[C.green,C.greenHi,'#a5a06c'],speed:1250,body:.65});
 add('stem-left','brush',bezier([vx-w*.02,top+vh*.12],[vx-w*.17,h*.3],[w*.22,h*.19],[w*.27,h*.16]),{width:6,c:[C.green,C.greenHi],speed:1100});
 add('stem-right','brush',bezier([vx+w*.02,top+vh*.13],[vx+w*.17,h*.28],[w*.82,h*.2],[w*.78,h*.13]),{width:6,c:[C.green,C.greenHi],speed:1100});
 // Leaves as long tapered brush marks.
 const leaf=(a,b,c,d,color)=>add('leaf-'+tasks.length,'brush',bezier(a,b,c,d),{width:18,c:color,speed:850,body:1.2,rag:.25});
 leaf([w*.36,h*.36],[w*.26,h*.27],[w*.2,h*.31],[w*.29,h*.4],[C.green,C.greenHi,'#b0a56c']);
 leaf([w*.62,h*.36],[w*.72,h*.25],[w*.81,h*.29],[w*.72,h*.39],[C.green,C.greenHi,'#b0a56c']);
 leaf([w*.44,h*.25],[w*.39,h*.17],[w*.34,h*.17],[w*.34,h*.24],[C.green,C.greenHi]);
 leaf([w*.68,h*.24],[w*.72,h*.16],[w*.78,h*.17],[w*.77,h*.25],[C.green,C.greenHi]);
 // Sunflower head: 13 curved petals and a warm umber centre.
 const px=w*.27,py=h*.16,rx=Math.min(w*.09,46),ry=rx*.85;
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const p0=[px+Math.cos(a)*rx*.28,py+Math.sin(a)*ry*.28],p1=[px+Math.cos(a-.28)*rx*1.02,py+Math.sin(a-.28)*ry*1.25],p2=[px+Math.cos(a+.28)*rx*1.02,py+Math.sin(a+.28)*ry*1.25],p3=[px+Math.cos(a)*rx*.28,py+Math.sin(a)*ry*.28];add('petal-'+i,'brush',bezier(p0,p1,p2,p3,18),{width:11,c:i%2?[C.yellow,C.yellowHi,C.orange]:[C.orange,C.yellow,C.yellowHi],speed:750,body:1.25,rag:.28})}
 add('flower-centre','brush',ellipse(px,py,rx*.31,ry*.34,0,Math.PI*2,44),{width:13,c:['#8a5435',C.orange,C.yellow],speed:900,body:1.5});
 // Fine impasto highlights: directional marks follow the vessel's curved volume.
 for(let i=0;i<5;i++){const yy=top+vh*(.25+i*.11);add('vase-glint-'+i,'brush',bezier([vx-vw*.18,yy],[vx-vw*.12,yy-5],[vx+vw*.08,yy+4],[vx+vw*.18,yy-2],14),{width:3.2,c:i%2?['#f3c88c','#fff0ca']:[C.blueHi,'#91a9ef'],speed:650,body:.45,dry:.02,rag:.32})}
 // Brush lettering-like signature stroke near the base, decorative but subtle.
 add('signature','pencil',bezier([w*.71,h*.78],[w*.76,h*.74],[w*.8,h*.81],[w*.86,h*.76]),{width:2.5,c:['#6d705f','#a5a18e'],speed:480,body:.2,dry:.6,rag:.3});
 // task dependencies are intentionally serial: one artist finishes each layer before the next.
 if(reduce){tasks.forEach(t=>Crew.instant(t));complete=true}
 else{Crew.hire('wide',1);Crew.hire('brush',3);Crew.hire('pencil',1)}
}
function frame(t){raf=0;if(!visible)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;
 Crew.update(dt);Paint.lamp.tx=.52;Paint.lamp.ty=.38;Paint.lamp.x+=(Paint.lamp.tx-Paint.lamp.x)*.08;Paint.lamp.y+=(Paint.lamp.ty-Paint.lamp.y)*.08;Paint.render();
 const list=Crew.agents.filter(a=>a.seen).map(a=>({...a,y:a.y-scrollY}));Brushes.draw(list);
 if(!complete&&Crew.tasks.length&&Crew.tasks.every(t=>t.done)){complete=true;art.classList.add('atelier-painted')}
 if(!complete||list.length||Math.abs(Paint.lamp.x-Paint.lamp.tx)>.002)raf=requestAnimationFrame(frame)
}
function wake(){if(!raf&&visible)raf=requestAnimationFrame(frame)}
function resize(){Brushes.resize();Paint.resize();painting?.measure();wake()}
new ResizeObserver(resize).observe(art);addEventListener('resize',resize,{passive:true});addEventListener('scroll',wake,{passive:true});
art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();Paint.lamp.tx=Math.max(.04,Math.min(.96,(e.clientX-r.left)/r.width));Paint.lamp.ty=Math.max(.04,Math.min(.96,(e.clientY-r.top)/r.height));wake()},{passive:true});
new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(art);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}});
const replay=()=>{if(!complete)return;complete=false;art.classList.remove('atelier-painted');Crew.reset();Paint.clear();tasks.length=0;prev=[];painting=new Paint.Painting(art,C.cream);compose();wake()};
const replayButton=document.getElementById('atelierRepaint');if(replayButton)replayButton.addEventListener('click',replay);
resize();compose();wake();
})();