(()=>{'use strict';
const canvas=document.getElementById('heroScene');if(!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
let w=1,h=1,dpr=1,raf=0,visible=true,drag=false,lastX=0,lastY=0,rx=-.32,ry=.5,tx=rx,ty=ry,scroll=0,pointer={x:0,y:0};
const palette=['#203bd5','#176b51','#f0c83a','#f3f0e8','#7b8791'];
const nodes=[];
for(let i=0;i<38;i++){const a=i*2.399963;const y=1-2*(i+.5)/38,r=Math.sqrt(1-y*y);nodes.push({x:Math.cos(a)*r,y,z:Math.sin(a)*r,seed:i})}
const edges=[];for(let i=0;i<nodes.length;i++){let nearest=[];for(let j=0;j<nodes.length;j++){if(i===j)continue;const a=nodes[i],b=nodes[j],d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;nearest.push([d,j])}nearest.sort((a,b)=>a[0]-b[0]);nearest.slice(0,2).forEach(([,j])=>{if(j>i)edges.push([i,j])})}
const packets=edges.filter((_,i)=>i%3===0).map((e,i)=>({edge:e,t:(i*.173)%1,speed:.00045+(i%4)*.00012}));
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);wake()}
function project(p){let x=p.x,y=p.y,z=p.z;const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);let x1=x*cy-z*sy,z1=x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx;const depth=3.2-z2,scale=Math.min(w,h)*.32/depth;return {x:w*.5+x1*scale,y:h*.48+y1*scale,z:z2,scale}}
function draw(){raf=0;if(!visible)return;ctx.clearRect(0,0,w,h);if(!drag&&!reduced){ty+=.0017;tx+=( -.32+scroll*.00012-tx)*.018}ry+=(ty-ry)*.08;rx+=(tx-rx)*.08;
const pts=nodes.map(project),cx=w*.5,cy=h*.48,rad=Math.min(w,h)*.33;
ctx.save();ctx.translate(cx,cy);ctx.rotate(-.15);ctx.strokeStyle='#203bd51c';ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,rad*(.7+i*.16),rad*(.22+i*.06),i*.5,0,Math.PI*2);ctx.stroke()}ctx.restore();
edges.forEach(([a,b],i)=>{const A=pts[a],B=pts[b];ctx.beginPath();ctx.moveTo(A.x,A.y);const mx=(A.x+B.x)/2+(A.y-B.y)*.08,my=(A.y+B.y)/2+(B.x-A.x)*.08;ctx.quadraticCurveTo(mx,my,B.x,B.y);ctx.strokeStyle=i%5===0?'#203bd55c':'#25334230';ctx.lineWidth=i%5===0?1.15:.7;ctx.stroke()});
packets.forEach((p,i)=>{p.t=(p.t+p.speed)%1;const [a,b]=p.edge,A=pts[a],B=pts[b],t=p.t,x=A.x+(B.x-A.x)*t,y=A.y+(B.y-A.y)*t;ctx.beginPath();ctx.arc(x,y,1.7+(i%3)*.45,0,Math.PI*2);ctx.fillStyle=i%4===0?'#176b51':'#203bd5';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0});
pts.map((p,i)=>({...p,i})).sort((a,b)=>a.z-b.z).forEach(p=>{const r=(2.1+(p.z+1)*1.3);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=palette[p.i%palette.length];ctx.globalAlpha=.42+(p.z+1)*.25;ctx.fill();ctx.globalAlpha=1;if(p.i%7===0){ctx.beginPath();ctx.arc(p.x,p.y,r+3,0,Math.PI*2);ctx.strokeStyle='#203bd52b';ctx.lineWidth=1;ctx.stroke()}});
const core=pts[0];ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.115,0,Math.PI*2);ctx.strokeStyle='#203bd530';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,Math.min(w,h)*.08,0,Math.PI*2);ctx.strokeStyle='#176b5130';ctx.stroke();
if(!reduced||drag)raf=requestAnimationFrame(draw)}
function wake(){if(!raf&&visible)raf=requestAnimationFrame(draw)}
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;ty+=dx*.006;tx=Math.max(-1.2,Math.min(1.2,tx+dy*.006));lastX=e.clientX;lastY=e.clientY;wake()});
const stop=()=>{drag=false;wake()};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')ty-=.16;else if(e.key==='ArrowRight')ty+=.16;else if(e.key==='ArrowUp')tx-=.12;else if(e.key==='ArrowDown')tx+=.12;else return;e.preventDefault();wake()});
addEventListener('scroll',()=>{scroll=scrollY;wake()},{passive:true});addEventListener('resize',resize,{passive:true});
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(canvas);
canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive 3D constellation. Drag to rotate; use arrow keys when focused.');
resize();wake();
})();