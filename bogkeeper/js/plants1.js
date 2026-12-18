'use strict';
/* Bogkeeper: flytrap, sundews, butterwort. Organs are built in centimetres, growing out along +x from the crown. */
const BUILD={};
const part=(m,M,o={})=>({mat:m,geo:M.build(),...o});

/* leaf blade: half width w(t), V fold, curled edges and waves */
function blade(M,F,w,{nu=10,fold=0,cup=0,wave=0,wf=5,seed=0,s0=0,s1=1,ao=null,lift=0,uv=null,red=0,flip=false}={}){
  const n=F.length-1,fo=typeof fold==='function'?fold:()=>fold,cu=typeof cup==='function'?cup:()=>cup;
  return M.sheet(nu,n,(u,v,o)=>{
    v=1-Math.pow(1-v,1.45);const f=frameAt(F,v),x=u*2-1,a=Math.abs(x),W=w(v),h=a*W,ph=fo(v)+cu(v)*a*.5;
    let y=Math.sin(ph)*h;const z=Math.cos(ph)*h*Math.sign(x);
    if(wave)y+=wave*W*a*a*Math.sin(v*wf*TAU+seed*7+(x>0?1.7:0));
    const q=at(f,y+lift,z);o.x=q[0];o.y=q[1];o.z=q[2];
    o.v=v;o.s=lerp(s0,s1,v);o.e=a;o.a=ao?ao(u,v):1;o.r=red;
    if(uv){o.u=lerp(uv[0],uv[2],u);o.v=lerp(uv[1],uv[3],v)}
  },{flip});
}

