'use strict';
/* Bogkeeper: the pitcher plants. Ventrata first, then trumpets, cobra lily, Albany pitcher, sun pitcher, bladderwort. */

/* liquid surface inside a pitcher */
/* some pitchers grow at an odd angle: real ones lean, twist and flop. The same pitcher always does it */
/* a Nepenthes pitcher's life, by o.pg: a bud at the tendril tip (to .14), a thin flat pitcher that lengthens (to .5), it swells with air (.48 to .72),
   fluid is let in while the lid is still sealed (.66 on), the lid pops at POPEN, and it then grows to its final size (to 1) and colours up over weeks */
const POPEN=.82;
const oddPitch=o=>((o.seed*37)%101)/101<.21?.55+.35*((o.seed*53)%89)/89:0;
function fluidDisc(c,rx,rz,M=new Mesher()){
  return M.sheet(18,3,(u,v,o)=>{const a=u*TAU;o.x=c[0]+Math.cos(a)*rx*v;o.y=c[1]+.02*v*v;o.z=c[2]+Math.sin(a)*rz*v});
}
/* pitcher wall swept along a path. sg=+1: front looks to +N (trumpets), sg=-1: front looks to -N (Nepenthes, Cephalotus) */
function pitcherWall(M,F,rad,{sg=1,nu=40,nv=40,top=()=>1,squash=()=>1,off=()=>0,twist=()=>0,s0=0,s1=1,ao=null,v0=0}={}){
  const pos=(th,v)=>{
    const t=lerp(v0,top(th),v),f=frameAt(F,t),r=rad(t,th),h=th+twist(t),c=Math.cos(h)*sg,s=Math.sin(h)*sg*squash(t,th);
    return at(f,c*r+off(t)*r,s*r);};
  M.sheet(nu,nv,(u,v,o)=>{const p=pos(u*TAU,v);o.x=p[0];o.y=p[1];o.z=p[2];o.s=lerp(s0,s1,v);o.a=ao?ao(u,v):1;},{wrap:true});
  return pos;
}

/* ================= Nepenthes x ventrata ================= */
function nepLeafFrames(o){
  const R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0;
  const L=S*20*((o.v&&o.v.ll)||1)*R.r(.92,1.1)*(1+.12*o.leg)*(.04+.96*smooth(0,1,g)),yw=R.r(-.12,.12),arch=R.r(.75,1.05)*(1-.25*(1-g));
  const p0=o.pitch+.55*(1-smooth(0,.8,g));
  const F=curve(26,L,t=>p0-arch*t*1.05-dr*.9*t-.15*t*t,t=>yw*t,0);
  return{R,L,F,yw};
}
/* Out on the ground a leaf that comes down meets the soil and bends: it keeps its length and runs on along the ground. F: frames of a curve from its base out,
   gy: how high the ground is in the leaf's own frame, m: room kept above it, r: how tightly the leaf can bend, R: where the ground ends (a mossy stump), e: where the stump is */
function layOn(F,gy,m,r,e){
  const n=F.length-1;let hit=false;const D=[];for(let i=0;i<n;i++){const a=F[i],b=F[i+1];D.push([b.x-a.x,b.y-a.y,b.z-a.z])}
  for(let i=0;i<n;i++){const a=F[i],b=F[i+1],d=D[i],l=Math.hypot(...d),h=a.y-gy-m,hz=Math.hypot(d[0],d[2]);let s=l>1e-6?d[1]/l:0;if(e&&Math.hypot(a.x+e.lx,a.z+e.lz)>e.pr){b.x=a.x+d[0];b.y=a.y+d[1];b.z=a.z+d[2];continue}
    const lim=h<=0?Math.min(.5,-h/Math.max(l,.2)):-Math.min(1,Math.sqrt(2*h/r));if(s<lim){s=lim;hit=true}else if(!hit){continue}
    const c=Math.sqrt(Math.max(0,1-s*s)),ux=hz>1e-6?d[0]/hz:a.hx||1,uz=hz>1e-6?d[2]/hz:a.hz||0;b.hx=ux;b.hz=uz;b.x=a.x+ux*c*l;b.y=a.y+s*l;b.z=a.z+uz*c*l}
  if(!hit)return false;
  for(let i=0;i<=n;i++){const a=F[Math.max(0,i-1)],b=F[Math.min(n,i+1)],T=vnorm([b.x-a.x,b.y-a.y,b.z-a.z]),N=vnorm(vsub(F[i].N,vscale(T,vdot(F[i].N,T))));F[i].T=T;F[i].N=N;F[i].B=vdot(vcross(T,N),F[i].B)>0?vcross(T,N):vcross(N,T)}
  return true}
/* Pitchers must not sink into the soil or pass through the pot. Low pitchers rest on the soil like real ones do,
   and ones near the edge hang over the rim. e is the pot and soil, given in this leaf's own frame. */
function nepSettle(e,TF,E,k){
  const{H,V,S}=k,n=TF.length-1,Q=TF[n],tr=.16*S,R=(x,z)=>Math.hypot(x+e.lx,z+e.lz),pr=e.pr,sau=pr*1.35;
  const ground=(x,z)=>{const r=R(x,z);if(e.wild&&!e.hook)return e.fl;if(r<pr*.93)return e.fl;if(r<pr+.35)return e.ph;if(e.hook)return-1e4;if(r<sau+.3)return 2.7-e.oy;if(e.lift&&r<9.2)return-e.lift+.1-e.oy+(r<6.3?e.lift-.1:0);return(e.lift?-e.lift:0)+.1-e.oy};
  let lo=Q.y-tr,cx=Q.x,cz=Q.z,Rb=tr;
  if(k.has){const P=curve(30,H*1.14,t=>t<.2?lerp(-1.48,1.36,smooth(0,.2,t)):lerp(1.36,1.62,smooth(.2,.8,t)),k.yw,0,[Q.x,Q.y,Q.z]);lo=1e9;cx=cz=0;for(const f of P){lo=Math.min(lo,f.y);cx+=f.x/P.length;cz+=f.z/P.length}Rb=H*V.rb*Math.max(1,V.flare*.8);lo-=H*V.rb*.75}
  let rc=R(cx,cz);const ux=rc>1e-4?(cx+e.lx)/rc:1,uz=rc>1e-4?(cz+e.lz)/rc:0;let push=0,fl;
  if(e.wild&&!e.hook)fl=e.fl+.06;else if(rc+Rb*.45<pr*.93){fl=e.fl+.12;if(rc+Rb>pr*.9)push=Math.max(-rc,pr*.9-Rb-rc)}   // in the pot: it sits on the soil
  else{const out=(e.hook?pr+.5:Math.max(pr+.5,e.lift&&lo<-e.oy+2?9.3:0,lo<2.7-e.oy?sau+.4:0))+Rb;if(lo<e.ph+.1&&rc<out)push=out-rc;fl=ground(cx+ux*push,cz+uz*push)+.1}
  const dv=Math.max(0,fl-lo);k.on=dv;if(dv<=0&&!push)return;
  const dx=ux*push,dz=uz*push,sl=Math.min(dv*.35,S*3);
  for(let i=1;i<=n;i++){const t=i/n,w=t*t*(3-2*t),b=Math.sin(PI*t)*sl,f=TF[i];f.x+=dx*w-uz*b;f.z+=dz*w+ux*b;f.y+=dv*w}
  for(let i=1;i<n;i++){const f=TF[i],gy=ground(f.x,f.z)+tr;if(f.y<gy)f.y=gy}                                    // a tendril drapes over what is under it
}
const stemAt=(s,y)=>{if(y<=0)return[0,y,0];const a=s*2.399,l=.0042*y*y/(1+y/90),w=.075*y,d=Math.max(0,y-38);return[Math.cos(a)*l+Math.sin(y*.12+s%5)*w,y-.0028*d*d,Math.sin(a)*l+Math.cos(y*.10+s%3)*w*.9]};      // where the vine is at height y
/* a vine with no hole above it: before it reaches the roof it bends over and runs along under the glass, up the slope or along the house, the way
   growers tie them in. run = {top: how high above the soil it turns, d: which way it goes then, max: how far until it meets a wall} */
