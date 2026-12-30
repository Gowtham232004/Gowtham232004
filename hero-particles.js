(()=>{'use strict';
const host=document.querySelector('.hero-art'),canvas=document.getElementById('heroScene');if(!host||!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=matchMedia('(max-width:650px)').matches;
let w=1,h=1,dpr=1,raf=0,visible=true,started=performance.now(),pointer={x:0,y:0,active:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=v=>v*v*(3-2*v);
const rand=(()=>{let x=20261230;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}})();
const off=document.createElement('canvas');off.width=720;off.height=360;const oc=off.getContext('2d');
oc.fillStyle='#fff';oc.textAlign='center';oc.textBaseline='middle';oc.font='900 282px Arial Black,Arial,sans-serif';oc.fillText('MS',360,183);
const mask=oc.getImageData(0,0,720,360).data,targets=[];
for(let y=34;y<330;y+=4)for(let x=30;x<690;x+=4)if(mask[(y*720+x)*4+3]>100)targets.push([x/720-.5,.5-y/360]);
const anchors=[[-.78,.32],[-.3,.52],[.22,.34],[.78,.43],[.46,-.34],[-.48,-.38]],edges=[[0,1],[1,2],[2,3],[2,4],[4,5],[5,0],[1,5],[0,4]];
const count=Math.min(targets.length,mobile?1050:1900),particles=[];
for(let i=0;i<count;i++){const p=targets[Math.floor(i*targets.length/count)],a=rand()*Math.PI*2,r=.7+rand()*1.25;particles.push({x:Math.cos(a)*r,y:Math.sin(a)*r,z:(rand()-.5)*1.5,tx:p[0],ty:p[1],seed:rand()*9,group:i%anchors.length,j:rand()})}
function resize(){const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,mobile?1.35:1.8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw(reduced?1700:performance.now())}
new ResizeObserver(resize).observe(host);
function project(x,y,z,t,scale){const rot=t*.00009,xx=x*Math.cos(rot)-z*Math.sin(rot),zz=x*Math.sin(rot)+z*Math.cos(rot);return{x:w*.5+xx*scale,y:h*.49-(y*Math.cos(rot*.65)-zz*.12)*scale,z:zz}}
function draw(now){if(!visible)return;const intro=reduced?1:ease(clamp((now-started)/1550,0,1)),morph=reduced?0:ease(clamp(scrollY/(Math.max(1,innerHeight)*.82),0,1));ctx.clearRect(0,0,w,h);const scale=Math.min(w*.91,h*.82)/2.45,nodes=anchors.map((a,i)=>project(a[0],a[1],Math.sin(now*.0005+i)*.12,now,scale));
ctx.save();ctx.globalAlpha=morph*.48;ctx.lineWidth=1;edges.forEach(([a,b],i)=>{const A=nodes[a],B=nodes[b];ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.quadraticCurveTo((A.x+B.x)/2+(i%2?18:-18),(A.y+B.y)/2-18,B.x,B.y);ctx.strokeStyle=['#f47a38','#176b51','#203bd5'][i%3];ctx.stroke()});nodes.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,2.3+morph*2,0,Math.PI*2);ctx.fillStyle=['#203bd5','#176b51','#f47a38','#d7ad35'][i%4];ctx.fill()});ctx.restore();
for(let i=0;i<particles.length;i++){const p=particles[i],a=anchors[p.group],tx=p.tx*(1-morph)+(a[0]+Math.cos(p.seed+now*.00035)*.075)*morph,ty=p.ty*(1-morph)+(a[1]+Math.sin(p.seed+now*.0004)*.075)*morph;let x=p.x*(1-intro)+tx*intro,y=p.y*(1-intro)+ty*intro;x+=Math.sin(now*.00045+p.seed)*.008;y+=Math.cos(now*.00038+p.seed*1.7)*.008;if(pointer.active&&!reduced){const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy),f=Math.max(0,1-d/.36)*.045;x+=d?dx/d*f:0;y+=d?dy/d*f:0}const z=p.z+Math.sin(now*.0005+p.seed)*.09,pt=project(x,y,z,now,scale);ctx.globalAlpha=.64+p.j*.35;ctx.fillStyle=['#203bd5','#176b51','#f47a38','#c69b2d'][i%4];ctx.beginPath();ctx.arc(pt.x,pt.y,Math.max(.8,(1.05+p.j*1.5)*(1+z*.12)),0,Math.PI*2);ctx.fill()}
ctx.globalAlpha=1;if(pointer.active&&!reduced){ctx.beginPath();ctx.arc(w*.5+pointer.x*scale,h*.49-pointer.y*scale,Math.min(28,w*.08),0,Math.PI*2);ctx.strokeStyle='#f47a3840';ctx.lineWidth=1;ctx.stroke()}if(!reduced)raf=requestAnimationFrame(draw)}
function wake(){if(!raf&&visible&&!document.hidden&&!reduced)raf=requestAnimationFrame(draw)}
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;pointer.y=.5-(e.clientY-r.top)/r.height;pointer.active=true;wake()},{passive:true});host.addEventListener('pointerleave',()=>{pointer.active=false;wake()});
addEventListener('scroll',wake,{passive:true});addEventListener('resize',()=>{resize();wake()},{passive:true});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible){if(reduced)draw(performance.now());else wake()}else if(raf){cancelAnimationFrame(raf);raf=0}});
new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting)&&!document.hidden;if(visible){if(reduced)draw(performance.now());else wake()}else if(raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'100px'}).observe(host);
resize();if(reduced)draw(performance.now());else wake();
})();