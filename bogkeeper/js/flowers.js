'use strict';
/* Bogkeeper: flower stalks. g = stalk growth, fl = opening, fade = petals dying back, pod = seed pod size (all 0..1). */

/* ring of petals around an axis. ang(t) = lean away from the axis along the petal */
function petalRing(M,P,A,n,len,w,ang,{rot=0,cup=0,wave=0,nu=8,nv=10,s=.99,wf=0,flip=false}={}){
  const Y=vnorm(A),X=vnorm(vcross(Math.abs(Y[1])>.9?[1,0,0]:[0,1,0],Y)),Z=vcross(X,Y);
  for(let i=0;i<n;i++){
    const a=rot+i/n*TAU,o=vadd(vscale(X,Math.cos(a)),Z,Math.sin(a)),sd=vadd(vscale(X,-Math.sin(a)),Z,Math.cos(a)),pts=[];let p=[...P];
    for(let j=0;j<=nv;j++){const t=j/nv,h=ang(t);pts.push([p,vadd(vscale(o,Math.cos(h)),Y,-Math.sin(h))]);const h2=ang(t+.5/nv);p=vadd(p,vadd(vscale(o,Math.sin(h2)),Y,Math.cos(h2)),len/nv)}
    M.sheet(nu,nv,(u,v,q)=>{const[c,N]=pts[Math.round(v*nv)],x=u*2-1,W=w(v)*len,y=cup*W*x*x+wave*W*x*x*Math.sin(v*9+i*2+x*2);const z=vadd(vadd(c,sd,x*W),N,-y);q.x=z[0];q.y=z[1];q.z=z[2];q.s=s-(1-v)*.5},{flip});
  }
}
const oval=(m,w,b=.18)=>t=>w*(b+(1-b)*smooth(0,m,t))*rnd(m*.85,t);
function stamens(Ms,Ma,P,A,n,len,spread,ar,R){
  const Y=vnorm(A),X=vnorm(vcross(Math.abs(Y[1])>.9?[1,0,0]:[0,1,0],Y)),Z=vcross(X,Y);
  for(let i=0;i<n;i++){const a=i*2.39996,e=spread*(.5+.5*Math.sqrt((i+.5)/n)),d=vnorm(vadd(vadd(vscale(X,Math.cos(a)*e),Z,Math.sin(a)*e),Y,1)),q=vadd(P,d,len*R.r(.85,1.1));Ms.rod([P,vadd(vmix(P,q,.5),Y,len*.06),q],len*.022,4,{});Ma.blob(q,[ar*.7,ar*1.2,ar*.7],{su:6,sv:5,dir:d})}
}
const arcPitch=(a,b,k=1)=>t=>lerp(a,b,Math.pow(t,k));

