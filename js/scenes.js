/* Six subjects, modelled as signed distance fields and ray-marched once into a
 * small reference image. Alpha stores a material id, which the painter uses to
 * pick a brush and to keep strokes from crossing edges. */
'use strict';
const SCENE_VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const SCENE_FS = `#version 300 es
precision highp float;
uniform int uScene; uniform vec2 uRes; out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdCyl(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdCone(vec3 p,float h,float r1,float r2){vec2 q=vec2(length(p.xz),p.y);vec2 k1=vec2(r2,h),k2=vec2(r2-r1,2.*h);
 vec2 ca=vec2(q.x-min(q.x,q.y<0.?r1:r2),abs(q.y)-h);vec2 cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.);
 float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
#define U(d,id) { float t=(d); if(t<r.x) r=vec2(t,id); }

/* material ids: 1 ground/sea 2 rock/stone 3 pale object 4 red 5 blue 6 ochre light 7 dark 8 green 9 paper */
vec2 lighthouse(vec3 p){vec2 r=vec2(1e3,0);
 U(p.y,1.)
 vec3 q=p-vec3(0,.05,0);
 float rock=min(length(q/vec3(1.5,.62,1.1))-1.,length((q-vec3(1.15,-.05,.35))/vec3(.75,.38,.7))-1.);
 rock=min(rock,length((q-vec3(-1.2,-.08,.5))/vec3(.7,.34,.6))-1.)*.5;
 rock+=(fbm(p.xz*4.+p.y*3.)-.5)*.2;
 U(rock*.8,2.)
 float y=p.y-1.95;
 U(sdCone(p-vec3(0,1.95,0),1.4,.54,.33), mod(floor((y+1.4)/.56),2.)<.5?3.:4.)
 U(sdCyl(p-vec3(0,3.4,0),.06,.52),7.)
 U(sdCyl(p-vec3(0,3.68,0),.22,.27),6.)
 for(int i=0;i<8;i++){float a=float(i)*.7854;U(sdCyl(p-vec3(cos(a)*.48,3.56,sin(a)*.48),.12,.018),7.)}
 U(sdCone(p-vec3(0,4.08,0),.2,.38,.02),4.)
 U(length(p-vec3(0,4.34,0))-.07,7.)
 U(sdBox(p-vec3(.82,.82,.28),vec3(.34,.24,.3),.02),3.)
 U(sdCone(p-vec3(.82,1.2,.28),.15,.47,.02),4.)
 U(sdBox(p-vec3(0,.92,.52),vec3(.1,.2,.05),.04),7.)
 U(sdBox(p-vec3(0,2.15,.42),vec3(.06,.1,.05),.03),7.)
 return r;}

vec2 lens(vec3 p){vec2 r=vec2(1e3,0);
 U(p.y,7.)
 U(sdBox(p-vec3(-.15,.03,0),vec3(1.55,.03,1.95),.01),9.)
 U(sdBox(p-vec3(.2,.015,.15),vec3(1.55,.014,1.95),.01),3.)
 vec3 c=p-vec3(.25,.55,.1);
 float ring=length(vec2(length(c.xz)-1.02,c.y))-.11; U(ring,6.)
 U(sdCap(p,vec3(.98,.55,.83),vec3(1.25,.5,1.1),.1),6.)
 U(sdCap(p,vec3(1.22,.5,1.07),vec3(2.1,.3,1.95),.17),4.)
 return r;}

vec2 gate(vec3 p){vec2 r=vec2(1e3,0);
 U(p.y,1.)
 for(int s=-1;s<=1;s+=2){float x=float(s)*1.35;
  U(sdBox(p-vec3(x,1.15,-.4),vec3(.3,1.15,.3),.05)+(fbm(p.xy*7.)-.5)*.03,2.)
  U(sdBox(p-vec3(x,.12,-.4),vec3(.42,.12,.42),.04),3.)}
 vec3 a=p-vec3(0,2.3,-.4);
 float arch=max(max(abs(length(a.xy)-1.35)-.3,abs(a.z)-.3),-a.y); U(arch+(fbm(p.xy*7.)-.5)*.03,2.)
 U(sdCap(p,vec3(-1.05,1.0,-.1),vec3(1.05,1.0,-.1),.09),4.)
 U(length(p-vec3(0,3.95,-.4))-.2,6.)
 U(length(p-vec3(-1.35,.34,1.35))-.34,5.)
 U(length(p-vec3(-.68,.34,1.8))-.34,8.)
 U(length(p-vec3(.1,.34,1.98))-.34,6.)
 U(length(p-vec3(.86,.34,1.75))-.34,4.)
 U(length(p-vec3(1.45,.34,1.25))-.34,3.)
 return r;}

vec2 commits(vec3 p){vec2 r=vec2(1e3,0);
 U(p.y,1.)
 U(sdCyl(p-vec3(0,.16,0),.16,1.5),2.)
 U(sdCap(p,vec3(-.35,.3,0),vec3(-.35,4.1,0),.07),7.)
 U(sdCap(p,vec3(-.35,.9,0),vec3(.7,1.5,.2),.06),7.)
 U(sdCap(p,vec3(.7,1.5,.2),vec3(.7,2.9,.2),.06),7.)
 U(sdCap(p,vec3(.7,2.9,.2),vec3(-.35,3.5,0),.06),7.)
 for(int i=0;i<4;i++)U(length(p-vec3(-.35,.7+float(i)*1.05,0))-.25,5.)
 U(length(p-vec3(.7,1.55,.2))-.21,8.)
 /* the burst: many commits crammed into a short stretch */
 for(int i=0;i<6;i++){float f=float(i);U(length(p-vec3(.7+.07*sin(f*2.4),1.95+f*.17,.2+.1*cos(f*1.9)))-.15,4.)}
 U(length(p-vec3(-.35,4.2,0))-.2,6.)
 return r;}

vec2 network(vec3 p){vec2 r=vec2(1e3,0);
 U(p.y,1.)
 vec3 n[6]=vec3[6](vec3(-1.9,.6,.3),vec3(-.6,.6,-1.3),vec3(-.4,.6,1.3),vec3(1.0,.6,-1.0),vec3(1.1,.6,1.1),vec3(2.1,.6,0));
 for(int i=0;i<6;i++){vec3 q=p-n[i];
  U(sdBox(q,vec3(.36,.19,.36),.08),i==3?3.:5.)
  U(sdCyl(p-vec3(n[i].x,.2,n[i].z),.22,.1),2.)
  U(length(q-vec3(.18,.22,.18))-.07,i==3?4.:8.)}
 ivec2 e[7]=ivec2[7](ivec2(0,1),ivec2(0,2),ivec2(1,3),ivec2(2,4),ivec2(3,5),ivec2(4,5),ivec2(1,2));
 for(int i=0;i<7;i++){vec3 a=n[e[i].x],b=n[e[i].y];
  if(i==2){U(sdCap(p,a,mix(a,b,.36),.055),4.) U(sdCap(p,mix(a,b,.66),b,.055),4.)
   U(length(p-mix(a,b,.51)-vec3(0,.16,0))-.1,6.)}
  else U(sdCap(p,a,b,.055),6.)}
 return r;}

vec2 map(vec3 p){ if(uScene==1)return lens(p); if(uScene==2)return gate(p); if(uScene==3)return commits(p);
 if(uScene==4)return network(p); return lighthouse(p);}
vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);
 return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shadow(vec3 ro,vec3 rd){float s=1.,t=.05;for(int i=0;i<40;i++){float h=map(ro+rd*t).x;s=min(s,9.*h/t);t+=clamp(h,.03,.3);if(s<.01||t>8.)break;}return clamp(s,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<=4;i++){float h=.06*float(i);s+=(h-map(p+n*h).x)*w;w*=.6;}return clamp(1.-2.2*s,0.,1.);}

/* printed code lines on the page under the lens */
vec3 page(vec2 q){float row=floor(q.y*7.),f=fract(q.y*7.);float ind=floor(hash(vec2(row,3.))*3.)*.22;
 float x=q.x+1.3-ind;float len=.7+hash(vec2(row,7.))*1.6;
 float ink=step(.3,f)*step(f,.72)*step(0.,x)*step(x,len)*step(.12,fract(x*2.3+hash(vec2(row,1.))));
 vec3 c=mix(vec3(.93,.91,.85),mix(vec3(.14,.2,.55),vec3(.05,.4,.33),step(.6,hash(vec2(row,9.)))),ink);
 return mix(c,vec3(.8,.23,.15),ink*step(abs(row+1.),.5));}

void main(){
 vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;
 bool night=uScene==5;
 vec3 ro,ta; float fl=3.;
 if(uScene==1){ro=vec3(.3,6.2,4.3);ta=vec3(.25,0,.25);fl=3.1;}
 else if(uScene==2){ro=vec3(1.6,3.1,8.2);ta=vec3(0,1.75,0);fl=3.2;}
 else if(uScene==3){ro=vec3(1.3,3.0,8.4);ta=vec3(.1,2.15,0);fl=3.1;}
 else if(uScene==4){ro=vec3(2.2,6.4,7.6);ta=vec3(.1,.35,0);fl=3.3;}
 else {ro=vec3(.6,1.9,10.);ta=vec3(.1,2.15,0);fl=3.6;}
 vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
 vec3 rd=normalize(uv.x*u+uv.y*v+fl*w);
 vec3 L=normalize(night?vec3(.5,.55,.3):vec3(-.65,.6,.5));
 float t=0.,id=0.;
 for(int i=0;i<130;i++){vec2 h=map(ro+rd*t);if(h.x<.0012*t){id=h.y;break;}t+=h.x*.85;if(t>30.)break;}
 if(id==0. && rd.y<0. && (uScene==0||night)){t=-ro.y/rd.y;id=1.;}
 float hz=clamp(rd.y*3.+.25,0.,1.);
 vec3 sky=night?mix(vec3(.16,.22,.42),vec3(.03,.05,.14),hz):mix(vec3(.97,.73,.42),vec3(.16,.33,.66),pow(hz,.7));
 float cl=fbm(vec2(rd.x*5.,rd.y*17.));
 sky=mix(sky,night?vec3(.2,.27,.45):vec3(.99,.88,.74),smoothstep(.48,.75,cl)*(night?.45:.8));
 if(uScene>=1&&uScene<=4) sky=mix(vec3(.55,.62,.63),vec3(.13,.19,.36),clamp(uv.y*.6+.45,0.,1.))+(fbm(uv*2.5)-.5)*.12;
 vec3 col=sky; float mid=0.;
 if(id>0.){
  vec3 p=ro+rd*t; vec3 n=nor(p); mid=id;
  vec3 alb=vec3(.5);
  if(id==1.){ alb=(uScene==0||night)?vec3(.06,.27,.36):uScene==2?vec3(.45,.36,.27):uScene==3?vec3(.28,.34,.4):vec3(.2,.29,.33);
   if(uScene==0||night){n=normalize(vec3((fbm(p.xz*vec2(2.,6.))-.5)*.8,1.,(fbm(p.xz*vec2(3.,7.)+9.)-.5)*.8));}
   else alb*=.85+.3*fbm(p.xz*3.);}
  else if(id==2.) alb=vec3(.42,.34,.29)*(.7+.6*fbm(p.xy*5.+p.z*3.));
  else if(id==3.) alb=vec3(.93,.9,.82);
  else if(id==4.) alb=vec3(.8,.17,.1);
  else if(id==5.) alb=vec3(.14,.25,.68);
  else if(id==6.) alb=vec3(.93,.66,.16);
  else if(id==7.) alb=uScene==1?vec3(.2,.17,.2)*(.8+.5*fbm(p.xz*vec2(1.,12.))):vec3(.1,.11,.16);
  else if(id==8.) alb=vec3(.08,.52,.38);
  else if(id==9.) alb=page(p.xz);
  float sh=shadow(p+n*.01,L), dif=max(dot(n,L),0.)*sh, a=ao(p,n);
  vec3 key=night?vec3(.35,.45,.75):vec3(1.3,1.08,.82);
  col=alb*(dif*key+a*(night?vec3(.16,.19,.34):vec3(.34,.4,.55))*(.6+.4*n.y));
  col+=pow(max(dot(reflect(rd,n),L),0.),32.)*sh*(id==1.?.7:.35)*key;
  col+=pow(1.-max(dot(n,-rd),0.),4.)*.22*sky*a;
  if(id==6.&&(uScene==0||night)) col=vec3(1.,.85,.42)*(night?1.3:1.02);
  if(uScene==0||night) col=mix(col,sky,smoothstep(9.,28.,t));
 }
 if(uScene==1){ /* magnification: the glass shows the page larger */
  float k=(.55-ro.y)/rd.y; vec3 g=ro+rd*k; vec2 d=g.xz-vec2(.25,.1);
  if(length(d)<.93 && k<t+.05){col=page(vec2(.25,.1)+d*.5)*(.93+.1*smoothstep(.9,.2,length(d)));
   col+=smoothstep(.12,0.,abs(length(d-vec2(-.3,-.3))-.45))*.18; mid=9.;}
 }
 if(night){ /* lantern beam */
  vec3 c=vec3(0,3.68,0); vec2 s=vec2(dot(c-ro,u),dot(c-ro,v))/dot(c-ro,w)*fl; vec2 d=uv-s;
  float beam=exp(-abs(d.y-d.x*.12)*9./(.25+abs(d.x)))*smoothstep(1.4,0.,abs(d.x))*.65+exp(-length(d)*9.)*.7;
  col+=vec3(1.,.82,.42)*beam; if(beam>.3&&mid==0.)mid=6.;
 }
 col=pow(clamp(col,0.,1.),vec3(.88));
 o=vec4(col,mid/255.);
}`;