const vineTurn=(s,r)=>{const k=s*7919+Math.round(r.top*10);let t=vineTurn.m.get(k);if(t)return t;let y1=4;while(y1<190&&stemAt(s,y1)[1]<r.top-12)y1+=1;const B=stemAt(s,y1),A=stemAt(s,y1-2),T=vnorm(vsub(B,A));if(vineTurn.m.size>900)vineTurn.m.clear();t={y1,B,T};vineTurn.m.set(k,t);return t};vineTurn.m=new Map();
const BEND=15;
const soft=(x,a,b)=>{const k=3;if(x-a<k)x=a+k*Math.exp((x-a-k)/k);if(b-x<k)x=b-k*Math.exp((b-x-k)/k);return x};      // stays between two walls
const runAt=(s,y,r)=>{const p=runAt0(s,y,r);if(r.b){p[0]=soft(p[0],r.b[0],r.b[1]);p[2]=soft(p[2],r.b[2],r.b[3])}return p};
const runAt0=(s,y,r)=>{const t=vineTurn(s,r);if(y<=t.y1)return stemAt(s,y);const u=y-t.y1,Lb=BEND*1.8,P1=vadd(t.B,t.T,BEND);
  if(r.ring){const v=Math.min(u,r.max),a=Math.atan2(t.B[2],t.B[0])+v/r.ring,k=smooth(0,18,v),R=lerp(Math.hypot(t.B[0],t.B[2]),r.ring,k);return[Math.cos(a)*R,t.B[1]+Math.min(6,v*.4),Math.sin(a)*R]}   // in the cabinet there is only room to go round
  const P2=vadd(P1,r.d,BEND);if(u<Lb){const k=u/Lb,m=1-k;return[0,1,2].map(i=>m*m*t.B[i]+2*m*k*P1[i]+k*k*P2[i])}
  const v=Math.min(u-Lb,r.max),w=Math.sin(v*.07+s%7)*4*smooth(0,25,v),p=vadd(P2,r.d,v);p[0]+=w*Math.abs(r.d[2]);p[2]+=w*Math.abs(r.d[0]);p[1]-=1.5*Math.sin(v*.045);return p};
/* the longest a vine can get where it stands */
const vineMax=(s,cap,run)=>run?vineTurn(s,run).y1+(run.ring?0:BEND*1.8)+run.max:cap>0?cap+330:190;
/* a vine in a hanging basket that reaches the roof: it lines up under the hole above it, goes out through it, and climbs on up the glass outside.
   cap is how high the roof is above the soil, or 0 when there is no hole */
const vineAt=(s,y,cap,run)=>{if(run&&y>0)return runAt(s,y,run);const q=stemAt(s,cap>0?y:Math.min(y,190));if(!(cap>0)||y<=0)return q;const top=cap-9;let y1;y=Math.min(y,vineMax(s,cap));
  if(top<=38)y1=top;else{const D=1-4*.0028*(top-38);if(D<0)return q;y1=38+(1-Math.sqrt(D))/(2*.0028)}
  const b=Math.max(0,y1-26);if(y<=b)return q;if(y<=y1){const k=1-smooth(b,y1,y);return[q[0]*k,q[1],q[2]*k]}
  const u=y-y1;if(u<=11.5)return[0,top+u,0];
  const v=u-11.5,a=s*2.399,k=(GH.ridge-GH.eave)/(GH.z1-GH.z0),hz=v*.74,hx=v*.3*Math.cos(a)+Math.sin(v*.09+s%7)*3.5*smooth(0,20,v);return[hx,cap+2.6+k*hz,hz]};
