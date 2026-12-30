/* Scroll-led atelier choreography.
 * Each section gets a composed, reversible brush passage. The nib is positioned
 * from the SVG path tangent (not CSS motion-path), so the tip stays on pigment
 * in Chromium mobile and desktop. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections=[...document.querySelectorAll('main > section')].filter(s=>!s.classList.contains('hero'));
if(!sections.length)return;
const NS='http://www.w3.org/2000/svg';
const designs={
 atelier:{a:'M12 76 C92 18 156 100 248 54 S412 12 500 54 S676 96 788 34',b:'M26 86 C116 46 202 104 300 70 S520 38 670 74',c:'#b86a4d'},
 work:{a:'M12 78 L112 78 L148 30 L262 30 L300 78 L420 78 L456 30 L572 30 L610 78 L788 78',b:'M24 90 L126 90 L162 42 L276 42 L314 90 L434 90',c:'#203bd5'},
 method:{a:'M10 58 C96 12 168 96 258 56 S420 12 510 56 S680 98 790 48',b:'M24 70 C122 34 206 82 300 64 S500 34 630 66',c:'#b86a4d'},
 skills:{a:'M12 54 C104 54 118 22 204 22 S306 88 394 88 S500 22 588 22 S690 60 788 60',b:'M20 68 C112 68 132 38 216 38 S320 100 408 100 S514 38 602 38',c:'#176b51'},
 stack:{a:'M10 54 C92 54 108 30 188 30 L610 30 C690 30 706 54 790 54',b:'M24 72 L180 72 C230 72 238 48 286 48 L514 48 C562 48 572 72 620 72',c:'#203bd5'},
 contact:{a:'M10 82 C104 12 188 10 286 58 S468 108 558 52 S704 12 790 58',b:'M22 94 C128 36 206 32 306 72 S486 118 576 66 S716 32 780 72',c:'#b86a4d'}
};
const records=[];
function el(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function addBrush(svg,color){
 const g=el('g',{class:'atelier-follow-brush','aria-hidden':'true'});
 g.append(
  el('path',{d:'M-4 -102 Q-2 -108 3 -102 L7 -18 Q6 -9 4 -3 L-4 -3 Q-7 -10 -7 -18 Z',class:'atelier-tool-handle'}),
  el('path',{d:'M-7 -20 L7 -20 L8 -3 L-8 -3 Z',class:'atelier-tool-ferrule'}),
  el('path',{d:'M-7 -3 Q-11 7 -8 17 Q0 23 8 17 Q11 7 7 -3 M-5 -2 L-5 16 M-2 -2 L-2 19 M1 -2 L1 20 M4 -2 L5 16',class:'atelier-tool-bristles'}),
  el('path',{d:'M-9 15 Q0 21 9 15',stroke:color,'stroke-width':2.2,fill:'none','stroke-linecap':'round'})
 );
 svg.append(g);return g;
}
sections.forEach((section,i)=>{
 const anchor=section.querySelector('.section-head,.contact-panel,.proofline,.manifesto-grid,.atelier-head');
 if(!anchor)return;
 const spec=designs[section.id]||designs[Object.keys(designs)[i%Object.keys(designs).length]];
 const svg=el('svg',{class:'atelier-scroll-stroke','viewBox':'0 0 800 116','preserveAspectRatio':'none','aria-hidden':'true'});
 const under=el('path',{d:spec.a,pathLength:1000,class:'atelier-scroll-under'});
 const main=el('path',{d:spec.a,pathLength:1000,class:'atelier-scroll-main',style:'--stroke-ink:'+spec.c});
 const echo=el('path',{d:spec.b,pathLength:1000,class:'atelier-scroll-echo'});
 const brush=addBrush(svg,spec.c);
 svg.append(under,echo,main);anchor.append(svg);
 const length=main.getTotalLength();
 records.push({section,svg,main,echo,brush,length});
});
if(!records.length)return;
const clamp=v=>Math.max(0,Math.min(1,v));
if(reduce){records.forEach(r=>{r.main.style.strokeDashoffset='0';r.echo.style.strokeDashoffset='0';r.brush.style.display='none';r.section.classList.add('atelier-stroke-complete')});return}
let raf=0;
function update(){
 raf=0;const vh=innerHeight||1;
 for(const r of records){
  const rect=r.section.getBoundingClientRect();
  const span=Math.max(vh+rect.height,1);
  const p=clamp((vh*.88-rect.top)/(span*.72));
  const eased=p*p*(3-2*p);
  r.main.style.strokeDashoffset=String(1000*(1-eased));
  const ep=clamp((eased-.1)/.9);
  r.echo.style.strokeDashoffset=String(1000*(1-ep));
  r.section.style.setProperty('--atelier-progress',eased.toFixed(3));
  r.section.classList.toggle('atelier-in-motion',eased>.015&&eased<.995);
  r.section.classList.toggle('atelier-stroke-complete',eased>=.995);
  const point=r.main.getPointAtLength(r.length*eased);
  const before=r.main.getPointAtLength(Math.max(0,r.length*eased-2));
  const after=r.main.getPointAtLength(Math.min(r.length,r.length*eased+2));
  const angle=Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI;
  r.brush.setAttribute('transform','translate('+point.x.toFixed(2)+' '+point.y.toFixed(2)+') rotate('+(angle-90).toFixed(2)+')');
  r.brush.style.opacity=eased>.008&&eased<.998?'1':'0';
 }
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
addEventListener('scroll',request,{passive:true});
addEventListener('resize',request,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
request();
})();