
(()=>{'use strict';
const host=document.querySelector('.preview-art');if(!host)return;
const canvas=document.createElement('canvas');canvas.className='project-scene';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive three-dimensional project model. Drag to rotate; select another project to change the model.');canvas.tabIndex=0;
const caption=document.createElement('div');caption.className='scene-caption';caption.textContent='3D SYSTEM STUDY · DRAG TO ORBIT';
const reset=document.createElement('button');reset.className='scene-reset';reset.type='button';reset.textContent='RESET VIEW ↺';reset.setAttribute('aria-label','Reset the 3D project model view');
host.append(canvas,caption,reset);host.classList.add('scene-ready');
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.remove();caption.remove();reset.remove();return;}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors={skillproof:['#203bd5','#176b51','#f47a38','#ffd52f'],auditor:['#f47a38','#203bd5','#8acfc3','#ffd52f'],netsentinel:['#176b51','#203bd5','#f47a38','#ffd52f'],dish:['#203bd5','#f47a38','#8acfc3','#ffd52f']};
const ids=['skillproof','auditor','netsentinel','dish'];let width=1,height=1,dpr=1,raf=0,visible=true,drag=false,lastX=0,lastY=0,rotX=-.28,rotY=.55,targetX=-.28,targetY=.55,scrollSpin=0,active='skillproof',blend=1,from=[],to=[],points=[],edges=[],palette=colors.skillproof;
const N=84;
function randomFactory(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function makeShape(id){
 const rand=randomFactory(ids.indexOf(id)+91),out=[];
 for(let i=0;i<N;i++){
  let x=0,y=0,z=0;
  if(id==='skillproof'){const a=Math.acos(1-2*(i+.5)/N),b=i*2.399963; x=Math.sin(a)*Math.cos(b);y=Math.cos(a);z=Math.sin(a)*Math.sin(b)}
  else if(id==='auditor'){const face=i%6,u=rand()*2-1,v=rand()*2-1; if(face===0){x=1;y=u;z=v}else if(face===1){x=-1;y=u;z=v}else if(face===2){x=u;y=1;z=v}else if(face===3){x=u;y=-1;z=v}else if(face===4){x=u;y=v;z=1}else{x=u;y=v;z=-1}}
  else if(id==='netsentinel'){const layer=i%4,row=Math.floor(i/4)%5,col=Math.floor(i/20);x=(col-1)*.72;y=(row-2)*.52;z=(layer-1.5)*.66;if(i%7===0){x*=.45;y*=.45;z*=.45}}
  else {const layer=i%4,a=(Math.floor(i/4)/21)*Math.PI*2,r=.48+layer*.19;x=Math.cos(a)*r;y=(layer-1.5)*.48;z=Math.sin(a)*r}
  out.push({x:x*1.02,y:y*1.02,z:z*1.02,seed:rand()});
 }
 return out;
}
function setModel(id,initial=false){
 const next=makeShape(id);from=points.length?points.map(p=>({...p})):next.map(p=>({...p}));to=next;palette=colors[id];blend=initial?1:0;active=id;
 const nearest=[];for(let i=0;i<N;i++){let arr=[];for(let j=0;j<N;j++)if(i!==j){const a=next[i],b=next[j],d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;arr.push([d,j])}arr.sort((a,b)=>a[0]-b[0]);for(let k=0;k<2;k++){const j=arr[k][1];if(i<j)nearest.push([i,j])}}
 edges=nearest;
 if(initial)points=next.map(p=>({...p}));
 wake();
}
function resize(){const r=host.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);wake()}
function project(p){
 const cy=Math.cos(rotY+scrollSpin),sy=Math.sin(rotY+scrollSpin),cx=Math.cos(rotX),sx=Math.sin(rotX);
 const x=p.x*cy-p.z*sy,z=p.x*sy+p.z*cy,y=p.y*cx-z*sx,zz=p.y*sx+z*cx;
 const focal=width*.94,depth=3.45+zz,scale=focal/depth;
 return {x:width*.51+x*scale,y:height*.51+y*scale,z:zz,scale};
}
function line(a,b,color,alpha){const p=project(a),q=project(b);ctx.strokeStyle=color;ctx.globalAlpha=alpha*(.55+Math.max(-.5,Math.min(.5,(p.z+q.z)/4)));ctx.lineWidth=Math.max(.65,Math.min(2,(p.scale+q.scale)*.004));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
function ring(radius,axis,color,alpha){
 ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=1.3;ctx.beginPath();
 for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;let p;if(axis===0)p={x:Math.cos(a)*radius,y:Math.sin(a)*radius,z:0};else if(axis===1)p={x:Math.cos(a)*radius,y:0,z:Math.sin(a)*radius};else p={x:0,y:Math.cos(a)*radius,z:Math.sin(a)*radius};const q=project(p);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)}
 ctx.stroke();ctx.restore()
}
function draw(){
 raf=0;if(!visible||document.hidden)return;
 ctx.clearRect(0,0,width,height);
 if(blend<1&&!reduce){blend=Math.min(1,blend+.055);points=to.map((p,i)=>({x:from[i].x+(p.x-from[i].x)*blend,y:from[i].y+(p.y-from[i].y)*blend,z:from[i].z+(p.z-from[i].z)*blend,seed:p.seed}))}
 else if(blend>=1)points=to;
 if(!drag&&!reduce){rotY+=(targetY-rotY)*.035;rotX+=(targetX-rotX)*.035;scrollSpin+=(.0006)}
 const c=palette;
 ring(active==='dish'?1.25:1.45,0,c[0],.22);ring(active==='netsentinel'?1.18:1.32,1,c[1],.19);ring(1.12,2,c[2],.15);
 edges.forEach(([a,b],i)=>line(points[a],points[b],c[i%3],.24));
 const sorted=points.map((p,i)=>({p,idx:i,q:project(p)})).sort((a,b)=>a.q.z-b.q.z);
 sorted.forEach(({p,q,idx})=>{const radius=Math.max(1.5,Math.min(4.2,q.scale*.014));const g=ctx.createRadialGradient(q.x-radius*.3,q.y-radius*.35,0,q.x,q.y,radius*2.5);g.addColorStop(0,'#ffffff');g.addColorStop(.25,c[idx%4]);g.addColorStop(1,c[idx%4]+'00');ctx.globalAlpha=.38+Math.max(0,(q.z+1.5)/4);ctx.fillStyle=g;ctx.beginPath();ctx.arc(q.x,q.y,radius*2.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});
 const core=project({x:0,y:0,z:0}),gr=ctx.createRadialGradient(core.x,core.y,1,core.x,core.y,30);gr.addColorStop(0,'#ffffffdd');gr.addColorStop(.25,c[3]+'99');gr.addColorStop(1,c[3]+'00');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(core.x,core.y,30,0,Math.PI*2);ctx.fill();
 if(!reduce&&visible)raf=requestAnimationFrame(draw);
}
function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;targetY+=(e.clientX-lastX)*.009;targetX=Math.max(-1.25,Math.min(1.25,targetX+(e.clientY-lastY)*.009));rotY=targetY;rotX=targetX;lastX=e.clientX;lastY=e.clientY;wake()});
function endDrag(){drag=false}
canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();targetY+=(e.key==='ArrowLeft'?.22:e.key==='ArrowRight'?-.22:0);targetX+=(e.key==='ArrowUp'?.18:e.key==='ArrowDown'?-.18:0);wake()});
reset.addEventListener('click',()=>{targetX=-.28;targetY=.55;rotX=targetX;rotY=targetY;wake()});
document.querySelectorAll('.work-item').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.project;if(ids.includes(id))setModel(id)}));
const previewTitle=document.getElementById('projectTitle');if(previewTitle)new MutationObserver(()=>{const match=ids.find(id=>document.querySelector('.work-item[data-project="'+id+'"]')?.classList.contains('active'));if(match&&match!==active)setModel(match)}).observe(previewTitle,{childList:true,characterData:true,subtree:true});
const io=new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.02});io.observe(host);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else wake()});
new ResizeObserver(resize).observe(host);resize();setModel('skillproof',true);
})();