BUILD.ventrata={
leaf(o){
  const V={h:1,rb:.178,waist:.60,flare:1.40,tf:.845,per:1,flute:0,lid:1,lidw:1,wing:0,lw:1,tub:0,fang:0,la:0,spur:1,...(o.v||{})};
  const g=o.g,S=o.S,{R,L,F,yw}=nepLeafFrames(o),un=1-smooth(.1,.75,g),W=S*2.45*V.lw*R.r(.92,1.08)*(1-.12*o.leg)*(.25+.75*smooth(.05,.95,g)),wild=o.env&&o.env.wild;
  if(wild)layOn(F,o.env.fl,.14+W*.16,S*9,o.env.hook?o.env:null);
  const M=new Mesher(),T=new Mesher(),prof=t=>(.20+.80*Math.pow(smooth(.0,.48,t),.9))*Math.pow(Math.max(0,1-Math.pow(smooth(.52,1.01,t),1.55)),.80)+.02;
  blade(M,F,t=>W*prof(t),{nu:14,fold:t=>.20+un*1.25,cup:t=>-.30+un*1.3,wave:.035,wf:2.2,seed:o.seed%89,ao:(u,v)=>.5+.5*smooth(0,.2,v)});
  M.rod(F.map(f=>at(f,-.07*S,0)),t=>S*lerp(.24,.10,t),7,{uv:[.47,0,.53,1],a:.85});
  // tendril: runs out of the leaf tip, hangs, then hooks up into the pitcher
  const E=F[F.length-1],pe=Math.atan2(E.T[1],Math.hypot(E.T[0],E.T[2])),pg=o.pg||0,psz=R.r(.90,1.08);
  const Hf=lerp(.07,.80,Math.pow(smooth(.04,.5,pg),1.1))+.08*smooth(.5,POPEN,pg)+.12*smooth(POPEN,1,pg);
  const H=S*13.5*V.h*psz*(1-.10*o.leg)*Hf,drop=S*R.r(3.2,6.4);
  const tl=(drop+S*13.5*V.h*psz*.92)*smooth(.35,1,g)*lerp(.42,1,smooth(0,.7,pg))+.2*S;
  const TF=curve(30,tl,t=>lerp(pe,-1.48,smooth(-.15,.42,t))+.10*Math.sin(t*7+R.n()*0),t=>yw+.18*Math.sin(t*4+o.seed%7),0,[E.x,E.y,E.z]);
  /* on the ground the tendril lies along the soil, and the pitcher stands on its own base and leans back a little */
  if(wild)layOn(TF,o.env.fl,S*.15,S*3.2,o.env.hook?o.env:null);const st={has:g>.55&&!o.nop,H,V,S,yw};if(o.env)nepSettle(o.env,TF,E,st);const lay=wild&&st.on>.05?(.10+.22*((o.seed*7%97)/97))*smooth(.05,1.2,st.on):0;
  T.rod(TF.map(f=>[f.x,f.y,f.z]),t=>S*lerp(.135,.115,t)*(1+.25*smooth(.9,1,t)),7,{s0:0,s1:1});
  const out={parts:[part('nepLeaf',M)]},A={leafTip:[E.x,E.y,E.z]};
  if(g>.55&&!o.nop){
    const Q=TF[TF.length-1],op=smooth(POPEN-.005,POPEN+.04,pg),per=smooth(POPEN-.02,1,pg),hk=.20;
    const bud=1-smooth(.05,.2,pg),fat=lerp(.30,1,smooth(.48,.72,pg)),flat=lerp(.42,1,smooth(.46,.70,pg));   // girth, and how flat it is side to side
    const od=oddPitch(o)+lay,P=curve(54,H*1.14,t=>t<hk?lerp(-1.48,1.36-od*.4,smooth(0,hk,t)):lerp(1.36-od*.4,1.62-od,smooth(hk,.8,t)),yw+(od>lay?(o.seed%2?.55:-.55):0),0,[Q.x,Q.y,Q.z]);
    {const ex=H*Math.max(0,V.rb-.178)*1.3;if(ex>0){const n=P.length-1,m=P[Math.round(n*hk)],dx=m.x-Q.x,dz=m.z-Q.z,d=Math.hypot(dx,dz)||1;P.forEach((f,i)=>{const e=ex*smooth(0,hk*1.1,i/n);f.x+=dx/d*e;f.z+=dz/d*e})}}   // a wider body needs a wider hook, or the tendril would run through it
    const tf=V.tf,rb=H*V.rb,r=t=>{                                       // bulb, waist, flare
      const b=S*.125+(rb-S*.125)*Math.pow(smooth(.015,.34,t),.62);
      const waist=lerp(1,V.waist,smooth(.39-V.tub*.2,.63,t)),fl=lerp(1,V.flare,smooth(.66,V.flute?.94:.89,t));
      const nr=b*waist*fl*fat*(t<.06?lerp(.8,1,t/.06):1);if(bud<=0)return nr;
      return lerp(nr,H*.27*Math.pow(Math.sin(PI*clamp(.03+t*.97)),.8)*(1-.35*smooth(.7,1,t)),bud)};   // the bud: a small pointed egg
    const back=th=>(1-Math.cos(th))/2,top=th=>tf+(1-tf)*Math.pow(back(th),2.2);
    const sq=(t)=>lerp(1,.40,Math.pow(smooth(tf,1.0,t),1.2));
    const B=new Mesher(),pos=pitcherWall(B,P,(t,th)=>r(t)*(1+.018*Math.exp(-Math.pow((Math.abs(Math.atan2(Math.sin(th),Math.cos(th)))-.345)/.05,2))),{sg:-1,nu:56,nv:56,top,squash:t=>sq(t)*flat,s0:0,s1:1,ao:(u,v)=>1});
    if(V.wing)for(const sd of[-1,1]){const ww=t=>H*.050*V.wing*Math.pow(Math.sin(PI*clamp(.06+t*.90)),.7)*Math.max(fat,.6),wp=(u,v)=>{const t=lerp(.12,top(0)*.97,v),f=frameAt(P,t),a=sd*(.345+.10*u),rr=r(t)*1.01+u*ww(v);return at(f,-Math.cos(a)*rr,-Math.sin(a)*rr*flat)};
      B.sheet(2,24,(u,v,q)=>{const p=wp(u,v);q.x=p[0];q.y=p[1];q.z=p[2];q.u=.06+.03*u;q.v=v;q.s=v;q.r=.75});
      for(let i=0;i<13;i++){const v=(i+.5+.3*R.n())/13,a=wp(1,clamp(v,.01,.99)),b=wp(0,clamp(v,.01,.99)),d=vsub(a,b);B.rod([a,vadd(vadd(a,d,.9),[0,-H*.004,0]),vadd(vadd(a,d,1.8),[0,-H*.018,0])],t=>H*.0042*(1-t*.8),4,{uv:[.05,.4,.08,.5],s0:v,s1:v,r:.6})}}
    const pr=[part('nepOut',B,{grp:'p'})];
    // ribbed collar around the mouth
    const C=new Mesher(),w0=S*.46*V.per*lerp(.12,1,per)*lerp(.35,1,smooth(.15,.8,Hf)),nt=V.flute?168:120,rim=th=>pos(th,1);
    C.sheet(nt,9,(u,v,q)=>{
      const th=u*TAU,p=rim(th),e=.02,ta=vnorm(vsub(rim(th+e),rim(th-e))),f=frameAt(P,top(th)),c=at({...f,x:0,y:0,z:0},-Math.cos(th),-Math.sin(th));
      let ra=vnorm(vsub(c,vscale(ta,vdot(c,ta)))),up=vcross(ta,ra);if(vdot(up,f.T)<0)up=vscale(up,-1);
      const bk=back(th),fu=V.flute?Math.pow(.5+.5*Math.sin(th*17+o.seed%7),2)*smooth(.45,1,v)*(.5+.5*Math.sin(th)*Math.sin(th)):0,w=w0*(1+.35*Math.pow(Math.sin(th),2)+.30*Math.pow(bk,6))*(1+.42*fu),a=lerp(-1.9,1.75,v);          // arch: dips inside, rolls outside
      const x=Math.sin(a)*w*.62+w*.10,y=Math.cos(a)*w*.42-w*.05,sc=v>.8?(v-.8)*5*w*.10*Math.sin(th*23+o.seed%9):0;
      const z=vadd(vadd(p,ra,x+sc),up,y);q.x=z[0];q.y=z[1];q.z=z[2];q.s=.97;q.a=v<.15?.6:1;},{wrap:true});
    pr.push(part('peri',C,{grp:'p',ripe:1}));
    // lid: a broad, gently domed oval on a short neck behind the mouth. Before the pitcher opens it sits exactly over the mouth.
    const D=new Mesher(),hb=rim(PI),fr=rim(0),hf=P[P.length-1],m1=rim(PI/2),m2=rim(PI*1.5),hx=fr[0]-hb[0],hz=fr[2]-hb[2],hd=Math.hypot(hx,hz)||1e-6;
    const sl=Math.atan2(fr[1]-hb[1],hd),ly=Math.atan2(hz,hx),Lm=Math.hypot(hd,fr[1]-hb[1]),Wm=Math.hypot(m1[0]-m2[0],m1[1]-m2[1],m1[2]-m2[2]),wb=w0*1.3;
    const la=lerp(sl+.03,o.lid===undefined?R.r(.30,.62)+(V.flute?.10:0)+V.la:o.lid,op),base=vadd(vadd(hb,hf.T,wb*.34),[-hx/hd,0,-hz/hd],wb*.18);
    const ax=[hx/Lm,(fr[1]-hb[1])/Lm,hz/Lm],sd=(d=>vnorm(vsub(d,vscale(ax,vdot(d,ax)))))(vsub(m1,m2)),MW=new Array(17).fill(0);   // the mouth's outline, back to front
    for(let i=0;i<128;i++){const q=vsub(rim(i/128*TAU),hb),j=Math.round(clamp(vdot(q,ax)/Lm)*16);MW[j]=Math.max(MW[j],Math.abs(vdot(q,sd)))}for(let j=1;j<16;j++)if(!MW[j])MW[j]=(MW[j-1]+(MW[j+1]||MW[j-1]))/2;
    const mw=x=>{const f=clamp(x)*16,i=Math.min(15,Math.floor(f));return lerp(MW[i],MW[i+1],f-i)},lk=.45+.55*V.lid,LL=lerp(Lm*1.02+wb*.3,Lm*.92*lk,op),ks=lerp(1,(.4+.6*V.lidw)*Math.sqrt(lk),op);
    const LF=curve(16,LL,t=>la+.42*(1-smooth(0,.2,t))*op-.16*t*op,ly,0,base);
    blade(D,LF,t=>{const x=t*LL/(Lm*lerp(1,.92*lk,op)),m=mw(x)*1.05+wb*.12*(1-op),rd=Wm*.5*Math.pow(Math.max(0,Math.sin(PI*Math.pow(.05+.95*clamp(x),.82))),.5);return ks*lerp(m,lerp(m,rd,.45),op)},{nu:12,fold:-.04-.02*(1-op),cup:lerp(-.22,-.40,op),wave:.025*op,wf:1.2,s0:.97,s1:1,uv:[.2,.45,.8,.95]});
    D.rod([vadd(base,hf.T,-wb*.5),base,at(LF[1],0,0)],H*.02,6,{uv:[.4,.5,.6,.6],s0:.97,s1:.97});
    if(V.fang&&op>.3){const Fg=new Mesher(),mb0=vmix(rim(0),hb,.7);for(const k of[-1,1]){const p0=vadd(vadd(hb,sd,k*H*.085),hf.T,H*.02),p2=vadd(vadd(vmix(p0,mb0,.6),hf.T,-H*.16*V.fang*smooth(.3,.9,op)),sd,k*H*.012),p1=vadd(vadd(vmix(p0,p2,.45),hf.T,H*.03),sd,k*H*.02);   // two fangs under the lid (N. bicalcarata)
      Fg.rod([p0,p1,p2],t=>H*.03*Math.pow(1-t,.75)+.03*S,6,{s0:.98,s1:1})}pr.push(part('peri',Fg,{grp:'p'}))}
    /* the spur: every Nepenthes pitcher has this little spine on its back, where the lid joins. It is the true tip of the leaf, and it is there
       before the pitcher opens. It grows from the back of the lid's neck, above the peristome (so it never pokes through it), points backwards and curves up */
    {const bk=[-hx/hd,0,-hz/hd],sl0=(H*.085+S*.42)*V.spur*lerp(.35,1,smooth(.2,.7,pg)),u=vnorm(vadd(hf.T,[0,.6,0])),j=(o.seed%13)/13-.5,s0=vadd(vadd(base,hf.T,wb*.14),bk,H*.012),P3=[];
      for(let i=0;i<=8;i++){const t=i/8;P3.push(vadd(vadd(vadd(s0,bk,sl0*(.86*t-.10*t*t)),u,sl0*(.06*t+.52*t*t)),sd,sl0*.22*j*t*t))}
      D.rod(P3,t=>(H*.0092+S*.024)*(1-.88*Math.pow(t,.8)),7,{uv:[.4,.2,.6,.6],s0:.96,s1:1})}
    pr.push(part('nepLid',D,{grp:'p'}));
    out.parts.push(...pr);
    const lv=lerp(.30,.46,clamp(o.fill===undefined?.5:o.fill)),ff=frameAt(P,lv);
    if(op>.5&&(o.fill===undefined||o.fill>.02))out.fluid=fluidDisc([ff.x,ff.y,ff.z],r(lv)*.93,r(lv)*.93).build();
    const m=rim(0),mb=rim(PI),mc=vmix(m,mb,.45);
    Object.assign(A,{trap:mc,body:(f=>[f.x,f.y,f.z])(frameAt(P,.45)),up:hf.T,fwd:vscale(hf.N,-1),side:hf.B,r:H*.55,H,open:op>.6,ready:op>.6,pool:[ff.x,ff.y,ff.z],poolR:r(lv)*.7,rim,land:rim(.9),hook:[Q.x,Q.y,Q.z],vine:TF.filter((f,i)=>i%2===0||i===TF.length-1).map(f=>{const M=.12*S;return[f.x+f.N[0]*M,f.y+f.N[1]*M,f.z+f.N[2]*M]}),tube:tubeOf(P,r,t=>sq(t)*flat,.07,tf*.97,22),center:(f=>[f.x,f.y,f.z])(frameAt(P,.55))});
  }else Object.assign(A,{trap:[TF[TF.length-1].x,TF[TF.length-1].y,TF[TF.length-1].z],up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:S*4,ready:false});
  out.parts.push(part('tendril',T));out.anch=A;return out;
},
/* woody vine that carries the leaves */
stem(o){const M=new Mesher(),n=Math.max(3,Math.ceil((o.h+.8)/1.2-.1)),p=[];for(let i=0;i<=n;i++){const y=o.h>2.6?(i<n?i*1.2-.8:o.h):i/n*(o.h+.8)-.8;p.push(vineAt(o.seed,y,o.cap,o.run))}
  M.rod(p,t=>o.S*lerp(.46,.30,t)*(1+.10*Math.sin(t*n*TAU*.5)),9,{});return{parts:[part(o.h>14?'stalkG':'stalkG',M)],anch:{}}}
};

