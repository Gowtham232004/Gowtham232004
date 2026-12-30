/* Scroll-led atelier choreography.
   The brush is driven by actual section progress: scrolling down paints,
   scrolling back up retraces the stroke. No canned one-shot reveal. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections=[...document.querySelectorAll('main > section')].filter(s=>!s.classList.contains('hero'));
if(!sections.length)return;
const paths={
 atelier:['M8 58 C86 8 154 78 238 42 S388 16 486 52 S660 72 790 30','M22 67 C118 35 206 86 310 58 S520 30 680 61'],
 work:['M12 66 L112 66 L142 22 L270 22 L300 66 L428 66 L458 22 L588 22 L618 66 L790 66','M22 76 L128 76 L158 32 L284 32 L314 76 L442 76'],
 method:['M8 50 C105 8 168 84 258 48 S420 8 510 48 S680 84 792 40','M22 60 C122 28 204 70 300 55 S500 26 630 54'],
 skills:['M12 44 C100 44 118 18 202 18 S306 76 394 76 S500 18 588 18 S690 50 790 50','M18 55 C112 55 132 29 216 29 S320 87 408 87 S514 29 602 29'],
 stack:['M10 48 C100 48 112 26 190 26 L610 26 C688 26 700 48 790 48','M24 62 L180 62 C228 62 236 42 286 42 L514 42 C564 42 572 62 620 62'],
 contact:['M8 64 C110 8 190 8 290 52 S470 92 560 42 S700 12 792 48','M18 76 C130 30 206 30 306 64 S486 104 576 54 S716 24 780 60']
};
const ns='http://www.w3.org/2000/svg';
const records=[];
sections.forEach((section,i)=>{
 const anchor=section.querySelector('.section-head,.contact-panel,.proofline,.manifesto-grid,.atelier-head');
 if(!anchor)return;
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('class','atelier-scroll-stroke');svg.setAttribute('viewBox','0 0 800 90');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 const [mainPath,echoPath]=paths[section.id]||paths[Object.keys(paths)[i%Object.keys(paths).length]];
 const under=document.createElementNS(ns,'path');under.setAttribute('d',mainPath);under.setAttribute('pathLength','1');under.setAttribute('class','atelier-pigment-under');
 const stroke=document.createElementNS(ns,'path');stroke.setAttribute('d',mainPath);stroke.setAttribute('pathLength','1');stroke.setAttribute('class','atelier-pigment-stroke');
 const echo=document.createElementNS(ns,'path');echo.setAttribute('d',echoPath);echo.setAttribute('pathLength','1');echo.setAttribute('class','atelier-pigment-echo');
 const nib=document.createElementNS(ns,'g');nib.setAttribute('class','atelier-brush-nib');
 const handle=document.createElementNS(ns,'path');handle.setAttribute('d','M-4 4 Q-7 -8 -5 -28 L-3 -68 Q0 -74 3 -68 L6 -28 Q8 -8 4 4 Z');handle.setAttribute('class','atelier-nib-handle');
 const ferrule=document.createElementNS(ns,'path');ferrule.setAttribute('d','M-5 2 L6 2 L5 15 L-4 15 Z');ferrule.setAttribute('class','atelier-nib-ferrule');
 const bristles=document.createElementNS(ns,'path');bristles.setAttribute('d','M-4 15 Q-8 26 -7 34 Q0 40 7 34 Q8 26 5 15 M-2 16 L-3 34 M1 16 L1 36 M4 16 L5 34');bristles.setAttribute('class','atelier-nib-bristles');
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
  r.section.style.setProperty('--atelier-progress',eased.toFixed(3));
  r.section.classList.toggle('atelier-in-motion',eased>.015&&eased<.995);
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