(()=>{'use strict';
const host=document.getElementById('caseMap');if(!host)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const systems={
 skillproof:{hub:2,nodes:[['Developer','ASSESSMENT ENTRY'],['GitHub OAuth','IDENTITY GATE'],['Repository context','EVIDENCE HUB'],['Question engine','ASSESSMENT CORE'],['HMAC badge','SIGNED RESULT']],edges:[[0,1,'AUTHORISE'],[1,2,'REPOSITORY SCOPE'],[2,3,'GROUNDED QUESTIONS'],[3,4,'ASSESSMENT RESULT'],[4,2,'SIGNED EVIDENCE']]},
 auditor:{hub:2,nodes:[['GitHub event','SOURCE'],['Webhook intake','INGESTION'],['FastAPI analysis','PROCESSING CORE'],['Repository signals','FINDINGS'],['Next.js review','HUMAN REVIEW']],edges:[[0,1,'DELIVERY'],[1,2,'EVENT PAYLOAD'],[2,3,'ANALYSIS'],[3,4,'REVIEW'],[4,0,'FEEDBACK']]},
 netsentinel:{hub:2,nodes:[['Lab topology','SIMULATED ENVIRONMENT'],['Network events','EVENT INPUT'],['Spring Boot API','CONTROL PLANE'],['Incident evidence','VALIDATION RECORD'],['React operator view','OPERATOR INTERFACE']],edges:[[0,1,'STATE CHANGE'],[1,2,'EVENT INTAKE'],[2,3,'EVIDENCE RECORD'],[3,4,'OPERATOR CONTEXT'],[4,0,'LAB FEEDBACK']]},
 dish:{hub:2,nodes:[['React client','PRESENTATION'],['Spring Security + JWT','AUTHENTICATION'],['Spring services / JPA','APPLICATION CORE'],['MySQL persistence','RELATIONAL DATA'],['Socket.IO updates','REAL-TIME CHANNEL']],edges:[[0,1,'REQUEST'],[1,2,'AUTHORISED CALL'],[2,3,'READ / WRITE'],[2,4,'EMIT UPDATE'],[4,0,'LIVE EVENT']]}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let active='';
function projectId(){const t=document.getElementById('caseTitle')?.textContent||'';return t==='Dish Management'?'dish':t==='NetSentinel'?'netsentinel':t==='GitHub Auditor'?'auditor':'skillproof'}
function paint(){
 const id=projectId(),spec=systems[id];if(!spec||host.querySelector('.graph-node'))return;
 const compact=host.clientWidth<680;
 const W=compact?620:920,H=compact?520:520,cx=W/2,cy=260;
 const nw=compact?156:190,nh=compact?72:82;
 const hub=spec.hub;
 const slots=compact?[
  {x:cx,y:90},{x:108,y:260},{x:cx,y:260},{x:512,y:260},{x:cx,y:430}
 ]:[
  {x:cx,y:91},{x:180,y:260},{x:cx,y:260},{x:740,y:260},{x:cx,y:429}
 ];
 // Put the selected system's actual central service at the hub, with the remaining nodes on an orbital circuit.
 const order=spec.nodes.map((_,i)=>i).filter(i=>i!==hub);
 const points=Array(5);points[hub]=slots[2];
 const orbitSlots=compact?[slots[0],slots[1],slots[3],slots[4]]:[slots[0],slots[1],slots[3],slots[4]];
 order.forEach((node,i)=>points[node]=orbitSlots[i]);
 const posEdge=(a,b,i)=>{
  const A=points[a],B=points[b],dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;
  const sx=A.x+ux*(nw*.39),sy=A.y+uy*(nh*.38),ex=B.x-ux*(nw*.39),ey=B.y-uy*(nh*.38);
  const bend=(i%2?1:-1)*(compact?24:38),mx=(sx+ex)/2-uy*bend,my=(sy+ey)/2+ux*bend;
  return {d:`M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,mx,my};
 };
 let out=[`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Interactive spatial architecture graph for ${esc(id)}" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <filter id="atlasShadow" x="-30%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#02070d" flood-opacity=".45"/></filter>
  <radialGradient id="atlasCore"><stop stop-color="#bca778" stop-opacity=".18"/><stop offset=".58" stop-color="#82909a" stop-opacity=".045"/><stop offset="1" stop-color="#82909a" stop-opacity="0"/></radialGradient>
  <linearGradient id="atlasRail" x1="0" x2="1"><stop stop-color="#81765f"/><stop offset="1" stop-color="#d0bd91"/></linearGradient>
 </defs>
 <circle cx="${cx}" cy="${cy}" r="${compact?215:235}" fill="url(#atlasCore)"/>
 <circle class="graph-orbit" cx="${cx}" cy="${cy}" r="${compact?214:232}"/>
 <circle class="graph-orbit" cx="${cx}" cy="${cy}" r="${compact?162:174}"/>
 <circle class="graph-orbit" cx="${cx}" cy="${cy}" r="${compact?108:118}"/>
 <text class="graph-hud" x="20" y="28">SYSTEM ATLAS  /  RELATIONSHIP VIEW</text>
 <text class="graph-hud" x="${W-20}" y="28" text-anchor="end">NODE 01—05</text>`];
 spec.edges.forEach(([a,b,label],i)=>{const p=posEdge(a,b,i);out.push(`<path class="graph-edge" d="${p.d}"/><text class="graph-edge-label" x="${p.mx}" y="${p.my-8}" text-anchor="middle">${esc(label)}</text>`)});
 // Fine radial ticks make the composition feel like an instrument, not a dashboard.
 for(let i=0;i<48;i++){const a=i*Math.PI/24,r1=compact?224:242,r2=r1+(i%4===0?8:3);out.push(`<path class="graph-tick" d="M${cx+Math.cos(a)*r1} ${cy+Math.sin(a)*r1}L${cx+Math.cos(a)*r2} ${cy+Math.sin(a)*r2}"/>`)}
 spec.nodes.forEach(([name,meta],i)=>{
  const p=points[i],x=p.x-nw/2,y=p.y-nh/2,core=i===hub;
  out.push(`<g class="flow-node graph-node ${core?'core-node':''} ${i===0?'selected':''}" data-node-index="${i}" role="button" tabindex="0" aria-label="Inspect ${esc(name)}" aria-pressed="${i===0?'true':'false'}">
   <rect class="node-body" x="${x}" y="${y}" width="${nw}" height="${nh}" rx="3" filter="url(#atlasShadow)"/>
   <path class="node-rail" d="M${x+12} ${y+12}V${y+nh-12}"/>
   <text class="node-number" x="${x+nw-12}" y="${y+17}" text-anchor="end">0${i+1}</text>
   <text class="node-title" x="${p.x}" y="${p.y-3}" text-anchor="middle">${esc(name.length>(compact?21:25)?name.slice(0,compact?20:24)+'…':name)}</text>
   <text class="node-meta" x="${p.x}" y="${p.y+16}" text-anchor="middle">${esc(meta)}</text>
   <circle class="graph-port" cx="${p.x}" cy="${p.y}" r="3"/>
  </g>`)
 });
 if(!reduced)spec.edges.forEach(([a,b],i)=>{const p=posEdge(a,b,i);out.push(`<circle class="graph-packet" r="3"><animateMotion dur="${3.2+i*.46}s" begin="${i*.31}s" repeatCount="indefinite" path="${p.d}"/></circle>`)});
 out.push(`<text class="graph-hud" x="20" y="${H-18}">SELECT COMPONENT TO INSPECT  ·  FOLLOW THE SIGNAL PATH</text></svg>`);
 host.innerHTML=out.join('');active=id;
}
const hostObserver=new MutationObserver(()=>{if(!host.querySelector('.graph-node')){active='';paint()}});
hostObserver.observe(host,{childList:true});
const sizeObserver=new ResizeObserver(()=>{const compact=host.clientWidth<680,svg=host.querySelector('svg');if(svg){const expected=compact?'0 0 620 520':'0 0 920 520';if(svg.getAttribute('viewBox')!==expected){host.innerHTML='';active='';paint()}}});
sizeObserver.observe(host);
const title=document.getElementById('caseTitle');
if(title)new MutationObserver(()=>{active='';host.innerHTML='';paint()}).observe(title,{childList:true,characterData:true,subtree:true});
window.renderPremiumCaseAtlas=()=>{active='';host.innerHTML='';paint()};
if(host.children.length)paint();
})();