/* ================= Venus flytrap ================= */
function dioneaLobe(o){                      // shape of one half of the trap, shared by the mesh, the hairs and the prey
  const L=o.L,H=L*.53*(o.hk||1),cl=o.cl,bow=o.bow||0;let p0,k;
  if(cl<=1){p0=lerp(.88,.62,cl);k=lerp(.36,-1.18,cl)}else{const q=cl-1;p0=lerp(.62,.46,q);k=lerp(-1.18,-.90,q)}
  const fat=o.prey?.10*clamp(cl):0;
  const h=u=>{const x=Math.abs(2*u-1);return H*(.27+.73*Math.pow(Math.max(0,1-Math.pow(x,2.3)),.56))};
  return(u,v,side)=>{
    const X=2*u-1,hh=h(u),am=1-lerp(.05,.28,clamp(cl))*X*X,a0=p0*am+fat*(1-X*X),kk=k*am-fat*2*(1-X*X),a1=a0+kk*v,st=Math.abs(kk)<1e-3;
    const y=st?hh*v*Math.cos(a0):hh*(Math.sin(a1)-Math.sin(a0))/kk,z=st?hh*v*Math.sin(a0):hh*(Math.cos(a0)-Math.cos(a1))/kk;
    const hg=L*.72+L*.32*Math.pow(v,.6)*(1-.16*v*v);
    return{x:L*.5+X*.5*hg,y:y-.10*L*X*X*(1-v*.6)-bow*L*X*X*.8+bow*L*.3,z:side*(z+.012*L)};
  };
}
BUILD.dionaea={
leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,win=o.win||0,V=o.v||{};              // win: short flat winter leaf
  const Lp=S*(V.pet||1)*lerp(4.6,2.4,win)*(1+.55*o.leg)*smooth(0,.82,g)*R.r(.88,1.12)+.12,Wp=S*(V.wid||1)*lerp(.98,.92,win)*(1-.35*o.leg)*(.18+.82*smooth(.08,.9,g));
  const Lt=S*2.55*(V.trap||1)*lerp(1,.62,win)*R.r(.92,1.06)*(.20+.80*smooth(.15,.92,g));
  const young=1-smooth(.88,1,g),cl=Math.max(o.cl||0,young*1.9),p0=o.pitch,dr=o.droop||0,tw=R.r(-.25,.25);
  const F=curve(18,Lp,t=>p0+.18*(1-t)-.26*t-dr*1.3*t,t=>tw*t,t=>tw*.5*t);
  const M=new Mesher();
  const wp=t=>Wp*(.24+.76*Math.pow(smooth(0,.76,t),1.1))*Math.pow(Math.max(0,1-Math.pow(smooth(.74,1.0,t),1.7)),.62)+.055*S;
  blade(M,F,wp,{nu:12,fold:t=>.24-.12*t+(1-g)*.8,cup:-.12,wave:.07*R.r(.5,1.4),wf:R.r(2,3.4),seed:o.seed%97,s1:.8,ao:(u,v)=>.45+.55*smooth(0,.35,v)});
  M.rod(F.map(f=>at(f,-.035*S,0)),t=>S*lerp(.13,.075,t),6,{uv:[.46,0,.54,1],s1:.8,a:.8});
  const E=F[F.length-1],tp=lerp(.46,.18,win)+(1-g)*.5-dr*.5,nk=curve(5,.26*S+.02,t=>p0-.26-dr*1.3+tp*t,tw,tw*.5,[E.x,E.y,E.z]);
  M.rod(nk.map(f=>[f.x,f.y,f.z]),S*.075,6,{uv:[.46,.9,.54,1],s0:.8,s1:.82});
  const K=nk[nk.length-1],q=p=>at(K,p.y,p.z,p.x),lobe=dioneaLobe({L:Lt,cl,prey:o.hasPrey,hk:V.lobe,bow:V.bow});
  const I=new Mesher(),O=new Mesher(),C=new Mesher(),th=.030*Lt+.012,nu=24,nv=12;
  for(const sd of[-1,1]){
    const out=(u,v)=>{const e=.01,a=lobe(u+e,v,sd),b=lobe(u-e,v,sd),c=lobe(u,v+e,sd),d=lobe(u,Math.max(0,v-e),sd);return vscale(vnorm(vcross([a.x-b.x,a.y-b.y,a.z-b.z],[c.x-d.x,c.y-d.y,c.z-d.z])),sd)};
    I.sheet(nu,nv,(u,v,t)=>{const r=q(lobe(u,v,sd));t.x=r[0];t.y=r[1];t.z=r[2];t.s=.80+.2*v;t.a=lerp(.62,1,smooth(0,.6,v))*lerp(1,.45,clamp(cl)*(1-v*.5))},{flip:sd>0});
    O.sheet(nu,nv,(u,v,t)=>{                                    // the outside sits a leaf's thickness away
      const p=lobe(u,v,sd),n=out(u,v),k=th*(1-Math.pow(v,5))*(1.1-.4*v),r=q({x:p.x+n[0]*k,y:p.y+n[1]*k,z:p.z+n[2]*k});
      t.x=r[0];t.y=r[1];t.z=r[2];t.s=.80+.2*v;t.a=lerp(.8,1,v)},{flip:sd<0});
    const N=V.tn||19,tl=V.tl||.30,tw=V.tw||.0145,tj=V.tj||0;                                                 // the fringe of teeth
    for(let i=0;i<N;i++){
      const f=(i+.5+(sd>0?.25:-.25))/N;let u,v;
      if(f<.16){u=0;v=lerp(.45,1,f/.16)}else if(f>.84){u=1;v=lerp(1,.45,(f-.84)/.16)}else{u=(f-.16)/.68;v=1}
      const p=lobe(u,v,sd),p2=lobe(clamp(u+(u<.02?.03:u>.98?-.03:0)),v-.05,sd);
      let d=vnorm([p.x-p2.x,p.y-p2.y,p.z-p2.z]);d=vnorm([d[0]*.8+(2*u-1)*.34,d[1],d[2]]);
      const ln=Lt*tl*(1+.17*R.n())*(tj?1-tj+2*tj*hash1(i*7+o.seed%31):1)*(f<.16||f>.84?.55+.3*Math.min(1,v):1)*(.35+.65*smooth(.4,.95,g)),b=lerp(V.tl?.55*(V.tin||.35):.16,.62,clamp(cl))*(young>.3?1.6:1),pts=[];
      let x=[p.x,p.y,p.z];
      for(let j=0;j<=4;j++){pts.push(q({x:x[0],y:x[1],z:x[2]}));const c=Math.cos(b/4),s=Math.sin(b/4)*sd;d=[d[0],d[1]*c+d[2]*s,d[2]*c-d[1]*s];x=vadd(x,d,ln/4)}
      C.rod(pts,t=>V.tw?Lt*tw*(1-t*.94):Lt*.0145*(1-t*.86)*(1+.8*Math.exp(-t*9)),V.tw?6:5,{s0:.97,s1:1,r:t=>-.30+.55*t*t});
    }
    if(g>.6)for(const[u,v]of[[.33,.44],[.66,.44],[.5,.68]]){     // three trigger hairs on each side
      const p=lobe(u,v,sd),d=vscale(out(u,v),-1),a=[p.x,p.y,p.z],b=vadd(a,d,Lt*.045),c=vadd(vadd(a,d,Lt*.105),[Lt*.012,0,0]);
      C.rod([a,b,c].map(w=>q({x:w[0],y:w[1],z:w[2]})),t=>Lt*.0065*(1-t*.75),4,{s0:.9,s1:.95,r:.9});
    }
  }
  const keel=[];for(let i=0;i<=10;i++){const p=lobe(i/10,0,1);keel.push(q({x:p.x,y:p.y-.028*Lt,z:0}))}
  M.rod(keel,t=>Lt*.048*(.7+.3*Math.sin(t*PI)),7,{uv:[.46,.5,.54,.9],s0:.82,s1:.9});
  const pt=(u,v,sd)=>q(lobe(u,v,sd));
  return{parts:[part('dioPet',M),part('dioOut',O),part('dioIn',I),part('dioCil',C)],
    anch:{trap:q({x:Lt*.5,y:Lt*.21,z:0}),up:K.N,fwd:K.T,side:K.B,r:Lt*.62,pt,L:Lt,ready:g>.97,land:pt(.5,.95,1),hit:{K,L:Lt,lobe},path:F.filter((f,i)=>i%3===0).map(f=>at(f,.03*S,0)).concat([at(nk[2],.05*S,0)])}};
}};

