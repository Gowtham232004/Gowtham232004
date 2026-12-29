(()=>{'use strict';
const host=document.getElementById('caseMap'),dialog=document.getElementById('caseDialog');
if(!host||!dialog)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const layouts={
 skillproof:{points:[[170,125],[745,125],[460,280],[170,430],[745,430]],edges:[[0,1,'IDENTITY'],[1,2,'REPOSITORY SCOPE'],[2,3,'ASSESSMENT CONTEXT'],[3,4,'SIGNED RESULT'],[4,2,'VERIFY']]},
 auditor:{points:[[155,145],[460,100],[765,145],[690,420],[230,420]],edges:[[0,1,'PUSH EVENT'],[1,2,'INGEST'],[2,3,'ANALYSIS'],[3,4,'FINDINGS'],[4,0,'REVIEW LOOP']]},
 netsentinel:{points:[[460,105],[160,280],[460,280],[760,280],[460,455]],edges:[[0,1,'TOPOLOGY STATE'],[1,2,'EVENT INTAKE'],[2,3,'EVIDENCE RECORD'],[3,4,'OPERATOR CONTEXT'],[4,0,'LAB FEEDBACK']]},
 dish:{points:[[170,280],[460,105],[750,280],[300,455],[620,455]],edges:[[0,1,'REQUEST'],[1,2,'AUTHORISED CALL'],[2,3,'PERSIST'],[2,4,'PUBLISH EVENT'],[4,0,'LIVE UPDATE']]}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let timer=0;
function current(){const t=document.getElementById('caseTitle')?.textContent||'';return t==='GitHub Auditor'?'auditor':t==='NetSentinel'?'netsentinel':t==='Dish Management'?'dish':'skillproof'}
function render(){
 if(!dialog.open||host.dataset.atelierAtlas===current())return;
 const id=current(),spec=layouts[id],mobile=host.clientWidth<620,sx=mobile?.78:1,sy=mobile?1.05:1,vbW=mobile?720:920,cx=460*sx;
 const pts=spec.points.map(p=>[p[0]*sx,p[1]*sy]);
 const old=[...host.querySelectorAll('.flow-node')];
 const nodes=old.map((g,i)=>({name:g.querySelector('.node-text,.node-title')?.textContent||'Component '+(i+1),meta:g.querySelector('.node-role,.node-meta')?.textContent||'SYSTEM COMPONENT'}));
 if(nodes.length!==5)return;
 const paths=spec.edges.map((edge,i)=>{
  const a=edge[0],b=edge[1],A=pts[a],B=pts[b],dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  const st=[A[0]+ux*88,A[1]+uy*42],en=[B[0]-ux*88,B[1]-uy*42],bend=(i%2?1:-1)*(mobile?30:46),mx=(st[0]+en[0])/2-uy*bend,my=(st[1]+en[1])/2+ux*bend;
  return {d:'M'+st[0]+' '+st[1]+' Q'+mx+' '+my+' '+en[0]+' '+en[1],mx:mx,my:my,label:edge[2]};
 });
 let out='<svg viewBox="0 0 '+vbW+' 560" role="group" aria-label="'+id+' exploded system anatomy" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><linearGradient id="plateTop" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#d6d1c4"/></linearGradient><linearGradient id="plateCore" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2947d7"/><stop offset="1" stop-color="#142779"/></linearGradient><filter id="plateShadow" x="-40%" y="-40%" width="190%" height="210%"><feGaussianBlur in="SourceAlpha" stdDeviation="8"/><feOffset dy="12"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
 '<rect width="'+vbW+'" height="560" fill="#e9e7df"/><g class="atlas-grid">';
 for(let i=0;i<20;i++)out+='<path d="M'+(i*50)+' 0V560"/>';
 for(let i=0;i<13;i++)out+='<path d="M0 '+(i*48)+'H'+vbW+'"/>';
 out+='</g><g class="atlas-rings"><ellipse cx="460" cy="280" rx="340" ry="210"/><ellipse cx="460" cy="280" rx="240" ry="150"/><ellipse cx="460" cy="280" rx="120" ry="75"/></g>'+
 '<text class="atlas-overline" x="24" y="30">SYSTEM ANATOMY / '+id.toUpperCase()+'</text><text class="atlas-overline" x="'+(vbW-24)+'" y="30" text-anchor="end">EXPLODED VIEW · 01—05</text>';
 paths.forEach((p,i)=>{out+='<path class="atlas-wire-shadow" d="'+p.d+'"/><path class="graph-edge atlas-wire" id="case-edge-'+i+'" d="'+p.d+'"/><text class="atlas-wire-label" x="'+p.mx+'" y="'+(p.my-11)+'" text-anchor="middle">'+esc(p.label)+'</text>';if(!reduced)out+='<circle class="atlas-packet" r="4"><animateMotion dur="'+(3.3+i*.47)+'s" begin="'+(i*.28)+'s" repeatCount="indefinite" path="'+p.d+'"/></circle>'});
 nodes.forEach((node,i)=>{
  const x=pts[i][0],y=pts[i][1],core=i===2,w=core?204:190,h=core?96:86,l=x-w/2,t=y-h/2,title=node.name.length>22?node.name.slice(0,21)+'…':node.name;
  const poly=(l+9)+','+t+' '+(l+w-9)+','+t+' '+(l+w)+','+(t+12)+' '+(l+w-9)+','+(t+h)+' '+(l+9)+','+(t+h)+' '+l+','+(t+h-12);
  out+='<g class="flow-node atlas-component '+(core?'atlas-core ':'')+(i===0?'selected':'')+'" data-node-index="'+i+'" role="button" tabindex="0" aria-label="Inspect '+esc(node.name)+'" aria-pressed="'+(i===0)+'">'+
   '<path class="atlas-extrusion" d="M'+(l+9)+' '+(t+13)+'L'+(l+w-9)+' '+(t+13)+'L'+(l+w)+' '+(t+25)+'L'+(l+w-9)+' '+(t+h+12)+'L'+(l+9)+' '+(t+h+12)+'L'+l+' '+(t+h)+'Z"/>'+
   '<polygon class="atlas-face" points="'+poly+'" filter="url(#plateShadow)"/>'+
   '<path class="atlas-inlay" d="M'+(l+15)+' '+(t+14)+'H'+(l+31)+'V'+(t+h-14)+'H'+(l+15)+'Z"/>'+
   '<path class="atlas-circuit" d="M'+(l+39)+' '+(t+22)+'H'+(l+57)+'L'+(l+66)+' '+(t+31)+'H'+(l+78)+'"/>'+
   '<circle class="atlas-port" cx="'+(l+w-18)+'" cy="'+(t+19)+'" r="3"/>'+
   '<text class="atlas-number" x="'+(l+40)+'" y="'+(t+25)+'">0'+(i+1)+'</text>'+
   '<text class="atlas-title" x="'+(x+4)+'" y="'+(y-2)+'" text-anchor="middle">'+esc(title)+'</text>'+
   '<text class="atlas-meta" x="'+(x+4)+'" y="'+(y+18)+'" text-anchor="middle">'+esc(node.meta.slice(0,24))+'</text>'+
   '<path class="atlas-underlight" d="M'+(l+24)+' '+(t+h-8)+'H'+(l+w-24)+'"/></g>';
 });
 out+='<g class="atlas-center-mark"><circle cx="'+cx+'" cy="280" r="8"/><circle cx="'+cx+'" cy="280" r="18"/><path d="M'+cx+' 246V260M'+cx+' 300V314M'+(cx-34)+' 280H'+(cx-18)+'M'+(cx+18)+' 280H'+(cx+34)+'"/></g><text class="atlas-foot" x="24" y="536">SELECT A MODULE · INSPECT ITS CONTRACT · TRACE THE SIGNAL</text></svg>';
 host.innerHTML=out;host.dataset.atelierAtlas=id;
}
const obs=new MutationObserver(()=>{if(dialog.open&&host.dataset.atelierAtlas!==current())requestAnimationFrame(render)});
obs.observe(host,{childList:true,subtree:true});
let lastCompact=null;const ro=new ResizeObserver(()=>{const compact=host.clientWidth<620;if(lastCompact===null){lastCompact=compact;return}if(compact!==lastCompact){lastCompact=compact;host.dataset.atelierAtlas='';clearTimeout(timer);timer=setTimeout(render,120)}});
ro.observe(host);
dialog.addEventListener('close',()=>{host.dataset.atelierAtlas=''});
new MutationObserver(()=>{if(dialog.open){host.dataset.atelierAtlas='';requestAnimationFrame(render)}}).observe(dialog,{attributes:true,attributeFilter:['open']});
})();