const SCAPE={
dionaea(o){
  const R=rng(o.seed),S=o.S,H=S*24*R.r(.85,1.1)*smooth(0,.8,o.g)+.3,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),Sp=new Mesher(),Pd=new Mesher();
  const F=curve(22,H,t=>1.50+.10*Math.sin(t*3)-(o.g<.35?(.35-o.g)*4*t*t:0),0,0),E=F[22];St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.19,.13,t),8,{});
  const n=6,fs=[];
  for(let i=0;i<n;i++){const a=i*2.4,pl=S*R.r(1.2,2.6)*smooth(.55,1,o.g)+.12,d=vnorm([Math.cos(a)*.8,.9,Math.sin(a)*.8]),c=[E.x,E.y,E.z],e=vadd(c,d,pl),fl=clamp(o.fl*n*.75-i*.55),fd=clamp(o.fade*1.6-i*.1);
    St.rod([c,vadd(vmix(c,e,.5),[0,-pl*.06,0]),e],S*.055,6,{});Sp.blob(vadd(e,d,S*.16),[S*.26,S*.34,S*.26],{su:10,sv:7,dir:d,s:.4});
    const b=vadd(e,d,S*.30);petalRing(Sp,b,d,5,S*.55,oval(.4,.34,.5),t=>lerp(.35,1.15,fl)-.2*t,{rot:a+.6,s:.4,nu:4,nv:5});
    if(fl>.03){petalRing(Pt,b,d,5,S*1.25*lerp(.45,1,fl)*(1-.35*fd),oval(.62,.36,.14),t=>lerp(.12,1.28,fl)*(1-fd*.75)+.18*t,{rot:a,cup:.18+fd*1.2,wave:.08});if(fl>.5&&fd<.7)stamens(St,An,b,d,15,S*.60,.75,S*.045,R)}
    if(o.pod>.05)Pd.blob(vadd(b,d,S*.12),[S*.34*o.pod,S*.30*o.pod,S*.34*o.pod],{su:12,sv:8,dir:d});fs.push({p:b,d,fl:fl>.5&&fd<.5})}
  return fin([['stalkG',St],['stalkG',Sp],['ptDio',Pt,1],['anth',An],['pod',Pd]],[E.x,E.y+S,E.z],S*3.2,fs);
},
capensis:o=>cyme(o,{H:22,n:16,pl:1.0,w:.46,pm:'ptPink',r:.085,st:'stalkG',gap:.42}),
spatulata:o=>cyme(o,{H:13,n:9,pl:.48,w:.42,pm:'ptSpa',r:.05,st:'stalkR',gap:.30}),
ping(o){
  const V=o.v||{},Lo=new Mesher(),R=rng(o.seed),S=o.S,H=S*15*R.r(.85,1.1)*smooth(0,.85,o.g)+.2,St=new Mesher(),Pt=new Mesher(),F=curve(26,H,t=>1.36-.95*smooth(.55,1,t)*1.2,R.r(-.2,.2),0),E=F[26];
  St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.10,.06,t),7,{});const d=[E.T[0],E.T[1]-.35,E.T[2]],q=vnorm(d),b=[E.x,E.y,E.z],fl=o.fl,fd=o.fade,sc=S*1.7*lerp(.3,1,fl)*(1-.3*fd);
  St.blob(vadd(b,q,S*.08),[S*.16,S*.2,S*.16],{dir:q});
  if(fl>.02){const c=vadd(b,q,S*.45),up=vnorm(vsub([0,1,0],vscale(q,q[1]))),sd=vcross(q,up);Pt.rod([b,vadd(b,q,S*.25),c],t=>S*lerp(.10,.17,t),8,{uv:[.4,0,.6,.1]});
    const pet=(ang,l,w,Pt1=Pt)=>{const o2=vadd(vscale(up,Math.cos(ang)),sd,Math.sin(ang)),s2=vcross(q,o2);Pt1.sheet(8,12,(u,v,z)=>{const x=u*2-1,W=oval(.62,w,.30)(v)*l,r=l*v,bend=.30*l*v*(1-v)*2-.14*l*v*v+fd*l*v*.5;const p=vadd(vadd(vadd(c,o2,r*(1-fd*.3)),s2,x*W),q,bend-.12*W*x*x);z.x=p[0];z.y=p[1];z.z=p[2];z.s=.5+.5*v})};
    pet(.34,sc*.72,.36);pet(-.34,sc*.72,.36);pet(1.95,sc*.95,.36);pet(-1.95,sc*.95,.36);pet(PI,sc*1.12,.34*(V.lw||1),V.low?Lo:Pt);
    const bk=vscale(q,-1);Pt.rod([c,vadd(c,[bk[0]*.5,-.5,bk[2]*.5],S*.55),vadd(c,[bk[0]*.5,-1,bk[2]*.5],S*1.25)],t=>S*.07*(1-t*.75),6,{uv:[.4,.5,.6,.9],s0:.6,s1:1})}
  const Pd=new Mesher();if(o.pod>.05)Pd.blob(b,[S*.22*o.pod,S*.26*o.pod,S*.22*o.pod],{su:10,sv:8});
  return fin([['stalkR',St],['ptPing',Pt,1],['ptPingL',Lo,1],['pod',Pd]],b,S*2.4,[{p:b,d:q,fl:fl>.6&&fd<.5}]);
},
flava:o=>umbrella(o,UMBC.flava),
leucophylla:o=>umbrella(o,UMBC.leucophylla),
purpurea:o=>umbrella(o,UMBC.purpurea),
darlingtonia(o){
  const R=rng(o.seed),S=o.S,H=S*42*smooth(0,.85,o.g)+.3,St=new Mesher(),Sp=new Mesher(),Pt=new Mesher(),Ov=new Mesher(),F=curve(130,H,t=>1.53-3.0*smooth(.885,1,t)*smooth(.3,.6,o.g),0,0),E=F[130],d=vnorm(E.T),b=[E.x,E.y,E.z],fl=o.fl,fd=o.fade;
  St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.24,.15,t),8,{});for(const t of[.3,.5,.68,.85]){const f=frameAt(F,t);petalRing(Sp,[f.x,f.y,f.z],f.T,1,S*2.2,oval(.4,.16,.6),()=>.25,{rot:t*20,nu:5,nv:6})}
  petalRing(Sp,b,d,5,S*4.4*lerp(.45,1,fl),oval(.45,.155,.45),t=>lerp(.10,.55,fl)+.25*Math.sin(t*3)-.35*t,{cup:.2});if(fl>.02)petalRing(Pt,b,d,5,S*2.9*lerp(.5,1,fl),t=>.23*Math.sin(PI*clamp(.14+t*.80))*(1-.35*gauss(.72,.09,t)),t=>lerp(.15,.42,fl)-.85*t+fd*.3,{rot:TAU/10,cup:.5});
  Ov.blob(vadd(b,d,S*1.2),[S*.55,S*.75,S*.55],{su:12,sv:9,dir:d,f:(u,v)=>1-.25*v});
  return fin([['stalkG',St],['sepDarl',Sp,1],['ptDarl',Pt,1],[o.pod>.1?'pod':'stalkG',Ov]],vadd(b,d,S*2),S*4.5,[{p:vadd(b,d,S*2.2),d,fl:fl>.5&&fd<.5}]);
},
ventrata(o){                                                           // a long spike of small flowers, male or female, never both
  const R=rng(o.seed),S=o.S,H=S*30*smooth(0,.9,o.g)+.3,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),Pd=new Mesher(),F=curve(30,H,t=>1.42+.12*Math.sin(t*4),R.r(-.3,.3),0),fs=[];St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.22,.07,t),7,{});
  const n=46;for(let i=0;i<n;i++){const t=.36+.62*i/n,f=frameAt(F,t),a=i*2.4,d=vnorm([Math.cos(a),.35,Math.sin(a)]),c=[f.x,f.y,f.z],fl=clamp(o.fl*2.2-(i/n)*1.2),l=S*(1.15-.5*i/n)*smooth(.5,1,o.g),e=vadd(c,d,l);St.rod([c,e],S*.032,4,{});
    if(fl>.05)petalRing(Pt,e,d,4,S*.42*fl,oval(.5,.40,.4),()=>1.35+.4*o.fade,{rot:a,nu:4,nv:4});else Pt.blob(e,S*.11,{su:6,sv:5,dir:d});
    if(o.male!==false){An.rod([e,vadd(e,d,S*.28*fl+.01)],S*.035,4,{});An.blob(vadd(e,d,S*.32*fl),S*.085*(.4+.6*fl),{su:6,sv:5})}else Pd.blob(vadd(e,d,S*.14),[S*(.10+.10*o.pod),S*(.18+.5*o.pod),S*(.10+.10*o.pod)],{su:7,sv:6,dir:d});
    if(i%6===2)fs.push({p:e,d,fl:fl>.6&&o.fade<.5})}
  const E=frameAt(F,.68);return fin([['stalkG',St],['ptNep',Pt,1],['anth',An],['pod',Pd]],[E.x,E.y,E.z],S*8,fs);
},
cephalotus(o){
  const R=rng(o.seed),S=o.S,H=S*34*smooth(0,.9,o.g)+.3,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),F=curve(26,H,t=>1.5+.08*Math.sin(t*5),0,0),fs=[];St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.15,.07,t),7,{});
  for(let i=0;i<14;i++){const t=.70+.29*i/14,f=frameAt(F,t),a=i*2.4,d=vnorm([Math.cos(a),.7,Math.sin(a)]),c=[f.x,f.y,f.z],e=vadd(c,d,S*.8*smooth(.6,1,o.g)+.05),fl=clamp(o.fl*2-i/14);St.rod([c,e],S*.035,4,{});petalRing(Pt,e,d,6,S*.34,oval(.5,.34,.5),()=>lerp(.2,.95,fl),{rot:a,nu:4,nv:4});if(fl>.5)stamens(St,An,e,d,10,S*.28,.8,S*.035,R);if(i%4===1)fs.push({p:e,d,fl:fl>.6&&o.fade<.5})}
  const E=frameAt(F,.85);return fin([['stalkG',St],['ptDio',Pt,1],['anth',An]],[E.x,E.y,E.z],S*4.5,fs);
},
heliamphora(o){
  const R=rng(o.seed),S=o.S,H=S*24*smooth(0,.88,o.g)+.3,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),F=curve(30,H,t=>1.42-1.35*smooth(.62,1,t),0,0),fs=[];St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.17,.09,t),7,{});
  for(let i=0;i<3;i++){const f=frameAt(F,.70+.145*i),c=[f.x,f.y,f.z],sd=i%2?1:-1,e=vadd(c,[.25,-1.35*S*smooth(.6,1,o.g),sd*.5*S]),d=vnorm([.12,-1,sd*.12]),fl=clamp(o.fl*2-i*.5);St.rod([c,vadd(vmix(c,e,.4),[0,.35*S,sd*.12*S]),e],S*.055,6,{});petalRing(St,c,f.T,1,S*1.3,oval(.4,.28,.5),()=>.4,{rot:i*2,nu:5,nv:6});
    petalRing(Pt,e,d,4,S*2.9*lerp(.45,1,fl)*(1-.2*o.fade),oval(.42,.25,.35),t=>lerp(.10,.42,fl)+.35*t*fl-.1,{rot:i,cup:.25});if(fl>.4)stamens(St,An,e,d,12,S*1.0,.28,S*.07,R);fs.push({p:vadd(e,d,S),d,fl:fl>.5&&o.fade<.5})}
  const E=frameAt(F,.85);return fin([['stalkR',St],['ptHel',Pt,1],['anth',An]],[E.x,E.y-S,E.z],S*4.5,fs);
},
utricularia(o){                                                        // the little white rabbit
  const uw=(o.v&&o.v.uw)||1,ue=(o.v&&o.v.ue)||1,R=rng(o.seed),S=o.S,H=S*R.r(3.6,5.4)*smooth(0,.8,o.g)+.15,St=new Mesher(),Pt=new Mesher(),F=curve(16,H,t=>1.5+.22*Math.sin(t*3+o.seed%5),R.r(-.4,.4),0),E=F[16],e=[E.x,E.y,E.z],fl=o.fl,fd=o.fade,w=R.r(-.5,.5),fw=[Math.cos(w),-.12,Math.sin(w)],up=[0,1,0],sd=vnorm(vcross(fw,up)),k=S*.62*lerp(.25,1,fl)*(1-.35*fd);
  St.rod(F.map(f=>[f.x,f.y,f.z]),S*.028,5,{});St.blob(vadd(F[13]?[F[13].x,F[13].y,F[13].z]:e,[.03,0,0]),S*.05,{su:6,sv:5});
  if(fl>.03){const c=vadd(e,fw,k*.10);
    Pt.sheet(16,12,(u,v,z)=>{const a=(u*2-1)*1.75,r=k*(.08+.80*v)*(1+.04*Math.cos(a*5)*v),y=-Math.cos(a)*r*1.02-k*.10*v,x=Math.sin(a)*r*.86*uw,d=k*(.34*Math.sin(v*2.6)-.18*v*v-.20*(x/k)*(x/k));const p=vadd(vadd(vadd(c,up,y+k*.12),sd,x),fw,d);z.x=p[0];z.y=p[1];z.z=p[2];z.s=.4+.6*v});                           // face
    for(const s of[-1,1])Pt.sheet(6,10,(u,v,z)=>{const W=k*.155*Math.sin(PI*clamp(.13+v*.80)),x=u*2-1,l=k*1.02*ue*v,p=vadd(vadd(vadd(c,up,k*.08+l*.96),sd,s*(k*.10+l*.26)+x*W),fw,-k*.12*v*v+k*.05*x*x);z.x=p[0];z.y=p[1];z.z=p[2];z.s=.4+.6*v;z.r=.28*(1-Math.abs(x))*(1-v*.4)});                          // ears
    const g=[];for(let i=0;i<=10;i++){const t=i/10;g.push(vadd(vadd(c,up,-k*(.05+1.15*t)),fw,k*(-.12-.35*Math.sin(t*2.4)+.75*t*t)))}Pt.rod(g,t=>k*.085*(1-t*.8),6,{uv:[.4,.5,.6,.95],s0:.5,s1:1});                                                                                                                // curved spur
    Pt.blob(vadd(c,fw,k*.20),[k*.13,k*.09,k*.10],{su:8,sv:6,uv:[.4,.02,.6,.12],s:.5})}
  return fin([['stalkG',St],['ptUtr',Pt,1]],e,S*1.3,[{p:e,d:fw,fl:fl>.6&&fd<.5}]);
}
};
function fin(l,c,r,fs){return{parts:l.filter(x=>x[1].n).map(([m,M,p])=>part(m,M,p?{grp:'f'}:{})),anch:{trap:c,up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r,flowers:fs,ready:false}}}
/* sundew flower spike, curled like a shepherd's crook; one flower opens each morning */
function cyme(o,c){
  const R=rng(o.seed),S=o.S,H=S*c.H*R.r(.85,1.1)*smooth(0,.8,o.g)+.2,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),Pd=new Mesher(),Bd=new Mesher(),done=Math.floor(o.fl*c.n*.92+.001),fs=[];
  const un=clamp(done/c.n),F=curve(110,H,t=>1.48+.08*Math.sin(t*4)-smooth(.80+.12*un,1,t)*lerp(4.4,2.6,un)*smooth(.15,.5,o.g),0,0);St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*c.r*lerp(1.15,.6,t),7,{});
  for(let i=0;i<c.n;i++){const t=.70+.295*(i/(c.n-1)),f=frameAt(F,t),sd=i%2?1:-1,d=vnorm(vadd(vadd(f.N,f.B,sd*.55),f.T,.15)),b=[f.x,f.y,f.z],e=vadd(b,d,S*c.pl*.34),k=S*c.pl*lerp(1,.45,i/c.n);
    St.rod([b,e],S*c.r*.5,5,{});const act=i===done||i===done+1,old=i<done;
    Bd.blob(vadd(e,d,k*.18),[k*.17,k*.30,k*.17],{su:8,sv:6,dir:d,f:(u,v)=>1-.3*v});
    if(act&&o.fl>.04&&o.fade<.5){const op=i===done?1:.35,dd=vnorm(vadd(d,[0,.8,0]));petalRing(Pt,vadd(e,d,k*.35),dd,5,k*lerp(.5,1,op),oval(.66,c.w,.16),t2=>lerp(.2,1.18,op)-.1*t2,{rot:i,cup:.16,wave:.07});if(op>.8)stamens(St,An,vadd(e,d,k*.38),dd,5,k*.34,.7,k*.055,R);fs.push({p:e,d:dd,fl:op>.8})}
    if(old&&o.pod>0)Pd.blob(vadd(e,d,k*.22),[k*.22*o.pod,k*.40*o.pod,k*.22*o.pod],{su:8,sv:6,dir:d});}
  const E=frameAt(F,.86);return fin([[c.st,St],[c.st,Bd],[c.pm,Pt],['anth',An],['pod',Pd]],[E.x,E.y,E.z],S*c.H*.18,fs);
}
/* trumpet-pitcher flower: hangs upside down like an umbrella, petals dropping between its ribs */
const UMBC={flava:{H:48,pm:'ptYel',sm:'sepYel',um:'umbYel',st:'stalkG',pl:4.6},leucophylla:{H:44,pm:'ptMar',sm:'sepMar',um:'umbOr',st:'stalkR',pl:4.0},purpurea:{H:30,pm:'ptMar',sm:'sepMar',um:'umbYel',st:'stalkR',pl:3.6}};
function umbrella(o,c1){
  const c=o.v&&o.v.fw?{...c1,...o.v.fw}:c1;
  const R=rng(o.seed),S=o.S,H=S*c.H*R.r(.9,1.1)*smooth(0,.85,o.g)+.3,St=new Mesher(),Sp=new Mesher(),Pt=new Mesher(),Um=new Mesher(),An=new Mesher(),fl=o.fl,fd=o.fade,hk=smooth(.25,.6,o.g);
  const F=curve(140,H,t=>1.53-2.95*smooth(.885,1,t)*hk,0,0),E=F[140],d=vnorm(E.T),b=[E.x,E.y,E.z],k=S*c.pl*lerp(.40,1,smooth(.6,1,o.g));
  St.rod(F.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.30,.20,t),9,{});
  petalRing(Sp,b,d,5,k*.64,oval(.42,.42,.55),t=>lerp(.75,1.12,fl)-.45*t,{cup:.22});petalRing(Sp,vadd(b,d,-.06*k),d,3,k*.22,oval(.4,.5,.6),()=>1.0,{rot:.4,nu:5,nv:5});
  if(c.dbl){for(let j=0;j<8;j++){const q=j/7;petalRing(j%2?Sp:Pt,vadd(b,d,k*(.04+.05*j)),d,6,k*lerp(.60,.26,q)*lerp(.6,1,fl),oval(.45,.36,.5),t=>lerp(lerp(.5,1.05,fl),.25,q)-.5*t,{rot:j*.55,cup:.24,nu:6,nv:8})}return fin([[c.st,St],[c.sm,Sp],['sepDbl',Pt]],vadd(b,d,k*.3),k*1.15,[])}
  if(fl>.02&&fd<.96)petalRing(Pt,vadd(b,d,k*.05),d,5,k*lerp(.40,1,fl)*(1-.25*fd),t=>(.11+.21*smooth(.28,.72,t))*Math.sqrt(Math.max(0,1-Math.pow(smooth(.66,1.004,t),2.3)))+.01,t=>lerp(.8,1.35,fl)-1.75*smooth(.05,.50,t)+.28*t-fd*.25,{rot:TAU/10,cup:.20,wave:.05,nv:16});
  St.blob(vadd(b,d,k*.15),[k*.13*(1+o.pod*.8),k*.12*(1+o.pod*.8),k*.13*(1+o.pod*.8)],{su:12,sv:8,dir:d});
  if(fl>.15)for(let i=0;i<46;i++){const a=i*2.4,r=k*(.12+.07*R()),Y=d,X=vnorm(vcross([1,0,.2],Y)),Z=vcross(X,Y);An.blob(vadd(vadd(vadd(b,Y,k*(.07+.10*R())),X,Math.cos(a)*r),Z,Math.sin(a)*r),[k*.022,k*.034,k*.022],{su:5,sv:4,dir:Y})}
  const c0=vadd(b,d,k*.46),Y=d,X=vnorm(vcross([1,0,.2],Y)),Z=vcross(X,Y);St.rod([b,c0],k*.022,6,{});                                 // umbrella-shaped style
  Um.sheet(40,10,(u,v,q)=>{const a=u*TAU,st=.5+.5*Math.cos(a*5),R0=k*.43*(.80+.20*Math.pow(st,1.6)),r=R0*v,y=-k*.16*Math.pow(v,2.2)-k*.05*Math.pow(v,8)*st;const p=vadd(vadd(vadd(c0,X,Math.cos(a)*r),Z,Math.sin(a)*r),Y,y);q.x=p[0];q.y=p[1];q.z=p[2];q.u=(u*5)%1;q.s=.5},{wrap:false});
  return fin([[c.st,St],[c.sm,Sp],[c.pm,Pt,1],[c.um,Um],['anth',An]],vadd(b,d,k*.4),k*1.15,[{p:vadd(b,d,k*.3),d,fl:fl>.5&&fd<.5}]);
}