/* ================= Trumpet pitchers (Sarracenia) ================= */
function sarrPitcher(o,c0){
  const c=o.v&&o.v.c?{...c0,...o.v.c}:c0;
  const R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0,leg=o.leg,op=smooth(.80,1,g),infl=smooth(.55,.98,g);
  const H=S*c.H*R.r(.86,1.10)*(1+.18*leg)*(.06+.94*smooth(0,.90,g)),k=S*(1-.28*leg)*lerp(.30,1,infl)*(.5+.5*smooth(0,.6,g));
  const pA=lerp(1.45,o.pitch,c.lean),tw=R.r(-.22,.22),od=oddPitch(o),b0=c.pitch(pA),bend=od?t=>b0(t)-od*smooth(.18,.75,t):b0;
  const P=curve(46,H,t=>bend(t)-dr*1.5*t*t+(R.n()*0),t=>tw*t*.6,t=>tw*t);
  const r=t=>c.r(t)*k;
  const tilt=c.tilt*r(1)/H,top=th=>1-tilt*(1+Math.cos(th))/2*lerp(.3,1,op);
  const M=new Mesher(),pos=pitcherWall(M,P,(t,th)=>r(t)*(1+c.flare*smooth(1-.9/H*S,1,t)*op*(1+Math.cos(th))/2),{nu:44,nv:46,top,squash:()=>c.sq||1,ao:(u,v)=>.5+.5*smooth(0,.12,v)});
  // rolled lip, strongest at the front
  const ph=c.neck,lp=[];for(let i=0;i<=34;i++){const a=lerp(-PI+ph*.9,PI-ph*.9,i/34),p=pos(a,1),f=frameAt(P,top(a));lp.push(vadd(p,at({...f,x:0,y:0,z:0},Math.cos(a),Math.sin(a)),k*c.lip*.7*op))}
  M.rod(lp,t=>k*c.lip*(.35+.65*Math.sin(t*PI))*lerp(.5,1,op),8,{uv:[.30,.94,.42,.99],s0:.98,s1:.98,r:c.lipRed||0});
  // wing down the front
  M.sheet(3,30,(u,v,q)=>{const t=lerp(.03,.93,v),f=frameAt(P,t*top(0)),w=k*c.ala*Math.pow(Math.sin(PI*Math.pow(v,.8)),.7),a=at(f,r(t*top(0))*.97+w*u,.04*k*Math.sin(v*9)*u);q.x=a[0];q.y=a[1];q.z=a[2];q.u=.02+u*.03;q.v=t;q.s=t});
  // hood
  const D=new Mesher(),Z=P[P.length-1],rr=r(1),nk=rr*Math.sin(ph),bk=at(Z,-rr,0),LL=c.L*k/Math.max(.3,lerp(.55,1,infl))*lerp(.62,1,infl),WW=c.W*k,fold=lerp(2.5,0,op);
  const pz=bend(1)-dr*1.5,LF=curve(30,LL,t=>pz+c.hood(t)*op,tw*.6,tw,bk),ws=R.r(0,6),wa=c.wave*R.r(.7,1.2)*op;
  const ww=t=>{const a=nk*(1-.30*smooth(0,.16,t))*(1-smooth(.25,.6,t)),b=WW*Math.pow(Math.max(0,Math.sin(PI*clamp(Math.pow(clamp((t-c.l0)/(1-c.l0)),c.lp)))),c.lq);return Math.pow(a*a*a+b*b*b,1/3)+.02*k*(1-t)};
  D.sheet(28,30,(u,v,q)=>{
    const s=u*2-1,f=LF[Math.round(v*30)],w=ww(v);let A=c.cross(v)*op+fold*lerp(.62,1,v)*(1-.0*v);if(Math.abs(A)<.02)A=.02;
    const z=w*Math.sin(A*s)/A,y=w*(1-Math.cos(A*s))/A+wa*w*Math.pow(Math.abs(s),c.wp)*Math.sin(v*c.wf+ws+(s>0?1.1:0)+s*1.5)*smooth(.12,.4,v)+(c.tip?c.tip*k*smooth(.9,1,v)*(1-Math.abs(s)):0);
    let p=at(f,y,z);
    const a=PI-s*ph,b=pos(a,1),e=vadd(b,Z.T,LL*v),m=smooth(0,.30,v);p=vmix(e,p,m);
    q.x=p[0];q.y=p[1];q.z=p[2];q.s=.97+.03*v;q.a=1;});
  const parts=[part(c.mt,M),part(c.ml,D)];
  const mf=pos(0,1),mb=pos(PI,1),mc=vmix(mf,mb,.45),lv=c.pool||.22,ff=frameAt(P,lv);
  const out={parts,anch:{trap:mc,up:Z.T,fwd:Z.N,side:Z.B,r:S*c.view,H,open:op>.7,ready:op>.7,pool:[ff.x,ff.y,ff.z],poolR:r(lv)*.7,rim:a=>pos(a,1),land:pos(.5,1),tube:tubeOf(P,r,()=>Math.min(1,c.sq||1),.06,.93,26),center:(f=>[f.x,f.y,f.z])(frameAt(P,c.mid||.8))}};
  if(c.pool&&op>.6&&(o.fill===undefined||o.fill>.02))out.fluid=fluidDisc([ff.x,ff.y,ff.z],r(lv)*.95/Math.max(.5,Math.abs(Z.T[1])),r(lv)*.95).build();
  return out;
}
const SAR={
flava:{H:52,lean:.5,pitch:a=>t=>lerp(a,1.50,smooth(0,.45,t)),r:t=>lerp(.42,2.35,Math.pow(t,1.55))*(1+.10*smooth(.9,1,t)),tilt:.55,flare:.22,sq:1,neck:.62,lip:.17,ala:.55,L:8.6,W:4.5,l0:.12,lp:.80,lq:.62,hood:t=>1.25*smooth(0,.75,t)-.25*smooth(.7,1,t),cross:t=>lerp(1.1,-.75,smooth(0,.34,t))+.35*smooth(.5,1,t),wave:.10,wp:2,wf:9,tip:-.35,mt:'flvTube',ml:'flvLid',view:9,lipRed:.1},
leucophylla:{H:48,lean:.5,pitch:a=>t=>lerp(a,1.50,smooth(0,.45,t)),r:t=>lerp(.38,2.15,Math.pow(t,1.6))*(1+.12*smooth(.9,1,t)),tilt:.62,flare:.20,sq:1,neck:.85,lip:.14,ala:.45,L:8.2,W:4.7,l0:.04,lp:.80,lq:.50,hood:t=>.45*smooth(0,.6,t)+.35*smooth(.6,1,t),cross:t=>lerp(1.0,-.15,smooth(0,.36,t)),wave:.17,wp:3.0,wf:13,tip:-.1,mt:'leuTube',ml:'leuLid',view:8.5,lipRed:.5},
purpurea:{H:15,lean:1,pitch:a=>t=>lerp(a*.55,1.52,smooth(.05,.72,t)),r:t=>lerp(.38,2.5,Math.pow(smooth(0,.62,t),1.25))*(1-.20*smooth(.68,.96,t))*(1+.08*smooth(.92,1,t)),tilt:.35,flare:.10,sq:1.06,neck:1.25,lip:.16,ala:1.15,L:5.4,W:4.3,l0:-.05,lp:.95,lq:.42,hood:t=>-.10+.30*t,cross:t=>lerp(1.5,.55,smooth(0,.5,t)),wave:.16,wp:2.6,wf:7.5,tip:0,mt:'purTube',ml:'purLid',view:6.5,lipRed:.4,pool:.70,mid:.6}
};
for(const k in SAR)BUILD[k]={leaf:o=>sarrPitcher(o,SAR[k]),
  phyll(o){const R=rng(o.seed),S=o.S,g=o.g,L=S*(k==='purpurea'?9:26)*R.r(.8,1.1)*smooth(0,1,g)+.2,F=curve(20,L,t=>o.pitch-.5*t-(o.droop||0)*t,0,0),M=new Mesher();   // flat winter leaf
    blade(M,F,t=>S*1.0*(.4+.6*Math.sin(PI*clamp(.12+t*.83))),{nu:8,fold:.9});return{parts:[part(SAR[k].mt,M)],anch:{trap:[F[12].x,F[12].y,F[12].z],up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:6,ready:false}}}};

