(()=>{'use strict';
const canvas=document.getElementById('heroScene');if(!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const art=canvas.closest('.hero-art');
let w=1,h=1,dpr=1,raf=0,visible=true,last=0,progress=0,playing=true,drag=false,lastX=0,lastY=0,tiltX=0,tiltY=0,targetX=0,targetY=0,scroll=0,pointer={x:.8,y:.5,active:false};
const BASE_W=500,BASE_H=420;
const paint=document.createElement('canvas'),mask=document.createElement('canvas');
const pc=paint.getContext('2d'),mc=mask.getContext('2d');
const silhouette=new Path2D('M 77 272 C 70 168 139 88 247 76 C 348 65 428 129 430 219 C 432 298 371 348 300 333 C 242 321 203 277 207 226 C 210 181 246 151 286 157 C 325 163 344 197 332 227 C 324 249 302 260 280 253 C 314 283 367 264 377 225 C 390 173 344 119 281 113 C 198 105 128 163 131 244 C 133 294 164 326 218 343 C 139 348 83 323 77 272 Z');
const strokes=[
 {a:[54,286],c:[110,70],b:[253,70],width:72,duration:1.35},
 {a:[112,352],c:[255,150],b:[438,163],width:64,duration:1.25},
 {a:[165,385],c:[285,245],b:[432,254],width:42,duration:1.05},
 {a:[90,210],c:[230,300],b:[380,115],width:25,duration:.95}
];
const total=strokes.reduce((n,s)=>n+s.duration,0);
function quad(s,t){const u=1-t;return{x:u*u*s.a[0]+2*u*t*s.c[0]+t*t*s.b[0],y:u*u*s.a[1]+2*u*t*s.c[1]+t*t*s.b[1]}}
function tangent(s,t){const u=1-t;return{x:2*u*(s.c[0]-s.a[0])+2*t*(s.b[0]-s.c[0]),y:2*u*(s.c[1]-s.a[1])+2*t*(s.b[1]-s.c[1])}}
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,matchMedia('(max-width:760px)').matches?1.35:1.8);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);[paint,mask].forEach(c=>{c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)});pc.setTransform(dpr,0,0,dpr,0,0);mc.setTransform(dpr,0,0,dpr,0,0);wake()}
function fit(c){const scale=Math.min(w/BASE_W,h/BASE_H)*.96;return{x:(w-BASE_W*scale)/2,y:(h-BASE_H*scale)/2,scale}}
function drawPaper(){ctx.save();ctx.globalAlpha=.3;ctx.strokeStyle='#203bd51c';ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(w*.5,h*.49,Math.min(w,h)*(.29+i*.065),Math.min(w,h)*(.16+i*.04),-.28+i*.3,0,Math.PI*2);ctx.stroke()}ctx.restore()}
function drawSketch(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#26384a25';ctx.lineWidth=1.4;ctx.stroke(silhouette);ctx.strokeStyle='#203bd51f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(92,272);ctx.bezierCurveTo(110,100,330,48,414,188);ctx.stroke();ctx.strokeStyle='#d68b3d45';ctx.beginPath();ctx.moveTo(104,292);ctx.bezierCurveTo(155,365,310,372,394,275);ctx.stroke();ctx.restore()}
function drawSculpture(){pc.clearRect(0,0,w,h);const f=fit();pc.save();pc.translate(f.x,f.y);pc.scale(f.scale,f.scale);
 // soft cast shadow on the paper
 pc.save();pc.translate(9,13);pc.fillStyle='#4a45391c';pc.filter='blur(12px)';pc.fill(silhouette);pc.restore();pc.filter='none';
 // Main folded ribbon: dimensional colour planes, never a black centre.
 const g=pc.createLinearGradient(82,80,430,340);g.addColorStop(0,'#f5cf36');g.addColorStop(.28,'#ef9a42');g.addColorStop(.53,'#2444d7');g.addColorStop(.78,'#236f58');g.addColorStop(1,'#e7b94d');
 pc.fillStyle=g;pc.fill(silhouette);
 // A raised inner fold gives the ribbon volume and a clear 3D silhouette.
 pc.save();pc.globalAlpha=.94;pc.beginPath();pc.moveTo(95,267);pc.bezierCurveTo(108,159,183,99,270,101);pc.bezierCurveTo(348,103,405,149,408,213);pc.bezierCurveTo(400,163,354,128,294,128);pc.bezierCurveTo(210,128,150,182,151,258);pc.bezierCurveTo(152,296,174,323,218,343);pc.bezierCurveTo(142,336,99,310,95,267);pc.closePath();const fold=pc.createLinearGradient(120,110,350,320);fold.addColorStop(0,'#ffdf62');fold.addColorStop(.35,'#f2a04a');fold.addColorStop(.72,'#3152e4');fold.addColorStop(1,'#1c684f');pc.fillStyle=fold;pc.fill();pc.restore();
 // Turned edge / underside in deep blue-green, not black.
 pc.beginPath();pc.moveTo(207,226);pc.bezierCurveTo(210,181,246,151,286,157);pc.bezierCurveTo(325,163,344,197,332,227);pc.bezierCurveTo(323,250,302,260,280,253);pc.bezierCurveTo(307,270,344,260,356,230);pc.bezierCurveTo(374,185,337,143,289,137);pc.bezierCurveTo(226,128,178,173,177,228);pc.bezierCurveTo(174,278,218,315,270,321);pc.bezierCurveTo(212,322,165,290,163,244);pc.bezierCurveTo(161,191,204,145,263,137);pc.closePath();const under=pc.createLinearGradient(170,150,365,310);under.addColorStop(0,'#2544c8');under.addColorStop(.5,'#1f6c58');under.addColorStop(1,'#f1bd38');pc.fillStyle=under;pc.fill();
 // Hand-painted striation highlights follow the form.
 pc.save();pc.clip(silhouette);for(let i=0;i<23;i++){const yy=94+i*11;pc.beginPath();pc.moveTo(78,yy+Math.sin(i)*9);pc.bezierCurveTo(180,yy-32,310,yy+38,445,yy-10);pc.strokeStyle=i%3===0?'#fff7d77a':i%3===1?'#153b9a35':'#fff1c83b';pc.lineWidth=i%4===0?3:1.1;pc.stroke()}pc.restore();
 // Crisp painted contour and a fine glint on the upper fold.
 pc.strokeStyle='#203bd5a8';pc.lineWidth=2.2;pc.stroke(silhouette);pc.beginPath();pc.moveTo(93,266);pc.bezierCurveTo(105,155,190,87,279,91);pc.bezierCurveTo(367,95,418,151,416,213);pc.strokeStyle='#fff4cfcc';pc.lineWidth=3.2;pc.stroke();
 pc.restore()}
function drawMask(p){mc.clearRect(0,0,w,h);const f=fit();mc.save();mc.translate(f.x,f.y);mc.scale(f.scale,f.scale);mc.save();mc.clip(silhouette);
 let elapsed=p*total,active=null,local=0;
 for(const stroke of strokes){const done=Math.max(0,Math.min(1,elapsed/stroke.duration));
  if(elapsed>=stroke.duration){elapsed-=stroke.duration}else{active=stroke;local=done}
  if(done>0){const path=new Path2D();path.moveTo(...stroke.a);path.quadraticCurveTo(...stroke.c,...stroke.b);
   mc.lineCap='round';mc.lineJoin='round';mc.setLineDash([Math.max(1,approxLength(stroke)*done),approxLength(stroke)*2]);mc.lineDashOffset=0;mc.strokeStyle='#fff';mc.lineWidth=stroke.width;mc.stroke(path);mc.setLineDash([]);
   // Individual bristle tracks create a feathered, pigment-loaded edge.
   for(let k=0;k<9;k++){const off=(k-4)*4.1;mc.beginPath();const q0=quad(stroke,0),q1=quad(stroke,done);mc.moveTo(q0.x,q0.y+off);const qc={x:stroke.c[0],y:stroke.c[1]+off};mc.quadraticCurveTo(qc.x,qc.y,q1.x,q1.y+off);mc.strokeStyle='#fff';mc.lineWidth=1.1;mc.stroke()}
  }
  if(active)break;
 }
 mc.restore();mc.restore();return active?{stroke:active,t:local}:null}
function approxLength(s){let len=0,prev=quad(s,0);for(let i=1;i<=40;i++){const q=quad(s,i/40);len+=Math.hypot(q.x-prev.x,q.y-prev.y);prev=q}return len}
function drawBrush(x,y,angle,scale){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 // Soft brush shadow
 ctx.fillStyle='#40372930';ctx.beginPath();ctx.ellipse(12,9,72,8,0,0,Math.PI*2);ctx.fill();
 // Tapered wooden handle
 const wood=ctx.createLinearGradient(-78,-9,-78,9);wood.addColorStop(0,'#f3c17a');wood.addColorStop(.45,'#c47a39');wood.addColorStop(1,'#88502d');ctx.fillStyle=wood;ctx.beginPath();ctx.moveTo(-80,-6);ctx.quadraticCurveTo(-72,-10,-58,-8);ctx.lineTo(40,-5);ctx.quadraticCurveTo(54,0,40,5);ctx.lineTo(-58,8);ctx.quadraticCurveTo(-75,9,-80,3);ctx.closePath();ctx.fill();
 // Brass ferrule
 const metal=ctx.createLinearGradient(32,-8,32,8);metal.addColorStop(0,'#f6e4ad');metal.addColorStop(.45,'#b7a06a');metal.addColorStop(1,'#796443');ctx.fillStyle=metal;ctx.beginPath();ctx.moveTo(30,-6);ctx.lineTo(48,-5);ctx.lineTo(48,5);ctx.lineTo(30,6);ctx.closePath();ctx.fill();
 // Natural bristles with individually tapered strands, pigment-loaded at the tip
 for(let i=0;i<15;i++){const yy=-6+i*.85;ctx.beginPath();ctx.moveTo(47,yy);ctx.quadraticCurveTo(57,yy*1.1,70+Math.sin(i*1.7)*2,yy*1.35+1);ctx.strokeStyle=i%3===0?'#f4d36d':i%3===1?'#e5d5b3':'#b9a47f';ctx.lineWidth=.9;ctx.stroke()}
 ctx.beginPath();ctx.moveTo(69,-5);ctx.quadraticCurveTo(78,0,69,6);ctx.strokeStyle='#2444d7';ctx.lineWidth=2.2;ctx.stroke();ctx.restore()}
function render(now){raf=0;if(!visible)return;const dt=Math.min(.04,(now-last)/1000||.016);last=now;if(playing&&!reduced)progress=Math.min(1,progress+dt/total*.94);else if(reduced)progress=1;
 const f=fit();ctx.clearRect(0,0,w,h);drawPaper();const active=drawMask(progress);drawSketch(f.x,f.y,f.scale);
 drawSculpture();pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0,w*dpr,h*dpr);pc.globalCompositeOperation='source-over';ctx.drawImage(paint,0,0,w,h);
 // Painted edge glints and a few pigment flecks trail the moving bristles.
 let tip=null,angle=0;if(active){tip=quad(active.stroke,active.t);const v=tangent(active.stroke,active.t);angle=Math.atan2(v.y,v.x)}
 if(tip){const x=f.x+tip.x*f.scale,y=f.y+tip.y*f.scale;ctx.save();ctx.globalAlpha=.55;for(let i=0;i<10;i++){const a=i*2.4+now*.001;ctx.beginPath();ctx.arc(x+Math.cos(a)*10,y+Math.sin(a)*7,1+(i%3)*.45,0,Math.PI*2);ctx.fillStyle=i%2?'#203bd5':'#ef9a42';ctx.fill()}ctx.restore();drawBrush(x,y,angle,f.scale*.9)}
 else if(progress>=1){const bob=Math.sin(now*.0012)*3;drawBrush(f.x+f.scale*410,f.y+f.scale*(345+bob),-.42,f.scale*.68)}
 // pointer parallax is intentionally gentle; it changes the art's perspective, not its position.
 tiltX+=(targetX-tiltX)*.055;tiltY+=(targetY-tiltY)*.055;
 if(art){art.style.setProperty('--art-tilt-x',tiltX.toFixed(3));art.style.setProperty('--art-tilt-y',tiltY.toFixed(3))}
 if((playing&&progress<1)||(!reduced&&progress>=1))raf=requestAnimationFrame(render)}
function wake(){if(!raf&&visible)raf=requestAnimationFrame(render)}
function replay(){progress=0;playing=true;last=0;wake()}
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId);if(progress>=1)replay()});
canvas.addEventListener('pointermove',e=>{if(drag){targetY+=(e.clientX-lastX)*.002;targetX+=(e.clientY-lastY)*.002;lastX=e.clientX;lastY=e.clientY;wake()}else{const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width;pointer.y=(e.clientY-r.top)/r.height;pointer.active=true}});
const stop=()=>{drag=false};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
canvas.addEventListener('click',()=>{if(progress>=1)replay()});
addEventListener('scroll',()=>{scroll=scrollY;targetX=Math.max(-.12,Math.min(.12,scroll*.00008));wake()},{passive:true});
addEventListener('resize',resize,{passive:true});if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(canvas);
canvas.setAttribute('role','img');canvas.setAttribute('aria-label','A dimensional painted ribbon being revealed by a moving artist brush. Tap to repaint; drag to change its perspective.');
if(art)art.classList.add('hero-paint-ready');
resize();wake();
})();