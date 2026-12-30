/* Atelier scroll choreography: hand-drawn section reveals, not generic scroll fades. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections=[...document.querySelectorAll('main > section')].filter(s=>!s.classList.contains('hero'));
if(!sections.length)return;
const ns='http://www.w3.org/2000/svg';
sections.forEach((section,i)=>{
 const head=section.querySelector('.section-head,.contact-panel,.proofline');
 if(!head)return;
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('class','atelier-scroll-stroke');svg.setAttribute('viewBox','0 0 1000 80');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(ns,'path');
 const variants=[
  'M12 55 C170 10 280 76 430 38 S720 12 986 48',
  'M8 48 C170 70 290 5 470 42 S770 70 990 30',
  'M10 58 C210 22 340 68 510 34 S790 16 990 52'
 ];
 path.setAttribute('d',variants[i%variants.length]);path.setAttribute('pathLength','1');path.setAttribute('class','atelier-scroll-path');
 const tip=document.createElementNS(ns,'circle');tip.setAttribute('r','7');tip.setAttribute('class','atelier-scroll-tip');
 svg.append(path,tip);head.append(svg);
 if(reduce){path.style.strokeDashoffset='0';tip.style.display='none';return}
 const obs=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){
    path.classList.add('is-painted');tip.classList.add('is-moving');
    const length=path.getTotalLength();
    tip.animate([{opacity:0,offsetDistance:'0%'},{opacity:1,offsetDistance:'0%'},{opacity:1,offsetDistance:'100%'},{opacity:0,offsetDistance:'100%'}],{duration:1450,easing:'cubic-bezier(.22,.7,.2,1)',fill:'forwards'});
    tip.style.offsetPath='path("'+variants[i%variants.length]+'")';
    obs.unobserve(section);
   }
  });
 },{threshold:.22});
 obs.observe(section);
});
})();