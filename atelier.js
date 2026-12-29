(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paintCanvas=document.getElementById('atelierPaint');
const brushCanvas=document.getElementById('atelierBrushes');
const art=document.querySelector('.hero-art');
if(!paintCanvas||!brushCanvas||!art||!window.Paint||!window.Brushes)return;
if(!Paint.init(paintCanvas)||!Brushes.init(brushCanvas))return;
let painting=null,strokes=[],active=false,complete=false,raf=0,last=0,visible=true,observer=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cubic=(a,b,c,d,n=64)=>{const out=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return out};
const arc=(cx,cy,rx,ry,a,b,n=72)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]});
function brush(kind,color){return{x:0,y:0,z:24,kind,az:0,tilt:.72,roll:0,len:kind==='wide'?235:kind==='round'?145:190,size:kind==='wide'?25:kind==='round'?12:17,bx:0,by:0,handle:'#98603c',tip:'#b9a16d',hair:'#d5bd96',paint:color,load:.82,alpha:1}}
function makeStroke(pg,pts,width,colors,kind,body,dry,rag){
 const stroke=new Paint.Stroke(pg,pts,{mode:0,width,c:colors,body,dry,rag,alpha:.98,lod:0});
 return{stroke,kind,color:colors[0],speed:Math.max(420,Math.min(680,pg.w*1.05))};
}
function compose(){
 Paint.clear();strokes=[];painting=new Paint.Painting(art,'#f3f0e8');
 const w=painting.w,h=painting.h,m=Math.min(w,h);
 // The composition is a folded, calligraphic ribbon: broad underpainting,
 // a warm circular sweep, then dry-brush accents and fine finishing marks.
 strokes.push(
  makeStroke(painting,cubic([w*.09,h*.68],[w*.02,h*.2],[w*.48,h*.02],[w*.78,h*.28]),m*.105,['#203bd5','#5269df','#172a9d'],'wide',1.5,.17,.28),
  makeStroke(painting,arc(w*.61,h*.47,m*.245,m*.245,-2.55,1.48),m*.105,['#d8a92b','#f4d36a','#b97731'],'wide',1.55,.12,.25),
  makeStroke(painting,cubic([w*.16,h*.78],[w*.37,h*.99],[w*.76,h*.9],[w*.91,h*.56]),m*.065,['#176b51','#55977c','#174e43'],'flat',1.2,.29,.35),
  makeStroke(painting,cubic([w*.24,h*.28],[w*.39,h*.05],[w*.72,h*.11],[w*.83,h*.43]),m*.036,['#e7e0cc','#f8f2df','#c7b99a'],'round',.9,.35,.4),
  makeStroke(painting,cubic([w*.29,h*.61],[w*.42,h*.49],[w*.54,h*.58],[w*.69,h*.72]),m*.022,['#f47a38','#f4b36a','#d05b2d'],'flat',1.1,.22,.32),
  makeStroke(painting,cubic([w*.21,h*.49],[w*.36,h*.34],[w*.55,h*.36],[w*.68,h*.51]),m*.012,['#172a42','#40516b','#172a42'],'round',.65,.52,.46)
 );
 painting.measure();Paint.resize();Brushes.resize();Paint.render(true);
}
function finish(){if(complete)return;for(const s of strokes)s.stroke.paintTo(s.stroke.len);complete=true;active=false;Paint.touch();Paint.render(true);drawBrush(null)}
function drawBrush(item){Brushes.draw(item?[item]:[])}
function begin(){if(active||complete)return;active=true;last=0;raf=requestAnimationFrame(frame)}
function replay(){compose();art.classList.add('atelier-ready');complete=false;active=false;if(reduced){finish();return}begin()}
function frame(t){
 raf=0;if(!visible||document.hidden||!active)return;
 const dt=Math.min(.035,Math.max(.001,(t-last)/1000||.016));last=t;
 let index=strokes.findIndex(s=>s.stroke.u<s.stroke.len-.01);
 if(index<0){finish();return}
 const task=strokes[index],s=task.stroke,old=s.u;s.paintTo(Math.min(s.len,old+task.speed*dt));
 const p=s.at(s.u),prev=s.at(Math.max(0,s.u-s.step)),angle=Math.atan2(p.y-prev.y,p.x-prev.x);
 const b=brush(task.kind,task.color);b.x=painting.x+p.x;b.y=painting.y+p.y-scrollY;b.az=angle;b.roll=angle+Math.PI/2;b.bx=Math.cos(angle)*-7;b.by=Math.sin(angle)*-7;b.load=clamp(1-s.u/s.len*.42,.45,.9);
 drawBrush(b);Paint.render();raf=requestAnimationFrame(frame);
}
function onScroll(){Paint.render(true);if(active&&art.getBoundingClientRect().bottom<0)finish()}
function onResize(){const wasComplete=complete;compose();if(wasComplete||reduced)finish();else{active=false;begin()}}
function boot(){
 compose();art.classList.add('atelier-ready');
 const replayButton=document.createElement('button');replayButton.type='button';replayButton.className='atelier-replay';replayButton.textContent='REPAINT STUDY ↺';replayButton.setAttribute('aria-label','Replay the hand-painted hero artwork');replayButton.addEventListener('click',replay);art.append(replayButton);
 if(reduced)finish();else begin();
 observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting&&e.boundingClientRect.bottom<0&&active)finish();else if(e.isIntersecting&&!complete&&!active)begin()}},{threshold:0});
 observer.observe(art);
}
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible&&active&&!raf)raf=requestAnimationFrame(frame);else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{clearTimeout(window.__atelierResize);window.__atelierResize=setTimeout(onResize,180)},{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(()=>requestAnimationFrame(boot));else addEventListener('load',boot,{once:true});
})();