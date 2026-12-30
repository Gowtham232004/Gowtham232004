(async()=>{'use strict';
const host=document.querySelector('.hero-art'),canvas=document.getElementById('heroScene');
if(!host||!canvas)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width:650px)').matches;
const paint=document.createElement('canvas');paint.className='hero-paint-layer';paint.setAttribute('aria-hidden','true');host.insertBefore(paint,canvas);
const pg=paint.getContext('2d');let pw=1,ph=1,paintRaf=0,paintVisible=true;
const strokes=[
 {c:'#203bd5',w:12,p:[[.12,.40],[.28,.18],[.48,.30],[.66,.16],[.86,.34]]},
 {c:'#176b51',w:9,p:[[.16,.62],[.34,.42],[.52,.56],[.72,.40],[.86,.57]]},
 {c:'#f47a38',w:7,p:[[.25,.78],[.42,.64],[.58,.73],[.76,.62]]},
 {c:'#c69b2d',w:5,p:[[.48,.28],[.48,.50],[.58,.72]]}
];
const pResize=()=>{const d=Math.min(devicePixelRatio||1,mobile?1.25:1.6);pw=host.clientWidth||1;ph=host.clientHeight||1;paint.width=Math.round(pw*d);paint.height=Math.round(ph*d);pg.setTransform(d,0,0,d,0,0)};
new ResizeObserver(pResize).observe(host);pResize();
function paintFrame(now){
 if(!paintVisible)return;
 const cycle=(now%9200)/9200,progress=Math.min(1,cycle*1.35);
 pg.clearRect(0,0,pw,ph);
 const sx=Math.min(pw*.88,ph*1.95),ox=(pw-sx)/2,oy=(ph-sx*.55)/2;
 strokes.forEach((st,i)=>{
  const local=Math.max(0,Math.min(1,(progress-i*.17)*1.7));
  if(local<=0)return;
  const pts=st.p.map(([x,y])=>[ox+x*sx,oy+y*sx*.55]);
  const full=pts.length-1,segments=full*local;
  pg.save();pg.lineCap='round';pg.lineJoin='round';
  for(let strand=-2;strand<=2;strand++){
   pg.beginPath();pts.forEach(([x,y],j)=>{const yy=y+strand*(st.w*.10);if(j===0)pg.moveTo(x,yy);else pg.lineTo(x,yy)});
   pg.strokeStyle=st.c;pg.globalAlpha=strand===0?.8:.19;pg.lineWidth=st.w*(strand===0?1:.24);pg.setLineDash([sx*segments,sx*2]);pg.stroke();
  }
  pg.restore();
 });
 const nodes=[[.12,.40],[.48,.30],[.86,.34],[.16,.62],[.52,.56],[.86,.57],[.25,.78],[.58,.73],[.76,.62]];
 nodes.forEach(([x,y],i)=>{const threshold=.36+i*.045;if(progress<threshold)return;const xx=ox+x*sx,yy=oy+y*sx*.55;pg.beginPath();pg.arc(xx,yy,Math.max(3,pw*.009),0,Math.PI*2);pg.fillStyle=['#203bd5','#176b51','#f47a38'][i%3];pg.fill();pg.strokeStyle='#f3f0e8';pg.lineWidth=2;pg.stroke()});
 const bi=Math.min(strokes.length-1,Math.floor(progress*strokes.length)),bp=(progress*strokes.length)%1,st=strokes[bi],p=st.p,seg=Math.min(p.length-2,Math.floor(bp*(p.length-1))),f=bp*(p.length-1)-seg;
 const bx=ox+(p[seg][0]+(p[seg+1][0]-p[seg][0])*f)*sx,by=oy+(p[seg][1]+(p[seg+1][1]-p[seg][1])*f)*sx*.55;
 pg.save();pg.translate(bx,by);pg.rotate(-.55);pg.fillStyle='#a45d32';pg.strokeStyle='#26313b';pg.lineWidth=1;pg.beginPath();pg.roundRect(-4,-43,8,36,4);pg.fill();pg.stroke();pg.fillStyle='#c6c9c3';pg.fillRect(-6,-10,12,7);pg.fillStyle='#26313b';pg.beginPath();pg.moveTo(-6,-3);pg.lineTo(6,-3);pg.lineTo(3,10);pg.lineTo(-3,10);pg.closePath();pg.fill();pg.restore();
 paintRaf=requestAnimationFrame(paintFrame);
}
if(!reduced)paintRaf=requestAnimationFrame(paintFrame);else paintFrame(6000);

let renderer,scene,camera,root,points,pointGeo,pointMat,links,linkGeo,raf=0,visible=true,scroll=0,px=0,py=0,rx=0,ry=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=v=>v*v*(3-2*v);
let palette;
const anchors=[[-1.55,.62,0],[-.52,.92,.12],[.56,.72,-.08],[1.48,.28,.12],[.62,-.55,-.08],[-.72,-.62,.1]];
const edges=[[0,1],[1,2],[2,3],[2,4],[4,5],[5,0],[1,5]];
try{
 const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 palette={blue:new THREE.Color('#203bd5'),green:new THREE.Color('#176b51'),orange:new THREE.Color('#f47a38'),gold:new THREE.Color('#d7ad35'),ink:new THREE.Color('#26313b')};
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.15:1.6));
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,1,.1,40);camera.position.set(0,0,8.25);
 root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xffffff,0x9b927f,1.8));
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-3,4,5);scene.add(key);
 const textCanvas=document.createElement('canvas');textCanvas.width=900;textCanvas.height=420;
 const c=textCanvas.getContext('2d');c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 330px Arial';c.fillText('MS',450,215);
 const data=c.getImageData(0,0,900,420).data,targets=[];
 for(let y=36;y<390;y+=6)for(let x=35;x<865;x+=6)if(data[(y*900+x)*4+3]>120)targets.push([(x/900-.5)*4.15,(.5-y/420)*1.95,0]);
 let seed=173;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 const count=Math.min(targets.length,mobile?900:1800),from=new Float32Array(count*3),logo=new Float32Array(count*3),topology=new Float32Array(count*3),colors=new Float32Array(count*3);
 const cols=[palette.blue,palette.green,palette.orange,palette.gold];
 for(let i=0;i<count;i++){
  const k=i*3,t=targets[Math.floor(i*targets.length/count)];
  logo.set([t[0],t[1],(rand()-.5)*.16],k);
  const a=rand()*Math.PI*2,r=.7+rand()*1.2;from.set([Math.cos(a)*r,Math.sin(a)*r,(rand()-.5)*2.2],k);
  const node=i%anchors.length,anchor=anchors[node],a2=rand()*Math.PI*2,z=(rand()-.5)*.22,r2=.13+rand()*.12;
  topology.set([anchor[0]+Math.cos(a2)*r2,anchor[1]+Math.sin(a2)*r2,anchor[2]+z],k);
  const col=cols[(i*7+Math.floor(i/anchors.length))%cols.length];colors[k]=col.r;colors[k+1]=col.g;colors[k+2]=col.b;
 }
 pointGeo=new THREE.BufferGeometry();pointGeo.setAttribute('position',new THREE.BufferAttribute(from.slice(),3));pointGeo.setAttribute('color',new THREE.BufferAttribute(colors,3));
 pointMat=new THREE.PointsMaterial({size:mobile?.075:.062,vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:THREE.NormalBlending,sizeAttenuation:true});
 points=new THREE.Points(pointGeo,pointMat);root.add(points);
 const linePositions=[];edges.forEach(([a,b])=>{linePositions.push(...anchors[a],...anchors[b])});
 linkGeo=new THREE.BufferGeometry();linkGeo.setAttribute('position',new THREE.Float32BufferAttribute(linePositions,3));
 links=new THREE.LineSegments(linkGeo,new THREE.LineBasicMaterial({color:0x587b9c,transparent:true,opacity:.0}));root.add(links);
 const nodeGeo=new THREE.BufferGeometry().setFromPoints(anchors.map(a=>new THREE.Vector3(...a)));
 const nodeMat=new THREE.PointsMaterial({color:0xf0bd45,size:.075,transparent:true,opacity:.0,sizeAttenuation:true});
 const nodes=new THREE.Points(nodeGeo,nodeMat);root.add(nodes);
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(host);resize();
 const onScroll=()=>{const r=host.getBoundingClientRect();scroll=clamp((host.offsetHeight-r.bottom)/(host.offsetHeight*.8),0,1)};addEventListener('scroll',onScroll,{passive:true});onScroll();
 host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5},{passive:true});
 host.addEventListener('pointerleave',()=>{px=0;py=0});
 const current=pointGeo.attributes.position.array;
 function draw(now){
  raf=0;if(!visible)return;
  const intro=reduced?1:smooth(clamp(now/1600,0,1));
  const morph=smooth(clamp((scroll-.12)/.72,0,1));
  const t=now*.00035;
  for(let i=0;i<count;i++){
   const k=i*3,fx=from[k]*(1-intro)+logo[k]*intro,fy=from[k+1]*(1-intro)+logo[k+1]*intro,fz=from[k+2]*(1-intro)+logo[k+2]*intro;
   current[k]=fx*(1-morph)+topology[k]*morph;
   current[k+1]=fy*(1-morph)+topology[k+1]*morph;
   current[k+2]=fz*(1-morph)+topology[k+2]*morph+Math.sin(t*2+i*.13)*.012;
  }
  pointGeo.attributes.position.needsUpdate=true;
  pointMat.opacity=.94;
  links.material.opacity=.06+.78*morph;nodes.material.opacity=.08+.92*morph;
  ry+=(px*.22+Math.sin(t)*.018-ry)*.045;rx+=(py*.13+Math.cos(t*.8)*.012-rx)*.045;
  root.rotation.set(rx,ry,0);root.scale.setScalar(1+Math.sin(t*1.4)*.012);
  renderer.render(scene,camera);
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 const wake=()=>{if(!raf&&visible)raf=requestAnimationFrame(draw)};
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}});
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting)&&!document.hidden;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'100px'}).observe(host);
 addEventListener('scroll',wake,{passive:true});addEventListener('resize',()=>{resize();wake()},{passive:true});
 wake();
}catch(err){console.warn('Signal sculpture unavailable; using visible local fallback.',err);host.classList.add('particle-fallback');const fallback=document.createElement('div');fallback.className='hero-ms-fallback';fallback.textContent='MS';canvas.replaceWith(fallback)}
})();