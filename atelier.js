(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paper='#f3f0e8',blue='#203bd5',yellow='#ffd52f',orange='#f47a38',green='#176b51';
const paintCanvas=document.getElementById('atelierPaint'),brushCanvas=document.getElementById('atelierBrushes');
if(!paintCanvas||!brushCanvas||!window.Paint||!window.Brushes)return;
if(!Paint.init(paintCanvas))return;
if(!Brushes.init(brushCanvas))return;
Paint.resize();Brushes.resize();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bezier=(a,b,c,d,n=54)=>{const out=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return out};
const arc=(cx,cy,rx,ry,start,end,n=64)=>{const out=[];for(let i=0;i<=n;i++){const t=start+(end-start)*i/n;out.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}return out};
const path=(w,h,kind)=>{
 if(kind==='hero')return[
  {pts:bezier([w*.12,h*.72],[w*.04,h*.18],[w*.66,h*.02],[w*.86,h*.38]),width:35,c:[blue,'#5267dc','#172a9d'],body:1.45,dry:.16,rag:.28,kind:'wide'},
  {pts:arc(w*.63,h*.43,Math.min(w,h)*.24,Math.min(w,h)*.24,-2.45,1.9),width:43,c:[yellow,'#ffe16a',orange],body:1.55,dry:.1,rag:.25,kind:'wide'},
  {pts:bezier([w*.18,h*.79],[w*.37,h*.94],[w*.78,h*.91],[w*.91,h*.58]),width:20,c:[orange,'#f8a35c',yellow],body:1.25,dry:.25,rag:.34,kind:'flat'},
  {pts:bezier([w*.28,h*.26],[w*.42,h*.05],[w*.76,h*.18],[w*.82,h*.51]),width:13,c:[green,'#438c70',blue],body:1.2,dry:.3,rag:.3,kind:'flat'},
  {pts:bezier([w*.24,h*.62],[w*.38,h*.52],[w*.49,h*.58],[w*.62,h*.7]),width:8,c:['#f7e8c3',yellow,orange],body:.85,dry:.12,rag:.4,kind:'round'}
 ];
 if(kind==='work')return[
  {pts:bezier([w*.04,h*.12],[w*.22,h*.02],[w*.5,h*.18],[w*.72,h*.08]),width:18,c:[yellow,'#ffe16a',orange],body:1.25,dry:.2,rag:.3,kind:'wide'},
  {pts:bezier([w*.9,h*.2],[w*.82,h*.42],[w*.94,h*.72],[w*.83,h*.92]),width:12,c:[orange,yellow,'#f6bd67'],body:1.15,dry:.28,rag:.34,kind:'flat'}
 ];
 if(kind==='manifesto')return[
  {pts:bezier([w*.78,h*.12],[w*.95,h*.02],[w*.94,h*.42],[w*.78,h*.58]),width:27,c:[blue,'#5267dc',green],body:1.3,dry:.2,rag:.3,kind:'wide'},
  {pts:bezier([w*.7,h*.68],[w*.82,h*.88],[w*.98,h*.78],[w*.99,h*.98]),width:13,c:[orange,yellow,'#ffe16a'],body:1.1,dry:.3,rag:.32,kind:'flat'}
 ];
 if(kind==='skills')return[
  {pts:arc(w*.5,h*.53,w*.35,h*.34,-.25,2.15),width:15,c:[blue,'#5267dc',green],body:1.25,dry:.25,rag:.34,kind:'flat'},
  {pts:bezier([w*.08,h*.84],[w*.3,h*.98],[w*.7,h*.94],[w*.92,h*.79]),width:10,c:[orange,yellow,'#ffe16a'],body:1.05,dry:.28,rag:.38,kind:'round'}
 ];
 if(kind==='stack')return[
  {pts:bezier([w*.04,h*.13],[w*.28,h*.02],[w*.65,h*.22],[w*.9,h*.1]),width:16,c:[green,'#55977c',blue],body:1.2,dry:.25,rag:.34,kind:'wide'},
  {pts:bezier([w*.12,h*.9],[w*.38,h*.76],[w*.65,h*.96],[w*.9,h*.82]),width:9,c:[orange,yellow,'#ffe16a'],body:1.05,dry:.3,rag:.38,kind:'round'}
 ];
 return[
  {pts:bezier([w*.63,h*.06],[w*.83,h*.0],[w*.98,h*.18],[w*.94,h*.45]),width:23,c:[yellow,'#ffe16a',orange],body:1.3,dry:.16,rag:.28,kind:'wide'},
  {pts:bezier([w*.72,h*.74],[w*.85,h*.98],[w*.98,h*.91],[w*.99,h*.63]),width:14,c:[green,'#55977c',blue],body:1.15,dry:.28,rag:.34,kind:'flat'}
 ];
};
const specs=[
 ['hero','.hero-art',paper,'hero'],
 ['work','.work-panel','#203bd5','work'],
 ['manifesto','.manifesto','#ffd52f','manifesto'],
 ['skills','.skill-map','#e6e4dc','skills'],
 ['stack','.stack-section','#e8e6de','stack'],
 ['contact','.contact-panel','#203bd5','contact']
];
let scenes=[],active=null,raf=0,visible=true,last=0,agent=null,done=new Set(),observer=null;
function makeBrush(kind,color){return{x:0,y:0,z:30,kind:kind||'flat',az:0,tilt:.72,roll:0,len:kind==='wide'?240:kind==='round'?150:190,size:kind==='wide'?27:kind==='round'?15:19,bx:0,by:0,handle:'#a45b32',tip:'#b6a06a',hair:'#d7c19a',paint:color||blue,load:.72,alpha:1}}
function build(){
 Paint.clear();scenes=[];
 for(const [id,selector,base,shape] of specs){
  const el=document.querySelector(selector);if(!el)continue;
  const pg=new Paint.Painting(el,base);const strokes=path(pg.w,pg.h,shape).map(s=>({spec:s,stroke:new Paint.Stroke(pg,s.pts,{mode:0,width:s.width,c:s.c,body:s.body,dry:s.dry,rag:s.rag,alpha:.96,lod:0}),speed:Math.max(430,Math.min(760,pg.w*1.15))}));
  const scene={id,el,pg,strokes,started:false,finished:false};scenes.push(scene);
 }
 const hero=scenes.find(s=>s.id==='hero');if(hero){hero.el.classList.add('atelier-ready');const btn=document.createElement('button');btn.className='atelier-replay';btn.type='button';btn.textContent='REPAINT ↺';btn.setAttribute('aria-label','Replay the brush painting');btn.addEventListener('click',()=>replay(hero));hero.el.append(btn);if(reduce)finish(hero);else start(hero)}
 if(observer)observer.disconnect();
 observer=new IntersectionObserver(entries=>entries.forEach(e=>{const scene=scenes.find(s=>s.el===e.target);if(!scene)return;if(e.isIntersecting){if(!scene.started){if(reduce)finish(scene);else start(scene)}}else if(e.boundingClientRect.bottom<0&&!scene.finished)finish(scene)}),{rootMargin:'80px 0px',threshold:.01});
 scenes.filter(s=>s.id!=='hero').forEach(s=>observer.observe(s.el));
 Paint.render(true);wake();
}
function finish(scene){if(scene.finished)return;scene.started=true;scene.strokes.forEach(s=>s.stroke.paintTo(s.stroke.len));scene.finished=true;done.add(scene.id);if(active===scene)active=null;Paint.touch();wake()}
function start(scene){if(scene.started||scene.finished)return;scene.started=true;active=scene;scene.index=0;scene.progress=0;scene.brush=makeBrush(scene.strokes[0]?.spec.kind,scene.strokes[0]?.spec.c[0]);last=0;wake()}
function replay(scene){scene.strokes.forEach(s=>{s.stroke=new Paint.Stroke(scene.pg,s.spec.pts,{mode:0,width:s.spec.width,c:s.spec.c,body:s.spec.body,dry:s.spec.dry,rag:s.spec.rag,alpha:.96,lod:0})});scene.started=false;scene.finished=false;done.delete(scene.id);if(!reduce)start(scene);else finish(scene)}
function step(dt){
 if(!active)return;
 const scene=active,task=scene.strokes[scene.index];if(!task){scene.finished=true;done.add(scene.id);active=null;return}
 const s=task.stroke,prev=s.u;s.paintTo(Math.min(s.len,prev+task.speed*dt));
 const u=s.u,p=s.at(Math.max(0,u)),j=Math.min(s.pts.length-1,Math.floor(u/s.step)+1),q=s.pts[j]||s.pts[Math.max(0,j-1)],r=s.pts[Math.max(0,j-1)]||q;
 const angle=Math.atan2(q[1]-r[1],q[0]-r[0]);
 scene.brush.x=scene.pg.x+p.x;scene.brush.y=scene.pg.y+p.y-scrollY;scene.brush.az=angle;scene.brush.roll=angle+Math.PI*.5;scene.brush.paint=task.spec.c[0];scene.brush.kind=task.spec.kind||'flat';scene.brush.load=clamp(1-u/s.len*.36,.48,.92);
 if(s.u>=s.len-.01){scene.index++;if(scene.index<scene.strokes.length){const next=scene.strokes[scene.index];scene.brush.kind=next.spec.kind;scene.brush.paint=next.spec.c[0]}else{scene.finished=true;done.add(scene.id);active=null}}
}
function frame(t){raf=0;if(!visible||document.hidden)return;const dt=Math.min(.04,Math.max(.001,(t-last)/1000||.016));last=t;if(active)step(dt);Paint.render();Brushes.draw(active?[active.brush]:[]);if(active)wake()}
function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
function scroll(){Paint.render(true);if(active){const r=active.el.getBoundingClientRect();if(r.bottom<0)finish(active)}wake()}
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{const was=done.size;Brushes.resize();Paint.resize();requestAnimationFrame(()=>{build();scenes.forEach(s=>{if(done.has(s.id)||reduce)finish(s)})})},{passive:true});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}});
if('ResizeObserver'in window){let timer;new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{Brushes.resize();Paint.resize();Paint.paintings.forEach(p=>p.measure());Paint.render(true)},120)}).observe(document.body)}
const ready=()=>{build();};if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>setTimeout(ready,80));else addEventListener('load',()=>setTimeout(ready,80),{once:true});
})();