/* ================= Cobra lily ================= */
BUILD.darlingtonia={leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0,op=smooth(.72,1,g),H=S*36*R.r(.82,1.12)*(1+.15*o.leg)*(.06+.94*smooth(0,.92,g)),k=S*R.r(.92,1.08)*(1-.2*o.leg)*lerp(.32,1,smooth(.5,.98,g));
  const tw=R.r(-.3,.3),arc=lerp(1.0,2.95,op),a0=.715,P=curve(64,H,t=>(t<a0?lerp(o.pitch,1.53,smooth(0,.4,t)):1.53-arc*Math.pow((t-a0)/(1-a0),1.05))-dr*.8*t,t=>tw*t*.5,0);
  const r=t=>k*(lerp(.50,1.45,Math.pow(clamp(t/a0),1.2))+1.10*smooth(.66,.85,t)-.15*smooth(.86,.95,t)-1.25*Math.pow(smooth(.915,1.0,t),1.6));
  const M=new Mesher(),pos=pitcherWall(M,P,(t,th)=>r(t),{nu:48,nv:64,twist:t=>PI*smooth(.06,.58,t),off:t=>.22*smooth(.72,.86,t)*(1-smooth(.9,1,t)),squash:t=>1+.14*smooth(.72,.86,t),ao:(u,v)=>.5+.5*smooth(0,.12,v)});
  M.sheet(3,34,(u,v,q)=>{const t=lerp(.03,.80,v),f=frameAt(P,t),h=PI*smooth(.06,.58,t),w=k*.42*Math.sin(PI*v),rr=r(t)*.97+w*u,a=at(f,Math.cos(h)*rr,Math.sin(h)*rr);q.x=a[0];q.y=a[1];q.z=a[2];q.u=.02+.03*u;q.v=t;q.s=t});
  // inrolled mouth and the forked tongue
  const lp=[];for(let i=0;i<=26;i++)lp.push(pos(i/26*TAU,.999));M.rod(lp,k*.13,7,{uv:[.02,.94,.1,.99],s0:.97,s1:.97,r:.7});
  const D=new Mesher(),Z=P[P.length-1],m=at(Z,r(1)*.80,0);
  if(op>.2)for(const sd of[-1,1]){const L=k*R.r(4.6,5.8)*op,F=curve(18,L,t=>-1.25-.25*Math.sin(t*3)+.55*t*t,t=>tw*.5+sd*(.10+1.0*smooth(.15,.75,t)),t=>sd*(.5+1.5*t),m);
    blade(D,F,t=>k*(.36+.62*Math.sin(PI*Math.pow(clamp(t*.93+.05),1.25)))*(1-smooth(.9,1.02,t)*.8),{nu:8,fold:.10,cup:-.5,wave:.16,wf:1.6,seed:o.seed%53+sd,s0:.98,s1:1})}
  const mc=at(Z,0,0),dm=frameAt(P,.86);
  return{parts:[part('darl',M),part('darlT',D)],anch:{trap:mc,up:vscale(Z.T,-1),fwd:vscale(Z.N,1),side:Z.B,r:S*7,H,open:op>.7,ready:op>.7,pool:[P[8].x,P[8].y,P[8].z],poolR:r(.12)*.6,rim:a=>pos(a,1),land:m,tube:tubeOf(P,r,()=>1,.05,.93,40),center:[dm.x,dm.y,dm.z]}};
}};

