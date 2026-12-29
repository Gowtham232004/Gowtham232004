import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
(()=>{
'use strict';
const canvas=document.getElementById('heroScene3d'),fallback=document.getElementById('heroScene');
if(!canvas)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width:760px)').matches;
let renderer,scene,camera,root,raf=0,visible=true,drag=false,lastX=0,lastY=0,scroll=0;
let targetX=-.22,targetY=.38;
try{
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.7));
 renderer.setSize(canvas.clientWidth||500,canvas.clientHeight||400,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.25;
 scene=new THREE.Scene();
 camera=new THREE.PerspectiveCamera(34,1,.1,100);
 camera.position.set(0,0,8.5);
 root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xe8f0ff,0x17202b,2.1));
 const key=new THREE.DirectionalLight(0xffffff,4.2);key.position.set(-4,5,6);scene.add(key);
 const blue=new THREE.PointLight(0x3154ff,34,14);blue.position.set(3,1,3);scene.add(blue);
 const warm=new THREE.PointLight(0xe9c66a,18,12);warm.position.set(-3,-2,2);scene.add(warm);
 const teal=new THREE.PointLight(0x258f70,13,10);teal.position.set(0,3,-3);scene.add(teal);
 const mat=(color,metalness,roughness,emissive=0x000000,intensity=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
 const dark=mat(0x202a35,.88,.24,0x142c4e,.24);
 const cobalt=mat(0x2849df,.72,.2,0x172fc0,.48);
 const brass=mat(0xd2b56c,.82,.26,0x806024,.18);
 const pale=mat(0xd9e0e4,.72,.22);
 const green=mat(0x21795e,.68,.24,0x0b4936,.34);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.12,2),dark);root.add(core);
 const coreWire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.145,1),new THREE.MeshBasicMaterial({color:0x6e91ff,wireframe:true,transparent:true,opacity:.19}));root.add(coreWire);
 const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.43,2),mat(0x2447d8,.45,.18,0x315cff,1.3));root.add(inner);
 // Precision cage: three differently inclined, machined orbital rings.
 const rings=[];
 [[1.72,.11,.22,0x2849df],[1.96,1.12,-.36,0xd2b56c],[1.53,-.92,.82,0x21795e]].forEach(([radius,rx,ry,color],i)=>{
  const g=new THREE.TorusGeometry(radius,i===1?0.026:0.035,12,160);
  const m=new THREE.Mesh(g,i===1?brass:i===2?green:cobalt);
  m.rotation.set(rx,ry,i*.31);root.add(m);rings.push(m);
  const line=new THREE.Mesh(new THREE.TorusGeometry(radius+.075,.008,5,160),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.45}));
  line.rotation.copy(m.rotation);root.add(line);
 });
 // Segmented precision markers along the outer ring.
 const markerGeo=new THREE.BoxGeometry(.045,.12,.055);
 for(let i=0;i<48;i++){const a=i/48*Math.PI*2;const marker=new THREE.Mesh(markerGeo,i%4===0?brass:pale);marker.position.set(Math.cos(a)*2.12,Math.sin(a)*2.12,0);marker.rotation.z=a;root.add(marker)}
 // Structural struts connect the core to the orbital frame.
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const start=new THREE.Vector3(Math.cos(a)*.72,Math.sin(a)*.72,.12*(i%2?1:-1));const end=new THREE.Vector3(Math.cos(a+.22)*1.85,Math.sin(a+.22)*1.85,.2*(i%2?1:-1));const mid=start.clone().add(end).multiplyScalar(.5);const dir=end.clone().sub(start);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.018,.032,dir.length(),8),i%2?brass:cobalt);rod.position.copy(mid);rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());root.add(rod);const joint=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),i%2?brass:pale);joint.position.copy(end);root.add(joint)}
 // A readable signal path around the object, with bright data markers.
 const curvePts=[];for(let i=0;i<=180;i++){const t=i/180*Math.PI*2;curvePts.push(new THREE.Vector3(Math.cos(t)*2.35,Math.sin(t)*1.48,Math.sin(t*2)*.28))}
 const signal=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts),240,.012,6,false),new THREE.MeshBasicMaterial({color:0x3154ff,transparent:true,opacity:.72}));root.add(signal);
 const beads=new THREE.Group();for(let i=0;i<9;i++){const bead=new THREE.Mesh(new THREE.SphereGeometry(i%3===0?.075:.045,12,10),i%3===0?brass:cobalt);bead.userData.phase=i/9*Math.PI*2;beads.add(bead)}root.add(beads);
 // Sparse dust is depth, not a full-screen particle cloud.
 const starGeo=new THREE.BufferGeometry(),positions=[];for(let i=0;i<180;i++){const a=Math.random()*Math.PI*2,r=2.6+Math.random()*1.7;positions.push(Math.cos(a)*r,(Math.random()-.5)*4,Math.sin(a)*r)}starGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x66788b,size:.018,transparent:true,opacity:.55}));root.add(stars);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(2.62,.009,4,180),new THREE.MeshBasicMaterial({color:0x9eabb7,transparent:true,opacity:.28}));halo.rotation.set(1.2,.4,.2);root.add(halo);
 const clock=new THREE.Clock();
 function resize(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),aspect=w/h;
  const isNarrow=aspect<.9;
  camera.aspect=aspect;
  camera.fov=isNarrow?52:34;
  camera.updateProjectionMatrix();
  // Fit the sculpture to the limiting camera axis, not just the canvas height.
  // Portrait screens have a much narrower horizontal frustum.
  const radius=2.95;
  const vHalf=THREE.MathUtils.degToRad(camera.fov/2);
  const hHalf=Math.atan(Math.tan(vHalf)*aspect);
  const fitHalf=Math.min(vHalf,hHalf);
  camera.position.set(0,0,radius/Math.sin(fitHalf)*1.12);
  camera.lookAt(0,0,0);
  renderer.setSize(w,h,false);
  wake();
}
 function render(){raf=0;if(!visible)return;const t=clock.getElapsedTime();if(!drag&&!reduced){targetY+=.0019;targetX=-.22+Math.sin(t*.18)*.08+scroll*.00006}
 root.rotation.y+=(targetY-root.rotation.y)*.045;root.rotation.x+=(targetX-root.rotation.x)*.045;root.rotation.z=Math.sin(t*.16)*.045;
 core.rotation.y=t*.12;core.rotation.x=Math.sin(t*.2)*.08;coreWire.rotation.copy(core.rotation);inner.rotation.set(t*.22,t*.31,t*.14);
 rings[0].rotation.z=t*.075;rings[1].rotation.x=1.12+Math.sin(t*.24)*.08;rings[2].rotation.y=-.92+t*.045;
 beads.children.forEach((b,i)=>{const a=t*.42+b.userData.phase;b.position.set(Math.cos(a)*2.35,Math.sin(a)*1.48,Math.sin(a*2)*.28)});
 stars.rotation.y=-t*.025;renderer.render(scene,camera);if(!reduced)raf=requestAnimationFrame(render)}
 function wake(){if(!raf&&visible)raf=requestAnimationFrame(render)}
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;targetY+=(e.clientX-lastX)*.006;targetX=Math.max(-1.1,Math.min(1.1,targetX+(e.clientY-lastY)*.005));lastX=e.clientX;lastY=e.clientY;wake()});
 const stop=()=>{drag=false;wake()};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')targetY-=.15;else if(e.key==='ArrowRight')targetY+=.15;else if(e.key==='ArrowUp')targetX-=.12;else if(e.key==='ArrowDown')targetX+=.12;else return;e.preventDefault();wake()});
 addEventListener('scroll',()=>{scroll=scrollY;wake()},{passive:true});addEventListener('resize',resize,{passive:true});
 if('ResizeObserver'in window){const ro=new ResizeObserver(resize);ro.observe(canvas);}
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries.some(x=>x.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}).observe(canvas);
 canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive precision-engineered 3D kinetic sculpture. Drag to rotate; use arrow keys.');
 if(fallback){fallback.style.opacity='0';fallback.style.display='none'}
 const hero=document.querySelector('.hero-art');if(hero)hero.classList.add('hero-3d-ready');
 resize();wake();
}catch(error){console.warn('3D hero unavailable; retaining lightweight fallback.',error);canvas.style.display='none';if(fallback)fallback.style.opacity='1'}
})();