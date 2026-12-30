/* Scroll-led atelier choreography.
   The brush is driven by actual section progress: scrolling down paints,
   scrolling back up retraces the stroke. No canned one-shot reveal. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections=[...document.querySelectorAll('main > section')].filter(s=>!s.classList.contains('hero'));
if(!sections.length)return;
const paths=[
 ['M10 54 C130 8 240 76 360 38 S620 12 790 48','M28 61 C180 34 290 84 455 55'],
 ['M12 42 C160 72 250 5 410 40 S650 70 790 28','M30 52 C210 20 330 70 520 46'],
 ['M10 58 C170 22 300 68 450 34 S650 18 790 52','M38 48 C210 70 330 18 500 40'],
 ['M12 50 C140 8 280 80 430 42 S650 15 790 46','M22 62 C180 40 330 78 510 54']
];
const ns='http://www.w3.org/2000/svg';
const records=[];
sections.forEach((section,i)=>{
 const anchor=section.querySelector('.section-head,.contact-panel,.proofline,.manifesto-grid,.atelier-head');
 if(!anchor)return;
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('class','atelier-scroll-stroke');svg.setAttribute('viewBox','0 0 800 90');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 const [mainPath,echoPath]=paths[i%paths.length];
 const under=document.createElementNS(ns,'path');under.setAttribute('d',mainPath);under.setAttribute('pathLength','1');under.setAttribute('class','atelier-pigment-under');
 const stroke=document.createElementNS(ns,'path');stroke.setAttribute('d',mainPath);stroke.setAttribute('pathLength','1');stroke.setAttribute('class','atelier-pigment-stroke');
 const echo=document.createElementNS(ns,'path');echo.setAttribute('d',echoPath);echo.setAttribute('pathLength','1');echo.setAttribute('class','atelier-pigment-echo');
 const nib=document.createElementNS(ns,'g');nib.setAttribute('class','atelier-brush-nib');
 const handle=document.createElementNS(ns,'path');handle.setAttribute('d','M-3 0 L-1 -22 Q0 -26 2 -22 L4 0 Z');handle.setAttribute('class','atelier-nib-handle');
 const ferrule=document.createElementNS(ns,'path');ferrule.setAttribute('d','M-4 0 L5 0 L4 7 L-3 7 Z');ferrule.setAttribute('class','atelier-nib-ferrule');
 const bristles=document.createElementNS(ns,'path');bristles.setAttribute('d','M-3 7 Q0 16 4 7');bristles.setAttribute('class','atelier-nib-bristles');
 nib.append(handle,ferrule,bristles);svg.append(under,echo,stroke,nib);anchor.append(svg);
 const rec={section,anchor,svg,stroke,echo,nib,index:i};records.push(rec);
});
if(!records.length)return;
if(reduce){records.forEach(r=>{r.stroke.style.strokeDashoffset='0';r.echo.style.strokeDashoffset='0';r.nib.style.display='none'});return}
let raf=0;
function clamp(v){return Math.max(0,Math.min(1,v))}
function update(){
 raf=0;const vh=innerHeight||1;
 records.forEach(r=>{
  const rect=r.section.getBoundingClientRect();
  // Start as the section approaches the lower third; finish as it passes the upper third.
  const span=vh+rect.height;
  const progress=clamp((vh*.82-rect.top)/(span*.72));
  const eased=progress*progress*(3-2*progress);
  r.stroke.style.strokeDashoffset=String(1-eased);
  r.echo.style.strokeDashoffset=String(1-clamp((eased-.12)*1.18));
  const pct=(eased*100).toFixed(2)+'%';
  r.nib.style.offsetDistance=pct;
  r.nib.style.opacity=(eased>.015&&eased<.995)?'1':'0';
  r.nib.style.offsetPath='path("'+r.stroke.getAttribute('d')+'")';
  r.nib.style.offsetRotate='auto';
  r.svg.classList.toggle('is-active',eased>.015&&eased<.995);
 });
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
addEventListener('scroll',request,{passive:true});
addEventListener('resize',request,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
request();
})();