/* ================= Sundews ================= */
function hairGeo(){                              // stalk of one glandular hair, unit height
  if(!hairGeo.g){const g=new THREE.CylinderGeometry(.55,1,1,5,3,true);g.translate(0,.5,0);const p=g.attributes.position,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const y=p.getY(i);c[i*3]=lerp(.9,1,y);c[i*3+1]=lerp(1,.55,y);c[i*3+2]=lerp(.9,.7,y)}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));hairGeo.g=g}
  return hairGeo.g;
}
function sundewLeaf(o,c){
  const R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0,leg=o.leg;
  const Lp=S*c.pet*R.r(.85,1.15)*(1+.8*leg)*smooth(0,.7,g)+.05,Ll=S*c.lam*R.r(.88,1.1)*(1-.15*leg)*(.15+.85*smooth(.1,1,g)),W=S*c.wid*(.35+.65*smooth(.1,.9,g))*(1-.2*leg);
  const L=Lp+Ll,f0=Lp/L,un=1-smooth(.25,1,g),tw=R.r(-.35,.35)*c.sway,n=c.n,prey=o.prey||[],bends=prey.map(p=>({s:p.s,k:p.b*c.wrap})),pit=[];
  let a=o.pitch;                                 // add up the bend step by step
  for(let i=0;i<=n;i++){
    const t=i/n,s=(t-f0)/(1-f0);pit.push(a);
    let k=-c.arc*(.4+t)-dr*1.6*(.3+t);
    if(s>0){k+=un*c.coil*(.35+1.1*s);for(const b of bends)k+=b.k*Math.exp(-Math.pow((s-b.s)/.13,2))*26}
    a+=k/n;
  }
  const F=curve(n,L,t=>{const x=clamp(t)*n,i=Math.min(n-1,Math.floor(x));return lerp(pit[i],pit[i+1],x-i)},t=>tw*t,t=>tw*.6*t);
  const M=new Mesher(),prof=c.prof,wd=t=>{const s=(t-f0)/(1-f0);return s<0?lerp(c.pw*S*1.25,c.pw*S,t/f0):Math.max(c.pw*S*(1-smooth(.85,1,s)),W*prof(s))};
  blade(M,F,wd,{nu:8,fold:t=>t<f0?.30:.10,cup:t=>t<f0?.3:c.cup+un*1.2,ao:(u,v)=>.5+.5*smooth(0,.3,v)});
  M.rod(F.map(f=>at(f,-.02*S,0)),t=>S*c.pw*lerp(.95,.35,t),6,{uv:[.4,0,.6,1]});
  const H=new Insts(),D=new Insts(),dens=o.q,dew=o.dew;
  const put=(s,q,len,out,size)=>{
    const f=frameAt(F,f0+s*(1-f0)),ph=.10+(c.cup+un*1.2)*Math.abs(q)*.5,h=Math.abs(q)*W*prof(s),sg=Math.sign(q)||1,P=at(f,Math.sin(ph)*h,Math.cos(ph)*h*sg);
    let d=vadd(vadd(f.N,f.B,out*sg),f.T,(s-.35)*.45+R.n()*.22+(s>.93?(s-.93)*14*(1-Math.abs(q)*.6):0));
    d=vnorm(vadd(d,[R.n(),R.n(),R.n()],.16));
    for(const p of prey){const ds=(s-p.s)*Ll,near=Math.exp(-ds*ds/(.35*S*S*.6));if(near>.05&&p.b>0){const tg=at(frameAt(F,f0+p.s*(1-f0)),.14*S,0);d=vnorm(vmix(d,vnorm(vsub(tg,P)),clamp(near*1.2)*clamp(p.b*2.2)*.92))}}
    const l=len*S*(.25+.75*smooth(.35,1,g))*(1-.75*(o.dead||0)),red=clamp((o.red*.9+.25)*(.55+.45*Math.abs(q))+R.n()*.10);
    H.add(P,d,l,.0085*S*c.hw,vmix(c.hair0,c.hair,red));
    const ds=size*S*(.30+.70*dew)*(1+R.n()*.16);D.add(vadd(P,d,l*1.02),d,ds*1.12,ds,null);
  };
  if(g>.18){
    const rows=Math.round(c.mar*dens);
    for(const sg of[-1,1])for(let i=0;i<rows;i++){const s=clamp((i+.5+R.n()*.3)/rows*.97+.01);
      put(s,sg*.98,c.l1*R.r(.8,1.15),1.5+R.n()*.35,c.dew*R.r(.9,1.25));
      if(R()<.75)put(s,sg*.84,c.l1*R.r(.5,.75),.85+R.n()*.3,c.dew*R.r(.75,1.05))}
    const inner=Math.round(c.inn*dens);
    for(let i=0;i<inner;i++){const s=clamp((i+.5)/inner*.96+.015),q=(((i*.618)%1)*2-1)*.74;put(s,q,c.l0*R.r(.75,1.25),Math.abs(q)*.5,c.dew*R.r(.5,.8))}
    const tipn=Math.round(c.tip*dens);for(let i=0;i<tipn;i++){const q=(i+.5)/tipn*2-1;put(.985,q*.8,c.l1*R.r(.9,1.15),.9*Math.abs(q),c.dew*1.1)}
  }
  const on=(s,h=.10)=>at(frameAt(F,f0+s*(1-f0)),h*S,0),C=frameAt(F,f0+.55*(1-f0));
  return{parts:[part(c.mat,M)],hair:H,dew:D,gland:c.gland,rg:lerp(.95,.36,clamp(dew*1.1)),
    anch:{trap:[C.x,C.y,C.z],up:C.N,fwd:C.T,side:C.B,r:Math.max(.8,Ll*.5),on,frame:s=>frameAt(F,f0+s*(1-f0)),ready:g>.9,land:on(.6)}};
}
const CAP={pet:4.2,lam:4.6,wid:.26,pw:.10,n:34,arc:1.15,sway:1,coil:9.5,wrap:1,cup:-.18,mar:34,inn:70,tip:11,l1:.40,l0:.13,dew:.036,hw:1,mat:'capLeaf',gland:'#8a1020',hair:[.62,.035,.05],hair0:[.55,.42,.12],
  prof:s=>s<0?0:Math.pow(smooth(-.06,.10,s),.8)*(1-.12*s)*rnd(.93,s)};
