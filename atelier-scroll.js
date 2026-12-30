/* Engineering Atelier: one continuous drafting brush in the page gutter.
   The brush never crosses headings, paragraphs, project cards or controls. */
(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const main=document.querySelector('main');if(!main)return;
const sections=[...main.querySelectorAll(':scope > section')];if(!sections.length)return;
const NS='http://www.w3.org/2000/svg',make=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n};
const svg=make('svg',{class:'atelier-journey-rail',viewBox:'0 0 48 1000','preserveAspectRatio':'none','aria-hidden':'true'});
const defs=make('defs'),grad=make('linearGradient',{id:'atelier-rail-wood',x1:'0',y1:'0',x2:'1',y2:'1'});
[['0%','#d9a36b'],['48%','#875039'],['100%','#4d3026']].forEach(([offset,color])=>grad.append(make('stop',{offset,'stop-color':color})));
defs.append(grad);svg.append(defs);
const d='M24 8 C18 115 30 205 24 300 S18 470 24 590 S30 780 24 992';
const track=make('path',{d,class:'atelier-journey-track'});
const pigment=make('path',{d,class:'atelier-journey-ink'});
const marks=make('g',{class:'atelier-journey-marks'});
const brush=make('g',{class:'atelier-journey-brush'});
brush.append(
 make('path',{d:'M22 0 Q24 -2 26 0 L28 31 Q27 35 24 38 Q21 35 20 31 Z',fill:'url(#atelier-rail-wood)',stroke:'#38271f','stroke-width':'1.2'}),
 make('path',{d:'M19 34 L29 34 L28 44 L20 44 Z',fill:'#c4a36c',stroke:'#6d5434'}),
 make('path',{d:'M20 44 Q16 54 19 64 Q24 69 29 64 Q32 54 28 44 M21 46 L21 63 M24 45 L24 66 M27 46 L27 63',fill:'#51402f',stroke:'#51402f','stroke-width':'1.5'})
);
svg.append(track,pigment,marks,brush);document.body.append(svg);
const clamp=v=>Math.max(0,Math.min(1,v));let maxScroll=1,raf=0;
function measure(){
 maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);marks.replaceChildren();
 const total=Math.max(1,document.documentElement.scrollHeight);
 sections.forEach(section=>{
  const p=clamp((section.getBoundingClientRect().top+scrollY)/total),y=8+p*984;
  marks.append(make('path',{d:`M8 ${y} H16 M32 ${y} H40`,class:'atelier-journey-tick'}),make('circle',{cx:24,cy:y,r:5,class:'atelier-journey-mark'}));
 });
}
function update(){
 raf=0;const progress=clamp(scrollY/maxScroll),length=track.getTotalLength();
 const p=track.getPointAtLength(length*progress),a=track.getPointAtLength(Math.max(0,length*progress-1)),b=track.getPointAtLength(Math.min(length,length*progress+1));
 const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
 pigment.style.strokeDasharray=String(length);pigment.style.strokeDashoffset=String(length*(1-progress));
 brush.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle-90})`);
 const center=scrollY+innerHeight*.48;
 let active=-1;sections.forEach((s,i)=>{if(center>=s.offsetTop)active=i});
 marks.querySelectorAll('.atelier-journey-mark').forEach((m,i)=>m.classList.toggle('is-active',i===active));
 svg.classList.toggle('is-visible',!reduced);
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
measure();update();addEventListener('scroll',request,{passive:true});
addEventListener('resize',()=>{measure();request()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
})();