
(()=>{'use strict';
const host=document.getElementById('caseMap');if(!host)return;
const projects={
 skillproof:{nodes:[['Developer','ASSESSMENT ENTRY','01'],['GitHub OAuth','IDENTITY + ACCESS','02'],['Repository context','CODE EVIDENCE','03'],['Question engine','ASSESSMENT LOGIC','04'],['HMAC badge','VERIFIABLE OUTPUT','05']],zones:[['ACTOR',18,70,150,270],['TRUST BOUNDARY',190,70,165,270],['ASSESSMENT CORE',378,70,330,270],['OUTPUT',730,70,150,270]],xy:[[90,180],[270,180],[485,125],[485,245],[800,180]],edges:[[0,1,'authorize'],[1,2,'select repo'],[2,3,'ground questions'],[3,4,'sign result'],[2,4,'evidence'] ]},
 auditor:{nodes:[['GitHub event','EVENT SOURCE','01'],['Webhook intake','HTTP RECEIVER','02'],['FastAPI analysis','PROCESSING','03'],['Repository signals','FINDINGS','04'],['Next.js review','HUMAN REVIEW','05']],zones:[['SOURCE',18,70,150,270],['INGESTION',190,70,165,270],['ANALYSIS',378,70,330,270],['REVIEW',730,70,150,270]],xy:[[90,180],[270,180],[485,125],[485,245],[800,180]],edges:[[0,1,'push event'],[1,2,'payload'],[2,3,'derive signals'],[3,4,'present findings'],[1,3,'repository context']]},
 netsentinel:{nodes:[['Lab topology','SIMULATED NETWORK','01'],['Network events','LAB SIGNALS','02'],['Spring Boot API','ORCHESTRATION','03'],['Incident evidence','VALIDATION RECORD','04'],['React operator view','HUMAN CONTROL','05']],zones:[['SIMULATION',18,70,165,270],['EVENT LAYER',205,70,160,270],['CONTROL PLANE',385,70,320,270],['OPERATOR',730,70,150,270]],xy:[[100,115],[100,245],[490,115],[490,245],[800,180]],edges:[[0,1,'topology state'],[1,2,'event intake'],[2,3,'record evidence'],[3,4,'operator context'],[0,2,'context'],[2,4,'status'] ]},
 dish:{nodes:[['React client','PRESENTATION','01'],['Spring Security + JWT','AUTHENTICATION','02'],['Spring services / JPA','APPLICATION LAYER','03'],['MySQL persistence','RELATIONAL DATA','04'],['Socket.IO updates','REAL-TIME CHANNEL','05']],zones:[['CLIENT',18,70,150,270],['SECURITY',190,70,165,270],['APPLICATION',378,70,330,270],['DATA + EVENTS',730,70,150,270]],xy:[[90,180],[270,180],[485,180],[800,115],[800,245]],edges:[[0,1,'request'],[1,2,'authorized call'],[2,3,'read / write'],[2,4,'emit update'],[4,0,'live event']] }
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let last='',busy=false;
function render(){
 const title=document.getElementById('caseTitle')?.textContent||'SkillProof';
 const id=title==='GitHub Auditor'?'auditor':title==='NetSentinel'?'netsentinel':title==='Dish Management'?'dish':'skillproof';
 if(id===last||busy)return;last=id;busy=true;
 const p=projects[id],mobile=matchMedia('(max-width:620px)').matches;
 const W=mobile?360:900,top=mobile?55:68,nodeW=mobile?290:156,nodeH=mobile?66:78;
 const xy=mobile?p.xy.map((v,i)=>[180,top+35+i*112]):p.xy;
 const H=mobile?top+xy.length*112+24:380;
 let out=[`<defs>
 <filter id="atlasShadow" x="-30%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#030914" flood-opacity=".42"/></filter>
 <linearGradient id="atlasLine" x1="0" x2="1"><stop stop-color="#8acfc3"/><stop offset=".5" stop-color="#ffd52f"/><stop offset="1" stop-color="#f47a38"/></linearGradient>
 <pattern id="atlasDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#b6cbe2" opacity=".18"/></pattern>
 </defs><rect width="${W}" height="${H}" fill="url(#atlasDots)" opacity=".55"/> `];
 if(!mobile){
  p.zones.forEach(([label,x,y,w,h])=>out.push(`<rect class="atlas-zone" x="${x}" y="${y}" width="${w}" height="${h}" rx="15"/><text class="atlas-zone-label" x="${x+12}" y="${y+19}">${esc(label)}</text>`));
  out.push('<circle class="atlas-orbit" cx="490" cy="190" r="155"/><circle class="atlas-orbit" cx="490" cy="190" r="125"/>');
 } else out.push('<text class="atlas-zone-label" x="16" y="22">SEQUENTIAL EXECUTION / MOBILE VIEW</text>');
 const centers=xy.map(([x,y])=>({x,y}));
 p.edges.forEach(([a,b,label],i)=>{
  const A=centers[a],B=centers[b];let d;
  if(mobile){const mid=(A.y+B.y)/2;d=`M ${A.x} ${A.y+nodeH/2} C ${A.x+54} ${mid}, ${B.x+54} ${mid}, ${B.x} ${B.y-nodeH/2}`}
  else {const dir=B.x>=A.x?1:-1;d=`M ${A.x+dir*nodeW/2} ${A.y} C ${A.x+dir*95} ${A.y}, ${B.x-dir*95} ${B.y}, ${B.x-dir*nodeW/2} ${B.y}`}
  out.push(`<path class="atlas-edge-glow" d="${d}"/><path class="atlas-edge" d="${d}" id="atlasEdge${i}"/><text class="atlas-edge-label" text-anchor="middle" x="${(A.x+B.x)/2}" y="${(A.y+B.y)/2-9}">${esc(label.toUpperCase())}</text>`);
 });
 p.nodes.forEach(([name,sub,num],i)=>{
  const [x,y]=xy[i],xx=x-nodeW/2,yy=y-nodeH/2;
  out.push(`<g class="flow-node atlas-node ${i===0?'selected':''}" data-node-index="${i}" role="button" tabindex="0" aria-label="Inspect ${esc(name)}" aria-pressed="${i===0?'true':'false'}">
   <rect class="node-shell" x="${xx}" y="${yy}" width="${nodeW}" height="${nodeH}" rx="11"/>
   <path class="node-accent" d="M ${xx+11} ${yy+12} h 25" stroke="${p.colors[i]}" stroke-width="4" stroke-linecap="round"/>
   <text class="atlas-index" x="${xx+nodeW-13}" y="${yy+18}" text-anchor="end">/${num}</text>
   <text class="atlas-title" x="${x}" y="${yy+36}" text-anchor="middle">${esc(name.length>(mobile?25:22)?name.slice(0,mobile?24:21)+'…':name)}</text>
   <text class="atlas-sub" x="${x}" y="${yy+53}" text-anchor="middle">${esc(sub)}</text>
   <circle class="atlas-port" cx="${xx+nodeW/2}" cy="${yy+nodeH}" r="3.5"/>
  </g>`);
 });
 if(!mobile)out.push('<text class="atlas-hud" x="22" y="354">TRACE MODE</text><text class="atlas-hud-value" x="22" y="368">COMPONENT INSPECTION</text><text class="atlas-hud" x="878" y="354" text-anchor="end">SYSTEM VIEW / 01</text><text class="atlas-hud-value" x="878" y="368" text-anchor="end">DRAG-FREE · SELECT A NODE</text>');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  p.edges.forEach(([a,b],i)=>{const A=centers[a],B=centers[b];let d=mobile?`M ${A.x} ${A.y+nodeH/2} L ${B.x} ${B.y-nodeH/2}`:`M ${A.x+(B.x>A.x?nodeW/2:-nodeW/2)} ${A.y} Q ${(A.x+B.x)/2} ${(A.y+B.y)/2-25} ${B.x-(B.x>A.x?nodeW/2:-nodeW/2)} ${B.y}`;out.push(`<circle class="atlas-packet" r="4" fill="#ffd52f"><animateMotion dur="${2.7+i*.37}s" begin="${i*.28}s" repeatCount="indefinite" path="${d}"/></circle>`)});
 }
 out.push('</svg>');
 host.innerHTML=out.join('');
 busy=false;
}
const obs=new MutationObserver(()=>{if(!busy)render()});
obs.observe(document.getElementById('caseTitle'),{childList:true,characterData:true,subtree:true});
new ResizeObserver(()=>{last='';render()}).observe(host);
render();
})();