/* ================= Albany pitcher plant ================= */
BUILD.cephalotus={
leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S*R.r(.85,1.12),dr=o.droop||0,op=smooth(.86,1,g),H=S*4.3*(.10+.90*smooth(.05,.92,g)),k=H/4.3;
  const tw=R.r(-.2,.2),Lp=S*3.0*R.r(.8,1.2)*smooth(0,.6,g)+.2,rise=Math.max(.25,Math.min(1.25,(H*.96)/Lp*1.0));
  const PF=curve(14,Lp,t=>lerp(Math.min(1.35,rise+.45),Math.max(-.2,rise-.65),t)-dr*.5*t,tw,0),E=PF[PF.length-1];
  const T=new Mesher();T.rod(PF.map(f=>[f.x,f.y,f.z]),S*.15,7,{});
  const rb=k*1.42,b=[E.x+Math.cos(tw)*rb*.86,E.y-H*.90,E.z+Math.sin(tw)*rb*.86];
  const P=curve(30,H,t=>1.40+.34*t,tw,0,b),r=t=>rb*Math.pow(Math.sin(PI*clamp(.5*Math.pow(t/.44,.62),0,.5)),.9)*(1-.22*smooth(.48,.95,t))*(1+.06*smooth(.93,1,t));
  const tilt=.16,top=th=>1-tilt*(1+Math.cos(th))/2,sq=()=>1.10;
  const M=new Mesher(),pos=pitcherWall(M,P,(t,th)=>r(t)*(1+.05*Math.cos(th)),{sg:-1,nu:40,nv:30,top,squash:sq,v0:.004});
  const HR=new Insts(),hc=[.86,.82,.74];
  // three ribs: a broad double one in front, a slanting one on each side, all fringed with hairs
  const rib=(a0,a1,v0,v1,wd,sp)=>{for(const sd of[-1,1]){M.sheet(2,18,(u,v,q)=>{const a=lerp(a0,a1,v),t=lerp(v0,v1,v),w=wd*k*Math.pow(Math.sin(PI*clamp(.10+v*.84)),.5),p=pos(a+sd*u*sp*.5,t),c=pos(a,.5),f=frameAt(P,t*top(a)),n=vnorm(vsub(pos(a,t),[f.x,f.y,f.z])),z=vadd(pos(a+sd*.03,t),n,w*Math.min(1,u*1.6));
      const sde=vnorm(vsub(p,pos(a,t))),y=vadd(z,sde,w*(u>.5?(u-.5)*1.5*sp:0));q.x=y[0];q.y=y[1];q.z=y[2];q.u=.1+.05*u;q.v=t;q.s=t;q.r=u*.2;});
    for(let i=0;i<15;i++){const v=(i+.5)/15,a=lerp(a0,a1,v),t=lerp(v0,v1,v),f=frameAt(P,t*top(a)),n=vnorm(vsub(pos(a,t),[f.x,f.y,f.z])),e=vnorm(vsub(pos(a+sd*.2,t),pos(a,t))),w=wd*k*Math.pow(Math.sin(PI*clamp(.10+v*.84)),.5),p=vadd(vadd(pos(a,t),n,w),e,w*.75*sp);
      HR.add(p,vnorm(vadd(vadd(vscale(n,.8),e,.9+R.n()*.4),[R.n()*.3,R.n()*.3,R.n()*.3])),k*R.r(.20,.40),k*.0055,hc)}}};
  if(g>.35){rib(0,0,.10,.93,.26,.85);rib(1.75,1.05,.90,.16,.20,.5);rib(-1.75,-1.05,.90,.16,.20,.5);
    for(let i=0;i<70;i++){const a=R.r(-2.4,2.4),t=R.r(.15,.95),p=pos(a,t),f=frameAt(P,t*top(a));HR.add(p,vnorm(vadd(vsub(p,[f.x,f.y,f.z]),[R.n()*.5,R.n()*.5,R.n()*.5])),k*R.r(.08,.2),k*.004,hc)}}
  // glossy claws over the rim
  const C=new Mesher(),per=lerp(.35,1,op),nc=27,ring=[];
  for(let i=0;i<=40;i++){const a=i/40*TAU;ring.push(vadd(pos(a,1),[0,k*.03,0]))}C.rod(ring,k*.10*per,8,{r:.3});
  for(let i=0;i<nc;i++){const a=lerp(-2.45,2.45,i/(nc-1)),p=pos(a,1),f=frameAt(P,top(a)),n=vnorm(vsub(p,[f.x,f.y,f.z])),u=f.T,z=k*per*(1+.18*Math.cos(a)),q=[[.17,-.25],[.21,-.06],[.14,.12],[.0,.17],[-.15,.10],[-.25,-.08],[-.28,-.30]].map(([x,y])=>vadd(vadd(p,n,x*z*1.15),u,y*z*1.1));
    C.rod(q,t=>k*per*(t<.5?.064:.064*(1-(t-.5)/.5*.93)),7,{r:.3,s0:.95,s1:.97})}
  // striped shell lid with clear windows
  const D=new Mesher(),hb=pos(PI,1),la=lerp(-.22,R.r(.38,.72),op),fw=[Math.cos(tw),0,Math.sin(tw)],sdv=[-Math.sin(tw),0,Math.cos(tw)],LR=k*2.25*lerp(.9,1,op);
  const ld=(u,v)=>{const a=(u*2-1)*1.32,sc=1+.045*Math.cos(a*6.5*PI/1.32*1.0)*smooth(.6,1,v),d=LR*v*sc*(1-.16*Math.abs(u*2-1)),x=Math.cos(a)*d,z=Math.sin(a)*d*.98,y=k*.62*Math.sin(Math.min(1,v)*PI*.62)-k*.55*Math.pow(Math.abs(z)/LR,2)*1.2-k*.28*smooth(.6,1,v);
    const px=x*Math.cos(la)-y*Math.sin(la),py=x*Math.sin(la)+y*Math.cos(la);return[hb[0]+fw[0]*px+sdv[0]*z-fw[0]*.1*k,hb[1]+py+k*.10,hb[2]+fw[2]*px+sdv[2]*z-fw[2]*.1*k]};
  D.sheet(52,16,(u,v,q)=>{const p=ld(u,.04+.96*v);q.x=p[0];q.y=p[1];q.z=p[2];q.s=.97+.03*v});
  D.sheet(52,16,(u,v,q)=>{const p=ld(u,.04+.96*v);q.x=p[0];q.y=p[1]-k*.07*(1-Math.pow(v,6));q.z=p[2];q.s=.97+.03*v;q.a=.8},{flip:true});
  if(g>.4)for(let i=0;i<46;i++){const u=(i+.5)/46,p=ld(u,1),c=ld(u,.9);HR.add(p,vnorm(vadd(vsub(p,c),[R.n()*.06,k*.06+R.n()*.06,R.n()*.06])),k*R.r(.2,.38),k*.0055,hc)}
  const parts=[part('cepOut',M),part('cepClaw',C,{ripe:1}),part('cepLid',D),part('stalkG',T)],lv=.38,ff=frameAt(P,lv),mc=vmix(pos(0,1),pos(PI,1),.5),out={parts,hair:HR,hairOnly:1,
    anch:{trap:mc,up:P[30].T,fwd:vscale(P[30].N,-1),side:P[30].B,r:S*3,H,open:op>.6,ready:op>.6,pool:[ff.x,ff.y,ff.z],poolR:r(lv)*.7,rim:a=>pos(a,1),land:vadd(pos(.6,1),[0,k*.19,0]),tube:tubeOf(P,r,()=>1,.07,.82,20),center:[P[16].x,P[16].y,P[16].z]}};
  if(op>.5)out.fluid=fluidDisc([ff.x,ff.y,ff.z],r(lv)*.93,r(lv)*1.0).build();return out;
},
phyll(o){                                                              // the flat, glossy leaves it makes as well
  const R=rng(o.seed),S=o.S,g=o.g,L=S*5.2*R.r(.85,1.12)*(.1+.9*smooth(0,1,g)),F=curve(18,L,t=>o.pitch+.2*(1-g)-.75*t-(o.droop||0)*t,R.r(-.1,.1),0),M=new Mesher(),w=t=>S*(.12+1.02*Math.pow(smooth(.28,.78,t),.9)*rnd(.70,t));
  for(const[y,f]of[[0,false],[-.07*S,true]])blade(M,F,w,{nu:10,fold:.16+(1-g)*.8,cup:-.15,lift:y,flip:f,ao:(u,v)=>.5+.5*smooth(0,.3,v)});
  return{parts:[part('cepLeaf',M)],anch:{trap:[F[13].x,F[13].y,F[13].z],up:F[13].N,fwd:F[13].T,side:F[13].B,r:2.4,ready:false}};
}};