const SPA={pet:.75,lam:1.35,wid:.36,pw:.10,n:22,arc:.35,sway:.6,coil:5.5,wrap:.45,cup:.12,mar:20,inn:46,tip:13,l1:.27,l0:.09,dew:.026,hw:.85,mat:'spaLeaf',gland:'#a00d1c',hair:[.72,.03,.045],hair0:[.75,.30,.10],
  prof:s=>s<0?0:(.34+.66*smooth(0,.62,s))*rnd(.62,s)};
const withV=(c,o)=>o.v&&o.v.c?{...c,...o.v.c}:c;
BUILD.capensis={leaf:o=>sundewLeaf(o,withV(CAP,o))};
BUILD.spatulata={leaf:o=>sundewLeaf(o,withV(SPA,o))};

/* ================= Mexican butterwort ================= */
BUILD.ping={leaf(o){
  const R=rng(o.seed),g=o.g,win=o.win||0,S=o.S*lerp(1,.34,win)*((o.v&&o.v.s)||1),dr=o.droop||0;
  const L=S*5.4*R.r(.9,1.1)*(.10+.90*smooth(0,1,g)),W=L*lerp(.36,.22,win)*R.r(.92,1.08)*(1-.25*o.leg)*(.6+.4*smooth(0,.8,g));
  const F=curve(18,L,t=>o.pitch+.5*(1-g)-(.55+dr)*t+.25*t*t,0,0);
  const M=new Mesher(),prof=t=>(.30+.70*Math.pow(smooth(0,.66,t),1.15))*rnd(.58,t);
  const nu=18,nv=18,wv=R.r(.02,.06),ph=R.r(0,9);
  const surfP=(u,v)=>{v=1-Math.pow(1-v,1.8);
    const f=frameAt(F,v),x=u*2-1,a=Math.abs(x),w=W*prof(v)+.02*S,ro=smooth(.80,1,a),tipRoll=smooth(.90,1,v);   // greasy leaves roll their rims up
    const y=Math.sin(.10+win*.5)*a*w+ro*w*.17+tipRoll*W*.12*(1-a)+wv*w*Math.sin(v*9+x*3+ph)*a+(win?-.35:-.05)*w*(1-a*a);
    return at(f,y,Math.sign(x)*w*(a-ro*.10))};
  M.sheet(nu,nv,(u,v,q)=>{const p=surfP(u,v);q.x=p[0];q.y=p[1];q.z=p[2];q.a=.5+.5*smooth(0,.42,v)});
  M.sheet(nu,nv,(u,v,q)=>{const p=surfP(u,v),f=frameAt(F,1-Math.pow(1-v,1.8)),a=Math.abs(u*2-1),t=-(.085*S+win*.2*S)*(1-Math.pow(a,4))*(1-Math.pow(v,6));q.x=p[0]+f.N[0]*t;q.y=p[1]+f.N[1]*t;q.z=p[2]+f.N[2]*t;q.a=.45+.4*smooth(0,.5,v)},{flip:true});
  const D=new Insts(),H=new Insts();
  if(win<.5&&g>.3){const n=Math.round(230*o.q*(.3+.7*o.dew));
    for(let i=0;i<n;i++){const v=.10+.88*Math.sqrt((i+.5)/n),u=.06+.88*((i*.61803)%1),p=surfP(u,v),f=frameAt(F,v),h=.055*S*R.r(.5,1.2);
      const d=vnorm(vadd(f.N,[R.n(),R.n(),R.n()],.18));H.add(p,d,h,.0035*S,[.72,.78,.48]);const k=.0125*S*R.r(.7,1.35)*(.5+.5*o.dew);D.add(vadd(p,d,h),d,k,k,null)}}
  const C=frameAt(F,.6);
  return{parts:[part('ping',M)],hair:H,dew:D,gland:'#c9d08a',rg:.10,anch:{trap:[C.x,C.y+.05,C.z],up:C.N,fwd:C.T,side:C.B,r:L*.4,on:(s,h=.04)=>at(frameAt(F,.2+.7*s),h*S,0),frame:s=>frameAt(F,.2+.7*s),ready:g>.85&&win<.5,land:[C.x,C.y+.05,C.z]}};
}};
