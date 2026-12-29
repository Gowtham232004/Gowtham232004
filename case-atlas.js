
(()=>{'use strict';
const host=document.getElementById('caseMap');if(!host)return;
const specs={
 skillproof:{nodes:[['Developer','ENTRY / ACTOR'],['GitHub OAuth','IDENTITY GATE'],['Repository context','EVIDENCE LAYER'],['Question engine','ASSESSMENT'],['HMAC badge','SIGNED OUTPUT']],edges:[[0,1,'AUTHORISE'],[1,2,'REPOSITORY SCOPE'],[2,3,'GROUND QUESTIONS'],[3,4,'ASSESSMENT RESULT'],[2,4,'EVIDENCE']],center:3},
 auditor:{nodes:[['GitHub event','SOURCE'],['Webhook intake','INGESTION'],['FastAPI analysis','PROCESSING CORE'],['Repository signals','FINDINGS'],['Next.js review','HUMAN REVIEW']],edges:[[0,1,'DELIVERY'],[1,2,'EVENT PAYLOAD'],[2,3,'ANALYSIS'],[3,4,'REVIEW'],[1,4,'CONTEXT']],center:2},
 netsentinel:{nodes:[['Lab topology','SIMULATED ENVIRONMENT'],['Network events','EVENT INPUT'],['Spring Boot API','CONTROL PLANE'],['Incident evidence','VALIDATION RECORD'],['React operator view','OPERATOR INTERFACE']],edges:[[0,1,'STATE CHANGE'],[1,2,'EVENT INTAKE'],[2,3,'EVIDENCE RECORD'],[3,4,'OPERATOR CONTEXT'],[0,2,'TOPOLOGY CONTEXT']],center:2},
 dish:{nodes:[['React client','PRESENTATION'],['Spring Security + JWT','AUTHENTICATION'],['Spring services / JPA','APPLICATION CORE'],['MySQL persistence','RELATIONAL DATA'],['Socket.IO updates','REAL-TIME CHANNEL']],edges:[[0,1,'REQUEST'],[1,2,'AUTHORISED CALL'],[2,3,'READ / WRITE'],[2,4,'EMIT UPDATE'],[4,0,'LIVE EVENT']],center:2}
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let active='',selected=0,traceTimer=null,observer=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function getId(){const t=document.getElementById('caseTitle')?.textContent||'';return t==='Dish Management'?'dish':t==='NetSentinel'?'netsentinel':t==='GitHub Auditor'?'auditor':'skillproof'}
function render(){
 const id=getId();if(id===active)return;active=id;selected=0;
 const spec=specs[id],mobile=matchMedia('(max-width:620px)').matches;
 const W=mobile?360:920,H=mobile?520:520,nodeW=mobile?146:190,nodeH=mobile?70:82;
 const center=mobile?{x:180,y:260}:{x:460,y:260};
 const pos=mobile?[
  {x:180,y:95},{x:82,y:260},{x:278,y:260},{x:82,y:425},{x:278,y:425}
 ]:[
  {x:180,y:145},{x:180,y:375},{x:460,y:260},{x:740,y:145},{x:740,y:375}
 ];
 if(id==='skillproof'){pos[2]=mobile?{x:180,y:260}:{x:460,y:260};pos[3]=mobile?{x:82,y:425}:{x:740,y:145};pos[4]=mobile?{x:278,y:425}:{x:740,y:375};pos[1]=mobile?{x:82,y:260}:{x:180,y:375};pos[0]=mobile?{x:180,y:95}:{x:180,y:145}}
 const points=pos;
 const nodeRect=(p)=>({x:p.x-nodeW/2,y:p.y-nodeH/2});
 const edgePath=(a,b,i)=>{
  const A=points[a],B=points[b],dx=B.x-A.x,dy=B.y-A.y;
  const norm=Math.hypot(dx,dy)||1,ux=dx/norm,uy=dy/norm;
  const sx=A.x+ux*(mobile?nodeH/2:nodeW*.36),sy=A.y+uy*(mobile?nodeH/2:nodeH*.36);
  const ex=B.x-ux*(mobile?nodeH/2:nodeW*.36),ey=B.y-uy*(mobile?nodeH/2:nodeH*.36);
  const bend=(i%2?1:-1)*(mobile?28:42);
  const mx=(sx+ex)/2-uy*bend,my=(sy+ey)/2+ux*bend;
  return {d:`M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,mx,my};
 };
 let out=[`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Interactive architecture graph for ${esc(id)}" xmlns="http://www.w3.org/2000/svg">
 <defs><filter id="gShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#03080e" flood-opacity=".36"/></filter><radialGradient id="gAura"><stop stop-color="#c6ad77" stop-opacity=".13"/><stop offset="1" stop-color="#c6ad77" stop-opacity="0"/></radialGradient></defs>
 <circle cx="${center.x}" cy="${center.y}" r="${mobile?116:190}" fill="url(#gAura)"/>
 <circle class="graph-orbit" cx="${center.x}" cy="${center.y}" r="${mobile?120:190}"/>
 <circle class="graph-orbit" cx="${center.x}" cy="${center.y}" r="${mobile?94:154}"/>
 <text class="graph-hud" x="18" y="${mobile?40:42}">01 — 05 / COMPONENT RELATIONSHIPS</text>`];
 spec.edges.forEach(([a,b,label],i)=>{const p=edgePath(a,b,i);out.push(`<path class="graph-edge ${i>3?'secondary':''}" id="graphEdge${i}" d="${p.d}"/><text class="graph-edge-label" x="${p.mx}" y="${p.my-6}" text-anchor="middle">${esc(label)}</text>`)});
 spec.nodes.forEach(([name,meta],i)=>{
  const p=points[i],r=nodeRect(p),isCore=i===spec.center;
  out.push(`<g class="flow-node graph-node ${i===0?'selected':''}" data-node-index="${i}" role="button" tabindex="0" aria-label="Inspect ${esc(name)}" aria-pressed="${i===0?'true':'false'}">
  <rect class="node-body" x="${r.x}" y="${r.y}" width="${nodeW}" height="${nodeH}" rx="${mobile?10:12}" filter="url(#gShadow)"/>
  <rect class="node-rail" x="${r.x+12}" y="${r.y+13}" width="3" height="${nodeH-26}" rx="2"/>
  <text class="node-number" x="${r.x+nodeW-12}" y="${r.y+16}" text-anchor="end">0${i+1}</text>
  <text class="node-title" x="${p.x}" y="${p.y-3}" text-anchor="middle">${esc(name.length>(mobile?20:25)?name.slice(0,mobile?19:24)+'…':name)}</text>
  <text class="node-meta" x="${p.x}" y="${p.y+16}" text-anchor="middle">${esc(meta)}</text>
  <circle class="graph-port" cx="${p.x}" cy="${r.y+nodeH}" r="3"/>
  </g>`)
 });
 if(!reduced)spec.edges.forEach(([a,b],i)=>{const p=edgePath(a,b,i);out.push(`<circle class="graph-packet" r="3.1"><animateMotion dur="${3.6+i*.55}s" begin="${i*.42}s" repeatCount="indefinite" path="${p.d}"/></circle>`)});
 out.push(`<text class="graph-hud" x="18" y="${H-17}">SELECT A NODE TO INSPECT  ·  TRACE TO FOLLOW THE REQUEST PATH</text></svg>`);
 host.innerHTML=out.join('');
}
function selectNode(index){
 const title=document.getElementById('caseTitle')?.textContent||'';
 const key=title==='Dish Management'?'dish':title==='NetSentinel'?'netsentinel':title==='GitHub Auditor'?'auditor':'skillproof';
 const descriptions={
 skillproof:[
  ['Developer','Starts an assessment by choosing a repository and submitting answers.',['Candidate','Assessment entry']],
  ['GitHub OAuth','Provides the identity and authorisation boundary for repository access.',['OAuth','Access control']],
  ['Repository context','Supplies the selected code context used to ground assessment questions.',['Repository','Evidence']],
  ['Question engine','Creates repository-relevant questions and evaluates submitted answers.',['Question generation','Evaluation']],
  ['HMAC badge','Represents the verifiable result issued after assessment.',['HMAC','Badge']]
 ],
 auditor:[
  ['GitHub event','A repository event is the input that starts the analysis workflow.',['Webhook source','Event']],
  ['Webhook intake','Receives the webhook payload for backend processing.',['FastAPI','HTTP']],
  ['FastAPI analysis','Processes repository event context and derives analysis signals.',['Python','Analysis']],
  ['Repository signals','Holds the findings produced by the analysis stage.',['Findings','Signals']],
  ['Next.js review','Presents repository analysis for human inspection.',['Next.js','Review']]
 ],
 netsentinel:[
  ['Lab topology','Represents the controlled, simulated network environment.',['Kathará','FRR']],
  ['Network events','Represents events emitted by the lab environment.',['Lab events','Input']],
  ['Spring Boot API','Coordinates incident and evidence workflows for the operator interface.',['Spring Boot','API']],
  ['Incident evidence','Stores validation and incident evidence for review.',['Evidence','Validation']],
  ['React operator view','Presents system state and incident workflows to the operator.',['React','Operator UI']]
 ],
 dish:[
  ['React client','Presents the application workflow and sends requests to backend services.',['React','User interface','Client']],
  ['Spring Security + JWT','Protects authenticated application routes and identifies the request context.',['Spring Security','JWT','Authentication']],
  ['Spring services / JPA','Implements application workflows and coordinates relational persistence.',['Spring Boot','Services','JPA']],
  ['MySQL persistence','Stores relational application data accessed through JPA.',['MySQL','Relational data']],
  ['Socket.IO updates','Carries real-time communication between connected application clients.',['Socket.IO','Real-time']]
 ]};
 const d=descriptions[key][index];if(!d)return;
 document.getElementById('caseNodeCount').textContent='COMPONENT '+String(index+1).padStart(2,'0')+' / 05';
 document.getElementById('caseNodeTitle').textContent=d[0];
 document.getElementById('caseNodeDescription').textContent=d[1];
 document.getElementById('caseNodeTags').replaceChildren(...d[2].map(t=>{const e=document.createElement('span');e.textContent=t;return e}));
 host.querySelectorAll('.graph-node').forEach((el,i)=>{el.classList.toggle('selected',i===index);el.setAttribute('aria-pressed',String(i===index))});
 selected=index;
}
function stop(){if(traceTimer){clearInterval(traceTimer);traceTimer=null}const b=document.getElementById('caseRunFlow');if(b)b.innerHTML='TRACE FLOW <span aria-hidden="true">↗</span>'}
function startTrace(){if(traceTimer){stop();return}let i=0;const run=()=>{selectNode(i);i=(i+1)%5};run();const b=document.getElementById('caseRunFlow');b.textContent='STOP TRACE ■';if(!reduced)traceTimer=setInterval(run,1250)}
host.addEventListener('click',e=>{const n=e.target.closest('.graph-node');if(n){stop();selectNode(Number(n.dataset.nodeIndex))}});
host.addEventListener('keydown',e=>{const n=e.target.closest('.graph-node');if(!n)return;let i=Number(n.dataset.nodeIndex);if(e.key==='Enter'||e.key===' '){e.preventDefault();stop();selectNode(i)}else if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();const next=(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:4))%5;host.querySelector('[data-node-index="'+next+'"]')?.focus()}});
document.getElementById('caseRunFlow')?.addEventListener('click',startTrace);
const title=document.getElementById('caseTitle');if(title)new MutationObserver(()=>{stop();active='';render();selectNode(0)}).observe(title,{childList:true,characterData:true,subtree:true});
const dialog=document.getElementById('caseDialog');if(dialog)dialog.addEventListener('close',stop);
const ro=new ResizeObserver(()=>{const next=getId();active='';render();selectNode(selected)});ro.observe(host);
render();selectNode(0);
window.renderCaseAtlas=()=>{stop();active='';render();selectNode(0)};
})();