/* ================= Sun pitcher ================= */
BUILD.heliamphora={leaf(o){
  const V=o.v||{},sk=V.spoon||1,R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0,op=smooth(.80,1,g),H=S*11.5*(V.h||1)*R.r(.82,1.12)*(1+.15*o.leg)*(.07+.93*smooth(0,.92,g)),k=S*R.r(.94,1.08)*(1-.15*o.leg)*lerp(.34,1,smooth(.45,1,g));
  const tw=R.r(-.2,.2),P=curve(40,H,t=>lerp(o.pitch,1.62,smooth(0,.55,t))-dr*t,tw,0);
  const r=t=>k*(lerp(.34,1.06,smooth(0,.34,t))-(V.waist||.17)*gauss(.50,.10,t)+lerp(0,1.02,Math.pow(smooth(.52,.98,t),1.15))*lerp(.25,1,op));
  const bk=th=>(1-Math.cos(th))/2,top=th=>.775+.225*Math.pow(bk(th),1.45),sq=t=>lerp(1,.34,Math.pow(smooth(.80,1,t),1.35));
  const M=new Mesher(),pos=pitcherWall(M,P,(t,th)=>r(t)*(1+.10*smooth(top(th)-.05,top(th),t)*op),{nu:48,nv:44,top,squash:sq,ao:(u,v)=>.5+.5*smooth(0,.15,v)});
  for(const sd of[-1,1])M.sheet(2,26,(u,v,q)=>{const t=lerp(.04,.74,v),f=frameAt(P,t),a=sd*.10,rr=r(t)*.98+u*k*.30*Math.pow(Math.sin(PI*clamp(v*.9+.08)),.7),p=at(f,Math.cos(a)*rr,Math.sin(a)*rr+sd*u*k*.07);q.x=p[0];q.y=p[1];q.z=p[2];q.u=.02+u*.03;q.v=t;q.s=t;q.r=u*.35});
  const lp=[];for(let i=0;i<=44;i++){const a=lerp(.05,TAU-.05,i/44);lp.push(pos(a,1))}M.rod(lp,k*.045,6,{uv:[.2,.96,.3,1],s0:.98,s1:.98,r:.5});
  // nectar spoon
  const N=new Mesher(),b=pos(PI,1),Z=P[40],n1=vadd(vadd(b,Z.T,k*.22),Z.N,k*.03),n2=vadd(vadd(b,Z.T,k*.46),Z.N,k*.16);
  N.rod([vadd(b,Z.T,-k*.15),n1,n2],t=>k*lerp(.13,.07,t),7,{r:.5});
  N.sheet(16,8,(u,v,q)=>{const a=u*TAU,e=v*PI*.60,x=Math.sin(e)*Math.cos(a)*k*.34*sk,z=Math.sin(e)*Math.sin(a)*k*.27*sk,y=Math.cos(e)*k*.24*sk;const c=vadd(vadd(n2,Z.N,k*.16),Z.T,k*.02),dN=vnorm(vadd(Z.N,Z.T,-.35)),dT=vnorm(vadd(Z.T,Z.N,.35));const p=vadd(vadd(vadd(c,dN,x),dT,y),Z.B,z);q.x=p[0];q.y=p[1];q.z=p[2];q.r=.6},{wrap:true});
  const lv=.40,ff=frameAt(P,lv),mc=vmix(pos(0,1),pos(PI,1),.4),out={parts:[part('helOut',M),part('helSpoon',N)],anch:{trap:mc,up:Z.T,fwd:Z.N,side:Z.B,r:S*5,H,open:op>.6,ready:op>.6,pool:[ff.x,ff.y,ff.z],poolR:r(lv)*.7,rim:a=>pos(a,1),land:vadd(b,Z.T,k*.3),tube:tubeOf(P,r,sq,.05,.80),center:(f=>[f.x,f.y,f.z])(frameAt(P,.7))}};
  if(V.pil&&op>.4){const HR=new Insts();for(let i=0;i<260;i++){const a=R.r(-2.7,2.7)+PI,v=R.r(.70,.985),p=pos(a,v),q=pos(a,v-.06),f=frameAt(P,v*top(a)),inw=vnorm(vsub([f.x,f.y,f.z],p));HR.add(p,vnorm(vadd(vadd(vnorm(vsub(q,p)),inw,.75),[R.n()*.2,R.n()*.2,R.n()*.2])),k*R.r(.22,.46),k*.0065,[.93,.92,.84])}out.hair=HR;out.hairOnly=1}
  if(op>.5)out.fluid=fluidDisc([ff.x,ff.y,ff.z],r(lv)*.95,r(lv)*.95).build();return out;
}};

/* ================= Bladderwort (living carpet) ================= */
function utriLeafGeo(){
  if(!utriLeafGeo.g){const M=new Mesher(),F=curve(9,1,t=>1.15-1.15*t,0,0);blade(M,F,t=>.05+.26*Math.pow(smooth(.30,.80,t),.8)*rnd(.68,t),{nu:6,fold:.12,ao:(u,v)=>.35+.65*smooth(0,.6,v)});utriLeafGeo.g=M.build()}
  return utriLeafGeo.g;
}
BUILD.utricularia={carpet(o){
  const R=rng(o.seed),I=new Insts(),n=Math.round(1500*o.cover*o.q*(o.rad*o.rad)/(25)),r=o.rad*Math.sqrt(clamp(o.cover*1.1));
  for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r*(.80+.25*noise1(a*1.3,3)),h=a+R.n()*2.2,s=R.r(.45,.95)*o.S,l=s;
    const x=Math.cos(a)*d,z=Math.sin(a)*d,c=Math.cos(h),q=Math.sin(h),y=o.y(x,z)+R()*.12*o.cover;
    I.m.push(c*l,0,q*l,0,0,l*R.r(.8,1.25),0,0,-q*l,0,c*l,0,x,y,z,1);I.n++}
  return{parts:[],inst:I,anch:{trap:[0,.5,0],up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:o.rad*.8,ready:true}};
}};
/* the suction traps, seen when you look under the soil */
function bladderGeo(){
  const M=new Mesher();M.blob([0,0,0],[.5,.42,.36],{su:22,sv:16,s:.5});
  for(let i=0;i<6;i++){const a=-.7+i*.28,p=[-.35,.12+.02*i,.10*Math.sin(a*3)],q=[[...p],[p[0]-.16,p[1]+.16+.03*i,p[2]+a*.14],[p[0]-.34,p[1]+.20+.06*i,p[2]+a*.34]];M.rod(q,t=>.018*(1-t*.8),4,{})}
  return M.build();
}
